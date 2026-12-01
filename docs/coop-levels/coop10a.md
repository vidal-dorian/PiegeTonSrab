# coop10a · Soutenance 1/3 · La montée

> « Bonjour, je vais vous présenter… euh. »

Files: `packages/shared/src/coop/levels/coop10a.ts` (the level),
`packages/shared/src/coop/levels/coop10a.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coop10aMontee.test.ts` (the freight lift never lets a body through it
and goes up with Ruben and a friend side by side on it; the trou de mémoire holds an idle team),
`packages/client/src/coop/coopProps.test.ts` ("a heavy fragile floor…", the hatch's rule; "a lift
going up never lets a body landing on it through"; "a lift that waits goes up with a friend
straddling two riders' heads"),
`packages/client/src/coop/render/thingLayout.test.ts` ("fragile floors (Soutenance 1/3)", its
frames, and the heavy hatch never showing the stress frame).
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
- And the last catch, the first danger: the USB key has fallen into the « trou de mémoire », a catch
  pit in the jury's room (Le Labo Réseau's shaft A and its key reached hanging in a shaft). F0 jumps in over its curb
  (« Rattrape-moi ! »), the rope catches him, he takes the key on the way down, and the team hauls
  him back up (« Tire ! »).

A crescendo of hauls and heights (from the hall's floor at 25 to the room's at 6, the camera scrolls
up the shaft). Until 2026-12-01 no death was possible before the very top; since the traps the
footbridge's rebar kills a jump at it (beat 3, see "Traps (2026-12-01)"). The trou de mémoire stays
the level's one deadly place to fall into, and only the whole team in it dies.

## Map

71 x 27. Rows are y (top 0), x left to right; "top 22" means feet at y 22. The team walks left.

```
          1111111111222222222233333333334444444444555555555566666666667
01234567890123456789012345678901234567890123456789012345678901234567890
#######################################################################   0
#######################################################################   1
###...............#####################################################   2
###...............#####################################################   3
###.....D.........#####################################################   4
###..g..D.........#####################################################   5
###..##########g..#####################################################   6
###.K###########..#####################################################   7
###..###########..#####################################################   8
###..###########..#####################################################   9
###..###########..#####################################################  10
###..###########..#####################################################  11
###..###########..###############............##########################  12
###..###########..###############............##########################  13
###..###########..###############.....................................#  14
###..###########..###############.....................................#  15
###..###########..###############.....................................#  16
###..#######..................#x......................................#  17
###..#######..........................................................#  18
###..###########hh###########fff############g.........................#  19
###..###########..###########...#############.........................#  20
###..###########..###########...#############.........................#  21
###..###########PP###########################..###########............#  22
###..#####################################################............#  23
###..#####################################################......S.....#  24
###..##################################################################  25
###..##################################################################  26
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
| `x` | rebar: spikes pointing down under the corridor's ceiling (traps, 2026-12-01) | (31, 17), beside the beam, over the footbridge's near cell (deadly from 17 to 17.45) |
| `f` | fragile footbridge (holds one friend; Ruben or two friends break it) | x 29-31, row 19, over a dip 3 deep (floor top 22) |
| `h` | the hatch: fragile, `heavy` (only Ruben's own weight breaks it) | x 16-17, row 19 (in the corridor floor) |
| the pit | 3 deep under the hatch | x 16-17, rows 20-21 |
| `P` | the freight lift: mover, need W, dy -13, speed 3, `waits` | x 16-17, row 22 (top 22), up to top 9 |
| the shaft | 2 wide, open from the corridor up to row 2 | x 16-17 |
| la salle du jury | floor top 6, 4 high | x 6-15 (the room's air x 3-17, rows 2-5) |
| `g` (room) | grip: the room's lip over the shaft | x 15, row 6 |
| le trou de mémoire | catch pit, bottomless: the kill line (y 28) 23 under the curb's top, 22 under the room's floor | x 3-4, from row 2 down |
| the curb | 1 high, its top a grip (`g`): the pit's rim | x 5, row 5 (top 5); its face at x 6 |
| `K` | the USB key, in the pit, 1 under the room's floor | (4, 7) (its box y 7.25-7.75) |
| `D` | the door (1 x 2) | x 8, rows 4-5 |

Signs (French, handwritten): « Salle du jury : dernier étage » and « Courte échelle ! » (hall),
« Tire ! » (on the muret), « Saute, je te remonte ! » (over the flight), « Passerelle en travaux :
un à la fois » (over the flight, by the corridor's mouth), « Monte-charge : poids lourds uniquement » and « Tout le
monde dedans ! » (on the wall over the corridor, either side of the shaft), « On te hisse, Ruben ! »
(in the room, over the lip), « Salle du jury » (printed, over the door), « Trou de mémoire » (printed,
over the pit) and « Rattrape-moi ! » (on the wall under the room, by the pit).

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
(1 high), which stops any jump over it; since 2026-12-01 the rebar beside the beam, over the
footbridge's near cell, kills a jump from the near end (« Fers à béton : on ne saute pas »). Ruben, last, steps on: it gives, he drops into the dip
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
dedans ! »). At the top it waits while anyone is still on it or just above it; part way up, with
someone gone off it, it waits only for a body over it that it does not carry (a hop, a friend on
the room's lip) and otherwise takes its riders back down, so whoever stepped off can board again.

### 5. La salle du jury (x 6-17, 3.5 s at every size)

The lift stops 3 under the room's floor. Off the column top first: at 5 players the top walks off
(feet 5.4), the next ones jump (feet 6.3, 7.2, 8.1: steps of 0.3, 1.2, 2.1) or are hauled by the one
up before them; at 2 players F0 jumps from Ruben's head (0.9 over the floor). Ruben, at the bottom,
is hauled up the last 3 cells by his neighbour (« On te hisse, Ruben ! »), 10 flat cells of room
behind the lip (to the curb).

### 6. Le trou de mémoire (x 3-8, 3.9 / 4.0 s): the catch

The line against the curb, F0 in front (6.45), his neighbour (F1, Ruben at 2 players) right behind.
F0 jumps over the curb into the pit (« Rattrape-moi ! »): he takes the key on the way down (1 under
the room's floor) and the rope catches him, hanging under the curb's corner (feet 8.1 at the lowest
in the bots' run, 8.4 at rest once his anchor has slid up to the curb). Everyone walks back towards
the shaft, hauling him up the pit's wall and over the curb (« Tire ! »); he opens the door on the
way (it is 2 cells past the curb), and everyone goes in.

The curb is the pit's guard: an anchor stands against it, not on a floor's end, so neither his idle
slide nor a chain falling in drags him over (see "Probes": with a flat rim and a grip end, a chain
falling in dragged the anchor off it). Only the whole team in the pit dies.

### Bot times (checker)

| Players | Total | 1 hall | 2 stairwell | 3 footbridge | 4 lift | 5 jury | 6 trou de mémoire + door |
|---|---|---|---|---|---|---|---|
| 2 | 31.8 s | 5.4 s | 6.6 s | 5.9 s | 6.5 s | 3.5 s | 3.9 s |
| 3 | 36.6 s | 7.1 s | 8.6 s | 6.5 s | 7.0 s | 3.5 s | 4.1 s |
| 4 | 39.6 s | 8.6 s | 9.1 s | 7.0 s | 7.3 s | 3.5 s | 3.9 s |
| 5 | 44.7 s | 10.2 s | 11.0 s | 7.6 s | 8.4 s | 3.5 s | 4.0 s |

(Before the fix stage, without beat 6: 29.3 / 33.9 / 37.4 / 42.6 s.)

The bots never hesitate; a team that knows the level should take 45-60 s at 2-3 players (the hauls
set the pace: they cannot go faster than 2.5 cells/s, Ruben 1.2), a little more at 5 (probably over
60 s).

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
| the key in the pit | its box at y 7.25-7.75, 1-1.75 under the room's floor | whoever falls in with his anchor within about 2 cells of the curb: lowest feet 8.0-8.1 with the anchor 1 cell back, 7.3 with him at 8.5 | from the anchor at 9 / 10, 6.9-7.1 / 6.7-6.9 (short); his idle slide then lowers him onto it within 7-10 s |
| pit → room | hauled over the curb (top 5) | hauled | a body hanging in the pit has nothing to climb on |
| the kill line | y 28, 23 under the curb's top | | a chain of four friends hanging from Ruben at the curb rests with the lowest feet at 23.2 (top 22.3) |

Haul run-outs (the rules ask 5.5 + 0.8 x (players - 2), 7.9 at 5): 11 cells on the muret, 12 on
the flight, 11 beyond the dip (to the hatch), 10 in the room from the shaft's lip to the curb, and
10 from the curb back to the shaft for the haul out of the pit.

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
| a lone friend jumps from the rim to the flight | 3 up: exactly the lone apex (since the shove, 2026-11-30, the others first step back behind F0: the haul bunches the team at the floor's end and the ones behind shoved F0 0.5 past the rim's spot; walking back he leaned on two friends and could not shove them) |
| a friend jumps over the footbridge | since 2026-12-01 his head meets the rebar over the near cell: he dies (before, the beam stopped the jump and he landed on the footbridge) |
| Ruben jumps over the footbridge (with a run-up) | the rebar: he dies (before, he came down on it and it gave) |
| the next one hops onto the footbridge behind the first (traps, 2026-12-01) | F0 walks onto it; the next one steps up to the near end and hops after him (held 0.1 s): the rebar, he dies |
| Ruben dragged over the footbridge (the friends walk on) | he walks onto it and it gives |
| Ruben climbs out of the dip alone | 3 deep |
| the friends break the hatch without Ruben (two side by side, a third on one's head from 4 players, all hopping) | it counts only the heaviest body's own weight (1) |
| the lift without the whole team (one friend still in the corridor) | need W |
| Ruben climbs into the jury's room alone (the friends wait by the lip) | 3 high |

Beat 6 has no shortcut to fail: the key is in the pit, below the room's floor, and the only way to it
is falling in (the catch). A friend on the curb's top cannot reach down to it (its box starts 2.25
under his feet).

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
  instant (a friend in the air under a rider's rope weighs on the lift); the lift waits while he is
  in the air over it and goes back down once he has landed beside the hole, and leaves again when he
  drops onto the column (see "Probes"). Not a shortcut: nobody gets up without him.
- **Three side by side on the lift's floor stop it under the corridor's ceiling.** The lift is 2
  wide and the corridor crosses the shaft: on the way up, while its floor is level with the
  corridor, a body can walk onto it beside two others; one of the three is then over its edge, and
  his head meets the corridor's ceiling beside the shaft. The lift never leaves a rider who cannot
  follow (that is how bodies fell through it), so it stops there, its label at W/W. A lone rider
  over its edge is slid back over it by its guide rails (the last friend's hop at 5 players); three
  abreast have no room. The way out is for the one beside the shaft to step off into the corridor:
  the lift goes back down and he drops in again onto a head. If that one is Ruben, two friends stand
  on the floor and he has no column left (nobody can carry him): one of them climbs onto the other
  column first, then Ruben drops in. The last skeptic (integration, 2026-11-29) found no single move
  that frees it, but that sequence works: 6 of 6 when the one over the edge is a friend, and 15/18,
  14/18, 8/24 and 16/24 tries for the four Ruben stalls, each failure landing back in the same stall
  so the team just tries again; a restart (R held) is the last resort, not the only one. Random keys
  on the lift reach it in 6 of 1440 runs (Probes); a team riding still never does.
- **An eager step-off sinks the lift.** If the top friend walks or jumps into the jury's room before
  the lift reaches the top, the lift's load drops and, part way, it goes back down with the other
  riders (it waits for a lighter load only at the top, so nobody is left under its slab). Seen in up
  to 14 of 16 walking cases and 15 of 16 jumping cases at 4-5 players (last skeptic, `early.ts`).
  Not a soft-lock: 90 s idle tails give 0 deaths and 0 endless motion in 384 cases, and beat 5's
  haul from the room then finishes in 16 of 16 cases at every size, about 7-9 s later. The one
  moving case is the friend in the room sliding back to its lip over about 25 s, then at rest.
- **Friends left behind in the pit, Ruben hauled back out.** If the team hauls Ruben back out of the
  pit after he broke the hatch, a friend can then drop in before him, and Ruben dropping onto a
  friend in the 2-wide pit slides off into the free column only if there is one. Not seen in random
  play; a restart (R held) clears it if two friends fill both columns.

## Traps (2026-12-01)

Dorian asked for traps from level 5 on, to make progressing harder. La montée gets one new trap; a
second one was built, measured and taken out (below). Probes in the session's scratchpad (`all.mts`
plays the solution, every shortcut and recovery at 2-5 players; `idle.mts`, `edge.mts`, `rand.mts`,
`saw.mts`, `saw2.mts`).

| Trap | Where | What it punishes | Why it is fair |
|---|---|---|---|
| rebar: `spikes` pointing down (`x`) | (31, 17): under the corridor's ceiling beside the beam, over the footbridge's near cell (deadly from 17 to 17.45) | a jump at the footbridge from its near end (over it, or onto it after the one crossing: the impatient « un à la fois »); the old shortcuts there now die instead of landing on it | walking under it is safe (a head 0.75 under the points), and nothing in the route jumps there; it only kills a hop whose body is more than 0.1 over the footbridge (centre 32.3 or less), and a waiter overhanging the footbridge at all (centre under 32.4) already counts on it and breaks it with a friend crossing (`edge.mts`, 3 players): the spot « un à la fois » asks for (bots: 32.5) is safe to fidget on; a hop from further back, under the open stairwell, enters the corridor under the points; sign « Fers à béton : on ne saute pas » over it |

Deadly moments: 2 (before: 1): the rebar and the trou de mémoire. Beats 1-2 stay safe.

Bot times (checker), before and after: 31.8 / 36.6 / 39.5 / 44.4 s at 2 / 3 / 4 / 5 players,
unchanged (the "Bot times" table above, 39.6 / 44.7 at 4 / 5, was measured on an earlier tree; the
checker gives 39.5 / 44.4 with or without the trap). No deadline in this level.

New shortcut: "the next one hops onto the footbridge behind the first" (F0 walks onto its middle, the
next one steps up to the near end and hops after him): dies at (32.2-32.3, 17.6-17.7) in its ATTEMPT,
2-5 players. Now failing by death too: "a friend jumps over the footbridge" (32.3, 17.5-17.7) and
"Ruben jumps over the footbridge" (32.3, 17.4-17.5), 2-5 players. Every other shortcut fails as
before; every recovery finishes, with the same times (the jump out of the dip from a friend's head
in « two on the footbridge at once » is on the far side, clear of the rebar).

Tried and taken out:

- **Rebar on the far side of the beam too** (29, 17): the recovery « two on the footbridge at once »
  died there (its jump out of the dip from the bottom one's head, at 28.8). Only the near side.
- **A saw over the trou de mémoire** (a short hop, not a dive, into the catch). Over the curb (5, 2)
  every hop held 0.16 s or more died: too precise. Over the pit's far column (3, 2) it was
  forgiving (any hop held up to 0.25 s, or a full jump steered to 4.4, passed; a full leap at the far
  wall died: `saw2.mts`), and the solution and every recovery finished with a short hop. But
  `coop10aMontee.test.ts` (« the trou de mémoire » tests, not a file of this task) drops F0, and at 5
  players four friends, in with a full jump steered to 3.8, which any saw over the pit kills; so it
  is out. It is a candidate if that test is allowed to take a short hop.
- **Spikes in a corridor's floor**: a bonked jump in a 2-high corridor clears about 1.5 cells with
  the feet 0.35 up, too precise for a 1-cell trap; and every floor of this level is used by the trains
  (the gap and the dip are dropped into on purpose, the haul run-outs are counted cell by cell, the
  dead end is full at 5 players).
- **Rebar in the jury's room ceiling**: it kills the trust fall's full jump (the test above) and the
  2-player recovery's hop back over Ruben.

Probes:

- Idle tails (`idle.mts`, the solution cut at every phase start and 0.3 / 1.0 s into it, then 30 s
  idle): 0 deaths in 288 tails; the recoveries « two on the footbridge at once » and « two in the
  trou de mémoire » the same way: 0 in 294 and 291.
- Random keys for 12 s then 20 s idle from the corridor's line-up (`rand.mts`, 30 seeds per size):
  5 / 12 / 16 / 24 of 30 die on the rebar at 2 / 3 / 4 / 5 players, all during the keys (a jump every
  0.5 s on average, by bodies standing on the footbridge's edge); no death in an idle tail. Random
  keys jump far more than players waiting their turn, but it says how strong the rule is.

## Deadly moments

Two since 2026-12-01 (one before): the footbridge's rebar (beat 3, a jump at the footbridge; see
"Traps (2026-12-01)") and, at the very end, the trou de mémoire. It is a catch pit (the kill line 23 under its rim, the
rules ask at least 6), so a fall into it is caught by the rope: one, two, three or (at 5 players)
four friends in it hang from whoever stands against the curb, and an idle team rests like that for
good (probes below). Only the whole team in the pit dies: at 2 players both jumping in, at 5 all
five. Nothing else in the level kills but the rebar (every other pit has a floor).

## Ruben's active moment

The hatch. The friends cannot open the way: only Ruben's weight breaks it (« poids lourds
uniquement »), so he walks onto it, drops onto the lift first and is the base of the whole column
(he is the one nobody can carry). Before that, at 2 players he is the base of every tower (muret,
stairwell); at every size he breaks the footbridge and is the last one hauled, out of the dip and up
into the jury's room. At the trou de mémoire, a friend jumps in; Ruben can (he is caught like anyone,
and is the best anchor), but the bots keep him out.

## Communication moment

The footbridge: « Un à la fois ! » (two friends on it at once break it and land in the dip), then
the hatch: « Ruben, saute dessus ! » and « Tout le monde dedans ! » (the lift counts the team: its
label shows n/W and it leaves only with the last one on). The trains' calls: « Courte échelle ! »,
« Saute, je te remonte ! », « On te hisse, Ruben ! ». At the top the trust fall: « Rattrape-moi ! »
(the anchor must be ready, within about two cells of the curb, or the key stays below him), then
« Tire ! ».

## Recoveries

Played to the end at 2-5 players (`recoveries`):

| Mistake | Way back | Bot times 2 / 3 / 4 / 5 |
|---|---|---|
| F0 falls short into the stairwell's gap | the base backs off the rim and hauls him back up the gap's side; everyone bunches up behind the rim again; the tower again | 35.6 / 40.5 / 43.4 / 48.5 s |
| two on the footbridge at once (F0 and F1; at 2 players F0 and Ruben) | it gives under both; the top one climbs onto the other's head in the dip, the bottom one carries him to the dip's far end (out from under the beam), he jumps out (21.1 → 18.1) and everyone walks on, hauling the ones in the dip | 33.1 / 40.7 / 43.6 / 49.8 s |
| a friend on the hatch when Ruben breaks it | both land on the lift side by side; the others drop in on heads; at the top the friend on the lift's floor is hauled up (at 2 players he climbs onto Ruben's head first) | 32.2 / 37.5 / 40.6 / 45.2 s |
| two in the trou de mémoire (from 3 players F0 and F1 jump in together; at 2 players, where two in is death, Ruben goes in instead of F0) | the next one, against the curb, holds both; everyone walks back, hauling them up one after the other (at 2 players F0 hops back over Ruben, Ruben takes the key and F0 hauls him up) | 33.5 / 39.0 / 41.9 / 47.0 s |

The beat-4 bots place the friends by position, not by role, so after a mistake that changes the
line's order (the footbridge recovery) the same phases still finish.

## Probes

Scratch probes (not committed) are in the session scratchpad: the design's in `waveD/coop10a/p/`
(harness `h.ts`), the critic's in `waveD/coop10a/cp/`, the fix stage's in `waveD2/coop10a/fix/p/`
and `waveD2/coop10a/fix/probes/` (the critic's probes pointed at this tree).

### Second fix stage (2026-11-29, the skeptic's lift stall)

Probes in `waveD2/coop10a/fix2/` (`my/` the skeptic's probes and mine, `cp/` the critic's, `p/` the
design's, all pointed at this tree).

- **The lift stalled with the whole team on it** (reproduced with the skeptic's `st1.ts`, 3 players:
  F0 at 16.78 on F1's head and over Ruben's by 0.106, load 4 = need 4, p 0 for good). The first fix
  stage let a `waits` lift rise only as far as every rider could follow, and the straddler's feet
  (standing on F1, not on Ruben) stopped Ruben: room 0. Now what the lift carries goes up with it,
  top first (Engine notes); the same pose rides to the top (feet 9.0, everyone on). Before / after:
  - side by side on the lift, then the others drop in at a swept x (`straddle.ts`, recovery « a
    friend on the hatch… », 90 drops a size): every drop that put everyone in the pit stalled (22 /
    45 / 24 at 3 / 4 / 5 players); now every drop that gets everyone on reaches the top (174 of
    270; the other 96 are drops at the hole's edge that stay up in the corridor, lift at 0);
  - natural drops after Ruben broke the hatch (`drops.ts`, 49 drop pairs a size): 4 stalls of 40
    complete pairs at 5 players; now 0 (42 / 36 / 40 complete at 3 / 4 / 5);
  - the skeptic's `unstall.ts` start (the drop sequence that stalled): the lift is now at the top
    when it starts;
  - random keys at the lift (`ul2.ts`, the critic's `underlift.ts` with a stall flag, 1440 runs):
    the lift stalled with W on it 44 times (1 / 16 / 15 / 11 at 2-5 players), now 6 (0 / 1 / 3 / 2),
    all three abreast on its floor under the corridor's ceiling (Accepted); none at p 0. Bodies
    under the lift 0, deaths 0, links past 5.45 at rest 0, before and after;
  - the critic's `midshaft.ts` (40 seeds a size): 3 of 40 not recovered by its simple moves at 3
    players, all straddle stalls; now 0 at every size (1 / 1 / 2 / 0 runs at 2-5 players part way,
    at most p 0.08, all recovered).
- **The last friend's hop at 5 players** (`hop5.ts`: from the bots' state before the last drop, he
  jumps to or walks to x 15.6-18.4, 112 tries a size): with the riders' rule alone the lift stopped
  0.5 up in 22 of 112 at 5 players, his head under the corridor's ceiling beside the shaft (he
  landed over the column's edge); 0 at 3-4. With the guide rails, 0 at every size: every try that
  starts the lift ends at the top (86 at 5 players; the others missed the column).
- **Three abreast on the lift's floor** (`pinned.ts`: the 6 stalls of `ul2.ts`, then from each one):
  the one beside the shaft stepping off into the corridor and dropping in again over the hatch
  works for both friends (2 of 2); for Ruben (4 of 6) the two friends on the floor leave him no
  column: one climbing onto the other column cleared 1 of 4 (`rubenpin.ts`), otherwise a restart (R
  held). Random keys for 30 s reach the top in 4 of 120 runs.
- **Part way up, the lift goes back down** when someone is off it and nobody it does not carry is
  over it (in the air, or on the room's lip); it used to wait wherever it was while anyone was still on it, and whoever had stepped off stood
  under its slab in the corridor for good: 0 of 12 such stalls recovered by stepping off, 8 of 12
  with the new rule before the guide rails. `hopsweep.ts` (the last friend hopping over the hole,
  640 hops): flagged 0, the lift never stopped above 0.25 with him in the corridor. `liftdrag.ts`:
  the lift starts for an instant at most up to 0.17 of its way and comes back down; with the friend
  holding → for 10 s (« lean-in ») he now hauls the riders back out of the pit and walks the team
  back to the footbridge's dip, where at 3 players he is left hanging against its face, bobbing 0.15
  (the wall bob below; before, the lift held the riders 0.1-0.17 up and he stayed in the corridor).
- **Endless wall bobs in random play** (the known rope defect, HANDOFF "Wall bob"). The design
  stage's "0 endless motion in phases 1-5" was too strong. `trace.ts` (the skeptic's random play: 15
  s of keys then 45 s idle, 40 seeds per beat and size, 8 beats from the hall to the jury's room): 4
  of 1280 runs still move in the last 3 s, all at 5 players: 3 from the corridor's start (seeds 12,
  13, 27: two bodies hanging at the two holes' faces at once, the stairwell gap's at x 45 and the
  dip's at x 32, after the keys dragged the chain back over both; 0.06-0.15 in the last 3 s) and 1
  from the walk over the hatch (seed 26, Ruben hanging at the dip's face). A single move by one body
  ends it in 7, 4 and 15 of the 15 tried for seeds 12, 13 and 27 (`poke.ts`). The skeptic's seeds (4
  players seed 3, 5 players seed 13) came from another seeding of the same probe; their poses are
  these two. Paused and eased hauls (`haulpause.ts`) and the idle tails, the level's natural poses,
  never bob (below).
- **Beat 6, the team back down the shaft** (5 players, `random.ts` seed 31 from the line at the
  curb, reproduced: 0.50 in the last 3 s): the keys walked the whole team back over the room's lip
  and down the shaft onto the lift (back at the bottom, empty), two friends left hanging side by
  side in the hatch's hole from the two in the corridor. No death; 1 run of 40 (0 at 2-4 players).
  The anchor walking towards the hatch, the anchor jumping or Ruben jumping ends it (3 of 15 single
  moves, `poke.ts`), and the team rides up again. Also from beat 6 (3 players, seed 22 from the jump
  into the pit): the keys put F0 into the shaft instead, hanging from F1 on the room's floor; F1
  creeps to the lip's grip end and the chain is at rest by 70 s (still moving at 45 s, so the probe
  counts it; the same on the skeptic's tree).

### Fix stage (2026-11-29)

- **Bodies through the freight lift** (the critic's `underlift.ts`, unchanged: three start states at
  the lift, 120 seeds each, 1-10 s of random keys, then 6 s idle): bodies under the lift at the end
  94 of 1440 runs before (2 / 3 / 4 / 5 players: 2+1+1, 18+13+8, 8+16+6, 9+10+2), **0 of 1440**
  after. Deaths 0, links past 5.45 at rest 0, both before and after. "Still in the air" 8 of 1440
  both before and after (the same kind of rest: a friend hanging 0.1-0.4 over the lift at the
  shaft's wall, link 4.65, still; he lands as soon as anyone moves). Two causes, both traced: the
  lift rising into a body landing on it in the same step, and the lift rising under Ruben whose head
  a friend's feet held down (Engine notes).
- **The lift with one friend still out** (`liftdrag.ts`, re-run): unchanged, it starts for an
  instant at most up to 0.41 of its way and waits; never a freeze, longest link 5.40 at rest.
- **The heavy hatch's stress frame** (`probes/stress2.ts`, the frame the client picks during the
  bots' run): the hatch showed "stress" for 0.17 / 0.30 / 0.41 / 0.53 s at 2 / 3 / 4 / 5 players
  with the old rule (always under one friend, load 1), **0 s** now; the footbridge keeps it (0.54 /
  1.09 / 1.64 / 2.17 s, load 1: one more and it gives).
- **Idle tails** (`idle.ts`): the bot solution cut every 0.2 s, then everyone idle for 120 s: 156 /
  180 / 195 / 220 tails at 2 / 3 / 4 / 5 players, 0 deaths, 0 bodies still moving in the last 3 s, no
  link at rest past 5.5, longest link 5.400. (With 90 s, 3 tails at 3 players cut during the haul out
  of the pit still crept: the anchor slides up to the curb at about 0.05 cells/s and stops there, at
  rest by 88 s.)
- **Random play** (`random2.ts`): from the start of each of 11 phases (the 8 above, plus the line at
  the curb, the jump into the pit, the haul out of it), 12 s of random keys then 120 s idle, 60 seeds
  per phase and size. Phases 1-5: 0 deaths, 0 endless motion, 0 links at rest past 5.5, no run past
  5.5 over 0.1 s, longest link 5.513. Beat 6 (deaths of 60 from the line / the jump / the haul):
  15 / 27 / 50 at 2 players, 11 / 19 / 37 at 3, 9 / 18 / 24 at 4, 8 / 14 / 14 at 5. Random keys
  next to a deadly pit put the whole team in; every death that came after the keys stopped (16 of
  them) is a team already wholly in the pit, falling, when they stopped (each traced): no idle team
  slid into it. One endless motion (4 players, from the haul, seed 40): F0 left hanging 0.5 under the
  curb's top against the pit's wall, bobbing 0.05 for 400 s: the known wall bob (HANDOFF), in a pose
  the team leaves by hauling. One run past 5.5 for 0.12 s during the keys (5 players, longest 5.777).
  For comparison, the first version of the pit (a flat rim with a grip end, the key 4 under it, the
  anchor at the very edge) died 18 / 49 / 58 at 2 players and 20 / 42 / 52 at 3, and had deaths 1-1.5
  s after release with only part of the team in: a chain falling in dragged the anchor off the grip
  end.
- **The trou de mémoire held** (`memory.ts`, from the line at the curb, m friends jumping in
  together, everyone else idle, then 90 s idle): 1 to 4 friends in (up to 4 at 5 players) never die,
  the chain rests (lowest feet 8.4 / 13.2 / 18.1 / 23.2 for 1 / 2 / 3 / 4 in, the kill line at 28),
  links at most 5.06, nothing moving; the anchor ends against the curb (centre 6.40). Ruben in it
  at 2 players (F0 anchoring): rests at 8.56 with the key, and F0 hauls him out. Only the whole team
  in dies. The key: lowest feet 8.0-8.1 with the anchor 1 cell back from the curb, 7.3 at 8.5 (both
  take it), 6.9-7.1 at 9 and 6.7-6.9 at 10 (not at once; the idle anchor's slide then lowers him onto
  it in 7-10 s) (`keywin.ts`).
- (Superseded by the second fix stage below for the lift's riders: the "waits" rule here stalled
  the lift with the whole team on it.)
- The idle tails, the lift probes and random play from beats 4-5 were re-run on the final lift rule
  (identical counts); beat 6's random play ran on its first, broader version (the lift does not rise
  there: it only goes back down once empty).
- **Train jams** (`trainjam2.ts`, delays 0-1.5 s, 60 seeds per size): the haul off the column (now to
  x 7) and the haul out of the pit: 0 of 60 not up after 30 s at 2-5 players.

### Design stage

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
- **The catch pit came last (fix stage).** The design shipped without one (the brief lists « catches
  with hauls »; the critic flagged it). It is now beat 6, the trou de mémoire: a real catch pit with
  a kill line, at the very top, so the first beats still never kill and the crescendo ends on the
  level's one danger. It reuses known patterns only (Le Labo Réseau's catch pit and trust fall, its
  key reached by hanging in a shaft, a train hauling the fallen one back) and adds a curb (1 high) as
  the pit's guard. Three versions were tried: a flat rim with a grip end and the key 4 under it
  (an anchor had to stand at the very edge; random play then died far more, and a chain falling in
  dragged the anchor off the grip end: deaths 1-1.5 s after everyone let go), an overhang over the
  pit (the hauled one stuck under it, head against the ledge), and the curb (kept).

## Engine notes

- `fragile.heavy` (levelFormat.ts, props.ts `heaviestOn`): the floor's load is the own weight of the
  heaviest body standing right on it and wholly on it (a friend 1, Ruben 2), not what it carries or
  holds on the rope. Test: `coopProps.test.ts`, "a heavy fragile floor holds any number of friends
  and breaks only under Ruben standing wholly on it" (the plain one beside it gives under two friends).
- Client: a heavy fragile floor has its own frames (`fragileFrame`, thingLayout.ts), drawn with a
  kettlebell marked "2" (thingViews.ts `drawFragile`). Test: `thingLayout.test.ts`.
- A mover moved by weight (`need`), going up, never leaves a body inside it (props.ts
  `moveKinematic`, world.ts `landingRoom`): it stops under a body landing on it (in the air and
  falling over its span), and one that `waits` also rises only as far as what stands on it can
  follow (as a seesaw's side, `nodeRoom`). The freight lift let bodies through in two ways, both
  found by tracing the critic's seeds: a body landing on it in the step it rose ended with its feet
  under the one-way top; and Ruben standing on it, with F0 on F1's head beside him and F0's feet over
  Ruben's head, could not be carried up, so the lift rose into him. Before: 94 of 1440 random runs
  at the lift; after: 0. Other movers keep the old rule for riders (Le RU's alone lift goes on from
  under Ruben pinned under the corridor's ceiling, Le Prompt's platform still drops him into the dip:
  `coop06Routes.test.ts` and `coop08Prompt.test.ts` pin both, and they failed with the rule applied to
  every mover). Tests: `coopProps.test.ts` "a lift going up never lets a body landing on it through"
  (60 drop heights) and `coop10aMontee.test.ts` (random keys at the lift); both fail without the
  rule. No other level's bot run changes (check-coop-level --all identical but for this level).
- Client: the state a fragile floor shows is `fragileState` (thingLayout.ts): a heavy one never shows
  the stress frame (a friend's load of 1 is no warning, only Ruben breaks it, at once), and has no
  stress frame in the atlas (`fragileStates`). Test: `thingLayout.test.ts`.
- A lift that `waits` carries its pile up top first (world.ts `carryRisingPiles`, second fix
  stage). With two friends side by side on it and a third standing on one with its feet also over
  the other's head, `landingRoom` gave room 0 (the straddler's feet stopped the one under them, as
  it does not stand on him) and the lift never left; letting it go up with the bottom-up order
  carried the one under the straddler into its feet (still where they were, or where its own step
  dropped them walking off its friend's head) and the lift rose through him. Now `nodeRoom` leaves
  out what the same lift carries, and right after the kinematic step every body the lift carries
  (directly or on bodies) is moved up with it, highest first (what stands on a body has gone up
  already, and riderRoom leaves it out); stepBody then carries each one only by what its support
  did on top of that (`ownMove`). Only movers with `need` and `waits` going up do this: every other
  level's bot run is identical, and so is check-level. Tests: `coopProps.test.ts` "a lift that waits
  goes up with a friend straddling two riders' heads" (13 walking times, from standing to crossing
  onto the other head) and `coop10aMontee.test.ts` (Ruben and a friend side by side, the others
  dropping in at 20 x): both fail without it.
- The guide rails (world.ts `guideRiders`, props.ts `PROPS.liftGuideSpeed`, 1.5 cells/s): a lift
  that `waits`, stopped going up by a rider over its edge whose head the terrain stops (a ceiling
  beside the shaft), slides that rider (with what stands on him) back over it, then goes on. At 5
  players the column tops out 0.6 over the corridor's floor and the last friend hops onto it: landing
  over the shaft's edge stopped the lift 0.5 up for good in 22 of 112 hops (`hop5.ts`), 0 now. A
  rider with a body beside him at his height cannot be slid (three abreast: Accepted). Test:
  `coop10aMontee.test.ts` "at 5 players the last friend's hop…" (fails with the speed set to 0).
- A lift going up (`waits`, dy < 0) waits for a lighter load only at the top (props.ts
  `moveKinematic`): part way, with someone gone off it, it waits only for a body over it that it
  does not carry (in the air, on a lip over it) and otherwise goes back down. A rider under the corridor's ceiling who stepped off stood in the
  corridor under its slab for good (it waited part way). coop06's tray (horizontal) is unchanged.
  Test: `coopProps.test.ts` "a lift going up that waits goes back down part way once a rider steps
  off, not while one hops on it" (fails with the old rule).
- rope.ts and coopController.ts untouched; world.ts gains `landingRoom`, `carryRisingPiles` and
  `guideRiders` (reads of the bodies and supports, kinematic moves through the bodies' own
  collisions, per-step scratch arrays; no new saved state: the snapshot already carries each
  fragile's load and broken flag, and each mover's progress).
