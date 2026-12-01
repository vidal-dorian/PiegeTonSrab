# coop10b · Soutenance 2/3 · Les questions du jury

> « Euh… c'est une bonne question. »

Files: `packages/shared/src/coop/levels/coop10b.ts` (the level),
`packages/shared/src/coop/levels/coop10b.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coop10bRedesign.test.ts` (the numbers this sheet relies on).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop10b`.

This is the redesign of 2026-12 (the harder second half of the campaign). The previous design (three
beats, 11 s at 2 players, signs giving every step) is frozen in `levels/legacy/coop10b*.ts` for its
engine tests (`coop10bJury.test.ts`); its sheet is in the git history.

## Idea

The second part of the finale is the "thinking" level: no new thing, the weights meet logic. Seven
questions of the jury, each a known weight device (a crate and its push strength, a balance, a timer
plate, the catapult and its guided bar, exact plates) combined with a link expression (AND, OR, NOT)
or a second device, so that the answer is not visible at first glance:

1. the draft is on the wrong plate (`a&!b`, exactly 2);
2. a bridge that is a balance carries what its pan carries (the draft as counterweight);
3. the same bridge turned around: the counterweight is on the far side, someone has to go first and
   stay on it;
4. a timer plate that needs the whole team only covers the project's crossing if the project was
   placed at the bridge first;
5. the catapult: the plate wants everyone but one, and Ruben has to fly, so the project stands in
   for him (back to question 1), his neighbour in the mouth;
6. spikes on `equipe|reponse`: all the friends hold one plate while Ruben crosses, Ruben holds the
   other while they cross;
7. a slow saw that only rises while exactly W-1 stand on its plate.

Questions 1 and the catapult are safe; 2, 3, 4, 6 and 7 can kill (see "Deadly moments").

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
##########################.##############.################D.....zz............vv..............K..#c#  9
##########################.##############.#########################xxxxx#ggggg####eeeee#########.#q#  10
#...................G#####.##########.........................#########################........#.#.#  11
#...................G..........................................................................#.#.#  12
#.S....|p...........G......|.............j.....|.........P.................................|.....#.#  13
########b###aa############knn######rrlllll#######XXXXXX######################uuuuuuuYYYYYYHHHHHMwww#  14
###########################..######..########################################.......################  15
###########################^^######^^########################################~~~~~~~################  16
####################################################################################################  17-20
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `p` | crate « Brouillon » | x 8, on plate b | need 2, weight 2 |
| `b` | plate | x 8 | need 1, link `brouillon` |
| `a` | plate | x 12-13 | exactly 2, `latch`, link `pesee` |
| `G` | gate (the door of the start room) | x 20, rows 11-13 | `pesee&!brouillon` |
| `\|` | crate stops | x 7 (the draft never goes left), x 27 (it stops on k), x 47 (the project never goes back), x 91 (the project stops on H) | |
| `k` | pan (the draft's pan) | x 26, the shaft over it open to row 9 | balance `brouillon`, step 4, travel 2.75, `stop` 0 (never sinks) |
| `n` | pan (the draft's bridge) | x 27-28, over a pit with `^` at row 16, under a 2-high ceiling | `speed` 20, `hover` |
| `r` | pan (the jury's bridge) | x 35-36, same pit, same ceiling | balance `jury`, step 4, travel 2.75, `speed` 20, `hover` |
| `l` | pan (the jury's pan) | x 37-41, 3 high over it, open to row 9 over x 41 | `stop` 0 |
| `j` | crate « Jury » | x 41, on l | need 9 (nobody moves it), weight 1 |
| `X` | the timer plate (`t` at 2-3 players, `i` at 4-5) | x 49-54 | need W, timer 10 s (`t`) / 10.5 s (`i`), link `minuterie` |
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

Signs (hints only, French): « Question 1 : / il pèse combien, votre brouillon ? », « Ni plus, ni
moins. »; « Question 2 : il tient la route ? », « Un pont, c'est une balance. »; « Question 3 : / qui
passe en premier ? », « Le jury pèse 1. »; « Question 4 : vous avez le temps ? », « Le projet ne
roule pas vite. »; « Question 5 : / ça vole haut, votre projet ? », « Le projet pèse autant que
Ruben. », « Raté ? Le jury repose la question. »; « Question 6 : et sans Ruben ? », « Chacun son
tour. »; « Question 7 : / une dernière chose ? », « Le jury compte. ». No sign says who goes where.

## Beats, the exact solution (bots) and the numbers

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R); Ruben spawns on the
right, so he walks in front; "his neighbour" is the last friend (F0 at 2 players).

### 1. « Il pèse combien, votre brouillon ? » (x 1-20, safe)

The door wants `pesee&!brouillon`. The draft starts on plate b, so the obvious tries fail: everyone
on plate a weighs W (more than 2), Ruben alone on a weighs exactly 2 but b is pressed. The answer:
push the draft off b onto a (Ruben pushes like two; from 3 players two friends can), every body off
a. The pusher right behind the draft stands on a one step after the draft is fully on it, so the
window where a holds exactly 2 is short: plate a latches, so that moment is enough (and Ruben alone
on a also latches it: the draft then only has to leave b). The door then stays open (b stays empty:
the stop at x 7 keeps the draft from going back over b, and from being jammed in the corner). The
draft goes on through the door: it is question 2's counterweight. Bots: 2.3-2.7 s, then 5.6-6.4 s to
push it on to pan k.

### 2. « Il tient la route ? » (x 21-34, deadly)

The bridge n is a pan of a balance whose other pan k (x 26) is just before it; k never sinks
(`stop` 0) and n sinks into the spikes as soon as it carries more than k (step 4: any difference is
the whole travel; `speed` 20; `hover`: a body in the air over it counts). Under a 2-high ceiling a
jump rises 1.1 and carries about 1.7 cells: nobody jumps the 2-wide bridge. Empty k: n sinks under
anyone. The draft pushed onto k (the crate stop at x 27 keeps it there): n holds up to 2 (Ruben
alone, one or two friends), plus whatever stands on the draft. Ruben with a friend, or three
friends, sink it: n drops 2.75 at 20 cells/s and whoever stands on it dies on the spikes (a body held
up by its rope partner just behind the pit hangs over them instead, and is hauled back). The shaft
over k (open to row 9) lets k rise its whole travel with the draft and a rider on it; without it k
stopped 1 cell up under the ceiling, n sank only 1 and an overloaded pair walked out of the dip on
the far side (`coop10bRedesign.test.ts` pins the death). Bots: everyone over the draft and n one by
one, Ruben first (2.0-4.8 s).

### 3. « Qui passe en premier ? » (x 35-46, deadly)

The same bridge turned around: r's pan l is on the far side, with the jury (a crate of weight 1
nobody can push) on it. Ruben first: 2 against 1, he dies. A friend first (1 against 1: it holds),
and he must stay on the jury's pan: then Ruben (2 against 2), and once Ruben is on l, l weighs at
least 4 and anyone crosses. Two friends together first sink it too. Ruben walks in front, so his
neighbour hops over him (the corridor is 2 high: he lands on Ruben's head and walks off), crosses,
waits on l; Ruben crosses onto l; the neighbour hops back over Ruben onto r (safe: l carries 4) so
that Ruben is in front again for question 4. The rope matters at 4-5 players: the first crosser's
other neighbour is behind Ruben, so he can only get about 5.4 past it; l starts right after r
(x 37), so it is reachable. The shaft over the jury (x 41, rows 9-10) lets l rise its whole travel:
without it r sank 2 and Ruben-first was a dip, not a death. Bots: 2.4-2.7 s.

### 4. « Vous avez le temps ? » (x 47-89, deadly)

The timer plate X needs the whole team (W): nobody holds it while the others push. It keeps the
bridge u (an inverted gate over a deadly pit, 7 wide) for 10 s after the last one steps off (10.5 s
at 4-5 players). The project is needed at the catapult; it is pushed at 2.2 cells/s. From its home
(x 57, past the plate) the push after the press takes 13.2 s at every size: the bridge goes with
the project (back home: it touched `~`) and whoever pushes it on it (death). Pushed first to the
bridge's mouth (x 76, the aha: « Le projet ne roule pas vite »), then everyone back on the plate,
then the rush: 7.2 s (2 players) to 7.9 s (5 players) from the last foot off the plate to the
project and everyone across. Margins: 2.1-2.8 s for the team, 2.7-3.2 s by which the no-placement
push fails (`coop10bRedesign.test.ts`). The twin plate Y on the far side (also need W) is the way
back for a team that crossed without the project; the project and the crate stops never let it
fall anywhere but into the `~` pit. Bots: 11.6 s (the push to the mouth), 3.2 s (back on the
plate), 9.5 s (the rush, including the push on to plate H).

### 5. « Ça vole haut, votre projet ? » (x 90-98, the old catapult geometry)

The jury's question (weight 10, a guided bar: back on its gate 1.5 s after it left, once the gate is
shut) rests on gate q, `salle&bouche`: plate H holds exactly W-1, plate M (the 1-high mouth)
exactly 1. Ruben must be on pad A to fly, so he is on neither plate: the friends weigh W-2 on their
own, and the project (2) stands in for Ruben on H (question 1's lesson, « Le projet pèse autant que
Ruben »). His neighbour goes into the mouth last (M exactly 1: Ruben walking through it weighs 2 and
drops nothing), and the question falls on pad B, which throws Ruben up his shaft. The neighbour in
the mouth caps the flight with the rope at the old height (the desk at 10, Ruben's feet about 9);
Ruben steers left onto the desk by the key. A friend who hops over the project lands on H, not M,
so nothing drops early. At 2 players the order is forced: Ruben pushes the project onto H (need 2),
hops over it and goes to pad A, the friend follows over the project and steps into the mouth. Then
Ruben hauls his neighbour up the shaft, the two of them the next one, F0 last (old geometry, 1.7-1.9
s per haul). Bots: 2.6-4.1 s for the shot, plus the hauls.

A miss (Ruben not steering, or jumping as the question falls) is a retry: someone steps off a plate,
the gate shuts, the question is back. Then wait about a second before stepping back in: while
Ruben's pad is still tilting back under him, a question landing on the rising pad B is carried by it
and throws nobody (it then sits on pad B until someone steps off again).

### 6. « Et sans Ruben ? » (the desk, x 73-86, deadly)

Retractable spikes (x 78-79) are out unless plate e (near side, exactly W-2: all the friends, not
Ruben) or plate g (far side, need 2: Ruben, or two friends) holds. The desk is 2 high there: the
2-wide strip cannot be jumped. Ruben waits between e and the spikes (on the two free cells, off e),
the friends fill e, Ruben crosses and stops on g's right end (his rope to the friend on e), then
slides to g's left end while the friends cross behind him onto g; then on. Everyone on e is W, not
W-2: the spikes stay out. Bots: 3.4-3.5 s.

### 7. « Une dernière chose ? » (the desk, x 58-71, deadly)

The jury's saw (2x2) fills the corridor before the door. It rises into its notch at 0.5 cells/s
(2 cells: 4 s) while plate x holds exactly W-1 (everyone but one), and comes back down at the same
speed once the plate lets go: about 2.4 s before it is low enough to cut a standing body. Walking
over the plate only touches W-1 for a moment (the load passes through it as bodies step on and
off): the saw barely lifts, and cuts the first one there. Everyone on x (W) leaves it down. Bots:
everyone but F0 on x, F0 just off it, wait for the saw; then through the door (4.2-4.6 s, 2.0-2.1 s).
The five free cells between the saw and the door are the queue: nobody waits under the saw.

A first try put a 3 s timer on an exact plate (W-1): it leaked, since walking over the plate
passed through exactly W-1 and started the timer. The slow saw replaces the timer.

### Bot times (checker)

| Players | Total | 1 | 2 | 3 | 4 | 5 (shot + hauls) | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| 2 | 51.4 s | 2.4 | 8.4 | 2.1 | 24.3 | 4.3 | 3.5 | 6.2 |
| 3 | 55.1 s | 2.3 | 9.2 | 2.7 | 24.4 | 6.9 | 3.5 | 6.4 |
| 4 | 58.6 s | 2.5 | 9.7 | 2.7 | 24.5 | 9.7 | 3.3 | 6.6 |
| 5 | 62.4 s | 2.7 | 10.4 | 2.7 | 24.5 | 12.6 | 3.2 | 6.7 |

The brief's target was 90-130 s at 2 players: see "Open".

## Variants by team size

- The timer plate and its twin: 10 s at 2-3 players, 10.5 s at 4-5 (`cells` X and Y).
- Everything else scales with W: plate H (W-1), plate e (W-2), plate x (W-1), the timer plates (W).
  At 3 players plate e's W-2 is 2, so Ruben alone on e also holds the spikes (then the two friends
  cross and hold g together, Ruben last): an accepted second answer. Likewise two friends can push
  the draft or the project from 3 players, and two friends can stand in for Ruben on g.

## Shortcuts

Closed (each an ATTEMPT in the solution file, failing at 2-5 players):

- « Ruben crosses the draft's bridge with nothing on its pan » (n sinks; he falls or hangs over the
  spikes).
- « a friend runs and jumps over the draft's bridge » (2-high ceiling; `hover`).
- « Ruben crosses the jury's bridge first » (dies at every size).
- « Ruben runs and jumps over the jury's bridge ».
- « everyone on the timer plate, then the project pushed from its home » (the bridge goes under them).
- « the catapult without the project on plate H » (the question never drops).
- « a tower on pad A to the desk » (nobody gets onto Ruben's head from the 1-high mouth).
- « the team walks across the desk's spikes bunched up » (dies at every size).
- « everyone on plate x: the saw stays down ».
- « the team walks over plate x straight into the saw ».

A lone jump from the mouth peaks at 11, the desk is at 10 (the old geometry); a tower in the room
under the desk has nothing to reach (the desk is solid over it, the mouth 1 high).

Accepted:

- **Question 6 at 2 players, a taut rope.** At 2 players the plates are about a rope apart (they must
  be: the friend on e and Ruben on g are within reach of each other in the plan). A friend dragged
  at the end of a taut rope (about 4.9 behind Ruben) passes over plate e while Ruben is on the spikes
  and Ruben passes over plate g while the friend is on them: Ruben walking to the door, dragging an
  idle friend, gets through. Any two-sided relay is like this within 5.4 cells. Walking close
  together kills (the shortcut above). From 3 players the friends must all be on e at once.
- **Question 1, Ruben alone on plate a.** The latch accepts it once b is empty: the thinking (b must
  be empty, a exactly 2) is the same, and the draft still has to go on to question 2.
- **Question 5, the dud drop** (above): a retry, never a soft-lock.

## Recoveries (played to the end at 2-5 players)

- « across the timed bridge without the project, and back on the twin plate »: everyone on the
  timer, over the bridge hopping over the project, onto Y, back over the bridge, then the plan
  (61.2 / 65.6 / 69.7 / 73.6 s).
- « the project falls off the vanishing bridge, back home »: the project pushed onto the bridge as
  the timer runs out falls into the pit and is back at x 57; the team, still at the mouth, goes back
  behind it and does it again (77.3 / 81.0 / 85.0 / 88.8 s).
- « Ruben misses the desk: the question comes back, the shot again » (54.1 / 57.8 / 61.3 / 65.1 s).
- « Ruben jumps as the question falls: it comes back, the shot again » (54.1 / 57.9 / 61.3 / 65.1 s).

## Deadly moments

Five places, all late enough that a death costs at most a minute of play for a team that knows the
level: the draft's bridge (overloaded), the jury's bridge (Ruben first, or two at once), the timed
bridge (the timer runs out on someone), the desk's spikes (a plate let go while someone is on them),
the saw (back on a straggler, or walked into). Questions 1 and 5 never kill. A death restarts the
level.

## Ruben's active moment

Ruben pushes the draft and the project (he pushes like two), is the weight that decides questions 2
and 3 (he crosses alone; he crosses second), is the one who flies at the catapult and hauls everyone
up, and holds plate g at question 6.

## Communication moments

« Toi d'abord, et tu restes sur le plateau ! » (question 3), « Tout le monde sur la minuterie… go ! »
(question 4), « Attends, le plateau se remet » after a miss (question 5), « Personne ne bouge de la
plaque tant que je suis sur les pics ! » (question 6), « Tous sauf un sur la plaque, attendez la
scie » (question 7).

## Probes

Scripts in the session scratchpad (`c10b/`), run from the worktree with `npx tsx <script>`:

- `sc.ts`: every shortcut fails in its ATTEMPT phase and every recovery finishes, at 2-5 players.
- `idle.ts`: after each phase of the plan, at 2-5 players, the team stops for 30 s: 0 deaths, nothing
  moving more than 0.02 cell in the last 2 s, at every phase boundary.
- `timer.ts`: the placed / not-placed crossing times of question 4 (above).
- `leap.ts`, `hang.ts`, `dbg*.ts`: one-off checks (Ruben jumping over a friend, a plate counting a
  hanging friend, the bridge sinking with the pan's headroom, the plate under a stretched rope).
- Towers: the start room and the corridors of questions 4-5 are 3 high, the bridges and the desk
  2 high; nothing above any of them can be reached (the desk is solid over the lower floor, its only
  opening is Ruben's shaft behind the 1-high mouth).

## Open

- **Bot time.** 51.4 s at 2 players (62.4 s at 5) against the brief's 90-130 s. The level has seven
  questions (the old one had three, 11 s); each is executed by the bots without hesitation (the
  catapult in 1 s, the relays in 3 s). Reaching 90 s would take more questions or padded execution;
  I preferred thinking beats. `coopLevels.test.ts` still caps 2 players at 90 s, so this level passes
  it either way.
- The rope's wall bob (engine) is not seen in the idle probe; the hauls use the old catapult
  geometry, whose sheet documented it in random play.
- No random-play probe was run on this version (only scripted fumbles, idle teams and the shortcuts).
