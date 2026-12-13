import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  BarChart3,
  Brain,
  History,
  Sparkles,
  Shield,
  LogOut,
  CalendarDays,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEED_DATA } from '../data/seedData';
import { fenToYuan } from '../lib/api';

function daysUntil(dateStr: string): number {
  const target = new Date(dateStr || '2026-12-18');
  const diff = target.getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 3600 * 24)));
}

export function Navbar() {
  const { user, progress, setAiModalOpen, logout } = useAuth();
  const location = useLocation();
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        setScrollPct(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [location.pathname]);

  const task2Done = SEED_DATA.levels.filter(
    (l) => l.task === 'Task 2' && progress.completedLevels[l.id]
  ).length;
  const task1Done = SEED_DATA.levels.filter(
    (l) => l.task === 'Task 1' && progress.completedLevels[l.id]
  ).length;
  const task2Total = SEED_DATA.levels.filter((l) => l.task === 'Task 2').length;
  const task1Total = SEED_DATA.levels.filter((l) => l.task === 'Task 1').length;

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <header className="glass-nav sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-4 min-w-0">
            <Link to={user?.isActivated ? '/task2' : '/'} className="group flex shrink-0 items-center gap-2.5">
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#162C49] via-[#1E3A5F] to-[#2B5282] font-editorial text-sm font-bold text-[#FAF8F3] ring-1 ring-inset ring-white/25 shadow-md transition-transform duration-200 group-hover:scale-105 sm:h-9 sm:w-9 sm:text-base">
                雅
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#0D9488]" />
              </div>
              <div className="whitespace-nowrap">
                <div className="text-[13.5px] font-extrabold tracking-tight text-slate-900 sm:text-[15px]">
                  剑雅写作闯关工作室
                </div>
                <div className="hidden text-[11px] font-medium text-slate-500 xl:block">
                  闲置 0 Token · 53 关真题库 · 1:1 透明 AI 批改
                </div>
              </div>
            </Link>

            {user?.isActivated && (
              <nav className="hidden shrink-0 items-center gap-1 rounded-2xl border border-slate-200/75 bg-[#F6F4EF]/90 p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] md:flex">
                <Link
                  to="/task2"
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 lg:px-3 lg:text-[13px] ${
                    isActive('/task2')
                      ? 'bg-[#1E3A5F] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0 lg:h-4 lg:w-4" />
                  <span>大作文</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive('/task2') ? 'bg-white/20 text-white' : 'bg-white text-slate-700 shadow-sm'
                    }`}
                  >
                    {task2Done}/{task2Total}
                  </span>
                </Link>

                <Link
                  to="/task1"
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 lg:px-3 lg:text-[13px] ${
                    isActive('/task1')
                      ? 'bg-[#1E3A5F] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5 shrink-0 lg:h-4 lg:w-4" />
                  <span>小作文</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive('/task1') ? 'bg-white/20 text-white' : 'bg-white text-slate-700'
                    }`}
                  >
                    {task1Done}/{task1Total}
                  </span>
                </Link>

                <Link
                  to="/memory"
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 lg:px-3 lg:text-[13px] ${
                    isActive('/memory')
                      ? 'bg-[#1E3A5F] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  <Brain className="h-3.5 w-3.5 shrink-0 lg:h-4 lg:w-4" />
                  <span>记忆库</span>
                </Link>

                <Link
                  to="/history"
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 lg:px-3 lg:text-[13px] ${
                    isActive('/history')
                      ? 'bg-[#1E3A5F] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  <History className="h-3.5 w-3.5 shrink-0 lg:h-4 lg:w-4" />
                  <span>档案与导出</span>
                </Link>
              </nav>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {user ? (
              <>
                <div className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200/80 bg-[#FAF8F3] px-2.5 py-1.5 text-xs font-medium text-slate-700 xl:flex">
                  <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
                  <span>距考试 {daysUntil(user.examDate)} 天</span>
                  <span className="text-slate-300">|</span>
                  <span className="font-semibold text-[#1E3A5F]">目标 {user.targetBand}</span>
                </div>

                {user.isActivated ? (
                  <button
                    type="button"
                    onClick={() => setAiModalOpen(true)}
                    className="btn-ai shrink-0 whitespace-nowrap px-2.5 py-1.5 text-[11px] sm:px-3 sm:text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    {user.aiBillingMode === 'byok' ? (
                      <span>自带 Key · 0 积分</span>
                    ) : (
                      <span>
                        <span className="hidden sm:inline">余额 </span>
                        {fenToYuan(user.creditsFen)} 积分
                      </span>
                    )}
                  </button>
                ) : (
                  <Link
                    to="/activate"
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-600"
                  >
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    待激活 (¥9.9)
                  </Link>
                )}

                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                      isActive('/admin')
                        ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                        : 'border-amber-300/80 bg-amber-50/90 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">站长监测</span>
                  </Link>
                )}

                <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 sm:flex">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
                  <span className="max-w-[110px] truncate">{user.nickname || user.email}</span>
                </div>

                <button
                  type="button"
                  onClick={logout}
                  title="退出登录"
                  className="rounded-xl border border-slate-200/80 bg-white/80 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/auth"
                  className="rounded-xl px-3.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100/80"
                >
                  登录
                </Link>
                <Link to="/auth?mode=register" className="btn-navy text-sm">
                  注册开启练习
                </Link>
              </div>
            )}
          </div>
        </div>
        {/* Hairline Scroll Progress */}
        <div className="h-[2px] w-full bg-transparent">
          <div
            className="h-full bg-gradient-to-r from-[#1E3A5F] via-[#0D9488] to-[#5B4FE9] transition-[width] duration-150"
            style={{ width: `${scrollPct}%` }}
          />
        </div>
      </header>

      {/* Mobile Floating Frosted Bottom Dock (< 768px) */}
      {user?.isActivated && (
        <nav className="fixed inset-x-3 bottom-2.5 z-40 rounded-2xl border border-white/85 bg-white/90 shadow-[0_12px_34px_-8px_rgba(15,23,42,0.22)] ring-1 ring-slate-200/75 backdrop-blur-xl md:hidden">
          <div className="grid grid-cols-4 px-1 py-1 pb-[max(4px,env(safe-area-inset-bottom))]">
            <Link
              to="/task2"
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                isActive('/task2') ? 'bg-[#1E3A5F]/10 text-[#1E3A5F]' : 'text-slate-500'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>大作文 {task2Done}/{task2Total}</span>
            </Link>
            <Link
              to="/task1"
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                isActive('/task1') ? 'bg-[#1E3A5F]/10 text-[#1E3A5F]' : 'text-slate-500'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span>小作文 {task1Done}/{task1Total}</span>
            </Link>
            <Link
              to="/memory"
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                isActive('/memory') ? 'bg-[#1E3A5F]/10 text-[#1E3A5F]' : 'text-slate-500'
              }`}
            >
              <Brain className="h-4 w-4" />
              <span>记忆库</span>
            </Link>
            <Link
              to="/history"
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                isActive('/history') ? 'bg-[#1E3A5F]/10 text-[#1E3A5F]' : 'text-slate-500'
              }`}
            >
              <History className="h-4 w-4" />
              <span>档案导出</span>
            </Link>
          </div>
        </nav>
      )}
    </>
  );
}
