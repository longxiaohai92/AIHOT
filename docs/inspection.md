# 智能安检信源与研发周报

截至 2026 年 12 月 14 日，名录覆盖 16 个独立主体。进入 `/watch`，先选企业，再选中标成交、候选公示、发明公开、发明授权或相关动态。每个企业都有核名依据和按全称检索的入口。

**先分清两组数据。** 友商页的[人工核对记录](../industry/briefs.ts)是可以逐条回查的有限样本，不计入当天热度、日报或中标总额。最新采集内容通过页面上的“站内动态”“站内发明专利”“站内中标成交”进入。没有样本的企业仍可查询原始公告，不应据此判断其没有新进展。默认关闭联网采集和模型调用。

## 先盯哪些信源

| 观察事项 | 优先读什么 | 已配置的方式与边界 |
|---|---|---|
| 采购结果 | [中国政府采购网](https://www.ccgp.gov.cn/cggg/)中央和地方的中标、成交栏目 | 4 个网页列表，初始间隔 20 分钟。按安检、安防、查验、旅检等关键词筛标题。标题只有项目代号的标段可能漏掉，按供应商全称补查正文。 |
| 城轨与机场项目 | [北京市公共资源交易服务平台](https://ggzyfw.beijing.gov.cn/)的政府采购、工程、河北协同结果，[中国航空集团结果公告](https://pur.airchina.com.cn/001/001004/moreinfo.html) | 4 个网页列表，初始间隔 30 或 60 分钟。分别记录标段、联合体、服务与设备。其他城市和运营单位仍需补源。 |
| 产品与项目交付 | [海康睿影](https://www.hikrayin.com/news-events/)、[上海东影](https://www.eastimagesecurity.com/Company-News-ic262224.html)、[欧必翼](https://www.obethz.com/front/web/news.index)、[运通智能](https://www.grgintech.com/company-news/) | 4 个企业新闻列表，初始间隔 4 小时。企业文章能证明其公开表述，现场验收另查客户公告。其余 12 家尚无独立启用的新闻列表。 |
| 发明公告 | 先按完整申请人检索 [Google Patents](https://patents.google.com/)，再回到[国家知识产权局](https://epub.cnipa.gov.cn/)核对文献号和日期 | 4 组中国发明检索配置覆盖全部主体，含运通智能旧称。检索接口没有获得稳定性验证，默认停用。官方公告由 `cnipa-notices` 接收外部报送。没有自动接入国家知识产权局。 |
| 补录与更正 | 采购人、招标代理机构、[深交所](https://www.szse.cn/)或[巨潮资讯](https://www.cninfo.com.cn/)的公告原文 | `procurement-notices`、`listed-disclosures` 接收外部报送。合并转载，核对更正、取消、额度变化与主体变更。 |
| 技术前沿 | [arXiv 检索接口](https://info.arxiv.org/help/api/user-manual.html)的公开预印本，附作者和原文 | `arxiv-screening` 以 Atom 检索 X 射线安检、行包检查、金属探测门、毫米波、太赫兹、液检与炸检领域的英文材料。按首次提交时间排序，最多取 40 条，标题或摘要还需命中安检短语。模型、训练、增强和成像质量作为阅读方向。会议录用和产品交付另查原文。 |
| 行业标准征求意见 | [中国民航局意见征集](https://www.caac.gov.cn/HDJL/YJZJ/) | `caac-screening-drafts` 先按安检标题筛选。征求意见稿标注截止时间，正式发布后另行核实编号、效力和实施日期。标题未提安检的合并征求意见可能漏报。 |
| 标准公告批次 | [国家标准委公告目录](https://std.sacinfo.org.cn/index.htm)、[北京市市场监管局](https://scjgj.beijing.gov.cn/zwxx/gs/dfbzgg/) | `sac-standard-notices` 读取全国国标、行标和地标三个栏目，`beijing-standard-notices` 读取北京公告。两者用 `isolated` 保存批次线索，不进入精选和热榜。公告可能分多页或仅附文件，不能据批次标题认定具体标准变更。 |
| 标准题录 | [国家标准全文公开系统](https://openstd.samr.gov.cn/)、[行业标准平台](https://hbba.sacinfo.org.cn/)、[地方标准平台](https://dbba.sacinfo.org.cn/) | 核验每项标准的编号、年份、适用地区、代替关系、实施和废止日期。按国标、行标、地标分别使用 `gb-screening-standards`、`hb-screening-standards`、`db-screening-standards` 外部报送，只接受预设官方路径。 |

[信源清单](../industry/sources.json)内含 15 个启用的网页列表（含 2 个单独归档的公告源）、4 个默认停用的候选网页列表、1 个 Atom 检索源、4 个默认停用的专利检索源、6 个报送入口。上述新增列表和 Atom 源均须在运行环境实机试抓。单篇网页能查到不代表可以持续自动采集。栏目可能改版、只返回首页或在浏览器中加载。暂不将转载聚合站、公众号搬运稿、无日期产品页当成自动更新依据。

### 版本核对

[标准台账](../industry/standards.ts)保存人工核实的版本。早于 2026 年的现行标准用于对照。批次公告日期、标准发布日期和实施日期含义不同，地方标准需保留发布辖区。新版已发布但仍待实施时，保留旧版记录。没有在检索首页找到某一版，不足以判定废止。

`--standards` 单次只读[国家标准全文公开系统的 GB 15208 系列检索首页](https://openstd.samr.gov.cn/bzgk/std/std_list?p.p1=0&p.p2=%E5%BE%AE%E5%89%82%E9%87%8FX%E5%B0%84%E7%BA%BF%E5%AE%89%E5%85%A8%E6%A3%80%E6%9F%A5%E8%AE%BE%E5%A4%87&p.p90=circulation_date&p.p91=desc)。它按中文标准编号比对名称、状态、发布日期和实施日期，输出未收录版本和变化，不写数据库、不修改台账、不触发推送。缺列、日期异常或无可用题录会报错。其他系列、行标和地标需结合公告批次到对应平台复核。收集到新条目后，先核对官方原文，再分别更新台账和按需报送动态。报送不会自动改写台账。

### 归属与日期

- [企业档案](../industry/companies.ts)逐家列出法定名称、别名、核名链接及容易混淆的主体。核名用企业官网、交易所披露、协会或采购平台记录，不能据此推定企业当前工商状态或所有关联关系。
- 广州运通智能科技股份有限公司保留旧称“广州广电运通智能科技有限公司”。海康威视、杭州睿影科技、杭州睿影探测分别追踪。上海英迈吉东影与上海英曼尼分开，科大讯飞的苏州公司也不并入集团。品牌“安天下”“神盾”和缩写 OBE 只作线索。
- 仅接收北京时间 **2026-01-01 00:00 起**的进展。所有内置信源都设有严格下界 `2025-12-31T15:59:59.999Z`。无可信日期不收，转载日期不能刷新旧闻。核名材料可以早于起点，仅用于主体识别。归档看本次公示、授权或正式实施的日期，早年申请在 2026 年获授权仍收录。
- 中国发明申请公开与授权按文献号后缀 A、B 及对应公告日分别记录，同一申请追踪后续变化。联合申请保留各方，不能把发明人写成申请人。实用新型、外观设计、软著不计入发明。授权公告仅证明该次公告，当前法律状态另查。日报报头统计本期新列为主报道且有一手依据的发明授权条目，不能当作全行业授权量。
- 采购按项目号、标段、公告阶段归组。预算、限价、单价、成交总价分开。联合体未公开分工时不拆金额。公告标题出现品牌时，仍要看供应商字段。中标、签约、发货、试点及现场验收各记一次实际进展。

### 实际案例与产品研发动作

| 可回查的材料 | 结论 | 产品研发部下一步 |
|---|---|---|
| [京港地铁维保候选公示](https://cgci.china-tender.com.cn/jgfw/153326.jhtml) · 12 月 10 日 | 同方威视为第二标段第二候选人。[12 月 14 日结果](https://cgci.china-tender.com.cn/jgfw/153860.jhtml)确认恒安卫士中标 | P2 关联两次公告，按实际中标方核对维保周期和交付范围。 |
| [国货航维保成交公告](https://pur.airchina.com.cn/001/001004/20261125/0c8b16e5-3db4-4c2b-9b73-4af716e845e5.html) · 11 月 25 日 | 同方威视是设备品牌，成交单位是北京昊海立德科技有限公司 | P2 核对第三方维保与原厂版本支持的责任边界。 |
| [华视智检 CN117030758B](https://patents.google.com/patent/CN117030758B/zh) · 11 月 13 日 | 发明授权公告，按该次公告日收录 | P1 将公开和授权文本并列，记录需要进一步评审的范围变化。 |
| [石家庄轨交采购结果](https://ggzyfw.beijing.gov.cn/xtgghbzbjg/20260609/5566179.html) · 6 月 9 日 | 13,377,924 元为联合体中标总价 | P1 提取系统交付和验收清单，等待分工披露后再拆解。 |

## 产品研发周报如何选题

只写发生了变化的事项。先交代主体、日期、证据和阶段，再给建议、优先级以及下一次可以复查的文件。周报末尾说明下周核对什么。没有足够证据时保留事实，不补设内部差距或资源安排。

| 优先级 | 什么时候用 | 建议交付物 |
|---|---|---|
| P0 本周核对 | 已确定且临近的强制实施、准入或验收变化，有明确日期和受影响产品 | 按条款列出受影响版本、待补材料、复核期限 |
| P1 近期评审 | 可核实的采购结果、客户部署、产品升级、认证或相关发明进展 | 需求与版本对照、验收范围或专利复核清单 |
| P2 持续跟踪 | 候选、预告、征求意见、展会展示或厂商单方声明 | 下一份可确认结果的文件及触发升级条件 |

优先关注轨交、铁路、民航、口岸和公共场馆，特别是边缘部署、集中判图、液体安检和人包关联的采购及交付要求。排除纯工业质检、医学影像、通用大模型榜单、无关财务波动、招聘、会议合影、旧稿转发和没有实质变化的宣传稿。[模型榜](https://aihot.news/leaderboard)与[重置监控](https://aihot.news/codex-reset)保留为独立外链，不进入安检热榜。桌面侧栏的“模型”分组和手机“我的”页均提供两项入口，手机底栏另有模型榜。

线上按五维权重评分，精选门槛为 60 / 65 / 76。首分距门槛不超过 12 分时复评，两次取平均并向下取整。P0–P2 属于研发建议，与入选分数分开。实际运营后抽取 100–200 条正反样本，按[校准说明](selection.md)评测后再改门槛。

## 启动与验收

1. 按[部署说明](deploy.md)创建空库、迁移、导入信源。沿用旧实例时，导入只新增未出现的 ID，旧信源和旧文章仍在。优先使用独立数据库，避免旧行业内容混入。不要删除旧库。
2. 本地运行 `node scripts/check-inspection.ts`，检查日期边界、主体与主题对应、专利检索词及样本编号。它不依赖数据库或网络。
3. 安装依赖并迁移数据库后，用下方命令指定列表做一次只读试抓。确认目标站允许访问，核对原文 URL、正文标题、日期、主体及误收情况。零条时先检查原页是否正好没有匹配项目。试抓不会写入文章、调用写作模型或替用户启用信源。

```bash
COLLECT_ENABLED=true node --env-file=.env scripts/check-inspection.ts --live ccgp-dfgg-zbgg airchina-results hikrayin-news
COLLECT_ENABLED=true node --env-file=.env scripts/check-inspection.ts --live arxiv-screening caac-screening-drafts sac-standard-notices beijing-standard-notices
COLLECT_ENABLED=true node --env-file=.env scripts/check-inspection.ts --standards
```

4. 专利检索源先逐组试抓并对照已知文献，核实返回字段和共同申请人的覆盖情况。若服务授权、可用性或数据质量不满足要求，维持停用，改用已获授权的数据服务或人工核实后走[外部报送](sources.md#外部推送接口)。按实际来源选用 3 个预设 ID 之一，携带原始链接和公告日期。标准题录使用上表列出的另外 3 个 ID。只接受各自配置的来源路径。缺少 `INGEST_TOKEN` 或未放开采集时不能报送。
5. 确认模型、预算和域名后再将实际部署环境中的 `COLLECT_ENABLED` 和 `MODEL_CALLS_ENABLED` 设为 `true`。检查最新动态、同一企业的申请公开与授权分栏、分包金额和周报建议。历史回灌不会变成今日热点。保持对外推送关闭，除非另有授权。

## 列表信源可靠性检查

先对照[信源验收样例](source-review.md)核对候选列表、公告阶段与适用范围。

先按原站允许的频率分时段试抓。以下命令只让当前进程访问列表。省略 ID 时会逐个检查所有启用的直连 GET 列表，包括单独归档的标准批次。显式指定 ID 可单独核验停用的网页列表，不会启用该源。停用的专利检索、外部报送、付费渲染和带自定义请求头的接口不参与。默认执行配置检查和单独运行 `--history` 都不联网。

```bash
COLLECT_ENABLED=true node --env-file=.env scripts/check-inspection.ts --audit arxiv-screening sac-standard-notices
COLLECT_ENABLED=true node --env-file=.env scripts/check-inspection.ts --audit nra-standard-drafts beijing-bid-candidates mot-policy-notes cgci-service-results
node --env-file=.env scripts/check-inspection.ts --history nra-standard-drafts beijing-bid-candidates mot-policy-notes cgci-service-results
node --env-file=.env scripts/check-inspection.ts --history
```

每轮结果以 JSON 输出并保存在 `AIHOT_DATA_DIR/source-audits/`，默认是 `.data/source-audits/`。无需开启后台任务。沿用正式解析器、关键词与链接规则、去重、详情页预算和日期边界，不复用文章库里的旧标题或日期。只保存统计和配置摘要，不保存原文或请求参数，不写入文章、不调用模型、不推送。列表错误或详情读取失败时仍保留全批结果，退出码为 1。

| 观测项 | 如何读数 |
|---|---|
| `error`、`httpStatus`、`ms` | 区分网络故障、站点 HTTP 响应、不可用页面、解析或配置错误。耗时含详情补全。 |
| `parsed`、`matched`、`duplicates` | 解析器返回条数、通过链接和主题规则的条数、其中按文章身份进一步去掉的重复条数。网页解析器可能已去掉相同链接。未设关键词的来源不会自动判断主题。 |
| `detailAttempts`、`detailFailures`、`detailRefused`、`pending` | 详情尝试、读取失败、被拒及待补全数量。待补全可能包含需重试的失败页。 |
| `undated`、`outsideWindow`、`kept`、`newest` | 去重、补全后缺日期、日期越界和可收录的数量，以及可收录条目中最新的发布时间。零条可能是当天没有匹配内容，需与原站比对。 |

`--history` 只汇总近 7 天同一配置下的试抓，按北京时间统计覆盖天数。对照尝试次数（`attempts`）、列表解析成功次数（`parsedRuns`）、有可收录条目的轮次（`withItems`），以及最新发布时间超过此前最高值的轮次（`advances`，首轮不计）。一次成功不能证明长期可用。记录为空表示尚未观测。抽查主题准确性和漏收时，另用 `--live` 对照官方原文及已知公告，尤其留意只有附件或项目代号的条目。

上线后的[信源健康检查](../packages/backend/src/sources/health.ts)另读真实采集记录，检查近 7 天失败、详情缺失、缺日期和反复修订，并用近 90 天自身发稿间隔判断静默。没有模块用途的独立归档源不在这项统计中，仍需单独核对标准公告。相关回归用例见 [source-health.test.ts](../tests/source-health.test.ts) 和 [sources.standalone.test.ts](../tests/sources.standalone.test.ts)。
