import { useState } from "react";
import { useLoaderData } from "react-router";
import { beijingDate, beijingMidnight } from "@aihot/contracts/time";
import { STANDARDS } from "@aihot/industry/standards";
import { CHECKED_ON, FIELDS, matchesQuery, matchesStandard, PENDING_CODE, STANDARD_LEVELS, STANDARD_PORTALS, standardRows } from "@aihot/industry/tracking";
import type { Screen } from "@aihot/web/components/shell/screens";
import { Badge } from "@aihot/web/components/ui/Badge";
import { Select } from "@aihot/web/components/ui/Controls";
import { FilterSearch } from "@aihot/web/components/ui/FilterSearch";
import { PillTabs } from "@aihot/web/components/ui/Tabs";
import { L, useT, zh } from "@aihot/web/lib/i18n";
import { pageMeta } from "@aihot/web/lib/seo";
import { NoMatches, Source, WatchHeader } from "./Section";

const TITLE = L("标准追踪", "Standards");
export const handle: Screen = { tab: "me", name: TITLE };

export function meta() {
  return pageMeta({ locale: "zh", path: "/standards", title: TITLE.zh });
}
export function loader() {
  return { today: beijingDate(Date.now()) };
}

const local = STANDARD_LEVELS[2];
const regions = [...new Set(STANDARDS.filter(s => s.level === local).map(s => s.region))];

export default function StandardsPage() {
  const t = useT();
  const { today } = useLoaderData<typeof loader>();
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [region, setRegion] = useState("");
  const [field, setField] = useState("");
  const rows = standardRows(STANDARDS, today);
  const options = [...new Set(rows.map(s => s.status))];
  const visible = rows.filter(r => matchesStandard(r, level, status, region, field, query));
  const upcoming = visible.filter(s => s.status === zh("即将实施") && s.effective).sort((a, b) => a.effective.localeCompare(b.effective));
  const nextDate = upcoming[0]?.effective;
  const nextCount = upcoming.filter(s => s.effective === nextDate).length;
  const daysLeft = nextDate ? (beijingMidnight(nextDate).getTime() - beijingMidnight(today).getTime()) / 86_400_000 : 0;
  const showPending = (!level || level === STANDARD_LEVELS[1]) && !status && !region && (!field || field === FIELDS[0]) && matchesQuery(query, PENDING_CODE, zh("图像智能分析"));
  function reset() {
    setQuery(""); setLevel(""); setStatus(""); setRegion(""); setField("");
  }
  return (
    <div className="pb-10">
      <WatchHeader title={t(TITLE)} category="standards" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs layoutId="standards-level" label={t("标准层级", "Level")} size="sm" active={level}
          onSelect={key => { setLevel(key); setRegion(""); }}
          items={[{ key: "", label: t("全部", "All"), count: rows.length }, ...STANDARD_LEVELS.map(key => ({
            key, label: key, count: rows.filter(s => s.level === key).length,
          }))]} />
        <FilterSearch aria-label={t("搜索标准", "Search standards")} placeholder={t("标准号、名称或地区", "Number, name or region")}
          value={query} onChange={setQuery} className="w-full lg:w-64" maxLength={120} />
      </div>
      <div className="my-3 flex flex-wrap items-center gap-2">
        <Select aria-label={t("标准状态", "Status")} value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">{t("全部状态", "All statuses")}</option>
          {options.map(s => <option key={s}>{s}</option>)}
        </Select>
        <Select aria-label={t("设备方向", "Equipment")} value={field} onChange={e => setField(e.target.value)}>
          <option value="">{t("全部方向", "All areas")}</option>
          {FIELDS.map(f => <option key={f}>{f}</option>)}
        </Select>
        {(!level || level === local) && (
          <Select aria-label={t("适用地区", "Region")} value={region} onChange={e => setRegion(e.target.value)}>
            <option value="">{t("全部地区", "All regions")}</option>
            {regions.map(r => <option key={r}>{r}</option>)}
          </Select>
        )}
        <span aria-live="polite" className="text-ui-caption-lg text-ink-4">
          {t(`${visible.length} 项 · ${CHECKED_ON} 核对，非全量目录`, `${visible.length} records · Selected entries checked on ${CHECKED_ON}`)}
        </span>
      </div>
      {nextDate && (
        <div className="mb-3 flex flex-wrap items-center gap-x-3 rounded-control bg-accent-soft px-3 py-2 text-ui-label leading-relaxed text-accent">
          <strong>{t(`下次实施 ${nextDate}`, `Next effective date: ${nextDate}`)}</strong>
          <span>{t(`${nextCount} 项 · 还有 ${daysLeft} 天`,
            `${nextCount} standards · ${daysLeft} days left`)}</span>
        </div>
      )}
      {showPending && (
        <div className="mb-2 flex flex-wrap items-center gap-x-2 text-ui-caption-lg text-ink-3">
          <Source url={STANDARD_PORTALS[STANDARD_LEVELS[1]]}>{PENDING_CODE}</Source>
          <span>{t("图像智能分析相关线索，待核实官方题录，未计入题录总数。", "Image analysis lead awaiting official confirmation. Excluded from the totals.")}</span>
        </div>
      )}
      <div className="divide-y divide-line-soft lg:space-y-3 lg:divide-none">
        {visible.map(s => {
          const future = s.status === zh("即将实施");
          const other = rows.find(row => row.code === (s.next || s.replaces));
          return (
            <article key={s.code} className="py-3 lg:card lg:card-hover lg:px-[18px]">
              <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-ui-caption-lg text-ink-3">
                <span className="mono text-ui-body-sm font-semibold text-ink">{s.code}</span>
                <Badge tone={future ? "amber" : s.status === zh("现行") ? "accent" : "neutral"}>{s.status}</Badge>
                <span>{s.level} · {s.region} · {s.field}</span>
              </header>
              <h2 className="mt-1.5 text-ui-subheading-sm font-semibold leading-relaxed text-ink">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent">{s.name}</a>
              </h2>
              <div className="mt-1 flex flex-wrap gap-x-5 text-ui-label leading-loose text-ink-3">
                {s.issued && <span>{t("发布", "Published")} <time dateTime={s.issued}>{s.issued}</time></span>}
                {s.effective && <span>{t("实施", "Effective")} <time dateTime={s.effective}>{s.effective}</time></span>}
                {s.replaces && <span>{future ? t("将代替", "Will replace") : t("代替关系", "Replaces")} {s.replaces}</span>}
                {s.next && <span>{t("后续版本", "Successor")} {s.next} · {s.nextDate}</span>}
              </div>
              {s.needsReview && <p className="text-ui-label text-hot">{t("已到原定实施日，请复核两版的最新状态。", "The scheduled change date has passed. Recheck both editions.")}</p>}
              {s.note && <p className="mt-1 text-ui-label text-note">{s.note}</p>}
              <div className="mt-1 flex flex-wrap items-center gap-x-5">
                <Source url={s.url}>{s.source}</Source>
                {other && <Source url={other.url}>{t(`对照 ${other.code}`, `Compare ${other.code}`)}</Source>}
              </div>
            </article>
          );
        })}
      </div>
      {!visible.length && !showPending && <NoMatches reset={reset} />}
      <footer className="mt-4 flex flex-wrap items-center gap-x-5 border-t border-line-soft pt-2 text-ui-caption-lg text-ink-4">
        <span>{t("到官方平台补查", "Check the official catalogues")}</span>
        {STANDARD_LEVELS.map(key => <Source key={key} url={STANDARD_PORTALS[key]}>{key}</Source>)}
      </footer>
    </div>
  );
}
