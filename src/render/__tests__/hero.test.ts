import assert from "node:assert/strict";
import { test } from "node:test";
import { renderHero } from "../hero.ts";
import { THEMES } from "../theme.ts";

const FONT = { family: "Inter Tight", base64: "AAAA" };

test("the hero statement shows accent words in the accent color and reads in full as the title", () => {
  const [theme] = THEMES;
  assert.ok(theme);
  const svg = renderHero(
    {
      name: "Ada",
      statement: [
        { text: "Logic", accent: true },
        { text: " beats ", accent: false },
        { text: "guessing", accent: true },
        { text: ".", accent: false },
      ],
      details: "engineer",
    },
    theme,
    FONT,
    FONT,
  );
  const accent = `<tspan fill="${theme.accentText}">`;
  assert.ok(
    svg.includes(`>${accent}Logic</tspan> beats ${accent}guessing</tspan>.</text>`),
    "accent words wrapped, plain words not",
  );
  assert.ok(svg.includes('<title id="title">Ada. Logic beats guessing. engineer</title>'));
});
