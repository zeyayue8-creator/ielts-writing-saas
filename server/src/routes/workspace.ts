import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireActivated, type AuthRequest } from '../middleware/auth.js';

export const workspaceRouter = Router();

workspaceRouter.use(requireAuth, requireActivated);

function safeJsonParse(raw: string, fallback: unknown) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

workspaceRouter.get('/', async (req: AuthRequest, res) => {
  const user = req.user!;
  const submissions = await prisma.submission.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 60
  });

  res.json({
    examDate: user.examDate,
    targetBand: user.targetBand,
    progress: safeJsonParse(user.progressJson, {}),
    submissions: submissions.map((s) => ({
      id: s.id,
      levelId: s.levelId,
      task: s.task,
      title: s.title,
      topic: s.topic,
      essay: s.essay,
      wordCount: s.wordCount,
      bandScore: s.bandScore,
      aiFeedback: safeJsonParse(s.aiFeedbackJson, {}),
      createdAt: s.createdAt
    }))
  });
});

const progressSchema = z.object({
  progress: z.record(z.any()),
  examDate: z.string().optional(),
  targetBand: z.number().min(4).max(9).optional()
});

workspaceRouter.put('/progress', async (req: AuthRequest, res) => {
  const parsed = progressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }

  const user = req.user!;
  const data: Record<string, any> = {
    progressJson: JSON.stringify(parsed.data.progress)
  };
  if (parsed.data.examDate) data.examDate = parsed.data.examDate;
  if (parsed.data.targetBand !== undefined) data.targetBand = parsed.data.targetBand;

  await prisma.user.update({
    where: { id: user.id },
    data
  });

  res.json({ ok: true });
});

const submissionSchema = z.object({
  levelId: z.string().min(1),
  task: z.enum(['Task 1', 'Task 2']),
  title: z.string().min(1),
  topic: z.string().min(1),
  essay: z.string().min(1),
  wordCount: z.number().int().min(0),
  bandScore: z.number().min(0).max(9).optional().default(0),
  aiFeedback: z.record(z.any()).optional().default({}),
  progress: z.record(z.any()).optional()
});

workspaceRouter.post('/submissions', async (req: AuthRequest, res) => {
  const parsed = submissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message });
    return;
  }

  const user = req.user!;
  const d = parsed.data;

  const created = await prisma.$transaction(async (tx) => {
    const sub = await tx.submission.create({
      data: {
        userId: user.id,
        levelId: d.levelId,
        task: d.task,
        title: d.title,
        topic: d.topic,
        essay: d.essay,
        wordCount: d.wordCount,
        bandScore: d.bandScore,
        aiFeedbackJson: JSON.stringify(d.aiFeedback || {})
      }
    });

    if (d.progress) {
      await tx.user.update({
        where: { id: user.id },
        data: { progressJson: JSON.stringify(d.progress) }
      });
    }

    return sub;
  });

  res.status(201).json({
    submission: {
      id: created.id,
      levelId: created.levelId,
      task: created.task,
      title: created.title,
      topic: created.topic,
      essay: created.essay,
      wordCount: created.wordCount,
      bandScore: created.bandScore,
      aiFeedback: safeJsonParse(created.aiFeedbackJson, {}),
      createdAt: created.createdAt
    }
  });
});

workspaceRouter.delete('/submissions/:id', async (req: AuthRequest, res) => {
  const user = req.user!;
  const id = String(req.params.id || '');
  const del = await prisma.submission.deleteMany({
    where: { id, userId: user.id }
  });
  if (del.count === 0) {
    res.status(404).json({ error: 'NOT_FOUND', message: '记录不存在或无权删除。' });
    return;
  }
  res.json({ ok: true });
});
