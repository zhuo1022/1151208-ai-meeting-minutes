import Link from "next/link";

export const BRAND_NAME = "AI會議紀錄小幫手";

/** 品牌圖示：朱紅圓角方塊＋白色聲波（跟 src/app/icon.svg 同一個圖形） */
export function BrandMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="var(--color-accent)" />
      <g stroke="#fff" strokeWidth="6" strokeLinecap="round">
        <line x1="16" y1="26" x2="16" y2="38" />
        <line x1="24" y1="19" x2="24" y2="45" />
        <line x1="32" y1="13" x2="32" y2="51" />
        <line x1="40" y1="21" x2="40" y2="43" />
        <line x1="48" y1="27" x2="48" y2="37" />
      </g>
    </svg>
  );
}

/** 品牌標誌：圖示＋字標 */
export function Logo({
  href = "/",
  compact = false,
  tone = "dark",
}: {
  href?: string;
  compact?: boolean;
  /** dark：深色字（淺底用）；light：淺色字（深底用） */
  tone?: "dark" | "light";
}) {
  return (
    <Link href={href} className="group inline-flex min-w-0 items-center gap-2.5" aria-label={`${BRAND_NAME} 首頁`}>
      <BrandMark className="h-8 w-8 shrink-0 -rotate-3 drop-shadow-sm transition group-hover:rotate-0" />
      {!compact && (
        <span
          className={`truncate font-serif text-base font-bold tracking-wide sm:text-lg ${
            tone === "light" ? "text-paper" : "text-ink"
          }`}
        >
          {BRAND_NAME}
        </span>
      )}
    </Link>
  );
}

/** 動態聲波（裝飾用） */
export function Waveform({
  bars = 28,
  className = "",
  barClassName = "bg-accent",
  playing = true,
}: {
  bars?: number;
  className?: string;
  barClassName?: string;
  playing?: boolean;
}) {
  return (
    <div className={`flex items-center gap-[3px] ${className}`} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => {
        // 用固定公式產生高低起伏，避免每次 render 都不同（hydration 才會一致）
        const h = 30 + Math.round(Math.abs(Math.sin(i * 1.7) * 50 + Math.cos(i * 0.6) * 20));
        return (
          <span
            key={i}
            className={`w-[3px] origin-center rounded-full ${barClassName} ${playing ? "animate-wave" : ""}`}
            style={{ height: `${Math.min(100, h)}%`, animationDelay: `${(i % 9) * 0.09}s` }}
          />
        );
      })}
    </div>
  );
}
