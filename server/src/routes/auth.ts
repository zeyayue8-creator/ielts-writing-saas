import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma, ensureSiteConfig } from '../lib/prisma.js';
import { sha256Hex } from '../lib/crypto.js';
import { sendVerificationOtp } from '../lib/mailer.js';
import { requireAuth, sanitizeUser, signAuthToken, type AuthRequest } from '../middleware/auth.js';

export const authRouter = Router();

const emailSchema = z.preprocess(
  (val) =>
    typeof val === 'string'
      ? val.trim().replace(/＠/g, '@').replace(/[。．]/g, '.').toLowerCase()
      : val,
  z.string().email('请输入有效邮箱地址')
);

const sendOtpSchema = z.object({
  email: emailSchema,
  purpose: z.enum(['register', 'reset']).default('register')
});

const registerSchema = z.object({
  email: emailSchema,
  otpCode: z.string().trim().length(6, '请输入 6 位数字验证码'),
  password: z.string().min(6, '密码至少需要 6 位'),
  nickname: z.string().trim().max(30).optional().default('')
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, '请输入密码')
});

const resetSchema = z.object({
  email: emailSchema,
  otpCode: z.string().trim().length(6, '请输入 6 位数字验证码'),
  newPassword: z.string().min(6, '新密码至少需要 6 位')
});

authRouter.post('/send-otp', async (req, res) => {
  const parsed = sendOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }

  const email = parsed.data.email.trim().toLowerCase();
  const { purpose } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (purpose === 'register' && existing) {
      res.status(409).json({ error: 'EMAIL_EXISTS', message: '该邮箱已注册，请直接登录或找回密码。' });
      return;
    }
    if (purpose === 'reset' && !existing) {
      res.status(404).json({ error: 'EMAIL_NOT_FOUND', message: '该邮箱尚未注册。' });
      return;
    }

    const latestOtp = await prisma.emailOtp.findFirst({
      where: { email, purpose },
      orderBy: { createdAt: 'desc' }
    });
    if (latestOtp && Date.now() - latestOtp.createdAt.getTime() < 45 * 1000) {
      const wait = Math.ceil((45 * 1000 - (Date.now() - latestOtp.createdAt.getTime())) / 1000);
      res.status(429).json({ error: 'OTP_COOLDOWN', message: `验证码发送过于频繁，请 ${wait} 秒后再试。` });
      return;
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const mailRes = await sendVerificationOtp(email, code, purpose);

    await prisma.emailOtp.create({
      data: {
        email,
        purpose,
        codeHash: sha256Hex(code),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      }
    });
    res.json({
      ok: true,
      sentViaSmtp: mailRes.sentViaSmtp,
      message: mailRes.sentViaSmtp
        ? '验证码已发送至您的邮箱，10 分钟内有效。'
        : '开发模式：未配置真实 SMTP，已生成测试验证码（详见提示）。',
      ...(mailRes.devOtp ? { devOtp: mailRes.devOtp } : {})
    });
  } catch (err: any) {
    res.status(500).json({ error: 'MAIL_ERROR', message: err?.message || '发送验证码失败。' });
  }
});

authRouter.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }

  const email = parsed.data.email.trim().toLowerCase();
  const { otpCode, password, nickname } = parsed.data;

  try {
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      res.status(409).json({ error: 'EMAIL_EXISTS', message: '该邮箱已注册。' });
      return;
    }

    const otpRecord = await prisma.emailOtp.findFirst({
      where: { email, purpose: 'register', consumed: false },
      orderBy: { createdAt: 'desc' }
    });

    if (!otpRecord || otpRecord.expiresAt.getTime() < Date.now()) {
      res.status(400).json({ error: 'OTP_EXPIRED', message: '验证码不存在或已过期，请重新获取。' });
      return;
    }
    if (otpRecord.attempts >= 5) {
      res.status(429).json({ error: 'OTP_LOCKED', message: '错误尝试次数过多，请重新发送验证码。' });
      return;
    }
    if (otpRecord.codeHash !== sha256Hex(otpCode)) {
      await prisma.emailOtp.update({
        where: { id: otpRecord.id },
        data: { attempts: { increment: 1 } }
      });
      res.status(400).json({ error: 'OTP_INVALID', message: '邮箱验证码不正确。' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.$transaction(async (tx) => {
      await tx.emailOtp.update({ where: { id: otpRecord.id }, data: { consumed: true } });
      const userCount = await tx.user.count();
      const isFirstUser = userCount === 0;

      const created = await tx.user.create({
        data: {
          email,
          passwordHash,
          nickname: nickname || email.split('@')[0],
          role: isFirstUser ? 'admin' : 'user',
          isEmailVerified: true,
          isActivated: isFirstUser,
          activatedAt: isFirstUser ? new Date() : null,
          creditsFen: 0,
          aiBillingMode: 'site_paid'
        }
      });

      if (isFirstUser) {
        await tx.billingLedger.create({
          data: {
            userId: created.id,
            kind: 'activation',
            amountFen: 0,
            balanceAfterFen: 0,
            description: '首位管理员账号注册，自动激活学习权限'
          }
        });
      }

      return created;
    });

    const token = signAuthToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err: any) {
    res.status(500).json({ error: 'REGISTER_FAILED', message: err?.message || '注册失败。' });
  }
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }
  const email = parsed.data.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    res.status(401).json({ error: 'INVALID_CREDENTIALS', message: '邮箱或密码错误。' });
    return;
  }

  const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ error: 'INVALID_CREDENTIALS', message: '邮箱或密码错误。' });
    return;
  }
  if (user.isDisabled && user.role !== 'admin') {
    res.status(403).json({ error: 'ACCOUNT_DISABLED', message: '该账号已被站长冻结暂停，请联系管理员。' });
    return;
  }

  const token = signAuthToken(user);
  res.json({ token, user: sanitizeUser(user) });
});

authRouter.post('/reset-password', async (req, res) => {
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }
  const email = parsed.data.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    res.status(404).json({ error: 'EMAIL_NOT_FOUND', message: '该邮箱尚未注册。' });
    return;
  }

  const otpRecord = await prisma.emailOtp.findFirst({
    where: { email, purpose: 'reset', consumed: false },
    orderBy: { createdAt: 'desc' }
  });
  if (!otpRecord || otpRecord.expiresAt.getTime() < Date.now() || otpRecord.codeHash !== sha256Hex(parsed.data.otpCode)) {
    res.status(400).json({ error: 'OTP_INVALID', message: '验证码无效或已过期。' });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.$transaction([
    prisma.emailOtp.update({ where: { id: otpRecord.id }, data: { consumed: true } }),
    prisma.user.update({ where: { id: user.id }, data: { passwordHash } })
  ]);

  res.json({ ok: true, message: '密码已重置，请使用新密码登录。' });
});

authRouter.get('/public-info', async (_req, res) => {
  const cfg = await ensureSiteConfig();
  res.json({
    activationPriceFen: cfg.activationPriceFen,
    purchaseGuideText: cfg.purchaseGuideText,
    smtpConfigured: Boolean(cfg.smtpHost || process.env.SMTP_HOST),
    siteAiConfigured: Boolean(cfg.siteAiApiKeyEnc || process.env.SITE_DEFAULT_API_KEY || cfg.siteAiProvider === 'ollama'),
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

authRouter.get('/me', requireAuth, async (req: AuthRequest, res) => {
  const cfg = await ensureSiteConfig();
  res.json({
    user: sanitizeUser(req.user!),
    sitePublic: {
      activationPriceFen: cfg.activationPriceFen,
      purchaseGuideText: cfg.purchaseGuideText,
      smtpConfigured: Boolean(cfg.smtpHost || process.env.SMTP_HOST),
      siteAiConfigured: Boolean(cfg.siteAiApiKeyEnc || process.env.SITE_DEFAULT_API_KEY || cfg.siteAiProvider === 'ollama'),
      prices: {
        gradeFen: cfg.priceGradeFen,
        gradeModelFen: cfg.priceGradeModelFen,
        modelFen: cfg.priceModelFen,
        brainstormFen: cfg.priceBrainstormFen,
        collocFen: cfg.priceCollocFen,
        mistakeFen: cfg.priceMistakeFen
      }
    }
  });
});

authRouter.post('/activate', requireAuth, async (req: AuthRequest, res) => {
  const codeRaw = String(req.body?.code || '').trim().toUpperCase();
  if (!codeRaw) {
    res.status(400).json({ error: 'CODE_REQUIRED', message: '请输入 ¥9.9 账号激活码（格式如 VIP-XXXX-XXXX）。' });
    return;
  }

  const user = req.user!;
  if (user.isActivated) {
    res.json({ ok: true, user: sanitizeUser(user), message: '您的账号已处于激活状态。' });
    return;
  }

  try {
    const updatedUser = await prisma.$transaction(async (tx) => {
      const codeItem = await tx.redeemCode.findUnique({ where: { code: codeRaw } });
      if (!codeItem || codeItem.kind !== 'activation') {
        throw { status: 404, code: 'INVALID_CODE', message: '激活码不存在或类型不匹配。' };
      }
      if (codeItem.usedAt) {
        throw { status: 409, code: 'CODE_ALREADY_USED', message: '该激活码已被核销使用，请勿重复使用。' };
      }

      const claimed = await tx.redeemCode.updateMany({
        where: { id: codeItem.id, usedAt: null },
        data: { usedByUserId: user.id, usedAt: new Date() }
      });
      if (claimed.count === 0) {
        throw { status: 409, code: 'CODE_ALREADY_USED', message: '该激活码已被核销使用。' };
      }

      const nextUser = await tx.user.update({
        where: { id: user.id },
        data: { isActivated: true, activatedAt: new Date() }
      });

      await tx.billingLedger.create({
        data: {
          userId: user.id,
          kind: 'activation',
          amountFen: 0,
          balanceAfterFen: nextUser.creditsFen,
          description: `¥9.9 账号激活码核销成功 (${codeRaw})`,
          refId: codeItem.id
        }
      });

      return nextUser;
    });

    res.json({
      ok: true,
      user: sanitizeUser(updatedUser),
      message: '账号已激活！现在可以进入大/小作文闯关工作区。'
    });
  } catch (err: any) {
    if (err?.status) {
      res.status(err.status).json({ error: err.code, message: err.message });
      return;
    }
    res.status(500).json({ error: 'ACTIVATE_FAILED', message: '激活失败，请稍后重试。' });
  }
});
