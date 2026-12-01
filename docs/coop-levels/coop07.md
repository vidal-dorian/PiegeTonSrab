# coop07 · La BU

> « Chut. On réfléchit. »

Files: `packages/shared/src/coop/levels/coop07.ts` (the level),
`packages/shared/src/coop/levels/coop07.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coop07Redesign.test.ts` (the numbers below).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop07`.

Redesign of 2026-11-30, second pass 2026-12-01 (second half of the campaign, difficulty 7/10). The
old design (one switch state, timed « 3, 2, 1, saute ! » hits, 13 s at 2 players) is frozen in
`levels/legacy/` for its old tests.

## Idea

« Silence, on éteint. » The library's light switches are toggle plates: every new arrival flips
them and they stay so. Each light shows some shelves and hides others (a gate on `!light` is a
shelf of the stacks that is there only in the dark), and the switch block still swaps the A and B
shelves. The team must reason about states (which light is on, which group is active, who stands
on what when it changes) and must **count**: how many times has a switch been clicked, by whom.
Then the archive door wants two badges at once, read two rope links apart, with the light on; the
réserve turns the staircase's logic into a deadly crossing, the emergency strip turns the counting
deadly, and the exit's anti-theft gate pulses (clock spikes) for a team tied by the rope.

Introduced: toggle plates, link expressions (`!a` for the dark shelves, `a|b` for the reading
room's grille, `a&b&!c` for the archive door, `a&!b` for the néons' grille), a team split by the
rope's length, counting clicks (parity). Combined: the switch block's A/B shelves (the BU's
staircase), Ruben's weight 2 (the heavy switch), clock spikes.

A note on counting: a switch flips when weight arrives on it after it was free (with 0.15 s of
smoothing). Bodies crossing one after the other each click it; a file tight enough to keep it
pressed the whole time clicks it once. Both are fair ways to set a count, and the level never
needs more than one extra click.

## Map

98 x 26. Rows are y (top 0), x left to right; "top 17" means feet at y 17. Team-size cells are drawn
as in the file: `W` is the portillon's bridge (gate `G` on `!compte` for 2 and 4 players, `H` on
`compte` for 3 and 5); `Z` is badge b (`b`, need 2, from 3 players; `B`, need 1, at 2); `V` `U` are
badge a and the archive's light switch `N` from 3 players (floor at 2); `Y` `X` are badge `A` and the
light switch `n` at 2 players, under the pocket (floor from 3).

```
     00000000001111111111222222222233333333334444444444555555555566666666667777777777888888888899999999
     01234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567
  0  ##################################################################################################
  1  ##################################################################################################
  2  ##################################################################################################
  3  ##################################################################################################
  4  ##################################################################################################
  5  ##################################################################################################
  6  #####################################################################.........##############.....#
  7  #####################################################################.........M..g.#########.....#
  8  ####################......................................J...................M..gK#......##.....#
  9  ##D......................................f..........k.....J...................#ZZ#c#.h....om.....#
 10  ##D...RR....QQ....PP.....EE...............................J...............................om.....#
 11  ###############################q#xxxxxxzzzzzzvvvvvv##t############sr####VVUU##YYXX########p#.33..#
 12  #################################..................####################################...w......#
 13  #################################~~~~~~~~~~~~~~~~~~####################################.....22...#
 14  ###########################################################################################j.....#
 15  ##############.................##########.......O............................................111.#
 16  ##############..................................O................................................#
 17  #................#######u######WWWWWWWW###LL#################################################....#
 18  #...............l##############........###########################################################
 19  #................###############.......###########################################################
 20  #.............ee.###############.......###########################################################
 21  #................################......###########################################################
 22  #...........dd...################......###########################################################
 23  #S...............#################.....###########################################################
 24  #######ii#########################################################################################
 25  ##################################################################################################
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `i` | plate, the hall's light switch | x 7-8, top 24 | toggle, link `accueil` |
| `d` `e` `l` | gates, the stacks' shelves | x 12-13 top 22, x 14-15 top 20, x 16 top 18 | link `!accueil` (only in the dark) |
| `u` | plate, the portillon's counter | x 24, top 17 (corridor) | toggle, link `compte` |
| `W` | gate, the counted bridge | x 31-38, row 17, over a 6-deep catch pit | `G` link `!compte` (2, 4 players), `H` link `compte` (3, 5) |
| — | the pit's steps; the crawl | steps x 33 top 23, x 32 top 21, x 31 top 19; ceiling row 15 over x 31-40 | |
| `L` | plate, the heavy switch | x 42-43, top 17 | need 2, toggle, link `lourd` |
| `O` | gate | x 48, rows 15-16 | link `!lourd` |
| `1` | shelf L1 | x 93-95, top 15 | group A |
| `2` | gate L2 | x 92-93, top 13 | link `!rayons` |
| `3` | shelf L3 | x 93-94, top 11 | group B |
| — | alcove | x 87-91, floor top 14, 2 high | |
| `j` | plate, the alcove's light switch | x 91, top 14 | toggle, link `rayons` |
| `w` | switch block | x 90, row 12 | |
| `o` `m` | the reading room's mouth | x 90 and x 91, rows 9-10 | `o` group A; `m` link `!rayons\|porte` |
| `p` | plate, the mat | x 90, the mouth's floor | link `porte` |
| `h` | switch block, the reading room's | x 85, row 9 | |
| `M` | gate, the pocket's mouth | x 78, rows 7-8 | link `archives` |
| `b` / `B` | plate, badge b | x 79-80, top 9 | need 2 from 3 players; need 1 at 2 |
| `g` | gate, the archive door | x 81, rows 7-8 | link `a&b&!archives` |
| `K`, `c` | the key, its alcove's floor | x 82 | `c`: plate need 1, link `b` |
| `a` | plate, badge a | x 72-73 (3+); x 78-79 under the pocket (2) | link `a` |
| `N` | plate, the archive's light switch | x 74-75 (3+); x 80-81 under the pocket (2) | toggle, link `archives` |
| `r` `s` | plates, the néons' counters | x 67 and x 66, top 11 | toggles, links `neon1`, `neon2` |
| `J` | gate, the néons' grille | x 58, rows 8-10 | link `neon1&!neon2` |
| `t` | plate, the réserve's light switch | x 53, top 11 | toggle, link `reserve` |
| `k` `f` | switch blocks | x 52 row 9 (over the bank), x 41 row 9 (over the middle floor) | |
| `v` `z` `x` | the réserve's floors | x 45-50, x 39-44, x 33-38, top 11 | `v` A, `z` link `!reserve`, `x` B |
| `~` | deadly pit | x 33-50, row 13 | |
| `q` | plate, the emergency light's switch | x 31, top 11 | toggle, link `secours` |
| `E` | spikes, the emergency strip | x 25-26, row 10 | link `secours` (out unless it is on) |
| `P` `Q` `R` | spikes, the portique's strips | x 18-19, x 12-13, x 6-7, row 10 | period 3, duty 0.5, phase 0 (together) |
| `D` | door | x 2, rows 9-10 | |

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Bot times at 2
players in brackets.

### 1. L'accueil (x 1-16, no death) [5 s]

The team spawns in a hall under a 7-high wall. « Silence, on éteint. »: the light switch `i` lights
out the hall and three shelves of the stacks appear up the wall. Everyone walks over the switch on
the way in, so whether the hall ends dark depends on how many separate arrivals it got: the first
glimpse of counting. If the lights are on, someone steps back onto it. The team climbs as a queue,
Ruben first, nobody moving on while the one behind him would be out of the rope's reach.

- The tallest buildable tower is four (a fifth can't jump onto a 3.6-high head from the floor);
  even a five-high tower placed by hand at the chimney stays under the corridor (test).

### 2. Le portillon and la borne lourde (the corridor, x 24-48, no death) [5 s + 4 s]

**Le portillon.** Everyone steps on the counter `u` on the way, one at a time; past the waiting
room, the counted bridge spans a 6-deep catch pit. Its light depends on the team's parity (`!compte`
for an even team, `compte` for an odd one), so after one click per body it is always missing. The
"aha": « on est quatre, il a cliqué quatre fois ». One more click (the last one over steps back
onto it), or one fewer (two cross as one tight file), and it is there.

- Walking onto the missing bridge drops you into the pit; its steps on the near side lead back up
  (recovery "into the portillon's pit"). A 1-high crawl over the pit and its steps stops any tower
  built in it (4- and 5-high towers placed by hand at every base x, test).

**La borne lourde.** A heavy switch `L` (need 2) and, past it, a gate on `!lourd`. Ruben, in front,
clicks it on the way and the gate shuts; a friend alone weighs too little to click it, two friends
together do. The bots: Ruben steps back onto it (open), then the friends cross one at a time without
clicking. Ruben's weight, the old lesson, now counts clicks.

### 3. Les rayonnages (x 87-96, no death) [8 s, walk included 15 s]

The BU's staircase as a state puzzle. Ruben (at 2 players; from 3 everyone but F0, F1 at the
alcove's front) goes rim's end, L1 (A), into the alcove. F0 to L1, under where L2 will be.

1. The alcove's light off (Ruben walks onto `j`; from 3, F1 standing on it hops): L2 appears.
2. F0 steps right and jumps onto L2. The switch block `w` (Ruben; from 4 players F2): B. L1 goes
   from under nobody, L3 appears.
3. F0 jumps onto L3. The mouth is shut: the A shelf `o` is gone, but the grille `m` opens only with
   the light on. The light on: L2 goes (F0 is on L3), the mouth opens, F0 hops in onto the mat `p`.
4. The others, front first and Ruben last: each walks to the alcove's front (onto `j`), switches
   the light off if it is on, climbs L2 and L3 and hops into the mouth, open in the dark because
   the one on the mat holds it (`!rayons|porte`); the holder steps back, the newcomer takes the mat.

The "aha": the light that lets F0 in is the one that removes the shelf he climbed on, so it can only
come back once he is on L3; and the switch block, the old BU's whole answer, first drops him.

- The switch first: L1 goes, F0 lands on the rim's end; the switch again (A) and he climbs again
  (recovery "the switch block before the light").
- From L2 the mouth is shut in the dark and in A; from L3 in the dark it is shut while nobody is on
  the mat (shortcuts).
- Climbing from the alcove instead of from L1 needs the same three changes and someone left in the
  alcove: accepted, it is the same puzzle.

### 4. Les archives (x 69-83, no death) [8 s]

The door `g` on `a&b&!archives`. Badge b (Ruben's weight) is in the pocket behind its mouth `M`, open
only in the dark. From 3 players badge a is two rope links from b (7.3 along the rope's path, more
than one link's 5.4): the friend two links from Ruben holds it, Ruben's neighbour stands on the
light switch `N` between them and works it.

1. Dark: the pocket's mouth opens, Ruben jumps in onto badge b.
2. Light: the door opens (both badges, light on) and the mouth shuts on Ruben.
3. Ruben steps into the door and takes the key.
4. Dark: the mouth opens, Ruben drops out.

The "aha": the door wants the light, the pocket the dark; switching the light back on locks Ruben
in, which is the point. At 2 players F0 climbs in (badge `B`, need 1) and Ruben, under the pocket,
works `n` and holds `A`. The key passes down the chain to F0 (« passe la clé »).

- The key's alcove floor `c` is a badge b of its own: walking on into it never shuts anybody in
  (recovery "into the key's alcove"; without it the rope dragged the badge holder off badge a).

### 5. Les néons (x 58-68, no death) [4 s]

Two counters crossed one after the other from the archives, `r` then `s`, and a grille `J` open
only with `r` on and `s` off (`neon1&!neon2`). Crossing both, one click each, keeps them equal: an
even team ends at (off, off) and needs one more click on `r` (out over `s` and back: `s` twice, `r`
once); an odd team ends at (on, on) and needs one more on `s`. The "aha" is the count again, a step
further: which switch, depending on how many we are. A wrong click is mended by the next ones
(recovery "the néons' wrong counter"). The grille is only ever open while a body stands between the
two counters, so the team is never split by it.

### 6. La réserve (x 27-57, deadly) [5 s]

Three floors over a deadly pit, right to left: `v` (A), `z` (in the dark of `t`), `x` (B). The team
arrives in B: the light off (`t`), A (switch block `k`), everyone onto `z`, B (switch block `f` over
it), across. Death: B with someone on `v`, or the light back on with someone on `z`. A run and jump
across the missing middle floor, even with B hit in the air, falls into the pit (shortcut, test).

### 7. L'issue de secours (x 25-32, deadly) [3 s]

A strip of spikes `E` out unless the light switch `q` before it is on. One click and only one: the
others jump over `q` (or cross it in one tight file) and cross the strip; Ruben, last, steps on
`q`, then off it (leaving changes nothing). A second arrival puts the strip out on whoever is on it
(test). The counting lessons of beats 1, 2 and 5, now deadly. The bots: front first, each jumps
over `q` into the room before the strip, Ruben steps on, everyone crosses.

### 8. Le portique (x 2-24, deadly) [7 s]

Three strips (`P`, `Q`, `R`) out together for the first half of every 3 s, two islands between
them (three fit on each). A strip can't be hopped in the 2-high corridor, and two strips plus an
island are longer than a rope link: the team crosses like a caterpillar, at most one stage per
open window, neighbours never more than one stage apart. F0, with the key, opens the door.

## Variants by team size

| | 2 | 3 | 4 | 5 |
|---|---|---|---|---|
| Portillon's bridge | `G` (`!compte`) | `H` (`compte`) | `G` | `H` |
| Alcove | Ruben alone | F1 front, R | F1, F2 (hits `w`), R | F1, F2, F3, R |
| Pocket (badge b) | F0 (`B`, need 1) | R | R | R |
| Badge a / light `N` | R, under the pocket | F0 / F1 | F1 / F2 | F2 / F3 |
| Néons' extra click | `r` | `s` | `r` | `s` |
| Bot time | 47.6 s | 56.7 s | 65.3 s | 68.5 s |

## Shortcuts closed (`shortcuts`, each fails in its ATTEMPT phase at 2-5 players)

- "a tower over the hall's wall, lights on".
- "the portillon's bridge without counting": one click each, then onto the bridge.
- "the heavy switch's gate after one click".
- "a jump from L2 into the reading room".
- "into the room in the dark".
- "into the pocket with the light on".
- "the far badge from one link away".
- "the néons' grille without counting".
- "the réserve's gap in one jump" (with B hit mid-air).
- "the portique at a run".

## Accepted

- **A five-high tower at the staircase's rim end, 5 players only.** In B with the light on, a
  five-high tower on the rim's end (top 17) gets its top into the reading room's mouth (feet 10.4,
  the mouth's floor top 11), skipping the first climber's light-switch-light. It can't be built
  from the floor (a fifth can't jump onto a 3.6-high head): two riders must board from the alcove's
  front after someone set B from the alcove and came back down; the four others still climb the
  staircase the followers' way. Closing it needs a different rim (the mouth is 6 over it and the
  rope forbids raising it).
- **A tight file over a switch is one click** (see "A note on counting"): it can set a count or
  cross the emergency switch safely. It is a way of counting, not round it.
- Climbing from the alcove (beat 3): the same three changes.

## Deadly moments

Three, all after the archives: the réserve (B or the light at the wrong time, the pit), the
emergency strip (a second click), the portique (the spikes, the rope dragging). The first five
beats can't kill.

## Ruben's moment

The heavy switch (only his weight clicks it alone). At 2 players he works the staircase alone from
the alcove, then the archive's light switch and badge from the tunnel. From 3 players he is badge
b, locked in the pocket by his team's light until they switch it off again. He is first over the
portillon's counter, last over the néons' and the one on the emergency switch.

## Communication moments

« Combien on est ? » at the portillon; « Ruben, recule ! » at the heavy switch; « Éteins ! …
Change ! … Rallume ! » on the staircase; « rallume, je suis dedans ! » in the archives; « passe la
clé »; « tout le monde sur le milieu ? » in the réserve; « personne sur l'interrupteur ! » at the
emergency strip; « go ! » at each window of the portique.

## Recoveries (`recoveries`, each finishes at 2-5 players)

- "into the portillon's pit": the front one walks onto the missing bridge; the rope holds him on the
  pit's top step, the others give him slack and he jumps back out; the count is done again (50.6 /
  56.7 / 65.3 / 71.5 s).
- "the switch block before the light" (50.6 / 56.7 / 65.3 / 71.5 s).
- "into the key's alcove" (50.6 / 56.7 / 65.3 / 68.5 s).
- "the néons' wrong counter": the other counter first, then clicks until the grille opens (47.6 /
  56.7 / 65.3 / 68.5 s; the portique's windows absorb the delay).

## Probes

- Idle teams: the solution stopped after each of its phases (49 to 91 points at 2-5 players), then
  nobody touches anything for 30 s: no death, nothing still moving.
- Towers: hall chimney (none reaches the corridor). Portillon's pit: 4- and 5-high towers placed at
  every base x of its floor and steps, leaning, steering at several times: none reaches the far
  floor (a first version, 6 wide with a 2-high corridor over it, let a 5-tower on its lowest step
  out; widened and given a crawl). The néons first had a 3-deep pit: even a 2-tower got out of it,
  so it became a grille. Staircase rim end: see "Accepted".
- Jumps: over the réserve's missing middle floor, over a portique strip while it is out: death at
  every take-off point tried.
- Light switches: the bots cross counters one at a time and wait for a switch to be free before a
  new press; a friend left standing on a switch keeps it pressed (the waiting spots are clear of
  them, the réserve's switch is one cell wide).

## Open issues

- **Bot time at 2 players is 47.6 s, under the 60-70 s asked** (it was 35.9 s). Three new beats
  (the portillon, the heavy switch, the néons) and the emergency strip added about 12 s of perfect
  play; each is a few presses for a bot that already knows the count. The map is at 98 of the 100
  allowed columns; another beat would have to go up (more rows).
- The 5-player tower at the staircase's rim end (above).
