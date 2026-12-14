import { IconCalendar, IconChart, IconHistory, IconSparkles, IconUsers } from "@aihot/web/components/icons";
import { L } from "@aihot/web/lib/i18n";
import { defineWebModule } from "@aihot/web/modules";

const companyWatch = { to: "/watch", label: L("友商追踪", "Company watch"), icon: IconUsers };
const sections = [
  { to: "/research", label: L("技术前沿", "Research"), icon: IconSparkles },
  { to: "/standards", label: L("标准追踪", "Standards"), icon: IconCalendar },
  companyWatch,
];
const items = [
  { to: "https://aihot.news/leaderboard", label: L("模型榜", "Model rankings"), icon: IconChart },
  { to: "https://aihot.news/codex-reset", label: L("重置监控", "Codex resets"), icon: IconHistory },
];

export default defineWebModule({
  name: "watch",
  homeLinks: sections,
  reviewedFeed: () => import("./web/ReviewedFeed"),
  sidebar: { section: L("专项追踪", "Watchlists"), items: sections },
  tools: sections.map(({ to, label, icon: Icon }) => ({ to, label, icon: <Icon size={20} /> })),
});

export const modelTools = defineWebModule({
  name: "model-tools",
  sidebar: { section: L("模型", "Models"), items },
  tabs: [{ key: "leaderboard", ...items[0]! }],
  tools: items.map(({ to, label, icon: Icon }) => ({ to, label, icon: <Icon size={20} /> })),
});
