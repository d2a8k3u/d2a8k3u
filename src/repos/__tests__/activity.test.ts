import assert from "node:assert/strict";
import { test } from "node:test";
import { isActive, isShippingRepo, latestShipped, relativeAge, withCommits } from "../activity.ts";
import type { PublicRepo } from "../model.ts";
import { repoActivity } from "./fixtures.ts";

const NOW = new Date("2026-12-06T05:00:00Z");
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

const before = (ms: number): Date => new Date(NOW.getTime() - ms);

test("relativeAge picks the largest whole unit at each boundary", () => {
  const cases: [number, string][] = [
    [59 * 1000, "just now"],
    [MINUTE_MS, "1m ago"],
    [HOUR_MS - 1, "59m ago"],
    [HOUR_MS, "1h ago"],
    [DAY_MS - 1, "23h ago"],
    [DAY_MS, "1d ago"],
    [45 * DAY_MS, "45d ago"],
  ];
  for (const [ageMs, expected] of cases) {
    assert.equal(relativeAge(before(ageMs), NOW), expected, `age ${ageMs} ms`);
  }
});

test("isActive holds for a commit younger than seven days only", () => {
  assert.equal(isActive(before(7 * DAY_MS - 1), NOW), true);
  assert.equal(isActive(before(7 * DAY_MS), NOW), false);
});

test("forks and the profile repository itself never count as shipped work", () => {
  const cases: [PublicRepo, boolean][] = [
    [{ name: "agentic-team", isFork: false }, true],
    [{ name: "seo-skills", isFork: true }, false],
    [{ name: "d2a8k3u", isFork: false }, false],
  ];
  for (const [repo, expected] of cases) {
    assert.equal(isShippingRepo(repo, "d2a8k3u"), expected, repo.name);
  }
});

test("repositories without a commit yet are left out, and none at all is an error", () => {
  const typoseek = repoActivity("typoseek", "2026-12-05T15:14:33Z");
  assert.deepEqual(
    withCommits([
      { name: "not-created-yet", lastCommit: null },
      typoseek,
      { name: "cucumber", lastCommit: null },
    ]),
    [typoseek],
  );
  assert.throws(
    () => withCommits([{ name: "not-created-yet", lastCommit: null }]),
    /No tracked repository has a commit yet/,
  );
});

test("last shipped is the most recent commit across the tracked repositories", () => {
  const activities = [
    repoActivity("adaptive-cognitive-memory", "2026-12-03T09:21:38Z"),
    repoActivity("typoseek", "2026-12-05T15:14:33Z"),
    repoActivity("claude-marketplace", "2026-12-04T10:00:00Z"),
  ] as const;
  assert.equal(latestShipped(activities).name, "typoseek");
});
