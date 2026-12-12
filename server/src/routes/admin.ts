import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { prisma, ensureSiteConfig } from '../lib/prisma.js';
import { decryptSecret, encryptSecret, maskSecret } from '../lib/crypto.js';
import { sendTestEmail } from '../lib/mailer.js';
import { AiServiceError, testOfficialAiConnection } from '../lib/aiService.js';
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
      prisma.user.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
      prisma.redeemCode.findMany({
        orderBy: { createdAt: 'desc' },
        take: 60,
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
    users: users.map(sanitizeUser),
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

const grantSchema = z.object({
  addCreditsFen: z.number().int().min(0).max(1000000).optional().default(0),
  setActivated: z.boolean().optional(),
  note: z.string().trim().max(100).optional().default('管理员后台发放')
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

  const { addCreditsFen, setActivated, note } = parsed.data;

  const updated = await prisma.$transaction(async (tx) => {
    const data: Record<string, any> = {};
    if (addCreditsFen > 0) data.creditsFen = { increment: addCreditsFen };
    if (setActivated !== undefined) {
      data.isActivated = setActivated;
      if (setActivated && !target.activatedAt) data.activatedAt = new Date();
    }

    const u = await tx.user.update({ where: { id: targetId }, data });
    if (addCreditsFen > 0) {
      await tx.billingLedger.create({
        data: {
          userId: targetId,
          kind: 'admin_grant',
          amountFen: addCreditsFen,
          balanceAfterFen: u.creditsFen,
          description: `${note} (+${(addCreditsFen / 100).toFixed(2)} 积分)`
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
