# Les Défis · the twenty co-op challenges

Twenty co-op levels outside Ruben's story, chosen from the lobby's « Les Défis » button and its
5 × 4 grid, in any order. They are long courses: at least 2 minutes for the bots at every team
size, and three marathons (10 Sprint, 14 La Tour, 20 L'Examen final) of about 5 minutes. A human
team, slower, takes two to three times as long. Difficulty goes up from 1 to 20 and the traps are
mixed: two levels in a row never share their main ingredients. Every challenge has:

- French advice signs on its walls, and a flag (checkpoint) after every stretch of 30 to 45
  seconds;
- moments for Ruben (the base of every wall, his weight on plates and lifts, the crates only he
  pushes alone, the fragile floors only he breaks, his terminals that do the opposite);
- « 3, 2, 1 » moments (everyone on a lift, a pan, a swing; off a timed plate; two terminals typed
  together; a wall climbed);
- variants for 2 to 5 players and a bot solution that finishes at every size; most have shortcuts
  that must fail.

## How they are made

Each challenge is a course of sections laid out left to right (and up, or down), built by a
generator so that the map and its bot solution always match:

- `packages/shared/scripts/defis/course.py`: the sections (a saw ditch, a crumbling floor, a belt,
  a seesaw, a step, a drop, a tunnel under spikes, a timed plate and its gate, a block and its A/B
  spikes, a wall, a column of grilles, a lift for the whole team, a swing, a ferry, Ruben's or a
  friend's terminal, two terminals together, a fragile floor, a powered terminal, a bridge of light,
  a crate, a balance, a flag), each writing its cells, its signs and its bot phases;
- `packages/shared/scripts/defis/levels20.py`: the twenty recipes (which sections, how many
  stretches, which ones in the dark, the wall's and the acid's speeds, the shortcuts);
- `packages/shared/src/coop/levels/defiCourse.ts`: the bot pieces the sections use.

The map has no size limit: the terrain is drawn in tiles around the camera, and while the deadline
waits the overview shows the route ahead of the team rather than the whole level.

```
python3 packages/shared/scripts/defis/levels20.py 07          # writes defi07.ts and defi07.solution.ts
npx tsx packages/shared/scripts/check-coop-level.ts defi07
npx tsx packages/shared/scripts/check-defi-extras.ts defi07   # the shortcuts must fail
```

The bots keep the team in rope order (friends in seat order, Ruben in front, as the rope links
them): a dash runs everyone to a line, then the order is put right before each section (a body
with a higher seat behind him walks back past them, hopping over; the others stand still for him;
whoever stands on someone steps back off).

Order and ids: `levels/defis.ts`, `challengeList.ts`. The coop tests check that every challenge
takes at least 120 s at 2 players (the marathons 270 s).

## The twenty

Size in cells (width × height); bot times at 2 and 5 players.

| # | Name | Way | Size | Bots (2 / 5 p.) | Chase | Dark | Ingredients | Shortcuts that fail |
|---|---|---|---|---|---|---|---|---|
| 1 | Le Hall | → | 681 × 30 | 2:12 / 2:31 | – | – | timed plates, blocks and A/B spikes, crates, saw ditches | – |
| 2 | La Cage d'escalier | ↗ | 619 × 108 | 2:31 / 3:04 | – | – | walls, columns of grilles, crumbling floors, steps | a stop on the crumbling floor |
| 3 | Le Couloir noir | → | 857 × 12 | 2:20 / 2:30 | – | every stretch | timed plates, belts into saws, saw ditches | – |
| 4 | Le Monte-charge | ↗ | 672 × 127 | 2:45 / 3:11 | acid | – | lifts for the whole team, seesaws, walls | the lift without Ruben |
| 5 | La Bascule | → | 757 × 34 | 2:38 / 3:10 | wall | – | seesaws, blocks and A/B spikes, walls | – |
| 6 | Le Puits | ↓ ↑ | 683 × 81 | 2:17 / 2:33 | – | the bottom | drops, crumbling floors, belts, then columns and walls back up | a stop on the crumbling floor |
| 7 | Les Caisses | → | 715 × 42 | 2:37 / 2:58 | – | – | crates, fragile floors, belts | Ruben on the fragile floor |
| 8 | La Cheminée | ↗ | 691 × 102 | 2:33 / 3:01 | acid | – | blocks, columns, timed plates, walls | – |
| 9 | La Balance | ↘ ↗ | 764 × 37 | 2:34 / 3:00 | – | 2 stretches | balances, blocks, Ruben's terminal, columns | the pan without Ruben; a friend at Ruben's terminal |
| 10 | Sprint | → marathon | 1500 × 44 | 4:48 / 5:29 | wall | – | saw ditches, crumbling floors, belts, walls, seesaws, steps | a stop on the crumbling floor |
| 11 | Terminaux fous | → | 845 × 12 | 2:28 / 2:44 | wall | – | two terminals together, Ruben's and friends' terminals, belts | a friend at Ruben's terminal |
| 12 | Le Grand Huit | → ↗ | 591 × 63 | 2:50 / 2:50 | – | – | ferries under saws, swings, lifts, crumbling floors | – |
| 13 | Panne de courant | → | 813 × 12 | 2:16 / 2:35 | – | all | powered terminals, bridges of light, blocks | a stop on the bridge |
| 14 | La Tour | ↗ marathon | 1177 × 280 | 5:08 / 6:02 | acid | the top | walls, columns, crumbling floors, steps, lifts | a stop on the crumbling floor |
| 15 | Sol fragile | → | 774 × 34 | 2:47 / 3:15 | wall | – | fragile floors, belts, seesaws, walls | Ruben on the fragile floor |
| 16 | Les Balanciers | → | 624 × 24 | 3:27 / 3:28 | – | the middle | swings, blocks and A/B spikes, walls | – |
| 17 | Les Grilles | → | 990 × 12 | 2:37 / 2:51 | fast wall | – | timed plates and their gates, saw ditches, belts | a stop on the crumbling floor |
| 18 | Le Tunnel à pics | → | 888 × 12 | 2:22 / 2:34 | wall | the end | tunnels under spikes, tunnels over crumbling floors, belts | a jump in the tunnel |
| 19 | L'Ascension | ↗ | 621 × 201 | 2:46 / 3:12 | fast acid | the top | columns, lifts, crumbling floors, walls | the lift without Ruben |
| 20 | L'Examen final | → ↗ marathon | 1319 × 129 | 5:06 / 5:47 | wall + acid | every other stretch | all the sections above | a friend at Ruben's terminal |

The wall goes at 1.5 to 2.6 cells/s (it crosses the level in about three times the bots' time),
the acid at 0.14 to 0.45 cells/s; a flag brings them back behind the team on a restart.

## Changes from the first version

- **Long instead of short.** The first twenty took 25 to 90 s; they are now 2 to 6 minutes, built
  from the generator above. Each kept its theme, its name and its quote.
- **Some ingredients were dropped**: the key (1 and 6), the second crate pushed under a tower (7),
  the « hit the block twice » trap (8), the shortcuts « through the A spikes », « hit the block too
  early », « off the swing too early », « plate without Ruben ».
- **New sections**: the balance and the crate are now generic sections, used in 1, 7, 9 and 20.
- **The flag's `turn`** (the wall turning round at a flag, for a course that comes back) exists
  and is tested but no challenge uses it: the courses only go forward.

## Notes per challenge

1. **Le Hall** · « On commence doucement… ou pas. » Six stretches of timed plates (Ruben alone, or
   Ruben and a friend), blocks hit from below by Ruben's neighbour (« 3, 2, 1, frappe ! ») and
   crates Ruben pushes against a wall to make a step.
2. **La Cage d'escalier** · « L'ascenseur est en panne, évidemment. » Up floor after floor: walls
   with Ruben as the base, columns of grilles (one column each, Ruben first), crumbling floors.
3. **Le Couloir noir** · « Qui a coupé la lumière ? » Six stretches in the dark between lit flags:
   belts pulling back into saws, timed plates to run from.
4. **Le Monte-charge** · « Tout le monde dans l'ascenseur, vite ! » Ten lifts that rise only with
   the whole team on them, the acid coming up behind.
5. **La Bascule** · « Ça penche, ça penche… » Seesaws crossed bunched up, blocks and their A/B
   spikes, walls, the wall coming.
6. **Le Puits** · « J'ai fait tomber la clé dans le puits… » Drops onto floors that give way, the
   bottom in the dark, then back up by columns and walls.
7. **Les Caisses** · « Ruben, tu es le seul à pouvoir pousser ça. » Crates only Ruben moves alone,
   fragile floors he jumps over while the friends walk on them, belts.
8. **La Cheminée** · « Ça sent le brûlé en bas… » Up a chimney with the acid under the team:
   blocks, columns, timed plates, walls.
9. **La Balance** · « Tout le monde sur le plateau, on descend ! » Balances that go down only with
   everyone on them, Ruben's « Ferme la grille » that opens the gate, blocks in the dark, columns
   back up.
10. **Sprint** · « Le mur arrive. Courez ! » Ten stretches ahead of the wall, a flag after each.
11. **Terminaux fous** · « Claude, ouvre la grille. — Bien sûr, je la ferme ! » Two terminals typed
    together (« 3, 2, 1, on tape ! »), Ruben's inverted prompts, friends' straight ones, belts.
12. **Le Grand Huit** · « Accrochez-vous, ça bouge ! » Ferries boarded all at once under saws,
    swings over acid, lifts, crumbling floors.
13. **Panne de courant** · « Qui a éteint la lumière ? » All dark: Ruben on the plate powers the
    terminal his neighbour types, bridges of light held 3 s by a plate.
14. **La Tour** · « On monte, on monte… et l'acide aussi. » Eight stretches up a tower 280 high, the
    acid rising all along, the last three in the dark.
15. **Sol fragile** · « Ruben, tu marches où on te dit. » Fragile floors only Ruben breaks, belts,
    seesaws, walls, the wall coming.
16. **Les Balanciers** · « Tout le monde à bord… maintenant ! » Swings boarded together at their
    left end and left together at their right end, blocks in the dark, walls.
17. **Les Grilles** · « La grille se referme derrière vous. Et devant aussi. » Gate after gate,
    each opened by a timed plate left behind, a fast wall.
18. **Le Tunnel à pics** · « Baissez la tête. Ne sautez pas. » Tunnels two cells high under spikes,
    some over crumbling floors; the team lines up in order before each one.
19. **L'Ascension** · « Ça monte. Vous aussi, vite. » Columns and lifts, crumbling floors and walls,
    fast acid, the top in the dark.
20. **L'Examen final** · « Tout ce que vous avez appris. En même temps. » Every section of the
    other challenges in ten stretches, the wall behind and the acid below.
