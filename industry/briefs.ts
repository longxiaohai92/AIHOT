import type { COMPANIES } from "./companies.ts";
import type { CATEGORIES } from "./taxonomy.ts";

type Category = (typeof CATEGORIES)[number]["key"];
type Ratings = readonly [sig: number, nov: number, cred: number, reson: number, act: number];

// 对应 prompts/selection-score.md 的五维权重。此处的行业观察只收录实际事件，不含观点分析。
export const BRIEF_WEIGHTS: Readonly<Record<Category, Ratings>> = {
  awards: [3, 2, 2, 2, 1],
  patents: [5, 3, 1, 0, 1],
  products: [2, 2, 1, 2, 3],
  projects: [1, 2, 1, 2, 4],
  research: [3, 2, 2, 1, 2],
  standards: [1, 1, 1, 3, 4],
  industry: [3, 1, 2, 4, 0],
};

// 人工核对的原文索引，独立于实时精选、热度及报告统计。日期是本次公告或文章的发布日期。
interface Brief {
  company: (typeof COMPANIES)[number]["id"];
  date: string;
  kind: "候选公示" | "中标结果" | "成交结果" | "发明公开" | "发明授权" | "企业披露" | "品牌提及";
  category: Category;
  source: string;
  // 人工示例分，依次为实质分量、信息增量、证据强度、相关面、可用性。与线上模型分和研发优先级独立。
  ratings: Ratings;
  title: string;
  fact: string;
  priority: "P0" | "P1" | "P2";
  action: string;
  url: string;
  followUp?: { date: string; fact: string; url: string };
}

const reviewed: readonly Brief[] = [
  {
    company: "nuctech", date: "2026-12-10", kind: "候选公示",
    category: "industry", source: "中国通用招标网", ratings: [5, 8, 9, 8, 6],
    title: "京港地铁安检设备维保公示第二标段候选人",
    fact: "同方威视是京港地铁十四号线、十六号线维保项目第 02 标段的第二中标候选人。",
    priority: "P2", action: "按标段核对维保范围及版本支持周期，候选记录不计入同方威视中标统计。",
    url: "https://cgci.china-tender.com.cn/jgfw/153326.jhtml",
    followUp: {
      date: "2026-12-14", fact: "正式结果确认恒安卫士（深圳）电子科技发展有限公司中标第 02 标段，含税金额 7,687,650.64 元。",
      url: "https://cgci.china-tender.com.cn/jgfw/153860.jhtml",
    },
  },
  {
    company: "eastimage", date: "2026-12-10", kind: "企业披露",
    category: "projects", source: "上海东影", ratings: [6, 8, 7, 8, 7],
    title: "上海东影披露南京纪念馆项目发货进展",
    fact: "企业称一台 EI-100100DV 已通过出厂验收并发货，未据此认定现场验收完成。",
    priority: "P2", action: "跟进客户侧交付记录，区分出厂测试与现场验收材料。",
    url: "https://www.eastimagesecurity.com/Eastimage-X-ray-Scanners-Deployed-at-Memorial-Hall-in-Nanjing-id09828915.html",
  },
  {
    company: "hikrayin", date: "2026-12-09", kind: "企业披露",
    category: "products", source: "海康睿影", ratings: [6, 5, 7, 9, 8],
    title: "海康睿影讨论安检设备上的开放平台",
    fact: "企业文章介绍平台对现场需求的适配思路，未公布客户采购结果。",
    priority: "P2", action: "收集后续发布说明，核对开放接口范围、兼容版本和升级责任。",
    url: "https://www.hikrayin.com/news-events/open-ai-platform-xray-security-screening.html",
  },
  {
    company: "nuctech", date: "2026-11-25", kind: "品牌提及",
    category: "industry", source: "中国航空集团采购管理平台", ratings: [4, 7, 9, 7, 7],
    title: "国货航公布四地同方威视设备维保服务成交结果",
    fact: "项目 CGXM-ACC-E-202637553 的成交单位为北京昊海立德科技有限公司。同方威视是设备品牌，公告未披露成交金额。",
    priority: "P2", action: "按原厂、服务商和客户分别整理维保责任，核对产品版本支持与服务交接范围。",
    url: "https://pur.airchina.com.cn/001/001004/20261125/0c8b16e5-3db4-4c2b-9b73-4af716e845e5.html",
  },
  {
    company: "huashi", date: "2026-11-13", kind: "发明授权",
    category: "patents", source: "Google 专利", ratings: [8, 9, 9, 9, 9],
    title: "华视智检《物品识别方法、装置、存储介质及电子装置》获授权公告",
    fact: "文献号 CN117030758B，列名浙江华视智检科技有限公司，文本涉及安检场景。",
    priority: "P1", action: "将授权文本和对应申请公开文本放入同一条评审记录，标出需核对的范围变化。",
    url: "https://patents.google.com/patent/CN117030758B/zh",
  },
  {
    company: "nuctech", date: "2026-11-13", kind: "发明授权",
    category: "patents", source: "Google 专利", ratings: [7, 8, 7, 8, 7],
    title: "《辐射检查系统》获授权公告",
    fact: "同方威视的发明授权公告号为 CN119575496B。所附申请公开页的时间轴列有本次授权。",
    priority: "P1", action: "以授权文本核对权利要求与产品模块的关联，记录需进一步复核的条款。",
    url: "https://patents.google.com/patent/CN119575496A/zh",
  },
  {
    company: "nuctech", date: "2026-10-27", kind: "发明公开",
    category: "patents", source: "Google 专利", ratings: [7, 8, 9, 9, 8],
    title: "同方威视与清华大学的《CT设备》申请公开",
    fact: "文献号 CN122983100A，记录的是发明申请公开。",
    priority: "P1", action: "按文献号建立跟踪记录，待授权公告出现后再对照权利要求的变化。",
    url: "https://patents.google.com/patent/CN122983100A/en",
  },
  {
    company: "nuctech", date: "2026-09-22", kind: "发明授权",
    category: "patents", source: "Google 专利", ratings: [8, 8, 9, 8, 8],
    title: "《减震式车载安检系统》获授权公告",
    fact: "CN118238717B 列有同方威视和清华大学，按共同申请记录。",
    priority: "P1", action: "将车载应用的相关权利要求纳入产品评审清单，单列适用条件。",
    url: "https://patents.google.com/patent/CN118238717B/zh",
  },
  {
    company: "visight", date: "2026-09-09", kind: "成交结果",
    category: "awards", source: "中国政府采购网", ratings: [8, 9, 10, 8, 9],
    title: "唯思科技获粤港澳大湾区跨境通关技术服务项目",
    fact: "全国海关信息中心公告的成交金额为 74.8 万元，标的是模型优化迭代技术服务。",
    priority: "P1", action: "梳理服务交付物、迭代频次与验收口径，单独评估软件服务工作量。",
    url: "https://www.ccgp.gov.cn/cggg/zygg/cjgg/202609/t20260909_27293079.htm",
  },
  {
    company: "telesound", date: "2026-09-08", kind: "中标结果",
    category: "awards", source: "北京市公共资源交易服务平台", ratings: [7, 8, 9, 7, 8],
    title: "声迅股份中标北京通州院区采购项目中的部分设备",
    fact: "北京声迅电子股份有限公司对应金额为 658 万元。该项目另有三家中标供应商。",
    priority: "P1", action: "按声迅对应分包核对产品清单和交付边界，单列其他供应商承担的部分。",
    url: "https://ggzyfw.beijing.gov.cn/jyxxzbjggg/20260908/5701959.html",
  },
  {
    company: "hikrayin", date: "2026-09-01", kind: "发明授权",
    category: "patents", source: "Google 专利", ratings: [9, 9, 9, 9, 8],
    title: "杭州睿影《一种安检方法及系统》获授权公告",
    fact: "CN120908893B 列名杭州睿影科技有限公司，单独归入海康睿影。",
    priority: "P1", action: "核对授权文本与产品需求的对应关系，记录需复核事项和证据出处。",
    url: "https://patents.google.com/patent/CN120908893B/zh",
  },
  {
    company: "nuctech", date: "2026-06-09", kind: "中标结果",
    category: "awards", source: "北京市公共资源交易服务平台", ratings: [9, 9, 10, 10, 9],
    title: "同方威视所在联合体中标石家庄轨道交通 5 号线一期安检系统项目",
    fact: "联合体另一成员为石家庄启东中钢机械设备有限公司。13,377,924 元为联合体总价。",
    priority: "P1", action: "按招标文件提取系统交付范围，联合体分工待合同披露再核对。",
    url: "https://ggzyfw.beijing.gov.cn/xtgghbzbjg/20260609/5566179.html",
  },
  {
    company: "fiscan", date: "2026-04-13", kind: "中标结果",
    category: "awards", source: "北京市公共资源交易服务平台", ratings: [7, 8, 10, 8, 8],
    title: "中盾安民中标天安门广场安检设备租赁项目",
    fact: "中标金额为 82.7 万元，采购方式涉及设备租赁，不列为整机销售收入。",
    priority: "P1", action: "核对租赁场景的部署、回收和维护要求，建立短期项目交付清单。",
    url: "https://ggzyfw.beijing.gov.cn/jyxxzbjggg/20260413/5493471.html",
  },
  {
    company: "eastimage", date: "2026-01-13", kind: "中标结果",
    category: "awards", source: "沈阳招标中心", ratings: [8, 9, 10, 9, 9],
    title: "上海东影中标沈阳地铁 9 号线二期安检系统采购项目",
    fact: "招标代理机构公布的标段编号为 E210101ET02000138001001，中标金额为 2,470,067 元。",
    priority: "P1", action: "核对该标段的供货范围和验收材料，整理轨道交通场景的需求对照表。",
    url: "https://www.syzbzx.com/jieguogongshi/615.html",
  },
];

export function referenceScore(category: Category, ratings: Ratings) {
  return ratings.reduce((sum, value, index) => sum + value * BRIEF_WEIGHTS[category][index]!, 0);
}

export const BRIEFS: readonly (Brief & { score: number })[] = reviewed.map(brief => ({
  ...brief,
  score: referenceScore(brief.category, brief.ratings),
}));
