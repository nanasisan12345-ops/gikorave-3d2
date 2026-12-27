"""The little film before the films: 上映前のおねがい. A small picture house, its audience, the cat who shows
people to their seats, and one with a cloth round his head and a camera in his popcorn. Every limb is a
part of its own that turns about its joint; src/manners.js moves them by the clock.
Run: blender -b --factory-startup --python tools/blender/manners.py [-- look <folder>]"""
import sys, math
from math import exp
from pathlib import Path
exec((Path(__file__).parent/'litroom.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'skin': ('fffaf2',0,.82,0), 'blushy': ('ff9fa3',0,.85,.06), 'bag': ('3f8f9f',0,.8,0), 'bagline': ('2c6d7c',0,.8,0), 'inner': ('f7b6b4',0,.8,.05), 'nose': ('e88a94',0,.5,.05), 'ink': ('231a1e',0,.2,0), 'glint': ('ffffff',0,.3,.8), 'tongue': ('e2636c',0,.6,0), 'mouth': ('5a1420',0,.7,0), 'tooth': ('fffdf4',0,.4,0), 'eyewhite': ('ffffff',0,.35,.15),
    'orange': ('e08a3a',0,.8,0), 'dark': ('3b2f33',0,.8,0),
    'coat': ('a51f2b',0,.7,0), 'coatdark': ('7a1420',0,.72,0), 'gold': ('e8b148',1,.32,0), 'cap': ('a51f2b',0,.65,0), 'black': ('17151a',0,.4,0), 'bow': ('1b1a22',0,.5,0), 'cuff': ('f8f4ea',0,.8,0),
    'furo': ('2f7d4f',0,.86,0), 'karakusa': ('f2f4e6',0,.86,0), 'stripe': ('2c3350',0,.82,0), 'stripewhite': ('eceaf0',0,.82,0),
    'steel': ('b9bfc7',1,.3,0), 'glass': ('274a78',0,.08,.1), 'red': ('d22f34',0,.6,0), 'paper': ('fbf5e6',0,.75,0), 'corn': ('fff0bf',0,.8,0), 'cornpale': ('ffe08a',0,.8,0), 'screen': ('bfe4ff',0,.3,1), 'lamp': ('fff1c4',0,.3,1), 'bang': ('ffd23e',0,.4,.5), 'sweat': ('8fd4ff',0,.12,.25), 'bubble': ('ffffff',0,.6,.35), 'squiggle': ('5a5f78',0,.6,.1),
    'velvet': ('c8313c',0,.85,0), 'velvetdark': ('9c222d',0,.86,0), 'wood': ('7a4a2c',0,.5,0), 'wooddark': ('54301c',0,.52,0), 'iron': ('2b2a30',.6,.45,0), 'net': ('f4f1e6',0,.8,0), 'cane': ('c99a55',0,.6,0),
    'carpet': ('6a2130',0,.96,0), 'runner': ('b23a40',0,.95,0), 'wall': ('8c4a48',0,.93,0), 'panel': ('a2605a',0,.93,0), 'plaster': ('d9b98e',0,.9,0), 'trim': ('d8a24a',.3,.5,0), 'ceiling': ('5a3a44',0,.95,0), 'door': ('8a3a2a',0,.5,0), 'exit': ('2fd08a',0,.4,1), 'shade': ('ffe2a8',0,.4,1), 'curtain': ('b3212f',0,.86,0),
})
parts = {}


def piece(name): begin(name); parts[name] = group


HX, HU, HD, HZ = .365, .305, .262, .315  # half the head: wide, up, down, deep


def head(x, y, z, s=1.0):
    """The point of the head in the direction x, y, z (length one): a soft bun, widest at the cheeks."""
    w = 1+.055*exp(-((y+.36)/.40)**2)
    return (HX*x*w*s, (HU if y > 0 else HD)*y*s, HZ*z*s*(1+.03*exp(-((y+.4)/.3)**2)))


def on_face(x, y, out=0):
    """Where a small thing lies on the face, and how it is turned: (x, y, z), pitch, yaw."""
    v = y/(HU if y > 0 else HD); w = 1+.055*exp(-((v+.36)/.40)**2); u = x/(HX*w); q = sqrt(max(0,1-u*u-v*v)); z = HZ*q*(1+.03*exp(-((v+.4)/.3)**2))
    n = Vector((u/HX, v/(HU if y > 0 else HD), q/HZ)).normalized(); return (x+n.x*out, y+n.y*out, z+n.z*out), -math.asin(n.y), atan2(n.x, n.z)


def lay(x, y, out=0): p, a, b = on_face(x,y,out); return at(*p, a, b, 0)


def skin(f, name, mat, nu=36, nv=24, v0=0, v1=1, angle=3):
    """A closed or half ball around the axis z, shaped by f."""
    pts = []
    for j in range(nv+1):
        t = pi*(v0+(v1-v0)*j/nv)
        for i in range(nu): a = tau*i/nu; pts.append(f(sin(t)*cos(a), sin(t)*sin(a), cos(t)))
    fs = [(j*nu+i, (j+1)*nu+i, (j+1)*nu+(i+1)%nu, j*nu+(i+1)%nu) for j in range(nv) for i in range(nu)]
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in pts], [], fs); bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me); bm.free()
    return finish(me, name, mat, angle)


def limb(name, points, radii, mat, n=12):
    """A soft tube with round ends."""
    a, b = Vector(points[0]), Vector(points[-1]); P, R = [], []
    d0, d1 = (a-Vector(points[1])).normalized(), (b-Vector(points[-2])).normalized()
    for q in (.98,.8,.45): P.append(a+d0*radii[0]*q); R.append(radii[0]*sqrt(1-q*q))
    P += [Vector(p) for p in points]; R += list(radii)
    for q in (.45,.8,.98): P.append(b+d1*radii[-1]*q); R.append(radii[-1]*sqrt(1-q*q))
    o = pipe(name, P, R, mat, n=n); o.data.set_sharp_from_angle(angle=3); return o


def ear(n=16, inner=(14,8)):
    """Small, thick and round at the tip."""
    ring = [(.112,-.05),(.106,0),(.092,.045),(.074,.085),(.052,.118),(.026,.138),(0,.144)]; v = []
    for r, h in ring: v += [(r*cos(tau*i/n), h, .55*r*sin(tau*i/n)) for i in range(n)]
    mesh('Ear', v, [(j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i) for j in range(len(ring)-1) for i in range(n)], 'skin', 3)
    ball('Inner', 0,.045,.034, .046, 'inner', .052, .016, seg=inner[0], rings=inner[1])


def blush():
    for s in (-1,1):
        with lay(s*.218,-.100,-.008): ball('Blush', 0,0,0, .046, 'blushy', .029, .011, seg=16, rings=8)


def nose():
    with lay(0,-.082,.001): ball('Nose', 0,0,0, .014, 'nose', .0095, .009, seg=12, rings=7)


belly = [(0,-.030),(.070,-.028),(.122,-.008),(.147,.040),(.148,.092),(.134,.150),(.112,.200),(.088,.240),(0,.262)]
def rad(y): return next(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]) for a, b in zip(belly, belly[1:]) if a[1] <= y <= b[1])


def torso(name, mat, s=1.0, y0=-.03, y1=.262, n=24):
    prof = [(r*s+(0 if s == 1 else .004), y) for r, y in belly if y0-.02 <= y <= y1+.02]
    o = lathe(name, spline(prof, 3, False), mat, n, angle=3, cap=False); o.data.transform(C@Matrix.Diagonal((1,1,.90,1))@C.inverted()); return o


# ---------------------------------------------------------------- the cat
piece('head'); skin(head, 'Head', 'skin'); nose(); blush()
piece('ear'); ear()
piece('body'); torso('Body', 'skin')
piece('arm'); limb('Arm', [(0,0,0),(.004,-.050,.004),(.006,-.095,.010)], [.044,.044,.047], 'skin', 14)
piece('leg'); limb('Leg', [(0,.02,0),(0,-.040,.004)], [.062,.058], 'skin', 14); ball('Foot', 0,-.060,.018, .062, 'skin', .040, .078, seg=16, rings=10)
piece('tail'); limb('Tail', spline([(0,0,0),(.0,.00,-.09),(.02,.06,-.165),(.03,.15,-.175),(.01,.225,-.13)], 4, False), [.034-.0004*i for i in range(17)], 'skin', 10)
piece('patch')  # calico
for (x,y,z), a, mat in (((.60,.66,.45), .46, 'orange'), ((-.74,.46,-.20), .58, 'dark'), ((.1,.5,-.86), .45, 'orange')):
    d = Vector((x,y,z)).normalized(); u = d.orthogonal().normalized(); w_ = d.cross(u); n = 24; v = []
    for j in range(7):
        for i in range(n): r = a*(j/6)*(1+.10*sin(3*tau*i/n+x*9)); q = (d*cos(r)+(u*cos(tau*i/n)+w_*sin(tau*i/n))*sin(r)).normalized(); v.append(head(*q, 1.006))
    mesh('Patch', v, [(j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i) for j in range(6) for i in range(n)], mat, 3)

# eyes and mouths: each lies on the face with its middle at the origin
piece('eye'); ball('Eye', 0,0,0, .043, 'ink', .056, .015, seg=22, rings=12); ball('Glint', -.012,.021,.0115, .0155, 'glint', .018, .006, seg=12, rings=7); ball('Glint', .014,-.022,.011, .0075, 'glint', .008, .005, seg=8, rings=5)
piece('arc'); limb('Arc', [(.046*cos(pi*i/12), .032*sin(pi*i/12)-.012, .003) for i in range(13)], [.0075]*13, 'ink', 8)
piece('wide'); ball('White', 0,0,-.004, .062, 'eyewhite', .068, .014, seg=22, rings=10); pipe('Rim', [(.062*cos(tau*i/24),.068*sin(tau*i/24),.0) for i in range(24)], .0055, 'ink', True, 6); ball('Pupil', 0,0,.009, .025, 'ink', .029, .008, seg=14, rings=7); ball('Wide glint', -.008,.011,.016, .008, 'glint', .009, .003, seg=8, rings=5)
piece('brow'); limb('Brow', [(-.030,0,0),(0,.007,.002),(.030,0,0)], [.0055,.008,.0055], 'ink', 7)
piece('smile'); [limb('W', [(s*.0165+.0165*cos(pi+pi*i/8), .015*sin(pi+pi*i/8)+.004, .001) for i in range(9)], [.0036]*9, 'ink', 6) for s in (-1,1)]
piece('shout')  # open, round below: a happy mouth
m_ = [(.036*cos(pi+pi*i/12), .046*sin(pi+pi*i/12)+.012) for i in range(13)]+[(.018,.020),(0,.012),(-.018,.020)]
plate('Mouth', [m_], .008, 'mouth', .003, 1, -.003); ball('Tongue', 0,-.020,.004, .019, 'tongue', .012, .005, seg=12, rings=7); pipe('Lip', [(x,y,.004) for x,y in m_], .0034, 'ink', True, 6)
piece('grit'); rbox('Teeth', 0,0,0, .074,.028,.014, 'tooth', .006, 2); [rbox('Gap', x,0,.006, .003,.026,.004, 'ink', 0) for x in (-.018,0,.018)]; pipe('Lip', [(x,y,.004) for x,y in rounded(.076,.030,.010)], .0036, 'ink', True, 6)

# one who only watches: everything in one piece, sitting
eyes_at, mouth_at, ears_at = (.128,-.030), (0,-.118), (.205,.205,-.01,.34)
piece('sitter')
with at(0,.470,0):
    skin(head, 'Head', 'skin', 24, 14); nose(); blush()
    for s in (-1,1):
        with at(s*ears_at[0],ears_at[1],ears_at[2],0,0,-s*ears_at[3]): ear(10,(8,5))
        with lay(s*eyes_at[0],eyes_at[1]): ball('Eye', 0,0,0, .043, 'ink', .056, .015, seg=12, rings=6); ball('Glint', -.012,.021,.0115, .0155, 'glint', .018, .006, seg=6, rings=4); ball('Glint', .014,-.022,.011, .0075, 'glint', .008, .005, seg=6, rings=4)
        with lay(*mouth_at): limb('W', [(s*.0165+.0165*cos(pi+pi*i/5), .015*sin(pi+pi*i/5)+.004, .001) for i in range(6)], [.0042]*6, 'ink', 4)
for s in (-1,1):
    with at(s*.120,.185,.03,-.75,0,s*.12): limb('Arm', [(0,0,0),(.004,-.05,.004),(.006,-.095,.010)], [.044,.044,.047], 'skin', 8)
    with at(s*.072,.030,.07,-1.35,0,0): limb('Leg', [(0,.02,0),(0,-.040,.004)], [.062,.058], 'skin', 8); ball('Foot', 0,-.060,.018, .062, 'skin', .040, .078, seg=10, rings=6)
torso('Body', 'skin', n=16)

# ---------------------------------------------------------------- the usher
piece('cap')
with at(0,.272,.035,.16,0,-.10):
    lathe('Cap', [(.112,-.02),(.117,.0),(.120,.075),(.113,.087),(0,.092)], 'cap', 28); lathe('Cap band', [(.121,-.004),(.124,.0),(.124,.026),(.121,.030)], 'gold', 28, cap=False); ball('Cap button', 0,.096,0, .016, 'gold', seg=10, rings=6)
    plate('Cap badge', [star(0,.050,.028)], .010, 'gold', .003, 1, .116)
piece('coat'); torso('Coat', 'coat', 1.05, .0, .235)
for y in (.065,.125,.180):
    for s in (-1,1): x = s*.032; ball('Button', x,y,sqrt((rad(y)*1.05+.004)**2-x*x)*.90, .0115, 'gold', .0115, .007, seg=10, rings=6)
pipe('Coat hem', [((rad(.004)*1.05+.006)*sin(tau*i/28),.004,(rad(.004)*1.05+.006)*.90*cos(tau*i/28)) for i in range(28)], .008, 'gold', True, 6)
for s in (-1,1): ball('Bow', s*.036,.212,.122, .034, 'bow', .024, .015, seg=12, rings=8)
ball('Bow knot', 0,.212,.128, .013, 'bow', seg=8, rings=6)
piece('sleeve'); limb('Sleeve', [(0,0,0),(.004,-.050,.004)], [.051,.052], 'coat', 14); pipe('Cuff', [(.004+.050*cos(tau*i/16),-.070,.006+.050*sin(tau*i/16)) for i in range(16)], .0085, 'gold', True, 6)
piece('torch'); pipe('Torch', [(0,0,-.08),(0,0,.05)], .022, 'black', n=14); pipe('Torch head', [(0,0,.05),(0,0,.072),(0,0,.105)], [.024,.038,.042], 'steel', n=18); pipe('Torch glass', [(0,0,.102),(0,0,.108)], .036, 'lamp', n=18); pipe('Torch ring', [(0,0,-.045),(0,0,-.03)], .025, 'steel', n=14)

# ---------------------------------------------------------------- the one with the cloth
piece('hood')
open_at = .315
def cloth(x, y, z, s=1.0, out=0):
    p = Vector(head(x,y,z,1.04*s)); d = Vector((x,y,z)); lump = sum(exp(-((x-q*.56)**2+(y-.80)**2+(z+.04)**2)/.05) for q in (-1,1))
    return p+d*(.062*lump+out)
skin(cloth, 'Hood', 'furo', 48, 26, open_at, 1.0)
pipe('Hood rim', [cloth(sin(pi*open_at)*cos(a), sin(pi*open_at)*sin(a), cos(pi*open_at)) for a in (tau*i/52 for i in range(52))], .012, 'furo', True, 8)
def curl(d, r, turn, way):  # 唐草: a spiral and its stem on the cloth
    d = Vector(d).normalized(); u = d.orthogonal().normalized(); w_ = d.cross(u); P = []
    put = lambda q, a: P.append(cloth(*(d*cos(q)+(u*cos(a)+w_*sin(a))*sin(q)).normalized(), 1, .0035))
    for i in range(26): t = i/25; put(r*(.10+.90*t), turn+way*(1-t)*6.4)
    for i in range(1,6): put(r*(1+.22*i), turn-way*.13*i)
    pipe('Karakusa', P, .0062, 'karakusa', n=5)
for i,(d,r) in enumerate((((0,.95,.22),.19),((.48,.86,.20),.15),((-.48,.86,.20),.15),((.94,.22,.0),.22),((-.94,.22,.0),.22),((.88,-.38,-.10),.18),((-.88,-.38,-.10),.18),((0,.75,-.66),.23),((.55,.22,-.80),.23),((-.55,.22,-.80),.23),((0,-.20,-1),.22),((.55,-.55,-.62),.18),((-.55,-.55,-.62),.18),((.72,.66,-.30),.16),((-.72,.66,-.30),.16))): curl(d, r, i*1.7, 1 if i%2 else -1)
with at(0,-.243,.205):
    ball('Knot', 0,0,0, .026, 'furo', .022, .022, seg=12, rings=8)
    for s in (-1,1):
        with at(s*.012,-.004,.004,0,0,s*1.05): limb('Knot end', [(0,0,0),(0,-.040,.006),(0,-.075,.004)], [.012,.027,.018], 'furo', 10)
piece('shirt')
prof = spline([(r,y) for r,y in belly if -.01 < y < .245], 5, False)
for j in range(len(prof)-1):
    o = lathe('Shirt', [(prof[j][0]*1.035+.003,prof[j][1]),(prof[j+1][0]*1.035+.003,prof[j+1][1])], ('stripe','stripewhite')[(j//3)%2], 24, angle=3, cap=False); o.data.transform(C@Matrix.Diagonal((1,1,.90,1))@C.inverted())
piece('cuffs'); lathe('Shoulder', [(.0495,-.004),(.047,.018),(.034,.036),(0,.049)], 'stripe', 14, cap=False)
for j in range(4): y = -j*.018; pipe('Stripe', [(.001*j,y,.001*j),(.001*j+.001,y-.018,.001*j+.001)], .0495, ('stripe','stripewhite')[j%2], n=14, caps=False)

# ---------------------------------------------------------------- things
piece('box')  # popcorn; the origin is where it is held
n = 16; low, high_ = [], []
for i in range(n): c_, s_ = cos(tau*(i+.5)/n), sin(tau*(i+.5)/n); k_ = 1/max(abs(c_),abs(s_)); k_ = k_**.72; low.append((.070*c_*k_,-.11,.070*s_*k_)); high_.append((.100*c_*k_,.09+(.010 if i%2 else 0),.100*s_*k_))
for i in range(n): j = (i+1)%n; raw('Side', [low[j],low[i],high_[i],high_[j]], [(0,1,2,3)], ('red','paper')[i%2])
raw('Bottom', low, [tuple(range(n))], 'paper')
rnd = random.Random(5)
def kernel(x, y, z, s, m='corn'):
    for q in range(3): a = q*2.1+x*40; ball('Corn', x+.55*s*cos(a),y+.3*s*(q%2),z+.55*s*sin(a), s*.72, m, seg=7, rings=5)
for i in range(26):
    a, r = rnd.uniform(0,tau), .088*sqrt(rnd.random()); kernel(r*cos(a),.085+.040*(1-(r/.09)**2)+rnd.uniform(0,.012),r*sin(a),.020,('corn','cornpale')[i%3 == 0])
piece('kernel'); kernel(0,0,0,.026)
piece('lens'); pipe('Lens', [(0,0,-.05),(0,0,.045)], .034, 'black', n=18); pipe('Lens ring', [(0,0,.035),(0,0,.056)], .040, 'steel', n=18); ball('Lens glass', 0,0,.050, .031, 'glass', .031, .014, seg=14, rings=8); ball('Lens glint', -.010,.012,.062, .007, 'glint', .009, .003, seg=6, rings=4); rbox('Camera', 0,.0,-.075, .085,.07,.06, 'black', .010, 2)
piece('phone'); rbox('Phone', 0,0,0, .088,.155,.013, 'black', .010, 2); plate('Phone screen', [rounded(.076,.138,.008)], .003, 'screen', 0, 1, .006)
piece('bang'); limb('Bang', [(0,.09,0),(0,.20,0)], [.024,.044], 'bang', 14); ball('Bang dot', 0,.015,0, .032, 'bang', seg=14, rings=9)
piece('drop'); lathe('Drop', [(0,-.030),(.018,-.024),(.026,-.006),(.020,.018),(.008,.042),(0,.058)], 'sweat', 14, angle=3)
piece('bubble')
plate('Bubble', [spline([(-.17,0),(-.13,.10),(0,.135),(.13,.10),(.17,0),(.13,-.095),(.02,-.13),(-.03,-.20),(-.045,-.125),(-.13,-.095)], 3)], .035, 'bubble', .010, 2)
for y, w_ in ((.045,.105),(-.01,.09),(-.06,.06)): limb('Squiggle', [(-w_+2*w_*i/16, y+.014*sin(i*1.9), .042) for i in range(17)], [.007]*17, 'squiggle', 6)
piece('roll')  # a curtain wound round somebody
ring = []
for j in range(10): h_ = j/9*.80; ring.append((.215+.045*sin(h_*7+.5)+(.05 if j == 0 else 0), h_))
n = 40; v = [((r+.014*cos(i*pi*.62+j*.9))*sin(tau*i/n), h_, (r+.014*cos(i*pi*.62+j*.9))*cos(tau*i/n)) for j,(r,h_) in enumerate(ring) for i in range(n)]
raw('Roll', v, [(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(9) for i in range(n)], 'curtain', 2)
for h_ in (.22,.46): pipe('Cord', [(.262*sin(tau*i/28),h_+.02*sin(tau*i/28),.262*cos(tau*i/28)) for i in range(28)], .015, 'gold', True, 7)
for s in (-1,1): limb('Tassel', [(s*.05,.44,.27),(s*.09,.36,.285),(s*.10,.28,.28)], [.010,.018,.024], 'gold', 7)
piece('bean')
rings_ = [(.36,0),(.45,.09),(.475,.20),(.44,.33),(.35,.44),(.20,.52),(.06,.55),(0,.555)]
sack = lambda u, r, y: (r*(1+.03*cos(tau*u*6))*sin(tau*u), y, r*(1+.03*cos(tau*u*6))*cos(tau*u))
mesh('Bean', [sack(i/36,r,y) for r,y in rings_ for i in range(36)], [(j*36+i,j*36+(i+1)%36,(j+1)*36+(i+1)%36,(j+1)*36+i) for j in range(7) for i in range(36)], 'bag', 3)
for q in range(6): pipe('Bean seam', [Vector(sack((q+.5)/6,r,y))*1.006 for r,y in rings_[:-1]], .007, 'bagline', n=5)
ball('Bean top', 0,.555,0, .05, 'bagline', .02, seg=12, rings=6)
piece('net')
pipe('Hoop', [(.36*sin(tau*i/30),0,.36*cos(tau*i/30)) for i in range(30)], .018, 'cane', True, 7); limb('Stick', [(.36,0,0),(1.5,.10,0)], [.018,.022], 'cane', 8)
for i in range(16): a = tau*i/16; pipe('Mesh', [(.36*cos(q*half/7)**.6*sin(a),.62*sin(q*half/7),.36*cos(q*half/7)**.6*cos(a)) for q in range(8)], .0045, 'net', n=3)
for q in range(1,7): r, y = .36*cos(q*half/7)**.6, .62*sin(q*half/7); pipe('Mesh ring', [(r*sin(tau*i/22),y,r*cos(tau*i/22)) for i in range(22)], .0045, 'net', True, 3)
piece('seat')  # the origin on the floor under its middle, open towards +z
rbox('Seat', 0,.36,.03, .62,.13,.52, 'velvet', .055, 3); rbox('Pan', 0,.285,.02, .56,.05,.46, 'iron', .015, 1)
with at(0,.38,-.24,-.13,0,0): rbox('Back', 0,.31,0, .64,.66,.13, 'velvet', .060, 3); rbox('Back shell', 0,.30,-.075, .60,.62,.03, 'wood', .02, 1); [rbox('Channel', x,.31,.062, .008,.50,.012, 'velvetdark', 0) for x in (-.17,0,.17)]
for s in (-1,1): rbox('Arm', s*.375,.52,.0, .075,.05,.46, 'wood', .02, 2); rbox('Arm side', s*.375,.26,-.03, .045,.50,.32, 'wooddark', .012, 1); rbox('Foot', s*.375,.02,-.02, .09,.04,.42, 'iron', .01, 1)

# ---------------------------------------------------------------- the house: the audience looks towards +z
X, Bk, H = 4.3, -3.5, 3.9
steps = [(-9,-2.55,.60),(-2.55,-1.25,.40),(-1.25,.05,.20),(.05,6.5,0)]
piece('set')
for a, b, y in steps:
    a = max(a,Bk); sheet('Floor', (-X,y,b), (2*X,0,0), (0,0,a-b), 'carpet', .45); sheet('Runner', (-.40,y+.008,b), (.8,0,0), (0,0,a-b), 'runner', .3)
    for s in (-1,1): rbox('Runner edge', s*.42,y+.008,(a+b)/2, .035,.012,b-a-.02, 'trim', 0)
    if b < 6: raw('Riser', [(-X,y-.2,b),(X,y-.2,b),(X,y,b),(-X,y,b)], [(0,1,2,3)], 'wooddark'); rbox('Nosing', 0,y-.01,b-.02, 2*X,.03,.05, 'trim', .006, 1); [rbox('Step light', x,y-.10,b+.006, .10,.03,.012, 'lamp', 0) for x in (-.55,.55)]
hole = [(-.78,.6),(.78,.6),(.78,2.55),(-.78,2.55)]
plate('Back wall', [[(-X,1.55),(X,1.55),(X,H),(-X,H)],[(-.78,1.56),(.78,1.56),(.78,2.55),(-.78,2.55)]], .05, 'wall', 0, 1, Bk-.05)
for s in (-1,1): plate('Back dado', [[(s*.78,.6),(s*X,.6),(s*X,1.55),(s*.78,1.55)]], .05, 'wooddark', 0, 1, Bk-.05); rbox('Back cap', s*(X+.78)/2,1.55,Bk+.03, X-.78,.07,.09, 'trim', .012, 1)
pipe('Door frame', [(-.84,.6,Bk+.03),(-.84,2.62,Bk+.03),(.84,2.62,Bk+.03),(.84,.6,Bk+.03)], .07, 'wood', n=6)
sheet('Beyond', (-1.2,.6,Bk-1.3), (2.4,0,0), (0,2.2,0), 'shade', .6); sheet('Beyond floor', (-1.2,.6,Bk), (2.4,0,0), (0,0,-1.3), 'runner', .5)
rbox('Exit', 0,2.86,Bk+.05, .56,.20,.07, 'black', .015, 1); words('出口', 0,2.86,Bk+.09, .14, .01, 'exit', 0)
for s in (-1,1):
    for x in (1.75,3.35):
        plate('Panel', [rounded(1.05,1.55,.06,s*x,2.62,3),rounded(.93,1.43,.05,s*x,2.62,3)], .045, 'trim', .010, 1, Bk); plate('Panel cloth', [rounded(.95,1.45,.05,s*x,2.62,3)], .015, 'panel', 0, 1, Bk)
    o = (-X,0,6.5) if s < 0 else (X,0,Bk)
    sheet('Side wall', (o[0],1.55,o[2]), (0,0,(Bk-6.5) if s < 0 else (6.5-Bk)), (0,H-1.55,0), 'wall', .4); sheet('Side dado', o, (0,0,(Bk-6.5) if s < 0 else (6.5-Bk)), (0,1.55,0), 'wooddark', .6)
    rbox('Side cap', s*(X-.03),1.55,1.5, .09,.07,10, 'trim', .012, 1)
    for z in (-2.2,-.2,1.8,3.8):
        with at(s*X,2.55,z,0,-s*half,0):
            plate('Panel', [rounded(1.45,1.55,.06,0,.07,3),rounded(1.33,1.43,.05,0,.07,3)], .045, 'trim', .010, 1); plate('Panel cloth', [rounded(1.35,1.45,.05,0,.07,3)], .015, 'panel', 0, 1)
    for z in (-1.2,.8,2.8):
        with at(s*X,2.35,z,0,-s*half,0):
            plate('Lamp plate', [oval(0,0,.07,.13,14)], .03, 'trim', .008, 1); pipe('Lamp arm', [(0,-.02,.03),(0,-.09,.12),(0,-.02,.18)], .016, 'trim', n=6); lathe('Shade', [(.045,0),(.10,.06),(.125,.18),(.12,.19)], 'shade', 14, z=.18, cap=False); ball('Bulb', 0,.10,.18, .05, 'lamp', seg=8, rings=6)
        lamp('POINT', s*(X-.45),2.62,z, 26, 'ffb870', .10)
sheet('Ceiling', (-X,H,Bk), (2*X,0,0), (0,0,10), 'ceiling', .8)
for z in (-2.4,.2,2.8): rbox('Beam', 0,H-.09,z, 2*X,.18,.26, 'wood', .02, 1)
for x in (-2.2,2.2): rbox('Beam long', x,H-.06,1.5, .18,.12,10, 'wood', .02, 1)
lamp('AREA', 0,H-.3,.6, 70, 'ffcf9a', 5, (0,0,.6), h=6); lamp('POINT', 0,1.9,Bk-.7, 26, 'ffd9a0', .3)
lamp('AREA', 0,2.1,6.2, 330, 'ffffff', 5.6, (0,.9,-1), 'screen', h=3.0)
piece('door'); rbox('Leaf', .375,.975,0, .74,1.93,.05, 'door', .012, 1); [rbox('Leaf panel', .375,y,.028, .52,h_,.018, 'velvetdark', .02, 1) for y, h_ in ((1.38,.78),(.48,.62))]; pipe('Leaf bar', [(.62,.80,.06),(.62,1.12,.06)], .018, 'gold', n=8); plate('Leaf window', [oval(.375,1.42,.17,.17,20),oval(.375,1.42,.13,.13,20)], .02, 'gold', .005, 1, .03); plate('Leaf glass', [oval(.375,1.42,.135,.135,20)], .01, 'shade', 0, 1, .032)

# ---------------------------------------------------------------- pictures to look at, or the files
done = {n: join('manner-'+n, list(g.objects)) for n, g in parts.items()}
if 'look' in sys.argv:
    out = Path(sys.argv[-1]); seen = set(done)
    def put(n, x=0, y=0, z=0, rx=0, ry=0, rz=0):
        o = bpy.data.objects.new('Copy', done[n].data); bpy.context.scene.collection.objects.link(o); o.matrix_world = C@Matrix.Translation((x,y,z))@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(rz,4,'Z')@C.inverted()
    def cat(x, z, y=0, kind=None, eye='eye', mouth='smile', arms=(.5,.5)):
        b = y+.10; hy = b+.470; put('body',x,b,z); put('head',x,hy,z)
        def lay_(n, u, v, out=0): p, a, w = on_face(u,v,out); put(n,x+p[0],hy+p[1],z+p[2],a,w)
        for i, s in enumerate((-1,1)):
            put('leg',x+s*.066,b,z); put('arm',x+s*.120,b+.185,z,-.15,0,s*arms[i]); lay_(eye,s*eyes_at[0],eyes_at[1])
            if kind != 'thief': put('ear',x+s*ears_at[0],hy+ears_at[1],z+ears_at[2],0,0,-s*ears_at[3])
            if kind == 'usher': put('sleeve',x+s*.120,b+.185,z,-.15,0,s*arms[i])
            if kind == 'thief': put('cuffs',x+s*.120,b+.185,z,-.15,0,s*arms[i])
        lay_(mouth,*mouth_at); put('tail',x,b+.05,z-.12)
        if kind == 'usher': put('cap',x,hy,z); put('coat',x,b,z)
        if kind == 'thief': put('hood',x,hy,z); put('shirt',x,b,z)
        if kind == 'calico': put('patch',x,hy,z)
    cat(-1.62,2.6,0,'calico','arc','shout',(2.6,2.6)); cat(-.80,2.6); cat(.02,2.6,0,'usher','eye','shout',(.5,2.5)); cat(.86,2.6,0,'thief','eye','smile'); cat(1.68,2.6,0,None,'wide','grit',(1.1,1.1))
    for z_, y_ in ((-1.9,.4),(-.6,.2),(.7,0)):
        for x in (.95,1.8,2.65,-.95,-1.8,-2.65): put('seat',x,y_,z_); (put('sitter',x,y_+.44,z_+.0) if (x*7+z_*3)%2 < 1.1 else None)
    put('door',-.76,.6,Bk); put('box',.98,.42,2.85)
    for n, o in done.items(): o.hide_render = n != 'set'
    for i, (eye, to, k) in enumerate((((0,.95,5.9),(0,.62,2),'both'),((1.7,.85,4.2),(.55,.55,2.6),'both'),((-.55,.72,4.05),(-.45,.58,2.6),'both'),((-.2,1.5,3.9),(-1.4,.75,.7),'both'))): look(out/('manners-'+'abcd'[i]+'.jpg'), eye, to, 40, (1000,563), k, 40)
    print('TRIS', {n: sum(len(p.vertices)-2 for p in o.data.polygons) for n, o in done.items()}); sys.exit()
refine(done['set'], .8); bake(done['set'], None, 384)
for o in done.values(): export(o, o.name)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'manners.blend'), compress=True)
print({n: sum(len(p.vertices)-2 for p in o.data.polygons) for n, o in done.items()})
