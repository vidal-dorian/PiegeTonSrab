# coop06 · Le RU

> « Y'a des frites ? »

Files: `packages/shared/src/coop/levels/coop06.ts` (the level),
`packages/shared/src/coop/levels/coop06.solution.ts` (bot solution, shortcuts, recoveries and
another route checked at 2 players).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop06`. Level tests:
`coopLevels.test.ts` (solution, shortcuts, recoveries), `coop06Routes.test.ts` (the other route,
the lamps' spacing, the pits), `coopTray.test.ts` (the tray's rules).

## Idea

« Tout le monde sur le plateau : on s'empile ! » Moving platforms carry you: first the heat lamps
over the self-service counter, which swing on their own and take whoever stands on them (a miss
only leaves you hanging); last the meal tray, which only leaves with **the whole team's weight**
on it, and it is one cell wide, so the team stacks up on Ruben (the gag: a tower of five gliding
over the fryer). In between, the dishwasher's spring sends the first one up to the upper floor,
and he hauls the others up after him.

### The order of the beats

The plan's fiche lists the tray first, then the lamps, then the spring. The tray crosses a deadly
pit, and the plan's own rules say the first beats never kill and deadly moments come late. So the
level plays the beats as lamps, spring, tray: the safe beats first (catch pit, spring), the only
deadly one last. The déclic is still the level's climax, and the lamps present its first half
without danger (a platform that moves carries you).

## Map

62 x 40. Rows are y (top 0), x left to right. The lamp pit goes down to the bottom (rows 15-39,
bottomless, the kill line 27 under its lips).

```
          1111111111222222222233333333334444444444555555555566
01234567890123456789012345678901234567890123456789012345678901
##############################################################   0-4
##############################..............................##   5
##############################..............................##   6
##############################..............................##   7
##############################K.......................D.....##   8
#.......................######........................D.....##   9
#.......................######.##########...........##########  10
#.......................######.##########p..........##########  11
#...........................#..##########~~~~~~~~~~~##########  12
#.S............................###############################  13
########g..aa.bb.cc.g#########T###############################  14
#########...........##########################################  15-39
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| — | start floor | top 14, x 1-8 (8 cells) | |
| `g` | grip (non-slip lip) | x 8 and x 20, row 14: the lamp pit's two lips | |
| — | lamp pit (catch) | x 9-19 (11 wide), bottomless; kill line at 41 (27 under the lips) | |
| `a` `b` `c` | movers with `arc` (heat lamps), 2 wide | row 14 at rest (centres 11.5, 14.5, 17.5); pivots (11, 8), (14, 8), (17, 8) in the ceiling | degrees 12.6, period 2.8 s, phases 0, 0.1, 0.2 |
| — | lamp room | rows 9-13 (5 high), x 1-23 | |
| — | far floor | top 14, x 20-23 open, then the plonge | |
| — | la plonge (corridor) | rows 12-13 (2 high), x 24-30; row 13 only (1 high) under the lintel at x 28 | |
| `T` | spring (race spring, throws up) | x 30, row 14: flush with the corridor's floor, the corridor's dead end at x 31 | |
| — | hole | x 30, rows 10-11 (1 wide), up to the upper room | |
| `K` | key | x 30, row 8: over the hole, caught by the first one thrown | |
| — | upper floor | top 10, x 31-40 (10 cells), room rows 5-9 (ceiling at 5) | |
| `p` | mover (the meal tray), 1 wide | x 41, row 11: in a notch one below the upper floor | need `W`, dx 10, `waits` |
| `~` | fryer (deadly pit) | x 41-51, row 12: two below the rims, one below the tray | |
| — | far rim | top 10, x 52-59 | |
| `D` | door | x 54, rows 8-9 | |

Signs: « Les lampes chauffantes », « La plonge », « Tout le monde dessus, il part ! »,
« Ruben en bas ! », « La friteuse ».

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order; the chain is F0-F1-...-R. Spawn order puts
Ruben on the right, so he leads all the way: across the lamps, up the spring, onto the tray.

### 1. Les lampes chauffantes (x 1-23, no death)

The team lines up at the lip, Ruben first. The three lamps swing as a wave: neighbouring lamps
stay 2.25 to 3.75 apart (centres; never over 3.8), each lamp is 0.30 to 2.70 from its lip (edge
to edge). Two bodies fit on a lamp. The bots hop in rounds (`lampRounds`): every body moves one
place on (start floor, a, b, c, far floor) when the place ahead has room (two on a lamp, counting
the one leaving it in the same round) and its rope neighbours stay at most one place away before,
during and after the round. A bot hops (a low jump, steering to its slot on the moving lamp) when
the lamp, 0.35 s ahead, is within 2.6 cells of it; one left alone on a lamp walks up to its front
slot. 8 hops at 2 players, 20 at 5.

### 2. La plonge (x 24-31, no death)

Into the corridor in a line, Ruben at the spring. Ruben walks onto the spring: thrown up the
hole, he catches the key, his neighbour right behind him holds the rope (Ruben's feet peak at
9.04, 0.96 over the upper floor), and he steers onto the upper floor. Then he walks on towards the
tray: his rope drags his neighbour (standing still, `hauled`) under the hole onto the spring and up
the hole over the lip; each one up walks on and hauls the next. Everybody lines up before the tray,
Ruben in front.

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
| 2 | 20.2 s | 8.9 s | 4.3 s | 6.8 s |
| 3 | 29.9 s | 16.0 s | 5.7 s | 8.5 s |
| 4 | 34.4 s | 17.3 s | 7.0 s | 10.3 s |
| 5 | 43.1 s | 22.8 s | 8.1 s | 12.2 s |

The lamps depend on when the team arrives: started 0 to 2.8 s late (28 offsets per size), the
bots finish in 19.1-22.8 / 27.8-34.0 / 33.4-39.8 / 39.0-45.6 s, 0 failures in 112 runs. Players
who know the level should take 45-60 s at 2-3 players (the lamps' timing, the stack and the
dismount are slower by hand); at 5 the lamps alone take a while, which is the plan's « gag à 5 ».

## Heights, widths and margins

| Spot | Height / width | Reached by | Margin / why not otherwise |
|---|---|---|---|
| Lamp pit | 11 wide | the lamps | a jump crosses 5.8 at most; a rope swing from the lip reaches about 4.2 (the shortcut bot pumps against the wall under the lip) |
| Neighbouring lamps | 2.25-3.75 apart (centres) | hops | two friends on neighbouring lamps are at most 3.75 + 1.2 = 4.95 apart (a slight stretch at the worst moment) |
| Upper floor | 4 over the corridor's floor | the spring | towers: none fits in a 2-high corridor; a friend on Ruben's head behind the lintel walks into it (1 high); Ruben by the spring stands under the lintel, nobody can climb onto him; the hole is 1 wide over the spring, so nothing stands under it |
| Ruben's throw | feet peak 9.04 (lip at 10) | spring (7 up) held by the neighbour right behind | margin 0.96; with the neighbour 1 to 4.6 cells back Ruben still gets up (0.4 to 2.5 s, bouncing; peak 9.42-9.88) |
| Hauled ones | over the lip at 9.98-10.00 | the wrapped mantle over the hole's lip (31, 10) | hauled: the rope at the stop (5.40) while they are dragged |
| Tower of five on the tray | top's feet at 7.4, head 6.5; ceiling at 5 | stacking from the floor (the tray 1 below it) | headroom 1.5; the fifth one jumps 2.6 up onto a head (apex 3.0, margin 0.4) |
| Fryer | 11 wide, oil 2 under the rims, 1 under the tray | the tray | a running jump falls in at x 42.7; a friend jumping from Ruben's head at the lip falls in at 43-45; anyone hanging from the stack hangs at least 1.9 below the tray top (from the top of a tower of four), the oil is 1 below it |

Rope reach (4.5): neighbours on lamps (above); Ruben thrown, his neighbour at the spring's left
(29.5), path round the lintel's corner and the hole's lip 4.5; the haul uses the stop (5.40).
Longest link in the bot runs: 5.40 at 2 players, 5.45-5.46 at 3-5 (the haul up the hole, the
same as the earlier levels' hauls).

Haul run-out: start floor 8 cells behind the lamp pit's lip (7.9 needed at 5 players; the
recovery "Ruben misses lamp a" hauls Ruben back with four friends pushing back to the wall); far
floor 4 open cells plus the corridor (7, flat, its ceiling above the rope's path); upper floor 10
cells behind the hole's lip.

## Variants by team size

No cell variants: the tray is one cell wide at every size, so the stack grows with the team
(2, 3, 4, 5 high); the ceiling over the fryer leaves room for five. W on the tray's counter is 3,
4, 5, 6 at 2 to 5 players. The lamps hold two each at every size; at 4-5 players the chain is
spread over the start floor, the three lamps and the far floor at once.

## Shortcuts

Each shortcut in `coop06.solution.ts` plays the solution up to the beat it tries to skip, then an
`ATTEMPT` phase, then what would finish the level. All fail at 2, 3, 4 and 5 players in their
`ATTEMPT` phase (`coopLevels.test.ts`).

| Shortcut | What the bots try | Why it fails |
|---|---|---|
| a rope swing over the lamp pit | the team holds the rope at the lip, Ruben walks off and pumps the swing | the pit is 11 wide; he hangs against the wall under the lip (rest, no bob) |
| a tower by the spring | Ruben at his place by the spring, his neighbour climbs onto him and goes for the hole | Ruben stands under the lintel (1 high): nobody can jump onto him |
| a tower behind the lintel | the team backs off, a friend climbs onto Ruben in the 2-high part and walks/jumps for the hole | the lintel stops him; from a head in a 2-high corridor nobody can jump |
| a jump over the fryer | Ruben's run-up and jump | falls into the oil at x 42.7 |
| a tower at the fryer's lip | a friend on Ruben's head at the lip jumps for the far side | falls into the oil (and the rope would stop him short anyway) |
| the tray without F0 | everyone on the tray but F0, who stays on the floor | one short of W: the tray does not move |
| hanging from the tray | everyone on the tray but F0, who jumps past the stack to hang from it (his weight would count) | the oil is one below the tray and two below the lip: he dies in it (at 5 players the tower of four is in his way and he never gets past) |

### Accepted

- Skipping a lamp (the start floor to b, a to c when they swing close, about 3.6 slot to slot):
  harmless, the lamps are still the way across. Likewise hopping from lamp to lamp with a friend
  hanging below: he swings with the lamp and is hauled up once someone is on a floor.
- Bouncing up the spring by yourself instead of being hauled: the spring throws anyone, and the one
  above is just a rope; it changes nothing.
- The order up the spring: a friend first (Ruben holds his rope, then is hauled up at 1.2 cells/s).
  Checked at 2 players (`twoPlayerRoutes`, 22.6 s): F0 jumps over Ruben on the start floor, leads,
  goes up first, hauls Ruben, then jumps back over him before the tray (Ruben must be first on it).
  At 3+ players the far floor is too small to reorder there; the bots did not do it elsewhere.
- Getting off the tray in another order: it waits until the last one is off (and not hopping over
  it), so the order does not matter; nobody needs it back.
- The spring throwing "past the ledge": the throw (7 up from the corridor's floor) ends under the
  upper room's ceiling, and nothing up there can be skipped; the fryer is 11 cells away.
- The rope's 20 % stretch: no ledge in this level is out of reach only by the stretch. The spring's
  throw is the only height gained, and it works with the anchor anywhere in the corridor.
- No switch in this level, so no "switch hit from the wrong place".

### Recoveries (they must finish, `coopLevels.test.ts`)

| Mistake | The way back | Bot times 2 / 3 / 4 / 5 |
|---|---|---|
| Ruben misses lamp a (walks off the lip) | his neighbour holds him on the non-slip lip; the ones on the floor push back and haul him up | 28.4 / 34.1 / 42.8 / 48.7 s |
| a friend misses lamp a while Ruben is on it | Ruben holds him from the lamp (an anchor on a lamp holds for good), hops back onto the start floor and the ones there haul him up | 28.4 / 36.9 / 42.8 / 48.7 s |

## Deadly moments

One, late: the fryer (falling off the stack, a jump at the wrong moment, anyone off the tray
during the ride). Beats 1 and 2 cannot kill: the lamp pit is a catch pit with non-slip lips, and an
anchor standing on a lamp holds a friend who missed (56 dropped misses at 2 players, every phase
of the swing, walking off or jumping short, 30 s idle afterwards: 0 deaths; a friend holding Ruben
too). Idle probe (below): 0 deaths in 504 freeze points.

## Ruben's active moment

He leads: first on the lamps, first up the spring (he catches the key on the way and hauls the
whole team up the hole), and first onto the tray, where everybody stands on him (« Ruben en bas ! »,
he cannot be carried). He is never parked on a plate. Last off the tray, he opens the door.

## Communication moment

The tray: it leaves the moment the last one is on, so the stack is built in order and the last
one announces it (« Tout le monde dessus, il part ! »): Ruben down first, then each friend on the
previous one, top last; at the far side, top first. On the lamps the rope keeps neighbours one
place apart, so nobody can hop on before the one behind is on (« Attends-moi ! », « Saute
maintenant ! » as the lamp swings in).

## Engine and drawing changes

- `mover.waits` (props.ts, levelFormat.ts, `PROPS.moverWaitReach` 4): a mover with a link or a
  need that is off but still carries something, or has a body just above it (feet at most 4 above
  its top, over its span: someone hopping off it), stays where it is; it goes back only once empty.
  Without it the tray went back as soon as the top friend stepped off (the rest rode back over the
  fryer), and without the "just above" part a lone Ruben hopping on the tray at the far notch had
  it slide out from under him (the first idle probe found it: he fell into the oil). Movers without
  `waits` are unchanged; no new state (snapshots unchanged). Tests: `coopTray.test.ts`.
- The deadly pit's « TUE » label is drawn on its dark bottom instead of above it: the tray's
  counter and the label overlapped during the ride (screenshot). Only the showcase had a deadly
  pit before.
- Arc movers (the lamps) and a need mover carrying a stack of five needed no change.

## Idle probe and the wall bob

The solution was frozen every 0.25 s at 2-5 players (504 points, the door phase left out), then
left idle for 45 s: no death; nothing moved between 40 and 45 s but bodies riding or hanging from a
lamp (driven by it), bodies bouncing on the spring (a race spring bounces whoever stands on it),
and the idle anchors' documented slow slide (0.05 cells/s) towards the hole while a hauled friend
hangs in it, and once a chain of four (frozen mid-hop at 5 players) hanging over the start lip
from one anchor, Ruben's feet at 34.3 (kill line 41: the depth of 6 per hanger is used), still
swaying 0.05 at 45 s and at rest by 2 min. No wall bob: a friend hanging over a lamp pit's lip
under an idle anchor rests (36 placed poses, the non-slip lips stop the anchor). A first version had the lintel right next
to the spring (x 29): the next one, under it, was pressed against its underside by the rope and
bobbed 0.1 for ever while Ruben stood at the lip; with the lintel one cell back (x 28) that pose is
gone.

## Open

- The death quip for the fryer is the spikes' one (« a testé les pics »): deadly pits have no quip
  of their own (the death cause is "hazard").
- A body bouncing on the spring forever (if the one above stops hauling) is the spring's normal
  behaviour, but it reads as a loop; players steer off it.
