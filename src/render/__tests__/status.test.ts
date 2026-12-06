import assert from "node:assert/strict";
import { test } from "node:test";
import { repoActivity } from "../../repos/__tests__/fixtures.ts";
import { AGE_SEPARATOR, renderStatus, statusLine } from "../status.ts";
import { THEMES } from "../theme.ts";

const NOW = new Date("2026-12-06T05:00:00Z");

test("a long commit subject is cut so the status line fits its width", () => {
  const maxChars = 96;
  const subject =
    "perf(engine): search large indexes faster with a smaller heap and fewer allocations per query (#8)";
  const line = statusLine(
    [repoActivity("typoseek", "2026-12-05T15:14:33Z", subject)],
    "d2a8k3u",
    NOW,
    maxChars,
    (text) => text.length,
  );
  const rendered = `${line.left} | ${line.shipped}${AGE_SEPARATOR}${line.age}`;
  assert.ok(
    line.left.length + line.shipped.length + AGE_SEPARATOR.length + line.age.length <= maxChars,
    rendered,
  );
  assert.match(line.shipped, /^last shipped typoseek: perf\(engine\): search large.*…$/);
  assert.equal(line.age, "13h ago");
});

test("the status line keeps markup in a commit subject as escaped text", () => {
  const [theme] = THEMES;
  assert.ok(theme);
  const svg = renderStatus(
    [repoActivity("typoseek", "2026-12-05T15:14:33Z", "accept Array<T> & co")],
    "d2a8k3u",
    theme,
    { family: "JetBrains Mono", base64: "AAAA" },
    NOW,
  );
  assert.ok(svg.includes("Array&lt;T&gt; &amp; co"), "commit subject escaped");
  assert.ok(!svg.includes("<T>"), "no raw markup from repository text");
});
