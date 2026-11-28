/**
 * Bot solution of "Soutenance 1/3 · La montée" (coop10a.ts), and the ways round it that must fail.
 *
 * Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). The team walks
 * left, F0 in front and Ruben last, the way it spawns. At the muret and at the stairwell's gap the
 * tower is F0 on the one behind him (F1, or Ruben at 2 players): F0 jumps up and walks on, hauling
 * F1, who hauls F2, and so on to Ruben (a train), so the team stays in rope order, the order the
 * footbridge needs. The footbridge one at a time, Ruben last (it breaks, he is hauled out of the
 * dip); everyone onto the lift in the same order, F0 at its left end under the jury's room; up; the
 * last train into the room, Ruben last. Map, beats and numbers: docs/coop-levels/coop10a.md.
 */
import { cond, enter, friends, jumpTo, mount, roleIndex, walk, type CoopSolution, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import type { CoopWorld } from "../world";

// --- Helpers ---------------------------------------------------------------------------------

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const feetOf = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;
const never = { jump: "never" as const };

/** Holds once `seconds` have passed since `c` first held (and still holds). */
function after(seconds: number, c: (w: CoopWorld) => boolean): (w: CoopWorld) => boolean {
  let since = -1;
  return (w) => {
    if (!c(w)) {
      since = -1;
      return false;
    }
    if (since < 0) since = w.tick;
    return (w.tick - since) * COOP_DT >= seconds;
  };
}

/** The base of the train's tower: the one right behind F0 (F1, or Ruben at 2 players). */
function baseOf(n: number): Role {
  return n === 2 ? "R" : "F1";
}

/** The chain in walking order: F0 in front, Ruben last. */
function ropeOrder(n: number): Role[] {
  return [...friends(n), "R"];
}

const platformAt = (p: number) => (w: CoopWorld) => w.props.movers.some((m) => m.thing.char === "P" && Math.abs(m.p - p) < 1e-6);
const bridgeBroken = (w: CoopWorld) => w.props.fragiles.some((f) => f.broken);
const bridgeWhole = (w: CoopWorld) => w.props.fragiles.every((f) => !f.broken);

// --- Places (x of body centres, cells; feet heights are floor tops, y down) -------------------

/** Beat 1: the hall (floor top 25, x 45-56), the muret's face at x 45 (top 22, x 34-44). */
const MURET_FOOT = 58.45;
const MURET_TOP = 22;
const MURET_LAND = 55.6;
const MIDDLE_END = 47.6;
/** Beat 2: the rim (x 34), the gap x 32-33 (floor 25), the flight x 20-31 (top 19). */
const RIM = 47.45;
const FLIGHT_TOP = 19;
const FLIGHT_LAND = 43.3;
const TOP_END = 33.5;
/** Beat 3: the corridor (x 6-19, floor 19), the footbridge x 16-18 over the dip (floor 22). */
const NEAR = 32.5;
const FAR = 28.5;
const BRIDGE_X0 = 29;
const BRIDGE_X1 = 32;
const DIP_FLOOR = 22;
/** Beat 4: the lift x 14-18 (top 19, up to 9), the shaft's left wall (under the jury's room) at x 14. */
const LIFT_LEFT = 14.45;
/** Beat 5: the jury's room (top 6, x 1-13), the door at x 1. */
const JURY_TOP = 6;
const JURY_LAND = 12.4;
const JURY_END = 3.5;

/** Whether the role stands clear of the footbridge on its near side (its box right of x 32). */
const offNear = (r: Role) => (w: CoopWorld) => body(w, r).x >= BRIDGE_X1 + 0.002 && body(w, r).grounded;
/** ... on its far side (its box left of x 29). */
const offFar = (r: Role) => (w: CoopWorld) => body(w, r).x + body(w, r).width <= BRIDGE_X0 - 0.002 && body(w, r).grounded;

// --- Beats ----------------------------------------------------------------------------------

/** Everyone walks on towards x (bunching up), hauling whoever is still below; ends once all are up and still. */
function haul(name: string, top: number, x: number, timeout = 40): Phase {
  return {
    name,
    do: { "*": () => walk(x, { jump: "never", tol: 0.3 }) },
    until: after(0.4, cond.allAbove(top)),
    timeout,
  };
}

/** F0 climbs onto the base's head (the one behind him). */
function climbOnBase(n: number, label: string): Phase {
  const base = baseOf(n);
  return { name: `${label} F0 climbs onto ${base}'s head`, do: { F0: mount(base, { side: -1 }) }, until: after(0.15, cond.on("F0", base)), timeout: 8 };
}

/** Beat 1, le hall: the line against the muret, F0 in front; F0 on the base, up, and the train. */
function hall(n: number): Phase[] {
  const order = ropeOrder(n);
  return [
    {
      name: "1. the hall: the line against the muret, F0 in front",
      do: Object.fromEntries(order.map((r, k) => [r, walk(MURET_FOOT + 1.0 * k, { ...never, tol: 0.15 })])),
      until: cond.all(cond.near("F0", MURET_FOOT, 0.2), cond.near(baseOf(n), MURET_FOOT + 1, 0.25)),
      timeout: 10,
    },
    climbOnBase(n, "1. « Courte échelle ! »"),
    { name: "1. F0 jumps on top", do: { F0: jumpTo(MURET_LAND, { rise: 0.15 }) }, until: cond.standsAbove("F0", MURET_TOP), timeout: 5 },
    haul("1. « Tire ! » the train: each one up hauls the next", MURET_TOP, MIDDLE_END),
  ];
}

/** Beat 2 up to the jump: F0 on the base's head, carried to the rim. */
function stairwellPile(n: number): Phase[] {
  const base = baseOf(n);
  return [
    climbOnBase(n, "2."),
    { name: `2. ${base} carries F0 to the rim`, do: { [base]: walk(RIM, { ...never, tol: 0.15 }) }, until: after(0.3, cond.all(cond.on("F0", base), cond.near(base, RIM, 0.2))), timeout: 8 },
  ];
}

/**
 * Beat 2, la cage d'escalier: F0 jumps across from the base's head and walks on along the flight;
 * the base drops into the gap and is hauled up the 6-high face, and hauls the next, ... Ruben last.
 */
function stairwell(n: number): Phase[] {
  return [
    ...stairwellPile(n),
    { name: "2. F0 jumps across the gap", do: { F0: jumpTo(FLIGHT_LAND, { rise: 0.1 }) }, until: cond.standsAbove("F0", FLIGHT_TOP), timeout: 5 },
    haul("2. « Saute, je te remonte ! » the train up the flight", FLIGHT_TOP, TOP_END),
  ];
}

/** Into the corridor in rope order: F0 at the footbridge's near end, the others 0.95 apart behind him, Ruben last. */
function lineUp(n: number): Phase {
  const order = ropeOrder(n);
  return {
    name: "3. into the corridor in rope order, F0 at the near end, Ruben last",
    do: Object.fromEntries(order.map((r, k) => [r, walk(NEAR + 0.95 * k, { ...never, tol: 0.1 })])),
    until: after(0.2, cond.all(...order.map((r, k) => cond.near(r, NEAR + 0.95 * k, 0.2)), offNear(order[0]!))),
    timeout: 12,
  };
}

/** One at a time, in rope order: each friend walks over while the next one waits at the near end; the ones over move on. */
function crossings(n: number): Phase[] {
  const order = ropeOrder(n);
  const phases: Phase[] = [];
  for (let j = 0; j < order.length - 1; j++) {
    const d: Phase["do"] = {};
    const done: Array<(w: CoopWorld) => boolean> = [bridgeWhole];
    order.forEach((q, k) => {
      const x = k <= j ? FAR - 0.95 * (j - k) : NEAR + 0.95 * (k - j - 1);
      d[q] = walk(x, { ...never, tol: 0.1 });
      done.push(cond.near(q, x, 0.2), k <= j ? offFar(q) : offNear(q));
    });
    phases.push({ name: `3. ${order[j]} walks over the footbridge, the next one waits at the near end`, do: d, until: after(0.15, cond.all(...done)), timeout: 8 });
  }
  return phases;
}

/**
 * Beat 3, la passerelle: the crossings, then Ruben, last, steps onto the footbridge: it breaks, he
 * drops into the dip, and the friends walk on towards the lift, his neighbour hauling him out.
 */
function footbridge(n: number): Phase[] {
  const order = ropeOrder(n);
  const over: Phase["do"] = {};
  order.slice(0, -1).forEach((q, k) => (over[q] = walk(FAR - 0.95 * (order.length - 2 - k), { ...never, tol: 0.15 })));
  return [
    lineUp(n),
    ...crossings(n),
    { name: "3. Ruben steps onto the footbridge: it breaks, he drops into the dip", do: { ...over, R: walk(30.5, { ...never, drop: true, tol: 0.3 }) }, until: (w) => bridgeBroken(w) && feetOf(w, "R") > DIP_FLOOR - 0.1 && body(w, "R").grounded, timeout: 6 },
    haul("3. « Tire ! » the friends walk on to the lift, hauling Ruben out of the dip", FLIGHT_TOP, 21, 20),
  ];
}

/** Beat 4, le monte-charge: everyone onto the lift in rope order, F0 at its left end (under the jury's room), Ruben last; up it goes. */
function lift(n: number): Phase[] {
  const order = ropeOrder(n);
  const spot = (k: number) => LIFT_LEFT + 0.95 * k;
  return [
    {
      name: "4. « Tout le monde dedans ! » everyone onto the lift, F0 at its left end",
      do: Object.fromEntries(order.map((r, k) => [r, walk(spot(k), { ...never, tol: 0.12 })])),
      until: platformAt(1),
      timeout: 20,
    },
  ];
}

/** Beat 5, la salle du jury: the last train, from the lift (F0 against the room's wall); the key on the way; the door. */
function jury(n: number): Phase[] {
  return [
    climbOnBase(n, "5."),
    { name: "5. F0 jumps into the jury's room", do: { F0: jumpTo(JURY_LAND, { rise: 0.15 }) }, until: cond.standsAbove("F0", JURY_TOP), timeout: 5 },
    haul("5. « On te hisse, Ruben ! » the train into the jury's room", JURY_TOP, JURY_END, 30),
    { name: "5. everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 30 },
  ];
}

export const solution: CoopSolution = (n) => [...hall(n), ...stairwell(n), ...footbridge(n), ...lift(n), ...jury(n)];
