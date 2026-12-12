import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { User } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

export interface AuthRequest extends Request {
  user?: User;
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-jwt-secret-change-in-production';

export function signAuthToken(user: Pick<User, 'id' | 'email' | 'role'>): string {
  return jwt.sign({ sub: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: '7d'
  });
}

export function sanitizeUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    isActivated: user.isActivated,
    isDisabled: user.isDisabled,
    activatedAt: user.activatedAt,
    creditsFen: user.creditsFen,
    aiBillingMode: user.aiBillingMode,
    byokProvider: user.byokProvider,
    byokModel: user.byokModel,
    byokBaseUrl: user.byokBaseUrl,
    hasByokKey: Boolean(user.byokApiKeyEnc),
    examDate: user.examDate,
    targetBand: user.targetBand,
    dailyAiCount: user.dailyAiCount,
    dailyAiDate: user.dailyAiDate,
    createdAt: user.createdAt
  };
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: '请先登录账号。' });
    return;
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub?: string };
    if (!payload.sub) {
      res.status(401).json({ error: 'UNAUTHORIZED', message: '登录凭证无效，请重新登录。' });
      return;
    }
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      res.status(401).json({ error: 'UNAUTHORIZED', message: '账号不存在，请重新登录。' });
      return;
    }
    if (user.isDisabled && user.role !== 'admin') {
      res.status(403).json({ error: 'ACCOUNT_DISABLED', message: '该账号已被站长冻结暂停，请联系管理员。' });
      return;
    }
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'UNAUTHORIZED', message: '登录已过期，请重新登录。' });
  }
}

export function requireActivated(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: '请先登录账号。' });
    return;
  }
  if (!req.user.isActivated) {
    res.status(403).json({
      error: 'ACCOUNT_NOT_ACTIVATED',
      message: '当前账号尚未激活（¥9.9 永久学习资格），请先输入激活码完成开通。'
    });
    return;
  }
  next();
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'FORBIDDEN', message: '仅站长管理员可执行此操作。' });
    return;
  }
  next();
}
