# coop10c · Soutenance 3/3 · La démo

> « Et maintenant… la démo. »

Files: `packages/shared/src/coop/levels/coop10c.ts` (the level),
`packages/shared/src/coop/levels/coop10c.solution.ts` (bot solution, shortcuts, `bigTeamShortcuts`,
recoveries, `parts` for probes), `packages/client/src/coop/coop10cDemo.test.ts` (the jury's terminal,
the level, the countdown's window, the 3+ shortcut), `packages/client/src/coop/campaignRecap.ts` and
`campaignRecap.test.ts` (the campaign's end card). Check:
`npx tsx packages/shared/scripts/check-coop-level.ts coop10c`.

## Idea

The last of the finale's three parts and of the campaign: Ruben's revenge. The switches (a switch
block and its A/B shelves) and the terminals of the semester, then the jury's terminal, where Ruben
prompts and, for the first time, it works: his prompt is not inverted there, and Claude answers
« Bravo Ruben, ça, c'est un bon prompt. ». Then the door, and winning the level shows the campaign's
end card, « Semestre validé ! », with the recap of the campaign as this team played it.

Only known patterns: La BU's airlock, Les Partiels' staircase on one countdown, Le Prompt's inverted
prompts with twin terminals and its power plate. No deadly hazard at all: every pit is floored, no
spikes, no saw, no deadline (the finale's third part is a celebration and a demo, not a test).

## Map

80 x 19. Rows are y (top 0), x left to right; "floor top 16" means feet at y 16.

```
          11111111112222222222333333333344444444445555555555666666666677777777
012345678901234567890123456789012345678901234567890123456789012345678901234567890
###############################################################...........e...##   7
###############################################################...........e...##   8
###############################################################...........e...##   9
###########################......s........................g...............e..D##  10
###########################..........................qq...grr...jj........eK.D##  11
###########################........4567bbbbbbb#######################pppp#######  12
###########################......23...........##################################  13
#.......z.w....a.................111111.......##################################  14
#.S.....z......a..............................##################################  15
#######################################.......##################################  16
#######################################.......##################################  17
################################################################################  18
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `S` | spawn | x 2-6, floor top 16 | Ruben at x 2, F0 rightmost (`rubenSpawnsLeft`) |
| `z` / `w` / `a` | B wall / switch / A wall | z x 8, w (10, 14), a x 15 (rows 14-15) | the airlock x 9-14 |
| — | the corridor | x 16-26, 2 high, floor top 16 | |
| `1` | S1, shelf B | x 33-38, top 14 (2 over the floor) | |
| `s` | switch | (33, 10), over S1's left end | Ruben's spot 33.5 |
| `2`, `3` | S2h, shelves A | (33, 13), (34, 13): one lower, under s | spareHeads |
| `4`-`7` | S2, shelves A | x 35, 36, 37, 38 one each, top 12 | spareHeads |
| `b` | the bridge, shelf A | x 39-45, top 12 | spareHeads |
| — | the pit under the bridge | x 39-45, floor top 18 (2 under the staircase's floor, 6 under the tunnel) | floored |
| — | the tunnel | x 46-62, floor top 12, 2 high (rows 10-11) | |
| `q` / `g` / `r` | terminal / grille / twin terminal | q x 53-54, g x 58 (rows 10-11), r x 59-60 | « Garde la grille fermée », link `question`, set off; reply « J'ai ouvert la grille en grand. C'était bien la question ? » |
| — | the jury room | x 63-77, rows 7-11 (5 high), floor top 12 | |
| `j` | the jury's terminal | x 64-65, row 11 | « Lance la démo », link `demo`, set on, power `projo`, `rubenOnly`; reply « Bravo Ruben, ça, c'est un bon prompt. » |
| `p` | the projector plate | x 69-72 (3 cells from j) | need W-2 (every friend), link `projo` |
| `e` | exit grille | x 74, rows 7-11 (full height) | link `demo` |
| `K` / `D` | key / door | (75, 11) / x 77, rows 10-11 | |

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). F0 walks in front, Ruben
at the back (as in Les Partiels: the staircase's switch must be at the back of S1, away from the way
out, see "Deviations").

### 1. Le sas (x 1-15, no death)

The A wall a blocks the corridor. Everyone walks into the airlock (x 9-14): F0 against a, Ruben at the
back under the switch w (« Tout le monde dans le sas ! »). He jumps: A to B, a goes, the B wall z shuts
behind them (a shelf cell turns solid only once free). The hit flips the staircase ahead in plain
view (S1 appears, S2, S2h and the bridge go): the level now plays from B. 1.2-1.7 s once in.

### 2. L'escalier (x 27-45, no death)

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
  the level back to B: the bridge goes and the friends drop into the pit, 6 under it. They climb out
  onto the staircase's floor (2 up) and the staircase starts again (recovery "Ruben hops under the
  switch with the friends on the bridge"). From S2h the step up onto S2 is at x 35, clear of the
  switch's column (33): a hop against that step does not hit it; only a hop from x 34.4 or less does.

### 3. La démo (x 46-77, no death)

The trap question (sign « Question piège du jury »): the grille g shuts the tunnel; its terminal q
« Garde la grille fermée » stands 3-5 cells before it, where the back of the line stands from 3
players (at 2 players Ruben steps back 2 cells). A friend's prompt keeps it shut (« C'est fait. »);
Ruben's prompt, inverted as all semester, opens it: « J'ai ouvert la grille en grand. C'était bien la
question ? ». Its twin r on the far side: a grille a friend shuts again with the team on both sides is
reopened by Ruben from his side (recovery "a friend shuts the grille on Ruben").

The jury room (signs « Projo : tous les potes sur la plaque », « Ruben, c'est ta démo ! »): the jury's
terminal j comes first, where Ruben (at the back) stops; the friends walk on past it onto the
projector plate p (need W-2: every friend). The plate powers j. Ruben prompts « Lance la démo », and
for once it works (`rubenOnly`, not inverted): the exit grille e opens, « Bravo Ruben, ça, c'est un
bon prompt. ». A friend's prompt there is refused (« C'est la démo de Ruben : le jury veut le voir
prompter. » / « Désolé, je n'écoute que Ruben. C'est sa soutenance. »); Ruben's before every friend is
on the plate finds no power (« Je n'ai plus de courant. Il manque quelqu'un sur la plaque ? »). Then
F0, in front, takes the key behind e and opens the door; everyone in. 6.6-6.7 s from the bridge.

### Bot times (checker)

| Players | Total | 1 sas | 2 corridor + escalier | 3 tunnel, question, jury, door |
|---|---|---|---|---|
| 2 | 13.3 s | 1.7 s | 5.2 s | 6.7 s |
| 3 | 13.8 s | 1.5 s | 5.7 s | 6.6 s |
| 4 | 14.3 s | 1.4 s | 6.4 s | 6.7 s |
| 5 | 14.8 s | 1.2 s | 7.1 s | 6.7 s |

The bots know every countdown. `paced()` (each phase preceded by a pause where nobody moves): x2
26.8-29.7 s, x2.5 33.5-37.1 s, x3 40.1-44.5 s. A team that knows the level should take 35-50 s: the
short end of the rules (45-60 s), like La BU and Le Prompt; see "Open".

## Heights, windows and margins

| Spot | Height | Reached by | Why not otherwise |
|---|---|---|---|
| S2 / S2h | 4 / 3 over the floor | the countdown | S1 to the tunnel is 7 cells and 2 up (shortcut); the roof (10) caps a 2-tower on S1 (shortcut, best feet 11.08-11.75 over the pit, far short of the tunnel) |
| The tunnel from the pit | 6 | climbing out on the left (2) and the staircase again | a 4-tower in the pit tops at feet 12.30 against the lip's 12 (shortcut, measured at 4 players; the rules' 0.3 exactly); a 5-tower needs the staircase's floor as a step, at the pit's left edge, 6.5 cells from the tunnel (computed) |
| q | — | the back of the line (Ruben from 3 players), or Ruben 2 cells back | — |
| j and p | 3 cells apart | Ruben at j, every friend on p | Ruben on the plate cannot touch j; leaving it he reaches j 0.16 s after its 0.15 s hold ran out (`dash.mts`) |

Longest links in the bot runs: 4.29-4.68 (the door). Recoveries: up to 5.05 (the grille shut on
Ruben). Random play: 5.40-5.45 while playing, 5.40 at rest at worst.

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
| a jump from S1 straight to the tunnel | F0 runs along S1 and leaps | 7 cells and 2 up: he lands in the pit (best feet 11.71-12.13 over it) |
| a 2-tower on S1 to the tunnel | F1 on F0's head at S1's right end leaps (F0 alone at 2 players) | the roof caps the jump: the pit |
| a tower in the pit to the tunnel | everyone under S1 into the pit, Ruben the base of the tallest tower (up to 4), the top jumps for the tunnel | 6 up: a 4-tower's top reaches feet 12.30 (4 players), a 3-tower 13.20, a 2-tower 14.10; the lip is at 12 |
| a friend prompts the trap question | Ruben's neighbour on q prompts, F0 walks on | « Garde la grille fermée » keeps it shut |
| Ruben prompts the demo with the plate empty | the friends stop short of the plate (at 5 players one stands on it, 1 of 4) | no power |
| Ruben holds the plate and dashes to the terminal (3+) | Ruben on the plate's left end with every friend but F0 (W-2 with him), F0 off it against e; Ruben runs to j pressing ↓ from the first step he touches it | the plate holds 0.15 s; Ruben touches j 0.16 s after it went off |

Not a shortcut at 2 players: F0 waiting beyond the plate while Ruben stands on it. When Ruben walks to
j he drags F0 onto the plate (5.4 at most between them), which is the solution.

### Accepted

- **A hit, then towers or a haul (Les Partiels' accepted route).** Ruben alone hits s from S1 (A); the
  friends reach S2h (3 up) with 2-towers, or Ruben on S2h hauls them over the shelves (not built by the bots). Slower than the
  countdown, and it is how a team that missed entirely gets back. At 2 players only the haul is left.
- **Anyone hits the airlock's switch.** The bots send Ruben; any friend under w does the same.
- **A friend at the jury's terminal before the plate is full.** Refused, then the right way.
- **The airlock's switch cannot be used to flip the staircase back.** Not a shortcut, checked by hand
  in the map: a body that walks back into the airlock and hits w (B to A) is walled in by a (A) on its
  right until he hits again; the staircase in A (S2h, S2 and the bridge there, S1 gone) is never
  reachable with the team past the airlock.

## Recoveries (played to the end at 2-5 players)

| Recovery | The mistake | The way back | Bot times 2 / 3 / 4 / 5 |
|---|---|---|---|
| the airlock hit with Ruben outside | Ruben's neighbour hits w with Ruben still left of z: z shuts between them | he hits again (z opens, a is back), Ruben walks in under w and hits | 14.9 / 15.8 / 16.1 / 16.5 s |
| a late jumper at the countdown | F0 jumps 0.6 s after the others: he drops to the floor | Ruben jumps again on S2h (B), everyone back to the approach, the countdown again | 17.6 / 19.1 / 20.9 / 22.4 s |
| Ruben hops under the switch with the friends on the bridge | Ruben hops on S2h under s: the bridge goes, the friends drop into the pit | out of the pit onto the floor (2 up), the staircase again | 19.2 / 20.9 / 22.6 / 24.3 s |
| a friend shuts the grille on Ruben | Ruben's neighbour prompts at r with Ruben still before the grille | Ruben walks back to q and opens it | 14.4 / 14.8 / 15.3 / 15.8 s |
| Ruben prompts the demo too early | Ruben prompts before every friend is on the plate: no power | the friends step on, Ruben prompts again | 13.9 / 14.3 / 14.9 / 15.4 s |

## Deadly moments

None: every pit has a floor, no spikes, saw or deadline, and nobody can leave the level. The first
beats never kill because nothing does.

## Ruben's active moment

All of it: at the back of the line he hits the airlock's switch (the bots' way), his head hits the
staircase's switch on the countdown, his inverted prompt answers the trap question, and his prompt at
the jury's terminal, the first one of the semester to do what it says, opens the way to the door.

## Communication moment

« Tout le monde dans le sas ! » (z shuts behind the hit), « 3, 2, 1, saute ! » (the friends within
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
4. **The pit under the bridge is 6 deep, floored** (Les Partiels' is 5): a 4-tower would reach the tunnel from it
   (computed: feet 11.3 against the lip at 12), from 4 players.

## Engine and client changes (each with tests)

- `levelFormat.ts`: terminal option `rubenOnly`. `props.ts`: such a terminal refuses a friend's ↓
  (event `terminal` with `refused: true`, nothing changes) and does Ruben's prompt as written
  (`invertsFor`), alone or in a `together` group; power is checked after the refusal. Every other
  terminal is unchanged. Tests: `coop10cDemo.test.ts` ("the jury's terminal").
- `titles.ts`: `terminalQuip` takes `who: { byRuben, refused }`: the level's `reply` for Ruben's
  prompt that worked, a refusal line for a friend at a `rubenOnly` terminal (generic lines and Le
  Prompt's replies unchanged). `CoopTitle.count`: the number behind each title (deaths, catches, whole
  seconds; 1 for the door and the first in; « Le Redoublant »: the wall's catches, 0 for the last one
  in), for the recap; `COOP_TITLE_ORDER` exported. `CoopScene` passes `byRuben`/`refused`.
- Client: `campaignRecap.ts` (the recap: one per room link online, one per page locally; the same card
  twice in a row counts once; reset when the story starts again, `CoopLobbyScene` on `coopIntro`);
  `coopCleared.ts` `showFinale` (« Semestre validé ! », « Le semestre de Ruben », the team, the totals,
  the levels with attempts and times, the semester's titles, and « Choisir un niveau » / « Voir le
  niveau » leading to the usual card and its level list); `coop.css` (`.coop-finale-*`, a two-column
  card); `CoopScene` adds every end card (online: the server's `coopCleared`, which already carries
  attempts, seconds and titles; locally: the world's) to the session's recap and shows the finale card
  after `CAMPAIGN_FINALE` (`coop10c`). Tests: `campaignRecap.test.ts` (ordering, sums, totals, texts,
  titles summed, « Le Redoublant », dedup, sessions, and the bots' whole campaign at 2 players).
- No server change: the recap is built from the end cards the server already sends. A player who
  joined late sees the levels he played.

## Probes

Scripts in `waveD2/coop10c/probes/` in the session's scratchpad (`lib.mts` and):

- `sweep.mts`: the countdown, the friends 0.7 s before to 0.7 s after Ruben in 0.025 s steps, all
  together or F0 alone: lands from -0.375 to +0.275 s (2 players -0.45), at every size.
- `sc.mts`: every shortcut fails in its ATTEMPT (best feet logged), every recovery finishes, with
  their longest links.
- `dash.mts`: the plate's load and hold during Ruben's dash (it goes off at x 67.53, he touches j at
  66.4).
- `idle.mts idle 0 all`: the solution and every recovery cut at every phase boundary and 0.3 s into
  every phase (816 poses, 2-5 players), 30 s idle: no death, longest resting link 4.66; 3 poses still
  move 0.014-0.018 in the last 5 s (the bridge recovery, a friend hanging against the pit's left wall
  sinking to its floor: at rest by 30 s, `pose.mts`).
- `idle.mts random 25` and `idle.mts randomdown 25` (600 runs each: the solution or a recovery cut at
  a random phase, 20 s of random keys, with random ↓ presses in the second set, then 30 s idle): no
  death, no link past 5.5 at rest (5.40 / 5.05), 5.44 / 5.45 while playing; one run still moving 0.030
  in the last 5 s (5 players, a friend in the pit hanging off the staircase's floor), at rest 30 s
  later.
- `times.mts`: bot times, longest links, `paced()` x2 / x2.5 / x3.
- Browser (port 51210, `waveD2/coop10c/design/`, scripts `shots.mjs`, `shots2.mjs`, `shots3.mjs`): the
  start at 2 and 5 players, the staircase at 5, the trap question (Ruben opens), the jury (a friend
  refused, Ruben without power, « Bravo Ruben… »), the door, the finale card after the level, the
  usual card behind it, and the finale card with a whole sample campaign at 5 players; no console
  error.

## Open

- The level is short: 13-15 s for the bots, about 35-50 s for a team that knows it, under the rules'
  45-60 s (La BU 12.9 s and Le Prompt 10.9 s are shorter). It is the third part of a finale whose two
  other parts carry the rope and the weights; the integrator may want a richer jury room.
- The recap is this screen's own: a player who reconnects in the middle of the campaign keeps what he
  saw before (the link survives a reconnect), one who joined late sees only what he played.
- In the level list the finale is « Niveau 10 » until coop10a and coop10b are registered before it.
