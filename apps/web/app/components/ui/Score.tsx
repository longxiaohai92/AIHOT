import { ITEM_COPY } from "@aihot/site";
import { useT } from "../../lib/i18n";

/**
 * The AI score as a small pill, tinted by tier instead of drawn as a bar: strong picks (85+) in a wash of
 * warm red, solid ones (70+) in the accent, the rest as quiet text. The score itself is unchanged.
 */
const TIERS = [
  { min: 85, className: "bg-hot/10 text-hot ring-hot/25" },
  { min: 70, className: "bg-accent-soft text-accent ring-accent/20" },
  { min: 0, className: "text-ink-4 ring-line-soft" },
];

/** The score readers see: none when the site keeps scores from them. */
export function shownScore(score: number | null): number | null {
  return ITEM_COPY.showScore ? score : null;
}

/** "AI 评分 · 88" on desktop cards; `compactOnPhone` keeps only the number (phones). */
export function ScoreLabel({ score, compactOnPhone = false, reference = false }: { score: number | null; compactOnPhone?: boolean; reference?: boolean }) {
  const t = useT();
  const shown = shownScore(score);
  if (shown === null) return null;
  const value = Math.round(shown);
  const label = reference ? t("参考评分", "Reference score") : t("AI 评分", "AI score");
  const tier = TIERS.find((level) => value >= level.min)!;
  return (
    <span
      title={`${label} ${value}/100`}
      aria-label={t(`${label} ${value} 分`, `${label}: ${value} out of 100`)}
      className={`inline-flex h-[20px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 ring-1 ring-inset ${tier.className}`}
    >
      <span className={`${compactOnPhone ? "hidden lg:inline-flex" : "inline-flex"} items-center gap-1.5`}>
        {/* The nudges center the ink, not the line box: the CJK label sits ~1px low and the mono digits ~0.5px high. */}
        <span className="-translate-y-px text-ui-caption-sm font-medium leading-none opacity-80">{label}</span>
        <span className="h-2.5 w-px bg-current opacity-25" aria-hidden="true" />
      </span>
      <span className="mono translate-y-[0.5px] text-ui-caption-lg font-bold leading-none tabular-nums">{value}</span>
    </span>
  );
}
