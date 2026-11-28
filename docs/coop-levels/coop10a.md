# coop10a · Soutenance 1/3 · La montée

> « Bonjour, je vais vous présenter… euh. »

Files: `packages/shared/src/coop/levels/coop10a.ts` (the level),
`packages/shared/src/coop/levels/coop10a.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coopProps.test.ts` ("a heavy fragile floor…", the hatch's new rule),
`packages/client/src/coop/render/thingLayout.test.ts` ("fragile floors (Soutenance 1/3)", its frames).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop10a`.

## Idea

The first part of the finale, « la corde en vedette »: the stairwell up to the jury's room, made of
patterns the semester taught, one after the other, and the last one turned round.

- Human towers and trains of hauls (La Rentrée): the muret, then the stairwell's gap with its trust
  fall (« Saute, je te remonte ! »).
- The fragile floor (Le Labo Réseau's tile, Les Partiels' bridge): a footbridge under repair that
  holds one friend at a time and gives under Ruben, who is hauled out of the dip under it.
- Then the turnaround: the freight lift's hatch is a fragile floor that only Ruben breaks, and this
  time breaking it is the way. Ruben goes down first onto the lift, the friends drop onto his head
  (he is always the base: nobody can carry him), and the whole team rides up the shaft together
  (Le RU's tray: « Tout le monde dessus, il part ! »).
- At the top, the last train: off the column into the jury's room, each one hauling the next, Ruben
  last: « On te hisse, Ruben ! ».

No death is possible anywhere (no hazard, every column has a floor): the first part of the finale is
a crescendo of hauls and heights (from the hall's floor at 25 to the room's at 6, the camera scrolls
up the shaft), not of danger.

## Map

71 x 27. Rows are y (top 0), x left to right; "top 22" means feet at y 22. The team walks left.

```
          1111111111222222222233333333334444444444555555555566666666667
01234567890123456789012345678901234567890123456789012345678901234567890
#######################################################################   0
#######################################################################   1
###...............#####################################################   2
###...............#####################################################   3
###D..............#####################################################   4
###D.....K........#####################################################   5
###############g..#####################################################   6
################..#####################################################   7
################..#####################################################   8
################..#####################################################   9
################..#####################################################  10
################..#####################################################  11
################..###############............##########################  12
################..###############............##########################  13
################..###############.....................................#  14
################..###############.....................................#  15
################..###############.....................................#  16
############..................#.......................................#  17
############..........................................................#  18
################hh###########fff############g.........................#  19
################..###########...#############.........................#  20
################..###########...#############.........................#  21
################PP###########################..###########............#  22
##########################################################............#  23
##########################################################......S.....#  24
#######################################################################  25
#######################################################################  26
```

| Char / place | What | Where |
|---|---|---|
| `S` | spawns | x 64-68, floor top 25 (F0 on the left, Ruben on the right: the team walks left, F0 in front) |
| le hall | floor top 25, 11 high | x 58-69 |
| le muret | 3 high, 11 flat cells on top | face at x 58, top 22, x 47-57 |
| the gap | 2 wide, its floor 1 under the rim (top 23) | x 45-46 |
| the flight | top 19, 12 flat cells, open above (to row 12) | x 33-44 |
| `g` (flight) | grip: a non-slip floor's end over the gap | x 44, row 19 |
| the corridor | floor top 19, 2 high (rows 17-18) | x 12-32 |
| the beam | corridor 1 high over the footbridge's middle | x 30, row 17 |
| `f` | fragile footbridge (holds one friend; Ruben or two friends break it) | x 29-31, row 19, over a dip 3 deep (floor top 22) |
| `h` | the hatch: fragile, `heavy` (only Ruben's own weight breaks it) | x 16-17, row 19 (in the corridor floor) |
| the pit | 3 deep under the hatch | x 16-17, rows 20-21 |
| `P` | the freight lift: mover, need W, dy -13, speed 3, `waits` | x 16-17, row 22 (top 22), up to top 9 |
| the shaft | 2 wide, open from the corridor up to row 2 | x 16-17 |
| la salle du jury | floor top 6, 4 high | x 3-15, rows 2-5 |
| `g` (room) | grip: the room's lip over the shaft | x 15, row 6 |
| `K`, `D` | the key; the door (1 x 2) | (9, 5); x 3, rows 4-5 |

Signs (French, handwritten): « Salle du jury : dernier étage » and « Courte échelle ! » (hall),
« Tire ! » (on the muret), « Saute, je te remonte ! » (over the flight), « Passerelle en travaux :
un à la fois » (over the flight, by the corridor's mouth), « Monte-charge : poids lourds uniquement » and « Tout le
monde dedans ! » (on the wall over the corridor, either side of the shaft), « On te hisse, Ruben ! »
(in the room, over the lip), « Salle du jury » (printed, by the door).

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). The team spawns in
chain order with Ruben on the right and walks left: F0 in front, Ruben last, and every train keeps
that order. Times are the bots' at 2 / 5 players.

### 1. Le hall (x 47-69, 5.4 / 10.2 s)

The line against the muret, F0 in front (58.45), the one behind him (F1, Ruben at 2 players) right
behind. F0 climbs onto his head (« Courte échelle ! »), jumps on top (from a 2-tower: apex 0.9 over
the top) and walks on: he hauls the base up the muret's face, who hauls the next, and so on to Ruben
(« Tire ! »). Everyone walks towards x 47.6 and bunches up behind F0.

### 2. La cage d'escalier (x 33-57, 6.6 / 11.0 s)

The same tower, but the wall's foot is the gap: F0 climbs onto the base's head again, the base
carries him to the rim (47.45) and F0 jumps across onto the flight (0.9 over its lip). He walks on
along the flight; the base drops into the gap and is hauled up its 4-high face, and the train goes
on, Ruben last (« Saute, je te remonte ! »). The gap's floor is 1 under the rim: whoever falls in
alone climbs back out to the rim; a deeper gap jammed the train (see "Probes").

### 3. La passerelle en travaux (x 12-32, 5.9 / 7.6 s)

Into the corridor in rope order, F0 at the footbridge's near end (32.5). The footbridge holds one
friend: each one walks over while the next waits at the near end (« un à la fois »), under the beam
(1 high), which stops any jump over it. Ruben, last, steps on: it gives, he drops into the dip
(floor 22), and the friends walk on towards the hatch, his neighbour hauling him up the far face
(1.2 cells/s, 11 flat cells to x 18). Two friends on it at once break it too (recovery below).

### 4. Le monte-charge (x 12-18, 6.5 / 8.4 s): Ruben's moment

The hatch in the corridor floor is the lift's: « poids lourds uniquement ». The friends walk over it
to the dead end (it holds them: it counts only the heaviest body's own weight, and a friend weighs
1, whatever he carries); Ruben, last, steps onto it, it gives, and he drops 3 onto the freight lift.
The friends then drop onto his head one by one, the nearest first (the ones still up step up to the
hatch behind him, giving him rope); at 5 players the last one hops onto the column, whose top is
then 0.6 above the corridor's floor. The lift needs the whole team's weight (W, its label counts
"n/W"): with the last one on, it goes up the shaft (13 cells at 3 cells/s, 4.2 s; « Tout le monde
dedans ! »). It waits while anyone is still on it or just above it.

### 5. La salle du jury (x 3-17, 4.9 / 5.3 s)

The lift stops 3 under the room's floor. Off the column top first: at 5 players the top walks off
(feet 5.4), the next ones jump (feet 6.3, 7.2, 8.1: steps of 0.3, 1.2, 2.1) or are hauled by the one
up before them; at 2 players F0 jumps from Ruben's head (0.9 over the floor). Ruben, at the bottom,
is hauled up the last 3 cells by his neighbour (« On te hisse, Ruben ! »), 13 flat cells of room
behind the lip. The first one in walks over the key; the door at the far end.

### Bot times (checker)

| Players | Total | 1 hall | 2 stairwell | 3 footbridge | 4 lift | 5 jury + door |
|---|---|---|---|---|---|---|
| 2 | 29.3 s | 5.4 s | 6.6 s | 5.9 s | 6.5 s | 4.9 s |
| 3 | 33.9 s | 7.1 s | 8.6 s | 6.5 s | 7.0 s | 4.8 s |
| 4 | 37.4 s | 8.6 s | 9.1 s | 7.0 s | 7.3 s | 5.2 s |
| 5 | 42.6 s | 10.2 s | 11.0 s | 7.6 s | 8.4 s | 5.3 s |

The bots never hesitate; a team that knows the level should take 45-60 s at 2-3 players (the hauls
set the pace: they cannot go faster than 2.5 cells/s, Ruben 1.2), a little more at 5.

## Heights, windows and margins

| Where | Height | Who gets up | Margin / what stops the others |
|---|---|---|---|
| the muret | 3 (25 → 22) | a 2-tower: apex 21.1 | 0.9; alone, the apex is exactly 3.0 (shortcut) |
| rim → flight | 3 up, across 2 (22 → 19) | a 2-tower on the rim: 18.1 | 0.9; alone 3.0 exactly (shortcut) |
| gap → flight | 4 (23 → 19) | hauled | a 2-tower in the gap tops at 19.1 (0.1 short; harmless either way, see Accepted); a 3-tower gets up (Accepted) |
| the footbridge | 3 wide under a beam 1 high | walked over, one at a time | a jump from the near end bonks the beam and lands on it (shortcut) |
| the dip | 3 (22 → 19) | hauled; or a friend from Ruben's head (21.1 → 18.1) | alone 3.0 exactly (shortcut, Ruben) |
| the hatch | Ruben's own weight (2) | Ruben, wholly on it | friends never break it: two side by side, a tower, hopping (shortcut) |
| the lift | W | everyone on it | one friend left in the corridor: it waits (shortcut) |
| lift → room | 3 (9 → 6) | from Ruben's head (2 players): 5.1; off the column at 3-5 | 0.9; alone exactly 3.0 (shortcut, Ruben) |

Haul run-outs (the rules ask 5.5 + 0.8 x (players - 2), 7.9 at 5): 11 cells on the muret, 12 on
the flight, 11 beyond the dip (to the hatch), 13 in the room.

Rope: the longest link in the bot runs is 5.40-5.43 (the train's stop pulls, 2-5 players); at rest it
is never past 5.40.

## Variants by team size

None in the map. What changes with the team: who is the base of the towers (Ruben at 2 players, F1
from 3), how long the trains are (beats 1-2 take twice as long at 5), and the column on the lift (two
bodies at 2 players, five at 5, its top 0.6 above the corridor's floor and the last one hopping on).
The lift's need is W at every size.

## Shortcuts

Each is an ATTEMPT that must fail, at 2-5 players (`shortcuts` in the solution file; `npm test` runs
them):

| Shortcut | Why it fails |
|---|---|
| a lone friend jumps up the muret | 3 high, a lone jump tops at exactly 3 |
| Ruben on top of the tower at the muret | nobody can carry Ruben: he slides off |
| a lone friend jumps from the rim to the flight | 3 up: exactly the lone apex |
| a friend jumps over the footbridge | the beam over its middle (1 high) stops the jump; he lands on it |
| Ruben jumps over the footbridge (with a run-up) | same beam: he comes down on it and it gives |
| Ruben dragged over the footbridge (the friends walk on) | he walks onto it and it gives |
| Ruben climbs out of the dip alone | 3 deep |
| the friends break the hatch without Ruben (two side by side, a third on one's head from 4 players, all hopping) | it counts only the heaviest body's own weight (1) |
| the lift without the whole team (one friend still in the corridor) | need W |
| Ruben climbs into the jury's room alone (the friends wait by the lip) | 3 high |

### Accepted

- **A 3-tower in the gap (3-5 players).** Instead of carrying the tower to the rim, the base stands in
  the gap at the flight's face and two friends climb on: the top's feet reach 18.2, 0.8 over the
  lip (probe `gaptower.ts`). It is the same idea (a tower, then the train), built lower and slower; a
  2-tower there tops at 19.1, 0.1 short (under the rules' 0.3 margin, but it would only replace the
  rim's tower by the same tower: nothing is skipped either way).
- **The order of the drops onto the lift.** Any friend may drop first, onto Ruben or beside him (the
  pit is 2 wide): the lift goes as soon as everyone is on it, and at the top whoever stands on the
  lift's floor is hauled up like Ruben (recovery "a friend on the hatch…"). Ruben being the base is
  forced by the rules, not by the map: nobody can carry him.
- **Breaking the hatch needs Ruben wholly on it.** With a foot on the floor beside it he does not
  break it (he would stay up and leave the hole open behind him); he takes one more step.
- **The lift can start a little early.** The last friend jumping over the hole is counted for an
  instant (a friend in the air under a rider's rope weighs on the lift); the lift then waits part
  way up until he is on the column (see "Probes"). Not a shortcut: nobody gets up without him.
- **Friends left behind in the pit, Ruben hauled back out.** If the team hauls Ruben back out of the
  pit after he broke the hatch, a friend can then drop in before him, and Ruben dropping onto a
  friend in the 2-wide pit slides off into the free column only if there is one. Not seen in random
  play; a restart (R held) clears it if two friends fill both columns.

## Deadly moments

None. There is no hazard; every pit has a floor. The finale's danger is for parts 2 and 3.

## Ruben's active moment

The hatch. The friends cannot open the way: only Ruben's weight breaks it (« poids lourds
uniquement »), so he walks onto it, drops onto the lift first and is the base of the whole column
(he is the one nobody can carry). Before that, at 2 players he is the base of every tower (muret,
stairwell); at every size he breaks the footbridge and is the last one hauled, out of the dip and up
into the jury's room.

## Communication moment

The footbridge: « Un à la fois ! » (two friends on it at once break it and land in the dip), then
the hatch: « Ruben, saute dessus ! » and « Tout le monde dedans ! » (the lift counts the team: its
label shows n/W and it leaves only with the last one on). The trains' calls: « Courte échelle ! »,
« Saute, je te remonte ! », « On te hisse, Ruben ! ».

## Recoveries

Played to the end at 2-5 players (`recoveries`):

| Mistake | Way back | Bot times 2 / 3 / 4 / 5 |
|---|---|---|
| F0 falls short into the stairwell's gap | the base backs off the rim and hauls him back up the gap's side; everyone bunches up behind the rim again; the tower again | 33.1 / 37.7 / 41.2 / 46.5 s |
| two on the footbridge at once (F0 and F1; at 2 players F0 and Ruben) | it gives under both; the top one climbs onto the other's head in the dip, the bottom one carries him to the dip's far end (out from under the beam), he jumps out (21.1 → 18.1) and everyone walks on, hauling the ones in the dip | 30.6 / 38.0 / 40.9 / 47.9 s |
| a friend on the hatch when Ruben breaks it | both land on the lift side by side; the others drop in on heads; at the top the friend on the lift's floor is hauled up (at 2 players he climbs onto Ruben's head first) | 29.7 / 34.7 / 38.5 / 43.2 s |

The beat-4 bots place the friends by position, not by role, so after a mistake that changes the
line's order (the footbridge recovery) the same phases still finish.

## Probes

Scratch probes (not committed) are in the session scratchpad, `waveD/coop10a/p/` (harness `h.ts`).

- **Idle tails** (`idle.ts`): the bot solution cut every 0.2 s, then everyone idle for 90 s: 143 / 167
  / 184 / 211 tails at 2 / 3 / 4 / 5 players, 0 deaths, 0 bodies still moving in the last 3 s, no link
  at rest past 5.5, longest link 5.400.
- **Random play** (`random.ts`): from the start of each of 8 phases (the hall, the stairwell's tower,
  the corridor, Ruben on the footbridge, the walk over the hatch, Ruben on the hatch, the lift, the
  jury's room), 12 s of random keys then 60 s idle, 60 seeds per phase and size; and 25 s of random
  keys then 60 s idle, 25 seeds: 0 deaths (none possible), 0 endless motion, 0 links at rest past
  5.5, no run past 5.5 longer than 0.1 s; longest link 5.513 (4 players, from the corridor).
- **The lift with one friend still out** (`liftdrag.ts`, 2-5 players, 10 s of hops, leans or slow
  steps by the last friend at the hatch's edge, then 30 s idle): standing beside the hole he never
  starts it. Crossing the hole in the air, he counts for an instant as hanging from the column (the
  lift's load counts friends hanging from its riders) and the lift starts, then waits where it is
  once he lands on the far side (up to 0.41 of its way, 5.3 cells): the column rests, the longest
  link 5.40, and it goes on as soon as he drops onto the column. Never a freeze past the stop.
- **Train jams** (`trainjam.ts`): each walker of a haul starts after a random delay of 0-1.5 s, 60
  seeds per size: every haul (muret, stairwell, dip, jury) is up within 30 s at 2-5 players. The
  first map had the gap's floor 3 under the rim (a copy of La Rentrée's trench); there the stairwell
  train jammed in 47 of 60 runs at 5 players (5 of 60 at 4): the one behind dropped onto the head of
  the one being hauled up the face, with Ruben standing on the gap's floor taut below him, and
  nobody could move but the rider stepping off. A 5-deep gap still jammed 27 of 60, a 3-wide gap
  jammed the bots themselves. With the floor 1 under the rim the hauled body is up before the rider's
  link to Ruben reaches the stop: 0 of 60 at every size.
- **The heavy hatch** (`straddle.ts`, `edge.ts`, `pitglitch.ts`): with a plain fragile hatch the
  friends walking over it in a line broke it at 3-5 players and fell into the pit before Ruben; Ruben
  dropping onto friends in a narrow pit (nowhere to slide off) ended overlapping them or inside the
  lift's cell. The `heavy` rule makes that order impossible (the pit opens only under Ruben); every
  team walking over together now leaves Ruben in the pit and the friends at the dead end.
- **Ruben left hanging in the shaft** (random seed 28 at 3 players, beat 5): Ruben hopped off the
  lift at the lip, the lift went down (nobody within 4 above it) and he hung in the shaft. Without the
  room's grip the idle anchors slid into the shaft and the team fell back onto the lift (no death; it
  brought them up again); with it they rest at the lip (link 4.82) until someone hauls.

## Deviations from the plan, and why

- **The fragile floor is used both ways.** The plan's sheet asks for a fragile floor that Ruben breaks
  and over or around which he is hauled: that is the footbridge (beat 3). The hatch (beat 4) is the
  same family turned round, as the rules ask of a level's idea (shown, then turned).
- **A new fragile option, `heavy`.** Needed for the hatch (see "Probes"). It only acts where a level
  sets it; no other level uses it.
- **No catch pit with a kill line.** The gap and the dip have floors: the first beats never kill,
  and the finale's danger belongs to its later parts.

## Engine notes

- `fragile.heavy` (levelFormat.ts, props.ts `heaviestOn`): the floor's load is the own weight of the
  heaviest body standing right on it and wholly on it (a friend 1, Ruben 2), not what it carries or
  holds on the rope. Test: `coopProps.test.ts`, "a heavy fragile floor holds any number of friends
  and breaks only under Ruben standing wholly on it" (the plain one beside it gives under two friends).
- Client: a heavy fragile floor has its own frames (`fragileFrame`, thingLayout.ts), drawn with a
  kettlebell marked "2" (thingViews.ts `drawFragile`). Test: `thingLayout.test.ts`.
- rope.ts, coopController.ts and world.ts untouched; no new state (the snapshot already carries each
  fragile's load and broken flag).
