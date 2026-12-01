/**
 * Bot solution of "Les Partiels" (coop09.ts), the ways round it that must fail, and the mistakes
 * the team comes back from. Roles: R is Ruben, F0..F3 the friends in seat order; here F0 walks in
 * front and Ruben at the back (the level's `rubenSpawnsLeft`). Map, beats, the wall's margins and
 * the windows: docs/coop-levels/coop09.md.
 */
import { cond, enter, friends, hold, jumpTo, mount, roleIndex, seq, use, wait, walk, when, type BotCtx, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import { BIT_DOWN, BIT_DOWN_PRESS, BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import type { CoopWorld } from "../world";

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const never = { jump: "never" as const };
/** Front to back: F0 leads, Ruben last. */
const line = (n: number): Role[] => [...friends(n), "R"];
const allNear = (spots: Array<[Role, number]>, tol = 0.3) => cond.all(...spots.map(([r, x]) => cond.near(r, x, tol)));
const goTo = (spots: Array<[Role, number]>, o: Parameters<typeof walk>[1] = never): Phase["do"] => Object.fromEntries(spots.map(([r, x]) => [r, walk(x, o)]));
/** Front to back from x, spaced by gap. */
const queue = (roles: Role[], x: number, gap = 0.9): Array<[Role, number]> => roles.map((r, k) => [r, x - gap * k]);

export function hop(holdSteps = 50): Goal {
  let air = 0;
  return {
    label: "hop",
    step(c) {
      if (!c.w.bodies[c.i]!.grounded) air++;
      if (c.t === 0) return BIT_JUMP | BIT_JUMP_PRESS;
      return c.t < holdSteps ? BIT_JUMP : 0;
    },
    done: (c) => air > 2 && c.w.bodies[c.i]!.grounded,
  };
}

const feetOf = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;


/** Run towards x and jump once the centre passes xJump, steering to x; done once landed again. */
function runJump(xJump: number, x: number): Goal {
  let air = 0;
  let pressed = -1;
  return {
    label: `run and jump at ${xJump} to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (pressed >= 0 && !b.grounded) air++;
      const dir = Math.abs(x - b.cx) > 0.1 ? (x > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
      if (pressed < 0 && (x > b.cx ? b.cx >= xJump : b.cx <= xJump)) {
        pressed = c.t;
        return dir | BIT_JUMP | BIT_JUMP_PRESS;
      }
      return dir | (pressed >= 0 && c.t - pressed < 50 ? BIT_JUMP : 0);
    },
    done: (c) => air > 3 && c.w.bodies[c.i]!.grounded,
  };
}

/**
 * F0 down into the well and onto the seesaw's far pad, under the still platform: off the corridor's
 * end onto the near pad, then a low hop over the cap (a full jump lands on the platform).
 */
function ontoFarPad(): Goal {
  const corridor = walk(38.6, { jump: "never", drop: true, tol: 0.3 });
  const low = jumpTo(40.5, { holdFor: 0.06 });
  const settle = walk(40.5, { jump: "never", tol: 0.15 });
  let hopped = -1;
  return {
    label: "onto the far pad",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.cx < 38 && b.y + b.height <= 14.05) return corridor.step(c);
      if (hopped < 0 && b.grounded && b.cx < 39.6) hopped = c.t;
      if (hopped >= 0 && !low.done!({ ...c, t: c.t - hopped })) return low.step({ ...c, t: c.t - hopped });
      return settle.step(c);
    },
    done: (c) => settle.done!(c),
  };
}

function intoWell(x: number, tol = 0.2): Goal {
  const corridor = walk(38.6, { jump: "never", drop: true, tol: 0.5 });
  const seesaw = walk(x, { tol });
  // Past the seesaw, never a jump: a hop into the back of the one ahead lands on his head.
  const beyond = walk(x, { tol, jump: "never" });
  return {
    label: `into the well, walk ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.cx < 38 && b.y + b.height <= 14.05) return corridor.step(c);
      return b.cx < 41.3 ? seesaw.step(c) : beyond.step(c);
    },
    done: (c) => beyond.done!(c),
  };
}

// --- Beat 1: le relais ----------------------------------------------------------------------
const GATE_FRONT = 13.45;
const ON_P = 10.9;
const ON_Q = 20.5;

function relais(n: number): Phase[] {
  const l = line(n);
  const wait1: Array<[Role, number]> = [["F0", GATE_FRONT], ...queue(l.slice(1), ON_P)];
  const through = queue(l, ON_Q);
  return [
    { name: "1. F0 at the gate, the next one on plate p", do: goTo(wait1), until: cond.all(allNear(wait1), cond.gateOpen("g")), timeout: 12 },
    { name: "1. F0 through to plate q", do: { F0: walk(ON_Q, never) }, until: cond.all(cond.near("F0", ON_Q, 0.3), cond.plateActive("q")), timeout: 6 },
    { name: "1. everyone through", do: goTo(through), until: allNear(through), timeout: 10 },
  ];
}

// --- Beat 2: le marchepied ------------------------------------------------------------------
const crateX = (w: CoopWorld) => w.props.crates.find((c) => c.thing.char === "c")!.x;

function marchepied(n: number): Phase[] {
  const l = line(n);
  const push: Phase["do"] = Object.fromEntries(l.map((r) => [r, hold(1)]));
  const phases: Phase[] = [{ name: "2. the line pushes the PC tower to the ledge", do: push, until: (w) => crateX(w) >= 26.99, timeout: 10 }];
  l.forEach((r, k) => {
    const behind: Phase["do"] = {};
    l.slice(k + 1).forEach((q, j) => (behind[q] = walk(26.55 - 0.9 * (j + 1), never)));
    const ahead: Phase["do"] = {};
    l.slice(0, k).forEach((q, j) => (ahead[q] = inCorridor(29.4 + 0.9 * (k - j))));
    phases.push({
      name: `2. ${r} up the PC tower onto the ledge`,
      do: { ...behind, ...ahead, [r]: seq(walk(26.55, { ...never, tol: 0.15 }), jumpTo(27.5), jumpTo(29.4)) },
      until: cond.all(cond.standsAbove(r, 15), (w) => body(w, r).cx > 28.3),
      timeout: 8,
    });
  });
  return phases;
}

// --- Beat 3: la catapulte -------------------------------------------------------------------
/**
 * The anchor at the corridor's terminal (x 36, row 13: his centre at most 37.4; an idle anchor rests
 * at 36.8, held there by F0's rope), the seesaw's far pad (x 40) under its terminal, its cap (x 39);
 * the seesaw is on row 16.
 */
const ANCHOR = 36.9;
const FAR_PAD = 40.5;
/** On the cap, still touching the pad's terminal (x 40): the press that drops the barbell for nothing. */
const ON_CAP = 39.8;

/** F0 on the far pad: ↓ at its terminal after `delay` s, holding ← all along (the steer for the swing). */
export function pressAndSteer(delay = 0): Goal {
  const at = Math.round(delay / COOP_DT);
  return { label: "↓ at the pad's terminal, holding ←", step: (c) => BIT_LEFT | (c.t === at ? BIT_DOWN | BIT_DOWN_PRESS : c.t > at && c.t < at + 3 ? BIT_DOWN : 0) };
}


/** Walk to x in the catapult's corridor: hop the step at its mouth (x 31), never jump inside it. */
function inCorridor(x: number): Goal {
  const foot = walk(30.6, { ...never, tol: 0.1 });
  const inside = walk(x, never);
  let hop: Goal | null = null;
  let t0 = 0;
  return {
    label: `corridor ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      const low = b.y + b.height > 14.5;
      if (hop) {
        if (!hop.done!({ ...c, t: c.t - t0 })) return hop.step({ ...c, t: c.t - t0 });
        hop = null;
      }
      if (low && b.cx < 31) {
        // Hop up only once the step's top is clear (the one ahead went in).
        const clear = c.w.bodies.every((o, j) => j === c.i || o.cx < b.cx + 0.3 || o.cx > 32.2);
        if (b.cx >= 30.45 && b.grounded && clear) {
          hop = jumpTo(31.6);
          t0 = c.t;
          return hop.step({ ...c, t: 0 });
        }
        return foot.step(c);
      }
      return inside.step(c);
    },
    done: (c) => inside.done!(c),
  };
}

function catapulte(n: number): Phase[] {
  const l = line(n);
  const anchor = l[1]!;
  const wait3: Array<[Role, number]> = queue(l.slice(1), ANCHOR);
  return [
    {
      name: `3. F0 down into the well, onto the seesaw's far pad; ${anchor} at the corridor's terminal, the others behind`,
      do: { F0: ontoFarPad(), ...Object.fromEntries(wait3.map(([r, x]) => [r, inCorridor(x)])) },
      until: cond.all(cond.near("F0", FAR_PAD, 0.2), (w) => feetOf(w, "F0") > 16.3, allNear(wait3, 0.2), cond.near(anchor, ANCHOR, 0.15), (w) => body(w, anchor).grounded && Math.abs(body(w, anchor).vx) < 0.05),
      timeout: 10,
    },
    {
      name: `3. « Ensemble ! »: F0 and ${anchor} press ↓ at their terminals, the barbell drops, F0 flies to the key`,
      do: { [anchor]: use(), F0: pressAndSteer() },
      until: cond.keyTaken,
      timeout: 4,
    },
    { name: "3. F0 lands on the key's ledge", do: { F0: hold(-1) }, until: cond.standsAbove("F0", 10), timeout: 4 },
    { name: "3. F0 drops from the ledge back into the well, past the seesaw", do: { F0: intoWell(42.4) }, until: cond.near("F0", 42.4, 0.3), timeout: 6 },
  ];
}

// --- Beat 4: l'escalier A/B ----------------------------------------------------------------
/** The approach (floor top 16, x 41-46), S1 (B, x 47-52, top 14), the switch over x 47, S2h (A, x 47-48, top 13), S2 (A, x 49-59, top 12). */
const UNDER_S = 47.5;
/** Seat order on S1, left to right: Ruben under the switch, then his neighbour... F0 at the right. */
const s1Spots = (n: number) => queue([...line(n)].reverse(), UNDER_S, -1.0).reverse() as Array<[Role, number]>;

/** Through the well to the staircase, then up onto S1 one by one (Ruben last, under the switch). */
function toStaircase(n: number): Phase[] {
  const l = line(n);
  const approach = queue(l, 45.6);
  const spots = s1Spots(n);
  const phases: Phase[] = [{ name: "4. everyone through the well to the staircase", do: Object.fromEntries(approach.map(([r, x]) => [r, intoWell(x)])), until: allNear(approach, 0.3), timeout: 12 }];
  // S1 fills from its left end: each one hops up at x 47.5 and the ones already up shuffle right
  // (a friend already far right would hold the next climber back by the rope).
  l.forEach((r, k) => {
    const up: Array<[Role, number]> = spots.slice(0, k + 1).map(([q, x]) => [q, x - 1.0 * (n - 1 - k)]);
    const behind: Phase["do"] = goTo(queue(l.slice(k + 1), 45.5));
    phases.push({
      name: `4. ${r} up onto S1`,
      do: { ...behind, ...goTo(up.slice(0, k)), [r]: seq(walk(46.4, { ...never, tol: 0.15 }), jumpTo(UNDER_S, { rise: 0.15 }), walk(UNDER_S, { ...never, tol: 0.1 })) },
      until: cond.all(cond.standsAbove(r, 14), allNear(up, 0.15)),
      timeout: 6,
    });
  });
  return phases;
}

/** « 3, 2, 1, saute ! »: everyone on S1 jumps at once; Ruben's head (under the switch) hits it. */
function countdown(): Phase[] {
  return [
    {
      name: "4. « 3, 2, 1, saute ! »: everyone jumps, Ruben's head hits the switch: S1 goes, S2 appears under them",
      do: { "*": () => hop() },
      until: cond.all((w) => w.props.active === "B", cond.allAbove(13)),
      timeout: 4,
    },
  ];
}

function escalier(n: number): Phase[] {
  return [...toStaircase(n), ...countdown()];
}

// --- Beat 5: le pont fragile ----------------------------------------------------------------
/** The tunnel (floor top 12): U from x 60, the fragile bridge x 69-71 over a pit 3 deep (floor top 15). */
const BRIDGE_END = 68.4;
const FAR_SIDE = 72.6;

/** Along S2 into the tunnel, everyone in line before the bridge. */
function toBridge(n: number): Phase[] {
  const inTunnel = queue(line(n), BRIDGE_END, 0.9);
  return [{ name: "5. along S2 into the tunnel", do: goTo(inTunnel, {}), until: allNear(inTunnel, 0.3), timeout: 12 }];
}

/** One at a time on the bridge (two friends weigh 2: it would give): each one crosses while the next waits at its end. */
function crossBridge(n: number): Phase[] {
  const fs = friends(n);
  const l = line(n);
  return fs.map((f, k) => {
    const spots: Array<[Role, number]> = [...queue(fs.slice(0, k + 1), FAR_SIDE + 1.2 * k, 1.2), ...queue(l.slice(k + 1), BRIDGE_END, 0.9)];
    return { name: `5. ${f} crosses the fragile bridge, alone`, do: goTo(spots), until: allNear(spots, 0.3), timeout: 8 };
  });
}

/** Ruben breaks the bridge, the friends haul him up the far side, everyone through the door. */
function haulAndDoor(n: number): Phase[] {
  const haul = queue(friends(n), 83.2, 1.0);
  return [
    { name: "5. Ruben steps on: the bridge gives, he drops into the pit", do: { R: walk(70, never) }, until: (w) => feetOf(w, "R") > 14.9, timeout: 4 },
    { name: "5. « Remonte-le, vite ! »: the friends walk on, Ruben is hauled up", do: goTo(haul), until: cond.all(cond.standsAbove("R", 12), (w) => body(w, "R").cx > 72), timeout: 12 },
    { name: "5. everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 20 },
  ];
}

function pont(n: number): Phase[] {
  return [...toBridge(n), ...crossBridge(n), ...haulAndDoor(n)];
}

export const solution: CoopSolution = (n) => [...relais(n), ...marchepied(n), ...catapulte(n), ...escalier(n), ...pont(n)];

/** The solution's pieces, for probes and tests (timing sweeps, idle poses). */
export const parts = { relais, marchepied, catapulte, again: (n: number) => again(n), toStaircase, countdown, toBridge, crossBridge, haulAndDoor };

/** The barbell. */
const barbell = (w: CoopWorld) => w.props.crates.find((c) => c.thing.char === "b")!;

/** Run right off a floor's end and jump once the centre passes xJump (in the coyote time, past the edge). */
function coyoteJump(xJump: number): Goal {
  let pressed = -1;
  return {
    label: `run off and jump at ${xJump}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (pressed < 0 && b.cx >= xJump) {
        pressed = c.t;
        return BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
      }
      return (b.cx < xJump + 0.5 ? BIT_RIGHT : 0) | (pressed >= 0 && c.t - pressed < 50 ? BIT_JUMP : 0);
    },
  };
}

// --- Shortcuts that must fail -----------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phase named
// "ATTEMPT", which must fail), then what would finish the level had the attempt worked.

/** True once the phase has run for `s` seconds (a fresh timer per call). */
function timer(s: number): (w: CoopWorld) => boolean {
  let t0 = -1;
  return (w) => {
    if (t0 < 0) t0 = w.tick;
    return w.tick - t0 >= Math.round(s / COOP_DT);
  };
}

/**
 * After a miss at the catapult: the barbell back on its rack (a guided bar, 1.5 s after it left),
 * F0 back into the pad's slot (a low hop from the cap or the near pad), the anchor back at the
 * corridor's terminal, the others behind him.
 */
function again(n: number): Phase[] {
  const l = line(n);
  const anchor = l[1]!;
  const wait3: Array<[Role, number]> = queue(l.slice(1), ANCHOR);
  const toPad: Goal = {
    label: "back into the pad's slot",
    step: (c) => {
      const b = c.w.bodies[c.i]!;
      if (Math.abs(b.cx - FAR_PAD) <= 0.15) return 0;
      // From the cap or the near pad, a low hop (the far pad may be raised); then a walk.
      if (b.grounded && b.cx < 40.1 && c.t % 30 === 0) return BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
      return (b.cx < FAR_PAD ? BIT_RIGHT : BIT_LEFT) | (!b.grounded && c.t % 30 < 7 ? BIT_JUMP : 0);
    },
  };
  return [
    { name: "3. the barbell goes back up its rack", do: {}, until: (w) => barbell(w).atHome && w.props.signals.get("barre") !== true, timeout: 4 },
    {
      name: "3. F0 back into the pad's slot, the anchor back at the terminal",
      do: { F0: toPad, ...Object.fromEntries(wait3.map(([r, x]) => [r, walk(x, { ...never, tol: 0.1 })])) },
      until: cond.all(cond.near("F0", FAR_PAD, 0.2), (w) => feetOf(w, "F0") > 16.3 && body(w, "F0").grounded, cond.near(anchor, ANCHOR, 0.15), (w) => body(w, anchor).grounded && Math.abs(body(w, anchor).vx) < 0.05),
      timeout: 8,
    },
  ];
}

/** Climb onto `base` (a tower), the others idle. */
function climb(r: Role, base: Role): Phase {
  return { name: `${r} climbs onto ${base}`, do: { [r]: mount(base) }, until: cond.on(r, base), timeout: 10 };
}

export const shortcuts: Record<string, CoopSolution> = {
  /** Beat 1 without plate q: the one on p runs for the gate once the others are through; it shuts 0.15 s after he leaves p. */
  /**
   * Beat 1 without plate q: Ruben, the last of the line, holds p while everyone else goes through
   * and on (nobody on q); then he runs for the gate, which shuts 0.15 s after he leaves p.
   */
  "the relay without plate q": (n) => {
    const l = line(n);
    const others = l.slice(0, n - 1);
    const lineUp: Array<[Role, number]> = [["F0", GATE_FRONT], ...queue(l.slice(1, n - 1), GATE_FRONT - 0.9), ["R", Math.min(ON_P, GATE_FRONT - 0.9 * (n - 1))]];
    const through = queue(others, 15.6 + 0.9 * (n - 2));
    return [
      { name: "the line at the gate, Ruben last, on plate p", do: goTo(lineUp), until: cond.all(allNear(lineUp), cond.gateOpen("g")), timeout: 12 },
      { name: "the others through the gate, nobody on q", do: { ...goTo(through), R: walk(ON_P, never) }, until: allNear(through, 0.3), timeout: 8 },
      { name: "ATTEMPT: Ruben leaves p and runs for the gate", do: { R: walk(ON_Q, never) }, until: (w) => body(w, "R").cx > 15.6, timeout: 4 },
      ...marchepied(n),
    ];
  },

  /** Beat 4 without the countdown: from S1 (B) the best running jump for the tunnel (U, 2 higher, 7 cells on). */
  "a jump from S1 straight to the tunnel": (n) => [
    ...relais(n),
    ...marchepied(n),
    ...catapulte(n),
    ...toStaircase(n),
    { name: "ATTEMPT: F0 runs along S1 and leaps for the tunnel", do: { F0: seq(walk(51, never), runJump(52.4, 61)) }, until: cond.all(cond.standsAbove("F0", 12), (w) => body(w, "F0").cx > 60), timeout: 4 },
  ],

  /** The same from a friend's head on S1 (a 2-tower: the roof over S1 caps the top's jump). */
  "a 2-tower on S1 to the tunnel": (n) => {
    // F0 (S1's right end) is the base, his neighbour the top; at 2 players (Ruben, who nobody
    // stands on, is behind him) F0 leaps alone, as in the shortcut above.
    const top: Role = n === 2 ? "F0" : "F1";
    const tower: Phase[] = n === 2 ? [] : [{ name: "F0 to S1's right end", do: { F0: walk(52.5, never) }, until: cond.near("F0", 52.5, 0.15), timeout: 6 }, climb("F1", "F0")];
    return [
      ...relais(n),
      ...marchepied(n),
      ...catapulte(n),
      ...toStaircase(n),
      ...tower,
      { name: `ATTEMPT: ${top} leaps from S1's end (on F0's head from 3 players) for the tunnel`, do: { [top]: n === 2 ? seq(walk(51, never), runJump(52.4, 61)) : jumpTo(61) }, until: cond.all(cond.standsAbove(top, 12), (w) => body(w, top).cx > 60), timeout: 4 },
    ];
  },

  /**
   * Beat 5 with a shove (bodies shove each other by weight): Ruben, at the back of the line, walks
   * on into the friends queued before the bridge instead of waiting, shoving the line over it (he
   * shoves two friends). Two friends on it weigh 2 and it gives (at 2 players he walks onto it
   * himself behind his friend); the attempt wants every friend over it with the bridge whole.
   */
  "Ruben shoves the line over the fragile bridge": (n) => [
    ...relais(n),
    ...marchepied(n),
    ...catapulte(n),
    ...escalier(n),
    ...toBridge(n),
    {
      name: "ATTEMPT: Ruben walks on into the line, shoving it over the fragile bridge",
      do: { R: walk(FAR_SIDE, never) },
      until: (w) => friends(n).every((f) => cond.standsAbove(f, 12)(w) && body(w, f).cx > FAR_SIDE - 0.4) && w.props.fragiles.every((f) => !f.broken),
      timeout: 8,
    },
    ...haulAndDoor(n).slice(1),
  ],

  /** Beat 5 with Ruben jumping the fragile bridge: the tunnel is 2 high, his jump bonks and falls short. */
  "Ruben leaps the fragile bridge": (n) => [
    ...relais(n),
    ...marchepied(n),
    ...catapulte(n),
    ...escalier(n),
    ...toBridge(n),
    ...crossBridge(n),
    { name: "ATTEMPT: Ruben runs and leaps over the bridge", do: { R: seq(walk(66.5, never), runJump(68.5, 73.5)) }, until: cond.all(cond.standsAbove("R", 12), (w) => body(w, "R").cx > 72.3, timer(0.1)), timeout: 4 },
    ...haulAndDoor(n).slice(1),
  ],

  /**
   * Traps (2026-12-01). Beat 2 the careless way: F0 hops over the PC tower to the ledge's foot
   * instead of pushing it there. The spikes at the ledge's foot (x 27, under the PC tower's end
   * spot) take him.
   */
  "over the PC tower to the ledge's foot": (n) => [
    ...relais(n),
    {
      name: "ATTEMPT: F0 hops over the PC tower to the ledge's foot",
      // The others close up behind the PC tower once he is over it (the rope gives him the reach).
      do: { F0: seq(walk(22.3, { ...never, tol: 0.15 }), jumpTo(27.4)), ...Object.fromEntries(queue(line(n).slice(1), 22.4).map(([r, x]) => [r, when((w) => body(w, "F0").cx > 23.6, walk(x, never))])) },
      until: cond.all(cond.near("F0", 27.4, 0.3), (w) => body(w, "F0").grounded),
      timeout: 5,
    },
  ],

  /**
   * Traps (2026-12-01). The countdown with F0 late (0.6 s after the others): S1 goes from under him
   * and he drops onto the spike bed under it (it was a 2-cell drop onto a floor, a recovery, before).
   * The others may jump from 0.35 s before Ruben (0.45 s at 2 players) to 0.25 s after him.
   */
  "a late jumper at the countdown": (n) => [
    ...relais(n),
    ...marchepied(n),
    ...catapulte(n),
    ...toStaircase(n),
    { ...countdown()[0]!, name: "ATTEMPT: « 3, 2, 1, saute ! » with F0 0.6 s late", do: { "*": () => hop(), F0: seq(wait(0.6), hop()) } },
  ],
};

/**
 * Shortcuts the bots can only set up with a small team (with more, the rope from the ones still
 * behind, or the ones idling in the well, spoils the setup before the attempt): checked at 2 (and
 * 3) players by coop09Partiels.test.ts. Bigger teams are covered by the arithmetic in the sheet.
 */
export const smallTeamShortcuts: Record<string, CoopSolution> = {
  /**
   * Beat 3 with Ruben as the weight, at 2 players (where he is also the anchor): he runs off the
   * corridor's end and jumps in the coyote time, clear of its ceiling (feet 11.8 at the top), onto
   * the raised near pad: a full throw (8). But F0's rope is now held from the well, by Ruben on the
   * near pad: F0 tops at feet 11.07, short of the ledge (10). From 3 players the anchor in the
   * corridor is another friend, and the same jump is the catapult with Ruben for the barbell
   * (accepted, in the sheet).
   */
  "Ruben jumps onto the seesaw instead of the barbell": (n) => {
    const ps = catapulte(n);
    return [
      ...relais(n),
      ...marchepied(n),
      { ...ps[0]!, name: "F0 on the far pad, Ruben back from the corridor's end", do: { ...ps[0]!.do, R: inCorridor(36.7) }, until: cond.all(cond.near("F0", FAR_PAD, 0.2), (w) => feetOf(w, "F0") > 16.3, cond.near("R", 36.7, 0.15)) },
      { name: "ATTEMPT: Ruben runs off the corridor's end and jumps onto the raised near pad; F0 steers for the key", do: { R: coyoteJump(38.4), F0: hold(-1) }, until: cond.keyTaken, timeout: 3 },
    ];
  },

  /**
   * Beat 3 without the catapult: the barbell dropped on purpose onto the empty seesaw (F0 presses
   * the pad's terminal from the cap, his neighbour the corridor's), then the best tower over the
   * well on it. It was the highest stand there before the key (top 15.6: a 2-tower's top jumped to
   * feet 11.7, a 3-tower's to 10.8, a 4-tower's to 9.9 by arithmetic, the ledge at 10). The barbell
   * is a guided bar now: 1.5 s after the drop it is back on its rack, before Ruben is even on it, and
   * the tower stands on the near pad, which Ruben sinks (16.6): feet 12.7 (2-tower), 11.8 (3-tower).
   */
  "the barbell dropped on purpose, then a tower on it": (n) => {
    const l = line(n);
    const fs = friends(n);
    const anchor = l[1]!;
    // Ruben is the base; the friends climb from the cap, the nearest first.
    const tower: Role[] = ["R", ...[...fs].reverse()].slice(0, Math.min(n, 3)) as Role[];
    const top = tower[tower.length - 1]!;
    const floor = (k: number) => 42.3 + 0.9 * (n - 2 - k);
    const ps = catapulte(n);
    const phases: Phase[] = [
      ...relais(n),
      ...marchepied(n),
      ps[0]!,
      { name: "F0 back onto the cap", do: { F0: jumpTo(ON_CAP, { holdFor: 0.06 }) }, until: cond.all(cond.near("F0", ON_CAP, 0.1), (w) => body(w, "F0").grounded), timeout: 3 },
      { name: "both terminals, F0 on the cap: the barbell drops onto the empty seesaw", do: { F0: use(), [anchor]: use() }, until: (w) => w.props.signals.get("barre") === true, timeout: 3 },
      { name: "the barbell lands", do: {}, until: cond.all((w) => barbell(w).y > 15, (w) => w.bodies.every((b) => b.grounded)), timeout: 3 },
      {
        name: "the friends through the well to the staircase floor, Ruben onto the barbell",
        do: { ...Object.fromEntries(fs.map((r, k) => [r, seq(walk(38.6, { jump: "never", drop: true, tol: 0.3 }), walk(floor(k), {}))])), R: seq(walk(38.6, { jump: "never", drop: true, tol: 0.2 }), walk(38.5, { tol: 0.08 })) },
        until: cond.all(cond.near("R", 38.5, 0.12), (w) => body(w, "R").grounded, ...fs.map((r, k) => cond.near(r, floor(k), 0.3))),
        timeout: 14,
      },
    ];
    for (let i = 1; i < tower.length; i++) {
      phases.push({ name: `${tower[i]} climbs onto ${tower[i - 1]} from the cap`, do: { [tower[i]!]: seq(walk(39.5, { tol: 0.15 }), mount(tower[i - 1]!)), R: walk(38.5, { ...never, tol: 0.05 }) }, until: cond.on(tower[i]!, tower[i - 1]!), timeout: 10 });
    }
    phases.push({ name: `ATTEMPT: ${top} jumps from the tower for the key`, do: { [top]: seq(walk(38.5, { ...never, tol: 0.1 }), jumpTo(38.4), jumpTo(37.3, { rise: 0.3 })), R: walk(38.5, { ...never, tol: 0.05 }) }, until: cond.keyTaken, timeout: 4 });
    return phases;
  },

  /**
   * Beat 3 without the catapult: a tower in the well under the key (a 2-tower at 2 players, a
   * 3-tower from 3), Ruben the base on the far pad (his weight sinks it: a tower on a pad stands
   * no higher than the cap, 16), the top jumps for the key: a 3-tower tops at feet 11.2.
   */
  "a tower in the well for the key": (n) => {
    const l = line(n);
    const tower: Role[] = n === 2 ? ["R", "F0"] : ["R", "F0", "F1"];
    const base = tower[0]!;
    const into = Object.fromEntries(l.map((r, k) => [r, intoWell(r === base ? 40.5 : 41.8 + 0.9 * k)]));
    const phases: Phase[] = [...relais(n), ...marchepied(n), { name: "everyone into the well, Ruben on the far pad", do: into, until: cond.near(base, 40.5, 0.2), timeout: 15 }];
    for (let i = 1; i < tower.length; i++) phases.push(climb(tower[i]!, tower[i - 1]!));
    const top = tower[tower.length - 1]!;
    phases.push({ name: `ATTEMPT: ${top} jumps from the tower for the key`, do: { [top]: seq(jumpTo(37.5), wait(0.3), jumpTo(37.5, { rise: 0.3 })) }, until: cond.keyTaken, timeout: 5 });
    return phases;
  },


  /**
   * Beat 2 without the PC tower: over the tower towards the ledge's foot (short of its spikes, x 27),
   * F0 on Ruben's head (a 2-tower) jumps for the ledge: its top rises 3.9, the ledge is 4 up, and he
   * falls back onto the spikes at its foot (before the traps he landed there unhurt).
   */
  "a 2-tower at the ledge instead of the PC tower": (n) => {
    const l = line(n);
    const base = l[1]!;
    const rest = l.slice(2);
    // Over the PC tower (it stays home: walking into it, Ruben would push it to the wall).
    const over = (x: number): Goal => seq(walk(22.3, { ...never, tol: 0.15 }), jumpTo(x), walk(x, { ...never, tol: 0.15 }));
    return [
      ...relais(n),
      { name: "F0 over the PC tower, short of the spikes at the ledge's foot", do: { F0: over(26.2), ...goTo(queue(l.slice(1), 22.3)) }, until: cond.near("F0", 26.2, 0.25), timeout: 10 },
      {
        name: "F0's neighbour over it too, behind F0; the others close up to the PC tower once he is over",
        do: { F0: walk(26.3, never), [base]: over(25.1), ...Object.fromEntries(queue(rest, 22.3).map(([r, x]) => [r, when((w) => body(w, base).cx > 23.8, walk(x, never))])) },
        until: cond.all(cond.near(base, 25.1, 0.25), allNear(queue(rest, 22.3))),
        timeout: 10,
      },
      climb("F0", base),
      { name: "ATTEMPT: F0 jumps from his neighbour's head for the ledge", do: { F0: seq(jumpTo(29.4), wait(0.2), jumpTo(29.4, { rise: 0.3 })) }, until: cond.all(cond.standsAbove("F0", 15), (w) => body(w, "F0").cx > 28.2), timeout: 5 },
      ...marchepied(n).slice(1),
    ];
  },

};

// --- Recoveries (a mistake, then the way back; must finish) ---------------------------------

export const recoveries: Record<string, CoopSolution> = {
  /**
   * The last friend over the fragile bridge with Ruben right behind him (walking together): the
   * bridge gives under both and they drop into its pit (3 deep). The friend climbs onto Ruben's head
   * and jumps out on the far side (feet 11.1 at the top, the lip at 12; alone he tops at 12.0), and
   * the friends haul Ruben up as usual. At 2 players nobody was across: this is the only way on.
   */
  "Ruben on the fragile bridge behind the last friend": (n) => {
    const fs = friends(n);
    const last = fs[fs.length - 1]!;
    return [
      ...relais(n),
      ...marchepied(n),
      ...catapulte(n),
      ...escalier(n),
      ...toBridge(n),
      ...crossBridge(n).slice(0, n - 2),
      { name: `5. ${last} crosses with Ruben right behind him: the bridge gives, both drop into the pit`, do: { ...goTo(queue(fs.slice(0, -1), FAR_SIDE + 0.9 + 1.2 * (n - 3), 1.2)), [last]: walk(FAR_SIDE, never), R: walk(FAR_SIDE, never) }, until: cond.all((w) => feetOf(w, last) > 14.9, (w) => feetOf(w, "R") > 14.9, (w) => w.bodies.every((b) => b.grounded)), timeout: 6 },
      { name: `5. Ruben to the middle of the pit, ${last} by its far wall`, do: { R: walk(70.4, { ...never, tol: 0.1 }), [last]: walk(71.45, { ...never, tol: 0.1 }) }, until: cond.all(cond.near("R", 70.4, 0.15), cond.near(last, 71.45, 0.15)), timeout: 6 },
      { name: `5. ${last} climbs onto Ruben's head`, do: { R: walk(70.4, { ...never, tol: 0.1 }), [last]: mount("R", { side: 1 }) }, until: cond.on(last, "R"), timeout: 6 },
      { name: `5. ${last} jumps out of the pit on the far side`, do: { R: walk(70.4, { ...never, tol: 0.1 }), [last]: jumpTo(73.0) }, until: cond.all(cond.standsAbove(last, 12), (w) => body(w, last).cx > 72.2), timeout: 6 },
      ...haulAndDoor(n).slice(1),
    ];
  },

  /**
   * F0 presses the pad's terminal from the cap (his feet on the cap, not on the pad), together with
   * his neighbour: the barbell drops onto the empty seesaw. It is a guided bar (`rack`): 1.5 s after
   * it left, it is back on its rack, the gate under it shut. F0 hops back into the pad's slot (the
   * far pad was left raised) and they press again.
   */
  "the barbell dropped from the cap": (n) => {
    const ps = catapulte(n);
    return [
      ...relais(n),
      ...marchepied(n),
      ps[0]!,
      { name: "3. F0 steps back onto the cap", do: { F0: jumpTo(ON_CAP, { holdFor: 0.06 }) }, until: cond.all(cond.near("F0", ON_CAP, 0.1), (w) => body(w, "F0").grounded), timeout: 3 },
      { name: "3. both press ↓, F0 on the cap: the barbell drops for nothing", do: { F0: use(), [line(n)[1]!]: use() }, until: cond.all((w) => barbell(w).y > 15, (w) => w.bodies.every((b) => b.grounded)), timeout: 4 },
      ...again(n),
      ...catapulte(n).slice(1),
      ...escalier(n),
      ...pont(n),
    ];
  },

  /**
   * The anchor presses first and keeps → (0.2 s) while F0 presses 0.25 s later: he walks under the
   * falling barbell, which lands on his head. 1.5 s after it left it is back on its rack; he steps
   * back to the terminal and they press again.
   */
  "the anchor runs on under the barbell": (n) => {
    const ps = catapulte(n);
    const anchor = line(n)[1]!;
    const on = Math.round(0.2 / COOP_DT);
    const late = Math.round(0.25 / COOP_DT);
    return [
      ...relais(n),
      ...marchepied(n),
      ps[0]!,
      { name: "3. the anchor to 37.0", do: { [anchor]: walk(37.0, { ...never, tol: 0.03 }) }, until: cond.all(cond.near(anchor, 37.0, 0.05), (w) => body(w, anchor).grounded && Math.abs(body(w, anchor).vx) < 0.02), timeout: 3 },
      {
        name: "3. the anchor presses and runs on, F0 presses 0.25 s later: the barbell on the anchor's head",
        do: { [anchor]: { label: "↓ then →", step: (c: BotCtx) => (c.t === 0 ? BIT_DOWN | BIT_DOWN_PRESS : 0) | (c.t < on ? BIT_RIGHT : 0) }, F0: { label: "↓ late", step: (c: BotCtx) => BIT_LEFT | (c.t === late ? BIT_DOWN | BIT_DOWN_PRESS : 0) } },
        until: (w) => { const s = barbell(w).support; return s !== null && s.kind === "collider" && s.body === roleIndex(anchor, n); },
        timeout: 3,
      },
      ...again(n),
      ...catapulte(n).slice(1),
      ...escalier(n),
      ...pont(n),
    ];
  },
};
