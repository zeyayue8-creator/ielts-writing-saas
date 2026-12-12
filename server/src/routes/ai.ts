import { Router } from 'express';
import { z } from 'zod';
import { prisma, ensureSiteConfig } from '../lib/prisma.js';
import { decryptSecret, encryptSecret, maskSecret } from '../lib/crypto.js';
import { executeAiAction, AiServiceError, type AiActionName } from '../lib/aiService.js';
import { requireAuth, requireActivated, type AuthRequest } from '../middleware/auth.js';

export const aiRouter = Router();

aiRouter.use(requireAuth, requireActivated);

aiRouter.get('/settings', async (req: AuthRequest, res) => {
  const user = req.user!;
  const cfg = await ensureSiteConfig();
  const decrypted = decryptSecret(user.byokApiKeyEnc);

  res.json({
    aiBillingMode: user.aiBillingMode,
    byokProvider: user.byokProvider,
    byokModel: user.byokModel,
    byokBaseUrl: user.byokBaseUrl,
    hasByokKey: Boolean(decrypted),
    byokKeyMasked: maskSecret(decrypted),
    creditsFen: user.creditsFen,
    dailyAiCount: user.dailyAiCount,
    dailyAiDate: user.dailyAiDate,
    siteAiReady: Boolean(
      decryptSecret(cfg.siteAiApiKeyEnc) || process.env.SITE_DEFAULT_API_KEY || cfg.siteAiProvider === 'ollama'
    ),
    siteAiInfo: {
      provider: cfg.siteAiProvider,
      model: cfg.siteAiModel
    },
    limits: {
      cooldownSeconds: cfg.cooldownSeconds,
      dailySiteLimit: cfg.dailySiteLimit,
      dailyByokLimit: cfg.dailyByokLimit,
      maxGlobalConcurrent: cfg.maxGlobalConcurrent
    },
    prices: {
      gradeFen: cfg.priceGradeFen,
      gradeModelFen: cfg.priceGradeModelFen,
      modelFen: cfg.priceModelFen,
      brainstormFen: cfg.priceBrainstormFen,
      collocFen: cfg.priceCollocFen,
      mistakeFen: cfg.priceMistakeFen
    }
  });
});

const updateAiSettingsSchema = z.object({
  aiBillingMode: z.enum(['byok', 'site_paid']),
  byokProvider: z.enum(['gemini', 'deepseek', 'openai', 'siliconflow', 'ollama', 'custom']),
  byokModel: z.string().trim().min(1).max(120),
  byokBaseUrl: z.string().trim().max(300).optional().default(''),
  byokApiKey: z.string().trim().max(400).optional(),
  clearKey: z.boolean().optional().default(false)
});

aiRouter.put('/settings', async (req: AuthRequest, res) => {
  const parsed = updateAiSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }

  const user = req.user!;
  const d = parsed.data;
  let nextEnc = user.byokApiKeyEnc;
  if (d.clearKey) {
    nextEnc = '';
  } else if (d.byokApiKey && d.byokApiKey.length > 0) {
    nextEnc = encryptSecret(d.byokApiKey);
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      aiBillingMode: d.aiBillingMode,
      byokProvider: d.byokProvider,
      byokModel: d.byokModel,
      byokBaseUrl: d.byokBaseUrl || '',
      byokApiKeyEnc: nextEnc
    }
  });

  const dec = decryptSecret(updated.byokApiKeyEnc);
  res.json({
    ok: true,
    aiBillingMode: updated.aiBillingMode,
    byokProvider: updated.byokProvider,
    byokModel: updated.byokModel,
    byokBaseUrl: updated.byokBaseUrl,
    hasByokKey: Boolean(dec),
    byokKeyMasked: maskSecret(dec)
  });
});

const actionSchema = z.object({
  action: z.enum([
    'manage-submission',
    'update-model-essay',
    'brainstorm',
    'colloc-sentence',
    'mistake-summary'
  ]),
  payload: z.record(z.any()).default({})
});

aiRouter.post('/action', async (req: AuthRequest, res) => {
  const parsed = actionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }

  try {
    const outcome = await executeAiAction(req.user!, parsed.data.action as AiActionName, parsed.data.payload);
    res.json(outcome);
  } catch (err: any) {
    if (err instanceof AiServiceError) {
      res.status(err.status).json({
        error: err.code,
        message: err.message,
        ...(err.extra || {})
      });
      return;
    }
    res.status(500).json({ error: 'AI_INTERNAL_ERROR', message: err?.message || 'AI 服务异常' });
  }
});

aiRouter.get('/usage', async (req: AuthRequest, res) => {
  const logs = await prisma.aiUsageLog.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 30
  });
  res.json({ logs });
});
