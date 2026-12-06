import type { Commit } from "../repos/model.ts";
import { getJson, type RequestHeaders } from "./http.ts";
import { parseLatestCommitResponse } from "./payloads.ts";

export function githubHeaders(owner: string, token: string | undefined): RequestHeaders {
  const headers = {
    accept: "application/vnd.github+json",
    "x-github-api-version": "2022-11-28",
    "user-agent": `${owner}-profile-refresh`,
  };
  return token === undefined ? headers : { ...headers, authorization: `Bearer ${token}` };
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
