#!/usr/bin/env python3
"""Build universal 'JetBrains Mono Dotless' and 'JetBrains Mono NL Dotless'
fonts (v2.304) from official JetBrains Mono release TTFs.

- Removes only the center dot contour from the 'zero' glyph.
- Keeps variable font 'gvar' deltas synchronized (removing the matching point
  deltas while preserving the 4 trailing phantom points).
- Clears zero.program hinting instructions and recalculates glyph bounds.
- Renames only font identity records in the 'name' table (leaving copyright,
  author, vendor, and license URLs intact) so the font installs cleanly
  alongside upstream JetBrains Mono on macOS, Windows, Linux, and the web.
- Exports both TTF and WOFF2 for all 32 static fonts and both variable fonts.
"""

from array import array
import os
import shutil
import sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import ttProgram
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates

# Only rewrite font identity records; preserve copyright/author/license records.
IDENTITY_NAME_IDS = {1, 3, 4, 6, 16, 18, 21, 25}


def contour_bbox_area(points: list[tuple[int, int]]) -> int:
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]
    return (max(xs) - min(xs)) * (max(ys) - min(ys))


def strip_zero_dot(font: TTFont, label: str) -> tuple[int, tuple[int, int, int, int]]:
    glyf = font["glyf"]
    zero = glyf["zero"]

    if zero.isComposite() or zero.numberOfContours < 3:
        raise ValueError(
            f"{label}: expected simple 'zero' glyph with >= 3 contours, "
            f"got {zero.numberOfContours}"
        )

    coords, end_pts, flags = zero.getCoordinates(glyf)
    contours: list[tuple[int, int, list[tuple[int, int]], list[int]]] = []
    start = 0
    for end in end_pts:
        c_coords = [tuple(coords[i]) for i in range(start, end + 1)]
        c_flags = list(flags[start : end + 1])
        contours.append((start, end, c_coords, c_flags))
        start = end + 1

    # Remove the smallest contour (the center dot).
    areas = [contour_bbox_area(c[2]) for c in contours]
    smallest_idx = min(range(len(areas)), key=lambda i: areas[i])
    rm_start, rm_end, _, _ = contours[smallest_idx]
    kept = [c for i, c in enumerate(contours) if i != smallest_idx]

    new_coords: list[tuple[int, int]] = []
    new_flags: list[int] = []
    new_end_pts: list[int] = []
    for _, _, c_coords, c_flags in kept:
        new_coords.extend(c_coords)
        new_flags.extend(c_flags)
        new_end_pts.append(len(new_coords) - 1)

    # Decompile gvar variations BEFORE mutating zero.coordinates so fontTools'
    # lazy gvar decoder uses the original point count.
    gvar_vars = None
    if "gvar" in font and "zero" in font["gvar"].variations:
        gvar_vars = font["gvar"].variations["zero"]

    old_num_pts = len(coords)
    zero.coordinates = GlyphCoordinates(new_coords)
    zero.flags = array("B", new_flags)
    zero.endPtsOfContours = new_end_pts
    zero.numberOfContours = len(new_end_pts)

    # Synchronize variable font gvar tuple variations if present.
    if gvar_vars is not None:
        rm_count = rm_end - rm_start + 1
        for tv in gvar_vars:
            expected_len = old_num_pts + 4  # glyph points + 4 phantom points
            if len(tv.coordinates) != expected_len:
                raise ValueError(
                    f"{label}: unexpected gvar coord length {len(tv.coordinates)} "
                    f"(expected {expected_len})"
                )
            tv.coordinates = (
                tv.coordinates[:rm_start] + tv.coordinates[rm_end + 1 :]
            )
            assert len(tv.coordinates) == expected_len - rm_count

    # Clear hinting instructions so the modified outline renders cleanly.
    zero.program = ttProgram.Program()
    zero.program.fromBytecode(b"")

    # Recalculate glyph bounding box.
    zero.recalcBounds(glyf)
    return smallest_idx, (zero.xMin, zero.yMin, zero.xMax, zero.yMax)


def rename_family(font: TTFont, is_nl: bool) -> None:
    if is_nl:
        replacements = [
            ("JetBrains Mono NL", "JetBrains Mono NL Dotless"),
            ("JetBrainsMonoNL", "JetBrainsMonoNLDotless"),
        ]
    else:
        replacements = [
            ("JetBrains Mono", "JetBrains Mono Dotless"),
            ("JetBrainsMono", "JetBrainsMonoDotless"),
        ]

    name_table = font["name"]
    for record in name_table.names:
        is_var_ps = record.nameID >= 256 and "JetBrainsMono" in record.toUnicode()
        if record.nameID not in IDENTITY_NAME_IDS and not is_var_ps:
            continue
        text = record.toUnicode()
        updated = text
        for old, new in replacements:
            if new not in updated:
                updated = updated.replace(old, new)
        if updated != text:
            record.string = updated


def renamed_filename(filename: str) -> str:
    if filename.startswith("JetBrainsMonoNL"):
        return filename.replace("JetBrainsMonoNL", "JetBrainsMonoNLDotless", 1)
    if filename.startswith("JetBrainsMono"):
        return filename.replace("JetBrainsMono", "JetBrainsMonoDotless", 1)
    return filename


def process_font(src_path: str, ttf_out: str, woff2_out: str) -> None:
    base = os.path.basename(src_path)
    is_nl = base.startswith("JetBrainsMonoNL")

    font = TTFont(src_path)
    rm_idx, bounds = strip_zero_dot(font, base)
    rename_family(font, is_nl=is_nl)

    os.makedirs(os.path.dirname(ttf_out), exist_ok=True)
    font.flavor = None
    font.save(ttf_out)
    font.close()

    # Re-open from saved TTF to encode WOFF2 cleanly.
    font_w = TTFont(ttf_out)
    os.makedirs(os.path.dirname(woff2_out), exist_ok=True)
    font_w.flavor = "woff2"
    font_w.save(woff2_out)
    font_w.close()

    ttf_kb = os.path.getsize(ttf_out) / 1024
    w2_kb = os.path.getsize(woff2_out) / 1024
    print(
        f"{os.path.basename(ttf_out):46s} | dot=#{rm_idx} | "
        f"bounds={bounds} | ttf={ttf_kb:5.1f}KB | woff2={w2_kb:5.1f}KB"
    )


def main() -> int:
    src_root = sys.argv[1] if len(sys.argv) > 1 else "/tmp/jbmono/extracted"
    out_root = sys.argv[2] if len(sys.argv) > 2 else "release-v2"

    ttf_src_dir = os.path.join(src_root, "fonts", "ttf")
    var_src_dir = os.path.join(src_root, "fonts", "variable")

    ttf_out_dir = os.path.join(out_root, "fonts", "ttf")
    woff2_out_dir = os.path.join(out_root, "fonts", "woff2")
    var_out_dir = os.path.join(out_root, "fonts", "variable")

    os.makedirs(out_root, exist_ok=True)
    for meta_file in ("OFL.txt", "AUTHORS.txt"):
        src = os.path.join(src_root, meta_file)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(out_root, meta_file))

    static_files = sorted(f for f in os.listdir(ttf_src_dir) if f.endswith(".ttf"))
    print(f"Processing {len(static_files)} static TTFs...")
    for fn in static_files:
        new_base = os.path.splitext(renamed_filename(fn))[0]
        process_font(
            os.path.join(ttf_src_dir, fn),
            os.path.join(ttf_out_dir, f"{new_base}.ttf"),
            os.path.join(woff2_out_dir, f"{new_base}.woff2"),
        )

    var_files = sorted(f for f in os.listdir(var_src_dir) if f.endswith(".ttf"))
    print(f"\nProcessing {len(var_files)} variable TTFs...")
    for fn in var_files:
        new_base = os.path.splitext(renamed_filename(fn))[0]
        process_font(
            os.path.join(var_src_dir, fn),
            os.path.join(var_out_dir, f"{new_base}.ttf"),
            os.path.join(var_out_dir, f"{new_base}.woff2"),
        )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
