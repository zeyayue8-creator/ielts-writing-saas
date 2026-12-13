import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, CheckCircle2, Sparkles, Ticket, Crown, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, fenToYuan } from '../lib/api';
import { SpotlightCard } from '../components/Motion';

export function ActivatePage() {
  const { user, sitePublic, refreshMe, showToast } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.isActivated) {
      navigate('/task2', { replace: true });
    }
  }, [user, navigate]);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/auth/activate', {
        method: 'POST',
        body: JSON.stringify({ code: code.trim() })
      });
      await refreshMe();
      showToast(res.message);
      navigate('/task2', { replace: true });
    } catch (err: any) {
      showToast(err?.message || '激活失败', 'err');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-14">
      <div className="grid items-center gap-6 lg:grid-cols-12">
        {/* Left: 3D Metallic Obsidian VIP Founding Pass */}
        <div className="lg:col-span-5">
          <SpotlightCard
            tilt
            surface="dark"
            glowColor="rgba(245, 158, 11, 0.22)"
            className="metallic-pass rounded-[26px] border border-amber-300/25 p-6 text-white sm:p-7"
          >
            <div className="obsidian-grid-bg pointer-events-none absolute inset-0 opacity-45" />
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-amber-400/20 blur-3xl animate-aurora-a" />
            <div className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-indigo-500/20 blur-3xl animate-aurora-b" />

            <div className="relative space-y-6">
              <div className="flex items-center justify-between">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-300/35 bg-gradient-to-br from-amber-300/25 to-amber-500/15 text-amber-300 shadow-inner">
                  <Crown className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-1 text-[11px] font-bold tracking-wider text-amber-200">
                  VIP FOUNDING PASS
                </span>
              </div>

              <div>
                <div className="text-[11px] uppercase tracking-widest text-slate-400">永久会员通行证</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-amber-300">
                    ¥{fenToYuan(sitePublic?.activationPriceFen ?? 990)}
                  </span>
                  <span className="text-xs text-slate-400">一次开通 · 永久有效</span>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">持卡学员邮箱</div>
                <div className="mt-0.5 truncate font-mono font-semibold text-white">{user?.email || '-'}</div>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                  <span>53 道剑雅真题 + 交互原版图表永久访问</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                  <span>记忆库 3D 翻卡 &amp; Obsidian 导出 0 Token</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>支持自带 AI Key 或 1:1 透明积分按次批改</span>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>

        {/* Right: Clean Redemption Form Card */}
        <div className="lg:col-span-7">
          <SpotlightCard className="p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1221] text-amber-300">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">输入激活码解锁全站功能</h1>
                <p className="text-xs text-slate-500">邮箱已验证通过，核销一次性激活码后即刻跳转写作区</p>
              </div>
            </div>

            {sitePublic?.purchaseGuideText && (
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/85 px-4 py-3 text-xs leading-relaxed text-amber-900">
                <strong className="block text-amber-950">购码与开通指引：</strong>
                {sitePublic.purchaseGuideText}
              </div>
            )}

            <form onSubmit={handleActivate} className="space-y-3.5">
              <label className="block text-xs font-semibold text-slate-700">
                激活兑换码（格式如 VIP-XXXX-XXXX）
              </label>
              <div className="relative">
                <Ticket className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="VIP-XXXX-XXXX"
                  required
                  className="input-refined w-full py-2.5 pl-10 pr-3 font-mono text-sm uppercase tracking-wider"
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-navy w-full py-3">
                {submitting ? '核销激活中...' : '立即激活通行证并进入写作区'}
              </button>
            </form>

            <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" />
              <span>无任何隐形续费或自动扣款 · 站长直发激活保障</span>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}
