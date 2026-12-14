// 主体按独立法人列示。evidence 是核名依据，不是采集列表，也不代表独家合作关系。
export const COMPANIES = [
  {
    id: "nuctech", name: "同方威视", legal: "同方威视技术股份有限公司", en: "NUCTECH",
    aliases: ["NUCTECH","清华同方威视技术股份有限公司"], domain: "nuctech.com",
    evidence: "https://ggzyfw.beijing.gov.cn/xtgghbzbjg/20260609/5566179.html",
    note: "曾用名仅用于检索。与高校共同申请时保留所有申请人。",
  },
  {
    id: "hikrayin", name: "海康睿影", legal: "杭州睿影科技有限公司", en: "Hikrayin",
    aliases: ["杭州睿影科技","Hikrayin"], domain: "hikrayin.com",
    evidence: "https://disc.static.szse.cn/download/disc/disk03/finalpage/2026-04-18/75fe8e00-cccc-4d21-bf36-4172dfdf0140.PDF",
    note: "海康威视控股子公司。区分安检产品与工业检测业务。",
  },
  {
    id: "rayin-detection", name: "睿影探测", legal: "杭州睿影探测科技有限公司", en: "Hangzhou Rayin Detection",
    aliases: [], domain: null,
    evidence: "https://disc.static.szse.cn/download/disc/disk03/finalpage/2026-04-18/75fe8e00-cccc-4d21-bf36-4172dfdf0140.PDF",
    note: "杭州睿影科技有限公司全资子公司，单独统计公告与专利。",
  },
  {
    id: "haishen", name: "海深科技", legal: "海深智能科技（上海）有限公司", en: "Haishen",
    aliases: ["海深智能","海深智能科技(上海)有限公司"], domain: "haishentech.com",
    evidence: "https://www.haishentech.com/",
    note: "官网可核对主体和产品。静态介绍不作为新品首发。",
  },
  {
    id: "telesound", name: "声迅股份", legal: "北京声迅电子股份有限公司", en: "Telesound",
    aliases: ["声迅电子"], domain: "telesound.com.cn",
    evidence: "https://disc.static.szse.cn/download/disc/disk03/finalpage/2026-04-21/ca8e9f2e-2f95-4aed-8686-0058696f2292.PDF",
    note: "证券代码 003004。区分安检设备采购、驻场服务和维保。",
  },
  {
    id: "hikvision", name: "海康威视", legal: "杭州海康威视数字技术股份有限公司", en: "Hikvision",
    aliases: ["Hikvision"], domain: "hikvision.com",
    evidence: "https://disc.static.szse.cn/download/disc/disk03/finalpage/2026-04-18/75fe8e00-cccc-4d21-bf36-4172dfdf0140.PDF",
    note: "证券代码 002415。集团披露不直接归给睿影或睿影探测。",
  },
  {
    id: "huashi", name: "华视智检", legal: "浙江华视智检科技有限公司", en: "Huashi Intelligent Inspection",
    aliases: [], domain: null,
    evidence: "https://static.cninfo.com.cn/finalpage/2026-08-15/1225475590.PDF",
    note: "与大华股份分开追踪，集团新闻需注明实际业务主体。",
  },
  {
    id: "eastimage", name: "上海东影", legal: "上海英迈吉东影图像设备有限公司", en: "Eastimage",
    aliases: ["英迈吉东影","Eastimage"], domain: "eastimagesecurity.com",
    evidence: "https://www.syzbzx.com/jieguogongshi/615.html",
    note: "上海英曼尼安全装备有限公司另列核验，不作同一法人。",
  },
  {
    id: "bve", name: "北京真空电子", legal: "北京真空电子科技有限公司", en: "Beijing Vacuum Electronics",
    aliases: [], domain: "vetec.com.hk",
    evidence: "https://vetec.com.hk/zn/CETC-BeijingVacuumcompanyprofile.html",
    note: "中国电科十二所仅作关联线索，不合并为同一申请人。",
  },
  {
    id: "tianhe", name: "天和时代", legal: "深圳市天和时代电子设备有限公司", en: "Tianhe Times",
    aliases: [], domain: null,
    evidence: "https://ggzy.qingdao.gov.cn/PortalQDManage/ShareResources/CorpInfo?corpGuid=f1a0a5df-381b-452f-93ce-5bb014498235",
    note: "“安天下”仅作品牌线索，核对供应商全称后归属。",
  },
  {
    id: "obethz", name: "欧必翼", legal: "欧必翼太赫兹科技（北京）有限公司", en: "OBE THz",
    aliases: ["欧必翼太赫兹科技(北京)有限公司","OBETHZ"], domain: "obethz.com",
    evidence: "https://www.obethz.com/front/web/news.index",
    note: "OBE 缩写有歧义。展会演示和项目交付分开记录。",
  },
  {
    id: "grgintech", name: "运通智能", legal: "广州运通智能科技股份有限公司", en: "GRG Intelligent Technology",
    aliases: ["广州广电运通智能科技有限公司"], domain: "grgintech.com",
    evidence: "https://static.cninfo.com.cn/finalpage/2026-03-28/1225043413.PDF#page=6",
    note: "原广州广电运通智能科技有限公司。广电运通集团单独核验。",
  },
  {
    id: "fiscan", name: "中盾安民", legal: "北京中盾安民分析技术有限公司", en: "FISCAN",
    aliases: ["FISCAN"], domain: "fiscan.cn",
    evidence: "https://www.fiscan.cn/aboutus/410.html",
    note: "“神盾”仅作品牌线索，公安部第一研究所单独核验。",
  },
  {
    id: "hangxing", name: "航星机器", legal: "北京航星机器制造有限公司", en: "Beijing Hangxing Machinery",
    aliases: [], domain: null,
    evidence: "https://www.bspia.com.cn/show/584/type/company.html",
    note: "协会资料用于核名，项目归属以公告列名为准。",
  },
  {
    id: "iflytek", name: "科大讯飞", legal: "科大讯飞股份有限公司", en: "iFLYTEK",
    aliases: ["iFlytek"], domain: "xunfei.cn",
    evidence: "https://static.cninfo.com.cn/finalpage/2026-04-29/1225233595.PDF#page=22",
    note: "科大讯飞（苏州）科技有限公司单独核验，排除通用模型动态。",
  },
  {
    id: "visight", name: "唯思科技", legal: "唯思科技（北京）有限公司", en: "ViSiTech",
    aliases: ["唯思科技(北京)有限公司","ViSiTech"], domain: "visight.cn",
    evidence: "https://www.ccgp.gov.cn/cggg/zygg/cjgg/202609/t20260909_27293079.htm",
    note: "采用公告列明的供应商全称。海关软件服务与设备销售分列。",
  },
] as const;
