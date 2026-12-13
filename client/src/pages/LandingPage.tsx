import { useState } from 'react';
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
  Layers,
  Target,
  PenTool,
  BrainCircuit
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEED_DATA } from '../data/seedData';
import { fenToYuan } from '../lib/api';
import { AnimatedNumber, RevealOnScroll, SpotlightCard } from '../components/Motion';

type DemoTab = 'polish' | 'scores' | 'billing';

export function LandingPage() {
  const { user, sitePublic } = useAuth();
  const [demoTab, setDemoTab] = useState<DemoTab>('polish');

  const task2Count = SEED_DATA.levels.filter((l) => l.task === 'Task 2').length;
  const task1Count = SEED_DATA.levels.filter((l) => l.task === 'Task 1').length;
  const prices = sitePublic?.prices;
  const marqueeItems = SEED_DATA.collocations.slice(0, 10);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:py-14 space-y-10">
      {/* Hero Showcase */}
      <section className="card-surface relative overflow-hidden bg-white/90 p-6 sm:p-10 lg:p-12">
        {/* Drifting Aurora Glow Orbs */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gradient-to-br from-[#5B4FE9]/20 via-[#7C3AED]/10 to-transparent blur-3xl animate-aurora-a" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-gradient-to-tr from-[#0D9488]/20 via-[#1E3A5F]/10 to-transparent blur-3xl animate-aurora-b" />

        <div className="relative grid items-center gap-10 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/90 bg-teal-50/90 px-3.5 py-1.5 text-xs font-semibold text-[#0D9488] shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0D9488] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0D9488]" />
              </span>
              专为雅思 6.5–8.0 冲刺打造 · 闲置状态 0 Token 消耗
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[46px] lg:leading-[1.15]">
              像打游戏闯关一样
              <span className="text-gradient-animated mt-1.5 block">
                攻克剑雅 {SEED_DATA.levels.length} 道写作真题
              </span>
            </h1>

            <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600 sm:text-base">
              把繁琐的破题蓝图、100% 逐句地道改写、生词归类与全文范文重构交给专属 AI 考官私教。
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

            {/* 4 Animated KPI Strip */}
            <div className="grid grid-cols-2 gap-2.5 border-t border-slate-200/70 pt-5 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-[#EAE4D8] bg-[#FAF8F3]/90 px-3 py-2.5 transition hover:-translate-y-0.5 hover:bg-white">
                <div className="text-[11px] text-slate-500">剑雅高频真题</div>
                <div className="mt-0.5 text-base font-extrabold text-[#1E3A5F]">
                  <AnimatedNumber value={SEED_DATA.levels.length} suffix=" 关" />
                </div>
              </div>
              <div className="rounded-xl border border-[#EAE4D8] bg-[#FAF8F3]/90 px-3 py-2.5 transition hover:-translate-y-0.5 hover:bg-white">
                <div className="text-[11px] text-slate-500">逐句精改覆盖</div>
                <div className="mt-0.5 text-base font-extrabold text-[#0D9488]">
                  <AnimatedNumber value={100} suffix="% 全句" />
                </div>
              </div>
              <div className="rounded-xl border border-[#EAE4D8] bg-[#FAF8F3]/90 px-3 py-2.5 transition hover:-translate-y-0.5 hover:bg-white">
                <div className="text-[11px] text-slate-500">地道重写目标</div>
                <div className="mt-0.5 text-base font-extrabold text-[#5B4FE9]">
                  Band <AnimatedNumber value={8.0} decimals={1} />
                </div>
              </div>
              <div className="rounded-xl border border-[#EAE4D8] bg-[#FAF8F3]/90 px-3 py-2.5 transition hover:-translate-y-0.5 hover:bg-white">
                <div className="text-[11px] text-slate-500">日常练习消耗</div>
                <div className="mt-0.5 text-base font-extrabold text-slate-900">0 Token</div>
              </div>
            </div>
          </div>

          {/* Right Column: Floating Badges + 3D Tilt Interactive Live Preview */}
          <div className="relative pt-4 pb-2 sm:px-3 lg:col-span-6">
            {/* Staggered Floating Frosted Chips */}
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2 sm:justify-between">
              <span className="glass-chip animate-float-slow text-[#5B4FE9]">
                <Sparkles className="h-3.5 w-3.5" />
                Band 8.0 地道全文重构
              </span>
              <span className="glass-chip animate-float-reverse text-[#0D9488]">
                <Zap className="h-3.5 w-3.5" />
                0 Idle Token
              </span>
              <span className="glass-chip animate-float-gentle text-[#1E3A5F]">
                <Target className="h-3.5 w-3.5" />
                100% 逐句精改
              </span>
            </div>

            <SpotlightCard
              tilt
              glowColor="rgba(91, 79, 233, 0.16)"
              className="border-slate-200/90 bg-[#FAF8F3]/95 p-4 shadow-[0_22px_50px_-14px_rgba(30,58,95,0.22)] sm:p-5"
            >
              {/* Interactive 3-Tab Switcher (0 Token Preview) */}
              <div className="mb-3.5 flex items-center justify-between gap-2 rounded-xl border border-[#EAE4D8] bg-white/90 p-1 text-xs font-semibold">
                {[
                  { id: 'polish' as DemoTab, label: '逐句精改示例' },
                  { id: 'scores' as DemoTab, label: '四维评分雷达' },
                  { id: 'billing' as DemoTab, label: '双模式计费' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDemoTab(t.id)}
                    className={`flex-1 rounded-lg px-2 py-1.5 transition-all ${
                      demoTab === t.id
                        ? 'bg-[#1E3A5F] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {demoTab === 'polish' && (
                <div className="animate-page-enter space-y-2.5 text-xs">
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded bg-[#1E3A5F] px-2 py-0.5 text-[10px] font-bold text-white">
                        第 1 段 · 第 1 句
                      </span>
                      <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-[#0D9488]">
                        Band 6.0 → 8.0
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="rounded-lg border-l-2 border-l-rose-400 bg-rose-50/70 px-2.5 py-1.5 font-editorial text-rose-800 line-through">
                        Nowadays, many people think governments should spend more money on public transport.
                      </div>
                      <div className="rounded-lg border-l-2 border-l-[#0D9488] bg-teal-50/80 px-2.5 py-2 font-editorial font-semibold leading-relaxed text-[#0B6B63]">
                        Contemporary discourse increasingly debates whether fiscal resources should be allocated to upgrading public transit systems.
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-[#5B4FE9]">
                        spend money → allocate fiscal resources
                      </span>
                      <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-[#5B4FE9]">
                        public transport → public transit systems
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                      精讲：去掉口语化起手式，改用名词化结构与财政配置高频学术搭配，语域立刻达到考官高分标准。
                    </p>
                  </div>
                </div>
              )}

              {demoTab === 'scores' && (
                <div className="animate-page-enter space-y-3 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-indigo-100 bg-white p-3.5 shadow-sm">
                    <div>
                      <div className="text-[11px] font-bold text-[#5B4FE9]">考官实时预估报告</div>
                      <div className="mt-0.5 text-sm font-extrabold text-slate-900">Task 2 · 政府与公共交通</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">已提取 6 组地道搭配同步至个人记忆库</div>
                    </div>
                    <div className="rounded-xl bg-gradient-to-br from-[#5B4FE9] to-[#7C3AED] px-4 py-2 text-center text-white shadow-sm">
                      <div className="text-[10px] opacity-85">Band</div>
                      <div className="text-xl font-extrabold">7.5</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { k: 'TR 任务回应', v: 7.5 },
                      { k: 'CC 连贯衔接', v: 7.5 },
                      { k: 'LR 词汇资源', v: 8.0 },
                      { k: 'GRA 语法多样', v: 7.5 }
                    ].map((d) => (
                      <div key={d.k} className="rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm">
                        <div className="flex items-center justify-between font-semibold text-slate-700">
                          <span>{d.k}</span>
                          <span className="font-extrabold text-[#1E3A5F]">{d.v.toFixed(1)}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#5B4FE9] to-[#0D9488]"
                            style={{ width: `${Math.round((d.v / 9) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {demoTab === 'billing' && (
                <div className="animate-page-enter space-y-2.5 text-xs">
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                    <div className="font-bold text-slate-900">选项 1：自带 AI 接口（0 站内积分）</div>
                    <p className="mt-1 leading-relaxed text-slate-600">
                      绑定自己的 DeepSeek / Gemini / OpenAI / Ollama Key，AES-256 加密托管，随用随调不花网站积分。
                    </p>
                  </div>
                  <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 to-white p-3.5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#5B4FE9]">选项 2：网站官方直连接口（1 积分 = ¥1）</span>
                      <span className="rounded-full bg-[#5B4FE9] px-2 py-0.5 text-[10px] font-bold text-white">
                        国内免折腾
                      </span>
                    </div>
                    <p className="mt-1 leading-relaxed text-slate-600">
                      逐句精改+地道全文仅 {fenToYuan(prices?.gradeFen ?? 50)} 积分、破题 {fenToYuan(prices?.brainstormFen ?? 30)} 积分；相同内容命中缓存 <strong className="text-[#0D9488]">0 积分</strong>。
                    </p>
                  </div>
                </div>
              )}
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* Infinite Collocation Marquee */}
      <RevealOnScroll>
        <section className="card-surface overflow-hidden py-4 px-2 sm:px-4">
          <div className="mb-2.5 flex items-center justify-between px-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#1E3A5F]">
              <Sparkles className="h-3.5 w-3.5 text-[#5B4FE9]" />
              剑雅高分语料流动墙（悬停暂停浏览 · 内置个人记忆库）
            </span>
            <span className="hidden text-[11px] text-slate-400 sm:inline">已收录 {SEED_DATA.collocations.length} 组地道表达</span>
          </div>
          <div className="marquee-wrap marquee-mask overflow-hidden">
            <div className="marquee-track gap-3 py-1">
              {[...marqueeItems, ...marqueeItems].map((c, idx) => (
                <div
                  key={`${c.id}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#EAE4D8] bg-[#FAF8F3] px-3.5 py-2 text-xs shadow-sm transition hover:border-[#0D9488]/50 hover:bg-white"
                >
                  <span className="font-editorial font-bold text-[#1E3A5F]">{c.phrase}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-600">{c.zh}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* Feature Pillars with 3D Tilt Spotlight */}
      <section className="grid gap-5 md:grid-cols-3">
        {[
          {
            num: '01',
            accent: 'from-[#1E3A5F] to-[#3B669C]',
            glow: 'rgba(30, 58, 95, 0.14)',
            iconBg: 'bg-[#1E3A5F]/10 text-[#1E3A5F]',
            icon: <BookOpen className="h-5 w-5" />,
            title: '大小作文彻底分离 + 原版图示',
            desc: `大作文 ${task2Count} 道真题按 8 个高频话题闯关，小作文 ${task1Count} 道配有可交互折线/饼/表/流程/地图图示，支持双栏范文并排对比。`
          },
          {
            num: '02',
            accent: 'from-[#0D9488] to-[#14B8A6]',
            glow: 'rgba(13, 148, 136, 0.16)',
            iconBg: 'bg-[#0D9488]/10 text-[#0D9488]',
            icon: <BarChart3 className="h-5 w-5" />,
            title: '本地 0-Token 体检与 3D 默写闯关',
            desc: '实时统计词数、扫描 12 类高危拼写陷阱与搭配命中率；手机端支持 3D 翻卡 + 拼写默写测验，答对即放烟花粒子，全程 0 Token。'
          },
          {
            num: '03',
            accent: 'from-[#5B4FE9] to-[#7C3AED]',
            glow: 'rgba(91, 79, 233, 0.16)',
            iconBg: 'bg-[#5B4FE9]/10 text-[#5B4FE9]',
            icon: <Sparkles className="h-5 w-5" />,
            title: '100% 逐句精改 + 定制地道全文',
            desc: 'AI 按原句序号逐句纠错与母语升格，一键替换进草稿并自动重构完整 Band 8.0 全文；支持成长曲线看板与 Obsidian 导出。'
          }
        ].map((item, idx) => (
          <RevealOnScroll key={item.num} delayMs={idx * 90}>
            <SpotlightCard tilt glowColor={item.glow} className="h-full overflow-hidden p-6">
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`} />
              <div className="mb-4 flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.iconBg}`}>
                  {item.icon}
                </div>
                <span className="font-mono text-xs font-bold tracking-widest text-slate-300">{item.num}</span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </SpotlightCard>
          </RevealOnScroll>
        ))}
      </section>

      {/* 4-Step Visual Learning Workflow */}
      <RevealOnScroll>
        <section className="card-surface p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">四步闭环 · 从审题卡壳到 Band 8.0 沉淀</h2>
              <p className="mt-1 text-xs text-slate-500">每一步均针对备考真实痛点设计，本地能解决的绝不浪费一次 Token</p>
            </div>
            <span className="rounded-full bg-[#1E3A5F]/10 px-3 py-1 text-xs font-bold text-[#1E3A5F]">
              科学备考工作流
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {[
              {
                step: 'STEP 01',
                icon: <BrainCircuit className="h-4 w-4 text-[#5B4FE9]" />,
                title: '真题逻辑链破题',
                desc: '先看本地 0 Token 逻辑链；仍卡壳时可按需呼出 AI 破题，直接生成首尾段蓝图与英文例证。'
              },
              {
                step: 'STEP 02',
                icon: <PenTool className="h-4 w-4 text-[#1E3A5F]" />,
                title: '限时写作 + 本地排雷',
                desc: '40/20 分钟倒计时、目标词数进度条、12 类拼写黑名单与搭配高亮实时反馈。'
              },
              {
                step: 'STEP 03',
                icon: <Sparkles className="h-4 w-4 text-[#7C3AED]" />,
                title: '逐句精改 + 地道全文',
                desc: '一句不漏输出原句/纠错/母语升格对照与四维诊断，并生成完整多段高分全文一键载入。'
              },
              {
                step: 'STEP 04',
                icon: <Layers className="h-4 w-4 text-[#0D9488]" />,
                title: '3D 复习 & Obsidian 导出',
                desc: '新提取搭配与生词自动进入记忆库，通勤 3D 翻卡默写巩固，一键导出 Markdown 知识库。'
              }
            ].map((w) => (
              <SpotlightCard key={w.step} className="card-paper p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold tracking-widest text-slate-400">{w.step}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white shadow-sm">{w.icon}</span>
                </div>
                <div className="mt-2.5 text-sm font-extrabold text-slate-900">{w.title}</div>
                <p className="mt-1 leading-relaxed text-slate-600">{w.desc}</p>
              </SpotlightCard>
            ))}
          </div>
        </section>
      </RevealOnScroll>

      {/* Syllabus Showcase */}
      <RevealOnScroll>
        <SpotlightCard className="p-6 sm:p-8">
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
                {SEED_DATA.task2Topics.map((t) => {
                  const cnt = SEED_DATA.levels.filter((l) => l.task === 'Task 2' && l.topic === t).length;
                  return (
                    <span
                      key={t}
                      className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1E3A5F]/40"
                    >
                      {t} <span className="text-slate-400">· {cnt}</span>
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="card-paper p-4">
              <div className="mb-2.5 font-bold text-[#0D9488]">小作文 Task 1 · 5 大图型（{task1Count} 关，均带交互图示）</div>
              <div className="flex flex-wrap gap-1.5">
                {SEED_DATA.task1Topics.map((t) => {
                  const cnt = SEED_DATA.levels.filter((l) => l.task === 'Task 1' && l.topic === t).length;
                  return (
                    <span
                      key={t}
                      className="rounded-lg border border-teal-200/80 bg-white px-2.5 py-1 font-medium text-teal-900 shadow-sm transition hover:-translate-y-0.5 hover:border-[#0D9488]/60"
                    >
                      {t} <span className="text-teal-500">· {cnt}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </SpotlightCard>
      </RevealOnScroll>

      {/* Pricing Transparency */}
      <RevealOnScroll>
        <SpotlightCard className="p-6 sm:p-8">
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
        </SpotlightCard>
      </RevealOnScroll>
    </div>
  );
}
