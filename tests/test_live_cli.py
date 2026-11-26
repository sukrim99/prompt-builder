"""
Test live Antigravity CLI subprocess execution with stdin
"""
import sys
import os
import json

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import server
from test_backend import MockSocket, MockServer

def test_live_cli():
    print("Testing Live Antigravity CLI Generation via Mock Request...")
    req_body = json.dumps({
        "raw_input": "Design a high-throughput event logging pipeline in Rust using Apache Kafka",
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
    res_data = json.loads(resp[header_end+4:].decode('utf-8'))
    print(f"Status Code: {status_code}")
    print(f"Engine: {res_data.get('engine')}")
    print(f"Success: {res_data.get('success')}")
    print(f"Role: {res_data.get('prompt', {}).get('role')[:80]}...")
    print(f"Markdown preview:\n{res_data.get('rendered', {}).get('markdown')[:200]}...")

if __name__ == "__main__":
    test_live_cli()
