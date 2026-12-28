from pathlib import Path
import struct, zlib

# Pure-Python crisp geometric PNG icon generator (deep cleanroom navy + warm archival wafer-optic mark)
def write_png(path: Path, size: int):
    w = h = size
    cx = cy = (size - 1) / 2.0
    bg = (15, 76, 129)       # #0F4C81 deep blueprint navy
    paper = (251, 249, 245)  # #FBF9F5 warm archival paper
    amber = (217, 119, 6)    # #D97706 precision optic amber
    rows = []
    r_outer = size * 0.34
    r_inner = size * 0.255
    r_core = size * 0.085
    stroke = max(2.0, size * 0.028)
    for y in range(h):
        row = bytearray([0])
        for x in range(w):
            dx = x - cx
            dy = y - cy
            dist = (dx * dx + dy * dy) ** 0.5
            # Rounded square mask feel via subtle vignette + crisp wafer reticle geometry
            rgb = bg
            # Outer precision ring (wafer)
            if r_inner <= dist <= r_outer:
                rgb = paper
            # Crosshair optics ticks (4 cardinal ticks)
            elif dist > r_outer and dist <= size * 0.43 and (abs(dx) <= stroke or abs(dy) <= stroke):
                rgb = paper
            # Inner precision ring accent
            elif abs(dist - size * 0.165) <= stroke * 0.65:
                rgb = amber
            # Center focal dot
            elif dist <= r_core:
                rgb = paper
            row.extend(rgb)
        rows.append(bytes(row))

    raw = b"".join(rows)
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xffffffff)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(png)
    print(f"Wrote {path} ({size}x{size}, {len(png)}B)")

icons_dir = Path("H:/Projects/onto-fse-english/icons")
write_png(icons_dir / "icon-192.png", 192)
write_png(icons_dir / "icon-512.png", 512)
write_png(icons_dir / "apple-touch-icon.png", 180)
