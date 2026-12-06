import { isActive, latestShipped, relativeAge } from "../repos/activity.ts";
import type { TrackedActivity } from "../repos/model.ts";
import { type FontFace, monoMeasure, svgDocument } from "./document.ts";
import {
  activityDot,
  META_SIZE,
  PANEL_RIGHT_EDGE,
  PANEL_WIDTH,
  panelCss,
  panelFrame,
  TEXT_AFTER_DOT_X,
} from "./panel.ts";
import { escapeXml, fitText, type Measure } from "./text.ts";
import type { Theme } from "./theme.ts";

export interface StatusLine {
  left: string;
  shipped: string;
  age: string;
}

export const AGE_SEPARATOR = " · ";
const STATUS_GAP = "    ";
const STATUS_HEIGHT = 56;
const STATUS_BASELINE = 33;

export function statusLine(
  activities: TrackedActivity,
  handle: string,
  now: Date,
  maxWidth: number,
  measure: Measure,
): StatusLine {
  const shipped = latestShipped(activities);
  const left = `${handle} · updated ${now.toISOString().slice(0, 10)}`;
  const prefix = `last shipped ${shipped.name}: `;
  const age = relativeAge(shipped.lastCommit.committedAt, now);
  const subjectBudget = maxWidth - measure(`${STATUS_GAP}${left}${prefix}${AGE_SEPARATOR}${age}`);
  const subject = fitText(shipped.lastCommit.subject, subjectBudget, measure);
  return { left, shipped: `${prefix}${subject}`, age };
}

export function renderStatus(
  activities: TrackedActivity,
  handle: string,
  theme: Theme,
  mono: FontFace,
  now: Date,
): string {
  const line = statusLine(
    activities,
    handle,
    now,
    PANEL_RIGHT_EDGE - TEXT_AFTER_DOT_X,
    monoMeasure(META_SIZE),
  );
  const active = isActive(latestShipped(activities).lastCommit.committedAt, now);

  const body = [
    panelFrame(STATUS_HEIGHT, theme),
    activityDot(STATUS_BASELINE - 5, active, theme),
    `<text x="${TEXT_AFTER_DOT_X}" y="${STATUS_BASELINE}" font-size="${META_SIZE}" fill="${theme.text}">${escapeXml(line.left)}</text>`,
    `<text x="${PANEL_RIGHT_EDGE}" y="${STATUS_BASELINE}" font-size="${META_SIZE}" text-anchor="end" fill="${theme.muted}">${escapeXml(line.shipped)}${AGE_SEPARATOR}<tspan fill="${theme.accentText}">${line.age}</tspan></text>`,
  ];

  return svgDocument({
    width: PANEL_WIDTH,
    height: STATUS_HEIGHT,
    title: `${line.left}, ${line.shipped}${AGE_SEPARATOR}${line.age}`,
    faces: [mono],
    css: panelCss(),
    body: body.join("\n"),
  });
}
