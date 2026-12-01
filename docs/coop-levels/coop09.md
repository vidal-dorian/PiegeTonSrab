# coop09 · Les Partiels

> « J'ai révisé… la muscu. »

Files: `packages/shared/src/coop/levels/coop09.ts` (the level, its header lists the beats),
`packages/shared/src/coop/levels/coop09.solution.ts` (bot solution, `shortcuts`, `smallTeamShortcuts`,
`recoveries`, `parts` for probes), `packages/client/src/coop/coop09Redesign.test.ts` (the wall, the
minuterie, the saws' duty, the QCM's logic and its deadly spikes, Ruben's session, the small-team
shortcuts). The old design is frozen in `levels/legacy/coop09*` for `coop09Partiels.test.ts`.
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop09`.

## Idea

« On sait tout faire : maintenant, vite. » Seven short « épreuves », each a combination of things the
campaign taught, with a role split to decide on the spot, chased by the DEADLINE wall from the left.
The new thing is the moving saw on the clock (« le correcteur au stylo rouge »): the clock saw shown
safely behind glass in the first room, then crossed with a heavy load, ridden over on a timed bridge, and dodged on a spring.
Ruben spawns at the back of the line (`rubenSpawnsLeft`) and is the key of three épreuves (the pusher
at 2 players, the heavy answer of the QCM, the only one whose prompt opens the session) plus the
countdown's switch and the fragile bridge.

## Map

100 x 31. Rows are y (top 0); "top 21" means feet at y 21. The rows 0-7 are rock.

| Zone | x | Floor | Things |
|---|---|---|---|
| 1. Ponctualité | 1-23 | 25 | spawn x 2-6; minuterie `p` x 7-12 (need W, timer 3.5 s, link `chrono`); bridge `b` x 13-19 (gate inverted on `chrono`) over a floored ditch 3 deep (floor 28); saw `w` behind glass (rows 17-19), dx 10, period 4 |
| 2. Le correcteur | 20-41 | 25 (corridor 4 high) | PC tower `c` x 24 (1 x 2, need 2), crate stops `|` at x 23 (rows 23-24: the PC never goes back to the ditch); saws `g` (27, 21) and `h` (33, 21), dy 3, period 6, `h` phase 0.5; plates `m` x 35-36 and `r` x 38-39 (need 2, link `pc`); the door: spikes `e` (37, 24) on link `pc` (out unless m or r is held); the step (4 high) at x 40, the nook over x 36-41 |
| 3. Le QCM | 42-53 | 21 (room 6 high) | toggle tables (one cell, top 19): `t` B x 45, `u` A x 47 (need 2), `d` D x 49, `o` C x 51; spikes over A (`v`, link `qb`), D (`i`, `qa`), C (`j`, `qd`); gate `x` x 53 on `qa&!qb&qc&!qd` |
| 4. Le labo | 54-72 | 21 (corridor 4 high) | pit x 56-57 (floor 24): terminal `s` x 56 (« Fermer la session », set off, timer 6, link `session`), spring `T` (57, 23); waiting floor x 58-61; bridge `n` x 62-68 (inverted on `session`) over a deadly pit (`~` 2 below); saw `y` (65, 17) dy 3 period 5 |
| 5. L'escalier A/B | 69-84 | 21 | S1 `1` (A) x 74-79 top 19; switch `q` (74, 15); S2h `3` `8` (B) x 74-75 top 18; S2 `2 4 5 6` and `7` (B) x 76-84 top 17, over a pit (floor 23); tunnel from x 85 (floor 17, 2 high) |
| 6. Le pont fragile | 85-91 | 17 | fragile `f` x 85-87 over a pit 3 deep (floor 20) with clock spikes `k` (period 6, out 1.5 s from t = 0 mod 6) |
| 7. La remise des copies | 88-98 | 17, 13, 10 | haul room x 88-96; spring s1 (97, 16); saw `z` (98, 13) dx -2 period 3; L1 x 92-95 top 13 with springs s2 x 92-93 top 12 under a 3-wide gap; L2 x 95-98 top 10; door x 98 rows 8-9 |
| deadline | | | x0 0, delay 4 s, 0.95 / 0.84 / 0.72 / 0.66 cells/s at 2 / 3 / 4 / 5 players |

## Beats and the bot solution

Roles: R is Ruben, F0..F3 the friends (F0 in front). Times are the bots' at 2 / 3 / 4 / 5 players.

1. **Ponctualité** (no death; 2.9 s). The minuterie needs the whole team; its countdown starts as soon
   as the first one leaves it, so everyone gets on and they go together (« Go ! »). The bots leave at
   once; Ruben can leave up to 2.5 s after the others (3 s at 2-4 players) and still cross (probe).
   Aha: a W plate with a timer is a « together » start. A fall into the ditch is not deadly; see Open.
2. **Le correcteur** (deadly: the saws and the door spikes; 10-11 s). The PC tower pushes at 2.2
   cells/s, the saws are down 2 s of 6 and in counter-phase. The line pushes the PC to the first saw,
   under it as it rises (the bots start at t = 4.05 mod 6), stops between the saws, then under the
   second as it rises (t = 1.05 mod 6) and on. The door is a one-cell strip of spikes on link `pc`:
   spikes do not wait for anyone (a gate would stay open on whoever stands in it). It is in while
   plate m (before it) or plate r (after it, at the foot of the step) holds 2. The back of the pushing
   line stands on m while the PC crosses the strip; the PC comes to rest on r against the step, which
   holds the strip in while the last pusher leaves m; and the PC is the step (2 + 2) up the ledge. At 2
   players F0 pushes with Ruben pushing him. Aha (« Qui tient la porte ? »): the PC is the member of the
   team who holds the door from the far side. A crate stop at x 23 keeps the PC from ever being pushed
   back into épreuve 1's ditch. Subtlety: Ruben (2) can step straight from m onto r by himself (the
   plates' 0.15 s hold bridges the one-cell strip); a friend (1) never can.
3. **Le QCM** (deadly: A's and C's and D's spikes; 6-7 s). Toggles flip on each arrival; the sign gives
   the answer key left to right (B faux, A vrai and heavy, D faux, C vrai). The guards force the order: B (A's spikes go in),
   A (D's spikes go in), D (C's spikes go in), C, then D again (C stays on, its spikes come out) and B
   again (A's spikes come out: nobody may be on A). A needs 2: at 2 players Ruben answers A and F0 the
   rest (B, D, C, D, B, hopping table to table over Ruben); from 3 players Ruben answers B twice (a jump
   in place), two friends answer A as a tower and F0 answers D, C, D. Everyone waits and walks under
   the tables (the crawl). Traps: landing twice on a table flips it back (a tower's top must walk off,
   not hop); B off with someone on A kills him.
4. **Le labo** (deadly: the void and the saw over the bridge; 3.4-5.9 s). The friends hop the pit onto
   the waiting floor, Ruben drops into the pit and types « Fermer la session »: inverted, it opens the
   bridge for 6 s; the spring throws him back out. The friends wait for the saw on the bridge; Ruben
   follows. A friend's prompt does exactly what it says (nothing); a friend pressing it while the
   session runs closes the bridge under the team. Ruben's press at any time of the saw's cycle lets the
   team cross at 2, 4 and 5 players (probe, 10 phases each); see Open for 3 players.
5. **L'escalier A/B** (no death; 2.3-4 s). The old staircase: one by one onto S1, Ruben at its left end
   under the switch, « 3, 2, 1 » and everyone jumps: Ruben's head swaps A to B, S2 appears under the
   others. S1's end is 5 cells and 2 below the tunnel (no jump reaches it, shortcut).
6. **Le pont fragile** (deadly: the spiked pit; 7-9 s). The friends cross one at a time; Ruben steps on
   as the spikes go in (t = 1.55 mod 6), drops into the pit and is hauled up at once (« Remonte-le ! »)
   before they come out 4.5 s later.
7. **La remise des copies** (deadly: the saw over the spring; 7.4 / 10.2 / 13.5 / 15.4 s). A conveyor:
   each body hops onto s1 when the saw is at its right end (t = 0 mod 3; the bots hop at 2.72-2.8),
   flies up and steers onto L1; the one before him on L1 then hops onto s2 and onto L2. The rope sets
   the rhythm: a body on L1 must not leave before the next one is on L1, one on L2 not go in before the
   next one is on L2.

Bot times (checker, deadline on): **41.5 / 51.2 / 53.9 / 56.9 s** at 2 / 3 / 4 / 5 players.

## The wall

`paced()` (bots.ts) precedes each phase with a pause (factor - 1 times as long as the phase took). The
timed sequences are single phases (Ruben's press and the crossing, Ruben's drop and his haul), so a
pause never falls inside a timer. The speed per size lies between the fastest wall a 2x run survives
and the fastest a 2.5x run survives (`wall.ts`, the trailing body's box):

| Players | Bots | x1.25 | x1.5 | x2 | x2.5 | wall | margin bots / x1.25 / x1.5 / x2 |
|---|---|---|---|---|---|---|---|
| 2 | 41.5 s | 56.9 s, v ≤ 1.77 | 69.2 s, v ≤ 1.42 | 96.9 s, v ≤ 1.00 | v ≤ 0.91 | 0.95 | 28.7 / 20.8 / 15.3 / 4.3 s |
| 3 | 51.2 s | 69.3 s, v ≤ 1.43 | 81.7 s, v ≤ 1.20 | 109.5 s, v ≤ 0.88 | v ≤ 0.75 | 0.84 | 32.1 / 20.9 / 20.1 / 5.1 s |
| 4 | 53.9 s | 72.2 s, v ≤ 1.37 | 93.6 s, v ≤ 1.04 | 115.2 s, v ≤ 0.84 | v ≤ 0.67 | 0.72 | 37.0 / 25.8 / 25.8 / 15.3 s |
| 5 | 56.9 s | 81.2 s, v ≤ 1.21 | 105.6 s, v ≤ 0.92 | 127.2 s, v ≤ 0.76 | v ≤ 0.60 | 0.66 | 39.4 / 28.3 / 28.3 / 17.4 s |

Paced runs take longer than factor x bots because every clock hazard waits for its next window. The
binding moments are the session at 2 players and the finale (a dense climb at a fixed x: the wall
reaches the shaft and kills whoever is still in it, « rendre la copie avant la deadline »). A team 2.5
times as slow is caught at every size; an idle team is caught a little after 4 s, Ruben first.
`coop09Redesign.test.ts` pins the speeds, the bots over 25 s, x1.25 over 15 s, x1.5 over 5 s (2 and 5
players, the campaign's human-pace rule), x2 over 3 s, and x2.5 caught (2 and 5 players). The 2-player
wall went from 0.9 to 0.95 in the review's fix round (the new door changed the 2-player clock windows:
41.5 s instead of 47.5 s, and a 2.5x run then survived 0.9).

## Shortcuts

`shortcuts` fail in their ATTEMPT phase at 2-5 players (`coopLevels.test.ts`); `smallTeamShortcuts` at
2 players (`coop09Redesign.test.ts`).

| Shortcut | Attempt | Why it fails |
|---|---|---|
| A answered before B | the A answerer steps onto A with B off | A's spikes are out: he dies |
| a leap over the void | F0 runs along the waiting floor and leaps (7 cells) | too short: the void or the rope |
| a jump from S1 straight to the tunnel | F0 runs along S1 and leaps | 5 cells, 2 up, under S1's room ceiling |
| a 2-tower on S1 to the tunnel | F1 on F0's head at S1's end leaps | the ceiling caps the jump |
| Ruben leaps the fragile bridge | Ruben runs and jumps | the tunnel is 2 high: he bonks, drops in (the friend at the far end is dragged into the spikes) |
| Ruben shoves the line over the fragile bridge | Ruben walks into the queue | 2-3 players: two on the bridge break it (spikes); 4-5: he cannot shove three |
| (2 players) a friend types « Fermer la session » | F0 in the pit presses | the link stays off |
| (2 players) a 2-tower at the step instead of the PC | PC left on m, F0 on Ruben's head at the step | tops at 3.9 of 4 |
| (test) the PC as the only door-holder: the solution on a copy without plate r | `coop09Redesign.test.ts` | the last one off m dies on the door spikes, 2-5 players |
| (test) the PC pushed back into the ditch | both walk left into the PC from its right | the crate stop holds it at x 24 |
| (2 players) a 2-tower to L1 instead of the spring | F0 on Ruben's head by L1's edge (timed with the saw) | tops at 3.9 of 4 |

Accepted (not built by the bots): from 3 players a 3-tower climbs the 4-high step without the PC, and
Ruben on m then two friends on r hold the door instead of the PC (slower, and the same thought: « qui
tient la porte ? »); Ruben stepping straight from m onto r holds it himself; from 3 players a 3-tower reaches L1 between L1's edge and the spring (inside the
saw's sweep); a 2-tower on L1 under the gap reaches L2 (then Ruben is hauled 3: slower than s2);
running over the minuterie as a tight line works (it is the solution).

## Recoveries (played to the end at 2-5 players)

| Recovery | Mistake | Way back | 2 / 3 / 4 / 5 |
|---|---|---|---|
| B answered twice at once | the B answerer hops again on B (A's spikes out) | hop once more; from 3 players the others step back into place (Ruben's jumps tug them) | 47.5 / 51.2 / 53.9 / 62.9 s |
| the session runs out before anyone crosses | Ruben types, nobody moves for 6 s | he types again | 53.5 / 57.2 / 59.9 / 62.9 s |
| a late jumper at the countdown | F0 jumps 0.6 s late | Ruben jumps again on S2h (A), everyone down, countdown again | 53.5 / 57.2 / 65.9 / 68.9 s |
| Ruben on the fragile bridge behind the last friend | both drop into the spiked pit | the friend climbs Ruben's head and out before the spikes, the others haul Ruben | 50.5 / 54.2 / 56.9 / 59.9 s |

## Deadly moments (6)

The correcteur's saws and its door spikes (2), the QCM's guard spikes (3), the void under the session's bridge (4), the saw
over that bridge (4), the spiked pit under the fragile bridge (6), the saw over the first spring (7).
Épreuves 1 and 5 never kill. The first moving saw (room 1) is behind glass.

## Ruben's moments

Pusher with F0 at 2 players (2); the heavy answer A at 2 players, B twice from 3 (3); the only one
whose prompt opens the session, in the pit, out by the spring (4); his head on the switch (5); breaks
the fragile bridge and is hauled out of the spikes (6).

## Communication

« Go ! » off the minuterie (1), the saw's rhythm for the pushing line (2), « Personne sur A ! » before
B goes off (3), « Tape, Ruben ! » / « Pas toi ! » and the saw (4), « 3, 2, 1 » (5), « Remonte-le ! »
(6), « Attends, je suis pas en haut ! » on the springs (7).

## Signs (hints only)

« Partiels : copie à rendre avant la DEADLINE », « Le correcteur au stylo rouge », « Épreuve 1 ·
Ponctualité », « Tous ensemble ? », « Épreuve 2 · Le correcteur », « Qui tient la porte ? »,
« Épreuve 3 · QCM », « Corrigé : faux · vrai (lourd) · faux · vrai » (the tables left to right: B, A,
D, C), « Épreuve 4 · Informatique », « (Ruben fait toujours l'inverse) », « Épreuve 5 · Sport », « Pont
fragile », « Ruben pèse lourd… », « Remise des copies ».

## Probes (scripts in the session's scratchpad, `c09/`)

- Idle tails (`idle.ts`): the solution cut at every phase start and 0.4 s into every phase (274 poses,
  2-5 players), then 30 s with no input, deadline off. Flagged: cuts in the middle of a push under a
  saw (the saw comes down on the stopped line) and Ruben left in the spiked pit mid-haul at 5 players:
  the deadly moments, by design; and a body cut mid-flight over s2 keeps bouncing between s2 and the
  shaft's ceiling (0.19 per step) until someone steers right onto L2 (springs bounce an idle body
  forever; one input ends it). No other death, no other endless motion.
- Minuterie (`probe2.ts minuterie`): Ruben leaving 0-3 s after the others: crosses up to 3 s (2-4
  players), 2.5 s (5).
- Session (`probe2.ts session`): Ruben's press at 10 phases of the saw's 5 s cycle: all cross at 2, 4,
  5 players; at 3 players 8 of 10 (see Open).
- Towers: the 2-tower shortcuts above; the 2-tower at L1's edge is in the saw's sweep (an untimed climb
  there died in a probe run: the saw guards it as well).

## Review fix round (2026-12-01)

- **Plate r was decorative (confirmed, medium): fixed.** The door was a gate, and a gate never closes
  on a body: the pushers standing in it kept it open, and r did nothing (the reviewer's `nor.ts` won
  without it). The door is now a strip of spikes on `pc` with r right after it at the foot of the step
  (step moved from x 42 to x 40, r from x 40-41 to 38-39). On the reviewer's copy without r the
  solution now dies on the strip at 2-5 players (`coop09Redesign.test.ts`).
- **The PC pushed back into épreuve 1's ditch at 2 players (confirmed, low): fixed** with crate stops
  at x 23; test re-runs the reviewer's move (both hop over the PC and walk left into it).
- **Signs**: the bridge signs moved into the rock over the tunnel, « Qui tient la porte ? » into the
  corridor clear of the outline and the saw, épreuve 1's signs to the room's top, « Épreuve 5 » and
  « Remise des copies » into the rock, « (Ruben fait toujours l'inverse) » over the session's bridge.
  The QCM's table letters (under the name tags) gave way to a left-to-right answer key. Checked on
  screenshots of this worktree (5 players, spawns 3, 28, 42, 69, 88).
- **Thinking time under the wall (low, unverified): not changed.** First-time teams are expected to
  die to the wall in the QCM and the session and to solve them across restarts (« maintenant, vite »).

## Open

- **Bot time 41.5 s at 2 players, against a 90-120 s target.** The level is at most 100 cells wide and
  the wall needs the team's x to progress at least as fast as it walks, so time has to come from dense
  beats, not from length; the finale (7) was added as a dense climb at the end. More time would need
  another dense beat (no width left) or padding (longer clock waits). Human first-time teams will take
  far longer (the QCM's order, the session's role, the springs' rhythm), but this is short of the brief.
- A fall into the ditch of épreuve 1 is not a soft-lock (out on the near side by Ruben's head, haul him
  up the near wall, the minuterie again; on the far side the PC leaves the haulers too little room at 2
  players) but the wall is close behind there: it usually ends in a restart. Not in `recoveries`.
- No recovery for épreuve 2 (a mistake under the saws or on the strip is a death; the PC left on m can
  be pushed on by Ruben alone, not proven).
- Session probe at 3 players, presses at t = 1.5 and 2 mod 5: the team crosses alive, then the bots'
  queue stalls before the staircase (a bot choreography limit, not a level state).
- The saw `z` sweeps 0.5 cell into L1's slab (drawn over the rock) at its left end; bodies on L1 are
  0.6 above it.
