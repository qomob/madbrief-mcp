# Changelog

All notable changes to the `madbrief-mcp` integration repository are documented in this file.

## [1.7.0] - 2026-12-17

### Added
- Bilingual documentation ([README.md](./README.md) and [README_EN.md](./README_EN.md)) with architecture diagram, 14-tool matrix, decision boundaries, and runnable client setup guides.
- Repository governance files: [SECURITY.md](./SECURITY.md), [PRIVACY.md](./PRIVACY.md), [CONTRIBUTING.md](./CONTRIBUTING.md), [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md), [CITATION.cff](./CITATION.cff), GitHub issue forms, and pull request template.
- Zero-dependency local validator ([scripts/validate.mjs](./scripts/validate.mjs)) and push/PR CI workflow ([.github/workflows/ci.yml](./.github/workflows/ci.yml)).
- Full 14-tool + keyless `/feed/agent` alignment across `SKILL.md`, `server.json`, `smithery.yaml`, `glama.json`, `dify-openapi.yaml`, and `claude-cursor-mcp-configs.json`, including `predict_account_renewals` and `get_org_profile`.

### Limitations
- Hosted 14-tool MCP and REST endpoints require a registered `mk_` API key at `https://madbrief.com/account/api-keys` (Pro/Team tools require an active plan at `https://madbrief.com/membership`); unauthenticated quick trials are limited to `GET /feed/agent`.
- GitHub repository Social Preview artwork must be configured manually in repository settings.
