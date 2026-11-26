#!/usr/bin/env python3
"""
Pure-stdlib multi-resolution Windows ICO generator for Prompt Builder Studio.
Produces PNG-in-ICO entries at [16, 32, 48, 256] featuring a Deep Obsidian (#09090b)
rounded square and an Indigo (#6366f1) `>_` prompt glyph.
"""

import math
import os
import struct
import sys
import zlib


def _png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    body = chunk_type + data
    return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)


def _encode_rgba_png(size: int, rows: list[bytes]) -> bytes:
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    raw = b"".join(b"\x00" + row for row in rows)
    idat = zlib.compress(raw, level=9)
    return (
        b"\x89PNG\r\n\x1a\n"
        + _png_chunk(b"IHDR", ihdr)
        + _png_chunk(b"IDAT", idat)
        + _png_chunk(b"IEND", b"")
    )


def _dist_segment(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    vx = bx - ax
    vy = by - ay
    wx = px - ax
    wy = py - ay
    c1 = vx * wx + vy * wy
    if c1 <= 0.0:
        return math.hypot(px - ax, py - ay)
    c2 = vx * vx + vy * vy
    if c2 <= c1:
        return math.hypot(px - bx, py - by)
    t = c1 / c2
    return math.hypot(px - (ax + t * vx), py - (ay + t * vy))


def _render_icon_png(size: int) -> bytes:
    aa = 1.0 / size
    hx = 0.46
    hy = 0.46
    radius = 0.17
    border_w = max(0.032, 1.1 / size)
    stroke_r = max(0.052, 0.85 / size)

    # Palette: Deep Obsidian #09090b, Zinc Border #27272a, Indigo #6366f1
    bg_r, bg_g, bg_b = 9, 9, 11
    bd_r, bd_g, bd_b = 39, 39, 42
    fg_r, fg_g, fg_b = 99, 102, 241

    rows = []
    inv = 1.0 / size
    for y in range(size):
        v = (y + 0.5) * inv
        row = bytearray(size * 4)
        dv = abs(v - 0.5) - (hy - radius)
        for x in range(size):
            u = (x + 0.5) * inv
            du = abs(u - 0.5) - (hx - radius)
            d_box = math.hypot(max(du, 0.0), max(dv, 0.0)) + min(max(du, dv), 0.0) - radius

            box_cov = max(0.0, min(1.0, 0.5 - d_box / aa))
            if box_cov <= 0.0:
                continue

            # Subtle border inside the rounded square edge
            border_t = max(0.0, min(1.0, 0.5 - (-border_w - d_box) / aa))
            r = bg_r + (bd_r - bg_r) * border_t
            g = bg_g + (bd_g - bg_g) * border_t
            b = bg_b + (bd_b - bg_b) * border_t

            # `>_` glyph distance
            d1 = _dist_segment(u, v, 0.24, 0.34, 0.45, 0.50)
            d2 = _dist_segment(u, v, 0.45, 0.50, 0.24, 0.66)
            d3 = _dist_segment(u, v, 0.52, 0.66, 0.76, 0.66)
            d_glyph = min(d1, d2, d3) - stroke_r
            glyph_cov = max(0.0, min(1.0, 0.5 - d_glyph / aa))

            if glyph_cov > 0.0:
                r = r + (fg_r - r) * glyph_cov
                g = g + (fg_g - g) * glyph_cov
                b = b + (fg_b - b) * glyph_cov

            idx = x * 4
            row[idx] = int(round(r))
            row[idx + 1] = int(round(g))
            row[idx + 2] = int(round(b))
            row[idx + 3] = int(round(255 * box_cov))
        rows.append(bytes(row))

    return _encode_rgba_png(size, rows)


def build_ico(output_path: str, sizes=(16, 32, 48, 256)) -> str:
    """Generates a multi-resolution PNG-in-ICO file at output_path."""
    png_blobs = [(sz, _render_icon_png(sz)) for sz in sizes]
    header = struct.pack("<HHH", 0, 1, len(png_blobs))

    entries = []
    offset = 6 + 16 * len(png_blobs)
    for sz, blob in png_blobs:
        dim = 0 if sz >= 256 else sz
        entries.append(struct.pack("<BBBBHHII", dim, dim, 0, 0, 1, 32, len(blob), offset))
        offset += len(blob)

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    with open(output_path, "wb") as f:
        f.write(header)
        for entry in entries:
            f.write(entry)
        for _, blob in png_blobs:
            f.write(blob)

    return output_path


if __name__ == "__main__":
    default_out = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "assets",
        "app.ico",
    )
    target = sys.argv[1] if len(sys.argv) > 1 else default_out
    out = build_ico(target)
    print(f"Generated {out} ({os.path.getsize(out)} bytes)")
