import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, CheckCircle2, Sparkles, Ticket } from 'lucide-react';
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
    <div className="relative mx-auto max-w-lg px-4 py-10 sm:py-14">
      <div className="pointer-events-none absolute -left-8 top-8 h-48 w-48 rounded-full bg-amber-400/15 blur-3xl animate-aurora-a" />
      <div className="pointer-events-none absolute -right-8 bottom-8 h-48 w-48 rounded-full bg-[#5B4FE9]/15 blur-3xl animate-aurora-b" />
      <SpotlightCard glowColor="rgba(245, 158, 11, 0.14)" className="overflow-hidden p-0">
        {/* VIP Pass Banner */}
        <div className="relative bg-gradient-to-r from-[#162C49] via-[#1E3A5F] to-[#2B5282] px-6 py-6 text-white sm:px-8">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300 ring-1 ring-inset ring-amber-300/30">
              <Lock className="h-5 w-5" />
            </div>
            <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200 ring-1 ring-inset ring-amber-300/30">
              永久学习通行证 · ¥{fenToYuan(sitePublic?.activationPriceFen ?? 990)}
            </span>
          </div>
          <h1 className="relative mt-4 text-xl font-extrabold tracking-tight">
            解锁全站 53 关剑雅写作工作室
          </h1>
          <p className="relative mt-1.5 text-xs leading-relaxed text-slate-200">
            邮箱 <strong className="text-white">{user?.email}</strong> 已通过验证，输入一次性激活码即刻开启练习
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <ul className="card-paper space-y-2.5 p-4 text-xs text-slate-700">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488]" />
              <span>35 道大作文 + 18 道小作文全真题库、交互图示与云端草稿同步</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488]" />
              <span>57 组高频搭配 + 9 套逻辑链 + 18 组例证 + 3D 闪卡拼写默写</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-[#5B4FE9]" />
              <span>支持自备 API Key（0 站内积分）或按 1:1 充值调用 AI 逐句精改</span>
            </li>
          </ul>

          {sitePublic?.purchaseGuideText && (
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900">
              <strong className="block text-amber-950">购码与开通指引：</strong>
              {sitePublic.purchaseGuideText}
            </div>
          )}

          <form onSubmit={handleActivate} className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              输入站长签发的一次性激活码（如 VIP-XXXX-XXXX）
            </label>
            <div className="relative">
              <Ticket className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="VIP-XXXX-XXXX"
                required
                className="input-refined w-full py-2.5 pl-9 pr-3 font-mono text-sm uppercase tracking-wider"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-navy w-full py-2.5">
              {submitting ? '核销激活中...' : '立即激活并进入写作工作区'}
            </button>
          </form>
        </div>
      </SpotlightCard>
    </div>
  );
}
