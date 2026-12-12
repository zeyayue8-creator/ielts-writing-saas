import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

export async function ensureSiteConfig() {
  return prisma.siteConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      activationPriceFen: 990,
      siteAiProvider: process.env.SITE_DEFAULT_PROVIDER || 'gemini',
      siteAiModel: process.env.SITE_DEFAULT_MODEL || 'gemini-3.5-flash-lite',
      siteAiBaseUrl: process.env.SITE_DEFAULT_BASE_URL || ''
    }
  });
}
