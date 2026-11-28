/**
 * Level 10a, "Soutenance 1/3 · La montée": the first part of the finale, the rope in the
 * spotlight. « Bonjour, je vais vous présenter… euh. » Notes: docs/coop-levels/coop10a.md.
 *
 * The stairwell up to the jury's room, with only patterns the team already knows, one after the
 * other. The team walks left all the way (F0 in front, Ruben last, the way they spawn), and up.
 * Each climb is a train: the one in front climbs onto the head of the one behind him (Ruben at 2
 * players), jumps up and walks on, hauling the next, who hauls the next: the team comes up one
 * body at a time and stays in rope order. Rows are y (top 0); "top 22" means feet at y 22.
 *
 * 1. Le hall (x 47-69, no death): the muret of 3 (its face at x 58, top 22, 11 flat cells on it).
 * 2. La cage d'escalier (x 33-57, no death): the stairwell's gap (x 45-46, a floor 3 under the
 *    rim) at the foot of a flight 3 higher (top 19, x 33-44). The same tower, carried to the rim:
 *    its top jumps across, the others drop into the gap one after the other and are hauled up the
 *    6-high face (12 flat cells). The flight's lip g is a non-slip floor's end: an idle team with
 *    someone hanging in the gap never slides back into it.
 * 3. La passerelle en travaux (x 19-32, no death): a corridor 2 high, 1 high under the beam over
 *    the middle of the fragile footbridge f (x 29-31), crosses a dip 3 wide and 3 deep (floor 22).
 *    Nobody jumps over it (the beam stops any jump), and it holds one friend: they walk over one at
 *    a time, in rope order (only neighbours can span it); Ruben, last, breaks it, drops into the dip
 *    and is hauled up its far face by his neighbour (10 flat cells before the lift). Two friends on
 *    it at once break it too: from the dip, a 2-tower gets out (there is headroom on either side of
 *    the beam).
 * 4. Le monte-charge (x 14-18): the freight lift P leaves with the whole team's weight on it (need
 *    W, 5 wide) and goes up 10 cells; it waits while anyone is still on it or just above it, and goes
 *    back down once empty.
 * 5. La salle du jury (x 1-13, top 6, 3 above the lift at the top): the last train, from the lift,
 *    F0 against the room's wall; he takes the key on the way in, Ruben comes up last. The door is at
 *    the far end.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop10a: CoopLevelDef = {
  id: "coop10a",
  name: "Soutenance 1/3 · La montée",
  quote: "Bonjour, je vais vous présenter… euh.",
  rows: [
    "#######################################################################",
    "#################################.....................................#",
    "#..................##############.....................................#",
    "#..................##############.....................................#",
    "#D.................##############.....................................#",
    "#D.......K.........##############.....................................#",
    "##############.....##############.....................................#",
    "##############.....##############.....................................#",
    "##############.....##############.....................................#",
    "##############.....##############.....................................#",
    "##############.....##############.....................................#",
    "##############.....##############.....................................#",
    "##############.....##############.....................................#",
    "##############.....##############.....................................#",
    "##############.....##############.....................................#",
    "##############.....##############.....................................#",
    "##############.....##############.....................................#",
    "##############................#.......................................#",
    "##############........................................................#",
    "##############PPPPP##########fff############g.........................#",
    "#############################...#############.........................#",
    "#############################...#############.........................#",
    "#############################################..###########............#",
    "#############################################..###########............#",
    "#############################################..###########......S.....#",
    "#######################################################################",
    "#######################################################################",
  ],
  legend: {
    // 2. The flight's lip over the gap: an idle anchor never slides off it.
    g: { kind: "grip" },
    // 3. The footbridge under repair: it holds one friend, not Ruben, not two friends.
    f: { kind: "fragile" },
    // 4. The freight lift: up the shaft with the whole team on it; it waits while it still carries
    // someone (or someone is just above it), and goes back down once empty.
    P: { kind: "mover", need: "W", dy: -10, speed: 3, waits: true },
  },
  signs: [
    { x: 63.5, y: 20.5, text: "Salle du jury : dernier étage" },
    { x: 62, y: 22.3, text: "Courte échelle !" },
    { x: 52, y: 19.6, text: "Tire !" },
    { x: 39, y: 16.4, text: "Saute, je te remonte !" },
    { x: 37, y: 14.5, text: "Passerelle en travaux :" },
    { x: 37, y: 15.3, text: "un à la fois, Ruben en dernier" },
    { x: 16, y: 14.6, text: "Monte-charge :" },
    { x: 16, y: 15.4, text: "tout le monde dedans !" },
    { x: 16, y: 4.6, text: "On te hisse, Ruben !" },
    { x: 6.5, y: 3, text: "Salle du jury", print: true },
  ],
};
