import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Cpu,
  Database,
  RefreshCw,
  Shield,
  Users,
  Ticket,
  Settings2,
  Copy,
  Download,
  Trash2,
  Sparkles,
  Mail,
  ExternalLink,
  Ban,
  CheckCircle2,
  Search,
  Coins
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, fenToYuan } from '../lib/api';
import { RevealOnScroll } from '../components/Motion';

type AdminTab = 'monitor' | 'users' | 'codes' | 'config';

function formatUptime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function AdminDashboardPage() {
  const { showToast, refreshMe } = useAuth();
  const [tab, setTab] = useState<AdminTab>('monitor');
  const [overview, setOverview] = useState<any>(null);
  const [monitor, setMonitor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);

  // User filter & custom delta
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'activated' | 'pending' | 'disabled'>('all');
  const [customDeltaYuan, setCustomDeltaYuan] = useState('10');

  // Code management
  const [codeKind, setCodeKind] = useState<'activation' | 'topup'>('activation');
  const [codeCount, setCodeCount] = useState(5);
  const [topupYuan, setTopupYuan] = useState('10');
  const [codeNote, setCodeNote] = useState('');
  const [codeFilter, setCodeFilter] = useState<'all' | 'unused' | 'used'>('all');

  // Config & test states
  const [cfgForm, setCfgForm] = useState<any>({});
  const [testingAi, setTestingAi] = useState(false);
  const [aiTestMsg, setAiTestMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [smtpTestMsg, setSmtpTestMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const loadAll = useCallback(
    async (silent = false) => {
      if (!silent) setRefreshing(true);
      try {
        const [ov, mon] = await Promise.all([
          apiFetch('/api/admin/overview'),
          apiFetch('/api/admin/monitor')
        ]);
        setOverview(ov);
        setMonitor(mon);
        setCfgForm((prev: any) => ({
          ...ov.config,
          siteAiApiKey: prev.siteAiApiKey || '',
          smtpPass: prev.smtpPass || ''
        }));
      } catch (err: any) {
        showToast(err?.message || '加载站长监测数据失败', 'err');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Auto-refresh monitor ONLY when toggled ON (0 AI tokens, pure DB metrics)
  useEffect(() => {
    if (!autoRefresh) return;
    const t = window.setInterval(() => {
      loadAll(true);
    }, 30000);
    return () => window.clearInterval(t);
  }, [autoRefresh, loadAll]);

  const filteredUsers = useMemo(() => {
    const list = overview?.users || [];
    const q = userSearch.trim().toLowerCase();
    return list.filter((u: any) => {
      if (userFilter === 'activated' && (!u.isActivated || u.isDisabled)) return false;
      if (userFilter === 'pending' && u.isActivated) return false;
      if (userFilter === 'disabled' && !u.isDisabled) return false;
      if (q && !String(u.email).toLowerCase().includes(q) && !String(u.nickname || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [overview?.users, userSearch, userFilter]);

  const filteredCodes = useMemo(() => {
    const list = overview?.codes || [];
    return list.filter((c: any) => {
      if (codeFilter === 'unused' && c.usedAt) return false;
      if (codeFilter === 'used' && !c.usedAt) return false;
      return true;
    });
  }, [overview?.codes, codeFilter]);

  const handleUserAction = async (
    targetUserId: string,
    payload: { deltaCreditsFen?: number; setActivated?: boolean; setDisabled?: boolean; note?: string }
  ) => {
    try {
      await apiFetch(`/api/admin/users/${targetUserId}/grant`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      showToast('用户状态/积分已更新');
      await loadAll(true);
      await refreshMe();
    } catch (err: any) {
      showToast(err?.message || '操作失败', 'err');
    }
  };

  const handleGenerateCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const amountFen = codeKind === 'activation' ? 990 : Math.round(Number(topupYuan || 10) * 100);
      await apiFetch('/api/admin/codes/generate', {
        method: 'POST',
        body: JSON.stringify({
          kind: codeKind,
          count: Number(codeCount),
          amountFen,
          note: codeNote
        })
      });
      showToast(`已生成 ${codeCount} 个${codeKind === 'activation' ? 'VIP 激活码' : 'PAY 充值码'}`);
      await loadAll(true);
    } catch (err: any) {
      showToast(err?.message || '生成失败', 'err');
    }
  };

  const handleDeleteCode = async (id: string) => {
    try {
      const res = await apiFetch<{ message: string }>(`/api/admin/codes/${id}`, { method: 'DELETE' });
      showToast(res.message);
      await loadAll(true);
    } catch (err: any) {
      showToast(err?.message || '作废失败', 'err');
    }
  };

  const copyAllUnusedCodes = async () => {
    const unused = (overview?.codes || []).filter((c: any) => !c.usedAt).map((c: any) => c.code);
    if (unused.length === 0) {
      showToast('当前没有未使用的兑换码', 'err');
      return;
    }
    await navigator.clipboard.writeText(unused.join('\n'));
    showToast(`已复制 ${unused.length} 个未使用兑换码`);
  };

  const exportCodesCsv = () => {
    const rows = [
      ['Code', 'Kind', 'AmountRMB', 'Status', 'UsedBy', 'Note', 'CreatedAt'].join(','),
      ...filteredCodes.map((c: any) =>
        [
          c.code,
          c.kind,
          fenToYuan(c.amountFen),
          c.usedAt ? 'USED' : 'UNUSED',
          c.usedByEmail || '',
          `"${String(c.note || '').replace(/"/g, '""')}"`,
          c.createdAt
        ].join(',')
      )
    ];
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ielts-redeem-codes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出兑换码 CSV 表格');
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/config', {
        method: 'PUT',
        body: JSON.stringify({
          purchaseGuideText: cfgForm.purchaseGuideText ?? '',
          siteAiProvider: cfgForm.siteAiProvider,
          siteAiModel: cfgForm.siteAiModel,
          siteAiBaseUrl: cfgForm.siteAiBaseUrl,
          ...(cfgForm.siteAiApiKey ? { siteAiApiKey: cfgForm.siteAiApiKey } : {}),
          smtpHost: cfgForm.smtpHost,
          smtpPort: Number(cfgForm.smtpPort || 465),
          smtpSecure: Boolean(cfgForm.smtpSecure),
          smtpUser: cfgForm.smtpUser,
          ...(cfgForm.smtpPass ? { smtpPass: cfgForm.smtpPass } : {}),
          smtpFrom: cfgForm.smtpFrom,
          priceGradeFen: Number(cfgForm.priceGradeFen),
          priceGradeModelFen: Number(cfgForm.priceGradeModelFen),
          priceModelFen: Number(cfgForm.priceModelFen),
          priceBrainstormFen: Number(cfgForm.priceBrainstormFen),
          priceCollocFen: Number(cfgForm.priceCollocFen),
          priceMistakeFen: Number(cfgForm.priceMistakeFen),
          cooldownSeconds: Number(cfgForm.cooldownSeconds),
          dailySiteLimit: Number(cfgForm.dailySiteLimit),
          dailyByokLimit: Number(cfgForm.dailyByokLimit),
          maxGlobalConcurrent: Number(cfgForm.maxGlobalConcurrent)
        })
      });
      showToast('站长全局配置与购码引导已保存');
      setCfgForm((prev: any) => ({ ...prev, siteAiApiKey: '', smtpPass: '' }));
      await loadAll(true);
      await refreshMe();
    } catch (err: any) {
      showToast(err?.message || '保存配置失败', 'err');
    }
  };

  const handleTestAi = async () => {
    setTestingAi(true);
    setAiTestMsg(null);
    try {
      const res = await apiFetch<{ message: string }>('/api/admin/test-ai', { method: 'POST' });
      setAiTestMsg({ ok: true, text: res.message });
      showToast(res.message);
    } catch (err: any) {
      const msg = err?.message || 'AI 接口测试失败';
      setAiTestMsg({ ok: false, text: msg });
      showToast(msg, 'err');
    } finally {
      setTestingAi(false);
    }
  };

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    setSmtpTestMsg(null);
    try {
      const res = await apiFetch<{ message: string }>('/api/admin/test-smtp', { method: 'POST' });
      setSmtpTestMsg({ ok: true, text: res.message });
      showToast(res.message);
    } catch (err: any) {
      const msg = err?.message || '发送测试邮件失败';
      setSmtpTestMsg({ ok: false, text: msg });
      showToast(msg, 'err');
    } finally {
      setTestingSmtp(false);
    }
  };

  if (loading && !overview) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500">
        正在加载站长专属实时监测驾驶舱...
      </div>
    );
  }

  const health = monitor?.serverHealth;
  const profit = monitor?.profitStats;
  const daily: any[] = monitor?.dailySeries || [];
  const maxDailyCalls = Math.max(4, ...daily.map((d) => Math.max(d.aiCalls, d.submissions)));
  const memPct = Math.min(100, Math.round(((health?.rssMb || 0) / 512) * 100));

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 space-y-6">
      {/* Dark Obsidian Command Telemetry Banner */}
      <div className="obsidian-stage p-5 sm:p-6">
        <div className="obsidian-grid-bg pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-amber-400/15 blur-3xl animate-aurora-a" />

        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold text-white sm:text-xl">
                  站长专属后台监测与运营中心
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-teal-400/30 bg-teal-400/15 px-2.5 py-0.5 text-[11px] font-bold text-teal-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-teal-300" />
                  系统在线 · 0 Token 监测
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                实时追踪内存水位、数据库延迟、AI 成本毛利率、全站用户及卡密批处理（仅站长可见）。
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded border-white/30 text-teal-400"
              />
              30s 自动刷新
            </label>
            <button
              type="button"
              disabled={refreshing}
              onClick={() => loadAll(false)}
              className="btn-teal py-1.5 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? '刷新中...' : '刷新监测'}
            </button>
          </div>
        </div>

        {/* Live Telemetry Strip */}
        {health && (
          <div className="relative mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 sm:grid-cols-3 lg:grid-cols-6 text-xs">
            <div className="obsidian-card p-3">
              <div className="flex items-center gap-1 text-slate-400">
                <Activity className="h-3.5 w-3.5 text-teal-300" />
                运行时长
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-white">
                {formatUptime(health.uptimeSec)}
              </div>
            </div>

            <div className="obsidian-card p-3">
              <div className="flex items-center justify-between text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Cpu className="h-3.5 w-3.5 text-indigo-300" />
                  内存水位
                </span>
                <span className="font-mono text-[10px]">{memPct}%</span>
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-white">
                {health.rssMb} / 512 MB
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className={`h-full rounded-full ${memPct > 85 ? 'bg-rose-400' : 'bg-teal-300'}`}
                  style={{ width: `${memPct}%` }}
                />
              </div>
            </div>

            <div className="obsidian-card p-3">
              <div className="flex items-center gap-1 text-slate-400">
                <Database className="h-3.5 w-3.5 text-indigo-300" />
                DB 查询延迟
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-white">
                {health.dbLatencyMs} ms
              </div>
            </div>

            <div className="obsidian-card p-3">
              <div className="text-slate-400">AI 并发槽位</div>
              <div className="mt-1 font-mono text-sm font-bold text-white">
                {health.activeAiConcurrent} / {health.maxGlobalConcurrent}
              </div>
            </div>

            <div className="obsidian-card p-3">
              <div className="text-slate-400">官方 AI 状态</div>
              <div className={`mt-1 truncate font-bold ${health.aiConfigured ? 'text-teal-300' : 'text-rose-300'}`}>
                {health.aiConfigured ? `✓ ${health.aiModel}` : '未配置密钥'}
              </div>
            </div>

            <div className="obsidian-card p-3">
              <div className="text-slate-400">发信通道</div>
              <div className={`mt-1 truncate font-bold ${health.mailConfigured ? 'text-teal-300' : 'text-amber-300'}`}>
                {health.mailChannel}
              </div>
            </div>
          </div>
        )}

        {/* Sub-navigation Tabs */}
        <div className="relative mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4 text-xs font-semibold">
          {[
            { id: 'monitor', label: '实时监测与毛利', icon: Activity },
            { id: 'users', label: `用户精细管控 (${overview?.stats?.totalUsers || 0})`, icon: Users },
            { id: 'codes', label: '卡密中心与导出', icon: Ticket },
            { id: 'config', label: '全局配置与购码引导', icon: Settings2 }
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#5B4FE9] to-[#0D9488] text-white shadow-sm'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Real-time Monitor & Margin Analytics */}
      {tab === 'monitor' && overview && monitor && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <RevealOnScroll delayMs={0}>
              <div className="card-surface p-5">
                <div className="text-xs font-medium text-slate-500">累计用户 / 已激活</div>
                <div className="mt-1.5 text-2xl font-extrabold text-slate-900">
                  {overview.stats.totalUsers}{' '}
                  <span className="text-base font-bold text-[#0D9488]">
                    / {overview.stats.activatedUsers}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  累计提交作文 {overview.stats.totalSubmissions} 篇
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={60}>
              <div className="card-surface p-5">
                <div className="text-xs font-medium text-slate-500">官方积分总消费 vs 充值总额</div>
                <div className="mt-1.5 text-2xl font-extrabold text-[#5B4FE9]">
                  ¥{fenToYuan(profit.totalRevenueFen)}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  全站累计充值/发放 ¥{fenToYuan(overview.stats.totalRechargedFen)}
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={120}>
              <div className="card-surface p-5">
                <div className="text-xs font-medium text-slate-500">估算上游 Token 成本与毛利率</div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-[#0D9488]">{profit.grossMarginPct}%</span>
                  <span className="text-xs text-slate-500">
                    (约成本 ¥{fenToYuan(profit.estCostFen)})
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  输入 {profit.promptTokens.toLocaleString()} / 输出 {profit.completionTokens.toLocaleString()} tokens
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={180}>
              <div className="card-surface p-5">
                <div className="text-xs font-medium text-slate-500">SHA-256 缓存省钱率</div>
                <div className="mt-1.5 text-2xl font-extrabold text-slate-900">
                  {profit.cacheHitRatePct}%
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  共 {profit.totalCalls} 次调用 · 命中缓存 {profit.cacheHits} 次 · 报错 {profit.errorCalls} 次
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* 7-Day Activity Chart */}
          <div className="card-surface p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">近 7 日运营趋势（AI 调用 vs 作文提交）</h2>
                <p className="text-[11px] text-slate-500">纯数据库聚合生成，不消耗任何模型额度</p>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-medium">
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#5B4FE9]" /> AI 调用次数
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#0D9488]" /> 作文提交数
                </span>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-2 pt-2">
              {daily.map((d) => {
                const aiH = Math.round((d.aiCalls / maxDailyCalls) * 100);
                const subH = Math.round((d.submissions / maxDailyCalls) * 100);
                return (
                  <div key={d.date} className="flex flex-col items-center gap-1.5">
                    <div className="flex h-28 w-full items-end justify-center gap-1 rounded-lg bg-[#F6F4EF] px-1 pt-2">
                      <div
                        className="w-3 rounded-t bg-[#5B4FE9] transition-all duration-500"
                        style={{ height: `${Math.max(aiH, d.aiCalls > 0 ? 8 : 2)}%` }}
                        title={`AI 调用 ${d.aiCalls} 次`}
                      />
                      <div
                        className="w-3 rounded-t bg-[#0D9488] transition-all duration-500"
                        style={{ height: `${Math.max(subH, d.submissions > 0 ? 8 : 2)}%` }}
                        title={`作文提交 ${d.submissions} 篇`}
                      />
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">{d.date.slice(5)}</div>
                    <div className="text-[10px] text-slate-400">
                      {d.aiCalls}/{d.submissions}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live AI & OTP Audit Feeds */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="card-surface p-5 lg:col-span-8">
              <h2 className="mb-3 text-sm font-bold text-slate-900">实时 AI 调用审计流水（最新 40 条）</h2>
              {(monitor.recentAiLogs || []).length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                  暂无 AI 调用记录
                </div>
              ) : (
                <div className="max-h-80 overflow-x-auto overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-2.5 py-2">用户</th>
                        <th className="px-2.5 py-2">功能 / 模型</th>
                        <th className="px-2.5 py-2">耗时</th>
                        <th className="px-2.5 py-2">扣费</th>
                        <th className="px-2.5 py-2">状态</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {monitor.recentAiLogs.map((l: any) => (
                        <tr key={l.id} className="hover:bg-slate-50/70">
                          <td className="px-2.5 py-2">
                            <div className="max-w-[140px] truncate font-medium text-slate-800">{l.userEmail}</div>
                            <div className="text-[10px] text-slate-400">
                              {new Date(l.createdAt).toLocaleString()}
                            </div>
                          </td>
                          <td className="px-2.5 py-2">
                            <div className="font-semibold text-slate-800">{l.action}</div>
                            <div className="text-[10px] text-slate-500">
                              {l.model} · {l.cacheHit ? '缓存' : l.billingMode}
                            </div>
                          </td>
                          <td className="px-2.5 py-2 font-mono text-slate-600">{l.latencyMs}ms</td>
                          <td className="px-2.5 py-2 font-mono font-bold text-[#5B4FE9]">
                            ¥{fenToYuan(l.chargedFen)}
                          </td>
                          <td className="px-2.5 py-2">
                            {l.status === 'ok' ? (
                              <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#0D9488]">
                                成功
                              </span>
                            ) : (
                              <span
                                title={l.errorMsg}
                                className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600"
                              >
                                失败
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card-surface p-5 lg:col-span-4">
              <h2 className="mb-3 text-sm font-bold text-slate-900">验证码发送监控（最新 25 条）</h2>
              {(monitor.recentOtpLogs || []).length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                  暂无验证码发送记录
                </div>
              ) : (
                <div className="max-h-80 space-y-2 overflow-y-auto text-xs">
                  {monitor.recentOtpLogs.map((o: any) => (
                    <div key={o.id} className="rounded-lg border border-slate-100 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold text-slate-800">{o.email}</span>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            o.consumed ? 'bg-teal-50 text-[#0D9488]' : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {o.consumed ? '已验证' : '待验证'}
                        </span>
                      </div>
                      <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                        <span>{o.purpose === 'register' ? '注册' : '重置密码'}</span>
                        <span>{new Date(o.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: User Management */}
      {tab === 'users' && overview && (
        <div className="card-surface p-5 space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="搜索用户邮箱或昵称..."
                  className="w-56 rounded-lg border border-slate-300 py-1.5 pl-8 pr-3 text-xs"
                />
              </div>
              {(['all', 'activated', 'pending', 'disabled'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setUserFilter(f)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                    userFilter === f ? 'bg-[#1E3A5F] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {f === 'all' ? '全部' : f === 'activated' ? '已激活' : f === 'pending' ? '未激活' : '已冻结'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">自定义调整金额(元)：</span>
              <input
                type="number"
                step="1"
                value={customDeltaYuan}
                onChange={(e) => setCustomDeltaYuan(e.target.value)}
                className="w-20 rounded-lg border border-slate-300 px-2.5 py-1 font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredUsers.map((u: any) => (
              <div
                key={u.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 text-xs transition hover:border-slate-300 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{u.email}</span>
                    {u.role === 'admin' && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        站长管理员
                      </span>
                    )}
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        u.isDisabled
                          ? 'bg-rose-100 text-rose-700'
                          : u.isActivated
                          ? 'bg-teal-100 text-teal-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {u.isDisabled ? '已冻结' : u.isActivated ? '已激活' : '未激活'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500">
                    <span>余额：<strong className="text-[#5B4FE9]">{fenToYuan(u.creditsFen)} 积分</strong></span>
                    <span>模式：{u.aiBillingMode === 'byok' ? '自带Key' : '官方接口'}</span>
                    <span>已通关：{u.completedLevelsCount || 0} / 53</span>
                    <span>提交：{u.submissionsCount || 0} 篇 · AI：{u.aiCallsCount || 0} 次</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {!u.isActivated && (
                    <button
                      type="button"
                      onClick={() => handleUserAction(u.id, { setActivated: true, note: '站长手动激活' })}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0D9488] px-2.5 py-1.5 font-semibold text-white hover:bg-[#0F766E]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      激活
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      handleUserAction(u.id, {
                        deltaCreditsFen: Math.round(Number(customDeltaYuan || 5) * 100),
                        note: '站长调整积分'
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#5B4FE9] px-2.5 py-1.5 font-semibold text-white hover:brightness-110"
                  >
                    <Coins className="h-3.5 w-3.5" />
                    +{customDeltaYuan || 5} 积分
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUserAction(u.id, { deltaCreditsFen: -500, note: '站长扣减积分' })}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    -5 积分
                  </button>
                  {u.role !== 'admin' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleUserAction(u.id, {
                          setDisabled: !u.isDisabled,
                          note: u.isDisabled ? '解冻账号' : '冻结账号'
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold ${
                        u.isDisabled
                          ? 'border-teal-300 text-[#0D9488] hover:bg-teal-50'
                          : 'border-rose-300 text-rose-600 hover:bg-rose-50'
                      }`}
                    >
                      <Ban className="h-3.5 w-3.5" />
                      {u.isDisabled ? '解冻' : '冻结'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Redeem Codes & Export */}
      {tab === 'codes' && overview && (
        <div className="card-surface p-5 space-y-5">
          <form
            onSubmit={handleGenerateCodes}
            className="grid gap-3 rounded-xl border border-slate-200 bg-[#F6F4EF] p-4 sm:grid-cols-4"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">码类型</label>
              <select
                value={codeKind}
                onChange={(e) => setCodeKind(e.target.value as 'activation' | 'topup')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="activation">VIP 激活码 (¥9.9)</option>
                <option value="topup">PAY 积分充值码</option>
              </select>
            </div>
            {codeKind === 'topup' ? (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">面额（元 / 积分）</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={topupYuan}
                  onChange={(e) => setTopupYuan(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">对应售价</label>
                <input
                  disabled
                  value="¥9.90（永久激活）"
                  className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500"
                />
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">生成数量</label>
              <input
                type="number"
                min="1"
                max="50"
                value={codeCount}
                onChange={(e) => setCodeCount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end">
              <button type="submit" className="btn-navy w-full">
                批量生成兑换码
              </button>
            </div>
            <div className="sm:col-span-4">
              <input
                value={codeNote}
                onChange={(e) => setCodeNote(e.target.value)}
                placeholder="批次备注（可选，例如：小红书引流 / 微信群首月测试）"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
              />
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5 text-xs font-semibold">
              {(['all', 'unused', 'used'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setCodeFilter(f)}
                  className={`rounded-lg px-3 py-1.5 ${
                    codeFilter === f ? 'bg-[#1E3A5F] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {f === 'all' ? '全部卡密' : f === 'unused' ? '未使用' : '已核销'}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={copyAllUnusedCodes} className="btn-teal py-1.5 text-xs">
                <Copy className="h-3.5 w-3.5" />
                一键复制全部未使用码
              </button>
              <button
                type="button"
                onClick={exportCodesCsv}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                导出 CSV
              </button>
            </div>
          </div>

          <div className="max-h-96 space-y-2 overflow-y-auto">
            {filteredCodes.map((c: any) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`rounded px-2 py-0.5 font-semibold ${
                      c.kind === 'activation' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                    }`}
                  >
                    {c.kind === 'activation' ? 'VIP 激活' : `PAY +${fenToYuan(c.amountFen)}`}
                  </span>
                  <code className="font-mono text-sm font-bold text-slate-900">{c.code}</code>
                  {c.note && <span className="text-slate-400">({c.note})</span>}
                </div>
                <div className="flex items-center gap-2">
                  {c.usedAt ? (
                    <span className="text-slate-400">已被 {c.usedByEmail} 使用</span>
                  ) : (
                    <>
                      <span className="font-medium text-[#0D9488]">未使用</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(c.code);
                          showToast(`已复制：${c.code}`);
                        }}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] hover:bg-slate-100"
                      >
                        <Copy className="h-3 w-3" />
                        复制
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCode(c.id)}
                        className="inline-flex items-center gap-1 rounded border border-rose-200 px-2 py-1 text-[11px] text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        作废
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Config & Purchase Guide */}
      {tab === 'config' && (
        <form onSubmit={handleSaveConfig} className="card-surface p-6 space-y-5 text-xs">
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">1. 官方付费 AI 接口设置</h3>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#5B4FE9] hover:bg-indigo-100"
              >
                <ExternalLink className="h-3 w-3" />
                获取 Google Gemini API Key
              </a>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">模型供应商</label>
                <select
                  value={cfgForm.siteAiProvider || 'gemini'}
                  onChange={(e) => setCfgForm({ ...cfgForm, siteAiProvider: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="deepseek">DeepSeek</option>
                  <option value="siliconflow">SiliconFlow</option>
                  <option value="openai">OpenAI</option>
                  <option value="ollama">Ollama</option>
                  <option value="custom">Custom OpenAI</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">默认模型</label>
                <input
                  value={cfgForm.siteAiModel || ''}
                  onChange={(e) => setCfgForm({ ...cfgForm, siteAiModel: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Base URL（可选）</label>
                <input
                  value={cfgForm.siteAiBaseUrl || ''}
                  onChange={(e) => setCfgForm({ ...cfgForm, siteAiBaseUrl: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                官方 API Key（{cfgForm.hasSiteAiKey ? `已配置 ${cfgForm.siteAiKeyMasked}` : '未配置'}）
              </label>
              <input
                type="password"
                value={cfgForm.siteAiApiKey || ''}
                onChange={(e) => setCfgForm({ ...cfgForm, siteAiApiKey: e.target.value })}
                placeholder="留空则保留现有密钥"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-slate-500">默认推荐 gemini-3.5-flash-lite，修改后先保存再测试。</span>
              <button
                type="button"
                disabled={testingAi}
                onClick={handleTestAi}
                className="inline-flex items-center gap-1 rounded-lg border border-[#5B4FE9] bg-indigo-50 px-3 py-1.5 font-semibold text-[#5B4FE9] hover:bg-indigo-100 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {testingAi ? '测试中...' : '测试 AI 接口连通性'}
              </button>
            </div>
            {aiTestMsg && (
              <div className={`rounded-lg px-3 py-2 text-[11px] font-medium ${aiTestMsg.ok ? 'bg-teal-50 text-teal-800' : 'bg-rose-50 text-rose-700'}`}>
                {aiTestMsg.text}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">2. 真实邮箱验证码发信配置</h3>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCfgForm({ ...cfgForm, smtpHost: 'brevo-api', smtpPort: 443, smtpSecure: true })}
                  className="rounded-md border border-teal-300 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-[#0D9488]"
                >
                  Brevo HTTPS 预设
                </button>
                <button
                  type="button"
                  onClick={() => setCfgForm({ ...cfgForm, smtpHost: 'smtp.qq.com', smtpPort: 465, smtpSecure: true })}
                  className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                >
                  QQ 邮箱预设
                </button>
                <button
                  type="button"
                  onClick={() => setCfgForm({ ...cfgForm, smtpHost: 'smtp.163.com', smtpPort: 465, smtpSecure: true })}
                  className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                >
                  163 邮箱预设
                </button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">发信 Host / HTTPS URL</label>
                <input
                  value={cfgForm.smtpHost || ''}
                  onChange={(e) => setCfgForm({ ...cfgForm, smtpHost: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">端口</label>
                <input
                  type="number"
                  value={cfgForm.smtpPort || 465}
                  onChange={(e) => setCfgForm({ ...cfgForm, smtpPort: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">发件人邮箱</label>
                <input
                  value={cfgForm.smtpUser || ''}
                  onChange={(e) => setCfgForm({ ...cfgForm, smtpUser: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  授权码 / Secret（{cfgForm.hasSmtpPass ? '已保存' : '未配置'}）
                </label>
                <input
                  type="password"
                  value={cfgForm.smtpPass || ''}
                  onChange={(e) => setCfgForm({ ...cfgForm, smtpPass: e.target.value })}
                  placeholder="留空则保持不变"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">发件显示名称</label>
                <input
                  value={cfgForm.smtpFrom || ''}
                  onChange={(e) => setCfgForm({ ...cfgForm, smtpFrom: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-slate-500">当前在线配置为 Google Apps Script 443 通道（Render 免费版直发）。</span>
              <button
                type="button"
                disabled={testingSmtp}
                onClick={handleTestSmtp}
                className="inline-flex items-center gap-1 rounded-lg border border-[#0D9488] bg-teal-50 px-3 py-1.5 font-semibold text-[#0D9488] hover:bg-teal-100 disabled:opacity-50"
              >
                <Mail className="h-3.5 w-3.5" />
                {testingSmtp ? '发送测试信中...' : '发送测试邮件'}
              </button>
            </div>
            {smtpTestMsg && (
              <div className={`rounded-lg px-3 py-2 text-[11px] font-medium ${smtpTestMsg.ok ? 'bg-teal-50 text-teal-800' : 'bg-rose-50 text-rose-700'}`}>
                {smtpTestMsg.text}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">3. 积分定价（分）与购码联系方式引导</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">批改+入库 (分)</label>
                <input
                  type="number"
                  value={cfgForm.priceGradeFen ?? 50}
                  onChange={(e) => setCfgForm({ ...cfgForm, priceGradeFen: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">批改+定制范文 (分)</label>
                <input
                  type="number"
                  value={cfgForm.priceGradeModelFen ?? 80}
                  onChange={(e) => setCfgForm({ ...cfgForm, priceGradeModelFen: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">破题 / 错题清单 (分)</label>
                <input
                  type="number"
                  value={cfgForm.priceBrainstormFen ?? 30}
                  onChange={(e) =>
                    setCfgForm({
                      ...cfgForm,
                      priceBrainstormFen: Number(e.target.value),
                      priceMistakeFen: Number(e.target.value)
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">冷却时间 (秒)</label>
                <input
                  type="number"
                  value={cfgForm.cooldownSeconds ?? 8}
                  onChange={(e) => setCfgForm({ ...cfgForm, cooldownSeconds: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">官方模式日上限</label>
                <input
                  type="number"
                  value={cfgForm.dailySiteLimit ?? 30}
                  onChange={(e) => setCfgForm({ ...cfgForm, dailySiteLimit: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">全局最大并发槽位</label>
                <input
                  type="number"
                  value={cfgForm.maxGlobalConcurrent ?? 6}
                  onChange={(e) => setCfgForm({ ...cfgForm, maxGlobalConcurrent: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                激活页与充值页购码引导文案（实时显示给未激活或充值的用户）
              </label>
              <textarea
                rows={2}
                value={cfgForm.purchaseGuideText ?? ''}
                onChange={(e) => setCfgForm({ ...cfgForm, purchaseGuideText: e.target.value })}
                placeholder="例如：请添加站长微信 xxxxx 备注“雅思激活”购买 ¥9.9 永久激活码或积分充值码。"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-navy">
              保存全部站长配置
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
