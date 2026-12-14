#!/usr/bin/env node
/**
 * Stray console.log scanner (CLI + Antigravity PostToolUse hook).
 *
 * Adapted self-contained from:
 *   D:\CODE-REPO\ECC\scripts\hooks\check-console-log.js
 *   D:\CODE-REPO\ECC\scripts\hooks\post-edit-console-warn.js
 * Zero external dependencies (Node stdlib only).
 *
 * Usage (CLI):
 *   node .agent/tools/check-console-log.js app.js prompt_catalog.js icons.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const JS_EXT_RE = /\.(?:[cm]?js|jsx|ts|tsx)$/i;
const EXCLUDED_PATTERNS = [
  /(?:^|[\\/])tests[\\/]/i,
  /(?:^|[\\/])scripts[\\/]/i,
  /(?:^|[\\/])\.agent[\\/]/i,
  /\.test\.[jt]sx?$/i,
  /\.spec\.[jt]sx?$/i,
];
const MAX_STDIN = 1024 * 1024;

function isExcluded(filePath) {
  return EXCLUDED_PATTERNS.some(re => re.test(filePath));
}

function scanFile(filePath) {
  const resolved = path.resolve(filePath);
  if (!JS_EXT_RE.test(resolved) || isExcluded(filePath)) {
    return [];
  }
  let content;
  try {
    content = fs.readFileSync(resolved, 'utf8');
  } catch {
    return [];
  }
  const matches = [];
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) continue;
    if (/\bconsole\.log\s*\(/.test(line)) {
      matches.push({ line: i + 1, text: trimmed });
    }
  }
  return matches;
}

function extractFilePaths(input) {
  const toolCall = input?.toolCall || {};
  const args = toolCall.args || input?.tool_input || {};
  const candidates = [
    args.Path,
    args.path,
    args.TargetFile,
    args.targetFile,
    args.file_path,
    args.file,
  ].filter(v => typeof v === 'string' && v.trim());
  return [...new Set(candidates)];
}

function runHook(rawInput) {
  let payload = {};
  try {
    payload = rawInput && rawInput.trim() ? JSON.parse(rawInput) : {};
  } catch {
    return { stdout: '{}', stderr: '', exitCode: 0 };
  }
  const warnings = [];
  for (const fp of extractFilePaths(payload)) {
    const hits = scanFile(fp);
    if (hits.length > 0) {
      warnings.push(`[check-console-log] WARNING: ${hits.length} console.log occurrence(s) in ${fp}`);
      for (const hit of hits.slice(0, 5)) {
        warnings.push(`  line ${hit.line}: ${hit.text}`);
      }
    }
  }
  return {
    stdout: '{}',
    stderr: warnings.join('\n'),
    exitCode: 0,
  };
}

module.exports = { scanFile, runHook };

if (require.main === module) {
  const isHookMode = process.argv.includes('--hook');
  const cliArgs = process.argv.slice(2).filter(a => a !== '--hook');

  if (!isHookMode && cliArgs.length > 0) {
    let total = 0;
    for (const fp of cliArgs) {
      const hits = scanFile(fp);
      total += hits.length;
      if (hits.length > 0) {
        process.stdout.write(`[check-console-log] ${fp}: ${hits.length} console.log found\n`);
        for (const hit of hits) {
          process.stdout.write(`  line ${hit.line}: ${hit.text}\n`);
        }
      } else {
        process.stdout.write(`[check-console-log] ${fp}: clean (0 console.log)\n`);
      }
    }
    process.exit(total > 0 ? 1 : 0);
  }

  if (!isHookMode && process.stdin.isTTY) {
    process.stderr.write('Usage: node .agent/tools/check-console-log.js <file1.js> [file2.js ...] | --hook\n');
    process.exit(2);
  }

  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    if (raw.length < MAX_STDIN) {
      raw += chunk.slice(0, MAX_STDIN - raw.length);
    }
  });
  process.stdin.on('end', () => {
    const result = runHook(raw);
    if (result.stderr) process.stderr.write(`${result.stderr}\n`);
    process.stdout.write(`${result.stdout}\n`);
    process.exit(result.exitCode);
  });
}
