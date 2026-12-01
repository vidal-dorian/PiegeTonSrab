# coop06 · Le RU

> « Y'a des frites ? »

Files: `packages/shared/src/coop/levels/coop06.ts` (the level),
`packages/shared/src/coop/levels/coop06.solution.ts` (bot solution, shortcuts, recoveries).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop06`. Level tests:
`coopLevels.test.ts` (solution, shortcuts, recoveries), `coop06Redesign.test.ts` (the timers and the
margins the bots leave on them, the badge's W-1, the crawl, the dispenser's held and free throws, the
bell rung too early, the lamps at any arrival time, the till's floor and the trolley floor's way
back). The old design (three beats, 22 s at 2 players) is frozen in `levels/legacy/coop06*.ts`, still
tested by `coop06Routes.test.ts`, `coopTray.test.ts` and `coopShove.test.ts`.

## Idea

Level 6 opens the harder half of the campaign. It introduces the **timer plate** (« minuterie »:
pressed, it stays active for its countdown after the weight goes) and the race's **springs** (`T`)
and **saws** (`*`) as traps, and walks the team through the university restaurant: the tray
dispenser, the self-service counter, the dumbwaiter, the bread slicer, the microwave, the heat lamps,
the meal tray over the fryer, and the till, where the trolley has to end up.

Each new thing is shown safely, then turned round, then combined:

- the spring: safe in beat 0 (together you fly, alone the rope holds you back), deadly in beat 3
  (the slicer over it; the rope that held you back now keeps you under the blade);
- the timer: safe in beat 1 (the counter over a catch pit), turned round in beat 4 (the presser is
  stuck in a well and must be hauled out on the floor's clock), combined with the whole-team tray in
  beat 6 (the bell: whoever rings climbs on last) and with a crate in beat 7 (the trolley must cross
  the timed floor at a crate's pace, and be the one who stays behind on the till).

| Beat | Mechanic | What the team works out |
|---|---|---|
| 0. Le distributeur de plateaux | springs | alone the rope holds you back; run over them all at once |
| 1. La file du self | timer plate (W-1), timed floor over a catch pit | the badge wants the team but one: Ruben with friends on his head walks the whole tower across in 3 s |
| 2. Le monte-plats | crawl (1 high), lift only Ruben by himself moves | the order is fixed in the crawl: Ruben, who came off the counter behind, must get in front before it |
| 3. Le grand distributeur | springs, slicer, key | the key hangs under the slicer: only a throw held by a friend standing still gets it safely |
| 4. Le micro-ondes | timer plate at the bottom of a well, timed floor over saws | the presser is hauled out by the others walking on; send a light friend, not Ruben |
| 5. Les lampes chauffantes | five arc platforms over saws | two on a lamp at most, rope neighbours at most one lamp apart: who hops when |
| 6. Le plateau | whole-team tray, bell (timer), shutter | build the stack first; whoever rings the bell climbs on last |
| 7. La caisse | crate (the trolley), timed floor, plate that needs weight 2 | the till's floor only stays while weight 2 sits on it: nobody can stay behind, the trolley can; push it over its timed floor in time |

## Map

93 x 29. Rows are y (top 0), x left to right. Beat 0 is up at the top left (floor top 12, ledge top
6); beats 1-2 on the start level (floor top 19), the dumbwaiter up to the upper floor (top 13), beat 3
up to the top level (top 7, beats 3-5), a drop down to the lower level (top 19, beats 6-7, going left).

```
          1111111111222222222233333333334444444444555555555566666666667777777777888888888899
0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890
#############################################################################################  0-1
#...........................############...................................................##  2
#...........................############...................................................##  3
#...........................############...................................................##  4
#...........................############..*................................................##  5
##..#########g..............############...................................................##  6
##..##########..............############.....g#######.#nnnnnnn####g..uu.vv.ww.ss.LL.g####..##  7
##..##########..............##............K..########.#.......#######...............#####..##  8
##..##########..............##...............########.#*******#######***************#####..##  9
##..##########..............##...............########M###################################..##  10
##..##########.....S........##...............############################################..##  11
##..##########TTT#############...............############################################..##  12
##..##########################l###########TTT############################################..##  13
#.......................######.#...............................r...........................##  14
#.......................######.#...............................r...........................##  15
#.........................###..#...............................r...........................##  16
#.........................###..#.D..........x..................r..........bb...............##  17
#..............................#.D.......|..............k......r...........................##  18
#######aafffffffffffg#########.####yyyyyyyzz##eeeeeeeeei#####..r........#####################  19
###########.........##########.####.......####.........######..........p#####################  20
###########.........##########.####~~~~~~~####~~~~~~~~~######~~~~~~~~~~~#####################  21
#############.......##########h##############################################################  22
#############.......#########################################################################  23
###############.....#########################################################################  24-25
#############################################################################################  26-28
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `T` | springs (beat 0) | x 14-16, row 12, at the foot of the ledge (top 6, x 4-13) | throw to 7 above their top |
| — | beat 0's shaft | x 2-3, rows 6-13, down into the self's room | |
| `a` | plate (badge) | x 7-8, row 19 | need `W-1`, link `self`, timer 3 |
| `f` | gate (the counter) | x 9-19, row 19 (11 wide) | link `self`, inverted |
| — | catch pit | under the counter; steps top 20, 22, 24, floor top 26 | no kill line |
| — | the crawl | x 26-28, row 18 only (1 high) | |
| `h` | mover (the dumbwaiter's lift) | x 30, row 22 | need 2, `alone`, dy -9, speed 5 |
| `l` | mover (the grille) | x 30, row 13 | link nothing sets: a one-way floor |
| `T` | springs (beat 3) | x 42-44, row 13 | |
| `*` | saw (the bread slicer) | (42, 5) | |
| `K` | Ruben's key | (42, 8) | |
| `M` | plate (the micro-ondes) | (53, 10), bottom of a well 3 deep | need 1, link `micro`, timer by size: 3.2 / 3.9 / 4.6 / 5.4 s (`m` `o` `q` `j`) |
| `n` | gate (its floor) | x 55-61, row 7 | link `micro`, inverted |
| `*` | saws | row 9: x 55-61 and x 69-83 | |
| `u` `v` `w` `s` `L` | heat lamps (`arc`), 2 wide | row 7, x 69, 72, 75, 78, 81; pivots in row 1 | 12.6°, 2.8 s, phases 0 to 0.4 |
| — | lamp step | x 67-68, top 8 | a short first hop that misses lands on it |
| `g` | grips | the far lip x 20, the ledges' lips x 13 (row 6) and 45, the lamp pit's lips 66 and 84 | |
| — | drop shaft | x 89-90, rows 7-18 | |
| `b` | plate (the bell) | x 74-75, row 17: a shelf 2 above the floor | need 1, link `rideau`, timer 6 |
| `p` | mover (the meal tray) | x 71, row 20 | need `W`, dx -10, speed 2, `waits` |
| `~` | fryer (beat 6) | row 21, x 61-71 | |
| `r` | gate (the shutter) | x 63, rows 14-19 | link `rideau` |
| `k` | crate (the trolley) | (56, 18) | need 2 (weight 2), label « Chariot » |
| `i` | plate (the trolley floor's plate) | x 55, row 19, beside the trolley | need 1, link `chariot`, timer by size: 5.5 / 5.5 / 8 / 9.6 s (`i` `c` `d`) |
| `x` | plate (its twin, the way back) | (44, 17): a shelf 2 above the far floor | same as `i` (`x` `t` `A`) |
| `e` | gate (the trolley's floor) | x 46-54, row 19, over fryer A (9 wide) | link `chariot`, inverted |
| `z` | plate (the till) | x 42-43, row 19 | need 2, link `tiroir` |
| `\|` | crate stop | (41, 18): the trolley stays on the till | |
| `y` | gate (the till's floor) | x 35-41, row 19, over fryer B (7 wide) | link `tiroir`, inverted |
| `D` | door | x 33, rows 17-18 | needs the key |

Signs (zone names and light hints): « Le distributeur de plateaux », « Il faut être plusieurs ? »,
« La file du self », « La plonge », « Monte-plats : un seul à la fois », « Le grand distributeur »,
« La trancheuse », « Tout seul, la corde retient… », « Le micro-ondes », « Ruben pèse lourd… »,
« Les lampes chauffantes », « La friteuse », « La caisse », « Qui reste sur la caisse ? ».

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order; the chain is F0-F1-...-R.

**0. Le distributeur de plateaux (safe).** Everyone runs left over the springs at once: nobody's
neighbour stays on the floor, so each flies 7 and lands on the ledge (2.2 s at every size). Then
everyone walks into the shaft together and drops into the self's room.

**1. La file du self (safe).** The badge needs W-1. At 2 players that is Ruben: he stands on it, his
friend gets past him onto the counter, Ruben comes last. From 3 players Ruben stands on it and every
friend but F0 climbs onto his head (a tower of 2 to 4); the counter appears; Ruben walks the tower
across (the counter lasts 3 s after he leaves), F0 right behind. A fall lands in the catch pit.

**2. Le monte-plats (safe).** Ruben is now behind (at 2 players he held the badge, from 3 the
riders step off ahead of him): he must get in front before the crawl, where nobody passes anybody.
Then the old plonge: Ruben alone on the lift rides up, hauls the friends up the shaft one by one. A
friend first into the well: the lift does not move; the others walk back out of the crawl and haul
him out, and the beat again (recovery).

**3. Le grand distributeur (deadly: the slicer).** Ruben by the springs, his neighbour standing still
behind him: Ruben steps on, is thrown, held by the rope (head at about 7.1), takes the key and stays
0.7 or more under the blade; he steers back onto the floor. Then everyone runs over together onto the
ledge (1.8 s). A runner going over alone drags his neighbour onto the springs; at 2 players that
neighbour goes straight up into the slicer.

**4. Le micro-ondes (deadly: saws).** Ruben's neighbour gets past Ruben and drops into the well; the
others close up; Ruben hops over the well and walks on, hauling the friend out (2.5 cells/s; the
countdown starts as he leaves the plate); the others follow over the well; everyone is across before
the floor goes. Ruben in the well instead is hauled at 1.2 cells/s and the floor goes under the team
at every size (shortcut).

**5. Les lampes chauffantes (deadly: saws).** Five lamps; the bots hop in rounds keeping rope
neighbours at most one place apart. Then everyone drops down the shaft, Ruben first, and lines up on
the lower level going left, Ruben in front.

**6. Le plateau (deadly: fryer and shutter).** Ruben steps down onto the tray and keeps to its middle;
the others climb onto the stack; the last one jumps up onto the shelf, rings the bell (6 s), drops
back and climbs on top; the tray leaves (2 cells/s). The bell rung first and the stack built after:
the shutter shuts on the riders at 3-5 players (test). At the far rim they get off top first.

**7. La caisse (deadly: two fryers).** Everyone lines up behind the trolley; the two in front push
(strength 2), the others follow a place apart; the trolley presses its plate as it goes over, and the
floor over fryer A lasts its timer after the last one leaves the plate; the trolley rolls onto the
till (the crate stop keeps it there): its weight holds the floor over fryer B for good. Everyone jumps
the trolley onto that floor in rope order, Ruben opens the door, everyone in. Two friends (or Ruben)
holding the till would be stuck on it: whoever leaves it last has the floor go from under him.
Trolley left short of the till: no floor (shortcut). Trolley dropped into fryer A (the floor gone
under it): it comes back home and is pushed again (recovery). The way back over fryer A, from the far
side: the twin plate on the shelf.

### Bot times (checker)

| Players | Total | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 60.3 s | 3.3 | 4.6 | 6.8 | 3.1 | 4.0 | 14.6 | 13.7 | 10.3 |
| 3 | 74.6 s | 3.4 | 4.3 | 9.2 | 3.0 | 4.7 | 23.0 | 15.8 | 11.3 |
| 4 | 84.7 s | 3.6 | 5.2 | 11.2 | 3.0 | 5.4 | 25.0 | 19.2 | 12.4 |
| 5 | 98.5 s | 3.7 | 6.1 | 13.2 | 3.0 | 6.2 | 29.3 | 22.6 | 14.7 |

Time left on each timer when it mattered most, bots (2/3/4/5 players): badge 1.4 / 1.2 / 1.0 / 0.9 s,
micro-ondes 0.8 at every size, bell 1.5 / 2.3 / 1.6 / 1.7 s, trolley floor 1.0 at every size.

## Heights, widths and margins

| Spot | Size | Reached by | Why not otherwise |
|---|---|---|---|
| Beat 0's ledge | 6 over the springs | throws together (7) | held, a throw rises about 5; a tower of four at x 17 tops out at feet 9.3, jump 6.3 (0.3 short) |
| Counter's pit | 11 wide, 7 deep | the counter | the old lamp pit's numbers (jump 5.8 at most, towers 0.4 short) |
| The crawl | 1 high, 3 long | walking | nobody fits over anybody |
| Beat 3's ledge | 6 over the springs | throws together | held about 5 (test: feet never above 7.3); a tower of four by the springs 0.3 short |
| Slicer | blade 7.05 over the springs' top | a free throw straight up from x 42 | held, the head stays 0.7 or more under it (test) |
| Micro-ondes' floor | 7 (9 from the lip) | the floor | a running jump from the lip lands in the saws (shortcut); the room is 5 high |
| Lamp pit | 17 wide | the lamps | a running jump lands in the saws (shortcut) |
| Fryer (beat 6) | 11 wide | the tray | a running jump falls in (shortcut) |
| Fryer A (beat 7) | 9 wide | the trolley's floor | |
| Fryer B (beat 7) | 7 wide | the till's floor | the one in front walking for the door without it falls in (shortcut) |
| Bell shelf | 2 above the floor | a jump from x 73 | at 2 players the ringer is 4.2 from Ruben in the notch |

## Variants by team size

- The badge needs W-1: Ruben at 2 players; Ruben plus 1, 2, 3 friends (on his head) at 3, 4, 5.
- The micro-ondes' timer 3.2 / 3.9 / 4.6 / 5.4 s; the trolley floor's timer 5.5 / 5.5 / 8 / 9.6 s (the
  rear of a longer row leaves the floor later).
- The tray is one cell wide: the stack grows with the team.

## Shortcuts

All fail at 2, 3, 4 and 5 players in their `ATTEMPT` phase (`coopLevels.test.ts`).

| Shortcut | What the bots try | Why it fails |
|---|---|---|
| a friend alone on the badge plate | Ruben's neighbour on the badge by himself, then walks on | weight 1 (need W-1 ≥ 2): no counter, he falls into the pit |
| a rope swing over the counter's pit | the team holds the rope, Ruben walks off and pumps | 11 wide: he lands on the stairs |
| a tower in the counter's pit | the tallest tower on the pit floor, the top jumps for the far lip | 7 up |
| a friend first down the dumbwaiter's well | Ruben's neighbour in front before the crawl, into the well, stamping | not Ruben by himself: the lift stays down |
| two friends in the dumbwaiter's well | Ruben up, two friends in the well | the same |
| Ruben in the micro-ondes | Ruben drops in, the others haul him out walking on | hauled at 1.2 cells/s: the floor goes under the team |
| a jump over the micro-ondes | a running jump from the lip | lands in the saws |
| a jump over the lamp pit | a running jump | lands in the saws |
| the tray one short | everyone on the stack but the last, who stays on the bell | one short of W |
| a jump over the fryer | a running jump from the lower floor | falls in |
| the trolley short of the till: a jump over its fryer | the trolley pushed only to the far floor, the one in front goes for the door | nothing heavy on the till: no floor, he falls in |

### Accepted

- **The dispensers drag the team along.** A lone runner going over the springs at speed pulls his
  neighbour onto them after him (in beat 3, at 2 players, that neighbour dies in the slicer; at 4-5
  Ruben ends on the ledge with the others hanging under him). A runner walking on while a friend
  stands still (the key throw) drags nobody.
- **A tower beside a dispenser lifts the anchor** (its thrown top reaches the ledge at 3-4 players):
  still a flight on the springs.
- **The key with a tower of three** from beside the springs.
- **Beat 1 at 2 players** gets through whatever the order (Ruben alone is W-1 and his friend trails
  him by less than the timer's margin). From 3 players the badge itself makes the team stack up.
- **The bell rung too early at 2 players** gets through (one climb only).
- **A team idling 30 s on the trolley's floor** (5 players: the rear of the row is still on it when
  the trolley reaches the till) falls in when its timer ends: the floor is a timer, by design.

## Deadly moments

Five, none in beats 0-2: the slicer (beat 3), the saws under the micro-ondes' floor (beat 4), the saws
under the lamps (beat 5), the fryer and the shutter (beat 6), the two fryers of the till (beat 7).

## Ruben's moments

Beat 1 (the base of the badge's tower, or alone at 2 players), beat 2 (the only one the dumbwaiter
takes; he must get in front first), beat 3 (the key throw), beat 4 (the one who must NOT go in), beat
6 (the base of the stack), beat 7 (one of the pushers, and the key at the door).

## Communication moments

« Tous ensemble ! » over both dispensers, « Ruben devant ! » before the crawl, « Tirez ! » at the
micro-ondes, who hops when on the lamps, « Je sonne, j'arrive ! » at the bell, « Poussez ! » at the
trolley.

## Recoveries (they must finish at 2-5 players)

| Recovery | The mistake | The way back |
|---|---|---|
| a friend walks out before the counter, back up the stairs | Ruben's neighbour walks out over the pit before the badge holds the counter | he drops into the catch pit and climbs back up |
| a friend first down the dumbwaiter's well, hauled back out | a friend goes through the crawl first, into the well | the others walk back out of the crawl and haul him out; Ruben gets in front |
| the trolley falls into the fryer, back home, pushed again | the team stops pushing half-way and steps back off the trolley's floor | it goes, the trolley falls into fryer A and comes back home; they push it again |

Probes (scratch scripts): idle 30 s after every phase at 2-5 players: no death but the one accepted
above (5 players, on the trolley's floor); arrival-time sweeps (0 to 2.8 s of waiting) before beats 1,
5, 6 and 7: 0 failures of 32-56 runs each.

## Open issues

- **Bot time at 2 players is 60.3 s: inside the 60-90 s target, at its bottom.** The second pass got
  there with two beats (0 and 7), the badge's W-1 tower, the crawl, five lamps, and a slower tray (2
  cells/s, the bell 6 s to match); the slower tray is the one change that adds time without content.
- Beat 0 repeats beat 3's flight without the slicer (it is the springs' safe introduction).
- The micro-ondes' presser hangs above the plate if his neighbours stay back (they must stand within
  about 1.9 of the lip).
- Ruben in the tray's notch drifts towards the floor's corner; the bots keep him in the middle.
- No human has played it; all timer margins are the bots'.
