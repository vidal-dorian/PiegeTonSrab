/**
 * Bot solution of Défi 16 « Les Balanciers » (defi16.ts), and the shortcuts it closes.
 */
import { cond, enter, idle, jumpTo, walk, type CoopSolution, type Phase } from "../bots";
import { COOP_DT } from "../coopTuning";
import type { CoopWorld } from "../world";
import { after, allOn, climbWall, climberOf, decide, line, ride, run } from "./defiKit";

const PERIOD = 9;
const active = (g: "A" | "B") => (w: CoopWorld) => w.props.active === g;
/** Seconds into the swing (0: at the left end). */
const phase = (w: CoopWorld) => (w.levelTick * COOP_DT) % PERIOD;
const spot = (n: number, i: number) => 0.55 + i * 1.15 - (n === 5 ? 0.12 * i : 0);

function underBlock(name: string, n: number, x: number, hitX: number): Phase {
  const climber = climberOf(n);
  return {
    name,
    do: {
      R: walk(x, { tol: 0.2, jump: "never" }),
      [climber]: walk(hitX, { tol: 0.15, jump: "never" }),
      "*": (i) => walk(hitX - (n - 2 - i) * 1.0, { tol: 0.25, jump: "never" }),
    },
    until: after(0.3, cond.all(cond.near("R", x, 0.3), cond.near(climber, hitX, 0.25))),
    timeout: 15,
  };
}

function hit(name: string, n: number, to: "A" | "B"): Phase {
  return { name, do: { [climberOf(n)]: decide((w, i) => jumpTo(w.bodies[i]!.cx)) }, until: active(to), timeout: 4 };
}

function aboard(n: number): Phase[] {
  return [
    line("le balancier: everyone at the edge", 15.4, 1, { gap: 0.95 }),
    { name: "le balancier: wait for it", do: { "*": () => idle() }, until: (w) => phase(w) > PERIOD - 0.3, timeout: 12 },
    { name: "le balancier: « tous à bord ! »", do: { "*": (i) => ride("o", spot(n, i)) }, until: allOn("o"), timeout: 3 },
  ];
}

export const solution: CoopSolution = (n) => [
  ...aboard(n),
  { name: "le balancier: across, standing still", do: { "*": (i) => ride("o", spot(n, i)) }, until: (w) => Math.abs(phase(w) - (PERIOD / 2 - 0.2)) < 0.1, timeout: 8 },
  {
    name: "le balancier: off onto the far ledge",
    do: { "*": (i) => run(42.3 - (n - 1 - i) * 1.0 - (i < n - 1 ? 0.8 : 0), { tol: 0.25 }) },
    until: after(0.2, (w) => w.bodies.every((b) => b.grounded && b.cx > 35.3)),
    timeout: 8,
  },
  underBlock("couloir A: the hitter under the first block", n, 42.3, 41.5),
  hit("couloir A: « 3, 2, 1, frappe ! »", n, "B"),
  underBlock("couloir A: across, everyone on the landing", n, 55.3, 53.5),
  hit("couloir B: « frappe ! »", n, "A"),
  ...climbWall("le dernier mur", n, 65.45, 68, 8, 77.6),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** Everyone gets off at the bottom of the swing: the pit. */
  "off too early": (n) => [
    ...aboard(n),
    { name: "the swing to its bottom", do: { "*": (i) => ride("o", spot(n, i)) }, until: (w) => Math.abs(phase(w) - PERIOD / 4) < 0.1, timeout: 6 },
    { name: "ATTEMPT: everyone runs for the far ledge now", do: { "*": () => run(45) }, until: (w) => w.bodies.every((b) => b.grounded && b.cx > 35.3), timeout: 6 },
  ],
};
