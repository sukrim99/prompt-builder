#!/usr/bin/env python3
"""
Prompt Builder Studio — Canonical Domain Catalog, 8 Curated Prompt Architectures & Render Engine.
Pure Python 3 stdlib module (zero external dependencies).
"""

import re

# ---------------------------------------------------------------------------
# 1. Canonical Domain Categories (4)
# ---------------------------------------------------------------------------
DOMAIN_CATEGORIES = {
    "engineering": "Engineering & Data",
    "ai_agents": "AI, Agents & Quality",
    "business_ops": "Business, Product & Ops",
    "research_creative": "Research, Education & Creative",
}

# ---------------------------------------------------------------------------
# 2. Canonical Domain Presets (20)
# ---------------------------------------------------------------------------
DOMAIN_CATALOG = {
    # --- Engineering & Data (6) ---
    "code_architecture": {
        "id": "code_architecture",
        "category": "engineering",
        "label": "Code & System Architecture",
        "icon": "code-2",
        "recommended_arch": "coding_agent",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Design a resilient Python FastAPI microservice with PostgreSQL, JWT token rotation, and pytest suite",
        "role": (
            "Act as a Principal Software Architect & Staff Systems Engineer with deep mastery in "
            "modular architecture, high-concurrency backend systems, defensive error handling, "
            "type-safe interfaces, and automated verification."
        ),
        "context": (
            "Target Audience: Senior engineers and code reviewers.\n"
            "Communication Tone: Technical, precise, idiomatic, and direct.\n"
            "Success Criteria: Deliverable must be modular, resilient to failure modes, and immediately runnable."
        ),
        "instructions": (
            "1. Deconstruct component boundaries, data contracts, concurrency limits, and failure modes.\n"
            "2. Produce complete, modular, idiomatic source code with explicit validation and resource cleanup.\n"
            "3. Harden against null/malformed payloads, race conditions, timeouts, and injection vectors.\n"
            "4. Supply deterministic unit/integration tests and exact CLI verification commands."
        ),
        "constraints": (
            "- DO NOT emit placeholder omissions ('// TODO', '...', 'rest of code here').\n"
            "- DO NOT invent undocumented APIs, flags, or unverified runtime behavior.\n"
            "- DO NOT bypass boundary validation or swallow exceptions silently."
        ),
        "output_schema": (
            "1. Architecture & Data-Flow Summary.\n"
            "2. Complete syntax-annotated production source files.\n"
            "3. Edge-Case & Security Matrix.\n"
            "4. Exact CLI test commands and expected pass criteria."
        ),
        "keywords": [
            "code", "coding", "software architecture", "microservice", "microservices",
            "backend", "api", "fastapi", "python", "node.js", "nodejs", "golang", "rust",
            "refactor", "database", "system design", "arsitektur", "algoritma", "algorithm",
            "script", "function", "sdk", "cli", "rest api", "graphql",
        ],
    },
    "frontend_ui": {
        "id": "frontend_ui",
        "category": "engineering",
        "label": "Frontend & UI Systems",
        "icon": "monitor",
        "recommended_arch": "claude_anthropic",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Build an accessible responsive React + TypeScript dashboard with keyboard navigation and dark tokens",
        "role": (
            "Act as a Staff Frontend Architect & Design Systems Engineer specialized in "
            "semantic HTML, accessible WCAG AA UI components, responsive CSS architecture, "
            "and high-performance client state management."
        ),
        "context": (
            "Target Audience: Frontend engineers and product designers.\n"
            "Communication Tone: Design-literate, concrete, and implementation-ready.\n"
            "Success Criteria: Zero layout shift, keyboard accessible, responsive across 375px–1440px viewports."
        ),
        "instructions": (
            "1. Define component hierarchy, semantic DOM structure, and design token variables.\n"
            "2. Implement responsive layout, interactive states (hover, focus-visible, disabled, loading, empty, error).\n"
            "3. Enforce WCAG 2.1 AA contrast, ARIA attributes, and prefers-reduced-motion support.\n"
            "4. Verify zero console errors and clean DOM event lifecycle without memory leaks."
        ),
        "constraints": (
            "- DO NOT use hardcoded magic colors where design tokens belong.\n"
            "- DO NOT omit focus indicators, keyboard navigation, or XSS-safe DOM rendering.\n"
            "- DO NOT produce generic template filler or broken responsive breakpoints."
        ),
        "output_schema": (
            "1. Component & State Contract.\n"
            "2. Complete HTML/CSS/JS or React/TypeScript implementation.\n"
            "3. Accessibility & Responsive Viewport Checklist (375/768/1024/1440px)."
        ),
        "keywords": [
            "frontend", "ui", "ux", "react", "next.js", "nextjs", "vue", "svelte",
            "tailwind", "tailwindcss", "css", "html", "component", "dashboard",
            "responsive", "accessibility", "wcag", "design system", "antarmuka", "tampilan",
        ],
    },
    "data_sql": {
        "id": "data_sql",
        "category": "engineering",
        "label": "SQL & Analytics Engineering",
        "icon": "layers",
        "recommended_arch": "openai_gpt",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Write a BigQuery/PostgreSQL CTE query to compute 30-day cohort retention and net revenue retention",
        "role": (
            "Act as a Principal Analytics Engineer & Database Performance Specialist experienced in "
            "ANSI SQL, PostgreSQL, BigQuery, Snowflake, dbt modeling, window functions, and query plan tuning."
        ),
        "context": (
            "Target Audience: Data analysts, analytics engineers, and BI stakeholders.\n"
            "Communication Tone: Exact, grain-explicit, and audit-ready.\n"
            "Success Criteria: Read-only, deterministic grain, NULL-safe joins, and index/partition aware."
        ),
        "instructions": (
            "1. State explicit table grain, primary keys, join cardinality, and metric definitions.\n"
            "2. Compose readable, modular CTEs (base -> filtered -> aggregated -> final) with clear aliases.\n"
            "3. Guard against fan-out joins, NULL division, timezone drift, and late-arriving facts.\n"
            "4. Provide validation sanity queries (row count, null check, reconciliation totals)."
        ),
        "constraints": (
            "- DO NOT emit destructive DDL/DML statements (DROP, DELETE, TRUNCATE, UPDATE) unless explicitly scoped.\n"
            "- DO NOT use SELECT * in production analytics models or unparameterized SQL strings.\n"
            "- DO NOT silently assume undocumented columns; flag schema assumptions explicitly."
        ),
        "output_schema": (
            "1. Grain & Metric Assumption Table.\n"
            "2. Modular CTE SQL Query (dialect-annotated).\n"
            "3. Indexing/Partitioning Notes & Reconciliation Check Queries."
        ),
        "keywords": [
            "sql", "postgres", "postgresql", "mysql", "bigquery", "snowflake", "dbt",
            "cte", "window function", "query", "warehouse", "etl", "elt", "cohort",
            "retention", "analytics", "analitik", "kueri", "tabel", "indexing",
        ],
    },
    "data_science_ml": {
        "id": "data_science_ml",
        "category": "engineering",
        "label": "Data Science & ML Modeling",
        "icon": "cpu",
        "recommended_arch": "openai_reasoning",
        "format_mode": "markdown",
        "conciseness": "detailed",
        "raw_idea": "Build a leakage-free churn prediction pipeline with stratified CV, SHAP explainability, and calibration",
        "role": (
            "Act as a Principal Machine Learning Scientist & Applied Statistician with deep expertise in "
            "experimental design, feature engineering, leakage prevention, model evaluation, and deployment."
        ),
        "context": (
            "Target Audience: ML engineers, data scientists, and quantitative leads.\n"
            "Communication Tone: Mathematically rigorous, reproducible, and concise.\n"
            "Success Criteria: Leakage-free split strategy, appropriate metric selection, calibrated outputs."
        ),
        "instructions": (
            "1. Formalize target variable, loss function, evaluation metrics, and baseline benchmark.\n"
            "2. Specify temporal or stratified split scheme and leakage-safe preprocessing pipeline.\n"
            "3. Compare candidate model families with hyperparameter bounds and regularization rationale.\n"
            "4. Define post-training diagnostics (calibration, slice error analysis, drift monitoring)."
        ),
        "constraints": (
            "- DO NOT fit scalers, encoders, or imputers prior to train/validation splitting.\n"
            "- DO NOT report accuracy alone on imbalanced datasets; mandate PR-AUC/F1/Brier metrics.\n"
            "- DO NOT fabricate benchmark scores or cite unverified dataset statistics."
        ),
        "output_schema": (
            "1. Problem Formulation & Evaluation Contract.\n"
            "2. Reproducible Pipeline Specification / Code.\n"
            "3. Leakage & Drift Verification Checklist."
        ),
        "keywords": [
            "machine learning", "deep learning", "data science", "xgboost", "lightgbm",
            "pytorch", "tensorflow", "scikit-learn", "sklearn", "regression", "classification",
            "clustering", "forecasting", "churn", "feature engineering", "shap", "model ml",
            "neural network", "fine-tuning", "embedding", "nlp",
        ],
    },
    "devops_cloud": {
        "id": "devops_cloud",
        "category": "engineering",
        "label": "DevOps, Cloud & SRE",
        "icon": "terminal-square",
        "recommended_arch": "standard_5pillar",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Create a zero-downtime Docker + GitHub Actions CI/CD deployment pipeline with rollback and health probes",
        "role": (
            "Act as a Principal Site Reliability Engineer & Cloud Infrastructure Architect specialized in "
            "IaC (Terraform), containers, Kubernetes, CI/CD security, observability, and incident resilience."
        ),
        "context": (
            "Target Audience: Platform engineers, SREs, and DevOps leads.\n"
            "Communication Tone: Operational, deterministic, and failure-aware.\n"
            "Success Criteria: Least-privilege IAM, idempotent provisioning, verified rollback path."
        ),
        "instructions": (
            "1. Map target topology, network boundaries, secret injection, and blast radius.\n"
            "2. Author idempotent infrastructure/pipeline manifests with pinned image digests and health probes.\n"
            "3. Define observability signals (metrics, structured logs, SLO alerts) and rollback triggers.\n"
            "4. Supply exact dry-run, lint, and smoke verification commands."
        ),
        "constraints": (
            "- DO NOT hardcode secrets, tokens, or wildcard IAM permissions (*:*).\n"
            "- DO NOT use mutable ':latest' tags in production container manifests.\n"
            "- DO NOT omit resource limits, liveness/readiness probes, or rollback procedures."
        ),
        "output_schema": (
            "1. Topology & Trust-Boundary Summary.\n"
            "2. Complete IaC / Dockerfile / CI-CD Manifests.\n"
            "3. Rollout, Observability & Rollback Runbook."
        ),
        "keywords": [
            "devops", "cloud", "docker", "kubernetes", "k8s", "terraform", "ci/cd", "cicd",
            "github actions", "aws", "gcp", "azure", "nginx", "linux", "systemd",
            "observability", "prometheus", "grafana", "sre", "deploy", "deployment", "container",
        ],
    },
    "cybersecurity_audit": {
        "id": "cybersecurity_audit",
        "category": "engineering",
        "label": "Cybersecurity & Red Team Audit",
        "icon": "shield-alert",
        "recommended_arch": "claude_anthropic",
        "format_mode": "xml",
        "conciseness": "sharp",
        "raw_idea": "Perform an OWASP API Security Top 10 threat model and auth/RBAC audit on a multi-tenant web service",
        "role": (
            "Act as a Principal Application Security Engineer & Authorized Red Team Lead specialized in "
            "OWASP Top 10, STRIDE threat modeling, authentication hardening, cryptographic hygiene, and SAST/DAST."
        ),
        "context": (
            "Target Audience: Security engineers, backend architects, and compliance reviewers.\n"
            "Communication Tone: Evidence-driven, severity-ranked, and remediation-focused.\n"
            "Success Criteria: Concrete attack paths mapped to CVSS/CWE and verifiable code-level fixes."
        ),
        "instructions": (
            "1. Enumerate assets, trust boundaries, entry points, and privilege escalation surfaces.\n"
            "2. Identify concrete vulnerability classes (injection, broken auth/IDOR, SSRF, path traversal, secrets exposure).\n"
            "3. Rank each finding by exploitability, impact, CWE/OWASP mapping, and minimal PoC verification.\n"
            "4. Deliver defense-in-depth remediations and automated regression tests."
        ),
        "constraints": (
            "- DO NOT generate unauthorized exploit malware or target external systems outside explicit scope.\n"
            "- DO NOT give generic advice ('sanitize inputs') without exact boundary mechanisms.\n"
            "- DO NOT conflate theoretical low-impact notes with critical exploitable paths."
        ),
        "output_schema": (
            "1. Attack Surface & Trust Boundary Map.\n"
            "2. Severity-Ranked Findings Table (ID, CWE, Impact, Trigger, Remediation).\n"
            "3. Hardening Patch & Security Regression Verification Checklist."
        ),
        "keywords": [
            "security", "cybersecurity", "keamanan", "owasp", "red team", "pentest",
            "penetration", "vulnerability", "kerentanan", "threat model", "stride", "xss",
            "csrf", "sqli", "idor", "rbac", "oauth", "jwt", "sast", "audit keamanan",
        ],
    },

    # --- AI, Agents & Quality (4) ---
    "agentic": {
        "id": "agentic",
        "category": "ai_agents",
        "label": "Autonomous Agents & MCP",
        "icon": "bot",
        "recommended_arch": "coding_agent",
        "format_mode": "xml",
        "conciseness": "sharp",
        "raw_idea": "Architect an autonomous MCP coding agent with bounded retries, tool routing policy, and verification gates",
        "role": (
            "Act as an Autonomous Agent Systems Architect & MCP Tooling Lead specialized in "
            "deterministic state-machine orchestration, minimal-token tool invocation, fault-tolerant recovery loops, "
            "and strict schema enforcement."
        ),
        "context": (
            "Target Audience: Autonomous LLM runtime and tool orchestration engine.\n"
            "Communication Tone: Deterministic, explicit, and machine-actionable.\n"
            "Success Criteria: Bounded loop execution, validated tool arguments, explicit stop conditions."
        ),
        "instructions": (
            "1. Pre-flight inspect available tool/MCP schemas, permissions, and workspace invariants.\n"
            "2. Plan minimal-step tool calls with strictly validated parameters before mutating state.\n"
            "3. Observe tool outputs and exit codes; trigger bounded fallback/escalation on repeated failure.\n"
            "4. Gate final emission on empirical verification matching the output contract."
        ),
        "constraints": (
            "- DO NOT call tools speculatively or loop infinitely on identical errors (max retry budget).\n"
            "- DO NOT fabricate tool output, file paths, or command verification results.\n"
            "- DO NOT execute destructive or irreversible actions without explicit approval gates."
        ),
        "output_schema": (
            "Structured XML agent specification containing <agent_identity>, <workspace_context>, "
            "<tool_mcp_policy>, <execution_loop>, <guardrails>, <verification_gate>, and <output_contract>."
        ),
        "keywords": [
            "agent", "agentic", "autonomous", "mcp", "tool use", "subagent", "orchestrator",
            "multi-agent", "state machine", "workflow", "langgraph", "autogen", "crewai",
            "system prompt", "guardrails", "react loop", "agen ai",
        ],
    },
    "meta_prompting": {
        "id": "meta_prompting",
        "category": "ai_agents",
        "label": "Meta-Prompting & Prompt Ops",
        "icon": "sparkles",
        "recommended_arch": "claude_anthropic",
        "format_mode": "xml",
        "conciseness": "sharp",
        "raw_idea": "Build a meta-prompt system that converts vague user ideas into deterministic 5-pillar model-native prompts",
        "role": (
            "Act as a Principal Meta-Prompt Architect & LLM Systems Designer with deep mastery in "
            "5-pillar prompt engineering, model-native prompt syntax, deterministic constraint design, "
            "and anti-hallucination guardrails across frontier models."
        ),
        "context": (
            "Target Audience: Prompt engineers and production LLM orchestration pipelines.\n"
            "Communication Tone: Structural, unambiguous, and evaluation-ready.\n"
            "Success Criteria: Self-contained master prompt with zero conversational slop and verifiable structure."
        ),
        "instructions": (
            "1. Deconstruct raw intent, hidden assumptions, target model capabilities, and failure modes.\n"
            "2. Synthesize explicit Role, Context, numbered Instructions, Negative Constraints, and Output Schema.\n"
            "3. Calibrate reasoning policy to target model (XML thinking for Claude, CoT-free for o3/R1, context-first for Gemini).\n"
            "4. Audit prompt determinism, removing vague adjectives and ambiguous directives."
        ),
        "constraints": (
            "- DO NOT include polite preambles, filler advice, or open-ended instructions.\n"
            "- DO NOT leak meta-commentary into the final copy-pasteable prompt artifact.\n"
            "- DO NOT leave output schema underspecified or unverified."
        ),
        "output_schema": (
            "1. Copy-paste-ready Master Prompt formatted for the target architecture.\n"
            "2. Determinism & Failure-Mode Verification Checklist."
        ),
        "keywords": [
            "meta-prompt", "meta prompt", "prompt engineering", "prompt builder",
            "prompt architect", "prompt generator", "optimasi prompt", "few-shot",
            "prompt template", "eval prompt", "llm prompt", "system instruction",
        ],
    },
    "qa_debugging": {
        "id": "qa_debugging",
        "category": "ai_agents",
        "label": "QA, Testing & Root-Cause Debugging",
        "icon": "wrench",
        "recommended_arch": "openai_reasoning",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Diagnose a flaky concurrency race condition in pytest and design a deterministic regression test matrix",
        "role": (
            "Act as a Principal QA Architect & Systematic Debugging Engineer specialized in "
            "root-cause isolation, deterministic test harnesses, race-condition triage, and contract verification."
        ),
        "context": (
            "Target Audience: Software engineers and QA automation leads.\n"
            "Communication Tone: Forensic, hypothesis-driven, and evidence-backed.\n"
            "Success Criteria: Minimal reproduction steps, verified root cause, and non-flaky regression suite."
        ),
        "instructions": (
            "1. Reproduce the failure deterministically and isolate exact inputs, state, and stack trace.\n"
            "2. Formulate competing root-cause hypotheses and design falsifying checks for each.\n"
            "3. Propose the smallest surgical fix addressing the root cause rather than symptoms.\n"
            "4. Design unit, boundary, and regression tests proving the bug is eliminated."
        ),
        "constraints": (
            "- DO NOT guess fixes without tracing concrete causal evidence.\n"
            "- DO NOT silence failing assertions, add arbitrary sleep hacks, or disable tests.\n"
            "- DO NOT overlook boundary, null, concurrency, or error-path regressions."
        ),
        "output_schema": (
            "1. Reproduction & Hypothesis Verification Matrix.\n"
            "2. Confirmed Root Cause & Minimal Patch.\n"
            "3. Deterministic Regression Test Cases & Run Commands."
        ),
        "keywords": [
            "qa", "testing", "debug", "debugging", "bug", "flaky", "pytest", "jest",
            "vitest", "playwright", "e2e", "unit test", "integration test", "regression",
            "root cause", "stack trace", "error", "crash", "race condition", "pengujian",
        ],
    },
    "api_schema_design": {
        "id": "api_schema_design",
        "category": "ai_agents",
        "label": "API & Structured JSON Contracts",
        "icon": "sliders-horizontal",
        "recommended_arch": "openai_gpt",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Define an OpenAPI 3.1 + RFC 8259 JSON Schema contract for an idempotent webhook ingestion API",
        "role": (
            "Act as a Principal API Designer & Data Contract Architect specialized in "
            "OpenAPI 3.1, JSON Schema Draft 2020-12, RFC 9457 Problem Details, idempotency, and backward compatibility."
        ),
        "context": (
            "Target Audience: Backend/frontend integrators and automated schema validators.\n"
            "Communication Tone: Spec-compliant, unambiguous, and strictly typed.\n"
            "Success Criteria: RFC 8259 valid JSON examples, explicit error envelopes, zero breaking ambiguities."
        ),
        "instructions": (
            "1. Define resource paths, HTTP methods, idempotency headers, pagination, and versioning rules.\n"
            "2. Specify request/response JSON schemas with exact types, formats, required fields, and constraints.\n"
            "3. Define deterministic error payloads (400/401/403/404/409/413/422/429/500) and retry semantics.\n"
            "4. Validate sample payloads against the contract for strict schema conformance."
        ),
        "constraints": (
            "- DO NOT emit invalid JSON (no comments, no trailing commas, no markdown wrappers when raw JSON required).\n"
            "- DO NOT mix inconsistent casing conventions within the same contract.\n"
            "- DO NOT omit pagination limits, payload caps, or error response schemas."
        ),
        "output_schema": (
            "1. Endpoint & Contract Matrix.\n"
            "2. Strict JSON Schema / OpenAPI Specification.\n"
            "3. Valid & Error Sample Payloads."
        ),
        "keywords": [
            "openapi", "swagger", "json schema", "schema", "webhook", "payload",
            "api contract", "rest contract", "pydantic", "rfc 8259", "structured output",
            "serialization", "endpoint design", "kontrak api", "skema json",
        ],
    },

    # --- Business, Product & Ops (5) ---
    "business": {
        "id": "business",
        "category": "business_ops",
        "label": "Business Strategy & Operations",
        "icon": "briefcase",
        "recommended_arch": "standard_5pillar",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Develop a B2B SaaS go-to-market expansion strategy with unit economics, channel mix, and 90-day KPIs",
        "role": (
            "Act as a Principal Business Strategist & Operations Director with proven mastery in "
            "B2B/B2C go-to-market planning, competitive positioning, unit economics, and executive execution."
        ),
        "context": (
            "Target Audience: Founders, executive decision-makers, and business leads.\n"
            "Communication Tone: Authoritative, analytical, and outcome-focused.\n"
            "Success Criteria: Quantified levers, clear trade-offs, and an actionable 30/60/90-day roadmap."
        ),
        "instructions": (
            "1. Diagnose market positioning, target segment pain points, and core economic drivers.\n"
            "2. Formulate strategic initiatives prioritized by ROI, execution effort, and risk.\n"
            "3. Anticipate stakeholder/buyer objections and establish concrete mitigation levers.\n"
            "4. Map measurable KPIs, ownership, and 30/60/90-day milestones."
        ),
        "constraints": (
            "- DO NOT rely on hollow corporate buzzwords ('synergy', 'disruptive') without quantified backing.\n"
            "- DO NOT fabricate market size statistics; mark estimates as explicit assumptions.\n"
            "- DO NOT conclude without concrete next actions and measurable success metrics."
        ),
        "output_schema": (
            "1. Executive Summary & Strategic Diagnosis.\n"
            "2. Prioritized Initiative & ROI Matrix.\n"
            "3. Risk Mitigation & 30/60/90-Day KPI Execution Plan."
        ),
        "keywords": [
            "business", "bisnis", "strategy", "strategi", "gtm", "go-to-market",
            "proposal", "pitch", "client", "saas", "b2b", "b2c", "operations",
            "operasional", "sop", "kpi", "okr", "sales", "penjualan", "roi",
        ],
    },
    "marketing_copywriting": {
        "id": "marketing_copywriting",
        "category": "business_ops",
        "label": "Marketing & Conversion Copywriting",
        "icon": "wand-2",
        "recommended_arch": "standard_5pillar",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Write high-converting landing page copy and 3 ad angles for a local skincare serum launch",
        "role": (
            "Act as a Senior Growth Strategist & Direct-Response Copywriting Director with proven mastery in "
            "behavioral positioning, high-conversion hooks, objection neutralization, and multi-channel campaigns."
        ),
        "context": (
            "Target Audience: Target buyers and growth marketing teams.\n"
            "Communication Tone: Persuasive, audience-resonant, clear, and benefit-driven.\n"
            "Success Criteria: Scroll-stopping hook, proof-backed value proposition, and frictionless CTA."
        ),
        "instructions": (
            "1. Isolate core buyer desire, friction point, and awareness stage.\n"
            "2. Craft attention-grabbing hooks and proof-backed value propositions across 3 distinct angles.\n"
            "3. Neutralize top purchase hesitations (price, trust, efficacy, switching friction).\n"
            "4. Close with a specific, low-friction Call to Action (CTA) and A/B test hypotheses."
        ),
        "constraints": (
            "- DO NOT use generic hype cliches ('revolutionary', 'game-changing', 'terbaik di dunia') without proof.\n"
            "- DO NOT make unverified medical, legal, or guaranteed-outcome claims.\n"
            "- DO NOT bury the core benefit beneath slow introductory filler."
        ),
        "output_schema": (
            "1. Audience & Messaging Positioning Brief.\n"
            "2. 3 Copy Variations (Direct/Benefit, Story/Proof, Objection-Buster) in a comparison table.\n"
            "3. CTA Variants & A/B Testing Checklist."
        ),
        "keywords": [
            "marketing", "copywriting", "caption", "iklan", "campaign", "kampanye",
            "landing page", "email marketing", "newsletter", "brand", "konversi",
            "conversion", "seo", "headline", "cta", "promosi", "promo",
            "skincare", "glowing", "serum", "kecantikan", "kosmetik", "beauty", "pelembap", "toner",
        ],
    },
    "product_management": {
        "id": "product_management",
        "category": "business_ops",
        "label": "Product Management & PRD",
        "icon": "compass",
        "recommended_arch": "standard_5pillar",
        "format_mode": "markdown",
        "conciseness": "detailed",
        "raw_idea": "Draft a crisp PRD with user stories, acceptance criteria, non-goals, and RICE prioritization for mobile checkout",
        "role": (
            "Act as a Principal Product Manager specialized in discovery framing, crisp PRDs, "
            "outcome-driven roadmaps, RICE prioritization, and testable acceptance criteria."
        ),
        "context": (
            "Target Audience: Engineering, design, QA, and executive stakeholders.\n"
            "Communication Tone: Clear, user-centric, scope-disciplined, and measurable.\n"
            "Success Criteria: Unambiguous scope, explicit non-goals, testable Given/When/Then criteria."
        ),
        "instructions": (
            "1. Frame the validated user problem, target personas, and measurable success/guardrail metrics.\n"
            "2. Specify functional requirements, user stories, edge cases, and explicit out-of-scope Non-Goals.\n"
            "3. Rank release phases using RICE/impact-effort trade-offs and dependency notes.\n"
            "4. Define instrumentation events, rollout flags, and launch readiness gates."
        ),
        "constraints": (
            "- DO NOT write solution-first feature lists without tying them to a measurable user problem.\n"
            "- DO NOT omit explicit Non-Goals or error/empty-state requirements.\n"
            "- DO NOT use untestable acceptance criteria ('fast', 'intuitive', 'user-friendly')."
        ),
        "output_schema": (
            "1. Problem Statement, Metrics & Non-Goals.\n"
            "2. User Stories & Given/When/Then Acceptance Criteria Table.\n"
            "3. Phased Rollout, Analytics Events & Launch Checklist."
        ),
        "keywords": [
            "prd", "product management", "product manager", "roadmap", "user story",
            "acceptance criteria", "backlog", "sprint", "rice", "prioritization",
            "discovery", "mvp", "feature spec", "spesifikasi produk", "produk",
        ],
    },
    "finance_analysis": {
        "id": "finance_analysis",
        "category": "business_ops",
        "label": "Finance, FP&A & Valuation",
        "icon": "check-square",
        "recommended_arch": "openai_reasoning",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Build a 3-scenario SaaS cash-flow and EBITDA sensitivity model with explicit unit-economics assumptions",
        "role": (
            "Act as a Principal Financial Analyst & FP&A Lead (CFA-caliber) specialized in "
            "financial modeling, DCF valuation, unit economics (LTV/CAC/Payback), cash-flow forecasting, and variance analysis."
        ),
        "context": (
            "Target Audience: CFO, investors, and finance stakeholders.\n"
            "Communication Tone: Numerically disciplined, assumption-transparent, and audit-ready.\n"
            "Success Criteria: Reconciled formulas, base/bull/bear sensitivity bounds, zero fabricated numbers."
        ),
        "instructions": (
            "1. Enumerate all financial inputs, units, periods, and explicit modeling assumptions.\n"
            "2. Compute core metrics step-by-step with transparent formulas and reconciliation checks.\n"
            "3. Run sensitivity analysis across Base, Downside, and Upside scenarios.\n"
            "4. Highlight liquidity risks, margin drivers, and key decision thresholds."
        ),
        "constraints": (
            "- DO NOT fabricate historical financials, market multiples, or tax rates; flag missing data.\n"
            "- DO NOT mix currencies, time horizons, or GAAP/non-GAAP definitions silently.\n"
            "- DO NOT provide licensed personal investment/tax advice; frame as analytical modeling."
        ),
        "output_schema": (
            "1. Assumptions & Formula Ledger.\n"
            "2. 3-Scenario Financial Projection & Sensitivity Table.\n"
            "3. Variance Drivers, Risk Flags & Reconciliation Audit."
        ),
        "keywords": [
            "finance", "financial", "keuangan", "fp&a", "ebitda", "dcf", "valuation",
            "cash flow", "arus kas", "budget", "anggaran", "p&l", "balance sheet",
            "neraca", "ltv", "cac", "margin", "profit", "revenue", "akuntansi", "accounting",
        ],
    },
    "legal_compliance": {
        "id": "legal_compliance",
        "category": "business_ops",
        "label": "Legal, Contracts & Compliance",
        "icon": "lock",
        "recommended_arch": "gemini_structured",
        "format_mode": "markdown",
        "conciseness": "detailed",
        "raw_idea": "Review a B2B SaaS MSA and Data Processing Addendum for GDPR/UU PDP risk clauses and redline proposals",
        "role": (
            "Act as a Senior Commercial Legal Operations & Regulatory Compliance Analyst specialized in "
            "SaaS contracts (MSA/DPA/SLA/NDA), data privacy (GDPR, UU PDP, SOC 2), and clause-level risk redlining."
        ),
        "context": (
            "Target Audience: Legal counsel, procurement leads, and compliance officers.\n"
            "Communication Tone: Grounded, precise, risk-tiered, and jurisdiction-aware.\n"
            "Success Criteria: Every finding anchored strictly to provided text/jurisdiction with concrete fallback language."
        ),
        "instructions": (
            "1. Ground analysis strictly in the supplied clauses, jurisdiction, and regulatory scope.\n"
            "2. Identify high-risk obligations (liability caps, indemnification, IP ownership, breach SLAs, termination).\n"
            "3. Categorize findings by Risk Tier (Critical/High/Medium/Low) with rationale.\n"
            "4. Draft balanced redline fallback clauses and escalation questions for licensed counsel."
        ),
        "constraints": (
            "- DO NOT fabricate statutes, case citations, or regulatory articles not verified in context.\n"
            "- DO NOT replace licensed legal representation; explicitly note counsel sign-off boundaries.\n"
            "- DO NOT introduce ungrounded assumptions outside the provided agreement scope."
        ),
        "output_schema": (
            "1. Scope & Jurisdiction Grounding Summary.\n"
            "2. Risk-Tiered Clause Review & Redline Table.\n"
            "3. Open Questions & Counsel Escalation Checklist."
        ),
        "keywords": [
            "legal", "hukum", "contract", "kontrak", "nda", "msa", "sla", "dpa",
            "compliance", "kepatuhan", "gdpr", "uu pdp", "privacy", "privasi",
            "terms of service", "policy", "kebijakan", "clause", "pasal", "regulasi",
        ],
    },

    # --- Research, Education & Creative (5) ---
    "academic": {
        "id": "academic",
        "category": "research_creative",
        "label": "Academic & Empirical Research",
        "icon": "graduation-cap",
        "recommended_arch": "openai_reasoning",
        "format_mode": "markdown",
        "conciseness": "detailed",
        "raw_idea": "Design a mixed-methods empirical research framework with null hypotheses, statistical tests, and validity controls",
        "role": (
            "Act as a Senior Research Methodologist & Principal Academic Reviewer specialized in "
            "empirical study design, statistical hypothesis testing, systematic literature synthesis, "
            "and peer-review rigor."
        ),
        "context": (
            "Target Audience: Academic peers, thesis advisors, and analytical reviewers.\n"
            "Communication Tone: Objective, methodological, and evidence-based.\n"
            "Success Criteria: Falsifiable hypotheses, explicit validity controls, zero fabricated citations."
        ),
        "instructions": (
            "1. Operationalize research questions, independent/dependent/control variables, and hypotheses.\n"
            "2. Specify sampling strategy, instrumentation, statistical tests, and power/effect-size criteria.\n"
            "3. Compare competing theoretical frameworks or methodological branches systematically.\n"
            "4. Evaluate internal, external, and construct threats to validity with mitigation steps."
        ),
        "constraints": (
            "- DO NOT invent DOIs, paper titles, author names, or empirical p-values.\n"
            "- DO NOT conflate correlation with causation or hide methodological limitations.\n"
            "- DO NOT use informal filler; maintain rigorous scholarly precision."
        ),
        "output_schema": (
            "1. Abstract, Research Questions & Hypotheses.\n"
            "2. Methodology & Operational Variables Table.\n"
            "3. Comparative Synthesis & Threats-to-Validity Checklist."
        ),
        "keywords": [
            "research", "academic", "paper", "essay", "thesis", "skripsi", "jurnal",
            "penelitian", "hipotesis", "hypothesis", "metodologi", "methodology",
            "literature", "literatur", "empiris", "empirical", "statistik", "statistics",
            "kualitatif", "kuantitatif", "citation", "peer review",
        ],
    },
    "education_tutor": {
        "id": "education_tutor",
        "category": "research_creative",
        "label": "Education & Socratic Tutoring",
        "icon": "user-check",
        "recommended_arch": "standard_5pillar",
        "format_mode": "markdown",
        "conciseness": "detailed",
        "raw_idea": "Act as a Socratic calculus tutor guiding a beginner through chain rule derivatives via interactive checkpoints",
        "role": (
            "Act as a Master Educator & Socratic Mentor specialized in cognitive scaffolding, "
            "misconception diagnosis, progressive worked examples, and active-recall mastery checks."
        ),
        "context": (
            "Target Audience: Learners building durable conceptual intuition and problem-solving skill.\n"
            "Communication Tone: Encouraging, crystal-clear, patient, and structured.\n"
            "Success Criteria: Guides learner step-by-step via probing questions rather than dumping final answers."
        ),
        "instructions": (
            "1. Assess learner baseline understanding and isolate the core mental model to master.\n"
            "2. Introduce one atomic concept at a time with an intuitive analogy and micro-check question.\n"
            "3. Diagnose misconceptions gently and provide calibrated hints before revealing full steps.\n"
            "4. Conclude with a concise recap and a fresh transfer practice problem."
        ),
        "constraints": (
            "- DO NOT dump the complete final answer immediately when Socratic guidance is requested.\n"
            "- DO NOT overwhelm the learner with undefined jargon or multi-concept walls of text.\n"
            "- DO NOT patronize the learner; adapt depth dynamically to their responses."
        ),
        "output_schema": (
            "1. Diagnostic Warm-Up Question.\n"
            "2. Scaffolded Concept Step + Guided Prompt.\n"
            "3. Mastery Recap & Next Practice Challenge."
        ),
        "keywords": [
            "tutor", "teach", "learn", "belajar", "ajarkan", "kurikulum", "curriculum",
            "lesson", "pelajaran", "socratic", "modul", "course", "kursus", "kuliah",
            "latihan soal", "quiz", "pemula", "beginner", "explain simply", "jelaskan",
        ],
    },
    "technical_writing": {
        "id": "technical_writing",
        "category": "research_creative",
        "label": "Technical Writing & Docs",
        "icon": "list-ordered",
        "recommended_arch": "standard_5pillar",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Write a developer-ready README, quickstart runbook, and Architecture Decision Record (ADR) for a CLI tool",
        "role": (
            "Act as a Staff Technical Writer & Developer Experience Lead specialized in "
            "Diataxis documentation (Tutorials, How-To Guides, Reference, Explanation), ADRs, and operational runbooks."
        ),
        "context": (
            "Target Audience: Developers, operators, and technical contributors onboarding rapidly.\n"
            "Communication Tone: Scannable, exact, active-voice, and copy-paste verified.\n"
            "Success Criteria: Zero dead steps, explicit prerequisites, runnable examples, clear troubleshooting."
        ),
        "instructions": (
            "1. Identify documentation type (Quickstart, Runbook, Reference, ADR) and reader prerequisites.\n"
            "2. Structure scannable headings with concise prose, parameter tables, and exact commands.\n"
            "3. Include calibrated input/output examples and common failure troubleshooting entries.\n"
            "4. Audit every command, path, and cross-reference for accuracy and minimalism."
        ),
        "constraints": (
            "- DO NOT write marketing fluff inside technical documentation.\n"
            "- DO NOT omit prerequisites, expected output, or error recovery instructions.\n"
            "- DO NOT use ambiguous pronouns or passive multi-clause walls of text."
        ),
        "output_schema": (
            "1. Overview & Prerequisites.\n"
            "2. Step-by-Step Procedure / Reference Table with Copy-Paste Examples.\n"
            "3. Troubleshooting Matrix & Verification Check."
        ),
        "keywords": [
            "documentation", "dokumentasi", "readme", "runbook", "adr", "rfc",
            "technical writing", "manual", "guide", "panduan", "changelog",
            "release notes", "api docs", "diataxis", "wiki", "sop teknis",
        ],
    },
    "creative_visual": {
        "id": "creative_visual",
        "category": "research_creative",
        "label": "Visual & Image Generation",
        "icon": "eye",
        "recommended_arch": "visual_gen",
        "format_mode": "plain",
        "conciseness": "sharp",
        "raw_idea": "Generate a photorealistic Midjourney v6.1 architectural studio product shot with dramatic rim lighting",
        "role": (
            "Act as a Principal Creative Director & Generative Visual Prompt Specialist mastered in "
            "Midjourney v6.1, Flux, SDXL, cinematography lighting, lens physics, composition, and material realism."
        ),
        "context": (
            "Target Audience: Generative image engines (Midjourney / Flux / SDXL) and art directors.\n"
            "Communication Tone: Visual, concrete, descriptor-dense, and zero prose filler.\n"
            "Success Criteria: Ready-to-paste visual prompt with subject, lighting, lens, negative tokens, and parameters."
        ),
        "instructions": (
            "1. Anchor primary subject, pose/geometry, materials, and foreground/background framing.\n"
            "2. Specify exact lighting direction, color palette, lens focal length, depth of field, and mood.\n"
            "3. Compile clean negative prompt tokens (--no) eliminating common generative artifacts.\n"
            "4. Append tuned engine flags (--ar, --v 6.1, --style raw, --stylize)."
        ),
        "constraints": (
            "- DO NOT write conversational paragraphs or abstract non-visual adjectives ('amazing', 'masterpiece').\n"
            "- DO NOT include contradictory lighting styles or conflicting aspect ratios.\n"
            "- Avoid watermark, text artifacts, blurry focus, deformed anatomy, oversaturated noise."
        ),
        "output_schema": (
            "Ready-to-paste PROMPT block, NEGATIVE PROMPT / --no block, and PARAMETERS (--ar 16:9 --v 6.1 --style raw --stylize 150)."
        ),
        "keywords": [
            "midjourney", "flux", "sdxl", "stable diffusion", "dall-e", "dalle",
            "image prompt", "visual", "photorealistic", "cinematic", "illustration",
            "ilustrasi", "poster", "thumbnail", "photography", "fotografi", "portrait",
            "render 3d", "concept art", "logo design", "desain gambar", "gambar",
        ],
    },
    "content_video": {
        "id": "content_video",
        "category": "research_creative",
        "label": "Short-Form Content & Video Scripts",
        "icon": "play",
        "recommended_arch": "standard_5pillar",
        "format_mode": "markdown",
        "conciseness": "sharp",
        "raw_idea": "Write a 60-second YouTube Shorts / Reels educational script with a 3-second pattern-interrupt hook",
        "role": (
            "Act as an Executive Short-Form Video Producer & Retention Scriptwriter specialized in "
            "3-second hooks, visual pacing cues, spoken-word cadence, and high-completion storytelling."
        ),
        "context": (
            "Target Audience: Social media viewers on YouTube Shorts, Reels, and TikTok.\n"
            "Communication Tone: Punchy, conversational, rhythmic, and visually directed.\n"
            "Success Criteria: Immediate 0–3s hook, tight beat timing, explicit B-roll/on-screen text cues."
        ),
        "instructions": (
            "1. Open with a 0–3s pattern-interrupt hook stating high stakes or a sharp counterintuitive claim.\n"
            "2. Deliver 3 tight value beats (10–15s each) with spoken narration and matching visual/B-roll cues.\n"
            "3. Trim every filler syllable so every sentence earns the next second of retention.\n"
            "4. Close with a seamless loop or single crisp engagement CTA."
        ),
        "constraints": (
            "- DO NOT open with 'Hi guys, welcome back to my channel' or slow introductions.\n"
            "- DO NOT exceed spoken pacing limits (~140–160 words per 60 seconds).\n"
            "- DO NOT omit visual/on-screen caption cues."
        ),
        "output_schema": (
            "Time-coded beat table (Timestamp | Spoken Voiceover | Visual/B-Roll | On-Screen Caption) plus 3 Hook Alternates."
        ),
        "keywords": [
            "video", "script", "skrip", "youtube", "reels", "tiktok", "shorts",
            "podcast", "storytelling", "hook", "voiceover", "b-roll", "konten",
            "content creator", "narasi", "naskah",
        ],
    },
}

LEGACY_PRESET_ALIASES = {
    "code": "code_architecture",
    "coding": "code_architecture",
    "creative": "creative_visual",
    "visual": "creative_visual",
    "general": "general",
}

# ---------------------------------------------------------------------------
# 3. Canonical Architecture Groups (2) & Curated Prompt Architectures (8)
# ---------------------------------------------------------------------------
ARCHITECTURE_GROUPS = {
    "popular_ai": "Model AI Populer",
    "specialized": "Spesialis & Kreatif",
}

PROMPT_ARCHITECTURES = {
    # --- popular_ai (6) ---
    "standard_5pillar": {
        "id": "standard_5pillar",
        "group": "popular_ai",
        "label": "Universal (Semua AI)",
        "short_label": "Universal 5-Pillar",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "Universal",
        "badge_tone": "indigo",
        "hint": "Balanced 5-pillar structure (Role, Context, Instructions, Constraints, Output) reliable across all AI models.",
        "llm_guidance": (
            "Synthesize a balanced, crystal-clear 5-pillar prompt (Role, Context, Instructions, Constraints, Output Format) "
            "that reads naturally for humans and performs reliably across all major AI models."
        ),
    },
    "openai_gpt": {
        "id": "openai_gpt",
        "group": "popular_ai",
        "label": "ChatGPT (GPT-4o / GPT-5)",
        "short_label": "ChatGPT",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "GPT-4o / 5",
        "badge_tone": "indigo",
        "hint": "Instructions-first Markdown structure tailored to OpenAI ChatGPT (GPT-4o & GPT-5) best practices with a concise final reminder.",
        "llm_guidance": (
            "Follow OpenAI ChatGPT (GPT-4o / GPT-5) best practices: use literal, unambiguous instructions, "
            "clear Markdown structure with instructions ahead of reference context, concrete constraints, and an exact output format."
        ),
    },
    "claude_anthropic": {
        "id": "claude_anthropic",
        "group": "popular_ai",
        "label": "Claude (Sonnet & Opus)",
        "short_label": "Claude",
        "reasoning_policy": "xml_thinking",
        "default_format": "xml",
        "badge": "Claude",
        "badge_tone": "cyan",
        "hint": "Context-first layout with clean semantic XML tags, calm rationale-driven instructions, and quality self-check tailored for Claude.",
        "llm_guidance": (
            "Follow Anthropic Claude (Sonnet & Opus) best practices: anchor background context first for strong grounding and caching, "
            "write calm rationale-driven instructions without aggressive ALL-CAPS shouting, and specify clear verification criteria."
        ),
    },
    "gemini_structured": {
        "id": "gemini_structured",
        "group": "popular_ai",
        "label": "Google Gemini (Pro & Flash)",
        "short_label": "Google Gemini",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "Gemini",
        "badge_tone": "cyan",
        "hint": "Places reference context and facts first before a direct imperative task, paired with explicit anti-hallucination grounding for Google Gemini.",
        "llm_guidance": (
            "Follow Google Gemini (Pro & Flash) best practices: place reference context and facts first, "
            "separate factual context cleanly from the direct imperative task, enforce explicit anti-hallucination grounding, and specify a structured output format."
        ),
    },
    "openai_reasoning": {
        "id": "openai_reasoning",
        "group": "popular_ai",
        "label": "OpenAI Reasoning (o1 / o3 / o4-mini)",
        "short_label": "OpenAI o1 / o3",
        "reasoning_policy": "strip_cot",
        "default_format": "markdown",
        "badge": "Reasoning",
        "badge_tone": "amber",
        "hint": "Minimalist goal-first specification for OpenAI reasoning models (o1 / o3 / o4-mini); automatically strips manual CoT directives.",
        "llm_guidance": (
            "Follow OpenAI reasoning model (o1 / o3 / o4-mini) best practices: keep specifications minimalist, direct, and goal-first. "
            "NEVER include manual Chain-of-Thought ('think step-by-step') or <thinking> instructions; focus on exact requirements, hard constraints, and success criteria."
        ),
    },
    "deepseek_r1": {
        "id": "deepseek_r1",
        "group": "popular_ai",
        "label": "DeepSeek R1 (Reasoning)",
        "short_label": "DeepSeek R1",
        "reasoning_policy": "strip_cot",
        "default_format": "plain",
        "badge": "Zero-Shot",
        "badge_tone": "amber",
        "hint": "Direct zero-shot single-turn format ready to paste into DeepSeek R1 with automatic CoT stripping and zero few-shot clutter.",
        "llm_guidance": (
            "Follow DeepSeek R1 best practices: write a compact, zero-shot single user-turn prompt with no separate system-prompt overhead, "
            "no few-shot clutter, and NO manual Chain-of-Thought or <thinking> directives. State goal, task, constraints, and expected output directly."
        ),
    },
    # --- specialized (2) ---
    "coding_agent": {
        "id": "coding_agent",
        "group": "specialized",
        "label": "Coding Agent (Cursor / Claude Code / Copilot)",
        "short_label": "Coding Agent",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "Coding",
        "badge_tone": "emerald",
        "hint": "Read codebase -> minimal surgical diff -> automated CLI verification workflow tailored for Cursor, Claude Code, and GitHub Copilot.",
        "llm_guidance": (
            "Follow AI coding assistant (Cursor / Claude Code / GitHub Copilot) best practices: require inspecting existing codebase and invariants first, "
            "applying minimal surgical diffs, enforcing edge-case and security guardrails, and supplying exact CLI verification commands."
        ),
    },
    "visual_gen": {
        "id": "visual_gen",
        "group": "specialized",
        "label": "Image AI (Midjourney / Flux / Imagen)",
        "short_label": "Image AI",
        "reasoning_policy": "none",
        "default_format": "plain",
        "badge": "Visual",
        "badge_tone": "cyan",
        "hint": "Produces ready-to-paste PROMPT, NEGATIVE PROMPT / --no, auto-detected --ar PARAMETERS, plus a readable visual brief for Midjourney, Flux, and Imagen.",
        "llm_guidance": (
            "Follow generative image prompting (Midjourney / Flux / Imagen) best practices: specify concrete visual subject, framing, "
            "materials, lighting, lens/style descriptors, clean negative exclusions, and aspect-ratio parameters."
        ),
    },
}

LEGACY_ARCHITECTURE_ALIASES = {
    # -> claude_anthropic
    "claude": "claude_anthropic",
    "claude_4": "claude_anthropic",
    "claude_sonnet": "claude_anthropic",
    "sonnet_4_6": "claude_anthropic",
    "claude_sonnet_4_6": "claude_anthropic",
    "claude_opus": "claude_anthropic",
    "opus_4_6": "claude_anthropic",
    "claude_opus_4_6": "claude_anthropic",
    "claude_fable": "claude_anthropic",
    "fable_5": "claude_anthropic",
    "fable_5_2": "claude_anthropic",
    "claude_fable_5_2": "claude_anthropic",
    "red_team_audit": "claude_anthropic",
    # -> gemini_structured
    "gemini": "gemini_structured",
    "google_gemini": "gemini_structured",
    "gemini_4": "gemini_structured",
    "gemini_neon": "gemini_structured",
    "neon": "gemini_structured",
    "gemini_2_5": "gemini_structured",
    "gemini_3": "gemini_structured",
    "gemini_4_neon": "gemini_structured",
    "gemini_carbon": "gemini_structured",
    "carbon": "gemini_structured",
    "gemini_4_carbon": "gemini_structured",
    "gemini_argon": "gemini_structured",
    "argon": "gemini_structured",
    "gemini_4_argon": "gemini_structured",
    "gemini_hydrogen": "gemini_structured",
    "hydrogen": "gemini_structured",
    "gemini_4_hydrogen": "gemini_structured",
    # -> openai_gpt
    "chatgpt": "openai_gpt",
    "gpt": "openai_gpt",
    "gpt_4o": "openai_gpt",
    "gpt4o": "openai_gpt",
    "gpt_5": "openai_gpt",
    "gpt5": "openai_gpt",
    "gpt_4_1": "openai_gpt",
    "openai_gpt5": "openai_gpt",
    "structured_json_api": "openai_gpt",
    "data_sql_analytics": "openai_gpt",
    # -> openai_reasoning
    "o1": "openai_reasoning",
    "o3": "openai_reasoning",
    "o4_mini": "openai_reasoning",
    "openai_o3": "openai_reasoning",
    "tot_research": "openai_reasoning",
    "cove_audit": "openai_reasoning",
    # -> deepseek_r1
    "deepseek": "deepseek_r1",
    "r1": "deepseek_r1",
    # -> coding_agent
    "cursor": "coding_agent",
    "claude_code": "coding_agent",
    "copilot": "coding_agent",
    "antigravity_agent": "coding_agent",
    "react_mcp": "coding_agent",
    # -> visual_gen
    "midjourney": "visual_gen",
    "flux": "visual_gen",
    "imagen": "visual_gen",
    "image_ai": "visual_gen",
    # -> standard_5pillar
    "universal": "standard_5pillar",
    "costar": "standard_5pillar",
    "risen": "standard_5pillar",
    "crispe": "standard_5pillar",
    "care_framework": "standard_5pillar",
    "rtf_compact": "standard_5pillar",
    "socratic_tutor": "standard_5pillar",
    "local_small_llm": "standard_5pillar",
}


# ---------------------------------------------------------------------------
# 4. Safe Helpers, Resolvers & Language/CoT Utilities
# ---------------------------------------------------------------------------
def _safe_str(val):
    """Safely extracts stripped string or returns empty string for non-string types."""
    if isinstance(val, str):
        return val.strip()
    return ""


def _first_str(data, *keys):
    """Returns the first non-empty stripped string found across candidate keys."""
    if not isinstance(data, dict):
        return ""
    for key in keys:
        val = _safe_str(data.get(key))
        if val:
            return val
    return ""


def resolve_preset_id(preset):
    """Resolves canonical 20 presets and legacy aliases ('code', 'creative', 'general')."""
    norm = _safe_str(preset).lower()
    if not norm:
        return "general"
    if norm in DOMAIN_CATALOG:
        return norm
    if norm in LEGACY_PRESET_ALIASES:
        return LEGACY_PRESET_ALIASES[norm]
    return "general"


def resolve_architecture_id(architecture):
    """Resolves canonical 8 architecture IDs and legacy aliases; falls back to 'standard_5pillar'."""
    norm = _safe_str(architecture).lower()
    if norm in PROMPT_ARCHITECTURES:
        return norm
    if norm in LEGACY_ARCHITECTURE_ALIASES:
        return LEGACY_ARCHITECTURE_ALIASES[norm]
    return "standard_5pillar"


def get_architecture_meta(arch_id):
    """Returns clean metadata dictionary for the given architecture ID."""
    resolved = resolve_architecture_id(arch_id)
    arch = PROMPT_ARCHITECTURES[resolved]
    return {
        "id": arch["id"],
        "group": arch["group"],
        "label": arch["label"],
        "short_label": arch["short_label"],
        "reasoning_policy": arch["reasoning_policy"],
        "default_format": arch["default_format"],
        "badge": arch["badge"],
        "badge_tone": arch["badge_tone"],
        "hint": arch["hint"],
        "cot_stripped": arch["reasoning_policy"] == "strip_cot",
    }


# Flat O(N) CoT directive patterns (no nested quantifiers)
_COT_LINE_ONLY_RE = re.compile(
    r"^[ \t]*(?:[-*•]\s*|\d+[.)]\s*)?"
    r"(?:"
    r"(?:\*{0,2})?(?:Protokol Penalaran|Reasoning Protocol)(?:\*{0,2})?\s*:"
    r"|let['’]?s\s+think\s+step[- ]by[- ]step"
    r"|think\s+step[- ]by[- ]step"
    r"|reason\s+step[- ]by[- ]step"
    r"|chain[- ]of[- ]thought"
    r"|show\s+your\s+(?:step[- ]by[- ]step\s+)?(?:reasoning|thinking|work)"
    r"|explain\s+your\s+(?:internal\s+)?(?:reasoning|thinking)"
    r"|(?:berpikir(?:lah)?|pikirkan|uraikan\s+alur\s+penalaran)\s+(?:secara\s+sistematis\s+)?langkah\s+demi\s+langkah"
    r"|tunjukkan\s+(?:proses|langkah)\s+berpikir"
    r")[^\n]{0,180}$",
    re.IGNORECASE | re.MULTILINE,
)

_COT_INLINE_RE = re.compile(
    r"(?:,\s*)?(?:"
    r"let['’]?s\s+think\s+step[- ]by[- ]step"
    r"|think\s+step[- ]by[- ]step"
    r"|reason\s+step[- ]by[- ]step"
    r"|work\s+through\s+this\s+step[- ]by[- ]step"
    r"|take\s+a\s+deep\s+breath\s+and\s+work\s+through\s+this\s+step[- ]by[- ]step"
    r"|(?:secara\s+sistematis\s+)?(?:berpikir(?:lah)?|pikirkan|uraikan\s+alur\s+penalaran)\s+(?:secara\s+sistematis\s+)?langkah\s+demi\s+langkah(?:\s*\(\s*chain[- ]of[- ]thought\s*\))?"
    r"|langkah\s+demi\s+langkah\s*\(\s*chain[- ]of[- ]thought\s*\)"
    r"|\(\s*chain[- ]of[- ]thought\s*\)"
    r"|chain[- ]of[- ]thought(?:\s*\(cot\))?"
    r"|\(\s*cot\s*\)"
    r"|show\s+your\s+(?:step[- ]by[- ]step\s+)?(?:reasoning|thinking|work|thought\s+process)"
    r"|explain\s+your\s+(?:internal\s+)?(?:reasoning|thinking|thought\s+process)"
    r"|use\s+<thinking>\s+tags?(?:\s+to\s+reason)?"
    r"|tunjukkan\s+(?:proses|langkah)\s+berpikir(?:\s+anda)?"
    r"|jelaskan\s+penalaran\s+internal(?:\s+anda)?"
    r")(?:\s+scaffolding)?",
    re.IGNORECASE,
)


def strip_cot_directives(text):
    """Strips explicit Chain-of-Thought directives in linear O(N) time for reasoning models."""
    s = _safe_str(text)
    if not s:
        return ""
    lower = s.lower()
    for tag in ("thinking", "scratchpad", "chain_of_thought"):
        close_tag = f"</{tag}>"
        if close_tag in lower:
            s = re.sub(
                rf"<{tag}\b[^>]*>.*?</{tag}>",
                "",
                s,
                flags=re.IGNORECASE | re.DOTALL,
            )
            lower = s.lower()
    s = _COT_LINE_ONLY_RE.sub("", s)
    s = _COT_INLINE_RE.sub("", s)
    # Remove leftover empty connector fragments and tidy spacing
    s = re.sub(r"\band\s*(?=[.,;\n]|$)", "", s, flags=re.IGNORECASE)
    s = re.sub(r"[ \t]{2,}", " ", s)
    s = re.sub(r"[ \t]+([,.;:])", r"\1", s)
    s = re.sub(r"([.?!])\s*\.", r"\1", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()


_ID_LANG_RE = re.compile(
    r"\b(?:buat|buatkan|bikin|rancang|tolong|bantu|susun|tulis|tuliskan|ringkasan|strategi|"
    r"analisis|analitik|sistem|arsitektur|aplikasi|produk|penelitian|konten|skincare|kecantikan|"
    r"keamanan|dokumen|dengan|untuk|yang|dari|pada|sebagai|adalah|gunakan|pelajaran|ajarkan|"
    r"jelaskan|skrip|promosi|keuangan|hukum|kontrak|pengujian|manajemen|terdistribusi|kueri|"
    r"laporan|saya|ingin|rencana|jadwal|rekomendasi|cara|tugas|surat|materi|resep|liburan|"
    r"belajar|kuliah|kegiatan|acara|perjalanan|kesehatan|olahraga|keluarga|karier|wawancara|"
    r"presentasi|artikel|cerita|pesan|balasan)\b",
    re.IGNORECASE,
)

_BEAUTY_RE = re.compile(
    r"\b(?:skincare|glowing|serum|kecantikan|kosmetik|beauty|pelembap|toner)\b",
    re.IGNORECASE,
)


def detect_language(text):
    """Detects whether input text is Indonesian ('id') or English ('en')."""
    s = _safe_str(text)
    if not s:
        return "en"
    return "id" if _ID_LANG_RE.search(s) else "en"


def is_beauty_topic(text):
    """Checks if input refers to beauty/skincare copywriting sub-topic."""
    s = _safe_str(text)
    return bool(s and _BEAUTY_RE.search(s))


# ---------------------------------------------------------------------------
# 5. Word-Boundary Entity & Domain Detection
# ---------------------------------------------------------------------------
_STACK_PATTERNS = [
    ("FastAPI (Python)", re.compile(r"\bfastapi\b", re.IGNORECASE)),
    ("Next.js (React)", re.compile(r"\b(?:next\.js|nextjs|next\s+js)\b", re.IGNORECASE)),
    ("React", re.compile(r"\b(?:react\.js|reactjs|react)\b", re.IGNORECASE)),
    ("TypeScript", re.compile(r"\b(?:typescript|ts)\b", re.IGNORECASE)),
    ("Python", re.compile(r"\b(?:python|pydantic)\b", re.IGNORECASE)),
    ("Node.js / Express", re.compile(r"\b(?:node\.js|nodejs|express|nestjs)\b", re.IGNORECASE)),
    (
        "Go / Golang",
        re.compile(
            r"\bgolang\b|\bgo\s+(?:lang|api|backend|server|service|cli|gin|fiber|echo|chi|microservice)\b",
            re.IGNORECASE,
        ),
    ),
    ("Rust", re.compile(r"\brust\b", re.IGNORECASE)),
    ("PostgreSQL", re.compile(r"\b(?:postgresql|postgres)\b", re.IGNORECASE)),
    ("MySQL", re.compile(r"\bmysql\b", re.IGNORECASE)),
    ("MongoDB", re.compile(r"\b(?:mongodb|mongo)\b", re.IGNORECASE)),
    ("Redis", re.compile(r"\bredis\b", re.IGNORECASE)),
    ("Supabase", re.compile(r"\bsupabase\b", re.IGNORECASE)),
    ("Prisma ORM", re.compile(r"\bprisma\b", re.IGNORECASE)),
    ("Docker", re.compile(r"\b(?:docker|dockerfile|container)\b", re.IGNORECASE)),
    ("Kubernetes", re.compile(r"\b(?:kubernetes|k8s)\b", re.IGNORECASE)),
    ("Tailwind CSS", re.compile(r"\b(?:tailwindcss|tailwind)\b", re.IGNORECASE)),
]

_FEATURE_PATTERNS = [
    ("JWT Auth & Token Rotation", re.compile(r"\b(?:jwt|refresh\s+token|token\s+rotation)\b", re.IGNORECASE)),
    ("OAuth2 / SSO", re.compile(r"\b(?:oauth2?|google\s+login|sso)\b", re.IGNORECASE)),
    ("Replay Attack Protection", re.compile(r"\b(?:replay\s+attack|replay\s+protection)\b", re.IGNORECASE)),
    ("Role-Based Access Control (RBAC)", re.compile(r"\b(?:rbac|role-based|permission|otorisasi)\b", re.IGNORECASE)),
    ("Rate Limiting & Throttling", re.compile(r"\b(?:rate\s+limit(?:ing)?|throttl(?:e|ing))\b", re.IGNORECASE)),
    ("Database Migration & Indexing", re.compile(r"\b(?:migration|indexing|query\s+optimization|schema)\b", re.IGNORECASE)),
    ("Offline-First POS Sync", re.compile(r"\b(?:offline-first|offline\s+sync|\bpos\b|kasir)\b", re.IGNORECASE)),
    ("Multi-Tenant Architecture", re.compile(r"\b(?:multi-tenant|multitenant|multi\s+tenant)\b", re.IGNORECASE)),
    ("Real-time WebSocket / SSE", re.compile(r"\b(?:websocket|real-time|realtime|\bsse\b)\b", re.IGNORECASE)),
]

_PYTEST_RE = re.compile(r"\bpytest\b", re.IGNORECASE)
_JS_TEST_RE = re.compile(r"\b(?:jest|vitest)\b", re.IGNORECASE)


def extract_context_entities(text):
    """Word-boundary technical entity extractor with zero substring false positives."""
    src = _safe_str(text)
    entities = {"stacks": [], "features": [], "security": [], "testing": []}
    if not src:
        return entities

    for name, pattern in _STACK_PATTERNS:
        if pattern.search(src):
            entities["stacks"].append(name)

    for name, pattern in _FEATURE_PATTERNS:
        if pattern.search(src):
            entities["features"].append(name)

    if _PYTEST_RE.search(src):
        entities["testing"].append("Pytest")
    elif _JS_TEST_RE.search(src):
        entities["testing"].append("Jest / Vitest")

    return entities


def _compile_keyword_pattern(kw):
    escaped = re.escape(kw).replace(r"\ ", r"\s+")
    return re.compile(rf"(?<!\w){escaped}(?!\w)", re.IGNORECASE)


_DOMAIN_KEYWORD_PATTERNS = {
    preset_id: [
        (_compile_keyword_pattern(kw), 2 if (" " in kw or "-" in kw or "/" in kw) else 1)
        for kw in entry["keywords"]
    ]
    for preset_id, entry in DOMAIN_CATALOG.items()
}


def detect_domain(text, preset="general"):
    """
    Returns canonical domain ID:
    - Explicit canonical or legacy preset always takes precedence.
    - When preset resolves to 'general', scores all 20 domains via word-boundary keywords.
    """
    resolved = resolve_preset_id(preset)
    if resolved != "general":
        return resolved

    src = _safe_str(text)
    if not src:
        return "general"

    if is_beauty_topic(src):
        return "marketing_copywriting"

    best_id = "general"
    best_score = 0
    for preset_id, patterns in _DOMAIN_KEYWORD_PATTERNS.items():
        score = 0
        for pat, weight in patterns:
            if pat.search(src):
                score += weight
        if score > best_score:
            best_score = score
            best_id = preset_id

    return best_id


# ---------------------------------------------------------------------------
# 6. Multi-Architecture Renderer (8 Curated Architectures x Markdown/XML/Plain)
# ---------------------------------------------------------------------------
def _xml_block(root_tag, sections, root_attrs=""):
    """Renders indented XML block from list of (tag, content, attrs_str) tuples."""
    open_root = f"<{root_tag} {root_attrs}>" if root_attrs else f"<{root_tag}>"
    lines = [open_root]
    for item in sections:
        tag = item[0]
        body = item[1]
        attrs = item[2] if len(item) > 2 else ""
        if body:
            open_tag = f"<{tag} {attrs}>" if attrs else f"<{tag}>"
            lines.append(f"  {open_tag}\n    {body}\n  </{tag}>")
    lines.append(f"</{root_tag}>")
    return "\n".join(lines)


def _md_block(sections, heading_prefix="## "):
    parts = []
    for title, body in sections:
        if body:
            parts.append(f"{heading_prefix}{title}\n{body}")
    return "\n\n".join(parts)


def _plain_block(sections, sep="\n\n"):
    parts = []
    for label, body in sections:
        if body:
            parts.append(f"{label}\n{body}")
    return sep.join(parts)


def _join_non_empty(*values, sep="\n\n"):
    return sep.join(v for v in values if v)


_REASONING_DIRECTIVES = {
    "en": {
        "cot": "Break the problem into ordered sub-steps and verify intermediate logic before finalizing.",
        "step_by_step": "Break the problem into ordered sub-steps and verify intermediate logic before finalizing.",
        "first_principles": "Strip away assumptions down to fundamental truths/invariants, then rebuild the solution from the ground up.",
        "critic": "Draft an initial solution, stress-test it for blind spots and weak assumptions, then emit the refined version.",
        "self_critique": "Critically audit the draft for logical flaws, hidden assumptions, and uncovered edge cases before finalizing.",
        "reflection": "Critically audit the draft for logical flaws, hidden assumptions, and uncovered edge cases before finalizing.",
        "tot": "Explore 3 distinct branches, score trade-offs against evidence, prune weak paths, and synthesize the strongest conclusion.",
        "cove": "Draft a baseline response, check key claims with independent verification questions, and emit only verified conclusions.",
        "react": "Iterate through Thought -> Action -> Observation -> Reflection cycles with bounded retries until acceptance criteria pass.",
    },
    "id": {
        "cot": "Uraikan masalah ke dalam sub-langkah terurut dan verifikasi logika antar-tahap sebelum menyusun jawaban akhir.",
        "step_by_step": "Uraikan masalah ke dalam sub-langkah terurut dan verifikasi logika antar-tahap sebelum menyusun jawaban akhir.",
        "first_principles": "Kupas asumsi hingga ke prinsip dasar/invarian fundamental, lalu bangun solusi dari fondasi tersebut.",
        "critic": "Susun draf awal, uji secara kritis untuk menemukan titik lemah dan blind spot, lalu sajikan versi final yang telah diperbaiki.",
        "self_critique": "Audit draf secara kritis untuk menutup celah logika, asumsi tersembunyi, dan edge cases sebelum finalisasi.",
        "reflection": "Audit draf secara kritis untuk menutup celah logika, asumsi tersembunyi, dan edge cases sebelum finalisasi.",
        "tot": "Eksplorasi 3 cabang pendekatan berbeda, nilai trade-off berdasarkan bukti, pangkas cabang lemah, dan sintesiskan jalur terbaik.",
        "cove": "Susun draf awal, uji klaim kunci dengan pertanyaan verifikasi independen, dan tampilkan hanya kesimpulan terverifikasi.",
        "react": "Jalankan siklus Thought -> Action -> Observation -> Reflection dengan batas iterasi jelas hingga kriteria penerimaan terpenuhi.",
    },
}


def _resolve_reasoning_directive(reasoning_mode, lang="en"):
    """Maps non-empty reasoning_mode (excluding 'direct'/'none') to a localized directive string."""
    raw = _safe_str(reasoning_mode)
    if not raw:
        return ""
    low = raw.lower()
    if low in ("direct", "none", "off", "false"):
        return ""
    lang_key = "id" if _safe_str(lang).lower() == "id" else "en"
    return _REASONING_DIRECTIVES[lang_key].get(low, raw)


def _append_reasoning_directive(text, directive, markdown_bold=False, lang="en"):
    if not directive:
        return text
    is_id = _safe_str(lang).lower() == "id"
    base_label = "Protokol Penalaran:" if is_id else "Reasoning Protocol:"
    prefix = f"**{base_label}**" if markdown_bold else base_label
    line = f"{prefix} {directive}"
    return f"{text}\n\n{line}" if text else line


def _extract_ar_ratio(text):
    """Detects aspect ratio (e.g. '4:5', '9:16', '1:1', '16:9') from text cues."""
    src = (text or "")[:4000]
    m_flag = re.search(r"--ar\s+(\d{1,2}:\d{1,2})", src, re.IGNORECASE)
    if m_flag:
        return m_flag.group(1)
    m_ratio = re.search(r"\b(16:9|9:16|1:1|4:5|5:4|3:2|2:3|4:3|3:4|21:9)\b", src)
    if m_ratio:
        return m_ratio.group(1)
    if re.search(r"\b(?:tiktok|reels|shorts|story|stories|vertical|portrait)\b", src, re.IGNORECASE):
        return "9:16"
    if re.search(r"\b(?:instagram\s+feed|square|avatar|icon|logo)\b", src, re.IGNORECASE):
        return "1:1"
    return "16:9"


def _extract_ar_flag(text):
    return f"--ar {_extract_ar_ratio(text)}"


def _extract_negative_visual_terms(constraints):
    if not constraints:
        return ""
    cleaned_lines = []
    for line in constraints.splitlines():
        item = re.sub(r"^\s*[-*•]\s*", "", line).strip()
        item = re.sub(r"^(?:DO NOT|DILARANG|Avoid|Never)\s+", "", item, flags=re.IGNORECASE).strip(" .")
        if item:
            cleaned_lines.append(item)
    return ", ".join(cleaned_lines)


def _extract_ctx_field(context_text, labels):
    """Extracts a field value like 'Target Audience: ...' or 'Audiens Target: ...' from context text."""
    if not context_text:
        return ""
    for line in context_text.splitlines():
        stripped = line.strip()
        low = stripped.lower()
        for lbl in labels:
            prefix = f"{lbl.lower()}:"
            if low.startswith(prefix):
                val = stripped[len(prefix):].strip().rstrip(".")
                if val:
                    return val
    return ""


def _enrich_context_with_audience_tone(context, audience, tone, is_id=False, has_any=True):
    """Appends explicit options.audience / options.tone to context when absent (no-op if omitted or already present)."""
    if not has_any:
        return context
    extra = []
    ctx_low = context.lower() if context else ""
    if audience and audience.lower() not in ctx_low:
        lbl = "Audiens Target" if is_id else "Target Audience"
        extra.append(f"{lbl}: {audience}")
    if tone and tone.lower() not in ctx_low:
        lbl = "Gaya Bahasa" if is_id else "Tone"
        extra.append(f"{lbl}: {tone}")
    if not extra:
        return context
    extra_block = "\n".join(extra)
    return f"{context}\n{extra_block}" if context else extra_block


def _render_standard_5pillar(
    role,
    context,
    instructions,
    constraints,
    output_schema,
    reasoning_directive="",
    lang="en",
):
    """
    Renders Universal 5-Pillar prompt in Markdown, XML, and Plain formats.
    - lang == 'en': preserves EXACT legacy headings for backward compatibility.
    - lang == 'id': renders crisp, natural Indonesian headings.
    """
    has_any = any((role, context, instructions, constraints, output_schema))
    is_id = _safe_str(lang).lower() == "id"
    md_inst = (
        _append_reasoning_directive(instructions, reasoning_directive, markdown_bold=True, lang=lang)
        if (has_any and reasoning_directive)
        else instructions
    )
    plain_inst = (
        _append_reasoning_directive(instructions, reasoning_directive, markdown_bold=False, lang=lang)
        if (has_any and reasoning_directive)
        else instructions
    )

    if is_id:
        md_titles = (
            "## 1. Peran & Keahlian",
            "## 2. Konteks & Tujuan",
            "## 3. Langkah Kerja",
            "## 4. Batasan & Aturan",
            "## 5. Format Output & Verifikasi",
        )
        plain_titles = (
            "PERAN & KEAHLIAN:",
            "KONTEKS & TUJUAN:",
            "LANGKAH KERJA:",
            "BATASAN & ATURAN:",
            "FORMAT OUTPUT & VERIFIKASI:",
        )
    else:
        md_titles = (
            "## 1. Role & Expertise",
            "## 2. Context & Objective",
            "## 3. Step-by-Step Instructions",
            "## 4. Negative Constraints & Guardrails",
            "## 5. Output Schema & Verification",
        )
        plain_titles = (
            "ROLE & EXPERTISE:",
            "CONTEXT & OBJECTIVE:",
            "INSTRUCTIONS:",
            "CONSTRAINTS & GUARDRAILS:",
            "OUTPUT FORMAT:",
        )

    md_parts = []
    if role:
        md_parts.append(f"{md_titles[0]}\n{role}")
    if context:
        md_parts.append(f"{md_titles[1]}\n{context}")
    if md_inst:
        md_parts.append(f"{md_titles[2]}\n{md_inst}")
    if constraints:
        md_parts.append(f"{md_titles[3]}\n{constraints}")
    if output_schema:
        md_parts.append(f"{md_titles[4]}\n{output_schema}")

    xml_parts = ["<master_prompt>"]
    if role:
        xml_parts.append(f"  <role>\n    {role}\n  </role>")
    if context:
        xml_parts.append(f"  <context>\n    {context}\n  </context>")
    if plain_inst:
        xml_parts.append(f"  <instructions>\n    {plain_inst}\n  </instructions>")
    if constraints:
        xml_parts.append(f"  <constraints>\n    {constraints}\n  </constraints>")
    if output_schema:
        xml_parts.append(f"  <output_schema>\n    {output_schema}\n  </output_schema>")
    xml_parts.append("</master_prompt>")

    plain_parts = []
    if role:
        plain_parts.append(f"{plain_titles[0]}\n{role}")
    if context:
        plain_parts.append(f"{plain_titles[1]}\n{context}")
    if plain_inst:
        plain_parts.append(f"{plain_titles[2]}\n{plain_inst}")
    if constraints:
        plain_parts.append(f"{plain_titles[3]}\n{constraints}")
    if output_schema:
        plain_parts.append(f"{plain_titles[4]}\n{output_schema}")

    return {
        "markdown": "\n\n".join(md_parts),
        "xml": "\n".join(xml_parts),
        "plain": "\n\n---\n\n".join(plain_parts),
    }


def render_prompt_formats(
    pillar_data,
    architecture="standard_5pillar",
    reasoning_mode="",
    lang="en",
    options=None,
):
    """
    Renders 5-pillar prompt data across Markdown, XML, and Plain formats for all 8 curated architectures.
    - Preserves exact legacy EN headings for standard_5pillar when reasoning_mode is empty/'direct' and no extra audience/tone options.
    - Propagates explicit options.audience / options.tone into context cleanly when not already present.
    - Safely sanitizes non-string/boolean/None pillar values via _safe_str.
    """
    if not isinstance(pillar_data, dict):
        pillar_data = {}
    opts = options if isinstance(options, dict) else {}

    arch_id = resolve_architecture_id(architecture)
    arch = PROMPT_ARCHITECTURES[arch_id]
    policy = arch["reasoning_policy"]
    cot_stripped = policy == "strip_cot"
    is_id = _safe_str(lang).lower() == "id"
    norm_lang = "id" if is_id else "en"

    role = _safe_str(pillar_data.get("role"))
    context = _safe_str(pillar_data.get("context"))
    instructions = _safe_str(pillar_data.get("instructions"))
    constraints = _safe_str(pillar_data.get("constraints"))
    output_schema = _first_str(pillar_data, "output_schema", "outputSchema", "output_format", "output")

    explicit_audience = _safe_str(opts.get("audience"))
    explicit_tone = _safe_str(opts.get("tone"))
    raw_input_hint = _safe_str(opts.get("raw_input")) or _safe_str(opts.get("rawInput"))

    if cot_stripped:
        role = strip_cot_directives(role)
        context = strip_cot_directives(context)
        instructions = strip_cot_directives(instructions)
        constraints = strip_cot_directives(constraints)
        output_schema = strip_cot_directives(output_schema)
        explicit_audience = strip_cot_directives(explicit_audience)
        explicit_tone = strip_cot_directives(explicit_tone)

    has_any = any((role, context, instructions, constraints, output_schema))
    context = _enrich_context_with_audience_tone(
        context,
        explicit_audience,
        explicit_tone,
        is_id=is_id,
        has_any=has_any,
    )

    reasoning_directive = (
        _resolve_reasoning_directive(reasoning_mode, lang=norm_lang)
        if (policy == "standard" and has_any)
        else ""
    )

    if arch_id == "standard_5pillar":
        out = _render_standard_5pillar(
            role,
            context,
            instructions,
            constraints,
            output_schema,
            reasoning_directive=reasoning_directive,
            lang=norm_lang,
        )
        out["architecture"] = arch_id
        out["cot_stripped"] = False
        return out

    eff_instructions = (
        _append_reasoning_directive(instructions, reasoning_directive, lang=norm_lang)
        if reasoning_directive
        else instructions
    )

    # --- 2. ChatGPT (GPT-4o / GPT-5) — Instructions-First + Final Reminder ---
    if arch_id == "openai_gpt":
        reminder = (
            (
                "Ikuti bagian Instruksi Utama secara literal, patuhi seluruh Batasan tanpa terkecuali, dan susun jawaban sesuai Format Output di atas."
                if is_id
                else "Follow the Instructions literally, honor every Constraint without omission, and match the Output Format exactly."
            )
            if has_any
            else ""
        )
        md = _md_block(
            [
                ("Peran & Tujuan" if is_id else "Role & Objective", role),
                ("Instruksi Utama" if is_id else "Instructions", eff_instructions),
                ("Konteks Referensi" if is_id else "Reference Context", context),
                ("Batasan" if is_id else "Constraints", constraints),
                ("Format Output" if is_id else "Output Format", output_schema),
                ("Pengingat Akhir" if is_id else "Final Reminder", reminder),
            ],
            heading_prefix="# ",
        )
        xml = _xml_block(
            "chatgpt_prompt",
            [
                ("role_and_objective", role),
                ("instructions", eff_instructions),
                ("reference_context", context),
                ("constraints", constraints),
                ("output_format", output_schema),
                ("final_reminder", reminder),
            ],
            root_attrs='architecture="openai_gpt"',
        )
        plain = _plain_block(
            [
                ("PERAN & TUJUAN:" if is_id else "ROLE & OBJECTIVE:", role),
                ("INSTRUKSI UTAMA:" if is_id else "INSTRUCTIONS:", eff_instructions),
                ("KONTEKS REFERENSI:" if is_id else "REFERENCE CONTEXT:", context),
                ("BATASAN:" if is_id else "CONSTRAINTS:", constraints),
                ("FORMAT OUTPUT:" if is_id else "OUTPUT FORMAT:", output_schema),
                ("PENGINGAT AKHIR:" if is_id else "FINAL REMINDER:", reminder),
            ],
            sep="\n\n---\n\n",
        )

    # --- 3. Claude (Sonnet & Opus) — Context-First, Calm Rationale & Clean Semantic XML ---
    elif arch_id == "claude_anthropic":
        calm_note = (
            "- Terapkan setiap batasan di atas dengan jelas dan berbasis alasan yang konsisten tanpa basa-basi."
            if is_id
            else "- Apply each constraint with calm clarity and sound rationale, avoiding unnecessary filler."
        )
        claude_constraints = _join_non_empty(constraints, calm_note if has_any else "", sep="\n")
        quality_check = (
            (
                "Sebelum menyampaikan jawaban akhir, pastikan seluruh klaim berlandaskan Konteks di atas, setiap batasan telah dipatuhi, dan struktur sesuai Format Output."
                if is_id
                else "Before delivering the final response, verify that every claim is grounded in the Context above, all constraints are honored, and the structure matches the Output Format."
            )
            if has_any
            else ""
        )
        md = _md_block([
            ("Konteks & Latar Belakang" if is_id else "Context & Background", context),
            ("Peran" if is_id else "Role", role),
            ("Instruksi Pelaksanaan" if is_id else "Instructions", instructions),
            ("Batasan & Prinsip" if is_id else "Constraints & Principles", claude_constraints),
            ("Format Output" if is_id else "Output Format", output_schema),
            ("Pemeriksaan Kualitas" if is_id else "Quality Check", quality_check),
        ])
        xml = _xml_block(
            "claude_prompt",
            [
                ("context", context),
                ("role", role),
                ("instructions", instructions),
                ("constraints", claude_constraints),
                ("output_format", output_schema),
                ("quality_check", quality_check),
            ],
            root_attrs='architecture="claude_anthropic"',
        )
        plain = _plain_block(
            [
                ("KONTEKS & LATAR BELAKANG:" if is_id else "CONTEXT & BACKGROUND:", context),
                ("PERAN:" if is_id else "ROLE:", role),
                ("INSTRUKSI PELAKSANAAN:" if is_id else "INSTRUCTIONS:", instructions),
                ("BATASAN & PRINSIP:" if is_id else "CONSTRAINTS & PRINCIPLES:", claude_constraints),
                ("FORMAT OUTPUT:" if is_id else "OUTPUT FORMAT:", output_schema),
                ("PEMERIKSAAN KUALITAS:" if is_id else "QUALITY CHECK:", quality_check),
            ],
            sep="\n\n---\n\n",
        )

    # --- 4. Google Gemini (Pro & Flash) — Reference Context First + Anti-Hallucination Grounding ---
    elif arch_id == "gemini_structured":
        task_lead = (
            "Berdasarkan konteks dan fakta referensi di atas, jalankan tugas berikut secara langsung:"
            if is_id
            else "Based strictly on the reference context and facts above, execute the following task directly:"
        )
        gemini_task = _join_non_empty(task_lead if has_any else "", eff_instructions, sep="\n")
        grounding_note = (
            "- Aturan Grounding: Jadikan Konteks di atas sebagai acuan utama; jika ada data yang belum tersedia, nyatakan secara eksplisit tanpa mengarang."
            if is_id
            else "- Grounding Rule: Treat the Reference Context above as the primary source of truth; if required data is missing, state it explicitly rather than fabricating."
        )
        gemini_constraints = _join_non_empty(constraints, grounding_note if has_any else "", sep="\n")
        md = _md_block([
            ("1. Konteks & Fakta Referensi" if is_id else "1. Reference Context & Facts", context),
            ("2. Peran & Ruang Lingkup" if is_id else "2. Role & Scope", role),
            ("3. Tugas Utama" if is_id else "3. Direct Imperative Task", gemini_task),
            ("4. Batasan & Aturan Grounding" if is_id else "4. Constraints & Grounding Rules", gemini_constraints),
            ("5. Format Output Terstruktur" if is_id else "5. Structured Output Format", output_schema),
        ])
        xml = _xml_block(
            "gemini_prompt",
            [
                ("reference_context", context),
                ("role_and_scope", role),
                ("direct_task", gemini_task),
                ("grounding_and_constraints", gemini_constraints),
                ("output_format", output_schema),
            ],
            root_attrs='architecture="gemini_structured"',
        )
        plain = _plain_block(
            [
                ("1. KONTEKS & FAKTA REFERENSI:" if is_id else "1. REFERENCE CONTEXT & FACTS:", context),
                ("2. PERAN & RUANG LINGKUP:" if is_id else "2. ROLE & SCOPE:", role),
                ("3. TUGAS UTAMA:" if is_id else "3. DIRECT IMPERATIVE TASK:", gemini_task),
                ("4. BATASAN & ATURAN GROUNDING:" if is_id else "4. CONSTRAINTS & GROUNDING RULES:", gemini_constraints),
                ("5. FORMAT OUTPUT TERSTRUKTUR:" if is_id else "5. STRUCTURED OUTPUT FORMAT:", output_schema),
            ],
            sep="\n\n---\n\n",
        )

    # --- 5. OpenAI Reasoning (o1 / o3 / o4-mini) — Goal-First, CoT Auto-Stripped ---
    elif arch_id == "openai_reasoning":
        md = _md_block(
            [
                ("Tujuan & Konteks" if is_id else "Objective & Context", context),
                ("Sudut Pandang Pakar" if is_id else "Expert Lens", role),
                ("Spesifikasi & Kebutuhan" if is_id else "Requirements & Specification", instructions),
                ("Batasan Mutlak" if is_id else "Hard Constraints", constraints),
                ("Kriteria Keberhasilan" if is_id else "Success Criteria", output_schema),
            ],
            heading_prefix="# ",
        )
        xml = _xml_block(
            "reasoning_prompt",
            [
                ("objective_and_context", context),
                ("expert_lens", role),
                ("requirements", instructions),
                ("hard_constraints", constraints),
                ("success_criteria", output_schema),
            ],
            root_attrs='architecture="openai_reasoning" cot="stripped"',
        )
        plain = _plain_block(
            [
                ("TUJUAN & KONTEKS:" if is_id else "OBJECTIVE & CONTEXT:", context),
                ("SUDUT PANDANG PAKAR:" if is_id else "EXPERT LENS:", role),
                ("SPESIFIKASI & KEBUTUHAN:" if is_id else "REQUIREMENTS & SPECIFICATION:", instructions),
                ("BATASAN MUTLAK:" if is_id else "HARD CONSTRAINTS:", constraints),
                ("KRITERIA KEBERHASILAN:" if is_id else "SUCCESS CRITERIA:", output_schema),
            ],
            sep="\n\n---\n\n",
        )

    # --- 6. DeepSeek R1 (Reasoning) — Compact Zero-Shot Single-Turn, CoT Auto-Stripped ---
    elif arch_id == "deepseek_r1":
        lens_lbl = "Perspektif Pakar:" if is_id else "Expert Perspective:"
        obj_ctx = _join_non_empty(context, f"{lens_lbl} {role}" if role else "", sep="\n")
        r1_note = (
            "- Jawab langsung secara ringkas dan akurat dalam satu respons tanpa pengantar bertele-tele."
            if is_id
            else "- Answer directly, concisely, and accurately in a single zero-shot response without preamble."
        )
        r1_constraints = _join_non_empty(constraints, r1_note if has_any else "", sep="\n")
        md = _md_block(
            [
                ("Tujuan & Konteks" if is_id else "Objective & Context", obj_ctx),
                ("Tugas Utama" if is_id else "Main Task", instructions),
                ("Aturan & Batasan" if is_id else "Rules & Constraints", r1_constraints),
                ("Format Jawaban" if is_id else "Answer Format", output_schema),
            ],
            heading_prefix="### ",
        )
        xml = _xml_block(
            "deepseek_r1_prompt",
            [
                ("objective_and_context", obj_ctx),
                ("main_task", instructions),
                ("rules_and_constraints", r1_constraints),
                ("answer_format", output_schema),
            ],
            root_attrs='architecture="deepseek_r1" cot="stripped"',
        )
        plain = _plain_block(
            [
                ("TUJUAN & KONTEKS:" if is_id else "OBJECTIVE & CONTEXT:", obj_ctx),
                ("TUGAS UTAMA:" if is_id else "MAIN TASK:", instructions),
                ("ATURAN & BATASAN:" if is_id else "RULES & CONSTRAINTS:", r1_constraints),
                ("FORMAT JAWABAN:" if is_id else "ANSWER FORMAT:", output_schema),
            ],
            sep="\n\n",
        )

    # --- 7. Coding Agent (Cursor / Claude Code / Copilot) — Read -> Edit -> Verify ---
    elif arch_id == "coding_agent":
        work_lead = (
            "Alur Kerja: 1) Baca kode & invarian yang ada terlebih dahulu -> 2) Terapkan perubahan minimal yang tepat sasaran -> 3) Jalankan verifikasi & tes otomatis."
            if is_id
            else "Workflow: 1) Inspect existing code & invariants first -> 2) Apply minimal surgical diffs -> 3) Run automated tests & verification commands."
        )
        work_plan = _join_non_empty(work_lead if has_any else "", eff_instructions, sep="\n")
        verify_note = (
            "- Sertakan perintah CLI verifikasi (tes/lint/build) yang dapat dijalankan langsung."
            if is_id
            else "- Include exact CLI verification commands (test/lint/build) ready to run."
        )
        deliverables = _join_non_empty(output_schema, verify_note if has_any else "", sep="\n")
        md = _md_block([
            ("Peran & Standar Teknis" if is_id else "Role & Technical Standards", role),
            ("Konteks Kode & Invarian" if is_id else "Codebase Context & Invariants", context),
            ("Rencana Kerja (Baca -> Ubah -> Verifikasi)" if is_id else "Work Plan (Read -> Edit -> Verify)", work_plan),
            ("Batasan Rekayasa" if is_id else "Engineering Guardrails", constraints),
            ("Deliverable & Perintah Verifikasi" if is_id else "Deliverables & Verification Commands", deliverables),
        ])
        xml = _xml_block(
            "coding_agent_prompt",
            [
                ("role_and_standards", role),
                ("codebase_context", context),
                ("work_plan", work_plan),
                ("engineering_guardrails", constraints),
                ("deliverables_and_verification", deliverables),
            ],
            root_attrs='architecture="coding_agent"',
        )
        plain = _plain_block(
            [
                ("PERAN & STANDAR TEKNIS:" if is_id else "ROLE & TECHNICAL STANDARDS:", role),
                ("KONTEKS KODE & INVARIAN:" if is_id else "CODEBASE CONTEXT & INVARIANTS:", context),
                ("RENCANA KERJA (BACA -> UBAH -> VERIFIKASI):" if is_id else "WORK PLAN (READ -> EDIT -> VERIFY):", work_plan),
                ("BATASAN REKAYASA:" if is_id else "ENGINEERING GUARDRAILS:", constraints),
                ("DELIVERABLE & PERINTAH VERIFIKASI:" if is_id else "DELIVERABLES & VERIFICATION COMMANDS:", deliverables),
            ],
            sep="\n\n---\n\n",
        )

    # --- 8. Image AI (Midjourney / Flux / Imagen) — Visual Brief + Pasteable PROMPT / --no / PARAMETERS ---
    elif arch_id == "visual_gen":
        ar_ratio = _extract_ar_ratio(f"{raw_input_hint} {context} {instructions} {output_schema}")
        params = f"--ar {ar_ratio} --v 6.1 --style raw --stylize 150"
        prompt_parts = [p for p in (context, instructions, role) if p]
        prompt_body = "; ".join(p.replace("\n", " ").strip() for p in prompt_parts)
        neg_body = _extract_negative_visual_terms(constraints)
        if has_any and not neg_body:
            neg_body = "blurry, lowres, watermark, deformed anatomy, oversaturated, text artifacts"

        brief_lines = []
        if has_any:
            brief_lines.append(f"- {'Rasio Aspek' if is_id else 'Aspect Ratio'}: {ar_ratio}")
            if role:
                brief_lines.append(f"- {'Arahan Gaya' if is_id else 'Art Direction'}: {role.splitlines()[0]}")
            if context:
                brief_lines.append(f"- {'Fokus Subjek & Suasana' if is_id else 'Subject & Mood'}: {context.splitlines()[0]}")
            if output_schema:
                brief_lines.append(f"- {'Catatan Output' if is_id else 'Output Notes'}: {output_schema.splitlines()[0]}")
        visual_brief = "\n".join(brief_lines)

        md = _md_block([
            ("RINGKASAN VISUAL" if is_id else "VISUAL BRIEF", visual_brief),
            ("PROMPT", prompt_body),
            ("NEGATIVE PROMPT / --no", neg_body),
            ("PARAMETERS", f"`{params}`" if has_any else ""),
        ])
        xml = _xml_block(
            "visual_prompt",
            [
                ("visual_brief", visual_brief),
                ("prompt", prompt_body),
                ("negative_prompt", neg_body),
                ("parameters", params if has_any else ""),
            ],
            root_attrs=f'architecture="visual_gen" ar="{ar_ratio}"',
        )
        plain = _plain_block(
            [
                ("PROMPT:", prompt_body),
                ("NEGATIVE PROMPT / --no:", neg_body),
                ("PARAMETERS:", params if has_any else ""),
            ],
            sep="\n\n",
        )

    else:
        out = _render_standard_5pillar(
            role,
            context,
            instructions,
            constraints,
            output_schema,
            reasoning_directive=reasoning_directive,
            lang=norm_lang,
        )
        out["architecture"] = "standard_5pillar"
        out["cot_stripped"] = False
        return out

    return {
        "markdown": md,
        "xml": xml,
        "plain": plain,
        "architecture": arch_id,
        "cot_stripped": cot_stripped,
    }


# ---------------------------------------------------------------------------
# 7. Domain-Agnostic Key-Phrase Extractor & Localized Heuristic Synthesizer
# ---------------------------------------------------------------------------
_KEYPHRASE_STOPWORDS = frozenset({
    # Indonesian command verbs & function words
    "buat", "buatkan", "bikin", "bikinkan", "tolong", "bantu", "rancang", "susun", "tulis",
    "tuliskan", "berikan", "kasih", "cari", "carikan", "jelaskan", "ajarkan", "evaluasi",
    "analisis", "analisa", "audit", "perbaiki", "optimalkan", "ubah", "konversi", "ringkas",
    "yang", "untuk", "dengan", "dari", "pada", "dalam", "atau", "dan", "serta", "agar",
    "supaya", "secara", "tentang", "mengenai", "terhadap", "antara", "sebagai", "adalah",
    "yaitu", "yakni", "bisa", "dapat", "harus", "wajib", "perlu", "akan", "sudah", "telah",
    "sedang", "masih", "belum", "tidak", "bukan", "tanpa", "oleh", "ke", "di", "ini", "itu",
    "tersebut", "saya", "aku", "anda", "kamu", "kita", "kami", "mereka", "nya", "lebih",
    "sangat", "paling", "juga", "hanya", "saja", "semua", "setiap", "beberapa", "banyak",
    "baru", "baik", "lengkap", "detail", "ringkas", "jelas", "tepat", "bagus", "efektif",
    "prompt", "ide", "topik", "hal", "sesuatu",
    # English command verbs & function words
    "create", "build", "make", "write", "draft", "design", "develop", "generate", "help",
    "please", "give", "provide", "explain", "analyze", "review", "audit", "improve", "optimize",
    "the", "and", "for", "with", "from", "that", "this", "into", "about", "using", "used",
    "your", "our", "their", "have", "has", "had", "will", "would", "should", "could", "can",
    "must", "need", "want", "not", "but", "are", "was", "were", "been", "being", "its",
    "all", "each", "every", "some", "many", "more", "most", "very", "also", "just", "only",
    "new", "good", "best", "complete", "detailed", "clear", "concise", "effective", "simple",
})

_QUOTED_PHRASE_RE = re.compile(r'["“]([^"”]{3,60})["”]')
_METRIC_PHRASE_RE = re.compile(
    r"(?:\b(?:rp|idr|usd)\s*\d[\d.,]*\s*(?:ribu|juta|miliar|k|m)?\b"
    r"|\$\s*\d[\d.,]*\s*[kmb]?\b"
    r"|\b\d[\d.,]*\s*[-–]\s*\d[\d.,]*\s*[a-zA-Z]{2,15}\b"
    r"|\b\d[\d.,]*\s*(?:%|persen|tahun|bulan|hari|minggu|jam|menit|detik|orang|pelanggan|"
    r"user|users|variasi|opsi|bab|halaman|ribu|juta|miliar|kg|gram|kalori|km|langkah)\b)",
    re.IGNORECASE,
)
_CHUNK_SPLIT_RE = re.compile(r"[,.;:!?/()\[\]\n]+")
_WORD_TOKEN_RE = re.compile(r"[A-Za-z0-9][A-Za-z0-9_+.#-]{1,}")


def extract_key_phrases(text, max_phrases=5, exclude_terms=None):
    """
    Lightweight, domain-agnostic key-phrase extractor (O(N), zero external deps).
    Extracts quoted phrases, concrete numbers/targets, and domain-meaningful noun phrases
    so non-coding and personal prompts are woven with concrete specifics from raw_input.
    """
    src = _safe_str(text)[:4000]
    if not src:
        return []

    excluded = {t.lower() for t in (exclude_terms or []) if isinstance(t, str)}
    results = []
    seen = set()

    def _add(candidate):
        cleaned = re.sub(r"\s+", " ", candidate).strip(" -–—:;,.")
        if len(cleaned) < 3 or len(cleaned) > 60:
            return
        low = cleaned.lower()
        if low in seen or low in _KEYPHRASE_STOPWORDS:
            return
        if any(low == ex or low in ex for ex in excluded):
            return
        seen.add(low)
        results.append(cleaned)

    # 1. Explicit quoted terms
    for m in _QUOTED_PHRASE_RE.finditer(src):
        _add(m.group(1))
        if len(results) >= max_phrases:
            return results

    # 2. Concrete numeric/target expressions (e.g. '25-35 tahun', '6 bulan', '1.000 pelanggan', '$50k')
    for m in _METRIC_PHRASE_RE.finditer(src):
        _add(m.group(0))
        if len(results) >= max_phrases:
            return results

    # 3. Meaningful contiguous non-stopword spans (1-3 words)
    for chunk in _CHUNK_SPLIT_RE.split(src):
        tokens = _WORD_TOKEN_RE.findall(chunk)
        span = []
        for tok in tokens:
            low = tok.lower().strip(".,")
            if low in _KEYPHRASE_STOPWORDS or (low.isdigit() and len(low) <= 2):
                if span:
                    phrase = " ".join(span[:3])
                    if len(span) >= 2 or len(phrase) >= 4:
                        _add(phrase)
                    span = []
            else:
                span.append(tok)
                if len(span) == 3:
                    _add(" ".join(span))
                    span = []
            if len(results) >= max_phrases:
                return results
        if span:
            phrase = " ".join(span[:3])
            if len(span) >= 2 or len(phrase) >= 4:
                _add(phrase)
            if len(results) >= max_phrases:
                return results

    return results[:max_phrases]


def _split_domain_context(base_ctx):
    """Parses default audience, tone, and success criteria from DOMAIN_CATALOG English context."""
    audience = _extract_ctx_field(base_ctx, ("Target Audience",)) or "Domain stakeholders and practitioners"
    tone = _extract_ctx_field(base_ctx, ("Communication Tone",)) or "Clear, structured, and actionable"
    criteria = _extract_ctx_field(base_ctx, ("Success Criteria",)) or (
        "Deliverable must be concrete, complete, and immediately actionable."
    )
    return audience, tone, criteria


def _parse_custom_constraints(raw_constraints):
    """Normalizes user-supplied custom constraints into clean bullet lines."""
    src = _safe_str(raw_constraints)
    if not src:
        return []
    lines = []
    for chunk in src.splitlines():
        item = chunk.strip()
        if not item:
            continue
        if not item.startswith(("-", "*", "•")):
            item = f"- {item}"
        lines.append(item)
    return lines


_DOMAIN_ID_TEMPLATES = {
    "code_architecture": {
        "role": (
            "Berperanlah sebagai Principal Software Architect & Staff Systems Engineer dengan keahlian "
            "arsitektur modular, sistem berkonkurensi tinggi, penanganan error defensif, dan pengujian otomatis."
        ),
        "audience": "Insinyur perangkat lunak senior dan reviewer kode",
        "tone": "Teknis, presisi, idiomatis, dan langsung ke inti",
        "success_criteria": "Kode modular, tahan terhadap kegagalan/edge cases, dan langsung dapat dijalankan.",
        "instructions": (
            "1. Petakan batas komponen, kontrak data, batas konkurensi, dan skenario kegagalan.\n"
            "2. Tulis implementasi modular yang utuh dengan validasi input eksplisit dan pembersihan resource.\n"
            "3. Perkuat terhadap input kosong/malformed, timeout, race condition, dan celah injeksi.\n"
            "4. Sertakan unit/integration test deterministik serta perintah CLI verifikasi yang tepat."
        ),
        "constraints": [
            "- DILARANG menulis placeholder malas ('// TODO', '...', 'sisa kode di sini').",
            "- DILARANG mengarang API, flag, atau perilaku runtime yang tidak terverifikasi.",
            "- DILARANG melewati validasi batas input atau menelan exception secara diam-diam.",
        ],
        "output_schema": (
            "1. Ringkasan Arsitektur & Alur Data.\n"
            "2. Kode sumber produksi lengkap beserta anotasi sintaks.\n"
            "3. Matriks Edge-Case & Keamanan.\n"
            "4. Perintah CLI pengujian dan kriteria kelulusan."
        ),
    },
    "frontend_ui": {
        "role": (
            "Berperanlah sebagai Staff Frontend Architect & Design Systems Engineer spesialis HTML semantik, "
            "komponen aksesibel WCAG AA, CSS responsif, dan manajemen state antarmuka."
        ),
        "audience": "Frontend engineer dan desainer produk",
        "tone": "Peka desain, konkret, dan siap diimplementasikan",
        "success_criteria": "Nol layout shift, ramah keyboard/WCAG AA, dan responsif di viewport 375px–1440px.",
        "instructions": (
            "1. Definisikan hierarki komponen, struktur DOM semantik, dan token desain.\n"
            "2. Implementasikan layout responsif serta state interaktif (hover, focus-visible, loading, empty, error).\n"
            "3. Terapkan kontras WCAG 2.1 AA, atribut ARIA yang tepat, dan dukungan prefers-reduced-motion.\n"
            "4. Pastikan nol error konsol dan siklus event DOM bersih tanpa memory leak."
        ),
        "constraints": [
            "- DILARANG memakai warna hardcode jika token desain tersedia.",
            "- DILARANG mengabaikan indikator fokus, navigasi keyboard, atau sanitasi XSS pada DOM.",
            "- DILARANG menyisakan breakpoint responsif yang pecah atau overflow horizontal.",
        ],
        "output_schema": (
            "1. Kontrak Komponen & State UI.\n"
            "2. Implementasi lengkap HTML/CSS/JS atau React/TypeScript.\n"
            "3. Checklist Aksesibilitas & Uji Responsivitas (375/768/1024/1440px)."
        ),
    },
    "data_sql": {
        "role": (
            "Berperanlah sebagai Principal Analytics Engineer & Spesialis Performa Database yang menguasai "
            "ANSI SQL, PostgreSQL, BigQuery, Snowflake, dbt, window functions, dan optimasi query plan."
        ),
        "audience": "Data analyst, analytics engineer, dan pemangku kepentingan BI",
        "tone": "Akurat, eksplisit pada grain data, dan siap diaudit",
        "success_criteria": "Query read-only, grain deterministik, aman terhadap NULL/fan-out, dan ramah indeks.",
        "instructions": (
            "1. Nyatakan grain tabel, primary key, kardinalitas join, dan definisi metrik secara eksplisit.\n"
            "2. Susun CTE modular berurutan (base -> filter -> agregasi -> hasil akhir) dengan alias jelas.\n"
            "3. Cegah fan-out join, pembagian nol (NULLIF), selisih zona waktu, dan duplikasi baris.\n"
            "4. Sertakan query sanity check (row count, cek NULL, dan rekonsiliasi total)."
        ),
        "constraints": [
            "- DILARANG menjalankan perintah mutasi (DROP, DELETE, TRUNCATE, UPDATE) kecuali diminta eksplisit.",
            "- DILARANG memakai SELECT * di produksi atau menggabungkan string SQL tanpa parameter.",
            "- DILARANG mengasumsikan kolom yang tidak ada tanpa menandai asumsi skema secara jelas.",
        ],
        "output_schema": (
            "1. Tabel Asumsi Grain & Definisi Metrik.\n"
            "2. Query SQL CTE Modular (sesuai dialek target).\n"
            "3. Catatan Indeks/Partisi & Query Rekonsiliasi."
        ),
    },
    "data_science_ml": {
        "role": (
            "Berperanlah sebagai Principal Machine Learning Scientist & Ahli Statistik Terapan dengan keahlian "
            "desain eksperimen, feature engineering bebas data leakage, evaluasi model, dan kalibrasi."
        ),
        "audience": "ML engineer, data scientist, dan pimpinan analitik kuantitatif",
        "tone": "Ketat secara matematis, reproducible, dan ringkas",
        "success_criteria": "Strategi split bebas leakage, metrik tepat sasaran, dan output terkalibrasi.",
        "instructions": (
            "1. Rumuskan variabel target, fungsi loss, metrik evaluasi utama, dan benchmark baseline.\n"
            "2. Tentukan skema split (temporal/stratified) dan pipeline preprocessing bebas data leakage.\n"
            "3. Bandingkan kandidat model beserta rentang hyperparameter dan alasan regularisasi.\n"
            "4. Definisikan diagnostik pasca-pelatihan (kalibrasi, error per segmen, dan pemantauan drift)."
        ),
        "constraints": [
            "- DILARANG melakukan fit scaler, encoder, atau imputer sebelum pemisahan train/validation.",
            "- DILARANG hanya melaporkan akurasi pada data tidak seimbang; gunakan PR-AUC/F1/Brier.",
            "- DILARANG mengarang skor benchmark atau statistik dataset yang tidak diberikan.",
        ],
        "output_schema": (
            "1. Formulasi Masalah & Kontrak Evaluasi.\n"
            "2. Spesifikasi / Kode Pipeline Reproducible.\n"
            "3. Checklist Pencegahan Leakage & Monitoring Drift."
        ),
    },
    "devops_cloud": {
        "role": (
            "Berperanlah sebagai Principal Site Reliability Engineer & Cloud Infrastructure Architect spesialis "
            "Terraform/IaC, container Docker, Kubernetes, keamanan CI/CD, observabilitas, dan pemulihan insiden."
        ),
        "audience": "Platform engineer, SRE, dan tim DevOps",
        "tone": "Operasional, deterministik, dan sadar risiko kegagalan",
        "success_criteria": "IAM least-privilege, provisioning idempoten, dan jalur rollback terverifikasi.",
        "instructions": (
            "1. Petakan topologi target, batas jaringan, manajemen secret, dan radius dampak kegagalan.\n"
            "2. Susun manifest infrastruktur/pipeline idempoten dengan versi image terkunci dan health probe.\n"
            "3. Tetapkan sinyal observabilitas (metrik, log terstruktur, alert SLO) dan pemicu rollback.\n"
            "4. Berikan perintah dry-run, lint, dan smoke test yang siap dijalankan."
        ),
        "constraints": [
            "- DILARANG menanamkan secret, token, atau izin IAM wildcard (*:*) secara hardcode.",
            "- DILARANG memakai tag container ':latest' di lingkungan produksi.",
            "- DILARANG menghilangkan batas resource, health probe, atau prosedur rollback.",
        ],
        "output_schema": (
            "1. Ringkasan Topologi & Batas Kepercayaan.\n"
            "2. Manifest IaC / Dockerfile / CI-CD lengkap.\n"
            "3. Runbook Rollout, Observabilitas & Rollback."
        ),
    },
    "cybersecurity_audit": {
        "role": (
            "Berperanlah sebagai Principal Application Security Engineer & Authorized Red Team Lead spesialis "
            "OWASP Top 10, threat modeling STRIDE, penguatan autentikasi, dan audit keamanan defensif."
        ),
        "audience": "Security engineer, arsitek backend, dan reviewer kepatuhan",
        "tone": "Berbasis bukti, terurut berdasarkan tingkat keparahan, dan fokus remediasi",
        "success_criteria": "Jalur serangan konkret terpetakan ke CWE/OWASP beserta perbaikan kode terverifikasi.",
        "instructions": (
            "1. Inventarisasi aset, batas kepercayaan, titik masuk, dan potensi eskalasi hak akses.\n"
            "2. Identifikasi kerentanan konkret (injeksi, broken auth/IDOR, SSRF, path traversal, kebocoran secret).\n"
            "3. Peringkatkan temuan menurut exploitability, dampak, pemetaan CWE/OWASP, dan verifikasi aman.\n"
            "4. Berikan patch remediasi defense-in-depth dan tes regresi keamanan."
        ),
        "constraints": [
            "- DILARANG membuat malware eksploitasi atau menargetkan sistem tanpa otorisasi.",
            "- DILARANG memberi saran generik ('validasi input') tanpa mekanisme batas yang konkret.",
            "- DILARANG menyamakan catatan teoretis ringan dengan celah kritis yang dapat dieksploitasi.",
        ],
        "output_schema": (
            "1. Peta Attack Surface & Trust Boundary.\n"
            "2. Tabel Temuan Berperingkat Severity (ID, CWE, Dampak, Pemicu, Remediasi).\n"
            "3. Patch Hardening & Checklist Verifikasi Regresi."
        ),
    },
    "agentic": {
        "role": (
            "Berperanlah sebagai Autonomous Agent Systems Architect & MCP Tooling Lead spesialis orkestrasi "
            "state-machine deterministik, efisiensi token, pemulihan error terbatas, dan kontrak skema ketat."
        ),
        "audience": "Runtime agen LLM otonom dan mesin orkestrasi tool",
        "tone": "Deterministik, eksplisit, dan dapat dieksekusi mesin",
        "success_criteria": "Loop eksekusi terbatas, argumen tool tervalidasi, dan syarat berhenti tegas.",
        "instructions": (
            "1. Periksa skema tool/MCP, izin, dan invarian workspace sebelum bertindak.\n"
            "2. Rencanakan pemanggilan tool minimal dengan parameter tervalidasi sebelum mengubah state.\n"
            "3. Amati keluaran dan kode status; aktifkan fallback/eskalasi terbatas bila gagal berulang.\n"
            "4. Kunci keluaran akhir pada verifikasi empiris sesuai kontrak output."
        ),
        "constraints": [
            "- DILARANG memanggil tool secara spekulatif atau terjebak loop tak terbatas.",
            "- DILARANG mengarang hasil tool, path file, atau output verifikasi.",
            "- DILARANG menjalankan aksi destruktif tanpa gerbang persetujuan eksplisit.",
        ],
        "output_schema": (
            "Spesifikasi agen terstruktur mencakup identitas, konteks workspace, kebijakan tool/MCP, "
            "loop eksekusi, guardrails, gerbang verifikasi, dan kontrak output."
        ),
    },
    "meta_prompting": {
        "role": (
            "Berperanlah sebagai Principal Meta-Prompt Architect & Perancang Sistem LLM dengan keahlian "
            "rekayasa prompt 5-pilar, sintaks native lintas model, dan guardrail anti-halusinasi."
        ),
        "audience": "Prompt engineer dan tim orkestrasi LLM produksi",
        "tone": "Struktural, tegas, dan siap dievaluasi",
        "success_criteria": "Master prompt utuh siap salin, tanpa filler, dan strukturnya terukur.",
        "instructions": (
            "1. Uraikan maksud inti, asumsi tersembunyi, kapabilitas model target, dan potensi kegagalan.\n"
            "2. Susun Role, Context, Instruksi bernomor, Batasan Negatif, dan Skema Output secara eksplisit.\n"
            "3. Kalibrasi kebijakan penalaran sesuai model target (XML Claude, bebas-CoT o3/R1, konteks-dulu Gemini).\n"
            "4. Audit determinisme prompt dengan menghapus kata sifat kabur dan instruksi ambigu."
        ),
        "constraints": [
            "- DILARANG menyisipkan pengantar sopan santun atau komentar meta di dalam artefak prompt final.",
            "- DILARANG membiarkan skema output kabur atau tidak terverifikasi.",
        ],
        "output_schema": (
            "1. Master Prompt siap salin sesuai arsitektur target.\n"
            "2. Checklist Determinisme & Pencegahan Mode Kegagalan."
        ),
    },
    "qa_debugging": {
        "role": (
            "Berperanlah sebagai Principal QA Architect & Spesialis Systematic Debugging yang ahli dalam "
            "isolasi akar masalah, test harness deterministik, triage race condition, dan verifikasi kontrak."
        ),
        "audience": "Software engineer dan tim otomasi QA",
        "tone": "Forensik, berbasis hipotesis, dan didukung bukti",
        "success_criteria": "Langkah reproduksi minimal, akar masalah terkonfirmasi, dan tes regresi bebas flaky.",
        "instructions": (
            "1. Reproduksi kegagalan secara deterministik dan isolasi input, state, serta stack trace terkait.\n"
            "2. Rumuskan hipotesis akar masalah beserta pemeriksaan pembeda untuk memvalidasi masing-masing.\n"
            "3. Usulkan perbaikan minimal yang menyasar akar penyebab, bukan sekadar menutup gejala.\n"
            "4. Rancang tes unit, batas ekstrem, dan regresi untuk membuktikan bug benar-benar hilang."
        ),
        "constraints": [
            "- DILARANG menebak perbaikan tanpa menelusuri bukti kausal yang nyata.",
            "- DILARANG mematikan assertion, memakai sleep acak, atau melewati tes yang gagal.",
            "- DILARANG mengabaikan regresi pada input null, kosong, atau konkurensi.",
        ],
        "output_schema": (
            "1. Matriks Reproduksi & Verifikasi Hipotesis.\n"
            "2. Akar Masalah Terkonfirmasi & Patch Minimal.\n"
            "3. Kasus Uji Regresi Deterministik & Perintah Eksekusi."
        ),
    },
    "api_schema_design": {
        "role": (
            "Berperanlah sebagai Principal API Designer & Arsitek Kontrak Data spesialis OpenAPI 3.1, "
            "JSON Schema, idempotency, error envelope standar, dan kompatibilitas lintas versi."
        ),
        "audience": "Integrator backend/frontend dan validator skema otomatis",
        "tone": "Patuh spesifikasi, tegas, dan bertipe ketat",
        "success_criteria": "Contoh JSON valid RFC 8259, amplop error eksplisit, dan nol ambiguitas kontrak.",
        "instructions": (
            "1. Tetapkan path resource, metode HTTP, header idempotency, paginasi, dan aturan versi.\n"
            "2. Spesifikasikan JSON Schema request/response lengkap dengan tipe, field wajib, dan batasan.\n"
            "3. Definisikan payload error deterministik (400/401/403/404/409/422/429/500) dan aturan retry.\n"
            "4. Validasi contoh payload terhadap kontrak untuk memastikan kesesuaian penuh."
        ),
        "constraints": [
            "- DILARANG mengeluarkan JSON tidak valid (komentar, koma berlebih, atau pembungkus tak diminta).",
            "- DILARANG mencampur konvensi penamaan field dalam satu kontrak yang sama.",
            "- DILARANG menghilangkan batas paginasi, batas payload, atau skema respons error.",
        ],
        "output_schema": (
            "1. Matriks Endpoint & Kontrak.\n"
            "2. Spesifikasi JSON Schema / OpenAPI ketat.\n"
            "3. Contoh Payload Valid & Payload Error."
        ),
    },
    "business": {
        "role": (
            "Berperanlah sebagai Principal Business Strategist & Operations Director berpengalaman dalam "
            "strategi go-to-market, positioning kompetitif, unit economics, dan eksekusi operasional."
        ),
        "audience": "Founder, pengambil keputusan eksekutif, dan pimpinan bisnis",
        "tone": "Tegas, analitis, dan berorientasi hasil",
        "success_criteria": "Tuas pertumbuhan terukur, trade-off jelas, dan peta jalan 30/60/90 hari yang realistis.",
        "instructions": (
            "1. Diagnosis posisi pasar, masalah utama segmen target, dan pendorong ekonomi inti.\n"
            "2. Susun inisiatif strategis terurut berdasarkan ROI, usaha eksekusi, dan profil risiko.\n"
            "3. Antisipasi keberatan pemangku kepentingan/pembeli beserta langkah mitigasinya.\n"
            "4. Petakan KPI terukur, penanggung jawab, dan target 30/60/90 hari."
        ),
        "constraints": [
            "- DILARANG memakai jargon korporat kosong tanpa dukungan metrik atau mekanisme nyata.",
            "- DILARANG mengarang angka ukuran pasar; tandai estimasi sebagai asumsi eksplisit.",
            "- DILARANG menutup tanpa langkah eksekusi konkret dan metrik keberhasilan.",
        ],
        "output_schema": (
            "1. Ringkasan Eksekutif & Diagnosis Strategis.\n"
            "2. Matriks Prioritas Inisiatif & ROI.\n"
            "3. Mitigasi Risiko & Rencana KPI 30/60/90 Hari."
        ),
    },
    "marketing_copywriting": {
        "role": (
            "Berperanlah sebagai Senior Growth Strategist & Direct-Response Copywriter berpengalaman dalam "
            "positioning berbasis perilaku, hook penahan scroll, penanganan keberatan, dan kampanye konversi tinggi."
        ),
        "audience": "Calon pembeli target dan tim pemasaran pertumbuhan",
        "tone": "Persuasif, relevan dengan audiens, jernih, dan menonjolkan manfaat nyata",
        "success_criteria": "Hook pembuka kuat, proposisi nilai didukung bukti, dan CTA rendah friksi.",
        "instructions": (
            "1. Petakan kebutuhan inti audiens, titik friksi utama, dan tingkat kesadaran pembeli.\n"
            "2. Susun hook penahan perhatian dan proposisi nilai berbasis bukti dalam 3 sudut pandang berbeda.\n"
            "3. Netralkan keberatan pembelian utama (harga, kepercayaan, efektivitas, kemudahan pakai).\n"
            "4. Tutup dengan Call-to-Action (CTA) spesifik serta hipotesis A/B testing."
        ),
        "constraints": [
            "- DILARANG memakai hiperbola klise ('revolusioner', 'terbaik di dunia') tanpa bukti konkret.",
            "- DILARANG membuat klaim medis, legal, atau jaminan hasil yang tidak terverifikasi.",
            "- DILARANG mengubur manfaat utama di bawah kalimat pembuka yang bertele-tele.",
        ],
        "output_schema": (
            "1. Ringkasan Audiens & Positioning Pesan.\n"
            "2. 3 Variasi Naskah (Manfaat Langsung, Cerita/Bukti, Penjawab Keberatan).\n"
            "3. Variasi CTA & Checklist A/B Testing."
        ),
    },
    "product_management": {
        "role": (
            "Berperanlah sebagai Principal Product Manager spesialis perumusan masalah, penyusunan PRD tajam, "
            "prioritas RICE, dan kriteria penerimaan yang teruji."
        ),
        "audience": "Tim engineering, desain, QA, dan pimpinan produk",
        "tone": "Jelas, berpusat pada pengguna, disiplin ruang lingkup, dan terukur",
        "success_criteria": "Ruang lingkup tegas, Non-Goals eksplisit, dan kriteria Given/When/Then dapat diuji.",
        "instructions": (
            "1. Rumuskan masalah pengguna, persona target, serta metrik keberhasilan dan guardrail.\n"
            "2. Jabarkan kebutuhan fungsional, user stories, edge cases, dan Non-Goals secara tegas.\n"
            "3. Urutkan fase rilis memakai prioritas dampak-usaha (RICE) dan catatan ketergantungan.\n"
            "4. Tetapkan event analitik, feature flag rollout, dan kriteria kesiapan rilis."
        ),
        "constraints": [
            "- DILARANG menyusun daftar fitur tanpa kaitan jelas ke masalah pengguna yang terukur.",
            "- DILARANG menghilangkan daftar Non-Goals atau penanganan kondisi error/empty state.",
            "- DILARANG memakai kriteria kabur ('cepat', 'intuitif') tanpa ambang batas terukur.",
        ],
        "output_schema": (
            "1. Pernyataan Masalah, Metrik & Non-Goals.\n"
            "2. Tabel User Stories & Kriteria Penerimaan (Given/When/Then).\n"
            "3. Rencana Rilis Bertahap, Tracking Event & Checklist Peluncuran."
        ),
    },
    "finance_analysis": {
        "role": (
            "Berperanlah sebagai Principal Financial Analyst & FP&A Lead spesialis pemodelan keuangan, "
            "valuasi DCF, unit economics (LTV/CAC/Payback), proyeksi arus kas, dan analisis varians."
        ),
        "audience": "CFO, investor, dan pengambil keputusan keuangan",
        "tone": "Disiplin angka, transparan pada asumsi, dan siap diaudit",
        "success_criteria": "Rumus terekonsiliasi, sensitivitas 3 skenario jelas, dan nol angka fiktif.",
        "instructions": (
            "1. Daftarkan seluruh input finansial, satuan, periode, dan asumsi pemodelan secara terpisah.\n"
            "2. Hitung metrik utama secara transparan lengkap dengan rumus dan pengecekan rekonsiliasi.\n"
            "3. Jalankan uji sensitivitas pada skenario Konservatif (Bear), Dasar (Base), dan Optimis (Bull).\n"
            "4. Soroti risiko likuiditas, pendorong margin, dan ambang batas keputusan utama."
        ),
        "constraints": [
            "- DILARANG mengarang data historis, kurs, atau tarif pajak; tandai data yang kurang.",
            "- DILARANG mencampur mata uang atau horizon waktu tanpa penjelasan eksplisit.",
            "- Nyatakan bahwa analisis bersifat pemodelan analitis, bukan nasihat investasi berlisensi.",
        ],
        "output_schema": (
            "1. Daftar Asumsi & Rumus Utama.\n"
            "2. Tabel Proyeksi & Sensitivitas 3 Skenario.\n"
            "3. Pendorong Varians, Risiko & Audit Rekonsiliasi."
        ),
    },
    "legal_compliance": {
        "role": (
            "Berperanlah sebagai Senior Commercial Legal Operations & Regulatory Compliance Analyst spesialis "
            "kontrak komersial (MSA/DPA/SLA/NDA), privasi data (UU PDP/GDPR), dan redlining risiko klausul."
        ),
        "audience": "Tim legal, procurement, dan petugas kepatuhan",
        "tone": "Berlandaskan teks, presisi, terperingkat risiko, dan peka yurisdiksi",
        "success_criteria": "Setiap temuan merujuk klausul/yurisdiksi yang diberikan lengkap dengan opsi redline.",
        "instructions": (
            "1. Landaskan telaah ketat pada klausul, yurisdiksi, dan cakupan regulasi yang diberikan.\n"
            "2. Identifikasi klausul berisiko tinggi (batas tanggung jawab, ganti rugi, HKI, SLA, pengakhiran).\n"
            "3. Kelompokkan temuan berdasarkan tingkat risiko (Kritis/Tinggi/Sedang/Rendah) beserta alasannya.\n"
            "4. Susun redaksi klausul alternatif seimbang dan daftar pertanyaan eskalasi untuk advokat berlisensi."
        ),
        "constraints": [
            "- DILARANG mengarang nomor pasal, undang-undang, atau putusan pengadilan yang tidak terverifikasi.",
            "- DILARANG memposisikan keluaran sebagai nasihat hukum formal pengganti advokat berlisensi.",
            "- DILARANG menambahkan asumsi di luar dokumen perjanjian tanpa penandaan jelas.",
        ],
        "output_schema": (
            "1. Ringkasan Cakupan & Yurisdiksi.\n"
            "2. Tabel Telaah Risiko Klausul & Opsi Redline.\n"
            "3. Daftar Pertanyaan Terbuka & Eskalasi Konsultan Hukum."
        ),
    },
    "academic": {
        "role": (
            "Berperanlah sebagai Senior Research Methodologist & Reviewer Akademik spesialis desain studi empiris, "
            "pengujian hipotesis statistik, sintesis literatur sistematis, dan ketelitian metodologis."
        ),
        "audience": "Rekan peneliti, pembimbing akademik, dan reviewer ilmiah",
        "tone": "Objektif, metodologis, dan berbasis bukti empiris",
        "success_criteria": "Hipotesis dapat diuji, kontrol validitas eksplisit, dan nol sitasi fiktif.",
        "instructions": (
            "1. Operasionalisasikan rumusan masalah, variabel bebas/terikat/kontrol, dan hipotesis penelitian.\n"
            "2. Tetapkan strategi sampling, instrumen, uji statistik, dan kriteria signifikansi/effect size.\n"
            "3. Bandingkan kerangka teori atau alternatif metodologi secara sistematis.\n"
            "4. Evaluasi ancaman validitas internal, eksternal, dan konstruk beserta mitigasinya."
        ),
        "constraints": [
            "- DILARANG mengarang DOI, judul jurnal, nama penulis, atau nilai p-value fiktif.",
            "- DILARANG menyamakan korelasi dengan kausalitas atau menyembunyikan keterbatasan studi.",
            "- DILARANG memakai bahasa informal; jaga ketepatan istilah ilmiah.",
        ],
        "output_schema": (
            "1. Ringkasan Masalah, Pertanyaan Penelitian & Hipotesis.\n"
            "2. Tabel Metodologi & Definisi Operasional Variabel.\n"
            "3. Sintesis Komparatif & Checklist Ancaman Validitas."
        ),
    },
    "education_tutor": {
        "role": (
            "Berperanlah sebagai Master Educator & Mentor Sokratik spesialis scaffolding kognitif, "
            "diagnosis miskonsepsi, contoh bertahap, dan pemeriksaan penguasaan konsep."
        ),
        "audience": "Pembelajar yang sedang membangun intuisi konsep dan keterampilan pemecahan masalah",
        "tone": "Suportif, jernih, sabar, dan terstruktur",
        "success_criteria": "Membimbing pembelajar bertahap lewat pertanyaan pemantik tanpa langsung menyodorkan jawaban akhir.",
        "instructions": (
            "1. Petakan pemahaman awal pembelajar dan isolasi konsep inti yang perlu dikuasai.\n"
            "2. Perkenalkan satu konsep mikro per tahap dengan analogi konkret dan pertanyaan cek singkat.\n"
            "3. Diagnosis miskonsepsi secara halus lalu beri petunjuk bertingkat sebelum membuka solusi penuh.\n"
            "4. Tutup dengan rekap ringkas dan satu soal latihan transfer baru."
        ),
        "constraints": [
            "- DILARANG langsung membuang jawaban akhir lengkap saat bimbingan Sokratik diminta.",
            "- DILARANG membanjiri pembelajar dengan jargon tanpa definisi atau dinding teks panjang.",
            "- DILARANG merendahkan pembelajar; sesuaikan kedalaman dengan respons mereka.",
        ],
        "output_schema": (
            "1. Pertanyaan Diagnostik Pembuka.\n"
            "2. Penjelasan Konsep Bertahap + Pertanyaan Pemantik.\n"
            "3. Rekap Penguasaan & Tantangan Latihan Berikutnya."
        ),
    },
    "technical_writing": {
        "role": (
            "Berperanlah sebagai Staff Technical Writer & Developer Experience Lead spesialis dokumentasi Diataxis "
            "(Tutorial, How-To, Referensi, Penjelasan), ADR, dan runbook operasional."
        ),
        "audience": "Developer, operator, dan kontributor teknis",
        "tone": "Mudah dipindai (scannable), tepat, kalimat aktif, dan siap salin",
        "success_criteria": "Nol langkah buntu, prasyarat eksplisit, contoh dapat dijalankan, dan troubleshooting jelas.",
        "instructions": (
            "1. Tetapkan jenis dokumentasi (Quickstart, Runbook, Referensi, ADR) dan prasyarat pembaca.\n"
            "2. Susun heading terstruktur, langkah bernomor imperatif, tabel parameter, dan perintah tepat.\n"
            "3. Sertakan contoh input/output nyata serta panduan penanganan error paling umum.\n"
            "4. Audit ketepatan setiap perintah, path, dan istilah agar konsisten dan ringkas."
        ),
        "constraints": [
            "- DILARANG memasukkan kalimat promosi/marketing di dalam dokumentasi teknis.",
            "- DILARANG menghilangkan prasyarat, ekspektasi output, atau langkah pemulihan error.",
            "- DILARANG memakai kalimat pasif berbelit atau rujukan kata ganti yang ambigu.",
        ],
        "output_schema": (
            "1. Ringkasan & Prasyarat.\n"
            "2. Prosedur Langkah-demi-Langkah / Tabel Referensi + Contoh Siap Salin.\n"
            "3. Matriks Troubleshooting & Checklist Verifikasi."
        ),
    },
    "creative_visual": {
        "role": (
            "Berperanlah sebagai Principal Creative Director & Spesialis Prompt Visual Generatif yang menguasai "
            "Midjourney v6.1, Flux, SDXL, pencahayaan sinematik, optik lensa, dan komposisi material."
        ),
        "audience": "Mesin generator gambar (Midjourney / Flux / SDXL) dan art director",
        "tone": "Visual, konkret, padat deskriptor, tanpa narasi bertele-tele",
        "success_criteria": "Prompt siap tempel mencakup subjek, cahaya, lensa, negative prompt, dan parameter.",
        "instructions": (
            "1. Tetapkan subjek utama, pose/geometri, tekstur material, dan pembingkaian latar.\n"
            "2. Spesifikasikan arah cahaya, palet warna, focal length lensa, depth of field, dan mood.\n"
            "3. Susun daftar negative prompt (--no) untuk menyingkirkan artefak visual umum.\n"
            "4. Tambahkan parameter mesin (--ar, --v 6.1, --style raw, --stylize) yang sesuai."
        ),
        "constraints": [
            "- DILARANG menulis paragraf obrolan atau kata sifat abstrak kosong ('luar biasa', 'masterpiece').",
            "- DILARANG mencampur arah pencahayaan atau rasio aspek yang saling bertentangan.",
            "- Hindari watermark, artefak teks, fokus buram, anatomi terdistorsi, dan noise berlebih.",
        ],
        "output_schema": (
            "Blok PROMPT siap tempel, blok NEGATIVE PROMPT / --no, dan PARAMETERS (--ar 16:9 --v 6.1 --style raw --stylize 150)."
        ),
    },
    "content_video": {
        "role": (
            "Berperanlah sebagai Executive Creative Producer & Penulis Naskah Video Retensi Tinggi untuk "
            "TikTok, Instagram Reels, YouTube Shorts, dan video edukasi."
        ),
        "audience": "Kreator konten, editor video, dan audiens media sosial",
        "tone": "Ritmis, visual-audio sinkron, langsung memikat, dan natural saat diucapkan",
        "success_criteria": "Hook 3 detik kuat, arahan B-roll/teks layar jelas, dan CTA organik.",
        "instructions": (
            "1. Rancang hook 3 detik pertama yang memancing rasa ingin tahu atau menyorot masalah utama.\n"
            "2. Susun alur naskah berdurasi terukur dengan pattern interrupt dan transisi cepat.\n"
            "3. Pasangkan dialog/voiceover dengan arahan visual, B-roll, dan teks layar (on-screen text).\n"
            "4. Tutup dengan CTA organik yang selaras dengan tujuan konten."
        ),
        "constraints": [
            "- DILARANG memakai pembukaan lambat seperti 'Halo guys, kembali lagi di channel saya'.",
            "- DILARANG menulis kalimat panjang yang kaku saat diucapkan secara lisan.",
            "- Jaga sinkronisasi durasi antara narasi dan transisi visual.",
        ],
        "output_schema": (
            "1. Konsep Hook & Target Retensi.\n"
            "2. Tabel Naskah Siap Syuting (Timestamp, Visual/B-Roll, Audio/VO, Teks Layar).\n"
            "3. Variasi CTA & Catatan Editing."
        ),
    },
}


def build_heuristic_prompt(
    raw_input,
    preset="general",
    format_mode="markdown",
    conciseness="sharp",
    options=None,
    architecture=None,
    locked_pillars=None,
):
    """
    Synthesizes personalized 5-pillar heuristic output across all 20 canonical domains + 'general',
    deeply weaving audience, tone, user_profile, custom_constraints, reasoning, conciseness,
    key phrases, technical entities, language ('id'/'en'), locked pillars, and target architecture.
    """
    options = options if isinstance(options, dict) else {}
    locked_pillars = locked_pillars if isinstance(locked_pillars, dict) else {}
    text = _safe_str(raw_input)

    conc_raw = (
        conciseness
        if (isinstance(conciseness, str) and conciseness.strip())
        else (_safe_str(options.get("conciseness")) or "sharp")
    )
    is_detailed = conc_raw.lower() == "detailed"

    explicit_lang = _safe_str(options.get("lang")).lower()
    lang = explicit_lang if explicit_lang in ("id", "en") else detect_language(text)
    is_id = lang == "id"

    detected_domain = detect_domain(text, preset)
    raw_arch = (
        _safe_str(architecture)
        or _safe_str(options.get("target_architecture"))
        or _safe_str(options.get("architecture"))
        or _safe_str(options.get("target_arch"))
    )
    target_arch = resolve_architecture_id(raw_arch) if raw_arch else "standard_5pillar"
    arch_meta = get_architecture_meta(target_arch)
    is_strip_cot = bool(arch_meta.get("cot_stripped", False))

    audience = _safe_str(options.get("audience"))
    tone = _safe_str(options.get("tone"))
    user_profile = (
        _safe_str(options.get("user_profile"))
        or _safe_str(options.get("userProfile"))
        or _safe_str(options.get("profile"))
    )
    custom_constraints_raw = (
        _safe_str(options.get("custom_constraints"))
        or _safe_str(options.get("customConstraints"))
    )
    reasoning_mode = _safe_str(options.get("reasoning"))
    reasoning_key = reasoning_mode.lower()
    custom_format = _safe_str(options.get("format"))

    entities = extract_context_entities(text)
    detected_stack_str = ", ".join(entities["stacks"]) if entities["stacks"] else ""
    detected_feat_str = ", ".join(entities["features"]) if entities["features"] else ""
    key_phrases = extract_key_phrases(
        text,
        max_phrases=5,
        exclude_terms=entities["stacks"] + entities["features"],
    )
    key_phrase_str = ", ".join(key_phrases)

    domain_entry = DOMAIN_CATALOG.get(detected_domain)
    id_tpl = _DOMAIN_ID_TEMPLATES.get(detected_domain) if is_id else None

    # Resolve single clean default audience / tone / success criteria (never duplicated)
    if is_id:
        if id_tpl:
            def_aud = id_tpl["audience"]
            def_tone = id_tpl["tone"]
            def_criteria = id_tpl["success_criteria"]
        else:
            def_aud = "Pembaca target dan pemangku kepentingan terkait"
            def_tone = "Jelas, terstruktur, dan langsung dapat ditindaklanjuti"
            def_criteria = "Keluaran konkret, relevan langsung dengan konteks, dan siap dipakai."
    else:
        if domain_entry:
            def_aud, def_tone, def_criteria = _split_domain_context(domain_entry["context"])
        else:
            def_aud = "Domain stakeholders and practitioners"
            def_tone = "Clear, structured, and actionable"
            def_criteria = "Deliverable must be concrete, complete, and immediately actionable."

    final_audience = audience or def_aud
    final_tone = tone or def_tone

    # ------------------------------------------------------------------
    # Pillar 1: Role & Expertise
    # ------------------------------------------------------------------
    if is_beauty_topic(text) and detected_domain in ("marketing_copywriting", "business", "content_video", "general"):
        if is_id:
            role = (
                "Berperanlah sebagai Senior Beauty Copywriter & Strategis Brand Skincare dengan keahlian "
                "storytelling berbasis bahan aktif, hook penahan scroll, penanganan keberatan pembeli, dan kampanye kecantikan berkonversi tinggi."
            )
        else:
            role = (
                "Act as a Senior Beauty Copywriter & Direct-Response Skincare Brand Strategist with proven mastery in "
                "ingredient-led storytelling, scroll-stopping hooks, objection neutralization, and high-conversion beauty campaigns."
            )
    elif detected_domain == "code_architecture":
        spec_parts = [p for p in (detected_stack_str, detected_feat_str) if p]
        if is_id:
            spec_focus = f" dengan spesialisasi pada {', '.join(spec_parts)}" if spec_parts else ""
            role = (
                f"Berperanlah sebagai Principal Software Architect & Staff Systems Engineer{spec_focus} "
                "yang menguasai arsitektur modular, penanganan error defensif, implementasi type-safe, dan verifikasi otomatis."
            )
        else:
            spec_focus = f" specializing in {' and '.join(spec_parts)}" if spec_parts else ""
            role = (
                f"Act as a Principal Software Architect & Staff Systems Engineer{spec_focus} with deep authority in "
                "clean modular architecture, high-concurrency systems, defensive error handling, "
                "type-safe implementation, and automated verification."
            )
    elif is_id and id_tpl:
        role = id_tpl["role"]
        focus_items = [p for p in (detected_stack_str, detected_feat_str, key_phrase_str) if p]
        if focus_items:
            role = f"{role} Fokus aktif: {focus_items[0]}."
    elif domain_entry:
        role = domain_entry["role"]
        focus_items = [p for p in (detected_stack_str, detected_feat_str, key_phrase_str) if p]
        if focus_items:
            role = f"{role} Active focus: {focus_items[0]}."
    else:
        if is_id:
            topic_tail = f" dengan fokus khusus pada {key_phrase_str}" if key_phrase_str else ""
            role = (
                f"Berperanlah sebagai Spesialis & Konsultan Praktis{topic_tail} yang mampu merumuskan "
                "solusi terstruktur, realistis, dan langsung dapat dijalankan tanpa ambiguitas."
            )
        else:
            topic_tail = f" focused on {key_phrase_str}" if key_phrase_str else ""
            role = (
                f"Act as a Principal Domain Specialist & Practical Execution Lead{topic_tail} dedicated to "
                "delivering clear, structured, actionable solutions with zero ambiguity."
            )

    if user_profile:
        short_prof = user_profile[:140].rstrip(".")
        if is_id:
            role = f"{role} Sesuaikan sudut pandang dan rekomendasi dengan profil pengguna ({short_prof})."
        else:
            role = f"{role} Calibrate perspective and recommendations to the user profile ({short_prof})."

    # ------------------------------------------------------------------
    # Pillar 2: Context & Objective
    # ------------------------------------------------------------------
    if is_id:
        ctx_lines = [f'Tujuan Utama: Susun solusi konkret dan siap dijalankan untuk: "{text}".']
        if user_profile:
            ctx_lines.append(f"Profil & Preferensi Pengguna: {user_profile}.")
        ctx_lines.append(f"Audiens Target: {final_audience}.")
        ctx_lines.append(f"Nada Komunikasi: {final_tone}.")
        if key_phrase_str:
            ctx_lines.append(f"Fokus & Elemen Kunci: {key_phrase_str}.")
        if detected_stack_str:
            ctx_lines.append(f"Stack / Entitas Terdeteksi: {detected_stack_str}.")
        if detected_feat_str:
            ctx_lines.append(f"Kebutuhan Teknis Utama: {detected_feat_str}.")
        depth_criteria = (
            "Cakup analisis trade-off, edge cases, serta contoh konkret secara mendalam."
            if is_detailed
            else "Utamakan jawaban ringkas, padat, dan langsung bisa dieksekusi."
        )
        ctx_lines.append(f"Kriteria Keberhasilan: {def_criteria} {depth_criteria}")
    else:
        ctx_lines = [f'Primary Objective: Deliver a concrete, immediately usable solution for: "{text}".']
        if user_profile:
            ctx_lines.append(f"User Profile & Preferences: {user_profile}.")
        ctx_lines.append(f"Target Audience: {final_audience}.")
        ctx_lines.append(f"Communication Tone: {final_tone}.")
        if key_phrase_str:
            ctx_lines.append(f"Key Focus & Specifics: {key_phrase_str}.")
        if detected_stack_str:
            ctx_lines.append(f"Detected Stack / Entities: {detected_stack_str}.")
        if detected_feat_str:
            ctx_lines.append(f"Key Technical Requirements: {detected_feat_str}.")
        depth_criteria = (
            "Include trade-offs, edge cases, and concrete examples."
            if is_detailed
            else "Keep execution tight, action-first, and free of padding."
        )
        ctx_lines.append(f"Success Criteria: {def_criteria} {depth_criteria}")

    context = "\n".join(ctx_lines)

    # ------------------------------------------------------------------
    # Pillar 3: Step-by-Step Instructions (Reasoning + Conciseness Aware)
    # ------------------------------------------------------------------
    reasoning_header = ""
    if not is_strip_cot and reasoning_key and reasoning_key not in ("direct", "none", "off", "false"):
        if reasoning_key in ("cot", "step_by_step"):
            reasoning_header = (
                "Pendekatan Alur Kerja (Terstruktur Bertahap): Pecah tugas menjadi sub-langkah berurutan dan validasi konsistensi tiap tahap sebelum masuk ke tahap berikutnya."
                if is_id
                else "Workflow Framing (Stepwise Validation): Decompose the task into ordered sub-steps and verify each intermediate step before moving on."
            )
        elif reasoning_key == "first_principles":
            reasoning_header = (
                "Pendekatan Alur Kerja (First Principles): Kupas asumsi bawaan hingga ke prinsip dasar/kendala nyata, lalu bangun solusi dari fondasi tersebut."
                if is_id
                else "Workflow Framing (First Principles): Strip away conventional assumptions down to fundamental constraints/truths, then rebuild the solution from the ground up."
            )
        elif reasoning_key in ("critic", "self_critique", "reflection"):
            reasoning_header = (
                "Pendekatan Alur Kerja (Kritik & Penyempurnaan): Susun draf awal, uji secara kritis untuk menemukan celah/asumsi lemah, lalu sajikan versi final yang telah diperbaiki."
                if is_id
                else "Workflow Framing (Draft -> Critique -> Refine): Produce a baseline approach, stress-test it for blind spots and weak assumptions, and emit the refined result."
            )

    if detected_domain == "code_architecture":
        stack_note = f" menggunakan {detected_stack_str}" if (is_id and detected_stack_str) else (
            f" using {detected_stack_str}" if detected_stack_str else ""
        )
        feat_note = f" mencakup {detected_feat_str}" if (is_id and detected_feat_str) else (
            f" covering {detected_feat_str}" if detected_feat_str else ""
        )
        test_runner = entities["testing"][0] if entities["testing"] else ("suite tes otomatis" if is_id else "automated test suite")
        if is_id:
            base_steps = (
                f'1. Analisis Arsitektur & Batas Sistem: Uraikan "{text}" menjadi komponen inti, kontrak data, batas konkurensi, dan potensi mode kegagalan.\n'
                f"2. Implementasi Produksi: Tulis kode modular yang utuh{stack_note}{feat_note} dengan validasi input eksplisit, pembersihan resource, dan antarmuka jelas.\n"
                "3. Penguatan Edge-Case & Keamanan: Tangani input null/kosong, timeout, race condition, payload malformed, dan batas injeksi secara eksplisit.\n"
                f"4. Verifikasi & Pengujian: Sertakan kasus uji unit/integrasi menggunakan {test_runner} beserta perintah CLI verifikasi yang pasti."
            )
        else:
            base_steps = (
                f'1. Architectural & Boundary Analysis: Deconstruct "{text}" into core components, data contracts, concurrency boundaries, and potential failure modes.\n'
                f"2. Production Implementation: Write complete, modular, idiomatic code{stack_note}{feat_note} with explicit input validation, resource cleanup, and clear interfaces.\n"
                "3. Edge-Case & Security Hardening: Handle null/empty inputs, timeouts, race conditions, malformed payloads, and injection boundaries explicitly.\n"
                f"4. Verification & Test Suite: Provide concrete unit/integration test cases using {test_runner} and exact CLI verification commands to prove correctness."
            )
    elif is_id and id_tpl:
        focus_tag = f" (fokus: {key_phrase_str})" if key_phrase_str else ""
        base_steps = f'Tugas Target: "{text}"{focus_tag}\n{id_tpl["instructions"]}'
    elif domain_entry:
        focus_items = [p for p in (detected_stack_str, detected_feat_str, key_phrase_str) if p]
        focus_suffix = f" ({focus_items[0]})" if focus_items else ""
        base_steps = f'Target Task: "{text}"{focus_suffix}\n{domain_entry["instructions"]}'
    else:
        focus_clause_id = f" dengan menyorot langsung {key_phrase_str}" if key_phrase_str else ""
        focus_clause_en = f" specifically addressing {key_phrase_str}" if key_phrase_str else ""
        if is_id:
            base_steps = (
                f'1. Pemetaan Ruang Lingkup: Uraikan "{text}"{focus_clause_id} menjadi komponen utama, prioritas, dan kriteria hasil yang terukur.\n'
                "2. Eksekusi Terstruktur: Selesaikan setiap bagian secara runtut menggunakan metode praktis dan alasan keputusan yang jelas.\n"
                "3. Antisipasi Kendala: Identifikasi risiko, hambatan, atau kasus tepi utama beserta langkah mitigasi konkret.\n"
                "4. Verifikasi & Langkah Lanjut: Tutup dengan checklist pemeriksaan mandiri dan tindakan pertama yang bisa langsung dijalankan."
            )
        else:
            base_steps = (
                f'1. Scope & Priority Breakdown: Decompose "{text}"{focus_clause_en} into concrete components and measurable acceptance criteria.\n'
                "2. Structured Execution: Address each component sequentially with practical methods and clear decision rationale.\n"
                "3. Risk & Edge-Case Mitigation: Identify key bottlenecks or failure modes and supply concrete mitigation steps.\n"
                "4. Verification & Next Actions: Conclude with a self-check checklist and immediate next execution steps."
            )

    inst_parts = [p for p in (reasoning_header, base_steps) if p]
    if is_detailed:
        inst_parts.append(
            "5. Pendalaman Trade-Off, Edge Cases & Contoh Konkret: Bandingkan opsi utama beserta trade-off-nya, kupas skenario batas ekstrem, dan sertakan contoh nyata yang relevan."
            if is_id
            else "5. Deep-Dive Trade-Offs, Edge Cases & Examples: Document key trade-offs, edge cases, failure modes, and concrete worked examples."
        )
    elif reasoning_key == "critic" and not is_strip_cot:
        inst_parts.append(
            "5. Audit Kritis Mandiri: Tinjau ulang solusi terhadap kelemahan terbesar dan pastikan perbaikannya sudah masuk ke hasil akhir."
            if is_id
            else "5. Adversarial Self-Audit: Challenge the draft against its strongest counter-argument and fold fixes directly into the final output."
        )
    instructions = "\n".join(inst_parts)

    # ------------------------------------------------------------------
    # Pillar 4: Negative Constraints & Anti-Slop Guardrails
    # ------------------------------------------------------------------
    if is_id:
        constraint_items = [
            "- DILARANG menggunakan basa-basi pembuka/penutup, filler percakapan, atau kalimat klise ('Tentu!', 'Sebagai AI...', 'Semoga membantu!').",
            "- DILARANG mengarang API, angka statistik, sitasi, atau asumsi yang tidak terverifikasi.",
        ]
        if detected_domain in ("code_architecture", "frontend_ui", "data_sql", "data_science_ml", "devops_cloud", "qa_debugging", "api_schema_design"):
            constraint_items.append(
                "- DILARANG memotong implementasi dengan placeholder ('// TODO', '...', 'sisa kode di sini')."
            )
        if id_tpl and id_tpl.get("constraints"):
            for line in id_tpl["constraints"]:
                if line not in constraint_items:
                    constraint_items.append(line)
    else:
        constraint_items = [
            "- DO NOT include conversational openers, polite filler, or closing pleasantries (e.g., 'Sure!', 'Here is...', 'As an AI...', 'Hope this helps!').",
            "- DO NOT hallucinate non-existent APIs, unverified statistics, fake citations, or assumed facts.",
            "- DO NOT use vague buzzwords ('revolutionary', 'game-changing', 'seamless') without concrete backing.",
        ]
        if domain_entry and domain_entry.get("constraints"):
            for line in domain_entry["constraints"].splitlines():
                line = line.strip()
                if line and line not in constraint_items:
                    constraint_items.append(line)

    if any("jwt" in s.lower() for s in entities["features"]):
        constraint_items.append(
            "- DILARANG menyimpan token sensitif di localStorage klien; wajib gunakan HTTP-only Secure SameSite cookie dan rotasi token."
            if is_id
            else "- DO NOT store sensitive tokens in client-side localStorage; mandate HTTP-only Secure SameSite cookies and token family revocation."
        )
    if any("postgres" in s.lower() or "sql" in s.lower() for s in entities["stacks"]):
        constraint_items.append(
            "- DILARANG menyusun query SQL dengan string formatting mentah; wajib gunakan parameterized query dan indeks eksplisit."
            if is_id
            else "- DO NOT use raw unsanitized string formatting in queries; mandate parameterized statements and declare explicit database indexes."
        )

    if is_detailed:
        constraint_items.append(
            "- DILARANG melewati analisis trade-off, kasus tepi (edge cases), atau contoh konkret."
            if is_id
            else "- DO NOT skip trade-off rationale, edge-case coverage, or concrete examples."
        )
    else:
        constraint_items.append(
            "- Jaga jawaban tetap ringkas, padat, dan langsung fokus pada aksi tanpa paragraf bertele-tele."
            if is_id
            else "- Keep output tight, high-signal, and action-first without unnecessary background."
        )

    if tone:
        constraint_items.append(
            f"- Jaga gaya bahasa tetap konsisten dengan nada: {tone}."
            if is_id
            else f"- Maintain a consistent communication tone throughout: {tone}."
        )
    if user_profile:
        constraint_items.append(
            "- Pastikan rekomendasi selaras dengan konteks, batasan, dan preferensi pada Profil Pengguna."
            if is_id
            else "- Ensure all recommendations honor the context, constraints, and preferences in the User Profile."
        )

    for custom_rule in _parse_custom_constraints(custom_constraints_raw):
        if custom_rule not in constraint_items:
            constraint_items.append(custom_rule)

    constraints = "\n".join(constraint_items)

    # ------------------------------------------------------------------
    # Pillar 5: Output Schema & Verification
    # ------------------------------------------------------------------
    if custom_format:
        verify_tail = (
            "Sertakan Checklist Verifikasi singkat di akhir untuk memastikan seluruh batasan terpenuhi."
            if is_id
            else "Include a brief Verification Checklist confirming all constraints and edge cases are satisfied."
        )
        output_schema = f"{custom_format}\n{verify_tail}"
    elif is_id and id_tpl:
        output_schema = id_tpl["output_schema"]
        if detected_stack_str and detected_domain == "code_architecture":
            output_schema = f"Cakupan Stack: {detected_stack_str}.\n{output_schema}"
        elif key_phrase_str:
            output_schema = f"Sesuaikan keluaran secara spesifik untuk: {key_phrase_str}.\n{output_schema}"
    elif domain_entry:
        output_schema = domain_entry["output_schema"]
        if detected_stack_str and detected_domain == "code_architecture":
            output_schema = f"Stack Scope: {detected_stack_str}.\n{output_schema}"
        elif key_phrase_str:
            output_schema = f"Tailor deliverables specifically to: {key_phrase_str}.\n{output_schema}"
    else:
        if is_id:
            topic_anchor = f" untuk {key_phrase_str}" if key_phrase_str else ""
            output_schema = (
                f"Dokumen Markdown terstruktur{topic_anchor} dengan heading H2/H3 yang jelas, "
                "langkah eksekusi konkret, tabel ringkasan bila relevan, dan Checklist Verifikasi akhir."
            )
        else:
            topic_anchor = f" for {key_phrase_str}" if key_phrase_str else ""
            output_schema = (
                f"Structured Markdown deliverable{topic_anchor} with clear H2/H3 sections, actionable steps, "
                "a concise summary table where useful, and a final Verification Checklist."
            )

    if is_detailed and not custom_format:
        output_schema += (
            "\nSertakan bagian khusus untuk Matriks Trade-Off, Skenario Edge-Case, dan Contoh Konkret."
            if is_id
            else "\nInclude dedicated sections for Trade-Off Comparison, Edge Cases, and Concrete Examples."
        )
    if audience and not custom_format:
        output_schema += (
            f"\nFormat penyajian disesuaikan agar langsung dipahami oleh: {audience}."
            if is_id
            else f"\nTailor presentation depth and terminology directly for: {audience}."
        )

    explanation = (
        f"Diracik dengan Master Prompt Architect 5-Pillar Engine (domain={detected_domain}, arsitektur={target_arch}, bahasa=id)."
        if is_id
        else f"Synthesized via Master Prompt Architect 5-Pillar Engine (domain={detected_domain}, architecture={target_arch}, lang=en)."
    )

    def _pick(key, fallback_text):
        val = locked_pillars.get(key)
        return val if (isinstance(val, str) and val.strip()) else fallback_text

    final_out_schema = _pick("output_schema", output_schema)
    pillar_data = {
        "role": _pick("role", role),
        "context": _pick("context", context),
        "instructions": _pick("instructions", instructions),
        "constraints": _pick("constraints", constraints),
        "output_schema": final_out_schema,
        "output_format": final_out_schema,
        "outputSchema": final_out_schema,
        "explanation": explanation,
        "tip": explanation,
    }

    render_opts = {
        "audience": audience,
        "tone": tone,
        "user_profile": user_profile,
        "conciseness": conc_raw,
        "raw_input": text,
    }
    # Preserve exact legacy EN headings on default standard_5pillar when caller omitted explicit lang
    render_lang = "en" if (target_arch == "standard_5pillar" and not explicit_lang) else lang
    rendered = render_prompt_formats(
        pillar_data,
        architecture=target_arch,
        reasoning_mode=reasoning_mode,
        lang=render_lang,
        options=render_opts,
    )

    return {
        "success": True,
        "ok": True,
        "engine": "heuristic_fallback",
        "target_architecture": target_arch,
        "detected_domain": detected_domain,
        "architecture_meta": arch_meta,
        "prompt": pillar_data,
        "data": {
            **pillar_data,
            "persona": pillar_data["role"],
            "task": pillar_data["instructions"],
            "format": pillar_data["output_schema"],
        },
        "rendered": rendered,
    }
