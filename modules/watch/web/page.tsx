import { useLoaderData, useSearchParams } from "react-router";
import { beijingDate } from "@aihot/contracts/time";
import { BRIEFS } from "@aihot/industry/briefs";
import { COMPANIES } from "@aihot/industry/companies";
import { IconArrowRight, IconArrowUpRight } from "@aihot/web/components/icons";
import { PhoneBar } from "@aihot/web/components/shell/PhoneBar";
import type { Screen } from "@aihot/web/components/shell/screens";
import { buttonClass } from "@aihot/web/components/ui/Controls";
import { IntentLink } from "@aihot/web/components/ui/IntentLink";
import { L, useT, zh } from "@aihot/web/lib/i18n";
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
    <div className="mt-3 border-t border-line-soft pt-3">
      <div className="flex flex-wrap items-center gap-x-3">
        <h3 className="text-ui-body font-semibold text-ink">{company.legal}</h3>
        <SourceLink href={company.evidence} label={t("核名依据", "Identity source")} />
      </div>
      <p className="text-ui-label leading-relaxed text-ink-3">{company.note}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
        <IntentLink to={listPath("/all", { q: company.name })} className={buttonClass("primary", "sm")}>
          {t("站内动态", "News")}<IconArrowRight size={14} />
        </IntentLink>
        <SourceLink href={patents} label={t("Google 专利", "Google Patents")} />
        <SourceLink href={procurement} label={t("中国政府采购网", "China Government Procurement")} />
      </div>
    </div>
  );
}

function BriefRow({ brief }: { brief: Brief }) {
  const t = useT();
  const company = COMPANIES.find(c => c.id === brief.company)!;
  const urgency = {
    P0: t("本周核对", "Review this week"),
    P1: t("近期评审", "Review soon"),
    P2: t("持续跟踪", "Monitor"),
  };
  const tone = { P0: "bg-hot-soft text-hot", P1: "bg-accent-soft text-accent", P2: "bg-bg-sunk text-ink-3" };
  return (
    <article className="px-4 py-4 lg:px-6 lg:py-5">
      <div className="flex flex-wrap items-center gap-x-3 text-ui-label text-ink-3">
        <time className="num" dateTime={brief.date}>{brief.date}</time>
        <span className="font-semibold text-ink">{company.name}</span>
        <span>{brief.kind}</span>
        <div className="ml-auto">
          <SourceLink href={brief.url} label={t("原文", "Source")} />
        </div>
      </div>
      <h3 className="text-ui-subheading-sm font-bold leading-relaxed text-ink">{brief.title}</h3>
      <p className="mt-1 break-words text-ui-body-sm leading-[1.8] text-ink-2">{brief.fact}</p>
      <div className="mt-3 flex items-start gap-2 border-l-2 border-line-strong pl-3 text-ui-body-sm leading-[1.75] text-ink-2">
        <span className={`num mt-0.5 shrink-0 rounded-mark px-1.5 text-ui-caption font-bold ${tone[brief.priority]}`}>
          {brief.priority} {urgency[brief.priority]}
        </span>
        <p><strong className="mr-2 font-semibold text-ink">{t("产品研发建议", "Product R&D")}</strong>{brief.action}</p>
      </div>
    </article>
  );
}

export default function WatchPage() {
  const t = useT();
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
  return (
    <div className="mx-auto max-w-[960px] pb-10">
      <PhoneBar back={BACK} title={t(TITLE)} />
      <header className="flex flex-wrap items-center justify-between gap-3 pb-5 pt-2">
        <h1 data-page-title="" className="text-ui-heading-lg font-bold text-ink">{t(TITLE)}</h1>
        <div className="flex flex-wrap gap-2">
          <IntentLink to={listPath("/all", { category: "patents", q: selected?.name })} className={buttonClass("secondary", "sm")}>
            {t("站内发明专利", "Patent feed")}<IconArrowRight size={14} />
          </IntentLink>
          <IntentLink to={listPath("/all", { category: "awards", q: selected?.name })} className={buttonClass("secondary", "sm")}>
            {t("站内中标成交", "Award feed")}<IconArrowRight size={14} />
          </IntentLink>
        </div>
      </header>
      <section className="card px-4 pb-4 pt-2 lg:px-6 lg:pb-5 lg:pt-4" aria-labelledby="company-list">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="company-list" className="text-ui-body font-semibold text-ink">
            {t("友商名录", "Companies")} <span className="num ml-1 text-ui-label font-normal text-ink-3">{COMPANIES.length}</span>
          </h2>
          <Link to={listPath("/watch", { stage: active.key })} preventScrollReset replace aria-current={!selected ? "page" : undefined} className="inline-flex h-11 items-center text-ui-label font-medium text-accent hover:underline lg:h-8 touch:h-11">
            {t("全部友商", "All companies")}
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-1.5 min-[380px]:grid-cols-4 side:grid-cols-8">
          {COMPANIES.map(c => (
            <Link key={c.id} to={listPath("/watch", { company: c.id, stage: active.key })} title={c.legal} replace preventScrollReset
              aria-current={selected === c ? "page" : undefined}
              className={`flex min-h-11 items-center justify-center rounded-control px-0.5 text-center text-ui-caption font-medium transition-colors lg:min-h-9 lg:text-ui-label touch:min-h-11 ${selected === c ? "bg-accent text-accent-contrast" : "bg-bg-sunk text-ink-2 hover:bg-accent-soft hover:text-accent"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
        {selected ? <CompanyProfile company={selected} /> : (
          <p className="mt-3 text-ui-label leading-relaxed text-ink-3">
            {t("选择友商，查看核名依据和精选动态，或按企业全称检索专利与采购公告。", "Choose a company to verify its name, read briefs or search for patents and procurement notices.")}
          </p>
        )}
      </section>
      <section className="mt-6" aria-labelledby="watch-briefs">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 id="watch-briefs" className="text-ui-body-lg font-bold text-ink" aria-live="polite">
            {selected?.name} {t("重点动态", "Highlights")} <span className="num ml-1 text-ui-label font-normal text-ink-3">{briefs.length}</span>
          </h2>
          <p className="text-ui-caption-lg text-ink-3">{t("2026-12-14 人工抽样核对，非实时全量数据", "Manually sampled on 2026-12-14. Partial coverage, no live updates.")}</p>
        </div>
        <nav aria-label={t("按公告阶段筛选", "Filter by stage")} className="mb-3 flex flex-wrap gap-x-4 gap-y-1">
          {filters.map(f => (
            <Link key={f.key} to={listPath("/watch", { company: selected?.id, stage: f.key })} replace preventScrollReset
              aria-current={active === f ? "page" : undefined}
              className={`inline-flex min-h-9 items-center border-b-2 text-ui-label touch:min-h-11 ${active === f ? "border-accent font-semibold text-accent" : "border-transparent text-ink-3 hover:text-ink"}`}
            >{f.label}</Link>
          ))}
        </nav>
        <div className="card divide-y divide-line-soft">
          {briefs.map(brief => <BriefRow key={brief.url} brief={brief} />)}
          {!briefs.length && <p className="p-5 text-ui-body-sm text-ink-3">{t("本次抽样没有匹配的记录。可切换公告阶段，或通过上方入口查询原始公告。", "No briefs in this sample. Use the links above to browse news or check the original announcements.")}</p>}
        </div>
      </section>
    </div>
  );
}
