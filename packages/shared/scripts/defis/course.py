"""
A challenge as a course of sections, left to right (Ruben in front). Builds the rows, the legend,
the signs and the bot solution together, so that the two always match.

c = Course(id, name, quote, tags, H=..., Y=...)   # Y: the start floor's top row
c.flat(8); c.ditch(); c.plate_gate(...); ...; c.finish()
c.write()  -> defiNN.ts and defiNN.solution.ts

fit(recipe, ...) builds a recipe on a grid just tall enough for it. The twenty challenges' recipes
are in levels20.py: python3 packages/shared/scripts/defis/levels20.py [01 02 ...]. The bot pieces
each section emits are in packages/shared/src/coop/levels/defiCourse.ts.
"""
import json
import os

HEAD = 8  # headroom over a floor, rows
LEVELS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../src/coop/levels")

POOL = [c for c in "abcdefghijklmnopqrstuvwxyzABCEFGHIJLMNOPQRUVWXYZ0123456789"] + \
    [c for c in "αβγδεζηθικλμνξοπρστυφχψωΓΔΘΛΞΠΣΦΨΩабвгдежзийклмнопрстуфхцчшщэюяБГДЖЗИЛПФЦЧШЩЭЮЯ"]


def ts(v):
    """A Python value as TS source."""
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        r = round(v, 3)
        return str(int(r)) if r == int(r) else str(r)
    if isinstance(v, str):
        return json.dumps(v, ensure_ascii=False)
    if isinstance(v, list):
        return "[" + ", ".join(ts(x) for x in v) + "]"
    if isinstance(v, dict):
        key = lambda k: k if k.isidentifier() else json.dumps(k)
        return "{ " + ", ".join(f"{key(k)}: {ts(x)}" for k, x in v.items()) + " }"
    if isinstance(v, Raw):
        return v.s
    raise TypeError(v)


class Raw:
    def __init__(self, s):
        self.s = s


class Course:
    def __init__(self, nn, name, quote, tags, H, Y, about=""):
        self.nn, self.name, self.quote, self.tags, self.about = nn, name, quote, tags, about
        self.H = H
        self.Y = Y
        self.x = 1
        self.cols = []  # columns of cells, each a list of H chars
        self.legend = {}
        self.signs = []
        self.dark = []
        self.lamps = []
        self.phases = []  # TS expressions, each a Phase or a spread of Phase[]
        self.pool = list(POOL)
        self.active = "A"
        self.flags = 0
        self.pending = None  # a dash owed
        self.stagger = None
        self.lastHazard = 0
        self.deadline = None
        self.acid = None
        self.beats = []
        self.section = 0
        self.shortcuts = []
        self.ensure(1)
        for y in range(H):
            self.set(0, y, "#")

    # --- cells --------------------------------------------------------------------------------
    def ensure(self, x):
        while len(self.cols) <= x:
            self.cols.append(["#"] * self.H)

    def set(self, x, y, c):
        self.ensure(x)
        self.cols[x][y] = c

    def get(self, x, y):
        self.ensure(x)
        return self.cols[x][y]

    def fill(self, x, y, w, h, c):
        for xx in range(x, x + w):
            for yy in range(y, y + h):
                self.set(xx, yy, c)

    def carve(self, x, w, Y=None, head=HEAD):
        Y = self.Y if Y is None else Y
        self.fill(x, Y - head, w, head, ".")

    def char(self, d):
        c = self.pool.pop(0)
        self.legend[c] = d
        return c

    def sign(self, x, y, text, print_=False):
        s = {"x": x, "y": y, "text": text}
        if print_:
            s["print"] = True
        self.signs.append(s)

    def beat(self, text):
        self.beats.append(text)

    # --- phases -------------------------------------------------------------------------------
    def label(self, what):
        self.section += 1
        return f"{self.section}. {what}"

    def owe(self, past, stagger=None):
        """A stretch the team runs through: a dash is owed, at least past `past`."""
        self.lastHazard = max(self.lastHazard, past)
        self.pending = True
        if stagger is not None:
            self.stagger = stagger if self.stagger is None else min(self.stagger, stagger)

    def settle(self, frontX, what="on"):
        """Pay the owed dash: everyone runs to a line with Ruben at frontX."""
        if self.pending:
            past = max(self.lastHazard, frontX - 4.6)
            st = "" if self.stagger is None else f", {{ stagger: {ts(self.stagger)} }}"
            self.phases.append(f'dash({ts(self.label(what))}, n, {ts(frontX)}, {ts(past)}{st})')
            self.phases.append(f'lineUp({ts(self.label("Ruben in front"))}, {ts(frontX)}, {{ tol: 0.3 }})')
            self.pending = None
            self.stagger = None
        self.lastHazard = 0

    def add(self, expr, spread=False):
        self.phases.append(("..." if spread else "") + expr)

    # --- sections ----------------------------------------------------------------------------
    def start(self, w=9):
        self.carve(self.x, w)
        self.set(self.x + 1, self.Y - 1, "S")
        self.x += w

    def flat(self, w):
        self.carve(self.x, w)
        self.x += w

    def ditch(self, w=2):
        """A ditch with saws at its bottom, jumped."""
        self.flat(3)
        self.carve(self.x, w)
        self.fill(self.x, self.Y, w, 1, ".")
        self.fill(self.x, self.Y + 1, w, 1, "*")
        self.x += w
        self.owe(self.x + 0.6)
        self.flat(3)

    def crumble(self, w=6, delay=2.0):
        """A floor that gives way over acid: across bunched up."""
        self.flat(5)
        self.settle(self.x - 1.0, "bunched up before the crumbling floor")
        c = self.char(Raw(f'{{ kind: "crumble", delay: {ts(delay)}, back: 2.5 }}'))
        self.carve(self.x, w)
        self.fill(self.x, self.Y, w, 1, c)
        self.fill(self.x, self.Y + 1, w, 1, "~")
        self.last = self.x
        self.x += w
        self.owe(self.x + 0.6, stagger=0.03)
        self.flat(3)
        self.sign(self.x - w / 2 - 3, self.Y - 5.5, "Ça s'effondre : groupés !")

    def belt(self, w=9, saw=True):
        """A belt pulling back (towards a saw ditch before it)."""
        if saw:
            self.ditch()
            self.x -= 3
        else:
            self.flat(2)
        c = self.char(Raw('{ kind: "belt", dir: -1 }'))
        self.carve(self.x, w)
        self.fill(self.x, self.Y, w, 1, c)
        self.x += w
        self.owe(self.x + 0.6)
        self.flat(3)

    def seesaw(self, w=9):
        self.flat(5)
        self.settle(self.x - 1.0, "before the seesaw")
        c = self.char(Raw('{ kind: "seesaw" }'))
        self.carve(self.x, w)
        self.fill(self.x, self.Y, w, 1, c)
        self.fill(self.x, self.Y + 1, w, 1, ".")
        self.fill(self.x, self.Y + 2, w, 1, "~")
        self.x += w
        self.owe(self.x + 0.6)
        self.flat(3)

    def step(self, h=2, w=8):
        """A step up of h (2 at most: jumped at a run) or down (h < 0)."""
        self.flat(3)
        self.Y -= h
        self.carve(self.x, w)
        self.x += w
        self.owe(self.x - w + 1.5)

    def drop(self, h=3, w=8):
        self.flat(2)
        self.Y += h
        self.carve(self.x, w, head=HEAD + h)
        self.x += w
        self.owe(self.x - w + 1)

    def tunnel(self, w=14):
        """Two cells high under a ceiling of spikes: walk, never jump."""
        self.flat(4)
        self.settle(self.x - 1.0, "before the tunnel")
        self.add(f'lineUp({ts(self.label("in order before the tunnel, Ruben first"))}, {ts(self.x - 1.0)}, {{ tol: 0.3 }})')
        c = self.char(Raw('{ kind: "spikes", dir: "down" }'))
        self.carve(self.x, w)
        self.fill(self.x, self.Y - HEAD, w, HEAD - 3, "#")
        self.fill(self.x, self.Y - 3, w, 1, c)
        x0 = self.last = self.x
        self.x += w
        self.flat(6)
        self.add(f'file({ts(self.label("the tunnel, heads down"))}, n, {ts(self.x - 0.6)}, {ts(x0 + w + 0.6)})')
        self.lastHazard = 0

    def tunnel_crumble(self, w=16, delay=1.8):
        """A tunnel with a crumbling stretch in it: walk across bunched up."""
        self.flat(4)
        self.settle(self.x - 1.0, "before the tunnel")
        self.add(f'lineUp({ts(self.label("in order before the tunnel, Ruben first"))}, {ts(self.x - 1.0)}, {{ tol: 0.3 }})')
        c = self.char(Raw('{ kind: "spikes", dir: "down" }'))
        k = self.char(Raw(f'{{ kind: "crumble", delay: {ts(delay)}, back: 2.5 }}'))
        self.carve(self.x, w)
        self.fill(self.x, self.Y - HEAD, w, HEAD - 3, "#")
        self.fill(self.x, self.Y - 3, w, 1, c)
        self.fill(self.x + 4, self.Y, 6, 1, k)
        self.fill(self.x + 4, self.Y + 1, 6, 1, "~")
        x0 = self.last = self.x
        self.x += w
        self.flat(6)
        self.add(f'file({ts(self.label("the tunnel: over the crumbling floor bunched up"))}, n, {ts(self.x - 0.6)}, {ts(x0 + w + 0.6)})')
        self.lastHazard = 0

    def gate(self, link):
        g = self.char(Raw(f'{{ kind: "gate", link: {ts(link)} }}'))
        self.carve(self.x, 1)
        self.fill(self.x, self.Y - HEAD, 1, HEAD - 4, "#")
        self.fill(self.x, self.Y - 4, 1, 4, g)
        self.x += 1
        return g

    def plate_gate(self, need=2, timer=3.0, between=("ditch",), link=None):
        """A timed plate, then things to cross, then the gate it opens."""
        self.flat(max(6, 2))
        link = link or f"plaque{self.section + 1}"
        p = self.char(Raw(f'{{ kind: "plate", need: {ts(need)}, timer: {ts(timer)}, link: {ts(link)} }}'))
        self.settle(self.x - 1.2, "to the plate")
        px = self.x
        self.carve(self.x, 2)
        self.fill(self.x, self.Y, 2, 1, p)
        self.x += 2
        self.add(f'onPlate({ts(self.label("the timed plate: Ruben on it"))}, {ts(px + 1.0)}, {ts(p)})')
        self.flat(2)
        for b in between:
            getattr(self, b)()
        self.flat(2)
        gx = self.x
        self.gate(link)
        self.owe(gx + 1.6)
        self.flat(6)
        self.sign(px + 1, self.Y - 5.5, "Plaque minutée : courez !" if need <= 2 else "Ruben + un ami, puis courez !")

    def block(self, corridor=6):
        """A block hit from below swaps the A/B spikes: the corridor's go in, the ones behind come out."""
        n_max = 5
        self.flat(n_max + 3)
        other = "B" if self.active == "A" else "A"
        hx = self.x
        # the spikes that come out behind, where nobody stands then
        b = self.char(Raw(f'{{ kind: "spikes", dir: "up", group: {ts(other)} }}'))
        self.fill(hx - 8, self.Y - 1, 2, 1, b)
        self.settle(hx - 1.5, "to the block")
        s = self.char(Raw('{ kind: "switch", perJump: true }'))
        self.carve(self.x, 2)
        self.set(hx, self.Y - 4, s)
        self.x += 2
        a = self.char(Raw(f'{{ kind: "spikes", dir: "up", group: {ts(self.active)} }}'))
        self.carve(self.x, corridor)
        self.fill(self.x, self.Y - 1, corridor, 1, a)
        self.x += corridor
        self.add(f'block({ts(self.label("the block"))}, n, {ts(hx + 0.5)}, {ts(other)})', spread=True)
        self.active = other
        self.owe(self.x + 0.6)
        self.flat(3)
        self.sign(hx + 0.5, self.Y - 6, "Frappez le bloc")

    def wall(self, w=8):
        """A wall 3 high: a 2-tower, Ruben at the foot, and a haul."""
        self.flat(6)
        self.settle(self.x - 3, "to the wall")
        wx = self.x
        self.Y -= 3
        self.carve(self.x, w)
        self.x += w
        self.add(f'wall({ts(self.label("the wall: « 3, 2, 1, saute ! »"))}, n, {ts(wx - 0.55)}, {ts(wx + 2)}, {ts(self.Y)}, {ts(wx + 6.5)})', spread=True)
        self.lastHazard = 0
        self.flat(2)
        self.sign(wx - 4, self.Y - 2, "Ruben fait la base")

    def column(self, up=10):
        """A column of grilles 8 wide up to a floor `up` higher."""
        self.flat(6)
        self.settle(self.x - 1, "to the column")
        cx = self.x
        self.carve(cx, 8, head=HEAD + up)
        for k in range(1, up // 2 + 1):
            g = self.char(Raw("grille"))
            self.fill(cx, self.Y - 2 * k, 8, 1, g)
        self.Y -= up
        self.x += 8
        self.carve(self.x, 10)
        self.x += 10
        cols = [cx + 0.9 + 1.25 * k for k in range(5)]
        self.add(f'column({ts(self.label("the column of grilles, one column each"))}, n, {ts(cols)}, {ts(self.Y)}, {ts(cx + 14.5)})')
        self.lastHazard = 0
        self.sign(cx + 4, self.Y + 4, "Une colonne chacun")

    def lift(self, up=10):
        """A lift that goes up only with the whole team on it."""
        self.flat(5)
        self.settle(self.x - 1.5, "to the lift")
        lx = self.last = self.x
        self.carve(lx, 7, head=HEAD + up)
        c = self.char(Raw('{ kind: "mover", dy: %d, need: "W", waits: true, speed: 2.5 }' % -up))
        self.fill(lx, self.Y, 7, 1, c)
        self.fill(lx, self.Y + 1, 7, 1, ".")
        self.Y -= up
        self.x += 7
        self.carve(self.x, 12)
        self.x += 12
        self._lift = c
        self.add(f'lift({ts(self.label("the lift"))}, n, {ts(c)}, {ts(self.Y)}, {ts(lx + 15.5)}, {ts(lx + 7.5)})', spread=True)
        self.lastHazard = 0
        self.sign(lx + 3.5, self.Y + 5, "Tout le monde à bord, Ruben aussi")

    def flag(self, wall_back=14, acid=None, turn=None):
        self.flat(3)
        self.settle(self.x + 5.4, "to the flag")
        d = {"kind": "flag"}
        if self.deadline:
            d["wall"] = self.x - wall_back
        if acid is not None:
            d["acid"] = acid
        elif self.acid:
            d["acid"] = self.Y + 4
        f = self.char(Raw(ts(d)))
        self.carve(self.x, 6)
        self.fill(self.x, self.Y - 2, 6, 2, f)
        self.flags += 1
        self.add(f'onFlag({ts(self.label("the flag: everyone on it"))}, {ts(self.x + 5.4)}, {self.flags})')
        self.sign(self.x + 3, self.Y - 3.5, "Drapeau", True)
        self.x += 6
        self.lastHazard = 0
        self.flat(3)

    def swing(self):
        """A swing over a pit 19 wide (period 9 s)."""
        self.flat(6)
        self.settle(self.x - 1.6, "to the swing")
        x0 = self.x
        self.carve(x0, 19)
        self.fill(x0, self.Y, 19, 4, ".")
        self.fill(x0, self.Y + 4, 19, 1, "~")
        o = self.char(Raw('{ kind: "mover", arc: { px: %d, py: %d, degrees: 40.12, period: 9, phase: 0.75 } }' % (x0 + 9, self.Y - 7)))
        self.fill(x0 + 6, self.Y + 2, 7, 1, o)
        self.x += 19
        self.carve(self.x, 9)
        self.x += 9
        self.add(f'swing({ts(self.label("the swing"))}, n, {ts(o)}, {ts(x0)})', spread=True)
        self.lastHazard = 0
        self.sign(x0 - 4, self.Y - 5, "Tous à bord, ensemble !")

    def ferry(self):
        """A ferry over a pit 20 wide, under saws (period 10 s)."""
        self.flat(6)
        self.settle(self.x - 1.6, "to the ferry")
        x0 = self.x
        self.carve(x0, 20)
        self.fill(x0, self.Y, 20, 2, ".")
        self.fill(x0, self.Y + 2, 20, 1, "~")
        f = self.char(Raw("{ kind: \"mover\", dx: 14, period: 10 }"))
        self.fill(x0, self.Y, 6, 1, f)
        self.set(x0 + 7, self.Y - 4, "*")
        self.set(x0 + 13, self.Y - 4, "*")
        self.x += 20
        self.carve(self.x, 12)
        self.x += 12
        self.add(f'ferry({ts(self.label("the ferry"))}, n, {ts(f)}, {ts(x0)})', spread=True)
        self.lastHazard = 0
        self.sign(x0 + 10, self.Y - 6.5, "On ne saute pas, les scies !")

    def terminal(self, who="R"):
        """A terminal and its gate: « Ferme la grille » for Ruben (inverted), « Ouvre » for a friend."""
        self.flat(6)
        link = f"term{self.section + 1}"
        if who == "R":
            t = self.char(Raw(f'{{ kind: "terminal", prompt: "Ferme la grille", link: {ts(link)}, set: "off" }}'))
        else:
            t = self.char(Raw(f'{{ kind: "terminal", prompt: "Ouvre la grille", link: {ts(link)}, set: "on" }}'))
        self.settle(self.x - 1.2, "to the terminal")
        tx = self.last = self.x
        self.carve(self.x, 3)
        self.set(tx, self.Y - 1, t)
        self.x += 3
        self.gate(link)
        fn = "rubenTerminal" if who == "R" else "friendTerminal"
        self._gate = self.legend_key(link)
        self.add(f'{fn}({ts(self.label("the terminal"))}, n, {ts(tx)}, {ts(self.legend_key(link))})', spread=True)
        self.owe(self.x + 0.6)
        self.flat(4)
        self.sign(tx + 0.5, self.Y - 6, "Ruben dit l'inverse à Claude" if who == "R" else "Un ami demande à Claude")

    def legend_key(self, link):
        for k, v in self.legend.items():
            if isinstance(v, Raw) and v.s.startswith('{ kind: "gate"') and f'link: {ts(link)}' in v.s:
                return k
        raise KeyError(link)

    def duo(self):
        self.flat(6)
        self.settle(self.x - 1.2, "to the terminals")
        tx = self.x
        l1, l2 = f"duo{self.section + 1}a", f"duo{self.section + 1}b"
        tag = f"duo{self.section + 1}"
        a = self.char(Raw(f'{{ kind: "terminal", prompt: "Ouvre la grille", link: {ts(l1)}, set: "on", together: {ts(tag)} }}'))
        b = self.char(Raw(f'{{ kind: "terminal", prompt: "Ferme la grille", link: {ts(l2)}, set: "off", together: {ts(tag)} }}'))
        self.carve(self.x, 3)
        self.set(tx, self.Y - 1, a)
        self.set(tx + 1, self.Y - 1, b)
        self.x += 3
        g1 = self.gate(l1)
        self.flat(1)
        g2 = self.gate(l2)
        self.add(f'duo({ts(self.label("the duo"))}, n, {ts(tx)}, {ts([g1, g2])})', spread=True)
        self.owe(self.x + 0.6)
        self.flat(4)
        self.sign(tx + 1, self.Y - 6, "Les deux en même temps : 3, 2, 1…")

    def fragile(self):
        self.flat(6)
        self.settle(self.x - 1.6, "to the fragile floor")
        fx = self.last = self.x
        c = self.char(Raw('{ kind: "fragile", heavy: true }'))
        self.carve(fx, 3)
        self.fill(fx, self.Y, 3, 1, c)
        self.fill(fx, self.Y + 1, 3, 1, "~")
        self.x += 3
        self.flat(5)
        self.add(f'fragile({ts(self.label("the fragile floor"))}, n, {ts(fx)})', spread=True)
        self.lastHazard = 0
        self.sign(fx + 1.5, self.Y - 5, "Pas Ruben !")

    def powered(self):
        """A powered terminal (« Ouvre la grille ») and its plate (Ruben's weight), then the gate."""
        self.flat(7)
        self.settle(self.x - 2, "to the powered terminal")
        tx = self.last = self.x
        link, power = f"pow{self.section + 1}", f"courant{self.section + 1}"
        t = self.char(Raw(f'{{ kind: "terminal", prompt: "Ouvre la grille", link: {ts(link)}, set: "on", power: {ts(power)} }}'))
        p = self.char(Raw(f'{{ kind: "plate", need: 2, link: {ts(power)} }}'))
        self.carve(tx, 4)
        self.set(tx, self.Y - 1, t)
        self.fill(tx + 1, self.Y, 2, 1, p)
        self.x += 4
        g = self.gate(link)
        self.add(f'powered({ts(self.label("the powered terminal"))}, n, {ts(tx)}, {ts(p)}, {ts(g)})', spread=True)
        self.owe(self.x + 0.6)
        self.flat(4)
        self.sign(tx + 1, self.Y - 6, "Ruben sur la plaque : le courant")

    def bridge(self, w=10):
        """A timed plate (Ruben and a friend) holding a bridge of light over acid."""
        self.flat(6)
        link = f"pont{self.section + 1}"
        p = self.char(Raw(f'{{ kind: "plate", need: 3, timer: 3, link: {ts(link)} }}'))
        br = self.char(Raw(f'{{ kind: "gate", link: {ts(link)}, inverted: true }}'))
        self.settle(self.x - 1.2, "to the bridge's plate")
        px = self.last = self.x
        self.carve(px, 3)
        self.fill(px, self.Y, 2, 1, p)
        self.x += 3
        self.carve(self.x, w)
        self.fill(self.x, self.Y, w, 1, br)
        self.fill(self.x, self.Y + 1, w, 1, "~")
        self.add(f'onPlate({ts(self.label("the bridge: Ruben and a friend on the plate"))}, {ts(px + 1.5)}, {ts(p)})')
        self.x += w
        self.owe(self.x + 0.6)
        self.flat(4)
        self.sign(px + 4, self.Y - 6, "Le pont tient 3 secondes")

    def crate(self):
        """A crate only Ruben pushes alone, against a wall 3 high: the step onto it."""
        self.flat(6)
        self.settle(self.x - 1.0, "to the crate")
        x0 = self.x
        self.carve(x0, 11)
        k = self.char(Raw('{ kind: "crate", need: 2 }'))
        self.set(x0 + 2, self.Y - 1, k)
        self.x += 11
        wx = self.x
        self.Y -= 3
        self.carve(self.x, 9)
        self.x += 9
        self.add(f'crate({ts(self.label("the crate"))}, n, {ts(x0)}, {ts(wx)}, {ts(self.Y)}, {ts(wx + 6.5)})', spread=True)
        self.lastHazard = 0
        self.sign(x0 + 4, self.Y + 0.5, "Seul Ruben la pousse")

    def balance(self):
        """A pan that takes the team down 5 only with everyone on it (a counterweight of the team less one friend)."""
        self.flat(5)
        self.settle(self.x - 1.0, "to the balance")
        x = self.last = self.x
        bid = f"bal{self.section + 1}"
        l = self.char(Raw(f'{{ kind: "pan", balance: {ts(bid)}, step: 5, travel: 5, beam: false }}'))
        r = self.char(Raw(f'{{ kind: "pan", balance: {ts(bid)}, step: 5, travel: 5, stop: 0, beam: false }}'))
        wgt = self.char(Raw('{ kind: "crate", need: 99, weight: "W-1", label: "Contrepoids" }'))
        Y = self.Y
        self.carve(x, 6)
        self.fill(x, Y, 6, 1, l)
        self.fill(x, Y + 1, 6, 5, ".")
        # the counterweight's shaft, in the rock over the corridor
        self.fill(x + 10, Y - 6, 3, 6, ".")
        self.fill(x + 10, Y, 3, 1, r)
        self.set(x + 11, Y - 1, wgt)
        self.Y = Y + 5
        self.x += 6
        self.carve(self.x, 18, head=4)
        self.x += 18
        self.add(f'balance({ts(self.label("the balance: everyone on the pan, Ruben too"))}, {ts(x)}, {ts(self.Y)})')
        self.pending = True
        self.lastHazard = x + 6.5
        self.sign(x + 3, Y - 5, "Tout le monde sur le plateau")

    def shortcut(self, name, attempt, drop=0):
        """A shortcut that must fail: the course so far (less its last `drop` phases), then the attempt (TS)."""
        body = ",\n      ".join(self.phases[: len(self.phases) - drop] + [attempt])
        self.shortcuts.append(f'  {json.dumps(name, ensure_ascii=False)}: (n) => [\n      {body},\n  ],')

    def do(self, script):
        """Sections by name: "ditch crumble step:2 sc_crumble"."""
        for tok in script.split():
            name, *args = tok.split(":")
            conv = lambda a: (float(a) if "." in a else int(a)) if a.replace(".", "").isdigit() else a
            getattr(self, name)(*[conv(a) for a in args])

    def chase(self, speed, delay=6):
        self.deadline = {"x0": -3, "delay": delay, "speed": {"2+": speed}}

    def rising(self, speed, delay=8):
        self.acid = {"y0": self.Y + 3, "delay": delay, "speed": {"2+": speed}}

    def sc_crumble(self):
        self.shortcut("a stop on the crumbling floor", f'stopOn("ATTEMPT: everyone stops on the crumbling floor", {ts(self.last + 4)}, 5)')

    def sc_fragile(self):
        self.shortcut("Ruben on the fragile floor", f'rubenWalksOver("ATTEMPT: Ruben walks over it too", {ts(self.last)})', drop=1)

    def sc_tunnel(self):
        self.shortcut("a jump in the tunnel", f'jumpAll("ATTEMPT: everyone jumps in the tunnel", {ts(self.last + 5)})', drop=1)

    def sc_terminal(self):
        self.shortcut("a friend at Ruben's terminal", f'...friendTerminal("ATTEMPT: a friend asks Claude", n, {ts(self.last)}, {ts(self._gate)})', drop=1)

    def sc_balance(self):
        self.shortcut("the pan without Ruben", f'withoutRuben("ATTEMPT: the friends on the pan, not Ruben", {ts(self.last + 0.6)}, panDown({ts(self.Y)}))', drop=1)

    def sc_lift(self):
        self.shortcut("the lift without Ruben", f'withoutRuben("ATTEMPT: the friends on the lift, not Ruben", {ts(self.last + 0.6)}, liftUp({ts(self._lift)}, {ts(self.Y)}))', drop=1)

    def sc_bridge(self):
        self.shortcut("a stop on the bridge", f'stopOn("ATTEMPT: everyone waits on the bridge", {ts(self.last + 8)}, 6)', drop=0)

    def sc_pause(self, seconds=40):
        self.shortcut("a break with the wall coming", f'pause("ATTEMPT: a break", {ts(seconds)})')

    def dark_from(self, x0, x1):
        self.dark.append({"x": x0, "y": 0, "w": x1 - x0, "h": self.H})

    def finish(self, w=8):
        self.flat(4)
        self.settle(self.x + 2.5, "to the door")
        self.carve(self.x, w)
        self.set(self.x + 3, self.Y - 1, "D")
        self.set(self.x + 3, self.Y - 2, "D")
        self.sign(self.x + 3.5, self.Y - 3.3, "Sortie", True)
        self.x += w
        self.ensure(self.x)
        for y in range(self.H):
            self.set(self.x, y, "#")
        self.add("door()")

    # --- output -------------------------------------------------------------------------------
    def rows(self):
        W = len(self.cols)
        out = []
        for y in range(self.H):
            row = "".join(self.cols[x][y] for x in range(W))
            out.append(row)
        # solid top and bottom rows
        out[0] = "#" * W
        out[-1] = "#" * W
        return out

    def write(self):
        rows = self.rows()
        W = len(rows[0])
        uses_grille = any(isinstance(v, Raw) and v.s == "grille" for v in self.legend.values())
        legend_lines = []
        for k, v in self.legend.items():
            val = "grille" if isinstance(v, Raw) and v.s == "grille" else ts(v)
            legend_lines.append(f"    {json.dumps(k, ensure_ascii=False)}: {val},")
        dl = f"  deadline: {ts(self.deadline)},\n" if self.deadline else ""
        ac = f"  acid: {ts(self.acid)},\n" if self.acid else ""
        dk = f"  dark: {ts(self.dark)},\n" if self.dark else ""
        lp = f"  lamps: {ts(self.lamps)},\n" if self.lamps else ""
        about = "\n".join(" * " + l if l else " *" for l in self.about.strip().split("\n"))
        src = f'''/**
 * Défi {int(self.nn)}, « {self.name} » ({W} x {self.H}). Built by its course (the sections, left to
 * right, with the bot solution that goes with them): see docs/coop-levels/defis.md. Bot solution:
 * defi{self.nn}.solution.ts.
 *
{about}
 */
import type {{ CoopLevelDef }} from "../levelFormat";
{'''
const grille = { kind: "mover", link: "grille" } as const;
''' if uses_grille else ""}
export const defi{self.nn}: CoopLevelDef = {{
  id: "defi{self.nn}",
  name: {json.dumps(self.name, ensure_ascii=False)},
  quote: {json.dumps(self.quote, ensure_ascii=False)},
  tags: {json.dumps(self.tags, ensure_ascii=False)},
  rows: [
{chr(10).join("    " + json.dumps(r, ensure_ascii=False) + "," for r in rows)}
  ],
  legend: {{
{chr(10).join(legend_lines)}
  }},
{dl}{ac}{dk}{lp}  signs: [
{chr(10).join("    " + ts(s) + "," for s in self.signs)}
  ],
}};
'''
        open(f"{LEVELS}/defi{self.nn}.ts", "w").write(src)
        import re
        allsrc = "\n".join(self.phases + self.shortcuts)
        known = ["dash", "file", "onPlate", "block", "wall", "column", "lift", "onFlag", "swing", "ferry", "rubenTerminal", "friendTerminal", "duo", "fragile", "powered", "crate", "balance", "stopOn", "jumpAll", "rubenWalksOver", "door", "lineUp", "pause", "withoutRuben", "panDown", "liftUp"]
        used = sorted(k for k in known if re.search(r"\b" + k + r"\(", allsrc))
        course_imports = [u for u in used if u != "climbWall"]
        kit = []
        body = ",\n".join("  " + p for p in self.phases)
        sc = ""
        if self.shortcuts:
            sc = "\n\nexport const shortcuts: Record<string, CoopSolution> = {\n" + "\n".join(self.shortcuts) + "\n};"
        sol = f'''/**
 * Bot solution of Défi {int(self.nn)} « {self.name} » (defi{self.nn}.ts): its course's sections, in order.
 */
import type {{ CoopSolution }} from "../bots";
import {{ {", ".join(course_imports)} }} from "./defiCourse";
{f'import {{ {", ".join(kit)} }} from "./defiKit";' + chr(10) if kit else ""}
export const solution: CoopSolution = (n) => [
{body},
];{sc}
'''
        open(f"{LEVELS}/defi{self.nn}.solution.ts", "w").write(sol)
        return W


def fit(recipe, nn, name, quote, tags, about=""):
    """Build the recipe twice: once on a tall grid to see the rows it uses, then just tall enough."""
    probe = Course(nn, name, quote, tags, H=3000, Y=1500, about=about)
    recipe(probe)
    used = [y for col in probe.cols for y, ch in enumerate(col) if ch != "#"]
    lo, hi = min(used), max(used)
    Y = 1500 - lo + 1
    H = hi - lo + 3
    c = Course(nn, name, quote, tags, H=H, Y=Y, about=about)
    recipe(c)
    return c
