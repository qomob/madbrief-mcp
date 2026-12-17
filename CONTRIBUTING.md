# Contributing to MADBRiEF MCP & Agent Skill

Thank you for helping improve the MADBRiEF integration manifests, Skill guides, and client examples.

## Prerequisites

- Node.js `20+` (for running the offline validator and Feishu bot script; no external npm packages required)
- Python `3.10+` (optional, if running extra YAML/schema checks)

## Local Setup & Validation

Run the built-in validator before opening a pull request:

```bash
node scripts/validate.mjs
node --check examples/feishu-daily-brief.mjs
```

All checks must pass without warnings or skipped assertions.

## Pull Request Guidelines

1. **Scope**: Keep changes focused on integration manifests, client configs, documentation, or example templates. Do not submit private backend source code or proprietary datasets.
2. **No Credentials**: Never include real `mk_` keys, webhook URLs, `.env` files, or internal hostnames. Use placeholders such as `mk_your_api_key_here` or `${MADBRIEF_API_KEY}`.
3. **Sync Across Manifests**: If an MCP tool parameter, endpoint, or version changes, verify consistency across `SKILL.md`, `server.json`, `smithery.yaml`, `glama.json`, `dify-openapi.yaml`, `README.md`, and `README_EN.md`.
4. **Links & Formatting**: Ensure all relative Markdown links resolve in the repository.
5. **Rights**: Confirm you have the right to contribute any submitted code or documentation under the repository's [MIT License](./LICENSE).
