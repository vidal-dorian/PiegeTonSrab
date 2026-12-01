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
import { cond, enter, friends, idle, jumpTo, mount, roleIndex, seq, standsOn, use, wait, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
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

/** Wait at x on the floor whose top is `top`; once lifted off it (hauled), push towards the lip (right). */
function untilLifted(x: number, top: number): Goal {
  const w0 = walk(x, { ...never, tol: 0.1 });
  let lifted = false;
  return {
    label: `wait at ${x} until hauled`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.y + b.height < top - 0.1) lifted = true;
      return lifted ? BIT_RIGHT : w0.step(c);
    },
    done: () => false,
  };
}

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

/** Beat 1: the hall (floor top 27, x 44-52), spring well 1 x 51-52, terminal X at x 50 (its mouth). */
const SHAFT1 = 52.0;
const MOUTH1 = 50.45;
const FLOOR1 = 23;
const LAND1 = 50.1;
/** Where the j-th one up waits on floor 1 while the k-th is thrown: the latest by the opening, so his link down stays slack. */
const arrival = (k: number, j: number) => LAND1 - 1.0 * (k - j);
/** Beat 2: the friends wait by the well's rim in rope order; Ruben at terminal Y (x 34). */
const rim2 = (k: number) => 30.4 + 0.9 * k;
const AT_Y = 34.5;
/** Beat 3's line on floor 1 left: F0 at shaft 2's mouth, the others behind him. */
const MOUTH2 = 4.5;
const line2 = (k: number) => MOUTH2 + 1.1 * k;

// --- Beats ----------------------------------------------------------------------------------

/**
 * Ruben's hop over the friend at the mouth onto the springs: jump and go right until over the
 * shaft, then nothing until the springs throw him, then steer into floor 1 like any throw.
 */
function hopOnto(shaftX: number, top: number, landX: number): Goal {
  const then = spring(shaftX - 0.5, top, landX);
  let stage: "hop" | "fall" | "up" = "hop";
  return {
    label: "hop onto the springs",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (stage === "hop") {
        if (b.cx > shaftX - 1.2) stage = "fall";
        return (c.t < 40 ? BIT_JUMP : 0) | (c.t === 0 ? BIT_JUMP_PRESS : 0) | BIT_RIGHT;
      }
      if (stage === "fall") {
        if (b.vy < -10) stage = "up";
        return b.cx < shaftX - 0.6 ? BIT_RIGHT : 0;
      }
      return then.step(c);
    },
    done: (c) => stage === "up" && then.done!(c),
  };
}

/**
 * An anchor at the shaft's mouth: walks to x and, whenever the throw drags him past it towards the
 * springs, pushes back (braces) instead of standing still, so he never ends up on them.
 */
function anchorAt(x: number): Goal {
  const w0 = walk(x, { ...never, tol: 0.1 });
  return {
    label: `anchor at ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      return b.cx > x + 0.05 ? BIT_LEFT : w0.step(c);
    },
    done: (c) => w0.done!(c),
  };
}

/**
 * Beat 1, le hall: the hall's terminal raises the temporary floor over pit P1, upstairs, for 6 s.
 * Ruben's prompt does the opposite, so a friend types, and he must come up last (free: nobody
 * below him). He must be an end of the chain, F0: the friend at the mouth holds the next throw,
 * and only one body fits by the opening above him without his link lifting him off the floor.
 * So the order is the reverse of the way they spawned (Ruben at the back): Ruben first, held by
 * his neighbour at the mouth, then each friend held by the next, F1 held by F0; then F0 types and
 * takes the springs, and everyone runs over the pit before the answer expires.
 */
function hall(n: number): Phase[] {
  const order = [...chain(n)].reverse();
  const phases: Phase[] = [];
  // The line turned round, one at a time from the front: each one hops over the others to his place.
  order.forEach((r, k) => {
    const d: Phase["do"] = { [r]: walk(MOUTH1 - 1.0 * k, { tol: 0.15 }) };
    for (let j = 0; j < k; j++) d[order[j]!] = walk(MOUTH1 - 1.0 * j, { ...never, tol: 0.15 });
    phases.push({
      name: k === 0 ? "1. « Pas toi, Ruben ! » the line at the spring well: Ruben in front" : `1. ${r} next in the line${k === n - 1 ? " (last, by the terminal)" : ""}`,
      do: d,
      until: after(0.2, cond.all(...order.slice(0, k + 1).map((q, j) => cond.near(q, MOUTH1 - 1.0 * j, 0.25)))),
      timeout: 10,
    });
  });
  for (let k = 0; k < n - 1; k++) {
    const r = order[k]!;
    const d: Phase["do"] = { [r]: spring(SHAFT1 - 0.5, FLOOR1, LAND1) };
    for (let j = 0; j < k; j++) d[order[j]!] = walk(arrival(k, j), { ...never, tol: 0.3 });
    for (let j = k + 1; j < n; j++) d[order[j]!] = j === k + 1 ? anchorAt(MOUTH1) : walk(MOUTH1 - 1.0 * (j - k - 1), { ...never, tol: 0.15 });
    phases.push({
      name: `1. ${r} onto the springs, held by ${order[k + 1]} at the mouth, up onto floor 1`,
      do: d,
      until: after(0.1, cond.standsAbove(r, FLOOR1)),
      timeout: 10,
    });
  }
  // One phase (a pause in it would eat the 6 s): F0 types, takes the springs, everyone runs over the pit.
  const run: Phase["do"] = {};
  const fr = chain(n).slice(0, -1);
  for (const r of order.slice(0, -1)) run[r] = when((w) => !cond.gateOpen("r")(w), walk(r === "R" ? AT_Y : rim2(fr.indexOf(r)), { tol: 0.15 }));
  run.F0 = seq(use(), spring(SHAFT1 - 0.5, FLOOR1, LAND1), walk(rim2(0), { tol: 0.15 }));
  phases.push({
    name: "1. F0 types « Ouvre la passerelle », takes the springs (free) and everyone runs over pit P1 before the answer expires",
    do: run,
    until: after(0.2, cond.all(cond.near("R", AT_Y, 0.3), ...fr.map((r, k) => cond.near(r, rim2(k), 0.3)))),
    timeout: 20,
  });
  return phases;
}

/**
 * Beat 2, le pont: terminal Y only « closes » the bridge over the well, which is not there: a
 * friend's prompt does nothing. Ruben's does the opposite: the bridge, for 5 s. The friends wait at
 * the rim in rope order, Ruben types behind them and everyone walks over to beat 3's line.
 */
function bridge(n: number): Phase[] {
  const order = chain(n);
  const go: Phase["do"] = {};
  order.forEach((r, k) => (go[r] = r === "R" ? seq(use(), walk(line2(k), { tol: 0.2 })) : when((w) => !cond.gateOpen("b")(w), walk(line2(k), { tol: 0.2 }))));
  return [
    {
      name: "2. « Ferme le pont » : Ruben's prompt raises the bridge, everyone over it before it goes",
      do: go,
      until: after(0.2, cond.all(...order.map((r, k) => cond.near(r, line2(k), 0.3)))),
      timeout: 20,
    },
  ];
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
const NEXT4 = 10.3;
/** Where the k-th one up ends on the block (F0 furthest, by the well). */
const block = (k: number) => 19.4 - 0.85 * k;
/** When the spikes have just gone back in (they are out for the first half of their 4 s). */
const SPIKES_GO = { lo: 0.4, hi: 0.45 };

/**
 * Beat 4, le mur à pics: F0 steps into the notch, clear of the spikes, the base of the tower (F1,
 * or Ruben at 2 players) right behind him; F0 climbs onto his head from the right and, once the
 * spikes are in, jumps onto the block; then the train: each one up walks on along the block as the
 * spikes go back in, hauling the next one up the spiked face, in rope order, Ruben last (he rises at
 * 1.2 cells/s: most of the window).
 */
function spikedWall(n: number, keyDrop = true): Phase[] {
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
    // From 3 players, during the last haul F0 (by the pit) drops into it: everyone shifts one place
    // along the block, and the last hauler (Ruben's neighbour) has room to bring Ruben over the lip.
    const last = keyDrop && n >= 3 && k === n - 2;
    const spot = (j: number) => (last ? block(j - 1) : block(j));
    const d: Phase["do"] = {};
    for (let j = 0; j < k; j++) d[order[j]!] = last && j === 0 ? walk(PIT5, { ...never, drop: true, tol: 0.15 }) : walk(spot(j), { ...never, tol: 0.3 });
    d[hauler] = waitAt(13.0, cond.all(spikesBetween("p", SPIKES_GO.lo, SPIKES_GO.hi), k > 0 ? cond.near(hauled, NEXT4, 0.3) : () => true), walk(spot(k), { ...never, tol: 0.3 }));
    if (k > 0) d[hauled] = untilLifted(NEXT4, FLOOR2);
    phases.push({
      name: `4. « Tire ! » as the spikes go in, ${hauler} hauls ${hauled} up the spiked face${last ? " (F0, by the pit, drops into it for the key)" : ""}`,
      do: d,
      until: after(0.2, last ? cond.all(cond.standsAbove(hauled, FLOOR3), (w) => w.props.keyCarrier === 0) : cond.standsAbove(hauled, FLOOR3)),
      timeout: 12,
    });
  }
  return phases;
}

/** Beat 5: the key at the bottom of the pit x 20-21 (3 deep, its floor top 19), between the block (top 16) and the pillar x 22. */
const PIT5 = 21.2;
/** Beat 6: plate a (x 17-18, need 2) right by the pit; bridge c (x 23-29, row 16) to floor 4 (top 16, x 30-40). */
const PLATE6 = 17.9;

/**
 * Beat 5, le trou de mémoire: F0, at the block's end, drops into the pit and takes the key. It is 3
 * deep: he cannot climb out alone. His neighbour, one step back, keeps him within a rope's reach.
 */
function memory(_n: number): Phase[] {
  return [
    {
      name: "5. « Trou de mémoire » : F0 drops into the pit and takes the key",
      do: { F0: walk(PIT5, { ...never, drop: true, tol: 0.15 }), [chain(_n)[1]!]: walk(19.0, { ...never, tol: 0.15 }) },
      until: after(0.2, (w) => w.props.keyCarrier === 0 && body(w, "F0").grounded),
      timeout: 10,
    },
  ];
}

/**
 * Beat 6, le dernier pont: Ruben stands on plate a, right by the pit (it needs 2): the bridge over the
 * well is there. From 3 players, the friends hop over the pit onto the pillar and the bridge, F1
 * walking on to haul F0 up the pillar's face onto it; the last friend stays within Ruben's reach.
 * At 2 players Ruben himself hauls F0 out, walking back off the plate. Then Ruben steps off and
 * everyone runs over before the bridge opens (5 s): the friends over the hatch to the dead end
 * beyond it (it holds them), Ruben last, just short of the hatch.
 */
function lastBridge(n: number): Phase[] {
  const order = chain(n);
  const fr = order.slice(0, -1);
  const phases: Phase[] = [];
  if (n === 5) {
    // At 5 players the train ends with F2 and F3 standing on the plate (it needs 2): the bridge is
    // already there. F1 leads over the pit hauling F0 up; then the two step off and everyone runs.
    const over: Phase["do"] = { R: walk(HATCH_X0 - 0.45, { tol: 0.1 }) };
    fr.forEach((r, k) => (over[r] = walk(deadEnd(fr.length - 1 - k), { tol: 0.1 })));
    return [
      {
        name: "6. the last bridge is there: F2 and F3 on the plate by the pit (it needs 2)",
        do: { F2: walk(18.5, { ...never, tol: 0.15 }), F3: walk(17.6, { ...never, tol: 0.15 }) },
        until: after(0.2, (w) => !cond.gateOpen("c")(w)),
        timeout: 8,
      },
      {
        name: "6. « Tire ! » F1 leads over the pit onto the bridge, hauling F0 and the key up the pillar",
        do: { F0: idle(), F1: walk(26.5, { tol: 0.2 }) },
        until: after(0.2, (w) => cond.standsAbove("F0", FLOOR3)(w) && body(w, "F0").cx > 21.4),
        timeout: 15,
      },
      {
        name: "6. « On y va ! » F2 and F3 step off: everyone over the bridge before it opens, the friends over the hatch to the dead end, Ruben last",
        do: over,
        until: after(0.2, (w) => whole("h")(w) && fr.every((r) => pastHatch(r)(w)) && beforeHatch("R")(w)),
        timeout: 15,
      },
    ];
  }
  // The friends other than F0 step clear of the plate (left of it, F1 nearest the pit... at the pit's edge).
  const clear: Phase["do"] = { R: walk(PLATE6, { tol: 0.1 }) };
  fr.slice(1).forEach((r, m) => (clear[r] = m === 0 ? walk(19.35, { tol: 0.1 }) : walk(16.8 - 1.0 * (m - 1), { tol: 0.15 })));
  phases.push({
    name: "6. Ruben onto the plate by the pit (it needs 2): the last bridge is there",
    do: clear,
    until: after(0.2, cond.all(cond.near("R", PLATE6, 0.2), (w) => !cond.gateOpen("c")(w))),
    timeout: 12,
  });
  if (n === 2) {
    phases.push({
      name: "6. « Tire ! » Ruben walks back off the plate, hauling F0 out of the pit, and they run over the bridge before it opens",
      do: { R: seq(walk(14.6, { ...never, tol: 0.3 }), walk(HATCH_X0 - 0.45, { tol: 0.1 })), F0: when(cond.standsAbove("F0", FLOOR3), walk(deadEnd(0), { tol: 0.1 })) },
      until: after(0.2, (w) => whole("h")(w) && pastHatch("F0")(w) && beforeHatch("R")(w)),
      timeout: 15,
    });
    return phases;
  }
  // F1 leads over the pit and the bridge, hauling F0 up the pillar; the others follow, the last within Ruben's reach.
  const haul: Phase["do"] = { F0: idle(), ...(n === 3 ? { R: walk(22.6, { tol: 0.2 }) } : {}) };
  fr.slice(1).forEach((r, m) => (haul[r] = walk(m === fr.length - 2 && n > 3 ? 22.6 : 27.5 - 1.0 * m, { tol: 0.2 })));
  phases.push({
    name: "6. « Tire ! » F1 leads over the pit onto the bridge, hauling F0 and the key up the pillar",
    do: haul,
    until: after(0.2, (w) => cond.standsAbove("F0", FLOOR3)(w) && body(w, "F0").cx > 21.4),
    timeout: 15,
  });
  const over: Phase["do"] = { R: walk(HATCH_X0 - 0.45, { tol: 0.1 }) };
  fr.forEach((r, k) => (over[r] = walk(deadEnd(fr.length - 1 - k), { tol: 0.1 })));
  phases.push({
    name: "6. « On y va ! » Ruben steps off: everyone over the bridge before it opens, the friends over the hatch to the dead end, Ruben last",
    do: over,
    until: after(0.2, (w) => whole("h")(w) && fr.every((r) => pastHatch(r)(w)) && beforeHatch("R")(w)),
    timeout: 15,
  });
  return phases;
}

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

/** Beats 1-4 with F0 staying on the block (not dropping into the key's pit during the last haul). */
const upToWallNoKey = (n: number) => [...[hall, bridge, sawWell].flatMap((b) => b(n)), ...spikedWall(n, false)];

export const shortcuts: Record<string, CoopSolution> = {
  /** Beat 1: Ruben types the hall's terminal: his prompt does the opposite, the temporary floor never comes. */
  "Ruben types the hall's terminal": (n) => [
    ...hall(n).slice(0, n),
    { name: "ATTEMPT: Ruben, at the terminal, types « Ouvre la passerelle »", do: { R: seq(use(), idle()) }, until: (w) => !cond.gateOpen("r")(w), timeout: 3 },
  ],

  /** Beat 1: the first one up runs and jumps over pit P1 (7 wide) without the terminal's floor: he falls in. */
  "a friend jumps over pit P1 (no temporary floor)": (n) => {
    const h = hall(n);
    const first: Role = chain(n).reverse()[0]!;
    return [
      ...h.slice(0, n + 1),
      { name: `${first} backs up to the opening for a run-up`, do: { [first]: walk(49.0, { ...never, tol: 0.2 }) }, until: cond.near(first, 49.0, 0.3), timeout: 6 },
      {
        name: `ATTEMPT: ${first} runs and jumps over pit P1`,
        do: { [first]: longJump(43.5, 33.0) },
        until: (w) => cond.standsAbove(first, FLOOR1)(w) && body(w, first).cx < 35.6,
        timeout: 5,
      },
    ];
  },

  /** Beat 2: a friend types « Ferme le pont »: it is not there, nothing happens. */
  "a friend types « Ferme le pont »": (n) => [
    ...upTo(1)(n),
    { name: "Ruben steps aside, right of the terminal", do: { R: walk(35.3, { ...never, tol: 0.1 }) }, until: after(0.2, cond.near("R", 35.3, 0.15)), timeout: 6 },
    { name: `${chain(n)[n - 2]} to the terminal`, do: { [chain(n)[n - 2]!]: walk(34.2, { ...never, tol: 0.1 }) }, until: after(0.2, cond.near(chain(n)[n - 2]!, 34.2, 0.15)), timeout: 8 },
    { name: `ATTEMPT: ${chain(n)[n - 2]} types « Ferme le pont »`, do: { [chain(n)[n - 2]!]: seq(use(), idle()) }, until: (w) => !cond.gateOpen("b")(w), timeout: 3 },
  ],

  /** Beat 2: F0 runs along floor 1 and jumps for the far side of the well (7 wide): he falls short and hangs in it. */
  "a friend jumps over the stairwell's well (no bridge)": (n) => [
    ...upTo(1)(n),
    {
      name: "ATTEMPT: F0 runs and jumps over the well from its rim",
      do: { F0: seq(walk(33.5, { tol: 0.2 }), longJump(30.4, 20.0)) },
      until: (w) => cond.standsAbove("F0", FLOOR1)(w) && body(w, "F0").cx < 22.6,
      timeout: 8,
    },
  ],

  /**
   * Beat 5 (the reviewer's skip, closed): from floor 1 left, a tower under the key's pit, its top
   * hopping. The pit has a floor over floor 1: the key cannot be reached from below.
   */
  "a tower on floor 1 jumps for the key": (n) => {
    const base: Role = n === 2 ? "R" : "F1";
    return [
      ...upTo(2)(n),
      {
        name: `${base} under the key's pit, F0 beside him, the others behind`,
        do: Object.fromEntries(chain(n).map((r) => [r, r === base ? walk(21.0, { tol: 0.1 }) : r === "F0" ? walk(20.0, { tol: 0.1 }) : walk(19.0 - 0.9 * chain(n).filter((q) => q !== base && q !== "F0").indexOf(r), { tol: 0.15 })])),
        until: after(0.2, cond.all(cond.near(base, 21.0, 0.15), cond.near("F0", 20.0, 0.2))),
        timeout: 15,
      },
      { name: `F0 climbs onto ${base}'s head`, do: { F0: mount(base, { side: -1 }) }, until: after(0.1, cond.on("F0", base)), timeout: 8 },
      { name: "ATTEMPT: F0 hops for the key from the tower, towards the well and back", do: { F0: hopTowards(1) }, until: (w) => w.props.keyCarrier >= 0, timeout: 6 },
    ];
  },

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

  /** Beat 5: F0 in the key's pit (3 deep) jumps again and again, nobody hauling: a lone jump tops at exactly 3. */
  "F0 climbs out of the key's pit alone": (n) => [
    ...upTo(5)(n),
    { name: "ATTEMPT: F0 hops at the pit's wall, the others stand still", do: { F0: hopTowards(-1) }, until: cond.standsAbove("F0", FLOOR3), timeout: 5 },
  ],

  /** Beat 6: one friend alone on the plate by the pit: it needs 2 (Ruben, or two friends); no bridge. */
  "one friend on the heavy timer plate": (n) => {
    const lone: Role = chain(n)[1] === "R" ? "R" : chain(n)[1]!;
    if (lone === "R") {
      // At 2 players the only friend is in the pit: Ruben alone weighs 2, so the shortcut is a friend alone only from 3.
      return [
        ...upTo(5)(n),
        { name: "Ruben off the plate, the bridge goes", do: { R: walk(14.0, { tol: 0.15 }) }, until: after(0.3, cond.all(cond.near("R", 14.0, 0.3), cond.gateOpen("c"))), timeout: 10 },
        { name: "ATTEMPT: (2 players: no friend left to try it) F0 hops in the pit", do: { F0: hopTowards(0) }, until: (w) => !cond.gateOpen("c")(w), timeout: 3 },
      ];
    }
    const away: Phase["do"] = { R: walk(13.0, { tol: 0.15 }) };
    chain(n).slice(2, -1).forEach((r, m) => (away[r] = walk(14.0 + 0.9 * m, { tol: 0.15 })));
    return [
      ...upTo(5)(n),
      { name: "everyone but the lone friend steps away from the plate", do: away, until: after(0.3, cond.all(cond.gateOpen("c"), cond.near("R", 13.0, 0.3))), timeout: 10 },
      { name: `ATTEMPT: ${lone} alone on the timer plate`, do: { [lone]: walk(PLATE6, { ...never, tol: 0.1 }) }, until: (w) => !cond.gateOpen("c")(w), timeout: 6 },
    ];
  },

  /** Beat 6: from the pillar, F0 jumps for floor 4 over the well's top (7 wide): too far. */
  "a friend jumps over the well's top (no bridge)": (n) => [
    ...upToWallNoKey(n),
    {
      name: "everyone but F0 off the plate, back along the block; the bridge goes",
      do: Object.fromEntries(chain(n).slice(1).map((r, m) => [r, walk(16.4 - 0.9 * m, { tol: 0.15 })])),
      until: after(0.3, cond.all(cond.gateOpen("c"), ...chain(n).slice(1).map((r, m) => cond.near(r, 16.4 - 0.9 * m, 0.3)))),
      timeout: 15,
    },
    { name: "F0 backs up for a run-up", do: { F0: walk(17.2, { ...never, tol: 0.2 }) }, until: cond.near("F0", 17.2, 0.3), timeout: 6 },
    {
      name: "ATTEMPT: F0 runs and jumps from the block's end for floor 4",
      do: { F0: longJump(19.5, 31.0) },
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
   * Beat 1: Ruben, at the mouth by the terminal, types « Ouvre la passerelle » first: his prompt does
   * the opposite (it closes what is already closed). Nothing happens; F0 types after the throws.
   */
  "Ruben types the hall's terminal first": (n) => {
    const h = hall(n);
    return [
      ...h.slice(0, n),
      { name: "MISTAKE: Ruben types « Ouvre la passerelle »: nothing comes", do: { R: seq(use(), wait(1.0)) }, until: after(1.2, cond.gateOpen("r")), timeout: 4 },
      ...h.slice(n),
      ...from(2)(n),
    ];
  },

  /**
   * Beat 6: the team crosses the last bridge without the key (F0 never went down the pit). On floor
   * 4 the way back is plate e: they cross back while it holds the bridge, F0 fetches the key, and
   * the level goes on.
   */
  "the key forgotten: back over the bridge on plate e": (n) => {
    const order = chain(n);
    const fr = order.slice(0, -1);
    const over: Phase["do"] = { R: walk(HATCH_X0 - 0.45, { tol: 0.1 }) };
    fr.forEach((r, k) => (over[r] = walk(deadEnd(fr.length - 1 - k), { tol: 0.1 })));
    const backR = n === 2 ? 15.0 : n === 3 ? 14.5 : 13.0;
    const back: Phase["do"] = { R: walk(backR, { tol: 0.2 }) };
    fr.forEach((r, k) => (back[r] = walk(block(k), { tol: 0.2 })));
    return [
      ...upToWallNoKey(n),
      // From 4 players two friends stand on the plate after the spiked face (it needs 2): the bridge is already there.
      ...(n <= 3
        ? [
            {
              name: "the friends to the block's end, by the pit",
              do: Object.fromEntries(fr.map((r, k) => [r, walk(block(k), { ...never, tol: 0.15 })])),
              until: after(0.2, cond.all(...fr.map((r, k) => cond.near(r, block(k), 0.25)))),
              timeout: 8,
            } as Phase,
          ]
        : []),
      {
        name: n <= 3 ? "Ruben onto the plate by the pit: the bridge" : "the bridge is there (two friends on the plate)",
        do: n <= 3 ? { R: walk(17.4, { ...never, tol: 0.1 }) } : {},
        until: after(0.2, (w) => !cond.gateOpen("c")(w)),
        timeout: 12,
      },
      {
        name: "MISTAKE: everyone over the bridge to floor 4, the key still in its pit",
        do: over,
        until: after(0.3, (w) => fr.every((r) => pastHatch(r)(w)) && beforeHatch("R")(w)),
        timeout: 15,
      },
      { name: "Ruben back onto plate e, floor 4's side of the bridge", do: { R: walk(31.9, { tol: 0.1 }) }, until: after(0.2, cond.all(cond.near("R", 31.9, 0.2), (w) => !cond.gateOpen("c")(w))), timeout: 10 },
      { name: "everyone back over the bridge to the block (Ruben last, off plate e)", do: back, until: after(0.3, cond.all(cond.near("R", backR, 0.3), ...fr.map((r, k) => cond.near(r, block(k), 0.3)))), timeout: 20 },
      ...from(5)(n),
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


