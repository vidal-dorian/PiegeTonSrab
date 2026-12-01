/**
 * Bot solution of "Soutenance 2/3 · Les questions du jury" (coop10b.ts): the plan at 2-5 players,
 * the shortcuts that must fail and the recoveries that must finish (docs/coop-levels/coop10b.md).
 */
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import { cond, enter, friends, hold, jumpTo, mount, roleIndex, seq, standsOn, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT, COOP_MOVEMENT } from "../coopTuning";
import type { CoopWorld } from "../world";

// --- Helpers ---------------------------------------------------------------------------------

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const feet = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;
const never = { jump: "never" as const };
const projet = (w: CoopWorld) => w.props.crates.find((c) => c.thing.char === "p")!;
/** The project stands on pan l, sunk: its top is flush with the floor. */
const projetDown = (w: CoopWorld) => projet(w).x > 10.99 && w.props.balances[0]!.offset >= 4 - 1e-6 && projet(w).support !== null;
/** The chain, Ruben's end first: Ruben, his neighbour ... F0 (the order of the queue in the room). */
const line = (n: number): Role[] => ["R", ...[...friends(n)].reverse()];

/**
 * Where a walking bot may hop over a blocker: the start room, and the jury's desk (the step over the
 * project's column); never over pan r, in the crawl or in the mouth, under the switch.
 */
function mayJump(x: number, feet: number): boolean {
  return x < 12.95 || feet < 9.5;
}

/** Steps of jump held for a hop on the desk: rises about 2.1, clear of the lamp's spikes (a full jump rises 3). */
const DESK_HOP = 15;
const feetOf = (b: { y: number; height: number }) => b.y + b.height;

/**
 * Walk to a target that can move (`at` is read every step), jumping over a body or a step in the
 * low rooms only (never in the 1-high crawl over pan r or in the mouth, under the switch).
 */
function go(at: (w: CoopWorld) => number, tol = 0.15): Goal {
  let held = 0;
  let stuck = 0;
  return {
    label: "go",
    step(c) {
      const b = c.w.bodies[c.i]!;
      const x = at(c.w);
      const dx = x - b.cx;
      const brake = (b.vx * b.vx) / (2 * COOP_MOVEMENT.groundDecel) + 0.03;
      let bits = Math.abs(dx) > Math.max(tol * 0.5, brake) ? (dx > 0 ? BIT_RIGHT : BIT_LEFT) : 0;
      if (held > 0) {
        held--;
        return bits | BIT_JUMP;
      }
      if (!b.grounded || bits === 0 || !mayJump(b.cx, b.y + b.height)) {
        stuck = 0;
        return bits;
      }
      stuck = Math.abs(b.vx) < 0.5 ? stuck + 1 : 0;
      if (stuck >= 8) {
        stuck = 0;
        // On the desk a low hop (about 2.1 high): the step is 1 high and the jury's lamp hangs its
        // spikes 3.55 over the desk (a full jump meets them). In the start room a full one.
        held = feetOf(b) < 9.5 ? DESK_HOP : 50;
        bits |= BIT_JUMP | BIT_JUMP_PRESS;
      }
      return bits;
    },
    done(c) {
      const b = c.w.bodies[c.i]!;
      return Math.abs(at(c.w) - b.cx) <= tol && b.grounded && Math.abs(b.vx) < 1;
    },
  };
}

/** Lean towards x for a moment, then a full jump steering towards x (over the body in front); done once landed. */
function hopOver(x: number): Goal {
  let air = 0;
  return {
    label: `hop over to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      const dx = x - b.cx;
      const brake = (b.vx * b.vx) / 40 + 0.05;
      let bits = Math.abs(dx) > brake ? (dx > 0 ? BIT_RIGHT : BIT_LEFT) : 0;
      if (c.t === 12) bits |= BIT_JUMP | BIT_JUMP_PRESS;
      else if (c.t > 12 && c.t < 62) bits |= BIT_JUMP;
      if (!b.grounded) air++;
      return bits;
    },
    done: (c) => air > 3 && c.w.bodies[c.i]!.grounded,
  };
}

/** In the air (thrown by the seesaw), steer towards x once the feet are above `above`; done once landed again. */
function fly(x: number, above = 10.2): Goal {
  let air = 0;
  return {
    label: `fly to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.grounded) return 0;
      air++;
      if (b.y + b.height > above) return 0;
      const dx = x - b.cx;
      return Math.abs(dx) > 0.1 ? (dx > 0 ? BIT_RIGHT : BIT_LEFT) : 0;
    },
    done: (c) => air > 10 && c.w.bodies[c.i]!.grounded,
  };
}

/** Jump straight up now (the anchor in the mouth, into the switch above his head); done once landed. */
function jumpUp(): Goal {
  return {
    label: "jump into the switch",
    step: (c) => (c.t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : c.t < 20 ? BIT_JUMP : 0),
    done: (c) => c.t > 6 && c.w.bodies[c.i]!.grounded,
  };
}

// --- Places (x of body centres; feet heights are floor tops, y down) ----------------------------

/** Beat 1-2: the project's place on pan l (x 11), the floor cell between the pans (x 12). */
const ON_PROJET = 11.5;
const BETWEEN = 12.5;
/** Pan r's stop: tied (or outweighed) it rests 0.5 over the bottom of its pit, its top at 16.5. */
const PAN_STOP = 0.5;
/** The crawl after pan r (x 16-20, floor top 13, 2 high); the mouth (x 21, 1 high, switch above); pad A (x 22, 0.45 lower). */
const MOUTH = 21.5;
const PAD_A = 22.5;
/** The jury's desk (top 9, x 8-21): where Ruben lands, the key (x 20), the door (x 9). */
const LANDING = 21.0;
const KEY = 20.5;
/** The leash: a body ahead keeps within this of its rope neighbour behind (along the floor). */
const LEASH = 4.2;
/** ... and of F0 standing in the project's notch (the notch holds him: the rope can stretch towards its stop). */
const NOTCH_LEASH = 4.95;

/** The queue's places, front first (the chain from Ruben's end): the mouth, then 0.85 apart. */
const spot = (k: number) => MOUTH - 0.85 * k;

// --- Phases ----------------------------------------------------------------------------------

/** Beat 1, « Combien pèse votre projet ? »: Ruben pushes the project onto pan l; it sinks and pan r rises. */
function pousse(n: number): Phase[] {
  const order = line(n);
  const follow: Phase["do"] = { R: hold(1) };
  order.slice(1).forEach((r, k) => (follow[r] = go((w) => body(w, "R").cx - 0.85 * (k + 1), 0.2)));
  return [
    { name: "1. Ruben pushes the project onto pan l, the others behind him", do: follow, until: (w) => projet(w).x > 10.99, timeout: 10 },
    { name: "1. pan l sinks with the project (pan r rises)", do: {}, until: projetDown, timeout: 3 },
  ];
}

/**
 * Beat 2, « Et Ruben, il passe comment ? »: F0 walks over everyone's head onto the project (pan l
 * 3 against Ruben's 2); Ruben hops over him and crosses pan r first, the others follow in chain order,
 * each within the leash of the one behind (F0 stays on the project).
 */
function traverse(n: number): Phase[] {
  const order = line(n); // R, nb, ..., F0
  const phases: Phase[] = [
    { name: "2. F0 climbs onto the line's heads", do: { F0: mount(order[order.length - 2]!) }, until: (w) => feet(w, "F0") < 12.2 && body(w, "F0").grounded, timeout: 6 },
    { name: "2. F0 walks over the heads onto the project", do: { F0: walk(ON_PROJET, { ...never, tol: 0.1 }) }, until: cond.all(cond.near("F0", ON_PROJET, 0.15), (w) => Math.abs(feet(w, "F0") - 14) < 0.05), timeout: 6 },
  ];
  phases.push(train(n, true));
  return phases;
}

/**
 * The crossing train (F0 on the project): Ruben first (hopping over F0 if `hop`, he is behind him),
 * then his neighbour ... F1; nobody steps on pan r while Ruben is on it (he would tie the project and
 * F0), each within the leash of the one behind.
 */
function train(n: number, hop: boolean): Phase {
  const order = line(n);
  const d: Phase["do"] = {};
  const crossers = order.slice(0, -1);
  const targets = crossers.map((_, k) => (w: CoopWorld) => Math.min(spot(k), body(w, order[k + 1]!).cx + (order[k + 1] === "F0" ? NOTCH_LEASH : LEASH)));
  crossers.forEach((r, k) => {
    const leash = targets[k]!;
    if (r === "R") d[r] = hop ? seq(hopOver(BETWEEN), go(leash)) : go(leash);
    // Until Ruben is across, the others queue up to the floor between the pans, 0.85 apart (not
    // all at once at the stop: blocked walkers would hop onto each other's heads).
    else d[r] = go((w) => (body(w, "R").cx < 16.45 ? Math.min(leash(w), BETWEEN - 0.85 * (k - 1)) : leash(w)));
  });
  return {
    name: `2. Ruben ${hop ? "hops over F0 and " : ""}crosses pan r first, the others after him in chain order`,
    do: d,
    until: (w) => crossers.every((r, k) => body(w, r).cx > 15.9 && body(w, r).grounded && Math.abs(body(w, r).cx - targets[k]!(w)) < 0.3),
    timeout: 25,
  };
}

/**
 * Beat 3, « Ça vole haut, votre projet ? »: Ruben walks out of the mouth onto pad A; the queue moves
 * up, F0 crosses last, Ruben's neighbour takes the mouth and, on « vas-y ! », jumps into the switch:
 * the heavy question falls onto pad B, Ruben flies, steers left onto the jury's desk, takes the key.
 */
function catapulte(n: number): Phase[] {
  const order = line(n);
  const nb = order[1]!;
  const moveUp: Phase["do"] = { R: walk(PAD_A, { drop: true, jump: "never", tol: 0.15 }) };
  order.slice(1).forEach((r, k) => {
    const behind = order[k + 2];
    moveUp[r] = r === "F0" ? go(() => spot(k)) : go((w) => (behind ? Math.min(spot(k), body(w, behind).cx + LEASH) : spot(k)));
  });
  // Up to 4 players F0 crosses before Ruben goes down (at 2 players he is the neighbour Ruben needs at
  // the mouth); at 5 the crawl is full: F0 would share pan r with F1 and tie the project.
  const before: Phase[] = [];
  if (n <= 4) {
    const closeUp: Phase["do"] = {};
    order.forEach((r, k) => (closeUp[r] = go(() => spot(k))));
    before.push({ name: "2. F0 walks off the project and crosses last; the queue closes up", do: closeUp, until: cond.all(...order.map((r, k) => cond.near(r, spot(k), 0.2))), timeout: 10 });
  }
  return [
    ...before,
    { name: "3. Ruben walks out of the mouth onto pad A", do: { R: moveUp.R! }, until: cond.all(cond.near("R", PAD_A, 0.25), (w) => feet(w, "R") > 13.55), timeout: 8 },
    { name: `3. the queue moves up, F0 crosses last, ${nb} takes the mouth`, do: moveUp, until: cond.all(...order.slice(1).map((r, k) => cond.near(r, spot(k), 0.2))), timeout: 12 },
    { name: `3. « Vas-y ! »: ${nb} jumps into the switch, the question falls, Ruben flies onto the desk`, do: { [nb]: jumpUp(), R: fly(LANDING) }, until: cond.all(cond.standsAbove("R", 9), (w) => body(w, "R").cx < 21.9), timeout: 6 },
    { name: "3. Ruben picks up the key", do: { R: walk(KEY, never) }, until: cond.keyTaken, timeout: 4 },
  ];
}

/** The end: Ruben hauls his neighbour up, the two of them the next one, ... F0 last; everyone through the door. */
function hisse(n: number, order: Role[] = line(n)): Phase[] {
  const phases: Phase[] = [];
  for (let j = 1; j < order.length; j++) {
    const h = order[j]!;
    const up = order.slice(0, j);
    const d: Phase["do"] = { [h]: hold(1) };
    // The ones up walk left (h's neighbour in the chain hauls); the next ones follow to the mouth.
    up.forEach((r, k) => (d[r] = walk(14.8 - 0.85 * (j - 1 - k), never)));
    order.slice(j + 1).forEach((r, k) => (d[r] = walk(MOUTH - 0.85 * (k + 1), never)));
    const i = roleIndex(h, n);
    const hauler = up.find((r) => Math.abs(roleIndex(r, n) - i) === 1) ?? up[up.length - 1]!;
    phases.push({ name: `4. ${hauler} hauls ${h} up onto the desk`, do: d, until: cond.all(cond.standsAbove(h, 9), (w) => body(w, h).cx < 22.3), timeout: 12 });
  }
  // The door is beyond the step over the project's column (x 11-12): hop it, then in.
  phases.push({ name: "4. everyone over the step and through the door", do: { "*": () => seq(go(() => 9.6, 0.3), enter()) }, until: cond.won, timeout: 30 });
  return phases;
}

export const solution: CoopSolution = (n) => [...pousse(n), ...traverse(n), ...catapulte(n), ...hisse(n)];

// --- Shortcuts that must fail --------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phases named
// "ATTEMPT", which must fail), then what would finish the level had the attempt worked.

/** Hop whenever grounded, leaning right (bunny hops); never ends by itself. */
function hopRight(): Goal {
  let held = 0;
  return {
    label: "hop on the spot, leaning right",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.grounded && held === 0) {
        held = 40;
        return BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
      }
      if (held > 0) held--;
      return BIT_RIGHT | (held > 0 ? BIT_JUMP : 0);
    },
  };
}

/** Run right and jump once the centre passes x (a full jump, still leaning right); never ends by itself. */
function runAndHop(x: number): Goal {
  let t0 = -1;
  return {
    label: `run and hop at ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (t0 < 0 && b.cx >= x && b.grounded) t0 = c.t;
      if (t0 < 0) return BIT_RIGHT;
      const k = c.t - t0;
      return BIT_RIGHT | (k === 0 ? BIT_JUMP | BIT_JUMP_PRESS : k < 50 ? BIT_JUMP : 0);
    },
  };
}

/** Walk right off a ledge and jump at the first step in the air (coyote time), then steer left; never ends by itself. */
function coyoteLeft(): Goal {
  let air = -1;
  return {
    label: "coyote jump, steering left",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (air < 0 && b.grounded) return BIT_RIGHT;
      air++;
      if (air === 0) return BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
      return BIT_JUMP | (air > 8 ? BIT_LEFT : BIT_RIGHT);
    },
  };
}

/** Hop on the spot leaning right until standing on Ruben's head, then a full jump steering left; never ends by itself. */
function climbAndJump(): Goal {
  const hop = hopRight();
  let t0 = -1;
  return {
    label: "climb onto Ruben, jump for the desk",
    step(c) {
      if (t0 < 0 && standsOn(c.w, c.i, c.w.bodies.length - 1) && c.w.bodies[c.i]!.grounded) t0 = c.t + 6;
      if (t0 < 0 || c.t < t0) return t0 < 0 ? hop.step(c) : 0;
      const k = c.t - t0;
      return (k === 0 ? BIT_JUMP | BIT_JUMP_PRESS : k < 50 ? BIT_JUMP : 0) | (k > 12 ? BIT_LEFT : 0);
    },
  };
}

/** Jump straight up now (full), steering left after a moment; never ends by itself. */
function jumpLeft(): Goal {
  return { label: "jump, steering left", step: (c) => (c.t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : c.t < 50 ? BIT_JUMP : 0) | (c.t > 12 ? BIT_LEFT : 0) };
}

/** Ruben in the crawl beyond pan r (off it), on its floor. */
const rubenAcross = (w: CoopWorld) => body(w, "R").cx > 16.0 && body(w, "R").grounded && feet(w, "R") <= 13.01;
/** The role stands on the jury's desk (top 9, x 8-21). */
const onDesk = (r: Role) => (w: CoopWorld) => cond.standsAbove(r, 9)(w) && body(w, r).cx < 21.95;

/** Ruben climbs out of the project's notch onto the floor between the pans. */
const rubenBetween: Phase = { name: "Ruben climbs out of the project's notch onto the floor between the pans", do: { R: go(() => BETWEEN, 0.15) }, until: cond.near("R", BETWEEN, 0.2), timeout: 6 };


export const shortcuts: Record<string, CoopSolution> = {
  /**
   * Beat 2 alone: Ruben on pan r with only the project on pan l ties it, and the pan drops (20
   * cells/s) into its pit, 4 deep; he hops on the spot, leaning right. Without `hover` the project
   * raised the pan under him while he was in the air (he weighs nothing there) and he climbed into
   * the crawl at every size; with it he still weighs on the pan while he hops over it.
   */
  "Ruben hops across pan r with only the project on pan l": (n) => {
    const follow: Phase["do"] = { R: walk(14.0, { ...never, tol: 0.2 }) };
    // His neighbour follows him to the floor between the pans (no rope holding him up), off the project.
    follow[line(n)[1]!] = go(() => BETWEEN, 0.15);
    return [
      ...pousse(n),
      rubenBetween,
      { name: "Ruben walks onto pan r, his neighbour behind him: the pan drops with him", do: follow, until: (w) => feet(w, "R") > 16.95 - PAN_STOP, timeout: 6 },
      { name: "ATTEMPT: Ruben hops on the spot, leaning right, until he is in the crawl", do: { R: hopRight() }, until: rubenAcross, timeout: 10 },
      ...catapulte(n),
      ...hisse(n),
    ];
  },

  /**
   * The same with a run: Ruben runs onto pan r and jumps at once, leaning right (in the 1-high crawl
   * a jump rides along the ceiling for a moment). At 2.5 cells/s the pan sank slowly enough for him to
   * jump from its far end into the crawl (21 of 32 waits); at 20 cells/s it is gone under him before
   * he gets there, and a 3-wide pan is longer than the ride along the ceiling.
   */
  "Ruben runs across pan r and hops into the crawl": (n) => [
    ...pousse(n),
    rubenBetween,
    { name: "ATTEMPT: Ruben runs over pan r (it ties him and drops) and jumps", do: { R: runAndHop(13.3) }, until: rubenAcross, timeout: 6 },
    ...catapulte(n),
    ...hisse(n),
  ],

  /**
   * Beat 3 without the catapult: a tower on pad A. Ruben stands on it, 0.6 under the mouth's floor
   * (his head 0.3 over it), and the mouth is 1 high: his neighbour cannot step up onto his head, and
   * a hop there only rises 0.1 into the switch (which drops the question: Ruben, not steering, falls
   * back). With nobody on his head the best jump from pad A peaks at 10.6, the desk is at 9.
   */
  "a tower on pad A to the jury's desk": (n) => {
    const nb = line(n)[1]!;
    const c = catapulte(n);
    return [
      ...pousse(n),
      ...traverse(n),
      ...c.slice(0, n <= 4 ? 3 : 2),
      { name: `ATTEMPT: ${nb} hops right onto Ruben's head, then jumps from it for the desk`, do: { [nb]: climbAndJump() }, until: onDesk(nb), timeout: 6 },
      ...hisse(n),
    ];
  },

  /** Beat 3 without the catapult: Ruben's neighbour walks out of the mouth and jumps at once (coyote), steering for the desk. A jump peaks 3 above the crawl (10), a cell under the desk. */
  "a coyote jump from the mouth to the desk": (n) => {
    const nb = line(n)[1]!;
    return [
      ...pousse(n),
      ...traverse(n),
      ...catapulte(n).slice(0, n <= 4 ? 3 : 2),
      { name: `ATTEMPT: ${nb} jumps off the mouth's edge for the desk`, do: { [nb]: coyoteLeft() }, until: onDesk(nb), timeout: 3 },
      ...hisse(n),
    ];
  },

  // The traps (2026-12-01): careless moves that must fail by a death (the checker's output reads
  // « ... died (hazard) » in the ATTEMPT phase).

  /**
   * The pillar's top (x 23, top 8): Ruben, thrown, steers right instead of left. At the top of his
   * flight his feet clear the pillar's top by 0.1, he drifts onto it and its spikes kill him.
   */
  "Ruben steers right at the top of his flight": (n) => {
    const nb = line(n)[1]!;
    const c = catapulte(n);
    const k = c.findIndex((p) => p.name.startsWith("3. « Vas-y"));
    return [
      ...pousse(n),
      ...traverse(n),
      ...c.slice(0, k),
      { name: `ATTEMPT: « Vas-y ! »: ${nb} jumps into the switch, Ruben flies and steers right`, do: { [nb]: jumpUp(), R: seq(fly(23.8, 13), hold(1)) }, until: onDesk("R"), timeout: 4 },
      ...c.slice(k + 1),
      ...hisse(n),
    ];
  },

  /**
   * The jury's lamp (spikes under it over x 10-14, strip 5-5.45): on the way to the door Ruben takes
   * the step with a full jump instead of a hop; his head meets the spikes.
   */
  "a full jump onto the step under the jury's lamp": (n) => {
    const h = hisse(n);
    // First the team closes up on the desk behind Ruben, in chain order; then they follow him (a
    // taut link behind him would hold his jump back and down).
    const close: Phase["do"] = { R: go(() => 16.0, 0.15) };
    const attempt: Phase["do"] = { R: leapLeft(14.6) };
    line(n).slice(1).forEach((r, k) => {
      close[r] = go(() => 17.0 + 0.9 * k, 0.2);
      attempt[r] = go(() => 15.6 + 0.9 * k, 0.2);
    });
    return [
      ...pousse(n),
      ...traverse(n),
      ...catapulte(n),
      ...h.slice(0, -1),
      { name: "the team closes up on the desk behind Ruben", do: close, until: cond.all(cond.near("R", 16.0, 0.2), ...line(n).slice(1).map((r, k) => cond.near(r, 17.0 + 0.9 * k, 0.3))), timeout: 8 },
      { name: "ATTEMPT: Ruben runs left on the desk and takes the step with a full jump, the others behind him", do: attempt, until: (w) => body(w, "R").cx < 10.95 && body(w, "R").grounded, timeout: 4 },
      ...h.slice(-1),
    ];
  },
};

/** Run left and, once the centre is at or left of x, a full jump (still running left); never ends by itself. */
function leapLeft(x: number): Goal {
  let t0 = -1;
  return {
    label: `run left and leap at ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (t0 < 0 && b.cx <= x && b.grounded) t0 = c.t;
      const k = t0 < 0 ? -1 : c.t - t0;
      return BIT_LEFT | (k === 0 ? BIT_JUMP | BIT_JUMP_PRESS : k > 0 && k < 50 ? BIT_JUMP : 0);
    },
  };
}

// --- Recoveries: a mistake, then the way back, played to the end ---------------------------

/** True once the phase has run for `s` seconds (a fresh timer per phase that uses it). */
function timer(s: number): (w: CoopWorld) => boolean {
  let t0 = -1;
  return (w) => {
    if (t0 < 0) t0 = w.tick;
    return (w.tick - t0) * COOP_DT >= s;
  };
}

const question = (w: CoopWorld) => w.props.crates.find((c) => c.thing.char === "c")!;

/** The question is back on its shelf (`rack`, 1.5 s after it dropped) and the switch re-armed (its 0.3 s cooldown over). */
function reArmed(): Phase {
  return { name: "the question is back on its shelf, the switch re-armed", do: {}, until: (w) => question(w).atHome && w.props.active === "A" && w.props.switchCooldown === 0, timeout: 4 };
}

/** The friends line up again behind the project's notch (x 10.5 back), 0.85 apart, F0 at the back. */
function regroup(n: number): Phase {
  const fs = [...friends(n)].reverse(); // nb ... F0
  const d: Phase["do"] = {};
  fs.forEach((f, k) => (d[f] = go(() => 10.5 - 0.85 * k, 0.12)));
  return { name: "the friends line up again behind the project", do: d, until: cond.all(...fs.map((f, k) => cond.near(f, 10.5 - 0.85 * k, 0.2))), timeout: 10 };
}

/**
 * The question with the roles swapped: Ruben's neighbour, ahead of him in the crawl, walks onto pad A,
 * Ruben takes the mouth and jumps into the switch, the neighbour flies onto the desk and takes the key,
 * then he hauls Ruben up, and the others after them.
 */
function catapulteInverse(n: number): Phase[] {
  const order = line(n);
  const nb = order[1]!;
  const queue: Role[] = [nb, "R", ...order.slice(2)];
  const moveUp: Phase["do"] = { [nb]: walk(PAD_A, { drop: true, jump: "never", tol: 0.15 }) };
  queue.slice(1).forEach((r, k) => (moveUp[r] = go(() => spot(k), 0.2)));
  return [
    { name: `${nb} walks out of the mouth onto pad A, Ruben behind him takes the mouth`, do: moveUp, until: cond.all(cond.near(nb, PAD_A, 0.25), (w) => feet(w, nb) > 13.55, ...queue.slice(1).map((r, k) => cond.near(r, spot(k), 0.2))), timeout: 12 },
    { name: `« Vas-y ! »: Ruben jumps into the switch, the question falls, ${nb} flies onto the desk`, do: { R: jumpUp(), [nb]: fly(LANDING) }, until: cond.all(cond.standsAbove(nb, 9), (w) => body(w, nb).cx < 21.9), timeout: 6 },
    { name: `${nb} picks up the key`, do: { [nb]: walk(KEY, never) }, until: cond.keyTaken, timeout: 4 },
    ...hisse(n, queue),
  ];
}

/** Pan r down on its stop (tied or outweighed): its top 16.5, the project risen in its column. */
const bridgeDown = (w: CoopWorld) => w.props.balances[0]!.offset <= PAN_STOP + 0.01;
/** The role stands on the risen project (top 10.5, x 11) or rides it down into its notch. */
const onProjet = (r: Role) => (w: CoopWorld) => body(w, r).grounded && w.props.balances[0]!.loadL >= 3 && Math.abs(body(w, r).cx - ON_PROJET) < 0.45;

/**
 * Someone back onto the risen project: from the floor between the pans (x 12, under the project's
 * 4-high column) a jump lands on it, 2.5 over the floor; pan l carries 3 again, more than the
 * bridge counts (`cap` 2), so pan r comes back up flush with whoever is on it, and the project
 * sinks into its notch with the one on it.
 */
function backOnProjet(r: Role): Phase {
  return {
    name: `${r} jumps back onto the risen project: the bridge comes back up, the project sinks into its notch with ${r}`,
    do: { [r]: seq(jumpTo(ON_PROJET), walk(ON_PROJET, { ...never, tol: 0.1 })) },
    until: cond.all(projetDown, cond.near(r, ON_PROJET, 0.15), (w) => Math.abs(feet(w, r) - 14) < 0.05),
    timeout: 6,
  };
}

export const recoveries: Record<string, CoopSolution> = {
  /**
   * Beat 2 at 2 players, F0 too early (the skeptic's finding, wave D2b): F0 walks off the project
   * after Ruben while Ruben is still on the bridge. Pan r ties (2 against 2) and drops with Ruben
   * onto its stop, F0 falls in after him, and the project rises back into its column. Pan r's stop
   * leaves its pit 3.5 deep: Ruben alone cannot jump out (apex 13.5, the floor at 13), but F0 on
   * his head can (his jump is only stopped by the crawl's ceiling, feet 12.9). Ruben stands by the
   * pit's far wall, F0 climbs onto his head and jumps out forward into the crawl, then walks on and
   * hauls Ruben out forward (the 2-player forward haul, see the recovery « a friend crosses before
   * Ruben »); F0 is ahead of Ruben: he takes pad A and Ruben jumps into the switch. (Back towards
   * the project the rope to Ruben, in the pit, is too short for F0 to climb onto it.)
   */
  "F0 walks off the project behind Ruben (2 players): both drop, F0 climbs out by Ruben's head and hauls him out forward": (n) => {
    if (n > 2) return recoveries["F0 hops off the project while Ruben is on the bridge (3-5 players): F0 jumps back onto it"]!(n);
    return [
      ...pousse(n),
      ...traverse(n).slice(0, 2),
      {
        name: "Ruben hops over F0 and stops on pan r; F0 walks off the project after him: the bridge drops with both",
        do: { R: seq(hopOver(BETWEEN), go(() => 14.6, 0.1)), F0: when((w) => body(w, "R").cx > 13.8, go(() => 14.0, 0.2)) },
        until: cond.all(bridgeDown, (w) => feet(w, "R") > 16.4 && feet(w, "F0") > 15.5),
        timeout: 8,
      },
      { name: "Ruben walks to the pit's far wall; F0 climbs onto his head", do: { R: go(() => 15.55, 0.06), F0: mount("R") }, until: cond.all(cond.near("R", 15.55, 0.1), (w) => standsOn(w, 0, 1) && body(w, "F0").grounded), timeout: 8 },
      { name: "F0 jumps from Ruben's head out of the pit into the crawl", do: { F0: jumpTo(16.8) }, until: cond.all((w) => body(w, "F0").cx > 16.2, (w) => feet(w, "F0") <= 13.01), timeout: 4 },
      { name: "F0 walks on and hauls Ruben out of the pit forward", do: { F0: hold(1), R: hold(1) }, until: rubenAcross, timeout: 8 },
      ...catapulteInverse(n),
    ];
  },

  /**
   * Beat 2 at 3-5 players, F0 too early: Ruben is on the bridge, his neighbour queued on the floor
   * between the pans, and F0 hops off the project onto the neighbour's head. Pan l is down to the
   * project's 2, the bridge ties and drops with Ruben onto its stop, the project rises into its
   * column. F0, on his friend's head, jumps back onto it: the bridge brings Ruben back up and the
   * crossing goes on. (The bridge counts at most 2, so the friends behind Ruben never tie it while
   * F0 stays on the project; only the counterweight leaving does.)
   */
  "F0 hops off the project while Ruben is on the bridge (3-5 players): F0 jumps back onto it": (n) => {
    if (n === 2) return recoveries["F0 walks off the project behind Ruben (2 players): both drop, F0 climbs out by Ruben's head and hauls him out forward"]!(n);
    const nb = line(n)[1]!;
    const middle = line(n).slice(2, -1); // between nb and F0 (4-5 players)
    const queue: Phase["do"] = { R: seq(hopOver(BETWEEN), go(() => 14.6, 0.1)), [nb]: when((w) => body(w, "R").cx > 13.8, go(() => BETWEEN, 0.15)) };
    middle.forEach((r, j) => (queue[r] = when((w) => body(w, nb).cx > 12.1, go(() => 10.4 - 0.85 * j, 0.15))));
    return [
      ...pousse(n),
      ...traverse(n).slice(0, 2),
      { name: `Ruben hops over F0 and stops on pan r; ${nb} queues on the floor between the pans, the others behind the notch`, do: queue, until: cond.all(cond.near("R", 14.6, 0.15), cond.near(nb, BETWEEN, 0.2), ...middle.map((r, j) => cond.near(r, 10.4 - 0.85 * j, 0.25))), timeout: 8 },
      { name: `F0 hops off the project onto ${nb}'s head: the bridge drops with Ruben`, do: { F0: mount(nb) }, until: cond.all(bridgeDown, (w) => standsOn(w, 0, roleIndex(nb, n)) && body(w, "F0").grounded), timeout: 8 },
      backOnProjet("F0"),
      train(n, false),
      ...catapulte(n),
      ...hisse(n),
    ];
  },


  /**
   * Beat 2 out of order: Ruben's neighbour hops over him and crosses pan r alone (1 against the
   * project's 2: the bridge holds a friend), then Ruben steps on it with nobody on the project and
   * drops with it into the pit. At 2 players the neighbour, beyond the pit, walks on and hauls him out
   * of it forward (the rope pattern of the first levels; accepted, see the sheet); from 3 players F0
   * walks onto the project and the pan brings Ruben back up. Either way the neighbour is now ahead
   * of Ruben in the crawl: he takes pad A and Ruben jumps into the switch (the question throws the
   * neighbour; accepted, see the sheet).
   */
  "a friend crosses before Ruben (at 2 players Ruben then drops into the pit)": (n) => {
    const order = line(n);
    const nb = order[1]!;
    if (n === 2) {
      return [
        ...pousse(n),
        { name: "F0 hops over Ruben to the floor between the pans", do: { F0: hopOver(BETWEEN), R: hold(-1) }, until: cond.near("F0", BETWEEN, 0.3), timeout: 6 },
        { name: "F0 crosses pan r alone (the bridge holds a friend) into the crawl", do: { F0: go(() => 16.6), R: go(() => 12.1) }, until: cond.all(cond.near("F0", 16.6, 0.2), cond.near("R", 12.1, 0.3)), timeout: 8 },
        { name: "Ruben walks onto pan r, nobody on the project: it drops with him into the pit", do: { R: walk(14.5, { ...never, tol: 0.2 }) }, until: (w) => feet(w, "R") > 16.95 - PAN_STOP, timeout: 6 },
        { name: "F0 walks on and hauls Ruben out of the pit forward", do: { F0: hold(1), R: hold(1) }, until: rubenAcross, timeout: 8 },
        ...catapulteInverse(n),
      ];
    }
    // From 3 players, F0 on the project as planned: nb hops over Ruben and crosses first. Ruben
    // follows him past pan r into the crawl's 2-high stretch (x 16-20), the next one in the chain
    // steps onto pan r behind him (at 3 players F0 himself, off the project), and nb hops back over
    // Ruben: the queue is in chain order again, Ruben at the front, and the plan goes on.
    const third = order[2]!; // nb's other neighbour (F0 at 3 players)
    const middle = order.slice(3, -1); // between third and F0 (5 players: F1)
    const close: Phase["do"] = { R: go(() => 12.6, 0.1), [nb]: go((w) => Math.min(16.4, body(w, third).cx + 5.3), 0.1) };
    if (n >= 4) close[third] = go(() => 11.1, 0.1);
    middle.forEach((r, k) => (close[r] = go(() => 10.25 - 0.85 * k, 0.12)));
    const past: Phase["do"] = { R: go(() => 16.5, 0.08), [nb]: go((w) => Math.min(17.6, body(w, "R").cx + LEASH), 0.1) };
    const onPan: Phase["do"] = { R: go(() => 17.55, 0.1), [nb]: go((w) => Math.min(18.5, body(w, third).cx + 5.0), 0.1), [third]: go(() => 15.0, 0.12) };
    middle.forEach((r) => (onPan[r] = go(() => 12.5, 0.12)));
    return [
      ...pousse(n),
      ...traverse(n).slice(0, 2),
      { name: `${nb} hops over Ruben to the floor between the pans`, do: { [nb]: hopOver(BETWEEN) }, until: cond.near(nb, BETWEEN, 0.3), timeout: 6 },
      { name: `${nb} crosses pan r first (the bridge holds), the others close up`, do: close, until: cond.all(cond.near("R", 12.6, 0.15), (w) => body(w, nb).cx > 15.95, ...(n >= 4 ? [(w: CoopWorld) => body(w, third).cx > 10.9 && body(w, third).grounded] : [])), timeout: 10 },
      { name: `Ruben follows ${nb} past pan r`, do: past, until: cond.all(cond.near("R", 16.5, 0.12), (w) => body(w, nb).cx > 17.2), timeout: 8 },
      { name: `${third} steps onto pan r behind Ruben, ${nb} moves on`, do: onPan, until: cond.all(cond.near("R", 17.55, 0.15), cond.near(nb, 18.5, 0.2), cond.near(third, 15.0, 0.2)), timeout: 10 },
      { name: `${nb} hops back over Ruben: Ruben at the front again`, do: { [nb]: hopOver(16.6) }, until: cond.all(cond.near(nb, 16.6, 0.4), (w) => body(w, nb).cx < body(w, "R").cx), timeout: 6 },
      // Under the 2-high ceiling the hop can end on Ruben's head: he steps down behind him.
      { name: `${nb} steps down behind Ruben`, do: { [nb]: go(() => 16.5, 0.12) }, until: (w) => body(w, nb).grounded && feet(w, nb) > 12.99 && body(w, nb).cx < body(w, "R").cx - 0.6, timeout: 4 },
      train(n, false),
      ...catapulte(n),
      ...hisse(n),
    ];
  },


  /**
   * Beat 2, Ruben too early: he walks onto pan r before anyone stands on the project; it ties him and
   * drops into its pit (4 deep, no way out alone), and pan l, level again, lifts the project back to
   * the start room's ceiling (nobody can stand on it there). The friends, behind it, walk back: the
   * rope (through the project) hauls Ruben up the pit's wall onto the floor between the pans; off pan
   * r, the project wins again and sinks into its notch. Then the crossing as planned.
   */
  "Ruben steps onto pan r before anyone stands on the project": (n) => {
    const back: Phase["do"] = { R: hold(-1) };
    friends(n).forEach((f) => (back[f] = hold(-1)));
    return [
      ...pousse(n),
      rubenBetween,
      { name: "Ruben walks onto pan r, nobody on the project: the pan drops with him, the project rises back", do: { R: walk(14.0, { ...never, tol: 0.2 }) }, until: (w) => feet(w, "R") > 15.0 && w.props.balances[0]!.offset < PAN_STOP + 0.01, timeout: 6 },
      { name: "a moment in the pit", do: {}, until: timer(1.5), timeout: 3 },
      { name: "the friends walk back and haul Ruben out of the pit onto the floor between the pans", do: back, until: (w) => body(w, "R").cx < 12.95 && body(w, "R").grounded && feet(w, "R") <= 13.01, timeout: 10 },
      { name: "off pan r, the project sinks into its notch again", do: {}, until: projetDown, timeout: 3 },
      ...(n >= 4 ? [regroup(n)] : []),
      { name: "F0 over the heads (or straight) onto the project", do: { F0: n >= 4 ? seq(mount("F1"), walk(ON_PROJET, { ...never, tol: 0.1 })) : walk(ON_PROJET, { tol: 0.1 }) }, until: cond.all(cond.near("F0", ON_PROJET, 0.15), (w) => Math.abs(feet(w, "F0") - 14) < 0.05), timeout: 8 },
      train(n, false),
      ...catapulte(n),
      ...hisse(n),
    ];
  },

  /**
   * Beat 3, the shot missed (Ruben does not steer): he falls back onto pad A, the question bounces
   * under 1.5 on pad B (no endless seesaw), and 1.5 s after it dropped it is back on its shelf, the
   * switch re-armed. The neighbour, still in the mouth, jumps into the switch again: Ruben flies.
   */
  "Ruben misses the desk: the question comes back, the shot again": (n) => {
    const nb = line(n)[1]!;
    const upToShot = catapulte(n).filter((p) => !p.name.startsWith("3. « Vas-y") && !p.name.startsWith("3. Ruben picks"));
    return [
      ...pousse(n),
      ...traverse(n),
      ...upToShot,
      { name: `${nb} jumps into the switch; Ruben does not steer and falls back onto pad A`, do: { [nb]: jumpUp() }, until: cond.all(timer(1), (w) => body(w, "R").grounded && feet(w, "R") > 13.2), timeout: 4 },
      reArmed(),
      ...catapulte(n).slice(-2),
      ...hisse(n),
    ];
  },

  /**
   * Beat 3, too early (the skeptic's case a): Ruben, waiting in the mouth for the queue, hops once:
   * his head hits the switch and the question falls onto the empty seesaw. 1.5 s later it is back
   * on its shelf, the switch re-armed; the plan goes on.
   */
  "Ruben hops in the mouth: the question falls early and comes back": (n) => {
    const c = catapulte(n);
    const k = c.findIndex((p) => p.name.startsWith("3. Ruben walks out"));
    return [
      ...pousse(n),
      ...traverse(n),
      ...c.slice(0, k),
      { name: "Ruben hops in the mouth: his head hits the switch, the question falls onto the empty seesaw", do: { R: jumpUp() }, until: (w) => !question(w).atHome, timeout: 2 },
      reArmed(),
      ...c.slice(k),
      ...hisse(n),
    ];
  },

  /**
   * Beat 3, Ruben jumps on « Vas-y ! » (the skeptic's case c): he is in the air when the question
   * lands, so it throws nobody (he lands back on pad A). It comes back 1.5 s later; this time he
   * keeps still.
   */
  "Ruben jumps on « Vas-y ! »: the question throws nobody and comes back": (n) => {
    const nb = line(n)[1]!;
    const c = catapulte(n);
    const k = c.findIndex((p) => p.name.startsWith("3. « Vas-y"));
    return [
      ...pousse(n),
      ...traverse(n),
      ...c.slice(0, k),
      { name: `${nb} jumps into the switch, Ruben jumps at the same time`, do: { [nb]: jumpUp(), R: jumpUp() }, until: cond.all(timer(1), (w) => body(w, "R").grounded && feet(w, "R") > 13.2), timeout: 4 },
      reArmed(),
      ...c.slice(k),
      ...hisse(n),
    ];
  },

  /**
   * Beat 2 out of order and never put back (3-5 players, the skeptic's third finding): a friend
   * crosses before Ruben and the team does not reorder, so that friend takes pad A, Ruben the mouth,
   * and the friend flies onto the desk and takes the key. Hauling Ruben up the shaft from there jams
   * (his other link drags the next friend into the mouth under Ruben). Instead Ruben walks onto pad A,
   * the next friend takes the mouth, and once the question is back it throws Ruben up too.
   */
  "a friend flies first and the team never reorders (3-5 players): the question comes back for Ruben": (n) => {
    if (n === 2) return recoveries["a friend crosses before Ruben (at 2 players Ruben then drops into the pit)"]!(n);
    const order = line(n);
    const nb = order[1]!;
    const queue: Role[] = [nb, "R", ...order.slice(2)];
    const rec = recoveries["a friend crosses before Ruben (at 2 players Ruben then drops into the pit)"]!(n);
    const k = rec.findIndex((p) => p.name.includes("hops back over Ruben"));
    // Everyone across in the queue's order (nb, Ruben, then the others), nb at the mouth.
    const close: Phase["do"] = {};
    queue.forEach((r, j) => (close[r] = go((w) => (j === 0 ? spot(0) : Math.min(spot(j), body(w, queue[j - 1]!).cx - 0.85)), 0.12)));
    const inverse = catapulteInverse(n);
    const kHaul = inverse.findIndex((p) => p.name.startsWith("4."));
    const next = order[2]!;
    const second: Phase["do"] = { R: walk(PAD_A, { drop: true, jump: "never", tol: 0.15 }), [nb]: go(() => 21.4, 0.1) };
    order.slice(2).forEach((r, j) => (second[r] = go(() => spot(j), 0.2)));
    return [
      ...rec.slice(0, k),
      { name: "the rest crosses behind Ruben, nobody reorders", do: close, until: cond.all(...queue.map((r, j) => cond.near(r, spot(j), 0.25))), timeout: 20 },
      ...inverse.slice(0, kHaul),
      { name: `Ruben walks onto pad A, ${next} takes the mouth`, do: second, until: cond.all(cond.near("R", PAD_A, 0.25), (w) => feet(w, "R") > 13.55, ...order.slice(2).map((r, j) => cond.near(r, spot(j), 0.2))), timeout: 10 },
      reArmed(),
      { name: `« Vas-y ! »: ${next} jumps into the switch, the question throws Ruben onto the desk`, do: { [next]: jumpUp(), R: fly(20.0) }, until: cond.all(cond.standsAbove("R", 9), (w) => body(w, "R").cx < 21.9), timeout: 6 },
      ...hisse(n, queue),
    ];
  },
};
