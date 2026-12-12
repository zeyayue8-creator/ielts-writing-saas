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
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to={user?.isActivated ? '/task2' : '/'} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E3A5F] text-sm font-bold text-white shadow-sm">
                雅
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                  剑雅写作闯关工作室
                </div>
                <div className="hidden text-[11px] text-slate-500 sm:block">
                  闲置 0 Token · 53 关真题库 · 1:1 透明 AI 批改
                </div>
              </div>
            </Link>

            {user?.isActivated && (
              <nav className="hidden items-center gap-1 md:flex">
                <Link
                  to="/task2"
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive('/task2')
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  大作文
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                      isActive('/task2') ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {task2Done}/{task2Total}
                  </span>
                </Link>

                <Link
                  to="/task1"
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive('/task1')
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <BarChart3 className="h-4 w-4" />
                  小作文
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                      isActive('/task1') ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {task1Done}/{task1Total}
                  </span>
                </Link>

                <Link
                  to="/memory"
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive('/memory')
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Brain className="h-4 w-4" />
                  记忆库
                </Link>

                <Link
                  to="/history"
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive('/history')
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <History className="h-4 w-4" />
                  档案与导出
                </Link>
              </nav>
            )}
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F6F4EF] px-2.5 py-1.5 text-xs font-medium text-slate-700 lg:flex">
                  <CalendarDays className="h-3.5 w-3.5 text-[#0D9488]" />
                  <span>距考试 {daysUntil(user.examDate)} 天</span>
                  <span className="text-slate-400">·</span>
                  <span>目标 {user.targetBand}</span>
                </div>

                {user.isActivated ? (
                  <button
                    type="button"
                    onClick={() => setAiModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#5B4FE9] to-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 sm:text-sm"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {user.aiBillingMode === 'byok' ? (
                      <span>自带 Key · 0 积分</span>
                    ) : (
                      <span>余额 {fenToYuan(user.creditsFen)} 积分</span>
                    )}
                  </button>
                ) : (
                  <Link
                    to="/activate"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-amber-600"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    待激活 (¥9.9)
                  </Link>
                )}

                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      isActive('/admin')
                        ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                        : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">站长监测</span>
                  </Link>
                )}

                <div className="hidden items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 sm:flex">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
                  <span className="max-w-[110px] truncate">{user.nickname || user.email}</span>
                </div>

                <button
                  type="button"
                  onClick={logout}
                  title="退出登录"
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/auth"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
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
      </header>

      {/* Mobile Fixed Bottom 4-Tab Bar (< 768px) */}
      {user?.isActivated && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
          <div className="grid grid-cols-4 pb-[env(safe-area-inset-bottom)]">
            <Link
              to="/task2"
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                isActive('/task2') ? 'text-[#1E3A5F]' : 'text-slate-500'
              }`}
            >
              <BookOpen className="h-5 w-5" />
              <span>大作文 {task2Done}/{task2Total}</span>
            </Link>
            <Link
              to="/task1"
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                isActive('/task1') ? 'text-[#1E3A5F]' : 'text-slate-500'
              }`}
            >
              <BarChart3 className="h-5 w-5" />
              <span>小作文 {task1Done}/{task1Total}</span>
            </Link>
            <Link
              to="/memory"
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                isActive('/memory') ? 'text-[#1E3A5F]' : 'text-slate-500'
              }`}
            >
              <Brain className="h-5 w-5" />
              <span>记忆库</span>
            </Link>
            <Link
              to="/history"
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                isActive('/history') ? 'text-[#1E3A5F]' : 'text-slate-500'
              }`}
            >
              <History className="h-5 w-5" />
              <span>档案导出</span>
            </Link>
          </div>
        </nav>
      )}
    </>
  );
}
