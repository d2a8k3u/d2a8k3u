export interface Spike {
  row: number;
  x: number;
  delaySeconds: number;
  periodSeconds: number;
}

export interface RasterShape {
  rows: number;
  spikesPerRow: number;
  xStart: number;
  xEnd: number;
}

export interface RasterLayout {
  rowTop: number;
  rowPitch: number;
  tickWidth: number;
  tickHeight: number;
}

const FIRST_FIRING_WINDOW_SECONDS = 2.6;
const MIN_PERIOD_SECONDS = 5;
const PERIOD_SPREAD_SECONDS = 7;

export function spikeRaster(seed: number, shape: RasterShape): Spike[] {
  const random = mulberry32(seed);
  const spikes: Spike[] = [];
  for (let row = 0; row < shape.rows; row += 1) {
    for (let index = 0; index < shape.spikesPerRow; index += 1) {
      spikes.push({
        row,
        x: round(shape.xStart + random() * (shape.xEnd - shape.xStart)),
        delaySeconds: round(random() * FIRST_FIRING_WINDOW_SECONDS),
        periodSeconds: round(MIN_PERIOD_SECONDS + random() * PERIOD_SPREAD_SECONDS),
      });
    }
  }
  return spikes;
}

export function rasterTicks(spikes: readonly Spike[], layout: RasterLayout): string {
  return spikes
    .map(
      (spike) =>
        `<rect class="q" x="${spike.x}" y="${layout.rowTop + spike.row * layout.rowPitch}" width="${layout.tickWidth}" height="${layout.tickHeight}" style="animation-delay:${spike.delaySeconds}s;animation-duration:${spike.periodSeconds}s"/>`,
    )
    .join("");
}

export function rasterCss(quietColor: string, firingColor: string): string {
  return [
    `.q{fill:${quietColor};animation-name:fire;animation-timing-function:linear;animation-iteration-count:infinite;animation-fill-mode:backwards}`,
    `@keyframes fire{0%,12%,100%{fill:${quietColor}}3%{fill:${firingColor}}}`,
  ].join("");
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
