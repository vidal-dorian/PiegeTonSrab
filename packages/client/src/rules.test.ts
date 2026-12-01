import { describe, expect, it } from "vitest";
import {
  createRng,
  drawFromBag,
  DEFAULT_GAME_CONFIG as cfg,
  drawOffer,
  gameWinner,
  objectsForRound,
  scoreRound,
  type RaceResult,
} from "@game/shared";

const r = (playerId: string, finishTime: number | null, killedBy: string | null = null): RaceResult => ({
  playerId,
  finishTime,
  killedBy,
});
const totals = (results: RaceResult[], solo = false) =>
  Object.fromEntries(scoreRound(results, cfg, solo).lines.map((l) => [l.playerId, l.total]));

describe("rules", () => {
  it("3 objects for the first 3 rounds, then 2", () => {
    for (const players of [1, 2, 3, 4]) {
      expect([1, 2, 3, 4, 10].map((n) => objectsForRound(cfg, n, players))).toEqual([3, 3, 3, 2, 2]);
    }
  });

  it("2 objects from round 1 in a full room of 5", () => {
    expect([1, 2, 3, 4, 10].map((n) => objectsForRound(cfg, n, 5))).toEqual([2, 2, 2, 2, 2]);
  });

  it("draw is reproducible from its seed and has the requested size", () => {
    const a = drawOffer(createRng(42), 5);
    const b = drawOffer(createRng(42), 5);
    expect(a).toHaveLength(5);
    expect(a).toEqual(b);
  });

  it("eraser: never without the chance, at most one per offer, rare with the default chance", () => {
    const rng = createRng(7);
    for (let i = 0; i < 200; i++) expect(drawOffer(rng, 5, 0)).not.toContain("eraser");
    let offersWithEraser = 0;
    for (let i = 0; i < 2000; i++) {
      const offer = drawOffer(rng, 5, cfg.eraserChance);
      const erasers = offer.filter((k) => k === "eraser").length;
      expect(erasers).toBeLessThanOrEqual(1);
      expect(offer).toHaveLength(5);
      offersWithEraser += erasers;
    }
    expect(offersWithEraser / 2000).toBeCloseTo(cfg.eraserChance, 1);
  });

  it("finish 2, first +1, only finisher +1, kills +1 each", () => {
    expect(totals([r("a", 10), r("b", null, "a"), r("c", null, "a")])).toEqual({ a: 6, b: 0, c: 0 });
    expect(totals([r("a", 10), r("b", 12), r("c", null, "b")])).toEqual({ a: 3, b: 3, c: 0 });
  });

  it("2 victims a round count at full value, each further one 0.5", () => {
    const res = [r("a", 10), r("b", null, "a"), r("c", null, "a"), r("d", null, "a")];
    expect(scoreRound(res, cfg).lines.find((l) => l.playerId === "a")).toMatchObject({ kills: 2.5, victims: 3 });
  });

  it("dying to your own object gives nothing", () => {
    expect(totals([r("a", null, "a"), r("b", 10)])).toEqual({ a: 0, b: 4 });
  });

  it("everyone finished: nobody scores (except in solo test mode)", () => {
    expect(scoreRound([r("a", 10), r("b", 11)], cfg).verdict).toBe("everyone-finished");
    expect(totals([r("a", 10), r("b", 11)])).toEqual({ a: 0, b: 0 });
    expect(totals([r("a", 10)], true)).toEqual({ a: 4 });
  });

  it("nobody finished: no race points, each trap kill is worth 0.5", () => {
    const s = scoreRound([r("a", null, "b"), r("b", null)], cfg);
    expect(s.verdict).toBe("nobody-finished");
    expect(totals([r("a", null, "b"), r("b", null)])).toEqual({ a: 0, b: 0.5 });
  });

  it("game ends at the target with a single leader; a tie plays on", () => {
    expect(gameWinner(new Map([["a", 9], ["b", 4]]), cfg)).toBeNull();
    expect(gameWinner(new Map([["a", 11], ["b", 4]]), cfg)).toBe("a");
    expect(gameWinner(new Map([["a", 11], ["b", 11]]), cfg)).toBeNull();
  });

  it("half points: a tie at 10.5 plays on, 10.5 against 10 wins, 9.5 is not there yet", () => {
    expect(gameWinner(new Map([["a", 10.5], ["b", 10.5]]), cfg)).toBeNull();
    expect(gameWinner(new Map([["a", 10.5], ["b", 10]]), cfg)).toBe("a");
    expect(gameWinner(new Map([["a", 9.5]]), cfg)).toBeNull();
  });

  describe("drawFromBag", () => {
    it("draws every index once per pass, and never the same index twice in a row", () => {
      const rng = createRng(123);
      const bag: number[] = [];
      let last = -1;
      for (let pass = 0; pass < 200; pass++) {
        const seen: number[] = [];
        for (let k = 0; k < 10; k++) {
          const i = drawFromBag(bag, 10, rng, last);
          expect(i).not.toBe(last);
          seen.push(i);
          last = i;
        }
        expect(seen.sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      }
    });

    it("avoids a repeat across passes even when the random source is stuck", () => {
      const bag: number[] = [];
      let last = -1;
      for (let k = 0; k < 30; k++) {
        const i = drawFromBag(bag, 3, () => 0.42, last);
        expect(i).not.toBe(last);
        last = i;
      }
    });

    it("works with a single map, and drops a stale bag when the list shrinks", () => {
      const bag: number[] = [];
      expect(drawFromBag(bag, 1, Math.random, 0)).toBe(0);
      expect(drawFromBag(bag, 1, Math.random, 0)).toBe(0);
      const stale = [7, 3];
      expect(drawFromBag(stale, 5, Math.random)).toBeLessThan(5);
      expect(stale.every((i) => i < 5)).toBe(true);
      expect(() => drawFromBag([], 0, Math.random)).toThrow();
    });
  });
});
