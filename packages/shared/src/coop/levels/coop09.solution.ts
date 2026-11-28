/**
 * Bot solution of "Les Partiels" (coop09.ts). Draft.
 */
import { cond, enter, friends, hold, jumpTo, roleIndex, seq, takeKeyFrom, wait, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { BIT_JUMP, BIT_JUMP_PRESS } from "../inputBits";
import type { CoopWorld } from "../world";

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const never = { jump: "never" as const };
/** Front to back: F0 leads, Ruben last. */
const line = (n: number): Role[] => [...friends(n), "R"];
const allNear = (spots: Array<[Role, number]>, tol = 0.3) => cond.all(...spots.map(([r, x]) => cond.near(r, x, tol)));
const goTo = (spots: Array<[Role, number]>, o: Parameters<typeof walk>[1] = never): Phase["do"] => Object.fromEntries(spots.map(([r, x]) => [r, walk(x, o)]));
/** Front to back from x, spaced by gap. */
const queue = (roles: Role[], x: number, gap = 0.9): Array<[Role, number]> => roles.map((r, k) => [r, x - gap * k]);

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

// --- Beat 1: le relais ----------------------------------------------------------------------
const GATE_FRONT = 13.45;
const ON_P = 10.9;
const ON_Q = 20.5;

function relais(n: number): Phase[] {
  const l = line(n);
  const wait1: Array<[Role, number]> = [["F0", GATE_FRONT], ...queue(l.slice(1), ON_P)];
  const through = queue(l, ON_Q);
  return [
    { name: "1. F0 at the gate, the next one on plate p", do: goTo(wait1), until: cond.all(allNear(wait1), cond.gateOpen("g")), timeout: 12 },
    { name: "1. F0 through to plate q", do: { F0: walk(ON_Q, never) }, until: cond.all(cond.near("F0", ON_Q, 0.3), cond.plateActive("q")), timeout: 6 },
    { name: "1. everyone through", do: goTo(through), until: allNear(through), timeout: 10 },
  ];
}

// --- Beat 2: le marchepied ------------------------------------------------------------------
const crateX = (w: CoopWorld) => w.props.crates.find((c) => c.thing.char === "c")!.x;

function marchepied(n: number): Phase[] {
  const l = line(n);
  const push: Phase["do"] = Object.fromEntries(l.map((r) => [r, hold(1)]));
  const phases: Phase[] = [{ name: "2. the line pushes the PC tower to the ledge", do: push, until: (w) => crateX(w) >= 26.99, timeout: 10 }];
  l.forEach((r, k) => {
    const behind: Phase["do"] = {};
    l.slice(k + 1).forEach((q, j) => (behind[q] = walk(26.55 - 0.9 * (j + 1), never)));
    const ahead: Phase["do"] = {};
    l.slice(0, k).forEach((q, j) => (ahead[q] = walk(29.4 + 0.9 * (k - 1 - j), never)));
    phases.push({
      name: `2. ${r} up the PC tower onto the ledge`,
      do: { ...behind, ...ahead, [r]: seq(walk(26.55, { ...never, tol: 0.15 }), jumpTo(27.5), jumpTo(29.4)) },
      until: cond.all(cond.standsAbove(r, 15), (w) => body(w, r).cx > 28.3),
      timeout: 8,
    });
  });
  return phases;
}

// --- Beat 3: la catapulte -------------------------------------------------------------------
/** The corridor's end under the switch k (x 36), the seesaw's far pad (x 39), its cap (x 38). */
const ANCHOR = 36.5;
const FAR_PAD = 39.5;
const KEY_X = 37.5;

function catapulte(n: number): Phase[] {
  const l = line(n);
  const anchor = l[1]!;
  const wait3: Array<[Role, number]> = queue(l.slice(1), ANCHOR);
  return [
    {
      name: `3. F0 down into the well, onto the seesaw's far pad; ${anchor} under the switch, the others behind`,
      do: { F0: seq(walk(37.6, { jump: "never", drop: true }), walk(FAR_PAD, { tol: 0.15 })), ...goTo(wait3) },
      until: cond.all(cond.near("F0", FAR_PAD, 0.2), (w) => body(w, "F0").y + body(w, "F0").height > 17.5, allNear(wait3, 0.2)),
      timeout: 10,
    },
    {
      name: `3. « vas-y ! »: ${anchor} hits k, the barbell drops, F0 flies to the key`,
      do: { [anchor]: hop(), F0: when((w) => !body(w, "F0").grounded && body(w, "F0").vy < -1, walk(KEY_X, { tol: 0.1 })) },
      until: cond.keyTaken,
      timeout: 4,
    },
    { name: "3. F0 lands", do: {}, until: cond.standsAbove("F0", 17.8), timeout: 4 },
  ];
}

// --- Beat 4: l'escalier A/B ----------------------------------------------------------------
/** The approach (floor top 17, x 40-45), S1 (B, x 46-51, top 15), the switch over x 46. */
const UNDER_S = 46.5;

function escalier(n: number): Phase[] {
  const l = line(n);
  const approach = queue(l, 44.6);
  const spots = queue([...l].reverse(), UNDER_S, -0.9).reverse() as Array<[Role, number]>;
  // Never a jump under the switch k at the corridor's end: walk off into the well, then hop the seesaw.
  const down = (x: number) => seq(walk(37.5, { jump: "never", drop: true, tol: 0.5 }), walk(x));
  const phases: Phase[] = [{ name: "4. everyone through the well to the staircase", do: Object.fromEntries(approach.map(([r, x]) => [r, down(x)])), until: allNear(approach, 0.3), timeout: 12 }];
  // S1 fills from its left end: each one hops up at x 46.5 and the ones already up shuffle right
  // (a friend already far right would hold the next climber back by the rope).
  l.forEach((r, k) => {
    const up: Array<[Role, number]> = spots.slice(0, k + 1).map(([q, x]) => [q, x - 0.9 * (n - 1 - k)]);
    const behind: Phase["do"] = goTo(queue(l.slice(k + 1), 45.5));
    phases.push({
      name: `4. ${r} up onto S1`,
      do: { ...behind, ...goTo(up.slice(0, k)), [r]: seq(walk(45.5, { ...never, tol: 0.25 }), jumpTo(UNDER_S), walk(UNDER_S, { ...never, tol: 0.1 })) },
      until: cond.all(cond.standsAbove(r, 15), allNear(up, 0.15)),
      timeout: 6,
    });
  });
  phases.push({
    name: "4. « 3, 2, 1, saute ! »: everyone jumps, Ruben's head hits the switch: S1 goes, S2 appears under them",
    do: { "*": () => hop() },
    until: cond.all((w) => w.props.active === "A", cond.allAbove(14)),
    timeout: 4,
  });
  return phases;
}

// --- Beat 5: le pont fragile ----------------------------------------------------------------
/** The tunnel (floor top 13): U from x 59, the fragile tiles x 64-66 over a catch pit, the far side from x 67. */
const BRIDGE_END = 63.4;
const FAR_SIDE = 67.6;

function pont(n: number): Phase[] {
  const fs = friends(n);
  const l = line(n);
  const haul = queue(fs, 78.5, 1.0);
  const inTunnel = queue(l, BRIDGE_END, 0.9);
  const phases: Phase[] = [{ name: "5. along S2 into the tunnel", do: goTo(inTunnel, {}), until: allNear(inTunnel, 0.3), timeout: 12 }];
  // One at a time on the bridge (two friends weigh 2: it would give): each one crosses while the
  // next waits at its end, the ones already across move up.
  fs.forEach((f, k) => {
    const spots: Array<[Role, number]> = [...queue(fs.slice(0, k + 1), FAR_SIDE + 1.2 * k, 1.2), ...queue(l.slice(k + 1), BRIDGE_END, 0.9)];
    phases.push({ name: `5. ${f} crosses the fragile bridge, alone`, do: goTo(spots), until: allNear(spots, 0.3), timeout: 8 });
  });
  return [
    ...phases,
    { name: "5. Ruben steps on: the bridge gives, he hangs", do: { R: walk(65, never) }, until: (w) => !body(w, "R").grounded && body(w, "R").y > 13.5, timeout: 4 },
    { name: "5. « Remonte-le, vite ! »: the friends walk on, Ruben is hauled up", do: goTo(haul), until: cond.all(cond.standsAbove("R", 13), (w) => body(w, "R").cx > 67), timeout: 12 },
    { name: "5. everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 20 },
  ];
}

export const solution: CoopSolution = (n) => [...relais(n), ...marchepied(n), ...catapulte(n), ...escalier(n), ...pont(n)];

void takeKeyFrom;
void wait;
