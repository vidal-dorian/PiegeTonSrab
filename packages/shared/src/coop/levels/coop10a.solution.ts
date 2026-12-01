/**
 * Bot solution of "Soutenance 1/3 · La montée" (coop10a.ts), and the ways round it that must fail.
 *
 * Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Ruben spawns at
 * the back (rubenSpawnsLeft), so the team climbs in rope order, F0 first, Ruben last: at each spring
 * well the one in front is thrown, held by the next one at the shaft's mouth, and the last one's
 * throw is free; on the bridges the presser is the last over; at the spiked face F0 tops the tower
 * (on F1, or on Ruben at 2 players) and the train hauls the others in rope order, Ruben last; F0
 * fetches the key in the well and rides on top of the lift's column. Every move near a clock saw or
 * the clock spikes waits for its phase (the same clock as the game's: the level's own tick).
 * Map, beats and numbers: docs/coop-levels/coop10a.md.
 */
import { cond, enter, friends, idle, jumpTo, mount, roleIndex, seq, standsOn, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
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

/** The chain in seat order: F0 first, Ruben last. */
function chain(n: number): Role[] {
  return [...friends(n), "R"];
}

const dirBits = (d: number) => (d > 0 ? BIT_RIGHT : d < 0 ? BIT_LEFT : 0);

/**
 * Onto the springs and up the shaft: walk to the shaft's middle `shaftX` (the springs throw on
 * contact), keep centred while rising, and once in the air with the feet above `top` + 1.2, steer
 * to `landX` (the opening beside the shaft); done once standing at or above `top`, off the shaft.
 */
function spring(shaftX: number, top: number, landX: number): Goal {
  let thrown = false;
  return {
    label: `spring up to ${landX}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      const feet = b.y + b.height;
      if (!b.grounded) thrown = true;
      if (thrown && !b.grounded && feet < top + 1.2) {
        const dx = landX - b.cx;
        return Math.abs(dx) > 0.1 ? dirBits(dx) : 0;
      }
      const dx = shaftX - b.cx;
      return Math.abs(dx) > 0.12 ? dirBits(dx) : 0;
    },
    done(c) {
      const b = c.w.bodies[c.i]!;
      return thrown && b.grounded && b.y + b.height <= top + 1e-3 && Math.abs(b.cx - shaftX) > 1.2;
    },
  };
}

/** Where a clock saw (by its character) is in its cycle, 0..1 (0 and 1: at home). */
function sawPhase(w: CoopWorld, char: string): number {
  const s = w.props.saws.find((x) => x.thing.char === char)!;
  const d = s.def;
  const f = (w.levelTick * COOP_DT) / (d.period ?? 1) + (d.phase ?? 0);
  return f - Math.floor(f);
}

/** Holds while the clock saw `char` is between phases lo and hi of its cycle (lo > hi wraps round 1). */
const sawBetween = (char: string, lo: number, hi: number) => (w: CoopWorld) => {
  const p = sawPhase(w, char);
  return lo <= hi ? p >= lo && p <= hi : p >= lo || p <= hi;
};

/** Hold the spot x (walking back to it if pulled off) until `c` holds while there, then pursue the goal. */
function waitAt(x: number, c: (w: CoopWorld) => boolean, goal: Goal): Goal {
  const hold = walk(x, { ...never, tol: 0.1 });
  let t0 = -1;
  return {
    label: `wait at ${x} > ${goal.label}`,
    step(ctx) {
      const b = ctx.w.bodies[ctx.i]!;
      if (t0 < 0 && c(ctx.w) && b.grounded && Math.abs(b.cx - x) < 0.25) t0 = ctx.t;
      return t0 < 0 ? hold.step(ctx) : goal.step({ ...ctx, t: ctx.t - t0 });
    },
    done: (ctx) => t0 >= 0 && goal.done?.({ ...ctx, t: ctx.t - t0 }) === true,
  };
}

// --- Places (x of body centres, cells; feet heights are floor tops, y down) -------------------

/** Beat 1: the hall (floor top 27, x 39-46), spring well 1 x 45-46; floor 1 (top 23) beside its top. */
const SHAFT1 = 46.0;
const MOUTH1 = 44.45;
const FLOOR1 = 23;
const LAND1 = 43.5;
/** Beat 2: the fosse x 36-37 (its plate's top 26), the bridge x 23-29 over the well (row 23). */
const FOSSE = 36.5;
const FOSSE_TOP = 26;

// --- Beats ----------------------------------------------------------------------------------

/**
 * Beat 1, the hall: in walking order (F0 in front, Ruben last), each one onto the springs, held
 * by the next one standing at the shaft's mouth, and up onto floor 1; the ones up walk on along
 * floor 1. Ruben, last, has nobody below: his throw is free (the shaft's ceiling stops it).
 */
function hall(n: number): Phase[] {
  const order = chain(n);
  const phases: Phase[] = [];
  // The line: F0 at the mouth.
  phases.push({
    name: "1. the line at the spring well, F0 in front",
    do: Object.fromEntries(order.map((r, k) => [r, walk(MOUTH1 - 1.0 * k, { ...never, tol: 0.15 })])),
    until: after(0.2, cond.all(...order.map((r, k) => cond.near(r, MOUTH1 - 1.0 * k, 0.25)))),
    timeout: 10,
  });
  for (let k = 0; k < n; k++) {
    const r = order[k]!;
    const d: Phase["do"] = { [r]: spring(SHAFT1 - 0.5, FLOOR1, LAND1 - 0.0) };
    // The ones up walk left along floor 1; the next one steps up to the mouth.
    for (let j = 0; j < k; j++) d[order[j]!] = walk(38.9 + 1.0 * j, { ...never, tol: 0.3 });
    for (let j = k + 1; j < n; j++) d[order[j]!] = walk(MOUTH1 - 1.0 * (j - k - 1), { ...never, tol: 0.15 });
    phases.push({
      name: `1. ${r} onto the springs, ${k + 1 < n ? `held by ${order[k + 1]} at the mouth` : "free (the shaft's ceiling)"}, up onto floor 1`,
      do: d,
      until: after(0.1, cond.standsAbove(r, FLOOR1)),
      timeout: 10,
    });
  }
  return phases;
}

/** Beat 3's line on floor 1 left: F0 at shaft 2's mouth, the others behind him. */
const MOUTH2 = 4.5;
const line2 = (k: number) => MOUTH2 + 1.1 * k;

/**
 * Beat 2, the timer bridge: the friend who came up last before Ruben (F(n-2), Ruben's neighbour)
 * stands on the plate at the bottom of the fosse: the bridge is there. The ones before him wait
 * left of the fosse, within reach of it; Ruben waits right of it (at 2 players he hops over it, to
 * haul F0 from the left). Then the ones left of the fosse walk on over the bridge, hauling the
 * presser out of the fosse: the timer runs from the moment he leaves the plate, and everyone is
 * over before the bridge opens.
 */
function bridge(n: number): Phase[] {
  const order = chain(n);
  const presser = order[n - 2]!;
  const before = order.slice(0, n - 2);
  const spots: Phase["do"] = {};
  before.forEach((r, j) => (spots[r] = walk(34.7 - 1.0 * (before.length - 1 - j), { tol: 0.15 })));
  spots[presser] = walk(38.5, { ...never, tol: 0.15 });
  spots.R = walk(39.5, { ...never, tol: 0.15 });
  const phases: Phase[] = [
    {
      name: `2. the ones before ${presser} over the fosse, ${presser} and Ruben right of it`,
      do: spots,
      until: after(0.2, cond.all(...before.map((r, j) => cond.near(r, 34.7 - 1.0 * (before.length - 1 - j), 0.3)), cond.near(presser, 38.5, 0.3), cond.near("R", 39.5, 0.3))),
      timeout: 10,
    },
    {
      name: `2. ${presser} drops onto the plate at the bottom of the fosse: the bridge is there`,
      do: { [presser]: walk(FOSSE, { ...never, drop: true, tol: 0.15 }) },
      until: after(0.2, (w) => cond.near(presser, FOSSE, 0.3)(w) && feetOf(w, presser) > FOSSE_TOP - 0.05),
      timeout: 6,
    },
  ];
  if (n === 2) {
    phases.push({ name: "2. Ruben hops over the fosse", do: { R: walk(34.9, { tol: 0.15 }) }, until: after(0.2, cond.near("R", 34.9, 0.3)), timeout: 6 });
  }
  // Everyone to beat 3's line; the presser is hauled out and follows.
  const go: Phase["do"] = {};
  order.forEach((r, k) => (go[r] = walk(line2(k), { tol: 0.2 })));
  go[presser] = when(cond.standsAbove(presser, FLOOR1), walk(line2(n - 2), { tol: 0.2 }));
  phases.push({
    name: `2. everyone over the bridge, hauling ${presser} out of the fosse before the timer runs out`,
    do: go,
    until: after(0.2, cond.all(...order.map((r, k) => cond.near(r, line2(k), 0.3)))),
    timeout: 20,
  });
  return phases;
}

/** Beat 3: spring well 2 x 2-3 (springs top 23), floor 2 (top 19, x 4-11) through its opening at x 4. */
const SHAFT2 = 2.5;
const FLOOR2 = 19;
const LAND2 = 4.6;
/**
 * Where the j-th one up stands on floor 2 while the k-th is thrown: the latest right by the opening,
 * so that his link down to the next one stays slack (further on, it would lift the one waiting at
 * the mouth off the floor and hang him there).
 */
const up2 = (k: number, j: number) => LAND2 + 1.0 * (k - j);

/** When to step onto the springs of well 2: its saw then is in its recess while the thrown one enters floor 2. */
const SAW_GO = { lo: 0.8, hi: 0.85 };

/**
 * Beat 3, la cage: the clock saw sweeps across the top of spring well 2, right where a thrown body
 * steers into floor 2. In line order (F0 first), each one steps onto the springs when the saw goes
 * back into its recess, held by the next one at the shaft's mouth, and steers into floor 2; the ones
 * up make room along floor 2. Ruben, last, has nobody below him: his throw is free, the shaft's
 * ceiling stops it, and he drops into floor 2 on his way down, with the same timing.
 */
function sawWell(n: number): Phase[] {
  const order = chain(n);
  const phases: Phase[] = [];
  for (let k = 0; k < n; k++) {
    const r = order[k]!;
    const d: Phase["do"] = { [r]: waitAt(MOUTH2, sawBetween("s", SAW_GO.lo, SAW_GO.hi), spring(SHAFT2, FLOOR2, LAND2)) };
    for (let j = 0; j < k; j++) d[order[j]!] = walk(up2(k, j), { ...never, tol: 0.2 });
    for (let j = k + 1; j < n; j++) d[order[j]!] = walk(line2(j - k), { ...never, tol: 0.15 });
    phases.push({
      name: `3. ${r} onto the springs as the saw goes back, ${k + 1 < n ? `held by ${order[k + 1]} at the mouth` : "free (the shaft's ceiling)"}, into floor 2`,
      do: d,
      until: after(0.1, cond.standsAbove(r, FLOOR2)),
      timeout: 10,
    });
  }
  return phases;
}

/** Where clock spikes (by their character) are in their cycle, 0..1 (out for the first `duty`). */
function spikesPhase(w: CoopWorld, char: string): number {
  const s = w.props.spikes.find((x) => x.thing.char === char)!;
  return w.props.spikesPhase(s, w.levelTick);
}
const spikesBetween = (char: string, lo: number, hi: number) => (w: CoopWorld) => {
  const p = spikesPhase(w, char);
  return p >= lo && p <= hi;
};

/** Beat 4: the notch x 9-11 over floor 2's end, the spiked face (x 12, rows 7-9), the block x 12-22 (top 7). */
const FLOOR3 = 16;
const BASE4 = 9.6;
const TOP4 = 10.6;
/** The next one to be hauled waits here, in the notch, clear of the spikes. */
const NEXT4 = 10.0;
/** Where the k-th one up ends on the block (F0 furthest, by the well). */
const block = (k: number) => 21.6 - 1.0 * k;
/** When the spikes have just gone back in (they are out for the first half of their 4 s). */
const SPIKES_GO = { lo: 0.4, hi: 0.45 };

/**
 * Beat 4, le mur à pics: F0 steps into the notch, clear of the spikes, the base of the tower (F1,
 * or Ruben at 2 players) right behind him; F0 climbs onto his head from the right and, once the
 * spikes are in, jumps onto the block; then the train: each one up walks on along the block as the
 * spikes go back in, hauling the next one up the spiked face, in rope order, Ruben last (he rises at
 * 1.2 cells/s: most of the window).
 */
function spikedWall(n: number): Phase[] {
  const order = chain(n);
  const base = order[1]!;
  const rest = order.slice(2);
  const wait2: Phase["do"] = {};
  rest.forEach((r, m) => (wait2[r] = walk(BASE4 - 1.0 * (m + 1), { ...never, tol: 0.15 })));
  const phases: Phase[] = [
    {
      name: `4. F0 into the notch, ${base} behind him, the others on floor 2`,
      do: { F0: walk(TOP4, { ...never, tol: 0.1 }), [base]: walk(BASE4, { ...never, tol: 0.1 }), ...wait2 },
      until: after(0.2, cond.all(cond.near("F0", TOP4, 0.15), cond.near(base, BASE4, 0.15))),
      timeout: 10,
    },
    { name: `4. F0 climbs onto ${base}'s head`, do: { F0: mount(base, { side: 1 }) }, until: after(0.15, cond.on("F0", base)), timeout: 8 },
    {
      name: "4. F0 jumps onto the block once the spikes are in",
      do: { F0: when(spikesBetween("p", 0.4, 0.6), jumpTo(13.5, { rise: 0.2 })) },
      until: cond.standsAbove("F0", FLOOR3),
      timeout: 8,
    },
  ];

  for (let k = 0; k < n - 1; k++) {
    const hauler = order[k]!;
    const hauled = order[k + 1]!;
    const d: Phase["do"] = {};
    // The ones up before the hauler stay at their places; the hauled one waits at the foot.
    for (let j = 0; j < k; j++) d[order[j]!] = walk(block(j), { ...never, tol: 0.3 });
    d[hauler] = waitAt(13.0, spikesBetween("p", SPIKES_GO.lo, SPIKES_GO.hi), walk(block(k), { ...never, tol: 0.3 }));
    if (k > 0) d[hauled] = walk(NEXT4, { ...never, tol: 0.1 });
    phases.push({
      name: `4. « Tire ! » as the spikes go in, ${hauler} hauls ${hauled} up the spiked face`,
      do: d,
      until: after(0.2, cond.standsAbove(hauled, FLOOR3)),
      timeout: 12,
    });
  }
  return phases;
}

/** Beat 5: the key in the well at (23, 18), under the block's rim (its corner at x 23, y 16). */
const RIM5 = 21.9;
/** Where F0's anchor stands for him to hang at the key's depth. */
const ANCHOR5 = 20.9;
/** The well's saw sweeps from the right wall (phase 0) to the left one (phase 0.5) and back: go when it has just left the left wall. */
const SAW5_GO = { lo: 0.62, hi: 0.7 };

/**
 * Beat 5, le trou de mémoire: the key has fallen into the stairwell's well. F0 at the rim, his
 * anchor (F1, or Ruben at 2 players) one step back; when the saw has gone back across (and no
 * bridge is over the well), F0 steps into the well: the rope holds him at the key's depth, against
 * the well's wall; then everyone walks back along the block, hauling him up over the rim before the
 * saw comes back.
 */
function memory(n: number): Phase[] {
  const order = chain(n);
  const anchor = order[1]!;
  const line: Phase["do"] = { F0: walk(RIM5, { ...never, tol: 0.1 }), [anchor]: walk(ANCHOR5, { ...never, tol: 0.1 }) };
  order.slice(2).forEach((r, m) => (line[r] = walk(ANCHOR5 - 1.0 * (m + 1), { ...never, tol: 0.15 })));
  return [
    {
      name: `5. F0 at the rim of the well, ${anchor} one step back`,
      do: line,
      until: after(0.2, cond.all(cond.near("F0", RIM5, 0.15), cond.near(anchor, ANCHOR5, 0.15))),
      timeout: 10,
    },
    {
      name: "5. « Rattrape-moi ! » once the saw has gone back, F0 steps into the well: the rope holds him at the key",
      do: { F0: waitAt(RIM5, cond.all(sawBetween("w", SAW5_GO.lo, SAW5_GO.hi), cond.gateOpen("c")), walk(23.45, { ...never, drop: true, tol: 0.2 })) },
      until: (w) => w.props.keyCarrier === 0,
      timeout: 12,
    },
    {
      name: "5. « Tire ! » everyone walks back along the block, hauling F0 and the key up before the saw comes back",
      do: { F0: idle(), "*": (i) => walk(17.3 - 0.9 * (i - 1), { ...never, tol: 0.3 }) },
      until: after(0.2, cond.allAbove(FLOOR3)),
      timeout: 20,
    },
  ];
}

/** Beat 6: plate a (x 14-15) on the block, bridge c over the well (row 16) to floor 4 (top 16, x 30-40). */
const PLATE6 = 14.9;
/** Beat 7: the hatch x 34-35 in floor 4's floor; the lift under it (its top 18), up 10 to top 8; the jury room's floor top 5 (x 36-45). */
const HATCH = 35.0;
const HATCH_X0 = 34;
const HATCH_X1 = 36;
const PIT_FLOOR = 18;
const JURY_TOP = 5;
const JURY_END = 42.5;
/** When the last friend drops onto the column: the lift then passes the shaft's saw while it is in its recess. */
const LIFT_GO = { lo: 0.53, hi: 0.6 };
/** The friends' places past the hatch: k = 0 right past it, then further right. */
const deadEnd = (k: number) => HATCH_X1 + 0.5 + 0.95 * k;

/**
 * Beat 6, le dernier pont: Ruben stands on the timer plate by the notch, the friends at the rim in
 * rope order (F0 in front); the bridge appears; Ruben steps off and everyone runs over before it
 * opens: the friends over the hatch to the dead end beyond it (it holds them), Ruben last, just
 * short of the hatch.
 */
function lastBridge(n: number): Phase[] {
  const order = chain(n);
  const fr = order.slice(0, -1);
  const line: Phase["do"] = { R: walk(PLATE6, { ...never, tol: 0.1 }) };
  fr.forEach((r, k) => (line[r] = walk(PLATE6 + 1.0 * (fr.length - k), { ...never, tol: 0.15 })));
  const over: Phase["do"] = { R: walk(HATCH_X0 - 0.45, { tol: 0.1 }) };
  fr.forEach((r, k) => (over[r] = walk(deadEnd(fr.length - 1 - k), { tol: 0.1 })));
  return [
    {
      name: "6. Ruben on the timer plate, the friends at the rim in rope order",
      do: line,
      until: after(0.2, cond.all(cond.near("R", PLATE6, 0.15), ...fr.map((r, k) => cond.near(r, PLATE6 + 1.0 * (fr.length - k), 0.25)))),
      timeout: 12,
    },
    {
      name: "6. « On y va ! » everyone over the bridge before it opens: the friends over the hatch to the dead end, Ruben last",
      do: over,
      until: after(0.2, (w) => whole("h")(w) && fr.every((r) => pastHatch(r)(w)) && beforeHatch("R")(w)),
      timeout: 15,
    },
  ];
}

const broken = (char: string) => (w: CoopWorld) => w.props.fragiles.some((f) => f.thing.char === char && f.broken);
const whole = (char: string) => (w: CoopWorld) => w.props.fragiles.every((f) => f.thing.char !== char || !f.broken);
const liftAt = (p: number) => (w: CoopWorld) => w.props.movers.some((m) => m.thing.char === "P" && Math.abs(m.p - p) < 1e-6);
/** Whether the role stands clear of the hatch on its far (right) side. */
const pastHatch = (r: Role) => (w: CoopWorld) => body(w, r).x >= HATCH_X1 + 0.002 && body(w, r).grounded;
/** ... on its near (left) side. */
const beforeHatch = (r: Role) => (w: CoopWorld) => body(w, r).x + body(w, r).width <= HATCH_X0 - 0.002 && body(w, r).grounded;

/** Friend indices sorted by distance to the hatch, nearest first. */
function friendsByHatch(w: CoopWorld): number[] {
  const n = w.bodies.length;
  return w.bodies
    .map((_, i) => i)
    .filter((i) => i !== n - 1)
    .sort((a, b) => Math.abs(w.bodies[a]!.cx - HATCH) - Math.abs(w.bodies[b]!.cx - HATCH) || a - b);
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
 * Beat 7, le monte-charge: Ruben steps onto the hatch and breaks it (only his own weight does): he
 * lands on the freight lift 2 under the corridor. The friends drop onto his head one by one, the
 * nearest first; the lift needs the whole team's weight and goes up its shaft; at the top, off the
 * column into the jury room, top first, each one hauling the next, Ruben last; F0 (the key, on top
 * of the column) opens the door.
 */
function freightLift(n: number): Phase[] {
  const phases: Phase[] = [
    {
      name: "7. « Ruben, saute dessus ! » Ruben breaks the hatch and lands on the lift",
      do: { R: walk(HATCH, { ...never, drop: true, tol: 0.15 }) },
      until: after(0.2, (w) => broken("h")(w) && feetOf(w, "R") > PIT_FLOOR - 0.05 && body(w, "R").grounded),
      timeout: 6,
    },
  ];
  let ord: number[] | null = null;
  const order = (w: CoopWorld) => (ord ??= friendsByHatch(w));
  const nf = n - 1;
  for (let k = 0; k < nf; k++) {
    const below = (w: CoopWorld) => (k === 0 ? n - 1 : order(w)[k - 1]!);
    phases.push({
      name: `7. the friend nearest the hatch (${k + 1}/${nf}) drops onto the head below`,
      do: {
        "*": () =>
          decide((w, i) => {
            const m = order(w).indexOf(i);
            // The last one drops in (and the lift leaves) when the shaft's saw has just gone back.
            if (m === k) return k === nf - 1 ? waitAt(w.bodies[i]!.cx, sawBetween("v", LIFT_GO.lo, LIFT_GO.hi), walk(HATCH, { drop: true, tol: 0.1 })) : walk(HATCH, { drop: true, tol: 0.1 });
            if (m > k) return walk(w.bodies[i]!.cx > HATCH ? deadEnd(m - k - 1) : HATCH_X0 - 0.45 - 0.95 * (m - k - 1), { ...never, tol: 0.1 });
            return idle();
          }),
      },
      until: after(0.1, (w) => standsOn(w, order(w)[k]!, below(w))),
      timeout: 8,
    });
  }
  phases.push({ name: "7. « Tout le monde dedans ! » up the shaft", do: {}, until: liftAt(1), timeout: 12 });
  phases.push({
    name: "7. « On te hisse, Ruben ! » off the column into the jury room, Ruben hauled last",
    do: { R: walk(JURY_END, { ...never, tol: 0.3 }), "*": () => walk(JURY_END, { tol: 0.3 }) },
    until: after(0.3, cond.allAbove(JURY_TOP)),
    timeout: 30,
  });
  phases.push({ name: "7. everyone through the door (F0 opens it with the key)", do: { "*": () => enter() }, until: cond.won, timeout: 30 });
  return phases;
}

export const solution: CoopSolution = (n) => [...hall(n), ...bridge(n), ...sawWell(n), ...spikedWall(n), ...memory(n), ...lastBridge(n), ...freightLift(n)];

// --- Shortcuts: each one plays the solution up to the move it tries (named "ATTEMPT", which must
// fail: it times out, or someone dies), then nothing: had the attempt worked, the rest of the level
// would be the same. -----------------------------------------------------------------------------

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

/** Run towards x from where the body stands and jump at the edge (a long jump over a gap). */
function longJump(edgeX: number, landX: number): Goal {
  return seq(walk(edgeX, { ...never, tol: 0.25 }), jumpTo(landX));
}

/** Everything up to the end of beat n (1-7). */
const upTo = (beat: number) => (n: number) => {
  const beats = [hall, bridge, sawWell, spikedWall, memory, lastBridge, freightLift];
  return beats.slice(0, beat).flatMap((b) => b(n));
};

export const shortcuts: Record<string, CoopSolution> = {
  /** Beat 2: F0 runs along floor 1 and jumps for the far side of the well (7 wide): he falls short and hangs in it. */
  "a friend jumps over the stairwell's well (no bridge)": (n) => [
    ...upTo(1)(n),
    {
      name: "everyone over the fosse, F0 in front near the rim",
      do: Object.fromEntries(chain(n).map((r, k) => [r, walk(31.8 + 0.9 * k, { tol: 0.2 })])),
      until: after(0.2, cond.all(...chain(n).map((r, k) => cond.near(r, 31.8 + 0.9 * k, 0.3)))),
      timeout: 12,
    },
    {
      name: "ATTEMPT: F0 runs and jumps over the well from its rim",
      do: { F0: longJump(30.4, 20.0) },
      until: (w) => cond.standsAbove("F0", FLOOR1)(w) && body(w, "F0").cx < 22.6,
      timeout: 5,
    },
  ],

  /** Beat 3: Ruben, last on floor 1, steps onto the springs while the saw is out over the shaft: nobody holds him, he flies into it. */
  "Ruben's free throw while the saw is out": (n) => {
    const s = sawWell(n);
    const order = chain(n);
    const d: Phase["do"] = { R: waitAt(MOUTH2, sawBetween("s", 0.3, 0.35), spring(SHAFT2, FLOOR2, LAND2)) };
    for (let j = 0; j < n - 1; j++) d[order[j]!] = walk(up2(n - 1, j), { ...never, tol: 0.2 });
    return [...upTo(2)(n), ...s.slice(0, n - 1), { name: "ATTEMPT: Ruben onto the springs as the saw comes out", do: d, until: cond.standsAbove("R", FLOOR2), timeout: 8 }];
  },

  /** Beat 3: a friend held by the one at the mouth steps onto the springs while the saw is out: the saw is where he steers into floor 2. */
  "a held throw while the saw is out": (n) => {
    const order = chain(n);
    const d: Phase["do"] = { F0: waitAt(MOUTH2, sawBetween("s", 0.38, 0.43), spring(SHAFT2, FLOOR2, LAND2)) };
    for (let j = 1; j < n; j++) d[order[j]!] = walk(line2(j), { ...never, tol: 0.15 });
    return [...upTo(2)(n), { name: "ATTEMPT: F0 onto the springs as the saw comes out, held by the next one", do: d, until: cond.standsAbove("F0", FLOOR2), timeout: 8 }];
  },

  /** Beat 4: F0 alone at the foot of the spiked face (3 high) jumps again and again, between the spikes: a lone jump tops at exactly 3. */
  "a lone friend jumps up the spiked face": (n) => {
    const sw = spikedWall(n);
    return [
      ...upTo(3)(n),
      sw[0]!,
      { name: "F0 to the foot of the face, clear of the spikes", do: { F0: walk(11.0, { ...never, tol: 0.1 }) }, until: after(0.2, cond.near("F0", 11.0, 0.15)), timeout: 6 },
      { name: "ATTEMPT: F0 hops at the face while the spikes are in", do: { F0: when(spikesBetween("p", 0.4, 0.45), hopTowards(1)) }, until: cond.standsAbove("F0", FLOOR3), timeout: 3.5 },
    ];
  },

  /** Beat 4: Ruben climbs onto the base's head to be the top of the tower: nobody can carry him. */
  "Ruben on top of the tower at the spiked face": (n) => {
    const sw = spikedWall(n);
    const base: Role = n === 2 ? "F0" : "F1";
    return [
      ...upTo(3)(n),
      sw[0]!,
      ...(n === 2 ? [{ name: "F0 to the foot of the face, Ruben left of him", do: { F0: walk(BASE4, { ...never, tol: 0.1 }), R: walk(BASE4 - 1.0, { ...never, tol: 0.15 }) }, until: after(0.2, cond.near("F0", BASE4, 0.15)), timeout: 6 } as Phase] : []),
      { name: `ATTEMPT: Ruben climbs onto ${base}'s head`, do: { R: mount(base, { side: -1 }) }, until: after(0.3, cond.on("R", base)), timeout: 6 },
    ];
  },

  /** Beat 4: the one up hauls Ruben (or the next) while the spikes are out: pressed against the face, he dies. */
  "a haul up the spiked face while the spikes are out": (n) => {
    const sw = spikedWall(n);
    const order = chain(n);
    const d: Phase["do"] = { F0: waitAt(13.0, spikesBetween("p", 0.05, 0.1), walk(block(0), { ...never, tol: 0.3 })) };
    return [...upTo(3)(n), ...sw.slice(0, 3), { name: `ATTEMPT: F0 hauls ${order[1]} up the face while the spikes are out`, do: d, until: after(0.2, cond.standsAbove(order[1]!, FLOOR3)), timeout: 8 }];
  },

  /** Beat 5: F0 steps into the well as the saw sweeps back towards its left wall: it reaches him at the key. */
  "into the well as its saw comes back": (n) => {
    const m = memory(n);
    return [
      ...upTo(4)(n),
      m[0]!,
      {
        name: "ATTEMPT: F0 steps into the well as the saw comes back across",
        do: { F0: waitAt(RIM5, cond.all(sawBetween("w", 0.3, 0.35), cond.gateOpen("c")), walk(23.45, { ...never, drop: true, tol: 0.2 })), "*": idle() },
        until: (w) => w.props.keyCarrier === 0 && cond.standsAbove("F0", FLOOR3)(w),
        timeout: 8,
      },
    ];
  },

  /** Beat 6: one friend alone on the timer plate by the notch: it needs 2 (Ruben, or two friends); no bridge. */
  "one friend on the heavy timer plate": (n) => {
    // The friend nearest the plate (Ruben's neighbour; F0 at 2 players, who first trades places with Ruben).
    const lone: Role = n === 2 ? "F0" : chain(n)[n - 2]!;
    const away: Phase["do"] = n === 2 ? { R: walk(18.5, { ...never, tol: 0.2 }) } : { R: walk(12.5, { ...never, tol: 0.15 }) };
    return [
      ...upTo(5)(n),
      {
        name: "Ruben steps away from the plate",
        do: away,
        until: after(0.3, cond.all(cond.gateOpen("c"), n === 2 ? cond.near("R", 18.5, 0.3) : cond.near("R", 12.5, 0.2))),
        timeout: 10,
      },
      { name: `ATTEMPT: ${lone} alone on the timer plate`, do: { [lone]: walk(PLATE6, { tol: 0.1 }) }, until: (w) => !cond.gateOpen("c")(w), timeout: 6 },
    ];
  },

  /** Beat 6: F0 runs along the block and jumps for floor 4 over the well's top (7 wide, plus the gap at its rim): too far. */
  "a friend jumps over the well's top (no bridge)": (n) => [
    ...upTo(5)(n),
    {
      name: "the others make room behind F0",
      do: Object.fromEntries(chain(n).slice(1).map((r, k) => [r, walk(16.5 - 1.0 * k, { ...never, tol: 0.2 })])),
      until: after(0.2, cond.all(...chain(n).slice(1).map((r, k) => cond.near(r, 16.5 - 1.0 * k, 0.3)))),
      timeout: 10,
    },
    { name: "F0 backs up for a run-up", do: { F0: walk(17.6, { ...never, tol: 0.2 }) }, until: cond.near("F0", 17.6, 0.3), timeout: 6 },
    {
      name: "ATTEMPT: F0 runs and jumps over the well's top",
      do: { F0: longJump(22.4, 31.0) },
      until: (w) => cond.standsAbove("F0", FLOOR3)(w) && body(w, "F0").cx > 29.9,
      timeout: 5,
    },
  ],

  /**
   * Beat 7: the friends try to open the hatch without Ruben: all of them on it, the others on the
   * first one's head (a tower), hopping. It counts only the heaviest one's own weight: it holds.
   */
  "the friends break the hatch without Ruben": (n) => {
    // By distance from the hatch: A (Ruben's neighbour, nearest), then B, then C.
    const order = chain(n);
    const A = order[n - 2]!;
    const B = n >= 3 ? order[n - 3]! : null;
    const C = n >= 4 ? order[n - 4]! : null;
    const fr = friends(n);
    const stack: Phase[] = [{ name: `${A} back onto the hatch's left half`, do: { [A]: walk(HATCH_X0 + 0.45, { ...never, tol: 0.08 }) }, until: after(0.2, cond.near(A, HATCH_X0 + 0.45, 0.1)), timeout: 8 }];
    if (B) stack.push({ name: `${B} onto the hatch's right half, beside ${A}`, do: { [B]: walk(HATCH_X1 - 0.45, { ...never, tol: 0.08 }) }, until: after(0.2, cond.near(B, HATCH_X1 - 0.45, 0.1)), timeout: 8 });
    if (B && C) stack.push({ name: `${C} climbs onto ${B}'s head on the hatch`, do: { [C]: mount(B, { side: 1 }) }, until: after(0.1, cond.on(C, B)), timeout: 8 });
    return [...upTo(6)(n), ...stack, { name: "ATTEMPT: the friends on the hatch hop, Ruben stays back", do: Object.fromEntries(fr.map((q) => [q, hopTowards(0)])), until: broken("h"), timeout: 5 }];
  },

  /** Beat 7: Ruben on the lift and all but one friend on his head; the last one stays in the corridor: the lift waits for W. */
  "the lift without the whole team": (n) => {
    const ph = freightLift(n);
    return [...upTo(6)(n), ...ph.slice(0, ph.length - 4), { name: "ATTEMPT: the lift leaves with F0 still in the corridor", do: {}, until: (w) => w.props.movers.some((m) => m.thing.char === "P" && m.p > 0.05), timeout: 5 }];
  },

  /** Beat 7: the last friend drops onto the column while the shaft's saw is about to sweep across: the column rides into it. */
  "the lift rides into the shaft's saw": (n) => {
    const ph = freightLift(n);
    const nf = n - 1;
    let ord: number[] | null = null;
    const order = (w: CoopWorld) => (ord ??= friendsByHatch(w));
    const last: Phase = {
      name: "ATTEMPT: the last friend drops in as the shaft's saw comes out, and the column rides up into it",
      do: {
        "*": () =>
          decide((w, i) => {
            const m = order(w).indexOf(i);
            return m === nf - 1 ? waitAt(w.bodies[i]!.cx, sawBetween("v", 0.05, 0.1), walk(HATCH, { drop: true, tol: 0.1 })) : idle();
          }),
      },
      until: liftAt(1),
      timeout: 12,
    };
    return [...upTo(6)(n), ...ph.slice(0, 1 + nf - 1), last];
  },

  /** Beat 7: at the top, the friends get off into the jury room and stand by the lip; Ruben, alone on the lift 3 under it, hops at the wall. */
  "Ruben climbs into the jury room alone": (n) => {
    const fr = friends(n);
    const off: Phase["do"] = {};
    fr.forEach((q, k) => (off[q] = walk(37.0 + 0.95 * (fr.length - 1 - k), { tol: 0.1 })));
    const ph = freightLift(n);
    return [
      ...upTo(6)(n),
      ...ph.slice(0, ph.length - 2),
      { name: "the friends get off into the room and stand by the lip", do: off, until: after(0.3, cond.all(...fr.map((q) => cond.standsAbove(q, JURY_TOP)))), timeout: 15 },
      { name: "ATTEMPT: Ruben hops at the room's wall, the friends stand still", do: { R: hopTowards(1) }, until: cond.standsAbove("R", JURY_TOP), timeout: 6 },
    ];
  },
};

// --- Recoveries: a mistake and the way back, played to the end. -------------------------------

/** Push a direction (bracing against the rope) for a while. */
function holdFor(dir: -1 | 1, seconds: number): Goal {
  const steps = Math.round(seconds / COOP_DT);
  return { label: `hold ${dir > 0 ? "right" : "left"} ${seconds}s`, step: () => dirBits(dir), done: (c) => c.t >= steps };
}

/** Everything after beat n (1-7). */
const from = (beat: number) => (n: number) => {
  const beats = [hall, bridge, sawWell, spikedWall, memory, lastBridge, freightLift];
  return beats.slice(beat - 1).flatMap((b) => b(n));
};

export const recoveries: Record<string, CoopSolution> = {
  /**
   * Beat 2: the presser, hauled out of the fosse, dawdles: the bridge opens before he is over. The
   * ones over are walking on: the rope drags him into the well and catches him (a catch pit), and
   * they haul him up its left wall onto floor 1.
   */
  "the presser dawdles: the bridge opens under him": (n) => {
    const b = bridge(n);
    const order = chain(n);
    const presser = order[n - 2]!;
    const go: Phase["do"] = {};
    order.forEach((r, k) => (go[r] = walk(line2(k), { tol: 0.2 })));
    go[presser] = when(cond.standsAbove(presser, FLOOR1), seq(holdFor(1, n === 3 ? 2.0 : 2.6), walk(line2(n - 2), { tol: 0.2 })));
    return [
      ...hall(n),
      ...b.slice(0, b.length - 1),
      {
        name: `MISTAKE: ${presser} dawdles once out of the fosse: the bridge opens, he falls into the well and is hauled up its far side`,
        do: go,
        until: after(0.3, cond.all(...order.map((r, k) => cond.near(r, line2(k), 0.35)))),
        timeout: 30,
      },
      ...from(3)(n),
    ];
  },

  /**
   * Beat 7: Ruben's neighbour waits on the hatch's right half when Ruben steps onto its left half
   * (when the shaft's saw has just gone back): it gives, both land on the lift side by side. The
   * others drop in on their heads (the last one timed with the saw); at the top the friend on the
   * lift's floor is hauled up like Ruben (at 2 players he climbs onto Ruben's head first).
   */
  "a friend on the hatch when Ruben breaks it": (n) => {
    const fr = friends(n);
    const nb = fr[n - 2]!;
    const rest = fr.slice(0, -1);
    const lb = lastBridge(n);
    const fl = freightLift(n);
    const phases: Phase[] = [
      ...upTo(5)(n),
      ...lb,
      { name: `${nb} steps back onto the hatch's right half`, do: { [nb]: walk(HATCH_X1 - 0.45, { ...never, tol: 0.05 }) }, until: after(0.1, cond.near(nb, HATCH_X1 - 0.45, 0.08)), timeout: 4 },
      {
        name: `MISTAKE: Ruben steps onto the hatch's left half: it gives under him, ${nb} falls in too`,
        do: { R: waitAt(HATCH_X0 - 0.45, rest.length === 0 ? sawBetween("v", LIFT_GO.lo, LIFT_GO.hi) : () => true, walk(HATCH_X0 + 0.45, { ...never, drop: true, tol: 0.05 })) },
        until: after(0.1, (w) => broken("h")(w) && body(w, "R").grounded && body(w, nb).grounded && (w.props.movers.some((m) => m.thing.char === "P" && m.p > 1e-6) || (feetOf(w, "R") > PIT_FLOOR - 0.05 && feetOf(w, nb) > PIT_FLOOR - 0.05))),
        timeout: 8,
      },
    ];
    for (let k = rest.length - 1; k >= 0; k--) {
      const q = rest[k]!;
      const d: Phase["do"] = { [q]: k === 0 ? waitAt(deadEnd(0), sawBetween("v", LIFT_GO.lo, LIFT_GO.hi), walk(HATCH_X1 - 0.45, { drop: true, tol: 0.1 })) : walk(HATCH_X1 - 0.45, { drop: true, tol: 0.1 }) };
      for (let m = 0; m < k; m++) d[rest[m]!] = walk(deadEnd(k - 1 - m), { ...never, tol: 0.1 });
      phases.push({
        name: `${q} drops in, onto a head${k === 0 ? " (when the shaft's saw has gone back)" : ""}`,
        do: d,
        until: after(0.2, (w) => body(w, q).grounded && (w.props.movers.some((m) => m.thing.char === "P" && m.p > 1e-6) || feetOf(w, q) > 16.05)),
        timeout: 10,
      });
    }
    phases.push(fl[fl.length - 3]!);
    if (n === 2) phases.push({ name: "F0, on the lift's floor, climbs onto Ruben's head", do: { F0: mount("R", { side: 1 }) }, until: after(0.1, cond.on("F0", "R")), timeout: 8 });
    phases.push(fl[fl.length - 2]!, fl[fl.length - 1]!);
    return phases;
  },
};


