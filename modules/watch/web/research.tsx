import { useState } from "react";
import { useLoaderData } from "react-router";
import { beijingDate } from "@aihot/contracts/time";
import { BRIEF_WEIGHTS } from "@aihot/industry/briefs";
import { RESEARCH } from "@aihot/industry/research";
import { CHECKED_ON, FIELDS, matchesResearch, XRAY_TOPICS } from "@aihot/industry/tracking";
import type { Screen } from "@aihot/web/components/shell/screens";
import { Badge } from "@aihot/web/components/ui/Badge";
import { FilterSearch } from "@aihot/web/components/ui/FilterSearch";
import { ScoreLabel } from "@aihot/web/components/ui/Score";
import { PillTabs } from "@aihot/web/components/ui/Tabs";
import { DayHeader } from "@aihot/web/features/feed/Timeline";
import { byBeijingDay } from "@aihot/web/lib/format";
import { L, useT } from "@aihot/web/lib/i18n";
import { pageMeta } from "@aihot/web/lib/seo";
import { NoMatches, Source, WatchHeader } from "./Section";

const TITLE = L("技术前沿", "Research");
export const handle: Screen = { tab: "me", name: TITLE };
export function meta() {
  return pageMeta({ locale: "zh", path: "/research", title: TITLE.zh });
}
export function loader() {
  return { today: beijingDate(Date.now()) };
}

export default function ResearchPage() {
  const { today } = useLoaderData<typeof loader>();
  const t = useT();
  const [field, setField] = useState("");
  const [topic, setTopic] = useState("");
  const [query, setQuery] = useState("");
  function selectField(key: string) {
    setField(key);
    setTopic("");
  }
  const rows = RESEARCH.filter(r => matchesResearch(r, field, topic, query)).sort((a, b) => b.date.localeCompare(a.date));
  const dimensions = [t("实质分量", "Substance"), t("信息增量", "Novelty"), t("证据强度", "Evidence"), t("相关面", "Relevance"), t("可用性", "Utility")];
  return (
    <div className="pb-10">
      <WatchHeader title={t(TITLE)} category="research" />
      <PillTabs layoutId="research-field" label={t("技术方向", "Technology area")} size="sm"
        active={field} onSelect={selectField}
        items={[{ key: "", label: t("全部方向", "All areas") }, ...FIELDS.map(key => ({ key, label: key }))]} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {(!field || field === FIELDS[0]) && (
          <PillTabs layoutId="research-topic" label={t("安检图像专题", "X-ray topics")} size="xs"
            active={topic} onSelect={key => { setTopic(key); if (key) setField(FIELDS[0]); }}
            items={[{ key: "", label: t("全部专题", "All topics") }, ...XRAY_TOPICS.map(key => ({ key, label: key }))]} />
        )}
        <FilterSearch aria-label={t("检索技术资料", "Search research")} placeholder={t("标题、出处或关键词", "Title, source or keyword")}
          className="w-full lg:w-64" maxLength={120} value={query} onChange={setQuery} />
      </div>
      <p className="my-3 text-ui-caption-lg leading-relaxed text-ink-4" aria-live="polite">
        {t(`${rows.length} 条 · ${CHECKED_ON} 核对 · 参考评分采用五项加权，研发优先级单列。`, `${rows.length} records · Checked ${CHECKED_ON}. Five weighted ratings, separate from R&D priority.`)}
      </p>
      {byBeijingDay(rows, r => r.date).map(({ day, entries }) => (
        <section key={day} aria-label={day}>
          <DayHeader day={day} today={today} count={entries.length} />
          <div className="divide-y divide-line-soft lg:space-y-3 lg:divide-none lg:pt-1">
            {entries.map(item => {
              const weights = BRIEF_WEIGHTS.research;
              const score = item.ratings.reduce((n, rating, i) => n + rating * weights[i]!, 0);
              return (
                <article key={item.url} className="min-w-0 py-3.5 lg:card lg:card-hover lg:px-[18px]">
                  <header className="flex flex-wrap items-center gap-2 text-ui-caption-lg text-ink-3">
                    <Badge tone="accent">{item.field}</Badge>
                    <span>{item.kind}</span>
                    <span className="ml-auto inline-flex"><ScoreLabel score={score} reference /></span>
                  </header>
                  <h3 className="mt-2 break-words text-ui-subheading-sm font-semibold leading-relaxed text-ink">
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent">{item.title}</a>
                  </h3>
                  <p className="mt-1 text-ui-body-sm-plus leading-[1.75] text-ink-3 lg:text-ui-body">{item.fact}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-ui-caption-lg text-ink-4">
                    <Source url={item.url}>{item.source}</Source>
                    <span>{item.topics.join(" · ")}</span>
                  </div>
                  <p className="mt-1 border-t border-line-soft pt-2 text-ui-label leading-relaxed text-note">
                    <strong className="mr-2 font-semibold">{t("研发建议", "R&D follow-up")} · {item.priority}</strong>{item.action}
                  </p>
                  <details className="mt-1 text-ui-caption-lg text-ink-3">
                    <summary className="flex min-h-11 cursor-pointer items-center text-accent lg:min-h-8 touch:min-h-11">{t("原题与评分依据", "Original title and ratings")}</summary>
                    <p className="mb-1 break-words">{item.original || item.title}</p>
                    <ul className="flex flex-wrap gap-x-4 gap-y-1">
                      {dimensions.map((label, i) => <li key={label}>{label} {item.ratings[i]} × {weights[i]}</li>)}
                    </ul>
                  </details>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      {!rows.length && <NoMatches reset={() => { selectField(""); setQuery(""); }} />}
    </div>
  );
}
