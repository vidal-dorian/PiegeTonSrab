/**
 * Bot solution of "Soutenance 1/3 · La montée" (coop10a.ts), and the ways round it that must fail.
 *
 * Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). The team walks
 * left, F0 in front and Ruben last, the way it spawns. At the muret and at the stairwell's gap the
 * tower is F0 on the one behind him (F1, or Ruben at 2 players): F0 jumps up and walks on, hauling
 * F1, who hauls F2, and so on to Ruben (a train), so the team stays in rope order, the order the
 * footbridge needs. The footbridge one at a time, Ruben last (it breaks, he is hauled out of the
 * dip); over the hatch the friends first (it holds them), then Ruben breaks it and lands on the
 * freight lift under it; the friends drop onto his head one by one, nearest first; up the
 * shaft; off the column into the jury's room, top first, each one hauling the next, Ruben last;
 * F0 steps into the trou de mémoire, his anchor lowers him to the key and the team hauls him up.
 * Map, beats and numbers: docs/coop-levels/coop10a.md.
 */
import { cond, enter, friends, idle, jumpTo, mount, roleIndex, roleOf, seq, standsOn, wait, walk, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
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

const liftAt = (p: number) => (w: CoopWorld) => w.props.movers.some((m) => m.thing.char === "P" && Math.abs(m.p - p) < 1e-6);
const liftMoving = (w: CoopWorld) => w.props.movers.some((m) => m.thing.char === "P" && m.p > 1e-6);
const broken = (char: string) => (w: CoopWorld) => w.props.fragiles.some((f) => f.thing.char === char && f.broken);
const whole = (char: string) => (w: CoopWorld) => w.props.fragiles.every((f) => f.thing.char !== char || !f.broken);

// --- Places (x of body centres, cells; feet heights are floor tops, y down) -------------------

/** Beat 1: the hall (floor top 25, x 58-69), the muret's face at x 58 (top 22, x 47-57). */
const MURET_FOOT = 58.45;
const MURET_TOP = 22;
const MURET_LAND = 55.6;
const MIDDLE_END = 47.6;
/** Beat 2: the rim (x 47), the gap x 45-46 (floor top 23), the flight x 33-44 (top 19). */
const RIM = 47.45;
const FLIGHT_TOP = 19;
const FLIGHT_LAND = 43.3;
const TOP_END = 33.5;
/** Beat 3: the corridor (x 12-32, floor 19, 2 high), the footbridge f x 29-31 over the dip (floor 22). */
const NEAR = 32.5;
const FAR = 28.5;
const BRIDGE_X0 = 29;
const BRIDGE_X1 = 32;
const DIP_FLOOR = 22;
/** Where the haul out of the dip ends: right of the hatch. */
const HAUL_END = 21;
/** Beat 4: the hatch h (x 16-17, in the corridor floor) over the lift's pit (the lift's top at 22), the dead end x 12-15. */
const HATCH = 17;
const HATCH_X0 = 16;
const HATCH_X1 = 18;
const PIT_FLOOR = 22;
/** The friends' places past the hatch: k = 0 right past it, then further left (F0 furthest). */
const deadEnd = (k: number) => HATCH_X0 - 0.5 - 0.95 * k;
/** Beat 5: the jury's room (top 6, x 6-15 over the floor), the door at x 8; the lift's top at 9 once up. */
const JURY_TOP = 6;
/** The room's lip over the shaft (its corner at x 16). */
const JURY_LIP = 16;
/** Where the haul off the column ends: short of the trou de mémoire's curb. */
const JURY_END = 7;
/**
 * Beat 6: the trou de mémoire, a catch pit at x 3-4 (bottomless) behind a curb 1 high at x 5 (its
 * top 5, a grip; its face at x 6); the key at (4, 7), in the pit 1 under the room's floor.
 */
const CURB_FACE = 6;
/** Standing against the curb (centre): F0 before he jumps; his anchor lowering him. */
const AT_CURB = CURB_FACE + 0.45;
/** Where the haul out of the pit ends (short of the shaft, x 16). */
const MEMORY_HAUL = 14;

/** Whether the role stands clear of the footbridge on its near side (its box right of x 32). */
const offNear = (r: Role) => (w: CoopWorld) => body(w, r).x >= BRIDGE_X1 + 0.002 && body(w, r).grounded;
/** ... on its far side (its box left of x 29). */
const offFar = (r: Role) => (w: CoopWorld) => body(w, r).x + body(w, r).width <= BRIDGE_X0 - 0.002 && body(w, r).grounded;
/** Whether the role stands clear of the hatch on its far (left) side. */
const pastHatch = (r: Role) => (w: CoopWorld) => body(w, r).x + body(w, r).width <= HATCH_X0 - 0.002 && body(w, r).grounded;
/** ... on its near (right) side. */
const beforeHatch = (r: Role) => (w: CoopWorld) => body(w, r).x >= HATCH_X1 + 0.002 && body(w, r).grounded;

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
 * the base drops into the gap and is hauled up its 4-high face, and hauls the next, ... Ruben last.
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
    const done: Array<(w: CoopWorld) => boolean> = [whole("f")];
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
 * drops into the dip, and the friends walk on towards the hatch, his neighbour hauling him out.
 */
function footbridge(n: number): Phase[] {
  const order = ropeOrder(n);
  const over: Phase["do"] = {};
  order.slice(0, -1).forEach((q, k) => (over[q] = walk(FAR - 0.95 * (order.length - 2 - k), { ...never, tol: 0.15 })));
  return [
    lineUp(n),
    ...crossings(n),
    { name: "3. Ruben steps onto the footbridge: it breaks, he drops into the dip", do: { ...over, R: walk(30.5, { ...never, drop: true, tol: 0.3 }) }, until: (w) => broken("f")(w) && feetOf(w, "R") > DIP_FLOOR - 0.1 && body(w, "R").grounded, timeout: 6 },
    haul("3. « Tire ! » the friends walk on towards the hatch, hauling Ruben out of the dip", FLIGHT_TOP, HAUL_END, 20),
  ];
}

/** Friend indices sorted by x, leftmost first. */
function friendsByX(w: CoopWorld): number[] {
  const n = w.bodies.length;
  return w.bodies
    .map((_, i) => i)
    .filter((i) => i !== n - 1)
    .sort((a, b) => w.bodies[a]!.cx - w.bodies[b]!.cx || a - b);
}

/** A goal decided on its first step from the world (every bot of a phase sees the same world then). */
function decide(make: (w: CoopWorld, i: number) => Goal): Goal {
  let g: Goal | null = null;
  return {
    label: "decide",
    step(c) {
      g ??= make(c.w, c.i);
      return g.step(c);
    },
    done(c) {
      return g?.done?.(c) ?? false;
    },
  };
}

/**
 * Beat 4 up to the break: the friends walk over the hatch to the dead end (it holds them, however
 * many: only Ruben's own weight breaks it), the one in front against its wall; Ruben comes last.
 * Places by position (after a mistake the friends may come in another order).
 */
function overTheHatch(n: number): Phase {
  // The friends in front of Ruben (left of him) go over; any behind him (after a mistake) wait there.
  let ahead: number[] | null = null;
  const front = (w: CoopWorld) => (ahead ??= friendsByX(w).filter((i) => w.bodies[i]!.cx < w.bodies[n - 1]!.cx));
  return {
    name: "4. the friends walk over the hatch to the dead end (it holds them), Ruben last",
    do: {
      R: walk(HATCH_X1 + 0.45, { ...never, tol: 0.1 }),
      "*": () =>
        decide((w, i) => {
          const k = front(w).indexOf(i);
          return k < 0 ? idle() : walk(deadEnd(front(w).length - 1 - k), { ...never, tol: 0.1 });
        }),
    },
    until: after(0.1, (w) => whole("h")(w) && front(w).every((i) => pastHatch(roleOf(i, n))(w)) && beforeHatch("R")(w)),
    timeout: 10,
  };
}

/**
 * Beat 4, le monte-charge: Ruben steps onto the hatch and breaks it: he lands on the lift at the
 * bottom of its pit, 3 under the corridor. The friends drop onto his head one by one, the nearest
 * first (in rope order, his neighbour); the lift leaves with the whole team on it and goes up the
 * shaft.
 */
function liftShaft(n: number): Phase[] {
  const phases: Phase[] = [
    {
      name: "4. « Ruben, saute dessus ! » Ruben breaks the hatch and lands on the lift",
      do: { R: walk(HATCH, { ...never, drop: true, tol: 0.15 }) },
      until: after(0.2, (w) => broken("h")(w) && feetOf(w, "R") > PIT_FLOOR - 0.05 && body(w, "R").grounded),
      timeout: 6,
    },
  ];
  // Nearest first, each one onto the head of the one before; the next ones step up to the hatch on
  // their side, giving him the rope to land on the head below.
  let ord: number[] | null = null;
  const order = (w: CoopWorld) => (ord ??= friendsByX(w).sort((a, b) => Math.abs(w.bodies[a]!.cx - HATCH) - Math.abs(w.bodies[b]!.cx - HATCH) || a - b));
  const nf = n - 1;
  for (let k = 0; k < nf; k++) {
    const below = (w: CoopWorld) => (k === 0 ? n - 1 : order(w)[k - 1]!);
    phases.push({
      name: `4. the friend nearest the hatch (${k + 1}/${nf}) drops onto the head below`,
      do: {
        "*": () =>
          decide((w, i) => {
            const m = order(w).indexOf(i);
            if (m === k) return walk(HATCH, { drop: true, tol: 0.1 });
            if (m > k) return walk(w.bodies[i]!.cx < HATCH ? deadEnd(m - k - 1) : HATCH_X1 + 0.45 + 0.95 * (m - k - 1), { ...never, tol: 0.1 });
            return idle();
          }),
      },
      until: after(0.1, (w) => standsOn(w, order(w)[k]!, below(w))),
      timeout: 8,
    });
  }
  phases.push({ name: "4. « Tout le monde dedans ! » up the shaft", do: {}, until: liftAt(1), timeout: 12 });
  return phases;
}

/** The one who holds F0 on the rope: his neighbour (F1, or Ruben at 2 players). */
const anchorOf = (n: number): Role => (n === 2 ? "R" : "F1");

/** Beat 5, la salle du jury: off the column into the room, top first, each one hauling the next; Ruben last. */
function juryHaul(): Phase {
  return {
    name: "5. « On te hisse, Ruben ! » off the column into the jury's room, Ruben hauled last",
    do: { R: walk(JURY_END, { ...never, tol: 0.3 }), "*": () => walk(JURY_END, { tol: 0.3 }) },
    until: after(0.3, cond.allAbove(JURY_TOP)),
    timeout: 30,
  };
}

/** Beat 6 up to the drop: F0 at the rim, his anchor right behind him, the others further back in rope order. */
function memoryLineUp(n: number): Phase {
  const order = ropeOrder(n);
  return {
    name: "6. the line at the trou de mémoire's curb, F0 in front",
    do: Object.fromEntries(order.map((r, k) => [r, walk(AT_CURB + 1.0 * k, { ...never, tol: 0.15 })])),
    until: after(0.2, cond.all(...order.map((r, k) => cond.near(r, AT_CURB + 1.0 * k, 0.25)))),
    timeout: 10,
  };
}

/** F0 jumps over the curb into the trou de mémoire. */
const intoThePit = (): Goal => jumpTo(3.8);

/**
 * Beat 6, le trou de mémoire: F0 jumps over the curb into the catch pit (« Rattrape-moi ! »); the
 * rope catches him, the key on the way down. Then everyone walks back, hauling him up over the
 * curb; he opens the door on the way, and in they go.
 */
function memory(n: number): Phase[] {
  return [
    memoryLineUp(n),
    {
      name: "6. « Rattrape-moi ! » F0 jumps into the trou de mémoire: caught, with the key",
      do: { F0: intoThePit() },
      until: after(0.3, (w) => w.props.keyCarrier === 0 && !body(w, "F0").grounded && feetOf(w, "F0") > JURY_TOP),
      timeout: 6,
    },
    {
      name: "6. « Tire ! » everyone walks back, hauling F0 and the key up",
      do: { F0: idle(), "*": (i) => walk(MEMORY_HAUL - 0.9 * (n - 1 - i), { ...never, tol: 0.3 }) },
      until: after(0.2, cond.allAbove(JURY_TOP)),
      timeout: 20,
    },
    { name: "6. everyone through the door (F0 opens it with the key)", do: { "*": () => enter() }, until: cond.won, timeout: 30 },
  ];
}

/** Beats 5 and 6: the jury's room. */
function jury(n: number): Phase[] {
  return [juryHaul(), ...memory(n)];
}

export const solution: CoopSolution = (n) => [...hall(n), ...stairwell(n), ...footbridge(n), overTheHatch(n), ...liftShaft(n), ...jury(n)];

// --- Shortcuts: each one plays the solution up to the move it tries (named "ATTEMPT", which must
// fail), then nothing: had the attempt worked, the rest of the level would be the same. -----------

/** Jump again and again (a lone player trying a step that is too high), steering towards dir (0: on the spot). */
function hopTowards(dir: 1 | 0 | -1): Goal {
  const period = Math.round(0.9 / COOP_DT);
  return {
    label: `hop ${dir > 0 ? "right" : dir < 0 ? "left" : "on the spot"}`,
    step(c) {
      const k = c.t % period;
      return (k === 0 ? BIT_JUMP | BIT_JUMP_PRESS : k < 50 ? BIT_JUMP : 0) | (dir > 0 ? BIT_RIGHT : dir < 0 ? BIT_LEFT : 0);
    },
  };
}

/** Holds once `c` has held at any step so far (a floor that has been stood on, say). */
function ever(c: (w: CoopWorld) => boolean): (w: CoopWorld) => boolean {
  let seen = false;
  return (w) => (seen ||= c(w));
}

const onBridge = (w: CoopWorld) => w.props.fragiles.some((f) => f.thing.char === "f" && f.load > 0);

export const shortcuts: Record<string, CoopSolution> = {
  /** Beat 1: F0 alone at the muret's foot jumps again and again: it is 3 high, a lone jump tops at exactly 3. */
  "a lone friend jumps up the muret": (n) => [
    hall(n)[0]!,
    { name: "ATTEMPT: F0 hops at the muret on his own", do: { F0: hopTowards(-1) }, until: cond.standsAbove("F0", MURET_TOP), timeout: 6 },
  ],

  /** Beat 1: Ruben climbs onto his neighbour's head to be the top of the tower: nobody can carry him. */
  "Ruben on top of the tower at the muret": (n) => {
    const nb = friends(n)[n - 2]!;
    return [hall(n)[0]!, { name: `ATTEMPT: Ruben climbs onto ${nb}'s head`, do: { R: mount(nb, { side: 1 }) }, until: cond.on("R", nb), timeout: 6 }];
  },

  /** Beat 2: F0 alone at the rim jumps for the flight (3 higher, across the 2-wide gap): too high. */
  "a lone friend jumps from the rim to the flight": (n) => [
    ...hall(n),
    {
      // The haul bunches everyone at the end of the floor (the ones behind may have shoved F0 past
      // the rim's spot): the others step back so that F0 walks to the rim without leaning on them.
      name: "the others make room behind F0",
      do: Object.fromEntries(ropeOrder(n).slice(1).map((r, k) => [r, walk(RIM + 1.0 + 0.9 * k, { ...never, tol: 0.15 })])),
      until: cond.all(...ropeOrder(n).slice(1).map((r, k) => cond.near(r, RIM + 1.0 + 0.9 * k, 0.2))),
      timeout: 8,
    },
    { name: "F0 to the rim", do: { F0: walk(RIM, { ...never, tol: 0.15 }) }, until: cond.near("F0", RIM, 0.2), timeout: 6 },
    { name: "ATTEMPT: F0 jumps for the flight, again and again", do: { F0: hopTowards(-1) }, until: cond.standsAbove("F0", FLIGHT_TOP), timeout: 6 },
  ],

  /** Beat 3: F0 runs at the footbridge and jumps: the beam over its middle stops the jump; he lands on it. */
  "a friend jumps over the footbridge": (n) => {
    const stood = ever(onBridge);
    return [
      ...hall(n),
      ...stairwell(n),
      lineUp(n),
      {
        name: "ATTEMPT: F0 jumps from the near end, over the footbridge",
        do: { F0: jumpTo(FAR - 1, { rise: 0 }) },
        until: (w) => !stood(w) && offFar("F0")(w),
        timeout: 4,
      },
    ];
  },

  /** Beat 3: Ruben, last at the near end, runs and jumps for the far side: he comes down on the footbridge, which gives. */
  "Ruben jumps over the footbridge": (n) => {
    const stood = ever(broken("f"));
    return [
      ...hall(n),
      ...stairwell(n),
      ...footbridge(n).slice(0, 1 + (n - 1)),
      { name: "Ruben backs up for a run-up", do: { R: walk(NEAR + 2.5, { ...never, tol: 0.15 }) }, until: cond.near("R", NEAR + 2.5, 0.2), timeout: 6 },
      { name: "ATTEMPT: Ruben runs and jumps over the footbridge", do: { R: seq(walk(BRIDGE_X1 + 0.6, { ...never, tol: 0.4 }), jumpTo(FAR - 1)) }, until: (w) => !stood(w) && offFar("R")(w), timeout: 5 },
    ];
  },

  /** Beat 3: the friends over the footbridge walk on and drag Ruben across it: he walks onto it, and it gives. */
  "Ruben dragged over the footbridge": (n) => {
    const order = ropeOrder(n);
    const stood = ever(broken("f"));
    return [
      ...hall(n),
      ...stairwell(n),
      ...footbridge(n).slice(0, 1 + (n - 1)),
      {
        name: "ATTEMPT: the friends walk on, Ruben walks with them over the footbridge",
        do: { ...Object.fromEntries(order.slice(0, -1).map((q, k) => [q, walk(HAUL_END - 0.95 * (n - 2 - k), { ...never, tol: 0.3 })])), R: walk(HAUL_END + 1, { ...never, tol: 0.3 }) },
        until: (w) => !stood(w) && offFar("R")(w),
        timeout: 8,
      },
    ];
  },

  /** Beat 3: Ruben, in the dip, hops at its far face (3 high) instead of waiting to be hauled. */
  "Ruben climbs out of the dip alone": (n) => {
    const fb = footbridge(n);
    return [
      ...hall(n),
      ...stairwell(n),
      ...fb.slice(0, fb.length - 1),
      { name: "ATTEMPT: Ruben hops out of the dip, the friends stand still", do: { R: hopTowards(-1) }, until: (w) => feetOf(w, "R") <= FLIGHT_TOP + 1e-3 && body(w, "R").grounded && body(w, "R").x + body(w, "R").width <= BRIDGE_X0, timeout: 6 },
    ];
  },

  /**
   * Beat 4: the friends try to open the hatch without Ruben: all of them on it, the others on the
   * first one's head (a tower), hopping. It counts only the heaviest one's own weight: it holds.
   */
  "the friends break the hatch without Ruben": (n) => {
    const fr = friends(n);
    const stack: Phase[] = [];
    // F1 beside F0 on the hatch's right half (two friends side by side), F2 on F1's head (a tower, its head in the shaft).
    if (fr.length >= 2) stack.push({ name: "F1 onto the hatch's right half, beside F0", do: { F1: walk(HATCH_X1 - 0.5, { ...never, tol: 0.08 }) }, until: after(0.2, cond.near("F1", HATCH_X1 - 0.5, 0.1)), timeout: 8 });
    if (fr.length >= 3) stack.push({ name: "F2 climbs onto F1's head on the hatch", do: { F2: mount("F1", { side: 1 }) }, until: after(0.1, cond.on("F2", "F1")), timeout: 8 });
    return [
      ...hall(n),
      ...stairwell(n),
      ...footbridge(n),
      { name: "F0 onto the hatch's left half", do: { F0: walk(HATCH_X0 + 0.45, { ...never, tol: 0.08 }) }, until: after(0.2, cond.near("F0", HATCH_X0 + 0.45, 0.1)), timeout: 8 },
      ...stack,
      { name: "ATTEMPT: the friends on the hatch hop, Ruben stays back", do: Object.fromEntries(fr.map((q) => [q, hopTowards(0)])), until: broken("h"), timeout: 5 },
    ];
  },

  /** Beat 4: Ruben on the lift and all but one friend on his head; the last one stays in the corridor: the lift waits for W. */
  "the lift without the whole team": (n) => {
    const ph = liftShaft(n);
    return [
      ...hall(n),
      ...stairwell(n),
      ...footbridge(n),
      overTheHatch(n),
      ...ph.slice(0, ph.length - 2),
      { name: "ATTEMPT: the lift leaves with F0 still in the corridor", do: {}, until: liftMoving, timeout: 5 },
    ];
  },

  /**
   * Beat 5: at the top, the friends get off into the room and stand by the lip without hauling;
   * Ruben, alone on the lift 3 under the room, hops at the wall.
   */
  "Ruben climbs into the jury's room alone": (n) => {
    const fr = friends(n);
    const off: Phase["do"] = {};
    fr.forEach((q, k) => (off[q] = walk(JURY_LIP - 0.95 * (fr.length - k), { tol: 0.1 })));
    return [
      ...hall(n),
      ...stairwell(n),
      ...footbridge(n),
      overTheHatch(n),
      ...liftShaft(n),
      { name: "the friends get off into the room and stand by the lip", do: off, until: after(0.3, cond.all(...fr.map((q) => cond.standsAbove(q, JURY_TOP)))), timeout: 15 },
      { name: "ATTEMPT: Ruben hops at the room's wall, the friends stand still", do: { R: hopTowards(-1) }, until: cond.standsAbove("R", JURY_TOP), timeout: 6 },
    ];
  },
  /**
   * Traps (2026-12-01). Beat 3, impatient: F0 walks onto the footbridge and the next one (F1, Ruben
   * at 2 players) steps up to the near end and hops after him instead of waiting (a short hop, held
   * 0.1 s). The rebar under the ceiling over the near cell takes him; the attempt wants both over the
   * footbridge with it whole (two on it at once would break it anyway, as « Un à la fois ! » says).
   * (A hop from further back, under the open stairwell, enters the corridor under the rebar's points.)
   */
  "the next one hops onto the footbridge behind the first": (n) => {
    const next = ropeOrder(n)[1]!;
    return [
      ...hall(n),
      ...stairwell(n),
      lineUp(n),
      { name: "F0 walks onto the footbridge's middle", do: { F0: walk(30.5, { ...never, tol: 0.15 }) }, until: cond.near("F0", 30.5, 0.2), timeout: 4 },
      {
        name: `ATTEMPT: ${next} hops after him from the near end`,
        do: { F0: walk(FAR, { ...never, tol: 0.15 }), [next]: seq(walk(NEAR, { ...never, tol: 0.1 }), jumpTo(30.8, { holdFor: 0.1 })) },
        until: (w) => whole("f")(w) && offFar("F0")(w) && body(w, next).x + body(w, next).width <= BRIDGE_X1 && body(w, next).grounded,
        timeout: 4,
      },
    ];
  },
};

// --- Recoveries: a mistake and the way back, played to the end. -------------------------------

/** After a mistake at the footbridge: everyone walks on towards the hatch, the ones up hauling the ones in the dip. */
const throughTheDip = (timeout = 30) => haul("everyone walks on towards the hatch, hauling whoever is in the dip", FLIGHT_TOP, HAUL_END, timeout);

export const recoveries: Record<string, CoopSolution> = {
  /**
   * Beat 2: F0 jumps short from the base's head and lands in the gap. The base backs off the rim
   * and hauls him back up its 3-high side; the tower is built again.
   */
  "F0 falls short into the stairwell's gap": (n) => {
    const base = baseOf(n);
    return [
      ...hall(n),
      ...stairwellPile(n),
      { name: "MISTAKE: F0 jumps short, into the gap", do: { F0: jumpTo(46, { holdFor: 0.05 }) }, until: (w) => feetOf(w, "F0") > MURET_TOP + 0.5 && body(w, "F0").grounded, timeout: 4 },
      { name: `${base} backs off the rim, hauling F0 up out of the gap`, do: { "*": (i) => (i === 0 ? idle() : walk(52.5 + 1.0 * (i - 1), { ...never, tol: 0.3 })) }, until: after(0.3, cond.allAbove(MURET_TOP)), timeout: 15 },
      haul("everyone back towards the rim, bunching up behind F0", MURET_TOP, MIDDLE_END),
      ...stairwell(n),
      ...footbridge(n),
      overTheHatch(n),
      ...liftShaft(n),
      ...jury(n),
    ];
  },

  /**
   * Beat 3: the two in front walk over the footbridge together (at 2 players, Ruben right behind
   * F0): it gives under both and they land in the dip. The one in front (or F0, from Ruben's head)
   * climbs onto the other's head and jumps out on the far side, and everyone walks on, hauling
   * the ones in the dip up its far face. No one else needs the footbridge.
   */
  "two on the footbridge at once": (n) => {
    const second: Role = n === 2 ? "R" : "F1";
    const top: Role = n === 2 ? "F0" : "F1";
    const bottom: Role = n === 2 ? "R" : "F0";
    return [
      ...hall(n),
      ...stairwell(n),
      lineUp(n),
      {
        name: `MISTAKE: F0 and ${second} walk onto the footbridge together: it gives`,
        do: { F0: walk(BRIDGE_X0 + 0.45, { ...never, drop: true, tol: 0.1 }), [second]: walk(BRIDGE_X0 + 1.45, { ...never, drop: true, tol: 0.1 }) },
        until: after(0.3, (w) => broken("f")(w) && body(w, "F0").grounded && feetOf(w, "F0") > DIP_FLOOR - 0.1 && feetOf(w, second) > DIP_FLOOR - 1.1 && body(w, second).grounded),
        timeout: 6,
      },
      {
        // The ones still up come to the near end: the rope gives the climber room.
        name: `${top} climbs onto ${bottom}'s head in the dip`,
        do: { ...Object.fromEntries(ropeOrder(n).slice(2).map((q, k) => [q, walk(NEAR + 0.95 * k, { ...never, tol: 0.15 })])), [top]: mount(bottom) },
        until: after(0.1, cond.on(top, bottom)),
        timeout: 8,
      },
      // Out from under the beam: the bottom one carries the top to the dip's far end.
      { name: `${bottom} carries ${top} to the dip's far end`, do: { [bottom]: walk(BRIDGE_X0 + 0.45, { ...never, tol: 0.08 }) }, until: after(0.2, cond.all(cond.on(top, bottom), cond.near(bottom, BRIDGE_X0 + 0.45, 0.1))), timeout: 6 },
      { name: `${top} jumps out on the far side`, do: { [top]: jumpTo(FAR - 0.6, { rise: 0.1 }) }, until: (w) => cond.standsAbove(top, FLIGHT_TOP)(w) && body(w, top).x + body(w, top).width <= BRIDGE_X0, timeout: 5 },
      throughTheDip(),
      overTheHatch(n),
      ...liftShaft(n),
      ...jury(n),
    ];
  },

  /**
   * Beat 4: Ruben's neighbour waits on the hatch's left half when Ruben steps onto its right half:
   * it gives, and both land on the lift side by side. The others drop in on their heads; at the
   * top the friend on the lift's floor is hauled up like Ruben.
   */
  "a friend on the hatch when Ruben breaks it": (n) => {
    const fr = friends(n);
    const nb = fr[n - 2]!;
    const rest = fr.slice(0, -1);
    const phases: Phase[] = [
      ...hall(n),
      ...stairwell(n),
      ...footbridge(n),
      overTheHatch(n),
      { name: `${nb} steps back onto the hatch's left half`, do: { [nb]: walk(HATCH_X0 + 0.45, { ...never, tol: 0.05 }) }, until: after(0.1, cond.near(nb, HATCH_X0 + 0.45, 0.08)), timeout: 4 },
      {
        name: `MISTAKE: Ruben steps onto the hatch's right half: it gives under him, ${nb} falls in too`,
        do: { R: walk(HATCH_X1 - 0.55, { ...never, drop: true, tol: 0.05 }) },
        until: after(0.1, (w) => broken("h")(w) && body(w, "R").grounded && body(w, nb).grounded && (liftMoving(w) || (feetOf(w, "R") > PIT_FLOOR - 0.05 && feetOf(w, nb) > PIT_FLOOR - 0.05))),
        timeout: 5,
      },
    ];
    for (let k = rest.length - 1; k >= 0; k--) {
      const q = rest[k]!;
      const d: Phase["do"] = { [q]: walk(HATCH_X1 - 0.55, { drop: true, tol: 0.1 }) };
      for (let m = 0; m < k; m++) d[rest[m]!] = walk(deadEnd(k - 1 - m), { ...never, tol: 0.1 });
      phases.push({ name: `${q} drops in, onto a head`, do: d, until: after(0.2, (w) => body(w, q).grounded && (liftMoving(w) || feetOf(w, q) > 19.05)), timeout: 8 });
    }
    phases.push({ name: "up the shaft", do: {}, until: liftAt(1), timeout: 12 });
    // At 2 players nobody is up to haul F0: he climbs onto Ruben's head first.
    if (n === 2) phases.push({ name: "F0, on the lift's floor, climbs onto Ruben's head", do: { F0: mount("R", { side: -1 }) }, until: after(0.1, cond.on("F0", "R")), timeout: 8 });
    phases.push(...jury(n));
    return phases;
  },

  /**
   * Beat 6: two in the trou de mémoire. From 3 players F0 and his anchor F1 jump in together; the
   * next one, against the curb, holds both (the curb stops him being dragged in) and everyone walks
   * back, hauling them up one after the other. At 2 players (two in is death) the wrong one goes
   * in: F0 hops back over Ruben, Ruben jumps in and takes the key, F0 hauls him up and Ruben opens
   * the door.
   */
  "two in the trou de mémoire (2 players: Ruben instead of F0)": (n) => {
    const pre: Phase[] = [...hall(n), ...stairwell(n), ...footbridge(n), overTheHatch(n), ...liftShaft(n), juryHaul(), memoryLineUp(n)];
    const m = memory(n);
    const hauled = (who: Role[]) => (w: CoopWorld) => w.props.keyCarrier >= 0 && who.every((r) => !body(w, r).grounded && feetOf(w, r) > JURY_TOP);
    if (n === 2) {
      return [
        ...pre,
        { name: "F0 hops back over Ruben", do: { F0: jumpTo(AT_CURB + 2.5), R: walk(AT_CURB, { ...never, tol: 0.1 }) }, until: after(0.2, cond.all(cond.near("F0", AT_CURB + 2.5, 0.4), cond.near("R", AT_CURB, 0.2))), timeout: 6 },
        { name: "MISTAKE: Ruben jumps into the trou de mémoire (he takes the key), F0 holds", do: { R: intoThePit() }, until: after(0.5, hauled(["R"])), timeout: 6 },
        { name: "« Tire ! » F0 walks back, hauling Ruben up", do: { F0: walk(MEMORY_HAUL, { ...never, tol: 0.3 }), R: idle() }, until: after(0.2, cond.allAbove(JURY_TOP)), timeout: 20 },
        m[m.length - 1]!,
      ];
    }
    return [
      ...pre,
      { name: "MISTAKE: F0 and F1 jump into the trou de mémoire together", do: { F0: intoThePit(), F1: seq(wait(0.15), intoThePit()) }, until: after(0.8, hauled(["F0", "F1"])), timeout: 6 },
      { name: "« Tire ! » everyone walks back, hauling F0 and F1 up", do: { F0: idle(), "*": (i) => walk(MEMORY_HAUL - 0.9 * (n - 1 - i), { ...never, tol: 0.3 }) }, until: after(0.2, cond.allAbove(JURY_TOP)), timeout: 25 },
      m[m.length - 1]!,
    ];
  },
};
