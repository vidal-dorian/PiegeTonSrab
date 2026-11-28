/**
 * Bot solution of "Le RU" (coop06.ts), the ways round the puzzle that must fail, the mistakes
 * that must not soft-lock it, and another route checked at 2 players.
 *
 * Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Ruben spawns on
 * the right, so he leads: across the lamps (a chain where neighbours are never more than one
 * place apart, two on a lamp at most), up the plonge's spring first (he catches the key on the
 * way, his neighbour holds the rope, then he hauls the others up the hole), and first onto the
 * tray, the base of the stack. Map, beats and numbers: docs/coop-levels/coop06.md.
 */
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import { COOP_DT } from "../coopTuning";
import { cond, enter, friends, hold, jumpTo, mount, roleIndex, seq, walk, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import type { CoopWorld } from "../world";

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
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
/** The plonge: the spring at x 30 under the hole, the dead end at x 31. */
const SPRING = 30.5;
/** The upper floor (top 10) from x 31; the tray in its notch at x 41. */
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
 * Hauled up the plonge: stand still in the corridor (the rope drags the body onto the spring),
 * steer towards x once thrown, and walk there once up on the upper floor.
 */
function hauled(x: number): Goal {
  const w0 = walk(x, { ...never, tol: 0.15 });
  return {
    label: `hauled up, then to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.grounded && b.y + b.height > 10.5) return 0;
      if (!b.grounded) return Math.abs(x - b.cx) > 0.2 ? (x > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
      return w0.step(c);
    },
    done: (c) => w0.done!(c),
  };
}

function plonge(n: number, order: Role[] = front(n)): Phase[] {
  const phases: Phase[] = [];
  const queue: Phase["do"] = {};
  order.forEach((r, k) => (queue[r] = walk(SPRING - 1 - 0.9 * k, { ...never, tol: 0.15 })));
  phases.push({ name: `2. into the plonge, ${order[0]} at the spring`, do: queue, until: cond.all(...order.map((r, k) => cond.near(r, SPRING - 1 - 0.9 * k, 0.3))), timeout: 15 });
  // One by one onto the spring (the next one holds the rope), then on along the upper floor.
  for (let k = 0; k < n; k++) {
    const r = order[k]!;
    const doIt: Phase["do"] = { [r]: k === 0 ? walk(TRAY - 1.2, { ...never, tol: 0.15 }) : hauled(TRAY - 1.2 - 0.9 * k) };
    for (let q = 0; q < k; q++) doIt[order[q]!] = walk(TRAY - 1.2 - 0.9 * q, { ...never, tol: 0.15 });
    for (let q = k + 1; q < n; q++) doIt[order[q]!] = walk(SPRING - 1 - 0.9 * (q - k - 1), { ...never, tol: 0.15 });
    phases.push({ name: `2. ${r} onto the spring and up`, do: doIt, until: cond.standsAbove(r, 10), timeout: 12 });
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
    { name: "3. Ruben steps down onto the tray", do: { R: walk(TRAY, { drop: true, jump: "never", tol: 0.1 }) }, until: (w) => cond.near("R", TRAY, 0.2)(w) && body(w, "R").y + body(w, "R").height > 10.9, timeout: 6 },
  ];
  for (let k = 1; k < n; k++) phases.push({ name: `3. ${order[k]} climbs onto ${order[k - 1]}`, do: { [order[k]!]: mount(order[k - 1]!) }, timeout: 8 });
  phases.push({ name: "3. « Tout le monde dessus, il part ! »", do: {}, until: (w) => tray(w).p >= 1, timeout: 8 });
  // Off at the far side, top first: the friends walk on past the door, Ruben (with the key) stops at it.
  const off = (k: number) => (k === 0 ? DOOR : DOOR + 1 + 0.9 * (k - 1));
  for (let k = n - 1; k >= 0; k--) {
    const r = order[k]!;
    phases.push({ name: `3. ${r} gets off`, do: { [r]: walk(off(k), { tol: 0.2 }) }, until: cond.near(r, off(k), 0.3), timeout: 6 });
  }
  phases.push({ name: "3. everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 25 });
  return phases;
}

export const solution: CoopSolution = (n) => [...lampes(n), ...plonge(n), ...plateau(n)];

// --- Shortcuts that must fail --------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phase named
// "ATTEMPT", which must fail: time out, or kill), then what would finish the level had it worked.

const trayOf = (w: CoopWorld) => w.props.movers.find((m) => m.def.need !== undefined)!;
/** Everything up to the team in a line before the tray. */
const upToTray = (n: number): Phase[] => [...lampes(n), ...plonge(n)];
/** Beat 3 from the ride on (the solution's phases after the stack is built). */
const afterStack = (n: number): Phase[] => plateau(n).slice(n);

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
      { name: `${order[0]} walks off the lip`, do: { [order[0]!]: walk(10.5, { drop: true, jump: "never" }) }, until: (w) => body(w, order[0]!).y > 14.5, timeout: 4 },
      { name: `ATTEMPT: ${order[0]} pumps the swing up onto the far floor`, do: { [order[0]!]: pump() }, until: (w) => cond.standsAbove(order[0]!, 14)(w) && body(w, order[0]!).cx > 20, timeout: 15 },
      ...plonge(n),
      ...plateau(n),
    ];
  },

  /** Beat 2 without the spring: Ruben in his place by the spring, a friend tries to climb onto him (under the lintel) and up the hole. */
  "a tower by the spring": (n) => {
    const top = front(n)[1]!;
    return [
      ...lampes(n),
      plonge(n)[0]!,
      { name: `ATTEMPT: ${top} climbs onto Ruben by the spring and jumps up the hole`, do: { [top]: seq(mount("R"), walk(33, { tol: 0.3 })) }, until: cond.standsAbove(top, 10), timeout: 8 },
      ...plonge(n).slice(2),
      ...plateau(n),
    ];
  },

  /** Beat 2 without the spring: a tower in the corridor's high part, behind the lintel; the top walks for the hole. */
  "a tower behind the lintel": (n) => {
    const top = front(n)[1]!;
    return [
      ...lampes(n),
      plonge(n)[0]!,
      backOff(n, 27.4, "the team backs off: Ruben behind the lintel, his neighbour behind him", 1.8),
      { name: `${top} climbs onto Ruben`, do: { [top]: mount("R") }, until: cond.on(top, "R"), timeout: 8 },
      { name: `ATTEMPT: ${top} walks (and jumps) from Ruben's head for the hole`, do: { [top]: walk(33, { tol: 0.3 }) }, until: cond.standsAbove(top, 10), timeout: 6 },
      ...plonge(n).slice(2),
      ...plateau(n),
    ];
  },

  /** Beat 3 without the tray: a running jump over the fryer. */
  "a jump over the fryer": (n) => [
    ...upToTray(n),
    backOff(n, TRAY - 4, "the team backs off for Ruben's run-up"),
    { name: "ATTEMPT: Ruben runs and jumps over the fryer", do: { R: walk(55) }, until: (w) => cond.standsAbove("R", 10)(w) && body(w, "R").cx > 51.5, timeout: 6 },
    ...afterStack(n),
  ],

  /** Beat 3 without the tray: a friend on Ruben's head at the lip jumps for the far side. */
  "a tower at the fryer's lip": (n) => {
    const top = front(n)[1]!;
    return [
      ...upToTray(n),
      { name: `${top} climbs onto Ruben at the lip`, do: { [top]: mount("R") }, until: cond.on(top, "R"), timeout: 8 },
      { name: `ATTEMPT: ${top} jumps from Ruben's head over the fryer`, do: { [top]: jumpTo(55) }, until: (w) => cond.standsAbove(top, 10)(w) && body(w, top).cx > 51.5, timeout: 6 },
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

  /** Beat 3 with F0 hanging from the stack instead of standing on it (his weight would count). */
  "hanging from the tray": (n) => [
    ...upToTray(n),
    ...stackButF0(n),
    { name: "ATTEMPT: F0 jumps past the stack to hang from it, his weight sets the tray off", do: { F0: jumpTo(44.5) }, until: (w) => trayOf(w).p >= 1, timeout: 10 },
    ...afterStack(n),
  ],
};

// --- Recoveries: a mistake, and the way back (they must finish) ----------------------------

export const recoveries: Record<string, CoopSolution> = {
  /**
   * Beat 1: Ruben misses lamp a (he walks off the lip). His neighbour, on the non-slip lip, holds
   * him over the catch pit; the ones on the floor walk back and haul him up; then the level as usual.
   */
  "Ruben misses lamp a, hauled back up": (n) => {
    const order = front(n);
    const back: Phase["do"] = { R: hold(-1) };
    order.slice(1).forEach((r) => (back[r] = hold(-1)));
    return [
      lampes(n)[0]!,
      { name: "Ruben walks off the lip and falls short of lamp a", do: { R: walk(10.2, { drop: true, jump: "never" }) }, until: (w) => body(w, "R").y > 15.5, timeout: 4 },
      { name: "he hangs from his neighbour on the lip", do: {}, until: (w) => body(w, "R").hanging, timeout: 4 },
      { name: "the others walk back and haul Ruben up", do: back, until: (w) => cond.standsAbove("R", 14)(w) && body(w, "R").grounded, timeout: 15 },
      ...solution(n),
    ];
  },
  /**
   * Beat 1: Ruben's neighbour misses lamp a while Ruben stands on it. Ruben holds him (an anchor on a
   * lamp holds for good), hops back onto the start floor and the ones there haul him up.
   */
  "a friend misses lamp a under Ruben, hauled back up": (n) => {
    const order = front(n);
    const nb = order[1]!;
    const back: Phase["do"] = { R: hold(-1) };
    order.slice(2).forEach((r, k) => (back[r] = walk(2 + 0.9 * (order.length - 3 - k), { ...never, tol: 0.15 })));
    return [
      ...lampes(n).slice(0, 2),
      { name: `${nb} walks off the lip and misses lamp a`, do: { [nb]: walk(10.2, { drop: true, jump: "never" }) }, until: (w) => body(w, nb).y > 15.5, timeout: 4 },
      { name: `Ruben, on lamp a, holds ${nb}; then hops back onto the start floor`, do: { R: hop({ x: RIM0 }, 3.3) }, until: (w) => onSpot(w, roleIndex("R", n), { x: RIM0 }), timeout: 10 },
      { name: `everyone on the floor walks back, ${nb} comes up`, do: back, until: (w) => cond.standsAbove(nb, 14)(w) && body(w, nb).grounded && body(w, nb).cx < 9, timeout: 15 },
      ...solution(n),
    ];
  },
};

// --- Other routes (accepted, checked at 2 players) -------------------------------------------

export const twoPlayerRoutes: Record<string, CoopSolution> = {
  /**
   * Beat 2 the other way round: on the start floor F0 jumps over Ruben and leads; he goes up the
   * plonge first (Ruben holds his rope, the best anchor), then hauls Ruben up (1.2 cells/s); on the
   * upper floor he jumps back over Ruben, who must be first onto the tray. Checked at 2 players
   * (coop06Routes.test.ts): from 3 players the far floor is too small to change the order there.
   */
  "a friend up the plonge first, Ruben hauled": (n) => {
    const order = front(n);
    const nb = order[1]!;
    const swapped: Role[] = [nb, "R", ...order.slice(2)];
    const lineUp = (xs: Role[], x0: number, name: string): Phase => {
      const d: Phase["do"] = {};
      xs.forEach((r, k) => (d[r] = walk(x0 - 0.9 * k, { tol: 0.15 })));
      return { name, do: d, until: cond.all(...xs.map((r, k) => cond.near(r, x0 - 0.9 * k, 0.3))), timeout: 12 };
    };
    return [
      lineUp(order, 6.5, "the team on the start floor, Ruben in front"),
      { name: `${nb} jumps over Ruben`, do: { [nb]: walk(7.8, { tol: 0.2 }) }, until: cond.near(nb, 7.8, 0.3), timeout: 6 },
      ...lampes(n, swapped),
      ...plonge(n, swapped),
      { name: `${nb} jumps back over Ruben`, do: { [nb]: walk(TRAY - 3.2, { tol: 0.2 }), R: walk(TRAY - 1.2, { ...never, tol: 0.15 }) }, until: cond.all(cond.near(nb, TRAY - 3.2, 0.3), cond.near("R", TRAY - 1.2, 0.3)), timeout: 8 },
      lineUp(order, TRAY - 1.2, "everyone in a line before the tray, Ruben in front"),
      ...plateau(n),
    ];
  },
};
