# 智能安检信源验收

2026 年 12 月 14 日对公开网页做了一次抽查。这里记录的是网页能否读到带日期的条目和原文证据。站内解析器须在部署环境独立试抓，历史稳定性要看多轮结果。正式发布前按网站的访问规则、授权范围和频率要求验收。

## 优先验证的四个列表

四个列表在 [信源配置](../industry/sources.json) 中默认停用。显式指定 ID 可运行[只读验收](inspection.md#列表信源可靠性检查)。试抓不会启用定时采集。

| 信源及 ID | 核对样例 | 接收和排除条件 |
|---|---|---|
| [国家铁路局标准征求意见](https://source.nra.gov.cn/hdjl/zqyj/bzzqyj_1/index.shtml) `nra-standard-drafts` | [9 月 28 日三项铁路旅客运输安全检查要求征求意见](https://www.nra.gov.cn/xxgk/gkml/ztjg/bzyj/202609/t20260928_352112.shtml) | 一份批次公告可对应多份草案。保留草案属性，另查正式发布和实施日期。 |
| [北京市工程建设中标候选人](https://ggzyfw.beijing.gov.cn/jyxxzbhxrgs/index.html) `beijing-bid-candidates` | 首都机场项目 MHH1X250023 的[候选公示](https://ggzyfw.beijing.gov.cn/jyxxzbhxrgs/20260603/5558354.html)与[结果公示](https://ggzyfw.beijing.gov.cn/jyxxzbgg/20261021/5755933.html) | 列表常有公示起止两日，使用详情页发布时间。按项目和标段关联两个阶段，只对正式结果计中标。 |
| [交通运输部政策解读](https://www.mot.gov.cn/gongkai/zcjd/) `mot-policy-notes` | [轨道交通运营管理规定解读](https://www.mot.gov.cn/gongkai/zcjd/202611/t20261116_4227792.html)与[部令原文](https://xxgk.mot.gov.cn/jigou/fgs/202611/t20261116_4227791.html) | 推荐区和列表区可重复同一个网址。解读用于补充背景，条文和实施日期以正式文件为准。 |
| [中国通用招标网服务公示](https://cgci.china-tender.com.cn/jgfw/index.jhtml) `cgci-service-results` | 京港地铁 0702-2640CITC6001-2 第 02 标段的[候选公示](https://cgci.china-tender.com.cn/jgfw/153326.jhtml)与[结果公告](https://cgci.china-tender.com.cn/jgfw/153860.jhtml) | 12 月 10 日公示把同方威视列为第二候选人。12 月 14 日公告确认中标人为恒安卫士。保留两份证据，不将他人的中标记给同方威视。 |

部分样例已离开当前列表首页。验收时分别核对当期首页与历史原文，不能要求一次轮询找回全部旧样例。

## 现有列表抽查

- 15 个网页入口中有 9 个可读到带日期的列表。包括北京两类结果、国航采购、海康睿影、上海东影、运通智能、标准信息公共服务平台公告、北京地方标准公告、民航局意见征集。检查发布日期的写法，海康睿影使用英文月份。
- 中国政府采购网的 4 个网页、河北协同交易的目录地址和欧必翼此次未能读取。河北协同的[显式首页](https://ggzyfw.beijing.gov.cn/xtgghbzbjg/index.html)能读到列表。先在目标环境对照原目录和该地址，单次失败不足以判定原入口失效。
- 论文 Atom 检索另计，此次未能读取当前查询。专利检索组及外部报送不纳入网页成功率。
- 线上 [sourceHealth](../packages/backend/src/sources/health.ts) 根据近期抓取、缺日期、频繁修订、详情异常和过往产出节律判断是否需要复查。[测试用例](../tests/source-health.test.ts)覆盖异常与安静期。无模块用途的独立归档源不参加该统计，需看批量试抓记录。

## 学术及设备资料补充

- [Crossref REST API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/) 用于补充期刊文献的 DOI、出版时间和更正信息。[日期过滤](https://www.crossref.org/documentation/retrieve-metadata/rest-api/rest-api-filters/)应区分索引更新和论文发表，保留预印本与正式版本的关系。
- [英国交通部航空安检设备清单](https://www.gov.uk/government/collections/aviation-security-screening-approved-equipment-list) 需逐项核对[子页面更新记录](https://www.gov.uk/government/publications/approved-security-scanners)。记录适用地区及版本，不推断国内准入。

以上两项目前仅作交叉核对。来源权威性、抓取稳定性和单条事件的阅读价值分别判断。
