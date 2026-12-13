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

const PROMPT_CACHE_VERSION = 'v3-full-coach-3';

interface SegmentedSentence {
  index: number;
  paragraph: number;
  text: string;
}

function splitEssayIntoSentences(essay: string): SegmentedSentence[] {
  const paragraphs = (essay || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const abbrToken = '__ABBR_DOT__';
  const numToken = '__NUM_DOT__';
  const results: SegmentedSentence[] = [];
  let idx = 1;

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx += 1) {
    const para = paragraphs[pIdx];
    const masked = para
      .replace(/\b(e\.g|i\.e|etc|vs|Mr|Mrs|Ms|Dr|Prof|U\.S|U\.K|No|Fig)\./gi, (m) =>
        m.replace(/\./g, abbrToken)
      )
      .replace(/(\d)\.(\d)/g, `$1${numToken}$2`);

    const parts = masked
      .split(/(?<=[.!?。！？])\s+/)
      .map((s) =>
        s
          .replace(new RegExp(abbrToken, 'g'), '.')
          .replace(new RegExp(numToken, 'g'), '.')
          .trim()
      )
      .filter(Boolean);

    for (const part of parts) {
      results.push({ index: idx, paragraph: pIdx + 1, text: part });
      idx += 1;
    }
  }

  return results;
}

function normalizeManageSubmissionResult(parsed: any, essay: string): any {
  if (!parsed || typeof parsed !== 'object') return parsed;
  const sentences = splitEssayIntoSentences(essay);

  if (Array.isArray(parsed.grammarFixes)) {
    parsed.grammarFixes = parsed.grammarFixes.map((item: any, idx: number) => {
      const fix = item && typeof item === 'object' ? { ...item } : {};
      const parsedIdx = Number(fix.index);
      const sIdx = Number.isInteger(parsedIdx) && parsedIdx >= 1 && parsedIdx <= sentences.length ? parsedIdx - 1 : idx;
      const seg = sentences[sIdx];
      if (seg) {
        if (!fix.original || !essay.includes(String(fix.original))) {
          fix.original = seg.text;
        }
        fix.index = Number.isInteger(parsedIdx) && parsedIdx >= 1 ? parsedIdx : seg.index;
        fix.paragraph = Number(fix.paragraph) || seg.paragraph;
      }
      fix.fixed = String(fix.fixed || fix.grammarCorrected || fix.original || '').trim();
      if (!fix.grammarCorrected) {
        fix.grammarCorrected = fix.fixed;
      }
      fix.reasonZh = String(fix.reasonZh || '').trim();
      if (!Array.isArray(fix.keyUpgrades)) {
        fix.keyUpgrades = [];
      }
      return fix;
    });
  }

  const fullEssay = String(parsed.upgradedFullEssay || parsed.customModelEssay || '').trim();
  if (fullEssay) {
    parsed.upgradedFullEssay = fullEssay;
    parsed.customModelEssay = fullEssay;
  }
  return parsed;
}

export function getPriceFen(action: AiActionName, _payload: Record<string, any>, cfg: SiteConfig): number {
  switch (action) {
    case 'manage-submission':
      return cfg.priceGradeFen;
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
      return 12000;
    case 'update-model-essay':
      return 6000;
    case 'brainstorm':
    case 'mistake-summary':
      return 3500;
    case 'colloc-sentence':
      return 2000;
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
    const sentences = splitEssayIntoSentences(essay);
    const numberedSentences = sentences
      .map((s) => `[第${s.paragraph}段·第${s.index}句] ${s.text}`)
      .join('\n');
    const minWordsReq =
      task === 'Task 1'
        ? '必须达到 185-220 英文词（绝对不得低于 165 词），严格包含 4 个独立段落：开头改写(30-40词) + Overview总览段(45-55词) + 细节对比段1(55-65词) + 细节对比段2(55-65词)'
        : '必须达到 275-320 英文词（绝对不得低于 260 词），严格包含 4 个饱满段落：引言段(45-55词) + 主体段1(90-110词，展开原因+因果推导+具体例证) + 主体段2(90-110词，展开对比/让步+深入分析+例证) + 结尾段(40-50词)';

    return {
      cachePayload: { task, prompt, essay, targetBand },
      systemPrompt:
        '你是雅思官方资深前考官兼全能高分写作私教。只输出纯 JSON（严禁 markdown 代码块），所有点评必须深入详尽、言之有物，逐句精改一句不漏，且必须写出完整的多段式地道高分全文。',
      userPrompt: `请严格对照雅思官方写作评分标准（${task === 'Task 1' ? 'TA' : 'TR'}, CC, LR, GRA）全面精批以下 ${task} 作文（目标分 ${targetBand}），并对作文的【每一句话】做语法纠错与地道母语升格，最后保留考生核心思路定制一篇【完整的高分地道全文】。\n\n题目：\n${prompt}\n\n考生原文（完整分段）：\n${essay}\n\n系统预拆分的全部句子（共 ${sentences.length} 句）：\n${numberedSentences}\n\n请严格返回纯 JSON 对象，字段如下：\n{\n  "band": 6.5,\n  "subScores": { "${task === 'Task 1' ? 'TA' : 'TR'}": 6.5, "CC": 6.5, "LR": 6.0, "GRA": 6.5 },\n  "summaryZh": "详尽中文总评与冲刺目标分路线图（220-360字：全面分析文章亮点、四大维度核心失分根源、当前水平与目标分差距，以及接下来3步可落地的提分重点，严禁敷衍简短）",\n  "criteriaFeedbackZh": {\n    "${task === 'Task 1' ? 'TA' : 'TR'}": "任务回应/完成度深度点评（80-150字，结合考生原文具体论点或数据指出得失与改进方式）",\n    "CC": "连贯与衔接深度点评（80-150字，分析段间推进、句间指代与衔接词自然度）",\n    "LR": "词汇资源深度点评（80-150字，指出重复用词、搭配不当与中式直译痛点及高分替换方向）",\n    "GRA": "语法多样性与准确性深度点评（80-150字，分析从句比例、时态单复数与复杂句把控力）"\n  },\n  "logicCheckZh": "审题精准度、篇章结构与逐段逻辑推进深度诊断（180-300字：逐段剖析观点是否扣题、论证因果链是否严密、有没有逻辑跳跃或例证单薄的问题，并给出具体补强建议）",\n  "grammarFixes": [\n    {\n      "index": 1,\n      "paragraph": 1,\n      "original": "必须与上面 [第X段·第Y句] 的原句英文完全一致",\n      "grammarCorrected": "基础语法纠错版（仅修正拼写、时态、单复数、冠词、主谓一致和搭配硬伤，保留原句基本骨架）",\n      "fixed": "地道高分母语升格版（在忠实保留原句核心意思的前提下，重构为 Band 8.0+ 自然地道的母语学术表达）",\n      "keyUpgrades": ["原表达 -> 地道升级表达"],\n      "reasonZh": "深度逐句精讲（60-120字：既明确指出原句的语法漏洞或Chinglish根源，也详细讲清升格版在词组搭配、信息密度与句法结构上的妙处）"\n    }\n  ],\n  "upgradedFullEssay": "定制更地道的表达 · 完整全文高分重写（严格保留考生原文立场、分论点与核心论据，将整篇作文从开头到结尾完整升级为 Band 8.0-8.5 地道母语学术全文；段落之间使用 \\n\\n 分隔；${minWordsReq}；严禁只改写一段或省略任何段落！）",\n  "fullEssayNotesZh": ["第1段升格解析：...", "第2段升格解析：...", "第3段升格解析：...", "第4段升格解析：..."],\n  "newCollocations": [\n    { "phrase": "贴合本题的高频地道英文搭配", "zh": "精准中文释义", "avoid": "应避免的中式表达", "category": "通用话题" }\n  ],\n  "newVocab": [\n    { "word": "高分学术核心词", "phonetic": "/.../", "pos": "adj./v./n.", "meaning": "中文释义", "example": "贴合本题的完整英文高分例句" }\n  ]\n}\n\n硬性要求：\n1. "grammarFixes" 数组必须严格涵盖上面列出的全部 ${sentences.length} 个句子（index 从 1 到 ${sentences.length}），一句不漏！即使某句原句本身较正确，也必须保留 original 并给出更地道凝练的 fixed 升格方案与精讲。\n2. "upgradedFullEssay" 必须是完整的全文（多段、英文字符达标），绝不能只输出单个段落。\n3. 提取 5-8 组 "newCollocations" 和 5-8 个 "newVocab"。`
    };
  }

  if (action === 'update-model-essay') {
    const task = String(payload.task || 'Task 2');
    const prompt = String(payload.prompt || '');
    const currentModel = String(payload.currentModel || '');
    const instruction = String(payload.instruction || '结合我的常见表达，优化为更自然地道、句式丰富的 Band 8.0 全文范文');
    const minWordsReq =
      task === 'Task 1'
        ? '必须达到 185-220 英文词（4 个完整段落）'
        : '必须达到 275-320 英文词（4-5 个饱满段落，每段主体段 90-110 词，充分展开论证与例证）';
    return {
      cachePayload: { task, prompt, currentModel, instruction },
      systemPrompt: '你是雅思写作 8.5 分考官教练。只输出纯 JSON（不要 markdown 代码块），必须生成完整、自然地道的全文范文并附深度讲解。',
      userPrompt: `请根据用户要求重写并全面升格这篇雅思 ${task} 范文。\n题目：${prompt}\n现有范文：\n${currentModel}\n用户定制要求：${instruction}\n\n返回 JSON：\n{\n  "modelEssay": "更新后的完整英文全文范文（段落间用 \\n\\n 分隔，${minWordsReq}，严禁截断或偷工减料）",\n  "highlightsZh": ["改动亮点1（40-80字，说明段落推进或逻辑升级）", "改动亮点2", "改动亮点3", "改动亮点4", "改动亮点5"],\n  "keyExpressions": [\n    { "phrase": "新版全文中使用的地道表达", "zh": "中文释义", "usageNoteZh": "考场套用场景与搭配注意（30-60字）" }\n  ]\n}`
    };
  }

  if (action === 'brainstorm') {
    const task = String(payload.task || 'Task 2');
    const topic = String(payload.topic || '');
    const prompt = String(payload.prompt || '');
    return {
      cachePayload: { task, topic, prompt },
      systemPrompt: '你是雅思写作高分思路架构师。只输出纯 JSON（不要 markdown 代码块），提供考场可直接落地展开的完整段落蓝图与地道英文论据。',
      userPrompt: `请为这道雅思 ${task}（话题：${topic}）生成深度破题方案、完整首尾段示范及主体段地道论证模块。\n题目：${prompt}\n\n返回 JSON：\n{\n  "stanceZh": "审题陷阱提示与推荐高分立意（80-150字）",\n  "introBlueprintEn": "可直接借鉴的完整地道英文开头段示范（45-65词）",\n  "logicSteps": ["Step 1 ...", "Step 2 ...", "Step 3 ...", "Step 4 ..."],\n  "bodyIdeas": [\n    {\n      "headingZh": "主体段1核心分论点（中文概括）",\n      "topicSentenceEn": "高分主题句（15-25词）",\n      "argumentEn": "核心英文递进论证（50-80词，体现因果/对比/让步逻辑）",\n      "exampleEn": "可直接嵌入的英文具体例证（30-50词）",\n      "exampleZh": "例证中文说明与拓展方向"\n    },\n    {\n      "headingZh": "主体段2核心分论点（中文概括）",\n      "topicSentenceEn": "高分主题句（15-25词）",\n      "argumentEn": "核心英文递进论证（50-80词）",\n      "exampleEn": "可直接嵌入的英文具体例证（30-50词）",\n      "exampleZh": "例证中文说明与拓展方向"\n    }\n  ],\n  "conclusionBlueprintEn": "可直接借鉴的完整地道英文结尾段示范（35-55词）",\n  "mustUseCollocations": ["搭配1", "搭配2", "搭配3", "搭配4", "搭配5", "搭配6"]\n}`
    };
  }

  if (action === 'colloc-sentence') {
    const phrase = String(payload.phrase || '');
    const zh = String(payload.zh || '');
    const topic = String(payload.topic || '通用话题');
    return {
      cachePayload: { phrase, zh, topic },
      systemPrompt: '你是雅思词汇搭配教练。只输出纯 JSON（不要 markdown 代码块），讲解地道用法、高级句型变化与中式避坑细节。',
      userPrompt: `请用雅思搭配 "${phrase}"（${zh}），围绕话题「${topic}」编写 3 个不同高分句型（如让步状语从句/倒装/分词结构或非限制性定语从句）的考场示范句，并给出深度避坑解析与同义高分替换。\n返回 JSON：\n{\n  "sentences": [\n    { "patternZh": "句型标签（如：让步+因果句型）", "en": "地道英文高分例句1（22-35词）", "zh": "精准中文翻译1" },\n    { "patternZh": "句型标签2", "en": "地道英文高分例句2（22-35词）", "zh": "精准中文翻译2" },\n    { "patternZh": "句型标签3", "en": "地道英文高分例句3（22-35词）", "zh": "精准中文翻译3" }\n  ],\n  "tipZh": "考场使用深度避坑提醒（80-140字：涵盖介词/冠词固定搭配、语域正式度与常见中式直译误区）",\n  "synonyms": ["同义地道高分表达1", "同义地道高分表达2", "同义地道高分表达3"]\n}`
    };
  }

  // mistake-summary
  const mistakes = Array.isArray(payload.mistakes) ? payload.mistakes.slice(0, 12) : [];
  return {
    cachePayload: { mistakes },
    systemPrompt: '你是雅思写作资深错题诊断私教。只输出纯 JSON（不要 markdown 代码块），提供有具体例句对比和可执行计划的考前冲刺方案。',
    userPrompt: `请深入归纳学生最近提交记录里的共性失分点，生成一份详尽可执行的「考前 7 天抢分诊断报告」。\n历史记录摘要：\n${JSON.stringify(mistakes)}\n\n返回 JSON：\n{\n  "topWeaknessesZh": ["共性薄弱点1（50-90字，结合出错频率与具体病因）", "薄弱点2", "薄弱点3", "薄弱点4"],\n  "drillPlanZh": ["第1-2天训练方案（50-90字，明确练什么题型、达成什么指标）", "第3-4天训练方案", "第5-6天训练方案", "第7天模考与自检策略"],\n  "checklistEn": ["考前必查英文语法与地道表达对比1（如 Wrong -> Better）", "必查点2", "必查点3", "必查点4", "必查点5"]\n}`
  };
}

function repairUnescapedJsonStrings(input: string): string {
  let out = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      out += ch;
      if (inString) escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      out += ch;
      continue;
    }
    if (inString) {
      if (ch === '\n') {
        out += '\\n';
        continue;
      }
      if (ch === '\r') {
        out += '\\r';
        continue;
      }
      if (ch === '\t') {
        out += '\\t';
        continue;
      }
    }
    out += ch;
  }
  return out;
}

function parseAiJson(rawText: string): unknown {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const tryParse = (candidate: string): unknown => {
    try {
      return JSON.parse(candidate);
    } catch {
      return JSON.parse(repairUnescapedJsonStrings(candidate));
    }
  };

  try {
    return tryParse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return tryParse(cleaned.slice(start, end + 1));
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
}): Promise<{ text: string; promptTokensEst: number; completionTokensEst: number; usedModel?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    const provider = params.provider.toLowerCase();

    if (provider === 'gemini') {
      const primaryModel = params.model || 'gemini-3.5-flash-lite';
      const fallbackPool = [
        'gemini-3.5-flash-lite',
        'gemini-3.6-flash',
        'gemini-3.8-flash',
        'gemini-4-hydrogen'
      ];
      const candidates = [
        primaryModel,
        primaryModel,
        ...fallbackPool.filter((m) => m !== primaryModel)
      ];

      let lastErrMsg = 'Gemini 请求失败。';
      for (let attemptIdx = 0; attemptIdx < candidates.length; attemptIdx += 1) {
        const candidateModel = candidates[attemptIdx];
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          candidateModel
        )}:generateContent?key=${encodeURIComponent(params.apiKey)}`;

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: params.systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: params.userPrompt }] }],
            generationConfig: {
              temperature: 0.45,
              maxOutputTokens: Math.max(params.maxTokens, 16384),
              responseMimeType: 'application/json'
            }
          })
        });

        const json: any = await res.json().catch(() => ({}));
        if (res.ok) {
          const parts = json?.candidates?.[0]?.content?.parts || [];
          const text =
            parts
              .filter((p: any) => !p?.thought && typeof p?.text === 'string')
              .map((p: any) => p.text)
              .join('') ||
            parts[0]?.text ||
            '';
          if (text) {
            return {
              text,
              promptTokensEst: Number(json?.usageMetadata?.promptTokenCount || Math.ceil(params.userPrompt.length / 3)),
              completionTokensEst: Number(json?.usageMetadata?.candidatesTokenCount || Math.ceil(text.length / 3)),
              usedModel: candidateModel
            };
          }
          lastErrMsg = 'Gemini 返回为空。';
        } else {
          lastErrMsg = json?.error?.message || `Gemini API 错误 (${res.status})`;
        }

        const isTransient =
          res.status === 503 ||
          res.status === 429 ||
          /high demand|overloaded|try again|temporarily unavailable|resource exhausted/i.test(lastErrMsg);
        const isLast = attemptIdx >= candidates.length - 1;
        if (!isTransient || isLast) {
          throw new Error(lastErrMsg);
        }

        await sleep(attemptIdx === 0 ? 1800 : 800);
      }

      throw new Error(lastErrMsg);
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
          options: { num_predict: Math.min(params.maxTokens, 8192), temperature: 0.45 },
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
        temperature: 0.45,
        max_tokens: Math.min(params.maxTokens, 8000),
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
  const cacheKey = sha256Hex(`${PROMPT_CACHE_VERSION}:${action}:${JSON.stringify(cachePayload)}`);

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

    let parsedResult: any = parseAiJson(llmResp.text);
    if (action === 'manage-submission') {
      parsedResult = normalizeManageSubmissionResult(parsedResult, String(payload.essay || '').trim());

      const taskName = String(payload.task || 'Task 2');
      const minFullWords = taskName === 'Task 1' ? 165 : 260;
      const currentFullEssay = String(parsedResult?.upgradedFullEssay || '');
      if (countWords(currentFullEssay) < minFullWords) {
        try {
          const targetRange = taskName === 'Task 1' ? '185-220 英文词（4 段：开头改写+Overview总览+细节段1+细节段2）' : '280-320 英文词（4 段：引言段45词+主体段一100词+主体段二100词+结尾段45词）';
          const expandResp = await callUpstreamLlm({
            provider,
            model: llmResp.usedModel || model,
            apiKey,
            baseUrl,
            systemPrompt: '你是雅思写作 8.5 分考官教练。只输出纯 JSON，不要 markdown 代码块。必须严格写足要求的英文词数与段落。',
            userPrompt: `下面这篇「定制地道全文」目前仅有 ${countWords(currentFullEssay)} 词，未达到雅思 ${taskName} 考场满篇幅标准。请在严格保留原有立场与分论点的基础上，补充更深入的因果推导、让步对比与具体英文例证，将其扩写并润色为地道母语学术全文。\n\n题目：${String(payload.prompt || '')}\n当前偏短版本：\n${currentFullEssay}\n\n硬性要求：总词数必须达到 ${targetRange}，段落间使用 \\n\\n 分隔！\n\n返回 JSON：\n{\n  "upgradedFullEssay": "扩写后的完整地道英文全文",\n  "fullEssayNotesZh": ["第1段升格解析：...", "第2段升格解析：...", "第3段升格解析：...", "第4段升格解析：..."]\n}`,
            maxTokens: 4000
          });
          const expandedJson: any = parseAiJson(expandResp.text);
          const expandedEssay = String(expandedJson?.upgradedFullEssay || '').trim();
          if (countWords(expandedEssay) > countWords(currentFullEssay)) {
            parsedResult.upgradedFullEssay = expandedEssay;
            parsedResult.customModelEssay = expandedEssay;
            if (Array.isArray(expandedJson?.fullEssayNotesZh) && expandedJson.fullEssayNotesZh.length > 0) {
              parsedResult.fullEssayNotesZh = expandedJson.fullEssayNotesZh;
            }
          }
        } catch {
          // Keep initial full essay if optional expansion fails
        }
      }
    }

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

        const effectiveModel = llmResp.usedModel || model;
        await tx.billingLedger.create({
          data: {
            userId: user.id,
            kind: 'ai_spend',
            amountFen: -priceFen,
            balanceAfterFen: balanceAfter,
            description: `AI 功能扣费：${action}（${effectiveModel}）`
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
          model: llmResp.usedModel || model,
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
