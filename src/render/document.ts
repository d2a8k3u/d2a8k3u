import { escapeXml, type Measure } from "./text.ts";

export interface FontFace {
  family: string;
  base64: string;
}

export interface SvgDocument {
  width: number;
  height: number;
  title: string;
  faces: readonly FontFace[];
  css: string;
  body: string;
}

export const SANS_FAMILY = "Inter Tight";
export const MONO_FAMILY = "JetBrains Mono";
const MONO_ADVANCE_EM = 0.6;

const REDUCED_MOTION_CSS = "@media (prefers-reduced-motion:reduce){*{animation:none!important}}";

export function monoMeasure(fontSizePx: number): Measure {
  return (text) => [...text].length * MONO_ADVANCE_EM * fontSizePx;
}

export function svgDocument(document: SvgDocument): string {
  const fontCss = document.faces.map(fontFaceCss).join("");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${document.width}" height="${document.height}" viewBox="0 0 ${document.width} ${document.height}" role="img" aria-labelledby="title">`,
    `<title id="title">${escapeXml(document.title)}</title>`,
    `<style>${fontCss}${document.css}${REDUCED_MOTION_CSS}</style>`,
    document.body,
    "</svg>",
    "",
  ].join("\n");
}

function fontFaceCss(face: FontFace): string {
  return `@font-face{font-family:"${face.family}";src:url(data:font/woff2;base64,${face.base64}) format("woff2");font-weight:100 900;font-display:block}`;
}
