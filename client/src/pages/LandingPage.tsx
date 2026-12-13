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
  BrainCircuit,
  Crown,
  Lock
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
  const marqueeItems = SEED_DATA.collocations.slice(0, 12);

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10 space-y-10">
      {/* 1. Midnight Obsidian Hero Stage */}
      <section className="obsidian-stage p-6 sm:p-10 lg:p-14">
        <div className="obsidian-grid-bg pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#5B4FE9]/30 blur-3xl animate-aurora-a" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#0D9488]/25 blur-3xl animate-aurora-b" />

        <div className="relative grid items-center gap-10 lg:grid-cols-12">
          {/* Left Hero Narrative */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-3.5 py-1.5 text-xs font-semibold text-teal-300 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-300" />
              </span>
              专为雅思 6.5–8.0 冲刺打造 · 闲置状态 0 Token 消耗
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[48px] lg:leading-[1.15]">
              像打游戏闯关一样
              <span className="text-gradient-luminous mt-1.5 block">
                攻克剑雅 {SEED_DATA.levels.length} 道写作真题
              </span>
            </h1>

            <p className="max-w-2xl text-[15px] leading-relaxed text-slate-300 sm:text-base">
              把繁琐的破题蓝图、100% 逐句地道改写、生词归类与全文范文重构交给专属 AI 考官私教。
              <strong className="text-white">大作文 ({task2Count} 关 · 8 大话题)</strong> 与{' '}
              <strong className="text-white">小作文 ({task1Count} 关 · 5 大图型)</strong>{' '}
              双区独立实战，自带交互图示与手机端 3D 翻卡默写，云端毫秒同步。
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {user ? (
                <Link
                  to={user.isActivated ? '/task2' : '/activate'}
                  className="btn-ai px-6 py-3 text-base"
                >
                  {user.isActivated ? '进入我的写作工作区' : '输入激活码立即开通'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link to="/auth?mode=register" className="btn-ai px-6 py-3 text-base">
                    邮箱验证注册 (¥9.9 开通)
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/auth"
                    className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-base font-semibold text-white backdrop-blur-md transition hover:border-white/35 hover:bg-white/15 active:scale-[0.98]"
                  >
                    已有账号登录
                  </Link>
                </>
              )}
            </div>

            {/* 4 Dark Frosted KPI Tiles */}
            <div className="grid grid-cols-2 gap-2.5 border-t border-white/10 pt-5 sm:grid-cols-4 text-xs">
              <div className="obsidian-card px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">剑雅高频真题</div>
                <div className="mt-0.5 text-base font-extrabold text-white">
                  <AnimatedNumber value={SEED_DATA.levels.length} suffix=" 关" />
                </div>
              </div>
              <div className="obsidian-card px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">逐句精改覆盖</div>
                <div className="mt-0.5 text-base font-extrabold text-teal-300">
                  <AnimatedNumber value={100} suffix="% 全句" />
                </div>
              </div>
              <div className="obsidian-card px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">地道重写目标</div>
                <div className="mt-0.5 text-base font-extrabold text-indigo-300">
                  Band <AnimatedNumber value={8.0} decimals={1} />
                </div>
              </div>
              <div className="obsidian-card px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">日常练习消耗</div>
                <div className="mt-0.5 text-base font-extrabold text-amber-300">0 Token</div>
              </div>
            </div>
          </div>

          {/* Right: Staggered Dark Floating Badges + Interactive 3-Tab Live Demo */}
          <div className="relative pt-2 sm:px-2 lg:col-span-6">
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2 sm:justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3 py-1.5 text-[11px] font-bold text-indigo-200 backdrop-blur-md animate-float-slow">
                <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
                Band 8.0 地道全文重构
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/20 px-3 py-1.5 text-[11px] font-bold text-teal-200 backdrop-blur-md animate-float-reverse">
                <Zap className="h-3.5 w-3.5 text-teal-300" />
                0 Idle Token
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md animate-float-gentle">
                <Target className="h-3.5 w-3.5 text-amber-300" />
                100% 逐句精改
              </span>
            </div>

            <SpotlightCard
              tilt
              surface="dark"
              glowColor="rgba(94, 234, 212, 0.18)"
              className="rounded-2xl border border-white/15 bg-[#121D36] p-4 text-white shadow-[0_26px_60px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-5 hover:border-white/25"
            >
              {/* Interactive 3-Tab Switcher */}
              <div className="mb-3.5 flex items-center justify-between gap-1.5 rounded-xl border border-white/10 bg-[#0B1221]/90 p-1 text-xs font-semibold">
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
                        ? 'bg-gradient-to-r from-[#5B4FE9] to-[#0D9488] text-white shadow-sm'
                        : 'text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {demoTab === 'polish' && (
                <div className="animate-page-enter space-y-2.5 text-xs">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded bg-indigo-500/30 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
                        第 1 段 · 第 1 句
                      </span>
                      <span className="rounded-full bg-teal-400/20 px-2 py-0.5 text-[10px] font-bold text-teal-300">
                        Band 6.0 → 8.0
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="rounded-lg border-l-2 border-l-rose-400 bg-rose-500/10 px-2.5 py-1.5 font-editorial text-rose-200 line-through">
                        Nowadays, many people think governments should spend more money on public transport.
                      </div>
                      <div className="rounded-lg border-l-2 border-l-teal-400 bg-teal-500/15 px-2.5 py-2 font-editorial font-semibold leading-relaxed text-teal-100">
                        Contemporary discourse increasingly debates whether fiscal resources should be allocated to upgrading public transit systems.
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <span className="rounded bg-indigo-400/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-200">
                        spend money → allocate fiscal resources
                      </span>
                      <span className="rounded bg-indigo-400/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-200">
                        public transport → public transit systems
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
                      精讲：去掉口语化起手式，改用名词化结构与财政配置高频学术搭配，语域立刻达到考官高分标准。
                    </p>
                  </div>
                </div>
              )}

              {demoTab === 'scores' && (
                <div className="animate-page-enter space-y-3 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3.5">
                    <div>
                      <div className="text-[11px] font-bold text-teal-300">考官实时预估报告</div>
                      <div className="mt-0.5 text-sm font-extrabold text-white">Task 2 · 政府与公共交通</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">已提取 6 组地道搭配同步至个人记忆库</div>
                    </div>
                    <div className="rounded-xl bg-gradient-to-br from-[#5B4FE9] to-[#0D9488] px-4 py-2 text-center text-white shadow-md">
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
                      <div key={d.k} className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                        <div className="flex items-center justify-between font-semibold text-slate-200">
                          <span>{d.k}</span>
                          <span className="font-extrabold text-teal-300">{d.v.toFixed(1)}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-teal-300"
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
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                    <div className="font-bold text-white">选项 1：自带 AI 接口（0 站内积分）</div>
                    <p className="mt-1 leading-relaxed text-slate-300">
                      绑定自己的 DeepSeek / Gemini / OpenAI / Ollama Key，AES-256 加密托管，随用随调不花网站积分。
                    </p>
                  </div>
                  <div className="rounded-xl border border-teal-400/30 bg-gradient-to-br from-teal-500/15 to-indigo-500/15 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-teal-300">选项 2：网站官方直连接口（1 积分 = ¥1）</span>
                      <span className="rounded-full bg-teal-400/20 px-2 py-0.5 text-[10px] font-bold text-teal-200">
                        国内免折腾
                      </span>
                    </div>
                    <p className="mt-1 leading-relaxed text-slate-200">
                      逐句精改+地道全文仅 {fenToYuan(prices?.gradeFen ?? 50)} 积分、破题 {fenToYuan(prices?.brainstormFen ?? 30)} 积分；相同内容命中缓存 <strong className="text-amber-300">0 积分</strong>。
                    </p>
                  </div>
                </div>
              )}
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* 2. Collocation Marquee Strip */}
      <RevealOnScroll>
        <section className="card-surface overflow-hidden py-4 px-2 sm:px-4">
          <div className="mb-2.5 flex items-center justify-between px-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#1E3A5F]">
              <Sparkles className="h-3.5 w-3.5 text-[#5B4FE9]" />
              剑雅高分语料流动墙（悬停暂停浏览 · 均已内置个人记忆库）
            </span>
            <span className="hidden text-[11px] text-slate-400 sm:inline">已收录 {SEED_DATA.collocations.length} 组地道表达</span>
          </div>
          <div className="marquee-wrap marquee-mask overflow-hidden">
            <div className="marquee-track gap-3 py-1">
              {[...marqueeItems, ...marqueeItems].map((c, idx) => (
                <div
                  key={`${c.id}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#EAE4D8] bg-[#FAF8F3] px-3.5 py-2 text-xs shadow-sm transition hover:border-[#0D9488]/60 hover:bg-white"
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

      {/* 3. Asymmetric 12-Column Apple-Style Bento Feature Showcase */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Bento 1: Wide Ceramic Card */}
        <RevealOnScroll delayMs={0} className="lg:col-span-7">
          <SpotlightCard tilt glowColor="rgba(91, 79, 233, 0.14)" className="flex h-full flex-col justify-between overflow-hidden p-6 sm:p-7">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#5B4FE9] via-[#7C3AED] to-[#0D9488]" />
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-[#5B4FE9]">
                  <Sparkles className="h-3.5 w-3.5" />
                  核心 AI 精批引擎
                </span>
                <span className="font-mono text-xs font-bold text-slate-300">01</span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">100% 逐句精改 + Band 8.0 定制全文</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                逐句拆解你作文里的每一句话，同步给出「原句 → 基础纠错 → 母语地道升格」与详尽中文精讲，并保留你的核心立场重构完整多段式 Band 8.0 全文。
              </p>
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-3 text-[11px]">
              <div className="rounded-xl border-l-2 border-l-rose-400 bg-rose-50/70 p-2.5 text-rose-800">
                <div className="font-bold">01 原句诊断</div>
                <div className="mt-0.5 text-rose-600">精准定位中式语序与硬伤</div>
              </div>
              <div className="rounded-xl border-l-2 border-l-amber-400 bg-amber-50/70 p-2.5 text-amber-900">
                <div className="font-bold">02 语法纠错</div>
                <div className="mt-0.5 text-amber-700">修复时态、单复数与冠词</div>
              </div>
              <div className="rounded-xl border-l-2 border-l-[#0D9488] bg-teal-50/80 p-2.5 text-[#0B6B63]">
                <div className="font-bold">03 地道全文</div>
                <div className="mt-0.5 text-[#0D9488]">一键替换草稿并双栏对照</div>
              </div>
            </div>
          </SpotlightCard>
        </RevealOnScroll>

        {/* Bento 2: Deep Obsidian Contrast Card */}
        <RevealOnScroll delayMs={80} className="lg:col-span-5">
          <SpotlightCard
            tilt
            surface="dark"
            glowColor="rgba(45, 212, 191, 0.2)"
            className="flex h-full flex-col justify-between p-6 sm:p-7"
          >
            <div className="obsidian-grid-bg pointer-events-none absolute inset-0 opacity-45" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-400/15 px-3 py-1 text-xs font-bold text-teal-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  闲置 0 Token 架构
                </span>
                <span className="font-mono text-xs font-bold text-slate-600">02</span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-white">双模式自由切换 · 绝不浪费 1 分钱</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                选关、计时、拼写陷阱扫描与 3D 翻卡复习全程本地运行（0 消耗）。支持自带 Key（0 站内积分）或官方 1:1 透明积分直连。
              </p>
            </div>
            <div className="relative mt-5 flex flex-wrap gap-2 text-[11px]">
              <span className="obsidian-card px-3 py-1.5 font-semibold text-teal-200">AES-256 密钥托管</span>
              <span className="obsidian-card px-3 py-1.5 font-semibold text-indigo-200">SHA-256 命中缓存 0 费</span>
            </div>
          </SpotlightCard>
        </RevealOnScroll>

        {/* Bento 3: Teal-Tinted Task 1 Diagrams Card */}
        <RevealOnScroll delayMs={140} className="lg:col-span-5">
          <SpotlightCard tilt glowColor="rgba(13, 148, 136, 0.16)" className="flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-teal-50/75 via-white to-white p-6 sm:p-7">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0D9488] to-[#14B8A6]" />
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100/80 px-3 py-1 text-xs font-bold text-[#0D9488]">
                  <BarChart3 className="h-3.5 w-3.5" />
                  独立双工作区
                </span>
                <span className="font-mono text-xs font-bold text-slate-300">03</span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">大作文 + 小作文原生交互图示</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                大作文 {task2Count} 关按 8 大话题分类；小作文 {task1Count} 关内置折线图、柱状图、饼图、表格、流程图与前后对比地图 SVG 放大镜。
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-semibold">
              {SEED_DATA.task1Topics.map((t) => (
                <span key={t} className="rounded-lg border border-teal-200 bg-white px-2.5 py-1 text-teal-800">
                  {t}
                </span>
              ))}
            </div>
          </SpotlightCard>
        </RevealOnScroll>

        {/* Bento 4: Wide Ceramic Memory & Analytics Card */}
        <RevealOnScroll delayMs={200} className="lg:col-span-7">
          <SpotlightCard tilt glowColor="rgba(30, 58, 95, 0.14)" className="flex h-full flex-col justify-between overflow-hidden p-6 sm:p-7">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1E3A5F] to-[#3B669C]" />
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E3A5F]/10 px-3 py-1 text-xs font-bold text-[#1E3A5F]">
                  <BookOpen className="h-3.5 w-3.5" />
                  闭环记忆与档案看板
                </span>
                <span className="font-mono text-xs font-bold text-slate-300">04</span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">3D 翻卡默写闯关 + Band 成长曲线 &amp; Obsidian 导出</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                批改提取的地道搭配与生词自动沉淀进个人记忆库；支持手机端 3D 翻卡与拼写默写（答对触发粒子烟花），档案页一键导出 Obsidian Markdown。
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="card-paper px-3 py-1.5 text-slate-700">3D 正反立体翻卡</span>
              <span className="card-paper px-3 py-1.5 text-slate-700">Band 渐变趋势曲线</span>
              <span className="card-paper px-3 py-1.5 text-slate-700">28 天写作热力格</span>
              <span className="card-paper px-3 py-1.5 text-[#1E3A5F]">Obsidian (.md) 一键导出</span>
            </div>
          </SpotlightCard>
        </RevealOnScroll>
      </section>

      {/* 4. 4-Step Connected Learning Journey */}
      <RevealOnScroll>
        <section className="card-surface p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">四步闭环 · 从审题卡壳到 Band 8.0 沉淀</h2>
              <p className="mt-1 text-xs text-slate-500">每一步均围绕考场实战节奏打磨，本地能完成绝不额外耗费 Token</p>
            </div>
            <span className="rounded-full bg-[#0B1221] px-3 py-1 text-xs font-bold text-teal-300">
              科学备考工作流
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {[
              {
                step: 'STEP 01',
                icon: <BrainCircuit className="h-4 w-4 text-[#5B4FE9]" />,
                title: '真题逻辑链破题',
                desc: '先用本地 0 Token 逻辑链搭框架；需要时一键呼出 AI 破题，生成首尾段蓝图与英文例证。'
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
                desc: '一句不漏输出原句/纠错/母语升格对照与四维诊断，并生成完整多段高分全文。'
              },
              {
                step: 'STEP 04',
                icon: <Layers className="h-4 w-4 text-[#0D9488]" />,
                title: '3D 复习 & Obsidian 导出',
                desc: '搭配与生词自动沉淀记忆库，手机端 3D 翻卡默写，一键导出 Markdown 长期笔记。'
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

      {/* 5. Syllabus + 2-Card High-Contrast Pricing Showcase */}
      <RevealOnScroll>
        <section className="grid gap-5 lg:grid-cols-12">
          {/* Left: Dark Obsidian Membership Pass */}
          <SpotlightCard
            tilt
            surface="dark"
            glowColor="rgba(245, 158, 11, 0.2)"
            className="metallic-pass rounded-[26px] border border-amber-300/25 p-6 text-white sm:p-8 lg:col-span-5 flex flex-col justify-between"
          >
            <div className="obsidian-grid-bg pointer-events-none absolute inset-0 opacity-40" />
            <div className="relative space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-200">
                  <Crown className="h-3.5 w-3.5" />
                  永久会员通行证
                </span>
                <span className="text-xs text-slate-400">无月费无订阅</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-amber-300">
                  ¥{fenToYuan(sitePublic?.activationPriceFen ?? 990)}
                </span>
                <span className="text-xs text-slate-300">一次开通 · 永久使用本地全套功能</span>
              </div>
              <ul className="space-y-2.5 pt-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-300" />
                  <span>{task2Count} 关大作文 + {task1Count} 关带图小作文全部真题与范文</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-300" />
                  <span>个人记忆库、3D 翻卡默写、双栏对照与 Obsidian 导出</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-300" />
                  <span>支持随时接入自己的 AI Key（站内 0 积分无限用）</span>
                </li>
              </ul>
            </div>
            <div className="relative mt-6 pt-4 border-t border-white/10">
              <Link
                to={user ? (user.isActivated ? '/task2' : '/activate') : '/auth?mode=register'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-300 px-4 py-2.5 text-sm font-extrabold text-[#0B1221] shadow-md transition hover:brightness-105"
              >
                <Lock className="h-4 w-4" />
                {user?.isActivated ? '已激活 · 进入工作室' : '立即注册或激活通行证'}
              </Link>
            </div>
          </SpotlightCard>

          {/* Right: Syllabus + 1:1 Transparent AI Rates */}
          <SpotlightCard className="p-6 sm:p-8 lg:col-span-7 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-slate-900">1:1 透明 AI 积分定价 · 真题话题全覆盖</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-[#5B4FE9]">
                  <Coins className="h-3.5 w-3.5" />1 积分 = ¥1
                </span>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 text-xs">
                {[
                  { name: 'AI 逐句精改 + 定制地道全文', cost: `${fenToYuan(prices?.gradeFen ?? 50)} 积分/次`, hot: true },
                  { name: '按指定方向重写全文范文', cost: `${fenToYuan(prices?.modelFen ?? 50)} 积分/次`, hot: false },
                  { name: 'AI 深度破题蓝图 / 错题清单', cost: `${fenToYuan(prices?.brainstormFen ?? 30)} 积分/次`, hot: false },
                  { name: '搭配 3 句型造句 / 命中缓存', cost: `${fenToYuan(prices?.collocFen ?? 20)} / 0 积分`, hot: false }
                ].map((r) => (
                  <div
                    key={r.name}
                    className={`flex items-center justify-between rounded-xl border p-3 ${
                      r.hot ? 'border-[#5B4FE9]/35 bg-indigo-50/70' : 'border-slate-200/80 bg-[#FAF8F3]'
                    }`}
                  >
                    <span className="font-semibold text-slate-700">{r.name}</span>
                    <span className={`font-extrabold ${r.hot ? 'text-[#5B4FE9]' : 'text-slate-900'}`}>{r.cost}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-paper p-4 text-xs space-y-2.5">
              <div className="font-bold text-[#1E3A5F]">大作文 8 大高频话题图谱（{task2Count} 关）</div>
              <div className="flex flex-wrap gap-1.5">
                {SEED_DATA.task2Topics.map((t) => {
                  const cnt = SEED_DATA.levels.filter((l) => l.task === 'Task 2' && l.topic === t).length;
                  return (
                    <span key={t} className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 font-medium text-slate-700">
                      {t} <span className="text-slate-400">· {cnt}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#0D9488]" />
              <span>{sitePublic?.purchaseGuideText || '注册后输入站长签发的一次性 VIP 激活码即可解锁全站功能。'}</span>
            </div>
          </SpotlightCard>
        </section>
      </RevealOnScroll>
    </div>
  );
}
