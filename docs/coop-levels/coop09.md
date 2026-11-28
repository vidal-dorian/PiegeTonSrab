# coop09 · Les Partiels

> « J'ai révisé… la muscu. »

Files: `packages/shared/src/coop/levels/coop09.ts` (the level),
`packages/shared/src/coop/levels/coop09.solution.ts` (bot solution, shortcuts, recoveries, `parts`
for probes), `packages/client/src/coop/coop09Partiels.test.ts` (the wall, the cue, the title, the
catapult's two terminals and lid, the countdown window, the small-team shortcuts). Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop09`.

## Idea

« On sait tout faire : maintenant, vite. » Five sequences the semester taught, one after the other,
each 10 s at most once known: the relay (plates), the step stool (a crate), the catapult (a seesaw,
released from two terminals at once), the A/B staircase (a switch and shelves), the fragile floor (Ruben hauled past it). The DEADLINE wall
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
#####################............###.....###############################################   7
#####################............###..b..###############################################   8
#####################............###.Ka..###############################################   9
#####################............###uu.........s..................................D.####  10
#####################............#####............................................D.####  11
#####################............................24567777777#########hhh################  12
#.............g.....................t..........38...........#########...################  13
#.............g................#######l........111111.......#########...################  14
#.............g.............##########..y...................############################  15
#.............g.............##########vvv############.......############################  16
#.............g........c....############################################################  17
#.S...........g........c....############################################################  18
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
| `a` / `b` | gate / the barbell | (38, 9) / (38, 8) | gate on link `barre`; barbell: crate need 2, weight 2 |
| `t` (`z` at 2) | terminal « Lâche la barre » (2 players: « Garde la barre », set off: Ruben does it the other way round) | (36, 13): in the corridor, a cell short of its end | link `barre`, set on, `together` `barre`; reached with the centre at most 37.4 |
| `y` | terminal « Lâche la barre » | (40, 15): over the far pad | link `barre`, set on, `together` `barre` |
| `K` | key | (37, 9), on the ledge x 36-37 (top 10) over the corridor's end | |
| `u` | plate « la copie » | x 36-37, row 10 (the key's ledge) | need 1, latch, link `copie` |
| `l` | lid, gate | (38, 14), over the near pad, level with the corridor | inverted on `copie`: shuts once the flyer has landed |
| `s` | switch | (47, 10) | the level's only switch |
| `1` | S1, shelf A | x 47-52, top 14 | |
| `3`, `8` | S2h, shelves B | (47, 13), (48, 13): one lower, over Ruben's spot | spareHeads |
| `2`, `4`, `5`, `6`, `7` | S2, shelves B | x 49, 50, 51, 52 one each, then x 53-59, top 12 | spareHeads |
| — | the pit under S2 | x 53-59, floor top 17 (5 under the tunnel) | |
| — | the tunnel | x 60-83, floor top 12, 2 high (rows 10-11) | |
| `h` | fragile bridge | x 69-71, row 12 | breaks under 2 |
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

### 2. Le marchepied (x 21-31, no death)

The PC tower `c` needs 2 pushers: the line pushes it in a row against the ledge (4 high): two
friends, or F0 with Ruben pushing behind him at 2 players (« Ruben pousse comme deux »). Then each one
hops onto it (2) and onto the ledge (2 more). 4.5-7.5 s.

### 3. La catapulte (x 31-40, no death)

Everyone steps up into the 2-high corridor. F0 walks off its end into the well, onto the near pad,
low-hops over the cap onto the far pad (two under the corridor: a slot 0.6 deep between the cap and
the staircase's floor) and holds ←. His neighbour (Ruben at 2 players, F1 from 3) stands at the
corridor's terminal, a cell short of its end; the others behind him. « Ensemble ! »: both press ↓ at
their terminals (F0 at the one over his pad), within 1 s of each other in either order. The gate
under the barbell opens, the barbell falls 6.4 onto the raised near pad and throws F0 up (8, the cap);
the rope from the neighbour, high in the corridor, swings F0 round the corridor's corner onto the
key's ledge (x 36-37, top 10; his feet top at 9.2-9.5).

F0 lands on the plate u (« la copie », latched): the lid l shuts over the spent barbell, level with
the corridor (never on anyone). From then on a landing on the raised far pad (F0 coming down from
the ledge, a friend hopping the seesaw) still fires the seesaw, but the barbell meets the lid 0.6 up
and stays put. F0 walks off the ledge onto the lid and down past the seesaw; the others walk out of
the corridor on the lid. 3.6-4.5 s.

- Why terminals (the skeptic's wave): the barbell used to drop when the neighbour jumped into a
  switch over the corridor's end. A body stands on that end up to centre 38.4, 0.8 of it over the
  barbell's column: jumping from there (or drifting right, on the move, or pulled by the rope as F0
  landed) put the barbell on his head, and with one barbell that was a restart. Now the corridor's
  terminal is reached only with the centre at most 37.4 (his right edge 0.2 short of the column),
  pressing ↓ moves nobody, and a press needs the partner's within 1 s.
- Every spot (`term.mts`, `coop09Partiels.test.ts`): the neighbour standing still anywhere from
  36.6 to 37.3 (37.4 at 3-4 players): the key, at 2-5 players; from 37.4-37.45 to 38.3 he does not
  reach the terminal and the barbell stays on its gate. Left of 36.6 the rope to F0 drags him to 36.8
  within a second (`drag.mts`); further left F0 dangles above his pad.
- The window (`term.mts`, pinned at -0.9 / -0.3 / 0 / 0.3 / 0.9 and 1.1): the key with the
  neighbour pressing up to 0.9 s before or after F0, at 2-5 players. 1.1 s apart, nothing happens
  (the first press timed out: « Il faut valider les deux terminaux en même temps. »); they press again.
- Hurried (`termrun.mts`): running at the terminal and pressing ↓ on the move (letting go of →
  there): the key from every press spot 36.6-37.3 at 2-5 players. Running on past it: holding → 0.05 s
  after the press, still the key from 36.6-37.1 at 2 players and 36.6-37.0 at 5 (all of 36.6-37.3 at
  3-4); 0.1 s, from 36.6 only at 2 and 5. Further on is walking under the falling barbell, or off the
  corridor's end into the well with it (see "Open").
- F0: he must hold ← from at most 0.6 s after the release (the barbell's fall; `steer2.mts`, 2-5
  players); no input, or →, and he comes down beside the ledge (spent). He presses from his pad (the
  slot): from the cap (centre 39.6-40.4, still touching the pad's terminal) the barbell drops onto an
  empty pad (spent, restart; recovery "the barbell dropped from the cap"); from the staircase's floor
  right of the slot (40.6-41.4) holding ←, the key (`termf0.mts`).
- The terminals do nothing alone: no early drop by one player. A miss is a restart: no 3-tower in
  the well reaches the ledge (below).

### 4. L'escalier A/B (x 41-60, no death)

Down to the staircase floor (16). One by one onto S1 (A, 2 up) from its left end, the ones up
shuffling right; Ruben, last, stands at its left end under the switch s. « 3, 2, 1, saute ! »:
everyone jumps at once; Ruben's head hits s at the top of his jump (A to B): S1 goes, S2 (B, 2 higher)
appears under the others, S2h (one lower) under Ruben, whose jump the switch cut short. They walk on
along S2 (over the pit) into the tunnel. 3.2-6.0 s, and 2.5-2.9 s along S2 to the bridge (counted with
beat 5 below).

- Window: the others may jump from 0.35 s before Ruben (0.45 s at 2 players) to 0.25 s after him
  (`sweep.mts`; `coop09Partiels.test.ts` pins -0.3 / 0 / +0.25 passing, -0.5 / +0.35 failing).
- S2 is one shelf per landing column (and S2h two), each waiting for the head under it: a late jumper
  drops alone onto the floor (16) and the others land. Recovery "a late jumper at the countdown":
  Ruben, on S2h right under s, jumps again (B to A): S2 goes, the ones on it drop back onto S1, and
  the whole countdown starts again from the floor. A team that missed entirely (everyone late) stands
  on the floor in B: a 2-tower reaches S2h (3 up) and its top jumps into s (A), then the countdown
  again. Someone over the pit under S2 when S2 goes lands on its floor (17) and is hauled up the
  tunnel's wall (5).

### 5. Le pont fragile (x 60-83, no death)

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
- Ruben jumping the bridge falls short into the pit, and drags the friend standing at its far end
  in with him (shortcut "Ruben leaps the fragile bridge"); both are hauled.

### Bot times (checker, deadline on)

| Players | Total | 1 relais | 2 marchepied | 3 catapulte | 4 escalier | 5 S2, pont + porte |
|---|---|---|---|---|---|---|
| 2 | 23.8 s | 4.3 s | 4.5 s | 3.6 s | 3.2 s | 8.3 s |
| 3 | 26.3 s | 4.1 s | 5.6 s | 4.0 s | 4.1 s | 8.7 s |
| 4 | 29.1 s | 4.0 s | 6.5 s | 4.5 s | 5.1 s | 9.2 s |
| 5 | 31.4 s | 3.9 s | 7.5 s | 4.4 s | 6.0 s | 9.7 s |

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
| The key's ledge | top 10, 6 over the cap | the catapult's swing | over the well, before the key, the highest things to stand on are the spent barbell (top 15.6) and the cap (16): a 3-tower tops at feet 10.8 / 11.2 (shortcuts at 2-3); a tower on a pad weighs it down (16.6); from the corridor nobody jumps that high (2 high); Ruben running off the corridor's end gives a full throw, but at 2 players the anchor is then in the well (F0 tops at 11.07, shortcut) |
| S2 / S2h | 4 / 3 over the floor | the countdown | S1 to the tunnel is 8 cells (shortcut); the roof caps a 2-tower on S1 (shortcut) |
| The tunnel from the S2 pit | 5 | a haul | a 3-tower tops at 4.8 |
| The fragile bridge | 3 cells in a 2-high tunnel | one friend at a time | a bonked jump covers about 2 (shortcut) |
| The bridge's pit | 3 deep | a haul, or a friend from Ruben's head (11.1) | a friend alone tops at 12.0 |

Catapult: launch 8 (cap; the barbell falls 6.4 with weight 2, from the gate a onto the raised near pad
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
| a 2-tower at the ledge instead of the PC tower (2 players) | over the PC tower, F0 on Ruben's head at the ledge's foot | the top rises to 3.9, the ledge is 4 |
| a tower in the well for the key (2-3 players) | a 2-tower / 3-tower on the far pad, Ruben the base, the top jumps for the ledge | Ruben sinks the pad (16.6): feet 11.8 at best (a tower on the cap, 11.2) |
| the barbell dropped on purpose, then a tower on it (2-3 players) | F0 presses his terminal from the cap with nobody on the pad, his neighbour the corridor's; Ruben stands on the spent barbell, the friends climb from the cap, the top jumps for the ledge | the barbell's top is 15.6: feet 11.7 (2-tower), 10.8 (3-tower); the ledge is at 10 |
| Ruben jumps onto the seesaw instead of the barbell (2 players) | Ruben runs off the corridor's end and jumps in the coyote time onto the raised near pad | it throws (8), but F0's rope is held from the well: feet 11.07 |
| a jump from S1 straight to the tunnel | F0 runs along S1 and leaps | 8 cells, 2 up: he lands in the pit under S2 |
| a 2-tower on S1 to the tunnel | F1 on F0's head at S1's end leaps (F0 alone at 2 players) | the roof over S1 caps the jump; the pit |
| Ruben leaps the fragile bridge | Ruben runs and jumps over it | the tunnel is 2 high: he bonks and drops into the pit |

### Accepted

- **The conveyor.** From 3 players a line that walks through tight keeps gate g open (a gate never
  shuts on a body): q is not needed. Same speed as the relay, and it needs the whole line to move
  together; at 2 players the line is too short (it spans 1.7 of the 2 cells from p to the gate).
- **A 3-tower at the ledge (3+ players).** Ruben's head, a friend, a friend: the top reaches the ledge
  (4.8 over 4; computed, not built by the bots). Only he is up; the others still need the PC tower or a 4-cell haul each (1.6 s, Ruben
  3.3 s). Slower than pushing the PC tower (2.2 s) and hopping.
- **A 4-tower on the spent barbell (4-5 players).** Its top would jump to feet 9.9 (the ledge's top
  10; computed, not built): 0.1 to spare, from a tower on a 1-wide crate by the corridor's mouth. As
  slow as a restart, and much harder. A 4-tower on the cap tops at 10.3, a 3-tower anywhere in the
  well at 10.8 or lower.
- **Ruben for the barbell (3+ players).** With the line reordered so that Ruben walks the corridor
  ahead of the anchor, Ruben running off its end and jumping in the coyote time lands on the raised
  near pad hard enough for a full throw (8, measured at 2 players), and the anchor in the corridor
  swings F0 as with the barbell (computed, not built: the bots do not reorder the line). It is the
  same catapult, with Ruben's jump for the cue; the barbell stays on its gate (nobody presses the
  terminals).
- **A doorstop at the relay.** A body standing in gate g holds it open. Same relay.
- **A hit, then 2-towers.** Ruben can hit s alone from S1; the others then reach S2h (3 up) with
  2-towers. Slower than the countdown; it is also how a team that missed entirely gets back.

Closed by the skeptic's wave (probes in `waveC/coop09/fix2/` in the session's scratchpad): **the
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
| the barbell dropped from the cap | F0 steps back onto the cap and presses his terminal from there, with his neighbour: the barbell drops onto an empty pad | everyone holds R (restart), then the level | 36.6 / 40.5 / 44.7 / 47.8 s (both attempts, the wall on) |
| a late jumper at the countdown | F0 jumps 0.6 s after the others | he drops to the floor; Ruben jumps again on S2h (A); everyone back down and the countdown again | 28.0 / 31.6 / 35.8 / 38.9 s |
| Ruben on the fragile bridge behind the last friend | the last friend and Ruben walk onto it together: both drop into the pit | Ruben to the pit's middle, the friend climbs onto his head and jumps out on the far side, the friends haul Ruben | 25.1 / 27.7 / 30.5 / 32.7 s |

## Deadly moments

None in the level itself: every pit has a floor and no thing kills. The threat is the wall, and it
keeps the first beats safe at any sane pace (a replay in 60 s keeps about 2 s). An idle team is caught
by the wall by design (Ruben first, then the restart).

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
   the line to reorder (bodies block each other).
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

## Engine and client changes (each with tests)

- `levelFormat.ts`: `rubenSpawnsLeft` (the spawn order mirrored for the team's size; every other level
  unchanged). `coop09Partiels.test.ts`.
- `world.ts` (bookkeeping, not saved or hashed): `CoopStats.deadline`, `lastIn`, `lastInMargin`; a
  deadline death counts in `deadline` only (not `own` / `caused`).
  `titles.ts`: `redoublant()` and the bonus in `coopTitles`. Tests in `coop09Partiels.test.ts`; the
  titles test in `coopProps.test.ts` gained the new fields.
- `bots.ts` (addition): `paced(def, n, solution, factor)`.
- The skeptic's wave changed no engine or client code: the terminals, `together` and `cells` were
  there.
- Client: `deadlineCue.ts` (overview and countdown), `GroupCamera` takes a zoom floor, `CoopScene` uses
  both, `CoopHud` shows the countdown (`.coop-hud-deadline`).

## Probes

Scripts in `waveC/coop09/fix2/` in the session's scratchpad (this wave), `waveC/coop09/fix/` (the
critic's wave).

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
  signs; the end card with « Le Redoublant »; no console error. Not redone in the critic's wave or in
  this one (no port given): the terminals, the moved signs and door, the lid and the deeper seesaw
  are unchecked on screen.

## Open

- An anchor who keeps running right past the corridor's terminal after pressing (→ held 0.05 s
  past the press from 37.2 at 2 players, from 37.1 at 5; 0.1 s from 36.8) walks under the falling
  barbell or off the corridor's end with it: spent, a restart. Pressing ↓ stops nobody; a body that
  must stand by the barbell's column to hold the swing can always walk into it. Standing still, or
  letting go of → at the press, never does.
- F0 pressing from the cap (centre 39.6-40.4) drops the barbell for nothing (restart). The pad's
  slot is 0.2 wide and 0.6 deep, so the cap's edge is visibly higher; the terminal cannot be made
  narrower than a cell.
- At 3+ players, a third friend could press the corridor's terminal while the anchor stands at the
  corridor's very edge (over the column): the barbell on the anchor. The line's order (F0, the anchor,
  the others behind) keeps the edge free; not measured further.
- Not checked on screen this wave (above).
