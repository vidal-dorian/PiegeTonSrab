/**
 * Bot solution of "Soutenance 2/3 · Les questions du jury" (coop10b.ts) (draft).
 */
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import { cond, enter, friends, hold, mount, roleIndex, seq, walk, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_MOVEMENT } from "../coopTuning";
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

/** Low rooms where a body may jump (the start room and the room after pan r); never in pan r's crawl or the mouth. */
function mayJump(x: number): boolean {
  return x < 12.95;
}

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
      if (!b.grounded || bits === 0 || !mayJump(b.cx)) {
        stuck = 0;
        return bits;
      }
      stuck = Math.abs(b.vx) < 0.5 ? stuck + 1 : 0;
      if (stuck >= 8) {
        stuck = 0;
        held = 50;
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
/** The crawl after pan r (x 15-16, 1 high, floor top 13); the mouth (x 17, switch above); pad A (x 18). */
const MOUTH = 17.5;
const PAD_A = 18.5;
/** The jury's desk (top 9, x 8-17): where Ruben lands, the key (x 16), the door (x 9). */
const LANDING = 17.0;
const KEY = 16.5;
/** The leash: a body ahead keeps within this of its rope neighbour behind (along the floor). */
const LEASH = 4.2;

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
  // The crossing train: Ruben first, then his neighbour ... F1; nobody steps on pan r while Ruben is
  // on it (he would tie the project and F0), each within the leash of the one behind.
  const train: Phase["do"] = {};
  const crossers = order.slice(0, -1);
  const targets = crossers.map((_, k) => (w: CoopWorld) => Math.min(spot(k), body(w, order[k + 1]!).cx + LEASH));
  crossers.forEach((r, k) => {
    const leash = targets[k]!;
    if (r === "R") train[r] = seq(hopOver(BETWEEN), go(leash));
    else train[r] = go((w) => (body(w, "R").cx < 15.45 ? Math.min(leash(w), BETWEEN) : leash(w)));
  });
  phases.push({
    name: "2. Ruben hops over F0 and crosses pan r first, the others after him in chain order",
    do: train,
    until: (w) => crossers.every((r, k) => body(w, r).cx > 14.9 && body(w, r).grounded && Math.abs(body(w, r).cx - targets[k]!(w)) < 0.3),
    timeout: 25,
  });
  return phases;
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
    { name: "3. Ruben walks out of the mouth onto pad A", do: { R: moveUp.R! }, until: cond.all(cond.near("R", PAD_A, 0.25), (w) => feet(w, "R") > 15.5), timeout: 8 },
    { name: `3. the queue moves up, F0 crosses last, ${nb} takes the mouth`, do: moveUp, until: cond.all(...order.slice(1).map((r, k) => cond.near(r, spot(k), 0.2))), timeout: 12 },
    { name: `3. « Vas-y ! »: ${nb} jumps into the switch, the question falls, Ruben flies onto the desk`, do: { [nb]: jumpUp(), R: fly(LANDING) }, until: cond.all(cond.standsAbove("R", 9), (w) => body(w, "R").cx < 17.9), timeout: 6 },
    { name: "3. Ruben picks up the key", do: { R: walk(KEY, never) }, until: cond.keyTaken, timeout: 4 },
  ];
}

/** The end: Ruben hauls his neighbour up, the two of them the next one, ... F0 last; everyone through the door. */
function hisse(n: number): Phase[] {
  const order = line(n);
  const phases: Phase[] = [];
  for (let j = 1; j < order.length; j++) {
    const h = order[j]!;
    const up = order.slice(0, j);
    const d: Phase["do"] = { [h]: hold(1) };
    // The ones up walk left (the last one up, h's neighbour, hauls); the next ones follow to the mouth.
    up.forEach((r, k) => (d[r] = walk(12.8 - 0.85 * (j - 1 - k), never)));
    order.slice(j + 1).forEach((r, k) => (d[r] = walk(MOUTH - 0.85 * (k + 1), never)));
    phases.push({ name: `4. ${up[up.length - 1]} hauls ${h} up onto the desk`, do: d, until: cond.all(cond.standsAbove(h, 9), (w) => body(w, h).cx < 17.9), timeout: 12 });
  }
  phases.push({ name: "4. everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 30 });
  return phases;
}

export const solution: CoopSolution = (n) => [...pousse(n), ...traverse(n), ...catapulte(n), ...hisse(n)];
