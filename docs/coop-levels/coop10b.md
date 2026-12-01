# coop10b · Soutenance 2/3 · Les questions du jury

> « Euh… c'est une bonne question. »

Files: `packages/shared/src/coop/levels/coop10b.ts` (the level),
`packages/shared/src/coop/levels/coop10b.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coop10bJury.test.ts` (the pan options `hover`, `speed`, `stop` and `cap`,
the seesaw option `sink`, the balance and the question at 2-5 players).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop10b`.

## Idea

The second part of the finale puts the weights in the spotlight: the patterns of levels 3 to 5
(Ruben pushes like two, Ruben weighs 2, the pulley, the catapult) chained, one per question of the
jury, each question written on the wall. 1) « Il pèse combien, votre projet ? »: Ruben pushes the
project (a crate of 2) onto a balance pan; the other pan rises into a bridge. 2) « Et Ruben, il passe
comment ? »: Ruben weighs exactly the project's 2; alone on the bridge he ties it and drops into the
pit, so a friend stands on the project (3 against 2) while Ruben crosses. The bridge counts at most
Ruben's 2 (pan `cap`): the friends crowding onto it behind him never tie it while that friend stays
on the project. 3) « Ça vole haut, votre
projet ? »: the jury's heavy question falls onto a seesaw and throws Ruben onto the jury's desk; he
hauls the others up. The question is a guided bar: 1.5 s after it dropped it is back on its shelf
and the switch re-armed, so a miss is a retry, never a restart. Nothing killed in this level until
2026-12-01; since then two traps in the desk room (see "Traps (2026-12-01)"): spikes on the
pillar's top punish Ruben steering the wrong way, the jury's lamp punishes a full jump at the step
before the door.

## Map

27 x 23. Rows are y (top 0), x left to right; "top 13" means feet at y 13.

```
          11111111112222222
012345678901234567890123456
###########################   0
###############.........###   1
###############.........###   2
###############.........###   3
###############.........###   4
########..vvvvv.........###   5
########................###   6
########.D.............^###   7
########.D.##.......K..#c##   8
###########..#########.#h##   9
#.......p....#########.#.##  10
#.......p....###.....k.#.##  11
#.S.....p...|..........#.##  12
###########l#...######www##  13
###########.#...###########  14
###########.#...###########  15
###########.#...###########  16
###########.#rrr###########  17
###########################  18
###########################  19
###########################  20
###########################  21
###########################  22
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| — | start room | x 1-12, floor top 13, 3 high (ceiling at y 10) | |
| `p` | crate « Projet » (1x3) | x 8, rows 10-12: it fills the room's height | need 2, weight 2 |
| `l` | pan l | x 11, row 13 (in the room's floor) | balance `jury`, step 4, travel 4, `hover` |
| — | the project's column | x 11-12, rows 9-12: 4 high (ceiling at y 9, the step on the desk above it) | the risen project (top 10.5) can be stood on from the floor between the pans |
| `\|` | crate stop | x 12, row 12 | the project ends on pan l |
| `r` | pan r, the bridge | x 13-15, row 17 (the bottom of its pit) | balance `jury`, step 4, travel 4, `speed` 20, `hover`, `stop` 0.5 (dropped, its top is at 16.5: the pit is 3.5 deep), `cap` 2 (it counts at most Ruben's weight) |
| — | crawl | x 13-15 over pan r: 1 high (ceiling at y 12); x 16-20: 2 high (ceiling at y 11) | floor top 13 |
| `k` | switch | x 21, row 11: the ceiling of the mouth (x 21, 1 high) | swaps shelves A/B, `perJump` |
| `w` | seesaw | x 22-24, row 13: pad A x 22 (under Ruben's shaft), cap x 23 (under the pillar), pad B x 24 | travel 0.2, `sink` 0.45: pad A level 13.45, down 13.65, raised 13.25 |
| — | Ruben's shaft | x 22, rows 9-12, open above (the desk room) | |
| — | pillar | x 23, rows 8-12 | |
| `h` | shelf A | x 24, row 9: the top of pad B's shaft (x 24, rows 10-12) | group A |
| `c` | crate, the question | x 24, row 8, on `h`, in a closed niche (the pillar's top x 23 row 8, wall over it) | need 6, weight 10, `rack` (after 1.5 s) |
| — | the jury's desk | x 8-21, top 9; the room over it rows 1-8, x 8-23; a 1-high step at x 11-12 (top 8, the lid of the project's column) | |
| `K` | key | x 20, row 8 | |
| `^` | floor spikes (trap) | x 23, row 7: on the pillar's top (top 8), the 1-wide ledge right of Ruben's shaft | not solid, kill in the bottom 0.45 of the cell |
| — | the jury's lamp (trap) | x 8-14, rows 1-4: a block hung from the desk room's ceiling over the step | solid |
| `v` | spikes under the lamp (trap) | x 10-14, row 5 | `spikes`, dir down: strip 5-5.45 (3.55 over the desk, 2.55 over the step) |
| `D` | door | x 9, rows 7-8 | |

Signs (French): over the start room « Question 1 : » « il pèse combien, votre projet ? », under its
floor « Ruben pousse comme deux » and, beside pan r's pit, « Question 2 : » « et Ruben, il passe
comment ? » « Ruben pèse autant que le projet » « Dans le tunnel : Ruben devant », and under pan r's
pit « Tombés avec Ruben ? / Grimpez sur sa tête ! »; in the jury's
room « Question 3 : ça vole haut ? » (moved right of the lamp on 2026-12-01) and « Raté ? Le jury
repose la question. », on the lamp « Lampe du jury : / pas de grand saut ! » and over the pillar's top
« À droite ? Ça pique ! »; under the crawl, right of the pit, « Au bout : saute dans le bloc /
quand Ruben dit « Vas-y ! » / puis ne bouge plus » and « Ruben : pas de saut, tiens ← ». The pans
are drawn without the beam and ropes of La Salle's pulley (they are set in floors, under ceilings):
each shows its weight counter (pan r's reads « 2 max » when it carries more than it counts).

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Ruben spawns on the
right of the line, next to the project; "his neighbour" is the last friend (F0 at 2 players).

### 1. « Il pèse combien, votre projet ? » (x 1-12, no death)

The project fills the room's height: nobody gets past it. Ruben pushes it alone (he pushes like two;
a friend alone cannot) to the crate stop: it lands on pan l, which sinks 4 at once (2 against 0);
pan r rises 4 from the bottom of its pit, flush with the floor. The project's top is then a 1-deep
notch in the floor (top 14). From 3 players two friends can push it too.

### 2. « Et Ruben, il passe comment ? » (x 11-20, no death)

F0, the far end of the chain, climbs onto the line's heads and walks over them into the notch, onto
the project: pan l carries 3. Ruben hops over F0 and crosses pan r first (2 against 3: the bridge
holds), the others follow in chain order, each within a leash of the one behind; F0 walks off the
project last (up to 4 players; at 5 the bots keep F0 on the project until Ruben has gone down to pad
A: F0 would otherwise share pan r with F1, the rope pulling him on, and tie the project). The queue
in the crawl is the chain, Ruben at the front; the crawl's 2-high stretch (x 16-20, 5 cells) is where
a friend who crossed first hops back over Ruben.

- Ruben alone on pan r (nobody on the project) ties it: the pan drops 3.5 at 20 cells/s onto its
  stop and the project rises back into its column (top 10.5). Ruben cannot jump out of the 3.5-deep
  pit (apex 13.5, the floor at 13) nor hop it while it sinks (it is gone under him). The friends walk
  back and haul him out onto the floor between the pans (recovery).
- **Two bodies on the bridge** (wave D2b, the skeptic's finding): the bridge counts at most 2
  (`cap`), so with F0 on the project (3) the friends who step onto it behind Ruben, waiting or
  crowding, never tie it: they cross after him (the queue in the crawl is still the chain if they
  keep their order). Only the counterweight leaving drops it: F0 walking off the project while
  Ruben is still on the bridge (at 2 players F0 is the one following him). Then whoever falls in
  with Ruben climbs out by his head: the stop leaves the pit 3.5 deep, so a friend on Ruben's head
  jumps up to the crawl's ceiling (feet 12.9, over the lip at 13), and out (recoveries). Without the
  stop the pit was 4 deep and that jump peaked 0.1 under the lip: a soft lock.
- **The project's column** (x 11-12 is 4 high, the step on the desk above it): the risen project's
  top is 2.5 over the floor between the pans, so whoever stands there jumps back onto it, pan l
  weighs 3 again, and the bridge comes back up with whatever is on it (it counts at most 2). In the
  3-high room the risen project filled the room and shut the floor between the pans in. A friend
  whose rope neighbour is still in the pit cannot climb onto it (the rope is too short), so at 2
  players F0 gets out forward instead (recovery).
- **A friend landing on Ruben's head as the bridge rises** (wave D3, the skeptic's finding): in the
  pit, Ruben with a friend on his head counts 2 (`cap`), so F0 back on the project raises the stack
  at 20 cells/s. The friend's landing on Ruben's head during the rise (the sign's advice, while F0
  jumps back onto the project) used to leave Ruben inside the pan, which then rose through him: he
  fell to the pit's floor (18) and the bridge closed over him at 13. The engine now carries a rising
  pan's pile up before anyone's own move (below): the pan carries Ruben and
  the friend up until the friend's head meets the crawl's ceiling (Ruben's feet 13.8, the friend's
  12.9), and stops there. The friend walks off his head into the crawl (the 1-high crawl fits him),
  pan r then carries only Ruben's 2 against 3 and comes up flush: the plan goes on.
- Pan r counts a body in the air just over it (`hover`): hopping on the tied pan, or hanging from
  the rope over it, does not let the project lift it under him (without the option Ruben climbed out
  of the pit by hopping on the spot).
- A friend alone on pan r weighs 1 against the project's 2: the bridge holds him. So a friend can
  cross before Ruben (see recoveries).

### 3. « Ça vole haut, votre projet ? » (x 21-24; since 2026-12-01 the spikes on the pillar's top)

Ruben walks out of the mouth and steps down 0.45 onto pad A; the pillar stops him over it. He cannot
walk back (a 0.65 step up into a 1-high mouth). His neighbour takes the mouth, under the switch.
Ruben says « Vas-y ! »: the neighbour jumps into the switch, shelf A goes, the question falls 3.5 onto
pad B and throws Ruben up his shaft (8, the most a catapult gives). The rope to the neighbour stops
the flight with Ruben's feet at 7.90-7.97 (the desk's top is 9); Ruben, holding left, lands on the
desk by the key and takes it.

- On pad A Ruben's head (12.75) is over the mouth's floor (13): the neighbour beside him is blocked
  sideways, standing or hopping (his hop only rises 0.1, into the switch), so he never overhangs
  Ruben's shaft. The first map had the pad 2.75 under the mouth: a neighbour at the mouth's edge
  overhung the shaft by up to 0.4 and stopped Ruben's flight with his feet.
- The question weighs 10 (need 6): Ruben falling back onto pad A after a miss bounces it 1.5 at
  most, and the pad it lands on has risen 0.4 meanwhile: it never fires again (no endless seesaw).
- The question is a guided bar (crate `rack`, after 1.5 s): 1.5 s after it left its shelf, wherever
  it is, it is back on it and the switch is re-armed (the shelves swap back to A), the switch then
  answering after its usual 0.3 s cooldown (the seesaw it pushed down tilts back meanwhile, so a
  press the moment it is back still finds pad A down under Ruben). Claude says « Le jury repose sa
  question : on réessaie ! » (before the key). So every miss is a retry of a few seconds: Ruben not
  steering, steering late, jumping on « Vas-y ! », a hop into the switch before Ruben is on pad A
  (his own in the mouth, or the friend behind him), the hitter walking back at 2 players, Ruben
  stopping on the mouth's edge. Its home is a closed niche, so nobody can fall into pad B's shaft
  while it is away and be shut in under it.
- The switch is `perJump`: a body that hit it hits it again only after standing on something. A
  friend left hanging at the mouth's exit on the rope (a haul out of the mouth stopped halfway, the
  open wall bob) bobs with his head against it; without the option he hit it every cooldown and the
  question dropped and came back for ever (random play, 2 of 1120 runs).
- Raised, pad A is 0.25 under the mouth's floor: the friends walk onto it from the mouth.

### 4. The haul and the door (since 2026-12-01 under the jury's lamp)

Ruben walks left on the desk and hauls his neighbour out of the mouth and up the shaft, then the two
of them the next one, ..., F0 last; everyone through the door at the desk's far end. The desk behind
the shaft's lip is 9 cells flat and free up to the step over the project's column (x 13-21; the rule
asks 5.5 + 0.8 x (players - 2), 7.9 at 5); the step (1 high) is hopped on the way to the door. A
friend hauled out of the mouth usually grazes the switch with his head: the question may drop again
(onto an empty pad, or under a friend standing on pad A, who is thrown up the shaft: harmless) and is
back 1.5 s later.

### Bot times (checker)

| Players | Total | Beat 1 | Beat 2 | Beat 3 | Haul + door |
|---|---|---|---|---|---|
| 2 | 11.2 s | 2.3 s | 3.7 s | 1.5 s | 3.7 s |
| 3 | 14.1 s | 2.1 s | 4.8 s | 1.5 s | 5.5 s |
| 4 | 15.9 s | 2.0 s | 5.0 s | 1.5 s | 7.3 s |
| 5 | 17.9 s | 1.8 s | 4.0 s | 2.8 s | 9.4 s |

(About 0.7 s more than before wave D2b: the hop over F0 now rises in the project's column, and the
way to the door hops the step over it.)

The 2-player run is far inside the 90 s rule. Humans who know the level should take about 40-50 s
(the climb over the heads, the crossing in order, the countdown, three or four hauls).

## Heights, windows and margins

| What | Value | Margin |
|---|---|---|
| Out of pan r's pit alone (dropped, pan on its stop at 16.5) | jump apex 13.5, floor 13 | 0.5 short |
| A friend on Ruben's head in the pit | apex 12.6, held by the crawl's ceiling at feet 12.9 | 0.1 over the lip: out (4 deep, before the stop: 13.1, 0.1 short) |
| Onto the risen project from the floor between the pans | its top 10.5, jump apex 10.0 | 0.5 |
| Friends crowding the bridge behind Ruben, F0 on the project | the bridge counts min(load, 2) = 2 against 3 | never ties |
| Ruben's flight (rope-capped) | feet 7.97 (2-5 players) | 1.03 over the desk (9) |
| Ruben's own jump from pad A | down 13.65 → 10.65; raised 13.25 → 10.25 | 1.65 / 1.25 short of the desk |
| A friend on Ruben's head on raised pad A (only reachable mid-air, after a miss) | 9.35 | 0.35 short |
| Coyote jump from the mouth | apex 10 | 1.0 short |
| Haul run-out on the desk | 9 cells (to the step) | 7.9 asked at 5 players |
| 2 players, F0 hauling Ruben forward out of pan r's pit | Ruben out after 3.75 s of →, F0 still in the mouth (pad A starts at x 22) | F0 never pinned on pad A |
| Longest link, bot runs | 5.400 (the stop, during the hauls) | never past it |

Timed press (`c10b/fix/shot4.mts`, the hitter right behind Ruben, every 0.05 s). These are the
windows of a *first-time* shot; outside them the shot is a miss and the question comes back 1.5 s
later (below, "Probes"):

- The neighbour may jump into the switch from 0.2 s before Ruben is fully on pad A (he can reach the
  switch from right behind Ruben, 0.05 under it) to any time after (swept to +1 s; Ruben waits on the
  pad forever): a press a few steps early or late lands Ruben on the desk at 2-5 players.
- Ruben steering: holding left from before the launch (on the pad, pressing left does nothing) up
  to 0.35 s after it lands him; starting at 0.4 s or later he drops back past the desk's edge.
- At 2 players the neighbour must stand still for 0.4 s after his jump: walking back left at once
  pulls Ruben's flight down (peak 9.33-10.95, a miss); from 0.5 s on it is harmless. From 3 players
  the friend behind him blocks him for the first 0.25 s; since the shove (2026-11-30) he then shoves
  that friend (1 against 1) and walks back after all, so the protection is only those 0.25 s. The sign
  says « puis ne bouge plus ».
- Ruben must be on the pad, not on the mouth's edge: releasing right at x ≤ 22.2 (his centre) leaves
  him on the mouth's floor, 0.45 over the pad, and the question then throws nobody (a miss). It is
  visible (he has not stepped down), and the pillar stops a Ruben who keeps walking.

## Variants by team size

None in the map. At 2 players F0 is both the counterweight on the project and the one who jumps into
the switch; from 3 players two friends can push the project (Ruben pushes it anyway: he is next to
it) and the far end of the chain stands on it; at 5 players F0 crosses after Ruben has gone down to
pad A.

## Shortcuts

Closed (each is an ATTEMPT in `coop10b.solution.ts`, failing at 2-5 players):

- « Ruben hops across pan r with only the project on pan l »: the tied pan drops at 20 cells/s and
  counts him in the air over it (`hover`): he never reaches the crawl.
- « Ruben runs across pan r and hops into the crawl »: the 3-wide pan is gone under him before its
  far end, and the 1-high crawl over it stops the jump's rise.
- « a tower on pad A to the jury's desk »: nobody gets onto Ruben's head on the pad (0.25 over the
  mouth's floor, a 1-high mouth); a hop in the mouth only rises into the switch (which now drops a
  question that comes back: the tower still never forms).
- « a coyote jump from the mouth to the desk »: apex 10, the desk at 9.
- « Ruben steers right at the top of his flight » (trap, 2026-12-01): he lands on the pillar's top
  and dies on its spikes (22.7, 7.5).
- « a full jump onto the step under the jury's lamp » (trap, 2026-12-01): the team closed up behind
  him, Ruben runs left and takes the step with a full jump; his head meets the lamp's spikes (12.6,
  5.8).

Checked with the wave D2b changes (no new ATTEMPT needed): the project's column has a solid lid (the
step on the desk), so the risen project or a stack on the floor between the pans reaches nothing new
(the crawl over pan r is closed above, x 13 rows 9-11); its 4 high stretch only joins the start room
and the floor between the pans, which the risen project already separated. The bridge's `cap` only
makes it hold more (never less) than without it, and its `stop` only makes the pit shallower for
two bodies: Ruben alone still drops 3.5 and stays 0.5 under the lip.

Accepted:

- **A friend crosses before Ruben, and at 2 players the forward haul** (the skeptic's fourth
  finding, wave D2: real, kept). A friend alone holds the bridge, and it must: at 2 players the last
  one across is F0 alone on pan r, after Ruben. So a friend can always cross first. At 2 players
  Ruben then steps on the bridge with nobody on the project, drops into the pit, and F0, beyond it,
  walks on and hauls him out forward (the rope pattern of the first levels); F0, in front, takes pad
  A, Ruben jumps into the switch and F0 flies, then hauls Ruben up (14.2 s against the plan's 10.5).
  It answers « et Ruben, il passe comment ? » with the rope instead of the counterweight. Closing it
  would leave Ruben in the pit with nobody behind him to haul him back: a restart, the very thing the
  first finding asks to remove; the sign « Dans le tunnel : Ruben devant » points to the plan
  instead. Since the crawl's 2-high stretch is 5 cells long (it was 3), the forward haul has Ruben
  out after 3.75 s of → with F0 still in the mouth: F0 is never pinned against the pillar on pad A,
  so stopping anywhere leaves everyone at rest (the skeptic's second finding: with the old map a stop
  between 2.5 and 3.5 s left Ruben bobbing for ever under the far lip). Test: `coop10bJury.test.ts`
  (« hauled forward out of pan r's pit »: → held 1-6 s in 0.25 s steps, then 20 s idle). At 3-5
  players the far end of the chain cannot follow (the bridge is down): the team puts the queue back
  in chain order in the 2-high stretch (recovery), or a friend flies (below).
- **A friend flies instead of Ruben**: whoever stands on pad A is thrown the same way (the rope caps
  any flight at the same height). At 2 players it is the recovery above. From 3 players, when the
  queue was never put back in order (the skeptic's third finding), a friend at the front flies, takes
  the key, and hauling Ruben up the shaft from there jams (his other link drags the next friend into
  the mouth under Ruben). The question comes back instead: Ruben walks onto pad A, the next friend
  takes the mouth, jumps into the switch, and Ruben is thrown onto the desk too (recovery « a friend
  flies first and the team never reorders », 13.5 / 18.7 / 21.0 s at 3 / 4 / 5 players).
- **A friend on Ruben's head in pan r's pit** (since wave D2b, the stop): with Ruben dropped (nobody
  on the project), a friend who jumps in after him climbs onto his head and out forward, and hauls
  him out forward: the 2-player forward haul above, at any size, with the queue then out of order
  (recoveries above). It is the way out of the counterweight leaving early, so it must exist; it is
  slower than the counterweight and ends with the friends in front of Ruben.

## Recoveries (played to the end at 2-5 players)

- « F0 walks off the project behind Ruben (2 players): both drop, F0 climbs out by Ruben's head and
  hauls him out forward » (wave D2b, the skeptic's finding): Ruben stops on the bridge, F0 walks off
  the project after him; the bridge drops with both (2 against 2) and F0 falls in on Ruben. Ruben
  stands by the pit's far wall, F0 climbs onto his head, jumps out into the crawl and hauls him out
  forward, then the friend's flight (above): 16.0 s. (Back onto the project is out of reach for F0
  there: his rope to Ruben in the pit is too short.) At 3-5 players this name plays the next one.
- « F0 hops off the project while Ruben is on the bridge (3-5 players): F0 jumps back onto it » (wave
  D2b): Ruben waits on the bridge, his neighbour queued on the floor between the pans, the others
  behind the notch; F0 hops off the project onto the neighbour's head: the bridge drops with Ruben,
  the project rises into its column. F0 jumps back onto it from his friend's head: pan l carries 3,
  the bridge comes back up with Ruben and the crossing goes on as planned (15.7 / 18.1 / 20.5 s at
  3 / 4 / 5 players; at 2 players this name plays the previous one).
- « Ruben steps onto pan r before anyone stands on the project »: the pan drops with him, the
  project rises back; the friends walk back and haul him out of the pit onto the floor between the
  pans, the project sinks into its notch again, F0 gets onto it, the crossing as planned (15.5 /
  19.0 / 21.5 / 23.4 s).
- « a friend crosses before Ruben (at 2 players Ruben then drops into the pit) »: at 2 players the
  forward haul and the friend's flight (above); from 3 players, F0 on the project as planned,
  Ruben's neighbour hops over him and crosses first; Ruben follows him past pan r into the 2-high
  stretch, the next one in the chain steps onto pan r behind him (at 3 players F0 himself, off the
  project), and the neighbour hops back over Ruben (and steps down behind him if he landed on his
  head): the queue is in chain order again and the plan goes on (14.3 / 14.5 / 19.6 / 21.8 s).
- « a friend flies first and the team never reorders (3-5 players): the question comes back for
  Ruben » (above; at 2 players the same as the previous one): 14.3 / 14.0 / 19.2 / 21.5 s.
- « Ruben misses the desk: the question comes back, the shot again »: Ruben does not steer and falls
  back onto pad A; the question bounces under 1.5; 1.5 s after it dropped it is back on its shelf,
  the switch re-armed; the neighbour, still in the mouth, jumps into it again (13.0 / 15.9 / 17.7 /
  19.8 s, 1.8 s more than the plan).
- « Ruben hops in the mouth: the question falls early and comes back » (13.4 / 16.3 / 18.1 / 20.1 s).
- « Ruben jumps on « Vas-y ! »: the question throws nobody and comes back » (13.0 / 15.9 / 17.7 /
  19.8 s).
- Crowded pits (probe, not a scripted recovery: `c10b/fix3/fwdesc.mts`): F0 leaving the project
  early while everyone holds → behind Ruben (Ruben pausing 0 / 0.5 / 1 s on the bridge, the others
  starting at once or 0.3 s later, F0 leaving 0.2-1.2 s in) drops the bridge in 22 / 17 / 17 / 12 of
  24 timings at 2 / 3 / 4 / 5 players, with up to four bodies stacked in the pit. From every one of
  those 68 poses « everyone out forward » (Ruben by the far wall; the highest friend in the pit holds
  → and jumps when blocked, onto Ruben's head and out; the friends out hold → and so haul Ruben out
  forward) has everyone out of the pit and the bridge back up in 3.7-6.2 s, 0 deaths, longest link
  5.41, still so after 10 s idle. The team is then in the crawl with friends in front of Ruben: the
  recoveries above (the reorder in the 2-high stretch, or a friend flies) take it from there.

## Deadly moments

Two since 2026-12-01 (none before), both in the desk room: the spikes on the pillar's top (Ruben, or
a friend thrown by the question, steering right at the top of the flight) and the spikes under the
jury's lamp (a full jump at the step before the door). Beats 1 and 2 still kill nothing: no saw, no
deadly pit; the pit under pan r is 3.5 deep with the pan on its stop; the shafts end on the seesaw.

## Traps (2026-12-01)

Dorian asked for traps on every level from 5 on. Beats 1 and 2 (the project, the balance, the
crawl, pan r's pit) are packed with recoveries that drop Ruben and friends into pits and haul them
out, and the crawl is 1-2 high (a 1-cell spike there cannot be jumped: the head bonks after 1.1 of
rise), so both traps are in the desk room, the level's last part. Proof scripts: `traps/` in the
session scratchpad (`lampwin.mts`, `lampmargin.mts`, `idle.mts`, `all.mts`).

| Trap | Where | What it punishes | Why it is fair |
|---|---|---|---|
| Spikes on the pillar's top (`^`) | (23, 7): the 1-wide ledge (top 8) between Ruben's shaft and the right wall | Ruben (or a friend thrown by the question) steering → at the top of the flight: his feet clear the pillar's top by 0.1, he drifts onto it and dies. Before, he only landed there. The sign under the seesaw already says « tiens ← » | not steering, he flies straight up against the pillar and passes it 0.14 clear (the « miss » recovery), steering ← (the plan) 0.32 clear; the rope to the mouth pulls left; visible from pad A, sign « À droite ? Ça pique ! » over it |
| The jury's lamp (`v` under a hung block) | spikes x 10-14 row 5 (strip 5-5.45), under a block x 8-14 rows 1-4, over the step (x 11-12, top 8) on the way to the door | a full jump at the step: from the desk a jump held 0.3 s or more (36+ steps) dies, 0.25 s or less (up to 30 steps) climbs the step, at 2 and 5 players, taking off anywhere from x 13.8 to 15.4 (`lampwin.mts`); from the step itself any jump over 1.75 high | walking under it leaves 2.65 (on the step 1.65); the 1-high step needs only a hop (a tap rises 1.0, the bots' 15-step hop 2.1: 0.62 under the strip, `lampmargin.mts`); nobody needs to jump at the door (walk off the step to it); a shove is sideways, never up into it; sign « Lampe du jury : / pas de grand saut ! » on the lamp |

Rules checked:

- Deadly moments: 2 (none before). Bot times unchanged: 11.2 / 14.1 / 15.9 / 17.9 s at 2 / 3 / 4 / 5
  players; recoveries within 0.1 s of before.
- Idle safety (`idle.mts`): the solution and every recovery cut at every phase boundary and 0.3 s
  into every phase, then 30 s idle: 1142 poses at 2-5 players, no death.
- No queue at a trap: the queue to the door waits on the desk and the step under the lamp, which
  only kills upwards; the hauls run on the desk at floor height; nobody is parked on the pillar's top.
- The haul run-out on the desk (9 flat cells) and the flight are unchanged (the lamp is over x 8-14,
  rows 1-5; the flight peaks at feet 7.9 over x 22).

Bots: `go` (coop10b.solution.ts) hops 15 steps of jump on the desk instead of a full jump (the step
is 1 high); with the old full hop every size died at the step (« everyone over the step and through
the door »: Ruben at (12.2, 5.8)). No other change: Ruben never steered right and nobody walks onto
the pillar's top.

New shortcuts (in `shortcuts`, failing by a death in their ATTEMPT phase at 2-5 players): « Ruben
steers right at the top of his flight » and « a full jump onto the step under the jury's lamp »
(above, "Shortcuts").

Concerns: a human Ruben who holds → on pad A (to stay against the pillar) and keeps holding it when
thrown now dies where he used to land on the ledge; the sign says « tiens ← », and it is the point of
the trap, but it is the likeliest new death. The lamp is the last thing before the door: a death
there restarts the whole level. A friend standing on another's head near the step and jumping dies
too (a 2-tower's top under the lamp).

## Ruben's active moment

Three: he pushes the project alone (« Ruben pousse comme deux »); his weight is the question of beat
2 (he ties the project, so someone else must add 1); and he is the one thrown by the question onto
the desk, where he takes the key and hauls everyone up (1.2 cells/s is his haul when hanging, but
here he hauls the others at their speed).

## Communication moment

« Vas-y ! »: Ruben, on pad A, tells his neighbour in the mouth to jump into the switch (signs under
the crawl and under the seesaw). Before it, beat 2's order: « F0, monte sur le projet ! » and
« Ruben d'abord ! ».

## Deviations from the plan, and why

- The plan's fiche gives only "Caisse, balance et bascule enchaînées (motifs connus)". The chain here
  is crate → balance → seesaw, one weight puzzle per question of the jury, the questions written on
  the walls.
- The question re-arms (wave D2, the skeptic's first finding): the first version let it fall once,
  a miss being a restart, and ordinary hurried play missed (Ruben's reflex jump on « Vas-y ! » in 7
  of 12 timings, a hop into the switch before Ruben is on pad A, the 2-player hitter stepping back).
  It is a guided bar like La Salle's barbell (coop09), back on its shelf 1.5 s after it dropped. It
  still weighs 10: a light question would bounce between the pads (with a weight of 1 to 3, Ruben
  falling back fires it again).
- Two bodies on the bridge (wave D2b, the skeptic's refutation): Ruben with a friend behind him on
  pan r weighed 3, the project and F0 3: the bridge dropped both 4 deep, and no way out was found
  (random escape 0 of 300 from every crowded pose; a friend on Ruben's head peaked 0.1 under the
  lip; anyone left on the floor between the pans was shut in by the risen project). The skeptic
  measured it in 64-72 of 72 timings when Ruben paused 0.5-1 s on the bridge at 3-5 players.
  Three changes: pan r counts at most 2 (`cap`), so those friends never tie it (0 of 64 timings, 3-5
  players, test); pan r stops 0.5 over its pit's bottom (`stop`), so a friend dropped in with Ruben
  climbs out by his head (test); and the project's column is 4 high, so from the floor between the
  pans one jumps back onto the risen project and the bridge comes back up. A 1-wide pan r (the
  skeptic's other proposal) does not hold Ruben: a 1-wide pit is hopped across in the 1-high crawl
  (airborne 0.06 s, 0.4 cells; the fully-on stretch of a 1-wide pan is 0.2).

- Sealed under the risen bridge (wave D3, the skeptic's refutation of D2b): Ruben in pan r's pit with
  a friend landing on his head while F0 jumped back onto the project ended under the bridge (seal
  sweep 39 of 592 at 3 players; random play from the drop poses 7 / 12 / 12 of 1020 / 1020 / 720 at
  3 / 4 / 5 players), escaped only by the same glitch in reverse (25 of 300): a restart in practice.
  The cause was the engine (a rising pan tunnelled through a body pushed into it), so the fix is the
  engine's, not the level's: the map, the pans' `stop` and `cap` and the sign are unchanged. The
  level-only routes (a gap under the stopped pan shorter than a body, a stack that cannot raise the
  pan) were not needed: the engine route left every other level's check identical.

## Engine and client changes (each with tests)

- **Pan option `speed`** (levelFormat.ts, props.ts): the balance's speed in cells/s (default
  `PROPS.panSpeed` 2.5; set on either pan, the faster wins). Pan r uses 20. Test: `coop10bJury.test.ts`
  ("`speed`").
- **Pan option `hover`** (levelFormat.ts, props.ts `hoverWeight`, `edgeWeight`): (1) a body in the air
  over the pan, feet at most `PROPS.moverWaitReach` (4) above its top, still weighs on it; (2) when
  something (a body or a crate, with what it carries) straddles the edge of the pan, or of a collider
  in the stack the pan carries, and a floor flush with that top, and counting it and not counting it
  would move the balance opposite ways (or one way and not at all), the balance holds where it is.
  Without (2) the straddler's support swapped between the pan and the floor every step: random play
  found endless pan dithers (a friend's toe over pan r with the project alone on pan l; the project
  pushed half onto pan l; a friend's toe over the notch while the project rose). The edge state is
  saved with the balance for `hover` pans only (other levels' snapshots are unchanged). Tests:
  `coop10bJury.test.ts` ("`hover`" for (1); "a straddled edge holds the balance" for (2), with the
  dither reproduced without the option).
- **Seesaw option `sink`** (levelFormat.ts, props.ts; client `thingLayout.ts` `seesawRestTop`,
  `seesawPose`, the fulcrum in `thingViews.ts`): the whole plank (pads and cap) rests `sink` (0 to 1)
  under its row's top, drawn there. A format problem when outside [0, 1). Tests: `coop10bJury.test.ts`
  ("seesaw `sink`"), `thingLayout.test.ts` ("a seesaw with `sink` is drawn that much lower").
- **Balance drawing** (client `thingLayout.ts` `balanceRig().open`, `thingViews.ts`): when terrain
  cuts the rope of both pans between the beam and the pan (pans set in floors under ceilings), no
  beam and no ropes are drawn, only the pans and their counters; the first screenshots had the ropes
  running through the desk. La Salle's pulley (one rope down a shaft beside a wall) is unchanged.
  Since wave D2b pan l's rope runs up the project's 4-high column, so the terrain cuts only pan r's:
  pan option `beam: false` (drawing only, levelFormat.ts) closes the rig explicitly. Test:
  `thingLayout.test.ts` ("pans set in a floor under a ceiling get no beam or ropes": closed with the
  option, open without it, every other level's balance still open).
- **Crate `rack` on a shelf** (props.ts `rackCrates`): a guided bar whose home rests on shelf cells
  waits until those cells are free, then swaps the shelves back to their group as it comes home (the
  switch that dropped it is re-armed) and gives the switch its cooldown (`PROPS.switchCooldown`).
  `rack.say`: Claude's line on the `rack` event before the key (client `CoopScene`; default the
  barbell's line). Tests: `coopProps.test.ts` ("a guided bar on a shelf": back on its shelf with the
  switch re-armed, twice; the cooldown; it waits while its shelf cell is taken), `coop10bJury.test.ts`
  (a miss re-arms; every fumble then a retry at 2-5 players).
- **Switch option `perJump`** (levelFormat.ts, props.ts `switchSpent`, saved only for levels with
  such a switch): a body that hit it hits it again only after standing on something.
- **Pan option `stop`** (wave D2b; levelFormat.ts, props.ts `BalanceState.lo/hi`): the lowest a pan
  goes, cells above its row's top; the balance's offset stays within it (pan r `stop` 0.5: offset
  0.5-4, so pan l never rises above 0.5 under its row either, and the level starts there). Test:
  `coop10bJury.test.ts` (« `stop` »: from the 2-player drop, F0 on Ruben's head jumps out with it,
  peaks 13.1 and stays in without it).
- **Pan option `cap`** (wave D2b; levelFormat.ts, props.ts `BalanceState.capL/capR`, client
  `thingViews.ts`): the most weight a pan counts (loadL/R still hold what it carries; the target and
  the straddled-edge test use min(cap, load)); its counter reads « 2 max » past it. Test:
  `coop10bJury.test.ts` (« `cap` »: 64 crowding timings at 3-5 players never tie the bridge with F0
  on the project; without the cap more than half do).
- Only coop10b uses these options: every other level's behaviour and snapshot is unchanged
  (`check-coop-level --all`, `check-level --all`, the golden test).
- **A rising pan or pad carries its pile up first** (wave D3; world.ts `carryRisingPiles`, `ownMove`,
  `preLifts`): the pile on the rising pad of a seesaw or the rising pan of a balance (bodies standing
  on it, directly or on bodies) goes up top first before anyone's own move, as the freight lift's
  does since 5ad7b73 (La montée); stepBody then carries each of them only by what its support did on
  top of that. Bodies step after the kinematic props, in index order: a friend over Ruben stepped
  first and moved into the room the pan had counted over Ruben's head (falling onto it; or, at 4
  players, walking off the crawl's floor edge over it), Ruben was carried only up to that friend's
  feet and left inside the pan, airborne, and the pan then rose through him (it skips a box it
  overlaps). The kin of 66f8011 (a need mover going up never leaves a body inside it) for seesaws and
  balances. Every level's `check-coop-level --all` block (coop01-coop10c, coop05's balance and
  seesaw, coop10a's lift included) and `check-level --all` are identical apart from ms timings. A
  first try that only counted a falling body where its next fall takes it (in the pan's room) fixed
  the landings but not the walk-off (2 of 80 in the second test below; the 4-player random-play
  case). Tests: `coopProps.test.ts` (« a pan going up never passes up through its rider when a
  friend lands on his head »: 60 drop heights, 48 through without the fix; « … when a friend walks
  off a ledge over his head »: 80 start steps, 23 through without the fix), `coop10bJury.test.ts`
  (« nobody sealed under the risen bridge »: the skeptic's 3-player seal sweep for F0 leaving at
  1.4 s, 111 cases, 13 sealed without the fix, 0 now).

## Probes

Scripts in the session scratchpad (`c10b/` for the first version, `c10b/fix/` for wave D2,
`c10b/fix3/` for wave D2b; the skeptic's own in `waveD2/coop10b/v/p/`), run from `packages/shared`
with `npx tsx <probe> <worktree root>`:

- Wave D3 (`waveD3/repair/probes/`, outputs in `waveD3/repair/out/`; the second skeptic's
  `seal.mts`, `rndseal.mts`, `sealesc.mts`, `stack.mts`, `tunnel.mts`, `hang.mts`, `under.mts` and
  the first skeptic's probes, re-run on the fixed tree): `seal.mts` (Ruben and his neighbour in the
  pit, the neighbour onto Ruben's head while F0 jumps back onto the project d s later): someone
  sealed under pan r 0 of 592 / 259 / 296 at 3 / 4 / 5 players (39 / 0 / 0 before). `rndseal.mts`
  (random play from every « F0 leaves too early » drop pose, 20 s + 5 s idle): someone under pan r
  0 of 1320 / 1020 / 1020 / 780 runs at 2 / 3 / 4 / 5 players (0 / 7 / 12 / 12 of 1320 / 1020 /
  1020 / 720 still under it at the end before; at 5 players one more drop pose now), 0 deaths. `sealesc.mts` is moot: its pose is no longer sealed (Ruben stands on
  pan r at 13.8 with the neighbour on his head under the crawl's ceiling, F0 on the project).
  `sealend.mts` (new): from every end pose of `seal.mts` with Ruben still in the pit, everyone but
  F0 holding → (hopping when blocked) has Ruben out or across in 586 of 586 at 3 players (the
  neighbour walks off his head into the crawl, the bridge comes up); random play 22 % of 10 x 20 s
  runs; at 5 players the probe's F0 never gets back onto the project (the bridge stays dropped,
  offset 0.5, Ruben and F3 in the pit): random play gets Ruben out in 45 %, the crowded-pit way
  out below (« everyone out forward ») applies. That 5-player pose is the same on db2b434 (random
  play 42 % there), so the fix neither made nor changed it. The first skeptic's probes give the same
  output as on db2b434, line for line: `crowd3` (drops 0 / 8 / 8 at 3, 0 / 2 / 2 at 4, 0 / 0 / 0
  at 5 players for a pause of 0 / 0.5 / 1 s), `nbstep`, `jam`, `tower3`, `escape` (2-player
  poses), `lock2`, `crowd2`, `sc` (the 4 shortcuts fail at 2-5 players, every recovery finishes,
  same times), `pitrec`, `shot` (the timed press: 77 cases per size, 0 deaths, no failed retry,
  longest link 5.40-5.42) and `rnd` (random play from every checkpoint, 300 runs each, then 30 s
  idle: 0 deaths, no link resting past 5.5, the question home; still moving 0 / 0 / 56 / 0 of
  2100 / 2100 / 2400 / 2400 at 2 / 3 / 4 / 5 players, all the known wall bob with a friend hanging in
  Ruben's shaft under the desk's lip, as before). `trace.mts` and `rndtrace.mts` print the two
  tunnelling steps (a landing; a friend walking off the crawl's floor edge over Ruben at 4 players).

- Wave D2b, the skeptic's probes on the new tree: `crowd3.mts` (everyone holds → behind Ruben, F0
  staying on the project, 72 timings per row): drops 0 / 8 / 8 at 3 players (Ruben pausing 0 / 0.5 /
  1 s), 0 / 2 / 2 at 4, 0 / 0 / 0 at 5, against 5-72 before; none of those drops starts with F0
  in the notch (F0 dragged off the project by the rope after a friend hopped past Ruben), and each
  ends with everyone across and the bridge up (at 4 players with a friend ahead of Ruben on pad A,
  which the probe counts as « below the floor »: 13.65). `nbstep.mts` (Ruben waits on the bridge,
  his neighbour steps on): no drop at 3-5 players (random escape 298-300 of 300 is then trivial).
  `crowd2.mts`: at 2 players F0 following Ruben off the project still drops both (d 0-0.5 s); at 3-5
  players nothing drops. `escape.mts` from the 2-player drops: random play gets out in 9-24 of 300
  (0 before), the scripted recovery always. `lock2.mts` tower jumps: out in 3-108 of 108 combos
  (0 before). `rnd.mts` (random play from every checkpoint of the plan and the recoveries, then 30 s
  idle; 1200 runs at 2-5): 0 deaths, the question home at every end, no pan or seesaw moving at the
  end, no link resting past 5.5, longest link during play 5.64; 6 runs still moving, all at 4
  players, the open wall bob (a friend hanging in Ruben's shaft with the haulers stopped on the desk,
  two of them with Ruben on the new step). `shot.mts` (the timed press, 77 cases per size): first
  shot or one retry every time, 0 deaths, longest link 5.42.
- `fix3/drops.mts` + `fix3/fwdesc.mts`: the crowded pits after F0 leaves early (recoveries, last
  item). Random play from them gets out rarely (mean 3-10 %, some poses 0 of 60): the way out is
  deliberate (onto Ruben's head, out forward), hence the sign under the pit.
- `fix3/rb2.mts`: from the 3-5 player « neighbour on the bridge » pose of the old map, the ways back
  by the start side (out of the pit onto the floor between the pans; the friends behind hauling).

- `fix/retry.mts` (wave D2): every skeptic fumble of the shot, then a retry once the question is
  back (`fix/retry.txt`). At 2-5 players: (a) Ruben hops in the mouth and waits 0.1-0.5 s, (b) the
  friend behind him hops while Ruben waits 0.1-1 s, (c) Ruben jumps from 0.3 s before to 0.3 s after
  the press, (d1) the hitter walks back at once, (d3) Ruben never steers: Ruben on the desk every
  time, 3.0-4.2 s after the fumble began (one retry each), no link past 5.18. Before the re-arm the
  skeptic's probes on the same tree gave a miss and a restart in each of these cases (reproduced:
  `waveD2/coop10b/mine/*.before.txt`).
- `fix/lip2.mts` (the skeptic's, wave D2): the 2-player forward haul paused after 1-6 s of →, then
  60 s idle: at rest every time (before: 2.5-3.5 s left Ruben bobbing under the far lip, motion
  0.85 over 2 s). The pit recovery with the friends walking back left: at rest every time.
- `fix/shot4.mts`: the first-shot windows (above), unchanged by the move 2 cells right.
- `fix/random2.mts 40 30`: random play (each bot holds random inputs for 2-9 s) from 7 checkpoints of
  the solution at 2-5 players, then 30 s idle: 1120 runs, 0 deaths, the question never away from its
  shelf at the end, no catapult in the last 5 s of any tail, no link past 5.5 at the end (longest
  during play 5.547). Still moving in the last 2 s: 10 runs, all the open wall bob with the hauler
  stopped (see "Open"): 6 a friend hanging in Ruben's shaft under the desk's lip, 2 a friend hanging
  at the mouth's exit (his head against the switch: with `perJump` it hits it once), 1 in the
  project's notch, 1 in the crawl. Before `perJump`, 2 runs had the question dropping and coming
  back for ever there.
- `fix/sw.mts`: switch hits, question drops and returns per phase of the solution and every
  recovery (one drop per shot; the hauled neighbour's head grazing the switch once).
- First version: `shot4.mts`, `random.mts` (above, numbers of that map).

## Open

- The wall bob (rope engine, open, not touched here) still shows in random play: a body left hanging
  under a lip with its anchor stopped (under pan r's lips with the anchor in the crawl, or a friend
  hauled halfway out of the mouth). No pose of the plan, of a recovery, or of the 2-player forward
  haul stopped at any time sits in it; it ends as soon as anyone moves.
- A seesaw's descending side can pass through a body (HANDOFF, La Salle): nothing can be under pad
  A or pad B here (solid under both).
