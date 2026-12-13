import React, { useMemo, useState } from 'react';
import {
  Search,
  Sparkles,
  Plus,
  RotateCw,
  BookMarked,
  Link2,
  FileText,
  Languages,
  AlertOctagon,
  Keyboard,
  HelpCircle,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEED_DATA } from '../data/seedData';
import { ApiError, apiFetch, fenToYuan } from '../lib/api';
import { fireSparkleBurst } from '../components/ParticleCanvas';

type MemoryTab = 'colloc' | 'logic' | 'examples' | 'vocab' | 'spelling';

export function MemoryPage() {
  const { user, sitePublic, progress, saveProgress, setAiModalOpen, showToast, updateCreditsLocal } =
    useAuth();

  const [tab, setTab] = useState<MemoryTab>('colloc');
  const [search, setSearch] = useState('');
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Dictation quiz state (0 Token)
  const [quizMode, setQuizMode] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizInput, setQuizInput] = useState('');
  const [quizHint, setQuizHint] = useState(false);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; answer: string } | null>(null);
  const [quizShake, setQuizShake] = useState(false);

  // Add new item states
  const [newPhrase, setNewPhrase] = useState('');
  const [newZh, setNewZh] = useState('');
  const [newCategory, setNewCategory] = useState('通用话题');

  const [newWord, setNewWord] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newWordExample, setNewWordExample] = useState('');

  // AI colloc sentence preview
  const [aiSentenceCard, setAiSentenceCard] = useState<{
    phrase: string;
    sentences: Array<{ patternZh?: string; en: string; zh: string }>;
    tipZh?: string;
    synonyms?: string[];
  } | null>(null);
  const [busyAi, setBusyAi] = useState(false);

  const q = search.trim().toLowerCase();

  const filteredCollocs = useMemo(
    () =>
      progress.collocations.filter(
        (c) =>
          !q ||
          c.phrase.toLowerCase().includes(q) ||
          c.zh.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      ),
    [progress.collocations, q]
  );

  const filteredVocab = useMemo(
    () =>
      progress.vocab.filter(
        (v) =>
          !q ||
          v.word.toLowerCase().includes(q) ||
          v.meaning.toLowerCase().includes(q) ||
          (v.topic || '').toLowerCase().includes(q)
      ),
    [progress.vocab, q]
  );

  const cycleMastery = async (kind: 'colloc' | 'vocab', id: string) => {
    if (kind === 'colloc') {
      const next = {
        ...progress,
        collocations: progress.collocations.map((c) =>
          c.id === id ? { ...c, mastery: (c.mastery + 1) % 4 } : c
        )
      };
      await saveProgress(next);
    } else {
      const next = {
        ...progress,
        vocab: progress.vocab.map((v) => (v.id === id ? { ...v, mastery: (v.mastery + 1) % 4 } : v))
      };
      await saveProgress(next);
    }
  };

  const handleAddColloc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhrase.trim() || !newZh.trim()) return;
    const next = {
      ...progress,
      collocations: [
        {
          id: `c-user-${Date.now()}`,
          phrase: newPhrase.trim(),
          zh: newZh.trim(),
          category: newCategory,
          mastery: 0,
          usedCount: 0
        },
        ...progress.collocations
      ]
    };
    await saveProgress(next);
    setNewPhrase('');
    setNewZh('');
    showToast('已添加新搭配到个人记忆库（0 积分）');
  };

  const handleAddVocab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newMeaning.trim()) return;
    const next = {
      ...progress,
      vocab: [
        {
          id: `v-user-${Date.now()}`,
          word: newWord.trim(),
          meaning: newMeaning.trim(),
          example: newWordExample.trim(),
          topic: '个人新增',
          mastery: 0
        },
        ...progress.vocab
      ]
    };
    await saveProgress(next);
    setNewWord('');
    setNewMeaning('');
    setNewWordExample('');
    showToast('已添加到个人生词本（0 积分）');
  };

  const handleAiCollocSentence = async (phrase: string, zh: string, category: string) => {
    setBusyAi(true);
    try {
      const res = await apiFetch<{
        result: {
          sentences?: Array<{ patternZh?: string; en: string; zh: string }>;
          tipZh?: string;
          synonyms?: string[];
        };
        billing: { creditsFen: number; chargedFen: number; cacheHit: boolean };
      }>('/api/ai/action', {
        method: 'POST',
        body: JSON.stringify({
          action: 'colloc-sentence',
          payload: { phrase, zh, topic: category }
        })
      });
      setAiSentenceCard({
        phrase,
        sentences: res.result?.sentences || [],
        tipZh: res.result?.tipZh,
        synonyms: Array.isArray(res.result?.synonyms) ? res.result.synonyms : []
      });
      updateCreditsLocal(res.billing.creditsFen);
      showToast(
        res.billing.cacheHit
          ? '命中缓存，0 积分生成例句'
          : `语境例句已生成（消耗 ${fenToYuan(res.billing.chargedFen)} 积分）`
      );
    } catch (err: any) {
      if (err instanceof ApiError) {
        showToast(err.message, 'err');
        if (err.status === 402 || err.code === 'BYOK_KEY_MISSING' || err.code === 'SITE_AI_NOT_CONFIGURED') {
          setAiModalOpen(true);
        }
      }
    } finally {
      setBusyAi(false);
    }
  };

  const flashPool = tab === 'vocab' ? filteredVocab : filteredCollocs;
  const activeCard: any = flashPool[flashIdx % Math.max(1, flashPool.length)];
  const prices = sitePublic?.prices;

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 space-y-5">
      {/* Dark Obsidian Study Header Banner */}
      <div className="obsidian-stage p-5 sm:p-6">
        <div className="obsidian-grid-bg pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-[#0D9488]/25 blur-3xl animate-aurora-a" />

        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-teal-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-300 ring-1 ring-teal-400/30">
                0-TOKEN MEMORY STUDIO
              </span>
              <h1 className="text-lg font-extrabold text-white sm:text-xl">
                个人记忆库与 3D 背词中心
              </h1>
            </div>
            <p className="mt-1.5 text-xs text-slate-300">
              AI 批改提取的高频搭配与学术词汇实时同步至此；手机端 3D 翻卡与拼写默写全程 0 Token。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索词组、释义或话题..."
                className="w-full rounded-xl border border-white/15 bg-white/10 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-400 focus:border-teal-400 focus:bg-white/15 focus:outline-none sm:w-52"
              />
            </div>
            {(tab === 'colloc' || tab === 'vocab') && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setQuizMode(false);
                    setFlashcardMode((m) => !m);
                    setFlashIdx(0);
                    setFlipped(false);
                  }}
                  className="btn-teal py-2 text-xs"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  {flashcardMode ? '退出闪卡' : '3D 闪卡背诵 (0积分)'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlashcardMode(false);
                    setQuizMode((q) => !q);
                    setQuizIdx(0);
                    setQuizInput('');
                    setQuizHint(false);
                    setQuizFeedback(null);
                  }}
                  className="btn-ai py-2 text-xs"
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  {quizMode ? '退出默写' : '拼写默写闯关 (0积分)'}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="relative mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-3.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setTab('colloc');
              setFlashcardMode(false);
              setQuizMode(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition-all ${
              tab === 'colloc'
                ? 'bg-gradient-to-r from-[#5B4FE9] to-[#0D9488] text-white shadow-sm'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            高频固定搭配 ({progress.collocations.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('vocab');
              setFlashcardMode(false);
              setQuizMode(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition-all ${
              tab === 'vocab'
                ? 'bg-gradient-to-r from-[#5B4FE9] to-[#0D9488] text-white shadow-sm'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            生词本 ({progress.vocab.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('logic');
              setFlashcardMode(false);
              setQuizMode(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition-all ${
              tab === 'logic'
                ? 'bg-gradient-to-r from-[#5B4FE9] to-[#0D9488] text-white shadow-sm'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            逻辑链模板 ({progress.logicChains.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('examples');
              setFlashcardMode(false);
              setQuizMode(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition-all ${
              tab === 'examples'
                ? 'bg-gradient-to-r from-[#5B4FE9] to-[#0D9488] text-white shadow-sm'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            万能例证库 ({progress.examples.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('spelling');
              setFlashcardMode(false);
              setQuizMode(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition-all ${
              tab === 'spelling'
                ? 'bg-gradient-to-r from-[#5B4FE9] to-[#0D9488] text-white shadow-sm'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            拼写黑名单 ({SEED_DATA.spellingBlacklist.length})
          </button>
        </div>
      </div>

      {/* Dictation Spelling Quiz Mode (0 Token) */}
      {quizMode && (tab === 'colloc' || tab === 'vocab') && flashPool.length > 0 && (() => {
        const qCard: any = flashPool[quizIdx % flashPool.length];
        const targetText = String(tab === 'vocab' ? qCard.word : qCard.phrase).trim();
        const promptZh = String(tab === 'vocab' ? qCard.meaning : qCard.zh);
        const wordsHint = targetText
          .split(/\s+/)
          .map((w) => `${w[0] || ''}${'_'.repeat(Math.max(1, w.length - 1))}`)
          .join(' ');

        const handleCheckQuiz = async (e: React.FormEvent) => {
          e.preventDefault();
          const cleanedUser = quizInput.trim().toLowerCase().replace(/\s+/g, ' ');
          const cleanedTarget = targetText.toLowerCase().replace(/\s+/g, ' ');
          if (!cleanedUser) return;
          if (cleanedUser === cleanedTarget) {
            setQuizStreak((s) => s + 1);
            setQuizFeedback({ ok: true, answer: targetText });
            setQuizShake(false);
            fireSparkleBurst();
            if (qCard.mastery < 3) {
              await cycleMastery(tab === 'vocab' ? 'vocab' : 'colloc', qCard.id);
            }
          } else {
            setQuizStreak(0);
            setQuizFeedback({ ok: false, answer: targetText });
            setQuizShake(true);
            window.setTimeout(() => setQuizShake(false), 400);
          }
        };

        return (
          <div className="mx-auto max-w-lg animate-page-enter">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>拼写默写第 {(quizIdx % flashPool.length) + 1} / {flashPool.length} 题</span>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-amber-700 ring-1 ring-amber-200/80">
                连对 {quizStreak} 题 🔥
              </span>
            </div>
            <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#5B4FE9] to-[#0D9488] transition-all duration-300"
                style={{
                  width: `${Math.round((((quizIdx % flashPool.length) + 1) / flashPool.length) * 100)}%`
                }}
              />
            </div>

            <div className={`card-surface p-6 sm:p-8 ${quizShake ? 'animate-shake-x border-rose-300' : ''}`}>
              <div className="card-paper border-l-[3px] border-l-[#5B4FE9] p-5 text-center">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {tab === 'vocab' ? qCard.topic || '核心词汇' : qCard.category}
                </div>
                <div className="mt-1.5 text-lg font-extrabold text-slate-900">{promptZh}</div>
                {quizHint && (
                  <div className="mt-2 font-mono text-sm tracking-wider text-[#0D9488]">{wordsHint}</div>
                )}
              </div>

              <form onSubmit={handleCheckQuiz} className="mt-4 space-y-3">
                <input
                  value={quizInput}
                  onChange={(e) => setQuizInput(e.target.value)}
                  placeholder="根据中文释义默写完整英文单词或搭配..."
                  autoFocus
                  className="input-refined w-full py-3 font-editorial text-base"
                />

                {quizFeedback && (
                  <div
                    className={`rounded-xl px-4 py-3 text-xs font-semibold ${
                      quizFeedback.ok ? 'bg-teal-50 text-teal-900' : 'bg-rose-50 text-rose-800'
                    }`}
                  >
                    {quizFeedback.ok ? (
                      <span>✓ 拼写完全正确！熟练度已同步提升。</span>
                    ) : (
                      <span>
                        ✗ 再核对一下：标准拼写为 <strong className="font-serif text-sm">{quizFeedback.answer}</strong>
                      </span>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setQuizHint((h) => !h)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    {quizHint ? '隐藏提示' : '首字母提示'}
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setQuizIdx((i) => i + 1);
                        setQuizInput('');
                        setQuizHint(false);
                        setQuizFeedback(null);
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      下一题 →
                    </button>
                    <button type="submit" className="btn-navy text-xs">
                      <Check className="h-3.5 w-3.5" />
                      检查拼写
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* 3D Flip Flashcard Mode */}
      {flashcardMode && (tab === 'colloc' || tab === 'vocab') && activeCard ? (
        <div className="mx-auto max-w-lg animate-page-enter">
          <div className="mb-3 flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>第 {(flashIdx % flashPool.length) + 1} / {flashPool.length} 张卡片</span>
            <span className="text-[#0D9488]">点击卡片体验 3D 翻面 · 0 Token</span>
          </div>
          <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1E3A5F] to-[#0D9488] transition-all duration-300"
              style={{
                width: `${Math.round((((flashIdx % flashPool.length) + 1) / flashPool.length) * 100)}%`
              }}
            />
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            className="perspective-1000 cursor-pointer select-none"
          >
            <div
              className={`transform-style-3d relative min-h-[240px] w-full transition-transform duration-500 ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Dark Obsidian Front Face */}
              <div className="backface-hidden obsidian-stage absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <div className="obsidian-grid-bg pointer-events-none absolute inset-0 opacity-40" />
                <span className="relative rounded-full border border-teal-400/30 bg-teal-400/15 px-3 py-1 text-[11px] font-bold text-teal-300">
                  {tab === 'vocab' ? activeCard.topic || '核心词汇' : activeCard.category}
                </span>
                <div className="relative mt-5 font-editorial text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {tab === 'vocab' ? activeCard.word : activeCard.phrase}
                </div>
                <div className="relative mt-6 text-xs text-slate-400">先回忆中文释义与考场搭配，再点击 3D 翻面</div>
              </div>

              {/* Back Face */}
              <div className="card-surface backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center border-teal-200 bg-gradient-to-br from-teal-50/60 via-white to-[#FAF8F3] p-8 text-center">
                <span className="rounded-full bg-[#0D9488]/10 px-3 py-0.5 text-[11px] font-bold text-[#0D9488]">
                  地道释义与考场避坑
                </span>
                <div className="mt-4 text-xl font-extrabold text-[#1E3A5F]">
                  {tab === 'vocab' ? activeCard.meaning : activeCard.zh}
                </div>
                {(activeCard.example || activeCard.avoid) && (
                  <p className="mt-3 max-w-md rounded-xl bg-white/90 px-3.5 py-2 text-xs leading-relaxed text-slate-600 border border-slate-100">
                    {activeCard.example || `避坑中式表达：${activeCard.avoid}`}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setFlashIdx((i) => (i - 1 + flashPool.length) % flashPool.length);
              }}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold shadow-sm transition hover:bg-slate-50"
            >
              上一张
            </button>
            <button
              type="button"
              onClick={async () => {
                await cycleMastery(tab === 'vocab' ? 'vocab' : 'colloc', activeCard.id);
                setFlipped(false);
                setFlashIdx((i) => i + 1);
              }}
              className="btn-teal text-xs"
            >
              提升熟练度并下一张
            </button>
          </div>
        </div>
      ) : null}

      {/* Collocations List */}
      {!flashcardMode && !quizMode && tab === 'colloc' && (
        <div className="space-y-4">
          <form onSubmit={handleAddColloc} className="card-paper grid gap-2.5 p-4 sm:grid-cols-4">
            <input
              value={newPhrase}
              onChange={(e) => setNewPhrase(e.target.value)}
              placeholder="新增英文搭配（如 curb emissions）"
              className="input-refined text-xs"
              required
            />
            <input
              value={newZh}
              onChange={(e) => setNewZh(e.target.value)}
              placeholder="中文释义（如 控制排放）"
              className="input-refined text-xs"
              required
            />
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="所属话题"
              className="input-refined text-xs"
            />
            <button type="submit" className="btn-navy text-xs">
              <Plus className="h-3.5 w-3.5" />
              添加到记忆库 (0积分)
            </button>
          </form>

          {aiSentenceCard && (
            <div className="card-surface border-indigo-200 bg-indigo-50/50 p-4 text-xs space-y-2.5">
              <div className="font-bold text-[#5B4FE9]">AI 高分语境造句精讲：{aiSentenceCard.phrase}</div>
              <div className="space-y-2">
                {aiSentenceCard.sentences.map((s, i) => (
                  <div key={i} className="rounded-lg bg-white p-3 space-y-1">
                    {s.patternZh && (
                      <span className="inline-block rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-[#5B4FE9]">
                        {s.patternZh}
                      </span>
                    )}
                    <div className="font-serif text-[13px] leading-relaxed text-slate-900">{s.en}</div>
                    <div className="text-slate-600">{s.zh}</div>
                  </div>
                ))}
              </div>
              {aiSentenceCard.tipZh && (
                <div className="rounded-lg bg-white/80 p-2.5 leading-relaxed text-slate-700">
                  <strong className="text-[#1E3A5F]">考场避坑：</strong>
                  {aiSentenceCard.tipZh}
                </div>
              )}
              {Array.isArray(aiSentenceCard.synonyms) && aiSentenceCard.synonyms.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-slate-600">同义高分替换：</span>
                  {aiSentenceCard.synonyms.map((syn) => (
                    <span key={syn} className="rounded-md bg-white px-2 py-0.5 font-serif font-semibold text-[#0D9488]">
                      {syn}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {filteredCollocs.map((c) => {
              const stripe =
                c.mastery >= 3
                  ? 'border-l-4 border-l-[#0D9488]'
                  : c.mastery === 2
                  ? 'border-l-4 border-l-[#5B4FE9]'
                  : c.mastery === 1
                  ? 'border-l-4 border-l-amber-400'
                  : 'border-l-4 border-l-slate-300';
              const statusText =
                c.mastery >= 3 ? '已掌握' : c.mastery === 2 ? '熟悉' : c.mastery === 1 ? '初学' : '待背';
              return (
                <div
                  key={c.id}
                  className={`card-surface ${stripe} flex flex-col justify-between p-4 transition-all hover:-translate-y-0.5 hover:shadow-md`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-editorial text-[17px] font-bold tracking-tight text-[#0F172A]">
                        {c.phrase}
                      </span>
                      <span className="shrink-0 rounded-md border border-slate-200/80 bg-[#FAF8F3] px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {c.category}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-slate-700">{c.zh}</div>
                    {c.avoid && (
                      <div className="mt-1.5 inline-block rounded-md bg-rose-50 px-2 py-0.5 text-[11px] text-rose-600">
                        避坑中式表达：{c.avoid}
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => cycleMastery('colloc', c.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-[#FAF8F3] px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                      title="点击切换熟练度"
                    >
                      <span>{statusText}</span>
                      {[1, 2, 3].map((dot) => (
                        <span
                          key={dot}
                          className={`h-2 w-2 rounded-full ${
                            c.mastery >= dot ? 'bg-[#0D9488]' : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </button>

                    <button
                      type="button"
                      disabled={busyAi}
                      onClick={() => handleAiCollocSentence(c.phrase, c.zh, c.category)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#5B4FE9]/10 px-2.5 py-1 font-semibold text-[#5B4FE9] transition hover:bg-[#5B4FE9]/20"
                    >
                      <Sparkles className="h-3 w-3" />
                      AI 造句 ({user?.aiBillingMode === 'byok' ? '0' : fenToYuan(prices?.collocFen ?? 20)}积分)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Vocab Book */}
      {!flashcardMode && !quizMode && tab === 'vocab' && (
        <div className="space-y-4">
          <form onSubmit={handleAddVocab} className="card-paper grid gap-2.5 p-4 sm:grid-cols-4">
            <input
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder="英文单词（如 exacerbate）"
              className="input-refined text-xs"
              required
            />
            <input
              value={newMeaning}
              onChange={(e) => setNewMeaning(e.target.value)}
              placeholder="中文释义（如 使恶化）"
              className="input-refined text-xs"
              required
            />
            <input
              value={newWordExample}
              onChange={(e) => setNewWordExample(e.target.value)}
              placeholder="例句（可选）"
              className="input-refined text-xs"
            />
            <button type="submit" className="btn-navy text-xs">
              <Plus className="h-3.5 w-3.5" />
              收录到生词本
            </button>
          </form>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredVocab.map((v) => {
              const stripe =
                v.mastery >= 3
                  ? 'border-l-4 border-l-[#0D9488]'
                  : v.mastery === 2
                  ? 'border-l-4 border-l-[#5B4FE9]'
                  : v.mastery === 1
                  ? 'border-l-4 border-l-amber-400'
                  : 'border-l-4 border-l-slate-300';
              const statusText =
                v.mastery >= 3 ? '已掌握' : v.mastery === 2 ? '熟悉' : v.mastery === 1 ? '初学' : '待背';
              return (
                <div
                  key={v.id}
                  className={`card-surface ${stripe} p-4 transition-all hover:-translate-y-0.5 hover:shadow-md`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-editorial text-[17px] font-bold text-[#0F172A]">{v.word}</span>
                      {v.phonetic && <span className="ml-2 text-xs text-slate-400">{v.phonetic}</span>}
                      {v.pos && <span className="ml-1 text-xs italic text-slate-500">{v.pos}</span>}
                    </div>
                    <button
                      type="button"
                      onClick={() => cycleMastery('vocab', v.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-[#FAF8F3] px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                      title="点击切换熟练度"
                    >
                      <span>{statusText}</span>
                      {[1, 2, 3].map((dot) => (
                        <span
                          key={dot}
                          className={`h-2 w-2 rounded-full ${
                            v.mastery >= dot ? 'bg-[#0D9488]' : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </button>
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#1E3A5F]">{v.meaning}</div>
                  {v.example && (
                    <div className="mt-2 rounded-lg bg-[#FAF8F3] px-3 py-2 font-editorial text-xs leading-relaxed text-slate-600">
                      {v.example}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Logic Chains */}
      {tab === 'logic' && (
        <div className="grid gap-4 md:grid-cols-2">
          {progress.logicChains.map((lc) => (
            <div key={lc.id} className="card-surface p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-sm font-extrabold text-slate-900">{lc.title}</h3>
                <span className="shrink-0 rounded-md bg-[#1E3A5F]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1E3A5F]">
                  {lc.type}
                </span>
              </div>
              <ol className="relative mt-3.5 space-y-2 pl-7 text-xs text-slate-700 before:absolute before:bottom-3 before:left-[10px] before:top-3 before:w-0.5 before:bg-gradient-to-b before:from-[#1E3A5F]/40 before:to-[#0D9488]/30">
                {lc.steps.map((s, i) => (
                  <li key={i} className="relative rounded-xl border border-[#EAE4D8] bg-[#FAF8F3] px-3 py-2 leading-relaxed">
                    <span className="absolute -left-7 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#1E3A5F] text-[10px] font-bold text-white ring-2 ring-white">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}

      {/* Examples */}
      {tab === 'examples' && (
        <div className="grid gap-4 md:grid-cols-2">
          {progress.examples.map((ex) => (
            <div key={ex.id} className="card-paper border-l-[3px] border-l-[#0D9488] p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">{ex.title}</h3>
                <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0D9488]">
                  {ex.topic}
                </span>
              </div>
              <p className="mt-2.5 font-editorial text-[13.5px] leading-relaxed text-slate-700">{ex.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* Spelling Blacklist */}
      {tab === 'spelling' && (
        <div className="grid gap-3 md:grid-cols-2">
          {SEED_DATA.spellingBlacklist.map((item) => (
            <div key={item.correct} className="card-surface p-4 text-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 font-editorial text-sm font-bold text-[#0D9488]">
                  ✓ {item.correct}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-rose-600 line-through">
                  ✗ {item.typos.join(' / ')}
                </span>
              </div>
              <p className="mt-2 leading-relaxed text-slate-600">{item.note}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
