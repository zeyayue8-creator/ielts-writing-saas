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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:py-14 space-y-10">
      {/* Hero */}
      <section className="card-surface relative overflow-hidden bg-white/95 p-6 sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-gradient-to-br from-[#5B4FE9]/15 via-[#0D9488]/10 to-transparent blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-gradient-to-tr from-[#1E3A5F]/10 to-transparent blur-3xl" />

        <div className="relative grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/90 bg-teal-50/90 px-3.5 py-1.5 text-xs font-semibold text-[#0D9488] shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0D9488] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0D9488]" />
              </span>
              专为雅思 6.5–8.0 冲刺打造 · 闲置状态 0 Token 消耗
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[46px] lg:leading-[1.15]">
              像打游戏闯关一样
              <span className="mt-1.5 block bg-gradient-to-r from-[#162C49] via-[#1E3A5F] to-[#0D9488] bg-clip-text text-transparent">
                攻克剑雅 {SEED_DATA.levels.length} 道写作真题
              </span>
            </h1>

            <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600 sm:text-base">
              把繁琐的破题蓝图、逐句地道改写、生词归类与全文范文重构交给专属 AI 考官私教。
              <strong className="text-slate-900">大作文 ({task2Count} 关 · 8 大话题)</strong> 与{' '}
              <strong className="text-slate-900">小作文 ({task1Count} 关 · 5 大图型)</strong>{' '}
              独立双栏工作区，自带交互图示与手机端 3D 闪卡默写，云端毫秒同步。
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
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
                    className="rounded-xl border border-slate-300/90 bg-white/90 px-5 py-3 text-base font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-white active:scale-[0.98]"
                  >
                    已有账号登录
                  </Link>
                </>
              )}
            </div>

            {/* 4-Metric Trust Strip */}
            <div className="grid grid-cols-2 gap-2.5 border-t border-slate-200/70 pt-5 sm:grid-cols-4 text-xs">
              {[
                { label: '剑雅高频真题', val: `${SEED_DATA.levels.length} 关` },
                { label: '逐句精改覆盖', val: '100% 全句' },
                { label: '地道重写输出', val: 'Band 8.0 全文' },
                { label: '日常练习消耗', val: '0 Idle Token' }
              ].map((m) => (
                <div key={m.label} className="rounded-xl bg-[#FAF8F3] px-3 py-2 border border-[#EAE4D8]">
                  <div className="text-[11px] text-slate-500">{m.label}</div>
                  <div className="mt-0.5 font-extrabold text-[#1E3A5F]">{m.val}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="animate-float-slow space-y-3 rounded-2xl border border-slate-200/80 bg-[#FAF8F3]/95 p-5 shadow-[0_18px_40px_-14px_rgba(30,58,95,0.16)] ring-1 ring-inset ring-white">
              {/* Mini Polish Preview Strip */}
              <div className="rounded-xl border border-teal-200/80 bg-white p-3.5 shadow-sm">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 font-bold text-[#0D9488]">
                    <Zap className="h-3 w-3" />
                    逐句地道升格示例
                  </span>
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 font-semibold text-[#0D9488]">
                    Band 6.0 → 8.0
                  </span>
                </div>
                <div className="font-editorial text-xs text-rose-600/90 line-through">
                  Nowadays, many people think governments should spend more money on public transport.
                </div>
                <div className="mt-1 font-editorial text-xs font-semibold leading-relaxed text-[#0B6B63]">
                  Contemporary discourse increasingly debates whether fiscal resources should be allocated to upgrading public transit systems.
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <span className="text-xs font-bold text-[#1E3A5F]">双模式自由切换 · 绝不乱扣费</span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0D9488] shadow-sm border border-slate-200/70">
                  透明 1:1 积分
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="rounded-xl border border-slate-200/70 bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5">
                  <div className="font-bold text-slate-900">选项 1：自带 AI 接口（0 站内积分）</div>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    绑定自己的 DeepSeek / Gemini / OpenAI / Ollama Key，AES-256 加密托管，随用随调不花网站积分。
                  </p>
                </div>
                <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 to-white p-3.5 shadow-sm transition hover:-translate-y-0.5">
                  <div className="font-bold text-[#5B4FE9]">选项 2：网站官方直连接口（1 积分 = ¥1）</div>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    国内直连免折腾，逐句精改+地道全文仅 {fenToYuan(prices?.gradeFen ?? 50)} 积分、破题 {fenToYuan(prices?.brainstormFen ?? 30)} 积分；相同内容命中缓存 <strong className="text-[#0D9488]">0 积分</strong>。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="grid gap-5 md:grid-cols-3">
        {[
          {
            num: '01',
            accent: 'from-[#1E3A5F] to-[#3B669C]',
            iconBg: 'bg-[#1E3A5F]/10 text-[#1E3A5F]',
            icon: <BookOpen className="h-5 w-5" />,
            title: '大小作文彻底分离 + 原版图示',
            desc: `大作文 ${task2Count} 道真题按 8 个高频话题闯关，小作文 ${task1Count} 道配有可交互折线/饼/表/流程/地图图示，支持双栏范文并排对比。`
          },
          {
            num: '02',
            accent: 'from-[#0D9488] to-[#14B8A6]',
            iconBg: 'bg-[#0D9488]/10 text-[#0D9488]',
            icon: <BarChart3 className="h-5 w-5" />,
            title: '本地 0-Token 体检与 3D 默写闯关',
            desc: '实时统计词数、扫描 12 类高危拼写陷阱与搭配命中率；手机端支持 3D 翻卡 + 拼写默写测验，全程 0 Token。'
          },
          {
            num: '03',
            accent: 'from-[#5B4FE9] to-[#7C3AED]',
            iconBg: 'bg-[#5B4FE9]/10 text-[#5B4FE9]',
            icon: <Sparkles className="h-5 w-5" />,
            title: '100% 逐句精改 + 定制地道全文',
            desc: 'AI 按原句序号逐句纠错与母语升格，一键替换进草稿并自动重构完整 Band 8.0 全文；支持成长曲线看板与 Obsidian 导出。'
          }
        ].map((item, idx) => (
          <RevealOnScroll key={item.num} delayMs={idx * 90}>
            <div className="card-surface relative h-full overflow-hidden p-6">
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`} />
              <div className="mb-4 flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.iconBg}`}>
                  {item.icon}
                </div>
                <span className="font-mono text-xs font-bold tracking-widest text-slate-300">{item.num}</span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          </RevealOnScroll>
        ))}
      </section>

      {/* Syllabus Showcase */}
      <RevealOnScroll>
        <section className="card-surface p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <Layers className="h-4 w-4 text-[#0D9488]" />
              全站 {SEED_DATA.levels.length} 关真题图谱一览
            </div>
            <span className="text-xs text-slate-400">剑雅真题 · 近期高频双覆盖</span>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 text-xs">
            <div className="card-paper p-4">
              <div className="mb-2.5 font-bold text-[#1E3A5F]">大作文 Task 2 · 8 大高频话题（{task2Count} 关）</div>
              <div className="flex flex-wrap gap-1.5">
                {SEED_DATA.task2Topics.map((t) => (
                  <span key={t} className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 font-medium text-slate-700 shadow-sm">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="card-paper p-4">
              <div className="mb-2.5 font-bold text-[#0D9488]">小作文 Task 1 · 5 大图型（{task1Count} 关，均带交互图示）</div>
              <div className="flex flex-wrap gap-1.5">
                {SEED_DATA.task1Topics.map((t) => (
                  <span key={t} className="rounded-lg border border-teal-200/80 bg-white px-2.5 py-1 font-medium text-teal-900 shadow-sm">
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
              <h2 className="text-lg font-extrabold text-slate-900">清晰透明的会员与按次定价</h2>
              <p className="mt-1 text-sm text-slate-500">无任何隐藏月费订阅，一次 ¥9.9 激活即可永久使用全部本地闯关与记忆库功能</p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50 px-4 py-2 text-sm font-bold text-amber-800">
              <Coins className="h-4 w-4" />
              账号永久激活：¥9.90
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: 'AI 逐句精改 + 定制地道全文',
                cost: `${fenToYuan(prices?.gradeFen ?? 50)} 积分/次`,
                featured: true
              },
              {
                name: '按指定方向定制全文范文',
                cost: `${fenToYuan(prices?.modelFen ?? 50)} 积分/次`,
                featured: false
              },
              {
                name: 'AI 深度破题蓝图 / 错题清单',
                cost: `${fenToYuan(prices?.brainstormFen ?? 30)} 积分/次`,
                featured: false
              },
              {
                name: '搭配 3 句型造句 / 缓存命中',
                cost: `${fenToYuan(prices?.collocFen ?? 20)} / 0 积分`,
                featured: false
              }
            ].map((item) => (
              <div
                key={item.name}
                className={`rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  item.featured
                    ? 'border-[#5B4FE9]/35 bg-gradient-to-br from-indigo-50/80 to-white'
                    : 'border-slate-200/80 bg-[#FAF8F3] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
                    <span>{item.name}</span>
                  </span>
                  {item.featured && (
                    <span className="shrink-0 rounded-full bg-[#5B4FE9] px-2 py-0.5 text-[10px] font-bold text-white">
                      主力
                    </span>
                  )}
                </div>
                <div className="mt-2.5 text-lg font-extrabold text-slate-900">{item.cost}</div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0D9488]" />
            <span>{sitePublic?.purchaseGuideText || '注册后输入站长签发的一次性 VIP 激活码即可解锁全站功能。'}</span>
          </div>
        </section>
      </RevealOnScroll>
    </div>
  );
}
