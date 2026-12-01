/**
 * Soutenance 2/3 · Les questions du jury (coop10b), the redesign of 2026-12: the numbers and
 * behaviours its sheet (docs/coop-levels/coop10b.md) relies on, beat by beat, on the real level at
 * 2-5 players. The plan, the shortcuts and the recoveries themselves run in coopLevels.test.ts.
 */
import { describe, expect, it } from "vitest";
import { COOP_DT, CoopWorld, parseCoopLevel, type CoopEvent } from "@game/shared/coop";
import { friends, hold, paced, roleIndex, runSolution, type Goal, type Phase, type Role } from "@game/shared/coop/bots";
import { coop10b } from "../../../shared/src/coop/levels/coop10b";
import { solution } from "../../../shared/src/coop/levels/coop10b.solution";

const H = 0.9;
const sec = (s: number) => Math.round(s / COOP_DT);

function world(n: number): CoopWorld {
  return new CoopWorld(
    parseCoopLevel(coop10b, n),
    Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isRuben: i === n - 1 })),
  );
}

/** Stand body i with its centre at cx on a floor whose top is `top`. */
function stand(w: CoopWorld, i: number, cx: number, top: number): void {
  w.placeBody(i, cx - 0.4, top - H);
}

function crateAt(w: CoopWorld, char: string, x: number, y: number): void {
  const c = w.props.crates.find((k) => k.thing.char === char)!;
  c.x = x;
  c.y = y;
  c.sync();
}

function run(w: CoopWorld, steps: number): CoopEvent[] {
  const ev: CoopEvent[] = [];
  for (let s = 0; s < steps; s++) {
    w.step([]);
    ev.push(...w.events);
  }
  return ev;
}

const plate = (w: CoopWorld, char: string) => w.props.plates.find((p) => p.thing.char === char)!;
const gate = (w: CoopWorld, char: string) => w.props.gates.find((g) => g.thing.char === char)!;
const balance = (w: CoopWorld, id: string) => w.props.balances.find((b) => b.id === id)!;
const died = (ev: CoopEvent[]) => ev.some((e) => e.kind === "death");

describe("coop10b · 1. the draft on plate b, plate a exactly 2 behind it, the door on a&!b (held)", () => {
  it("Ruben alone on a with the draft still on b: shut; the draft alone on a (b empty): open; someone on a too: shut", () => {
    const w = world(2);
    stand(w, 0, 6, 14);
    stand(w, 1, 7.6, 14);
    run(w, sec(0.5));
    expect(plate(w, "a").active).toBe(true);
    expect(gate(w, "G").open).toBe(false);
    const w2 = world(2);
    stand(w2, 0, 13, 14);
    stand(w2, 1, 14, 14);
    crateAt(w2, "p", 7, 13);
    run(w2, sec(0.5));
    expect(gate(w2, "G").open).toBe(true);
    stand(w2, 1, 8.5, 14);
    run(w2, sec(0.5));
    expect(gate(w2, "G").open).toBe(false);
  });

  it("walking right pushes the draft away from plate a: the door stays shut (the review's single-file walk)", () => {
    for (const n of [2, 5]) {
      const r = runSolution(coop10b, n, () => [{ name: "walk right", do: { "*": () => hold(1) }, until: () => false, timeout: 6 }]);
      expect(r.world.props.gates.find((g) => g.thing.char === "G")!.open, `${n} players`).toBe(false);
      expect(r.world.props.crates.find((c) => c.thing.char === "p")!.x, `${n} players`).toBe(14);
    }
  });
});

describe("coop10b · 2. the bridge n holds what pan k counts (at most 2); the counterweight starts on the far side", () => {
  it("Ruben on k: a friend crosses; k empty: anyone sinks it into the deadly pit; the crate on k: Ruben crosses", () => {
    const w = world(2);
    stand(w, 1, 24.4, 14);
    stand(w, 0, 26.6, 14);
    let ev = run(w, sec(0.6));
    expect(died(ev)).toBe(false);
    expect(balance(w, "annexes").offset).toBeCloseTo(0, 6);
    const w2 = world(2);
    stand(w2, 0, 23, 14);
    stand(w2, 1, 26.6, 14);
    ev = run(w2, sec(0.6));
    expect(died(ev)).toBe(true);
    const w3 = world(2);
    crateAt(w3, "A", 25, 13);
    stand(w3, 0, 23, 14);
    stand(w3, 1, 26.6, 14);
    ev = run(w3, sec(0.6));
    expect(died(ev)).toBe(false);
  });

  it("a body roped over the pit dies: it is deadly right under the bridge (the review's pull across)", () => {
    // Ruben drops off the empty bridge while his friend, on the far floor, holds the rope.
    const w = world(2);
    stand(w, 0, 30.5, 14);
    stand(w, 1, 26.8, 14);
    const ev = run(w, sec(1.5));
    expect(died(ev)).toBe(true);
  });
});

describe("coop10b · 3. the jury's bridge r, a floor cell, its pan l on the far side with the jury (1)", () => {
  it("Ruben first sinks it; a friend first holds; Ruben then on the floor cell, then on l", () => {
    const w = world(2);
    stand(w, 0, 33, 14);
    stand(w, 1, 35.6, 14);
    const first = run(w, sec(0.5));
    expect(died(first)).toBe(true);
    const w2 = world(2);
    stand(w2, 0, 35.6, 14);
    stand(w2, 1, 33, 14);
    run(w2, sec(0.5));
    expect(balance(w2, "jury").offset).toBeCloseTo(0, 6);
    stand(w2, 0, 38.7, 14);
    stand(w2, 1, 35.6, 14);
    const ev = run(w2, sec(0.5));
    expect(balance(w2, "jury").offset).toBeCloseTo(0, 6);
    expect(died(ev)).toBe(false);
  });

  it("nobody ends up inside the floor under the jury's pan (the review's pocket: friend first, Ruben 0.85-0.9 behind, nobody stops)", () => {
    for (const n of [3, 5]) {
      for (const gap of [0.85, 0.9]) {
        const order: Role[] = ["R", ...[...friends(n)].reverse()];
        const nb = order[1]!;
        const walkOrder: Role[] = [nb, "R", ...order.slice(2)];
        const walkOn: Phase["do"] = {};
        walkOrder.forEach((r, k) => {
          walkOn[r] = {
            label: "walk on",
            step: (c) => {
              const b = c.w.bodies[c.i]!;
              const x = k === 0 ? 46 : c.w.bodies[roleIndex(walkOrder[k - 1]!, n)]!.cx - gap;
              return Math.abs(x - b.cx) > 0.2 ? (x > b.cx ? 2 : 1) : 0;
            },
          };
        });
        const r = runSolution(coop10b, n, () => {
          const s = solution(n);
          const k = s.findIndex((p) => p.name.startsWith("3. "));
          return [...s.slice(0, k + 1), { name: "walk on", do: walkOn, until: () => false, timeout: 4 }, { name: "idle", do: {}, until: () => false, timeout: 3 }];
        });
        const R = r.world.bodies[n - 1]!;
        const under = R.y + R.height > 14.4 && R.cx > 36.9 && R.cx < 42.7 && !/died/.test(r.failure ?? "");
        expect(under, `${n} players, gap ${gap}: Ruben at (${R.cx.toFixed(2)}, ${(R.y + R.height).toFixed(2)})`).toBe(false);
      }
    }
  }, 30_000);
});

describe("coop10b · 4. the timer covers the project's crossing only if it was placed first", () => {
  /**
   * The plan up to "everyone back onto the timer plate" (the project at the bridge's mouth), or up
   * to beat 4 with everyone on the timer plate while the project is still at home; then Ruben pushes
   * it across, the others behind him. Seconds from the last one off the plate to everyone across.
   */
  function crossing(n: number, placed: boolean): number {
    const order: Role[] = ["R", ...[...friends(n)].reverse()];
    let left = -1;
    let done = -1;
    const behind = (k: number): Goal => ({
      label: "behind Ruben",
      step: (c) => {
        const b = c.w.bodies[c.i]!;
        const x = c.w.bodies[roleIndex("R", n)]!.cx - 0.85 * (k + 1);
        return Math.abs(x - b.cx) > 0.3 ? (x > b.cx ? 2 : 1) : 0;
      },
    });
    const rush: Phase = {
      name: "rush",
      do: { R: hold(1), ...Object.fromEntries(order.slice(1).map((r, k) => [r, behind(k)])) },
      until: (w) => {
        if (left < 0 && w.props.plates.every((p) => !p.thing.char.match(/[tisoXY]/) || p.load === 0)) left = w.tick;
        const P = w.props.crates.find((c) => c.thing.char === "P")!;
        if (done < 0 && P.x >= 84 && w.bodies.every((b) => b.cx > 84.45 && b.grounded)) done = w.tick;
        return done >= 0 || died([...w.events]);
      },
      timeout: 25,
    };
    const all = solution(n);
    const iT = all.findIndex((p) => p.name.startsWith("4. everyone back onto the timer"));
    const iPush = all.findIndex((p) => p.name.startsWith("4. Ruben pushes the project up"));
    const timerFree = { ...coop10b, legend: { ...coop10b.legend, t: { ...coop10b.legend!.t!, timer: 60 }, i: { ...coop10b.legend!.i!, timer: 60 } } } as typeof coop10b;
    runSolution(timerFree, n, () => {
      const s = solution(n);
      return [...(placed ? s.slice(0, iT + 1) : [...s.slice(0, iPush), s[iT]!]), rush];
    });
    expect(done, `${n} players, placed ${placed}`).toBeGreaterThan(0);
    return (done - left) * COOP_DT;
  }

  it("placed first: 7.2-7.9 s for 10 s (2-3 players) or 11.5 s (4-5); from home: 13.2 s", { timeout: 30_000 }, () => {
    for (const n of [2, 5]) {
      const timer = n <= 3 ? 10 : 11.5;
      const a = crossing(n, true);
      const b = crossing(n, false);
      expect(a, `${n} players placed`).toBeLessThan(timer - 2);
      expect(b, `${n} players from home`).toBeGreaterThan(timer + 1.5);
    }
  });
});

describe("coop10b · 5. the question falls on H (exactly W-1) and M (exactly 1)", () => {
  it("the friends on H and in the mouth without the project: shut; with it: open; Ruben in the mouth: shut", () => {
    for (const n of [2, 3, 4, 5]) {
      const w = world(n);
      const fs = n - 1;
      stand(w, n - 1, 96.5, 14.65);
      stand(w, fs - 1, 95.5, 14);
      for (let i = 0; i < fs - 1; i++) stand(w, i, 91.6 + 0.85 * i, 14);
      run(w, sec(0.4));
      expect(gate(w, "q").open, `${n} players, no project`).toBe(false);
      crateAt(w, "P", 90, 13);
      run(w, sec(0.4));
      expect(gate(w, "q").open, `${n} players, with the project`).toBe(true);
    }
    const w = world(2);
    crateAt(w, "P", 90, 13);
    stand(w, 1, 95.5, 14);
    stand(w, 0, 88, 14);
    run(w, sec(0.4));
    expect(plate(w, "M").active).toBe(false);
    expect(gate(w, "q").open).toBe(false);
  });
});

describe("coop10b · 6. the desk's spikes on equipe|reponse", () => {
  const spikesOut = (w: CoopWorld) => w.props.spikesOut(w.props.spikes[0]!, w.levelTick);

  it("out with nobody on the plates; in with exactly the friends (W-2) on e; out with the whole team on e; in with Ruben on g", () => {
    for (const n of [2, 3, 4, 5]) {
      const w = world(n);
      // The tall part of the desk (top 10), out of the way.
      const parkDesk = (i: number, k: number) => stand(w, i, 87.6 + 0.85 * k, 10);
      for (let i = 0; i < n; i++) parkDesk(i, n - 1 - i);
      run(w, sec(0.3));
      expect(spikesOut(w)).toBe(true);
      for (let i = 0; i < n - 1; i++) stand(w, i, 82.5 + 0.85 * i, 10);
      run(w, sec(0.3));
      expect(spikesOut(w), `${n} players, friends on e`).toBe(false);
      stand(w, n - 1, 86.0, 10);
      run(w, sec(0.3));
      if (n >= 3) expect(spikesOut(w), `${n} players, everyone on e`).toBe(true);
      // Ruben alone on g, the friends behind him on the floor and plate x.
      stand(w, n - 1, 74.5, 10);
      for (let i = 0; i < n - 1; i++) stand(w, i, 72.5 - 0.85 * (n - 2 - i), 10);
      run(w, sec(0.3));
      expect(spikesOut(w), `${n} players, Ruben on g`).toBe(false);
    }
  });
});

describe("coop10b · 7. the slow saw before the door", () => {
  it("rises at 0.5 cells/s only while plate x holds exactly W-1: up in 4 s; a whole team on x leaves it down", () => {
    for (const n of [2, 5]) {
      const w = world(n);
      // Everyone but F0 on plate x (Ruben and n-2 friends: W-1), F0 just off it.
      // (Slack ropes: a link stretched past 4.5 would drag F0 onto the plate.)
      stand(w, 0, 72.5, 10);
      stand(w, n - 1, 68.2, 10);
      for (let i = 1; i < n - 1; i++) stand(w, i, 71.6 - 0.85 * (i - 1), 10);
      run(w, sec(1));
      expect(w.props.saws[0]!.p).toBeGreaterThan(0.2);
      expect(w.props.saws[0]!.p).toBeLessThan(0.3);
      run(w, sec(3.2));
      expect(w.props.saws[0]!.p).toBe(1);
      const w2 = world(n);
      for (let i = 0; i < n; i++) stand(w2, i, 67.5 + 0.85 * i, 10);
      run(w2, sec(4));
      expect(w2.props.saws[0]!.p, `${n} players, everyone on x`).toBe(0);
    }
  });
});

describe("coop10b · human pace", () => {
  it("the plan still goes through at 1.5x pace (pauses before every phase) at 2 and 5 players", () => {
    for (const n of [2, 5]) {
      const r = runSolution(coop10b, n, paced(coop10b, n, solution, 1.5));
      expect(r.failure, `${n} players`).toBeUndefined();
    }
  }, 60_000);
});
