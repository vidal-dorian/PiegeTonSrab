# coop10a · Soutenance 1/3 · La montée

> « Quatre étages à pied… et ma clé USB, elle est où ? »

Files: `packages/shared/src/coop/levels/coop10a.ts` (the level),
`packages/shared/src/coop/levels/coop10a.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coop10aRedesign.test.ts` (the numbers below). The previous design (a
horizontal staircase, 32 s at 2 players) is frozen in `levels/legacy/coop10a*.ts` for its old tests
(`coop10aMontee.test.ts`, `thingLayout.test.ts`).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop10a`.

Redesign of 2026-11-30 (brief: harder second half, difficulty 8.5/10, nothing new, the rope in the
spotlight, a vertical climb, up to 6 deadly moments), then its fix round (2026-12-01): beats 1 and
2 replaced by two terminal beats about who types and in what order; the key moved into its own pit
(the floor-1 tower skip closed); bridge c made flush with the pillar (the one-cell gap closed); plate
e added on floor 4's side (the way back for a team that crossed without the key).

## Idea

The stairwell up to the jury's room, climbed floor by floor around its well. The well (x 23-29) is
open from the top of the map to its bottom: it is the level's catch pit (the kill line is 24 under
its lowest rim), crossed twice on timed bridges. Every floor is won with something the semester
taught, and each gets one more turn of the screw:

- **who types, and who goes up last** (hall): the hall's terminal gives a temporary floor upstairs
  for 6 s, but a friend must type it (Ruben's prompts do the opposite), and he must then come up
  the springs himself: only the last one up has a free throw. So the typist is the last one up, and
  he must be a chain end: F0. The team goes up in rope order from Ruben's end, Ruben first;
- **Ruben's inversion as the key** (floor 1): « Ferme le pont » closes a bridge that is not there.
  A friend's prompt does nothing; Ruben's, inverted, raises it. The same rule as one floor down,
  used the other way round;
- the same spring well under a clock saw: every throw goes in rhythm, F0 first now, Ruben last;
- a tower and a train of hauls up a face with clock spikes: hauling in rhythm, Ruben slow (1.2
  cells/s) and the window sized for him;
- the key at the bottom of a pit 3 deep, between the block and a pillar as high: whoever fetches it
  cannot climb out alone; he is hauled out as the team runs for the last bridge;
- the last bridge's plate needs 2 (Ruben, or two friends), right by the pit;
- the heavy hatch and the freight lift (whole team), with a clock saw across its shaft.

The camera scrolls: the map is 54 x 47, the climb goes from the hall's floor (top 27) to the jury's
room (top 5), and the well goes down to row 46.

## Map

Rows are y (top 0), x left to right; "top 23" means feet at y 23.

```
          11111111112222222222333333333344444444445555
012345678901234567890123456789012345678901234567890123
######################################################   0
##################################............########   1
#######################.......####............########   2
#######################.......####..........D.########   3
#######################.......####..........D.########   4
#######################.......####..g#################   5
#######################.......####..##################   6
#######################.......####..##################   7
#######################.......####..##################   8
#######################.......#vv...##################   9
#######################.......#vv...##################  10
#########.....................####..##################  11
#########.....................####..##################  12
#########................................#############  13
#########................................#############  14
#########................................#############  15
#########..p#####aa#..gccccccc#ee#hh##################  16
s..........p########..#.......####..##################  17
##.........p########.K#.......####PP##################  18
##..###################.......########################  19
##...................................................#  20
##...................................................#  21
##................................Y..................#  22
##TT###################bbbbbbb######rrrrrrr########..#  23
#######################.......######.......#.........#  24
#######################.......######.......#.........#  25
#######################.......######.......#S.....X..#  26
#######################.......#####################TT#  27
#######################.......########################  28
         (the well, x 23-29, goes on down to row 46)
```

| Char / place | What | Where |
|---|---|---|
| `S` | spawns, F0 at x 44, Ruben in front (right), by the springs | hall, floor top 27 |
| le hall | 3 high (rows 24-26), x 44-52 | |
| `T` (hall) + `X` | spring well 1, shaft x 51-52 up to floor 1; terminal X at its mouth (x 50): « Ouvre la passerelle », link on for 6 s; Ruben's prompt inverted | springs row 27 |
| `r` + pit P1 | the temporary floor (inverted gate on X's link) over pit P1 (x 36-42, 3 deep, floor 27), upstairs | row 23 |
| floor 1 | top 23, 3 high (rows 20-22), x 2-52, the well cutting it at x 23-29 | |
| `Y` + `b` | terminal Y (x 34): « Ferme le pont », link off for 5 s (a friend's prompt: nothing; Ruben's, inverted: on for 5 s); bridge b over the well | x 23-29, row 23 |
| `T` (left) + `s` | spring well 2 (shaft x 2-3, rows 17-22, ceiling row 16); clock saw s (1 cell) in a recess at x 0-1, row 17, dx 3, period 4 | springs row 23 |
| floor 2 | top 19, 2 high (rows 17-18), x 4-10, beside the shaft's top | |
| the notch | x 9-10, open from floor 2 up to the block's air (rows 11-16) | |
| `p` | clock spikes on the block's face (dir left, x 11 rows 16-18), period 6, out 40 % (2.4 s) | |
| the block | top 16, x 12-19, air rows 11-15 | |
| `K` + the key's pit | the key at (21, 18), at the bottom of the pit x 20-21 (3 deep, floor top 19, which also shuts it off from floor 1) | |
| `g` | grips: the pillar's top (x 22, as high as the block), the jury room's lip over the lift shaft (x 36) | |
| `a` + `e` + `c` | timer plate a (need 2, timer 5 s) at x 17-18 on the block; plate e (need 1, timer 4 s) at x 31-32 on floor 4; bridge c (inverted gate on `a|e`) x 23-29, row 16, flush with the pillar | |
| floor 4 | top 16, 3 high (rows 13-15), x 30-40; the dead end x 36-40 | |
| `h` | the hatch: fragile `heavy` (only Ruben's own weight breaks it) | x 34-35, row 16 |
| `P` | the freight lift: need W, dy -10, speed 3, `waits`; 2 under the hatch (top 18), up to top 8 | x 34-35 |
| `v` | clock saw 2 x 2 in a recess (x 31-33, rows 9-10), dx 3 across the lift shaft, period 6 | |
| jury room + `D` | floor top 5 (3 above the lift at the top), air rows 1-4, x 34-45; door x 44 | |

### Signs (questions and flavour only)

Placed in air nobody stands in, or at body height, never at the name labels' height (1-1.5 over
the heads), on a plate's row, in the first two rows (HUD) or across an outline; checked on
screenshots of the dev build (hall, block, floor 4, jury room).

| Sign | Where |
|---|---|
| « Ascenseur en panne », « Et toi, qui te tient ? » | in pit P1, beside the hall |
| « Pont fermé… vraiment ? » | in the well under bridge b |
| « Attention, scie ! » | floor 1 left, body height, before spring well 2 |
| « Ça pique ! » | over the spiked face, under the block's ceiling |
| « Ruben pèse lourd… » | over plate a |
| « Trou de mémoire » (printed), « Et lui, qui le sort ? » | over the key's pit |
| « Monte-charge → » / « poids lourds uniquement » | up the well, between its walls, over the way to the lift (moved: it was drawn across floor 4's ceiling edge; floor 4 is 3 high, no room under its labels) |
| « Salle du jury » (printed) | the jury room, row 2, under the HUD's rows and over the labels |

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Seconds are the
bots' at 2 / 3 / 4 / 5 players.

### 1. Le hall: who types? (6.2 / 7.6 / 8.4 / 8.9 s), no danger

The terminal X at the shaft's mouth gives the temporary floor r over pit P1, on floor 1, for 6 s.
Ruben's prompt does the opposite (recovery below: nothing comes). The springs throw 7, but a thrown
body is held by his neighbour standing at the mouth, round the corner of floor 1's slab, to about 5
over the hall's floor (best feet 21.9: floor 1 is 4 up, so it clears it); only the last one, with
nobody below, flies free (best feet 20.9) and the shaft's ceiling stops him. The typist must type,
then come up and cross the pit before the floor goes: he goes up last. And he must be a
chain end: the friend at the mouth holds the next throw, and only one body fits by the opening above
him without his link lifting him off the floor. So the order is from Ruben's end (Ruben spawns in
front): Ruben, held by his neighbour; each friend held by the next; F1 held by F0; then F0 types,
takes the springs (free) and everyone runs over r. Off it 3.2 s before it goes.

### 2. Le pont: « Ferme le pont » (4.3 / 4.2 / 4.0 / 3.9 s), catch pit

Terminal Y on floor 1, at the well's rim. Its prompt closes the bridge over the well, which is not
there: a friend types it, nothing happens. Ruben's prompt, inverted, raises bridge b for 5 s. The
friends wait at the rim, Ruben types behind them and everyone walks over to beat 3's line (off it
3.25 s before it goes). Whoever is still on it falls into the well and is caught by the rope.

### 3. La cage: the spring under the saw (5.3 / 12.0 / 15.3 / 19.1 s), deadly

Spring well 2, the same pattern as the hall in the other direction (F0 first, Ruben last), but the
clock saw s sweeps across the shaft's top every 4 s, exactly where a thrown body steers into floor
2. A throw that starts at phase 0.30-0.55 of the saw's cycle dies (held or free); the bots step on
at 0.80-0.85 (they pass 1.33 from it). The ones up stand right by the opening. Ruben, last, is free,
bonks the ceiling and drops into floor 2 on the way down: same timing.

### 4. Le mur à pics: tower and train in rhythm (13.5 / 17.4 / 25.4 / 27.5 s), deadly

Floor 2 is 2 high; the notch over its end gives room for a tower: the base (F1, Ruben at 2 players)
at x 9.6, F0 mounts from the right, waits for the spikes to go in and jumps onto the block (3 up; a
lone jump tops at exactly 3). Then the train: each one up waits at the lip and walks on along the
block as the spikes go in, hauling the next one up the face (pressed against it below the lip:
inside the spikes' strip); the next one waits in the notch, clear of them. Spikes out 2.4 s of every
6; a friend is against them 1.09-1.13 s, Ruben 2.34-2.39 s, inside the 3.6 s window. Anyone
standing against the face when they come out dies. From 3 players F0, at the block's end, drops into
the key's pit during the last haul: everyone shifts one place along the block, and Ruben's neighbour
has room to bring him over the lip (the block is 8 long).

### 5. Le trou de mémoire (1.0 / 0.3 / 0.2 / 0.2 s)

The key lies at the bottom of the pit at the block's end (3 deep). F0 drops in and takes it (at 2
players now; from 3 he already did in beat 4). He cannot climb out alone (3 high; the pillar beyond
is the same height): someone must haul him out, and that is timed with the last bridge (beat 6).
The pit's floor shuts it off from floor 1.

### 6. Le dernier pont: « Tire ! » (4.7 / 5.9 / 6.2 / 6.1 s)

Plate a needs 2 (Ruben, or two friends), right by the pit: bridge c is there, for 5 s after it is
left. The one in the pit is hauled up the pillar's face by the next one walking over the bridge:
from 3 players F1 hops over the pit and leads onto the bridge, hauling F0 and the key up; the last
friend stays within Ruben's reach. At 2 players Ruben walks back off the plate, hauling F0 out over
the block's edge, and they run. At 5 players the train ends with F2 and F3 on the plate. Everyone
is over before the bridge goes (off it 4.4 s before), the friends over the hatch (it holds them) to
the dead end, Ruben short of it.

### 7. Le monte-charge (12.1 / 12.1 / 12.2 / 12.9 s): Ruben's moment, deadly

Ruben steps onto the hatch, it breaks under him and he lands on the lift 2 below; the friends drop
onto his head, nearest first. The lift needs the whole team's weight: it leaves when the last one
lands, so the last one drops in when the shaft's saw has gone back (phase 0.53-0.60 of 6 s): the
column passes rows 9-10 while it is in its recess (closest pass 1.08-1.61). At the top, off the
column into the jury's room, Ruben hauled last (3 cells); F0, on top with the key, opens the door.

### Bot times (checker)

| Players | Total | 1 | 2 | 3 | 4 | 5 | 6 | 7 | paced 1.5 |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 47.2 s | 6.2 | 4.3 | 5.3 | 13.5 | 1.0 | 4.7 | 12.1 | 67.3 s |
| 3 | 59.5 s | 7.6 | 4.2 | 12.0 | 17.4 | 0.3 | 5.9 | 12.1 | 79.9 s |
| 4 | 72.0 s | 8.4 | 4.0 | 15.3 | 25.4 | 0.2 | 6.2 | 12.2 | 92.4 s |
| 5 | 78.5 s | 8.9 | 3.9 | 19.1 | 27.5 | 0.2 | 6.1 | 12.9 | 99.2 s |

"paced 1.5": the same solution with a pause before every phase, half as long as the phase (bots.ts
`paced`); it finishes at every size (the test checks 2 and 5): no timer, clock window or wall is
tuned to the bots. Short of the fix round's 75-95 s at 2 players (see Open).

## Variants by team size

None in the map. What changes: the tower's base (Ruben at 2 players, F1 from 3), the trains (beats
1, 3 and 4 grow with the team), when F0 drops into the key's pit (beat 5 at 2 players, beat 4's last
haul from 3), who hauls him out (Ruben at 2 players, F1 from 3) and who holds plate a (Ruben, two
friends at 5 players).

## Shortcuts (each an ATTEMPT that must fail, at 2-5 players)

| Shortcut | Why it fails |
|---|---|
| Ruben types the hall's terminal | his prompt does the opposite: no floor |
| a friend jumps over pit P1 (no temporary floor) | 7 wide: he falls in |
| a friend types « Ferme le pont » | it is not there: nothing happens |
| a friend jumps over the stairwell's well (no bridge) | 7 wide: he falls in and hangs |
| **a tower on floor 1 jumps for the key** (the review's skip, closed) | the key is in a pit with a floor, over floor 1's ceiling |
| Ruben's free throw while the saw is out | dies on saw s |
| a held throw while the saw is out | dies on saw s (held throws reach it too) |
| a lone friend jumps up the spiked face (spikes in) | 3 high: a lone jump tops at exactly 3 |
| Ruben on top of the tower at the spiked face | nobody can carry Ruben |
| a haul up the spiked face while the spikes are out | the hauled one dies against the face |
| F0 climbs out of the key's pit alone | 3 deep |
| one friend on the heavy timer plate | plate a needs 2: no bridge (at 2 players there is no friend to try: vacuous there) |
| a friend jumps over the well's top (no bridge) | from the block's end over the pit, pillar and well: too far, he falls into the pit |
| the friends break the hatch without Ruben (side by side, a tower from 4) | heavy: only one body's own weight counts |
| the lift without the whole team | need W |
| the lift rides into the shaft's saw | the column meets saw v |
| Ruben climbs into the jury room alone | 3 high |

Closed holes also pinned in the test file: bridge c flush with the pillar (a friend walks from the
pillar to floor 4 without jumping, his feet never below 16.05), and walking off the block's end
lands in the key's pit, alive (feet 19).

### Accepted

- **A 2-tower at a spring shaft's mouth** (found with a probe at 2 players, F0 on Ruben's head at
  spring well 2's mouth, leaning over the shaft): its top reaches floor 2 without the springs. It
  only replaces one held throw by a tower (the springs are still needed for Ruben, and at well 2 the
  top still passes the saw's row). Not closed; the same likely holds at well 1.
- **Plate a can be held by two friends**: Ruben then crosses ahead of them and may break the hatch
  early; the friends drop in after him (the lift needs everyone anyway).

## Deadly moments

Three hazards kill: saw s (beat 3), the spikes (beat 4), saw v (beat 7, the lift's start). The well
is a catch pit: one body falling in (off bridge b or c) is caught; a chain falling with too weak a
holder can drag the rest in. Pit P1 and the key's pit are 3 deep, not deadly. Beats 1, 2, 5 and 6
cannot kill otherwise.

## Ruben's active moments

Beat 2: only his prompt raises the bridge. Beat 7: only his own weight opens the hatch, and he is
the base of the whole column. Also the base of the 2-player tower (beat 4), the heavy plate a
(beat 6: at 2 players only he can hold it), and the slow haul against the spikes (beat 4: the
window is his). Beat 1 is the opposite: he must not type.

## Communication moments

« Pas toi, Ruben ! » and « Qui monte en dernier ? » in the hall, « Ruben, c'est à toi ! » at
terminal Y, « Vas-y ! / Attends la scie » at spring well 2, « Tirez quand les pics rentrent ! » at
the face, « Tire ! » over the pit, « Prêts ? Je lâche ! » on plate a, and the last drop onto the
lift timed with the shaft's saw.

## Recoveries (played to the end at 2-5 players)

| Mistake | Way back | Bot times 2 / 3 / 4 / 5 |
|---|---|---|
| Ruben types the hall's terminal first | nothing comes; F0 types after the throws | 53.2 / 59.5 / 72.0 / 78.5 s |
| the key forgotten: the team crosses bridge c without it (F0 never went down the pit) | Ruben on plate e, floor 4's side: everyone back over the bridge, F0 fetches the key, the level goes on (the review's soft-lock, closed) | 53.2 / 65.5 / 78.0 / 90.5 s |
| a friend on the hatch when Ruben breaks it | both land on the lift side by side, the others drop in (the last one timed with saw v), at the top the friend on the lift's floor is hauled up (at 2 players he climbs onto Ruben's head first) | 48.0 / 60.3 / 72.2 / 78.7 s |

## Probes (scratch, not committed)

- **Margins** in the bots' run: floor r 3.2 s spare (of 6), bridge b 3.25 s (of 5), bridge c 4.4 s
  (of 5); spikes as above; closest passes to saws s 1.33, v 1.08-1.61.
- **Saw s vs held throws**: stepping on at phases 0.30-0.55 of its 4 s kills, held or free.
- **Spring physics** (design): a held throw from the mouth reaches about 5 over the floor; a free
  throw 7. The friend at the mouth is lifted off the floor if his up-neighbour stands more than
  about 0.9 from the opening, so only one body fits up there: why the typist is a chain end.
- **Order at the hall**: with Ruben spawning at the back the turned-round line jammed at 3 and 5
  players; with him in front (the default) the order is natural.

## Open

- **Bot time 47 s at 2 players, short of the 75-95 s asked** (59 / 72 / 78.5 s at 3-5). The two new
  terminal beats are thinking beats, quick once understood (the bots know the answer); a first team
  will spend its time there, not in walking. The old well-saw dip and the fosse are gone. Adding
  more would have been padding (longer timers or clocks); paced 1.5 gives 67 s at 2 players.
- The lean tower at the spring shafts' mouths (Accepted) is not closed.
- Not probed: random play, wall bobs in the well, five-player towers on the bridges while they
  exist.
