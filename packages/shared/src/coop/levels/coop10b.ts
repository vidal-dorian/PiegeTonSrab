/**
 * Level 10b, "Soutenance 2/3 · Les questions du jury": the weights meet logic. Each beat is one of
 * the jury's seven questions (the signs « Question n : … » are flavour, not instructions). Nothing
 * here is new: crates and push strength, two balances, the timer plate, the catapult with its guided
 * bar, exact plates (exactly 2, W-1, W-2), AND / OR / NOT links, retractable spikes and a saw. The
 * thinking is in how they combine. Notes: docs/coop-levels/coop10b.md. Rows are y (top 0); "floor
 * top 14" means feet at 14. The lower floor is at 14, the jury's desk (the upper floor) at 10.
 *
 * 1. « Il pèse combien, votre brouillon ? » (x 1-19, safe): the door G opens on `a&!b`, held (not
 *    latched). The draft p (need 2, weight 2) starts ON plate b, with plate a (exactly 2) BEHIND it,
 *    by the spawn. Walking right pushes the draft off b to its stop (x 14): b empties but a is
 *    empty too, and the door stays shut. The team must get past the draft and push it back LEFT onto
 *    a (Ruben pushes like two), then everyone off a: exactly 2 (the draft), b empty, the door opens
 *    while the draft stays there. The friends must hop back over Ruben to get behind him first.
 * 2. « Il tient la route ? » (x 21-29, deadly): the bridge n (2 wide, under a 2-high ceiling,
 *    with the deadly void right under it) is a balance with its pan k BEFORE it. n sinks as soon as
 *    it counts more than k (both count at most 2). Ruben on k (2): a friend crosses and gets behind
 *    the counterweight crate A (weight 2), which starts on the FAR side; he pushes it back over the
 *    bridge onto k (a crate stop keeps it there). With the crate on k anyone crosses, Ruben too.
 *    Walking over in single file, or pulling Ruben over on the rope, is death in the void.
 * 3. « Qui passe en premier ? » (x 33-46, deadly): the same bridge turned around: the bridge r, a
 *    floor cell (x 37), then its pan l on the FAR side with the jury (a fixed weight of 1) on it.
 *    Ruben first sinks r (2 against 1). A friend first (Ruben's neighbour hops over him), who must
 *    STAY on the jury's pan: then Ruben crosses (2 against 2) onto the floor cell, the neighbour
 *    hops back behind him, Ruben steps onto l, and from then on anyone crosses.
 * 4. « Vous avez le temps ? » (x 47-89, deadly): the timer plate X (everyone: need W, 10 s, 11.5 s
 *    from 4 players) holds the bridge u over a deadly pit. The project P (need 2) must cross it: it
 *    is needed at the catapult. Pushed from its home after the press it never makes it in time;
 *    pushed first to the bridge's mouth (the aha), then everyone on the timer, then the rush. Its
 *    twin Y on the far side is the way back if the team crossed without the project.
 * 5. « Ça vole haut, votre projet ? » (x 90-98): the jury's question c (weight 10, a guided bar)
 *    rests on gate q, `salle&bouche`: plate H (x 90-94) holds exactly W-1 and plate M (the 1-high
 *    mouth) exactly 1. Ruben must be on pad A to fly, so the project stands in for him on H (back
 *    to question 1), the friends with it, his neighbour in the mouth (his rope caps the flight onto
 *    the desk). The question falls on pad B and throws Ruben onto the desk by the key; a miss is a
 *    retry (the question is back 1.5 s after the plates let go). Ruben hauls the others up.
 * 6. « Et sans Ruben ? » (the desk, x 73-86, deadly): retractable spikes v (x 78-79) on
 *    `equipe|reponse`: plate e (x 82-86, exactly W-2: all the friends, not Ruben) on the near side,
 *    plate g (x 73-77, need 2: Ruben) on the far side. The friends hold e while Ruben crosses, Ruben
 *    holds g while they cross.
 * 7. « Une dernière chose ? » (the desk, x 58-71, deadly): the jury's saw z (2x2, x 64-65) fills the
 *    2-high corridor before the door; it rises into its notch at 0.5 cells/s while plate x (x 67-71)
 *    holds exactly W-1 (everyone but one). A moment of W-1 on the way over the plate lifts it a little;
 *    held, it is up in 4 s, and it takes 2.4 s to come back down low enough to cut: through the door.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop10b: CoopLevelDef = {
  id: "coop10b",
  name: "Soutenance 2/3 · Les questions du jury",
  quote: "Euh… c'est une bonne question.",
  rows: [
    "####################################################################################################", // 0
    "####################################################################################################", // 1
    "######################################################################################...........###", // 2
    "######################################################################################...........###", // 3
    "######################################################################################...........###", // 4
    "######################################################################################...........###", // 5
    "################################################################..####################...........###", // 6
    "################################################################..####################...........###", // 7
    "##########################################################D.....zz...............................###", // 8
    "########################...###############################D.....zz............vv..............K..#c#", // 9
    "########################...########################################xxxxx#ggggg####eeeee#########.#q#", // 10
    "#...................G###...##########.........................#########################........#.#.#", // 11
    "#...................G..........................................................................#.#.#", // 12
    "#.S...|....p...|....G...|...A|............j....|.........P.................................|.....#.#", // 13
    "#######aa##b############kknn#######rr#lllll######XXXXXX######################uuuuuuuYYYYYYHHHHHMwww#", // 14
    "##########################~~#######~~########################################.......################", // 15
    "#############################################################################~~~~~~~################", // 16
    "####################################################################################################", // 17
    "####################################################################################################", // 18
    "####################################################################################################", // 19
    "####################################################################################################", // 20
  ],
  legend: {
    // 1. The draft on plate b; plate a (behind it, by the spawn) takes exactly 2; the door wants a and not b.
    p: { kind: "crate", need: 2, weight: 2, label: "Brouillon" },
    b: { kind: "plate", need: 1, link: "brouillon" },
    a: { kind: "plate", need: 2, exact: true, link: "pesee" },
    G: { kind: "gate", link: "pesee&!brouillon" },
    // 2. The bridge n over a deadly pit is a balance with pan k (never sinks: stop 0). n sinks as soon
    //    as it counts more than k; both count at most 2 (cap), so with 2 on k anything crosses and
    //    with k empty nothing does. The counterweight crate starts on the far side.
    k: { kind: "pan", balance: "annexes", step: 4, travel: 1.5, stop: 0, cap: 2 },
    n: { kind: "pan", balance: "annexes", speed: 20, hover: true, cap: 2 },
    A: { kind: "crate", need: 1, weight: 2, label: "Annexes" },
    // 3. The jury's balance: the bridge r, its pan l on the far side with the jury (weight 1) on it.
    r: { kind: "pan", balance: "jury", step: 4, travel: 1.5, speed: 20, hover: true },
    l: { kind: "pan", balance: "jury", stop: 0 },
    j: { kind: "crate", need: 9, weight: 1, label: "Jury" },
    // 4. The timer plate (the whole team) and its twin on the far side; the bridge; the project.
    t: { kind: "plate", need: "W", timer: 10, link: "minuterie" },
    i: { kind: "plate", need: "W", timer: 11.5, link: "minuterie" },
    s: { kind: "plate", need: "W", timer: 10, link: "minuterie" },
    o: { kind: "plate", need: "W", timer: 11.5, link: "minuterie" },
    u: { kind: "gate", link: "minuterie", inverted: true },
    P: { kind: "crate", need: 2, weight: 2, label: "Projet" },
    // 5. The catapult: plates H (exactly W-1) and M (the mouth, exactly 1) open the gate under the
    //    question; the seesaw, its plank 0.45 under its row (pad A level 14.45, Ruben on it 14.65).
    H: { kind: "plate", need: "W-1", exact: true, link: "salle" },
    M: { kind: "plate", need: 1, exact: true, link: "bouche" },
    q: { kind: "gate", link: "salle&bouche" },
    c: { kind: "crate", need: 6, weight: 10, rack: { link: "salle&bouche", after: 1.5, say: "Le jury repose sa question : on réessaie !" } },
    w: { kind: "seesaw", travel: 0.2, sink: 0.45 },
    // 6. The spikes on the desk, put away while the friends hold e or Ruben holds g.
    e: { kind: "plate", need: "W-2", exact: true, link: "equipe" },
    g: { kind: "plate", need: 2, link: "reponse" },
    v: { kind: "spikes", dir: "up", link: "equipe|reponse" },
    // 7. The saw goes up into its notch while plate x holds exactly W-1, slowly (0.5 cells/s): a
    //    moment of W-1 on the way over the plate lifts it a little; it must be held (4 s up, and it
    //    takes 2.4 s to come back down low enough to cut).
    x: { kind: "plate", need: "W-1", exact: true, link: "derniere" },
    z: { kind: "saw", dy: -2, link: "derniere", speed: 0.5 },
  },
  cells: {
    X: { "2-3": "t", "4-5": "i" },
    Y: { "2-3": "s", "4-5": "o" },
  },
  signs: [
    // 1. Over the start room, and under its floor.
    { x: 10, y: 8.5, text: "Question 1 :" },
    { x: 10, y: 9.4, text: "il pèse combien, votre brouillon ?" },
    { x: 11, y: 15.8, text: "Pile le bon poids ?" },
    // 2. Over the corridor (clear of the shaft over pan k), and under the bridge's pit.
    { x: 32.5, y: 8.5, text: "Question 2 :" },
    { x: 32.5, y: 9.4, text: "il tient la route ?" },
    { x: 27, y: 17.6, text: "Et si le pont était une balance ?" },
    // 3. Over the jury's pan, and under the second pit.
    { x: 41, y: 8.5, text: "Question 3 :" },
    { x: 41, y: 9.4, text: "qui passe en premier ?" },
    { x: 39, y: 17.6, text: "Combien pèse le jury ?" },
    // 4. Under the timer plate's corridor.
    { x: 54, y: 16.6, text: "Question 4 : vous avez le temps ?" },
    { x: 66, y: 17.6, text: "Il roule vite, votre projet ?" },
    // 5. Under the jury's room.
    { x: 90, y: 16.4, text: "Question 5 :" },
    { x: 90, y: 17.3, text: "ça vole haut, votre projet ?" },
    { x: 90, y: 18.5, text: "Combien pèse le projet ?" },
    { x: 90, y: 19.5, text: "Raté ? Le jury repose la question." },
    // 6 and 7. On the desk's wall.
    { x: 80.5, y: 6.4, text: "Question 6 : et sans Ruben ?" },
    { x: 80.5, y: 7.3, text: "Qui répond pour qui ?" },
    { x: 71, y: 6.4, text: "Question 7 :" },
    { x: 71, y: 7.3, text: "une dernière chose ?" },
    { x: 60, y: 5.6, text: "Le jury compte… combien ?" },
  ],
};
