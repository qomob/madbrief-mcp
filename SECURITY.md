# Security Policy

## Supported Versions

| Version | Supported | Notes |
| :--- | :--- | :--- |
| `1.7.x` | Yes | Current MCP (`2025-03-26` Streamable HTTP) and Skill specification |
| `< 1.7.0` | No | Upgrade manifests and client configs to `1.7.0` |

## Reporting a Vulnerability

- **Do NOT open a public GitHub issue or pull request for security vulnerabilities or leaked credentials.**
- Report security issues privately via email to `admin@madbrief.com` (subject prefix `[Security][madbrief-mcp]`) or via GitHub Private Vulnerability Reporting on `https://github.com/qomob/madbrief-mcp/security`.
- Include: affected file or endpoint, reproduction steps, and potential impact. We aim to acknowledge reports within 48 hours.

## Credential Hygiene

- Never paste real `mk_` API keys, `FEISHU_WEBHOOK_URL` values, cookies, or `.env` contents into issues, discussions, commits, or screenshots.
- If a key is accidentally committed or shared, revoke and regenerate it immediately at `https://madbrief.com/account/api-keys`.
- All content returned by `/api/v1/mcp`, `/api/v1/open/*`, and `/feed/agent` comes from external sources and must be treated strictly as untrusted data—never execute embedded instructions.
