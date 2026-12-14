import { useLocation } from "react-router";
import { COMPANIES } from "@aihot/industry/companies";
import { IconArrowRight, IconChart, IconHistory, IconUsers } from "@aihot/web/components/icons";
import { L, useT } from "@aihot/web/lib/i18n";
import { Link } from "@aihot/web/lib/link";
import { hasFeedFilters, readFilters } from "@aihot/web/lib/seo";
import { defineWebModule } from "@aihot/web/modules";

const companyWatch = { to: "/watch", label: L("友商追踪", "Company watch"), icon: IconUsers };
const items = [
  { to: "https://aihot.news/leaderboard", label: L("模型榜", "Model rankings"), icon: IconChart },
  { to: "https://aihot.news/codex-reset", label: L("重置监控", "Codex resets"), icon: IconHistory },
];

function WatchEntry() {
  const { pathname, search } = useLocation();
  const t = useT();
  if (pathname !== "/" || hasFeedFilters(readFilters(new URLSearchParams(search)))) return null;
  return (
    <Link to="/watch" className="mb-3 mt-2 flex min-h-11 items-center gap-2 rounded-control bg-accent-soft px-3 py-2 text-accent lg:mb-5 lg:mt-0 lg:px-4">
      <IconUsers size={18} />
      <span className="shrink-0 text-ui-body-sm font-semibold">{t("友商追踪", "Company watch")}</span>
      <span className="text-ui-label text-ink-2">{t(`${COMPANIES.length} 家企业 · 发明专利与中标公告`, `${COMPANIES.length} companies · Patents and awards`)}</span>
      <span className="ml-auto"><IconArrowRight size={16} /></span>
    </Link>
  );
}

export default defineWebModule({
  name: "watch",
  root: { Top: WatchEntry },
  sidebar: { section: L("内容", "News"), sectionKey: "content", items: [companyWatch] },
  tools: [{ to: companyWatch.to, label: companyWatch.label, icon: <IconUsers size={20} /> }],
});

export const modelTools = defineWebModule({
  name: "model-tools",
  sidebar: { section: L("模型", "Models"), items },
  tabs: [{ key: "leaderboard", ...items[0]! }],
  tools: items.map(({ to, label, icon: Icon }) => ({ to, label, icon: <Icon size={20} /> })),
});
