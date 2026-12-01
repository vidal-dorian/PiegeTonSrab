# coop06 · Le RU

> « Y'a des frites ? »

Files: `packages/shared/src/coop/levels/coop06.ts` (the level),
`packages/shared/src/coop/levels/coop06.solution.ts` (bot solution, shortcuts, recoveries).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop06`. Level tests:
`coopLevels.test.ts` (solution, shortcuts, recoveries), `coop06Redesign.test.ts` (the timers and the
margins the bots leave on them, the badge's counter, the dispenser's held and free throws, the bell
rung too early, the lamps at any arrival time, the micro-ondes' ceiling). The old design (three
beats, 22 s at 2 players) is frozen in `levels/legacy/coop06*.ts`, still tested by
`coop06Routes.test.ts`, `coopTray.test.ts` and `coopShove.test.ts`.

## Idea

Level 6 opens the harder half of the campaign. It introduces the **timer plate** (« minuterie »:
pressed, it stays active for its countdown after the weight goes) and the race's **springs** (`T`)
and **saws** (`*`) as traps, and walks the team through the university restaurant: the self-service
counter, the dumbwaiter, the tray dispenser under the bread slicer, the microwave, the heat lamps,
and the meal tray over the fryer, through the shutter of the self that closes.

The timer is shown safely first (the self's counter over a catch pit: who holds the plate, and that
he comes last), then turned round (the micro-ondes: the presser cannot climb out of its well, the
others haul him out while crossing the floor he holds, and Ruben is too heavy to haul in time), then
combined with the whole-team tray (the bell: whoever rings must be the last one onto the stack).
The spring is shown with the rope holding a lone friend under the slicer (he takes the key), then the
team flies together, under the slicer.

What the team has to work out, beat by beat:

| Beat | Mechanic | The « aha » |
|---|---|---|
| 1. La file du self | timer plate (need 2), timed floor over a catch pit | the badge weighs 2: Ruben, or two friends; whoever holds it comes last (at 2 players Ruben lets his friend past) |
| 2. Le monte-plats | lift that only Ruben by himself moves | only Ruben, alone, makes it go; then he hauls the others up |
| 3. Le distributeur | springs, slicer, rope | thrown alone you are held by the rope (safe under the slicer: the key); to reach the ledge, everyone goes over together |
| 4. Le micro-ondes | timer plate at the bottom of a well, timed floor over saws | the presser is hauled out by the others walking on; send a light friend, not Ruben (hauled at 1.2 cells/s he is too slow) |
| 5. Les lampes chauffantes | arc platforms over saws | two on a lamp at most, rope neighbours at most one lamp apart: who hops when |
| 6. Le plateau | whole-team tray, timer bell, shutter | build the stack first; whoever rings the bell climbs on last |

## Map

87 x 29. Rows are y (top 0), x left to right. Three levels: the start (floor top 19, beats 1-2), the
upper floor (top 13, beats 2-3) and the top (top 7, beats 3-5), then a drop down to the lower level
(top 19, beat 6, going left).

```
          1111111111222222222233333333334444444444555555555566666666667777777777888888
01234567890123456789012345678901234567890123456789012345678901234567890123456789012345
#######################################################################################  0-1
########################################.............................................##  2
########################################.............................................##  3
########################################.............................................##  4
########################################..*..........................................##  5
########################################.............................................##  6
########################################.....g#######.#nnnnnnn####g..uu.vv.ww.g####..##  7
##############################............K..########.#.......#######.........#####..##  8
##############################...............########.#*******#######*********#####..##  9
##############################...............########M#############################..##  10
##############################...............######################################..##  11
##############################...............######################################..##  12
##############################l###########TTT######################################..##  13
#.......................######.#####################...........r.....................##  14
#.......................######.#####################...........r.....................##  15
#..............................#####################...........r.....................##  16
#..............................#####################..D........r..........bb.........##  17
#.S............................#####################..D........r.....................##  18
#######aafffffffffffg#########.##############################..r........###############  19
###########.........##########.##############################..........p###############  20
###########.........##########.##############################~~~~~~~~~~~###############  21
#############.......##########h########################################################  22
#############.......###################################################################  23
###############.....###################################################################  24-25
#######################################################################################  26-28
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `a` | plate (badge) | x 7-8, row 19: the start floor's last cells | need 2, link `self`, timer 2.5 |
| `f` | gate (the counter) | x 9-19, row 19 (11 wide) | link `self`, inverted: solid only while the badge's timer runs |
| — | catch pit | under the counter; steps top 20 (x 9-10), 22 (x 11-12), 24 (x 13-14), floor top 26 (x 15-19), 7 under the lips | no kill line: beat 1 kills nobody |
| `g` | grip | x 20 row 19 (the counter's far lip), x 45 row 7 (the ledge's lip), x 66 and 78 row 7 (the lamp pit's lips) | |
| — | la plonge | corridor x 24-29, rows 16-18 (3 high), well x 30 rows 19-21 | as the old level |
| `h` | mover (the dumbwaiter's lift) | x 30, row 22 | need 2, `alone`, dy -9 (to top 13), speed 5 |
| `l` | mover (the grille) | x 30, row 13, flush with the upper floor | link `grille` (nothing sets it: a one-way floor) |
| — | upper floor | top 13, x 31-41; room x 30-39 rows 8-12 (ceiling 7); x 40-44 open up to row 2 (the dispenser's chimney) | |
| `T` | springs (the dispenser) | x 42-44, row 13 | throw to 7 above their top |
| `*` | saw (the bread slicer) | (42, 5): its circle covers y 5.05-5.95 over x 42.05-42.95 | |
| `K` | Ruben's key | (42, 8): picked up in y 8.25-8.75, x 42.15-42.85 | |
| — | the ledge | top 7 from x 45 (6 above the springs), 8 cells to the micro-ondes | room rows 2-6 (ceiling row 1) |
| `M` | plate (the micro-ondes) | (53, 10): the bottom of a well 3 deep (x 53, rows 7-9) | need 1, link `micro`, timer by size: `m` 3.2 s (2), `o` 3.9 (3), `q` 4.6 (4), `j` 5.4 (5) |
| `n` | gate (the micro-ondes' floor) | x 55-61, row 7 (7 wide; x 54 is solid between it and the well) | link `micro`, inverted |
| `*` | saws (slicers) | row 9, x 55-61 (under the micro-ondes' floor) and x 69-77 (under the lamps) | 2 under the floor: deadly |
| `u` `v` `w` | movers with `arc` (heat lamps), 2 wide | row 7 at rest, x 69-70, 72-73, 75-76; pivots (69, 1), (72, 1), (75, 1) | 12.6°, period 2.8 s, phases 0, 0.1, 0.2 (the old lamps, moved) |
| — | the lamp step | x 67-68, top 8: one under the lip | a short first hop that misses lands on it |
| — | drop shaft | x 83-84, rows 7-18: 12 down to the lower level | |
| — | lower level | top 19, rows 14-18 (ceiling 13), x 52-84 | |
| `b` | plate (the bell) | x 74-75, row 17: a shelf 2 above the floor, the team walks under it | need 1, link `rideau`, timer 5 |
| `p` | mover (the meal tray), 1 wide | x 71, row 20: a notch one below the floor | need `W`, dx -10, `waits` |
| `~` | fryer | row 21, x 61-71: one under the tray, two under the rims | |
| `r` | gate (the self's shutter) | x 63, rows 14-19 (over the fryer, from the tray's riders up to the ceiling) | link `rideau`: open while the bell's timer runs |
| `D` | door | x 54, rows 17-18 (the far rim, x 52-60) | needs the key |

Signs (hints and zone names only): « La file du self », « La plonge », « Monte-plats : un seul à la
fois » (the `alone` rule, which no counter shows), « Le distributeur de plateaux », « La trancheuse »,
« Tout seul, la corde retient… », « Le micro-ondes », « Ruben pèse lourd… », « Les lampes
chauffantes », « La friteuse », « La caisse ». The old step-by-step signs (« Tout le monde dessus, il
part ! », « Ruben en bas ! ») are gone.

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order; the chain is F0-F1-...-R. Ruben spawns on the
right, so he leads.

### 1. La file du self (x 1-23, no death)

The badge needs 2. **At 2 players** Ruben steps onto it (the counter appears), F0 gets past him
onto the counter, and Ruben leaves the plate last: both cross the 11 cells before it goes (2.5 s;
the bots use 1.6 of them). **From 3 players** Ruben leads onto it, the front ones walk out onto the
counter, and F0 and F1 (the back of the chain, weight 2 together) take the plate and leave it last.
Falling (the counter going under someone) lands in the catch pit: stairs lead back to the start
floor. Whoever presses a 2-wide plate in a bunched line keeps re-pressing it, so a team that runs
straight on behind Ruben also gets across (measured at every size): this beat only shows the thing.

### 2. Le monte-plats (x 24-41, no death)

The old plonge, unchanged in shape: Ruben (at 2 players he first gets past F0 in the corridor, 3
high) walks into the well onto the lift; by himself on it he weighs 2 and it carries him up the shaft
to the grille and the upper floor; his neighbour is dragged into the shaft under him and Ruben hauls
him up through the grille; each one up hauls the next (2.1-2.2 s each). A friend on the lift does
not move it, nor two friends, nor Ruben with a friend on his head or over the well (`alone`).

### 3. Le distributeur de plateaux (x 40-52; deadly: the slicer)

**The key.** Ruben stands by the springs, his neighbour right behind him (x 39.7); Ruben steps onto
the springs: thrown, held by the rope, he rises about 5 (head at about 7.1), through the key (y
8.25-8.75), short of the slicer's blade (5.95) by 0.7 or more, and short of the ledge (7); he steers
back off the springs onto the floor (else they throw him again).

**Everyone up.** The team lines up and runs over the springs at once, one right after the other:
nobody's neighbour stays on the floor, so nobody is held back; each flies 7 and lands on the ledge
(1.8 s, at every size, in rope order). Whoever goes straight up from the left spring (x 42) with
nobody holding him dies on the slicer: that is what happens to a friend dragged onto the springs by a
lone runner (the « Accepted » list), and the bots' probes saw it.

### 4. Le micro-ondes (x 53-66; deadly: the slicers under the floor)

Ruben's neighbour (a friend) gets past Ruben and drops into the well onto the plate: the floor
appears. The others close up to the well's lip (the rope lets him down onto the plate only if his
neighbours stand within about 1.9 of the lip). Ruben hops over the well and walks on: his rope hauls
the friend up (2.5 cells/s) and his weight leaves the plate (the countdown starts). Once he is out,
the others hop over the well one after the other and everyone runs across (the floor is 7 wide). The
timers are 3.2 / 3.9 / 4.6 / 5.4 s at 2 / 3 / 4 / 5 players (one more friend to get over the well
behind the hauled one each time); the bots use 2.4 / 3.1 / 3.8 / 4.6 of them.

Ruben in the well instead is hauled at 1.2 cells/s: the floor goes under the team before they are
across, at every size (shortcut « Ruben in the micro-ondes »). Nobody gets out of the well alone (3
deep: a jump reaches 3 above the feet, the lip needs more with a margin), and a friend on a friend's
head in it is no better (the top one jumps out, the bottom one is hauled like a single friend).

### 5. Les lampes chauffantes (x 66-82; deadly: the slicers under the lamps)

The old lamps, moved over saws: neighbouring lamps stay 2.25 to 3.75 apart; two bodies on a lamp at
most; the bots hop in rounds keeping rope neighbours at most one place apart (8 hops at 2 players, 20
at 5). A short first hop that misses lamp u lands on the step one under the lip (x 67-68) and hops
again (an arrival-time sweep found one death of 112 before the step, none after: 0 of 112, and 0 of
40 in the test file). Then everyone drops down the shaft (12 cells, Ruben first) and lines up on the
lower level going left, Ruben in front.

### 6. Le plateau (lower level; deadly: the fryer and the shutter)

Ruben steps down onto the tray (in its notch, one below the floor) and keeps to its middle; the
others climb onto the stack in the order they stand in, from the floor (at 5 players the fourth
jumps 2.6 up onto a tower of three on the tray); the last one jumps up onto the shelf from beside the
stack (x 73), rings the bell (the shutter opens, 5 s), drops back and climbs on top: the weight
reaches W and the tray leaves (10 cells at 2.5 cells/s). The stack is in the shutter's cells 2.84 s
after it leaves (a gate never shuts on a body), and the bell has 1.2 / 2.0 / 1.3 / 1.4 s left then at
2 / 3 / 4 / 5 players. At the far rim the tray waits while they get off, top first; Ruben, with the
key, opens the door and everyone goes in.

The bell rung first (Ruben rings it on his way to the tray) and the stack built after: the shutter
is shut when the tray gets there, the riders are swept off into the fryer, at 3, 4 and 5 players
(`coop06Redesign.test.ts`). At 2 players that order still gets through (one climber only).

### Bot times (checker)

| Players | Total | 1 | 2 | 3 | 4 | 5 | 6 (drop included) |
|---|---|---|---|---|---|---|---|
| 2 | 41.6 s | 3.8 | 6.7 | 3.1 | 4.0 | 10.7 | 13.3 |
| 3 | 50.8 s | 3.5 | 7.8 | 3.0 | 4.7 | 16.6 | 15.5 |
| 4 | 60.1 s | 3.6 | 9.8 | 3.0 | 5.4 | 19.2 | 19.1 |
| 5 | 67.5 s | 3.9 | 11.9 | 3.0 | 6.3 | 20.3 | 22.6 |

The brief asked for 60-90 s at 2 players; the bots, who know the level and never wait, take 42 s
(the old level: 22 s). See « Open issues ».

## Heights, widths and margins

| Spot | Height / width | Reached by | Margin / why not otherwise |
|---|---|---|---|
| Counter's pit | 11 wide, floor 7 under the lips | the counter | a jump crosses 5.8 at most; a rope swing from the lip lands on the stairs; the tallest tower on the pit floor (at 5 players topped from the lowest step) reaches 0.4 short of the far lip (old numbers, same pit) |
| Dumbwaiter | well 3 deep, upper floor 6 over the corridor | the lift | unchanged from the old level (its sheet's table holds) |
| Ledge | 6 over the springs | a free throw (7) | a throw held by a neighbour standing still nearby rises about 5 (feet never above 7.3, test); a tower of four by the springs (base x 41) tops out at feet 10.3, jump apex 7.3 (0.3 short, computed); a fifth needs the springs to get on top |
| Slicer | blade 7.05 over the springs' top | a free throw straight up from x 42 (head to 6.1 over the top) | held, the head stays 0.7 or more under it; bodies running over the springs at speed fly in an arc over x 43-45, clear of it |
| Key | 4.75-5.25 over the springs' top, under the slicer | a held throw; a tower of three's jump | |
| Micro-ondes' well | 3 deep, 1 wide | hauled out | a lone jump reaches 3 above the feet (the well's lip needs 3 plus a margin) |
| Micro-ondes' floor | 7 wide (9 from the lip, over the well and the cell after it) | the floor | a running jump from the lip falls into the slicers at x 55.6 (shortcut); the room is 5 high, so a tower of five has no room to jump, and a jump from the top of a tower of four at the lip lands about 6 out, in the slicers (computed) |
| Lamp pit | 11 wide (saws over 9 of it) | the lamps | a running jump lands in the saws; hanging under a lamp reaches them too |
| Bell shelf | 2 above the floor | a jump from x 73 | at 2 players a friend on the shelf is 4.2 from Ruben in the notch (on the floor further right he would pull Ruben out of it) |
| Tray stack | five high, top's head at 15.5, ceiling at 14 | climbing from the floor | headroom 1.5 |
| Fryer | 11 wide, oil 2 under the rims, 1 under the tray | the tray | a running jump falls in at x 69.5 (shortcut) |

Rope reach that matters: the micro-ondes' presser lies on the plate only if his rope neighbours
stand within about 1.9 of the well's lip (the path round the lip is 2.6 down to him); on the bell's
shelf the ringer must stay within 4.5 of the stack's top (the shelf is 3 from the notch).

## Variants by team size

- The micro-ondes' timer (`M` → `m`, `o`, `q`, `j`): 3.2 / 3.9 / 4.6 / 5.4 s. Each friend more has
  to hop over the well after the presser is out.
- The badge's plate is 2 wide: from 3 players two friends weigh what Ruben weighs.
- The tray is one cell wide at every size: the stack grows with the team (2 to 5 high).

## Shortcuts

Each shortcut in `coop06.solution.ts` plays the solution up to the beat it tries to skip, then an
`ATTEMPT` phase, then what would finish the level. All fail at 2, 3, 4 and 5 players in their
`ATTEMPT` phase (`coopLevels.test.ts`).

| Shortcut | What the bots try | Why it fails |
|---|---|---|
| a friend alone on the badge plate | Ruben's neighbour gets onto the badge by himself, then walks on | weight 1: no counter, he falls into the pit |
| a rope swing over the counter's pit | the team holds the rope behind the plate, Ruben walks off the lip and pumps | he lands on the stairs: 11 wide |
| a tower in the counter's pit | the team walks out over the counter Ruben brings up and drops in when it goes, the tallest tower on the pit floor, carried to the far wall, the top jumps | 7 up: short |
| a friend first down the dumbwaiter's well | Ruben's neighbour gets ahead of him into the well and stamps on the lift | weight 1, not Ruben: it stays down; his jumps reach feet 19.7 |
| two friends in the dumbwaiter's well | Ruben up on the grille, two friends in the well | nobody there is Ruben by himself |
| Ruben in the micro-ondes | Ruben drops into the well, his neighbour hauls him out walking on, the others follow | hauled at 1.2 cells/s: the floor goes under the team (dies at every size) |
| a jump over the micro-ondes | Ruben's run-up and jump from the lip | lands in the slicers |
| a jump over the lamp pit | Ruben's run-up and jump | lands in the saws |
| the tray one short | everyone on the stack but the last, who rings and stays on the bell | one short of W: the tray stays |
| a jump over the fryer | Ruben's run-up from the lower floor | falls in |

### Accepted

- **The dispenser drags the team along.** A lone runner going over the springs at full speed pulls
  his rope neighbour onto them after him: the neighbour is thrown too. Probed with Ruben running
  alone while the others stand in their line (4 s): at 2 players F0, dragged onto the left spring,
  goes straight up into the slicer and dies; at 3 nobody is up yet; at 4 and 5 Ruben is on the ledge
  with the next ones hanging under him (he hauls them up). It is the same move as running together,
  done badly, and it can kill. A runner who walks onto the springs (the key throw), held by a friend
  standing still, drags nobody.
- **A tower by the dispenser lifts the anchor.** The top of a tower standing beside the springs
  jumps onto them: his neighbour in the tower holds him higher than one on the floor would, and he
  reaches the ledge (3-4 players). He still flies on the springs; the slicer is still there.
- **The key with a tower of three.** Its jump reaches the key box from beside the springs (x 41):
  harmless, the key is not a beat by itself.
- **Beat 1 with no order.** Ruben leading over the badge and everyone running straight on behind
  him gets across at every size (friends crossing a 2-wide plate together re-press it). Beat 1 only
  shows the timer.
- **The bell rung too early at 2 players** gets through (one climb only). From 3 players it kills.

## Deadly moments

Four, none in beats 1-2: the slicer over the dispenser (beat 3), the slicers under the micro-ondes'
floor (beat 4), the saws under the lamps (beat 5), the fryer under the tray and its shutter (beat 6).
The springs kill only by throwing someone into the slicer.

## Ruben's moments

Beat 1 (at 2 players he holds the badge and comes last), beat 2 (the only one who moves the
dumbwaiter, then he hauls everyone up), beat 3 (the key throw, held by his friend), beat 4 (the one
who must NOT go into the micro-ondes: « Ruben pèse lourd… »), beat 6 (the base of the stack, then the
key at the door).

## Communication moments

« Tous ensemble ! » over the dispenser (beat 3), « Tirez ! » when the friend is on the micro-ondes'
plate (beat 4), who hops when on the lamps (beat 5), « Je sonne, j'arrive ! » at the bell (beat 6).

## Recoveries (they must finish at 2-5 players)

| Recovery | The mistake | The way back |
|---|---|---|
| the counter goes under the front ones, back up the stairs | the presser steps off the badge backwards while the others are out on the counter | they fall into the catch pit (no death), everyone walks back up the stairs, the beat again |
| a friend first down the dumbwaiter's well, hauled back out | a friend goes into the well first: the lift does not move | the others walk back and haul him out, he gets back behind Ruben, Ruben goes |

Probes (scratch scripts, not in the test suite): idle 30 s after every phase of the solution at 2, 3,
4 and 5 players: no death, every run finishes (the friend hanging in the dumbwaiter's shaft under
Ruben settles, as in the old level). Arrival-time sweeps (0 to 2.8 s of waiting) before beats 1, 3,
5 and 6: 0 failures of 40-56 runs each.

## Open issues

- **Bot time at 2 players is 42 s, under the brief's 60-90 s.** Six beats, four of them puzzles new to
  the campaign, but the bots solve each one in 3-13 s. Ideas to lengthen it with content rather than
  walking: a second, deadly self counter in the free room left of the far rim (x 32-51 on the lower
  level is solid and unused); a fourth lamp; a first, safe spring before the dispenser.
- Beats 1 and 3 are light: beat 1 only shows the timer, and the dispenser's « all together » happens
  by itself when one runs over it at speed (« Accepted »). The thinking is in beats 2, 4 and 6.
- The micro-ondes' presser hangs above the plate when his neighbours stay back: humans will see it
  and close up, but the bots had to be placed (within 1.9 of the lip).
- Ruben in the tray's notch drifts towards the floor's corner (the rope pulls him): a friend walking
  onto him there lands on the corner instead (0.1 above Ruben's head). The bots keep him in the
  middle; players will too, after a miss.
- Not measured by humans: the timers' margins are the bots' (0.8 s on the micro-ondes, 1.2 s or more
  on the bell, 0.8 s on the badge).
