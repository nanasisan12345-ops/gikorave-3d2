"""The hotel on the southern headland as it stands in the game: the house, its glass, the garden, the
point with its rocks and wood, the plants, and one simple model for whoever is far away.
After resort hotels with stepped terraces over the sea (SHOP_REFERENCES.md, docs/HOTEL_PLAN.md).
Built in the frame of the house (src/hotel-plan.js): x runs along the row of rooms, y looks out to sea,
z is up. The light of its lamps and of the open sky is measured for every corner (litroom.py), so eighty
lamps cost a phone nothing. The roughness of a surface also tells the page which stone or timber it is.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/hotel.py [-- look <folder>] [-- fast]
"""
from pathlib import Path
import json, subprocess, random, math, sys
exec((Path(__file__).parent/'litroom.py').read_text(encoding='utf-8'))
P = json.loads(subprocess.run(['node','--input-type=module','-e',"import('./src/hotel-plan.js').then(m=>console.log(JSON.stringify({...m,port:{...m.port,centre:m.portPoint(0,0)},edges:[2,3,4,5].map(f=>0)})))"], cwd=root, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
from mathutils.geometry import tessellate_polygon
from mathutils import noise as mn
FAST = 'fast' in sys.argv or 'look' in sys.argv

finishes.update({
    # stones: .58 warm courses, .56 the pale bands, .66 paving, .67 setts, .93 rock; .52 timber; .97 grass; .18 tiles of the dome
    'stone': ('eadcc2',0,.58,0), 'band': ('f6eddc',0,.56,0), 'warm': ('bfa27d',0,.58,0), 'plaster': ('f0e7d6',0,.8,0), 'paving': ('d9ccb4',0,.66,0), 'sett': ('cbbca2',0,.67,0),
    'soffit': ('a87043',0,.52,0), 'deck': ('b08a60',0,.52,0), 'panel': ('7d5433',0,.52,0), 'teak': ('9a6c44',0,.5,0),
    'bronze': ('4c3b2b',.85,.34,0), 'brass': ('d9b36a',1,.22,0), 'domegold': ('d9ab55',1,.26,0), 'teal': ('1d7d7c',.1,.18,0), 'dark': ('141c1f',0,.25,0),
    'linen': ('f3ede1',0,.9,0), 'cushion': ('dfd0b4',0,.92,0), 'sheer': ('f8f0e0',0,.95,0), 'shade': ('f7f1e4',0,.88,0),
    'lawn': ('7b9f50',0,.97,0), 'soil': ('5f4e3b',0,.95,0), 'rock': ('8d8475',0,.93,0), 'rock2': ('a0957f',0,.93,0), 'hill': ('6a8a48',0,.97,0), 'moss': ('66804a',0,.96,0),
    'wood0': ('3f6f38',0,.96,0), 'wood1': ('55853f',0,.96,0), 'wood2': ('315c34',0,.96,0),
    'glaze': ('1e6a62',0,.3,0), 'glaze2': ('7fd6cf',0,.2,0), 'copper': ('b8683c',.8,.34,0), 'ember': ('ff7a2e',0,.4,1), 'velvet': ('1f5a50',0,.9,0), 'cognac': ('9c5430',0,.72,0), 'navy': ('2f4260',0,.9,0), 'coral': ('c65a3c',0,.9,0), 'mossy': ('5e6840',0,.9,0),
    'bulb': ('ffdca4',0,.4,1), 'cove': ('ffc98a',0,.4,1), 'ceil': ('ffe0b4',0,.4,1), 'pane': ('ffcf94',0,.25,1), 'panedim': ('d79a5c',0,.25,1), 'room': ('ffbd70',0,.236,1), 'roomdim': ('e08e45',0,.236,1), 'tile': ('3fb8c2',0,.3,0), 'steel': ('c9ced0',1,.24,0),
    'leaf': ('6f9a45',0,.9,0), 'leaf2': ('4c7a3a',0,.9,0), 'leaf3': ('8fae5a',0,.9,0), 'olive': ('93a67c',0,.9,0), 'bloom': ('d8527e',0,.9,0), 'bloom2': ('f29ab6',0,.9,0), 'grass': ('b9b57c',0,.9,0), 'palmleaf': ('6f9a44',0,.9,0), 'palmleaf2': ('557f35',0,.9,0), 'bark': ('8d7355',0,.95,0),
})
for i, c_ in enumerate(('d9c3a0','7fa7a4','c98f6b','5f7f94','e4d3b8','9a6b58','a9b69a','caa35a')): finishes['wall%d'%i] = (c_,0,.86,0)

# ---- geometry, gathered by surface and joined to one mesh
B = {}
def put(m, v, f, smooth=False):
    b = B.setdefault((m,smooth), ([],[])); o = len(b[0]); b[0].extend(tuple(p) for p in v); b[1].extend(tuple(i+o for i in q) for q in f)
def box(m, x, y, z, w, d, h, a=0, floor=True):
    c, s = cos(a), sin(a); v = [(x+sx*w/2*c-sy*d/2*s, y+sx*w/2*s+sy*d/2*c, q) for q in (z,z+h) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))]
    put(m, v, ([(3,2,1,0)] if floor else [])+[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def post(m, x, y, z, w, d, h, a=0):
    c, s = cos(a), sin(a); v = [(x+sx*w/2*c-sy*d/2*s, y+sx*w/2*s+sy*d/2*c, q) for q in (z,z+h) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))]; put(m, v, [(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def tilt(m, x, y, z, w, d, h, a, t):
    """A box whose far side is raised by t."""
    c, s = cos(a), sin(a); v = [(x+sx*w/2*c-sy*d/2*s, y+sx*w/2*s+sy*d/2*c, z+k+(t if sy < 0 else 0)) for k in (0,h) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))]
    put(m, v, [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
area = lambda p: sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))
def sheet_(m, pts, z, holes=(), up=True):
    """A level sheet with holes in it."""
    rings = [[Vector((x,y,0)) for x,y in r] for r in (pts,*holes)]; v = [p for r in rings for p in r]; f = []
    for t in tessellate_polygon(rings):
        a, b, c = (v[i] for i in t); f.append(tuple(t) if ((b-a).cross(c-a).z > 0) == up else tuple(t)[::-1])
    put(m, [(p.x,p.y,z) for p in v], f)
def slab(m, pts, z, h, bottom=True, side=None):
    pts = pts if area(pts) > 0 else pts[::-1]; n = len(pts); sheet_(m, pts, z+h)
    if bottom: sheet_(m, pts, z, up=False)
    put(side or m, [(x,y,z) for x,y in pts]+[(x,y,z+h) for x,y in pts], [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
def lathe(m, prof, x, y, z, n=24, smooth=True, a0=0, a1=tau):
    full = abs(a1-a0-tau) < 1e-6; k = n if full else n+1; v = [(x+r*cos(a0+(a1-a0)*i/n),y+r*sin(a0+(a1-a0)*i/n),z+q) for r,q in prof for i in range(k)]; f = []
    for a in range(len(prof)-1):
        for i in range(n):
            p, q, r, s = a*k+i, a*k+(i+1)%k, (a+1)*k+(i+1)%k, (a+1)*k+i
            f.append((p,q,r) if prof[a+1][0] < 1e-6 else (p,r,s) if prof[a][0] < 1e-6 else (p,q,r,s))
    put(m, v, f, smooth)
def offset(pts, d):
    r = []; n = len(pts)
    for i in range(n):
        a, b, c = Vector(pts[max(0,i-1)]), Vector(pts[i]), Vector(pts[min(n-1,i+1)]); e, f = b-a, c-b
        if e.length < 1e-6: e = f
        if f.length < 1e-6: f = e
        e.normalize(); f.normalize(); m = Vector((-e.y-f.y,e.x+f.x)); r.append(tuple(b+m*(2/max(.6,m.length_squared))*d))
    return r
def ribbon(m, pts, z0, z1, out=0, thick=0, ends=True):
    q = offset(pts, out) if out else pts; n = len(q)
    if not thick: return put(m, [(x,y,z0) for x,y in q]+[(x,y,z1) for x,y in q], [(i+1,i,i+n,i+1+n) for i in range(n-1)])
    r = offset(pts, out-thick); v = [(x,y,z) for z in (z0,z1) for p in (q,r) for x,y in p]; f = []
    for i in range(n-1): f += [(i+1,i,i+2*n,i+1+2*n),(n+i,n+i+1,3*n+i+1,3*n+i),(2*n+i+1,2*n+i,3*n+i,3*n+i+1),(i,i+1,n+i+1,n+i)]
    if ends: f += [(0,n,3*n,2*n),(n-1,3*n-1,4*n-1,2*n-1)]
    put(m, v, f)
def along(pts, step, start=.5):
    d = start; r = []; s = 0
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0]-a[0], b[1]-a[1])
        while d <= s+L and L > 0: t = (d-s)/L; r.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,atan2(b[1]-a[1],b[0]-a[0]))); d += step
        s += L
    return r
def grow(pts, d):
    """A closed line, d further out."""
    pts = pts if area(pts) > 0 else pts[::-1]; q = offset([pts[-1],*pts,pts[0]], -d); return q[1:-1]
def ball(m, x, y, z, r, sub=1, seed=0, rough=.3, flat=False, squash=(1,1,1), turn=0):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); o = Vector((seed*7.3,seed*1.7,0)); c, s = cos(turn), sin(turn); v = []
    for p in bm.verts:
        q = p.co*(1+rough*(mn.noise(p.co*1.3+o))+rough*.4*mn.noise(p.co*3.1+o)); a, b = q.x*squash[0], q.y*squash[1]; v.append((x+r*(a*c-b*s),y+r*(a*s+b*c),z+r*q.z*squash[2]))
    put(m, v, [tuple(w.index for w in f.verts) for f in bm.faces], not flat); bm.free()

def solid(name, parts=None, angle=.62):
    """Everything gathered so far as one object."""
    objs = []
    for (m,smooth),(v,f) in (parts or B).items():
        me = bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.materials.append(material(m)); me.update()
        for p in me.polygons: p.use_smooth = smooth
        if smooth: me.set_sharp_from_angle(angle=pi if m[:4] == 'wood' else angle)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); objs.append(o)
    B.clear(); return join(name, objs)

R_ = P['row']; G = P['floor']; H1, H = 3.9, 3.15; FL = [None,G]+[G+H1+H*i for i in range(5)]
U0, BW, NB, CV, ST, UE, BACK = R_['u0'], R_['wide'], R_['rooms'], R_['cv'], R_['step'], R_['end'], R_['back']
FRONT, AX, OV = P['front'], P['round'], P['over']
def edge(front, ax, cut=NB, arc=16):
    p = []
    for i in range(cut): v = front+ST*i; p += [(U0+BW*i-(0 if i else 1.2),v),(U0+BW*(i+1),v)]
    if arc: b = front+ST*(cut-1)-CV; p += [(UE+ax*sin(t),CV+b*cos(t)) for t in (pi/2*k/arc for k in range(1,arc+1))]+[(UE+ax*.98,-10.6),(UE+ax*.93,BACK)]
    return p
whole = lambda l: l+([(l[-1][0],BACK)] if l[-1][1] > BACK+.1 else [])+[(U0-1.2,BACK)]
glows = []
light = lambda x,y,z,e,c=(255,184,107),s=.3: glows.append((x,y,z,e,c,s))
PC = P['port']['centre']; AR = P['port']['turn']; ca, sa = cos(AR), sin(AR); PH = AR-5*tau/16   # the columns of the tower leave the way to the door open
port = lambda p,q: (PC[0]-p*sa+q*ca, PC[1]+p*ca+q*sa)
def pill(w, d, r, n=6): return [(a*(w/2-r)+r*cos(t),b*(d/2-r)+r*sin(t)) for a,b,k in ((1,1,0),(-1,1,1),(-1,-1,2),(1,-1,3)) for t in (pi/2*(k+i/n) for i in range(n+1))]

# ---------------------------------------------------------------- the ground floor through its glass
# The same rooms as inside (hotel_ground.py), in few pieces: whoever looks in from the terrace finds what is there.
K = json.loads(subprocess.run(['node','--input-type=module','-e',"import('./src/hotel-ground-plan.js').then(m=>console.log(JSON.stringify(m)))"], cwd=root, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
SUIT = {'cream':'linen','navy':'navy','coral':'coral','mossy':'mossy','cognac':'cognac','velvet':'velvet'}
ell = lambda t,d=0: (UE+(9.95-d)*sin(t),CV+(13.4-d)*cos(t))
DOORS = [[(4.2,3.05),(4.85,3.05),(5.5,3.05)],[ell(.42-.075),ell(.42),ell(.42+.075)]]
def frame(z, top):
    """Two leaves of bronze with long handles in each of the doors to the garden."""
    for a,b,c in DOORS:
        t_ = atan2(c[1]-a[1],c[0]-a[0]); ribbon('bronze',[a,c],z+2.36,z+2.46,.04,.12)
        for x,y in (a,b,c): post('bronze',x,y,z+.02,.09,.13,2.4,t_)
        for s in (-.14,.14): box('brass',b[0]+s*cos(t_)-.10*sin(t_),b[1]+s*sin(t_)+.10*cos(t_),z+.75,.04,.04,1.1,t_)
in_door = lambda x,y: 4.1 < x < 5.6 and y < 3.2 or math.hypot(x-DOORS[1][1][0],y-DOORS[1][1][1]) < .9
def rooms_below(D, g, z, top):
    R = lambda m,prof,u,v,n=10,a0=0,a1=tau: lathe(m,prof,u,v,z,n,False,a0,a1)
    Hi = top-z; k = K['kitchen']; k0, k1 = k['u0'], k['u1']; kx = (k0+k1)/2
    sheet_('soffit',whole(offset(g,-.05)),z+.02); sheet_('soffit',[(3.4,g[0][1]),*g[1:2*NB],(UE,-5.9),(3.4,-5.9)],top,up=False)
    put('glaze',[(6.,-5.86,z),(21.6,-5.86,z),(21.6,-5.86,top),(6.,-5.86,top)],[(1,0,3,2)]); put('plaster',[(21.6,-5.9,z),(UE,-5.9,z),(UE,-5.9,top),(21.6,-5.9,top)],[(1,0,3,2)])
    curve = [(UE+3.1*sin(t),CV+3.1*cos(t)) for t in (pi/2*i/6 for i in range(7))]; ribbon('mossy',[*curve,(UE+3.1,BACK)],z,top); put('mossy',[(UE+3.,BACK+.05,z),(33.,BACK+.05,z),(33.,BACK+.05,top),(UE+3.,BACK+.05,top)],[(1,0,3,2)])
    for i in range(NB): light(U0+BW*(i+.5),.3,top-.5,60,(255,186,112),.35)
    F = K['hearth']; fu, fv = F['u'], F['v']; light(fu,fv,z+1.1,70,(255,143,60),.3); light(fu+2.4,fv+2.4,top-.4,26,(255,184,107),.3); light(29.7,-10.6,top-.5,34,(255,184,107),.3)
    box('glaze',kx,-3.4,z,k1-k0,.80,1.0,0,False); box('band',kx,-3.32,z+1.0,k1-k0+.16,1.02,.06)
    R('plaster',[(1.0,1.62),(.98,1.84),(.72,2.06),(.46,2.34),(.35,2.70),(.33,Hi)],fu,fv,20 if D else 8)
    if not D: return
    put('plaster',[(6.,-2.88,z+2.68),(21.5,-2.88,z+2.68),(21.5,-2.88,top),(6.,-2.88,top)],[(1,0,3,2)]); put('soffit',[(6.,-2.88,z+2.68),(21.5,-2.88,z+2.68),(21.5,-5.86,z+2.68),(6.,-5.86,z+2.68)],[(0,3,2,1)]); ribbon('cove',[(k0,-2.90),(k1,-2.90)][::-1],z+.02,z+.06)
    box('band',kx-.9,-5.45,z,k1-k0-1.9,.75,.95,0,False); box('copper',12.3,-5.25,z+1.95,5.2,1.1,.73)
    for q in (1.55,2.05):
        box('panel',8.35,-5.68,z+q,2.4,.30,.04)
        for i in range(9): box('linen' if q < 2 else ('glaze','navy','copper')[i%3],7.35+i*.25,-5.66,z+q+.04,.16 if q < 2 else .07,.16 if q < 2 else .07,.08+.03*(i%3) if q < 2 else .26,0,False)
    O = K['oven']; R('band',[(1.12,0),(1.12,.95),(1.02,1.3),(.82,1.8),(.45,2.12),(0,2.2)],O['u'],O['v'],16); box('copper',O['u'],O['v']+1.02,z+1.02,1.0,.16,.62); box('ember',O['u'],O['v']+1.105,z+1.12,.74,.02,.34)
    for s in (*K['stools'],*K['barStools']): R(SUIT[s['m']],[(.20,.64),(.21,.73),(0,.73)],s['u'],s['v'],8); box('bronze',s['u'],s['v'],z+.02,.05,.05,.62,0,False)
    def chair(s): a = s['a']; m = SUIT[s['m']]; R(m,[(.30,.10),(.30,.44),(0,.44)],s['u'],s['v'],8); R(m,[(.34,.38),(.34,.75),(.27,.75),(.27,.44)],s['u'],s['v'],7,a+pi-1.8,a+pi+1.8)
    def lamp(u, v, q=1.95): lathe('glaze',[(.19,.0),(.17,.17),(.04,.30)],u,v,z+q,8,False); lathe('bulb',[(0,.02),(.18,.02)],u,v,z+q,8,False); box('bronze',u,v,z+q+.28,.014,.014,Hi-q-.28,0,False)
    for t in K['tables']: u, v = t['u'], t['v']; R('linen',[(.42,.70),(.42,.73),(0,.73)],u,v,12); box('brass',u,v,z+.02,.06,.06,.68,0,False); box('bulb',u,v,z+.73,.05,.05,.07,0,False); lamp(u,v)
    for t in K['tubs']: chair(t)
    for b in K['booths']: R(SUIT[b['m']],[(1.30,0),(1.30,.95),(1.18,.95),(1.12,.45),(.70,.45),(.70,.05)],b['u'],b['v'],14,pi-.05,tau+.05); R('panel',[(.62,.70),(.62,.74),(0,.74)],b['u'],b['v']+.1,14); box('brass',b['u'],b['v']+.1,z+.02,.09,.09,.68,0,False); lamp(b['u'],b['v']+.1)
    for i in range(6): lamp(k0+1.3+i*2.16,-3.45,2.15)
    # the lounge: the fire under its hood, the books along the curve, the bar at the end
    R('velvet',[(3.1,.035),(0,.035)],fu,fv,24); R('band',[(1.04,0),(1.04,.45),(.66,.45),(.60,.34)],fu,fv,20); R('ember',[(.60,.36),(0,.40)],fu,fv,10)
    for b in K['benches']: R('cognac',[(2.82,0),(2.82,.84),(2.68,.84),(2.60,.45),(2.08,.45),(2.08,.05)],fu,fv,14,b['a0'],b['a1'])
    for i,s in enumerate(K['shelves']):
        a = s['a']-pi/2; q = lambda x,y: (s['u']+x*cos(a)-y*sin(a),s['v']+x*sin(a)+y*cos(a)); box('panel',*q(0,.18),z,.96,.36,2.75,a)
        for j in range(4):
            box('cove',*q(0,.365),z+.97+j*.44,.84,.01,.02,a,False)
            for n in range(5): box(('navy','cognac','linen','mossy','coral','glaze','wall7')[(i*3+j*5+n*2)%7],*q(-.34+n*.17,.365),z+.60+j*.44,.14,.03,.25+.05*((i+j+n)%3),a,False)
    for p in K['pairs']:
        for c in p['chairs']: chair(c)
        R('panel',[(.22,.42),(.22,.45),(0,.45)],p['table']['u'],p['table']['v'],8); u, v = p['lamp']['u'], p['lamp']['v']; box('brass',u,v,z+.02,.03,.03,1.42,0,False); R('bulb',[(.23,1.44),(.16,1.74),(0,1.74)],u,v,8)
    for p in K['pots'][2:]: R('glaze' if p['kind'] == 'blade' else 'band',[(.24,0),(.33,.5),(0,.5)],p['u'],p['v'],8); ball('wood1' if p['kind'] == 'tree' else 'wood0',p['u'],p['v'],z+(1.55 if p['kind'] == 'tree' else .95),.62 if p['kind'] == 'tree' else .45,1,int(p['u']),.5)
    b = K['bar']; box('panel',29.7,-11.95,z,5.2,.36,2.85); R('glaze',[(3.93,0),(3.93,1.0)],b['u'],b['v'],12,b['a0'],b['a1']); R('band',[(4.12,1.0),(4.12,1.06),(3.45,1.06)],b['u'],b['v'],12,b['a0'],b['a1'])
    for j in range(4):
        box('cove',29.7,-11.765,z+1.0+j*.44,4.9,.01,.03,0,False)
        for i in range(11): box(('glaze','copper','linen','navy','coral')[(i*3+j)%5],27.5+i*.44,-11.72,z+1.04+j*.44,.07,.07,.24+.03*(i%3),0,False)
    for i in range(6): a = pi/2-.46+.92*i/5; lamp(b['u']+3.8*cos(a),b['v']+3.8*sin(a),2.05)
    for x in K['lifts']['u']:
        box('bronze',x,-2.47,z,1.14,.08,2.42,0,False); box('dark',x,-2.43,z,.98,.02,2.32,0,False)
        for s in (-1,1): box('brass',x+s*.243,-2.415,z+.02,.47,.02,2.28,0,False)
    for t in (.03,.20,.62,.84,1.10,1.30,1.50): x, y = ell(t,.24); box('sheer',x,y,z+.03,.72,.07,Hi-.06,-t,False)
    frame(z, top)
def lobby_below(D, z, R, N):
    """The drum with the stair round it, the desk, the round sofa and the glass overhead."""
    C_ = K['drum']; cu, cv = C_['u'], C_['v']; lathe('panel',[(1.47,.0),(1.47,6.95)],cu,cv,z,24 if D else 10)
    o = K['lobby']['open']; lathe('plaster',[(R-.5,6.95),(R-.5,3.4)],0,0,z,8 if D else 4,False,o[0]-.05,o[1]+.05)
    if not D: return
    e = K['desk']; lathe('linen',[(2.98,0),(2.98,1.0)],cu,cv,z,16,False,e['a0'],e['a1']); lathe('band',[(3.06,1.0),(3.06,1.06),(2.24,1.06)],cu,cv,z,16,False,e['a0'],e['a1']); lathe('cove',[(3.0,.03),(3.0,.07)],cu,cv,z,16,False,e['a0'],e['a1']); lathe('glaze',[(1.50,1.25),(1.50,2.25)],cu,cv,z,12,False,1.05,pi-1.05)
    for a in (e['a0']+.15,e['a1']-.15): x, y = cu+2.64*cos(a), cv+2.64*sin(a); box('brass',x,y,z+1.06,.03,.03,.28,0,False); lathe('bulb',[(.13,1.30),(.08,1.48),(0,1.48)],x,y,z,8,False)
    s = K['stair']; n = s['treads']
    for i in range(n):
        t = (i+.5)/n; a = s['a0']+(s['a1']-s['a0'])*t; h = s['up']*(i+1)/n; lo = max(0,h-.34); box('plaster',cu+2.2*cos(a),cv+2.2*sin(a),z+lo,1.46,(s['a1']-s['a0'])/n*2.9,h-lo,a); box('plaster',cu+2.95*cos(a),cv+2.95*sin(a),z+lo,.06,(s['a1']-s['a0'])/n*3.05,h-lo+.95,a); box('brass',cu+2.95*cos(a),cv+2.95*sin(a),z+h+.95,.10,(s['a1']-s['a0'])/n*3.05,.04,a)
    q = K['sofa']; lathe('velvet',[(1.12,.10),(1.12,.44),(.62,.44),(.56,.84),(.44,.84)],q['u'],q['v'],z,18,False); ball('wood1',q['u'],q['v'],z+1.25,.42,1,3,.6)
    for w in K['wings']: lathe('linen',[(.36,.10),(.36,.44),(0,.44)],w['u'],w['v'],z,8,False); lathe('linen',[(.40,.38),(.40,.95),(.31,.95),(.31,.44)],w['u'],w['v'],z,7,False,w['a']+pi-1.5,w['a']+pi+1.5)
    for i in range(60):   # a wave of blown glass turns down from the ceiling
        t = i/60; a = t*tau*2.35+.4; r = .45+1.35*sin(pi*min(1,t*1.08))**.8+.3*(rnd_.random()-.5); q = 3.15+3.35*(1-t)**1.15+.30*sin(a*1.7); x, y = .75+r*cos(a), 1.75+r*sin(a); lathe(('bulb','glaze2','linen')[i%3],[(0,.0),(.08,.11),(0,.34)],x,y,z+q,4,False); box('brass',x,y,z+q+.32,.01,.01,6.66-q,0,False)
def turning_door(z, R):
    """The drum of the turning door; its wings are a mesh of their own and go round (hotel.js)."""
    r = R-.35; dx, dy = r*ca, r*sa; gap = .235; GLASS.append(([(r*cos(a),r*sin(a)) for a in (AR-gap-(tau-2*gap)*i/46 for i in range(47))],z+.05,z+2.95)); ROUND.append((r,z+2.95,z+7.0,0,0,48))
    for s in (0,pi):
        l = [(dx+1.03*cos(b),dy+1.03*sin(b)) for b in (AR+s+pi/2+.62-1.24*i/8 for i in range(9))]; GLASS.append((l,z+.05,z+2.6)); ribbon('bronze',l,z,z+.06,.02,.05); ribbon('bronze',l,z+2.5,z+2.6,.02,.05)
        for b in (l[0],l[-1]): post('bronze',*b,z,.06,.06,2.6,AR)
    lathe('bronze',[(0,2.6),(1.07,2.6),(1.07,2.95),(0,2.95)],dx,dy,z,24,False); lathe('brass',[(1.08,2.74),(1.08,2.79)],dx,dy,z,24,False); lathe('bulb',[(0,2.59),(.14,2.59)],dx,dy,z,10,False); light(dx,dy,z+2.3,8,(255,184,107),.1)
rnd_ = random.Random(4)

# ---------------------------------------------------------------- the house
def house(D):
    """D: 1 for whoever stands before it, 0 for whoever looks over from the hill."""
    arc = 14 if D else 7; E = [None]+[edge(FRONT[f],AX[f],arc=arc) for f in range(1,6)]
    glassline = lambda f: edge(FRONT[f+1]-OV,AX[f+1]-OV,arc=arc) if f < 5 else edge(FRONT[6]-.2,0,3,0)
    rnd = random.Random(5)
    for f in range(1,6):
        z, top, e, g = FL[f], FL[f+1]-.50, E[f], glassline(f); rooms = NB if f < 5 else 3
        if f > 1:
            w = whole(e); slab('band',w,z-.46,.46,False); sheet_('soffit',w,z-.46,up=False)
            if D: ribbon('bronze',e,z-.29,z-.25,.02); ribbon('cove',offset(e,-.34),z-.49,z-.47,0,.05,False)
            ribbon('band',e,z,z+.46,0,.10); ribbon('soil' if D else 'leaf',offset(e if D else [(P['planted'][f],e[0][1]),*e[1:]],-.10),z+.30,z+(.40 if D else .74),0,.52 if D else .34,False)
            if D:
                ribbon('band',offset(e,-.62),z,z+.46,0,.08)
                ribbon('bronze',offset(e,-.72),z+1.0,z+1.045,0,.05); GLASS.append((offset(e,-.74),z+.08,z+1.0))
            if D: sheet_('deck',whole(offset(e,-.70)),z+.012)
            else: ribbon('cove',offset(e,-.5),z-.70,z-.46)   # from afar the light under the eaves is a line
        else:
            t = P['hall']['terrace']; slab('stone',grow(t,.05),-.35,.30+G,False); sheet_('paving',t,G+.004)
        # behind the glass
        hi = z+(2.38 if f > 1 else 2.7)
        if D:
            ribbon('bronze',g,z+.02,z+.13,.03,.09); ribbon('bronze',g,top-.12,top,.03,.09); ribbon('bronze',g,hi,hi+.055,.02,.06); GLASS.append((g,z+.05,top))
            for x,y,a in along(g,1.15 if f > 1 else 1.533,.0): f == 1 and in_door(x,y) or post('bronze',x,y,z+.05,.055,.12,top-z-.05,a)
        deep = 4.9 if f > 1 else 7.6
        if f == 1: rooms_below(D, g, z, top)
        else: sheet_('soffit',whole(offset(g,-.05)),z+.02)
        for i in range(rooms if f > 1 else 0):
            u0, um, v = U0+BW*i, U0+BW*(i+.5), g[2*i][1]; k = (i*3+f*5)%8
            put('wall%d'%k,[(u0,v-deep,z),(u0+BW,v-deep,z),(u0+BW,v-deep,top),(u0,v-deep,top)],[(1,0,3,2)]); sheet_('plaster',[(u0,v),(u0+BW,v),(u0+BW,v-deep),(u0,v-deep)],top,up=False)
            mood = (i*5+f*3)%7; tone = ((255,184,107),(255,194,128),(255,158,82),(255,184,107),(255,153,77),(255,204,143),(255,173,97))[mood]
            light(um,v-2.1,top-.3,(26,30,13,24,3,30,19)[mood],tone,.35)
            if not D:   # from afar a lit room is its window
                if mood != 4 and f > 1: put('roomdim' if mood in (2,5,6) else 'room',[(u0+.3,v-.34,z+.14),(u0+BW-.3,v-.34,z+.14),(u0+BW-.3,v-.34,top-.24),(u0+.3,v-.34,top-.24)],[(1,0,3,2)])
                continue
            if f > 1:
                for s in (-1,1):   # curtains drawn to the sides; in two moods the thin ones hang closed
                    for q in range(5): box('sheer',um+s*(BW/2-.28-.17*q),v-.24-.05*(q%2),z+.03,.16,.05,top-z-.06,0,False)
                if mood in (2,5):
                    for q in range(17): box('sheer',um-1.36+q*.17,v-.22-.05*(q%2),z+.03,.165,.04,top-z-.06,0,False)
                if f > 3: continue   # nobody sees the furniture up there; from the terraces it will be a room of its own
                sd = 1 if (i+f)%2 else -1; bx = um+sd*.55; by = v-deep+1.35
                box('panel',bx,v-deep+.12,z,2.9,.10,1.35,0,False); box('teak',bx,by,z+.06,1.9,2.1,.24,0,False); box('linen',bx,by,z+.30,1.82,2.05,.24,0,False); box('wall%d'%((k+3)%8),bx,by+.62,z+.545,1.86,.6,.03,0,False)
                for s in (-.45,.45): tilt('linen',bx+s,by-.75,z+.54,.7,.42,.12,0,.12)
                for s in (-1.25,1.25): box('teak',bx+s,v-deep+.42,z,.42,.42,.48,0,False); lathe('bulb',[(.14,.0),(.09,.26),(0,.26)],bx+s,v-deep+.42,z+.60,8)
                box('cushion',um-sd*1.35,v-1.35,z,.8,.8,.42,.4,False); box('cushion',um-sd*1.35-.12,v-1.66,z+.4,.8,.2,.42,.4,False); box('wall%d'%((k+5)%8),bx,v-deep+.08,z+1.62,1.5,.05,.72)
            else:   # the restaurant along the sea: tables, their lamps, the lit shelves of the open kitchen
                for a in (.28,.76):
                    for b in (1.5,4.1):
                        x, y = u0+BW*a, v-b; lathe('linen',[(.52,.60),(.52,.72),(0,.72)],x,y,z+.02,10,False); lathe('panel',[(.06,.0),(.05,.62)],x,y,z,6); lathe('brass',[(.24,.18),(.15,.40),(.02,.52),(.012,1.4)],x,y,z+1.6,8); lathe('bulb',[(0,.19),(.20,.20)],x,y,z+1.6,8)
                        for s in (.4,.4+pi/2,.4+pi,.4+pi*1.5): cx, cy = x+.72*cos(s), y+.72*sin(s); box('teak',cx,cy,z,.36,.36,.42,s,False); box('cushion',cx,cy,z+.42,.42,.42,.06,s,False); box('teak',cx+.2*cos(s),cy+.2*sin(s),z+.42,.05,.42,.42,s,False)
                for q in range(4): box('panel',um,v-7.35,z+.9+q*.52,BW-.5,.4,.04); put('ceil',[(u0+.35,v-7.55,z+.82+q*.52),(u0+BW-.35,v-7.55,z+.82+q*.52),(u0+BW-.35,v-7.55,z+.87+q*.52),(u0+.35,v-7.55,z+.87+q*.52)],[(1,0,3,2)])
                for q in range(12): box('wall%d'%((q*3+i)%8),u0+.55+q*.32,v-7.3,z+.945+(q%4)*.52,.11,.11,.20+.09*(q%3),0,False)
                box('panel',um,v-6.3,z,BW-.1,.6,1.05,0,False); box('band',um,v-6.3,z+1.05,BW,.72,.06)
        # walls of stone between the terraces: they carry the look of the house
        for i in range(rooms+1):
            u = U0+BW*i; a = g[2*i][1] if i < rooms else g[2*rooms-1][1]; fr = FRONT[f]+ST*max(0,i-1); end = fr-(2.0 if f == 1 else .72)
            if f == 1:   # below they stand before the glass only, and leave the door to the terrace free
                if i: box('stone',u,(a-.45+end)/2,z-.02,.32,end-a+.45,FL[2]-z-.44)
                else: box('stone',3.6,3.05,z-.02,.5,.5,FL[2]-z-.44)
                continue
            box('stone',u,(a-deep+end)/2,z-.02,.32,end-a+deep,FL[f+1]-z-.44)
            for s in (-1,1): light(u+s*.5,fr-.95,z+.55,4.5,(255,186,112),.1)
            if D and f > 1:
                for s in (-1,1): box('bronze',u+s*.19,fr-1.5,z+1.75,.06,.10,.34); box('bulb',u+s*.225,fr-1.5,z+1.79,.015,.07,.26); light(u+s*.42,fr-1.45,z+1.9,1.6,(255,178,102),.06)
        if not D and f == 1: ribbon('roomdim',offset(g,-.4),z+.2,top-.3)
        # the round end: rooms with a corner on the sea
        if f < 5:
            b = FRONT[f+1]-OV+ST*3-CV; ax = AX[f+1]-OV; n = 12 if D else 5; core = [(UE+ax*.52*sin(t),CV+b*.52*cos(t)) for t in (pi/2*k/n for k in range(n+1))]; f > 1 and ribbon('wall%d'%((f*2+1)%8),core,z,top)
            rim = [(UE+ax*sin(t),CV+b*cos(t)) for t in (pi/2*k/n for k in range(n+1))]+[(UE+ax*.93,BACK),(UE,BACK)]; sheet_('plaster',rim+[(UE,g[2*NB-1][1])],top+.001,up=False)
            for t in (.28,.85,1.35) if f > 1 else (): x, y = UE+ax*.76*sin(t), CV+b*.76*cos(t); light(x,y,top-.3,30,(255,184,107),.35)
            if not D and f > 1: ribbon('roomdim' if f%2 else 'room',[(UE+(ax-.3)*sin(t),CV+(b-.3)*cos(t)) for t in (.06+(pi/2-.16)*k/n for k in range(n+1))],z+.14,top-.24)
            if D:
                for t in (.02,.52,1.05,1.5):
                    for s in ((-1,1) if f > 1 else ()): x, y = UE+(ax-.3)*sin(t+s*.10), CV+(b-.3)*cos(t+s*.10); box('sheer',x,y,z+.03,.5,.06,top-z-.06,-t,False)
                for t in (.28,.85,1.35) if f > 1 else (): x, y = UE+ax*.76*sin(t), CV+b*.76*cos(t); box('cushion',x,y,z,1.5,.8,.42,-t,False); box('cushion',x-.3*sin(t),y-.3*cos(t),z+.4,1.5,.24,.4,-t,False); lathe('bulb',[(.16,0),(.10,.28),(0,.28)],x+1.0*cos(t),y-1.0*sin(t),z+1.2,8); box('brass',x+1.0*cos(t),y-1.0*sin(t),z,.03,.03,1.25,0,False)
            for t in (.55,1.12):
                x0, y0 = UE+ax*sin(t), CV+b*cos(t); B1 = FRONT[f]+ST*3-CV; k = 1.9 if f == 1 else 1.0; x1, y1 = UE+(AX[f]-k)*sin(t), CV+(B1-k)*cos(t); box('stone',(x0+x1)/2,(y0+y1)/2,z-.02,.30,math.hypot(x1-x0,y1-y0)+.7,FL[f+1]-z-.44,-atan2(x1-x0,y1-y0))
        # what stands on the terraces; no two alike
        if f > 1 and D:
            for i in range(rooms):
                u = U0+BW*(i+.5); v = FRONT[f]+ST*i-1.95; k = (i+f*2)%4
                if k == 0:
                    for s in (-.55,.55): box('teak',u+s,v,z+.05,.62,1.65,.2,0,False); box('linen',u+s,v+.05,z+.25,.60,1.5,.09,0,False); tilt('linen',u+s,v-.62,z+.30,.58,.5,.10,0,.22)
                elif k == 1: lathe('band',[(.86,0),(.92,.55),(.80,.55),(.80,.42)],u-.7,v,z,18); lathe('tile',[(.80,.44),(0,.44)],u-.7,v,z,18); box('teak',u+1.2,v,z,.5,.5,.42,.3,False)
                elif k == 2:
                    lathe('teak',[(.44,.66),(.44,.70),(0,.70)],u,v,z,12,False); lathe('bronze',[(.26,0),(.04,.04),(.04,.66)],u,v,z,8)
                    for s in (.6,2.4,4.4): x, y = u+.78*cos(s), v+.68*sin(s); box('teak',x,y,z,.42,.42,.4,s,False); box('cushion',x,y,z+.4,.42,.42,.08,s,False); box('teak',x+.2*cos(s),y+.2*sin(s),z+.4,.05,.42,.42,s,False)
                else: box('teak',u,v-.1,z+.05,1.9,1.1,.26,0,False); box('linen',u,v-.1,z+.31,1.8,1.0,.12,0,False); box('cushion',u,v-.55,z+.43,1.7,.2,.36,0,False)
    # the back of the house, to the road and the wood, and the ends of the upper floors
    for f in range(1,6):
        z = FL[f]; e = UE+AX[min(f+1,6)]*.8 if f < 5 else UE-BW; box('stone',(U0-1.2+e)/2,BACK+.1,z,e-U0+1.2,.3,FL[f+1]-z)
        for i in range(int((e-U0)/2.3)):
            x = U0+1.1+i*2.3
            if D: box('bronze',x,BACK-.07,z+.9,1.0,.06,1.5)
            put('panedim' if (i*3+f)%4 else 'pane',[(x-.45,BACK-.11,z+.95),(x+.45,BACK-.11,z+.95),(x+.45,BACK-.11,z+2.35),(x-.45,BACK-.11,z+2.35)],[(0,1,2,3)])
        g = glassline(f)
        for u, v in ((U0,g[0][1]),)+(((UE-BW,g[5][1]),) if f == 5 else ()): box('stone',u,(v+BACK)/2,z,.32,v-BACK,FL[f+1]-z)
    box('stone',4.7,-7.2,G,2.6,9.4,FL[5]-G)
    # the roof of the suites: a thin plane of stone and timber that floats out over the terrace
    r = [(U0-2.4,BACK-.4),(UE-BW+1.1,BACK-.4),(UE-BW+1.1,FRONT[5]+ST*2+.15),(U0-2.4,FRONT[5]-.45)]
    slab('band',r,FL[6]-.02,.36,False); sheet_('soffit',r,FL[6]-.02,up=False); sheet_('lawn',[(U0-1.6,BACK+.4),(UE-BW+.3,BACK+.4),(UE-BW+.3,-4.2),(U0-1.6,-4.9)],FL[6]+.36)
    if not D: ribbon('cove',[(U0-1.8,FRONT[5]-.6),(UE-BW+.6,FRONT[5]+ST*2-.1)],FL[6]-.26,FL[6]-.02)
    if D: ribbon('bronze',[r[3],r[2],r[1]],FL[6]+.14,FL[6]+.18,.015); ribbon('cove',[(U0-1.8,FRONT[5]-.9),(UE-BW+.6,FRONT[5]+ST*2-.4)],FL[6]-.05,FL[6]-.03,0,.05)
    # the open bath: a fan of water on the round end, for everybody who comes up
    z = FL[5]; bx = AX[5]; by = FRONT[5]+ST*3-CV; n = 24 if D else 9
    fan = lambda k, t0=-.62, t1=pi/2+.02: [(UE+bx*k*sin(t),CV+by*k*cos(t)) for t in (t0+(t1-t0)*i/n for i in range(n+1))]
    slab('warm',fan(.80)+fan(.36)[::-1],z,.44,False)
    if D: slab('band',fan(.815)+fan(.765)[::-1],z+.44,.05,False); slab('band',fan(.44)+fan(.355)[::-1],z+.44,.07,False); ribbon('cove',fan(.83),z+.05,z+.09,0,.03,False)
    sheet_('tile',fan(.77)+fan(.44)[::-1],z+.455)
    for t in (-.3,.2,.7,1.2): light(UE+bx*.62*sin(t),CV+by*.62*cos(t),z+.9,5,(153,255,230),.3)
    C2 = [(UE+3.0*sin(t),CV+3.4*cos(t)) for t in (-1.2+(pi/2+1.25)*i/12 for i in range(13))]
    w = C2+[(UE+2.9,BACK),(UE-3.0,BACK)]; slab('band',w,z+3.0,.26,False); sheet_('soffit',w,z+3.0,up=False)
    for t in (-.9,-.3,.3,.9,1.45): box('bronze',UE+2.75*sin(t),CV+3.1*cos(t),z,.11,.11,3.0,-t,False)
    box('warm',UE,BACK+.5,z,5.6,.5,3.,0,False); box('panel',UE+.2,BACK+.85,z+.1,3.2,.3,2.4,0,False); light(UE,CV-1.,z+2.6,40,(255,184,107),.4)

    # ---- the lobby: a round tower under a dome of glazed tiles
    R = P['tower']['radius']; z = G; N = 48 if D else 20
    lathe('stone',[(R+2.42,-.75),(R+2.42,-.02)],0,0,z,N); lathe('band',[(R+2.42,-.06),(R+2.42,.0),(R+2.1,.004)],0,0,z,N,False); lathe('paving',[(R+2.1,.006),(R-.4,.006)],0,0,z,N)
    lathe('warm',[(R-.4,.01),(0,.01)],0,0,z,N); lathe('plaster',[(0,6.95),(R-.2,6.95)],0,0,z,N)
    if D:
        turning_door(z, R)
        for i in range(32): a = tau*(i+.5)/32; h = 3.0 if abs(a-AR) < .235 else 0; post('bronze',(R-.35)*cos(a),(R-.35)*sin(a),z+h,.10,.05,7.0-h,a)
        for q in (2.9,5.1): lathe('bronze',[(R-.28,q),(R-.28,q+.08)],0,0,z,48,False)
        for s in (-1,1):   # two leaves of the door with long handles, in a frame of bronze
            x, y = (R-.27)*ca-s*.78*sa, (R-.27)*sa+s*.78*ca; box('bronze',x,y,z,.16,.12,2.95,AR,False); box('bronze',(R-.27)*ca-s*.03*sa,(R-.27)*sa+s*.03*ca,z,.03,.10,2.9,AR,False); box('brass',(R-.17)*ca-s*.16*sa,(R-.17)*sa+s*.16*ca,z+.75,.05,.05,1.3,AR)
    for i in range(16):
        a = PH+tau*(i+.5)/16; box('stone',(R+.12)*cos(a),(R+.12)*sin(a),z,.95,.34,7.0,a,False)
        if D: box('bulb',(R+.68)*cos(a),(R+.68)*sin(a),z+.01,.10,.16,.03,a,False)
        light((R+.85)*cos(a),(R+.85)*sin(a),z+.25,3.2,(255,178,102),.06)
    if not D: lathe('cove',[(R+.9,6.68),(R+.9,6.94)],0,0,z,N,False)
    lathe('band',[(R+.45,6.95),(R+1.35,6.95),(R+1.5,7.08),(R+1.5,7.46),(R+1.35,7.55),(R-.8,7.55)],0,0,z,N,False)
    if D: lathe('soffit',[(R-.1,6.94),(R+1.28,6.94)],0,0,z,N,False); lathe('cove',[(R+.75,6.92),(R+.88,6.92)],0,0,z,N,False); lathe('bronze',[(R+1.515,7.20),(R+1.515,7.27)],0,0,z,N)
    # inside: a floor that shines, a ring of light, a chandelier of glass drops, the counter, a round sofa
    lobby_below(D, z, R, N); lathe('ceil',[(2.4,6.93),(2.7,6.93)],0,0,z,N,False)
    if D:
        for i in range(48):
            t = i/48; a = i*2.39996; rr = 1.7*math.sqrt(t); q = 5.9-2.0*(1-t)**1.4-.3*rnd.random(); lathe('bulb' if i%3 == 0 else 'brass',[(0,.0),(.07,.12),(0,.28)],rr*cos(a),2.0+rr*sin(a),z+q,4,False); box('brass',rr*cos(a),2.0+rr*sin(a),z+q+.26,.012,.012,6.66-q,0,False)
        lathe('panel',[(3.4,0),(3.4,1.05)],0,-1.6,z,20,True,.5,pi-.5); lathe('band',[(3.6,1.05),(3.6,1.12),(2.9,1.12)],0,-1.6,z,20,False,.5,pi-.5)
        lathe('cushion',[(1.7,0),(1.7,.42),(1.0,.42),(.95,.9),(.5,.9)],0,2.2,z,20,False,-.4,pi+.4)
    light(0,2.0,z+4.4,170,(255,189,117),.9); light(2.6,-2.4,z+3.2,60,(255,189,117),.5); light(-2.6,-2.4,z+3.2,60,(255,189,117),.5)
    # above: two floors of tall windows, then the open gallery of the bar under the dome
    R2 = 4.9; lathe('stone',[(R2,7.55),(R2,14.25)],0,0,z,N)
    for f in range(2):
        q = z+8.05+f*3.15
        for i in range(16):
            a = PH+tau*(i+.5)/16
            if D: box('bronze',(R2-.02)*cos(a),(R2-.02)*sin(a),q,.14,1.02,2.35,a); box('band',(R2+.12)*cos(a),(R2+.12)*sin(a),q-.16,.34,1.3,.14,a)
            c, s = cos(a), sin(a); w = .44; x, y = (R2+.06)*c, (R2+.06)*s; put('pane' if (i*5+f*3)%7 else 'panedim',[(x+w*s,y-w*c,q+.08),(x-w*s,y+w*c,q+.08),(x-w*s,y+w*c,q+2.27),(x+w*s,y-w*c,q+2.27)],[(0,1,2,3)])
            if D: box('bronze',(R2+.07)*c,(R2+.07)*s,q+.08,.03,.05,2.19,a)
    for i in range(16): b = PH+tau*i/16; box('stone',(R2+.10)*cos(b),(R2+.10)*sin(b),z+7.55,.30,.36,6.7,b,False)
    # the upper tower and the dome stand in light from below
    for i in range(16): b = PH+tau*i/16; light((R2+.75)*cos(b),(R2+.75)*sin(b),z+7.75,11,(255,190,120),.08); light((R2+.62)*cos(b),(R2+.62)*sin(b),z+11.0,5,(255,190,120),.08)
    for i in range(12): b = tau*i/12; light((R2+.95)*cos(b),(R2+.95)*sin(b),z+18.0,34,(255,206,150),.1)
    if not D: lathe('cove',[(R2+.6,13.94),(R2+.6,14.19)],0,0,z,N,False); lathe('cove',[(R2+.3,17.06),(R2+.3,17.29)],0,0,z,N,False)
    lathe('band',[(R2+.1,14.2),(R2+.95,14.2),(R2+1.05,14.3),(R2+1.05,14.62),(R2+.95,14.7),(1.3,14.7)],0,0,z,N,False)
    if D: lathe('cove',[(R2+.42,14.18),(R2+.54,14.18)],0,0,z,N,False); lathe('bronze',[(R2+.89,15.6),(R2+.89,15.66),(R2+.82,15.66),(R2+.82,15.6)],0,0,z,N,False); ROUND.extend([(R2+.85,z+14.72,z+15.62,0,0,40),(R2-1.0,z+14.7,z+17.3,0,0,32)])
    lathe('panel',[(1.5,14.7),(1.5,17.3)],0,0,z,12); lathe('ceil',[(1.7,17.27),(2.1,17.27)],0,0,z,N,False); light(0,2.6,z+16.6,70,(255,178,102),.5); light(0,-2.6,z+16.6,50,(255,178,102),.5)
    for i in range(16): a = PH+tau*(i+.5)/16; box('stone',(R2-.05)*cos(a),(R2-.05)*sin(a),z+14.7,.30,.30,2.65,a,False)
    lathe('band',[(R2+.35,17.3),(R2+.5,17.42),(R2+.5,17.72),(R2+.3,17.82),(R2-.2,17.9)],0,0,z,N,False); lathe('soffit',[(1.3,17.3),(R2+.35,17.3)],0,0,z,N,False)
    if D: lathe('cove',[(R2+.12,17.28),(R2+.24,17.28)],0,0,z,N,False)
    m = 12 if D else 6; dome = [((R2-.15)*cos(t)**.86,17.88+4.1*sin(t)**1.02) for t in (pi/2*i/m for i in range(m))]; dome = [p for p in dome if p[0] > .62]+[(.6,21.97)]
    lathe('teal',dome,0,0,z,N)
    for i in range(16):
        a = tau*i/16; v = []; w = .05
        if not D and i%2: continue
        for r_,q in dome: v += [(r_*cos(a)-w*sin(a),r_*sin(a)+w*cos(a),z+q),((r_+.08)*cos(a),(r_+.08)*sin(a),z+q+.05),(r_*cos(a)+w*sin(a),r_*sin(a)-w*cos(a),z+q)]
        put('domegold',v,[(3*k+s+1,3*k+s,3*k+s+3,3*k+s+4) for k in range(len(dome)-1) for s in (0,1)],True)
    lathe('domegold',[(.62,21.9),(.80,21.95),(.80,22.06),(.55,22.1)],0,0,z,16 if D else 8); lathe('bulb',[(.42,22.1),(.42,22.9)],0,0,z,12 if D else 6); lathe('domegold',[(.6,22.9),(.52,23.05),(.2,23.35),(.07,23.6),(.05,24.7),(0,24.8)],0,0,z,10 if D else 5)
    if D:
        for i in range(8): a = tau*i/8; box('domegold',.47*cos(a),.47*sin(a),z+22.1,.06,.06,.82,a,False)
    # ---- arriving: the wide roof over the drive
    w, d = P['port']['wide'], P['port']['deep']; out = [port(*p) for p in pill(w,d,1.6,6 if D else 2)]
    slab('band',out,4.55,.50,False); sheet_('soffit',out,4.55,up=False); sheet_('lawn',[port(*p) for p in pill(w-.8,d-.8,1.3,6 if D else 2)],5.07)
    if not D: o = [port(*p) for p in pill(w-.7,d-.7,1.3,2)]; ribbon('cove',[*o,o[0]][::-1],4.33,4.54)
    if D: o = grow(out,.02); ribbon('bronze',[*o,o[0]][::-1],4.77,4.82); o = [port(*p) for p in pill(w-1.2,d-1.2,1.1)]; ribbon('cove',[*o,o[0]],4.52,4.54,0,.06,False)
    for p in (-4.7,4.7):
        for q in (-2.4,2.4): x, y = port(p,q); box('stone',x,y,-.05,.72,.72,4.6,AR,False); box('band',x,y,-.05,.95,.95,.35,AR,False); light(x+.6,y+.6,.4,5,(255,178,102),.08)
    if D:
        for p in (-3.2,-1.1,1.1,3.2):
            for q in (-2.2,0,2.2): x, y = port(p,q); lathe('bulb',[(0,0),(.12,0)],x,y,4.54,8)
    for p in (-3.,0,3.): light(*port(p,0),4.2,55,(255,189,117),.5)

GLASS, ROUND = [], []

# ---------------------------------------------------------------- the garden in detail
slopes = P['slopes']; cab = P['cabanas']; gone = []
def yard(D):
    if D:
        for s in slopes:
            (a,b),(c,d),h,y0,y1 = s['from'],s['to'],s['half'],s['y0'],s['y1']; L = math.hypot(c-a,d-b); t_ = atan2(d-b,c-a)-pi/2; X = lambda t: (a+(c-a)*t/L,b+(d-b)*t/L)
            if y0 == y1:   # stepping stones over the black water
                for k in range(4): x, y = X(.42+k*(L-.7)/3); box('band',x,y,-.2,h*2+.1,min(.86,(L-.7)/3-.12),y0+.2,t_)
                continue
            k_ = max(1,round((y0-y1)/.13)); beach = s.get('beach')
            for k in range(k_):
                x, y = X((k+.5)*L/k_); top = y0-(k+.55)*(y0-y1)/k_; box('band' if not s.get('door') else 'paving',x,y,top-(.75 if beach else .4),h*2,L/k_+.04,.75 if beach else .4,t_)
            if s.get('door') or beach:
                for g in (-1,1): x, y = X(L/2); box('band',x+g*(h+.16)*cos(t_),y+g*(h+.16)*sin(t_),y1-.3,.3,L+.3,y0-y1+.42,t_)
        # a trolley with cases, waiting at the door, and two tall pots
        x, y = port(4.7,.1); box('brass',x,y,.2,1.1,.6,.05,AR); box('panel',x,y,.26,.7,.42,.5,AR,False); box('wall1',x,y,.77,.5,.36,.34,AR,False); box('brass',x,y,1.7,1.06,.56,.04,AR)
        for s in (-1,1):
            for t in (-1,1): box('brass',x-s*.5*sa+t*.25*ca,y+s*.5*ca+t*.25*sa,.05,.03,.03,1.65,AR,False)
        for s in (-1,1): x, y = port(s*3.7,-1.45); lathe('stone',[(.30,0),(.42,.62),(.36,.66),(.33,.60),(0,.60)],x,y,.0,12)
        # the pool: an island of fire, loungers and parasols, three pavilions with curtains
        F = P['fire']; t0, t1, tv = P['bath']['tongue']; slab('band',[(t0,16.3),(t1,16.3),(t1,tv),(t0,tv)],P['bath']['bed'],.15-P['bath']['bed'],False); box('stone',F['u'],tv-.28,.15,2.6,.44,.30,0,False); box('cushion',F['u'],tv-.30,.45,2.4,.5,.10,0,False); lathe('dark',[(.34,.0),(.5,.28),(.44,.3),(.36,.2),(0,.2)],F['u'],F['v'],.15,14); light(F['u'],F['v'],.95,18,(255,128,51),.2)
        # rails of steel where the steps go down into the water
        for y in (17.5,18.9):
            pts = [(7.95,y,.05),(7.95,y,.86),(8.10,y,.96),(8.62,y,.94),(9.62,y,.34),(9.70,y,.22),(9.70,y,-1.05)]
            for p,q in zip(pts,pts[1:]):
                d_ = Vector(q)-Vector(p); s1 = d_.cross(Vector((0,1,0))).normalized()*.022; s2 = d_.normalized().cross(s1); v = [tuple(Vector(e)+s1*cos(tau*i/6)+s2*sin(tau*i/6)) for e in (p,q) for i in range(6)]; put('steel',v,[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)],True)
            lathe('steel',[(.06,0),(.06,.012),(0,.014)],7.95,y,.05,8)
        for i in range(10): light(9.8+i*2.0,18.2,.2,2.6,(115,242,255),.2)
        for q in P['loungers']:
            u, v = q['u'], q['v']
            for s in (-.5,.5):
                x = u+s; box('teak',x,v,.20,.64,1.8,.07); box('linen',x,v+.32,.27,.60,1.12,.09,0,False); tilt('linen',x,v-.52,.27,.60,.60,.09,0,.34); tilt('cushion',x,v-.64,.42,.44,.22,.09,0,.12)
                for a in (-.26,.26):
                    for b in (-.7,.7): box('teak',x+a,v+b,.05,.06,.06,.16,0,False)
            if q['shade']:
                y = v-.35; h = 1.35; lathe('teak',[(.035,0),(.035,2.95)],u,y,.05,6); lathe('band',[(.3,0),(.3,.1),(0,.12)],u,y,.05,10,False)
                c = [(-1,-1),(1,-1),(1,1),(-1,1)]; top = [(u,y,2.98)]+[(u+a*h,y+b*h,2.42) for a,b in c]+[(u+a*h,y+b*h,2.24) for a,b in c]; fs = [(0,1,2),(0,2,3),(0,3,4),(0,4,1),(1,5,6,2),(2,6,7,3),(3,7,8,4),(4,8,5,1)]; put('shade',top,fs); put('shade',[(a+(u-a)*.012,b+(y-b)*.012,z-.02) for a,b,z in top],[f[::-1] for f in fs])
            else: lathe('teak',[(.24,.36),(.24,.40),(0,.40)],u,v+.2,.05,10,False); lathe('bronze',[(.14,0),(.03,.03),(.03,.36)],u,v+.2,.05,6)
        for q in P['lampPosts']: x, y = q['u'], q['v']; lathe('bronze',[(.05,0),(.05,.55),(.12,.56),(.12,.62),(0,.66)],x,y,.03,8); lathe('bulb',[(.09,.44),(.09,.55)],x,y,.03,8); light(x,y,.42,3.0,(255,178,102),.06)
        for q in WAYLAMPS: x, y = q; box('bronze',x,y,0,.11,.11,.84,TURN,False); box('bulb',x,y,.62,.13,.13,.12,TURN); box('bronze',x,y,.84,.17,.17,.04,TURN); light(x,y,.6,3.2,(255,178,102),.06)
        for q in BENCHES: x, y = q; box('band',x,y,0,.30,1.5,.34,TURN,False); box('teak',x,y,.36,.46,1.9,.07,TURN)
    for q in cab:
        u, v, a = q['u'], q['v'], q['a']; c, s = cos(-a), sin(-a); at_ = lambda dx,dy: (u+dx*c-dy*s,v+dx*s+dy*c)
        box('deck',u,v,.02,3.0,3.0,.08,-a,False); box('band',u,v,2.55,3.3,3.3,.16,-a);
        for dx in (-1.35,1.35):
            for dy in (-1.35,1.35): box('teak',*at_(dx,dy),.1,.11,.11,2.5,-a,False)
        if D:
            box('soffit',u,v,2.52,3.0,3.0,.03,-a); box('teak',*at_(0,-.2),.10,2.1,1.7,.28,-a,False); box('linen',*at_(0,-.2),.38,2.0,1.6,.18,-a,False); tilt('cushion',*at_(0,-.86),.56,1.9,.26,.30,-a,.1); light(u,v,2.3,10,(255,184,107),.3); box('bulb',*at_(0,0),2.28,.16,.16,.16,-a)

TURN = P['site']['turn']; T0 = (P['site']['x'],P['site']['z'])
def house_at(x, z): dx, dz = x-T0[0], z-T0[1]; return dx*cos(TURN)+dz*sin(TURN), dx*sin(TURN)-dz*cos(TURN)
WAYLAMPS = [house_at(q['x'],q['z']) for q in P['wayLamps']]; BENCHES = [house_at(q['x'],q['z']) for q in P['benches']]

# ---------------------------------------------------------------- the point: lawn, paving, basins, rocks, the wood behind
flats = []
def flat(m, pts, z, holes=()):
    sheet_(m,pts,0,holes); v, f = B.pop((m,False)) if len(B[(m,False)][0]) == len(pts)+sum(map(len,holes)) else split_(m,len(pts)+sum(map(len,holes))); flats.append((m,z,v,f))
def split_(m, n):
    v, f = B[(m,False)]; k = len(v)-n; w = v[k:]; g = [tuple(i-k for i in q) for q in f if q[0] >= k]; del v[k:]; f[:] = [q for q in f if q[0] < k]; return w, g
def ground():
    L = P['land']; pool, mir = P['pool'], P['mirror']; rim, mrim = grow(pool,.35), grow(mir,.28); plan = P['plan']; rnd = random.Random(11)
    flat('lawn',L,0,[pool,mir]); flat('paving',plan['deck'],.05,[rim]); n = len(plan['deck']); d = plan['deck']; ribbon('band',[*d,d[0]] if area(d) < 0 else [*d,d[0]][::-1],0,.05)
    flat('sett',plan['court'],.015); flat('paving',plan['path'],.045)
    way = [house_at(*p) for p in ((10.3,65.0),(14.7,65.0),(14.7,77.4),(10.3,77.4))]; slab('sett',way,-1.2,1.18,False,'stone'); flat('sett',way,.054)
    # the place before the entrance: a broad walk straight to the door, setts beside it, two raised beds
    F = P['arrival']; nz = lambda p,q: T0[1]+port(p,q)[0]*sin(TURN)-port(p,q)[1]*cos(TURN); nx = lambda p,q: T0[0]+port(p,q)[0]*cos(TURN)+port(p,q)[1]*sin(TURN); Q = 3.9
    far = lambda p: port(p,(F['z0']-nz(p,0))/(nz(0,1)-nz(0,0))); side = lambda x: port((x-nx(0,Q))/(nx(1,Q)-nx(0,Q)),Q); W = F['walk']
    parts = [('paving',[port(-W,Q),port(W,Q),far(W),far(-W)]),('sett',[port(W+.3,Q),side(F['x0']-.2),house_at(F['x0']-.2,F['z0']),far(W+.3)]),('sett',[port(-W-.3,Q),far(-W-.3),house_at(F['x1'],F['z0']),side(F['x1'])])]+[('band',[port(s*W,Q),port(s*(W+.3),Q),far(s*(W+.3)),far(s*W)]) for s in (-1,1)]
    slab('sett',[side(F['x0']-.2),house_at(F['x0']-.2,F['z0']),house_at(F['x1'],F['z0']),side(F['x1'])],-.5,.531,False,'stone')
    for m,l in parts: flat(m,l,.032)
    for e in P['bedEdges']:
        slab('stone',grow(e,-.12),-.1,.46,False); slab('band',e,.34,.11); flat('lawn',grow(e,-.26),.47); rim_ = grow(e,-.10); ribbon('bulb',[*rim_,rim_[0]][::-1],.27,.32)
        for x,y,_ in along([*grow(e,.12),grow(e,.12)[0]],1.1): light(x,y,.24,3.2,(255,178,102),.08)
    for q in P['palms'][-4:]: light(q['u']+.3,q['v']+.3,.75,9,(255,184,107),.25)
    n_ = F['beds'][0]; x, y = house_at(n_['x'],n_['z']-2.3); box('stone',x,y,.45,2.5,.30,.66,TURN); box('band',x,y,1.11,2.62,.38,.07,TURN); light(*house_at(n_['x'],n_['z']-3.1),.5,5,(255,190,120),.2)
    bord = [house_at(*p) for p in ((10.3,69.0),(14.7,65.0),(14.7,74.4),(10.3,75.4))]
    for a, b in ((1,2),): (x0,y0),(x1,y1) = bord[a], bord[b]; l = [(x0,y0),(x1,y1)]; q = offset(l,.16); k = [l[0],l[1],q[1],q[0]] if a == 0 else [l[0],l[1],*[(2*p[0]-r[0],2*p[1]-r[1]) for p,r in zip(l,q)][::-1]]; slab('band',k,-1.2,1.30,False)
    # the edge of the land: a cap of pale stone, a wall, and rock into the water
    ring = L if area(L) > 0 else L[::-1]; out = grow(ring,.18); k = len(ring)
    cap = [i for i in range(k) if not all(abs(T0[1]+p[0]*sin(TURN)-p[1]*cos(TURN)-76.6) < .01 and T0[0]+p[0]*cos(TURN)+p[1]*sin(TURN) > -4.9 for p in (ring[i],ring[(i+1)%k]))]; assert len(cap) == k-1   # none across the entrance
    put('band',[(x,y,.05) for x,y in ring]+[(x,y,.05) for x,y in out],[(i,i+k,(i+1)%k+k,(i+1)%k) for i in cap]); inn = grow(ring,-.22); put('band',[(x,y,.0) for x,y in inn]+[(x,y,.05) for x,y in inn]+[(x,y,.05) for x,y in ring],[t for i in cap for t in ((i,i+k,(i+1)%k+k,(i+1)%k),(i+k,i+2*k,(i+1)%k+2*k,(i+1)%k+k))])
    foot = grow(ring,.7); deep = grow(ring,1.9); put('stone',[(x,y,.05) for x,y in out]+[(x,y,-.7) for x,y in out],[(i,i+k,(i+1)%k+k,(i+1)%k) for i in cap]); put('rock',[(x,y,-.62) for x,y in out]+[(x,y,-.95) for x,y in foot]+[(x,y,-4.2) for x,y in deep],[t for i in range(k) for t in ((i,i+k,(i+1)%k+k,(i+1)%k),(i+k,i+2*k,(i+1)%k+2*k,(i+1)%k+k))],True)
    sea = [p for p in ring if p[1] > 14.5 and p[0] > 10 or p[0] > 33 or p[0] > 18 and p[1] < -20]
    sea.sort(key=lambda p: -atan2(p[1]+3,p[0]-14))
    for x,y,_ in along(sea,1.5,.4):
        d_ = Vector((x-14,y+3)).normalized()
        for j in range(2):
            r = .5+.85*rnd.random()**1.6; o = .5+j*1.35+rnd.random()*.5; ball(('rock','rock2')[rnd.random() < .4],x+d_.x*o+rnd.uniform(-.4,.4),y+d_.y*o+rnd.uniform(-.4,.4),-.95-.3*j+.3*rnd.random(),r,1,rnd.randrange(900),.75,True,(1,.8,.75),rnd.random()*6)
    # the basins
    for m, line, edge_, z0 in (('tile',pool,rim,-1.05),('dark',mir,mrim,-.28)):
        line = line if area(line) > 0 else line[::-1]; n = len(line)
        if m == 'tile':
            sheet_(m,line,z0)
            for (x,z_),x1 in zip(P['bath']['steps'],[q[0] for q in P['bath']['steps'][1:]]+[P['bath']['foot']]): box(m,(x+x1)/2,18.22,z0,x1-x,3.2,z_-z0,0,False)
        put(m,[(x,y,z0 if m == 'tile' else -.5) for x,y in line]+[(x,y,.13) for x,y in line],[((i+1)%n,i,i+n,(i+1)%n+n) for i in range(n)]); e = grow(line,.35 if m == 'tile' else .28)
        # towards the sea the rim lies just under the water, which runs over it to the brink
        low_ = lambda p: .075 if m == 'tile' and p[1] > 18.6 and p[0] > 8.9 else .13
        put('band' if m == 'tile' else 'dark',[(x,y,low_((x,y))) for x,y in line]+[(x,y,low_(p)) for (x,y),p in zip(e,line)]+[(x,y,-.05) for x,y in e],[t for i in range(n) for t in ((i,i+n,(i+1)%n+n,(i+1)%n),(i+n,i+2*n,(i+1)%n+2*n,(i+1)%n+n))])
    # the wood behind the house
    hills = ((4,124,30,17,8.5),(-24,127,20,15,7.5),(27,128,20,11,5.6),(0,142,46,20,12))
    hz = lambda x,z: max(h*sqrt(max(0,1-((x-a)/rx)**2-((z-b)/rz)**2))-1. for a,b,rx,rz,h in hills)
    for a,b,rx,rz,h in hills:
        nn = 20; v = []
        for k in range(6):
            t = pi/2*k/5
            for i in range(nn): w = tau*i/nn; x, y = house_at(a+rx*cos(w)*cos(t),b+rz*sin(w)*cos(t)); v.append((x,y,h*sin(t)-1.02))
        fs = [(k*nn+(i+1)%nn,k*nn+i,(k+1)*nn+i,(k+1)*nn+(i+1)%nn) for k in range(4) for i in range(nn)]+[(4*nn+(i+1)%nn,4*nn+i,5*nn+i) for i in range(nn)]; put('hill',v,fs,True)
    done = 0; tries = 0; spots = []
    while done < 86 and tries < 4000:
        tries += 1; x, z = rnd.uniform(-40,44), rnd.uniform(108,150); h = hz(x,z); u, v = house_at(x,z)
        if h < .1 or v > -16.5 or any((x-a)**2+(z-b)**2 < 13 for a,b in spots): continue
        spots.append((x,z)); done += 1; r = 1.7+1.2*rnd.random(); tone = 'wood%d'%rnd.randrange(3); ball(tone,u,v,h+r*.95,r,2 if z < 118 else 1,rnd.randrange(900),.62,False,(1,1,.92),rnd.random()*6); w = rnd.random()*6; ball(tone,u+r*.75*cos(w),v+r*.75*sin(w),h+r*.55,r*.62,1,rnd.randrange(900),.5,False,(1,1,.9),w); box('bark',u,v,h-.4,.24,.24,r*.8,0,False)

# ---------------------------------------------------------------- plants: a few kinds the page sets many times
def leaves(name, mats, count, rx, rz, size, seed, droop=0, up=0):
    """A clump of leaves; every leaf is a folded kite whose normals look out of the clump, so it is shaded as a soft whole."""
    rnd = random.Random(seed); v, f, n, mi = [], [], [], []
    for i in range(count):
        a, q = i*2.39996, 1-2*(i+.5)/count; c = sqrt(1-q*q); r = .6+.4*rnd.random(); p = Vector((rx*r*c*cos(a),rx*r*c*sin(a),rz*r*q-droop*c*r)); d = (Vector((c*cos(a),c*sin(a),q*.6+up-droop))+Vector((rnd.uniform(-.5,.5),rnd.uniform(-.5,.5),rnd.uniform(-.3,.5)))).normalized(); e = d.cross(Vector((rnd.uniform(-1,1),rnd.uniform(-1,1),1.2))).normalized(); s = size*(.75+.5*rnd.random()); o = len(v)
        w = Vector((c*cos(a),c*sin(a),max(q,-.2)+.55)).normalized(); v += [p,p+d*s*.5+e*s*.3,p+d*s,p+d*s*.5-e*s*.3]; n += [w]*4; f += [(o,o+1,o+2),(o,o+2,o+3)]; mi += [i%len(mats)]*2
    return clump(name,mats,v,f,n,mi)
def clump(name, mats, v, f, n, mi):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v],[],f)
    for m in mats: me.materials.append(material(m))
    me.polygons.foreach_set('material_index',mi); me.polygons.foreach_set('use_smooth',[True]*len(f)); me.normals_split_custom_set_from_vertices([tuple(p) for p in n]); me.update()
    o = bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def blades(name, mats, count, h, wide, seed):
    rnd = random.Random(seed); v, f, n, mi = [], [], [], []
    for i in range(count):
        a = i*2.39996; l = h*(.7+.5*rnd.random()); b = wide*(.4+.8*rnd.random()); x, y = .09*cos(a), .09*sin(a); w = .025; o = len(v); v += [Vector((x-w*sin(a),y+w*cos(a),0)),Vector((x+w*sin(a),y-w*cos(a),0)),Vector((x+b*.45*cos(a),y+b*.45*sin(a),l*.78)),Vector((x+b*cos(a),y+b*sin(a),l))]; n += [Vector((cos(a)*.5,sin(a)*.5,.8)).normalized()]*4; f += [(o,o+1,o+2),(o+2,o+3,o)]; mi += [i%len(mats)]*2
    return clump(name,mats,v,f,n,mi)
# The plants in the troughs of the terraces. x runs along the trough, y = 0 is the outer face of its front wall, z = 0 the
# floor of the terrace: the front is .10 thick and .46 high, the earth lies at .40, the glass of the rail stands at -.74.
def clear_of_trough(p):
    x, y, z = p
    if y > 0: return y > .032
    return y > -.615 and (z > .482 or -.60 < y < -.118)
def whole_leaf(q):
    """Do all of the two triangles of a leaf stay out of the walls and the glass?"""
    return all(clear_of_trough(a.lerp(b,s).lerp(c,t)) for a,b,c in ((q[0],q[1],q[2]),(q[0],q[2],q[3])) for s in (0,.25,.5,.75,1) for t in (0,.25,.5,.75,1))
def trough(name, mats, seed, strands, mound, size):
    """A mound of leaves, and strands which climb over the rim and hang before the wall."""
    rnd = random.Random(seed); v, f, n, mi = [], [], [], []
    def leaf(p, d, out, s, tries=90):
        for k in range(tries):
            j = .25+.75*k/tries; a = (d+Vector((rnd.uniform(-j,j),rnd.uniform(-j,j),rnd.uniform(-j,j)))).normalized(); e = a.cross(out+Vector((rnd.uniform(-.5,.5),rnd.uniform(-.5,.5),rnd.uniform(-.5,.5)))).normalized()
            q = [p,p+a*s*.5+e*s*.31,p+a*s,p+a*s*.5-e*s*.31]
            if abs(q[2].x) < .36 and whole_leaf(q):
                o = len(v); v.extend(q); n.extend([(out+a*.25).normalized()]*4); f.extend([(o,o+1,o+2),(o,o+2,o+3)]); mi.extend([rnd.randrange(len(mats))]*2); return
    for x0, drop, lean in strands:
        path = [(x0*.7,-.26,.47),(x0*.85,-.13,.56),(x0,-.02,.575),(x0+.02*lean,.075,.50),(x0+.3*lean,.085,.46-drop*.5),(x0+lean,.075,.46-drop)]; path = [Vector(p) for p in path]
        length = sum((b-a).length for a,b in zip(path,path[1:])); k = max(4,round(length/(size*.54)))
        for i in range(k):
            d = length*(i+.3)/k; t_ = (i+.3)/k
            for a,b in zip(path,path[1:]):
                l = (b-a).length
                if d <= l: break
                d -= l
            p = a.lerp(b,min(1,d/l)); hang = p.y > .03; side = (-1,1)[i%2]
            leaf(p, Vector((side*.75,.12,-.75)) if hang else Vector((side*.7,.35,.35)), Vector((side*.15,1,.45)).normalized() if hang else Vector((0,.35,1)).normalized(), size*(1.15-.35*t_)*rnd.uniform(.85,1.2))
    for i in range(mound):
        a = i*2.39996; r = sqrt((i+.5)/mound); p = Vector((.27*r*cos(a),-.35+.15*r*sin(a),.47+.10*(1-r*r)+.03*rnd.random())); leaf(p, Vector((cos(a)*r,sin(a)*r*.6+.15,.75)), Vector((cos(a)*.4*r,.2+.3*r*sin(a),1)).normalized(), size*rnd.uniform(.9,1.25))
    return clump(name,mats,v,f,n,mi)
def hedge(name, mats, count, seed):
    """A low bush that is as narrow as its trough and leans a little over the front."""
    rnd = random.Random(seed); v, f, n, mi = [], [], [], []; i = 0
    while len(mi) < count*2 and i < count*40:
        a = i*2.39996; q = ((i*.618)%1)**.8; i += 1; c = sqrt(1-q*q); r = .55+.45*rnd.random(); w = Vector((c*cos(a),c*sin(a),q+.35)).normalized(); p = Vector((.27*r*c*cos(a),-.33+.20*r*c*sin(a),.48+.36*r*q)); d = (w+Vector((rnd.uniform(-.5,.5),rnd.uniform(-.3,.5),rnd.uniform(-.1,.6)))).normalized(); e = d.cross(Vector((rnd.uniform(-1,1),rnd.uniform(-1,1),1.2))).normalized(); s = .22*(.75+.5*rnd.random()); l = [p,p+d*s*.5+e*s*.3,p+d*s,p+d*s*.5-e*s*.3]
        if abs(l[2].x) < .40 and whole_leaf(l): o = len(v); v += l; n += [w]*4; f += [(o,o+1,o+2),(o,o+2,o+3)]; mi += [rnd.randrange(len(mats))]*2
    return clump(name,mats,v,f,n,mi)
def reed(name, mats, count, h, seed):
    rnd = random.Random(seed); v, f, n, mi = [], [], [], []; i = 0
    while len(mi) < count*2 and i < count*40:
        a = i*2.39996; i += 1; l = h*(.7+.5*rnd.random()); b = .36*(.4+.8*rnd.random()); w = .024; c, s = cos(a), sin(a); x, y, z = .09*c, -.35+.07*s, .41; q = [Vector((x-w*s,y+w*c,z)),Vector((x+w*s,y-w*c,z)),Vector((x+b*.45*c,y+b*.45*s,z+l*.78)),Vector((x+b*c,y+b*s,z+l))]
        if abs(q[3].x) < .42 and whole_leaf([q[0],q[1],q[2],q[3]]): o = len(v); v += q; n += [Vector((c*.5,s*.5,.8)).normalized()]*4; f += [(o,o+1,o+2),(o+2,o+3,o)]; mi += [i%len(mats)]*2
    return clump(name,mats,v,f,n,mi)
def palm(name, h, lean, seed):
    rnd = random.Random(seed); v, f, n, mi = [], [], [], []; s, m = 7, 7
    for i in range(s+1):
        t = i/s; r = .18-.07*t+.08*(1-t)**6
        for k in range(m): d = Vector((cos(tau*k/m),sin(tau*k/m),0)); v.append(Vector((lean*t**1.8,0,h*t))+d*r); n.append(d)
    for i in range(s):
        for k in range(m): a, b, c, d = i*m+k, i*m+(k+1)%m, (i+1)*m+(k+1)%m, (i+1)*m+k; f += [(a,b,c),(a,c,d)]; mi += [0,0]
    for j in range(15):
        an = j*2.39996+rnd.random()*.3; up = 1.15-1.6*(j/15)+rnd.random()*.15; L = 2.5+.5*rnd.random(); ca_, sa_ = cos(an), sin(an); P_ = []
        for i in range(17): t = i/16; x = L*(t-.10*t*t)*(1-.18*abs(up)); P_.append((x,h+up*x*.72-.23*x*x*(.7+.4*j/15)))
        for i in range(16):
            (x,zz),(x2,z2) = P_[i],P_[i+1]; t = (i+.5)/16; w = .80*sin(pi*min(1,.12+t*.86))**.65
            for sd in (-1,1):
                o = len(v); lx = x+w*.62; dr = zz-w*(.26+.45*t)-.05*rnd.random(); x2 = x+(P_[i+1][0]-x)*.66; z2 = zz+(P_[i+1][1]-zz)*.66; v += [Vector((lean+x*ca_,x*sa_,zz)),Vector((lean+x2*ca_,x2*sa_,z2)),Vector((lean+lx*ca_-sd*w*sa_,lx*sa_+sd*w*ca_,dr))]; q = Vector((ca_*.35*(1-up)-sd*.35*sa_,sa_*.35*(1-up)+sd*.35*ca_,.85)).normalized(); n += [q]*3; f.append((o,o+1,o+2)); mi.append(1+j%2)
    return clump(name,['bark','palmleaf','palmleaf2'],v,f,n,mi)

def panes():
    """The clear glass: seen from both sides, drawn by a material of its own."""
    me = bpy.data.meshes.new('hotel-glass'); v, f = [], []
    for line, z0, z1 in GLASS: o, n = len(v), len(line); v += [(x,y,z0) for x,y in line]+[(x,y,z1) for x,y in line]; f += [(o+i+1,o+i,o+i+n,o+i+1+n) for i in range(n-1)]
    for r, z0, z1, x, y, n in ROUND: o = len(v); v += [(x+r*cos(tau*i/n),y+r*sin(tau*i/n),z) for z in (z0,z1) for i in range(n)]; f += [(o+i,o+(i+1)%n,o+(i+1)%n+n,o+i+n) for i in range(n)]
    put('band',v,f,False); return solid('hotel-glass')

# ---------------------------------------------------------------- all of it, its light, and the files
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.preferences.filepaths.save_version = 0
house(1); near = solid('hotel-house'); lamps_near = list(glows); yard(1); garden = solid('hotel-yard'); ground(); land_ = solid('hotel-land')
all_glows = list(glows); glass = panes()
glows.clear(); house(0); yard(0); low = solid('hotel-low')
plants = [leaves('hotel-trail',['leaf','leaf2','leaf3'],24,.36,.20,.24,1,.42),leaves('hotel-bloom',['leaf','bloom','leaf2','bloom2'],24,.36,.22,.22,2,.30),leaves('hotel-bush',['leaf2','leaf','olive'],34,.42,.34,.25,3,0,.4),blades('hotel-tuft',['grass','leaf3','leaf'],20,.7,.36,4),palm('hotel-palm',6.6,.7,5),palm('hotel-palm2',5.6,.35,6),
    trough('hotel-vine',['leaf','leaf2','leaf3'],11,[(-.25,.50,.05),(-.10,.74,-.04),(.07,.40,.05),(.22,.62,.03)],7,.19),trough('hotel-vineflower',['leaf','bloom','leaf2','bloom2'],12,[(-.24,.34,-.03),(-.07,.52,.06),(.10,.66,-.05),(.25,.30,.03)],9,.19),hedge('hotel-hedge',['leaf2','leaf','olive'],28,13),reed('hotel-reed',['grass','leaf3','leaf'],22,.72,14)]
if 'plants' in sys.argv:   # only the plants: they need no baked light
    for o in plants: export(o, o.name)
    sys.exit()
for o in plants: o.hide_render = True
cells = {'hotel-house': 3.6, 'hotel-yard': 1.6, 'hotel-land': 4.5, 'hotel-low': 7.0}
def tally(o):
    r = {}
    for p in o.data.polygons: k = o.data.materials[p.material_index].name; r[k] = r.get(k,0)+len(p.vertices)-2
    return sorted(r.items(), key=lambda x: -x[1])[:14]
SLIM = {'room','roomdim','bronze','brass','bulb','cove','teak','sheer','domegold','cushion','linen','ceil','pane','panedim','soil','dark'}
def grain(o, cell):
    """Smaller fields where light has to change along a surface; what is slim keeps its few corners."""
    bm = bmesh.new(); bm.from_mesh(o.data); slim = {i for i,m in enumerate(o.data.materials) if m.name in SLIM}
    for _ in range(6):
        long = [e for e in bm.edges if e.calc_length() > cell and any(f.material_index not in slim and f.calc_area()/e.calc_length() > min(.45,cell*.3) for f in e.link_faces)]
        if not long: break
        bmesh.ops.subdivide_edges(bm, edges=long, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bm.to_mesh(o.data); bm.free(); o.data.update()
for o in (near,garden,land_,low):
    if 'look' in sys.argv: print('RAW', o.name, tally(o))
    grain(o, cells[o.name])
    if 'look' in sys.argv: print('CUT', o.name, tally(o))
glass.hide_render = True
count = lambda o: sum(len(p.vertices)-2 for p in o.data.polygons)
print('TRIANGLES', {o.name: count(o) for o in (near,garden,land_,low,glass,*plants)}, 'lamps', len(all_glows))
for x,y,z,e,c_,s in all_glows:
    li = bpy.data.lights.new('Lamp','POINT'); li.energy = e; li.color = [((n/255+.055)/1.055)**2.4 for n in c_]; li.shadow_soft_size = s; o = bpy.data.objects.new('Lamp',li); o.location = (x,y,z); bpy.context.scene.collection.objects.link(o); lamps.append((o,'house'))
for tilt_, turn_, e in ((0,0,2.0),(1.05,0,.5),(1.05,tau/3,.5),(1.05,2*tau/3,.5)):   # the open sky: brightest overhead
    li = bpy.data.lights.new('Sky','SUN'); li.energy = e; li.angle = 2.6; o = bpy.data.objects.new('Sky',li); o.rotation_euler = (tilt_,0,turn_); bpy.context.scene.collection.objects.link(o); lamps.append((o,'screen'))
me = bpy.data.meshes.new('Sea'); me.from_pydata([(-160,-160,-.9),(160,-160,-.9),(160,160,-.9),(-160,160,-.9)],[],[(0,1,2,3)]); finishes['sea'] = ('4f8f9f',0,.9,0); me.materials.append(material('sea')); sea_ = bpy.data.objects.new('Sea',me); bpy.context.scene.collection.objects.link(sea_)
sheets = []
for m,z,v,f in flats: put(m,v,f); o = solid('hotel-land'); grain(o,2.6); sheets.append((o,z))
low.hide_render = True
if 'look' in sys.argv:
    folder = Path(sys.argv[-1])
    for k, (eye, to, kind) in enumerate([((21,7.2,-16.5-14),(10.5,7.4,0),'screen'),((36,14,-40),(12,6,4),'screen'),((21,2.0,-21),(10.5,6.4,0),'house'),((-3,1.6,-24),(-3,5,-6),'house')]): look(folder/('hotel-%d.jpg'%k), eye, to, set_=kind, samples=32)
    sys.exit()
n = 48 if FAST else 256
LAMP, SKY = 1.6, 1.0
for o,z in sheets: o.location.z = z; bpy.context.view_layer.update()
for o in (near,garden,land_): bake(o, None, n, LAMP, SKY)
for o,z in sheets: o.hide_render = True; o.location.z = 0
for o,z in sheets:   # one at a time, just above whatever else lies there; the house keeps its shadow on it
    me = o.data; lift = .16; me.vertices.foreach_set('co',[c for q in me.vertices for c in (q.co.x,q.co.y,lift)]); me.update(); bpy.context.view_layer.update(); bake(o, None, n, LAMP, SKY); me.vertices.foreach_set('co',[c for q in me.vertices for c in (q.co.x,q.co.y,z)]); me.update()
land_ = join('hotel-land',[land_,*[o for o,z in sheets]])
for o in (near,garden): o.hide_render = True
low.hide_render = False; bake(low, None, n, LAMP, SKY); low.hide_render = False
for o in (near,garden,land_,low,glass,*plants): o.hide_render = False; export(o, o.name)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'hotel.blend'), compress=True)
