/**
 * Les Partiels (coop09): a deadline wall chases the team through five known sequences.
 *
 * - The wall walks at 1.1 cells/s at every team size: the bots keep a wide margin, and a team that
 *   plays the same solution at human pace (every phase preceded by a pause) finishes at 25 % slower
 *   and when it takes 60 s in all (docs/coop-levels.md: a known level is replayed in 45 to 60 s).
 * - While the wall waits (3 s), the camera shows the whole level and the HUD counts down
 *   (deadlineCue.ts); a team that does nothing is caught, Ruben (at the back) first.
 * - « Le Redoublant », the level's bonus title: whoever the wall caught most often, or else the
 *   last one through the door, with how long the wall would still have taken to reach him. A catch
 *   by the wall counts for it alone, never also as « Le Boulet » (one death, one title).
 * - The catapult: F0 on the far pad and the anchor in the corridor press ↓ at their terminals
 *   « ensemble » (within 0.9 s either way; 1.1 s apart nothing drops, they press again). Only a body
 *   clear of the barbell's column reaches the corridor's terminal. The barbell is a guided bar
 *   (crate `rack`): 1.5 s after it dropped it is back on its rack, so a miss (on the anchor's head
 *   after a hurried press, on the empty pad) costs seconds, never a restart. Once F0 has the key the
 *   bar is back up and the lid shut: a re-fired seesaw throws nothing.
 * - Ruben spawns at the back (`rubenSpawnsLeft`), the rope order mirrored.
 * - The countdown of the A/B staircase forgives the others jumping up to 0.3 s before or 0.25 s after
 *   Ruben (whose head hits the switch); much earlier or later fails.
 */
import { describe, expect, it } from "vitest";
import { BIT_DOWN, BIT_DOWN_PRESS, BIT_RIGHT, COOP_LEVELS, CoopWorld, coopTitles, parseCoopLevel, redoublant, type CoopStats } from "@game/shared/coop";
import { jumpTo, paced, runSolution, seq, use, wait, walk, type BotCtx, type Phase } from "@game/shared/coop/bots";
import { hop, parts, pressAndSteer, smallTeamShortcuts, solution } from "../../../shared/src/coop/levels/legacy/coop09.solution";
import { coop09 } from "../../../shared/src/coop/levels/legacy/coop09";
import { deadlineCue, overviewBox } from "./deadlineCue";
import { GroupCamera } from "./groupCamera";


const DT = 1 / 120;

/** Plays a solution and returns the smallest time the wall would still have needed to reach the last body, after `from` s. */
function margin(n: number, s = solution, from = 6): { ok: boolean; seconds: number; margin: number } {
  const d = parseCoopLevel(coop09, n).deadline!;
  let worst = Infinity;
  const r = runSolution(coop09, n, s, {
    every: 1,
    trace: (w) => {
      const t = w.levelTick * DT;
      if (t < from) return;
      const front = w.props.deadlineX(w.levelTick)!;
      w.bodies.forEach((b, i) => {
        if (!w.inside[i]) worst = Math.min(worst, (b.x - front) / d.speed + Math.max(0, d.delay - t));
      });
    },
  });
  return { ok: r.ok, seconds: r.seconds, margin: worst };
}

function stats(partial: Partial<CoopStats>): CoopStats {
  const z = [0, 0, 0];
  return { caused: z, own: z, catches: z, carried: z, hung: z, plates: z, kamikaze: z, opener: -1, firstIn: -1, deadline: z, lastIn: -1, lastInMargin: 0, ...partial };
}

describe("Les Partiels: the deadline", () => {
  it("waits 3 s, then walks at 1.1 cells/s at every team size", () => {
    for (const n of [2, 3, 4, 5]) {
      const d = parseCoopLevel(coop09, n).deadline!;
      expect(d.delay).toBe(3);
      expect(d.speed).toBe(1.1);
    }
  });

  it("leaves the bots at least 8 s on the wall, at every team size", () => {
    for (const n of [2, 3, 4, 5]) {
      const m = margin(n);
      expect(m.ok, `${n} players`).toBe(true);
      expect(m.margin, `${n} players`).toBeGreaterThan(8);
    }
  });

  it("lets a team at human pace through: 25 % slower with seconds to spare, and a 60 s replay", () => {
    for (const n of [2, 3, 4, 5]) {
      const slow = margin(n, paced(coop09, n, solution, 1.25));
      expect(slow.ok, `x1.25 at ${n} players`).toBe(true);
      expect(slow.margin, `x1.25 at ${n} players`).toBeGreaterThan(6);
      // The pace at which the whole level takes 60 s (the rules' upper bound for a known level).
      const bots = runSolution({ ...coop09, deadline: undefined }, n, solution).seconds;
      const sixty = margin(n, paced(coop09, n, solution, 60 / bots));
      expect(sixty.ok, `60 s at ${n} players`).toBe(true);
      expect(sixty.seconds, `60 s at ${n} players`).toBeGreaterThan(59);
      expect(sixty.margin, `60 s at ${n} players`).toBeGreaterThan(0.5);
    }
  }, 90_000);

  it("catches a team that does nothing, Ruben (at the back) first, and counts it for « Le Redoublant »", () => {
    for (const n of [2, 5]) {
      const level = parseCoopLevel(coop09, n);
      const w = new CoopWorld(level, Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isRuben: i === n - 1 })));
      let death: { victim: number; cause: string; at: number } | null = null;
      for (let s = 0; s < 120 * 10 && !death; s++) {
        w.step(new Array(n).fill(0));
        const e = w.events.find((x) => x.kind === "death");
        if (e && e.kind === "death") death = { victim: e.victim, cause: e.cause, at: w.levelTick * DT };
      }
      expect(death).not.toBeNull();
      expect(death!.cause).toBe("deadline");
      expect(death!.victim).toBe(n - 1);
      // Ruben's left edge is 2.1 cells from the wall's start: caught a little after the 3 s wait.
      expect(death!.at).toBeGreaterThan(3);
      expect(death!.at).toBeLessThan(3 + 2.1 / level.deadline!.speed + 0.1);
      expect(w.stats.deadline[n - 1]).toBe(1);
      expect(redoublant(w.stats)).toMatchObject({ name: "Le Redoublant", holders: [n - 1], value: "rattrapé par la deadline" });
      // One death, one title: the catch is not also a death of his own (« Le Boulet »).
      expect(w.stats.own.every((v) => v === 0)).toBe(true);
      expect(w.stats.caused.every((v) => v === 0)).toBe(true);
      expect(coopTitles(w.stats).map((t) => t.id)).not.toContain("boulet");
    }
  });
});

describe("Les Partiels: the route is shown while the wall waits", () => {
  it("overview first, then a countdown, then « DEADLINE ! »; nothing without a wall", () => {
    expect(deadlineCue(0, 3)).toEqual({ overview: true, text: "Deadline dans 3" });
    expect(deadlineCue(1.5, 3)).toEqual({ overview: true, text: "Deadline dans 2" });
    expect(deadlineCue(2.5, 3)).toEqual({ overview: false, text: "Deadline dans 1" });
    expect(deadlineCue(3.5, 3)).toEqual({ overview: false, text: "DEADLINE !" });
    expect(deadlineCue(5, 3)).toEqual({ overview: false, text: null });
    expect(deadlineCue(0, null)).toEqual({ overview: false, text: null });
  });

  it("the overview frames the whole level, the group view does not", () => {
    const cam = new GroupCamera(coop09.rows[0]!.length, coop09.rows.length);
    const all = cam.target([overviewBox(coop09.rows[0]!.length, coop09.rows.length)], 0.2);
    // 32 x 18 cells at zoom 1: the whole 88-wide level fits once zoomed out.
    expect(32 / all.zoom).toBeGreaterThanOrEqual(coop09.rows[0]!.length);
    const group = cam.target([{ x: 2, y: 18, w: 5, h: 0.9 }]);
    expect(group.zoom).toBe(1);
  });
});

describe("Les Partiels: « Le Redoublant »", () => {
  it("goes to whoever the wall caught most (ties share), with the count", () => {
    expect(redoublant(stats({ deadline: [0, 2, 2] }))).toMatchObject({ id: "redoublant", holders: [1, 2], value: "rattrapé 2 fois par la deadline" });
    expect(redoublant(stats({ deadline: [1, 0, 0], lastIn: 2, lastInMargin: 1.24 }))).toMatchObject({ holders: [0], value: "rattrapé par la deadline" });
  });

  it("else to the last one through the door, with how close the wall was; never in a level without a wall", () => {
    expect(redoublant(stats({ lastIn: 2, lastInMargin: 2.44 }))).toMatchObject({ holders: [2], value: "rendu 2,4 s avant la deadline" });
    expect(redoublant(stats({}))).toBeNull();
  });

  it("comes on top of the four usual titles", () => {
    const t = coopTitles(stats({ caused: [2, 0, 2], own: [0, 1, 0], carried: [0.4, 12.7, 0], plates: [0, 0, 20], opener: 1, firstIn: 0, lastIn: 2, lastInMargin: 3 }));
    expect(t.map((x) => x.id)).toEqual(["hero", "traitor", "boulet", "porter", "redoublant"]);
  });

  it("is on the bots' end card: Ruben, the last one in", () => {
    const r = runSolution(coop09, 2, solution);
    expect(r.ok).toBe(true);
    const title = coopTitles(r.world.stats).find((t) => t.id === "redoublant");
    expect(title?.holders).toEqual([1]);
    expect(title?.value).toMatch(/^rendu \d+,\d s avant la deadline$/);
  });
});

describe("Les Partiels: the level", () => {
  it("spawns Ruben at the back of the line (left), F0 in front, at every team size", () => {
    for (const n of [2, 3, 4, 5]) {
      const level = parseCoopLevel(coop09, n);
      const xs = level.spawns.slice(0, n).map((s) => s.x);
      // Body i at S + (n - 1 - i): F0 rightmost, Ruben (the last body) at S.
      expect(xs).toEqual(Array.from({ length: n }, (_, i) => xs[n - 1]! + (n - 1 - i)));
    }
    // Every other level keeps Ruben on the right.
    const other = parseCoopLevel(COOP_LEVELS.find((l) => l.id === "coop01")!, 3);
    expect(other.spawns[2]!.x).toBeGreaterThan(other.spawns[0]!.x);
  });

  it("small-team shortcuts fail: a 2-tower at the ledge, towers in the well (also on the spent barbell), Ruben for the barbell at 2", () => {
    const sizes: Record<string, number[]> = {
      "a 2-tower at the ledge instead of the PC tower": [2],
      "a tower in the well for the key": [2, 3],
      "the barbell dropped on purpose, then a tower on it": [2, 3],
      "Ruben jumps onto the seesaw instead of the barbell": [2],
    };
    for (const [name, s] of Object.entries(smallTeamShortcuts)) {
      for (const n of sizes[name] ?? [2]) {
        const r = runSolution(coop09, n, s);
        expect(r.ok, `${name} at ${n}`).toBe(false);
        expect(r.failure ?? "", `${name} at ${n}`).toMatch(/^ATTEMPT/);
      }
    }
  });

  it("the catapult's two terminals forgive 0.9 s either way: F0 or the anchor first, F0 takes the key; 1.1 s apart, nothing drops", () => {
    for (const n of [2, 5]) {
      const anchor = n === 2 ? "R" : "F1";
      for (const d of [-0.9, -0.3, 0, 0.3, 0.9, 1.1]) {
        const cat = parts.catapulte(n);
        // d > 0: the anchor presses d s after F0; d < 0: F0 presses -d s after the anchor.
        let t0 = -1;
        const go: Phase = {
          name: "both press",
          do: { [anchor]: d > 0 ? seq(wait(d), use()) : use(), F0: pressAndSteer(Math.max(0, -d)) },
          until: (w) => {
            if (t0 < 0) t0 = w.tick;
            return w.props.keyCarrier === 0 || w.tick - t0 > 480;
          },
          timeout: 5,
        };
        const r = runSolution({ ...coop09, deadline: undefined }, n, () => [...parts.relais(n), ...parts.marchepied(n), cat[0]!, go, { name: "end", do: {}, until: () => true }]);
        const barbell = r.world.props.crates.find((c) => c.thing.char === "b")!;
        if (Math.abs(d) <= 0.9) expect(r.world.props.keyCarrier, `${n} players, ${d} s apart`).toBe(0);
        else expect(barbell.y, `${n} players, ${d} s apart: the barbell stays on the gate`).toBeLessThan(8.5);
      }
    }
  }, 60_000);

  it("only a body clear of the barbell's column reaches the corridor's terminal: from any spot, the key or nothing", () => {
    for (const n of [2, 3, 4, 5]) {
      const anchor = n === 2 ? "R" : "F1";
      for (const x of [36.6, 37.0, 37.3, 37.5, 37.8, 38.2]) {
        const cat = parts.catapulte(n);
        // F0 on the far pad, the anchor (body 1) standing still at x.
        const setup: Phase = {
          ...cat[0]!,
          do: { ...cat[0]!.do, [anchor]: walk(x, { jump: "never", tol: 0.03 }) },
          until: (w) => {
            const f = w.bodies[0]!;
            const a = w.bodies[1]!;
            return f.cx > 40.2 && f.y + f.height > 16.3 && Math.abs(a.cx - x) < 0.05 && a.grounded && Math.abs(a.vx) < 0.02;
          },
          timeout: 12,
        };
        let t0 = -1;
        const go: Phase = {
          name: "both press",
          do: { [anchor]: use(), F0: pressAndSteer() },
          until: (w) => {
            if (t0 < 0) t0 = w.tick;
            return w.props.keyCarrier === 0 || w.tick - t0 > 480;
          },
          timeout: 5,
        };
        const r = runSolution({ ...coop09, deadline: undefined }, n, () => [...parts.relais(n), ...parts.marchepied(n), setup, go, { name: "end", do: {}, until: () => true }]);
        const barbell = r.world.props.crates.find((c) => c.thing.char === "b")!;
        if (x <= 37.3) expect(r.world.props.keyCarrier, `${n} players, anchor at ${x}`).toBe(0);
        else expect(barbell.y, `${n} players, anchor at ${x}: nobody reaches the terminal, the barbell stays`).toBeLessThan(8.5);
      }
    }
  }, 90_000);

  it("once F0 has the key the barbell is back on its rack and the lid shut: a drop onto the far pad throws nothing", () => {
    for (const n of [2, 4]) {
      const cat = parts.catapulte(n);
      let moved = 0;
      let fired = 0;
      let t0 = -1;
      const drop: Phase = {
        name: "F0 jumps off the ledge onto the far pad",
        do: { F0: seq(walk(36.6, { tol: 0.15 }), jumpTo(40.5)) },
        until: (w) => {
          const b = w.props.crates.find((c) => c.thing.char === "b")!;
          if (t0 < 0) t0 = w.tick;
          if (w.tick - t0 > 240) moved = Math.max(moved, Math.abs(b.y - 7) + Math.abs(b.x - 38));
          fired += w.events.filter((e) => e.kind === "catapult").length;
          return w.tick - t0 > 480;
        },
        timeout: 5,
      };
      const r = runSolution({ ...coop09, deadline: undefined }, n, () => [...parts.relais(n), ...parts.marchepied(n), ...cat.slice(0, 3), drop, { name: "end", do: {}, until: () => true }]);
      expect(r.world.props.signals.get("copie"), `${n} players`).toBe(true);
      expect(moved, `${n} players: the bar stays on its rack`).toBe(0);
      expect(fired, `${n} players: nobody is thrown`).toBe(0);
    }
  }, 30_000);

  it("a miss re-arms: the anchor keeping → after his press (0 to 0.2 s) gets the bar on his head at worst, it is back on its rack 1.5 s after it dropped, and the next « ensemble » takes the key", () => {
    for (const n of [2, 3, 4, 5]) {
      const anchor = n === 2 ? "R" : "F1";
      const outcomes = new Set<string>();
      for (const keep of [0, 0.025, 0.05, 0.1, 0.2]) {
        const cat = parts.catapulte(n);
        const steps = Math.round(keep / DT);
        let away = 0;
        let away0 = -1;
        let head = false;
        let pressAt = -1;
        let keyAt = -1;
        const keyed = (w: CoopWorld) => w.props.keyCarrier >= 0;
        const go: Phase = {
          name: "both press, the anchor keeps → after his",
          do: { [anchor]: { label: "↓ and →", step: (c: BotCtx) => (c.t === 0 ? BIT_DOWN | BIT_DOWN_PRESS : 0) | (c.t < steps ? BIT_RIGHT : 0) }, F0: pressAndSteer() },
          until: (w) => {
            if (pressAt < 0) pressAt = w.tick;
            const s = w.props.crates.find((c) => c.thing.char === "b")!.support;
            return keyed(w) || (s !== null && s.kind === "collider" && s.body >= 0 && s.body < n) || w.tick - pressAt > 240;
          },
          timeout: 3,
        };
        const retry = [...parts.again(n), cat[1]!].map((p) => ({ ...p, until: (w: CoopWorld) => keyed(w) || (p.until ? p.until(w) : false) }));
        runSolution({ ...coop09, deadline: undefined }, n, () => [...parts.relais(n), ...parts.marchepied(n), cat[0]!, go, ...retry, { name: "end", do: {}, until: () => true }], {
          every: 1,
          trace: (w) => {
            const b = w.props.crates.find((c) => c.thing.char === "b")!;
            const s = b.support;
            if (pressAt >= 0 && s && s.kind === "collider" && s.body >= 0 && s.body < n) head = true;
            if (!b.atHome && away0 < 0) away0 = w.tick;
            if (b.atHome && away0 >= 0 && away === 0 && keyAt < 0) away = w.tick - away0;
            if (keyAt < 0 && w.props.keyCarrier >= 0) keyAt = w.tick;
          },
        });
        outcomes.add(head ? "head" : "key");
        expect(keyAt, `${n} players, → kept ${keep} s: the key`).toBeGreaterThan(0);
        expect((keyAt - pressAt) * DT, `${n} players, → kept ${keep} s: the key within 5 s of the first press`).toBeLessThan(5);
        if (head) expect(away * DT, `${n} players, → kept ${keep} s: back on the rack`).toBeCloseTo(1.5, 1);
      }
      // The hurried presses do put the bar on the anchor's head (the case re-arming is for).
      expect(outcomes.has("head"), `${n} players`).toBe(true);
    }
  }, 90_000);

  it("the countdown forgives the others jumping 0.3 s before or 0.25 s after Ruben, not 0.5 s before or 0.35 s after", () => {
    const tryAt = (n: number, d: number): boolean => {
      let t0 = -1;
      const jump: Phase = {
        name: "jump",
        do: { "*": () => (d >= 0 ? seq(wait(d), hop()) : hop()), R: d < 0 ? seq(wait(-d), hop()) : hop() },
        until: (w) => {
          if (t0 < 0) t0 = w.tick;
          return w.tick - t0 > 240;
        },
        timeout: 3,
      };
      const r = runSolution({ ...coop09, deadline: undefined }, n, () => [...parts.relais(n), ...parts.marchepied(n), ...parts.catapulte(n), ...parts.toStaircase(n), jump, { name: "end", do: {}, until: () => true }]);
      const w = r.world;
      return w.props.active === "B" && w.bodies.every((b) => b.grounded && b.y + b.height <= 13.05);
    };
    for (const n of [2, 5]) {
      for (const d of [-0.3, 0, 0.25]) expect(tryAt(n, d), `${n} players, others at ${d} s`).toBe(true);
      for (const d of [-0.5, 0.35]) expect(tryAt(n, d), `${n} players, others at ${d} s`).toBe(false);
    }
  }, 30_000);
});
