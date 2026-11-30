/**
 * Bot solution of "Les Partiels" (coop09.ts), the ways round it that must fail, and the mistakes
 * the team comes back from. Roles: R is Ruben, F0..F3 the friends in seat order; here F0 walks in
 * front and Ruben at the back (the level's `rubenSpawnsLeft`). Map, beats, the wall's margins and
 * the windows: docs/coop-levels/coop09.md.
 */
import { cond, enter, friends, idle, jumpTo, mount, roleIndex, seq, use, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import type { CoopWorld } from "../world";

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const feetOf = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;
const never = { jump: "never" as const };
/** Front to back: F0 leads, Ruben last. */
const line = (n: number): Role[] => [...friends(n), "R"];
const allNear = (spots: Array<[Role, number]>, tol = 0.3) => cond.all(...spots.map(([r, x]) => cond.near(r, x, tol)));
const goTo = (spots: Array<[Role, number]>, o: Parameters<typeof walk>[1] = never): Phase["do"] => Object.fromEntries(spots.map(([r, x]) => [r, walk(x, o)]));
/** Front to back from x, spaced by gap. */
const queue = (roles: Role[], x: number, gap = 0.9): Array<[Role, number]> => roles.map((r, k) => [r, x - gap * k]);
/** Level time, seconds (the clock of the saws and spikes; back to 0 at every restart). */
const clock = (w: CoopWorld) => w.levelTick * COOP_DT;
/** True while the level clock, modulo `period`, is in [from, to) (wrapping). */
export const clockIn = (period: number, from: number, to: number) => (w: CoopWorld) => {
  const t = clock(w) % period;
  const a = ((from % period) + period) % period;
  const b = ((to % period) + period) % period;
  return a <= b ? t >= a && t < b : t >= a || t < b;
};
const linkOn = (link: string) => (w: CoopWorld) => w.props.signals.get(link) === true;
const crateX = (w: CoopWorld) => w.props.crates.find((c) => c.thing.char === "c")!.x;
const standing = (r: Role) => (w: CoopWorld) => body(w, r).grounded && Math.abs(body(w, r).vx) < 0.3;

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

/** Run towards x and jump once the centre passes xJump, steering to x; done once landed again. */
export function runJump(xJump: number, x: number): Goal {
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

/** Push right until the PC tower is at x (or further), then stand. */
function pushTo(x: number): Goal {
  return { label: `push the PC to ${x}`, step: (c) => (crateX(c.w) < x ? BIT_RIGHT : 0), done: (c) => crateX(c.w) >= x - 1e-3 };
}

/** Walk to `waitX`, then on to `x` once `go` holds (checked only once there and standing). */
function waitAndGo(waitX: number, go: (w: CoopWorld) => boolean, x: number, o: Parameters<typeof walk>[1] = never): Goal {
  const a = walk(waitX, { ...o, tol: 0.15 });
  const b = walk(x, o);
  let going = false;
  let t0 = 0;
  return {
    label: `to ${waitX}, then ${x}`,
    step(c) {
      if (!going) {
        const there = a.done!(c);
        if (there && go(c.w)) {
          going = true;
          t0 = c.t;
        } else return there ? 0 : a.step(c);
      }
      return b.step({ ...c, t: c.t - t0 });
    },
    done: (c) => going && b.done!(c),
  };
}

/** Jump onto a one-cell table at x (from beside it, or from another table) and stand on its middle. */
function onto(x: number): Goal {
  return seq(hopTo(x), walk(x, { ...never, tol: 0.08 }));
}

/**
 * A full jump that lands at x: rises 0.12 s, then steers for a horizontal speed proportional to
 * the distance left (a short hop between one-cell tables does not overshoot); done once landed.
 */
function hopTo(x: number): Goal {
  let air = 0;
  return {
    label: `hop to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (!b.grounded) air++;
      let bits = c.t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : c.t < 50 ? BIT_JUMP : 0;
      if (c.t >= 14 || Math.abs(x - b.cx) > 1.5) {
        const dx = x - b.cx;
        const want = Math.sign(dx) * Math.min(7, Math.abs(dx) * 5);
        if (b.vx < want - 0.4) bits |= BIT_RIGHT;
        else if (b.vx > want + 0.4) bits |= BIT_LEFT;
      }
      return bits;
    },
    done: (c) => air > 3 && c.w.bodies[c.i]!.grounded,
  };
}

// --- Beat 1: ponctualité (the whole team's minuterie, the timed bridge) ---------------------
/** The minuterie p (x 7-12, need W), the bridge b (x 13-19) over the ditch, the PC tower at x 24. */
const ON_P = 12.4;
const LANDING = 23.5;

function ponctualite(n: number): Phase[] {
  const l = line(n);
  const onP = queue(l, ON_P);
  const landed = queue(l, LANDING, 0.85);
  return [
    { name: "1. everyone on the minuterie", do: goTo(onP), until: cond.all(allNear(onP), cond.plateActive("p")), timeout: 12 },
    { name: "1. « Go ! »: everyone across the timed bridge", do: goTo(landed), until: allNear(landed), timeout: 8 },
  ];
}

// --- Beat 2: le correcteur (the PC tower under two clock saws, the relay of plates, the step) --
/**
 * The PC tower c (x 24, 1 x 2, need 2), saw g (x 27, period 6, up at t = 0: open while t mod 6 is
 * outside 2-4), saw h (x 33, up at t = 3: closed 5-7), plates m (x 35-36) and r (x 40-41, at the
 * foot of the step, 4 high) on the gate e (x 37). The whole line pushes (a row's strengths add up).
 */
const SAWS = { period: 6, gFrom: 4.05, hFrom: 1.05 };
const BOX_AT_G = 27.1;
const BOX_AT_H = 32.6;
const BOX_HOME = 41;
const LEDGE = 21;

function correcteur(n: number): Phase[] {
  const l = line(n);
  const push = (x: number, from?: number): Phase["do"] => Object.fromEntries(l.map((r) => [r, from === undefined ? pushTo(x) : when(clockIn(SAWS.period, from, from + 0.3), pushTo(x))]));
  const phases: Phase[] = [
    { name: "2. the PC pushed up to the first saw", do: push(BOX_AT_G), until: (w) => crateX(w) >= BOX_AT_G - 1e-3, timeout: 8 },
    { name: "2. under the first saw as it rises, the PC between the saws", do: push(BOX_AT_H, SAWS.gFrom), until: (w) => crateX(w) >= BOX_AT_H - 1e-3, timeout: 10 },
    {
      name: "2. under the second saw as it rises, the PC over plate m (the gate opens), through the gate onto plate r",
      do: push(BOX_HOME, SAWS.hFrom),
      until: cond.all((w) => crateX(w) >= BOX_HOME - 1e-3, cond.gateOpen("e")),
      timeout: 10,
    },
  ];
  // Up the PC tower onto the ledge, front first; the ones up walk on into the QCM room.
  l.forEach((r, k) => {
    const up: Phase["do"] = Object.fromEntries(l.slice(0, k).map((q, j) => [q, walk(43.6 + 0.9 * (k - 1 - j), never)]));
    phases.push({
      name: `2. ${r} up the PC tower onto the ledge`,
      do: { ...up, ...goTo(queue(l.slice(k + 1), 40.35 - 0.9)), [r]: seq(walk(40.35, { ...never, tol: 0.15 }), jumpTo(41.5), jumpTo(43.0)) },
      until: cond.all(cond.standsAbove(r, LEDGE), (w) => body(w, r).cx > 42.4),
      timeout: 8,
    });
  });
  return phases;
}

// --- Beat 3: le QCM (four toggles, three guards, the gate a & !b & c & !d) ---------------------
/**
 * Tables B (x 45), A (x 47, need 2), D (x 49), C (x 51), one cell each, top 11 (2 over the floor,
 * 13); the gaps x 46, 48 and 50, the free floor x 52, the gate x 53 on qa & !qb & qc & !qd. A's
 * spikes are in while qb is on, D's while qa is on, C's while qd is on.
 */
const TOP = 19;
const ON_B = 45.5;
const ON_A = 47.5;
const ON_D = 49.5;
const ON_C = 51.5;
const LEFT_B = 44.35;
const GAP_BA = 46.5;
const GAP_AD = 48.5;
const GAP_DC = 50.5;
const RIGHT_C = 52.4;
const onTable = (r: Role, x: number) => cond.all(cond.near(r, x, 0.25), (w) => feetOf(w, r) <= TOP + 0.01);
const onFloor = (r: Role) => (w: CoopWorld) => feetOf(w, r) > 20.9 && body(w, r).grounded;

function qcm(n: number): Phase[] {
  const l = line(n);
  const exit: Array<[Role, number]> = [...queue(friends(n), WAIT_LAST + 0.9 * (n - 2)), ["R", RIM]];
  if (n === 2) {
    // F0 answers B, D, C, then D and B again; Ruben (2) answers A.
    return [
      { name: "3. F0 left of B, Ruben behind him", do: goTo([["F0", LEFT_B], ["R", 43.4]]), until: allNear([["F0", LEFT_B], ["R", 43.4]], 0.15), timeout: 8 },
      { name: "3. F0 on B: A's spikes go in", do: { F0: onto(ON_B) }, until: cond.all(linkOn("qb"), onTable("F0", ON_B)), timeout: 6 },
      { name: "3. Ruben under B into the gap, onto A (he weighs 2): D's spikes go in", do: { R: seq(walk(GAP_BA, { ...never, tol: 0.1 }), onto(ON_A)) }, until: cond.all(linkOn("qa"), onTable("R", ON_A)), timeout: 8 },
      { name: "3. F0 over Ruben onto D: C's spikes go in", do: { F0: onto(ON_D) }, until: cond.all(linkOn("qd"), onTable("F0", ON_D)), timeout: 6 },
      { name: "3. F0 onto C", do: { F0: onto(ON_C) }, until: cond.all(linkOn("qc"), onTable("F0", ON_C)), timeout: 6 },
      { name: "3. Ruben off A, into the gap right of it", do: { R: walk(GAP_AD, { tol: 0.1 }) }, until: cond.all(cond.near("R", GAP_AD, 0.15), onFloor("R")), timeout: 6 },
      { name: "3. F0 back onto D (off): C's spikes come out", do: { F0: onto(ON_D) }, until: cond.all((w) => !linkOn("qd")(w), onTable("F0", ON_D)), timeout: 6 },
      { name: "3. F0 over A onto B (off): A's spikes come out, the gate opens", do: { F0: onto(ON_B) }, until: cond.all(cond.gateOpen("x"), onTable("F0", ON_B)), timeout: 6 },
      { name: "3. down under the tables, through the gate, the friends over the pit", do: { F0: seq(walk(LEFT_B - 0.1, { ...never, tol: 0.15 }), walk(exit[0]![1])), R: when(onFloor("F0"), walk(RIM, never)) }, until: allNear(exit, 0.2), timeout: 12 },
    ];
  }
  // From 3: Ruben answers B (twice); two friends answer A as a tower; F0 answers D, C and D again.
  const base: Role = n === 3 ? "F1" : "F2";
  const top: Role = n === 3 ? "F0" : "F1";
  const spare = l.filter((r) => r !== base && r !== top && r !== "F0" && r !== "R");
  const waits: Array<[Role, number]> = [["R", LEFT_B], ...spare.map((r): [Role, number] => [r, GAP_BA]), [base, GAP_AD], ...(top !== "F0" ? [[top, ON_D] as [Role, number], ["F0", GAP_DC] as [Role, number]] : [["F0", RIGHT_C] as [Role, number]])];
  const phases: Phase[] = [
    { name: "3. into place: Ruben left of B, the tower's base right of A, F0 right of C", do: goTo(waits), until: allNear(waits, 0.15), timeout: 10 },
    { name: "3. Ruben on B: A's spikes go in", do: { R: onto(ON_B) }, until: cond.all(linkOn("qb"), onTable("R", ON_B)), timeout: 6 },
    { name: `3. ${base} onto A`, do: { [base]: onto(ON_A) }, until: onTable(base, ON_A), timeout: 6 },
    { name: `3. ${top} onto ${base}'s head: A (2) answered, D's spikes go in`, do: { [base]: walk(ON_A, { ...never, tol: 0.05 }), [top]: seq(walk(GAP_AD, { ...never, tol: 0.1 }), mount(base, { side: 1 })) }, until: cond.all(linkOn("qa"), cond.on(top, base)), timeout: 8 },
  ];
  const hold = { [base]: walk(ON_A, { ...never, tol: 0.05 }) };
  if (top === "F0") {
    phases.push({ name: `3. F0 from ${base}'s head onto D: C's spikes go in`, do: { ...hold, F0: onto(ON_D) }, until: cond.all(linkOn("qd"), onTable("F0", ON_D)), timeout: 6 });
  } else {
    phases.push({ name: "3. F0 onto D: C's spikes go in", do: { ...hold, F0: onto(ON_D) }, until: cond.all(linkOn("qd"), onTable("F0", ON_D)), timeout: 6 });
  }
  phases.push({ name: "3. F0 onto C", do: { ...hold, ...(top !== "F0" ? { [top]: idle() } : {}), F0: onto(ON_C) }, until: cond.all(linkOn("qc"), onTable("F0", ON_C)), timeout: 6 });
  if (top !== "F0") {
    phases.push({ name: `3. ${top} off ${base}'s head into the gap, under D to the gap right of it`, do: { ...hold, [top]: seq(walk(GAP_AD, { ...never, tol: 0.2 }), walk(GAP_DC, { ...never, tol: 0.15 })) }, until: cond.all(onFloor(top), cond.near(top, GAP_DC, 0.2)), timeout: 6 });
    phases.push({ name: `3. ${base} off A, into the gap right of it`, do: { [base]: walk(GAP_AD, { tol: 0.1 }) }, until: cond.all(onFloor(base), cond.near(base, GAP_AD, 0.15)), timeout: 6 });
  }
  phases.push({ name: "3. F0 back onto D (off): C's spikes come out", do: { ...(top === "F0" ? hold : {}), F0: onto(ON_D) }, until: cond.all((w) => !linkOn("qd")(w), onTable("F0", ON_D)), timeout: 6 });
  if (top === "F0") phases.push({ name: `3. ${base} off A, into the gap right of it`, do: { [base]: walk(GAP_AD, { tol: 0.1 }) }, until: cond.all(onFloor(base), cond.near(base, GAP_AD, 0.15)), timeout: 6 });
  phases.push({ name: "3. Ruben jumps again on B (off): A's spikes come out, the gate opens", do: { R: hop() }, until: cond.all(cond.gateOpen("x"), standing("R")), timeout: 6 });
  phases.push({
    name: "3. down under the tables, through the gate, the friends over the pit",
    do: { ...goTo(exit.filter(([r]) => r !== "R"), {}), F0: seq(walk(GAP_DC, { ...never, tol: 0.2 }), walk(exit[0]![1])), R: seq(walk(GAP_BA, { tol: 0.15 }), walk(RIM, never)) },
    until: allNear(exit, 0.2),
    timeout: 12,
  });
  return phases;
}

// --- Beat 4: le labo (Ruben's inverted prompt opens the session, the spring, the clock saw) ---
/**
 * The pit (x 56-57, floor 16) with the terminal « Fermer la session » (x 56) and the spring (x 57,
 * top 15); the waiting floor (x 58-61); the session's bridge n (x 62-68) over the deadly pit; the
 * saw y (x 65, period 5: open while t mod 5 is outside 1.67-3.33).
 */
const WAIT_LAST = 58.8;
const RIM = 55.4;
const AT_TERMINAL = 56.5;
const BEFORE_Y = 64.2;
const SAW_Y = { period: 5, from: 3.35, to: 4.4 };
const B5_APPROACH = 72.6;

function labo(n: number): Phase[] {
  const l = line(n);
  const fs = friends(n);
  const approach = queue(l, B5_APPROACH, 0.8);
  return [
    { name: "4. Ruben drops into the pit, in front of the terminal", do: { R: walk(AT_TERMINAL, { jump: "never", drop: true, tol: 0.15 }) }, until: cond.all(cond.near("R", AT_TERMINAL, 0.2), (w) => feetOf(w, "R") > 23.9), timeout: 5 },
    { name: "4. Ruben types « Fermer la session »: inverted, it opens", do: { R: when(clockIn(SAW_Y.period, 0.9, 1.1), use()) }, until: linkOn("session"), timeout: 6 },
    {
      name: "4. the spring throws Ruben out; everyone over the bridge under the saw",
      do: {
        ...Object.fromEntries(approach.filter(([r]) => r !== "R").map(([r, x], k) => [r, waitAndGo(BEFORE_Y - 0.9 * k, clockIn(SAW_Y.period, SAW_Y.from, SAW_Y.to), x)])),
        R: seq(jumpTo(57.6, { holdFor: 0.1 }), waitAndGo(BEFORE_Y - 0.9 * fs.length, clockIn(SAW_Y.period, SAW_Y.from, SAW_Y.to + 0.6), approach[n - 1]![1])),
      },
      until: allNear(approach),
      timeout: 12,
    },
  ];
}

/** The QCM's exit queue: the friends on the waiting floor (the last at 58.8), Ruben at the pit's rim. */
void WAIT_LAST;
void RIM;

// --- Beat 5: l'escalier A/B ---------------------------------------------------------------
/** S1 (A, x 74-79, top 11), the switch over x 74, S2h (B, x 74-75, top 10), S2 (B, x 76-84, top 9), the tunnel (floor 9) from x 85. */
const UNDER_S = 74.5;
const s1Spots = (n: number) => queue([...line(n)].reverse(), UNDER_S, -1.0).reverse() as Array<[Role, number]>;

function toStaircase(n: number): Phase[] {
  const l = line(n);
  const spots = s1Spots(n);
  const phases: Phase[] = [];
  l.forEach((r, k) => {
    const up: Array<[Role, number]> = spots.slice(0, k + 1).map(([q, x]) => [q, x - 1.0 * (n - 1 - k)]);
    const behind: Phase["do"] = goTo(queue(l.slice(k + 1), B5_APPROACH - 0.1, 0.8));
    phases.push({
      name: `5. ${r} up onto S1`,
      do: { ...behind, ...goTo(up.slice(0, k)), [r]: seq(walk(73.4, { ...never, tol: 0.15 }), jumpTo(UNDER_S, { rise: 0.15 }), walk(UNDER_S, { ...never, tol: 0.1 })) },
      until: cond.all(cond.standsAbove(r, 19), allNear(up, 0.15)),
      timeout: 6,
    });
  });
  return phases;
}

function countdown(): Phase[] {
  return [
    {
      name: "5. « 3, 2, 1, saute ! »: everyone jumps, Ruben's head hits the switch: S1 goes, S2 appears under them",
      do: { "*": () => hop() },
      until: cond.all((w) => w.props.active === "B", cond.allAbove(18)),
      timeout: 4,
    },
  ];
}

// --- Beat 6: le pont fragile ----------------------------------------------------------------
/** The tunnel (floor 9) from x 85, the fragile bridge x 86-88 over a pit 3 deep (floor 12) with clock spikes (period 5, out 0-1.5), the door x 98. */
const BRIDGE_END = 84.4;
const FAR_SIDE = 88.6;
const PIT_SPIKES = { period: 5, from: 1.55, to: 1.75 };

function toBridge(n: number): Phase[] {
  const inTunnel = queue(line(n), BRIDGE_END, 0.9);
  return [{ name: "6. along S2 into the tunnel", do: goTo(inTunnel, {}), until: allNear(inTunnel, 0.3), timeout: 12 }];
}

function crossBridge(n: number): Phase[] {
  const fs = friends(n);
  const l = line(n);
  return fs.map((f, k) => {
    const spots: Array<[Role, number]> = [...queue(fs.slice(0, k + 1), FAR_SIDE + 1.2 * k, 1.2), ...queue(l.slice(k + 1), BRIDGE_END, 0.9)];
    return { name: `6. ${f} crosses the fragile bridge, alone`, do: goTo(spots), until: allNear(spots, 0.3), timeout: 8 };
  });
}

function haulAndDoor(n: number): Phase[] {
  const haul = queue(friends(n), 96.3, 0.9);
  return [
    { name: "6. Ruben steps on as the spikes go in: the bridge gives, he drops into the pit", do: { R: when(clockIn(PIT_SPIKES.period, PIT_SPIKES.from, PIT_SPIKES.to), walk(86, never)) }, until: (w) => feetOf(w, "R") > 19.9, timeout: 8 },
    { name: "6. « Remonte-le ! »: the friends walk on, Ruben is hauled up", do: goTo(haul), until: cond.all(cond.standsAbove("R", 17), (w) => body(w, "R").cx > 88.2), timeout: 12 },
    ...remise(n),
  ];
}

// --- Beat 7: la remise des copies (two springs up the shaft, a clock saw over the first) -------
/**
 * The spring s1 at the tunnel's end (x 97, top 16) under the saw z (x 96.5-98.5, y 13.5, period 3:
 * at its right end at t = 0, its left end at t = 1.5); L1 (x 92-95, top 13) with the springs s2 at
 * its left end (x 92-93, top 12) under the gap to L2 (x 94-98, top 9) and the door (x 98).
 */
const S1_FOOT = 96.0;
const L1_LAND = 95.4;
const L1_STEP = 94.5;
const L1_TOP = 13;
const L2_TOP = 10;
/** Hop right onto the first spring; once thrown, steer left onto L1 (to x). */
function upSpring1(x: number): Goal {
  let air = 0;
  let launched = false;
  return {
    label: "onto the spring, up onto L1",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (!b.grounded) air++;
      if (b.vy < -17) launched = true;
      let bits = c.t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : c.t < 10 ? BIT_JUMP : 0;
      if (!launched) {
        const want = Math.max(-7, Math.min(7, (97.4 - b.cx) * 5));
        bits |= b.vx < want - 0.4 ? BIT_RIGHT : b.vx > want + 0.4 ? BIT_LEFT : 0;
      }
      else if (b.y + b.height < L1_TOP - 0.3) bits |= b.cx > x + 0.1 ? BIT_LEFT : 0;
      return bits;
    },
    done: (c) => air > 3 && launched && c.w.bodies[c.i]!.grounded,
  };
}
/** Hop left onto the second springs (from L1); once thrown, steer right onto L2 (to x). */
function upSpring2(x: number): Goal {
  let air = 0;
  let launched = false;
  return {
    label: "onto the second springs, up onto L2",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (!b.grounded) air++;
      if (b.vy < -17) launched = true;
      let bits = c.t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : c.t < 12 ? BIT_JUMP : 0;
      if (!launched) bits |= b.cx > 93.1 ? BIT_LEFT : b.cx < 92.9 ? BIT_RIGHT : 0;
      else if (b.y + b.height < L2_TOP - 0.05) bits |= b.cx < x - 0.1 ? BIT_RIGHT : 0;
      else bits |= b.cx < 94.3 ? BIT_RIGHT : b.cx > 94.45 ? BIT_LEFT : 0;
      return bits;
    },
    done: (c) => air > 3 && launched && c.w.bodies[c.i]!.grounded,
  };
}

function remise(n: number): Phase[] {
  const l = line(n);
  const onL1 = (r: Role) => (w: CoopWorld) => body(w, r).grounded && Math.abs(feetOf(w, r) - L1_TOP) < 0.05;
  const upOrIn = (r: Role) => (w: CoopWorld) => w.inside[roleIndex(r, w.bodies.length)] === true || (body(w, r).grounded && Math.abs(feetOf(w, r) - L2_TOP) < 0.05);
  const thrown = (r: Role) => (w: CoopWorld) => !body(w, r).grounded && feetOf(w, r) < 15;
  const phases: Phase[] = [];
  l.forEach((r, k) => {
    const below: Phase["do"] = Object.fromEntries(l.slice(k + 1).map((q, j) => [q, seq(walk(S1_FOOT - 0.9 * (j + 1), never), when(thrown(r), walk(S1_FOOT - 0.9 * j, never)))]));
    const up: Phase["do"] = Object.fromEntries(l.slice(0, Math.max(0, k - 2)).map((q) => [q, enter()]));
    if (k > 1) up[l[k - 2]!] = seq(walk(97.3, never), when(upOrIn(l[k - 1]!), enter()));
    if (k > 0) up[l[k - 1]!] = seq(when(thrown(r), walk(L1_STEP, { ...never, tol: 0.1 })), when(onL1(r), upSpring2(96.4)), walk(96.4, never));
    phases.push({
      name: `7. ${r} onto the spring as the saw swings away, up onto L1${k > 0 ? `; ${l[k - 1]} up the second springs onto L2` : ""}`,
      do: { ...up, ...below, [r]: seq(walk(S1_FOOT, { ...never, tol: 0.1 }), when(clockIn(3, 2.72, 2.8), upSpring1(L1_LAND)), walk(L1_LAND, { ...never, tol: 0.15 })) },
      until: cond.all(onL1(r), cond.near(r, L1_LAND, 0.2), ...(k > 0 ? [upOrIn(l[k - 1]!)] : [])),
      timeout: 10,
    });
  });
  const last = l[n - 1]!;
  phases.push({ name: `7. ${last} up the second springs onto L2, everyone through the door`, do: { "*": () => when(upOrIn(last), enter()), [l[n - 2]!]: seq(walk(97.3, never), when(upOrIn(last), enter())), [last]: seq(walk(L1_STEP, { ...never, tol: 0.1 }), upSpring2(96.4), enter()) }, until: cond.won, timeout: 15 });
  return phases;
}

export const solution: CoopSolution = (n) => [
  ...ponctualite(n),
  ...correcteur(n),
  ...qcm(n),
  ...labo(n),
  ...toStaircase(n),
  ...countdown(),
  ...toBridge(n),
  ...crossBridge(n),
  ...haulAndDoor(n),
];

export const shortcuts: Record<string, CoopSolution> = {};
export const recoveries: Record<string, CoopSolution> = {};
