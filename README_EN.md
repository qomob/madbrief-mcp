[中文](./README.md) | **English**

<p align="center">
  <img src="assets/social-preview.jpg" alt="MADBRiEF MCP & Agent Skill — Marketing Intelligence for AI Agents" width="100%">
</p>

# MADBRiEF MCP & Agent Skill

Bring daily curated coverage from 100+ marketing publications, structured brand campaign case studies, and 16-category China marketing tender leads straight into your AI assistant (`v1.7.0`).

- **Daily marketing briefings**: Turn dozens of marketing newsletters and platform policy updates into a single channel-grouped digest every morning.
- **Campaign research & strategy**: Search real brand campaigns with creative insights, media mixes, and 5-Gate marketing calendar planning notes.
- **Agency tender & account radar**: Filter government and enterprise marketing RFPs by category, region, and budget, spot T-60d brand renewal signals, and inspect organization dossiers.

---

## 30-Second Quick Start

### Non-Developer / One-Click Paths (Recommended)

- **OpenClaw / ClawHub**: Visit [clawhub.ai/qomob/skills/madbrief](https://clawhub.ai/qomob/skills/madbrief) or run `clawhub install madbrief`. **Keyless quick trial works out of the box for recent public marketing news** via `/feed/agent`.
- **WorkBuddy**: Search `MADBRiEF营销情报` in the WorkBuddy connector marketplace and enter your `mk_` API key.
- **Dify / Coze / FastGPT**: Import [`dify-openapi.yaml`](./dify-openapi.yaml) with Header Bearer auth (`Authorization: Bearer mk_...`).

> For full digests, campaign cases, semantic search, and tender intelligence, create an `mk_` API key at [madbrief.com/account/api-keys](https://madbrief.com/account/api-keys). Tender, renewal, dossier, trend, strategy, and calendar tools require [MAD Pro / Team](https://madbrief.com/membership).

### Developer / AI Editor Setup

**Claude Code (one line)**:
```bash
claude mcp add --transport http madbrief https://madbrief.com/api/v1/mcp \
  --header "Authorization: Bearer mk_your_api_key_here"
```

**Cursor / Claude Desktop (`mcpServers`)**:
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

**OpenAI Codex (`config.toml`)**:
```toml
[mcp_servers.madbrief]
url = "https://madbrief.com/api/v1/mcp"
bearer_token_env_var = "MADBRIEF_API_KEY"
```

### Try Asking This Right Now

**You ask**:
> Show today's MADBRiEF marketing digest grouped by highlight, and check recent integrated marketing tender intents in Shanghai with budgets over 300k CNY.

**Your AI assistant retrieves and summarizes**:
```text
[MADBRiEF Daily Digest]
1. Campaign: Heritage tea co-branding omnichannel campaign breakdown (Score 88 · Official release)
2. Signal: Short-video platform updates local-commerce creator compliance rules (Score 91 · Policy center)
...

[Shanghai Integrated Marketing Tender Intents (≥ 300k CNY)]
1. Cultural Tourism Group 2026 Integrated Marketing Campaign · Stage: Intent · Budget: 1.2M CNY
   Note: Always verify final budgets, deadlines, and qualifications against the official procurement notice.
```

---

## Explore by Scenario & Practical Tips

| What do you want to do? | How to ask | Access level |
| :--- | :--- | :--- |
| **Scan recent marketing headlines (keyless)** | "Use MADBRiEF to summarize high-signal marketing news from the last 48 hours." | Keyless (`/feed/agent`) |
| **Read daily digest & event clusters** | "Summarize today's MADBRiEF digest by channel and list rising event clusters from the last 7 days." | Standard API key (100 req/month base quota) |
| **Research brand campaign cases** | "Find recent FMCG brand campaign cases with creative insights, media mix, and reusable takeaways." | Standard API key (4 deep fields require Pro/Team) |
| **Track tenders, renewals & agency dossiers** | "List digital marketing tenders in East China, predict FMCG brand renewals, and inspect this agency's dossier." | MAD Pro / Team |
| **Plan campaigns & strategy** | "What high-value marketing calendar nodes are coming in the next 30 days, and what B2B content strategy fits?" | MAD Pro / Team |

**Helpful tips**:
- **If a full brand name returns 0 hits**: Article title and case brand filters use literal substring matching—retry with the short brand name or ask an open-ended question to trigger semantic search (`search_knowledge`).
- **Empty results vs. tier locks**: `[]` simply means no matching records were found in MADBRiEF. If a tool or case deep field is locked, upgrading at [madbrief.com/membership](https://madbrief.com/membership) activates immediately on your existing `mk_` key.
- **Read-only & privacy**: Requests go exclusively over HTTPS to `https://madbrief.com`; never include confidential client briefs or personal data in search queries.

---

<details>
<summary><strong>Developer & Auditor Reference (14 MCP Tools, Architecture, Feishu Bot, Directory Tree & Offline Validation)</strong></summary>

### 1. Architecture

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

### 2. Complete 14-Tool & REST Mapping

| Tier | Tool Name | Capability | REST Mapping |
| :--- | :--- | :--- | :--- |
| **Keyless Quick Trial** | — | Last 48h deduplicated high-signal marketing news JSON | `GET /feed/agent` |
| **Core Read-Only (6 tools)** | `search_articles` | Search curated marketing articles (category / industry / title keyword) | `GET /api/v1/open/articles` |
| (Base quota: 100 req/month) | `get_article` | Fetch single article detail (6-dim score + evidence + summary) | `GET /api/v1/open/articles/{id}` |
| | `list_cases` | Search structured campaign cases (`compact` / `full`; 4 deep fields locked on base tier) | `GET /api/v1/open/cases` |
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

Error contract: `SCOPE_NOT_GRANTED` (403), `MONTHLY_QUOTA_EXCEEDED` (429), and `TENDER_DAILY_LIMIT_EXCEEDED` (429) return `isError: true` with `https://madbrief.com/membership` (do not retry or fabricate locked data); `RATE_LIMIT_EXCEEDED` (429) retries at most once after `retry_after_seconds` (default 60s).

### 3. Zero-Dependency Feishu Daily Brief (GitHub Actions)

```bash
# Preview interactive Feishu card JSON locally (uses keyless /feed/agent when MADBRIEF_API_KEY is unset)
node examples/feishu-daily-brief.mjs --dry-run

# Send to a Feishu group webhook
FEISHU_WEBHOOK_URL="https://open.feishu.cn/open-apis/bot/v2/hook/your-hook-id" \
  node examples/feishu-daily-brief.mjs
```

Set `FEISHU_WEBHOOK_URL` (and optionally `MADBRIEF_API_KEY`) in GitHub Repository Secrets to run [`.github/workflows/daily-brief.yml`](./.github/workflows/daily-brief.yml) daily at `00:15 UTC` (`08:15` Beijing Time).

### 4. Directory Structure & Offline Validation

```text
madbrief-mcp/
├── .github/
│   ├── ISSUE_TEMPLATE/             # Bug & feature forms
│   ├── pull_request_template.md    # PR verification checklist
│   └── workflows/
│       ├── ci.yml                  # Push / PR static validation & syntax CI
│       └── daily-brief.yml         # Scheduled Feishu daily brief workflow
├── assets/social-preview.jpg       # Hero cover artwork (excluded from MIT code license)
├── examples/feishu-daily-brief.mjs # Zero-dependency Feishu brief script
├── scripts/validate.mjs            # Zero-dependency validator (JSON/YAML/Links/Secrets/Skill)
├── SKILL.md                        # Portable Agent Skill spec (v1.7.0)
├── server.json / smithery.yaml / glama.json / dify-openapi.yaml / claude-cursor-mcp-configs.json
├── CHANGELOG.md / CITATION.cff / CODE_OF_CONDUCT.md / CONTRIBUTING.md / LICENSE / PRIVACY.md / SECURITY.md
└── README.md / README_EN.md
```

```bash
node scripts/validate.mjs
```

Checks JSON manifests, `SKILL.md` frontmatter and 14-tool alignment against `dify-openapi.yaml`, governance files, relative Markdown links, heuristic secrets, and `node --check` syntax (offline validation only; does not test live hosted endpoints).

</details>

---

## License, Governance & Support

- **License & Rights Scope**: Integration manifests, Skill spec, docs, and example scripts are licensed under the [MIT License](./LICENSE). The hosted `https://madbrief.com` API and datasets are commercial services of MADBRiEF (QOMOB.AI); [assets/social-preview.jpg](./assets/social-preview.jpg) is brand artwork, and aggregated third-party articles and tender notices belong to their respective publishers.
- **Governance**: [`CHANGELOG.md`](./CHANGELOG.md) · [`PRIVACY.md`](./PRIVACY.md) · [`SECURITY.md`](./SECURITY.md) · [`CONTRIBUTING.md`](./CONTRIBUTING.md) · [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) · [`CITATION.cff`](./CITATION.cff)
- **Support**: [GitHub Issues](https://github.com/qomob/madbrief-mcp/issues) · [Agent Hub](https://madbrief.com/agent) · Support & Security: `admin@madbrief.com` · Copyright: `legal@madbrief.com`

<!-- skillbuddy-community:start -->

## Join the SkillBuddy community

Connect with AI Skill developers, open-source maintainers and Agent users to discuss Skill development, engineering validation and GitHub releases.

<p align="center">
  <img src="https://skillbuddy.dev/assets/community-qr.png" alt="SkillBuddy community QR code" width="220">
</p>

<p align="center">Scan to join the SkillBuddy community · <a href="https://skillbuddy.dev">Official website</a></p>

<!-- skillbuddy-community:end -->
