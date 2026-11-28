/**
 * Level 6, "Le RU" (the university restaurant): « Tout le monde sur le plateau : on s'empile ! ».
 * Notes: docs/coop-levels/coop06.md.
 *
 * 1. Les lampes chauffantes (x 1-23): three heat lamps a, b, c swing over the self-service pit
 *    (x 9-19), a wave (phases 0, 0.1, 0.2) that keeps neighbouring lamps 2.25 to 3.75 apart
 *    (centres). The team hops across in a chain, two on a lamp at most, each one waiting for the
 *    one behind (« Attends-moi ! »). The pit has a floor 7 under its lips and stairs back up to the
 *    start floor: a miss leaves you hanging, or the whole team on the pit floor, never dead.
 * 2. La plonge (x 24-31): a corridor 2 high (1 high under the lintel at x 29) ends on the
 *    dishwasher's hatch h, over its spring T, under a 1-wide shaft up to the upper floor, 4 above.
 *    The hatch gives way only under one body of weight 2 (`alone`: Ruben, never a friend, two friends
 *    side by side or a friend on a friend): it slides into the wall, Ruben drops onto the spring and
 *    is thrown up the shaft onto the grille l at its top, where he picks up the key; the hatch is
 *    back before anyone can follow. The friends stand on it in vain: Ruben hauls them up the shaft
 *    one by one, and each one up hauls the next.
 * 3. Le plateau (x 30-59): the meal tray p, 1 wide, waits in a notch one below the upper floor at
 *    the fryer's lip. It leaves only with the whole team's weight on it (need W): Ruben first,
 *    the friends on each other's heads (a tower of five at 5 players, its top mounted from the
 *    floor). It crosses the fryer (oil "~" one below the tray: falling off, or hanging, kills),
 *    waits at the far notch while they get off (top first), and Ruben, with the key, opens the door.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop06: CoopLevelDef = {
  id: "coop06",
  name: "Le RU",
  quote: "Y'a des frites ?",
  rows: [
    "##############################################################",
    "##############################################################",
    "##############################################################",
    "##############################################################",
    "##############################################################",
    "##############################..............................##",
    "##############################..............................##",
    "##############################..............................##",
    "##############################........................D.....##",
    "#.......................######K.......................D.....##",
    "#.......................######l##########...........##########",
    "#.......................######.##########p..........##########",
    "#............................#.##########~~~~~~~~~~~##########",
    "#.S............................###############################",
    "########g..aa.bb.cc.g#########h.##############################",
    "###########.........##########T###############################",
    "###########.........##########################################",
    "#############.......##########################################",
    "#############.......##########################################",
    "###############.....##########################################",
    "###############.....##########################################",
    "##############################################################",
    "##############################################################",
  ],
  legend: {
    // 1. The heat lamps: pendulums from the ceiling (pivots at row 8), out of step by a tenth of a swing.
    a: { kind: "mover", arc: { px: 11, py: 8, degrees: 12.6, period: 2.8, phase: 0 } },
    b: { kind: "mover", arc: { px: 14, py: 8, degrees: 12.6, period: 2.8, phase: 0.1 } },
    c: { kind: "mover", arc: { px: 17, py: 8, degrees: 12.6, period: 2.8, phase: 0.2 } },
    // Non-slip lips of the lamp pit.
    g: { kind: "grip" },
    // 2. The dishwasher's hatch: under one body of weight 2 (Ruben alone) it slides into the wall
    // and drops him onto the spring; back at once. The grille at the shaft's top catches the thrown.
    h: { kind: "mover", need: 2, alone: true, dx: 1, speed: 20, waits: true },
    l: { kind: "mover", link: "grille" }, // still (nothing sets "grille"): a one-way floor over the shaft
    // 3. The meal tray: goes with the whole team on it, waits while they get off, back once empty.
    p: { kind: "mover", need: "W", dx: 10, waits: true },
  },
  signs: [
    { x: 14.5, y: 11, text: "Les lampes chauffantes" },
    { x: 26, y: 15, text: "La plonge" },
    { x: 33.5, y: 12.4, text: "Trappe : poids 2" },
    { x: 48, y: 6.3, text: "Tout le monde dessus, il part !" },
    { x: 48, y: 7.6, text: "Ruben en bas !" },
    { x: 46, y: 13.5, text: "La friteuse" },
  ],
};
