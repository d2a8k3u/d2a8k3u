import { type FontFace, MONO_FAMILY, SANS_FAMILY, svgDocument } from "./document.ts";
import { rasterCss, rasterTicks, spikeRaster } from "./raster.ts";
import { escapeXml } from "./text.ts";
import type { Theme } from "./theme.ts";

export interface StatementPart {
  text: string;
  accent: boolean;
}

export interface HeroCopy {
  name: string;
  statement: readonly StatementPart[];
  details: string;
}

const WIDTH = 840;
const HEIGHT = 300;
const RASTER_SEED = 2017;
const ROWS = 18;
const SPIKES_PER_ROW = 16;
const ROW_TOP = 36;
const ROW_PITCH = 13;
const TICK_WIDTH = 2;
const TICK_HEIGHT = 8;
const RASTER_X_START = 24;
const RASTER_X_END = WIDTH - 26;
const BURST_COLUMNS: readonly { x: number; delaySeconds: number }[] = [
  { x: 668, delaySeconds: 2.5 },
  { x: 690, delaySeconds: 2.65 },
  { x: 712, delaySeconds: 2.8 },
];
const REVEAL_DELAY_SECONDS = 3;
const PANEL = { x: 36, y: 92, width: 608, height: 156 };
const TEXT_X = 60;

function statementPartMarkup(part: StatementPart, theme: Theme): string {
  const text = escapeXml(part.text);
  return part.accent ? `<tspan fill="${theme.accentText}">${text}</tspan>` : text;
}

export function renderHero(copy: HeroCopy, theme: Theme, sans: FontFace, mono: FontFace): string {
  const spikes = spikeRaster(RASTER_SEED, {
    rows: ROWS,
    spikesPerRow: SPIKES_PER_ROW,
    xStart: RASTER_X_START,
    xEnd: RASTER_X_END,
  });
  const rowY = (row: number): number => ROW_TOP + row * ROW_PITCH;
  const statementText = copy.statement.map((part) => part.text).join("");

  const bursts = BURST_COLUMNS.flatMap((column) =>
    Array.from(
      { length: ROWS },
      (_, row) =>
        `<rect class="b" x="${column.x}" y="${rowY(row)}" width="${TICK_WIDTH}" height="${TICK_HEIGHT}" style="animation-delay:${column.delaySeconds}s"/>`,
    ),
  );

  const body = [
    `<rect x="0.5" y="0.5" width="${WIDTH - 1}" height="${HEIGHT - 1}" rx="16" fill="${theme.background}" stroke="${theme.border}"/>`,
    `<g>${rasterTicks(spikes, { rowTop: ROW_TOP, rowPitch: ROW_PITCH, tickWidth: TICK_WIDTH, tickHeight: TICK_HEIGHT })}</g>`,
    `<g>${bursts.join("")}</g>`,
    '<g class="r">',
    `<rect x="${PANEL.x}" y="${PANEL.y}" width="${PANEL.width}" height="${PANEL.height}" rx="12" fill="${theme.background}" fill-opacity=".9"/>`,
    `<text class="name" x="${TEXT_X}" y="160" fill="${theme.text}">${escapeXml(copy.name)}</text>`,
    `<text class="statement" x="${TEXT_X}" y="198" fill="${theme.text}">${copy.statement.map((part) => statementPartMarkup(part, theme)).join("")}</text>`,
    `<text class="details" x="${TEXT_X}" y="228" fill="${theme.muted}">${escapeXml(copy.details)}</text>`,
    "</g>",
  ];

  const css = [
    `.name{font-family:"${SANS_FAMILY}",system-ui,sans-serif;font-size:58px;font-weight:700;letter-spacing:-1.5px}`,
    `.statement{font-family:"${SANS_FAMILY}",system-ui,sans-serif;font-size:19px;font-weight:500}`,
    `.details{font-family:"${MONO_FAMILY}",ui-monospace,monospace;font-size:13px}`,
    rasterCss(theme.spikeQuiet, theme.spike),
    `.b{fill:${theme.spike};opacity:.2;animation:burst 1.4s ease-out backwards}`,
    "@keyframes burst{0%{opacity:0}15%{opacity:1}100%{opacity:.2}}",
    `.r{animation:reveal .9s cubic-bezier(.22,1,.36,1) ${REVEAL_DELAY_SECONDS}s backwards}`,
    "@keyframes reveal{from{opacity:0;transform:translateY(8px)}}",
  ].join("");

  return svgDocument({
    width: WIDTH,
    height: HEIGHT,
    title: `${copy.name}. ${statementText} ${copy.details}`,
    faces: [sans, mono],
    css,
    body: body.join("\n"),
  });
}
