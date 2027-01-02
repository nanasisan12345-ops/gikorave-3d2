"""The ground floor of the hotel as one walks through it: lobby, restaurant and lounge, after the proposal
that was agreed on (hotel_inside.py, docs/HOTEL_PLAN.md). Simple shapes; the light of the lamps and of the
day through the glass is measured for every corner (litroom.py), the grain of stone and timber is drawn by
the page (src/hotel-finish.js). Every place comes from src/hotel-ground-plan.js.
Frame of the house: x along the rooms, y out to sea, z up from the floor.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/hotel_ground.py [-- fast] [-- look <folder>]
"""
from pathlib import Path
import json, subprocess, random, math, sys
here = Path(__file__).parent
exec((here/'litroom.py').read_text(encoding='utf-8'))
K = json.loads(subprocess.run(['node','--input-type=module','-e',"import('./src/hotel-ground-plan.js').then(m=>console.log(JSON.stringify(m)))"], cwd=root, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
from mathutils.geometry import tessellate_polygon
from mathutils import noise as mn
_t = (here/'hotel.py').read_text(encoding='utf-8'); exec(_t[_t.index('# ---- geometry, gathered'):_t.index("R_ = P['row']")])
FAST = 'fast' in sys.argv or 'look' in sys.argv

# A little "metal" names the grain the page draws: .04 slabs, .08 boards, .12 marble, .16 walnut, .20 glazed tile, .24 cloth, .28 plaster, .32 hide, .36 end grain of the ribs
finishes.update({
    'floorstone': ('e6dac2',.04,.24,0), 'darkstone': ('2f4a4a',.04,.18,0), 'wallstone': ('e7dac1',.04,.62,0), 'outstone': ('dccfb6',.04,.7,0),
    'oak': ('bd8d5b',.08,.42,0), 'smoked': ('6d4a33',.08,.34,0), 'marble': ('efe9de',.12,.16,0), 'walnut': ('75492c',.16,.38,0), 'rib': ('c79f70',.36,.62,0),
    'tile': ('2a8886',.20,.14,0), 'teal': ('1b7374',0,.16,0), 'limewall': ('ece0ca',.28,.86,0), 'ceiling': ('efe5d2',.28,.9,0), 'mosswall': ('6f8264',.28,.9,0), 'inkceil': ('5d564d',.28,.9,0), 'mossceil': ('56654b',.28,.92,0),
    'velvet': ('17625f',.24,.8,0), 'navy': ('325071',.24,.84,0), 'cream': ('e6d9c1',.24,.88,0), 'coral': ('c9694c',.24,.84,0), 'mossy': ('647757',.24,.84,0), 'sand': ('cdb692',.24,.88,0), 'plum': ('6e4152',.24,.84,0),
    'cognac': ('91502f',.32,.40,0), 'rugsand': ('d3bf9b',.24,.97,0), 'rugaqua': ('7fa9a5',.24,.97,0), 'rugdeep': ('2f555a',.24,.97,0), 'rugrust': ('a95f41',.24,.97,0),
    'bronze': ('4a3a2b',.8,.34,0), 'brass': ('d9b36a',1,.20,0), 'copper': ('c5754d',1,.24,0), 'steel': ('b4b9b9',1,.30,0), 'mirror': ('6b5a49',1,.10,0),
    'black': ('1c1f20',0,.30,0), 'ash': ('2b2522',0,.95,0), 'plate': ('f7f3ea',0,.16,0), 'paper': ('f2e8d4',0,.8,0), 'band': ('f0e7d6',.28,.6,0), 'soil': ('5a4838',0,.96,0), 'bark': ('8a7053',0,.95,0), 'log': ('6b4c34',0,.9,0),
    'cove': ('ffcf98',0,.4,1), 'bulb': ('ffe0b4',0,.4,1), 'shade': ('ffe2b8',0,.6,1), 'ember': ('ff7a1c',0,.6,1),
    'aqua': ('6fcfc8',0,.05,.35), 'deepaqua': ('2f9ea2',0,.05,.35), 'clear': ('dcebe6',0,.05,.35),
    'pane': ('cfe0df',0,.05,0), 'wine': ('dfeae8',0,.04,0), 'sheer': ('f4ecdc',.24,.95,0),
    'leaf': ('6f9a45',0,.8,0), 'leaf2': ('4c7a3a',0,.8,0), 'olive': ('8fa374',0,.8,0), 'bloom': ('d8527e',0,.8,0), 'bloom2': ('f29ab6',0,.8,0),
    'apple': ('c8553d',0,.5,0), 'lemon': ('e3b84c',0,.5,0), 'case': ('8b4f2e',.32,.45,0), 'linen': ('f3ecdf',.24,.9,0),
})
for i, c_ in enumerate(('d9c3a0','7fa7a4','c98f6b','5f7f94','e4d3b8','9a6b58','a9b69a','caa35a')): finishes['book%d'%i] = (c_,0,.8,0)

# ---- shapes
def closed(m, v, f, smooth=True):
    """Any solid body: its faces are turned outwards."""
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in v]
    for q in f:
        try: bm.faces.new([vs[i] for i in q])
        except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.verts.index_update(); put(m,[tuple(p.co) for p in bm.verts],[tuple(w.index for w in q.verts) for q in bm.faces],smooth); bm.free()
def rprof(r0, r1, z0, z1, c=.06, n=1):
    c = min(c,(r1-r0)/2-.001,(z1-z0)/2-.001); return [(a+c*cos(t),b+c*sin(t)) for a,b,k in ((r1-c,z1-c,0),(r0+c,z1-c,1),(r0+c,z0+c,2),(r1-c,z0+c,3)) for t in (pi/2*(k+i/n) for i in range(n+1))]
def sweep(m, cx, cy, z, prof, a0, a1, n=24, end=.0, smooth=True, foot=True):
    """A closed outline (radius, height) taken round an arc; `end` metres of it are rounded off."""
    mr = sum(p[0] for p in prof)/len(prof); mz = sum(p[1] for p in prof)/len(prof); e = end/mr; q = 2
    cuts = [(a0+e*(1-cos(pi/2*j/q)),max(.35,sin(pi/2*j/q))) for j in range(q)]+[(a0+e+(a1-a0-2*e)*i/n,1) for i in range(n+1)]+[(a1-e*(1-cos(pi/2*j/q)),max(.35,sin(pi/2*j/q))) for j in range(q-1,-1,-1)] if end else [(a0+(a1-a0)*i/n,1) for i in range(n+1)]
    k = len(prof); round_ = abs(a1-a0-tau) < 1e-6
    if round_: cuts = cuts[:-1]
    v = [(cx+(mr+(r-mr)*(.35+.65*s))*cos(a),cy+(mr+(r-mr)*(.35+.65*s))*sin(a),z+mz+(h-mz)*(.55+.45*s)) for a,s in cuts for r,h in prof]; c = len(cuts)
    closed(m, v, [(i*k+j,i*k+(j+1)%k,(i+1)%c*k+(j+1)%k,(i+1)%c*k+j) for i in range(c if round_ else c-1) for j in range(k)]+([] if round_ else [tuple(range(k)),tuple(range((c-1)*k,c*k))]), smooth)
def helix(m, cx, cy, r0, r1, lo, hi, a0, a1, n=32):
    v = []
    for i in range(n+1): t = i/n; a = a0+(a1-a0)*t; c,s = cos(a),sin(a); v += [(cx+r0*c,cy+r0*s,lo(t)),(cx+r1*c,cy+r1*s,lo(t)),(cx+r1*c,cy+r1*s,hi(t)),(cx+r0*c,cy+r0*s,hi(t))]
    closed(m, v, [(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(n) for j in range(4)]+[(0,1,2,3),(n*4,n*4+1,n*4+2,n*4+3)], False)
def tube(m, a, b, r, n=4, caps=False):
    a, b = Vector(a), Vector(b); d = (b-a).normalized(); e = d.orthogonal().normalized(); g = d.cross(e)
    put(m, [tuple(p+(e*cos(tau*i/n)+g*sin(tau*i/n))*r) for p in (a,b) for i in range(n)], [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+([tuple(range(n,2*n))] if caps else []), n > 4)
ring = lambda m,x,y,z,r0,r1,n=48: lathe(m,[(r1,0),(r0,0)],x,y,z,n,False)         # level, seen from above
under = lambda m,x,y,z,r0,r1,n=48: lathe(m,[(r0,0),(r1,0)],x,y,z,n,False)        # level, seen from below
at_ = lambda x,y,a: (lambda dx,dy: (x+dx*cos(a)-dy*sin(a),y+dx*sin(a)+dy*cos(a)))
def pillow(m, x, y, z, w, d, h, a, r=.05):
    """A box with softened edges."""
    c, s = cos(a), sin(a); v = []
    for q,k in ((0,r),(r,0),(h-r,0),(h,r)):
        for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1)):
            for t in (0,1):
                u, w_ = (sx*(w/2-r-k*.0),sy*(d/2-k)) if (t == 0) == (sx*sy > 0) else (sx*(w/2-k),sy*(d/2-r)); v.append((x+u*c-w_*s,y+u*s+w_*c,z+q))
    closed(m, v, [(k*8+i,k*8+(i+1)%8,k*8+8+(i+1)%8,k*8+8+i) for k in range(3) for i in range(8)]+[tuple(range(8)),tuple(range(24,32))])
def tiles(m, outline, z, cell=.45, up=True, holes=()):
    """A level surface cut into small fields, so that the shadows on it can be told apart."""
    rings = [[Vector((x,y,0)) for x,y in r] for r in (outline,*holes)]; pts = [p for r in rings for p in r]; bm = bmesh.new(); vs = [bm.verts.new((p.x,p.y,z)) for p in pts]
    for t in tessellate_polygon(rings):
        try: bm.faces.new([vs[i] for i in t])
        except ValueError: pass
    for axis in (0,1):
        lo, hi = min(p[axis] for p in pts), max(p[axis] for p in pts); k = math.ceil(lo/cell)
        while k*cell < hi-1e-3:
            co = [0,0,0]; no = [0,0,0]; co[axis] = k*cell; no[axis] = 1; bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=co, plane_no=no, dist=1e-4); k += 1
    bmesh.ops.dissolve_limit(bm, angle_limit=.001, verts=bm.verts, edges=[e for e in bm.edges if len(e.link_faces) == 2 and not any(abs(e.verts[0].co[i]-e.verts[1].co[i]) < 1e-4 for i in (0,1))])
    bm.normal_update(); bm.verts.index_update(); f = [tuple(w.index for w in q.verts) for q in bm.faces]; put(m,[tuple(p.co) for p in bm.verts],[q if (p.normal.z > 0) == up else q[::-1] for q,p in zip(f,bm.faces)]); bm.free()
def wall(m, a, b, z0, z1, cell=.8):
    """A sheet from a to b, seen from its left-hand side."""
    n, k = max(1,round(math.hypot(b[0]-a[0],b[1]-a[1])/cell)), max(1,round((z1-z0)/cell)); put(m,[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,z0+(z1-z0)*j/k) for j in range(k+1) for i in range(n+1)],[((j+1)*(n+1)+i,(j+1)*(n+1)+i+1,j*(n+1)+i+1,j*(n+1)+i) for j in range(k) for i in range(n)])
def crown(mats, count, rx, rz, size, seed, x, y, z):
    """Leaves gathered to a round crown; each is a folded blade that is seen from both sides."""
    r = random.Random(seed)
    for i in range(count):
        a, b = r.random()*tau, math.asin(2*r.random()-1); k = r.uniform(.62,1.); p = Vector((x+rx*k*cos(b)*cos(a),y+rx*k*cos(b)*sin(a),z+rz*k*sin(b))); d = Vector((cos(a)*cos(b)+r.uniform(-.7,.7),sin(a)*cos(b)+r.uniform(-.7,.7),sin(b)*.6+r.uniform(-.4,.5))).normalized(); s = d.cross(Vector((r.uniform(-1,1),r.uniform(-1,1),1))).normalized()*size*.32; l = d*size
        put(mats[i%len(mats)],[p,p+l*.5+s,p+l,p+l*.5-s],[(0,1,2,3)])
def blades(mats, count, h, wide, lean, seed, x, y, z):
    r = random.Random(seed)
    for i in range(count):
        a = i*2.4; k = r.uniform(.6,1.); out = Vector((cos(a),sin(a),0)); s = Vector((-sin(a),cos(a),0))*wide*k; o = Vector((x,y,z))+out*.05; p1 = o+Vector((0,0,h*k*.62))+out*lean*.38*k; p2 = o+Vector((0,0,h*k*.86))+out*lean*k; put(mats[i%len(mats)],[o-s*.5,o+s*.5,p1+s,p1-s,p2],[(0,1,2,3),(3,2,4)],True)

LAMP = lambda kind,x,y,z,e,c='ffbd78',size=.12,aim=None,set_='house',spread=None,h=None: lamp(kind,x,z,-y,e,c,size,None if aim is None else (aim[0],aim[2],-aim[1]),set_,spread,h)
def spot(x, y, z, e, to=None, cone=1.5, size=.12, c='ffbd78'): LAMP('SPOT',x,y,z,e,c,size,to or (x,y,z-1),'house',cone)
def point(x, y, z, e, size=.12, c='ffbd78'): LAMP('POINT',x,y,z,e,c,size)

# ---- what is made: name of the mesh -> layers that are measured one after the other, since a sheet darkens the one below it
made = {}
def store(name, layer=0): made.setdefault(name,{})[layer] = solid('hotel-in-'+name+('~%d'%layer if layer else ''))

H, BACK, UE, CV, TR = K['H'], K['back'], K['end'], K['curveV'], K['lobby']['r']; cx, cy = K['drum']['u'], K['drum']['v']; DOOR = K['lobby']['door']
P0, P1 = K['lobby']['open']; gv = lambda u: 3.05+.45*max(0,min(3,int((u-5)/4.6)))
row, bend = [tuple(p) for p in K['row']], [tuple(p) for p in K['bend']]; hall = [tuple(p) for p in K['hall']]
ell = lambda t,d=0.: (UE+(9.95-d)*sin(t),CV+(13.4-d)*cos(t))
arcpt = lambda r,a: (r*cos(a),r*sin(a))
GO = [arcpt(TR+.05,P1+(P0-P1)*i/12) for i in range(13)]     # where the round floor ends and the long one begins

# ---------------------------------------------------------------- furniture
def tub(x, y, a, m):
    lathe(m,[(0,.30),(.28,.30),(.31,.36),(.29,.44),(.22,.47),(0,.47)],x,y,0,12); sweep(m,x,y,0,rprof(.28,.37,.30,.76,.04),a+.95,a+tau-.95,9,.10)
    for i in range(4): b = a+pi/4+i*pi/2; tube('walnut',(x+.33*cos(b),y+.33*sin(b),0),(x+.25*cos(b),y+.25*sin(b),.32),.018,4)
def wing(x, y, a, m):
    q = at_(x,y,a); sweep(m,x,y,0,rprof(.33,.50,.10,.74,.075),a+1.05,a+tau-1.05,11,.18); lathe(m,[(.35,.10),(.37,.2),(.37,.36),(.31,.43),(0,.44)],*q(.06,0),0,14); pillow('coral' if m != 'coral' else 'cream',*q(-.20,.02),.43,.13,.40,.32,a,.05)
def stool(x, y, a, m):
    lathe('brass',[(.20,0),(.20,.02),(.03,.04),(.022,.62)],x,y,0,10); tring('brass',x,y,.22,.157,.010,14); lathe(m,[(0,.62),(.18,.62),(.205,.67),(.18,.73),(0,.735)],x,y,0,12); sweep(m,x,y,0,rprof(.16,.205,.72,.94,.02),a+2.1,a+tau-2.1,5,.05)
def tring(m, x, y, z, r, t, n=20):
    put(m,[(x+(r+t*cos(b))*cos(a),y+(r+t*cos(b))*sin(a),z+t*sin(b)) for a in (tau*i/n for i in range(n)) for b in (0,pi/2,pi,pi*1.5)],[(i*4+j,(i+1)%n*4+j,(i+1)%n*4+(j+1)%4,i*4+(j+1)%4) for i in range(n) for j in range(4)],True)
SETS = []
def setting(x, y, z, a, wine=True):
    q = at_(x,y,a); lathe('plate',[(.075,.004),(.13,.020),(.125,.024),(.07,.012),(0,.012)],x,y,z,12); box('linen',x,y,z+.014,.05,.13,.018,a,False)
    for d in (-.165,.165): u, v = q(0,d); lathe_ = box('brass',u,v,z+.001,.19,.014,.006,a,False)
    if wine: SETS.append((*q(.17,.13),z))
def candle(x, y, z): lathe('shade',[(.034,0),(.038,.075),(0,.075)],x,y,z,8); lathe('brass',[(.046,0),(.046,.012),(.03,.012)],x,y,z,8)
def desklamp(x, y, z, h=.42): lathe('brass',[(.075,0),(.075,.012),(.01,.02),(.01,h)],x,y,z,10); lathe('shade',[(.13,h-.16),(.085,h+.03),(0,h+.03)],x,y,z,14); point(x,y,z+h-.02,5,.05)
def floorlamp(x, y, h=1.55): lathe('brass',[(.16,0),(.16,.02),(.014,.03),(.014,h)],x,y,0,12); lathe('shade',[(.24,h-.12),(.16,h+.2),(0,h+.2)],x,y,0,16); lathe('shade',[(0,h-.05),(.2,h-.05)],x,y,0,12); point(x,y,h-.22,14,.1)
def pendant(x, y, z, m): lathe(m,[(.10,.0),(.17,.0),(.20,.06),(.18,.17),(.09,.27),(.035,.31)],x,y,z,14); lathe('bulb',[(0,.02),(.09,.03),(.10,.0)],x,y,z,10); lathe('brass',[(.045,.29),(.035,.38),(0,.40)],x,y,z,8); tube('brass',(x,y,z+.38),(x,y,3.3),.006,3); point(x,y,z-.06,13,.08)
def pot(x, y, r, kind, k):
    s = r/.34; lathe('band' if kind == 'tree' else 'teal',[(r*.72,0),(r,.42),(r*1.02,.55),(r*.9,.55),(r*.88,.5)],x,y,0,18); ring('soil',x,y,.50,0,r*.9,14)
    global B
    keep, B = B, SOFT
    if kind == 'tree': crown(('olive','leaf2','olive','leaf'),230,.62*s,.80*s,.26,30+k,x,y,1.62*s)
    else: blades(('leaf','leaf2'),46,1.35*s,.05,.55*s,60+k,x,y,.5)
    B = keep
    if kind == 'tree': tube('bark',(x,y,.5),(x+.03,y,1.5*s),.045,6)
SOFT = {}; PANE = {}
def bouquet(x, y, z, k, s=1.):
    global B
    lathe('band',[(.09,0),(.13,.12),(.08,.28),(.10,.32)],x,y,z,14); keep, B = B, SOFT; crown(('leaf','bloom','leaf2','bloom2'),90,.27*s,.22*s,.15,80+k,x,y,z+.50); B = keep
def curtain(line, z1, wide=.9, deep=.055, n=5):
    """A gathered curtain along a short line, from the floor to z1."""
    (a,b),(c,d) = line; L = math.hypot(c-a,d-b); t = ((c-a)/L,(d-b)/L); k = n*4
    global B
    keep, B = B, SOFT; put('sheer',[(a+t[0]*L*i/k-t[1]*deep*(1 if i%4 == 0 else -1 if i%4 == 2 else 0),b+t[1]*L*i/k+t[0]*deep*(1 if i%4 == 0 else -1 if i%4 == 2 else 0),z) for z in (.03,z1*.33,z1*.66,z1) for i in range(k+1)],[(j*(k+1)+i,j*(k+1)+i+1,(j+1)*(k+1)+i+1,(j+1)*(k+1)+i) for j in range(3) for i in range(k)],True); B = keep
def pane(line, z0, z1):
    global B
    keep, B = B, PANE; ribbon('pane',line,z0,z1); B = keep
def window(line, z0, z1, step, bars=()):
    """Bronze frames; the panes go into the mesh of clear glass."""
    pane(line,z0,z1); ribbon('bronze',line,z0,z0+.07,.03,.09); ribbon('bronze',line,z1-.10,z1,.03,.09)
    for b in bars: ribbon('bronze',line,b,b+.05,.02,.07)
    for x,y,a in along(line,step,.02): post('bronze',x,y,z0,.055,.13,z1-z0,a)

# ================================================================ the lobby: round, two storeys high
circle = lambda r,n=64: [(r*cos(tau*i/n),r*sin(tau*i/n)) for i in range(n)]
FRONT, AFT = P1, P0+tau
rim = [arcpt(TR+.1,P1+(AFT-P1)*i/52) for i in range(53)]+[arcpt(TR+.05,P0+(P1-P0)*i/12) for i in range(1,12)]
tiles('floorstone',rim,0)
arcline = [arcpt(TR,P1+(AFT-P1)*i/48) for i in range(49)]
gap = .235; left, right = [p for p in ((TR,P1+(DOOR-gap-P1)*i/10) for i in range(11))], [(TR,DOOR+gap+(AFT-DOOR-gap)*i/36) for i in range(37)]
for piece in (left,right): l = [arcpt(*p) for p in piece][::-1]; pane(l,.02,2.95); ribbon('bronze',l,.0,.08,.03,.09)
line = arcline[::-1]; pane(line,2.95,6.95)
for z0,z1,o,d in ((2.92,3.02,.04,.12),(5.05,5.12,.03,.08),(6.8,6.95,.03,.1)): ribbon('bronze',line,z0,z1,o,d)
for i in range(33):
    a = P1+(AFT-P1)*i/32; dz = 3.0 if abs(a-DOOR) < gap else 0
    for q in range(2): z0 = max(dz,3.4*q); post('bronze',TR*cos(a),TR*sin(a),z0,.13,.05,3.4*(q+1)+.1*q-z0,a) if 3.4*(q+1) > z0 else None
for i in range(16):    # the columns of the house, outside the glass
    a = DOOR-5*tau/16+tau*(i+.5)/16
    if not P0-.05 < atan2(sin(a),cos(a)) < P1+.05: post('outstone',(TR+.72)*cos(a),(TR+.72)*sin(a),-.05,.95,.34,7.1,a)
for k in range(9):     # curtains of the tall windows, gathered at every second frame
    a = 196*pi/180+k*(120*pi/180)/8; r = TR-.22; w = .10; curtain([arcpt(r,a+w),arcpt(r,a-w)],6.85,deep=.06,n=5)
# the turning door: its drum stands still, the wings are a mesh of their own
dx, dy = arcpt(TR,DOOR); q_ = 14
for s in (0,pi):
    l = [(dx+1.03*cos(b),dy+1.03*sin(b)) for b in (DOOR+s+pi/2-.62+1.24*i/8 for i in range(9))]; pane(l,.05,2.6); ribbon('bronze',l,0,.05,.02,.05); ribbon('bronze',l,2.5,2.6,.02,.05)
    for b in (l[0],l[-1]): post('bronze',*b,.0,.05,.05,2.6,DOOR)
lathe('bronze',[(0,2.6),(1.07,2.6),(1.07,2.95),(0,2.95)],dx,dy,0,24,False); lathe('brass',[(1.078,2.74),(1.078,2.78)],dx,dy,0,24); lathe('bulb',[(0,2.592),(.14,2.592)],dx,dy,0,12)
# above the way to the restaurant: a wall of lime plaster with the gallery of the first floor
def arcwall(m, r, a0, a1, z0, z1, n=8, inside=True):
    k = max(1,round((z1-z0)/.9)); v = [(r*cos(a0+(a1-a0)*i/n),r*sin(a0+(a1-a0)*i/n),z0+(z1-z0)*j/k) for j in range(k+1) for i in range(n+1)]; put(m,v,[((j+1)*(n+1)+i,(j+1)*(n+1)+i+1,j*(n+1)+i+1,j*(n+1)+i) if inside else (j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(k) for i in range(n)],True)
for a0,a1,z0,z1 in ((P0,P1,H-.02,3.72),(P0,-.44,3.72,6.95),(-.10,P1,3.72,6.95),(-.44,-.10,6.2,6.95)): arcwall('limewall',TR-.10,a0,a1,z0,z1,max(1,round((a1-a0)/.14)))
for a in (-.44,-.10): x, y = arcpt(TR-.10,a); wall('limewall',*((x+.35,y),(x,y))[::1 if a > -.3 else -1],3.72,6.2)
tiles('limewall',[(4.6,-3.),(8.6,-3.),(8.6,.3),(4.6,.3)],3.72,.9); wall('limewall',(8.6,-3.),(8.6,.3),3.72,6.3); wall('limewall',(4.6,-3.),(8.6,-3.),3.72,6.3); wall('limewall',(8.6,.3),(4.6,.3),3.72,6.3); sheet_('limewall',[(4.6,-3.),(8.6,-3.),(8.6,.3),(4.6,.3)],6.3,up=False); box('cove',6.4,-1.4,6.22,2.0,.12,.03); point(6.6,-1.4,5.7,11,.3)
box('velvet',8.52,-1.4,4.5,.04,1.5,1.1); box('brass',8.55,-1.4,4.45,.03,1.6,1.2)
# ceiling: three shallow rings, each hiding its light
prof = [(0,7.40),(1.4,7.40),(2.9,7.40),(2.9,7.16),(3.6,7.16),(4.3,7.16),(4.3,6.92),(TR+.1,6.92)]; lathe('ceiling',prof,0,0,0,48,False)
under('cove',0,0,7.02,4.31,4.42); under('cove',0,0,7.26,2.91,3.02); lathe('brass',[(4.27,6.95),(4.27,6.90),(4.33,6.90)][::1],0,0,0,48,False); lathe('brass',[(2.87,7.19),(2.87,7.14),(2.93,7.14)],0,0,0,40,False)
# the drum of walnut in the middle, with the keys of the rooms
lathe('walnut',[(1.42,q) for q in (0,.9,1.8,2.7,3.6,4.5,5.4,6.3,7.4)],cx,cy,0,36); N_ = 60
for i in range(N_):
    a = tau*i/N_; f = abs(atan2(sin(a-pi/2),cos(a-pi/2))) < .84
    for z0,z1 in ((0,1.2),(1.2,2.32),(2.32,3.9),(3.9,5.6),(5.6,7.4)):
        if not (f and z0 < 2.3): x, y = cx+1.47*cos(a), cy+1.47*sin(a); post('walnut',x,y,z0,.075,.062,z1-z0,a)
for z0,h_,r1 in ((1.02,.06,1.58),(1.64,.04,1.58),(2.24,.08,1.62)): sweep('walnut',cx,cy,z0,[(1.42,0),(r1,0),(r1,h_),(1.42,h_)],pi/2-.84,pi/2+.84,12,0,False)
sweep('walnut',cx,cy,0,[(1.42,.0),(1.5,.0),(1.5,1.02),(1.42,1.02)],pi/2-.86,pi/2+.86,12,0,False); lathe('velvet',[(1.435,1.08),(1.435,2.24)],cx,cy,0,14,True,pi/2-.82,pi/2+.82); lathe('cove',[(1.44,2.225),(1.56,2.225)],cx,cy,0,14,False,pi/2-.80,pi/2+.80)
KEY = [pi/2+(i-3.5)*.185 for i in range(8)]
for a in [k-.0925 for k in KEY]+[KEY[-1]+.0925]: post('walnut',cx+1.5*cos(a),cy+1.5*sin(a),1.05,.17,.022,1.2,a)
for k,a in enumerate(KEY):
    for j,z in enumerate((1.12,1.72)):
        if (k*3+j*5)%7 == 2: continue
        x, y = cx+1.53*cos(a), cy+1.53*sin(a); box('brass',x,y,z+.17,.012,.024,.16,a); lathe('coral' if (k+j)%3 == 0 else 'aqua',[(0,0),(.024,.03),(.016,.11),(0,.13)],x+.02*cos(a),y+.02*sin(a),z+.05,6)
for k in range(9):     # waves of brass over the keys
    z0 = 2.72+k*.17; n = 26; f = lambda t: z0+.07*sin(t*13+k*.8)*sin(pi*t); a0, a1 = pi/2-.95+.03*k, pi/2+.95-.03*k
    v = [(cx+r*cos(a0+(a1-a0)*i/n),cy+r*sin(a0+(a1-a0)*i/n),f(i/n)+d) for i in range(n+1) for r,d in ((1.545,-.012),(1.545,.012))]; put('brass',v,[(2*i,2*i+2,2*i+3,2*i+1)[::-1] for i in range(n)])
# the counter
D0, D1 = K['desk']['a0'], K['desk']['a1']
sweep('floorstone',cx,cy,0,rprof(2.42,2.86,.10,.98,.05),D0,D1,22,.22); sweep('cove',cx,cy,0,[(2.46,.03),(2.80,.03),(2.80,.10),(2.46,.10)],D0+.05,D1-.05,20,0,False); sweep('marble',cx,cy,0,rprof(2.30,2.98,.98,1.04,.02),D0-.02,D1+.02,26,.25); sweep('brass',cx,cy,0,[(2.86,.52),(2.892,.52),(2.892,.55),(2.86,.55)],D0+.06,D1-.06,24,0,False)
for i in range(58): a = D0+.10+(D1-D0-.20)*i/57; x, y = cx+2.87*cos(a), cy+2.87*sin(a); put('floorstone',[(x-.04*sin(a),y+.04*cos(a),z) for z in (.14,.94)]+[(x+.025*cos(a),y+.025*sin(a),z) for z in (.14,.94)]+[(x+.04*sin(a),y-.04*cos(a),z) for z in (.14,.94)],[(2,0,1,3),(4,2,3,5)],True)
for a in (D0+.22,D1-.22): desklamp(cx+2.62*cos(a),cy+2.62*sin(a),1.04)
for a,m in ((pi/2+.12,'paper'),(pi/2-.35,'velvet')): box(m,cx+2.62*cos(a),cy+2.62*sin(a),1.04,.26,.36,.02,a)
lathe('brass',[(.055,0),(.055,.01),(.045,.03),(.02,.045),(0,.05)],cx+2.75*cos(1.35),cy+2.75*sin(1.35),1.04,10); lathe('teal',[(.06,0),(.09,.10),(.05,.22),(.035,.26),(.045,.28)],cx+2.6*cos(1.95),cy+2.6*sin(1.95),1.04,14)
keep_, B = B, SOFT; crown(('bloom','leaf','bloom2'),90,.20,.17,.12,77,cx+2.6*cos(1.95),cy+2.6*sin(1.95),1.45); SOFT, B = B, keep_
# the stair that winds round it
S0, S1, UP, NR = K['stair']['a0'], K['stair']['a1'], K['stair']['up'], K['stair']['treads']; hh = lambda t: UP*t
for i in range(NR):
    a0, a1 = S0+(S1-S0)*i/NR, S0+(S1-S0)*(i+1)/NR+.012; z = UP*(i+1)/NR; sweep('marble',cx,cy,0,[(1.47,z-.05),(2.93,z-.05),(2.93,z),(1.47,z)],a0,a1,2,0,False)
    v = [(cx+r*cos(a0+.02),cy+r*sin(a0+.02),q) for q in (z-UP/NR,z-.05) for r in (1.47,2.93)]; put('limewall',v,[(0,1,3,2)]); v = [(cx+r*cos(a0+.006),cy+r*sin(a0+.006),q) for q in (z-.072,z-.052) for r in (1.8,2.7)]; put('cove',v,[(0,1,3,2)])
helix('limewall',cx,cy,1.47,2.95,lambda t: max(0,hh(t)-.20),lambda t: max(.01,hh(t)-.02),S0,S1); helix('limewall',cx,cy,2.93,3.0,lambda t: max(0,hh(t)-.30),lambda t: hh(t)+1.0,S0,S1); helix('brass',cx,cy,2.90,3.03,lambda t: hh(t)+1.0,lambda t: hh(t)+1.04,S0,S1)
box('limewall',3.75,-1.65,3.66,2.9,1.35,.24); box('marble',3.75,-1.65,3.90,2.9,1.35,.012,0,False); box('brass',3.55,-.99,4.88,2.7,.05,.04)
for i in range(20): post('brass',2.32+i*.13,-.99,3.91,.016,.016,.97)
box('brass',3.8,-2.31,4.88,2.0,.05,.04); pane([(4.8,-2.31),(2.8,-2.31)],3.93,4.88)
q = at_(cx,cy,S0); ends = [q(1.75,.18),q(2.75,.18)]
for p in ends: lathe('brass',[(.13,0),(.13,.02),(.018,.04),(.018,.9),(.032,.92),(0,.96)],*p,0,10)
for i in range(8): s = lambda t: (ends[0][0]+(ends[1][0]-ends[0][0])*t,ends[0][1]+(ends[1][1]-ends[0][1])*t,.84-.22*sin(pi*t)); tube('velvet',s(i/8),s((i+1)/8),.022,5)
# to sit on: a round sofa under the glass, two chairs at the window
SO = K['sofa']; x, y = SO['u'], SO['v']; sweep('velvet',x,y,0,rprof(.5,1.12,.13,.44,.08,2),0,tau,28); lathe('velvet',[(.62,.40),(.60,.80),(.54,.86),(.44,.86),(.42,.78)],x,y,0,24); lathe('walnut',[(1.0,.0),(1.0,.14)],x,y,0,24); lathe('band',[(.44,.80),(.43,.90),(.36,.90),(.35,.82)],x,y,0,20); ring('soil',x,y,.84,0,.37,14)
keep_, B = B, SOFT; blades(('leaf','leaf2'),34,.80,.045,.42,5,x,y,.84); SOFT, B = B, keep_
for w in K['wings']: wing(w['u'],w['v'],w['a'],w['m'])
x, y = K['nook']['u'], K['nook']['v']; lathe('brass',[(.17,0),(.17,.015),(.02,.03),(.02,.5),(.23,.5),(.23,.52),(0,.52)],x,y,0,16); candle(x,y,.52)
for k,p in enumerate(K['pots'][:2]): pot(p['u'],p['v'],p['r'],p['kind'],k)
C_ = K['cart']; q = at_(C_['u'],C_['v'],C_['a']); a = C_['a']; pillow('velvet',*q(0,0),.18,1.05,.58,.05,a,.02)
for d in (-.5,.5): tube('brass',(*q(d,0),.2),(*q(d,0),1.55),.018,6)
for i in range(9): tube('brass',(*q(-.5*cos(pi*i/9),0),1.55+.42*sin(pi*i/9)),(*q(-.5*cos(pi*(i+1)/9),0),1.55+.42*sin(pi*(i+1)/9)),.018,6)
tube('brass',(*q(-.5,0),1.55),(*q(.5,0),1.55),.012,4)
for d,e in ((0,.29),(0,-.29)): box('brass',*q(d,e),.17,1.1,.03,.035,a)
for d in (-.45,.45):
    for e in (-.25,.25): box('black',*q(d,e),.0,.14,.05,.14,a)
pillow('case',*q(-.12,0),.23,.68,.30,.46,a,.04); pillow('sand',*q(.36,.0),.23,.22,.42,.62,a,.04); pillow('case',*q(-.12,0),.70,.52,.32,.22,a,.04)
for d in (-.3,.06): box('brass',*q(d,.155),.40,.05,.012,.08,a)
# the lifts, between the lobby and the restaurant
LF = K['lifts']; U = LF['core']; wall('wallstone',(U[0],U[3]),(U[1],U[3]),0,H,.6); wall('wallstone',(U[1],U[3]),(U[1],-5.9),0,H,.7); wall('wallstone',(U[0],-4.4),(U[0],U[3]),0,H,.7)
for x in LF['u']:
    box('bronze',x,-2.50,0,1.14,.10,2.42,0,False); box('black',x,-2.455,0,.98,.02,2.32,0,False)
    for s in (-1,1):
        box('brass',x+s*.243,-2.435,.02,.478,.03,2.28,0,False)
        for i in range(6): box('bronze',x+s*(.085+i*.066),-2.414,.10,.012,.014,2.08,0,False)
    n_ = 14; put('black',[(x+.30*cos(pi*i/n_),-2.44,2.56+.30*sin(pi*i/n_)) for i in range(n_+1)],[tuple(range(n_+1))[::-1]]); put('brass',[(x+r*cos(pi*i/n_),-2.436,2.56+r*sin(pi*i/n_)) for r in (.285,.315) for i in range(n_+1)],[(i,i+1,i+n_+2,i+n_+1) for i in range(n_)]); box('brass',x,-2.45,2.53,.64,.03,.03,0)
    for k in range(5): a = pi*(.90-.20*k); box('plate',x+.23*cos(a),-2.436,2.56+.23*sin(a)-.015,.03,.012,.03,0)
box('brass',4.65,-2.47,1.02,.09,.02,.22,0)
for z in (1.08,1.16): lathe('bulb',[(.018,0),(.018,.02),(0,.02)],4.65,-2.452,z,6)
tiles('limewall',[(6.,-2.5),(6.,-.6),GO[0],*GO[1:],(3.3,-2.5)][::-1] if False else [(3.3,-2.5),(5.42,-2.5),(5.42,3.05),(3.3,3.05)],H-.012,.6,False)
box('wallstone',3.6,3.05,0,.5,.5,H)
for i in range(6): a = P0-.1+i*.2; spot(3.9*cos(a),3.9*sin(a),3.34,20,None,1.5,.1) if i in (1,3) else None
store('lobby')
# laid into the floor
for r0,r1,m,y in ((1.2,1.25,'brass',.6),(3.02,3.06,'brass',.6),(4.41,4.45,'brass',0),(4.45,4.9,'darkstone',0)): ring(m,0,y,.004,r0,r1,56)
lathe('darkstone',[(3.02,0),(2.55,0)],0,.6,.004,56,False)
for i in range(16): a = tau*i/16; x, y = 1.9*cos(a), .6+1.9*sin(a); c, s = cos(a), sin(a); put('brass',[(x+t*c-w*s,y+t*s+w*c,.004) for t,w in ((-.65,-.012),(.6,-.012),(.6,.012),(-.65,.012))],[(0,1,2,3)])
x, y = arcpt(4.1,3.135); ring('rugsand',x,y,.012,1.0,1.18,28); ring('rugaqua',x,y,.012,.86,1.0,28); ring('rugsand',x,y,.012,0,.86,28); x, y = dx, dy; ring('darkstone',x,y,.008,0,1.0,24)
store('lobby',1)

# ================================================================ the restaurant
LINE = 23.0
floor_ = GO[::-1][0:0]+[(5.05,-2.5),(6.,-2.5),(6.,-5.9),(LINE,-5.9),(LINE,4.4),(18.8,4.4),(18.8,3.95),(14.2,3.95),(14.2,3.5),(9.6,3.5),(9.6,3.05),(4.25,3.05)]
floor_ = [p for p in GO if p[1] > -2.45]+floor_ if GO[0][1] > GO[-1][1] else [p for p in GO[::-1] if p[1] > -2.45]+floor_
tiles('oak',floor_,0,.45); tiles('inkceil',[(5.3,-5.95),(LINE,-5.95),(LINE,4.4),(18.8,4.4),(18.8,3.95),(14.2,3.95),(14.2,3.5),(9.6,3.5),(9.6,3.05),(5.3,3.05)],H,1.2,False)
for k,p in enumerate(K['pillars']): box('wallstone',p['u'],p['v'],0,.42,1.0,H,0,False); box('bulb',p['u'],p['v']-.53,1.95,.10,.05,.30); point(p['u'],p['v']-.66,2.1,6,.06)
dr = K['terraceDoor']; r1 = [(3.8,3.05),(dr[0],3.05)]; r2 = [(dr[1],3.05),*row[1:]]
window(r2[::-1],.02,H,1.533,(2.7,)); ribbon('bronze',r1[::-1],.02,H,.03,.09)
def door(a, b, n=2):
    """Two leaves of glass with long handles of brass, in a frame of bronze."""
    a, b = Vector(a), Vector(b); t = (b-a).normalized(); nrm = Vector((-t.y,t.x)); w = (b-a).length/2; an = atan2(t.y,t.x); window([tuple(a),tuple(b)],2.62,H,9.)
    for k in range(3): p = a+t*w*k; post('bronze',p.x,p.y,0,.07,.14,2.62,an)
    for k in range(2):
        p, q = a+t*(w*k+.05), a+t*(w*(k+1)-.05); pane([tuple(p),tuple(q)],.02,2.6); m = (p+q)/2; box('bronze',m.x,m.y,.0,w-.1,.05,.09,an); box('bronze',m.x,m.y,2.5,w-.1,.05,.1,an); h_ = a+t*(w+(.13 if k else -.13))
        for s in (-1,1): c = h_+nrm*.07*s; box('brass',c.x,c.y,.75,.03,.03,1.2,an)
door((dr[1],3.05),(dr[0],3.05))
for x,y in ((9.0,3.05),(10.2,3.5),(13.6,3.5),(14.8,3.95),(18.2,3.95),(19.4,4.4),(22.9,4.4),(5.95,3.05)): curtain([(x+.38,y-.22),(x-.38,y-.22)],H-.05)
# the ceiling: ribs of oak whose lower edge runs like a swell towards the sea
for i in range(56):
    u = 5.62+i*.31; g = gv(u)-.35; m = 13; lo = [-2.55+(g+2.55)*k/m for k in range(m+1)]; z = [2.98+.15*sin(v*1.25-u*.33)+.06*sin(v*.5+u*.8) for v in lo]; v_ = [(u+s,v,zz) for s in (-.03,.03) for v,zz in zip(lo,z)]+[(u+s,v,H-.01) for s in (-.03,.03) for v in lo]; a,b,c,d = 0,m+1,2*m+2,3*m+3
    put('rib',v_,[(a+k,a+k+1,b+k+1,b+k) for k in range(m)]+[(a+k,c+k,c+k+1,a+k+1) for k in range(m)]+[(b+k+1,d+k+1,d+k,b+k) for k in range(m)]+[(a,b,d,c)])
for i in range(12): u = 6.4+i*1.5; sheet_('cove',[(u-.04,-2.2),(u+.04,-2.2),(u+.04,2.9),(u-.04,2.9)],H-.03,up=False); point(u,.4,H-.14,9,.25)
sheet_('cove',[(6,-2.74),(22.9,-2.74),(22.9,-2.68),(6,-2.68)],H-.03,up=False)
for i in range(8): spot(6.4+i*2.25,-1.6,3.3,46,None,1.35,.08)
for t in K['tables']:
    x, y = t['u'], t['v']; lathe('marble',[(0,.71),(.40,.71),(.42,.725),(.41,.745),(0,.745)],x,y,0,22); lathe('brass',[(.24,0),(.24,.015),(.035,.04),(.028,.35),(.035,.70)],x,y,0,12); candle(x,y+.10,.745); pendant(x,y,1.86,'clear' if t['shade'] else 'aqua')
    for s in (-1,1): a = pi/2+s*2.05; setting(x+.25*cos(a),y+.25*sin(a),.745,a+pi)
for t in K['tubs']: tub(t['u'],t['v'],t['a'],t['m'])
for b in K['booths']:
    x, y, F = b['u'], b['v'], b['m']; A0, A1 = pi-.12, tau+.12; sweep(F,x,y,0,rprof(.70,1.24,.16,.45,.07),A0,A1,18,.24); sweep('walnut',x,y,0,[(.78,.0),(1.24,.0),(1.24,.16),(.78,.16)],A0+.1,A1-.1,12,0,False); w = (A1-A0-.2)/15
    for i in range(15): a = A0+.10+w*(i+.5); sweep(F,x,y,0,rprof(1.12,1.32,.42,.90,.055),a-w/2+.004,a+w/2-.004,2,.05)
    sweep('walnut',x,y,0,[(1.33,.0),(1.38,.0),(1.38,.93),(1.33,.93)],A0+.04,A1-.04,24,0,False); sweep('brass',x,y,0,[(1.29,.93),(1.40,.93),(1.40,.955),(1.29,.955)],A0+.04,A1-.04,24,0,False)
    lathe('walnut',[(0,.70),(.60,.70),(.62,.72),(.61,.745),(0,.745)],x,y+.10,0,26); lathe('brass',[(.30,0),(.30,.015),(.05,.05),(.04,.70)],x,y+.10,0,14); candle(x,y+.12,.745); pendant(x,y+.05,1.80,'deepaqua')
    for a in K['boothAngles']: setting(x+.42*cos(a),y+.10+.42*sin(a),.745,a+pi)
# the counter of the open kitchen
G_ = K['kitchen']; K0, K1 = G_['u0'], G_['u1']; kx = (K0+K1)/2; box('walnut',kx,-3.49,.10,K1-K0,.62,.90,0,False); box('black',kx,-3.52,0,K1-K0-.1,.52,.10,0,False); put('cove',[(K0+.1,-3.21,.085),(K1-.1,-3.21,.085),(K1-.1,-3.21,.035),(K0+.1,-3.21,.035)],[(0,1,2,3)])
closed('marble',[(kx+sx*((K1-K0)/2+.08),-3.445+sy*.385,z) for z in (1.0,1.06) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],False); box('brass',kx,-3.05,.955,K1-K0+.16,.02,.045); tube('brass',(K0,-3.03,.22),(K1,-3.03,.22),.02,6)
n = 92; v = []
for i in range(n+1): v += [(K0+(K1-K0)*i/n,-3.18,z) for z in (.11,.96)]+([(K0+(K1-K0)*(i+.5)/n,-3.12,z) for z in (.11,.96)] if i < n else [])
put('teal',v,[q for i in range(n) for q in ((4*i,4*i+1,4*i+3,4*i+2),(4*i+2,4*i+3,4*i+5,4*i+4))],True)
for i,s in enumerate(K['stools']): stool(s['u'],s['v'],s['a'],s['m']); setting(s['u'],-3.24,1.06,-pi/2,i%2 == 0)
for i in range(6): x = K0+1.3+i*2.16; tube('copper',(x,-3.45,2.35),(x,-3.45,2.64),.010,4); lathe('copper',[(.16,0),(.145,.05),(.06,.16),(.02,.2)],x,-3.45,2.18,14); lathe('bulb',[(0,.03),(.15,.03)],x,-3.45,2.17,12); point(x,-3.45,2.08,17,.07)
wall('tile',(K0-.95,-5.86),(K1+2.6,-5.86),0,2.65,.6); closed('ceiling',[(a,b,z) for z in (2.62,2.72) for a,b in ((6.0,-5.95),(21.5,-5.95),(21.5,-2.88),(6.0,-2.88))],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],False); box('brass',13.75,-2.865,2.60,15.5,.03,.14); wall('limewall',(21.5,-5.93),(UE+.06,-5.93),0,H); wall('limewall',(6.0,-2.885),(21.5,-2.885),2.72,H); wall('limewall',(21.5,-2.88),(21.5,-5.95),2.72,H); wall('limewall',(21.5,-5.93),(6.,-5.93),2.7,H) if False else None
box('steel',kx-.9,-5.45,0,K1-K0-1.9,.75,.92,0,False); box('steel',kx-.9,-5.45,.92,K1-K0-1.8,.80,.04,0,False)
hx = 12.3; closed('copper',[(hx+a*w,-5.8 if b < 0 else y,z) for z,w,y in ((1.90,2.6,-4.75),(2.06,2.6,-4.75),(2.62,1.8,-5.1)) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],[(k*4+i,k*4+(i+1)%4,k*4+4+(i+1)%4,k*4+4+i) for k in range(2) for i in range(4)]+[(0,1,2,3),(8,9,10,11)],False); box('brass',hx,-4.735,1.90,5.22,.02,.05)
for d in (-1.8,0,1.8): spot(hx+d,-5.2,1.86,22,None,1.7,.06)
for i,x in enumerate((10.5,11.5,12.6)):
    lathe('black',[(.17,0),(.17,.012),(0,.014)],x,-5.38,.96,12)
    if i%2 == 0: lathe('copper',[(.15,.02),(.16,.05),(.16,.20),(.15,.20),(.145,.06),(0,.05)],x,-5.38,.96,14); tube('brass',(x+.15,-5.38,1.12),(x+.40,-5.30,1.14),.012,5)
    else: lathe('steel',[(.12,.02),(.17,.07),(.165,.07),(.115,.03),(0,.03)],x,-5.38,.96,14); tube('steel',(x+.15,-5.38,1.02),(x+.42,-5.30,1.07),.012,5)
for z in (1.55,2.05): box('walnut',8.35,-5.68,z,2.4,.30,.04); put('cove',[(7.2,-5.80,z-.002),(9.5,-5.80,z-.002),(9.5,-5.74,z-.002),(7.2,-5.74,z-.002)],[(0,3,2,1)]); point(8.35,-5.5,z-.14,3,.3)
rnd = random.Random(9)
for i in range(11):
    x = 7.3+i*.21
    if i%3: lathe('plate',[(.09,0),(.095,.012*rnd.randint(4,12)),(0,.012*rnd.randint(4,12))],x,-5.66,1.59,9)
    else: lathe('teal',[(.05,0),(.075,.09),(.05,.09)],x,-5.66,1.59,9)
    lathe(('aqua','deepaqua','clear','cognac')[i%4],[(.036,0),(.036,.17),(.014,.23),(.014,.29),(0,.29)],x,-5.66,2.09,7)
# the oven with the fire, at the end where the way turns to the lounge
O = K['oven']; ox, oy = O['u'], O['v']; lathe('marble',[(1.12,0),(1.12,.95),(1.06,1.0),(1.02,1.3),(.82,1.80),(.45,2.12),(.0,2.2)],ox,oy,0,24); lathe('copper',[(.16,2.1),(.16,2.62)],ox,oy,0,12); lathe('brass',[(1.13,.96),(1.135,1.0),(1.08,1.01)],ox,oy,0,28)
arch = [(ox+.40*cos(pi*i/12),1.16+.36*sin(pi*i/12)) for i in range(13)]; yy = oy+1.06; put('ash',[(x,yy+.012,z) for x,z in arch],[tuple(range(13))[::-1]]); s = [(k,d) for k,d in ((1.0,.05),(1.18,.05),(1.18,-.18))]; put('copper',[(ox+(x-ox)*k,yy+d,1.16+(z-1.16)*k) for k,d in s for x,z in arch],[(a*13+i,b*13+i,b*13+i+1,a*13+i+1)[::-1] for a,b in ((0,1),(1,2)) for i in range(12)]); box('copper',ox,yy+.06,1.09,1.05,.28,.06)
point(ox,yy+.35,1.4,20,.12,'ff8a34'); spot(ox,-3.9,2.55,34,(ox,oy,1.2),1.6)
for i,(x,k) in enumerate(((8.4,0),(10.4,1),(12.72,2),(15.1,0),(17.0,1),(19.5,2))):
    if k == 0:
        lathe('teal',[(.10,.0),(.16,.03),(.26,.12),(.25,.13),(.15,.05),(0,.04)],x,-3.58,1.06,16)
        for j in range(6): ball(('apple','lemon','apple')[j%3],x+.10*cos(j*2.1),-3.58+.10*sin(j*2.1),1.17+.05*(j%2),.052,1,j,.05)
    elif k == 1:
        for d in (0,.32): lathe('plate',[(.13,0),(.13,.11),(0,.105)],x+d,-3.62,1.06,14)
    else: bouquet(x,-3.62,1.06,i)
for k,p in enumerate(K['pots'][2:4]): pot(p['u'],p['v'],p['r'],p['kind'],4+k)
store('dining')
way = [(7.2,-.95),(20.5,-.95),(LINE,-1.2),(LINE,-2.86),(6.05,-2.9),(6.05,-2.5),(5.05,-2.5)]; way = [p for p in (GO[::-1] if GO[0][1] > GO[-1][1] else GO) if -2.45 < p[1] < 1.02]+[(5.75,.3)]+way
tiles('floorstone',way,.004,.45)
store('dining',1)
l = [(5.17,1.02),(5.75,.3),(7.2,-.95),(20.5,-.95),(LINE,-1.2)]; ribbon_ = offset(l,.016), offset(l,-.016); put('brass',[(x,y,.007) for r in ribbon_ for x,y in r],[(i+5,i+6,i+1,i) for i in range(4)])
store('dining',2)

# ================================================================ the lounge: smoked oak, moss green, leather, one fire in the middle
FC = (K['hearth']['u'],K['hearth']['v']); h0 = K['hearth']['r']
arc_ = [(UE+3.1*cos(t),CV+3.1*sin(t)) for t in (pi/2*i/12 for i in range(13))]
lounge = [(LINE,4.4),(UE,4.4),*bend,(26.5,BACK),(26.5,CV),*arc_[1:],(LINE,-5.9)]; tiles('smoked',lounge,0,.45); tiles('mossceil',lounge,H-.10,1.1,False)
t_ = K['gardenDoor']; tw = .075; curve = [(UE,4.4),*bend]; d0, d1 = ell(t_-tw), ell(t_+tw); la = [p for p in curve if p[0] < d0[0]-.05]+[d0]; lb = [d1]+[p for p in curve if p[0] > d1[0]+.05 or p[1] < -8]
window(la[::-1],.02,H,1.533,(2.7,)); window(lb[::-1],.02,H,1.533,(2.7,)); door(d1,d0)
for t in (.20,.62,.84,1.10,1.30,1.50): p = [ell(t+s,.22) for s in (.032,-.032)]; curtain(p,H-.12)
wall('brass',(LINE,-5.9),(LINE,4.4),H-.11,H-.0,9.)
# the round hearth under its pleated hood
ring('ash',*FC,.36,0,.62,20); lathe('floorstone',[(h0-.08,0),(h0-.08,.30),(h0+.0,.36),(h0+.0,.45),(.66,.45),(.60,.36)],*FC,0,40,False); lathe('black',[(.66,.452),(.60,.46),(.56,.38)],*FC,0,28); lathe('cove',[(h0-.075,.05),(h0-.075,.10)],*FC,0,40)
for i in range(7): a = i*pi/3.5; q = at_(*FC,a); tube('log',(*q(-.36,.08*(i%3-1)),.42+.05*(i%2)),(*q(.32,-.10*(i%3-1)),.50+.05*(i%3)),.055,6,True)
for i in range(26): a = i*2.4; r = .5*math.sqrt(i/26); ball('ember' if i%3 == 0 else 'ash',FC[0]+r*cos(a),FC[1]+r*sin(a),.385,.045,1,i,.3,True)
point(*FC,.95,120,.28,'ff8f3c'); point(*FC,1.25,40,.3,'ffa050')
hood = [(1.02,1.62),(1.04,1.70),(.98,1.84),(.72,2.06),(.46,2.34),(.35,2.70),(.33,3.31)]; n = 72; v = []
for r,z in hood[1:]:
    for i in range(n): a = tau*i/n; e = .035 if i%2 else 0; v.append((FC[0]+(r+e)*cos(a),FC[1]+(r+e)*sin(a),z))
put('limewall',v,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(hood)-2) for i in range(n)],True)
lathe('black',[(.27,2.7),(.38,2.33),(.64,2.05),(.90,1.83),(1.0,1.63)],*FC,0,24); lathe('brass',[(.99,1.60),(1.06,1.60),(1.08,1.66),(1.05,1.70)],*FC,0,36)
under('inkceil',*FC,H-.115,.33,1.5,36); under('cove',*FC,H-.125,1.5,1.56,36); lathe('brass',[(1.56,H-.13),(1.62,H-.13),(1.62,H-.10)],*FC,0,36,False)
for i in range(6): a = i*tau/6; point(FC[0]+1.9*cos(a),FC[1]+1.9*sin(a),H-.35,5,.2)
S_, BK = K['hearth']['seat'], K['hearth']['back']
for b in K['benches']:
    a0, a1 = b['a0'], b['a1']; m = 'cognac'; n = round((a1-a0)*14); sweep(m,*FC,0,rprof(S_,S_+.60,.17,.45,.07),a0,a1,n,.28); sweep('walnut',*FC,0,[(S_+.08,.0),(S_+.64,.0),(S_+.64,.17),(S_+.08,.17)],a0+.07,a1-.07,n,0,False); k = round((a1-a0-.14)*2.6/.46)
    for i in range(k): w = (a1-a0-.14)/k; c = a0+.07+w*(i+.5); sweep(m,*FC,0,rprof(S_+.46,S_+.67,.42,.80,.06),c-w/2+.0025,c+w/2-.0025,3,.05)
    sweep('walnut',*FC,0,[(S_+.68,.0),(S_+.72,.0),(S_+.72,.82),(S_+.68,.82)],a0+.05,a1-.05,n,0,False); sweep('brass',*FC,0,[(S_+.63,.82),(S_+.74,.82),(S_+.74,.84),(S_+.63,.84)],a0+.05,a1-.05,n,0,False)
for a,m in ((91,'velvet'),(114,'cream'),(143,'velvet'),(213,'cream'),(242,'velvet'),(271,'coral')): t = a*pi/180; pillow(m,FC[0]+(S_+.40)*cos(t),FC[1]+(S_+.40)*sin(t),.45,.13,.42,.36,t,.05)
for i,t in enumerate(K['sideTables']):
    x, y = t['u'], t['v']; lathe('brass',[(.13,0),(.13,.012),(.018,.03),(.018,.50),(.17,.51),(.17,.53),(0,.53)],x,y,0,14)
    if i%2: lathe('cream',[(.03,0),(.038,.07),(.03,.07)],x,y,.53,8)
    else: candle(x,y,.53)
# books along the curve of the inner wall
arcv = [(UE+3.0*cos(t),CV+3.0*sin(t)) for t in (pi/2*i/12 for i in range(13))]
for p,q in zip(arcv,arcv[1:]): wall('mosswall',q,p,0,H,.9)
wall('mosswall',(26.4,CV),(26.4,BACK),0,H,.9)
for i,s in enumerate(K['shelves']):
    x, y, a = s['u'], s['v'], s['a']-pi/2; Z = 2.75; q = at_(x,y,a); wall('walnut',q(-.46,.045),q(.46,.045),.55,Z,.8)
    for e in (-1,1): box('walnut',*q(e*.46,.18),0,.035,.34,Z,a,False); box('brass',*q(e*.05,.385),.24,.012,.015,.14,a)
    box('walnut',*q(0,.20),0,.92,.36,.55,a,False)
    for j in range(5):
        z = .55+j*.44; box('walnut',*q(0,.18),z,.88,.33,.03,a); put('cove',[(*q(e*.42,d),z-.006) for e,d in ((-1,.07),(1,.07),(1,.09),(-1,.09))],[(0,3,2,1)]) if j else None
        if j == 4: continue
        u = -.40; r_ = random.Random(i*7+j)
        while u < .36:
            if r_.random() < .12: k = r_.choice(('teal','band','copper')); lathe(k,[(.05,0),(.075,.10),(.03,.20),(.04,.23)],*q(u+.08,.19),z+.03,8); u += .19; continue
            w = r_.uniform(.032,.072); hb = r_.uniform(.20,.33); box(r_.choice(('book1','book3','book5','book0','cognac','mossy','navy','plum','book6','paper')),*q(u+w/2,.17),z+.03,w-.004,r_.uniform(.17,.24),hb,a,False); u += w+(.0 if r_.random() > .06 else .10)
    box('walnut',*q(0,.18),Z,.96,.38,.06,a); point(*q(0,.75),2.95,5,.1)
for p in K['pairs']:
    for c in p['chairs']: wing(c['u'],c['v'],c['a'],c['m'])
    t = p['table']; lathe('walnut',[(.0,.42),(.22,.42),(.23,.44),(0,.455)],t['u'],t['v'],0,16); lathe('brass',[(.14,0),(.14,.012),(.018,.03),(.018,.42)],t['u'],t['v'],0,10); candle(t['u'],t['v'],.455); floorlamp(p['lamp']['u'],p['lamp']['v'])
# the bar at the end
wall('mosswall',(26.4,BACK+.02),(33.2,BACK+.02),0,H,.9); box('walnut',29.7,-11.95,0,5.2,.36,2.85,0,False); wall('mirror',(27.25,-11.76),(32.15,-11.76),1.0,2.75,.7); rnd = random.Random(2)
for j in range(4):
    z = 1.0+j*.44; box('brass',29.7,-11.66,z,4.9,.24,.02); put('cove',[(27.3,-11.75,z+.022),(32.1,-11.75,z+.022),(32.1,-11.73,z+.034),(27.3,-11.73,z+.034)],[(0,1,2,3)])
    for i in range(27): x = 27.42+i*.174+rnd.uniform(-.03,.03); hb = rnd.uniform(.22,.33); lathe(rnd.choice(('aqua','deepaqua','cognac','clear','coral','mossy','clear','lemon')),[(.040,0),(.040,hb*.6),(.014,hb*.80),(.014,hb),(0,hb)],x,-11.64,z+.022,6)
    point(29.7,-11.45,z+.2,3.5,.8)
bx, by = K['bar']['u'], K['bar']['v']; hp = pi/2; sweep('walnut',bx,by,0,rprof(3.55,3.76,.10,1.0,.03),hp-.60,hp+.60,20,.08); sweep('marble',bx,by,0,rprof(3.45,3.95,1.0,1.06,.02),hp-.62,hp+.62,24,.12); sweep('cove',bx,by,0,[(3.73,.03),(3.77,.03),(3.77,.09),(3.73,.09)],hp-.55,hp+.55,18,0,False); sweep('brass',bx,by,0,[(3.88,.20),(3.92,.20),(3.92,.24),(3.88,.24)],hp-.55,hp+.55,18,0,False)
n = 44; v = []
for i in range(n+1): v += [(bx+3.765*cos(a),by+3.765*sin(a),z) for a in (hp-.57+1.14*i/n,) for z in (.12,.98)]+([(bx+3.82*cos(a),by+3.82*sin(a),z) for a in (hp-.57+1.14*(i+.5)/n,) for z in (.12,.98)] if i < n else [])
put('teal',v,[q for i in range(n) for q in ((4*i,4*i+2,4*i+3,4*i+1),(4*i+2,4*i+4,4*i+5,4*i+3))],True)
for i,s in enumerate(K['barStools']): stool(s['u'],s['v'],s['a'],s['m']); a = hp-.46+.92*i/5; pendant(bx+3.7*cos(a),by+3.7*sin(a),2.46,'deepaqua')
for x in (28.2,29.7,31.2): spot(x,-10.9,3.2,30,(x,-10.1,1.),1.5)
for k,p in enumerate(K['pots'][4:]): pot(p['u'],p['v'],p['r'],p['kind'],7+k)
store('lounge')
way2 = [(LINE,-1.2),(24.3,-1.55),(24.72,-1.9)]+[(FC[0]+3.12*cos(a),FC[1]+3.12*sin(a)) for a in (pi*(.86+.17*i/6) for i in range(7))]+[(23.6,-3.6),(LINE,-2.86)]; tiles('floorstone',way2,.004,.45)
for r0,r1,m in ((h0-.1,1.45,'rugdeep'),(1.45,1.56,'rugsand'),(1.56,2.25,'rugdeep'),(2.25,2.32,'rugrust'),(2.32,2.98,'rugdeep'),(2.98,3.10,'rugsand')): ring(m,*FC,.012,r0,r1,48)
store('lounge',1)

# ================================================================ glass, cloth and leaves, and what moves
B = PANE
for x,y,z in SETS: lathe('wine',[(.03,.002),(.004,.008),(.004,.085),(.034,.12),(.036,.16),(.028,.20)],x,y,z,7)
store('glass'); B = SOFT; store('soft'); B = {}
# the chandelier: a wave of blown glass that turns down from the ceiling
CH = (.75,1.75); rnd = random.Random(4); n = 250
for i in range(n):
    t = i/n; a = t*tau*2.35+.4; w = rnd.uniform(-.32,.32); r = .45+1.35*sin(pi*min(1,t*1.08))**.8+w; z = 3.15+3.35*(1-t)**1.15+.30*sin(a*1.7)+rnd.uniform(-.18,.18); x, y = CH[0]+r*cos(a), CH[1]+r*sin(a); m = ('clear','aqua','clear','deepaqua','bulb','aqua')[i%6]; s = rnd.uniform(.85,1.45)*(.7 if m == 'bulb' else 1)
    lathe(m,[(0,0),(.055*s,.06*s),(.045*s,.13*s),(0,.235*s)],x,y,z,5); put('brass',[(x-.003,y,z+.22*s),(x+.003,y,z+.22*s),(x+.003,y,7.38),(x-.003,y,7.38)],[(0,1,2,3)]); put('brass',[(x,y-.003,z+.22*s),(x,y+.003,z+.22*s),(x,y+.003,7.38),(x,y-.003,7.38)],[(3,2,1,0)])
store('drops')
for z,e in ((5.8,110),(4.6,130),(3.6,80)): point(*CH,z,e,.35,'ffc88e')
lathe('brass',[(0,7.34),(1.25,7.34),(1.3,7.4)],*CH,0,30,False); made['lobby'][2] = solid('hotel-in-lobby~2')
for i in range(4):      # the four wings of the door, about its middle
    a = i*pi/2; q = at_(0,0,a); box('bronze',*q(.985,0),.04,.03,.045,2.54,a); box('bronze',*q(.5,0),.04,.96,.045,.09,a); box('bronze',*q(.5,0),2.48,.96,.045,.10,a); box('brass',*q(.72,.05),1.0,.42,.025,.03,a); box('brass',*q(.72,-.05),1.0,.42,.025,.03,a)
tube('brass',(0,0,0),(0,0,2.6),.03,6); store('wings')
lathe('steel',[(.02,.0),(.12,.0),(.17,.05),(.165,.05),(.115,.012),(0,.012)],0,0,0,16); tube('black',(.15,0,.04),(.46,0,.10),.014,6)      # the pan the cook shakes
for i in range(5): ball(('apple','lemon','leaf')[i%3],.06*cos(i*2.5),.06*sin(i*2.5),.025,.028,1,i,.2)
store('pan')

# ---- daylight through the glass
day = lambda x,y,z,a,w,h_,e: LAMP('AREA',x,y,z,e*w*h_,'ffffff',w,(x-cos(a),y-sin(a),z),'screen',2.7,h_)
for i in range(16): a = P1+(AFT-P1)*(i+.5)/16; day((TR-.30)*cos(a),(TR-.30)*sin(a),3.5,a,1.7,6.6,9.)
for x,y,a in along(row[1:],1.55,.8): day(x,y-.32,1.75,pi/2,1.4,3.1,9.) if abs(a) < .1 else None
day(4.85,2.75,1.75,pi/2,1.4,3.1,9.)
for i in range(9): t = pi/2*(i+.5)/9; day(*ell(t,.32),1.75,pi/2-t,1.7,3.1,9.)
day(32.6,-11.0,1.75,0,1.6,3.1,6.)
for a in (.2,2.2,4.2): LAMP('POINT',2.6*cos(a)-1,2.6*sin(a),5.6,24,'ffd2a0',.5)
LAMP('POINT',-3.2,-3.4,2.6,26,'ffd2a0',.4); LAMP('POINT',4.6,-1.2,3.0,16,'ffd2a0',.3)

count = lambda o: sum(len(p.vertices)-2 for p in o.data.polygons)
cells = {'lobby':1.0,'dining':.9,'lounge':.9,'glass':9,'soft':3,'drops':9,'wings':9,'pan':9}
for n_, layers in made.items():
    for o in layers.values(): refine(o, cells[n_])
print('TRIANGLES', {n_: sum(count(o) for o in l.values()) for n_,l in made.items()}, 'sum', sum(count(o) for l in made.values() for o in l.values()))
moving = [o for n_ in ('wings','pan') for o in made[n_].values()]
for o in moving: o.hide_render = True
if 'look' in sys.argv:
    out = Path(sys.argv[-1]); made['glass'][0].hide_render = True; e = lambda u,v,z: (u,z,-v)
    s = bpy.context.scene; s.view_settings.exposure = 1.
    for n_,a,b,f in (('a',e(-1.15,4.35,1.62),e(.75,-1.6,2.75),80),('b',e(6.3,-1.75,1.62),e(15.5,1.35,1.42),62),('c',e(23.6,-4.6,1.62),e(28.4,-2.4,1.42),64),('d',e(30.9,-7.0,1.6),e(28.1,-11.2,1.42),70),('e',e(14.6,1.5,1.62),e(11.4,-5.,1.42),62)): look(out/('ground-'+n_+'.jpg'),a,b,f,set_='both')
    sys.exit()

# ---- the light of each layer, with what lies above it taken away
n = 128 if FAST else 768
made['glass'][0].hide_render = True; made['drops'][0].hide_render = True
OPEN = {'outstone':(.10,.62), 'pane':(.5,.5)}      # stands outside: no lamp of the room was measured for it
for name in ('lobby','dining','lounge','soft'):
    for k in sorted(made[name]):
        for o_ in ('lobby','dining','lounge'):
            for j,o in made[o_].items(): o.hide_render = j > k and not (o_ == 'lobby' and j == 2) if name != 'soft' else False
        o = made[name][k]; o.hide_render = False; bake(o, None, n)
        me = o.data; names = [m.name for m in me.materials]
        if 'outstone' in names:
            i = names.index('outstone')
            for a_,v in (('house',OPEN['outstone'][0]),('screen',OPEN['outstone'][1])):
                d = me.color_attributes[a_].data
                for p in me.polygons:
                    if p.material_index == i:
                        for l_ in p.loop_indices: d[l_].color = (math.sqrt(v/reach),)*3+(1,)
for l in made.values():
    for o in l.values(): o.hide_render = False
for name, l in made.items(): o = join('hotel-in-'+name, [l[k] for k in sorted(l)]); export(o, o.name)
if not FAST: bpy.ops.wm.save_as_mainfile(filepath=str(assets/'hotel-ground.blend'), compress=True)
print('DONE')
