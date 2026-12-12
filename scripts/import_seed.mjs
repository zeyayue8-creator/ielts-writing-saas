import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const rootDir = path.resolve(import.meta.dirname, '..');
const legacyDir = path.resolve(rootDir, '..', 'ielts-writing-quest');
const outFile = path.resolve(rootDir, 'client', 'src', 'data', 'seedData.ts');

const seedJsPath = path.join(legacyDir, 'seed_data.js');
const extraJsPath = path.join(legacyDir, 'extra_levels.js');

const sandbox = { window: {} };
vm.createContext(sandbox);

vm.runInContext(fs.readFileSync(seedJsPath, 'utf8'), sandbox, { filename: 'seed_data.js' });
vm.runInContext(fs.readFileSync(extraJsPath, 'utf8'), sandbox, { filename: 'extra_levels.js' });

const raw = sandbox.window.IELTS_SEED;
if (!raw || !Array.isArray(raw.levels)) {
  throw new Error('Failed to load window.IELTS_SEED from prototype files.');
}

const starterVocab = [
  {
    id: 'v01',
    word: 'mitigate',
    phonetic: '/ˈmɪtɪɡeɪt/',
    pos: 'v.',
    meaning: '缓解，减轻（不良后果）',
    example: 'Strict emission standards can significantly mitigate urban air pollution.',
    topic: '环境与交通',
    mastery: 1
  },
  {
    id: 'v02',
    word: 'indispensable',
    phonetic: '/ˌɪndɪˈspensəbl/',
    pos: 'adj.',
    meaning: '不可或缺的',
    example: 'Public transport has become an indispensable component of modern cities.',
    topic: '社会与城市',
    mastery: 1
  },
  {
    id: 'v03',
    word: 'unprecedented',
    phonetic: '/ʌnˈpresɪdentɪd/',
    pos: 'adj.',
    meaning: '史无前例的，空前的',
    example: 'Automation is reshaping the labour market at an unprecedented pace.',
    topic: '科技与未来',
    mastery: 1
  },
  {
    id: 'v04',
    word: 'disproportionately',
    phonetic: '/ˌdɪsprəˈpɔːrʃənətli/',
    pos: 'adv.',
    meaning: '不成比例地，过度地',
    example: 'Rising housing costs disproportionately affect young graduates.',
    topic: '社会与城市',
    mastery: 0
  },
  {
    id: 'v05',
    word: 'detrimental',
    phonetic: '/ˌdetrɪˈmentl/',
    pos: 'adj.',
    meaning: '有害的，不利的',
    example: 'Excessive screen time is detrimental to teenagers’ sleep quality.',
    topic: '健康与生活',
    mastery: 1
  },
  {
    id: 'v06',
    word: 'plateau',
    phonetic: '/plæˈtoʊ/',
    pos: 'v./n.',
    meaning: '趋于平稳；高原期',
    example: 'Internet adoption reached a plateau of roughly 82% after 2020.',
    topic: '小作文图表',
    mastery: 1
  }
];

const seedPayload = {
  examDate: raw.examDate || '2026-12-18',
  targetBand: Number(raw.targetBand || 6.5),
  task2Topics: raw.task2Topics || [],
  task1Topics: raw.task1Topics || [],
  levels: raw.levels || [],
  collocations: raw.collocations || [],
  logicChains: raw.logicChains || [],
  examples: raw.examples || [],
  spellingBlacklist: [
    ...(raw.spellingBlacklist || []),
    {
      correct: 'environment',
      typos: ['enviroment', 'enviornment', 'enviromental'],
      note: 'en-viron-ment（注意 n 在 m 前，勿漏写 n）'
    },
    {
      correct: 'government',
      typos: ['goverment', 'governmet', 'govenment'],
      note: 'go-vern-ment（注意 rn 不能漏写 n）'
    }
  ],
  vocab: starterVocab
};

const content = `// Auto-generated from legacy ielts-writing-quest seed_data.js + extra_levels.js
// Do not edit prototype files directly; re-run \`npm run import:seed\` if prototype seeds update.

export interface LevelItem {
  id: string;
  task: 'Task 1' | 'Task 2';
  source: string;
  title: string;
  topic: string;
  type: string;
  wordTarget: number;
  timeLimitMin: number;
  prompt: string;
  promptZh: string;
  keyData?: string;
  logicChain: string[];
  targetCollocations: string[];
  suggestedExamples: string[];
  modelEssay: string;
}

export interface CollocationItem {
  id: string;
  phrase: string;
  zh: string;
  avoid?: string;
  category: string;
  mastery: number;
  usedCount: number;
}

export interface LogicChainItem {
  id: string;
  type: string;
  title: string;
  steps: string[];
}

export interface ExampleItem {
  id: string;
  topic: string;
  title: string;
  content: string;
  usedIn: string[];
}

export interface SpellingRule {
  correct: string;
  typos: string[];
  note: string;
}

export interface VocabItem {
  id: string;
  word: string;
  phonetic?: string;
  pos?: string;
  meaning: string;
  example?: string;
  topic?: string;
  mastery: number;
}

export interface SeedData {
  examDate: string;
  targetBand: number;
  task2Topics: string[];
  task1Topics: string[];
  levels: LevelItem[];
  collocations: CollocationItem[];
  logicChains: LogicChainItem[];
  examples: ExampleItem[];
  spellingBlacklist: SpellingRule[];
  vocab: VocabItem[];
}

export const SEED_DATA: SeedData = ${JSON.stringify(seedPayload, null, 2)};
`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, content, 'utf8');
console.log(
  `Generated ${outFile}: ${seedPayload.levels.length} levels, ${seedPayload.collocations.length} collocations, ${seedPayload.logicChains.length} logicChains, ${seedPayload.examples.length} examples, ${seedPayload.vocab.length} vocab.`
);
