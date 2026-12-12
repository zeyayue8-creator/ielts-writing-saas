import { useState } from 'react';
import { Download, Sparkles, Trash2, FileJson, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiFetch, fenToYuan } from '../lib/api';

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function HistoryPage() {
  const { user, sitePublic, progress, submissions, setSubmissions, setAiModalOpen, showToast, updateCreditsLocal } =
    useAuth();
  const [summaryRes, setSummaryRes] = useState<any>(null);
  const [busyAi, setBusyAi] = useState(false);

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
      ...submissions.slice(0, 15).map(
        (s) =>
          `### ${s.task} | ${s.title} (${s.wordCount} 词 · Band ${s.bandScore || '本地打卡'})\n\n${s.essay}\n`
      )
    ];

    triggerDownload(`ielts-writing-obsidian-${new Date().toISOString().slice(0, 10)}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-5">
      <div className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">提交档案与 Obsidian 知识库导出</h1>
          <p className="mt-1 text-xs text-slate-500">
            共 {submissions.length} 条提交记录 · 所有数据实时安全存储在您的云端专属账号下
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleExportObsidian} className="btn-navy text-xs">
            <FileText className="h-3.5 w-3.5" />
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

      {summaryRes && (
        <div className="card-surface border-indigo-200 bg-indigo-50/40 p-5 space-y-3 text-xs">
          <h2 className="text-sm font-extrabold text-[#5B4FE9]">考前 7 天个性化错题抢分清单</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl bg-white p-3.5">
              <div className="mb-1.5 font-bold text-slate-900">高频共性薄弱点</div>
              <ul className="list-disc space-y-1 pl-4 text-slate-700">
                {(summaryRes.topWeaknessesZh || []).map((w: string, i: number) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-white p-3.5">
              <div className="mb-1.5 font-bold text-slate-900">针对性提分训练</div>
              <ul className="list-disc space-y-1 pl-4 text-slate-700">
                {(summaryRes.drillPlanZh || []).map((d: string, i: number) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-white p-3.5">
              <div className="mb-1.5 font-bold text-slate-900">考场交卷前必查语法</div>
              <ul className="list-disc space-y-1 pl-4 font-serif text-slate-700">
                {(summaryRes.checklistEn || []).map((c: string, i: number) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {submissions.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-slate-400">
          暂无提交记录，去「大作文」或「小作文」写完第一篇即可在此查看与导出！
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((s) => (
            <div key={s.id} className="card-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#1E3A5F] px-2 py-0.5 text-[11px] font-bold text-white">
                      {s.task}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{s.topic}</span>
                    <span className="text-xs text-slate-400">{new Date(s.createdAt).toLocaleString()}</span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900">{s.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[#0D9488]/10 px-2.5 py-1 text-xs font-bold text-[#0D9488]">
                    {s.bandScore > 0 ? `Band ${s.bandScore}` : '本地打卡'} · {s.wordCount} 词
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteSubmission(s.id)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="删除记录"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {s.aiFeedback?.summaryZh && (
                <div className="mt-3 rounded-lg bg-indigo-50/60 p-3 text-xs text-indigo-950">
                  <strong>AI 评语：</strong>
                  {s.aiFeedback.summaryZh}
                </div>
              )}

              <p className="mt-3 whitespace-pre-line font-serif text-xs leading-relaxed text-slate-700">
                {s.essay}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
