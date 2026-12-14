import { categoryLabel } from "@aihot/contracts/taxonomy";
import { COMPANIES } from "@aihot/industry/companies";
import type { ReviewedReport } from "@aihot/industry/reviewed";
import { IconArrowUpRight } from "@aihot/web/components/icons";
import { Badge } from "@aihot/web/components/ui/Badge";
import { ScoreLabel } from "@aihot/web/components/ui/Score";
import { useLocale, useT } from "@aihot/web/lib/i18n";
import { ReferenceDetails } from "./ReferenceDetails";

export function BriefRow({ brief }: { brief: ReviewedReport }) {
  const t = useT();
  const locale = useLocale();
  const company = COMPANIES.find(c => c.id === brief.company);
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
            <span className="font-medium text-ink-2">{company?.name ?? brief.field ?? brief.source}</span>
            <Badge tone="accent">{categoryLabel(brief.category, locale)}</Badge>
            <span className="lg:hidden">{brief.kind}</span>
            <span className="ml-auto inline-flex"><ScoreLabel score={brief.score} reference /></span>
          </header>
          <h3 className="mt-1.5 text-ui-subheading-sm font-[650] leading-[1.5] text-ink lg:mt-2 lg:leading-[1.55]">
            <a href={brief.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 after:content-[''] hover:text-accent">
              {brief.title}
            </a>
          </h3>
          {brief.topics && <p className="mt-1 text-ui-caption-lg text-accent">{brief.topics.join(" · ")}</p>}
          <p className="mt-1 text-ui-body-sm-plus leading-[1.7] text-ink-3 lg:mt-2 lg:text-ui-body lg:leading-[1.75]">{brief.fact}</p>
          {brief.followUp && (
            <p className="relative mt-1 text-ui-label leading-relaxed text-ink-2">
              <a className="mr-2 text-accent hover:underline" href={brief.followUp.url} target="_blank" rel="noopener noreferrer">
                {t(`${brief.followUp.date} 结果公告`, `${brief.followUp.date} Award notice`)}
              </a>
              {brief.followUp.fact}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-ui-caption text-ink-4">
            <span className="inline-flex items-center gap-0.5">{brief.source}<IconArrowUpRight size={14} /></span>
            <Badge tone={tone[brief.priority]}>{brief.priority} {urgency[brief.priority]}</Badge>
          </div>
          <p className="mt-2 text-ui-label leading-[1.75] text-note lg:mt-3 lg:border-t lg:border-line-soft lg:pt-3">
            <strong className="mr-2 font-semibold">{t("研发建议", "R&D follow-up")}</strong>{brief.action}
          </p>
          <ReferenceDetails category={brief.category} ratings={brief.ratings} original={brief.original} />
        </div>
      </article>
    </li>
  );
}
