import assert from "node:assert/strict";
import { test } from "node:test";
import { escapeXml, fitText, type Measure } from "../text.ts";

const byCharacters: Measure = (text) => text.length;
const wideW: Measure = (text) => [...text].reduce((sum, ch) => sum + (ch === "W" ? 3 : 1), 0);

test("escapeXml keeps markup characters from a commit subject as text", () => {
  assert.equal(escapeXml(`fix(<T> & "a" 'b')`), "fix(&lt;T&gt; &amp; &quot;a&quot; &apos;b&apos;)");
});

test("fitText keeps text that fits and cuts the rest with an ellipsis by measured width", () => {
  const cases: [string, number, Measure, string][] = [
    ["abc def", 7, byCharacters, "abc def"],
    ["abc defg", 7, byCharacters, "abc de…"],
    ["WWW aaa", 7, wideW, "WW…"],
  ];
  for (const [text, maxWidth, measure, expected] of cases) {
    assert.equal(fitText(text, maxWidth, measure), expected, text);
  }
});
