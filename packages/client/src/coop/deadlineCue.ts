/**
 * The deadline's warning (Les Partiels): while the wall waits (`deadline.delay` seconds into each
 * attempt), the camera pulls out over the whole level so the team sees the route, and the HUD
 * counts down to the wall's start; then the camera comes back to the group. Pure logic: CoopScene
 * feeds the level time and applies the result.
 */
import type { CameraBox } from "./groupCamera";

/** The overview ends this long before the wall starts, seconds: the camera is back on the group when it moves. */
export const OVERVIEW_LEAD = 0.8;
/** "DEADLINE !" stays this long once the wall moves, seconds. */
export const GO_SHOWN = 1.2;

export interface DeadlineCue {
  /** Show the whole level (the route) instead of the group. */
  overview: boolean;
  /** HUD text, or null: "Deadline dans 3", then "DEADLINE !". */
  text: string | null;
}

/** What to show `t` seconds into an attempt of a level whose wall waits `delay` seconds (no wall: null). */
export function deadlineCue(t: number, delay: number | null): DeadlineCue {
  if (delay === null) return { overview: false, text: null };
  if (t < delay) return { overview: t < delay - OVERVIEW_LEAD, text: `Deadline dans ${Math.ceil(delay - t)}` };
  return { overview: false, text: t < delay + GO_SHOWN ? "DEADLINE !" : null };
}

/** The largest overview, cells: past it (the long challenges), the route ahead of the team only. */
export const OVERVIEW_MAX_W = 110;
export const OVERVIEW_MAX_H = 62;

/**
 * The box the camera frames for the overview: the whole level, or on a level too big for that, the
 * route ahead of the team (`team`: the boxes around the players): from just behind them, to the
 * right, and more above them than below (the courses climb).
 */
export function overviewBox(levelW: number, levelH: number, team: readonly CameraBox[] = []): CameraBox {
  if ((levelW <= OVERVIEW_MAX_W && levelH <= OVERVIEW_MAX_H) || team.length === 0) return { x: 0, y: 0, w: levelW, h: levelH };
  const left = Math.min(...team.map((b) => b.x));
  const cy = (Math.min(...team.map((b) => b.y)) + Math.max(...team.map((b) => b.y + b.h))) / 2;
  const w = Math.min(levelW, OVERVIEW_MAX_W);
  const h = Math.min(levelH, OVERVIEW_MAX_H);
  const clamp = (v: number, hi: number) => Math.max(0, Math.min(hi, v));
  return { x: clamp(left - 10, levelW - w), y: clamp(cy - h * 0.65, levelH - h), w, h };
}
