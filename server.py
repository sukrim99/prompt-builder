#!/usr/bin/env python3
"""
Master Prompt Architect - Local Development Server & Antigravity CLI Bridge
Multi-threaded ThreadingHTTPServer with unified health/status endpoints,
zero-friction Antigravity CLI subprocess execution, and deep 5-pillar heuristic engine.
"""

import os
import sys
import json
import time
import shutil
import subprocess
import re
import urllib.parse
import threading
import weakref
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import webbrowser
from datetime import datetime, timezone
import gzip

DIRECTORY = os.path.dirname(os.path.abspath(__file__))
if DIRECTORY not in sys.path:
    sys.path.insert(0, DIRECTORY)

import prompt_catalog

IS_FROZEN = bool(getattr(sys, "frozen", False))


def get_asset_dir() -> str:
    """Returns bundled static asset directory (_MEIPASS when frozen, else DIRECTORY)."""
    if getattr(sys, "frozen", False):
        return getattr(sys, "_MEIPASS", DIRECTORY)
    return DIRECTORY


def get_data_dir() -> str:
    """Returns writable user data directory (%LOCALAPPDATA%/PromptBuilder when frozen, else DIRECTORY)."""
    if getattr(sys, "frozen", False):
        base = os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
        path = os.path.join(base, "PromptBuilder")
        os.makedirs(path, exist_ok=True)
        return path
    return DIRECTORY


ASSET_DIR = get_asset_dir()
DATA_DIR = get_data_dir()
SUBPROCESS_CREATION_FLAGS = subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0

# Dynamic CLI discovery & cache
_CLI_CACHE = {
    "checked_at": 0,
    "path": None,
    "version": None,
    "available": False
}
CLI_CACHE_TTL = 30  # seconds
CLI_NEGATIVE_CACHE_TTL = 3  # seconds

# Compact JSON Schema enforced via `agy --output-format json --json-schema`
_PILLAR_JSON_SCHEMA = json.dumps(
    {
        "type": "object",
        "properties": {
            "role": {"type": "string"},
            "context": {"type": "string"},
            "instructions": {"type": "string"},
            "constraints": {"type": "string"},
            "output_schema": {"type": "string"},
            "explanation": {"type": "string"},
        },
        "required": ["role", "context", "instructions", "constraints", "output_schema", "explanation"],
    },
    separators=(",", ":"),
)

# Security & Concurrency limits
MAX_POST_BODY_BYTES = 256 * 1024  # 256 KB max payload
_CLI_SEMAPHORE = threading.BoundedSemaphore(value=2)
_MODEL_NAME_RE = re.compile(r'^[a-zA-Z0-9._:/-]{1,64}$')

# Static File Security Allowlist & Safe MIME Mapping
ALLOWED_STATIC_EXTENSIONS = {
    '.html', '.css', '.js', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.ico', '.woff2', '.map'
}

STATIC_MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.map': 'application/json; charset=utf-8',
}

LOOPBACK_ORIGIN_REGEX = re.compile(
    r'^https?://(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$',
    re.IGNORECASE
)


def client_accepts_gzip(accept_encoding: str) -> bool:
    """Checks if client explicitly accepts gzip compression (accounting for q=0 and quality values)."""
    if not accept_encoding:
        return False
    for part in accept_encoding.split(','):
        part = part.strip().lower()
        if part.startswith('gzip'):
            if re.search(r';\s*q\s*=\s*0(?:\.0+)?(?:\s*;|$)', part):
                return False
            return True
        if part.startswith('*'):
            if re.search(r';\s*q\s*=\s*0(?:\.0+)?(?:\s*;|$)', part):
                return False
            return True
    return False


def resolve_safe_static_path(req_path: str, directory: str):
    """
    Safely resolves and validates a static file request against directory traversal,
    hidden files, NTFS alternate data streams, control characters, and Windows path
    canonicalization bypasses (trailing dots, spaces, 8.3 aliases).
    Returns resolved absolute path if valid and allowed, or None if forbidden/invalid.
    """
    if not req_path:
        return None

    unquoted = urllib.parse.unquote(req_path)
    clean = unquoted.split('?', 1)[0].split('#', 1)[0]

    # Reject null bytes, control characters, and NTFS alternate data streams / drive letters
    if any(ord(c) < 32 for c in clean) or ':' in clean:
        return None

    # Map root or trailing slash to index.html
    if clean in ('', '/'):
        rel = 'index.html'
    else:
        rel = clean.lstrip('/\\')
        if rel.endswith('/') or rel.endswith('\\'):
            rel = rel + 'index.html'

    raw_segments = [p for p in rel.replace('\\', '/').split('/') if p]
    if not raw_segments:
        parts = ['index.html']
    else:
        parts = []
        for p in raw_segments:
            # Block 8.3 short names containing '~'
            if '~' in p:
                return None
            stripped = p.rstrip('. ')
            # If segment was only dots/spaces (e.g. '..', '...', '. ') or starts with dot (hidden file)
            if not stripped or stripped.startswith('.'):
                return None
            parts.append(stripped)

    directory_real = os.path.realpath(directory)
    try:
        resolved_path = os.path.realpath(os.path.join(directory_real, *parts))
    except (ValueError, OSError):
        return None

    # Chroot containment check (must be inside directory_real and not directory_real itself)
    try:
        common = os.path.commonpath([directory_real, resolved_path])
        if common != directory_real or resolved_path == directory_real:
            return None
    except (ValueError, OSError):
        return None

    # Handle directory request
    if os.path.isdir(resolved_path):
        resolved_path = os.path.realpath(os.path.join(resolved_path, 'index.html'))
        if not os.path.isfile(resolved_path):
            return None

    # Block dotfiles / hidden files in any path segment of the resolved path
    try:
        rel_from_root = os.path.relpath(resolved_path, directory_real)
    except ValueError:
        return None
    for seg in rel_from_root.replace('\\', '/').split('/'):
        if seg.startswith('.'):
            return None

    # Extension allowlist check
    _, ext = os.path.splitext(resolved_path)
    if ext.lower() not in ALLOWED_STATIC_EXTENSIONS:
        return None

    return resolved_path


def find_antigravity_cli():
    """Mencari lokasi binary agy.exe / antigravity.exe di sistem Windows."""
    # 1. Cek dari PATH global via shutil.which
    for cmd_name in ("agy", "agy.exe", "antigravity", "antigravity.exe"):
        which_path = shutil.which(cmd_name)
        if which_path and os.path.isfile(which_path):
            return which_path

    # 2. Cek lokasi standar instalasi Antigravity CLI di Windows
    possible_paths = [
        os.path.expandvars(r"%LOCALAPPDATA%\agy\bin\agy.exe"),
        os.path.expanduser(r"~\AppData\Local\agy\bin\agy.exe"),
        os.path.expandvars(r"%USERPROFILE%\AppData\Local\agy\bin\agy.exe"),
        r"C:\Users\darma\AppData\Local\agy\bin\agy.exe",
        os.path.expandvars(r"%LOCALAPPDATA%\Programs\agy\agy.exe"),
        os.path.expandvars(r"%LOCALAPPDATA%\Programs\Antigravity IDE\bin\agy.exe"),
        os.path.expandvars(r"%USERPROFILE%\.local\bin\agy.exe"),
    ]

    for p in possible_paths:
        if p and os.path.isfile(p):
            return p

    return None


_CLI_LOCK = threading.Lock()


def probe_antigravity_cli(force=False):
    """
    Memeriksa ketersediaan dan versi agy.exe dengan caching TTL 30 detik (3 detik untuk cache negatif).
    Mengembalikan dict: {available: bool, path: str|None, version: str|None}
    """
    now = time.time()
    ttl = CLI_CACHE_TTL if _CLI_CACHE["available"] else CLI_NEGATIVE_CACHE_TTL
    if not force and (now - _CLI_CACHE["checked_at"] < ttl):
        return _CLI_CACHE

    with _CLI_LOCK:
        now = time.time()
        ttl = CLI_CACHE_TTL if _CLI_CACHE["available"] else CLI_NEGATIVE_CACHE_TTL
        if not force and (now - _CLI_CACHE["checked_at"] < ttl):
            return _CLI_CACHE

        cli_path = find_antigravity_cli()
        if not cli_path:
            _CLI_CACHE.update({
                "checked_at": now,
                "path": None,
                "version": None,
                "available": False
            })
            return _CLI_CACHE

        try:
            proc = subprocess.run(
                [cli_path, "--version"],
                stdin=subprocess.DEVNULL,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=10,
                creationflags=SUBPROCESS_CREATION_FLAGS
            )
            if proc.returncode == 0:
                version_str = (proc.stdout or proc.stderr or "").strip()
                _CLI_CACHE.update({
                    "checked_at": now,
                    "path": cli_path,
                    "version": version_str if version_str else "active",
                    "available": True
                })
            else:
                _CLI_CACHE.update({
                    "checked_at": now,
                    "path": cli_path,
                    "version": None,
                    "available": False
                })
        except Exception:
            _CLI_CACHE.update({
                "checked_at": now,
                "path": cli_path,
                "version": None,
                "available": False
            })

        return _CLI_CACHE


# Inisialisasi awal CLI discovery cache
try:
    probe_antigravity_cli()
except Exception:
    pass


def _try_parse_dict(candidate):
    """Helper internal untuk mem-parse string JSON dengan sanitasi trailing comma dan strict=False fallback."""
    if not candidate or not isinstance(candidate, str):
        return None
    candidate = candidate.strip()
    cleaned = re.sub(r',\s*([\]}])', r'\1', candidate)
    for text_variant in (candidate, cleaned):
        for strict_mode in (True, False):
            try:
                parsed = json.loads(text_variant, strict=strict_mode)
                if isinstance(parsed, dict):
                    return parsed
            except Exception:
                pass
    return None


def _unwrap_cli_envelope(parsed):
    """Unwraps CLI JSON envelope objects (e.g. {'status':'SUCCESS','structured_output':{...}}) if needed."""
    if not isinstance(parsed, dict):
        return parsed
    pillar_keys = {"role", "persona", "role_expertise", "instructions", "task", "workflow_steps", "context"}
    if not (pillar_keys & set(parsed.keys())):
        for env_key in ("structured_output", "result", "response", "content", "output", "text", "message", "data"):
            inner = parsed.get(env_key)
            if isinstance(inner, dict):
                if pillar_keys & set(inner.keys()):
                    return inner
                nested = _unwrap_cli_envelope(inner)
                if isinstance(nested, dict) and (pillar_keys & set(nested.keys())):
                    return nested
            elif isinstance(inner, str) and inner.strip():
                unwrapped = parse_json_from_text(inner)
                if isinstance(unwrapped, dict) and (pillar_keys & set(unwrapped.keys())):
                    return unwrapped
    return parsed


def parse_json_from_text(text):
    """
    Mengekstrak blok JSON dari teks respons LLM secara tangguh:
    1. Coba json.loads langsung (termasuk unwrap CLI JSON envelope jika ada)
    2. Coba markdown code block ```json ... ```
    3. Coba parsing bracket seimbang { ... }
    4. Bersihkan trailing commas sebelum } atau ]
    """
    if not text or not isinstance(text, str):
        return None

    cleaned_text = text.strip()

    # 1. Coba langsung
    direct = _try_parse_dict(cleaned_text)
    if direct is not None:
        return _unwrap_cli_envelope(direct)

    # 2. Coba blok markdown ```json ... ``` atau ``` ... ```
    code_block_match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", cleaned_text, re.IGNORECASE)
    if code_block_match:
        candidate = code_block_match.group(1).strip()
        parsed_block = _try_parse_dict(candidate)
        if parsed_block is not None:
            return _unwrap_cli_envelope(parsed_block)

    # 3. Coba cari kurung kurawal seimbang atau terluar
    first_brace = cleaned_text.find('{')
    last_brace = cleaned_text.rfind('}')
    if first_brace != -1 and last_brace != -1 and last_brace > first_brace:
        candidate = cleaned_text[first_brace:last_brace + 1]
        parsed_brace = _try_parse_dict(candidate)
        if parsed_brace is not None:
            return _unwrap_cli_envelope(parsed_brace)

    return None


def _safe_str(val):
    """Safely extracts stripped string or returns empty string for non-string types."""
    if isinstance(val, str):
        return val.strip()
    return ""


def _coerce_pillar_text(val):
    """Normalizes parsed LLM JSON pillar values (str/list/dict) into multiline text; rejects bool/None."""
    if val is None or isinstance(val, bool):
        return ""
    if isinstance(val, str):
        return val.strip()
    if isinstance(val, list):
        lines = []
        for item in val:
            if item is None or isinstance(item, bool):
                continue
            text = _coerce_pillar_text(item) if isinstance(item, (str, list, dict)) else str(item).strip()
            if text:
                lines.append(text)
        return "\n".join(lines)
    if isinstance(val, dict):
        lines = []
        for k, v in val.items():
            if v is None or isinstance(v, bool):
                continue
            key_str = str(k).strip()
            val_str = _coerce_pillar_text(v) if isinstance(v, (str, list, dict)) else str(v).strip()
            if key_str and val_str:
                lines.append(f"{key_str}: {val_str}")
            elif val_str:
                lines.append(val_str)
        return "\n".join(lines)
    return ""


def _build_agy_cmd(
    cli_bin,
    prompt_text,
    model_arg="",
    include_effort=True,
    effort_level="low",
    output_format=None,
    json_schema=None,
):
    """Builds Antigravity CLI argv, omitting --effort whenever --model is specified."""
    cmd = [cli_bin, "-p", prompt_text, "--disable-slash-commands"]
    valid_effort = effort_level if effort_level in ("low", "medium", "high") else "low"
    if include_effort and not model_arg:
        cmd.extend(["--effort", valid_effort])
    if model_arg:
        cmd.extend(["--model", model_arg])
    if output_format:
        cmd.extend(["--output-format", output_format])
    if json_schema:
        cmd.extend(["--json-schema", json_schema])
    return cmd


def _normalize_target_lang(raw_lang, raw_input):
    """Normalizes explicit language preference or falls back to language detection on raw_input."""
    cleaned = _safe_str(raw_lang).lower()
    if cleaned in ("id", "indonesian", "bahasa indonesia", "indo"):
        return "id"
    if cleaned in ("en", "english", "inggris"):
        return "en"
    if cleaned:
        return cleaned
    return prompt_catalog.detect_language(raw_input)


def _build_reasoning_directive(reasoning_mode, reasoning_policy):
    """Translates reasoning setting into concrete Pillar 3 structural directives unless strip_cot is active."""
    if reasoning_policy == "strip_cot":
        return ""
    mode = _safe_str(reasoning_mode).lower()
    if mode == "cot":
        return (
            "REASONING DIRECTIVE (cot — Chain-of-Thought): Structure Pillar 3 ('instructions') with explicit "
            "step-by-step analytical reasoning stages — decompose sub-problems, trace intermediate logic/calculations, "
            "and verify assumptions at each stage before synthesizing the final answer."
        )
    if mode == "first_principles":
        return (
            "REASONING DIRECTIVE (first_principles): Structure Pillar 3 ('instructions') to strip away conventions, "
            "identify fundamental domain axioms, invariants, and root constraints, and reconstruct the solution from "
            "first principles with explicit causal justification."
        )
    if mode == "critic":
        return (
            "REASONING DIRECTIVE (critic — Adversarial Self-Critique): Structure Pillar 3 ('instructions') as a "
            "Draft -> Adversarial Self-Critique -> Hardened Refinement loop that stress-tests the initial draft "
            "against edge cases, failure modes, and counterarguments before emitting the final output."
        )
    if mode == "direct":
        return (
            "REASONING DIRECTIVE (direct): Structure Pillar 3 ('instructions') as crisp, execution-first imperative "
            "steps with zero exploratory preamble or internal deliberation scaffolding."
        )
    return ""


def _build_conciseness_directive(conciseness):
    """Translates conciseness setting ('sharp' vs 'detailed') into concrete length and depth rules."""
    mode = _safe_str(conciseness).lower()
    if mode == "detailed":
        return (
            "CONCISENESS & DEPTH RULE (detailed): Write deep, thorough 5–7 actionable steps in Pillar 3 covering "
            "edge cases, architectural/strategic trade-offs, concrete domain examples, and a comprehensive "
            "verification rubric in Pillar 5."
        )
    return (
        "CONCISENESS & DEPTH RULE (sharp): Keep every pillar ultra-dense, imperative, and high-signal — "
        "3–4 tight, high-impact steps in Pillar 3, zero filler prose, sharp bulleted guardrails in Pillar 4, "
        "and a compact, unambiguous schema in Pillar 5."
    )


def _is_effort_conflict_stderr(stderr_text):
    low = (stderr_text or "").lower()
    return any(tok in low for tok in ("--effort", "conflicts with --effort", "not supported for model"))


def _is_unknown_schema_flag_stderr(stderr_text):
    low = (stderr_text or "").lower()
    return "--json-schema" in low or "--output-format" in low or "-json-schema" in low or "-output-format" in low


VALID_AGY_MODELS = (
    "gemini-4-neon-high",
    "gemini-4-neon-xhigh",
    "gemini-4-neon-medium",
    "gemini-4-neon-low",
    "gemini-4-argon-medium",
    "gemini-4-argon-high",
    "gemini-4-argon-low",
    "gemini-4-hydrogen-high",
    "gemini-4-hydrogen-xhigh",
    "gemini-4-hydrogen-medium",
    "gemini-4-hydrogen-low",
    "gemini-pro-orchestrator-neon",
    "gemini-pro-orchestrator-g1-pro",
    "gemini-3.8-flash-high",
    "gemini-3.8-flash-medium",
    "gemini-3.8-flash-low",
    "claude-opus-5-5-low",
    "claude-opus-5-5-medium",
    "claude-opus-5-5-high",
    "claude-sonnet-5-5-low",
    "claude-sonnet-5-5-medium",
    "claude-sonnet-5-5-high",
    "gpt-oss-120b-medium",
)
_VALID_AGY_MODEL_SET = frozenset(VALID_AGY_MODELS)
_CLOUD_ONLY_MODEL_PREFIXES = ("gemini-2.5", "gemini-2.0", "gemini-1.5", "gpt-4", "gpt-3.5", "claude-3")
_MODEL_ALIAS_FAMILIES = (
    (("gemini-neon", "gemini-4-neon", "neon"), "gemini-4-neon", "low", ("low", "medium", "high", "xhigh")),
    (("gemini-argon", "gemini-4-argon", "argon"), "gemini-4-argon", "medium", ("low", "medium", "high")),
    (("gemini-hydrogen", "gemini-4-hydrogen", "hydrogen"), "gemini-4-hydrogen", "medium", ("low", "medium", "high", "xhigh")),
    (("gemini-flash", "gemini-3-8-flash", "flash"), "gemini-3.8-flash", "low", ("low", "medium", "high")),
    (("claude-sonnet", "claude-sonnet-5-5", "sonnet"), "claude-sonnet-5-5", "medium", ("low", "medium", "high")),
    (("claude-opus", "claude-opus-5-5", "opus"), "claude-opus-5-5", "medium", ("low", "medium", "high")),
    (("gpt-oss", "gpt-oss-120b", "oss"), "gpt-oss-120b", "medium", ("medium",)),
)


def resolve_agy_model_name(raw_model: str) -> str:
    """Resolves shorthand/fuzzy/cloud model names into canonical agy CLI IDs (or '' for Auto CLI)."""
    if not isinstance(raw_model, str):
        return ""
    cleaned = raw_model.strip()
    if not cleaned:
        return ""
    low = cleaned.lower()
    if low in _VALID_AGY_MODEL_SET:
        return low
    if "/" in low or any(low.startswith(prefix) for prefix in _CLOUD_ONLY_MODEL_PREFIXES):
        return ""
    norm = re.sub(r"[\s._]+", "-", low).strip("-")
    for aliases, canonical_prefix, default_tier, valid_tiers in _MODEL_ALIAS_FAMILIES:
        if norm in aliases:
            return f"{canonical_prefix}-{default_tier}"
        for tier in valid_tiers:
            suffix = f"-{tier}"
            if norm.endswith(suffix) and norm[:-len(suffix)] in aliases:
                return f"{canonical_prefix}-{tier}"
    return cleaned


def _is_invalid_model_stderr(stderr_text):
    low = (stderr_text or "").lower()
    return any(tok in low for tok in (
        "invalid model",
        "unknown model",
        "model not found",
        "not found",
        "unsupported model",
        "no such model",
    ))


def _is_quota_error_stderr(stderr_text):
    low = (stderr_text or "").lower()
    return any(tok in low for tok in (
        "quota",
        "rate limit",
        "rate_limit",
        "exhausted",
        "capacity",
        "resource_exhausted",
        "429",
    ))


def sanitize_locked_pillars(raw_locked):
    """
    Sanitizes locked_pillars input so that only non-empty strings are accepted.
    Filters out booleans (True/False), None, numbers, lists, or malformed data structures.
    """
    if not isinstance(raw_locked, dict):
        return {}
    sanitized = {}
    valid_keys = ("role", "context", "instructions", "constraints", "output_schema", "output")
    for key, val in raw_locked.items():
        norm_key = "output_schema" if key == "output" else key
        if norm_key in ("role", "context", "instructions", "constraints", "output_schema"):
            if isinstance(val, str) and val.strip():
                sanitized[norm_key] = val.strip()
    return sanitized


def render_prompt_formats(pillar_data, architecture="standard_5pillar", reasoning_mode="", lang="en", options=None):
    """
    Menghasilkan 3 varian render (Markdown, XML, Plain) dari 5 pilar prompt
    sesuai arsitektur prompt target (default: exact legacy 'standard_5pillar').
    """
    return prompt_catalog.render_prompt_formats(
        pillar_data,
        architecture=architecture,
        reasoning_mode=reasoning_mode,
        lang=lang,
        options=options,
    )


def extract_context_entities(text):
    """
    Ekstraksi entitas kunci teknis berbasis word-boundary (zero substring false positives).
    """
    return prompt_catalog.extract_context_entities(text)


def generate_heuristic_fallback(
    raw_input,
    preset="general",
    format_mode="markdown",
    conciseness="sharp",
    options=None,
    architecture=None,
):
    """
    Embedded Native Python 5-Pillar Heuristic Generator (20 canonical domains + 27 architectures).
    """
    opts = options if isinstance(options, dict) else {}
    locked_pillars = sanitize_locked_pillars(opts.get("locked_pillars"))
    return prompt_catalog.build_heuristic_prompt(
        raw_input=raw_input,
        preset=preset,
        format_mode=format_mode,
        conciseness=conciseness,
        options=opts,
        architecture=architecture,
        locked_pillars=locked_pillars,
    )


class AppRequestHandler(SimpleHTTPRequestHandler):
    """
    HTTP Request Handler untuk Master Prompt Architect.
    Mendukung CORS, file statis, /api/health, /api/status, /api/generate, dan /api/test.
    """

    def __init__(self, *args, **kwargs):
        self._vary_headers = {'Origin'}
        self.headers = None
        super().__init__(*args, directory=get_asset_dir(), **kwargs)

    def end_headers(self):
        # Strict dynamic CORS for loopback origins
        headers = getattr(self, 'headers', None)
        origin = headers.get('Origin', '') if headers else ''
        if origin and LOOPBACK_ORIGIN_REGEX.match(origin.strip()):
            self.send_header('Access-Control-Allow-Origin', origin.strip())
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, HEAD')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')

        # Always send combined Vary header (including Origin and optionally Accept-Encoding)
        vary_items = getattr(self, '_vary_headers', None)
        if vary_items is None:
            vary_items = {'Origin'}
        else:
            vary_items.add('Origin')
        self.send_header('Vary', ', '.join(sorted(vary_items)))

        # HTTP Defense-in-Depth Security Headers
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'SAMEORIGIN')
        self.send_header('Referrer-Policy', 'strict-origin-when-cross-origin')
        super().end_headers()

    def do_OPTIONS(self):
        """Menangani CORS Pre-flight."""
        self.send_response(204)
        self.end_headers()

    def do_HEAD(self):
        """Menangani HEAD requests."""
        parsed_url = urllib.parse.urlsplit(self.path)
        clean_path = parsed_url.path
        if clean_path == '/favicon.ico':
            self.send_response(204)
            self.send_header('Content-Type', 'image/x-icon')
            self.send_header('Content-Length', '0')
            self.send_header('Cache-Control', 'public, max-age=86400')
            self.end_headers()
            return

        if clean_path in ('/api/health', '/api/status'):
            self.handle_api_health()
            return

        if clean_path == '/api/history':
            self.handle_api_history_get()
            return

        resolved = resolve_safe_static_path(clean_path, get_asset_dir())
        if not resolved:
            self.send_error_json("Akses berkas ditolak.", status_code=403)
            return

        if not os.path.isfile(resolved):
            self.send_error(404, "File not found")
            return

        self.serve_static_file(resolved, is_head=True)

    def do_GET(self):
        """Menangani GET requests."""
        parsed_url = urllib.parse.urlsplit(self.path)
        clean_path = parsed_url.path

        # Clean route for favicon to eliminate 404 errors
        if clean_path == '/favicon.ico':
            self.send_response(204)
            self.send_header('Content-Type', 'image/x-icon')
            self.send_header('Content-Length', '0')
            self.send_header('Cache-Control', 'public, max-age=86400')
            self.end_headers()
            return

        if clean_path in ('/api/health', '/api/status'):
            self.handle_api_health()
            return

        if clean_path == '/api/history':
            self.handle_api_history_get()
            return

        # Canonicalize & validate static file against Windows bypass and directory traversal
        resolved = resolve_safe_static_path(clean_path, get_asset_dir())
        if not resolved:
            self.send_error_json("Akses berkas ditolak.", status_code=403)
            return

        if not os.path.isfile(resolved):
            self.send_error(404, "File not found")
            return

        self.serve_static_file(resolved, is_head=False)

    def serve_static_file(self, resolved_path: str, is_head: bool = False):
        """Melayani file statis dengan dukungan Gzip compression dan caching."""
        try:
            with open(resolved_path, 'rb') as f:
                content = f.read()
        except Exception:
            self.send_error(404, "File not found")
            return

        ext = os.path.splitext(resolved_path)[1].lower()
        content_type = STATIC_MIME_TYPES.get(ext, 'application/octet-stream')
        accept_encoding = self.headers.get('Accept-Encoding', '') if self.headers else ''
        use_gzip = client_accepts_gzip(accept_encoding) and len(content) > 1024

        if not hasattr(self, '_vary_headers'):
            self._vary_headers = {'Origin'}
        self._vary_headers.add('Accept-Encoding')

        self.send_response(200)
        self.send_header('Content-Type', content_type)
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')

        if use_gzip:
            compressed = gzip.compress(content)
            self.send_header('Content-Encoding', 'gzip')
            self.send_header('Content-Length', str(len(compressed)))
            self.end_headers()
            if not is_head and self.command != 'HEAD':
                self.wfile.write(compressed)
        else:
            self.send_header('Content-Length', str(len(content)))
            self.end_headers()
            if not is_head and self.command != 'HEAD':
                self.wfile.write(content)

    def do_POST(self):
        """Menangani POST requests."""
        parsed_url = urllib.parse.urlsplit(self.path)
        clean_path = parsed_url.path

        try:
            content_length = int(self.headers.get('Content-Length', 0))
            if content_length < 0:
                self.send_error_json("Header Content-Length tidak valid.", status_code=400)
                return
            if content_length > MAX_POST_BODY_BYTES:
                self.send_error_json("Ukuran payload melebihi batas 256 KB.", status_code=413)
                return
        except (ValueError, TypeError):
            self.send_error_json("Header Content-Length tidak valid.", status_code=400)
            return

        post_data = self.rfile.read(content_length)

        try:
            body = json.loads(post_data.decode('utf-8', errors='replace'))
        except Exception:
            body = {}

        if not isinstance(body, dict):
            self.send_error_json("Payload harus berupa JSON object.", status_code=400)
            return

        if clean_path == '/api/generate':
            self.handle_api_generate(body)
        elif clean_path == '/api/test':
            self.handle_api_test(body)
        elif clean_path == '/api/history':
            self.handle_api_history_post(body)
        else:
            self.send_error(404, "Endpoint not found")

    def handle_api_health(self):
        """
        GET /api/health & GET /api/status:
        Mengembalikan status server dan probe Antigravity CLI lokal secara akurat.
        """
        probe = probe_antigravity_cli()
        response_data = {
            "status": "ok",
            "ok": True,
            "antigravity_cli": probe["available"],
            "antigravity_available": probe["available"],
            "has_antigravity": probe["available"],
            "cli_path": probe["path"],
            "cli_version": probe["version"],
            "version": probe["version"],
            "available_models": list(VALID_AGY_MODELS),
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        self.send_json_response(response_data)

    def handle_api_history_get(self):
        """
        GET /api/history:
        Mengembalikan daftar riwayat prompt dari history.json untuk sinkronisasi omnichannel.
        """
        history_file = os.path.join(get_data_dir(), "history.json")
        try:
            import telegram_bot
            items = telegram_bot.read_history(history_file)
        except Exception:
            import tempfile
            if not os.path.isfile(history_file):
                alt_path = os.path.join(tempfile.gettempdir(), "prompt_builder_history.json")
                if os.path.isfile(alt_path):
                    history_file = alt_path
            items = []
            if os.path.isfile(history_file):
                for _ in range(5):
                    try:
                        with open(history_file, "r", encoding="utf-8") as f:
                            loaded = json.load(f)
                            if isinstance(loaded, list):
                                items = loaded
                                break
                    except Exception:
                        time.sleep(0.02)

        self.send_json_response({"success": True, "ok": True, "history": items, "count": len(items)})

    def handle_api_history_post(self, body):
        """
        POST /api/history:
        Menambahkan atau menyinkronkan item riwayat ke history.json.
        """
        body = body if isinstance(body, dict) else {}
        item = body.get("item") if isinstance(body.get("item"), dict) else body
        if not isinstance(item, dict) or not item:
            self.send_error_json("Item riwayat tidak valid.", status_code=400)
            return

        history_file = os.path.join(get_data_dir(), "history.json")
        try:
            import telegram_bot
            saved = telegram_bot.save_to_history(history_file, item)
        except Exception:
            if not item.get("id"):
                item["id"] = int(time.time() * 1000)
            if not item.get("date"):
                item["date"] = datetime.now().strftime("%d/%m/%Y, %H.%M")
            saved = item

        self.send_json_response({"success": True, "ok": True, "item": saved})

    def handle_api_generate(self, body):
        """
        POST /api/generate:
        Mendukung payload baru (raw_input, raw_idea, preset, format_mode, conciseness, options)
        dan payload legacy (prompt, audience, tone, format).
        Menjalankan agy.exe secara langsung dengan bypass guardrails agar bebas latensi sub-agent,
        atau otomatis fallback ke embedded heuristic engine saat offline/gagal.
        """
        body = body if isinstance(body, dict) else {}
        raw_input = body.get('raw_input') or body.get('raw_idea') or body.get('prompt') or ''
        raw_input = raw_input.strip() if isinstance(raw_input, str) else ''

        if not raw_input:
            self.send_error_json("Prompt input kosong.", status_code=400)
            return

        preset = prompt_catalog.resolve_preset_id(body.get('preset', 'general'))
        format_mode = _safe_str(body.get('format_mode')) or 'markdown'
        conciseness = _safe_str(body.get('conciseness')) or 'sharp'
        raw_model_arg = (body.get('model') or '').strip() if isinstance(body.get('model'), str) else ''
        if raw_model_arg and not _MODEL_NAME_RE.match(raw_model_arg):
            self.send_error_json("Format nama model tidak valid.", status_code=400)
            return
        model_arg = resolve_agy_model_name(raw_model_arg)

        options = dict(body.get('options')) if isinstance(body.get('options'), dict) else {}
        raw_locked = body.get('locked_pillars') or options.get('locked_pillars') or {}
        locked_pillars = sanitize_locked_pillars(raw_locked)
        options['locked_pillars'] = locked_pillars

        # Extract and sanitize full personalization & generation settings into options
        for opt_key in ('audience', 'tone', 'format', 'lang', 'reasoning'):
            val = _safe_str(body.get(opt_key)) or _safe_str(options.get(opt_key))
            if val:
                options[opt_key] = val
            elif opt_key in options:
                options[opt_key] = ""

        for opt_key in ('user_profile', 'custom_constraints'):
            val = _coerce_pillar_text(body.get(opt_key)) or _coerce_pillar_text(options.get(opt_key))
            if val:
                options[opt_key] = val
            elif opt_key in options:
                options[opt_key] = ""

        raw_effort = (_safe_str(body.get('effort')) or _safe_str(options.get('effort'))).lower()
        effort_level = raw_effort if raw_effort in ('low', 'medium', 'high') else 'medium'

        raw_target_pillar = (_safe_str(body.get('target_pillar')) or _safe_str(options.get('target_pillar'))).lower()
        target_pillar = ""
        if raw_target_pillar in ('role', 'context', 'instructions', 'constraints', 'output', 'output_schema'):
            target_pillar = 'output_schema' if raw_target_pillar == 'output' else raw_target_pillar

        raw_existing = body.get('existing_pillars') or options.get('existing_pillars') or {}
        existing_pillars = sanitize_locked_pillars(raw_existing)

        raw_arch = (
            _safe_str(body.get('target_architecture'))
            or _safe_str(body.get('architecture'))
            or _safe_str(body.get('target_arch'))
            or _safe_str(options.get('target_architecture'))
            or _safe_str(options.get('architecture'))
            or _safe_str(options.get('target_arch'))
        )
        target_architecture = prompt_catalog.resolve_architecture_id(raw_arch)
        arch_spec = prompt_catalog.PROMPT_ARCHITECTURES[target_architecture]
        target_lang = _normalize_target_lang(options.get('lang'), raw_input)

        probe = probe_antigravity_cli()
        if not probe.get("available") and (probe.get("path") or not probe.get("checked_at")):
            probe = probe_antigravity_cli(force=True)
        cli_bin = probe.get("path") if probe.get("available") else None

        # Baseline heuristic fallback (juga digunakan untuk melengkapi pilar jika respons parsial)
        heuristic_baseline = generate_heuristic_fallback(
            raw_input,
            preset,
            format_mode,
            conciseness,
            options,
            architecture=target_architecture,
        )
        baseline_pillars = heuristic_baseline["prompt"]
        detected_domain = heuristic_baseline["detected_domain"]
        architecture_meta = heuristic_baseline["architecture_meta"]

        if not cli_bin:
            heuristic_baseline["fallback_code"] = "cli_not_found"
            heuristic_baseline["fallback_reason"] = "Antigravity CLI binary (agy.exe) tidak ditemukan di sistem."
            self.send_json_response(heuristic_baseline)
            return

        locked_instruction = ""
        if locked_pillars:
            locked_instruction = (
                f"\nLOCKED PILLARS (DO NOT MODIFY OR CONTRADICT THESE; ALIGN ALL OTHER PILLARS TO THEM):\n"
                f"{json.dumps(locked_pillars, ensure_ascii=False)}\n"
            )

        # Explicit output language directive (eliminates conflict between UI lang setting and raw input language)
        if target_lang == "id":
            output_language_directive = (
                "OUTPUT LANGUAGE: Bahasa Indonesia "
                "(seluruh 5 pilar wajib ditulis dalam Bahasa Indonesia yang natural dan presisi)"
            )
        else:
            output_language_directive = (
                "OUTPUT LANGUAGE: English "
                "(all 5 pillars MUST be written in precise, natural English)"
            )

        # Personalization & User Profile block
        personalization_lines = []
        if options.get("audience"):
            personalization_lines.append(f"- Target Audience: {options['audience']}")
        if options.get("tone"):
            personalization_lines.append(f"- Tone & Voice: {options['tone']}")
        if options.get("user_profile"):
            personalization_lines.append(f"- User Profile & Background: {options['user_profile']}")
        if options.get("custom_constraints"):
            personalization_lines.append(f"- Custom User Constraints / Guardrails: {options['custom_constraints']}")

        personalization_block = ""
        if personalization_lines:
            personalization_block = (
                "\nPERSONALIZATION & USER PROFILE (MANDATORY — TAILOR EVERY PILLAR TO THESE PARAMETERS):\n"
                + "\n".join(personalization_lines)
                + "\n- Explicitly tailor persona (Pillar 1), vocabulary & framing (Pillar 2), examples & workflow (Pillar 3), "
                "non-negotiable guardrails (Pillar 4), and output structure (Pillar 5) to these personal parameters. "
                "Never ignore or dilute any of them.\n"
            )

        # Reasoning & Conciseness structural directives
        reasoning_directive = _build_reasoning_directive(
            options.get("reasoning"),
            arch_spec["reasoning_policy"],
        )
        conciseness_directive = _build_conciseness_directive(conciseness)
        directive_lines = [conciseness_directive]
        if reasoning_directive:
            directive_lines.append(reasoning_directive)
        behavioral_directives_block = "\n" + "\n".join(directive_lines) + "\n"

        # Single-Pillar AI Regeneration context block
        single_pillar_block = ""
        if target_pillar:
            other_pillars = {k: v for k, v in existing_pillars.items() if k != target_pillar}
            previous_target_draft = existing_pillars.get(target_pillar, "")
            sp_lines = [
                f"\nSINGLE-PILLAR REGENERATION MODE (TARGET PILLAR: '{target_pillar}'):",
                f"- Focus on crafting a deeply personalized, significantly upgraded version of Pillar '{target_pillar}'.",
                "- Stay 100% coherent with the other 4 pillars (matching domain entities, language, tone, and constraints).",
                "- Still output all 6 JSON fields so the response satisfies the required schema (preserve locked/other pillars verbatim when provided).",
            ]
            if other_pillars:
                sp_lines.append(
                    f"- LOCKED CONTEXT (OTHER 4 PILLARS): {json.dumps(other_pillars, ensure_ascii=False)}"
                )
            if previous_target_draft:
                sp_lines.append(
                    f"- PREVIOUS DRAFT OF '{target_pillar}' TO UPGRADE & REPLACE: "
                    f"{json.dumps(previous_target_draft, ensure_ascii=False)}"
                )
            single_pillar_block = "\n".join(sp_lines) + "\n"

        # Architecture-conditional hard rules injected into CLI synthesis prompt (8 curated architectures)
        arch_rule_lines = []
        if arch_spec["reasoning_policy"] == "strip_cot":
            arch_rule_lines.append(
                "- HARD CoT BAN (strip_cot): STRICTLY FORBIDDEN to include 'think step-by-step', 'Chain-of-Thought', "
                "'show your reasoning', or '<thinking>' tags anywhere across all 5 pillars."
            )
        if target_architecture == "standard_5pillar":
            arch_rule_lines.append(
                "- UNIVERSAL 5-PILLAR RULE: Craft a balanced, portable 5-pillar structure that performs reliably across all major AI models."
            )
        elif target_architecture == "openai_gpt":
            arch_rule_lines.append(
                "- CHATGPT INSTRUCTIONS-FIRST RULE: Use literal, unambiguous instructions-first structure with concrete boundaries and exact output format."
            )
        elif target_architecture == "claude_anthropic":
            arch_rule_lines.append(
                "- CLAUDE CALM CLARITY RULE: Anchor rich grounding context first, write calm rationale-driven directives (avoid aggressive ALL-CAPS shouting), and include clear success criteria."
            )
        elif target_architecture == "gemini_structured":
            arch_rule_lines.append(
                "- GEMINI CONTEXT-FIRST RULE: Place reference context and verified facts first, keep tasks strictly grounded in context, and enforce explicit anti-hallucination rules."
            )
        elif target_architecture == "openai_reasoning":
            arch_rule_lines.append(
                "- OPENAI REASONING RULE: Keep specifications minimalist, direct, and goal-first; rely on internal reasoning with sharp constraints and acceptance criteria."
            )
        elif target_architecture == "deepseek_r1":
            arch_rule_lines.append(
                "- DEEPSEEK R1 ZERO-SHOT RULE: Write a compact zero-shot single user-turn specification without few-shot clutter or separate system-prompt overhead."
            )
        elif target_architecture == "coding_agent":
            arch_rule_lines.append(
                "- CODING AGENT RULE: Enforce Read -> Minimal Surgical Diffs -> Automated CLI Verification workflow; inspect invariants first and forbid placeholder TODOs."
            )
        elif target_architecture == "visual_gen":
            arch_rule_lines.append(
                "- IMAGE AI RULE: Provide concrete visual descriptors (subject, composition, lighting, lens/style), clean negative exclusions, and aspect ratio hints."
            )
        arch_rule_lines.append(
            "- HUMAN READABILITY RULE: Write clean, scannable natural language free of cryptic internal codenames so the user can easily review and verify the prompt before using it."
        )

        arch_rules_block = ""
        if arch_rule_lines:
            arch_rules_block = "\nARCHITECTURE-SPECIFIC HARD RULES:\n" + "\n".join(arch_rule_lines) + "\n"

        step_range = "5–7" if _safe_str(conciseness).lower() == "detailed" else "3–4"
        pillar3_spec = (
            "  3. 'instructions': Concrete, declarative requirements and deliverables (NO step-by-step CoT phrasing) covering execution, edge cases, and verification.\n"
            if arch_spec["reasoning_policy"] == "strip_cot"
            else f"  3. 'instructions': Concrete, numbered workflow ({step_range} steps tailored to the active reasoning & conciseness directives) covering execution, edge cases, and verification.\n"
        )

        # Sertakan kata kunci bypass ("langsung", "skip optimasi", "no-refine", "execute directly")
        # agar sesi CLI tidak memicu sub-agent prompt-refiner atau tool call eksternal.
        cli_prompt = (
            "[DIRECT EXECUTION / langsung / skip optimasi / no-refine / tanpa optimasi / execute directly — "
            "DO NOT call any tools, MCP servers, or subagents. Respond immediately in a single turn with raw JSON only.]\n\n"
            "You are the Master Prompt Architect. Analyze the following raw concept and author a truly custom, "
            "high-precision, production-grade 5-pillar master prompt.\n\n"
            f"{output_language_directive}\n"
            f"DOMAIN PRESET: {preset} (detected: {detected_domain})\n"
            f"TARGET ARCHITECTURE: {target_architecture} ({arch_spec['label']})\n"
            f"REASONING POLICY: {arch_spec['reasoning_policy']}\n"
            f"ARCHITECTURE GUIDANCE: {arch_spec['llm_guidance']}\n"
            f"FORMAT MODE: {format_mode}\n"
            f"CONCISENESS: {conciseness}\n"
            f"RAW CONCEPT: \"{raw_input}\"\n"
            f"OPTIONS: {json.dumps(options, ensure_ascii=False)}\n"
            f"{personalization_block}"
            f"{behavioral_directives_block}"
            f"{locked_instruction}"
            f"{single_pillar_block}"
            f"{arch_rules_block}\n"
            "ANTI-TEMPLATE & PERSONALIZATION REQUIREMENTS:\n"
            "- ANTI-TEMPLATE RULE: STRICTLY FORBIDDEN to copy, recycle, or paraphrase generic preset skeletons or boilerplate checklists. "
            "Every single pillar MUST be custom-authored from scratch around the user's exact topic, named entities, personal context, and active settings.\n"
            "- DECONSTRUCT INTENT: Identify Primary Goal, Implicit Technical/Domain Assumptions, and Blindspots from RAW CONCEPT.\n"
            "- ABSORB CONTEXT: Absorb 100% of the user's specific technologies, libraries, entities, audience, tone, profile, and custom constraints across all 5 pillars.\n"
            "- FORBIDDEN generic filler instructions (e.g. 'follow best practices', 'analyze requirements', 'apply security', 'lakukan best practice').\n"
            "- Every step in Pillar 3 MUST explicitly reference the concrete modules, artifacts, frameworks, or domain entities tied directly to the user's concept.\n"
            "- Pillar 4 MUST include specific technical/domain guardrails and any custom user constraints.\n"
            "- Pillar 5 MUST define a concrete output structure or real file/deliverable schema tailored to this task (never a generic placeholder format).\n"
            "- Deconstruct into 5 distinct, deep, production-ready pillars strictly following OUTPUT LANGUAGE above:\n"
            "  1. 'role': Specific expert persona with deep domain authority tailored to the user's topic and profile (never generic AI assistant tropes).\n"
            "  2. 'context': Operational context, target audience, tone/framing, business/technical objective, and concrete success criteria.\n"
            f"{pillar3_spec}"
            "  4. 'constraints': Strict negative constraints, custom user guardrails, anti-hallucination rules, and anti-AI-slop rules.\n"
            "  5. 'output_schema': Exact output structure specification and verification checklist.\n"
            "  6. 'explanation': Brief 1-2 sentence architectural rationale.\n"
            "- Respond ONLY with a valid JSON object matching this exact schema (no markdown fences, no preamble):\n"
            "{\n"
            '  "role": "...",\n'
            '  "context": "...",\n'
            '  "instructions": "...",\n'
            '  "constraints": "...",\n'
            '  "output_schema": "...",\n'
            '  "explanation": "..."\n'
            "}"
        )

        acquired = _CLI_SEMAPHORE.acquire(timeout=15)
        if not acquired:
            heuristic_baseline["fallback_code"] = "cli_busy"
            heuristic_baseline["fallback_reason"] = "Antigravity CLI sedang memproses antrean lain (maksimum 2 proses paralel)."
            self.send_json_response(heuristic_baseline)
            return

        start_time = time.time()
        try:
            run_cwd = os.environ.get("TEMP") or os.environ.get("TMP") or DIRECTORY
            use_effort = not bool(model_arg)
            use_structured = True

            def _run_generate(cmd_argv):
                return subprocess.run(
                    cmd_argv,
                    stdin=subprocess.DEVNULL,
                    cwd=run_cwd,
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    timeout=150,
                    creationflags=SUBPROCESS_CREATION_FLAGS
                )

            cmd = _build_agy_cmd(
                cli_bin,
                cli_prompt,
                model_arg=model_arg,
                include_effort=use_effort,
                effort_level=effort_level,
                output_format="json",
                json_schema=_PILLAR_JSON_SCHEMA,
            )
            proc = _run_generate(cmd)

            # Defensive fallback for older agy versions without --output-format / --json-schema
            if proc.returncode == 2 and use_structured and _is_unknown_schema_flag_stderr(proc.stderr):
                use_structured = False
                cmd = _build_agy_cmd(
                    cli_bin,
                    cli_prompt,
                    model_arg=model_arg,
                    include_effort=use_effort,
                    effort_level=effort_level,
                )
                proc = _run_generate(cmd)

            # Auto-retry once without --effort when model rejects --effort=low
            if proc.returncode != 0 and use_effort and _is_effort_conflict_stderr(proc.stderr):
                use_effort = False
                cmd = _build_agy_cmd(
                    cli_bin,
                    cli_prompt,
                    model_arg=model_arg,
                    include_effort=False,
                    output_format="json" if use_structured else None,
                    json_schema=_PILLAR_JSON_SCHEMA if use_structured else None,
                )
                proc = _run_generate(cmd)

            effective_model_used = model_arg or "default"
            initial_model_arg = model_arg
            was_invalid_model = False
            initial_short_err = ""

            # Auto-failover to default CLI model when explicit --model fails
            if proc.returncode != 0 and model_arg:
                init_err_lines = (proc.stderr or "").strip().splitlines()
                initial_short_err = init_err_lines[-1] if init_err_lines else f"exit code {proc.returncode}"
                was_invalid_model = _is_invalid_model_stderr(f"{proc.stderr or ''}\n{proc.stdout or ''}")
                cmd = _build_agy_cmd(
                    cli_bin,
                    cli_prompt,
                    model_arg="",
                    include_effort=False,
                    output_format="json" if use_structured else None,
                    json_schema=_PILLAR_JSON_SCHEMA if use_structured else None,
                )
                proc = _run_generate(cmd)
                if proc.returncode == 0:
                    effective_model_used = "default (auto-fallback)"

            # Auto-failover to fast flash model on quota/rate-limit/capacity exhaustion
            if (
                proc.returncode != 0
                and initial_model_arg != "gemini-3.8-flash-low"
                and _is_quota_error_stderr(f"{proc.stderr or ''}\n{proc.stdout or ''}")
            ):
                cmd = _build_agy_cmd(
                    cli_bin,
                    cli_prompt,
                    model_arg="gemini-3.8-flash-low",
                    include_effort=False,
                    output_format="json" if use_structured else None,
                    json_schema=_PILLAR_JSON_SCHEMA if use_structured else None,
                )
                proc = _run_generate(cmd)
                if proc.returncode == 0:
                    effective_model_used = "gemini-3.8-flash-low (quota-fallback)"

            elapsed_sec = round(time.time() - start_time, 2)

            raw_output = (proc.stdout or "").strip()
            parsed_json = parse_json_from_text(raw_output)

            if parsed_json and isinstance(parsed_json, dict):
                def _pick_coerced(*keys):
                    for k in keys:
                        if k in parsed_json:
                            val = _coerce_pillar_text(parsed_json[k])
                            if val:
                                return val
                    return ""

                role = _pick_coerced("role", "role_expertise", "persona")
                context = _pick_coerced("context", "context_objective")
                instructions = _pick_coerced("instructions", "workflow_steps", "task")
                constraints = _pick_coerced("constraints", "negative_constraints")
                output_schema = _pick_coerced("output_schema", "outputSchema", "output_format", "format")
                explanation = _pick_coerced("explanation", "tip") or "Prompt synthesized via local Antigravity CLI (5-Pillar Engine)."

                # Validasi bahwa minimal role, instructions, atau target_pillar benar-benar terisi
                target_pillar_val = {
                    "role": role,
                    "context": context,
                    "instructions": instructions,
                    "constraints": constraints,
                    "output_schema": output_schema,
                }.get(target_pillar, "")
                if role or instructions or (target_pillar and target_pillar_val):
                    def _pick_final(key, llm_val, base_val):
                        if target_pillar and key == target_pillar:
                            if isinstance(llm_val, str) and llm_val.strip():
                                return llm_val.strip()
                            return base_val
                        val = locked_pillars.get(key)
                        if isinstance(val, str) and val.strip():
                            return val.strip()
                        if target_pillar and key != target_pillar:
                            existing_val = existing_pillars.get(key)
                            if isinstance(existing_val, str) and existing_val.strip():
                                return existing_val.strip()
                        if isinstance(llm_val, str) and llm_val.strip():
                            return llm_val.strip()
                        return base_val

                    final_out_schema = _pick_final("output_schema", output_schema, baseline_pillars["output_schema"])
                    pillar_data = {
                        "role": _pick_final("role", role, baseline_pillars["role"]),
                        "context": _pick_final("context", context, baseline_pillars["context"]),
                        "instructions": _pick_final("instructions", instructions, baseline_pillars["instructions"]),
                        "constraints": _pick_final("constraints", constraints, baseline_pillars["constraints"]),
                        "output_schema": final_out_schema,
                        "output_format": final_out_schema,
                        "outputSchema": final_out_schema,
                        "explanation": explanation,
                        "tip": explanation
                    }

                    rendered = render_prompt_formats(
                        pillar_data,
                        architecture=target_architecture,
                        reasoning_mode=_safe_str(options.get("reasoning")),
                        lang=target_lang,
                        options=options,
                    )

                    response_data = {
                        "success": True,
                        "ok": True,
                        "engine": "antigravity_cli",
                        "model_used": effective_model_used,
                        "elapsed_sec": elapsed_sec,
                        "target_architecture": target_architecture,
                        "detected_domain": detected_domain,
                        "architecture_meta": architecture_meta,
                        "prompt": pillar_data,
                        "data": {
                            **pillar_data,
                            "persona": pillar_data["role"],
                            "task": pillar_data["instructions"],
                            "format": pillar_data["output_schema"]
                        },
                        "rendered": rendered
                    }
                    if target_pillar:
                        response_data["target_pillar"] = target_pillar
                    self.send_json_response(response_data)
                    return

            # Jika parsing JSON gagal atau respons tidak memiliki pilar valid, gunakan heuristic baseline
            err_detail = (proc.stderr or "").strip().splitlines()
            short_err = err_detail[-1] if err_detail else f"exit code {proc.returncode}"
            err_combined = f"{proc.stderr or ''}\n{proc.stdout or ''}"
            if initial_model_arg and proc.returncode != 0 and (was_invalid_model or _is_invalid_model_stderr(err_combined)):
                display_model = raw_model_arg or initial_model_arg
                reason_err = initial_short_err or short_err
                heuristic_baseline["fallback_code"] = "cli_invalid_model"
                heuristic_baseline["fallback_reason"] = (
                    f"Model '{display_model}' tidak valid atau tidak dikenali Antigravity CLI ({reason_err}). "
                    "Kosongkan kolom Model untuk menggunakan model default CLI."
                )
            else:
                heuristic_baseline["fallback_code"] = "cli_parse_error"
                heuristic_baseline["fallback_reason"] = f"Respons Antigravity CLI tidak dapat diparse sebagai JSON ({short_err})."
            self.send_json_response(heuristic_baseline)

        except subprocess.TimeoutExpired:
            heuristic_baseline["fallback_code"] = "cli_timeout"
            heuristic_baseline["note"] = "Antigravity CLI timed out after 150s; generated via native heuristic fallback."
            heuristic_baseline["fallback_reason"] = "Waktu tunggu Antigravity CLI habis (melebihi 150 detik)."
            self.send_json_response(heuristic_baseline)

        except Exception as e:
            heuristic_baseline["fallback_code"] = "cli_exec_error"
            heuristic_baseline["note"] = f"Antigravity CLI exception ({str(e)}); generated via native heuristic fallback."
            heuristic_baseline["fallback_reason"] = f"Kendala eksekusi CLI: {str(e)}"
            self.send_json_response(heuristic_baseline)

        finally:
            _CLI_SEMAPHORE.release()

    def handle_api_test(self, body):
        """
        POST /api/test:
        Mengeksekusi Master Prompt secara langsung dengan Antigravity CLI untuk uji coba real-time.
        """
        body = body if isinstance(body, dict) else {}
        raw_prompt = body.get('prompt', '')
        prompt = raw_prompt.strip() if isinstance(raw_prompt, str) else ''
        if not prompt:
            self.send_error_json("Prompt uji kosong.", status_code=400)
            return

        raw_model_arg = (body.get('model') or '').strip() if isinstance(body.get('model'), str) else ''
        if raw_model_arg and not _MODEL_NAME_RE.match(raw_model_arg):
            self.send_error_json("Format nama model tidak valid.", status_code=400)
            return
        model_arg = resolve_agy_model_name(raw_model_arg)

        probe = probe_antigravity_cli()
        if not probe.get("available") and (probe.get("path") or not probe.get("checked_at")):
            probe = probe_antigravity_cli(force=True)
        cli_bin = probe.get("path") if probe.get("available") else None

        if not cli_bin:
            self.send_json_response({
                "ok": False,
                "success": False,
                "error_type": "server_offline",
                "error": "Antigravity CLI offline atau tidak ditemukan di sistem untuk uji langsung."
            }, status_code=200)
            return

        acquired = _CLI_SEMAPHORE.acquire(timeout=5)
        if not acquired:
            self.send_json_response({
                "ok": False,
                "success": False,
                "error_type": "server_busy",
                "error": "Antigravity CLI sedang sibuk memproses antrean lain. Silakan coba kembali."
            }, status_code=200)
            return

        direct_prompt = (
            "[DIRECT EXECUTION / langsung / skip optimasi / no-refine / tanpa optimasi / execute directly — "
            "Respond directly to the prompt below without invoking prompt-refiner or approval gates.]\n\n"
            f"{prompt}"
        )

        try:
            use_effort = not bool(model_arg)
            cmd = _build_agy_cmd(cli_bin, direct_prompt, model_arg=model_arg, include_effort=use_effort)
            proc = subprocess.run(
                cmd,
                stdin=subprocess.DEVNULL,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=120,
                creationflags=SUBPROCESS_CREATION_FLAGS
            )
            if proc.returncode != 0 and use_effort and _is_effort_conflict_stderr(proc.stderr):
                cmd = _build_agy_cmd(cli_bin, direct_prompt, model_arg=model_arg, include_effort=False)
                proc = subprocess.run(
                    cmd,
                    stdin=subprocess.DEVNULL,
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    timeout=120,
                    creationflags=SUBPROCESS_CREATION_FLAGS
                )

            output = (proc.stdout or "").strip()
            if not output and proc.stderr:
                output = f"[STDERR]\n{proc.stderr.strip()}"

            if proc.returncode == 0 and output:
                self.send_json_response({
                    "ok": True,
                    "success": True,
                    "engine": f"Antigravity CLI (Local - {probe.get('version', 'active')})",
                    "output": output
                })
            else:
                raw_err = output or f"Antigravity CLI exited with code {proc.returncode}"
                is_offline = any(term in raw_err.lower() for term in [
                    "offline", "connection refused", "econnrefused", "daemon not running",
                    "cannot connect", "network unreachable", "server unavailable"
                ])
                self.send_json_response({
                    "ok": False,
                    "success": False,
                    "error_type": "server_offline" if is_offline else "execution_error",
                    "error": f"Server Antigravity offline: {raw_err}" if is_offline else raw_err
                }, status_code=200)

        except subprocess.TimeoutExpired:
            self.send_json_response({
                "ok": False,
                "success": False,
                "error_type": "model_timeout",
                "error": "Eksekusi model timeout (melebihi batas 120 detik). Mohon coba prompt yang lebih spesifik atau periksa koneksi model."
            }, status_code=200)

        except Exception as e:
            self.send_json_response({
                "ok": False,
                "success": False,
                "error_type": "system_error",
                "error": f"Gagal mengeksekusi prompt: {str(e)}"
            }, status_code=200)

        finally:
            _CLI_SEMAPHORE.release()

    def send_json_response(self, data, status_code=200):
        """Mengirim respons JSON standar dengan Gzip compression jika didukung."""
        raw_bytes = json.dumps(data, indent=2, ensure_ascii=False).encode('utf-8')
        accept_encoding = self.headers.get('Accept-Encoding', '') if self.headers else ''
        use_gzip = client_accepts_gzip(accept_encoding) and len(raw_bytes) > 1024

        if not hasattr(self, '_vary_headers'):
            self._vary_headers = {'Origin'}
        self._vary_headers.add('Accept-Encoding')

        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')

        if use_gzip:
            compressed = gzip.compress(raw_bytes)
            self.send_header('Content-Encoding', 'gzip')
            self.send_header('Content-Length', str(len(compressed)))
            self.end_headers()
            if self.command != 'HEAD':
                self.wfile.write(compressed)
        else:
            self.send_header('Content-Length', str(len(raw_bytes)))
            self.end_headers()
            if self.command != 'HEAD':
                self.wfile.write(raw_bytes)

    def send_error_json(self, message, status_code=400):
        """Mengirim respons error JSON terstruktur dengan HTTP status code yang valid."""
        self.send_json_response({
            "ok": False,
            "success": False,
            "error": message
        }, status_code=status_code)


class ThreadedServer(ThreadingHTTPServer):
    """
    Multi-threaded HTTP Server.
    Memungkinkan request static file dan API concurrent tanpa terblokir oleh CLI subprocess.
    """
    daemon_threads = True
    allow_reuse_address = True


_STOP_LOCK = threading.Lock()
_STOPPED_SERVERS = weakref.WeakSet()


def _maybe_start_telegram(actual_port: int, start_telegram: bool = False):
    """Starts the optional Telegram bot background thread pointed at the live local port."""
    if start_telegram or os.environ.get("ENABLE_TELEGRAM_BOT") == "1":
        try:
            import telegram_bot
            tg_config = telegram_bot.BotConfig.from_env()
            tg_config.api_url = f"http://127.0.0.1:{actual_port}/api/generate"
            tg_config.history_file = os.path.join(get_data_dir(), "history.json")
            telegram_bot.start_bot_background(tg_config)
        except Exception as tg_err:
            print(f"[WARN] Gagal menyalakan background Telegram Bot: {tg_err}")


def start_background_server(port: int = 8080, start_telegram: bool = False):
    """
    Starts ThreadedServer on a daemon thread without calling os.chdir() or opening a browser.
    Tries port..port+19 when port > 0; falls back to OS ephemeral port 0 if occupied or port == 0.
    Returns (httpd, actual_port, thread).
    """
    httpd = None
    if port and port > 0:
        for p in range(port, port + 20):
            try:
                httpd = ThreadedServer(("127.0.0.1", p), AppRequestHandler)
                break
            except OSError:
                continue

    if httpd is None:
        httpd = ThreadedServer(("127.0.0.1", 0), AppRequestHandler)

    actual_port = httpd.server_address[1]
    thread = threading.Thread(
        target=httpd.serve_forever,
        kwargs={"poll_interval": 0.2},
        name="PromptBuilderHTTP",
        daemon=True,
    )
    thread.start()
    _maybe_start_telegram(actual_port, start_telegram=start_telegram)
    return httpd, actual_port, thread


def stop_background_server(httpd):
    """Idempotently and safely shuts down and closes a background ThreadedServer."""
    if httpd is None:
        return
    with _STOP_LOCK:
        try:
            if httpd in _STOPPED_SERVERS:
                return
            _STOPPED_SERVERS.add(httpd)
        except TypeError:
            pass
    try:
        httpd.shutdown()
    except Exception:
        pass
    try:
        httpd.server_close()
    except Exception:
        pass


def run_server(port=8080, open_browser=True, start_telegram=False):
    """Menjalankan HTTP Server multi-threaded."""
    os.chdir(DIRECTORY)
    server = None
    actual_port = port

    for p in range(port, port + 20):
        try:
            server = ThreadedServer(("127.0.0.1", p), AppRequestHandler)
            actual_port = p
            break
        except OSError:
            continue

    if not server:
        print(f"[ERROR] Tidak dapat menemukan port kosong antara {port} dan {port + 19}.")
        sys.exit(1)

    url = f"http://localhost:{actual_port}"
    probe = probe_antigravity_cli(force=True)

    print("=" * 64)
    print("  Master Prompt Architect v2.5 — Enterprise Prompt Studio")
    print("=" * 64)
    print(f"  Studio URL      : {url}")
    print(f"  Workspace Root  : {DIRECTORY}")
    print(f"  Server Engine   : Multi-threaded (ThreadingHTTPServer)")
    print(f"  Antigravity CLI : {'ACTIVE (' + str(probe['version']) + ')' if probe['available'] else 'OFFLINE (5-Pillar Heuristic Engine Active)'}")
    if probe['available']:
        print(f"  CLI Binary Path : {probe['path']}")
    print(f"  API Endpoints   : GET  /api/health | GET  /api/status | GET /api/history")
    print(f"                    POST /api/generate | POST /api/test | POST /api/history")
    print("=" * 64)
    print("  Tekan Ctrl+C untuk menghentikan server dengan aman.")
    print()

    # Optional Telegram Bot background runner
    _maybe_start_telegram(actual_port, start_telegram=start_telegram)

    if open_browser and os.environ.get("PROMPT_BUILDER_NO_BROWSER") != "1":
        try:
            webbrowser.open_new_tab(url)
        except Exception:
            pass

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[INFO] Menghentikan server Master Prompt Architect...")
        server.server_close()
        sys.exit(0)


if __name__ == "__main__":
    port_arg = 8080
    no_browser = "--no-browser" in sys.argv
    with_telegram = "--telegram" in sys.argv or "--with-telegram" in sys.argv
    for arg in sys.argv[1:]:
        if arg.isdigit():
            port_arg = int(arg)
            break
    run_server(port=port_arg, open_browser=not no_browser, start_telegram=with_telegram)
