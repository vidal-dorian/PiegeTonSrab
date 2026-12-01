/**
 * Level 10a, "Soutenance 1/3 · La montée": the first part of the finale, the rope in the spotlight.
 * « Quatre étages, l'ascenseur en panne, et la clé USB au fond d'un trou. »
 * Notes: docs/coop-levels/coop10a.md.
 *
 * The stairwell up to the jury's room, floor by floor around its well (x 23-29, open from row 2
 * to the map's bottom: a catch pit, the rope catches whoever falls in; the kill line is 24 under
 * its lowest rim). Rows are y (top 0); "top 23" means feet at y 23. Ruben spawns in front (right).
 *
 * 1. Le hall (x 44-52, floor top 27, 3 high): spring well 1 (x 51-52) up to floor 1 (top 23), and
 *    the terminal X at its mouth: a friend's « Ouvre la passerelle » raises the temporary floor r
 *    over pit P1 (x 36-42, 3 deep), upstairs, for 6 s; Ruben's does the opposite. A spring throws
 *    7, but the rope holds a thrown body to the neighbour at the mouth; only the last one's throw is
 *    free. So the typist goes up last, and he must be a chain end: F0. Ruben first, F0 last.
 * 2. Le pont (floor 1, the well's rim x 30): terminal Y's « Ferme le pont » closes a bridge that is
 *    not there; Ruben's prompt, inverted, raises bridge b (x 23-29) for 5 s. Whoever is on it when
 *    it goes falls into the well (the rope holds him).
 * 3. La cage (floor 1 left → floor 2, top 19): spring well 2 (x 2-3) as in the hall, but a clock
 *    saw s sweeps across its top, right where a thrown body steers into floor 2 (2 high), out of
 *    its recess (x 0-1) every 4 s: every throw goes when it has gone back. F0 first, Ruben last.
 * 4. Le mur à pics (floor 2 → the block, top 16): a 3-high face (spikes x 11) with clock spikes
 *    (out 2.4 s of every 6). Floor 2 is 2 high; the notch (x 9-10) over its end gives room for a
 *    2-tower; the top jumps onto the block while the spikes are in, then each one up hauls the next
 *    as they go back in. A friend crosses the spikes in about 1.1 s, Ruben in about 2.4 s.
 * 5. Le trou de mémoire (x 20-21, 3 deep, floor top 19): the USB key lies at its bottom, between
 *    the block and a pillar (x 22) as high as the block. Whoever drops in cannot climb out alone,
 *    and the pit's floor shuts it off from floor 1 below. It also catches whoever walks off the
 *    block's end.
 * 6. Le dernier pont (the block → floor 4, top 16): bridge c (x 23-29, flush with the pillar) on
 *    the timer plate a (x 17-18, needs 2: Ruben, or two friends; 5 s), or on plate e (x 31-32) from
 *    floor 4's side (4 s): the way back for a team that crossed without the key. The one in the
 *    pit is hauled up the pillar's face by the next one walking over the bridge.
 * 7. Le monte-charge (floor 4, 3 high): the hatch h (x 34-35) only breaks under Ruben's own
 *    weight; under it, 2 down, the freight lift P (need W). Ruben breaks it and lands on the lift,
 *    the friends drop onto his head; the lift goes up 10 when the last one is on, through a clock
 *    saw v (2 x 2) that sweeps across its shaft at rows 9-10 every 6 s: the last one drops in when
 *    it has gone back. At the top, off the column into the jury's room (floor top 5, 3 above the
 *    lift), Ruben hauled last; F0, on top with the key, opens the door.
 */

import type { CoopLevelDef } from "../levelFormat";

export const coop10a: CoopLevelDef = {
  id: "coop10a",
  name: "Soutenance 1/3 · La montée",
  quote: "Quatre étages à pied… et ma clé USB, elle est où ?",
  rows: [
    "######################################################",
    "##################################............########",
    "#######################.......####............########",
    "#######################.......####..........D.########",
    "#######################.......####..........D.########",
    "#######################.......####..g#################",
    "#######################.......####..##################",
    "#######################.......####..##################",
    "#######################.......####..##################",
    "#######################.......#vv...##################",
    "#######################.......#vv...##################",
    "#########.....................####..##################",
    "#########.....................####..##################",
    "#########................................#############",
    "#########................................#############",
    "#########................................#############",
    "#########..p#####aa#..gccccccc#ee#hh##################",
    "s..........p########..#.......####..##################",
    "##.........p########.K#.......####PP##################",
    "##..###################.......########################",
    "##...................................................#",
    "##...................................................#",
    "##................................Y..................#",
    "##TT###################bbbbbbb######rrrrrrr########..#",
    "#######################.......######.......#.........#",
    "#######################.......######.......#.........#",
    "#######################.......######.......#S.....X..#",
    "#######################.......#####################TT#",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
  ],
  legend: {
    // 1. The hall's terminal and its answer: the temporary floor r over pit P1, upstairs (floor 1),
    // for 6 s after a friend's prompt. Ruben's prompts do the opposite: his « ouvre » does nothing
    // while it is shut, and shuts it while it is there.
    X: {
      kind: "terminal",
      prompt: "Ouvre la passerelle",
      link: "rep",
      set: "on",
      timer: 6,
      reply: "Passerelle fermée. C'est plus sûr pour tout le monde.",
    },
    r: { kind: "gate", link: "rep", inverted: true },
    // 2. The bridge over the well and its terminal: « Ferme le pont » closes a bridge that is not
    // there (a friend's prompt does nothing); Ruben's, as always, does the opposite: the bridge for 5 s.
    Y: {
      kind: "terminal",
      prompt: "Ferme le pont",
      link: "pontb",
      set: "off",
      timer: 5,
      reply: "Fermer le pont ? J'ai compris « ouvrir ». Il tiendra cinq secondes.",
    },
    b: { kind: "gate", link: "pontb", inverted: true },
    // 3. The saw over spring well 2: out of its recess (x 0-1) and across the shaft's top, every 4 s.
    s: { kind: "saw", dx: 3, period: 4 },
    // 4. The spikes on the face under the block: out for the first 2.4 s of every 6.
    p: { kind: "spikes", dir: "left", period: 6, duty: 0.4 },
    // 5.-7. The pillar between the key's pit and the well, and the jury room's lip over the lift
    // shaft: non-slip floor's ends (an idle anchor never slides off them).
    g: { kind: "grip" },
    // 6. The last bridge: on the timer plate a by the key's pit (needs 2: Ruben, or two friends), or on
    // plate e on floor 4's side, the way back over it (for the key forgotten in its pit).
    a: { kind: "plate", need: 2, link: "pont2", timer: 5 },
    e: { kind: "plate", need: 1, link: "pont3", timer: 4 },
    c: { kind: "gate", link: "pont2|pont3", inverted: true },
    // 7. The freight lift's hatch (only Ruben's own weight breaks it), the lift (the whole team's
    // weight; waits at the top while anyone is on it), and the 2 x 2 saw across its shaft (6 s).
    h: { kind: "fragile", heavy: true },
    P: { kind: "mover", need: "W", dy: -10, speed: 3, waits: true },
    v: { kind: "saw", dx: 3, period: 6 },
  },

  signs: [
    // 1. In pit P1, beside the hall (nobody stands there).
    { x: 39.5, y: 24.8, text: "Ascenseur en panne" },
    { x: 39.5, y: 25.8, text: "Et toi, qui te tient ?" },
    // 2. In the well, under bridge b.
    { x: 26.5, y: 25.0, text: "Pont fermé… vraiment ?" },
    // 3. Floor 1 left, at body height (the labels are above).
    { x: 7.0, y: 22.45, text: "Attention, scie !" },
    // 4.-6. Over the block, under its ceiling (the labels of whoever stands on it are lower).
    { x: 16.0, y: 11.5, text: "Ruben pèse lourd…" },
    { x: 21.0, y: 11.5, text: "Trou de mémoire", print: true },
    { x: 12.3, y: 12.35, text: "Ça pique !" },
    { x: 21.0, y: 12.35, text: "Et lui, qui le sort ?" },
    // 7. Up the well, between its walls, over the way to the lift (floor 4 is 3 high: no room there).
    { x: 26.5, y: 9.6, text: "Monte-charge →" },
    { x: 26.5, y: 10.4, text: "poids lourds uniquement" },
    // The door plate, under the HUD's rows and over the labels.
    { x: 41.5, y: 2.35, text: "Salle du jury", print: true },
  ],
};
