# coop08 · Le Prompt

> « Claude, fais mon projet stp. »

Files: `packages/shared/src/coop/levels/coop08.ts` (the level),
`packages/shared/src/coop/levels/coop08.solution.ts` (bot solution, shortcuts, recoveries),
`packages/client/src/coop/coop08Prompt.test.ts` (towers, the together window, the heavy plate's power,
the hop from beside Ruben, the platform sent back up, the controls of the two soft-lock fixes).
Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop08`.

## Idea

« Quand Ruben prompte, Claude fait l'inverse… et parfois c'est ce qu'il faut. » Every terminal
("Claude") does what its prompt says when a friend types it (↓ in front of it), and the opposite
when Ruben does, with a French bubble. Three beats: the demo (a friend's prompt works, Ruben's shuts
the way), the reversal (the prompt is wrong, so only Ruben's prompt helps: « Ruben, vas-y, toi ! »),
and both at once (a double terminal: Ruben's inverted prompt and a friend's direct one within a
second: « 3, 2, 1, Entrée ! »), with the heavy plate under it that the whole team stands on, Ruben
under the terminals and a friend on his head who types.

## Map

48 x 15. Rows are y (top 0), x left to right; "top 12" means feet at y 12.

```
          1111111111222222222233333333334444444444
01234567890123456789012345678901234567890123456789
################################################   0
################################################   1
#########################...........xxcyy.e..###   2
#########################.............c...e..###   3
#########################.............c...e..###   4
#########################...........uuc...e.D###   5
#########################...........vvc..Ke.D###   6
#########################.######qqqqqq#..#######   7
#........g.....h..PPP.....#############~~#######   8
#........g.....h..........######################   9
#........g.....h..........######################  10
#S....11.g44.22h55.33.....######################  11
#####################.....######################  12
#####################.....######################  13
################################################  14
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| — | corridor | x 1-20, floor top 12, 4 high (ceiling at y 8, on to x 24 over the dip) | |
| `1` | terminal « Ouvre la grille » | x 6-7, row 11 | link `demo`, set on; reply « J'ai fermé la grille, comme demandé. Autre chose ? » |
| `g` | gate | x 9, rows 8-11 (shut) | link `demo` |
| `4` | terminal « Ouvre la grille », twin of `1` | x 10-11, row 11, on `g`'s far side | the same as `1` |
| `2` | terminal « Ouvre la grille » | x 13-14, row 11 | link `essai`, set off; the same reply |
| `h` | gate, inverted | x 15, rows 8-11 (open) | link `essai` |
| `5` | terminal « Ouvre la grille », twin of `2` | x 16-17, row 11, on `h`'s far side | the same as `2` |
| `3` | terminal « Monte la plateforme » | x 19-20, row 11, under the stowed platform | link `plateforme`, set off; reply « J'ai descendu la plateforme. C'était bien ça, l'idée ? » |
| `P` | mover, 3 wide | stowed at x 18-20, top 8 (flush under the ceiling); on: x 23-25, top 9.5 | link `plateforme`, dx 5, dy 1.5, speed 3 |
| — | dip | x 21-25, floor top 14 (2 under the corridor), its left part (x 21-24) under the ceiling (y 8) | |
| — | chimney | x 25, open from the dip up to the reading room (y 2) | |
| — | ledge | x 26-35, top 7, its lip at (26, 7) | |
| `q` | plate, the heavy plate | x 32-37, top 7 (the ledge's right end) | need W, the whole team (3 / 4 / 5 / 6 at 2 / 3 / 4 / 5 players), link `courant` |
| `v` | terminal « Verrouille la sortie » | x 36-37, row 6 (where Ruben stands on `q`) | link `sortie`, set off, together `entree`, power `courant`; reply « J'ai ouvert la sortie. C'est ce que vous vouliez vraiment, non ? » |
| `u` | terminal « Ouvre la cage » | x 36-37, row 5 (where a friend on Ruben's head is) | link `cage`, set on, together `entree`, power `courant`; reply « J'ai fermé la cage à double tour. Vous me remercierez plus tard. » |
| `c` | gate, the cage | x 38, rows 2-6, right against the plate (x 40 before the traps) | link `cage` |
| — | the cage's pit (trap) | x 39-40, row 7 open, `~` in row 8: deadly one under the floor | |
| `x` / `y` | spikes, on the ceiling (trap) | x 36-37 (over the stack) / x 39-40 (over the pit), row 2: points y 2-2.45 | dir down |
| `K` | key | x 41, row 6, between the cage's pit and the exit grille | |
| `e` | gate, the exit | x 42, rows 2-6 | link `sortie` |
| `D` | door | x 44, rows 5-6 | |

The high terminal `u` is drawn on top of the low one's monitor (`terminalBelow`); both screens
are veiled grey with an orange power sign while the plate does not hold the whole team, and a wire
runs from the plate to the stack. Signs over the ledge: « Tout le monde sur la plaque, » « un pote
sur la tête de Ruben » « « 3, 2, 1, Entrée ! » », and « Ça mord ! » over the cage's pit.

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Ruben spawns at the
front of the line (on the right) and stays there; "his neighbour" is the last friend.

### 1. La démo (x 1-17, no death)

The line walks to the shut grille `g`: Ruben, in front, against it (x 8.5), his neighbour on
terminal 1, who types it (« Ouvre la grille »): `g` opens. Ruben walks on to terminal 2 (x 13.5)
and types it: Claude shuts the grille `h` in front of him (« J'ai fermé la grille, comme demandé.
Autre chose ? »). Ruben steps up to `h`, his neighbour types terminal 2 again: it opens.

- Ruben typing terminal 1 first (he reaches it first) gets the same bubble and `g` stays shut; a
  friend types it after him (recovery "Ruben types terminal 1").
- Each grille's terminal has a twin on the grille's far side (`4` for `g`, `5` for `h`, the same
  link and prompt). Nothing makes the team walk in Ruben's order: friends who walked on past the
  open `h` (or past `g`) while Ruben, behind, types terminal 2 (or goes back to terminal 1) are shut
  out of his side. A friend types the twin on their side and the grille opens (recoveries "Ruben
  shuts h behind the team", "Ruben shuts g behind the team"). Whatever the sides, a friend is on one
  of them with a terminal: no grille of the demo can lock anyone out. Without the twins (the first
  version) only the R-hold restart cleared it (`coop08Prompt.test.ts` keeps that control).
- Nothing in this beat can hurt: a corridor, two grilles, five terminals.

### 2. Le retournement (x 17-35, no death)

On to terminal 3, Ruben in front (x 19.5). The platform is stowed flush under the ceiling right
above it: « Monte la plateforme » is already true. A friend types it: « C'est fait. », nothing
moves. Ruben types it (« Ruben, vas-y, toi ! »): Claude brings it down and out, diagonally, over the
dip (1.75 s). Then the climb, in line order, Ruben first: each one hops from the corridor's end
(x 20.4) onto the platform's left third (x 23.45, a 2.5-cell hop up 2.5), the one before him (on its
middle, x 24.4) steps into the chimney (its right third, x 25.5) and jumps onto the ledge while the
newcomer takes the middle. The last one up steps into the chimney and jumps.

- The rope decides the order of the climb: from the ledge only the platform is within reach of a
  neighbour, so two of the chain are on the platform when one jumps up. Longest link of the climb:
  4.97 (5 players).
- A friend who types « Monte la plateforme » while someone stands on it sends it back up: the
  ceiling stops the rider's head (lifted at most 0.6) and the platform slides away under him: he
  drops into the dip (or onto the corridor's end when it carried him back under the ceiling); in
  the chimney he is carried left under the ceiling first, never pressed into its corner (the coop06
  "lintel lock" needs a body dragged against the rope's stop: no link passes 5.4 here). Ruben hops
  out of the dip and types it again (recovery "a friend sends the platform back up under Ruben").
- Walking back off the platform drops into the dip (2 deep): a hop gets out (recovery "Ruben drops
  off the platform into the dip").

### 3. Le double terminal (x 26-44, the deadly moments since the traps)

Ruben walks onto the heavy plate's right end (x 36.5): he stands in the low terminal `v`. His
neighbour climbs onto his head: he is in the high terminal `u`. The others stand on the plate's left
part (x 32-35): it needs the whole team. « 3, 2, 1, Entrée ! »: Ruben types `v` (« Verrouille la
sortie »: Claude opens the exit grille), his neighbour types `u` (« Ouvre la cage »): both within a
second, the cage's grille and the exit grille open. Behind the cage's grille is its pit (traps,
2026-12-01): Ruben walks to the grille's cell (x 38.45) carrying his neighbour, who steps down
behind him (x 37.5; a jump from Ruben's head would meet the ceiling spikes), the others close up
behind (0.95 apart). Then they jump the pit one at a time in rope order, Ruben first (he lands on
the key, x 41.45, and takes it): whoever jumps has one rope neighbour across already and the other
right behind him at the brink, so no link is stretched over the pit. The ones across move up
towards the door, the first there opens it and goes in, and everyone follows.

- A completed pair applies both terminals at once, each as its typist makes it: the cage opens only
  for a friend's `u`, the exit only for Ruben's `v`. The key lies between the two grilles and the
  door is past both: the last pair to complete must be a friend at `u` and Ruben at `v`. Any other
  pair (Ruben alone, `v` then a jump into `u`; one friend alone; the two swapped) leaves one grille
  shut or shuts one again.
- Why the whole team (need W): a pair made after someone went through would shut a grille between
  him and the others for good. Ruben's own pair (`v`, then a hop into `u`) shuts the cage, and only
  a friend's `u` reopens it; a friends-only pair shuts the exit, and only Ruben's `v` reopens it. With
  the first version's W-2, Ruben alone powered the plate at 2-3 players: after his neighbour had
  gone into the cage with the key, Ruben's pair shut it behind him and only the R-hold restart
  cleared it. With W nobody can be past `c` while a pair completes: the plate stays powered 0.15 s
  after a weight leaves, and past `c` (x 38, now against the plate) lies its pit; a body leaving
  the plate's edge is still in the grille's cell 0.15 s later (7 cells/s), and a gate never closes
  on a body: shortcuts "Ruben shuts the cage behind his
  friend" and "the friends shut the exit in front of Ruben" fail, and the test keeps the W-2 control
  (the cage shuts and the team never gets in). A wrong pair made with everyone on the plate is
  redone at once.
- Either typist may go first: the pair completes when the second press comes at most 1.0 s after
  the first (120 steps), whichever it is (`coop08Prompt.test.ts`: -0.95 to +0.95 s open, ±1.2 s
  nothing). A press out of step does nothing (Claude: « Il faut valider les deux terminaux en même
  temps. 3, 2, 1, Entrée ! », and the countdown ring on the monitor); they count down again
  (recovery "the double terminal out of step").
- Without the whole team on the plate a press does nothing (Claude: « Je n'ai plus de courant. Il
  manque quelqu'un sur la plaque ? »), at every size (`coop08Prompt.test.ts`: F0 off the plate at
  x 31, both presses unpowered, both grilles shut).
- The stack on Ruben's head is the hint (the sign), not a must: a friend beside Ruben on the plate
  (its right half, x 37.45, also under the terminals) who jumps straight up and types `u` within
  the plate's 0.15 s hold completes the pair with Ruben's `v` (accepted; `coop08Prompt.test.ts`:
  typed 2 to 16 steps after take-off opens at 2-5 players, 18 or more finds the plate unpowered).
  The first version claimed the stack was needed at 4 players: it was not, for the same reason.

### Bot times (checker)

| Players | Total | Beat 1 | Beat 2 | Beat 3 |
|---|---|---|---|---|
| 2 | 11.8 s | 1.8 s | 5.3 s | 4.6 s |
| 3 | 14.1 s | 1.6 s | 7.1 s | 5.3 s |
| 4 | 16.3 s | 1.5 s | 8.7 s | 5.9 s |
| 5 | 18.6 s | 1.4 s | 10.1 s | 6.7 s |

(Since the traps of 2026-12-01; before them 10.9 / 12.7 / 14.2 / 15.7 s. Beat 3 grew by the jumps
over the cage's pit, one at a time.)

The bots know every prompt and type both terminals on the same step. Players who know the level
should take 45-60 s: the reading of five prompts, Ruben's two gags, the platform's 1.75 s, one climb
per player, the stack on the plate and the countdown. It is a short level; its time goes into
reading and talking, not into execution.

## Heights, windows and margins

| Spot | Height | Reached by | Margin / why not otherwise |
|---|---|---|---|
| Corridor | 4 high | — | a lone jump's head peaks at 3.9 (0.1 under the ceiling); a 4-tower stands (3.6) but its top jumps 0.4 |
| Platform, down | top 9.5, 2.5 over the corridor | a hop from the corridor's end (x 20.4 to 23.45) | 0.5 (the jump peaks at 3.0) |
| Ledge | top 7, 2.5 over the platform | a jump from the platform's right third, up the chimney | 0.5; from its left third or middle the ceiling (y 8) caps the head |
| Platform, stowed | top 8, flush under the ceiling | — | nobody fits on it (0 headroom); a jump through it from below bonks the ceiling |
| Ledge by towers | — | — | best top 7.4 (a 5-tower in the dip, leaning into the chimney): 0.4 under the ledge. From the corridor's floor (it ends at x 21, 4 cells from the chimney) no leaning stack gets a head into the chimney; the ceiling caps the rest (placed stacks of 4 and 5, leaning 0 to 0.78 a level, `coop08Prompt.test.ts`) |
| The key | between the cage's pit and `e` | a jump of 3 over the pit from the grille's cell, once the pair opened `c` | both grilles are full height; from the floor the jump's head (3.1) stays 0.65 under the ceiling spikes |

Windows: the double terminal ±1.0 s (either first); every other press is untimed. The bots use 0 s.

Rope reach (centre to centre, along the path): the climber in the chimney to his neighbour on the
platform's middle 1.1, on the ledge (x 27.3) 4.0-4.7 (round the ceiling's corner at (25, 8) and the
lip); the newcomer at the corridor's end to the one on the platform's middle 4.7. Longest link in the
bot runs: 4.82 / 4.83 / 4.84 / 4.83 (2 / 3 / 4 / 5 players, all in the climb; before the traps
4.99-5.21, while walking to the door, which is now done in rope order over the pit).

## Variants by team size

No cell or thing changes with the team size. The heavy plate needs the whole team (W: 3 / 4 / 5 / 6
at 2 / 3 / 4 / 5 players), at every size: Ruben under the terminals, the typist on his head (or
beside him, see beat 3), the others side by side on its left part (x 32-35: room for four).

- The climb takes one hop and one jump per player; at 5 players beat 2 is the longest part (10 s).

## Shortcuts

Each shortcut in `coop08.solution.ts` plays the solution up to the beat it tries to skip, then
`ATTEMPT` phases, then what would finish the level. All fail in their `ATTEMPT` phases at 2, 3, 4
and 5 players (`coopLevels.test.ts`).

| Shortcut | What the bots try | Why it fails |
|---|---|---|
| a tower in the dip, leaning into the chimney | the platform stowed: Ruben the base in the dip, everyone climbs on, each one leaning 0.35 right, the top jumps for the ledge | in the dip (floor 14) a 5-tower's top peaks at feet 7.4; the bots cannot even climb the 4th head from the dip's floor; placed stacks (the test) do no better |
| a tower at the corridor's end, leaning into the chimney | the same from the corridor's floor (base x 20.6, leaning 0.6) | the floor ends 4 cells from the chimney and the ceiling (y 8) runs over the dip's left part: every head stays under it (placed leaning stacks of 4-5 included) |
| the friends type the platform's prompt | Ruben in the dip, his neighbour types « Monte la plateforme » twice and hops for where the platform would be | it stays stowed: a friend's « Monte » keeps it up |
| Ruben types both terminals | everyone on the plate, Ruben types `v`, jumps and types `u` within the second (and the plate's hold) | Claude inverts both: the exit opens, the cage stays shut |
| a friend types both terminals | everyone on the plate, Ruben's neighbour on its right half types `v`, jumps and types `u` | both as written: the cage opens, the exit stays locked |
| Ruben shuts the cage behind his friend | after the right pair: his neighbour steps down to the grille's cell and jumps the cage's pit onto the key (x 41.5), Ruben on the plate's right end (x 37.45, within the rope's reach of the key); the neighbour's other rope neighbour rides on Ruben's head meanwhile, then jumps the pit onto his friend's head at 3 players (the chain's free end) or waits in the grille's cell from 4; the others on the plate. Ruben types `v`, hops and types `u` | the plate needs the whole team: unpowered, the cage stays open. With W-2 (control in the test, 2-3 players) it shuts and the team never gets in. (Before the traps the next friend waited at x 38.5, now the grille's cell: there he would keep the grille open himself) |
| the friend walks off Ruben's head into the cage's pit (trap) | after the right pair, the friend on Ruben's head walks straight off it through the open cage for the key, as before the traps | falls into the pit and dies (x 40.2-40.6) at 2-5 players. Without the pit the level is won (control probe) |
| the friend on Ruben's head jumps for joy (trap) | after the right pair, the friend on Ruben's head jumps straight up | his head reaches y 2.2: dies on the ceiling spikes over the stack (x 36.6) at 2-5 players. Without them he lands back on Ruben's head and the level is won (control probe) |
| the friend leaps from Ruben's head over the pit (trap) | after the right pair, the friend on Ruben's head leaps from it for the key (a full jump, steering right) | dies at 2-5 players: at 2 on the ceiling spikes over the pit (x 38.7), from 3 in the pit, held back by his rope to the next friend still on the plate. Without the traps the level is won (control probe) |
| the friends shut the exit in front of Ruben | after the right pair: his neighbour steps down onto the plate's right half, Ruben jumps the cage's pit onto the key, the friends on the plate; Ruben's neighbour types `v`, hops and types `u` | unpowered without Ruben: the exit stays open. With W-2 it shut at every size (no lock there: Ruben could walk back through the open cage and redo the pair; past the exit he would be locked out, but then his neighbour, within 5.4 of him, cannot be on the plate that W-2 needed every friend on) |

Closed during the design: the first chimney had the corridor's floor end 2 cells from it (dip x
23-25): a 4-tower leaning 0.7 a level from the corridor's end (or a 5-tower leaning 0.6) put its top's
head in the chimney at feet 9.3 / 8.4 and jumped onto the ledge (placed stacks at 4-5 players). The
dip is now 5 wide with the ceiling over its left part. Before that the platform came down 2 cells
from the ledge's face with open sky above the whole dip, and a tower leaning out from the corridor's
end into that sky could reach the ledge at 4-5 players; hence the 1-wide chimney.

Not applicable here (the generic list of the campaign): no crate, seesaw, balance, spring, switch,
fragile floor or deadline; nothing is reached by the rope's stretch (the ledge is reached by a jump
from the platform; the rope only holds the climbers' order).

### Accepted

- **Any arrangement on the plate.** The pair needs a friend at `u` and Ruben at `v` with the whole
  team on the plate. The friend at `u` may stand beside Ruben on the plate's right half and hop into
  `u` within the plate's 0.15 s hold instead of standing on his head, at every size (the critic's
  probe found it at 4 players, where the first version claimed the stack was needed; measured at 2-5
  players in `coop08Prompt.test.ts`). The pair, the inverted and the direct prompt and the countdown
  stay; only the stack is optional.
- **Two pairs instead of one.** A wrong pair first (two friends: the cage opens) then the right one
  works; only the last pair counts.
- **Hauling after the first one up.** Once someone is on the ledge he can haul the others up the
  chimney instead of their climbing the platform (the first one up always needs Ruben's prompt).
- **Climbing order.** The bots climb Ruben first; any order works as long as the next one is on the
  platform when one jumps up (the rope).
- **The demo's second terminal is optional.** `h` starts open: a team can walk past terminal 2
  without typing it. It is there for Ruben to try (the sign « À toi, Ruben ! »), in any order: if
  the friends are already past `h`, they reopen it from their side (twin `5`).

## Deadly moments

Two since the traps of 2026-12-01 (none before), both late, both in beat 3 after the countdown, both
readable before they happen (details in "Traps (2026-12-01)"):

1. The cage's pit (x 39-40, deadly one under the floor), between the cage's grille and the key:
   walking off Ruben's head (or the grille's cell) into it, or being pulled into it by a rope left
   behind on the plate.
2. The ceiling spikes over the stack and the pit: a jump from Ruben's head (or any head there).

Beats 1 and 2 still cannot kill: no pit there can (the dip has a floor 2 down), the ledge's lip drops
into the chimney and the dip.

## Traps (2026-12-01)

Dorian asked for harder levels from 5 on. Both traps are late, in beat 3 after « Entrée ! »: the
demo and the climb stay without hazard (the climb's dip is where its recoveries land, and the
corridor and the ledge are where the team queues, so no trap fits there without killing an idle or
queuing team).

| Trap | Where | What it punishes | Why it is fair |
|---|---|---|---|
| The cage's pit | x 39-40, open in row 7, `~` in row 8 (deadly one under the floor); the cage's grille `c` moved from x 40 to x 38, right against the plate, so the pit lies between the grille and the key (x 41) | Walking off Ruben's head (or out of the grille's cell) for the key, as the level played before; leaping across with the next rope neighbour left far behind (the rope holds the leaper short) | Shut, the grille walls the pit off: nobody falls in, nobody is shoved in while the team crowds the plate (gates stop shoves), and nothing about the countdown changes. Open, it is 2 wide (a jump of 3 from the grille's cell, x 38.45, to the key's cell, x 41.45: well within a lone jump), in plain view under « Ça mord ! ». Across, the key's cell, the exit grille's cell and x 43 give room to land, and a friend standing across with his rope taut to the plate is pulled to the pit's edge (x 41.14, 30 s probed at 3-5 players) but not in |
| Ceiling spikes | row 2, x 36-37 (over the stack) and x 39-40 (over the pit); points y 2-2.45 | A jump from Ruben's head: straight up for joy, or a leap for the key | Out of reach from the floor (the head peaks at 3.1, 0.65 under the points): every jump of the level (the mount onto Ruben, the hop into the high terminal from beside him, Ruben's own hop, the pit's jump) is safe. Only a head's jump (head at 2.2) reaches them, and the friend on Ruben's head can always step down first |

Deadly moments: 2 (none before). Bot times: 11.8 / 14.1 / 16.3 / 18.6 s at 2 / 3 / 4 / 5 players
(10.9 / 12.7 / 14.2 / 15.7 before).

The solution: after the pair Ruben carries his neighbour to the grille's cell, the neighbour steps
down behind him, the others close up 0.95 apart, and they jump the pit one at a time in rope order,
Ruben first (he takes the key): each jumper has one neighbour across and the other at the brink
behind him, so the longest link stays 4.84 (in the climb). Players will more likely send the friend
on Ruben's head first; that works too (probe: he lands with the next friend 4.85 away, is pulled to
the edge and stays there, idle 30 s at 2-5 players), as long as the others follow closely.

The shortcuts "Ruben shuts the cage behind his friend" and "the friends shut the exit in front of
Ruben" now cross the pit to reach the key; their poses changed (see "Shortcuts") but they still
fail in their ATTEMPT phase at 2-5 players, and `coop08Prompt.test.ts` (W-2 control included)
passes unchanged. New shortcuts, all failing by death at 2-5 players and all winning without the
traps (control probes, 0 deaths): "the friend walks off Ruben's head into the cage's pit", "the
friend on Ruben's head jumps for joy", "the friend leaps from Ruben's head over the pit".

Trade-offs: the walk off Ruben's head for the key was the natural ending and now kills: players who
knew the level will die there once (the sign and the open pit are in view the moment the cage
opens). The leap from Ruben's head at 3-5 players kills through the rope rather than the spikes,
which may feel unfair to the leaper; it teaches the level's rope rule (move together). The
ceiling spikes are mostly a deterrent: they only bite a jump from a head. Not done: a browser look
(no dev server port given), random play.

## Ruben's active moment

Three: he tries terminal 2 (the demo's gag), he is the only one whose « Monte la plateforme » brings
the platform down, and he is the base of the stack on the heavy plate, typing the exit's terminal
himself on « Entrée ! ». He stands on the plate for about 3 s.

## Communication moment

« Ruben, vas-y, toi ! » at terminal 3 (the friends' prompt does nothing; the sign says it), and
« 3, 2, 1, Entrée ! » for the double terminal (the sign, and Claude's bubble after a press out of
step), and « tout le monde sur la plaque ! » when Claude has no power.

## Recoveries

All finish at 2, 3, 4 and 5 players (`coopLevels.test.ts`):

| Recovery | Times (2 / 3 / 4 / 5) |
|---|---|
| Ruben types terminal 1 (g stays shut; his neighbour types it after him) | 12.3 / 14.6 / 16.8 / 19.1 s |
| Ruben shuts g behind the team (everyone past g, Ruben back to terminal 1 types it; idle 3 s; F0 types the twin `4`) | 17.9 / 19.8 / 21.7 / 23.9 s |
| Ruben shuts h behind the team (everyone past h, Ruben back to terminal 2 types it; idle 3 s; F0 types the twin `5`) | 17.9 / 19.8 / 21.7 / 23.9 s |
| a friend sends the platform back up under Ruben (he drops into the dip, hops out, types again) | 23.5 / 25.8 / 27.9 / 30.3 s |
| Ruben drops off the platform into the dip (idle 5 s, hops out, climbs again) | 18.6 / 20.8 / 23.0 / 25.4 s |
| the double terminal out of step (1.3 s apart: nothing; then together) | 13.8 / 16.1 / 18.3 / 20.6 s |

(Times since the traps of 2026-12-01, which add the crossing of the cage's pit to each.)

The two "shuts ... behind the team" recoveries are the critic's soft-locks played to the end; on the
level without the twins they stall where F0 types the twin (`coop08Prompt.test.ts`, control).

## Probes

- Idle sweep since the traps (2026-12-01): the solution cut at every phase boundary and 0.3 s into
  every phase, then 30 s idle: 270 runs; over the 6 recoveries 1876 runs. The only deaths (10 and
  60) are all the same pose: the cut falls 0.3 s into a friend's jump over the cage's pit, he is in
  the air over it with his keys let go and drops in. Nobody standing still dies; links at the end at
  most 4.72. A team standing on the plate, at the brink or across is safe: the shut grille walls the
  pit off until the pair.
- Idle sweep before the traps: the solution cut at every phase boundary and 0.3 s into every phase (250 poses over
  2-5 players, after the critic fixes), then everyone idle 30 s: no death, no body moving in the last
  5 s, longest link 5.08.
- The platform sent back up: at every phase boundary of the climb, the friend in front of terminal 3
  types it, then idle 90 s (46 runs, again after the critic fixes): no death, every body still at the
  end, longest link 4.97.
- Random play: from every phase boundary, 8 seeds of random keys for 12 s, then 60 s idle (984 runs
  over 2-5 players; 1000 after the critic fixes, the same numbers): no death, no link past 5.5 at the
  end (longest 5.41 during the play), 12 runs still moving at the end: an idle anchor on the ledge sliding off the lip into the chimney after a
  friend hanging there (0.15 cell/s per hanging mass), then the next one, down into the dip; each of
  the 5 replayed came to rest by 180 s (the slowest cascade, 5 players, about 75-120 s). Every such
  slide ends on the dip's floor: nobody dies, the team climbs again.
- Placed towers: stacks of 2-5 bodies (Ruben the base) in the dip and at the corridor's end, leaning
  0 to 0.78 a level, the top jumping straight or steering right after 0, 0.1, 0.25 or 0.4 s: best
  feet 7.40, never on the ledge.
- Browser (`?coopLocal=2&level=coop08`, `?coopLocal=5&level=coop08`, `&spawn=16` for the platform,
  `&spawn=26` for the ledge): the corridor, the stowed platform, Ruben's prompt bringing it down
  (bubble), the stacked monitors veiled without power and lit with Ruben on the plate, the grilles
  and the key; no console error. Not redone after the critic fixes (the twin terminals, the 6-wide
  plate): no port was given for a dev server; the drawing code did not change.

## Deviations from the plan, and why

1. **The demo's second grille starts open.** « Ruben essaie le suivant et se ferme le passage » is
   literal: terminal 2 says « Ouvre la grille » about an open grille, so a friend's prompt changes
   nothing and Ruben's shuts it in front of him. It is the one terminal no friend needs; it exists
   for the gag and is harmless (a friend reopens it).
2. **The platform is « up » flush under the ceiling and comes down diagonally.** A platform that
   rises with riders would be a kinematic lift dragging laggers against the rope's stop (coop06's
   "lintel lock"). Stowed under the ceiling and coming out sideways, a friend's « Monte » under a
   rider only drops him (the ceiling stops his head first).
3. **One heavy plate under a stack of two terminals.** « Les plaques lourdes sont sous les
   terminaux : Ruben sur la plaque, un pote sur sa tête qui appuie » and « effet direct (un pote) et
   effet inversé (Ruben) » fit together only if both terminals are over the same plate: Ruben on it
   types the low one, the friend on his head the high one. The plate powers them (new terminal
   option `power`) and needs the whole team (W), so that no pair is ever made with someone past a
   grille it shuts (the first version's W-2 let Ruben alone shut the cage behind his friend at 2-3
   players). It is 6 wide, under the terminals and left of them, for the friends who do not type.
   The stack on Ruben's head is the sign's hint; a hop from beside him also works (accepted).
4. **The double terminal opens two grilles, one per typist.** The key sits between them, so the
   last pair must be the right one; no single typist (Ruben or a friend) can open both.
5. **No deadly moment** at first; two late ones since the traps of 2026-12-01 (see "Deadly
   moments").
6. **Twin terminals in the demo.** The plan has one terminal per grille; a grille Ruben's prompt
   shuts after the team went through would lock him out (only a friend's prompt reopens it), so each
   grille has its terminal on both sides.

## Engine notes

Additions (only act when a level sets them; `coopProps.test.ts`, `thingLayout.test.ts`):

- `terminal` `power`: the terminal answers only while that link is on (an active plate of the link,
  or a terminal that set it; `CoopProps.terminalPowered`). A press without power does nothing and
  emits a `terminal` event with `unpowered: true` (Claude's bubble « Je n'ai plus de courant… »).
  `coopLevelProblems` wants a plate on a power link.
- `terminal` `reply`: Claude's answer when Ruben used it (instead of the generic inverted lines);
  `terminalQuip(prompt, inverted, waiting, seed, reply?, unpowered?)`.
- Drawing: a terminal right over another (`terminalBelow`) stands on the lower one's monitor, and
  its wires leave from the stack's stand; a powered terminal's screen is veiled grey with an orange
  power sign while unpowered; a wire runs from the plate to the lowest terminal it powers.

Notes for designers of terminal levels:

- ↓ works in the air: a jumping body types any terminal it overlaps. A terminal can only be kept
  for "the one on Ruben's head" by power (the jump takes the jumper's weight off the plate), not by
  its height.
- A press checks the terminals in reading order: a body touching two stacked terminals types the
  upper one. Ruben standing under a stack touches only the lower one (0.1 between his head and the
  upper cell).
- A non-together terminal keeps its `usedAt` for ever; only a together group clears it.
- Ruben's inversion makes any grille that one terminal both opens and shuts a lock once the team
  is on both sides of it: either the terminal has a twin on the other side, or the terminal answers
  only when nobody can be on the other side (here: a power plate at need W, with the cage's pit
  past the first grille since the traps, 3 cells of floor before them: either way the 0.15 s hold
  cannot carry a press past it).
