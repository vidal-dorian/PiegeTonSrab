/**
 * Level 6, "Le RU" (the university restaurant): « Tout le monde sur le plateau : on s'empile ! ».
 * Notes: docs/coop-levels/coop06.md.
 *
 * 1. Les lampes chauffantes (x 1-23): three heat lamps a, b, c swing over the self-service pit
 *    (x 9-19), a wave (phases 0, 0.1, 0.2) that keeps neighbouring lamps 2.25 to 3.75 apart
 *    (centres). The team hops across in a chain, two on a lamp at most, each one waiting for the
 *    one behind (« Attends-moi ! »). The pit has a floor 7 under its lips and stairs back up to the
 *    start floor: a miss leaves you hanging, or the whole team on the pit floor, never dead.
 * 2. La plonge (x 24-30): a corridor 3 high (spikes under its lintel at x 24: walk in, do not jump
 *    in) ends on the dumbwaiter's well, 3 deep and 1 wide, its
 *    lift h at the bottom, under a shaft up to the upper floor, 6 above the corridor. The lift goes
 *    up only with Ruben on it by himself (`alone`: on it, not half over the corridor's floor; nobody
 *    else on it or inside him, nobody on his head, nobody over the well on its lip or in the air),
 *    and never drags him by the rope past its stop (it waits for his neighbour to follow, and
 *    backs off from a friend held fast): he rides it to the upper floor, the grille l over the
 *    shaft and the key, his neighbour hauled into the shaft under him, and walks off; the lift goes
 *    back down. A friend in the well cannot move it, and the well is too deep for any tower of
 *    friends to jump out of the shaft's top. Ruben
 *    hauls the friends up the shaft one by one, and each one up hauls the next. The corridor is 3
 *    high so that a friend pulled up to the shaft's mouth hangs under the corner of its ceiling (in
 *    a corridor 2 high he rested in the air against it, his head at the ceiling), and no higher: a
 *    tower leaning into the shaft must stay 0.34 short of the upper floor.
 * 3. Le plateau (x 30-59): the meal tray p, 1 wide, waits in a notch one below the upper floor at
 *    the fryer's lip. It leaves only with the whole team's weight on it (need W): Ruben first,
 *    the friends on each other's heads (a tower of five at 5 players, its top mounted from the
 *    floor). It crosses the fryer (oil "~" one below the tray: falling off, or hanging, kills)
 *    under the hood (spikes about two cells over the top of the stack: jumping off the moving stack
 *    kills), waits at the far notch while they get off (top first; at 4-5 players the hood goes on
 *    over it, so the ones above the rim walk off), and Ruben, with the key, opens the door.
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
    "##############################.............JJJJJJJJYY.......##",
    "##############################.............HHHHHHHH.........##",
    "##############################.............jjjjjjjj.........##",
    "##############################........................D.....##",
    "##############################K.......................D.....##",
    "##############################l##########...........##########",
    "#.......................######.##########p..........##########",
    "#.......................######.##########~~~~~~~~~~~##########",
    "#.......................z......###############################",
    "#..............................###############################",
    "#.S............................###############################",
    "########g..aa.bb.cc.g#########.###############################",
    "###########.........##########.###############################",
    "###########.........##########.###############################",
    "#############.......##########h###############################",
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
    // 2. The dumbwaiter's lift, at the bottom of its well: up the shaft to the upper floor with Ruben
    // by himself on it (weight 2, nobody else on it, on him or over it), back down once he is off.
    h: { kind: "mover", need: 2, alone: true, dy: -9, speed: 5 },
    l: { kind: "mover", link: "grille" }, // still (nothing sets "grille"): a one-way floor over the shaft
    // 3. The meal tray: goes with the whole team on it, waits while they get off, back once empty.
    p: { kind: "mover", need: "W", dx: 10, waits: true },
    // Traps (2026-12-01). La hotte: spikes under the hood over the ride (x 43-50), about two cells
    // over the top of the stack (rows 3-4 solid and spikes in row 5 at 2-3 players, spikes under the
    // ceiling in row 3 at 4-5): riding still is safe, a jump off the top of the moving stack is not.
    x: { kind: "spikes", dir: "down" },
    y: { kind: "spikes", dir: "down" },
    // La plonge's lintel (x 24, row 11, under the corridor's ceiling at its mouth): spikes that only a
    // jump reaches (a body standing there has its head 1.65 under them): walk into the plonge.
    z: { kind: "spikes", dir: "down" },
  },
  cells: {
    J: { "2-3": "#", "4-5": "y" },
    H: { "2-3": "#", "4-5": "." },
    j: { "2-3": "x", "4-5": "." },
    // At 4-5 players the hood goes on over the far notch (x 51-52), where the stack gets off: walking
    // off the top passes under it, jumping off does not. At 2-3 it stops at x 50: the friend on Ruben's
    // head hops up onto the rim (0.1 higher) and Ruben steps up from the notch, both with a jump.
    Y: { "2-3": ".", "4-5": "y" },
  },
  signs: [
    { x: 14.5, y: 11, text: "Les lampes chauffantes" },
    { x: 26.4, y: 12.45, text: "La plonge" },
    { x: 34.5, y: 6.4, text: "Monte-plats : un seul à la fois" },
    { x: 36, y: 4.3, text: "Tout le monde dessus, il part !" },
    { x: 38.5, y: 5.4, text: "Ruben en bas !" },
    { x: 46.5, y: 6.4, text: "La hotte : pas de saut !" },
    { x: 46.5, y: 9.45, text: "La friteuse" },
  ],
};
