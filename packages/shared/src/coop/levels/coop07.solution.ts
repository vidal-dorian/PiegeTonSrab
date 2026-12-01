/**
 * Bot solution of "La BU" (coop07.ts), the ways round the puzzles that must fail, and the mistakes
 * that must not soft-lock the level. Map, beats and numbers: docs/coop-levels/coop07.md.
 *
 * Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). The light
 * switches are toggle plates (ON: that light is on; the library starts in the dark): every arrival
 * flips them, so the bots check a light's state (`lit`) and press only when it is wrong (a walk
 * onto it from off it, or a hop when standing on it); goals keep their state, so a phase is never
 * played twice (recoveries build fresh phases).
 */
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import { cond, enter, friends, jumpTo, mount, roleIndex, seq, takeKeyFrom, wait, walk, when, type BotCtx, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import type { CoopWorld } from "../world";

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const feetOf = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;
const never = { jump: "never" as const };
const lit = (char: string) => (w: CoopWorld) => w.props.plates.some((p) => p.thing.char === char && p.active);
const notLit = (char: string) => (w: CoopWorld) => !lit(char)(w);
const active = (g: "A" | "B") => (w: CoopWorld) => w.props.active === g;

function chain(n: number): Role[] {
  return [...friends(n), "R"];
}

/** Jump straight up now; done once landed again. */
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

/** Stand still until grounded for a few steps. */
function settle(): Goal {
  let ok = 0;
  return {
    label: "settle",
    step(c) {
      ok = c.w.bodies[c.i]!.grounded ? ok + 1 : 0;
      return 0;
    },
    done: () => ok >= 3,
  };
}

/**
 * Jump towards x once standing (grounded a few steps: a press in the air is lost), steering to x
 * after rising `rise` s; retried if the body did not leave the ground; done once landed again.
 */
function leap(x: number, o: { rise?: number; holdFor?: number } = {}): Goal {
  const holdSteps = o.holdFor === undefined ? 50 : Math.round(o.holdFor / COOP_DT);
  const riseSteps = Math.round((o.rise ?? 0) / COOP_DT);
  let ground = 0;
  let pressed = -1;
  let air = 0;
  return {
    label: `leap to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (pressed < 0) {
        ground = b.grounded ? ground + 1 : 0;
        if (ground < 3) return 0;
        pressed = c.t;
        air = 0;
        return BIT_JUMP | BIT_JUMP_PRESS;
      }
      const t = c.t - pressed;
      if (!b.grounded) air++;
      else if (air === 0 && t > 6) {
        // The jump did not take: try again.
        pressed = -1;
        ground = 0;
        return 0;
      }
      let bits = t < holdSteps ? BIT_JUMP : 0;
      if (t >= riseSteps) {
        const dx = x - b.cx;
        if (Math.abs(dx) > 0.12) bits |= dx > 0 ? BIT_RIGHT : BIT_LEFT;
      }
      return bits;
    },
    done: (c) => pressed >= 0 && air > 3 && c.w.bodies[c.i]!.grounded,
  };
}

/** A running jump to the left: run, press jump once the centre passes `takeoff`, hold it, steer to `to`. */
function runLeap(takeoff: number, to: number): Goal {
  let pressed = -1;
  let air = 0;
  return {
    label: `run and leap to ${to}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (pressed < 0) {
        if (b.cx > takeoff || !b.grounded) return BIT_LEFT;
        pressed = c.t;
        return BIT_LEFT | BIT_JUMP | BIT_JUMP_PRESS;
      }
      if (!b.grounded) air++;
      let bits = c.t - pressed < 50 ? BIT_JUMP : 0;
      if (b.cx - to > 0.1) bits |= BIT_LEFT;
      return bits;
    },
    done: (c) => pressed >= 0 && air > 3 && c.w.bodies[c.i]!.grounded,
  };
}

/** Walk off a plate to `off`, then back onto it at `on` (a new arrival: a toggle flips). */
function stepOnAgain(off: number, on: number): Goal {
  return seq(walk(off, { ...never, tol: 0.1 }), wait(0.25), walk(on, { ...never, tol: 0.15 }));
}

// --- A queue that climbs ---------------------------------------------------------------------

/** A spot of a climbing queue: where the body's centre stands, its feet, and how it gets there from the spot before. */
interface Spot {
  x: number;
  feet: number;
  /** From the spot before: walk (default), or jump (steering to x after rising `rise` s). */
  jump?: boolean;
  rise?: number;
}

/**
 * The bodies of `order` (front first) climb a ladder of spots one step at a time: a body moves to
 * the next spot once it is free (the one ahead is two spots further on) and once the one behind
 * him stays within `reach` of it (the rope). Body k stops at spot `last - k`.
 */
function queueClimb(order: Role[], spots: Spot[], reach = 4.3): Phase["do"] {
  const last = spots.length - 1;
  const at = (w: CoopWorld, r: Role): number => {
    const b = body(w, r);
    if (!b.grounded) return -1;
    let best = -1;
    let bd = 0.45;
    spots.forEach((s, k) => {
      const d = Math.abs(b.cx - s.x) + Math.abs(b.y + b.height - s.feet);
      if (d < bd) {
        bd = d;
        best = k;
      }
    });
    return best;
  };
  const out: Phase["do"] = {};
  const targets = new Map<Role, number>();
  order.forEach((r, k) => {
    const ahead = order[k - 1];
    const behind = order[k + 1];
    let target = -1;
    let move: Goal | null = null;
    let steps = 0;
    out[r] = {
      label: `queue to spot ${last - k}`,
      step(c) {
        const w = c.w;
        if (target < 0) target = Math.max(0, at(w, r));
        targets.set(r, target);
        const here = at(w, r);
        if (move && !(move.done?.({ w, i: c.i, t: steps }) ?? false) && steps < 300) {
          return move.step({ w, i: c.i, t: steps++ });
        }
        move = null;
        if (here === target && target < last - k) {
          const next = target + 1;
          const ba = ahead ? body(w, ahead) : null;
          const free = !ahead || ((targets.get(ahead) ?? 0) >= next + 1 && at(w, ahead) !== next && Math.hypot(ba!.cx - spots[next]!.x, ba!.cy - (spots[next]!.feet - 0.45)) > 0.75);
          const b2 = behind ? body(w, behind) : null;
          const near = !b2 || Math.hypot(b2.cx - spots[next]!.x, b2.cy - (spots[next]!.feet - 0.45)) <= reach;
          if (free && near) {
            target = next;
            targets.set(r, target);
          }
        }
        const s = spots[target]!;
        if (here === target) return walk(s.x, { ...never, tol: 0.08 }).step({ w, i: c.i, t: 0 });
        move = s.jump ? jumpTo(s.x, { rise: s.rise ?? 0 }) : walk(s.x, { ...never, tol: 0.1 });
        steps = 0;
        return move.step({ w, i: c.i, t: steps++ });
      },
      done: (c) => at(c.w, r) === last - k,
    };
  });
  return out;
}

// --- Beat 1: L'accueil ------------------------------------------------------------------------

const CORR_IN = 17.8;
const WAIT_X = 11.4;

function accueil(n: number): Phase[] {
  const c = chain(n);
  // Everyone walks to the steps, Ruben in front (he spawns on the right).
  const spots: Array<[Role, number]> = [...c].reverse().map((r, k) => [r, WAIT_X - 0.95 * k]);
  const go: Phase["do"] = {};
  for (const [r, x] of spots) go[r] = walk(x, never);
  const last = spots[spots.length - 1]![0];
  const phases: Phase[] = [
    { name: "1. everyone walks to the stacks (over the light switch)", do: go, until: cond.all(...spots.map(([r, x]) => cond.near(r, x, 0.3))), timeout: 10 },
    {
      name: `1. still dark? ${last} steps back onto the switch`,
      do: { [last]: when(notLit("i"), stepOnAgain(5.6, 7.8)) },
      until: cond.all(lit("i"), (w) => w.props.gates.filter((g) => "del".includes(g.thing.char)).every((g) => !g.open)),
      timeout: 6,
    },
  ];
  // A queue, Ruben first, one shelf at a time (d and e are 2 wide, l 1): nobody moves on while
  // the one behind him would be out of the rope's reach.
  const up = [...c].reverse();
  const ladder: Spot[] = [
    ...Array.from({ length: n - 1 }, (_, k) => ({ x: WAIT_X - 0.95 * (n - 1 - k), feet: 24 })),
    { x: WAIT_X, feet: 24 },
    { x: 12.4, feet: 22, jump: true },
    { x: 13.45, feet: 22 },
    { x: 14.4, feet: 20, jump: true },
    { x: 15.45, feet: 20 },
    { x: 16.45, feet: 18, jump: true },
    { x: CORR_IN, feet: 17, jump: true, rise: 0.1 },
    ...Array.from({ length: n - 1 }, (_, k) => ({ x: CORR_IN + 0.95 * (k + 1), feet: 17 })),
  ];
  phases.push({ name: "1. the queue: three shelves of the light and up into the corridor, Ruben first", do: queueClimb(up, ladder), until: cond.all(...up.map((r) => cond.all(cond.standsAbove(r, 17), (w: CoopWorld) => body(w, r).cx > 17.4))), timeout: 25 });
  return phases;
}

// --- Beat 3: Les rayonnages --------------------------------------------------------------------

/** The rim's end (x 94, top 17), L1 (A, x 95-97, top 15), L2 (in the light, x 94-95, top 13), L3 (B, x 95-96, top 11). */
const RIM_END = 94.4;
const L1_UNDER_L2 = 95.4;
const L1_CLEAR = 96.55;
const L2_X = 94.4;
const L3_X = 95.5;
/** The alcove (x 89-93, floor top 14): its front on the light switch j (x 93), under the switch block w (x 92). */
const ALCOVE_FRONT = 93.5;
const UNDER_W = 92;
/** Who hits the switch block (under it), who presses the light switch (Ruben walking onto it at 2, the front one hopping from 3). */
const hitter = (n: number): Role => (n <= 3 ? "R" : "F2");
const lampPresser = (n: number): Role => (n === 2 ? "R" : "F1");
/** In the room's mouth, on the mat p (x 92, top 11); further in. */
const PORTE_X = 92.45;
const ROOM_X = 90.6;

/** The alcove's places, deepest first: front to back F1, F2, ..., R (Ruben alone under the switch block at 2). */
function alcoveSpots(n: number): Array<[Role, number]> {
  if (n === 2) return [["R", UNDER_W]];
  const c = chain(n);
  const inside = [...c].reverse().slice(0, n - 1); // R, F(n-2), ..., F1
  return inside.map((r, m) => [r, ALCOVE_FRONT - (inside.length - 1 - m)]);
}

/** Whether body i stands on the plate `char`. */
const onPlate = (w: CoopWorld, char: string, i: number) => w.props.plates.some((p) => p.thing.char === char && p.on.includes(i));

/** A new arrival on a plate: onto it at `on` (walking off to `off` first if already on it). */
function pressPlate(char: string, on: number, off: number): Goal {
  let inner: Goal | null = null;
  return {
    label: `press ${char}`,
    step(c) {
      const p = c.w.props.plates.find((q) => q.thing.char === char)!;
      // A plate just left still counts as pressed for a moment: wait for it to let go.
      if (!inner && !onPlate(c.w, char, c.i) && p.hold > 0) return 0;
      inner ??= onPlate(c.w, char, c.i) ? stepOnAgain(off, on) : walk(on, { ...never, tol: 0.12 });
      return inner.step(c);
    },
    done: (c) => inner?.done?.(c) === true,
  };
}

/** The alcove's light switch pressed: Ruben walks onto it from under the switch block (2 players), the front one standing on it hops. */
function lampPress(n: number): Goal {
  if (n === 2) return pressPlate("j", ALCOVE_FRONT, UNDER_W);
  return hop();
}

function setLamp(n: number, want: boolean, label: string): Phase {
  return {
    name: `3. ${lampPresser(n)} ${want ? "switches the alcove's light on" : "switches the alcove's light back off"} (${label})`,
    do: { [lampPresser(n)]: when((w) => lit("j")(w) !== want, lampPress(n)) },
    until: (w) => lit("j")(w) === want && body(w, lampPresser(n)).grounded,
    timeout: 6,
  };
}

/** Beat 3, first part: the alcove fills (Ruben at the back, F1 at the front; Ruben alone at 2 players). */
function fillAlcove(n: number): Phase[] {
  const c = chain(n);
  const phases: Phase[] = [];
  const inAlcove = [...c].reverse().slice(0, n - 1);
  const finals = alcoveSpots(n);
  const waitSpot = (m: number, j: number) => 92.2 - (j - 1 - m);
  for (let j = 0; j < inAlcove.length; j++) {
    const r = inAlcove[j]!;
    const inside: Phase["do"] = {};
    for (let m = 0; m < j; m++) inside[inAlcove[m]!] = walk(waitSpot(m, j), { ...never, tol: 0.15 });
    const waiting = c.filter((q) => !inAlcove.slice(0, j + 1).includes(q));
    const behind: Phase["do"] = {};
    waiting.forEach((q, k) => (behind[q] = walk(RIM_END - 1 - 0.9 * (waiting.length - 1 - k), never)));
    const settled = cond.all(...[...Array(j).keys()].map((m) => cond.near(inAlcove[m]!, waitSpot(m, j), 0.25)));
    phases.push(
      { name: `3. ${r} to the rim's end`, do: { ...behind, ...inside, [r]: walk(RIM_END, never) }, until: cond.all(cond.near(r, RIM_END, 0.3), settled), timeout: 25 },
      { name: `3. ${r} jumps onto L1`, do: { [r]: leap(L1_CLEAR) }, until: cond.all(cond.standsAbove(r, 15), cond.near(r, L1_CLEAR, 0.6)), timeout: 4 },
      { name: `3. ${r} jumps into the alcove`, do: { [r]: seq(leap(93.35), walk(93.35, never)) }, until: cond.all(cond.standsAbove(r, 14), (w) => body(w, r).cx < 93.7), timeout: 6 },
      // Landing on the light switch flipped it: back off, so that L2 is gone for the next one's jump.
      { name: `3. ${r} switches the light back off if it went on`, do: { [r]: when(lit("j"), seq(walk(93.5, { ...never, tol: 0.05 }), wait(0.2), hop())) }, until: cond.all(notLit("j"), (w) => body(w, r).grounded), timeout: 4 },
    );
  }
  const take: Phase["do"] = {};
  for (const [r, x] of finals) take[r] = walk(x, { ...never, tol: 0.12 });
  phases.push({ name: "3. the alcove takes its places", do: take, until: cond.all(...finals.map(([r, x]) => cond.near(r, x, 0.2))), timeout: 8 });
  return phases;
}

/** Beat 3: the first climb. F0 on L1; light on: L2; B: L3 (L1 gone); light off: the mouth opens, F0 is in. */
function firstClimb(n: number): Phase[] {
  const hit = hitter(n);
  return [
    setLamp(n, false, "it starts dark"),
    { name: "3. F0 to the rim's end", do: { F0: walk(RIM_END, never) }, until: cond.near("F0", RIM_END, 0.3), timeout: 10 },
    { name: "3. F0 jumps onto L1 (A)", do: { F0: seq(leap(L1_UNDER_L2), walk(L1_UNDER_L2, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove("F0", 15), cond.near("F0", L1_UNDER_L2, 0.15)), timeout: 4 },
    setLamp(n, true, "L2 appears over F0"),
    { name: "3. F0 steps right and jumps onto L2 (in the light)", do: { F0: seq(walk(L1_CLEAR, { ...never, tol: 0.1 }), leap(L2_X), walk(L2_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove("F0", 13), cond.near("F0", L2_X, 0.15)), timeout: 5 },
    { name: `3. ${hit} hits the switch block: B, L1 goes, L3 appears`, do: { [hit]: seq(walk(UNDER_W, { ...never, tol: 0.35 }), hop()) }, until: cond.all(active("B"), (w) => body(w, hit).grounded), timeout: 3 },
    { name: "3. F0 jumps onto L3 (B)", do: { F0: seq(leap(L3_X), walk(L3_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove("F0", 11), cond.near("F0", L3_X, 0.2)), timeout: 4 },
    setLamp(n, false, "L2 goes, the mouth opens"),
    { name: "3. F0 hops into the reading room's mouth, onto the mat", do: { F0: seq(leap(PORTE_X), walk(PORTE_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove("F0", 11), cond.near("F0", PORTE_X, 0.15)), timeout: 5 },
  ];
}

/**
 * Beat 3, the others, front first and Ruben last, while the one on the mat holds the mouth open:
 * each one walks to the alcove's front (onto the light switch: every arrival flips it), switches
 * the light on if it is off (a hop), climbs L2 and L3 and hops into the mouth; the holder steps
 * back into the room and the newcomer takes the mat.
 */
function followers(n: number): Phase[] {
  const c = chain(n);
  const phases: Phase[] = [];
  for (let j = 1; j < c.length; j++) {
    const r = c[j]!;
    const holder = c[j - 1]!;
    // The ones already in the room (but the holder) wait further in, in chain order.
    const room: Phase["do"] = {};
    for (let k = 0; k < j - 1; k++) room[c[k]!] = walk(ROOM_X - 0.95 * (j - 1 - k), { ...never, tol: 0.2 });
    // The alcove closes up behind him.
    const alc: Phase["do"] = {};
    c.slice(j + 1).forEach((q, k) => (alc[q] = walk(ALCOVE_FRONT - (k + 1), { ...never, tol: 0.2 })));
    phases.push(
      { name: `3. ${r} to the alcove's front`, do: { ...room, ...alc, [holder]: walk(PORTE_X, { ...never, tol: 0.1 }), [r]: walk(ALCOVE_FRONT, { ...never, tol: 0.1 }) }, until: cond.all(cond.near(r, ALCOVE_FRONT, 0.2), cond.near(holder, PORTE_X, 0.2)), timeout: 8 },
      { name: `3. ${r} switches the light on if it is off`, do: { [r]: when(notLit("j"), seq(wait(0.2), hop())) }, until: cond.all(lit("j"), (w) => body(w, r).grounded), timeout: 4 },
      { name: `3. ${r} onto L2`, do: { [r]: seq(leap(L2_X), walk(L2_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove(r, 13), cond.near(r, L2_X, 0.15)), timeout: 4 },
      { name: `3. ${r} onto L3`, do: { [r]: seq(leap(L3_X), walk(L3_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove(r, 11), cond.near(r, L3_X, 0.2)), timeout: 4 },
      { name: `3. ${r} hops into the mouth, ${holder} steps back`, do: { [r]: seq(leap(93.4), walk(PORTE_X, { ...never, tol: 0.1 })), [holder]: when((w) => body(w, r).cx < 94.2 && feetOf(w, r) <= 11.05, walk(ROOM_X, { ...never, tol: 0.15 })) }, until: cond.all(cond.near(r, PORTE_X, 0.15), cond.standsAbove(r, 11)), timeout: 6 },
    );
  }
  return phases;
}

function rayonnages(n: number): Phase[] {
  return [...fillAlcove(n), ...firstClimb(n), ...followers(n)];
}

// --- Beat 4: Les archives ----------------------------------------------------------------------

/**
 * The pocket (x 81-82, floor top 9) behind its mouth M (x 80, open in the light): badge b (x 81-82),
 * the archive door g (x 83, a & b & the light off), the key (x 84, its alcove's floor a badge b too).
 * From 3 players Ruben climbs in, the friend two links down the chain holds badge a (x 74-75) and
 * Ruben's neighbour, on the archive's light switch N (x 76-77), works it between them. At 2
 * players F0 climbs in (badge B needs 1) and Ruben, under the pocket, works the light switch n
 * (x 82-83) and holds badge A (x 80-81).
 */
const JUMP_IN = 78.6;
const IN_POCKET = 81.3;
const A_X = 74.5;
const N_X = 77.4;
const N_OFF = 75.6;
const A2_X = 80.5;
const N2_X = 83;
const climber = (n: number): Role => (n === 2 ? "F0" : "R");
/** At 2 players Ruben works the lights and holds the badge; from 3 the friend two links from Ruben holds badge a. */
const aHolder = (n: number): Role => (n === 2 ? "R" : (`F${n - 3}` as Role));
/** Who works the archive's light switch: Ruben at 2 players, Ruben's neighbour from 3 (he stays on it). */
const archiveWorker = (n: number): Role => (n === 2 ? "R" : (`F${n - 2}` as Role));

function setArchive(n: number, want: boolean, label: string): Phase {
  const r = archiveWorker(n);
  const [on, back] = n === 2 ? [N2_X, A2_X] : [N_X, N_OFF];
  const char = n === 2 ? "n" : "N";
  return {
    name: `4. ${r} ${want ? "switches the archive's light on" : "switches the archive's light back off"} (${label}), then back on the badge`,
    do: { [r]: seq(when((w) => lit(char)(w) !== want, pressPlate(char, on, back)), walk(n === 2 ? back : on, { ...never, tol: 0.12 })) },
    until: (w) => lit(char)(w) === want && cond.near(r, n === 2 ? back : on, 0.15)(w),
    timeout: 6,
  };
}

function archives(n: number): Phase[] {
  const c = chain(n);
  const up = climber(n);
  const holder = aHolder(n);
  const spots: Array<[Role, number]> = [];
  if (n === 2) spots.push(["F0", JUMP_IN], ["R", A2_X]);
  else {
    // Left to right: the free ones, the a-holder, Ruben's neighbour, Ruben.
    c.slice(0, n - 3).forEach((r, k) => spots.push([r, A_X - 1.0 * (n - 3 - k)]));
    spots.push([holder, A_X], [c[n - 2]!, N_X], ["R", JUMP_IN]);
  }
  const go: Phase["do"] = {};
  for (const [r, x] of spots) go[r] = walk(x, { ...never, tol: 0.15 });
  const phases: Phase[] = [
    { name: "4. along the tunnel under the pocket into the archives", do: go, until: cond.all(...spots.map(([r, x]) => cond.near(r, x, 0.25))), timeout: 15 },
    setArchive(n, true, "the pocket's mouth opens"),
    { name: `4. ${up} jumps into the pocket, onto badge b`, do: { [up]: seq(leap(IN_POCKET, { rise: 0.15 }), walk(IN_POCKET, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove(up, 9), cond.near(up, IN_POCKET, 0.15)), timeout: 5 },
  ];
  phases.push(
    setArchive(n, false, `the mouth shuts on ${up}, the door opens`),
    { name: `4. ${up} steps into the door for the key, and back`, do: { [up]: seq(walk(83.8, { ...never, tol: 0.08 }), walk(IN_POCKET, { ...never, tol: 0.15 })) }, until: cond.all(cond.keyTaken, cond.near(up, IN_POCKET, 0.25)), timeout: 6 },
    setArchive(n, true, `the mouth opens for ${up}`),
    { name: `4. ${up} drops out of the pocket`, do: { [up]: walk(n === 2 ? 77.6 : 79.4, { tol: 0.2, drop: true }) }, until: (w) => body(w, up).grounded && feetOf(w, up) > 10.9, timeout: 5 },
  );
  return phases;
}

// --- Counters: light switches the whole team walks over ---------------------------------------

/** Whether nobody stands on any of these plates and none still counts as pressed. */
const platesFree = (chars: string) => (w: CoopWorld) => w.props.plates.filter((p) => chars.includes(p.thing.char)).every((p) => p.on.length === 0 && p.hold <= 0);
/** Whether the counted bridge (any of these gate chars) is there (shut gate: solid floor). */
const gateOpen = (char: string) => (w: CoopWorld) => w.props.gates.some((g) => g.thing.char === char && g.open);
const bridgeThere = (chars: string) => (w: CoopWorld) => w.props.gates.some((g) => chars.includes(g.thing.char) && !g.open);

/**
 * The team crosses a counter (one or two light switches in a row, `chars`) one body at a time, in
 * `order`: each lands at `land` just past it, the ones already over shifting on by one cell, the
 * ones still to cross queuing from `queue` back. A separate arrival each: n clicks per switch.
 */
function overTheCounter(order: Role[], chars: string, land: number, queue: number, dir: 1 | -1, label: string): Phase[] {
  const phases: Phase[] = [];
  order.forEach((r, k) => {
    const d: Phase["do"] = {};
    for (let j = 0; j < k; j++) d[order[j]!] = walk(land + dir * (k - j), { ...never, tol: 0.15 });
    d[r] = walk(land, { ...never, tol: 0.12 });
    for (let m = k + 1; m < order.length; m++) d[order[m]!] = walk(queue - dir * (m - k - 1), { ...never, tol: 0.2 });
    phases.push({
      name: `${label}: ${r} over the counter (crossing ${k + 1})`,
      do: d,
      until: cond.all(cond.near(r, land, 0.2), platesFree(chars), ...order.slice(0, k).map((q, j) => cond.near(q, land + dir * (k - j), 0.3))),
      timeout: 8,
    });
  });
  return phases;
}

// --- Beat 2: Le portillon (the corridor) ---------------------------------------------------------

/**
 * The counter u (x 24) on the corridor's floor, the waiting room x 25-32, the counted bridge (x
 * 33-40) over a 6-deep catch pit: on "!compte" for an even team, "compte" for an odd one, so
 * after the whole team crossed the counter, one click each, it is missing: count, and the last one
 * over steps back onto the counter once. The team goes right, Ruben in front.
 */
/** `who` steps back onto the counter (from `home`, just past it) until the bridge is there. */
function portillonRecount(who: Role, home: number, name: string): Phase {
  let inner: Goal | null = null;
  let t0 = 0;
  return {
    name,
    do: {
      [who]: {
        label: "recount",
        step(cx: BotCtx) {
          if (inner && inner.done?.({ ...cx, t: cx.t - t0 })) inner = null;
          if (!inner) {
            if (bridgeThere("GH")(cx.w)) return walk(home, { ...never, tol: 0.12 }).step({ ...cx, t: 0 });
            inner = seq(walk(24.5, { ...never, tol: 0.15 }), wait(0.3), walk(home, { ...never, tol: 0.12 }), wait(0.3));
            t0 = cx.t;
          }
          return inner.step({ ...cx, t: cx.t - t0 });
        },
      },
    },
    until: cond.all(bridgeThere("GH"), cond.near(who, home, 0.2), platesFree("u")),
    timeout: 12,
  };
}

function portillon(n: number): Phase[] {
  const order = [...chain(n)].reverse();
  const last = order[n - 1]!;
  return [
    ...overTheCounter(order, "u", 25.6, 23.2, 1, "2. le portillon"),
    portillonRecount(last, 25.6, `2. the bridge is missing: ${last} steps back onto the counter, once`),
  ];
}

// --- Beat 2b: La borne lourde ---------------------------------------------------------------

/**
 * The heavy light switch L (x 44-45, need 2: Ruben, or two friends at once) and the gate past it
 * (x 50) on "!lourd". Ruben, in front, clicks it on the way: the gate shuts. He steps back onto it
 * (a second click: open), and the friends cross one at a time (alone, a friend does not click it).
 */
function borneLourde(n: number): Phase[] {
  const c = chain(n);
  const friendsBack = c.slice(0, n - 1);
  const wait: Phase["do"] = {};
  friendsBack.forEach((r, k) => (wait[r] = walk(42.4 - (n - 2 - k), { ...never, tol: 0.2 })));
  const phases: Phase[] = [
    { name: "2b. R over the heavy light switch: the gate shuts", do: { ...wait, R: walk(46.6, { ...never, tol: 0.15 }) }, until: cond.all(cond.near("R", 46.6, 0.2), lit("L"), platesFree("L")), timeout: 8 },
    { name: "2b. R steps back onto it: the gate opens", do: { ...wait, R: when(lit("L"), seq(walk(44.6, { ...never, tol: 0.15 }), walk(46.6, { ...never, tol: 0.15 }))) }, until: cond.all(notLit("L"), cond.near("R", 46.6, 0.2), platesFree("L")), timeout: 6 },
  ];
  // The friends over it one at a time, the one already over moving on.
  const order = [...friendsBack].reverse();
  order.forEach((r, k) => {
    const d: Phase["do"] = { R: walk(47.6 + k, { ...never, tol: 0.2 }) };
    for (let j = 0; j < k; j++) d[order[j]!] = walk(46.6 + (k - j), { ...never, tol: 0.15 });
    d[r] = walk(46.6, { ...never, tol: 0.12 });
    for (let m = k + 1; m < order.length; m++) d[order[m]!] = walk(42.4 - (m - k - 1), { ...never, tol: 0.2 });
    phases.push({ name: `2b. ${r} over it alone (no click)`, do: d, until: cond.all(cond.near(r, 46.6, 0.2), platesFree("L"), notLit("L")), timeout: 8 });
  });
  return phases;
}

// --- Beat 5: Les néons ----------------------------------------------------------------------------

/**
 * Two counters crossed one after the other from the archives, r (x 69) then s (x 68), the waiting
 * room x 61-67, and the grille J (x 60) on "neon1&!neon2": open only with r on and s off. Everyone
 * crossing both leaves them equal; an even team is at (off, off) and needs one more click on r (out
 * over s and back: s twice, r once), an odd team at (on, on) needs one more on s. Ruben, last over,
 * does it.
 */
/**
 * Ruben, past the counters, clicks until the grille opens: with r off, out onto r and back over
 * s (r once, s twice); with r on, onto s and back (s once). From a wrong state it takes two goes.
 */
function neonsRecount(name: string): Phase {
  let inner: Goal | null = null;
  let t0 = 0;
  return {
    name,
    do: {
      R: {
        label: "recount",
        step(cx) {
          if (inner && inner.done?.({ ...cx, t: cx.t - t0 })) inner = null;
          if (!inner) {
            if (gateOpen("J")(cx.w)) return walk(67.4, { ...never, tol: 0.12 }).step({ ...cx, t: 0 });
            inner = lit("r")(cx.w) ? seq(walk(68.5, { ...never, tol: 0.12 }), wait(0.3), walk(67.4, { ...never, tol: 0.12 }), wait(0.3)) : seq(walk(69.5, { ...never, tol: 0.12 }), wait(0.3), walk(67.4, { ...never, tol: 0.12 }), wait(0.3));
            t0 = cx.t;
          }
          return inner.step({ ...cx, t: cx.t - t0 });
        },
      },
    },
    until: cond.all(gateOpen("J"), cond.near("R", 67.4, 0.2)),
    timeout: 12,
  };
}

/** The wrong fix: the counter the bridge does not need (lazily chosen from the lights' state). */
function wrongNeon(): Goal {
  let inner: Goal | null = null;
  return {
    label: "the wrong counter",
    step(cx) {
      inner ??= lit("r")(cx.w) ? seq(walk(69.5, { ...never, tol: 0.12 }), wait(0.3), walk(67.4, { ...never, tol: 0.12 }), wait(0.3)) : seq(walk(68.5, { ...never, tol: 0.12 }), wait(0.3), walk(67.4, { ...never, tol: 0.12 }), wait(0.3));
      return inner.step(cx);
    },
    done: (cx) => inner?.done?.(cx) === true,
  };
}

function neons(n: number): Phase[] {
  const c = chain(n);
  return [
    ...overTheCounter(c, "rs", 67.4, 70.7, -1, "5. les néons"),
    neonsRecount("5. the grille stays shut: R clicks the counter it needs (r if both are off, s if both are on)"),
  ];
}

// --- Beat 6: La réserve ----------------------------------------------------------------------

/**
 * Three floors over a deadly pit, right to left: seg2 (A, x 47-52), seg3 (there only in the light,
 * x 41-46), seg4 (B, x 35-40); the right bank (x 53-59) has the switch block k (x 56) over it and
 * the light switch t at its far end (x 59, by the grille J: everyone crosses it coming in, nobody
 * needs it after); the switch block f hangs over seg3 (x 43). The team arrives in B: the light on
 * (from the bank's end, once everyone is past it), A (seg2 and seg3 both there), everyone onto
 * seg3, B from seg3 (seg2 goes from under nobody, seg4 comes), and on to the emergency strip.
 */

const T_X = 59.5;
const T_OFF = 58.4;
const K_X = 56.55;
const SEG3_X = 41.7;
const F_HITTER_X = 43.6;

/** Where body k of the chain waits on the réserve's bank: Ruben (last) left of t, the one before him under k, the others packed left of him. */
function bankX(n: number, k: number): number {
  return k === n - 1 ? T_OFF : K_X - 1.05 * (n - 2 - k);
}

/** Ruben makes the réserve's light switch read `want` (stepping on it again from the bank if needed) and waits beside it. */
function setReserveLight(want: boolean): Goal {
  return when((w) => lit("t")(w) !== want, seq(pressPlate("t", T_X, T_OFF), walk(T_OFF, { ...never, tol: 0.12 })));
}

function reserve(n: number): Phase[] {
  const c = chain(n);
  const go: Phase["do"] = {};
  c.forEach((r, k) => (go[r] = walk(bankX(n, k), { ...never, tol: 0.15 })));
  const kHitter = c[n - 2]!;
  const onSeg3: Phase["do"] = {};
  c.forEach((r, k) => (onSeg3[r] = walk(SEG3_X + 1.05 * k, { ...never, tol: 0.12 })));
  const fHitter = c.reduce((best, _r, k) => (Math.abs(SEG3_X + 1.05 * k - F_HITTER_X) < Math.abs(SEG3_X + 1.05 * best - F_HITTER_X) ? k : best), 0);
  return [
    { name: "6. everyone onto the réserve's bank, past its light switch", do: go, until: cond.all(...c.map((r, k) => cond.near(r, bankX(n, k), 0.25))), timeout: 12 },
    {
      name: "6. R switches the réserve's light on (the middle floor appears)",
      do: { R: setReserveLight(true) },
      until: cond.all(lit("t"), (w) => body(w, "R").grounded, cond.near("R", T_OFF, 0.3), platesFree("t")),
      timeout: 6,
    },
    { name: `6. ${kHitter} hits the switch block over the bank: A, the first floor appears`, do: { [kHitter]: when(active("B"), hop()) }, until: cond.all(active("A"), (w) => w.bodies.every((b) => b.grounded)), timeout: 4 },
    { name: "6. everyone onto the middle floor (in the light)", do: onSeg3, until: cond.all(...c.map((r, k) => cond.near(r, SEG3_X + 1.05 * k, 0.2))), timeout: 10 },
    { name: `6. ${c[fHitter]} hits the switch block over it: B, the first floor goes, the last one comes`, do: { [c[fHitter]!]: hop() }, until: cond.all(active("B"), (w) => body(w, c[fHitter]!).grounded), timeout: 3 },
    ...secours(n),
  ];
}

function passKey(n: number): Phase[] {
  const c = chain(n);
  const out: Phase[] = [];
  for (let k = n - 1; k > 0; k--) {
    const from = c[k]!;
    const to = c[k - 1]!;
    out.push({ name: `4. ${to} takes the key from ${from}`, do: { [to]: takeKeyFrom(from), [from]: walk(body2x(k), { ...never, tol: 0.2 }) }, until: (w) => w.props.keyCarrier === roleIndex(to, n), timeout: 6 });
  }
  return out;
}

// --- Beat 7: L'issue de secours ----------------------------------------------------------------

/**
 * The strip E (x 25-26) is out unless the emergency light q (x 33) is on, and q flips with every
 * new arrival: one body on it, the others jump over it (a file tight enough to keep it pressed is
 * one arrival too). The corridor is 2 high over the strip and the room before it (row 8 solid over
 * x 20-30), so the strip itself can't be jumped. The team lines up on the last floor (B, x 35-40);
 * front first, each jumps over q into the room before the strip (x 27-32), the ones already there
 * shifting left; Ruben, last, steps onto q (E goes in), everyone crosses, and he steps off it
 * (leaving it changes nothing).
 */
const Q_JUMP_FROM = 34.5;
const Q_LAND = 32.3;
const Q_ON = 33.5;

function secours(n: number): Phase[] {
  const c = chain(n);
  const phases: Phase[] = [];
  const line: Phase["do"] = {};
  c.forEach((r, k) => (line[r] = walk(Q_JUMP_FROM + 1.05 * k, { ...never, tol: 0.15 })));
  phases.push({ name: "7. everyone along the last floor to the emergency strip's switch", do: line, until: cond.all(...c.map((r, k) => cond.near(r, Q_JUMP_FROM + 1.05 * k, 0.25))), timeout: 10 });
  for (let k = 0; k < n - 1; k++) {
    const d: Phase["do"] = {};
    for (let j = 0; j < k; j++) d[c[j]!] = walk(Q_LAND - (k - j), { ...never, tol: 0.15 });
    d[c[k]!] = seq(walk(Q_JUMP_FROM, { ...never, tol: 0.12 }), leap(Q_LAND), walk(Q_LAND, { ...never, tol: 0.12 }));
    for (let m = k + 1; m < n; m++) d[c[m]!] = walk(Q_JUMP_FROM + 1.05 * (m - k), { ...never, tol: 0.2 });
    phases.push({ name: `7. ${c[k]} jumps over the switch`, do: d, until: cond.all(cond.near(c[k]!, Q_LAND, 0.2), ...c.slice(0, k).map((r, j) => cond.near(r, Q_LAND - (k - j), 0.3))), timeout: 8 });
  }
  phases.push({ name: "7. R steps onto the switch: the strip goes in", do: { R: walk(Q_ON, { ...never, tol: 0.12 }) }, until: cond.all(lit("q"), cond.near("R", Q_ON, 0.2)), timeout: 6 });
  const across: Phase["do"] = {};
  c.forEach((r, k) => (across[r] = walk(S0_X + k, { ...never, tol: 0.1 })));
  phases.push({ name: "7. everyone across the strip to the portique", do: across, until: cond.all(...c.map((r, k) => cond.near(r, S0_X + k, 0.2))), timeout: 12 });
  return phases;
}

// --- Beat 8: Le portique ---------------------------------------------------------------------

/**
 * The anti-theft gate: three strips that come out together for the first half of each 3 s, P (x
 * 18-19), Q (x 12-13) and R (x 6-7), with two islands between them (x 14-17 and x 8-11, three fit
 * on each) and the door past R (x 2).
 */
const PERIOD = 3;
const S0_X = 20.5;
const ISLES = [14.6, 8.6];
const ISLE_STEP = 1.3;
const PAST_X = 5.4;

/** Where in the clock's period we are, 0..1 (the strips are out in [0, 0.5)). */
const clock = (w: CoopWorld) => {
  const f = (w.levelTick * COOP_DT) / PERIOD;
  return f - Math.floor(f);
};

/**
 * The team crosses like a caterpillar: in each open window everyone moves on one stage at most
 * (before P, island 1, island 2, past R), two neighbours on the rope are never more than one stage
 * apart (two strips and an island are too long for a link), and an island holds three. At each
 * window's start the plan picks, among all the moves the rope allows, the one that moves the most
 * bodies on. The front one carries the key and opens the door; each one goes in once the one
 * behind him is past R.
 */
function portique(n: number): Phase[] {
  const c = chain(n);
  const stage = c.map(() => 0);
  let planned = -1;
  const plan = (w: CoopWorld) => {
    const win = Math.floor((w.levelTick * COOP_DT) / PERIOD);
    const f = clock(w);
    if (win === planned || f < 0.5 || f > 0.56) return;
    planned = win;
    let best: number[] = [...stage];
    let bestScore = -1;
    for (let mask = 0; mask < 1 << n; mask++) {
      const next = stage.map((st, k) => (mask & (1 << k) && st < 3 ? st + 1 : st));
      if (next.some((st, k) => k > 0 && Math.abs(st - next[k - 1]!) > 1)) continue;
      if ([1, 2].some((isle) => next.filter((st) => st === isle).length > 3)) continue;
      const score = next.reduce((a, st) => a + st, 0) * 10 + next.reduce((a, st, k) => a + (st > stage[k]! ? n - k : 0), 0);
      if (score > bestScore) {
        bestScore = score;
        best = next;
      }
    }
    for (let k = 0; k < n; k++) stage[k] = best[k]!;
  };
  const goals: Phase["do"] = {};
  c.forEach((r, k) => {
    let inner: Goal | null = null;
    goals[r] = {
      label: "portique",
      step(cx) {
        const w = cx.w;
        plan(w);
        const now = stage[k]!;
        const behindIn = k === n - 1 || stage[k + 1] === 3 || w.inside[roleIndex(c[k + 1]!, n)];
        if (now === 3 && w.props.doorOpen && behindIn) {
          inner ??= enter();
          return inner.step(cx);
        }
        let x: number;
        if (now === 0) x = S0_X + stage.filter((st, j) => j < k && st === 0).length;
        else if (now < 3) x = ISLES[now - 1]! + ISLE_STEP * stage.filter((st, j) => j < k && st === now).length;
        else x = k === 0 ? 2.5 : Math.max(3.5, PAST_X - stage.filter((st, j) => j > k && st === 3).length);
        return walk(x, { ...never, tol: 0.08 }).step({ ...cx, t: 0 });
      },
      done: (cx) => cx.w.inside[cx.i] === true,
    };
  });
  return [{ name: "8. the portique, in rhythm, and through the door", do: goals, until: cond.won, timeout: 40 }];
}

/** Where body k of the chain waits for the key to come down the line (in the archives, left of the pocket). */
function body2x(k: number): number {
  return 71.5 + k;
}

/** The corridor between the hall and the staircase: le portillon and la borne lourde. */
function corridor(n: number): Phase[] {
  return [...portillon(n), ...borneLourde(n)];
}

export const solution: CoopSolution = (n) => [...accueil(n), ...corridor(n), ...rayonnages(n), ...archives(n), ...passKey(n), ...neons(n), ...reserve(n), ...portique(n)];

// --- Shortcuts that must fail ------------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phase named
// "ATTEMPT", which must fail), then the rest of the level had the attempt worked.

/** The tallest tower the team can build from the floor, bottom up: Ruben, then the friends from the last one (four at most: a fifth can't jump onto a 3.6-high head). */
function towerOf(n: number): Role[] {
  return [...chain(n)].reverse().slice(0, Math.min(4, n));
}

/** Build a tower with its base at x: Ruben walks there, each next one climbs onto the one before. The others wait further left. */
function buildTower(n: number, x: number, label: string): Phase[] {
  const tower = towerOf(n);
  const rest = chain(n).filter((r) => !tower.includes(r));
  const away: Phase["do"] = {};
  rest.forEach((r, k) => (away[r] = walk(x - 2.4 - k, { ...never, tol: 0.2 })));
  const phases: Phase[] = [{ name: `${label}: ${tower[0]} stands at the base`, do: { ...away, [tower[0]!]: walk(x, { ...never, tol: 0.1 }) }, until: cond.near(tower[0]!, x, 0.15), timeout: 10 }];
  for (let i = 1; i < tower.length; i++) phases.push({ name: `${label}: ${tower[i]} climbs onto ${tower[i - 1]}`, do: { ...away, [tower[i]!]: mount(tower[i - 1]!, { side: -1 }) }, until: cond.on(tower[i]!, tower[i - 1]!), timeout: 10 });
  return phases;
}

/** Beat 1 in the dark: the light back off if the walk over the switch left it on. */
function hallDark(n: number): Phase[] {
  const last = chain(n)[0]!;
  return [
    { name: "1. everyone into the hall, clear of the light switch", do: Object.fromEntries(chain(n).map((r, k) => [r, walk(15.6 - (n - 1 - k), never)])), until: cond.all(...chain(n).map((r, k) => cond.near(r, 15.6 - (n - 1 - k), 0.3))), timeout: 10 },
    { name: `1. ${last} switches the light back off`, do: { [last]: when(lit("i"), pressPlate("i", 7.8, 5.6)) }, until: notLit("i"), timeout: 6 },
  ];
}

/** Beat 3 up to F0 standing on L2 in the light (the alcove filled, L1 still there). */
function upToL2(n: number): Phase[] {
  return [...accueil(n), ...corridor(n), ...fillAlcove(n), ...firstClimb(n).slice(0, 5)];
}

export const shortcuts: Record<string, CoopSolution> = {
  /** Beat 2 by walking: the whole team over the counter, one click each, then onto the bridge: it is missing (the team's own parity), the front one falls into the catch pit. */
  "the portillon's bridge without counting": (n) => {
    const front = [...chain(n)].reverse()[0]!;
    return [
      ...accueil(n),
      ...overTheCounter([...chain(n)].reverse(), "u", 25.6, 23.2, 1, "2. le portillon"),
      { name: `ATTEMPT: ${front} walks on across the bridge`, do: { [front]: walk(41.5, { ...never, tol: 0.2 }) }, until: cond.all(cond.standsAbove(front, 17), (w) => body(w, front).cx > 39.2), timeout: 6 },
      ...borneLourde(n),
      ...rayonnages(n),
      ...archives(n),
      ...passKey(n),
      ...neons(n),
      ...reserve(n),
      ...portique(n),
    ];
  },

  /** La borne lourde: Ruben clicks it once on the way (the gate shuts) and walks on to the gate anyway. */
  "the heavy switch's gate after one click": (n) => [
    ...accueil(n),
    ...portillon(n),
    { name: "2b. R over the heavy light switch: the gate shuts", do: { R: walk(46.6, { ...never, tol: 0.15 }) }, until: cond.all(cond.near("R", 46.6, 0.2), lit("L")), timeout: 8 },
    { name: "ATTEMPT: R walks on through the gate", do: { R: walk(52, { ...never, tol: 0.2 }) }, until: (w) => body(w, "R").cx > 51.2, timeout: 5 },
    ...rayonnages(n),
    ...archives(n),
    ...passKey(n),
    ...neons(n),
    ...reserve(n),
    ...portique(n),
  ],

  /** Beat 5 by walking: everyone over both counters, then on to the grille: r and s are equal, it stays shut. */
  "the néons' grille without counting": (n) => [
    ...accueil(n),
    ...corridor(n),
    ...rayonnages(n),
    ...archives(n),
    ...passKey(n),
    ...overTheCounter(chain(n), "rs", 67.4, 70.7, -1, "5. les néons"),
    { name: "ATTEMPT: F0 walks on through the grille", do: { F0: walk(55, { ...never, tol: 0.2 }) }, until: cond.all(cond.standsAbove("F0", 11), (w) => body(w, "F0").cx < 56.8), timeout: 6 },
    ...reserve(n),
    ...portique(n),
  ],

  /** Beat 1 without the shelves of the light: the tallest tower under the chimney, its top jumps for the corridor (a 7-high wall). */
  "a tower over the hall's wall, in the dark": (n) => {
    const tower = towerOf(n);
    const top = tower[tower.length - 1]!;
    return [
      ...hallDark(n),
      ...buildTower(n, 15.6, "1. a tower under the chimney"),
      { name: `ATTEMPT: ${top} jumps from the tower for the corridor`, do: { [top]: seq(leap(18.2, { rise: 0.2 }), wait(0.3), leap(18.2, { rise: 0.35 })) }, until: cond.all(cond.standsAbove(top, 17), (w) => body(w, top).cx > 17.3), timeout: 6 },
      ...corridor(n),
      ...rayonnages(n),
      ...archives(n),
      ...passKey(n),
      ...neons(n),
      ...reserve(n),
      ...portique(n),
    ];
  },

  /** Beat 3's middle step skipped: from L2 (in the light, A) F0 jumps up and left for the room's mouth, shut in the light and by the A shelf. */
  "a jump from L2 into the reading room": (n) => [
    ...upToL2(n),
    {
      name: "ATTEMPT: F0 jumps for the room's mouth from L2: full jumps and short hops",
      do: { F0: seq(leap(PORTE_X), walk(L2_X, { ...never, tol: 0.15 }), leap(PORTE_X, { holdFor: 0.2 }), walk(L2_X, { ...never, tol: 0.15 }), leap(PORTE_X, { rise: 0.25 })) },
      until: cond.all(cond.standsAbove("F0", 11), (w) => body(w, "F0").cx < 93.2),
      timeout: 8,
    },
    ...firstClimb(n).slice(5),
    ...followers(n),
    ...archives(n),
    ...passKey(n),
    ...neons(n),
    ...reserve(n),
    ...portique(n),
  ],

  /** Beat 3's last switch skipped: F0 on L3 (B) with the alcove's light still on; the mouth is shut in the light and nobody is on the mat. */
  "into the room with the light on": (n) => {
    const fc = firstClimb(n);
    return [
      ...accueil(n),
    ...corridor(n),
      ...fillAlcove(n),
      ...fc.slice(0, 7),
      { name: "ATTEMPT: F0 hops for the room's mouth with the light on", do: { F0: seq(leap(PORTE_X), walk(L3_X, { ...never, tol: 0.15 }), leap(PORTE_X, { holdFor: 0.25 }), walk(L3_X, { ...never, tol: 0.15 }), leap(PORTE_X, { rise: 0.2 })) }, until: cond.all(cond.standsAbove("F0", 11), (w) => body(w, "F0").cx < 93.2), timeout: 8 },
      ...fc.slice(7),
      ...followers(n),
      ...archives(n),
      ...passKey(n),
      ...neons(n),
      ...reserve(n),
      ...portique(n),
    ];
  },

  /** Beat 4 in the dark: the climber jumps for the pocket's mouth while it is shut. */
  "into the pocket in the dark": (n) => {
    const up = climber(n);
    const a = archives(n);
    return [
      ...accueil(n),
    ...corridor(n),
      ...rayonnages(n),
      a[0]!,
      setArchive(n, false, "it stays dark"),
      { name: `ATTEMPT: ${up} jumps for the pocket in the dark`, do: { [up]: seq(leap(IN_POCKET, { rise: 0.15 }), walk(JUMP_IN, { ...never, tol: 0.2 }), leap(IN_POCKET, { rise: 0.05 })) }, until: cond.all(cond.standsAbove(up, 9), (w) => body(w, up).cx > 80.1), timeout: 6 },
      ...a.slice(2),
      ...passKey(n),
      ...neons(n),
      ...reserve(n),
      ...portique(n),
    ];
  },

  /**
   * Beat 4, the badges one rope link apart: with the climber on badge b, his neighbour on the rope
   * heads for the far badge's place (x 74-75, a badge from 3 players): the rope stops him short of
   * it (at 2 players there is no badge there at all), the door never opens.
   */
  "the far badge from one link away": (n) => {
    const up = climber(n);
    const nb: Role = n === 2 ? "R" : chain(n)[n - 2]!;
    const a = archives(n);
    const k = a.findIndex((ph) => ph.name.includes("jumps into the pocket"));
    return [
      ...accueil(n),
    ...corridor(n),
      ...rayonnages(n),
      ...a.slice(0, k + 1),
      setArchive(n, false, "the door would open with both badges"),
      { name: `ATTEMPT: ${nb}, ${up}'s neighbour, heads for the far badge`, do: { [nb]: walk(A_X, { ...never, tol: 0.15 }) }, until: (w) => w.props.gates.some((g) => g.thing.char === "g" && g.open), timeout: 6 },
      ...a.slice(k + 1),
      ...passKey(n),
      ...neons(n),
      ...reserve(n),
      ...portique(n),
    ];
  },

  /** Beat 6 without the middle floor (the light left off): from the first floor (A) F0 runs and jumps for the last floor's place as his side hits B behind him; the gap is too wide even in the air. */
  "the réserve's gap in one jump": (n) => {
    const r = reserve(n);
    const aHit = chain(n)[n - 2]!;
    const kHit: Role = n === 2 ? "R" : aHit;
    // As far left on the first floor as the rope lets him go with someone under k.
    const fromX = K_X - 4.4;
    return [
      ...accueil(n),
      ...corridor(n),
      ...rayonnages(n),
      ...archives(n),
      ...passKey(n),
      ...neons(n),
      r[0]!,
      { name: "6. the réserve's light stays off", do: { R: setReserveLight(false) }, until: cond.all(notLit("t"), cond.near("R", T_OFF, 0.3), platesFree("t")), timeout: 6 },
      { name: `6. ${aHit} hits the switch block over the bank: A`, do: { [aHit]: when(active("B"), hop()) }, until: cond.all(active("A"), (w) => w.bodies.every((b) => b.grounded)), timeout: 4 },
      { name: "6. F0 onto the first floor, as far as the rope goes", do: { F0: walk(fromX, { ...never, tol: 0.15 }) }, until: cond.near("F0", fromX, 0.25), timeout: 6 },
      ...(n === 2 ? [{ name: "6. R under the switch block", do: { R: walk(K_X, { ...never, tol: 0.12 }) }, until: cond.near("R", K_X, 0.2), timeout: 4 }] : []),
      {
        name: `ATTEMPT: F0 jumps for the last floor, ${kHit} hits B while he is in the air`,
        do: { F0: leap(38), [kHit]: when((w) => !body(w, "F0").grounded, hop()) },
        until: cond.all(cond.standsAbove("F0", 11), (w) => body(w, "F0").cx < 41.2),
        timeout: 4,
      },
      ...r.slice(3),
      ...portique(n),
    ];
  },

  /** Beat 8 at a run: everyone through the portique without waiting for the spikes. */
  "the portique at a run": (n) => [
    ...accueil(n),
    ...corridor(n),
    ...rayonnages(n),
    ...archives(n),
    ...passKey(n),
    ...neons(n),
    ...reserve(n),
    { name: "8. waiting for the spikes to come out", do: {}, until: (w) => clock(w) > 0.02 && clock(w) < 0.1, timeout: 4 },
    { name: "ATTEMPT: everyone runs for the door", do: { "*": () => enter() }, until: cond.won, timeout: 10 },
  ],

  /** Beat 7 without its click: nobody ever steps on q; each body jumps over the strip while it is out, from a standstill at its edge. The corridor is 2 high over it and its approach. */
  "over the emergency strip from a standstill": (n) => overTheStrip(n, false),

  /** The same with a run-up across the room before the strip. */
  "over the emergency strip at a run": (n) => overTheStrip(n, true),
};

/** Beat 7's strip E (x 25-26) jumped while it is out (q never on): the friends already over q, each in turn jumps E, Ruben hopping q when the last friend's turn comes. */
function overTheStrip(n: number, run: boolean): Phase[] {
  const r = reserve(n);
  const head = r.slice(0, r.findIndex((p) => p.name.startsWith("7. R steps onto")));
  const c = chain(n);
  const LAND = 24;
  const over: Role[] = [];
  const out: Phase[] = [];
  const jumpE = (who: Role, inRoom: Role[]) => {
    const d: Phase["do"] = {};
    const snap = [...over];
    snap.forEach((q, j) => (d[q] = walk(LAND - (snap.length - j) * 0.85, { ...never, tol: 0.2 })));
    inRoom.forEach((q, m) => (d[q] = walk(30.6 + 0.95 * m, { ...never, tol: 0.2 })));
    d[who] = run ? seq(walk(29.6, { ...never, tol: 0.1 }), runLeap(27.5, LAND), walk(LAND, { ...never, tol: 0.15 })) : seq(walk(27.42, { ...never, tol: 0.04 }), jumpTo(LAND), walk(LAND, { ...never, tol: 0.15 }));
    out.push({ name: `ATTEMPT: ${who} jumps over the strip while it is out${run ? ", at a run" : ""}`, do: d, until: cond.all(cond.near(who, LAND, 0.3), ...snap.map((q, j) => cond.near(q, LAND - (snap.length - j) * 0.85, 0.3))), timeout: 8 });
    over.push(who);
  };
  const friendsIn = c.slice(0, -1);
  friendsIn.slice(0, -1).forEach((f, k) => jumpE(f, friendsIn.slice(k + 1)));
  const last = friendsIn[friendsIn.length - 1]!;
  out.push({
    name: "7. R jumps over the switch too",
    do: { [last]: walk(29.6, { ...never, tol: 0.15 }), R: seq(walk(Q_JUMP_FROM, { ...never, tol: 0.12 }), leap(31.4), walk(31.4, { ...never, tol: 0.12 })) },
    until: cond.all(cond.near("R", 31.4, 0.25), cond.near(last, 29.6, 0.3), notLit("q")),
    timeout: 8,
  });
  jumpE(last, ["R"]);
  jumpE("R", []);
  return [...accueil(n), ...corridor(n), ...rayonnages(n), ...archives(n), ...passKey(n), ...neons(n), ...head, ...out, ...portique(n)];
}

// --- Recoveries: a mistake, then the way back ---------------------------------------------------

export const recoveries: Record<string, CoopSolution> = {
  /** Beat 2: the front one walks onto the missing bridge and falls into the catch pit; he climbs out by its steps, and the count is done. */
  "into the portillon's pit": (n) => {
    const order = [...chain(n)].reverse();
    const front = order[0]!;
    const rest: Phase["do"] = {};
    order.slice(1).forEach((r, j) => (rest[r] = walk(30.6 - j, { ...never, tol: 0.2 })));
    return [
      ...accueil(n),
      ...overTheCounter(order, "u", 25.6, 23.2, 1, "2. le portillon"),
      { name: `2. MISTAKE: ${front} walks onto the missing bridge, into the pit`, do: { ...rest, [front]: walk(36.5, { ...never, tol: 0.3, drop: true }) }, until: (w) => feetOf(w, front) > 18.5, timeout: 6 },
      // The rope holds him on the pit's top step: the others give him slack and he jumps back out.
      { name: `2. ${front} jumps back out of the pit from its step`, do: { ...Object.fromEntries(order.slice(1).map((r, j) => [r, walk(32.3 - j, { ...never, tol: 0.2 })])), [front]: seq(wait(0.5), leap(31.4), leap(31.4), leap(31.4)) }, until: cond.all(cond.standsAbove(front, 17), (w) => body(w, front).cx < 33.1), timeout: 12 },
      { name: "2. back in line past the counter", do: Object.fromEntries(order.map((r, j) => [r, walk(25.6 + (n - 1 - j), { ...never, tol: 0.2 })])), until: cond.all(...order.map((r, j) => cond.near(r, 25.6 + (n - 1 - j), 0.3))), timeout: 10 },
      portillonRecount(order[n - 1]!, 25.6, `2. the count again: ${order[n - 1]} clicks the counter until the bridge is there`),
      ...borneLourde(n),
      ...rayonnages(n),
      ...archives(n),
      ...passKey(n),
      ...neons(n),
      ...reserve(n),
      ...portique(n),
    ];
  },

  /** Beat 5: Ruben clicks the wrong counter first (s with both off, r with both on); the next clicks mend it. */
  "the néons' wrong counter": (n) => [
    ...accueil(n),
    ...corridor(n),
    ...rayonnages(n),
    ...archives(n),
    ...passKey(n),
    ...overTheCounter(chain(n), "rs", 67.4, 70.7, -1, "5. les néons"),
    { name: "5. MISTAKE: R clicks the other counter (s with both off, r with both on)", do: { R: wrongNeon() }, until: (w) => !gateOpen("J")(w) && cond.near("R", 67.4, 0.2)(w) && platesFree("rs")(w), timeout: 8 },
    neonsRecount("5. R counts again until the bridge is there"),
    ...reserve(n),
    ...portique(n),
  ],

  /** Beat 3, the old habit: the switch block hit before the light. L1 goes from under F0, who drops into the dip; he hops back to the rim's end, the switch block again (A), and the climb goes on. */
  "the switch block before the light": (n) => {
    const hit = hitter(n);
    const fc = firstClimb(n);
    return [
      ...accueil(n),
    ...corridor(n),
      ...fillAlcove(n),
      ...fc.slice(0, 3),
      { name: "3. F0 settles on L1", do: {}, until: cond.all(cond.standsAbove("F0", 15), (w) => body(w, "F0").grounded), timeout: 3 },
      { name: `3. MISTAKE: ${hit} hits the switch block first: L1 goes, F0 drops into the dip`, do: { [hit]: seq(walk(UNDER_W, { ...never, tol: 0.35 }), hop()) }, until: cond.all(active("B"), (w) => body(w, "F0").grounded && feetOf(w, "F0") > 16.9), timeout: 4 },
      { name: "3. F0 hops back onto the rim's end", do: { F0: seq(walk(95.2, { ...never, tol: 0.2 }), leap(RIM_END), walk(RIM_END, { ...never, tol: 0.15 })) }, until: cond.near("F0", RIM_END, 0.3), timeout: 6 },
      { name: `3. ${hit} hits it again: A, L1 is back`, do: { [hit]: seq(walk(UNDER_W, { ...never, tol: 0.35 }), hop()) }, until: cond.all(active("A"), (w) => body(w, hit).grounded), timeout: 3 },
      // Fresh goals: the bots' goals keep their state, a phase is played once.
      ...firstClimb(n).slice(1),
      ...followers(n),
      ...archives(n),
      ...passKey(n),
      ...neons(n),
      ...reserve(n),
      ...portique(n),
    ];
  },

  /**
   * Beat 4: the climber walks right into the key's alcove, off his badge. Its floor is a badge b
   * of its own, so the door stays open (or opens again) and he walks back out; at 2 players the
   * rope holds F0 in the door anyway.
   */
  "into the key's alcove": (n) => {
    const up = climber(n);
    const a = archives(n);
    const k = a.findIndex((ph) => ph.name.includes("steps into the door"));
    let t0 = -1;
    return [
      ...accueil(n),
    ...corridor(n),
      ...rayonnages(n),
      ...a.slice(0, k),
      {
        name: `4. MISTAKE: ${up} walks on into the key's alcove`,
        do: { [up]: walk(84.6, { ...never, tol: 0.1 }) },
        until: (w) => {
          if (t0 < 0) t0 = w.tick;
          return cond.keyTaken(w) && (cond.near(up, 84.5, 0.2)(w) || w.tick - t0 > Math.round(2 / COOP_DT));
        },
        timeout: 6,
      },
      { name: `4. ${up} walks back onto badge b`, do: { [up]: walk(IN_POCKET, { ...never, tol: 0.15 }) }, until: cond.near(up, IN_POCKET, 0.25), timeout: 6 },
      ...a.slice(k + 1),
      ...passKey(n),
      ...neons(n),
      ...reserve(n),
      ...portique(n),
    ];
  },
};

