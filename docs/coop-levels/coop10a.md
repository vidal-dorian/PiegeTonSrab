# coop10a · Soutenance 1/3 · La montée

> « Quatre étages à pied… et ma clé USB, elle est où ? »

Files: `packages/shared/src/coop/levels/coop10a.ts` (the level),
`packages/shared/src/coop/levels/coop10a.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coop10aRedesign.test.ts` (the numbers below). The previous design (a
horizontal staircase, 32 s at 2 players) is frozen in `levels/legacy/coop10a*.ts` for its old tests
(`coop10aMontee.test.ts`, `thingLayout.test.ts`).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop10a`.

Redesign of 2026-11-30 (brief: harder second half, difficulty 8.5/10, nothing new, the rope in the
spotlight, a vertical climb, up to 6 deadly moments).

## Idea

The stairwell up to the jury's room, climbed around its well. The well (x 23-29) is open from the
top of the map to its bottom: it is the level's catch pit (the kill line is 24 under its lowest
rim), crossed twice on timer bridges, and the trou de mémoire where the USB key has fallen. Every
lip is won with something the semester taught, and each gets one more turn of the screw:

- springs and the rope: a spring throws 7, but a thrown friend is held by his neighbour; the last
  one, with nobody below, flies free;
- a timer bridge whose plate is at the bottom of a fosse: the presser cannot climb out alone;
- the same spring well under a clock saw: every throw goes in rhythm;
- a tower and a train of hauls up a face with clock spikes: hauling in rhythm, Ruben slow (1.2
  cells/s) and the window sized for him;
- lowering a friend into the well to the key, between two passes of a clock saw;
- a second timer bridge whose plate needs 2;
- the heavy hatch and the freight lift (whole team), now with a clock saw across its shaft.

The camera scrolls: the map is 49 x 47, the climb goes from the hall's floor (top 27) to the jury's
room (top 5), and the well goes down to row 46.

## Map

Rows are y (top 0), x left to right; "top 23" means feet at y 23.

```
          1111111111222222222233333333334444444444
01234567890123456789012345678901234567890123456789
#################################################   0
##################################............###   1
#######################.......####............###   2
#######################.......####..........D.###   3
#######################.......####..........D.###   4
#######################.......####..g############   5
#######################.......####..#############   6
#######################.......####..#############   7
#######################.......####..#############   8
#######################.......#vv...#############   9
#######################.......#vv...#############  10
#########.....................####..#############  11
#########.....................####..#############  12
#########................................########  13
#########................................########  14
#########................................########  15
#########..p##aa######g.cccccc####hh#############  16
s..........p###########.......####..#############  17
##.........p###########K.....w####PP#############  18
##..###################.......###################  19
##.............................................##  20
##.............................................##  21
##.............................................##  22
##TT###################bbbbbbb######..#######..##  23
#######################.......######..#........##  24
#######################.......######..#........##  25
#######################.......######tt#S.......##  26
#######################.......###############TT##  27
#######################.......###################  28
         (the well, x 23-29, goes on down to row 46)
```

| Char / place | What | Where |
|---|---|---|
| `S` | spawns; `rubenSpawnsLeft`: Ruben at x 39, F0 rightmost, so F0 walks in front | hall, x 39-43, floor top 27 |
| le hall | 3 high (rows 24-26), x 39-46 | |
| `T` (hall) | spring well 1, shaft x 45-46 rows 20-26, its ceiling row 19 | springs row 27 |
| floor 1 | top 23, 3 high (rows 20-22): x 30-44 right of the well, x 2-22 left of it | |
| fosse + `t` | 3 deep (x 36-37), timer plate at its bottom (need 1, timer 4 s) | plate top 26 |
| `b` | bridge over the well: gate inverted on the plate's link | x 23-29, row 23 |
| `T` (left) + `s` | spring well 2 (shaft x 2-3, rows 17-22, ceiling row 16); clock saw s (1 cell) in a recess at x 0-1, row 17, dx 3, period 4 | springs row 23 |
| floor 2 | top 19, 2 high (rows 17-18), x 4-11; its opening on the shaft is 2 high | |
| the notch | x 9-11, open from floor 2 up to the block's air (rows 11-18) | |
| `p` | clock spikes on the block's face (dir left, cells x 11 rows 16-18), period 6, out 40 % (2.4 s) | |
| the block | top 16, x 12-22, air rows 11-15 | |
| `g` | grips: the block's rim over the well (x 22), the jury room's lip over the lift shaft (x 36) | |
| `K` + `w` | the key at (23, 18), 2 under the block's rim; clock saw w (1 cell) from (29, 18) dx -6, period 7 | in the well |
| `a` + `c` | timer plate a (need 2, timer 4 s) at x 14-15 on the block; bridge c (inverted gate) x 24-29, row 16; x 23 stays open (the key's column) | |
| floor 4 | top 16, 3 high (rows 13-15), x 30-40; the dead end x 36-40 | |
| `h` | the hatch: fragile `heavy` (only Ruben's own weight breaks it) | x 34-35, row 16 |
| `P` | the freight lift: need W, dy -10, speed 3, `waits`; 2 under the hatch (top 18), up to top 8 | x 34-35 |
| `v` | clock saw 2 x 2 in a recess (x 31-33, rows 9-10), dx 3 across the lift shaft, period 6 | |
| jury room + `D` | floor top 5 (3 above the lift at the top), air rows 1-4, x 36-45; door x 44 | |

Signs (hints and flavour only): « Ascenseur en panne », « La corde te retient… » (by spring well
1), « Minuterie » and « Et lui, qui le sort ? » (the fosse), « Pont minuté », « Attention, scie ! »
(spring well 2), « Ruben pèse lourd… » (floor 2), « Ça pique ! » (the block), « Trou de mémoire »
(printed, over the well), « Rattrape-moi ! » (by the rim), « Minuterie : poids lourd » (plate a),
« Monte-charge : poids lourds uniquement » (floor 4), « Salle du jury » (printed).

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Seconds are the
bots' at 2 / 3 / 4 / 5 players.

### 1. Le hall: the spring and the rope (2.2 / 2.6 / 3.1 / 3.5 s), no danger

The line at spring well 1, F0 in front. Each one walks onto the springs while the next one stands
at the shaft's mouth (x 44.45): the throw is held by the rope, around the corner of floor 1's slab,
to about 4.3 over the hall's floor (F0's best feet 22.5-22.7), enough for floor 1 (4 up), and he
steers into its opening. Ruben, last, has nobody below: his throw is free (7) and the shaft's
ceiling stops it (about 2 higher, then he drops into floor 1). The lesson: held, you stop short;
free, you fly.

### 2. Le pont minuté: the presser in the fosse (9.0 / 7.8 / 7.6 / 7.6 s), catch pit

The friends before Ruben's neighbour hop over the fosse and wait between it and the well, within a
rope's reach of its bottom; Ruben's neighbour (F0 at 2 players) drops onto the plate in the fosse
(3 deep: he cannot get out alone), Ruben waits behind him (at 2 players Ruben hops over first, to
haul from the far side). The bridge is there. Then everyone walks over, hauling the presser out as
they go; the bridge opens 4 s after he leaves the plate. Bots: off the bridge 0.9-0.95 s before it
opens at every size. Whoever is still on it falls into the well and hangs from those over (the
catch, recovery below).

### 3. La cage: the spring under the saw (4.6 / 9.5 / 13.2 / 16.8 s), deadly

Spring well 2, the same pattern as the hall in the other direction, but the clock saw s sweeps
across the shaft's top every 4 s, exactly where a thrown body steers into floor 2. A throw that
starts at phase 0.30-0.55 of the saw's cycle dies (held or free); the bots step on at 0.80-0.85
(they pass 1.33 from it). The ones up stand right by the opening (further on, their slack link
lifts the next one off the floor at the mouth). Ruben, last, is free, bonks the ceiling and drops
into floor 2 on the way down: same timing.

### 4. Le mur à pics: tower and train in rhythm (13.5 / 15.5 / 23.4 / 31.4 s), deadly

Floor 2 is 2 high; the notch over its end gives room for a tower: the base (F1, Ruben at 2
players) at x 9.6, F0 mounts from the right, waits for the spikes to go in and jumps onto the block
(3 up: 0.9 of margin from a 2-tower; a lone jump tops at exactly 3). Then the train: each one up
waits at the lip and walks on along the block as the spikes go in, hauling the next one up the face
(pressed against it below the lip: inside the spikes' strip). Spikes out 2.4 s of every 6; a
friend is against them 1.07-1.14 s, Ruben 2.33-2.39 s, inside the 3.6 s window (about 1 s spare).
Anyone standing against the face when they come out dies.

### 5. Le trou de mémoire (12.1 / 13.1 / 8.2 / 10.2 s), deadly

F0 at the rim (x 21.9), his anchor (F1, Ruben at 2 players) one step back (20.9). When the well's
saw has gone back across (phase 0.62-0.70 of 7 s) F0 steps into the key's column (x 23): the rope
holds him against the well's wall at the key's depth, he takes it, and everyone walks back along
the block, hauling him up before the saw returns. Left hanging there, he is cut within one period
(the level's deadly pose; the test pins it).

### 6. Le dernier pont (4.3 / 4.1 / 4.0 / 3.9 s)

Plate a needs 2: Ruben, or two friends. The bots: Ruben on it, the friends lined up towards the
rim; everyone runs over when he steps off; off the bridge 2.0 s before it opens. The one-cell gap at
the rim (x 23) is hopped. The friends walk over the hatch (it holds them) to the dead end; Ruben
stops short of it.

### 7. Le monte-charge (13.5 / 13.1 / 12.5 / 11.6 s): Ruben's moment, deadly

Ruben steps onto the hatch, it breaks under him and he lands on the lift 2 below; the friends drop
onto his head, nearest first (at 5 players the last one hops onto the column, 0.7 above the
corridor's floor; the corridor is 3 high for it). The lift needs the whole team's weight: it leaves
when the last one lands, so the last one drops in when the shaft's saw has gone back (phase
0.53-0.60 of 6 s): the column passes rows 9-10 while it is in its recess (closest pass 0.86 at 5
players). At the top, off the column into the jury's room, Ruben hauled last (3 cells); F0, on top
with the key, opens the door.

### Bot times (checker)

| Players | Total | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| 2 | 59.2 s | 2.2 | 9.0 | 4.6 | 13.5 | 12.1 | 4.3 | 13.5 |
| 3 | 65.5 s | 2.6 | 7.8 | 9.5 | 15.5 | 13.1 | 4.1 | 13.1 |
| 4 | 72.0 s | 3.1 | 7.6 | 13.2 | 23.4 | 8.2 | 4.0 | 12.5 |
| 5 | 84.9 s | 3.5 | 7.6 | 16.8 | 31.4 | 10.2 | 3.9 | 11.6 |

Short of the brief's 90-120 s at 2 players (see Open). Much of the time is waiting for the clocks:
the bots wait for exact phases, humans will wait more and miss windows.

## Variants by team size

None in the map. What changes: the tower's base (Ruben at 2 players, F1 from 3), the presser (F0 at
2 players, else Ruben's neighbour) and where Ruben waits at the fosse, the length of the trains
(beats 3 and 4 grow with the team), and the column on the lift (at 5 players the last friend hops
onto it).

## Shortcuts (each an ATTEMPT that must fail, at 2-5 players)

| Shortcut | Why it fails |
|---|---|
| a friend jumps over the stairwell's well (no bridge) | 7 wide: he falls in and hangs |
| Ruben's free throw while the saw is out | dies on saw s |
| a held throw while the saw is out | dies on saw s (held throws reach it too) |
| a lone friend jumps up the spiked face (spikes in) | 3 high: a lone jump tops at exactly 3 |
| Ruben on top of the tower at the spiked face | nobody can carry Ruben |
| a haul up the spiked face while the spikes are out | the hauled one dies against the face |
| into the well as its saw comes back | F0 is cut at the key (at 3 players he did not step in during the try: the attempt still fails) |
| one friend on the heavy timer plate | plate a needs 2: no bridge |
| a friend jumps over the well's top (no bridge) | 8 cells from the rim: he falls in |
| the friends break the hatch without Ruben (side by side, a tower from 4) | heavy: only one body's own weight counts |
| the lift without the whole team | need W |
| the lift rides into the shaft's saw | the column meets saw v |
| Ruben climbs into the jury room alone | 3 high |

### Accepted

- **A 2-tower at a spring shaft's mouth** (found with a probe at 2 players, F0 on Ruben's head at
  spring well 2's mouth, leaning over the shaft): its top reaches floor 2 without the springs. It
  only replaces one held throw by a tower (the springs are still needed for Ruben, and at well 2 the
  top still passes the saw's row). Not closed; the same likely holds at well 1.
- **The presser can be anyone** at the fosse. A first version wanted « Ruben is too slow to be
  hauled out » (fosse 4 deep); it did not hold (the slow part is whoever waits behind him), so it
  was dropped: beat 2 is about coordination, not about who.
- **Plate a can be held by two friends**: Ruben then crosses ahead of them and may break the hatch
  early; the friends drop in after him (the lift needs everyone anyway).

## Deadly moments

Four places can kill a team that is not careless with the rope: saw s (beat 3), the spikes (beat
4), saw w (beat 5, also a friend left hanging at the key), saw v (beat 7, the lift's start). The
well itself is a catch pit: one body falling in is caught; a chain falling with too weak a holder
can drag the rest in (seen in the recovery below at 3 players with a longer dawdle: the presser
holding back kept Ruben on the bridge, both fell, F0 alone could not hold them). Beats 1, 2 and 6
cannot kill otherwise.

## Ruben's active moment

The hatch (beat 7): only his own weight opens the way, he is the base of the whole column. Also the
base of the 2-player tower (beat 4), the heavy plate a (beat 6: at 2 players only he can hold it),
and the slow haul against the spikes (beat 4: the window is his).

## Communication moments

« Vas-y ! / Attends la scie » at spring well 2 (the one up sees the saw, the one below throws),
« Tirez quand les pics rentrent ! » at the face, « Rattrape-moi ! » and « Tire ! » at the well,
« Prêts ? Je lâche ! » on both bridges, and the last drop onto the lift timed with the shaft's saw.

## Recoveries (played to the end at 2-5 players)

| Mistake | Way back | Bot times 2 / 3 / 4 / 5 |
|---|---|---|
| the presser dawdles (walks away 2.6 s, 2.0 s at 3 players) once out of the fosse: the bridge opens | he is dragged into the well, caught, hauled up its left wall onto floor 1 (deepest feet 24.6 / 31.8 / 34.1 / 34.1) | 65.2 / 71.5 / 84.0 / 96.5 s |
| a friend on the hatch when Ruben breaks it | both land on the lift side by side, the others drop in (the last one timed with saw v), at the top the friend on the lift's floor is hauled up (at 2 players he climbs onto Ruben's head first) | 60.0 / 66.3 / 72.2 / 84.7 s |

## Probes (scratch, not committed)

- **Idle tails**: the bot run cut after every phase, then everyone idle 30 s: 22 / 25 / 29 / 33
  cuts at 2-5 players, 0 endless motion, longest link at rest 4.64. One death per size, always the
  same pose: F0 hanging at the key, cut by saw w (by design).
- **Margins** in the bots' run: bridge b 0.9-0.95 s spare, bridge c 2.0 s; spikes as above; closest
  passes to saws s 1.33, w 1.26-1.38, v 0.86-1.62.
- **Saw s vs held throws**: stepping on at phases 0.30-0.55 of its 4 s kills, held or free (2 and 3
  players), every other start gets in.
- **Spring physics** (design): a held throw from the mouth reaches about 4.3-4.6 over the floor
  (the anchor is dragged up to 1.9 cells towards the shaft); a free throw 7. An anchor standing
  right against the springs (x 4.39 at well 2) touches them and bounces; the mouth spots are 4.5
  (well 2) and 44.45 (well 1).

## Open

- **Bot time 59 s at 2 players, short of the 90-120 s target** (85 s at 5). Adding more would
  have been padding (longer clock periods) or another full beat; I stopped at seven beats. Also note
  `coopLevels.test.ts` still caps 2-player bot time at 90 s; this level is under it.
- **The rope-order thinking is lighter than the brief asked.** Several « forced order » designs were
  tried and dropped because the springs let any order through (a body can re-spring free from the
  floor above, a taut haul from above cannot catch a free throw with the landing 4 up, and the 2-tower
  at the mouth). What is left: the presser must be helped out (beat 2), the last one is the free one
  (beats 1, 3), Ruben is the base and the slow one (beats 4, 7), plate a wants weight 2.
- The lean tower at the spring shafts' mouths (Accepted) is not closed.
- Not probed: random play, wall bobs in the well, five-player towers on the bridges while they
  exist (nothing reachable above them was found by hand, the closest target is 7 up).
