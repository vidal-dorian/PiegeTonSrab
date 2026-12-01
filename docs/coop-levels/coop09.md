# coop09 · Les Partiels

> « J'ai révisé… la muscu. »

Files: `packages/shared/src/coop/levels/coop09.ts` (the level),
`packages/shared/src/coop/levels/coop09.solution.ts` (bot solution, shortcuts, recoveries, `parts`
for probes), `packages/client/src/coop/coop09Partiels.test.ts` (the wall, the cue, the title, the
catapult's two terminals, its re-arm and lid, the countdown window, the small-team shortcuts), and
`packages/client/src/coop/coopProps.test.ts` ("a guided bar": the crate `rack` alone). Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop09`.

## Idea

« On sait tout faire : maintenant, vite. » Five sequences the semester taught, one after the other,
each 10 s at most once known: the relay (plates), the step stool (a crate), the catapult (a seesaw,
released from two terminals at once, its barbell back on the rack after a miss), the A/B staircase (a switch and shelves), the fragile floor (Ruben hauled past it). The DEADLINE wall
comes from the left: it waits 3 s while the camera shows the whole route, then walks at 1.1 cells/s,
so that a team that knows the level and replays it in 60 s (the rules' upper bound) makes it. Ruben spawns at the back of the line: the closest to the wall,
« le boulet ». Bonus title: « Le Redoublant ».

## Map

88 x 21. Rows are y (top 0), x left to right; "floor top 16" means feet at y 16.

```
          111111111122222222223333333333444444444455555555556666666666777777777788888888
0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567
########################################################################################   5
#####################............#####...###############################################   6
#####################............###..b..###############################################   7
#####################............###..a..###############################################   8
#####################............###.K...###############################################   9
#####################............###uu.........s.....................xx...........D.####  10
#####################............#####............................................D.####  11
#####################............................24567777777#########hhh################  12
#.............g.....................t..........38....9......#########...################  13
#.............g................#######l........111111.......#########...################  14
#.............g.............##########..y......#^^^^^^^^^^^^############################  15
#.............g.............##########vvv###############################################  16
#.............g........c....############################################################  17
#.S...........g........c...^############################################################  18
##########pp#####qqqq###################################################################  19
########################################################################################  20
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `S` | spawn | x 2-6, floor top 19 | Ruben at x 2, F0 rightmost (`rubenSpawnsLeft`) |
| `p` / `g` / `q` | plate / gate / plate | p x 10-11, g x 14 (rows 13-18, full height), q x 17-20 | link `relais`, need 1 |
| `c` | the PC tower | x 23, rows 17-18 | crate, need 2 |
| — | the ledge | x 28+, floor top 15 (4 over the corridor) | |
| — | the catapult's corridor | x 33-37, floor top 14, 2 high (rows 12-13) | one step up at x 31 |
| `v` | seesaw | x 38-40, row 16, two under the corridor (near pad 38, cap 39, far pad 40) | travel 0.6: pads 15.4 to 16.6, cap 16 |
| `a` / `b` | gate (the rack) / the barbell | (38, 8) / (38, 7) | gate on link `barre`; barbell: crate need 2, weight 2, `rack` on `barre` after 1.5 s (a guided bar: back on its rack 1.5 s after it dropped) |
| `t` (`z` at 2) | terminal « Lâche la barre » (2 players: « Garde la barre », set off: Ruben does it the other way round) | (36, 13): in the corridor, a cell short of its end | link `barre`, set on, `together` `barre`; reached with the centre at most 37.4 |
| `y` | terminal « Lâche la barre » | (40, 15): over the far pad | link `barre`, set on, `together` `barre` |
| `K` | key | (37, 9), on the ledge x 36-37 (top 10) over the corridor's end | |
| `u` | plate « la copie » | x 36-37, row 10 (the key's ledge) | need 1, latch, link `copie` |
| `l` | lid, gate | (38, 14), over the near pad, level with the corridor | inverted on `copie`: shuts once the flyer has landed |
| `s` | switch | (47, 10) | the level's only switch |
| `1` | S1, shelf A | x 47-52, top 14 | |
| `3`, `8` | S2h, shelves B | (47, 13), (48, 13): one lower, over Ruben's spot | spareHeads |
| `2`, `4`, `5`, `6`, `7` | S2, shelves B | x 49, 50, 51, 52 one each, then x 53-59, top 12 | spareHeads |
| `9` | S1's guard rail, shelf A (traps, 2026-12-01) | (53, 13): S1's right end, a body high | a thing, so the rope passes through it |
| `^` | the spike bed under the staircase (traps) | x 48-59, row 15 (deadly from 15.55): 1.55 under S1's top, 3.55 under S2's | the pit under S2 filled up to 16 (it was floor top 17, 5 under the tunnel) |
| — | the block under S1's left end (traps) | (47, 15) | plugs the 1-high crawl under S1 from the approach |
| `^` | spikes at the ledge's foot (traps) | (27, 18), the PC tower's end spot | the pushed PC tower covers them |
| — | the tunnel | x 60-83, floor top 12, 2 high (rows 10-11) | |
| `h` | fragile bridge | x 69-71, row 12 | breaks under 2 |
| `x` | spikes on the tunnel's ceiling (traps) | x 69-70, row 10 (pointing down, deadly from 10 to 10.45) | over the bridge's first two cells |
| — | the pit under it | x 69-71, floor top 15 (3 deep) | |
| `D` | door | x 82, rows 10-11: 10 cells past the bridge's pit | |
| deadline | the wall | x0 0, delay 3 s | speed 1.1 cells/s at every size |

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Here F0 walks in front
and Ruben at the back.

### 0. Le parcours (3 s)

The wall waits 3 s at the left edge. Meanwhile the camera pulls out over the whole level (the route,
`deadlineCue.ts`) and the HUD counts « Deadline dans 3, 2, 1 », then « DEADLINE ! ». The camera is
back on the group 0.8 s before the wall moves. Every attempt starts this way.

### 1. Le relais (x 1-21, no death)

F0 stops at gate g, the one behind him steps on plate p (3 cells short of it, so nobody opens it and
runs through alone), F0 goes through onto plate q and holds it, the others come through, the one on
p last. 4 s.

### 2. Le marchepied (x 21-31; since 2026-12-01 spikes at the ledge's foot)

The PC tower `c` needs 2 pushers: the line pushes it in a row against the ledge (4 high): two
friends, or F0 with Ruben pushing behind him at 2 players (« Ruben pousse comme deux »). Then each one
hops onto it (2) and onto the ledge (2 more). 4.5-7.5 s.

### 3. La catapulte (x 31-40, no death)

Everyone steps up into the 2-high corridor. F0 walks off its end into the well, onto the near pad,
low-hops over the cap onto the far pad (two under the corridor: a slot 0.6 deep between the cap and
the staircase's floor) and holds ←. His neighbour (Ruben at 2 players, F1 from 3) stands at the
corridor's terminal, a cell short of its end; the others behind him. « Ensemble ! »: both press ↓ at
their terminals (F0 at the one over his pad), within 1 s of each other in either order. The gate
under the barbell opens, the barbell falls 7.4 onto the raised near pad and throws F0 up (8, the cap);
the rope from the neighbour, high in the corridor, swings F0 round the corridor's corner onto the
key's ledge (x 36-37, top 10; his feet top at 9.2-9.5).

The barbell is a guided bar (the gym's cable machine; crate `rack`): 1.5 s after it left its rack,
wherever it is (on the pad, on a head, thrown again), the terminals' latch goes off, the gate a shuts
and the barbell is back on it (« CLONK ! », and Claude: « La barre est remontée : on réessaie,
ensemble ! » before the key). A miss costs the 1.5 s, getting back to the spots and a second
« Ensemble ! »: 2-6 s, never a restart. The rack is one row above a head on the key's ledge, so the
shut gate never walls the flyer in there.

F0 lands on the plate u (« la copie », latched): the lid l shuts over the near pad, level with the
corridor (never on anyone). By then the barbell is on its way back up: a landing on the raised far
pad (F0 coming down from the ledge, a friend hopping the seesaw) throws nothing. F0 walks off the
ledge under the rack onto the lid and down past the seesaw; the others walk out of the corridor on
the lid. 3.7-4.6 s.

- Why terminals (the first skeptic's wave): the barbell used to drop when the neighbour jumped into
  a switch over the corridor's end. A body stands on that end up to centre 38.4, 0.8 of it over the
  barbell's column: jumping from there (or drifting right, on the move, or pulled by the rope as F0
  landed) put the barbell on his head. Now the corridor's terminal is reached only with the centre at
  most 37.4 (his right edge 0.2 short of the column), pressing ↓ moves nobody, and a press needs the
  partner's within 1 s.
- Why the rack (the second skeptic's wave): with one barbell, an anchor who kept → for 0.025-0.1 s
  after pressing, a teammate pressing for an anchor standing at the edge, or F0 pressing from the cap
  still lost it for good, and at 2 players Ruben had no spot further from the losing band. The
  anchor must stand by the barbell's column to hold the swing, so no geometry keeps a hurried body out
  of it: the cause was the single use, and a miss now re-arms. Every case below was played through
  the miss, the ordinary retry and the rest of the level, the wall on (`d/fum.mts`).
- Every spot (`term.mts`, `coop09Partiels.test.ts`): the neighbour standing still anywhere from
  36.6 to 37.3 (37.4 at 3-4 players): the key, at 2-5 players; from 37.4-37.45 to 38.3 he does not
  reach the terminal and the barbell stays on its gate. Left of 36.6 the rope to F0 drags him to 36.8
  within a second (`drag.mts`); further left F0 dangles above his pad.
- The window (`term.mts`, pinned at -0.9 / -0.3 / 0 / 0.3 / 0.9 and 1.1): the key with the
  neighbour pressing up to 0.9 s before or after F0, at 2-5 players. 1.1 s apart, nothing happens
  (the first press timed out: « Il faut valider les deux terminaux en même temps. »); they press again.
  Swept from 3 s before to 3 s after with the retry (`fum.mts window`): the key every time, at most
  5.7 s lost (2-5 players).
- Hurried (`termrun.mts`, `first.mts`, `fum.mts termrun|first`): pressing ↓ on the move and letting
  go of → there: the key from every press spot. Keeping → 0.025-0.4 s after the press (pressing
  second, or first and then stepping → while the partner is slow): the barbell on the anchor's head
  from most spots (or, from 0.4 s, the anchor off the corridor's end with it and F0 thrown back into
  the corridor); back on the rack 1.5 s later, and the retry takes the key at every spot and size:
  2.1-5.5 s lost at bot pace, 2.5-6.5 s at x1.25, the wall's least margin 6.5 s (x1.25, 4 players).
  `coop09Partiels.test.ts` pins → kept 0-0.2 s at 2-5 players (the key within 5 s of the first press,
  the barbell back after 1.5 s).
- A teammate pressing for the anchor at the edge (3-5 players, `third.mts`): the barbell on the
  anchor's head, re-armed, the key: 1.1-4.2 s lost.
- F0: he holds ← from at most 0.6 s after the release (`steer2.mts`); no input, →, or ← from 0.8 s:
  he comes down beside the ledge, the barbell re-arms, he walks back into the slot: 3.9-5.3 s lost
  (`fum.mts steer`). From the cap (centre 39.6-40.4, still touching the pad's terminal) the barbell
  drops onto the empty pad and re-arms: 2.7-5.8 s lost (`fum.mts termf0`; recovery "the barbell
  dropped from the cap"). From the staircase's floor right of the slot (40.6-41.4) holding ←, the key.
- Fumbling (`fum.mts fumble`, 60 seeds per size: the anchor at a random spot making random short
  moves and presses for 5 s, F0 pressing once at random): every run that keeps the line order wins,
  at most 10.4 s lost at bot pace, the wall's least margin 2.1 s at x1.25 (2 players). The terminals
  do nothing alone: no early drop by one player.

### 4. L'escalier A/B (x 41-60; since 2026-12-01 over a spike bed: the countdown is deadly)

Down to the staircase floor (16). One by one onto S1 (A, 2 up) from its left end, the ones up
shuffling right; Ruben, last, stands at its left end under the switch s. « 3, 2, 1, saute ! »:
everyone jumps at once; Ruben's head hits s at the top of his jump (A to B): S1 goes, S2 (B, 2 higher)
appears under the others, S2h (one lower) under Ruben, whose jump the switch cut short. They walk on
along S2 (over the pit) into the tunnel. 3.2-6.0 s, and 2.5-2.9 s along S2 to the bridge (counted with
beat 5 below).

- Window: the others may jump from 0.35 s before Ruben (0.45 s at 2 players) to 0.25 s after him
  (`sweep.mts`; `coop09Partiels.test.ts` pins -0.3 / 0 / +0.25 passing, -0.5 / +0.35 failing).
- S2 is one shelf per landing column (and S2h two), each waiting for the head under it: a late jumper
  drops alone and the others land. Until 2026-12-01 he dropped onto the floor (16), a recovery (Ruben
  jumped again on S2h, everyone back down, the countdown again); now the floor under S1 and S2 is a
  spike bed and he dies there (shortcut "a late jumper at the countdown", see "Traps"). Someone over
  S2's pit when S2 goes (Ruben jumping again under s) dies there too, instead of landing on a floor
  at 17 and being hauled up the tunnel's wall.

### 5. Le pont fragile (x 60-83; since 2026-12-01 spikes on the ceiling over the bridge)

The tunnel is 2 high: nobody jumps the bridge's 3 cells (a bonked jump covers about 2). The friends
cross the fragile bridge h one at a time (two friends weigh 2: it gives), F0 first, each one waiting at
its end until the one ahead is off it. Ruben, last, steps on: it breaks and he drops into the pit
under it (3 deep, floored: he lands standing). The friends walk on and haul him up its far wall
(« Remonte-le, vite ! », 1.2 cells/s), with 10 cells of tunnel behind the lip (the rules ask 7.9 at
5 players). Then the door: F0, at the front, carries the key. 8.3-9.7 s with the walk along S2 and to
the door (the bridge and the haul alone: 4.0-5.8 s).

- Ruben on the bridge with the friend in front of him (walking together, or Ruben in front): it
  gives under both, and they land in the pit. The friend climbs onto Ruben's head and jumps out on
  the far side (feet 11.1 at the top, the lip at 12; alone, a friend tops at exactly 12.0 and stays
  in), then hauls him. At 2 players nobody is left above, and this is the way on (recovery "Ruben on
  the fragile bridge behind the last friend", played at 2-5; with Ruben in front, `ruben_first.mts`:
  F0 drops in after him and climbs out the same way, feet 11.1).
- Two friends on the bridge together: it gives, they land in the pit (no death); a 2-tower climbs its
  3 (the top's feet 11.1), or the one(s) across haul them up.
- Ruben jumping the bridge: since 2026-12-01 his head meets the spikes on the tunnel's ceiling over
  its first two cells and he dies (shortcut "Ruben leaps the fragile bridge"); before, he fell short
  into the pit and dragged the friend at its far end in with him. Any jump from the queue's end onto
  the bridge dies the same way; walking under the spikes is safe (a head 0.75 under their points).

### Bot times (checker, deadline on)

| Players | Total | 1 relais | 2 marchepied | 3 catapulte | 4 escalier | 5 S2, pont + porte |
|---|---|---|---|---|---|---|
| 2 | 23.8 s | 4.3 s | 4.5 s | 3.7 s | 3.2 s | 8.3 s |
| 3 | 26.4 s | 4.1 s | 5.6 s | 4.1 s | 4.1 s | 8.7 s |
| 4 | 29.2 s | 4.0 s | 6.5 s | 4.6 s | 5.1 s | 9.2 s |
| 5 | 31.4 s | 3.9 s | 7.5 s | 4.5 s | 6.0 s | 9.7 s |

The bots know every countdown. A team that knows the level should take 40-60 s (the rules: 45-60 s).
Before the skeptic's wave beat 5 took 10.1 s at 5 players (the door was 3 cells further).

## The wall

The rules (docs/coop-levels.md) replay a known level in 45 to 60 s: the wall lets a 60 s replay
through at every size, and catches a team about 5 % slower. `paced()` (bots.ts) plays the solution
once to time each phase, then precedes every phase with a pause where nobody moves, (factor - 1)
times as long (the hesitations spread over the level). The margin is the time the wall would still
need to reach the last body (always Ruben, at the back), its lowest value after the first 6 s.

| Players | Bots | x1.25 | x1.5 | x2 | 45 s in all | 60 s in all | 63 s in all |
|---|---|---|---|---|---|---|---|
| 2 | 23.8 s, margin 18.7 s | 29.8 s, 14.8 s | 35.7 s, 11.6 s | 47.6 s, 7.6 s | x1.89, 8.5 s | x2.52, 2.2 s | x2.65, caught |
| 3 | 26.3 s, 17.7 s | 32.9 s, 15.2 s | 39.5 s, 12.2 s | 52.6 s, 5.2 s | x1.71, 6.7 s | x2.28, 2.0 s | x2.39, caught |
| 4 | 29.1 s, 16.7 s | 36.4 s, 14.4 s | 43.6 s, 11.5 s | 58.2 s, 3.3 s | x1.55, 10.8 s | x2.06, 1.9 s | x2.16, caught |
| 5 | 31.4 s, 15.9 s | 39.2 s, 13.4 s | 46.9 s, 9.5 s | 62.6 s, 0.05 s | x1.43, 10.6 s | x1.91, 2.2 s | x2.01, caught |

The speed is set per team size from the bots' times: for each size, the 60 s replay paced from that
size's own bot phases survives a wall of at most 1.160 / 1.154 / 1.151 / 1.159 cells/s (2 / 3 / 4 / 5
players, `wall2.mts`), and the speed is that less about 2 s of slack: 1.1 at each size (the four
values agree because the wall chases the trailing body over the same route; what differs between
sizes is how much of the 60 s is hesitation). It is as fast as the 60 s rule allows: a known team
taking 63 s is caught at every size. A per-size speed scaled from the bot times instead (the first
version's 1.65 / 1.45 / 1.3 / 1.2, for a run 75 % slower than the bots, 44-57 s) caught a known team
at 46-60 s at 2 players (critic). The tightest moment of a slow run is the bridge and the haul,
about 44 s in. `coop09Partiels.test.ts` pins the speed, the bots over 8 s, x1.25 over 6 s and the
60 s pace over 0.5 s. A team that does nothing is caught a little after the 3 s wait, Ruben first.

## « Le Redoublant » (titles.ts)

The level's bonus title, shown on top of the four usual ones (only in a level with a deadline):

- the one the wall caught most often over every attempt, with the count (« rattrapé 2 fois par la
  deadline »; ties share);
- if it never caught anyone, the last one through the door in the winning attempt, with how long the
  wall would still have taken to reach him (« rendu 2,4 s avant la deadline »). With the line as it
  walks, that is usually Ruben.

The world counts deadline deaths per body and times the last one in (`CoopStats.deadline`, `lastIn`,
`lastInMargin`; bookkeeping only, not saved or hashed). A catch by the wall counts there alone: not
also as a death of the victim's own or one caused by someone, so it never gives « Le Boulet » (or
« Le Traître ») with « Le Redoublant » for the same death (critic; pinned with an idle team). The end card lists it like any title
(checked in the browser with five titles).

## Heights, windows and margins

| Spot | Height | Reached by | Why not otherwise |
|---|---|---|---|
| The ledge after the PC tower | 4 over the corridor | the PC tower (2) then a hop (2) | a 2-tower tops at 3.9 (shortcut, 2 players); a 3-tower reaches it from 3 (accepted) |
| The key's ledge | top 10, 6 over the cap | the catapult's swing | over the well, before the key, the highest thing to stand on is the cap (16; the dropped barbell, top 15.6, is back on its rack 1.5 s later): a 3-tower tops at feet 11.2 (shortcuts at 2-3); a tower on a pad weighs it down (16.6); from the corridor nobody jumps that high (2 high); Ruben running off the corridor's end gives a full throw, but at 2 players the anchor is then in the well (F0 tops at 11.07, shortcut) |
| S2 / S2h | 4 / 3 over the floor | the countdown | S1 to the tunnel is 8 cells (shortcut); the roof caps a 2-tower on S1 (shortcut) |
| The spike bed under S1 / S2 (since 2026-12-01) | 1.55 / 3.55 under their tops | nobody: whoever falls in dies | the rope never holds a faller over it (shelves do not wrap it, the guard rail is a shelf) |
| The fragile bridge | 3 cells in a 2-high tunnel | one friend at a time | a bonked jump covers about 2 (shortcut) |
| The bridge's pit | 3 deep | a haul, or a friend from Ruben's head (11.1) | a friend alone tops at 12.0 |

Catapult: launch 8 (cap; the barbell falls 7.4 with weight 2, from the gate a onto the raised near pad
at 15.4); the flyer's feet top at 9.2-9.5, held by the anchor's rope round the corridor's corner.
Longest links in the bot runs: 5.400-5.401 (the flyer at the top of the swing, 2-5 players).

## Variants by team size

- 2 players: Ruben is the plate p's holder, the PC tower's second pusher and the catapult's anchor; his
  terminal in the corridor reads « Garde la barre » (set off: Ruben does it the other way round, so his
  ↓ lets the barbell go, and Claude says so); the countdown is F0 and Ruben; F0 alone hauls him.
- 3+ players: F1 holds p, anchors the catapult and presses the corridor's terminal (« Lâche la
  barre »); the others queue in the corridor; more friends to cross the bridge one by one, more
  haulers. (Ruben at that terminal from 3 players would set the link off before F0's sets it on: the
  terminals of a `together` group apply in map order, the corridor's first; the barbell drops all the
  same.)
- The wall walks at the same speed at every size (above). Only the corridor's terminal depends on
  the team size (`cells`).

## Shortcuts

Each shortcut in `coop09.solution.ts` plays the solution up to the beat it tries to skip, then an
`ATTEMPT` phase, then what would finish the level. `shortcuts` fail at 2, 3, 4 and 5 players in their
`ATTEMPT` phase (`coopLevels.test.ts`); `smallTeamShortcuts` at the sizes the bots can set them up
(`coop09Partiels.test.ts`).

| Shortcut | What the bots try | Why it fails |
|---|---|---|
| the relay without plate q | everyone but Ruben through and on, nobody on q; Ruben leaves p and runs | the gate shuts 0.15 s after p is free; 3 cells take 0.43 s |
| a 2-tower at the ledge instead of the PC tower (2 players) | over the PC tower, F0 on Ruben's head near the ledge's foot (short of its spikes) | the top rises to 3.9, the ledge is 4; since 2026-12-01 he falls back onto the spikes and dies |
| a tower in the well for the key (2-3 players) | a 2-tower / 3-tower on the far pad, Ruben the base, the top jumps for the ledge | Ruben sinks the pad (16.6): feet 11.8 at best (a tower on the cap, 11.2) |
| the barbell dropped on purpose, then a tower on it (2-3 players) | F0 presses his terminal from the cap with nobody on the pad, his neighbour the corridor's; Ruben goes for the dropped barbell, the friends climb from the cap, the top jumps for the ledge | the barbell is back on its rack 1.5 s after the drop, before Ruben is on it: the tower stands on the near pad, which Ruben sinks (16.6): feet 12.7 (2-tower), 11.8 (3-tower); the ledge is at 10 |
| Ruben jumps onto the seesaw instead of the barbell (2 players) | Ruben runs off the corridor's end and jumps in the coyote time onto the raised near pad | it throws (8), but F0's rope is held from the well: feet 11.07 |
| a jump from S1 straight to the tunnel | F0 runs along S1 and leaps | 8 cells, 2 up: he falls into the spike bed under S2 and dies (3-5 players; at 2 Ruben's rope holds him back on S1); before 2026-12-01 he landed in a floored pit |
| a 2-tower on S1 to the tunnel | F1 on F0's head at S1's end leaps (F0 alone at 2 players) | the roof over S1 caps the jump; the spike bed (dies at 4-5 players; at 2-3 the rope from behind holds the jumper back at S1's end) |
| Ruben leaps the fragile bridge | Ruben runs and jumps over it | his head meets the spikes on the tunnel's ceiling over the bridge: he dies (before 2026-12-01 he bonked and dropped into the pit) |
| over the PC tower to the ledge's foot (traps, 2026-12-01) | F0 hops over the PC tower to x 27.4 instead of pushing it | the spikes at the ledge's foot: he dies |
| a late jumper at the countdown (traps; a recovery before) | the countdown with F0 0.6 s late | S1 goes from under him: he dies in the spike bed |
| Ruben shoves the line over the fragile bridge (2026-11-30, the shove) | from the queue before the bridge, Ruben walks on into the friends instead of waiting, shoving them over it | 2-3 players: the bridge gives under two (F0 and Ruben, or F0 and F1) and they drop into the pit; 4-5: Ruben (2) cannot shove three friends, the line does not move |

### Accepted

- **The conveyor.** From 3 players a line that walks through tight keeps gate g open (a gate never
  shuts on a body): q is not needed. Same speed as the relay, and it needs the whole line to move
  together; at 2 players the line is too short (it spans 1.7 of the 2 cells from p to the gate).
- **A 3-tower at the ledge (3+ players).** Ruben's head, a friend, a friend: the top reaches the ledge
  (4.8 over 4; computed, not built by the bots). Since 2026-12-01 the base cannot stand at the
  ledge's foot (spikes): it stands a cell back or on the PC tower once pushed (not re-measured). Only he is up; the others still need the PC tower or a 4-cell haul each (1.6 s, Ruben
  3.3 s). Slower than pushing the PC tower (2.2 s) and hopping.
- **A 4-tower on the cap (4-5 players)** tops at 10.3, a 3-tower anywhere in the well at 11.2 or
  lower: short of the ledge (10).
- **A 5-tower on the cap (5 players only).** Found by wave D's skeptic (probe
  `waveD/coop09/verify-probes/me/tower5e.mts`, `WATCH=1 DL=1 RISE=0 TX=37.0`): Ruben on the cap (feet 16),
  F3 climbs on him, F2 on F3 from the floor, then F1 and F0 jump on in the coyote time from the corridor's
  end, in rope order. F0's jump reaches feet 9.40 against the ledge's 10 and he takes the key with no
  catapult. Accepted: it needs all five players stacked in that exact order with two coyote-time jumps
  under the wall, and it is slower than the catapult (the key at 20.7 s against about 15 s in the
  solution; the wall's least margin 9.1 s). A team that finds it has earned it. (The 4-tower on the spent barbell, 9.9 by arithmetic, is gone with
  the single use: the barbell is back on its rack 1.5 s after a drop.)
- **Ruben for the barbell (3+ players).** With the line reordered so that Ruben walks the corridor
  ahead of the anchor, Ruben running off its end and jumping in the coyote time lands on the raised
  near pad hard enough for a full throw (8, measured at 2 players), and the anchor in the corridor
  swings F0 as with the barbell (computed, not built: the bots do not reorder the line). It is the
  same catapult, with Ruben's jump for the cue; the barbell stays on its gate (nobody presses the
  terminals).
- **A doorstop at the relay.** A body standing in gate g holds it open. Same relay.
- **A hit, then 2-towers.** Ruben can hit s alone from S1; the others then reach S2h (3 up) with
  2-towers from the approach (the base at x 46: the block (47, 15) and the spike bed leave no room
  under S2h). Slower than the countdown. (A team that missed entirely is dead since 2026-12-01.)

Closed by the second skeptic's wave (probes in `waveD/coop09/fix/probes/` in the session's
scratchpad; the skeptics' own in `sk/`, `f2/`, `mine/` there, pointed at this tree): **the single-use
barbell.** A hurried anchor (→ kept 0.025-0.1 s after his press, or stepping → while waiting for the
partner), a teammate pressing for an anchor at the corridor's edge, and F0 pressing from the cap each
lost the only barbell (a restart), and at 2 players Ruben had nowhere safer to stand. The barbell is
a guided bar now (crate `rack`): back on its rack 1.5 s after it dropped, the gate shut under it; the
rack moved one row up (gate a (38, 8), barbell (38, 7)) so that once shut it does not wall the flyer
in on the key's ledge (it did at 2, 4 and 5 players in the first try). Each of those losses is now a
retry, measured above. The sign « Une seule barre ! » reads « Raté ? La barre remonte. ».

Closed by the first skeptic's wave (probes in `waveC/coop09/fix2/` in the session's scratchpad): **the
hitter under the barbell.** The barbell dropped when the neighbour jumped into the switch k over the
corridor's end. Standing still, he got the key from 37.0-37.55 and the barbell on his head from 37.6
to 38.4 (a body stands on the corridor's end up to 38.4, 0.8 of it over the barbell's column; the old
sign sent him to the right half of that cell); a tap of → during the jump, a jump on the move, or the
rope tugging him as F0 landed did the same from further left (`spots.mts`, `runhit.mts`, 2-5
players), and a jump before F0 was on the pad dropped it on an empty pad: one barbell, a restart. A
shelf over the column at head height (`awn`, in `base.mts`) fixed only the standing spots: after the
hit it was gone and the hitter drifted 0.02 under the barbell (5 players, `runtrace.mts`). The
switch k went; two `together` terminals hold the barbell's gate now (the beat above). **The staircase's
groups** swapped (S1 A, S2 B): without k the level starts and stays in A until s. **Beat 5 over 10 s**
at 5 players (10.1 s with the walk along S2 and to the door): the door is 3 cells nearer (9.7 s).
**Signs**: the hitter's sign in the corridor sat under the players (gone: the terminal shows its
prompt; the catapult's sign hangs in the room over the corridor's mouth), « Remonte-le, vite ! » hung
in the rock under the tunnel (it is over the tunnel now, like « Pont fragile »).

Closed by the critic's wave (probes in `waveC/coop09/fix/` in the session's scratchpad): **the bridge
over the spent seesaw** (o, shelf B, top 14) was a stand from which a 3-tower reached the key's ledge
with 0.8 to spare, from 3 players, after hitting k on purpose (the whole level then finished in
30.7 s at 3 players): the seesaw is one row lower now (row 16, travel 0.6) and the bridge gave way to
the lid l, shut only once the key is taken. **The 2-player bridge pit** was 4 deep: Ruben and F0 in it
together (tailgating, or Ruben in front) could not get out (F0 on Ruben's head topped at 12.1, the
lip at 12): it is 3 deep now. **The wall** was set for a run 75 % slower than the bots and caught a
known team at 46-60 s at 2 players: 1.1 cells/s now. **A wall catch** gave Ruben « Le Boulet » and
« Le Redoublant » for one death. **The catapult's signs** hung over the staircase, stacked on its
signs; they are by the corridor, the well and the far pad now, and the staircase's by the switch s.

Closed during the design (kept as probes in the session's scratchpad): the switch k first hung 0.1
over a head at the corridor's end, and a leader stepping off the edge with a taut rope was lifted 0.1
into it (barbell dropped); it moved into the ceiling, 1.1 over a head. The key first hung in the well
over the cap: it took a precise steer and the anchor within 0.2 of one spot; it moved to the ledge
over the corridor's end, which the swing reaches. Without a cover over the spent seesaw (the bridge o,
then the lid l), anyone landing on the raised far pad after the launch (the flyer coming back from the ledge, a friend hopping the seesaw) fired it
again and threw the barbell onto a head (it rode F1 into the staircase at 3 players: he could not
jump). A first fragile bridge had one thing per tile: Ruben broke the first and jammed under the next
ones; it is one thing now, and a catch pit under it let Ruben's drop yank the friend at its far end in
(both died at 2 players): the pit has a floor now.

## Recoveries (played to the end at 2-5 players)

| Recovery | The mistake | The way back | Bot times 2 / 3 / 4 / 5 |
|---|---|---|---|
| the barbell dropped from the cap | F0 steps back onto the cap and presses his terminal from there, with his neighbour: the barbell drops onto an empty pad | the barbell back on its rack (1.5 s), F0 hops back into the slot, « Ensemble ! » again | 26.7 / 29.3 / 32.0 / 34.3 s (a restart before: 36.6 / 40.5 / 44.7 / 47.8 s) |
| the anchor runs on under the barbell | the anchor presses first and keeps → 0.2 s, F0 presses 0.25 s later: the barbell lands on the anchor's head | the barbell back on its rack (1.5 s), the anchor steps back to the terminal, « Ensemble ! » again | 25.9 / 28.6 / 31.3 / 33.6 s |
| Ruben on the fragile bridge behind the last friend | the last friend and Ruben walk onto it together: both drop into the pit | Ruben to the pit's middle, the friend climbs onto his head and jumps out on the far side, the friends haul Ruben | 25.1 / 27.7 / 30.5 / 32.7 s |

## Traps (2026-12-01)

Dorian asked for traps from level 5 on, to make progressing harder. Les Partiels had no deadly
moment of its own (only the wall); it now has three, none in beat 1 and none on the bots' route, so
the bot times and the wall's margins are unchanged. Probes in the session's scratchpad (`all.mts`
plays the solution, every shortcut and recovery at 2-5 players; `idle.mts`, `count.mts`,
`rand.mts`, `rehit.mts`, `pitjump.mts`, `wall.mts`).

| # | Trap | Where | What it punishes | Why it is fair |
|---|---|---|---|---|
| 1 | floor spikes `^` | (27, 18): the ledge's foot, the PC tower's end spot | hopping over the PC tower to the ledge's foot instead of pushing it home; a tower left a cell short (the hop from it to the ledge falls into the 1-cell gap); a tower at the ledge's foot without the PC tower | in view from the spawn side the whole time until the PC tower covers them; the push itself never comes near them (the pushers stand left of the PC tower) and the pushed PC tower sits on them (crates pass into a `^` cell); signs « La tour de PC : poussez-la au mur » and « (au pied du mur, ça pique) » |
| 2 | the spike bed `^` under the staircase | x 48-59, row 15 (the pit under S2 filled up to 16): 1.55 under S1's top, 3.55 under S2's | the countdown: whoever S1 leaves behind (a jumper more than 0.35 s early, 0.45 s at 2 players, or 0.25 s late) falls 2 onto it; a jump from S1 for the tunnel; a re-hit of the switch (Ruben jumping again on S2h) while friends are over S2 | the window is the one the countdown always had (re-measured below, unchanged); the rope never holds a faller above the bed (shelves do not wrap it, the bed is 1.55 under S1); two guards keep the natural queues off it: the block (47, 15) plugs the 1-high crawl under S1's left end, so a climber waiting at 46.4 cannot be shoved under S1, and S1's guard rail `9` (an A shelf cell at (53, 13), a body high) stops its line being shoved off its right end; sign « En retard ? En brochette. » under it |
| 3 | ceiling spikes (`spikes` down) `x` | x 69-70, row 10: the tunnel's ceiling over the fragile bridge's first two cells | any jump onto or over the bridge (« vite », the 2-high tunnel: a jump puts the head within 0.35 of the ceiling at once) | walking under them is safe (a head 0.75 under the points); the queue's front spot (68.4) is clear by 0.3 (a hop there is safe: the spikes kill a hop only with the centre past 68.7, i.e. a body already 0.1 over the bridge); x 71 is left bare so that the jump out of the bridge's pit from Ruben's head (the recovery) never meets them; sign « Plafond à pics : on ne saute pas » |

Choices and rejected tries:

- **S1's guard rail is a shelf, not terrain.** A terrain cell at (53, 13) was a pulley: the rope
  wrapped its corner and held F0, who had jumped over it for the tunnel, hanging 0.9 above the bed
  (shortcut "a jump from S1 straight to the tunnel" at 3-5 players: alive at feet 14.6-15.0, an
  in-between catch the rules forbid). As an A shelf cell the rope passes through it and the jumper
  dies. In B (after the hit) the cell is gone and S2 is above it.
- **The pit under S2 is part of the bed.** With spikes only under S1, a body in that pit (shoved off
  S1's right end, or a jump for the tunnel) had no way out but a haul up the tunnel's wall in A,
  which needs the team in the tunnel (in B), then Ruben back under the switch: a soft-lock. Filled to
  16 and spiked, it kills instead. The rope cannot make it a catch: the probes of a re-hit with F0
  already in the tunnel (4-5 players, F0 at 58.5-63, `rehit.mts`) kill whoever is over S2, every
  time; nobody is left hanging above the bed.
- **Not a single `^` in the tunnel's floor**: a bonked jump in a 2-high tunnel clears about 1.5
  cells with the feet 0.35 up, too precise for a 1-cell trap.
- **The countdown is now the level's hard moment.** A miss used to cost a second countdown (4-8 s);
  it now costs a restart, the wall included. It is what « make the timed moment matter » asks, and
  the window is the one La BU taught, but it is the trap most likely to feel harsh at 5 players
  (four friends within 0.6 s of Ruben).

Deadly moments: 3 (before: 0), plus the wall. Only #2 is on the route; #1 and #3 bite a careless
detour (a hop over the PC tower, a jump at the bridge).

Bot times (checker, wall on), before and after: 23.8 / 26.4 / 29.2 / 31.4 s at 2 / 3 / 4 / 5
players, unchanged (no phase touches a trap). The wall's least margin after 6 s, unchanged: bots
18.7 / 17.7 / 16.7 / 15.9 s, x1.25 14.8 / 15.1 / 14.4 / 13.4 s, a 60 s replay 2.1 / 1.9 / 1.8 /
2.0 s; the speed stays 1.1 cells/s. The margin for humans did not shrink on the route; what changed is
the cost of a mistake at the countdown or at the bridge (a restart, the wall restarting with it).

New shortcuts (all fail by death in their ATTEMPT, at 2-5 players):

- "over the PC tower to the ledge's foot": F0 hops over the PC tower to x 27.4; dies at (26.7-26.8,
  18.6).
- "a late jumper at the countdown" (the recovery of that name until now): the countdown with F0 0.6 s
  late; dies at his S1 spot (48.5 / 49.5 / 50.5 / 51.5, 15.2-15.3).

Existing shortcuts that now fail by death: "Ruben leaps the fragile bridge" (at (68.9-69.0, 10.7),
2-5 players), "a jump from S1 straight to the tunnel" (3-5; at 2 Ruben's rope holds F0 back at S1's
end), "a 2-tower on S1 to the tunnel" (4-5), and the small-team "a 2-tower at the ledge instead of
the PC tower" (2-3: the base now stands short of the spikes, x 25.1, the top falls back onto them).
The others fail as before. Removed recovery: "a late jumper at the countdown" (it is a death now).
The other three recoveries finish at 2-5 players with the same times.

Probes:

- Countdown window (`count.mts`, the others jumping d s after Ruben): passes from -0.35 s (-0.45 s
  at 2 players) to +0.25 s, every other offset tried (-0.6, -0.5, -0.45, -0.4, +0.3, +0.35, +0.4) a
  death; the same window as before, `coop09Partiels.test.ts` still pins it.
- Idle tails (`idle.mts`, the solution cut at every phase start and 0.3 / 1.0 s into it, then 30 s
  idle, wall off): 0 deaths in 282 tails; the recovery "Ruben on the fragile bridge behind the last
  friend" the same way: 0 in 306.
- The jump out of the bridge's pit from Ruben's head (`pitjump.mts`, Ruben at 69.5 to 71.2 in the
  pit, 2 / 3 / 5 players): out every time, never meeting the ceiling spikes.
- Random keys for 12 s then 20 s idle (`rand.mts`, 30 seeds per size): from the PC tower's push, 3-7
  of 30 die on the spikes at the ledge's foot (bodies hopping over the PC tower); from the walk
  through the well to the staircase, 0; from the walk along S2, 0-1 (a random re-hit of the switch,
  F1 in the bed at 55). No death in an idle tail.

## Deadly moments

Before 2026-12-01: none in the level itself (every pit had a floor, no thing killed); the threat was
the wall. Since the traps: three, plus the wall (see "Traps (2026-12-01)"): the spikes at the ledge's
foot (beat 2, only off the route), the countdown over the spike bed (beat 4, the one that bites on
the route: a late or early jumper), the spikes on the tunnel's ceiling over the bridge (beat 5, any
jump there). Beat 1 stays safe. An idle team is caught by the wall by design (Ruben first, then the
restart); no trap kills an idle team (probes in "Traps").

## Ruben's active moment

At the back of the line, closest to the wall, at every size: the PC tower's pusher at 2 players, the
catapult's anchor at 2 players (at the terminal « Garde la barre », which he does the other way
round), the countdown's hitter (his head hits the switch), and the
one who breaks the fragile bridge and is hauled up (« Remonte-le, vite ! »).

## Communication moment

« Ensemble ! » for the catapult (the flyer on his pad and the anchor in the corridor press ↓ at their
terminals within 1 s; one alone and Claude asks for both), « 3, 2, 1, saute ! » for the staircase (everyone together, within 0.6 s), « Un par un ! » on the bridge,
« Remonte-le, vite ! ».

## Deviations from the plan, and why

1. **Ruben walks at the back** (`rubenSpawnsLeft`). The relay, the catapult's anchor, the countdown's
   hitter and above all the fragile bridge need Ruben last; with Ruben in front every station needed
   the line to reorder (bodies blocked each other then; since 2026-11-30 they shove each other by
   weight, but reordering a line still means hopping over each other, and a shove at the bridge breaks
   it: Ruben stays last).
2. **The catapult is La Salle's, not Ruben falling on the seesaw.** The rope caps a flyer about 4.8
   (centre to centre) from his anchor: with Ruben on the pad as the weight and the anchor, the flyer
   rose no higher than a 2-tower. The barbell falls; the anchor stands high in the corridor.
3. **The staircase is climbed by the whole team on one countdown.** Ruben's head hits the switch at
   the top of his own jump: the others land on S2 and he one lower on S2h. One countdown at every size
   instead of one per climber (La BU), so the beat stays under 10 s.
4. **The fragile bridge is crossed by the friends; Ruben breaks it and is hauled out of the pit.** «
   On hisse Ruben par-dessus » as a 4-cell haul. The pit is floored: a catch pit let Ruben yank his
   neighbour in.
5. **The camera shows the route** with an overview of the whole level for the first 2.2 s, then the
   group again before the wall moves; the HUD counts down.
6. **The catapult is released from two terminals, not by a jump into a switch** (the skeptic's
   wave). La Salle's cue (« saute dans le bloc ») put the jumper's body over the barbell's column at
   the corridor's end, and « vite » made it worse (on the move, a tap of →). The catapult itself
   (the barbell, the seesaw, the swing on the anchor's rope) is La Salle's; the release is a pair of
   `together` terminals (the terminal family from La Salle de TP, its « together » new here), with
   Ruben's prompt the other way round at 2 players. The staircase keeps the level's switch.
7. **The barbell re-arms** (the second skeptic's wave): La Salle's barbell is single-use; here it is
   a guided bar that goes back up its rack 1.5 s after a drop, because « vite » makes misses at the
   catapult ordinary and the anchor must stand by the barbell's column.

## Engine and client changes (each with tests)

- `levelFormat.ts`: `rubenSpawnsLeft` (the spawn order mirrored for the team's size; every other level
  unchanged). `coop09Partiels.test.ts`.
- `world.ts` (bookkeeping, not saved or hashed): `CoopStats.deadline`, `lastIn`, `lastInMargin`; a
  deadline death counts in `deadline` only (not `own` / `caused`).
  `titles.ts`: `redoublant()` and the bonus in `coopTitles`. Tests in `coop09Partiels.test.ts`; the
  titles test in `coopProps.test.ts` gained the new fields.
- `bots.ts` (addition): `paced(def, n, solution, factor)`.
- The first skeptic's wave changed no engine or client code: the terminals, `together` and `cells`
  were there.
- The second skeptic's wave: `levelFormat.ts` crate `rack: { link, after }`, `props.ts`
  (`CoopCrate.away`, saved for rack crates only, and `rackCrates` after the gates: `after` s away
  from home its link's terminal latch goes off, and once that link's gates are shut and its home is
  free it is home; event `rack`). Only crates with `rack` act or save anything more: every other
  level's snapshots are unchanged. Tests: `coopProps.test.ts` ("a guided bar": drop, back home with
  the link off and drop again; waits while its home is taken; the timer in the snapshot) and
  `coop09Partiels.test.ts`. Client: `CoopScene` shows « CLONK ! » and Claude's line on `rack`.
- Client: `deadlineCue.ts` (overview and countdown), `GroupCamera` takes a zoom floor, `CoopScene` uses
  both, `CoopHud` shows the countdown (`.coop-hud-deadline`).

## Probes

This wave (the re-arm): scripts in `waveD/coop09/fix/probes/` in the session's scratchpad: `d/` mine
(`lib.mts` the ordinary retry after a miss, `fum.mts` the fumbles, `rec.mts`, `sc.mts`), and the
skeptics' `sk/`, `f2/`, `mine/` pointed at this tree. `fum.mts` plays each fumble at the catapult,
then (if it missed) the ordinary retry (the barbell back on its rack, F0 back into the slot, the one
nearest the well at the corridor's terminal, « Ensemble ! » again, twice at most), then the rest of
the level with the wall on, at bot pace and at x1.25 (`paced`). Cases per size; "lost" is against the
clean run (23.8 / 26.4 / 29.2 / 31.4 s; x1.25 29.9 / 33.0 / 36.4 / 39.2 s), the margin is the wall's
least margin after 6 s over all the cases.

| Fumble (2-5 players) | Cases | First drop | Won | Most lost, bot pace / x1.25 | Least margin, x1.25 |
|---|---|---|---|---|---|
| `termrun`: anchor presses second on the move, keeps → 0-0.4 s, 5 press spots | 30 | key 13-25, head 5-13, pad 0-5 | all | 4.5 / 5.3 s | 8.3 s |
| `first`: anchor presses first at 36.8-37.2, keeps → 0.05-0.4 s, F0 0.25-0.8 s later | 36 | key 12-18, head 15-21, pad 0-9 | all (*) | 5.5 / 6.5 s | 6.5 s |
| `third`: a teammate presses for the anchor standing at 37.6-38.3 (3-5; at 4 players Ruben, and F2 too) | 5 | head 3-5 | all (**) | 4.3 / 4.2 s | 9.1 s |
| `termf0`: F0 presses from 39.5-41.3, then ←, nothing or → | 21 | key 2, pad 12-13, nothing 3, head 0-1 | all (3 spots unreachable to set up) | 4.7 / 5.8 s | 7.9 s |
| `window`: anchor presses 3 s before to 3 s after F0 | 13 | key 5, nothing 8 | all | 5.7 / 6.9 s | 6.7 s |
| `steer`: F0 without ←, with →, or ← 0.6-1.0 s late | 5 | key 1, pad 4 | all | 4.3 / 5.3 s | 8.4 s |
| `fumble`: 60 seeds, random anchor moves and presses for 5 s | 60 | key 3-17, head 5-12, pad 4-12, nothing 21-36 | all (*) | 10.4 / 13.0 s | 2.1 s |

(*) In the first run of these probes, 3 `first` cases and 2 `fumble` seeds at 4 players took the key
and then failed in the bots' staircase script: the fumble had left Ruben ahead of F2 out of the
corridor, and the script walks a fixed line order (Ruben last, as the climb onto S1 needs). The
recheck (`ANY=1`, `lib.mts` `anyOrderToStaircase`) walks the team out in whatever order it comes,
then the friends behind Ruben climb onto his head and step off it to his right (the ones ahead
make room): every one of those cases wins (`first` 4 players: 36 of 36, worst loss 4.6 s;
`fumble` 4 players: 60 of 60, 7.0 / 8.4 s lost, the wall's least margin 3.9 s at x1.25). A
scrambled line is no level state: the staircase floor is open and a friend hops over Ruben in about
1.5 s.
(**) The presser's setup is a bot limit, not a level state: at 4 players Ruben, behind F2 in the
one-high corridor, cannot reach the terminal at x1.25 (`setup` in all 5), and F2 cannot at bot pace
(the other two walk into his way). Between the two every placement is played at both paces: Ruben
at bot pace (head 5 of 5, 4.3 s lost at most), F2 at x1.25 (`S2=F2`: head 4, key 1, 1.1 s).

- The skeptics' probes unchanged (`orig_*.out`): every case that ended "CRUSH" or "miss" now ends
  "held" (the barbell back on its rack; those probes never press again); `crushrec2.mts` "the loss is
  final" no longer holds: `fum.mts first` shows the key at every spot.
- Recoveries (`rec.mts`, checked by `coopLevels.test.ts`): "the barbell dropped from the cap" 26.7 /
  29.3 / 32.0 / 34.3 s (a restart before: 36.6 / 40.5 / 44.7 / 47.8 s), "the anchor runs on under the
  barbell" 25.9 / 28.6 / 31.3 / 33.6 s.
- Shortcuts (`sc.mts`): all fail in their ATTEMPT; the dropped barbell is back on its rack before the
  tower is up (feet 12.7 / 11.8 at 2 / 3 players).
- Idle tails (`f2/idle.mts`): the solution (184 poses) and both catapult recoveries (216 each), 30 s
  idle, deadline off: no death, nothing moving in the last 5 s, longest resting link 5.34.
- Random play with idle tails (`f2/random.mts`, 150 runs per size, plain and with random ↓ presses,
  1200 runs): no death, no link past 5.5 (longest 5.44); 9 runs still move in the last 5 s: 3 seesaw
  creeps of 0.012, 4 bodies hanging in the bridge's pit (0.21-0.35), 1 friend hanging over the cap
  bobbing 0.30 (seed 145 at 5 players: the same pose and bob, 0.28, on the previous tree), 1 of 0.10
  on S1. None is new with the rack.
- The wall (`f2/wall2.mts`): x1.25 margins 14.8 / 15.2 / 14.4 / 13.4 s, 60 s replays 2.1 / 1.9 /
  1.8 / 2.0 s, 63 s caught at every size: unchanged, so the speed stays 1.1. A miss at x1.25 costs
  at most 6.9 s of those 13-15.
- Recheck of this wave on the committed tree (outputs in `waveD/coop09/fix/rerun/`): the skeptics'
  `mine/first`, `crushrec2`, `third`, `fumble`, `f2/termrun`, `termf0`, `term`, `sk/spots`,
  `runhit` and every `fum.mts` scenario at both paces give the same results as above (no "CRUSH"
  or lost barbell: "held" where a probe never presses again, the key after the retry where it
  does). Plus:
  - After the key (`afterkey.mts`, 3-5 players): the two terminals pressed again with a friend on
    the lid under the barbell's column (37.8 / 38.0 / 38.3): the barbell lands on his head, nobody
    dies, it is back on its rack 1.50 s later, and the level finishes (9 of 9).
  - The lid before the key (`nokey.mts`, 768 swings at 2-5 players: the anchor at 36.6-37.4, F0's ←
    from 0-0.6 s and let go at 0.5-1.2 s, then nothing, → or a jump right as soon as he lands): the
    plate u never latches the lid before the key is taken (the swing always crosses the key's box
    first), so no throw can shut the lid and leave the key out of reach. 384 swings take the key,
    the rest miss and the barbell re-arms.
  - Random play with idle tails, two more seed sets (150 runs per size each, one with random ↓
    presses: 1200 runs): no death, no link past 5.5 (longest resting link 5.40); 7 runs still move
    in the last 5 s, all known families, none at the catapult's rack: two seesaw creeps of 0.012; a
    friend hanging in the bridge's pit (0.31); two friends hanging in the S2 pit against the tunnel's
    wall while the one at the lip slides (0.03, 0.15: the wall bob's family, as before); two idle
    anchors sliding at the anchor slide with a body hanging behind the PC tower (0.07 at 3 players:
    the two in the corridor slide 0.9 in 20 s and stop when F0 touches the tower; 0.02 at 5).

Earlier waves: scripts in `waveC/coop09/fix2/` in the session's scratchpad (the first skeptic's
wave), `waveC/coop09/fix/` (the critic's wave).

- The catapult's terminals (`term.mts`, `termrun.mts`, `termf0.mts`, `steer2.mts`, `drag.mts`, 2-5
  players): the spots, the window, the hurried anchor, F0's spots and steer, in the beat above.
  `coop09Partiels.test.ts` pins the window (2 and 5 players) and the spots (2-5).
- The old switch reproduced before the change (`spots.mts`, `runhit.mts`, the skeptic's, on the
  previous map): standing still, the key from 36.9-37.6 and the barbell on the head from 37.65-38.4
  (2 and 5 players; from 37.6 at 3-4); on the move at 5 players, the barbell on the head from 36.7.
- Idle tails (`idle.mts`): the solution cut at every phase boundary and 0.3 s into every phase (184
  poses, 2-5 players), then 30 s idle, deadline off: no death, nothing moving in the last 5 s
  (0.0000), longest resting link 5.34. The recovery "the barbell dropped from the cap" the same way
  (276 poses): the same.
- Random play (`random.mts`, 100 runs per size and per seed set, deadline off: the solution cut at a
  random phase, 20 s of random keys, 30 s idle). The skeptic's seeds: no death, nothing moving, no
  link past 5.5; longest resting links 4.80 / 5.19 / 5.28 / 5.28. Another 100 seeds, and 100 more
  with random ↓ presses (the terminals): no death, no link past 5.5 (longest 5.41); 6 of 800 runs
  still move in the last 5 s, two known poses: a friend in the S2 pit hanging 0.35 over its floor
  against the tunnel's wall while the one at the lip slides 0.3-0.7 at the anchor slide and stops at
  59.6 (about 28 s in: the wall bob's family, a missed countdown and an idle hauler); and Ruben
  hanging in the bridge's pit 0.8-0.9 under the lip, sinking 0.02-0.04 cell/s towards its floor (as
  before this wave).
- Re-firing (`pingpong.mts`): after the key, F0 hopping onto the raised far pad from the cap, jumping
  off the ledge onto it, walking off the lid: the seesaw fires once at most and the barbell rises 0.6
  (to the lid) and stays; nobody carries anything, 2-5 players. `coop09Partiels.test.ts` pins it.
- Towers after a drop for nothing (`tower.mts`, previous wave; the shortcut rebuilt this wave): on
  the barbell, 2-tower 11.70, 3-tower 10.80 (built at 2-3).
- Ruben off the corridor's end (`coyote.mts`, 2 players): a full throw (8), F0 tops at 11.07.
- The wall (`wall.mts`, `wall2.mts`): the table above.
- Browser (first wave: `?coopLocal=2&level=coop09`, `?coopLocal=5&level=coop09`, `&spawn=` at the
  catapult, the staircase and the bridge): the overview and countdown, the wall, the shelves, the
  signs; the end card with « Le Redoublant »; no console error. The critic's and the first skeptic's
  waves had no port. This wave (port 5910, `waveD/coop09/fix/*.png`, script `shotsrc/shots2.mjs`):
  the start at 2 and 5 players (the overview, then the group), the corridor's terminals at 2 players
  (« Garde la barre » over Ruben, « Lâche la barre » over the far pad) and 5, a drop with Claude's
  answer to Ruben, a hurried miss (Ruben keeps → after his ↓ and goes into the well with the
  barbell: « SPLATCH ») and the barbell back on its rack 1.5 s later with « La barre est remontée :
  on réessaie, ensemble ! »; no console error.

## Open

- A hurried anchor still puts the barbell on his own head: that is now 2-6 s, not a restart. The
  catapult has no other single-use state: the key is taken once, which ends the beat.
- After a scrambled retry the bots' later scripts assume the line order; players do not.
- The barbell does not come back while a body stands in its home or in the open gate's cell under
  it (a flyer on the ledge leaning over the column, or one who climbed into the rack's room): by
  the code (`rackCrates`) it waits until he steps away, a delay and never a lock; not probed.
