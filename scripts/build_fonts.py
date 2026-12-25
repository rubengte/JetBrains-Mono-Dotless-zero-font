#!/usr/bin/env python3
"""Modify the 'zero' glyph in static JetBrains Mono TTF files to remove its
center dot contour, clear hinting instructions, recalculate bounds, and export
as WOFF2 files alongside OFL.txt.
"""

from array import array
import os
import shutil
import sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import ttProgram
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates

FONT_FILES = [
    ("JetBrainsMono-Regular.ttf", "JetBrainsMono-Regular.woff2"),
    ("JetBrainsMono-Medium.ttf", "JetBrainsMono-Medium.woff2"),
    ("JetBrainsMono-SemiBold.ttf", "JetBrainsMono-SemiBold.woff2"),
    ("JetBrainsMono-Bold.ttf", "JetBrainsMono-Bold.woff2"),
    ("JetBrainsMono-Italic.ttf", "JetBrainsMono-Italic.woff2"),
    ("JetBrainsMono-BoldItalic.ttf", "JetBrainsMono-BoldItalic.woff2"),
]


def contour_bbox_area(points: list[tuple[int, int]]) -> int:
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]
    return (max(xs) - min(xs)) * (max(ys) - min(ys))


def strip_zero_dot(ttf_path: str, woff2_path: str) -> None:
    font = TTFont(ttf_path)
    glyf = font["glyf"]
    zero = glyf["zero"]

    if zero.isComposite() or zero.numberOfContours < 3:
        raise ValueError(
            f"{ttf_path}: expected simple 'zero' glyph with >= 3 contours, "
            f"got {zero.numberOfContours}"
        )

    coords, end_pts, flags = zero.getCoordinates(glyf)
    contours: list[tuple[list[tuple[int, int]], list[int]]] = []
    start = 0
    for end in end_pts:
        c_coords = [tuple(coords[i]) for i in range(start, end + 1)]
        c_flags = list(flags[start : end + 1])
        contours.append((c_coords, c_flags))
        start = end + 1

    # Identify and delete the smallest contour (the center dot).
    areas = [contour_bbox_area(c[0]) for c in contours]
    smallest_idx = min(range(len(areas)), key=lambda i: areas[i])
    removed_area = areas[smallest_idx]
    kept = [c for i, c in enumerate(contours) if i != smallest_idx]

    new_coords: list[tuple[int, int]] = []
    new_flags: list[int] = []
    new_end_pts: list[int] = []
    for c_coords, c_flags in kept:
        new_coords.extend(c_coords)
        new_flags.extend(c_flags)
        new_end_pts.append(len(new_coords) - 1)

    zero.coordinates = GlyphCoordinates(new_coords)
    zero.flags = array("B", new_flags)
    zero.endPtsOfContours = new_end_pts
    zero.numberOfContours = len(new_end_pts)

    # Clear hinting instructions so the modified outline renders cleanly.
    zero.program = ttProgram.Program()
    zero.program.fromBytecode(b"")

    # Recalculate glyph bounding box.
    zero.recalcBounds(glyf)

    # Export directly as WOFF2.
    os.makedirs(os.path.dirname(woff2_path), exist_ok=True)
    font.flavor = "woff2"
    font.save(woff2_path)
    font.close()

    size_kb = os.path.getsize(woff2_path) / 1024
    print(
        f"{os.path.basename(ttf_path)} -> {os.path.basename(woff2_path)} "
        f"(removed contour #{smallest_idx}, area={removed_area}, "
        f"remaining={len(kept)}, bounds=({zero.xMin},{zero.yMin},{zero.xMax},{zero.yMax}), "
        f"size={size_kb:.1f} KB)"
    )


def main() -> int:
    src_root = sys.argv[1] if len(sys.argv) > 1 else "/tmp/jbmono/extracted"
    out_dir = sys.argv[2] if len(sys.argv) > 2 else "public/fonts"
    ttf_dir = os.path.join(src_root, "fonts", "ttf")

    os.makedirs(out_dir, exist_ok=True)

    ofl_src = os.path.join(src_root, "OFL.txt")
    if os.path.exists(ofl_src):
        shutil.copy2(ofl_src, os.path.join(out_dir, "OFL.txt"))

    for ttf_name, woff2_name in FONT_FILES:
        strip_zero_dot(
            os.path.join(ttf_dir, ttf_name),
            os.path.join(out_dir, woff2_name),
        )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
