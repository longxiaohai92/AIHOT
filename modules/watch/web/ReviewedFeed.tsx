import { beijingDate } from "@aihot/contracts/time";
import { categoryLabel } from "@aihot/contracts/taxonomy";
import { reviewedReports, type ReviewedReport } from "@aihot/industry/reviewed";
import { CHECKED_ON } from "@aihot/industry/tracking";
import { EmptyState } from "@aihot/web/components/ui/Page";
import { DayHeader } from "@aihot/web/features/feed/Timeline";
import { byBeijingDay } from "@aihot/web/lib/format";
import { useLocale, useT } from "@aihot/web/lib/i18n";
import { Link } from "@aihot/web/lib/link";
import type { ReviewedFeedProps } from "@aihot/web/modules";
import { BriefRow } from "./BriefRow";

function ReadingList({ items }: { items: ReviewedReport[] }) {
  const locale = useLocale();
  const t = useT();
  const top = [...items].sort((a, b) => b.score - a.score).slice(0, 5);
  const colors = ["text-rank-1", "text-rank-2", "text-rank-3"];
  return (
    <section aria-labelledby="reviewed-highlights" className="card mb-4 bg-[radial-gradient(120%_90%_at_100%_0%,var(--hot-soft),transparent_55%)] px-3.5 pb-1 pt-2.5 lg:mb-6 lg:px-5 lg:pb-2 lg:pt-3.5">
      <div className="mb-1 flex items-center justify-between">
        <h2 id="reviewed-highlights" className="flex items-center gap-2 text-ui-body-sm font-semibold text-ink">
          <span className="size-2 rounded-full bg-hot" aria-hidden="true" />{t("本期热点", "Reading highlights")}
        </h2>
        <span className="text-ui-caption-lg text-ink-3">{t("按参考评分排序", "By reference score")}</span>
      </div>
      <ol>
        {top.map((item, i) => (
          <li key={item.url} className={i >= 3 ? "max-sm:hidden" : undefined}>
            <a href={item.url} target="_blank" rel="noopener noreferrer"
              className="group -mx-2 flex min-h-11 items-center gap-3 rounded-tile px-2 py-1.5 hover:bg-bg-sunk/70 sm:min-h-0 sm:py-2 touch:min-h-11">
              <span className={`num w-5 shrink-0 text-center text-ui-body font-bold ${colors[i] ?? "text-rank-rest"}`}>{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-ui-body-sm-plus font-semibold text-ink group-hover:text-accent">{item.title}</span>
              <span className="hidden w-32 truncate text-right text-ui-caption-lg text-ink-3 lg:block">{item.source}</span>
              <span className="hidden text-ui-caption-lg text-ink-3 sm:block">{categoryLabel(item.category, locale)}</span>
              <span className="num shrink-0 text-ui-label font-semibold text-ink-2">{t(`${item.score} 分`, `${item.score} pts`)}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function ReviewedFeed({ filters, selectedOnly, query }: ReviewedFeedProps) {
  const t = useT();
  const today = beijingDate(Date.now());
  const { category, channel } = filters;
  const rows = reviewedReports({ category, channel, selectedOnly, query });
  return (
    <>
      {selectedOnly && !category && channel === "all" && <ReadingList items={rows} />}
      <p className="mb-2 text-ui-caption-lg leading-relaxed text-ink-3" aria-live="polite">
        {t(`人工核对 · ${CHECKED_ON} · ${rows.length} 条。参考评分按五项加权计算，未计入实时热度。`,
          `Reviewed ${CHECKED_ON} · ${rows.length} records. Five weighted ratings, excluded from live rankings.`)}
      </p>
      {!rows.length && (
        <EmptyState title={t("本次核对范围内暂无匹配记录", "No matches in the reviewed records")}
          action={<Link to={selectedOnly ? "/" : "/all"} className="text-ui-label text-accent hover:underline">{t("清除筛选", "Clear filters")}</Link>}>
          {t("换个关键词，或清除筛选查看其他资料。", "Try another keyword or clear filters.")}
        </EmptyState>
      )}
      {byBeijingDay(rows, r => r.date).map(({ day, entries }) => (
        <section key={day} aria-label={day}>
          <DayHeader day={day} today={today} count={entries.length} />
          <ol className="lg:pt-1">
            {entries.map(item => <BriefRow key={item.url} brief={item} />)}
          </ol>
        </section>
      ))}
    </>
  );
}
