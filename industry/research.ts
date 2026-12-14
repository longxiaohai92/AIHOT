// 日期取自论文在线发表或预印本首次提交日期、机构清单更新日、企业披露日。
// 设备方向也收录相关研究和境外评估进展，证据阶段以 kind 和原始出处为准。
export interface Research {
  field: "X 射线安检" | "金属探测门" | "毫米波门" | "太赫兹门" | "台式液检" | "炸检" | "综合安检";
  topics: string[];
  date: string;
  title: string;
  original?: string;
  source: string;
  kind: string;
  url: string;
  fact: string;
  action: string;
  priority: "P1" | "P2";
  // 人工示例分，依次为实质分量、信息增量、证据强度、相关面、可用性。
  ratings: readonly [number, number, number, number, number];
}

export const RESEARCH: readonly Research[] = [
  {
    field: "台式液检", topics: ["设备版本", "境外清单"], date: "2026-12-02",
    title: "英国交通部更新民航液体安检设备清单，涉及熊平和 CEIA",
    original: "Liquid explosive detection systems (LEDS) for aviation security",
    source: "英国交通部", kind: "机构清单",
    url: "https://www.gov.uk/government/publications/liquid-explosive-detection-systems-leds-for-aviation-security",
    fact: "本次更新涉及 Kumahira 和 CEIA 各一款机型的配置变动。清单覆盖多种液检设备，具体机型的台式形态需另查产品资料。",
    priority: "P1", action: "将英国清单中的变更日期和机型版本记入产品档案，国内准入另查主管部门公告。",
    ratings: [7, 7, 10, 7, 8],
  },
  {
    field: "炸检", topics: ["设备版本", "境外清单"], date: "2026-12-02",
    title: "英国民航痕量检测设备清单新增一款史密斯探测机型",
    original: "Explosive trace detection (ETD) systems for aviation security",
    source: "英国交通部", kind: "机构清单",
    url: "https://www.gov.uk/government/publications/approved-explosive-trace-detection-systems",
    fact: "英国交通部新增一款 Smiths Detection 机型，并更新 Rapiscan 两款和 Smiths Detection 四款机型的配置信息。",
    priority: "P1", action: "分开登记新机型与已有机型的配置变动，避免重复统计。",
    ratings: [8, 7, 10, 7, 8],
  },
  {
    field: "金属探测门", topics: ["设备评估", "境外清单"], date: "2026-11-23",
    title: "欧洲民航会议更新通过式金属探测门评估清单",
    original: "ECAC Common Evaluation Process (CEP) of security equipment",
    source: "欧洲民航会议", kind: "机构清单",
    url: "https://ecac-ceac.org/activities/security/common-evaluation-process-cep-of-security-equipment",
    fact: "欧洲民航会议将通过式金属探测门（WTMD）单列，公开表显示本次更新日期为 11 月 23 日。成员国主管部门各自负责批准或认证。",
    priority: "P2", action: "保存清单版本并对照前次名单，待厂商发布技术说明后再核对智能化功能变化。",
    ratings: [6, 6, 10, 7, 6],
  },
  {
    field: "X 射线安检", topics: ["模型", "训练", "跨设备"], date: "2026-10-15",
    title: "CRaFT-XDet 预印本关注双能 X 射线安检模型的跨设备表现",
    original: "CRaFT-XDet: Causal and Robust Fusion Transformer for Dual-Energy X-ray Prohibited Item Detection",
    source: "arXiv", kind: "预印本",
    url: "https://arxiv.org/abs/2611.00072",
    fact: "作者报告了在多个公开数据集上的评估结果。论文的跨数据集结论仍需在不同厂商设备上独立验证。",
    priority: "P1", action: "核对数据集来源、设备型号披露情况及后续同行评审版本。",
    ratings: [8, 8, 6, 9, 8],
  },
  {
    field: "X 射线安检", topics: ["模型", "图像重叠"], date: "2026-09-02",
    title: "Sensors 刊发面向重叠场景的 X 射线禁限带物品识别研究",
    original: "An Occlusion-Representation and Background-Redundancy-Suppression Network for Prohibited Item Detection with X-Ray Images",
    source: "Sensors", kind: "期刊论文",
    url: "https://www.mdpi.com/1424-8220/26/17/5569",
    fact: "论文以安检图像中的物品重叠和背景复杂性为研究对象，报告了公开数据集上的模型比较。",
    priority: "P1", action: "审阅对照实验采用的数据版本和标注口径，判断能否与既有评测结果比较。",
    ratings: [8, 7, 8, 8, 8],
  },
  {
    field: "台式液检", topics: ["设备形态", "产品展示"], date: "2026-09-01",
    title: "熊平东京展厅同时展示台式和立式液体检查设备",
    original: "東京・日本橋ショールーム「K-BASE TOKYO」リニューアルオープン",
    source: "熊平（Kumahira）", kind: "厂商披露",
    url: "https://www.kumahira.co.jp/campaign/k-base-tokyo2026.html",
    fact: "熊平在日本桥展厅列出台式 LSR-M3 和立式 LSR-ST1 两款设备。9 月 1 日为展厅重新开放的日期，两款产品的上市时间需分别核对。",
    priority: "P2", action: "按设备形态整理产品资料，跟进厂商披露的实际应用场所和客户反馈。",
    ratings: [6, 6, 7, 7, 7],
  },
  {
    field: "X 射线安检", topics: ["模型", "视觉语言模型", "铁路"], date: "2026-08-11",
    title: "XrayCLIP 研究将铁路车站数据纳入视觉语言模型评估",
    original: "XrayCLIP: A VLM-Based X-Ray Security Inspection System for Railway Safety",
    source: "Mathematics", kind: "期刊论文",
    url: "https://www.mdpi.com/2227-7390/14/16/2897",
    fact: "论文分别报告了公开数据集和铁路车站业务数据的评估。车站研究提供了现场样本依据，尚不能据此确认规模部署。",
    priority: "P1", action: "优先核对车站样本的时间跨度、来源范围和比较条件，再评估对铁路项目的参考价值。",
    ratings: [9, 8, 8, 9, 9],
  },
  {
    field: "毫米波门", topics: ["人体安检", "民航机场"], date: "2026-08-11",
    title: "罗德与施瓦茨披露泰国五座机场的智能毫米波安检项目",
    original: "Rohde & Schwarz installs millimeter wave security scanners at Airports of Thailand (AOT) Airports",
    source: "罗德与施瓦茨", kind: "厂商披露",
    url: "https://www.rohde-schwarz.com/us/about-us/news-press/all-news/rohde-schwarz-installs-millimeter-wave-security-scanners-at-airports-of-thailand-aot-airports_229356-1657344.html",
    fact: "厂商披露为泰国机场集团管理的五座机场供应 QPS201 毫米波人体安检设备，并介绍该机型的人工智能应用。",
    priority: "P2", action: "跟进机场运营方发布的交付范围、使用反馈和验收信息。",
    ratings: [7, 7, 7, 8, 7],
  },
  {
    field: "太赫兹门", topics: ["太赫兹成像", "图像质量"], date: "2026-06-29",
    title: "西安工业大学团队发表太赫兹图像识别研究",
    original: "Blurred and occluded target recognition in terahertz images based on improved YOLOv5",
    source: "Scientific Reports", kind: "期刊论文",
    url: "https://www.nature.com/articles/s41598-026-56644-w",
    fact: "论文讨论太赫兹图像的质量和识别问题，研究范围涉及安检成像。当前记录仅覆盖图像研究，未核实门式整机应用。",
    priority: "P2", action: "跟进作者或设备厂商后续披露的整机评估与现场试点资料。",
    ratings: [7, 7, 8, 7, 6],
  },
  {
    field: "X 射线安检", topics: ["模型", "训练", "边缘部署"], date: "2026-06-04",
    title: "GSA-YOLO 研究评估 X 射线安检模型的计算开销",
    original: "GSA-YOLO enables high-efficiency real-time X-ray security inspection via structured sparsity and adaptive knowledge distillation",
    source: "Scientific Reports", kind: "期刊论文",
    url: "https://pubmed.ncbi.nlm.nih.gov/42236796/",
    fact: "作者报告轻量化训练研究结果，讨论计算成本与模型表现。论文中的实时性结论受实验设备和测量范围影响。",
    priority: "P1", action: "整理报告所列硬件平台和计时范围，标明是否包含图像读取与完整业务流程。",
    ratings: [8, 7, 8, 8, 8],
  },
  {
    field: "X 射线安检", topics: ["成像质量", "数据增强", "训练"], date: "2026-04-10",
    title: "XDenoiser 论文使用安检数据评估 X 射线图像去噪",
    original: "Enhanced X-ray image denoising via the synergy of linear attention and convolution",
    source: "Journal of X-Ray Science and Technology", kind: "期刊论文",
    url: "https://pubmed.ncbi.nlm.nih.gov/41960954/",
    fact: "研究涵盖公开安检图像及合成数据，评估图像去噪效果。文章于 4 月在线发表，收入 5 月刊。",
    priority: "P1", action: "分别归档成像质量指标和下游任务指标，标出尚缺实测证据的部分。",
    ratings: [8, 8, 8, 8, 8],
  },
  {
    field: "X 射线安检", topics: ["模型", "训练"], date: "2026-02-25",
    title: "Scientific Reports 刊发 X 射线安检图像轻量化训练研究",
    original: "A lightweight multi-scale detection framework for X-ray images with supervised contrastive learning",
    source: "Scientific Reports", kind: "期刊论文",
    url: "https://www.nature.com/articles/s41598-026-38000-0",
    fact: "研究以安检图像识别为应用背景，报告轻量化模型及其训练实验。",
    priority: "P2", action: "核对论文代码、模型与数据的开放情况及使用许可。",
    ratings: [7, 6, 8, 7, 7],
  },
  {
    field: "X 射线安检", topics: ["数据增强", "成像质量"], date: "2026-02-03",
    title: "机场行李安检数字孪生研究对比合成图像与实机图像",
    original: "Development and Validation of an X-ray Security Scanner Digital Twin for Synthetic Image Generation",
    source: "Communications of the IBIMA", kind: "期刊论文",
    url: "https://ibimapublishing.com/articles/CIBIMA/2026/228288/",
    fact: "研究面向机场行李安检的标注数据需求，比较合成图像与实机图像。作者报告两者在图像清晰度方面仍有差异。",
    priority: "P1", action: "评审合成图像质量结论时，区分视觉相似性、跨设备适用性与业务评测证据。",
    ratings: [8, 8, 8, 8, 9],
  },
];
