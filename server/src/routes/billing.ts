import { Router } from 'express';
import { prisma, ensureSiteConfig } from '../lib/prisma.js';
import { requireAuth, requireActivated, type AuthRequest } from '../middleware/auth.js';

export const billingRouter = Router();

billingRouter.use(requireAuth);

billingRouter.get('/summary', async (req: AuthRequest, res) => {
  const user = req.user!;
  const cfg = await ensureSiteConfig();
  const ledgers = await prisma.billingLedger.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 40
  });

  res.json({
    creditsFen: user.creditsFen,
    isActivated: user.isActivated,
    activatedAt: user.activatedAt,
    aiBillingMode: user.aiBillingMode,
    ledgers,
    prices: {
      activationPriceFen: cfg.activationPriceFen,
      gradeFen: cfg.priceGradeFen,
      gradeModelFen: cfg.priceGradeModelFen,
      modelFen: cfg.priceModelFen,
      brainstormFen: cfg.priceBrainstormFen,
      collocFen: cfg.priceCollocFen,
      mistakeFen: cfg.priceMistakeFen
    }
  });
});

billingRouter.post('/redeem', requireActivated, async (req: AuthRequest, res) => {
  const codeRaw = String(req.body?.code || '').trim().toUpperCase();
  if (!codeRaw) {
    res.status(400).json({ error: 'CODE_REQUIRED', message: '请输入充值兑换码（格式如 PAY-XXXX-XXXX）。' });
    return;
  }

  const user = req.user!;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const codeItem = await tx.redeemCode.findUnique({ where: { code: codeRaw } });
      if (!codeItem || codeItem.kind !== 'topup') {
        throw { status: 404, code: 'INVALID_CODE', message: '充值码不存在或类型不匹配（激活码请在未激活页面使用）。' };
      }
      if (codeItem.usedAt) {
        throw { status: 409, code: 'CODE_ALREADY_USED', message: '该充值码已被兑换，请勿重复使用。' };
      }

      const claimed = await tx.redeemCode.updateMany({
        where: { id: codeItem.id, usedAt: null },
        data: { usedByUserId: user.id, usedAt: new Date() }
      });
      if (claimed.count === 0) {
        throw { status: 409, code: 'CODE_ALREADY_USED', message: '该充值码已被兑换。' };
      }

      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: { creditsFen: { increment: codeItem.amountFen } }
      });

      await tx.billingLedger.create({
        data: {
          userId: user.id,
          kind: 'topup',
          amountFen: codeItem.amountFen,
          balanceAfterFen: updatedUser.creditsFen,
          description: `兑换充值码 (${codeRaw}) 到账 ${(codeItem.amountFen / 100).toFixed(2)} 积分`,
          refId: codeItem.id
        }
      });

      return { creditsFen: updatedUser.creditsFen, addedFen: codeItem.amountFen };
    });

    res.json({
      ok: true,
      ...result,
      message: `充值成功！到账 ${(result.addedFen / 100).toFixed(2)} 积分（当前余额 ${(result.creditsFen / 100).toFixed(2)} 积分）。`
    });
  } catch (err: any) {
    if (err?.status) {
      res.status(err.status).json({ error: err.code, message: err.message });
      return;
    }
    res.status(500).json({ error: 'REDEEM_FAILED', message: '兑换失败，请稍后重试。' });
  }
});
