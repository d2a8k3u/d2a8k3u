import { mkdir, readFile, writeFile } from "node:fs/promises";
import { HERO_COPY, OWNER } from "./profile.ts";
import { type FontFace, MONO_FAMILY, SANS_FAMILY } from "./render/document.ts";
import { renderHero } from "./render/hero.ts";
import { renderStatus } from "./render/status.ts";
import { THEMES } from "./render/theme.ts";
import { isShippingRepo, type TrackedRepo, withCommits } from "./repos/activity.ts";
import {
  fetchLatestCommit,
  fetchMostRecentlyPushedRepos,
  githubHeaders,
} from "./sources/github.ts";
import type { RequestHeaders } from "./sources/http.ts";

const ASSETS_DIR = new URL("../assets/", import.meta.url);
const FONTS_DIR = new URL("../fonts/", import.meta.url);

async function fetchTrackedRepo(name: string, headers: RequestHeaders): Promise<TrackedRepo> {
  return { name, lastCommit: await fetchLatestCommit(OWNER, name, headers) };
}

async function fetchShippingRepos(headers: RequestHeaders): Promise<TrackedRepo[]> {
  const repos = await fetchMostRecentlyPushedRepos(OWNER, headers);
  const shipping = repos.filter((repo) => isShippingRepo(repo, OWNER));
  return Promise.all(shipping.map(({ name }) => fetchTrackedRepo(name, headers)));
}

async function loadFont(family: string, file: string): Promise<FontFace> {
  const bytes = await readFile(new URL(file, FONTS_DIR));
  return { family, base64: bytes.toString("base64") };
}

const now = new Date();
const headers = githubHeaders(OWNER, process.env.GITHUB_TOKEN);
const [sans, mono, trackedRepos] = await Promise.all([
  loadFont(SANS_FAMILY, "InterTight.woff2"),
  loadFont(MONO_FAMILY, "JetBrainsMono.woff2"),
  fetchShippingRepos(headers),
]);
const activities = withCommits(trackedRepos);
const withoutCommits = trackedRepos.filter((repo) => repo.lastCommit === null);
if (withoutCommits.length > 0) {
  console.log(`No commits yet: ${withoutCommits.map((repo) => repo.name).join(", ")}`);
}

const files = new Map<string, string>();
for (const theme of THEMES) {
  files.set(`hero-${theme.name}.svg`, renderHero(HERO_COPY, theme, sans, mono));
  files.set(`status-${theme.name}.svg`, renderStatus(activities, OWNER, theme, mono, now));
}

await mkdir(ASSETS_DIR, { recursive: true });
await Promise.all([...files].map(([name, svg]) => writeFile(new URL(name, ASSETS_DIR), svg)));
console.log(`Wrote ${files.size} SVGs to assets/`);
