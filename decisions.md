# APIPod 增长与产品决策账本（Decision Ledger）

> **维护约定（内部工程与增长账本，由 `docs/.mintignore` 隔离，不挂载公开 Mintlify 导航或直链）**
> 1. **最新在最上面**：新增重大增长/计费/转化或监控决策时，在文件顶部追加 `D<N>`。
> 2. **严格四栏结构**：
>    - **决定**：决策人 + 原话逐字引用并注明出处（Owner 评审意见 / PR 描述 / Commit 原文，严禁转述或编造伪原话）。
>    - **数据**：上线前真实生产基线数字、明确 UTC 时间窗口及 `apipod-admin` 只读查询命令来源。
>    - **改动**：真实 PR 编号 / Commit SHA 与核心配置项、接口或环境变量。
>    - **之后**：上线 14 天 / 30 天后回填同口径真实指标变化与去留结论；未到期前统一标注 `待复盘（计划 YYYY-MM-DD 14d / YYYY-MM-DD 30d 回填）`。

---

## D4 · 砍掉自建实验平台与新表，改提零 DDL 极简版无状态 6 小时充值掉单泊松告警与 `docs/decisions.md` 决策台账（2026-12-30）

- **决定**：Owner（`cnych`）拍板（2026-12-30）；针对跨 Bot 交接的原含自建服务端 A/B 实验底座方案（PR #118，76 文件 / `+12,438` 行），Owner 审阅指出：「其实我是不懂这次改动好像还挺大的，这个需求真实存在吗」，经结合生产真实首充样本量复盘后拍板：「砍掉自建实验平台与新表，改提零 DDL 极简版（仅保留无状态充值掉单告警 + 决策台账）」。
- **数据**：通过本机 `apipod-admin` 只读采集生产真实基线：
  - `apipod-admin dashboard --range 7d --json`（UTC 窗口 `2026-12-23T00:00:00Z .. 2026-12-29T12:35:55Z`，实际采样时长 `6d 12h 35m 55s` = `156.60` 小时 ≈ `26.10` 个 6 小时时段）：成功充值总额 **`$25,238.07`**，成功充值订单 **`775` 笔**（按实际 `26.10` 个时段折算每 6 小时均值为 **`29.69` 笔**，按名义 `7×4=28` 个时段折算为 `27.68` 笔），充值人数 **`360` 人**，新增注册 **`511` 人**。
  - `apipod-admin dashboard --range 30d --json`（UTC 窗口 `2026-11-30T00:00:00Z .. 2026-12-29T12:35:58Z`，实际采样时长 `29d 12h 35m 58s` = `708.60` 小时 ≈ `118.10` 个 6 小时时段）：成功充值总额 **`$135,115.84`**，成功充值订单 **`3,863` 笔**（按实际 `118.10` 个时段折算每 6 小时均值为 **`32.71` 笔**，按名义 `30×4=120` 个时段折算为 `32.19` 笔），充值人数 **`930` 人**，新增注册 **`2,353` 人**。
  - `apipod-admin growth funnel --json` 关键样本量事实：近 7 天（UTC `2026-12-24 .. 2026-12-30`）注册 **`491` 人**、首充 **`99` 人**；近 30 天（UTC `2026-12-01 .. 2026-12-30`）注册 **`2,361` 人**、首充 **`526` 人**（日均首充约 **`14–17` 人**；对比 `2026-11-29 .. 2026-12-28` 自然日窗口 `registered = 2,388`、`first_recharge = 542` / `22.70%`、`repeat_recharge = 241` / `44.46%`）。数据证明：全站每 6 小时约 `28–30` 笔总充值完全满足泊松异常止损的统计显著性门槛（`λ >= 4.0`），但首充日均 `14–17` 人的样本规模与开发者充值金额高方差尚不足以支撑多组充值档位 A/B 分流，故砍掉重型自建实验底座。
- **改动**：PR #119（核心提交 `16eb172f`，分支 `feat/growth-stateless-poisson-ledger`）；**零数据库 DDL、零前端改动**（原重型 PR #118 已关闭归档）；落地无状态 6 小时同时段充值异常泊松告警（只读聚合既有 `billing_records` + `users` + `user_attributions`，严格剔除内部/测试账号，`λ >= 4.0` 且对数域 `math.Lgamma` 累计概率 `P(X <= k | λ) < 0.02` 触发，Redis `SET growth:recharge_anomaly:dedup <rfc3339> NX EX 7200` + 单副本内存 `2h` 静默去重兜底，`cmd/scheduler` 每 `30m` 巡检，可选配置项 `GROWTH_ALERT_WEBHOOK_URL` / `GROWTH_ALERT_WEBHOOK_TIMEOUT` / `GROWTH_ALERT_EMAILS` 带 `SanitizeAlertError` 密钥脱敏推送支付方式/国家/新老客三维诊断简报）、只读观测接口 `GET /admin/growth/anomalies`、CLI 子命令 `apipod-admin growth anomalies`，以及决策台账 `docs/decisions.md` + `docs/.mintignore` 直链隔离。
- **之后**：待复盘（计划 2027-01-13 14d / 2027-01-29 30d 回填：6 小时泊松报警触发次数、误报率与支付异常平均发现耗时 MTTR）

---

## D3 · 模型系列页直达试跑、实时单次估价、移动端 MCP 避让与转化漏斗重构（2026-12-27）

- **决定**：Owner（`cnych`，PR #114 作者与合并人）；PR #114 描述原文逐字引用：「基于增长评审方案「模型系列页首次使用体验优化」（关联验收项 `item:213`），本 PR 聚焦 `/models/{series}` 到可运行详情页 `/models/{series}/{model}` 的首次使用与转化链路优化，完整覆盖通用系列模板、50+ 服务端/客户端定制系列落地页、四语（`zh-CN / en / ja / es`）及全响应式尺寸：1. **彻底消除移动端与详情页 MCP `$0.20` 浮卡遮挡（P0）**：解决未登录/符合资格用户在 `360×800`、`390×844`、`430×932` 系列页首屏主按钮与详情页底部固定「运行」按钮中心被 MCP 浮卡盖住的问题。2. **打通模型系列页一键直达同系列推荐模型 Playground**：复用既有详情页 Playground，绝不在页面打开或跳转时自动提交任何付费任务，且直接展示与详情页 100% 同源的实时动态单次估价。3. **补齐防重防串的系列转化漏斗**：在不污染 SEO 纯净内链、不采集用户 Prompt 正文与敏感信息的前提下，实现可复核的同会话同系列详情到达与转化归因。」（出处：GitHub PR #114 描述及 Merge Commit `d2c039f8fc7ea830604acf7df537c86f0d9af845`）
- **数据**：通过 `apipod-admin` 只读回溯上线前 30 天完整自然日基线：
  - `apipod-admin growth funnel --start-date 2026-11-27 --end-date 2026-12-26`（UTC 日期窗口 `2026-11-27 .. 2026-12-26`，`touch=first`）：全站 `registered = 2,339` → `api_key_created = 975`（`41.7%`，中位 TTV `4m18s`）→ `first_experience_succeeded = 223`（`9.5%`，中位 TTV `3.2d`）→ `first_production_call_succeeded = 437`（`18.7%`，中位 TTV `45m34s`）→ `first_recharge = 546`（`23.3%`，中位 TTV `13m26s`）→ `repeat_recharge = 251`（占首充 `46.0%`）；其中 **`models` 首触落地组**：`registered = 745`、`api_key_created = 320`、`first_experience_succeeded = 66`、`first_production_call_succeeded = 128`、`first_recharge = 155`（付费转化率 **`20.8%`**，低于 `home` 的 `24.9%` 与 `spicy` 的 `28.5%`）、`repeat_recharge = 70`。
- **改动**：PR #114（Merge Commit `d2c039f8fc7ea830604acf7df537c86f0d9af845`，版本标签 `v1.2.16`，合并时间 `2026-12-27T01:31:10Z`）；纯前端变更（零后端/零 SQL 迁移/零新增环境变量）：重构 `/models/{series}` 系列落地页一键直达推荐模型 Playground CTA、接入 `pricing_config` 100% 同源实时单次估价与 `reconcileModelCardBlurb` 动态费率对账、移动端 `< 768px` 与模型详情页底部运行栏 MCP `$0.20` 浮卡避让、同会话同系列详情到达与试跑转化漏斗事件。
- **之后**：待复盘（计划 2027-01-10 14d / 2027-01-26 30d 回填）

---

## D2 · 免费工具内链喂权、PostHog 公开页 `0.15` 采样脱敏录屏、Playground/Studio 零占位「热门提示词」弹窗与成品跨免费工具接力（2026-12-26）

- **决定**：Owner（`cnych`，PR #109 / PR #110 作者与合并人）；PR 描述与提交原文逐字引用：
  - PR #109：「在官网首页中下部挂载 `06 / Free Tools` 模块（位于 `Prompts` 与 `Blog` 之间，**绝不挤占 Hero 首屏**，且 `Prompts (muted) → FreeTools (light) → Blog (muted) → FAQ (light)` 形成清晰柔和的色阶交替）」「新增环境变量（可选）：`NEXT_PUBLIC_POSTHOG_REPLAY_SAMPLE_RATE`（默认 `0.15`，合法区间 `[0, 1]`，设为 `0` 瞬时关闭录屏）。」（出处：GitHub PR #109 描述及 Merge Commit `fec00ac05cdda6ab58cf236228f55d3e72fb36f6`）
  - PR #110：「Playground 与 Studio 等待态精选 Prompt 灵感流及成品免费工具免重传接力」「移除模型页上方预设芯片，Playground 与 Studio 新增热门提示词弹窗选择器」（出处：GitHub PR #110 提交记录及 Merge Commit `f30c1e43c5ad9fc19ab0ce1a61c23d16eef146ad`）
- **数据**：通过 `apipod-admin` 只读回溯上线前 30 天完整自然日基线：
  - `apipod-admin growth funnel --start-date 2026-11-26 --end-date 2026-12-25`（UTC 日期窗口 `2026-11-26 .. 2026-12-25`，`touch=first`）：全站 `registered = 2,341` → `api_key_created = 985`（`42.1%`）→ `first_experience_succeeded = 220`（**`9.4%`**，中位 TTV `4.3d`）→ `first_production_call_succeeded = 452`（`19.3%`）→ `first_recharge = 557`（`23.8%`，中位 TTV `13m12s`）→ `repeat_recharge = 260`（占首充 `46.7%`）；其中 `tools` 首触落地组 `registered = 1`、`first_recharge = 0`（`0.0%`），`home` 首触落地组 `registered = 863`、`first_recharge = 214`（`24.8%`）。
  - `apipod-admin growth channels --start-date 2026-11-26 --end-date 2026-12-25`（UTC 日期窗口 `2026-11-26 .. 2026-12-25`）：`playground` 渠道 **`88,617` 次请求**（成功率 `83.9%`）/ **`760` 活跃用户** / 消耗 **`$68,126.5220`**；`studio` 渠道 **`5,571` 次请求**（成功率 `86.3%`）/ **`100` 活跃用户** / 消耗 **`$2,095.3690`**。
- **改动**：PR #109（Merge Commit `fec00ac05cdda6ab58cf236228f55d3e72fb36f6`，`2026-12-26T11:16:01Z`）与 PR #110（Merge Commit `f30c1e43c5ad9fc19ab0ce1a61c23d16eef146ad`，`2026-12-26T11:36:03Z`）；新增前端可选环境变量 `NEXT_PUBLIC_POSTHOG_REPLAY_SAMPLE_RATE=0.15`（公开页白名单录屏 + 全链路 `ph-no-capture` 隐私脱敏）、首页 `frontend/lib/tools/home-free-tools.ts` 6 款浏览器免费工具 SSR 直出 `<a href>` 喂权模块、Playground 与 Studio 零首屏占位「热门提示词」弹窗选择器、生成等待态同模型/同模态精选 Prompt 灵感流及生成成品一键免重传接力 `/tools/*`。
- **之后**：待复盘（计划 2027-01-09 14d / 2027-01-25 30d 回填）

---

## D1 · 全站首次访问 MCP `$0.20` 体验金悬浮引导卡片（14 天冷却 + 压制同轮公告弹窗 + 模型页感知）（2026-12-25）

- **决定**：Owner（`cnych`，PR #100 作者与合并人）；PR #100 描述原文逐字引用：「在受支持的公开页与 Studio 上线全站 MCP 体验金（动态读取 `mcp_signup_bonus_usd`，当前 `$0.20`）高质感光学玻璃悬浮引导卡片，最大化新老合格用户首次连接 Remote MCP 转化，同时严格保障零假承诺、零弹窗套娃与移动端非侵入体验。」（出处：GitHub PR #100 描述及 Merge Commit `011f2782ebebb6281e5fd5d3253ee7ec0693a9b6`）
- **数据**：通过 `apipod-admin` 只读回溯上线前 30 天完整自然日基线：
  - `apipod-admin growth channels --start-date 2026-11-25 --end-date 2026-12-24`（UTC 日期窗口 `2026-11-25 .. 2026-12-24`）：全渠道 `592,232` 次请求 / `1,216` 活跃用户 / 消耗 `$135,923.17`；其中 **`mcp` 渠道**：**`2,266` 次请求**（成功 `2,211` 次，成功率 `97.6%`）、活跃用户 **`27` 人**、累计消耗 **`$276.6569`**；`cli` 渠道 `124` 次请求、活跃用户 `5` 人、消耗 `$15.1140`。（阶段进展附注：上线 4 天后截至 `2026-12-28` 的滚动 30 日窗口 `2026-11-29 .. 2026-12-28` 内，`mcp` 活跃用户已由 `27` 人升至 `45` 人、消耗升至 `$415.4947`，完整结论待 14d/30d 窗口回填。）
  - `apipod-admin growth funnel --start-date 2026-11-25 --end-date 2026-12-24`（UTC 日期窗口 `2026-11-25 .. 2026-12-24`，`touch=first`）：`registered = 2,345` → `api_key_created = 990`（`42.2%`，中位 TTV `4m21s`）→ `first_experience_succeeded = 214`（`9.1%`，中位 TTV `5.0d`）→ `first_production_call_succeeded = 461`（`19.7%`）→ `first_recharge = 554`（`23.6%`，中位 TTV `13m31s`）→ `repeat_recharge = 263`（占首充 `47.5%`）；`agent` 首触落地组 `registered = 5`、`first_recharge = 0`。
- **改动**：PR #100（Merge Commit `011f2782ebebb6281e5fd5d3253ee7ec0693a9b6`，合并时间 `2026-12-24T18:48:58Z` / `2026-12-25 02:48:58 +0800`）；纯前端变更（零后端/零 SQL 迁移）：上线 `frontend/components/agent/mcp-first-visit-prompt.tsx` 光学玻璃悬浮引导卡，动态读取公开配置 `mcp_signup_bonus_usd`（`$0.20`），复用 `useDismissibleNotice` 14 天冷却频控、`useMcpBonusEligibility`（含 `/auth/session` 异常 fail-closed 保护）、`AnnouncementModalCarousel` 同轮会话压制互斥锁、页面单模型/系列/Studio 上下文感知，以及 `McpPromptPageBlocker` + `rgn_restricted` 地区受限页双保险拦截。
- **之后**：待复盘（计划 2027-01-08 14d / 2027-01-24 30d 回填）
