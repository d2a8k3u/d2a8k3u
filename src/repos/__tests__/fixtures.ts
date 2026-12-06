import type { RepoActivity } from "../model.ts";

export function repoActivity(
  name: string,
  committedAt: string,
  subject = "feat: something",
): RepoActivity {
  return { name, lastCommit: { subject, committedAt: new Date(committedAt) } };
}
