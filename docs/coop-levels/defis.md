# Les Défis · the twenty co-op challenges

Twenty co-op levels outside Ruben's story, chosen from the lobby's « Les Défis » button and its
5 × 4 grid, in any order. Difficulty goes up from 1 to 20, but the traps are mixed: two levels in a
row never share their main ingredients, and from level 1 on there are deadly traps and at least
two mechanics. Every challenge has:

- French advice signs on its walls;
- a moment for Ruben (his weight on a plate, a lift or a crate, the base of a tower, a terminal
  that does the opposite of what he asks);
- a « 3, 2, 1 » moment (everyone on, off, through or jumping at once);
- variants for 2 to 5 players, a bot solution that finishes at every size, and shortcuts that
  must fail (`check-defi-extras.ts`).

Files: `packages/shared/src/coop/levels/defiNN.ts` (the level, its beats in its header comment)
and `defiNN.solution.ts` (bot solution and shortcuts). Order and ids: `levels/defis.ts`,
`challengeList.ts`. Check:

```
npx tsx packages/shared/scripts/check-coop-level.ts defi07
npx tsx packages/shared/scripts/check-defi-extras.ts defi07
```

The mechanics made for them (`docs/coop-levels.md`, Things): checkpoint flags, timed plates, A/B
spikes, crumbling floors, rising acid, belts and dark zones. A swinging platform (`mover` `arc`)
and the deadline wall already existed.

## The twenty

| # | Name | Way | Chase | Dark | Ingredients | Shortcuts that fail |
|---|---|---|---|---|---|---|
| 1 | Le Hall | → | – | – | group timed plate, A/B spikes, crate, key on a pillar | walk through the A spikes; hit the second block too early |
| 2 | La Cage d'escalier | ↑ | – | – | grilles, two walls with a tower, crumbling floors, saws | – |
| 3 | Le Couloir noir | → | – | yes | timed plate, belt back into a slot, saw ditches, wall on a belt | – |
| 4 | Le Monte-charge | ↑ → | acid | – | lift for the whole team, flag, wall, timed plate | – |
| 5 | La Bascule | → | wall | – | seesaws over pits, A/B spikes, wall | – |
| 6 | Le Puits | ↓ ↑ | – | bottom | crumbling floor at the bottom, key in the dark, grilles, saws | – |
| 7 | Les Caisses | → | – | – | crates only Ruben pushes alone, fragile floor, belt into a gap | Ruben on the fragile floor |
| 8 | La Cheminée | ↕ | acid | – | block swapping a bridge and spikes, grilles, timed plate | hit the block twice |
| 9 | La Balance | ↓ → | – | part | balance for the whole team, A/B spikes in the dark, terminal | the pan without Ruben; a friend asks the terminal |
| 10 | Sprint | → long | fast wall | – | saw ditches, crumbling floors, wall, flag | stroll |
| 11 | Terminaux fous | → | wall | – | terminals used together, Ruben's inverted prompts, belt into a saw | the duo one at a time; Ruben at « Ouvre la grille » |
| 12 | Le Grand Huit | → ↑ | – | – | ferry on the clock under saws, lift, flag, crumbling floors | – |
| 13 | Panne de courant | → | – | total, lamps | powered terminal, timed plate holding a bridge, A/B spikes | the terminal without power; stop on the bridge |
| 14 | La Tour | ↑ long | acid | part | wall, two grille columns, shaft, two flags | – |
| 15 | Sol fragile | → | wall | – | fragile floors only Ruben breaks, belt onto one, seesaw, wall | Ruben on the fragile floor |
| 16 | Les Balanciers | → | – | part | swinging platform over a pit, A/B spikes in the dark, wall | off too early |
| 17 | Les Grilles | → | fast wall | – | four timed plates left behind, saw ditches, belt, flag | plate 2 without Ruben; plate 4 without the last one |
| 18 | Le Tunnel à pics | → | wall | part | low tunnels under ceiling spikes, belts, crumbling floors, flag | a jump in the tunnel; a stop on the crumbling floor |
| 19 | L'Ascension | ↑ → ↑ | fast acid | part | two grille columns, crumbling slab, lift for the whole team, two flags | the lift without Ruben |
| 20 | L'Examen final | → ↑ → | wall + acid | part | timed plate, A/B spikes, tower, grilles, crumbling floor, belt, Ruben's terminal, two flags | a friend at the terminal; no block |

## Changes from the proposal

- **16 is « Les Balanciers », not « Catapultes ».** A friend thrown by a seesaw stays on the rope,
  and the rope (5.4 at most between neighbours) caught every throw tall enough to matter. The level
  is now a platform swinging like a pendulum over a deadly pit: the whole team boards it at the
  left end and gets off at the right end, 4.5 s later.
- **14 has no timed plate.** The plate and its gate sat across the shaft, and with the rope a team
  of 4-5 could not hold the plate and get through in time. It kept the rest: wall, two grille
  columns, a shaft, two flags, the dark, the acid.
- **17's « corde tendue » is the third plate:** the gate is two ditches away from its plate, so
  the team has to leave it all together, rope taut.

## Notes per challenge

The beats of each challenge (cells, timings) are in the header comment of its `defiNN.ts`. Below:
what the level asks of the team, Ruben's moment and the « 3, 2, 1 ».

1. **Le Hall** · « On commence doucement… ou pas. » The group plate needs everyone's weight; the
   blocks over the corridors swap the A/B spikes, so the team crosses A between the two hits.
   Ruben pushes the crate alone. « 3, 2, 1 »: everyone off the plate and through the gate.
2. **La Cage d'escalier** · « L'ascenseur est en panne, évidemment. » Up a shaft: grilles, two
   walls with Ruben as the base, floors that crumble 1.8 s after the first foot.
3. **Le Couloir noir** · « Qui a coupé la lumière ? » A timed plate, a belt pulling back into a
   deadly slot, three saw ditches seen only up close; Ruben is the base on a belt.
4. **Le Monte-charge** · « Tout le monde dans l'ascenseur, vite ! » The lift rises only with the
   whole team (Ruben included) while the acid comes up. A flag, a wall, a timed plate.
5. **La Bascule** · « Ça penche, ça penche… » Seesaws over pits (nobody stops on them), A/B spikes,
   a wall, the wall coming.
6. **Le Puits** · « J'ai fait tomber la clé dans le puits… » Down onto a floor that gives way, the
   key in the dark, back up the grilles past saws.
7. **Les Caisses** · « Ruben, tu es le seul à pouvoir pousser ça. » Two crates only Ruben moves
   alone; a fragile floor that holds a friend but never him; a belt into a gap.
8. **La Cheminée** · « Ça sent le brûlé en bas… » One block brings a bridge out and the spikes in;
   hitting it again kills whoever is in the column. A timed plate for Ruben and a friend, acid.
9. **La Balance** · « Tout le monde sur le plateau, on descend ! » The pan goes down only with
   everyone on it; Ruben's « Ferme la grille » opens the gate.
10. **Sprint** · « Le mur arrive. Courez ! » Long, fast wall; crumbling floors crossed bunched up,
    a wall climbed with the wall coming, a flag half way.
11. **Terminaux fous** · « Claude, ouvre la grille. — Bien sûr, je la ferme ! » Two terminals
    used within a second (« 3, 2, 1, on tape ! »); Ruben asks the opposite of what he wants.
12. **Le Grand Huit** · « Accrochez-vous, ça bouge ! » A ferry boarded all at once under saws, a
    lift for the whole team, a flag, crumbling floors.
13. **Panne de courant** · « Qui a éteint la lumière ? » All dark: a plate powers the terminal,
    a timed plate (Ruben and a friend) holds a bridge of light, A/B spikes behind the team.
14. **La Tour** · « On monte, on monte… et l'acide aussi. » A long climb with two flags, the second
    column in the dark with saws on its wall.
15. **Sol fragile** · « Ruben, tu marches où on te dit. » Ruben jumps every fragile floor (even off
    a belt carrying him onto one), a seesaw, a last wall with the wall coming.
16. **Les Balanciers** · « Tout le monde à bord… maintenant ! » Board the swing together at its left
    end, stand still, get off at the right end; then the A/B spikes in the dark and a last wall.
17. **Les Grilles** · « La grille se referme derrière vous. Et devant aussi. » Four gates, each
    opened by a timed plate left behind; plate 2 needs Ruben and a friend, plate 4 everyone
    (« 3, 2, 1, go ! » off it at once), a fast wall.
18. **Le Tunnel à pics** · « Baissez la tête. Ne sautez pas. » Tunnels two cells high under spikes:
    no jumping. Ruben and a friend on the plate (« 3, 2, 1… on y va ! »), crumbling floors crossed
    bunched up, the last tunnel in the dark.
19. **L'Ascension** · « Ça monte. Vous aussi, vite. » Two grille columns, a crumbling slab, a lift
    that goes up only with Ruben on it, fast acid, two flags.
20. **L'Examen final** · « Tout ce que vous avez appris. En même temps. » A timed plate, the block
    and A/B spikes, Ruben as the base of the tower, grilles one column each, the dark, a crumbling
    floor, a belt, and Ruben's « Ferme la grille » at the end. The wall and the acid together.
