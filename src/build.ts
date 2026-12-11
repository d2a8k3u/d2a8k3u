import { mkdir, readFile, writeFile } from "node:fs/promises";
import { HERO_COPY } from "./profile.ts";
import { type FontFace, MONO_FAMILY, SANS_FAMILY } from "./render/document.ts";
import { renderHero } from "./render/hero.ts";
import { THEMES } from "./render/theme.ts";

const ASSETS_DIR = new URL("../assets/", import.meta.url);
const FONTS_DIR = new URL("../fonts/", import.meta.url);

async function loadFont(family: string, file: string): Promise<FontFace> {
  const bytes = await readFile(new URL(file, FONTS_DIR));
  return { family, base64: bytes.toString("base64") };
}

const [sans, mono] = await Promise.all([
  loadFont(SANS_FAMILY, "InterTight.woff2"),
  loadFont(MONO_FAMILY, "JetBrainsMono.woff2"),
]);

const files = new Map(
  THEMES.map((theme) => [`hero-${theme.name}.svg`, renderHero(HERO_COPY, theme, sans, mono)]),
);

await mkdir(ASSETS_DIR, { recursive: true });
await Promise.all([...files].map(([name, svg]) => writeFile(new URL(name, ASSETS_DIR), svg)));
console.log(`Wrote ${files.size} SVGs to assets/`);
