/**
 * Level 8, "Le Prompt": « Claude, fais mon projet stp. Et vite, ma session expire. »
 * Notes: docs/coop-levels/coop08.md.
 *
 * Terminals ("Claude"): ↓ in front of one does what its prompt says; when Ruben types it, Claude
 * does the opposite and answers with the terminal's `reply`. New here: a terminal `timer` (Claude's
 * answer only lasts that long, « session expirée »: a press that changes nothing does not restart
 * it, a press that changes it back cancels it), spikes and saws driven by terminals. Rows are y
 * (top 0); "floor top 26" means feet at y 26. The lower part goes right, the upper floor comes back
 * left over it to the door. No two terminals touch: a body between two would type the left one.
 *
 * 1. La démo (x 1-46, floor top 26, no death). The grille g and « Ouvre la grille » (terminal 1, its
 *    twin 2 past g): a friend opens it, Ruben's prompt shuts it (a friend reopens it from either
 *    side). The same prompt drives a saw (Z) and spikes (Y) in a display case behind glass over the
 *    start: the campaign's first terminal-driven hazards, shown where they cannot touch anyone. Then two timed bridges over a dip 7 deep (falling costs the stairs at x 14-17 and the
 *    one-way floor o): « Déploie le pont » (3, 3 s) for a friend at the near edge, then on the
 *    island « Replie le pont » (!, 3 s), which only Ruben's inverted prompt deploys. The line must
 *    be at the edge before anyone types. A 4-high ceiling caps every tower; the gaps are 8 wide.
 * 2. Les tests (x 46-69, deadly). Spikes p (x 51-60) out unless "piques"; at their far end a wall 3
 *    high (L1, top 23), a tower and a haul. « Range les piques » (5) says what the team wants, but
 *    its answer lasts 3 s and the climb takes longer: the obvious typist is the wrong one. « Sors
 *    les piques » (4) has no timer: Ruben's inverted prompt puts them away for good. Spikes on L1's
 *    face (f, the same link) kill a climber still hanging there when a timed session ends: a stack
 *    typing « Range » from Ruben's head and carried to the wall does not make it (the review).
 * 3. La CI · une scie chasse l'autre (x 61-82, deadly). « Écarte la scie » (6 on L1, its twin 7 in
 *    the pocket, 10 s) sends saw A (over L2's lip, top 20) up and brings saw B (inverted, over L3's
 *    lip, top 17) down. Stack first, type second, climb into the pocket before A comes back; then
 *    wait: when the session expires A comes down behind the team and B goes up, and L3 is free. A
 *    2-high ceiling at both lips: no jump goes over a saw; B parks behind L3's lip ceiling (row 14),
 *    out of reach of anything on the lip.
 * 4. La plateforme (x 83-98, no death). « Monte la plateforme » (m): it is stowed flush under L3's
 *    corridor ceiling, so only Ruben's prompt brings it down and out over the dip, for 12 s (2-3
 *    players) or 16 s (4-5, `cells`: m / M); the
 *    climb in rope order (Ruben first) up the 1-wide chimney onto the ledge (top 12), then onto the
 *    upper floor (top 10). When the session expires it goes back up and drops whoever is on it into
 *    the dip (2 deep).
 * 5. Le bac à sable (x 72-89, deadly). The trapdoor h over a deadly pit: « Ouvre la trappe » (8, 3
 *    wide so Ruben is on it wherever he stands in the line, 7 s): Ruben's prompt shuts it, and the
 *    whole line pushes the crate (need 3, weight 7) over it onto the plate q (need 7: more than any
 *    team weighs), before it opens again.
 * 6. La mise en prod (x 2-36, deadly). Terminal 9 « Garde la porte » (Ruben's, 7 s) answers only on
 *    "prod&tests&inter": the crate on q, the tests running (a « Lance les tests », a friend's, 7 s,
 *    which also puts away the spikes x of the run) and the toggle i on (it floats 2 up, a crawl
 *    under it: jump on it to flip it). The big saw w leaves the 2-high run only on
 *    "porte&!inter": after Ruben's prompt the toggle must be flipped off again. Then everyone over
 *    the spikes and past the saw before the tests' session ends; the key and the door are past it.
 */
import type { CoopLevelDef } from "../levelFormat";

/** Claude's answer to Ruben at the demo's grille. */
const SHUT = "J'ai fermé la grille, comme demandé. Autre chose ?";

export const coop08: CoopLevelDef = {
  id: "coop08",
  name: "Le Prompt",
  quote: "Claude, fais mon projet stp. Et vite, ma session expire.",
  rows: [
    "####################################################################################################",
    "####################################################################################################",
    "####################################################################################################",
    "####################################################################################################",
    "##############..####################################################################################",
    "##############..####################################################################################",
    "##...........#..#######............................................................................#",
    "##...........#..#######............................................................................#",
    "##D...........ww........ii.........................................................................#",
    "##D..K........wwxxxxxx....aa.99.........................................|..........c.888.|.........#",
    "#########################################################################qqq#####hh#########.......#",
    "#################################################################################..#########.......#",
    "###############################################################################..~~#########.#######",
    "#############################################################################....##..PPP.....#######",
    "######################################################################..#####..####..........#######",
    "######################################################################..#####..BB............#######",
    "###########################################################.............#####..BB.....mm.....#######",
    "###########################################################.............#####..#########.....#######",
    "##.......##################################################...........AA.......#########.....#######",
    "##Z......##################################################...........AA.77....#####################",
    "##YYYYYYY##################################################...........##############################",
    "##%%%%%%%##################################################...........##############################",
    "#.........g.........................................................66##############################",
    "#.........g.................................................f#######################################",
    "#.........g.................................................f#######################################",
    "#S.....11.g22..........33...........!!........55.44pppppppppp#######################################",
    "##############oooo#######bbbbbbbb#####dddddddd######################################################",
    "##############...................#####........######################################################",
    "################.................#####........######################################################",
    "################..............................######################################################",
    "#################.............................######################################################",
    "##################............................######################################################",
    "##################............................######################################################",
    "####################################################################################################",
    "####################################################################################################",
    "####################################################################################################",
  ],
  cells: { m: { "2-3": "m", "4-5": "M" } },
  legend: {
    // 1. La démo: the grille and its twin; the two bridges (inverted gates: solid while their link is on).
    "1": { kind: "terminal", prompt: "Ouvre la grille", link: "demo", set: "on", reply: SHUT },
    g: { kind: "gate", link: "demo" },
    "2": { kind: "terminal", prompt: "Ouvre la grille", link: "demo", set: "on", reply: SHUT },
    // The display case over the start, behind glass: the same prompt moves a saw and puts spikes away
    // where nobody can be touched (the campaign's first terminal-driven hazards, shown safely first).
    Z: { kind: "saw", dx: 6, speed: 2, link: "demo" },
    Y: { kind: "spikes", dir: "up", link: "demo" },
    o: { kind: "mover", link: "escalier" }, // still (nothing sets "escalier"): a one-way floor over the stairwell
    "3": { kind: "terminal", prompt: "Déploie le pont", link: "pont", set: "on", timer: 3, reply: "J'ai replié le pont. Il l'était déjà ? Alors je l'ai replié deux fois." },
    b: { kind: "gate", link: "pont", inverted: true },
    "!": { kind: "terminal", prompt: "Replie le pont", link: "pont2", set: "off", timer: 3, reply: "J'ai déployé le pont. Trois secondes, c'est la durée d'une session." },
    d: { kind: "gate", link: "pont2", inverted: true },
    // 2. Les tests: the same link, a timed prompt and an untimed one.
    "5": { kind: "terminal", prompt: "Range les piques", link: "piques", set: "on", timer: 3, reply: "J'ai sorti les piques. C'est plus sûr, non ?" },
    "4": { kind: "terminal", prompt: "Sors les piques", link: "piques", set: "off", reply: "J'ai rangé les piques. Pour de bon : je n'ai pas mis de minuteur." },
    p: { kind: "spikes", dir: "up", link: "piques" },
    f: { kind: "spikes", dir: "left", link: "piques" }, // on L1's face: a climber still hanging there when « Range » runs out dies
    // 3. La CI: one link, two saws the opposite way round.
    "6": { kind: "terminal", prompt: "Écarte la scie", link: "scie", set: "on", timer: 10, reply: "J'ai remis la scie en place. Elle était bien, là." },
    "7": { kind: "terminal", prompt: "Écarte la scie", link: "scie", set: "on", timer: 10, reply: "J'ai remis la scie en place. Elle était bien, là." },
    A: { kind: "saw", dy: -4, speed: 2, link: "scie" },
    B: { kind: "saw", dy: -3, speed: 2, link: "scie", inverted: true },
    // 4. La plateforme: stowed flush under the ceiling ("up"); on, it comes down and out over the dip.
    // The session is sized for the climb at a human pace (1.5x the bots): 12 s at 2-3 players, 16 s at 4-5 (`cells`).
    m: { kind: "terminal", prompt: "Monte la plateforme", link: "plateforme", set: "off", timer: 12, reply: "J'ai descendu la plateforme. Douze secondes, c'est la session gratuite." },
    M: { kind: "terminal", prompt: "Monte la plateforme", link: "plateforme", set: "off", timer: 16, reply: "J'ai descendu la plateforme. Seize secondes, c'est la session gratuite." },
    P: { kind: "mover", dx: 5, dy: 1.5, speed: 3, link: "plateforme" },
    // 5. Le bac à sable.
    "8": { kind: "terminal", prompt: "Ouvre la trappe", link: "trappe", set: "off", timer: 7, reply: "J'ai fermé la trappe. Plus rien ne passe au travers. Pas même une caisse." },
    h: { kind: "gate", link: "trappe", inverted: true },
    c: { kind: "crate", need: 3, weight: 7 },
    q: { kind: "plate", need: 7, link: "prod" },
    // 6. La mise en prod.
    a: { kind: "terminal", prompt: "Lance les tests", link: "tests", set: "on", timer: 7, reply: "J'ai arrêté les tests. Ça passe en prod direct, c'est plus rapide." },
    x: { kind: "spikes", dir: "up", link: "tests" },
    i: { kind: "plate", need: 1, toggle: true, link: "inter" },
    "9": { kind: "terminal", prompt: "Garde la porte", link: "porte", set: "off", timer: 7, power: "prod&tests&inter", reply: "J'ai écarté la scie de la porte. C'est vendredi, on met en prod !" },
    w: { kind: "saw", dy: -4, speed: 2, link: "porte&!inter" },
  },
  signs: [
    // 1. La démo.
    { x: 5, y: 22.6, text: "↓ : demande à Claude" },
    { x: 21, y: 22.6, text: "Session expirée" },
    { x: 23.5, y: 23.4, text: "3 s" },
    { x: 35, y: 22.6, text: "Et l'inverse ?" },
    // 2. Les tests.
    { x: 55.5, y: 22.6, text: "Les tests" },
    { x: 46.5, y: 23.4, text: "3 s" },
    { x: 55.5, y: 23.4, text: "Ça pique." },
    // 3. La CI.
    { x: 64.5, y: 17, text: "La CI" },
    { x: 64.5, y: 17.8, text: "Une scie chasse l'autre" },
    // 4. La plateforme.
    { x: 90.5, y: 17.6, text: "Plateforme rangée" },
    // 5. Le bac à sable.
    { x: 80, y: 6.6, text: "Le bac à sable" },
    { x: 74, y: 7.4, text: "Il faut du poids" },
    // 6. La mise en prod.
    { x: 33, y: 6.6, text: "Mise en prod" },
    { x: 33, y: 7.4, text: "Pas de prod sans tests" },
  ],
};
