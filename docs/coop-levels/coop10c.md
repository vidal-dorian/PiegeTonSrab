# coop10c · Soutenance 3/3 · La démo

> « Et maintenant… la démo. »

Files: `packages/shared/src/coop/levels/coop10c.ts` (the level),
`packages/shared/src/coop/levels/coop10c.solution.ts` (bot solution, shortcuts, `bigTeamShortcuts`,
recoveries, `parts` for probes), `packages/client/src/coop/coop10cDemo.test.ts` (the jury's terminal,
the level, the countdown's window, the tallest towers in state B, the 3+ shortcut),
`packages/shared/src/coop/campaign.ts` (the campaign's log, kept by the server),
`packages/client/src/coop/campaignRecap.ts` and `campaignRecap.test.ts` (the campaign's end card). Check:
`npx tsx packages/shared/scripts/check-coop-level.ts coop10c`.

## Idea

The last of the finale's three parts and of the campaign: Ruben's revenge. The switches (a switch
block and its A/B shelves) and the terminals of the semester, then the jury's terminal, where Ruben
prompts and, for the first time, it works: his prompt is not inverted there, and Claude answers
« Bravo Ruben, ça, c'est un bon prompt. ». Then the door, and winning the level shows the campaign's
end card, « Semestre validé ! », with the recap of the campaign as this team played it.

Only known patterns: La BU's airlock (without its back wall, see "Deviations"), Les Partiels'
staircase on one countdown, Le Prompt's inverted prompts and its power plate. Every pit is floored and there is no saw and no
deadline; since 2026-12-01 three traps make the second half sharper (roof spikes over the bridge, a
floor spike in the tunnel, one on the jury room's doorstep: see "Traps (2026-12-01)"). The airlock,
the corridor and the staircase up to the countdown still kill nothing.

## Map

80 x 20. Rows are y (top 0), x left to right; "floor top 16" means feet at y 16.

```
          11111111112222222222333333333344444444445555555555666666666677777777
012345678901234567890123456789012345678901234567890123456789012345678901234567890
###############################################################...........eK..##   7
################################################.....#######..............e...##   8
################################################.....#######..............e...##   9
###########################......s......vvvv..............g...............e..D##  10
###########################.......................^..qq...g....^jj........e..D##  11
###########################........4567bbbbbbbb######################pppp#######  12
###########################......23............#################################  13
#.........w....a.................111111........#################################  14
#.S............a...............................#################################  15
#######################################........#################################  16
#######################################........#################################  17
#######################################........#################################  18
################################################################################  19
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `S` | spawn | x 2-6, floor top 16 | Ruben at x 2, F0 rightmost (`rubenSpawnsLeft`) |
| `w` / `a` | switch / A wall | w (10, 14), a x 15 (rows 14-15) | the airlock x 1-14, where the team spawns; no B wall behind |
| — | the corridor | x 16-26, 2 high, floor top 16 | |
| `1` | S1, shelf B | x 33-38, top 14 (2 over the floor) | |
| `s` | switch | (33, 10), over S1's left end | Ruben's spot 33.5 |
| `2`, `3` | S2h, shelves A | (33, 13), (34, 13): one lower, under s | spareHeads |
| `4`-`7` | S2, shelves A | x 35, 36, 37, 38 one each, top 12 | spareHeads |
| `b` | the bridge, shelf A | x 39-46, top 12 | spareHeads |
| `v` | roof spikes (trap) | x 40-43, row 10, under the roof over the bridge's first half | `spikes`, dir down: strip 10-10.45 |
| — | the pit under the bridge | x 39-46, floor top 19 (3 under the staircase's floor, 7 under the tunnel) | floored |
| — | the tunnel | x 47-62, floor top 12, 2 high (rows 10-11); 4 high under its two notches, x 48-52 and x 60-62 (rows 8-9 open) | |
| `^` | floor spikes (traps) | (50, 11) under the tunnel's first notch; (63, 11) the jury room's doorstep, by the second | not solid, kill in the bottom 0.45 of the cell |
| `q` / `g` | terminal / grille | q x 53-54, g x 58 (rows 10-11) | « Garde la grille fermée », link `question`, set off, `keepOn`; reply « J'ai ouvert la grille en grand. C'était bien la question ? » |
| — | the jury room | x 63-77, rows 7-11 (5 high), floor top 12 | |
| `j` | the jury's terminal | x 64-65, row 11 | « Lance la démo », link `demo`, set on, power `projo`, `rubenOnly`; reply « Bravo Ruben, ça, c'est un bon prompt. » |
| `p` | the projector plate | x 69-72 (3 cells from j) | need W-2 (every friend), link `projo` |
| `e` | exit grille | x 74, rows 7-11 (full height) | link `demo` |
| `K` | key, on the jury's desk | (75, 7), against the ceiling: its box (y 7.25-7.75) is 0.35 over a jump's reach from the floor | a 2-tower under it |
| `D` | door | x 77, rows 10-11 | |

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). F0 walks in front, Ruben
at the back (as in Les Partiels: the staircase's switch must be at the back of S1, away from the way
out, see "Deviations").

### 1. Le sas (x 1-15, no death)

The team spawns in the airlock; the A wall a blocks the corridor (sign « Saute sous le bloc : A ↔ B »).
F0 walks up to a, Ruben stays at the back under the switch w and jumps: A to B, a goes. Nothing shuts
behind them (La BU's B wall z is left out, see "Deviations"). The hit flips the staircase ahead in
plain view (S1 appears, S2, S2h and the bridge go): the level now plays from B. 1.2-1.7 s.

### 2. L'escalier (x 27-45; since 2026-12-01 the roof spikes over the bridge)

Les Partiels' staircase, 14 cells to the left. Along the corridor to the approach (floor top 16). One
by one onto S1 (B, 2 up) from its left end, the ones up shuffling right; Ruben, last, stands at its
left end under the switch s (sign « Tous sur l'étagère, Ruben sous le bloc »). « 3, 2, 1, saute ! »:
everyone jumps; Ruben's head hits s at the top of his jump (B to A): S1 goes, S2 (A, 2 higher)
appears under the friends, S2h (one lower) under Ruben, whose jump the switch cut short. They walk on
along S2 and over the bridge into the tunnel, away from the switch. 5.2-7.1 s with the corridor.

- Window (`sweep.mts`; `coop10cDemo.test.ts` pins -0.3 / 0 / +0.25 passing, -0.5 / +0.35 failing at 2
  and 5 players): the friends may jump from 0.375 s before Ruben (0.45 s at 2 players) to 0.275 s after
  him, all together or one alone, at every size (the same window as Les Partiels).
- A late jumper drops alone to the floor (S2 is one shelf per landing column); Ruben, on S2h right
  under s, jumps again (A to B): S2 goes, the ones on it drop back onto S1, and the countdown starts
  again (recovery "a late jumper at the countdown").
- Ruben hopping on S2h right under s once the friends are on the bridge (to climb onto S2, say) flips
  the level back to B: the bridge goes and the friends drop into the pit, 7 under it. Whoever is left
  on S1 (Ruben at least) hauls them out onto the staircase's floor (3 up: a lone jump reaches it exactly, not over it) and
  the staircase starts again (recovery "Ruben hops under the switch with the friends on the bridge").
  A team that fell in whole gets out too: a 2-tower's top jumps out (feet 15.1 at best) and hauls the
  others, Ruben last (`coop10cDemo.test.ts`, 2 players). From S2h the step up onto S2 is at x 35, clear of the
  switch's column (33): a hop against that step does not hit it; only a hop from x 34.4 or less does.

### 3. La démo (x 47-77; since 2026-12-01 two floor spikes to jump: the tunnel's, the doorstep's)

The trap question (sign « Question piège du jury »): the grille g shuts the tunnel; its terminal q
« Garde la grille fermée » stands 3-5 cells before it, where the back of the line stands from 3
players (at 2 players Ruben steps back 2 cells). A friend's prompt keeps it shut (« C'est fait. »);
Ruben's prompt, inverted as all semester, opens it: « J'ai ouvert la grille en grand. C'était bien la
question ? ». It stays open for good (`keepOn`): a friend who prompts « Garde la grille fermée » again
is refused (« Désolé, je n'écoute que Ruben. C'est sa soutenance. »), so the grille never shuts again
with the team on both sides (recovery "a friend prompts the trap question again"; see "Deviations").

The jury room (signs « Projo : tous les potes sur la plaque », « Ruben, c'est ta démo ! »): the jury's
terminal j comes first, where Ruben (at the back) stops; the friends walk on past it onto the
projector plate p (need W-2: every friend). The plate powers j. Ruben prompts « Lance la démo », and
for once it works (`rubenOnly`, not inverted): the exit grille e opens, « Bravo Ruben, ça, c'est un
bon prompt. ». A friend's prompt there is refused (« C'est la démo de Ruben : le jury veut le voir
prompter. » / « Désolé, je n'écoute que Ruben. C'est sa soutenance. »); Ruben's before every friend is
on the plate finds no power (« Je n'ai plus de courant. Il manque quelqu'un sur la plaque ? »).

Behind e, the key is on the jury's desk (75, 7, against the ceiling; signs « Clé sur le bureau : »,
« courte échelle ! »): its box starts 0.35 over a jump's reach from the floor, so someone climbs onto
a friend under it (a 2-tower's top reaches 0.55 into it). At 2 players F0 makes room by the door and
climbs onto Ruben, the base for once; from 3 players F1 climbs onto F0 while the others wait at the
grille. The key's carrier opens the door; everyone in. 7.5-7.8 s from the bridge.

### Bot times (checker)

| Players | Total | 1 sas | 2 corridor + escalier | 3 tunnel, question, jury, door |
|---|---|---|---|---|
| 2 | 14.7 s | 1.7 s | 5.2 s | 8.0 s |
| 3 | 14.8 s | 1.5 s | 5.7 s | 7.6 s |
| 4 | 15.4 s | 1.4 s | 6.4 s | 7.9 s |
| 5 | 15.9 s | 1.2 s | 7.1 s | 7.8 s |

(Since the traps, 2026-12-01; before: 14.5 / 14.7 / 15.2 / 15.7 s. The two hops cost 0.1-0.2 s: the
bots jump at full speed.)

The bots know every countdown and read nothing. `paced()` (each phase preceded by a pause where
nobody moves): x2 28.8-31.6 s, x2.5 36.1-39.5 s, x3 43.3-47.3 s (40.1-44.5 s before the jury's desk).
`paced()` does not count reading: the trap question's prompt and Claude's answer (the gag of the
level), the jury's refusal and praise, five signs, and a « 3, 2, 1, saute ! » that a team of five
gets right in one go only once it knows it. A team that knows the level should take 45-55 s at 4-5
players and about 43-50 s at 2-3: still the short end of the rules (45-60 s); see "Open".

## Heights, windows and margins

| Spot | Height | Reached by | Why not otherwise |
|---|---|---|---|
| S2 / S2h | 4 / 3 over the floor | the countdown | S1 to the tunnel is 8 cells and 2 up (shortcut); the roof (10) caps a 2-tower on S1 (shortcut, best feet 11.08-11.75 over the pit, far short of the tunnel) |
| The tunnel from the pit | 7 | climbing out on the left (3: a haul, or a 2-tower's top and a haul) and the staircase again | Riders move with their base, so a tower in the pit stands anywhere in it, against its far wall under the tunnel included: there a 5-tower's top stands at 15.4 and jumps to feet 12.40 against the lip's 12, a 4-tower's to 13.30 (`coop10cDemo.test.ts` places them by hand and tries every jump; the bots build up to 4 and walk it there, shortcut). The first map's pit was 6 deep and 7 wide: a 5-tower walked to its far wall got its top to 11.40 and into the tunnel (critic). |
| The tunnel from the staircase's floor | 4 | — | a 5-tower with its base on the floor's edge (39.4) and every rider leaning 0.79 right of the one below (each on 0.01 of a head): the roof (10) caps the top's jump and it is back at 12 by x 45.54, a cell short of the tunnel (x 46.6 needed); 45.22 with 0.2 of each head under each foot; the base or any layer walking right as the top jumps does no better (`coop10cDemo.test.ts`, probe `fling.mts`). The pit is 8 wide for this: with the tunnel at x 46 the extreme lean fell 0.06 short. |
| The key on the jury's desk | 4.25 over the floor (its box 7.25-7.75) | a 2-tower under it: its top's head reaches 7.20 | a jump from the floor: head at 8.10 at best, 0.35 short (shortcut, best feet 9.33-9.57: the rope holds the jumper back) |
| q | — | the back of the line (Ruben from 3 players), or Ruben 2 cells back | — |
| j and p | 3 cells apart | Ruben at j, every friend on p | Ruben on the plate cannot touch j; leaving it he reaches j 0.16 s after its 0.15 s hold ran out (`dash.mts`) |

Longest links in the bot runs: 4.03-4.15 (the airlock, the door). Recoveries: up to 5.40 (5 players,
Ruben on S1 hauling the friends out of the pit, while moving). Random play: 5.43 while playing, 4.82 at rest at worst (see "Probes").

## Variants by team size

- The plate's need is W-2: every friend, at every size (1 at 2 players, 4 at 5). It is 4 cells wide:
  four friends side by side at 5 players.
- Ruben's spot at the trap question: on q from 3 players as the line stands; at 2 players he steps
  back 2 cells (F0 cannot reach q past him).
- 2 players: Ruben at j and the only friend on the plate: the rope (3.9 between them) is the reason a
  team that walks in together ends up right (Ruben at the jury's terminal drags F0 onto the plate if
  F0 waits beyond it).
- Nothing else depends on the team size; no `cells` variant.

## Shortcuts

Each shortcut in `coop10c.solution.ts` plays the solution up to the beat it tries to skip, then an
`ATTEMPT` phase, then what would finish the level. `shortcuts` fail at 2, 3, 4 and 5 players in their
`ATTEMPT` phase (`coopLevels.test.ts`); `bigTeamShortcuts` at 3-5 (`coop10cDemo.test.ts`).

| Shortcut | What the bots try | Why it fails |
|---|---|---|
| a jump from S1 straight to the tunnel | F0 runs along S1 and leaps | 8 cells and 2 up: he lands in the pit (best feet 11.71-12.13 over it) |
| a 2-tower on S1 to the tunnel | F1 on F0's head at S1's right end leaps (F0 alone at 2 players) | the roof caps the jump: the pit |
| a tower in the pit to the tunnel | everyone under S1 into the pit, Ruben the base of the tallest tower the team builds from the pit's floor (up to 4: a fifth cannot get onto a 4-tower's head, 15.4, from 19), Ruben walks it to the pit's far wall under the tunnel, the top jumps for the tunnel | 7 up: a 4-tower's top reaches feet 13.30 (4 players; 14.41 at 5, where F0 waits on the floor and his rope holds his neighbour back), a 3-tower 14.20, a 2-tower 15.10; the lip is at 12. A 5-tower, built by a lift from the staircase, reaches 12.40 (pinned in `coop10cDemo.test.ts`) |
| a jump for the key on the desk | after the demo, F0 under the desk hops twice and runs back for a jump | 0.35 short: best feet 9.33-9.57 |
| a friend prompts the trap question | Ruben's neighbour on q prompts, F0 walks on | « Garde la grille fermée » keeps it shut |
| Ruben prompts the demo with the plate empty | the friends stop short of the plate (at 5 players one stands on it, 1 of 4) | no power |
| Ruben holds the plate and dashes to the terminal (3+) | Ruben on the plate's left end with every friend but F0 (W-2 with him), F0 off it against e; Ruben runs to j pressing ↓ from the first step he touches it | the plate holds 0.15 s; Ruben touches j 0.16 s after it went off |
| the team walks through the tunnel's spike (trap) | off the staircase to the trap question, walking (no hop) | F0 dies on the spike (49.7), at 2-5 players |
| a hop on the bridge under the roof spikes (trap) | the team along S2 onto the bridge, F0 at 41.5 hops | F0's head meets the roof spikes (41.5, 10.7), at 2-5 players |
| Ruben walks into the jury room without hopping the doorstep spike (trap) | the friends hop it on their way to the plate, Ruben walks in | Ruben dies on it (62.7), at 2-5 players |

Not a shortcut at 2 players: F0 waiting beyond the plate while Ruben stands on it. When Ruben walks to
j he drags F0 onto the plate (5.4 at most between them), which is the solution.

### Accepted

- **A hit, then towers or a haul (Les Partiels' accepted route).** Ruben alone hits s from S1 (A); the
  friends reach S2h (3 up) with 2-towers, or Ruben on S2h hauls them over the shelves (not built by the bots). Slower than the
  countdown, and it is how a team that missed entirely gets back. At 2 players only the haul is left.
- **Anyone hits the airlock's switch.** The bots send Ruben; any friend under w does the same, with
  Ruben anywhere behind him (recovery "a friend hits the switch with Ruben at the back").
- **A friend at the jury's terminal before the plate is full.** Refused, then the right way.
- **The airlock's switch cannot be used to flip the staircase back.** Not a shortcut, checked by hand
  in the map: a body that walks back into the airlock and hits w (B to A) is walled in by a (A) on its
  right until he hits again; the staircase in A (S2h, S2 and the bridge there, S1 gone) is never
  reachable with the team past the airlock.

## Recoveries (played to the end at 2-5 players)

| Recovery | The mistake | The way back | Bot times 2 / 3 / 4 / 5 (since the traps) |
|---|---|---|---|
| a friend hits the switch with Ruben at the back | Ruben's neighbour hits w with Ruben at x 6.1 (where La BU's z would have shut him out) | nothing to undo: everyone walks on | 14.7 / 15.5 / 16.1 / 16.6 s |
| a late jumper at the countdown | F0 jumps 0.6 s after the others: he drops to the floor | Ruben jumps again on S2h (B), everyone back to the approach, the countdown again | 19.0 / 20.1 / 22.1 / 23.5 s |
| Ruben hops under the switch with the friends on the bridge | Ruben hops on S2h under s: the bridge goes, the friends drop into the pit | hauled out of the pit onto the floor (3 up) by the ones on S1, the staircase again | 20.6 / 22.1 / 24.2 / 26.3 s |
| a friend prompts the trap question again | once the grille is open, Ruben's neighbour goes back to q and prompts « Garde la grille fermée », the others past the grille | refused (`keepOn`): the grille stays open, everyone walks on | 16.0 / 15.9 / 16.5 / 17.0 s |
| Ruben prompts the demo too early | Ruben prompts before every friend is on the plate: no power | the friends step on, Ruben prompts again | 15.4 / 15.6 / 16.2 / 16.7 s |

## Deadly moments

Three since 2026-12-01 (none before): the roof spikes over the bridge (a full jump there), the
tunnel's floor spike and the jury room's doorstep spike (walking onto them). Every pit still has a
floor, there is no saw and no deadline, and nobody can leave the level. The airlock, the corridor
and the staircase up to the countdown (x < 39) kill nothing: the first beats stay safe.

## Traps (2026-12-01)

Dorian asked for traps on every level from 5 on. This level had none (a celebration, not a test);
it now has three, all in its second half, none at the spawn, in the airlock, the corridor or on the
staircase before the countdown. Proof scripts: `traps/` in the session scratchpad (`hopwin.mts`,
`countdown.mts`, `lean.mts`, `idle.mts`, `all.mts`).

| Trap | Where | What it punishes | Why it is fair |
|---|---|---|---|
| Roof spikes (`v`, `spikes` dir down) | x 40-43, row 10: hanging from the roof over the bridge's first half (strip 10-10.45) | a full jump on the bridge, and a friend leaping forward off S1's end on « saute ! » (at 5 players the friend in the last seat, 37.5, dies if he holds → during the jump; at 2-4 players the seats are further left and a forward jump lands on the bridge as before) | walking under them leaves 0.75 (head 11.1, hazard box 11.2); a jump straight up from anywhere on S1, even its very edge (centre 39.35), stays clear (`countdown.mts`); visible from S1 during the whole set-up; sign « sur place : le plafond pique ! » under « 3, 2, 1, saute ! » |
| Tunnel spike (`^`) | (50, 11), under a notch in the tunnel's roof (x 48-52, rows 8-9 open: 4 high there) | walking along the tunnel without a hop; a hop taken far too early | in a 2-high tunnel a 1-cell spike cannot be cleared (the head bonks after 1.1 of rise: 0.01 s of window), hence the notch: a full-speed takeoff with the centre anywhere in 47.7-49.6 clears it (1.9 cells, 0.27 s; earlier falls short onto it, later is on it already), and the notch over it shows where to jump (`hopwin.mts`); not a queue point (the trap question's queue starts at x 53, 5 bunched bodies end at 54); sign « Remarque qui pique… / saute dans l'encoche ! » on the wall over the notch |
| Doorstep spike (`^`) | (63, 11), the jury room's first column, the tunnel's roof notched over x 60-62 (4 high) | walking into the jury room without a hop | takeoff window 59.6-62.6 at full speed (3 cells, 0.43 s): only carelessness kills; Ruben touches the jury's terminal from any centre in 64.3-66.4 clear of it; nobody parks left of it during the jury beat (Ruben at j, the friends on the plate), so a friend leaving the plate never drags Ruben over it (a spike between j and the plate did: it was tried and dropped); sign « Objection ! Ça pique. » over it |

Rules checked:

- Deadly moments: 3 (none before). Bot times 14.7 / 14.8 / 15.4 / 15.9 s at 2 / 3 / 4 / 5 players
  (14.5 / 14.7 / 15.2 / 15.7 s before).
- The towers: the notches are past the pit (from x 48), so they change neither the 5-tower against
  the pit's far wall (best feet 12.4) nor the leaning tower from the staircase's floor, whose roof is
  unchanged (x 39-46). That leaning tower's top now dies on the roof spikes in 120 of its 496 jumps
  instead of bonking (furthest x with its feet at the tunnel's height 44.06, before up to 45.5):
  `coop10cDemo.test.ts` still passes unchanged (the top never lands in the tunnel), it just proves
  the same thing with a death in some jumps (`lean.mts`).
- Idle safety (`idle.mts`): the solution and every recovery cut at every phase boundary and 0.3 s
  into every phase, then 30 s idle, 840 poses at 2-5 players: no death at rest. Two deaths, both in
  « a friend prompts the trap question again » at 4 and 5 players, cut 0.3 s into the walk to the
  plate: F0 was in the air over the doorstep spike when every key was released, and fell short onto
  it. That is a jump let go of mid-air over a spike, not a team standing still.
- No queue at a trap: the airlock, the approach and S1 (the staircase's queue), the trap question's
  line (x 53-58), Ruben at the jury's terminal and the friends on the plate are all clear of them.
- Rope: a friend walking on while someone stays still drags him along the floor, over a spike if
  one is in the way (the tunnel's, if Ruben stayed on S2h while the others walked to the grille).
  That is the usual betrayal (the walker is blamed, `rope`); nobody parks across a spike in the plan.

Bots: the solution's walks (`goTo`) go through `stride` (coop10c.solution.ts), which takes a full
jump when the centre is 0.35-0.9 before a floor spike's danger edge and never jumps under the roof
spikes (39.2-44.8 at feet 12). The shortcut « Ruben prompts the demo with the plate empty », the
recovery « Ruben prompts the demo too early » and the dash shortcut use it for Ruben too. No
recovery changed, every one still finishes (times 0.1-0.4 s longer).

New shortcuts (in `shortcuts`, failing by a death in their ATTEMPT phase at 2-5 players):

- « the team walks through the tunnel's spike »: F0 dies at (49.7, 11.5).
- « a hop on the bridge under the roof spikes »: F0 dies at (41.5, 10.7).
- « Ruben walks into the jury room without hopping the doorstep spike »: Ruben dies at (62.7, 11.5).

`coop10cDemo.test.ts`: the test « nothing in it kills » now pins exactly these three traps and that
none is left of x 39 (the airlock, the corridor and the staircase stay safe).

## Ruben's active moment

All of it: at the back of the line he hits the airlock's switch (the bots' way), his head hits the
staircase's switch on the countdown, his inverted prompt answers the trap question, and his prompt at
the jury's terminal, the first one of the semester to do what it says, opens the way to the door.

## Communication moment

« 3, 2, 1, saute ! » (the friends within
0.375 s before to 0.275 s after Ruben), and at the jury « Tout le monde sur la plaque ? Vas-y, Ruben ! »
(the friends tell Ruben the projector is on; Claude says so when it is not).

## Deviations from the plan, and why

1. **Ruben walks at the back** (`rubenSpawnsLeft`). The first map had him in front, the switch over
   S1's right end and the way out to the right: every friend then walked under the switch on S2 to
   reach the bridge, and any hop there (the bots' first, at 3-4 players) flipped the level back and
   dropped the bridge. A switch hit from below is hit by anyone jumping under it; the way out must lead
   away from it, so the hitter stands at the back of S1, and the back of the line is Ruben's place.
   The trap question's terminal is where the back of the line stands, and the jury's terminal is the
   first thing in the jury room, so Ruben reaches both first anyway.
2. **The jury's terminal takes only Ruben's prompt** (`rubenOnly`): « Ruben prompte et, pour la première
   fois, ça marche » must be Ruben's, so a friend's prompt is refused instead of working for him.
3. **A projector plate powers it** (Le Prompt's power plate): every friend has a part in Ruben's demo,
   and it keeps the friends past the terminal while he prompts.
4. **The pit under the bridge is 7 deep and 8 wide, floored** (Les Partiels' is 5 deep). 5 deep, a
   4-tower would reach the tunnel from it (computed: feet 11.3 against the lip at 12). 6 deep and 7
   wide (the first map), a 5-tower walked by its base to the pit's far wall reached it (feet 11.40,
   critic; the sheet had wrongly computed that a 5-tower needed the staircase's floor as a step,
   forgetting that riders move with their base). 7 deep, the tallest tower is 0.4 short wherever it
   stands; the eighth column (x 46) keeps a tower leaning from the staircase's floor a cell short.
   The cost: the climb out on the left is 3 up, a haul or a 2-tower's top and a haul, not one jump.
5. **The key is on the jury's desk** (75, 7), 0.35 over a jump's reach: a last bit of teamwork after
   the demo (a 2-tower, Ruben the base at 2 players) and a little more time in a short level.
6. **The airlock has no back wall** (La BU's B wall z, at x 8, is left out): the team spawns in it. A
   hit with someone still behind z shut it between two friends tied by the rope, the link taut through
   it (skeptic, 5 players: Ruben and F3 on his head outside, F2 wedged in the air between F0 and F1
   inside, bobbing 0.30 with the link at 5.44-5.46 for 11+ minutes). The beat keeps its point (the
   switch flips the staircase in plain view); a friend's hit with Ruben at x 6.1 now leaves nothing
   between them (recovery "a friend hits the switch with Ruben at the back", `coop10cDemo.test.ts`).
7. **The trap question's grille stays open** (`keepOn`, and no twin terminal r): a friend's prompt that
   shut it again with the team on both sides pinned the far friend against Ruben with their link at
   5.70 for 11+ minutes (skeptic, 5 players: F2 against g's left side, F3 right of Ruben with F1 on his
   head). Once Ruben has opened it, a friend's « Garde la grille fermée » is refused (« Désolé, je
   n'écoute que Ruben. C'est sa soutenance. »), which fits the soutenance; before, a friend's prompt is
   taken as written (it is already shut: the gag is unchanged).

## Engine and client changes (each with tests)

- `levelFormat.ts`: terminal option `keepOn`. `props.ts` (`refuses`): once the terminal's link is on,
  a press there that would turn it off is refused like a friend's at `rubenOnly` (event `terminal`
  with `refused: true`, nothing changes); a press that keeps it on is taken. Every other terminal is
  unchanged. Tests: `coop10cDemo.test.ts` ("a keepOn terminal"), and the recovery "a friend prompts
  the trap question again", which fails without `keepOn` at 2-5 players (the grille shuts).
- `levelFormat.ts`: terminal option `rubenOnly`. `props.ts`: such a terminal refuses a friend's ↓
  (event `terminal` with `refused: true`, nothing changes) and does Ruben's prompt as written
  (`invertsFor`), alone or in a `together` group; power is checked after the refusal. Every other
  terminal is unchanged. Tests: `coop10cDemo.test.ts` ("the jury's terminal").
- `titles.ts`: `terminalQuip` takes `who: { byRuben, refused }`: the level's `reply` for Ruben's
  prompt that worked, a refusal line for a friend at a `rubenOnly` terminal (generic lines and Le
  Prompt's replies unchanged). `COOP_TITLE_ORDER`, `COOP_TITLE_NAMES` and `deadlineMarginText`
  exported (the end card's titles themselves are unchanged). `CoopScene` passes `byRuben`/`refused`.
- `campaign.ts` (new, shared): the campaign's log. `addClear` adds a cleared level: its attempts and
  seconds (summed per level, with how many times it was cleared) and each player's raw numbers from
  the world's `stats` (deaths caused, own, with the key, catches, seconds carried, hanging and on
  plates, doors opened, first ones in, the wall's catches), summed per player name (a reload gives a
  new id, not a new name); the last level whose wall caught nobody keeps its last one in.
  `campaignTitles` awards every title from those totals (largest total, ties share, none for zero; «
  Le Redoublant » last). The first version summed each level's end card instead (at most four titles,
  each with its best holder only), which gave titles to the wrong player with wrong numbers (critic:
  at 5 players « Le Squatteur » F1 40 s against a true F0 93 s).
- Server (`session.ts`): the room keeps one log, started again with the story (`coopStart`), and
  every `coopCleared` carries a copy of it (`campaign`), this level included; the card resent to a
  player who reconnects on it carries it too. So the finale's recap is the same for everyone, after a
  reload or a late join. `COOP_PROTOCOL_VERSION` 11 -> 12 (the message changed). Test:
  `coopSession.test.ts` (the log across a reload and a late join, the resent card, a new story).
- Client: `campaignRecap.ts` lays the log out for the card (levels in campaign order, totals, the
  titles with names and colours; the local dev mode keeps its own log, one per page);
  `coopCleared.ts` `showFinale` (« Semestre validé ! », « Le semestre de Ruben », the team, the totals,
  the levels with attempts and times, the semester's titles, and « Choisir un niveau » / « Voir le
  niveau » leading to the usual card and its level list); `coop.css` (`.coop-finale-*`, a two-column
  card; the semester's titles in `compact` form, each on one line with its number after the holders,
  so ten titles and « Choisir un niveau » fit at 1280 x 720); `CoopScene` shows the finale card after `CAMPAIGN_FINALE` (`coop10c`) from the server's log
  (locally: its own). Tests: `campaignRecap.test.ts` (ordering, sums, totals, texts, every title from
  the raw totals including a player never on top of a level, players followed by name, « Le
  Redoublant », and the bots' whole campaign, every solution and recovery, at 2-5 players: each title
  to the largest true total, with it).

## Skeptic, second round (random play, 2400 runs)

The skeptic's probe (`rand.mts`: the solution, a recovery or the airlock alone cut at a random phase,
10-40 s of random held actions, then a 40 s idle tail; 150 runs x 2-5 players x seeds 1, 23, 37, 41)
found three idle poses that never settle on the map before this round. Each was reproduced on that
map (11 minutes of idle each) before the fix.

1. **A link resting at 5.70 (5 players): fixed.** The trap question's grille shut again by a friend
   with F2 on its left side and F3 on its right, Ruben (F1 on his head) between the grille and F3: F3
   cannot come closer, F2 cannot pass the grille. Fixed by `keepOn` (Deviations, 7): once Ruben has
   opened it, nobody shuts it, so the team is never on both sides of a shut grille (before he opens
   it, everyone is on its near side). Proof: the recovery "a friend prompts the trap question again"
   passes at 2-5 players and fails without `keepOn` (the grille shuts); `coop10cDemo.test.ts`.
2. **An endless 0.225 bob of Ruben hanging in the pit (4 players): engine, not fixed here.** Ruben
   hangs against F0 (on the pit's floor at its left wall) from F2 on the staircase's floor, F1 standing
   between F2 and the pit: F2's slide (the engine's idle anchor slide) stops at F1, whose links are
   slack, so nothing lowers Ruben, and he rubs against F0's side (the wall bob). It is not the depth:
   the same family placed by hand (`blocked.mts`: Ruben's anchor with his neighbours between him and
   the pit) still moves at 80-90 s in 99 of 240 poses with the pit floor at 19 and in 40 of 120 with
   it at 18 (one shallower, as before the redesign; bobs up to 0.545), and none moves in either
   depth with the neighbours behind the anchor (`natural.mts`: 0 of 240, 0 of 120). In a plain room
   (`room.mts`: a floor and a pit, nothing else) the crossed order holds a hanging Ruben at the lip
   with the link at 6.0-6.8 for ever at depth 2 as at 3 (natural order: none). Random play never
   rested past 5.41 on the new map; it is the engine's slide stopping at a body, not this level.
3. **An endless 0.304 bob with a link at 5.44-5.46 (5 players, the airlock): fixed.** The airlock hit
   with Ruben and F3 behind La BU's B wall z: z shut between them and F2 hung wedged between F0 and F1,
   pulled through z. Fixed by leaving z out (Deviations, 6): the team spawns in the airlock and nothing
   shuts behind the switch. Proof: the recovery "a friend hits the switch with Ruben at the back" and
   `coop10cDemo.test.ts` ("no wall shuts behind the airlock's switch": no solid shelf left of x 15
   after a friend's hit with Ruben at x 6.1, links under 5.0 after 20 s idle, 2 and 5 players).

The same probe on this map, and on La BU (coop07) and Le Prompt (coop08) for comparison (2400 runs
each, `randL.mts`):

| | still moving at 40 s | endless (still moving after 120 s more) | resting link > 5.5 (or > 5.45 for 3 s) | deaths | longest link at rest / while playing |
|---|---|---|---|---|---|
| coop10c before | 5 | 2 | 2 | 0 | 5.70 / 6.90 |
| coop10c now | 7 | 2 | 0 | 0 | 5.41 / 6.90 |
| coop07 | 3 | 1 | 0 | 224 | 5.45 / 6.30 |
| coop08 | 11 | 2 | 0 | 0 | 5.40 / 6.20 |

The two endless runs left are both the pit's wall bob (item 2): seed 1 at 4 players (F1 and Ruben
hanging at the pit's left wall, anchors F0 and F2 on the floor, 0.51) and seed 37 at 5 players (Ruben
at the wall from F3 at x 34.87, F2, F1 and F0 behind him in a chain that holds him, 0.073), the same
rate as coop07 (Ruben hanging, 0.089) and coop08 (0.712, twice). The others settle within 60-120 s.

Transient overstretches while playing (6.90 for 0.85 s at 5 players: Ruben held by wall friction
against S1's left face while the friends in the tunnel pull; 6.01 at 3 players) are the engine's:
coop07 reaches 6.30 and coop08 6.20 in the same probe; they end about 1 s after everyone stops.

Paced times: x3 gives 43.3 / 44.3 / 45.8 / 47.3 s, under 45 s at 2-3 players. Not changed: the
shipped La BU gives 38.6 / 48.4 / 57.0 / 66.7 s and Le Prompt 33.0 / 38.5 / 42.9 / 47.4 s with the same
measure (`pacedL.mts`), and `paced()` counts no reading time (the trap question's prompt and answer,
the jury's lines, the signs). See "Open".

The finale card overflowed at 1280 x 720 with ten levels and ten titles (« Choisir un niveau » half
cut off): fixed with the compact title list (Engine and client changes). Rendered from the built
card (`card/shot.mjs`, a file:// page, no server): content 550 px (631 with three holders on four
titles) in a card of 676, the button at 570-615 (611-655); before, 710 / 794 px for 676, the button
at 667-712 (751-796).

## Probes

The second skeptic round's scripts are in `waveD2/coop10c/fix2/` (`lib.mts` imports the worktree):
`rand.mts` and `randL.mts` (the random play above; outputs `new.<seed>.<players>.out` and
`cmp.<level>.<seed>.<players>.out`), `blocked.mts` / `natural.mts` (`FLOOR=18|19`), `room.mts`,
`nokeep.mts` (the recovery with and without `keepOn`), `rec.mts` (recovery times and links),
`pacedL.mts`, `card/` (the finale card's render).

Scripts in `waveD2/coop10c/probes/` in the session's scratchpad (`lib.mts` and):

- `sweep.mts`: the countdown, the friends 0.7 s before to 0.7 s after Ruben in 0.025 s steps, all
  together or F0 alone: lands from -0.375 to +0.275 s (2 players -0.45), at every size.
- `sc.mts`: every shortcut fails in its ATTEMPT (best feet logged), every recovery finishes, with
  their longest links.
- `dash.mts`: the plate's load and hold during Ruben's dash (it goes off at x 67.53, he touches j at
  66.4).
- `idle.mts idle 0 all`: the solution and every recovery cut at every phase boundary and 0.3 s into
  every phase (912 poses, 2-5 players), 30 s idle: no death, longest resting link 5.16; 3 poses still
  move in the last 5 s, all the bridge recovery cut right after the drop: a friend hangs in the pit
  against its left wall from an anchor on S1, who slides towards him (the engine's anchor slide, 0.05
  cell/s) and after about 70 s drops into the pit onto his head; nobody dies, at rest by 75-90 s
  (`pose.mts`, 3 players). The pit 7 deep leaves the hanging friend 1.5 over its floor instead of
  0.6, hence the long slide (0.014-0.018 in 5 s with the 6-deep pit).
- `idle.mts random 25` and `idle.mts randomdown 25` (600 runs each: the solution or a recovery cut at
  a random phase, 20 s of random keys, with random ↓ presses in the second set, then 30 s idle): no
  death, no link past 5.5 at rest (4.82 / 4.91), 5.43 / 5.46 while playing; 1 / 2 runs still moving
  in the last 5 s, the same slide (an anchor on S1 or the floor's edge, a friend hanging in the pit),
  at rest within 90 s.
- In `waveD2/coop10c/fix/` (they import the worktree through a `packages` link there): `stagger.mts`
  and `fling.mts` (a tower placed by hand in state B, leaning or not, its layers walking or not, the
  top trying every jump: the bounds in "Heights"), `tower5walk.mts` (the critic's 5-tower walk: on
  this map the 5th body cannot even join the tower from S1, his link to the pit's floor is 5.0 long),
  `out.mts` / `out2.mts` (out of the pit: lone jumps do not make it, a 2-tower's top does and hauls).
- `times.mts`: bot times, longest links, `paced()` x2 / x2.5 / x3.
- Browser (port 51210, `waveD2/coop10c/design/`, scripts `shots.mjs`, `shots2.mjs`, `shots3.mjs`): the
  start at 2 and 5 players, the staircase at 5, the trap question (Ruben opens), the jury (a friend
  refused, Ruben without power, « Bravo Ruben… »), the door, the finale card after the level, the
  usual card behind it, and the finale card with a whole sample campaign at 5 players; no console
  error.

## Open

- The level is still short: 14.5-15.7 s for the bots (the jury's desk added 1.2 s), `paced()` x3
  43.3-47.3 s, about 43-55 s for a team that knows it, the short end of the rules' 45-60 s (La BU
  12.9 s and Le Prompt 10.9 s are shorter for the bots; their x3 at 2 players is 38.6 and 33.0 s).
- The pit's wall bob (skeptic's second round, item 2): a body hanging at the pit's left wall from an
  anchor whose slide a slack neighbour blocks bobs for ever (2 of 2400 random runs, as in coop07 and
  coop08). Engine (HANDOFF, "Wall bob"); no change of depth avoids it. It is the third part of a finale whose two other
  parts carry the rope and the weights; a richer jury room is the integrator's call.
- The recap lives as long as the room: a server restart, or a room that empties, loses it.
