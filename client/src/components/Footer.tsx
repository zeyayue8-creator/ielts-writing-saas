import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, Database } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200/80 bg-white/80 pb-20 pt-8 text-xs text-slate-500 md:pb-8">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <span>剑雅写作闯关工作室</span>
            <span className="rounded bg-[#0D9488]/10 px-2 py-0.5 text-[11px] font-semibold text-[#0D9488]">
              0 Idle Token 架构
            </span>
          </div>
          <p className="max-w-xl leading-relaxed">
            浏览真题、计时模拟、拼写诊断与记忆库闪卡全程本地运行（0 Token）；仅在您主动点击紫色 AI 按钮时按需触发，1 积分 = ¥1.00 人民币，支持自带 API Key（0 站内消费）。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-slate-600">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" />
            AES-256 密钥加密
          </span>
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-[#5B4FE9]" />
            SHA-256 重复缓存 0 费
          </span>
          <span className="inline-flex items-center gap-1">
            <Database className="h-3.5 w-3.5 text-[#1E3A5F]" />
            Obsidian Markdown 导出
          </span>
          <Link to="/" className="font-medium text-[#1E3A5F] hover:underline">
            平台说明
          </Link>
        </div>
      </div>
    </footer>
  );
}
