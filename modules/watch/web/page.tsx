import { useLayoutEffect, useRef, useState } from "react";
import { useLoaderData, useSearchParams } from "react-router";
import { categoryLabel } from "@aihot/contracts/taxonomy";
import { beijingDate } from "@aihot/contracts/time";
import { BRIEFS } from "@aihot/industry/briefs";
import { COMPANIES } from "@aihot/industry/companies";
import { IconArrowRight, IconArrowUpRight, IconChevronDown } from "@aihot/web/components/icons";
import { PhoneBar } from "@aihot/web/components/shell/PhoneBar";
import type { Screen } from "@aihot/web/components/shell/screens";
import { Badge } from "@aihot/web/components/ui/Badge";
import { buttonClass } from "@aihot/web/components/ui/Controls";
import { IntentLink } from "@aihot/web/components/ui/IntentLink";
import { EmptyState } from "@aihot/web/components/ui/Page";
import { ScoreLabel } from "@aihot/web/components/ui/Score";
import { PillTabs } from "@aihot/web/components/ui/Tabs";
import { DayHeader } from "@aihot/web/features/feed/Timeline";
import { byBeijingDay } from "@aihot/web/lib/format";
import { L, useLocale, useT, zh } from "@aihot/web/lib/i18n";
import { Link } from "@aihot/web/lib/link";
import { listPath, pageMeta } from "@aihot/web/lib/seo";

const TITLE = L("友商追踪", "Company watch");
const BACK = { to: "/more", label: L("我的", "Me") };
export const handle: Screen = { tab: "me", name: TITLE };

export function meta() {
  return pageMeta({ locale: "zh", path: "/watch", title: TITLE.zh });
}

// Keep the procurement search cutoff identical on the server and during hydration.
export function loader() {
  return { today: beijingDate(Date.now()) };
}

type Company = (typeof COMPANIES)[number];
type Brief = (typeof BRIEFS)[number];

function CompanyFilter({ selected, stage }: { selected?: Company; stage: string }) {
  const t = useT();
  const [expanded, setExpanded] = useState(false);
  const row = useRef<HTMLElement>(null);
  // Keep a deep-linked company in view without moving the page vertically.
  useLayoutEffect(() => {
    const box = row.current;
    const current = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !current || expanded || box.scrollWidth <= box.clientWidth) return;
    const left = current.offsetLeft;
    if (left < box.scrollLeft || left + current.offsetWidth > box.scrollLeft + box.clientWidth) {
      box.scrollLeft = left - (box.clientWidth - current.offsetWidth) / 2;
    }
  }, [selected, expanded]);
  const options = [{ id: "", name: t("全部友商", "All companies"), legal: undefined }, ...COMPANIES];
  return (
    <div className="flex items-start">
      <nav
        ref={row} id="company-list" aria-label={t("按友商筛选", "Filter by company")}
        className={`relative flex min-w-0 gap-1 lg:flex-wrap ${expanded ? "flex-wrap" : "scrollbar-none overflow-x-auto"}`}
      >
        {options.map(c => {
          const active = c.id === (selected?.id ?? "");
          return (
            <Link key={c.id} to={listPath("/watch", { company: c.id, stage })} title={c.legal} replace preventScrollReset
              onClick={() => setExpanded(false)} aria-current={active ? "page" : undefined}
              className={`inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-ui-label font-medium transition-colors lg:h-8 touch:h-11 ${active ? "bg-accent-soft text-accent" : "text-ink-3 hover:bg-bg-sunk hover:text-ink"}`}
            >
              {c.name}
            </Link>
          );
        })}
      </nav>
      <button type="button" aria-controls="company-list" aria-expanded={expanded}
        aria-label={expanded ? t("收起友商名录", "Collapse company list") : t("展开友商名录", "Show all companies")}
        onClick={() => setExpanded(!expanded)}
        className="relative grid size-11 shrink-0 place-items-center text-ink-3 lg:hidden"
      >
        {!expanded && <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-full w-4 bg-linear-to-l from-bg to-transparent" />}
        <IconChevronDown className={`turn ${expanded ? "-rotate-180" : ""}`} size={16} />
      </button>
    </div>
  );
}

function SourceLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-0.5 text-ui-label font-medium text-accent hover:underline lg:min-h-8 touch:min-h-11">
      {label}<IconArrowUpRight size={14} />
    </a>
  );
}

function CompanyProfile({ company }: { company: Company }) {
  const t = useT();
  const { today } = useLoaderData<typeof loader>();
  const patents = listPath("https://patents.google.com/", { assignee: company.legal, country: "CN", type: "PATENT", after: "publication:20251231", sort: "new" });
  const procurement = listPath("https://search.ccgp.gov.cn/bxsearch", {
    searchtype: 2, page_index: 1, timeType: 6, start_time: "2026:01:01", end_time: today.replaceAll("-", ":"),
    searchchannel: 0, dbselect: "bidx", kw: company.legal, bidSort: 0, pinMu: 0, bidType: 0,
  });
  return (
    <details className="group/profile mt-1 rounded-control bg-bg-sunk px-3 lg:mt-3">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-ui-label text-ink-2 [&::-webkit-details-marker]:hidden">
        <span className="truncate font-medium">{company.legal}</span>
        <span className="ml-auto shrink-0 text-accent">{t("核验与检索", "Verify and search")}</span>
        <IconChevronDown size={14} className="turn shrink-0 group-open/profile:-rotate-180" />
      </summary>
      <p className="text-ui-label leading-relaxed text-ink-3">{company.note}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 pb-3">
        <SourceLink href={company.evidence} label={t("核名依据", "Identity source")} />
        <IntentLink to={listPath("/all", { q: company.name })} className={buttonClass("primary", "sm")}>
          {t("站内动态", "News")}<IconArrowRight size={14} />
        </IntentLink>
        <SourceLink href={patents} label={t("Google 专利", "Google Patents")} />
        <SourceLink href={procurement} label={t("中国政府采购网", "China Government Procurement")} />
      </div>
    </details>
  );
}

function BriefRow({ brief }: { brief: Brief }) {
  const t = useT();
  const locale = useLocale();
  const company = COMPANIES.find(c => c.id === brief.company)!;
  const urgency = {
    P0: t("本周核对", "Review this week"),
    P1: t("近期评审", "Review soon"),
    P2: t("持续跟踪", "Monitor"),
  };
  const tone = { P0: "hot", P1: "accent", P2: "neutral" } as const;
  return (
    // The sample has publication dates only. Use the stage in the desktop rail in place of a time.
    <li className="group/slot bleed lg:mx-0 lg:px-0">
      <article className="grid grid-cols-[minmax(0,1fr)] border-b border-line-soft py-3.5 group-last/slot:border-b-0 lg:grid-cols-[64px_22px_minmax(0,1fr)] lg:border-b-0 lg:py-0 lg:pb-3 lg:group-last/slot:pb-0">
        <span className="hidden pt-[17px] text-ui-caption-lg font-medium leading-6 text-ink-3 lg:block">{brief.kind}</span>
        <span aria-hidden="true" className="relative hidden lg:block">
          <span className="absolute -bottom-[41px] left-[10.5px] top-[29px] w-px bg-line-strong group-last/slot:hidden" />
          <span className="absolute left-[7.5px] top-[25.5px] size-[7px] rounded-full bg-accent shadow-[0_0_0_4px_var(--bg)]" />
        </span>
        <div className="relative min-w-0 lg:card lg:card-hover lg:px-[18px] lg:pb-[14px] lg:pt-[15px]">
          <header className="flex min-h-[22px] flex-wrap items-center gap-1.5 text-ui-caption-lg leading-[18px] text-ink-4 lg:gap-2">
            <span className="font-medium text-ink-2">{company.name}</span>
            <Badge tone="accent">{categoryLabel(brief.category, locale)}</Badge>
            <span className="lg:hidden">{brief.kind}</span>
            <span className="ml-auto inline-flex"><ScoreLabel score={brief.score} reference /></span>
          </header>
          <h3 className="mt-1.5 text-ui-subheading-sm font-[650] leading-[1.5] text-ink lg:mt-2 lg:leading-[1.55]">
            <a href={brief.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 after:content-[''] hover:text-accent">
              {brief.title}
            </a>
          </h3>
          <p className="mt-1 text-ui-body-sm-plus leading-[1.7] text-ink-3 lg:mt-2 lg:text-ui-body lg:leading-[1.75]">{brief.fact}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-ui-caption text-ink-4">
            <span className="inline-flex items-center gap-0.5">{brief.source}<IconArrowUpRight size={14} /></span>
            <Badge tone={tone[brief.priority]}>{brief.priority} {urgency[brief.priority]}</Badge>
          </div>
          <p className="mt-2 text-ui-label leading-[1.75] text-note lg:mt-3 lg:border-t lg:border-line-soft lg:pt-3">
            <strong className="mr-2 font-semibold">{t("研发建议", "R&D follow-up")}</strong>{brief.action}
          </p>
        </div>
      </article>
    </li>
  );
}

export default function WatchPage() {
  const t = useT();
  const { today } = useLoaderData<typeof loader>();
  const [params] = useSearchParams();
  const selected = COMPANIES.find(c => c.id === params.get("company"));
  const companyBriefs = BRIEFS.filter(b => !selected || b.company === selected.id);
  const filters = [
    { key: "", label: t("全部", "All"), kinds: [] },
    { key: "awards", label: t("中标成交", "Awards"), kinds: [zh("中标结果"), zh("成交结果")] },
    { key: "candidates", label: t("候选公示", "Candidates"), kinds: [zh("候选公示")] },
    { key: "applications", label: t("发明公开", "Applications"), kinds: [zh("发明公开")] },
    { key: "grants", label: t("发明授权", "Grants"), kinds: [zh("发明授权")] },
    { key: "news", label: t("相关动态", "Related news"), kinds: [zh("企业披露"), zh("品牌提及")] },
  ];
  const active = filters.find(f => f.key === params.get("stage")) ?? filters[0]!;
  const briefs = companyBriefs.filter(b => !active.key || active.kinds.includes(b.kind))
    .sort((a, b) => b.date.localeCompare(a.date));
  const days = byBeijingDay(briefs, brief => brief.date);
  return (
    <div className="pb-10">
      <PhoneBar back={BACK} title={t(TITLE)} />
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pb-2 pt-2 lg:pb-4 lg:pt-0">
        <h1 data-page-title="" className="text-ui-heading-lg font-semibold leading-[1.3] text-ink">{t(TITLE)}</h1>
        <div className="flex flex-wrap gap-2">
          <IntentLink to={listPath("/all", { category: "patents", q: selected?.name })} className={buttonClass("secondary", "sm")}>
            {t("站内发明专利", "Patent feed")}<IconArrowRight size={14} />
          </IntentLink>
          <IntentLink to={listPath("/all", { category: "awards", q: selected?.name })} className={buttonClass("secondary", "sm")}>
            {t("站内中标成交", "Award feed")}<IconArrowRight size={14} />
          </IntentLink>
        </div>
      </header>
      <CompanyFilter selected={selected} stage={active.key} />
      <PillTabs
        className="mt-1 lg:mt-4" layoutId="watch-stage" size="sm"
        label={t("按公告阶段筛选", "Filter by stage")} active={active.key}
        items={filters.map(({ key, label }) => ({
          key, label, to: listPath("/watch", { company: selected?.id, stage: key }), replace: true,
        }))}
      />
      {selected && <CompanyProfile company={selected} />}
      <div className="mb-3 mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-ui-caption-lg leading-relaxed text-ink-4 lg:mb-1 lg:mt-4">
        <span className="font-medium text-ink-3" aria-live="polite">
          {t(`共 ${briefs.length} 条`, `${briefs.length} ${briefs.length === 1 ? "item" : "items"}`)}
        </span>
        <span>{t("2026-12-14 人工抽样核对，参考评分按五项指标加权，满分 100 分。", "Sample reviewed on Dec 14, 2026. Reference scores combine five weighted criteria on a 100-point scale.")}</span>
      </div>
      {days.map(({ day, entries }) => (
        <section key={day} aria-label={day}>
          <DayHeader day={day} today={today} count={entries.length} />
          <ol className="lg:pt-1">
            {entries.map(brief => <BriefRow key={brief.url} brief={brief} />)}
          </ol>
        </section>
      ))}
      {!briefs.length && (
        <div className="lg:card">
          <EmptyState
            title={t("抽样记录中暂无匹配动态", "No matching briefs in this sample")}
            action={<Link to="/watch" replace className={buttonClass("secondary", "sm")}>{t("清除筛选", "Clear filters")}</Link>}
          >
            {t("可切换友商或公告阶段，也可通过站内动态和原始公告继续查询。", "Try another company or stage, or check the news feed and original notices.")}
          </EmptyState>
        </div>
      )}
    </div>
  );
}
