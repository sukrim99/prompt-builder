---
name: error-handling
description: Resilient error handling patterns for Python stdlib and vanilla JS — structured error envelopes, graceful multi-engine fallback chains, bounded retries with backoff, circuit breakers, and safe user-facing messages.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/error-handling/SKILL.md
---

# Error Handling Patterns (Python + Vanilla JS)

Consistent error-handling standards for `prompt-builder_ps`, where multiple failure boundaries interact (`agy.exe` CLI -> Pollinations -> Puter.js -> Heuristic NLP, `server.py` HTTP endpoints, `telegram_bot.py` Long Polling, and `desktop_app.py` WebView2).

## Core Principles

1. **Fail fast at boundaries**: Validate inputs immediately at HTTP, Telegram, and CLI boundaries with explicit status codes (`400`, `403`, `413`, `500`).
2. **Never swallow errors silently**: Every `except` / `catch` block must either recover cleanly with telemetry/status metadata, log structured context, or re-raise.
3. **Separate user copy from debug detail**: Show actionable, human-friendly messages in Studio UI / Telegram; keep stack traces and system paths in server logs only.
4. **Explicit fallback provenance**: When falling back (`agy.exe` -> cloud -> local heuristic), return metadata (`engine`, `fallback_reason`) so UI and tests can verify why degradation occurred.
5. **Always release resources**: Pair locks, semaphores (`_CLI_SEMAPHORE`), temp files, and HTTP connections with `with` or `try / finally`.

## Python Structured Error Pattern

```python
class AppError(Exception):
    """Base application error carrying machine-readable code and HTTP status."""
    def __init__(self, message: str, code: str, status_code: int = 500) -> None:
        super().__init__(message)
        self.code = code
        self.status_code = status_code

class PayloadTooLargeError(AppError):
    def __init__(self, max_bytes: int) -> None:
        super().__init__(f"Payload exceeds {max_bytes} bytes", "PAYLOAD_TOO_LARGE", 413)

class ValidationError(AppError):
    def __init__(self, message: str) -> None:
        super().__init__(message, "VALIDATION_ERROR", 400)
```

Standard JSON error envelope for `server.py`:
```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Prompt idea cannot be empty."
  }
}
```

## Vanilla JS Bounded Retry & Timeout Pattern

Retry only transient network/5xx errors; never retry `4xx` validation or auth errors:

```javascript
async function fetchWithRetry(url, options = {}, { maxAttempts = 2, timeoutMs = 15000, baseDelayMs = 400 } = {}) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch(url, { ...options, signal: controller.signal });
      if (resp.ok || (resp.status >= 400 && resp.status < 500)) return resp;
      lastError = new Error(`HTTP ${resp.status}`);
    } catch (err) {
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
    if (attempt < maxAttempts) {
      const delay = baseDelayMs * (2 ** (attempt - 1)) + Math.random() * 150;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastError;
}
```

## Error Handling Checklist

- [ ] No bare `except:` or empty `catch {}` blocks
- [ ] User-visible messages omit internal paths, tokens, and tracebacks
- [ ] Every external call (`agy.exe`, cloud APIs, Telegram polling) has an explicit timeout
- [ ] Fallback paths report explicit engine/degradation metadata
- [ ] `_CLI_SEMAPHORE` and file locks are guaranteed to release in `finally`
