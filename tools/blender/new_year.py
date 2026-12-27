"""New Year in the town: the pair of pines beside a door (kadomatsu), the straw ring above it (shimekazari)
the great rice cakes of the plaza (kagami mochi) and the board of the
great votive tablet at the shrine (ema; its picture is painted by src/ema-art.js). Sources of the shapes: SHOP_REFERENCES.md.
Pines and rings are written in real measures and brought to the size of the town by S; the rice cakes are a
landmark and have measures of their own. Game coordinates: x right, y up, z to the viewer. The pine stands on
the ground at its origin, the ring hangs around its origin with the wall at z = 0. Run:
blender -b --factory-startup --python-exit-code 1 --python tools/blender/new_year.py [-- look <folder>]"""
from pathlib import Path
import random, sys
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
S = .82
finishes.update({
    'bamboo': ('4f8a35',0,.34,0), 'bamboodeep': ('35702c',0,.36,0), 'node': ('c9cf9a',0,.6,0), 'cut': ('f4e6b8',0,.62,0), 'pith': ('d9bf7c',0,.8,0),
    'rope': ('d8b468',0,.86,0), 'ropelight': ('ecd08a',0,.86,0), 'straw': ('d9b566',0,.9,0), 'strawlight': ('efd592',0,.9,0), 'strawdark': ('a97f3c',0,.92,0),
    'pine': ('2c6a34',0,.62,0), 'pinelight': ('4b8f3f',0,.62,0), 'twig': ('6d4a2f',0,.85,0), 'moss': ('3c5a2c',0,.95,0),
    'nanten': ('d4141c',0,.22,0), 'nantenleaf': ('7a3a2a',0,.5,0), 'plumtwig': ('4a3028',0,.85,0), 'plum': ('ef6f96',0,.6,0), 'plumwhite': ('fff3f2',0,.6,0), 'pollen': ('f2c43a',0,.6,0),
    'kale': ('5f9a4c',0,.6,0), 'kalewhite': ('f6f3d2',0,.6,0), 'kalepurple': ('9a3f86',0,.55,0), 'kalecore': ('c96bb0',0,.55,0),
    'fern': ('4a7d38',0,.55,0), 'fernback': ('cbd8b4',0,.7,0), 'yuzuriha': ('2f6a33',0,.35,0), 'yuzurihaback': ('8fb277',0,.6,0),
    'paper': ('fbf9f2',0,.8,0), 'redpaper': ('c9202a',0,.6,0), 'goldpaper': ('f2bd3e',.3,.36,0), 'daidai': ('f08a1a',0,.42,0), 'calyx': ('5a7a30',0,.6,0),
    'cordred': ('cf1f2b',0,.4,0), 'cordwhite': ('fdf8ee',0,.45,0), 'cordgold': ('f0bf48',.3,.32,0),
    'mochi': ('f3ecdc',0,.62,0), 'hinoki': ('e6c48c',0,.55,0), 'hinokiedge': ('c99f62',0,.6,0), 'shade': ('5b4226',0,.9,0), 'felt': ('b8141f',0,.95,0), 'dais': ('2a1713',0,.22,0),
    'emaback': ('c99a62',0,.69,0), 'emastile': ('b57a42',0,.69,0), 'emarail': ('b57a42',0,.61,0), 'emabarge': ('a5673a',0,.73,0), 'emaroof': ('6f4428',0,.73,0), 'emasill': ('8d5a34',0,.65,0), 'emapost': ('96603a',0,.69,0),
    'granite': ('8e8f90',0,.92,0), 'copper': ('8a5a42',.75,.42,0), 'gilt': ('e3b04c',.8,.30,0), 'giltdark': ('b98432',.8,.36,0), 'iron': ('2b2a2c',.7,.48,0), 'lampiron': ('232326',.35,.52,0), 'cable': ('1c1b1d',0,.8,0),
    'brass': ('e0ab44',.4,.32,0), 'footlight': ('fff0cc',0,.2,1),
})
rnd = random.Random(2027)
near = lambda a, b: a+(b-a)*rnd.random()
V = Vector
fine = True
def q(a, b): return a if fine else b


class Bulk:
    """Many small open pieces of one material as a single mesh; the winding given here is kept."""
    def __init__(self, mat): self.mat, self.v, self.f = mat, [], []
    def add(self, verts, faces):
        n = len(self.v); self.v += [tuple(p) for p in verts]; self.f += [tuple(n+i for i in f) for f in faces]
    def emit(self, name, angle=1.2):
        if not self.f: return
        me = bpy.data.meshes.new(name); me.from_pydata(self.v, [], self.f); return finish(me, name, self.mat, angle)


def needle(bulk, p, d, l, w):
    """A slender point with three sides from p along d."""
    d = V(d).normalized(); u = d.orthogonal().normalized(); v = d.cross(u); p = V(p)
    bulk.add([p+w*(cos(a)*u+sin(a)*v) for a in (0, tau/3, 2*tau/3)]+[p+d*l], [(0,1,3),(1,2,3),(2,0,3)])
def leaf(front, back, b, t, w, n, at=.45, fold=.18):
    """A leaf from b to t, w wide to each side, folded along the middle, its upper side towards n."""
    b, t = V(b), V(t); d = (t-b).normalized(); n = V(n); n = (n-d*n.dot(d)).normalized(); s = n.cross(d); m = b+(t-b)*at
    c = m+n*w*fold
    front.add([b, t, m+s*w, m-s*w, c], [(4,1,2),(4,2,0),(4,0,3),(4,3,1)])
    back.add([b, t, m+s*w, m-s*w], [(1,3,0,2)])


# --- Bamboo -----------------------------------------------------------------------------------------------
SLOPE = 2.55                # the cut rises this much for every metre of depth: about seventy degrees
def bamboo(x, z, r, h, mat, first, turn=0, ry=0):
    n = q(24, 9)
    with at(x, 0, z, 0, ry):
        low = h-2*r*SLOPE
        ys, nodes = [.30], []
        y = first
        while y < low-.03: nodes.append(y); y += near(.20, .25)
        ring = [(r, .30)]
        for y in nodes:
            ring += [(r, y-.014), (r*1.05, y-.004), (r*.985, y+.001), (r*1.035, y+.006), (r*.995, y+.016)] if fine else []
        ring.append((r, low-.012))
        lathe('Bamboo', ring, mat, n, cap=False, angle=.9)
        for y in nodes: lathe('Node', [(r*1.012, y+.005), (r*1.043, y+.0075), (r*1.012, y+.019)] if fine else [(r*1.02, y-.004), (r*1.02, y+.014)], 'node', n, cap=False)
        ring = [(sin(tau*i/n), cos(tau*i/n)) for i in range(n)]
        top = lambda k: [(k*r*a, h-r*SLOPE*(1+k*c), k*r*c) for a, c in ring]
        wall = .80
        v = [(r*a, low-.012, r*c) for a, c in ring]+top(1)
        b = Bulk(mat); b.add(v, [(i, (i+1)%n, n+(i+1)%n, n+i) for i in range(n)]); b.emit('Bamboo end')
        b = Bulk('cut'); b.add(top(1)+top(wall), [(i, (i+1)%n, n+(i+1)%n, n+i) for i in range(n)]); b.emit('Cut')
        floor = low-.035
        b = Bulk('pith'); b.add(top(wall)+[(wall*r*a, floor, wall*r*c) for a, c in ring]+[(0, floor, 0)], [(i, (i+1)%n, n+(i+1)%n, n+i) for i in range(n)]+[(n+i, n+(i+1)%n, 2*n) for i in range(n)]); b.emit('Hollow')


def hull(circles, grow, count):
    """The way of a rope pulled tight around some round stems."""
    pts = sorted({(round(x+(r+grow)*cos(a), 6), round(z+(r+grow)*sin(a), 6)) for x, z, r in circles for a in (tau*i/40 for i in range(40))})
    def half_(ps):
        o = []
        for p in ps:
            while len(o) > 1 and (o[-1][0]-o[-2][0])*(p[1]-o[-2][1])-(o[-1][1]-o[-2][1])*(p[0]-o[-2][0]) <= 0: o.pop()
            o.append(p)
        return o[:-1]
    h = half_(pts)+half_(pts[::-1]); h.append(h[0])
    way = [0]
    for a, b in zip(h, h[1:]): way.append(way[-1]+((a[0]-b[0])**2+(a[1]-b[1])**2)**.5)
    out, j = [], 0
    for i in range(count):
        s = way[-1]*i/count
        while way[j+1] < s: j += 1
        t = (s-way[j])/(way[j+1]-way[j]); out.append((h[j][0]+(h[j+1][0]-h[j][0])*t, h[j][1]+(h[j+1][1]-h[j][1])*t))
    return out
def binding(stems, y, turns, r=.0085):
    """Straw rope laid round the stems an odd number of times."""
    if not fine:
        loop = hull(stems, r*.9, 12); hh = turns*r*1.9
        b = Bulk('rope'); n = len(loop); b.add([(x, y-hh/2, z) for x, z in loop]+[(x, y+hh/2, z) for x, z in loop], [(i, n+i, n+(i+1)%n, (i+1)%n) for i in range(n)]); b.emit('Binding'); return
    for t in range(turns):
        loop = hull(stems, r*.85, 40); yy = y+(t-(turns-1)/2)*r*1.93
        pipe('Rope', [(x, yy+.0012*sin(i*2.1+t), z) for i, (x, z) in enumerate(loop)], [r*(1.10 if i%2 else .88) for i in range(len(loop))], ('rope', 'ropelight')[t%2], True, 5)
def knot(x, y, z, s=1):
    """The rope is tied in front, two ends of straw stand out."""
    if not fine: return
    for k in (-1, 1):
        pipe('Loop', spline([(x, y, z), (x+k*.030*s, y+.022*s, z+.010), (x+k*.062*s, y+.012*s, z+.006), (x+k*.050*s, y-.012*s, z+.008), (x, y, z+.004)], 4, False), .0062*s, 'ropelight', n=6)
        pipe('End', spline([(x, y, z+.004), (x+k*.018*s, y-.040*s, z+.012), (x+k*.034*s, y-.088*s, z+.006)], 4, False), .0060*s, 'rope', n=6)
        b = Bulk('strawlight')
        for i in range(10): needle(b, (x+k*.033*s, y-.084*s, z+.006), (k*.35+near(-.35, .35), -1, near(-.3, .3)), .038*s, .0016)
        b.emit('Fray')
    ball('Knot', x, y, z+.006, .0135*s, 'rope', seg=10, rings=7)


# --- What grows at the foot of the bamboo -------------------------------------------------------------------
def pine_twig(green, light, wood, p, d, l, count, long, side=True):
    p, d = V(p), V(d).normalized(); u = d.orthogonal().normalized(); v = d.cross(u)
    needle(wood, p, d, l*1.02, .0046 if fine else .007)
    for i in range(count):
        t = .12+.88*(i+.5)/count; a = i*2.4; out = cos(a)*u+sin(a)*v
        way = d*(.75+.7*t)+out*(.95-.40*t)+V((0, .16, 0))
        needle(light if i%5 == 0 or t > .93 else green, p+d*l*t, way, long*near(.85, 1.15), .0019 if fine else .0072)
    if fine:
        for i in range(3): needle(light, p+d*l*.98, d+V((near(-.2, .2), near(0, .3), near(-.2, .2))), long*.8, .0036)
        if side:
            for k, t in ((-1, .38), (1, .58)): pine_twig(green, light, wood, p+d*l*t, d+(u*k*.62+v*near(-.45, .45)), l*.50, 26, long*.92, False)
def pines(y):
    green, light, wood = Bulk('pine'), Bulk('pinelight'), Bulk('twig')
    # A dense skirt in front and at the sides, taller towards the back where it stands behind the bamboo.
    rows = [(14, .150, .55, .23, 0), (12, .125, .95, .31, .2), (10, .095, 1.7, .42, .1)]
    for k, (n, r, up, l, off) in enumerate(rows):
        for i in range(n):
            a = tau*(i+off+rnd.random()*.4)/n; back = (1-cos(a))/2
            pine_twig(green, light, wood, (r*sin(a), y+.01*k, r*cos(a)), (sin(a), up*(1+.75*back), cos(a)), l*(1+.42*back)*near(.9, 1.1), q(40, 10), q(.080, .115))
    green.emit('Pine'); light.emit('Pine light'); wood.emit('Pine wood')


def kale(x, y, z, r, inner, core, rx, ry):
    """Ornamental cabbage: ruffled leaves in rings around a pale heart."""
    with at(x, y, z, rx, ry):
        for k, (n, r0, r1, lift, mat) in enumerate(((9, .30, 1.0, .10, 'kale'), (8, .24, .82, .30, 'kale'), (8, .16, .64, .46, inner), (6, .08, .46, .58, inner), (5, 0, .28, .66, core))):
            if not fine and k in (1, 3): continue
            b = Bulk(mat); w = pi/n*1.35; cols, rows = q(6, 2), q(3, 1)
            for i in range(n):
                a0 = tau*(i+k*.37)/n; v = []
                for side in (0, 1):
                    for j in range(rows+1):
                        t = j/rows
                        for c in range(cols+1):
                            u = -1+2*c/cols; a = a0+w*u*(.35+.65*t); rr = r*(r0+(r1-r0)*t*(1-.16*u*u))
                            wave = .055*r*t*t*sin(u*7+i*1.7) if fine else 0
                            v.append((rr*sin(a), r*(lift*t**1.4*.9+.05*k)+wave-side*.0016, rr*cos(a)))
                g, m = cols+1, (rows+1)*(cols+1); f = []
                for j in range(rows):
                    for c in range(cols): p = j*g+c; f += [(p, p+g, p+g+1, p+1), (m+p, m+p+1, m+p+g+1, m+p+g)]
                b.add(v, f)
            b.emit('Kale', 1.4)


def berries(p, d, l, n):
    """A hanging bunch of nanten."""
    p, d = V(p), V(d).normalized(); wood = Bulk('twig')
    needle(wood, p, d, l, .0028)
    for i in range(n):
        t = .25+.75*(i+.5)/n; a = i*2.4; r = .030*(1.15-t)+.006
        o = p+d*l*t+V((cos(a)*r, near(-.010, .010), sin(a)*r)); ball('Nanten', *o, q(.0098, .015), 'nanten', seg=q(8, 5), rings=q(6, 3))
    wood.emit('Nanten wood')
    if fine:
        a, b = Bulk('nantenleaf'), Bulk('nantenleaf')
        for i in range(7): o = p+d*l*(.05+.05*i); w = V((sin(i*2.4), .25, cos(i*2.4))); leaf(a, b, o, o+w*.062, .012, (0, 1, .3))
        a.emit('Nanten leaf'); b.emit('Nanten leaf')
def plum(p, points, mat):
    """An angular twig of plum with open flowers and round buds."""
    pts = [V(p)+V(o) for o in points]
    pipe('Plum twig', pts, [.0052*(1-.6*i/(len(pts)-1)) for i in range(len(pts))], 'plumtwig', n=q(6, 3))
    k = 0
    for a, b in zip(pts[1:], pts[2:]):
        for t in q((.15, .5, .85), (.5,)):
            k += 1; o = a+(b-a)*t; s = 1 if k%2 else -1; n = V((s*.6, .15, .9)).normalized(); c = o+n*.008
            if fine and k%4 == 0: ball('Bud', *c, .0072, mat, seg=8, rings=6); continue
            u = n.orthogonal().normalized(); v = n.cross(u); R = .0165 if fine else .022
            f, g = Bulk(mat), Bulk(mat)
            for i in range(5):
                w = cos(tau*i/5)*u+sin(tau*i/5)*v; x = n.cross(w); m = c+w*R*.60; e = q(8, 4)
                rim = [m+(cos(tau*j/e)*w+sin(tau*j/e)*x)*R*.43+n*.0045*cos(tau*j/e) for j in range(e)]
                f.add([m-n*.0012]+rim, [(0, 1+j, 1+(j+1)%e) for j in range(e)]); g.add(rim, [tuple(range(e))[::-1]])
            f.emit('Plum flower'); g.emit('Plum flower')
            if fine:
                h = Bulk('pollen')
                for i in range(7): needle(h, c+n*.001, n+.55*(cos(i)*u+sin(i*1.7)*v), .0082, .0011)
                h.emit('Pollen'); ball('Pollen', *(c+n*.003), .0030, 'pollen', seg=6, rings=4)


# --- The straw at the foot ----------------------------------------------------------------------------------
def barrel(R=.158, h=.36):
    """A tub in a coat of straw: ribs, three lines of rope (seven, five, three turns) and a skirt on the ground."""
    n = q(84, 14); v = []
    levels = [(.0, .02), (.012, .10), (.010, .20), (.004, .30), (-.004, h)] if fine else [(.0, 0), (.0, h)]
    for g, y in levels: v += [((R+g+(.0045 if fine and i%2 else 0))*sin(tau*i/n), y, (R+g+(.0045 if fine and i%2 else 0))*cos(tau*i/n)) for i in range(n)]
    for c, m in enumerate(q(('straw', 'strawlight', 'straw', 'strawdark'), ('straw',))):
        k = q(4, 1); b = Bulk(m); b.add(v, [(j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i) for j in range(len(levels)-1) for i in range(n) if (i//2+(i//7))%k == c]); b.emit('Coat', .5)
    lathe('Soil', [(R*.98, h-.03), (.05, h-.012), (0, h-.01)], 'moss', q(20, 8), cap=False)
    for y, turns in ((.085, 7), (.205, 5), (.310, 3)): binding([(0, 0, R+.012)], y, turns, .0072)
    knot(0, .205, R+.030, 1.15)
    a, b, c = Bulk('straw'), Bulk('strawlight'), Bulk('strawdark')
    count = q(150, 22)
    for i in range(count):
        t = tau*(i+.4*rnd.random())/count; o = V((sin(t), 0, cos(t))); s = near(.8, 1.15)
        needle((a, b, a, c)[i%4], o*(R+.004)+V((0, .062, 0)), o*.100*s+V((near(-.02, .02), -.060, near(-.02, .02))), q(.118, .125)*s, q(.0034, .016))
        # Ends of the coat stand up above the last rope.
        if fine and i%2: needle((b, a)[i%4 > 1], o*(R-.002)+V((0, h-.01, 0)), o*.25+V((near(-.12, .12), 1, near(-.12, .12))), near(.02, .05), .0030)
    a.emit('Skirt'); b.emit('Skirt'); c.emit('Skirt')


def kadomatsu():
    rnd.seed(2027)
    stems = [(-.012, -.040, .049), (.050, .024, .047), (-.052, .030, .046)]
    for (x, z, r), h, m, first, ry in zip(stems, (1.50, 1.31, 1.14), ('bamboo', 'bamboodeep', 'bamboo'), (.52, .60, .47), (.04, .16, -.16)): bamboo(x, z, r, h, m, first, ry=ry)
    binding(stems, .865, 3); knot(0, .862, .092)
    binding(stems, .700, 5)
    barrel(); pines(.35)
    kale(-.082, .385, .135, .088, 'kalewhite', 'kalewhite', .62, -.42)
    kale(.088, .375, .130, .082, 'kalepurple', 'kalecore', .66, .48)
    for p, d, l in (((-.12, .50, .06), (-.62, .42, .35), .15), ((.10, .52, .10), (.35, .62, .42), .16), ((.0, .46, .15), (.05, .30, .60), .11)): berries(p, d, l, q(17, 6))
    plum((.06, .42, -.02), [(0, 0, 0), (.10, .16, .02), (.09, .29, .05), (.19, .41, .06), (.18, .53, .05)], 'plum')
    plum((-.07, .42, -.03), [(0, 0, 0), (-.10, .20, .02), (-.17, .29, .04), (-.15, .43, .03)], 'plumwhite')


# --- The ring above the door ----------------------------------------------------------------------------------
def frond(b, d, l, n, pairs):
    """Urajiro: green above, almost white below."""
    b, d, n = V(b), V(d).normalized(), V(n).normalized(); s = n.cross(d); f, g, w = Bulk('fern'), Bulk('fernback'), Bulk('calyx')
    needle(w, b, d, l, .0026)
    for i in range(pairs):
        t = .10+.86*i/pairs; o = b+d*l*t-n*.05*l*t*t; r = l*.34*sin(pi*min(1, .22+.80*t))**.8*(1.06-t*.55)
        for k in (-1, 1): leaf(f, g, o, o+(s*k+d*.42)*r-n*.10*r, l*q(.030, .058), n, .4, .12)
    f.emit('Fern'); g.emit('Fern back'); w.emit('Fern stem')
def shide(x, y, z, s, tilt=0, mat='paper', steps=4, bend=None):
    """The folded white paper: each piece hangs from half of the edge of the one above. bend(x, y) lays it on a round thing."""
    with at(x, y, z, 0, 0, tilt):
        w, h, b = .040*s, .044*s, Bulk(mat); rows = 5 if bend else 1
        for i in range(steps):
            dx, zz = (i%2-.5)*w*.52, (.0035 if i%2 else 0)*s; v = []
            for j in range(rows+1):
                yy = -h*(i+j/rows)*.97; slant = .010*s*j/rows
                for k in (-1, 1): px = dx+k*w/2+slant; py = yy-k*.004*s; v.append((px, py, zz+(bend(x+px, y+py)-z if bend else .002*s*j)))
            m = len(v); b.add(v+[(a, c, e-.0012*s) for a, c, e in v], [f for j in range(rows) for f in ((2*j, 2*j+2, 2*j+3, 2*j+1), (m+2*j, m+2*j+1, m+2*j+3, m+2*j+2))])
        b.emit('Paper', .5)
def fan(x, y, z, r, half_angle, rx=0):
    """An open fan: red with a golden sun, golden edge and white ribs below."""
    with at(x, y, z, rx):
        n = q(26, 10)
        def strip(r0, r1, mat, dz=0):
            v = []
            for rr in (r0, r1): v += [(rr*sin(-half_angle+2*half_angle*i/n), rr*cos(-half_angle+2*half_angle*i/n), dz+rr*(.035 if i%2 else 0)) for i in range(n+1)]
            b = Bulk(mat); b.add(v, [(i, n+1+i, n+2+i, i+1)[::-1] for i in range(n)]); b.emit('Fan', .3)
            b = Bulk('paper'); b.add([(a, c, e-.008*r) for a, c, e in v], [(i, n+1+i, n+2+i, i+1) for i in range(n)]); b.emit('Fan back', .3)
        strip(.34*r, .94*r, 'redpaper'); strip(.94*r, r, 'goldpaper')
        for i in range(0, n+1, q(2, 5)):
            a = -half_angle+2*half_angle*i/n; needle_ = Bulk('hinoki'); needle(needle_, (0, 0, .004*r), (sin(a), cos(a), .01), r*.38, r*.012); needle_.emit('Rib')
        if fine: plate('Sun', [oval(0, .64*r, .155*r, n=24)], .010*r, 'goldpaper', .003*r, 1, .036*r)
        ball('Rivet', 0, 0, .012*r, .030*r, 'goldpaper', seg=8, rings=6)
def orange(x, y, z, r, leaves=True):
    n = q(24, 10)
    # Flattened, with a hollow at the stalk
    lathe('Daidai', [(0, -.86*r), (.40*r, -.80*r), (.74*r, -.58*r), (.96*r, -.20*r), (r, .10*r), (.90*r, .46*r), (.62*r, .74*r), (.30*r, .85*r), (.10*r, .80*r), (0, .78*r)], 'daidai', n, x, y, z, 2)
    f, g, w = Bulk('yuzuriha'), Bulk('yuzurihaback'), Bulk('calyx')
    o = V((x, y+.80*r, z)); needle(w, o, (.1, 1, .1), .30*r, .06*r)
    for i in range(5): a = tau*i/5; leaf(w, w, o, o+V((cos(a), .10, sin(a)))*.24*r, .07*r, (0, 1, 0))
    if leaves:
        for a in (.5, 2.5): leaf(f, g, o+V((0, .10*r, 0)), o+V((cos(a)*1.25*r, .42*r, sin(a)*.6*r)), .30*r, (0, 1, .2))
    f.emit('Leaf'); g.emit('Leaf back'); w.emit('Stalk')
def twist(path, r, strands, turns, mats, n=6):
    """A rope of several strands along a closed or open path of points in the plane of the wall."""
    P = [V(p) for p in path]; k = len(P)
    for s in range(strands):
        pts = []
        for i, p in enumerate(P):
            t = (P[min(k-1, i+1)]-P[max(0, i-1)]).normalized(); u = V((0, 0, 1)); w = t.cross(u); a = tau*(turns*i/(k-1)+s/strands)
            pts.append(p+(cos(a)*u+sin(a)*w)*r[i]*.56)
        pipe('Strand', pts, [x*.60 for x in r], mats[s%len(mats)], n=n)


def shimekazari():
    rnd.seed(88)
    k = q(96, 22); R = .128
    # The rope is thickest below, where its ends cross and hang down.
    ang = [-pi*.97+1.94*pi*i/(k-1) for i in range(k)]
    if not fine: pipe('Ring', [(R*sin(a), .055+R*cos(a), .034) for a in (tau*i/18 for i in range(18))], .025, 'strawlight', True, 6)
    else:
      with at(0, .055, .034): twist([(R*sin(a), R*cos(a), 0) for a in ang], [.030-.010*cos(a/1.94) ** 2 for a in ang] if fine else [.026]*k, q(3, 2), 9, ('straw', 'strawlight', 'rope'), q(7, 4))
    a, b, c = Bulk('straw'), Bulk('strawlight'), Bulk('strawdark'); count = q(190, 30)
    for i in range(count):
        side = (-1, 0, 1)[i%3]; o = V((side*.030+near(-.016, .016), -.082, .034+near(-.014, .014)))
        d = V((side*.40+near(-.15, .15), -1, near(-.06, .12))); needle((a, b, a, c)[i//3%4], o, d, near(.24, .33)*(1 if side else 1.12), q(.0026, .010))
    a.emit('Tail'); b.emit('Tail'); c.emit('Tail')
    for s in (-1, 0, 1): pipe('Tie', [(s*.036+.021*cos(t), -.112-.005*abs(s), .034+.019*sin(t)) for t in (tau*i/q(14, 7) for i in range(q(14, 7)))], .0050, 'ropelight', True, q(6, 4))
    for s in (-1, 1):
        frond((s*.012, -.045, .052), (s*.62, -.88, .10), .285, (s*.10, .12, 1), q(15, 7))
        shide(s*.082, -.070, .082, 1.12, s*.10)
    fan(0, -.030, .064, .112, 1.12, -.10)
    f, g = Bulk('yuzuriha'), Bulk('yuzurihaback')
    for s in (-1, 1): leaf(f, g, (0, -.060, .080), (s*.105, -.018, .088), .021, (0, .15, 1))
    f.emit('Leaf'); g.emit('Leaf back')
    orange(0, -.068, .106, .040, False)
    if fine:
        for s in (-1, 1):
            for j, m in enumerate(('cordred', 'cordwhite', 'cordgold')):
                e = .0052*j
                pipe('Cord', spline([(0, -.106, .090), (s*(.036+e), -.090+e, .108), (s*(.070+e), -.108+e, .104), (s*(.044+e), -.134-e, .106), (0, -.112, .096)], 6, False), .0019, m, n=5)
                pipe('Cord end', spline([(0, -.110, .096), (s*(.022+e), -.160, .104), (s*(.052+2*e), -.206-e, .092)], 5, False), .0019, m, n=5)
        ball('Cord knot', 0, -.110, .104, .0088, 'cordred', seg=10, rings=7)


# --- The great rice cakes of the plaza --------------------------------------------------------------------------
def outline_(r, h):
    ring = [(0, 0), (.80*r, 0), (.90*r, .035*h), (.965*r, .14*h), (r, .30*h), (.995*r, .44*h), (.955*r, .62*h), (.86*r, .80*h), (.70*r, .925*h), (.48*r, .985*h), (.22*r, h), (0, h)]
    return spline(ring, 3, False)[1:]
def cake(y, r, h):
    """Rounded by hand and settled under its own weight."""
    lathe('Mochi', outline_(r, h), 'mochi', 64, 0, y, 0, 3, False)
def skin(y0, r, h, off=.012):
    """Where the front of a cake is, for a place (x, y) on it; below its widest part things hang straight down."""
    side = [(b, a) for a, b in outline_(r, h) if b >= .30*h]
    def z(x, y):
        yy = min(max(y-y0, side[0][0]), h*.999); a, b = next((a, b) for a, b in zip(side, side[1:]) if b[0] >= yy)
        rr = a[1]+(b[1]-a[1])*(yy-a[0])/max(1e-6, b[0]-a[0]); return sqrt(max(.0, rr*rr-x*x))+off
    return z
def sambo(y, w, h, tray):
    """The stand of plain cypress: a box with a hole on three sides and a tray with cut corners."""
    t = .035
    hole = spline([(0, .20), (.085, .145), (.135, .06), (.13, -.05), (.075, -.13), (0, -.15), (-.075, -.13), (-.13, -.05), (-.135, .06), (-.085, .145)], 4)
    for i in range(4):
        with at(0, y+h/2, 0, 0, i*half):
            plate('Side', [[(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)]]+([[(a*1.15, b*1.15+.01) for a, b in hole]] if i != 2 else []), t, 'hinoki', .006, 1, w/2-t)
            rbox('Foot rail', 0, -h/2+.03, w/2+.004, w+.02, .06, .022, 'hinokiedge', .006, 1)
    rbox('Dark inside', 0, y+h/2, 0, w-.14, h-.05, w-.14, 'shade', 0)
    y += h; c = tray*.13
    corner = lambda s: [(s/2-c, -s/2), (s/2, -s/2+c), (s/2, s/2-c), (s/2-c, s/2), (-s/2+c, s/2), (-s/2, s/2-c), (-s/2, -s/2+c), (-s/2+c, -s/2)]
    with at(0, y, 0, -half): plate('Tray', [corner(tray)], .035, 'hinoki', .008, 1);
    a, b = corner(tray), corner(tray-.06); g = Bulk('hinoki'); e = Bulk('hinokiedge'); H = .115; n = 8
    v = [(p, y+.03, -s) for p, s in a]+[(p*1.02, y+H, -s*1.02) for p, s in a]+[(p*1.02, y+H, -s*1.02) for p, s in b]+[(p, y+.03, -s) for p, s in b]
    def quad(i, k): j = (i+1)%n; return (k*n+i, k*n+j, (k+1)*n+j, (k+1)*n+i)
    g.add(v, [quad(i, k) for k in (0, 2) for i in range(n)]); e.add(v, [quad(i, 1) for i in range(n)]); g.emit('Rim', .4); e.emit('Rim edge', .4)
    return y+.036
def sheet(y, e, tray):
    """White paper with a red border, a corner to each side: flat to the rim of the tray, up, over it and down."""
    out = tray/2*1.02+.012; rim = .115; white, red = Bulk('paper'), Bulk('redpaper'); border = .12
    white.add([(-e, y+.004, e), (e, y+.004, e), (e, y+.004, -e), (-e, y+.004, -e)], [(0, 1, 2, 3)])
    rise = sqrt((out-e)**2+rim**2); rows = [0, rise*.5, rise, rise+.03]+[rise+.03+(e-rise-.03)*i/5 for i in range(1, 6)]
    def place(p):
        if p <= rise: return e+(out-e)*p/rise, .004+(rim+.004)*p/rise
        p -= rise; return out+.022*min(1, p/.03)+max(0, p-.03)*.10, rim+.008-max(0, p-.03)*.985
    for i in range(4):
        c, s = cos(i*half), sin(i*half); turn = lambda x, h, z: (x*c+z*s, y+h, -x*s+z*c)
        for bulk, a0, a1 in ((white, -1, 1), (red, -1, -1), (red, 1, 1)):
            v = []
            for p in rows:
                z, h = place(p); w = max(0, e-p); inner = max(0, w-border)
                xs = (-inner, inner) if a0 != a1 else (-w, -inner) if a0 < 0 else (inner, w)
                v += [turn(xs[0], h, z), turn(xs[1], h, z)]
            m = len(v); f = [(2*j, 2*j+2, 2*j+3, 2*j+1) for j in range(len(rows)-1)]
            bulk.add(v, f); bulk.add([(x, h-.004, z) for x, h, z in v], [q_[::-1] for q_ in f])
    white.emit('Sheet', .5); red.emit('Sheet border', .5)


def mochi():
    rnd.seed(7)
    base = .16
    rbox('Dais', 0, base/2, 0, 2.5, base-.03, 2.1, 'dais', .02, 2); rbox('Felt', 0, base-.012, 0, 2.52, .032, 2.12, 'felt', .012, 2)
    tray = 1.62; y = sambo(base, .98, .60, tray)
    sheet(y, .70, tray)
    for s in (-1, 1):
        for z, d in ((.16, .22), (-.30, -.22)): frond((s*.48, y+.150, z), (s*1, .05, d), .60, (0, 1, .12), 16)
        frond((s*.34, y+.150, .44), (s*.72, .05, 1), .56, (0, 1, -.05), 15)
    y += .03; cake(y, .70, .43); front = skin(y, .70, .43); y += .425; cake(y, .52, .345); y += .34
    # The papers and the leaf of kombu lie between the cakes, the fan stands behind the daidai.
    for s in (-1, 1): shide(s*.37, y-.395, 0, 2.9, 0, 'redpaper', 3, lambda a, b: front(a, b)+.010); shide(s*.27, y-.395, 0, 2.9, 0, 'paper', 3, lambda a, b: front(a, b)+.026)
    f, g = Bulk('yuzuriha'), Bulk('yuzurihaback')
    for s in (-1, 1): leaf(f, g, (s*.02, y+.02, .05), (s*.46, y+.05, .20), .085, (0, 1, .25))
    f.emit('Leaf'); g.emit('Leaf back')
    fan(0, y+.05, -.16, .60, 1.18, -.12)
    orange(0, y+.165, .05, .185)
    # Two cords of red and white tie the upper cake.
    for s in (-1, 1):
        for j, m in enumerate(('cordred', 'cordwhite', 'cordgold')):
            e = .022*j
            pipe('Cord', spline([(0, y-.10, .545), (s*(.13+e), y-.03+e, .575), (s*(.25+e), y-.09+e, .550), (s*(.15+e), y-.17-e, .570), (0, y-.12, .555)], 7, False), .0085, m, n=7)
    ball('Cord knot', 0, y-.11, .575, .036, 'cordred', seg=14, rings=10)
    # Small lamps at the front corners look up at the cakes.
    for s in (-1, 1):
        with at(s*1.08, base+.055, .90, -.72, -s*.75):
            lathe('Lamp', [(0, -.07), (.045, -.065), (.058, .0), (.062, .062), (.052, .064), (.050, .045)], 'brass', 18, cap=False); lathe('Lens', [(.051, .048), (0, .052)], 'footlight', 18, cap=False)
        rbox('Lamp foot', s*1.08, base+.012, .90, .10, .024, .10, 'brass', .006, 1)


def ema():
    """A board of five corners in a stand of heavy timber: 2.5 wide, 1.62 tall, its lower edge at .20, its picture at z = .054.
    The roughness of each wood names the way its grain runs: .61 along x, .65 along z, .69 upright, .73 down the gable (src/new-year.js)."""
    w, e, h, y = 1.25, 1.22, 1.62, .20; k = (h-e)/w; stud = lambda name, x, y, z, r, mat, flat, n, m: ball(name, x, y, z, r, mat, r, r*flat, n, m)
    with at(0, y, 0): plate('Board', [[(-w, 0), (w, 0), (w, e), (0, h), (-w, e)]], .10, 'emaback', .004, 1, -.05)
    # A moulded frame laps over the picture: a broad outer strip and a thin inner one.
    line = lambda x, up: (x, y+h-abs(x)*k+up)
    for s in (-1, 1):
        rbox('Stile', s*(w-.006), y+e/2-.01, .004, .076, e-.02, .150, 'emastile', .010, 3); rbox('Stile bead', s*(w-.053), y+e/2, .062, .016, e-.05, .022, 'emastile', .006, 3)
    rbox('Lower rail', 0, y+.012, .004, 2*w+.068, .076, .156, 'emarail', .010, 3); rbox('Lower bead', 0, y+.058, .062, 2*w-.10, .016, .022, 'emarail', .006, 3)
    # The gable: barge boards that meet at the ridge, two boards of the roof stepped over them, and copper on top.
    out = w+.13
    for s in (-1, 1):
        order = lambda pts: pts if s > 0 else pts[::-1]
        plate('Barge', [order([line(s*.001, -.058), line(s*(out-.05), -.058), line(s*(out-.015), -.030), line(s*out, .020), line(s*.001, .020)])], .045, 'emabarge', .008, 3, .078)
        plate('Barge back', [order([line(s*.001, -.040), line(s*out, -.040), line(s*out, .020), line(s*.001, .020)])], .040, 'emabarge', .006, 2, -.125)
        plate('Roof', [order([line(s*.001, .018), line(s*(out+.030), .018), line(s*(out+.030), .046), line(s*.001, .046)])], .310, 'emabarge', .006, 2, -.155)
        plate('Roof top', [order([line(s*.001, .044), line(s*(out+.055), .044), line(s*(out+.055), .068), line(s*.001, .068)])], .350, 'emaroof', .006, 2, -.175)
        plate('Copper', [order([line(s*.001, .066), line(s*(out+.066), .066), line(s*(out+.066), .078), line(s*.001, .078)])], .372, 'copper', .003, 2, -.186)
        # Fittings on the ends of the barge boards, each held by nails with round heads.
        a, b = s*(out-.20), s*(out-.012)
        plate('End fitting', [order([line(a, -.052), line(s*(out-.055), -.052), line(s*(out-.022), -.026), line(b, .014), line(a, .014), line(a-s*.022, -.004), line(a-s*.010, -.019), line(a-s*.022, -.034)])], .005, 'gilt', .0018, 2, .123)
        for d in (.040, .095, .150): u, v = line(s*(out-.022-d), -.019); stud('Nail', u, v, .129, .0085, 'giltdark', .6, 14, 8)
    # The ridge: a gilt plate in the shape of the gable with a flower of six leaves.
    plate('Ridge fitting', [[line(-.17, -.052), line(0, -.066), line(.17, -.052), line(.19, -.019), line(.17, .014), line(0, .016), line(-.17, .014), line(-.19, -.019)]], .005, 'gilt', .0018, 2, .123)
    cx, cy = 0, y+h-.022
    for i in range(6): t = tau*i/6; stud('Leaf', cx+.026*sin(t), cy+.026*cos(t), .129, .0165, 'gilt', .45, 16, 8)
    stud('Heart', cx, cy, .133, .0125, 'giltdark', .8, 16, 10)
    for s in (-1, 1): u, v = line(s*.135, -.019); stud('Nail', u, v, .129, .0085, 'giltdark', .6, 14, 8)
    # The stand rests on two long stones, high enough to clear the stepping stones that lie before it.
    for s in (-1, 1): rbox('Footing', s*.82, -.035, .0, .285, .09, 1.02, 'granite', .016, 3)
    # The stand: two carved sills across, posts before and behind the board, and a rail through both.
    for s in (-1, 1):
        x = s*.82
        side = [(-.44, 0), (-.30, 0), (-.275, .022), (-.20, .030), (.20, .030), (.275, .022), (.30, 0), (.44, 0), (.452, .055), (.440, .098), (.405, .118), (.392, .140), (.350, .172), (.285, .180), (.262, .200), (-.262, .200), (-.285, .180), (-.350, .172), (-.392, .140), (-.405, .118), (-.440, .098), (-.452, .055)]
        profile('Sill', side, x-.095, x+.095, 'emasill', .010, 3)
        for z, top in ((.128, .375), (-.140, 1.36)):
            rbox('Post', x, (.16+top)/2, z, .105, top-.16, .088, 'emapost', .009, 3)
            rbox('Post cap', x, top+.007, z, .121, .018, .104, 'copper', .006, 3)
        # A brace from the back of the sill to the post.
        with at(x, .20, -.385, .42): rbox('Brace', 0, .24, .0, .062, .56, .058, 'emapost', .008, 3)
        for z, yy in ((.174, .262), (.174, .330)):
            stud('Bolt', x, yy, z, .0125, 'iron', .7, 14, 8)
            with at(x, yy, z-.002, half): lathe('Washer', [(0, 0), (.021, 0), (.021, .004), (.017, .006), (0, .006)], 'iron', 20)
        # The rail comes out beside the sill and is held by a wedge.
        rbox('Wedge', s*.962, .105, -.235, .030, .120, .024, 'emastile', .005, 2)
    rbox('Through rail', 0, .105, -.235, 2.02, .075, .046, 'emarail', .008, 3)
    for v in (.42, .98): rbox('Batten', 0, y+v, -.072, 2*w-.10, .085, .046, 'emarail', .008, 2)
    # Two lamps of black iron on the ground light the picture from below: ribs behind, a hood, a bow and a plate.
    for s in (-1, 1):
        # The one to the right stands on a stepping stone.
        x, z, u = s*.50, .58, -.005 if s > 0 else -.08
        with at(x, .135+u, z, -.62, 0):
            lathe('Lamp', [(0, -.092), (.030, -.092), (.036, -.086), (.036, -.074), (.058, -.070), (.066, -.060), (.068, .040), (.074, .046), (.074, .062), (.066, .064), (.062, .056)], 'lampiron', 40, cap=False)
            for i in range(4): lathe('Rib', [(.060, -.054+.018*i), (.076, -.054+.018*i), (.076, -.047+.018*i), (.060, -.047+.018*i)], 'lampiron', 40, cap=False)
            lathe('Reflector', [(.063, .057), (.052, .040), (.046, .034)], 'gilt', 40, cap=False); lathe('Lens', [(.060, .050), (.030, .056), (0, .058)], 'footlight', 32, cap=False)
            n = 18; b = Bulk('lampiron'); m = [(-1.25+2.5*i/(n-1)) for i in range(n)]
            v = [(r*sin(t), yy, -r*cos(t)) for r in (.074, .078) for yy in (.050, .115) for t in m]
            f = []
            for i in range(n-1): f += [(i, i+1, n+i+1, n+i), (2*n+i, 3*n+i, 3*n+i+1, 2*n+i+1), (n+i, n+i+1, 3*n+i+1, 3*n+i)]
            b.add(v, f); b.emit('Hood', .6)
        pipe('Bow', spline([(x+a, b+u, z) for a, b in ((-.082, .135), (-.084, .070), (-.070, .034), (0, .028), (.070, .034), (.084, .070), (.082, .135))], 5, False), .0065, 'lampiron', n=8)
        for d in (-1, 1): stud('Screw', x+d*.084, .135+u, z, .013, 'iron', 1, 14, 8)
        lathe('Foot plate', [(0, .001), (.085, .001), (.085, .009), (.078, .014), (.022, .016), (.020, .030), (0, .032)], 'lampiron', 36, x, u, z)
        pipe('Cable', spline([(x, .080+u, z-.055), (x+s*.03, .020+u, z-.11), (x+s*.08, -.070, z-.20), (s*.655, -.071, z-.34), (s*.664, -.071, -.10), (s*.664, -.073, -.44), (s*.69, -.095, -.56)], 7, False), .0055, 'cable', n=7)


def part(name, make, s=S, low=False):
    global fine
    fine = not low; begin(name)
    with at(s=s): make()
    pack(name); fine = True
part('ny-pine', kadomatsu); part('ny-pine-low', kadomatsu, low=True)
part('ny-ring', shimekazari); part('ny-ring-low', shimekazari, low=True)
part('ny-mochi', mochi, 1)
part('ny-ema', ema, 1)
save('new-year')


# --- Pictures for looking at the shapes; nothing of this is kept.
if 'look' in sys.argv:
    folder = Path(sys.argv[sys.argv.index('look')+1]); scene = bpy.context.scene
    scene.render.engine = 'CYCLES'; scene.cycles.samples = 48; scene.cycles.use_denoising = True
    try:
        pref = bpy.context.preferences.addons['cycles'].preferences
        for kind in ('OPTIX', 'CUDA', 'HIP'):
            try: pref.compute_device_type = kind
            except TypeError: continue
            pref.get_devices()
            if any(d.type == kind for d in pref.devices):
                for d in pref.devices: d.use = d.type == kind
                scene.cycles.device = 'GPU'; break
    except Exception as e: print('CPU', e)
    scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.74, .84, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    sun = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN')); sun.data.energy = 3.4; sun.data.angle = .05; sun.data.color = (1, .93, .82); sun.rotation_euler = (.85, .15, -.55); scene.collection.objects.link(sun)
    cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam')); scene.collection.objects.link(cam); scene.camera = cam
    def slab(name, size, loc, rot, color):
        bpy.ops.mesh.primitive_plane_add(size=size, location=loc, rotation=rot); o = bpy.context.object; m = bpy.data.materials.new(name); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = color; m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .9; o.data.materials.append(m); return o
    slab('Ground', 30, (0, 0, 0), (0, 0, 0), (.42, .33, .27, 1)); wall = slab('Wall', 30, (0, 0, 0), (half, 0, 0), (.20, .09, .05, 1))
    sets = {n: bpy.data.collections[n] for n in ('ny-pine', 'ny-pine-low', 'ny-ring', 'ny-ring-low', 'ny-mochi')}
    def picture(name, show, target, eye, lens, size, wall_at):
        for n, c in sets.items(): c.hide_render = n not in show
        moved = []
        for n, (dx, dy) in show.items():
            for o in sets[n].objects: o.location = (dx, 0, dy); moved.append(o)
        wall.location = (0, wall_at, 0)
        cam.location = (eye[0], -eye[2], eye[1]); cam.data.lens = lens
        cam.rotation_euler = (V((target[0], -target[2], target[1]))-cam.location).to_track_quat('-Z', 'Y').to_euler()
        scene.render.resolution_x, scene.render.resolution_y = size; scene.render.filepath = str(folder/(name+'.png')); bpy.ops.render.render(write_still=True)
        for o in moved: o.location = (0, 0, 0)
    picture('look-pine', {'ny-pine': (-.33, 0), 'ny-pine-low': (.45, 0)}, (.05, .58, 0), (.35, 1.0, 3.1), 62, (900, 900), .45)
    picture('look-pine-near', {'ny-pine': (0, 0)}, (0, .42, 0), (.25, .72, 1.25), 60, (900, 900), .45)
    picture('look-ring', {'ny-ring': (-.20, 1.5), 'ny-ring-low': (.22, 1.5)}, (0, 1.42, 0), (.12, 1.42, 1.5), 60, (900, 800), 0)
    picture('look-mochi', {'ny-mochi': (0, 0)}, (0, 1.12, 0), (1.3, 1.75, 5.2), 58, (900, 900), 2)
