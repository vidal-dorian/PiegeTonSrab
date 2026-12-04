# Handoff: Piège Ton Srab, a trap-the-level multiplayer platformer

This document hands a game project over to Claude Code. The design was worked out in a conversation between Dorian (the developer and owner of this repo) and Claude. Everything below is the result of that conversation. No code exists yet.

Dorian is a web developer (Next.js, C#/ASP.NET, PHP/Laravel, Docker). He has not built a game before. He prefers to understand what is built over hiding it behind abstractions, and he wants direct feedback: when a choice of his has a real drawback, say so. Talk to him in French. All in-game text is French. Code, comments and commit messages are in English.

## What the game is

A 2D side-view platformer played online by a group of friends, in the browser. Everyone races through the same level. Before each round, every player adds one object to the level: a trap to kill the others, or a helper. The level fills up round after round, so the players build the difficulty themselves. That is what makes it replayable: the content comes from the players, and the game balances itself because a level nobody can finish scores nothing.

Decided (2026-11-25, by Dorian): the game is named "Piège Ton Srab". The menu title, the page title and the README use it. The npm packages still have their neutral `@game/*` names; renaming them was not asked for.

## How to read the decisions below

Each section separates two kinds of statement:

- **Decided**: Dorian explicitly agreed. Do not change these without asking him.
- **Default**: proposed by Claude and not objected to, or never discussed. Use them to get started, and feel free to raise them with Dorian when they start to matter.

## Round and game structure

Decided:

- A round lasts about 1 to 2 minutes in total.
- A round has a placement step, then a race, then a short score display.
- One life per round. A dead player watches until the round ends. The round ends as soon as every player has finished or died, or when the race timer runs out.
- The same level is kept for the whole game, so objects accumulate.
- A game ends when a player reaches a target score. Two presets: short game, 10 points (about 5 minutes); long game, 25 points (about 15 minutes). The game stops at the end of the round in which someone reaches the target. On a tie for first place, one more round is played.

Default:

- Timings: 35 seconds for placement (Decided; drawing and placing happen on the same screen), 45 seconds maximum for the race, 5 seconds for the score display.
- Draw: each player is offered random objects and keeps as many as they place this round (see below). Proposed: offer the number to keep plus 2 (4 offered for 2 kept, 5 for 3).
- Placement is simultaneous and hidden: players see who has finished placing, never where.
- Two players on the same cell (decided 2026-12-04): first come, first served. When a player's choice puts an object on a cell already in another player's hand this round, or an eraser on an object another player already erases, the session refuses that card at once (`placementTaken`, sent only to that player, with the cell and nothing else) and drops it from their choice, ignoring a "done" sent with it. An eraser and a new object never clash with each other. The client puts the card back in hand, with any of the player's objects that depended on it (spikes leaning on a refused block, an object that only kept the path open thanks to a refused erasure), and says "Un autre joueur a déjà posé un piège ici" or "Un autre joueur gomme déjà cet objet". The card is no longer lost at the end of placement (the eraser's `gone` is now only a safety net); if it is not played again before the timer, it counts as unplaced. The trade-off: clicking a cell tells a player whether someone already took it, a small leak of the hidden placement.
- Placement rules: an object cannot be placed on the spawn pad (see below), on the finish, or on top of another object.
- Players per room: 2 to 6 (raised from 4 to 5 by Dorian on 2026-11-25, then to 6 on 2026-12-02 together with teams, see "Teams (versus)"). The game is designed for 3 to 6; with 2 it still works but traps matter less. The maps were not reworked for 6.

Decided (2026-11-25, with Dorian): the start is a protected 5-seat spawn pad, so five players do not start stacked on one cell (where one trap next to S would kill everyone at once).

- The pad is the S cell plus 2 cells on each side on the same row (5 floor cells), and the 2 rows above them. Each seat (the player's colour index) spawns on its own pad cell: offsets 0, -1, +1, -2, +2 from S, so seat 0 (solo, practice, tutorial) is S itself and a small room stays bunched around S.
- Since 2026-12-02 (rooms of 6) a 6th seat exists: offset 0, so seat 5 shares S with seat 0 (`SPAWN_SEAT_OFFSETS = [0, -1, 1, -2, 2, 0]`). This relaxes the "not stacked" decision above for the 6th player only (a default, not yet discussed with Dorian): seats 0 to 4 and `respawn` of seat 0 are unchanged, and two bodies on one cell are harmless at the start because contacts are off in the start zone and during the first 0.8 s. The other way, a 7-cell pad, would have needed every map's pad widened.
- Nothing can ever be placed on the pad: no round object, no dead player's block, no practice-editor object (`canPlaceAt` in `objects.ts` refuses every pad cell). Since 2026-11-26 the pad sits inside a wider protected start zone (see "Protected zones and spikes on walls" below).
- A map's pad must be empty floor on solid ground (terrain or a map `=` platform, not a spring) with 2 empty rows above. `check-level` reports a broken pad and `packages/client/src/spawn.test.ts` checks every map. On a map whose pad is broken, a seat falls back to S. Code: the "Spawn pad" part of `packages/shared/src/level.ts`.
- Reachability stays rooted at S alone: the pad is flat, free floor that nothing can occupy, so every seat can walk to S.
- The level starts with no player-placed objects.
- Levels are hand-made at first.

Decided (2026-11-24):

- Each player places 3 objects per round at the start of a game, then 2 objects per round once a given number of rounds have been played. Keep both counts and the switch-over round in the game config so they can be changed after playtests. This replaces the earlier one-object-per-round design wherever it appears below.
- Decided (2026-11-25, by Dorian): 3 objects in rounds 1 to 3, then 2 from round 4 on (`objectsEarly` 3, `objectsLate` 2, `switchAfterRound` 3 in `DEFAULT_GAME_CONFIG`). This settles both the switch-over round and the earlier doubt about "2 objects drawn at random".
- Decided (2026-11-25, by Dorian): with 5 players, 2 objects from round 1 (`lateOnlyFromPlayers` 5). Rooms of 6 (2026-12-02) get the same 2 objects from round 1; the stress test below was not run again at 6 players. Objects pile up on one map, so 5 players at 3-then-2 filled it about 25 % faster than 4; this keeps a full room close to a 4-player game.
- Placement lasts 35 seconds (replaces the 25-second default).
- Some levels scroll horizontally, with a camera following the player. Single-screen levels (32 by 18 cells, as in the mockups) remain possible; the level format and the camera must support any width.
- The placement screen shows the whole level zoomed out to fit, so no scrolling is needed while placing.
- During the race, opponents who are off screen are shown by arrows on the screen edges.
- A dead player chooses which living player their camera follows.

Decided (2026-11-24): dead players can place blocks during the race. Living players only place objects during the placement step, never during the race. This gives dead players something to do while they watch, without weakening the traps for the living (a living player cannot bridge over the saw that threatens them).

Decided (2026-11-24), details of the rule above:

- Dead players place platforms only, never traps. A platform scores nothing, so dying early never becomes a way to earn kill points.
- One block per dead player per round, placed by clicking a cell (the same targeting as the placement screen).
- A block cannot be placed on the start, on the finish, on another object, or on or right next to a living player (so nobody gets stuck inside a block that appears on them). The reachability check applies as for normal placement. Tightened on 2026-11-26, see "Protected zones and spikes on walls".
- These blocks disappear at the end of the round, so the level does not fill up faster than the placement step intends.
- Network: the dead player's client sends the placement to the server, which validates it and broadcasts it with the round time at which it appears. Every client then adds it to the collision grid. This is one more exception to "objects are not synchronised" (see Network model).

Default: maximum level width about 2 screens (64 cells).

Decided (2026-11-24): a path from the start to the finish must always exist. Otherwise a single player can wall off the level (with saws, for example) and nobody can score until the end of the game. Placement validation must therefore check that the finish stays reachable, not only that the target cell is free.

Default, not yet discussed with Dorian:

- Reachability is checked on the grid with the character's real abilities (run, jump, wall jump, springs and vines once they exist), using the same tuning values as the controller. Cells occupied or swept by a killing object count as blocked, including the whole path of moving objects (moving saw, ball and chain, cannon line of fire), so the check stays static and does not depend on timing.
- Placement is simultaneous, so placements that are each legal on their own can block the path together. The server applies the round's placements one at a time, in the order they were validated, and rejects any that would cut the last path. A rejected object is lost, and its owner is told so.
- The placement screen shows the player straight away when the cell they are aiming at would cut the path, so a rejection at the end of placement stays rare.

Defaults added while building step 3 (2026-11-24), not yet discussed with Dorian:

- Placement: a card is picked from the tray, then a cell is clicked; clicking one of this round's objects takes it back. "Valider la pose" is enabled once each of the round's objects is placed or discarded (see "Placement feedback" below). When the timer runs out, objects not placed are lost.
- A 1.5-second "Prêt ?" countdown separates placement from the race; it does not count in the race time.
- With a single player, the "everyone finished, nobody scores" rule is skipped, otherwise a solo game could never score. This is only for local testing.
- Objects can be placed anywhere that is free, including in mid-air (floating saws). Spikes no longer: since 2026-11-26 they must lean on a block.
- Interface (menu, timer, tray, scores) is HTML over the Phaser canvas rather than drawn in Phaser.

Placement feedback, added on 2026-11-25 (defaults, not yet discussed with Dorian): an action that fails always tells the player why, in French. Texts are in `packages/client/src/ui/feedback.ts`.

- A player may validate with objects that have no place left. On a crowded map late in a game, an object can have no accepted cell anywhere. A Web Worker (`packages/client/src/sim/placementRoom.ts` and `placementRoom.worker.ts`) looks for one, for every kind still in hand and every cannon direction. It first runs the cheap check on the existing reach graph, stopping at the first accepted cell, which is the usual outcome. Only if that refuses every cell does it run the real check (a full rebuild each), most promising cells first, for at most 12 s. If nothing is accepted, the card gets a red "Plus de place" stamp and is discarded, with a notice ("Plus aucune place pour ta Scie : elle est défaussée."). A new search starts whenever the player's pending objects change. A "Défausser" button also discards the selected card by hand; clicking a discarded card takes it back. "Valider la pose" unlocks once every object is placed, discarded or out of room. Discarded objects are simply not placed this round.
- The server (`session.ts`) accepts a validated placement with fewer objects than needed, and still rejects one with more. A player can only give up their own objects, which cannot hurt anyone else, so there is nothing to check.
- Clicking a refused cell shows the hover reason in a small label above the cell ("Bloquerait le chemin vers l'arrivée", "Case déjà prise", "Pas sur la zone de départ ni sur l'arrivée", "Pas dans le décor", ...) and shakes the dashed cell red. The same applies to a cannon that cannot be turned without blocking, to a click after validating, to dead players' blocks (checked before sending), and to a block the server refuses.
- End of placement: the `countdown` message carries `refusedObjects` (kind and reason: `path`, together with the others' objects it would have cut the last path; `taken`, another player's object got that cell first, which `placementTaken` normally reports during placement already; `invalid`, nothing can go there) and `unplaced` (objects still in hand when the timer ran out, only for a player who did not validate). The client shows one sentence per reason, for example "Ta Scie a été refusée : avec les objets des autres, elle aurait bloqué le chemin." or "Temps écoulé : 2 objets non posés (Canon, Ressort)."
- Other failures that used to be silent now have a message: joining a game in progress ("La partie a déjà commencé.", through the join error code `JOIN_REFUSED_CODE` instead of looking like "server down"), a vine held by someone else, a vine the server gives to someone else first, a number key on a card that cannot be used, and a host who leaves (the new host is told, and on the online end-of-game screen gets the "Rejouer" button).

Decided (2026-11-24, step 4): when the host starts a game, a carousel spins through the maps and stops on one drawn at random by the server; every round of that game is played on it. More maps will be added later (list in `packages/shared/src/levelList.ts`).

Decided (2026-12-01, by Dorian): the map is drawn from a shuffle bag, kept per room. A room plays every map once, in random order, before any map comes back; when the bag is refilled, the new pass never starts with the map just played, so the same map is never played twice in a row. Code: `drawFromBag` in `packages/shared/src/rules.ts`. The bag lives as long as the room (it is not saved anywhere), so a new room starts a fresh pass.

Defaults added while building step 4 (2026-11-24), not yet discussed with Dorian:

- Colyseus is used for rooms, connections and reconnection only. Its automatic state sync is not used: every exchange is an explicit message, all listed in `packages/shared/src/protocol.ts`.
- All game logic (lobby, rounds, placement checks, scoring) is one network-free class, `GameSession`, in the shared package. The server room only plugs it into Colyseus, and the offline solo mode runs the same class in the browser.
- A room is joined with a 4-letter code (no I or O) or a link `?salon=CODE`. Up to 6 players (`MAX_PLAYERS`, 5 before 2026-12-02), colours by order of arrival (black, white, blue, green, purple, pink; `packages/client/src/render/playerColors.ts`, one colour per seat; only ever append to that list, co-op and the tutorial use the indices). The first player is the host and picks 10 or 25 points; if the host leaves, the next player becomes host.
- The host can start alone; the solo scoring exception then applies. This is meant for testing.
- Nobody can join a game in progress. A dropped player has 30 seconds to reconnect and gets the current phase back.
- A page reloaded in the lobby arrives as a new connection while the old one waits out its 30 s window. Since 2026-12-02 the new connection takes that disconnected entry back when the browser key matches (`GameSession.addPlayer`): team, colour/seat and host role are kept and no second seat is used. Only a disconnected entry is taken: a second tab of a connected player still gets a seat of its own.
- Placement checks on the client and on the server both use `DEFAULT_MOVEMENT`, so tuning-panel values must be pasted there before they count for the server. The tuning panel (Tab) exists in dev builds only (Decided 2026-11-25, by Dorian: in a real game it let anyone change their own gravity); production builds play with the defaults and clear values an older build saved.
- Other players are drawn 100 ms in the past, interpolated between position updates (20 per second).
- A dead player's block becomes solid 300 ms after the server accepts it, and never inside a running player's body.
- After a death or a finish, the camera follows a living player; left and right arrows switch players.

Decided (2026-11-24, build step 5):

- Objects are no longer chosen: each player gets exactly the objects they must place this round, drawn at random (`extraOffered` is 0 in the game config). The player still chooses where to put them, in which order, and which way a cannon points. A hand never holds the same object three times.
- Players collide. This replaces "Players do not collide with each other" in the network model. Landing on another player's head bounces you higher than a jump (holding jump gives the full bounce) and slams the other player down with a short stun (no jump, slow run). Touching sideways pushes both players apart.
- The game has 10 maps: Le Parc, La Tour, La Grotte, Les Toits, L'Usine, Le Puits, Le Grand Huit, Le Labyrinthe, La Jungle, Le Pont. Each was checked with `packages/shared/scripts/check-level.ts`: finishable with its own objects, at most 1.3 % of free cells where a single saw would be refused, reach graph built in under 400 ms. Known weak spot (from the map critique): four maps share the same "ground lane + floating upper lane, left to right" skeleton (Parc, Toits, Jungle, Pont), no map reads right to left, and cannons, spikes and `=` platforms each appear in only one map.
- Update 2026-11-25: every map was then tuned for 5 players against the stress simulator's targets (see "Map stress test for 5 players" below). All ten are now 64 x 18. Le Puits was rebuilt (it was 32 wide and broke at 5 players) and is now the one map that reads right to left. La Tour, La Grotte, Le Grand Huit and Le Labyrinthe were reworked for more width, parallel lanes and room at the finish; Les Toits, L'Usine, La Jungle and Le Pont got local fixes; Le Parc only got a comment. `=` platforms now appear in two maps (Le Puits, Le Grand Huit); cannons (L'Usine) and spikes (La Jungle) are still in one map each, and Parc, Toits, Jungle and Pont still share a skeleton. Each map's header comment in `packages/shared/src/levels/` describes its layout, routes, built-in objects and 5-player intent.
- Update 2026-12-02: the game has 20 maps (Dorian asked for ten more that do not look like the first ten). See "The 20 race maps".
- Update 2026-12-02 (later): the game has 25 maps; the five new ones read in other directions (top to bottom, right to left, a hairpin, a climb from the middle). See "Five more race maps (21-25)".

Defaults added while building step 5 (2026-11-24), not yet discussed with Dorian:

- Contacts are resolved by the player they push, so each machine still only moves its own character. The stomper's machine detects the stomp against the ghost it sees (about 100 ms in the past), bounces, and sends `stomp`; the server checks it is plausible (both running, last poses within 3 cells, not twice within 350 ms) and broadcasts `stomped`; the victim's machine slams its own character. A bump needs no message: both machines see the touch and each pushes its own character away. A bump only fires when a touch starts, and no contact counts in the first 0.8 s of the race, because everyone starts on the same cell.
- ~~Stomps and bumps never score.~~ Replaced on 2026-11-25 by the push-kill rule (see Scoring). A stomp or bump on its own still scores nothing; only the trap death that follows it does.
- The score leader (alone in first place, with points) wears an orange crown.
- Cannon: placed with a direction (R or right click turns it during placement, default left). It is a solid block and fires a ball every 2 s (first shot between 0.6 s and 2.6 s into the race, depending on its id, so cannons are not in step). A ball flies at 7 cells per second until the first solid cell. The line of fire is measured when the race starts; blocks placed by dead players during the race do not stop balls. For the reachability check, the whole line of fire counts as deadly.
- Spring: a solid block; landing on top throws the character 7 cells up, whatever the jump button does. Nobody can stand on it. Since 2026-11-26 it can also face a side or down (see below).
- Vine: the anchor block is solid, the rope hangs up to 4 cells below it (shorter if something is in the way). A player touching the rope in mid-air grabs it, keeps their momentum, swings (left and right pump the swing) and lets go with jump, with an upward push, or with down (S, down arrow, d-pad or stick down), which keeps the swing's momentum with no push (Decided 2026-11-25, by Dorian). Down wins over jump in the same step. The vine let go of with down is not grabbed again until the body is out of its reach or lands, and holding down passes vines by. Only one player holds a vine: the client grabs at once and tells the server; if someone else got it first, the server says so and the client lets go. The reachability check never uses vines, so a vine can only add routes.
- Maps can contain objects, written as characters in the level rows (`*` saw, `^` spikes, `=` platform, `T` spring, `V` vine, `<` `>` `A` `U` cannons). They are there from the first round, belong to nobody and never score kills.
- Draw weights: saw 1, spikes 1, cannon 0.8, spring 0.8, platform 0.8, vine 0.6.
- Movement values for these (spring height, stomp bounce, slam speed, stun time, bump speed, swing pump) live in `DEFAULT_MOVEMENT` and in the tuning panel ("Interactions").

## Protected zones and spikes on walls

Decided (2026-11-26, by Dorian, after a playtest; the screenshots showed traps stacked right next to the flag and saws around the start):

- Spikes and springs can be turned like the cannon (R or right click during placement) and placed on walls and ceilings.
- Spikes only kill when you land on them or hit their pointed face. Running into upward spikes sideways does not kill.
- Spikes cannot float: they must be placed against a block (terrain or a solid object).
- Nothing at all (trap or help, round object, dead player's block, practice object) can be placed in a zone 7 cells wide and 4 tall around the start.
- Players do not touch each other (no stomp, no bump) in that start zone.
- The flag must not be walled off, and a dead player's block must never trap a living player.

Defaults chosen to implement them (2026-11-26, not yet discussed with Dorian):

- Directions: 0 right, 1 down, 2 left, 3 up (`Dir` in `objects.ts`). Spikes and springs default to up (`defaultDir`), the cannon to left as before. Map characters `^` and `T` are up.
- Spikes are now a **solid** block. Only the strip just outside the pointed face (`SPIKES_REACH`, 0.13 cell) kills, and only a body that is not moving away from that face. So running into the side of floor spikes is like running into a wall, landing on them kills, touching the face of wall spikes kills, jumping into ceiling spikes kills. The alternative (spikes you can walk through sideways) was rejected: floor spikes would have become harmless to anyone walking.
- The block behind spikes (opposite their direction) must be terrain or a solid object (platform, cannon, spring, vine anchor, other spikes); a saw does not count, nor the sky above the level or the pit below (`objectPlacementProblem`, reason `support`). A hand is applied with spikes last (`supportFirst`), on the server and in the placement preview, so spikes can lean on a platform of the same hand. Spikes whose block was refused or erased that round are refused with the reason `support` ("le bloc contre lequel ils étaient posés n'était plus là"). An eraser cannot remove an object that spikes lean on ("Des pics sont posés dessus").
- Springs facing a side throw the character the other way when it runs or jumps into their face (16 cells/s, a 1.5-cell hop, input locked 0.25 s); a spring on a ceiling throws a character that bumps its head on it down (16 cells/s). Values in `DEFAULT_MOVEMENT` and the tuning panel. The reachability check plays them for real like the upward spring.
- Start zone: `SPAWN_ZONE_HALF_WIDTH` 3 and `SPAWN_ZONE_HEIGHT` 4 in `level.ts`: the S column plus 3 on each side, the S row plus the 3 rows above. It contains the 5-seat pad. A contact (stomp or bump) is ignored when either body overlaps the zone. Clients test with the body grown by `SPAWN_CONTACT_MARGIN` (0.5 cell) and the server's stomp check with the body shrunk by it, so near the edge a client never bounces on a stomp the server then drops (each side sees the other's pose 50 to 100 ms late). The rules screen says "Dans la zone de départ, pas de contact : on se traverse."
- Vine ropes stop at the edge of both zones, like cannon balls: a vine right above the start zone has no rope (otherwise the first jump at spawn grabbed it).
- Finish zone: nothing can be placed within 2 cells of the flag (a 5 by 5 box centred on F, `FINISH_ZONE_RADIUS`). With the path guard still in force, the last cells before the flag always stay free. Cannon balls break on the edge of both zones, as they did on the pad.
- Both zones are drawn during placement and while a dead player chooses a cell, and a refused click says "Pas dans la zone de départ ni près de l'arrivée".
- Dead players' blocks (server `onBlock` in `session.ts`): no block within 2 cells of a living player's body (`BLOCK_CLEARANCE`; the block appears 300 ms later and the pose is a little old). The finish must stay reachable from where each living player would land if they fell straight down (so a player in mid-air counts too, which the old check missed) and from the last cell they were seen standing on, and also from every stand cell they can get to before the block turns solid (`BLOCK_LOOKAHEAD`: at most 5 moves of the path graph from those cells, inside a box 4 cells to each side, 3 up and 10 down; the block appears 300 ms later, plus the pose's age and the network). Without that last part a block 3 cells ahead of a running player could close a dead-end tunnel just as they ran into it (found in review). A player the path graph cannot place (on a vine, somewhere the graph never reached) gets a 4-cell clearance instead.
- Known limits: (1) the path check grows traps by `PATH_SAFETY_MARGIN`, which covers the 0.07-cell clearance under ceiling spikes in a 1-high corridor, so ceiling spikes over a corridor that is the only way are refused with "path" although players could walk under them. That is stricter than the game, never unsafe. (2) After a full rebuild of the race guard (a dead player's block the quick check could not decide), the graph forgets cells no longer reachable from S; a player standing there only gets the 4-cell clearance. (3) The client's block preview only checks the zones, occupied cells and the 2-cell clearance; "Enfermerait un joueur" comes from the server.

## Map stress test for 5 players

Rooms take 6 players since 2026-12-02; the maps were kept as they are (Decided by Dorian) and this stress test was not run again with `--players 6` (6 players place 2 objects each from round 1, as 5 do, so a full room adds one player's objects per round).

Added on 2026-11-25 (defaults, not yet discussed with Dorian). Objects stay on the map for the whole game, so a map that is fine at round 1 can be a wall of saws by round 10 with 5 players. `check-level` only looks at the empty map, so `packages/shared/scripts/stress-level.ts` replays the placement side of a whole game:

```bash
npx tsx packages/shared/scripts/stress-level.ts level6            # one map (or several, or --all)
npx tsx packages/shared/scripts/stress-level.ts --all --players 5 --rounds 10 --seeds 5 --json out.json
#   --rounds 16   long game     --dump  print each seed's final map     --show  print the race line only
#   --jobs N      worker processes (default: one per core; pass 1 when other heavy jobs share the machine)
```

- It uses the real rules from `src/` (`objectsForRound`, `drawOffer`, `canPlaceAt`, `PathGuard`, `prepareObjects`), so a rule change is followed automatically; at 5 players that means 2 objects per player from round 1. Each round, every player draws their objects and is applied in a random validation order, like `endPlacement`. A "plausible player" puts each object on the race line (cells that near-shortest routes pass through) 70 % of the time, anywhere legal otherwise, and tries another cell when one is refused, up to 10 cells; then the object counts as lost. From round 2, dead players drop 2 blocks per round, measured but not carried over.
- Per round it prints the median over seeds of: objects, free cells, `ref%` (share of tried cells refused), lost objects, `stand` (reachable standing cells), `crit%` (cells where one more saw would be refused, estimated on a sample), route hops and cells and `×r0` (route length against round 0), and the server cost: graph build, worst end of placement, rebuilds and slowest single check, in ms. The JSON also has every seed's rounds and final map.
- Everything is deterministic per (map, seed) except the timings. Timings depend on machine load: judge build cost on the median, not on one maximum.

Targets every map was tuned against, at 5 players, median over 5 seeds:

| | Target |
|---|---|
| T1 refusals | `ref%` pooled over rounds 8-10 of a 10-round run ≤ 40 %; over rounds 14-16 of a 16-round run ≤ 60 % |
| T2 critical cells | ≤ 22 % at round 10, ≤ 25 % at round 16; ≤ 1.5 % on the empty map (`check-level`) |
| T3 lost objects | no seed-round with a lost object in 10 rounds; at most 2 of 80 seed-rounds in 16 |
| T4 no collapse | at round 10, reachable standing cells ≥ 50 % of round 0, and route `×r0` between 0.85 and 1.7. Below 0.85 players built a shortcut that skips most of the map (the old Le Puits built a spring staircase to its top row); above 1.7 late races get too long for the 45 s timer |
| T5 room at the ends | at least about 14 free cells in the 7x7 box around F at round 16 (look with `--dump`); a valid spawn pad |
| T6 server cost | graph build median ≤ 300 ms and max ≤ 500 ms, worst end of placement ≤ 1.5 s |
| Static | `check-level` reachable, map at most 64 x 18 (a test enforces it), unique name, every built-in object makes sense |

Design guidance that came with them: more width and parallel lanes than a 4-player map, so 5 bodies do not queue in one corridor; at least two genuinely different routes in every section; no cheap bypass once a few platforms or springs are added; open space near the finish; a clear flow and a run of about 10 to 15 s on the empty map.

Result on 2026-11-25 (final run, all ten maps at once on 4 cores, 5 seeds): every map meets every target. Rounds 8-10 refusals 14 to 38 %, rounds 14-16 42 to 56 %, critical cells at round 10 8 to 22 %, at most 1 seed-round of 80 with a lost object in 16 rounds, standing cells at round 10 59 to 81 % of round 0, route ×1.25 to ×1.60 at round 10, at least 14 free cells around F, graph build median 103 to 230 ms and max under 480 ms, worst end of placement under 1.3 s. The tightest margins are L'Usine's critical cells at round 10 (21.5 %), La Jungle's refusals (37.5 %) and room around F (14 on one seed), and L'Usine's route at round 10 (×1.60). Single seeds can still pass a limit (for example a route of ×1.74 on one La Grotte seed): the targets are on the median.

Result on 2026-11-26, after the protected zones and turned spikes and springs (5 seeds, 10 and 16 rounds; the stress script now applies hands in `supportFirst` order, gives spikes only directions with a block behind them, and keeps placements out of both zones). Every map stays reachable in every round. A first run found La Tour unreachable at rounds 15-16 on one seed: the quick path check's footprint missed the cell above the front cell of side spikes pointing into a block (`footprintCells` in `objects.ts`, fixed). Three targets are now missed:
- T4: La Tour's route is ×1.79 at round 10 (seeds 1.55 to 1.91), against ≤ 1.7. Before these rules every map was ≤ 1.60. Likely causes: solid spikes on walls and ceilings lengthen detours, and the finish zone pushes placements further down the route. To look at: retune La Tour (a second lane), or accept a higher limit.
- T3: Les Toits loses an object in 3 of 80 seed-rounds in 16 rounds (limit 2); Le Grand Huit is at 2.
- T6: single samples over the limit in the 16-round run (one 530 ms build on La Tour, a 609 ms round-0 build and one 1.54 s end of placement on L'Usine) on a shared, loaded machine; the 10-round run with `--jobs 2` met T6 everywhere. A later 10-round run with 4 workers next to a browser had maxima up to 2.5 s (load); its deterministic numbers were identical.
Everything else holds: T1 (closest: Le Grand Huit, 59 % pooled over rounds 14-16), T2 (≤ 22 % at round 10), T4 standing cells (≥ 57 %), T5 (≥ 19 free cells around F; the finish zone guarantees room there). La Jungle's spike patches are now solid one-cell blocks you hop over; running into their side no longer kills.

Fix on 2026-12-02 (found by the 16-round stress run of the new map Le Volcan): the quick path check missed the cells above the map. Players move through the open sky above row 0, and the reach graph records those cells (`y * width + x`, so negative numbers), but `footprintCells` dropped every cell with `y < 0`. Spikes on the top row pointing up have their strip there, so the guard kept a path over the top edge that the full rebuild found cut, and Le Volcan became unreachable from round 11 on one seed. The footprint now keeps those cells. A regression test (`mechanics.test.ts`, "spikes on the top row pointing up") replays the cut-down case and fails with the old footprint. The change only makes the quick check stricter, so it can only turn a wrong acceptance into a full rebuild.

Fix on 2026-12-02 (CI): the co-op replay budget test (`coopPredictBench.test.ts`, "replays 20 steps of a 5-player level in under 2 ms") compared wall-clock time with 2 ms and failed in 4 of 11 GitHub runs (medians 2.0 to 2.45 ms for code that costs about 1 ms on a quiet machine), even with its 5 retries. Two causes: the first levels were measured with cold code (coop03 at 1.95 ms alone, 0.84 ms once warm), and the runner's speed and load. Now every level is warmed up before any is measured, and each replay is timed next to a fixed reference workload (`refWork`), alternating which runs first; the budget applies to the median ratio, turned back into milliseconds at the dev container's speed (`REF_BASELINE_MS` = 1.6 ms, refWork's median there). Measured: 0.39 to 0.97 ms alone, the same with the test pinned to one CPU next to two busy loops (raw times up 15 to 35 %), up to 1.30 ms in the full suite; a replay made three times slower fails (coop03 at 2.24 ms). If the code is ever moved to much faster or slower hardware as the reference, re-measure `REF_BASELINE_MS` there.

Fix on 2026-12-03 (CI, found on the PR of the five new race maps): the same test failed four times in a row (coop09 at 2.28 to 2.64 ms at reference speed, raw 1.4 to 3.1 ms), while it measures 1.3 to 1.5 ms locally with 20 or 25 maps alike. In those runs the whole suite was about 1.7 times slower than the day before, and the two files that walk every race map (`controllerGolden`, `reachability`) took 24 and 23 s instead of 10 and 9 s, running in parallel with the bench: the replay was timed on a runner whose cores were busy with other test files, which the reference workload does not cancel out (a second, object-heavy reference was tried and did not help either: 2.93 ms by it on the next run). Now `npm test` runs every other test file first and the bench file alone after them (`packages/client/package.json`: `vitest run --exclude '**/coopPredictBench.test.ts' && vitest run coopPredictBench`). Same 1121 tests. Running `npx vitest run` by hand still runs everything together, so a bench failure there under load is not meaningful.

## Map likeness check

Decided (2026-12-01, by Dorian): a new race map must not look like an existing one. `levelSimilarity` (`packages/shared/src/levelSimilarity.ts`) scores two maps from 0 to 1 on three measures, each the best over shifts of up to 8 cells sideways and 3 up or down and a left-right mirror:

- `solid`: Jaccard index of the solid cells (terrain plus the map's solid objects);
- `floor`: Jaccard index of the standing cells (where players run);
- `shape`: weighted Jaccard of the solid density in 4 x 3 blocks (the silhouette), tried at every grid phase so the score does not depend on which map is compared to which.

`SIMILARITY_LIMITS` (solid 0.46, floor 0.38, shape 0.61) sit just above the closest pair of the ten original maps on each measure (La Grotte / Le Puits 0.452, L'Usine / Le Puits 0.375, Le Parc / La Jungle 0.603). A test (`levelSimilarity.test.ts`) checks every pair of `RACE_LEVELS` against them and that names are unique. `SIMILARITY_TARGETS` (0.38, 0.33, 0.51, about the 90th percentile of the original pairs) is the stricter goal a new map should aim for; only the script reports it:

```
npx tsx packages/shared/scripts/compare-levels.ts level11 [...]   # or --all
```

The numbers catch copies and near copies (shifted, mirrored, partly edited), not a reused idea: two maps built on the same skeleton with cells that do not line up score low. The new maps were also reviewed by eye for that (see "The 20 race maps").

## The 20 race maps

Decided (2026-12-01, by Dorian): ten new race maps, `level11` to `level20`, that do not look like the ten originals. They are in `RACE_LEVELS` with the others, so the shuffle bag now holds 20 maps.

| File | Name | Idea |
|---|---|---|
| level11 | La Cascade | Downhill: S on a summit at the top left, F on a low bank at the bottom right; terraces stepping down, a waterfall shaft, a basin floor. |
| level12 | Le Volcan | One big mountain in the middle with a crater (built-in saw) and a lava tunnel under it; over, through or under. |
| level13 | L'Archipel | No ground: floating islands over a deadly void, a high and a low lane, two springs and a vine. |
| level14 | La Mine | Climb out of a coal mine: from the coal face (bottom right) to the pithead (top left) through slanted veins, a lift shaft with springs, a chimney and the open surface. The one map read right to left with Le Puits. |
| level15 | Le Sablier | Funnel: down from a top-left plateau into a basin everyone crosses, up to F at the top right; hollow side shells. |
| level16 | Le Damier | Checkerboard of small 2-high blocks over a void, crossed on diagonals; a vine over the gap in the top tier. |
| level17 | Les Égouts | Under a street: down a manhole, through the sewer and the collector, up another manhole, F dropped into a vault. |
| level18 | La Spirale | 44 wide (the only narrow map): broken stacked floors climbed as a back-and-forth spiral to a summit at the top right. |
| level19 | Le Chantier | Scaffolding: a lattice of 1-thick girders and posts, a crane boom with a vine as its hook. |
| level20 | Le Château | Meadow, moat and drawbridge, a castle wall with battlements, a gate passage and a postern, towers (one cannon), the keep. |

How they were made and checked (2026-12-01/02): one design agent per map, each followed by an independent reviewer who re-ran every tool and looked for impossible jumps, soft-locks, single lanes, shortcuts and a header that does not match the rows; up to two fix rounds. Every map passes `check-level` (reachable, spawn pad, 0 to 0.2 % critical cells on the empty map) and the likeness limits. Then three judges compared all 20 maps by eye (silhouette, route, and one trying to prove the new set fails), and a skeptic re-checked each claimed resemblance. No pair is a near copy. Two new maps reused an original's skeleton with new cells (La Mine was L'Usine's three lanes behind holed bands, flipped; Les Égouts was Le Puits' hall with a plank under every slab gap); both were redesigned from scratch and their reviews then found only family likenesses. Remaining family likenesses, for the record: Les Égouts' lower half and La Grotte (short slabs in a closed cave), La Spirale and L'Usine (stacked floors from bottom left to top right, but broken slabs and a forced spiral), Le Damier / Le Chantier / La Grotte (regular grids), L'Archipel and Le Damier (floating over a void). On the likeness numbers, only Le Damier / Le Château (shape 0.525) and La Grotte / Le Chantier (0.530) are above the target, both below the limit, and the judges saw no real resemblance in either.

Stress results (5 players, medians over 5 seeds; 10- and 16-round runs; build times from a 10-round run with 2 workers, the three reworked maps from their 16-round run with 3 workers):

| Map | Route r0 (cells) | Refusals 8-10 / 14-16 | Critical r10 / r16 | Seed-rounds losing an object (of 80) | Standing r10 | Route ×r0 r10 | Build median / max ms |
|---|---|---|---|---|---|---|---|
| La Cascade | 70 | 23 / 36 % | 17.2 / 23.5 % | 0 | 82 % | ×1.49 | 190 / 297 |
| Le Volcan | 64 | 33 / 58 % | 12.8 / 13.3 % | 1 | 64 % | ×1.34 | 143 / 341 |
| L'Archipel | 73 | 29 / 44 % | 14.7 / 12.9 % | 0 | 78 % | ×1.25 | 127 / 269 |
| La Mine | 64 | 32 / 47 % | 18.5 / 21.5 % | 0 | 56 % | ×1.41 | 143 / 380 |
| Le Sablier | 76 | 23 / 39 % | 15.5 / 19.2 % | 0 | 71 % | ×1.53 | 200 / 283 |
| Le Damier | 75 | 27 / 44 % | 16.0 / 17.9 % | 0 | 76 % | ×1.37 | 288 / 501 |
| Les Égouts | 66 | 23 / 58 % | 17.9 / 21.0 % | 0 | 61 % | ×1.36 | 159 / 352 |
| La Spirale | 62 | 32 / 53 % | 18.8 / 20.6 % | 0 | 71 % | ×1.58 | 151 / 345 |
| Le Chantier | 75 | 21 / 47 % | 15.0 / 15.1 % | 0 | 60 % | ×1.11 | 247 / 400 |
| Le Château | 67 | 27 / 46 % | 13.8 / 14.2 % | 0 | 71 % | ×1.36 | 203 / 351 |

Every map meets T1 to T5 on the median, and the finish stays reachable in every seed-round (after the path guard fix above). Thin margins: Le Volcan and Les Égouts at 58 % refusals over rounds 14-16 (limit 60), La Mine's standing cells at 56 % (limit 50; one seed at 43 %), La Spirale's route ×1.58. T6: Le Damier is at the edge (build median 288 ms, max 501 ms against 300 and 500: many short jumps between blocks make a heavy graph), every other map is well inside. Single seeds pass a limit here and there (for example one La Spirale seed at 28.5 % critical cells at round 10): the targets are on the median, as for the original maps. The runs are short on the empty map for Les Égouts, La Mine, Le Volcan and La Spirale (62 to 66 cells, about 9 s), at the bottom of the originals' 60 to 110.

Client: the carousel cards keep a 64 x 18 ratio, so La Spirale's thumbnail is centred with margins instead of making its card taller. The race camera and the placement view already used the level's own width (checked in the browser).

## Five more race maps (21-25)

Decided (2026-12-02, by Dorian): five more maps that do not look like the existing ones, with the finish somewhere other than "to the right": at the bottom when the start is at the top, the other way round, on the left when the start is on the right, and so on. They are in `RACE_LEVELS`, so the shuffle bag holds 25 maps. The themes, directions and names were chosen by Claude (Default, not discussed with Dorian).

| File | Name | Start → finish | Idea |
|---|---|---|---|
| level21 | Le Flipper | bottom right → bottom left | A pinball table: up the launch lane (a spring shaft, or a ledge column climbed with plain jumps), across the arched top (the orbit rail, or the bumper lane under it with pop-bumper springs), down the left slingshot, inlane or outlane. The drain between the flippers falls out of the map. |
| level22 | La Fourmilière | top right → bottom left | An ant farm: only the top rows are open; five ways in from the surface (one through the anthill crater), a network of galleries and stair-step tunnels, five chambers, F in the queen's chamber. No built-in objects. |
| level23 | Le Paquebot | bottom left → top left | A liner in cross-section, a hairpin: out through the hold and the upper inner deck (engine room catwalks), three ways up at the stern, back along the top deck and the deckhouse roofs (funnels), onto the bridge. The decks are a closed band up to column 41, so nothing placed at the bow can link S to F. |
| level24 | Le Cirque | top right → top left | A big top: from one trapeze board to the other, over the tightrope and trapezes (a cannon on the king pole fires along the tightrope), down the bleachers, or through the ring with two trampolines. Nothing passes above the king pole's foot, which keeps the route long although S and F are level. |
| level25 | L'Arbre | bottom middle → top right | A giant tree: S in the closed hollow under the trunk, out along the roots (creeks with vines), up the limbs by rope ladders or edge climbs, then the hollow trunk (wall-jump chimney), the slot ladder or the crown, to the treehouse. |

How they were made and checked: one design agent per map (check-level, likeness, stress runs, a self-review), then an adversarial review with two lenses per map (playability; shortcuts and abuse with placed objects) and one judge comparing all 25 maps by eye; every finding of medium or high severity went to a skeptic who tried to refute it, partly by driving the real `CharacterController`. Four were confirmed and fixed, each fix then checked by an independent verifier:
- Le Flipper: the ledge column's ledges were exactly 3 rows apart (a full jump peaks level with them, so only wall jumps climbed it), and one saw at (62,15), outside the start zone, removed the spring exit. The ledges are now 2 rows apart.
- Le Paquebot: one saw at (11,0), just outside the finish zone, closed two of the three ways onto the bridge. The ladder hatch is now inside the finish zone (hatch at 9-10 row 2, planks at (10,5) and (9,4)). Also two steam pipes made the upper inner deck's catwalk hops impossible (3-high ceiling over 4-wide gaps); they were removed.
- L'Arbre: the built-in saw (the beehive) killed most jumps from the left limb tip, a junction of four routes. It moved to (17,3).
- Header texts that the rows contradicted were corrected in all five (several low-severity findings).
Low findings kept as known weak spots (written in the headers): a single cannon can sweep Le Flipper's bumper lane (row 9) or one of Le Paquebot's top-deck lanes; La Fourmilière's surface (48 standing cells west of S) can be cut off early, which is why its standing cells at round 10 vary from 36 to 78 % between seeds. Vines are never needed: the reach check does not use them, so every route works without them. Family likenesses noted by the judge, none a near copy: Le Paquebot's inside and L'Usine (stacked floors), Le Cirque and Le Puits (high ledge to high ledge under a hanging barrier), Le Flipper and Le Cirque (an arch and a dip, flipped), La Fourmilière with La Mine, Les Égouts and La Grotte (closed earth). On the likeness numbers every new map is below every target against all 24 others.

Stress results (5 players, medians over 5 seeds, 16-round runs, `--jobs 1` on a machine shared by several agents; round-10 figures are the first 10 rounds of the same run):

| Map | Route r0 (cells) | Refusals 8-10 / 14-16 | Critical r10 / r16 | Seed-rounds losing an object (of 80) | Standing r10 | Route ×r0 r10 | Build median / max ms |
|---|---|---|---|---|---|---|---|
| Le Flipper | 77 | 29 / 36 % | 10.9 / 15.1 % | 1 | 76 % | ×1.21 | 95 / 202 |
| La Fourmilière | 65 | 35 / 50 % | 18.8 / 17.0 % | 1 | 50 % | ×1.46 | 164 / 407 |
| Le Paquebot | 79 | 35 / 57 % | 21.5 / 23.4 % | 2 | 71 % | ×1.56 | 155 / 416 |
| Le Cirque | 64 | 23 / 48 % | 15.1 / 17.9 % | 0 | 66 % | ×1.56 | 106 / 244 |
| L'Arbre | 70 | 25 / 46 % | 14.2 / 20.0 % | 0 | 61 % | ×1.46 | 171 / 391 |

Every map meets T1 to T6 on the median and the finish stayed reachable in every seed-round; every map has 0 critical cells on the empty map. Thin margins: La Fourmilière's standing cells (exactly 50 %, 48 % on a 10-seed run), Le Paquebot's critical cells at round 10 (21.5 against 22), lost objects (2, the limit) and refusals over rounds 14-16 (57 against 60). Single seeds pass a route limit here and there (Le Cirque and L'Arbre up to about ×1.9 at round 10 when one side is choked). Not run at 6 players, like the other maps.

## Scoring

Decided:

| Event | Points |
|---|---|
| Reaching the finish | 2 |
| Reaching the finish first | +1 |
| Being the only player to reach the finish | +1 |
| Your object kills a player | +1 per player killed |
| You pushed that player into your own object | +2 instead of +1 |
| Each victim past your 2 most valuable of the round, or any victim in a round nobody finished | 0.5 |

Decided (2026-11-25, by Dorian): a player killed by a trap you placed always gives you at least 0.5 point. Values live in `POINTS` (`packages/shared/src/rules.ts`); the rules screen and the tutorial read them from there.

Your 2 most valuable victims per round count at full value (`killCap`); each further victim is worth 0.5 (`POINTS.minKill`).

- If every player reaches the finish, nobody scores anything that round (the level was too easy). No trap kill can be lost there: a victim never finishes.
- If no player reaches the finish, nobody gets race points, but each trap kill is still worth 0.5, less than in a scored round, so walling the level never pays (and the placement guard refuses walls anyway).
- Dying to your own object gives you nothing.
- Death happens on the first step with any lethal contact. If several hazards touch in that step, the kill goes to a trap of a recent pusher, then to another player's trap (the one closest to the body's centre, then the newest), and only then to a map object or the victim's own trap (`findKiller`).
- Scores can be halves: they are shown with a French decimal comma ("2,5"); `gameWinner` and the target score work unchanged.
- With teams (2026-12-02, see "Teams (versus)"): each player still scores exactly as in the table; a team's score is the sum of its members' points, and a side (a team, or a player alone) wins at the target alone in first place. A trap kills teammates too, but a teammate kill scores 0, takes none of the owner's 2 full-value victims, and is listed apart on the score screen. When a victim touches several traps in one step, an opponent's trap gets the kill before a teammate's (`findKiller`: a pusher's trap, then an opponent's, then a teammate's, then map objects and the victim's own).

Decided (2026-11-25, by Dorian), push-kills:

- A player who dies in a trap shortly after being stomped or bumped still gives the trap's owner the kill point (+1), even when someone else did the pushing. The pusher gets nothing for pushing someone into another player's trap.
- If the pusher is the trap's owner, the kill is worth +2.
- Deaths in your own trap, in a map object or in a pit still score nothing, and so does any round where everyone finished. In a round nobody finished, a push-kill is worth 0.5 like any other trap kill.

Defaults added while building the push-kill rule (2026-11-25), not yet discussed with Dorian:

- Push credit window: 1.2 s (`TIMING.pushCredit`), not the 1.5 s first suggested. A stomp stuns for 0.55 s, a 10-cell fall takes about 0.6 s and a shove off a ledge into a trap below about 0.4 s, so 1.2 s covers real pushes; 1.5 s would leave about 1.3 s of full control after a bump (about 9 cells of running), which is a trap the victim walked into. The clock starts when the push lands on the victim's own machine, so lag does not shorten it. Every push in the window is kept: the trap's owner gets the credit if they are among the pushers of the last 1.2 s, otherwise the latest pusher does. The window counts simulated time only, so a frame stall does not expire it.
- Who pushed is reported by the victim: its `died` message carries an optional `pushedBy` (stomper, or the other player of a bump that actually moved it; a player on a vine is not shoved). The server accepts it if it names a known player other than the victim, the death is on an object, and the race is past the 0.8 s start grace; otherwise it is ignored. A pit death never carries a pusher. Stomps are not cross-checked against the server's own stomp record, because bumps leave no trace on the server anyway; this is the same trust as for reported deaths (see Network model), and a lying client can only give points to someone else. The reasoning is in the `checkPusher` doc comment in `packages/shared/src/session.ts`.
- Cap ordering: when an owner has more than 2 victims, the 2 most valuable count at full value (push-kills first), the rest 0.5 each.
- The score table's "Pièges" column shows kill points, with the victims and push-kills next to them when they differ (for example "2,5 (3 victimes)", "2 (1 victime, 1 poussé)"). In-race notices say who pushed whom into whose trap and show the real gain ("Tu as poussé Bob dans ton piège ! +2", "Bob est mort dans le piège d'Alice +0,5"), with a burst where the victim died. The gain assumes a scored round: in a round nobody finishes the table later shows 0,5 and the verdict line says why.

Defaults added with the 0.5 rule (2026-11-25, after an audit of 27 reproduced scoring issues), not yet discussed with Dorian:

- 0.5 is flat in a nobody-finished round (a push-kill too), so the whole rule fits in one line of the rules screen.
- `killCap` stays at 2 as the full-value cap: without it, 4 push-kills would give 8 points of a 10-point game in one round. The most kill points in one round is now 2+2+0.5+0.5… instead of 4.
- A death or finish reported up to 500 ms after the race closes still counts (`TIMING.lateReport`), for network latency.
- A racer who drops and reconnects during the countdown or the race runs again, and their trap death counts. A client that rejoins gets its real status (dead or finished players resume as spectators) and the round's trap deaths so far, so its kill notices stay right.
- The server only credits an object of the kill family (`OBJECT_DEFS[kind].family === "kill"`) and never a fall.
- A pit right after another player's spring or vine still scores 0: springs and vines are help objects, not traps.

## Teams (versus)

Decided (2026-12-02, by Dorian):

- Players form teams in the lobby: each player picks a team, or none and plays alone. Any number of teams, any number of players per team.
- A team's score is the sum of its members' points. Each player scores exactly as before (see Scoring).
- Traps kill teammates too, but a teammate kill scores nothing.
- Rooms hold at most 6 players (was 5). The maps are not reworked.
- Teams are picked by each player clicking a team in the lobby.

Defaults (2026-12-02), not yet discussed with Dorian:

- A "side" is a team or a player alone; sides compete. Nobody in a team is the free-for-all and behaves exactly as before (a property test checks it). Every team rule is a pure function of `packages/shared/src/teams.ts` (`sideKey`, `areTeammates`, `teammatesOf`, `sideTotals`, `winningSide`, `leadingSide`, `startBlocker`), used by the session, the in-race kill notices, the score screens and the crown, so they never disagree.
- Six teams (one per possible player), each with a French name, an ink symbol and a colour: Équipe Étoile, Cercle, Triangle, Carré, Losange, Croix (colours in "Art direction"). `Player.color` stays the body colour, spawn seat and identity; the team is a separate field.
- Team membership for scoring is a snapshot taken when the game starts (`gameStart.teams`, sent again on a resync and renamed when a player comes back under a new id), so it survives a player leaving; a member who left still counts for the team's total. The lobby pick (`LobbyPlayer.team`) can change in the lobby and on the end screen, for the next game.
- Protocol: `setTeam { team: number | null }` is accepted in the lobby and on the end screen (a rematch with new teams), ignored silently anywhere else or when invalid (never an `error`, which the lobby treats as fatal). `over` keeps `winner` (the best member of the winning side) and adds `winnerTeam` and `sides` (every side's total, best first). Teams persist across "Rejouer" and "Retour au salon".
- Start rule: with 2 or more connected players there must be at least 2 sides; otherwise the server ignores `start`, and the lobby (and the end screen's "Rejouer") is disabled with "Il faut au moins deux camps.". One player alone can always start (solo test).
- "First", "only finisher" and "everyone finished" stay per player: a whole team finishing is not "everyone finished".
- Push credit unchanged: +2 only when the pusher owns the trap; pushing an opponent into a teammate's trap gives that teammate +1, which the team gets.
- Eraser: a player can't erase a teammate's object ("C'est l'objet d'un coéquipier"), like their own; the eraser is only dealt when an opponent's object can be erased.
- Interface: the lobby shows "Ton équipe" chips (Seul + the six teams, symbol and name) for every player, each player's team badge, teammates listed together, and the player count out of 6. In the race and on the placement screen's status pills each player wears their team's symbol. The top bar shows the player's team total (with their own points beside it) and the other sides' totals, each team with its badge and short name ("● Cercle 2"), or the badge alone from 4 other sides on, to stay on one line. The round score screen groups players by side with a subtotal row per team; the "Pièges" cell lists teammates killed apart ("1 (1 coéquipier tué)"). The crown goes to every member of the side leading alone with points. The end screen says "L'équipe Étoile gagne !" with the members, and offers the team chips for the next game. A teammate kill shows "Alice a tué son coéquipier Bob (0 point)" with no burst; when someone else pushed the victim in, the notice names the pusher instead ("Eve a poussé Bob dans le piège de son coéquipier Alice (0 point)"). The texts are in `packages/client/src/ui/killNotice.ts`. The score screen's only-finisher column is "Seul arrivé", since "Seul" is the no-team chip. The rules screen has an "En équipe" section.

What to playtest:

- Uneven teams: with summed points a team of 3 reaches 10 or 25 much faster than a lone player or a team of 2. Is that fun as it is, or should a team's total be scaled (average, or a target that grows with the team)?
- Seat 5 stacked on S with seat 0: does the shared start cell feel wrong, given that contacts are off at the start?
- Are the team stickers readable at race speed, and are yellow and lime, or sky blue and the blue body, ever confused?

## Rules screen and tutorial

Decided (2026-11-25, by Dorian): the game has a rules screen and a short tutorial, 20 to 30 seconds at most.

How they are reached:

- Main menu: "Tutoriel (30 s)" and "Règles". Until the tutorial has been finished or skipped once, both buttons sit at the top under "Nouveau ? Commence ici ↓", with the tutorial in orange; afterwards they move to the bottom under "Apprendre". The flag is localStorage `pts.tutorialDone` = `"1"`; delete it to see the new-player menu again.
- Lobby: a "Règles" button next to "Quitter".
- The rules panel (`packages/client/src/ui/rulesScreen.ts`) is HTML over the canvas, in French. It closes with ✕, Échap, "Compris !" or a click outside, and also when the scene changes (for example the game starts while someone is reading).
- The tutorial is the Phaser scene `tutorial` (`packages/client/src/scenes/TutorialScene.ts`, logic in `packages/client/src/tutorial/`). Entrée or "Étape suivante" skips a step, Échap or "Passer le tuto" goes back to the menu. Skipping, reaching the end card or pressing "Jouer" sets the flag.

Defaults added while building them (2026-11-25), not yet discussed with Dorian:

- The rules panel takes times, object counts, the kill cap and the 10/25 targets from the config, and the object list from `OBJECT_DEFS`. The point values come from `POINTS` in `packages/shared/src/rules.ts`, shown with `formatPoints` (decimal comma), so the panel and the tutorial bursts follow a scoring change; only the sentences around them are written by hand. The panel also states that the level is kept between rounds and that an object cutting every path to the flag is refused.
- Tutorial script, on one 1280x720 screen that is not one of the race maps: (1) run and jump over a 2-wide pit; (2) place a saw on the scripted rival's path, the rival dies in it, "+1 : il est mort dans TON piège"; (3) stomp the rival, "POF ! Il est sonné.", then the tip "Pousse un rival dans TON piège : +2"; (4) run to the flag, "+2 en arrivant, +1 si tu es premier"; end card with a points recap, "Jouer" and "Revoir". The rival is a real movement controller with scripted inputs and dies through the normal hazard check.
- It never stalls: a step not done in time is done for the player (the saw after 6 s, other steps after 3 to 5 s). Falling in the pit puts the player back at the step's checkpoint ("Oups ! On reprend d'ici."). Timers run on real time, not Phaser frame time, so a slow machine does not stretch it.
- Measured: about 21 s for a player who reads the prompts, 29.3 s for a player who touches nothing, about 18.5 s for a bot that reacts instantly (see Open questions).
- On the end card, "Jouer" is not focused and Entrée only counts as "Jouer" after 0.7 s, so a player pressing Entrée to skip lines does not skip the end card by accident.

## Character movement

Decided:

- Three inputs only: left, right, jump. Keyboard and gamepad.
- Single run speed, no sprint.
- Variable jump height: short press, small jump; long press, full jump.
- Wall jump, and wall slide (slower fall while pressed against a wall).
- No double jump, no dash.
- Coyote time and jump buffering, about 0.1 second each.
- Full air control.

Starting values, to be tuned by hand (Default): cell size 40 px, character about one cell, run speed 7 cells per second, maximum jump height 3 cells, jump length at full speed 5 cells. Level design rule that follows: a 4-cell gap is comfortable, 5 is the limit, 6 needs a vine or a spring.

Movement feel is the single most important thing in this project. Write the character controller by hand (do not use the engine's physics for it), keep every tuning value in one config object, and get Dorian to play it before building anything on top.

## Objects

Decided: 15 objects in total, in three families. The colour of an object tells the player what it does (see Art direction).

Kills (red):

| Object | Behaviour |
|---|---|
| Saw | Fixed, kills on contact |
| Moving saw | Travels back and forth over 3 cells |
| Spikes | Kill a player who lands on them |
| Cannon | Fires a ball every 2 seconds |
| Crusher | Slams down when a player passes underneath |
| Ball and chain | Rotates around its anchor point |

Helps (orange). These are meant to be double-edged: a spring placed in front of a saw kills.

| Object | Behaviour |
|---|---|
| Spring | Bounces the player very high |
| Conveyor belt | Speeds the player up in one direction |
| Vine | See below |
| Bubble | Absorbs one hit, single use, first player to touch it takes it |

Neutral (black and white):

| Object | Behaviour |
|---|---|
| Platform | A solid block |
| Moving platform | Moves in a loop |
| Fragile platform | Collapses after one player has stood on it |
| Glue | Slows the player and reduces jump height |
| Eraser | Removes an object already placed. Must stay rare in the draw. |

The vine was Dorian's own addition. Placing it on an empty cell creates a one-cell solid anchor block with the vine hanging below it (3 or 4 cells long). A player who touches it in mid-air grabs it automatically, keeps their momentum, swings like a pendulum, and lets go by pressing jump. Only one player can hold it at a time; the others pass through. Start with a rigid rope of fixed length, no rope simulation.

Eraser rules (Default, 2026-11-25): the eraser is a card, not an object, and takes the place of one of the round's objects. During placement the player clicks an object placed by another player in an earlier round (never their own, never the level's); it is marked with a cross and can be taken back like any other choice. At the end of placement the session applies all erasers first, in validation order, then the new objects. An eraser is lost if its target was already erased by someone else, or if removing it would cut the path to the finish (a platform, spring or vine can be the only step up, and removing a solid object can open a cannon's line of fire). A hand holds at most one eraser, with a 15% chance (`eraserChance` in the game config), and only once another player's object is in the level, so never in round 1 or in solo. It can be discarded like any card.

First batch to implement (Decided): saw, spikes, cannon, spring, platform, vine. The other nine come after the first playtests with friends.

## Art direction

Decided: a sketchbook look, taken from Dorian's own design system, "Vidal Street": paper background, black felt-pen outlines, flat fills, solid offset shadows with no blur, and very few colours. He compared it with a cel-shaded version and chose this one for its minimalism.

Colour rules (Decided):

- Red means it kills. Nothing else is red.
- Orange means it helps, and is also used for the interface (timer, finish flag, main button).
- Players are black, white, blue, green and, since rooms take 5 players, purple (`#8a4fc7`), and since rooms take 6 (2026-12-02, default not yet discussed with Dorian), pink (`#e0609e`). No player is orange or red.
- Teams (2026-12-02, default not yet discussed with Dorian): six team colours that are none of the above, each always shown with its ink symbol and usually its name, never by colour alone: yellow star `#e8b923`, turquoise circle `#1fa59a`, lime triangle `#93c02b`, brown square `#7b4b2a`, sky blue diamond `#7cc6ec`, grey cross `#8c8c8c` (`TEAMS` in `packages/shared/src/teams.ts`). In the race a player wears their team's symbol low on the body, like a sticker with a white rim (readable on a black body), a little towards the back so a round symbol never reads as a mouth. The body colour stays the player's own: teammates are told apart by colour and recognised by the sticker.
- Never rely on colour alone: object cards also carry a text label ("TUE" or "AIDE").

Values used in the mockups:

| Role | Value |
|---|---|
| Paper background | `#f5f2ea` |
| Grid and hatching lines | `#dcd8cc` |
| Ink (outlines, text, shadows) | `#161616` |
| Surfaces (platforms, cards) | `#ffffff` |
| Orange | `#f07a2e` |
| Danger red | `#b3361a` |
| Players | `#161616`, `#ffffff`, `#2b59c3`, `#3fa35c`, `#8a4fc7` (5th seat, added later), `#e0609e` (6th seat, 2026-12-02) |
| Teams | `#e8b923` star, `#1fa59a` circle, `#93c02b` triangle, `#7b4b2a` square, `#7cc6ec` diamond, `#8c8c8c` cross |

- Outlines are 2.5 px. Shadows are solid and offset down-right (`3px 5px 0 #161616`).
- Fonts (Google Fonts): Fredoka for titles and buttons, Rubik for interface text, Permanent Marker for short handwritten notes.
- Platforms are white with light diagonal hatching. Characters are small pebble-shaped blobs with two eyes.
- A dead player leaves an ink stain in their colour where they died. Stains stay for the rest of the game.

Two screens were mocked up: the race, and the placement screen (level with a grid, a dashed preview cell showing where the object will land, a tray with the three drawn objects, one orange "Valider la pose" button, and the placement status of each player). The mockups live in a private Claude artifact that Claude Code cannot open; ask Dorian for screenshots if you need them.

## Technical choices

Decided:

- Client: Phaser 4 with TypeScript, used for rendering, scenes and input.
- Server: Colyseus on Node.js, for rooms, reconnection and shared state. Same language on both sides so that object logic and message types can be shared.
- Hosting: Dorian's Raspberry Pi, in Docker, behind his existing Cloudflare Tunnel.

Network model (Decided):

- Each client simulates its own character and sends its position to the server about 20 times per second. Other players are drawn as interpolated ghosts. ~~Players do not collide with each other.~~ Players collide since build step 5 (see above).
- Objects are not synchronised. Their state is a pure function of the round clock, which every client shares. Any object logic must therefore be deterministic and driven by elapsed round time, never by per-frame accumulation. Objects triggered by a player (crusher, fragile platform, bubble, vine occupancy) and blocks placed by dead players during the race are the exception and need a server message. Stomps between players also go through the server (see build step 5 above).
- The server is the referee: it runs the timers, receives placements, checks that they are legal, attributes kills and counts points.
- Cheating is not a concern. A client could lie about its position; among friends this is accepted.

Known limits Dorian has been told about: the Raspberry Pi is a single point of failure, latency depends on the route through Cloudflare, and Phaser 4 is recent (first stable release in April 2026), so many online tutorials still target version 3. Check the current Phaser 4 and Colyseus documentation instead of relying on memory.

Colyseus was accepted with one reservation: it is an abstraction layer, which goes against Dorian's preference. If it gets in the way, a plain WebSocket server is an acceptable replacement for five players. Ask before switching.

## Build order

Each step must end with something playable. Do not start a step before the previous one has been played by Dorian.

1. **Character alone.** Empty test level, run, variable jump, wall slide, wall jump, coyote time, jump buffer. Done when Dorian says it feels good.
2. **One level and three objects.** Saw, spikes, platform, plus death and the finish. Playable solo.
3. **Round loop, local.** Draw, placement (including the check that the finish stays reachable), race, score, on one machine with one player.
4. **Multiplayer.** Rooms, ghosts, shared round clock, server-side scoring, blocks placed by dead players. This is the first playtest with friends.
5. **Rest of the first batch and the look.** Cannon, spring, vine, then the sketchbook art direction. Built on 2026-11-24 together with player contacts, the random draw and 10 maps; on 2026-11-25 push-kill scoring, the rules screen and the tutorial were added, rooms went up to 5 players (5-seat spawn pad, 2 objects per player from round 1 at 5 players, all ten maps tuned with the stress simulator), and failed actions got explanations (placement feedback). Waiting for Dorian's playtest.
6. **Deployment** to the Raspberry Pi.

The playtest comes at step 4, before the art, on purpose: use plain rectangles until then, so that rule changes are cheap.

## Co-op mode: "Sauve Ton Srab" (branch `nouveau-jeu`)

A second game mode, started on 2026-11-25 on the branch `nouveau-jeu` (from main 4aec1cb). Pico Park-like
co-op: the players are tied by a rope and must help each other through puzzle levels themed on Ruben's
semester at the IUT de Rodez. It never changes the race mode: the race controller and reach graphs are
locked by `packages/client/src/controllerGolden.test.ts` (hashes recorded on main before any change, re-recorded on main `03bb9fe` when it was merged).

Decided (2026-11-25, by Dorian):

- Online only, like the race mode: every player on their own computer, in a room (create, join by code or
  `?salon=` link). There is no "several players on one PC" mode; a dev-build tool (`?coopLocal=2`, two
  keyboard halves) only exists to test the rope alone.
- Any death restarts the whole level for everyone, objects included (Pico Park).
- Pure co-op: no object is designed to sabotage. The betrayals that happen anyway (walking away while a friend
  stands on your head, stepping off a plate...) are told by end-of-level titles. No score.
- One player plays Ruben, picked in the lobby, with a sweatband look; the others are his friends. The intro
  uses the real nicknames.
- The story intro (Ruben, BUT informatique at the IUT de Rodez, lost in class, always at the gym, uses Claude
  without knowing how) is made by a dedicated agent running Fable 5.2 at high effort, and by no other model.
  Every change to the animation goes back to that agent. Contract: `packages/client/src/coop/intro/introContract.ts`.
- Build everything in one go (levels included, tuned with test bots on the real physics); Dorian tests at the
  end. Each milestone is a separate, playable commit.

Defaults (proposed in the approved plan, not yet played by Dorian):

- Mode name "Sauve Ton Srab". Ruben weighs 2 on plates, seesaws and balances, pushes as two, has mass 2 on the
  rope, and cannot be carried (a friend he lands on gets squashed and he slides off). No setting turns this off.
- Rope: a chain in seat order with Ruben always last, 4.5 cells between neighbours for the whole campaign. Since
  rope v2 (below) that is a rest length along the rope's path: it wraps around the corners of all the fixed
  scenery (terrain, placed blocks `=`, springs; never the co-op things) and stretches 20 % before it stops dead. A hauled body rises at most 2.5 cells/s (Ruben 1.2); an idle
  anchor slowly slides towards the void unless it pushes away; a hanging body swings (pump, capped at 70°)
  and adds its weight to whoever holds it.
- Towers: standing on heads; a carrier cannot jump; no jump from a base in the air; no vertical speed kept
  when leaving a support (except seesaw and spring). Reach: alone a step of 2 (the jump peaks at exactly 3.0),
  a 2-tower 3, a 3-tower 4. No wall jump or wall slide in this mode. Bodies shove each other by weight
  (decided 2026-11-30 by Dorian): a grounded body that has pressed into another standing level with it (feet
  at most 0.05 apart) for 0.25 s shoves it, and the
  bodies touching ahead of it, at 2.2 cells/s, when the row pushing behind it (own masses: friend 1, Ruben 2,
  riders add nothing) reaches the weight pushed (with what stands on it and who hangs from it) plus the
  strength of those pushing back: a friend shoves a friend, Ruben two friends, two friends Ruben, and of two
  rows pushing head-on the stronger wins (equal rows stall). A shove may take a friend off a ledge or into a
  hazard, Pico Park style: the death is the shover's (« Le Traître »); it never takes a rope link past its
  stop. Walls, crates, gates and bodies in the air stop it; crates are never pushed through a body and never
  push anyone. Nothing ever crushes a body.
- The objective is Ruben's USB key: picked up on touch, taken from its holder with Down; the holder opens the
  classroom door by touching it; Down enters or leaves; the level is won when everyone is in. Holding R for
  1.5 s restarts the level (half the team from 3 players).
- Network: the server runs the authoritative co-op world (120 steps/s) from the players' inputs. Step A:
  30 compact snapshots per second, interpolated on every client. Step B: each client predicts the whole world
  ahead and reconciles on the snapshots (wired in M4; since the auto rule, on by itself when the round trip
  is short, see "Réactivité setting" below). The
  own-body-plus-ghosts model of the race mode was measured not to work for a rope or towers (a dragged
  friend moves at 0.01-0.07 cells/s instead of 3.5).
- Levels: 9 levels plus a finale in 3 parts. Their design sheets are in `docs/coop-levels.md`.

Build order (one commit per step): M0 base (golden test, controller hooks, intro contract); M1 co-op physics
and the dev tool; M2 the online room end to end (step A); M3 objects, titles, levels 1-5, intro integration;
M4 prediction (step B); M5 levels 6-10c, polish, docs.

Rope and inputs after the M1 review (2026-11-26, 15 confirmed findings fixed):

- Each taut link is solved on its own: what one end cannot take (a wall, its haul budget) goes to the other,
  so a pull passes through a friend standing still in the middle of the chain. A standing anchor never moves
  for the link to a friend hanging below it: it only slides, at 0.15 cells/s per unit of mass hanging below
  it in the whole chain, unless it pushes away. A body climbs over a lip only while the rope actually lifts
  it. The rope lifts at most at the haul speed but never cuts a body's own jump.
- Chains of three or more (second review round): a link whose straight line cuts through the terrain
  bends over one terrain corner; a friend pressed against the wall under that lip is pulled up the wall
  towards it (its length is still counted centre to centre). (Replaced by rope v2: wraps with history,
  length along the path.) A body in the air pulled into a wall slides
  along it when the link is at least 30° steep. A body holding a friend below it does not move for that
  link when it is held itself (standing, or hanging from a friend higher up), so a haul passes down the
  whole chain; a body rises no faster than what hangs below it or stands on it. The rope undoes this
  step's moves of whoever is right behind a body it pulls back, or under it (a train, a carrier), never
  pushing anyone further. The mantle needs someone up the rope walking away (directly or through
  friends standing still). A pile lifted under a ceiling rises only as far as its top can follow.
- Holding R is part of the world's inputs: the world counts the holders (one player, half the team from 3),
  restarts after 1.5 s and says who held it; the count is in the snapshots.
- Inputs are stamped with strictly increasing ticks (the server applies one change per step) and the
  heartbeat is an empty `coopIn` (it never takes a change's step).
- Prediction (step B, `packages/client/src/coop/net/predictor.ts`): the client runs the world ahead with its
  own inputs stamped for the next step it has not simulated, the others' held keys and the changes the server
  already queued for them (`coopSnap.pending`), and replays from each snapshot. The 0.06 cell measured at M1
  was one lucky run: see "Prediction wired (M4)" below for the bench over several runs.

Room and clock after the M3 network review (protocol version 4; version 5 adds `coopSnap.ack`, see M4;
version 6 adds the rope's wrap points to the snapshots, see rope v2):

- Level epochs: every `coopLevel` carries an `epoch`, bumped whenever tick 0 is set again (a level start, a
  rebuild, a resume, the clock moved after a server stall, which is now broadcast like a resume). Clients echo
  it in every `coopIn`; the server drops inputs of another epoch, clamps stamps to at most half a second
  ahead of its clock, ignores inputs outside a level, and forgets every queued input and held key whenever
  tick 0 moves. While the world waits for a dropped player the client reads its keys but sends heartbeats
  only (`packages/client/src/coop/net/inputSender.ts`); a new `coopLevel` starts the screen over, and its
  InputSource starts from the keys physically held (`keepHeldKeys`, a module-level tracker in `input.ts`:
  the OS auto-repeats only the last key pressed), so the keys still held are sent again. Ctrl, Cmd or Alt
  with a key is a browser shortcut, never a game key (Ctrl+R reloads).
- Online drawing follows a playout clock measured on the snapshots' arrivals (`net/playout.ts`), so frames
  keep blending at 20-80 ms of latency.
- A silent player (no message for 250 ms) touches nothing for those steps, but their held keys are kept.
- A dropped player inside their 30 s window stays in a rebuilt team and in the level after the intro; the
  level starts paused for them. The host role never goes to nobody: when the host leaves and everyone else
  is reconnecting, it goes to a remaining player, and whoever comes back while the host is away takes it.
- A reconnection in the "select" phase gets the end-of-level card again; the intro's `coopLobby` goes out
  before `coopIntro`, so a player still on the card's screen gets the intro. A join without a version is
  refused.
- `BaseLink.setHandler` hands queued messages over one at a time and stops when the handler steps down.

Main merged (2026-11-28, main `03bb9fe`: anti-freeze in online games, comeback into a running game, Escape
asks twice, cannons spare the spawn pad, turned spikes and springs, protected start and finish zones, safer
dead players' blocks). A real merge commit; conflicts and choices:

- `net/link.ts`: the generic `BaseLink<S>` stays, with main's `closeMessage` / `isLost` and its one message
  at a time loop (both sides had the same loop). `joinRoom` now sends `key: playerKey()` with the name and
  the co-op version (each room reads what it needs) and writes the room code in the address (`?salon=`) once
  the room's first message arrived, for race and co-op rooms alike. `OnlineLink.connect` is gone (the menu
  only uses `joinRoom` + `OnlineLink.fromRoom`); `OnlineLink` keeps main's offline filter, monotonic clock
  and taken-over message.
- `movement/controller.ts`: main's sideways spring throw (in `moveX`) and ceiling spring (in `moveY`) live
  in the hooks the co-op controller overrides; `moveX` returns whether a wall stopped the body, as the
  co-op controller needs. `controllerGolden.test.ts` was re-recorded on a git-archive copy of `03bb9fe`
  with the test file dropped in (never on the merged tree): every trajectory kept its hash, La Jungle's
  reach graph changed (its spikes are solid now), and two scenarios with turned springs and spikes were
  added (5 sideways and 10 downward throws); the same file passes on that copy and on the merge.
- Race spikes in co-op levels (`levelFormat.ts`): main made spikes solid. Taken as is, La Salle de TP's
  rack stopped on its ditch of bare cables and the bots failed at every size, so co-op levels keep the rule
  they were built with: `^` is not solid (`isCoopSolidObject`, out of the bodies', crates' and rope's grid)
  and kills in the bottom 0.45 of its cell unless the body moves up (`raceObjectHazards`, same arithmetic
  as before: `face: 3` is the old "only when falling"). They are drawn with main's new art. Co-op rows
  only write race objects in their default direction (`docs/coop-levels.md`); co-op springs stay upward
  springs, so main's sideways and ceiling throws never fire in co-op. `coopRaceObjects.test.ts` pins this;
  the rope-wrap test now asks the co-op solidity (`isCoopSolidObject`) instead of the race's
  `OBJECT_DEFS.solid`, and also checks that race spikes stop neither bodies nor the rope.
- Protected zones are race-only: no co-op file reads them (co-op levels have no cannon or vine, the only
  objects `prepareObjects` stops at the zones).
- `GameRoom.ts`: main's comeback (takeover, `maxClients` x2, pending reconnections) with this branch's
  shared `roomCodes.ts`. `main.ts`: both the co-op dev route and main's `watchGameLoop`.
- `COOP_PROTOCOL_VERSION` stays 8 (no co-op rule or message changed); the race protocol is main's.
- Checks: `check-level --all` identical to `03bb9fe`'s and `check-coop-level --all` identical to `5bfc5e9`'s
  but for timings. Browser (2 race contexts, 3 co-op contexts): a race player reloading mid-race comes back
  at once (main's comeback; the menu has the code filled in). In co-op, the code is filled in too, but the
  co-op room does not use the key yet: the reloaded player joins as a new player ("joue au prochain
  niveau"), the world waits for the old connection's 30 s window, then restarts the level with him (32 s in
  the run). Giving co-op rooms main's takeover (the key takes the dropped seat back, the world resumes) is
  a possible next step; it would change the session's rules (and the version).

Known rope quirks, measured by the level bots, to check when playing (none is a bug in the rules as written):

- A friend hanging from the rope weighs on whoever holds it, so an "= 1" plate goes off for a moment when the
  holder's neighbour jumps or drops below it with the rope taut (the 0.15 s hold hides short blips only).
  Keep "= 1" plates where nobody needs to hang from the one standing on them.
- (Gone with rope v2: a link is measured along its path now.) A link bent over a corner was measured centre to
  centre, so an anchor standing back from a pit's edge could be lifted off a balance pan by the friend hanging
  over the corner (La Salle: Ruben's neighbour still waits one cell from the pit; the bots were not changed).
- (Rope v2) A rope keeps the way it went: a friend who dropped through a hole stays threaded through it (wraps
  have history). Placed blocks `=` no longer let the rope through (see "Rope wraps placed blocks"): a level that
  needs the rope through a floor must use a thing.
- (Rope v2) A body dropped onto the rope dips below its resting depth, about 0.6 for one, about 1 for two
  dropping together, and an anchor standing still is dragged towards the edge meanwhile: an anchor that lowers
  while the friend still bounces takes him deeper than asked (Le Labo Réseau's cables).
- A haul that ends level with the hauler never climbs over the lip (the pull is flat): the hauler must stand
  higher than the lip or walk on. (Rope v2: a wrapped lip pulls the friend up towards its corner and the
  mantle reaches 0.9 there; a pull down to a hauler far to the side, under about 27°, mantles too.)
- What La Salle's first design needed and the engine does not do (options for M5): slack for a body thrown by
  a seesaw (the rope pulls a rising catapulted friend back, capping its flight near 4.3 at 2 players), and an
  impact on balance pans (a landing presses no harder than walking on).
- The descending side of a seesaw or balance still goes through a body under it (the rising side no longer
  does since the M3 review). Bounding it breaks La Salle's pulley, which relies on it.

Status at the end of M3 (2026-11-26):

- Done: the level things, titles and Claude's bubbles, the renderer, HUD, cleared card and level select,
  the intro (Fable 5.2) synced online, and levels 1 to 5 ("La Rentrée", "Le Labo Réseau", "L'Amphi",
  "La Salle de TP", "La Salle"). Each level has its bots at 2-5 players and shortcuts that must fail, and
  went through a critic pass and a re-check (notes and review tables in `docs/coop-levels/coop0N.md`).
- The M2+M3 review (server, engine, client) found 19 issues, all confirmed by a skeptic and fixed with
  regression tests, each fix checked again by a second skeptic.
- Checked: 508 tests, typecheck, build, `check-coop-level --all`, and a 3-browser online run (lobby, intro
  skipped by all, levels 1-5 with identical views, no console error).
- Known design debts, written in the level notes: in La Salle the flyer does not haul Ruben, and from 3
  players Ruben is only the counterweight; a jump at the wrong time wastes the barbell (signed). La Salle de
  TP is still the longest level. Three "must not reach" heights rest on the pinned 3.0 jump apex.
- Next: M4 wires the predictor (written and benched, not yet used by the screen).

Prediction wired (M4, 2026-11-26):

- What step B does on a player's screen (`packages/client/src/coop/net/predictedPlay.ts`, used by
  OnlineDriver in `CoopScene.ts`; no Phaser in it, so the bench runs the same code): the drawn world is the
  predictor's copy, running ahead of the server by the lead (half the shortest recent round trip + 25 ms +
  1 tick, at most 300 ms; the server clamps stamps at 500 ms). The predicted clock follows the server's clock
  plus the lead, a little faster or slower, never backwards, jumping forward only when 200 ms behind. Each
  predicted step reads the keys once and stamps them for that step through CoopInputSender (strictly
  increasing stamps, the level's epoch, heartbeats, nothing but heartbeats while paused), so the own body
  moves on the next frame and the server applies the key at the same step when it arrives in time. Every
  snapshot reloads the copy and replays it with the own inputs not yet covered and the others' held keys and
  queued changes; own inputs the server still holds late (in `pending` with a past stamp) are replayed one
  per step from the next tick, as the server applies them.
- Own inputs covered by a snapshot (after the M4 review): each `coopSnap` carries `ack`, every seat's last
  stamp received on this clock (protocol version 5). An own input is part of the snapshot only if it is
  acked and no longer in `pending`; one not received yet (an upstream stall: snapshots still come, inputs do
  not) is replayed from when it can arrive (`at` = max(stamp, estimated arrival, next tick)), instead of
  being taken as applied (a jump pressed in a 300 ms upstream stall used to fall back mid-air, sink 0.08 cell
  into the floor and jump again). The own held keys at the base are the server's (`held[me]`), so whatever
  the server forgot (a hidden tab, a silent player) is forgotten by the copy too. A hidden tab
  (`visibilitychange`) sends `coopIdle` and replays it at its estimated arrival (`CoopPredictor
  .forgetOwnInputs`): it used to leave the own body drawn 1.6-4 cells from the server's until the next key.
- Smoothing: whatever a correction moves (bodies, crates, platforms, seesaws, balances, gates) keeps its
  drawn place and the difference fades (half-life 60 ms), but a body's or crate's offset shrinks no faster
  than 8 cells/s (`MAX_FADE_SPEED`): a friend's jump learnt a round trip late glides there instead of
  jumping a cell in two frames. A rider's offset joins its carrier's the same way (it used to take it at
  once, a pop of up to 2 cells when a body landed on another one with a different offset). Offsets never
  stretch a rope link past max(its length in the copy, the rope) (along its path since rope v2, riders' piles
  included), never draw a pile's base lower than what
  it stands on, nor a rider lower on its carrier, and never draw a box into a solid cell (the offset keeps
  only what fits). A correction over 3 cells, or another attempt, snaps. The rope is drawn between the drawn
  bodies.
- What only the server decides: the copy never steps into a death, a restart (R or after a death) or the
  win; it stops before that step and waits for the next snapshot, and while the server's world is in a death
  freeze or won, the copy is that world. Events (deaths, squashes, the key, the door, terminals, Claude's
  bubbles), titles and the cleared card come from the server's messages only; the HUD (key, door count,
  attempt, restart count), the key and the door drawn in the level, and the death freeze come from the
  server's latest world (`Driver.authority`). Plates, gates, crates, seesaws and platforms are drawn from the
  copy. A new `coopLevel` restarts the screen, so the predictor is rebuilt on a new level, a rebuilt team, a
  resume or a moved clock. Spectators and `?coopLocal=2` keep their paths.
- Default at M4: OFF (`PREDICT_BY_DEFAULT`, since replaced by the auto rule of the "Réactivité" setting,
  below). The plan turns it on only if the bench passes, and at 50 ms it does
  not: with the plan's bench model (three players changing keys every ~200 ms, jumping every ~0.8 s) each
  player's own-body corrections p95 at 50 ms is 0.058 / 0.217 / 0.219 cell, over twice the 0.1 threshold
  for two players of three (8 runs, only the 10 s while the keys change; pooled 0.154, 5.7 % of snapshots
  over 0.1 cell). The first M4 figure, 0.108, also counted the idle seconds before and after the keys, all
  zeros; the next one, 0.182, pooled the players over 4 runs (a verdict that flipped with the seed set).
  With more jitter it grows (the review measured 0.236 at 50 +30 ms, 0.438 at 50 +60). Every big
  correction comes from another player's keys, which no client can know for a round trip (with only its own
  keys moving, none is over 0.1 cell).
- Known limit (the main reason to keep it off): the copy runs the other players a full lead ahead on their
  last known keys, and their changes reach it about a round trip plus half a snapshot late (about 115 ms
  at 50 ms one way, 250 ms at 120 ms). A friend who stops, turns or jumps is drawn wrong for that long and
  then corrected, and this player's own body is corrected with them whenever they touch it (walking in a
  line, carried, hauled). Remote bodies are drawn about 1 cell from the server's at the same tick (p95, sim,
  stress keys, 50 ms; the browser review measured 1.5-1.8 cells where step A stays under 0.21). The 8 cells/s glide, the rider glide and the clamps make the
  corrections smoother (sim, coop04, stress keys, 50 ms: frames where the own body's drawn speed changes by
  over 0.3 cell per frame while the server's does not: 0.45 % -> 0.16 %; remote bodies 1.9 % -> 1.5 %; the
  largest own jump between two frames 1.35 -> 0.66 cell), not right. Tried and dropped: letting the others'
  arrows go a few ticks after the last known input (remote error p95 1.05 -> 1.08-1.53 cells, own 0.31 ->
  0.44-0.82) and a velocity-continuous spring for the offsets (fewer jolts, larger errors, boxes into walls).
  What would fix it is a design change for Dorian: draw the others on the server's timeline and predict
  only this player and what it touches, against the plan's "everything stays attached".
- Also as designed: before a fall death, the copy stops at the step before the death and waits for the
  server, so the bodies hang still for about a lead plus a round trip (about 350 ms at 50 ms) before the
  0.8 s freeze.
- Bench (`coopPredictBench.test.ts`: a real CoopSession on a fake clock, three predicting clients with
  their clocks estimated from pings, msgpack, frames at 60/s; `benchNet.ts` holds the fake network):
  own-body corrections p95 (pooled; worst player) at 20 / 50 / 100 ms one way (+5 / 10 / 20 jitter) with
  keys every ~200 ms: 0.001; 0.009 / 0.154; 0.219 / 0.418; 0.597 cell (2.6 / 5.7 / 8.1 % over 0.1 cell),
  over the 10 s while keys change; keys every ~400 ms at 50 ms: 0.000; 0.005 (3.4 %). No press lost
  anywhere. Scenarios: a 300 ms TCP stall (one correction up
  to 1.4 cells then back to 0), a press during a 300 ms upstream-only stall (one jump arc, never below the
  floor), a hidden tab while a key is held (back to the server's within a snapshot or two), a pause and
  resume (nothing advances, heartbeats only, the latest snapshot drawn as it is, rebuilt on the new epoch),
  this screen's own link dead for 5 s (silent: the copy stops at most 2 s past the newest snapshot;
  reported lost: it holds at once), downlink-only stalls of 500 ms and 1.5 s (no frozen frame, own body
  at most 0.12 cell a frame) and of 2 s (eased stop and catch-up, 0.23), a level change, a death and restart
  (every screen stopped before the death and showed it only from the server), a haul by a remote player
  (p95 0.000; drawn links no longer than the world's), riding a remote player's head (while it rides, the
  rider is drawn on its carrier as in the copy; its corrections are the carrier's), stress keys on the
  sandbox and coop04 (no pile base drawn lower than its support, no rider lower on its carrier, no box more
  than a blended step into a wall, drawn links over the copy's by more than 0.1 cell in under 0.1 % of frames). Replaying 20 steps of
  a 5-player level: 0.3-1.2 ms (median, levels 1-5). The per-snapshot corrections are kept only when
  `CoopPredictor.record` is on (the bench); the screen keeps none.
- Browser (after the M4 review; 3 Chromium, one per player, 50 ms each way through `page.routeWebSocket`,
  which adds more on this machine: round trip measured 190 ms; software GL, Alice at about 22 frames/s
  with the two others capped at 5): keydown to 2 px of visible motion of the own body, median of 10
  presses: predicted 1 frame (1 ms after the key event; 1-2 frames), step A 9 frames (335 ms). With the
  CPU throttled 4x: predicted 1 frame at 12 frames/s (advance 2.5 ms median, 7.2 ms p95, 19.8 ms worst),
  step A 7 frames (464 ms) at 14 frames/s (advance 0.5 / 2.2 / 17.5 ms). Unthrottled on a quiet machine
  the predicted advance is 0.4 ms median, 5 ms worst: the 25-93 ms spikes the review saw came with another
  agent's browsers loading the machine. The three screens agree once settled (drawn and server bodies
  identical), no console error. A hidden tab while holding Right: the own body is drawn on the server's
  from the first check (0.5 s), where it stayed 3-4 cells off before.
- After the second M4 review (8 confirmed findings, all low):
  - While the world waits for a dropped player, a predicting screen used to stay frozen on its own guess
    about a lead ahead (a jump the server never applies hanging 1.2-1.6 cells up, walkers a cell ahead) and
    snap back on the resume. `PredictedPlay.setPaused(true)` now reloads the copy at the latest snapshot
    with no offset (`CoopPredictor.showBase`), as step A draws it.
  - A screen whose own link went silent (lost, no coopPause can reach it) kept playing the whole team on
    for the reconnection window (15 cells after 4 s). A first cap (the lead, a one-way trip and 250 ms
    past the newest snapshot) broke ordinary stalls: with a downlink-only stall (server running, inputs
    still going up) the own body froze for 15 / 73 frames at 500 ms / 1.5 s, then jumped up to 60 steps
    in one frame (1.3 / 7.8 cells); both-ways stalls of 250-400 ms went from about 0.13 to 0.35-1.2 cell
    in a frame. Now (`predictedPlay.ts`): the copy runs at full speed for 1.75 s past where it normally
    is (`STALE_FULL_TICKS`), then slows to a stop by 2 s (`STALE_EASE_TICKS`, exponential); a link the
    transport reports lost (Colyseus `onDrop`, `CoopScene` -> `OnlineDriver.setLinkLost`) holds it at
    once; once held back it catches up at 1.5 times the clock's speed instead of in one frame.
    Measured (sim, 50 ms one way, all holding Right on a flat floor): downlink stalls of 300 ms to 1.5 s: own largest move 0.124 cell a
    frame, no frozen frame (as before the cap); 2 s: 0.233; 2.5 s: 0.369 (60 steps at once: 0.85 / 0.95);
    both-ways 250 / 300 / 400 ms: 0.123 / 0.236 / 0.136 (as before the cap). Both-ways stalls of 800 ms
    and more still snap 3.7-5 cells when they end, as before the cap: the server stops a player silent
    for 250 ms, so its body is corrected back by what it walked on this screen. The price: a link
    that dies silently (no `onDrop`) is drawn up to 2 s of play ahead before it stops (lost-link
    probe, one friend walking: 8.9 cells at most, against 2.2 with the 250 ms cap and 15.8 growing
    without a cap); reported lost at once, 2.5 cells at most (the friends held behind where the
    server stopped them).
  - Bench: the verdict is per player over 8 runs (above). Tests that passed with their fix removed now
    fail: the upstream-stall jump checks the copy leaves the floor once (the drawn height hid a fall back
    and a second jump), the hidden tab bounds the correction on return (0.2 cell; 1.2 without the coopIdle
    replay), riders are checked against their carrier in the stress test, and unit tests cover the
    platform-base clamp and the 8 cells/s glide. The bench file has a 60 s timeout (its rooms went over
    vitest's 5 s default on a shared machine).

"Réactivité" setting and the auto rule (after M4, 2026-11-26, decided with Dorian):

- Rule (`packages/client/src/coop/net/reactivity.ts`): `?predict=1` / `?predict=0` always forces. Otherwise
  the player's setting in the co-op lobby, "Réactivité : Auto / Stable / Instantanée" (stable = step A,
  instantanée = step B), kept in localStorage (`coop.reactivity`, every access guarded; default auto; a
  choice made while storage fails lasts until the page is reloaded). In auto, the screen predicts when its
  recent round trip is under 60 ms (`AUTO_ON_BELOW_MS`) and draws step A over 80 ms (`AUTO_OFF_ABOVE_MS`);
  in between it keeps its previous auto choice (module-level memory, so a ping wobbling around one threshold
  does not flip the display every level); no round trip measured yet: step A.
- The round trip read is `ServerClock.recentRtt`, the 75th percentile of the last 12 pings (one per second,
  a burst of 6 on joining; the clock itself still trusts the best one), so jitter counts. The co-op link
  pings from the moment the room is joined, so the lobby (and the intro) fill the window before the first
  level.
- When: once per level start, when `CoopScene` builds `OnlineDriver`. A `coopLevel` that reaches the game
  screen playing that same level, with its clock already running (`levelContinues`: a resume after a dropped
  player, the clock moved after a server stall), continues the level and keeps its choice, so the display
  never switches in the middle of a level. One that reaches the lobby or an end card is a level start, even
  when its screen is built after the level's clock started (Phaser starts a scene on its next frame, and a
  hidden tab draws none); the lobby and a new setting also forget the level's choice. Spectators and
  `?coopLocal=2` keep their paths; step A, when chosen, is the same code as before.
- Lobby: the block sits above "Revoir l'intro / Quitter": three small buttons, one hint line per choice
  ("Instantanée si ton ping est bas, stable sinon." / "Tout reste fluide, tes touches répondent avec un petit
  retard." / "Tu bouges tout de suite, les autres peuvent être recalés."), and in auto the current decision
  and the ping, refreshed every second ("Auto : instantanée (ping 39 ms)"); when the address forces it,
  "Forcé par l'adresse (?predict) : …". The race mode has no such setting.
- Calibration (the plan's bench, three players changing keys every ~200 ms, 8 seeded runs per row, worst
  player's own-body corrections p95, threshold 0.1 cell; recent round trip as the bench's clients measure
  it, median):

  | one way + jitter | worst p95 | round trip | | one way + jitter | worst p95 | round trip |
  |---|---|---|---|---|---|---|
  | 20 +10 | 0.025 | 55 | | 32 +10 | 0.132 (both halves fail) | 79 |
  | 22 +10 | 0.029 | 59 | | 33 +10 | 0.083 | 80 |
  | 23 +10 | 0.048 | 61 | | 34 +10 | 0.096 (halves split) | 83 |
  | 24 +10 | 0.011 | 62 | | 35 +10 | 0.122 (halves split) | 84 |
  | 25 +10 | 0.089 | 64 | | 40 +10 | 0.122 (halves split) | 94 |
  | 26 +10 | 0.045 | 67 | | 45 +10 | 0.131 (halves split) | 104 |
  | 28 +10 | 0.055 | 70 | | 50 +10 | 0.219 (both halves fail) | 114 |
  | 30 +10 | 0.069 | 75 | | | | |
  | 20 +5 | 0.021 | 48 | | 20 +20 | 0.051 | 69 |
  | 25 +5 | 0.056 | 57 | | 25 +20 | 0.134 (both halves fail) | 78 |
  | 30 +5 | 0.053 | 67 | | 30 +20 | 0.076 | 88 |

  The worst player's p95 crosses 0.1 between 30 and 35 ms one way with 10 ms of jitter (noisy there: 0.07 to
  0.13), that is at a measured round trip of about 75-80 ms; with 20 ms of jitter at about 25 ms one way
  (78 ms). The rows above are one draw each: 8 other sets of 8 runs at 23 ms +10 gave 0.011 to 0.083, two
  with split halves. With 16 runs per set (12 sets per latency at 23, 28 and 40 ms, 6 at 25, 30, 32, 33, 35
  and 50; +10 jitter), the worst player's p95 is 0.015-0.058 at 23 ms (halves always agreeing), 0.025-0.083
  at 25, 0.037-0.084 at 28, 0.036-0.072 at 30, and the verdict fails in 1 of 6 sets at 32 ms (78 ms round
  trip), 2 at 33 (80), 3 at 35 (85), 10 of 12 at 40 (94), 6 of 6 at 50 (114). The bench places the crossing
  no more finely than that band. Auto turns prediction on under 60 ms (23 ms one way +10), 18 ms of round
  trip under where the first sets fail, and off over 80 ms (where they start failing).
- Bench check (`coopPredictBench.test.ts`, replacing the `PREDICT_BY_DEFAULT` check), 16 runs: at the
  one-way latency whose round trip is `AUTO_ON_BELOW_MS` (computed from the constant: 23 ms +10), the
  clients' median recent round trip is within 5 ms of it and every player's p95 is under 0.1 cell (under
  0.075, both halves of 8 runs agreeing): 0.000 / 0.000 / 0.025, round trips 56-64 ms. At 50 ms +10 the
  verdict fails (0.086 / 0.142 / 0.178; the halves are not asked, 8 runs passed there in 1 of 6 sets) and
  every client's round trip (112-117 ms) is over `AUTO_OFF_ABOVE_MS`, so auto draws step A even after a
  predicted level. The verdict alone cannot pin the low threshold (at 30 ms +10, a 75 ms round trip, it
  still passes with 0.04-0.07), so the bench records where it starts failing (`BENCH_CROSSING_RTT_MS`,
  78 ms) and checks that `AUTO_ON_BELOW_MS` sits at least 15 ms under it and `AUTO_OFF_ABOVE_MS` within
  5 ms of it: a low threshold of 65, 70 or 75 ms fails that check by name.
- Browser (3 Chromium, one per player, through a Node WebSocket proxy delaying each way + 5 ms jitter; my own
  server and Vite): at 15 ms one way the lobby shows "Auto : instantanée (ping 36-40 ms)" and level 1
  predicts on all three screens; switched to 50 ms in the middle of the level, all three keep predicting
  (also through a resume after Bob's link dropped: a new epoch, the same level); the next level start at
  50 ms draws step A on all three ("Auto : stable"). With Alice on "Instantanée" and Chloe on "Stable": at
  50 ms Alice predicts, Bob (auto) and Chloe do not; at 15 ms Alice and Bob predict, Chloe does not; Chloe's
  choice survives a reload. No console error.
- Known limit, seen in that browser run: the pongs are read on the page's main thread, so long frames add to
  the round trips measured during play. This machine (three software-GL browsers on 4 cores) ran the level
  at 13-15 frames/s, and its in-game round trips read 120-300 ms at 50 ms one way (102-110 ms in the lobby)
  and 64-235 ms at 15 ms; a level started after such a window drew step A at 15 ms. At 60 frames/s a frame
  adds at most about 16 ms. A slow computer therefore falls back to step A, which also spares it the
  replays. A level started after the lobby (or a long end-of-level card) reads the light screen's pings.

Rope v2: elastic, wraps around the terrain (after Dorian's playtest, 2026-11-27)

Dorian, after playing: "the rope is very stiff: either taut or slack. It should be a bit more supple: at max
length it should stretch slightly and come back. And I want physics between the rope and the scenery, e.g. two
players each walking away on either side of a block with the rope over it: the rope holds each of them."
Decided with him:

- Elastic, marked: 4.5 stays the rest length; past it a link is a damped spring up to a hard stop at 5.4
  (`ROPE_MAX_LENGTH`, 20 %), where it is rigid again. Tuning in `coopTuning.ts`: `ropeStretch` 0.2,
  `ropeStiffness` 240 (1/s² per unit of mass), `ropeDamping` 0.5 (damping ratio), `ropeRelax` 15 (1/s),
  `ropeMaxWraps` 8.
- Wraps around the fixed terrain only (solid tiles, glass and team-size walls included; one-way platforms,
  gates, crates, balances, seesaws, moving platforms and bodies are not obstacles, as before). The pulley has
  a little viscous friction since the review (`ropePulleyDamping`, below): otherwise the same tension all
  along the path.
- The wraps are world state: saved, loaded, hashed, in the snapshots (snapshot version 4, protocol 6; 7 since
  the review fixes changed the rules; 8 since the fix round's `grip` floor and `standing` plates), replayed
  by the prediction, cleared on a level start, a restart and a rebuilt team.

How it works (`rope.ts`, `world.ts`):

- Each link keeps an ordered list of wrap points (convex terrain corners: one solid cell of the four around a
  grid point) with the way the path turns there (`CoopWorld.ropeWraps`). `sweepRope` runs twice a step (from
  the step's start to the bodies' own moves, then over the rope's pulls, the mantle and Ruben's slide): each
  end's move sweeps the triangle (its pivot, where it was, where it is); the first corner whose solid quarter
  lies on the swept side wraps, and a wrap point next to an end is let go when the rope turns the other way
  round it by more than about 1° (`UNWRAP_SIN`, so a rope lying across a corner does not flicker). The end
  moves in two phases (end a, then end b), and the triangle covers the whole move, so no speed takes the rope
  through a wall. A body put somewhere out of the blue (`placeBody`, entering the door) gets the shortest clear
  path over 0, 1 or 2 corners (`placeWraps`).
- Length = the sum of the path's parts. Every rule that looked at "the other end" now looks at the end's pivot
  (its wrap point, or the other body): pull directions, hanging and holding, rise caps, the anchor's slide
  direction, the swing cap, the mantle's direction and `haulsAway`. Straight links behave as before.
- Elastic part: a link longer than 4.5 pulls a body in the air with a damped spring on its speed (towards its
  pivot; force per unit of mass, so Ruben stretches it twice as much), and drags a body standing on something
  by position along the ground (`ropeRelax` x dt: 12.5 % of the stretch per step), split by mobility
  as before. A standing body is lifted only by the hard stop (with its haul budget): with a position lift a
  friend standing steeply below hovered just off the floor, unable to push. The rope's upward speed is capped
  at the haul speed (no trampoline). At 5.4 the old rigid solve applies (position passes, then the speed that
  stretches the link is removed from bodies in the air).
- A pull on a body never takes one of its riders past that rider's own hard stop (`riderShare`): a hauled
  friend carrying a friend whose rope is held below used to drag that link to 6.6.
- The mantle: over a wrapped lip it reaches 0.9 under the top (`MANTLE_WRAP_REACH`; the corner pull goes flat
  at 30° with the feet 0.68 under it), and it is refused only when the rope pulls down more steeply than about
  27° (`MANTLE_MAX_DROP`), not whenever the hauler is half a cell lower.
- `computeLoads` still gives a hanging body's weight to its highest taut neighbour: with a pulley the weight
  goes onto the anchor, not into the block (a friend hanging over a pulley from someone on a plate still
  weighs on that plate).

Measured (`coopRopeWrap.test.ts`, re-pins in the other rope tests; old -> new):

- Unchanged behaviours: drag of an idle friend 3.500 cells/s (link 4.500 -> 4.908), even tug 0.000 (link at the
  stop, 5.400), Ruben wins 2.333, anchor drift 0.150 and Ruben 2.00x (link 4.500 -> 4.644), haul caps 2.5 and
  1.2 (onto the 6-high ledge in 1.80 -> 1.56 s, Ruben 3.59 -> 3.21 s).
- Spring: a friend hanging still stretches a link by 0.144 (gravity / stiffness is 0.164; the step order makes
  it a little less), a friend + Ruben chain 0.458 / 0.265; a friend dropped 2 cells onto the rope peaks at 5.09,
  rebounds once to 4.60 and settles at 4.65 within 0.7 s; a tug sits at 5.400; let go, back to 4.53 in 0.24 s;
  Ruben falling at 22 cells/s stops at 5.40.
- Longest link: 4.85 -> 5.5 (stop + 0.1) in the chain tests and the random sandbox runs (20 seeds x 3 team
  sizes x 3000 steps; measured worst 5.45, 5.47 in the 5-player haul). "Taken up": 0.3 per step as before; under the stop in 6 / 14
  steps (2 / 3 bodies), at rest + 0.05 in 28 / 58 (was: at 4.5 in 8 / 15). Hanging over the sandbox trench:
  the head 15.29-15.44 (was under 15.5: the path over the rim's corner is longer than the chord), link 4.64.
- The pulley (the sandbox's): two friends walking off the pillar on either side hang 0.7 under the floors, held,
  level when they leave together (any split holds: equal masses), link 4.64; Ruben
  against a friend: the friend up at the corner, Ruben at the rope's end just above the pit's bottom, rising at
  most 1.2 cells/s. A friend standing 2 cells behind a 1-wide block holds a friend under its far lip (drift
  0.150 / Ruben 0.300), pushing away holds, walking on hauls him over (rope back off the block).
- Random play never takes the rope through the terrain (3 x 3000 steps, sampled every 0.02 cell), and a copy
  loaded mid-run, wraps and all, ends with the same hash.
- Budgets: a server step at 5 players (random keys, 3 x 3000 steps) median 18-38 µs, p95 33-128 µs (was 16-31 /
  32-121; under 0.2 ms); replaying 20 steps at 5 players 0.50-0.90 ms (under 2 ms); prediction bench: drawn
  links over the world's, along the path, p99.9 0.049, max 0.060.

Rope v2 review fixes (2026-11-27, 9 confirmed findings; `coopRopeV2Regression.test.ts` fails on the code
they were found in):

- A wrap point let go late (the ~1° `UNWRAP_SIN` margin) now sweeps the thin triangle it releases (next
  pivot, released corner, end): a corner lying along the same face wraps. Before, coop04's duct at 4-5
  players kept the rope through the corridor floor for up to 339 steps (0.5 deep) in 6 of 48 random runs.
- The elastic drag of a standing end never takes its other link past the hard stop (`otherLinkRoom`): an
  anchor between a walker and a chain hanging with its rise capped (coop02's cable shaft) was dragged
  into the stop and thrown back by it every step (0.3 cell at 60 Hz, links 5.6-6.1). Now no reversal,
  longest 5.47, the walker hauls the chain through the anchor as the rigid rope did.
- No endless bouncing (decision 1). Three cases bobbed or seesawed for ever, because asymmetric gravity
  (a body less than hangHeight under its pivot does not count as hanging) pumped up a motion that the
  damping, acting on the whole link's length rate, barely saw: a body held against a wall just under a
  wrapped corner (0.25 cell at 3 cells/s), the same under the sandbox pillar's corner held by a friend in
  the pit, and two friends on either side of the pulley (2.15 cells, a 3 s seesaw). Now:
  - the spring is a force against a wall: only its part along the wall moves the body, faded in below
    30° instead of switching (the switch made the lift jump 4x), and the press brakes the speed along
    the wall (`ropeWallFriction` 0.3 of the speed per cell/s of press, viscous);
  - the rope sliding round wrap points between two ends in the air is braked (`ropePulleyDamping` 4/s,
    on the difference of their speeds along the rope; a standing end's own move does not count, so
    hauling over a block is unchanged). Two friends on the pulley settle where they are (level when they
    left together, one up at a corner when not); Ruben against a friend settles too.
  All settle within 0.02 cell; the hard stop's velocity pass still slides a hauled body up a wall as before.
- The sandbox's pulley has 3-wide pits (pillar x 69-70, pits 66-68 and 71-73): from the 2-wide pits a
  friend walking off cleared the pit and landed on the far floor unless both left within 50 ms; now
  both are held over the corners with up to 0.2 s between them (and always when they walk off, then let go).
- Drawing: each drawn link is swept from the world's pose to the drawn bodies (`wrapsForPose`, through
  `render/ropeSegments.ts`), with the shortest clear path as a fallback when a drawn end cuts a corner.
  Step A (bodies blended between snapshots) and step B (smoothed bodies) drew a link straight through a
  corner for a frame or two around a wrap or unwrap (up to 0.38 deep); the level bots' step A frames
  now never go into the terrain.
- Left for Dorian (a design decision): a link can stay stretched (up to the stop, drawn orange-red) while
  both ends stand idle, when the lower one stands steeply under its pivot (it is never lifted below the
  stop) and the upper one is an anchor for it (it never gives ground). Letting the stretch come back
  through the upper one drags anchors towards edges and broke coop01 and coop04 at every team size, and
  lifting the lower one hovered it off the floor (see above). Moving either player ends it.
- Bots: coop05's shortcut "a tower from the seesaw to the mezzanine" lands the base on the cap within
  0.1 (it could sit on the edge of F0's head and block the climb); the shortcut still fails at its attempt.
- Second round (the rechecks found two fixes incomplete; three more tests in `coopRopeV2Regression.test.ts`):
  - coop02's anchor with the walker standing still, or after a haul: the drag switched on as its steep end
    segment crossed 72° (`MIN_DRAG_COS`) and threw it 0.21-0.30 cell in one step every 0.4-1 s (anchorSlide
    crept it back: a sawtooth). The drag now fades in from cos 0.3 to 0.5 (`FULL_DRAG_COS`) and never goes
    faster than walking on top of undoing the body's own move (a body let down onto the floor glides in).
    Largest anchor step over 15 s: 0.000-0.003 standing still (a7c458a 0.001-0.004), 0.056-0.072 after a haul
    (was 0.12-0.24).
  - A chain placed past the stop: no drag into a link past its stop, so nothing held the anchor, and the stop
    yanked it 0.3 cell a step off the edge; the chain fell. A standing anchor held the other way by another
    taut link now only gives back its own move of the step, plus `anchorGive` 2.5 cells/s (`anchorGiveBack`,
    `stepBeginX`): the friend is hauled back within the stop in 0.3-0.5 s, everyone stays put.
  - Ruben second in a chain, against the block's face just under its corner: 0.165 up and down for ever
    (2.4 Hz), 0.016 at 5 players. His hanging flag switched the air brake, which left him 1.3e-3 off the face
    or pressed on it, and the spring's wall rule switched with that contact (TOUCH 1e-3). The rule now fades
    out over 0.02 off the wall (`WALL_FADE`), and spring pulls into a wall are applied after the others (one
    link's pull into the wall left another's pull away from it unopposed: a kick off the wall at 5 players).
    All settle (0.000). A hysteresis on the hanging flag was tried and dropped: it started a 0.064 bob of
    its own (2 players, Ruben against the face).
  - Unchanged: drag 3.500, tug 0.000 / Ruben 2.333, drift 0.150 / 0.300, haul caps 2.5 / 1.2 (onto the
    ledge 1.49 s / 3.23 s). Random play coop01-05 (seeds 101-116, 3-5 players) stays at 5.499 or under; the
    wider coop02 sample (seeds 201-240) touches 5.500-5.509 for 1-2 steps in 4 of 120 runs (1afe822: 5.498):
    a walker hauling an all-air chain faster than its haul speed, where the stop's passes end either way.

Drawing (`render/ropeLayout.ts`, `ropeView.ts`): each link goes through its wrap points; the parts between
two corners are straight, the two end parts share the slack and sag. Near the rest length the orange cue fades
in as before; past it the ink thins (4 to 2.5 px) and the overlay goes from orange to red, all red at the stop.
The rope is stroked as an open path (closing it drew a chord under every slack rope).

Dev tool: `?coopLocal=2&level=sandbox` opens the sandbox (now 80 wide; the pulley at its far right: a 2-wide
pillar one cell above the floor between two 3-wide pits); `&spawn=61` starts the team right before the pulley
(any column with five cells of floor), `&noruben` makes both bodies friends (with Ruben the pulley is
lopsided: he sinks). With 2 players a 2-cell step stands against the sandbox's 4-cell wall.

Levels after rope v2 (repaired, "repair what breaks": only what failed or opened; all pass `check-coop-level
--all` at 2-5 players and every shortcut fails in its attempt; notes in `docs/coop-levels/coop0N.md`, "Rope v2"):

- (Superseded by "Rope wraps placed blocks" below.) Placed blocks `=` (the race's riveted white block, solid for bodies and crates) were not terrain, so the rope
  passes through them like through every thing. Three levels use them where their idea needs the rope through a
  floor or a block that bodies must not pass: Le Labo Réseau's raised floor at the lip (x 22-24: the one lowered
  is swung under the lip into the slot again; with a solid lip he hung straight below its corner and could only
  get in by a swing right within about 0.05 cell), L'Amphi's desk over Ruben's seat (the rope went over the
  block, 5.8 long) and the corridor floor over the basement (the free friend's rope stayed threaded through the
  trapdoor and could not reach plate f), La Salle de TP's duct floor (Ruben's rope stayed threaded through the
  hole he dropped in by, 4.6-5.3 where the chord was 3.1). If placed blocks should stop the rope too, those
  beats need redesigning (see the level notes for why each one does).
- La Rentrée: unchanged. La Salle: no map change (bots: the anchor and the ones behind close up sooner before
  the flyer drops onto the seesaw).
- Bot changes: Le Labo Réseau's anchors (beat 1 at 21.3 instead of 21.9; beat 2 at 3+ players stands at 8.0
  instead of 7.25 and lowers only once the pair has settled, as the elastic rope dips about a cell when the
  neighbour drops off the rim); setups of three shortcuts closing up behind (La Salle de TP "a human tower
  beside the exit shaft", La Salle "a tower on the spent barbell", with and without the shelf), because the
  rope now gives and pulled the back of the queue or a climber short.
- New route found by probing and accepted: in La Salle from 3 players, the flyer on the mezzanine can haul the
  others up the shaft over the mezzanine's lip (the rope wraps its corner and the wrapped mantle takes them
  over), Ruben included, without plate p and its step (probed with both removed). It still needs the shot,
  and it is the plan's literal « déclic ». At 2 players the flyer alone cannot haul Ruben there.
- Other probes, no new shortcut: Le Labo Réseau's slot (everyone dropping off the lip leaning in; Ruben
  dropped with his anchor 22.0-23.6 cells, leaning in), the 3+ key with one rope at the stop (feet about 15.3,
  the key from 16.23); La Salle de TP's key from the landing with the next one still on the lab floor
  (reached: the rope lifts him against the tower's side, nothing skipped); La Salle's flight (unchanged, apex
  8.74 straight up into the saw); La Rentrée's trench jump (the jumper's other neighbour may now stand 1.5
  behind Ruben, was 1.2).
- Browser (`?coopLocal=2&level=coop02`, Playwright, no console error): the `=` cells draw as white riveted
  blocks, and Ruben stepping off the lip with his neighbour about 3.5 back lands in the slot, the rope drawn
  from the neighbour over the floor's corner and through the blocks.

Rope wraps placed blocks (2026-11-27, owner's decision; supersedes the `=` passthrough above):

- The rope wraps every static solid cell: terrain plus the static solid race objects (`=` placed blocks,
  springs), i.e. `level.collision`, which holds nothing else (the co-op things are colliders). Gates, crates,
  A/B shelves, platforms and fragile floors still let it through. `CoopWorld.ropeSolid` reads that grid, and
  the drawing (`ropeSegments.ts`) and `placeWraps` go through it, so they stay consistent.
- The `=` cells of Le Labo Réseau, L'Amphi and La Salle de TP are back to plain `#` (as before rope v2's level
  repair). Their bots (and some shortcut tests) fail again: levels 2-4 are to be redesigned around the wraps.
  The bot tweaks of that repair (`coop02.solution.ts`, `coop04.solution.ts`) were left in place.
- Guard: `coopRopeWrap.test.ts` checks, for every co-op level and team size, that every cell that stops bodies
  also stops the rope, and that a `=` block is wrapped like terrain.

Levels 2-4 redesigned for the wrapped rope (2026-11-27; three level lanes, each through a critic round,
integrated on one branch; notes in `docs/coop-levels/coop02.md`, `coop03.md`, `coop04.md`, rope rules for
designers in `docs/coop-levels.md`, "Designing with the wrapped rope"). No engine change; no `=` in any of the
three. All five levels pass `check-coop-level --all` at 2-5 players, every shortcut fails in its attempt,
`npm test` passes in full (613), and `check-level --all` (race) prints the same as before but for timings.

- Le Labo Réseau (coop02): beat 1 now plays on the wrap. The lip's corner is the pivot: the anchor's
  distance to it sets the depth; the one lowered hangs in the slot's mouth, leans in under the lip (the rope
  wraps its lower corner) and is set down by his anchor walking to the edge, or waits against the floor's side
  until his anchor walks back. Then a train, the last one hauled up by the one in the slot. A low cable duct
  over the floor's end and the shaft closes a ride-on-Ruben's-head way in (77 of 780 probed runs without
  it). A fragile tile across shaft A, 4 below the slot's floor (the first fragile floor in the campaign),
  catches the last one if his catcher is slow (an idle anchor slides off a floor's end towards the friend
  below), and breaks under Ruben or two. `patience` variants and `coop02Patience.test.ts` prove the waits.
  Bot times 14.5 / 25.6 / 30.7 / 35.9 s.
- L'Amphi (coop03): redesigned around the wrap (the aisle's edge, the bench). New gate m at the bench's
  end, inverted on the bench's link: a step while the bench holds W-1, a 1-deep pit otherwise, so an idle
  sitter dragged to the trapdoor stands on m and weighs nothing on the bench, and w shuts before he can drop
  in (closed the critic's "dragged sitter" case: 37 of 576 before, 0 of 5292 after). The bench has 2 seats;
  the bots pass the key forward in arrival order. `takeKeyFrom` was added to `bots.ts` for this lane and is now
  unused by coop03 (kept as a shared helper; La Salle keeps its own copy). Later, the bench's ceiling one
  cell lower (2 over the bench): the tallest tower is a friend on a head, so "Ruben hanging" from far out on
  the aisle at 4-5 players is closed (129 of 21830 probed runs before, 0 of 20720 after); its shortcut now
  sweeps 9 starts x 3 hops, and "two friends into the cellar, one hanging" was added (0 at 3-5). Then the
  trapdoor w became a platform on the bench's link that slides under the bench in one step (a gate never
  shut on the free friend hopping up into it, and the one leaving the bench followed him in: 359 of 86400
  probed runs on the first version, 698 with the lower ceiling, 0 now); new shortcut "the free friend
  holds the trapdoor open from below". Bot times 16.2 / 17.9 / 19.2 / 21.9 s.
- La Salle de TP (coop04): beat 1 redesigned for the wrap: the climber's rope is measured round the shaft's
  lip, so from 3 players its other neighbour must wait at the duct's mouth (the leg-up, « Corde courte ?
  Attends dans la gaine »). At 4-5 players J's floor is now a second "≥ 4" sensor at M's height (no rail,
  no pit, level 54 x 16): a tower pushed into J stops against a body instead of burying it. The PC tower
  weighs 0 on plates. New `recoveries` list in `solutions.ts` (a mistake and the way back, played to the end,
  checked by `coopLevels.test.ts`); its entry "into J before the tower, and back out" finishes at 2-5. The
  client predictor keeps a rider's carrier under a ceiling (a 0.74 cell lift seen in the bench on the new
  2-high corridor). Bot times 20.9 / 22.6 / 23.8 / 26.6 s.
  Fix round: from 3 players a trap over the shaft opens only at a Claude terminal in a recess over the duct's
  mouth (it latches), because a neighbour jumping with the climber (from M's floor at 3-5, a friend's head at
  4-5) made the duct optional (31 of 70 / 87 of 175 / 90 of 175 swept tries got up and finished; now 0, with
  two "duct skipped" shortcuts and `coop04Duct.test.ts`). Ruben's solo climb measured at 2 players (60 of
  288, accepted); « Ruben pousse comme deux » moved under the corridor's floor, off the name labels. Bot times
  20.9 / 22.8 / 24.1 / 26.8 s.
  Second fix round: the latch let the climber open it from Ruben's head and come back (40 of 120 tries finished
  at 3-5), so nobody waited in the duct. The trap is now held open by a plate in the duct's floor (x 10-11) and
  locked by the first one up at a terminal beside the lip (« Bloque la trappe ») before the haul; the recess is
  gone. New shortcut "the duct left empty" and a 72-try sweep per size in `coop04Duct.test.ts` (0 get up; 415 of
  810 reached the attempt in a wider probe). Accepted: from 4 players another friend may hold the plate while
  the climber's neighbour jumps along (10 / 9 of 15); Ruben up first cannot lock the trap (he drops back down
  J). Bot times unchanged.

Accepted shortcuts (details in the level notes): coop02, another order in beat 1, an idle anchor's slide as
the lowering (if the one below leans in), the last one dropped onto the tile on purpose, two stepping off
together; coop03, trains over plate a, door wedges, walking into the cellar from tier 1, the key from the
bench round the aisle; coop04, the PC tower's free corner and the bare tower with a buffered jump (a friend,
or Ruben himself: 60 of 288 tries at 2-5), the tower pushed one cell short (now open at every size), other
ways into the duct.

Open after the integration's skeptic round (not fixed; each is in the level's notes, marked "Open"):

- coop02, beat 1 can kill an idle team (**fixed** 2026-11-28, see below): Ruben steps off without leaning and his anchor stands still; the
  anchor slides to the lip's corner and then off it (8 of 156 probed runs at 2 players, 18-27 s after the
  step; 4 of 156 at 3; none at 4-5). This breaks "the first beats never kill" for a team that does nothing
  for 18 s. Fix idea: a raised end on the lip (moves the pivot and every depth of the beat).
- coop04, the duct skipped at 4-5 players, and Ruben's solo climb at 2 players: closed and measured in the fix
  round (see La Salle de TP above).

Fix round after the levels 2-4 redesign (2026-11-27; three lanes from 0fa5e90, each through a skeptic, then
integrated on one branch):

- Wall bob (rope engine): **left out.** Its commits are `35e30ca` ("stop the wall bob at its energy sources":
  plain gravity on a rope-held body, tensions measured before they are applied, wall friction braked once,
  Ruben's slide off a head never stretching his links) and `6535dfd` ("the anchor stops at its pivot, a pan
  stops where the rope holds": `sinkRoom` for seesaw sides and balance pans). Its skeptic found regressions
  against 0fa5e90: 23 strict regressions in a widened 6000-seed probe (14 past the stop, 5 still bad at 45 s;
  all settle by 90 s), 33 in the reused gen probe (13 still bad at 45 s); and `sinkRoom` adds behaviour 0fa5e90
  does not have: an endless 0.0417 pan dither (sandbox pan seed 1711; seed 989's 0.0208 dither doubled), two
  setups that rest with a link at 5.426 / 5.425, past the 5.4 stop, for ever (seeds 1305, 1610: once a link is
  past 5.4, `sinkRoom` returns 0 and nothing shortens it), and coop05's pulley pan stopping at 3.865-2.820 of
  its 4 cells while Ruben's neighbour stands 3.4-4.6 cells away on the start floor (it frees up when he walks
  closer; a real change in a shipped beat). What holds in it: endless wall bob 1272 of 32249 runs before, 60
  after; check-level identical; pinned values unchanged; perf in budget. Probes and outputs:
  `fixround/recheck-wallbob/` in the session scratchpad. Next try: keep `35e30ca`'s four rules, drop or rework
  `sinkRoom` (it must shorten a link already past the stop), and settle the late transients before 45 s.
- L'Amphi (coop03): cherry-picked (`4833e66`, `a99ba9e`): the bench's ceiling 2 over the bench, and the
  trapdoor w a sliding platform (details above). **Open, fixed since** (see the final repair below; coop03.md, "Open"): at 3-5 players the leaver
  (Ruben or a second friend) jumps left off the bench while the others walk to its far end and F0 on f opens
  gate x; the rope goes taut, he hangs over w's left half, his weight re-arms the bench, w slides away and he
  falls in, and the level is then won (20.9 s Ruben at 3 players, 20.1 s / 23.7 s two friends at 3 / 4; not
  faster than the bots). Scripted counts of 2100 (this branch / 0fa5e90): Ruben 66 / 42 at 3 players, 0 / 18
  at 4, 47 / 29 at 5; F1 63 / 70 at 3; F2 92 / 65 at 4; F3 28 / 46 at 5. At 2 players random play is clean
  (0 of 8000, 0fa5e90: 42). Not a soft-lock and not a faster finish, but it breaks "one friend alone in the
  cellar". Soft-locks with the platform were probed only by random play.
- La Salle de TP (coop04): cherry-picked (`48b2c3b`, `b23452b`): the trap over the shaft held open by plate g
  in the duct, locked at « Bloque la trappe » (details above). Its skeptic did not refute it (fuzz of 4800
  runs: the trap never open without the plate, its hold or a body in its cell). Two doc fixes made here: the
  PC tower left in M's right cell is an easy solo step into the duct (27 of 27 at 3 players; listed under
  "Other ways into the duct"), and at 4-5 players a 3-stack on the PC tower in J does not always shut the
  hatch (the top friend's body in the hatch's cell keeps it blocked open; covered by "any human tower
  standing on a PC tower"). Signs checked on screen at 2-5 players: no overlap.
- Integration: no conflicts but HANDOFF's open list (coop03's "Ruben hanging" item dropped, closed by its
  lane). No level or bot change was needed. `npm test` 627 passed (47 files, the prediction bench included:
  20-step replay at 5 players 0.51-1.32 ms), typecheck and build pass, `check-coop-level --all` all good,
  `check-level --all` identical to 0fa5e90 but for timings.
- Bot times (2 / 3 / 4 / 5 players): coop01 25.4 / 26.0 / 27.2 / 28.4 s, coop02 14.5 / 25.6 / 30.7 / 35.9 s,
  coop03 16.2 / 17.9 / 19.2 / 21.9 s, coop04 20.9 / 22.8 / 24.1 / 26.8 s, coop05 15.7 / 17.5 / 20.2 / 23.5 s.
- Still open from before: coop02's idle-team kill in beat 1 (above); coop02 is redesigned next.
- coop02 fix (2026-11-28): the lip's cell is a non-slip floor, a new terrain kind `grip` (legend `g`; solid like
  `#`, the rope wraps it; an idle anchor whose centre is over it, or whose feet are on it past the floor's end,
  does not slide; superseded by the second fix below). Only coop02 uses it, so nothing else moves (pinned values, other levels, `check-level`).
  Idle team in beat 1: 8 / 4 / 0 / 0 deaths of 156 at 2 / 3 / 4 / 5 players before, 0 after (wider sweeps too;
  `coop02IdleAnchor.test.ts`). The catcher-in-the-slot deaths (Ruben last, two leaving together) stay, re-measured
  (haul within 2.0 / 2.5 s). Bot times 14.5 / 25.5 / 30.7 / 35.9 s. Details: coop02.md, "Deadly moments".
- coop02 second fix (2026-11-28, after its skeptic and the whole-tree skeptic): the first grip held the anchor
  as soon as his centre was over the lip's cell (24.0), so a friend leaning in hung 0.1 above the slot's floor for
  good (trains landed 0 / 120 at 3 players, 114 on `219ffed`) and a friend left swinging in the slot's mouth
  swung for 30-45 s (64 bot poses still moving at 28-30 s, 41 on `0fa5e90`). `grip` is now a non-slip floor's
  end: the slide runs as before and is only cut so that 0.1 of the anchor's feet stay on the cell (centre 25.30;
  `CoopWorld.slideRoom`). Landings, poses and bot runs are those of `219ffed` again (bot times 14.5 / 25.6 /
  30.7 / 35.9 s, `check-coop-level` identical), lip-slide deaths stay 0 at 2-5 (0 / 159 / 15 / 0 before in the
  placed sweep). Idle deaths left in beat 1 are the slot catcher's (1 / 3 / 3 / 0 of 400 random runs at 2-5,
  also dead on `219ffed`, which had 12 / 40 / 47 / 39).
- coop03 fix (2026-11-28, whole-tree skeptic): the leaver hanging over w from the bench's far end re-armed the
  bench (a hanging friend weighed on his holder's plate) and fell in; worse than `0fa5e90` for some leavers
  (Ruben 66 / 42 at 3 players, F2 92 / 65 at 4). New plate option `standing` (only what stands on it counts;
  `CoopWorld.standingLoadOn`), set on the bench p only: 0 of 2100 in every row at 3-5 players (Ruben, F1, F2,
  F3), random play near the bench at or below `73ac9d7` and `0fa5e90` everywhere. Bot runs unchanged (16.2 / 17.9
  / 19.2 / 21.9 s); new shortcut "Ruben hangs over the trapdoor from the bench's far end" (reaches the cellar at
  3 players without `standing`). No other level uses it.

Wave A (2026-11-28; two lanes from `5bfc5e9`, each through a skeptic, then integrated):

- Main merge: **in**, fast-forwarded as is (`15190ec`, the real merge of `5bfc5e9` and main `03bb9fe`, then
  `be10e56`, the race objects' rule pinned for co-op). Details under "Main merged" above. Its skeptic did not
  refute it: check-coop-level identical to `5bfc5e9`, check-level identical to `03bb9fe` (timings aside), the
  golden hashes pass on a clean `03bb9fe` copy, a whole-world hash of random play on every level at 2-5
  players is the same on both trees, race and co-op rejoins work in the browser. `COOP_PROTOCOL_VERSION`
  stays 8.
- Wall bob, third try: **left out.** Its commits are on the branch `worktree-wf_d6f29581-a5d-2` (`10c198c`
  = `35e30ca` cherry-picked, then `3865d71`, `bc38ce0`, `ae5c168`, `93fd637`, `0d46beb`, `eb8880c`, `6307a91`;
  protocol 9). It cut the endless wall bob a lot (moving runs 2348 -> 189 on the builder's probe set, 1096
  -> 143 on 16720 fresh runs; random play's longest link 5.4918, none past 5.5) with every check green and
  the pinned values unchanged, but its skeptic refuted it on the strict 45 s rule: 29 + 8 regressions the
  builder conceded, 18 more on fresh seeds, among them 5 endless prop flickers where `5bfc5e9` rests (2 in
  coop05 at 5 players: random-play seed 41 at 10 s of presses, a 2-step pan cycle 2.0592 <-> 2.0384 with
  body 0 switching between body 3's head and the pan; seed 24 at 15 s), a sandbox seesaw flicker from
  `0d46beb`, a link resting at 5.971 (sandbox pan seed 61404, from `eb8880c`; 5.335 on base), and coop05's
  pulley pan with a friend (not Ruben) on pan l stopping at 3.865-2.755 of its 4 cells for a neighbour 3.4-4.6
  cells away. Probes and outputs: `waveA/wb3/`, `waveA/wbR/`, `waveA/verify-wallbob/` and
  `waveA/recheck-wallbob/` (harness in `h/`, comparisons in `cmp-full.txt` and `cmp-fresh.txt`) in the session
  scratchpad. Next try: start from `6307a91`, fix the pan / head contact switch (a body alternating between a
  head and a pan in one step), make `eb8880c`'s "lifted" rule check that the stop really lifts the held body,
  and keep a friend on coop05's pan l sinking its full 4 cells.
- Checks on the integrated tree (`be10e56`): `npm test` 722 passed (55 files; golden test and prediction bench
  included: 20-step replay at 5 players 0.37-0.69 ms median), typecheck and build pass, `check-coop-level --all`
  all good, `check-level --all` all good. Server step at 5 players (the budget test's setup) median
  0.03-0.07 ms. Pinned probe unchanged: idle drag 3.500 (Ruben 2.333 / 4.667), Ruben tug 2.333, anchor drift
  0.150 / 0.300, haul caps 2.5 / 1.2, longest link 5.400. Random play (1,152,000 steps, 2-5 players): longest
  link 5.5108, 1 step past 5.5 (coop02, 2 players, seed 1, t = 31.39 s), the same as on `5bfc5e9`.
  Browser (server 2655, Vite 5655): a race round with a guest reloading mid-race (back in the race at once,
  2 players on the host, both reach the score screen); co-op level 1 with 3 contexts (by link and by a
  lower-case code; same names, seats and bodies everywhere; a reload is back with the level restarted after
  31 s). No console errors.
- Bot times (2 / 3 / 4 / 5 players) unchanged: coop01 25.4 / 26.0 / 27.2 / 28.4 s, coop02 14.5 / 25.6 / 30.7 /
  35.9 s, coop03 16.2 / 17.9 / 19.2 / 21.9 s, coop04 20.9 / 22.8 / 24.1 / 26.8 s, coop05 15.7 / 17.5 / 20.2 /
  23.5 s.
- Open: the wall bob (above); the 1 random-play step past 5.5 in coop02 (pre-existing). Closed on 2026-12-01
  (see « Co-op comeback and spike art »): the comeback key in co-op rooms, the race spikes' taller teeth.

M5 wave C (2026-11-28; three lanes from `bc2eacf`, each designed, criticised, fixed and put through
a skeptic, then integrated on `worktree-wf_dc380978-85a-15`):

- coop06 « Le RU »: **in** (`3b54bdc`, `afb535e`, `5121b01`, `6548039`, `9f23b79`, `5f6f0ff` from
  `worktree-wf_fd3dd6f5-ae8-1`, cherry-picked as is). Heat lamps over a fryer, the meal tray that
  waits while its team gets off, a hatch only Ruben opens, the plonge's dumbwaiter lift only Ruben
  rides alone (« Monte-plats : un seul à la fois »), the friends hauled up the shaft after him.
  62 x 23. Plays 6th. Sheet: `docs/coop-levels/coop06.md`; the lintel-lock fix and the second
  skeptic round are in the entry below and in `docs/coop-levels.md`, part 2.
- coop08 « Le Prompt »: **in** (`0ab9436`, `f2f78aa` from `worktree-wf_dc380978-85a-2`; one
  conflict, the `COOP_LEVELS` line in `levelList.ts`). Claude terminals that Ruben inverts (his
  prompts do the opposite, with the level's own replies), each grille's terminal twinned on its far
  side, a stowed platform only Ruben's inverted prompt brings down, and a stacked double terminal on a whole-team
  plate: Ruben types the low one, a friend on his head the high one (« 3, 2, 1, Entrée ! »), which
  opens the cage and the exit. 48 x 15. Plays 8th. No hazards: no death is possible. Sheet:
  `docs/coop-levels/coop08.md`.
- Campaign order (`levelList.ts`, `solutions.ts`): coop01-05, coop06, coop07, coop08.
- Engine (all only act when a level sets them; rope.ts, coopController.ts and coopTuning.ts
  untouched; only Math.abs/min/max/round/sqrt added in shared code):
  - movers `waits` and `alone`, the rope give of need movers (`PROPS.moverRopeGive`,
    `moverRopeSlack`, world.ts `moverRope`), `alone` ignoring a body more than 0.25 past the
    mover's side (coop06; see the entry below);
  - terminal `power` (answers only while that link is on; `CoopProps.terminalPowered`; an
    unpowered press emits `terminal` with `unpowered: true`) and `reply` (Claude's own answer to
    Ruben), checked by `coopLevelProblems` (coop08).
- Titles and text: `terminalQuip(prompt, inverted, waiting, seed, reply?, unpowered?)`; the
  unpowered bubbles « Je n'ai plus de courant. Il manque quelqu'un sur la plaque ? » / « Écran
  noir : il faut du poids sur la plaque. ». No new title.
- Render: a terminal right over another stands on the lower one's monitor (`terminalBelow`,
  `thingLayout.ts`), a powered terminal's screen is veiled grey with an orange power sign while
  unpowered, a wire runs from the plate to the lowest terminal it powers; CoopScene passes `reply`
  and `unpowered` to the bubble (coop08). A deadly pit's « TUE » panel moved from above the rim
  onto the pit's dark bottom, so a platform riding just over it (Le RU's tray over the fryer)
  never hides it; it moves in every co-op level with a `~` pit (coop06). Both merged in
  thingViews.ts without conflict.
- `COOP_PROTOCOL_VERSION` 9 -> 10 (two levels and three rules were added: an older tab is refused).
- Accepted shortcuts (sheets, "Accepted"): coop06 keeps the lift stuck mid-shaft at the rope's
  stop when the neighbour cannot follow (the friends free it: « Lâche, il t'attend ! »; 1 in 2400
  random runs); coop08's stack is not forced (a friend beside Ruben who hops and types u 2-16
  steps after take-off completes the pair; the plate's hold is 18 steps), beat 3 opens the exit
  only on Ruben's inverted v and the cage only on a friend's direct u, and the plate needs the
  whole team (W) instead of the planned W-2.
- Skeptic points left open (both not refuted, severity low):
  - coop06: 17 of 2400 random runs rest with a friend in the air at the well's lip above Ruben
    (freed by a friend stepping; not in the natural-pose probes); the lamp pit's lip rests (pre-
    existing); one rest under the grille (3 players, seed 341; the base had one too); the
    ridesweep jump-left variant 4-5 of 2730 per size; 2 rests at the mouth in 2400 (multi-friend
    jams freed by single key presses).
  - coop08: after a friend sends the platform back up mid-climb, an idle team with someone
    hanging in the chimney can be dragged off the ledge into the dip within 30-190 s (25 of 118
    send-up runs at 4-5 players, 13 of 1000 random runs; they come to rest, nobody dies, they can
    climb again); one random run in 1000 bobs forever at amplitude 0.06 (F1 hanging off the
    corridor's end: the wall-bob class, not fixed here); beat 1's inversion demo is optional
    (grille h starts open; only the sign « À toi, Ruben ! » asks for it); the « Plateforme
    rangée » sign is half covered by the stowed platform's strip and the "!" of « À toi, Ruben ! »
    touches grille h's dashed outline (cosmetic).
- coop09 « Les Partiels »: **left out.** Its commits stay on `worktree-wf_dc380978-85a-3`
  (`ec71b20` .. `9fd97fd`, 8 commits: La Salle catapult, Le Redoublant bonus title, the deadline's
  route preview and HUD countdown, the barbell released by two together terminals). Its last
  skeptic refuted it (medium): the single-use barbell still costs a full restart under ordinary
  hurried play. The losing band (anchor centre 37.6-38.4) is still there; only standing in it at
  the press was removed. An anchor who keeps → for 0.025-0.1 s after pressing (or steps → while
  waiting for the partner) drops it on his own head from most spots at 2 and 5 players, and at 2
  players Ruben has nowhere safer to press from. The loss is final (stepping back, jumping or
  pressing again never gives the key). The repair added two traps: a teammate pressing while
  the anchor stands at the corridor's end (4-5 of 5 placements at 3-5 players), and the flyer
  pressing from the cap (barbell onto an empty pad at 2-5). Next try: make the barbell
  re-armable (back on its rack after a miss) or let the release wait until the pad under it is
  clear, so a hurried press costs a retry, not a restart. Probes: `waveC/coop09/rk/` in the
  session scratchpad.
- Checks on the integrated tree: `npm test` 837 passed (59 files), typecheck and build pass,
  `check-coop-level --all` all good (coop01-05 and coop07 blocks identical to `bc2eacf` apart
  from ms timings; coop06 and coop08 match their lanes' totals), `check-level --all` identical
  to `bc2eacf` apart from timings (race mode unchanged). Browser (server 2655, Vite 5655):
  coop06 and coop08 by the dev route at 2 and 5 players; an online game with 3 contexts (lobby,
  join by link and by lower-case code, intro skipped), level 1 cleared by replaying the bot's
  recorded inputs through each player's own link (first try), then the host picked « Niveau 6 ·
  Le RU » and « Niveau 8 · Le Prompt » from the end-of-level list: the 3 screens showed the same
  level, names and seats, and both levels were also cleared online by the same replay (33 s and
  13 s, first try; the 3 screens' authority traces agree at every shared tick). No console
  errors. Harness: `waveC/integ/h/` in the session scratchpad.
- Bot times (2 / 3 / 4 / 5 players): coop01 25.4 / 26.0 / 27.2 / 28.4 s, coop02 14.5 / 25.6 /
  30.7 / 35.9 s, coop03 16.2 / 17.9 / 19.2 / 21.9 s, coop04 20.9 / 22.8 / 24.1 / 26.8 s, coop05
  15.7 / 17.5 / 20.2 / 23.5 s, coop06 22.6 / 33.0 / 38.1 / 47.4 s, coop07 12.9 / 16.2 / 19.0 /
  22.2 s, coop08 10.9 / 12.7 / 14.2 / 15.7 s.
- Open: coop09 (above); the wall bob (still open, not touched); coop08 is now the shortest level
  at every size and coop06 the longest at 3-5 players.

M5 wave C, coop06 « Le RU » lintel-lock fix (2026-11-28; branch `worktree-wf_fd3dd6f5-ae8-1`,
rebased onto `bc2eacf`: coop06 registered before coop07 in `levelList.ts` and `solutions.ts`,
campaign order Le RU 6th, La BU 7th):

- Cause: the dumbwaiter lift (a need mover) was kinematic and dragged Ruben up the shaft whatever
  his rope said; a neighbour jumping beside the lintel froze in mid-air at link 6.86 for good.
- Engine (props.ts `ropeStep`, world.ts `moverRope`, `PROPS.moverRopeGive` 0.05 and
  `moverRopeSlack` 0.005): a mover with a `need` takes a rider's link (one end carried by it,
  directly or not, the other not) at most 0.05 past the 5.4 stop, waits there while the friend at
  the other end follows (the stop drags or lifts him), and goes back while a rider's link is
  further past it. Only need movers (only coop06 has any): `check-coop-level --all` identical to
  `bc2eacf` for coop01-05 and coop07, no new state, protocol unchanged (9). rope.ts and
  coopController.ts untouched.
- Map: the lintel at x 29 is gone (the corridor is 2 high to the well; `alone` already keeps a
  friend on Ruben's head from riding). With the rule alone the neighbour still froze against the
  lintel at the stop (36 of 549 runs at 2 players). The sign « Monte-plats : Ruben seul » is now
  « Monte-plats : un seul à la fois » (it gave the answer away).
- Measures (the skeptic's probes moved to the fix, `waveC/coop06/fix/probes/` and `final/` in the
  session scratchpad): lintel jumps 0 stuck of 183 per size (was 12 / 9 / 12 / 15), widened to 549
  runs per size 0 not hauled, 0 resting past 5.5 (longest at rest 4.99); random play (300 seeds per
  size) 0 locks (was 4 / 15 / 11 / 9), longest link 5.43 / 5.55 / 5.49 / 5.49 (was 7.7-8.7), 0 seeds
  over 5.6 for 0.1 s (was 74 / 52 / 38 / 46). Bot times 22.6 / 33.0 / 38.1 / 47.4 s. Left: one random
  seed in 1200 rests with a friend in the air under the corridor's ceiling at the stop (5.45),
  pressed against another friend; a friend walking frees it (sheet, "The lintel lock").
- Wave C's skeptic refuted that (medium); fixed on the same branch (sheet, "Wave C's skeptic"):
  1. A friend frozen in the air at the shaft's mouth was the default pose when Ruben waits on the
     grille (63 of 65 of the skeptic's "tug" at 3 players; random play 12-23 of 400 per size): the
     rope pulled him against the 2-high corridor's ceiling, 0.45 under the corner it wraps, too
     close to hang from it, so the air brake beat the rope's sideways pull (rope engine, untouched).
     The corridor is now 3 high: he hangs under the corner and swings into the shaft. Measures:
     tug / back 0 in the air at every size; random play at the mouth 0-1 of 400 per size; the
     skeptic's ridesweep 4-5 of 2730 (was 31-39), all a jump just after Ruben is up, freed by Ruben
     walking on or the friend pressing right. Not 4 high: a tower of five leaning into the shaft
     would put its top up; at 3 high the tallest buildable is four, 0.34 short (test).
  2. The lift stuck mid-shaft at the rope's stop while the neighbour is held fast: kept (it must
     never drag him: the lintel lock), now 0-1 of 400 per size (was 1-4); the team frees it.
  3. Ruben pinned between the lift and the corridor's ceiling (a toe on the lift): `alone` now
     ignores a body more than a corner correction (0.25) past the mover's side (props.ts
     `loneWeightOn`); ridesweep mid-shaft 0 (was 4 per size). Only `alone` movers (only coop06's
     lift): other levels unchanged.
  Left: the rope engine's lip rests (a friend just under the lamp pit's lip, or under the corridor's
  edge in the well, until someone hauls): pit lip 22 of 2400 random runs (refuted version 30), well
  18 (refuted version 9). Freed by a friend walking away.

M5 wave B (2026-11-28; two level lanes from `0415868`, each designed, criticised, fixed and put
through a skeptic, then integrated):

- coop07 « La BU »: **in** (`b68f017`, `a6b77b3`, `253d518`, `390f8c4` cherry-picked as is, no
  conflict). One switch state for the whole level: a hit swaps the A and B shelves; a friend jumps
  on « 3, 2, 1, saute ! » and the hitter hits right after, so the next shelf appears under him;
  then the climbers hit for the ones still in the alcove, Ruben last; a key's shelf (B) and an exit
  footbridge (A) over a deadly pit. 32 x 13. Plays as « Niveau 6 » because coop06 is out (the HUD
  numbers by position in `COOP_LEVELS`). Sheet: `docs/coop-levels/coop07.md`; critic fixes summed
  up in `docs/coop-levels.md`, part 2.
- Engine (props.ts, types in levelFormat.ts; only acts when a level sets it; `coopProps.test.ts`):
  shelf `spareHeads` (a shelf cell also waits while a head is within `PROPS.shelfHeadroom` 0.5
  under it, so it never appears on a head) and plate `latch` (once active, active until the
  restart; saved in snapshots). rope.ts, coopController.ts and world.ts untouched.
  `COOP_PROTOCOL_VERSION` 8 -> 9 (a level was added and two rules: an older tab is refused).
- Accepted shortcuts (sheet, "Accepted"): the first hit through the alcove (only L2 -> L3 stays
  timed; the skeptic's `a_alcove_first` wins at 2-5 in 13.4 / 16.4 / 19.3 / 22.5 s), a 3-tower at
  the rim's end onto L2, Ruben hitting for everyone, the climb with the roles reversed at 2 players.
  9 shortcuts fail in their ATTEMPT phase at 2-5 players, 4 recoveries finish.
- Skeptic points left open (not refuted, severity low): the rope partner's spot in beat 2 is more
  forgiving than the sheet says (fine); an idle room member can slide out onto L3 in B (the sheet
  now says so; harmless); weakened plan elements, all listed under the sheet's deviations: beat 2
  has no stakes (dip, not pit), beat 4 has no timing and no decision, « au plus deux en l'air »
  holds trivially, at 4-5 players Ruben hitting is a convention. Random play (1200 runs): 0 deaths
  in beats 1-3, 3 deaths in beat 4's listed deadly moment, the slowest pose settles in about 20 s
  (no endless bob).
- coop06 « Le RU »: **left out.** Its commits stay on the branch `worktree-wf_fd3dd6f5-ae8-1`
  (`07478ae` movers `waits`, `e96da8c`, `2c4d221`, `6519e2e`). Its last skeptic refuted it (high):
  the "lintel lock". The lift is kinematic and keeps dragging Ruben up the shaft when the rope is
  at its stop; if his neighbour, waiting at the queue spot (x 28.5-28.6, beside the lintel at x 29),
  jumps while Ruben rides up, the neighbour freezes in mid-air (x 28.60, feet 13.45, link 6.86,
  27 % past the 5.4 stop) with Ruben on the grille, and only a restart clears it (49 of 49 input
  combinations, 40 s idle, the others pulling at 3-5 players). One jump 1.65-1.80 s after Ruben
  starts for the lift: 12 / 9 / 12 / 15 of 183 timings at 2 / 3 / 4 / 5 players; random play
  4 / 15 / 11 / 9 of 300 seeds end in it, and the longest link reaches 7.7-8.7 (the sheet claimed
  5.91). Its two earlier refuted points (the endless bob, the 2-player haul skipped) were fixed.
  Next try: the lift stops or turns back while its rider's link is past the stop, or the lintel
  corner by the queue spot goes. Probes: `waveB/coop06/rprobes/` and `waveB/coop06/r-*.log` in the
  session scratchpad.
- Checks on the integrated tree: `npm test` 749 passed (56 files), typecheck and build pass,
  `check-coop-level --all` all good (coop01-05 lines identical to `0415868` apart from ms timings),
  `check-level --all` identical to `0415868` apart from timings (race mode unchanged). Browser
  (server 2655, Vite 5655): coop07 by the dev route at 2 and 5 players; an online game with 3
  contexts (lobby, join by link and by lower-case code, intro skipped), level 1 cleared by replaying
  the bot's recorded inputs through each player's own link (26 s, first try), then the host picked
  « Niveau 6 · La BU » from the end-of-level list: the 3 screens show coop07 with the same names,
  seats and bodies. No console errors. Harness: `waveB/integ/h/` in the session scratchpad.
- Bot times (2 / 3 / 4 / 5 players): coop01 25.4 / 26.0 / 27.2 / 28.4 s, coop02 14.5 / 25.6 /
  30.7 / 35.9 s, coop03 16.2 / 17.9 / 19.2 / 21.9 s, coop04 20.9 / 22.8 / 24.1 / 26.8 s, coop05
  15.7 / 17.5 / 20.2 / 23.5 s, coop07 12.9 / 16.2 / 19.0 / 22.2 s.
- Open: coop06 (above); the wall bob (still open, not touched); coop07 is the shortest level of the
  campaign so far at 2 players.

M5 wave C, coop09 « Les Partiels » (2026-11-28; designed on `bc2eacf`, criticised, fixed, put through
a skeptic, fixed again; not integrated yet, its commits are on its worktree's branch):

- The level: five known sequences chased by a DEADLINE wall from the left (it waits 3 s while the
  camera shows the route, then 1.1 cells/s at every size, as fast as a 60 s replay allows): the relay
  (plates), the PC tower, the catapult (La Salle's barbell and seesaw, released from two `together`
  terminals), the A/B staircase on one « 3, 2, 1, saute ! », the fragile bridge with Ruben hauled
  out of its pit. Ruben spawns at the back (`rubenSpawnsLeft`). 88 x 21. Sheet:
  `docs/coop-levels/coop09.md`; tests: `coop09Partiels.test.ts`.
- Engine and client (earlier commits of this lane; only act in a level with a deadline or
  `rubenSpawnsLeft`): `levelFormat.ts` `rubenSpawnsLeft` and the `deadline` field, `world.ts`
  deadline stats (`CoopStats.deadline`, `lastIn`, `lastInMargin`; bookkeeping, not hashed), titles
  « Le Redoublant », `bots.ts` `paced()`, client `deadlineCue.ts`, the camera's zoom floor, the HUD
  countdown. rope.ts and coopController.ts untouched. At integration: bump `COOP_PROTOCOL_VERSION`
  (a level is added).
- The skeptic's refutation (medium) and what came of it: the hitter's jump into a switch over the
  corridor's end put the single barbell on his own head from half the cell the sign sent him to, on
  the move, with a tap of →, or pulled by the rope (a restart each time), and a jump before the
  flyer was set dropped it for nothing. The switch went: the barbell's gate opens when the anchor and
  the flyer press ↓ at their terminals within 1 s; only a body clear of the barbell's column reaches
  the anchor's terminal. Every standing spot gives the key or nothing, either partner may press up to
  0.9 s early or late (2-5 players, pinned). Also: beat 5 under 10 s at 5 players (door 3 cells
  nearer), two signs moved, the wall's per-size derivation written down (unchanged 1.1).
- Bot times (2 / 3 / 4 / 5 players): 23.8 / 26.3 / 29.1 / 31.4 s. 8 shortcuts and 3 recoveries.
- Open (sheet, "Open"): an anchor who runs on past his terminal after pressing walks under the
  falling barbell; the flyer pressing from the cap drops it for nothing; the terminals, moved signs
  and door are unchecked on screen (no port that wave).

M5 wave D, coop09 « Les Partiels » re-arm (2026-11-28; rebased on `8c98006`, after coop06 and coop08;
not integrated yet, its commits are on `worktree-wf_dc380978-85a-3`):

- The second skeptic's refutation (medium): the single-use barbell was lost for good by a hurried
  anchor (→ kept 0.025-0.1 s after his press), a teammate pressing for an anchor at the corridor's
  edge, or the flyer pressing from the cap; a restart each time. Fixed at the cause: the barbell is
  a guided bar (crate `rack: { link: "barre", after: 1.5 }`): 1.5 s after it left its rack it is
  back on it and the gate shut, so any miss is a retry. The rack moved one row up so the shut gate
  never walls the flyer in on the key's ledge. Sign « Raté ? La barre remonte. », Claude's line on
  the `rack` event. Every skeptic fumble (and random fumbling, the press window swept ±3 s, the
  flyer's steer) played through the miss, the retry and the level with the wall on: the key every
  time, 2-6 s lost (10 s for 5 s of random fumbling), the wall's least margin at x1.25 6.5 s for the
  scripted cases. Wall unchanged (1.1: the clean beat's time moved 0.1 s). Sheet: "Why the rack",
  "Probes"; probes: `waveD/coop09/fix/probes/` in the session scratchpad.
- Engine (coop only): `levelFormat.ts` crate `rack`, `props.ts` `CoopCrate.away` (saved for rack
  crates only, so every other level's snapshot is unchanged) and `rackCrates` after the gates, event
  `rack`; client `CoopScene` draws it. Tests: `coopProps.test.ts` "a guided bar",
  `coop09Partiels.test.ts` (the re-arm at 2-5 players, the lid after the key). Recoveries: "the
  barbell dropped from the cap" (now a retry, 26.7-34.3 s instead of a restart) and "the anchor runs
  on under the barbell". rope.ts and coopController.ts untouched; race mode unchanged.
- Bot times (2 / 3 / 4 / 5 players): 23.8 / 26.4 / 29.2 / 31.4 s. At integration: bump
  `COOP_PROTOCOL_VERSION` (a level and a crate field are added; still 10 here).
- Recheck after a container restart cut the wave off before its report (no code change): every
  skeptic probe and fumble rerun on the committed tree, same results; the 5 cases at 4 players that
  had taken the key and then jammed the bots' fixed-order staircase script win once the probe lets a
  friend hop over Ruben; after the key a re-drop on a friend on the lid kills nobody and re-arms;
  768 swings never latch the lid before the key; 1200 more random runs, no death. Browser on port
  5910: the terminals, a hurried miss and the re-arm, no console error. Sheet: "Probes", "Open".

M5 wave D (2026-11-29; integrated on `nouveau-jeu` by hand, the agents' weekly limit having stopped
the wave):

- coop09 « Les Partiels »: **in** (fast-forward to `508ba42`, then this entry). The third skeptic
  (wave D) confirmed every earlier fix (all the earlier probes byte-identical, catapult presses up to
  1.0 s apart, the countdown forgiving 0.25-0.45 s, 516 natural poses at rest, 320 random runs, race
  mode unchanged) and refuted on one point: **a 5-tower on the cap gets the key at 5 players**
  (feet 9.40 against the ledge's 10). It is **accepted**, written in the sheet's "Accepted" with its
  numbers: five players stacked in rope order with two coyote-time jumps under the wall, and slower
  than the catapult (the key at 20.7 s against about 15 s). That acceptance is a design call made
  without a new skeptic; if Dorian wants it closed, it is a small map change for the next wave.
- `COOP_PROTOCOL_VERSION` 10 -> 11 (a level and the crate `rack` field). `docs/coop-levels.md`
  lists Les Partiels in its level table.
- **Not integrated, waiting for the agents' limit to reset (2026-12-03):**
  - coop10a « Soutenance 1/3 · La montée », branch `worktree-wf_d51aafcc-c6f-2` (`9ca3d1b`,
    `1915431`, `7bde332`, on `8c98006`): a stairwell with a freight lift under a hatch only Ruben
    breaks. Its critic found one minor problem (bodies fall through the freight lift into the pocket
    under it in about 6.5 % of random runs at the lift, always recovered in tests) and four nits (the
    heavy hatch shows its "about to give" frame under a friend who can never break it; no catch pit
    with a kill line although the brief lists one; `heaviestOn` sits between `loneWeightOn` and its
    JSDoc in props.ts; shared docs and protocol left for integration). Its fixer and skeptic never ran.
  - coop10b « Soutenance 2/3 · Les questions du jury », branch `worktree-wf_d51aafcc-c6f-3`
    (`dbf7493`, `ba49db4`, WIP `dad2417`, on `8c98006`): pans that wait for a hopping rider, a
    3-wide fast pan, shortcuts and recoveries begun. No critic or skeptic yet.
  - Both branches are local only (plus git bundles in the session scratchpad); the container is
    ephemeral.

M5 wave D2, the finale (2026-11-29; three lanes rebased on `bcb7088`, each designed, criticised, fixed
and put through a last skeptic, then integrated on `worktree-wf_0e3b9941-bf8-17`):

- coop10a « Soutenance 1/3 · La montée »: **in** (`b105589`, `ab18051`, `0e5b07c`, `542733c`, `d2a8359`,
  `ce829b7`, `410c294` from `worktree-wf_d51aafcc-c6f-2`, cherry-picked as is). The stairwell up to the
  jury's room: a muret and the stairwell's gap with a trust fall (towers and trains of hauls), a
  footbridge under repair that holds one friend at a time and gives under Ruben (he is hauled out of
  the dip), then the turnaround: the freight lift's hatch is a fragile floor that only Ruben breaks.
  He drops onto the lift first, the friends drop onto his head, the lift (need W) carries the whole
  team up, and they haul each other into the jury's room, Ruben last. It ends with « le trou de
  mémoire », a catch pit (kill line 23 under the rim) where a friend falls in to fetch the key.
  - Engine (coop only): `fragile.heavy` (props.ts `heaviestOn`: only the heaviest body's own weight
    counts); a mover with a `need` going up never leaves a body inside it (world.ts `landingRoom`);
    a lift with `need` + `waits` going up rises only as far as its riders can follow, carries its
    whole pile up highest first (`carryRisingPiles`, `ownMove`), slides a rider over its edge back over
    it with guide rails (`guideRiders`, `PROPS.liftGuideSpeed` 1.5 cells/s), and waits for a lighter
    load only at the top (props.ts `moveKinematic`; coop06's horizontal tray unchanged). Client: the
    heavy hatch has its own frames (a kettlebell marked "2", never the stress frame; thingLayout.ts,
    thingViews.ts). rope.ts and coopController.ts untouched; every other level's bot run identical.
  - Accepted (sheet "Accepted"): a 3-tower in the stairwell's gap instead of at the rim (3-5
    players; the same idea, slower); any drop order onto the lift; the lift starting a little early
    while the last friend is in the air over it; Ruben must be wholly on the hatch to break it.
  - Open, from the last skeptic (not refuted): three side by side on the lift's floor stop it under
    the corridor's ceiling (6 of 1440 random runs at the lift; a friend steps off and drops in again,
    6 of 6; with Ruben the one over the edge, a friend climbs onto the other column, then Ruben drops
    in, 8-16 of 18-24 tries each, a failure lands back in the same stall); an eager top friend who
    steps into the room before the lift reaches the top sinks it with the others (up to 15 of 16 at
    4-5 players; they come back up with the next haul, 7-9 s later, 0 deaths, 0 endless motion);
    wall bobs, the known rope defect: 4 of 1280 random runs over beats 1-5 still move at 45 s, all at
    5 players, each ended by a single move; beat 6 seed 31 at 5 players (two friends hanging in the
    hatch's hole after random keys walked the team back down, 1 of 40); "friends left behind in the
    pit" if the team hauls Ruben back out after he broke the hatch (not seen in random play). Bot
    times 31.8 / 36.6 / 39.6 / 44.7 s, 10 shortcuts, 4 recoveries.
- coop10c « Soutenance 3/3 · La démo »: **in** (`8b2635f`, `5ee29ad`, `fbfcdc8`, `84f53a1`, `d2be1bc`
  from `worktree-wf_0e3b9941-bf8-3`; conflicts with coop10a in `levelFormat.ts` (terminal and fragile
  types side by side: both kept), `levelList.ts` and `levels/solutions.ts` (coop10a then coop10c)).
  Ruben's revenge and the campaign's end: La BU's airlock (no wall behind it now), Les Partiels'
  staircase on one countdown, Le Prompt's power plate, a 7-deep, 8-wide floored pit, then the jury's
  terminal where Ruben prompts and, for once, it works (« Bravo Ruben, ça, c'est un bon prompt. »);
  the trap question's grille stays open (`keepOn`), the key is on the jury's desk. No deadly hazard
  at all. Winning it shows « Semestre validé ! », the campaign's recap.
  - Engine and client: terminal `rubenOnly` (only Ruben's prompt, not inverted; a friend's is refused
    with the jury's line) and `keepOn` (once on, a press that would turn it off is refused; event
    `refused: true`); shared `campaign.ts`, a per-room log of each cleared level and each player's raw
    per-player totals, summed by name, carried by every `coopCleared` (also the card resent on a
    reconnect), so the recap is the same on every screen across a reload or a late join; the finale's
    recap card (`campaignRecap.ts`, `coopCleared.ts showFinale`, compact title list at 1280x720);
    `CoopTitle.count` gone again. rope.ts, world.ts and coopController.ts untouched; the shared diff
    adds no Math call.
  - Accepted (sheet "Accepted"): a hit then towers or a haul at the staircase (Les Partiels' accepted
    route); anyone may hit the airlock's switch; a friend at the jury's terminal before the plate is
    full is refused, then the right way.
  - Open, from the last skeptic (not refuted, low): the pit's left-wall bob in the crossed order (a
    slack friend between Ruben's anchor and the pit), about 1 run in 1600, no worse than coop08 on
    the same probe, and the same at every depth (the engine, "Wall bob"); paced x3 43.3 / 44.3 /
    45.8 / 47.3 s, under the rules' 45 s at 2-3 players; transient overstretches while playing (6.90,
    6.01; coop07 and coop08 reach 6.30 / 6.20 on the same probe), gone about 1 s after everyone stops;
    the recap lives as long as the room. Bot times 14.5 / 14.7 / 15.2 / 15.7 s, 6 shortcuts, 5
    recoveries.
- coop10b « Soutenance 2/3 · Les questions du jury »: **left out** (refuted by its last skeptic,
  medium; repaired and integrated since: see the next entry, "M5 wave D3, Soutenance 2/3 repaired"). Its commits stay on `worktree-wf_d51aafcc-c6f-3` (`bf1d459` .. `db2b434`, rebased on
  `bcb7088`). Its repair of the first skeptic's soft-lock (two bodies on the bridge; pan `stop` 0.5
  and `cap` 2) worked, but opened a new trap: **Ruben can end up sealed under the risen bridge.** The
  stop leaves a 1.2-high row under the resting pan r (Ruben is 0.9 tall), and the cap lets the pan
  rise at 20 cells/s with Ruben plus a friend on his head; when that friend lands on Ruben's head as
  F0 lands back on the project (the sign's « Grimpez sur sa tête ! » plus the sheet's own recovery
  at 3-5 players, at the same moment), Ruben is pushed airborne for one step, the rising pan passes up
  through him and the bridge closes over him. Scripted: 39 of 592 at 3 players; random play from the
  designer's drop poses 7 / 12 / 12 of 1020 / 1020 / 720 at 3 / 4 / 5 players; the only way out is the
  same tunnelling in reverse (25 of 300 random runs), so in practice a restart for a mistake players
  will make, which the rules forbid. Suggested fixes: make the gap under the stopped pan shorter than
  a body (fill or raise the pit's bottom row), or keep a stack from making the pan rise; the root
  cause is a fast pan not pushing an airborne body it meets. Everything else checked out (bot times
  11.2 / 14.1 / 15.9 / 17.9 s, race unchanged). Without it the campaign went from « Niveau 10 ·
  Soutenance 1/3 » to « Niveau 11 · Soutenance 3/3 » until wave D3 registered it between them.
- `COOP_PROTOCOL_VERSION` is 12: the coop10c lane's campaign log commit already bumped it 11 -> 12
  (a `coopCleared` field), and the same bump covers the level list change. `docs/coop-levels.md`: both
  levels in the level table, `fragile.heavy` and the waiting lift going up in the things table, and
  "What the designers of the finale returned (M5 wave D2)". Sheets: coop10a "Accepted" gains the eager
  step-off and the skeptic's numbers for the three-abreast recovery; coop10c "Open" the numbering.
- Checks: `npm test` 932 / 932 in 63 files; typecheck; build; `check-coop-level --all` all good (every
  level at 2-5 players; the shortcuts and recoveries run in `npm test`); `check-level --all` identical to `bcb7088` but for ms timings
  (race mode unchanged). Bot times (2 / 3 / 4 / 5 players), every other level unchanged: coop01 25.4 /
  26.0 / 27.2 / 28.4 s, coop02 14.5 / 25.6 / 30.7 / 35.9 s, coop03 16.2 / 17.9 / 19.2 / 21.9 s, coop04
  20.9 / 22.8 / 24.1 / 26.8 s, coop05 15.7 / 17.5 / 20.2 / 23.5 s, coop06 22.6 / 33.0 / 38.1 / 47.4 s,
  coop07 12.9 / 16.2 / 19.0 / 22.2 s, coop08 10.9 / 12.7 / 14.2 / 15.7 s, coop09 23.8 / 26.4 / 29.2 /
  31.4 s, coop10a 31.8 / 36.6 / 39.6 / 44.7 s, coop10c 14.5 / 14.7 / 15.2 / 15.7 s.
- Browser (server 2655, Vite 5655): dev-route screenshots of coop10a and coop10c at 2 and 5 players;
  an online co-op game with 3 contexts (lobby, join by link and by a lower-case code, intro skipped),
  level 1 won by replaying the bot's per-tick inputs through each player's own connection, then the
  host picked « Les Partiels » (its first online run), « La montée » and « La démo » from the level
  list, each won by the same replay: the same level, names and bodies on the 3 screens (authority
  traces identical on every shared tick), and « Semestre validé ! » with the same recap on all 3
  screens after La démo. No console errors.

M5 wave D3, Soutenance 2/3 repaired (2026-11-29; the coop10b lane repaired on its branch
`worktree-wf_d51aafcc-c6f-3`, rebased on `de706bb`, put through two last skeptics, then integrated on
`worktree-wf_28a7327e-cfb-4`; wave E was not launched):

- coop10b « Soutenance 2/3 · Les questions du jury »: **in**, between La montée and La démo
  (`2584c70` .. `9a60a4a` cherry-picked as is: `b979091`, `7c75b2c`, `d9a00ec`, `32ac956`, `c2c2297`,
  `5be178e`, `50f38d2`, `95891b6`, `b9b4489`, `47dd577`, `dab2724`). The weights in the spotlight,
  one question of the jury per weight puzzle: Ruben pushes the project (a crate of 2) onto a balance
  pan and the other pan rises into a bridge; Ruben weighs the project's 2, so a friend stands on the
  project while he crosses (the bridge counts at most 2, `cap`); the jury's heavy question falls on a
  seesaw and throws Ruben onto the desk, where he takes the key and hauls everyone up. The question
  re-arms 1.5 s after it fell, nothing kills.
  - **The defect** (wave D2's last skeptic): Ruben could end up sealed under the risen bridge when a
    friend landed on his head in pan r's pit as F0 jumped back onto the project (39 of 592 scripted
    timings at 3 players; 7 / 12 / 12 of 1020 / 1020 / 720 random runs from the drop poses at 3 / 4 /
    5 players), the only way out being the same tunnelling in reverse: a restart in practice.
  - **The fix is in the engine, not the level** (the preferred route, the cause being the engine's):
    bodies move after the pans, one at a time in player order, and the rising pan
    rose as far as the room over Ruben's head allowed; a friend moving before Ruben could step into
    part of that room first (landing on his head, or walking off the crawl's floor over him at 4
    players), so Ruben was carried only up to the friend's feet and the pan went on rising through
    him. world.ts `carryRisingPiles` now also lifts whatever stands on a rising seesaw pad or balance
    pan before anyone moves, highest body first (coop10a's freight-lift rule, `ownMove` returning no
    move for those lifts). The map, `stop`, `cap` and the sign are unchanged. A first try (a falling
    friend counted at his next position) missed the walk-off case (2 of 80) and was dropped; the
    level-only routes (a shorter gap under the stopped pan, a stack that cannot raise it) were not
    needed. Three new tests fail without the fix (48 of 60 landings, 23 of 80 walk-offs, 13 of 111
    seal-sweep cases went through before; 0 now). rope.ts and coopController.ts untouched; the props.ts
    changes since `de706bb` are all opt-in (pan `speed`, `hover`, `stop`, `cap`, `beam`; seesaw `sink`;
    switch `perJump`; crate `rack.say`, a rack homed on shelves); the shared diff adds no Math call.
  - **Numbers** after the fix: sealed 0 of 592 / 259 / 296 at 3 / 4 / 5 players; under pan r after
    random play 0 of 1320 / 1020 / 1020 / 780 at 2-5 players; 0 bodies under it in 405 tunnel cases;
    0 deaths. Bot times 11.2 / 14.1 / 15.9 / 17.9 s, 4 shortcuts (all fail at 2-5 players), 8
    scripted recoveries (all finish).
  - Accepted (sheet "Accepted"): a friend crosses before Ruben, and at 2 players the forward haul; a
    friend flies instead of Ruben; a friend on Ruben's head in pan r's pit (the way out of the
    counterweight leaving early).
  - Open (sheet "Open"): the wall bob, the known rope defect (random play: a body left hanging under
    a lip with its anchor stopped; 56 of 2400 runs still moving at 4 players, none in a pose of the
    plan or a recovery, each ended by a move); the old sealed pose is now Ruben standing on pan r at
    13.8 with a friend on his head under the crawl's ceiling, left by a step (random play 300 of 300);
    at 5 players a probe pose with the bridge down and Ruben and a friend in the pit (the same on the
    previous tree) is left by the sign's « everyone out forward »; the 1-2 s crowded-pit poses need a
    deliberate way out (the sign under the pit).
  - **Last skeptics, both not refuted.** Sealing and tunnelling (severity none): every earlier seal,
    tunnel, stack and hang probe at 0; aggressive random play, straddle, stack and notch sweeps at 2-5
    players (tens of thousands of cases) found no body overlapping a pan, pad, crate, switch, shelf or
    solid cell past 0.03, 0 deaths; one transient 0.03 side overlap with switch k is older than the
    fix; every pose left with the bridge down and friends in the pit recovers by the sign (1088 / 806 /
    2 at 3 / 4 / 5 players). Regressions (severity none, two nits): race identical; coop10a and coop09
    random play identical run by run; coop05 92 of 6200 runs differ both ways with the same totals and
    0 deaths added (coop05's endless motion in 20-25 % of its 4-5 player random runs predates this
    change); earlier coop10b probes line-for-line the same; no new shortcut (pan r only rises with
    someone on the project, riding it stops at 13.8 under the crawl's ceiling); tests close to the 5 s
    timeout under load (the coop10b `cap` test takes about 4 s, like coop02IdleAnchor).
- `COOP_PROTOCOL_VERSION` 12 -> 13 (the level list and the level format change). The level list is
  coop01 .. coop09, coop10a, coop10b, coop10c: « Niveau 10 · Soutenance 1/3 », « Niveau 11 ·
  Soutenance 2/3 », « Niveau 12 · Soutenance 3/3 ». `docs/coop-levels.md`: coop10b in the level table,
  seesaw `sink` in the things table (the pan options came with the lane), "What the designer of
  Soutenance 2/3 returned (M5 wave D3)"; coop10c's "Open" loses the numbering point.
- Checks: `npm test` 974 / 974 in 64 files; typecheck; build; `check-coop-level --all` all good (every
  level at 2-5 players); `check-level --all` identical to `de706bb` but for ms timings (race mode
  unchanged). Bot times (2 / 3 / 4 / 5 players), every other level unchanged: coop01 25.4 / 26.0 /
  27.2 / 28.4 s, coop02 14.5 / 25.6 / 30.7 / 35.9 s, coop03 16.2 / 17.9 / 19.2 / 21.9 s, coop04 20.9 /
  22.8 / 24.1 / 26.8 s, coop05 15.7 / 17.5 / 20.2 / 23.5 s, coop06 22.6 / 33.0 / 38.1 / 47.4 s, coop07
  12.9 / 16.2 / 19.0 / 22.2 s, coop08 10.9 / 12.7 / 14.2 / 15.7 s, coop09 23.8 / 26.4 / 29.2 / 31.4 s,
  coop10a 31.8 / 36.6 / 39.6 / 44.7 s, coop10b 11.2 / 14.1 / 15.9 / 17.9 s, coop10c 14.5 / 14.7 /
  15.2 / 15.7 s.
- Browser (server 2656, Vite 5656): dev-route screenshots of coop10b at 2 and 5 players (HUD
  « Niveau 11 · Soutenance 2/3 · Les questions du jury »); an online co-op game with 3 contexts
  (lobby, join by link and by a lower-case code, intro skipped), level 1 won by replaying the bot's
  per-tick inputs, then the host picked « Les questions du jury » and « La démo » from the level list,
  each won by the same replay: the same level, names and bodies on the 3 screens (authority traces
  identical on every shared tick), and « Semestre validé ! » after La démo with the same recap on all
  3 screens, listing « Niveau 11 · Soutenance 2/3 · Les questions du jury ». No console errors.

Start at any level, resume where the group stopped (2026-11-30; asked by Dorian, « choisir à partir
de quel niveau la partie se lance » so a group that stopped at level 5 plays level 5 next time; the
behaviour below is a default, not yet played by Dorian):

- Lobby (`coopScreens.ts`, host, phase "lobby"): under « Lancer l'histoire » (the story from level 1 with
  the intro, still the way in for a new group) the host can start straight at a level, without the intro:
  « Choisir un autre niveau » / « Commencer à un autre niveau » opens the level list (`levelPicker`, the
  same as between levels) and « Commencer au niveau N » sends `coopPlay`. Same player-count rule as the
  story (2 connected, or alone in a dev build). With a level to resume, the orange button is « Reprendre
  au niveau 5 · La Salle » (that level preselected, the story button turns white); the other players see
  « Sur cet ordinateur, la dernière partie s'est arrêtée au niveau 5 · … ».
- Where the group stopped is kept on every player's computer (so whoever hosts next time has it):
  localStorage `coop.resume`, a level id (not an index: levels can be reordered), guarded like
  `coop.cleared` (`progress.ts`). Set to a level's id when it starts on this screen (online only, not the
  `?coopLocal` dev tool), to the next level's id when it is cleared, and removed after the last level
  (coop10c): the campaign is over, the next game starts with the story. An id no longer in the list
  resumes nothing (level 1 preselected, no « Reprendre » line).
- Server (`session.ts`), `coopPlay` in phase "lobby": the level starts at once (no intro, no cast message);
  Ruben is the lobby's pick, else the name rule, else the lot (as before); `waiting` flags and the old
  end card are cleared and a player away in their reconnection window is waited for (as before). Changed:
  the campaign's recap. A game started from the lobby at the level that continues the room's campaign
  (the one after its last clear, e.g. the host went back to the lobby and resumes) keeps it; any other
  level starts a new campaign counted from that level (a new room resuming at level 5 shows levels 5 to
  12 in « Semestre validé ! »; replaying from the lobby after the finale no longer counts levels twice).
  Between levels (the end card's list) the campaign always goes on, as before. No protocol change.
- Tests: `coopSession.test.ts` (« a game started from the lobby at any level »: 4 tests),
  `coopText.test.ts` (the stored id, the next level, by id after a reorder, storage missing or throwing,
  the lobby's buttons and labels), `coopLobbyResume.test.ts` (the lobby scene hands the stored level to
  the screen and `coopPlay` goes out), `coopLobbyScreen.test.ts` (the screen on a fake DOM: resume, pick,
  a new room forgets the last room's pick and open list, no level button during the intro's phase).
  Browser: a solo dev room with `coop.resume` = coop05 showed
  « Reprendre au niveau 5 · La Salle »; picking level 3 started « Niveau 3 · L'Amphi » without the intro
  and stored coop03.
- Open: the recap of a game resumed in a new room does not say it started at level 5 (it lists the
  levels it has); whether a group wants the story's intro skipped too when starting at level 1 from the
  list (it is: only « Lancer l'histoire » plays the intro).

Bodies shove each other by weight (2026-11-30; asked by Dorian: « un personnage ne peut pousser que
le poids qu'il fait… on ne peut pas pousser Ruben alors que Ruben peut pousser 2 personnes. 2 personnes
dont le poids est additionné peuvent pousser Ruben »):

- Decided by Dorian: (1) a shove may take a friend off a ledge or into a hazard, Pico Park style (no footing
  or hazard guard; the rope clamp stays: a shove never takes a link past ROPE_MAX_LENGTH); (2) head-on, the
  stronger wins: a load moves iff the pushing row's strength >= its weight + the strength of those pushing
  back (Ruben drives back a friend pushing against him, equal rows stall); (3) a lean of 0.25 s
  (`COOP.shoveLean`, `SHOVE_LEAN_STEPS` = 30) before anything moves.
- Defaults (not yet played by Dorian): the pushers' strength is their own mass (friend 1, Ruben 2, riders add
  nothing, `props.rowStrength`, the crate row generalised); the pushed weight is `weightOf` (with what stands
  on it and who hangs from it: a friend carrying a friend or an anchor holding a friend weighs 2); speed 2.2
  cells/s (the crate's); a « POUSSE-TOI ! » pof when a shove starts (event `shove`) and the lobby sentence
  « On pousse jusqu'à son poids : un pote pousse un pote, Ruben deux potes, et il faut être deux pour pousser
  Ruben. ». Bodies in the air, inside the door, carried up by a rising lift/pad/pan or standing on something
  that moved this step neither shove nor are shoved; walls, crates, gates and airborne bodies stop the train
  through normal collisions; crates never push bodies and a body standing still is a wall for a crate.
- Engine: `world.shoveBodies` runs after `carryRisingPiles` and before the node loop (right then left, by
  index; load moved front first with `moveStack`); `beginX` takes a shove like a carry; `moverRope`'s link
  loop became `ropeRoomFor`. Blame: `shovedBy` (referee-only, not saved, like `groundLost`: the server's
  events carry the blame) feeds a new `BlameWhy` "shove" for a body that leaves its floor or dies within
  0.1 s of being shoved; it counts in `caused` (« Le Traître »); deathQuip « X a poussé Y un peu trop loin.
  Techniquement, c'est du travail d'équipe. ». State: `leanSteps` per body (saved, hashed, snapshot
  VERSION 5, one byte); `COOP_PROTOCOL_VERSION` 13 -> 14 (this one bump also covers the start-at-level
  change above).
- Bots: `coop01.solution.ts` `trench`: at 4-5 players the friends outside the pile huddle 1.0 + 0.85 x rank
  behind the rim instead of walking into Ruben's back (one slid under the pile's top, then a head-on stall:
  the solution and the shortcut « grab the key alone » timed out at 5). `coop10a.solution.ts` shortcut « a
  lone friend jumps from the rim to the flight »: a phase where the others step back behind F0 first (the
  haul had shoved F0 past the rim's spot and he could not shove two friends back). New shortcut ATTEMPTs
  (failing at 2-5): coop02 « the friends shove Ruben off the lip (nobody sets his depth) », coop09 « Ruben
  shoves the line over the fragile bridge ». Not added, by geometry: coop03 (the bench is two seats wide, a
  second friend is on a head), coop10b (the floor between the pans is one cell; the friends behind Ruben are
  a cell lower in the notch), coop06 (the 1-wide well: « two friends in the well » already presses in).
- Bot times (check-coop-level, 2/3/4/5 players; before the shove in brackets where different): coop01 25.7
  (25.4) / 26.0 / 27.2 / 28.3 (28.4); coop02 14.5 / 25.6 / 30.7 / 35.8 (35.9); coop03 16.2 / 17.9 / 19.2 /
  21.9; coop04 20.9 / 22.8 / 24.1 / 26.5 (26.8); coop05 15.7 / 17.5 / 20.2 / 23.5; coop06 22.6 / 33.0 / 38.1
  / 47.4; coop07 12.9 / 16.2 / 19.0 / 22.2; coop08 10.9 / 12.7 / 14.2 / 15.7; coop09 23.8 / 26.4 / 29.2 /
  31.4; coop10a 31.8 / 36.6 / 39.5 (39.6) / 44.4 (44.7); coop10b 11.2 / 14.1 / 15.9 / 17.9; coop10c 14.5 /
  14.7 / 15.2 / 15.7. No shove death in any solution, shortcut or recovery run.
- Tests: `coopShove.test.ts` (25: the lean, the speed, the weight table, towers and a rider left behind by a
  lip, an anchor weighs 2, trains against a wall or a crate, the crate row, the air, a shove into a pit and
  into spikes blamed on the shover, a later walk-in is one's own, the rope clamp, index permutation, the
  event once per shove across a save/load, determinism with save/load, the predictor bit for bit, the
  snapshot at version 5). Docs: `docs/coop-levels.md` (« Bousculade »), coop01, coop02, coop09, coop10a,
  coop10b sheets.
- Open: not played in a browser yet; whether 0.25 s is enough to keep accidental shoves at pit edges rare.
- Review (2026-11-30, adversarial reviewers: rules, physics, netcode, levels; 9 findings, all fixed, each
  pinned by a test in `coopShove.test.ts` that failed before its fix):
  - A lean a wall, crate, gate or airborne body stopped still recorded `shovedBy`: the trapdoor's death was
    blamed on the leaner ("shove") instead of the plate. Now only bodies the shove really moved are recorded,
    and the `moved` marks and the event need the load to have moved.
  - A victim's own walk within 0.1 s of a shove (a rider walking off a shoved base's head, a shoved friend
    walking into spikes) was the shover's. `shovedBy` now keeps the shove's direction: bodies pressing that
    way are never recorded, and the blame is skipped (and forgotten on leaving the floor) when the victim
    presses that way itself.
  - The blame (and the event's `by`) is the heaviest of the pushing row, the front one on a tie (Ruben behind
    a friend is the shover: the friend alone could not shove two).
  - « POUSSE-TOI ! » was lost when a shove started after the lean was full (after a stalemate, a blocked
    train, or a second friend joining to shove Ruben). `leanSteps` now counts to 30 and becomes 31 only once
    that lean moved its load; the event fires on that step (saved state: no repeat after a reload).
  - A shove could drive a body through one it already overlapped (moveX lets overlaps separate): a shove is
    skipped when a carried body overlaps a solid collider ahead outside the carried set
    (`overlapsAhead`), and inside the load a body never goes further than an overlapped body ahead went.
  - The shove read weights left from before this step's door entries and catapult launches (the server and a
    client that loaded its snapshot disagreed for a step). `step()` now ends with `computeLoads()`, so the
    caches equal what `load()` rebuilds.
  - A rider straddling two heads stood on the lower index (support chosen by collider id): whether one friend
    could shove the base depended on the player order. `CoopController.senseContacts` now picks, among friends' heads,
    the one under most of the feet, then the leftmost, then the lowest id (for every purpose, not just
    shoves). A head still comes before any thing, and things keep their id order (a seesaw's cap and pads
    rely on it: a first try with overlap for things too broke the cap tests and coop09's barbell recovery).
  - coop06, the tray tower: the rider on Ruben's head stands 0.1 above the upper floor, so a friend leaning on
    the tower from the floor for 0.25 s shoved him into the fryer (3-5 players). Contact for a shove (`frontOf`
    and the row's pushers) now needs the feet level within `SHOVE_LEVEL` = 0.05: a body on the floor never
    shoves a friend standing on a head beside it. Ledges and hazards stay allowed (Dorian's decision) between
    bodies standing level.
  - Bot times unchanged (check-coop-level, all 12 levels at 2-5 players, same as the table above).

Status at the end of M4 (2026-11-26):

- Done: step B is wired into the online screen (opt-in, `?predict=1`; step A stays the default because the
  bench misses its 0.1 cell threshold at 50 ms). Two adversarial reviews: the build's skeptics (netcode and
  browser) found 10 issues (8 fixed or mitigated, 2 left as designed), then the multi-axis M4 review
  (predictor, integration and protocol, tests and bench) confirmed 8 more, all fixed; a fix whose first
  version froze the screen on downlink stalls was refused by two skeptics and redone.
- Checked: 537 tests, typecheck, build, `check-coop-level --all`, and a 3-browser online run through levels
  1-5 both with step A and with `?predict=1` (identical server bodies on all screens, drawn equal to server
  once settled, no console error).
- Open: whether to turn prediction on by default, or to draw the other players on the server's timeline
  (see "Open questions for Dorian"). Since then: on by itself when the round trip is short, with the lobby
  setting (see "Réactivité setting" above).
- Next: M5 (levels 6 to 10c, polish, docs, final review), when Dorian asks.

Co-op comeback and spike art (2026-12-01):

- A player who reloads the page (or comes back from another device) takes their seat back at once instead
  of waiting out the 30 s window: `CoopSession.addPlayer` takes the browser key the client already sent
  (`pts.playerKey`) and finds the returning player as the race does (`returningPlayer`: a disconnected player
  with that key, else the only disconnected player with that pseudo, else, outside the lobby, a player still
  seen connected with that key, a reload whose old connection is not detected dead yet; in the lobby a second
  tab of one browser stays a new player). `takeOver` renames the id everywhere the session keeps it (players,
  host, Ruben, the pause, seats, the intro cast, the last end card), drops the old connection's keys and
  reconnects the player: a level paused for them resumes (a new epoch, everyone gets the renamed seats); one
  that was not paused moves its clock too, for the same reason. `CoopRoom` mirrors `GameRoom`: `onTakeover`
  closes the old connection (TAKEN_OVER_CODE, the client already shows its message) and cancels its
  reconnection, `onDrop` ignores a connection that names nobody, `maxClients` is 10 (headroom for a
  comeback while the old seat is held). No protocol change. Unchanged: the host role a drop handed to
  someone else stays with them; a player removed after the 30 s window comes back as a new player (waiting
  for the next level), unlike the race, which keeps in-game players for good.
- Tests: `coopSession.test.ts`, « a player who reloads the page takes their seat back » (5: key during a
  pause, a reload before the drop is seen, pseudo from another device and never over a connected player,
  the lobby's second tab, the end card). Checked end to end on the real server with two `@colyseus/sdk`
  clients: the cut connection's seat is taken back 1 s later, the level resumes with the renamed seat.
- Race spikes `^` in co-op levels are drawn with teeth only as tall as their deadly strip
  (`ObjectViews(scene, { coopSpikesDepth: COOP_RACE_SPIKES_DEPTH })`, a thin plate under them): a body no
  longer sinks into the teeth before dying. The race scenes keep main's art. Checked on a screenshot of
  coop09 (`?coopLocal=2&level=coop09`).

Traps from level 5 on (2026-12-01, asked by Dorian: « des pièges pour rendre plus difficile la progression »):

- Only the existing hazards (`^`, `spikes` with a direction, `~`), no engine change. Each level's sheet has
  a « Traps (2026-12-01) » section (where, what it punishes, why it is fair) and a new shortcut per trap
  that must fail by death. Never in a first beat, a queue, a parking spot or an idle team's slide.
- coop05: a fakir mat on the mezzanine under a spiked pull-up bar (a medium hop only). coop06: spikes
  under a hood over the tray ride, under the plonge corridor's lintel. coop07: spikes on L2's back
  wall, a spike on the footbridge. coop08: the cage grille moves to x 38, a deadly pit behind it (walled
  off until the pair), ceiling spikes over the stack. coop09: a spike at the ledge's foot (covered by the
  pushed PC tower), a spike bed under the staircase (a missed countdown now kills, it used to be a
  recovery), ceiling spikes over the fragile bridge. coop10a: rebar over the footbridge's near cell (one
  trap only: every floor there is used). coop10b: spikes on the pillar's top, the jury's lamp before the
  door (a short hop only). coop10c: roof spikes over the bridge, a tunnel spike under a notch, a doorstep
  spike.
- Deadly moments now: coop05 3, coop06 3, coop07 4, coop08 2, coop09 3 + the wall, coop10a 2, coop10b 2,
  coop10c 3. Bot times (2/3/4/5): coop05 16.4 / 18.1 / 19.7 / 23.4; coop06 22.6 / 33.0 / 38.0 / 47.4;
  coop07 13.5 / 17.2 / 20.5 / 24.2; coop08 11.8 / 14.1 / 16.3 / 18.6; coop09 and coop10a unchanged;
  coop10b unchanged; coop10c 14.7 / 14.8 / 15.4 / 15.9. coop09's wall margins unchanged.
- Checked: `check-coop-level --all`, 1045 tests, typecheck. Not played in a browser.
- Likeliest unfair deaths, to watch in the playtest: coop09's countdown (4 friends within 0.6 s of
  Ruben at 5 players, a miss is a restart with the wall); coop10b's pillar (a Ruben still holding right
  when thrown); coop07's back wall; coop05's bar for a player whose taut rope keeps his jump full
  (an engine rule: a body hanging taut cannot cut its jump); coop08's old ending (walking off Ruben's
  head to the key) now kills. coop10a could take a saw over the trou de mémoire if
  `coop10aMontee.test.ts` let F0 go in with a short hop.

## Open questions for Dorian

- Teams (see "Teams (versus)"): playtest uneven team sizes (summed points favour the bigger team), the 6th player stacked on S with seat 0, and the team colours and stickers (all defaults of 2026-12-02).

- The ten new race maps (see "The 20 race maps"): playtest them, especially at 5 players. Worth watching: La Spirale's narrow width, Les Égouts' cramped vault at F, La Mine's climb, Le Damier's exact 3-high climbs between tiers, and whether the shorter runs (about 9 s on the empty map) feel too short.

- The five maps 21-25 (see "Five more race maps (21-25)"): playtest them, and say whether the directions and themes are what you had in mind. Worth watching: Le Flipper's deadly drain (harsher than most maps), Le Cirque's cannon over the tightrope, Le Paquebot's long hairpin (about 12 s) and La Fourmilière's surface being cut off early.

- Traps from level 5 on: playtest them (see « Traps from level 5 on »). Keep, soften or remove each one;
  the deadly-moment limit went from 3 to about 5 per level for them.

- Rope v2: try the pulley (`?coopLocal=2&level=sandbox&spawn=61&noruben`) and the give. Should a link
  stretched between two players standing still come back (see "Rope v2 review fixes": who gives)? Is 20 % the right amount,
  is the stretch cue (thinner, orange to red, all red at the stop) clear, does a hanging friend bounce too
  much or too little (`ropeDamping`)? Decided: the rope wraps placed blocks `=` too, and levels 2 to 4 get
  redesigned around the wraps (see "Rope wraps placed blocks"). La Salle can now be climbed by hauling from 3
  players (accepted). Done for levels 2-4 (see "Levels 2-4 redesigned for the wrapped rope"); the three skeptic
  findings left open there were closed in the fix round (Le Labo Réseau's non-slip lip, L'Amphi's "standing"
  bench, La Salle de TP's plate in the duct). Still open: the wall bob fix (left out, see the fix round).

- Co-op "Réactivité": playtest the setting. Auto predicts under a 60 ms round trip and draws step A over
  80 ms (bench: the worst player's corrections start crossing 0.1 cell at about 78 ms, and always do by
  114 ms). Check that "Auto" picks
  what feels best on your connections (the lobby shows its decision and ping), that "Instantanée" is worth
  it for you (own body on the next frame, the others corrected when they change keys, up to 1-2 cells at
  50 ms one way), and whether the thresholds should move. Drawing the others on the server's timeline would
  still be a change to the plan.

- Maximum width of scrolling levels (proposed: about 2 screens, 64 cells).
- Whether a catch-up bonus is needed for the last-placed player (only if playtests show the leader running away).
- How rare the eraser should be (Default: 15% chance per hand, see Eraser rules; tune after playtests).
- Push credit window: 1.2 s today (`TIMING.pushCredit`). Worth checking in the playtest that pushes into traps feel credited and walk-ins do not.
- A bump is credited both ways: a victim who runs into a trap owner standing still, then dies in that owner's trap, gives the owner a push-kill (+2). Fixing it needs the other players' velocity, which the clients do not send today.
- Tutorial floor: a very fast player finishes in about 18.5 s, under the 20 s asked. Raising it means keeping the explanation lines on screen longer, and then the do-nothing run would go past 30 s unless the auto-help delays get shorter.

## Where to start

Set up the repo (client and server packages, shared types), then do step 1 only. Before writing code, tell Dorian in a few lines how you plan to structure the project and wait for his answer.
