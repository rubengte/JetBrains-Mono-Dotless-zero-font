/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {Download} from 'lucide-react';
import {useState} from 'react';
import {PWAInstallButton} from './components/PWAInstallButton';

interface FontSpecimen {
  label: string;
  weight: 400 | 500 | 600 | 700;
  italic: boolean;
  file: string;
  sizeLabel: string;
}

const SPECIMENS: FontSpecimen[] = [
  {
    label: 'Regular',
    weight: 400,
    italic: false,
    file: 'JetBrainsMono-Regular.woff2',
    sizeLabel: '90.1 KB',
  },
  {
    label: 'Italic',
    weight: 400,
    italic: true,
    file: 'JetBrainsMono-Italic.woff2',
    sizeLabel: '93.6 KB',
  },
  {
    label: 'Medium',
    weight: 500,
    italic: false,
    file: 'JetBrainsMono-Medium.woff2',
    sizeLabel: '91.8 KB',
  },
  {
    label: 'SemiBold',
    weight: 600,
    italic: false,
    file: 'JetBrainsMono-SemiBold.woff2',
    sizeLabel: '92.0 KB',
  },
  {
    label: 'Bold',
    weight: 700,
    italic: false,
    file: 'JetBrainsMono-Bold.woff2',
    sizeLabel: '92.1 KB',
  },
  {
    label: 'Bold Italic',
    weight: 700,
    italic: true,
    file: 'JetBrainsMono-BoldItalic.woff2',
    sizeLabel: '95.8 KB',
  },
];

const DEFAULT_SAMPLE = '0123456789 00:00:00 0x00FF 100% O0oQ';

const WEIGHT_CLASSES: Record<FontSpecimen['weight'], string> = {
  400: 'font-normal',
  500: 'font-medium',
  600: 'font-semibold',
  700: 'font-bold',
};

export default function App() {
  const [sampleText, setSampleText] = useState(DEFAULT_SAMPLE);
  const [fontSize, setFontSize] = useState(28);

  return (
    <div className="min-h-screen bg-[#0f1115] font-mono text-zinc-100">
      <header className="border-b border-zinc-800/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-3">
            <img
              src="/icon.svg"
              alt="Dotless Mono mark"
              className="h-7 w-7 rounded-md border border-zinc-800"
            />
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-zinc-100">
                JetBrains Mono
              </h1>
              <p className="text-[11px] text-zinc-500">
                v2.304 · local WOFF2 · dotless zero
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="/fonts/OFL.txt"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-zinc-400 transition hover:text-zinc-100">
              OFL-1.1
            </a>
            <PWAInstallButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <section className="grid gap-10 border-b border-zinc-800/80 pb-12 md:grid-cols-[auto_1fr] md:items-end">
          <div className="flex items-baseline gap-4 select-none">
            <span className="text-[148px] leading-none font-normal tracking-tight text-zinc-100 sm:text-[184px]">
              0
            </span>
            <span className="text-[148px] leading-none font-bold tracking-tight text-zinc-600 sm:text-[184px]">
              0
            </span>
          </div>

          <div className="space-y-4">
            <div className="grid max-w-md grid-cols-3 gap-4 border-t border-zinc-800/80 pt-4 text-xs">
              <div>
                <p className="text-zinc-500">Contours</p>
                <p className="mt-1 font-medium text-zinc-100">2 (dot removed)</p>
              </div>
              <div>
                <p className="text-zinc-500">Hinting</p>
                <p className="mt-1 font-medium text-zinc-100">0 B program</p>
              </div>
              <div>
                <p className="text-zinc-500">External</p>
                <p className="mt-1 font-medium text-zinc-100">None</p>
              </div>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-zinc-400">
              Center dot contour stripped from the{' '}
              <code className="text-zinc-200">zero</code> glyph across static
              JetBrains Mono weights, hinting bytecode cleared, bounds
              recalculated, and exported to local WOFF2 files precached for
              offline use.
            </p>
          </div>
        </section>

        <section className="border-b border-zinc-800/80 py-10">
          <div className="grid gap-6 md:grid-cols-[1fr_220px] md:items-end">
            <label className="block space-y-2">
              <span className="text-[11px] tracking-wider text-zinc-500 uppercase">
                Specimen Text
              </span>
              <input
                type="text"
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
                spellCheck={false}
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 transition outline-none focus:border-zinc-500"
              />
            </label>

            <label className="block space-y-2">
              <span className="flex items-center justify-between text-[11px] tracking-wider text-zinc-500 uppercase">
                <span>Size</span>
                <span className="text-zinc-300 tabular-nums">{fontSize}px</span>
              </span>
              <input
                type="range"
                min={14}
                max={56}
                step={2}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full cursor-pointer accent-zinc-200"
              />
            </label>
          </div>

          <div className="mt-8 divide-y divide-zinc-800/70">
            {SPECIMENS.map((spec) => (
              <div
                key={spec.file}
                className="grid gap-3 py-5 md:grid-cols-[190px_1fr] md:items-baseline">
                <div className="text-xs">
                  <div className="font-medium text-zinc-200">
                    {spec.weight} {spec.label}
                  </div>
                  <div className="mt-0.5 text-[11px] text-zinc-500">
                    {spec.sizeLabel}
                  </div>
                </div>
                <p
                  className={`overflow-hidden text-ellipsis whitespace-nowrap text-zinc-100 ${WEIGHT_CLASSES[spec.weight]} ${spec.italic ? 'italic' : ''}`}
                  style={{fontSize: `${fontSize}px`, lineHeight: 1.25}}>
                  {sampleText || DEFAULT_SAMPLE}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="pt-10">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-5">
              <div className="mb-3 text-[11px] tracking-wider text-zinc-500 uppercase">
                Digit Comparison
              </div>
              <div className="grid grid-cols-4 gap-3 text-center">
                {['0', 'O', '1', 'l'].map((ch) => (
                  <div
                    key={ch}
                    className="rounded-md border border-zinc-800/70 bg-[#0f1115] py-4">
                    <div className="text-5xl text-zinc-100">{ch}</div>
                    <div className="mt-2 text-[10px] text-zinc-500">
                      U+{ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-5">
              <div className="mb-3 text-[11px] tracking-wider text-zinc-500 uppercase">
                CSS Custom Property
              </div>
              <pre className="overflow-x-auto text-xs leading-relaxed text-zinc-300">
                <code>{`--font-mono: "JetBrains Mono",
  ui-monospace,
  SFMono-Regular,
  monospace;

/* 00:00:00.000 · 0x0040 · 1080p */`}</code>
              </pre>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/70 pb-4">
              <div>
                <h2 className="text-xs font-semibold text-zinc-100">
                  Version 1 — App Webfonts (Kept for Reference)
                </h2>
                <p className="mt-1 text-[11px] text-zinc-500">
                  6 static WOFF2 weights keeping the original JetBrains Mono name, plus OFL.txt
                </p>
              </div>
              <a
                href="/fonts/JetBrainsMono-DotlessZero-woff2.zip"
                download="JetBrainsMono-DotlessZero-woff2.zip"
                className="inline-flex items-center gap-2 rounded-md border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800">
                <Download className="h-3.5 w-3.5" />
                Download v1 (.zip · 558 KB)
              </a>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {SPECIMENS.map((spec) => (
                <a
                  key={spec.file}
                  href={`/fonts/${spec.file}`}
                  download={spec.file}
                  className="flex items-center justify-between gap-3 rounded-md border border-zinc-800/70 bg-[#0f1115] px-3 py-2 text-xs text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100">
                  <span className="truncate">{spec.file}</span>
                  <span className="shrink-0 text-[11px] text-zinc-500">
                    {spec.sizeLabel}
                  </span>
                </a>
              ))}
              <a
                href="/fonts/OFL.txt"
                download="OFL.txt"
                className="flex items-center justify-between gap-3 rounded-md border border-zinc-800/70 bg-[#0f1115] px-3 py-2 text-xs text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100">
                <span className="truncate">OFL.txt</span>
                <span className="shrink-0 text-[11px] text-zinc-500">
                  4.3 KB
                </span>
              </a>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-zinc-700/80 bg-zinc-950/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/70 pb-4">
              <div>
                <h2 className="text-xs font-semibold text-zinc-100">
                  Version 2 — Universal Font Package (JetBrains Mono Dotless)
                </h2>
                <p className="mt-1 text-[11px] text-zinc-500">
                  Renamed for side-by-side desktop &amp; web install · all 32 static + 2 variable fonts (TTF &amp; WOFF2) · README, build script, OFL.txt &amp; AUTHORS.txt
                </p>
              </div>
              <a
                href="/downloads/JetBrainsMonoDotless-v2.304.zip"
                download="JetBrainsMonoDotless-v2.304.zip"
                className="inline-flex items-center gap-2 rounded-md border border-zinc-700 bg-zinc-100 px-3.5 py-2 text-xs font-medium text-zinc-950 transition hover:bg-white">
                <Download className="h-3.5 w-3.5" />
                Download v2 (.zip · 6.7 MB)
              </a>
            </div>

            <div className="mt-4 grid gap-3 text-xs text-zinc-400 sm:grid-cols-3">
              <div className="rounded-md border border-zinc-800/70 bg-[#0f1115] px-3 py-2.5">
                <div className="font-medium text-zinc-200">32 Static Fonts</div>
                <div className="mt-0.5 text-[11px] text-zinc-500">
                  TTF + WOFF2 · standard &amp; NL · Thin to ExtraBold + Italics
                </div>
              </div>
              <div className="rounded-md border border-zinc-800/70 bg-[#0f1115] px-3 py-2.5">
                <div className="font-medium text-zinc-200">2 Variable Fonts</div>
                <div className="mt-0.5 text-[11px] text-zinc-500">
                  TTF + WOFF2 · wght 100–800 upright &amp; italic
                </div>
              </div>
              <div className="rounded-md border border-zinc-800/70 bg-[#0f1115] px-3 py-2.5">
                <div className="font-medium text-zinc-200">Repo Ready</div>
                <div className="mt-0.5 text-[11px] text-zinc-500">
                  README.md · build_fonts.py · OFL.txt · AUTHORS.txt
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
