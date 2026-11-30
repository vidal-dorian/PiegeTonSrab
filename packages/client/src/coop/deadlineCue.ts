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

/** The box the camera frames for the overview: the whole level. */
export function overviewBox(levelW: number, levelH: number): CameraBox {
  return { x: 0, y: 0, w: levelW, h: levelH };
}
