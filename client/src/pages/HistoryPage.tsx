import { useMemo, useState } from 'react';
import { Sparkles, Trash2, FileJson, FileText, TrendingUp, Calendar, Columns2, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEED_DATA } from '../data/seedData';
import { ApiError, apiFetch, fenToYuan } from '../lib/api';
import { RevealOnScroll, SpotlightCard, AnimatedNumber } from '../components/Motion';

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function toLocalDayKey(d: Date): string {
  return new Date(d.getTime() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

export function HistoryPage() {
  const {
    user,
    sitePublic,
    progress,
    submissions,
    setSubmissions,
    setAiModalOpen,
    showToast,
    updateCreditsLocal
  } = useAuth();
  const [summaryRes, setSummaryRes] = useState<any>(null);
  const [busyAi, setBusyAi] = useState(false);
  const [compareSubId, setCompareSubId] = useState<string | null>(null);
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const doneTotal = Object.keys(progress.completedLevels || {}).length;
    const totalWords = submissions.reduce((sum, s) => sum + (s.wordCount || 0), 0);
    const scored = [...submissions]
      .filter((s) => Number(s.bandScore) > 0)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    const avgBand =
      scored.length > 0
        ? (scored.reduce((sum, s) => sum + s.bandScore, 0) / scored.length).toFixed(1)
        : '-';
    const bestBand = scored.length > 0 ? Math.max(...scored.map((s) => s.bandScore)).toFixed(1) : '-';
    const masteredCount =
      progress.collocations.filter((c) => c.mastery >= 3).length +
      progress.vocab.filter((v) => v.mastery >= 3).length;

    return { doneTotal, totalWords, scored, avgBand, bestBand, masteredCount };
  }, [progress, submissions]);

  const heatmapDays = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of submissions) {
      const k = toLocalDayKey(new Date(s.createdAt));
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    const list: { date: string; count: number }[] = [];
    for (let i = 27; i >= 0; i -= 1) {
      const k = toLocalDayKey(new Date(Date.now() - i * 24 * 3600 * 1000));
      list.push({ date: k, count: counts.get(k) || 0 });
    }
    return list;
  }, [submissions]);

  const topicBreakdown = useMemo(() => {
    return SEED_DATA.task2Topics.map((topic) => {
      const topicLevels = SEED_DATA.levels.filter((l) => l.task === 'Task 2' && l.topic === topic);
      const done = topicLevels.filter((l) => Boolean(progress.completedLevels[l.id])).length;
      return { topic, done, total: topicLevels.length };
    });
  }, [progress.completedLevels]);

  const handleExportObsidian = () => {
    const lines: string[] = [
      `# 剑雅写作闯关笔记 (${new Date().toISOString().slice(0, 10)})`,
      '',
      `> 账号：${user?.email} | 目标分：${user?.targetBand} | 考试日期：${user?.examDate}`,
      '',
      '## 一、高频固定搭配',
      ...progress.collocations
        .slice(0, 40)
        .map((c) => `- **${c.phrase}** — ${c.zh}${c.avoid ? ` *(避免: ${c.avoid})*` : ''} \`[${c.category}]\``),
      '',
      '## 二、生词本',
      ...progress.vocab.map(
        (v) => `- **${v.word}** ${v.pos || ''} ${v.meaning}${v.example ? ` — _${v.example}_` : ''}`
      ),
      '',
      '## 三、近期提交批改档案',
      ...submissions.slice(0, 15).flatMap((s) => {
        const block: string[] = [
          `### ${s.task} | ${s.title} (${s.wordCount} 词 · Band ${s.bandScore || '本地打卡'})`,
          '',
          '#### 原文',
          s.essay,
          ''
        ];
        if (s.aiFeedback?.summaryZh) {
          block.push(`**总评**：${s.aiFeedback.summaryZh}`, '');
        }
        if (Array.isArray(s.aiFeedback?.grammarFixes) && s.aiFeedback.grammarFixes.length > 0) {
          block.push('#### 逐句精改');
          for (const g of s.aiFeedback.grammarFixes) {
            block.push(`- 原句：${g.original || ''}`);
            block.push(`  - 升格：**${g.fixed || ''}**`);
            if (g.reasonZh) block.push(`  - 精讲：${g.reasonZh}`);
          }
          block.push('');
        }
        const fullModel = s.aiFeedback?.upgradedFullEssay || s.aiFeedback?.customModelEssay;
        if (fullModel) {
          block.push('#### 定制地道高分全文', fullModel, '');
        }
        return block;
      })
    ];

    triggerDownload(
      `ielts-writing-obsidian-${new Date().toISOString().slice(0, 10)}.md`,
      lines.join('\n'),
      'text/markdown;charset=utf-8'
    );
    showToast('已导出 Obsidian Markdown 笔记（0 积分）');
  };

  const handleExportJson = () => {
    const dump = { exportedAt: new Date().toISOString(), user: user?.email, progress, submissions };
    triggerDownload(
      `ielts-writing-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(dump, null, 2),
      'application/json;charset=utf-8'
    );
    showToast('已导出全量 JSON 备份');
  };

  const handleDeleteSubmission = async (id: string) => {
    try {
      await apiFetch(`/api/workspace/submissions/${id}`, { method: 'DELETE' });
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
      showToast('已删除该条提交记录');
    } catch (err: any) {
      showToast(err?.message || '删除失败', 'err');
    }
  };

  const handleMistakeSummary = async () => {
    if (submissions.length === 0) {
      showToast('至少先提交 1 篇作文再生成错题抢分清单哦。', 'err');
      return;
    }
    setBusyAi(true);
    try {
      const compact = submissions.slice(0, 10).map((s) => ({
        task: s.task,
        topic: s.topic,
        bandScore: s.bandScore,
        summaryZh: s.aiFeedback?.summaryZh || '',
        fixes: s.aiFeedback?.grammarFixes || []
      }));
      const res = await apiFetch<{ result: any; billing: { creditsFen: number; chargedFen: number; cacheHit: boolean } }>(
        '/api/ai/action',
        {
          method: 'POST',
          body: JSON.stringify({
            action: 'mistake-summary',
            payload: { mistakes: compact }
          })
        }
      );
      setSummaryRes(res.result);
      updateCreditsLocal(res.billing.creditsFen);
      showToast(
        res.billing.cacheHit
          ? '命中缓存，0 积分生成错题抢分清单'
          : `错题归纳清单已生成（消耗 ${fenToYuan(res.billing.chargedFen)} 积分）`
      );
    } catch (err) {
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

  const prices = sitePublic?.prices;
  const targetBand = Number(user?.targetBand || 6.5);

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 space-y-5">
      {/* Dark Obsidian Executive Analytics Deck */}
      <div className="obsidian-stage p-5 sm:p-6 space-y-5">
        <div className="obsidian-grid-bg pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#5B4FE9]/25 blur-3xl animate-aurora-a" />

        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-200 ring-1 ring-indigo-400/30">
                ANALYTICS &amp; ARCHIVE
              </span>
              <h1 className="text-lg font-extrabold text-white sm:text-xl">
                个人备考数据看板 · 档案与 Obsidian 导出
              </h1>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              共 {submissions.length} 条提交记录 · 所有数据图表均为本地 0-Token 实时可视化统计
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportObsidian}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <FileText className="h-3.5 w-3.5 text-teal-300" />
              导出 Obsidian (.md)
            </button>
            <button type="button" onClick={handleExportJson} className="btn-teal text-xs">
              <FileJson className="h-3.5 w-3.5" />
              全量 JSON 备份
            </button>
            <button type="button" disabled={busyAi} onClick={handleMistakeSummary} className="btn-ai text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              AI 错题归纳清单 ({user?.aiBillingMode === 'byok' ? '0' : fenToYuan(prices?.mistakeFen ?? 30)}积分)
            </button>
          </div>
        </div>

        {/* 4 Dark Frosted KPI Tiles inside Obsidian Stage */}
        <div className="relative grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="obsidian-card p-4">
            <div className="text-xs font-medium text-slate-400">真题闯关总进度</div>
            <div className="mt-1.5 text-2xl font-extrabold text-white">
              <AnimatedNumber value={stats.doneTotal} />{' '}
              <span className="text-sm font-medium text-slate-400">/ {SEED_DATA.levels.length}</span>
            </div>
          </div>
          <div className="obsidian-card p-4">
            <div className="text-xs font-medium text-slate-400">AI 均分 / 最高分</div>
            <div className="mt-1.5 text-2xl font-extrabold text-indigo-300">
              {stats.avgBand} <span className="text-sm font-medium text-slate-400">/ {stats.bestBand}</span>
            </div>
          </div>
          <div className="obsidian-card p-4">
            <div className="text-xs font-medium text-slate-400">累计实战写作字数</div>
            <div className="mt-1.5 text-2xl font-extrabold text-amber-300">
              <AnimatedNumber value={stats.totalWords} />{' '}
              <span className="text-sm font-medium text-slate-400">词</span>
            </div>
          </div>
          <div className="obsidian-card p-4">
            <div className="text-xs font-medium text-slate-400">完全掌握 (3星) 词搭</div>
            <div className="mt-1.5 text-2xl font-extrabold text-teal-300">
              <AnimatedNumber value={stats.masteredCount} />{' '}
              <span className="text-sm font-medium text-slate-400">项</span>
            </div>
          </div>
        </div>
      </div>

      {/* Asymmetric Chart Row (7:5 Split) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <RevealOnScroll className="lg:col-span-7">
          <SpotlightCard className="h-full p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <TrendingUp className="h-4 w-4 text-[#5B4FE9]" />
                Band 分数成长曲线（目标 {targetBand} 分）
              </h2>
              <span className="text-[11px] text-slate-400">最近 {stats.scored.length} 次 AI 评分</span>
            </div>

            {stats.scored.length === 0 ? (
              <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
                提交第一篇 AI 批改作文后，这里会自动绘制您的得分成长曲线
              </div>
            ) : (
              <svg viewBox="0 0 490 190" className="w-full h-auto rounded-xl border border-slate-100 bg-[#FCFBF9]">
                {[4, 5, 6, 7, 8, 9].map((b) => {
                  const y = 160 - ((b - 4) / 5) * 135;
                  return (
                    <g key={b}>
                      <line x1="36" y1={y} x2="414" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                      <text x="28" y={y + 3.5} textAnchor="end" fontSize="9.5" fill="#64748B">
                        {b}
                      </text>
                    </g>
                  );
                })}
                {/* Target Band Line */}
                {(() => {
                  const ty = 160 - ((targetBand - 4) / 5) * 135;
                  return (
                    <g>
                      <line x1="36" y1={ty} x2="414" y2={ty} stroke="#0D9488" strokeDasharray="5 4" strokeWidth="1.5" />
                      <rect x="418" y={ty - 8} width="64" height="16" rx="5" fill="#0D9488" fillOpacity="0.12" />
                      <text x="450" y={ty + 3} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0D9488">
                        Target {targetBand}
                      </text>
                    </g>
                  );
                })()}
                {/* Gradient Area + Polyline */}
                {(() => {
                  const recent = stats.scored.slice(-10);
                  const xAt = (i: number) =>
                    recent.length === 1 ? 225 : 48 + (i / (recent.length - 1)) * 348;
                  const yAt = (band: number) => 160 - ((Math.max(4, Math.min(9, band)) - 4) / 5) * 135;
                  const pts = recent.map((s, i) => `${xAt(i)},${yAt(s.bandScore)}`).join(' ');
                  const areaPts =
                    recent.length > 1
                      ? `${xAt(0)},160 ${pts} ${xAt(recent.length - 1)},160`
                      : '';
                  return (
                    <g>
                      <defs>
                        <linearGradient id="bandAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#5B4FE9" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#5B4FE9" stopOpacity="0.01" />
                        </linearGradient>
                      </defs>
                      {areaPts && <polygon fill="url(#bandAreaGrad)" points={areaPts} />}
                      <polyline fill="none" stroke="#5B4FE9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={pts} />
                      {recent.map((s, i) => (
                        <g key={s.id}>
                          <circle cx={xAt(i)} cy={yAt(s.bandScore)} r="6" fill="#5B4FE9" fillOpacity="0.14" />
                          <circle cx={xAt(i)} cy={yAt(s.bandScore)} r="4" fill="#FFFFFF" stroke="#5B4FE9" strokeWidth="2.2" />
                          <text x={xAt(i)} y={yAt(s.bandScore) - 9} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5B4FE9">
                            {s.bandScore}
                          </text>
                        </g>
                      ))}
                    </g>
                  );
                })()}
              </svg>
            )}
          </SpotlightCard>
        </RevealOnScroll>

        <RevealOnScroll delayMs={100} className="lg:col-span-5">
          <SpotlightCard className="h-full p-5 space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Calendar className="h-4 w-4 text-[#0D9488]" />
                  近 28 天写作打卡热力格
                </h2>
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  <span>少</span>
                  <span className="h-2.5 w-2.5 rounded-sm bg-slate-100" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#0D9488]/45" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#0D9488]" />
                  <span>多</span>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-[repeat(14,minmax(0,1fr))]">
                {heatmapDays.map((d) => (
                  <div
                    key={d.date}
                    title={`${d.date}: ${d.count} 篇`}
                    className={`h-5 rounded transition hover:scale-110 ${
                      d.count === 0
                        ? 'bg-slate-100'
                        : d.count === 1
                        ? 'bg-[#0D9488]/45'
                        : 'bg-[#0D9488]'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <div className="mb-2 text-xs font-bold text-slate-800">大作文 8 大话题通关进度</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
                {topicBreakdown.map((t) => {
                  const pct = t.total > 0 ? Math.round((t.done / t.total) * 100) : 0;
                  return (
                    <div key={t.topic}>
                      <div className="flex justify-between font-medium text-slate-600">
                        <span className="truncate">{t.topic}</span>
                        <span>{t.done}/{t.total}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-[#1E3A5F]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </SpotlightCard>
        </RevealOnScroll>
      </div>

      {/* AI Mistake Summary */}
      {summaryRes && (
        <div className="card-surface overflow-hidden border-indigo-200/90 p-5 text-xs">
          <div className="-mx-5 -mt-5 mb-4 flex flex-wrap items-center justify-between gap-2 bg-[#0B1221] px-5 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-teal-400" />
              <h2 className="text-sm font-extrabold tracking-tight">考前 7 天个性化错题抢分清单</h2>
            </div>
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-teal-300">
              AI 诊断聚合 · 冲刺必看
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-rose-200/80 border-t-4 border-t-rose-500 bg-white p-4 shadow-sm">
              <div className="mb-2 font-bold text-slate-900">高频共性薄弱点</div>
              <ul className="list-disc space-y-1.5 pl-4 leading-relaxed text-slate-700">
                {(summaryRes.topWeaknessesZh || []).map((w: string, i: number) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-indigo-200/80 border-t-4 border-t-[#5B4FE9] bg-white p-4 shadow-sm">
              <div className="mb-2 font-bold text-slate-900">针对性提分训练</div>
              <ul className="list-disc space-y-1.5 pl-4 leading-relaxed text-slate-700">
                {(summaryRes.drillPlanZh || []).map((d: string, i: number) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-teal-200/80 border-t-4 border-t-[#0D9488] bg-white p-4 shadow-sm">
              <div className="mb-2 font-bold text-slate-900">考场交卷前必查语法</div>
              <ul className="list-disc space-y-1.5 pl-4 font-editorial leading-relaxed text-slate-700">
                {(summaryRes.checklistEn || []).map((c: string, i: number) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Submission Cards with Optional Side-by-Side Model Essay Comparison */}
      {submissions.length === 0 ? (
        <div className="card-paper p-10 text-center text-sm text-slate-400">
          暂无提交记录，去「大作文」或「小作文」写完第一篇即可在此查看与导出！
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((s) => {
            const levelRef = SEED_DATA.levels.find((l) => l.id === s.levelId);
            const modelText =
              s.aiFeedback?.upgradedFullEssay ||
              s.aiFeedback?.customModelEssay ||
              progress.customModels[s.levelId] ||
              levelRef?.modelEssay ||
              '';
            const isComparing = compareSubId === s.id;
            const isExpanded = expandedReportId === s.id;
            const hasDetailedReport = Boolean(
              s.aiFeedback &&
                !s.aiFeedback.localOnly &&
                (s.aiFeedback.criteriaFeedbackZh ||
                  (Array.isArray(s.aiFeedback.grammarFixes) && s.aiFeedback.grammarFixes.length > 0) ||
                  s.aiFeedback.upgradedFullEssay ||
                  s.aiFeedback.customModelEssay)
            );

            return (
              <RevealOnScroll key={s.id}>
                <div className="card-surface p-5 transition-all hover:shadow-md">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#1E3A5F] px-2 py-0.5 text-[11px] font-bold text-white">
                          {s.task}
                        </span>
                        <span className="rounded-md border border-slate-200/80 bg-[#FAF8F3] px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {s.topic}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(s.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-extrabold tracking-tight text-slate-900">{s.title}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {s.bandScore > 0 ? (
                        <span className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1221] to-[#1E3A5F] px-3 py-1.5 text-xs font-extrabold text-white shadow-sm">
                          <span className="text-teal-300">Band {s.bandScore}</span>
                          <span className="h-3 w-px bg-white/20" />
                          <span className="font-semibold text-slate-200">{s.wordCount} 词</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488]/10 px-3 py-1.5 text-xs font-bold text-[#0D9488]">
                          本地打卡 · {s.wordCount} 词
                        </span>
                      )}
                      {hasDetailedReport && (
                        <button
                          type="button"
                          onClick={() => setExpandedReportId(isExpanded ? null : s.id)}
                          className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            isExpanded
                              ? 'border-[#5B4FE9] bg-[#5B4FE9] text-white shadow-sm'
                              : 'border-indigo-200 bg-indigo-50/70 text-[#5B4FE9] hover:bg-indigo-100'
                          }`}
                        >
                          {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          {isExpanded ? '收起精批详情' : '展开逐句精改与地道全文'}
                        </button>
                      )}
                      {modelText && (
                        <button
                          type="button"
                          onClick={() => setCompareSubId(isComparing ? null : s.id)}
                          className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            isComparing
                              ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white shadow-sm'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Columns2 className="h-3.5 w-3.5" />
                          {isComparing ? '收起双栏对照' : '与高分范文并排对比'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteSubmission(s.id)}
                        className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        title="删除记录"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {s.aiFeedback?.summaryZh && (
                    <div className="mt-3.5 rounded-xl border-l-[3px] border-l-[#5B4FE9] bg-indigo-50/50 p-3.5 text-xs leading-relaxed text-indigo-950">
                      <strong className="text-[#5B4FE9]">AI 总评：</strong>
                      {s.aiFeedback.summaryZh}
                    </div>
                  )}

                  {isExpanded && hasDetailedReport && (
                    <div className="mt-3.5 space-y-3.5 rounded-2xl border border-indigo-200/80 bg-indigo-50/30 p-4 text-xs">
                      {s.aiFeedback?.criteriaFeedbackZh && (
                        <div className="grid gap-2.5 md:grid-cols-2">
                          {Object.entries(s.aiFeedback.criteriaFeedbackZh).map(([k, val]) => (
                            <div key={k} className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm">
                              <div className="font-extrabold text-[#1E3A5F]">{k} 维度点评</div>
                              <p className="mt-1 leading-relaxed text-slate-600">{String(val)}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      {Array.isArray(s.aiFeedback?.grammarFixes) && s.aiFeedback.grammarFixes.length > 0 && (
                        <div className="space-y-2.5">
                          <div className="font-extrabold text-slate-900">
                            逐句精改记录（共 {s.aiFeedback.grammarFixes.length} 句）
                          </div>
                          {s.aiFeedback.grammarFixes.map((g: any, idx: number) => (
                            <div key={idx} className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm space-y-1.5">
                              <div className="border-l-2 border-l-rose-400 pl-2.5 font-editorial text-rose-700">
                                原句：{g.original}
                              </div>
                              <div className="border-l-2 border-l-[#0D9488] pl-2.5 font-editorial font-semibold text-[#0D9488]">
                                升格：{g.fixed}
                              </div>
                              {g.reasonZh && (
                                <div className="rounded-lg bg-[#FAF8F3] px-2.5 py-1.5 text-slate-600 leading-relaxed">
                                  {g.reasonZh}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      {(s.aiFeedback?.upgradedFullEssay || s.aiFeedback?.customModelEssay) && (
                        <div className="card-paper border-l-[3px] border-l-[#0D9488] p-4">
                          <div className="mb-1.5 font-extrabold text-[#0D9488]">定制地道全文</div>
                          <p className="whitespace-pre-line font-editorial text-[13.5px] leading-7 text-slate-800">
                            {s.aiFeedback.upgradedFullEssay || s.aiFeedback.customModelEssay}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {isComparing ? (
                    <div className="mt-3.5 grid gap-3 md:grid-cols-2">
                      <div className="card-paper p-4">
                        <div className="mb-1.5 text-[11px] font-bold text-[#1E3A5F]">我的提交正文</div>
                        <p className="whitespace-pre-line font-editorial text-[13px] leading-relaxed text-slate-800">
                          {s.essay}
                        </p>
                      </div>
                      <div className="rounded-xl border border-teal-200 bg-teal-50/35 p-4">
                        <div className="mb-1.5 text-[11px] font-bold text-[#0D9488]">高分参考 / 定制范文</div>
                        <p className="whitespace-pre-line font-editorial text-[13px] leading-relaxed text-slate-800">
                          {modelText}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="card-paper mt-3.5 p-4">
                      <p className="whitespace-pre-line font-editorial text-[13.5px] leading-7 text-slate-800">
                        {s.essay}
                      </p>
                    </div>
                  )}
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      )}
    </div>
  );
}
