"""星空シネマ, the lobby: navy and gold like the front of the house, the popcorn stand, the great board
and five doors that have nothing in common but the wall. Measures from src/cinema-plan.js. Run:
blender -b --factory-startup --python tools/blender/cinema_lobby.py [-- look <folder>]"""
import sys
from pathlib import Path
exec((Path(__file__).parent/'litroom.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'marble': ('8d8796',0,1,0), 'dusk': ('4a5fb0',0,.3,.35), 'navy': ('2c4088',0,.72,0), 'navydeep': ('141d44',0,.6,0), 'cream': ('f0e2c4',0,.7,0), 'creamdark': ('cdb68e',0,.75,0), 'walnut': ('4b2520',0,.40,0), 'cherry': ('7a3a2c',0,.36,0),
    'brass': ('d9a34a',1,.28,0), 'aged': ('b98638',1,.40,0), 'iron': ('23212b',.5,.5,0), 'dark': ('0b0910',0,.9,0), 'bulb': ('ffe2a4',0,.3,1), 'opal': ('ffe9bd',0,.4,.35), 'case': ('fff0d0',0,.5,.35),
    'plush': ('a81d2b',0,.84,0), 'plushdark': ('7a1320',0,.88,0), 'drape': ('a01b28',0,.82,0), 'leather': ('8c1a26',0,.42,0), 'leaf': ('3f6a3c',0,.7,0), 'leaflight': ('5c8a48',0,.7,0),
    # The popcorn stand.
    'corn': ('fff0b8',0,.8,.35), 'cornlight': ('ffdf86',0,.8,.35), 'stripe': ('fff6e4',0,.5,0), 'cola': ('5a1c14',0,.2,0), 'melon': ('4bd07a',0,.15,.35), 'orangeade': ('ff9a3a',0,.15,.35), 'steel': ('cfd5db',1,.25,0),
    # Room 2, 3, 4, 5.
    'hull': ('2b3242',.8,.38,0), 'hulldark': ('141925',.7,.45,0), 'panel': ('59657d',.8,.34,0), 'cyan': ('4fc8ff',0,.3,1), 'cyandim': ('1f86d8',0,.3,.35),
    'tango': ('d9672f',0,.5,0), 'tangodark': ('b04c20',0,.55,0), 'teal': ('2f8f88',0,.6,0), 'yolk': ('eeb93a',0,.6,0), 'rose': ('d9637c',0,.6,0), 'milk': ('fff4e0',0,.6,0),
    'cedar': ('8a5a36',0,.6,0), 'cedardark': ('5c3a22',0,.62,0), 'paperlit': ('ffe6b8',0,.7,.35), 'kawara': ('4c5058',0,.48,0), 'kawaradark': ('363a42',0,.55,0), 'indigo': ('26406e',0,.9,0), 'wallearth': ('b99a6a',0,.95,0), 'lantern': ('ff9a50',0,.7,.35),
    'ebony': ('1f171c',0,.5,0), 'ebonylight': ('33262c',0,.5,0), 'gloom': ('4a4452',0,.9,0), 'gloomdark': ('35303d',0,.92,0), 'violet': ('b070ff',0,.3,1), 'web': ('b9b4c6',0,.8,0), 'catblack': ('0e0b12',0,.35,0), 'cateye': ('ffd84a',0,.3,1),
})
plan = plans['lobby']
X, Z, H, B = plan['w']/2, plan['d']/2, plan['high'], 7.5
parts = {}


def piece(name): begin(name); parts[name] = group


piece('room')
sheet('Floor', (-X,0,Z+B), (2*X,0,0), (0,0,-2*Z-B), 'marble', .5)
deep = .62  # how far the doors lie back in the wall
holes = {0: ('arch',1.02,1.95), 1: ('round',1.42,1.28), 2: ('arch',.86,1.72), 3: ('rect',1.32,2.35), 4: ('point',1.0,1.75)}


def opening(k, grow=0, n=14):
    kind, r, h = holes[k]; r += grow
    if kind == 'arch': return [(-r,0),(r,0)]+[(r*cos(pi*i/n), h+r*sin(pi*i/n)) for i in range(n+1)]
    if kind == 'round':
        a0 = -1.02; a = [a0+(pi-2*a0)*i/26 for i in range(27)]; b = (r)*cos(a0)
        return [(-b,0),(b,0)]+[(r*cos(t), h+r*sin(t)) for t in a if h+r*sin(t) > .04]
    if kind == 'rect': return [(-r,0),(r,0),(r,h+grow),(-r,h+grow)]
    top = [(r-r*2*(1-cos(1.047*i/n)), h+r*2*sin(1.047*i/n)) for i in range(n+1)]
    return [(-r,0),(r,0)]+top+[(-x,y) for x, y in top[::-1][1:]]


# Walls with their openings: a dark plinth, navy cloth in golden lines, cream above.
def wall(length, gates, z0, turn, x0, name):
    with at(x0,0,z0,0,turn,0):
        cuts = [o for k, u in gates for o in [[(u+a,b) for a,b in opening(k,.10)]]]
        flat_ = [[(-length/2,0),(length/2,0),(length/2,H+.1),(-length/2,H+.1)]]+cuts
        plate(name, flat_, .05, 'navy', 0, 1, -.05)
        for k, u in gates:
            loop = [(u+a,b) for a,b in opening(k,.10)]; n = len(loop)
            raw('Reveal', [(x,y,-.02) for x,y in loop]+[(x,y,-deep) for x,y in loop], [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(1,n)], ('cream','hulldark','yolk','cedardark','gloomdark')[k], .5)
            sheet('Beyond', (u-1.9,0,-deep-.9), (3.8,0,0), (0,3.4,0), 'dark', 1.2)
            sheet('Threshold', (u-1.7,.004,0), (3.4,0,0), (0,0,-deep-.9), 'plushdark', .6)
            a, b = u-1.75, u+1.75
        busy = sorted((u-(1.62 if k == 1 else 1.55), u+(1.62 if k == 1 else 1.55)) for k, u in gates); at_ = -length/2
        for a, b in busy+[(length/2,length/2)]:
            if a-at_ > .12:
                w, c = a-at_, (a+at_)/2
                rbox('Plinth', c,.42,.03, w,.84,.06, 'walnut', 0); rbox('Plinth foot', c,.09,.045, w,.18,.09, 'cherry', .012, 1); rbox('Plinth cap', c,.86,.05, w,.06,.10, 'brass', .012, 1)
            at_ = b
        rbox('Frieze', 0,H-.62,.05, length,.10,.12, 'brass', .02, 2); rbox('Frieze field', 0,H-.28,.02, length,.58,.04, 'cream', 0)
        n = int(length/.42)
        for i in range(n):  # a row of small fans under the ceiling
            u = -length/2+(i+.5)*length/n
            plate('Fan', [[(u-.17,H-.52)]+[(u+.17*cos(t),H-.50+.30*sin(t)) for t in (pi*j/8 for j in range(8,-1,-1))]], .02, 'aged', 0, 1, .04)


g_ = plan['gates']
wall(2*X, [(0,g_[0][0]),(1,g_[1][0]),(2,g_[2][0])], -Z, 0, 0, 'End wall')
wall(2*Z, [(3,g_[3][1]),(4,g_[4][1])], 0, -half, X, 'Right wall')
wall(2*Z, [], 0, half, -X, 'Left wall')
for s in (-1,1):
    o = (-X,0,Z+B) if s < 0 else (X,0,Z); sheet('Wall on', o, (0,0,-B*(-s)) if s > 0 else (0,0,-B), (0,H,0), 'navy', .8)
# Fluted half columns between the doors and at the corners.
def column(x, z, turn):
    with at(x,0,z,0,turn,0):
        rbox('Column foot', 0,.16,.12, .56,.32,.26, 'navydeep', .02, 2); rbox('Column ring', 0,.35,.12, .48,.05,.24, 'brass', .015, 1)
        for i in range(5):
            a = pi*(i+.5)/5; lathe('Flute', [(.062,.38),(.062,H-.95)], 'cream', 8, x=-.17*cos(a), z=.02+.13*sin(a), cap=False)
        for j,(w,y) in enumerate(((.40,H-.93),(.50,H-.83),(.60,H-.73))): rbox('Capital', 0,y,.12+j*.01, w,.09,.24+j*.03, ('brass','cream','brass')[j], .015, 1)


for x in (-X+.06, X-.06): column(x, -Z, 0)
for z in (-5.2,.62,5.35): pass
for x in (-3.02+.0, 3.02): pass
# Ceiling: coffers with a cove, and a round dome of light in the middle.
sheet('Ceiling on', (-X,H,Z), (2*X,0,0), (0,0,B), 'cream', 1.2)
nx, nz, R = 6, 6, 2.0
for i in range(nx):
    for j in range(nz):
        cx, cz, w, d = -X+(i+.5)*2*X/nx, -Z+(j+.5)*2*Z/nz, 2*X/nx, 2*Z/nz
        if abs(cx) < 2.2 and abs(cz) < 2.1: continue
        sheet('Coffer', (cx-w/2+.13,H+.22,cz-d/2+.13), (w-.26,0,0), (0,0,d-.26), 'navydeep', .7)
        for s in (-1,1):
            sheet('Coffer side', (cx+s*(w/2-.13),H,cz+s*(d/2-.13)), (0,0,-s*(d-.26)), (0,.22,0), 'cream', .7); sheet('Coffer side', (cx-s*(w/2-.13),H,cz+s*(d/2-.13)), (s*(w-.26),0,0), (0,.22,0), 'cream', .7)
        plate_z = [star(0,0,.20)]
        with at(cx,H+.205,cz,half,0,0): plate('Coffer star', plate_z, .03, 'aged', 0, 1, 0)
for i in range(nx+1):
    x = -X+i*2*X/nx
    for z0, z1 in (((-Z,Z),) if abs(x) > 2.3 else ((-Z,-2),(2,Z))): rbox('Beam', x,H+.03,(z0+z1)/2, .26,.10,z1-z0, 'cream', .02, 1)
for j in range(nz+1):
    z = -Z+j*2*Z/nz
    for x0, x1 in (((-X,X),) if abs(z) > 2.1 else ((-X,-2.17),(2.17,X))): rbox('Beam', (x0+x1)/2,H+.03,z, x1-x0,.10,.26, 'cream', .02, 1)
sq = [(-2.3,-2.13),(2.3,-2.13),(2.3,2.13),(-2.3,2.13)]
with at(0,H,0,half,0,0): plate('Dome plate', [sq, oval(0,0,R,R,40)], .06, 'cream', 0, 1, -.05)
bent('Dome', lambda u, t: (R*cos(tau*u)*cos(half*t), H+.02+.62*sin(half*t), -R*sin(tau*u)*cos(half*t)), 36, 7, 'navy', 3)
with at(0,H-.03,0): lathe('Dome ring', [(R-.02,-.06),(R+.14,-.07),(R+.18,0),(R-.02,.02)], 'brass', 48, cap=False)
# Chandelier: three rings of glass rods.
with at(0,H,0):
    pipe('Chandelier rod', [(0,.6,0),(0,-.62,0)], .022, 'brass', n=8)
    for r, y, n in ((1.15,-.12,32),(.80,-.32,24),(.44,-.50,14)):
        for q in (0,.05): lathe('Chandelier ring', [(r-.03,y+q),(r+.03,y+q),(r+.03,y+q+.025),(r-.03,y+q+.025)], 'brass', 40, cap=False)
        for i in range(n):
            a = tau*i/n; rbox('Glass rod', r*sin(a),y-.09,r*cos(a), .035,.21,.035, ('opal','bulb')[i%2], 0)
        for i in range(3): a = tau*i/3+r; pipe('Chandelier arm', [(0,y+.03,0),(r*sin(a),y+.03,r*cos(a))], .010, 'brass', n=5)
    ball('Chandelier drop', 0,-.72,0, .08, 'brass', .10, seg=12, rings=8)
lamp('POINT', 0,H-1.0,0, 420, 'ffdfb0', .5); lamp('AREA', 0,H-.15,0, 160, 'ffd9a0', 3.4, (0,9,0))
for sx in (-1,1):
    for sz in (-3.6,.4,4.2): lamp('SPOT', sx*4.4,H-.05,sz, 260, 'ffe3bd', .15, (sx*4.6,0,sz), spread=1.9)
for sz in (-4.4,3.4): lamp('SPOT', 0,H-.05,sz, 240, 'ffe3bd', .15, (0,0,sz), spread=1.8)

# ---------------------------------------------------------------- the great board
b = plan['board']
with at(0,b['y'],b['z']):
    w, h = b['w'], b['h']
    rbox('Board back', 0,0,-.12, w+.18,h+.16,.16, 'navydeep', .03, 2)
    pipe('Board frame', [(-w/2-.07,-h/2-.06,-.02),(w/2+.07,-h/2-.06,-.02),(w/2+.07,h/2+.06,-.02),(-w/2-.07,h/2+.06,-.02)], .045, 'brass', True, 8)
    for i in range(29):
        for y in (-1,1): ball('Board bulb', -w/2+w*i/28,y*(h/2+.06),.03, .024, 'bulb', seg=6, rings=4)
    for s in (-1,1): pipe('Board stay', [(s*w*.32,h/2+.05,-.1),(s*w*.32,H-b['y']+.05,-.1)], .02, 'iron', n=6)
lamp('AREA', 0,b['y'],b['z']+.05, 22, 'bcd0ff', b['w'], (0,b['y'],5), h=b['h'])
# Poster cases beside the doors.
for x, z, turn in plan['cases']:
    with at(x,0,z,0,turn,0):
        w = .78; rbox('Case', 0,1.86,.05, w,2.86,.10, 'aged', .02, 2); rbox('Case face', 0,1.86,.105, w-.10,2.74,.01, 'navydeep', 0)
        rbox('Case lamp', 0,3.34,.10, w-.1,.05,.09, 'case', .01, 1); lamp('AREA', 0,3.30,.22, 7, 'ffe6c0', w-.1, (0,1.4,.10), h=.05)

# ---------------------------------------------------------------- five doors
piece('doors')
leaves = {}
def leaf(name): begin(name); leaves[name] = group


def gate(k): x, z, turn = g_[k]; return at(x,0,z,0,turn,0)


def rim(k, grow, z, r, mat, n=8):
    o = opening(k, grow); pipe('Rim', [(x,y,z) for x,y in o[1:]]+[(o[0][0],0,z)], r, mat, n=n)


# 1: a small stage, with a crest and swags.
back_to = group
with gate(0):
    rim(0,.10,.05,.085,'aged',10); rim(0,.0,.09,.035,'brass'); rim(0,.24,.02,.05,'cream')
    for s in (-1,1):
        folds('Door drape', *((-1.52,-1.08) if s < 0 else (1.08,1.52)), 0,2.7, .06, 'drape', 4, .12, seed=3+s); pipe('Tie', [(s*1.08,1.25,.22),(s*1.3,1.17,.26),(s*1.52,1.25,.2)], .028, 'aged', n=6)
    for i in range(3):
        cx, w = -1.0+i*1.0, 1.0; k_, m_, pts = 6, 12, []
        for j in range(k_+1):
            d = j/k_
            for q in range(m_+1): t = q/m_; sag = sin(pi*t); pts.append((cx+(t-.5)*w*1.04, 3.12+.12*(1-abs(cx))-d*(.10+.34*sag), .16+.05*cos(d*pi*5)*sag+.08*sag))
        raw('Swag', pts, [(j*(m_+1)+q,(j+1)*(m_+1)+q,(j+1)*(m_+1)+q+1,j*(m_+1)+q+1) for j in range(k_) for q in range(m_)], 'drape', 1.4)
    with at(0,3.22,.24): plate('Crest', [oval(0,0,.46,.24,24)], .07, 'aged', .015, 2); plate('Crest face', [oval(0,0,.39,.18,24)], .02, 'navydeep', 0, 1, .07); plate('Crest star', [star(0,0,.13)], .03, 'brass', .006, 1, .09)
    lamp('SPOT', 0,3.9,1.3, 60, 'ffd9a0', .1, (0,1.4,0), spread=1.0)
leaf('leaf1')
def leather_door(s=1):  # hinged at x=0, reaching to +x
    w, h = 1.0, 1.95
    prof = [(0,.02),(w,.02),(w,h+1.0)]+[(w-w*sin(half*i/10), h+w*cos(half*i/10)) for i in range(1,11)]
    plate('Leaf', [prof], .06, 'leather', .012, 2, -.03)
    for f in (-1,1):
        for j in range(8):
            for i in range(3):
                x, y = .22+i*.28+(.14 if j%2 else 0), .30+j*.27
                if x < w-.08 and (y < h or (w-x)**2+(y-h)**2 < .8): ball('Stud', x,y,f*.033, .017, 'brass', seg=6, rings=4)
        rbox('Kick', .5,.16,f*.034, .9,.24,.012, 'brass', .004, 1); pipe('Handle', [(.88,.98,f*.03),(.88,1.01,f*.10),(.88,1.42,f*.10),(.88,1.45,f*.03)], .018, 'brass', n=8)
        plate('Porthole', [oval(.50,1.86,.19,.19,18), oval(.50,1.86,.14,.14,18)], .02, 'brass', .005, 1, .03 if f > 0 else -.05); plate('Port glass', [oval(.50,1.86,.145,.145,18)], .01, 'opal', 0, 1, .032 if f > 0 else -.042)
leather_door()

# 2: the round lock of a ship.
group = back_to
with gate(1):
    kind, r, h = holes[1]
    for grow, z, q, mat in ((.10,.06,.12,'hull'),(-.02,.12,.045,'panel'),(.27,.03,.07,'panel')): rim(1,grow,z,q,mat,10)
    rim(1,.125,.165,.022,'cyan',6); rim(1,.40,.05,.016,'cyandim',6)
    for i in range(9):
        a = -.45+(pi+.9)*i/8
        with at(1.62*cos(a),h+1.62*sin(a),.05,0,0,a-half): rbox('Clamp', 0,0,.05, .26,.18,.14, 'hull', .025, 2); rbox('Clamp light', 0,.0,.125, .13,.03,.01, 'cyan', .003, 1)
    for s in (-1,1):
        rbox('Pylon', s*1.36,.32,.14, .42,.64,.28, 'hull', .04, 2); rbox('Pylon top', s*1.36,.67,.14, .34,.07,.22, 'panel', .02, 1); rbox('Pylon light', s*1.36,.33,.285, .05,.44,.012, 'cyan', .004, 1)
    lamp('AREA', 0,1.3,.5, 26, '57c0ff', 2.2, (0,1.3,-1), h=2.2); lamp('POINT', 0,.35,.7, 9, '57c0ff', .3)
leaf('leaf2')
def ship_door():  # the right half; it slides aside
    kind, r, h = holes[1]
    lp = [(0,.02),(sqrt(max(0,(r+.03)**2-(h-.02)**2)),.02)]+[((r+.03)*cos(t), h+(r+.03)*sin(t)) for t in [-.98+i*(half+.98)/16 for i in range(17)]]
    plate('Half', [lp], .10, 'hull', .012, 1, -.05)
    for f in (1,):
        plate('Rib', [[(.06,.18),(.52,.18),(.86,h-.25),(.86,h+.25),(.52,2.36),(.06,2.36)],[(.12,.26),(.48,.26),(.78,h-.22),(.78,h+.22),(.48,2.28),(.12,2.28)]], .04, 'panel', .008, 1, .05)
        plate('Seam', [[(0,.1),(.03,.1),(.03,2.55),(0,2.55)]], .03, 'cyan', .002, 1, .05)
        for i in range(4): rbox('Vent', 1.06,h-.27+i*.18,.055, .26,.06,.02, 'hulldark', .006, 1)
        plate('Mark', [[(.22,h-.30),(.34,h-.30),(.58,h),(.34,h+.30),(.22,h+.30),(.46,h)]], .02, 'cyandim', .003, 1, .05)
ship_door()

# 3: a padded door among coloured paper shapes, ringed with bulbs.
group = back_to
with gate(2):
    rim(2,.10,.05,.10,'milk',10)
    o = opening(2,.10,18); L_ = [Vector((x,y,0)) for x,y in o[1:]]+[Vector((o[0][0],0,0))]; total = sum((b_-a_).length for a_, b_ in zip(L_, L_[1:])); n = 24
    for i in range(n+1):
        want, k_ = total*i/n, 0
        while k_ < len(L_)-2 and want > (L_[k_+1]-L_[k_]).length: want -= (L_[k_+1]-L_[k_]).length; k_ += 1
        p = L_[k_].lerp(L_[k_+1], min(1, want/(L_[k_+1]-L_[k_]).length)); ball('Round bulb', p.x,p.y,.17, .052, 'bulb', seg=8, rings=6)
    for i,(x,y,r,c_,t) in enumerate(((-1.24,2.55,.26,'teal',0),(1.22,2.42,.30,'rose',1),(-1.3,1.85,.17,'yolk',1),(1.30,1.72,.16,'teal',0),(-1.27,1.30,.20,'rose',2),(1.28,1.15,.21,'yolk',2),(-.98,3.0,.15,'yolk',0),(1.0,2.98,.14,'milk',0))):
        loop = oval(x,y,r,r,18) if t == 0 else [(x+r*1.2*sin(i+q*tau/3), y+r*1.2*cos(i+q*tau/3)) for q in (0,2,1)] if t == 1 else [(x-r,y-r*.8),(x+r*.8,y-r),(x+r,y+r*.8),(x-r*.8,y+r)]
        plate('Paper', [loop], .035, c_, .006, 1, .0)
    lamp('SPOT', 0,3.9,1.4, 60, 'ffe2b0', .1, (0,1.4,0), spread=1.0)
leaf('leaf3')
def padded_door():  # hinged at x=0, 1.72 wide
    r, h = .86, 1.72; lp = [(0,.02),(2*r,.02)]+[(r+r*cos(pi*i/18), h+r*sin(pi*i/18)) for i in range(19)]
    plate('Leaf', [lp], .06, 'tangodark', .01, 1, -.03)
    R_ = lambda x, y: x > .10 and x < 2*r-.10 and y > .16 and (y < h or (x-r)**2+(y-h)**2 < (r-.10)**2)
    for j in range(9):
        for i in range(5):
            x, y = .30+i*.29+(.145 if j%2 else 0)-.06, .32+j*.255
            if R_(x,y) and (x-r)**2+(y-1.75)**2 > .28**2:
                with at(x,y,.028,0,0,pi/4): cushion('Pad', rounded(.25,.25,.05,0,0,2), 0, .055, 'tango', 3)
    plate('Window rim', [oval(r,1.75,.25,.25,22), oval(r,1.75,.19,.19,22)], .06, 'milk', .015, 2, .02); plate('Window', [oval(r,1.75,.20,.20,22)], .02, 'opal', 0, 1, .02)
    pipe('Handle', [(1.50,.98,.05),(1.50,1.0,.14),(1.50,1.24,.14),(1.50,1.26,.05)], .024, 'yolk', n=8)
padded_door()

# 4: the front of an old house of pictures: tiled eave, lattice, lanterns.
group = back_to
with gate(3):
    kind, r, h = holes[3]
    plate('Earth wall', [[(-1.72,0),(1.72,0),(1.72,3.0),(-1.72,3.0)], opening(3,.06)], .06, 'wallearth', 0, 1, 0)
    for s in (-1,1): rbox('Post', s*(r+.10),1.35,.09, .17,2.7,.20, 'cedardark', .012, 1); rbox('Post out', s*1.68,1.5,.09, .14,3.0,.20, 'cedardark', .012, 1); rbox('Post stone', s*(r+.10),.06,.10, .26,.12,.28, 'gloom', .02, 1)
    rbox('Lintel', 0,h+.12,.10, 3.5,.20,.22, 'cedardark', .015, 1); rbox('Transom', 0,h+.30,.05, 3.3,.05,.12, 'cedar', .008, 1)
    for i in range(5): rbox('Rafter', -1.5+i*.75,2.86,.40, .07,.09,.80, 'cedardark', .008, 1)
    # Eave: rows of round and hollow tiles sloping to the visitor.
    sl = .34
    with at(0,3.12,.02,sl,0,0):
        rbox('Eave board', 0,-.05,.46, 3.7,.04,.98, 'cedar', 0)
        for i in range(17):
            x = -1.76+i*.22
            bent('Tile', lambda u, t, x=x: (x-.068*cos(pi*u), .0+.066*sin(pi*u)+.02, .98*t), 6, 5, 'kawara', 1.5); ball('Tile end', x,.028,.985, .066, 'kawaradark', .066, .02, seg=10, rings=6)
        bent('Tile bed', lambda u, t: (-1.85+3.7*u, .012+.010*cos(tau*u*17), .97*t), 34, 6, 'kawaradark', 1.5)
    rbox('Ridge', 0,3.22,.05, 3.8,.16,.16, 'kawaradark', .03, 2)
    for s in (-1,1): ball('Ridge end', s*1.9,3.24,.06, .12, 'kawara', .12, .06, seg=12, rings=8)
    for s in (-1,1):
        with at(s*1.50,2.10,.42):
            pipe('Lantern hook', [(0,.42,-.30),(0,.46,-.10),(0,.40,0),(0,.30,0)], .010, 'iron', n=5)
            lathe('Lantern', [(.07,-.27)]+[(.075+.095*sin(pi*(i+.5)/9)+(.006 if i%2 else 0), -.25+.5*(i+.5)/9) for i in range(9)]+[(.07,.27)], 'lantern', 16); lathe('Lantern rim', [(0,.26),(.085,.26),(.085,.31),(0,.31)], 'ebony', 14); lathe('Lantern rim', [(0,-.31),(.085,-.31),(.085,-.26),(0,-.26)], 'ebony', 14)
        lamp('POINT', s*1.50,2.0,.80, 9, 'ff9c4a', .15)
    for i in range(4):  # a short curtain in four strips
        x0 = -1.24+i*.625
        folds('Noren', x0,x0+.60, h-.62,h-.02, .20, 'indigo', 2, .035, seed=20+i)
    pipe('Noren pole', [(-1.32,h-.02,.225),(1.32,h-.02,.225)], .02, 'cedar', n=8)
leaf('leaf4')
def lattice_door():  # one of two that slide; 1.36 wide
    w, h = 1.36, 2.33
    for x in (.04,w-.04): rbox('Stile', x,h/2,0, .08,h,.05, 'cedardark', .006, 1)
    for y in (.05,.62,h-.05): rbox('Rail', w/2,y,0, w-.02,.09,.05, 'cedardark', .006, 1)
    rbox('Board', w/2,.33,0, w-.14,.48,.02, 'cedar', 0); rbox('Paper', w/2,1.46,-.012, w-.14,1.6,.008, 'paperlit', 0)
    for i in range(8): rbox('Bar', .14+i*(w-.28)/7,1.46,.008, .022,1.62,.024, 'cedardark', 0)
    for y in (1.0,1.46,1.92): rbox('Cross', w/2,y,.006, w-.14,.022,.02, 'cedardark', 0)
    plate('Pull', [oval(.13,1.02,.028,.075,12)], .012, 'aged', .003, 1, .024)
lattice_door()

# 5: the gate of a house on a hill.
group = back_to
with gate(4):
    kind, r, h = holes[4]
    out = [(-1.72,0),(1.72,0),(1.72,2.55),(0,3.9),(-1.72,2.55)]
    plate('Stone front', [[(-1.72,0),(1.72,0),(1.72,3.55),(-1.72,3.55)], opening(4,.08)], .10, 'gloom', 0, 1, 0)
    rim(4,.10,.12,.085,'gloomdark',8); rim(4,.0,.15,.03,'aged',6)
    rnd = random.Random(5)
    for j in range(9):  # courses of rough stone
        for s in (-1,1):
            x = s*(1.42+rnd.uniform(-.03,.03)); rbox('Stone', x,.20+j*.38,.115, .46+rnd.uniform(-.05,.05),.34,.05, ('gloom','gloomdark')[(j+(s>0))%2], .03, 1)
    for s in (-1,1):
        with at(s*1.40,3.60,.14):  # a cat keeps watch on each side
            plate('Watch cat', [spline(scaled([(-.03,.62),(.02,.50),(.10,.50),(.15,.62),(.19,.46),(.20,.32),(.14,.20),(.17,.08),(.25,-.10),(.28,-.32),(.36,-.46),(.10,-.62),(-.22,-.62),(-.26,-.55),(-.16,-.50),(-.15,-.30),(-.16,-.08),(-.10,.12),(-.10,.22),(-.17,.32),(-.13,.46)], .55*1), 2)], .10, 'catblack', .025, 2, 0)
            for q in (-.03,.055): ball('Cat eye', q,.205,.105, .014, 'cateye', seg=6, rings=4)
        with at(s*1.33,2.02,.17):
            pipe('Lamp arm', [(0,.30,-.05),(0,.36,.10),(0,.30,.18)], .014, 'iron', n=6); lathe('Lamp roof', [(0,.32),(.02,.30),(.11,.20),(.11,.18),(0,.18)], 'iron', 6, z=.18); lathe('Lamp glass', [(.085,.18),(.06,-.05)], 'violet', 6, z=.18, cap=False); lathe('Lamp foot', [(0,-.05),(.07,-.05),(.05,-.09),(0,-.13)], 'iron', 6, z=.18)
        lamp('POINT', s*1.33,2.05,.62, 11, 'a060ff', .1)
    for q in range(7):  # a cobweb in the point of the arch
        a = -2.5+q*.32; pipe('Web', [(-.62,2.72,.17),(-.62+.62*cos(a+.35),2.72+.62*sin(a+.35),.15)], .004, 'web', n=3)
    for r_ in (.16,.30,.44,.57): pipe('Web ring', [(-.62+r_*cos(-2.15+q*.32),2.72+r_*sin(-2.15+q*.32)-.02*(q%2),.165) for q in range(7)], .0035, 'web', n=3)
    lamp('POINT', 0,1.2,1.0, 6, '9a7cff', .3)
leaf('leaf5')
def gothic_door():  # hinged at x=0, reaching to the middle at +x; the left one, the other is its mirror
    r, h, n = 1.0, 1.75, 12; top = [(-(r-r*2*(1-cos(1.047*i/n)))+r, h+r*2*sin(1.047*i/n)) for i in range(n+1)]
    lp = [(0,.02),(r-.004,.02),(r-.004,h+r*2*sin(1.047))]+top[::-1][1:]
    plate('Leaf', [lp], .07, 'ebony', .008, 1, -.035)
    for i in range(5):
        x = .10+i*.2; yy = h+sqrt(max(0,(2*r)**2-(2*r-x)**2))-.10; rbox('Plank', x,(yy+.10)/2+.02,.04, .175,yy-.12,.02, ('ebonylight','ebony')[i%2], .008, 1)
    for y in (.55,1.65): plate('Strap', [[(0,y-.045),(.62,y-.035),(.70,y-.09),(.82,y),(.70,y+.09),(.62,y+.035),(0,y+.045)]], .02, 'iron', .004, 1, .05)
    for y in (.55,1.65):
        for i in range(4): ball('Nail', .10+i*.16,y,.072, .016, 'iron', seg=6, rings=4)
    with at(.80,1.18,.055): plate('Cat knocker', [scaled(catface,.17)], .04, 'aged', .012, 2); lathe('Ring', [(.055,-.01),(.075,-.01),(.075,.01),(.055,.01)], 'aged', 14, y=0) if 0 else pipe('Ring', [(.075*sin(tau*i/12),-.10+.075*cos(tau*i/12),.05) for i in range(12)], .012, 'aged', True, 6)
gothic_door()

# ---------------------------------------------------------------- popcorn, seats, ropes
piece('stand')
c_ = (Path(__file__).parent/'popcorn.py').read_text(encoding='utf-8')
st = plan['stand']
with at(st['x'],0,st['z'],0,half,0): exec(c_)
rbox('Footboard', st['keeper'],st['step']/2,st['z'], .86,st['step'],2.5, 'walnut', .02, 1)
for x_ in (-.9,.9): lamp('SPOT', st['x']+1.4,3.6,st['z']+x_, 70, 'ffe0a8', .1, (st['x'],1.0,st['z']+x_), spread=1.1)
lamp('POINT', st['x']-1.2,2.7,st['z'], 16, 'ffd9a0', .2)
piece('things')
# The wall behind the counter: a lit bill of fare, a golden clock, fans of glass that shine upwards.
def fan(x, y, z, turn):
    with at(x,y,z,0,turn,0):
        for i in range(5):
            a = pi*(i+.5)/5; plate('Fan glass', [[(0,0),(.30*cos(a-.27),.34*sin(a-.27)+.02),(.34*cos(a),.38*sin(a)+.02),(.30*cos(a+.27),.34*sin(a+.27)+.02)]], .03, ('opal','case')[i%2], .004, 1, .10-.02*abs(i-2))
        lathe('Fan foot', [(0,-.14),(.05,-.10),(.07,0),(.02,.02)], 'brass', 12, z=.07); lamp('POINT', 0,.30,.34, 34, 'ffd096', .12)
for z_ in (-5.1,2.45,5.5): fan(-X,2.35,z_,half)
for z_ in (-4.75,-.5+0,5.35): fan(X,2.35 if z_ != -.5 else 3.75,z_,-half)
for x_ in (-5.75,): fan(x_,2.35,-Z,0)
with at(-X+.02,0,st['z'],0,half,0):
    rbox('Menu frame', 0,2.72,.06, 3.3,.98,.12, 'aged', .03, 2); rbox('Menu face', 0,2.72,.125, 3.16,.84,.01, 'case', 0); lamp('AREA', 0,2.7,.2, 26, 'ffe6bd', 3.1, (0,2.4,3), h=.8)
with at(-X+.02,3.05,-3.78,0,half,0):
    lathe_ = [(.62,-.04),(.66,.0),(.62,.05),(.54,.05)]
    plate('Clock', [oval(0,0,.62,.62,40)], .08, 'navydeep', .01, 1); plate('Clock rim', [oval(0,0,.66,.66,40),oval(0,0,.56,.56,40)], .12, 'brass', .02, 2)
    for i in range(12):
        with at(0,0,.08,0,0,-tau*i/12): plate('Ray', [[(-.03,.70),(.03,.70),(0,.70+(.30 if i%3 == 0 else .20))]], .04, 'brass', .006, 1); rbox('Hour', 0,.47,.01, .035,.10,.02, 'brass', .004, 1)
    plate('Clock moon', [spline([(-.16,-.20),(-.24,.0),(-.12,.20),(.06,.23),(-.05,.12),(-.09,.0),(-.04,-.13),(.08,-.22)],4)], .03, 'aged', .008, 1, .08); plate('Clock star', [star(.17,.10,.09)], .03, 'aged', .006, 1, .08)
# The round settee with a palm in its middle.
q_ = plan['settee']
with at(q_['x'],0,q_['z']):
    lathe('Settee foot', [(0,0),(.86,0),(.86,.10),(0,.10)], 'walnut', 32); lathe('Settee', [(0,.10),(.92,.10),(.99,.18),(1.0,.34),(.95,.43),(.80,.46),(.44,.45)], 'plush', 40); lathe('Settee back', [(.44,.44),(.40,.80),(.34,.98),(.26,1.02),(.22,.98)], 'plushdark', 32, cap=False)
    lathe('Settee ring', [(.985,.13),(1.005,.13),(1.005,.165),(.985,.165)], 'brass', 40, cap=False); lathe('Settee rim', [(.20,.96),(.37,.96),(.37,1.0),(.33,1.04),(.20,1.04)], 'brass', 32)
    for i in range(16): a = tau*i/16; ball('Settee button', .405*sin(a),.74,.405*cos(a), .014, 'brass', seg=6, rings=4)
    lathe('Urn', [(0,1.02),(.14,1.02),(.10,1.08),(.20,1.22),(.24,1.36),(.21,1.38),(0,1.37)], 'brass', 20)
    rnd = random.Random(2)
    for i in range(15):
        a, l_, up = i*2.4, rnd.uniform(.55,.85), rnd.uniform(.5,1.0); pts, w = [], .055
        for j in range(6):
            t = j/5; rr, yy = l_*t, 1.36+up*sin(t*2.1)*.75; ww = w*sin(pi*(.12+.86*t)); pts += [(rr*sin(a)-ww*cos(a),yy-.02,rr*cos(a)+ww*sin(a)),(rr*sin(a),yy,rr*cos(a)),(rr*sin(a)+ww*cos(a),yy-.02,rr*cos(a)-ww*sin(a))]
        mesh('Frond', pts, [(j*3+k_,j*3+3+k_,j*3+4+k_,j*3+1+k_) for j in range(5) for k_ in range(2)], ('leaf','leaflight')[i%2], 1)
# Ropes that lead to the middle door.
for s in (-1,1):
    zs = (-3.95,-2.75)
    for z in zs:
        lathe('Rope post', [(0,0),(.16,0),(.16,.02),(.05,.05),(.022,.08),(.022,.90),(.05,.92),(.055,.97),(0,1.02)], 'brass', 16, x=s*1.9, z=z)
    pipe('Rope', [(s*1.9,.88-.17*sin(pi*i/10),zs[0]+(zs[1]-zs[0])*i/10) for i in range(11)], .026, 'plush', n=8)
# Two armchairs with a small table by the window side of the left wall.
def armchair(x, z, turn):
    with at(x,0,z,0,turn,0):
        rbox('Chair seat', 0,.36,.02, .60,.20,.58, 'plush', .06, 3); rbox('Chair base', 0,.22,0, .66,.12,.62, 'walnut', .02, 1)
        rbox('Chair back', 0,.66,-.30, .74,.66,.16, 'plush', .07, 3)
        for s in (-1,1): rbox('Chair arm', s*.36,.48,.02, .14,.34,.62, 'plushdark', .06, 3); rbox('Chair foot', s*.27,.08,.24, .06,.16,.06, 'brass', .008, 1); rbox('Chair foot', s*.27,.08,-.24, .06,.16,.06, 'brass', .008, 1)
armchair(-5.72,3.15,half); armchair(-5.72,4.75,half)
with at(-5.75,0,3.95): lathe('Table', [(0,0),(.20,0),(.20,.03),(.035,.06),(.035,.56),(.30,.58),(.30,.62),(0,.62)], 'walnut', 20); lathe('Table rim', [(.295,.575),(.312,.575),(.312,.625),(.295,.625)], 'brass', 24, cap=False); lathe('Lamp foot', [(0,.62),(.07,.62),(.02,.66),(.02,.86),(0,.86)], 'brass', 12); lathe('Lamp shade', [(.15,.84),(.09,1.04)], 'opal', 16, cap=False)
lamp('POINT', -5.55,1.0,3.95, 10, 'ffc890', .1)
# Ticket machines against the left wall.
for i in range(2):
    with at(-X+.02,0,-3.35-i*.86,0,half,0):
        rbox('Machine', 0,.80,.24, .70,1.60,.46, 'navydeep', .03, 2); rbox('Machine line', 0,1.55,.24, .72,.04,.48, 'brass', .01, 1)
        with at(0,1.16,.47,-.22,0,0): rbox('Screen rim', 0,0,0, .56,.42,.04, 'brass', .01, 1); rbox('Screen', 0,0,.024, .48,.34,.006, 'cyandim', 0); [rbox('Key', -.15+q%3*.15,.08-q//3*.12,.03, .11,.08,.006, ('cream','brass')[q == 4], .002, 1) for q in range(6)]
        rbox('Slot', .12,.78,.475, .22,.05,.012, 'dark', .004, 1); rbox('Coin', -.16,.80,.475, .12,.12,.012, 'steel', .004, 1); rbox('Tray', 0,.46,.47, .40,.14,.05, 'dark', .01, 1)

# ---------------------------------------------------------------- the way out, hidden from a camera behind it
piece('back')
sheet('Front wall', (X,0,Z), (-2*X,0,0), (0,H,0), 'navy', .7)
with at(0,0,Z,0,pi,0):
    for s in (-1,1):
        rbox('Front plinth', s*4.25,.42,.03, 4.5,.84,.06, 'walnut', 0); rbox('Front cap', s*4.25,.86,.05, 4.5,.06,.10, 'brass', .012, 1)
        # Tall windows on the evening street.
        rbox('Window frame', s*3.4,2.05,.04, 1.7,2.1,.10, 'aged', .02, 2); rbox('Window', s*3.4,2.05,.09, 1.54,1.94,.012, 'dusk', 0)
        for i in range(3): rbox('Window bar', s*3.4+(i-1)*.52,2.05,.10, .03,1.94,.02, 'brass', 0)
        rbox('Window bar', s*3.4,2.45,.10, 1.54,.03,.02, 'brass', 0)
        rbox('Door', s*.70,1.30,.08, 1.34,2.56,.06, 'cherry', .015, 1); rbox('Door glass', s*.70,1.50,.115, .98,1.90,.012, 'opal', 0); rbox('Door bar', s*.16,1.25,.16, .04,.7,.04, 'brass', .012, 1)
        for i in range(4): rbox('Glass line', s*.70,.72+i*.5,.123, .98,.018,.008, 'brass', 0)
    rbox('Door frame', 0,1.40,.03, 3.0,2.86,.06, 'walnut', .01, 1); rbox('Door head', 0,2.88,.10, 3.2,.16,.22, 'brass', .03, 2)

done = {}
if 'look' in sys.argv:
    out = Path(sys.argv[-1])
    for n_, (k, u, m_) in {'leaf1':(0,-1.0,1),'leaf2':(1,0,1),'leaf3':(2,-.86,1),'leaf4':(3,-1.32,1),'leaf5':(4,-1.0,1)}.items():
        x, z, turn = g_[k]; M = C@Matrix.Translation((x,0,z))@Matrix.Rotation(turn,4,'Y')@Matrix.Translation((u,0,-.28))@C.inverted()
        for o in list(leaves[n_].objects): o.matrix_world = M@o.matrix_world
        for o in list(leaves[n_].objects):
            if k in (0,1,3,4):
                c2 = o.copy(); bpy.context.scene.collection.objects.link(c2)
                c2.matrix_world = C@Matrix.Translation((x,0,z))@Matrix.Rotation(turn,4,'Y')@Matrix.Diagonal((-1,1,1,1))@Matrix.Translation((u,0,-.28))@C.inverted() if k != 3 else C@Matrix.Translation((x,0,z))@Matrix.Rotation(turn,4,'Y')@Matrix.Translation((-.02,0,-.34))@C.inverted()
    for o in parts['back'].objects: o.hide_render = True
    look(out/'lobby-a.jpg', (0,3.4,9.6), (0,1.9,-2))
    for o in parts['back'].objects: o.hide_render = False
    look(out/'lobby-b.jpg', (-2.8,2.3,3.4), (6.0,1.9,-.8)); look(out/'lobby-c.jpg', (2.4,2.4,-1.5), (-5.5,1.5,1.4)); look(out/'lobby-d.jpg', (0,2.4,-3.4), (0,1.9,6))
    sys.exit()
for n_, g in parts.items(): done[n_] = join('cinema-lobby-'+n_, list(g.objects))
for n_, c in (('room',.7),('doors',.8),('stand',.9),('things',.9),('back',.9)): refine(done[n_], c)
near = {}
for n_, (k, u) in {'leaf1':(0,-1.0),'leaf2':(1,0),'leaf3':(2,-.86),'leaf4':(3,-1.32),'leaf5':(4,-1.0)}.items():
    o = done[n_] = join('cinema-lobby-'+n_, list(leaves[n_].objects)); refine(o, .6); x, z, turn = g_[k]
    near[n_] = C@Matrix.Translation((x,0,z))@Matrix.Rotation(turn,4,'Y')@Matrix.Translation((u,0,-.28))@C.inverted(); o.data.transform(near[n_])
for n_ in ('room','doors','stand','things','back'): bake(done[n_], Z)
for n_, m_ in near.items(): bake(done[n_]); done[n_].data.transform(m_.inverted())
for o in done.values(): export(o, o.name)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'cinema-lobby.blend'), compress=True)
print({n_: len(o.data.vertices) for n_, o in done.items()})
