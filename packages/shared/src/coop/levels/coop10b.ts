/**
 * Level 10b, "Soutenance 2/3 · Les questions du jury": the weights meet logic. Each beat is one of
 * the jury's questions (the signs « Question n : … » are flavour, not instructions). Nothing here is
 * new: crates and push strength, two balances, the timer plate, the catapult with its guided bar,
 * exact plates (exactly 2, W-1, W-2), AND / OR / NOT links, retractable spikes. The thinking is in
 * how they combine. Notes: docs/coop-levels/coop10b.md. Rows are y (top 0); "floor top 14" means
 * feet at 14. The lower floor is at 14, the jury's desk (the upper floor) at 10.
 *
 * 1. « Il pèse combien, votre brouillon ? » (x 1-20, safe): the door G opens on `a&!b`. The draft p
 *    (need 2, weight 2) starts ON plate b, so Ruben alone on plate a (exactly 2) is not enough, and
 *    the team crowding a weighs too much. Push the draft off b onto a (Ruben pushes like two), every
 *    body off a: a latches, b is empty, the door opens. The draft goes on through the door.
 * 2a. « Et votre brouillon, il tient la route ? » (x 21-34, deadly): the bridge n (2 wide, over
 *    spikes, under a 2-high ceiling: nobody jumps it) holds what its pan k carries: push the draft
 *    onto k (a crate stop keeps it there) and the bridge carries 2 at a time: Ruben alone, or friends
 *    one or two at a time (more with someone standing on the draft). Three friends on it, or Ruben
 *    and a friend, and it sinks into the spikes.
 * 2b. « Qui passe en premier ? » (x 35-46, deadly): the same bridge turned around: its pan l is on
 *    the FAR side, with the jury (a fixed weight of 1) on it. Ruben first sinks it (2 against 1). A
 *    friend first (Ruben's neighbour hops over him), who must STAY on the jury's pan: then Ruben
 *    (2 against 2), and once Ruben is on it too, anyone. The neighbour hops back behind Ruben.
 * 3. « Vous avez le temps ? » (x 47-89, deadly): the timer plate X (everyone: need W, 10 s, 10.5 s
 *    from 4 players) holds the bridge u over a deadly pit. The project P (need 2) must cross it: it
 *    is needed at the catapult. Pushed from its home after the press it never makes it (13.2 s);
 *    pushed first to the bridge's mouth (the aha), then everyone on the timer, then the rush: 7.2-7.9
 *    s. Its twin Y on the far side is the way back if the team crossed without the project.
 * 4. « Ça vole haut, votre projet ? » (x 90-98): the jury's question c (weight 10, a guided bar)
 *    rests on gate q, `salle&bouche`: plate H (x 90-94) holds exactly W-1 and plate M (the 1-high
 *    mouth) exactly 1. Ruben must be on pad A to fly, so the project stands in for him on H (back
 *    to question 1), the friends with it, his neighbour in the mouth (his rope caps the flight onto
 *    the desk). The question falls on pad B and throws Ruben onto the desk by the key; a miss is a
 *    retry (the question is back 1.5 s after the plates let go). Ruben hauls the others up.
 * 5. « Et l'équipe, elle répond sans Ruben ? » (the desk, x 71-83, deadly): retractable spikes v on
 *    `equipe|reponse`: plate e (exactly W-2: all the friends, not Ruben) on the near side, plate g
 *    (need 2: Ruben) on the far side. The friends hold e while Ruben crosses, Ruben holds g while they
 *    cross. Then the door.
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
    "######################################################################################...........###", // 6
    "######################################################################################...........###", // 7
    "##########################################################D......................................###", // 8
    "##########################################################D................vv.................K..#c#", // 9
    "######################################################################ggggg####eeeee############.#q#", // 10
    "#...................G################.................................##############...........#.#.#", // 11
    "#...................G..........................................................................#.#.#", // 12
    "#.S....|p...........G......|.............j.....|.........P.................................|.....#.#", // 13
    "########b###aa############knn######rrlllll#######XXXXXX######################uuuuuuuYYYYYYHHHHHMwww#", // 14
    "###########################..######..########################################.......################", // 15
    "###########################^^######^^########################################~~~~~~~################", // 16
    "####################################################################################################", // 17
    "####################################################################################################", // 18
    "####################################################################################################", // 19
    "####################################################################################################", // 20
  ],
  legend: {
    // 1. The draft on plate b; plate a takes exactly 2 and latches; the door wants a and not b.
    p: { kind: "crate", need: 2, weight: 2, label: "Brouillon" },
    b: { kind: "plate", need: 1, link: "brouillon" },
    a: { kind: "plate", need: 2, exact: true, latch: true, link: "pesee" },
    G: { kind: "gate", link: "pesee&!brouillon" },
    // 2a. The draft's balance: pan k never sinks (stop 0), the bridge n sinks into the spikes as
    //     soon as it carries more than k (fast, and it counts a body in the air over it).
    k: { kind: "pan", balance: "brouillon", step: 4, travel: 2.6, stop: 0 },
    n: { kind: "pan", balance: "brouillon", speed: 20, hover: true },
    // 2b. The jury's balance: the bridge r, its pan l on the far side with the jury (weight 1) on it.
    r: { kind: "pan", balance: "jury", step: 4, travel: 2.6, speed: 20, hover: true },
    l: { kind: "pan", balance: "jury", stop: 0 },
    j: { kind: "crate", need: 9, weight: 1, label: "Jury" },
    // 3. The timer plate (the whole team) and its twin on the far side; the bridge; the project.
    t: { kind: "plate", need: "W", timer: 10, link: "minuterie" },
    i: { kind: "plate", need: "W", timer: 10.5, link: "minuterie" },
    s: { kind: "plate", need: "W", timer: 10, link: "minuterie" },
    o: { kind: "plate", need: "W", timer: 10.5, link: "minuterie" },
    u: { kind: "gate", link: "minuterie", inverted: true },
    P: { kind: "crate", need: 2, weight: 2, label: "Projet" },
    // 4. The catapult: plates H (exactly W-1) and M (the mouth, exactly 1) open the gate under the
    //    question; the seesaw, its plank 0.45 under its row (pad A level 14.45, Ruben on it 14.65).
    H: { kind: "plate", need: "W-1", exact: true, link: "salle" },
    M: { kind: "plate", need: 1, exact: true, link: "bouche" },
    q: { kind: "gate", link: "salle&bouche" },
    c: { kind: "crate", need: 6, weight: 10, rack: { link: "salle&bouche", after: 1.5, say: "Le jury repose sa question : on réessaie !" } },
    w: { kind: "seesaw", travel: 0.2, sink: 0.45 },
    // 5. The spikes on the desk, put away while the friends hold e or Ruben holds g.
    e: { kind: "plate", need: "W-2", exact: true, link: "equipe" },
    g: { kind: "plate", need: 2, link: "reponse" },
    v: { kind: "spikes", dir: "up", link: "equipe|reponse" },
  },
  cells: {
    X: { "2-3": "t", "4-5": "i" },
    Y: { "2-3": "s", "4-5": "o" },
  },
  signs: [
    // 1. Over the start room, and under its floor.
    { x: 9.5, y: 8.5, text: "Question 1 :" },
    { x: 9.5, y: 9.4, text: "il pèse combien, votre brouillon ?" },
    { x: 11, y: 15.6, text: "Ni plus, ni moins." },
    // 2. Over the corridor, and under the bridge's pit.
    { x: 27.5, y: 9.4, text: "Question 2 : il tient la route ?" },
    { x: 26, y: 18, text: "Un pont, c'est une balance." },
    // 3. Over the jury's pan, and under the second pit.
    { x: 40, y: 8.5, text: "Question 3 :" },
    { x: 40, y: 9.4, text: "qui passe en premier ?" },
    { x: 38.5, y: 18, text: "Le jury pèse 1." },
    // 4. Under the timer plate's corridor.
    { x: 54, y: 16.6, text: "Question 4 : vous avez le temps ?" },
    { x: 66, y: 17.6, text: "Le projet ne roule pas vite." },
    // 5. Under the jury's room.
    { x: 90, y: 16.4, text: "Question 5 :" },
    { x: 90, y: 17.3, text: "ça vole haut, votre projet ?" },
    { x: 90, y: 18.5, text: "Le projet pèse autant que Ruben." },
    { x: 90, y: 19.5, text: "Raté ? Le jury repose la question." },
    // 6. On the desk's wall.
    { x: 76, y: 6.4, text: "Question 6 : et sans Ruben ?" },
    { x: 76, y: 7.3, text: "Chacun son tour." },
  ],
};
