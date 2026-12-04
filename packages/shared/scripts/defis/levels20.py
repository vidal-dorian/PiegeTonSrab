"""
The twenty long challenges (« Les Défis »), as recipes of course sections (course.py):
python3 packages/shared/scripts/defis/levels20.py 01 07 ... (none: all) writes defiNN.ts and
defiNN.solution.ts; then check them (docs/coop-levels/defis.md).
"""
import sys
from course import fit

L = {}


def level(nn, name, quote, tags, about):
    def deco(f):
        L[nn] = (f, name, quote, tags, about)
        return f
    return deco


def run(c, pats, n, dark=(), first=""):
    """n segments cycling through the patterns, a flag after each but the last; `dark`: the segments in the dark."""
    for k in range(n):
        x = c.x
        p = pats[k % len(pats)]
        c.do((first + " " + p) if k == 0 and first else p)
        if k in dark:
            c.dark_from(x, c.x)
        if k < n - 1:
            c.do("flag")


@level("01", "Le Hall", "On commence doucement… ou pas.", "→ horizontal · plaques · pics A/B · caisses",
       "A long hall: timed plates and their gates, blocks swapping the A/B spikes, crates only Ruben\npushes alone, saw ditches. A flag after each stretch.")
def d01(c):
    c.start()
    run(c, ["ditch plate_gate:2 ditch block ditch crate",
            "ditch plate_gate:3 block ditch crate ditch",
            "block ditch plate_gate:2 ditch crate block"], 6)
    c.finish()


@level("02", "La Cage d'escalier", "L'ascenseur est en panne, évidemment.", "↗ montée · grilles · courte échelle · effondrement",
       "Floor after floor: columns of grilles, walls climbed with Ruben as the base, floors that\ncrumble over acid, steps. A flag on each landing.")
def d02(c):
    c.start()
    run(c, ["ditch wall crumble column ditch step:2",
            "crumble wall ditch column step:2 crumble",
            "wall ditch column crumble step:2 wall"], 6, first="ditch crumble sc_crumble")
    c.finish()


@level("03", "Le Couloir noir", "Qui a coupé la lumière ?", "→ horizontal · noir · plaques minutées · tapis",
       "Long stretches in the dark: timed plates, belts pulling back into saws, saw ditches. Lit\nrooms between them with the flags.")
def d03(c):
    c.start()
    run(c, ["ditch belt plate_gate:2 ditch belt ditch plate_gate:3 belt",
            "belt ditch ditch plate_gate:2 belt belt ditch plate_gate:3",
            "ditch belt plate_gate:2 belt ditch belt plate_gate:3 ditch"], 6, dark=range(6))
    c.finish()


@level("04", "Le Monte-charge", "Tout le monde dans l'ascenseur, vite !", "↗ montée · acide · monte-charges · balançoires",
       "Lifts that go up only with the whole team on them, seesaws and walls in between, the acid\nrising from below. A flag on each landing.")
def d04(c):
    c.start()
    c.rising(0.25)
    run(c, ["ditch lift seesaw ditch wall",
            "lift seesaw ditch lift ditch",
            "wall seesaw lift ditch seesaw"], 7, first="ditch lift sc_lift")
    c.acid["top"] = c.Y + 2
    c.finish()


@level("05", "La Bascule", "Ça penche, ça penche…", "→ horizontal · mur · balançoires · pics A/B",
       "Seesaws over pits, blocks and their A/B spikes, walls climbed with Ruben as the base, the\nwall coming. A flag after each stretch.")
def d05(c):
    c.start()
    c.chase(1.6)
    run(c, ["seesaw ditch block seesaw wall seesaw",
            "block seesaw seesaw ditch wall block",
            "seesaw block seesaw wall seesaw ditch"], 7)
    c.finish()


@level("06", "Le Puits", "J'ai fait tomber la clé dans le puits…", "↓ ↑ descente puis montée · effondrement · grilles · noir",
       "Down the well, drop after drop, onto floors that crumble; the bottom in the dark; back up\ncolumns of grilles and walls. A flag on each landing.")
def d06(c):
    c.start()
    run(c, ["drop:3 crumble drop:3 ditch drop:3 crumble drop:3",
            "crumble drop:3 ditch crumble drop:3 crumble drop:2",
            "crumble ditch crumble drop:2 crumble ditch crumble",
            "crumble ditch belt crumble ditch crumble belt",
            "column ditch wall column crumble",
            "column wall ditch column crumble",
            "wall column ditch column"], 7, dark=(2, 3), first="crumble sc_crumble")
    c.finish()


@level("07", "Les Caisses", "Ruben, tu es le seul à pouvoir pousser ça.", "→ horizontal · caisses · sol fragile · tapis",
       "Crates only Ruben pushes alone, fragile floors that hold a friend but never him, belts into\nsaws. A flag after each stretch.")
def d07(c):
    c.start()
    run(c, ["crate fragile belt crate ditch fragile",
            "belt crate fragile ditch belt crate",
            "fragile belt crate ditch fragile belt"], 6, first="fragile sc_fragile")
    c.finish()


@level("08", "La Cheminée", "Ça sent le brûlé en bas…", "↗ montée · acide · pics A/B · grilles · plaques",
       "Up a chimney: blocks swapping the spikes, columns of grilles, timed plates, walls, with the\nacid under the team. A flag on each landing.")
def d08(c):
    c.start()
    c.rising(0.22)
    run(c, ["block column plate_gate:2 wall block",
            "column block plate_gate:3 column",
            "block wall column plate_gate:2 block"], 6)
    c.acid["top"] = c.Y + 2
    c.finish()


@level("09", "La Balance", "Tout le monde sur le plateau, on descend !", "↘ ↗ · balances · pics A/B · terminal · noir",
       "Balances that go down only with everyone on them, blocks and A/B spikes in the dark, Ruben's\n« Ferme la grille » that opens the gate, and columns of grilles back up. A flag after each\nstretch.")
def d09(c):
    c.start()
    run(c, ["balance block terminal:R balance ditch",
            "block balance terminal:R block balance ditch",
            "column terminal:R balance block column",
            "balance block terminal:R column ditch"], 6, dark=(1, 4),
        first="balance sc_balance terminal:R sc_terminal")
    c.finish()


@level("10", "Sprint", "Le mur arrive. Courez !", "→ horizontal marathon · mur · effondrement · scies · drapeaux",
       "A marathon of five minutes ahead of the wall: saw ditches, crumbling floors crossed bunched\nup, belts, seesaws, walls and steps. A flag every thirty seconds or so.")
def d10(c):
    c.start()
    c.chase(1.9)
    run(c, ["ditch crumble ditch belt wall ditch seesaw crumble step:2 ditch drop:2",
            "crumble ditch seesaw belt ditch wall crumble ditch step:2 belt drop:2"], 10, first="crumble sc_crumble")
    c.finish()


@level("11", "Terminaux fous", "Claude, ouvre la grille. — Bien sûr, je la ferme !", "→ horizontal · mur · terminaux · tapis",
       "Terminals: two used together (« 3, 2, 1, on tape ! »), Ruben's prompts that do the\nopposite, a friend's that do what they say; belts into saws; the wall coming. A flag after\neach stretch.")
def d11(c):
    c.start()
    c.chase(1.8)
    run(c, ["duo belt terminal:R ditch terminal:F belt duo",
            "belt terminal:R duo ditch belt terminal:F",
            "duo belt ditch terminal:R belt duo",
            "terminal:F belt duo terminal:R ditch belt"], 8, first="terminal:R sc_terminal")
    c.finish()


@level("12", "Le Grand Huit", "Accrochez-vous, ça bouge !", "→ ↗ · nacelles · balanciers · monte-charges · effondrement",
       "Ferries under saws, swinging platforms over acid, lifts for the whole team, floors that\ncrumble. A flag after each ride.")
def d12(c):
    c.start()
    run(c, ["ferry crumble lift swing",
            "crumble ferry swing lift",
            "swing crumble lift ferry",
            "lift crumble swing ditch"], 5)
    c.finish()


@level("13", "Panne de courant", "Qui a éteint la lumière ?", "→ horizontal · noir total · courant · ponts · pics A/B",
       "Everything in the dark: terminals that need Ruben's weight on their plate for power, bridges\nof light held by a timed plate, blocks and A/B spikes. A flag after each stretch.")
def d13(c):
    c.start()
    run(c, ["powered bridge block ditch powered",
            "bridge block powered ditch bridge",
            "block powered bridge ditch block"], 8, first="bridge sc_bridge")
    c.finish()
    c.dark_from(12, c.x - 10)


@level("14", "La Tour", "On monte, on monte… et l'acide aussi.", "↗ vertical marathon · acide · courte échelle · grilles · noir",
       "A marathon of five minutes up a tower: walls with Ruben as the base, columns of grilles,\nlifts, steps and crumbling floors, the acid rising all along. A flag every forty seconds or so,\nthe upper floors in the dark.")
def d14(c):
    c.start()
    c.rising(0.3)
    run(c, ["wall ditch column crumble step:2 lift ditch wall step:2",
            "column crumble wall step:2 ditch lift column step:2"], 8, dark=(5, 6, 7), first="crumble sc_crumble")
    c.acid["top"] = c.Y + 2
    c.finish()


@level("15", "Sol fragile", "Ruben, tu marches où on te dit.", "→ horizontal · mur · sol fragile · tapis · balançoires",
       "Fragile floors only Ruben breaks, belts, seesaws and walls, the wall coming. A flag after\neach stretch.")
def d15(c):
    c.start()
    c.chase(1.5)
    run(c, ["fragile belt seesaw fragile wall belt",
            "seesaw fragile belt fragile wall seesaw",
            "belt fragile seesaw wall fragile belt"], 7, first="fragile sc_fragile")
    c.finish()


@level("16", "Les Balanciers", "Tout le monde à bord… maintenant !", "→ horizontal · balanciers · pics A/B · noir",
       "Swinging platforms over acid, boarded all at once and left together, blocks and A/B spikes,\nwalls; the middle part in the dark. A flag after each stretch.")
def d16(c):
    c.start()
    run(c, ["swing block wall swing ditch",
            "block swing block ditch swing",
            "swing wall block swing",
            "block swing ditch block swing"], 5, dark=(1, 2))
    c.finish()


@level("17", "Les Grilles", "La grille se referme derrière vous. Et devant aussi.", "→ horizontal · mur rapide · plaques minutées · scies",
       "Gate after gate, each opened by a timed plate left behind (Ruben alone, or Ruben and a\nfriend), saw ditches and belts between them, a fast wall. A flag after each stretch.")
def d17(c):
    c.start()
    c.chase(2.6)
    run(c, ["plate_gate:2 ditch plate_gate:3 belt plate_gate:2 ditch plate_gate:3",
            "plate_gate:3 belt plate_gate:2 ditch plate_gate:3 belt",
            "plate_gate:2 ditch plate_gate:3 plate_gate:2 belt"], 7, first="crumble sc_crumble")
    c.finish()


@level("18", "Le Tunnel à pics", "Baissez la tête. Ne sautez pas.", "→ horizontal · mur · tunnels · effondrement · noir",
       "Low tunnels under spikes (no jumping), tunnels with a crumbling floor, belts, saw ditches,\nthe wall coming, the last tunnels in the dark. A flag after each stretch.")
def d18(c):
    c.start()
    c.chase(2.0)
    run(c, ["tunnel ditch tunnel_crumble belt tunnel ditch",
            "tunnel_crumble tunnel belt ditch tunnel tunnel_crumble",
            "tunnel ditch tunnel_crumble belt tunnel"], 7, dark=(4, 5, 6), first="tunnel sc_tunnel")
    c.finish()


@level("19", "L'Ascension", "Ça monte. Vous aussi, vite.", "↗ montée · acide rapide · grilles · monte-charges",
       "Columns of grilles and lifts for the whole team, crumbling floors and walls, fast acid. The\nupper part in the dark. A flag on each landing.")
def d19(c):
    c.start()
    c.rising(0.45)
    run(c, ["column lift crumble column wall",
            "lift column crumble lift column",
            "column wall lift crumble column"], 5, dark=(3, 4), first="lift sc_lift")
    c.acid["top"] = c.Y + 2
    c.finish()


@level("20", "L'Examen final", "Tout ce que vous avez appris. En même temps.", "→ ↗ marathon · mur + acide · tout",
       "The final exam, a marathon of five minutes: every section of the other challenges, the wall\nbehind and the acid below. A flag every forty seconds or so, every other stretch in the dark.")
def d20(c):
    c.start()
    c.chase(1.5)
    c.rising(0.14)
    run(c, ["plate_gate:2 block crate column crumble ditch",
            "fragile belt wall lift seesaw terminal:R",
            "duo tunnel tunnel_crumble column swing",
            "powered bridge balance ditch wall column",
            "ferry crumble lift block belt fragile",
            "terminal:F crate wall column plate_gate:3 seesaw",
            "tunnel block lift crumble duo wall",
            "column swing block terminal:R crumble wall",
            "bridge crate fragile lift ditch block",
            "balance column belt duo crumble wall"], 10, dark=(1, 3, 5, 7, 9), first="terminal:R sc_terminal")
    c.acid["top"] = c.Y + 2
    c.finish()


if __name__ == "__main__":
    for nn in sys.argv[1:] or sorted(L):
        f, name, quote, tags, about = L[nn]
        c = fit(f, nn, name, quote, tags, about)
        W = c.write()
        print(nn, f"{W} x {c.H}", c.section, "sections", len(c.shortcuts), "shortcuts")
