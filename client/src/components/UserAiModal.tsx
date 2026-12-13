import React, { useEffect, useState } from 'react';
import { X, KeyRound, Coins, Sparkles, CheckCircle2, ReceiptText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, fenToYuan } from '../lib/api';
import type { AiSettingsInfo } from '../types';

export function UserAiModal() {
  const { aiModalOpen, setAiModalOpen, sitePublic, showToast, refreshMe, updateCreditsLocal } = useAuth();
  const [tab, setTab] = useState<'config' | 'logs'>('config');
  const [settings, setSettings] = useState<AiSettingsInfo | null>(null);
  const [mode, setMode] = useState<'byok' | 'site_paid'>('site_paid');
  const [provider, setProvider] = useState('gemini');
  const [model, setModel] = useState('gemini-3.5-flash-lite');
  const [baseUrl, setBaseUrl] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [redeemCode, setRedeemCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [usageLogs, setUsageLogs] = useState<any[]>([]);
  const [ledgers, setLedgers] = useState<any[]>([]);

  const loadAll = async () => {
    try {
      const [s, u, b] = await Promise.all([
        apiFetch<AiSettingsInfo>('/api/ai/settings'),
        apiFetch<{ logs: any[] }>('/api/ai/usage'),
        apiFetch<{ ledgers: any[] }>('/api/billing/summary')
      ]);
      setSettings(s);
      setMode(s.aiBillingMode);
      setProvider(s.byokProvider);
      setModel(s.byokModel);
      setBaseUrl(s.byokBaseUrl);
      setUsageLogs(u.logs || []);
      setLedgers(b.ledgers || []);
    } catch (err: any) {
      showToast(err?.message || '加载 AI 设置失败', 'err');
    }
  };

  useEffect(() => {
    if (aiModalOpen) {
      setApiKeyInput('');
      loadAll();
    }
  }, [aiModalOpen]);

  if (!aiModalOpen) return null;

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/ai/settings', {
        method: 'PUT',
        body: JSON.stringify({
          aiBillingMode: mode,
          byokProvider: provider,
          byokModel: model,
          byokBaseUrl: baseUrl,
          ...(apiKeyInput.trim() ? { byokApiKey: apiKeyInput.trim() } : {})
        })
      });
      await refreshMe();
      await loadAll();
      setApiKeyInput('');
      showToast('AI 接入模式与密钥设置已保存');
    } catch (err: any) {
      showToast(err?.message || '保存失败', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redeemCode.trim()) return;
    setRedeeming(true);
    try {
      const res = await apiFetch<{ creditsFen: number; message: string }>('/api/billing/redeem', {
        method: 'POST',
        body: JSON.stringify({ code: redeemCode.trim() })
      });
      updateCreditsLocal(res.creditsFen);
      setRedeemCode('');
      await loadAll();
      showToast(res.message);
    } catch (err: any) {
      showToast(err?.message || '兑换失败', 'err');
    } finally {
      setRedeeming(false);
    }
  };

  const prices = settings?.prices;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-md">
      <div className="animate-modal-enter max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/80 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.35)]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200/80 bg-white/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-[#5B4FE9] to-[#7C3AED] text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">AI 接入模式与积分钱包</h2>
              <p className="text-xs text-slate-500">1 积分 = ¥1.00 人民币 · 闲置状态下 0 Token 消耗</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAiModalOpen(false)}
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-2 border-b border-slate-100 bg-slate-50/70 px-6 pt-3">
          <button
            type="button"
            onClick={() => setTab('config')}
            className={`border-b-2 pb-2.5 text-sm font-semibold transition ${
              tab === 'config'
                ? 'border-[#5B4FE9] text-[#5B4FE9]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            接入选项与充值
          </button>
          <button
            type="button"
            onClick={() => setTab('logs')}
            className={`flex items-center gap-1 border-b-2 pb-2.5 text-sm font-semibold transition ${
              tab === 'logs'
                ? 'border-[#5B4FE9] text-[#5B4FE9]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ReceiptText className="h-4 w-4" />
            账单与调用明细
          </button>
        </div>

        <div className="p-6">
          {tab === 'config' ? (
            <div className="space-y-6">
              {/* Option Cards */}
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMode('byok')}
                  className={`rounded-xl border-2 p-4 text-left transition ${
                    mode === 'byok'
                      ? 'border-[#5B4FE9] bg-[#5B4FE9]/5'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <KeyRound className="h-4 w-4 text-[#5B4FE9]" />
                      选项 1：自带 AI Key
                    </span>
                    {mode === 'byok' && <CheckCircle2 className="h-4 w-4 text-[#5B4FE9]" />}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    填写您的 Gemini / DeepSeek / OpenAI / 本地 Ollama Key，服务端 AES-256 加密托管。
                    <strong className="text-[#0D9488]"> 0 站内积分消耗。</strong>
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('site_paid')}
                  className={`rounded-xl border-2 p-4 text-left transition ${
                    mode === 'site_paid'
                      ? 'border-[#5B4FE9] bg-[#5B4FE9]/5'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <Coins className="h-4 w-4 text-[#5B4FE9]" />
                      选项 2：网站官方付费接口
                    </span>
                    {mode === 'site_paid' && <CheckCircle2 className="h-4 w-4 text-[#5B4FE9]" />}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    无需自备 Key，按次使用 1:1 积分（¥1 = 1 积分）。当前余额：
                    <strong className="text-[#5B4FE9]">
                      {' '}
                      {fenToYuan(settings?.creditsFen || 0)} 积分
                    </strong>
                  </p>
                </button>
              </div>

              {mode === 'byok' ? (
                <form onSubmit={handleSaveSettings} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">模型供应商</label>
                      <select
                        value={provider}
                        onChange={(e) => {
                          const v = e.target.value;
                          setProvider(v);
                          if (v === 'gemini') setModel('gemini-3.5-flash-lite');
                          else if (v === 'deepseek') setModel('deepseek-chat');
                          else if (v === 'openai') setModel('gpt-4o-mini');
                          else if (v === 'siliconflow') setModel('Qwen/Qwen2.5-72B-Instruct');
                          else if (v === 'ollama') setModel('qwen2.5:7b');
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        <option value="gemini">Google Gemini</option>
                        <option value="deepseek">DeepSeek (国内直连推荐)</option>
                        <option value="siliconflow">硅基流动 SiliconFlow</option>
                        <option value="openai">OpenAI</option>
                        <option value="ollama">本地 Ollama (免 Key)</option>
                        <option value="custom">自定义 OpenAI 兼容端点</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">模型名称</label>
                      <input
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        placeholder="如 deepseek-chat / gemini-3.5-flash-lite"
                        required
                      />
                    </div>
                  </div>

                  {(provider === 'custom' || provider === 'ollama') && (
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Base URL
                      </label>
                      <input
                        value={baseUrl}
                        onChange={(e) => setBaseUrl(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        placeholder={provider === 'ollama' ? 'http://127.0.0.1:11434' : 'https://api.example.com/v1'}
                      />
                    </div>
                  )}

                  {provider !== 'ollama' && (
                    <div>
                      <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span>API Key（数据库 AES-256 加密存储）</span>
                        {settings?.hasByokKey && (
                          <span className="font-normal text-[#0D9488]">
                            已保存：{settings.byokKeyMasked}（留空则保持不变）
                          </span>
                        )}
                      </label>
                      <input
                        type="password"
                        value={apiKeyInput}
                        onChange={(e) => setApiKeyInput(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                        placeholder={settings?.hasByokKey ? '已加密保存，如需更换请粘贴新 Key' : '输入您的 API Key...'}
                      />
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button type="submit" disabled={saving} className="btn-ai">
                      {saving ? '保存中...' : '保存并启用自带 Key 模式'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  {/* Switch mode confirm if user was in byok */}
                  {settings?.aiBillingMode !== 'site_paid' && (
                    <form onSubmit={handleSaveSettings} className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
                      <span className="text-xs font-medium text-indigo-900">
                        您当前保存的是「自带 Key 模式」，点击右侧立即切回官方积分接口：
                      </span>
                      <button type="submit" disabled={saving} className="btn-ai py-1.5 text-xs">
                        切回官方付费接口
                      </button>
                    </form>
                  )}

                  {/* Price Table */}
                  <div className="rounded-xl border border-slate-200 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">透明按次计费表（1 积分 = ¥1.00）</span>
                      <span className="text-[11px] text-[#0D9488]">重复提交命中缓存 0 积分</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                      <div className="rounded-lg bg-[#F6F4EF] p-2">
                        <div className="text-slate-500">AI 批改+入库</div>
                        <div className="font-bold text-slate-900">{fenToYuan(prices?.gradeFen ?? 50)} 积分</div>
                      </div>
                      <div className="rounded-lg bg-[#F6F4EF] p-2">
                        <div className="text-slate-500">批改+定制范文</div>
                        <div className="font-bold text-slate-900">{fenToYuan(prices?.gradeModelFen ?? 80)} 积分</div>
                      </div>
                      <div className="rounded-lg bg-[#F6F4EF] p-2">
                        <div className="text-slate-500">重写/定制范文</div>
                        <div className="font-bold text-slate-900">{fenToYuan(prices?.modelFen ?? 50)} 积分</div>
                      </div>
                      <div className="rounded-lg bg-[#F6F4EF] p-2">
                        <div className="text-slate-500">AI 破题思路链</div>
                        <div className="font-bold text-slate-900">{fenToYuan(prices?.brainstormFen ?? 30)} 积分</div>
                      </div>
                      <div className="rounded-lg bg-[#F6F4EF] p-2">
                        <div className="text-slate-500">错题抢分清单</div>
                        <div className="font-bold text-slate-900">{fenToYuan(prices?.mistakeFen ?? 30)} 积分</div>
                      </div>
                      <div className="rounded-lg bg-[#F6F4EF] p-2">
                        <div className="text-slate-500">搭配语境造句</div>
                        <div className="font-bold text-slate-900">{fenToYuan(prices?.collocFen ?? 20)} 积分</div>
                      </div>
                    </div>
                  </div>

                  {/* Redeem Topup Code */}
                  <form onSubmit={handleRedeem} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <label className="mb-1.5 block text-xs font-bold text-slate-800">
                      兑换积分充值码（格式如 PAY-XXXX-XXXX）
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={redeemCode}
                        onChange={(e) => setRedeemCode(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm uppercase font-mono"
                        placeholder="输入充值兑换码..."
                      />
                      <button type="submit" disabled={redeeming || !redeemCode.trim()} className="btn-ai">
                        {redeeming ? '核销中...' : '立即充值'}
                      </button>
                    </div>
                    {sitePublic?.purchaseGuideText && (
                      <p className="mt-2.5 rounded-lg bg-white px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                        <strong className="text-slate-800">购码说明：</strong>
                        {sitePublic.purchaseGuideText}
                      </p>
                    )}
                  </form>
                </div>
              )}

              <div className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                防刷保护：今日已调用 {settings?.dailyAiCount || 0} 次（官方限额 {settings?.limits.dailySiteLimit || 30} 次/日，冷却 {settings?.limits.cooldownSeconds || 8} 秒）；提交批改限 30–1200 词。
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">最近资金流水</h3>
                {ledgers.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                    暂无充值或扣费记录
                  </p>
                ) : (
                  <div className="max-h-48 space-y-1.5 overflow-y-auto">
                    {ledgers.map((l) => (
                      <div key={l.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs">
                        <div>
                          <div className="font-medium text-slate-800">{l.description}</div>
                          <div className="text-[11px] text-slate-400">{new Date(l.createdAt).toLocaleString()}</div>
                        </div>
                        <div className="text-right font-mono">
                          <div className={l.amountFen >= 0 ? 'font-bold text-[#0D9488]' : 'font-bold text-rose-600'}>
                            {l.amountFen >= 0 ? '+' : ''}
                            {fenToYuan(l.amountFen)}
                          </div>
                          <div className="text-[11px] text-slate-400">余 {fenToYuan(l.balanceAfterFen)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">最近 AI 调用记录</h3>
                {usageLogs.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                    暂无 AI 调用记录（闲置状态下始终为 0 Token）
                  </p>
                ) : (
                  <div className="max-h-48 space-y-1.5 overflow-y-auto">
                    {usageLogs.map((u) => (
                      <div key={u.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs">
                        <div>
                          <div className="font-medium text-slate-800">
                            {u.action} · <span className="text-slate-500">{u.model}</span>
                            {u.cacheHit && (
                              <span className="ml-1.5 rounded bg-[#0D9488]/10 px-1.5 py-0.5 text-[10px] text-[#0D9488]">
                                缓存命中 0费
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">{new Date(u.createdAt).toLocaleString()}</div>
                        </div>
                        <div className="text-right font-mono text-xs">
                          <span className="font-semibold text-slate-700">-{fenToYuan(u.chargedFen)} 积分</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
