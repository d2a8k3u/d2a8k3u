import type { Commit, PublicRepo } from "../repos/model.ts";
import { getJson, type RequestHeaders } from "./http.ts";
import { parseLatestCommitResponse, parsePublicRepos } from "./payloads.ts";

const MAX_REPOS_PER_PAGE = 100;

export function githubHeaders(owner: string, token: string | undefined): RequestHeaders {
  const headers = {
    accept: "application/vnd.github+json",
    "x-github-api-version": "2022-11-28",
    "user-agent": `${owner}-profile-refresh`,
  };
  return token === undefined ? headers : { ...headers, authorization: `Bearer ${token}` };
}

export async function fetchMostRecentlyPushedRepos(
  owner: string,
  headers: RequestHeaders,
): Promise<PublicRepo[]> {
  const url = `https://api.github.com/users/${owner}/repos?type=owner&sort=pushed&direction=desc&per_page=${MAX_REPOS_PER_PAGE}`;
  const { status, body } = await getJson(url, headers);
  return parsePublicRepos(status, body);
}

export async function fetchLatestCommit(
  owner: string,
  name: string,
  headers: RequestHeaders,
): Promise<Commit | null> {
  const url = `https://api.github.com/repos/${owner}/${name}/commits?per_page=1`;
  const { status, body } = await getJson(url, headers);
  return parseLatestCommitResponse(status, body);
}
