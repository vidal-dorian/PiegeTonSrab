# coop10b · Soutenance 2/3 · Les questions du jury

> « Euh… c'est une bonne question. »

Files: `packages/shared/src/coop/levels/coop10b.ts` (the level),
`packages/shared/src/coop/levels/coop10b.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coop10bJury.test.ts` (the pan options `hover` and `speed`, the seesaw option
`sink`, the balance and the question at 2-5 players).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop10b`.

## Idea

The second part of the finale puts the weights in the spotlight: the patterns of levels 3 to 5
(Ruben pushes like two, Ruben weighs 2, the pulley, the catapult) chained, one per question of the
jury, each question written on the wall. 1) « Il pèse combien, votre projet ? »: Ruben pushes the
project (a crate of 2) onto a balance pan; the other pan rises into a bridge. 2) « Et Ruben, il passe
comment ? »: Ruben weighs exactly the project's 2; alone on the bridge he ties it and drops into the
pit, so a friend stands on the project (3 against 2) while Ruben crosses. 3) « Ça vole haut, votre
projet ? »: the jury's heavy question falls onto a seesaw and throws Ruben onto the jury's desk; he
hauls the others up. The question is a guided bar: 1.5 s after it dropped it is back on its shelf
and the switch re-armed, so a miss is a retry, never a restart. Nothing kills in this level.

## Map

27 x 23. Rows are y (top 0), x left to right; "top 13" means feet at y 13.

```
          11111111112222222
012345678901234567890123456
###########################   0
########................###   1
########................###   2
########................###   3
########................###   4
########................###   5
########................###   6
########.D..............###   7
########.D..........K..#c##   8
######################.#h##   9
#.......p....#########.#.##  10
#.......p....###.....k.#.##  11
#.S.....p...|..........#.##  12
###########l#...######www##  13
###########.#...###########  14
###########.#...###########  15
###########.#...###########  16
###########.#rrr###########  17
#############...###########  18
#############...###########  19
#############...###########  20
#############...###########  21
###########################  22
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| — | start room | x 1-12, floor top 13, 3 high (ceiling at y 10) | |
| `p` | crate « Projet » (1x3) | x 8, rows 10-12: it fills the room's height | need 2, weight 2 |
| `l` | pan l | x 11, row 13 (in the room's floor) | balance `jury`, step 4, travel 4, `hover` |
| `\|` | crate stop | x 12, row 12 | the project ends on pan l |
| `r` | pan r, the bridge | x 13-15, row 17 (the bottom of a 4-deep pit) | balance `jury`, step 4, travel 4, `speed` 20, `hover` |
| — | crawl | x 13-15 over pan r: 1 high (ceiling at y 12); x 16-20: 2 high (ceiling at y 11) | floor top 13 |
| `k` | switch | x 21, row 11: the ceiling of the mouth (x 21, 1 high) | swaps shelves A/B, `perJump` |
| `w` | seesaw | x 22-24, row 13: pad A x 22 (under Ruben's shaft), cap x 23 (under the pillar), pad B x 24 | travel 0.2, `sink` 0.45: pad A level 13.45, down 13.65, raised 13.25 |
| — | Ruben's shaft | x 22, rows 9-12, open above (the desk room) | |
| — | pillar | x 23, rows 8-12 | |
| `h` | shelf A | x 24, row 9: the top of pad B's shaft (x 24, rows 10-12) | group A |
| `c` | crate, the question | x 24, row 8, on `h`, in a closed niche (the pillar's top x 23 row 8, wall over it) | need 6, weight 10, `rack` (after 1.5 s) |
| — | the jury's desk | x 8-21, top 9; the room over it rows 1-8, x 8-23 | |
| `K` | key | x 20, row 8 | |
| `D` | door | x 9, rows 7-8 | |

Signs (French): over the start room « Question 1 : » « il pèse combien, votre projet ? », under its
floor « Ruben pousse comme deux » and, beside pan r's pit, « Question 2 : » « et Ruben, il passe
comment ? » « Ruben pèse autant que le projet » « Dans le tunnel : Ruben devant »; in the jury's
room « Question 3 : ça vole haut ? » and « Raté ? Le jury repose la question. »; under the crawl, right of the pit, « Au bout : saute dans le bloc /
quand Ruben dit « Vas-y ! » / puis ne bouge plus » and « Ruben : pas de saut, tiens ← ». The pans
are drawn without the beam and ropes of La Salle's pulley (they are set in floors, under ceilings):
each shows its weight counter.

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

- Ruben alone on pan r (nobody on the project) ties it: the pan drops 4 at 20 cells/s and the
  project rises back to the room's ceiling. Ruben cannot jump out of the 4-deep pit (apex 14, the
  floor at 13) nor hop it while it sinks (it is gone under him). The friends walk back and haul him
  out onto the floor between the pans (recovery).
- Pan r counts a body in the air just over it (`hover`): hopping on the tied pan, or hanging from
  the rope over it, does not let the project lift it under him (without the option Ruben climbed out
  of the pit by hopping on the spot).
- A friend alone on pan r weighs 1 against the project's 2: the bridge holds him. So a friend can
  cross before Ruben (see recoveries).

### 3. « Ça vole haut, votre projet ? » (x 21-24, no death)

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

### 4. The haul and the door

Ruben walks left on the desk and hauls his neighbour out of the mouth and up the shaft, then the two
of them the next one, ..., F0 last; everyone through the door at the desk's far end. The desk behind
the shaft's lip is 14 cells flat and free (the rule asks 5.5 + 0.8 x (players - 2), 7.9 at 5). A
friend hauled out of the mouth usually grazes the switch with his head: the question may drop again
(onto an empty pad, or under a friend standing on pad A, who is thrown up the shaft: harmless) and is
back 1.5 s later.

### Bot times (checker)

| Players | Total | Beat 1 | Beat 2 | Beat 3 | Haul + door |
|---|---|---|---|---|---|
| 2 | 10.5 s | 2.2 s | 3.4 s | 1.5 s | 3.3 s |
| 3 | 12.8 s | 2.0 s | 4.0 s | 1.5 s | 5.1 s |
| 4 | 15.2 s | 1.9 s | 4.8 s | 1.5 s | 6.9 s |
| 5 | 17.1 s | 1.7 s | 3.6 s | 2.8 s | 8.8 s |

(0.6 s more than before the crawl's 2-high stretch went from 3 to 5 cells: the walk is longer.)

The 2-player run is far inside the 90 s rule. Humans who know the level should take about 40-50 s
(the climb over the heads, the crossing in order, the countdown, three or four hauls).

## Heights, windows and margins

| What | Value | Margin |
|---|---|---|
| Out of pan r's pit alone (tied, pan at 17) | jump apex 14, floor 13 | 1.0 short |
| A friend on Ruben's head in the pit | apex 13.1 | 0.1 short (see "Accepted": a 3-tower gets out) |
| Ruben's flight (rope-capped) | feet 7.97 (2-5 players) | 1.03 over the desk (9) |
| Ruben's own jump from pad A | down 13.65 → 10.65; raised 13.25 → 10.25 | 1.65 / 1.25 short of the desk |
| A friend on Ruben's head on raised pad A (only reachable mid-air, after a miss) | 9.35 | 0.35 short |
| Coyote jump from the mouth | apex 10 | 1.0 short |
| Haul run-out on the desk | 14 cells | 7.9 asked at 5 players |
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
  the friend behind him blocks him. The sign says « puis ne bouge plus ».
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
- **A 3-tower in pan r's pit** (3-5 players, not probed): with Ruben and two friends in the pit, the
  top one reaches the crawl (apex 12.2) and could haul the others out forward. It needs three bodies
  in the pit on purpose and is much slower than the counterweight.

## Recoveries (played to the end at 2-5 players)

- « Ruben steps onto pan r before anyone stands on the project »: the pan drops with him, the
  project rises back; the friends walk back and haul him out of the pit onto the floor between the
  pans, the project sinks into its notch again, F0 gets onto it, the crossing as planned (15.2 /
  18.6 / 21.0 / 22.7 s).
- « a friend crosses before Ruben (at 2 players Ruben then drops into the pit) »: at 2 players the
  forward haul and the friend's flight (above); from 3 players, F0 on the project as planned,
  Ruben's neighbour hops over him and crosses first; Ruben follows him past pan r into the 2-high
  stretch, the next one in the chain steps onto pan r behind him (at 3 players F0 himself, off the
  project), and the neighbour hops back over Ruben (and steps down behind him if he landed on his
  head): the queue is in chain order again and the plan goes on (14.2 / 14.0 / 19.1 / 21.3 s).
- « a friend flies first and the team never reorders (3-5 players): the question comes back for
  Ruben » (above; at 2 players the same as the previous one): 14.2 / 13.5 / 18.7 / 21.0 s.
- « Ruben misses the desk: the question comes back, the shot again »: Ruben does not steer and falls
  back onto pad A; the question bounces under 1.5; 1.5 s after it dropped it is back on its shelf,
  the switch re-armed; the neighbour, still in the mouth, jumps into it again (12.3 / 14.6 / 17.0 /
  18.9 s, 1.8 s more than the plan).
- « Ruben hops in the mouth: the question falls early and comes back » (12.7 / 15.0 / 17.4 / 19.2 s).
- « Ruben jumps on « Vas-y ! »: the question throws nobody and comes back » (12.3 / 14.6 / 17.0 /
  18.9 s).

## Deadly moments

None: no spikes, saws or deadly pits. The pit under pan r is 4 deep with the pan at its bottom; the
shafts end on the seesaw.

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
  Test: `thingLayout.test.ts` ("pans set in a floor under a ceiling get no beam or ropes", with every
  other level's balance still open).
- **Crate `rack` on a shelf** (props.ts `rackCrates`): a guided bar whose home rests on shelf cells
  waits until those cells are free, then swaps the shelves back to their group as it comes home (the
  switch that dropped it is re-armed) and gives the switch its cooldown (`PROPS.switchCooldown`).
  `rack.say`: Claude's line on the `rack` event before the key (client `CoopScene`; default the
  barbell's line). Tests: `coopProps.test.ts` ("a guided bar on a shelf": back on its shelf with the
  switch re-armed, twice; the cooldown; it waits while its shelf cell is taken), `coop10bJury.test.ts`
  (a miss re-arms; every fumble then a retry at 2-5 players).
- **Switch option `perJump`** (levelFormat.ts, props.ts `switchSpent`, saved only for levels with
  such a switch): a body that hit it hits it again only after standing on something.
- Only coop10b uses these options: every other level's behaviour and snapshot is unchanged
  (`check-coop-level --all`, `check-level --all`, the golden test).

## Probes

Scripts in the session scratchpad (`c10b/` for the first version, `c10b/fix/` for wave D2), run from
`packages/shared` with `npx tsx <probe> <worktree root>`:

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
