# JetBrains Mono Dotless (v2.304)

An unmodified copy of [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) v2.304 with one change: the center dot contour is removed from the `zero` (`U+0030`) glyph.

Built reproducibly from the official JetBrains Mono release so it can be installed on macOS, Windows, Linux, code editors, terminals, and the web right alongside the original font.

## What changed

- **Only the `zero` (`U+0030`) glyph was modified:**
  - Deleted the smallest contour (the centered dot).
  - Kept the original `zero` outer and inner contours intact (not copied from `O`).
  - Synchronized `gvar` variation deltas for both variable fonts (preserving the 4 phantom points).
  - Cleared `zero.program` hinting bytecode so the modified outline renders cleanly.
  - Recalculated glyph bounding boxes.
- **Renamed font family identity records** (`name` IDs `1, 3, 4, 6, 16, 18, 21, 25`, plus variable PostScript instance names) so it installs cleanly alongside upstream JetBrains Mono:
  - `JetBrains Mono Dotless` (with ligatures)
  - `JetBrains Mono NL Dotless` (without ligatures)
- **Preserved all original credit, copyright, vendor, and license records**, plus `OFL.txt` and `AUTHORS.txt` verbatim.

## Included files

- `fonts/ttf/` — 32 static TTF files (Thin through ExtraBold, upright + italic, both standard and `NL`)
- `fonts/woff2/` — 32 static WOFF2 files matching `fonts/ttf/`
- `fonts/variable/` — Variable TTF and WOFF2 files (`JetBrainsMonoDotless[wght]` and `JetBrainsMonoDotless-Italic[wght]`)
- `build_fonts.py` — Reproducible Python script (`fonttools` + `brotli`) used to generate every file above
- `OFL.txt` & `AUTHORS.txt` — Original license and author files from JetBrains Mono v2.304

## Usage

### Desktop (macOS / Windows / Linux)
Install the `.ttf` files from `fonts/ttf/` (or the variable fonts from `fonts/variable/`).

In VS Code:
```json
{
  "editor.fontFamily": "'JetBrains Mono Dotless', monospace"
}
```

### Web (Variable WOFF2)
```css
@font-face {
  font-family: "JetBrains Mono Dotless";
  src: url("/fonts/JetBrainsMonoDotless[wght].woff2") format("woff2");
  font-weight: 100 800;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "JetBrains Mono Dotless";
  src: url("/fonts/JetBrainsMonoDotless-Italic[wght].woff2") format("woff2");
  font-weight: 100 800;
  font-style: italic;
  font-display: swap;
}

:root {
  --font-mono: "JetBrains Mono Dotless", ui-monospace, SFMono-Regular, monospace;
}
```

### Rebuild from official release
```bash
pip install fonttools brotli
curl -sSL "https://github.com/JetBrains/JetBrainsMono/releases/download/v2.304/JetBrainsMono-2.304.zip" -o JetBrainsMono-2.304.zip
unzip JetBrainsMono-2.304.zip -d upstream
python3 build_fonts.py upstream release
```

## Notes & tradeoffs

- **`0` vs `O` similarity:** Without the center dot, JetBrains Mono's `0` is visually very close to capital `O` (within 8–16 font units on a 600-unit advance). It works especially well for numeric dashboards, clocks, and telemetry where the dot can read like an `8`. For contexts with mixed alphanumeric IDs or passwords, the alternate slashed-zero glyph (`zero.zero` / `font-variant-numeric: slashed-zero`) remains untouched inside these files.
- **Hinting on `0`:** Clearing `zero.program` leaves `0` unhinted while `1–9` keep upstream TrueType hinting. On HiDPI/Retina/mobile displays the difference is negligible; on low-DPI Windows ClearType monitors, `0` may render slightly softer than adjacent digits.

## License & Credits

All credit for the typeface design belongs to **The JetBrains Mono Project Authors** (<https://github.com/JetBrains/JetBrainsMono>).

Licensed under the **SIL Open Font License, Version 1.1** — see `OFL.txt` and `AUTHORS.txt`.
