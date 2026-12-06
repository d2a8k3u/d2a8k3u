export type Measure = (text: string) => number;

const ELLIPSIS = "…";

const XML_ENTITIES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

export function escapeXml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => XML_ENTITIES[character] ?? character);
}

export function fitText(text: string, maxWidth: number, measure: Measure): string {
  const trimmed = text.trim();
  if (measure(trimmed) <= maxWidth) return trimmed;
  const room = maxWidth - measure(ELLIPSIS);
  return trimmed.slice(0, fittingPrefixLength(trimmed, room, measure)).trimEnd() + ELLIPSIS;
}

function fittingPrefixLength(text: string, maxWidth: number, measure: Measure): number {
  let length = 0;
  for (const character of text) {
    const next = length + character.length;
    if (measure(text.slice(0, next)) > maxWidth) break;
    length = next;
  }
  return length;
}
