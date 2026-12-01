# coop08 · Le Prompt (redesign, 2026-11-30)

> « Claude, fais mon projet stp. Et vite, ma session expire. »

Files: `packages/shared/src/coop/levels/coop08.ts` (the level),
`packages/shared/src/coop/levels/coop08.solution.ts` (bot solution, shortcuts, recoveries, and
`dipTrial`, the bridge-fall proof), `packages/client/src/coop/coop08Redesign.test.ts` (the numbers
below). The first design (11 s, three beats) is frozen in `levels/legacy/` for the old engine tests
(`coop08Prompt.test.ts`). Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop08`.

## Idea

The level's identity stays: every terminal ("Claude") does what its prompt says for a friend and the
opposite for Ruben, with the terminal's own `reply`. This redesign adds:

- **« Session expirée »** (terminal `timer`). Claude's answer lasts N seconds, with a countdown on the
  monitor. Ruben's inverted answer expires too. A second press that changes nothing does not restart
  the session, and a press that changes it back cancels it at once.
- **Hazards driven by terminals.** These are retractable spikes on a link and moving saws on a link.
  Ruben's inverted prompt can now kill (« Range les piques » typed by Ruben brings them out during a
  friend's session). It can also be exactly what the team needs: an untimed « Sors les piques »
  typed by Ruben puts them away for good, « Garde la porte » typed by Ruben sends the big saw away,
  and « Ouvre la trappe » typed by Ruben shuts a trapdoor that holds a crate.
- **Toggles and AND from La BU.** Ruben's final terminal is powered by `prod&tests&inter`, and the
  big saw leaves on `porte&!inter`.

The difficulty comes from planning who types what, in which order, and being in position before
anyone types, because the timer starts on the press.

## Map

100 x 36, a zigzag. The lower part goes right (floor top 26 → L1 23 → L2 20 → L3 17). Ruben's
platform climbs to the upper floor (top 10), which comes back left over the start to the door.
Rows are y (top 0); "top 26" means feet at y 26.

```
          111111111122222222223333333333444444444455555555556666666666777777777788888888889999999999
0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789
####################################################################################################   0
####################################################################################################   1
####################################################################################################   2
####################################################################################################   3
##############..####################################################################################   4
##############..####################################################################################   5
##...........#..#######............................................................................#   6
##...........#..#######............................................................................#   7
##D...........ww........ii.........................................................................#   8
##D..K........wwxxxxxx....aa.99.........................................|..........c.888.|.........#   9
#########################################################################qqq#####hh#########.......#  10
#################################################################################..#########.......#  11
###############################################################################..~~#########.#######  12
#############################################################################....##..PPP.....#######  13
######################################################################..#####..####..........#######  14
######################################################################..#####..BB............#######  15
###########################################################.............#####..BB.....mm.....#######  16
###########################################################.............#####..#########.....#######  17
##.......##################################################...........AA.......#########.....#######  18
##Z......##################################################...........AA.77....#####################  19
##YYYYYYY##################################################...........##############################  20
##%%%%%%%##################################################...........##############################  21
#.........g.........................................................66##############################  22
#.........g.................................................f#######################################  23
#.........g.................................................f#######################################  24
#S.....11.g22..........33...........!!........55.44pppppppppp#######################################  25
##############oooo#######bbbbbbbb#####dddddddd######################################################  26
##############...................#####........######################################################  27
################.................#####........######################################################  28
################..............................######################################################  29
#################.............................######################################################  30
##################............................######################################################  31
##################............................######################################################  32
####################################################################################################  33
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `1`, `2` | terminal « Ouvre la grille » and its twin | x 7-8 and 11-12, row 25 | link `demo`, on; reply « J'ai fermé la grille, comme demandé. Autre chose ? » |
| `Z`, `Y`, `%` | the display case over the start: a saw and spikes behind glass | room x 2-8, rows 18-20; glass row 21 (the corridor's ceiling there) | saw `Z` (x 2, row 19) dx 6, speed 2, link `demo`; spikes `Y` (row 20) up, out unless `demo` |
| `g` | grille | x 10, rows 22-25 | link `demo` |
| `o` | still mover (one-way floor) over the stairwell | x 14-17, row 26 | link `escalier` (nothing drives it) |
| — | dip | x 14-45, rows 27-32, floor top 33 (7 under the bridges); the near floor x 18-24 is a 1-thick shelf over it; stairs at its left end: x 17 (top 31), x 16 (top 30), x 14-15 (top 28), then up through `o` | |
| `3` | « Déploie le pont » | x 23-24, row 25, at the near edge | link `pont`, on, **timer 3 s** |
| `b` | bridge 1 (gate, inverted: solid while `pont`) | x 25-32, row 26 (8 wide) | |
| — | island | x 33-37, top 26 (rows 26-28; the dip runs on under it) | |
| `!` | « Replie le pont » | x 36-37, row 25 | link `pont2`, off, **timer 3 s** (only Ruben's inverted prompt deploys) |
| `d` | bridge 2 (gate, inverted) | x 38-45, row 26 (8 wide) | link `pont2` |
| `5` | « Range les piques » | x 46-47, row 25 | link `piques`, on, **timer 3 s**; reply « J'ai sorti les piques. C'est plus sûr, non ? » |
| `4` | « Sors les piques » | x 49-50, row 25 | link `piques`, off, **no timer**; reply « J'ai rangé les piques. Pour de bon : je n'ai pas mis de minuteur. » |
| `p` | spikes, up | x 51-60, row 25 | out unless `piques` |
| `f` | spikes, left, on L1's face | x 60, rows 23-24 | out unless `piques` (with `p`) |
| — | L1 | x 61-69, top 23 (3 over the spikes' floor); room up to row 16 | |
| `6`, `7` | « Écarte la scie » and its twin | x 68-69 row 22 (L1), x 73-74 row 19 (the pocket) | link `scie`, on, **timer 10 s** |
| `A` | saw, 2x2, on L2's lip | x 70-71, rows 18-19; up 4 into its slot while `scie` | speed 2 |
| — | L2 (the pocket) | x 70-78, top 20; 2 high (x 70-76), then open over x 77-78 | |
| `B` | saw, 2x2, inverted, on L3's lip | x 79-80, rows 15-16; up 3 into its slot (rows 12-13) while `scie` is off | speed 2 |
| — | the lip's ceiling | x 79-80, row 14: the lip is 2 high like the mouth, and B parks behind it (saws pass terrain) | |
| — | L3 | x 79-87, top 17; its mouth x 81-82 is 2 high; the corridor x 83-87 4 high (ceiling row 12, running on over the dip's left part) | |
| `m` / `M` | « Monte la plateforme » | x 86-87, row 16 | link `plateforme`, off, **timer 12 s** at 2-3 players (`m`), **16 s** at 4-5 (`M`, through `cells`) |
| `P` | platform, 3 wide | stowed x 85-87, top 13 (flush under the ceiling); out: x 90-92, top 14.5 | dx 5, dy 1.5, speed 3 |
| — | dip, chimney, ledge | dip x 88-92, floor top 19; chimney x 92 (1 wide) up to the ledge x 93-98, top 12, and the room above it | |
| `\|` | crate stops | x 89 and x 72, row 9 | |
| `8` | « Ouvre la trappe » (3 wide) | x 85-87, row 9 | link `trappe`, off, **timer 7 s** |
| `c` | crate | x 83, row 9 | need 3, weight 7 |
| `h` | trapdoor (gate, inverted: solid while `trappe`) | x 81-82, row 10, over a pit with `~` at row 12 | |
| `q` | heavy plate | x 73-75, row 10 | need 7 (more than any team: W is 3-6), link `prod` |
| `a` | « Lance les tests » | x 26-27, row 9 | link `tests`, on, **timer 7 s** |
| `i` | toggle plate, floating 2 up (a 1-high crawl under it) | x 24-25, row 8 | need 1, toggle, link `inter` |
| `9` | « Garde la porte » | x 29-30, row 9 | link `porte`, off, **timer 7 s**, power `prod&tests&inter` |
| `x` | spikes, up | x 16-21, row 9, in the 2-high run (x 13-22) | out unless `tests` |
| `w` | saw, 2x2 | x 14-15, rows 8-9; up 4 into its slot while `porte&!inter` | speed 2 |
| `K`, `D` | key, door | x 5, x 2 | |

No two terminals touch: a body between two adjacent terminals types the left one (reading order,
0.02 touch margin). The first beat-6 layout had them side by side, and Ruben's press there cancelled
the tests' session. The test pins at least one free cell between any two terminals.

Signs (hints only): « ↓ : demande à Claude », « Session expirée », « 3 s » (bridge and Range),
« Et l'inverse ? » (island), « Les tests », « Ça pique. », « La CI », « Une scie chasse l'autre »,
« Plateforme rangée » (in the dip, under where it comes out), « Le bac à sable », « Il faut du poids », « Mise en prod », « Pas de prod
sans tests ».

## Beats and the exact solution (bots)

Roles: R is Ruben and F0..F3 are the friends in seat order (chain F0-F1-...-R). "nb" is Ruben's rope
neighbour (the last friend), who types the friends' prompts and climbs on Ruben's head.

### 1. La démo (x 1-46, no death)

1. **Grille.** Ruben stands against `g`, nb at terminal 1 types « Ouvre la grille »: it opens.
   Ruben's own prompt there (« J'ai fermé la grille, comme demandé ») shows the inversion. A grille
   Ruben shuts from either side has a terminal on both sides (rule of Part 1), so a friend reopens it.
   The same prompt slides a saw across a display case over the start and puts its spikes away,
   behind glass: the campaign's first terminal-driven hazards, shown where nobody can be hurt
   (cross-level review).
2. **Session expirée.** The line forms at the near edge, Ruben in front and nb on terminal 3.
   « Déploie le pont » makes bridge 1 solid for 3 s, and everyone runs onto the island (bots: 1.8 s).
3. **On the island** a friend's « Replie le pont » does nothing (the bridge is folded). Ruben's
   deploys bridge 2 for 3 s (the sign only asks « Et l'inverse ? »), and everyone runs onto the
   landing.

The aha is that the session starts on the press, so the line forms first. Ruben's prompt during a
friend's session folds the bridge under the others. That is harmless here, and it prepares beat 2.

- A fall is never deadly: the dip is 7 deep with a floor. From dip 1 or from dip 2 (walking back under
  the island), the stairs at x 14-17 lead up through the one-way floor `o`. Whoever is up walks left
  into the start's corridor and hauls the next one up. `dipTrial` plays both falls to the island
  again, at 2-5 players (about 17-23 s).
- Why the dip is 7 deep: the far walls (the island's and the landing's) are then out of reach of a
  5-tower (6.6 + 0.3). The 4-high ceiling over the bridges caps towers at the edges (a 3-tower's top
  jumps 1.3), and the gaps are 8 wide (a lone jump is at most about 5.8).

### 2. Les tests (x 46-69, deadly)

Two terminals on the same link: « Range les piques » (3 s) and « Sors les piques » (no timer).

- **The obvious one is wrong.** A friend types « Range » because it says what the team wants. But
  the strip is 10 long and ends at a wall 3 high (L1), so a stack and a haul are needed. 3 s is
  never enough: the shortcut "a friend's « Range les piques » and a race to L1" dies at every size.
  Players can test this safely by typing with nobody on the spikes and watching the countdown.
- **The carry (closed in the review round).** A friend on Ruben's head touches terminal 5 and can
  type it from up there; Ruben then sprints the strip with the stack, the riders jump onto L1 and
  Ruben jumps at the wall's foot. Before the fix he hung against L1's face above the 0.45-deep floor
  strip when the 3 s ran out and was hauled up (2-4 players). Now spikes on L1's face (`f`, the same
  link) come out with the floor ones: whoever still hangs there dies. The shortcut "a tower carried
  to the wall on a friend's « Range les piques »" plays the review's jump points at every size, and
  the test keeps a control without the face spikes, where the carry gets onto L1 at 2-4.
- **The aha.** Ruben's « Sors les piques », inverted and untimed, puts them away for good. His reply
  says so: « Pour de bon : je n'ai pas mis de minuteur. »
- **Deadly variants.** Ruben's « Range » during a friend's session brings them out at once (cancel).
  A friend's « Sors » after Ruben's answer brings them out for good. Ruben's « Sors » during a
  friend's session changes nothing, so that session still runs out.
- **Bots.** Ruben types « Sors ». Everyone crosses to the wall, nb climbs on Ruben's head, jumps onto
  L1 and walks right, and the others are hauled (they jump at the wall's foot). nb ends right of
  Ruben, deepest.

### 3. La CI · une scie chasse l'autre (x 61-82, deadly)

« Écarte la scie » (10 s) sends saw A (on L2's lip) up into its slot and brings saw B (inverted, on
L3's lip) down. When the session expires, A comes back down behind the team and B goes up.

- **Stack first, type second.** nb climbs on Ruben's head (from the right), Ruben carries him to L2's
  wall, and nb types terminal 6 from up there. As soon as A has risen (0.8 s at speed 2), nb jumps
  onto L2 and walks into the pocket, hauling Ruben and the others.
- **Then wait.** The session expires (the bots wait 8.6 s at 2 players and 6.2 s at 5). A is back
  over the lip and B is up, so the stack in the pocket's tall end (x 77-78) gets nb onto L3, and the
  haul follows.
- Both lips have a 2-high ceiling, so no jump goes over a saw. The pocket is 2 high, so no tower
  there. Parked up, B sits behind L3's lip ceiling (row 14): its safe state is safe. Before the
  review round its slot was open over the lip and a full hop there reached it (head 13.1, B's
  underside 13.9), also for hauled players pressing jump; the test hops at x 79.4-80.6, alone and
  from Ruben's head, and fails without that ceiling.
- **Twin 7.** At 2 players, if the session runs out with only Ruben still on L1, Ruben's own press at
  6 does nothing (« Écarte » inverted is "off", already off). The friend in the pocket restarts it at
  the twin 7 (test).
- **Deadly.** A session expiring with someone on L2's lip (A comes down). Ruben's prompt at 6 or 7
  during the session cancels it, bringing A down at once (deadly on the lip). It also sends B up early:
  with everyone in the pocket, that is a faster route than waiting. It is derived from the engine's
  cancel rule and not played by the bots. Typing again while someone climbs to L3 brings B down.

### 4. La plateforme (x 83-98, no death)

The old level's best beat, now with a session: the platform is stowed flush under L3's ceiling.

- **The aha.** « Monte la plateforme » is already true for a friend, so only Ruben's inverted prompt
  brings it down and out over the dip (« Plateforme rangée »), for 12 s at 2-3 players and 16 s at
  4-5 (the review: at 1.5x the bots' pace the 5-player climb needed more than 12 s).
- **The climb goes in rope order from Ruben's end.** Each one hops from the corridor's end onto the
  platform's left third. The one before him steps into the chimney (the platform's right third) and
  jumps onto the ledge. Then the ledge leads onto the upper floor (2 up, to the left).
- The bots first swap Ruben and nb at the corridor's end (nb hops back over him), because starting
  with a mid-chain climber leaves two rope neighbours below him (they hold him off the platform's
  middle at 3+ players).
- **Times.** The climb takes 2.8 s at 2 players and 7.5 s at 5, plus the 1.8 s roll-out, out of 12 s
  (2-3) or 16 s (4-5).
- **When the session expires**, the platform goes back up. The ceiling stops a rider's head, the
  platform slides away under him, and he drops into the dip (2 deep). Ruben hops out and types again
  (recovery).
- The geometry is the old one, proven against towers, moved by (+67, +5).

### 5. Le bac à sable (x 72-89, deadly)

The trapdoor over the deadly pit is open by default (an inverted gate).

- **The aha.** « Ouvre la trappe », typed by Ruben, shuts it for 7 s, which holds the crate as it
  crosses.
- **The push.** The whole line stands behind the crate. Terminal 8 is 3 wide so that Ruben stands
  on it wherever he is in the line (the line on the upper floor runs F0..F(n-3), nb, Ruben, because
  the climb reversed it). Ruben types, and the whole line pushes the crate (need 3) over the trapdoor
  onto the plate q (4.5 s). The whole line crosses with it, because at 4-5 players the rope does not
  let Ruben's neighbour stay behind the trapdoor.
- **Crate and plate.** The crate weighs 7 and q needs 7, more than any team. So the crate, not the
  team, powers Ruben's last terminal, and q sits 40 cells from it.
- **Mistakes.** Pushed over the open trapdoor, the crate falls, touches `~` and goes home (recovery).
  A pusher on the trapdoor when the session ends dies.

### 6. La mise en prod (x 2-36, deadly)

Terminal 9 « Garde la porte » (Ruben's, 7 s) answers only on `prod&tests&inter`. The big saw leaves
the 2-high run only on `porte&!inter`.

1. nb types « Lance les tests » (7 s): the run's spikes go away.
2. nb jumps onto the floating toggle: on.
3. Ruben types « Garde la porte »: the session starts.
4. nb jumps on the toggle again: off. The saw rises (speed 2).
5. Everyone runs over the spikes and past the saw before the tests' session ends; the key and the
   door are past it.

At 2 players nb on the toggle and Ruben at 9 are 4.5 apart along the rope; the others wait under the
toggle (a crawl). The bots take 3.7 s for the run.

- **The aha.** The toggle must be on to type and off to pass, and a toggle stays as you leave it.
  "Pas de prod sans tests": the tests must be running when Ruben types, and they are the first
  session to run out.
- The toggle floats 2 up over a 1-high crawl. Runners pass under it and never flip it; landing on it
  flips it (test).
- The spikes reach the saw's lane, so nobody can stand between the two. Someone caught there dies
  (a restart) rather than being shut out, and the whole run, 8.8 cells, is wider than a rope link,
  so the team cannot be split across it. That is why there is no twin terminal past the saw.

### Bot times (checker)

| Players | Total | 1 démo | 2 tests | 3 CI | 4 plateforme | 5 bac à sable | 6 prod |
|---|---|---|---|---|---|---|---|
| 2 | 52.6 s | 6.8 | 4.1 | 16.0 | 5.4 | 8.3 | 11.9 |
| 3 | 55.4 s | 6.7 | 4.3 | 17.2 | 7.0 | 8.3 | 12.1 |
| 4 | 58.4 s | 6.5 | 5.0 | 17.8 | 8.6 | 8.3 | 12.2 |
| 5 | 61.9 s | 6.5 | 6.2 | 18.5 | 10.0 | 8.3 | 12.2 |

**Below the 80-110 s target**: see Open issues. The bots know every prompt and type at once. A first
human team discovers the inversion, the timers, the untimed « Sors », the expiring sessions and the
toggle logic, mostly by testing safely, and some by dying.

## Variants by team size

One thing changes with the team size: the platform's terminal (`m`, 12 s, at 2-3 players; `M`,
16 s, at 4-5). Timers are sized for 5 players, and the whole solution still finishes when played 1.5
times as slow (bots.ts `paced`): 72.2 / 76.5 / 81.2 / 87.1 s at 2 / 3 / 4 / 5 players (test at 2 and
5). At 1.75x the run of beat 6 and the 5-player bridges fail. The margins at the bots' pace:
- bridges: 1.8 s used of 3;
- the saw session: 5.7 s used at 5 players to be in the pocket, of 10;
- the platform: about 9.3 s used of 16 at 5 players;
- the crate: 4.5 s used of 7;
- the run: about 5 s used of the tests' 7.

The crate needs 3: Ruben and a friend at 2 players, or any three at 5. The plate (7) and the
platform climb are the same at every size.

## Shortcuts (all fail in their ATTEMPT phase at 2, 3, 4, 5)

| Shortcut | Why it fails |
|---|---|
| a running jump over the first gap | 8 wide; Ruben lands in the dip |
| a tower at the near edge, leaning out over the gap | the 4-high ceiling: no 3rd level stands, a 2-tower's top falls short into the dip |
| a friend types « Replie le pont » | it stays folded; he walks into the dip |
| a friend's « Range les piques » and a race to L1 | the spikes come back while someone is on them (death at every size) |
| a tower carried to the wall on a friend's « Range les piques » (review) | the face spikes come back with the floor ones and kill whoever still hangs on L1's face (every size; control without them: gets through at 2-4) |
| a tower at the landing's end, over the spikes | the 4-high ceiling; a 2-tower's top lands on the spikes |
| onto L2 without the prompt | saw A at home over the lip kills the jumper |
| a tower on L1 over saw A | the top dies on A (2 players); placed stacks of 4-5, leaning and steering, never get a top into the pocket (test) |
| onto L3 while saw B is down | B kills the jumper |
| a friend types « Monte la plateforme » | it stays stowed; he drops into the dip |
| a tower in the dip / at the corridor's end, leaning into the chimney | placed stacks of 4-5 top out at 0.3+ under the ledge (test, the old proof moved) |
| the crate pushed over the open trapdoor | it falls into the pit and goes home |
| the prod without the crate on the plate | « Garde la porte » has no power |
| Ruben types before the toggle is on | no power |
| the toggle left on | the saw stays down; the runners die on it |
| a friend types « Garde la porte » | as written: "off", nothing |

### Accepted

- **One across the first bridge, the rest hauled.** Someone across a bridge can haul a friend who
  fell and hangs below the lip, at 2 players. The timer still teaches.
- **Ruben cancels the saw session early** from the pocket's twin, once everyone is in. That is
  faster and risky, and it follows from the engine's cancel rule.
- **Two friends push the crate at 3+ players** while Ruben only types (need 3 counts any row).

## Deadly moments (5, none in beat 1 or 4)

1. The spikes of Les tests (the floor strip and L1's face): a friend's 3 s session runs out, or
   Ruben's « Range » cancels it.
2. Saw A coming back over L2's lip (the session expires, or Ruben cancels it).
3. Saw B coming down over L3's lip (typing again while someone climbs). Parked up, it cannot be
   reached from the lip.
4. The trapdoor's pit: the session ends with a pusher on it.
5. The run of La mise en prod: the tests' spikes (their session ends) and the big saw (the porte
   session ends or the toggle is jumped on).

## Ruben's active moments

- His inverted prompt deploys bridge 2.
- He types « Sors les piques », the key of beat 2, and he is the base of three stacks.
- He brings the platform down and climbs first.
- He shuts the trapdoor and pushes.
- He types « Garde la porte ».

He is never parked on a plate.

## Communication moments

- « Tout le monde au bord avant de taper ! » at every timed terminal.
- « Ruben, tape « Sors » ! ».
- « Attends que la session expire » in the pocket.
- « Saute sur l'interrupteur… encore ! » and the run's « Go ! » in beat 6.

## Recoveries (all finish at 2-5, `coopLevels.test.ts`)

| Recovery | Times (2 / 3 / 4 / 5) |
|---|---|
| Ruben shuts g from its far side (he types the twin 2; nb, still at 1, reopens it) | 55.9 / 58.8 / 62.5 / 64.9 s |
| the saw session runs out before the climb (nb, on Ruben's head, types again) | 64.6 / 67.5 / 70.5 / 73.9 s |
| the platform goes back up under Ruben (he drops into the dip, hops out, types again) | 66.5 / 69.3 / 72.3 / 75.7 s |
| the crate pushed into the pit (it goes home; the right way) | 53.6 / 56.5 / 59.5 / 62.9 s |
| Ruben types before the toggle (no power; toggle on, again) | 53.1 / 56.0 / 59.0 / 62.4 s |
| the toggle left on: both sessions run out, everything again | 60.2 / 63.0 / 66.0 / 69.5 s |

The bridge falls are proven by `dipTrial` (first and second bridge, to the island again, 2-5
players, in the test file) rather than as recoveries. After a trip through the dip, two middle
friends of a 4-5 player line can come out swapped. The bots' route, written for one order, cannot
then pass each other on the narrow shelf. Humans just hop over one another.

## Probes

- **Idle teams.** The solution was cut at every phase boundary (198 cuts over 2-5 players), then
  nobody touched anything for 30 s: 0 deaths. At 2 players nothing moves at the end. At 3-5 players
  the cuts during the platform climb keep moving for a while (the 12 s session ends, the platform
  goes up, riders drop and idle anchors on the ledge slide into the chimney). With 200 s of idle all
  66 of those cuts come to rest, with 0 deaths (the dip is 2 deep).
- **Placed towers** (test).
  - At the platform: stacks of 4-5 in the dip and at the corridor's end, leaning 0.35-0.78 a level,
    the top steering right. Best feet 12.3 or lower, never on the ledge.
  - On L1: stacks of 4-5 leaning 0 to -0.6, the top steering after 0-0.25 s. Never alive in the
    pocket.
- **Timers at their worst for 5 players**: see Variants. The tightest is the run of beat 6, with
  about 2 s to spare for the bots.
- **Browser**: screenshots of this worktree's build after the merge (the review fix round; signs,
  the display case, saw B in its slot behind the lip's ceiling). **Not done**: random play.

## Review fix round (2026-12-01)

Fixed from the independent review:
- the carried « Range » (face spikes, new shortcut, control in the test);
- saw B's parked state reachable from L3's lip (the lip's ceiling, test);
- the platform's session at 1.5x pace for 5 players (12 / 16 s per size; the pace test);
- « À toi, Ruben ? » named the typist, now « Et l'inverse ? »;
- « Plateforme rangée » crossed a wall and sat in the corridor's name-label zone, now in the dip;
- the safe showing of terminal-driven hazards (the display case).

Signs checked on screenshots of this worktree's build (`?coopLocal=5&level=coop08`, spawns 1, 30,
36, 62, 66, 93).

Not changed: the review's low note that most terminal puzzles resolve as "Ruben types the opposite
prompt". Beats 2, 3 and 6 add a timer twist, an order or a toggle on top.

## Open issues

1. **Bot time is 52.6 s at 2 players, against the 80-110 s target** (72.2 s at the 1.5x human
   pace). The level has six beats and five timed mechanics, and
   most of its human time is reasoning the bots skip. Getting to 80 s would mean padding: longer
   walks, or waits of several seconds per beat.
2. **The crate's return home ignores bodies (engine).** A crate that touches `~` teleports home even
   if a body stands there, and the trapdoor's pushers stand exactly there. It stays inside the two
   front pushers until they walk out; they can, and the recovery finishes. A rack crate waits for a
   free home but would also leave the plate after its delay. An engine fix would be for plain
   crates to wait like racks.
3. **The near floor over the dip is a solid 1-thick shelf.** A friend hanging under it while the
   others walk right, towards the bridge, is pressed against its underside. Walking back left
   (towards the stairs) frees him. Making the whole shelf one-way removed that but scrambled the
   line coming out, so it was reverted.

## Deviations from the brief

- Six beats (the démo merges the grille and the bridges).
- The old double terminal is gone. Its « 3, 2, 1, Entrée ! » moment is replaced by the timed relay of
  beat 6.
