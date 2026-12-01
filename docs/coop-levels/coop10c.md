# coop10c · Soutenance 3/3 · La démo

> « Et maintenant… la démo. »

Files: `packages/shared/src/coop/levels/coop10c.ts` (the level), `packages/shared/src/coop/levels/coop10c.solution.ts`
(bot solution, `shortcuts`, `bigTeamShortcuts`, `recoveries`, `parts` for probes),
`packages/client/src/coop/coop10cRedesign.test.ts` (the numbers below). The old design is frozen in
`levels/legacy/coop10c*.ts` for `coop10cDemo.test.ts`. Check: `npx tsx packages/shared/scripts/check-coop-level.ts coop10c`.

## Idea

The campaign's finale: Ruben's revenge. Everything the semester taught, combined, then the jury's
terminal, where Ruben prompts and, for the first time, it works (`rubenOnly`: « Bravo Ruben, ça,
c'est un bon prompt. »). Winning it shows the campaign's end card (client, `CAMPAIGN_FINALE =
"coop10c"`, unchanged).

The thread of the level is Ruben's prompting. All semester his prompts did the opposite; here that
is a tool before it is a gag: his inverted, timed prompt puts the first spikes away (and only
half of them), his inverted prompts put the neons out (he is the logic's NOT), his inverted « Annule
la mise à jour » starts the update that clears his way on the stage, and the very same prompt typed
by a friend stops it again. Then, at the jury's terminal, a prompt that works as written, only once
the whole team has set the room up: projector on, Wi-Fi on, no update running (`power:
"projo&wifi&!maj"`), the friends in the control booth over his head, Ruben on the stage below.

Beats 1-3 are safe: the two new opening beats rehearse the climax without danger (« la générale »
splits the team across two floors tied through a grille, as the jury's booth will; « la répétition »
asks for the jury's own kind of condition, two weights and a NOT), then the staircase. Beats 4-7 rise
(each deadly in its own way), 8 is the climax and its last deadly run, right before the jury's
terminal.

Second pass (2026-12-01): the old warm-up (the airlock, the trap question) is gone; la générale and
la répétition take the top of the map, and the staircase stays as the level's only switch beat. Bot
time at 2 players went from 46 s to 82 s.

## Map

100 x 30. Rows are y (top 0), x left to right; "floor top 26" means feet at y 26. The team walks right
along the top floor, drops to the middle floor and walks left, drops down a shaft to floor 1 and walks
right, bounces up at the far right, walks back left along the upper corridor, climbs onto floor 2 and
walks left to the jury. Ruben spawns at the back of the line (`rubenSpawnsLeft`) and stays there all
level: every turn is a drop or a climb whose front goes first, so the rope order never folds.

```
          1111111111222222222233333333334444444444555555555566666666667777777777888888888899999999999
01234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890####################################################################################################  0
#########.......O...........................########################################################  1
#########.......O...........................########################################################  2
#########..GGGGGGGPPPPPHHHHHHHVV#EEEEEE#JMMM########################################################  3
#................Q..............#########...########################################################  4
#S...............Q..............#########...########################################################  5
#############NN#############RR###########...########################################################  6
#########################################...########################################################  7
#............................................#######################################################  8
#............................................#######################################################  9
#.....UU.....................................#######################################################  10
#...|.UU.............|y....................|.####################################...################  11
#LLLJ#####dd##########n##################tt######################################...################  12
#...#########################################..###......###.......###...............################  13
#...##..K....#oo.............vv...................CC.......BB........AA.........c...################  14
#...##.......#oo.............vv...................CC.......BB........AA.............################  15
#...##.......#ffffffpppppFFFFFFFFFFFFFFFFFhhh##ZZZ######YYY#######XXX############...################  16
#...##D......ejj......................uu.....##...######...#######...############.........zz....####  17
#...##D......ejj.....iiii.W....xxxxxx.uu.....##~~~######~~~#######~~~############.........zz....####  18
#...#######################################################################################.....####  19
#...###########################......s..............rr..........................................####  20
#...###########################.....................rr....kkkkkk......llllll....................####  21
#...###########################........4567bbbbbbbb######################################mmT########  22
#...###########################......23............#################################################  23
#....................................IIIIII........#################################################  24
#..................................................#################################################  25
###############################ggggg#######........#################################################  26
###########################################........#################################################  27
###########################################........#################################################  28
####################################################################################################  29
```

| Char | Thing | Where | Settings |
|---|---|---|---|
| `S` | spawn | x 1-5, floor top 6 (the corridor of the top floor) | Ruben at x 1, F0 rightmost |
| — | the corridor / the gallery | corridor x 1-31, floor top 6, 2 high (end wall x 32); gallery x 11-43, floor top 3, 2 high | the hole up at x 9-10 (5 high) |
| `G`, `H` | grilles (the gallery's floor) | G x 11-17, H x 23-29, row 3 | link `w`: solid until the whole team stands on E (behind it by then) |
| `N` / `O` | plate / gate | N x 13-14 (corridor floor), O x 16 (gallery) | N need 2, `latch`, link `ra` |
| `P` / `Q` | plate / gate | P x 18-22 (gallery floor), Q x 17 (corridor) | P need W-2 (every friend), `latch`, link `fb` |
| `R` / `V` | plate / cover | R x 28-29 (corridor floor), V x 30-31 (the far hole in the gallery) | R need 2, link `rc`; V a gate, `inverted` (solid while Ruben stands on R) |
| `E` / `M` | plate / cover | E x 33-38 (gallery), M x 41-43 over the drop | E need W, `standing`, `latch`, link `w`; M a gate on `w` |
| `J` | grip | (40, 3) over the drop, (4, 12) over the shaft | non-slip floor ends |
| `y` | crate, the projector | (22, 11), on its plate n; a crate stop at x 21 | need 2, weight 2 |
| `n`, `t`, `d` | plates | n x 22 (under the projector), t x 41-42 (where the drop lands; a crate stop at x 43), d x 10-11 | n need 1 (link `c2`), t need 1 (`b2`), d need 2 (`a2`) |
| `U` / `L` | terminal / trap | U x 6-7, rows 10-11; L x 1-3 over the shaft (x 1-3, down to floor 1) | « Ouvre la trappe », link `trappe`, set on, `power: "a2&b2&!c2"`, `keepOn`; L a gate on `trappe` |
| `g` | plate (minuterie) | x 31-35, floor top 26 (the approach) | need 2, `timer: 4`, link `rebours` |
| `I` | gate, `inverted` (the first step S1) | x 37-42, top 24 | link `rebours`: solid only while g runs |
| `s`, `2`-`7`, `b` | switch, shelves B | s (37, 20) over S1's left end; S2h x 37-38 top 23; S2 x 39-42 top 22; bridge x 43-50 top 22 | spareHeads; pit x 43-50 floor top 29 (7 under the tunnel) |
| `r` | terminal | x 52-53, rows 20-21 | « Sors les pics », link `pics`, set off, `timer: 6` |
| `k` / `l` | spikes (up) | k x 58-63, l x 70-75, row 21 (corridor 2 high) | k out unless `pics`; l out while `pics`; the island x 64-69 |
| `m` | plate (minuterie) | x 89-90, floor top 22 | need 2, `timer: 1.5`, link `ressort` |
| `T` | spring | (91, 22), in the floor of the bay (x 91-95, rows 17-21) | throws up to the slab (y 17) |
| `z` | saw 2x2 | x 90-91, rows 17-18: the upper corridor's mouth | link `ressort`, dx +6 (across the bay into its far wall) |
| — | upper corridor | x 84-90, floor top 19, 2 high | |
| — | shaft | x 81-83, floor top 19, open up to row 11; floor 2's lip at x 80 (top 16), a clean face under it | |
| `c` | saw | (80, 14), dx +3, period 3 | sweeps x 80.5-83.5 over the lip |
| `A`, `B`, `C` | terminals | A x 69-70, B x 59-60, C x 50-51 (floor 2, top 16) | « Allume le néon A/B/C », links `a`, `b`, `c`, set on |
| `X`, `Y`, `Z` | grilles as bridges (inverted) | X x 66-68, Y x 56-58, Z x 47-49, row 16; 2 high over each | X `a\|b`, Y `!a`, Z `c&!b`; deadly pit (`~` row 18) under each |
| `h` | fragile, `heavy` | x 42-44, row 16 (the booth's floor) | only Ruben's own weight breaks it |
| `f`, `F` | grilles (the booth's floor) | f x 14-19, F x 25-41, row 16 | link `demo`: solid until the demo |
| `p` | plate (toggle) | x 20-24, row 16 | need W-2 (every friend), `toggle`, link `wifi` |
| `W` | saw | (26, 18), on the stage | link `wifi`, dy -3 (up into the booth) |
| `u` | terminal | x 38-39, stage | « Annule la mise à jour », link `maj`, set off (Ruben's reply: « Mise à jour lancée ! Plus que 47 minutes. ») |
| `x` | spikes (up) | x 31-36, row 18 (the bugs) | out unless `maj` |
| `v` | terminal | x 29-30, booth (over the gap between the saw and the bugs) | « Annule la mise à jour », link `maj`, set off |
| `i` | spikes (up), clock | x 21-24, row 18 (under the wifi plate) | period 2.4, duty 0.35 |
| `o` | terminal | x 14-15, booth | « Allume le projo », link `projo`, set on, `timer: 4` |
| `j` | the jury's terminal | x 14-15, stage | « Lance la démo », link `demo`, set on, `power: "projo&wifi&!maj"`, `rubenOnly` |
| `e` | grille | x 13, rows 17-18 | link `demo` |
| `K` / `D` | key / door | K (8, 14) on the jury's desk; D x 6 | the key 4.25 over the floor: a 2-tower |

## Beats and the exact solution (bots)

Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). F0 walks in front,
Ruben at the back.

### 1. La générale (no death)

The top floor: a corridor (floor top 6, 2 high, where the team spawns) under a gallery (floor top 3, 2
high) whose floor is a grille, so the rope passes it: the climax's booth over its stage, rehearsed with
nothing that can kill. Sign « La générale : en haut, en bas ».

1. The hole up (x 9-10) is a train of towers: F0 climbs onto the head of the one behind him and jumps
   up into the gallery, then that one onto the next, ... the last friend onto Ruben, who stays below
   (at 2 players F0 on Ruben).
2. Ruben's latched plate N (need 2: a friend alone does nothing; sign « Ruben pèse lourd… ») opens the
   gallery's gate O for good.
3. Every friend on the latched plate P (need W-2) opens the corridor's gate Q for good; Ruben waits
   at it below them.
4. Ruben on his plate R holds the cover V over the far hole while the friends cross it; then he steps
   off, the hole opens (under whoever is still on it: he drops into the corridor), and the friends
   walk on, hauling Ruben up through it along the corridor's end wall.
5. The whole team standing on E (`standing`: someone still hanging below does not count; sign
   « Toute l'équipe ? ») latches the drop's cover M open, and the grilles behind them; down the drop.

The aha is the split: each floor opens the other's way, and Ruben's weight is the corridor's key.
At 2 players the rope keeps F0 within about 3.3 cells of Ruben horizontally (3 apart vertically), the
same constraint as on the stage later.

### 2. La répétition (no death)

The middle floor, going left. The trap L over the shaft opens from its terminal U « Ouvre la trappe »
only while "a2&b2&!c2": something on d (need 2, beside U), something on t (far right, where the drop
lands), nothing on n (where the projector y starts). Sign « Comme au jury : deux poids, et pas le
troisième ». t is 35 cells from U: no team reaches both. The aha: the projector (a crate, need 2) holds
t; it can only go right (a crate stop on its left), so the team jumps over it, Ruben (2) pushes it from
its left onto t, and everyone walks back left: Ruben's weight holds d, a friend prompts. Ruben's prompt
there is inverted, as all semester (« J'ai bien verrouillé la trappe. Vous êtes en sécurité. »): only
the jury's terminal will take his. The trap never shuts again (`keepOn`). Down the shaft, front first.

### 3. Le compte à rebours (no death)

Floor 1's corridor to the staircase, the level's only switch beat, now combined with a timer (third
pass: the old Les Partiels staircase, copied cell for cell and harmless, is gone). The first step S1
is a grille that is solid only while the minuterie g runs: something weighing 2 on it (Ruben, or two
friends) and 4 s after it is left. The switch s over S1's left end brings the second step and the
bridge (group B) when a head hits it from S1. Sign « Qui tient la minuterie ? ».

Ruben, at the back of the line, stands on g (it is 5 wide, so he reaches it at every size) while the
friends climb onto S1 one by one; then he leaves it and has 4 s to climb onto S1 under the switch and
jump: his head hits s and S2 appears under everyone's jump. The aha: the one who holds the timer must
also be up for the hit, so he goes last and the hit comes right after. If the minuterie runs out first,
S1 goes from under the team (a drop of 2 onto the floor) and the switch is out of reach from the floor
(a body's head reaches 22.1, the switch is at 21); they start again. The friends' jump forgives: from
0.45 s before Ruben's (2 players; 0.35 s from 3) to 0.4 s after it and more, since S1 holds and they can
jump again from it while the minuterie runs. Ruben hopping under s with the friends on the bridge
drops them into the floored pit (recovery).

### 4. Les pics (deadly)

The corridor (2 high) holds two strips of spikes 6 wide with an island (x 64-69) between them. The
terminal r « Sors les pics » is at the back of the line (Ruben's place). A friend's prompt changes
nothing (they are out already, « C'est fait. »). Ruben's, inverted, puts the first strip away for 6 s
(`timer`), « J'ai rangé les pics. Enfin, la moitié. »: the second strip is out exactly while the first
is away (`inverted`). The aha: get over the first strip, all onto the island, and wait there for
Claude's answer to run out; then the second strip goes and the first comes back behind. Whoever is
still on the first strip, or steps on the second one early, dies. Bots: 1.7-2.1 s from the prompt to
the island, then about 4 s of waiting. Sign: « Et quand Claude a fini ? ».

### 5. Le ressort (deadly)

At the end of the corridor, the minuterie m (2 cells, need 2), then the spring T in the floor of a tall
bay. The spring throws whoever steps on it up to the slab (head at y 17); steering left he lands in the
upper corridor (top 19, 3 up), which goes back left. Its mouth is shut by the saw z (2x2, right in the
spring's throw and down to the corridor's floor) unless m runs: while m carries 2 and 1.5 s after,
z slides right into the bay. The aha: 2 is Ruben, or two friends (sign « Ruben pèse lourd… »). In rope order,
the two in front stand on m; the front one steps onto the spring and is thrown up while the next one
and the one after hold m; and so on; Ruben, last, holds it alone and goes up himself within its 1.5 s.
The front friend arriving alone on m (weight 1) and stepping on the spring dies on the saw. The
landers move left as they arrive, so the line arrives in the upper corridor in rope order, F0 in front.

### 6. La montée (deadly)

The upper corridor ends at the shaft; floor 2 is 3 up, over a clean face (the corridor enters the shaft
from the right, never under the lip). The 10a train: F0 against the face climbs onto the head of the
one behind him (Ruben at 2 players), jumps up onto floor 2 and walks on, hauling the next, who hauls the
next, Ruben last. A saw sweeps over the lip on the clock (period 3 s): F0's jump must leave when it is at
the far end. Window (sweep of the jump's start every 0.1 s): about 1.0 s per 3 s cycle at 2, 3 and 5
players. The hauled bodies come over the lip under the saw's path.

### 7. Le tableau électrique (deadly)

(Called « Les néons » until the fix round: La BU uses that name for another mechanic.)

Floor 2, three deadly gaps 3 wide (2 high over them: no jump crosses), each bridged by a grille on a
logic expression of three neons (signs « A ou B », « pas A », « C et pas B »): X `a|b`, Y `!a`, Z `c&!b`.
A friend's « Allume le néon … » lights it; Ruben's, inverted, puts it out (« J'ai éteint le néon A.
Ambiance tamisée. »): Ruben is the NOT. The solution:

1. F0 lights A at A (side 0): X appears. Everyone over X.
2. F0 lights B (side 1). Ruben goes back over X to A (his neighbour waits at side 1's edge) and puts A
   out: Y appears, X holds on B. Everyone over X and Y.
3. F0 lights C (side 2). Ruben goes back over Y to B and puts B out: Z appears (X goes, behind). Everyone
   over Z into the booth.

The two returns are natural: Ruben is at the back of the line, nearest to the terminal behind. Putting A
out before B is lit takes X away with Ruben still on side 0: a friend lights B and X is back (recovery).
Nobody can stand on a gap when a bridge goes except by a press, so the deaths are the presses made with
someone on a bridge, and walks onto a missing one.

### 8. La démo (deadly; the climax)

The friends walk on over the hatch h into the booth (la régie, 2 high, its floor a grille: the rope
passes it); it only breaks under Ruben's own weight, and he drops onto the stage below (l'estrade, 2
high). From here the friends are over Ruben's head and the rope goes through the grille (3 apart, so at
2 players F0 stays within about 3.3 cells of Ruben horizontally). Sign: « La démo : projo, Wi-Fi, pas de
mise à jour ».

1. Ruben's « Annule la mise à jour » (u), inverted: the update starts (« Plus que 47 minutes. ») and the
   bugs x go. He crosses them to the saw W.
2. A friend's « Annule la mise à jour » (v, over the gap between the bugs and the saw) stops it: the
   bugs come back out, behind Ruben. A friend who cancels while Ruben is on them kills him (the
   communication moment: « T'es passé ? »). A cancel while Ruben is still right of them is undone by
   his own prompt again (only possible from 3-4 players, the rope stretched: at 2 it keeps F0 over him).
3. Every friend onto the wifi plate p (toggle, need W-2: all the friends, Ruben is below): the Wi-Fi
   comes on and the saw rises from the stage into the booth, on the friends' column... behind them,
   since the plate is left of it and needs every one of them. Because its need is every friend, a
   friend who hops on it is a new arrival when he lands: it flips back, the saw comes down (on Ruben if
   he is under it). Forgetting step 2 before step 3 leaves v behind the risen saw: one hop brings the
   saw down (Ruben waits right of it), back to v, cancel, all back on the plate (recovery).
4. Ruben passes under the risen saw to the safe cell before the clock spikes i, and runs them as they
   go in (they are out for the first 0.35 of a 2.4 s cycle). Window: start from 0.35 to 0.65 of the
   cycle, about 0.85 s, at 2-5 players, with the friends following above (they must: the rope).
5. F0's « Allume le projo » (o, right over j, `timer: 4`), and Ruben's « Lance la démo »: not inverted,
   « Bravo Ruben, ça, c'est un bon prompt. ». A friend's prompt at j is refused; Ruben's without the
   three conditions finds no power.

The demo opens the booth's floor (the friends drop onto the stage; the clock spikes are under the wifi
plate, which stays, so nobody drops onto them) and the exit grille e. The key on the jury's desk: F0 by
the door climbs onto Ruben under the desk and hops for it; the door, everyone in.

### Bot times (checker)

| Players | Total | 1 générale | 2 répétition | 3 compte à rebours (with the shaft) | 4 pics | 5 ressort | 6 montée | 7 tableau | 8 démo |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 84.6 s | 9.7 s | 19.0 s | 13.4 s | 8.8 s | 6.2 s | 7.9 s | 7.5 s | 12.1 s |
| 3 | 84.5 s | 11.3 s | 19.0 s | 13.0 s | 8.6 s | 6.9 s | 7.7 s | 6.8 s | 11.0 s |
| 4 | 91.8 s | 13.1 s | 18.7 s | 15.9 s | 8.5 s | 7.6 s | 10.5 s | 6.4 s | 11.1 s |
| 5 | 96.6 s | 14.6 s | 19.1 s | 17.4 s | 8.3 s | 8.3 s | 11.1 s | 5.8 s | 12.0 s |

(The walks between beats are counted in the beat they lead to.) `paced()`: x1.5 124-144 s, x2 164-188 s,
x2.5 206-238 s, x3 248-287 s (with « Sors les pics » at 6 s the x3 pause no longer lets Claude's answer
run out on the team). The bots know every answer and read nothing: no sign, no Claude bubble, no neon
logic.

## Variants by team size

None in the map. The sizes differ by the rope: the friends' line in the booth is 1 to 4 bodies long and
only Ruben's neighbour is tied to him (the other friends are free to be further left: at the end F0 is at
the projo, the others to his right, not over Ruben); the minuterie relay has 1 to 4 pairs; the wifi
plate is 5 wide for up to 4 friends. In la générale the train up the hole has 1 to 4 towers and the
friends' plate P is 5 wide; the last plate E is 6 wide for the whole team.

## Shortcuts closed (`shortcuts`, all fail in their ATTEMPT at 2-5 players)

| Shortcut | Why it fails |
|---|---|
| the countdown after the minuterie ran out | S1 is gone; from the floor no head reaches the switch |
| a tower under the switch instead of the minuterie (Ruben's neighbour on Ruben, nobody on g) | the top's head reaches 21.2, the switch is at 21 |
| a jump from S1 straight to the tunnel | 8 cells and 2 up |
| a 2-tower on S1 to the tunnel | the roof over S1 caps the top's jump |
| a tower in the pit to the tunnel (4-tower walked to the far wall) | 7 deep: the top tops out short (old probes) |
| the gallery without Ruben's plate | the gallery's gate O is shut |
| the corridor without the friends' plate | the corridor's gate Q is shut |
| a jump over the far hole | 2 wide, the gallery 2 high: F0 drops into the corridor |
| the drop without everyone on the last plate | E latches only with the whole team standing on it |
| the trap with the projector on its plate | n is not empty and t is: no power |
| the trap without Ruben on d | nothing weighs 2 on d: no power |
| a friend prompts « Sors les pics » | they are out already; F0 dies on them |
| a jump over the first strip | 6 wide in a corridor 2 high |
| over both strips without waiting | the second strip is out while the first is away |
| the spring with one friend on the minuterie | 1 of 2: the saw stays, F0 dies in the throw |
| a lone jump onto floor 2 | 3 up |
| a jump over a neon gap | 3 wide, 2 high over it |
| the neons without B | Ruben's A out takes X with it; he walks into the pit |
| over Z with B still lit | Z is "C and not B" |
| over the bugs without the update | they are out |
| under the saw without the Wi-Fi | it sits on the stage |
| the demo during the update | `!maj`: no power |
| the demo without the projo | no power |
| a jump for the key on the desk | 0.35 short: a 2-tower on Ruben |

`bigTeamShortcuts` (3-5 players, played by `coop10cRedesign.test.ts`): "the Wi-Fi with a friend missing"
(one friend behind the saw's column, the others on the plate): W-2 is every friend, it does not flip;
"a 3-tower under the switch instead of the minuterie" (4-5 players): the bots' top does not hit it and
nobody gets onto S2 (its margin was not measured).

Closed by geometry and pinned in `coop10cRedesign.test.ts`: slipping into the upper corridor under the
saw (z is 2x2: a body standing anywhere in the mouth, feet on the corridor's floor, touches it).

### Accepted

- La générale: from 3 players two friends may come back down the first hole and press N themselves
  (need 2), then tower back up; Ruben is then not needed for O. It costs them a climb.

- Le ressort: with the minuterie held, a 2-tower beside the spring (the base on m, Ruben at 2 players)
  lets its top jump into the upper corridor instead of the spring; the minuterie is still the beat.
- La montée: the 2-tower is the beat; nothing above floor 2 to skip to.
- La démo: the friends may switch the Wi-Fi on before Ruben arrives; then v is behind the risen saw and
  they must bring it down and up again (recovery "the Wi-Fi before the cancel").

## Recoveries (`recoveries`, all finish at 2-5 players)

| Mistake | The way back |
|---|---|
| a friend drops back through the first hole | the train starts again for him, on Ruben's head |
| a friend drops through the far hole (Ruben steps off his plate too early) | he climbs onto Ruben's head under the hole and jumps back up |
| a late jumper at the countdown | Ruben jumps again under s; the countdown starts over |
| Ruben hops under the switch with the friends on the bridge | they drop into the floored pit; out, and the staircase again |
| Claude's answer runs out before the strip | Ruben prompts again |
| Ruben puts A out before B is lit | X goes with him on side 0; F0 lights B, X is back |
| a friend drops through the hatch's hole | he climbs onto Ruben's head under the hole and jumps back into the booth |
| the Wi-Fi switched off again (a friend hops on the plate) | the saw comes down in front of Ruben; he hops again |
| the Wi-Fi before the cancel | one hop brings the saw down, back to v, cancel, all back onto the plate |
| the projo runs out | Ruben's prompt finds no power; F0 prompts the projo again |

## Deadly moments (7)

1. Les pics: a body on the first strip when Claude's answer runs out, or on the second before.
2. Le ressort: the spring without 2 on the minuterie (the saw in the throw), or the minuterie left too
   long. (Fix round: the saw now parks inside the bay's far wall, x 96-97; before, at x 93-94, it was
   where a thrown friend drifts if he keeps holding right 0.3 s after takeoff, and it killed him. The
   review's sweep, re-run in the test, now lands him at every hold.)
3. La montée: F0's jump into the clock saw.
4. Le tableau électrique: walking onto a missing bridge, or a press that takes a bridge from under someone.
5. La démo: the bugs (Ruben on them when a friend cancels the update, or walking on them without it).
6. La démo: the wifi saw (it rises into the booth on the friends' column; a hop on the plate brings it
   down onto the stage, on Ruben if he is under it).
7. La démo: the clock spikes, Ruben's last run before the jury's terminal.

## Ruben's moments

He is in every beat: the base of the towers up the first hole, the corridor's keys (his plates N and
R) and the haul through the far hole, the weight on d (his prompt there is still inverted), the
countdown's switch, « Sors les pics »,
holding the minuterie alone at the end of the relay, the base of the train at 2 players, both returns of
the tableau électrique (the NOT), the hatch, his update, his run on the stage, and the jury's terminal.

## Communication moments

« Ruben, sur ta plaque ! » / « Tout le monde sur la plaque ! » across the two floors of la générale, and
« Descends, je te remonte ! » at the far hole; « Le projo à droite, Ruben à gauche ! »; the countdown;
« Attendez la fin ! » on the island; the relay on the minuterie (« À deux ! »); « Maintenant
! » for the saw over the shaft; « Ruben, éteins A ! »; on the stage « T'es passé ? J'annule. », « Tout le
monde sur le Wi-Fi, et on ne saute pas ! », « Suis-moi ! » over the clock spikes, and « Projo… Vas-y ! ».

## Probes

- Idle: the solution played up to each of its phases (52-64 poses), then 30 s with nobody touching
  anything, at 2-5 players: no death, and no body still moving at the end (more than 0.001 per step).
  Also cut inside the haul through the far hole, the drop to the middle floor, the push and the
  shaft down to floor 1 (0.3-6 s in, then 30 s idle). The shaft first failed: an idle anchor slid in
  after the friend hanging there and both stayed in the air for good, the rope still wrapped round
  the lip (an endless fall in place). Non-slip ends (`grip`) over the shaft and over the drop fixed
  it: 0 flagged at 2-5 players.
- Windows: the countdown, the montée's jump, the clock spikes (numbers above).
- Rope at 2 players: every pose of the climax keeps F0 within reach of Ruben (3 apart vertically); the
  wifi plate's right end and the saw's column leave 1.2 cells between F0 and the rising saw. An earlier
  map with a 2x2 saw beside the plate killed F0 hopping there (the rope pulled him into it).
- Who can reach v: the friend at v is within reach of Ruben on the bugs at every size (the deadly
  cancel); a cancel with Ruben still right of the bugs needs 3 players and a stretched rope (4 easily).
- With Ruben at the jury's terminal, the friends cannot all stand on the wifi plate from 3 players (the
  rope): switching the Wi-Fi off behind him needs Ruben to come back over the clock spikes.

## Fix round (2026-12-01)

- Signs moved off the plates' rows (five were drawn under a plate) and below the top HUD; both weight
  hints now read « Ruben pèse lourd… »; « Comme au jury… » became « Deux oui, un non »; the
  staircase's signs moved under its floor; « La montée » moved off the HUD's row. Checked on
  screenshots of this worktree's build, and pinned in the test (no sign over a plate on its row, none
  above y 2, no « pèse 2 »).
- The copied countdown staircase became Le compte à rebours (above).
- « Les néons » renamed « Le tableau électrique ».
- The minuterie's saw parks in the bay's far wall (dx 6), out of the throw's drift.
- Stale comments fixed (the trap's "a2&b2&!c2", beat 8's coordinates for v and the wifi plate, the
  gallery's and the upper corridor's extents).
- Human pace: the test plays the solution at `paced(1.5)` at 2 and 5 players.
- Not done (optional): La montée is still the train under a clock saw.

## Open

- Bot time: 85-97 s at 2-5 players (46-51 s before the second pass), still under the 100-150 s the brief
  asks at 2-4 players. Under `coopLevels.test.ts`'s 150 s cap.
- A friend arriving alone on the minuterie and stepping on the spring dies at the first try of most
  teams (the sign under the minuterie says « Ruben pèse lourd… »; the plate shows 0/2).
- Not probed: random play, wall bobs beyond the idle probes, the tallest towers in the bay (it is reached
  only through the minuterie and its only exit is the saw's mouth).
