# coop10b · Soutenance 2/3 · Les questions du jury

> « Euh… c'est une bonne question. »

Files: `packages/shared/src/coop/levels/coop10b.ts` (the level),
`packages/shared/src/coop/levels/coop10b.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coop10bRedesign.test.ts` (the numbers this sheet relies on).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop10b`.

This is the redesign of 2026-12 (the harder second half of the campaign), reworked after its review
(see "Fix round"). The previous design (three beats, 11 s at 2 players, signs giving every step) is
frozen in `levels/legacy/coop10b*.ts` for its engine tests (`coop10bJury.test.ts`); its sheet is in
the git history.

## Idea

The second part of the finale is the "thinking" level: no new thing, the weights meet logic. Seven
questions of the jury, each a known weight device (a crate and its push strength, a balance, a timer
plate, the catapult and its guided bar, exact plates) combined with a link expression (AND, OR, NOT)
or a second device, so that the answer is not visible at first glance, and the natural move (walk
right in single file) is wrong:

1. the draft is on plate b, the plate that wants it (a, exactly 2) is BEHIND it: walking right
   pushes it the wrong way;
2. a bridge that is a balance carries what its pan carries; the counterweight crate is on the far
   side, so someone must go over first (on Ruben's weight) and bring it back;
3. the same bridge turned around: the counterweight is on the far side, someone has to go first and
   stay on it;
4. a timer plate that needs the whole team only covers the project's crossing if the project was
   placed at the bridge first;
5. the catapult: the plate wants everyone but one, and Ruben has to fly, so the project stands in
   for him (back to question 1), his neighbour in the mouth;
6. spikes on `equipe|reponse`: all the friends hold one plate while Ruben crosses, Ruben holds the
   other while they cross;
7. a slow saw that only rises while exactly W-1 stand on its plate.

Question 1 and the catapult are safe; 2, 3, 4, 6 and 7 can kill (see "Deadly moments").

## Map

100 x 21. Rows are y (top 0), x left to right; "top 14" means feet at y 14. The lower floor is at 14
(questions 1-5), the jury's desk (the upper floor, questions 6-7) at 10.

```
          1111111111222222222233333333334444444444555555555566666666667777777777888888888899999999990
01234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890
####################################################################################################  0
####################################################################################################  1
######################################################################################...........###  2
######################################################################################...........###  3
######################################################################################...........###  4
######################################################################################...........###  5
################################################################..####################...........###  6
################################################################..####################...........###  7
##########################################################D.....zz...............................###  8
########################...###############################D.....zz............vv..............K..#c#  9
########################...########################################xxxxx#ggggg####eeeee#########.#q#  10
#...................G###...##########.........................#########################........#.#.#  11
#...................G..........................................................................#.#.#  12
#.S...|....p...|....G...|...A|............j....|.........P.................................|.....#.#  13
#######aa##b############kknn#######rr#lllll######XXXXXX######################uuuuuuuYYYYYYHHHHHMwww#  14
##########################~~#######~~########################################.......################  15
#############################################################################~~~~~~~################  16
####################################################################################################  17-20
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `p` | crate « Brouillon » | x 11, on plate b | need 2, weight 2 |
| `b` | plate | x 11 | need 1, link `brouillon` |
| `a` | plate | x 7-8, behind the draft (by the spawn) | exactly 2, held (no latch), link `pesee` |
| `G` | gate (the door of the start room) | x 20, rows 11-13 | `pesee&!brouillon` |
| `\|` | crate stops | x 6 and 15 (the draft stays in x 7-14), x 24 (the crate stops on k's right cell), x 29 (its home), x 47 (the project never goes back), x 91 (the project stops on H) | |
| `k` | pan (the annexes' pan) | x 24-25, the shaft over it open to row 9 (x 24-26) | balance `annexes`, step 4, travel 1.5, `stop` 0 (never sinks), cap 2 |
| `n` | pan (the bridge) | x 26-27, `~` right under it (row 15), under a 2-high ceiling | `speed` 20, `hover`, cap 2 |
| `A` | crate « Annexes » (the counterweight) | x 28, on the far floor | need 1, weight 2 |
| `r` | pan (the jury's bridge) | x 35-36, `~` right under it, same ceiling | balance `jury`, step 4, travel 1.5, `speed` 20, `hover` |
| (floor) | a solid floor cell | x 37, between r and l | |
| `l` | pan (the jury's pan) | x 38-42, open to row 11 over it | `stop` 0 |
| `j` | crate « Jury » | x 42, on l | need 9 (nobody moves it), weight 1 |
| `X` | the timer plate (`t` at 2-3 players, `i` at 4-5) | x 49-54 | need W, timer 10 s (`t`) / 11.5 s (`i`), link `minuterie` |
| `P` | crate « Projet » | x 57 | need 2, weight 2 |
| `u` | gate, inverted (the timed bridge) | x 77-83, over a deadly pit (`~` at row 16) | `minuterie` |
| `Y` | the timer's twin (`s` / `o`) | x 84-89 | same as X: the way back |
| `H` | plate | x 90-94 | exactly W-1, link `salle` |
| `M` | plate (the mouth, 1 high) | x 95 | exactly 1, link `bouche` |
| `w` | seesaw | x 96-98 (pad A 96, cap 97, pad B 98), row 14 | travel 0.2, `sink` 0.45 |
| `q` | gate under the question | x 98, row 10 | `salle&bouche` |
| `c` | crate, the jury's question | x 98, row 9, in a closed niche | need 6, weight 10, `rack` (link `salle&bouche`, after 1.5 s) |
| `K` / `D` | key / door | x 94 row 9 / x 58 rows 8-9 | |
| `e` | plate | x 82-86 (desk) | exactly W-2, link `equipe` |
| `v` | retractable spikes | x 78-79, row 9 (on the desk), the desk 2 high | `equipe\|reponse` |
| `g` | plate | x 73-77 | need 2, link `reponse` |
| `x` | plate | x 67-71 | exactly W-1, link `derniere` |
| `z` | saw, 2x2 | x 64-65, rows 8-9 (fills the 2-high corridor), notch above at rows 6-7 | link `derniere`, dy -2, `speed` 0.5 |

Under the desk's plates (x 62-86) the desk is 2 thick, so the corridor of question 4 is 2 high there:
no plate cell is a hole for the rope between the two floors.

Signs (hints only, French; each a question or flavour, never the answer):
« Question 1 : / il pèse combien, votre brouillon ? », « Pile le bon poids ? »;
« Question 2 : / il tient la route ? », « Et si le pont était une balance ? »;
« Question 3 : / qui passe en premier ? », « Combien pèse le jury ? »;
« Question 4 : vous avez le temps ? », « Il roule vite, votre projet ? »;
« Question 5 : / ça vole haut, votre projet ? », « Combien pèse le projet ? », « Raté ? Le jury
repose la question. »; « Question 6 : et sans Ruben ? », « Qui répond pour qui ? »;
« Question 7 : / une dernière chose ? », « Le jury compte… combien ? ». No sign says who goes where
or gives a weight. Placement (checked on screenshots of the build at 5 players): the question signs
sit over the corridors' ceilings, clear of the two pan shafts' outlines (question 2's at x 32.5, past
the shaft over k), the hints under the floors; none is on a plate's row, under the name labels or
under the top HUD.

## Beats, the exact solution (bots) and the numbers

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R); Ruben spawns on the
right, so he walks in front; "his neighbour" is the last friend (F0 at 2 players).

### 1. « Il pèse combien, votre brouillon ? » (x 1-19, safe)

The door wants `pesee&!brouillon`, held (plate a does not latch). The draft starts on plate b
(x 11); plate a (exactly 2) is behind it, at x 7-8, between the spawn and the draft. The natural
move, the team walking right in single file, pushes the draft off b to its stop at x 14: b is empty,
but so is a, and the door stays shut (pinned at 2 and 5 players). Ruben alone on a weighs exactly 2,
but only while he stands there, and the team must walk through the door. The answer: get past the
draft (everyone hops over it), push it back LEFT onto a (Ruben pushes like two), then everybody off
a: the draft alone weighs exactly 2, b stays empty (the stop at x 6 keeps the draft on a), and the
door stays open. Since Ruben pushed from the right, the friends are now in front of him: they hop
back over him one by one (the start room is 3 high), and the team walks on, Ruben in front.
Bots: 8.9 / 10.6 / 12.5 / 14.6 s at 2 / 3 / 4 / 5 players.

### 2. « Il tient la route ? » (x 21-29, deadly)

The bridge n is a pan of a balance whose other pan k (x 24-25) is just before it; k never sinks
(`stop` 0), and n sinks as soon as it counts more than k (step 4: any difference is the whole
travel; `speed` 20; `hover`: a body in the air over it counts; both pans count at most 2). The void
is right under n (`~` at row 15): whoever stands on it when it sinks dies, roped or not. Under a
2-high ceiling a jump rises 1.1 and carries about 1.7 cells: nobody jumps the 2-wide bridge. Empty
k: n sinks under anyone. The counterweight crate A (weight 2) starts on the FAR side, at x 28. The
answer: Ruben stands on k (2), his neighbour hops over his head (the shaft over k is open), crosses
n (1 against 2), gets behind the crate and pushes it back over the bridge onto k (the crate on n is
2 against Ruben's 2: it holds; the crate stop at x 24 keeps it on k's right cell). With the crate on
k anyone crosses, Ruben too. Ruben crosses (hopping over the crate), his neighbour hops back over
him, the others cross. The shaft over k (x 24-26, open to row 9) lets k rise its whole travel with
riders on its edge; without it k stopped part way under the ceiling and an overloaded n only dipped.
At 4-5 players two friends on k also count 2, but whoever crosses last still needs the crate: it is
the same thinking. Bots: 6.9 / 15.3 / 15.8 / 16.5 s.

### 3. « Qui passe en premier ? » (x 33-46, deadly)

The same bridge turned around: r's pan l is on the far side, with the jury (a crate of weight 1
nobody can push) on it, and a solid floor cell (x 37) between r and l. Ruben first: 2 against 1, he
dies in the void under r. A friend first (1 against 1: it holds), and he must stay on the jury's
pan: then Ruben (2 against 2) crosses onto the floor cell; his neighbour hops back over him onto r
(a friend against the jury alone: 1 against 1), Ruben steps onto l, and once Ruben is on l it weighs at least 3 and
anyone crosses. Two friends together first sink it too. The floor cell closes a pocket the review
found: with l right after r, a rising l could close over a body half on it and trap it inside the
floor. Bots: 3.3 / 3.5 / 3.7 / 3.7 s.

### 4. « Vous avez le temps ? » (x 47-89, deadly)

The timer plate X needs the whole team (W): nobody holds it while the others push. It keeps the
bridge u (an inverted gate over a deadly pit, 7 wide) for 10 s after the last one steps off
(11.5 s at 4-5 players). The project is needed at the catapult; it is pushed at 2.2 cells/s. From
its home (x 57, past the plate) the push after the press takes about 13.2 s: the bridge goes with
the project (back home: it touched `~`) and whoever pushes it on it (death). Pushed first to the
bridge's mouth (x 76, the aha), then everyone back on the plate, then the rush: 7.2 s (2 players)
to 7.9 s (5 players) from the last foot off the plate to the project and everyone across. Margins
(`coop10bRedesign.test.ts`): the placed rush is at least 2 s under the timer (3.6 s at 5 players
since the fix round raised 10.5 s to 11.5 s), the push from home at least 1.5 s over it. The twin
plate Y on the far side (also need W) is the way back for a team that crossed without the project;
the project and the crate stops never let it fall anywhere but into the `~` pit. Bots: 23.9 s at
every size (11.2 s push to the mouth, 3.3 s back on the plate, 9.4 s the rush and the push onto H).

### 5. « Ça vole haut, votre projet ? » (x 90-98, the old catapult geometry)

The jury's question (weight 10, a guided bar: back on its gate 1.5 s after it left, once the gate is
shut) rests on gate q, `salle&bouche`: plate H holds exactly W-1, plate M (the 1-high mouth)
exactly 1. Ruben must be on pad A to fly, so he is on neither plate: the friends weigh W-2 on their
own, and the project (2) stands in for Ruben on H (question 1's lesson, and the sign asks « Combien
pèse le projet ? »). His neighbour goes into the mouth last (M exactly 1: Ruben walking through it
weighs 2 and drops nothing), and the question falls on pad B, which throws Ruben up his shaft. The
neighbour in the mouth caps the flight with the rope at the old height (the desk at 10, Ruben's feet
about 9); Ruben steers left onto the desk by the key. Then Ruben hauls his neighbour up the shaft,
the two of them the next one, F0 last (1.7-1.9 s per haul). Bots: 4.3 / 6.9 / 9.6 / 12.5 s.

A miss (Ruben not steering, or jumping as the question falls) is a retry: someone steps off a plate,
the gate shuts, the question is back. Then wait about a second before stepping back in: while
Ruben's pad is still tilting back under him, a question landing on the rising pad B is carried by it
and throws nobody (it then sits on pad B until someone steps off again).

### 6. « Et sans Ruben ? » (the desk, x 73-86, deadly)

Retractable spikes (x 78-79) are out unless plate e (near side, exactly W-2: all the friends, not
Ruben) or plate g (far side, need 2: Ruben, or two friends) holds. The desk is 2 high there: the
2-wide strip cannot be jumped. Ruben waits between e and the spikes (on the two free cells, off e),
the friends fill e, Ruben crosses and stops on g, then holds it while the friends cross behind him;
then on. Everyone on e is W, not W-2: the spikes stay out. Bots: 3.2-3.5 s.

### 7. « Une dernière chose ? » (the desk, x 58-71, deadly)

The jury's saw (2x2) fills the corridor before the door. It rises into its notch at 0.5 cells/s
(2 cells: 4 s) while plate x holds exactly W-1 (everyone but one), and comes back down at the same
speed once the plate lets go: about 2.4 s before it is low enough to cut a standing body. Walking
over the plate only touches W-1 for a moment: the saw barely lifts, and cuts the first one there.
Everyone on x (W) leaves it down. Bots: everyone but F0 on x (lined up from x's right end, so that
F0 waits just off it even with a taut rope), wait for the saw; then through the door (6.3-6.7 s).

### Bot times (checker)

| Players | Total | 1 | 2 | 3 | 4 | 5 (shot + hauls) | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| 2 | 57.0 s | 8.9 | 6.9 | 3.3 | 23.9 | 4.3 | 3.5 | 6.3 |
| 3 | 69.9 s | 10.6 | 15.3 | 3.5 | 23.9 | 6.9 | 3.5 | 6.4 |
| 4 | 75.2 s | 12.5 | 15.8 | 3.7 | 23.9 | 9.6 | 3.3 | 6.6 |
| 5 | 81.1 s | 14.6 | 16.5 | 3.7 | 23.9 | 12.5 | 3.2 | 6.7 |

At human pace (`paced`, pauses before every phase): 1.5x 85.6 / 105.8 / 113.7 / 122.5 s, 2x
114.0 / 140.7 / 151.2 / 163.0 s, all through at 2-5 players. `coop10bRedesign.test.ts` pins 1.5x at
2 and 5 players.

## Variants by team size

- The timer plate and its twin: 10 s at 2-3 players, 11.5 s at 4-5 (`cells` X and Y).
- Everything else scales with W: plate H (W-1), plate e (W-2), plate x (W-1), the timer plates (W).
  At 3 players plate e's W-2 is 2, so Ruben alone on e also holds the spikes (then the two friends
  cross and hold g together, Ruben last): an accepted second answer. Likewise two friends can push
  the draft or the project from 3 players, and two friends can stand in for Ruben on g or on k.

## Shortcuts

Closed (each an ATTEMPT in the solution file, failing at 2-5 players):

- « everyone walks right from the spawn: the door stays shut » (the draft ends at x 14, plate a
  empty).
- « everyone walks across the bridge n in single file » (Ruben in front, the team close behind,
  hopping the crate: whoever is on n when it sinks dies).
- « Ruben on pan k, the friends across, then they pull Ruben over the bridge » (the review's skip:
  Ruben dies in the void under n).
- « Ruben runs and jumps over the bridge n, the team following » (2-high ceiling; `hover`).
- « Ruben crosses the jury's bridge first » (dies at every size).
- « Ruben runs and jumps over the jury's bridge ».
- « everyone on the timer plate, then the project pushed from its home » (the bridge goes under them).
- « the catapult without the project on plate H » (the question never drops).
- « a tower on pad A to the desk » (nobody gets onto Ruben's head from the 1-high mouth).
- « the team walks across the desk's spikes bunched up » (dies at every size).
- « everyone on plate x: the saw stays down ».
- « the team walks over plate x straight into the saw ».

Tests (`coop10bRedesign.test.ts`) for the holes that are not a plan: the walk-right door test, a
body roped over n's pit dies, and the pocket test (a friend first onto the jury's pan, Ruben 0.85-0.9
behind, nobody stopping, at 3 and 5 players: Ruben never ends up inside the floor).

A lone jump from the mouth peaks at 11, the desk is at 10 (the old geometry); a tower in the room
under the desk has nothing to reach (the desk is solid over it, the mouth 1 high).

Accepted:

- **Question 1 at 4-5 players, a door relay.** Once the draft has been walked off b, Ruben alone on
  a (exactly 2) opens the door; at 4-5 players the chain is long enough to reach the door from a,
  and a friend standing in the doorway keeps it from closing while Ruben steps off a and follows.
  It still takes the plate logic (a exactly 2, b empty); at 2-3 players the rope cannot span a to
  the door.
- **Question 2 at 4-5 players, two friends on k** count 2 as well: the last one over still needs
  the crate.
- **Question 6 at 2 players, a taut rope.** At 2 players the plates are about a rope apart (they must
  be: the friend on e and Ruben on g are within reach of each other in the plan). A friend dragged
  at the end of a taut rope passes over plate e while Ruben is on the spikes and Ruben passes over
  plate g while the friend is on them. Walking close together kills (the shortcut above). From 3
  players the friends must all be on e at once.
- **Question 5, the dud drop** (above): a retry, never a soft-lock.

## Recoveries (played to the end at 2-5 players)

- « the crate pushed onto the bridge with nobody on pan k: it falls in and comes back »: Ruben steps
  off k while his neighbour pushes; the crate sinks n, falls into the void and is back home at x 28;
  Ruben back on k, the neighbour behind it again, then the plan (60.8 / 78.9 / 84.2 / 90.1 s).
- « across the timed bridge without the project, and back on the twin plate »: everyone on the
  timer, over the bridge hopping over the project, onto Y, back over the bridge, then the plan
  (66.7 / 80.3 / 85.8 / 92.1 s).
- « the project falls off the vanishing bridge, back home »: the project pushed onto the bridge as
  the timer runs out falls into the pit and is back at x 57; the team goes back behind it and does
  it again (82.9 / 95.8 / 102.6 / 108.8 s).
- « Ruben misses the desk: the question comes back, the shot again » (59.7 / 72.6 / 77.9 / 83.8 s).
- « Ruben jumps as the question falls: it comes back, the shot again » (59.7 / 72.6 / 77.9 / 83.8 s).

## Deadly moments

Five places, all late enough that a death costs at most a minute and a half of play for a team that
knows the level: the bridge n (k lighter than what is on n), the jury's bridge (Ruben first, or two
at once), the timed bridge (the timer runs out on someone), the desk's spikes (a plate let go while
someone is on them), the saw (back on a straggler, or walked into). Questions 1 and 5 never kill. A
death restarts the level.

## Ruben's active moment

Ruben pushes the draft back onto plate a and pushes the project (he pushes like two), is the
counterweight on pan k and the weight that decides question 3 (he crosses second), is the one who
flies at the catapult and hauls everyone up, and holds plate g at question 6.

## Communication moments

« Non, on repasse derrière le brouillon ! » (question 1), « Ruben, reste sur le plateau, je vais
chercher la caisse » (question 2), « Toi d'abord, et tu restes sur le plateau ! » (question 3),
« Tout le monde sur la minuterie… go ! » (question 4), « Attends, le plateau se remet » after a miss
(question 5), « Personne ne bouge de la plaque tant que je suis sur les pics ! » (question 6), « Tous
sauf un sur la plaque, attendez la scie » (question 7).

## Probes

Scripts in the session scratchpad (`c10b/`), run from the worktree with `npx tsx <script>`:

- `sc.ts`: every shortcut fails in its ATTEMPT phase and every recovery finishes, at 2-5 players.
- `idle.ts`: after each phase of the plan, at 2-5 players, the team stops for 30 s: 0 deaths,
  nothing moving, at every phase boundary.
- `paced.ts`: the plan at 1.5x and 2x pace, 2-5 players (above).
- `rev/under.ts`: the review's pocket probe (a friend first onto the jury's pan, Ruben behind at
  gaps 0.7-1.55, 2-5 players): every run dies on r or crosses; nobody ends up under l.
- `one.ts`, `trace.ts`, `phases.ts`, `pacedtrace.ts`, `dbg*.ts`: one-off traces.
- Towers: the start room and the corridors of questions 4-5 are 3 high, the bridges and the desk
  2 high; nothing above any of them can be reached (the desk is solid over the lower floor, its only
  opening is Ruben's shaft behind the 1-high mouth).

## Fix round (after the review, 2026-12)

- **Question 2 skip (Ruben counterweights on k, the friends pull him across): closed.** The void
  is now right under both bridges (`~` at row 15 instead of spikes at row 16, which a roped body
  hung above), the pans travel 1.5, and the shaft over k is 3 wide so k always rises its whole
  travel. The review's move is an ATTEMPT and dies at 2-5 players.
- **Questions 1 and 2 solved by walking right in single file: reworked.** Question 1: plate a is
  now behind the draft and no longer latches: walking right pushes the draft away from it, and the
  team must get past it and push it back. Question 2: the counterweight is a separate crate that
  starts on the far side: walking on kills, and someone must cross on Ruben's weight to fetch it.
  Both walks are ATTEMPTs.
- **The pocket under the jury's pan: filled** with a solid floor cell between r and l (and the
  void under r), plus a regression test.
- **Two closed shortcuts that did not test their move: replaced** by the walk-right, single-file and
  pull-across ATTEMPTs, which play the real inputs from the right state.
- **Signs**: the three that gave the answer are questions now (« Combien pèse le projet ? », « Il
  roule vite, votre projet ? », « Qui répond pour qui ? »); question 2's moved off the shaft over k.
- **Timed bridge at 5 players**: 11.5 s at 4-5 players (was 10.5 s): 3.6 s of slack; the plan
  passes at 1.5x and 2x pace at every size.
- **Toggles: none (a deviation from the brief).** A toggle on the path (question 6's plate g as a
  switch Ruben clicks twice) is undone by every body that walks over it, so its state depends on
  parity and team size; on g it would also let one press hold the spikes for everyone and remove
  question 6's relay. No question uses one naturally, so the level keeps held plates.

## Open

- **Bot time.** 57.0 s at 2 players (81.1 s at 5) against the brief's 90-130 s; at 1.5x human pace
  85.6 s at 2 players and 122.5 s at 5. The bots execute each answer without hesitation. Reaching
  90 s for the bots would take more questions or padded execution; I preferred thinking beats.
  `coopLevels.test.ts` caps the plan at 150 s, which the level passes at every size.
- The jury's crate shows its push strength (9) on its label in the client: a client rendering
  matter, unchanged here.
- No random-play probe was run on this version (only scripted fumbles, idle teams, the shortcuts and
  the review's probes).
