import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Save,
  Lightbulb,
  Wand2,
  Columns2,
  Undo2,
  Copy,
  FileCheck2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  Plus
} from 'lucide-react';
import { SEED_DATA, type LevelItem } from '../data/seedData';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiFetch, fenToYuan } from '../lib/api';
import { Task1Diagram } from '../components/Task1Diagram';
import { fireSparkleBurst } from '../components/ParticleCanvas';
import type { SubmissionItem } from '../types';

function countWords(text: string): number {
  const m = (text || '').trim().match(/[A-Za-z0-9'’-]+/g);
  return m ? m.length : 0;
}

function countParagraphs(text: string): number {
  return (text || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;
}

export function WorkspacePage({ taskType }: { taskType: 'Task 2' | 'Task 1' }) {
  const {
    user,
    sitePublic,
    progress,
    saveProgress,
    setSubmissions,
    setAiModalOpen,
    showToast,
    updateCreditsLocal
  } = useAuth();

  const topics = taskType === 'Task 2' ? SEED_DATA.task2Topics : SEED_DATA.task1Topics;
  const levels = useMemo(() => SEED_DATA.levels.filter((l) => l.task === taskType), [taskType]);

  const [selectedTopic, setSelectedTopic] = useState<string>('ALL');
  const [activeLevelId, setActiveLevelId] = useState<string>(levels[0]?.id || '');
  const [infoTab, setInfoTab] = useState<'logic' | 'colloc' | 'model'>('logic');
  const [draft, setDraft] = useState<string>('');
  const [secondsLeft, setSecondsLeft] = useState<number>(taskType === 'Task 2' ? 2400 : 1200);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const [customizeModel, setCustomizeModel] = useState<boolean>(true);
  const [modelInstruction, setModelInstruction] = useState<string>(
    '保留原有论证思路，升级学术衔接词与高级搭配，贴近 Band 8.0 地道全文示范'
  );
  const [modelNotes, setModelNotes] = useState<{
    highlightsZh?: string[];
    keyExpressions?: Array<{ phrase: string; zh: string; usageNoteZh?: string }>;
  } | null>(null);

  const [busyAi, setBusyAi] = useState<boolean>(false);
  const [savingDraft, setSavingDraft] = useState<boolean>(false);
  const [brainstormRes, setBrainstormRes] = useState<any>(null);
  const [gradeRes, setGradeRes] = useState<any>(null);
  const [showKeyData, setShowKeyData] = useState<boolean>(false);
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [showPromptZh, setShowPromptZh] = useState<boolean>(true);
  const [draftUndoStack, setDraftUndoStack] = useState<string[]>([]);

  const filteredLevels = useMemo(
    () => (selectedTopic === 'ALL' ? levels : levels.filter((l) => l.topic === selectedTopic)),
    [levels, selectedTopic]
  );

  const activeLevel: LevelItem = useMemo(
    () => levels.find((l) => l.id === activeLevelId) || levels[0],
    [levels, activeLevelId]
  );

  // Switch taskType cleanly
  useEffect(() => {
    setSelectedTopic('ALL');
    const first = levels[0];
    if (first) {
      setActiveLevelId(first.id);
      setSecondsLeft(first.timeLimitMin * 60);
    }
    setTimerRunning(false);
    setBrainstormRes(null);
    setGradeRes(null);
  }, [taskType]);

  // Sync draft + timer when active level changes
  useEffect(() => {
    if (!activeLevel) return;
    setDraft(progress.drafts[activeLevel.id] || '');
    setSecondsLeft(activeLevel.timeLimitMin * 60);
    setTimerRunning(false);
    setBrainstormRes(null);
    setGradeRes(null);
    setModelNotes(null);
    setShowKeyData(false);
    setDraftUndoStack([]);
  }, [activeLevel?.id]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const t = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [timerRunning, secondsLeft]);

  // Local 0-Token Spelling Blacklist & Target Collocation Diagnostics
  const typoHits = useMemo(() => {
    const lower = draft.toLowerCase();
    return SEED_DATA.spellingBlacklist.filter((rule) =>
      rule.typos.some((t) => new RegExp(`\\b${t.toLowerCase()}\\b`).test(lower))
    );
  }, [draft]);

  const matchedCollocs = useMemo(() => {
    if (!activeLevel) return [];
    const lower = draft.toLowerCase();
    return activeLevel.targetCollocations.filter((c) => lower.includes(c.toLowerCase()));
  }, [draft, activeLevel]);

  if (!activeLevel) return null;

  const doneCount = levels.filter((l) => Boolean(progress.completedLevels[l.id])).length;
  const masteryPct = levels.length > 0 ? Math.round((doneCount / levels.length) * 100) : 0;
  const activeFilteredIdx = filteredLevels.findIndex((l) => l.id === activeLevel.id);
  const wordCount = countWords(draft);
  const wordProgressPct = Math.min(100, Math.round((wordCount / Math.max(1, activeLevel.wordTarget)) * 100));
  const paraCount = countParagraphs(draft);
  const minStr = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secStr = String(secondsLeft % 60).padStart(2, '0');

  const goStepLevel = (delta: -1 | 1) => {
    if (filteredLevels.length === 0) return;
    const baseIdx = activeFilteredIdx >= 0 ? activeFilteredIdx : 0;
    const nextIdx = (baseIdx + delta + filteredLevels.length) % filteredLevels.length;
    setActiveLevelId(filteredLevels[nextIdx].id);
  };

  const handleInsertCollocation = (phrase: string) => {
    setDraftUndoStack((prev) => [...prev.slice(-14), draft]);
    setDraft((prev) => {
      if (!prev) return phrase;
      const needsSpace = !/[\s\n]$/.test(prev);
      return `${prev}${needsSpace ? ' ' : ''}${phrase}`;
    });
    showToast(`已插入搭配「${phrase}」（0 Token，可随时撤回）`);
  };

  const handleUndoDraft = () => {
    if (draftUndoStack.length === 0) return;
    const prevDraft = draftUndoStack[draftUndoStack.length - 1];
    setDraftUndoStack((prev) => prev.slice(0, -1));
    setDraft(prevDraft);
    showToast('已撤回上一步草稿修改');
  };

  const handleSaveDraftOnly = async () => {
    setSavingDraft(true);
    try {
      const next = {
        ...progress,
        drafts: { ...progress.drafts, [activeLevel.id]: draft }
      };
      await saveProgress(next);
      showToast('草稿已云端保存（0 积分消耗）');
    } catch (err: any) {
      showToast(err?.message || '保存失败', 'err');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleLocalComplete = async () => {
    if (wordCount < 20) {
      showToast('请先写够至少 20 个英文词再本地打卡哦。', 'err');
      return;
    }
    setSavingDraft(true);
    try {
      const nextProgress = {
        ...progress,
        drafts: { ...progress.drafts, [activeLevel.id]: draft },
        completedLevels: {
          ...progress.completedLevels,
          [activeLevel.id]: {
            band: progress.completedLevels[activeLevel.id]?.band || 0,
            completedAt: new Date().toISOString()
          }
        }
      };

      const res = await apiFetch<{ submission: SubmissionItem }>('/api/workspace/submissions', {
        method: 'POST',
        body: JSON.stringify({
          levelId: activeLevel.id,
          task: activeLevel.task,
          title: activeLevel.title,
          topic: activeLevel.topic,
          essay: draft,
          wordCount,
          bandScore: 0,
          aiFeedback: { localOnly: true, typoHits: typoHits.map((t) => t.correct) },
          progress: nextProgress
        })
      });

      setSubmissions((prev) => [res.submission, ...prev]);
      await saveProgress(nextProgress);
      fireSparkleBurst();
      showToast('已完成本地自测打卡并同步至学习档案（0 积分）');
    } catch (err: any) {
      showToast(err?.message || '提交保存失败', 'err');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleAiError = (err: unknown) => {
    if (err instanceof ApiError) {
      showToast(err.message, 'err');
      if (err.status === 402 || err.code === 'BYOK_KEY_MISSING' || err.code === 'SITE_AI_NOT_CONFIGURED') {
        setAiModalOpen(true);
      }
    } else {
      showToast('AI 调用失败，请稍后重试', 'err');
    }
  };

  const handleBrainstorm = async () => {
    setBusyAi(true);
    try {
      const res = await apiFetch<{ result: any; billing: { creditsFen: number; chargedFen: number; cacheHit: boolean } }>(
        '/api/ai/action',
        {
          method: 'POST',
          body: JSON.stringify({
            action: 'brainstorm',
            payload: {
              task: activeLevel.task,
              topic: activeLevel.topic,
              prompt: activeLevel.prompt
            }
          })
        }
      );
      setBrainstormRes(res.result);
      updateCreditsLocal(res.billing.creditsFen);
      showToast(
        res.billing.cacheHit
          ? '命中缓存，已为您秒开 AI 破题思路链（0 积分）'
          : `破题思路链已生成（消耗 ${fenToYuan(res.billing.chargedFen)} 积分）`
      );
    } catch (err) {
      handleAiError(err);
    } finally {
      setBusyAi(false);
    }
  };

  const handleAiGradeAndManage = async () => {
    setBusyAi(true);
    try {
      const aiRes = await apiFetch<{
        result: any;
        billing: { creditsFen: number; chargedFen: number; cacheHit: boolean };
      }>('/api/ai/action', {
        method: 'POST',
        body: JSON.stringify({
          action: 'manage-submission',
          payload: {
            task: activeLevel.task,
            prompt: activeLevel.prompt,
            essay: draft,
            targetBand: user?.targetBand || 6.5,
            customizeModel
          }
        })
      });

      const fb = aiRes.result || {};
      setGradeRes(fb);
      updateCreditsLocal(aiRes.billing.creditsFen);

      // Auto-merge extracted collocations & vocab into memory bank!
      const mergedCollocs = [...progress.collocations];
      if (Array.isArray(fb.newCollocations)) {
        for (const item of fb.newCollocations) {
          if (item?.phrase && !mergedCollocs.some((c) => c.phrase.toLowerCase() === String(item.phrase).toLowerCase())) {
            mergedCollocs.unshift({
              id: `ai-c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              phrase: String(item.phrase),
              zh: String(item.zh || ''),
              avoid: String(item.avoid || ''),
              category: activeLevel.topic,
              mastery: 0,
              usedCount: 1
            });
          }
        }
      }

      const mergedVocab = [...progress.vocab];
      if (Array.isArray(fb.newVocab)) {
        for (const v of fb.newVocab) {
          if (v?.word && !mergedVocab.some((x) => x.word.toLowerCase() === String(v.word).toLowerCase())) {
            mergedVocab.unshift({
              id: `ai-v-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              word: String(v.word),
              phonetic: String(v.phonetic || ''),
              pos: String(v.pos || ''),
              meaning: String(v.meaning || ''),
              example: String(v.example || ''),
              topic: activeLevel.topic,
              mastery: 0
            });
          }
        }
      }

      const nextModels = { ...progress.customModels };
      const fullUpgradedEssay = String(fb.upgradedFullEssay || fb.customModelEssay || '').trim();
      if (customizeModel && fullUpgradedEssay) {
        nextModels[activeLevel.id] = fullUpgradedEssay;
      }

      const nextProgress = {
        ...progress,
        drafts: { ...progress.drafts, [activeLevel.id]: draft },
        completedLevels: {
          ...progress.completedLevels,
          [activeLevel.id]: {
            band: Number(fb.band || 0),
            completedAt: new Date().toISOString()
          }
        },
        collocations: mergedCollocs,
        vocab: mergedVocab,
        customModels: nextModels
      };

      const subRes = await apiFetch<{ submission: SubmissionItem }>('/api/workspace/submissions', {
        method: 'POST',
        body: JSON.stringify({
          levelId: activeLevel.id,
          task: activeLevel.task,
          title: activeLevel.title,
          topic: activeLevel.topic,
          essay: draft,
          wordCount,
          bandScore: Number(fb.band || 0),
          aiFeedback: fb,
          progress: nextProgress
        })
      });

      setSubmissions((prev) => [subRes.submission, ...prev]);
      await saveProgress(nextProgress);
      fireSparkleBurst();

      showToast(
        aiRes.billing.cacheHit
          ? `批改完成（Band ${fb.band || '-'}）· 命中缓存 0 积分，已入库记忆库`
          : `批改完成（Band ${fb.band || '-'}）· 已自动收录搭配与生词（-${fenToYuan(aiRes.billing.chargedFen)} 积分）`
      );
    } catch (err) {
      handleAiError(err);
    } finally {
      setBusyAi(false);
    }
  };

  const handleCustomizeModelOnly = async () => {
    setBusyAi(true);
    try {
      const res = await apiFetch<{
        result: {
          modelEssay?: string;
          highlightsZh?: string[];
          keyExpressions?: Array<{ phrase: string; zh: string; usageNoteZh?: string }>;
        };
        billing: { creditsFen: number; chargedFen: number; cacheHit: boolean };
      }>('/api/ai/action', {
        method: 'POST',
        body: JSON.stringify({
          action: 'update-model-essay',
          payload: {
            task: activeLevel.task,
            prompt: activeLevel.prompt,
            currentModel: progress.customModels[activeLevel.id] || activeLevel.modelEssay,
            instruction: modelInstruction
          }
        })
      });

      if (res.result?.modelEssay) {
        const nextProgress = {
          ...progress,
          customModels: {
            ...progress.customModels,
            [activeLevel.id]: res.result.modelEssay
          }
        };
        await saveProgress(nextProgress);
        setModelNotes({
          highlightsZh: Array.isArray(res.result?.highlightsZh) ? res.result.highlightsZh : [],
          keyExpressions: Array.isArray(res.result?.keyExpressions) ? res.result.keyExpressions : []
        });
        setInfoTab('model');
      }
      updateCreditsLocal(res.billing.creditsFen);
      showToast(
        res.billing.cacheHit
          ? '范文已更新（命中缓存 0 积分）'
          : `本关范文已定制升级（消耗 ${fenToYuan(res.billing.chargedFen)} 积分）`
      );
    } catch (err) {
      handleAiError(err);
    } finally {
      setBusyAi(false);
    }
  };

  const prices = sitePublic?.prices;
  const displayedModel = progress.customModels[activeLevel.id] || activeLevel.modelEssay;

  const replaceDraftSnippet = (original: string, fixed: string) => {
    if (!original || !draft.includes(original)) {
      showToast('当前草稿中未找到完全匹配的原句片段，请手动对照修改。', 'err');
      return;
    }
    setDraftUndoStack((prev) => [...prev.slice(-9), draft]);
    setDraft((prev) => prev.replace(original, fixed));
    showToast('已将地道修正替换进草稿！');
  };

  const undoDraftReplace = () => {
    setDraftUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setDraft(last);
      showToast('已撤销上次替换');
      return prev.slice(0, -1);
    });
  };

  const replaceAllFixesIntoDraft = (fixes: any[]) => {
    let nextDraft = draft;
    let applied = 0;
    for (const g of fixes) {
      const orig = String(g?.original || '');
      const fixed = String(g?.fixed || '');
      if (orig && fixed && nextDraft.includes(orig)) {
        nextDraft = nextDraft.replace(orig, fixed);
        applied += 1;
      }
    }
    if (applied === 0) {
      showToast('草稿中未找到可匹配的原句，请手动对照或直接点击右侧「载入全文」', 'err');
      return;
    }
    setDraftUndoStack((prev) => [...prev.slice(-9), draft]);
    setDraft(nextDraft);
    showToast(`已将 ${applied} 句母语地道升格版一键替换进草稿！`);
  };

  const applyFullEssayToDraft = (fullEssay: string) => {
    if (!fullEssay) return;
    setDraftUndoStack((prev) => [...prev.slice(-9), draft]);
    setDraft(fullEssay);
    showToast('已将定制地道全文载入草稿区（可随时一键撤销）');
  };

  const saveFullEssayAndCompare = async (fullEssay: string) => {
    if (!fullEssay) return;
    const nextProgress = {
      ...progress,
      customModels: {
        ...progress.customModels,
        [activeLevel.id]: fullEssay
      }
    };
    await saveProgress(nextProgress);
    setCompareMode(true);
    showToast('已存入本关定制范文并开启双栏对照');
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`已复制${label}`);
    } catch {
      showToast('复制失败，请手动选中复制', 'err');
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] px-3 py-5 sm:px-6 space-y-5">
      {/* Dark Obsidian Top Command Banner + Topic Filter Rail */}
      <div className="obsidian-stage p-4 sm:p-5 space-y-3.5">
        <div className="obsidian-grid-bg pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#5B4FE9]/25 blur-3xl animate-aurora-a" />

        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-teal-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-300 ring-1 ring-teal-400/30">
                IELTS ACADEMIC · {taskType}
              </span>
              <h1 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                {taskType === 'Task 2' ? '大作文独立写作工作室' : '小作文独立图表工作室'}
              </h1>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-teal-300">
                已通关 {doneCount} / {levels.length} ({masteryPct}%)
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-1.5 w-36 overflow-hidden rounded-full bg-white/10 sm:w-48">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-teal-300 transition-all duration-500"
                  style={{ width: `${masteryPct}%` }}
                />
              </div>
              <p className="text-xs text-slate-300">
                {taskType === 'Task 2'
                  ? '40 分钟 / 250+ 词 · 选关、计时与拼写排雷均 0 Token'
                  : '20 分钟 / 150+ 词 · 原版交互图示 + 双栏范文对照'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goStepLevel(-1)}
              title="上一关"
              className="rounded-xl border border-white/15 bg-white/10 p-2 text-slate-200 transition hover:bg-white/20 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <select
              value={activeLevel.id}
              onChange={(e) => setActiveLevelId(e.target.value)}
              className="max-w-[235px] rounded-xl border border-white/15 bg-[#121D36] px-3 py-2 text-xs font-semibold text-white focus:border-teal-400 focus:outline-none sm:max-w-[300px]"
            >
              {filteredLevels.map((l, idx) => {
                const done = Boolean(progress.completedLevels[l.id]);
                return (
                  <option key={l.id} value={l.id}>
                    {done ? '✓ ' : ''}
                    [{l.topic}] {idx + 1}. {l.title}
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              onClick={() => goStepLevel(1)}
              title="下一关"
              className="rounded-xl border border-white/15 bg-white/10 p-2 text-slate-200 transition hover:bg-white/20 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive Horizontal Topic Filter Rail */}
        <div className="no-scrollbar relative flex items-center gap-1.5 overflow-x-auto border-t border-white/10 pt-3 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setSelectedTopic('ALL');
              if (levels[0]) setActiveLevelId(levels[0].id);
            }}
            className={`shrink-0 rounded-full px-3 py-1 transition-all ${
              selectedTopic === 'ALL'
                ? 'bg-gradient-to-r from-[#5B4FE9] to-[#0D9488] text-white shadow-sm'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            {taskType === 'Task 2' ? `全部话题 (${levels.length})` : `全部图型 (${levels.length})`}
          </button>
          {topics.map((t) => {
            const countInTopic = levels.filter((l) => l.topic === t).length;
            const active = selectedTopic === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setSelectedTopic(t);
                  const firstInTopic = levels.find((l) => l.topic === t);
                  if (firstInTopic) setActiveLevelId(firstInTopic.id);
                }}
                className={`shrink-0 rounded-full px-3 py-1 transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#5B4FE9] to-[#0D9488] text-white shadow-sm'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
                }`}
              >
                {t} <span className={active ? 'opacity-90' : 'text-slate-400'}>· {countInTopic}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Level Prompt & Reference */}
        {!focusMode && (
          <div className="space-y-4 lg:col-span-5">
            <div className="card-surface overflow-hidden p-5">
              {/* Editorial Obsidian Ribbon */}
              <div className="-mx-5 -mt-5 mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-r from-[#0B1221] via-[#15243E] to-[#1E3A5F] px-5 py-2.5 text-white">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-bold tracking-wide text-teal-200">
                    {activeLevel.topic}
                  </span>
                  <span className="text-[11px] font-medium text-slate-300">
                    CAMBRIDGE IELTS · {activeLevel.source}
                  </span>
                </div>
                {progress.completedLevels[activeLevel.id] && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-400/20 px-2.5 py-0.5 text-[11px] font-bold text-teal-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    已通关{' '}
                    {progress.completedLevels[activeLevel.id].band
                      ? `Band ${progress.completedLevels[activeLevel.id].band}`
                      : '本地打卡'}
                  </span>
                )}
              </div>

              <h2 className="text-base font-extrabold tracking-tight text-slate-900">{activeLevel.title}</h2>
              <div className="mt-1 text-xs text-slate-500">
                题型：{activeLevel.type} · 建议字数 {activeLevel.wordTarget}+ 词 · 限时 {activeLevel.timeLimitMin} 分钟
              </div>

              <div className="card-paper mt-4 border-l-[3px] border-l-[#1E3A5F] p-4">
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  OFFICIAL QUESTION PROMPT · {activeLevel.source}
                </div>
                <div className="font-editorial text-[14.5px] leading-relaxed text-slate-900">
                  {activeLevel.prompt}
                </div>
              </div>

              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowPromptZh((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 transition hover:text-[#1E3A5F]"
                >
                  {showPromptZh ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showPromptZh ? '隐藏中文审题解析（模拟纯英考场）' : '显示中文审题解析'}
                </button>
                {showPromptZh && (
                  <div className="mt-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
                    <strong className="text-slate-800">中文审题解析：</strong>
                    {activeLevel.promptZh}
                  </div>
                )}
              </div>

            {activeLevel.task === 'Task 1' && <Task1Diagram level={activeLevel} />}

            {activeLevel.keyData && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowKeyData((v) => !v)}
                  className="text-[11px] font-semibold text-[#0D9488] hover:underline"
                >
                  {showKeyData ? '▾ 隐藏图表数据文字提示' : '▸ 显示图表数据文字提示（模考建议先只看上方图示）'}
                </button>
                {showKeyData && (
                  <div className="mt-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-teal-900">
                    <strong>图表关键数据：</strong>
                    {activeLevel.keyData}
                  </div>
                )}
              </div>
            )}

            {/* 0-Token Brainstorm trigger */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <span className="text-[11px] text-slate-500">卡壳没思路？点击右侧按需呼出 AI</span>
              <button type="button" disabled={busyAi} onClick={handleBrainstorm} className="btn-ai py-1.5 text-xs">
                <Lightbulb className="h-3.5 w-3.5" />
                AI 破题思路链 ({user?.aiBillingMode === 'byok' ? '0' : fenToYuan(prices?.brainstormFen ?? 30)} 积分)
              </button>
            </div>

            {brainstormRes && (
              <div className="mt-3 space-y-2.5 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 text-xs">
                <div className="font-bold text-[#5B4FE9]">AI 深度破题立意：{brainstormRes.stanceZh}</div>
                {brainstormRes.introBlueprintEn && (
                  <div className="rounded-lg border border-indigo-100 bg-white p-2.5">
                    <div className="text-[11px] font-bold text-[#1E3A5F]">开头段高分蓝图</div>
                    <div className="mt-1 font-serif leading-relaxed text-slate-800">{brainstormRes.introBlueprintEn}</div>
                  </div>
                )}
                <ul className="list-disc space-y-1 pl-4 text-slate-700 leading-relaxed">
                  {(brainstormRes.logicSteps || []).map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
                {(brainstormRes.bodyIdeas || []).map((b: any, i: number) => (
                  <div key={i} className="rounded-lg bg-white p-3 space-y-1">
                    <div className="font-bold text-slate-900">{b.headingZh}</div>
                    {b.topicSentenceEn && (
                      <div className="font-serif font-semibold text-[#1E3A5F]">{b.topicSentenceEn}</div>
                    )}
                    <div className="font-serif leading-relaxed text-slate-700">{b.argumentEn}</div>
                    {b.exampleEn && (
                      <div className="rounded bg-[#F6F4EF] px-2.5 py-1.5 font-serif text-[11px] text-slate-700">
                        例证示范：{b.exampleEn}
                      </div>
                    )}
                    <div className="text-[11px] text-slate-500">展开思路：{b.exampleZh}</div>
                  </div>
                ))}
                {brainstormRes.conclusionBlueprintEn && (
                  <div className="rounded-lg border border-indigo-100 bg-white p-2.5">
                    <div className="text-[11px] font-bold text-[#1E3A5F]">结尾段高分蓝图</div>
                    <div className="mt-1 font-serif leading-relaxed text-slate-800">{brainstormRes.conclusionBlueprintEn}</div>
                  </div>
                )}
                {Array.isArray(brainstormRes.mustUseCollocations) && brainstormRes.mustUseCollocations.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {brainstormRes.mustUseCollocations.map((c: string) => (
                      <span key={c} className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[#5B4FE9]">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Local Reference Tabs */}
          <div className="card-surface p-5">
            <div className="mb-3.5 flex gap-1 rounded-xl border border-[#EAE4D8] bg-[#FAF8F3] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setInfoTab('logic')}
                className={`flex-1 rounded-lg px-2.5 py-1.5 transition-all ${
                  infoTab === 'logic' ? 'bg-[#1E3A5F] text-white shadow-sm' : 'text-slate-600 hover:bg-white/80'
                }`}
              >
                参考逻辑链
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('colloc')}
                className={`flex-1 rounded-lg px-2.5 py-1.5 transition-all ${
                  infoTab === 'colloc' ? 'bg-[#1E3A5F] text-white shadow-sm' : 'text-slate-600 hover:bg-white/80'
                }`}
              >
                推荐搭配 ({activeLevel.targetCollocations.length})
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('model')}
                className={`flex-1 rounded-lg px-2.5 py-1.5 transition-all ${
                  infoTab === 'model' ? 'bg-[#1E3A5F] text-white shadow-sm' : 'text-slate-600 hover:bg-white/80'
                }`}
              >
                {progress.customModels[activeLevel.id] ? '定制范文 ★' : '参考范文'}
              </button>
            </div>

            {infoTab === 'logic' && (
              <ol className="relative space-y-2.5 pl-7 text-xs leading-relaxed text-slate-700 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-0.5 before:bg-gradient-to-b before:from-[#1E3A5F]/40 before:via-[#5B4FE9]/35 before:to-[#0D9488]/35">
                {activeLevel.logicChain.map((step, i) => (
                  <li key={i} className="relative rounded-xl border border-[#EAE4D8] bg-[#FAF8F3] px-3.5 py-2.5">
                    <span className="absolute -left-7 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#1E3A5F] to-[#5B4FE9] text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}

            {infoTab === 'colloc' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  {activeLevel.targetCollocations.map((phrase) => {
                    const hit = matchedCollocs.includes(phrase);
                    return (
                      <button
                        key={phrase}
                        type="button"
                        onClick={() => handleInsertCollocation(phrase)}
                        title="点击一键插入到右侧作文草稿"
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all hover:-translate-y-0.5 hover:shadow-sm ${
                          hit
                            ? 'border-teal-300 bg-teal-50 text-[#0D9488]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#1E3A5F]/40 hover:text-[#1E3A5F]'
                        }`}
                      >
                        {hit ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
                        ) : (
                          <Plus className="h-3 w-3 text-slate-400" />
                        )}
                        <span className="font-editorial">{phrase}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-400">
                  点击任意搭配可一键插入作文草稿，写作命中时自动高亮变绿（本地 0 Token）。
                </p>
              </div>
            )}

            {infoTab === 'model' && (
              <div className="space-y-3">
                <div className="whitespace-pre-line rounded-xl bg-[#F6F4EF] p-4 font-serif text-xs leading-relaxed text-slate-800">
                  {displayedModel}
                </div>
                {modelNotes && (modelNotes.highlightsZh?.length || modelNotes.keyExpressions?.length) ? (
                  <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3 text-xs space-y-2">
                    {modelNotes.highlightsZh && modelNotes.highlightsZh.length > 0 && (
                      <div>
                        <div className="font-bold text-[#0D9488]">本次全文升格亮点解析：</div>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700 leading-relaxed">
                          {modelNotes.highlightsZh.map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {modelNotes.keyExpressions && modelNotes.keyExpressions.length > 0 && (
                      <div className="border-t border-teal-200/70 pt-2 space-y-1.5">
                        <div className="font-bold text-[#1E3A5F]">推荐背诵的地道核心表达：</div>
                        {modelNotes.keyExpressions.map((k, i) => (
                          <div key={i} className="rounded-lg bg-white px-2.5 py-2">
                            <span className="font-serif font-bold text-[#1E3A5F]">{k.phrase}</span>
                            <span className="ml-2 text-slate-700">{k.zh}</span>
                            {k.usageNoteZh && <div className="mt-0.5 text-[11px] text-slate-500">{k.usageNoteZh}</div>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-[#5B4FE9]">想要按指定方向重写整篇高分全文？</div>
                  <input
                    value={modelInstruction}
                    onChange={(e) => setModelInstruction(e.target.value)}
                    className="input-refined w-full text-xs"
                  />
                  <button
                    type="button"
                    disabled={busyAi}
                    onClick={handleCustomizeModelOnly}
                    className="btn-ai w-full py-1.5 text-xs"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    AI 定制/升级本关全文范文 ({user?.aiBillingMode === 'byok' ? '0' : fenToYuan(prices?.modelFen ?? 50)} 积分)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        )}

        {/* Right: Timed Editor + Diagnostics + AI Grade */}
        <div className={`space-y-4 ${focusMode ? 'mx-auto w-full max-w-4xl lg:col-span-12' : 'lg:col-span-7'}`}>
          {focusMode && (
            <div className="obsidian-stage px-5 py-3.5 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-bold text-teal-300">
                    专注写作 · {activeLevel.topic}
                  </span>
                  <span className="text-xs font-bold text-white">{activeLevel.title}</span>
                </div>
                <span className="text-[11px] text-slate-400">
                  目标 {activeLevel.wordTarget}+ 词 · {activeLevel.source}
                </span>
              </div>
              <p className="mt-1.5 font-editorial text-xs leading-relaxed text-slate-200">
                {activeLevel.prompt}
              </p>
            </div>
          )}

          <div className="card-surface p-5">
            {/* Timer & Word Bar */}
            <div className="mb-3 space-y-2.5 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1221] px-3 py-1.5 font-mono text-sm font-bold text-teal-300 shadow-sm">
                    <Clock className="h-4 w-4 text-teal-300" />
                    {minStr}:{secStr}
                  </div>
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="rounded-xl border border-slate-200/90 bg-white p-1.5 text-slate-600 shadow-sm transition hover:bg-slate-50"
                    title={timerRunning ? '暂停计时' : '开始计时'}
                  >
                    {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(activeLevel.timeLimitMin * 60);
                    }}
                    className="rounded-xl border border-slate-200/90 bg-white p-1.5 text-slate-600 shadow-sm transition hover:bg-slate-50"
                    title="重置计时器"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded-lg px-2 py-1 font-bold ${
                      wordCount >= activeLevel.wordTarget
                        ? 'bg-teal-50 text-[#0D9488]'
                        : 'bg-slate-100/80 text-slate-700'
                    }`}
                  >
                    词数：{wordCount} / {activeLevel.wordTarget}
                  </span>
                  <span className="text-slate-400">段落：{paraCount}</span>
                  {draftUndoStack.length > 0 && (
                    <button
                      type="button"
                      onClick={handleUndoDraft}
                      className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50/70 px-2.5 py-1 font-semibold text-amber-800 transition hover:bg-amber-100"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      撤回
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setFocusMode((f) => !f)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 font-semibold transition ${
                      focusMode
                        ? 'border-[#5B4FE9] bg-[#5B4FE9] text-white shadow-sm'
                        : 'border-slate-300/90 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {focusMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                    {focusMode ? '退出专注' : '专注模式'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareMode((m) => !m)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 font-semibold transition ${
                      compareMode
                        ? 'border-[#0D9488] bg-[#0D9488] text-white shadow-sm'
                        : 'border-slate-300/90 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Columns2 className="h-3.5 w-3.5" />
                    {compareMode ? '关闭范文对照' : '双栏范文对照'}
                  </button>
                  <button
                    type="button"
                    disabled={savingDraft}
                    onClick={handleSaveDraftOnly}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300/90 bg-white px-2.5 py-1 font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {savingDraft ? '保存中' : '存草稿'}
                  </button>
                </div>
              </div>

              {/* Live Word Progress Hairline */}
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    wordCount >= activeLevel.wordTarget
                      ? 'bg-gradient-to-r from-[#0D9488] to-[#14B8A6]'
                      : 'bg-gradient-to-r from-[#1E3A5F] to-[#5B4FE9]'
                  }`}
                  style={{ width: `${wordProgressPct}%` }}
                />
              </div>
            </div>

            {compareMode ? (
              <div className="grid gap-3 md:grid-cols-2">
                <div className="flex flex-col">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-[#1E3A5F]">
                    <span>我的当前草稿（可继续编辑）</span>
                    <span className="text-[#0D9488]">命中搭配 {matchedCollocs.length} 组</span>
                  </div>
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    rows={16}
                    placeholder={`在此输入您的 ${activeLevel.task} 英文作文...`}
                    className="w-full flex-1 rounded-2xl border border-[#E5DFD3] bg-[#FDFBF7] p-4 font-editorial text-[14.5px] leading-7 text-slate-900 shadow-inner transition focus:border-[#1E3A5F] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1E3A5F]/10"
                  />
                </div>
                <div className="flex flex-col">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-[#0D9488]">
                    <span>{progress.customModels[activeLevel.id] ? 'AI 定制高分范文 ★' : '剑雅参考范文'}</span>
                    <span>对照结构与衔接词</span>
                  </div>
                  <div className="h-[468px] overflow-y-auto whitespace-pre-line rounded-2xl border border-teal-200 bg-teal-50/35 p-4 font-editorial text-[13.5px] leading-7 text-slate-800">
                    {displayedModel}
                  </div>
                </div>
              </div>
            ) : (
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={focusMode ? 18 : 15}
                placeholder={`在此输入您的 ${activeLevel.task} 英文作文（支持本地拼写排雷与云端自动保存，打字过程中消耗 0 Token）...`}
                className="w-full rounded-2xl border border-[#E5DFD3] bg-[#FDFBF7] p-4 sm:p-5 font-editorial text-[15px] leading-8 text-slate-900 shadow-inner transition focus:border-[#1E3A5F] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1E3A5F]/10"
              />
            )}

            {/* Local 0-Token Diagnostic Telemetry Strip */}
            <div className="card-paper mt-3 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 font-semibold text-slate-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#5B4FE9]" />
                    本地 0-Token 预检 · 搭配命中 {matchedCollocs.length}/{activeLevel.targetCollocations.length}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-lg px-2.5 py-1 font-semibold ${
                      wordCount >= activeLevel.wordTarget
                        ? 'bg-teal-50 text-[#0D9488]'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {wordCount >= activeLevel.wordTarget
                      ? '词数达标 ✓'
                      : `还差 ${activeLevel.wordTarget - wordCount} 词`}
                  </span>
                </div>
                {typoHits.length === 0 ? (
                  <span className="inline-flex items-center rounded-lg bg-teal-50 px-2.5 py-1 font-semibold text-[#0D9488]">
                    0 拼写陷阱 ✓
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 font-bold text-rose-600">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    发现 {typoHits.length} 处高频拼写陷阱
                  </span>
                )}
              </div>
              {typoHits.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2 border-t border-[#EAE4D8] pt-2.5 text-rose-700">
                  {typoHits.map((t) => (
                    <div key={t.correct} className="rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-[11px]">
                      建议修正为 <strong className="font-editorial">{t.correct}</strong>（{t.note}）
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                disabled={savingDraft}
                onClick={handleLocalComplete}
                className="btn-teal"
              >
                <CheckCircle2 className="h-4 w-4" />
                本地自测打卡保存 (0 积分)
              </button>

              <div className="flex flex-col items-stretch gap-2 sm:items-end">
                <label className="flex items-center gap-1.5 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={customizeModel}
                    onChange={(e) => setCustomizeModel(e.target.checked)}
                    className="rounded border-slate-300 text-[#5B4FE9]"
                  />
                  批改后自动将「定制地道全文」存入本关范文库（含在批改内，免费同步）
                </label>

                <button
                  type="button"
                  disabled={busyAi}
                  onClick={handleAiGradeAndManage}
                  className="btn-ai py-2.5"
                >
                  <Sparkles className="h-4 w-4" />
                  {busyAi
                    ? 'AI 考官逐句精改并生成全文中（约 10-25 秒）...'
                    : `提交 AI 逐句精改 + 地道全文 (${
                        user?.aiBillingMode === 'byok'
                          ? '自带Key 0积分'
                          : `${fenToYuan(prices?.gradeFen ?? 50)} 积分`
                      })`}
                </button>
              </div>
            </div>
          </div>

          {/* AI Grading Result Panel */}
          {gradeRes && (() => {
            const fullEssay = String(gradeRes.upgradedFullEssay || gradeRes.customModelEssay || '').trim();
            const fixes: any[] = Array.isArray(gradeRes.grammarFixes) ? gradeRes.grammarFixes : [];
            const replaceableCount = fixes.filter(
              (g) => g?.original && g?.fixed && draft.includes(String(g.original))
            ).length;

            return (
              <div className="card-surface animate-page-enter overflow-hidden border-indigo-200/90 p-5 space-y-5">
                {/* 1. Midnight Obsidian Examiner Dossier Header + SVG Band Gauge */}
                <div className="-mx-5 -mt-5 relative overflow-hidden bg-[#0B1221] px-5 py-5 text-white">
                  <div className="obsidian-grid-bg pointer-events-none absolute inset-0 opacity-40" />
                  <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#5B4FE9]/25 blur-3xl" />

                  <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1.5 flex-1">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-400/15 px-2.5 py-0.5 text-[11px] font-bold text-teal-300">
                        <Sparkles className="h-3 w-3" />
                        已自动同步个人记忆库 · 逐句升格与地道全文
                      </div>
                      <h3 className="text-base font-extrabold text-white sm:text-lg">
                        AI 考官深度精批报告
                      </h3>
                      <p className="whitespace-pre-line text-xs sm:text-[13px] leading-6 text-slate-300">
                        {gradeRes.summaryZh}
                      </p>
                    </div>

                    {/* Circular Band Score Gauge */}
                    {(() => {
                      const bandNum = Math.min(9, Math.max(0, Number(gradeRes.band) || 0));
                      const radius = 32;
                      const circ = 2 * Math.PI * radius;
                      const offset = circ * (1 - bandNum / 9);
                      return (
                        <div className="relative flex h-24 w-24 shrink-0 self-start items-center justify-center rounded-2xl border border-white/15 bg-white/5 p-2 backdrop-blur-md">
                          <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
                            <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
                            <circle
                              cx="40"
                              cy="40"
                              r={radius}
                              fill="none"
                              stroke="url(#bandGaugeGrad)"
                              strokeWidth="6"
                              strokeLinecap="round"
                              strokeDasharray={circ}
                              strokeDashoffset={offset}
                            />
                            <defs>
                              <linearGradient id="bandGaugeGrad" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#5EEAD4" />
                                <stop offset="100%" stopColor="#818CF8" />
                              </linearGradient>
                            </defs>
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Band</span>
                            <span className="text-xl font-extrabold text-white">{gradeRes.band ?? '-'}</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* 2. SubScores + 4 Criteria Detailed Feedback */}
                {gradeRes.subScores && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
                      {Object.entries(gradeRes.subScores).map(([k, v]) => {
                        const scoreNum = Math.min(9, Math.max(0, Number(v) || 0));
                        const pct = Math.round((scoreNum / 9) * 100);
                        return (
                          <div key={k} className="card-paper p-3 text-center">
                            <div className="text-[11px] font-semibold text-slate-500">{k}</div>
                            <div className="mt-0.5 text-lg font-extrabold text-[#1E3A5F]">{String(v)}</div>
                            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200/80">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#5B4FE9] to-[#0D9488]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {gradeRes.criteriaFeedbackZh && (
                      <div className="grid gap-2.5 md:grid-cols-2 text-xs">
                        {Object.entries(gradeRes.criteriaFeedbackZh).map(([k, text]) => (
                          <div key={k} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                            <div className="mb-1 font-bold text-[#1E3A5F]">{k} 评分标准深度解析</div>
                            <p className="leading-relaxed text-slate-700">{String(text)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. Logic Chain Diagnosis */}
                {gradeRes.logicCheckZh && (
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 text-xs">
                    <div className="mb-1 font-bold text-[#5B4FE9]">审题与逐段逻辑链路深度诊断</div>
                    <p className="whitespace-pre-line leading-6 text-slate-700">{gradeRes.logicCheckZh}</p>
                  </div>
                )}

                {/* 4. Every-Sentence Fine Polishing */}
                {fixes.length > 0 && (
                  <div className="space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-slate-900">
                        每一句深度精改（共 {fixes.length} 句 · 语法纠错 + 母语地道升格）
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {replaceableCount > 0 && (
                          <button
                            type="button"
                            onClick={() => replaceAllFixesIntoDraft(fixes)}
                            className="inline-flex items-center gap-1 rounded-md bg-[#0D9488] px-3 py-1 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#0B7D73]"
                          >
                            一键应用全部地道版 ({replaceableCount} 句)
                          </button>
                        )}
                        {draftUndoStack.length > 0 && (
                          <button
                            type="button"
                            onClick={undoDraftReplace}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Undo2 className="h-3 w-3" />
                            撤销替换 ({draftUndoStack.length})
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {fixes.map((g: any, idx: number) => {
                        const orig = String(g?.original || '');
                        const corrected = String(g?.grammarCorrected || '');
                        const fixed = String(g?.fixed || '');
                        const canReplace = Boolean(orig && fixed && draft.includes(orig));
                        const showGrammarStep = Boolean(corrected && corrected !== fixed && corrected !== orig);

                        return (
                          <div key={idx} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded-md bg-[#1E3A5F] px-2 py-0.5 text-[10px] font-bold text-white">
                                  {g.paragraph ? `第 ${g.paragraph} 段 · ` : ''}第 {g.index || idx + 1} 句
                                </span>
                                {Array.isArray(g.keyUpgrades) &&
                                  g.keyUpgrades.slice(0, 3).map((u: string, ui: number) => (
                                    <span
                                      key={ui}
                                      className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-[#5B4FE9]"
                                    >
                                      {u}
                                    </span>
                                  ))}
                              </div>

                              <div className="flex items-center gap-1.5">
                                {showGrammarStep && canReplace && (
                                  <button
                                    type="button"
                                    onClick={() => replaceDraftSnippet(orig, corrected)}
                                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                                  >
                                    替换纠错版
                                  </button>
                                )}
                                {canReplace && (
                                  <button
                                    type="button"
                                    onClick={() => replaceDraftSnippet(orig, fixed)}
                                    className="rounded-md bg-[#0D9488]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0D9488] transition hover:bg-[#0D9488] hover:text-white"
                                  >
                                    一键替换地道版
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <div className="rounded-lg border-l-2 border-l-rose-400 bg-rose-50/70 px-3 py-2 font-editorial text-[13.5px] leading-relaxed text-rose-800">
                                <span className="mr-1.5 font-sans text-[10px] font-bold uppercase text-rose-500">原句</span>
                                {orig}
                              </div>
                              {showGrammarStep && (
                                <div className="rounded-lg border-l-2 border-l-amber-400 bg-amber-50/70 px-3 py-2 font-editorial text-[13.5px] leading-relaxed text-amber-900">
                                  <span className="mr-1.5 font-sans text-[10px] font-bold text-amber-700">基础纠错</span>
                                  {corrected}
                                </div>
                              )}
                              <div className="rounded-lg border-l-2 border-l-[#0D9488] bg-teal-50/80 px-3 py-2 font-editorial text-[13.5px] font-semibold leading-relaxed text-[#0B6B63]">
                                <span className="mr-1.5 font-sans text-[10px] font-bold text-[#0D9488]">地道升格</span>
                                {fixed}
                              </div>
                            </div>

                            {g.reasonZh && (
                              <div className="leading-relaxed text-slate-600">
                                <strong className="text-slate-800">精讲：</strong>
                                {g.reasonZh}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 5. Full Customized Idiomatic Essay (or legacy upgradedParagraph fallback) */}
                {fullEssay ? (
                  <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/70 via-white to-indigo-50/40 p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-[#0D9488]">
                            定制更地道的表达 · 完整全文高分重构
                          </span>
                          <span className="rounded-full bg-[#0D9488]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0D9488]">
                            {countWords(fullEssay)} 词 · {countParagraphs(fullEssay)} 段
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          严格保留你的核心论点与思路，用母语级高分词汇与多样句式重写整篇文章
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => copyText(fullEssay, '定制地道全文')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          复制全文
                        </button>
                        <button
                          type="button"
                          onClick={() => saveFullEssayAndCompare(fullEssay)}
                          className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-1.5 font-semibold text-[#0D9488] hover:bg-teal-100"
                        >
                          <Columns2 className="h-3.5 w-3.5" />
                          设为本关范文并双栏对照
                        </button>
                        <button
                          type="button"
                          onClick={() => applyFullEssayToDraft(fullEssay)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A5F] px-2.5 py-1.5 font-semibold text-white hover:bg-[#162C49]"
                        >
                          <FileCheck2 className="h-3.5 w-3.5" />
                          载入草稿区
                        </button>
                      </div>
                    </div>

                    <div className="card-paper whitespace-pre-line border-teal-200/80 p-4 font-editorial text-[14.5px] leading-7 text-slate-900 sm:p-5">
                      {fullEssay}
                    </div>

                    {Array.isArray(gradeRes.fullEssayNotesZh) && gradeRes.fullEssayNotesZh.length > 0 && (
                      <div className="rounded-xl bg-white/90 p-3 text-xs space-y-1">
                        <div className="font-bold text-[#1E3A5F]">逐段升格对照说明：</div>
                        <ul className="list-disc space-y-1 pl-4 text-slate-600 leading-relaxed">
                          {gradeRes.fullEssayNotesZh.map((note: string, i: number) => (
                            <li key={i}>{note}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : gradeRes.upgradedParagraph ? (
                  <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5 text-xs">
                    <div className="mb-1 font-bold text-[#0D9488]">Band 7.5 段落升格示范：</div>
                    <p className="font-serif leading-relaxed text-slate-800">{gradeRes.upgradedParagraph}</p>
                  </div>
                ) : null}

                {/* 6. Extracted Collocations & Vocab */}
                {(Array.isArray(gradeRes.newCollocations) && gradeRes.newCollocations.length > 0) ||
                (Array.isArray(gradeRes.newVocab) && gradeRes.newVocab.length > 0) ? (
                  <div className="grid gap-3 md:grid-cols-2 text-xs">
                    {Array.isArray(gradeRes.newCollocations) && gradeRes.newCollocations.length > 0 && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                        <div className="font-bold text-[#1E3A5F]">已自动入库 · 地道搭配 ({gradeRes.newCollocations.length})</div>
                        <div className="space-y-1.5">
                          {gradeRes.newCollocations.map((c: any, i: number) => (
                            <div key={i} className="rounded-lg bg-white px-2.5 py-1.5">
                              <span className="font-serif font-bold text-[#1E3A5F]">{c.phrase}</span>
                              <span className="ml-2 text-slate-700">{c.zh}</span>
                              {c.avoid && <div className="text-[11px] text-rose-600">避坑：{c.avoid}</div>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {Array.isArray(gradeRes.newVocab) && gradeRes.newVocab.length > 0 && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                        <div className="font-bold text-[#0D9488]">已自动入库 · 高分学术词 ({gradeRes.newVocab.length})</div>
                        <div className="space-y-1.5">
                          {gradeRes.newVocab.map((v: any, i: number) => (
                            <div key={i} className="rounded-lg bg-white px-2.5 py-1.5">
                              <span className="font-serif font-bold text-slate-900">{v.word}</span>
                              {v.pos && <span className="ml-1.5 text-[11px] italic text-slate-500">{v.pos}</span>}
                              <span className="ml-2 text-slate-700">{v.meaning}</span>
                              {v.example && <div className="mt-0.5 font-serif text-[11px] text-slate-500">{v.example}</div>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
