import { MONO_FAMILY } from "./document.ts";
import type { Theme } from "./theme.ts";

export const PANEL_WIDTH = 840;
const PANEL_PADDING = 32;
export const PANEL_RIGHT_EDGE = PANEL_WIDTH - PANEL_PADDING;
const DOT_RADIUS = 5;
const DOT_CENTER_X = PANEL_PADDING + DOT_RADIUS;
const DOT_TEXT_GAP = 16;
export const TEXT_AFTER_DOT_X = PANEL_PADDING + 2 * DOT_RADIUS + DOT_TEXT_GAP;
export const META_SIZE = 13;

export function panelFrame(height: number, theme: Theme): string {
  return `<rect x="0.5" y="0.5" width="${PANEL_WIDTH - 1}" height="${height - 1}" rx="14" fill="${theme.surface}" stroke="${theme.border}"/>`;
}

export function activityDot(cy: number, active: boolean, theme: Theme): string {
  const dot = `<circle cx="${DOT_CENTER_X}" cy="${cy}" r="${DOT_RADIUS}" fill="${active ? theme.spike : theme.spikeQuiet}"/>`;
  if (!active) return dot;
  return `<circle class="pulse" cx="${DOT_CENTER_X}" cy="${cy}" r="${DOT_RADIUS}" fill="${theme.spike}"/>\n${dot}`;
}

export function panelCss(): string {
  return [
    `text{font-family:"${MONO_FAMILY}",ui-monospace,monospace;white-space:pre}`,
    ".pulse{opacity:0;transform-box:fill-box;transform-origin:center;animation:pulse 2.4s ease-out infinite}",
    "@keyframes pulse{0%{opacity:.6;transform:scale(1)}100%{opacity:0;transform:scale(3.2)}}",
  ].join("");
}
