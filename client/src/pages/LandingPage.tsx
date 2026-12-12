import { Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  BarChart3,
  ShieldCheck,
  Coins,
  CheckCircle2,
  ArrowRight,
  Zap,
  Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEED_DATA } from '../data/seedData';
import { fenToYuan } from '../lib/api';
import { RevealOnScroll } from '../components/Motion';

export function LandingPage() {
  const { user, sitePublic } = useAuth();
  const task2Count = SEED_DATA.levels.filter((l) => l.task === 'Task 2').length;
  const task1Count = SEED_DATA.levels.filter((l) => l.task === 'Task 1').length;
  const prices = sitePublic?.prices;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14 space-y-10">
      {/* Hero */}
      <section className="card-surface relative overflow-hidden bg-white p-6 sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gradient-to-br from-[#5B4FE9]/10 to-[#0D9488]/10 blur-2xl" />
        <div className="relative grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-[#0D9488]">
              <Zap className="h-3.5 w-3.5" />
              专为雅思 6.5–7.5 备考打造 · 闲置状态 0 Token 消耗
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl lg:leading-[1.15]">
              像打游戏闯关一样
              <span className="mt-1 block bg-gradient-to-r from-[#1E3A5F] via-[#2A4E7C] to-[#0D9488] bg-clip-text text-transparent">
                攻克剑雅 {SEED_DATA.levels.length} 道写作真题
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600">
              把繁琐的提纲、搭配、生词和范文改写交给你的专属 AI 管家。
              <strong className="text-slate-900">大作文 ({task2Count} 关 · 8 大话题)</strong> 与{' '}
              <strong className="text-slate-900">小作文 ({task1Count} 关 · 5 大图型)</strong>{' '}
              独立工作区，自带原版图示、双栏范文对照与手机拼写默写，云端自动同步。
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {user ? (
                <Link
                  to={user.isActivated ? '/task2' : '/activate'}
                  className="btn-navy px-6 py-3 text-base"
                >
                  {user.isActivated ? '进入我的写作工作区' : '输入激活码立即开通'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link to="/auth?mode=register" className="btn-navy px-6 py-3 text-base">
                    邮箱验证注册 (¥9.9 开通)
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/auth"
                    className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
                  >
                    已有账号登录
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="animate-float-slow rounded-2xl border border-slate-200/90 bg-[#F6F4EF]/90 p-5 shadow-lg">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold text-[#1E3A5F]">双模式自由选择 · 绝不乱扣费</span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0D9488] shadow-sm">
                  透明 1:1 积分
                </span>
              </div>
              <div className="space-y-3 text-xs">
                <div className="rounded-xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5">
                  <div className="font-bold text-slate-900">选项 1：自带 AI 接口（0 站内积分）</div>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    绑定自己的 DeepSeek / Gemini / OpenAI / 本地 Ollama Key，服务端 AES-256 加密存储，随用随调不花网站积分。
                  </p>
                </div>
                <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 to-white p-4 shadow-sm transition hover:-translate-y-0.5">
                  <div className="font-bold text-[#5B4FE9]">选项 2：网站官方直连接口（1 积分 = ¥1）</div>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    国内直连免折腾，批改+入库仅 {fenToYuan(prices?.gradeFen ?? 50)} 积分、破题 {fenToYuan(prices?.brainstormFen ?? 30)} 积分、造句 {fenToYuan(prices?.collocFen ?? 20)} 积分；相同内容命中缓存 <strong className="text-[#0D9488]">0 积分</strong>。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="grid gap-5 md:grid-cols-3">
        <RevealOnScroll delayMs={0}>
          <div className="card-surface h-full p-6">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#1E3A5F]/10 text-[#1E3A5F]">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">大小作文彻底分离 + 原版图示</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              大作文 {task2Count} 道真题按 8 个高频话题闯关，小作文 {task1Count} 道配有可交互折线/饼/表/流程/地图图示，并支持双栏范文并排对比。
            </p>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delayMs={90}>
          <div className="card-surface h-full p-6">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">本地 0-Token 体检与默写闯关</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              实时统计词数、扫描 12 类高危拼写陷阱与搭配命中率；手机端支持闪卡 + 拼写默写填空测验，全程 0 Token。
            </p>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delayMs={180}>
          <div className="card-surface h-full p-6">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#5B4FE9]/10 text-[#5B4FE9]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">一键改错入稿 + 成长曲线看板</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              AI 纠错支持一键替换进草稿，同时提取高频搭配与生词入库；档案页提供 Band 成长曲线与 28 天打卡热力图，并支持导出 Obsidian。
            </p>
          </div>
        </RevealOnScroll>
      </section>

      {/* Syllabus Showcase */}
      <RevealOnScroll>
        <section className="card-surface p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Layers className="h-4 w-4 text-[#0D9488]" />
            全站 53 关真题图谱一览
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 text-xs">
            <div className="rounded-xl bg-[#F6F4EF] p-4">
              <div className="mb-2 font-bold text-[#1E3A5F]">大作文 Task 2 · 8 大高频话题（{task2Count} 关）</div>
              <div className="flex flex-wrap gap-1.5">
                {SEED_DATA.task2Topics.map((t) => (
                  <span key={t} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-[#F6F4EF] p-4">
              <div className="mb-2 font-bold text-[#0D9488]">小作文 Task 1 · 5 大图型（{task1Count} 关，均带原生图示）</div>
              <div className="flex flex-wrap gap-1.5">
                {SEED_DATA.task1Topics.map((t) => (
                  <span key={t} className="rounded-lg border border-teal-200 bg-white px-2.5 py-1 font-medium text-teal-900">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* Pricing Transparency */}
      <RevealOnScroll>
        <section className="card-surface p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">清晰透明的会员与按次定价</h2>
              <p className="mt-1 text-sm text-slate-500">无任何隐藏月费订阅，一次 ¥9.9 激活即可永久使用全部本地闯关与记忆库功能</p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2 text-sm font-bold text-amber-800">
              <Coins className="h-4 w-4" />
              账号永久激活：¥9.90
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: 'AI 批改 + 记忆库自动入库', cost: `${fenToYuan(prices?.gradeFen ?? 50)} 积分/次` },
              { name: 'AI 批改 + 定制高分范文', cost: `${fenToYuan(prices?.gradeModelFen ?? 80)} 积分/次` },
              { name: 'AI 破题链 / 错题抢分清单', cost: `${fenToYuan(prices?.brainstormFen ?? 30)} 积分/次` },
              { name: '搭配语境造句 / 重复缓存命中', cost: `${fenToYuan(prices?.collocFen ?? 20)} / 0 积分` }
            ].map((item) => (
              <div key={item.name} className="rounded-xl border border-slate-200 bg-[#F6F4EF] p-4 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-sm">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
                  <span>{item.name}</span>
                </div>
                <div className="mt-2 text-lg font-extrabold text-slate-900">{item.cost}</div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
            <span>{sitePublic?.purchaseGuideText || '注册后输入站长签发的一次性 VIP 激活码即可解锁全站功能。'}</span>
          </div>
        </section>
      </RevealOnScroll>
    </div>
  );
}
