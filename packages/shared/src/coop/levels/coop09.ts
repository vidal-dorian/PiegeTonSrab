/**
 * Level 9, "Les Partiels" (the exams): « On sait tout faire : maintenant, vite. »
 * Notes: docs/coop-levels/coop09.md.
 *
 * Seven « épreuves », chased by the DEADLINE wall from the left: it waits 4 s, then walks at
 * 0.9 / 0.84 / 0.72 / 0.66 cells/s (2 / 3 / 4 / 5 players), so that a team playing the solution twice
 * as slow as the bots makes it (and 2.5 times as slow does not). Ruben spawns at the back of the line
 * (`rubenSpawnsLeft`). Rows are y (top 0); "floor top 25" means feet at y 25. Every saw and clock
 * spike runs on the level clock (back to 0 at each restart).
 *
 * 1. Ponctualité (x 1-23, floor top 25, no death). The minuterie p (x 7-12) needs the whole team (W)
 *    and holds the bridge b (x 13-19, an inverted gate) 3.5 s after the first one leaves it: everyone
 *    gets on, then « Go ! » together. The ditch under the bridge is floored (3 deep). Over the room, a
 *    red-pen saw runs behind glass: the moving saw shown safely.
 * 2. Le correcteur (x 20-41). The PC tower c (need 2) under two clock saws (g x 27, h x 33, period 6,
 *    in counter-phase: each down 2 s of 6): the line pushes it under each saw as it rises. Plates m
 *    (x 35-36, before the gate e) and r (x 40-41, after it) both hold e: the PC opens the gate on m,
 *    and holds it from r, where it is also the step up the 4-high ledge into the QCM room. At 2
 *    players Ruben pushes behind F0. The first deadly moment (the saws).
 * 3. Le QCM (x 42-53, floor top 21). Four one-cell tables (top 19) are toggle plates: B (x 45), A
 *    (x 47, need 2: Ruben, or a friend on a friend's head), D (x 49), C (x 51); the gate x opens on
 *    A & !B & C & !D (the sign gives the answers). Spikes guard A while B is off, D while A is off, C
 *    while D is off: B, A, D, C, then D and B again, and nobody on A when B goes off. The team waits
 *    and walks under the tables. A table landed on twice flips back.
 * 4. Le labo (x 54-72, floor top 21). In the pit (x 56-57, floor 24) the terminal « Fermer la
 *    session »: a friend's prompt does what it says (nothing), Ruben's does the opposite and opens
 *    the session's bridge n over the void (x 62-68) for 6 s; the spring (x 57) throws him back out.
 *    A clock saw (y, x 65, period 5) crosses the bridge: Ruben types when it suits the saw.
 * 5. L'escalier A/B (x 69-84). Everyone on S1 (A, top 19), Ruben under the switch q; « 3, 2, 1 » :
 *    his head swaps A to B, S2 (top 17) appears under the others (S2h one lower under him), and S2
 *    leads over the pit (floor 23) into the tunnel (floor 17). S1's end is 5 cells from the tunnel.
 * 6. Le pont fragile (x 85-91, the 2-high tunnel, floor top 17). The fragile bridge f (x 85-87) holds one friend
 *    at a time; Ruben breaks it into the pit (floor 20) whose clock spikes k come out 1.5 s every 6:
 *    he steps on as they go in and the friends haul him up at once.
 * 7. La remise des copies (the shaft x 92-98 over the tunnel's end). The spring s1 (x 97, top 16)
 *    throws one body at a time onto L1 (x 92-95, top 13) through the sweep of a clock saw (z, period
 *    3, at its right end at t = 0 mod 3); from L1 the springs s2 (x 92-93, top 12) throw them onto L2
 *    (x 95-98, top 10) and the door. Each one waits on L1 for the next (the rope), and on L2 for the
 *    next before going in.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop09: CoopLevelDef = {
  id: "coop09",
  name: "Les Partiels",
  quote: "J'ai révisé… la muscu.",
  rubenSpawnsLeft: true,
  rows: [
    "####################################################################################################", // 0
    "####################################################################################################", // 1
    "####################################################################################################", // 2
    "####################################################################################################", // 3
    "####################################################################################################", // 4
    "####################################################################################################", // 5
    "####################################################################################################", // 6
    "####################################################################################################", // 7
    "############################################################################################......D#", // 8
    "############################################################################################......D#", // 9
    "############################################################################################...#####", // 10
    "############################################################################################.......#", // 11
    "############################################################################################TT.....#", // 12
    "################################################################################################..z#", // 13
    "############################################################################################.......#", // 14
    "##########################################...........x###############.....q........................#", // 15
    "##########################################...........x###############............................T.#", // 16
    "##%%%%%%%%%%%%%#######################...............x...........y..........245677777fff############", // 17
    "##%w..........%#######################.........v.i.j.x....................38............############", // 18
    "##%%%%%%%%%%%%%#######################.......t.u.d.o.x....................111111.....kkk############", // 19
    "#.......................##############...............x...............................###############", // 20
    "#..........................g.....h...e....##############..####nnnnnnn###########.....###############", // 21
    "#....................................e....##############s.####.......###########.....###############", // 22
    "#.......................c............e....##############sT####~~~~~~~###############################", // 23
    "#.S.....................c............e....##########################################################", // 24
    "#######ppppppbbbbbbb###############mm###rr##########################################################", // 25
    "#############.......################################################################################", // 26
    "#############.......################################################################################", // 27
    "####################################################################################################", // 28
    "####################################################################################################", // 29
    "####################################################################################################", // 30
  ],
  legend: {
    // 1. Ponctualité.
    p: { kind: "plate", need: "W", timer: 3.5, link: "chrono" },
    b: { kind: "gate", link: "chrono", inverted: true },
    w: { kind: "saw", dx: 10, period: 4 },
    // 2. Le correcteur.
    c: { kind: "crate", need: 2 },
    g: { kind: "saw", dy: 3, period: 6 },
    h: { kind: "saw", dy: 3, period: 6, phase: 0.5 },
    m: { kind: "plate", need: 2, link: "pc" },
    e: { kind: "gate", link: "pc" },
    r: { kind: "plate", need: 2, link: "pc" },
    // 3. Le QCM.
    t: { kind: "plate", need: 1, toggle: true, link: "qb" },
    u: { kind: "plate", need: 2, toggle: true, link: "qa" },
    o: { kind: "plate", need: 1, toggle: true, link: "qc" },
    d: { kind: "plate", need: 1, toggle: true, link: "qd" },
    i: { kind: "spikes", dir: "up", link: "qa" },
    v: { kind: "spikes", dir: "up", link: "qb" },
    j: { kind: "spikes", dir: "up", link: "qd" },
    x: { kind: "gate", link: "qa&!qb&qc&!qd" },
    // 4. Le labo.
    s: { kind: "terminal", prompt: "Fermer la session", link: "session", set: "off", timer: 6, reply: "Session ouverte ! Vous avez 6 secondes." },
    n: { kind: "gate", link: "session", inverted: true },
    y: { kind: "saw", dy: 3, period: 5 },
    // 5. L'escalier A/B.
    q: { kind: "switch" },
    "1": { kind: "shelf", group: "A" },
    "3": { kind: "shelf", group: "B", spareHeads: true },
    "8": { kind: "shelf", group: "B", spareHeads: true },
    "2": { kind: "shelf", group: "B", spareHeads: true },
    "4": { kind: "shelf", group: "B", spareHeads: true },
    "5": { kind: "shelf", group: "B", spareHeads: true },
    "6": { kind: "shelf", group: "B", spareHeads: true },
    "7": { kind: "shelf", group: "B", spareHeads: true },
    // 6. Le pont fragile.
    f: { kind: "fragile" },
    k: { kind: "spikes", dir: "up", period: 6, duty: 0.25 },
    // 7. La remise des copies.
    z: { kind: "saw", dx: -2, period: 3 },
  },
  signs: [
    { x: 17.5, y: 21.0, text: "Partiels : copie à rendre avant la DEADLINE" },
    { x: 7.5, y: 20.6, text: "Le correcteur au stylo rouge" },
    // 1. Ponctualité.
    { x: 9.5, y: 22.6, text: "Épreuve 1 · Ponctualité" },
    { x: 9.5, y: 23.4, text: "Tous ensemble ?" },
    // 2. Le correcteur.
    { x: 23.5, y: 21.6, text: "Épreuve 2 · Le correcteur" },
    { x: 36.5, y: 20.6, text: "Qui tient la porte ?" },
    // 3. Le QCM: the answers, and the tables' letters.
    { x: 47.5, y: 15.5, text: "Épreuve 3 · QCM" },
    { x: 47.5, y: 16.3, text: "Corrigé : A vrai · B faux · C vrai · D faux" },
    { x: 45.5, y: 17.4, text: "B" },
    { x: 47.5, y: 17.4, text: "A (2)" },
    { x: 49.5, y: 17.4, text: "D" },
    { x: 51.5, y: 17.4, text: "C" },
    // 4. Le labo.
    { x: 60, y: 17.5, text: "Épreuve 4 · Informatique" },
    { x: 60, y: 18.3, text: "(Ruben fait toujours l'inverse)" },
    // 5. L'escalier A/B.
    { x: 79, y: 15.6, text: "Épreuve 5 · Sport" },
    // 6. Le pont fragile.
    { x: 89.5, y: 15.4, text: "Pont fragile" },
    { x: 89.5, y: 16.2, text: "Ruben pèse lourd…" },
    // 7. La remise des copies.
    { x: 95.5, y: 14.5, text: "Remise des copies" },
  ],
  deadline: { x0: 0, delay: 4, speed: { "2": 0.9, "3": 0.84, "4": 0.72, "5": 0.66 } },
};
