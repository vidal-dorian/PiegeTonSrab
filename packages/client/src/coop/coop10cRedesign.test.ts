/**
 * Soutenance 3/3 · La démo (coop10c), the redesigned finale: the numbers and behaviours its sheet
 * (docs/coop-levels/coop10c.md) relies on, on the real level and the real physics. The bot solution,
 * the shortcuts and the recoveries are played by coopLevels.test.ts.
 *
 * - The finale: the campaign's last level, Ruben at the back, the jury's terminal (Ruben only, on
 *   "projo&wifi&!maj", his good prompt's reply).
 * - La générale: Ruben's latched plate (need 2: a friend alone does nothing) opens the gallery's
 *   gate for good; the friends' plate needs every friend; Ruben on his plate holds the cover over the
 *   far hole, which opens under whoever stands on it when he steps off; the last plate latches the
 *   drop only with the whole team standing on it (a friend hanging below does not count).
 * - La répétition: the trap answers a friend only on "projector on t, weight 2 on d, nothing on n";
 *   Ruben's prompt, inverted, keeps it shut; the projector cannot be pushed left off its plate; the
 *   trap never shuts again.
 * - Le compte à rebours: the first step holds only while the minuterie runs (Ruben alone, or two
 *   friends, and 4 s after).
 * - Le ressort: a thrown friend who keeps holding right after takeoff no longer dies on the parked
 *   saw (it parks inside the bay's far wall; the review's sweep, re-run).
 * - Signs: none on a plate's row near a plate, none in the top HUD's rows.
 * - Human pace: the solution still finishes at paced(1.5) at 2 and 5 players (every timer and clock
 *   window).
 * - Les pics: a friend's « Sors les pics » changes nothing; Ruben's puts the first strip away for 6 s
 *   and brings the second out meanwhile; a body on the first strip when it comes back dies.
 * - Le ressort: the minuterie needs 2 (one friend does nothing, two friends or Ruben do), the saw
 *   slides away and comes back 1.5 s after it is left.
 * - Le tableau électrique: friends light, Ruben puts out; X on A or B, Y on not A, Z on C and not B.
 * - La démo: Ruben's « Annule la mise à jour » starts the update (the bugs go), a friend's stops it;
 *   the wifi toggle flips only with every friend on it, and again when one of them hops; the jury's
 *   terminal answers only Ruben, only on its three conditions, and opens the booth's floor and the
 *   exit grille.
 * - The Wi-Fi with a friend missing (3-5 players): it does not flip.
 * - The clock spikes before the jury's terminal forgive Ruben's start over about 0.85 s of their
 *   2.4 s cycle, with the friends following above (the solution's own phases).
 */
import { describe, expect, it } from "vitest";
import { BIT_DOWN, BIT_DOWN_PRESS, BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT, COOP_DT, COOP_LEVELS, CoopWorld, parseCoopLevel, type CoopEvent } from "@game/shared/coop";
import { cond, friends, paced, runSolution, seq, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "@game/shared/coop/bots";
import { coop10c } from "../../../shared/src/coop/levels/coop10c";
import { bigTeamShortcuts, parts, solution } from "../../../shared/src/coop/levels/coop10c.solution";

const H = 0.9;
const sec = (s: number) => Math.round(s / COOP_DT);

function world(n: number): CoopWorld {
  return new CoopWorld(
    parseCoopLevel(coop10c, n),
    Array.from({ length: n }, (_, i) => ({ name: i === n - 1 ? "R" : `F${i}`, isRuben: i === n - 1 })),
  );
}

/** Put body i with its centre at cx and its feet at `feet`. */
function at(w: CoopWorld, i: number, cx: number, feet: number): void {
  w.placeBody(i, cx - 0.4, feet - H);
}

function run(w: CoopWorld, steps: number, inputs: (s: number) => number[] = () => []): CoopEvent[] {
  const events: CoopEvent[] = [];
  for (let s = 0; s < steps; s++) {
    w.step(inputs(s));
    events.push(...w.events);
  }
  return events;
}

/** Body i presses ↓ once, then a few idle steps. */
function press(w: CoopWorld, i: number): CoopEvent[] {
  const n = w.bodies.length;
  return run(w, 4, (s) => Array.from({ length: n }, (_, k) => (k === i && s === 0 ? BIT_DOWN | BIT_DOWN_PRESS : 0)));
}

const gateOpen = (w: CoopWorld, char: string) => w.props.gates.find((g) => g.thing.char === char)!.open;
const spikesOut = (w: CoopWorld, char: string) => w.props.spikesOut(w.props.spikes.find((s) => s.thing.char === char)!, w.levelTick);
const sawP = (w: CoopWorld, char: string) => w.props.saws.find((s) => s.thing.char === char)!.p;
const died = (ev: CoopEvent[]) => ev.some((e) => e.kind === "death");
const feetOf = (w: CoopWorld, i: number) => w.bodies[i]!.y + w.bodies[i]!.height;

describe("coop10c, signs and pace", () => {
  it("no sign sits on a plate's row over a plate, nor in the top HUD's two rows", () => {
    const lv = parseCoopLevel(coop10c, 5);
    for (const sg of coop10c.signs ?? []) {
      expect(sg.y, sg.text).toBeGreaterThanOrEqual(2);
      const half = sg.text.length * 0.16;
      const row = Math.floor(sg.y);
      const hit = lv.things.filter((t) => t.def.kind === "plate" && t.y === row && t.x < sg.x + half && sg.x - half < t.x + t.w);
      expect(hit.map((t) => t.char), sg.text).toEqual([]);
    }
    expect((coop10c.signs ?? []).some((sg) => sg.text.includes("pèse 2"))).toBe(false);
  });

  it("the solution still finishes at human pace (paced 1.5) at 2 and 5 players", () => {
    for (const n of [2, 5]) {
      const r = runSolution(coop10c, n, paced(coop10c, n, solution, 1.5));
      expect(r.failure, `${n} players`).toBeUndefined();
    }
  });
});

describe("coop10c, le compte à rebours", () => {
  it("the first step holds only while the minuterie runs: Ruben alone or two friends, and 4 s after", () => {
    const w = world(3);
    const s1 = () => !gateOpen(w, "I");
    at(w, 0, 33.0, 26);
    at(w, 1, 29.5, 26);
    at(w, 2, 28.0, 26);
    run(w, sec(0.5));
    expect(s1()).toBe(false);
    at(w, 1, 34.0, 26);
    run(w, sec(0.5));
    expect(s1()).toBe(true);
    at(w, 0, 29.0, 26);
    at(w, 1, 30.0, 26);
    run(w, sec(3.7));
    expect(s1()).toBe(true);
    run(w, sec(0.5));
    expect(s1()).toBe(false);
    at(w, 2, 32.5, 26);
    run(w, sec(0.5));
    expect(s1()).toBe(true);
  });
});

describe("coop10c, the finale", () => {
  it("is the campaign's last level, Ruben at the back; the jury's terminal takes Ruben's prompt on three conditions", () => {
    const campaign = COOP_LEVELS.filter((l) => l.id !== "sandbox");
    expect(campaign[campaign.length - 1]!.id).toBe("coop10c");
    expect(coop10c.rubenSpawnsLeft).toBe(true);
    expect(coop10c.legend!.j).toMatchObject({ kind: "terminal", rubenOnly: true, power: "projo&wifi&!maj", reply: "Bravo Ruben, ça, c'est un bon prompt." });
  });
});

describe("coop10c, la générale", () => {
  it("Ruben's latched plate opens the gallery's gate for good; one friend on it does not", () => {
    const w = world(3);
    at(w, 0, 13.5, 6);
    at(w, 1, 11.0, 6);
    at(w, 2, 9.0, 6);
    run(w, sec(0.5));
    expect(gateOpen(w, "O")).toBe(false);
    at(w, 0, 12.0, 3);
    at(w, 1, 14.0, 6);
    at(w, 2, 13.5, 6);
    run(w, sec(0.5));
    expect(gateOpen(w, "O")).toBe(true);
    at(w, 2, 9.0, 6);
    at(w, 1, 11.0, 3);
    run(w, sec(1));
    expect(gateOpen(w, "O")).toBe(true);
  });

  it("the friends' plate needs every friend; Ruben's cover holds while he stands on his plate, and opens under a friend when he steps off", () => {
    const w = world(3);
    at(w, 2, 16.4, 6);
    at(w, 0, 20.5, 3);
    at(w, 1, 17.6, 3);
    run(w, sec(0.5));
    expect(gateOpen(w, "Q")).toBe(false);
    at(w, 1, 19.0, 3);
    run(w, sec(0.5));
    expect(gateOpen(w, "Q")).toBe(true);
    at(w, 2, 28.9, 6);
    at(w, 1, 27.6, 3);
    at(w, 0, 29.0, 3);
    run(w, sec(0.3));
    at(w, 1, 30.6, 3);
    at(w, 0, 32.6, 3);
    run(w, sec(0.5));
    expect(gateOpen(w, "V")).toBe(false);
    expect(feetOf(w, 1)).toBeCloseTo(3, 1);
    at(w, 2, 27.5, 6);
    run(w, sec(1));
    expect(feetOf(w, 1)).toBeGreaterThan(5.9);
  });

  it("the last plate latches the drop only with the whole team standing on it", () => {
    const w = world(3);
    at(w, 0, 36.5, 3);
    at(w, 1, 35.5, 3);
    at(w, 2, 31.0, 6);
    run(w, sec(1));
    expect(gateOpen(w, "M")).toBe(false);
    at(w, 2, 34.0, 3);
    run(w, sec(0.5));
    expect(gateOpen(w, "M")).toBe(true);
    at(w, 0, 39.5, 3);
    at(w, 1, 38.5, 3);
    at(w, 2, 37.5, 3);
    run(w, sec(1));
    expect(gateOpen(w, "M")).toBe(true);
  });
});

describe("coop10c, la répétition", () => {
  it("the trap answers a friend only with the projector on t, weight 2 on d and nothing on n; Ruben's prompt keeps it shut", () => {
    const w = world(3);
    const prompt = (i: number) => press(w, i).find((e) => e.kind === "terminal");
    at(w, 0, 6.6, 12);
    at(w, 1, 8.0, 12);
    at(w, 2, 10.6, 12); // Ruben on d, the projector still on n, t empty
    run(w, 3);
    expect(prompt(0)).toMatchObject({ unpowered: true });
    // The projector cannot be pushed left off its plate (a crate stop).
    const crate = w.props.crates[0]!;
    const x0 = crate.x;
    at(w, 0, 24.0, 12);
    at(w, 1, 25.0, 12);
    at(w, 2, 26.0, 12);
    run(w, sec(1), () => [1, 1, 1]);
    expect(crate.x).toBeCloseTo(x0, 3);
  });

  it("as the solution sets it up (projector on t, Ruben on d): Ruben's own prompt is inverted, a friend's opens the trap for good", () => {
    const sol: CoopSolution = (m) => {
      const ph = solution(m);
      return ph.slice(0, ph.findIndex((p) => p.name.startsWith("2. F0 prompts « Ouvre la trappe »")));
    };
    const w = runSolution(coop10c, 3, sol).world;
    const plate = (c: string) => w.props.plates.find((p) => p.thing.char === c)!.active;
    const prompt = (i: number) => press(w, i).find((e) => e.kind === "terminal");
    expect([plate("t"), plate("d"), plate("n")]).toEqual([true, true, false]);
    expect(w.props.linkOn("trappe")).toBe(false);
    // Ruben at the terminal, the two friends on d instead: his prompt is inverted.
    at(w, 2, 6.9, 12);
    at(w, 0, 10.3, 12);
    at(w, 1, 11.2, 12);
    run(w, 3);
    expect(plate("d")).toBe(true);
    expect(prompt(2)).toMatchObject({ inverted: true });
    expect(w.props.linkOn("trappe")).toBe(false);
    // F0 at the terminal, Ruben on d: it opens.
    at(w, 0, 6.6, 12);
    at(w, 1, 8.0, 12);
    at(w, 2, 10.6, 12);
    run(w, 3);
    expect(prompt(0)).toMatchObject({ inverted: false });
    expect(w.props.linkOn("trappe")).toBe(true);
    run(w, 3);
    expect(gateOpen(w, "L")).toBe(true);
    // Never shut again: Ruben's prompt there is refused (keepOn).
    at(w, 2, 6.9, 12);
    at(w, 0, 8.4, 12);
    at(w, 1, 9.4, 12);
    run(w, 3);
    expect(prompt(2)).toMatchObject({ refused: true });
    expect(w.props.linkOn("trappe")).toBe(true);
  });
});

describe("coop10c, les pics", () => {
  it("a friend's « Sors les pics » changes nothing; Ruben's puts the first strip away for 6 s, the second out meanwhile", () => {
    const w = world(2);
    at(w, 0, 53.0, 22);
    at(w, 1, 50.5, 22);
    run(w, 3);
    expect([spikesOut(w, "k"), spikesOut(w, "l")]).toEqual([true, false]);
    press(w, 0);
    expect(w.props.linkOn("pics")).toBe(false);
    at(w, 0, 56.5, 22);
    at(w, 1, 53.0, 22);
    press(w, 1);
    expect([spikesOut(w, "k"), spikesOut(w, "l")]).toEqual([false, true]);
    run(w, sec(5.7));
    expect(w.props.linkOn("pics")).toBe(true);
    // Someone left on the first strip when Claude's answer runs out.
    at(w, 0, 60.5, 22);
    at(w, 1, 64.5, 22);
    const ev = run(w, sec(0.6));
    expect(spikesOut(w, "k")).toBe(true);
    expect(died(ev)).toBe(true);
  });
});

describe("coop10c, le ressort", () => {
  it("the minuterie needs 2: one friend leaves the saw over the spring, two friends or Ruben send it away; it is back 1.5 s after", () => {
    const w = world(3);
    at(w, 0, 89.5, 22);
    at(w, 1, 87.0, 22);
    at(w, 2, 85.5, 22);
    run(w, sec(1.5));
    expect(w.props.plates.find((p) => p.thing.char === "m")!.active).toBe(false);
    expect(sawP(w, "z")).toBe(0);
    at(w, 1, 90.5, 22);
    run(w, sec(2.2));
    expect(sawP(w, "z")).toBe(1);
    // Both off it: still away 1.4 s later, coming back after 1.6 s (2 s each way, into the far wall).
    at(w, 0, 86.5, 22);
    at(w, 1, 87.5, 22);
    run(w, sec(1.4));
    expect(sawP(w, "z")).toBe(1);
    run(w, sec(0.3));
    expect(sawP(w, "z")).toBeLessThan(1);
    run(w, sec(2.2));
    expect(sawP(w, "z")).toBe(0);
    // Ruben alone weighs 2.
    at(w, 2, 89.9, 22);
    run(w, sec(2.2));
    expect(sawP(w, "z")).toBe(1);
  });

  it("the saw at rest shuts the upper corridor's mouth down to its floor: nobody slips in under it", () => {
    for (const cx of [90.5, 91.0, 91.6]) {
      const w = world(2);
      at(w, 0, cx, 19);
      at(w, 1, 86.5, 19);
      expect(died(run(w, 3)), `a body standing at ${cx}`).toBe(true);
    }
    const w = world(2);
    at(w, 0, 89.4, 19);
    at(w, 1, 87.5, 19);
    expect(died(run(w, sec(1)))).toBe(false);
  });
});

describe("coop10c, le ressort's saw parks out of the throw's drift", () => {
  /** Step right off the minuterie onto the spring, keep holding right `hold` s into the air, then steer left. */
  function throwHold(hold: number): Goal {
    let air = 0;
    return {
      label: "throw",
      step(c) {
        if (!c.w.bodies[c.i]!.grounded) air++;
        if (air === 0 || air * COOP_DT < hold) return BIT_RIGHT;
        return BIT_LEFT;
      },
    };
  }
  it("a thrown friend holding right 0.3-0.4 s still lands in the upper corridor (he died on the parked saw before)", () => {
    for (const hold of [0.3, 0.4]) {
      const sol: CoopSolution = (m) => {
        const pre = [...parts.generale(m), ...parts.repetition(m), ...parts.toStaircase(m), ...parts.countdown(), ...parts.toPics(m), ...parts.pics(m), ...parts.ressort(m).slice(0, 2)];
        const p: Phase = { name: "F0 thrown", do: { F0: throwHold(hold) }, until: cond.all(cond.standsAbove("F0", 19), (w) => w.bodies[0]!.grounded, (w) => w.bodies[0]!.cx < 90), timeout: 3 };
        return [...pre, p];
      };
      const r = runSolution(coop10c, 2, sol);
      expect(r.failure ?? "every phase", `hold ${hold}`).toMatch(/^every phase/);
    }
  });
});

describe("coop10c, le tableau électrique", () => {
  it("friends light a neon, Ruben puts it out: X on A or B, Y on not A, Z on C and not B", () => {
    const w = world(2);
    const bridges = () => ["X", "Y", "Z"].map((c) => !gateOpen(w, c));
    at(w, 0, 69.6, 16);
    at(w, 1, 72.0, 16);
    run(w, 3);
    expect(bridges()).toEqual([false, true, false]);
    press(w, 0); // F0 lights A
    expect(bridges()).toEqual([true, false, false]);
    at(w, 0, 59.6, 16);
    at(w, 1, 62.0, 16);
    press(w, 0); // F0 lights B
    expect(bridges()).toEqual([true, false, false]);
    at(w, 0, 65.4, 16);
    at(w, 1, 69.4, 16);
    press(w, 1); // Ruben puts A out
    expect(w.props.linkOn("a")).toBe(false);
    expect(bridges()).toEqual([true, true, false]);
    at(w, 0, 50.6, 16);
    at(w, 1, 53.0, 16);
    press(w, 0); // F0 lights C
    expect(bridges()).toEqual([true, true, false]);
    at(w, 0, 55.4, 16);
    at(w, 1, 59.4, 16);
    press(w, 1); // Ruben puts B out
    expect(bridges()).toEqual([false, true, true]);
  });
});

describe("coop10c, la démo", () => {
  it("Ruben's « Annule la mise à jour » starts the update (the bugs go), a friend's stops it", () => {
    const w = world(2);
    at(w, 1, 39.0, 19);
    at(w, 0, 38.0, 16);
    run(w, 3);
    expect(spikesOut(w, "x")).toBe(true);
    press(w, 1);
    expect(w.props.linkOn("maj")).toBe(true);
    expect(spikesOut(w, "x")).toBe(false);
    at(w, 1, 27.5, 19);
    at(w, 0, 29.6, 16);
    press(w, 0);
    expect(w.props.linkOn("maj")).toBe(false);
    expect(spikesOut(w, "x")).toBe(true);
  });

  it("the wifi toggle flips only with every friend on it (and again when one of them hops): the saw goes up into the booth", () => {
    const w = world(4);
    at(w, 3, 27.5, 19);
    at(w, 0, 21.4, 16);
    at(w, 1, 22.4, 16);
    at(w, 2, 29.6, 16);
    run(w, sec(1.5));
    expect(w.props.linkOn("wifi")).toBe(false);
    expect(sawP(w, "W")).toBe(0);
    at(w, 2, 24.4, 16);
    run(w, sec(1.2));
    expect(w.props.linkOn("wifi")).toBe(true);
    expect(sawP(w, "W")).toBe(1);
    // F2 hops: his landing is a new arrival of the whole weight.
    run(w, sec(1.2), (s) => [0, 0, s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : s < 40 ? BIT_JUMP : 0, 0]);
    expect(w.props.linkOn("wifi")).toBe(false);
    run(w, sec(1.2));
    expect(sawP(w, "W")).toBe(0);
  });

  it("the jury's terminal: a friend is refused; Ruben's prompt needs the projo, the Wi-Fi and no update, and then opens the booth's floor and the exit", () => {
    // A friend on the stage at j: refused.
    const w2 = world(3);
    at(w2, 0, 15.0, 19);
    at(w2, 1, 17.0, 19);
    at(w2, 2, 19.0, 19);
    expect(press(w2, 0).find((e) => e.kind === "terminal")).toMatchObject({ refused: true });

    const w = world(3);
    const atJury = () => {
      at(w, 2, 15.4, 19); // Ruben at j
      at(w, 0, 14.6, 16); // F0 at the projo
      at(w, 1, 17.6, 16);
      run(w, 3);
    };
    const prompt = () => press(w, 2).find((e) => e.kind === "terminal");
    // Nothing set: no power.
    atJury();
    expect(prompt()).toMatchObject({ unpowered: true });
    // Ruben starts the update, the friends switch the Wi-Fi on (Ruben right of the saw), the projo on: still no power.
    at(w, 2, 39.0, 19);
    at(w, 1, 38.0, 16);
    at(w, 0, 37.0, 16);
    press(w, 2);
    expect(w.props.linkOn("maj")).toBe(true);
    at(w, 2, 27.5, 19);
    at(w, 0, 22.4, 16);
    at(w, 1, 23.4, 16);
    run(w, sec(0.5));
    expect(w.props.linkOn("wifi")).toBe(true);
    atJury();
    press(w, 0);
    expect(w.props.linkOn("projo")).toBe(true);
    expect(prompt()).toMatchObject({ unpowered: true });
    // A friend stops the update at v: Ruben's prompt works, not inverted.
    at(w, 2, 27.5, 19);
    at(w, 0, 28.6, 16);
    at(w, 1, 29.6, 16);
    press(w, 1);
    expect(w.props.linkOn("maj")).toBe(false);
    atJury();
    press(w, 0);
    expect(prompt()).toMatchObject({ inverted: false });
    expect(w.props.linkOn("demo")).toBe(true);
    run(w, sec(0.5));
    expect(["f", "F", "e"].map((c) => gateOpen(w, c))).toEqual([true, true, true]);
    // The friends dropped onto the stage.
    expect(w.bodies.slice(0, 2).every((b) => b.y + b.height > 18.9)).toBe(true);
  });
});

describe("coop10c, the shortcuts only a team of 3 or more can set up", () => {
  for (const [name, shortcut] of Object.entries(bigTeamShortcuts)) {
    it(`"${name}" fails at its attempt at 3-5 players`, () => {
      for (const n of [3, 4, 5]) {
        const r = runSolution(coop10c, n, shortcut);
        expect(r.ok, `${n} players`).toBe(false);
        expect(r.failure ?? "", `${n} players`).toMatch(/^ATTEMPT/);
      }
    });
  }
});

describe("coop10c, the clock spikes before the jury's terminal", () => {
  /** The solution up to Ruben's run, then Ruben starts at the spikes' phase p0, the friends following above once he is on his way. */
  function runFrom(n: number, p0: number): boolean {
    const sol: CoopSolution = (m) => {
      const ph = solution(m);
      const k = ph.findIndex((p) => p.name.startsWith("8. Ruben runs over the clock spikes"));
      const fs = friends(m);
      const end: Array<[Role, number]> = fs.map((r, j) => [r, j === 0 ? 14.6 : 15.6 + j]);
      const attempt: Phase = {
        name: "Ruben's run",
        do: {
          ...Object.fromEntries(end.map(([r, x]) => [r, when((w) => w.bodies[m - 1]!.cx < 23, walk(x, { jump: "never" }))])),
          R: seq(
            {
              label: "wait",
              step: () => 0,
              done: (c) => {
                const ph2 = c.w.props.spikesPhase(c.w.props.spikes.find((s) => s.thing.char === "i")!, c.w.levelTick);
                return ph2 >= p0 && ph2 < p0 + 0.02;
              },
            },
            walk(15.4, { jump: "never", tol: 0.15 }),
          ),
        },
        until: cond.near("R", 15.4, 0.3),
        timeout: 8,
      };
      return [...ph.slice(0, k), attempt];
    };
    const r = runSolution(coop10c, n, sol);
    return r.failure === undefined || r.failure.startsWith("every phase");
  }

  it("Ruben may start from 0.35 to 0.65 of their cycle (out for its first 0.35), not at 0.25 or 0.75", () => {
    for (const n of [2, 5]) {
      expect([runFrom(n, 0.35), runFrom(n, 0.65)], `${n} players`).toEqual([true, true]);
      expect([runFrom(n, 0.25), runFrom(n, 0.75)], `${n} players`).toEqual([false, false]);
    }
  });
});
