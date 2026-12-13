import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, User, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { SpotlightCard } from '../components/Motion';

type AuthMode = 'login' | 'register' | 'reset';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loginWithToken, showToast } = useAuth();

  const initialMode: AuthMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState<AuthMode>(initialMode);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState('');
  const [busy, setBusy] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [otpStatus, setOtpStatus] = useState<{
    ok: boolean;
    text: string;
    isExisting?: boolean;
  } | null>(null);

  const cleanEmail = (raw: string) =>
    raw.trim().replace(/＠/g, '@').replace(/[。．]/g, '.').toLowerCase();

  useEffect(() => {
    if (user) {
      navigate(user.isActivated ? '/task2' : '/activate', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = window.setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [countdown]);

  const handleSendOtp = async () => {
    const normalized = cleanEmail(email);
    if (!normalized) {
      const msg = '请先填写邮箱地址';
      setOtpStatus({ ok: false, text: msg });
      showToast(msg, 'err');
      return;
    }
    setEmail(normalized);
    setSendingOtp(true);
    setOtpStatus(null);
    try {
      const purpose = mode === 'reset' ? 'reset' : 'register';
      const res = await apiFetch<{ ok: boolean; message: string; devOtp?: string }>('/api/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({ email: normalized, purpose })
      });
      setCountdown(60);
      if (res.devOtp) {
        setDevOtpHint(res.devOtp);
        setOtpCode(res.devOtp);
        setOtpStatus({ ok: true, text: `引导模式：验证码 ${res.devOtp} 已自动填入。` });
      } else {
        setDevOtpHint('');
        setOtpStatus({
          ok: true,
          text: `✓ 验证码已发送至 ${normalized}，请查收邮件（若未收到请查看垃圾箱）。`
        });
      }
      showToast(res.message);
    } catch (err: any) {
      const msg = err?.message || '发送验证码失败，请稍后重试';
      setOtpStatus({ ok: false, text: msg, isExisting: err?.code === 'EMAIL_EXISTS' });
      showToast(msg, 'err');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = cleanEmail(email);
    setEmail(normalized);
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await apiFetch<{ token: string; user: any }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: normalized, password })
        });
        await loginWithToken(res.token, res.user);
        showToast('登录成功，欢迎回来！');
        navigate(res.user.isActivated ? '/task2' : '/activate', { replace: true });
      } else if (mode === 'register') {
        const res = await apiFetch<{ token: string; user: any }>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            email: normalized,
            otpCode: otpCode.trim(),
            password,
            nickname: nickname.trim()
          })
        });
        await loginWithToken(res.token, res.user);
        showToast(
          res.user.role === 'admin'
            ? '注册成功！您是首位站长管理员，已自动激活学习权限。'
            : '邮箱验证并注册成功，请输入 ¥9.9 激活码开通写作区。'
        );
        navigate(res.user.isActivated ? '/task2' : '/activate', { replace: true });
      } else {
        const res = await apiFetch<{ message: string }>('/api/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({
            email: normalized,
            otpCode: otpCode.trim(),
            newPassword: password
          })
        });
        showToast(res.message);
        setMode('login');
      }
    } catch (err: any) {
      showToast(err?.message || '操作失败', 'err');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative mx-auto max-w-md px-4 py-10 sm:py-14">
      <div className="pointer-events-none absolute -left-10 top-6 h-48 w-48 rounded-full bg-[#5B4FE9]/15 blur-3xl animate-aurora-a" />
      <div className="pointer-events-none absolute -right-10 bottom-6 h-48 w-48 rounded-full bg-[#0D9488]/15 blur-3xl animate-aurora-b" />
      <SpotlightCard glowColor="rgba(91, 79, 233, 0.14)" className="overflow-hidden p-6 sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#162C49] via-[#1E3A5F] to-[#0D9488] font-editorial text-xl font-bold text-[#FAF8F3] shadow-md ring-1 ring-inset ring-white/25">
            雅
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">
            {mode === 'login' ? '欢迎回到写作工作室' : mode === 'register' ? '创建你的剑雅备考账号' : '通过邮箱重置登录密码'}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {mode === 'login'
              ? '登录后自动同步云端草稿、53 关闯关进度与记忆库'
              : mode === 'register'
              ? '真实邮箱验证注册 · 闲置状态下 0 Token 消耗'
              : '验证注册邮箱后即可设置新密码'}
          </p>
        </div>

        <div className="mb-6 flex rounded-xl border border-slate-200/75 bg-[#F6F4EF] p-1 text-xs font-semibold sm:text-sm">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setDevOtpHint('');
            }}
            className={`flex-1 rounded-lg py-2 transition-all ${
              mode === 'login' ? 'bg-white text-[#1E3A5F] shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            账号登录
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setDevOtpHint('');
            }}
            className={`flex-1 rounded-lg py-2 transition-all ${
              mode === 'register' ? 'bg-white text-[#1E3A5F] shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            邮箱注册
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('reset');
              setDevOtpHint('');
            }}
            className={`flex-1 rounded-lg py-2 transition-all ${
              mode === 'reset' ? 'bg-white text-[#1E3A5F] shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            找回密码
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">常用邮箱</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="input-refined w-full py-2 pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">学习昵称（可选）</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="例如：Cranfield冲刺同学"
                  className="input-refined w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>
            </div>
          )}

          {mode !== 'login' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">6 位邮箱验证码</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="输入 6 位验证码"
                    className="input-refined w-full py-2 pl-9 pr-3 font-mono text-sm"
                  />
                </div>
                <button
                  type="button"
                  disabled={sendingOtp || busy || countdown > 0}
                  onClick={handleSendOtp}
                  className="shrink-0 rounded-xl border border-[#1E3A5F]/40 bg-white px-3.5 py-2 text-xs font-semibold text-[#1E3A5F] shadow-sm transition hover:bg-[#1E3A5F]/5 disabled:opacity-50"
                >
                  {sendingOtp ? '发送中...' : countdown > 0 ? `${countdown}s 后重发` : '获取验证码'}
                </button>
              </div>
              {otpStatus && (
                <div
                  className={`mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs ${
                    otpStatus.ok ? 'bg-teal-50 text-teal-800' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  <span>{otpStatus.text}</span>
                  {otpStatus.isExisting && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setOtpStatus(null);
                      }}
                      className="font-bold text-[#1E3A5F] underline"
                    >
                      点此直接去登录 →
                    </button>
                  )}
                </div>
              )}
              {devOtpHint && (
                <p className="mt-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
                  开发模式提示（未配置真实 SMTP）：测试验证码为 <strong className="font-mono">{devOtpHint}</strong>，已为您自动填入。
                </p>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {mode === 'reset' ? '设置新密码（至少 6 位）' : '登录密码'}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="至少 6 位字符"
                className="input-refined w-full py-2 pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          <button type="submit" disabled={busy} className="btn-navy w-full py-2.5 text-sm">
            {busy
              ? '处理中...'
              : mode === 'login'
              ? '立即登录'
              : mode === 'register'
              ? '验证邮箱并注册'
              : '确认重置密码'}
          </button>
        </form>
      </SpotlightCard>
    </div>
  );
}
