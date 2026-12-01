/**
 * Level 10a, "Soutenance 1/3 · La montée": the first part of the finale, the rope in the
 * spotlight. « Bonjour, je vais vous présenter… euh. » Notes: docs/coop-levels/coop10a.md.
 *
 * The stairwell up to the jury's room, with only patterns the team already knows, one after the
 * other, then the one turned round. The team walks left (F0 in front, Ruben last, the way they
 * spawn) and up. Each climb is a train: the one in front climbs onto the head of the one behind him
 * (Ruben at 2 players), jumps up and walks on, hauling the next, who hauls the next: the team comes
 * up one body at a time and stays in rope order. Rows are y (top 0); "top 22" means feet at y 22.
 * Every column but the trou de mémoire's has a floor. One hazard before the last beat (Traps,
 * 2026-12-01): rebar under the corridor's ceiling over the footbridge's near cell (31, 17).
 *
 * 1. Le hall (x 58-69, floor top 25): the muret of 3 (its face at x 58, top 22, 11 flat cells on it).
 * 2. La cage d'escalier (x 33-57): the stairwell's gap (x 45-46, its floor 1 under the rim) at the
 *    foot of a flight 3 higher (top 19, x 33-44, 12 flat cells). The tower is carried to the rim
 *    and its top jumps across; the others drop into the gap one after the other and are hauled up
 *    its 4-high face. A deeper gap jammed the train at 4-5 players (a friend dropping onto the head
 *    of the one being hauled, with Ruben taut on the floor below). The flight's lip g is a non-slip
 *    floor's end: an idle team with someone hanging in the gap never slides back into it.
 * 3. La passerelle en travaux (x 12-32): a corridor 2 high, 1 high under the beam over the middle
 *    of the fragile footbridge f (x 29-31), over a dip 3 deep (floor 22). Nobody jumps over it (the
 *    beam stops any jump, and the rebar beside it, x, kills a jump from the near end) and it holds
 *    one friend: they walk over one at a time; Ruben, last,
 *    breaks it, drops into the dip and is hauled up its far face (10 flat cells before the hatch).
 * 4. Le monte-charge (x 12-18): the friends walk over the hatch h (x 16-17, in the corridor floor)
 *    to the dead end: it is `heavy`, only Ruben's own weight breaks it, so they never fall in. Ruben
 *    steps onto it and drops onto the freight lift P, 3 below; the friends drop onto his head one
 *    by one (Ruben is always the base). P leaves with the whole team's weight on it (need W) and
 *    goes up the shaft (x 16-17) 13 cells; at the top it waits while anyone is still on it or just
 *    above it, part way up it goes back down without a rider who stepped off.
 * 5. La salle du jury (floor x 6-15, top 6, 3 above the lift at the top): off the column into the
 *    room, top first, each one hauling the next; Ruben, at the bottom, is hauled up last (« On te
 *    hisse, Ruben ! »). The room's lip g over the shaft keeps an idle anchor from sliding into it
 *    while Ruben hangs there.
 * 6. Le trou de mémoire (x 3-4): the level's only deadly place, a catch pit down to the map's
 *    bottom (the kill line 23 under its rim), behind a curb 1 high (x 5, its top a grip), with the
 *    USB key in it at (4, 7), 1 under the room's floor. F0 jumps over the curb (« Rattrape-moi
 *    ! »): the rope catches him and he takes the key on the way down; everyone walks back, hauling
 *    him up over the curb, and he opens the door (x 8) on the way. The curb is what holds an anchor:
 *    neither his idle slide nor a falling chain drags him over it (on a flat rim's grip end the
 *    second one dragged him off), so only the whole team jumping in dies.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop10a: CoopLevelDef = {
  id: "coop10a",
  name: "Soutenance 1/3 · La montée",
  quote: "Bonjour, je vais vous présenter… euh.",
  rows: [
    "#######################################################################",
    "#######################################################################",
    "###...............#####################################################",
    "###...............#####################################################",
    "###.....D.........#####################################################",
    "###..g..D.........#####################################################",
    "###..##########g..#####################################################",
    "###.K###########..#####################################################",
    "###..###########..#####################################################",
    "###..###########..#####################################################",
    "###..###########..#####################################################",
    "###..###########..#####################################################",
    "###..###########..###############............##########################",
    "###..###########..###############............##########################",
    "###..###########..###############.....................................#",
    "###..###########..###############.....................................#",
    "###..###########..###############.....................................#",
    "###..#######..................#x......................................#",
    "###..#######..........................................................#",
    "###..###########hh###########fff############g.........................#",
    "###..###########..###########...#############.........................#",
    "###..###########..###########...#############.........................#",
    "###..###########PP###########################..###########............#",
    "###..#####################################################............#",
    "###..#####################################################......S.....#",
    "###..##################################################################",
    "###..##################################################################",
  ],
  legend: {
    // 2. and 5. Non-slip floor's ends over the gap and over the shaft, 6. the curb's top: an idle
    // anchor never slides off them.
    g: { kind: "grip" },
    // 3. The footbridge under repair: it holds one friend, not Ruben, not two friends.
    f: { kind: "fragile" },
    // 4. The freight lift's hatch: only Ruben's own weight breaks it (friends, however many, never do).
    h: { kind: "fragile", heavy: true },
    // 4. The freight lift: up the shaft with the whole team on it; at the top it waits while it
    // still carries someone (or someone is just above it), and goes back down once empty; part way
    // up it goes back down as soon as a rider is off it (props.ts, moveKinematic).
    P: { kind: "mover", need: "W", dy: -13, speed: 3, waits: true },
    // Traps (2026-12-01). 3. Rebar under the corridor's ceiling over the footbridge's near cell,
    // beside the beam: walking under it is safe (a head 0.75 under the points), a jump from the near
    // end onto or over the footbridge dies. Not on the far side: the jump out of the dip from a
    // friend's head (the recovery « two on the footbridge at once ») passes there.
    x: { kind: "spikes", dir: "down" },
  },
  signs: [
    { x: 63.5, y: 17.4, text: "Salle du jury : dernier étage" },
    { x: 61, y: 21.2, text: "Courte échelle !" },
    { x: 52, y: 19.4, text: "Tire !" },
    { x: 40, y: 14.6, text: "Saute, je te remonte !" },
    { x: 38.6, y: 16.2, text: "Passerelle en travaux : un à la fois" },
    { x: 31.5, y: 15.4, text: "Fers à béton : on ne saute pas" },
    { x: 24, y: 16.3, text: "Monte-charge : poids lourds uniquement" },
    { x: 12.6, y: 16.3, text: "Tout le monde dedans !" },
    { x: 14, y: 2.6, text: "On te hisse, Ruben !" },
    { x: 8.8, y: 3.3, text: "Salle du jury", print: true },
    { x: 4.3, y: 2.5, text: "Trou de mémoire", print: true },
    { x: 7.5, y: 7.4, text: "Rattrape-moi !" },
  ],
};
