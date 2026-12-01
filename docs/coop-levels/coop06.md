# coop06 · Le RU

> « Y'a des frites ? »

Files: `packages/shared/src/coop/levels/coop06.ts` (the level),
`packages/shared/src/coop/levels/coop06.solution.ts` (bot solution, shortcuts, recoveries).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop06`. Level tests:
`coopLevels.test.ts` (solution, shortcuts, recoveries), `coop06Routes.test.ts` (the lamps' spacing,
the pit's floor and stairs, the critic's walk-offs from the lamps, the well and the shaft, the lift
that only Ruben by himself rides, a tower of four leaning into the shaft, a friend over the well, the
skeptic's "follow" poses, the lintel lock's jumps, Ruben waiting on the grille with the team spread
out, Ruben stepping off the rising lift, a neighbour holding back, random play's stretch, the fryer),
`coopTray.test.ts` (the tray's rules, a mover with `alone`, Ruben over its edge, a need mover at the
rope's stop).

## Idea

« Tout le monde sur le plateau : on s'empile ! » Moving platforms carry you: first the heat lamps
over the self-service counter, which swing on their own and take whoever stands on them (a miss
leaves you hanging under the one on the lamp, or near a lip on a step of the counter's pit, from
which stairs lead back); last the meal tray, which only leaves with **the whole team's weight** on
it, and it is one cell wide, so the team stacks up on Ruben (the gag: a tower of five gliding over
the fryer). In between, la plonge: the dumbwaiter (« monte-plats ») at the bottom of its well goes
up only with Ruben on it by himself; he rides it to the upper floor and hauls the friends up the
shaft after him.

### The order of the beats

The plan's fiche lists the tray first, then the lamps, then the spring. The tray crosses a deadly
pit, and the plan's own rules say the first beats never kill and deadly moments come late. So the
level plays the beats as lamps, plonge, tray: the two safe beats first (the lamp pit has a floor,
the plonge's well is 3 deep and kills nobody), the only deadly one last. The déclic is still the
level's climax, and the lamps present its first half without danger (a platform that moves carries
you). The cost: « Tout le monde dessus, il part ! » comes after 16-36 s of bot play (more for
people). Putting the tray first means a non-deadly first tray (over a floored pit) before the
fryer, a fourth beat; left to the orchestrator.

### The spring is gone (la plonge is a lift)

The fiche's third beat is « le ressort de la plonge envoie un pote vers un rebord de 4, à portée de
corde, et il hisse les autres ». Two versions with the race spring were refuted, and the reason is
the spring itself: it throws whoever stands on it every time he lands, so anything that can stand
over its column turns it into a bounce that never ends (the first version: a friend idling on it
under a low ceiling; the second: a friend on the hatch over the spring's bed, or on the bed's lip,
pinning Ruben 0.1 under his feet, 4/23/6/4 of 120 follow timings at 2/3/4/5 players, and Ruben
bouncing 4 cells under a friend on the grille). In a 1-wide shaft that friends must be hauled up,
somebody can always stand over the column. So the plonge has no spring: the dumbwaiter's lift does
the lifting, and it only moves with Ruben by himself on it, so nothing can bounce and nobody else
goes up first. The spring (`T`) is then in no campaign level yet (the plan wants each family in two
levels): left to the orchestrator, for a level where its column can be kept clear.

## Map

62 x 23. Rows are y (top 0), x left to right. The lamp pit has a floor (top 21) and stairs; the
plonge ends on a well 3 deep (the lift at its bottom) under a shaft 9 high.

```
          1111111111222222222233333333334444444444555555555566
01234567890123456789012345678901234567890123456789012345678901
##############################################################   0-2
##############################.............JJJJJJJJYY.......##   3
##############################.............HHHHHHHH.........##   4
##############################.............jjjjjjjj.........##   5
##############################........................D.....##   6
##############################K.......................D.....##   7
##############################l##########...........##########   8
#.......................######.##########p..........##########   9
#.......................######.##########~~~~~~~~~~~##########  10
#.......................z......###############################  11
#..............................###############################  12
#.S............................###############################  13
########g..aa.bb.cc.g#########.###############################  14
###########.........##########.###############################  15
###########.........##########.###############################  16
#############.......##########h###############################  17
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
| — | la plonge (corridor) | rows 11-13 (3 high), x 24-29, up to the well (no lintel: see "The lintel lock"; 3 high, not 2: see "Wave C's skeptic") | |
| — | the well | x 30, rows 14-16 (1 wide, 3 deep under the corridor's floor), walls on both sides | |
| `h` | mover (the dumbwaiter's lift), 1 wide | x 30, row 17: the well's floor (top 17) | need 2, `alone`, dy -9 (up to top 8, flush with the upper floor), speed 5 |
| — | shaft | x 30, rows 9-13 (1 wide), from the corridor's end up to the upper room; its left wall ends at the corridor's ceiling, corner (30, 11) | |
| `l` | mover (the grille), still | x 30, row 8: a one-way floor over the shaft, flush with the upper floor | `link` that nothing sets |
| `K` | key | x 30, row 7: over the grille, picked up by whoever gets there first (Ruben, on the lift) | |
| — | upper floor | top 8, x 30 (grille) and x 31-40 (10 cells), 6 above the corridor; room rows 3-7 (ceiling at 3) | |
| `p` | mover (the meal tray), 1 wide | x 41, row 9: in a notch one below the upper floor | need `W`, dx 10, `waits` |
| `~` | fryer (deadly pit) | x 41-51, row 10: two below the rims, one below the tray | |
| — | far rim | top 8, x 52-59 | |
| `D` | door | x 54, rows 6-7 | |
| `J` `H` `j` `Y` | la hotte (cells by team size) | x 43-50 (and x 51-52 at 4-5 players), rows 3-5 | 2-3 players: rows 3-4 solid, spikes pointing down (`x`) in row 5; 4-5 players: spikes pointing down (`y`) in row 3, x 43-52; traps, 2026-12-01 |
| `z` | spikes pointing down (the plonge's lintel) | x 24, row 11: under the corridor's ceiling at its mouth | traps, 2026-12-01 |

Signs: « Les lampes chauffantes », « La plonge » (in the corridor), « Monte-plats : un seul à la
fois » (in the upper room over the shaft; it was « Monte-plats : Ruben seul », which gave the
answer away: now the sign says the `alone` rule, which the lift's counter cannot show, and the
counter's 0/2, 1/2 says who is heavy enough), « Tout le monde dessus, il part ! », « Ruben en bas ! »,
« La friteuse » (just over the oil), and since the traps « La hotte : pas de saut ! » (under the
hood); « Tout le monde dessus, il part ! » and « Ruben en bas ! » moved from over the fryer to over the
upper floor (x 36-38.5), out of the hood's way. None sits on solid wall any more.

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order; the chain is F0-F1-...-R. Spawn order puts
Ruben on the right, so he leads all the way: across the lamps, down the well, onto the tray.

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

### 2. La plonge (x 24-30, no death)

Into the corridor in a line, Ruben in front, his neighbour behind him at the well's edge. Ruben
walks off the corridor's end into the well, onto the lift (3 down). Alone on it, nobody on his head
and nobody over the well, he weighs 2: the lift carries him up the well and the shaft to the upper
floor, where he picks up the key and walks off; the lift goes back down. His neighbour lets the
rope take him (the bot stands still once the lift leaves): in the lift's last 1.5 cells the rope
drags him off the corridor's edge into the shaft, and the lift goes no faster than that drag (it
never takes Ruben's link more than 0.05 past the rope's stop, see "Engine changes"), so the ride
takes 1.8 s, then up to 0.7 s at the stop (the longest link of the level, 5.43). He hangs in the
shaft under Ruben (the corridor is 3 high: one pulled up to the shaft's mouth hangs under the corner
of its ceiling, then swings in under Ruben; see "Wave C's skeptic"). Ruben walks on towards the tray
and hauls him up through the grille (`hauled`:
he stands still, 2.1-2.2 s per friend); each one up walks on and hauls the next. Everybody lines up
before the tray, Ruben in front. A neighbour who holds back (walks away from the well) only slows
the ride: the rope drags him all the same, and the lift waits for him at the stop.

### 3. Le plateau (x 30-59)

Ruben steps down into the notch onto the tray (2/W on its counter). His neighbour walks onto his
head (Ruben's head is level with the floor), the next one jumps onto that one's head, and so on;
at 5 players the last friend jumps from the floor onto a tower of four (its head 2.6 above the
floor, the jump's apex 3.0). The last one on brings the weight to W: the tray leaves (2.5
cells/s, 4.0 s). At the far notch it waits while the top gets off first and walks on past the
door; Ruben, with the key, gets off last, stops at the door and opens it; everyone goes in.

Shoves (2026-11-30): the friend on Ruben's head stands 0.1 above the upper floor (Ruben is 0.9
tall in a notch 1 deep), so a friend walking up to the tower from the floor touches him. Bodies
shove only bodies standing level with them (feet at most 0.05 apart, `SHOVE_LEVEL`), so leaning
into the tower from the floor is a harmless bump at every team size, wherever Ruben stands on the
tray (`coopShove.test.ts`, « coop06: a friend pressing into the tray tower… », Ruben at cx 41.5,
41.6, 41.8, 3-5 players). Before that rule, 0.25 s of pressing shoved the rider off Ruben's head
into the fryer.

### Bot times (checker)

| Players | Total | Beat 1 | Beat 2 | Beat 3 |
|---|---|---|---|---|
| 2 | 22.6 s | 8.9 s | 6.8 s | 6.8 s |
| 3 | 33.0 s | 16.0 s | 8.8 s | 8.6 s |
| 4 | 38.0 s | 17.3 s | 10.6 s | 10.3 s |
| 5 | 47.4 s | 22.8 s | 12.5 s | 12.3 s |

(With the traps of 2026-12-01; before them 22.6 / 33.0 / 38.1 / 47.4 s.)

The lamps depend on when the team arrives: started 0 to 2.7 s late (28 offsets per size), the
bots finish in 22.6-25.8 / 31.5-38.6 / 38.1-45.1 / 44.6-51.7 s (the wait included), 0 failures in
112 runs. Players who know the level should take 45-60 s at 2-3 players (the lamps' timing, the
stack and the dismount are slower by hand); at 5 the lamps alone take a while, which is the plan's
« gag à 5 ».

## Heights, widths and margins

| Spot | Height / width | Reached by | Margin / why not otherwise |
|---|---|---|---|
| Lamp pit | 11 wide | the lamps | a jump crosses 5.8 at most; a rope swing from the lip reaches about 4.2 |
| Lamp pit's far wall | 7 from the pit floor (21) to the far lip (14) | nothing | a tower of four tops out at feet 18.3, apex 15.3; a tower of five (its top mounted from the lowest step, carried by Ruben to the wall) at feet 17.4, apex 14.4: 0.4 short |
| Neighbouring lamps | 2.25-3.75 apart (centres) | hops | two friends on neighbouring lamps are at most 3.75 + 1.2 = 4.95 apart (a slight stretch at the worst moment) |
| The lift | weight 2 of one body by himself | Ruben | a friend (1), two friends (one on the other's head, or one inside the other), Ruben with a friend on his head, inside him, jumping off his head or standing on the well's lip over him: it does not move (`alone`). A friend's toe on it beside Ruben (as it passes the corridor's floor) does not stop it; Ruben's own toe on it, the rest of him over the corridor's floor, does not carry him (more than 0.25 of him past its side: it goes back down). It never drags Ruben's link more than 0.05 past the stop (5.45): it waits there while the rope drags his neighbour, and backs off if something else stretches it further |
| Upper floor | 6 over the corridor's floor, 9 over the lift at rest | the lift | a friend jumping from the lift reaches feet 14.3; the tallest tower in the well (the whole team, Ruben at the base, who cannot jump with someone on his head) tops out at feet 13.4 and its top's jump at 10.4 (2.4 short); the bots' tower attempt reaches 13.4 / 13.4 / 12.5 / 11.6 at 2 / 3 / 4 / 5 |
| La plonge's corridor | 3 high (ceiling at 11) up to the shaft | | 2 high, a friend pulled up to the shaft's mouth rested in the air against its ceiling (Wave C's skeptic); 4 high, a tower of five leaning into the shaft (its top over the ceiling) gets its top's jump to feet 7.4, onto the upper floor. At 3 high only a body whose head is at or under the ceiling can be climbed on (the climber comes from the corridor, the tower fills the 1-wide shaft above it): four at most, the top's feet at 11.3, its jump at 8.34 at best (0.34 short; test, teleported at every lean) |
| Out of the well | 3 from the lift to the corridor's floor | a jump from someone's head, the rope | a friend alone in the well jumps to feet 14.3, not over the lip; from Ruben's head he reaches 13.4 and gets out; the friends left in the corridor (or Ruben) haul him out by walking away |
| Rope down the well | Ruben on the lift at rest, his neighbour at the well's edge (29.5) | | 3.3 along the path (round the corridor's edge). With the neighbour idling further back (24.5-27.5), Ruben hangs in the well while the neighbour's idle slide brings him closer, and is up 2.4-8.8 s after walking in |
| Hauled ones | through the grille, 6 up | the rope (stop 5.40) while they are dragged | 2.1-2.2 s each |
| Tower of five on the tray | top's feet at 5.4, head 4.5; ceiling at 3 | stacking from the floor (the tray 1 below it) | headroom 1.5; the fifth one jumps 2.6 up onto a head (apex 3.0, margin 0.4) |
| Fryer | 11 wide, oil 2 under the rims, 1 under the tray | the tray | a running jump falls in at x 42.7; a friend jumping from Ruben's head at the lip falls in at 43-45; anyone hanging from the stack hangs at least 1.9 below the tray top (from the top of a tower of four), the oil is 1 below it |

Rope reach (4.5): neighbours on lamps (above); Ruben on the lift, his neighbour at the well's edge:
round the corner of the shaft's wall (30, 11) until the last 1.5 cells, then the neighbour is
dragged into the shaft. Longest link in the bot runs: 5.43 (that drag, at every size, 0.68-0.75 s
past 5.40), 5.40 during the hauls. (The old lift, which ignored the rope, reached 5.91.)

Haul run-out: start floor 8 cells behind the lamp pit's lip; far floor 4 open cells plus the
corridor (5, flat, its ceiling above the rope's path); upper floor 10 cells behind the grille.

## Variants by team size

No cell variants: the tray is one cell wide at every size, so the stack grows with the team
(2, 3, 4, 5 high); the ceiling over the fryer leaves room for five. W on the tray's counter is 3,
4, 5, 6 at 2 to 5 players. The lamps hold two each at every size; at 4-5 players the chain is
spread over the start floor, the three lamps and the far floor at once. The lift is the same at
every size: one Ruben, 1 to 4 friends hauled.

## Shortcuts

Each shortcut in `coop06.solution.ts` plays the solution up to the beat it tries to skip, then an
`ATTEMPT` phase, then what would finish the level. All fail at 2, 3, 4 and 5 players in their
`ATTEMPT` phase (`coopLevels.test.ts`).

| Shortcut | What the bots try | Why it fails |
|---|---|---|
| a rope swing over the lamp pit | the team holds the rope at the lip, Ruben walks off and pumps | he lands on the stairs; the pit is 11 wide |
| a tower in the lamp pit | the whole team down the stairs, the highest tower on the pit floor (at 5 the top mounted from the lowest step), Ruben carries it to the far wall, the top jumps | the far lip is 7 above the pit floor: apex 14.4 at best (0.4 short) |
| a friend first down the well | Ruben's neighbour jumps over him in the 2-high part, drops into the well and stamps (jumps again and again) on the lift | weight 1: it does not move; his jumps reach feet 14.3 |
| Ruben carries a friend down the well | his neighbour climbs onto Ruben in the 2-high part, Ruben walks to the well | the friend comes off Ruben's head as he drops into the well and stands on the well's lip over him: the lift stays down (`alone`); from Ruben's head in the well he could only jump back out |
| a friend follows Ruben down the well | his neighbour presses on right behind Ruben (the skeptic's "follow"), lands on his head in the well and keeps jumping off it | the lift waits while someone is on Ruben's head or in the air over him; his jumps from Ruben's head reach 13.4 (out to the corridor, not up) |
| two friends in the well | Ruben up and waiting on the grille, one friend stamping on the lift, the next pushing in after him | nobody there is Ruben by himself: the lift stays down |
| a tower in the well | the friends get ahead of Ruben (over him in the 2-high part), go down the well one after the other, each jumping as the next drops in under him, Ruben last at the base; the top jumps for the shaft's top again and again | the well is 3 deep: the top's best jump reaches feet 13.4 / 13.4 / 12.5 / 11.6 at 2 / 3 / 4 / 5 (the floor is 8); Ruben under the tower cannot ride |
| a jump over the fryer | Ruben's run-up and jump | falls into the oil at x 42.7 |
| a tower at the fryer's lip | a friend on Ruben's head at the lip jumps for the far side | falls into the oil (and the rope would stop him short anyway) |
| the tray without F0 | everyone on the tray but F0, who stays on the floor | one short of W: the tray does not move |
| hanging from the tray | everyone on the tray but F0, who jumps past the stack to hang from it (his weight would count) | the oil is one below the tray and two below the lip: he dies in it (at 5 players the tower of four is in his way and he never gets past) |
| a jump off the moving tray (2026-12-01) | once the tray is under the hood, the top of the stack leaps for the far rim | he dies in the spikes under the hood (x 44.5-45.1, 2-5 players) |
| a jump into the plonge (2026-12-01) | Ruben, first across the lamps, stops at the corridor's mouth and jumps into it | he dies in the lintel's spikes (x 24.2-25.1, 2-5 players) |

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
- A friend falling into the well (behind Ruben, or after him): he stands on the lift, which then
  stays down for Ruben too; he gets out from Ruben's head (a jump reaches 13.4) or is hauled out by
  the ones in the corridor. Ruben with a friend dangling below him in the well rides up all the
  same and hauls him from the top. Nothing there can kill.
- Getting off the tray in another order: it waits until the last one is off (and not hopping over
  it), so the order does not matter; nobody needs it back.
- The rope's 20 % stretch: no ledge in this level is out of reach only by the stretch. The lift is
  the only height gained; it waits for the neighbour at the rope's stop (it never hauls him by
  stretching the rope further), so where he stands only changes how long the ride takes.
- No switch in this level, so no "switch hit from the wrong place".

### Recoveries (they must finish, `coopLevels.test.ts`)

| Mistake | The way back | Bot times 2 / 3 / 4 / 5 |
|---|---|---|
| Ruben misses lamp a (walks off the lip) | he lands on the top step; everyone walks back to the wall, Ruben climbs back | 28.0 / 38.6 / 43.7 / 44.6 s |
| a friend misses lamp a while Ruben is on it | he lands on the stairs, Ruben hops back onto the start floor, everyone walks back | 25.9 / 37.2 / 43.7 / 50.2 s |
| the whole team falls into the lamp pit (mid-lamps) | everyone walks back up the stairs to the wall (the first ones up haul the others), then the lamps again | 33.6 / 44.2 / 47.9 / 54.5 s |

## Deadly moments

Three since the traps of 2026-12-01 (see "Traps (2026-12-01)"): the fryer (falling off the stack,
anyone off the tray during the ride), the hood over it (a jump off the moving stack, or off the top
at the far notch at 4-5 players) and the plonge's lintel (a jump at the corridor's mouth). Before
them there was one, late: the fryer. Beat 1 cannot kill; beat 2 kills only a jump under the
lintel: the lamp pit has a floor and the well is 3 deep with a floor. The first critic's probes, re-run on this map (each lamp rider walks off left or right,
then no input): all standing at the freeze, 45 s idle, 0 deaths in 36 / 64 / 66 / 124 walk-offs at
2 / 3 / 4 / 5 players (were 0 / 2 / 0 / 1); freeze every 0.1 s (mid-hops too), 30 s idle, 0 deaths
in 188 / 382 / 572 / 942 (were 7 / 12 / 12 / 4). The cases that killed (a friend hanging between
two lamps under idle anchors, 19.5-31.0 s later; at 2 players a walk-off while the partner hops
onto the same lamp, 1.6-3.7 s later) are now tests in `coop06Routes.test.ts` (30 s idle, no death).
Random play in la plonge (200 seeds per size, 14 s of random inputs from the queue, then 60 s
idle): no death in the plonge; the only deaths are random bodies flying into the fryer later.

Misses from the lamps (the solution frozen every 0.25 s, each lamp rider walks off left or right,
then 4 s of no input): of those who leave the lamps, 19 / 61 / 100 / 171 hang on the rope 3.1 to
4.9 below the lips (the fiche's « pendre puis être remonté ») and 19 / 37 / 43 / 78 land on a step
or the pit floor (the ones near a lip, where the stairs are); 34 / 52 / 81 / 127 land back on a lamp
or a lip. The floor costs the misses near the lips their hang, not their stakes elsewhere.

## Ruben's active moment

La plonge is his: the lift goes up with him by himself and nobody else (a mover with `alone`), so
he is the one who goes up first, he picks up the key, and he hauls the first friend up the shaft
(the others are hauled by the ones up before them). No order of the team skips him: a friend alone,
two friends, a friend on a friend, a friend on Ruben's head (carried or dropped onto him), a friend
following him down, a tower of the whole team in the well all fail (shortcuts above). Random play
from the queue (200 seeds per size, 14 s): no friend got up before Ruben at any size (the old
spring: 3 / 6 / 6 / 6 thrown up first, 21-36 riding up with him). Then the tray: everybody stands
on him (« Ruben en bas ! », he cannot be carried); last off, he opens the door.

## Communication moment

The tray: it leaves the moment the last one is on, so the stack is built in order and the last
one announces it (« Tout le monde dessus, il part ! »): Ruben down first, then each friend on the
previous one, top last; at the far side, top first. On the lamps the rope keeps neighbours one
place apart, so nobody can hop on before the one behind is on (« Attends-moi ! », « Saute
maintenant ! » as the lamp swings in). At the plonge, « Ruben, dans le monte-plats ! », « Recule,
il ne monte pas ! » (a friend on the lip over the well holds it at the bottom), « Lâche, il
t'attend ! » (the lift waits at the rope's stop for a neighbour who holds back) and who is hauled
next.

## Engine and drawing changes

- `mover.waits` (props.ts, levelFormat.ts, `PROPS.moverWaitReach` 4): a mover with a link or a
  need that is off but still carries something, or has a body just above it (feet at most 4 above
  its top, over its span: someone hopping off it), stays where it is; it goes back only once empty.
  Without it the tray went back as soon as the top friend stepped off (the rest rode back over the
  fryer), and without the "just above" part a lone Ruben hopping on the tray at the far notch had
  it slide out from under him. Movers without `waits` are unchanged; no new state (snapshots
  unchanged). Tests: `coopTray.test.ts`. Only the tray uses it (the old hatch's `waits` froze it
  half open under a friend: the skeptic's endless bounce).
- `mover.alone` (props.ts, levelFormat.ts, `PROPS.aloneOverlap` 0.05, `PROPS.aloneClear` 0.5): with
  a need, the mover's load is the own weight of the heaviest body standing right on it (a friend 1,
  Ruben 2), and nothing when that body is not there by itself: another body standing on the mover
  inside it (Ruben landed on a friend), a body standing on its head, or a body over the mover's
  span 0.5 to 4 above its top (standing on a lip over it, or in the air: jumping off its head,
  about to land on it). A toe beside it, at its level, does not count. Movers without it are
  unchanged; no new state. Tests: `coopTray.test.ts` (moves under Ruben, and with a friend's toe
  beside him; not under a friend on a friend, two friends side by side, Ruben with a friend on his
  head, dropping onto him or inside him; without `alone` the same tower sets it off; Ruben with a
  toe on it),
  `coop06Routes.test.ts`. The body only counts with at most a corner correction (0.25) of it past
  the mover's side (wave C's skeptic, point 3 below: Ruben half over the corridor's floor was
  carried on a toe, pressed into its ceiling, the lift stuck mid-well and jittering).
- The deadly pit's « TUE » label is drawn on its dark bottom instead of above it: the tray's
  counter and the label overlapped during the ride (screenshot).
- A mover with a `need` and the rope (props.ts `ropeStep`, world.ts `moverRope`,
  `PROPS.moverRopeGive` 0.05, `PROPS.moverRopeSlack` 0.005): from the rope after the last step, a
  need mover takes a link with one end carried by it (a body standing on it, directly or not) and
  the other end not at most 0.05 past the rope's hard stop (5.45): the stop then takes that out
  of the friend at the other end (it drags or lifts him), and the mover goes on at his pace,
  waiting at the stop while he cannot follow. A link further past it than 5.455 (stretched by
  something else) sends the mover back until it is at 5.45. Before, the lift was kinematic and
  dragged Ruben whatever his rope said: the skeptic's "lintel lock" (below). Movers without a need
  (on the clock, linked, arcs) are unchanged, so levels 1-5 and 7 are unchanged (`check-coop-level
  --all` identical but for coop06); no new state (snapshots and protocol unchanged). With no give
  (stopping at exactly 5.40) a neighbour standing steeply below the shaft was never lifted (the
  stop has nothing to take out) and the bots' ride stalled at 2-5 players. Tests:
  `coopTray.test.ts` (a lift under a shaft with the friend inside a door, a fixed point: it stops
  at 5.45 and stays, goes on once he comes out, backs off when the test stretches the link) and
  `coop06Routes.test.ts`.
- Arc movers (the lamps), a still mover as a one-way floor (the grille), a need mover carrying a
  stack of five and a lift 9 cells tall needed no change.

## The lintel lock (wave B's skeptic, fixed)

The last skeptic refuted the previous version (high): the corridor was 1 high under a lintel at
x 29, next to the queue spot, and the lift dragged Ruben up the shaft whatever the rope said. A
neighbour jumping at the queue spot as Ruben rode up met the ceiling with his right edge on the
lintel and froze in mid-air (x 28.60, feet 13.45), Ruben on the grille, link 6.86, for good: 12 /
9 / 12 / 15 of 183 jump timings at 2 / 3 / 4 / 5 players, random play 4 / 15 / 11 / 9 of 300 seeds,
links up to 7.7-8.7 in random play. Two changes, both needed:

- The lift never drags Ruben's rope past the stop (the need-mover rule above). Alone, with the
  lintel kept, it is not enough: the neighbour then freezes against the lintel at the stop itself
  (link 5.45, Ruben held mid-shaft at feet 9.42): 36 of 549 runs at 2 players of the probe below.
- The lintel is gone: the corridor is 2 high up to the well. The lintel's job (scraping a friend
  off Ruben's head on the way to the well) is done by `alone` now (a friend on his head, or on the
  well's lip over him, holds the lift down).

Re-run of the skeptic's probes on the fixed map (`waveC/coop06/fix/probes/` in the session
scratchpad): `lintel.mts` (one jump at the queue, 183 timings, 40 s): 0 stuck at every size (was
12 / 9 / 12 / 15); widened to `lintelB.mts` (the queue spot, 28.5 and 28.6, jumps 0-3 s held 6 / 15
/ 40 steps, 549 runs per size, then Ruben walks on): 0 not hauled up, 0 in the air past 5.42, 0
links resting past 5.5 (longest at rest 4.99), longest link in the runs 5.43, nothing moving
over 0.01 in the last 2 s; `lock3.mts` (random play, 300 seeds per size, 14 s then 30 s idle): 0
seeds where Ruben cannot move (was 4 / 15 / 11 / 9), and from the skeptic's lock pose the others
pulling left then Ruben walking on frees everyone at 3 and 4 players (at 5 the bots' walk times
out with everyone still moving, nothing frozen); `stretch.mts` (the same random play): longest
link 5.43 / 5.55 / 5.49 / 5.49 at 2 / 3 / 4 / 5 (was 7.69 / 8.16 / 8.70 / 8.30), 0 seeds over 5.6
for more than 0.1 s (was 74 / 52 / 38 / 46). `randC.mts` (the same random play, 300 seeds per size,
then 30 s idle): no friend up before Ruben, 0 links resting past 5.5, 0 locks; deaths only in the
fryer (18 / 6 / 1 / 0, random bodies flying in later); bodies still moving at 28-30 s 8 / 3 / 3 / 0
(the slow idle slide, at rest by 45-60 s).

What was left after that fix (a neighbour resting in the air under the corridor's ceiling) was
counted ten times too low here; wave C's skeptic found it to be the level's default pose (below).

## Wave C's skeptic (refuted, medium; fixed)

The skeptic refuted the lintel-lock fix on three points. Probes: his, re-run on this tree and on
the refuted one (`9f23b79`), in `waveC/coop06/fix2/` in the session scratchpad (`probes/`,
`rB/`; outputs `out/`, `outc/`; "base" is `9f23b79`). Random play: 400 seeds per size, 14 s of
random inputs from the bots' queue ("queue") or from Ruben's first steps into the well ("ride"),
then 60 s idle; "in the air at rest" is a body neither standing nor hanging that has not moved
over 0.01 in the last 5 s.

1. **A friend frozen in the air at the shaft's mouth: fixed (the corridor is 3 high).** Ruben rides
   up and waits on the grille; the rope pulls his neighbour round the corner of the corridor's
   ceiling at the shaft (30, 12) up against that ceiling, where his centre is 0.45 under the corner:
   too close to count as hanging from it (0.5), so he is a body in the air with the air brake on,
   and the rope's sideways pull at a link of 4.9-5.0 is less than the brake (the rope engine,
   untouched). He stayed there for good (x 29.65-29.91, feet 12.90). With the ceiling one higher
   (11), the same pull leaves him hanging 1.3 under the corner (a pendulum, no air brake): he
   swings in under it, the rope lets the corner go and he hangs in the shaft under Ruben (x 30.4,
   feet 12.65), at rest. Measures (this tree / base): his "tug" (the friend behind steps back 2.5-5.5,
   65 cases) in the air 0 / 63 at 3 players, 0 / 0 at 4-5; "back" (the neighbour idles at 24-29,
   42 cases) 0 / 17 at 3-5 players; random play, a body at rest in the air at the mouth: 0 / 14,
   0 / 23, 1 / 16 (queue, 3 / 4 / 5 players), 0 / 12, 0 / 19, 0 / 16 (ride). The one left (5
   players, seed 83) is a jam: one friend hanging in the shaft, the next beside him pinned under
   the corner by both neighbours on the upper floor; the one up there walking back to the grille
   frees it. His "ridesweep" (Ruben or his neighbour pressing a key for 6, 20 or 60 steps at every
   1/30 s of the first 3 s, 2730
   runs per size): a body in the air at the end 5 / 5 / 4 / 5 (base 34 / 31 / 39 / 35), all the
   same: the neighbour's jump left just after Ruben is up (2.03-2.13 s) takes him to the new ceiling
   at x 28.8, link 4.76; Ruben walking on hauls him up, and pressing right for a second frees him,
   5 of 5 each (`jumppin.mts`). Test: `coop06Routes.test.ts`, Ruben waiting on the grille with the
   team spread out (fails on the base).
   Why 3 high and not 4: at 4 a tower of five can lean into the shaft with its top's jump at feet
   7.4, on the upper floor (teleported; at 2 and 3 high too, but there it cannot be built). See
   "Heights": at 3 high the tallest tower that can be built there is four, 0.34 short (test).
2. **The lift stuck mid-shaft, Ruben unable to do anything: kept, by design, and rarer.** The lift
   waits at the rope's stop (5.45) while his neighbour cannot follow (it never drags him: that is
   what made the lintel lock), so a neighbour held fast keeps it there: a friend standing on his
   head with his own head at the ceiling, or a chain stretched across the level (a friend hanging
   at the lamp pit's lip anchoring the others). Ruben, alone in the 1-wide shaft, cannot help: the
   friends must move (« Lâche, il t'attend ! », the communication moment). Measures (this tree /
   base): random play, the lift mid-shaft at rest 0 / 1, 0 / 3, 1 / 2 (queue, 3 / 4 / 5), 0 / 4,
   0 / 1, 0 / 2 (ride) (most of the base's were a friend standing on the hanging neighbour, his own
   head at the 2-high ceiling; one higher, they are probably lifted with him). The one left (5
   players, queue seed 357: two friends standing on the hanging neighbour, the top one's head at
   the ceiling) is freed by the friends on him or behind him walking back (`one.mts`: 4 of the 15
   single 1.5 s presses; Ruben's and the neighbour's do nothing). The test "the lift waits at the
   rope's stop for a neighbour who holds back" stays.
3. **Ruben pinned between the lift and the corridor's ceiling: fixed (`alone`, props.ts).** Ruben
   pressing left as the lift passed the corridor stood on it by a toe (0.01 of him on it), still
   counted, and the lift pressed him into the ceiling: it stuck at p 0.454, jittering 0.005-0.015
   per 3 s for good. Now a body more than a corner correction (0.25) past the mover's side does not
   count: he walks off, the lift goes back down and he lands on the corridor's floor; less than
   that, the lift's push corner-corrects him into the shaft. ("A lift that stops when its rider
   cannot rise" was tried and is worse: it stops for the overhangs the corner correction would have
   cleared, 20 stuck of 1365 runs at 3 players.) Measures: "ridesweep" lift mid-shaft at rest 0 /
   0 / 0 / 0 (base 4 / 4 / 4 / 4), still moving at 30-33 s 0 (base 0 / 4 / 0 / 0); Ruben not up at
   the end 269 / 248 / 265 / 261 (base 189 / 183 / 197 / 195): the extra ones stepped off the lift
   into the corridor and stand there. Tests: `coop06Routes.test.ts` (the skeptic's timings, at 2
   and 3 players) and `coopTray.test.ts` (Ruben with a toe on it); both fail on the base.

Kept from before (this tree): his wave B re-runs: lintel jumps 0 stuck of 183 per size; random
play's stretch (300 seeds) longest link 5.43 / 5.48 / 5.49 / 5.51, 0 seeds over 5.6 for 0.1 s;
`lock3` 0 seeds where Ruben cannot move; `follow2` 0 friends up unhauled, 0 still moving, 0
deaths; `bounce` 0 friends up unhauled, 0 still moving. Random play: deaths only in the fryer, 0
links resting past 5.5, longest link 5.69 (none over 5.6 for 0.1 s). "stop" (Ruben stops at
30.4-35 on the upper floor, 66 cases): a friend in the air 2 / 0 / 0 / 0 (base 1 / 0 / 0 / 0),
both at 2 players with Ruben stopped at 35 and his neighbour at the grille's lip (feet 8.03, link
5.40): Ruben walking on hauls him up.

Other rests in the air that random play leaves, the rope engine's lips (the wall bob's family, a
body hanging just under a lip is only climbed over it when someone hauls): a friend under the lamp
pit's far lip (x 19.6, feet 14.3-14.5) 0 / 11 / 1 and 0 / 9 / 1 (queue and ride at 3 / 4 / 5; base
0 / 12 / 5 and 0 / 9 / 4); a friend, or Ruben, in the well under the corridor's edge (x 30.4, feet
14.3-14.95, someone in the corridor holding him) 0 / 4 / 4 and 1 / 4 / 5 (base 0 / 1 / 4 and
0 / 0 / 4). All freed by a friend walking away (`one.mts`: seeds 61, 103, 149 at 4 players: 2 to
4 of the 12 single key presses each). The well's are twice the base's (18 / 9 of 2400 runs): not
the lift's doing (it stays down under them), more likely the higher corridor's room for jumps.

## Idle probe and the wall bob

The skeptic's endless bounce is gone with the spring. Re-run of the skeptic's probes on this map:
"follow" (from the solution's queue, Ruben walks into the well while his neighbour holds right
0.15 / 0.4 / 0.8 s after 0 to 2 s, 120 timings per size, then 60 s idle): 0 friends up unhauled,
0 cases still moving, at every size (were 4 / 23 / 6 / 4 trapped bobbing; re-run on the fixed map:
the same); in 31 timings per size the neighbour follows him into the well, and the lift waits at the bottom, everything at
rest, until he climbs out from Ruben's head. "Short throw, neighbour
steps on" (the neighbour held back at 25.6-28.6, then walking into the well when Ruben's feet pass
13, 12 or 11; 93 timings per size): 0 friends up unhauled (were 44 at 2 players), 0 still moving
after 50-60 s of idle (Ruben up every time; in 33 per size the neighbour dangles in the shaft
under him, at rest). Random play from the queue (200 seeds per size, 14 s, then 60 s idle):
nobody up before Ruben, still moving at 50-60 s in 0 / 5 / 1 / 0 seeds (were 1 / 10 / 9 / 15 of 120
with the spring), all of them the slow slide below: rechecked to 150 s, all at rest.

The solution frozen every 0.25 s in beats 2 and 3 (55 / 69 / 83 / 97 freezes at 2 / 3 / 4 / 5
players, the door phase left out; re-run on the fixed map), then 45 s idle: no death; still moving
between 40 and 45 s in 0 / 7 / 14 / 19, the hauls frozen half-way: the hauled friend hangs in the shaft under the anchors on the upper floor,
who slide towards the grille at 0.05 cells/s (the documented idle slide) until the first one is on
the grille against the wall; at rest after that (by about 90 s; checked to 150 s). Beat 1's
walk-offs (above), the bodies off the lamps: at rest by 2 min in every case where nobody is left on
a lamp.

## Open

- The death quip for the fryer is the spikes' one (« a testé les pics »): deadly pits have no quip
  of their own (the death cause is "hazard").
- The order of the beats (tray last), above.
- The spring is in no campaign level any more (above): the orchestrator says Les Partiels may
  reuse it.
- The rope engine's lip rests (a friend hanging just under the lamp pit's far lip, or under the
  corridor's edge in the well, at rest until someone hauls), and the lift waiting at the stop for a
  neighbour held fast ("Wave C's skeptic", 2): the team frees both, Ruben cannot.

## Traps (2026-12-01)

Dorian asked for harder levels from level 5 on. Le RU's lamps are its first beat, and their safety
(the pit's floor and stairs) is what the walk-off probes above proved: no trap there. La plonge's
corridor is where the team queues and where the rope drags Ruben's neighbour and the hauled ones
into the shaft, and the upper floor is the haul's run-out and the queue before the tray: no floor
trap there either. So the traps are ones that only a jump reaches.

| Trap | Where | What it punishes | Why it is fair |
|---|---|---|---|
| La hotte (spikes pointing down) | over the ride, x 43-50: at 2-3 players a hood (rows 3-4 solid) with spikes in row 5 (deadly strip 5.0-5.45), at 4-5 players spikes under the ceiling in row 3 (strip 3.0-3.45) | jumping from the top of the moving stack (to leap for the far rim before the tray gets there, or by reflex) | about two cells over the top of the stack: 1.75 / 0.85 / 1.95 / 1.05 cells between the top's head and the spikes at 2 / 3 / 4 / 5 players (the kill test uses a box 0.1 inside the body); a rider standing still is never touched; a full jump from the top reaches it at every size; « La hotte : pas de saut ! » under it |
| La hotte, over the far notch (4-5 players only) | x 51-52, row 3 | jumping off the top of the stack at the far side instead of walking off it | the ones above the rim walk off (falls of 0.8 to 2.6); the friend on Ruben's head hops 0.1 up onto the rim (even his full jump keeps his head 0.75 under the spikes) and Ruben steps up from the notch (1.65 under them). At 2-3 players it stops at x 50: there the friend on Ruben's head has to hop onto the rim, and a full jump would reach a row-5 hood |
| The plonge's lintel (spikes pointing down) | x 24, row 11: under the corridor's ceiling, over its first cell | a jump from a standstill at the corridor's mouth or under its first cell (hopping in, hopping over a friend there) | a body standing there has 2.1 of room under the ceiling, its head 1.65 under the spikes; a jump taken 2 cells before the mouth only bonks the lintel's face and drops in under it, and a running jump from the mouth gets under it before it rises that high: it bites only a jump taken right under it |

Placement notes:

- At 2-3 players the hood's spikes are in row 5 (the 3-player top's head 0.85 under them, the
  2-player top's 1.75): one row higher would leave the 2-player top's jump short of it. At 4-5 they
  are in row 3, under the ceiling: the 5-player top's head is 1.05 under them; one row lower would
  touch a stack of five.
- The hood starts at x 43: the stack is built at x 41-42 (the fifth one jumps from the floor at x
  40-41, apex 3.0, top of the body 4.2) and the tray leaves before it gets there.
- A ceiling saw over the far notch (a « ventilo ») was tried instead of the hood's extension and
  dropped: at 2 players the friend on Ruben's head must hop up onto the rim right under it (a forced
  precise hop), and at 5 players the top's head was 0.55 under it.
- The lintel is one cell (x 24) and not two: with x 24-25, the shortcut "a tower in the well" (the
  friends hop over Ruben in the corridor to get ahead of him) died before its attempt. With x 24
  Ruben backs off to x 25.95 instead of 25.4 and the friends' hops (taken at x 25.1 or more) clear
  it; the tower reaches the same heights as before (feet 13.69 / 12.82 / 12.82 / 11.89).
- Drags under the lintel (scratch probe `lintel.mts`): the plonge queue shifted 1 to 6 cells to
  the left, Ruben's neighbour and the others idle while Ruben rides (or walking as in the
  solution), then the hauls, then 30 s idle, at 2-5 players: no death, and no body under the lintel
  ever higher than standing (head 13.10). With the neighbour idling 5-6 cells back the lift waits
  at the rope's stop past the bots' 12 s (the documented « Lâche, il t'attend ! »), not a death.
- The lamps' arrivals wait on the far floor at x 20.8-24.4 at 5 players, the last one under the
  lintel: standing, safe.

Deadly moments: 3 (the fryer, the hood, the lintel).

Bot times: 22.6 / 33.0 / 38.0 / 47.4 s at 2 / 3 / 4 / 5 players (were 22.6 / 33.0 / 38.1 / 47.4).
The bots' dismount changed: the ones above the rim walk off the stack (`drop`, no jump) instead of
the walk's automatic jump over the drop, which the hood over the far notch kills at 4-5 players.

New shortcuts (both fail by death in their ATTEMPT phase at 2, 3, 4 and 5 players): "a jump off the
moving tray" (the top dies in the hood's spikes at x 44.5-45.1) and "a jump into the plonge"
(Ruben dies in the lintel's spikes at x 24.2-25.1). The older shortcuts still fail at their attempt
("a tower in the well" with Ruben backing off to x 25.95, above), and the three recoveries finish.
