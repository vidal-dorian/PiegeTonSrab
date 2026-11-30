/**
 * Dev-only second showcase ("?coopLocal=2&level=showcase2"): the things added for the harder
 * second half of the campaign (2026-11-30), left to right on one floor: a timer plate (minuterie)
 * and its gate; two toggle plates (interrupteurs) and a gate on "a&!b"; a terminal with a timer and
 * its gate; spikes put away while a plate holds; clock spikes; a saw on the clock; a saw moved by a
 * plate; the door. Not part of the campaign.
 */
import type { CoopLevelDef } from "@game/shared/coop";

export const SHOWCASE2_ID = "showcase2";

export const showcase2Level: CoopLevelDef = {
  id: SHOWCASE2_ID,
  name: "Vitrine 2 : les nouveautés",
  quote: "Ça se complique.",
  rows: [
    "##########################################################################################",
    "#........................................................................................#",
    "#........................................................................................#",
    "#........................................................................................#",
    "#.......................................................................................D#",
    "#.....................................................................W.................D#",
    "#............g..........h...............j.............................................z..#",
    "#............g..........h......tt.......j.......................w........................#",
    "#............g..........h......tt.......j................................................#",
    "#.S..........g..........h......tt.......j....................................y...........#",
    "########aa#######bb#cc##########################ssss###kkkk#############pp################",
    "##########################################################################################",
    "##########################################################################################",
  ],
  legend: {
    a: { kind: "plate", need: 1, link: "M", timer: 4 },
    g: { kind: "gate", link: "M" },
    b: { kind: "plate", need: 1, link: "L1", toggle: true },
    c: { kind: "plate", need: 1, link: "L2", toggle: true },
    h: { kind: "gate", link: "L1&!L2" },
    t: { kind: "terminal", prompt: "Ouvre la grille", link: "T", set: "on", timer: 5 },
    j: { kind: "gate", link: "T" },
    p: { kind: "plate", need: 1, link: "P" },
    s: { kind: "spikes", dir: "up", link: "P" },
    k: { kind: "spikes", dir: "up", period: 2.5, duty: 0.4 },
    w: { kind: "saw", dx: 6, period: 3 },
    W: { kind: "saw", dy: 4, link: "P", inverted: true },
    y: { kind: "saw", dx: -6, link: "P", speed: 2 },
    z: { kind: "saw", dy: 3, period: 2 },
  },
  signs: [
    { x: 9, y: 3, text: "minuterie (4 s)" },
    { x: 19.5, y: 3, text: "interrupteurs : 1 ET PAS 2" },
    { x: 33, y: 3, text: "Claude, 5 s" },
    { x: 50, y: 3, text: "piques : plaque à droite" },
    { x: 57.5, y: 4.5, text: "piques sur l'horloge" },
    { x: 68, y: 3, text: "scies" },
  ],
};
