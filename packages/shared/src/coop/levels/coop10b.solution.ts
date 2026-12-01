/**
 * Bot solution of "Soutenance 2/3 · Les questions du jury" (coop10b.ts): the plan at 2-5 players,
 * the shortcuts that must fail and the recoveries that must finish (docs/coop-levels/coop10b.md).
 */
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import { cond, enter, friends, hold, idle, roleIndex, seq, standsOn, wait, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT, COOP_MOVEMENT } from "../coopTuning";
import type { CoopWorld } from "../world";

// --- Helpers ---------------------------------------------------------------------------------

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const feet = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;
const never = { jump: "never" as const };
const crate = (char: string) => (w: CoopWorld) => w.props.crates.find((c) => c.thing.char === char)!;
const draft = crate("p");
const annexe = crate("A");
const projet = crate("P");
const question = crate("c");
const gateOpen = (char: string) => (w: CoopWorld) => w.props.gates.some((g) => g.thing.char === char && g.open);
/** The chain in walking order, front first: Ruben, his neighbour, ..., F0. */
const line = (n: number): Role[] => ["R", ...[...friends(n)].reverse()];

/** Holds once `seconds` have passed since the phase's first check. */
function timer(seconds: number): (w: CoopWorld) => boolean {
  let t0 = -1;
  return (w) => {
    if (t0 < 0) t0 = w.tick;
    return (w.tick - t0) * COOP_DT >= seconds;
  };
}

/**
 * Walk to a target that can move (`at` is read every step), hopping over a blocker after 8 stuck
 * steps unless `noHop`.
 */
function go(at: (w: CoopWorld) => number, tol = 0.15, noHop = false): Goal {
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
      if (noHop || !b.grounded || bits === 0) {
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

/** Pursue `before` (e.g. hold a place) until `c` first holds, then `after`. */
function until(c: (w: CoopWorld) => boolean, before: Goal, after: Goal): Goal {
  let t0 = -1;
  return {
    label: `${before.label} until … ${after.label}`,
    step(ctx) {
      if (t0 < 0 && c(ctx.w)) t0 = ctx.t;
      return t0 < 0 ? before.step(ctx) : after.step({ w: ctx.w, i: ctx.i, t: ctx.t - t0 });
    },
    done: (ctx) => t0 >= 0 && after.done?.({ w: ctx.w, i: ctx.i, t: ctx.t - t0 }) === true,
  };
}

/** Like `go`, but never pushes a crate: with one right ahead in its row, it jumps over it (and only then, with `onlyCrates`). */
function goOver(at: (w: CoopWorld) => number, tol = 0.2, onlyCrates = false): Goal {
  const g = go(at, tol, onlyCrates);
  let held = 0;
  return {
    label: "go over crates",
    step(c) {
      const b = c.w.bodies[c.i]!;
      const bits = g.step(c);
      if (held > 0) {
        held--;
        return bits | BIT_JUMP;
      }
      const dir = bits & BIT_RIGHT ? 1 : bits & BIT_LEFT ? -1 : 0;
      if (!dir || !b.grounded) return bits;
      const ahead = c.w.props.crates.some((k) => {
        const gap = dir > 0 ? k.x - (b.x + b.width) : b.x - (k.x + k.w);
        return gap > -0.1 && gap < 0.5 && k.y < b.y + b.height - 0.05 && k.y + k.h > b.y + 0.05;
      });
      if (!ahead) return bits;
      held = 50;
      return bits | BIT_JUMP | BIT_JUMP_PRESS;
    },
    done: (c) => g.done!(c),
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
function fly(x: number, above: number): Goal {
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

/**
 * Everyone over an obstacle in walking order (front first): each one walks to its spot `to(k)`,
 * hopping when blocked, but only once the one in front of it is over (a queue, not a pile).
 */
function hopAll(order: Role[], to: (k: number) => number, past: number): Phase["do"] {
  const d: Phase["do"] = {};
  order.forEach((r, k) => {
    const ahead = order[k - 1];
    const g = go(() => to(k), 0.2);
    d[r] = ahead ? when((w) => body(w, ahead).cx > past && body(w, ahead).grounded, g) : g;
  });
  return d;
}

// --- Places (x of body centres; feet heights are floor tops, y down) ----------------------------

/** Beat 1: plate a (x 7-8, exactly 2) behind the draft, which starts on plate b (x 11); crate stops at x 6 and 15; the door at x 20. */
const DRAFT_STOP_RIGHT = 14;
const DRAFT_ON_A = 7;
/** Right of the draft at its right stop: Ruben next to it, the friends beyond (x 15-19). */
const RIGHT_OF_DRAFT = (k: number) => 15.45 + 0.85 * k;
/** After the push Ruben stands on plate a's right cell; the friends hop back over him to these spots. */
const BEHIND_R = (k: number) => 6.3 - 0.95 * k;
/** Off plates a and b, Ruben in front. */
const OFF_A = (k: number) => 16.0 - 0.85 * k;
/** Right of Ruben after the push, before the friends hop back over him. */
const SPREAD = (k: number) => 9.2 + 0.9 * k;
/** Beat 2: pan k (x 24-25; Ruben on its left cell, the crate stops on its right one), the bridge n (x 26-27), the crate's home x 28 (stop at 29). */
const ON_K = 24.4;
const CRATE_ON_K = 25;
const PAST_CRATE = 29.65;
/** Where the neighbour waits after the push (his rope back to the team behind Ruben), Ruben then just left of him. */
const FAR_NB = 29.1;
/** Beat 3: the bridge r (x 35-36), a floor cell (x 37), the jury's pan l (x 38-42, the jury at x 42). */
const BEFORE_R = 34.4;
const NB_ON_L = 38.7;
const R_FLOOR = 37.5;
const NB_BACK = 36.0;
const R_ON_L = 40.8;
const L_SPOT = (k: number) => 39.95 - 0.85 * k;
/** Beat 4: the timer plate t (x 49-54), the project (x 57), the mouth (last floor cell x 76), the bridge (x 77-83). */
const T_SPOT = (k: number) => 53.5 - k;
const MOUTH_CRATE = 76.25;
const ACROSS = 84.5;
/** Beat 5: the room under the desk (x 90-94, plate H), the mouth (x 95, plate M), pad A (x 96). */
const CRATE_STOP = 90;
const MOUTH = 95.5;
const PAD_A = 96.5;
const LANDING = 95.0;
const KEY = 94.5;
/** On plate H, behind the project: the neighbour nearest the mouth, then 0.85 apart. */
const H_SPOT = (k: number) => 94.3 - 0.85 * k;
/** The hauls: the ones up walk left on the desk (top 10) to here. */
const HAUL_TO = 88;
/** Beat 6 (on the desk): plate g (x 73-77), the spikes (x 78-79), two free cells (x 80-81), plate e (x 82-86). */
const SPIKES_EDGE = 80.9;
const E_SPOT = (k: number) => 82.5 + 0.85 * k;
/** Ruben first stops on g's right end (his rope to the friend on e), then makes room at its left end. */
const G_FIRST = 77.4;
const G_RUBEN = 73.5;
const G_SPOT = (k: number) => 74.35 + 0.85 * k;
/** Beat 7: plate x (x 67-71, exactly W-1), the saw (x 64-65), the door (x 58). */
/** On plate x, the last one at its right end, next to the friend left off it (slack rope: a taut one drags him onto x). */
const X_SPOT = (k: number, n: number) => 70.6 - 0.85 * (n - 2 - k);
const OFF_X = 72.5;
const DOOR = 58.5;

// --- Phases ----------------------------------------------------------------------------------

/**
 * Beat 1: walking right pushes the draft off plate b, away from plate a; everyone over it, Ruben
 * next to it, and he pushes it back left onto plate a (exactly 2 once he steps off): the door opens.
 */
function pesee(n: number): Phase[] {
  const order = line(n);
  const follow: Phase["do"] = { R: hold(1) };
  order.slice(1).forEach((r, k) => (follow[r] = go((w) => body(w, "R").cx - 0.85 * (k + 1), 0.2, true)));
  const over = hopAll(order, (k) => RIGHT_OF_DRAFT(k), DRAFT_STOP_RIGHT + 1.1);
  const back: Phase["do"] = { R: hold(-1) };
  order.slice(1).forEach((r, k) => (back[r] = go((w) => body(w, "R").cx + 0.85 * (k + 1), 0.2, true)));
  // The friends hop back over Ruben (nearest first), so that he walks in front again.
  const fs = order.slice(1);
  const behind: Phase["do"] = {};
  fs.forEach((r, k) => {
    const g = seq(hopOver(BEHIND_R(k)), go(() => BEHIND_R(k), 0.15, true));
    // Waiting, each one queues right behind Ruben (the next to hop nearest him).
    const queueSpot = (w: CoopWorld) => body(w, "R").cx + 0.95 + 0.85 * (k - fs.filter((f) => body(w, f).cx < body(w, "R").cx).length);
    behind[r] = k === 0 ? g : until((w) => body(w, fs[k - 1]!).cx < BEHIND_R(k - 1) + 0.3 && body(w, fs[k - 1]!).grounded, go(queueSpot, 0.2), g);
  });
  const spread: Phase["do"] = {};
  fs.forEach((r, k) => (spread[r] = goOver(() => SPREAD(k), 0.2, true)));
  const off: Phase["do"] = {};
  order.forEach((r, k) => (off[r] = goOver(() => OFF_A(k), 0.2, k > 0)));
  return [
    { name: "1. walking right, Ruben pushes the draft off plate b to its stop: plate a stays empty", do: follow, until: (w) => draft(w).x >= DRAFT_STOP_RIGHT - 1e-6, timeout: 10 },
    { name: "1. everyone over the draft, Ruben next to it", do: over, until: cond.all(...order.map((r, k) => cond.near(r, RIGHT_OF_DRAFT(k), 0.25))), timeout: 15 },
    { name: "1. Ruben pushes the draft back left onto plate a", do: back, until: (w) => draft(w).x <= DRAFT_ON_A + 1e-6, timeout: 12 },
    { name: "1. the friends spread out behind Ruben (nobody on a head)", do: spread, until: cond.all(...fs.map((r, k) => cond.near(r, SPREAD(k), 0.25))), timeout: 8 },
    { name: "1. the friends hop back over Ruben", do: behind, until: cond.all(...fs.map((r, k) => cond.near(r, BEHIND_R(k), 0.25)), (w) => fs.every((r) => feet(w, r) > 13.99)), timeout: 15 },
    { name: "1. everyone off plate a, Ruben in front: exactly 2, the door opens", do: off, until: cond.all(gateOpen("G"), ...order.map((r, k) => cond.near(r, OFF_A(k), 0.25))), timeout: 10 },
  ];
}

/**
 * Beat 2: Ruben stands on pan k (the counterweight), his neighbour crosses the bridge, gets behind
 * the crate on the far side and pushes it back onto k; then Ruben crosses, the neighbour steps
 * back behind him, and the others cross.
 */
function annexes(n: number): Phase[] {
  const order = line(n);
  const nb = order[1]!;
  const toK: Phase["do"] = { R: go(() => ON_K, 0.12) };
  order.slice(1).forEach((r, k) => (toK[r] = goOver(() => ON_K - 0.85 * (k + 1), 0.2)));
  const queue: Phase["do"] = {};
  // One at a time over the crate on k: each waits until the one ahead of him is past it.
  order.forEach((r, k) => {
    const g = goOver(() => BEFORE_R - 0.85 * k, 0.2, true);
    queue[r] = k < 2 ? g : until((w) => body(w, order[k - 1]!).cx > 27 && body(w, order[k - 1]!).grounded, idle(), g);
  });
  return [
    { name: "2. through the door: Ruben onto pan k, the others behind him", do: toK, until: cond.all(...order.map((r, k) => cond.near(r, ON_K - 0.85 * k, 0.25))), timeout: 15 },
    { name: `2. ${nb} hops over Ruben, crosses the bridge and gets behind the crate`, do: { [nb]: go(() => PAST_CRATE, 0.15), R: go(() => ON_K, 0.1, true) }, until: cond.all(cond.near(nb, PAST_CRATE, 0.2), (w) => feet(w, nb) > 13.99), timeout: 10 },
    { name: `2. ${nb} pushes the crate back over the bridge onto pan k`, do: { [nb]: hold(-1), R: go(() => ON_K - 0.1, 0.1, true) }, until: (w) => annexe(w).x <= CRATE_ON_K + 1e-6, timeout: 8 },
    { name: `2. ${nb} back onto the far floor`, do: { [nb]: go(() => FAR_NB, 0.15, true), R: go(() => ON_K - 0.1, 0.1, true) }, until: cond.near(nb, FAR_NB, 0.2), timeout: 6 },
    { name: "2. Ruben hops over the crate and crosses", do: { R: goOver(() => FAR_NB - 0.9, 0.15) }, until: cond.near("R", FAR_NB - 0.9, 0.2), timeout: 8 },
    { name: `2. ${nb} hops back over Ruben`, do: { [nb]: seq(hopOver(FAR_NB - 1.9), go(() => FAR_NB - 1.9, 0.15, true)), R: go(() => FAR_NB - 0.9, 0.1, true) }, until: cond.all(cond.near(nb, FAR_NB - 1.9, 0.2), (w) => body(w, nb).cx < body(w, "R").cx - 0.6), timeout: 6 },
    { name: "2. the others cross over the crate; everyone up to the next bridge, Ruben in front", do: queue, until: cond.all(...order.map((r, k) => cond.near(r, BEFORE_R - 0.85 * k, 0.25))), timeout: 20 },
  ];
}

/** Beat 3: the neighbour crosses the bridge r first and stands on the jury's pan; then Ruben; then he steps back behind Ruben. */
function balance(n: number): Phase[] {
  const order = line(n);
  const nb = order[1]!;
  const fs = order.slice(1);
  const rest: Phase["do"] = {};
  fs.forEach((r, k) => (rest[r] = go(() => L_SPOT(k), 0.15, true)));
  return [
    { name: `3. ${nb} hops over Ruben`, do: { [nb]: hopOver(BEFORE_R + 0.9) }, until: (w) => body(w, nb).cx > body(w, "R").cx + 0.5 && body(w, nb).grounded, timeout: 6 },
    { name: `3. ${nb} crosses alone and stands on the jury's pan`, do: { [nb]: go(() => NB_ON_L, 0.15, true) }, until: cond.near(nb, NB_ON_L, 0.2), timeout: 6 },
    { name: "3. Ruben crosses alone, onto the floor cell before the jury's pan", do: { R: go(() => R_FLOOR, 0.15, true) }, until: cond.near("R", R_FLOOR, 0.2), timeout: 6 },
    { name: `3. ${nb} hops back over Ruben onto the bridge`, do: { [nb]: seq(hopOver(NB_BACK), go(() => NB_BACK, 0.15, true)) }, until: cond.near(nb, NB_BACK, 0.2), timeout: 6 },
    { name: "3. Ruben onto the jury's pan: now it holds anyone", do: { R: go(() => R_ON_L, 0.15, true) }, until: cond.near("R", R_ON_L, 0.2), timeout: 6 },
    { name: "3. the others cross onto the jury's pan behind Ruben", do: rest, until: cond.all(...fs.map((r, k) => cond.near(r, L_SPOT(k), 0.25))), timeout: 12 },
  ];
}

/** Beat 4: the project to the mouth first; everyone on the timer; then the project across in time. */
function minuterie(n: number): Phase[] {
  const order = line(n);
  const toMouth: Phase["do"] = { R: go((w) => (projet(w).x >= MOUTH_CRATE ? body(w, "R").cx : 99), 0.2) };
  order.slice(1).forEach((r, k) => (toMouth[r] = go((w) => body(w, "R").cx - 0.85 * (k + 1), 0.3)));
  const onT: Phase["do"] = {};
  order.forEach((r, k) => (onT[r] = go(() => T_SPOT(k), 0.2)));
  const rush: Phase["do"] = { R: hold(1) };
  order.slice(1).forEach((r, k) => (rush[r] = go((w) => body(w, "R").cx - 0.85 * (k + 1), 0.3, true)));
  return [
    { name: "4. Ruben pushes the project up to the bridge's mouth", do: toMouth, until: (w) => projet(w).x >= MOUTH_CRATE, timeout: 20 },
    { name: "4. everyone back onto the timer plate", do: onT, until: cond.all(...order.map((r, k) => cond.near(r, T_SPOT(k), 0.25))), timeout: 15 },
    { name: "4. off the plate: Ruben runs to the project and pushes it over the bridge in time", do: rush, until: (w) => projet(w).x >= CRATE_STOP - 1e-6 && w.bodies.every((b) => b.cx > ACROSS && b.grounded), timeout: 15 },
  ];
}

/** Beat 5: the project on plate H with the friends, the neighbour in the mouth, Ruben on pad A. */
function catapulte(n: number): Phase[] {
  const order = line(n);
  const nb = order[1]!;
  const over: Phase["do"] = hopAll(order, (k) => (k === 0 ? CRATE_STOP + 2.5 : H_SPOT(k - 1)), CRATE_STOP + 1.4);
  over.R = seq(hopOver(CRATE_STOP + 2.5), walk(PAD_A, { drop: true, jump: "never", tol: 0.15 }));
  return [
    {
      name: "5. Ruben hops over the project and steps down onto pad A; the others hop over it onto plate H",
      do: over,
      until: cond.all(cond.near("R", PAD_A, 0.25), (w) => feet(w, "R") > 14.55, ...order.slice(1).map((r, k) => cond.near(r, H_SPOT(k), 0.25))),
      timeout: 14,
    },
    { name: `5. ${nb} steps into the mouth: the question falls, Ruben flies onto the desk`, do: { [nb]: go(() => MOUTH, 0.15, true), R: fly(LANDING, 11.2) }, until: cond.all(cond.standsAbove("R", 10), (w) => body(w, "R").cx < 95.9), timeout: 8 },
    { name: "5. Ruben picks up the key", do: { R: walk(KEY, never) }, until: cond.keyTaken, timeout: 4 },
  ];
}

/** Ruben hauls his neighbour up, the two of them the next one, ... F0 last. */
function hisse(n: number): Phase[] {
  const order = line(n);
  const phases: Phase[] = [];
  for (let j = 1; j < order.length; j++) {
    const h = order[j]!;
    const up = order.slice(0, j);
    const d: Phase["do"] = { [h]: hold(1) };
    up.forEach((r, k) => (d[r] = walk(HAUL_TO - 0.85 * (j - 1 - k), never)));
    order.slice(j + 1).forEach((r, k) => (d[r] = go(() => MOUTH - 1 - 0.85 * k, 0.3, true)));
    phases.push({ name: `5. ${order[j - 1]} hauls ${h} up onto the desk`, do: d, until: cond.all(cond.standsAbove(h, 10), (w) => body(w, h).cx < 96.2), timeout: 12 });
  }
  return phases;
}

/** Beat 6: the friends hold plate e (all of them), Ruben crosses the spikes onto plate g and holds it for them; the door. */
function relais(n: number): Phase[] {
  const order = line(n);
  const fs = order.slice(1);
  const onE: Phase["do"] = { R: go(() => SPIKES_EDGE, 0.12, true) };
  fs.forEach((r, k) => (onE[r] = go(() => E_SPOT(k), 0.15, true)));
  const cross: Phase["do"] = { R: go(() => G_RUBEN, 0.15, true) };
  fs.forEach((r, k) => (cross[r] = go(() => G_SPOT(k), 0.15, true)));
  return [
    { name: "6. the friends onto plate e, Ruben at the spikes' edge", do: onE, until: cond.all(cond.near("R", SPIKES_EDGE, 0.15), ...fs.map((r, k) => cond.near(r, E_SPOT(k), 0.2))), timeout: 15 },
    { name: "6. the spikes go: Ruben crosses onto plate g", do: { R: go(() => G_FIRST, 0.15, true) }, until: cond.near("R", G_FIRST, 0.2), timeout: 6 },
    { name: "6. Ruben holds plate g: the friends cross", do: cross, until: cond.all(cond.near("R", G_RUBEN, 0.2), ...fs.map((r, k) => cond.near(r, G_SPOT(k), 0.2))), timeout: 12 },
  ];
}

/** Beat 7: everyone but the last friend on plate x (exactly W-1): the saw goes up; then through the door before it comes back. */
function scie(n: number): Phase[] {
  const order = line(n);
  const on = order.slice(0, -1);
  const last = order[order.length - 1]!;
  const d: Phase["do"] = { [last]: go(() => OFF_X, 0.15, true) };
  on.forEach((r, k) => (d[r] = go(() => X_SPOT(k, n), 0.15, true)));
  const sawUp = (w: CoopWorld) => w.props.saws[0]!.p >= 1 - 1e-6;
  return [
    { name: `7. everyone but ${last} onto plate x (exactly W-1): the saw goes up`, do: d, until: cond.all(sawUp, cond.near(last, OFF_X, 0.2), ...on.map((r, k) => cond.near(r, X_SPOT(k, n), 0.2))), timeout: 12 },
    { name: "7. everyone through the door before the saw comes back", do: { "*": () => seq(go(() => DOOR, 0.3), enter()) }, until: cond.won, timeout: 20 },
  ];
}

export const solution: CoopSolution = (n) => [...pesee(n), ...annexes(n), ...balance(n), ...minuterie(n), ...catapulte(n), ...hisse(n), ...relais(n), ...scie(n)];


// --- Shortcuts that must fail --------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phases named
// "ATTEMPT", which must fail).

/** The plan's phases before the first one whose name starts with `prefix`. */
function cut(n: number, prefix: string): Phase[] {
  const all = solution(n);
  const k = all.findIndex((p) => p.name.startsWith(prefix));
  if (k < 0) throw new Error(`no phase "${prefix}"`);
  return all.slice(0, k);
}

/** The plan's phases from the first one whose name starts with `prefix`. */
function from(n: number, prefix: string): Phase[] {
  const all = solution(n);
  const k = all.findIndex((p) => p.name.startsWith(prefix));
  if (k < 0) throw new Error(`no phase "${prefix}"`);
  return all.slice(k);
}

/** Run towards `dir` and jump once the centre passes x (a full jump, still running); never ends by itself. */
function runAndJump(x: number, dir: 1 | -1): Goal {
  let t0 = -1;
  const run = dir > 0 ? BIT_RIGHT : BIT_LEFT;
  return {
    label: `run and jump at ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (t0 < 0 && (dir > 0 ? b.cx >= x : b.cx <= x) && b.grounded) t0 = c.t;
      if (t0 < 0) return run;
      const k = c.t - t0;
      return run | (k === 0 ? BIT_JUMP | BIT_JUMP_PRESS : k < 50 ? BIT_JUMP : 0);
    },
  };
}

/** Hop on the spot leaning right until standing on Ruben's head, then a full jump steering left; never ends by itself. */
function climbAndJump(): Goal {
  let held = 0;
  let t0 = -1;
  return {
    label: "climb onto Ruben, jump for the desk",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (t0 < 0 && standsOn(c.w, c.i, c.w.bodies.length - 1) && b.grounded) t0 = c.t + 6;
      if (t0 < 0) {
        if (b.grounded && held === 0) {
          held = 40;
          return BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
        }
        if (held > 0) held--;
        return BIT_RIGHT | (held > 0 ? BIT_JUMP : 0);
      }
      if (c.t < t0) return 0;
      const k = c.t - t0;
      return (k === 0 ? BIT_JUMP | BIT_JUMP_PRESS : k < 50 ? BIT_JUMP : 0) | (k > 12 ? BIT_LEFT : 0);
    },
  };
}

/** The team follows Ruben in walking order, 0.85 apart (hopping over obstacles). */
function followRuben(n: number, hop = true): Phase["do"] {
  const d: Phase["do"] = {};
  line(n)
    .slice(1)
    .forEach((r, k) => (d[r] = go((w) => body(w, "R").cx - 0.85 * (k + 1), 0.3, !hop)));
  return d;
}

/** The friends walk away right (they hold back: at 2 players the rope then stops Ruben short of the spikes). */
function holdBack(n: number): Phase["do"] {
  return Object.fromEntries(line(n).slice(1).map((r) => [r, hold(1)]));
}

/** The role stands on the jury's desk (top 10), left of Ruben's shaft. */
const onDesk = (r: Role) => (w: CoopWorld) => cond.standsAbove(r, 10)(w) && body(w, r).cx < 95.95;
/** Every body past x (centre), standing. */
const allPast = (x: number) => (w: CoopWorld) => w.bodies.every((b) => b.cx > x && b.grounded);

/**
 * Beat 4 with the project left on the far floor (twin plate Y, x 84-89), not on plate H: the rush
 * pushes it only that far, everyone hops over it and goes on to the catapult as planned.
 */
function catapultWithoutProject(n: number): Phase[] {
  const order = line(n);
  const rush: Phase["do"] = { R: go((w) => (projet(w).x < 88.7 ? 99 : body(w, "R").cx), 0.2, true), ...followRuben(n, false) };
  const over: Phase["do"] = hopAll(order, (k) => (k === 0 ? 92.5 : H_SPOT(k - 1)), 89.8);
  over.R = seq(hopOver(92.5), walk(PAD_A, { drop: true, jump: "never", tol: 0.15 }));
  return [
    ...cut(n, "4. off the plate"),
    { name: "4. off the plate: the project only as far as the far floor", do: rush, until: (w) => projet(w).x >= 88.7 && allPast(ACROSS)(w), timeout: 15 },
    {
      name: "5. Ruben onto pad A, the friends over the project onto plate H",
      do: over,
      until: cond.all(cond.near("R", PAD_A, 0.25), (w) => feet(w, "R") > 14.55, ...order.slice(1).map((r, k) => cond.near(r, H_SPOT(k), 0.25))),
      timeout: 16,
    },
  ];
}

export const shortcuts: Record<string, CoopSolution> = {
  /**
   * Beat 1: the most natural input, everyone holding right from the spawn: Ruben pushes the draft off
   * plate b, away from plate a (behind it), to its stop. Plate a stays empty, the door stays shut.
   */
  "everyone walks right from the spawn: the door stays shut": (n) => [
    { name: "ATTEMPT: everyone holds right; the door should open", do: { "*": () => hold(1) }, until: gateOpen("G"), timeout: 8 },
  ],
  /**
   * Beat 2: the natural walk on, Ruben in front and the others close behind: pan k is empty (the
   * crate is on the far side), so the bridge sinks under Ruben into the deadly pit.
   */
  "everyone walks across the bridge n in single file": (n) => [
    ...cut(n, "2. through the door"),
    { name: "the team in the corridor, Ruben in front", do: { R: go(() => 22.6, 0.2), ...followRuben(n) }, until: cond.near("R", 22.6, 0.25), timeout: 12 },
    { name: "ATTEMPT: everyone walks right in single file over pan k and the bridge n (hopping the crate)", do: { R: goOver(() => 33, 0.2), ...followRuben(n) }, until: allPast(PAST_CRATE - 0.2), timeout: 25 },
  ],
  /**
   * Beat 2, the review's skip (2026-12): Ruben on pan k holds the bridge, the friends cross over his
   * head, then Ruben steps onto the bridge (k empty) while the friends ahead walk on and pull him
   * across on the rope. The pit is deadly right under the bridge (`~` at row 15): the rope does not
   * hold him above it. Before the fix he hung 2.4 under the rim over the spikes and was pulled up.
   */
  "Ruben on pan k, the friends across, then they pull Ruben over the bridge": (n) => {
    const order = line(n);
    const fs = order.slice(1);
    const toK: Phase["do"] = { R: go(() => ON_K, 0.12) };
    fs.forEach((r, k) => (toK[r] = go(() => ON_K - 0.85 * (k + 1), 0.2)));
    // The neighbour crosses over Ruben's head and past the crate (k holds 2); the rope keeps the others behind.
    const over: Phase["do"] = { R: go(() => ON_K, 0.1, true), [fs[0]!]: go(() => PAST_CRATE, 0.15) };
    const pull: Phase["do"] = { R: hold(1) };
    fs.forEach((r) => (pull[r] = hold(1)));
    return [
      ...cut(n, "2. through the door"),
      { name: "Ruben onto pan k, the others behind him", do: toK, until: cond.all(...order.map((r, k) => cond.near(r, ON_K - 0.85 * k, 0.25))), timeout: 15 },
      { name: "Ruben's neighbour over his head and across the bridge (k holds 2)", do: over, until: cond.all(cond.near(fs[0]!, PAST_CRATE, 0.2), (w) => feet(w, fs[0]!) > 13.99), timeout: 15 },
      { name: "ATTEMPT: Ruben steps onto the bridge (k empty) as his neighbour walks on and pulls", do: pull, until: (w) => body(w, "R").cx > 28.4 && body(w, "R").grounded && feet(w, "R") < 14.05, timeout: 8 },
    ];
  },
  /**
   * Beat 2: a running jump over the bridge with slack rope (the others follow): under the 2-high
   * ceiling a jump rises 1.1 and carries about 1.7 cells, the bridge is 2 wide and counts a body in
   * the air over it (`hover`), and k is empty.
   */
  "Ruben runs and jumps over the bridge n, the team following": (n) => [
    ...cut(n, "2. through the door"),
    { name: "the team in the corridor, Ruben in front", do: { R: go(() => 22.0, 0.2), ...followRuben(n) }, until: cond.near("R", 22.0, 0.25), timeout: 12 },
    { name: "ATTEMPT: Ruben runs and jumps over pan k and the bridge n, the team following", do: { R: runAndJump(24.9, 1), ...followRuben(n, false) }, until: (w) => body(w, "R").cx > 28.4 && body(w, "R").grounded && feet(w, "R") < 14.05, timeout: 5 },
  ],
  /** Beat 3: the jury weighs 1, Ruben 2: Ruben first sinks the bridge r. */
  "Ruben crosses the jury's bridge first": (n) => [...cut(n, "3. "), { name: "ATTEMPT: Ruben walks across the bridge r onto the jury's pan", do: { R: go(() => R_ON_L, 0.15, true) }, until: cond.near("R", R_ON_L, 0.2), timeout: 6 }],
  /** Beat 3: the same jump, the same 2-high ceiling. */
  "Ruben runs and jumps over the jury's bridge": (n) => [
    ...cut(n, "3. "),
    { name: "Ruben backs up", do: { R: go(() => 31.6, 0.15), ...Object.fromEntries(line(n).slice(1).map((r, k) => [r, go(() => 30.75 - 0.85 * k, 0.3)])) }, until: cond.near("R", 31.6, 0.2), timeout: 8 },
    { name: "ATTEMPT: Ruben runs and jumps over the bridge r", do: { R: runAndJump(34.3, 1) }, until: (w) => body(w, "R").cx > 37.4 && body(w, "R").grounded && feet(w, "R") < 14.05, timeout: 4 },
  ],
  /** Beat 4: pressed first, the timer runs out while the project is still on the bridge (the timer holds 10 s, 11.5 s from 4 players). */
  "everyone on the timer plate, then the project pushed from its home": (n) => {
    const order = line(n);
    const onT: Phase["do"] = {};
    order.forEach((r, k) => (onT[r] = go(() => T_SPOT(k), 0.2)));
    return [
      ...cut(n, "4. Ruben pushes the project up"),
      { name: "everyone onto the timer plate first (the project at home)", do: onT, until: cond.all(...order.map((r, k) => cond.near(r, T_SPOT(k), 0.25))), timeout: 15 },
      { name: "ATTEMPT: off the plate, Ruben pushes the project from its home over the bridge", do: { R: hold(1), ...followRuben(n, false) }, until: (w) => projet(w).x >= 84 && allPast(ACROSS)(w), timeout: 20 },
    ];
  },
  /** Beat 5: without the project, plate H never holds exactly W-1 (the friends weigh W-2), so the question stays. */
  "the catapult without the project on plate H": (n) => [
    ...catapultWithoutProject(n),
    { name: `ATTEMPT: ${line(n)[1]} steps into the mouth; Ruben waits to fly`, do: { [line(n)[1]!]: go(() => MOUTH, 0.15, true), R: fly(LANDING, 11.2) }, until: onDesk("R"), timeout: 6 },
  ],
  /** Beat 5: nobody gets onto Ruben's head on pad A from the 1-high mouth (the question is not dropped here). */
  "a tower on pad A to the desk": (n) => {
    const nb = line(n)[1]!;
    return [
      ...catapultWithoutProject(n),
      { name: `${nb} into the mouth`, do: { [nb]: go(() => MOUTH, 0.15, true) }, until: cond.near(nb, MOUTH, 0.2), timeout: 6 },
      { name: `ATTEMPT: ${nb} hops right onto Ruben's head, then jumps from it for the desk`, do: { [nb]: climbAndJump() }, until: onDesk(nb), timeout: 6 },
    ];
  },
  /**
   * Beat 6: the team, bunched up, walks to the door: the friends right behind Ruben are off plate e
   * while he is on the spikes. (Accepted at 2 players: a friend dragged at the end of a taut rope,
   * about 4.9 behind, passes over plate e as Ruben crosses and Ruben passes over plate g as he crosses;
   * see the sheet.)
   */
  "the team walks across the desk's spikes bunched up": (n) => {
    const order = line(n);
    const bunch: Phase["do"] = {};
    order.forEach((r, k) => (bunch[r] = go(() => 84.5 + 0.85 * k, 0.2)));
    return [
      ...cut(n, "6. the friends onto plate e"),
      { name: "the team bunches up right of plate e", do: bunch, until: cond.all(...order.map((r, k) => cond.near(r, 84.5 + 0.85 * k, 0.3))), timeout: 10 },
      { name: "ATTEMPT: everyone walks to the door, close behind Ruben", do: { R: go(() => DOOR, 0.3, true), ...followRuben(n, false) }, until: (w) => w.bodies.every((b) => b.cx < 69.5 && b.grounded), timeout: 12 },
    ];
  },
  /** Beat 7: the whole team on plate x is W, not W-1: the saw stays down in the corridor. */
  "everyone on plate x: the saw stays down": (n) => {
    const order = line(n);
    const d: Phase["do"] = {};
    order.forEach((r, k) => (d[r] = go(() => 67.5 + 0.85 * k, 0.15, true)));
    return [
      ...cut(n, "7. everyone but"),
      { name: "everyone onto plate x", do: d, until: cond.all(...order.map((r, k) => cond.near(r, 67.5 + 0.85 * k, 0.2))), timeout: 12 },
      { name: "ATTEMPT: the saw goes up", do: {}, until: (w) => w.props.saws[0]!.p >= 1 - 1e-6, timeout: 4 },
    ];
  },
  /** Beat 7: walking over plate x hits exactly W-1 only for a moment; the slow saw barely lifts and cuts the first one there. */
  "the team walks over plate x straight into the saw": (n) => [
    ...cut(n, "7. everyone but"),
    { name: "ATTEMPT: everyone walks to the door without stopping", do: { R: go(() => DOOR, 0.3, true), ...followRuben(n, false) }, until: (w) => w.bodies.every((b) => b.cx < 63.4 && b.grounded), timeout: 10 },
  ],
};

// --- Recoveries that must finish -----------------------------------------------------------

export const recoveries: Record<string, CoopSolution> = {
  /**
   * Beat 2: Ruben steps off pan k while his neighbour pushes the crate back: the crate on the empty
   * bridge sinks it, falls into the deadly pit and is back home on the far floor (no soft-lock);
   * everyone back as before the crossing (the neighbour back over Ruben on k), and the plan again.
   */
  "the crate pushed onto the bridge with nobody on pan k: it falls in and comes back": (n) => {
    const nb = line(n)[1]!;
    const back: Phase["do"] = { R: go(() => 23.3, 0.15, true) };
    line(n).slice(2).forEach((r, k) => (back[r] = go(() => 21.75 - 0.85 * k, 0.2, true)));
    return [
      ...cut(n, `2. ${nb} pushes the crate`),
      { name: `${nb} starts pushing the crate back`, do: { [nb]: hold(-1), R: go(() => ON_K - 0.1, 0.1, true) }, until: (w) => annexe(w).x <= 27.5, timeout: 6 },
      { name: "Ruben steps back off pan k as the crate reaches the bridge: it sinks, the crate falls and is back home", do: { ...back, [nb]: until((w) => !annexe(w).atHome && annexe(w).y > 13.5, hold(-1), go(() => 29.4, 0.15, true)) }, until: (w) => annexe(w).atHome && body(w, nb).cx > 28.9 && body(w, nb).grounded, timeout: 10 },
      ...from(n, "2. through the door"),
    ];
  },
  /** Beat 4: across without the project; the twin plate Y (everyone) brings the bridge back, and the plan again. */
  "across the timed bridge without the project, and back on the twin plate": (n) => {
    const order = line(n);
    const onT: Phase["do"] = {};
    order.forEach((r, k) => (onT[r] = go(() => T_SPOT(k), 0.2)));
    const toY: Phase["do"] = {};
    order.forEach((r, k) => (toY[r] = goOver(() => 88.5 - 0.85 * k)));
    const back: Phase["do"] = {};
    order.forEach((r, k) => (back[r] = goOver(() => 55.5 - 0.85 * k)));
    return [
      ...cut(n, "4. Ruben pushes the project up"),
      { name: "everyone onto the timer plate (the project at home)", do: onT, until: cond.all(...order.map((r, k) => cond.near(r, T_SPOT(k), 0.25))), timeout: 15 },
      { name: "everyone over the bridge without the project, onto the twin plate Y", do: toY, until: cond.all(...order.map((r, k) => cond.near(r, 88.5 - 0.85 * k, 0.25))), timeout: 15 },
      { name: "off Y: back over the bridge, behind the project", do: back, until: cond.all(...order.map((r, k) => cond.near(r, 55.5 - 0.85 * k, 0.3))), timeout: 20 },
      ...from(n, "4. Ruben pushes the project up"),
    ];
  },
  /** Beat 4: the project pushed onto the bridge as the timer runs out falls into the pit and is back home; again. */
  "the project falls off the vanishing bridge, back home": (n) => {
    const order = line(n);
    const back: Phase["do"] = {};
    order.forEach((r, k) => (back[r] = goOver(() => 55.5 - 0.85 * k)));
    return [
      ...cut(n, "4. off the plate"),
      { name: "off the plate: everyone to the mouth, the project still on it", do: { R: go(() => MOUTH_CRATE - 0.85, 0.1, true), ...followRuben(n, false) }, until: cond.near("R", MOUTH_CRATE - 0.85, 0.15), timeout: 8 },
      { name: "a moment too long", do: {}, until: timer(4), timeout: 6 },
      { name: "Ruben pushes the project onto the bridge, and stops at the mouth", do: { R: go((w) => (projet(w).x < 77.25 ? 99 : body(w, "R").cx), 0.1, true) }, until: (w) => projet(w).x >= 77.25 || projet(w).atHome, timeout: 6 },
      { name: "the bridge goes: the project falls, back home", do: {}, until: (w) => projet(w).atHome, timeout: 10 },
      { name: "everyone back behind the project", do: back, until: cond.all(...order.map((r, k) => cond.near(r, 55.5 - 0.85 * k, 0.3))), timeout: 20 },
      ...from(n, "4. Ruben pushes the project up"),
    ];
  },
  /** Beat 5: Ruben does not steer and falls back onto pad A; his neighbour steps out of the mouth, the question comes back, again. */
  "Ruben misses the desk: the question comes back, the shot again": (n) => {
    const nb = line(n)[1]!;
    return [
      ...cut(n, "5. " + nb + " steps into the mouth"),
      { name: `${nb} steps into the mouth; Ruben does not steer and falls back onto pad A`, do: { [nb]: go(() => MOUTH, 0.15, true) }, until: cond.all(timer(1.2), (w) => body(w, "R").grounded && feet(w, "R") > 14.2), timeout: 5 },
      { name: `${nb} steps back onto plate H: the question comes back`, do: { [nb]: go(() => H_SPOT(0), 0.15, true) }, until: (w) => question(w).atHome && cond.near(nb, H_SPOT(0), 0.2)(w), timeout: 8 },
      { name: "pad A settles under Ruben (a step back in now would drop a question that throws nobody)", do: {}, until: timer(1), timeout: 2 },
      ...from(n, "5. " + nb + " steps into the mouth"),
    ];
  },
  /** Beat 5: Ruben jumps as the question falls: it throws nobody, and comes back once someone steps off. */
  "Ruben jumps as the question falls: it comes back, the shot again": (n) => {
    const nb = line(n)[1]!;
    const jump: Goal = { label: "jump", step: (c) => (c.t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : c.t < 50 ? BIT_JUMP : 0), done: (c) => c.t > 8 && c.w.bodies[c.i]!.grounded };
    return [
      ...cut(n, "5. " + nb + " steps into the mouth"),
      { name: `${nb} steps into the mouth as Ruben jumps on pad A`, do: { [nb]: go(() => MOUTH, 0.15, true), R: seq(wait(0.15), jump) }, until: cond.all(timer(1.5), (w) => body(w, "R").grounded && feet(w, "R") > 14.2), timeout: 5 },
      { name: `${nb} steps back onto plate H: the question comes back`, do: { [nb]: go(() => H_SPOT(0), 0.15, true) }, until: (w) => question(w).atHome && cond.near(nb, H_SPOT(0), 0.2)(w), timeout: 8 },
      { name: "pad A settles under Ruben (a step back in now would drop a question that throws nobody)", do: {}, until: timer(1), timeout: 2 },
      ...from(n, "5. " + nb + " steps into the mouth"),
    ];
  },
};
