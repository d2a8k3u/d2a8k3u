export interface Commit {
  subject: string;
  committedAt: Date;
}

export interface PublicRepo {
  name: string;
  isFork: boolean;
}

export interface RepoActivity {
  name: string;
  lastCommit: Commit;
}

export type TrackedActivity = readonly [RepoActivity, ...RepoActivity[]];
