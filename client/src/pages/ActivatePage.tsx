import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, CheckCircle2, Sparkles, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, fenToYuan } from '../lib/api';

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
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="card-surface p-6 sm:p-8">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold text-slate-900">
          开通永久学习资格（¥{fenToYuan(sitePublic?.activationPriceFen ?? 990)}）
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          您的邮箱 <strong className="text-slate-900">{user?.email}</strong> 已验证成功！请输入站长发放的一次性注册激活码（格式如{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">VIP-XXXX-XXXX</code>）解锁全部 53 关真题工作区、记忆库与 Obsidian 导出。
        </p>

        <ul className="mt-4 space-y-2 rounded-xl bg-[#F6F4EF] p-4 text-xs text-slate-700">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
            <span>35 道大作文 + 18 道小作文全真题库、草稿云保存与计时器</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
            <span>57 组高频搭配 + 9 套逻辑链 + 18 组万能例证 + 生词本闪卡复习</span>
          </li>
          <li className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#5B4FE9]" />
            <span>支持自备 API Key（0 站内积分）或按 1:1 充值随时调用官方 AI</span>
          </li>
        </ul>

        {sitePublic?.purchaseGuideText && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed text-amber-900">
            <strong className="block text-amber-950">购码与开通指引：</strong>
            {sitePublic.purchaseGuideText}
          </div>
        )}

        <form onSubmit={handleActivate} className="mt-6 space-y-3">
          <label className="block text-xs font-semibold text-slate-700">激活兑换码</label>
          <div className="relative">
            <Ticket className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="VIP-XXXX-XXXX"
              required
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 font-mono text-sm uppercase focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-navy w-full py-2.5">
            {submitting ? '核销激活中...' : '立即激活并进入写作工作区'}
          </button>
        </form>
      </div>
    </div>
  );
}
