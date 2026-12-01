/**
 * Bot solution of "Les Partiels" (coop09.ts), the ways round it that must fail, and the mistakes
 * the team comes back from. Roles: R is Ruben, F0..F3 the friends in seat order; here F0 walks in
 * front and Ruben at the back (the level's `rubenSpawnsLeft`). Map, beats, the wall's margins and
 * the windows: docs/coop-levels/coop09.md.
 */
import { cond, enter, friends, idle, jumpTo, mount, roleIndex, seq, use, wait, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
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

/** A goal that ends when `done` holds (whatever the goal itself would say). */
function until(g: Goal, done: (w: CoopWorld) => boolean): Goal {
  return { label: g.label, step: (c) => g.step(c), done: (c) => done(c.w) };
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
 * The PC tower c (x 24, 1 x 2, need 2; a crate stop at x 23), saw g (x 27, period 6, up at t = 0: open
 * while t mod 6 is outside 2-4), saw h (x 33, up at t = 3: closed 5-7), the door spikes e (x 37, out
 * unless pc), plates m (x 35-36) and r (x 38-39, at the foot of the step, 4 high, x 40). The whole line
 * pushes (a row's strengths add up): its back stands on m while the PC crosses the strip, the PC rests
 * on r against the step and holds the strip in while the last one leaves m.
 */
const SAWS = { period: 6, gFrom: 4.05, hFrom: 1.05 };
const BOX_AT_G = 27.1;
const BOX_AT_H = 32.6;
const BOX_HOME = 39;
const LEDGE = 21;

function correcteur(n: number): Phase[] {
  const l = line(n);
  const push = (x: number, from?: number): Phase["do"] => Object.fromEntries(l.map((r) => [r, from === undefined ? pushTo(x) : when(clockIn(SAWS.period, from, from + 0.3), pushTo(x))]));
  const phases: Phase[] = [
    { name: "2. the PC pushed up to the first saw", do: push(BOX_AT_G), until: (w) => crateX(w) >= BOX_AT_G - 1e-3, timeout: 8 },
    { name: "2. under the first saw as it rises, the PC between the saws", do: push(BOX_AT_H, SAWS.gFrom), until: (w) => crateX(w) >= BOX_AT_H - 1e-3, timeout: 10 },
    {
      name: "2. under the second saw as it rises, the PC over plate m (the spikes go in), over the strip onto plate r",
      do: push(BOX_HOME, SAWS.hFrom),
      until: cond.all((w) => crateX(w) >= BOX_HOME - 1e-3, linkOn("pc")),
      timeout: 10,
    },
  ];
  // Up the PC tower onto the ledge, front first; the ones up walk on into the QCM room.
  l.forEach((r, k) => {
    // The ones up wait by the ledge's edge (a short rope to the climber below), and step on once he is on the PC.
    const onBox = (w: CoopWorld) => body(w, r).grounded && Math.abs(feetOf(w, r) - (LEDGE + 2)) < 0.05;
    const up: Phase["do"] = Object.fromEntries(l.slice(0, k).map((q, j) => [q, seq(walk(40.45 + 0.9 * (k - 1 - j), { ...never, tol: 0.1 }), when(onBox, walk(41.6 + 0.9 * (k - 1 - j), never)))]));
    phases.push({
      name: `2. ${r} up the PC tower onto the ledge`,
      do: { ...up, ...goTo(queue(l.slice(k + 1), 38.35 - 0.9)), [r]: seq(walk(38.35, { ...never, tol: 0.15 }), jumpTo(39.5), jumpTo(41.0)) },
      until: cond.all(cond.standsAbove(r, LEDGE), (w) => body(w, r).cx > 40.4),
      timeout: 8,
    });
  });
  return phases;
}

// --- Beat 3: le QCM (four toggles, three guards, the gate a & !b & c & !d) ---------------------
/**
 * Tables B (x 45), A (x 47, need 2), D (x 49), C (x 51), one cell each, top 19 (2 over the floor,
 * 21); the gaps x 46, 48 and 50, the free floor x 52, the gate x 53 on qa & !qb & qc & !qd. A's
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

/** From 3 players: where everyone waits for the QCM (Ruben left of B, the tower's base right of A, its top under D, F0 right of D or C). */
function qcmWaits(n: number): Array<[Role, number]> {
  const l = line(n);
  const base: Role = n === 3 ? "F1" : "F2";
  const top: Role = n === 3 ? "F0" : "F1";
  const spare = l.filter((r) => r !== base && r !== top && r !== "F0" && r !== "R");
  return [["R", LEFT_B], ...spare.map((r): [Role, number] => [r, GAP_BA]), [base, GAP_AD], ...(top !== "F0" ? [[top, ON_D] as [Role, number], ["F0", GAP_DC] as [Role, number]] : [["F0", RIGHT_C] as [Role, number]])];
}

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
  void spare;
  const waits = qcmWaits(n);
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
 * The pit (x 56-57, floor 24) with the terminal « Fermer la session » (x 56) and the spring (x 57,
 * top 23); the waiting floor (x 58-61); the session's bridge n (x 62-68) over the deadly pit; the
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
    {
      name: "4. Ruben types « Fermer la session » (inverted, it opens), the spring throws him out; everyone over the bridge under the saw",
      do: {
        // The last friend (Ruben's neighbour on the rope) steps onto the bridge only once Ruben is thrown out of the pit.
        ...Object.fromEntries(approach.filter(([r]) => r !== "R").map(([r, x], k) => [r, when(k === fs.length - 1 ? (w) => linkOn("session")(w) && feetOf(w, "R") < 20.5 : linkOn("session"), waitAndGo(BEFORE_Y - 0.9 * k, clockIn(SAW_Y.period, SAW_Y.from, SAW_Y.to), x))])),
        R: seq(when(clockIn(SAW_Y.period, 0.9, 1.1), use()), jumpTo(57.6, { holdFor: 0.1 }), waitAndGo(BEFORE_Y - 0.9 * fs.length, clockIn(SAW_Y.period, SAW_Y.from, SAW_Y.to + 0.6), approach[n - 1]![1])),
      },
      until: allNear(approach),
      timeout: 12,
    },
  ];
}


// --- Beat 5: l'escalier A/B ---------------------------------------------------------------
/** S1 (A, x 74-79, top 19), the switch over x 74, S2h (B, x 74-75, top 18), S2 (B, x 76-84, top 17), the tunnel (floor 17) from x 85. */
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
/** The tunnel (floor 17) from x 85, the fragile bridge x 85-87 over a pit 3 deep (floor 20) with clock spikes (period 6, out for t mod 6 in 0-1.5). */
const BRIDGE_END = 84.4;
const FAR_SIDE = 88.6;
const PIT_SPIKES = { period: 6, from: 1.55, to: 1.75 };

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
    {
      name: "6. Ruben steps on as the spikes go in: the bridge gives, he drops into the pit; « Remonte-le ! »: the friends walk on, Ruben is hauled up",
      do: { R: seq(when(clockIn(PIT_SPIKES.period, PIT_SPIKES.from, PIT_SPIKES.to), until(walk(86, never), (w) => feetOf(w, "R") > 19.9)), idle()), ...Object.fromEntries(haul.map(([r, x]) => [r, when((w) => feetOf(w, "R") > 19.9, walk(x, never))])) },
      until: cond.all(cond.standsAbove("R", 17), (w) => body(w, "R").cx > 88.2),
      timeout: 16,
    },
    ...remise(n),
  ];
}

// --- Beat 7: la remise des copies (two springs up the shaft, a clock saw over the first) -------
/**
 * The spring s1 at the tunnel's end (x 97, top 16) under the saw z (x 96.5-98.5, y 13.5, period 3:
 * at its right end at t = 0, its left end at t = 1.5); L1 (x 92-95, top 13) with the springs s2 at
 * its left end (x 92-93, top 12) under the gap to L2 (x 95-98, top 10) and the door (x 98).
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

/** The solution's pieces, for probes and tests (timing sweeps, idle poses). */
export const parts = { ponctualite, correcteur, qcm, labo, toStaircase, countdown, toBridge, crossBridge, haulAndDoor, remise };

/** True once the phase has run for `s` seconds (a fresh timer per call). */
function timer(s: number): (w: CoopWorld) => boolean {
  let t0 = -1;
  return (w) => {
    if (t0 < 0) t0 = w.tick;
    return w.tick - t0 >= Math.round(s / COOP_DT);
  };
}

/** Climb onto `base` (a tower), the others idle. */
function climb(r: Role, base: Role): Phase {
  return { name: `${r} climbs onto ${base}`, do: { [r]: mount(base) }, until: cond.on(r, base), timeout: 10 };
}

const upToQcm = (n: number) => [...ponctualite(n), ...correcteur(n)];
const upToLabo = (n: number) => [...upToQcm(n), ...qcm(n)];
const upToStaircase = (n: number) => [...upToLabo(n), ...labo(n)];
const upToBridge = (n: number) => [...upToStaircase(n), ...toStaircase(n), ...countdown(), ...toBridge(n)];

// --- Shortcuts that must fail -----------------------------------------------------------------
// Each one plays the solution up to the beat it tries to skip, then the attempt (the phase named
// "ATTEMPT", which must fail: it times out, or someone dies in it), then what would follow.

export const shortcuts: Record<string, CoopSolution> = {
  /** Beat 3 in the wrong order: A answered before B; A's spikes are out (qb off), whoever steps on A dies. */
  "A answered before B": (n) => {
    const who: Role = n === 2 ? "R" : n === 3 ? "F1" : "F2";
    return [
      ...upToQcm(n),
      qcm(n)[0]!,
      { name: `ATTEMPT: ${who} onto A before B is answered`, do: { [who]: n === 2 ? seq(walk(GAP_BA, { ...never, tol: 0.1 }), onto(ON_A)) : onto(ON_A) }, until: cond.all(onTable(who, ON_A), timer(1.5)), timeout: 6 },
    ];
  },

  /** Beat 4 without the session: F0 runs along the waiting floor and leaps for the far side of the void (7 cells). */
  "a leap over the void": (n) => [
    ...upToLabo(n),
    { name: "ATTEMPT: F0 leaps for the far side of the void", do: { F0: seq(walk(58.6, { ...never, tol: 0.15 }), runJump(61.8, 70.5)) }, until: cond.all((w) => body(w, "F0").cx > 69.2, cond.standsAbove("F0", 21)), timeout: 4 },
  ],

  /** Beat 5 without the countdown: from S1 (A) the best running jump for the tunnel (2 higher, 5 cells on). */
  "a jump from S1 straight to the tunnel": (n) => [
    ...upToStaircase(n),
    ...toStaircase(n),
    { name: "ATTEMPT: F0 runs along S1 and leaps for the tunnel", do: { F0: seq(walk(78.4, never), runJump(79.6, 86.5)) }, until: cond.all(cond.standsAbove("F0", 17), (w) => body(w, "F0").cx > 85.5), timeout: 4 },
  ],

  /** The same from a friend's head on S1 (a 2-tower: the roof over S1 caps the top's jump); F0 alone at 2 players. */
  "a 2-tower on S1 to the tunnel": (n) => {
    const top: Role = n === 2 ? "F0" : "F1";
    const tower: Phase[] = n === 2 ? [] : [{ name: "F0 to S1's right end", do: { F0: walk(79.5, never) }, until: cond.near("F0", 79.5, 0.15), timeout: 6 }, climb("F1", "F0")];
    return [
      ...upToStaircase(n),
      ...toStaircase(n),
      ...tower,
      { name: `ATTEMPT: ${top} leaps from S1's end (on F0's head from 3 players) for the tunnel`, do: { [top]: n === 2 ? seq(walk(78.4, never), runJump(79.6, 86.5)) : jumpTo(86.5) }, until: cond.all(cond.standsAbove(top, 17), (w) => body(w, top).cx > 85.5), timeout: 4 },
    ];
  },

  /** Beat 6 with Ruben jumping the fragile bridge: the tunnel is 2 high, his jump bonks and falls short (into the spiked pit). */
  "Ruben leaps the fragile bridge": (n) => [
    ...upToBridge(n),
    ...crossBridge(n),
    { name: "ATTEMPT: Ruben runs and leaps over the bridge", do: { R: seq(walk(82.6, never), runJump(84.5, 89.5)) }, until: cond.all(cond.standsAbove("R", 17), (w) => body(w, "R").cx > 88.3, timer(0.1)), timeout: 4 },
  ],

  /**
   * Beat 6 with a shove: Ruben walks on into the friends queued before the bridge instead of waiting,
   * shoving the line over it. Two friends on it weigh 2 and it gives (at 2 players he walks onto it
   * himself behind his friend); the attempt wants every friend over it with the bridge whole.
   */
  "Ruben shoves the line over the fragile bridge": (n) => [
    ...upToBridge(n),
    {
      name: "ATTEMPT: Ruben walks on into the line, shoving it over the fragile bridge",
      do: { R: walk(FAR_SIDE, never) },
      until: (w) => friends(n).every((f) => cond.standsAbove(f, 17)(w) && body(w, f).cx > FAR_SIDE - 0.4) && w.props.fragiles.every((f) => !f.broken),
      timeout: 8,
    },
  ],
};

/**
 * Shortcuts the bots can only set up with a small team: checked at 2 players by
 * coop09Redesign.test.ts (from 3 players a 3-tower climbs both, accepted in the sheet).
 */
export const smallTeamShortcuts: Record<string, CoopSolution> = {
  /** Beat 4 with a friend's prompt: F0 drops into the pit and types « Fermer la session »: it does exactly that (nothing opens). */
  "a friend types « Fermer la session »": (n) => [
    ...upToLabo(n),
    {
      name: "F0 back over the gap, into the pit; Ruben on the waiting floor",
      do: { ...goTo(queue(line(n).slice(1), WAIT_LAST + 0.9 * (n - 2)), {}), F0: seq(walk(55.2, { tol: 0.15 }), walk(AT_TERMINAL, { jump: "never", drop: true, tol: 0.15 })) },
      until: cond.all(cond.near("F0", AT_TERMINAL, 0.2), (w) => feetOf(w, "F0") > 23.9),
      timeout: 10,
    },
    { name: "ATTEMPT: F0 types « Fermer la session »", do: { F0: use() }, until: linkOn("session"), timeout: 3 },
  ],

  /** Beat 2 without the PC as a step: the PC left on plate m (the gate open), F0 on Ruben's head at the step jumps for the ledge (4 up): his top is 3.9. */
  "a 2-tower at the step instead of the PC": (n) => {
    const ps = correcteur(n);
    return [
      ...ponctualite(n),
      ps[0]!,
      ps[1]!,
      { name: "under the second saw, the PC onto plate m only", do: Object.fromEntries(line(n).map((r) => [r, when(clockIn(SAWS.period, SAWS.hFrom, SAWS.hFrom + 0.3), pushTo(35.2))])), until: cond.all((w) => crateX(w) >= 35.2 - 1e-3, linkOn("pc")), timeout: 10 },
      {
        name: "one by one over the PC (not pushing it), through the gate to the step",
        do: { F0: seq(jumpTo(37.4), walk(39.45, never)), R: seq(when((w) => body(w, "F0").cx > 37, walk(34.3, { ...never, tol: 0.1 })), jumpTo(37.4), walk(38.4, never)) },
        until: cond.all(allNear([["F0", 39.45], ["R", 38.4]], 0.2), (w) => crateX(w) < 36),
        timeout: 8,
      },
      { name: "F0 climbs onto R", do: { F0: mount("R", { side: 1 }), R: walk(38.4, { ...never, tol: 0.05 }) }, until: cond.on("F0", "R"), timeout: 10 },
      { name: "ATTEMPT: F0 jumps from Ruben's head for the ledge", do: { F0: seq(jumpTo(40.7), wait(0.3), jumpTo(40.7, { rise: 0.3 })) }, until: cond.all(cond.standsAbove("F0", LEDGE), (w) => body(w, "F0").cx > 40.3), timeout: 5 },
    ];
  },

  /** Beat 7 without the first spring: F0 on Ruben's head under L1's edge jumps for it (4 up): his top is 3.9. */
  "a 2-tower to L1 instead of the spring": (n) => [
    ...upToBridge(n),
    ...crossBridge(n),
    ...haulAndDoor(n).slice(0, 1),
    { name: "F0 back towards Ruben", do: { F0: walk(93.8, never), R: walk(92.4, { ...never, tol: 0.1 }) }, until: allNear([["F0", 93.8], ["R", 92.4]], 0.15), timeout: 8 },
    { name: "F0 hops over Ruben", do: { F0: jumpTo(91.2) }, until: cond.all((w) => body(w, "F0").cx < body(w, "R").cx - 0.8, (w) => w.bodies.every((q) => q.grounded)), timeout: 6 },
    { name: "Ruben by L1's edge, F0 under L1 beside him", do: { R: walk(96.5, { ...never, tol: 0.1 }), F0: walk(95.45, never) }, until: allNear([["R", 96.5], ["F0", 95.45]], 0.15), timeout: 8 },
    // The saw z sweeps this column too: the climb and the jump wait for it at its right end.
    { name: "F0 climbs onto R", do: { F0: when(clockIn(3, 2.7, 2.8), mount("R", { side: -1 })), R: walk(96.5, { ...never, tol: 0.05 }) }, until: cond.on("F0", "R"), timeout: 10 },
    { name: "ATTEMPT: F0 jumps from Ruben's head for L1", do: { F0: when(clockIn(3, 2.8, 2.9), seq(jumpTo(95.2), wait(0.3), jumpTo(95.2, { rise: 0.3 }))), R: walk(96.5, { ...never, tol: 0.05 }) }, until: cond.standsAbove("F0", L1_TOP), timeout: 5 },
  ],
};

// --- Recoveries (a mistake, then the way back; must finish) ---------------------------------

export const recoveries: Record<string, CoopSolution> = {
  /** Beat 3: B's answerer jumps again on B right away (B off again: A's spikes come out), then once more (on). */
  "B answered twice at once": (n) => {
    const q = qcm(n);
    const b: Role = n === 2 ? "F0" : "R";
    return [
      ...upToQcm(n),
      ...q.slice(0, 2),
      { name: "3. B's answerer jumps again: B off, A's spikes out", do: { [b]: hop() }, until: cond.all((w) => !linkOn("qb")(w), standing(b), timer(0.3)), timeout: 4 },
      { name: "3. and again: B on, A's spikes in", do: { [b]: hop() }, until: cond.all(linkOn("qb"), standing(b), timer(0.3)), timeout: 4 },
      ...(n === 2 ? [] : [{ name: "3. the others back into place (Ruben's jumps tugged them)", do: goTo(qcmWaits(n).filter(([r]) => r !== "R")), until: allNear(qcmWaits(n).filter(([r]) => r !== "R"), 0.15), timeout: 8 }]),
      ...q.slice(2),
      ...labo(n),
      ...toStaircase(n),
      ...countdown(),
      ...toBridge(n),
      ...crossBridge(n),
      ...haulAndDoor(n),
    ];
  },

  /** Beat 4: Ruben types too soon, nobody goes, the session expires (6 s); he types again. */
  "the session runs out before anyone crosses": (n) => {
    const lb = labo(n);
    return [
      ...upToLabo(n),
      lb[0]!,
      { name: "4. Ruben types, nobody moves", do: { R: use() }, until: linkOn("session"), timeout: 4 },
      { name: "4. the session expires", do: {}, until: (w) => !linkOn("session")(w), timeout: 8 },
      ...lb.slice(1),
      ...toStaircase(n),
      ...countdown(),
      ...toBridge(n),
      ...crossBridge(n),
      ...haulAndDoor(n),
    ];
  },

  /**
   * Beat 5: the countdown with F0 late (0.6 s after the others): S1 goes from under him and he drops to
   * the floor while the others land on S2. Ruben, on S2h right under the switch, jumps again: S2 goes,
   * everyone drops back, and the countdown starts again.
   */
  "a late jumper at the countdown": (n) => [
    ...upToStaircase(n),
    ...toStaircase(n),
    { name: "5. the countdown, F0 0.6 s late", do: { "*": () => hop(), F0: seq(wait(0.6), hop()) }, until: cond.all((w) => w.props.active === "B", (w) => w.bodies.every((b) => b.grounded), timer(1.5)), timeout: 4 },
    {
      name: "5. Ruben jumps again on S2h, under the switch: S2 goes, the others drop back",
      do: { R: hop() },
      until: cond.all((w) => w.props.active === "A", (w) => w.bodies.every((b) => b.grounded), (w) => w.bodies.every((b) => b.y + b.height > 18.5)),
      timeout: 4,
    },
    { name: "5. everyone back down to the approach", do: goTo(queue(line(n), B5_APPROACH - 0.1, 0.8), { jump: "never", drop: true }), until: allNear(queue(line(n), B5_APPROACH - 0.1, 0.8), 0.3), timeout: 10 },
    ...toStaircase(n),
    ...countdown(),
    ...toBridge(n),
    ...crossBridge(n),
    ...haulAndDoor(n),
  ],

  /**
   * Beat 6: the last friend crosses with Ruben right behind him (the spikes in): the bridge gives under
   * both and they drop into the pit. The friend climbs onto Ruben's head and jumps out on the far side
   * before the spikes come out (feet 16.1 at the top, the lip 17), and the friends haul Ruben.
   */
  "Ruben on the fragile bridge behind the last friend": (n) => {
    const fs = friends(n);
    const last = fs[fs.length - 1]!;
    const haul = queue(fs, 96.3, 0.9);
    return [
      ...upToBridge(n),
      ...crossBridge(n).slice(0, n - 2),
      {
        name: `6. ${last} crosses with Ruben right behind him as the spikes go in: the bridge gives, both drop into the pit`,
        do: { ...goTo(queue(fs.slice(0, -1), FAR_SIDE + 1.2 * (n - 2), 1.2)), [last]: when(clockIn(PIT_SPIKES.period, PIT_SPIKES.from, PIT_SPIKES.to), walk(FAR_SIDE, never)), R: when(clockIn(PIT_SPIKES.period, PIT_SPIKES.from, PIT_SPIKES.to), walk(FAR_SIDE, never)) },
        until: cond.all((w) => feetOf(w, last) > 19.9, (w) => feetOf(w, "R") > 19.9, (w) => w.bodies.every((b) => b.grounded)),
        timeout: 8,
      },
      {
        name: `6. ${last} onto Ruben's head and out on the far side; the friends haul Ruben`,
        do: {
          ...Object.fromEntries(haul.filter(([r]) => r !== last).map(([r, x]) => [r, when((w) => cond.standsAbove(last, 17)(w) && body(w, last).cx > 88.3, walk(x, never))])),
          R: seq(until(walk(86.0, { ...never, tol: 0.1 }), (w) => cond.standsAbove(last, 17)(w)), idle()),
          [last]: seq(walk(86.9, { ...never, tol: 0.1 }), mount("R", { side: 1 }), jumpTo(88.9), walk(haul[n - 2]![1], never)),
        },
        until: cond.all(cond.standsAbove("R", 17), (w) => body(w, "R").cx > 88.2),
        timeout: 16,
      },
      ...remise(n),
    ];
  },
};
