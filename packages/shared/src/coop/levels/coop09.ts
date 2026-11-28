/**
 * Level 9, "Les Partiels" (the exams): « On sait tout faire : maintenant, vite. »
 * Notes: docs/coop-levels/coop09.md.
 *
 * Five sequences the campaign taught, chased by the DEADLINE wall from the left: it waits 3 s (the
 * camera shows the whole route meanwhile) and then moves at a speed set per team size. Ruben spawns
 * at the back of the line (`rubenSpawnsLeft`): the closest to the wall, and the last one over the
 * bridge. Rows are y (top 0); "floor top 16" means feet at y 16.
 *
 * 1. Le relais (x 1-21, floor top 19): F0 waits at gate g, the one behind him stands on plate p
 *    (3 cells short of it), F0 goes through to plate q and holds it for the others.
 * 2. Le marchepied (x 21-30): the PC tower c (need 2) is pushed by the line (Ruben pushes the row
 *    at 2 players) against the ledge (4 high); everyone hops onto it, then onto the ledge.
 * 3. La catapulte (x 31-40): the 2-high corridor ends under the switch k; F0 goes down into the well
 *    onto the seesaw's far pad, his neighbour stands at the corridor's end under k (high: he holds
 *    the flyer's rope from above) and hits it on « vas-y ! »: shelf a goes, the barbell b falls onto
 *    the raised pad, F0 flies up the well and steers left into the key K. One barbell: a jump under
 *    k on the way down drops it for nothing (restart).
 * 4. L'escalier A/B (x 41-60, floor top 16): everyone on shelf S1 (B, top 14), Ruben at its left end
 *    under the switch s; « 3, 2, 1, saute ! »: they all jump, Ruben's head hits s, S1 goes and S2 (A,
 *    top 12) appears under them (Ruben lands one lower, on S2h), then across S2 to the tunnel. S2 is
 *    one shelf per landing column, so a late jumper only drops himself.
 * 5. Le pont fragile (x 60-86, the 2-high tunnel, floor top 12): the fragile bridge h (x 69-71) holds
 *    one friend at a time; Ruben breaks it and drops into the pit under it (floor top 16), and the
 *    friends haul him up its far wall (« Remonte-le, vite ! »); then the door.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop09: CoopLevelDef = {
  id: "coop09",
  name: "Les Partiels",
  quote: "J'ai révisé… la muscu.",
  rubenSpawnsLeft: true,
  rows: [
    "########################################################################################", // 0
    "########################################################################################", // 1
    "########################################################################################", // 2
    "########################################################################################", // 3
    "########################################################################################", // 4
    "########################################################################################", // 5
    "#####################............#####...###############################################", // 6
    "#####################............#####...###############################################", // 7
    "#####################............#####K..###############################################", // 8
    "#####################............#####...###############################################", // 9
    "#####################............#####b........s.....................................D.#", // 10
    "#####################............#####a..............................................D.#", // 11
    "#####################...............k............24567777777#########hhh################", // 12
    "#.............g................................38...........#########...################", // 13
    "#.............g................#######.........111111.......#########...################", // 14
    "#.............g.............##########......................#########...################", // 15
    "#.............g.............##########vvv############.......############################", // 16
    "#.............g........c....############################################################", // 17
    "#.S...........g........c....############################################################", // 18
    "##########pp#####qqqq###################################################################", // 19
    "########################################################################################", // 20
  ],
  legend: {
    // 1. Le relais: a plate on each side of the gate.
    p: { kind: "plate", need: 1, link: "relais" },
    g: { kind: "gate", link: "relais" },
    q: { kind: "plate", need: 1, link: "relais" },
    // 2. Le marchepied: the PC tower (two pushers, or Ruben).
    c: { kind: "crate", need: 2 },
    // 3. La catapulte: the switch at the corridor's end, the barbell on its shelf over the near pad.
    k: { kind: "switch" },
    a: { kind: "shelf", group: "A" },
    b: { kind: "crate", need: 2, weight: 2 },
    v: { kind: "seesaw" },
    // 4. L'escalier A/B: S1 (B), then S2 (A) once the hit lands: S2h (3, 8) one lower over Ruben's
    // spot under the switch s (his head bonks s at the top of his jump), S2 (2, 4, 5, 6) one shelf
    // per landing column, then 7 over the pit to the tunnel. They never appear on a head.
    s: { kind: "switch" },
    "1": { kind: "shelf", group: "B" },
    "3": { kind: "shelf", group: "A", spareHeads: true },
    "8": { kind: "shelf", group: "A", spareHeads: true },
    "2": { kind: "shelf", group: "A", spareHeads: true },
    "4": { kind: "shelf", group: "A", spareHeads: true },
    "5": { kind: "shelf", group: "A", spareHeads: true },
    "6": { kind: "shelf", group: "A", spareHeads: true },
    "7": { kind: "shelf", group: "A", spareHeads: true },
    // 5. Le pont fragile: one friend at a time; Ruben (2) breaks it.
    h: { kind: "fragile" },
  },
  signs: [
    { x: 6.5, y: 14.3, text: "Partiels : copie à rendre avant la DEADLINE" },
    // 1. Le relais.
    { x: 10.5, y: 17.4, text: "Tiens-moi la porte" },
    { x: 18.5, y: 17.4, text: "À ton tour !" },
    // 2. Le marchepied.
    { x: 24.5, y: 14.3, text: "La tour de PC : poussez-la au mur" },
    // 3. La catapulte.
    { x: 34.5, y: 10.6, text: "Sous le bloc : saute au « vas-y ! »" },
    { x: 41.3, y: 7.4, text: "Une seule barre !" },
    { x: 41.3, y: 8.4, text: "Vise la clé" },
    // 4. L'escalier A/B.
    { x: 44, y: 11.5, text: "Tous sur l'étagère," },
    { x: 44, y: 12.4, text: "Ruben sous le bloc" },
    { x: 56, y: 14.6, text: "« 3, 2, 1, saute ! » ensemble" },
    // 5. Le pont fragile.
    { x: 70, y: 9.45, text: "Pont fragile : un par un" },
    { x: 78, y: 13.6, text: "Remonte-le, vite !" },
  ],
  deadline: { x0: 0, delay: 3, speed: { "2": 1.7, "3": 1.55, "4": 1.4, "5": 1.3 } },
};
