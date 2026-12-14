# Python Idioms, Concurrency & Atomic Windows I/O Reference

Disclosed reference for [python-patterns](../SKILL.md). Adapted from `D:\CODE-REPO\ECC\skills\python-patterns\SKILL.md`.

## 1. Protocols & Frozen Dataclasses

```python
from dataclasses import dataclass
from typing import Protocol

class PromptRenderer(Protocol):
    def render(self, pillars: dict[str, str]) -> str: ...

@dataclass(frozen=True)
class PillarResult:
    role: str
    context: str
    instructions: str
    constraints: str
    output_schema: str
    engine: str
```

## 2. Generators & String Assembly

```python
from collections.abc import Iterator

# Stream large files line-by-line instead of loading into memory
def iter_nonempty_lines(path: str) -> Iterator[str]:
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            stripped = line.strip()
            if stripped:
                yield stripped

# Assemble output with "".join(), never += in loops
def join_sections(sections: list[str]) -> str:
    return "\n\n".join(s.strip() for s in sections if s and s.strip())
```

## 3. Bounded Concurrency & Locks (`ThreadingHTTPServer`)

```python
import threading

_CACHE_LOCK = threading.Lock()
_CLI_SEMAPHORE = threading.BoundedSemaphore(value=2)

def run_bounded_cli(fn):
    acquired = _CLI_SEMAPHORE.acquire(timeout=5.0)
    if not acquired:
        raise TimeoutError("CLI concurrency limit reached")
    try:
        return fn()
    finally:
        _CLI_SEMAPHORE.release()
```

## 4. Atomic JSON Persistence on Windows

Windows antivirus or concurrent readers (`server.py` + `telegram_bot.py`) can raise transient `PermissionError` (`EPERM`/`EACCES`) on `os.replace`. Write to a sibling temp file, `flush` + `fsync`, and retry `os.replace` with brief jittered backoff under a process lock:

```python
import json
import os
import random
import tempfile
import time

def atomic_write_json(target_path: str, payload: object, retries: int = 8) -> None:
    parent = os.path.dirname(os.path.abspath(target_path))
    os.makedirs(parent, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(dir=parent, prefix=".tmp_", suffix=".json")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(payload, fh, ensure_ascii=False, indent=2)
            fh.flush()
            os.fsync(fh.fileno())
        for attempt in range(retries):
            try:
                os.replace(tmp_path, target_path)
                return
            except PermissionError:
                if attempt == retries - 1:
                    raise
                time.sleep(0.015 + random.uniform(0.005, 0.025))
    except Exception:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise
```
