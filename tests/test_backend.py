"""
Automated Backend Verification Test Suite for Master Prompt Architect
Tests server.py endpoints, CLI probe, fallback engine, and parsing.
"""

import sys
import os
import io
import json
import time

# Tambahkan direktori prompt-builder ke sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import server

class MockSocket:
    """Mock socket yang menyediakan rfile dan wfile in-memory untuk pengujian HTTP."""
    def __init__(self, raw_request_bytes):
        self.rfile = io.BytesIO(raw_request_bytes)
        self.wfile = io.BytesIO()

    def makefile(self, mode, *args, **kwargs):
        if 'r' in mode:
            return self.rfile
        return self.wfile

    def sendall(self, data):
        self.wfile.write(data)

class MockServer:
    """Mock server yang menyediakan konteks BaseServer minimal."""
    pass

def execute_mock_request(raw_request_str):
    """
    Mengeksekusi request HTTP melalui AppRequestHandler
    dan mengembalikan tuple: (status_code, headers, body_bytes)
    """
    raw_bytes = raw_request_str.encode('utf-8')
    sock = MockSocket(raw_bytes)
    mock_server = MockServer()
    
    # Jalankan request handler
    handler = server.AppRequestHandler(sock, ("127.0.0.1", 12345), mock_server)
    
    # Baca output wfile
    sock.wfile.seek(0)
    response_bytes = sock.wfile.read()
    
    # Parse status line, headers, and body
    header_end = response_bytes.find(b"\r\n\r\n")
    if header_end == -1:
        header_end = response_bytes.find(b"\n\n")
        header_bytes = response_bytes[:header_end]
        body_bytes = response_bytes[header_end + 2:]
    else:
        header_bytes = response_bytes[:header_end]
        body_bytes = response_bytes[header_end + 4:]
        
    header_lines = header_bytes.decode('utf-8', errors='replace').splitlines()
    status_line = header_lines[0] if header_lines else ""
    parts = status_line.split(" ")
    status_code = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else 0
    
    headers = {}
    for line in header_lines[1:]:
        if ":" in line:
            k, v = line.split(":", 1)
            headers[k.strip().lower()] = v.strip()
            
    return status_code, headers, body_bytes

def run_all_tests():
    print("==================================================")
    print("  Running Master Prompt Architect Backend Tests   ")
    print("==================================================")
    total_tests = 0
    passed_tests = 0

    def assert_true(condition, test_name):
        nonlocal total_tests, passed_tests
        total_tests += 1
        if condition:
            passed_tests += 1
            print(f"  [PASS] {test_name}")
        else:
            print(f"  [FAIL] {test_name}")
            raise AssertionError(f"Test failed: {test_name}")

    # 1. Test CLI probe
    print("\n--- 1. Testing Antigravity CLI Probing ---")
    probe = server.probe_antigravity_cli(force=True)
    print(f"  Probe result: available={probe['available']}, path={probe['path']}, version={probe['version']}")
    assert_true("available" in probe and "path" in probe and "version" in probe, "Probe returns proper dictionary structure")
    assert_true(probe["available"] is True, "Antigravity CLI is detected on local machine")
    assert_true(
        bool(probe["version"]) and any(ch.isdigit() for ch in str(probe["version"])),
        "Antigravity CLI version parsed properly",
    )

    # 2. Test JSON parser resilience
    print("\n--- 2. Testing Robust JSON Parser ---")
    raw_json = '{"role": "architect", "instructions": "test"}'
    assert_true(server.parse_json_from_text(raw_json) == {"role": "architect", "instructions": "test"}, "Direct JSON parsing")

    md_fenced = '```json\n{"role": "developer", "task": "build"}\n```'
    assert_true(server.parse_json_from_text(md_fenced) == {"role": "developer", "task": "build"}, "Markdown fenced JSON parsing")

    trailing_comma = '{"role": "expert", "items": [1, 2, ], "desc": "clean", }'
    parsed_tc = server.parse_json_from_text(trailing_comma)
    assert_true(parsed_tc is not None and parsed_tc.get("role") == "expert", "Trailing comma cleanup")

    preamble_json = 'Here is the result:\n{\n  "role": "analyst"\n}\nHope this helps!'
    assert_true(server.parse_json_from_text(preamble_json) == {"role": "analyst"}, "Preamble and postscript JSON extraction")

    # 3. Test Embedded Heuristic Fallback Engine
    print("\n--- 3. Testing 5-Pillar Heuristic Fallback Engine ---")
    presets_to_test = ["code_architecture", "business", "academic", "agentic", "general"]
    for pr in presets_to_test:
        fallback_res = server.generate_heuristic_fallback(
            raw_input="Rancang platform analitik data terdistribusi",
            preset=pr,
            format_mode="markdown"
        )
        assert_true(fallback_res["success"] is True, f"Fallback returns success: True for preset {pr}")
        assert_true(fallback_res["engine"] == "heuristic_fallback", f"Engine identified as heuristic_fallback for preset {pr}")
        prompt_obj = fallback_res["prompt"]
        for pillar in ["role", "context", "instructions", "constraints", "output_schema", "explanation"]:
            assert_true(pillar in prompt_obj and len(prompt_obj[pillar]) > 10, f"Pillar '{pillar}' populated in preset {pr}")
        rendered = fallback_res["rendered"]
        assert_true("## 1. Role & Expertise" in rendered["markdown"], f"Markdown rendered with headers for preset {pr}")
        assert_true("<master_prompt>" in rendered["xml"] and "<role>" in rendered["xml"], f"XML rendered with tags for preset {pr}")
        assert_true("ROLE & EXPERTISE:" in rendered["plain"], f"Plain text rendered cleanly for preset {pr}")

    # 4. Test HTTP Endpoints via AppRequestHandler
    print("\n--- 4. Testing HTTP Endpoints via AppRequestHandler ---")

    # 4.1 Test GET /api/health with CORS Origin
    status_code, headers, body = execute_mock_request("GET /api/health HTTP/1.1\r\nHost: localhost\r\nOrigin: http://localhost:8080\r\n\r\n")
    assert_true(status_code == 200, "GET /api/health returns 200 OK")
    health_data = json.loads(body.decode('utf-8'))
    assert_true(health_data["status"] == "ok", "Healthcheck status is 'ok'")
    assert_true(health_data["antigravity_cli"] is True, "Healthcheck indicates CLI is available")
    assert_true("timestamp" in health_data, "Healthcheck includes timestamp")
    assert_true("application/json" in headers.get("content-type", ""), "Content-Type is application/json")
    assert_true(headers.get("access-control-allow-origin") == "http://localhost:8080", "CORS header reflects loopback origin")
    assert_true("Origin" in headers.get("vary", ""), "Vary: Origin header present")
    assert_true(headers.get("x-content-type-options") == "nosniff", "X-Content-Type-Options: nosniff present")
    assert_true(headers.get("x-frame-options") == "SAMEORIGIN", "X-Frame-Options: SAMEORIGIN present")

    # 4.2 Test GET /api/status with query string
    status_code, headers, body = execute_mock_request("GET /api/status?cache=0&debug=1 HTTP/1.1\r\nHost: localhost\r\n\r\n")
    assert_true(status_code == 200, "GET /api/status?query returns 200 OK")
    status_data = json.loads(body.decode('utf-8'))
    assert_true(status_data["status"] == "ok", "Status endpoint matches healthcheck data")

    # 4.3 Test OPTIONS /api/generate (CORS preflight)
    status_code, headers, body = execute_mock_request("OPTIONS /api/generate HTTP/1.1\r\nHost: localhost\r\nOrigin: http://127.0.0.1:8000\r\n\r\n")
    assert_true(status_code == 204, "OPTIONS /api/generate returns 204 No Content")
    assert_true(headers.get("access-control-allow-origin") == "http://127.0.0.1:8000", "OPTIONS returns loopback origin")
    assert_true("POST" in headers.get("access-control-allow-methods", ""), "OPTIONS returns allowed methods")

    # 4.4 Test POST /api/generate with empty input (Validation error)
    req_body = json.dumps({"raw_input": "   "}).encode('utf-8')
    raw_req = f"POST /api/generate HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(req_body)}\r\n\r\n"
    sock = MockSocket(raw_req.encode('utf-8') + req_body)
    handler = server.AppRequestHandler(sock, ("127.0.0.1", 12345), MockServer())
    sock.wfile.seek(0)
    resp = sock.wfile.read()
    status_code = int(resp.split(b"\r\n")[0].split(b" ")[1])
    assert_true(status_code == 400, "Empty raw_input returns HTTP 400 Bad Request")

    # 4.5 Test POST /api/generate with Forced Heuristic Fallback
    print("\n--- 5. Testing Forced Heuristic Fallback via Endpoint ---")
    orig_path = server._CLI_CACHE["path"]
    orig_avail = server._CLI_CACHE["available"]
    server._CLI_CACHE["available"] = False
    server._CLI_CACHE["path"] = None

    req_body = json.dumps({
        "raw_input": "Rancang arsitektur microservices untuk payment gateway",
        "preset": "code_architecture",
        "format_mode": "markdown",
        "conciseness": "sharp"
    }).encode('utf-8')
    raw_req = f"POST /api/generate HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(req_body)}\r\n\r\n"
    sock = MockSocket(raw_req.encode('utf-8') + req_body)
    handler = server.AppRequestHandler(sock, ("127.0.0.1", 12345), MockServer())
    sock.wfile.seek(0)
    resp = sock.wfile.read()
    header_end = resp.find(b"\r\n\r\n")
    status_code = int(resp[:header_end].splitlines()[0].split(b" ")[1])
    gen_data = json.loads(resp[header_end+4:].decode('utf-8'))
    assert_true(status_code == 200, "Fallback generation returns 200 OK")
    assert_true(gen_data["success"] is True and gen_data["ok"] is True, "Fallback response success is True")
    assert_true(gen_data["engine"] == "heuristic_fallback", "Engine marked as heuristic_fallback")
    assert_true("role" in gen_data["prompt"], "Prompt object contains 5-pillar structure")
    assert_true("markdown" in gen_data["rendered"], "Rendered formats provided")

    # Restore CLI cache
    server._CLI_CACHE["path"] = orig_path
    server._CLI_CACHE["available"] = orig_avail

    # 4.6 Test POST /api/generate with Legacy Payload (prompt key)
    print("\n--- 6. Testing Legacy Payload Compatibility ---")
    req_body = json.dumps({
        "prompt": "Buat strategi digital marketing SaaS B2B",
        "audience": "Startup founders",
        "tone": "Persuasive and analytical"
    }).encode('utf-8')
    raw_req = f"POST /api/generate HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(req_body)}\r\n\r\n"
    sock = MockSocket(raw_req.encode('utf-8') + req_body)
    handler = server.AppRequestHandler(sock, ("127.0.0.1", 12345), MockServer())
    sock.wfile.seek(0)
    resp = sock.wfile.read()
    header_end = resp.find(b"\r\n\r\n")
    status_code = int(resp[:header_end].splitlines()[0].split(b" ")[1])
    legacy_res = json.loads(resp[header_end+4:].decode('utf-8'))
    assert_true(status_code == 200, "Legacy payload returns 200 OK")
    assert_true(legacy_res["success"] is True, "Legacy payload parsed successfully")
    assert_true("data" in legacy_res and "persona" in legacy_res["data"], "Legacy 'data' dictionary populated for backward compatibility")

    # 4.7 Test POST /api/test endpoint
    print("\n--- 7. Testing POST /api/test Endpoint ---")
    req_body = json.dumps({"prompt": ""}).encode('utf-8')
    raw_req = f"POST /api/test HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(req_body)}\r\n\r\n"
    sock = MockSocket(raw_req.encode('utf-8') + req_body)
    handler = server.AppRequestHandler(sock, ("127.0.0.1", 12345), MockServer())
    sock.wfile.seek(0)
    resp = sock.wfile.read()
    status_code = int(resp.split(b"\r\n")[0].split(b" ")[1])
    assert_true(status_code == 400, "Empty test prompt returns HTTP 400")

    # 4.8 Test Adversarial & Fuzz Payloads (Non-dict JSON & Content-Length)
    print("\n--- 8. Testing Adversarial & Fuzz Payloads ---")
    non_dict_payloads = [
        ("array [1, 2, 3]", b"[1, 2, 3]"),
        ("raw string \"hello\"", b'"hello world"'),
        ("number 12345", b"12345"),
        ("boolean true", b"true"),
        ("null", b"null")
    ]
    for endpoint in ['/api/generate', '/api/test']:
        for label, payload_bytes in non_dict_payloads:
            raw_req = f"POST {endpoint} HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(payload_bytes)}\r\n\r\n"
            sock = MockSocket(raw_req.encode('utf-8') + payload_bytes)
            handler = server.AppRequestHandler(sock, ("127.0.0.1", 12345), MockServer())
            sock.wfile.seek(0)
            resp = sock.wfile.read()
            header_line = resp.split(b"\r\n")[0].decode('utf-8', errors='replace')
            parts = header_line.split(" ")
            status_code = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else 0
            assert_true(status_code == 400, f"Non-dict JSON payload ({label}) to {endpoint} returns HTTP 400")

    # Malformed and negative Content-Length
    for cl_val in ["abc", "-10"]:
        raw_req = f"POST /api/generate HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {cl_val}\r\n\r\n"
        sock = MockSocket(raw_req.encode('utf-8') + b'{"raw_input": "test"}')
        handler = server.AppRequestHandler(sock, ("127.0.0.1", 12345), MockServer())
        sock.wfile.seek(0)
        resp = sock.wfile.read()
        header_line = resp.split(b"\r\n")[0].decode('utf-8', errors='replace')
        parts = header_line.split(" ")
        status_code = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else 0
        assert_true(status_code == 400, f"Invalid Content-Length '{cl_val}' returns HTTP 400")

    # 4.9 Test Security Hardening (P0 & P1 Protections)
    print("\n--- 9. Testing Security Hardening & Concurrency Guardrails ---")
    # Payload > 256 KB returns HTTP 413
    oversized_cl = 300 * 1024
    raw_req = f"POST /api/generate HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {oversized_cl}\r\n\r\n"
    sock = MockSocket(raw_req.encode('utf-8'))
    handler = server.AppRequestHandler(sock, ("127.0.0.1", 12345), MockServer())
    sock.wfile.seek(0)
    resp = sock.wfile.read()
    status_code = int(resp.split(b"\r\n")[0].split(b" ")[1])
    assert_true(status_code == 413, "Oversized Content-Length (>256KB) returns HTTP 413 Payload Too Large")

    # Sensitive static file blocking (returns HTTP 403)
    for sensitive_path in ['/server.py', '/tests/test_backend.py', '/graphify-out/graph.json', '/run.bat']:
        raw_req = f"GET {sensitive_path} HTTP/1.1\r\nHost: localhost\r\n\r\n"
        sock = MockSocket(raw_req.encode('utf-8'))
        handler = server.AppRequestHandler(sock, ("127.0.0.1", 12345), MockServer())
        sock.wfile.seek(0)
        resp = sock.wfile.read()
        status_code = int(resp.split(b"\r\n")[0].split(b" ")[1])
        assert_true(status_code == 403, f"Access to sensitive file {sensitive_path} blocked with HTTP 403")

    # Invalid model name regex rejection (returns HTTP 400)
    invalid_model_body = json.dumps({"raw_input": "test idea", "model": "--dangerously-skip-permissions; rm -rf"}).encode('utf-8')
    raw_req = f"POST /api/generate HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(invalid_model_body)}\r\n\r\n"
    sock = MockSocket(raw_req.encode('utf-8') + invalid_model_body)
    handler = server.AppRequestHandler(sock, ("127.0.0.1", 12345), MockServer())
    sock.wfile.seek(0)
    resp = sock.wfile.read()
    status_code = int(resp.split(b"\r\n")[0].split(b" ")[1])
    assert_true(status_code == 400, "Invalid model name injection rejected with HTTP 400")

    # 10. Testing R1 & R2 Production Reliability Fixes
    print("\n--- 10. Testing R1 & R2 Production Reliability Fixes ---")
    # 10.1 render_prompt_formats handles boolean and non-string values safely
    rendered = server.render_prompt_formats({"role": True, "context": False, "instructions": True, "constraints": False, "output_schema": True})
    assert_true(isinstance(rendered, dict) and "markdown" in rendered and "xml" in rendered and "plain" in rendered, "render_prompt_formats handles boolean pillar values without AttributeError")

    # 10.2 generate_heuristic_fallback with boolean locked pillars
    fb_res = server.generate_heuristic_fallback("Rancang arsitektur API", preset="code_architecture", options={"locked_pillars": {"role": True, "context": False}})
    assert_true(fb_res["success"] is True and isinstance(fb_res["prompt"]["role"], str), "generate_heuristic_fallback ignores boolean locked pillars without AttributeError")

    # 10.3 POST /api/generate with boolean locked pillars
    bool_locked_body = json.dumps({
        "raw_input": "Buat arsitektur backend resilient",
        "preset": "code_architecture",
        "locked_pillars": {"role": True, "instructions": True}
    }).encode('utf-8')
    raw_req = f"POST /api/generate HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(bool_locked_body)}\r\n\r\n"
    status_code, headers, body_bytes = execute_mock_request(raw_req + bool_locked_body.decode('utf-8'))
    assert_true(status_code == 200, "POST /api/generate with boolean locked_pillars returns HTTP 200")
    gen_data = json.loads(body_bytes.decode('utf-8'))
    assert_true(isinstance(gen_data.get("prompt", {}).get("role"), str), "Generated prompt role is valid string")

    # 10.4 GET /favicon.ico returns HTTP 204
    raw_req = "GET /favicon.ico HTTP/1.1\r\nHost: localhost\r\n\r\n"
    status_code, headers, body_bytes = execute_mock_request(raw_req)
    assert_true(status_code == 204, "GET /favicon.ico returns HTTP 204 No Content")
    assert_true(headers.get("content-type") == "image/x-icon", "Favicon route returns image/x-icon header")

    # 10.5 Subprocess timeout and error_type differentiation in handle_api_test
    import unittest.mock as mock
    with mock.patch("server.probe_antigravity_cli", return_value={"available": True, "path": "agy.exe", "version": "1.5.30"}), \
         mock.patch("subprocess.run", side_effect=server.subprocess.TimeoutExpired(cmd=["agy"], timeout=120)):
        test_payload = json.dumps({"prompt": "Uji timeout"}).encode('utf-8')
        raw_req = f"POST /api/test HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(test_payload)}\r\n\r\n"
        status_code, headers, body_bytes = execute_mock_request(raw_req + test_payload.decode('utf-8'))
        assert_true(status_code == 200, "POST /api/test on timeout returns HTTP 200 error payload")
        test_res = json.loads(body_bytes.decode('utf-8'))
        assert_true(test_res.get("ok") is False, "Timeout response ok is False")
        assert_true(test_res.get("error_type") == "model_timeout", "Timeout response returns error_type='model_timeout'")
        assert_true("120" in test_res.get("error", "") and "timeout" in test_res.get("error", "").lower(), "Timeout response mentions 120 seconds")

    # 10.6 Subprocess offline error_type differentiation in handle_api_test
    with mock.patch("server.probe_antigravity_cli", return_value={"available": False, "path": None, "version": None}):
        test_payload = json.dumps({"prompt": "Uji offline"}).encode('utf-8')
        raw_req = f"POST /api/test HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(test_payload)}\r\n\r\n"
        status_code, headers, body_bytes = execute_mock_request(raw_req + test_payload.decode('utf-8'))
        test_res = json.loads(body_bytes.decode('utf-8'))
        assert_true(test_res.get("error_type") == "server_offline", "Missing CLI returns error_type='server_offline'")

    # --- 11. Testing Omnichannel History & Security Isolation ---
    print("\n--- 11. Testing Omnichannel History & Security Isolation ---")
    # 11.1 GET /api/history returns HTTP 200
    raw_req = "GET /api/history HTTP/1.1\r\nHost: localhost\r\n\r\n"
    status_code, headers, body_bytes = execute_mock_request(raw_req)
    assert_true(status_code == 200, "GET /api/history returns HTTP 200")
    hist_res = json.loads(body_bytes.decode('utf-8'))
    assert_true(hist_res.get("success") is True and isinstance(hist_res.get("history"), list), "GET /api/history returns success and list")

    # 11.2 POST /api/history with valid item returns HTTP 200
    hist_payload = json.dumps({
        "item": {
            "title": "Backend Test History Item",
            "raw": "Test Raw Idea",
            "preset": "code",
            "formatMode": "markdown",
            "blocks": {"role": "Test Role", "context": "Test Context", "instructions": "1. Step", "constraints": "- No slop", "output": "JSON"},
            "compiled": "# Compiled Prompt"
        }
    }).encode('utf-8')
    raw_req = f"POST /api/history HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(hist_payload)}\r\n\r\n"
    status_code, headers, body_bytes = execute_mock_request(raw_req + hist_payload.decode('utf-8'))
    assert_true(status_code == 200, "POST /api/history with valid payload returns HTTP 200")
    post_res = json.loads(body_bytes.decode('utf-8'))
    assert_true(post_res.get("success") is True and "item" in post_res, "POST /api/history returns success: True and saved item")

    # 11.3 POST /api/history with invalid payload returns HTTP 400
    bad_hist_payload = b'{}'
    raw_req = f"POST /api/history HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(bad_hist_payload)}\r\n\r\n"
    status_code, headers, body_bytes = execute_mock_request(raw_req + bad_hist_payload.decode('utf-8'))
    assert_true(status_code == 400, "POST /api/history with empty payload returns HTTP 400")

    # 11.4 Sensitive .env file access is blocked with HTTP 403
    for blocked_path in ["/.env", "/.env.example", "/history.json"]:
        raw_req = f"GET {blocked_path} HTTP/1.1\r\nHost: localhost\r\n\r\n"
        status_code, headers, body_bytes = execute_mock_request(raw_req)
        assert_true(status_code == 403, f"Access to sensitive file {blocked_path} blocked with HTTP 403")

    print("\n==================================================")
    print(f"  ALL {passed_tests}/{total_tests} BACKEND TESTS PASSED SUCCESSFULLY! ")
    print("==================================================")

if __name__ == "__main__":
    run_all_tests()
