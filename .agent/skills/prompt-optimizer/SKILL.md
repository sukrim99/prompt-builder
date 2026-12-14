---
name: prompt-optimizer
description: Advisory-only prompt critique and rewriting pipeline that diagnoses intent, scope, missing context, and matching project agents/skills, outputting full and compact optimized prompts without executing the task.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/prompt-optimizer/SKILL.md
---

# Prompt Optimizer (Advisory Only)

Diagnoses a draft prompt, identifies ambiguity or missing constraints, maps matching `.agent/` agents and skills, and produces a ready-to-run optimized prompt.

**Advisory boundary**: Do not edit code or run mutations while inside this skill. If the user asks to execute directly, exit prompt-optimization mode and handle as a normal task request.

## 6-Phase Analysis Pipeline

### Phase 0: Project Context Detection
Inspect `GEMINI.md` and workspace layout (`server.py`, `prompt_catalog.py`, `app.js`, `desktop_app.py`, `telegram_bot.py`, `tests/`) so the optimized prompt never leaves stack details vague.

### Phase 1: Intent Classification
Classify into: `New Feature`, `Bug Fix`, `Refactor`, `Research`, `Testing`, `Review`, `Security Audit`, `UI/A11y Polish`, or `Release Readiness`.

### Phase 2: Scope Assessment
- **TRIVIAL / SMALL**: <= 2 files, local change -> direct execution (`ponytail`).
- **MEDIUM**: 3–5 files, single domain -> 1 specialist subagent + verification.
- **HIGH / EPIC**: Cross-cutting (`server.py` + `app.js` + `desktop_app.py` + `telegram_bot.py`) -> `planner` / `code-architect` plan first, phased implementation, full verification loop.

### Phase 3: `.agent/` Component Matching

| Intent | Recommended Agents (`.agent/agents/`) | Recommended Skills (`.agent/skills/`) |
|--------|---------------------------------------|---------------------------------------|
| Feature / Architecture | `planner`, `code-architect`, `tdd-guide` | `change-impact`, `eval-harness`, `verification-loop` |
| Prompt Engine / NLP | `code-explorer`, `performance-optimizer` | `regex-vs-llm-structured-text`, `eval-harness` |
| Backend Python / Bot | `python-reviewer`, `silent-failure-hunter` | `python-patterns`, `python-testing`, `error-handling` |
| UI / Accessibility | `a11y-architect`, `code-reviewer` | `accessibility`, `make-interfaces-feel-better`, `click-path-audit`, `browser-qa` |
| Security / Hardening | `security-reviewer`, `silent-failure-hunter` | `security-review`, `production-audit` |
| Refactor / Cleanup | `code-simplifier`, `code-reviewer` | `change-impact`, `verification-loop` |

### Phase 4: Missing Context Checklist
Scan for missing: target files, acceptance criteria, fallback/error behavior, security invariants, Python/JS parity requirements, verification commands, and explicit non-goals. If >= 3 critical items are missing and cannot be detected from the repo, ask up to 3 focused questions first.

### Phase 5: Structured Output (Match User Language)
Output five concise sections:
1. **Prompt Diagnosis**: Strengths + Issue / Impact / Fix table + Clarification questions (only for undetectable gaps).
2. **Recommended Components**: Matching `.agent/` agents, skills, and model tier (`flash` / `inherit` / `pro`).
3. **Optimized Prompt (Full)**: Copy-ready fenced block with Role, Context, Scope, Invariants, Verification commands, and Non-goals.
4. **Optimized Prompt (Quick)**: 1–2 line compact version for fast execution.
5. **Enhancement Rationale**: Compact table explaining what was sharpened and why.
