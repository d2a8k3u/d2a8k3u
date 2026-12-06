import assert from "node:assert/strict";
import { test } from "node:test";
import { THEMES } from "../theme.ts";

const WCAG_AA_TEXT_CONTRAST = 4.5;

function channelLuminance(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

function contrast(foreground: string, background: string): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
}

test("every text color meets WCAG AA on every background of its theme", () => {
  for (const theme of THEMES) {
    for (const foreground of [theme.text, theme.muted, theme.accentText]) {
      for (const background of [theme.background, theme.surface]) {
        const ratio = contrast(foreground, background);
        assert.ok(
          ratio >= WCAG_AA_TEXT_CONTRAST,
          `${theme.name}: ${foreground} on ${background} is ${ratio.toFixed(2)}:1`,
        );
      }
    }
  }
});
