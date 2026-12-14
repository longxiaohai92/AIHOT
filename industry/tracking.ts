import type { Standard } from "./standards.ts";
import type { Research } from "./research.ts";

export const CHECKED_ON = "2026-12-14";
export const FIELDS = ["X 射线安检", "金属探测门", "毫米波门", "太赫兹门", "台式液检", "炸检", "综合安检"] as const;
export const XRAY_TOPICS = ["模型", "训练", "数据增强", "成像质量"] as const;
export const STANDARD_LEVELS = ["国标", "行标", "地标"] as const;
export const STANDARD_PORTALS = {
  国标: "https://openstd.samr.gov.cn/",
  行标: "https://hbba.sacinfo.org.cn/",
  地标: "https://dbba.sacinfo.org.cn/",
} as const;

// 待确认编号不写入已核对的标准表，也不推断发布日期和实施状态。
export const PENDING_CODE = "GA/T 2408-2026";

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/[\s/‐‑‒–—−-]+/g, "");
}

export function matchesQuery(query: string, ...parts: (string | undefined)[]) {
  const text = parts.filter(Boolean).map(p => normalize(p!)).join(" ");
  return query.trim().split(/\s+/).every(word => text.includes(normalize(word)));
}

export function matchesResearch(item: Research, field: string, topic: string, query: string) {
  if (field && item.field !== field) return false;
  if (topic && (item.field !== FIELDS[0] || !item.topics.includes(topic))) return false;
  return matchesQuery(query, item.title, item.original, item.fact, item.field, item.source, item.kind, ...item.topics);
}

// 只在官方已经确认的版本间连线。实施日到达后提示复核，不擅自把旧版判为废止。
export function standardRows(standards: readonly Standard[], today: string) {
  return standards.map(entry => {
    const next = standards.find(s => s.replaces === entry.code && s.status === "即将实施");
    const change = entry.status === "即将实施" ? entry : entry.status === "现行" ? next : undefined;
    const needsReview = !!change?.effective && change.effective <= today;
    const status = needsReview ? "待核验" : entry.status;
    return { ...entry, status, next: next?.code, nextDate: next?.effective, needsReview };
  });
}

export type StandardRow = ReturnType<typeof standardRows>[number];

export function matchesStandard(row: StandardRow, level: string, status: string, region: string, field: string, query: string) {
  if (level && row.level !== level || status && row.status !== status || region && row.region !== region || field && row.field !== field) return false;
  return matchesQuery(query, row.code, row.name, row.region, row.field, row.source);
}
