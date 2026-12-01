# coop07 · La BU

> « Chut. On réfléchit. »

Files: `packages/shared/src/coop/levels/coop07.ts` (the level),
`packages/shared/src/coop/levels/coop07.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coop07Redesign.test.ts` (the numbers below).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop07`.

Redesign of 2026-11-30 (second half of the campaign, difficulty 7/10). The old design (one switch
state, timed « 3, 2, 1, saute ! » hits, 13 s at 2 players) is frozen in `levels/legacy/` for its
old tests.

## Idea

« Silence, on éteint. » The library's light switches are toggle plates: every arrival flips them
and they stay so. Each light shows some shelves and hides others (a gate on `!light` is a shelf of
the stacks that is there only in the dark), and the switch block still swaps the A and B shelves.
The team must reason about states: which light is on, which group is active, and who stands on
what when it changes. Then the archive door wants two badges at once, read two rope links apart,
with the light on; the réserve turns the staircase's logic into a deadly crossing, and the exit's
anti-theft gate pulses (clock spikes) for a team tied by the rope.

Introduced: toggle plates, link expressions (`!a` for the dark shelves, `a|b` for the reading
room's grille, `a&b&!c` for the archive door), a team split by the rope's length. Combined: the
switch block's A/B shelves (the BU's staircase), clock spikes.

## Map

77 x 26. Rows are y (top 0), x left to right; "top 17" means feet at y 17. Team-size cells are drawn as
in the file: `Z` is badge b (`b`, need 2, from 3 players; `B`, need 1, at 2); `V` `U` are badge a
and the archive's light switch `N` from 3 players (floor at 2); `Y` `X` are badge `A` and the light
switch `n` at 2 players, under the pocket (floor from 3).

```
     00000000001111111111222222222233333333334444444444555555555566666666667777777
     01234567890123456789012345678901234567890123456789012345678901234567890123456
  0  #############################################################################
  1  #############################################################################
  2  #############################################################################
  3  #############################################################################
  4  #############################################################################
  5  #############################################################################
  6  ################################################.........##############.....#
  7  ################################################.........M..g.#########.....#
  8  ####################.....................................M..gK#......##.....#
  9  ##D...............................f..........k...........#ZZ#c#.h....om.....#
 10  ##D...RR....QQ....PP.................................................om.....#
 11  ##########################xxxxxxzzzzzzvvvvvv##t####VVUU##YYXX########p#.33..#
 12  ##########################..................######################...w......#
 13  ##########################~~~~~~~~~~~~~~~~~~######################.....22...#
 14  ######################################################################j.....#
 15  ##############..........................................................111.#
 16  ##############..............................................................#
 17  #................#######################################################....#
 18  #...............l############################################################
 19  #................############################################################
 20  #.............ee.############################################################
 21  #................############################################################
 22  #...........dd...############################################################
 23  #S...............############################################################
 24  #######ii####################################################################
 25  #############################################################################
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `i` | plate, the hall's light switch | x 7-8, top 24 | toggle, link `accueil` |
| `d` `e` `l` | gates, the stacks' shelves | x 12-13 top 22, x 14-15 top 20, x 16 top 18 | link `!accueil` (only in the dark) |
| — | the hall's wall | x 17, from the hall's floor (top 24) to the corridor (top 17): 7 high | |
| `1` | shelf L1 | x 72-74, top 15 | group A |
| `2` | gate L2 | x 71-72, top 13 | link `!rayons` (only in the alcove's dark) |
| `3` | shelf L3 | x 72-73, top 11 | group B |
| — | alcove | x 66-70, floor top 14, 2 high, under the reading room | |
| `j` | plate, the alcove's light switch | x 70 (the alcove's front), top 14 | toggle, link `rayons` |
| `w` | switch block | x 69, row 12 (0.1 over a head in the alcove) | |
| `o` `m` | the reading room's mouth: shelf and grille | x 69 and x 70, rows 9-10 | `o` group A; `m` link `!rayons\|porte` |
| `p` | plate, the mat | x 69, the mouth's floor | link `porte` |
| `h` | switch block | x 64, row 9, the reading room's | |
| `M` | gate, the pocket's mouth | x 57, rows 7-8 | link `archives` (open in the dark) |
| `b` / `B` | plate, badge b | x 58-59, top 9 (in the pocket) | need 2 from 3 players; `B` need 1 at 2 |
| `g` | gate, the archive door | x 60, rows 7-8 | link `a&b&!archives` |
| `K`, `c` | the key, its alcove's floor | x 61 | `c`: plate need 1, link `b` |
| `a` | plate, badge a | x 51-52, top 11 (3+); x 57-58 under the pocket (2) | link `a` |
| `N` | plate, the archive's light switch | x 53-54 (3+); x 59-60 under the pocket (2) | toggle, link `archives` |
| — | tunnel | x 56-63, row 10 (1 high) under the pocket | |
| `t` | plate, the réserve's light switch | x 46, top 11 (the right bank) | toggle, link `reserve` |
| `k` `f` | switch blocks | x 45 row 9 (over the bank), x 34 row 9 (over the middle floor) | |
| `v` `z` `x` | the réserve's floors | x 38-43, x 32-37, x 26-31, top 11 | `v` A, `z` link `!reserve`, `x` B |
| `~` | deadly pit | x 26-43, row 13 (2 under the floors) | |
| `P` `Q` `R` | spikes, the portique's strips | x 18-19, x 12-13, x 6-7, row 10 | period 2.4, duty 0.5, phase 0 (together) |
| `D` | door | x 2, rows 9-10 | |

The réserve and the portique are 3 and 2 cells high (ceilings at rows 7 and 8): no tower jumps
there, and no jump crosses a 6-wide gap (réserve) or a 2-wide strip (portique) in them.

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Bot times at 2
players in brackets.

### 1. L'accueil (x 1-16, no death) [5 s]

The team spawns in a hall under a 7-high wall. « Silence, on éteint. »: the light switch `i` lights
out the hall and three shelves of the stacks appear up the wall (`d`, `e`, `l`, gates on
`!accueil`). Everyone walks over the switch on the way in: whether the hall ends dark depends on
how many separate arrivals it got, so the first lesson is the toggle's: « each one who steps on it
clicks it ». If the lights are on, someone steps back onto it. Then the team climbs the shelves as
a queue, Ruben first: one shelf at a time, nobody moving on while the one behind him would be out
of the rope's reach (the bots' `queueClimb`).

- The tallest buildable tower is four (a fifth can't jump onto a 3.6-high head from the floor):
  at 5 players its top reaches feet 18.3, short of the corridor (top 17). Even a five-high tower
  placed by hand at the chimney gets its top's feet to 19 at best (test).
- A light switched back on under a climber drops him 2 to 6 cells onto the hall's floor: no death.

### 2. Les rayonnages (x 66-75, no death) [8 s, walk included 15 s]

The BU's staircase, now a state puzzle. Ruben (at 2 players; from 3 everyone but F0, F1 at the
alcove's front) goes rim's end, L1 (A, the start's group), into the alcove. F0 to L1, standing
under where L2 will be.

1. The alcove's light off (Ruben walks onto `j`; from 3, F1 standing on it hops): L2 appears.
2. F0 steps right and jumps onto L2. The switch block `w` (Ruben; from 4 players F2): B. L1 goes
   from under nobody, L3 appears.
3. F0 jumps onto L3. The reading room's mouth is shut: the A shelf `o` is gone (B), but the grille
   `m` opens only with the light on. The light on: L2 goes (F0 is on L3), the mouth opens, F0 hops
   in and stands on the mat `p` in the mouth.
4. The others, front first and Ruben last: each walks to the alcove's front (onto `j`: an arrival
   flips it), switches the light off if it is on (a hop), climbs L2 and L3 and hops into the mouth,
   open in the dark because the one on the mat holds it (`!rayons|porte`); the holder steps back
   into the room and the newcomer takes the mat.

The "aha": the light that lets F0 in is the one that removes the shelf he climbed on, so it can
only come back once he is on L3; and the switch block, the old BU's whole answer, first drops him.
Order forced: light, switch, light.

- The switch first (the old habit): L1 goes, F0 lands on the rim's end; the switch again (A) and
  he climbs again (recovery "the switch block before the light").
- From L2 the room is 2 up and 1 left, but the mouth is shut in the dark and in A (shortcut "a
  jump from L2 into the reading room"); from L3 in the dark it is shut too while nobody is on the
  mat (shortcut "into the room in the dark").
- Climbing from the alcove instead of from L1 works the same way (B and the dark from the alcove,
  then L2, L3, and the light from the alcove): it still needs someone left in the alcove for the
  light, and the three changes. Accepted, it is the same puzzle.
- Rope: the alcove's front is 4.0-4.3 from F0 on L1, L2 and L3; the alcove's switch block hangs at
  x 69 and its light switch at x 70 so that the operator presses towards F0, never away (a step
  away dragged F0 off L3 in testing).

### 3. Les archives (x 48-62, no death) [8 s]

Two badges read at both ends, and the door `g` on `a&b&!archives`. Badge b (Ruben's weight, 2) is
in the pocket, behind its mouth `M` that opens only in the dark; the key is behind the door, in
the pocket. From 3 players badge a (x 51-52) is two rope links from badge b (along the rope's
path out of the pocket's mouth and round its floor: 7.3, more than one link's 5.4), so the chain's
order matters: the friend two links from Ruben holds badge a, Ruben's neighbour stands on the
archive's light switch `N` between them and works it; at 4-5 players the others wait further left.

1. Dark (`N`): the pocket's mouth opens. Ruben jumps in from the archive's floor onto badge b.
2. Light (`N` again): the door opens (both badges, light on) and the mouth shuts on Ruben.
3. Ruben steps into the door and takes the key (he touches it from the door's cell).
4. Dark: the mouth opens, Ruben drops out.

The "aha": the door wants the light, the pocket wants the dark; switching the light back on locks
Ruben in, which is the point. Each press flips a light the other half needs.

At 2 players badge b needs 1: F0 climbs in, and Ruben, under the pocket in the tunnel, works the
light switch `n` and holds badge `A` beside it (one link: a 2-player team can't be two links
apart). The key passes down the chain to F0 before the réserve (communication: « passe la clé »).

- The key's alcove floor `c` is a badge b of its own: walking on into the alcove never shuts
  anybody in behind the door (recovery "into the key's alcove"). Without it the rope dragged the
  badge holder off badge a and the climber was shut in for good (found in testing).
- Into the pocket with the light on: the mouth is shut (shortcut). The far badge from Ruben's
  neighbour: the rope stops him short of it (shortcut).

### 4. La réserve (x 20-47, deadly) [7 s]

Three floors over a deadly pit, right to left: `v` (A), `z` (in the dark of the réserve's light
switch `t`), `x` (B). The team arrives in B (the staircase's last switch), on the right bank.

1. The réserve's light off (`t`; Ruben at 2 players, the third one standing on it from 3): `z`.
2. The switch block over the bank `k` (the second one): A, `v` appears (`x` goes).
3. Everyone onto the middle floor `z` (6 wide: room for five).
4. The switch block over it `f`: B. `v` goes from under nobody, `x` comes. Everyone across.

The staircase's logic turned deadly: B with someone still on `v`, or the light back on with
someone on `z`, drops him into the pit. Natural betrayals; « tout le monde sur le milieu ? ».

- A run and jump from `v` across the missing middle floor, even with B hit while the jumper is in
  the air, falls into the pit: the gap is 6 wide and the room 3 high (shortcut "the réserve's gap
  in one jump", test).

### 5. Le portique (x 2-25, deadly) [6 s]

The anti-theft gate at the exit: three strips of spikes (`P`, `Q`, `R`) out together for the first
half of every 2.4 s, with two islands (x 14-17 and x 8-11, three fit on each) between them. A
strip can't be hopped over in the 2-high corridor, and two strips plus an island are longer than
a rope link: the team crosses like a caterpillar, at most one stage per open window, two
neighbours never more than one stage apart (`portique` in the solution plans each window among the
moves the rope allows). F0, with the key, opens the door; each one goes in once the one behind him
is past the last strip.

- The deadly part is the rhythm and the rope: a front one running on drags the next onto a strip.
- Running through without waiting kills (shortcut "the portique at a run", test).

## Variants by team size

| | 2 | 3 | 4 | 5 |
|---|---|---|---|---|
| Alcove | Ruben alone (presses `j`, hits `w`) | F1 front (on `j`), R | F1, F2 (hits `w`), R | F1, F2, F3, R |
| First climber | F0 | F0 | F0 | F0 |
| Pocket (badge b) | F0 (`B`, need 1) | R | R | R |
| Badge a / light `N` | R, under the pocket | F0 / F1 | F1 / F2 | F2 / F3 |
| Bot time | 35.9 s | 40.7 s | 47.6 s | 52.6 s |

## Shortcuts closed (`shortcuts`, each fails in its ATTEMPT phase at 2-5 players)

- "a tower over the hall's wall, lights on": the tallest tower at the chimney, its top jumps.
- "a jump from L2 into the reading room": full jumps and hops from L2 in the dark, A.
- "into the room in the dark": F0 on L3, B, light still off, nobody on the mat.
- "into the pocket with the light on".
- "the far badge from one link away": Ruben's neighbour heads for badge a with Ruben on b.
- "the réserve's gap in one jump" (with B hit mid-air).
- "the portique at a run".

## Accepted

- **A five-high tower at the staircase's rim end, 5 players only.** In B with the light on, a
  five-high tower standing on the rim's end (top 17) gets its top into the reading room's mouth
  (feet 10.4, the mouth's floor top 11), skipping the first climber's light-switch-light. It can't
  be built from the floor (a fifth can't jump onto a 3.6-high head): two riders must board from the
  alcove's front, after someone set B from the alcove and came back down. The four others still
  climb the staircase the followers' way (the alcove's dark, L2, L3, the mat). Placed by hand it
  works; closing it needs a different rim (the mouth is 6 over it and the rope forbids raising
  it), so it is written up rather than closed.
- Climbing from the alcove (beat 2): the same three changes, see above.

## Deadly moments

Two, both late: the réserve (B or the light at the wrong time, the pit) and the portique (the
spikes, the rope dragging). The first three beats can't kill.

## Ruben's moment

At 2 players Ruben works the staircase alone from the alcove (light, switch, light, then his own
climb with the light off and F0 on the mat), then the archive's light switch and badge from the
tunnel. From 3 players he is badge b (his weight, 2): locked in the pocket by his team's light
until they switch it off again.

## Communication moments

« Éteins ! … Change ! … Rallume ! » between the alcove and the climber; « reste sur le tapis »;
« rallume, je suis dedans ! » in the archives; « passe la clé »; « tout le monde sur le milieu ? »
in the réserve; « go ! » at each window of the portique.

## Recoveries (`recoveries`, each finishes at 2-5 players)

- "the switch block before the light": F0 drops from L1 onto the rim's end; the switch again (A),
  and the climb goes on (38.3 / 43.2 / 50.0 / 52.6 s).
- "into the key's alcove": the climber walks on past the key; its floor counts as badge b, he walks
  back (38.3 / 40.8 / 47.6 / 52.6 s).

## Probes

- Idle teams: the solution stopped after each of its phases (37 to 67 points at 2-5 players), then
  nobody touches anything for 30 s: no death, nothing still moving.
- Towers: placed towers of 2-5 at every base x of the hall's chimney (none reaches the corridor
  since the wall became 7 high; a placed 5-tower did with a 6-high wall). At the staircase's rim
  end, see "Accepted". In the réserve and the portique the ceilings stop any tower jump.
- Jumps: a run and jump over the réserve's missing middle floor (several take-off points) dies; a
  hop over a portique strip while it is out dies at every take-off point tried.
- Light switches: the bots' presses check the light's state and the plate's 0.15 s smoothing; a
  friend standing on a toggle keeps it pressed, so a second press needs everyone off it (the hall's
  and the archive's waiting spots are clear of them; the réserve's switch is one cell wide so only
  one body stands on it).

## Open issues

- **Bot time at 2 players is 35.9 s, under the 70-100 s target.** Five beats, three of them puzzles
  with an ordering to find, but each takes a perfect bot only seconds; reaching 70 s would need
  another beat or two, not stretched corridors.
- The 5-player tower at the staircase's rim end (above).
- The parity of the light switches walked over on the way in (hall, archives, réserve) depends on
  how close the bodies follow each other; the bots normalise each light before using it, and a
  human team simply sees the shelves blink.
