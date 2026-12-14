import { COMPANIES } from "./companies.ts";

// key 同时出现在分类筛选、公开 API、MCP 和 RSS 里。每条报道按本次新增的事实归一类。
export const CATEGORIES = [
  { key: "awards", tagColor: "turquoise", label: "中标成交", feedLabel: "中标成交", section: "中标成交", guide: "采购人或代理机构公示的确定结果，以及对已公布结果的更正或撤销。招标、入围、候选与废标放行业观察。制造商、供应商、联合体成员分开写，不能拆分未披露的金额。" },
  { key: "patents", tagColor: "indigo", label: "发明专利", feedLabel: "发明专利", section: "发明专利", guide: "本次有公告号和日期的发明申请公开、授权公告，或有正式依据的法律状态变化。公开不等于授权，按专利文献所载申请人或权利人归属。" },
  { key: "products", tagColor: "green", label: "产品动态", feedLabel: "产品动态", section: "产品动态", guide: "新发布或升级的安检安防产品、平台、认证。厂商声明注明来源，产品介绍与现场交付分开。" },
  { key: "projects", tagColor: "orange", label: "项目落地", feedLabel: "项目落地", section: "项目落地", guide: "有具体客户或场景支撑的试点、交付、上线、验收及扩容，区分试用与规模部署。仅有中标结果仍归中标成交。" },
  { key: "standards", tagColor: "violet", label: "政策标准", feedLabel: "政策标准", section: "政策标准", guide: "直接影响产品准入、测试或验收的标准、监管要求及意见征集，区分草案、发布与实施。" },
  { key: "industry", tagColor: "purple", label: "行业观察", feedLabel: "行业观察", section: "行业观察", guide: "相关采购需求、候选公示、废标，影响研发的合作、业务变化及有证据的分析。非结果公告不得标记中标。", commentary: true },
] as const;

export const RELEASE: { category: string; tag: string; unit: string } | null = { category: "patents", tag: "发明授权", unit: "项发明授权" };
export const PLAIN_TERMS: readonly string[] = ["ai", "api", "ct", "sdk", "p0", "p1", "p2", "cn", "gb", "pct"];
export const ITEM_TYPES = ["procurement_result", "invention_patent", "product_launch", "project_delivery", "policy_standard", "industry_event", "opinion_analysis"] as const;
export const CATEGORY_TAGS = ["中标成交", "发明专利", "产品动态", "项目落地", "政策标准", "行业观察"] as const;
export const TOPIC_TAGS = [
  "发明公开", "发明授权", "中标结果", "成交结果", "联合体", "设备租赁", "招标采购", "候选公示",
  "产品发布", "产品认证", "试点", "项目验收", "标准发布", "轨道交通", "民航机场", "海关口岸", "公共场馆",
  "智慧安防", "X射线安检", "CT安检", "液体安检", "人体安检", "集中判图", "边缘部署", "人包关联",
] as const;
export const ENTITY_TAGS = COMPANIES.map(c => c.name);
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  "发明申请公开": "发明公开", "发明专利公开": "发明公开", "发明专利授权": "发明授权",
  "中标公告": "中标结果", "成交公告": "成交结果", "中标候选人": "候选公示", "招标公告": "招标采购",
  "新品发布": "产品发布", "产品升级": "产品动态", "交付": "项目落地", "验收": "项目验收",
  "政策法规": "政策标准", "轨交": "轨道交通", "地铁": "轨道交通", "机场": "民航机场",
  "X光安检": "X射线安检", "x射线安检": "X射线安检", "ct安检": "CT安检", "边缘判图": "边缘部署",
  ...Object.fromEntries(COMPANIES.flatMap(c => [c.legal, ...c.aliases].map(alias => [alias.toLowerCase(), c.name]))),
};
export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {};

export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[]; ownerOnly?: true }> =
  Object.fromEntries(COMPANIES.map(c => [c.id, { name: c.name, displayTag: c.name, aliases: [c.name, c.legal, ...c.aliases], orgNames: [c.legal] }]));

const literal = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function entityPattern(s: string) {
  // 苏州公司的全称含有母公司简称。只排除这一次匹配，保留同一公告中独立列名的母公司。
  if (s === "科大讯飞") return /科大讯飞(?!\s*[（(]\s*苏州\s*[）)]\s*科技有限公司)/.source;
  return /^[a-z]+$/i.test(s) ? "\\b" + s + "\\b" : literal(s);
}
export const IDENTITY_LEXICON = COMPANIES.map(({ id, name, legal, aliases }) => ({
  id, name, patterns: [new RegExp([name, legal, ...aliases].map(entityPattern).join("|"), "i")],
}));
export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> =
  COMPANIES.flatMap(c => c.domain ? [{ entityId: c.id, domains: [c.domain] }] : []);
export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [];

// 同一厂商可同时参与多个项目，机构简称不能替代项目编号或专利文献号。
export const GROUPING_PACK = {
  entities: IDENTITY_LEXICON.map(e => ({ id: e.id, pattern: e.patterns[0]! })),
  productFamilies: ["ct", "isd", "ei", "cx"],
  familyAliases: {},
  ambiguousBareFamilies: ["ct"],
  hostSurfaces: [/集中判图平台|智慧安检平台|安检信息管理系统/g],
  benchmarks: [],
  researchOrgs: ["公安部第一研究所", "清华大学", "中国民航科学技术研究院"],
  rollingUrlPrefixes: [],
} as const;
