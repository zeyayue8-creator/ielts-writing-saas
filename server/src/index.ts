import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { ensureSiteConfig } from './lib/prisma.js';
import { authRouter } from './routes/auth.js';
import { workspaceRouter } from './routes/workspace.js';
import { aiRouter } from './routes/ai.js';
import { billingRouter } from './routes/billing.js';
import { adminRouter } from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: process.env.APP_ORIGIN ? process.env.APP_ORIGIN.split(',') : true,
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'ielts-writing-saas',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRouter);
app.use('/api/workspace', workspaceRouter);
app.use('/api/ai', aiRouter);
app.use('/api/billing', billingRouter);
app.use('/api/admin', adminRouter);

// Serve built Vite SPA in client/dist
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api\/).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

async function boot() {
  await ensureSiteConfig();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IELTS Writing Quest SaaS running at http://127.0.0.1:${PORT}`);
  });
}

boot().catch((err) => {
  console.error('Server boot failed:', err);
  process.exit(1);
});
