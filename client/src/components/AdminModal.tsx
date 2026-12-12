import React, { useEffect, useState } from 'react';
import { X, Shield, Ticket, Settings2, Users, Copy, Gift, Sparkles, Mail, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, fenToYuan } from '../lib/api';

export function AdminModal() {
  const { adminModalOpen, setAdminModalOpen, showToast, user, refreshMe } = useAuth();
  const [tab, setTab] = useState<'overview' | 'codes' | 'config'>('overview');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Code generation
  const [codeKind, setCodeKind] = useState<'activation' | 'topup'>('activation');
  const [codeCount, setCodeCount] = useState(5);
  const [topupYuan, setTopupYuan] = useState('10');
  const [codeNote, setCodeNote] = useState('');

  // Config form
  const [cfgForm, setCfgForm] = useState<any>({});
  const [testingAi, setTestingAi] = useState(false);
  const [aiTestMsg, setAiTestMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [smtpTestMsg, setSmtpTestMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/admin/overview');
      setData(res);
      setCfgForm({
        ...res.config,
        siteAiApiKey: '',
        smtpPass: ''
      });
    } catch (err: any) {
      showToast(err?.message || '加载管理数据失败', 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminModalOpen && user?.role === 'admin') {
      loadOverview();
    }
  }, [adminModalOpen, user?.role]);

  if (!adminModalOpen || user?.role !== 'admin') return null;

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
      showToast(`已生成 ${codeCount} 个${codeKind === 'activation' ? '激活码 (VIP)' : '充值码 (PAY)'}`);
      await loadOverview();
    } catch (err: any) {
      showToast(err?.message || '生成失败', 'err');
    }
  };

  const handleGrant = async (targetUserId: string, addFen: number, setActivated?: boolean) => {
    try {
      await apiFetch(`/api/admin/users/${targetUserId}/grant`, {
        method: 'POST',
        body: JSON.stringify({
          addCreditsFen: addFen,
          ...(setActivated !== undefined ? { setActivated } : {}),
          note: '站长后台发放'
        })
      });
      showToast('操作成功');
      await loadOverview();
      await refreshMe();
    } catch (err: any) {
      showToast(err?.message || '操作失败', 'err');
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/config', {
        method: 'PUT',
        body: JSON.stringify({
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
      showToast('站长全局配置已更新');
      await loadOverview();
      await refreshMe();
    } catch (err: any) {
      showToast(err?.message || '保存配置失败', 'err');
    }
  };

  const copyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    showToast(`已复制兑换码：${code}`);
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
      const res = await apiFetch<{ message: string }>('/api/admin/test-smtp', {
        method: 'POST',
        body: JSON.stringify({ toEmail: user?.email })
      });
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">站长后台中心 · 运营与风控控制台</h2>
              <p className="text-xs text-slate-500">发码核销（VIP / PAY）、官方 AI 密钥、真实 SMTP 邮箱与 1:1 定价</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAdminModalOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-4 border-b border-slate-100 bg-slate-50/70 px-6 pt-3">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className={`flex items-center gap-1.5 border-b-2 pb-2.5 text-sm font-semibold ${
              tab === 'overview' ? 'border-[#1E3A5F] text-[#1E3A5F]' : 'border-transparent text-slate-500'
            }`}
          >
            <Users className="h-4 w-4" />
            数据总览与用户
          </button>
          <button
            type="button"
            onClick={() => setTab('codes')}
            className={`flex items-center gap-1.5 border-b-2 pb-2.5 text-sm font-semibold ${
              tab === 'codes' ? 'border-[#1E3A5F] text-[#1E3A5F]' : 'border-transparent text-slate-500'
            }`}
          >
            <Ticket className="h-4 w-4" />
            激活码与充值码
          </button>
          <button
            type="button"
            onClick={() => setTab('config')}
            className={`flex items-center gap-1.5 border-b-2 pb-2.5 text-sm font-semibold ${
              tab === 'config' ? 'border-[#1E3A5F] text-[#1E3A5F]' : 'border-transparent text-slate-500'
            }`}
          >
            <Settings2 className="h-4 w-4" />
            官方 AI / SMTP / 定价
          </button>
        </div>

        <div className="p-6">
          {loading && !data ? (
            <div className="py-10 text-center text-sm text-slate-400">加载后台数据中...</div>
          ) : tab === 'overview' && data ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-[#F6F4EF] p-3">
                  <div className="text-xs text-slate-500">注册 / 已激活用户</div>
                  <div className="mt-1 text-lg font-bold text-slate-900">
                    {data.stats.totalUsers} / {data.stats.activatedUsers}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F6F4EF] p-3">
                  <div className="text-xs text-slate-500">累计作文提交</div>
                  <div className="mt-1 text-lg font-bold text-slate-900">{data.stats.totalSubmissions}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F6F4EF] p-3">
                  <div className="text-xs text-slate-500">累计 AI 消耗积分</div>
                  <div className="mt-1 text-lg font-bold text-[#5B4FE9]">
                    ¥{fenToYuan(data.stats.totalSpentFen)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F6F4EF] p-3">
                  <div className="text-xs text-slate-500">累计充值 / 赠额</div>
                  <div className="mt-1 text-lg font-bold text-[#0D9488]">
                    ¥{fenToYuan(data.stats.totalRechargedFen)}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">注册用户管理</h3>
                <div className="space-y-2">
                  {(data.users || []).map((u: any) => (
                    <div
                      key={u.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2 font-semibold text-slate-900">
                          <span>{u.email}</span>
                          {u.role === 'admin' && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">站长</span>
                          )}
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] ${
                              u.isActivated ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {u.isActivated ? '已激活' : '未激活'}
                          </span>
                        </div>
                        <div className="mt-0.5 text-slate-500">
                          余额：{fenToYuan(u.creditsFen)} 积分 · 模式：{u.aiBillingMode === 'byok' ? '自带Key' : '官方接口'}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {!u.isActivated && (
                          <button
                            type="button"
                            onClick={() => handleGrant(u.id, 0, true)}
                            className="rounded-lg bg-[#0D9488] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0F766E]"
                          >
                            手动激活
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleGrant(u.id, 500)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#5B4FE9] px-2.5 py-1 text-[11px] font-semibold text-white hover:brightness-110"
                        >
                          <Gift className="h-3 w-3" />
                          +5 积分
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : tab === 'codes' && data ? (
            <div className="space-y-6">
              <form
                onSubmit={handleGenerateCodes}
                className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4"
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
                    placeholder="备注（可选，例如：小红书首批测试 / 微信收款核销）"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              </form>

              <div className="max-h-72 space-y-2 overflow-y-auto">
                {(data.codes || []).map((c: any) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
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
                          <span className="text-[#0D9488] font-medium">未使用</span>
                          <button
                            type="button"
                            onClick={() => copyCode(c.code)}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] hover:bg-slate-100"
                          >
                            <Copy className="h-3 w-3" />
                            复制
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveConfig} className="space-y-5 text-xs">
              <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">1. 官方付费 AI 接口设置（供选项 2 用户扣费调用）</h3>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#5B4FE9] hover:bg-indigo-100"
                  >
                    <ExternalLink className="h-3 w-3" />
                    免费获取 Google Gemini API Key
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
                  <span className="text-[11px] text-slate-500">
                    修改 Key 后请先点击底部「保存站长配置」，再点击右侧测试（默认推荐 gemini-3.5-flash-lite）。
                  </span>
                  <button
                    type="button"
                    disabled={testingAi}
                    onClick={handleTestAi}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#5B4FE9] bg-indigo-50 px-3 py-1.5 font-semibold text-[#5B4FE9] hover:bg-indigo-100 disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {testingAi ? '测试连通中...' : '测试 AI 接口连通性'}
                  </button>
                </div>
                {aiTestMsg && (
                  <div
                    className={`rounded-lg px-3 py-2 text-[11px] font-medium ${
                      aiTestMsg.ok ? 'bg-teal-50 text-teal-800' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {aiTestMsg.text}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">2. 真实邮箱验证码配置（SMTP / Render免费版 HTTPS API）</h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setCfgForm({
                          ...cfgForm,
                          smtpHost: 'brevo-api',
                          smtpPort: 443,
                          smtpSecure: true
                        })
                      }
                      className="rounded-md border border-teal-300 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-[#0D9488] hover:bg-teal-100"
                    >
                      Brevo HTTPS 预设（Render免费版推荐）
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCfgForm({
                          ...cfgForm,
                          smtpHost: 'smtp.qq.com',
                          smtpPort: 465,
                          smtpSecure: true
                        })
                      }
                      className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      QQ 邮箱预设
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCfgForm({
                          ...cfgForm,
                          smtpHost: 'smtp.163.com',
                          smtpPort: 465,
                          smtpSecure: true
                        })
                      }
                      className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      163 邮箱预设
                    </button>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-700">SMTP Host</label>
                    <input
                      value={cfgForm.smtpHost || ''}
                      onChange={(e) => setCfgForm({ ...cfgForm, smtpHost: e.target.value })}
                      placeholder="如 smtp.qq.com"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-700">端口（SSL 常用 465）</label>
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
                      placeholder="123456@qq.com"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-700">
                      SMTP 授权码（{cfgForm.hasSmtpPass ? '已保存' : '未配置'}）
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
                      placeholder="剑雅写作工作室 <123456@qq.com>"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-slate-500">
                    Render 免费版封禁了 465 端口，线上请选「Brevo HTTPS 预设」并在此填 Brevo API Key（免费 300 封/天、免买域名）；本地/付费服可直接填 QQ/163 的 16 位授权码。
                  </span>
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
                  <div
                    className={`rounded-lg px-3 py-2 text-[11px] font-medium ${
                      smtpTestMsg.ok ? 'bg-teal-50 text-teal-800' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {smtpTestMsg.text}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">3. 积分定价（单位：分，100分 = 1积分 = ¥1）与并发风控</h3>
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
                    <label className="mb-1 block font-semibold text-slate-700">破题 / 错题归纳 (分)</label>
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
              </div>

              <div className="flex justify-end">
                <button type="submit" className="btn-navy">
                  保存站长配置
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
