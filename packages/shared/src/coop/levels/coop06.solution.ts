/**
 * Bot solution of "Le RU" (coop06.ts), the ways round the puzzle that must fail and the mistakes
 * that must not soft-lock it.
 *
 * Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Ruben spawns on
 * the right, so he leads: across the lamps (a chain where neighbours are never more than one
 * place apart, two on a lamp at most), down into the dumbwaiter's well onto its lift (it rises only
 * with Ruben by himself on it: he rides it up the shaft to the upper floor and the key, his
 * neighbour holding the rope), then he hauls the friends up the shaft one by one (the
 * lift stays down under a friend, and the well is too deep for a tower of friends), and he
 * is first onto the tray, the base of the stack. Map, beats and numbers: docs/coop-levels/coop06.md.
 */
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import { COOP_DT } from "../coopTuning";
import { cond, enter, friends, hold, jumpTo, mount, roleIndex, seq, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import type { CoopWorld } from "../world";

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const standsOnRole = (w: CoopWorld, a: Role, b: Role) => cond.on(a, b)(w);
const never = { jump: "never" as const };
const moverOf = (w: CoopWorld, ch: string) => w.props.movers.find((m) => m.thing.char === ch)!;

/** Where a hop lands: a lamp (its char, the offset of the slot from its centre) or a floor (x). */
type Spot = { lamp: string; off: number } | { x: number };

function spotX(w: CoopWorld, s: Spot, ahead = 0): number {
  if ("x" in s) return s.x;
  const c = moverOf(w, s.lamp).collider;
  return c.x + c.w / 2 + s.off + (c.dx / COOP_DT) * ahead;
}

function onSpot(w: CoopWorld, i: number, s: Spot): boolean {
  const b = w.bodies[i]!;
  if (!b.grounded) return false;
  const sup = b.support;
  if ("x" in s) return sup?.kind === "terrain";
  return sup?.kind === "collider" && sup.id === moverOf(w, s.lamp).collider.id;
}

/**
 * Hop onto a spot: wait (carried by whatever the body stands on) until the spot is within a low
 * hop, then jump and steer onto it. Done once standing on it near the slot.
 */
function hop(s: Spot, reach = 2.6): Goal {
  let air = -1;
  return {
    label: `hop to ${"x" in s ? s.x : s.lamp}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (onSpot(c.w, c.i, s)) {
        air = -1;
        const dx = spotX(c.w, s) - b.cx;
        return Math.abs(dx) > 0.12 ? (dx > 0 ? BIT_RIGHT : BIT_LEFT) : 0;
      }
      if (air < 0) {
        if (!b.grounded) return 0;
        const tx = spotX(c.w, s, 0.35);
        if (Math.abs(tx - b.cx) > reach) return 0;
        air = 0;
        return BIT_JUMP | BIT_JUMP_PRESS | (tx > b.cx ? BIT_RIGHT : BIT_LEFT);
      }
      air++;
      const tx = spotX(c.w, s, Math.max(0, 0.3 - air * COOP_DT));
      const dx = tx - b.cx;
      let bits = air < 14 ? BIT_JUMP : 0;
      if (Math.abs(dx) > 0.08) bits |= dx > 0 ? BIT_RIGHT : BIT_LEFT;
      if (b.grounded && air > 4) air = -1;
      return bits;
    },
    done: (c) => onSpot(c.w, c.i, s) && Math.abs(spotX(c.w, s) - c.w.bodies[c.i]!.cx) < 0.35,
  };
}

// --- Places --------------------------------------------------------------------------------

/** The start floor's lip (x 8, a non-slip cell) and the far rim's first cell (x 20). */
const RIM0 = 8.55;
const RIM1 = 20.6;
const LAMPS = ["a", "b", "c"];
/** The plonge: the dumbwaiter's well and shaft at x 30 (the lift at the well's bottom, 3 below the corridor). */
const LIFT = 30.5;
/** The upper floor (top UP) from x 31 (the grille over the shaft at x 30); the tray in its notch at x 41. */
const UP = 8;
const TRAY = 41.5;
/** The door (x 54) on the far floor. */
const DOOR = 54.5;

/** The chain front to back: Ruben leads. */
function front(n: number): Role[] {
  return ["R", ...friends(n).reverse()];
}

// --- Beat 1: les lampes ----------------------------------------------------------------------

/**
 * The hops across the lamps, in rounds of hops made together: the chain keeps neighbours at most
 * one place apart (start floor, lamp a, b, c, far floor) before, during and after each round, two
 * on a lamp at most (counting who leaves it in the same round), one arrival per place and round;
 * the front goes first.
 */
function lampRounds(order: Role[]): Array<Array<{ who: number; to: number }>> {
  const n = order.length;
  // Chain neighbours (F0-F1-...-R), whatever the order front to back.
  const link = (r: Role) => (r === "R" ? n - 1 : Number(r.slice(1)));
  const near = order.map((r) => order.map((q, k) => (Math.abs(link(q) - link(r)) === 1 ? k : -1)).filter((k) => k >= 0));
  const pos = Array<number>(n).fill(0);
  const cap = (p: number) => (p === 0 || p === 4 ? 99 : 2);
  const rounds: Array<Array<{ who: number; to: number }>> = [];
  while (pos.some((p) => p < 4)) {
    const start = pos.slice();
    const round: Array<{ who: number; to: number }> = [];
    for (let j = 0; j < n; j++) {
      const to = start[j]! + 1;
      if (to > 4 || round.some((m) => m.to === to)) continue;
      if (pos.filter((p, k) => p === to || start[k] === to).length >= cap(to)) continue;
      const ok = near[j]!.every((k) => [start[k]!, pos[k]!].every((q) => Math.abs(to - q) <= 1 && Math.abs(start[j]! - q) <= 1));
      if (!ok) continue;
      pos[j] = to;
      round.push({ who: j, to });
    }
    if (round.length === 0) throw new Error("lamp schedule stuck");
    rounds.push(round);
  }
  return rounds;
}

function lampes(n: number, order: Role[] = front(n)): Phase[] {
  const phases: Phase[] = [];
  const line: Phase["do"] = {};
  order.forEach((r, k) => (line[r] = walk(RIM0 - 0.9 * k, { tol: 0.15 })));
  phases.push({ name: `1. the team lines up at the lip, ${order[0]} first`, do: line, until: cond.all(...order.map((r, k) => cond.near(r, RIM0 - 0.9 * k, 0.3))), timeout: 15 });
  const pos = Array<number>(n).fill(0);
  /** Which slot of its lamp each body holds (offset from the lamp's centre). */
  const slot = Array<number>(n).fill(0);
  for (const round of lampRounds(order)) {
    const movers = new Set(round.map((m) => m.who));
    const before = pos.slice();
    // One left alone on a lamp (and staying) moves up to its front (right) slot.
    for (let p = 1; p <= 3; p++) {
      const here = before.map((q, k) => (q === p ? k : -1)).filter((k) => k >= 0);
      if (here.length === 1 && !movers.has(here[0]!)) slot[here[0]!] = 0.45;
    }
    const doIt: Phase["do"] = {};
    const spots: Array<[Role, Spot]> = [];
    for (const { who, to } of round) {
      pos[who] = to;
      // Onto a lamp somebody is on: its back (left) slot; onto an empty one: its front slot.
      slot[who] = before.some((q) => q === to) ? -0.45 : 0.45;
      const spot: Spot = to === 4 ? { x: RIM1 + 0.2 } : { lamp: LAMPS[to - 1]!, off: slot[who]! };
      spots.push([order[who]!, spot]);
      doIt[order[who]!] = hop(spot);
    }
    for (let k = 0; k < n; k++) if (!movers.has(k) && pos[k]! >= 1 && pos[k]! <= 3) doIt[order[k]!] = hop({ lamp: LAMPS[pos[k]! - 1]!, off: slot[k]! });
    // The ones left on the start floor close up to the lip; the ones across walk on.
    const back = order.map((_, k) => k).filter((k) => pos[k] === 0);
    back.forEach((q, k) => (doIt[order[q]!] = walk(RIM0 - 0.9 * k, { tol: 0.15 })));
    const across = order.map((_, k) => k).filter((k) => before[k] === 4);
    across.forEach((q, k) => (doIt[order[q]!] = walk(RIM1 + 0.2 + 0.9 * (across.length - k), never)));
    const what = spots.map(([r, sp]) => `${r} to ${"x" in sp ? "the far floor" : `lamp ${sp.lamp}`}`).join(", ");
    phases.push({ name: `1. hop together: ${what}`, do: doIt, until: (w) => spots.every(([r, sp]) => onSpot(w, roleIndex(r, n), sp)), timeout: 8 });
  }
  return phases;
}

// --- Beat 2: la plonge ---------------------------------------------------------------------

/**
 * Hauled up the plonge: stand still in the corridor (the rope drags the body over the well and up
 * the shaft, through the grille), steer towards x in the air, and walk there once up.
 */
function hauled(x: number): Goal {
  const w0 = walk(x, { ...never, tol: 0.15 });
  return {
    label: `hauled up, then to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.grounded && b.y + b.height > UP + 0.5) return 0;
      if (!b.grounded) return Math.abs(x - b.cx) > 0.2 ? (x > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
      return w0.step(c);
    },
    done: (c) => w0.done!(c),
  };
}

/** Hold a goal until the lift leaves the bottom of its well, then stand still (the rope takes the body). */
function untilLift(g: Goal): Goal {
  return {
    label: `${g.label} until the lift leaves`,
    step: (c) => (moverOf(c.w, "h").p > 0 ? 0 : g.step(c)),
    done: g.done,
  };
}

/** Ruben down the well onto the lift, up the shaft with it (flush with the upper floor at the top: the key), then on towards the tray. */
function rubenUp(): Goal {
  const top = (w: CoopWorld) => moverOf(w, "h").p >= 1;
  return seq(walk(LIFT, { ...never, tol: 0.1 }), when(top, walk(TRAY - 1.2, { ...never, tol: 0.15 })));
}

function plonge(n: number, order: Role[] = front(n)): Phase[] {
  const phases: Phase[] = [];
  const queue: Phase["do"] = {};
  order.forEach((r, k) => (queue[r] = walk(LIFT - 1 - 0.9 * k, { ...never, tol: 0.15 })));
  phases.push({ name: `2. into the plonge, ${order[0]} first`, do: queue, until: cond.all(...order.map((r, k) => cond.near(r, LIFT - 1 - 0.9 * k, 0.3))), timeout: 15 });
  // Ruben (the front) down the well onto the lift: it carries him up the shaft to the upper floor (the
  // next one holds the rope); then each friend is hauled up the shaft by the ones up.
  for (let k = 0; k < n; k++) {
    const r = order[k]!;
    const doIt: Phase["do"] = { [r]: k === 0 ? rubenUp() : hauled(TRAY - 1.2 - 0.9 * k) };
    for (let q = 0; q < k; q++) doIt[order[q]!] = walk(TRAY - 1.2 - 0.9 * q, { ...never, tol: 0.15 });
    // Ruben's neighbour lets the rope take him once the lift leaves: the lift waits at the rope's
    // stop for him (it never drags a rider past it), so holding his place would only slow it.
    for (let q = k + 1; q < n; q++) {
      const g = walk(LIFT - 1 - 0.9 * (q - k - 1), { ...never, tol: 0.15 });
      doIt[order[q]!] = k === 0 && q === 1 ? untilLift(g) : g;
    }
    const what = k === 0 ? `${r} down the well onto the lift, up the shaft to the upper floor (the key)` : `${r} hauled up the shaft`;
    phases.push({ name: `2. ${what}`, do: doIt, until: cond.standsAbove(r, UP), timeout: 12 });
  }
  const line: Phase["do"] = {};
  order.forEach((r, k) => (line[r] = walk(TRAY - 1.2 - 0.9 * k, { ...never, tol: 0.15 })));
  phases.push({ name: "2. everyone up, in a line before the tray", do: line, until: cond.all(...order.map((r, k) => cond.near(r, TRAY - 1.2 - 0.9 * k, 0.3))), timeout: 12 });
  return phases;
}

// --- Beat 3: le plateau ----------------------------------------------------------------------

function plateau(n: number): Phase[] {
  const order = front(n);
  const tray = (w: CoopWorld) => w.props.movers.find((m) => m.def.need !== undefined)!;
  const phases: Phase[] = [
    { name: "3. Ruben steps down onto the tray", do: { R: walk(TRAY, { drop: true, jump: "never", tol: 0.1 }) }, until: (w) => cond.near("R", TRAY, 0.2)(w) && body(w, "R").y + body(w, "R").height > UP + 0.9, timeout: 6 },
  ];
  for (let k = 1; k < n; k++) phases.push({ name: `3. ${order[k]} climbs onto ${order[k - 1]}`, do: { [order[k]!]: mount(order[k - 1]!) }, timeout: 8 });
  phases.push({ name: "3. « Tout le monde dessus, il part ! »", do: {}, until: (w) => tray(w).p >= 1, timeout: 8 });
  // Off at the far side, top first: the friends walk on past the door, Ruben (with the key) stops at
  // it. The ones above the rim walk off the stack (at 4-5 players the hood hangs over the far notch:
  // no jump); the one on Ruben's head hops up onto the rim (0.1 higher), Ruben steps up from the notch.
  const off = (k: number) => (k === 0 ? DOOR : DOOR + 1 + 0.9 * (k - 1));
  for (let k = n - 1; k >= 0; k--) {
    const r = order[k]!;
    const opts = k <= 1 ? { tol: 0.2 } : { tol: 0.2, drop: true, jump: "never" as const };
    phases.push({ name: `3. ${r} gets off`, do: { [r]: walk(off(k), opts) }, until: cond.near(r, off(k), 0.3), timeout: 6 });
  }
  phases.push({ name: "3. everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 25 });
  return phases;
}

export const solution: CoopSolution = (n) => [...lampes(n), ...plonge(n), ...plateau(n)];

// --- Shortcuts that must fail --------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phase named
// "ATTEMPT", which must fail: time out, or kill), then what would finish the level had it worked.

const trayOf = (w: CoopWorld) => w.props.movers.find((m) => m.def.need !== undefined && m.def.dx !== undefined)!;
const liftOf = (w: CoopWorld) => moverOf(w, "h");
/** Everything up to the team in a line before the tray. */
const upToTray = (n: number): Phase[] => [...lampes(n), ...plonge(n)];
/** Beat 3 from the ride on (the solution's phases after the stack is built). */
const afterStack = (n: number): Phase[] => plateau(n).slice(n);
/** Beat 2 up to Ruben on the grille, his neighbour hanging in the shaft under him. */
const upToRubenUp = (n: number): Phase[] => [...lampes(n), ...plonge(n).slice(0, 2)];
/** Beat 2 after Ruben is up: the friends hauled, then the line before the tray. */
const afterRubenUp = (n: number): Phase[] => plonge(n).slice(2);

/** Everyone walks back (front first at x, the others behind it; `gap` between the first two). */
function backOff(n: number, x: number, name: string, gap = 0.9): Phase {
  const order = front(n);
  const spots = order.map((_, k) => (k === 0 ? x : x - gap - 0.9 * (k - 1)));
  const d: Phase["do"] = {};
  order.forEach((r, k) => (d[r] = walk(spots[k]!, { ...never, tol: 0.15 })));
  return { name, do: d, until: cond.all(...order.map((r, k) => cond.near(r, spots[k]!, 0.3))), timeout: 10 };
}

/** Pump a swing: push the way the body already moves. */
function pump(): Goal {
  return {
    label: "pump the swing",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.grounded) return BIT_RIGHT;
      return b.vx >= 0 ? BIT_RIGHT : BIT_LEFT;
    },
  };
}

/** Stay at x and jump (a full jump) every 0.6 s: stamping on the lift, or jumping for the shaft's top. */
function stamp(x: number): Goal {
  return {
    label: `stamp at ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      const t = c.t % 72;
      let bits = Math.abs(x - b.cx) > 0.1 ? (x > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
      if (t === 0 && b.grounded) bits |= BIT_JUMP | BIT_JUMP_PRESS;
      else if (t < 30) bits |= BIT_JUMP;
      return bits;
    },
  };
}

/** Walk right to x0 and stop there (unless already past it), then a full jump towards x from a standstill. */
function jumpFrom(x0: number, x: number): Goal {
  const w0 = walk(x0, { ...never, tol: 0.1 });
  const j = when(() => true, jumpTo(x));
  let armed = false;
  return {
    label: `jump to ${x} from ${x0}`,
    step(c) {
      if (!armed && c.w.bodies[c.i]!.cx < x0 - 0.1 && !w0.done!(c)) return w0.step(c);
      armed = true;
      return j.step(c);
    },
    done: (c) => armed && j.done!(c),
  };
}

/** The stack on the tray without F0 (Ruben alone at 2 players): one short of the team's weight. */
function stackButF0(n: number): Phase[] {
  const order = front(n).filter((r) => r !== "F0");
  const phases: Phase[] = [plateau(n)[0]!];
  for (let k = 1; k < order.length; k++) phases.push({ name: `${order[k]} climbs onto ${order[k - 1]}`, do: { [order[k]!]: mount(order[k - 1]!) }, timeout: 8 });
  return phases;
}

export const shortcuts: Record<string, CoopSolution> = {
  /** Beat 1 without the lamps: the others hold the rope at the lip, the front one swings across the pit. */
  "a rope swing over the lamp pit": (n) => {
    const order = front(n);
    const line: Phase["do"] = {};
    order.forEach((r, k) => (line[r] = walk(RIM0 - 1 - 0.9 * k, { tol: 0.15 })));
    return [
      { name: "the team lines up behind the lip", do: line, until: cond.all(...order.map((r, k) => cond.near(r, RIM0 - 1 - 0.9 * k, 0.3))), timeout: 15 },
      { name: `${order[0]} walks off the lip`, do: { [order[0]!]: walk(10.5, { drop: true, jump: "never" }) }, until: (w) => body(w, order[0]!).y + body(w, order[0]!).height > 14.5, timeout: 4 },
      { name: `ATTEMPT: ${order[0]} pumps the swing up onto the far floor`, do: { [order[0]!]: pump() }, until: (w) => cond.standsAbove(order[0]!, 14)(w) && body(w, order[0]!).cx > 20, timeout: 15 },
      ...plonge(n),
      ...plateau(n),
    ];
  },

  /**
   * Beat 1 without the lamps: the whole team down the stairs onto the pit floor, the highest tower
   * there (Ruben at the base; at 5 players the top mounted from the lowest step), walked to the far
   * wall, and the top jumps for the far floor 7 above.
   */
  "a tower in the lamp pit": (n) => {
    const order = front(n);
    const base = 15.5;
    const down: Phase["do"] = {};
    // Ruben on the floor by the lowest step, the friends waiting on the stairs behind him.
    const waits = [base, 14.5, 13.6, 12.5, 11.6];
    order.forEach((r, k) => (down[r] = walk(waits[k]!, { drop: true, jump: "never", tol: 0.15 })));
    const phases: Phase[] = [
      lampes(n)[0]!,
      { name: "the team walks down the stairs into the lamp pit", do: down, until: cond.all(...order.map((r, k) => cond.near(r, waits[k]!, 0.3))), timeout: 15 },
    ];
    for (let k = 1; k < n; k++) phases.push({ name: `${order[k]} climbs onto ${order[k - 1]}`, do: { [order[k]!]: mount(order[k - 1]!, { side: -1 }) }, until: cond.on(order[k]!, order[k - 1]!), timeout: 8 });
    const top = order[n - 1]!;
    phases.push({ name: "Ruben carries the tower to the far wall", do: { R: walk(19.4, { ...never, tol: 0.1 }) }, until: cond.near("R", 19.4, 0.15), timeout: 8 });
    phases.push({ name: `ATTEMPT: ${top} jumps from the top of the tower for the far floor`, do: { [top]: jumpTo(21.5) }, until: (w) => cond.standsAbove(top, 14)(w) && body(w, top).cx > 20, timeout: 6 });
    return [...phases, ...plonge(n), ...plateau(n)];
  },

  /** Beat 2 without Ruben: his neighbour jumps over him before the plonge and goes down the well himself. */
  "a friend first down the well": (n) => {
    const order = front(n);
    const nb = order[1]!;
    return [
      ...lampes(n),
      plonge(n)[0]!,
      backOff(n, 26.6, "the team backs off into the 2-high part of the plonge, Ruben in front"),
      { name: `${nb} jumps over Ruben`, do: { [nb]: walk(28.4, { tol: 0.2 }) }, until: (w) => body(w, nb).cx > body(w, "R").cx + 0.5 && body(w, nb).grounded, timeout: 6 },
      { name: `ATTEMPT: ${nb} down the well onto the lift, stamping and jumping for the shaft's top`, do: { [nb]: stamp(LIFT), R: walk(28.6, { ...never, tol: 0.15 }) }, until: (w) => liftOf(w).p > 0.05 || cond.standsAbove(nb, UP)(w), timeout: 8 },
      ...afterRubenUp(n),
    ];
  },

  /** Beat 2 without the haul: Ruben carries his neighbour on his head to the well, to ride up together. */
  "Ruben carries a friend down the well": (n) => {
    const order = front(n);
    const nb = order[1]!;
    return [
      ...lampes(n),
      plonge(n)[0]!,
      backOff(n, 27.6, "the team backs off into the 2-high part of the plonge, Ruben in front", 1.8),
      { name: `${nb} climbs onto Ruben`, do: { [nb]: mount("R") }, until: cond.on(nb, "R"), timeout: 8 },
      { name: `ATTEMPT: Ruben walks to the well with ${nb} on his head and rides up`, do: { R: walk(LIFT, { ...never, tol: 0.1 }) }, until: cond.standsAbove(nb, UP), timeout: 6 },
      ...afterRubenUp(n),
    ];
  },

  /**
   * Beat 2 without the haul: Ruben's neighbour presses on right behind him down the well (onto his
   * head, as the skeptic's "follow"), and keeps jumping off it for the shaft's top while Ruben waits
   * on the lift to go up.
   */
  "a friend follows Ruben down the well": (n) => {
    const order = front(n);
    const nb = order[1]!;
    return [
      ...lampes(n),
      plonge(n)[0]!,
      { name: `ATTEMPT: Ruben down the well onto the lift, ${nb} right behind him, jumping off his head`, do: { R: rubenUp(), [nb]: stamp(LIFT) }, until: cond.standsAbove(nb, UP), timeout: 8 },
      ...afterRubenUp(n),
    ];
  },

  /**
   * Beat 2 without the haul: Ruben up and waiting on the grille over the shaft, two friends in the
   * well together: one stamping on the lift, the next pushing in behind him (onto his head, or into
   * him).
   */
  "two friends in the well": (n) => {
    const order = front(n);
    const nb = order[1]!;
    const d: Phase["do"] = { R: walk(LIFT, { ...never, tol: 0.1 }), [nb]: stamp(LIFT) };
    if (n > 2) d[order[2]!] = hold(1);
    const name = `ATTEMPT: ${nb} on the lift${n > 2 ? `, ${order[2]} pushing in behind him` : " stamping"}: it carries them up`;
    const up = (w: CoopWorld) => cond.standsAbove(nb, UP)(w) || (n > 2 && cond.standsAbove(order[2]!, UP)(w));
    const down: Phase = { name: "the lift goes back down", do: { R: walk(LIFT, { ...never, tol: 0.1 }) }, until: (w) => liftOf(w).p === 0, timeout: 4 };
    return [...upToRubenUp(n), down, { name, do: d, until: (w) => liftOf(w).p > 0.05 || up(w), timeout: 6 }, ...afterRubenUp(n)];
  },

  /**
   * Beat 2 without Ruben's ride: the friends get ahead of Ruben (over him in the 2-high part), go down
   * the well one after the other, each one jumping as the next drops in under him, Ruben last (the
   * tallest tower there can be: the whole team), and the top jumps for the shaft's top.
   */
  "a tower in the well": (n) => {
    const order = front(n);
    const fr = order.slice(1);
    const phases: Phase[] = [...lampes(n), plonge(n)[0]!, backOff(n, 25.95, "the team backs off into the corridor, Ruben in front (his friends hop over him clear of the lintel's spikes, x 24)")];
    // Each friend in turn (the nearest first) jumps over Ruben to a spot ahead of him.
    fr.forEach((r, j) => phases.push({ name: `${r} gets ahead of Ruben`, do: { [r]: walk(29.5 - 0.9 * j, { tol: 0.2 }) }, until: cond.near(r, 29.5 - 0.9 * j, 0.3), timeout: 8 }));
    const members = [...fr, "R" as Role];
    const k = members.length;
    const jumpAt = Array<number>(k).fill(-1);
    let tries = 0;
    const built = (w: CoopWorld) => members.every((r, j) => j === k - 1 || standsOnRole(w, r, members[j + 1]!));
    const cascade = (j: number): Goal => ({
      label: `tower in the well, ${j + 1} from the top`,
      step(c) {
        if (j === 0 && jumpAt[k - 2]! >= 0 && c.t - jumpAt[k - 2]! > 150 && !built(c.w) && tries < 3) {
          tries++;
          jumpAt.fill(-1);
        }
        if (j > 0 && jumpAt[j - 1]! < 0) return 0;
        const b = c.w.bodies[c.i]!;
        const dx = LIFT - b.cx;
        let bits = Math.abs(dx) > 0.08 ? (dx > 0 ? BIT_RIGHT : BIT_LEFT) : 0;
        const ready = j === 0 || c.t - jumpAt[j - 1]! >= 18;
        if (j < k - 1 && jumpAt[j]! < 0 && ready && b.grounded && b.cx > 30.2 && !built(c.w)) {
          jumpAt[j] = c.t;
          bits |= BIT_JUMP | BIT_JUMP_PRESS;
        } else if (jumpAt[j]! >= 0 && c.t - jumpAt[j]! < 30) bits |= BIT_JUMP;
        return bits;
      },
    });
    const build: Phase["do"] = {};
    members.forEach((r, j) => (build[r] = cascade(j)));
    // Done once built, or after 6 s of tries with everybody standing in the well (the tallest it got).
    let ticks = 0;
    const settled = (w: CoopWorld) => ++ticks > Math.round(6 / COOP_DT) && members.every((r) => body(w, r).grounded && body(w, r).cx > 30);
    phases.push({ name: `the team builds a tower in the well, ${members.join(" on ")}`, do: build, until: (w) => built(w) || settled(w), timeout: 12 });
    // The top (whoever is highest in the well) jumps for the grille, again and again.
    const climb: Goal = {
      label: "the top jumps for the grille",
      step(c) {
        const b = c.w.bodies[c.i]!;
        const inWell = c.w.bodies.filter((q) => q.cx > 30 && q.cx < 31);
        const top = inWell.every((q) => q.y >= b.y);
        if (!top) return Math.abs(LIFT - b.cx) > 0.08 ? (LIFT > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
        const t = c.t % 96;
        let bits = b.y + b.height < 13 ? BIT_RIGHT : 0;
        if (t === 0 && b.grounded) bits |= BIT_JUMP | BIT_JUMP_PRESS;
        else if (t < 30) bits |= BIT_JUMP;
        return bits;
      },
    };
    const up = (w: CoopWorld) => fr.some((r) => cond.standsAbove(r, UP)(w) && body(w, r).cx > 30) || liftOf(w).p > 0.05;
    const tryIt: Phase["do"] = {};
    members.forEach((r) => (tryIt[r] = climb));
    phases.push({ name: "ATTEMPT: the top of the tower jumps for the shaft's top (or the lift goes)", do: tryIt, until: up, timeout: 10 });
    return [...phases, ...afterRubenUp(n)];
  },

  /** Beat 3 without the tray: a running jump over the fryer. */
  "a jump over the fryer": (n) => [
    ...upToTray(n),
    backOff(n, TRAY - 4, "the team backs off for Ruben's run-up"),
    { name: "ATTEMPT: Ruben runs and jumps over the fryer", do: { R: walk(55) }, until: (w) => cond.standsAbove("R", UP)(w) && body(w, "R").cx > 51.5, timeout: 6 },
    ...afterStack(n),
  ],

  /** Beat 3 without the tray: a friend on Ruben's head at the lip jumps for the far side. */
  "a tower at the fryer's lip": (n) => {
    const top = front(n)[1]!;
    return [
      ...upToTray(n),
      { name: `${top} climbs onto Ruben at the lip`, do: { [top]: mount("R") }, until: cond.on(top, "R"), timeout: 8 },
      { name: `ATTEMPT: ${top} jumps from Ruben's head over the fryer`, do: { [top]: jumpTo(55) }, until: (w) => cond.standsAbove(top, UP)(w) && body(w, top).cx > 51.5, timeout: 6 },
      ...afterStack(n),
    ];
  },

  /** Beat 3 one short: everyone on the tray but F0 (the tray needs the whole team's weight). */
  "the tray without F0": (n) => [
    ...upToTray(n),
    ...stackButF0(n),
    { name: "ATTEMPT: the tray leaves with F0 still on the floor", do: {}, until: (w) => trayOf(w).p > 0.2, timeout: 6 },
    ...afterStack(n),
  ],

  /** The trap (2026-12-01), la hotte: the top of the stack leaps for the far rim during the ride, into the spikes under the hood. */
  "a jump off the moving tray": (n) => {
    const top = front(n)[n - 1]!;
    return [
      ...upToTray(n),
      ...plateau(n).slice(0, n),
      { name: `ATTEMPT: once under the hood, ${top} jumps from the top of the stack for the far rim`, do: { [top]: when((w) => trayOf(w).p > 0.25, jumpTo(55)) }, until: (w) => cond.standsAbove(top, UP)(w) && body(w, top).cx > 51.5, timeout: 8 },
      ...afterStack(n).slice(1),
    ];
  },

  /**
   * The trap (2026-12-01), the plonge's lintel: Ruben, first across the lamps, stops at the corridor's
   * mouth and jumps into it from there, into the spikes over its mouth. (A jump taken 2 cells or more
   * before the mouth only bonks the lintel's face and drops in under it; a running jump from the mouth
   * gets under the lintel before it rises that high.)
   */
  "a jump into the plonge": (n) => [
    ...lampes(n),
    { name: "ATTEMPT: Ruben jumps into the plonge from its mouth", do: { R: jumpFrom(23.5, 28.6) }, until: (w) => cond.standsAbove("R", 14)(w) && body(w, "R").cx > 26, timeout: 5 },
    ...plonge(n),
    ...plateau(n),
  ],

  /** Beat 3 with F0 hanging from the stack instead of standing on it (his weight would count). */
  "hanging from the tray": (n) => [
    ...upToTray(n),
    ...stackButF0(n),
    { name: "ATTEMPT: F0 jumps past the stack to hang from it, his weight sets the tray off", do: { F0: jumpTo(44.5) }, until: (w) => trayOf(w).p >= 1, timeout: 10 },
    ...afterStack(n),
  ],
};

// --- Recoveries: a mistake, and the way back (they must finish) ----------------------------

/** Everyone walks back towards the wall until all stand on the start floor (the first ones up haul the others up the stairs). */
function backToStart(n: number, name: string): Phase {
  const d: Phase["do"] = {};
  front(n).forEach((r, k) => (d[r] = walk(1.5 + 0.9 * (n - 1 - k), { tol: 0.15 })));
  return { name, do: d, until: (w) => w.bodies.every((b) => b.grounded && b.y + b.height <= 14.01 && b.cx < 8.9), timeout: 25 };
}

export const recoveries: Record<string, CoopSolution> = {
  /** Beat 1: Ruben misses lamp a (he walks off the lip): he lands on the stairs and climbs back; then the level as usual. */
  "Ruben misses lamp a, back up the stairs": (n) => [
    lampes(n)[0]!,
    { name: "Ruben walks off the lip and falls short of lamp a", do: { R: walk(10.2, { drop: true, jump: "never" }) }, until: (w) => body(w, "R").y + body(w, "R").height > 14.5 && body(w, "R").grounded, timeout: 4 },
    backToStart(n, "Ruben climbs back onto the start floor"),
    ...solution(n),
  ],
  /**
   * Beat 1: Ruben's neighbour misses lamp a while Ruben stands on it. Ruben holds him (or the
   * stairs catch him), hops back onto the start floor and everyone lines up again.
   */
  "a friend misses lamp a under Ruben, back up the stairs": (n) => {
    const order = front(n);
    const nb = order[1]!;
    return [
      ...lampes(n).slice(0, 2),
      { name: `${nb} walks off the lip and misses lamp a`, do: { [nb]: walk(10.2, { drop: true, jump: "never" }) }, until: (w) => body(w, nb).y + body(w, nb).height > 14.5, timeout: 4 },
      { name: "Ruben, on lamp a, hops back onto the start floor", do: { R: hop({ x: RIM0 }, 3.3) }, until: (w) => onSpot(w, roleIndex("R", n), { x: RIM0 }), timeout: 10 },
      backToStart(n, `${nb} climbs back, everyone lines up again`),
      ...solution(n),
    ];
  },
  /**
   * Beat 1: in the middle of the lamps the whole team falls into the pit (a miss that drags the
   * others down: the lamps are not non-slip). Nobody dies: they walk back up the stairs and start
   * the lamps again.
   */
  "the whole team falls into the lamp pit, back up the stairs": (n) => {
    const order = front(n);
    const fall: Phase["do"] = {};
    order.forEach((r, k) => (fall[r] = walk(18.5 - 0.9 * k, { drop: true, jump: "never", tol: 0.2 })));
    return [
      ...lampes(n).slice(0, 4),
      { name: "everyone walks off into the lamp pit", do: fall, until: (w) => w.bodies.every((b) => b.grounded && b.y + b.height >= 18.99), timeout: 10 },
      backToStart(n, "back up the stairs onto the start floor"),
      ...solution(n),
    ];
  },
};
