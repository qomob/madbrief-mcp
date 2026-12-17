[中文](./README.md) | English

<p align="center">
  <img src="assets/brand/qomob-logo.png" alt="Developed by QOMOB.AI" width="160">
  <img src="assets/brand/skillbuddy-logo.png" alt="Built with SkillBuddy" width="100">
</p>

# MADBRiEF MCP & Agent Skill

> Official remote MCP server (`Streamable HTTP`) and Agent Skill integration package (`v1.7.0` · 14 tools) for **[MADBRiEF](https://madbrief.com)** — China & global marketing intelligence, structured brand campaign cases, and 16-category marketing tender leads.

- **Version & Stage**: `v1.7.0` (hosted remote MCP integration & ecosystem distribution package)
- **Hosted Links**: [Agent Hub](https://madbrief.com/agent) · [Skill Spec](https://madbrief.com/SKILL.md) · [Create Free API Key](https://madbrief.com/account/api-keys) · [MAD Pro / Team Plans](https://madbrief.com/membership)

---

## Audience & Scope Boundaries

### Intended For
- **Brand Marketing & Growth Teams**: Automated daily marketing digests, platform advertising policy & compliance tracking, campaign methodology breakdowns, and 5-Gate marketing calendar planning.
- **Advertising, PR & Consulting Agencies**: Filtering China government & enterprise marketing RFPs across 16 procurement categories, T-60d Pre-RFP account renewal forecasting, and organization intelligence dossiers.
- **AI Agent & Workflow Builders**: Connecting Claude Code, Cursor, Claude Desktop, OpenAI Codex, OpenClaw, Dify, or Coze to MADBRiEF, or running a zero-dependency daily Feishu brief via GitHub Actions.

### Boundaries & Limitations
- **Read-only intelligence & tender discovery**: Does not execute ad-platform mutations, contract billing, or general non-marketing web searches.
- **Literal vs. semantic search**: `search_articles` and `list_cases` use literal substring matching on titles/brands; if a full brand name returns 0 matches, relax narrow filters and retry with the short brand name, or use `search_knowledge` for semantic search.
- **Empty results vs. locked tiers**: An empty array `[]` means no records matched in MADBRiEF—not that a practice does not exist in the industry. When a Free key hits a Pro/Team tool or locked deep fields, the agent must report the lock rather than fabricating missing fields.
- **Official source of truth**: Tender budgets, submission deadlines, and qualification rules must always be verified against the official procurement announcement.

---

## Architecture

```mermaid
flowchart LR
  Clients["Agent Clients & Workflows<br/>Claude Code · Cursor · Codex · OpenClaw · Dify · Coze"]
  FeedClient["Zero-Dependency Script / Actions<br/>feishu-daily-brief.mjs"]
  MCP["Streamable HTTP MCP<br/>https://madbrief.com/api/v1/mcp (14 tools)"]
  REST["Open REST API<br/>https://madbrief.com/api/v1/open/*"]
  PublicFeed["Keyless Public High-Signal Feed<br/>https://madbrief.com/feed/agent"]

  Clients -->|Bearer mk_xxx| MCP
  Clients -->|Bearer mk_xxx| REST
  FeedClient -->|Keyless Quick Trial| PublicFeed
  FeedClient -->|Optional MADBRIEF_API_KEY| REST
```

---

## 14-Tool Matrix & Keyless Feed

| Tier | Tool Name | Capability | REST Mapping |
| :--- | :--- | :--- | :--- |
| **Keyless Quick Trial** | — | Last 48h deduplicated high-signal marketing news JSON (no API key) | `GET /feed/agent` |
| **Free Read-Only (6 tools)** | `search_articles` | Search curated marketing articles (category / industry / title keyword) | `GET /api/v1/open/articles` |
| (Free key: 100 req/month) | `get_article` | Fetch single article detail (6-dim score + evidence + summary) | `GET /api/v1/open/articles/{id}` |
| | `list_cases` | Search structured campaign cases (`compact` / `full`; 4 deep fields locked on Free) | `GET /api/v1/open/cases` |
| | `get_daily_digest` | Fetch the latest MADBRiEF daily marketing digest grouped by channel | `GET /api/v1/open/digest` |
| | `search_knowledge` | Hybrid vector + keyword semantic search across articles, cases, calendar & clusters | `POST /api/v1/open/knowledge/search` |
| | `list_event_clusters` | List multi-source corroborated marketing event clusters & impact notes | `GET /api/v1/open/clusters` |
| **Pro / Team (8 tools)** | `list_tenders` | 16-category marketing tender leads filtered by agency type, stage, region & budget | `GET /api/v1/open/tenders` |
| (Requires `skill:use` + scope) | `get_tender_detail` | Full tender intelligence (AI analysis, bid checklist & lifecycle timeline) | `GET /api/v1/open/tenders/{id}` |
| | `predict_account_renewals` | T-60d Pre-RFP brand renewal forecast based on contract cycles & executive signals | `GET /api/v1/open/tenders/renewals` |
| | `get_org_profile` | Organization dossier (tender track record, pricing bands, 5-dim agency score, awards) | `GET /api/v1/open/orgs/{id}` |
| | `get_trend_signal` | Trend signal detection (hot topics, rising clusters & upcoming nodes) | `GET /api/v1/open/trends/signal` |
| | `recommend_strategy` | Strategy recommendation engine backed by real supporting cases | `POST /api/v1/open/strategy/recommend` |
| | `list_calendar_events` | Query upcoming marketing calendar nodes (festivals, expos, policy windows) | `GET /api/v1/open/calendar` |
| | `get_calendar_gates` | Fetch 5-Gate strategic insight for a single calendar event | `GET /api/v1/open/calendar/{id}/gates` |

### Example Prompts & Failure Handling

- **Example inputs**:
  - "Show today's MADBRiEF daily digest grouped by channel" → `get_daily_digest()`
  - "Find integrated marketing or cultural-tourism tender intents in Shanghai" → `list_tenders(region="上海", stage="intent|bidding")`
  - "Predict upcoming FMCG brand account renewals and inspect agency dossiers" → `predict_account_renewals(industry="fmcg")` + `get_org_profile(id)`
- **Failure behavior**:
  - `SCOPE_NOT_GRANTED` (403), `MONTHLY_QUOTA_EXCEEDED` (429), `TENDER_DAILY_LIMIT_EXCEEDED` (429): returns `isError: true` and `https://madbrief.com/membership`; the agent must **not** retry or fabricate locked data.
  - `RATE_LIMIT_EXCEEDED` (429): wait `retry_after_seconds` (default 60s) and retry at most once.
  - `deep_fields_locked: true`: on Free `list_cases(depth="full")`, return available fields and state that `methodology`, `dataConflicts`, `attribution.key_learnings`, and `caseValueReason` require MAD Pro / Team.

---

## Quick Start

- **MCP / OpenAPI clients**: No local runtime installation required; point your client to `https://madbrief.com/api/v1/mcp` with a Bearer key from [madbrief.com/account/api-keys](https://madbrief.com/account/api-keys).
- **Local validation & Feishu bot example**: Requires Node.js `20+` (zero external npm dependencies).

### 1. Claude Code

```bash
claude mcp add --transport http madbrief https://madbrief.com/api/v1/mcp \
  --header "Authorization: Bearer mk_your_api_key_here"
```

### 2. Cursor / Claude Desktop (`mcpServers`)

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

### 3. OpenAI Codex (`config.toml`)

```toml
[mcp_servers.madbrief]
url = "https://madbrief.com/api/v1/mcp"
bearer_token_env_var = "MADBRIEF_API_KEY"
```

### 4. Dify / Coze / FastGPT (OpenAPI 3.1.0)

Import [`dify-openapi.yaml`](./dify-openapi.yaml) and configure Bearer Header authentication (`Authorization: Bearer mk_...`).

### 5. Feishu Daily Marketing Brief (Zero-Dependency Script + GitHub Actions)

```bash
# Preview interactive Feishu card JSON locally (uses keyless /feed/agent when MADBRIEF_API_KEY is unset)
node examples/feishu-daily-brief.mjs --dry-run

# Send to a Feishu group webhook
FEISHU_WEBHOOK_URL="https://open.feishu.cn/open-apis/bot/v2/hook/your-hook-id" \
  node examples/feishu-daily-brief.mjs
```

Set `FEISHU_WEBHOOK_URL` (and optionally `MADBRIEF_API_KEY`) in GitHub Repository Secrets to enable [`.github/workflows/daily-brief.yml`](./.github/workflows/daily-brief.yml) at `00:15 UTC` (`08:15` Beijing Time) daily.

---

## Directory Structure & Verification

```text
madbrief-mcp/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml          # Bug report form with secret warning
│   │   └── feature_request.yml     # Feature request form
│   ├── pull_request_template.md    # PR verification checklist
│   └── workflows/
│       ├── ci.yml                  # Push / PR static validation & syntax CI
│       └── daily-brief.yml         # Scheduled Feishu daily brief workflow
├── examples/
│   └── feishu-daily-brief.mjs      # Zero-dependency Feishu brief script
├── scripts/
│   └── validate.mjs                # Zero-dependency validator (JSON/YAML/Links/Secrets/Skill)
├── CHANGELOG.md                    # Release history
├── CITATION.cff                    # Citation metadata
├── CODE_OF_CONDUCT.md              # Community conduct policy
├── CONTRIBUTING.md                 # Contribution guidelines
├── LICENSE                         # MIT License (integration package files)
├── PRIVACY.md                      # Privacy and data-flow disclosure
├── README.md                       # Chinese documentation
├── README_EN.md                    # English documentation (this file)
├── SECURITY.md                     # Security reporting policy
├── SKILL.md                        # Portable Agent Skill spec (v1.7.0)
├── claude-cursor-mcp-configs.json  # Client config snippets & sample prompts
├── dify-openapi.yaml               # OpenAPI 3.1.0 specification
├── glama.json                      # Glama MCP directory manifest
├── server.json                     # MCP Registry metadata
└── smithery.yaml                   # Smithery server manifest
```

### Local Validation Command

```bash
node scripts/validate.mjs
```

Checks JSON manifests, `SKILL.md` frontmatter and 14-tool alignment against `dify-openapi.yaml`, required governance files, relative Markdown link resolution, heuristic secret scanning, and `node --check` syntax on `examples/feishu-daily-brief.mjs`. Local validation is offline and does not constitute live production API verification.

---

## Privacy, Credentials & License Scope

- **Data Flow & Credentials**: Search queries, filters, and `Authorization: Bearer mk_...` headers are transmitted over HTTPS exclusively to `https://madbrief.com`. API keys stay in the user's host configuration or environment variables; this repository contains no live credentials or telemetry. See [`PRIVACY.md`](./PRIVACY.md) and [`SECURITY.md`](./SECURITY.md).
- **License & Third-Party Rights**:
  - The integration manifests, Skill specification, documentation, and example scripts in this repository are licensed under the **MIT License** ([`LICENSE`](./LICENSE)).
  - The hosted backend API (`https://madbrief.com/api/v1/mcp`, `/api/v1/open/*`) and curated datasets are commercial services operated by **MADBRiEF (QOMOB.AI)** and governed by platform terms and API quota rules. Aggregated third-party articles and official procurement notices remain the property of their respective authors and publishers.
  - Brand logos (`assets/brand/qomob-logo.png` and `assets/brand/skillbuddy-logo.png`) are trademarks of **QOMOB.AI / SkillBuddy** and are not licensed for third-party redistribution or modification under the MIT code license.
- **Known Limitations**: GitHub repository Social Preview artwork must be uploaded manually in `Settings → General → Social preview`; full 14-tool access requires an `mk_` API key (unauthenticated quick trial is limited to `/feed/agent`).

---

## Roadmap & Support

- **Shipped (`v1.7.0`)**: Remote Streamable HTTP MCP 14-tool specification, OpenAPI 3.1.0 schema, keyless `/feed/agent` Feishu brief example, offline validator, and CI workflow.
- **Planned**: Additional client integration snippets and workflow templates as verified PRs land.
- **Support & Contributions**: See [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md). Open a [GitHub Issue](https://github.com/qomob/madbrief-mcp/issues) for integration bugs or feature requests, contact `admin@madbrief.com` for account, commercial, or security inquiries, and `legal@madbrief.com` for copyright matters.

<!-- skillbuddy-community:start -->

## Join the SkillBuddy community

Connect with AI Skill developers, open-source maintainers and Agent users to discuss Skill development, engineering validation and GitHub releases.

<p align="center">
  <img src="https://skillbuddy.dev/assets/community-qr.png" alt="SkillBuddy community QR code" width="220">
</p>

<p align="center">Scan to join the SkillBuddy community · <a href="https://skillbuddy.dev">Official website</a></p>

<!-- skillbuddy-community:end -->
