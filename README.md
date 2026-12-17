中文 | [English](./README_EN.md)

<p align="center">
  <img src="assets/brand/qomob-logo.png" alt="Developed by QOMOB.AI" width="160">
  <img src="assets/brand/skillbuddy-logo.png" alt="Built with SkillBuddy" width="100">
</p>

# MADBRiEF MCP & Agent Skill

> **MADBRiEF（疯狂简报）** 面向 AI Agent 的营销情报、结构化案例库与 **MAD标讯** 商机雷达官方接入包（Remote Streamable HTTP MCP `v1.7.0` · 14 项工具）。

- **版本与阶段**：`v1.7.0`（线上托管远程 MCP 接入与生态分发包）
- **在线入口**：[Agent 接入中心](https://madbrief.com/agent) · [Skill 规范](https://madbrief.com/SKILL.md) · [免费密钥申请](https://madbrief.com/account/api-keys) · [MAD Pro / Team 套餐](https://madbrief.com/membership)

---

## 适用人群与使用边界

### 适用场景
- **品牌市场部 / 增长团队**：每日早报自动汇总、行业合规与流量平台政策追踪、品牌战役方法论拆解与营销日历五道门节点规划。
- **广告 / 公关 / 咨询机构（Agency）**：16 类广告营销政企招投标与供应商招募筛选、T-60d Pre-RFP 甲方换供预警、合作代理商/甲方实战情报档案背调。
- **AI Agent / 自动化工作流开发者**：通过 Claude Code、Cursor、Claude Desktop、Codex、OpenClaw、Dify 或 Coze 接入营销垂直知识底座，或基于 GitHub Actions 运行零依赖飞书每日营销早报。

### 决策边界与不适用场景
- **仅提供结构化营销情报与公开招投标线索**，不替代投放账户后台操作、发票/合同管理或通用非营销领域网页搜索。
- **字面匹配与语义检索区分**：`search_articles`、`list_cases` 的关键词与品牌筛选为字面子串匹配；当品牌全称未命中时应放宽过滤并用行业简称复查，开放性主题查询请使用 `search_knowledge`。
- **空结果与权限锁定**：返回空数组 `[]` 仅表示库内未命中当前筛选条件，不等同于“业内不存在”；Free 密钥调用进阶工具或深字段被锁定时，不得编造未返回字段。
- **官方原文为准**：所有标讯预算、报名截止时间与资质要求均须以政企采购官方原文公告为准。

---

## 架构概览

```mermaid
flowchart LR
  Clients["Agent 客户端 / 工作流<br/>Claude Code · Cursor · Codex · OpenClaw · Dify · Coze"]
  FeedClient["零依赖脚本 / Actions<br/>feishu-daily-brief.mjs"]
  MCP["Streamable HTTP MCP<br/>https://madbrief.com/api/v1/mcp (14 tools)"]
  REST["Open REST API<br/>https://madbrief.com/api/v1/open/*"]
  PublicFeed["免密钥公开高信号流<br/>https://madbrief.com/feed/agent"]

  Clients -->|Bearer mk_xxx| MCP
  Clients -->|Bearer mk_xxx| REST
  FeedClient -->|免密钥快速体验| PublicFeed
  FeedClient -->|可选 MADBRIEF_API_KEY| REST
```

---

## 能力矩阵（14 项工具 + 免密钥体验流）

| 分层 | 工具名 | 能力说明 | 接口映射 |
| :--- | :--- | :--- | :--- |
| **免密钥快速体验** | — | 近 48 小时去重高信号营销资讯流（无需 API Key，仅公开近期资讯） | `GET /feed/agent` |
| **Free 基础只读（6 项）** | `search_articles` | 搜索精选营销资讯（分类 / 行业 / 标题关键词筛选） | `GET /api/v1/open/articles` |
| （免费密钥 100 次/月） | `get_article` | 获取单篇营销资讯详情（6 维评分 + 证据链 + 摘要） | `GET /api/v1/open/articles/{id}` |
| | `list_cases` | 检索结构化品牌营销案例库（`compact` / `full`；Free 档锁定 4 项深字段） | `GET /api/v1/open/cases` |
| | `get_daily_digest` | 获取最新一期 MADBRiEF 每日营销日报（按频道分组） | `GET /api/v1/open/digest` |
| | `search_knowledge` | 向量 + 关键词混合语义检索全站知识库（案例/文章/日历/事件簇） | `POST /api/v1/open/knowledge/search` |
| | `list_event_clusters` | 获取多源交叉印证的营销事件脉络与影响评估 | `GET /api/v1/open/clusters` |
| **Pro / Team 进阶（8 项）** | `list_tenders` | MAD标讯商机雷达（16 类采购需求 / 7 类目标服务商 / 地区 / 预算） | `GET /api/v1/open/tenders` |
| （需 `skill:use` 会员权益） | `get_tender_detail` | 单条标讯完整情报（AI 商业分析、投标建议、全生命周期时间线） | `GET /api/v1/open/tenders/{id}` |
| | `predict_account_renewals` | T-60d Pre-RFP 甲方换供预测（年框到期窗口 + 近期异动预警） | `GET /api/v1/open/tenders/renewals` |
| | `get_org_profile` | 机构实战情报档案（招投标战绩、核价分布、5 维背调、奖项） | `GET /api/v1/open/orgs/{id}` |
| | `get_trend_signal` | 行业趋势信号检测（热门话题 + 升温事件簇 + 营销节点） | `GET /api/v1/open/trends/signal` |
| | `recommend_strategy` | 策略推荐引擎（LLM 推理建议 + 真实支撑案例） | `POST /api/v1/open/strategy/recommend` |
| | `list_calendar_events` | 查询即将到来的营销日历节点（大促 / 展会 / 政策窗口） | `GET /api/v1/open/calendar` |
| | `get_calendar_gates` | 获取单个日历节点的五道门深度策略推演 | `GET /api/v1/open/calendar/{id}/gates` |

### 示例输入与输出约定

- **输入示例**：
  - 「读取今天的 MADBRiEF 营销日报，按战役/信号/洞察/工具栈四频道整理重点」 → 调用 `get_daily_digest()`
  - 「查询上海近期整合营销或文旅推广招标意向」 → 调用 `list_tenders(region="上海", stage="intent|bidding")`
  - 「预测快消行业近期可能换供的客户，并调取重点机构背调档案」 → 调用 `predict_account_renewals(industry="fmcg")` + `get_org_profile(id)`
- **异常与失败行为**：
  - `SCOPE_NOT_GRANTED`（403）/ `MONTHLY_QUOTA_EXCEEDED`（429）/ `TENDER_DAILY_LIMIT_EXCEEDED`（429）：工具返回 `isError: true` 与升级指引 `https://madbrief.com/membership`，Agent **不得重试或编造被锁定的数据**。
  - `RATE_LIMIT_EXCEEDED`（429）：按返回的 `retry_after_seconds`（默认 60 秒）退避后最多重试 1 次。
  - `deep_fields_locked: true`：Free 密钥调用 `list_cases(depth="full")` 时正常返回基础与核心字段，并明确提示 `methodology`、`dataConflicts`、`attribution.key_learnings`、`caseValueReason` 需升级解锁。

---

## 快速开始（安装与依赖）

- **MCP / OpenAPI 客户端**：无需本地安装运行时，直接配置远程服务地址 `https://madbrief.com/api/v1/mcp` 与 Bearer API Key（[获取免费密钥](https://madbrief.com/account/api-keys)）。
- **本地校验与飞书示例脚本**：需要 Node.js `20+`（零第三方 npm 依赖）。

### 1. Claude Code（命令行一行接入）

```bash
claude mcp add --transport http madbrief https://madbrief.com/api/v1/mcp \
  --header "Authorization: Bearer mk_your_api_key_here"
```

### 2. Cursor / Claude Desktop（`mcpServers` 配置）

```json
{
  "mcpServers": {
    "madbrief": {
      "type": "http",
      "url": "https://madbrief.com/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer ${MADBRIEF_API_KEY}"
      }
    }
  }
}
```

### 3. OpenAI Codex（`config.toml`）

```toml
[mcp_servers.madbrief]
url = "https://madbrief.com/api/v1/mcp"
bearer_token_env_var = "MADBRIEF_API_KEY"
```

### 4. Dify / Coze（扣子）/ FastGPT（OpenAPI 导入）

导入根目录 [`dify-openapi.yaml`](./dify-openapi.yaml)，认证方式配置为 Header Bearer Token（`Authorization: Bearer mk_...`）。

### 5. 飞书每日营销早报（零依赖脚本 + GitHub Actions）

```bash
# 本地预览飞书交互式卡片 JSON（无需密钥，自动拉取公开 /feed/agent）
node examples/feishu-daily-brief.mjs --dry-run

# 推送至飞书群自定义机器人 Webhook
FEISHU_WEBHOOK_URL="https://open.feishu.cn/open-apis/bot/v2/hook/your-hook-id" \
  node examples/feishu-daily-brief.mjs
```

在 GitHub Repository Secrets 中配置 `FEISHU_WEBHOOK_URL`（可选配置 `MADBRIEF_API_KEY`），即可启用 [`.github/workflows/daily-brief.yml`](./.github/workflows/daily-brief.yml) 于北京时间每天 `08:15` 自动运行。

---

## 目录结构与本地验证

```text
madbrief-mcp/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml          # 问题反馈模板（含脱敏提醒）
│   │   └── feature_request.yml     # 需求建议模板
│   ├── pull_request_template.md    # PR 自检清单
│   └── workflows/
│       ├── ci.yml                  # Push / PR 静态校验与脚本语法 CI
│       └── daily-brief.yml         # 飞书每日早报定时工作流
├── examples/
│   └── feishu-daily-brief.mjs      # 零依赖飞书早报推送脚本
├── scripts/
│   └── validate.mjs                # 零依赖本地校验器（JSON/YAML/Link/Secret/Skill）
├── CHANGELOG.md                    # 版本变更记录
├── CITATION.cff                    # 引用元数据
├── CODE_OF_CONDUCT.md              # 行为准则
├── CONTRIBUTING.md                 # 贡献指南
├── LICENSE                         # MIT 开源许可证（仅限本接入包文件）
├── PRIVACY.md                      # 隐私与数据流向说明
├── README.md                       # 中文文档（本文件）
├── README_EN.md                    # 英文文档
├── SECURITY.md                     # 安全披露政策
├── SKILL.md                        # 通用 Agent Skill 规范（v1.7.0）
├── claude-cursor-mcp-configs.json  # 多客户端配置片段与示范 Prompt
├── dify-openapi.yaml               # OpenAPI 3.1.0 规范
├── glama.json                      # Glama MCP 目录描述文件
├── server.json                     # MCP Registry 远程服务元数据
└── smithery.yaml                   # Smithery 托管配置
```

### 本地验证命令

```bash
node scripts/validate.mjs
```

验证内容涵盖：JSON 清单格式、`SKILL.md` frontmatter 与 14 工具/OpenAPI 对齐、必需治理文件检查、全部 Markdown 相对路径链接解析、启发式密钥扫描与 `examples/feishu-daily-brief.mjs` 语法检查（不联网调用线上 API，亦不代表线上服务运行态验收）。

---

## 隐私、凭据与许可范围

- **数据流与凭据**：Agent 调用本连接器时，检索词与过滤条件通过 HTTPS 发送至 `https://madbrief.com`；API Key 仅保存在用户本机配置或环境变量中，本仓库不包含任何真实凭据或遥测脚本。详见 [`PRIVACY.md`](./PRIVACY.md) 与 [`SECURITY.md`](./SECURITY.md)。
- **许可范围与第三方权利**：
  - 本仓库中的接入配置文件、Skill 指令、文档与示例脚本按 **MIT License**（见 [`LICENSE`](./LICENSE)）发布。
  - `https://madbrief.com/api/v1/mcp` 与 `/api/v1/open/*` 托管后端服务、结构化数据库及付费会员权益属于 **MADBRiEF（QOMOB.AI）** 商业服务，受官网服务条款与配额策略约束；被聚合报道的第三方文章与政企招标原文版权归原作者与官方发布机构所有。
  - 仓库内品牌标识 `assets/brand/qomob-logo.png` 与 `assets/brand/skillbuddy-logo.png` 为 **QOMOB.AI / SkillBuddy** 商标资产，不随 MIT 代码许可证授权第三方再分发或修改使用。
- **已知限制**：GitHub 仓库 Social Preview 封面图需在仓库 `Settings → General → Social preview` 手动上传；线上 14 项 MCP 工具需注册并配置 `mk_` 密钥后方可使用（未配置密钥时仅可使用免密钥 `/feed/agent` 公开资讯流）。

---

## 路线图与社区协作

- **已交付（v1.7.0）**：Remote Streamable HTTP MCP 14 工具规范、OpenAPI 3.1.0、免密钥 `/feed/agent` 飞书早报模板、本地零依赖校验与 CI 工作流。
- **后续计划**：补充更多主流 Agent 宿主客户端示例与多语言使用模板（以实际合并提交为准）。
- **支持与贡献**：请阅读 [`CONTRIBUTING.md`](./CONTRIBUTING.md) 与 [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)；问题反馈请提交 [GitHub Issues](https://github.com/qomob/madbrief-mcp/issues)，商务合作、安全漏洞或账号问题请联系 `admin@madbrief.com`，版权事务请联系 `legal@madbrief.com`。

<!-- skillbuddy-community:start -->

## 加入 SkillBuddy 社群

欢迎 AI Skill 开发者、开源项目维护者和 Agent 用户加入 SkillBuddy 社群，交流专业 Skill 开发、工程化验收、GitHub 开源发布与使用经验。

<p align="center">
  <img src="https://skillbuddy.dev/assets/community-qr.png" alt="SkillBuddy 社群二维码" width="220">
</p>

<p align="center">扫码加入 SkillBuddy 社群 · <a href="https://skillbuddy.dev">官方网站</a></p>

<!-- skillbuddy-community:end -->
