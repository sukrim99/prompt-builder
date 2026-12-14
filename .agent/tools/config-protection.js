#!/usr/bin/env node
/**
 * Config & Secret File Protection Guard (CLI + Antigravity PreToolUse hook).
 *
 * Adapted self-contained from D:\CODE-REPO\ECC\scripts\hooks\config-protection.js
 * Zero external dependencies (Node stdlib only).
 *
 * Prevents automated edits from weakening existing linter/formatter configs
 * or tampering with local .env secret files.
 *
 * Usage (CLI):
 *   node .agent/tools/config-protection.js --check <path>
 * Usage (Antigravity PreToolUse hook):
 *   node .agent/tools/config-protection.js --hook
 */

'use strict';

const fs = require('fs');
const path = require('path');

const MAX_STDIN = 1024 * 1024;

const PROTECTED_FILES = new Set([
  // Local secrets (never overwrite via automated edits)
  '.env',
  '.env.local',
  // Python linters
  '.ruff.toml',
  'ruff.toml',
  // JS / Style / Markdown linters & formatters
  '.eslintrc',
  '.eslintrc.js',
  '.eslintrc.cjs',
  '.eslintrc.json',
  '.eslintrc.yml',
  '.eslintrc.yaml',
  'eslint.config.js',
  'eslint.config.mjs',
  'eslint.config.cjs',
  '.prettierrc',
  '.prettierrc.js',
  '.prettierrc.cjs',
  '.prettierrc.json',
  '.prettierrc.yml',
  '.prettierrc.yaml',
  'prettier.config.js',
  'prettier.config.cjs',
  'prettier.config.mjs',
  'biome.json',
  'biome.jsonc',
  '.biome.json',
  '.biome.jsonc',
  '.stylelintrc',
  '.stylelintrc.json',
  '.markdownlint.json',
  '.markdownlint.yaml',
  '.eslintignore',
  '.prettierignore',
  '.stylelintignore',
  '.markdownlintignore',
]);

const PROTECTED_PATTERNS = [
  /^(eslint|prettier|stylelint|commitlint|oxlint)\.config(\.[A-Za-z0-9_-]+)*\.(js|mjs|cjs|ts|mts|cts)$/i,
  /^\.(eslintrc|prettierrc|stylelintrc|markdownlintrc)(\.[A-Za-z0-9_-]+)*\.(js|cjs|mjs|ts|mts|cts|json|jsonc|json5|yml|yaml|toml)$/i,
];

function isProtectedName(basename) {
  const lower = basename.toLowerCase();
  if (lower === '.env.example') return false;
  return PROTECTED_FILES.has(basename)
    || PROTECTED_FILES.has(lower)
    || PROTECTED_PATTERNS.some(re => re.test(basename));
}

function fileExistsFailClosed(filePath) {
  try {
    fs.lstatSync(filePath);
    return true;
  } catch (err) {
    if (err && err.code === 'ENOENT') return false;
    return true;
  }
}

function checkTarget(filePath) {
  if (!filePath || typeof filePath !== 'string') return null;
  const basename = path.basename(filePath);
  if (!isProtectedName(basename)) return null;
  if (!fileExistsFailClosed(filePath)) return null;
  return `Modifying protected file '${basename}' is blocked. Fix source code instead of weakening config or touching .env.`;
}

function extractTargetPaths(payload) {
  const toolCall = payload?.toolCall || {};
  const args = toolCall.args || payload?.tool_input || {};
  const candidates = [
    args.Path,
    args.path,
    args.TargetFile,
    args.targetFile,
    args.file_path,
    args.file,
  ].filter(v => typeof v === 'string' && v.trim());

  if (Array.isArray(args.edits)) {
    for (const edit of args.edits) {
      if (edit && typeof edit.file_path === 'string' && edit.file_path.trim()) {
        candidates.push(edit.file_path);
      }
    }
  }
  return [...new Set(candidates)];
}

function evaluateAntigravityPreToolUse(rawInput, { truncated = false } = {}) {
  if (truncated) {
    return {
      decision: 'deny',
      reason: `Hook input exceeded ${MAX_STDIN} bytes; refusing to bypass config-protection.`,
    };
  }
  let payload;
  try {
    payload = rawInput && rawInput.trim() ? JSON.parse(rawInput) : {};
  } catch {
    return { decision: 'allow' };
  }
  for (const fp of extractTargetPaths(payload)) {
    const reason = checkTarget(fp);
    if (reason) {
      return { decision: 'deny', reason };
    }
  }
  return { decision: 'allow' };
}

module.exports = { isProtectedName, checkTarget, evaluateAntigravityPreToolUse };

if (require.main === module) {
  const checkIdx = process.argv.indexOf('--check');
  if (checkIdx !== -1) {
    const target = process.argv[checkIdx + 1];
    if (!target) {
      process.stderr.write('Usage: node .agent/tools/config-protection.js --check <filePath>\n');
      process.exit(2);
    }
    const reason = checkTarget(target);
    if (reason) {
      process.stdout.write(JSON.stringify({ decision: 'deny', target, reason }) + '\n');
      process.exit(1);
    }
    process.stdout.write(JSON.stringify({ decision: 'allow', target }) + '\n');
    process.exit(0);
  }

  let raw = '';
  let truncated = false;
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    if (raw.length < MAX_STDIN) {
      const remaining = MAX_STDIN - raw.length;
      raw += chunk.slice(0, remaining);
      if (chunk.length > remaining) truncated = true;
    } else {
      truncated = true;
    }
  });
  process.stdin.on('end', () => {
    const decision = evaluateAntigravityPreToolUse(raw, { truncated });
    process.stdout.write(JSON.stringify(decision) + '\n');
    process.exit(0);
  });
}
