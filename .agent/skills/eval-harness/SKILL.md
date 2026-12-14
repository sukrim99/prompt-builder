---
name: eval-harness
description: Eval-Driven Development (EDD) framework for prompt quality and agent reliability. Define capability and regression evals before coding, grade with code/rule/model/human graders, and track pass@k and pass^k stability.
allowed-tools:
  - read_file
  - write_file
  - edit_file
  - run_command
  - grep_search
  - find_by_name
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/eval-harness/SKILL.md
---

# Eval Harness (Eval-Driven Development)

Formal evaluation discipline for AI prompt generation, heuristic scoring, and multi-engine reliability in `prompt-builder_ps`. Treats evals as executable behavioral contracts alongside `tests/test_personalization_anti_template.py` and `tests/test_live_cli.py`.

## Core Eval Types

- **Capability Evals**: Prove new behavior works (e.g., new architecture template renders all 5 pillars cleanly; ambiguity chips detect missing audience).
- **Regression Evals**: Prove existing behavior stays intact across refactors (20 presets, 22 architectures, anti-template personalization, locked pillars preserved).

## Grader Hierarchy (Prefer Deterministic First)

1. **Code Grader**: Python `unittest` / Node assertions checking JSON schema keys, non-empty pillars, locked-pillar invariance, and <20ms heuristic latency.
2. **Rule Grader**: Regex / structural checks catching generic template leakage, missing constraints, or broken Markdown/JSON delimiters.
3. **Model Grader**: Structured rubric (1–5) for open-ended prompt clarity, specificity, and domain fidelity when code/rule graders cannot judge semantics alone.
4. **Human Grader**: Manual sign-off for UX tone, Indonesian/English naturalness, or security-sensitive changes.

## Reliability Metrics

- **`pass@1`**: First-attempt pass rate (baseline accuracy).
- **`pass@3`**: At least 1 pass in 3 attempts (target >= 90% for stochastic LLM capability evals).
- **`pass^3`**: All 3 consecutive attempts pass (target 100% for deterministic regression evals and release-critical paths).

## 4-Step Eval Workflow

### 1. Define Before Coding
Write capability and regression criteria before editing `server.py`, `prompt_catalog.py`, `prompt_catalog.js`, or `app.js`:

```markdown
## EVAL: <feature-name>
### Capability Evals
- [ ] Criterion 1 (deterministic check or rubric)
### Regression Evals
- [ ] `uv run python -m unittest tests/test_personalization_anti_template.py`
- [ ] `uv run python -m unittest tests/test_prompt_catalog_backend.py`
- [ ] `node tests/test_prompt_catalog_frontend.js`
```

### 2. Capture Baseline
Run the baseline suites and record exact pass/fail counts and failure signatures.

### 3. Implement Minimal Change
Apply the smallest complete code change satisfying capability evals without breaking existing invariants.

### 4. Grade & Report

```text
EVAL REPORT: <feature-name>
Capability: X/Y passed (pass@1: A%, pass@3: B%)
Regression: X/Y passed (pass^3: 100%)
Latency:    heuristic median X ms
Verdict:    READY | BLOCKED
```

## Anti-Patterns to Avoid

- Overfitting heuristic rules or prompts exclusively to test fixture strings.
- Measuring only happy-path English prompts while ignoring Indonesian mixed inputs, short prompts, or offline fallback mode.
- Shipping flaky model graders as silent blockers without deterministic code/rule checks underneath.
