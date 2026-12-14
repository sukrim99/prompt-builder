# `.agent/` — Project Customizations for `prompt-builder_ps`

Curated agents, specialist subagents, skills, scoped rules, and zero-dependency tools imported from `D:\CODE-REPO\ECC` and adapted for **Google Antigravity** and **Master Prompt Architect (`prompt-builder_ps`)**.

> **HTTP Security Note**: `server.py` (`resolve_safe_static_path`) blocks all dot-prefixed paths, so `.agent/` is never served over HTTP. Antigravity natively discovers `.agent/` as a workspace customization folder alias alongside `.agents/`.

## Contents

### 1. Agents & Specialist Subagents (`.agent/agents/`)
- **Orchestrator**: `studio-orchestrator.md` (`pro`, `mainAgent + subagent` — coordinates all specialists, `.agent/skills/` workflows, `.agent/rules/`, and `.agent/tools/`)
- **Lead + Subagent**: `planner.md` (`pro`), `code-architect.md` (`pro`)
- **Specialist Subagents**: `code-explorer.md` (`flash`), `python-reviewer.md`, `code-reviewer.md`, `security-reviewer.md` (`pro`), `silent-failure-hunter.md`, `a11y-architect.md`, `tdd-guide.md`, `code-simplifier.md`, `performance-optimizer.md`

### 2. Skills (`.agent/skills/`)
- **Prompt Engine & Eval**: `regex-vs-llm-structured-text`, `eval-harness`, `prompt-optimizer`
- **Python & Resilience**: `python-patterns` (+ `references/idioms-and-concurrency.md`), `python-testing` (+ `references/unittest-and-mocking.md`), `error-handling`
- **Security & Release**: `security-review`, `change-impact`, `production-audit`, `verification-loop`
- **UI, A11y & QA**: `accessibility`, `make-interfaces-feel-better`, `click-path-audit`, `browser-qa`

### 3. Scoped Rules (`.agent/rules/`)
- `python-stdlib-standards.md` (`trigger: glob` -> `*.py, tests/*.py, scripts/*.py`)
- `web-studio-standards.md` (`trigger: glob` -> `*.html, *.css, *.js, tests/*.js`)
- `security-and-verification.md` (`trigger: model_decision`)

### 4. Portable Tools (`.agent/tools/`) & Opt-In Hooks (`.agent/hooks.json`)
All tools use Node.js stdlib only (zero `node_modules` required):

```powershell
# Scan production JS files for stray console.log statements
node .agent/tools/check-console-log.js app.js prompt_catalog.js icons.js

# Check frontend HTML/CSS for generic template drift or unscoped transitions
node .agent/tools/design-quality-check.js index.html styles.css tokens.css

# Check whether a target path is protected by config-protection
node .agent/tools/config-protection.js --check .env.example
```

Security/I/O helper modules reusable in Node test scripts: `loopback-guard.js`, `path-safety.js`, `atomic-write.js`.

`.agent/hooks.json` ships with `"enabled": false` by default so nothing blocks edits unexpectedly. Flip `"enabled": true` to activate automatic `PreToolUse` config-protection and `PostToolUse` design/console checks.
