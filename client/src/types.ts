import type { CollocationItem, ExampleItem, LogicChainItem, VocabItem } from './data/seedData';

export interface UserProfile {
  id: string;
  email: string;
  nickname: string;
  role: 'admin' | 'user' | string;
  isEmailVerified: boolean;
  isActivated: boolean;
  isDisabled?: boolean;
  activatedAt: string | null;
  creditsFen: number;
  aiBillingMode: 'byok' | 'site_paid' | string;
  byokProvider: string;
  byokModel: string;
  byokBaseUrl: string;
  hasByokKey: boolean;
  examDate: string;
  targetBand: number;
  dailyAiCount: number;
  dailyAiDate: string;
  createdAt: string;
}

export interface SitePrices {
  activationPriceFen?: number;
  gradeFen: number;
  gradeModelFen: number;
  modelFen: number;
  brainstormFen: number;
  collocFen: number;
  mistakeFen: number;
}

export interface SitePublicInfo {
  activationPriceFen: number;
  purchaseGuideText?: string;
  smtpConfigured: boolean;
  siteAiConfigured: boolean;
  prices: SitePrices;
}

export interface UserProgressData {
  completedLevels: Record<string, { band?: number; completedAt: string }>;
  drafts: Record<string, string>;
  customModels: Record<string, string>;
  collocations: CollocationItem[];
  logicChains: LogicChainItem[];
  examples: ExampleItem[];
  vocab: VocabItem[];
}

export interface SubmissionItem {
  id: string;
  levelId: string;
  task: 'Task 1' | 'Task 2';
  title: string;
  topic: string;
  essay: string;
  wordCount: number;
  bandScore: number;
  aiFeedback: Record<string, any>;
  createdAt: string;
}

export interface AiSettingsInfo {
  aiBillingMode: 'byok' | 'site_paid';
  byokProvider: string;
  byokModel: string;
  byokBaseUrl: string;
  hasByokKey: boolean;
  byokKeyMasked: string;
  creditsFen: number;
  dailyAiCount: number;
  dailyAiDate: string;
  siteAiReady: boolean;
  siteAiInfo: { provider: string; model: string };
  limits: {
    cooldownSeconds: number;
    dailySiteLimit: number;
    dailyByokLimit: number;
    maxGlobalConcurrent: number;
  };
  prices: SitePrices;
}
