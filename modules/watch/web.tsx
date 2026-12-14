import { IconChart, IconHistory, IconUsers } from "@aihot/web/components/icons";
import { L } from "@aihot/web/lib/i18n";
import { defineWebModule } from "@aihot/web/modules";

const companyWatch = { to: "/watch", label: L("友商追踪", "Company watch"), icon: IconUsers };
const items = [
  { to: "https://aihot.news/leaderboard", label: L("模型榜", "Model rankings"), icon: IconChart },
  { to: "https://aihot.news/codex-reset", label: L("重置监控", "Codex resets"), icon: IconHistory },
];

export default defineWebModule({
  name: "watch",
  homeLink: companyWatch,
  sidebar: { section: L("内容", "News"), sectionKey: "content", items: [companyWatch] },
  tools: [{ to: companyWatch.to, label: companyWatch.label, icon: <IconUsers size={20} /> }],
});

export const modelTools = defineWebModule({
  name: "model-tools",
  sidebar: { section: L("模型", "Models"), items },
  tabs: [{ key: "leaderboard", ...items[0]! }],
  tools: items.map(({ to, label, icon: Icon }) => ({ to, label, icon: <Icon size={20} /> })),
});
