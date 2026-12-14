#!/usr/bin/env node
/**
 * Frontend design-quality checker (CLI + Antigravity PostToolUse hook).
 *
 * Imported & adapted from D:\CODE-REPO\ECC\scripts\hooks\design-quality-check.js
 * Zero external dependencies (Node stdlib only).
 *
 * Usage (CLI):
 *   node .agent/tools/design-quality-check.js index.html styles.css tokens.css
 */

'use strict';

const fs = require('fs');
const path = require('path');

const FRONTEND_EXTENSIONS = /\.(css|html|svg|scss|sass|less)$/i;
const MAX_STDIN = 1024 * 1024;

const GENERIC_SIGNALS = [
  { pattern: /\bget started\b/i, label: '"Get Started" generic CTA copy' },
  { pattern: /\blearn more\b/i, label: '"Learn more" generic CTA copy' },
  { pattern: /\btransition\s*:\s*all\b/i, label: 'unscoped "transition: all" (specify exact properties)' },
  { pattern: /\bwill-change\s*:\s*all\b/i, label: 'unscoped "will-change: all"' },
  { pattern: /https?:\/\/(?:cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com)/i, label: 'external CDN reference (violates zero-CDN offline invariant)' },
];

const CHECKLIST = [
  'visual hierarchy and contrast matching design-system/prompt-builder/MASTER.md',
  'CSS custom properties from tokens.css across Dark & Light Studio themes',
  'scoped compositor-friendly transitions (no transition: all)',
  'zero external CDN links (offline-first desktop & web studio)',
  'purposeful hover, active, and :focus-visible states (WCAG 2.2 AA)',
];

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

  if (Array.isArray(args.edits)) {
    for (const edit of args.edits) {
      if (edit && typeof edit.file_path === 'string' && edit.file_path.trim()) {
        candidates.push(edit.file_path);
      }
    }
  }
  return [...new Set(candidates)];
}

function readContent(filePath) {
  try {
    return fs.readFileSync(path.resolve(filePath), 'utf8');
  } catch {
    return '';
  }
}

function detectSignals(content) {
  const hits = [];
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    for (const signal of GENERIC_SIGNALS) {
      if (signal.pattern.test(lines[i])) {
        hits.push(`line ${i + 1}: ${signal.label}`);
      }
    }
  }
  return hits;
}

function checkFiles(filePaths) {
  const frontendPaths = filePaths.filter(fp => FRONTEND_EXTENSIONS.test(fp));
  const report = [];
  for (const fp of frontendPaths) {
    const content = readContent(fp);
    const findings = detectSignals(content);
    report.push({ file: fp, findings });
  }
  return report;
}

function formatReport(report) {
  if (report.length === 0) return '';
  const lines = ['[design-quality-check] Audited frontend file(s):'];
  let totalFindings = 0;
  for (const entry of report) {
    lines.push(`  - ${entry.file}: ${entry.findings.length} finding(s)`);
    for (const item of entry.findings) {
      lines.push(`      * ${item}`);
    }
    totalFindings += entry.findings.length;
  }
  if (totalFindings === 0) {
    lines.push('[design-quality-check] PASS: zero generic-template or CDN-drift signals detected.');
  } else {
    lines.push('[design-quality-check] Review checklist:');
    for (const item of CHECKLIST) {
      lines.push(`  - ${item}`);
    }
  }
  return lines.join('\n');
}

function runHook(rawInput) {
  let payload = {};
  try {
    payload = rawInput && rawInput.trim() ? JSON.parse(rawInput) : {};
  } catch {
    return { stdout: '{}', stderr: '', exitCode: 0 };
  }
  const report = checkFiles(extractFilePaths(payload));
  const hasFindings = report.some(r => r.findings.length > 0);
  return {
    stdout: '{}',
    stderr: hasFindings ? formatReport(report) : '',
    exitCode: 0,
  };
}

module.exports = { checkFiles, detectSignals, runHook };

if (require.main === module) {
  const cliArgs = process.argv.slice(2).filter(a => a !== '--hook');
  const isHookMode = process.argv.includes('--hook');

  if (!isHookMode && cliArgs.length > 0) {
    const report = checkFiles(cliArgs);
    const text = formatReport(report);
    if (text) process.stdout.write(`${text}\n`);
    const hasFindings = report.some(r => r.findings.length > 0);
    process.exit(hasFindings ? 1 : 0);
  }

  if (!isHookMode && process.stdin.isTTY) {
    process.stderr.write('Usage: node .agent/tools/design-quality-check.js <file1> [file2 ...] | --hook\n');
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
