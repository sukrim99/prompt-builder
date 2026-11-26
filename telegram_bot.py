"""
Master Prompt Architect - Telegram Bot Omnichannel Service
Connects Telegram messaging directly to the Prompt Builder 5-Pillar Engine.

Features:
- Long Polling service (no public IP / ngrok required, runs locally on Windows).
- Whitelist authorization check (ALLOWED_CHAT_IDS) to protect local resources.
- HTTP Bridge to local Prompt Builder server (POST /api/generate).
- Autonomous failover to internal 5-pillar heuristic engine if web server is offline.
- HTML-based mobile formatting with one-tap copy code blocks.
- Smart message chunking to respect Telegram's 4,096 character limit.
- History persistence to history.json and web app sync.
- Interactive commands (/start, /help, /preset, /mode, /status) and Inline Keyboards.
"""

import os
import sys
import json
import time
import re
import html
import urllib.request
import urllib.parse
import urllib.error
import threading
import signal
from typing import Dict, Any, List, Set, Optional, Tuple

# Base directory
DIRECTORY = os.path.dirname(os.path.abspath(__file__))
if DIRECTORY not in sys.path:
    sys.path.insert(0, DIRECTORY)

# Import local server modules for failover and utilities
try:
    import server
except ImportError:
    server = None

try:
    import prompt_catalog
except ImportError:
    prompt_catalog = None


def load_env(filepath: Optional[str] = None) -> Dict[str, str]:
    """
    Parses key-value pairs from a .env file.
    Respects comments, whitespace, and quoted values without external libraries.
    """
    env_vars: Dict[str, str] = {}
    if not filepath:
        filepath = os.path.join(DIRECTORY, ".env")

    if not os.path.isfile(filepath):
        return env_vars

    try:
        with open(filepath, "r", encoding="utf-8", errors="replace") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#"):
                    continue
                if "=" in line:
                    key, val = line.split("=", 1)
                    key = key.strip()
                    val = val.strip()
                    # Strip single or double quotes
                    if len(val) >= 2 and ((val[0] == '"' and val[-1] == '"') or (val[0] == "'" and val[-1] == "'")):
                        val = val[1:-1]
                    env_vars[key] = val
    except Exception as e:
        print(f"[WARN] Gagal membaca berkas .env ({filepath}): {e}")

    return env_vars


def normalize_api_url(url: str) -> str:
    """Normalizes the API URL to always point to /api/generate."""
    raw = (url or "").strip().rstrip("/")
    if not raw:
        return "http://127.0.0.1:8080/api/generate"
    if raw.endswith("/api/generate"):
        return raw
    if raw.endswith("/api"):
        return f"{raw}/generate"
    return f"{raw}/api/generate"


class BotConfig:
    """Configuration container for Telegram Prompt Bot."""

    def __init__(
        self,
        token: str,
        allowed_chat_ids: Optional[Set[int]] = None,
        api_url: str = "http://127.0.0.1:8080/api/generate",
        history_file: Optional[str] = None,
        poll_timeout: int = 30,
    ):
        self.token = (token or "").strip()
        self.allowed_chat_ids: Set[int] = allowed_chat_ids or set()
        self.api_url = normalize_api_url(api_url)
        self.history_file = history_file or os.path.join(DIRECTORY, "history.json")
        self.poll_timeout = poll_timeout

    @property
    def health_url(self) -> str:
        """Returns the corresponding health check endpoint URL."""
        return self.api_url.replace("/api/generate", "/api/health")

    @property
    def base_web_url(self) -> str:
        """Returns the root web URL (e.g. http://127.0.0.1:8080)."""
        parsed = urllib.parse.urlsplit(self.api_url)
        return f"{parsed.scheme}://{parsed.netloc}"

    @classmethod
    def from_env(cls, env_path: Optional[str] = None) -> "BotConfig":
        """Instantiates BotConfig using .env file and environment variables."""
        file_env = load_env(env_path)

        token = os.environ.get("TELEGRAM_BOT_TOKEN") or file_env.get("TELEGRAM_BOT_TOKEN") or ""
        raw_allowed = os.environ.get("ALLOWED_CHAT_IDS") or file_env.get("ALLOWED_CHAT_IDS") or ""
        api_url = (
            os.environ.get("PROMPT_BUILDER_API_URL")
            or file_env.get("PROMPT_BUILDER_API_URL")
            or "http://127.0.0.1:8080/api/generate"
        )
        history_file = os.environ.get("PROMPT_BUILDER_HISTORY_FILE") or file_env.get("PROMPT_BUILDER_HISTORY_FILE")

        poll_timeout = 30
        raw_timeout = os.environ.get("TELEGRAM_POLL_TIMEOUT") or file_env.get("TELEGRAM_POLL_TIMEOUT")
        if raw_timeout:
            try:
                poll_timeout = int(raw_timeout)
            except ValueError:
                pass

        allowed_set: Set[int] = set()
        if raw_allowed:
            for part in raw_allowed.replace(";", ",").split(","):
                part = part.strip()
                if part:
                    try:
                        allowed_set.add(int(part))
                    except ValueError:
                        pass

        return cls(
            token=token,
            allowed_chat_ids=allowed_set,
            api_url=api_url,
            history_file=history_file,
            poll_timeout=poll_timeout,
        )


def is_chat_allowed(chat_id: Any, allowed_chat_ids: Set[int]) -> bool:
    """Checks if a chat_id is whitelisted. Fails closed (rejects all) if allowed_chat_ids is empty."""
    if not allowed_chat_ids:
        return False
    try:
        cid = int(chat_id)
        return cid in allowed_chat_ids
    except (ValueError, TypeError):
        return False


def smart_chunk(text: str, max_chars: int = 4000) -> List[str]:
    """
    Splits long messages into chunks within max_chars without cutting words or lines abruptly.
    Guarantees no chunk exceeds max_chars under any circumstance.
    """
    if not text:
        return []
    if len(text) <= max_chars:
        return [text]

    chunks: List[str] = []
    lines = text.split("\n")
    current_chunk: List[str] = []
    current_len = 0

    for line in lines:
        line_len = len(line) + 1  # count newline
        if current_len + line_len > max_chars and current_chunk:
            chunks.append("\n".join(current_chunk))
            current_chunk = []
            current_len = 0

        # If a single line exceeds max_chars, split by spaces or hard slice if necessary
        if len(line) > max_chars:
            words = line.split(" ")
            word_chunk: List[str] = []
            word_len = 0
            for w in words:
                # If a single word is longer than max_chars, slice it hard
                if len(w) > max_chars:
                    if word_chunk:
                        chunks.append(" ".join(word_chunk))
                        word_chunk = []
                        word_len = 0
                    for k in range(0, len(w), max_chars):
                        sub_w = w[k : k + max_chars]
                        if len(sub_w) == max_chars:
                            chunks.append(sub_w)
                        else:
                            word_chunk.append(sub_w)
                            word_len += len(sub_w) + 1
                    continue

                w_len = len(w) + 1
                if word_len + w_len > max_chars and word_chunk:
                    chunks.append(" ".join(word_chunk))
                    word_chunk = []
                    word_len = 0
                word_chunk.append(w)
                word_len += w_len
            if word_chunk:
                joined_words = " ".join(word_chunk)
                if current_len + len(joined_words) + 1 > max_chars and current_chunk:
                    chunks.append("\n".join(current_chunk))
                    current_chunk = [joined_words]
                    current_len = len(joined_words) + 1
                else:
                    current_chunk.append(joined_words)
                    current_len += len(joined_words) + 1
        else:
            current_chunk.append(line)
            current_len += line_len

    if current_chunk:
        chunks.append("\n".join(current_chunk))

    # Defensive guarantee: ensure every chunk strictly <= max_chars
    final_chunks: List[str] = []
    for c in chunks:
        if len(c) <= max_chars:
            final_chunks.append(c)
        else:
            for k in range(0, len(c), max_chars):
                final_chunks.append(c[k : k + max_chars])

    return final_chunks


def format_pillar_cards(
    prompt_data: Dict[str, Any],
    preset: str = "general",
    format_mode: str = "markdown",
    engine: str = "antigravity_cli",
) -> str:
    """
    Formats the 5-pillar master prompt into an aesthetically structured HTML message card.
    Uses html.escape to avoid Telegram parse entity exceptions.
    """
    role = html.escape(str(prompt_data.get("role", "")).strip())
    context = html.escape(str(prompt_data.get("context", "")).strip())
    instructions = html.escape(str(prompt_data.get("instructions", "")).strip())
    constraints = html.escape(str(prompt_data.get("constraints", "")).strip())
    output_schema = html.escape(str(prompt_data.get("output_schema") or prompt_data.get("format", "")).strip())
    explanation = html.escape(str(prompt_data.get("explanation", "")).strip())

    engine_badge = "⚡ Antigravity CLI" if engine == "antigravity_cli" else "🛡️ Heuristic Engine"

    card = (
        f"🎯 <b>MASTER PROMPT (5 PILAR)</b>\n"
        f"<b>Preset:</b> <code>{html.escape(preset)}</code> | "
        f"<b>Format:</b> <code>{html.escape(format_mode)}</code> | "
        f"<b>Engine:</b> <i>{engine_badge}</i>\n\n"
        f"🏛️ <b>Pilar 1: Peran (Role)</b>\n{role}\n\n"
        f"🌐 <b>Pilar 2: Konteks (Context)</b>\n{context}\n\n"
        f"📋 <b>Pilar 3: Instruksi Kerja (Instructions)</b>\n{instructions}\n\n"
        f"🛡️ <b>Pilar 4: Batasan (Constraints)</b>\n{constraints}\n\n"
        f"📦 <b>Pilar 5: Skema Keluaran (Output Schema)</b>\n{output_schema}\n"
    )

    if explanation:
        card += f"\n💡 <i>Alasan: {explanation}</i>\n"

    return card


def format_compiled_prompt(compiled_text: str, format_mode: str = "markdown") -> str:
    """Formats the compiled prompt inside a monospaced code block for 1-tap mobile copying."""
    escaped_code = html.escape(compiled_text.strip(), quote=False)
    return (
        f"📋 <b>Prompt Lengkap ({html.escape(format_mode.upper(), quote=False)} — Tap untuk Salin):</b>\n\n"
        f"<pre><code>{escaped_code}</code></pre>"
    )


def chunk_compiled_prompt(compiled_text: str, format_mode: str = "markdown", max_chars: int = 3800) -> List[str]:
    """
    Chunks plain compiled text, escapes each chunk (<, >, &), and wraps each in a complete
    <pre><code>...</code></pre> block so no chunk has unclosed HTML tags or exceeds max_chars.
    """
    compiled_text = (compiled_text or "").strip()
    if not compiled_text:
        return []

    # Escape HTML special characters (<, >, &) with quote=False to preserve readable quotes
    escaped_full = html.escape(compiled_text, quote=False)

    # Chunk the escaped text ensuring headroom for headers and <pre><code> wrappers (~160 chars)
    text_budget = max_chars - 160
    escaped_chunks = smart_chunk(escaped_full, max_chars=text_budget)
    if not escaped_chunks:
        return []

    total_chunks = len(escaped_chunks)
    rendered_chunks: List[str] = []

    for i, esc_chunk in enumerate(escaped_chunks):
        if total_chunks == 1:
            header = f"📋 <b>Prompt Lengkap ({html.escape(format_mode.upper(), quote=False)} — Tap untuk Salin):</b>"
        else:
            header = f"📋 <b>Prompt Lengkap ({html.escape(format_mode.upper(), quote=False)} Bagian {i+1}/{total_chunks} — Tap untuk Salin):</b>"
        rendered = f"{header}\n\n<pre><code>{esc_chunk}</code></pre>"
        rendered_chunks.append(rendered)

    return rendered_chunks


def chunk_cards_by_pillars(
    prompt_data: Dict[str, Any],
    preset: str = "general",
    format_mode: str = "markdown",
    engine: str = "antigravity_cli",
    max_chars: int = 3800,
) -> List[str]:
    """
    Formats the 5-pillar master prompt into HTML cards, splitting on pillar section boundaries
    if the card exceeds max_chars.
    """
    role = html.escape(str(prompt_data.get("role", "")).strip())
    context = html.escape(str(prompt_data.get("context", "")).strip())
    instructions = html.escape(str(prompt_data.get("instructions", "")).strip())
    constraints = html.escape(str(prompt_data.get("constraints", "")).strip())
    output_schema = html.escape(str(prompt_data.get("output_schema") or prompt_data.get("format", "")).strip())
    explanation = html.escape(str(prompt_data.get("explanation", "")).strip())
    engine_badge = "⚡ Antigravity CLI" if engine == "antigravity_cli" else "🛡️ Heuristic Engine"

    full_card = format_pillar_cards(prompt_data, preset=preset, format_mode=format_mode, engine=engine)
    if len(full_card) <= max_chars:
        return [full_card]

    # Section-based splitting along pillar boundaries
    header = (
        f"🎯 <b>MASTER PROMPT (5 PILAR)</b>\n"
        f"<b>Preset:</b> <code>{html.escape(preset)}</code> | "
        f"<b>Format:</b> <code>{html.escape(format_mode)}</code> | "
        f"<b>Engine:</b> <i>{engine_badge}</i>\n"
    )

    sec_p1_2 = f"🏛️ <b>Pilar 1: Peran (Role)</b>\n{role}\n\n🌐 <b>Pilar 2: Konteks (Context)</b>\n{context}"
    sec_p3 = f"📋 <b>Pilar 3: Instruksi Kerja (Instructions)</b>\n{instructions}"
    sec_p4_5 = f"🛡️ <b>Pilar 4: Batasan (Constraints)</b>\n{constraints}\n\n📦 <b>Pilar 5: Skema Keluaran (Output Schema)</b>\n{output_schema}"
    if explanation:
        sec_p4_5 += f"\n\n💡 <i>Alasan: {explanation}</i>"

    sections = [f"{header}\n{sec_p1_2}", sec_p3, sec_p4_5]
    card_chunks: List[str] = []
    curr = ""
    for sec in sections:
        if not curr:
            curr = sec
        elif len(curr) + len(sec) + 2 <= max_chars:
            curr = f"{curr}\n\n{sec}"
        else:
            card_chunks.append(curr)
            curr = sec
    if curr:
        card_chunks.append(curr)

    return card_chunks


def build_response_messages(
    prompt_data: Dict[str, Any],
    compiled_text: str,
    preset: str = "general",
    format_mode: str = "markdown",
    engine: str = "antigravity_cli",
    max_chars: int = 3800,
) -> List[str]:
    """
    Constructs the sequence of message chunks to send to Telegram.
    If the pillar card and compiled prompt combined fit in <= max_chars,
    returns a single combined message. Otherwise, sends cards first (chunked by pillars if needed)
    followed by cleanly wrapped compiled prompt code blocks.
    """
    cards_html = format_pillar_cards(prompt_data, preset=preset, format_mode=format_mode, engine=engine)
    escaped_code = html.escape((compiled_text or "").strip())
    compiled_html = f"📋 <b>Prompt Lengkap ({html.escape(format_mode.upper())} — Tap untuk Salin):</b>\n\n<pre><code>{escaped_code}</code></pre>"

    combined = f"{cards_html}\n\n{compiled_html}"
    if len(combined) <= max_chars:
        return [combined]

    messages: List[str] = []
    card_chunks = chunk_cards_by_pillars(prompt_data, preset=preset, format_mode=format_mode, engine=engine, max_chars=max_chars)
    messages.extend(card_chunks)

    code_chunks = chunk_compiled_prompt(compiled_text, format_mode=format_mode, max_chars=max_chars)
    messages.extend(code_chunks)

    return messages


# Thread lock protecting history.json access
_history_lock = threading.RLock()


def read_history(history_file: str) -> List[Dict[str, Any]]:
    """Safely and resilietly reads history items with retry loops for multi-process concurrency."""
    import tempfile

    target_paths = [history_file]
    alt_path = os.path.join(tempfile.gettempdir(), "prompt_builder_history.json")
    if alt_path not in target_paths:
        target_paths.append(alt_path)

    with _history_lock:
        for p in target_paths:
            if not os.path.isfile(p):
                continue
            for attempt in range(5):
                try:
                    with open(p, "r", encoding="utf-8") as f:
                        content = f.read().strip()
                    if not content:
                        return []
                    loaded = json.loads(content)
                    if isinstance(loaded, list):
                        return loaded
                except (PermissionError, json.JSONDecodeError, OSError):
                    time.sleep(0.02 * (attempt + 1))
    return []


def get_history_item_by_id(history_file: str, prompt_id: int) -> Optional[Dict[str, Any]]:
    """Safely retrieves a history item by ID with thread locking and fallback."""
    items = read_history(history_file)
    for item in items:
        if item.get("id") == prompt_id:
            return item
    return None


def save_to_history(history_file: str, item: Dict[str, Any]) -> Dict[str, Any]:
    """Saves a prompt entry to history.json with thread-safe locking, retry loops, and atomic write replacement."""
    import tempfile

    if not item.get("id"):
        item["id"] = int(time.time() * 1000)
    if not item.get("date"):
        item["date"] = time.strftime("%d/%m/%Y, %H.%M")

    # Ensure blocks structure conforms to web app format
    if "blocks" not in item:
        p = item.get("prompt", {})
        item["blocks"] = {
            "role": p.get("role", ""),
            "context": p.get("context", ""),
            "instructions": p.get("instructions", ""),
            "constraints": p.get("constraints", ""),
            "output": p.get("output_schema", ""),
        }

    target_path = history_file
    if not os.path.isfile(target_path):
        alt_path = os.path.join(tempfile.gettempdir(), "prompt_builder_history.json")
        if os.path.isfile(alt_path):
            target_path = alt_path

    with _history_lock:
        history = read_history(target_path)
        # Insert at top, keep max 50 items
        history = [item] + [h for h in history if h.get("id") != item["id"]]
        history = history[:50]

        # Atomic write to temp file then replace with multi-process retry loop for WinError 32
        write_targets = [target_path]
        alt_path = os.path.join(tempfile.gettempdir(), "prompt_builder_history.json")
        if alt_path not in write_targets:
            write_targets.append(alt_path)

        for path in write_targets:
            parent_dir = os.path.dirname(os.path.abspath(path))
            os.makedirs(parent_dir, exist_ok=True)
            tmp_path = os.path.join(parent_dir, f".tmp_hist_{os.getpid()}_{int(time.time()*1000)}")
            written = False
            try:
                with open(tmp_path, "w", encoding="utf-8") as f:
                    json.dump(history, f, indent=2, ensure_ascii=False)
                for attempt in range(5):
                    try:
                        os.replace(tmp_path, path)
                        written = True
                        break
                    except (PermissionError, OSError):
                        time.sleep(0.02 * (attempt + 1))
            except Exception:
                pass
            finally:
                if not written and os.path.exists(tmp_path):
                    try:
                        os.remove(tmp_path)
                    except Exception:
                        pass
            if written:
                break

    return item


def generate_prompt_bridge(
    raw_input: str,
    preset: str = "general",
    format_mode: str = "markdown",
    api_url: Optional[str] = None,
    options: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Bridges prompt generation:
    1. Tries calling local HTTP API endpoint (api_url, e.g. POST http://127.0.0.1:8080/api/generate).
    2. If server is offline or fails, falls back smoothly to internal heuristic engine.
    """
    raw_input = (raw_input or "").strip()
    if not raw_input:
        return {"success": False, "error": "Prompt input kosong."}

    api_url = api_url or "http://127.0.0.1:8080/api/generate"
    options = options or {}

    payload = {
        "raw_input": raw_input,
        "preset": preset,
        "format_mode": format_mode,
        "conciseness": "sharp",
        "options": options,
    }

    # Step 1: Attempt HTTP API
    try:
        data_bytes = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            api_url,
            data=data_bytes,
            headers={"Content-Type": "application/json", "User-Agent": "PromptBuilder-TelegramBot/1.0"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=120) as resp:
            status = resp.status
            if status == 200:
                resp_body = resp.read().decode("utf-8")
                res_json = json.loads(resp_body)
                if res_json.get("success") or res_json.get("ok"):
                    return res_json
    except Exception as http_err:
        print(f"[INFO] HTTP API bridge unavailable ({http_err}). Failing over to internal engine...")

    # Step 2: Internal Fallback Engine
    if server:
        try:
            fallback = server.generate_heuristic_fallback(
                raw_input=raw_input,
                preset=preset,
                format_mode=format_mode,
                conciseness="sharp",
                options=options,
            )
            fallback["fallback_reason"] = "Local HTTP server offline; processed via direct Heuristic Fallback Engine."
            return fallback
        except Exception as fb_err:
            print(f"[ERROR] Internal fallback error: {fb_err}")

    # Step 3: Minimal synthetic fallback if server module is unavailable
    compiled = (
        f"# Master Prompt: {raw_input}\n\n"
        f"## 1. Peran (Role)\nBertindaklah sebagai profesional ahli di bidang {preset}.\n\n"
        f"## 2. Konteks (Context)\nKonteks: {raw_input}\n\n"
        f"## 3. Instruksi (Instructions)\n1. Analisis kebutuhan: {raw_input}\n2. Laksanakan langkah kerja.\n3. Verifikasi hasil.\n\n"
        f"## 4. Batasan (Constraints)\n- Anti-AI-slop dan bebas halusinasi.\n\n"
        f"## 5. Format Keluaran (Output Schema)\nFormat: {format_mode} terstruktur."
    )
    return {
        "success": True,
        "engine": "heuristic_fallback",
        "prompt": {
            "role": f"Pakar Spesialis di bidang {preset}",
            "context": f"Konteks implementasi untuk ide: {raw_input}",
            "instructions": f"1. Telaah kebutuhan {raw_input}\n2. Kembangkan solusi teknis komprehensif.\n3. Verifikasi kualitas akhir.",
            "constraints": "- DILARANG menggunakan basa-basi pembuka/penutup.\n- Patuhi prinsip presisi tinggi.",
            "output_schema": f"Sajikan dalam format {format_mode} yang rapi dan siap pakai.",
            "explanation": "Heuristic emergency synthesis.",
        },
        "rendered": {
            "markdown": compiled,
            "xml": f"<prompt><task>{html.escape(raw_input)}</task></prompt>",
            "plain": compiled,
        },
    }


class TelegramClient:
    """Lightweight HTTP client for Telegram Bot API using urllib."""

    def __init__(self, token: str):
        self.token = token.strip()
        self.base_url = f"https://api.telegram.org/bot{self.token}"

    def api_call(self, method: str, payload: Optional[Dict[str, Any]] = None, timeout: int = 40) -> Dict[str, Any]:
        """Performs a POST/GET call to Telegram Bot API."""
        url = f"{self.base_url}/{method}"
        headers = {"Content-Type": "application/json"}
        data_bytes = json.dumps(payload or {}).encode("utf-8") if payload is not None else None

        req = urllib.request.Request(url, data=data_bytes, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                body = resp.read().decode("utf-8")
                return json.loads(body)
        except urllib.error.HTTPError as he:
            err_body = he.read().decode("utf-8", errors="replace")
            try:
                err_json = json.loads(err_body)
                return err_json
            except Exception:
                return {"ok": False, "error_code": he.code, "description": err_body}
        except Exception as e:
            return {"ok": False, "description": str(e)}

    def get_me(self) -> Dict[str, Any]:
        """Calls getMe to verify bot token and get identity."""
        return self.api_call("getMe", timeout=15)

    def get_updates(self, offset: Optional[int] = None, timeout: int = 30) -> Dict[str, Any]:
        """Fetches updates via Long Polling."""
        payload: Dict[str, Any] = {"timeout": timeout}
        if offset is not None:
            payload["offset"] = offset
        return self.api_call("getUpdates", payload=payload, timeout=timeout + 15)

    def send_chat_action(self, chat_id: Any, action: str = "typing") -> Dict[str, Any]:
        """Sends chat action indicator (e.g. typing)."""
        return self.api_call("sendChatAction", {"chat_id": chat_id, "action": action}, timeout=10)

    def send_message(
        self,
        chat_id: Any,
        text: str,
        parse_mode: Optional[str] = "HTML",
        reply_markup: Optional[Dict[str, Any]] = None,
        reply_to_message_id: Optional[int] = None,
    ) -> Dict[str, Any]:
        """Sends a text message with tag-stripped plain text fallback on entity parse errors."""
        payload: Dict[str, Any] = {"chat_id": chat_id, "text": text}
        if parse_mode:
            payload["parse_mode"] = parse_mode
        if reply_markup:
            payload["reply_markup"] = reply_markup
        if reply_to_message_id:
            payload["reply_to_message_id"] = reply_to_message_id

        res = self.api_call("sendMessage", payload=payload)
        # If parse_mode fails due to an entity parse error, retry cleanly as plain text
        if not res.get("ok") and parse_mode and "can't parse entities" in str(res.get("description", "")):
            payload.pop("parse_mode", None)
            payload["text"] = re.sub(r"<[^>]+>", "", text)
            return self.api_call("sendMessage", payload=payload)
        return res

    def edit_message_text(
        self,
        chat_id: Any,
        message_id: int,
        text: str,
        parse_mode: Optional[str] = "HTML",
        reply_markup: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """Edits an existing message."""
        payload: Dict[str, Any] = {
            "chat_id": chat_id,
            "message_id": message_id,
            "text": text,
        }
        if parse_mode:
            payload["parse_mode"] = parse_mode
        if reply_markup:
            payload["reply_markup"] = reply_markup

        res = self.api_call("editMessageText", payload=payload)
        if not res.get("ok") and parse_mode and "can't parse entities" in str(res.get("description", "")):
            payload.pop("parse_mode", None)
            payload["text"] = re.sub(r"<[^>]+>", "", text)
            return self.api_call("editMessageText", payload=payload)
        return res

    def delete_message(self, chat_id: Any, message_id: int) -> Dict[str, Any]:
        """Deletes a message."""
        return self.api_call("deleteMessage", {"chat_id": chat_id, "message_id": message_id}, timeout=10)

    def answer_callback_query(
        self,
        callback_query_id: str,
        text: Optional[str] = None,
        show_alert: bool = False,
    ) -> Dict[str, Any]:
        """Answers an inline keyboard callback query with optional modal alert."""
        payload: Dict[str, Any] = {"callback_query_id": callback_query_id}
        if text:
            payload["text"] = text
        if show_alert:
            payload["show_alert"] = True
        return self.api_call("answerCallbackQuery", payload=payload, timeout=10)


class TelegramPromptBot:
    """Main Telegram Bot Controller with session management, command handling, and polling."""

    VALID_PRESETS = ("general", "code", "business", "academic", "creative", "agentic")
    VALID_MODES = ("markdown", "xml", "plain")

    def __init__(self, config: BotConfig):
        self.config = config
        self.client = TelegramClient(config.token)
        self.running = False
        self.user_sessions: Dict[int, Dict[str, Any]] = {}
        self._lock = threading.RLock()

    def get_session(self, chat_id: int) -> Dict[str, Any]:
        """Retrieves or initializes session preferences for a user."""
        with self._lock:
            if chat_id not in self.user_sessions:
                self.user_sessions[chat_id] = {
                    "preset": "general",
                    "format_mode": "markdown",
                    "last_raw": "",
                    "last_prompt_id": None,
                    "last_compiled": "",
                }
            return self.user_sessions[chat_id]

    def get_user_preset(self, chat_id: int) -> str:
        return self.get_session(chat_id).get("preset", "general")

    def get_user_mode(self, chat_id: int) -> str:
        return self.get_session(chat_id).get("format_mode", "markdown")

    def _is_valid_preset(self, preset: str) -> bool:
        if preset in self.VALID_PRESETS:
            return True
        if prompt_catalog is not None and preset in prompt_catalog.DOMAIN_CATALOG:
            return True
        return False

    def set_user_preset(self, chat_id: int, preset: str) -> None:
        if self._is_valid_preset(preset):
            with self._lock:
                self.get_session(chat_id)["preset"] = preset

    def set_user_mode(self, chat_id: int, mode: str) -> None:
        if mode in self.VALID_MODES:
            with self._lock:
                self.get_session(chat_id)["format_mode"] = mode

    def make_inline_keyboard(self, chat_id: int, prompt_id: Optional[int] = None) -> Dict[str, Any]:
        """Constructs an interactive inline keyboard for prompt results."""
        preset = self.get_user_preset(chat_id)
        mode = self.get_user_mode(chat_id)
        pid = prompt_id or 0

        keyboard = [
            [
                {"text": "📋 Salin Bersih", "callback_data": f"copy_clean:{pid}"},
                {"text": "🔄 Regenerate", "callback_data": f"regen:{pid}"},
            ],
            [
                {"text": f"⚙️ Preset: {preset.capitalize()}", "callback_data": "menu_preset"},
                {"text": f"📄 Format: {mode.upper()}", "callback_data": "menu_mode"},
            ],
            [
                {"text": "🌐 Web Studio", "callback_data": "info_web"},
            ],
        ]
        return {"inline_keyboard": keyboard}

    def make_preset_keyboard(self) -> Dict[str, Any]:
        """Constructs inline buttons for choosing a preset."""
        buttons = []
        row = []
        for p in self.VALID_PRESETS:
            row.append({"text": p.capitalize(), "callback_data": f"set_preset:{p}"})
            if len(row) == 2:
                buttons.append(row)
                row = []
        if row:
            buttons.append(row)
        buttons.append([{"text": "⬅️ Kembali", "callback_data": "menu_close"}])
        return {"inline_keyboard": buttons}

    def make_mode_keyboard(self) -> Dict[str, Any]:
        """Constructs inline buttons for choosing output format."""
        buttons = [
            [
                {"text": "Markdown (#)", "callback_data": "set_mode:markdown"},
                {"text": "XML (<prompt>)", "callback_data": "set_mode:xml"},
                {"text": "Plain Text", "callback_data": "set_mode:plain"},
            ],
            [{"text": "⬅️ Kembali", "callback_data": "menu_close"}],
        ]
        return {"inline_keyboard": buttons}

    def handle_command(self, chat_id: int, text: str) -> str:
        """Handles /start, /help, /preset, /mode, /status, and other commands."""
        parts = text.strip().split()
        cmd = parts[0].lower() if parts else ""
        arg = parts[1].lower() if len(parts) > 1 else ""

        if cmd in ("/start", "/help"):
            preset = self.get_user_preset(chat_id)
            mode = self.get_user_mode(chat_id)
            return (
                f"✨ <b>Selamat Datang di Master Prompt Architect!</b> ✨\n\n"
                f"Ketikkan ide prompt kasar/mentah Anda langsung di chat ini, "
                f"dan bot akan meraciknya menjadi <b>Master Prompt 5 Pilar</b> berstandar produksi.\n\n"
                f"🏛️ <b>Framework 5 Pilar:</b>\n"
                f"1. <b>Peran (Role)</b> — Otoritas persona spesifik\n"
                f"2. <b>Konteks (Context)</b> — Sasaran & batasan operasional\n"
                f"3. <b>Instruksi (Instructions)</b> — Alur kerja bernomor terarah\n"
                f"4. <b>Batasan (Constraints)</b> — Anti-AI-slop & guardrails ketat\n"
                f"5. <b>Skema Keluaran (Output Schema)</b> — Format & verifikasi\n\n"
                f"⚙️ <b>Pengaturan Saat Ini:</b>\n"
                f"• Preset: <code>{preset}</code>\n"
                f"• Format: <code>{mode}</code>\n"
                f"• Chat ID Anda: <code>{chat_id}</code>\n\n"
                f"📌 <b>Perintah Tersedia:</b>\n"
                f"• <code>/preset &lt;general|code|business|academic|creative|agentic&gt;</code>\n"
                f"• <code>/mode &lt;markdown|xml|plain&gt;</code>\n"
                f"• <code>/status</code> — Cek koneksi server & Antigravity CLI\n"
                f"• <code>/help</code> — Bantuan penggunaan"
            )

        elif cmd == "/preset":
            if not arg:
                curr = self.get_user_preset(chat_id)
                options = ", ".join(self.VALID_PRESETS)
                return (
                    f"⚙️ <b>Preset Domain Aktif:</b> <code>{curr}</code>\n\n"
                    f"Pilihan yang tersedia: <code>{options}</code>\n"
                    f"Contoh penggunaan: <code>/preset code</code>"
                )
            if self._is_valid_preset(arg):
                self.set_user_preset(chat_id, arg)
                return f"✅ Preset berhasil diubah menjadi: <code>{arg}</code>"
            return (
                f"⚠️ Preset <code>{html.escape(arg)}</code> tidak dikenali.\n"
                f"Gunakan salah satu dari: <code>{', '.join(self.VALID_PRESETS)}</code>"
            )

        elif cmd == "/mode":
            if not arg:
                curr = self.get_user_mode(chat_id)
                options = ", ".join(self.VALID_MODES)
                return (
                    f"📄 <b>Format Output Aktif:</b> <code>{curr}</code>\n\n"
                    f"Pilihan yang tersedia: <code>{options}</code>\n"
                    f"Contoh penggunaan: <code>/mode xml</code>"
                )
            if arg in self.VALID_MODES:
                self.set_user_mode(chat_id, arg)
                return f"✅ Format output berhasil diubah menjadi: <code>{arg}</code>"
            return (
                f"⚠️ Format <code>{html.escape(arg)}</code> tidak dikenali.\n"
                f"Gunakan salah satu dari: <code>{', '.join(self.VALID_MODES)}</code>"
            )

        elif cmd == "/status":
            api_status = "🔴 Tidak Terhubung"
            cli_info = "Belum terdeteksi"
            try:
                probe_url = self.config.health_url
                with urllib.request.urlopen(probe_url, timeout=5) as r:
                    if r.status == 200:
                        data = json.loads(r.read().decode("utf-8"))
                        api_status = "🟢 Aktif (HTTP 200)"
                        cli_avail = data.get("antigravity_cli", False)
                        cli_ver = data.get("cli_version") or "unknown"
                        cli_info = f"Aktif ({cli_ver})" if cli_avail else "Offline (Heuristic Active)"
            except Exception:
                pass

            if cli_info == "Belum terdeteksi" and server:
                probe = server.probe_antigravity_cli()
                cli_info = f"Aktif ({probe['version']})" if probe.get("available") else "Offline (Heuristic Active)"

            return (
                f"📊 <b>Status Sistem Prompt Builder:</b>\n\n"
                f"• Web API URL: <code>{self.config.api_url}</code>\n"
                f"• Status API: {api_status}\n"
                f"• Antigravity CLI: <b>{cli_info}</b>\n"
                f"• Chat ID Anda: <code>{chat_id}</code>\n"
                f"• Whitelist: <code>{'Aktif (' + str(len(self.config.allowed_chat_ids)) + ' ID)' if self.config.allowed_chat_ids else 'Terkunci (Fail-Closed / Kosong)'}</code>"
            )

        return f"❓ Perintah tidak dikenali. Ketik <code>/help</code> untuk melihat daftar perintah."

    def generate_and_store(
        self,
        chat_id: int,
        text: str,
        preset: Optional[str] = None,
        format_mode: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Generates prompt, stores to history, and prepares formatted message chunks."""
        session = self.get_session(chat_id)
        with self._lock:
            act_preset = preset or session.get("preset", "general")
            act_mode = format_mode or session.get("format_mode", "markdown")
            session["last_raw"] = text

        res = generate_prompt_bridge(
            raw_input=text,
            preset=act_preset,
            format_mode=act_mode,
            api_url=self.config.api_url,
        )

        if not res.get("success") and not res.get("ok"):
            err_msg = res.get("error") or "Terjadi kesalahan saat memproses prompt."
            return {"success": False, "error": err_msg}

        prompt_data = res.get("prompt", {})
        rendered = res.get("rendered", {})
        engine = res.get("engine", "antigravity_cli")
        compiled_text = rendered.get(act_mode) or rendered.get("markdown") or ""

        prompt_id = int(time.time() * 1000)
        with self._lock:
            session["last_prompt_id"] = prompt_id
            session["last_compiled"] = compiled_text

        history_item = {
            "id": prompt_id,
            "title": text[:65] + ("..." if len(text) > 65 else ""),
            "raw": text,
            "preset": act_preset,
            "formatMode": act_mode,
            "blocks": {
                "role": prompt_data.get("role", ""),
                "context": prompt_data.get("context", ""),
                "instructions": prompt_data.get("instructions", ""),
                "constraints": prompt_data.get("constraints", ""),
                "output": prompt_data.get("output_schema", ""),
            },
            "compiled": compiled_text,
            "engine": engine,
        }
        save_to_history(self.config.history_file, history_item)

        messages = build_response_messages(
            prompt_data=prompt_data,
            compiled_text=compiled_text,
            preset=act_preset,
            format_mode=act_mode,
            engine=engine,
        )

        return {
            "success": True,
            "prompt_id": prompt_id,
            "messages": messages,
            "compiled": compiled_text,
        }

    def process_incoming_text(self, chat_id: int, text: str) -> str:
        """Processes plain incoming prompt text, checking whitelist first."""
        # Whitelist verification
        if not is_chat_allowed(chat_id, self.config.allowed_chat_ids):
            return (
                f"⛔ <b>Akses Ditolak</b>\n\n"
                f"Chat ID Anda: <code>{chat_id}</code> belum terdaftar dalam whitelist keamanan bot.\n\n"
                f"Silakan tambahkan ID ini ke file <code>.env</code> di baris:\n"
                f"<code>ALLOWED_CHAT_IDS={chat_id}</code>\n"
                f"lalu restart bot untuk mengaktifkan akses."
            )

        # Command dispatch
        if text.startswith("/"):
            return self.handle_command(chat_id, text)

        res_dict = self.generate_and_store(chat_id, text)
        if not res_dict.get("success"):
            err_msg = res_dict.get("error") or "Terjadi kesalahan saat memproses prompt."
            return f"❌ <b>Gagal Meracik Prompt:</b>\n{html.escape(err_msg)}"

        return "\n\n".join(res_dict.get("messages", []))

    def _process_and_reply(
        self,
        chat_id: int,
        text: str,
        preset: Optional[str] = None,
        format_mode: Optional[str] = None,
    ) -> None:
        """Executes prompt generation and replies with formatted chunks and inline keyboard."""
        self.client.send_chat_action(chat_id, "typing")
        status_msg = self.client.send_message(
            chat_id,
            "⏳ <i>Sedang menganalisis ide & meracik Master Prompt 5 Pilar...</i>",
        )
        status_msg_id = status_msg.get("result", {}).get("message_id") if status_msg.get("ok") else None

        if preset:
            self.set_user_preset(chat_id, preset)
        if format_mode:
            self.set_user_mode(chat_id, format_mode)

        try:
            result_text = self.process_incoming_text(chat_id, text)
        except Exception as e:
            result_text = f"❌ <b>Gagal Meracik Prompt:</b>\n{html.escape(str(e))}"

        # Delete progress status message
        if status_msg_id:
            try:
                self.client.delete_message(chat_id, status_msg_id)
            except Exception:
                pass

        if result_text.startswith("❌ <b>Gagal"):
            self.client.send_message(chat_id, result_text)
            return

        # Check if result_text contains pre/code tags and exceeds chunk limit
        if "<pre><code>" in result_text and len(result_text) > 3800:
            parts = result_text.split("📋 <b>Prompt Lengkap", 1)
            card_part = parts[0].strip()
            code_part = ("📋 <b>Prompt Lengkap" + parts[1]).strip() if len(parts) > 1 else ""

            chunks: List[str] = []
            if card_part:
                chunks.extend(smart_chunk(card_part, max_chars=3800))
            if code_part:
                match = re.search(r"<pre><code>(.*?)</code></pre>", code_part, re.DOTALL)
                if match:
                    raw_unescaped = html.unescape(match.group(1))
                    fmt = self.get_user_mode(chat_id)
                    chunks.extend(chunk_compiled_prompt(raw_unescaped, format_mode=fmt, max_chars=3800))
                else:
                    chunks.extend(smart_chunk(code_part, max_chars=3800))
        else:
            chunks = smart_chunk(result_text, max_chars=3800)

        prompt_id = self.get_session(chat_id).get("last_prompt_id")
        inline_kb = self.make_inline_keyboard(chat_id, prompt_id=prompt_id)

        for i, chunk in enumerate(chunks):
            # Attach keyboard only to the last chunk
            kb = inline_kb if i == len(chunks) - 1 else None
            self.client.send_message(chat_id, chunk, reply_markup=kb)

    def handle_message(self, message: Dict[str, Any], sync: bool = True) -> None:
        """
        Handles an incoming Telegram Message object.
        By default runs synchronously (ideal for direct test calls).
        In poll_once, sync=False is passed to dispatch asynchronously without blocking the loop.
        """
        chat = message.get("chat", {})
        chat_id = chat.get("id")
        text = message.get("text", "").strip()

        if not chat_id or not text:
            return

        # Security check
        if not is_chat_allowed(chat_id, self.config.allowed_chat_ids):
            reply = (
                f"⛔ <b>Akses Ditolak</b>\n\n"
                f"Chat ID Anda: <code>{chat_id}</code> belum terdaftar dalam whitelist keamanan bot.\n\n"
                f"Silakan tambahkan ID ini ke file <code>.env</code> di baris:\n"
                f"<code>ALLOWED_CHAT_IDS={chat_id}</code>\n"
                f"lalu restart bot untuk mengaktifkan akses."
            )
            self.client.send_message(chat_id, reply)
            return

        # If it's a command, handle directly without typing delay
        if text.startswith("/"):
            reply = self.handle_command(chat_id, text)
            self.client.send_message(chat_id, reply)
            return

        if sync:
            self._process_and_reply(chat_id, text)
        else:
            threading.Thread(
                target=self._process_and_reply,
                args=(chat_id, text),
                daemon=True,
            ).start()

    def handle_callback_query(self, cq: Dict[str, Any]) -> None:
        """Handles inline keyboard button clicks."""
        cq_id = cq.get("id")
        from_user = cq.get("from", {})
        chat_id = from_user.get("id")
        data = cq.get("data", "")
        message = cq.get("message", {})
        msg_id = message.get("message_id")

        if not chat_id or not is_chat_allowed(chat_id, self.config.allowed_chat_ids):
            self.client.answer_callback_query(cq_id, "Akses ditolak.")
            return

        session = self.get_session(chat_id)

        if data.startswith("copy_clean:"):
            target_pid = None
            if ":" in data:
                try:
                    target_pid = int(data.split(":", 1)[1])
                except ValueError:
                    pass

            clean_text = ""
            if target_pid:
                item = get_history_item_by_id(self.config.history_file, target_pid)
                if item:
                    clean_text = item.get("compiled") or item.get("raw") or ""

            if not clean_text:
                clean_text = session.get("last_compiled") or session.get("last_raw") or ""

            if not clean_text:
                self.client.answer_callback_query(cq_id, "Prompt tidak ditemukan.")
                return

            self.client.answer_callback_query(cq_id, "Prompt bersih siap disalin!")
            clean_chunks = chunk_compiled_prompt(clean_text, format_mode=self.get_user_mode(chat_id))
            for chunk in clean_chunks:
                self.client.send_message(chat_id, chunk)

        elif data.startswith("regen"):
            target_pid = None
            if ":" in data:
                try:
                    target_pid = int(data.split(":", 1)[1])
                except ValueError:
                    pass

            target_raw = ""
            target_preset = self.get_user_preset(chat_id)
            target_mode = self.get_user_mode(chat_id)

            if target_pid:
                item = get_history_item_by_id(self.config.history_file, target_pid)
                if item:
                    target_raw = item.get("raw", "")
                    if item.get("preset"):
                        target_preset = item.get("preset")
                    if item.get("formatMode"):
                        target_mode = item.get("formatMode")

            if not target_raw:
                target_raw = session.get("last_raw", "")

            if not target_raw:
                self.client.answer_callback_query(cq_id, "Belum ada prompt sebelumnya untuk di-regenerate.")
                return

            self.client.answer_callback_query(cq_id, "Memproses ulang prompt...")
            threading.Thread(
                target=self._process_and_reply,
                args=(chat_id, target_raw, target_preset, target_mode),
                daemon=True,
            ).start()

        elif data == "info_web":
            web_url = self.config.base_web_url
            self.client.answer_callback_query(
                cq_id,
                f"Web Studio: {web_url} (Buka di browser PC Anda)",
                show_alert=True,
            )

        elif data == "menu_preset":
            self.client.answer_callback_query(cq_id)
            kb = self.make_preset_keyboard()
            self.client.send_message(chat_id, "🎯 <b>Pilih Preset Domain Prompt:</b>", reply_markup=kb)

        elif data == "menu_mode":
            self.client.answer_callback_query(cq_id)
            kb = self.make_mode_keyboard()
            self.client.send_message(chat_id, "📄 <b>Pilih Format Output:</b>", reply_markup=kb)

        elif data.startswith("set_preset:"):
            preset_name = data.split(":", 1)[1]
            self.set_user_preset(chat_id, preset_name)
            self.client.answer_callback_query(cq_id, f"Preset diatur ke: {preset_name}")
            self.client.send_message(chat_id, f"✅ Preset aktif sekarang: <code>{preset_name}</code>")

        elif data.startswith("set_mode:"):
            mode_name = data.split(":", 1)[1]
            self.set_user_mode(chat_id, mode_name)
            self.client.answer_callback_query(cq_id, f"Format diatur ke: {mode_name}")
            self.client.send_message(chat_id, f"✅ Format aktif sekarang: <code>{mode_name}</code>")

        elif data == "menu_close":
            self.client.answer_callback_query(cq_id)
            if msg_id:
                try:
                    self.client.delete_message(chat_id, msg_id)
                except Exception:
                    pass

    def poll_once(self, offset: Optional[int] = None) -> Tuple[Optional[int], int]:
        """Performs a single Long Polling fetch and processes updates."""
        updates_resp = self.client.get_updates(offset=offset, timeout=self.config.poll_timeout)
        if not updates_resp.get("ok"):
            desc = updates_resp.get("description", "Unknown error")
            print(f"[WARN] getUpdates error: {desc}")
            return offset, 0

        updates = updates_resp.get("result", [])
        last_update_id = offset

        for update in updates:
            up_id = update.get("update_id")
            if up_id is not None:
                last_update_id = up_id + 1

            if "message" in update:
                self.handle_message(update["message"], sync=False)
            elif "callback_query" in update:
                self.handle_callback_query(update["callback_query"])

        return last_update_id, len(updates)

    def run(self) -> None:
        """Main service loop running Long Polling until stopped."""
        print("=" * 64)
        print("  Master Prompt Architect — Telegram Bot Service")
        print("=" * 64)

        # Verify bot identity
        me_resp = self.client.get_me()
        if not me_resp.get("ok"):
            err_desc = me_resp.get("description", "Unknown token error")
            print(f"[ERROR] Token Telegram Bot tidak valid atau gagal terhubung: {err_desc}")
            print("Periksa nilai TELEGRAM_BOT_TOKEN di berkas .env Anda.")
            return

        bot_user = me_resp.get("result", {})
        bot_username = bot_user.get("username", "UnknownBot")
        bot_name = bot_user.get("first_name", "PromptBuilderBot")

        print(f"  Bot Username    : @{bot_username} ({bot_name})")
        print(f"  Web API URL     : {self.config.api_url}")
        print(f"  History File    : {self.config.history_file}")
        print(f"  Whitelist Status: {len(self.config.allowed_chat_ids)} ID diizinkan")
        if not self.config.allowed_chat_ids:
            print("  [PERINGATAN] ALLOWED_CHAT_IDS kosong. Semua pengguna diizinkan.")
        else:
            print(f"  Allowed Chat IDs: {sorted(list(self.config.allowed_chat_ids))}")
        print("=" * 64)
        print("  Bot siap menerima pesan. Tekan Ctrl+C untuk berhenti.")
        print()

        self.running = True
        offset: Optional[int] = None

        while self.running:
            try:
                offset, count = self.poll_once(offset)
            except KeyboardInterrupt:
                print("\n[INFO] Menghentikan Telegram Bot Service...")
                self.running = False
                break
            except Exception as e:
                print(f"[WARN] Loop polling error: {e}. Mengulang dalam 3 detik...")
                time.sleep(3)


def start_bot_background(config: Optional[BotConfig] = None) -> Optional[threading.Thread]:
    """Helper to start the Telegram Bot in a background daemon thread."""
    if config is None:
        config = BotConfig.from_env()

    if not config.token or config.token == "your_bot_token_here":
        print("[INFO] TELEGRAM_BOT_TOKEN belum dikonfigurasi. Telegram Bot tidak dijalankan.")
        return None

    bot = TelegramPromptBot(config)
    t = threading.Thread(target=bot.run, daemon=True, name="TelegramBotThread")
    t.start()
    return t


def main() -> None:
    """CLI entrypoint for standalone execution."""
    config = BotConfig.from_env()

    if not config.token or config.token == "your_bot_token_here":
        print("=" * 64)
        print("  PROMPT BUILDER — TELEGRAM BOT SERVICE")
        print("=" * 64)
        print("  [ERROR] TELEGRAM_BOT_TOKEN belum diatur!")
        print()
        print("  Langkah Setup:")
        print("  1. Buka Telegram dan hubungi @BotFather")
        print("  2. Kirim /newbot dan ikuti petunjuk untuk membuat bot baru.")
        print("  3. Salin API token yang diberikan.")
        print("  4. Buat atau edit file .env di folder ini:")
        print("     TELEGRAM_BOT_TOKEN=123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ")
        print("     ALLOWED_CHAT_IDS=123456789")
        print("  5. Jalankan kembali: python telegram_bot.py")
        print("=" * 64)
        sys.exit(1)

    bot = TelegramPromptBot(config)

    # Handle graceful exit on Windows/Unix
    def signal_handler(sig, frame):
        print("\n[INFO] Signal diterima. Menghentikan bot...")
        bot.running = False
        sys.exit(0)

    signal.signal(signal.SIGINT, signal_handler)
    try:
        signal.signal(signal.SIGTERM, signal_handler)
    except AttributeError:
        pass

    bot.run()


if __name__ == "__main__":
    main()
