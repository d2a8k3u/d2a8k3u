import type { Commit, PublicRepo, RepoActivity, TrackedActivity } from "./model.ts";

export interface TrackedRepo {
  name: string;
  lastCommit: Commit | null;
}

export function isShippingRepo(repo: PublicRepo, owner: string): boolean {
  const isProfileRepo = repo.name === owner;
  return !repo.isFork && !isProfileRepo;
}

export function withCommits(repos: readonly TrackedRepo[]): TrackedActivity {
  const active = repos.flatMap(({ name, lastCommit }) =>
    lastCommit === null ? [] : [{ name, lastCommit }],
  );
  const [first, ...rest] = active;
  if (first === undefined) throw new Error("No tracked repository has a commit yet");
  return [first, ...rest];
}

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const ACTIVE_WINDOW_MS = 7 * DAY_MS;

export function relativeAge(since: Date, now: Date): string {
  const ageMs = now.getTime() - since.getTime();
  if (ageMs >= DAY_MS) return `${Math.floor(ageMs / DAY_MS)}d ago`;
  if (ageMs >= HOUR_MS) return `${Math.floor(ageMs / HOUR_MS)}h ago`;
  if (ageMs >= MINUTE_MS) return `${Math.floor(ageMs / MINUTE_MS)}m ago`;
  return "just now";
}

export function isActive(lastCommitAt: Date, now: Date): boolean {
  return now.getTime() - lastCommitAt.getTime() < ACTIVE_WINDOW_MS;
}

export function latestShipped(activities: TrackedActivity): RepoActivity {
  return activities.reduce((latest, current) =>
    current.lastCommit.committedAt > latest.lastCommit.committedAt ? current : latest,
  );
}
