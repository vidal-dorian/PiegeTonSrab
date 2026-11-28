# coop06 · Le RU

> « Y'a des frites ? »

Files: `packages/shared/src/coop/levels/coop06.ts` (the level),
`packages/shared/src/coop/levels/coop06.solution.ts` (bot solution, shortcuts, recoveries).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop06`. Level tests:
`coopLevels.test.ts` (solution, shortcuts, recoveries), `coop06Routes.test.ts` (the lamps' spacing,
the pit's floor and stairs, the critic's walk-offs from the lamps, the hatch that only Ruben opens,
the fryer), `coopTray.test.ts` (the tray's rules, and a mover with `alone`).

## Idea

« Tout le monde sur le plateau : on s'empile ! » Moving platforms carry you: first the heat lamps
over the self-service counter, which swing on their own and take whoever stands on them (a miss
leaves you hanging, or down in the counter's pit, from which stairs lead back); last the meal tray,
which only leaves with **the whole team's weight** on it, and it is one cell wide, so the team
stacks up on Ruben (the gag: a tower of five gliding over the fryer). In between, la plonge: the
dishwasher's hatch gives way only under Ruben, who is thrown up the shaft by its spring; the
friends are too light for it and Ruben hauls them up after him.

### The order of the beats

The plan's fiche lists the tray first, then the lamps, then the spring. The tray crosses a deadly
pit, and the plan's own rules say the first beats never kill and deadly moments come late. So the
level plays the beats as lamps, plonge, tray: the two safe beats first (the lamp pit has a floor,
the plonge has none to fall into), the only deadly one last. The déclic is still the level's
climax, and the lamps present its first half without danger (a platform that moves carries you).
The cost: « Tout le monde dessus, il part ! » comes after 26-31 s of bot play (more for people).
Putting the tray first means a non-deadly first tray (over a floored pit) before the fryer, a
fourth beat; left to the orchestrator.

## Map

62 x 23. Rows are y (top 0), x left to right. The lamp pit has a floor (top 21) and stairs.

```
          1111111111222222222233333333334444444444555555555566
01234567890123456789012345678901234567890123456789012345678901
##############################################################   0-4
##############################..............................##   5-7
##############################........................D.....##   8
#.......................######K.......................D.....##   9
#.......................######l##########...........##########  10
#.......................######.##########p..........##########  11
#............................#.##########~~~~~~~~~~~##########  12
#.S............................###############################  13
########g..aa.bb.cc.g#########h.##############################  14
###########.........##########T###############################  15
###########.........##########################################  16
#############.......##########################################  17
#############.......##########################################  18
###############.....##########################################  19
###############.....##########################################  20
##############################################################  21-22
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| — | start floor | top 14, x 1-8 (8 cells) | |
| `g` | grip (non-slip lip) | x 8 and x 20, row 14: the lamp pit's two lips | |
| — | lamp pit | x 9-19 (11 wide at the lamps' row), floor top 21 (x 15-19), 7 under the lips | no kill line: nothing in beat 1 kills |
| — | stairs | tops 15 (x 9-10), 17 (x 11-12), 19 (x 13-14) | steps of 1, 2, 2, 2 back to the start floor |
| `a` `b` `c` | movers with `arc` (heat lamps), 2 wide | row 14 at rest (centres 11.5, 14.5, 17.5); pivots (11, 8), (14, 8), (17, 8) in the ceiling | degrees 12.6, period 2.8 s, phases 0, 0.1, 0.2 |
| — | lamp room | rows 9-13 (5 high), x 1-23 | |
| — | far floor | top 14, x 20-23 open, then the plonge | |
| — | la plonge (corridor) | rows 12-13 (2 high), x 24-28; row 13 only (1 high) under the lintel at x 29 | |
| `h` | mover (the dishwasher's hatch), 1 wide | x 30, row 14: the corridor's floor at its dead end, over the spring | need 2, `alone`, dx 1 (into the wall's pocket at x 31), speed 20, `waits` |
| `T` | spring (race spring, throws up) | x 30, row 15: under the hatch | |
| — | shaft | x 30, rows 11-13 (1 wide), up to the upper room | |
| `l` | mover (the grille), still | x 30, row 10: a one-way floor over the shaft, flush with the upper floor | `link` that nothing sets |
| `K` | key | x 30, row 9: on the grille, picked up by whoever lands there first (Ruben) | |
| — | upper floor | top 10, x 30 (grille) and x 31-40 (10 cells), room rows 5-9 (ceiling at 5) | |
| `p` | mover (the meal tray), 1 wide | x 41, row 11: in a notch one below the upper floor | need `W`, dx 10, `waits` |
| `~` | fryer (deadly pit) | x 41-51, row 12: two below the rims, one below the tray | |
| — | far rim | top 10, x 52-59 | |
| `D` | door | x 54, rows 8-9 | |

Signs: « Les lampes chauffantes », « La plonge », « Trappe : poids 2 », « Tout le monde dessus, il
part ! », « Ruben en bas ! », « La friteuse ».

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order; the chain is F0-F1-...-R. Spawn order puts
Ruben on the right, so he leads all the way: across the lamps, onto the hatch, onto the tray.

### 1. Les lampes chauffantes (x 1-23, no death)

The team lines up at the lip, Ruben first. The three lamps swing as a wave: neighbouring lamps
stay 2.25 to 3.75 apart (centres; never over 3.8), each lamp is 0.30 to 2.70 from its lip (edge
to edge). Two bodies fit on a lamp. The bots hop in rounds (`lampRounds`): every body moves one
place on (start floor, a, b, c, far floor) when the place ahead has room (two on a lamp, counting
the one leaving it in the same round) and its rope neighbours stay at most one place away before,
during and after the round. A bot hops (a low jump, steering to its slot on the moving lamp) when
the lamp, 0.35 s ahead, is within 2.6 cells of it; one left alone on a lamp walks up to its front
slot. 8 hops at 2 players, 20 at 5.

The lamps are movers: an anchor standing on one is not on a non-slip floor, so a friend hanging
between two lamps slowly drags his anchors off them (the first critic's finding). That is why the
pit has a floor and stairs: whoever comes off a lamp lands on a step or on the pit floor, at most
7 down, and walks back up to the start floor (steps of 1 and 2). Nothing in beat 1 kills.

### 2. La plonge (x 24-31, no death)

Into the corridor in a line, Ruben in front, his neighbour behind him under the lintel. Ruben walks
onto the hatch: it carries him one step towards the wall, slides into the wall's pocket from under
him (it moves only under one body of weight 2, `alone`), he drops onto the spring and is thrown up
the shaft (his neighbour holding the rope: Ruben's feet peak at 9.26) onto the grille, where he
picks up the key; the hatch is back in 0.05 s, long before anyone could follow. Then Ruben walks
on towards the tray: his rope drags his neighbour (standing still, `hauled`) onto the hatch, which
does not give way under a friend, and up the shaft through the grille; each one up walks on and
hauls the next. Everybody lines up before the tray, Ruben in front.

### 3. Le plateau (x 30-59)

Ruben steps down into the notch onto the tray (2/W on its counter). His neighbour walks onto his
head (Ruben's head is level with the floor), the next one jumps onto that one's head, and so on;
at 5 players the last friend jumps from the floor onto a tower of four (its head 2.6 above the
floor, the jump's apex 3.0). The last one on brings the weight to W: the tray leaves (2.5
cells/s, 4.0 s). At the far notch it waits while the top gets off first and walks on past the
door; Ruben, with the key, gets off last, stops at the door and opens it; everyone goes in.

### Bot times (checker)

| Players | Total | Beat 1 | Beat 2 | Beat 3 |
|---|---|---|---|---|
| 2 | 20.5 s | 8.9 s | 4.8 s | 6.8 s |
| 3 | 30.7 s | 16.0 s | 6.4 s | 8.6 s |
| 4 | 35.4 s | 17.3 s | 8.0 s | 10.2 s |
| 5 | 44.5 s | 22.8 s | 9.5 s | 12.2 s |

The lamps depend on when the team arrives: started 0 to 2.8 s late (28 offsets per size), the
bots finish in 19.4-23.1 / 28.6-34.7 / 34.4-40.9 / 40.4-46.9 s, 0 failures in 112 runs. Players
who know the level should take 45-60 s at 2-3 players (the lamps' timing, the stack and the
dismount are slower by hand); at 5 the lamps alone take a while, which is the plan's « gag à 5 ».

## Heights, widths and margins

| Spot | Height / width | Reached by | Margin / why not otherwise |
|---|---|---|---|
| Lamp pit | 11 wide | the lamps | a jump crosses 5.8 at most; a rope swing from the lip reaches about 4.2 |
| Lamp pit's far wall | 7 from the pit floor (21) to the far lip (14) | nothing | a tower of four tops out at feet 18.3, apex 15.3; a tower of five (its top mounted from the lowest step, carried by Ruben to the wall) at feet 17.4, apex 14.4: 0.4 short |
| Neighbouring lamps | 2.25-3.75 apart (centres) | hops | two friends on neighbouring lamps are at most 3.75 + 1.2 = 4.95 apart (a slight stretch at the worst moment) |
| The hatch | weight 2 of one body | Ruben alone | a friend (1), two friends side by side (each 1, only the heaviest counts) or a friend on a friend (the one standing on it counts, alone) never move it; a friend on Ruben's head cannot pass under the lintel with him |
| Upper floor / grille | 4 over the corridor's floor | the spring | a friend jumping from the hatch reaches feet 11.0 (1.0 short of 10); no tower stands on the hatch (the lintel: nobody can jump from x 29, the shaft is 1 wide) |
| Ruben's throw | feet peak 9.26 with his neighbour under the lintel (29.5) | spring (from 15) | margin 0.74; with the neighbour anywhere from 26.8 to 29.5 he still gets up (0.6-3.9 s, bouncing on the hatch, which drags the neighbour up to 29.2; peaks 9.26-9.90) |
| Hauled ones | through the grille | the rope at the stop (5.40) while they are dragged | |
| Tower of five on the tray | top's feet at 7.4, head 6.5; ceiling at 5 | stacking from the floor (the tray 1 below it) | headroom 1.5; the fifth one jumps 2.6 up onto a head (apex 3.0, margin 0.4) |
| Fryer | 11 wide, oil 2 under the rims, 1 under the tray | the tray | a running jump falls in at x 42.7; a friend jumping from Ruben's head at the lip falls in at 43-45; anyone hanging from the stack hangs at least 1.9 below the tray top (from the top of a tower of four), the oil is 1 below it |

Rope reach (4.5): neighbours on lamps (above); Ruben thrown, his neighbour under the lintel, path
round the lintel's corner (30, 13) 4.2 at the grille; the haul uses the stop (5.40). Longest link
in the bot runs: 5.40 at every size (the hauls up the shaft).

Haul run-out: start floor 8 cells behind the lamp pit's lip; far floor 4 open cells plus the
corridor (5, flat, its ceiling above the rope's path); upper floor 10 cells behind the grille.

## Variants by team size

No cell variants: the tray is one cell wide at every size, so the stack grows with the team
(2, 3, 4, 5 high); the ceiling over the fryer leaves room for five. W on the tray's counter is 3,
4, 5, 6 at 2 to 5 players. The lamps hold two each at every size; at 4-5 players the chain is
spread over the start floor, the three lamps and the far floor at once. The hatch is the same at
every size: one Ruben, 1 to 4 friends hauled.

## Shortcuts

Each shortcut in `coop06.solution.ts` plays the solution up to the beat it tries to skip, then an
`ATTEMPT` phase, then what would finish the level. All fail at 2, 3, 4 and 5 players in their
`ATTEMPT` phase (`coopLevels.test.ts`).

| Shortcut | What the bots try | Why it fails |
|---|---|---|
| a rope swing over the lamp pit | the team holds the rope at the lip, Ruben walks off and pumps | he lands on the stairs; the pit is 11 wide |
| a tower in the lamp pit | the whole team down the stairs, the highest tower on the pit floor (at 5 the top mounted from the lowest step), Ruben carries it to the far wall, the top jumps | the far lip is 7 above the pit floor: apex 14.4 at best (0.4 short) |
| a friend first onto the hatch | Ruben's neighbour jumps over him in the 2-high part and stamps (jumps again and again) on the hatch | weight 1: it does not move; his jumps reach feet 11.0 |
| Ruben carries a friend onto the hatch | his neighbour climbs onto Ruben in the 2-high part, Ruben walks onto the hatch | the lintel (1 high) scrapes the friend off; Ruben goes up alone |
| a friend follows Ruben down the hatch | his neighbour presses on behind Ruben onto the hatch | the hatch is back within 0.05 s; the neighbour lands on it, weight 1 |
| two friends on the hatch | Ruben up, one friend stamping on it, the next pushing in and walking under him (he lands on his head) | `alone`: the heaviest single body counts, 1; the stack and the toe beside do not add |
| a friend on a friend at the hatch | Ruben up, a friend climbs onto the one on the hatch and jumps for the shaft's top | no mounting at x 29 (1 high); the one standing on it counts alone |
| a jump over the fryer | Ruben's run-up and jump | falls into the oil at x 42.7 |
| a tower at the fryer's lip | a friend on Ruben's head at the lip jumps for the far side | falls into the oil (and the rope would stop him short anyway) |
| the tray without F0 | everyone on the tray but F0, who stays on the floor | one short of W: the tray does not move |
| hanging from the tray | everyone on the tray but F0, who jumps past the stack to hang from it (his weight would count) | the oil is one below the tray and two below the lip: he dies in it (at 5 players the tower of four is in his way and he never gets past) |

### Accepted

- Skipping a lamp (the start floor to b, a to c when they swing close, about 3.6 slot to slot):
  harmless, the lamps are still the way across. Likewise hopping from lamp to lamp with a friend
  hanging below: he swings with the lamp and is hauled up once someone is on a floor. A friend
  standing on Ruben's head on a lamp rides it.
- Hopping from the stairs onto lamp a (the top step is 1 below the lip): the same hop as from the
  lip.
- One crossing on the lamps with the others hanging under him or walking on the pit floor: the
  rope (4.5) cannot reach from a lamp or the far lip (14) down to someone standing on the pit
  floor (21), so they hang from him and are hauled up the far wall: the lamps are still crossed.
- Getting off the tray in another order: it waits until the last one is off (and not hopping over
  it), so the order does not matter; nobody needs it back.
- The rope's 20 % stretch: no ledge in this level is out of reach only by the stretch. The spring's
  throw is the only height gained, and it works with the neighbour anywhere in the corridor.
- No switch in this level, so no "switch hit from the wrong place".

### Recoveries (they must finish, `coopLevels.test.ts`)

| Mistake | The way back | Bot times 2 / 3 / 4 / 5 |
|---|---|---|
| Ruben misses lamp a (walks off the lip) | he lands on the top step; everyone walks back to the wall, Ruben climbs back | 25.9 / 36.3 / 41.0 / 41.7 s |
| a friend misses lamp a while Ruben is on it | he lands on the stairs, Ruben hops back onto the start floor, everyone walks back | 23.8 / 34.9 / 41.0 / 47.3 s |
| the whole team falls into the lamp pit (mid-lamps) | everyone walks back up the stairs to the wall (the first ones up haul the others), then the lamps again | 31.5 / 41.9 / 45.3 / 51.5 s |

## Deadly moments

One, late: the fryer (falling off the stack, a jump at the wrong moment, anyone off the tray
during the ride). Beats 1 and 2 cannot kill: the lamp pit has a floor and the plonge nothing to
fall into. The first critic's probes, re-run on this map (each lamp rider walks off left or right,
then no input): all standing at the freeze, 45 s idle, 0 deaths in 36 / 64 / 66 / 124 walk-offs at
2 / 3 / 4 / 5 players (were 0 / 2 / 0 / 1); freeze every 0.1 s (mid-hops too), 30 s idle, 0 deaths
in 188 / 382 / 572 / 942 (were 7 / 12 / 12 / 4). The cases that killed (a friend hanging between
two lamps under idle anchors, 19.5-31.0 s later; at 2 players a walk-off while the partner hops
onto the same lamp, 1.6-3.7 s later) are now tests in `coop06Routes.test.ts` (30 s idle, no death).

## Ruben's active moment

La plonge is his: the hatch gives way under him and nobody else (a mover with `alone`: one body of
weight 2), so he is the one thrown up, he picks up the key on the grille, and he hauls the first
friend up the shaft (the others are hauled by the ones up before them). No order of the team
skips him: a friend alone, two friends, a friend on a friend, a friend on Ruben's head, a friend
following him down all fail (shortcuts above). Then the tray: everybody stands on him (« Ruben en
bas ! », he cannot be carried); last off, he opens the door.

## Communication moment

The tray: it leaves the moment the last one is on, so the stack is built in order and the last
one announces it (« Tout le monde dessus, il part ! »): Ruben down first, then each friend on the
previous one, top last; at the far side, top first. On the lamps the rope keeps neighbours one
place apart, so nobody can hop on before the one behind is on (« Attends-moi ! », « Saute
maintenant ! » as the lamp swings in). At the plonge, « Ruben, sur la trappe ! » and who is
hauled next.

## Engine and drawing changes

- `mover.waits` (props.ts, levelFormat.ts, `PROPS.moverWaitReach` 4): a mover with a link or a
  need that is off but still carries something, or has a body just above it (feet at most 4 above
  its top, over its span: someone hopping off it), stays where it is; it goes back only once empty.
  Without it the tray went back as soon as the top friend stepped off (the rest rode back over the
  fryer), and without the "just above" part a lone Ruben hopping on the tray at the far notch had
  it slide out from under him. Movers without `waits` are unchanged; no new state (snapshots
  unchanged). Tests: `coopTray.test.ts`. On the hatch it keeps a friend pushing a toe onto it from
  jittering it back and forth.
- `mover.alone` (props.ts, levelFormat.ts): with a need, the mover's load is the own weight of the
  heaviest body standing right on it (a friend 1, Ruben 2), not the sum with what stands on him,
  hangs from him or stands beside him. Movers without it are unchanged; no new state. Tests:
  `coopTray.test.ts` (moves under Ruben; not under a friend on a friend nor two friends side by
  side; without `alone` the same tower sets it off), `coop06Routes.test.ts`.
- The deadly pit's « TUE » label is drawn on its dark bottom instead of above it: the tray's
  counter and the label overlapped during the ride (screenshot).
- Arc movers (the lamps), a still mover as a one-way floor (the grille) and a need mover carrying
  a stack of five needed no change.

## Idle probe and the wall bob

The solution frozen every 0.25 s at 2-5 players (518 points, the door phase left out), then left
idle for 45 s: no death. What still moved between 40 and 45 s: bodies riding a lamp or standing on
a lamp rider's head (driven by it), and the hauls up the shaft frozen half-way: the hauled friend
hangs in the shaft under the anchors on the upper floor, who slide towards the grille at 0.05
cells/s (the documented idle slide) and set him down on the hatch after about 70 s; at rest after
that (checked to 150 s). The plonge with an idle Ruben 0.4 to 6 cells past the shaft and his
neighbour walking onto the hatch (45 poses at 2, 3 and 5 players): every body at rest by 40 s.
Beat 1's walk-offs (above), the bodies off the lamps: at rest by 2 min in every case where nobody
is left on a lamp (the 15 cases still moving at 25-30 s were late falls and the slow slides
setting a hanger down; a friend hanging against the far wall under Ruben on the far lip at 5
players comes to rest at 40 s).

The first version's endless bounce at the plonge (a friend idling with a toe on the spring, bounced
1.1 high against the corridor's ceiling for ever, and a friend idling on the spring under the
shaft) is gone: the spring is under the hatch, which only Ruben opens, and whoever is thrown
lands on the grille.

## Open

- The death quip for the fryer is the spikes' one (« a testé les pics »): deadly pits have no quip
  of their own (the death cause is "hazard").
- The order of the beats (tray last), above.
