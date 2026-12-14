---
name: regex-vs-llm-structured-text
description: Decision framework for hybrid deterministic regex/heuristic extraction plus confidence scoring and selective LLM fallback. Use when evolving prompt_catalog.py, prompt_catalog.js, entity extractors, or choosing between deterministic parsing and agy.exe LLM calls.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/regex-vs-llm-structured-text/SKILL.md
---

# Regex vs LLM for Structured Text Parsing

Practical decision framework for hybrid pipelines where deterministic regex/heuristics handle repeating structure in milliseconds and LLM calls handle only ambiguous or free-form edge cases. Directly mirrors `prompt-builder_ps`'s local <20ms heuristic NLP + `agy.exe` LLM architecture.

## Decision Framework

```text
Is the input structure repeating or keyword-signaled?
├── Yes (>90% follows detectable patterns) -> Start with deterministic regex/heuristics
│   ├── Handles >=95% cleanly -> Keep deterministic (instant, offline, zero cost)
│   └── Ambiguous / low-confidence edge cases -> Escalate only flagged fields to LLM
└── No (open-ended synthesis, deep domain rewriting) -> Route to LLM with structured JSON schema
```

## Hybrid Pipeline Pattern

```text
Raw User Prompt
    │
    ▼
[Precompiled Regex / Weighted Keyword Matcher]  (prompt_catalog.py / prompt_catalog.js)
    │
    ▼
[Normalizer & Noise Cleaner]                    (strip boilerplate, normalize whitespace)
    │
    ▼
[Confidence / Ambiguity Scorer]                 (ambiguity chips, missing pillar checks)
    │
    ├── High confidence / offline mode -> Direct 5-pillar deterministic output
    └── Low confidence / online mode   -> [agy.exe JSON Schema LLM + Auto-Repair]
```

## Implementation Rules (Zero-Dep Python 3 & Vanilla JS)

1. **Precompile regex patterns once** at module load (`re.compile(...)` / top-level `RegExp`) — never recompile inside request loops.
2. **Prevent ReDoS (catastrophic backtracking)**: Avoid nested quantifiers like `(a+)+`; bound whitespace/wildcard spans explicitly and benchmark against long adversarial inputs.
3. **Score confidence explicitly**: Return immutable structured scores (`dataclass(frozen=True)` in Python, frozen/fresh objects in JS) with explicit reason codes (`missing_audience`, `ambiguous_output`, `low_domain_signal`).
4. **Never mutate parsed objects in-place**: Return new cleaned/enriched copies so pillar locking and undo/comparison remain deterministic.
5. **Maintain cross-language parity**: Keep regex rules, preset weights, and confidence thresholds synchronized between `prompt_catalog.py` and `prompt_catalog.js`.

## Example: Deterministic Scorer + Selective LLM Escalation

```python
from dataclasses import dataclass
import re

@dataclass(frozen=True)
class ExtractionConfidence:
    score: float
    missing_signals: tuple[str, ...]

def score_prompt_signals(raw_text: str, detected_domain: str | None) -> ExtractionConfidence:
    missing: list[str] = []
    score = 1.0
    if not detected_domain:
        missing.append("domain_unclear")
        score -= 0.35
    if len(raw_text.strip().split()) < 6:
        missing.append("under_specified_task")
        score -= 0.30
    if not re.search(r"\b(json|tabel|table|markdown|poin|list|format)\b", raw_text, re.I):
        missing.append("output_format_missing")
        score -= 0.20
    return ExtractionConfidence(score=max(0.0, score), missing_signals=tuple(missing))
```

## Anti-Patterns to Avoid

- Routing trivial deterministic extractions (preset matching, format detection, ambiguity chips) to slow LLM calls.
- Using brittle giant regexes for free-form creative synthesis better served by `agy.exe --json-schema`.
- Skipping confidence scoring and letting low-confidence regex output masquerade as authoritative.
- Updating regex logic in Python without updating `prompt_catalog.js` and its Node tests.
