// 只供站点空库展示，不作为采集记录或模型结果发布。
import { BRIEFS, referenceScore } from "./briefs.ts";
import { COMPANIES } from "./companies.ts";
import { RESEARCH, type Research } from "./research.ts";
import { matchesQuery } from "./tracking.ts";

type Brief = (typeof BRIEFS)[number];
export type ReviewedReport = Omit<Brief, "company" | "kind"> & {
  company?: Brief["company"];
  kind: string;
} & Partial<Pick<Research, "field" | "topics" | "original">>;

const policy: Omit<ReviewedReport, "score"> = {
  source: "交通运输部", date: "2026-11-16", category: "standards", kind: "部令公布", priority: "P1",
  title: "城市轨道交通运营新规鼓励推广安检新技术和新产品",
  fact: "交通运输部公布修订后的《城市轨道交通运营管理规定》，自 2027 年 3 月 1 日起施行。第四十八条鼓励采用新的安检模式，未指定具体技术路线。",
  action: "整理试点前后的通行效率、人工复核量和运行稳定性，供客户评审时对照。",
  url: "https://xxgk.mot.gov.cn/jigou/fgs/202611/t20261116_4227791.html",
  ratings: [8, 7, 10, 9, 8],
};

const reports: ReviewedReport[] = [
  ...BRIEFS,
  { ...policy, score: referenceScore(policy.category, policy.ratings) },
  ...RESEARCH.map(r => ({ ...r, category: "research" as const, score: referenceScore("research", r.ratings) })),
];
reports.sort((a, b) => b.date.localeCompare(a.date));

export function reviewedReports({ category, channel, selectedOnly, query }: {
  category: Brief["category"] | null; channel: string; selectedOnly: boolean; query?: string | null;
}) {
  return reports.filter(item => {
    if (selectedOnly && item.kind === "品牌提及") return false;
    if (category && item.category !== category) return false;
    if (channel === "x") return false;
    if (channel === "firstParty" && item.kind !== "企业披露" && item.kind !== "部令公布") return false;
    if (!query) return true;
    const company = COMPANIES.find(c => c.id === item.company);
    return matchesQuery(query, item.title, item.original, item.source, item.fact, item.followUp?.fact, item.action, item.kind, item.field,
      company?.name, company?.legal, ...(company?.aliases ?? []), ...(item.topics ?? []));
  });
}
