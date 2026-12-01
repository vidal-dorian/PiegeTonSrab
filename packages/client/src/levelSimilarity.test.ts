import { describe, expect, it } from "vitest";
import { levelSimilarity, RACE_LEVELS, SIMILARITY_LIMITS, similarityProblems, type LevelDefinition } from "@game/shared";

const base = RACE_LEVELS[0]!;
const variant = (name: string, rows: string[]): LevelDefinition => ({ name, rows });

describe("level similarity", () => {
  it("a map is identical to itself, to its mirror and nearly to a shifted copy", () => {
    expect(levelSimilarity(base, base)).toEqual({ solid: 1, floor: 1, shape: 1 });
    const mirror = variant("mirror", base.rows.map((r) => [...r].reverse().join("")));
    expect(levelSimilarity(base, mirror)).toEqual({ solid: 1, floor: 1, shape: 1 });
    const shifted = variant("shifted", base.rows.map((r) => ".." + r.slice(0, -2)));
    expect(similarityProblems(levelSimilarity(base, shifted))).toHaveLength(3);
  });

  it("a map with a few blocks moved is still too close", () => {
    // Clear the top half: the bottom (ground and most floors) is kept as it is.
    const rows = base.rows.map((r, y) => (y < 9 ? r.replace(/#/g, ".") : r));
    expect(similarityProblems(levelSimilarity(base, variant("edited", rows))).length).toBeGreaterThan(0);
  });

  it("every pair of race maps is different enough, and names are unique", () => {
    const names = RACE_LEVELS.map((d) => d.name);
    expect(new Set(names).size).toBe(names.length);
    const problems: string[] = [];
    for (let i = 0; i < RACE_LEVELS.length; i++) {
      for (let j = i + 1; j < RACE_LEVELS.length; j++) {
        const a = RACE_LEVELS[i]!;
        const b = RACE_LEVELS[j]!;
        for (const p of similarityProblems(levelSimilarity(a, b))) problems.push(`${a.name} / ${b.name}: ${p}`);
      }
    }
    expect(problems, `limits ${JSON.stringify(SIMILARITY_LIMITS)}`).toEqual([]);
  });
});
