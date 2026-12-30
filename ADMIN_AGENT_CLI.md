# APIPod Admin Agent CLI (`apipod-admin`)

面向个人 AI 智能体与终端排障的 APIPod 后台 CLI，采用**物理级读写隔离 + 写操作人工审批**安全模型：

- Agent 本地仅保存 `apipod_adm_` 前缀的受限 Token（`admin:read` / `admin:write:propose`），**不可直接调用任何后台写接口**。
- Token 管理与写提案审批强制要求人类管理员通过后台 Web JWT 会话（`/admin/agent-cli`）操作，**杜绝 Agent Token 自我提权与自我审批**（单人管理员模式下由管理员本人通过浏览器会话审批，防线在于 Agent 与其 Token 无法自批）。
- 批准写提案后，后端通过原子 CAS 防重放并在进程内以审批人身份执行一次，自动对敏感字段（含 `secret`/`password`/`token`/`api_key`/`access_key`/`credential`/`cookie`/`session` 以及嵌套字符串型凭据 `code`/`codes`）脱敏并落库审计。
- 吊销 Token 会自动取消其名下待审提案；删除已吊销 Token 采用软删除，历史提案与审计记录受数据库 `ON DELETE RESTRICT` 保护，完整留存。

## 1. 上线与初始化步骤

1. 执行数据库迁移：
   - **生产环境**：执行 `db/migrations/20261206_add_admin_agent_cli.sql`（回滚：`db/migrations/20261206_add_admin_agent_cli_rollback.sql`）。
   - **本地开发环境**：可运行 `cmd/migrate`（已注册 `AdminToken`、`AdminWriteProposal`；注意生产请只执行 SQL migration 以确保外键与索引名严格一致）。
2. 登录后台管理台 `/admin/agent-cli`，切换到「Agent Token」签发凭证（推荐勾选 `admin:read` + `admin:write:propose`）。
3. 编译并安装 CLI：

```bash
make build-admin-cli
# 或直接安装到 GOPATH/bin
make install-admin-cli
```

4. 配置本地多环境 Profile（权限 `0600`，保存在 `~/.config/apipod-admin/config.json`，远程环境务必使用 `https://`）：

```bash
apipod-admin config set --env prod --url https://api.apipod.ai --token apipod_adm_xxx
apipod-admin whoami --pretty
```

## 2. 常用只读命令（已与后端 handler 参数严格对齐）

```bash
# 看板与全局统计
apipod-admin dashboard --range 7d --pretty
apipod-admin stats --start-date 2026-12-01 --end-date 2026-12-06 --granularity daily

# 用户、归因、等级、账单
apipod-admin users list --search alice --order-by created_at --order desc --fields id,username,email,quota,level
apipod-admin users get 42
apipod-admin users attribution 42
apipod-admin users level-stats
apipod-admin billing stats
apipod-admin billing records --user-id 42 --start-date 2026-12-01 --page-size 10
apipod-admin billing auto-recharge overview

# 任务日志与 LLM 日志排障（时间过滤使用 RFC3339 --start-time / --end-time）
apipod-admin logs list --task-status failed --adapter-type doubao --start-time 2026-12-06T00:00:00Z --page-size 20 --fields id,request_id,model,task_status,error_message
apipod-admin llm-logs list --model gpt-4o --channel openrouter --start-time 2026-12-06T00:00:00Z --page-size 10

# 获客、增长分析、模型、渠道、定价、工单
apipod-admin acquisition --start 2026-11-06 --end 2026-12-06 --touch first --group-by landing_group
apipod-admin growth funnel --days 30 --medium ai --landing-group tools
apipod-admin growth funnel --start-date 2026-11-17 --end-date 2026-12-16 --json
apipod-admin growth cohorts --granularity week --periods 8 --landing-group tools
apipod-admin growth channels --days 30
apipod-admin growth channels --days 30 --json
apipod-admin growth geo --days 30
apipod-admin growth geo --days 14 --surface markdown_mirror --category ai_user_fetch --json
apipod-admin growth anomalies
apipod-admin growth anomalies --json
apipod-admin models list --classification video --fields id,model_id,display_name,enabled
apipod-admin channels list --provider openai --fields id,name,adapter_type,enabled,health_status
apipod-admin feedback list --status pending

# 风控指挥中心只读排查与关联足迹猎手
apipod-admin risk overview --pretty
apipod-admin risk queue --state all_flagged --min-score 60 --page-size 20
apipod-admin risk user 42 --pretty
apipod-admin risk events --user-id 42 --category behavior --page-size 20
apipod-admin risk assessments --risk-level high --min-score 60 --page-size 20
apipod-admin risk batches --status completed --page-size 10
apipod-admin risk batch 1 --pretty
apipod-admin risk footprints --entity-kind relay_ua_ip --shared-only true --page-size 20
apipod-admin risk settings --pretty

# 通用只读逃生舱（覆盖任意 /admin/* GET 接口）
apipod-admin api GET /admin/settings/user-security
```

## 3. 写操作提审与审核闭环

```bash
# 1. Agent 提交写操作提案（必须填写 --reason）
apipod-admin propose PUT /admin/users/42/balance \
  --reason "补偿任务 #9981 超时误扣费用" \
  --data '{"amount":5,"reason":"compensation"}'

# 也可通过风控专用快捷子命令提交分析或管控处置提案
apipod-admin risk analyze --user 42 --note "核查异常高燃尽速率" --reason "触发单用户深度风控研判"
apipod-admin risk analyze --preset new_recharged_24h --limit 50 --reason "巡检近24h新充值用户团伙聚类"
apipod-admin risk enforce --user 42 --action throttle --reason "疑似跨国中转池软熔断待审"
apipod-admin risk enforce --users 42,43 --action suspend_and_refund --reason "确认黑卡团伙封号并退回剩余可退余额"

# 2. 人类管理员打开返回链接 /admin/agent-cli?proposal=<id> 审核并点击「批准并执行」

# 3. Agent 查询或等待审核执行结果
#    注意：若提案最终状态为 rejected / failed / expired / cancelled，wait 返回退出码 6
apipod-admin proposals get <id> --pretty
apipod-admin proposals wait <id> --timeout 10m
```

## 4. 退出码约定

| 退出码 | 含义 |
| --- | --- |
| `0` | 执行成功（`proposals wait` 仅在 `executed` 时返回 0） |
| `2` | 参数或用法错误（HTTP 400/422） |
| `3` | 鉴权失败或权限拒绝（HTTP 401/403） |
| `4` | 资源不存在（HTTP 404） |
| `5` | 服务端、网络或超时错误 |
| `6` | 写提案终态非 `executed`（被拒绝/执行失败/已过期/已撤回） |
