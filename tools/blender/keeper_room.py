"""The room of the keeper of the town: a cabin of a spaceship with a round window, after the picture the keeper gave.
Every edge is softened, the cloth really fell (keeper_cloth.py), and the light of each kind of lamp is measured by
itself for every corner, so that the page can turn it up, down and into another colour (src/keeper-skin.js).
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/keeper_room.py -- [look <folder> [names]] [fast]
Writes assets/keeper/room.bin and assets/keeper-room.blend. Frame: src/keeper-room-plan.js."""
import bpy, bmesh, json, subprocess, sys, random, struct
import numpy as np
from math import *
from pathlib import Path
from mathutils import Vector, Matrix, Quaternion, noise
root = Path(__file__).resolve().parents[2]
ARGS = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
P = json.loads(subprocess.run(['node','--input-type=module','-e',"import('./src/keeper-room-plan.js').then(m=>console.log(JSON.stringify(m)))"], cwd=root, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; tau = 2*pi; rnd = random.Random(7)
W, D, H = P['size']['w']/2, P['size']['d']/2, P['size']['h']

# ---------------------------------------------------------------- finishes: colour, grain, roughness, metal, glow, which lamps
# grain: 0 none 1 painted metal 2 bare steel 3 deck 4 wood 5 knit 6 fleece 7 cotton 8 rug 9 hide 10 fur 11 leaf 12 plastic 13 picture
F = {
 'hull': ('3b4f72',1,.50,.55,0,0), 'hull2': ('4a5f85',1,.46,.55,0,0), 'hull3': ('293852',1,.55,.5,0,0), 'rib': ('425678',1,.42,.7,0,0), 'dark': ('20252e',1,.6,.3,0,0), 'edge': ('7183a3',2,.30,.95,0,0),
 'steel': ('7b8aa3',2,.28,1,0,0), 'chrome': ('94a2b8',2,.16,1,0,0), 'bolt': ('8796ae',2,.3,1,0,0), 'deck': ('35435e',3,.44,.65,0,0), 'deckgap': ('12151b',0,.9,0,0,0), 'black': ('14171c',12,.45,0,0,0), 'rubber': ('1b1d22',12,.8,0,0,0),
 'pipe': ('50617f',1,.36,.85,0,0), 'copper': ('a85f38',1,.34,.85,0,0), 'cable': ('1d2026',12,.55,0,0,0), 'cableo': ('c8692b',12,.5,0,0,0), 'cablep': ('a8486f',12,.5,0,0,0), 'cableb': ('2f4a6a',12,.5,0,0,0),
 'wood': ('8a5a36',4,.46,0,0,0), 'woodedge': ('6e4429',4,.5,0,0,0), 'cabinet': ('46587a',1,.45,.4,0,0), 'cream': ('cfc8b8',12,.5,0,0,0), 'orange': ('d0672c',12,.5,0,0,0), 'teal': ('2e7f86',12,.5,0,0,0), 'red': ('a8332f',12,.45,0,0,0), 'yellow': ('d6a63a',12,.5,0,0,0), 'blue': ('33568f',12,.45,0,0,0), 'white': ('e4e6e8',12,.45,0,0,0), 'silver': ('b4bac2',2,.25,1,0,0),
 'crt': ('2aa3b4',0,.5,0,.7,5), 'fluff': ('aabfdd',6,.95,0,0,0), 'quilt': ('95acd0',6,.95,0,0,0), 'sheet': ('93a8c8',7,.9,0,0,0), 'pillow': ('5f79a6',7,.9,0,0,0), 'pillow2': ('7790ba',7,.9,0,0,0), 'throw': ('4a689a',5,.95,0,0,0), 'towel': ('6e86b0',5,.95,0,0,0), 'mattress': ('8498ba',7,.9,0,0,0), 'sofa': ('59647c',9,.5,0,0,0), 'cushion': ('b0654a',5,.95,0,0,0), 'rug': ('8e95a2',8,1,0,0,0), 'seat': ('a59f92',9,.48,0,0,0),
 'plush': ('f0ece6',6,.95,0,0,0), 'plushb': ('c49a72',6,.95,0,0,0), 'plushp': ('e8b9b4',6,.95,0,0,0), 'eye': ('15120f',12,.12,0,0,0), 'cheek': ('e58f93',6,.95,0,0,0), 'cat': ('7c8292',10,.95,0,0,0), 'catw': ('e9e6e0',10,.95,0,0,0), 'nose': ('c98b88',12,.5,0,0,0), 'sisal': ('a58a62',5,.95,0,0,0), 'catbed': ('b9b2a6',6,.95,0,0,0),
 'leaf': ('4d7d4a',11,.5,0,0,0), 'leaf2': ('6b9a5c',11,.5,0,0,0), 'soil': ('2b2019',8,1,0,0,0), 'paper': ('d9d3c4',7,.9,0,0,0), 'note': ('c9b184',7,.9,0,0,0), 'card': ('a88a63',7,.9,0,0,0), 'glassy': ('9fc4cf',0,.05,.3,0,0),
 'cool': ('ffffff',0,.5,0,1,1), 'neono': ('ffffff',0,.5,0,1,2), 'neonp': ('ffffff',0,.5,0,1,3), 'lamp': ('ffffff',0,.5,0,1,5), 'ledo': ('ff9a4a',0,.5,0,.8,5), 'ledc': ('7fe8ee',0,.5,0,.7,5), 'ledr': ('ff5a48',0,.5,0,.8,5),
 'pic': ('ffffff',13,.22,0,1,6), 'sticker': ('ffffff',14,.6,0,0,0),
}
NAMES = list(F); SETS = ['cool','orange','pink','window','lamp','screen']
TINT = {'cool':(.50,.92,1.),'orange':(1.,.36,.11),'pink':(1.,.26,.52),'window':(.42,.56,1.),'lamp':(1.,.68,.38),'screen':(.45,.9,.95)}
lin = lambda h: [((n/255+.055)/1.055)**2.4 if n > 10 else n/3294.6 for n in bytes.fromhex(h)]
for n,(c,g,r,m,e,k) in F.items():
    a = bpy.data.materials.new(n); a.use_nodes = True; t = a.node_tree; b = next(x for x in t.nodes if x.type == 'BSDF_PRINCIPLED'); q = b.inputs
    q['Base Color'].default_value = (*lin(c),1); q['Roughness'].default_value = r; q['Metallic'].default_value = m
    if e: q['Emission Color'].default_value = (*([x*y for x,y in zip(lin(c),TINT[SETS[k-1]])]),1); q['Emission Strength'].default_value = 7*e if k < 4 else 2.2*e; q['Base Color'].default_value = (0,0,0,1)
    a.diffuse_color = (*lin(c),1)

# ---------------------------------------------------------------- gathering
V, Q, MI, UVS = [], [], [], {}          # one big heap of corners and faces
Fr = [Matrix()]
class at:
    def __init__(s, x=0, y=0, z=0, rz=0, rx=0, ry=0, k=1, m=None): s.m = m or Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(ry,4,'Y')@Matrix.Scale(k,4)
    def __enter__(s): Fr.append(Fr[-1]@s.m)
    def __exit__(s,*_): Fr.pop()
CELL = [.14]
class fine:
    def __init__(s, c): s.c = c
    def __enter__(s): CELL.append(s.c)
    def __exit__(s,*_): CELL.pop()
HEAPS = {}        # cell size -> what has to be cut that finely
def put(m, v, f, uv=None):
    h = HEAPS.setdefault(CELL[-1], ([],[],[],{})); o = len(h[0]); M = Fr[-1]; h[0].extend(tuple(M@Vector(p)) for p in v); i = NAMES.index(m)
    for n,q in enumerate(f):
        if uv: h[3][len(h[1])] = uv[n]
        h[1].append(tuple(o+a for a in q)); h[2].append(i)
def put_bm(m, bm):
    bm.verts.ensure_lookup_table(); bm.verts.index_update(); put(m, [v.co.copy() for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces]); bm.free()

def box(m, x, y, z, w, d, h, b=.010, seg=2):
    """Standing on z, its middle at x, y; b: how far its edges are rounded."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = (x+v.co.x*w, y+v.co.y*d, z+(v.co.z+.5)*h)
    b = min(b, min(w,d,h)*.48)
    if b > .0008: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=.5, affect='EDGES')
    put_bm(m, bm)
def soft(m, x, y, z, w, d, h, r=.06, puff=.02, seed=0, n=None):
    """A cushion: round edges and a belly."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = (v.co.x*w, v.co.y*d, v.co.z*h)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(r,min(w,d,h)*.45), segments=5, profile=.5, affect='EDGES'); long = lambda: [e for e in bm.edges if e.calc_length() > (n or .07)]
    for _ in range(5):
        e = long()
        if not e: break
        bmesh.ops.subdivide_edges(bm, edges=e, cuts=1, use_grid_fill=True)
    for v in bm.verts:
        p = v.co; k = lambda a, b: max(0,1-(2*a/b)**4); u, q, t = k(p.x,w), k(p.y,d), k(p.z,h); nn = noise.noise(Vector((p.x*6+seed*9,p.y*6,p.z*6+seed)))*.35
        p.z += (1 if p.z > 0 else -1)*puff*u*q*(1+nn); p.x += (1 if p.x > 0 else -1)*puff*q*t*.6; p.y += (1 if p.y > 0 else -1)*puff*u*t*.6
        v.co = (x+p.x, y+p.y, z+h/2+p.z)
    put_bm(m, bm)
def frame_to(a, b):
    a, b = Vector(a), Vector(b); d = b-a; return Matrix.Translation(a)@d.to_track_quat('Z','Y').to_matrix().to_4x4(), d.length
def lathe(m, prof, n=24, a0=0, a1=tau, smooth=True):
    """prof: [(r, z)] upwards on the outside."""
    full = abs(a1-a0-tau) < 1e-6; k = n if full else n+1; v = []; f = []; ends = []
    for r,z in prof:
        ends.append(len(v))
        if r < 1e-6: v.append((0,0,z)); continue
        v += [(r*cos(a0+(a1-a0)*i/n), r*sin(a0+(a1-a0)*i/n), z) for i in range(k)]
    for (r0,_),(r1,_),a,b in zip(prof,prof[1:],ends,ends[1:]):
        for i in range(n):
            j = (i+1)%k
            if r0 < 1e-6: f.append((a,b+j,b+i)[::-1])
            elif r1 < 1e-6: f.append((a+i,a+j,b))
            else: f.append((a+i,a+j,b+j,b+i))
    put(m, v, f)
def rod(m, a, b, r, n=14, cap=True, e=.15):
    M, L = frame_to(a, b); c = min(r*e, L*.3)
    with at(m=M): lathe(m, ([(0,0),(r-c,0)] if cap else [])+[(r,c),(r,L-c)]+([(r-c,L),(0,L)] if cap else []), n)
def spline(pts, step=.05):
    p = [Vector(q) for q in pts]; p = [p[0]*2-p[1]]+p+[p[-1]*2-p[-2]]; o = []
    for a,b,c,d in zip(p,p[1:],p[2:],p[3:]):
        n = max(2, round((c-b).length/step))
        for i in range(n): t = i/n; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o+[p[-2]]
def tube(m, pts, r, n=10, step=.05, curve=True, cap=True):
    p = spline(pts, step) if curve else [Vector(q) for q in pts]; rr = r if callable(r) else (lambda t: r); v = []; f = []; up = None
    for i,q in enumerate(p):
        t = (p[min(i+1,len(p)-1)]-p[max(i-1,0)]).normalized(); up = (up-t*up.dot(t)).normalized() if up is not None and (up-t*up.dot(t)).length > .01 else t.orthogonal().normalized(); s = t.cross(up); R = rr(i/(len(p)-1))
        v += [q+(up*cos(tau*j/n)+s*sin(tau*j/n))*R for j in range(n)]
        if i: f += [((i-1)*n+j,(i-1)*n+(j+1)%n,i*n+(j+1)%n,i*n+j) for j in range(n)]
    if cap: f += [tuple(range(n))[::-1], tuple(range((len(p)-1)*n,len(p)*n))]
    put(m, v, f)
def ball(m, x, y, z, a, b=None, c=None, n=14):
    b, c = b or a, c or a
    with at(x,y,z,m=Matrix.Translation((x,y,z))@Matrix.Diagonal((a,b,c,1))): lathe(m, [(0,-1)]+[(cos(t),sin(t)) for t in (-pi/2+pi*i/n for i in range(1,n))]+[(0,1)], n+4)
def bolt(x, y, z, n, r=.018, m='bolt'):
    M = Matrix.Translation((x,y,z))@Vector(n).to_track_quat('Z','Y').to_matrix().to_4x4()
    with at(m=M):
        if r < .0125: lathe(m, [(r*1.25,0),(r*.95,r*.7),(0,r*.8)], 6)
        else: lathe(m, [(r*1.35,0),(r*1.35,r*.22),(r*1.02,r*.26)], 12); lathe(m, [(r,r*.22),(r,r*.85),(r*.86,r*1.02),(0,r*1.02)], 6)
def picture(x, y, z, w, h, cell, m='pic', lift=.0):
    """A sheet that looks to -y of the frame; cell: where its drawing is on the sheet of pictures."""
    put(m, [(x-w/2,y-lift,z),(x+w/2,y-lift,z),(x+w/2,y-lift,z+h),(x-w/2,y-lift,z+h)], [(0,1,2,3)], [cell])

# ---------------------------------------------------------------- lamps
LAMPS = []
def area(k, p, n, w, h, e, along=None, spread=pi):
    li = bpy.data.lights.new('L','AREA'); li.shape = 'RECTANGLE'; li.size, li.size_y, li.energy, li.spread = w, h, e, spread; li.color = TINT[k]; o = bpy.data.objects.new('L',li); S.collection.objects.link(o)
    M = Fr[-1]; z = -(M.to_3x3()@Vector(n)).normalized(); x = (M.to_3x3()@Vector(along)).normalized() if along else z.orthogonal().normalized(); x = (x-z*x.dot(z)).normalized(); y = z.cross(x)
    o.matrix_world = Matrix.Translation(M@Vector(p))@Matrix((x,y,z)).transposed().to_4x4(); LAMPS.append((o,k)); return o
def spot(k, p, r, e):
    li = bpy.data.lights.new('L','POINT'); li.energy = e; li.shadow_soft_size = r; li.color = TINT[k]; o = bpy.data.objects.new('L',li); S.collection.objects.link(o); o.location = Fr[-1]@Vector(p); LAMPS.append((o,k))
GLOW = []      # tubes, for the haze around them: two ends and the set
def neon(k, pts, n, e=16, r=.021, clamps=True, curve=True):
    """A tube of light along pts, a hand's breadth before the wall whose normal is n."""
    m = {'cool':'cool','orange':'neono','pink':'neonp'}[k]; p = spline(pts,.07) if curve and len(pts) > 2 else [Vector(q) for q in pts]; n_ = [Vector(x).normalized() for x in (n if isinstance(n,list) else [n]*len(p))] if not isinstance(n,list) or len(n) == len(p) else None
    with fine(.5): tube(m, p, r, 10, curve=False)
    N = Vector(n if not isinstance(n,list) else n[len(n)//2]).normalized(); total = sum((b-a).length for a,b in zip(p,p[1:])); k_ = max(1, round(total/.55)); acc = 0
    for (a,b) in ((p[0],p[-1]),):
        for q, t in ((a,(p[1]-p[0]).normalized()),(b,(p[-2]-p[-1]).normalized())): rod('chrome', q-t*.05, q+t*.03, r*1.5, 14); box_at('dark', q-N*(r+.02)-t*.01, t, N, .07, .05, .05)
    step = total/k_; marks = [step*(i+.5) for i in range(k_)]; d = 0
    for a,b in zip(p,p[1:]):
        L = (b-a).length
        while marks and marks[0] <= d+L: q = a+(b-a)*((marks.pop(0)-d)/L); area(k, q+N*(r+.012), N, step*.96, .045, e*step, (b-a), pi)
        d += L
    M = Fr[-1]; GLOW.append((SETS.index(k), [tuple(M@q) for q in p[::max(1,len(p)//6)]]+[tuple(M@p[-1])]))
def box_at(m, p, x, z, w, d, h, b=.006):
    x, z = Vector(x).normalized(), Vector(z).normalized(); y = z.cross(x)
    with at(m=Matrix.Translation(p)@Matrix((x,y,z)).transposed().to_4x4()): box(m,0,0,-h/2,w,d,h,b)

# ---------------------------------------------------------------- the hull
ZC, NN = 2.35, 2.7
def contour(d=0):
    w, t = W-d, H-d; l = [(-4.52+d,0+d*.6),(-4.86+d,.17+d*.3),(-w,.52)]+[(-w,.52+(ZC-.52)*i/6) for i in range(1,7)]
    l += [(-w*abs(cos(a))**(2/NN), ZC+(t-ZC)*abs(sin(a))**(2/NN)) for a in (pi/2*i/22 for i in range(1,23))]
    return [Vector((x,0,z)) for x,z in l+[(-x,z) for x,z in l[::-1][1:]]]
C0 = contour(); LEN = [0]
for a,b in zip(C0,C0[1:]): LEN.append(LEN[-1]+(b-a).length)
FULL = LEN[-1]
def hull(s, d=0):
    """The point s metres along the hull from the floor on the left, d inside it, and the way inwards."""
    s = min(max(s,0),FULL-1e-6); i = next(i for i in range(len(LEN)-1) if LEN[i+1] >= s); t = (s-LEN[i])/(LEN[i+1]-LEN[i]); T = (C0[i+1]-C0[i]).normalized()
    A = (C0[i]-C0[i-1]).normalized() if i else T; B = (C0[i+2]-C0[i+1]).normalized() if i+2 < len(C0) else T; T = ((A+T)*(1-t)+(T+B)*t).normalized(); n = Vector((T.z,0,-T.x)); return C0[i].lerp(C0[i+1],t)+n*d, n
def plate(m, s0, s1, y0, y1, h=.045, c=.018, base=.0):
    """A piece of armour on the hull with a chamfer all round."""
    ns, ny = max(1,round((s1-s0)/.14)), max(1,round((y1-y0)/.16)); v = []; f = []
    def pt(s, y, d): p, n = hull(s, base+d); return (p.x, y, p.z)
    rings = [(0,0),(0,h-c),(c*.35,h-c*.3),(c,h)]
    def rim(o, d):
        a, b, e, g = s0+o, s1-o, y0+o, y1-o
        return [pt(a+(b-a)*i/ns,e,d) for i in range(ns)]+[pt(b,e+(g-e)*i/ny,d) for i in range(ny)]+[pt(b-(b-a)*i/ns,g,d) for i in range(ns)]+[pt(a,g-(g-e)*i/ny,d) for i in range(ny)]
    k = 2*(ns+ny)
    for o,d in rings: v += rim(o,d)
    for r in range(len(rings)-1): f += [(r*k+i,(r+1)*k+i,(r+1)*k+(i+1)%k,r*k+(i+1)%k) for i in range(k)]
    o = len(v); a, b, e, g = s0+c, s1-c, y0+c, y1-c; v += [pt(a+(b-a)*i/ns,e+(g-e)*j/ny,h) for j in range(ny+1) for i in range(ns+1)]; f += [(o+j*(ns+1)+i,o+(j+1)*(ns+1)+i,o+(j+1)*(ns+1)+i+1,o+j*(ns+1)+i+1) for j in range(ny) for i in range(ns)]
    put(m, v, f)
class on:
    """A frame on the hull: x along it upwards, y along the room, z inwards."""
    def __init__(s, t, y, d=0): p, n = hull(t,d); x = Vector((-n.z,0,n.x)); s.a = at(m=Matrix.Translation((p.x,y,p.z))@Matrix((x,n.cross(x),n)).transposed().to_4x4())
    def __enter__(s): s.a.__enter__()
    def __exit__(s,*_): s.a.__exit__()
def vent(w, h, m='hull3'):
    box('hull2',0,0,0,w,h,.03,.008); box(m,0,0,.024,w-.05,h-.05,.012,.004)
    k = int((h-.07)/.035)
    for i in range(k):
        with at(0,-h/2+.05+i*.035,.036,rx=.5): box('edge',0,0,0,w-.07,.022,.006,.002)
def cabinet(w, h, d=.12, m='hull2', grip=True):
    box(m,0,0,0,w,h,d,.022,3); box('hull',0,0,d-.004,w-.07,h-.07,.016,.007)
    for a in (-1,1):
        for b in (-1,1): bolt(a*(w/2-.022),b*(h/2-.022),d,(0,0,1),.008)
    if grip: tube('steel',[(-.06,-.02,d+.01),(-.055,-.02,d+.045),(.055,-.02,d+.045),(.06,-.02,d+.01)],.008,8,.02)
def console(w, h, seed, tall=.07):
    r = random.Random(seed); box('hull2',0,0,0,w,h,tall,.02,3); box('dark',0,0,tall-.003,w-.05,h-.05,.008,.004)
    u = -w/2+.06
    while u < w/2-.06:
        t = -h/2+.06
        while t < h/2-.05:
            k = r.random(); q = r.choice(('ledo','ledc','ledc','ledo','ledr'))
            if k < .42: box(q,u,t,tall+.004,.026,.016,.007,.003)
            elif k < .58:
                with at(u,t,tall+.004): lathe('steel',[(.013,0),(.012,.02),(.0,.021)],14)
            elif k < .85: box(r.choice(('black','cream','orange','hull3')),u,t,tall+.004,.03,.018,.010,.003)
            t += .036
        u += .046
exec((Path(__file__).parent/'keeper_machines.py').read_text(encoding='utf-8'))

bays = [(-3.50,-1.50),(-1.10,1.10),(1.50,3.36)]; ribs = [(-3.72,.40),(-1.30,.36),(1.30,.36),(3.56,.36)]
# the outer skin, behind everything
n = 60; l = [hull(FULL*i/n,-.02)[0] for i in range(n+1)]; put('dark', [(p.x,y,p.z) for y in (-D,D) for p in l], [(i,n+1+i,n+2+i,i+1) for i in range(n)])
used = {}
for bi,(y0,y1) in enumerate(bays):
    s = .05
    while s < FULL-.3:
        L = min(rnd.choice((.62,.8,.95,1.15)), FULL-.05-s); L = FULL-.05-s if FULL-.05-s-L < .4 else L; parts = [(y0,y1)] if rnd.random() < .35 else [(y0,y0+(y1-y0)*.5),(y0+(y1-y0)*.5,y1)] if rnd.random() < .6 else [(y0,y0+(y1-y0)*.32),(y0+(y1-y0)*.32,y1)]
        for a,b in parts:
            m = rnd.choice(('hull','hull','hull2','hull','hull3')); plate(m,s+.012,s+L-.012,a+.012,b-.012,rnd.choice((.04,.055,.075)))
            for u in (s+.05,s+L-.05):
                for y in (a+.05,b-.05):
                    with on(u,y,.05): bolt(0,0,0,(0,0,1),.011)
            used.setdefault(bi,[]).append((s,s+L,a,b))
        s += L
g = random.Random(99)
for bi,l_ in used.items():      # things on the armour: smaller plates, pipes, bolts, labels
    for s0,s1,a,b in l_:
        if s1-s0 < .5 or b-a < .5 or s0 < .5: continue
        for _ in range(g.choice((1,2,2,3))):
            w, h_ = g.uniform(.22,.55), g.uniform(.18,.5); s_, y_ = g.uniform(s0+w/2+.08,max(s0+w/2+.081,s1-w/2-.08)), g.uniform(a+h_/2+.08,max(a+h_/2+.081,b-h_/2-.08)); k = g.random()
            if s_+w/2 > s1-.05 or y_+h_/2 > b-.05 or any(s_+w/2 > p and s_-w/2 < q and y_+h_/2 > t and y_-h_/2 < o for p,q,t,o in BUSY): continue
            if k < .42: plate(g.choice(('hull2','hull','hull3','rib')),s_-w/2,s_+w/2,y_-h_/2,y_+h_/2,.03,.010,.05)
            elif k < .58:
                with on(s_,y_,.05): vent(min(w,.3),h_,'dark')
            elif k < .74:
                with on(s_,y_,.05): [rod('pipe',(-w/2,-.06+i*.06,.045),(w/2,-.06+i*.06,.045),.016,12) for i in range(3)]; [box('hull3',q,0,0,.04,.22,.075,.01) for q in (-w*.36,w*.36)]
            elif k < .86:
                with on(s_,y_,.05): box(g.choice(('orange','cream','hull3')),0,0,.02,.035,.16,.008,.002); box('hull3',.06,0,0,.20,.24,.03,.008)
            else:
                with on(s_,y_,.05): cabinet(min(w,.34),min(h_,.36),.09,g.choice(('hull2','hull3')))
for y,w in ribs:      # the arches
    prof = [(-w/2,0),(-w/2,.10),(-w/2+.03,.17),(-w/2+.07,.20),(-w*.16,.20),(-w*.13,.165),(w*.13,.165),(w*.16,.20),(w/2-.07,.20),(w/2-.03,.17),(w/2,.10),(w/2,0)]; k = len(prof); ns = 96; v = []
    for i in range(ns+1):
        for a,d in prof: p,_ = hull(FULL*i/ns,d); v.append((p.x,y+a,p.z))
    put('rib', v, [(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(ns) for j in range(k-1)])
    for i in range(1,30):
        for a in (-w/2+.045,w/2-.045):
            with on(FULL*i/30,y+a,.196): bolt(0,0,0,(0,0,1),.010)

# ---- light set into the arches: orange on the left, rose on the right
def arc_neon(k, y, s0, s1, e=15, d=.20):
    m = max(3,round((s1-s0)/.12)); pts = [hull(s0+(s1-s0)*i/m,d)[0]+Vector((0,y,0)) for i in range(m+1)]; neon(k, pts, hull((s0+s1)/2)[1], e, .022, curve=False)
for s0,s1 in ((1.15,1.95),(2.10,2.95),(3.10,3.85)): arc_neon('orange',1.30,s0,s1)
for s0,s1 in ((1.5,2.5),(2.65,3.6)): arc_neon('orange',-1.30,s0,s1,11)
for s0,s1 in ((3.05,3.95),(4.1,4.8)): arc_neon('pink',1.30,FULL-s1,FULL-s0,15)
for s0,s1 in ((3.1,4.0),): arc_neon('pink',-1.30,FULL-s1,FULL-s0,13)
arc_neon('orange',1.30,FULL-2.0,FULL-1.1,10)

# ---------------------------------------------------------------- the two ends: panels round a circle
def boundary(cx, cz, a):
    """How far it is from (cx, cz) to the hull in the direction a."""
    dx, dz = cos(a), sin(a); best = 9
    for p,q in zip(C0+[C0[0]],C0[1:]+[C0[0]]) if False else zip(C0,C0[1:]):
        ex, ez = q.x-p.x, q.z-p.z; det = dx*-ez+ex*dz
        if abs(det) < 1e-9: continue
        t = ((p.x-cx)*-ez+ex*(p.z-cz))/det; u = (dx*(p.z-cz)-dz*(p.x-cx))/det
        if t > 0 and -1e-6 <= u <= 1+1e-6: best = min(best,t)
    if dz < 0: best = min(best, cz/-dz)
    return best
def polar(m, cx, cz, r0, r1, a0, a1, y, out, h=.05, c=.016, gap=.012):
    """A plate on an end wall between two circles (r1 None: as far as the hull) and two rays. out: -1 looks to -y."""
    na = max(2,round((a1-a0)*(r0 if r1 is None else r1)/.16)); edge = [(a0+(a1-a0)*i/na) for i in range(na+1)]; R = [(r1 if r1 else boundary(cx,cz,a)-.10) for a in edge]
    if max(R)-r0 < .1: return
    nr = max(1,round((max(R)-r0)/.18)); v = []; f = []
    def pt(i, j, o, d):
        a = edge[i]; lo, hi = r0+gap+o, max(r0+gap+o+.004,R[i]-gap-o); r = lo+(hi-lo)*j/nr; k = (gap+o)/max(r,.2); a = a+k if i == 0 else a-k if i == na else a; return (cx+r*cos(a), y+out*d, cz+r*sin(a))
    ring = [(i,0) for i in range(na)]+[(na,j) for j in range(nr)]+[(i,nr) for i in range(na,0,-1)]+[(0,j) for j in range(nr,0,-1)]; k = len(ring)
    for o,d in ((0,0),(0,h-c),(c*.35,h-c*.3),(c,h)): v += [pt(i,j,o,d) for i,j in ring]
    for r in range(3): f += [(r*k+i,r*k+(i+1)%k,(r+1)*k+(i+1)%k,(r+1)*k+i) for i in range(k)]
    o = len(v); v += [pt(i,j,c,h) for j in range(nr+1) for i in range(na+1)]; f += [(o+j*(na+1)+i,o+j*(na+1)+i+1,o+(j+1)*(na+1)+i+1,o+(j+1)*(na+1)+i) for j in range(nr) for i in range(na)]
    put(m, v, f if out > 0 else [q[::-1] for q in f])
def end(y, out, cx, cz, r0, hole=None):
    a = [tau*i/72 for i in range(73)]; v = [(cx+r*cos(t),y,cz+r*sin(t)) for t in a for r in (r0-.02,boundary(cx,cz,t)+.02)]; f = [(2*i,2*i+2,2*i+3,2*i+1) for i in range(72)]; put('dark', v, f if out > 0 else [q[::-1] for q in f])
    r = random.Random(3 if out < 0 else 5); k = 12
    for i in range(k):
        t0, t1 = tau*i/k+.26, tau*(i+1)/k+.26; far = max(boundary(cx,cz,t0),boundary(cx,cz,t1)); cut = r0+r.uniform(.75,1.1)
        if far > cut+.7: polar(r.choice(('hull','hull2','hull')),cx,cz,r0,cut,t0,t1,y,out,r.choice((.05,.07))); polar(r.choice(('hull','hull3','hull2')),cx,cz,cut,None,t0,t1,y,out,r.choice((.045,.06,.08)))
        else: polar(r.choice(('hull','hull2')),cx,cz,r0,None,t0,t1,y,out,r.choice((.05,.07)))
w_ = P['window_']; R = w_['r']; wx, wz = w_['x'], w_['z']
end(D, -1, wx, wz, R+.66)
with at(wx, D, wz, rx=pi/2):      # z now points into the room
    with fine(.20):
        n = 96
        lathe('hull2', [(R+.02,-.30),(R,-.28),(R,.10),(R+.03,.135),(R+.09,.145)][::-1], n)
        lathe('hull3', [(R+.10,.05),(R+.09,.145)], n); lathe('rib', [(R+.09,.145),(R+.11,.155),(R+.30,.155),(R+.33,.135),(R+.33,.07)][::-1], n)
        lathe('hull2', [(R+.33,.09),(R+.35,.10),(R+.49,.10),(R+.50,.085)][::-1], n); lathe('dark', [(R+.50,.085),(R+.505,.045),(R+.60,.045),(R+.605,.085)][::-1], n); lathe('rib', [(R+.605,.085),(R+.62,.12),(R+.68,.12),(R+.70,.09),(R+.70,0)][::-1], n)
    for i in range(28): a = tau*(i+.5)/28; bolt((R+.205)*cos(a),(R+.205)*sin(a),.155,(0,0,1),.026)
    for i in range(56): a = tau*i/56; bolt((R+.42)*cos(a),(R+.42)*sin(a),.10,(0,0,1),.010)
    for i in range(8):        # brackets that hold the frame
        a = tau*(i+.5)/8
        with at(0,0,0,rz=a): box('edge',R+.34,0,.09,.34,.13,.05,.014,3); bolt(R+.24,0,.155,(0,0,1),.02); [bolt(R+.44,u,.14,(0,0,1),.014) for u in (-.038,.038)]
def rim_neon(k, a0, a1, e):
    m = 14; pts = [Vector((wx+(R+.552)*cos(a0+(a1-a0)*i/m),D-.075,wz+(R+.552)*sin(a0+(a1-a0)*i/m))) for i in range(m+1)]; neon(k, pts, (0,-1,0), e, .024, curve=False)
for a0,a1 in ((pi-.36,pi+.02),(pi+.09,pi+.42),(-.42,-.09),(-.02,.36)): rim_neon('cool',a0,a1,24)
ph = P['porthole']
with at(ph['x'], D-.05, ph['z'], rx=pi/2):
    r = ph['r']; lathe('chrome', [(r,-.05),(r,.12),(r+.03,.14)][::-1], 48); lathe('rib', [(r+.03,.14),(r+.13,.13),(r+.15,.1),(r+.15,0)][::-1], 48)
    for i in range(12): a = tau*i/12; bolt((r+.08)*cos(a),(r+.08)*sin(a),.135,(0,0,1),.013)
# the far end: a hatch that leads nowhere any more
end(-D, 1, 0, 1.9, 1.22)
with at(0,-D,1.9,rx=-pi/2):
    with fine(.2): lathe('rib', [(1.24,0),(1.24,.12),(1.2,.15),(1.02,.15),(.98,.12),(.98,.05)], 72); lathe('hull2', [(.98,.05),(.95,.09),(.60,.13),(.56,.10),(.0,.10)], 72); lathe('edge', [(.60,.128),(.60,.15),(.52,.15),(.52,.10)], 60)
    for i in range(20): a = tau*i/20; bolt(1.1*cos(a),1.1*sin(a),.15,(0,0,1),.022)
    for i in range(6):
        with at(0,0,0,rz=tau*i/6): box('edge',.77,0,.08,.30,.07,.07,.02)
    tube('orange',[(.3*cos(tau*i/24),.3*sin(tau*i/24),.30) for i in range(25)],.022,10,curve=False,cap=False); [rod('steel',(.3*cos(tau*i/3),.3*sin(tau*i/3),.30),(0,0,.27),.013) for i in range(3)]; rod('steel',(0,0,.08),(0,0,.30),.035)
for x in (-1.9,1.75): neon('cool',[(x,-D+.13,1.2),(x,-D+.13,2.7)],(0,1,0),11,.022)

# ---------------------------------------------------------------- the floor
put('deckgap', [(-W,-D,-.03),(W,-D,-.03),(W,D,-.03),(-W,D,-.03)], [(0,1,2,3)])
with fine(.10):
    ys = [-4,-2.9,-1.8,-.7,.4,1.5,2.6,3.9]; r = random.Random(11)
    for j,(a,b) in enumerate(zip(ys,ys[1:])):
        xs = [-4.62,-3.1,-1.55,0,1.55,3.1,4.62] if j%2 else [-4.62,-3.9,-2.3,-.8,.8,2.3,3.9,4.62]
        for x0,x1 in zip(xs,xs[1:]):
            box('deck' if r.random() < .84 else 'hull3',(x0+x1)/2,(a+b)/2,-.03,x1-x0-.014,b-a-.014,.03+r.choice((0,0,.0015)),.006,1)
            for u in (x0+.06,x1-.06):
                for v_ in (a+.06,b-.06):
                    with at(u,v_,-.0005): lathe('bolt',[(.014,0),(.013,.002),(0,.002)],10)
# skirting with a line of light along both walls
for s in (-1,1):
    box('hull3',s*4.66,0,0,.14,7.9,.13,.02)
    for y in (-2.55,0,2.45) if s > 0 else (.9,):
        neon('orange' if s > 0 else 'cool',[(s*4.56,y-.55,.075),(s*4.56,y+.55,.075)],(-s,0,.25),5,.012)

# ---------------------------------------------------------------- overhead: lamps, pipes, cables
for y in (2.45,0,-2.45):
    with at(0,y,H-.20,rx=pi):
        box('hull2',0,0,-.02,1.9,.52,.15,.03,3); box('edge',0,0,.11,1.72,.34,.03,.01); box('cool',0,0,.135,1.56,.20,.016,.006)
        for a in (-.86,.86): [bolt(a,b,.13,(0,0,1),.013) for b in (-.2,.2)]
        area('cool',(0,0,.17),(0,0,1),1.5,.18,34 if y > 1 else 24,(1,0,0))
for x,k,t in ((-1.95,'orange',.55),(1.95,'pink',-.55)):
    for y,L in ((2.35,1.5),(.0,1.5)):
        with at(x,y,H-.34,ry=pi-t):
            box('hull3',0,0,-.05,.46,L+.3,.16,.05,3); box('dark',0,0,.10,.30,L+.10,.02,.01); [box('edge',0,s*(L/2+.1),.06,.40,.08,.10,.015) for s in (-1,1)]
            neon(k,[(-.05,-L/2+.06,.155),(-.05,L/2-.06,.155)],(0,0,1),17,.024); neon(k,[(.07,-L/2+.06,.155),(.07,L/2-.06,.155)],(0,0,1),7,.016)
def run(m, s, d, r, y0=-3.9, y1=3.85, flanges=3):
    p, n = hull(s,d); rod(m,(p.x,y0,p.z),(p.x,y1,p.z),r,18); q = random.Random(int(s*100))
    for i in range(flanges): y = y0+(y1-y0)*(i+.5)/flanges+q.uniform(-.3,.3); rod('steel',(p.x,y-.03,p.z),(p.x,y+.03,p.z),r*1.28,18); rod('steel',(p.x,y+.05,p.z),(p.x,y+.07,p.z),r*1.2,18)
    for y,_ in ribs: box_at('hull3',(p.x-n.x*d*.4,y,p.z-n.z*d*.4),(0,1,0),n,.06,r*2.6,d*.9)
for s,d,r,m in ((3.95,.30,.075,'pipe'),(4.18,.27,.045,'copper'),(4.35,.25,.03,'pipe'),(4.75,.26,.055,'steel')): run(m,s,d,r); run(m if m != 'copper' else 'pipe',FULL-s-.1,d,r)
for s,d,r in ((3.4,.25,.02),(3.48,.25,.014)): run('cable',s,d,r,flanges=0)
r = random.Random(21)
for i in range(14):      # cables that hang from one thing to the next
    side = -1 if i%2 else 1; s = r.uniform(3.3,4.9); y = r.uniform(-2.9,3.1); y2 = y+r.uniform(.5,1.1)*r.choice((-1,1)); y2 = max(-3.3,min(3.35,y2)); s2 = s+r.uniform(-.6,.5); a, na = hull(s if side < 0 else FULL-s,.12); b, nb = hull(s2 if side < 0 else FULL-s2,.12); c = (a+b)/2+(na+nb)*.10+Vector((0,0,-r.uniform(.12,.32)))
    a.y, b.y, c.y = y, y2, (y+y2)/2; tube(r.choice(('cableo','cable','cablep','cable','cableo')),[a-na*.08,a+na*.05,c,b+nb*.05,b-nb*.08],r.choice((.012,.016,.02)),8,.06); [rod('steel',q-n_*.05,q+n_*.02,.028,12) for q,n_ in ((a,na),(b,nb))]

# ---- on the head of the bed
mochi_ = ((-4.80,-1.34,.62,'plushb'),(-4.80,-2.62,.72,'plush'))
# ---- what is bolted to the hull
for s,y,w,h,k in ((3.55,2.35,.5,.56,'c'),(3.5,.1,.6,.5,'v'),(1.7,-3.1,.6,.5,'c'),(3.6,-2.4,.5,.5,'c')):
    with on(FULL-s,y,.06): vent(w,h) if k == 'v' else cabinet(w,h,rnd.uniform(.09,.17))
fit_out()
# on the window wall, left and right of the glass
def wallthing(x, z, f):
    with at(x,D-.05,z,rx=pi/2): f()
wallthing(3.25,2.05,lambda: cabinet(.62,.62,.17)); wallthing(3.1,1.2,lambda: vent(.5,.36)); wallthing(-3.55,3.9,lambda: cabinet(.56,.40,.14)); wallthing(-4.15,1.4,lambda: console(.34,.5,8)); wallthing(2.95,3.35,lambda: vent(.34,.46)); wallthing(-2.75,4.35,lambda: vent(.42,.26))
tube('cablep',[(3.25,D-.12,2.36),(3.25,D-.16,2.9),(3.2,D-.16,3.1),(3.2,D-.14,4.3),(2.7,D-.3,4.72)],.032,12); tube('cableo',[(-3.3,D-.14,3.95),(-3.0,D-.18,3.9),(-2.75,D-.17,4.0),(-2.72,D-.12,4.25)],.016,10)
for a0,a1,d,r_,m in ((.50,1.38,1.30,.030,'pipe'),(.46,1.30,1.42,.018,'copper'),(1.80,2.72,1.24,.034,'pipe'),(1.84,2.62,1.36,.016,'cable'),(1.84,2.66,1.41,.016,'cableo')):      # pipes that follow the window
    pts = [(wx+(R+d)*cos(a0+(a1-a0)*i/22),D-.14,wz+(R+d)*sin(a0+(a1-a0)*i/22)) for i in range(23)]; tube(m,[(pts[0][0],D,pts[0][2])]+pts+[(pts[-1][0],D,pts[-1][2])],r_,14,.06); [box_at('hull3',(wx+(R+d)*cos(t),D-.10,wz+(R+d)*sin(t)),(-sin(t),0,cos(t)),(0,-1,0),.05,r_*2.8,.12) for t in (a0+.12,(a0+a1)/2,a1-.12)]
for x,z,w,h_ in ((-3.05,3.62,.46,.34),(2.85,4.15,.40,.30),(4.05,2.9,.5,.5),(4.15,1.35,.42,.62),(-4.35,2.35,.36,.5),(-2.62,1.95,.28,.36),(2.66,2.35,.26,.44),(3.7,.55,.6,.34)): wallthing(x,z,lambda: (cabinet if int(x*100)%2 else vent)(w,h_))
for x,z,w,h_ in ((-3.1,1.0,.6,.5),(-2.9,3.1,.5,.6),(-1.9,4.3,.7,.3),(1.4,4.4,.5,.34),(3.2,.9,.5,.6),(.0,3.85,.8,.3),(1.6,.7,.5,.4)):      # the wall with the hatch
    with at(x,-D+.05,z,rz=pi,rx=pi/2): (cabinet if int(x*10)%2 else vent)(w,h_)
for a in (.62,2.45): neon('pink' if a < 1 else 'orange',[(wx+(R+1.02)*cos(a+u),D-.12,wz+(R+1.02)*sin(a+u)) for u in [-.16+.32*i/8 for i in range(9)]],(0,-1,0),15,.022,curve=False)

# ---------------------------------------------------------------- the loft and its stairs
Lf = P['loft']; lx, ly0, ly1, lz = Lf['x'], Lf['y0'], Lf['y1'], Lf['z']
with fine(.12):
    for i in range(6):
        a = ly0+(ly1-ly0)*i/6; b = ly0+(ly1-ly0)*(i+1)/6; box('deck',(lx+4.96)/2,(a+b)/2,lz-.035,4.96-lx-.03,b-a-.014,.035,.006,1); box('hull3',(lx+4.96)/2,(a+b)/2,lz-.085,4.96-lx-.05,b-a-.02,.04,.01,1)
for y in [ly0+.05+(ly1-ly0-.1)*i/4 for i in range(5)]: box('rib',(lx+4.9)/2,y,lz-.21,4.9-lx,.09,.13,.012)
box('rib',lx+.03,(ly0+ly1)/2,lz-.20,.10,ly1-ly0,.215,.018,3); box('edge',lx-.025,(ly0+ly1)/2,lz-.14,.02,ly1-ly0-.1,.07,.006); [bolt(lx-.036,ly0+.15+(ly1-ly0-.3)*i/22,lz-.105,(-1,0,0),.011) for i in range(23)]
neon('pink',[(lx+.17,-.6,lz-.16),(lx+.17,1.2,lz-.16)],(0,0,-1),12,.018); neon('orange',[(lx+.17,1.5,lz-.16),(lx+.17,3.2,lz-.16)],(0,0,-1),12,.018)
box('lamp',4.0,-1.5,lz-.10,.5,.14,.012,.004); area('lamp',(4.0,-1.5,lz-.13),(0,0,-1),.5,.14,9); box('lamp',4.0,1.5,lz-.10,.5,.14,.012,.004); area('lamp',(4.0,1.5,lz-.13),(0,0,-1),.5,.14,8)
for y in (ly1-.12,.3,-1.9): rod('pipe',(lx+.12,y,0),(lx+.12,y,lz-.2),.045,18); [rod('steel',(lx+.12,y,z),(lx+.12,y,z+.05),.062,18) for z in (.02,1.2,lz-.28)]
St = P['stairs']; sx0, sx1, sy0, sy1, N_ = St['x0'], St['x1'], St['y0'], St['y1'], St['steps']
def rail(a, b, posts, h=.98, n=(0,0,1)):
    a, b = Vector(a), Vector(b)
    for k,r_ in ((h,.032),(h*.52,.020)): rod('steel',a+Vector((0,0,k)),b+Vector((0,0,k)),r_,14)
    for i in range(posts): p = a.lerp(b,i/(posts-1)); rod('steel',p,p+Vector((0,0,h)),.027,14); rod('hull3',p,p+Vector((0,0,.045)),.05,16); rod('steel',p+Vector((0,0,h-.05)),p+Vector((0,0,h-.02)),.036,14); ball('steel',p.x,p.y,p.z+h,.036)
rail((lx+.05,ly0+.1,lz),(lx+.05,sy0-.02,lz),2); rail((lx+.05,sy1+.03,lz),(lx+.05,ly1-.05,lz),6)
for y in (sy0+.03,sy1-.03):      # the two cheeks of the stairs
    M, L = frame_to((sx0-.05,y,-.02),(sx1+.02,y,lz-.06)); a = atan2(lz-.04,sx1-sx0+.07)
    with at(sx0-.05,y,0,ry=-a):
        g_ = -1 if y < (sy0+sy1)/2 else 1; box('rib',L/2,0,-.15,L,.07,.29,.020,3); box('hull2',L/2,g_*.038,-.11,L-.16,.014,.21,.012,3); box('dark',L*.40,g_*.046,-.035,L*.24,.010,.075,.02,3); neon('orange',[(L*.30,g_*.060,.002),(L*.50,g_*.060,.002)],(0,g_,0),9,.015)
        for u in (.20,L*.68,L-.28): rod('hull3',(u,g_*.03,0),(u,g_*.062,0),.062,22); rod('steel',(u,g_*.06,0),(u,g_*.078,0),.036,6)
        [bolt(u,g_*.045,v_,(0,g_,0),.009) for u in (.36,L*.6,L-.5) for v_ in (-.07,.06)]
    rail((sx0+.10,y,.24),(sx1-.02,y,lz),4,.92)
for i in range(N_-1):
    z = lz*(i+1)/N_; x = sx0+(sx1-sx0)*(i+.5)/N_; box('deck',x,(sy0+sy1)/2,z-.035,.25,sy1-sy0-.09,.035,.008); box('edge',x-.118,(sy0+sy1)/2,z-.037,.018,sy1-sy0-.10,.041,.006)
    for j in range(5): box('hull3',x-.06+j*.045,(sy0+sy1)/2,z-.002,.016,sy1-sy0-.16,.005,.002,1)
    if i%2 == 0: neon('orange',[(x+.02,sy0+.14,z-.055),(x+.02,sy1-.14,z-.055)],(0,0,-1),3.2,.010)
# up there
rod('steel',(3.62,2.72,lz),(3.62,2.72,lz+1.02),.03,16); [rod('steel',(3.62,2.72,lz+.45),(3.62+.42*cos(a),2.72+.42*sin(a),lz+.01),.014) for a in (.4,2.5,4.6)]
with at(3.62,2.72,lz+1.12,rx=pi/2-.10):        # the telescope, towards its porthole
    lathe('white',[(0,-.42),(.05,-.42),(.05,-.34),(.072,-.32),(.072,.20),(.085,.22),(.085,.50),(.078,.52),(.0,.50)],28); lathe('black',[(.055,-.48),(.055,-.40)],20); lathe('copper',[(.074,-.02),(.080,0),(.074,.03)],28); rod('steel',(0,.09,-.30),(0,.09,-.05),.016)
with fine(.1):
    for z in (lz+.02,lz+.46,lz+.90): box('wood',4.52,-.2,z,.40,3.0,.028,.006)
    for y in (-1.68,-.2,1.28): box('hull3',4.54,y,lz,.36,.03,.94,.006)
    for x,z,r_,m in ((3.55,lz,.27,'cat'),): pass
# cat tower at the back of the loft
with at(3.5,-3.05,lz):
    soft('catbed',0,0,0,.72,.60,.06,.028,.004); rod('sisal',(-.18,0,.05),(-.18,0,.95),.055,18); rod('sisal',(.20,.1,.05),(.20,.1,.60),.055,18); soft('catbed',.20,.1,.60,.42,.40,.05,.024,.004)
    with at(-.18,0,.95): lathe('catbed',[(0,0),(.22,.0),(.26,.05),(.27,.13),(.24,.15),(.20,.10),(.17,.07),(0,.06)],32)
    tube('cable',[(.34,.1,.60),(.36,.1,.42)],.004,6); ball('cheek',.36,.1,.40,.028)

# ---------------------------------------------------------------- the bed
Bd = P['bed']; bx0, bx1, by0, by1, bt = Bd['x0'], Bd['x1'], Bd['y0'], Bd['y1'], Bd['top']; cy = (by0+by1)/2
box('hull2',(bx0+bx1)/2,cy,.04,bx1-bx0+.04,by1-by0+.06,.24,.04,3); [box('dark',bx1-.35-i*.72,by1+.032,.09,.60,.012,.13,.006) for i in range(3)]; [box('steel',bx1-.35-i*.72,by1+.045,.15,.16,.02,.02,.008) for i in range(3)]
soft('mattress',(bx0+.06+bx1)/2,cy,.27,bx1-bx0-.06,by1-by0-.05,bt-.27,.07,.006)
# the head: a console along the wall with switches, a shelf and a reading lamp
box('hull2',bx0-.10,cy,0,.26,by1-by0+.34,.98,.03,3); box('hull',bx0+.035,cy,.52,.03,by1-by0+.1,.40,.014); box('edge',bx0-.09,cy,.975,.30,by1-by0+.38,.03,.012)
with at(bx0+.05,by1-.2,.72,rz=pi/2,rx=pi/2): console(.34,.22,4,.02)
with fine(.05):
    cl = {k: v for f_ in ('quilt',) for k,v in np.load(root/'assets'/('keeper-%s.npz'%f_)).items()}
    def grown(key, by, rough, scale):
        """A cloth a little fuller than it fell, with the small creases of a cover."""
        k_ = bpy.data.meshes.new('k'); k_.from_pydata(cl[key+'_v'].tolist(),[],cl[key+'_f'].tolist()); bm = bmesh.new(); bm.from_mesh(k_); [bmesh.ops.smooth_vert(bm,verts=bm.verts[:],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True) for _ in range(2)]; bm.to_mesh(k_); bm.free()
        if key != 'quilt':
            o_ = bpy.data.objects.new('k',k_); S.collection.objects.link(o_); o_.modifiers.new('s','SUBSURF').levels = 1; bpy.context.view_layer.update(); k_ = bpy.data.meshes.new_from_object(o_.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o_,do_unlink=True)
        v = np.array([tuple(p.co) for p in k_.vertices]); f = np.array([tuple(p.vertices) for p in k_.polygons]); n = np.zeros_like(v); c_ = np.cross(v[f[:,2]]-v[f[:,0]],v[f[:,3]]-v[f[:,1]]); [np.add.at(n,f[:,k],c_) for k in range(4)]; n /= np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        w = np.array([by+rough*(1-2*abs(noise.noise(Vector(p)*scale)))+rough*.5*noise.noise(Vector(p)*scale*2.7+Vector((4,1,2))) for p in v]); w += .042*cl[key+'_b']*np.clip(n[:,2]+.75,0,1) if key+'_b' in cl else 0; return (v+n*w[:,None]).tolist(), [tuple(int(i) for i in q) for q in f]
    for s_,(x,y,z,w,d,h,lean,turn,m) in enumerate(((bx0+.20,cy-.47,.245,.82,.54,.33,1.10,.04,'pillow'),(bx0+.20,cy+.46,.245,.82,.54,.33,1.06,-.06,'pillow2'),(bx0+.52,cy+.06,.215,.60,.46,.29,.92,.20,'pillow'))):
        n = 46; v = []; f = []
        for side in (1,-1):
            o = len(v)
            for j in range(n+1):
                for i in range(n+1):
                    p, q = -cos(pi*i/n), -cos(pi*j/n); k = max(0,(1-abs(p)**2.6)*(1-abs(q)**2.6))**.54; X = p*w/2*(1-.10*(1-q*q)*abs(p)**2); Y = q*d/2*(1-.10*(1-p*p)*abs(q)**2); rim = max(abs(p),abs(q))**4; t = atan2(q*d,p*w)
                    cr = .026*(1-2*abs(noise.noise(Vector((t*2.2+s_*5,(abs(p)+abs(q))*.7,s_)))))*(.35+rim)+.019*noise.noise(Vector((p*2.2+s_*7,q*2.2,s_)))+.014*(1-2*abs(noise.noise(Vector((p*3.1+q*1.2,q*2.2-p,s_+3)))))-.007
                    v.append((X,Y,side*(h/2*k+cr*min(1,k*2.4))+.020*noise.noise(Vector((p*1.3,q*1.3,s_*5+1)))))
            f += [((o+j*(n+1)+i,o+j*(n+1)+i+1,o+(j+1)*(n+1)+i+1,o+(j+1)*(n+1)+i) if side > 0 else (o+(j+1)*(n+1)+i,o+(j+1)*(n+1)+i+1,o+j*(n+1)+i+1,o+j*(n+1)+i)) for j in range(n) for i in range(n)]
        with at(x,y,bt+z,rz=pi/2+turn,rx=lean): put(m,v,f)
    quilt, qf = grown('quilt',.016,.011,7); put('quilt',quilt,qf); quilt = np.array(quilt)
    # the top turned back: a thick roll of long wool across the bed
    hw = (by1-by0)/2; path = spline([(0,-hw-.15,.20),(0,-hw-.13,.44),(0,-hw-.02,.655),(0,-hw*.6,.715),(0,0,.725),(0,hw*.6,.715),(0,hw+.02,.655),(0,hw+.13,.44),(0,hw+.15,.20)],.030); v = []; k = 30; s_ = 0
    for i,p in enumerate(path):
        T = (path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized(); s_ += (p-path[i-1]).length if i else 0; nz = Vector((0,-T.z,T.y)); e = min(1,min(i,len(path)-1-i)/5+.05)**.5; lump = abs(sin(pi*s_/.33+.5*noise.noise(Vector((s_*2,1,1)))))**.45
        for j in range(k): a = tau*j/k; w = (.74+.30*lump+.10*noise.noise(Vector((cos(a)*1.3,sin(a)*1.3,s_*5))))*e; q_ = Vector((cos(a)*.205*w,0,0))+nz*(sin(a)*(.112 if sin(a) > 0 else .075)*w); v.append((bx0+.98+.030*noise.noise(Vector((s_*1.7,3,3)))+q_.x, cy+p.y+q_.y, p.z+q_.z))
    put('fluff',v,[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j)[::-1] for i in range(len(path)-1) for j in range(k)]+[tuple(range(k)),tuple((len(path)-1)*k+j for j in range(k))[::-1]])
    # the throw: it spans the duvet like a skin (the hull of every slice), and lies in folds that run across the bed
    def slice_(x0):
        p = quilt[np.abs(quilt[:,0]-x0) < .07][:,1:]; p = p[np.lexsort((p[:,1],p[:,0]))]; h_ = []
        for q in p[::-1]:
            while len(h_) > 1 and (h_[-1][0]-h_[-2][0])*(q[1]-h_[-2][1])-(h_[-1][1]-h_[-2][1])*(q[0]-h_[-2][0]) <= 0: h_.pop()
            h_.append(q)
        h_ = np.array([(h_[0][0],.05)]+[tuple(q) for q in h_]+[(h_[-1][0],.05)]); d = np.r_[0,np.cumsum(np.hypot(*np.diff(h_,axis=0).T))]; t = np.linspace(0,1,161); return np.c_[np.interp(t*d[-1],d,h_[:,0]),np.interp(t*d[-1],d,h_[:,1])]
    xs_ = np.linspace(bx1-1.25,bx1+.20,26); SL = np.array([slice_(min(x,bx1-.03)) for x in xs_])
    for _ in range(3): SL[1:-1] = (SL[:-2]+2*SL[1:-1]+SL[2:])/4
    for _ in range(6): SL[:,1:-1] = (SL[:,:-2]+2*SL[:,1:-1]+SL[:,2:])/4
    nu, nv = 120, 150; G = np.zeros((nv+1,nu+1,3))
    for j in range(nv+1):
        t = .045+j/nv*.90; e = abs(t-.5)*2
        for i in range(nu+1):
            a = i/nu; ph_ = a*3.9+.75*noise.noise(Vector((t*2.4,1.7,a*1.2)))+.16*noise.noise(Vector((t*7,a*3,4))); wide = .58+.24*e**2; x = bx1-.42-.34*(t-.5)+(a-.5)*wide+.03*noise.noise(Vector((t*3,5,1)))
            s_ = sin(tau*ph_); amp = (.056+.030*e)*(.80+.9*noise.noise(Vector((floor(ph_)*3.1,t*1.5,7)))); x += .016*sin(2*tau*ph_)*(1+.5*e)
            f_ = np.clip((x-xs_[0])/(xs_[-1]-xs_[0])*25,0,24.999); k_ = int(f_); g_ = t*160; l_ = min(int(g_),159); P_ = lambda l: (SL[k_,l]*(1-f_+k_)+SL[k_+1,l]*(f_-k_)); q = P_(l_)*(1-g_+l_)+P_(l_+1)*(g_-l_); T = P_(min(l_+3,160))-P_(max(l_-3,0)); T /= np.hypot(*T)+1e-9
            out_ = .026+amp*(s_*.5+.5)**1.15+.006*noise.noise(Vector((x*16,t*26,2))); G[j,i] = (x,q[0]+T[1]*out_,q[1]-T[0]*out_)
    tv = G.reshape(-1,3); w = nu+1; tf = [(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(nv) for i in range(nu)]; o = len(tv); nrm = np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0)).reshape(-1,3); nrm /= np.linalg.norm(nrm,axis=1,keepdims=True)+1e-9; up = nrm[o//2,2] > 0
    if not up: tf = [q[::-1] for q in tf]; nrm = -nrm
    rim = [j*w for j in range(nv+1)]+[nv*w+i for i in range(1,nu+1)]+[j*w+nu for j in range(nv-1,-1,-1)]+[i for i in range(nu-1,0,-1)]; rim = rim if up else rim[::-1]
    put('throw',(tv+nrm*.006).tolist()+(tv-nrm*.006).tolist(),tf+[tuple(o+i for i in q[::-1]) for q in tf]+[(b,a,a+o,b+o)[::-1] for a,b in zip(rim,rim[1:]+rim[:1])])

# ---------------------------------------------------------------- the desk under the window
Dk = P['desk']; dx0, dx1, dy0, dy1, dt, dw = Dk['x0'], Dk['x1'], Dk['y0'], Dk['y1'], Dk['top'], Dk['wing']
with fine(.05):
    L = (dx1-dx0)/4
    for i in range(4): box('wood',dx0+L*(i+.5),(dy0+dy1)/2,dt-.045,L-.004,dy1-dy0,.045,.007,3)
    box('wood',(dx0+dw['x1'])/2,(dw['y0']+dy0)/2-.002,dt-.045,dw['x1']-dx0,dy0-dw['y0']-.004,.045,.007,3)
box('rib',(dx0+dx1)/2,dy1-.06,dt-.11,dx1-dx0-.1,.05,.065,.01); box('rib',(dx0+dx1)/2,dy0+.08,dt-.10,dx1-dx0-.2,.04,.055,.01)
def drawers(x, y, w, d, h, n, rz=0):
    with at(x,y,0,rz=rz):
        box('cabinet',0,0,.03,w,d,h-.03,.014); k = (h-.07)/n
        for i in range(n): z = .05+i*k; box('hull2',0,-d/2-.006,z,w-.04,.022,k-.016,.008); tube('steel',[(-.07,-d/2-.015,z+k*.62),(-.065,-d/2-.05,z+k*.62),(.065,-d/2-.05,z+k*.62),(.07,-d/2-.015,z+k*.62)],.007,8,.02); box('paper',0,-d/2-.0185,z+k*.25,.08,.003,.03,.001)
drawers(-1.72,3.06,.50,.74,dt-.05,3); drawers(1.98,3.06,.52,.74,dt-.05,3); drawers(-2.44,2.24,.66,.62,dt-.05,2,pi/2)
for x in (dx1-.06,): rod('steel',(x,dy0+.06,0),(x,dy0+.06,dt-.05),.022)
# the computer
SCREEN = {'main':(0,0),'left':(1,0),'right':(2,0),'small':(3,0)}
def monitor(x, y, w, h, a, cell, z=dt, lift=.13, arm=False):
    with at(x,y,z,rz=a):
        box('black',0,0,lift,w+.03,.022,h+.035,.008,3); box('dark',0,.022,lift+.06,w*.6,.035,h*.6,.014); picture(0,-.0117,lift+.018,w,h,cell)
        if not arm: box('black',0,.05,0,.26,.17,.012,.005); box('steel',0,.055,.01,.05,.022,lift+.12,.008)
        area('screen',(0,-.03,lift+h/2),(0,-1,-.1),w,h,2.6*w*h/.15)
monitor(-.95,3.24,.60,.345,.20,0); monitor(.02,3.30,.66,.375,0,1); monitor(-.47,3.36,.24,.34,.06,2); monitor(-1.62,3.22,.40,.27,.42,3,lift=.24)
with fine(.03):
    box('black',-.02,2.86,dt,.44,.145,.018,.006,3)
    for j in range(5):
        for i in range(14): box('cream' if (i+j*3)%17 else 'orange',-.02-.195+i*.030,2.86-.052+j*.026,dt+.017,.025,.021,.008,.003,1)
    box('black',-.02,2.86-.052,dt+.0172,.17,.021,.0085,.003,1)
    soft('black',.33,2.86,dt,.062,.105,.034,.016,.002); box('dark',.30,2.86,dt-.001,.32,.25,.0035,.001)
    with at(.72,2.90,dt,rz=.5):        # headphones, lying
        tube('black',[(.085*cos(a),.085*sin(a)+.02,.045+.0*a) for a in [pi*i/12 for i in range(13)]],.011,10,.02); [rod('dark',(s*.085,.01,.045),(s*.085-s*.03,.005,.045),.040,20) for s in (-1,1)]; [rod('steel',(s*.10,.01,.045),(s*.085,.01,.045),.033,20) for s in (-1,1)]
def mug(x, y, z, m='cream', a=0):
    with at(x,y,z,rz=a): lathe(m,[(0,0),(.036,0),(.040,.006),(.041,.088),(.038,.092),(.035,.088),(.034,.012),(0,.012)],28); lathe('soil',[(.035,.070),(0,.070)],20); tube(m,[(.039,0,.072),(.066,0,.068),(.068,0,.035),(.039,0,.022)],.0065,8,.012)
def aloe(x, y, z, r=.085, h=.30, n=17, seed=1, pot='steel', ph_=.13):
    q = random.Random(seed)
    with at(x,y,z):
        lathe(pot,[(0,0),(r*.82,0),(r*.86,.006),(r,ph_),(r*1.03,ph_+.008),(r*.94,ph_+.008),(r*.92,ph_-.02)],30); lathe('soil',[(r*.92,ph_-.02),(0,ph_-.012)],20)
        for i in range(n):
            a = i*2.4; t = i/n; L = h*(1-.35*t)*q.uniform(.85,1.1); out_ = L*(.15+.62*(1-t)); k = 9; v = []; f = []
            for j in range(k+1):
                u = j/k; w = .020*(1-u**1.7)*(h/.3)**.6+.0008; cx_ = .012+out_*u**1.25; cz_ = ph_-.01+L*(u-.25*u*u*(1-t));
                for b in range(5): e = (b-2)/2; v.append((cx_*cos(a)-e*w*sin(a), cx_*sin(a)+e*w*cos(a), cz_+.009*(e*e)*(h/.3)+(0)));
            f = [(j*5+b,j*5+b+1,(j+1)*5+b+1,(j+1)*5+b) for j in range(k) for b in range(4)]
            put(q.choice(('leaf','leaf2','leaf')),v,f); put('leaf',[(p[0],p[1],p[2]-.006) for p in v],[g[::-1] for g in f])
aloe(1.98,3.20,dt,.095,.36,19,3); aloe(1.22,3.30,dt,.055,.20,13,5,'hull2',.09); aloe(-1.28,3.34,dt,.05,.17,12,6,'cream',.09); mug(1.50,2.96,dt,'cream',.5); mug(-2.45,2.16,dt,'teal',2)
def books(x, y, z, w, seed, rz=0):
    q = random.Random(seed); u = 0
    with at(x,y,z,rz=rz):
        while u < w: t = q.uniform(.016,.034); h = q.uniform(.17,.23); box(q.choice(('blue','red','teal','cream','orange','hull3','yellow')),u+t/2,0,0,t-.002,.14,h,.003); u += t
books(-2.72,3.34,dt,.30,2); books(1.0,3.40,dt,.14,8)
with fine(.05):
    for x,y,a,m in ((.62,2.72,.3,'paper'),(-.62,2.76,-.2,'paper'),(-.55,2.80,.35,'note'),(1.22,2.84,-.4,'paper'),(-2.3,2.5,.2,'paper'),(-2.5,2.42,-.3,'note')):
        with at(x,y,dt+.0008*(1+abs(a)*9),rz=a): box(m,0,0,0,.15,.21,.0012,0)
def radio(x, y, z, a=0, m='hull2'):
    with at(x,y,z,rz=a): box(m,0,0,0,.22,.09,.12,.014,3); box('dark',0,-.045,.02,.19,.006,.085,.003); box('ledo',-.05,-.049,.065,.07,.004,.024,.001); [box('ledc',.03+i*.022,-.049,.07,.012,.004,.01,.001) for i in range(3)]; [rod('steel',(.03+i*.03,-.045,.04),(.03+i*.03,-.064,.04),.011,14) for i in range(2)]
radio(1.56,3.32,dt,-.1); radio(.78,3.34,dt,.05,'orange'); radio(.52,3.30,dt+.0,.0,'dark')
def pens(x, y, z):
    with at(x,y,z): lathe('steel',[(0,0),(.036,0),(.036,.10),(.033,.10),(.033,.008)],22); [rod(m,(.012*cos(i*1.3),.012*sin(i*1.3),.01),(.032*cos(i*1.3),.032*sin(i*1.3),.17+.008*(i%3)),.0038,6) for i,m in enumerate(('red','yellow','blue','orange','teal','cream'))]
pens(-2.1,3.38,dt); pens(-2.74,2.02,dt)
with at(1.78,2.88,dt,rz=.6): [tube(m,[(-.06,y_,.008),(.06,y_*.8,.008)],.006,8) for m,y_ in (('red',-.02),('steel',0),('yellow',.022))]; box('hull3',0,.06,0,.10,.05,.028,.006)
with at(.35,3.16,dt): rod('steel',(0,0,.0),(0,0,.01),.05,24); tube('steel',[(0,0,.01),(0,.01,.2),(.02,.0,.34),(.07,-.10,.40)],.007,10);
with at(.43,3.04,dt+.385,rx=.5,ry=.35): lathe('teal',[(.065,-.05),(.055,-.01),(.03,.03),(.0,.035)],26); ball('lamp',0,0,-.02,.026)
spot('lamp',(.43,3.03,dt+.34),.03,3.5)
# the chair, with a blanket over its back
with at(.16,1.98,0,rz=-.42):
    for i in range(5):
        a = tau*i/5
        with at(0,0,0,rz=a): box('steel',.16,0,.075,.30,.045,.035,.012); rod('black',(.30,-.022,.032),(.30,.022,.032),.032,16)
    rod('steel',(0,0,.08),(0,0,.42),.028,16); rod('black',(0,0,.08),(0,0,.28),.040,16); box('black',0,0,.40,.30,.30,.035,.012); soft('seat',0,0,.43,.50,.50,.095,.045,.016,2)
    box('steel',0,-.27,.40,.06,.04,.40,.014);
    with at(0,-.275,.64,rx=.14): soft('seat',0,0,0,.46,.09,.50,.042,.014,5)
    for s in (-1,1): tube('steel',[(s*.16,-.02,.415),(s*.29,-.02,.425),(s*.295,-.03,.64)],.015,10); box('black',s*.295,-.0,.64,.055,.28,.03,.013,3)
    k = 26; v = []; rows = 30
    for j in range(rows+1):
        t = j/rows*1.18-.52;
        for i in range(k+1): u = i/k-.5; w = .30*(1+.10*abs(t)); fold = .016*sin(u*19+t*2)*(.35+1.5*abs(t))+.01*noise.noise(Vector((u*5,t*4,1))); s_ = -1 if t < 0 else 1; r_ = .068; d = abs(t); ang = min(d/r_,pi/2); yy = s_*(r_*sin(ang)+fold*(.3+min(d,1))); zz = 1.145+r_*(cos(ang)-1)-max(0,d-r_*pi/2); v.append((.03+u*w,-.325+yy*1.05+(d-.1)*.14*(1 if t > 0 else -.2)*0,zz))
    f = [(j*(k+1)+i,j*(k+1)+i+1,(j+1)*(k+1)+i+1,(j+1)*(k+1)+i) for j in range(rows) for i in range(k)]
    with fine(.05): put('towel',v,f); put('towel',[(a,b+(.008 if b < -.325 else -.008),c) for a,b,c in v],[q[::-1] for q in f])

# ---------------------------------------------------------------- shelves in the corner left of the window
with fine(.05):
    for z in (1.62,2.28,2.92): box('hull2',-3.72,3.70,z,1.28,.46,.045,.014,3); box('edge',-3.72,3.475,z+.006,1.20,.012,.03,.004); [box('rib',x,3.80,z-.14,.03,.24,.14,.008) for x in (-4.2,-3.24)]
box('cabinet',-3.72,3.52,.0,1.50,.84,.78,.02,3); [box('hull2',-3.72+s*.37,3.095,.05,.70,.02,.66,.01) for s in (-1,1)]; [rod('steel',(-3.72+s*.06,3.07,.34),(-3.72+s*.06,3.07,.50),.009) for s in (-1,1)]; box('wood',-3.72,3.50,.78,1.54,.90,.035,.008)
def mochi(x, y, z, k=1., m='plush', a=0, ears=True, seed=0):
    """A round kitten of plush, of this town only."""
    with at(x,y,z,rz=a,k=k):
        ball(m,0,0,.105,.115,.10,.105,20); ball(m,0,-.01,.265,.128,.115,.108,22)
        for s in (-1,1):
            with at(s*.078,0,.345,ry=s*.35): lathe(m,[(.046,-.02),(.036,.015),(.018,.045),(.006,.058),(0,.060)],14)
            ball(m,s*.085,-.045,.135,.034,.032,.05,10); ball(m,s*.055,-.085,.028,.042,.045,.032,10); ball('eye',s*.042,-.118,.275,.0105,.006,.013,10); ball('cheek',s*.072,-.107,.243,.016,.006,.010,8)
        ball('nose',0,-.125,.256,.007,.004,.005,8); tube('eye',[(-.018,-.1225,.244),(-.009,-.1255,.237),(0,-.1265,.243),(.009,-.1255,.237),(.018,-.1225,.244)],.0016,6,.006); ball(m,.05,.105,.06,.03,.05,.028,10)
[mochi(x,y,1.005,k,m,pi/2) for x,y,k,m in mochi_]; pens(-4.81,-1.52,1.005)
mochi(-4.02,3.66,2.325,1.15,'plush',.1); mochi(-3.62,3.68,2.325,.80,'plushb',-.1); mochi(-3.36,3.70,2.325,.72,'plushp',-.3); mochi(-4.10,3.66,1.665,.72,'plush',.35)
def rocket(x, y, z, a=0, k=1.):
    with at(x,y,z,rz=a,k=k):
        rod('black',(0,0,0),(0,0,.012),.06,24); rod('steel',(0,0,.01),(0,0,.09),.006)
        with at(0,0,.12,ry=pi/2): lathe('silver',[(0,-.19),(.014,-.17),(.040,-.08),(.052,.02),(.046,.12),(.030,.17),(.034,.19),(.022,.19),(0,.16)],26)
        for s in (-1,1): put('silver',[(.02,s*.04,.118),(.17,s*.04,.118),(.19,s*.20,.105),(.13,s*.20,.105),(.02,s*.04,.128),(.17,s*.04,.128),(.19,s*.20,.109),(.13,s*.20,.109)],[q if s > 0 else q[::-1] for q in ((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))]); rod('red',(.10,s*.20,.107),(.21,s*.20,.107),.013,12); ball('ledo',.215,s*.20,.107,.010)
        ball('glassy',-.05,0,.158,.05,.022,.02,12); box('red',.06,0,.168,.10,.006,.05,.002)
rocket(-3.98,3.64,2.965,.35,1.15); rocket(-3.32,3.62,1.665,2.7,.95)
def hero(x, y, z, a=0, k=1.):
    """The kitten that saves the town, with a cape."""
    with at(x,y,z,rz=a,k=k):
        rod('black',(0,0,0),(0,0,.014),.065,24)
        for s in (-1,1): tube('blue',[(s*.026,0,.075),(s*.024,0,.14)],.018,10); tube('orange',[(s*.030,-.006,.016),(s*.028,0,.08)],lambda t: .021,10); ball('orange',s*.031,-.016,.024,.020,.032,.014,8); tube('blue',[(s*.046,0,.225),(s*.085,-.004,.195),(s*.068,-.02,.155)],.0135,10,.02); ball('orange',s*.066,-.022,.150,.018,n=10); ball('plush',s*.034,0,.338,.014,.008,.022,8)
        ball('blue',0,0,.185,.050,.036,.062,14); ball('yellow',0,-.032,.20,.016,.006,.014,8); rod('yellow',(0,0,.128),(0,0,.142),.040,18); ball('plush',0,-.003,.285,.056,.050,.050,16); [ball('eye',s*.020,-.050,.288,.006,.004,.008,8) for s in (-1,1)]; tube('blue',[(.052*cos(t),.047*sin(t)-.003,.290) for t in [tau*i/16 for i in range(17)]],.007,6,curve=False,cap=False)
        k_ = 10; v = [((-.05-.03*j/8+(.10+.06*j/8)*i/k_),.036+.05*(j/8)**1.3+.008*sin(i*1.7)*(j/8),.235-.20*j/8) for j in range(9) for i in range(k_+1)]; f = [(j*(k_+1)+i,j*(k_+1)+i+1,(j+1)*(k_+1)+i+1,(j+1)*(k_+1)+i) for j in range(8) for i in range(k_)]; put('red',v,f); put('red',[(a_,b_+.003,c_) for a_,b_,c_ in v],[q[::-1] for q in f])
hero(-3.72,3.60,1.665,.15,.98)
def parcel(x, y, z, w, d, h, a, m, cell=None):
    with at(x,y,z,rz=a): box(m,0,0,0,w,d,h,.004); cell is not None and picture(0,-d/2-.001,.02,w-.03,h-.04,cell,'sticker')
parcel(-3.52,3.70,2.965,.22,.14,.27,.1,'blue',12); parcel(-4.15,3.32,.815,.34,.24,.30,.2,'card',13); parcel(-3.70,3.52,.815,.26,.22,.34,-.1,'cream',14); parcel(-3.34,3.24,.815,.22,.20,.20,.3,'red',15); aloe(-3.20,3.66,2.965,.05,.16,11,9,'hull3',.08)
# a silver car that looks as if it might fly
def car(x, y, z, a=0, k=1.):
    with at(x,y,z,rz=a,k=k):
        pr = [(-.21,.045),(-.205,.075),(-.13,.088),(-.05,.125),(.05,.128),(.12,.100),(.21,.098),(.215,.05)]; v = []; f = []; n = len(pr)
        for y_,kz,ky in ((-.088,0,0),(-.086,1,0),(.086,1,0),(.088,0,0)):
            for x_,z_ in pr: top = max(0,(z_-.095)/.035); v.append((x_*(1 if kz else .995),y_*(1-.24*min(top,1)) if kz else y_,z_ if kz else .035))
        for s_ in range(3): f += [(s_*n+i,s_*n+i+1,(s_+1)*n+i+1,(s_+1)*n+i) for i in range(n-1)]
        bm = bmesh.new(); vs = [bm.verts.new(p) for p in v]; [bm.faces.new([vs[i] for i in q]) for q in f]; bm.faces.new([vs[i] for i in (0,n,2*n,3*n)][::-1]); bm.faces.new([vs[i] for i in (n-1,2*n-1,3*n-1,4*n-1)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.005,segments=2,profile=.5,affect='EDGES'); put_bm('silver',bm)
        for s in (-1,1):
            for x_ in (-.135,.135):
                rod('rubber',(x_,s*.070,.038),(x_,s*.094,.038),.038,22); rod('chrome',(x_,s*.09,.038),(x_,s*.0965,.038),.022,16)
            box('eye',-.0,s*.073,.096,.13,.006,.022,.002); box('ledo',.217,s*.055,.075,.004,.04,.012,.001); box('ledc',-.212,s*.055,.062,.004,.04,.010,.001)
        put('eye',[(-.118,-.066,.0935),(-.118,.066,.0935),(-.056,.056,.1235),(-.056,-.056,.1235)],[(0,1,2,3),(3,2,1,0)]); [rod('black',(.16,s*.04,.10),(.225,s*.04,.125),.020,14) for s in (-1,1)]; [rod('ledc',(.222,s*.04,.124),(.230,s*.04,.127),.015,14) for s in (-1,1)]; tube('ledc',[(-.18,-.09,.055),(0,-.0915,.055),(.18,-.09,.055)],.0022,6); tube('ledc',[(-.18,.09,.055),(0,.0915,.055),(.18,.09,.055)],.0022,6)
car(4.50,.35,lz+.49,pi/2+.2,1.15); mochi(4.50,-.55,lz+.49,.9,'plush',-pi/2); mochi(4.50,-.95,lz+.49,.65,'plushb',-pi/2+.3); hero(4.48,.95,lz+.49,-pi/2,1.0); rocket(4.5,-.4,lz+.93,.8,1.3); hero(4.5,.4,lz+.93,-pi/2-.2,.9); mochi(4.5,1.0,lz+.93,.7,'plushp',-pi/2)
for y_,c_ in ((-1.35,2),(-.9,0)):        # cans of film
    for i in range(3):
        with at(4.5,y_+.02*i,lz+.05+i*.032,rz=i): lathe('silver',[(0,0),(.16,0),(.165,.004),(.165,.026),(.16,.03),(.05,.03),(.045,.026),(0,.026)],36)
books(4.5,.05,lz+.05,.5,12,pi/2); parcel(4.5,.95,lz+.05,.3,.24,.3,-pi/2,'teal',13); radio(4.5,-1.35,lz+.49,-pi/2,'orange')

# ---------------------------------------------------------------- six screens on the left wall, and the console below them
Sc = P['screens']
for j,z in enumerate(Sc['z']):
    for i,y in enumerate(Sc['y']):
        with at(Sc['x']+.10+j*-.015,y,z,rz=pi/2,rx=.10-.16*j):
            w, h = Sc['w'], Sc['h']; box('hull3',0,.05,-.02,w+.07,.10,h+.05,.022,3); box('black',0,-.008,.0,w+.025,.03,h+.015,.008); picture(0,-.0238,.015,w-.02,h-.02,4+j*3+i); [bolt(a*(w/2+.018),-.003,b,(0,-1,0),.008) for a in (-1,1) for b in (.0,h+.005)]; box('ledc',w/2-.03,-.0245,.004,.02,.003,.006,.001)
            area('screen',(0,-.05,h/2),(0,-1,0),w,h,3.2)
with at(-4.66,1.02,0,rz=pi/2):
    box('hull2',0,.06,.03,2.9,.42,.72,.03,3); box('dark',0,-.155,.10,2.7,.012,.5,.006); [vent_ for vent_ in ()]
    with at(0,-.04,.77,rx=.42):
        box('hull2',0,0,0,2.9,.40,.05,.016,3)
        for i in range(3):
            with at(-.96+i*.96,0,.045): console(.86,.30,30+i,.012)
    for i in range(4):
        with at(-1.05+i*.70,-.155,.34,rx=pi/2): vent(.5,.34)

# ---------------------------------------------------------------- under the loft: the music and a seat for guests
Rk = P['rack']; ry = (Rk['y0']+Rk['y1'])/2; rx_ = (Rk['x0']+Rk['x1'])/2
with at(rx_,ry,0,rz=-pi/2):
    with fine(.06): box('wood',0,0,.74,1.96,.66,.035,.008); box('wood',0,0,.10,1.96,.62,.03,.008)
    for x in (-.96,-.32,.32,.96): box('hull3',x,0,0,.03,.60,.74,.008)
    for i,x in enumerate((-.64,0,.64)):
        if i == 1: [box('dark',x,-.06,.15+j*.185,.56,.46,.165,.01) for j in range(3)]; [box('hull2',x,-.292,.155+j*.185,.55,.012,.155,.006) for j in range(3)]; [box('ledo' if j%2 else 'ledc',x-.1,-.300,.21+j*.185,.22,.004,.045,.001) for j in range(3)]; [rod('steel',(x+.10+k_*.07,-.29,.235+j*.185),(x+.10+k_*.07,-.32,.235+j*.185),.022,20) for j in range(3) for k_ in range(2)]
        else: q = random.Random(i+40); u = x-.27;
        if i != 1:
            while u < x+.27: t = q.uniform(.004,.009); box(q.choice(('blue','red','teal','cream','orange','black','yellow','hull2')),u+t/2,-.04,.132,t-.0008,.31,.31,.001,1); u += t
    for x in (-.74,.74):        # speakers
        box('woodedge',x,0,.775,.30,.30,.50,.014,3); box('black',x,-.149,.79,.27,.008,.47,.006)
        for z,r_ in ((.93,.095),(1.15,.045)):
            with at(x,-.152,z,rx=pi/2): lathe('edge',[(r_+.014,0),(r_+.012,.010),(r_,.012),(r_*.94,.004)],36); lathe('black',[(r_*.94,.004),(r_*.86,.010),(r_*.34,-.0),(r_*.30,.004)],36); lathe('steel',[(r_*.30,.004),(r_*.16,.016),(0,.019)],20)
    box('hull2',0,0,.775,.48,.38,.07,.014,3);
    with at(-.05,0,.845): lathe('black',[(.158,0),(.158,.012),(.155,.014),(.05,.0135),(.05,.0145),(.004,.0145)],56); lathe('orange',[(.05,.0145),(.05,.0152),(0,.0152)],30); rod('chrome',(0,0,.012),(0,0,.024),.004)
    rod('steel',(.18,.12,.845),(.18,.12,.885),.018,18); tube('chrome',[(.18,.13,.88),(.17,0,.88),(.10,-.09,.872)],.005,8,.03); box('black',.095,-.098,.858,.02,.034,.014,.003)
Sf = P['sofa']
with at((Sf['x0']+Sf['x1'])/2,(Sf['y0']+Sf['y1'])/2,0,rz=-pi/2):
    L = Sf['y1']-Sf['y0']; box('hull3',0,.02,.05,L-.1,.84,.16,.03,3); [soft('sofa',s*(L/4-.02),-.06,.20,L/2-.14,.72,.23,.07,.02,s+3) for s in (-1,1)]; [soft('sofa',s*(L/4-.02),.30,.38,L/2-.15,.24,.46,.08,.03,s+6) for s in (-1,1)]; [soft('sofa',s*(L/2-.03),-.02,.16,.17,.86,.42,.07,.008,s+9) for s in (-1,1)]
    with at(-.58,.10,.52,rx=.45,rz=.15): soft('cushion',0,0,-.05,.42,.14,.40,.065,.03,3)
    with at(.62,.12,.52,rx=.40,rz=-.2): soft('pillow2',0,0,-.05,.40,.13,.38,.06,.03,4)
rod('steel',(3.35,-1.5,0),(3.35,-1.5,.012),.20,32); rod('steel',(3.35,-1.5,.01),(3.35,-1.5,.45),.022);
with at(3.35,-1.5,.45): lathe('wood',[(0,0),(.27,0),(.275,.006),(.275,.022),(.27,.028),(0,.028)],44)
mug(3.27,-1.42,.478,'orange',1)

# ---------------------------------------------------------------- the rug, papers on the floor, what stands in the corners
with fine(.06):
    n = (46,34); rx0, ry0, rw, rd = -2.25, -.15, 2.3, 1.75; v = []; c_, s_ = cos(.06), sin(.06)
    for j in range(n[1]+1):
        for i in range(n[0]+1): a, b = i/n[0]-.5, j/n[1]-.5; e = min(.5-abs(a),.5-abs(b)); x, y = a*rw+.012*noise.noise(Vector((b*9,1,2))), b*rd; v.append((rx0+rw/2+x*c_-y*s_,ry0+rd/2+x*s_+y*c_,.004+.022*min(1,e/.02)+.003*noise.noise(Vector((a*26,b*26,1)))))
    w = n[0]+1; put('rug',v,[(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(n[1]) for i in range(n[0])])
r = random.Random(5)
for x,y in ((.9,1.5),(1.25,1.3),(.72,1.15),(2.9,-.1),(1.5,.9)):
    with at(x,y,.001+r.random()*.002,rz=r.uniform(0,6)): box(r.choice(('paper','note','paper')),0,0,0,.15,.21,.0015,0)
with at(3.0,2.95,0): rod('hull2',(0,0,.0),(0,0,.62),.20,32); rod('edge',(0,0,.60),(0,0,.66),.215,32); rod('edge',(0,0,.02),(0,0,.07),.215,32); [bolt(.19*cos(tau*i/10),.19*sin(tau*i/10),.66,(0,0,1),.012) for i in range(10)]; tube('pipe',[(0,0,.62),(0,0,.95),(.05,.2,1.15),(.1,.65,1.18),(.1,.95,1.18)],.085,20,.05); [rod('steel',(0,0,z),(0,0,z+.05),.105,22) for z in (.70,.86)]
with at(3.52,3.1,0): box('hull2',0,0,0,.50,.56,.80,.03,3); [box('orange' if (i+j)%5 == 0 else 'cream',-.15+i*.1,-.285,.44+j*.09,.07,.02,.05,.006) for i in range(4) for j in range(3)]; box('dark',0,-.283,.08,.40,.01,.28,.006); box('ledr',.17,-.285,.73,.03,.012,.018,.003)
tube('cableo',[(2.95,2.7,.12),(2.7,2.3,.02),(2.85,1.7,.015),(3.4,1.2,.015),(3.95,1.0,.03)],.016,10); tube('cable',[(2.3,3.5,.6),(2.55,3.2,.1),(2.8,2.9,.05)],.016,10)
# stickers and notes on the walls: where the drawings go
ST = [('L',up_(1.335),-1.93,.19,.19,0,.1),('L',2.1,2.66,.20,.28,1,-.08),('L',up_(1.22),-3.25,.22,.22,2,.12),('L',2.35,2.62,.17,.17,3,.1),('W',-2.98,1.55,.20,.20,4,.1),('W',-2.66,1.10,.17,.24,5,-.06),('W',2.62,1.55,.22,.30,6,.05),('W',3.62,1.3,.20,.20,7,-.1),('L',up_(1.21),-2.90,.24,.30,8,.02),('R',1.55,-3.12,.42,.60,9,0),('R',1.42,.1,.20,.20,10,.1),('W',-3.1,2.45,.18,.24,11,.06)]
for side,s,y,w,h,c,t in ST:
    if side == 'W':
        with at(s,D-.125,y,ry=t): picture(0,0,-h/2,w,h,c,'sticker')
    else:
        with on(s if side == 'L' else FULL-s,y,.0785):
            with at(0,0,0,rz=(pi/2 if side == 'L' else -pi/2)+t,rx=-pi/2): picture(0,-.003,-h/2,w,h,c,'sticker')

# ---------------------------------------------------------------- the cat that sleeps on the quilt
def cat(x, y, z, a=0, k=1.):
    bm = bmesh.new()
    def b(x_, y_, z_, r, sx=1, sy=1, sz=1, rz=0): bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1,matrix=Matrix.Translation((x_,y_,z_))@Matrix.Rotation(rz,4,'Z')@Matrix.Diagonal((r*sx,r*sy,r*sz,1)))
    for i in range(22):      # the back, curled round
        t = .05+i/21*3.55; r = .066+.034*sin(min(1,(i+2)/17)*pi)+(.022 if 13 < i < 20 else .010 if i > 10 else 0); q = .118; b(q*cos(t),q*sin(t),r*.80,r,1,1,.92)
    b(.128,-.045,.068,.058); b(.112,-.120,.064,.056,1.0,1.0,.92,.4); b(.082,-.164,.050,.026,1.15,.9,.8,.4); b(.100,-.150,.058,.036,1.2,1,.8,.4)      # neck, head, muzzle
    for i in range(26): t = 3.55+i/25*1.95; q = .170-.010*i/25; b(q*cos(t)-.004,q*sin(t)-.016,.026,.0255-.0045*i/25)     # the tail comes round to the nose
    for i in range(7): b(.085-.030*i/2,-.085-.006*i,.026,.023-.0008*i,1.1,1,.9)     # a paw under the chin
    b(-.118,-.055,.052,.062,1,1.1,.85); me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('c',me); S.collection.objects.link(o); md = o.modifiers.new('r','REMESH'); md.mode = 'VOXEL'; md.voxel_size = .0062; dc = o.modifiers.new('d','DECIMATE'); dc.ratio = .42; bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o,do_unlink=True); bm = bmesh.new(); bm.from_mesh(me)
    for _ in range(7): bmesh.ops.smooth_vert(bm,verts=bm.verts[:],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bm.verts.ensure_lookup_table(); bm.verts.index_update(); print('cat', len(bm.faces))
    white = lambda c: (c.x-.084)**2+(c.y+.172)**2+(c.z-.046)**2 < .00098 or c.z < .020 and c.y < -.02 or (c.x-.125)**2+(c.y+.075)**2 < .0016 and c.z < .07
    with at(x,y,z,rz=a,k=k):
        vs = [p.co.copy() for p in bm.verts]; A = [tuple(p.index for p in q.verts) for q in bm.faces if not white(q.calc_center_median())]; B_ = [tuple(p.index for p in q.verts) for q in bm.faces if white(q.calc_center_median())]; put('cat',vs,A); put('catw',vs,B_)
        for s,(ex,ey) in ((-1,(.078,-.108)),(1,(.138,-.132))):
            with at(ex,ey,.098,rz=.38,rx=.25,ry=s*.34,k=.86):
                v = [(-.027,-.004,-.01),(.027,-.004,-.01),(0,0,.050),(-.027,.014,-.01),(.027,.014,-.01),(0,.010,.046)]; bm2 = bmesh.new(); q = [bm2.verts.new(p) for p in v]; [bm2.faces.new([q[i] for i in t]) for t in ((0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2),(0,3,4,1))]; bmesh.ops.bevel(bm2,geom=bm2.edges[:],offset=.004,segments=2,profile=.5,affect='EDGES'); put_bm('cat',bm2); put('nose',[(-.016,-.0055,-.002),(.016,-.0055,-.002),(0,-.003,.034)],[(0,1,2)])
        for s,(ex,ey) in ((-1,(.066,-.160)),(1,(.116,-.176))): tube('eye',[(ex-.011,ey+.004,.071),(ex,ey-.002,.0665),(ex+.011,ey+.001,.071)],.0019,6,.005)
        ball('nose',.0735,-.1885,.055,.0058,.0045,.0042,8)
    bm.free()
qv = quilt; ex, ey = bx0+1.43, cy+.63; near = qv[(np.abs(qv[:,0]-ex) < .22)&(np.abs(qv[:,1]-ey) < .22)][:,2]; cat(ex, ey, float(np.percentile(near,90))-.012, 1.95, 1.32)
print('CAT at', round(float(near.max()),3))

# ---------------------------------------------------------------- light from outside, and a little for the screens
area('window',(wx,D-.06,wz),(0,-1,-.22),2*R*.86,2*R*.86,150)
area('window',(ph['x'],D-.1,ph['z']),(0,-1,-.1),.6,.6,8)
spot('lamp',(-4.5,cy+.8,1.25),.05,2.2); ball('lamp',-4.60,cy+.8,1.26,.035); rod('steel',(-4.80,cy+.8,1.22),(-4.62,cy+.8,1.26),.012)

# ================================================================ all in one piece
def heap(cell, h):
    me = bpy.data.meshes.new('h'); me.from_pydata(h[0], [], h[1]); me.polygons.foreach_set('material_index', h[2]); uv = me.uv_layers.new(name='UVMap').data
    for p in me.polygons:
        c = h[3].get(p.index)
        if c is not None:
            for i,(a,b) in zip(p.loop_indices,((0,0),(1,0),(1,1),(0,1))): uv[i].uv = (a,b+2*c)      # the number of the drawing travels in v
    me.update(); bm = bmesh.new(); bm.from_mesh(me); keep = {NAMES.index('pic'),NAMES.index('sticker')}
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=.00002)
    for _ in range(7):
        long = [e for e in bm.edges if e.calc_length() > cell*1.5 and not any(f.material_index in keep for f in e.link_faces) and (max((f.calc_area()/e.calc_length() for f in e.link_faces),default=0) > cell*.35 or e.calc_length() > cell*4)]
        if not long: break
        bmesh.ops.subdivide_edges(bm, edges=long, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('h',me); S.collection.objects.link(o); return o
objs = [heap(c,h) for c,h in HEAPS.items()]
for o in objs:
    for n in NAMES: o.data.materials.append(bpy.data.materials[n])
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); O = bpy.context.view_layer.objects.active; O.name = 'keeper-room'; me = O.data
me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=.90); wn = O.modifiers.new('n','WEIGHTED_NORMAL'); wn.keep_sharp = True; wn.weight = 60; bpy.ops.object.modifier_apply(modifier='n')
tc = np.bincount([p.material_index for p in me.polygons for _ in range(len(p.vertices)-2)],minlength=len(NAMES)); print('HEAVY', sorted(zip(tc.tolist(),NAMES))[::-1][:16]); print('TRIANGLES', sum(len(p.vertices)-2 for p in me.polygons), 'corners', len(me.vertices), 'lamps', len(LAMPS), {k: sum(1 for _,s in LAMPS if s == k) for k in SETS}, flush=True)

def engine(samples):
    c = S.cycles; S.render.engine = 'CYCLES'; c.samples = samples; c.max_bounces = 7; c.diffuse_bounces = 5; c.sample_clamp_indirect = 5; pr = bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX','CUDA'):
        try: pr.compute_device_type = kind
        except TypeError: continue
        pr.get_devices()
        if any(d.type == kind for d in pr.devices):
            for d in pr.devices: d.use = d.type == kind
            c.device = 'GPU'; return kind
    return 'CPU'
E = lambda x,y,z: (x,y,z)
VIEWS = {'main': ((-.55,-3.65,2.15),(-.1,3.2,1.75),62), 'left': ((1.6,-1.2,1.9),(-4.2,1.4,1.4),58), 'bed': ((-.9,.9,1.9),(-3.7,-2.0,.6),52), 'right': ((-2.6,-.4,1.9),(4.2,-.6,1.6),62), 'loft': ((3.0,-3.1,4.1),(3.4,3.5,3.3),62), 'desk': ((.5,1.2,1.75),(-.3,3.6,1.1),55), 'back': ((-.2,2.3,2.2),(.2,-4,1.5),64), 'shelf': ((-2.6,1.7,2.3),(-3.75,3.9,2.1),48), 'cat': ((-1.9,-.3,1.25),(-3.3,-1.7,.75),40)}
if 'look' in ARGS:
    out = Path(ARGS[ARGS.index('look')+1]); pick = [a for a in ARGS if a in VIEWS] or list(VIEWS); kind = engine(40 if 'fast' in ARGS else 128); S.cycles.use_denoising = True; S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = .55; S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True
    for b_ in S.world.node_tree.nodes:
        if b_.type == 'BACKGROUND': b_.inputs[0].default_value = (.012,.02,.06,1); b_.inputs[1].default_value = 1
    S.render.resolution_x, S.render.resolution_y = 1200, 760; S.render.image_settings.file_format = 'JPEG'
    for n in pick:
        p, q, a = VIEWS[n]; cam = bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(cam); cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = radians(a); cam.data.clip_start = .05; cam.location = p; cam.rotation_euler = (Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler(); S.camera = cam; S.render.filepath = str(out/('k-'+n+'.jpg')); bpy.ops.render.render(write_still=True)
    print('LOOKED', kind, pick); sys.exit()

# ---------------------------------------------------------------- the light of each kind of lamp, for every corner
exec((Path(__file__).parent/'keeper_light.py').read_text(encoding='utf-8'))
