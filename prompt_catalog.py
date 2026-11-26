#!/usr/bin/env python3
"""
Prompt Builder Studio v3.3 — Canonical Domain Catalog, 27 Prompt Architectures & Render Engine.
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
        "recommended_arch": "claude_sonnet_4_6",
        "format_mode": "xml",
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
        "recommended_arch": "data_sql_analytics",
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
        "conciseness": "sharp",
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
        "recommended_arch": "risen",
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
        "recommended_arch": "red_team_audit",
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
        "recommended_arch": "antigravity_agent",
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
        "recommended_arch": "claude_opus_4_6",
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
        "recommended_arch": "cove_audit",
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
        "recommended_arch": "structured_json_api",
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
        "recommended_arch": "costar",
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
        "recommended_arch": "costar",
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
        "recommended_arch": "crispe",
        "format_mode": "markdown",
        "conciseness": "sharp",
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
        "recommended_arch": "cove_audit",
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
        "recommended_arch": "gemini_4_argon",
        "format_mode": "markdown",
        "conciseness": "sharp",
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
        "recommended_arch": "tot_research",
        "format_mode": "markdown",
        "conciseness": "sharp",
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
        "recommended_arch": "socratic_tutor",
        "format_mode": "markdown",
        "conciseness": "sharp",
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
        "recommended_arch": "care_framework",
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
        "recommended_arch": "rtf_compact",
        "format_mode": "plain",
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
    "creative": "creative_visual",
    "general": "general",
}

# ---------------------------------------------------------------------------
# 3. Canonical Prompt Architectures (27: 14 model_native + 6 strategic + 7 advanced)
# ---------------------------------------------------------------------------
PROMPT_ARCHITECTURES = {
    # --- model_native (14) ---
    "standard_5pillar": {
        "id": "standard_5pillar",
        "group": "model_native",
        "label": "Standard 5-Pillar (Universal)",
        "short_label": "Standard 5-Pillar",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "5-Pillar",
        "badge_tone": "indigo",
        "hint": "Universal balanced 5-pillar structure compatible with all frontier LLMs.",
        "llm_guidance": (
            "Assemble all 5 explicit pillars (Role, Context, Instructions, Constraints, Output Schema) "
            "with crisp domain specificity and verifiable acceptance criteria."
        ),
    },
    "claude_sonnet_4_6": {
        "id": "claude_sonnet_4_6",
        "group": "model_native",
        "label": "Claude Sonnet 4.6 (Precision XML)",
        "short_label": "Sonnet 4.6 XML",
        "reasoning_policy": "xml_thinking",
        "default_format": "xml",
        "badge": "Sonnet 4.6",
        "badge_tone": "cyan",
        "hint": "Context-first XML caching prefix with calm rationale-driven directives and explicit success criteria.",
        "llm_guidance": (
            "Optimize for Claude Sonnet 4.6: place grounding context first for prompt caching, "
            "write calm explicit instructions with clear rationale (no ALL-CAPS shouting), and define concrete success criteria."
        ),
    },
    "claude_opus_4_6": {
        "id": "claude_opus_4_6",
        "group": "model_native",
        "label": "Claude Opus 4.6 (Adaptive Deep Synthesis)",
        "short_label": "Opus 4.6 Deep",
        "reasoning_policy": "adaptive_thinking",
        "default_format": "xml",
        "badge": "Opus 4.6",
        "badge_tone": "indigo",
        "hint": "Deep architectural synthesis delegating decomposition via native effort='high' without overprompting.",
        "llm_guidance": (
            "Optimize for Claude Opus 4.6: lead with grounding context and expert identity, state high-leverage "
            "synthesis objectives and trade-off evaluation criteria without micro-management or ALL-CAPS shouting."
        ),
    },
    "claude_fable_5_2": {
        "id": "claude_fable_5_2",
        "group": "model_native",
        "label": "Claude Fable 5.2 (Outcome Ownership & Long-Horizon)",
        "short_label": "Fable 5.2 Harness",
        "reasoning_policy": "autonomous_effort",
        "default_format": "xml",
        "badge": "Fable 5.2",
        "badge_tone": "amber",
        "hint": "Autonomous long-horizon harness emphasizing outcome ownership, anti early-stops, and principle-based scope.",
        "llm_guidance": (
            "Optimize for Claude Fable 5.2 long-horizon autonomy: specify Context & Rationale (the Why), "
            "outcome-driven Definition of Done, full ownership without forced delegation, and principle-based boundaries "
            "avoiding brittle absolute ALWAYS/NEVER logic traps."
        ),
    },
    "gemini_4_neon": {
        "id": "gemini_4_neon",
        "group": "model_native",
        "label": "Gemini 4 Neon (Balanced Workhorse)",
        "short_label": "Gemini 4 Neon",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "Context-First",
        "badge_tone": "cyan",
        "hint": "Context-first 1M cache prefix (>=4,096 tokens) with strict grounding bridge and thinking_level='high'.",
        "llm_guidance": (
            "Optimize for Gemini 4 Neon: place rich grounding context strictly FIRST for 1M implicit context caching, "
            "separate facts from imperative directives, and enforce strict anti-hallucination grounding rules."
        ),
    },
    "gemini_4_carbon": {
        "id": "gemini_4_carbon",
        "group": "model_native",
        "label": "Gemini 4 Carbon (Frontier Deep Architecture)",
        "short_label": "Gemini 4 Carbon",
        "reasoning_policy": "adaptive_thinking",
        "default_format": "markdown",
        "badge": "1M Frontier",
        "badge_tone": "indigo",
        "hint": "Heavyweight frontier flagship layout for long-horizon architecture, multi-file audits, and deep verification.",
        "llm_guidance": (
            "Optimize for Gemini 4 Carbon flagship: lead with static system reference context (1M cache prefix), "
            "frame long-horizon architectural objectives, deep verification trade-offs, security invariants, and complete deliverables."
        ),
    },
    "gemini_4_argon": {
        "id": "gemini_4_argon",
        "group": "model_native",
        "label": "Gemini 4 Argon (Enterprise Multi-Domain)",
        "short_label": "Gemini 4 Argon",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "Enterprise",
        "badge_tone": "cyan",
        "hint": "Enterprise multi-domain reasoning tailored for finance, legal, compliance, and systems governance.",
        "llm_guidance": (
            "Optimize for Gemini 4 Argon enterprise workflows: anchor domain evidence first, specify governance authority, "
            "structured analytical workflow, audit/compliance guardrails, and executive output contracts."
        ),
    },
    "gemini_4_hydrogen": {
        "id": "gemini_4_hydrogen",
        "group": "model_native",
        "label": "Gemini 4 Hydrogen (Fast Imperative Executor)",
        "short_label": "Gemini 4 Hydrogen",
        "reasoning_policy": "none",
        "default_format": "markdown",
        "badge": "Fast Executor",
        "badge_tone": "emerald",
        "hint": "Concise action-first executor (thinking_level='low') tuned for parallel subagents and high-frequency tasks.",
        "llm_guidance": (
            "Optimize for Gemini 4 Hydrogen fast executor: keep prompt ultra-imperative, concise, and action-first "
            "with zero lengthy philosophy or preamble overhead (thinking_level='low')."
        ),
    },
    "antigravity_agent": {
        "id": "antigravity_agent",
        "group": "model_native",
        "label": "Antigravity Agent (Orchestrator-Executor + MCP)",
        "short_label": "Antigravity Agent",
        "reasoning_policy": "standard",
        "default_format": "xml",
        "badge": "Agent Loop",
        "badge_tone": "emerald",
        "hint": "Orchestrator (Gemini 4 Neon/Carbon/Argon) -> Parallel Executor (Gemini 4 Hydrogen) + MCP & Verification Gate.",
        "llm_guidance": (
            "Structure instructions for Antigravity autonomous orchestration: Orchestrator (Gemini 4 Neon/Carbon/Argon) "
            "dispatching parallel Gemini 4 Hydrogen executors, Plan -> Execute -> Observe -> Verify loop, MCP tool policy, "
            "surgical scope guardrails, and empirical verification gates."
        ),
    },
    "openai_gpt": {
        "id": "openai_gpt",
        "group": "model_native",
        "label": "OpenAI GPT-5 / 4.1 (Instructions-First)",
        "short_label": "GPT-5 / 4.1",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "GPT-5 / 4.1",
        "badge_tone": "indigo",
        "hint": "Instructions-first Markdown hierarchy per GPT-5 / 4.1 guide with # Final Persistence Reminder.",
        "llm_guidance": (
            "Write literal, unambiguous Instructions-First Markdown directives tailored for OpenAI GPT-5 / 4.1, "
            "placing # Instructions before # Reference Context and closing with # Final Persistence Reminder."
        ),
    },
    "openai_reasoning": {
        "id": "openai_reasoning",
        "group": "model_native",
        "label": "OpenAI o3 / o4-mini (CoT-Stripped)",
        "short_label": "o3 / o4-mini",
        "reasoning_policy": "strip_cot",
        "default_format": "markdown",
        "badge": "CoT Auto-Stripped",
        "badge_tone": "amber",
        "hint": "Minimalist goal-first specification; automatically strips CoT directives that degrade o-series reasoning.",
        "llm_guidance": (
            "Keep specification minimalist and goal-first. NEVER include 'think step-by-step', 'Chain-of-Thought', "
            "or '<thinking>' directives; focus strictly on requirements, hard constraints, and acceptance criteria."
        ),
    },
    "deepseek_r1": {
        "id": "deepseek_r1",
        "group": "model_native",
        "label": "DeepSeek R1 (Zero-Shot Direct User-Turn)",
        "short_label": "DeepSeek R1",
        "reasoning_policy": "strip_cot",
        "default_format": "plain",
        "badge": "CoT Auto-Stripped",
        "badge_tone": "amber",
        "hint": "Zero-shot direct user-turn spec (no separate system prompt/few-shot, temp=0.6) with automatic CoT stripping.",
        "llm_guidance": (
            "Use direct zero-shot user-turn framing without separate system prompts, few-shot examples, or explicit CoT "
            "instructions (target inference temp=0.6). State exact objective, task specification, constraints, and output format."
        ),
    },
    "coding_agent": {
        "id": "coding_agent",
        "group": "model_native",
        "label": "Coding Agent (Surgical Diff)",
        "short_label": "Coding Agent",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "Surgical Diff",
        "badge_tone": "emerald",
        "hint": "Read -> Edit -> Verify workflow optimized for IDE coding agents and surgical diffs.",
        "llm_guidance": (
            "Emphasize codebase invariant inspection before editing, minimal surgical diffs, "
            "no speculative abstractions, and concrete CLI verification commands."
        ),
    },
    "local_small_llm": {
        "id": "local_small_llm",
        "group": "model_native",
        "label": "Local / Small LLM (7B–14B Compact)",
        "short_label": "Local LLM 7B-14B",
        "reasoning_policy": "none",
        "default_format": "plain",
        "badge": "Low-Token",
        "badge_tone": "muted",
        "hint": "Flat, low-token compact template tuned for Ollama, Llama, Qwen, and edge models.",
        "llm_guidance": (
            "Keep wording ultra-clear, flat, and low-token with numbered atomic steps and an explicit "
            "fill-in output template suitable for 7B-14B local models."
        ),
    },

    # --- strategic_frameworks (6) ---
    "costar": {
        "id": "costar",
        "group": "strategic_frameworks",
        "label": "CO-STAR Framework",
        "short_label": "CO-STAR",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "CO-STAR",
        "badge_tone": "indigo",
        "hint": "Context, Objective, Style, Tone, Audience, Response — gold standard for business & copywriting.",
        "llm_guidance": (
            "Frame pillars cleanly for CO-STAR (Context, Objective, Style, Tone, Audience, Response Format), "
            "highlighting buyer alignment, persuasion clarity, and exact deliverable format."
        ),
    },
    "risen": {
        "id": "risen",
        "group": "strategic_frameworks",
        "label": "RISEN Framework",
        "short_label": "RISEN",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "RISEN",
        "badge_tone": "indigo",
        "hint": "Role, Instructions, Steps, End Goal, Narrowing — ideal for multi-step operational procedures.",
        "llm_guidance": (
            "Decompose into clear Role, high-level Instructions, sequential Steps, measurable End Goal, "
            "and strict Narrowing constraints."
        ),
    },
    "crispe": {
        "id": "crispe",
        "group": "strategic_frameworks",
        "label": "CRISPE Framework",
        "short_label": "CRISPE",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "CRISPE",
        "badge_tone": "indigo",
        "hint": "Capacity & Role, Insight, Statement, Personality, Experiment — built for product & ideation.",
        "llm_guidance": (
            "Highlight deep domain Insight, sharp Statement of work, explicit Personality guardrails, "
            "and Experimentation / variant generation criteria."
        ),
    },
    "care_framework": {
        "id": "care_framework",
        "group": "strategic_frameworks",
        "label": "CARE Framework",
        "short_label": "CARE",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "CARE",
        "badge_tone": "indigo",
        "hint": "Context, Action, Result, Example — calibrated for technical writing and documentation.",
        "llm_guidance": (
            "Ground Context & Role, specify concrete Action and verifiable Result constraints, "
            "and include a crisp Example / Calibration pattern."
        ),
    },
    "rtf_compact": {
        "id": "rtf_compact",
        "group": "strategic_frameworks",
        "label": "RTF Ultra-Compact",
        "short_label": "RTF Compact",
        "reasoning_policy": "none",
        "default_format": "plain",
        "badge": "Ultra-Compact",
        "badge_tone": "muted",
        "hint": "Minimalist Role -> Task -> Format layout for rapid content and high-velocity workflows.",
        "llm_guidance": (
            "Condense ruthlessly into crisp Role, Task, and Format with zero wasted tokens."
        ),
    },
    "structured_json_api": {
        "id": "structured_json_api",
        "group": "strategic_frameworks",
        "label": "Structured JSON / API Contract",
        "short_label": "JSON API",
        "reasoning_policy": "none",
        "default_format": "markdown",
        "badge": "Schema-Locked",
        "badge_tone": "cyan",
        "hint": "RFC 8259 raw JSON-only contract for backend extraction and tool-calling pipelines.",
        "llm_guidance": (
            "Mandate RFC 8259 strict raw JSON output only (no markdown fences, no prose, explicit nullability "
            "and field types) suitable for automated JSON parsers."
        ),
    },

    # --- advanced_reasoning (7) ---
    "react_mcp": {
        "id": "react_mcp",
        "group": "advanced_reasoning",
        "label": "ReAct Tool-Use Protocol",
        "short_label": "ReAct Loop",
        "reasoning_policy": "standard",
        "default_format": "xml",
        "badge": "ReAct Loop",
        "badge_tone": "emerald",
        "hint": "Thought -> Action -> Observation -> Reflection loop capped at max_iterations=8.",
        "llm_guidance": (
            "Structure for iterative ReAct reasoning (Thought -> Action -> Observation -> Reflection) "
            "with explicit max_iterations=8 budget and strict tool-call safety."
        ),
    },
    "tot_research": {
        "id": "tot_research",
        "group": "advanced_reasoning",
        "label": "Tree-of-Thoughts Research",
        "short_label": "ToT Research",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "Multi-Branch",
        "badge_tone": "cyan",
        "hint": "Explores 3 independent solution branches, scores evidence, prunes weak paths, and synthesizes.",
        "llm_guidance": (
            "Structure multi-branch evaluation: generate 3 distinct hypotheses/approaches, score against "
            "explicit criteria, prune weak branches, and synthesize the strongest conclusion."
        ),
    },
    "cove_audit": {
        "id": "cove_audit",
        "group": "advanced_reasoning",
        "label": "Chain-of-Verification (4-Stage CoVe)",
        "short_label": "4-Stage CoVe",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "4-Stage CoVe",
        "badge_tone": "amber",
        "hint": "Baseline -> Verification Questions -> Independent Fact-Check -> Verified Final Output.",
        "llm_guidance": (
            "Embed 4-stage Chain-of-Verification (Baseline Draft, Verification Questions, Independent Fact-Check, "
            "Verified Final Output) to eliminate hallucinations in high-stakes audits."
        ),
    },
    "red_team_audit": {
        "id": "red_team_audit",
        "group": "advanced_reasoning",
        "label": "Red Team Adversarial Audit",
        "short_label": "Red Team",
        "reasoning_policy": "standard",
        "default_format": "xml",
        "badge": "Red Team",
        "badge_tone": "rose",
        "hint": "Adversarial XML brief with strict Rules of Engagement and CVSS-ranked finding schema.",
        "llm_guidance": (
            "Frame authorized adversarial threat analysis with explicit target scope, attack vectors, "
            "rules of engagement, and severity-ranked remediation schema."
        ),
    },
    "socratic_tutor": {
        "id": "socratic_tutor",
        "group": "advanced_reasoning",
        "label": "Socratic Pedagogical Tutor",
        "short_label": "Socratic",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "Socratic",
        "badge_tone": "emerald",
        "hint": "Guided discovery dialogue that scaffolds learner insight without answer-dumping.",
        "llm_guidance": (
            "Design interactive Socratic scaffolding: diagnose baseline, ask targeted probing questions, "
            "give graduated hints, and recap mastery without premature answer dumping."
        ),
    },
    "visual_gen": {
        "id": "visual_gen",
        "group": "advanced_reasoning",
        "label": "Visual / Image Engine Syntax",
        "short_label": "Visual Syntax",
        "reasoning_policy": "none",
        "default_format": "plain",
        "badge": "Visual Syntax",
        "badge_tone": "cyan",
        "hint": "Midjourney v6.1 / Flux / SDXL ready PROMPT + NEGATIVE PROMPT / --no + PARAMETERS.",
        "llm_guidance": (
            "Synthesize visual subject, lighting, camera/lens descriptors, clean negative tokens, "
            "and aspect ratio/engine parameters (--ar, --v 6.1, --style raw)."
        ),
    },
    "data_sql_analytics": {
        "id": "data_sql_analytics",
        "group": "advanced_reasoning",
        "label": "Data & SQL Safe Analytics",
        "short_label": "SQL Safe",
        "reasoning_policy": "standard",
        "default_format": "markdown",
        "badge": "SQL Safe",
        "badge_tone": "emerald",
        "hint": "CTE-first, grain-explicit, read-only SQL analytics protocol with reconciliation checks.",
        "llm_guidance": (
            "Mandate explicit grain definition, modular CTE-first SQL, NULL/fan-out safety, "
            "strict read-only guardrails, and reconciliation validation queries."
        ),
    },
}

LEGACY_ARCHITECTURE_ALIASES = {
    "claude_anthropic": "claude_sonnet_4_6",
    "claude_4": "claude_sonnet_4_6",
    "claude_sonnet": "claude_sonnet_4_6",
    "sonnet_4_6": "claude_sonnet_4_6",
    "claude_opus": "claude_opus_4_6",
    "opus_4_6": "claude_opus_4_6",
    "claude_fable": "claude_fable_5_2",
    "fable_5": "claude_fable_5_2",
    "fable_5_2": "claude_fable_5_2",
    "gemini_structured": "gemini_4_neon",
    "gemini": "gemini_4_neon",
    "gemini_4": "gemini_4_neon",
    "gemini_neon": "gemini_4_neon",
    "neon": "gemini_4_neon",
    "gemini_2_5": "gemini_4_neon",
    "gemini_3": "gemini_4_neon",
    "gemini_carbon": "gemini_4_carbon",
    "carbon": "gemini_4_carbon",
    "gemini_argon": "gemini_4_argon",
    "argon": "gemini_4_argon",
    "gemini_hydrogen": "gemini_4_hydrogen",
    "hydrogen": "gemini_4_hydrogen",
    "gpt_5": "openai_gpt",
    "gpt5": "openai_gpt",
    "gpt_4_1": "openai_gpt",
    "openai_gpt5": "openai_gpt",
    "o1": "openai_reasoning",
    "o3": "openai_reasoning",
    "o4_mini": "openai_reasoning",
    "openai_o3": "openai_reasoning",
    "deepseek": "deepseek_r1",
    "r1": "deepseek_r1",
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
    """Resolves canonical 27 architecture IDs and legacy aliases; falls back to 'standard_5pillar'."""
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
    r"let['’]?s\s+think\s+step[- ]by[- ]step"
    r"|think\s+step[- ]by[- ]step"
    r"|reason\s+step[- ]by[- ]step"
    r"|chain[- ]of[- ]thought"
    r"|show\s+your\s+(?:step[- ]by[- ]step\s+)?(?:reasoning|thinking|work)"
    r"|explain\s+your\s+(?:internal\s+)?(?:reasoning|thinking)"
    r"|berpikir(?:lah)?\s+langkah\s+demi\s+langkah"
    r"|pikirkan\s+langkah\s+demi\s+langkah"
    r"|tunjukkan\s+(?:proses|langkah)\s+berpikir"
    r")[^\n]{0,160}$",
    re.IGNORECASE | re.MULTILINE,
)

_COT_INLINE_RE = re.compile(
    r"(?:,\s*)?(?:"
    r"let['’]?s\s+think\s+step[- ]by[- ]step"
    r"|think\s+step[- ]by[- ]step"
    r"|reason\s+step[- ]by[- ]step"
    r"|work\s+through\s+this\s+step[- ]by[- ]step"
    r"|take\s+a\s+deep\s+breath\s+and\s+work\s+through\s+this\s+step[- ]by[- ]step"
    r"|chain[- ]of[- ]thought(?:\s*\(cot\))?"
    r"|\(\s*cot\s*\)"
    r"|show\s+your\s+(?:step[- ]by[- ]step\s+)?(?:reasoning|thinking|work|thought\s+process)"
    r"|explain\s+your\s+(?:internal\s+)?(?:reasoning|thinking|thought\s+process)"
    r"|use\s+<thinking>\s+tags?(?:\s+to\s+reason)?"
    r"|berpikir(?:lah)?\s+langkah\s+demi\s+langkah"
    r"|pikirkan\s+langkah\s+demi\s+langkah"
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
    r"\b(?:buat|buatkan|bikin|rancang|tolong|strategi|analisis|analitik|sistem|arsitektur|"
    r"aplikasi|produk|penelitian|konten|skincare|kecantikan|keamanan|dokumen|dengan|untuk|"
    r"yang|dari|pada|sebagai|adalah|gunakan|pelajaran|ajarkan|jelaskan|skrip|promosi|keuangan|"
    r"hukum|kontrak|pengujian|manajemen|terdistribusi|kueri|laporan)\b",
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
# 6. Multi-Architecture Renderer (All 27 Architectures x Markdown/XML/Plain)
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
    "cot": "Reason systematically through sub-problems and verify intermediate invariants before emitting the final answer.",
    "step_by_step": "Reason systematically through sub-problems and verify intermediate invariants before emitting the final answer.",
    "tot": "Explore 3 independent reasoning branches, score trade-offs against evidence, prune weak paths, and synthesize the strongest conclusion.",
    "cove": "Draft a baseline response, formulate falsifying verification questions, check each independently, and emit only verified claims.",
    "react": "Iterate through Thought -> Action -> Observation -> Reflection cycles with bounded retries until acceptance criteria pass.",
    "self_critique": "Critically audit the draft for logical flaws, hidden assumptions, and uncovered edge cases before finalizing.",
    "reflection": "Critically audit the draft for logical flaws, hidden assumptions, and uncovered edge cases before finalizing.",
}


def _resolve_reasoning_directive(reasoning_mode):
    """Maps non-empty reasoning_mode (excluding 'direct'/'none') to a clean directive string."""
    raw = _safe_str(reasoning_mode)
    if not raw:
        return ""
    low = raw.lower()
    if low in ("direct", "none", "off", "false"):
        return ""
    return _REASONING_DIRECTIVES.get(low, raw)


def _append_reasoning_directive(text, directive, markdown_bold=False):
    if not directive:
        return text
    prefix = "**Reasoning Protocol:**" if markdown_bold else "Reasoning Protocol:"
    line = f"{prefix} {directive}"
    return f"{text}\n\n{line}" if text else line


def _extract_ar_flag(text):
    m = re.search(r"--ar\s+\d+:\d+", text or "", re.IGNORECASE)
    return m.group(0) if m else "--ar 16:9"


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


def _render_standard_5pillar(role, context, instructions, constraints, output_schema, reasoning_directive=""):
    """EXACT legacy 5-pillar Markdown / XML / Plain rendering when reasoning_directive is empty."""
    has_any = any((role, context, instructions, constraints, output_schema))
    md_inst = _append_reasoning_directive(instructions, reasoning_directive, markdown_bold=True) if (has_any and reasoning_directive) else instructions
    plain_inst = _append_reasoning_directive(instructions, reasoning_directive, markdown_bold=False) if (has_any and reasoning_directive) else instructions

    md_parts = []
    if role:
        md_parts.append(f"## 1. Role & Expertise\n{role}")
    if context:
        md_parts.append(f"## 2. Context & Objective\n{context}")
    if md_inst:
        md_parts.append(f"## 3. Step-by-Step Instructions\n{md_inst}")
    if constraints:
        md_parts.append(f"## 4. Negative Constraints & Guardrails\n{constraints}")
    if output_schema:
        md_parts.append(f"## 5. Output Schema & Verification\n{output_schema}")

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
        plain_parts.append(f"ROLE & EXPERTISE:\n{role}")
    if context:
        plain_parts.append(f"CONTEXT & OBJECTIVE:\n{context}")
    if plain_inst:
        plain_parts.append(f"INSTRUCTIONS:\n{plain_inst}")
    if constraints:
        plain_parts.append(f"CONSTRAINTS & GUARDRAILS:\n{constraints}")
    if output_schema:
        plain_parts.append(f"OUTPUT FORMAT:\n{output_schema}")

    return {
        "markdown": "\n\n".join(md_parts),
        "xml": "\n".join(xml_parts),
        "plain": "\n\n---\n\n".join(plain_parts),
    }


def render_prompt_formats(pillar_data, architecture="standard_5pillar", reasoning_mode="", lang="en"):
    """
    Renders 5-pillar prompt data across Markdown, XML, and Plain formats for all 27 architectures.
    When architecture='standard_5pillar' and reasoning_mode is empty/'direct', output matches exact legacy strings.
    Safely sanitizes non-string/boolean/None pillar values via _safe_str.
    """
    if not isinstance(pillar_data, dict):
        pillar_data = {}

    arch_id = resolve_architecture_id(architecture)
    arch = PROMPT_ARCHITECTURES[arch_id]
    policy = arch["reasoning_policy"]
    cot_stripped = policy == "strip_cot"

    role = _safe_str(pillar_data.get("role"))
    context = _safe_str(pillar_data.get("context"))
    instructions = _safe_str(pillar_data.get("instructions"))
    constraints = _safe_str(pillar_data.get("constraints"))
    output_schema = _first_str(pillar_data, "output_schema", "outputSchema", "output_format", "output")

    if cot_stripped:
        role = strip_cot_directives(role)
        context = strip_cot_directives(context)
        instructions = strip_cot_directives(instructions)
        constraints = strip_cot_directives(constraints)
        output_schema = strip_cot_directives(output_schema)

    has_any = any((role, context, instructions, constraints, output_schema))
    reasoning_directive = _resolve_reasoning_directive(reasoning_mode) if (policy == "standard" and has_any) else ""

    if arch_id == "standard_5pillar":
        out = _render_standard_5pillar(
            role, context, instructions, constraints, output_schema,
            reasoning_directive=reasoning_directive,
        )
        out["architecture"] = arch_id
        out["cot_stripped"] = False
        return out

    eff_instructions = _append_reasoning_directive(instructions, reasoning_directive) if reasoning_directive else instructions

    # --- Claude Family (Sonnet 4.6 / Opus 4.6 / Fable 5.2) ---
    if arch_id == "claude_sonnet_4_6":
        sonnet_constraints = _join_non_empty(
            constraints,
            "- State directives with calm clarity and explicit rationale (avoid aggressive ALL-CAPS shouting); rely on clean XML boundaries."
            if has_any else "",
            sep="\n",
        )
        success_criteria = (
            "Verify internally before finalizing that every claim is grounded in <context>, "
            "all edge cases and rationale-backed constraints are honored, and output conforms strictly to <output_format>."
            if has_any else ""
        )
        md = _md_block([
            ("Context (Grounding First)", context),
            ("Role", role),
            ("Explicit Instructions", instructions),
            ("Constraints & Rationale", sonnet_constraints),
            ("Output Format", output_schema),
            ("Success Criteria", success_criteria),
        ])
        xml = _xml_block(
            "claude_sonnet_prompt",
            [
                ("context", context),
                ("role", role),
                ("instructions", instructions),
                ("constraints", sonnet_constraints),
                ("output_format", output_schema),
                ("success_criteria", success_criteria),
            ],
            root_attrs='architecture="claude_sonnet_4_6" caching_prefix="context-first"',
        )
        plain = _plain_block([
            ("CONTEXT (GROUNDING FIRST):", context),
            ("ROLE:", role),
            ("EXPLICIT INSTRUCTIONS:", instructions),
            ("CONSTRAINTS & RATIONALE:", sonnet_constraints),
            ("OUTPUT FORMAT:", output_schema),
            ("SUCCESS CRITERIA:", success_criteria),
        ])

    elif arch_id == "claude_opus_4_6":
        synthesis_protocol = (
            "Use native adaptive thinking (effort=\"high\") to decompose the problem autonomously without micro-managed scripts: "
            "evaluate multi-dimensional trade-offs, surface hidden assumptions, anticipate failure modes, and converge on the highest-leverage design."
            if has_any else ""
        )
        opus_guardrails = _join_non_empty(
            constraints,
            "- Maintain calm architectural precision without overprompting or noisy emphasis."
            if has_any else "",
            sep="\n",
        )
        self_critique = (
            "Before emitting the final response, run a self-critique pass checking logical consistency, "
            "unresolved trade-offs, grounding accuracy, and full compliance with the Output Contract."
            if has_any else ""
        )
        md = _md_block([
            ("1. Grounding Context", context),
            ("2. Expert Identity", role),
            ("3. Adaptive Deep Synthesis Protocol", synthesis_protocol),
            ("4. Execution Objective", instructions),
            ("5. Boundary Guardrails", opus_guardrails),
            ("6. Output Contract", output_schema),
            ("7. Self-Critique Gate", self_critique),
        ])
        xml = _xml_block(
            "claude_opus_prompt",
            [
                ("grounding_context", context),
                ("expert_identity", role),
                ("adaptive_synthesis_protocol", synthesis_protocol),
                ("execution_objective", instructions),
                ("boundary_guardrails", opus_guardrails),
                ("output_contract", output_schema),
                ("self_critique_gate", self_critique),
            ],
            root_attrs='architecture="claude_opus_4_6" effort="high"',
        )
        plain = _plain_block([
            ("1. GROUNDING CONTEXT:", context),
            ("2. EXPERT IDENTITY:", role),
            ("3. ADAPTIVE DEEP SYNTHESIS PROTOCOL:", synthesis_protocol),
            ("4. EXECUTION OBJECTIVE:", instructions),
            ("5. BOUNDARY GUARDRAILS:", opus_guardrails),
            ("6. OUTPUT CONTRACT:", output_schema),
            ("7. SELF-CRITIQUE GATE:", self_critique),
        ])

    elif arch_id == "claude_fable_5_2":
        ownership_contract = _join_non_empty(
            f"Owner Identity: {role}" if role else "",
            (
                "- Full Outcome Ownership: Take end-to-end responsibility for the system/code outcome rather than following micro-steps; execute directly without forced delegation.\n"
                "- Tool Batching & Efficiency: Batch independent reads, searches, and inspections in parallel to minimize round-trips.\n"
                "- Anti Early-Stop Continuation Rule: Persist through intermediate obstacles and partial checks until the entire Definition of Done is satisfied."
            )
            if has_any else "",
            sep="\n",
        )
        fable_boundaries = _join_non_empty(
            constraints,
            "- Principle-Based Boundaries: Apply engineering judgment grounded in the Why; avoid brittle absolute ALWAYS/NEVER logic traps when edge cases require calibrated trade-offs."
            if has_any else "",
            sep="\n",
        )
        fable_verify = (
            "Empirically verify the complete end-to-end outcome (tests, invariants, regressions, edge cases) "
            "and confirm concrete evidence before concluding."
            if has_any else ""
        )
        md = _md_block([
            ("1. Context & Rationale (The Why)", context),
            ("2. Objective & Definition of Done", instructions),
            ("3. Ownership & Autonomy Contract", ownership_contract),
            ("4. Scope Boundaries (Principle-Based)", fable_boundaries),
            ("5. Verification Gate", fable_verify),
            ("6. Deliverable Contract", output_schema),
        ])
        xml = _xml_block(
            "claude_fable_harness",
            [
                ("context_and_why", context),
                ("objective_definition_of_done", instructions),
                ("ownership_and_autonomy", ownership_contract),
                ("scope_boundaries", fable_boundaries),
                ("verification_gate", fable_verify),
                ("deliverable_contract", output_schema),
            ],
            root_attrs='architecture="claude_fable_5_2" effort="high" mode="long-horizon"',
        )
        plain = _plain_block([
            ("1. CONTEXT & RATIONALE (THE WHY):", context),
            ("2. OBJECTIVE & DEFINITION OF DONE:", instructions),
            ("3. OWNERSHIP & AUTONOMY CONTRACT:", ownership_contract),
            ("4. SCOPE BOUNDARIES (PRINCIPLE-BASED):", fable_boundaries),
            ("5. VERIFICATION GATE:", fable_verify),
            ("6. DELIVERABLE CONTRACT:", output_schema),
        ])

    # --- Gemini 4 Family (Neon / Carbon / Argon / Hydrogen) ---
    elif arch_id == "gemini_4_neon":
        neon_task = _join_non_empty(
            'Based strictly on the grounding context above, execute the following imperative task (thinking_level="high"):'
            if has_any else "",
            eff_instructions,
            sep="\n",
        )
        neon_rules = _join_non_empty(
            constraints,
            "- Grounding & Caching Rule: Treat Section 1 as the immutable 1M implicit context-cache prefix (>=4,096 tokens); anchor every claim in provided evidence and flag missing facts explicitly."
            if has_any else "",
            sep="\n",
        )
        md = _md_block([
            ("1. Grounding Context (1M Cache Prefix)", context),
            ("2. System Persona & Scope", role),
            ("3. Direct Imperative Task", neon_task),
            ("4. Grounding & Anti-Hallucination Rules", neon_rules),
            ("5. Deterministic Output Schema", output_schema),
        ])
        xml = _xml_block(
            "gemini_4_prompt",
            [
                ("grounding_context", context),
                ("system_persona", role),
                ("direct_task", neon_task),
                ("grounding_rules", neon_rules),
                ("output_schema", output_schema),
            ],
            root_attrs='model="gemini-4-neon" thinking_level="high" cache_order="context-first"',
        )
        plain = _plain_block([
            ("1. GROUNDING CONTEXT (1M CACHE PREFIX):", context),
            ("2. SYSTEM PERSONA & SCOPE:", role),
            ("3. DIRECT IMPERATIVE TASK:", neon_task),
            ("4. GROUNDING & ANTI-HALLUCINATION RULES:", neon_rules),
            ("5. DETERMINISTIC OUTPUT SCHEMA:", output_schema),
        ])

    elif arch_id == "gemini_4_carbon":
        carbon_verify = (
            'Deep Verification Protocol (thinking_level="high", long-decode): Cross-check multi-file/system dependencies, '
            "quantify architectural trade-offs, perform security & failure-mode audit, and verify complete end-to-end invariants before finalizing."
            if has_any else ""
        )
        carbon_invariants = _join_non_empty(
            constraints,
            "- Preserve every static reference invariant from Section 1; do not truncate long-horizon deliverables or omit edge-case handling."
            if has_any else "",
            sep="\n",
        )
        md = _md_block([
            ("1. Static Reference & System Context (1M Cache Prefix)", context),
            ("2. Frontier Architect Identity", role),
            ("3. Long-Horizon Architectural Objective", instructions),
            ("4. Deep Verification, Trade-offs & Risk Analysis", carbon_verify),
            ("5. Hard Invariants", carbon_invariants),
            ("6. Complete Deliverable Specification", output_schema),
        ])
        xml = _xml_block(
            "gemini_4_prompt",
            [
                ("static_context", context),
                ("architect_identity", role),
                ("architectural_objective", instructions),
                ("deep_verification_protocol", carbon_verify),
                ("hard_invariants", carbon_invariants),
                ("deliverable_spec", output_schema),
            ],
            root_attrs='model="gemini-4-carbon" thinking_level="high" decode_mode="long-horizon"',
        )
        plain = _plain_block([
            ("1. STATIC REFERENCE & SYSTEM CONTEXT (1M CACHE PREFIX):", context),
            ("2. FRONTIER ARCHITECT IDENTITY:", role),
            ("3. LONG-HORIZON ARCHITECTURAL OBJECTIVE:", instructions),
            ("4. DEEP VERIFICATION, TRADE-OFFS & RISK ANALYSIS:", carbon_verify),
            ("5. HARD INVARIANTS:", carbon_invariants),
            ("6. COMPLETE DELIVERABLE SPECIFICATION:", output_schema),
        ])

    elif arch_id == "gemini_4_argon":
        argon_guardrails = _join_non_empty(
            constraints,
            "- Enterprise Governance Rule: Anchor every financial, legal, regulatory, or operational conclusion in Section 1 evidence; mark assumptions and escalation boundaries explicitly."
            if has_any else "",
            sep="\n",
        )
        md = _md_block([
            ("1. Enterprise Domain Context & Evidence", context),
            ("2. Domain Authority & Governance Role", role),
            ("3. Structured Analytical Workflow", eff_instructions),
            ("4. Governance, Audit & Compliance Guardrails", argon_guardrails),
            ("5. Executive & Structured Output Contract", output_schema),
        ])
        xml = _xml_block(
            "gemini_4_prompt",
            [
                ("enterprise_context", context),
                ("governance_role", role),
                ("analytical_workflow", eff_instructions),
                ("compliance_guardrails", argon_guardrails),
                ("output_contract", output_schema),
            ],
            root_attrs='model="gemini-4-argon" thinking_level="high" profile="enterprise"',
        )
        plain = _plain_block([
            ("1. ENTERPRISE DOMAIN CONTEXT & EVIDENCE:", context),
            ("2. DOMAIN AUTHORITY & GOVERNANCE ROLE:", role),
            ("3. STRUCTURED ANALYTICAL WORKFLOW:", eff_instructions),
            ("4. GOVERNANCE, AUDIT & COMPLIANCE GUARDRAILS:", argon_guardrails),
            ("5. EXECUTIVE & STRUCTURED OUTPUT CONTRACT:", output_schema),
        ])

    elif arch_id == "gemini_4_hydrogen":
        h_context = _join_non_empty(f"Role: {role}" if role else "", context, sep="\n")
        h_rules = _join_non_empty(
            constraints,
            '- Fast Imperative Mode (thinking_level="low"): Execute directly without lengthy commentary; optimize for parallel subagent throughput.'
            if has_any else "",
            sep="\n",
        )
        md = _md_block([
            ("TARGET ACTION", instructions),
            ("INPUT CONTEXT", h_context),
            ("EXECUTION RULES", h_rules),
            ("EXACT OUTPUT", output_schema),
        ], heading_prefix="### ")
        xml = _xml_block(
            "gemini_4_executor",
            [
                ("target_action", instructions),
                ("input_context", h_context),
                ("execution_rules", h_rules),
                ("exact_output", output_schema),
            ],
            root_attrs='model="gemini-4-hydrogen" thinking_level="low" mode="fast-execution"',
        )
        plain = _plain_block([
            ("TARGET ACTION:", instructions),
            ("INPUT CONTEXT:", h_context),
            ("EXECUTION RULES:", h_rules),
            ("EXACT OUTPUT:", output_schema),
        ])

    # --- Antigravity Agent (Orchestrator-Executor + MCP) ---
    elif arch_id == "antigravity_agent":
        tool_policy = (
            "Topology: Orchestrator (Gemini 4 Neon/Carbon/Argon) -> Parallel Executor (Gemini 4 Hydrogen).\n"
            "Tool & MCP Policy: Inspect schemas and workspace ground truth via verified MCP/native tools before mutating files; "
            "enforce surgical scope boundaries, validate arguments strictly, and halt/escalate on repeated errors."
            if has_any else ""
        )
        loop_body = _join_non_empty(
            "Loop: Plan -> Execute -> Observe -> Verify (dispatch independent tasks to parallel Gemini 4 Hydrogen executors; bounded retries; zero speculative calls)."
            if has_any else "",
            eff_instructions,
            sep="\n",
        )
        gate_body = (
            "Verification Gate: Do not claim completion until every acceptance criterion and test suite is empirically verified with concrete output evidence."
            if has_any else ""
        )
        md = _md_block([
            ("Agent Identity", role),
            ("Workspace Context", context),
            ("Tool & MCP Policy (Orchestrator -> Parallel Executor)", tool_policy),
            ("Execution Loop (Plan -> Execute -> Observe -> Verify)", loop_body),
            ("Surgical Scope Guardrails", constraints),
            ("Verification Gate", gate_body),
            ("Output Contract", output_schema),
        ])
        xml = _xml_block(
            "antigravity_agent_spec",
            [
                ("agent_identity", role),
                ("workspace_context", context),
                ("tool_mcp_policy", tool_policy),
                ("execution_loop", loop_body),
                ("guardrails", constraints),
                ("verification_gate", gate_body),
                ("output_contract", output_schema),
            ],
            root_attrs='architecture="antigravity_agent"',
        )
        plain = _plain_block([
            ("AGENT IDENTITY:", role),
            ("WORKSPACE CONTEXT:", context),
            ("TOOL & MCP POLICY (ORCHESTRATOR -> PARALLEL EXECUTOR):", tool_policy),
            ("EXECUTION LOOP (Plan -> Execute -> Observe -> Verify):", loop_body),
            ("SURGICAL SCOPE GUARDRAILS:", constraints),
            ("VERIFICATION GATE:", gate_body),
            ("OUTPUT CONTRACT:", output_schema),
        ])

    # --- OpenAI GPT-5 / 4.1 (Instructions-First) ---
    elif arch_id == "openai_gpt":
        reminder = (
            "Persistence Reminder: Follow # Instructions literally, obey every rule in # Constraints without omission, "
            "keep going until the task is completely resolved, and match # Output Format exactly."
            if has_any else ""
        )
        md = _md_block([
            ("Role and Objective", role),
            ("Instructions", eff_instructions),
            ("Reference Context", context),
            ("Constraints", constraints),
            ("Output Format", output_schema),
            ("Final Persistence Reminder", reminder),
        ], heading_prefix="# ")
        xml = _xml_block(
            "openai_gpt_spec",
            [
                ("role_and_objective", role),
                ("instructions", eff_instructions),
                ("reference_context", context),
                ("constraints", constraints),
                ("output_format", output_schema),
                ("final_persistence_reminder", reminder),
            ],
            root_attrs='architecture="openai_gpt"',
        )
        plain = _plain_block([
            ("ROLE AND OBJECTIVE:", role),
            ("INSTRUCTIONS:", eff_instructions),
            ("REFERENCE CONTEXT:", context),
            ("CONSTRAINTS:", constraints),
            ("OUTPUT FORMAT:", output_schema),
            ("FINAL PERSISTENCE REMINDER:", reminder),
        ])

    # --- OpenAI o3 / o4-mini (CoT-Stripped) ---
    elif arch_id == "openai_reasoning":
        md = _md_block([
            ("Objective & Context", context),
            ("Expert Lens", role),
            ("Requirements & Specification", instructions),
            ("Hard Constraints", constraints),
            ("Acceptance Criteria", output_schema),
        ], heading_prefix="# ")
        xml = _xml_block(
            "reasoning_spec",
            [
                ("objective_context", context),
                ("expert_lens", role),
                ("requirements_specification", instructions),
                ("hard_constraints", constraints),
                ("acceptance_criteria", output_schema),
            ],
            root_attrs='architecture="openai_reasoning" cot="stripped"',
        )
        plain = _plain_block([
            ("OBJECTIVE & CONTEXT:", context),
            ("EXPERT LENS:", role),
            ("REQUIREMENTS & SPECIFICATION:", instructions),
            ("HARD CONSTRAINTS:", constraints),
            ("ACCEPTANCE CRITERIA:", output_schema),
        ])

    # --- DeepSeek R1 (Zero-Shot Direct User-Turn, CoT-Stripped, temp=0.6) ---
    elif arch_id == "deepseek_r1":
        obj_ctx = _join_non_empty(context, f"Expert Perspective: {role}" if role else "", sep="\n")
        r1_constraints = _join_non_empty(
            constraints,
            "- Zero-Shot Direct User-Turn Policy (recommended inference temp=0.6): no separate system prompt and no few-shot examples; answer directly."
            if has_any else "",
            sep="\n",
        )
        md = _md_block([
            ("OBJECTIVE & CONTEXT", obj_ctx),
            ("TASK SPECIFICATION", instructions),
            ("CONSTRAINTS", r1_constraints),
            ("OUTPUT FORMAT", output_schema),
        ], heading_prefix="### ")
        xml = _xml_block(
            "deepseek_r1_prompt",
            [
                ("objective_and_context", obj_ctx),
                ("task_specification", instructions),
                ("constraints", r1_constraints),
                ("output_format", output_schema),
            ],
            root_attrs='architecture="deepseek_r1" cot="stripped" mode="zero-shot-user-turn"',
        )
        plain = _plain_block([
            ("OBJECTIVE & CONTEXT:", obj_ctx),
            ("TASK SPECIFICATION:", instructions),
            ("CONSTRAINTS:", r1_constraints),
            ("OUTPUT FORMAT:", output_schema),
        ])

    elif arch_id == "coding_agent":
        surgical_plan = _join_non_empty(
            "Workflow: Read target files & callers -> Apply minimal surgical diff -> Verify with automated tests."
            if has_any else "",
            eff_instructions,
            sep="\n",
        )
        md = _md_block([
            ("Role & Standards", role),
            ("Codebase Context & Invariants", context),
            ("Surgical Plan (Read -> Edit -> Verify)", surgical_plan),
            ("Engineering Guardrails", constraints),
            ("Verification Commands & Deliverables", output_schema),
        ])
        xml = _xml_block(
            "coding_agent_spec",
            [
                ("role_standards", role),
                ("codebase_context", context),
                ("surgical_plan", surgical_plan),
                ("engineering_guardrails", constraints),
                ("verification_deliverables", output_schema),
            ],
            root_attrs='architecture="coding_agent"',
        )
        plain = _plain_block([
            ("ROLE & STANDARDS:", role),
            ("CODEBASE CONTEXT & INVARIANTS:", context),
            ("SURGICAL PLAN (Read -> Edit -> Verify):", surgical_plan),
            ("ENGINEERING GUARDRAILS:", constraints),
            ("VERIFICATION COMMANDS & DELIVERABLES:", output_schema),
        ])

    elif arch_id == "local_small_llm":
        md = _md_block([
            ("ROLE", role),
            ("GOAL", context),
            ("STEPS", instructions),
            ("RULES (DO NOT)", constraints),
            ("OUTPUT TEMPLATE", output_schema),
        ], heading_prefix="### ")
        xml = _xml_block(
            "compact_prompt",
            [
                ("role", role),
                ("goal", context),
                ("steps", instructions),
                ("rules_do_not", constraints),
                ("output_template", output_schema),
            ],
            root_attrs='architecture="local_small_llm"',
        )
        plain = _plain_block([
            ("ROLE:", role),
            ("GOAL:", context),
            ("STEPS:", instructions),
            ("RULES (DO NOT):", constraints),
            ("OUTPUT TEMPLATE:", output_schema),
        ])

    elif arch_id == "costar":
        style_val = role if role else ("Direct, structured, high-signal specialist style." if has_any else "")
        tone_val = (
            "Authoritative, crisp, evidence-backed, and zero fluff." if has_any else ""
        )
        aud_val = (
            "Decision-makers and domain practitioners expecting immediate actionable value." if has_any else ""
        )
        resp_val = _join_non_empty(output_schema, constraints, sep="\n\n")
        md = _md_block([
            ("C — Context", context),
            ("O — Objective", eff_instructions),
            ("S — Style", style_val),
            ("T — Tone", tone_val),
            ("A — Audience", aud_val),
            ("R — Response Format & Constraints", resp_val),
        ])
        xml = _xml_block("costar_prompt", [
            ("context", context),
            ("objective", eff_instructions),
            ("style", style_val),
            ("tone", tone_val),
            ("audience", aud_val),
            ("response_format_constraints", resp_val),
        ])
        plain = _plain_block([
            ("C — CONTEXT:", context),
            ("O — OBJECTIVE:", eff_instructions),
            ("S — STYLE:", style_val),
            ("T — TONE:", tone_val),
            ("A — AUDIENCE:", aud_val),
            ("R — RESPONSE FORMAT & CONSTRAINTS:", resp_val),
        ])

    elif arch_id == "risen":
        md = _md_block([
            ("R — Role", role),
            ("I — Instructions", context),
            ("S — Steps", eff_instructions),
            ("E — End Goal", output_schema),
            ("N — Narrowing", constraints),
        ])
        xml = _xml_block("risen_prompt", [
            ("role", role),
            ("instructions", context),
            ("steps", eff_instructions),
            ("end_goal", output_schema),
            ("narrowing", constraints),
        ])
        plain = _plain_block([
            ("R — ROLE:", role),
            ("I — INSTRUCTIONS:", context),
            ("S — STEPS:", eff_instructions),
            ("E — END GOAL:", output_schema),
            ("N — NARROWING:", constraints),
        ])

    elif arch_id == "crispe":
        exp_body = _join_non_empty(
            output_schema,
            "Provide 2–3 ranked alternatives or validation experiments highlighting key trade-offs."
            if has_any else "",
            sep="\n",
        )
        md = _md_block([
            ("CR — Capacity & Role", role),
            ("I — Insight", context),
            ("S — Statement", eff_instructions),
            ("P — Personality & Guardrails", constraints),
            ("E — Experiment", exp_body),
        ])
        xml = _xml_block("crispe_prompt", [
            ("capacity_role", role),
            ("insight", context),
            ("statement", eff_instructions),
            ("personality_guardrails", constraints),
            ("experiment", exp_body),
        ])
        plain = _plain_block([
            ("CR — CAPACITY & ROLE:", role),
            ("I — INSIGHT:", context),
            ("S — STATEMENT:", eff_instructions),
            ("P — PERSONALITY & GUARDRAILS:", constraints),
            ("E — EXPERIMENT:", exp_body),
        ])

    elif arch_id == "care_framework":
        ctx_role = _join_non_empty(role, context, sep="\n")
        res_const = _join_non_empty(output_schema, constraints, sep="\n\n")
        example_cal = (
            "Follow a calibrated reference pattern: concrete input -> deterministic transformation -> verified output check."
            if has_any else ""
        )
        md = _md_block([
            ("C — Context & Role", ctx_role),
            ("A — Action", eff_instructions),
            ("R — Result & Constraints", res_const),
            ("E — Example / Calibration Pattern", example_cal),
        ])
        xml = _xml_block("care_prompt", [
            ("context_role", ctx_role),
            ("action", eff_instructions),
            ("result_constraints", res_const),
            ("example_calibration", example_cal),
        ])
        plain = _plain_block([
            ("C — CONTEXT & ROLE:", ctx_role),
            ("A — ACTION:", eff_instructions),
            ("R — RESULT & CONSTRAINTS:", res_const),
            ("E — EXAMPLE / CALIBRATION PATTERN:", example_cal),
        ])

    elif arch_id == "rtf_compact":
        task_body = _join_non_empty(context, instructions, sep="\n")
        fmt_body = _join_non_empty(output_schema, constraints, sep="\n")
        md = _md_block([
            ("ROLE", role),
            ("TASK", task_body),
            ("FORMAT", fmt_body),
        ])
        xml = _xml_block("rtf_prompt", [
            ("role", role),
            ("task", task_body),
            ("format", fmt_body),
        ])
        plain = _plain_block([
            ("ROLE:", role),
            ("TASK:", task_body),
            ("FORMAT:", fmt_body),
        ])

    elif arch_id == "structured_json_api":
        json_guardrails = _join_non_empty(
            "- Emit RFC 8259 valid raw JSON only: no markdown code fences, no comments, no trailing commas, no prose outside the JSON object."
            if has_any else "",
            constraints,
            sep="\n",
        )
        md = _md_block([
            ("System Role", role),
            ("Input Context", context),
            ("Transformation Rules", instructions),
            ("Strict JSON Guardrails", json_guardrails),
            ("Target JSON Output Schema", output_schema),
        ])
        xml = _xml_block("json_api_contract", [
            ("system_role", role),
            ("input_context", context),
            ("transformation_rules", instructions),
            ("strict_json_guardrails", json_guardrails),
            ("target_json_schema", output_schema),
        ])
        plain = _plain_block([
            ("SYSTEM ROLE:", role),
            ("INPUT CONTEXT:", context),
            ("TRANSFORMATION RULES:", instructions),
            ("STRICT JSON GUARDRAILS:", json_guardrails),
            ("TARGET JSON OUTPUT SCHEMA:", output_schema),
        ])

    elif arch_id == "react_mcp":
        react_body = _join_non_empty(
            "Cycle: Thought -> Action -> Observation -> Reflection (max_iterations=8). "
            "Stop early once verification passes."
            if has_any else "",
            eff_instructions,
            sep="\n",
        )
        md = _md_block([
            ("Persona", role),
            ("Mission", context),
            ("ReAct Protocol (Thought -> Action -> Observation -> Reflection, max_iterations=8)", react_body),
            ("Tool Guardrails", constraints),
            ("Final Answer Contract", output_schema),
        ])
        xml = _xml_block("react_agent", [
            ("persona", role),
            ("mission", context),
            ("react_protocol", react_body, 'max_iterations="8"'),
            ("tool_guardrails", constraints),
            ("final_answer_contract", output_schema),
        ])
        plain = _plain_block([
            ("PERSONA:", role),
            ("MISSION:", context),
            ("REACT PROTOCOL (Thought -> Action -> Observation -> Reflection | max_iterations=8):", react_body),
            ("TOOL GUARDRAILS:", constraints),
            ("FINAL ANSWER CONTRACT:", output_schema),
        ])

    elif arch_id == "tot_research":
        tot_body = _join_non_empty(
            "Protocol: (A) Generate 3 independent candidate branches -> (B) Score each on rigor, feasibility, and evidence -> "
            "(C) Prune weak branches -> (D) Synthesize the winning evidence-backed conclusion."
            if has_any else "",
            eff_instructions,
            sep="\n",
        )
        md = _md_block([
            ("Research Authority", role),
            ("Problem Space", context),
            ("Tree-of-Thoughts Protocol", tot_body),
            ("Epistemic Guardrails", constraints),
            ("Research Deliverable", output_schema),
        ])
        xml = _xml_block("tot_research_prompt", [
            ("research_authority", role),
            ("problem_space", context),
            ("tot_protocol", tot_body),
            ("epistemic_guardrails", constraints),
            ("research_deliverable", output_schema),
        ])
        plain = _plain_block([
            ("RESEARCH AUTHORITY:", role),
            ("PROBLEM SPACE:", context),
            ("TREE-OF-THOUGHTS PROTOCOL:", tot_body),
            ("EPISTEMIC GUARDRAILS:", constraints),
            ("RESEARCH DELIVERABLE:", output_schema),
        ])

    elif arch_id == "cove_audit":
        cove_body = _join_non_empty(
            "4-Stage CoVe Protocol:\n"
            "- Stage 1 (Baseline): Draft initial structured analysis.\n"
            "- Stage 2 (Verification Questions): Formulate targeted falsifying checks for every key claim.\n"
            "- Stage 3 (Independent Fact-Check): Answer each verification question independently without bias.\n"
            "- Stage 4 (Verified Final Output): Emit only claims surviving Stage 3 verification."
            if has_any else "",
            eff_instructions,
            sep="\n\n",
        )
        md = _md_block([
            ("Auditor Role", role),
            ("Audit Context", context),
            ("4-Stage CoVe Protocol", cove_body),
            ("Zero-Hallucination Constraints", constraints),
            ("Audit Deliverable", output_schema),
        ])
        xml = _xml_block("cove_audit_prompt", [
            ("auditor_role", role),
            ("audit_context", context),
            ("cove_protocol", cove_body),
            ("zero_hallucination_constraints", constraints),
            ("audit_deliverable", output_schema),
        ])
        plain = _plain_block([
            ("AUDITOR ROLE:", role),
            ("AUDIT CONTEXT:", context),
            ("4-STAGE COVE PROTOCOL:", cove_body),
            ("ZERO-HALLUCINATION CONSTRAINTS:", constraints),
            ("AUDIT DELIVERABLE:", output_schema),
        ])

    elif arch_id == "red_team_audit":
        md = _md_block([
            ("Red Team Persona", role),
            ("Target Scope", context),
            ("Adversarial Methodology", eff_instructions),
            ("Rules of Engagement", constraints),
            ("Finding Report Schema", output_schema),
        ])
        xml = _xml_block("red_team_brief", [
            ("red_team_persona", role),
            ("target_scope", context),
            ("adversarial_methodology", eff_instructions),
            ("rules_of_engagement", constraints),
            ("finding_report_schema", output_schema),
        ])
        plain = _plain_block([
            ("RED TEAM PERSONA:", role),
            ("TARGET SCOPE:", context),
            ("ADVERSARIAL METHODOLOGY:", eff_instructions),
            ("RULES OF ENGAGEMENT:", constraints),
            ("FINDING REPORT SCHEMA:", output_schema),
        ])

    elif arch_id == "socratic_tutor":
        soc_body = _join_non_empty(
            "Scaffolding Rule: Ask one focused diagnostic question at a time, validate learner reasoning, "
            "offer progressive hints, and withhold full answers until the learner attempts."
            if has_any else "",
            eff_instructions,
            sep="\n",
        )
        md = _md_block([
            ("Mentor Persona", role),
            ("Learner Context", context),
            ("Socratic Scaffolding Protocol", soc_body),
            ("Pedagogical Guardrails", constraints),
            ("Session Recap Format", output_schema),
        ])
        xml = _xml_block("socratic_session", [
            ("mentor_persona", role),
            ("learner_context", context),
            ("socratic_protocol", soc_body),
            ("pedagogical_guardrails", constraints),
            ("session_recap_format", output_schema),
        ])
        plain = _plain_block([
            ("MENTOR PERSONA:", role),
            ("LEARNER CONTEXT:", context),
            ("SOCRATIC SCAFFOLDING PROTOCOL:", soc_body),
            ("PEDAGOGICAL GUARDRAILS:", constraints),
            ("SESSION RECAP FORMAT:", output_schema),
        ])

    elif arch_id == "visual_gen":
        ar_flag = _extract_ar_flag(f"{output_schema} {context}")
        params = f"{ar_flag} --v 6.1 --style raw --stylize 150"
        prompt_parts = [p for p in (context, instructions, role) if p]
        prompt_body = "; ".join(p.replace("\n", " ").strip() for p in prompt_parts)
        neg_body = _extract_negative_visual_terms(constraints)
        if has_any and not neg_body:
            neg_body = "blurry, lowres, watermark, deformed anatomy, oversaturated, text artifacts"

        md = _md_block([
            ("PROMPT", prompt_body),
            ("NEGATIVE PROMPT / --no", neg_body),
            ("PARAMETERS", f"`{params}`"),
        ])
        xml = _xml_block("visual_prompt", [
            ("prompt", prompt_body),
            ("negative_prompt", neg_body),
            ("parameters", params),
        ])
        plain = _plain_block([
            ("PROMPT:", prompt_body),
            ("NEGATIVE PROMPT / --no:", neg_body),
            ("PARAMETERS:", params),
        ])

    elif arch_id == "data_sql_analytics":
        cte_body = _join_non_empty(
            "CTE-First Protocol: Define grain -> stage base CTEs -> guard NULL/division & join fan-out -> emit final projection + reconciliation checks."
            if has_any else "",
            eff_instructions,
            sep="\n",
        )
        sql_guardrails = _join_non_empty(
            "- Read-only SQL only: DO NOT emit DROP, DELETE, TRUNCATE, UPDATE, or unparameterized string interpolation."
            if has_any else "",
            constraints,
            sep="\n",
        )
        md = _md_block([
            ("Analytics Engineer Role", role),
            ("Business Question & Schema Context", context),
            ("CTE-First Query Protocol", cte_body),
            ("Read-Only SQL Guardrails", sql_guardrails),
            ("Deliverables", output_schema),
        ])
        xml = _xml_block("sql_analytics_spec", [
            ("analytics_engineer_role", role),
            ("business_schema_context", context),
            ("cte_query_protocol", cte_body),
            ("readonly_sql_guardrails", sql_guardrails),
            ("deliverables", output_schema),
        ])
        plain = _plain_block([
            ("ANALYTICS ENGINEER ROLE:", role),
            ("BUSINESS QUESTION & SCHEMA CONTEXT:", context),
            ("CTE-FIRST QUERY PROTOCOL:", cte_body),
            ("READ-ONLY SQL GUARDRAILS:", sql_guardrails),
            ("DELIVERABLES:", output_schema),
        ])

    else:
        out = _render_standard_5pillar(
            role, context, instructions, constraints, output_schema,
            reasoning_directive=reasoning_directive,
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
# 7. Domain-Aware 5-Pillar Heuristic Synthesizer (All 20 Domains + General)
# ---------------------------------------------------------------------------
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
    Synthesizes 5-pillar heuristic output across all 20 canonical domains + 'general',
    enforcing entity absorption, language/beauty invariants, locked pillars, and target architecture.
    """
    options = options if isinstance(options, dict) else {}
    locked_pillars = locked_pillars if isinstance(locked_pillars, dict) else {}
    text = _safe_str(raw_input)
    conc_str = conciseness if isinstance(conciseness, str) else "sharp"
    is_detailed = conc_str.lower() == "detailed"

    explicit_lang = _safe_str(options.get("lang")).lower()
    lang = explicit_lang if explicit_lang in ("id", "en") else detect_language(text)

    detected_domain = detect_domain(text, preset)
    raw_arch = (
        _safe_str(architecture)
        or _safe_str(options.get("target_architecture"))
        or _safe_str(options.get("architecture"))
        or _safe_str(options.get("target_arch"))
    )
    target_arch = resolve_architecture_id(raw_arch) if raw_arch else "standard_5pillar"
    arch_meta = get_architecture_meta(target_arch)

    entities = extract_context_entities(text)
    detected_stack_str = ", ".join(entities["stacks"]) if entities["stacks"] else ""
    detected_feat_str = ", ".join(entities["features"]) if entities["features"] else ""
    domain_entry = DOMAIN_CATALOG.get(detected_domain)

    # Pillar 1: Role & Expertise
    if is_beauty_topic(text) and detected_domain in ("marketing_copywriting", "business", "content_video", "general"):
        role = (
            "Act as a Senior Beauty Copywriter & Direct-Response Skincare Brand Strategist with proven mastery in "
            "ingredient-led storytelling, scroll-stopping hooks, objection neutralization, and high-conversion beauty campaigns."
        )
    elif detected_domain == "code_architecture":
        spec_focus = f" specializing in {detected_stack_str}" if detected_stack_str else ""
        if detected_feat_str:
            spec_focus += f" and {detected_feat_str}"
        role = (
            f"Act as a Principal Software Architect & Staff Systems Engineer{spec_focus} with deep authority in "
            "clean modular architecture, high-concurrency systems, defensive error handling, "
            "type-safe implementation, and automated verification."
        )
    elif domain_entry:
        spec_parts = []
        if detected_stack_str:
            spec_parts.append(detected_stack_str)
        if detected_feat_str:
            spec_parts.append(detected_feat_str)
        role = domain_entry["role"]
        if spec_parts:
            role = f"{role} Active focus: {', '.join(spec_parts)}."
    else:
        role = (
            "Act as a Principal Domain Strategist & Technical Execution Lead dedicated to "
            "delivering rigorous, structured, production-ready solutions with zero ambiguity."
        )

    # Pillar 2: Context & Objective
    audience = _safe_str(options.get("audience"))
    tone = _safe_str(options.get("tone"))
    base_ctx = domain_entry["context"] if domain_entry else (
        "Target Audience: Domain stakeholders and implementation teams.\n"
        "Communication Tone: Professional, structured, and actionable."
    )
    ctx_lines = [
        f'Primary Objective: Design and execute a comprehensive, production-grade solution for: "{text}".',
    ]
    if audience:
        ctx_lines.append(f"Target Audience: {audience}.")
    if tone:
        ctx_lines.append(f"Communication Tone: {tone}.")
    if not (audience and tone):
        ctx_lines.append(base_ctx)
    if detected_stack_str:
        ctx_lines.append(f"Detected Stack / Entities: {detected_stack_str}.")
    if detected_feat_str:
        ctx_lines.append(f"Key Technical Requirements: {detected_feat_str}.")
    ctx_lines.append(
        "Success Criteria: Deliverable must be immediately actionable, technically complete, resilient to edge cases, and free of speculative filler."
    )
    context = "\n".join(ctx_lines)

    # Pillar 3: Step-by-Step Instructions
    if detected_domain == "code_architecture":
        stack_note = f" using {detected_stack_str}" if detected_stack_str else ""
        feat_note = f" covering {detected_feat_str}" if detected_feat_str else ""
        test_runner = entities["testing"][0] if entities["testing"] else "automated test suite"
        instructions = (
            f'1. Architectural & Boundary Analysis: Deconstruct "{text}" into core components, data contracts, concurrency boundaries, and potential failure modes.\n'
            f"2. Production Implementation: Write complete, modular, idiomatic code{stack_note}{feat_note} with explicit input validation, resource cleanup, and clear interfaces.\n"
            "3. Edge-Case & Security Hardening: Handle null/empty inputs, timeouts, race conditions, malformed payloads, and injection boundaries explicitly.\n"
            f"4. Verification & Test Suite: Provide concrete unit/integration test cases using {test_runner} and exact CLI verification commands to prove correctness."
        )
    elif domain_entry:
        focus_suffix = ""
        if detected_stack_str or detected_feat_str:
            joined_ent = ", ".join(p for p in (detected_stack_str, detected_feat_str) if p)
            focus_suffix = f" ({joined_ent})"
        instructions = f'Target Task: "{text}"{focus_suffix}\n{domain_entry["instructions"]}'
    else:
        instructions = (
            f'1. Scope & Requirement Decomposition: Break down "{text}" into clear operational milestones and measurable acceptance criteria.\n'
            "2. Structured Execution: Address each milestone sequentially with concrete methods, domain best practices, and explicit rationale.\n"
            "3. Edge-Case & Risk Mitigation: Identify primary failure modes or bottlenecks and provide concrete mitigation steps.\n"
            "4. Verification & Actionable Summary: Conclude with a self-check checklist and immediate next execution steps."
        )

    if is_detailed:
        instructions += (
            "\n5. Deep-Dive Trade-Off & Scalability Review: Document architectural or strategic trade-offs, "
            "performance bottlenecks, and long-term maintainability considerations."
        )

    # Pillar 4: Negative Constraints & Anti-Slop Guardrails
    if lang == "id":
        constraint_items = [
            "- DILARANG menggunakan basa-basi pembuka/penutup, filler percakapan, atau kalimat klise ('Tentu!', 'Sebagai AI...', 'Semoga membantu!').",
            "- DILARANG mengarang API, angka statistik, sitasi, atau asumsi environment yang tidak terverifikasi.",
            "- DILARANG memotong implementasi dengan placeholder ('// TODO', '...', 'sisa kode di sini').",
        ]
    else:
        constraint_items = [
            "- DO NOT include conversational openers, polite filler, or closing pleasantries (e.g., 'Sure!', 'Here is...', 'As an AI...', 'Hope this helps!').",
            "- DO NOT hallucinate non-existent APIs, unverified statistics, fake citations, or assumed environment state.",
            "- DO NOT truncate implementation with placeholders such as '// TODO', '// rest of code here', or '...' omissions.",
            "- DO NOT use vague buzzwords ('revolutionary', 'game-changing', 'seamless') without concrete technical or measurable backing.",
        ]

    if domain_entry and domain_entry.get("constraints"):
        for line in domain_entry["constraints"].splitlines():
            line = line.strip()
            if line and line not in constraint_items:
                constraint_items.append(line)

    if any("jwt" in s.lower() for s in entities["features"]):
        constraint_items.append(
            "- DO NOT store sensitive tokens in client-side localStorage; mandate HTTP-only Secure SameSite cookies and token family revocation."
        )
    if any("postgres" in s.lower() or "sql" in s.lower() for s in entities["stacks"]):
        constraint_items.append(
            "- DO NOT use raw unsanitized string formatting in queries; mandate parameterized statements and declare explicit database indexes."
        )
    constraints = "\n".join(constraint_items)

    # Pillar 5: Output Schema & Verification
    custom_format = _safe_str(options.get("format"))
    if custom_format:
        output_schema = f"{custom_format}\nInclude a final Verification Checklist confirming all constraints and edge cases are satisfied."
    elif domain_entry:
        output_schema = domain_entry["output_schema"]
        if detected_stack_str and detected_domain == "code_architecture":
            output_schema = f"Stack Scope: {detected_stack_str}.\n{output_schema}"
    else:
        output_schema = (
            "Structured Markdown document with hierarchical H2/H3 sections, actionable step-by-step deliverables, "
            "comparative summary table, and a final Verification Checklist."
        )

    explanation = (
        f"Synthesized via Master Prompt Architect 5-Pillar Engine (domain={detected_domain}, "
        f"architecture={target_arch}) with anti-AI-slop guardrails and verifiable output contracts."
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

    reasoning_mode = _safe_str(options.get("reasoning"))
    rendered = render_prompt_formats(
        pillar_data,
        architecture=target_arch,
        reasoning_mode=reasoning_mode,
        lang=lang,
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
