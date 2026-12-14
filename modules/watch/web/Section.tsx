import type { ReactNode } from "react";
import { IconArrowRight, IconArrowUpRight } from "@aihot/web/components/icons";
import { PhoneBar } from "@aihot/web/components/shell/PhoneBar";
import { buttonClass } from "@aihot/web/components/ui/Controls";
import { EmptyState } from "@aihot/web/components/ui/Page";
import { L, useT } from "@aihot/web/lib/i18n";
import { Link } from "@aihot/web/lib/link";

const BACK = { to: "/more", label: L("我的", "Me") };

export function WatchHeader({ title, category }: { title: string; category: "research" | "standards" }) {
  const t = useT();
  return (
    <>
      <PhoneBar back={BACK} title={title} />
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pb-3 pt-2 lg:pb-4 lg:pt-0">
        <h1 data-page-title="" className="text-ui-heading-lg font-semibold leading-[1.3] text-ink">{title}</h1>
        <Link to={`/all?category=${category}`} className={buttonClass("secondary", "sm")}>
          {t("查看站内动态", "Browse collected news")}<IconArrowRight size={14} />
        </Link>
      </header>
    </>
  );
}

export function Source({ url, children }: { url: string; children: ReactNode }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 max-w-full items-center gap-1 text-ui-label text-accent hover:underline lg:min-h-8 touch:min-h-11">
      {children}<IconArrowUpRight size={14} className="shrink-0" />
    </a>
  );
}

export function NoMatches({ reset }: { reset: () => void }) {
  const t = useT();
  return (
    <EmptyState title={t("本次核对范围内暂无匹配记录", "No matches in the reviewed records")}
      action={<button type="button" className={buttonClass("secondary", "sm")} onClick={reset}>{t("清除筛选", "Clear filters")}</button>}>
      {t("可换一个筛选条件，或通过站内动态查看新收录的资料。", "Try different filters or check the collected news for more recent items.")}
    </EmptyState>
  );
}
