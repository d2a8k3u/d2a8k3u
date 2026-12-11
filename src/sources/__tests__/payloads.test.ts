import assert from "node:assert/strict";
import { test } from "node:test";
import { parseLatestCommit, parseLatestCommitResponse, parsePublicRepos } from "../payloads.ts";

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

test("public repositories become their names and fork flags", () => {
  const reposPayload = [
    { name: "agentic-team", fork: false, archived: false },
    { name: "seo-skills", fork: true, archived: true },
  ];
  assert.deepEqual(parsePublicRepos(200, reposPayload), [
    { name: "agentic-team", isFork: false },
    { name: "seo-skills", isFork: true },
  ]);
});

test("a failed or malformed repository listing throws instead of emptying the card", () => {
  const cases: [string, number, unknown, RegExp][] = [
    ["failed request", 403, { message: "API rate limit exceeded" }, /403/],
    ["not a list", 200, { message: "Not Found" }, /Expected a list of repositories/],
    ["repository not an object", 200, [null], /Expected repos\[0\] to be an object/],
    ["name missing", 200, [{ fork: false }], /"name"/],
    ["fork flag missing", 200, [{ name: "agentic-team" }], /"fork"/],
  ];
  for (const [name, status, payload, failure] of cases) {
    assert.throws(() => parsePublicRepos(status, payload), failure, name);
  }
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
