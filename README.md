# 智能安检热点

跟踪 2026 年以来的智能安检技术、标准变更及 16 家企业的发明公告、中标成交、产品发布和项目交付。日报、周报与月报面向产品研发团队，事实与 P0 / P1 / P2 建议分开写。

- 首页沿用精选、热点榜和日期时间线。桌面与手机都可以直接切换中标成交、发明专利、产品动态、项目落地、技术前沿、政策标准和行业观察。卡片上的 AI 评分沿用实时筛选结果，研发优先级单独显示。
- 新安装时，首页和全部动态分别检查是否已有正式发布。尚无内容的列表会显示[已核对的公开资料](industry/reviewed.ts)，可按分类筛选，在全部动态中搜索。精选略去只有品牌提及的公告。每个列表有正式内容后即切回线上数据，空分类和无结果的搜索保持为空。核对资料不写入数据库，不计入热度、报告或 API 统计。
- [信源、核验案例与研发优先级](docs/inspection.md)说明如何识别公告阶段、优先盯哪些站点、哪些内容不收。
- [企业名录](industry/companies.ts)保留每家公司的法定名称、核名依据及容易混淆的主体。[人工核对记录](industry/briefs.ts)可在 `/watch` 按公司和阶段筛选，独立于站内实时采集。人工核对样本的参考评分由五项示例分按行业提示词权重计算，满分 100 分，不参与实时精选与热度统计。
- 技术前沿（`/research`）按设备方向和图像专题筛选[人工核对的公开资料](industry/research.ts)，区分期刊论文、预印本、机构清单与厂商披露。查看有新进展的站内条目可用 `/all?category=research`。
- 标准追踪（`/standards`）按层级、状态、设备和地区核对[标准题录](industry/standards.ts)，保留 2026 年前的版本作对照，不把基线当作新闻。到达计划实施日后提示复核，不推断废止。新增动态见 `/all?category=standards`。两页的题录及样本均需要人工核验更新，采集入库不会自动修改它们。
- 已配置 15 个网页列表、1 个论文订阅、[4 个待试抓的网页列表](docs/source-review.md)、4 个默认停用的专利检索源和 6 个外部报送入口。上线前按原文核对真实试抓结果。[模型榜](https://aihot.news/leaderboard)和[重置监控](https://aihot.news/codex-reset)直接打开原站页面。

## 本地启动

准备 Node.js 24.22.1 或更高的 24.x 版本、Docker 和 Compose。从本仓库根目录运行以下命令，已有 `.env` 时跳过初始化。

```bash
node scripts/check-inspection.ts
node scripts/init-env.ts
docker compose up -d --build
```

打开 [首页](http://localhost:3000/) 或 [友商追踪](http://localhost:3000/watch)。新环境默认关闭采集、模型调用及对外推送，动态列表为空时可以直接查看核对记录。已有实例请先读[升级说明](docs/deploy.md#更新)，旧库不会自动清空。前端通过 HTTP 读取服务端发布的内容。

## 检查

安装依赖并准备可建库的 PostgreSQL 测试账号。最后一行需要站点已在本机 3000 端口运行。

```bash
npm ci
npm run typecheck
DATABASE_URL=postgres://127.0.0.1:5432/inspection_test npm test
npm run build -w @aihot/web && npm run test:web
node scripts/smoke.ts
```

## 文档

| 文档 | 内容 |
|---|---|
| [把它改成你的行业](docs/customize.md) | 站名、分类、主题、信源、提示词、门槛、模型、品牌，一步一步来 |
| [信源](docs/sources.md) | 六种信源怎么配，分级和全文，抓取频率，旧文和存档，固定起点 `publishedAfter`，外部推送接口 |
| [精选与校准](docs/selection.md) | 一条资料怎么变成精选、怎么编进日报周报月报，怎么用自己的样本校准 |
| [事件归组与关系评测](docs/grouping.md) | 事件关系怎么判断，怎么用自己标注的成对样本评测 |
| [综述评测](docs/story-digest-evaluation.md) | 改事件综述提示词前，怎么在同一批事件上并排比较 |
| [部署](docs/deploy.md) | Docker、域名和 HTTPS、中国大陆、更新、备份、花多少钱，不用 Docker 时在 Linux、macOS（Windows 用 WSL2）上怎么跑 |
| [架构](docs/architecture.md) | 三个进程、几条不变的规则、目录、模块、数据库迁移、对外出口、测试 |

技术栈：Node.js 24 · TypeScript · React Router（服务端渲染）· Fastify · PostgreSQL · pg-boss · Tailwind CSS · Docker Compose。

基于[开源框架](https://github.com/KKKKhazix/AIHOT)定制。

## 许可

代码使用 [MIT 许可证](LICENSE)。AIHOT 的名字和 Logo 不在许可范围内。字体有自己的许可，见 [NOTICE](NOTICE)。
