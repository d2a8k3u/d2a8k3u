import assert from "node:assert/strict";
import { test } from "node:test";
import { parseLatestCommit, parseLatestCommitResponse } from "../payloads.ts";

const commitsPayload = [
  {
    sha: "abc123",
    commit: {
      message:
        "perf(engine): search large indexes faster (#8)\n\nLonger body that is not the subject.",
      committer: { date: "2026-12-05T15:14:33Z" },
    },
  },
];

test("the latest commit becomes its subject line and commit date", () => {
  assert.deepEqual(parseLatestCommit(commitsPayload), {
    subject: "perf(engine): search large indexes faster (#8)",
    committedAt: new Date("2026-12-05T15:14:33Z"),
  });
});

test("a repository that does not exist yet or is empty has no latest commit, other failures throw", () => {
  assert.deepEqual(
    parseLatestCommitResponse(200, commitsPayload),
    parseLatestCommit(commitsPayload),
  );
  assert.equal(parseLatestCommitResponse(404, { message: "Not Found" }), null);
  assert.equal(parseLatestCommitResponse(409, { message: "Git Repository is empty." }), null);
  assert.throws(() => parseLatestCommitResponse(500, { message: "Server Error" }), /500/);
});

test("malformed commit payloads are rejected with the field that broke", () => {
  const cases: [string, unknown, RegExp][] = [
    ["no commits", [], /commits/],
    ["commit missing", [{ sha: "abc123" }], /Expected commit to be an object/],
    [
      "unreadable commit date",
      [{ commit: { message: "x", committer: { date: "yesterday" } } }],
      /date/,
    ],
  ];
  for (const [name, payload, field] of cases) {
    assert.throws(() => parseLatestCommit(payload), field, name);
  }
});
