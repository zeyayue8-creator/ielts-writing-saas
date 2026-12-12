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
  Undo2
} from 'lucide-react';
import { SEED_DATA, type LevelItem } from '../data/seedData';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiFetch, fenToYuan } from '../lib/api';
import { Task1Diagram } from '../components/Task1Diagram';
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

  const [customizeModel, setCustomizeModel] = useState<boolean>(false);
  const [modelInstruction, setModelInstruction] = useState<string>(
    '保留原有论证思路，升级学术衔接词与高级搭配，贴近 Band 7.5 考官示范'
  );

  const [busyAi, setBusyAi] = useState<boolean>(false);
  const [savingDraft, setSavingDraft] = useState<boolean>(false);
  const [brainstormRes, setBrainstormRes] = useState<any>(null);
  const [gradeRes, setGradeRes] = useState<any>(null);
  const [showKeyData, setShowKeyData] = useState<boolean>(false);
  const [compareMode, setCompareMode] = useState<boolean>(false);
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
  const wordCount = countWords(draft);
  const paraCount = countParagraphs(draft);
  const minStr = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secStr = String(secondsLeft % 60).padStart(2, '0');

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
      if (fb.customModelEssay) {
        nextModels[activeLevel.id] = String(fb.customModelEssay);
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
        result: { modelEssay?: string; highlightsZh?: string[] };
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

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6">
      {/* Workspace Banner + Topic Filter */}
      <div className="card-surface mb-5 flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
              {taskType === 'Task 2' ? '大作文独立工作区 · Task 2' : '小作文独立工作区 · Task 1'}
            </h1>
            <span className="rounded-full bg-[#0D9488]/10 px-2.5 py-0.5 text-xs font-bold text-[#0D9488]">
              已通关 {doneCount} / {levels.length}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {taskType === 'Task 2'
              ? '按 8 大话题分类闯关（40 分钟 / 250+ 词）；选关、计时、拼写排雷均不消耗 Token。'
              : '按 5 大图表类型分类闯关（20 分钟 / 150+ 词）；支持数据描述与模板定制。'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedTopic}
            onChange={(e) => {
              const t = e.target.value;
              setSelectedTopic(t);
              const firstInTopic = t === 'ALL' ? levels[0] : levels.find((l) => l.topic === t);
              if (firstInTopic) setActiveLevelId(firstInTopic.id);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
          >
            <option value="ALL">
              {taskType === 'Task 2' ? `全部话题 (${levels.length} 关)` : `全部图型 (${levels.length} 关)`}
            </option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t} ({levels.filter((l) => l.topic === t).length})
              </option>
            ))}
          </select>

          <select
            value={activeLevel.id}
            onChange={(e) => setActiveLevelId(e.target.value)}
            className="max-w-[260px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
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
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Level Prompt & Reference */}
        <div className="space-y-4 lg:col-span-5">
          <div className="card-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-[#1E3A5F] px-2 py-0.5 text-[11px] font-bold text-white">
                  {activeLevel.topic}
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {activeLevel.source}
                </span>
              </div>
              {progress.completedLevels[activeLevel.id] && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488]">
                  <CheckCircle2 className="h-4 w-4" />
                  已通关{' '}
                  {progress.completedLevels[activeLevel.id].band
                    ? `Band ${progress.completedLevels[activeLevel.id].band}`
                    : '本地打卡'}
                </span>
              )}
            </div>

            <h2 className="mt-3 text-base font-extrabold text-slate-900">{activeLevel.title}</h2>
            <div className="mt-1 text-xs text-slate-500">
              题型：{activeLevel.type} · 建议字数 {activeLevel.wordTarget}+ 词 · 限时 {activeLevel.timeLimitMin} 分钟
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-[#F6F4EF] p-4 font-serif text-sm leading-relaxed text-slate-900">
              {activeLevel.prompt}
            </div>

            <div className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
              <strong className="text-slate-800">中文审题解析：</strong>
              {activeLevel.promptZh}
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
              <div className="mt-3 space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 text-xs">
                <div className="font-bold text-[#5B4FE9]">AI 破题建议：{brainstormRes.stanceZh}</div>
                <ul className="list-disc space-y-1 pl-4 text-slate-700">
                  {(brainstormRes.logicSteps || []).map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
                {(brainstormRes.bodyIdeas || []).map((b: any, i: number) => (
                  <div key={i} className="rounded-lg bg-white p-2.5">
                    <div className="font-semibold text-slate-900">{b.headingZh}</div>
                    <div className="mt-0.5 font-serif text-slate-700">{b.argumentEn}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">例证：{b.exampleZh}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Local Reference Tabs */}
          <div className="card-surface p-5">
            <div className="mb-3 flex gap-2 border-b border-slate-100 pb-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setInfoTab('logic')}
                className={`rounded-lg px-3 py-1.5 ${
                  infoTab === 'logic' ? 'bg-[#1E3A5F] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                参考逻辑链
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('colloc')}
                className={`rounded-lg px-3 py-1.5 ${
                  infoTab === 'colloc' ? 'bg-[#1E3A5F] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                推荐搭配 ({activeLevel.targetCollocations.length})
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('model')}
                className={`rounded-lg px-3 py-1.5 ${
                  infoTab === 'model' ? 'bg-[#1E3A5F] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {progress.customModels[activeLevel.id] ? '定制范文 ★' : '参考范文'}
              </button>
            </div>

            {infoTab === 'logic' && (
              <ol className="space-y-2 text-xs leading-relaxed text-slate-700">
                {activeLevel.logicChain.map((step, i) => (
                  <li key={i} className="flex gap-2 rounded-lg bg-[#F6F4EF] p-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1E3A5F] text-[10px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}

            {infoTab === 'colloc' && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {activeLevel.targetCollocations.map((phrase) => {
                    const hit = matchedCollocs.includes(phrase);
                    return (
                      <span
                        key={phrase}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          hit
                            ? 'border-teal-300 bg-teal-50 text-[#0D9488]'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {hit ? '✓ ' : ''}
                        {phrase}
                      </span>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-400">
                  写作时用到上述地道搭配会自动高亮变绿（本地 0 Token 检测）。
                </p>
              </div>
            )}

            {infoTab === 'model' && (
              <div className="space-y-3">
                <div className="whitespace-pre-line rounded-xl bg-[#F6F4EF] p-4 font-serif text-xs leading-relaxed text-slate-800">
                  {displayedModel}
                </div>
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-[#5B4FE9]">想要贴合自己水平改写本篇范文？</div>
                  <input
                    value={modelInstruction}
                    onChange={(e) => setModelInstruction(e.target.value)}
                    className="w-full rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    disabled={busyAi}
                    onClick={handleCustomizeModelOnly}
                    className="btn-ai w-full py-1.5 text-xs"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    AI 定制/升级本关范文 ({user?.aiBillingMode === 'byok' ? '0' : fenToYuan(prices?.modelFen ?? 50)} 积分)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Timed Editor + Diagnostics + AI Grade */}
        <div className="space-y-4 lg:col-span-7">
          <div className="card-surface p-5">
            {/* Timer & Word Bar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#F6F4EF] px-3 py-1.5 font-mono text-sm font-bold text-[#1E3A5F]">
                  <Clock className="h-4 w-4 text-[#0D9488]" />
                  {minStr}:{secStr}
                </div>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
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
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                  title="重置计时器"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`font-bold ${
                    wordCount >= activeLevel.wordTarget ? 'text-[#0D9488]' : 'text-slate-600'
                  }`}
                >
                  词数：{wordCount} / {activeLevel.wordTarget}
                </span>
                <span className="text-slate-400">段落：{paraCount}</span>
                <button
                  type="button"
                  onClick={() => setCompareMode((m) => !m)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold transition ${
                    compareMode
                      ? 'border-[#0D9488] bg-[#0D9488] text-white'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  {compareMode ? '关闭范文对照' : '双栏范文对照'}
                </button>
                <button
                  type="button"
                  disabled={savingDraft}
                  onClick={handleSaveDraftOnly}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingDraft ? '保存中' : '存草稿'}
                </button>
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
                    className="w-full flex-1 rounded-xl border border-slate-200 bg-[#FCFBF9] p-3.5 font-serif text-[14px] leading-7 text-slate-900 focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex flex-col">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-[#0D9488]">
                    <span>{progress.customModels[activeLevel.id] ? 'AI 定制高分范文 ★' : '剑雅参考范文'}</span>
                    <span>对照结构与衔接词</span>
                  </div>
                  <div className="h-[468px] overflow-y-auto whitespace-pre-line rounded-xl border border-teal-200 bg-teal-50/35 p-4 font-serif text-[13.5px] leading-7 text-slate-800">
                    {displayedModel}
                  </div>
                </div>
              </div>
            ) : (
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={15}
                placeholder={`在此输入您的 ${activeLevel.task} 英文作文（支持本地拼写排雷与云端自动保存，打字过程中消耗 0 Token）...`}
                className="w-full rounded-xl border border-slate-200 bg-[#FCFBF9] p-4 font-serif text-[15px] leading-7 text-slate-900 focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
              />
            )}

            {/* Local 0-Token Diagnostic Alert */}
            <div className="mt-3 rounded-xl border border-slate-200 bg-[#F6F4EF] p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-700">
                  本地 0-Token 预检：搭配命中 {matchedCollocs.length}/{activeLevel.targetCollocations.length} · 词数
                  {wordCount >= activeLevel.wordTarget ? '达标' : '偏少'}
                </span>
                {typoHits.length === 0 ? (
                  <span className="text-[#0D9488] font-semibold">未发现黑名单拼写低级错 ✓</span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-bold text-rose-600">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    发现 {typoHits.length} 处高频拼写陷阱
                  </span>
                )}
              </div>
              {typoHits.length > 0 && (
                <div className="mt-2 space-y-1 text-rose-700">
                  {typoHits.map((t) => (
                    <div key={t.correct}>
                      建议修正为 <strong>{t.correct}</strong>（{t.note}）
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
                  同时生成定制版高分范文（{user?.aiBillingMode === 'byok' ? '0 积分' : `${fenToYuan(prices?.gradeModelFen ?? 80)} 积分`}）
                </label>

                <button
                  type="button"
                  disabled={busyAi}
                  onClick={handleAiGradeAndManage}
                  className="btn-ai py-2.5"
                >
                  <Sparkles className="h-4 w-4" />
                  {busyAi
                    ? 'AI 考官批改并入库中...'
                    : `提交 AI 批改并自动入库 (${
                        user?.aiBillingMode === 'byok'
                          ? '自带Key 0积分'
                          : `${fenToYuan(
                              customizeModel ? prices?.gradeModelFen ?? 80 : prices?.gradeFen ?? 50
                            )} 积分`
                      })`}
                </button>
              </div>
            </div>
          </div>

          {/* AI Grading Result Panel */}
          {gradeRes && (
            <div className="card-surface border-indigo-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">AI 考官精批报告（已自动同步记忆库）</h3>
                  <p className="text-xs text-slate-500">{gradeRes.summaryZh}</p>
                </div>
                <div className="rounded-xl bg-gradient-to-r from-[#5B4FE9] to-[#7C3AED] px-4 py-2 text-center text-white">
                  <div className="text-[10px] opacity-80">综合预估分</div>
                  <div className="text-xl font-extrabold">{gradeRes.band ?? '-'}</div>
                </div>
              </div>

              {gradeRes.subScores && (
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {Object.entries(gradeRes.subScores).map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-[#F6F4EF] p-2">
                      <div className="text-slate-500">{k}</div>
                      <div className="font-bold text-slate-900">{String(v)}</div>
                    </div>
                  ))}
                </div>
              )}

              {gradeRes.logicCheckZh && (
                <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                  <strong>逻辑链路诊断：</strong>
                  {gradeRes.logicCheckZh}
                </div>
              )}

              {Array.isArray(gradeRes.grammarFixes) && gradeRes.grammarFixes.length > 0 && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800">逐句语法改错：</span>
                    {draftUndoStack.length > 0 && (
                      <button
                        type="button"
                        onClick={undoDraftReplace}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Undo2 className="h-3 w-3" />
                        撤销上次替换 ({draftUndoStack.length})
                      </button>
                    )}
                  </div>
                  {gradeRes.grammarFixes.map((g: any, idx: number) => {
                    const canReplace = Boolean(g?.original && g?.fixed && draft.includes(String(g.original)));
                    return (
                      <div key={idx} className="rounded-lg border border-slate-200 p-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="text-rose-600 line-through">{g.original}</div>
                            <div className="font-semibold text-[#0D9488]">{g.fixed}</div>
                          </div>
                          {canReplace && (
                            <button
                              type="button"
                              onClick={() => replaceDraftSnippet(String(g.original), String(g.fixed))}
                              className="shrink-0 rounded-md bg-[#0D9488]/10 px-2.5 py-1 text-[11px] font-bold text-[#0D9488] transition hover:bg-[#0D9488] hover:text-white"
                            >
                              一键替换进草稿
                            </button>
                          )}
                        </div>
                        <div className="mt-1 text-slate-500">{g.reasonZh}</div>
                      </div>
                    );
                  })}
                </div>
              )}

              {gradeRes.upgradedParagraph && (
                <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5 text-xs">
                  <div className="mb-1 font-bold text-[#0D9488]">Band 7.5 段落升格示范：</div>
                  <p className="font-serif leading-relaxed text-slate-800">{gradeRes.upgradedParagraph}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
