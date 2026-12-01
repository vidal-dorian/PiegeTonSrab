# Co-op levels ("Sauve Ton Srab"): design guide and level notes

This file is for whoever designs co-op levels. Part 1 is the toolbox: the format, the physics,
the things, the rules every level follows, the test bots and the checker. Part 2 holds the notes
of each level: its idea, its beats, its solution, its variants by team size, the shortcuts it
closes and the ones it accepts.

The design intent (in French) is in the plan, section "Les niveaux : le semestre de Ruben".

## Part 1. The toolbox

### Files

- A level: `packages/shared/src/coop/levels/<id>.ts`, exporting a `CoopLevelDef` (`levelFormat.ts`).
- Its bot solution: `packages/shared/src/coop/levels/<id>.solution.ts`, exporting `solution`
  (a `CoopSolution`, `bots.ts`), `shortcuts` (attempts that must fail) and, where a level has
  one, `recoveries` (a mistake and the way back, which must finish).
- The game's campaign order: `COOP_LEVELS` in `levelList.ts`. The test registry of solutions:
  `levels/solutions.ts`.
- Reference example: `levels/_course.ts` and `levels/_course.solution.ts` (a wall climbed with a
  tower and a haul, solved at 2 to 5 players). Files starting with `_` are not campaign levels.

### Checker

```
npx tsx packages/shared/scripts/check-coop-level.ts coop03 [--players 2,3] [--map] [--trace]
npx tsx packages/shared/scripts/check-coop-level.ts --all
```

For each team size it lists format problems, plays the bot solution on the real physics and
prints the time of each phase, or the failing phase with the world drawn at that moment
(friends `0`-`3`, Ruben `R`, crates `C`, open gates `:`). `--trace` draws the world every second.
`packages/client/src/coop/coopLevels.test.ts` runs the same checks in `npm test`.

### Format (levelFormat.ts)

- Rows of characters, same terrain as the race maps: `#` solid, `.` empty; race objects `^` floor
  spikes, `*` saw, `T` spring, `=` placed block.
- Race objects only come in their default direction here: `^` points up, `T` throws up. The race
  can turn its spikes and springs since main's 2026-11-26 rules, but a co-op row has no character
  for that; turned spikes are the `spikes` thing below, and no level has a turned spring. The race
  also made its spikes a solid block that kills through its pointed face; co-op levels keep the rule
  they were built with: `^` is not solid (bodies, crates and the rope pass into its cell; La Salle
  de TP drops its rack into a ditch of them) and kills a body in the bottom 0.45 of its cell unless
  it moves up (`raceObjectHazards`, `isCoopSolidObject` in levelFormat.ts). They are drawn with the
  race's new art (teeth filling the cell over a white plate). The race's protected start and finish
  zones do not exist in co-op.
- `=`, a placed block (drawn as a white riveted tile, never taken for terrain): solid for bodies
  and crates, and the rope wraps it like terrain (springs `T` too). The rope wraps all the fixed
  scenery; only the co-op things (gates, crates, A/B shelves, platforms, fragile floors) let it
  through. There is no static cell that stops bodies but not the rope: a puzzle that needs the
  rope to pass must use a thing (a test in coopRopeWrap.test.ts holds every level to it).
- `S`: leftmost spawn cell; players spawn on S..S+4 (rope order: friends in seat order, Ruben on
  the right). Floor under those five cells, two free rows above.
- `K` Ruben's USB key (at most one; none means the door is open from the start).
- `D` the door (its cells are its box, usually 1 x 2).
- `|` a crate stop (empty for players, a wall for crates). `%` glass (solid, drawn as a window).
- `~` the bottom of a deadly pit (touching it kills).
- Any other character is looked up in `legend`: the cells of one character form one thing.
- `cells` gives characters that depend on the team size: `{ "1": { "2": "#", "3+": "." } }`.
  A legend thing can carry `players: "3+"` (also `"2"`, `"4-5"`, `"2-3"`).
- `signs`: handwritten French signs drawn in the level (`{ x, y, text }`, centre in cells).
- The top row is solid. At most 100 cells wide; any height (the camera scrolls vertically).

### Physics (all pinned by `coopPhysics.test.ts`)

Units are cells and seconds. A body is 0.8 wide and 0.9 high.

| Fact | Value |
|---|---|
| Run speed | 7 cells/s |
| Jump | apex exactly 3.0 above the feet; a lone player climbs a step of 2, not 3 |
| Towers | a 2-tower climbs a step of 3, a 3-tower 4, a 4-tower 5 (hard); 5 is never climbed without a step |
| Jump across | about 5 cells centre to centre at run speed (a gap of about 5.8 at most, edge to edge) |
| Rope | 4.5 cells of rest length between chain neighbours, measured along its path: it wraps around the corners of all the fixed scenery (solid tiles, glass, team-size walls, placed blocks `=` and springs `T`; the things, i.e. platforms, gates, crates, shelves, seesaws, balances, fragile floors, and bodies never stop it) and keeps those wraps until it comes round them. Elastic past 4.5: a friend hanging still stretches it by about 0.15 (Ruben 0.3, a chain by the weight below each link), a runner dragging a friend by about 0.4, up to a hard stop at 5.4 (20 %). Over a lip the path is longer than the straight line: measure rope puzzles along the path (see "Rope v2" in HANDOFF.md) |
| Ruben | weighs 2 (plates, seesaws, balances), pushes like 2, has a rope mass of 2; nobody can stand on him (he slides off and squashes the friend), he can carry friends |
| Carrying | whoever carries someone (or a crate) cannot jump; nobody jumps off a base that is in the air |
| Walls | no wall jump, no wall slide |
| Hauling | walking away from a friend who hangs below hauls them up at most 2.5 cells/s (Ruben 1.2): about 2 to 3 s for a 3-cell wall; a hauled body climbs over a lip once its feet are within 0.6 of the top (0.9 when the rope wraps that lip), unless the rope pulls it down more steeply than about 27°. A pull passes through friends standing still in the middle of the chain; a friend who has Ruben hanging below rises at Ruben's speed. A walker held by the rope never outruns it, not even with a friend right behind it or on its head |
| Anchoring | an idle anchor slides towards the corner its friend hangs over (or towards him) at 0.15 cells/s per hanging mass (a friend 1, Ruben 2); walking away holds (and hauls). An idle anchor at a floor's end whose friend hangs against the wall below it slides off that end (past the corner it aims at the friend, half a body beyond the edge, where it loses its footing): a friend hanging right under the corner does not stop it either (they creep on together); only a friend well under an overhang, something under the friend, or a non-slip floor (`grip`) stops it, so a lone catcher hauling a last one up from below must haul at once (Le Labo Réseau puts a fragile tile under him). On a `grip` cell at a floor's end an idle anchor slides as anywhere, past the corner too, but never off it: the slide stops with 0.1 of his feet still on the cell (his centre 0.3 past the corner). Over a block (a pulley: the rope over its two top corners) two friends on either side hold each other and settle (a little friction round the corners); a body the rope presses against a wall is braked along it |
| Swinging | left/right pumps a hanging swing, at most 70° from vertical; an idle swing dies down |
| Riders | whoever stands on a body moves with it: nobody walks out from under a friend |
| Bousculade | bodies shove each other by weight (2026-11-30, `world.shoveBodies`, pinned by `coopShove.test.ts`): a grounded body pressing into another standing level with it (feet at most 0.05 apart: a body on the floor never shoves a friend on a head beside it) for 0.25 s shoves it, and the bodies touching ahead of it, at 2.2 cells/s, when the row pressing behind it (a friend 1, Ruben 2, riders add nothing) is at least the weight pushed (with what stands on it and who hangs from it on the rope) plus the strength of those pushing back. A friend shoves a friend, Ruben two friends, two friends Ruben; a friend never shoves Ruben, a friend carrying a friend, or an anchor holding a friend; head-on, the stronger row wins and equal rows stall. A shove can take a friend off a ledge or into a hazard (the shover is blamed: the heaviest of the row pushing, the front one on a tie; never for a body walking that way itself or a shove a wall stopped); it never takes a rope link past its stop. Walls, crates, gates and bodies in the air stop it; bodies on a moving platform, pad or pan neither shove nor are shoved. A short bump or a hop over a friend shoves nobody (the bots' `walk` hops after 4 stuck steps). A queue of walkers aiming at the same spot shoves the front one after 0.25 s: give each one its own spot |

### Things (props.ts, constants in `PROPS`)

| Thing | Behaviour |
|---|---|
| `plate` | In the floor (its cells replace floor cells). Active while it carries `need` (`exact`: exactly). Weight = everything standing on it, with what stands on them and the friends hanging from them on the rope (`standing`: without the hanging friends, only what stands; L'Amphi's bench). `need` can be `"W"`, `"W-1"`, `"W-2"`: the team's weight (friends 1, Ruben 2) minus some. Stays active 0.15 s after its weight goes (`latch`: once active, it stays active until the restart; Les questions du jury's question 1, La démo's générale). |
| `gate` | Solid unless its `link` is on (`inverted`: the other way round). A link is on when any plate of that link is active, or a terminal set it. Never closes on a body or a crate. |
| `crate` | Its cells give its size (1x1 box, 1x2 PC tower, 3x1 server rack...). Moves only when a row of grounded players pressing towards it has a total strength of at least `need` (friend 1, Ruben 2), at 2.2 cells/s; never pushes anyone (a body standing still in its row is a wall for it, even when friends shove that body). Weighs `weight` (default: its need). Falls; can be stood on; stays on a head it falls on. Back home when it leaves the level or touches `~`. Stopped by `|`. `rack: { link, after, say? }`: a guided bar, back home `after` s after it left it, wherever it is (its link's terminal latch off and its gates shut first; on a shelf, it waits until the shelf's cells are free and swaps the shelves back, re-arming the switch); `say` is Claude's line then (the jury's question in Soutenance 2/3). |
| `seesaw` | One row, odd width ≥ 3: two pads around a fixed middle cap. The heavier side goes down (0.75 below level, the other side 0.75 above); equal weights bring it back level. A fall of 1.5 or more onto the raised side snaps it and throws whoever stands on the other side up by 1.4 x fall x falling weight / launched weight, at most 8. The rope still holds the thrown friend (plan the targets within rope reach). `sink` (0 to 1): the whole plank rests that much under the top of its row, so that with `travel` equal to it the raised side is flush with a floor of that row's height and level is a small step down from it (the jury's pad A: Ruben steps down onto it from the mouth, a friend hauled back over it walks on). |
| `pan` | Two pans with the same `balance` id: the heavier drops `step` (1) cell per unit of weight difference, at most `travel` (2), at 2.5 cells/s (`speed` on either pan: that many cells/s). Weight counters are drawn on them. The rising pad or pan of a seesaw or balance never goes through anyone: it stops (and the other side with it) where what stands on it meets a ceiling, or under a body or crate landing on it (a rising pad or pan carries its pile up before anyone's own move, top first, as a freight lift does: a friend landing on Ruben's head, or walking off a ledge onto it, as the pan rises never leaves Ruben inside it; Soutenance 2/3). `hover`: a body in the air just over the pan (feet at most 4 above it) still weighs on it, and something straddling its edge and a flush floor holds the balance where it is. `stop`: the lowest this pan goes, cells above its row's top (a stop under it; the beam holds the other pan at most that high). `cap`: the most weight the pan counts; past it its counter reads « 2 max » (the jury's bridge counts at most Ruben's 2, so friends crowding onto it behind him do not tie it). `beam: false` (drawing only): no beam or ropes, only the pans (pans set in floors). |
| `mover` | A one-way platform (jump through from below) moving between its cells and +(dx, dy): on the clock (`period` s for a return trip, `phase`), or while `link` is on, or while it carries `need` (at `speed`, 2.5 cells/s). `arc: { px, py, degrees, period }` swings it like a lamp from a pivot cell. `waits` (with a link or a need): off but still carrying something, or with a body just above it (feet at most 4 above its top, over its span), it stays where it is and goes back once empty (Le RU's tray). `alone` (with a need): it counts the own weight of the heaviest body standing right on it (a friend 1, Ruben 2), and only while that body is there by itself: nothing when another body stands inside it, stands on its head, or is over the mover 0.5 to 4 above its top (on a lip over it, or in the air); a toe beside it does not count, and that body only counts with at most a corner correction (0.25) of it past a side (a Ruben half over the floor beside it is not riding it). So `need: 2` is Ruben by himself, never a tower or a crowd of friends (Le RU's dumbwaiter lift). A mover with a link nothing sets stays put: a one-way floor (Le RU's grille). A mover with a `need` never drags a rider's rope past its stop: it takes the link of a body standing on it (directly or not) at most `PROPS.moverRopeGive` (0.05) past the stop, so the stop then hauls the friend at the other end, waits there while he follows, and goes back while the link is further past it (something else stretched it). Movers without a need are unchanged (Le RU's lift). A mover with a `need` going up (dy < 0) never leaves a body inside it: it stops under a body landing on it (in the air, falling over its span). With `waits` as well (Soutenance 1/3's freight lift) it also rises only as far as what stands on it can follow, carries its whole pile up with it (highest first, world.ts `carryRisingPiles`), slides a lone rider over its edge whose head a ceiling beside the shaft stops back over it at `PROPS.liftGuideSpeed` (1.5 cells/s, its guide rails, `guideRiders`), and waits for a lighter load only at the top: part way, with a rider gone off it, it goes back down unless a body it does not carry is over it. Three side by side on a 2-wide lift do not fit: one is over its edge and the rails cannot slide him past his neighbour, so it stops. |
| `switch` + `shelf` | Hitting the switch from below swaps the active shelf group (A at the start). A shelf cell turns solid only once nobody is in it (`spareHeads`: nor within 0.5 over a head, so it never appears on a head and a climber whose own shelf went a moment before his jump, within the coyote time, still goes up through it and lands on it; Les Partiels' staircase). Switch `perJump`: a body that hit it hits it again only after standing on something (one hit per jump; a friend held up against it on the rope hits it once). |
| `terminal` | ↓ in front of it sets `link` on (or off). When Ruben uses it, it does the opposite and Claude answers something absurd (`reply`: the level's own answer to Ruben). Terminals with the same `together` act only if all are used within 1 s. `power`: it answers only while that link is on (a plate of that link held, or a terminal that set it); a press without power does nothing and Claude says so (Le Prompt's « Garde la porte », powered by `prod&tests&inter`). `rubenOnly`: only Ruben's prompt, not inverted; a friend's is refused (the jury's terminal). `keepOn`: once its link is on, a press that would turn it off is refused (Soutenance 3/3's répétition). ↓ works in the air, and a body touching two stacked terminals types the upper one; a terminal right over another is drawn standing on its monitor. |
| `fragile` | Breaks under a weight of 2 or more (Ruben, or two friends), back at the restart. `heavy`: it counts only the own weight of the heaviest body standing right on it and wholly on it (a friend 1, Ruben 2), not what that body carries or holds on the rope, nor how many stand on it: Ruben breaks it, with or without friends on his head; two friends, a friend tower or a friend holding Ruben on the rope never do. Drawn with a kettlebell marked "2", and it never shows the stress frame (Soutenance 1/3's hatch over the freight lift). |
| `spikes` | `dir` up/down/left/right: a deadly strip 0.45 deep at the base of their cell. |
| `wall` | Terrain present only for some team sizes (with `players`). |
| `grip` | A non-slip floor's end: solid terrain like `#` (the rope wraps it); put on a floor's last cell, an idle anchor's slide never takes him off it (it stops with 0.1 of his feet on the cell); up to there he slides as on any floor, so a slide that sets a friend down still does. Walking off is unchanged. Drawn as an orange striped band on top. Put it where an idle team could stand with somebody hanging over that end (Le Labo Réseau's lip). Not a thing: no collider, nothing switches it. |
| link expressions | (2026-11-30) A gate, a linked platform, retractable spikes, a moving saw or a terminal's `power` follows a link expression: `"a"`, `"a&b&c"` (all on), `"a\|b"` (any on), never both `&` and `\|`; any term may start with `!` (on while that link is off). Plates and terminals still drive one plain link. A split team: a gate on `"a&b"` needs two plates held at once on both sides of the level. |
| plate `timer` | (2026-11-30) « Minuterie »: once pressed, it stays active `timer` seconds after its weight goes (instead of 0.15 s), countdown drawn; pressed again, it starts over. The team must be through before it runs out. Gates never close on a body, so a timed gate is beaten by standing in it: time bridges and spikes instead (they do not wait for anyone). |
| plate `toggle` | (2026-11-30) « Interrupteur »: each time weight arrives on it (with the usual 0.15 s smoothing), its link flips on or off, and stays so when the weight leaves. With `!` terms and `&`, toggles make logic puzzles (« les néons »). |
| terminal `timer` | (2026-11-30) Claude's answer lasts `timer` seconds: after a press that changed its link, the link goes back to what it was (countdown on the monitor). A press changing it back cancels the timer. Ruben's inverted press expires the same way. |
| retractable `spikes` | (2026-11-30) `link` (expression): out unless it is on (`inverted`: only while on); or `period` / `duty` / `phase`: out for the first `duty` (default 0.5) of each period, with a warning 0.5 s before. Unlike gates they come out on whoever stands there: a deadly moment (a plate let go is « Le Traître »'s natural betrayal). `world.props.spikesOut(s, levelTick)`. |
| `saw` (moving) | (2026-11-30) A square thing (1 cell, or n x n for a big one, radius 0.45 n): kills on contact, stops nothing (bodies, crates and the rope pass through). Moves between its cell and +(`dx`, `dy`): on the clock (`period`, `phase`, the same easing as platforms) or while `link` is on at `speed` (3 cells/s), back while off (`inverted`: the other way). The race's static `*` saw and `T` spring also work in co-op levels (a spring throws up; the rope still holds the thrown body). Vines do not exist in co-op. |
| `shades` | (2026-12-01) A level field, not a thing: `shades: [{ x, y, w, h, dark }]`, rooms drawn darker (a navy tint over their open cells, fading in 0.2 s) while their `dark` link expression is on. Purely visual: nothing in the world reads it, nothing changes for the bots or the snapshots. La BU's five lit rooms (`dark: "!accueil"`...): the library starts dark and each light switch visibly lights its room. The checker wants the box inside the level and every term driven by a plate or terminal. |
| key / door | The key is picked up on contact; ↓ next to its carrier takes it. The carrier opens the door by touching it. ↓ in the open door enters (a fixed point of the rope), ↓ again comes out. Everybody inside: the level is won. |

A death restarts the whole level for everyone, things included.

### Rules every level follows (from the plan)

- One idea per level, in 2 or 3 beats: shown without danger, then turned around. Once known, a
  level is replayed in 45 to 60 s; the bots at 2 players finish in 90 s at most.
  **Second half (levels 6 to 10c, redesign of 2026-11-30):** longer and harder on purpose. 5 to 8
  beats, each new mechanic shown safely first, then turned around, then combined with older ones;
  difficulty from thinking first, coordination second, execution last. The bots at 2 players finish
  in 150 s at most (`coopLevels.test.ts`).
- The first beats never kill; deadly moments come late, 3 at most per level (second half: up to 5,
  7 in the finale, never in the opening beats).
- Heights keep a margin of at least 0.3 cell on every target; ceilings stop taller towers from
  skipping a beat. Height rules hold from 2 to 5 players.
- Widths: a lone player jumps about 5 cells; the rope (4.5, at most 5.4 under load) is not longer,
  so rope puzzles play on height, ceilings and overhangs, never on width.
- Rope puzzles are measured along the rope's path (it wraps the scenery's corners) and allow for
  the give: a body dropped onto the rope dips below its resting depth (about 0.6 for one body,
  about 1 for two dropping together), so a deadly depth keeps 0.3 below the dip, not below the
  rest. A walker can drag a friend standing still with the link stretched to about 4.9.
- Behind every lip the whole team must get over: at least 5.5 + 0.8 x (players - 2) flat free
  cells with no overhang (room to haul).
- Each plate is at most one chain link from its gate, and the last one holding a plate always has
  a way through. A grille that a terminal can shut while the team is on both sides of it has that
  terminal on both sides (a twin with the same link), and a terminal that can shut a grille behind
  someone answers only with the whole team where it can be typed (a power plate at need W): only
  the R-hold restart must never be the way out (Le Prompt). Better, when the beat allows it: a
  grille that never shuts again once open (`keepOn`, Soutenance 3/3). A wall that shuts between two
  bodies tied by the rope (a grille, a switch's shelf behind an airlock) can hold their link taut
  through it for ever: a friend pinned at 5.7 against Ruben, or wedged in the air between two others
  and bobbing (Soutenance 3/3's skeptic). Pits are either catch pits (the kill line at least 6 cells below the rim; deeper
  where several friends can hang) or deadly (`~` within 3 cells), never in between.
- Variants by team size where needed ("2", "3+", "4-5"), like Pico Park.
- Each thing family comes back in at least 2 levels. Ruben has an active moment in every level
  and is never parked on a plate for more than 20 s. Every level has an explicit moment where
  players must talk (a countdown, « vas-y ! »), which the players find themselves: since the
  2026-11-30 redesign the signs give hints, never the call.
- No thing exists only to sabotage: the betrayals are the natural ones (walking away with a friend
  on your head, leaving a plate).

### Designing with the wrapped rope

What the redesign of levels 2-4 taught (2026-11-27). The physics is in the table above; these are
the consequences for a map.

- **There is no rope-transparent scenery.** The rope wraps every static solid cell (terrain, glass,
  team-size walls, `=`, springs). A puzzle that needs the rope through something bodies cannot pass
  uses a thing (a gate, a fragile floor, a still mover); `coopRopeWrap.test.ts` enforces it. Do not
  bring `=` back as a rope hole.
- **A corner is a pivot.** Over a lip the hanging depth is set by the anchor's distance to the
  corner, measured along the path (Le Labo Réseau: feet about anchor x - 13.6). Design depths from
  that corner, not from the anchor, and give the window at least 0.3 on each side of the dip.
- **The wrap holds the hanging body against the wall below the corner.** A slot or a ledge under a
  lip is reached by leaning in under it (the rope then wraps the lower corner too), not by swinging:
  allow for the body pressing on the wall below, and give it a floor to be set down on.
- **Idle anchors slide, and slide off ends.** An anchor who does nothing slides towards his friend
  at 0.15 cells/s per hanging mass, and at a floor's end the wrap is let go once his centre passes
  the corner: he goes over. Any beat where an idle team could stand with somebody hanging needs a
  stop (an overhang well over the hanging one, something under him, a fragile tile like Le Labo
  Réseau's, or a non-slip `grip` cell at the floor's end like its lip), or it kills a team that
  waits about 20 s. A friend hanging right under the corner is no stop: the anchor and he creep
  over it together. Probe idle teams, with and without the hanging one leaning.
- **A taut link carries weight.** A body in the air under a taut rope weighs on its holder's
  support (plates, benches). A plate that counts a team needs the longest possible link measured
  from every place a hanging body can start, not just one (L'Amphi's 4-5 finding, since closed by
  a lower bench ceiling, came from a shortcut that hopped from a single x). A body floating at the
  end of a stretched rope hangs too.
- **Wraps can drag.** A body climbing back over a solid step drags its neighbour by the wrap round
  that step; a still mover leaves a pocket under it that bodies walk into. L'Amphi used a gate
  inverted on the bench's own link (m) as a step that exists only while it is needed.
- **Links climb as well as hold.** A friend standing on a head near a corridor mouth shortens the
  path round a lip by as much as a duct does, and a body in the air is a weak anchor: a neighbour
  jumping with the climber gives it the slack a duct would (La Salle de TP, closed with a plate in
  the duct that holds a trap open). When a beat forces someone to a place because of rope length,
  probe every place of the same height, towers included, and jumps timed with the climber's.
- **A tower walks.** Its base walks with every rider on it, and each rider can stand on as little as
  0.01 of the head below: a tower's top can be anywhere its base can stand, plus up to 0.79 of lean
  per rider (3.2 cells at 5 players), and a rider that jumps off a walking carrier keeps its speed.
  Check the tallest tower at every spot its base reaches (a pit's far wall under the target
  included), leaning, and with its layers walking as the top jumps. Soutenance 3/3's first pit
  failed this: a 5-tower walked across it reached the tunnel (closed with a pit 7 deep and 8 wide;
  `coop10cDemo.test.ts` places such towers by hand and tries every jump).
- **A latch makes a visit, a plate makes a wait.** To make someone stay somewhere, use a plate,
  not a terminal: the climber of La Salle de TP ran to the first fix's terminal and back on its
  own. A gate on a plate shuts behind the last body to leave its way, so a haul through it needs a
  lock (a terminal on the same link, used by the first one through) first.
- **Plates read what stands on them, and the rope through things.** A crate weighs on plates (set
  `weight: 0` when it is a step, not a weight); a closed gate stops bodies but not the rope, so no
  haul passes one.
- **A timed hit must forgive both ways.** Two humans counting down never press on the same step.
  A shelf that appears over a standing climber's head shuts on him if the hit comes a step before
  his jump: make it `spareHeads` (it then waits for him, within the coyote time). Sweep the
  hitter's press against the climber's (the old La BU: 0.1 s early to 0.4-0.56 s late), and centre
  the window on the natural call (the hitter reacts to the jump). The sign hints at the timing at
  most; it never spells out the countdown (hints-only signs since the 2026-11-30 redesign).
- **A switch by a doorway shelf keeps the hitter out of the doorway.** A shelf cell stays open
  while a body overlaps it: if a body can hit the switch with part of it in the shelf's cell, the
  shelf does not shut behind the hit (La BU's room hitter slid out through its mouth). Hang the
  switch so that every body that can reach it is clear of the shelf.
- **Prove the mistakes too.** `recoveries` in a solution file are played to the end at every size: a
  mistake players will make and the way back. A trap that can bury a body (a crate pushed onto
  someone in a pit) needs one.

### Test bots (bots.ts)

A solution is a function of the team size returning phases. In each phase every bot has a goal,
by role: `R` (Ruben, always last in the chain), `F0`..`F3` (friends in seat order), `*` (every
other bot). A phase ends when `until` holds (or when every goal is done) and fails after
`timeout` seconds (20 by default). A death fails the run.

Goals: `walk(x, { tol, jump: "auto" | "never", drop })`, `jumpTo(x, { rise, holdFor })`,
`mount(role)` (climb onto a friend's head), `hold(dir)` (push, brace, walk away),
`use()` (↓ once), `enter()` (through the door), `takeKeyFrom(role)` (↓ whenever that role carries
the key within reach), `wait(s)`, `idle()`, `seq(...)`,
`when(condition, goal)`. Conditions: `cond.near`, `cond.on`, `cond.standsAbove`,
`cond.allBetween`, `cond.allAbove`, `cond.inside`, `cond.won`, `cond.keyTaken`, `cond.doorOpen`,
`cond.gateOpen(char)`, `cond.plateActive(char)`, `cond.all`, `cond.any`. Helpers: `friends(n)`,
`roleIndex`, `standsOn`, `drawWorld`.

Shortcuts: `shortcuts` in the solution file are bot attempts that must fail (for example, the
towers-and-hauling route that would skip the level's thing). They are the proof that the level
closes them. `recoveries` are the other way round: a mistake players will make (a crate left one
cell short, someone in a hole) and the way back, played to the end; they must finish, the proof
that the mistake does not soft-lock the level.

## Part 2. Level notes

One file per level in `docs/coop-levels/`: idea, beats, solution, variants by team size, shortcuts
closed and accepted, deadly moments, Ruben's moment, communication moment.

| # | Level | Introduces | Bots at 2 / 5 players | Notes |
|---|---|---|---|---|
| 1 | La Rentrée | the rope, hauling, the leg-up | 25.7 / 28.3 s | [coop01.md](coop-levels/coop01.md) |
| 2 | Le Labo Réseau | lowering a friend where nobody can jump | 14.5 / 35.8 s | [coop02.md](coop-levels/coop02.md) |
| 3 | L'Amphi | relay plates and gates, Ruben weighs 2 | 16.2 / 21.9 s | [coop03.md](coop-levels/coop03.md) |
| 4 | La Salle de TP | crates (one sacrificed) | 20.9 / 26.5 s | [coop04.md](coop-levels/coop04.md) |
| 5 | La Salle | the pulley pans, the seesaw catapult, a switch | 15.7 / 23.5 s | [coop05.md](coop-levels/coop05.md) |
| 6 | Le RU | timer plates, springs, saws as traps | 59.2 / 97.5 s | [coop06.md](coop-levels/coop06.md) |
| 7 | La BU | toggles (light switches), AND / NOT, counting clicks | 50.6 / 71.5 s | [coop07.md](coop-levels/coop07.md) |
| 8 | Le Prompt | timed terminals driving spikes and saws | 52.6 / 61.9 s | [coop08.md](coop-levels/coop08.md) |
| 9 | Les Partiels | clock saws, all of 6-8 under the DEADLINE wall | 41.5 / 56.9 s | [coop09.md](coop-levels/coop09.md) |
| 10a | Soutenance 1/3 · La montée | a vertical climb under clock hazards | 47.2 / 78.5 s | [coop10a.md](coop-levels/coop10a.md) |
| 10b | Soutenance 2/3 · Les questions du jury | weights meet logic | 57.0 / 81.1 s | [coop10b.md](coop-levels/coop10b.md) |
| 10c | Soutenance 3/3 · La démo | everything | 84.6 / 96.6 s | [coop10c.md](coop-levels/coop10c.md) |

### The second half redesigned (2026-11-30 to 12-01)

The owner's group finished the whole campaign in about 20 minutes: levels 6 to 10c took the bots
11 to 32 s each, and their signs spelled out every step. The engine gained timer plates, toggles,
link expressions, timed terminals, retractable spikes and moving saws (things table above), and
the seven levels were redesigned in parallel, one designer each, from a shared brief: keep each
level's id, name and theme; hints-only signs; 5 to 8 beats; each new mechanic shown safely, then
turned around, then combined. The old maps and their solutions are frozen in
`packages/shared/src/coop/levels/legacy/` so the engine regression tests that relied on their
geometry keep running. Each level has its own `<id>Redesign.test.ts` and a rewritten sheet.

Bot times at 2 players went from 22 / 13 / 11 / 24 / 32 / 11 / 15 s to 60 / 48 / 53 / 48 / 59 / 51 /
82 s, then 59 / 51 / 53 / 42 / 47 / 57 / 85 s after the review's fix round (perfect play: every
"aha" found instantly). Every level is also proven at a 1.5x slower pace at 2 and 5 players (its
`<id>Redesign.test.ts`). They stay below the brief's targets (60 to 150 s)
on purpose rather than padded with longer clocks; Les Partiels cannot grow without slowing its
wall, which already catches a team playing 2.5 times slower than the bots. No human team has played
the new levels yet: every timer margin is the bots'.

**Independent review and fix round (2026-12-01).** One skeptic per level and one cross-level critic
probed the merged levels; each finding was re-run by a second, independent verifier. Confirmed and
fixed: five beat-skipping shortcuts (Le RU's group throw took the key, La BU's emergency strip could
be jumped, Le Prompt's carried tower beat a friend's timed « Range », La montée's key was reachable
from floor 1, the jury's question 2 let the friends pull Ruben across), a 2-player soft-lock in Les
Partiels (the PC pushed back into the ditch) and its decorative relay plate, a "safe" saw that still
killed in Le Prompt, a one-cell gap that killed La montée's team, signs hidden under plates, name
labels or the HUD, and signs that gave the answer. Design changes from the critic: La montée's two
opening beats (copies of Le RU's) became terminal puzzles; La démo's staircase (a copy of Les
Partiels') became « Le compte à rebours »; the first terminal saws (Le Prompt), retractable spikes
(La BU) and static saw (Le RU) are now shown safely behind glass first; La BU's switches read ON when
lit. Each closed hole has an `ATTEMPT:` shortcut or a regression test. Left open: Le Prompt's
terminal puzzles mostly resolve as "Ruben types the opposite"; La démo's montée is still a haul
train under a clock saw like La montée's; Les questions du jury has no toggle. Since then La BU's rooms are drawn dark while their
light is off (`shades`, things table).

### What the designer of Soutenance 2/3 returned (M5 wave D3, 2026-11-29)

Soutenance 2/3 (coop10b) is in, between La montée and La démo: the campaign now reads « Niveau 10 ·
Soutenance 1/3 », « Niveau 11 · Soutenance 2/3 », « Niveau 12 · Soutenance 3/3 ». Its sheet
([coop10b.md](coop-levels/coop10b.md)) has the beats, the shortcuts, the recoveries and every probe.

- **Ruben sealed under the risen bridge: fixed in the engine** (the wave D2 skeptic's refutation),
  the level itself unchanged. Bodies move after the pans, one at a time in player order; the rising
  pan worked out the room over Ruben's head and rose that far, but a friend who moves before him
  could step into part of that room first: by landing on his head, or (a second case found at 4
  players) by walking off the edge of the crawl's floor over him. Ruben was then carried only up to
  the friend's feet, ended a few hundredths inside the pan, in the air, and the pan kept rising
  through him. Now world.ts `carryRisingPiles` also lifts whatever stands on a rising seesaw pad or
  balance pan before anyone moves, highest body first (the freight lift's rule of Soutenance 1/3
  applied to pans and pads; `ownMove` returns no move for those lifts). Only coop05, coop09 and
  coop10b have pans or seesaws; every other level's bot run is identical.
- A first try, counting a falling friend at where his next step takes him, fixed the landing but not
  the walk-off (2 of 80 still went through), so it was dropped. The level-only routes (a gap under
  the stopped pan shorter than a body, a stack that cannot raise the pan) were not needed.
- Tests, each failing without the fix: a friend lands on the head of Ruben riding a rising pan (48 of
  60 drop heights went through before) and a friend walks off a ledge over him (23 of 80 start times)
  in `coopProps.test.ts`; the skeptic's 3-player seal sweep in `coop10bJury.test.ts` (13 of 111
  sealed before, 0 now).
- New things and options since wave D2, all opt-in (things table above): pan `speed`, `hover`,
  `stop`, `cap`, `beam: false`; seesaw `sink`; switch `perJump`; crate `rack.say` and a rack whose
  home rests on shelves.

Last skeptics (two, neither refuted):

- Sealing and tunnelling: 0 sealed of 592 / 259 / 296 cases at 3 / 4 / 5 players (39 / 0 / 0
  before), 0 of 1320 / 1020 / 1020 / 780 random runs left under pan r at 2-5 players, 0 bodies under
  it in 405 tunnel cases; aggressive random play and straddle, stack and notch sweeps (tens of
  thousands of cases at 2-5 players) found no body overlapping a pan, pad, crate, switch, shelf or
  solid cell by more than 0.03, and 0 deaths. A transient 0.03 side overlap of a friend with the
  switch is older than the fix. The old sealed pose is now Ruben on pan r at 13.8 with a friend on
  his head under the crawl's ceiling; random play gets him back above the pan 300 of 300 times.
- Regressions: race mode identical; coop10a and coop09 random play identical run by run (5000 and
  8640 runs); coop05 0 deaths added or removed, 92 of 6200 runs differ both ways with the same
  totals (coop05's endless motion in 20-25 % of its 4-5 player random runs is older and out of
  scope). The earlier coop10b probes give line-for-line the same output; all 4 shortcuts still fail
  and every recovery finishes. No new shortcut: pan r only rises with someone on the project, and
  riding it lifts the stack to 13.8, under the crawl's ceiling.
- Nits: the coop10b `cap` test takes about 4 s under load, close to the 5 s timeout, like
  coop02IdleAnchor.

### What the designers of the finale returned (M5 wave D2, 2026-11-29)

The finale was planned in three parts. Soutenance 1/3 (coop10a) and 3/3 (coop10c) came in here; 2/3
(coop10b, « Les questions du jury ») was refuted by its last skeptic and stayed on its branch (see
HANDOFF "M5 wave D2"). It joined the campaign between them after its repair (wave D3, above).

**Soutenance 1/3 · La montée (coop10a), second fix stage.** Every point of the skeptic was
reproduced; the main stall is fixed, one rarer one is accepted and written up in the sheet.

- **The freight lift stalled with the whole team on it: fixed** (world.ts). With two riders side by
  side and a third straddling both heads, the riders' rule gave room 0 (the straddler's feet stopped
  the one under them, as he does not stand on him). Letting the lift rise with the usual bottom-up
  step order then carried that rider into the straddler's feet and the lift went up through him.
  Now `nodeRoom` ignores bodies the same lift carries, and `carryRisingPiles` carries every body on
  the lift up right after it moves, highest first; `stepBody` and `carryLateRiders` carry each body
  only by its support's own move (`ownMove`). Only movers with `need` and `waits` going up do this.
- **A rider over the lift's edge stuck under the corridor's ceiling: fixed with guide rails.** At 5
  players the last friend hops onto a column that tops out 0.6 over the corridor's floor; landing
  over the edge stopped the lift 0.5 up for good in 22 of 112 hops. `guideRiders` slides him back
  over the lift at 1.5 cells/s, then it goes on: 0 of 112.
- **A lift stopped part way could not be boarded again: fixed** (props.ts `moveKinematic`). Whoever
  stepped off part way stood under its slab for good. A lift going up that waits now holds a
  lighter load only at the top; part way it goes back down. coop06's horizontal tray is unchanged.
- **Three side by side on the lift's floor: accepted** (sheet, "Accepted"). A body can walk onto the
  lift while its floor is level with the corridor; three abreast do not fit and the rails cannot
  slide the one over the edge. A friend there steps off and drops in again; with Ruben there, a
  friend climbs onto the other column, then Ruben drops in (the last skeptic: 8-16 of 18-24 tries
  each, a failure lands back in the same stall). 6 of 1440 random runs at the lift.
- **Wall bobs: the known rope defect** (HANDOFF "Wall bob"), not fixable here: 4 of 1280 random runs
  over beats 1-5 still move at 45 s, all at 5 players (two bodies hanging at both holes' faces, or
  Ruben at the dip's face); a single move by one body ends each. Natural poses (paused hauls, idle
  tails) show none.

Last skeptic (not refuted): 0 stalls in drops, straddles, mid-shaft cuts and 2352 cuts into the
ascent; 0 deaths and 0 endless motion in 408 idle tails. One behaviour change it pointed out: a top
friend who steps or jumps into the jury's room before the lift reaches the top sinks it with the
others (it no longer waits part way); they come back up with the next haul, 7-9 s later, never a
soft-lock (sheet, "Accepted").

**Soutenance 3/3 · La démo (coop10c), fix stage.** Two of the skeptic's three defects are fixed, the
third is the engine's wall bob, measured and documented.

- **A link resting at 5.70 after a friend shut the trap question's grille again: fixed with
  `keepOn`** (a new terminal option): once its link is on, a press that would turn it off is refused
  (`refused: true`, Claude answers with the jury's line « Désolé, je n'écoute que Ruben. C'est sa
  soutenance. »). The twin terminal went. This is now a rule above: prefer a grille that never shuts
  again once open.
- **Ruben bobbing for ever at the pit's left wall (4 players): not fixed, the engine.** The crossed
  order (a friend between Ruben's anchor and the pit with a slack link) holds Ruben against a
  friend's side. The same poses placed by hand bob at the old depth too, and in a plain room at
  every depth; in the natural order nothing moves. Random play: about 1 run in 1600, no worse than
  coop08 on the same probe.
- **An airlock bob with a link at 5.45: fixed** by removing the wall that shut behind the switch:
  the team spawns in the airlock and nothing shuts between tied bodies (rule above).
- Also: the finale's recap card uses a compact list of titles at 1280x720; the campaign's recap
  comes from the server's log of raw per-player totals (shared `campaign.ts`), the same on every
  screen and across a reload or a late join.

Last skeptic (not refuted, low): 0 deaths in 6000 random runs, no resting link past 5.5 (worst
5.45), 3 endless pit bobs (the engine's), the countdown forgiving the friends from -0.35 s to
+0.25 s around Ruben, a lone jump out of the pit 0 of 441, the whole team out of the pit in 4.5-7.6 s.

### What the designers of Le RU and Le Prompt returned (M5 wave C, 2026-11-28)

**Le RU (coop06), second skeptic round.** All three points of the wave C skeptic were reproduced
on the previous map with his own probes; two are fixed, one is kept on purpose.

- **Friend frozen in mid-air at the shaft's mouth: fixed** by making the plonge corridor 3 high
  instead of 2 (row 11, x 24-29 opened). Cause: the rope wrapped the corridor ceiling's corner at
  (30,12); a neighbour pulled up against that ceiling had his centre 0.45 under the corner, below
  the 0.5 that counts as hanging, so the air brake (0.5 cells/s per step) beat the rope's sideways
  pull at a link of 4.9-5.0 (about 0.42 per step). With the ceiling at 11 he hangs 1.3 under the
  corner as a pendulum, swings in, the rope lets the corner go and he hangs in the shaft under
  Ruben. Not 4 high: there a tower of five leaning into the shaft gets its top up; at 3 high the
  tallest buildable tower is four and its top reaches feet 8.34 at best, 0.34 short of the upper
  floor (tested at 4 and 5 players). Rejected first: a never-opened gate as the ceiling cell (the
  friend crept for about 50 s).
- **Lift stuck mid-shaft, Ruben can do nothing: kept by design, now rarer.** The lift waits at the
  rope's stop (5.45) while the neighbour cannot follow; making it drag him is what caused the
  lintel lock. The friends free it (the « Lâche, il t'attend ! » communication moment). Random
  play: 0/0/1 (queue) and 0/0/0 (ride) cases in 400 seeds at 3/4/5 players. The one left (5
  players, two friends standing on the hanging neighbour) is freed when a friend on him or
  behind him walks back.
- **Ruben pinned between the lift and the corridor ceiling: fixed in props.ts.** The `alone` rule
  now ignores a body more than a corner correction (0.25) past the mover's side: with only a toe
  on the lift, Ruben walks off, the lift goes down and he lands on the corridor floor. Rejected
  first: stopping the lift when its rider cannot rise (it stalled on small overhangs the corner
  correction would have fixed, 20 of 1365 runs at 3 players).

Last skeptic (not refuted, low): 2400 random runs gave 2 rests at the mouth (multi-friend jams
freed by single key presses), 1 lift stuck mid-shaft, 17 friends at rest in the air at the well's
lip above Ruben (freed by a friend stepping), every death in the fryer, no link resting past 5.5.

**Le Prompt (coop08), critic fixes.**

- **A grille shut behind the team (high): fixed with twin terminals.** Ruben going back to a
  grille's terminal shut it with the friends on the far side and nobody able to reopen it. Each
  grille now has a twin of its terminal on its far side (same link, prompt and reply: terminal 4
  for 1, terminal 5 for 2). Whatever the sides, a friend is next to a terminal, and a friend's
  prompt always opens. Two recoveries play it to the end; a control test without the twins stalls.
  This is now a rule above.
- **The cage shut on a pair (medium): fixed with a whole-team plate.** The heavy plate `q` needs W
  and is 6 wide (x 32-37), so a pair can only type the double terminal with everyone on the plate,
  and the plate's 0.15 s hold cannot carry a press to the cage 3 cells away. Signs « Tout le monde
  sur la plaque, » / « un pote sur la tête de Ruben »; Claude's unpowered bubble « Je n'ai plus de
  courant. Il manque quelqu'un sur la plaque ? ». The test keeps a control with need W-2.
- **The stack is not forced (low): accepted.** A friend beside Ruben on the plate's right half who
  hops straight up completes the pair: typing u 2-16 steps after take-off opens, 18 or more finds
  the plate unpowered (the hold is 18 steps). The terminals are 2 wide, so a friend against
  Ruben's side already overlaps them. A test pins the window.

Last skeptic (not refuted, low): no death is possible; the together window is ±1 s at 2-5
players; random play (1000 runs) left no link above 5.5 at rest. Left open: an idle team with
someone hanging in the chimney can be dragged off the ledge into the dip within 30-190 s after a
friend sends the platform back up mid-climb (they come to rest and can climb again); one random
run of 1000 bobs forever at amplitude 0.06 (the wall-bob class); beat 1's inversion demo is
optional (grille h starts open, only the sign « À toi, Ruben ! » asks for it).

**Left out: the third wave C level (coop09)** was refuted twice (see HANDOFF "M5 wave C"): its
single-use barbell still costs a full restart under ordinary hurried play.

### What the designer of La BU returned (critic fixes, M5 wave B, 2026-11-28)

All six critic findings were reproduced on the pre-fix map, then:

- **Early hit dropped the climber (high), fixed.** Shelf option `spareHeads` (`PROPS.shelfHeadroom`
  0.5): L2 and L3 never appear over a head, and a climber whose shelf went a moment before his jump
  (within the coyote time) still lands on the next one. The sign became « 3, 2, 1, saute ! » puis
  frappe: the hitter reacts to the jump. Windows (every size): L1->L2 -0.108 to +0.558 s; L2->L3
  -0.108 to +0.400 s at 2 players, +0.550 s from 3; swap round 1 -0.108 to +0.542..0.558 s.
  `coop07Bu.test.ts` pins hits at -0.1 to +0.375 s landing and -0.2 / +0.67 s failing.
- **Haul then untimed hit at 4-5 players (high), fixed.** A turnstile (gate `o`) and a latched mat
  (plate `t`, need W, `standing`, `latch`) keep the reading room 4 deep until the whole team has
  stood on the mat; the haul then stops at feet 6.38 (Ruben 6.55), under L3's top (5). With the
  turnstile removed the haul gets in at 4-5 players (the test keeps that control): the turnstile, not
  the rope, closes it.
- **Ruben in the pit, idle team dies (high), fixed.** The 14-deep catch pit and its planks became a
  dip one cell under the rim (floor top 12); idle team alive 30 s at 2-5 players. New recovery
  "Ruben misses L1".
- **Room hitter slid out through the mouth (high), fixed.** The room's switch moved from x 25 to 24,
  so every body that can hit it is clear of the mouth `m` (rule above). New recovery "the alcove walks
  off its floor".
- **Broken planks stalled the early-hit recovery (medium):** gone with the planks.
- **Beat 4 has no timing and no decision (low): kept** as a calm ending (4.2-4.3 s); its only rule is
  the deadly one, nobody hits once someone is on the footbridge.

Integration (wave B skeptic, not refuted, severity low): the alcove-first route (the first hit
untimed, only L2->L3 timed) wins at 2-5 players and is the sheet's accepted "first hit through the
alcove"; the rope partner's spot in beat 2 is more forgiving than the sheet says (Ruben anywhere
from x 24.7 to 26.2 at 2 players); random play (1200 runs) gave 0 deaths in beats 1-3 and no
endless bob (the slowest pose settles in about 20 s, sub-pixel after).

### What the designers of levels 2-4 returned (redesign for the wrapped rope, 2026-11-27)

- **Le Labo Réseau.** The critic's "beat 1 kills at 2 players when Ruben, in the slot, hesitates"
  was real: F0 hanging below the slot floor's end (centre 24.40) made Ruben's idle slide stop at
  exactly the point where he loses the floor (haul within 1.0 s: fine; 1.5 s or later: both die).
  Fixed by the fragile tile `f` across shaft A at row 14 (x 24-27, 4 below the slot's floor): the
  hanging friend rests on it (feet 14.00) so nobody slides, and it breaks under 2, so nobody towers
  from it and a team that falls in still dies. Row 15 was too low. Rejected: an undercut (the
  hauled friend jams under it), a plate-and-hatch on the floor's end (the mantle reads terrain
  only), a solid pit floor (a 3-tower climbs out at 4-5, and a fallen team is stuck), a crawl over
  the raised floor (spawns need two rows; F0 still got past Ruben in 378 of 648). The last stage's
  hauler starts once the last one hangs or stands below the floor; `patience` (four variants) and
  `coop02Patience.test.ts` win at 2-5 with 0 deaths, and die at 2 without the tile. The
  integration's skeptic then found an idle anchor whose friend does not lean in sliding off the lip
  itself (8 of 156 runs at 2 players, 4 at 3); fixed in the next fix round by a non-slip `grip`
  cell on the lip (0 of 156, and 0 in wider sweeps; see coop02.md, "Deadly moments"). Its first
  version stopped the slide with the anchor's centre over the cell, which left a friend leaning in
  hanging 0.1 above the slot's floor for ever and a friend swinging in the slot's mouth for 30 s
  and more; it now only stops the anchor from sliding off the lip (centre at most 0.3 past it).
- **L'Amphi.** The critic's "an idle bench sitter is dragged to the lip and one jump drops him
  through the trapdoor" was real (won in 15.4 s at 2 players). Fixed by gate m at the bench's end
  (x 33, row 9), inverted on the bench's link: shut (a step) while the bench holds W-1, open (a
  1-deep pit) otherwise; w is now 2 wide. Leaving the bench towards w, one stands on m and weighs
  nothing on the bench, and dropping in before w shuts would take about 12 c/s (run speed 7).
  Rejected: a solid step (the wrap round its face drags F0 off f), a still mover (a 0.6-high pocket
  under it). The bench has 2 seats; the bot solution seats with a queue, orders its exit line as it
  goes and passes the key forward in arrival order. New shortcut "the free friend drags his
  neighbour off the bench into the trapdoor"; with m removed it gets through at 2, 3 and 5. All 12
  shortcuts fail at every size. The integration's skeptic then found "Ruben hanging" from further
  left on the aisle at 4-5 players; closed by lowering the bench's ceiling to 2 cells (see
  coop03.md, shortcuts). Its own skeptic found the free friend holding the trapdoor (a gate)
  open from below; w is now a platform that slides under the bench and back, in one step. Open
  after the fix round: the leaver jumping off the bench while the others walk to its far end hangs
  from them over w's left half, and his weight re-arms the bench (3-5 players; up to 92 of 2100
  scripted runs, and the level is then won; see coop03.md, "Open").
- **La Salle de TP.** Finding 1 (a pit under the rail at 4-5 players buried Ruben under the
  tower): real, fixed. A 2-deep pit would still trap (the tower's top is 4 above it), so J's floor
  is a second "≥ 4" sensor `q` at M's height, the rail and the pit are gone (54 x 16), and the PC
  tower weighs 0 on plates; a tower pushed on into J stops against a body (at 14.19). New shortcut
  "a human tower in J beside the tower left one cell short" (fails at every size; with the J
  sensor off the top gets up at 4-5) and the first `recoveries` entry ("into J before the tower,
  and back out": 22.7 / 24.3 / 25.6 / 28.3 s). Side effect: the "tower one cell short" route now
  works at 4-5 too (accepted). Finding 2 (a friend alone on the bare PC tower with a buffered
  jump): real, accepted, because the tower's top and Ruben's head both give exactly 3.0 of rise and
  the grid cannot put the lip between them with 0.3 to spare. New shortcut "a friend alone on the
  bare PC tower" with a standing jump (best feet exactly at the lip, 9.000). Left open by the
  integration's skeptic: the duct skipped at 4-5 players by a rider at the corridor mouth, and
  Ruben's own buffered climb (accepted, numbers in coop04.md). Fix round: the duct skip (also a
  jump timed with the climber's from M's floor, at 3-5) is closed by a trap over the shaft, from 3
  players; second fix round: the trap is held open by a plate in the duct (someone waits there),
  not a terminal (the climber opened it and came back), and locked by the first one up.
