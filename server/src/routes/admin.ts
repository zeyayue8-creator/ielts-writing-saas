import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { prisma, ensureSiteConfig } from '../lib/prisma.js';
import { decryptSecret, encryptSecret, maskSecret } from '../lib/crypto.js';
import { sendTestEmail } from '../lib/mailer.js';
import { AiServiceError, getRuntimeAiState, testOfficialAiConnection } from '../lib/aiService.js';
import { requireAuth, requireAdmin, sanitizeUser, type AuthRequest } from '../middleware/auth.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

function randomBlock(len = 4): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += chars[crypto.randomInt(0, chars.length)];
  }
  return out;
}

function toCnDateKey(d: Date): string {
  return new Date(d.getTime() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function detectMailChannel(smtpHost: string): string {
  const h = (smtpHost || '').trim().toLowerCase();
  if (!h) return '未配置';
  if (h.startsWith('https://')) return 'Google / HTTPS 中继 (443)';
  if (h === 'brevo-api') return 'Brevo HTTPS (443)';
  if (h === 'resend-api') return 'Resend HTTPS (443)';
  return `SMTP (${h})`;
}

adminRouter.get('/monitor', async (_req, res) => {
  const t0 = Date.now();
  const cfg = await ensureSiteConfig();
  const dbLatencyMs = Date.now() - t0;

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);

  const [
    totalCalls,
    cacheHits,
    errorCalls,
    usageAgg,
    recentAiLogs,
    recentOtpLogs,
    weekAiLogs,
    weekSubs,
    weekUsers
  ] = await Promise.all([
    prisma.aiUsageLog.count(),
    prisma.aiUsageLog.count({ where: { cacheHit: true } }),
    prisma.aiUsageLog.count({ where: { status: 'error' } }),
    prisma.aiUsageLog.aggregate({
      _sum: {
        chargedFen: true,
        promptTokensEst: true,
        completionTokensEst: true
      }
    }),
    prisma.aiUsageLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 40,
      include: { user: { select: { email: true } } }
    }),
    prisma.emailOtp.findMany({
      orderBy: { createdAt: 'desc' },
      take: 25
    }),
    prisma.aiUsageLog.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true, cacheHit: true, chargedFen: true }
    }),
    prisma.submission.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true }
    }),
    prisma.user.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true }
    })
  ]);

  const mem = process.memoryUsage();
  const runtimeAi = getRuntimeAiState();
  const promptTokens = usageAgg._sum.promptTokensEst || 0;
  const completionTokens = usageAgg._sum.completionTokensEst || 0;
  const totalRevenueFen = usageAgg._sum.chargedFen || 0;
  const estCostFen =
    promptTokens + completionTokens > 0
      ? Math.max(1, Math.ceil(((promptTokens + completionTokens * 3) / 1000) * 1.2))
      : 0;
  const grossProfitFen = totalRevenueFen - estCostFen;
  const grossMarginPct =
    totalRevenueFen > 0 ? Math.round((grossProfitFen / totalRevenueFen) * 1000) / 10 : 100;
  const cacheHitRatePct = totalCalls > 0 ? Math.round((cacheHits / totalCalls) * 1000) / 10 : 0;

  // Build 7-day daily series in UTC+8
  const dayMap = new Map<
    string,
    { date: string; aiCalls: number; cacheHits: number; spentFen: number; submissions: number; newUsers: number }
  >();
  for (let i = 6; i >= 0; i -= 1) {
    const key = toCnDateKey(new Date(Date.now() - i * 24 * 3600 * 1000));
    dayMap.set(key, { date: key, aiCalls: 0, cacheHits: 0, spentFen: 0, submissions: 0, newUsers: 0 });
  }
  for (const row of weekAiLogs) {
    const entry = dayMap.get(toCnDateKey(row.createdAt));
    if (entry) {
      entry.aiCalls += 1;
      if (row.cacheHit) entry.cacheHits += 1;
      entry.spentFen += row.chargedFen;
    }
  }
  for (const s of weekSubs) {
    const entry = dayMap.get(toCnDateKey(s.createdAt));
    if (entry) entry.submissions += 1;
  }
  for (const u of weekUsers) {
    const entry = dayMap.get(toCnDateKey(u.createdAt));
    if (entry) entry.newUsers += 1;
  }

  const smtpHost = cfg.smtpHost || process.env.SMTP_HOST || '';
  const hasSiteAiKey = Boolean(
    decryptSecret(cfg.siteAiApiKeyEnc) || process.env.SITE_DEFAULT_API_KEY || cfg.siteAiProvider === 'ollama'
  );
  const hasMailConfigured = Boolean(smtpHost && (cfg.smtpUser || process.env.SMTP_USER));

  res.json({
    serverHealth: {
      uptimeSec: Math.floor(process.uptime()),
      rssMb: Math.round(mem.rss / 1024 / 1024),
      heapUsedMb: Math.round(mem.heapUsed / 1024 / 1024),
      nodeVersion: process.version,
      dbLatencyMs,
      activeAiConcurrent: runtimeAi.globalInFlightCount,
      maxGlobalConcurrent: cfg.maxGlobalConcurrent,
      aiConfigured: hasSiteAiKey,
      aiModel: cfg.siteAiModel,
      mailConfigured: hasMailConfigured,
      mailChannel: detectMailChannel(smtpHost)
    },
    profitStats: {
      totalCalls,
      cacheHits,
      errorCalls,
      cacheHitRatePct,
      promptTokens,
      completionTokens,
      totalRevenueFen,
      estCostFen,
      grossProfitFen,
      grossMarginPct
    },
    dailySeries: Array.from(dayMap.values()),
    recentAiLogs: recentAiLogs.map((l) => ({
      id: l.id,
      userEmail: l.user?.email || '-',
      action: l.action,
      billingMode: l.billingMode,
      provider: l.provider,
      model: l.model,
      cacheHit: l.cacheHit,
      promptTokensEst: l.promptTokensEst,
      completionTokensEst: l.completionTokensEst,
      chargedFen: l.chargedFen,
      latencyMs: l.latencyMs,
      status: l.status,
      errorMsg: l.errorMsg,
      createdAt: l.createdAt
    })),
    recentOtpLogs: recentOtpLogs.map((o) => ({
      id: o.id,
      email: o.email,
      purpose: o.purpose,
      attempts: o.attempts,
      consumed: o.consumed,
      expiresAt: o.expiresAt,
      createdAt: o.createdAt
    }))
  });
});

adminRouter.get('/overview', async (_req, res) => {
  const cfg = await ensureSiteConfig();
  const [totalUsers, activatedUsers, totalSubmissions, totalAiCalls, spendAgg, topupAgg, users, codes] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActivated: true } }),
      prisma.submission.count(),
      prisma.aiUsageLog.count(),
      prisma.aiUsageLog.aggregate({ _sum: { chargedFen: true } }),
      prisma.billingLedger.aggregate({
        where: { kind: { in: ['topup', 'admin_grant'] }, amountFen: { gt: 0 } },
        _sum: { amountFen: true }
      }),
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 200,
        include: {
          _count: { select: { submissions: true, aiUsageLogs: true } }
        }
      }),
      prisma.redeemCode.findMany({
        orderBy: { createdAt: 'desc' },
        take: 200,
        include: { usedByUser: { select: { email: true } } }
      })
    ]);

  const siteKeyPlain = decryptSecret(cfg.siteAiApiKeyEnc);
  const smtpPassPlain = decryptSecret(cfg.smtpPassEnc);

  res.json({
    stats: {
      totalUsers,
      activatedUsers,
      totalSubmissions,
      totalAiCalls,
      totalSpentFen: spendAgg._sum.chargedFen || 0,
      totalRechargedFen: topupAgg._sum.amountFen || 0
    },
    users: users.map((u) => {
      let completedLevelsCount = 0;
      try {
        const parsed = JSON.parse(u.progressJson || '{}');
        if (parsed?.completedLevels && typeof parsed.completedLevels === 'object') {
          completedLevelsCount = Object.keys(parsed.completedLevels).length;
        }
      } catch {
        completedLevelsCount = 0;
      }
      return {
        ...sanitizeUser(u),
        submissionsCount: u._count.submissions,
        aiCallsCount: u._count.aiUsageLogs,
        completedLevelsCount
      };
    }),
    codes: codes.map((c) => ({
      id: c.id,
      code: c.code,
      kind: c.kind,
      amountFen: c.amountFen,
      note: c.note,
      usedAt: c.usedAt,
      usedByEmail: c.usedByUser?.email || null,
      createdAt: c.createdAt
    })),
    config: {
      activationPriceFen: cfg.activationPriceFen,
      purchaseGuideText: cfg.purchaseGuideText,
      siteAiProvider: cfg.siteAiProvider,
      siteAiModel: cfg.siteAiModel,
      siteAiBaseUrl: cfg.siteAiBaseUrl,
      hasSiteAiKey: Boolean(siteKeyPlain || process.env.SITE_DEFAULT_API_KEY),
      siteAiKeyMasked: maskSecret(siteKeyPlain),
      smtpHost: cfg.smtpHost,
      smtpPort: cfg.smtpPort,
      smtpSecure: cfg.smtpSecure,
      smtpUser: cfg.smtpUser,
      hasSmtpPass: Boolean(smtpPassPlain),
      smtpFrom: cfg.smtpFrom,
      priceGradeFen: cfg.priceGradeFen,
      priceGradeModelFen: cfg.priceGradeModelFen,
      priceModelFen: cfg.priceModelFen,
      priceBrainstormFen: cfg.priceBrainstormFen,
      priceCollocFen: cfg.priceCollocFen,
      priceMistakeFen: cfg.priceMistakeFen,
      cooldownSeconds: cfg.cooldownSeconds,
      dailySiteLimit: cfg.dailySiteLimit,
      dailyByokLimit: cfg.dailyByokLimit,
      maxGlobalConcurrent: cfg.maxGlobalConcurrent
    }
  });
});

const configUpdateSchema = z.object({
  activationPriceFen: z.number().int().min(0).optional(),
  purchaseGuideText: z.string().trim().max(400).optional(),
  siteAiProvider: z.enum(['gemini', 'deepseek', 'openai', 'siliconflow', 'ollama', 'custom']).optional(),
  siteAiModel: z.string().trim().min(1).optional(),
  siteAiBaseUrl: z.string().trim().optional(),
  siteAiApiKey: z.string().trim().optional(),
  smtpHost: z.string().trim().optional(),
  smtpPort: z.number().int().min(1).max(65535).optional(),
  smtpSecure: z.boolean().optional(),
  smtpUser: z.string().trim().optional(),
  smtpPass: z.string().trim().optional(),
  smtpFrom: z.string().trim().optional(),
  priceGradeFen: z.number().int().min(0).optional(),
  priceGradeModelFen: z.number().int().min(0).optional(),
  priceModelFen: z.number().int().min(0).optional(),
  priceBrainstormFen: z.number().int().min(0).optional(),
  priceCollocFen: z.number().int().min(0).optional(),
  priceMistakeFen: z.number().int().min(0).optional(),
  cooldownSeconds: z.number().int().min(0).max(120).optional(),
  dailySiteLimit: z.number().int().min(1).max(500).optional(),
  dailyByokLimit: z.number().int().min(1).max(500).optional(),
  maxGlobalConcurrent: z.number().int().min(1).max(50).optional()
});

adminRouter.put('/config', async (req, res) => {
  const parsed = configUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }

  const d = parsed.data;
  const updateData: Record<string, any> = {};

  const directFields = [
    'activationPriceFen',
    'purchaseGuideText',
    'siteAiProvider',
    'siteAiModel',
    'siteAiBaseUrl',
    'smtpHost',
    'smtpPort',
    'smtpSecure',
    'smtpUser',
    'smtpFrom',
    'priceGradeFen',
    'priceGradeModelFen',
    'priceModelFen',
    'priceBrainstormFen',
    'priceCollocFen',
    'priceMistakeFen',
    'cooldownSeconds',
    'dailySiteLimit',
    'dailyByokLimit',
    'maxGlobalConcurrent'
  ] as const;

  for (const field of directFields) {
    if (d[field] !== undefined) updateData[field] = d[field];
  }
  if (d.siteAiApiKey && d.siteAiApiKey.length > 0) {
    updateData.siteAiApiKeyEnc = encryptSecret(d.siteAiApiKey);
  }
  if (d.smtpPass && d.smtpPass.length > 0) {
    updateData.smtpPassEnc = encryptSecret(d.smtpPass);
  }

  await prisma.siteConfig.update({ where: { id: 1 }, data: updateData });
  res.json({ ok: true, message: '站长配置已保存。' });
});

const generateCodesSchema = z.object({
  kind: z.enum(['activation', 'topup']),
  count: z.number().int().min(1).max(50).default(5),
  amountFen: z.number().int().min(10).max(1000000).default(1000),
  note: z.string().trim().max(80).optional().default('')
});

adminRouter.post('/codes/generate', async (req, res) => {
  const parsed = generateCodesSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }

  const { kind, count, note } = parsed.data;
  const amountFen = kind === 'activation' ? 990 : parsed.data.amountFen;
  const prefix = kind === 'activation' ? 'VIP' : 'PAY';

  const createdCodes = [];
  for (let i = 0; i < count; i += 1) {
    const code = `${prefix}-${randomBlock(4)}-${randomBlock(4)}`;
    const row = await prisma.redeemCode.create({
      data: { code, kind, amountFen, note }
    });
    createdCodes.push(row);
  }

  res.status(201).json({ ok: true, codes: createdCodes });
});

adminRouter.delete('/codes/:id', async (req, res) => {
  const id = String(req.params.id || '');
  const row = await prisma.redeemCode.findUnique({ where: { id } });
  if (!row) {
    res.status(404).json({ error: 'NOT_FOUND', message: '兑换码不存在。' });
    return;
  }
  if (row.usedAt) {
    res.status(400).json({ error: 'CODE_ALREADY_USED', message: '已核销使用过的兑换码不可作废删除。' });
    return;
  }
  await prisma.redeemCode.delete({ where: { id } });
  res.json({ ok: true, message: `已作废未使用的兑换码 ${row.code}` });
});

const grantSchema = z.object({
  addCreditsFen: z.number().int().min(0).max(1000000).optional().default(0),
  deltaCreditsFen: z.number().int().min(-1000000).max(1000000).optional(),
  setActivated: z.boolean().optional(),
  setDisabled: z.boolean().optional(),
  note: z.string().trim().max(100).optional().default('管理员后台调整')
});

adminRouter.post('/users/:id/grant', async (req: AuthRequest, res) => {
  const parsed = grantSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }

  const targetId = String(req.params.id || '');
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) {
    res.status(404).json({ error: 'NOT_FOUND', message: '用户不存在。' });
    return;
  }

  const { addCreditsFen, deltaCreditsFen, setActivated, setDisabled, note } = parsed.data;
  if (setDisabled !== undefined && target.role === 'admin') {
    res.status(400).json({ error: 'CANNOT_DISABLE_ADMIN', message: '不能冻结站长管理员账号。' });
    return;
  }

  const rawDelta = deltaCreditsFen !== undefined ? deltaCreditsFen : addCreditsFen;
  const nextCreditsFen = Math.max(0, target.creditsFen + rawDelta);
  const actualDelta = nextCreditsFen - target.creditsFen;

  const updated = await prisma.$transaction(async (tx) => {
    const data: Record<string, any> = {};
    if (actualDelta !== 0) data.creditsFen = nextCreditsFen;
    if (setActivated !== undefined) {
      data.isActivated = setActivated;
      if (setActivated && !target.activatedAt) data.activatedAt = new Date();
    }
    if (setDisabled !== undefined) {
      data.isDisabled = setDisabled;
    }

    const u = await tx.user.update({ where: { id: targetId }, data });
    if (actualDelta !== 0) {
      await tx.billingLedger.create({
        data: {
          userId: targetId,
          kind: 'admin_grant',
          amountFen: actualDelta,
          balanceAfterFen: u.creditsFen,
          description: `${note} (${actualDelta >= 0 ? '+' : ''}${(actualDelta / 100).toFixed(2)} 积分)`
        }
      });
    }
    return u;
  });

  res.json({ ok: true, user: sanitizeUser(updated) });
});

adminRouter.post('/test-smtp', async (req: AuthRequest, res) => {
  const targetEmail = String(req.body?.toEmail || req.user?.email || '').trim();
  if (!targetEmail) {
    res.status(400).json({ error: 'EMAIL_REQUIRED', message: '请提供接收测试邮件的邮箱地址。' });
    return;
  }
  try {
    await sendTestEmail(targetEmail);
    res.json({ ok: true, message: `测试邮件已成功发送至 ${targetEmail}，请查收收件箱。` });
  } catch (err: any) {
    res.status(400).json({ error: 'SMTP_TEST_FAILED', message: err?.message || '发送测试邮件失败。' });
  }
});

adminRouter.post('/test-ai', async (_req: AuthRequest, res) => {
  try {
    const result = await testOfficialAiConnection();
    res.json({
      ...result,
      message: `连接成功！${result.provider} (${result.model}) 响应正常，耗时 ${result.latencyMs}ms。`
    });
  } catch (err: any) {
    if (err instanceof AiServiceError) {
      res.status(err.status).json({ error: err.code, message: err.message });
      return;
    }
    res.status(502).json({ error: 'AI_TEST_FAILED', message: err?.message || 'AI 接口测试失败。' });
  }
});
