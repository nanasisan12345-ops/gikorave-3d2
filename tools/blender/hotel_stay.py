"""The guest rooms of the hotel as one walks through them: 202, 204, 301, 501. The furniture is that of the
proposal (hotel_rooms.py), put together here from simple shapes; the light of the lamps and of the day is
measured for every corner (litroom.py), the grain of the surfaces is drawn by the page (src/hotel-finish.js).
Every room has its own frame (src/hotel-stay-plan.js): x along the rooms, y out to sea, z up from its floor.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/hotel_stay.py -- 202 [fast] [look <folder>]
Writes assets/hotel-stay-202.glb, -soft.glb, -glass.glb, the movable pieces, assets/hotel-stay-202.blend and
the places of the pictures with their light (src/hotel-stay-art.js).
"""
from pathlib import Path
import json, subprocess, random, math, sys
here = Path(__file__).parent
exec((here/'litroom.py').read_text(encoding='utf-8'))
from mathutils.geometry import tessellate_polygon
from mathutils import noise as mn, noise as mnoise
fresh(); ROOM = next(a for a in sys.argv[sys.argv.index('--')+1:] if a.isdigit()); FAST = 'fast' in sys.argv or 'look' in sys.argv
K = json.loads(subprocess.run(['node','--input-type=module','-e',"import('./src/hotel-stay-plan.js').then(m=>console.log(JSON.stringify({stays:m.stays,halves:m.halves,bow:m.bow})))"], cwd=root, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
ME = next(s for s in K['stays'] if s['id'] == ROOM)
_t = (here/'hotel.py').read_text(encoding='utf-8'); exec(_t[_t.index('# ---- geometry, gathered'):_t.index("R_ = P['row']")])
_g = (here/'hotel_ground.py').read_text(encoding='utf-8'); exec(_g[_g.index('finishes.update({'):_g.index('# ---- what is made')])
box_, lathe_, ribbon_, slab_, tube_, sweep_ = box, lathe, ribbon, slab, tube, sweep
def soft_(m, x, y, z, w, d, h, a, r=.05):
    """A box whose edges and corners are softened."""
    c, s = cos(a), sin(a); v = []
    for q,k in ((0,r*.8),(r*.3,r*.25),(r,0),(h-r,0),(h-r*.3,r*.25),(h,r*.8)):
        for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1)):
            for t in (0,1):
                u, e = (w/2-k-r,d/2-k) if (t == 0) != (sx*sy > 0) else (w/2-k,d/2-k-r); u *= sx; e *= sy; v.append((x+u*c-e*s,y+u*s+e*c,z+q))
    n = 8; put_(m, v, [(k*n+i,k*n+(i+1)%n,k*n+n+(i+1)%n,k*n+n+i) for k in range(5) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(5*n,6*n))], True)
radians = math.radians; put_ = put

# ---------------------------------------------------------------- materials: names of the proposal -> what the page draws
# As in hotel_ground.py a little "metal" names the grain. Here also .34 the evening sun, .38 dyed cloth that fades upwards,
# .40 tatami, .42 painted boards that lie, .44 boards that run to the sea, .46 a ship's deck with light seams.
finishes.update({
    'mahog': ('7d4a30',.16,.34,0), 'hinoki': ('d6b184',.16,.6,0), 'pale': ('d2bb96',.16,.6,0), 'dark': ('4d3526',.16,.4,0), 'whitewood': ('ece7db',0,.55,0), 'teakwood': ('b98a5c',.16,.6,0),
    'shipdeck': ('8a5a37',.46,.32,0), 'bare': ('d6c19c',.44,.62,0), 'engawa': ('ad7f50',.44,.36,0), 'deck': ('a98258',.44,.66,0), 'hinokiceil': ('d2b185',.44,.62,0), 'creamboard': ('eee6d3',.44,.6,0), 'whiteboard': ('f2eee4',.42,.62,0), 'soffit': ('a8764a',.44,.5,0),
    'tatami': ('c6bd84',.40,.8,0), 'juraku': ('d5bf96',.28,.95,0), 'navypaint': ('22385a',.28,.5,0), 'whitewall': ('f1ece1',.28,.86,0), 'duskwall': ('dfb59d',.28,.9,0), 'plastersand': ('e0cba9',.28,.9,0), 'skywall': ('bcdde3',.28,.9,0),
    'stone': ('e4d6bd',.04,.6,0), 'paving': ('d9cbb0',.04,.66,0), 'facade': ('efe6d4',.28,.9,0), 'washi': ('fbf3df',0,.9,.34), 'indigo': ('24406e',.38,.86,0), 'sunset': ('dc7f58',.34,.84,0),
    'quilt': ('2b4a78',.24,.9,0), 'blush': ('edc0bb',.24,.9,0), 'skyblue': ('bddde3',.24,.9,0), 'mint': ('c8e0d3',.24,.9,0), 'terracotta': ('b47256',.24,.9,0), 'apricot': ('dcaa87',.24,.9,0), 'sofa': ('d4c6ac',.24,.9,0), 'ink': ('26375a',.24,.9,0), 'rope': ('d3bf94',.24,.9,0),
    'straw': ('c2a166',.24,.95,0), 'mustard': ('cb9b46',.24,.9,0), 'oat': ('e5dac5',.24,.9,0), 'white_': ('f4efe5',.24,.9,0), 'leathernavy': ('2a405f',.32,.42,0), 'red': ('ae3238',.24,.8,0),
    'iron': ('f0ede5',0,.34,0), 'enamel': ('98c4cc',0,.2,0), 'ceramic': ('f0eadd',0,.24,0), 'clay': ('b47555',0,.8,0), 'slate': ('3f4648',0,.35,0), 'mirror_': ('b9c2c4',1,.05,0), 'basin': ('3fa8a6',0,.3,0), 'smokeglass': ('221b18',0,.08,0),
    'lampglow': ('ffdfae',0,.6,1), 'paperlamp': ('ffe2b2',0,.8,.92), 'lineglow': ('ffcb8c',0,.4,1), 'petal': ('e9a9a6',0,.8,0), 'stem': ('5d4633',0,.9,0),
})
for i, c_ in enumerate(('e9514a','f0883e','f4c542','8fbf5a','3f9d8a','4aa3d0','3a5fa8','7c5fa6','e58fae','f6f2e8','6b4a35','2b2f38')): finishes['paint%d'%i] = (c_,0,.34,0)
ALIAS = {'stone_':'sofa','soft':'lampglow','shadeglow':'shade','dropglow':'bulb','line':'lineglow','glass':'wine','teak_':'teakwood','bark':'stem'}
if ROOM == '301': ALIAS['skyblue_wall'] = 'skywall'
SKIP = {'flame','tub','candle_'}
def mat(m):
    m = ALIAS.get(m,m)
    if m not in finishes and m[-1] in 'xyz': m = m[:-1]
    return m
LAYER = {}; SOFT = {}; PANE = {}; PICS = []; AWAY = {}
class into:
    """with into(SOFT): shapes are gathered there."""
    def __init__(self, b): self.b = b
    def __enter__(self): global B; self.keep, B = B, self.b
    def __exit__(self, *_): global B; B = self.keep

# ---------------------------------------------------------------- the shapes of the proposal, made simple
_p = (here/'hotel_rooms.py').read_text(encoding='utf-8')
exec(_p[_p.index('# ---------------------------------------------------------------- shapes'):_p.index('ROOMS = {')])
M = {}
at = at_
def above(f): f()
def put(m, v, f, bevel=0, smooth=False, uv=None):
    if m in SKIP: return
    put_(mat(m), v, f, bool(smooth) or bevel is True)
def box(m, x, y, z, w, d, h, a=0, bevel=.02):
    if m in SKIP: return
    k = 'skyblue_wall' if m == 'skyblue' and h > 2 else m; k = mat(k)
    if m == 'glass': return
    if w*d > 6 and h < .1 and not a: return tiles(k, [(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)], z+h if z < 1 else z, .38 if z < 1 else .8, z < 1)
    if h < .02 and z < .03 and w*d > .05:
        with into(LAYER): return tiles(k, [(x+sx*w/2*cos(a)-sy*d/2*sin(a),y+sx*w/2*sin(a)+sy*d/2*cos(a)) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))], z+h, .5)
    if bevel is not False and bevel >= .025 and min(w,d,h) > .05: return soft_(k, x, y, z, w, d, h, a, min(bevel,min(w,d,h)*.3))
    box_(k, x, y, z, w, d, h, a, z > .04)
def wbox(m, x, y, z, w, d, h, a=0, bevel=.006): box(m, x, y, z, w, d, h, a, 0)
def lathe(m, prof, x, y, z, n=64, smooth=True, a0=0, a1=tau, uvs=None):
    if m in SKIP: return
    r = max(p[0] for p in prof); n = min(n, 5 if r < .02 else 7 if r < .05 else 10 if r < .12 else 14 if r < .3 else 20 if r < .6 else 36 if r < 1.2 else 56)
    if prof[0][0] < 1e-6 and len(prof) > 2 and prof[1][1] <= prof[0][1]+.02 and z < .02: prof = prof[1:]     # nobody sees it from below
    with into(PANE if m == 'glass' else B): lathe_(mat(m), prof, x, y, z, n, smooth, a0, a1)
def tube(m, a, b, r, n=8): tube_(mat(m), a, b, r, 3 if r < .008 else 4 if r < .017 else 6 if r < .05 else 10, r > .012)
def sweep(m, cx, cy, z, prof, a0, a1, n=48, end=.0, smooth=True): sweep_(mat(m), cx, cy, z, prof, a0, a1, max(6,round(n*.45)), end, smooth)
def ring(m, x, y, z, r0, r1, h=.004, n=96):
    with into(LAYER if z < .03 else B): lathe_(mat(m), [(r1,h),(r0,h)], x, y, z, min(n,44), False) if r0 > 0 else tiles(mat(m), [(x+r1*cos(tau*i/40),y+r1*sin(tau*i/40)) for i in range(40)], z+h, .5)
def disc(m, x, y, z, r, h=.02, n=48): None if m == 'glass' else lathe(m, [(r,0),(r,h),(0,h)], x, y, z, n, False)
def ribbon(m, pts, z0, z1, out=0, thick=0, bevel=0):
    with into(PANE if m == 'glass' else B): ribbon_('pane' if m == 'glass' else mat(m), pts, z0, z1, out, thick)
def slab(m, pts, z, h, bevel=.03):
    if z < 0 and z+h < .02: return tiles(mat(m), pts if area(pts) > 0 else pts[::-1], z+h, .38)
    if z > 2: return tiles(mat(m), pts if area(pts) > 0 else pts[::-1], z, .8, False)
    slab_(mat(m), pts, z, h, False)
def flat(m, pts, z, up=True): tiles(mat(m), pts, z, .38 if up and z > -.02 else .8, up)
def surf(m, f, nu, nv, closed=False):
    nu, nv = (max(1 if nu == 1 else 3,round(nu*.38)), max(1 if nv == 1 else 2,round(nv*.38))) if nu < 40 else (21,21)
    v = [f(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]; w = nu+1; f_ = [(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(nv) for i in range(nu)]
    put(m, v, f_, 0, True)
    if m in ('hinokix','straw','velvet') or m == 'oat' and nu < 5: put(m, v, [q[::-1] for q in f_], 0, True)      # seen from both sides
def pillow(m, x, y, z, w, d, h, a=0, tilt=0, seed=0):
    c, s = cos(a), sin(a); ct, st = cos(tilt), sin(tilt); n = 8; v, f = [], []
    for side in (1,-1):
        o = len(v)
        for j in range(n+1):
            for i in range(n+1):
                p, q = -cos(pi*i/n), -cos(pi*j/n); k = max(0,(1-abs(p)**2.6)*(1-abs(q)**2.6))**.45; X = p*w/2*(1-.07*(1-q*q)*abs(p)); Y = q*d/2*(1-.07*(1-p*p)*abs(q)); Z = side*h/2*k*(1+.12*mn.noise(Vector((p*2+seed,q*2,seed)))); Y, Z = Y*ct-Z*st, Y*st+Z*ct
                v.append((x+X*c-Y*s,y+X*s+Y*c,z+Z+(d/2*st if tilt else h/2)))
        f += [((o+j*(n+1)+i,o+j*(n+1)+i+1,o+(j+1)*(n+1)+i+1,o+(j+1)*(n+1)+i) if side > 0 else (o+(j+1)*(n+1)+i,o+(j+1)*(n+1)+i+1,o+j*(n+1)+i+1,o+j*(n+1)+i)) for j in range(n) for i in range(n)]
    put(m, v, f, 0, True)
_drape = drape
def drape(m, x0, x1, y0, y1, z, l=.3, r=.3, near=.0, far=.3, seed=1, puff=.03, n=17): _drape(m, x0, x1, y0, y1, z, l, r, near, far, seed, puff, 50)
def curtain(m, a, b, z0, z1, fold=.13, amp=.045, seed=0):
    L = math.hypot(b[0]-a[0],b[1]-a[1]); ux, uy = (b[0]-a[0])/L, (b[1]-a[1])/L; k = max(4,round(L/fold*4)); rows = 4; v = []
    for j in range(rows+1):
        for i in range(k+1): u = i/k; w = amp*(.75+.25*(1-j/rows))*(0,1,0,-1)[i%4]*(1+.3*mn.noise(Vector((u*4,j,seed)))); v.append((a[0]+ux*L*u-uy*w,a[1]+uy*L*u+ux*w,z0+(z1-z0)*j/rows))
    with into(SOFT): put(m, v, [(j*(k+1)+i,j*(k+1)+i+1,(j+1)*(k+1)+i+1,(j+1)*(k+1)+i) for j in range(rows) for i in range(k)], 0, True)
art = lambda n: n
def pic(name, path, c, rough=.7, coat=0, border=None): PICS.append((name,path,[tuple(p) for p in c]))
def twigs(): pass
# who sits and where: chairs of the ground floor, smaller for the table of the suite
def tub(x, y, a, m='navy', legs='walnut', s=1.):
    lathe(m,[(0,.30*s),(.28*s,.30*s),(.31*s,.36*s),(.29*s,.44*s),(.22*s,.47*s),(0,.47*s)],x,y,0,14); sweep_(mat(m),x,y,0,rprof(.28*s,.37*s,.30*s,.76*s,.04,2),a+.95,a+tau-.95,15,.10)
    for i in range(4): b = a+pi/4+i*pi/2; tube(legs,(x+.33*s*cos(b),y+.33*s*sin(b),0),(x+.25*s*cos(b),y+.25*s*sin(b),.32*s),.018)
def wing(x, y, a, m='cream'):
    q = at_(x,y,a); sweep_(mat(m),x,y,0,rprof(.33,.50,.10,.74,.075,2),a+1.05,a+tau-1.05,15,.18); lathe(m,[(.35,.10),(.37,.2),(.37,.36),(.31,.43),(0,.44)],*q(.06,0),0,16); soft_('oat' if m == 'terracotta' else 'coral' if m == 'cream' else 'cream',*q(-.20,.02),.43,.13,.40,.32,a,.05)
def setting(x, y, z, a, wine=True):
    q = at_(x,y,a); lathe('plate',[(.075,.004),(.13,.020),(.125,.024),(.07,.012),(0,.012)],x,y,z,14); box_('linen',x,y,z+.014,.05,.13,.018,a,False)
    if wine:
        with into(PANE): lathe_('wine',[(.03,.002),(.004,.008),(.004,.085),(.034,.12),(.036,.16),(.028,.20)],*q(.15,.12),z,7)
def candle(x, y, z): lathe('shade',[(.034,0),(.038,.075),(0,.075)],x,y,z); lathe('brass',[(.046,0),(.046,.012),(.03,.012)],x,y,z)
TREE, BUSH, BLADE, GRASS = ['tree'], ['bush0','bush1','bush2'], ['blade'], ['grass0','grass1']; _n = [0]
def stand(me, x, y, z=0, s=1., a=None):
    _n[0] += 1; k = _n[0]
    with into(SOFT):
        if me == 'tree': crown(('olive','leaf2','olive','leaf'),210,.58*s,.74*s,.26,30+k,x,y,z+1.25*s)
        elif me == 'blade': blades(('leaf','leaf2'),40,1.25*s,.055,.5*s,60+k,x,y,z)
        elif me[:4] == 'bush': crown((('leaf','leaf2'),('leaf2','leaf'),('olive','leaf2'))[int(me[4])],20,.34*s,.24*s,.24*s+.05,k,x,y,z+.18*s)
        else: blades(('leaf','olive'),9,.62*s,.05,.26*s,k,x,y,z)
def pot(x, y, k='tree', s=1., r=.34):
    lathe('band' if k == 'tree' else 'teal',[(r*.72,0),(r,.42),(r*1.02,.55),(r*.9,.55),(r*.88,.5)],x,y,0,18); lathe_('soil',[(r*.9,0),(0,0)],x,y,.50,14,False); stand((TREE if k == 'tree' else BLADE)[0],x,y,.48,s)
    if k == 'tree': tube('stem',(x,y,.5),(x+.02,y,.5+1.1*s),.03)
def veil(x, y): pass
def hands(x, y, z, r): pass
def lamps_(kind, x, y, z, e, size, c, to=None, cone=None):
    o = LAMP(kind, x, y, z, e*GAIN, 'ffffff', size, to, 'house', cone); o.data.color = c
GAIN = {'202':1.9,'204':1.7,'301':1.25,'501':1.55}[ROOM]; WARM_ = (1,.74,.47) if ROOM != '501' else (1,.80,.58)
def spot(x, y, z, e, to=None, cone=1.5, size=.12, c=None, day=1.): lamps_('SPOT',x,y,z,e,size,c or WARM_,to or (x,y,z-1),cone)
def point(x, y, z, e, size=.12, c=None, day=1.):
    if c == (1,.62,.36): e, size = e*.30, .3      # the glow behind the evening sun
    lamps_('POINT',x,y,z,e,max(size,.1),c if c and c != (1,.74,.47) else WARM_)
def window(pts, z1, step, m='bronze', bars=(), t=.05):
    """Fields of glass between posts; one of them, the way out, stands open."""
    p = [(x,y) for x,y,a in along(pts,step,.02)]; p = p+[tuple(pts[-1])] if math.hypot(p[-1][0]-pts[-1][0],p[-1][1]-pts[-1][1]) > .05 else p[:-1]+[tuple(pts[-1])]
    for i,(a,b) in enumerate(zip(p,p[1:])):
        an = atan2(b[1]-a[1],b[0]-a[0]); L = math.hypot(b[0]-a[0],b[1]-a[1]); c = ((a[0]+b[0])/2,(a[1]+b[1])/2); nx, ny = -sin(an), cos(an)
        gate = any(abs((c[0]-g['x'])*cos(g['a'])+(c[1]-g['y'])*sin(g['a'])) < g['w']/2-.05 and abs((c[1]-g['y'])*cos(g['a'])-(c[0]-g['x'])*sin(g['a'])) < .3 for g in ME['gates'])
        ribbon(m,[b,a][::-1],z1-.07,z1,.03,.10)
        if not gate: ribbon('glass',[a,b],.05,z1); ribbon(m,[a,b],0,.06,.03,.10); [ribbon(m,[a,b],z,z+.035,.015,.05) for z in bars]
        elif i+2 < len(p) and m != 'iron':      # its leaf, slid before the next field
            a2, b2 = [(q[0]-nx*.07,q[1]-ny*.07) for q in (p[i+1],p[i+2])]; ribbon('glass',[a2,b2],.06,z1-.1); ribbon(m,[a2,b2],.01,.09,.02,.04); ribbon(m,[a2,b2],z1-.16,z1-.08,.02,.04); [box_(mat(m),*q,0.01,.05,.045,z1-.1,an) for q in (a2,b2)]; box_('brass',a2[0]+cos(an)*.09-nx*.04,a2[1]+sin(an)*.09-ny*.04,.85,.02,.03,.42,an)
    for i,(x,y) in enumerate(p):
        g = ME['gates'][0]
        if m == 'iron' and abs(x-g['x']) < g['w']/2-.1: continue
        an = atan2(p[min(i+1,len(p)-1)][1]-p[max(0,i-1)][1],p[min(i+1,len(p)-1)][0]-p[max(0,i-1)][0]); box_(mat(m),x,y,0,t,.11,z1,an,False)
PAPER = False
{'202':captain,'204':washitsu,'301':painter,'501':suite}[ROOM]()

# ---------------------------------------------------------------- the house around it, as seen from the terrace
Hh = ME['H']; mx, my = ME['mid']
def front(a, b, z0, z1): wall('facade', a, b, z0, z1+(2.5 if z1 > 4 else 0), 1.6)      # looks out to sea
if ROOM == '204':
    e_ = lambda t, d=0: ((K['bow']['a']-d)*sin(t),(K['bow']['b']-d)*cos(t)); l = [e_(pi/2*i/16) for i in range(17)]+[(8.25,-1.6)]
    for a,b in zip(l,l[1:]): front(a,b,Hh,Hh+3.)
    front((-4.5,11.2),(-.3,11.2),-.6,Hh+3.); wall('facade',(8.25,-1.62),(12.,-1.62),-.6,Hh+3.,1.6) if 0 else None
else:
    L_, R_ = ME['walls'][0], ME['walls'][1]; y = ME['glass'] if ROOM != '501' else 5.35
    if ROOM == '501': front((L_-4,y),(0,y),Hh,Hh+3.); front((0,5.8),(R_+4,5.8),Hh,Hh+3.)
    else: front((L_-4,y),(R_+4,y),Hh,Hh+3.)
    front((L_-4,y),(L_-.3,y),-.6,Hh); front((R_+.3,y if ROOM != '501' else 5.8),(R_+4,y if ROOM != '501' else 5.8),-.6,Hh)

name = 'hotel-stay-'+ROOM; made = {}
made['room'] = [solid(name+'-base',angle=.96)]
B = LAYER
if B: made['room'].append(solid(name+'-rugs'))
B = SOFT; made['soft'] = [solid(name+'-soft')]
B = PANE; made['glass'] = [solid(name+'-glass')]
B = {}
for n_,p_,c in PICS: put_('plate',c,[(0,1,2,3)])
pics = solid(name+'-pics') if PICS else None

# ---- what the game moves, each about its own middle
if ROOM == '202':      # the curtain of the berth, 2.36 m long when it is closed
    n = 76; v = [(.030*sin(tau*i/n*19)*(1+.25*mn.noise(Vector((i*.3,j,0)))),2.36*i/n,z) for j,z in enumerate((.80,1.3,1.8,2.28)) for i in range(n+1)]; put_('ink',v,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(3) for i in range(n)],True); made['veil'] = [solid(name+'-veil')]
if ROOM == '204':      # one sliding door, a metre wide; the page stretches it to its place
    z = 1.96; put_('washi',[(x,y,q) for y in (-.003,.003) for q in (.03,z-.02) for x in (-.485,.485)],[(0,1,3,2),(5,4,6,7)])
    for s in (-.48,.48): box_('hinoki',s,0,0,.04,.034,z)
    for k,h_ in ((0,.05),(.30,.03),(z-.05,.05)): box_('hinoki',0,0,k,1.,.034,h_)
    box_('hinoki',0,0,.05,.92,.02,.25)
    for i in (-.25,0,.25): box_('hinoki',i,0,.33,.011,.018,z-.38,0,False)
    for j in range(1,7): box_('hinoki',0,0,.30+(z-.35)*j/7,.95,.018,.011,0)
    made['leaf'] = [solid(name+'-leaf')]

# ---- daylight: the sky over the terrace, and what the glass hands on
def sun_(x, y, z, to, w, h_, e): LAMP('AREA',x,y,z,e*w*h_,'ffffff',w,to,'screen',None,h_)
day = lambda x,y,z,a,w,h_,e: LAMP('AREA',x,y,z,e*w*h_,'ffffff',w,(x-cos(a),y-sin(a),z-.12),'screen',2.6,h_)
if ROOM == '204':
    for i in range(9): t = pi/2*(i+.5)/9; day(*e_(t,.22),1.35,pi/2-t,1.5,2.3,5.5)
    for t in (.25,.8,1.35): x, y = e_(t,-7.); sun_(x,y,6.,(*e_(t,-.6),0),8,6,4.2)
else:
    for g0,g1,y in ((-4.6,0,5.35),(0,4.6,5.8)) if ROOM == '501' else ((-2.3,2.3,ME['glass']),):
        for i in range(3): day(g0+(g1-g0)*(i+.5)/3,y-.2,1.35,pi/2,1.45,2.4,5.5 if ROOM != '301' else 7.)
    y = ME['areas'][-1][3]; sun_(0,y+5.5,7.,(0,y-1.6,0),13,8,4.6)

count = lambda o: sum(len(p.vertices)-2 for p in o.data.polygons)
cells = {'room':.72,'soft':3,'glass':9,'veil':9,'leaf':9}
for n_, l in made.items():
    for o in l: refine(o, cells[n_])
print('TRIANGLES', ROOM, {n_: sum(count(o) for o in l) for n_,l in made.items()}, 'sum', sum(count(o) for l in made.values() for o in l), 'lamps', len(lamps), 'pictures', len(PICS))
for o in [o for n_ in ('veil','leaf','glass') for o in made.get(n_,[])]: o.hide_render = True
if 'look' in sys.argv:
    out = Path(sys.argv[-1]); bpy.context.scene.view_settings.exposure = .9; E = lambda x,y,z: (x,z,-y)
    shots = {'202':((.95,.95,1.58),(-.42,7.0,1.02),(1.0,7.75,1.58),(-1.15,2.6,1.05)),'204':((5.75,.15,1.52),(2.75,6.3,.74),(1.25,8.85,1.12),(6.3,5.1,.72)),'301':((1.7,.75,1.55),(-.75,5.6,1.02),(1.15,6.3,1.62),(-.72,.9,.86)),'501':((-.42,5.12,1.66),(-2.95,1.0,1.0),(4.3,.75,1.62),(-.6,5.0,.86))}[ROOM]
    for k in (0,1): look(out/('stay-%s-%s.jpg'%(ROOM,'ab'[k])),E(*shots[2*k]),E(*shots[2*k+1]),70,set_='both')
    sys.exit()

def mend(o):
    """A corner that is buried in another piece got no light and would darken the whole face: it takes the light of its neighbours."""
    me = o.data; A = [me.color_attributes[k].data for k in ('house','screen')]; val = [(*A[0][i].color[:3],*A[1][i].color[:3]) for i in range(len(me.loops))]; lit_ = [max(v) > .105 for v in val]; zs = [v.co.z for v in me.vertices]; at_v = {}
    for p in me.polygons:
        if p.normal.z > .9 and p.center.z < .05: continue      # the floor keeps its shadows
        for i in p.loop_indices: at_v.setdefault((me.loops[i].vertex_index,p.material_index),[]).append((i,p.normal))
    for _ in range(4):
        new = {}
        for p in me.polygons:
            if p.normal.z > .9 and p.center.z < .05: continue
            l = list(p.loop_indices); good = [val[i] for i in l if lit_[i]]
            if good and len(good) < len(l):
                m_ = tuple(.82*sum(c)/len(good) for c in zip(*good))
                for i in l:
                    if not lit_[i]: new.setdefault(i,m_)
        for (v,_m),l in at_v.items():
            good = [(val[i],n_) for i,n_ in l if lit_[i]]
            for i,n_ in l:
                if not lit_[i] and i not in new:
                    g_ = [c for c,q in good if q.dot(n_) > .6]
                    if g_: new[i] = tuple(sum(c)/len(g_) for c in zip(*g_))
        for i,c in new.items(): val[i] = c; lit_[i] = True
        if not new: break
    for i,c in enumerate(val): A[0][i].color = (*c[:3],1); A[1][i].color = (*c[3:],1)
# ---- the light of each layer, without what lies on it
n = 128 if FAST else 640
if pics: pics.hide_render = True
if len(made['room']) > 1: made['room'][1].hide_render = True
bake(made['room'][0], None, n)
if len(made['room']) > 1: made['room'][1].hide_render = False; bake(made['room'][1], None, n)
bake(made['soft'][0], None, n)
sheet_out = []
if pics:
    pics.hide_render = False; bake(pics, None, n); me = pics.data; L_h, L_s = me.color_attributes['house'].data, me.color_attributes['screen'].data
    for (n_,p_,c),q in zip(PICS, me.polygons):
        idx = {me.loops[i].vertex_index: i for i in q.loop_indices}; co = [me.vertices[v].co for v in idx]; lit_ = []
        for p in c:      # the same corner of the mesh, whatever its order now is
            i = min(idx.values(), key=lambda i: (me.vertices[me.loops[i].vertex_index].co-Vector(p)).length); h_ = [round(reach*v*v,3) for v in L_h[i].color[:3]]; s_ = L_s[i].color[:3]; lit_.append(h_+[round(reach*(sum(s_)/3)**2,3)])
        sheet_out.append({'name':n_,'art':p_,'at':[[round(v,4) for v in (p[0],p[2],-p[1])] for p in c],'light':lit_})
for o in (made['room'][0],made['soft'][0]): mend(o)
for l in made.values():
    for o in l: o.hide_render = False
for n_, l in made.items(): o = join(name+('' if n_ == 'room' else '-'+n_), l); export(o, o.name)
file = root/'src'/'hotel-stay-art.js'; old = json.loads(file.read_text(encoding='utf-8').split('= ',1)[1]) if file.exists() else {}
old[ROOM] = sheet_out; file.write_text('// Written by tools/blender/hotel_stay.py: the pictures in the guest rooms, their corners and the light on them.\nexport const pictures = '+json.dumps({k: old[k] for k in sorted(old)},separators=(',',':'))+'\n', encoding='utf-8', newline='\n')
if not FAST: bpy.ops.wm.save_as_mainfile(filepath=str(assets/('hotel-stay-'+ROOM+'.blend')), compress=True)
print('DONE', ROOM)
