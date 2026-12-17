# Privacy & Data Handling

## What This Repository Does

`madbrief-mcp` contains static integration manifests (`server.json`, `smithery.yaml`, `glama.json`, `dify-openapi.yaml`, `claude-cursor-mcp-configs.json`), Agent Skill instructions (`SKILL.md`), and an optional Feishu notification example (`examples/feishu-daily-brief.mjs`). It runs no background daemon and collects no telemetry of its own.

## Data Sent to `https://madbrief.com`

When your Agent client or script calls MADBRiEF:

- **Hosted Endpoints**: Requests are sent over HTTPS exclusively to `https://madbrief.com/api/v1/mcp`, `https://madbrief.com/api/v1/open/*`, or `https://madbrief.com/feed/agent`.
- **Inputs Transmitted**: Search keywords, category/industry/region/stage filters, resource UUIDs, and—when calling authenticated endpoints—your `Authorization: Bearer mk_...` header.
- **Feishu Bot Example**: When `examples/feishu-daily-brief.mjs` runs without `--dry-run`, it posts the generated summary card to the `FEISHU_WEBHOOK_URL` you supply.

## Local Storage & Retention

- **API Keys**: Stored locally by you in your Agent host configuration or environment variables (`MADBRIEF_API_KEY`). Do not commit real keys to Git.
- **Server-Side Processing**: Account, API quota metering, and service logs on `madbrief.com` are governed by the MADBRiEF platform privacy policy (`https://madbrief.com/privacy`).
- **User Responsibility**: Do not include personal identifiable information (PII) or confidential client briefs in search queries.
- **Data & Account Inquiries**: Contact `admin@madbrief.com`.
