import type { SiteConfig, User } from '@prisma/client';
import { prisma, ensureSiteConfig } from './prisma.js';
import { decryptSecret, sha256Hex } from './crypto.js';

export type AiActionName =
  | 'manage-submission'
  | 'update-model-essay'
  | 'brainstorm'
  | 'colloc-sentence'
  | 'mistake-summary';

export class AiServiceError extends Error {
  status: number;
  code: string;
  extra?: Record<string, unknown>;

  constructor(status: number, code: string, message: string, extra?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

const inFlightUsers = new Set<string>();
let globalInFlightCount = 0;

export function getRuntimeAiState() {
  return {
    globalInFlightCount,
    inFlightUsersCount: inFlightUsers.size
  };
}

function todayDateCn(): string {
  // UTC+8 YYYY-MM-DD
  const now = new Date(Date.now() + 8 * 3600 * 1000);
  return now.toISOString().slice(0, 10);
}

function countWords(text: string): number {
  const tokens = (text || '').trim().match(/[A-Za-z0-9'’-]+/g);
  return tokens ? tokens.length : 0;
}

export function getPriceFen(action: AiActionName, payload: Record<string, any>, cfg: SiteConfig): number {
  switch (action) {
    case 'manage-submission':
      return payload.customizeModel ? cfg.priceGradeModelFen : cfg.priceGradeFen;
    case 'update-model-essay':
      return cfg.priceModelFen;
    case 'brainstorm':
      return cfg.priceBrainstormFen;
    case 'colloc-sentence':
      return cfg.priceCollocFen;
    case 'mistake-summary':
      return cfg.priceMistakeFen;
    default:
      return 50;
  }
}

function getMaxTokens(action: AiActionName): number {
  switch (action) {
    case 'manage-submission':
    case 'update-model-essay':
      return 2048;
    case 'brainstorm':
    case 'mistake-summary':
      return 1200;
    case 'colloc-sentence':
      return 600;
  }
}

function buildPrompts(action: AiActionName, payload: Record<string, any>): {
  systemPrompt: string;
  userPrompt: string;
  cachePayload: unknown;
} {
  if (action === 'manage-submission') {
    const task = String(payload.task || 'Task 2');
    const prompt = String(payload.prompt || '');
    const essay = String(payload.essay || '').trim();
    const targetBand = Number(payload.targetBand || 6.5);
    const customizeModel = Boolean(payload.customizeModel);

    return {
      cachePayload: { task, prompt, essay, targetBand, customizeModel },
      systemPrompt:
        '你是严格且务实的雅思官方前考官兼全能学习管家。只输出纯 JSON（不要 markdown 代码块），确保结构合法且中文解释精准。',
      userPrompt: `请根据雅思写作评分标准（TR/TA, CC, LR, GRA）批改以下 ${task} 作文（目标分 ${targetBand}），并顺便提取记忆库增量资产。\n题目：${prompt}\n考生作文：\n${essay}\n\n请严格返回 JSON 对象，字段如下：\n{\n  "band": 6.5,\n  "subScores": { "TR": 6.5, "CC": 6.5, "LR": 6.0, "GRA": 6.5 },\n  "summaryZh": "中文总评与提分突破口（不超过120字）",\n  "logicCheckZh": "审题与逻辑链路诊断（不超过100字）",\n  "grammarFixes": [{ "original": "原句错误片段", "fixed": "地道修正", "reasonZh": "中文原因" }],\n  "newCollocations": [{ "phrase": "英文高频搭配", "zh": "中文释义", "avoid": "避免的中式表达", "category": "通用话题" }],\n  "newVocab": [{ "word": "建议升级的学术词", "phonetic": "/.../", "pos": "adj./v.", "meaning": "中文释义", "example": "贴合本题的英文例句" }],\n  "upgradedParagraph": "对学生最弱主体段给出 Band 7.5 改写示范（1段）"${customizeModel ? ',\n  "customModelEssay": "结合学生思路重构的完整高分定制范文"' : ''}\n}`
    };
  }

  if (action === 'update-model-essay') {
    const task = String(payload.task || 'Task 2');
    const prompt = String(payload.prompt || '');
    const currentModel = String(payload.currentModel || '');
    const instruction = String(payload.instruction || '结合我的常见表达，优化为更自然易背的 Band 7.5 范文');
    return {
      cachePayload: { task, prompt, currentModel, instruction },
      systemPrompt: '你是雅思写作 8.5 分考官教练。只输出纯 JSON（不要 markdown 代码块）。',
      userPrompt: `请根据用户要求重写/升级这篇雅思 ${task} 范文。\n题目：${prompt}\n现有范文：\n${currentModel}\n用户修改要求：${instruction}\n\n返回 JSON：\n{\n  "modelEssay": "更新后的完整英文范文（带清晰分段）",\n  "highlightsZh": ["改动亮点1", "改动亮点2", "改动亮点3"]\n}`
    };
  }

  if (action === 'brainstorm') {
    const task = String(payload.task || 'Task 2');
    const topic = String(payload.topic || '');
    const prompt = String(payload.prompt || '');
    return {
      cachePayload: { task, topic, prompt },
      systemPrompt: '你是雅思写作思路架构师。只输出纯 JSON（不要 markdown 代码块），精炼实用。',
      userPrompt: `请为这道雅思 ${task}（话题：${topic}）生成考场可直接套用的“三段式逻辑链路 + 中英文论据”。\n题目：${prompt}\n\n返回 JSON：\n{\n  "stanceZh": "推荐立意（1句话）",\n  "logicSteps": ["Step 1 ...", "Step 2 ...", "Step 3 ..."],\n  "bodyIdeas": [\n    { "headingZh": "分论点1", "argumentEn": "核心英文论证句（25-40词）", "exampleZh": "具体例证方向" },\n    { "headingZh": "分论点2", "argumentEn": "核心英文论证句（25-40词）", "exampleZh": "具体例证方向" }\n  ],\n  "mustUseCollocations": ["搭配1", "搭配2", "搭配3", "搭配4"]\n}`
    };
  }

  if (action === 'colloc-sentence') {
    const phrase = String(payload.phrase || '');
    const zh = String(payload.zh || '');
    const topic = String(payload.topic || '通用话题');
    return {
      cachePayload: { phrase, zh, topic },
      systemPrompt: '你是雅思词汇搭配教练。只输出纯 JSON（不要 markdown 代码块）。',
      userPrompt: `请用雅思搭配 "${phrase}"（${zh}），围绕话题「${topic}」造 2 个考场高分例句并附中文翻译与易错提示。\n返回 JSON：\n{\n  "sentences": [\n    { "en": "英文例句1", "zh": "中文翻译1" },\n    { "en": "英文例句2", "zh": "中文翻译2" }\n  ],\n  "tipZh": "考场使用避坑提醒（1句话）"\n}`
    };
  }

  // mistake-summary
  const mistakes = Array.isArray(payload.mistakes) ? payload.mistakes.slice(0, 12) : [];
  return {
    cachePayload: { mistakes },
    systemPrompt: '你是雅思写作错题诊断教练。只输出纯 JSON（不要 markdown 代码块）。',
    userPrompt: `请归纳学生最近提交记录里的共性失分点，并生成一份「考前7天抢分清单」。\n历史记录摘要：\n${JSON.stringify(mistakes)}\n\n返回 JSON：\n{\n  "topWeaknessesZh": ["薄弱点1", "薄弱点2", "薄弱点3"],\n  "drillPlanZh": ["针对训练建议1", "针对训练建议2", "针对训练建议3"],\n  "checklistEn": ["考前必查英文语法点1", "必查点2", "必查点3"]\n}`
  };
}

function parseAiJson(rawText: string): unknown {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('AI 返回内容不是有效 JSON，请重试。');
  }
}

async function callUpstreamLlm(params: {
  provider: string;
  model: string;
  apiKey: string;
  baseUrl?: string;
  systemPrompt: string;
  userPrompt: string;
  maxTokens: number;
}): Promise<{ text: string; promptTokensEst: number; completionTokensEst: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 35000);

  try {
    const provider = params.provider.toLowerCase();

    if (provider === 'gemini') {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        params.model || 'gemini-3.5-flash-lite'
      )}:generateContent?key=${encodeURIComponent(params.apiKey)}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: params.systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: params.userPrompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: params.maxTokens,
            responseMimeType: 'application/json'
          }
        })
      });
      const json: any = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error?.message || `Gemini API 错误 (${res.status})`);
      }
      const parts = json?.candidates?.[0]?.content?.parts || [];
      const text =
        parts
          .filter((p: any) => !p?.thought && typeof p?.text === 'string')
          .map((p: any) => p.text)
          .join('') ||
        parts[0]?.text ||
        '';
      if (!text) throw new Error('Gemini 返回为空。');
      return {
        text,
        promptTokensEst: Number(json?.usageMetadata?.promptTokenCount || Math.ceil(params.userPrompt.length / 3)),
        completionTokensEst: Number(json?.usageMetadata?.candidatesTokenCount || Math.ceil(text.length / 3))
      };
    }

    if (provider === 'ollama') {
      const base = (params.baseUrl || 'http://127.0.0.1:11434').replace(/\/$/, '');
      const res = await fetch(`${base}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: params.model || 'qwen2.5:7b',
          stream: false,
          format: 'json',
          options: { num_predict: params.maxTokens, temperature: 0.4 },
          messages: [
            { role: 'system', content: params.systemPrompt },
            { role: 'user', content: params.userPrompt }
          ]
        })
      });
      const json: any = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error || `Ollama 请求失败 (${res.status})`);
      }
      const text = json?.message?.content || '';
      return {
        text,
        promptTokensEst: Math.ceil(params.userPrompt.length / 3),
        completionTokensEst: Math.ceil(text.length / 3)
      };
    }

    // OpenAI-compatible (deepseek, openai, siliconflow, custom)
    let base = (params.baseUrl || '').trim().replace(/\/$/, '');
    if (!base) {
      if (provider === 'deepseek') base = 'https://api.deepseek.com/v1';
      else if (provider === 'siliconflow') base = 'https://api.siliconflow.cn/v1';
      else base = 'https://api.openai.com/v1';
    }
    const url = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.apiKey}`
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: params.model || (provider === 'deepseek' ? 'deepseek-chat' : 'gpt-4o-mini'),
        temperature: 0.4,
        max_tokens: params.maxTokens,
        messages: [
          { role: 'system', content: params.systemPrompt },
          { role: 'user', content: params.userPrompt }
        ]
      })
    });
    const json: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json?.error?.message || `模型接口错误 (${res.status})`);
    }
    const text = json?.choices?.[0]?.message?.content || '';
    if (!text) throw new Error('模型返回内容为空。');
    return {
      text,
      promptTokensEst: Number(json?.usage?.prompt_tokens || Math.ceil(params.userPrompt.length / 3)),
      completionTokensEst: Number(json?.usage?.completion_tokens || Math.ceil(text.length / 3))
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function executeAiAction(
  user: User,
  action: AiActionName,
  payload: Record<string, any>
) {
  const cfg = await ensureSiteConfig();

  // 1. Validate essay length locally before touching locks/credits/LLM
  if (action === 'manage-submission') {
    const words = countWords(String(payload.essay || ''));
    if (words < 30 || words > 1200) {
      throw new AiServiceError(
        400,
        'ESSAY_WORD_BOUNDS',
        `为了避免无效消耗 Token，提交 AI 批改的作文字数须在 30–1200 词之间（当前为 ${words} 词）。`
      );
    }
  }

  // 2. Single-flight per-user lock
  if (inFlightUsers.has(user.id)) {
    throw new AiServiceError(429, 'CONCURRENT_REQUEST', '您有一条 AI 任务正在处理中，请稍候片刻再点击。');
  }

  // 3. Global concurrency cap
  if (globalInFlightCount >= cfg.maxGlobalConcurrent) {
    throw new AiServiceError(503, 'SERVER_BUSY', '当前在线 AI 批改人数较多，请 3 秒后重试。');
  }

  // 4. Cooldown check
  if (user.lastAiAt) {
    const elapsedSec = (Date.now() - user.lastAiAt.getTime()) / 1000;
    if (elapsedSec < cfg.cooldownSeconds) {
      const waitSec = Math.ceil(cfg.cooldownSeconds - elapsedSec);
      throw new AiServiceError(
        429,
        'COOLDOWN_ACTIVE',
        `操作过于频繁，请 ${waitSec} 秒后再发起下一次 AI 调用。`
      );
    }
  }

  // 5. Daily cap check
  const today = todayDateCn();
  const currentDaily = user.dailyAiDate === today ? user.dailyAiCount : 0;
  const dailyLimit = user.aiBillingMode === 'byok' ? cfg.dailyByokLimit : cfg.dailySiteLimit;
  if (currentDaily >= dailyLimit) {
    throw new AiServiceError(
      429,
      'DAILY_LIMIT_REACHED',
      `今日 AI 调用已达上限（${dailyLimit} 次），明日 00:00 自动重置。`
    );
  }

  // 6. Build prompt & cache key
  const { systemPrompt, userPrompt, cachePayload } = buildPrompts(action, payload);
  const cacheKey = sha256Hex(`${action}:${JSON.stringify(cachePayload)}`);

  // 7. Cache lookup (0 fen, 0 token!)
  const cached = await prisma.aiCache.findUnique({ where: { cacheKey } });
  if (cached) {
    await prisma.$transaction([
      prisma.aiCache.update({ where: { id: cached.id }, data: { hitCount: { increment: 1 } } }),
      prisma.aiUsageLog.create({
        data: {
          userId: user.id,
          action,
          billingMode: 'cache',
          provider: 'cache',
          model: 'sha256-cache',
          cacheHit: true,
          chargedFen: 0,
          status: 'ok'
        }
      })
    ]);

    return {
      result: JSON.parse(cached.responseJson),
      billing: {
        mode: 'cache',
        cacheHit: true,
        chargedFen: 0,
        creditsFen: user.creditsFen
      }
    };
  }

  // 8. Billing & provider pre-flight check (BEFORE any LLM network call!)
  const billingMode = user.aiBillingMode === 'byok' ? 'byok' : 'site_paid';
  const priceFen = billingMode === 'site_paid' ? getPriceFen(action, payload, cfg) : 0;

  let provider = '';
  let model = '';
  let baseUrl = '';
  let apiKey = '';

  if (billingMode === 'byok') {
    provider = user.byokProvider || 'gemini';
    model = user.byokModel || 'gemini-3.5-flash-lite';
    baseUrl = user.byokBaseUrl || '';
    apiKey = decryptSecret(user.byokApiKeyEnc);
    if (provider !== 'ollama' && !apiKey) {
      throw new AiServiceError(
        400,
        'BYOK_KEY_MISSING',
        '您已选择「选项 1：自带 AI Key」，请先在 AI 设置弹窗填入您自己的 API Key。'
      );
    }
  } else {
    if (user.creditsFen < priceFen) {
      throw new AiServiceError(
        402,
        'INSUFFICIENT_CREDITS',
        `积分余额不足：本次需要 ${(priceFen / 100).toFixed(2)} 积分（¥${(priceFen / 100).toFixed(
          2
        )}），当前仅剩 ${(user.creditsFen / 100).toFixed(2)} 积分。请兑换充值码或切换「自带 AI Key」。`,
        { requiredFen: priceFen, balanceFen: user.creditsFen }
      );
    }
    provider = cfg.siteAiProvider || process.env.SITE_DEFAULT_PROVIDER || 'gemini';
    model = cfg.siteAiModel || process.env.SITE_DEFAULT_MODEL || 'gemini-3.5-flash-lite';
    baseUrl = cfg.siteAiBaseUrl || process.env.SITE_DEFAULT_BASE_URL || '';
    apiKey = decryptSecret(cfg.siteAiApiKeyEnc) || process.env.SITE_DEFAULT_API_KEY || '';
    if (provider !== 'ollama' && !apiKey) {
      throw new AiServiceError(
        503,
        'SITE_AI_NOT_CONFIGURED',
        '站长尚未配置官方付费 AI 接口 Key，请先切换到「选项 1：自带 AI Key」使用，或联系管理员配置。'
      );
    }
  }

  // 9. Acquire locks and invoke upstream LLM
  inFlightUsers.add(user.id);
  globalInFlightCount += 1;
  const llmStart = Date.now();

  try {
    const llmResp = await callUpstreamLlm({
      provider,
      model,
      apiKey,
      baseUrl,
      systemPrompt,
      userPrompt,
      maxTokens: getMaxTokens(action)
    });
    const llmLatencyMs = Date.now() - llmStart;

    const parsedResult = parseAiJson(llmResp.text);

    // 10. Atomic billing deduction + usage log + cache store
    const updatedBalance = await prisma.$transaction(async (tx) => {
      let balanceAfter = user.creditsFen;

      if (billingMode === 'site_paid' && priceFen > 0) {
        const dec = await tx.user.updateMany({
          where: { id: user.id, creditsFen: { gte: priceFen } },
          data: {
            creditsFen: { decrement: priceFen },
            dailyAiCount: currentDaily + 1,
            dailyAiDate: today,
            lastAiAt: new Date()
          }
        });
        if (dec.count === 0) {
          throw new AiServiceError(402, 'INSUFFICIENT_CREDITS', '并发扣费检查失败：积分余额不足。');
        }
        const fresh = await tx.user.findUnique({ where: { id: user.id } });
        balanceAfter = fresh ? fresh.creditsFen : Math.max(0, user.creditsFen - priceFen);

        await tx.billingLedger.create({
          data: {
            userId: user.id,
            kind: 'ai_spend',
            amountFen: -priceFen,
            balanceAfterFen: balanceAfter,
            description: `AI 功能扣费：${action}（${model}）`
          }
        });
      } else {
        await tx.user.update({
          where: { id: user.id },
          data: {
            dailyAiCount: currentDaily + 1,
            dailyAiDate: today,
            lastAiAt: new Date()
          }
        });
      }

      await tx.aiUsageLog.create({
        data: {
          userId: user.id,
          action,
          billingMode,
          provider,
          model,
          cacheHit: false,
          promptTokensEst: llmResp.promptTokensEst,
          completionTokensEst: llmResp.completionTokensEst,
          chargedFen: priceFen,
          latencyMs: llmLatencyMs,
          status: 'ok'
        }
      });

      await tx.aiCache.upsert({
        where: { cacheKey },
        update: { responseJson: JSON.stringify(parsedResult) },
        create: {
          cacheKey,
          action,
          responseJson: JSON.stringify(parsedResult),
          hitCount: 0
        }
      });

      return balanceAfter;
    });

    return {
      result: parsedResult,
      billing: {
        mode: billingMode,
        cacheHit: false,
        chargedFen: priceFen,
        creditsFen: updatedBalance
      }
    };
  } catch (err: any) {
    if (err instanceof AiServiceError) throw err;

    await prisma.aiUsageLog.create({
      data: {
        userId: user.id,
        action,
        billingMode,
        provider,
        model,
        cacheHit: false,
        chargedFen: 0,
        latencyMs: Date.now() - llmStart,
        status: 'error',
        errorMsg: String(err?.message || 'Unknown AI error').slice(0, 300)
      }
    });

    throw new AiServiceError(
      502,
      'UPSTREAM_AI_ERROR',
      `AI 服务调用失败（未扣除积分）：${err?.message || '请检查模型或 Key 设置'}`
    );
  } finally {
    inFlightUsers.delete(user.id);
    globalInFlightCount = Math.max(0, globalInFlightCount - 1);
  }
}

export async function testOfficialAiConnection() {
  const cfg = await ensureSiteConfig();
  const provider = cfg.siteAiProvider || process.env.SITE_DEFAULT_PROVIDER || 'gemini';
  const model = cfg.siteAiModel || process.env.SITE_DEFAULT_MODEL || 'gemini-3.5-flash-lite';
  const baseUrl = cfg.siteAiBaseUrl || process.env.SITE_DEFAULT_BASE_URL || '';
  const apiKey = decryptSecret(cfg.siteAiApiKeyEnc) || process.env.SITE_DEFAULT_API_KEY || '';

  if (provider !== 'ollama' && !apiKey) {
    throw new AiServiceError(
      400,
      'SITE_AI_NOT_CONFIGURED',
      '请先填写「官方 API Key」并点击「保存站长配置」，再测试连通性。'
    );
  }

  const startedAt = Date.now();
  try {
    await callUpstreamLlm({
      provider,
      model,
      apiKey,
      baseUrl,
      systemPrompt: 'Reply in JSON only.',
      userPrompt: 'Return {"pong": true}',
      maxTokens: 128
    });
    return {
      ok: true,
      provider,
      model,
      latencyMs: Date.now() - startedAt
    };
  } catch (err: any) {
    const rawMsg = String(err?.message || 'Unknown error');
    const locationHint = /location is not supported/i.test(rawMsg)
      ? '（提示：Google Gemini API 不支持香港节点 IP，部署时请务必选择新加坡或东京节点！）'
      : '';
    throw new AiServiceError(
      502,
      'UPSTREAM_AI_ERROR',
      `官方 AI 接口连通性测试失败：${rawMsg}${locationHint}`
    );
  }
}
