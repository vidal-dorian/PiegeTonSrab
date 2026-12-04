/**
 * « Les Défis »: twenty co-op levels outside Ruben's story, played in any order from the lobby's
 * second button. Their difficulty rises from 1 to 20, with their traps mixed (two levels in a row
 * never share their main ones). Notes: docs/coop-levels.md, "Les Défis".
 *
 * The server plays one flat list, the story first and the challenges after it (COOP_PLAYABLE): a
 * `coopPlay` index is an index into it. The story's indices are unchanged.
 */
import type { CoopLevelDef } from "./levelFormat";
import { COOP_LEVELS } from "./levelList";
import { CHALLENGE_DEFS } from "./levels/defis";

export const COOP_CHALLENGES: readonly CoopLevelDef[] = CHALLENGE_DEFS;

/** Every level a room can play: the story (0 .. COOP_LEVELS.length - 1), then the challenges. */
export const COOP_PLAYABLE: readonly CoopLevelDef[] = [...COOP_LEVELS, ...COOP_CHALLENGES];

/** The two sets of levels the lobby offers. */
export type CoopLevelSet = "story" | "defis";

/** Which set the level at `index` of COOP_PLAYABLE (or of a list whose story is `storyCount` long) belongs to. */
export function levelSetOf(index: number, storyCount: number = COOP_LEVELS.length): CoopLevelSet {
  return index >= storyCount ? "defis" : "story";
}

/**
 * The level to offer after `index` is cleared: the next one of the same set, or `index` itself
 * after a set's last level (the story's finale, the twentieth challenge).
 */
export function nextInSet(index: number, total: number, storyCount: number = COOP_LEVELS.length): number {
  const end = levelSetOf(index, storyCount) === "story" ? storyCount : total;
  return Math.min(index + 1, end - 1);
}
