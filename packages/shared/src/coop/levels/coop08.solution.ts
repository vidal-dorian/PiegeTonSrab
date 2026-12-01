/**
 * Bot solution of "Le Prompt" (coop08.ts), and the ways round the puzzle that must fail.
 *
 * Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Ruben spawns at
 * the front of the line (on the right) and stays there: he tries the demo's second terminal, types
 * the platform's prompt, climbs first and stands on the heavy plate; his rope neighbour (the last
 * friend) opens the demo's grilles, climbs onto his head and types the high terminal. The others
 * follow in chain order. At the end Ruben carries his neighbour to the cage's pit and jumps it first
 * (taking the key), and the others jump it one at a time in rope order (traps, 2026-12-01). Map,
 * beats and numbers: docs/coop-levels/coop08.md.
 */
import { cond, enter, friends, jumpTo, mount, roleIndex, seq, use, wait, walk, when, type BotCtx, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import { BIT_DOWN, BIT_DOWN_PRESS, BIT_JUMP, BIT_JUMP_PRESS, BIT_RIGHT } from "../inputBits";
import type { CoopWorld } from "../world";

// --- Helpers ---------------------------------------------------------------------------------

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const feetOf = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;
const never = { jump: "never" as const };
const gateOpen = (char: string) => (w: CoopWorld) => w.props.gates.some((g) => g.thing.char === char && g.open);
const gateShut = (char: string) => (w: CoopWorld) => w.props.gates.some((g) => g.thing.char === char && !g.open);
const platformAt = (p: number) => (w: CoopWorld) => w.props.movers.some((m) => m.thing.char === "P" && Math.abs(m.p - p) < 1e-6);

/** The chain, front of the line first: Ruben, then the friends from his neighbour to F0. */
function line(n: number): Role[] {
  return ["R", ...[...friends(n)].reverse()];
}

/** Everyone in a line behind `front` (its centre at x), 0.9 apart, in the line's order; `except` keep their own goals. */
function queue(n: number, x: number, except: Role[] = [], hop = false): Phase["do"] {
  const d: Phase["do"] = {};
  line(n).forEach((r, k) => {
    if (!except.includes(r)) d[r] = walk(x - 0.9 * k, hop ? { tol: 0.15 } : { ...never, tol: 0.15 });
  });
  return d;
}

function queued(n: number, x: number, except: Role[] = []): (w: CoopWorld) => boolean {
  return cond.all(...line(n).flatMap((r, k) => (except.includes(r) ? [] : [cond.near(r, x - 0.9 * k, 0.3)])));
}

// --- Places (x of body centres, cells; feet heights are floor tops, y down) -------------------

/** Beat 1: terminal 1 (x 6-7), grille g (x 9), its twin (x 10-11); terminal 2 (x 13-14), grille h (x 15), its twin (x 16-17). */
const AT_G = 8.5;
const AT_T1B = 10.5;
const AT_T2 = 13.5;
const AT_T2B = 16.5;
const AT_H = 14.5;
/** Beat 2: terminal 3 (x 19-20) under the stowed platform (x 18-20); the corridor's end (x 20) before the dip (x 21-25). */
const AT_T3 = 19.5;
const EDGE = 20.4;
/** The platform down (x 23-25, top 9.5): its left third, its middle (both under the ceiling) and its right third, in the chimney (x 25). */
const P_LAND = 23.45;
const P_MID = 24.4;
const P_RIGHT = 25.5;
/** The ledge (top 7) from x 26: where the first ones up stand. */
const LEDGE = 27.3;
/** Beat 3: the heavy plate q (x 32-37, need W) under the terminals v (row 6) and u (row 5, both x 36-37); the cage's grille c (x 38), its pit (x 39-40), the key (x 41), the exit grille e (x 42), the door (x 44). */
const ON_Q = 36.5;
const ON_Q2 = 37.45;
/** The plate's cells left of the terminals (x 32-35), where the friends who do not type stand. */
const PLATE_LEFT = [35.5, 34.5, 33.5, 32.5];
const KEY_X = 41.5;
/**
 * Traps (2026-12-01): the deadly pit x 39-40 in the cage, between its grille and the key. Its brink:
 * the one jumping it takes off from the grille's cell (x 38, open once the pair is made; centre
 * 38.45, 0.15 clear of the pit's edge), never from Ruben's head (the ceiling spikes over it).
 */
const BRINK = 38.45;

// --- Phases ----------------------------------------------------------------------------------

/** Beat 1, la démo: a friend opens g at terminal 1; Ruben shuts h at terminal 2; the friend opens it again. */
function demo(n: number): Phase[] {
  const nb = line(n)[1]!;
  return [
    { name: "1. the line to the shut grille g, Ruben's neighbour at terminal 1", do: queue(n, AT_G), until: queued(n, AT_G), timeout: 8 },
    { name: `1. ${nb} asks terminal 1 « Ouvre la grille »: g opens`, do: { [nb]: use() }, until: gateOpen("g"), timeout: 2 },
    { name: "1. Ruben on to terminal 2", do: queue(n, AT_T2), until: queued(n, AT_T2), timeout: 8 },
    { name: "1. Ruben asks terminal 2 « Ouvre la grille »: h shuts in front of him", do: { R: use() }, until: gateShut("h"), timeout: 2 },
    {
      name: `1. Ruben steps up to h, ${nb} asks terminal 2 again: h opens`,
      do: { R: walk(AT_H, { ...never, tol: 0.1 }), [nb]: seq(walk(AT_H - 1.05, { ...never, tol: 0.1 }), use()) },
      until: gateOpen("h"),
      timeout: 4,
    },
  ];
}

/** Beat 2, le retournement: a friend asks « Monte la plateforme » (nothing), Ruben asks (it comes down). */
function retournement(n: number): Phase[] {
  const nb = line(n)[1]!;
  return [
    { name: "2. along to terminal 3, Ruben in front", do: queue(n, AT_T3), until: queued(n, AT_T3), timeout: 10 },
    { name: `2. ${nb} asks « Monte la plateforme »: it is up already, nothing moves`, do: { [nb]: use() }, until: (w) => w.levelTick > 0, timeout: 1 },
    { name: "2. « Ruben, vas-y, toi ! »: Ruben asks, the platform comes down", do: { R: seq(wait(0.1), use()) }, until: platformAt(1), timeout: 4 },
  ];
}

/**
 * Beat 2, the climb: in line order (Ruben first), each one hops onto the platform's left third,
 * the one before him (waiting on its middle) steps to its right third, in the chimney, and jumps
 * onto the ledge while he takes the middle: the rope always reaches.
 */
function climb(n: number): Phase[] {
  const order = line(n);
  const phases: Phase[] = [];
  const ledgeSpot = (k: number, j: number) => LEDGE + 0.95 * (j - 1 - k);
  for (let j = 0; j < order.length; j++) {
    const r = order[j]!;
    const prev = j > 0 ? order[j - 1]! : null;
    // The ones up keep their places while the one before r is under the ceiling, and make room
    // for him on the ledge once he is in the chimney (further, the rope round the ceiling's corner
    // would drag him off the platform).
    const up: Phase["do"] = {};
    const upAfter: Phase["do"] = {};
    for (let k = 0; k < j - 1; k++) {
      up[order[k]!] = walk(ledgeSpot(k, j - 1), { ...never, tol: 0.2 });
      upAfter[order[k]!] = walk(ledgeSpot(k, j), { ...never, tol: 0.2 });
    }
    const below: Phase["do"] = {};
    const belowAt = order.slice(j + 1).map((q, k) => [q, EDGE - 0.95 * (k + 1)] as const);
    for (const [q, x] of belowAt) below[q] = walk(x, { ...never, tol: 0.2 });
    phases.push(
      {
        name: `2. ${r} to the corridor's end, the others behind him`,
        do: { ...up, ...below, [r]: walk(EDGE, { ...never, tol: 0.1 }) },
        until: cond.all(cond.near(r, EDGE, 0.2), ...belowAt.map(([q, x]) => cond.near(q, x, 0.35))),
        timeout: 8,
      },
      { name: `2. ${r} hops onto the platform`, do: { ...up, ...below, [r]: seq(jumpTo(P_LAND), walk(P_LAND, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove(r, 9.5), cond.near(r, P_LAND, 0.25)), timeout: 4 },
    );
    if (prev) {
      phases.push(
        { name: `2. ${prev} into the chimney (the platform's right third)`, do: { ...up, [prev]: walk(P_RIGHT, { ...never, tol: 0.1 }) }, until: cond.near(prev, P_RIGHT, 0.15), timeout: 4 },
        { name: `2. ${r} to the platform's middle`, do: { ...upAfter, [r]: walk(P_MID, { ...never, tol: 0.1 }) }, until: cond.near(r, P_MID, 0.15), timeout: 4 },
        { name: `2. ${prev} jumps onto the ledge`, do: { ...upAfter, [prev]: seq(jumpTo(LEDGE), walk(LEDGE, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(prev, 7), (w) => body(w, prev).cx > 26.1), timeout: 4 },
      );
    } else {
      phases.push({ name: `2. ${r} to the platform's middle`, do: { [r]: walk(P_MID, { ...never, tol: 0.1 }) }, until: cond.near(r, P_MID, 0.15), timeout: 4 });
    }
  }
  const last = order[order.length - 1]!;
  phases.push(
    { name: `2. ${last} into the chimney`, do: { [last]: walk(P_RIGHT, { ...never, tol: 0.1 }) }, until: cond.near(last, P_RIGHT, 0.15), timeout: 4 },
    { name: `2. ${last} jumps onto the ledge`, do: { [last]: jumpTo(LEDGE) }, until: cond.all(cond.standsAbove(last, 7), (w) => body(w, last).cx > 26.1), timeout: 4 },
  );
  return phases;
}

/**
 * Beat 3, le double terminal: the whole team on the heavy plate (need W), Ruben under the
 * terminals, his neighbour on his head, the others on the plate's left part; « 3, 2, 1, Entrée ! »:
 * Ruben types the low terminal, the one on his head the high one, together. The exit grille and the
 * cage's grille open.
 */
function double(n: number): Phase[] {
  const order = line(n);
  const nb = order[1]!;
  const rest = order.slice(2);
  const go: Phase["do"] = { R: walk(ON_Q, { ...never, tol: 0.1 }), [nb]: walk(ON_Q - 1.1, { ...never, tol: 0.2 }) };
  rest.forEach((r, k) => (go[r] = walk(ON_Q - 2.0 - 0.95 * k, { ...never, tol: 0.25 })));
  const onPlate: Phase["do"] = {};
  rest.forEach((r, k) => (onPlate[r] = walk(PLATE_LEFT[k]!, { ...never, tol: 0.15 })));
  const phases: Phase[] = [
    { name: "3. along the ledge: Ruben onto the heavy plate", do: go, until: cond.all(cond.near("R", ON_Q, 0.15), cond.near(nb, ON_Q - 1.1, 0.3)), timeout: 12 },
    { name: `3. ${nb} climbs onto Ruben's head`, do: { [nb]: mount("R") }, until: cond.on(nb, "R"), timeout: 8 },
  ];
  if (rest.length) {
    phases.push({
      name: "3. everyone else onto the plate (it needs the whole team)",
      do: onPlate,
      until: cond.all(...rest.map((r, k) => cond.near(r, PLATE_LEFT[k]!, 0.2)), (w) => rest.every((r) => body(w, r).grounded && feetOf(w, r) > 6.9)),
      timeout: 6,
    });
  }
  phases.push(
    {
      name: `3. « 3, 2, 1, Entrée ! »: Ruben types the low terminal, ${nb} on his head the high one`,
      do: { R: use(), [nb]: use() },
      until: cond.all(gateOpen("c"), gateOpen("e")),
      timeout: 2,
    },
  );
  return phases;
}

/** Past the pit (the key's cell, x 41): where each one lands; the ones across move up towards the door, 0.9 apart. */
const LAND = 41.45;
/** Behind the one at the brink: the next one waits here (within the rope's reach of the landing). */
const BEHIND = 37.5;

/**
 * Beat 3, the end, over the pit (traps, 2026-12-01). Ruben walks to the pit's brink carrying the
 * friend on his head, who steps down behind him (a jump from Ruben's head would meet the ceiling
 * spikes); the others close up. Then they jump the pit one at a time in rope order, Ruben first:
 * whoever jumps has one rope neighbour across already and the other right behind him at the brink,
 * so no link is ever stretched over the pit. Ruben lands on the key; the ones across move up
 * towards the door, and the first one there opens it and goes in once three are across. All the
 * phases are named « 3. everyone through the door… »: with a grille shut, that is where the team
 * stalls (coop08Prompt.test.ts, control of the W-2 plate).
 */
function exit(n: number): Phase[] {
  const order = line(n);
  const nb = order[1]!;
  const behindAt = (k: number) => BEHIND - 0.95 * k;
  const close: Phase["do"] = {
    R: walk(BRINK, { ...never, tol: 0.08 }),
    [nb]: when(cond.near("R", BRINK, 0.15), walk(BEHIND, { ...never, tol: 0.1 })),
  };
  order.slice(2).forEach((r, k) => (close[r] = walk(behindAt(k + 1), { ...never, tol: 0.15 })));
  const phases: Phase[] = [
    {
      name: `3. everyone through the door, over the pit: Ruben to its brink, ${nb} steps down off his head behind him, the others close up`,
      do: close,
      until: cond.all(cond.near("R", BRINK, 0.12), cond.near(nb, BEHIND, 0.15), ...order.slice(2).map((r, k) => cond.near(r, behindAt(k + 1), 0.25))),
      timeout: 8,
    },
  ];
  order.forEach((r, k) => {
    const d: Phase["do"] = { [r]: seq(walk(BRINK, { ...never, tol: 0.08 }), jumpTo(LAND), walk(LAND, { ...never, tol: 0.1 })) };
    const across = order.slice(0, k);
    across.forEach((q, j) => {
      const x = LAND + 0.9 * (k - j);
      d[q] = x > 43.4 ? enter() : walk(x, { ...never, tol: 0.12 });
    });
    order.slice(k + 1).forEach((q, i) => (d[q] = walk(behindAt(i), { ...never, tol: 0.12 })));
    phases.push({
      name: `3. everyone through the door, over the pit: ${r} jumps it`,
      do: d,
      until: cond.all(
        cond.near(r, LAND, 0.15),
        ...across.map((q, j) => (LAND + 0.9 * (k - j) > 43.4 ? cond.inside(q) : cond.near(q, LAND + 0.9 * (k - j), 0.2))),
        ...order.slice(k + 1).map((q, i) => cond.near(q, behindAt(i), 0.2)),
      ),
      timeout: 6,
    });
  });
  phases.push({ name: "3. everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 30 });
  return phases;
}

export const solution: CoopSolution = (n) => [...demo(n), ...retournement(n), ...climb(n), ...double(n), ...exit(n)];

// --- Shortcuts that must fail --------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phases named
// "ATTEMPT", which must fail), then what would finish the level had the attempt worked.

/** Jump straight up now and press ↓ near the top of the jump (`at` seconds after the jump); done once landed. */
function hopUse(at = 0.08): Goal {
  let air = 0;
  const press = Math.round(at / COOP_DT);
  return {
    label: "hop and type",
    step(c) {
      if (!c.w.bodies[c.i]!.grounded) air++;
      let bits = c.t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : c.t < 50 ? BIT_JUMP : 0;
      if (c.t === press) bits |= BIT_DOWN | BIT_DOWN_PRESS;
      return bits;
    },
    done: (c) => air > 2 && c.w.bodies[c.i]!.grounded,
  };
}

/** Jump straight up now (a full jump, no steering); done once landed again. */
function hopUp(): Goal {
  let air = 0;
  return {
    label: "hop",
    step(c) {
      if (!c.w.bodies[c.i]!.grounded) air++;
      return c.t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : c.t < 50 ? BIT_JUMP : 0;
    },
    done: (c) => air > 2 && c.w.bodies[c.i]!.grounded,
  };
}

/** The team at the corridor's end, the platform still stowed: the line from x behind the ones busy elsewhere. */
function toCorridorEnd(n: number): Phase[] {
  return [{ name: "the line to the corridor's end (the platform stowed)", do: queue(n, EDGE), until: queued(n, EDGE), timeout: 10 }];
}

/**
 * The tallest tower the team can build (Ruben the base: nobody stands on him... he carries), bottom
 * up in line order, every one standing `offset` right of the one under him (towards the chimney).
 * `x` is the base's place (on the corridor's floor or in the dip).
 */
function tower(n: number, x: number, offset: number, label: string): Phase[] {
  const order = line(n);
  const phases: Phase[] = [{ name: `ATTEMPT: ${label}: Ruben, the base, to x ${x}`, do: { R: walk(x, { ...never, tol: 0.08, drop: true }) }, until: cond.near("R", x, 0.12), timeout: 6 }];
  for (let i = 1; i < order.length; i++) {
    const r = order[i]!;
    const under = order[i - 1]!;
    phases.push({
      name: `ATTEMPT: ${label}: ${r} climbs onto ${under} and stands ${offset} to his right`,
      do: { [r]: seq(mount(under, { side: -1 }), walk(0, { ...never, tol: 0.05 })) },
      until: cond.on(r, under),
      timeout: 10,
    });
    phases.push({
      name: `ATTEMPT: ${label}: ${r} steps right on ${under}'s head`,
      do: { [r]: { label: "lean right", step: (c: BotCtx) => (c.w.bodies[c.i]!.cx < body(c.w, under).cx + offset ? BIT_RIGHT : 0), done: (c: BotCtx) => c.w.bodies[c.i]!.cx >= body(c.w, under).cx + offset - 0.02 } },
      until: cond.all(cond.on(r, under), (w) => body(w, r).cx >= body(w, under).cx + offset - 0.04),
      timeout: 3,
    });
  }
  const top = order[order.length - 1]!;
  phases.push({ name: `ATTEMPT: ${label}: the top, ${top}, jumps for the ledge`, do: { [top]: seq(jumpTo(25.6, { rise: 0.1 }), wait(0.1)) }, until: cond.all(cond.standsAbove(top, 7), (w) => body(w, top).cx > 26), timeout: 4 });
  return phases;
}

/** After an attempt that got someone onto the ledge, what would finish the level: the rest hauled... the solution from the platform on. */
function afterLedge(n: number): Phase[] {
  return [...retournement(n), ...climb(n), ...double(n), ...exit(n)];
}

/** Everyone on the ledge, Ruben on the heavy plate, nobody on his head yet (the solution up to there). */
function upToPlate(n: number): Phase[] {
  return [...demo(n), ...retournement(n), ...climb(n), double(n)[0]!];
}

export const shortcuts: Record<string, CoopSolution> = {
  /**
   * Beat 2 without Ruben's prompt: the tallest tower (Ruben the base, everyone on it) in the dip,
   * each one leaning right so the top is in the chimney, and the top jumps for the ledge. In the
   * dip (floor 14) a 4-tower's top jumps to feet 8.3, 1.3 under the ledge's top (7); the climbers
   * cannot even reach the 4th head from the dip's floor.
   */
  "a tower in the dip, leaning into the chimney": (n) => [...demo(n), ...toCorridorEnd(n), ...tower(n, 24.6, 0.35, "a tower in the dip"), ...afterLedge(n)],

  /**
   * The same from the corridor's end (floor 12): the 4-high ceiling over the corridor and the dip's
   * left part (x 23-24) caps every head; leaning 0.6 a level, a 4-tower's top is still under it.
   */
  "a tower at the corridor's end, leaning into the chimney": (n) => [...demo(n), ...toCorridorEnd(n), ...tower(n, 20.6, 0.6, "a tower at the corridor's end"), ...afterLedge(n)],

  /** Beat 2 with a friend's prompt: « Monte la plateforme » typed by every friend in turn: it stays stowed, nobody gets up the chimney. */
  "the friends type the platform's prompt": (n) => [
    ...demo(n),
    { name: "along to terminal 3, Ruben in front", do: queue(n, AT_T3), until: queued(n, AT_T3), timeout: 10 },
    { name: "Ruben steps aside into the dip, his neighbour onto terminal 3", do: { R: walk(25.5, { ...never, drop: true, tol: 0.2 }), [line(n)[1]!]: walk(AT_T3, { ...never, tol: 0.15 }) }, until: cond.near(line(n)[1]!, AT_T3, 0.2), timeout: 6 },
    {
      name: "ATTEMPT: the friend types « Monte la plateforme » again and again, then hops for where it would be",
      do: { [line(n)[1]!]: seq(use(), wait(0.5), use(), wait(0.5), walk(EDGE, never), jumpTo(P_LAND)) },
      until: cond.all(cond.standsAbove(line(n)[1]!, 9.6), (w) => body(w, line(n)[1]!).cx > 23.2),
      timeout: 5,
    },
    { name: "Ruben back out of the dip to terminal 3", do: { R: walk(AT_T3) }, until: cond.near("R", AT_T3, 0.3), timeout: 6 },
    ...retournement(n).slice(2),
    ...climb(n),
    ...double(n),
    ...exit(n),
  ],

  /**
   * Beat 3 by Ruben alone: the whole team on the plate (need W), Ruben under the terminals, the
   * friends on the plate's left part; Ruben types the low terminal, then jumps and types the high one
   * within the second (and within the plate's 0.15 s hold). Claude does the opposite of both: the
   * exit opens, the cage stays shut.
   */
  "Ruben types both terminals": (n) => {
    const fr = line(n).slice(1); // his neighbour first ... F0 last
    const go: Phase["do"] = { R: walk(ON_Q, { ...never, tol: 0.1 }) };
    fr.forEach((r, k) => (go[r] = walk(PLATE_LEFT[k]!, { ...never, tol: 0.15 })));
    return [
      ...demo(n),
      ...retournement(n),
      ...climb(n),
      { name: "everyone onto the plate, Ruben under the terminals", do: go, until: cond.all(cond.near("R", ON_Q, 0.15), ...fr.map((r, k) => cond.near(r, PLATE_LEFT[k]!, 0.2))), timeout: 12 },
      { name: "ATTEMPT: Ruben types the low terminal, jumps and types the high one", do: { R: seq(use(), wait(0.1), hopUse()) }, until: cond.all(gateOpen("c"), gateOpen("e")), timeout: 3 },
      ...exit(n),
    ];
  },

  /**
   * Beat 3 by one friend: the whole team on the plate, Ruben under the terminals, his neighbour on
   * the plate's right half (under them too), the others on its left part; the neighbour types the low
   * terminal, jumps and types the high one within the second. Both as written: the cage opens, the
   * exit stays locked.
   */
  "a friend types both terminals": (n) => {
    const order = line(n);
    const nb = order[1]!;
    const rest = order.slice(2);
    const onPlate: Phase["do"] = { [nb]: seq(jumpTo(ON_Q2), walk(ON_Q2, { ...never, tol: 0.1 })) };
    rest.forEach((r, k) => (onPlate[r] = walk(PLATE_LEFT[k]!, { ...never, tol: 0.15 })));
    return [
      ...upToPlate(n),
      {
        name: `${nb} onto the plate's right half, everyone else onto its left part`,
        do: onPlate,
        until: cond.all(cond.near(nb, ON_Q2, 0.2), (w) => feetOf(w, nb) > 6.9 && body(w, nb).grounded, ...rest.map((r, k) => cond.near(r, PLATE_LEFT[k]!, 0.2))),
        timeout: 6,
      },
      { name: `ATTEMPT: ${nb} types the low terminal, jumps and types the high one`, do: { [nb]: seq(use(), wait(0.1), hopUse()) }, until: cond.all(gateOpen("c"), gateOpen("e")), timeout: 3 },
      ...exit(n),
    ];
  },

  /**
   * Beat 3, after the right pair: Ruben's neighbour has gone through the cage and over its pit onto
   * the key (x 41.5), Ruben stands on the plate's right end (x 37.45, still under the terminals: the
   * closest the plate comes to the key, within the rope's reach of it). His neighbour's other rope
   * neighbour rides on Ruben's head while he jumps, then steps down into the grille's cell: at 3
   * players (he is the chain's free end) he jumps the pit too and stands on his friend's head; from 4
   * he waits in the grille's cell (the next one is tied to him). The others stay on the plate. Ruben
   * types both terminals: his inverted pair would shut the cage behind his friends, and only a
   * friend's prompt at the high terminal reopens it (with the plate at W-2, Ruben alone powers it at
   * 2-3 players and they are shut in the cage for good: `coop08Prompt.test.ts`). The plate needs the
   * whole team: nothing shuts.
   */
  "Ruben shuts the cage behind his friend": (n) => {
    const order = line(n);
    const nb = order[1]!;
    const next = order[2];
    const stay: Phase["do"] = {};
    order.slice(3).forEach((r, k) => (stay[r] = walk(PLATE_LEFT[k + 1]!, { ...never, tol: 0.15 })));
    const phases: Phase[] = [
      ...demo(n),
      ...retournement(n),
      ...climb(n),
      ...double(n),
      { name: `${nb} steps down off Ruben's head to the pit's brink`, do: { ...stay, [nb]: walk(BRINK, { ...never, tol: 0.1 }) }, until: cond.near(nb, BRINK, 0.15), timeout: 6 },
      { name: "Ruben to the plate's right end", do: { ...stay, R: walk(ON_Q2, { ...never, tol: 0.08 }) }, until: cond.near("R", ON_Q2, 0.12), timeout: 4 },
    ];
    if (next) phases.push({ name: `${next} climbs onto Ruben's head`, do: { ...stay, [next]: mount("R") }, until: cond.on(next, "R"), timeout: 8 });
    phases.push({ name: `${nb} jumps the pit onto the key, between the grilles`, do: { ...stay, [nb]: seq(jumpTo(KEY_X), walk(KEY_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.keyTaken, cond.near(nb, KEY_X, 0.15)), timeout: 6 });
    if (next) {
      phases.push({ name: `${next} steps down off Ruben's head into the grille's cell`, do: { ...stay, [next]: walk(BRINK, { ...never, tol: 0.1 }) }, until: cond.near(next, BRINK, 0.15), timeout: 6 });
      if (n === 3) phases.push({ name: `${next} jumps the pit onto ${nb}'s head`, do: { [next]: jumpTo(KEY_X) }, until: cond.on(next, nb), timeout: 4 });
    }
    phases.push(
      { name: "ATTEMPT: Ruben types the low terminal, jumps and types the high one: the cage shuts", do: { R: seq(use(), wait(0.1), hopUse()) }, until: gateShut("c"), timeout: 3 },
      ...exit(n),
    );
    return phases;
  },

  /**
   * Beat 3, after the right pair: Ruben has gone through the cage and over its pit onto the key; the
   * friends left on the plate type both terminals themselves (their direct « Verrouille la sortie »
   * would shut the exit in front of him, and only Ruben's prompt reopens it: had he gone on past it,
   * he could never come back to type it). Without Ruben the plate has no power: nothing shuts.
   */
  "the friends shut the exit in front of Ruben": (n) => {
    const order = line(n);
    const nb = order[1]!;
    const rest = order.slice(2);
    const d: Phase["do"] = { [nb]: walk(ON_Q2, { ...never, tol: 0.15 }) };
    rest.forEach((r, k) => (d[r] = walk(PLATE_LEFT[k]!, { ...never, tol: 0.15 })));
    return [
      ...demo(n),
      ...retournement(n),
      ...climb(n),
      ...double(n),
      { name: `${nb} steps down off Ruben's head onto the plate's right half`, do: { ...d, R: walk(ON_Q, { ...never, tol: 0.1 }) }, until: cond.all(cond.near(nb, ON_Q2, 0.2), (w) => body(w, nb).grounded, cond.near("R", ON_Q, 0.15)), timeout: 6 },
      { name: "Ruben through the cage, over its pit onto the key, the others on the plate", do: { ...d, R: seq(walk(BRINK, { ...never, tol: 0.1 }), jumpTo(KEY_X), walk(KEY_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.keyTaken, cond.near("R", KEY_X, 0.15), cond.near(nb, ON_Q2, 0.25), (w) => body(w, nb).grounded, ...rest.map((r, k) => cond.near(r, PLATE_LEFT[k]!, 0.25))), timeout: 8 },
      { name: `ATTEMPT: ${nb} types the low terminal, jumps and types the high one: the exit shuts`, do: { [nb]: seq(use(), wait(0.1), hopUse()), R: walk(KEY_X, { ...never, tol: 0.1 }) }, until: gateShut("e"), timeout: 3 },
      ...exit(n),
    ];
  },

  /**
   * Trap (2026-12-01): after the right pair the friend on Ruben's head walks straight off it into
   * the open cage for the key, as the level played before the traps: the cage's pit is in the way.
   * Must fail by death, not by a timeout.
   */
  "the friend walks off Ruben's head into the cage's pit": (n) => {
    const nb = line(n)[1]!;
    return [
      ...demo(n),
      ...retournement(n),
      ...climb(n),
      ...double(n),
      { name: `ATTEMPT: ${nb} walks off Ruben's head through the open cage for the key`, do: { [nb]: walk(KEY_X, { ...never, tol: 0.15 }) }, until: cond.keyTaken, timeout: 4 },
      { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 30 },
    ];
  },

  /**
   * Trap (2026-12-01): after the right pair the friend on Ruben's head jumps straight up for joy
   * (« Entrée ! »): from a head the jump peaks into the ceiling spikes over the stack. Must fail by
   * death.
   */
  "the friend on Ruben's head jumps for joy": (n) => {
    const nb = line(n)[1]!;
    let flew = false;
    const backOnHead = (w: CoopWorld) => {
      if (!body(w, nb).grounded) flew = true;
      return flew && cond.on(nb, "R")(w);
    };
    return [
      ...demo(n),
      ...retournement(n),
      ...climb(n),
      ...double(n),
      { name: `ATTEMPT: ${nb} jumps straight up from Ruben's head`, do: { [nb]: hopUp() }, until: backOnHead, timeout: 3 },
      ...exit(n),
    ];
  },

  /**
   * Trap (2026-12-01): after the right pair the friend on Ruben's head leaps from it over the pit
   * for the key (a full jump, steering right). At 2 players the jump peaks into the ceiling spikes
   * over the pit; from 3 the rope to the next friend, still on the plate, holds him back and he
   * drops into the pit. Must fail by death.
   */
  "the friend leaps from Ruben's head over the pit": (n) => {
    const nb = line(n)[1]!;
    return [
      ...demo(n),
      ...retournement(n),
      ...climb(n),
      ...double(n),
      { name: `ATTEMPT: ${nb} leaps from Ruben's head over the pit for the key`, do: { [nb]: jumpTo(KEY_X) }, until: cond.keyTaken, timeout: 4 },
      ...exit(n).slice(1),
    ];
  },
};

// --- Recoveries: a mistake, then the way back, played to the end ---------------------------

/** True once the phase has run for `s` seconds (a fresh timer per phase that uses it). */
function timer(s: number): (w: CoopWorld) => boolean {
  let t0 = -1;
  return (w) => {
    if (t0 < 0) t0 = w.tick;
    return w.tick - t0 >= Math.round(s / COOP_DT);
  };
}

/**
 * Beat 1, a grille shut behind the team: everyone has gone through it, Ruben in front at `front`;
 * the friends step back to `spots` (x of F0 first ... his neighbour last, all on the grille's far
 * side), Ruben hops back over them to the terminal at `back` and types it: Claude shuts the grille
 * between him and the team. A while idle, then F0, nearest the grille, types its twin on the far
 * side: it opens, and Ruben hops back over everyone to the front.
 */
function shutBehind(n: number, grille: string, front: number, firstSpot: number, back: number, label: string): Phase[] {
  const order = line(n);
  const spot = (k: number) => firstSpot + 0.85 * (n - 1 - k); // k: index in the line (1: his neighbour ... n-1: F0)
  const hold: Phase["do"] = {};
  order.slice(1).forEach((r, j) => (hold[r] = walk(spot(j + 1), { ...never, tol: 0.15 })));
  const held = cond.all(...order.slice(1).map((r, j) => cond.near(r, spot(j + 1), 0.25)));
  return [
    { name: `everyone through ${grille}, Ruben in front`, do: queue(n, front), until: queued(n, front), timeout: 10 },
    { name: `the friends close up on ${grille}'s far side`, do: { ...hold, R: walk(front, { ...never, tol: 0.2 }) }, until: held, timeout: 6 },
    { name: `Ruben hops back over the friends to ${label}`, do: { ...hold, R: walk(back, { tol: 0.12 }) }, until: cond.all(cond.near("R", back, 0.2), held, (w) => body(w, "R").grounded), timeout: 10 },
    { name: `MISTAKE: Ruben types ${label} « Ouvre la grille »: ${grille} shuts between him and the team`, do: { ...hold, R: use() }, until: gateShut(grille), timeout: 2 },
    { name: "everyone idle 3 s", do: {}, until: timer(3), timeout: 4 },
    { name: `F0 types ${label}'s twin on ${grille}'s far side: ${grille} opens`, do: { F0: use() }, until: gateOpen(grille), timeout: 2 },
    { name: "Ruben hops back over everyone to the front", do: { ...hold, R: walk(front, { tol: 0.15 }) }, until: cond.all(cond.near("R", front, 0.25), (w) => body(w, "R").grounded), timeout: 10 },
  ];
}

export const recoveries: Record<string, CoopSolution> = {
  /**
   * Beat 1: the team has gone through g (Ruben in front, by h); Ruben goes back to terminal 1 and
   * types it: g shuts between him and everyone else. The friend nearest g types its twin (x 10-11).
   */
  "Ruben shuts g behind the team": (n) => {
    const d = demo(n);
    return [...d.slice(0, 2), ...shutBehind(n, "g", 14.2, AT_T1B - 0.05, 8.1, "terminal 1"), ...d.slice(2), ...retournement(n), ...climb(n), ...double(n), ...exit(n)];
  },

  /**
   * Beat 1: the team has gone through h (Ruben in front, at the corridor's end); Ruben goes back to
   * terminal 2 (« À toi, Ruben ! ») and types it: h shuts between him and everyone else. The friend
   * nearest h types its twin (x 16-17).
   */
  "Ruben shuts h behind the team": (n) => [...demo(n), ...shutBehind(n, "h", EDGE - 0.1, AT_T2B - 0.05, 14.4, "terminal 2"), ...retournement(n), ...climb(n), ...double(n), ...exit(n)],

  /** Beat 1: Ruben, first in line, stops on terminal 1 and types it: Claude « shuts » the grille that was shut. His neighbour types it after him. */
  "Ruben types terminal 1": (n) => {
    const ph = demo(n);
    return [
      { name: "the line to terminal 1, Ruben on it", do: queue(n, 7.4), until: queued(n, 7.4), timeout: 8 },
      { name: "MISTAKE: Ruben types terminal 1 « Ouvre la grille »: g stays shut", do: { R: use() }, until: timer(0.5), timeout: 2 },
      { name: "g is still shut", do: {}, until: gateShut("g"), timeout: 1 },
      ...ph,
      ...retournement(n),
      ...climb(n),
      ...double(n),
      ...exit(n),
    ];
  },

  /**
   * Beat 2: Ruben is on the platform when his neighbour, still in front of terminal 3, types
   * « Monte la plateforme » (his own prompt, as written): the platform goes back under the ceiling
   * and drops Ruben into the dip (he is not lifted into a corner: the ceiling stops his head and the
   * platform slides away under him). Ruben hops out, types it again, and the climb starts over.
   */
  "a friend sends the platform back up under Ruben": (n) => {
    const c = climb(n);
    const nb = line(n)[1]!;
    return [
      ...demo(n),
      ...retournement(n),
      ...c.slice(0, 3),
      { name: `MISTAKE: ${nb}, in front of terminal 3, types « Monte la plateforme »: it goes back up under Ruben`, do: { [nb]: use() }, until: cond.all(platformAt(0), timer(1.5)), timeout: 4 },
      { name: "Ruben is in the dip", do: {}, until: (w) => feetOf(w, "R") > 13.9 && body(w, "R").grounded, timeout: 3 },
      { name: "everyone idle 5 s", do: {}, until: timer(5), timeout: 6 },
      { name: "Ruben hops out of the dip, the line at terminal 3 again", do: queue(n, AT_T3, [], true), until: queued(n, AT_T3), timeout: 12 },
      ...retournement(n).slice(2),
      ...climb(n),
      ...double(n),
      ...exit(n),
    ];
  },

  /**
   * Beat 2: Ruben, first up, walks back off the platform's left end and drops into the dip (the gap
   * to the corridor is two cells). Idle a while (nothing pulls anyone anywhere), then he hops out
   * and climbs again.
   */
  "Ruben drops off the platform into the dip": (n) => {
    const c = climb(n);
    return [
      ...demo(n),
      ...retournement(n),
      ...c.slice(0, 2),
      { name: "MISTAKE: Ruben walks back off the platform's left end into the dip", do: { R: walk(21.9, { ...never, tol: 0.15, drop: true }) }, until: (w) => feetOf(w, "R") > 13.9 && body(w, "R").grounded, timeout: 4 },
      { name: "everyone idle 5 s", do: {}, until: timer(5), timeout: 6 },
      { name: "Ruben hops out of the dip to the corridor's end", do: { R: walk(EDGE, { tol: 0.15 }) }, until: cond.near("R", EDGE, 0.2), timeout: 6 },
      ...climb(n),
      ...double(n),
      ...exit(n),
    ];
  },

  /** Beat 3: the two typists press 1.3 s apart (Ruben first): nothing happens (Claude waits for both). They count down again. */
  "the double terminal out of step": (n) => {
    const d = double(n);
    const nb = line(n)[1]!;
    return [
      ...demo(n),
      ...retournement(n),
      ...climb(n),
      ...d.slice(0, -1),
      { name: `MISTAKE: Ruben types, ${nb} 1.3 s later: nothing opens`, do: { R: use(), [nb]: seq(wait(1.3), use()) }, until: timer(2), timeout: 3 },
      { name: "the cage and the exit are still shut", do: {}, until: cond.all(gateShut("c"), gateShut("e")), timeout: 1 },
      d[d.length - 1]!,
      ...exit(n),
    ];
  },
};
