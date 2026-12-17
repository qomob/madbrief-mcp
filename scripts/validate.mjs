#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXPECTED_VERSION = '1.7.0';
const EXPECTED_MCP_URL = 'https://madbrief.com/api/v1/mcp';
const PLACEHOLDER_MK = new Set(['mk_your_api_key_here', 'mk_xxx', 'mk_你的密钥']);

const REQUIRED_FILES = [
  'LICENSE',
  'README.md',
  'README_EN.md',
  'SKILL.md',
  'SECURITY.md',
  'PRIVACY.md',
  'CONTRIBUTING.md',
  'CODE_OF_CONDUCT.md',
  'CITATION.cff',
  'CHANGELOG.md',
  'server.json',
  'smithery.yaml',
  'glama.json',
  'dify-openapi.yaml',
  'claude-cursor-mcp-configs.json',
  'examples/feishu-daily-brief.mjs',
  '.github/workflows/ci.yml',
  '.github/workflows/daily-brief.yml',
];

const errors = [];
const passes = [];

function check(condition, msg) {
  if (condition) {
    passes.push(msg);
  } else {
    errors.push(msg);
  }
}

// 1. Required files
for (const rel of REQUIRED_FILES) {
  check(fs.existsSync(path.join(ROOT, rel)), `Required file exists: ${rel}`);
}

// 2. JSON manifests
for (const rel of ['server.json', 'glama.json', 'claude-cursor-mcp-configs.json']) {
  const full = path.join(ROOT, rel);
  try {
    const raw = fs.readFileSync(full, 'utf8');
    const data = JSON.parse(raw);
    check(raw.includes(EXPECTED_MCP_URL), `${rel} references ${EXPECTED_MCP_URL}`);
    if (rel === 'server.json' || rel === 'glama.json') {
      check(data.version === EXPECTED_VERSION, `${rel} version is ${EXPECTED_VERSION}`);
    }
  } catch (err) {
    errors.push(`${rel} invalid JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
}

// 3. SKILL.md frontmatter + 14 tools alignment with dify-openapi.yaml
const skillText = fs.readFileSync(path.join(ROOT, 'SKILL.md'), 'utf8');
const fmMatch = skillText.match(/^---\n([\s\S]*?)\n---\n/);
check(Boolean(fmMatch), 'SKILL.md has YAML frontmatter');
if (fmMatch) {
  const fm = fmMatch[1];
  check(/^name:\s*madbrief\s*$/m.test(fm), 'SKILL.md frontmatter name is madbrief');
  check(/^version:\s*1\.7\.0\s*$/m.test(fm), 'SKILL.md frontmatter version is 1.7.0');
  check(/^license:\s*MIT\s*$/m.test(fm), 'SKILL.md frontmatter license is MIT');
  check(/^description:\s*\S+/m.test(fm), 'SKILL.md frontmatter has non-empty description');
}

const jsonBlocks = Array.from(skillText.matchAll(/```json\n([\s\S]*?)\n```/g));
let toolsJsonRaw = null;
for (const m of jsonBlocks) {
  try {
    const candidate = JSON.parse(m[1]);
    if (candidate && Array.isArray(candidate.tools)) {
      toolsJsonRaw = candidate;
      break;
    }
  } catch {
    // ignore non-tools json examples
  }
}
check(Boolean(toolsJsonRaw), 'SKILL.md contains machine-readable JSON tool list');
if (toolsJsonRaw) {
  const tools = toolsJsonRaw.tools;
  check(tools.length === 14, `SKILL.md declares 14 tools (found ${tools.length})`);
  const openapiText = fs.readFileSync(path.join(ROOT, 'dify-openapi.yaml'), 'utf8');
  check(openapiText.includes('version: 1.7.0'), 'dify-openapi.yaml version is 1.7.0');
  for (const tool of tools) {
    const restPath = String(tool.rest || '').replace(/^(GET|POST)\s+/, '').trim();
    check(
      Boolean(restPath) && openapiText.includes(restPath),
      `dify-openapi.yaml includes path ${restPath} for ${tool.name}`,
    );
  }
}

// 4. Relative Markdown links check
function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function stripCode(md) {
  const kept = [];
  let fence = null;
  for (const line of md.split(/\r?\n/)) {
    const m = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (m) {
      const [, mark, rest] = m;
      if (!fence) {
        fence = mark;
        continue;
      }
      if (mark[0] === fence[0] && mark.length >= fence.length && !rest.trim()) {
        fence = null;
        continue;
      }
    }
    if (!fence) {
      kept.push(line.replace(/`[^`\n]+`/g, ''));
    }
  }
  return kept.join('\n');
}

const allFiles = walkFiles(ROOT);
let mdChecked = 0;
let brokenLinks = 0;
for (const file of allFiles) {
  if (!file.toLowerCase().endsWith('.md')) continue;
  mdChecked += 1;
  const relFile = path.relative(ROOT, file);
  const body = stripCode(fs.readFileSync(file, 'utf8'));
  const baseDir = path.dirname(file);
  const matches = [
    ...body.matchAll(/!?\[[^\]]*\]\(([^)\n]+)\)/g),
    ...body.matchAll(/(?:href|src)\s*=\s*["']([^"']+)["']/gi),
  ];
  for (const m of matches) {
    let target = m[1].trim();
    if (!target || target.startsWith('#')) continue;
    if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(target)) continue;
    if (target.startsWith('<') && target.endsWith('>')) target = target.slice(1, -1).trim();
    else target = target.split(/\s+/)[0];
    target = target.split('#')[0].split('?')[0].trim();
    if (!target) continue;
    const resolved = target.startsWith('/')
      ? path.resolve(ROOT, target.slice(1))
      : path.resolve(baseDir, decodeURIComponent(target));
    if (!resolved.startsWith(ROOT) || !fs.existsSync(resolved)) {
      brokenLinks += 1;
      errors.push(`Broken relative Markdown link in ${relFile}: ${m[1]}`);
    }
  }
}
check(brokenLinks === 0, `Checked ${mdChecked} Markdown files with 0 broken relative links`);

// 5. Heuristic secret scan
const BINARY_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.zip']);
const SECRET_PATTERNS = [
  /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/,
  /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/,
  /\b(?:sk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,})\b/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
];
let secretHits = 0;
for (const file of allFiles) {
  const rel = path.relative(ROOT, file);
  if (rel === 'scripts/validate.mjs') continue;
  if (BINARY_EXTS.has(path.extname(file).toLowerCase())) continue;
  const text = fs.readFileSync(file, 'utf8');
  for (const pat of SECRET_PATTERNS) {
    if (pat.test(text)) {
      secretHits += 1;
      errors.push(`Potential secret pattern matched in ${rel}`);
    }
  }
  const mkMatches = text.match(/\bmk_[A-Za-z0-9_]{8,}\b/g) || [];
  for (const tok of mkMatches) {
    if (!PLACEHOLDER_MK.has(tok)) {
      secretHits += 1;
      errors.push(`Non-placeholder mk_ key detected in ${rel}`);
    }
  }
}
check(secretHits === 0, `Heuristic secret scan clean across ${allFiles.length} files`);

// 6. Syntax check example script
try {
  execFileSync(process.execPath, ['--check', path.join(ROOT, 'examples/feishu-daily-brief.mjs')], {
    stdio: 'pipe',
  });
  passes.push('examples/feishu-daily-brief.mjs passes node --check');
} catch (err) {
  errors.push(`examples/feishu-daily-brief.mjs syntax error: ${err instanceof Error ? err.message : String(err)}`);
}

console.log(`PASS (${passes.length}):`);
for (const p of passes) console.log(`  ✓ ${p}`);

if (errors.length > 0) {
  console.error(`\nFAIL (${errors.length}):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}

console.log('\nAll madbrief-mcp repository checks passed.');
