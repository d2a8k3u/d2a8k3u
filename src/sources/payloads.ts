import type { Commit, PublicRepo } from "../repos/model.ts";

type Payload = Readonly<Record<string, unknown>>;

const HTTP_OK = 200;
const HTTP_NOT_FOUND = 404;
const HTTP_CONFLICT_EMPTY_REPOSITORY = 409;

export function parseLatestCommitResponse(status: number, body: unknown): Commit | null {
  if (status === HTTP_NOT_FOUND || status === HTTP_CONFLICT_EMPTY_REPOSITORY) return null;
  if (status !== HTTP_OK) throw new Error(`Latest commit request failed with status ${status}`);
  return parseLatestCommit(body);
}

export function parseLatestCommit(body: unknown): Commit {
  if (!Array.isArray(body) || body.length === 0)
    throw new Error("Expected a non-empty list of commits");
  const commit = asPayload(asPayload(body[0], "commits[0]").commit, "commit");
  const committer = asPayload(commit.committer, "commit.committer");
  const subject = requireString(commit, "message").split("\n")[0] ?? "";
  return { subject, committedAt: requireDate(committer, "date") };
}

export function parsePublicRepos(status: number, body: unknown): PublicRepo[] {
  if (status !== HTTP_OK) throw new Error(`Repository list request failed with status ${status}`);
  if (!Array.isArray(body)) throw new Error("Expected a list of repositories");
  return body.map((item, index) => {
    const repo = asPayload(item, `repos[${index}]`);
    return { name: requireString(repo, "name"), isFork: requireBoolean(repo, "fork") };
  });
}

function asPayload(value: unknown, label: string): Payload {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`Expected ${label} to be an object`);
  }
  return value as Payload;
}

function requireString(payload: Payload, field: string): string {
  const value = payload[field];
  if (typeof value !== "string") throw new Error(`Expected "${field}" to be a string`);
  return value;
}

function requireBoolean(payload: Payload, field: string): boolean {
  const value = payload[field];
  if (typeof value !== "boolean") throw new Error(`Expected "${field}" to be a boolean`);
  return value;
}

function requireDate(payload: Payload, field: string): Date {
  const date = new Date(requireString(payload, field));
  if (Number.isNaN(date.getTime())) throw new Error(`Expected "${field}" to be an ISO date`);
  return date;
}
