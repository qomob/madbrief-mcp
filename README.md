**中文** | [English](./README_EN.md)

<p align="center">
  <img src="assets/social-preview.jpg" alt="MADBRiEF MCP & Agent Skill — Marketing Intelligence for AI Agents" width="100%">
</p>

# MADBRiEF MCP & Agent Skill

把每天更新的 100+ 营销媒体精选、结构化品牌战役案例与 16 类广告营销招投标情报，直接装进你的 AI 助手里（`v1.7.0`）。

- **适合做每日营销早报**：不用早上刷几十个公众号，直接让 AI 按「战役 / 信号 / 洞察 / 工具栈」整理今日重点与平台新规。
- **适合找品牌案例与策略参考**：按品牌、行业或主题查结构化案例拆解、投放媒介组合与营销日历五道门节点思路。
- **适合代理商与 BD 盯招投标商机**：按地域、预算和需求类别筛选政企采购与品牌招募，提前预警潜在换供客户并调取甲方/乙方背调档案。

---

## 30 秒快速上手

### 方式一：普通用户 / 零代码直连（推荐）

- **OpenClaw / ClawHub**：打开 [clawhub.ai/qomob/skills/madbrief](https://clawhub.ai/qomob/skills/madbrief) 或运行 `clawhub install madbrief` 安装。**未配置密钥也能直接体验近期公开营销热点**。
- **WorkBuddy 桌面端**：在 WorkBuddy 连接器市场搜索 `MADBRiEF营销情报`，填入你的 `mk_` 密钥即可使用。
- **Dify / Coze（扣子）/ FastGPT**：在自定义工具中导入本仓库的 [`dify-openapi.yaml`](./dify-openapi.yaml)，认证方式选 Header Bearer（`Authorization: Bearer mk_...`）。

> 需要使用完整日报、案例库、语义检索或商机标讯能力，请登录 [MADBRiEF 密钥管理页](https://madbrief.com/account/api-keys) 获取 `mk_` API 密钥；招投标与深度策略工具需开通 [MAD Pro / Team](https://madbrief.com/membership)。

### 方式二：Claude Code / Cursor / Codex 接入

**Claude Code（一行命令）**：
```bash
claude mcp add --transport http madbrief https://madbrief.com/api/v1/mcp \
  --header "Authorization: Bearer mk_your_api_key_here"
```

**Cursor / Claude Desktop（`mcpServers` 配置）**：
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

**OpenAI Codex（`config.toml`）**：
```toml
[mcp_servers.madbrief]
url = "https://madbrief.com/api/v1/mcp"
bearer_token_env_var = "MADBRIEF_API_KEY"
```

### 试试这样问（真实效果示例）

**你对 AI 说**：
> 帮我看看今天的 MADBRiEF 营销日报，按重点整理给我；顺便查一下上海最近预算 30 万以上的整合营销招标意向。

**AI 会自动调用工具并整理输出**：
```text
【今日 MADBRiEF 营销早报】
1. Campaign 战役：某新茶饮联名非遗节点全渠道声量复盘（评分 88 · 来源：品牌官方通告）
2. Signal 信号：主流短视频平台更新本地生活达人分销合规规则（评分 91 · 来源：平台规则中心）
...

【上海整合营销采购意向（≥ 30 万）】
1. 某文旅集团 2026 年度整合营销推广项目 · 阶段：采购意向 · 预算：120 万元 · 预计采购时间：...
   注：预算、报名截止时间及资质要求请以政企采购官方原文公告为准。
```

---

## 按场景怎么问 & 实用提示

| 你想做什么 | 可以这样问 AI | 权限要求 |
| :--- | :--- | :--- |
| **看近期营销热点（免密钥体验）** | “用 MADBRiEF 看看近 48 小时有哪些高信号营销资讯？” | 无需密钥（通过 ClawHub / `/feed/agent`） |
| **读今日日报与事件脉络** | “把今天的营销日报按战役/信号/洞察整理重点，附上近 7 天行业热议事件。” | 基础 API 密钥（100 次/月基础额度） |
| **查品牌战役与行业案例** | “搜一下招行或近期快消品牌战役案例，给出创意洞察、媒介组合和可复用方法论。” | 基础 API 密钥（4 项深度复盘字段需 Pro/Team） |
| **盯广告标讯、换供与机构背调** | “查华东近期数字营销招标，预测快消潜在换供品牌，并调取这家代理商的背调档案。” | MAD Pro / Team |
| **看营销节点与策略建议** | “接下来 30 天有哪些高价值营销节点？给我 B2B 内容营销的策略建议和支撑案例。” | MAD Pro / Team |

**几个实用小提示**：
- **搜品牌名没命中时**：资讯和案例检索按标题/品牌字面匹配，如果搜全称（例如「招商银行」）没有结果，试着用简称（例如「招行」）或直接问开放性问题让 AI 走语义检索。
- **空结果与权限提示**：如果返回空列表，仅代表库内暂未匹配当前筛选条件；如果提示某项工具或案例深度字段未解锁，前往 [madbrief.com/membership](https://madbrief.com/membership) 升级后**存量密钥即时生效，无需重配**。
- **只读与安全约定**：本接入包只做只读情报检索，不操作你的投放账户，也不会上传你的本地隐私文件；请在查询中避免输入未公开的客户商业机密。

---

<details>
<summary><strong>开发者与审计详情（14 项工具清单、架构图、飞书早报脚本、目录结构与本地校验）</strong></summary>

### 1. 架构概览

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

### 2. 14 项工具与 REST 接口映射

| 分层 | 工具名 | 能力说明 | 接口映射 |
| :--- | :--- | :--- | :--- |
| **免密钥体验** | — | 近 48 小时去重高信号营销资讯流（仅公开近期资讯） | `GET /feed/agent` |
| **基础只读（6 项）** | `search_articles` | 搜索精选营销资讯（分类 / 行业 / 标题关键词筛选） | `GET /api/v1/open/articles` |
| （基础额度 100 次/月） | `get_article` | 获取单篇营销资讯详情（6 维评分 + 证据链 + 摘要） | `GET /api/v1/open/articles/{id}` |
| | `list_cases` | 检索结构化品牌营销案例库（`compact` / `full`；基础档锁定 4 项深字段） | `GET /api/v1/open/cases` |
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

结构化错误约定：`SCOPE_NOT_GRANTED`（403）、`MONTHLY_QUOTA_EXCEEDED`（429）、`TENDER_DAILY_LIMIT_EXCEEDED`（429）均返回 `isError: true` 与升级指引 `https://madbrief.com/membership`，Agent 不得重试或编造数据；`RATE_LIMIT_EXCEEDED`（429）按 `retry_after_seconds`（默认 60 秒）退避后最多重试 1 次。

### 3. 零依赖飞书每日营销早报（GitHub Actions）

```bash
# 本地预览飞书交互式卡片 JSON（无需密钥，自动拉取公开 /feed/agent）
node examples/feishu-daily-brief.mjs --dry-run

# 推送至飞书群自定义机器人 Webhook
FEISHU_WEBHOOK_URL="https://open.feishu.cn/open-apis/bot/v2/hook/your-hook-id" \
  node examples/feishu-daily-brief.mjs
```

在 GitHub Repository Secrets 中配置 `FEISHU_WEBHOOK_URL`（可选配置 `MADBRIEF_API_KEY`），即可启用 [`.github/workflows/daily-brief.yml`](./.github/workflows/daily-brief.yml) 于北京时间每天 `08:15` 自动运行。

### 4. 目录结构与本地离线校验

```text
madbrief-mcp/
├── .github/
│   ├── ISSUE_TEMPLATE/             # 问题反馈与需求模板
│   ├── pull_request_template.md    # PR 自检清单
│   └── workflows/
│       ├── ci.yml                  # Push / PR 静态校验与脚本语法 CI
│       └── daily-brief.yml         # 飞书每日早报定时工作流
├── assets/social-preview.jpg       # 封面图（非 MIT 再分发资产）
├── examples/feishu-daily-brief.mjs # 零依赖飞书早报推送脚本
├── scripts/validate.mjs            # 零依赖本地校验器（JSON/YAML/Link/Secret/Skill）
├── SKILL.md                        # 通用 Agent Skill 规范（v1.7.0）
├── server.json / smithery.yaml / glama.json / dify-openapi.yaml / claude-cursor-mcp-configs.json
├── CHANGELOG.md / CITATION.cff / CODE_OF_CONDUCT.md / CONTRIBUTING.md / LICENSE / PRIVACY.md / SECURITY.md
└── README.md / README_EN.md
```

```bash
node scripts/validate.mjs
```

校验涵盖：JSON 清单、`SKILL.md` frontmatter 与 14 工具/OpenAPI 映射、治理文件完整性、Markdown 相对链接、启发式密钥扫描与脚本语法检查（纯离线校验，不代表线上运行态验收）。

</details>

---

## 许可、治理与支持

- **许可与权利边界**：本仓库接入配置、Skill 说明、文档与示例脚本按 [MIT License](./LICENSE) 开源；托管在 `https://madbrief.com` 的后端 API 与结构化数据属于 MADBRiEF（QOMOB.AI）商业服务；[assets/social-preview.jpg](./assets/social-preview.jpg) 为品牌视觉资产，第三方报道与招标原文版权归原作者与官方机构所有。
- **治理文档**：[`CHANGELOG.md`](./CHANGELOG.md) · [`PRIVACY.md`](./PRIVACY.md) · [`SECURITY.md`](./SECURITY.md) · [`CONTRIBUTING.md`](./CONTRIBUTING.md) · [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) · [`CITATION.cff`](./CITATION.cff)
- **支持与反馈**：[GitHub Issues](https://github.com/qomob/madbrief-mcp/issues) · [Agent 接入中心](https://madbrief.com/agent) · 商务/支持/安全：`admin@madbrief.com` · 版权事务：`legal@madbrief.com`

<!-- skillbuddy-community:start -->

## 加入 SkillBuddy 社群

欢迎 AI Skill 开发者、开源项目维护者和 Agent 用户加入 SkillBuddy 社群，交流专业 Skill 开发、工程化验收、GitHub 开源发布与使用经验。

<p align="center">
  <img src="https://skillbuddy.dev/assets/community-qr.png" alt="SkillBuddy 社群二维码" width="220">
</p>

<p align="center">扫码加入 SkillBuddy 社群 · <a href="https://skillbuddy.dev">官方网站</a></p>

<!-- skillbuddy-community:end -->
