// 小屏手机只显示六字站名，窄侧栏只显示图标。加载时切换为圆环。
import { SITE } from "../site.ts";
import logo from "./logo.svg?inline";

export function Wordmark({ size = 24, className = "", title = SITE.name }: { size?: number; className?: string; title?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.25em] whitespace-nowrap font-black leading-none ${className}`} style={{ fontSize: size > 20 ? 18 : "clamp(13px, 4vw, 15px)" }} aria-label={title} role="img">
      <img className="hidden shrink-0 min-[390px]:block" src={logo} alt="" width={size} height={size} />
      <span aria-hidden="true">{SITE.name}</span>
    </span>
  );
}

export function RingMark({ className = "", spinning = false }: { className?: string; spinning?: boolean }) {
  if (!spinning) return <img src={logo} alt="" className={className} />;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g style={{ transformOrigin: "12px 12px", animation: "spin-slow 1.1s linear infinite" }}>
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="42 15" />
      </g>
      <circle cx="12" cy="12" r="2.6" fill="currentColor" />
    </svg>
  );
}
