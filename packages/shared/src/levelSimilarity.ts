import { parseLevel, type LevelDefinition } from "./level";
import { OBJECT_DEFS } from "./objects";

/**
 * How much two maps look alike, so a new race map cannot be a copy (or a near copy) of
 * another one. Three measures, each between 0 (nothing in common) and 1 (identical):
 *
 * - `solid`: Jaccard index (shared / total) of the solid cells: terrain, plus the map's own
 *   solid objects (platforms, springs, cannons...). Catches copies and small edits.
 * - `floor`: Jaccard index of the standing cells (an empty cell with a solid cell under it).
 *   That is where players run, so two maps with different decoration but the same floors
 *   play the same way.
 * - `shape`: weighted Jaccard of the solid density in coarse blocks (BLOCK_W x BLOCK_H
 *   cells). Catches the same silhouette with the details changed.
 *
 * Each measure is the best over a few alignments: the second map shifted by up to MAX_DX
 * cells sideways and MAX_DY up or down, and mirrored left to right (a mirrored map is the
 * same map run the other way). Cells outside a map count as empty.
 */
export interface LevelSimilarity {
  solid: number;
  floor: number;
  shape: number;
}

export const MAX_DX = 8;
export const MAX_DY = 3;
export const BLOCK_W = 4;
export const BLOCK_H = 3;

/**
 * Highest value of each measure allowed between two race maps (a test checks every pair).
 * Set from the ten original maps (2026-12-01), which are all different maps: their closest
 * pair on each measure is solid 0.452 (La Grotte / Le Puits), floor 0.375 (L'Usine / Le Puits)
 * and shape 0.603 (Le Parc / La Jungle). The limits sit just above, so every original pair
 * passes and a new map must be at least as different from every other map as the two closest
 * originals are.
 */
export const SIMILARITY_LIMITS: LevelSimilarity = { solid: 0.46, floor: 0.38, shape: 0.61 };

/**
 * Stricter goal for a new map: about the 90th percentile of the 45 original pairs (4, 3 and
 * 4 of them are above it on solid, floor and shape). Only `compare-levels` reports it; the
 * test enforces the limits.
 */
export const SIMILARITY_TARGETS: LevelSimilarity = { solid: 0.38, floor: 0.33, shape: 0.51 };

interface Grids {
  width: number;
  height: number;
  solid: Uint8Array;
  floor: Uint8Array;
}

function grids(def: LevelDefinition, mirror: boolean): Grids {
  const level = parseLevel(def);
  const { width, height } = level;
  const solid = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) solid[i] = level.solid[i] ? 1 : 0;
  for (const o of level.initialObjects) if (OBJECT_DEFS[o.kind].solid) solid[o.y * width + o.x] = 1;
  const floor = new Uint8Array(width * height);
  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width; x++) {
      if (!solid[y * width + x] && solid[(y + 1) * width + x]) floor[y * width + x] = 1;
    }
  }
  if (!mirror) return { width, height, solid, floor };
  const flip = (g: Uint8Array) => {
    const out = new Uint8Array(width * height);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) out[y * width + x] = g[y * width + (width - 1 - x)]!;
    return out;
  };
  return { width, height, solid: flip(solid), floor: flip(floor) };
}

/** Best Jaccard index of two cell sets over the shifts of `b`. */
function bestJaccard(a: Grids, b: Grids, pick: (g: Grids) => Uint8Array): number {
  const ga = pick(a);
  const gb = pick(b);
  const countA = ga.reduce((s, v) => s + v, 0);
  const countB = gb.reduce((s, v) => s + v, 0);
  if (countA + countB === 0) return 1;
  let best = 0;
  for (let dy = -MAX_DY; dy <= MAX_DY; dy++) {
    for (let dx = -MAX_DX; dx <= MAX_DX; dx++) {
      // Cells of b that land inside a, shared with a.
      let shared = 0;
      for (let y = 0; y < b.height; y++) {
        const ay = y + dy;
        if (ay < 0 || ay >= a.height) continue;
        for (let x = 0; x < b.width; x++) {
          const ax = x + dx;
          if (ax < 0 || ax >= a.width) continue;
          if (gb[y * b.width + x] && ga[ay * a.width + ax]) shared++;
        }
      }
      // Cells of b shifted out of a still count in the union.
      const j = shared / (countA + countB - shared);
      if (j > best) best = j;
    }
  }
  return best;
}

/** Solid density per coarse block, with the map placed at a cell offset. */
function blocks(g: Grids, dx: number, dy: number, cols: number, rows: number): Float64Array {
  const out = new Float64Array(cols * rows);
  for (let y = 0; y < g.height; y++) {
    for (let x = 0; x < g.width; x++) {
      if (!g.solid[y * g.width + x]) continue;
      const bx = Math.floor((x + dx) / BLOCK_W);
      const by = Math.floor((y + dy) / BLOCK_H);
      if (bx < 0 || by < 0 || bx >= cols || by >= rows) throw new Error("levelSimilarity: block grid too small");
      out[by * cols + bx]! += 1 / (BLOCK_W * BLOCK_H);
    }
  }
  return out;
}

/**
 * Best weighted Jaccard of the coarse blocks over the shifts of `b`. The block grid is also
 * tried at every phase (a placed 0..BLOCK_W-1 and 0..BLOCK_H-1 cells in), so the result does
 * not depend on which map the grid is anchored to: levelSimilarity(a, b) equals (b, a).
 */
function bestShape(a: Grids, b: Grids): number {
  // Room for a phase of up to BLOCK_W-1 cells plus a shift of 2 * MAX_DX: no cell is cut off.
  const cols = Math.ceil((Math.max(a.width, b.width) + BLOCK_W + 2 * MAX_DX) / BLOCK_W);
  const rows = Math.ceil((Math.max(a.height, b.height) + BLOCK_H + 2 * MAX_DY) / BLOCK_H);
  const cacheB = new Map<number, Float64Array>();
  const blocksB = (ox: number, oy: number): Float64Array => {
    const key = (oy + 64) * 1024 + (ox + 64);
    let out = cacheB.get(key);
    if (!out) cacheB.set(key, (out = blocks(b, ox, oy, cols, rows)));
    return out;
  };
  let best = 0;
  for (let py = 0; py < BLOCK_H; py++) {
    for (let px = 0; px < BLOCK_W; px++) {
      // a sits px, py cells into the grid; b is shifted from there. Offsets are kept >= 0 by
      // moving both maps MAX_DX, MAX_DY cells in, so no cell of either falls off the left/top.
      const ax = px + MAX_DX;
      const ay = py + MAX_DY;
      const ba = blocks(a, ax, ay, cols, rows);
      for (let dy = -MAX_DY; dy <= MAX_DY; dy++) {
        for (let dx = -MAX_DX; dx <= MAX_DX; dx++) {
          const bb = blocksB(ax + dx, ay + dy);
          let min = 0;
          let max = 0;
          for (let i = 0; i < ba.length; i++) {
            min += Math.min(ba[i]!, bb[i]!);
            max += Math.max(ba[i]!, bb[i]!);
          }
          const s = max === 0 ? 1 : min / max;
          if (s > best) best = s;
        }
      }
    }
  }
  return best;
}

export function levelSimilarity(a: LevelDefinition, b: LevelDefinition): LevelSimilarity {
  const ga = grids(a, false);
  let best: LevelSimilarity = { solid: 0, floor: 0, shape: 0 };
  for (const mirror of [false, true]) {
    const gb = grids(b, mirror);
    best = {
      solid: Math.max(best.solid, bestJaccard(ga, gb, (g) => g.solid)),
      floor: Math.max(best.floor, bestJaccard(ga, gb, (g) => g.floor)),
      shape: Math.max(best.shape, bestShape(ga, gb)),
    };
  }
  return best;
}

/** The measures of `s` above SIMILARITY_LIMITS (empty when the two maps are different enough). */
export function similarityProblems(s: LevelSimilarity, limits: LevelSimilarity = SIMILARITY_LIMITS): string[] {
  return (Object.keys(limits) as Array<keyof LevelSimilarity>)
    .filter((k) => s[k] > limits[k])
    .map((k) => `${k} ${s[k].toFixed(3)} > ${limits[k]}`);
}
