// 截至 2026-12-14 人工核对的标准题录。早年发布的现行版仅供版本对照，不计为当日动态。
// 领域用于检索，不代表标准只适用于该类设备。适用范围以标准原文为准。
export interface Standard {
  level: "国标" | "行标" | "地标";
  code: string;
  name: string;
  region: string;
  field: "X 射线安检" | "金属探测门" | "毫米波门" | "太赫兹门" | "台式液检" | "炸检" | "综合安检";
  issued: string;
  effective: string;
  status: "现行" | "即将实施" | "已废止" | "征求意见" | "待核验";
  // 只填写官方明确标注为「全部代替」且仅对应一个旧版的标准号。
  replaces?: string;
  url: string;
  source: string;
  note?: string;
}

const source = "全国标准信息公共服务平台";

export const STANDARDS: readonly Standard[] = [
  {
    level: "国标", code: "GB 15208.1-2026", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备 第1部分：通用技术规范",
    issued: "2026-08-27", effective: "2027-09-01", status: "即将实施", replaces: "GB 15208.1-2018",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=5A13DAFA3A1BAB2AE06397BE0A0ABC6B",
  },
  {
    level: "国标", code: "GB 15208.2-2026", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备 第2部分：中小型透射式物品安全检查设备",
    issued: "2026-08-27", effective: "2027-09-01", status: "即将实施", replaces: "GB 15208.2-2018",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=5A13DAFA3A1CAB2AE06397BE0A0ABC6B",
  },
  {
    level: "国标", code: "GB 15208.3-2026", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备 第3部分：大型透射式物品安全检查设备",
    issued: "2026-08-27", effective: "2027-09-01", status: "即将实施", replaces: "GB 15208.3-2018",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=5A13DAFA3A1DAB2AE06397BE0A0ABC6B",
  },
  {
    level: "国标", code: "GB 15208.4-2026", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备 第4部分：人体安全检查设备",
    issued: "2026-08-27", effective: "2027-09-01", status: "即将实施", replaces: "GB 15208.4-2018",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=5A13DAFA3A1EAB2AE06397BE0A0ABC6B",
  },
  {
    level: "国标", code: "GB 15208.5-2026", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备 第5部分：背散射物品安全检查设备",
    issued: "2026-08-27", effective: "2027-09-01", status: "即将实施", replaces: "GB 15208.5-2018",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=5A13DAFA3A1FAB2AE06397BE0A0ABC6B",
  },
  {
    level: "国标", code: "GB 15210-2026", region: "全国", field: "金属探测门",
    name: "通过式金属探测门通用技术规范",
    issued: "2026-08-27", effective: "2027-09-01", status: "即将实施", replaces: "GB 15210-2018",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=5A13DAFA3A20AB2AE06397BE0A0ABC6B",
  },
  {
    level: "行标", code: "JT/T 1588-2026", region: "全国", field: "综合安检",
    name: "快件航空运输安检数据交换规范",
    issued: "2026-05-19", effective: "2026-09-01", status: "现行",
    source, url: "https://std.samr.gov.cn/hb/search/stdHBDetailed?id=54096D4A4768FB32E06397BE0A0A4C81",
    note: "交通运输行业标准，适用于快件航空运输安检数据交换。",
  },
  {
    level: "地标", code: "DB43/T 3003-2024", region: "湖南", field: "综合安检",
    name: "邮件快件过机安检操作规范",
    issued: "2024-07-12", effective: "2024-09-12", status: "现行",
    source, url: "https://std.samr.gov.cn/db/search/stdDBDetailed?id=1D6E1CB47C08A37EE06397BE0A0AA8E2",
  },
  {
    level: "行标", code: "GA/T 1065-2024", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备测试体校准规范",
    issued: "2024-04-30", effective: "2024-07-01", status: "现行", replaces: "GA/T 1065-2013",
    source, url: "https://std.samr.gov.cn/hb/search/stdHBDetailedCNF?id=26EF41F17558C007E06397BE0A0A9709",
  },
  {
    level: "地标", code: "DB34/T 4646-2023", region: "安徽", field: "太赫兹门",
    name: "太赫兹人体安检系统应用指南",
    issued: "2023-12-18", effective: "2024-01-18", status: "现行",
    source, url: "https://std.samr.gov.cn/db/search/stdDBDetailed?id=0F0C53D44FC6FDBCE06397BE0A0A6B00",
  },
  {
    level: "地标", code: "DB61/T 1655-2023", region: "陕西", field: "综合安检",
    name: "城市轨道交通安检作业规范",
    issued: "2023-03-15", effective: "2023-04-15", status: "现行",
    source, url: "https://std.samr.gov.cn/db/search/stdDBDetailed?id=FC58E7B14EE78A2DE05397BE0A0AFA93",
  },
  {
    level: "国标", code: "GB/T 41482-2022", region: "全国", field: "毫米波门",
    name: "毫米波全息成像人体安全检查设备",
    issued: "2022-04-15", effective: "2022-11-01", status: "现行",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=DD3D95E5C0A071EBE05397BE0A0AF33F",
  },
  {
    level: "国标", code: "GB/T 41483-2022", region: "全国", field: "台式液检",
    name: "基于介电常数技术的液态危险化学品安全检查仪通用技术要求",
    issued: "2022-04-15", effective: "2022-11-01", status: "现行",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=DD3D95E5C09E71EBE05397BE0A0AF33F",
    note: "本条按液检方向收录，具体设备适用性需核对标准范围。",
  },
  {
    level: "行标", code: "GA/T 841-2021", region: "全国", field: "炸检",
    name: "基于离子迁移谱技术的痕量毒品/炸药探测仪通用技术要求",
    issued: "2021-09-17", effective: "2021-12-01", status: "现行", replaces: "GA/T 841-2009",
    source, url: "https://std.samr.gov.cn/hb/search/stdHBDetailed?id=CF286B5CE1B7277AE05397BE0A0AD1B9",
  },
  {
    level: "行标", code: "YZ/T 0177-2021", region: "全国", field: "X 射线安检",
    name: "邮件快件智能X射线安全检查设备技术要求",
    issued: "2021-07-14", effective: "2021-10-01", status: "现行",
    source, url: "https://std.samr.gov.cn/hb/search/stdHBDetailed?id=C79C68D16BE5DA22E05397BE0A0A4AB5",
    note: "邮政行业标准，面向邮件快件安检场景。",
  },
  {
    level: "行标", code: "GA/T 1779-2021", region: "全国", field: "太赫兹门",
    name: "被动式太赫兹成像人体安全检查设备通用技术要求",
    issued: "2021-05-28", effective: "2021-10-01", status: "现行",
    source, url: "https://std.samr.gov.cn/hb/search/stdHBDetailedCNF?id=CB9A0C18E4846D90E05397BE0A0A44CA",
  },
  {
    level: "地标", code: "DB11/T 1744-2020", region: "北京", field: "综合安检",
    name: "城市轨道交通车站安检设计标准",
    issued: "2020-07-02", effective: "2020-10-01", status: "现行",
    source, url: "https://std.samr.gov.cn/db/search/stdDBDetailed?id=A9C23746BB114037E05397BE0A0AAD35",
  },
  {
    level: "国标", code: "GB 15208.1-2018", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备 第1部分：通用技术要求",
    issued: "2018-11-19", effective: "2019-12-01", status: "现行", replaces: "GB 15208.1-2005",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=7AC3075CD350B4B1E05397BE0A0AC4DE",
  },
  {
    level: "国标", code: "GB 15208.2-2018", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备 第2部分：透射式行包安全检查设备",
    issued: "2018-11-19", effective: "2019-12-01", status: "现行", replaces: "GB/T 15208.2-2006",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=7AC3075CD351B4B1E05397BE0A0AC4DE",
  },
  {
    level: "国标", code: "GB 15208.3-2018", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备 第3部分：透射式货物安全检查设备",
    issued: "2018-11-19", effective: "2019-12-01", status: "现行",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=7AC3075CD352B4B1E05397BE0A0AC4DE",
  },
  {
    level: "国标", code: "GB 15208.4-2018", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备 第4部分：人体安全检查设备",
    issued: "2018-11-19", effective: "2019-12-01", status: "现行",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=7AC3075CD34FB4B1E05397BE0A0AC4DE",
  },
  {
    level: "国标", code: "GB 15208.5-2018", region: "全国", field: "X 射线安检",
    name: "微剂量X射线安全检查设备 第5部分：背散射物品安全检查设备",
    issued: "2018-11-19", effective: "2019-12-01", status: "现行",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=o5AgDYW%2F%2B8Y%3D&mode=p",
  },
  {
    level: "国标", code: "GB 15210-2018", region: "全国", field: "金属探测门",
    name: "通过式金属探测门通用技术规范",
    issued: "2018-11-19", effective: "2019-12-01", status: "现行", replaces: "GB 15210-2003",
    source, url: "https://std.samr.gov.cn/gb/search/gbDetailed?id=7AC3075CD353B4B1E05397BE0A0AC4DE",
  },
];
