/**
 * Level 10c, "Soutenance 3/3 · La démo" (the end of the campaign's three-part finale): « Et
 * maintenant… la démo. » Ruben's revenge: the switches and the terminals of the semester, then the
 * jury's terminal, where Ruben prompts and, for the first time, it works. Winning it shows the
 * campaign's end card (« Semestre validé ! », client). Notes: docs/coop-levels/coop10c.md.
 *
 * One switch state for the whole level (A at the start). Ruben spawns at the back of the line
 * (`rubenSpawnsLeft`, as in Les Partiels): the staircase's switch must be at the back of S1, away
 * from the way out, and the jury's terminal is the first thing in the jury room. Rows are y (top
 * 0); "floor top 16" means feet at y 16.
 *
 * 1. Le sas (x 1-15, the 2-high corridor, floor top 16): the team spawns in the airlock, the A
 *    wall a blocks the way. Someone under the switch w (x 10) jumps into it: A to B, a goes. The
 *    hit also flips the staircase ahead, in plain view: S1 appears, S2 and the bridge go. No B wall
 *    shuts behind (La BU's z): a hit with someone still at the back would shut it between two of
 *    them, the rope taut through it (skeptic: an endless bob at 5 players). Nothing can hurt.
 * 2. L'escalier (x 27-45, floor top 16; Les Partiels' staircase): everyone up onto S1 (B, top 14,
 *    x 33-38) from its left end, the ones up shuffling right; Ruben, last, stands at its left end
 *    under the switch s. « 3, 2, 1, saute ! »: they all jump, Ruben's head hits s (B to A), S1 goes
 *    and S2 (A, top 12) appears under the friends, S2h (A, top 13) under Ruben, whose jump the
 *    switch cut short. S2 and S2h are one shelf per landing column (spareHeads): a late jumper only
 *    drops himself to the floor. Then over the bridge (A, top 12) into the tunnel, away from the
 *    switch. The pit under the bridge (x 39-46) is floored, 3 under the staircase's floor (floor
 *    top 19): 7 under the tunnel (from x 47), so even a 5-tower its base walks to the pit's far wall
 *    tops 0.4 short (12.4), and nothing there kills. Trap (2026-12-01): spikes hang from the roof
 *    over the bridge's first half (v, x 40-43): walking under them is safe, a full jump there is
 *    not (a friend leaping forward off S1's end on « saute ! », a hop on the bridge).
 * 3. La démo (x 47-77, floor top 12). Traps (2026-12-01): a floor spike in the tunnel (x 50) under a
 *    notch in its roof (x 48-52, 4 high there: room for the hop), and one on the jury room's doorstep
 *    (x 63, under the notch over x 60-62): both must be jumped. Then the jury's trap question, the
 *    grille g (x 58) and its terminal q « Garde la grille fermée » (x 53-54), where the back of the
 *    line stands from 3 players (at 2, Ruben steps back 2 cells): a friend's prompt changes nothing;
 *    Ruben's, inverted as always, opens it for good (`keepOn`: a friend's prompt there is then
 *    refused, so the grille never shuts again between two friends tied by the rope). Then the jury
 *    room: the jury's terminal j « Lance la démo » first (x 64-65), where Ruben stops; the friends
 *    walk on onto the projector plate p (x 69-72, need W-2: every friend, so it holds nobody back),
 *    which powers j. The plate
 *    is 3 cells from j: Ruben cannot touch both, nor dash from it to j within its 0.15 s hold. j
 *    takes only Ruben's prompt and, for once, does what it says (`rubenOnly`): the exit grille e
 *    opens, « Bravo Ruben, ça, c'est un bon prompt. ». The key is behind e on the jury's desk (75, 7),
 *    out of a jump's reach (0.35): a 2-tower under it (F0 on Ruben at 2 players), the door after.
 */
import type { CoopLevelDef } from "../levelFormat";

/** Claude's answer to Ruben's trap question (the effect inverted, as all semester). */
const TRAP = "J'ai ouvert la grille en grand. C'était bien la question ?";

export const coop10c: CoopLevelDef = {
  id: "coop10c",
  name: "Soutenance 3/3 · La démo",
  quote: "Et maintenant… la démo.",
  rubenSpawnsLeft: true,
  rows: [
    "################################################################################", // 0
    "################################################################################", // 1
    "################################################################################", // 2
    "################################################################################", // 3
    "################################################################################", // 4
    "################################################################################", // 5
    "################################################################################", // 6
    "###############################################################...........eK..##", // 7
    "################################################.....#######..............e...##", // 8
    "################################################.....#######..............e...##", // 9
    "###########################......s......vvvv..............g...............e..D##", // 10
    "###########################.......................^..qq...g....^jj........e..D##", // 11
    "###########################........4567bbbbbbbb######################pppp#######", // 12
    "###########################......23............#################################", // 13
    "#.........w....a.................111111........#################################", // 14
    "#.S............a...............................#################################", // 15
    "#######################################........#################################", // 16
    "#######################################........#################################", // 17
    "#######################################........#################################", // 18
    "################################################################################", // 19
  ],
  legend: {
    // 1. Le sas: the A wall ahead, the switch over the airlock's back. No B wall behind (La BU's
    // z): the team spawns in the airlock, so a hit never shuts a wall between two of them.
    w: { kind: "switch" },
    a: { kind: "shelf", group: "A" },
    // 2. L'escalier: S1 (B) once the airlock is through; the switch s over its left end (Ruben's
    // spot, the back of the line: the way out is on the right, so nobody walks under s after the
    // hit); S2h (2, 3) one lower under s and S2 (4-7) one shelf per landing column, then the bridge
    // b over the dip. They never appear on a head: a jump a moment late still lands.
    s: { kind: "switch" },
    "1": { kind: "shelf", group: "B" },
    "2": { kind: "shelf", group: "A", spareHeads: true },
    "3": { kind: "shelf", group: "A", spareHeads: true },
    "4": { kind: "shelf", group: "A", spareHeads: true },
    "5": { kind: "shelf", group: "A", spareHeads: true },
    "6": { kind: "shelf", group: "A", spareHeads: true },
    "7": { kind: "shelf", group: "A", spareHeads: true },
    b: { kind: "shelf", group: "A", spareHeads: true },
    // Traps (2026-12-01): spikes on the roof over the bridge's first half (x 40-43). Walking under
    // them is safe (head 11.1, the strip ends at 10.45); a full jump there kills: a friend leaping
    // forward off S1 on the countdown, or a hop on the bridge. A jump straight up from anywhere on
    // S1 stays 0.3 clear of x 40.
    v: { kind: "spikes", dir: "down" },
    // 3. La démo. The trap question: « Garde la grille fermée » keeps it shut for a friend; Ruben's
    // prompt does the opposite and opens it, for good (`keepOn`: a friend's prompt there is then
    // refused). A grille shut again between two friends tied by the rope could pin the far one
    // against Ruben with their link at 5.7 (skeptic, 5 players).
    q: { kind: "terminal", prompt: "Garde la grille fermée", link: "question", set: "off", reply: TRAP, keepOn: true },
    g: { kind: "gate", link: "question" },
    // The jury's terminal: only Ruben's prompt, not inverted, powered by the projector plate three
    // cells further (every friend on it: W-2).
    j: {
      kind: "terminal",
      prompt: "Lance la démo",
      link: "demo",
      set: "on",
      power: "projo",
      rubenOnly: true,
      reply: "Bravo Ruben, ça, c'est un bon prompt.",
    },
    p: { kind: "plate", need: "W-2", link: "projo" },
    e: { kind: "gate", link: "demo" },
  },
  signs: [
    { x: 6, y: 12.6, text: "Soutenance : la démo de Ruben" },
    // 1. Le sas.
    { x: 11.5, y: 13.45, text: "Saute sous le bloc : A ↔ B" },
    // 2. L'escalier.
    { x: 38, y: 10.6, text: "Tous sur l'étagère," },
    { x: 38, y: 11.45, text: "Ruben sous le bloc" },
    { x: 42, y: 14.6, text: "« 3, 2, 1, saute ! »" },
    // Traps: under the countdown's sign, in the pit under the bridge (the roof spikes are above it).
    { x: 42.5, y: 15.45, text: "sur place : le plafond pique !" },
    // 3. La démo.
    // Traps: on the wall over the tunnel's notch (the spike under it), and over the jury room's spike.
    { x: 50, y: 6.6, text: "Remarque qui pique…" },
    { x: 50, y: 7.45, text: "saute dans l'encoche !" },
    { x: 56, y: 9.45, text: "Question piège du jury" },
    { x: 63.5, y: 7.45, text: "Objection ! Ça pique." },
    { x: 68.5, y: 7.6, text: "Projo : tous les potes sur la plaque" },
    { x: 68.5, y: 8.45, text: "Ruben, c'est ta démo !" },
    { x: 75.5, y: 9.45, text: "Clé sur le bureau :" },
    { x: 75.5, y: 10.3, text: "courte échelle !" },
  ],
};
