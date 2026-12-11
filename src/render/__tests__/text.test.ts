import assert from "node:assert/strict";
import { test } from "node:test";
import { escapeXml } from "../text.ts";

test("escapeXml keeps markup characters in profile copy as text", () => {
  assert.equal(escapeXml(`fix(<T> & "a" 'b')`), "fix(&lt;T&gt; &amp; &quot;a&quot; &apos;b&apos;)");
});
