/**
 * Level 7, "La BU" (the university library): « Silence, on éteint. » Notes: docs/coop-levels/coop07.md.
 *
 * WIP header.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop07: CoopLevelDef = {
  id: "coop07",
  name: "La BU",
  quote: "Chut. On réfléchit.",
  rows: [
    "#############################################################################",
    "#############################################################################",
    "#############################################################################",
    "#############################################################################",
    "#############################################################################",
    "#############################################################################",
    "################################################.........##############.....#",
    "################################################.........M..g.#########.....#",
    "####################.....................................M..gK#......##.....#",
    "##D...............................f..........k...........#ZZ#c#.h....om.....#",
    "##D...RR....QQ....PP.................................................om.....#",
    "##########################xxxxxxzzzzzzvvvvvv##t####VVUU##YYXX########p#.33..#",
    "##########################..................######################...w......#",
    "##########################~~~~~~~~~~~~~~~~~~######################.....22...#",
    "######################################################################j.....#",
    "##############..........................................................111.#",
    "##############..............................................................#",
    "#................#######################################################....#",
    "#...............l############################################################",
    "#................############################################################",
    "#.............ee.############################################################",
    "#................############################################################",
    "#...........dd...############################################################",
    "#S...............############################################################",
    "#######ii####################################################################",
    "#############################################################################",
  ],
  legend: {
    // 1. L'accueil: the light switch and the two shelves of the stacks that are there only in the dark.
    i: { kind: "plate", need: 1, link: "accueil", toggle: true },
    d: { kind: "gate", link: "!accueil" },
    e: { kind: "gate", link: "!accueil" },
    l: { kind: "gate", link: "!accueil" },
    // 2. Les rayonnages: L1 (A), L2 (in the dark), L3 (B); the alcove's light switch and switch blocks.
    "1": { kind: "shelf", group: "A" },
    "2": { kind: "gate", link: "!rayons" },
    "3": { kind: "shelf", group: "B" },
    j: { kind: "plate", need: 1, link: "rayons", toggle: true },
    w: { kind: "switch" },
    // The reading room's mouth: a grille open with the light on (or a friend on the mat p), and an A shelf.
    m: { kind: "gate", link: "!rayons|porte" },
    o: { kind: "shelf", group: "A" },
    p: { kind: "plate", need: 1, link: "porte" },
    h: { kind: "switch" },
    // 3. Les archives: badge a (far end; near at 2 players), badge b (Ruben's weight, in the pocket
    //    open only in the dark), the archive door that opens with both badges and the light on.
    a: { kind: "plate", need: 1, link: "a" },
    A: { kind: "plate", need: 1, link: "a" },
    b: { kind: "plate", need: 2, link: "b" },
    // The key alcove's floor counts as badge b: whoever walks right in opens the door again from inside.
    c: { kind: "plate", need: 1, link: "b" },
    B: { kind: "plate", need: 1, link: "b" },
    M: { kind: "gate", link: "archives" },
    g: { kind: "gate", link: "a&b&!archives" },
    N: { kind: "plate", need: 1, link: "archives", toggle: true },
    n: { kind: "plate", need: 1, link: "archives", toggle: true },
    // 4. La réserve: three floors over a deadly pit, B, in the dark, A; two switch blocks and a light switch.
    x: { kind: "shelf", group: "B" },
    z: { kind: "gate", link: "!reserve" },
    v: { kind: "shelf", group: "A" },
    k: { kind: "switch" },
    f: { kind: "switch" },
    t: { kind: "plate", need: 1, link: "reserve", toggle: true },
    // 5. Le portique: the anti-theft gate's three strips, out together.
    P: { kind: "spikes", dir: "up", period: 2.4, duty: 0.5, phase: 0 },
    Q: { kind: "spikes", dir: "up", period: 2.4, duty: 0.5, phase: 0 },
    R: { kind: "spikes", dir: "up", period: 2.4, duty: 0.5, phase: 0 },
  },
  cells: {
    // Badge b: Ruben's weight from 3 players; at 2, F0 climbs and Ruben works the lights below.
    Z: { "2": "B", "3+": "b" },
    // Badge a and the archive's light switch: far from the pocket from 3 players, under it at 2.
    V: { "2": "#", "3+": "a" },
    U: { "2": "#", "3+": "N" },
    Y: { "2": "A", "3+": "#" },
    X: { "2": "n", "3+": "#" },
  },
  signs: [
    { x: 5, y: 19.5, text: "Silence, on éteint." },
  ],
};
