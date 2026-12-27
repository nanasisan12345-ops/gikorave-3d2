"""星空シネマ, room 1: 星の劇場. A palace of the 1920s whose walls are a garden court and whose
ceiling is the night sky, after the "atmospheric" theatres. Measures from src/cinema-plan.js. Run:
blender -b --factory-startup --python tools/blender/cinema_star.py [-- look]"""
import sys
from pathlib import Path
exec((Path(__file__).parent/'litroom.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'plaster': ('d8b48a',0,.86,0), 'plasterdark': ('b98a62',0,.88,0), 'stone': ('e6cfa6',0,.8,0), 'terra': ('8d3f33',0,.84,0), 'sky': ('2c49a6',0,.95,0), 'night': ('2a4596',0,.95,0),
    'walnut': ('4b2520',0,.40,0), 'cherry': ('7a3a2c',0,.36,0), 'brass': ('d9a34a',1,.30,0), 'aged': ('b98638',1,.42,0), 'iron': ('23212b',.5,.5,0), 'carpet': ('64202c',0,1,0), 'dark': ('0d0a12',0,.9,0),
    'drape': ('a01b28',0,.82,0), 'drapedark': ('7c1220',0,.86,0), 'plush': ('b01e2c',0,.84,0), 'plushdark': ('7a1320',0,.88,0), 'boards': ('7a4630',0,.34,0), 'boardlight': ('8d5439',0,.34,0), 'boarddark': ('693a28',0,.36,0),
    'bulb': ('ffe2a4',0,.3,1), 'opal': ('ffe9bd',0,.4,.35), 'steplight': ('ffd98c',0,.4,1), 'leaf': ('3f6a3c',0,.7,0), 'leaflight': ('5c8a48',0,.7,0), 'pot': ('b5603c',0,.7,0), 'cream': ('fff1d2',0,.6,0), 'leather': ('6a1420',0,.45,0), 'glassdark': ('1a2030',0,.12,0), 'exit': ('2fd08a',0,.4,1),
})
plan = plans['rooms'][0]
X, Z, H, B = plan['w']/2, plan['d']/2, plan['high'], 7.5
edges, rise, scr, front, top = plan['edges'], plan['rise'], plan['screen'], plan['stage']['front'], plan['stage']['high']
floor = lambda z: sum(z > e for e in edges)*rise
parts = {}


def piece(name): begin(name); parts[name] = group


# ---------------------------------------------------------------- floor, steps and aisle lights
piece('room')
cuts = [front]+edges+[Z+B]
for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
    y = i*rise
    sheet('Floor', (-X,y,b), (2*X,0,0), (0,0,a-b), 'carpet', .55)
    if i:
        sheet('Riser', (X,y-rise,a), (-2*X,0,0), (0,rise,0), 'plushdark', .6)
        rbox('Nosing', 0,y+.003,a+.028, 2*X-.02,.014,.05, 'aged', .004, 1)
        for s in (-1,1):
            for x in (.78, *([4.86] if a > .3 else [3.9])):
                for dz in (.3,.95):
                    if a+dz < b-.1 and a+dz < 4.2: rbox('Aisle light', s*x,y+.012,a+dz, .05,.02,.22, 'steplight', .006, 1)

# ---------------------------------------------------------------- side walls: a court by night
bay, first = 3.02, -4.62
mid = [first+bay*(i+.5) for i in range(4)]
arch = lambda r, y0, spring, n=14, x=0: [(x-r,y0),(x+r,y0)]+[(x+r*cos(pi*i/n), spring+r*sin(pi*i/n)) for i in range(n+1)]
for s in (-1,1):
    # Beyond the entrance the wall simply goes on, for the camera behind the visitor.
    for y0, y1, mat in ((0,2.05,'walnut'),(2.05,4.75,'plaster')):
        o = (-X,y0,Z+B) if s < 0 else (X,y0,Z-.05); sheet('Wall on', o, (0,0,-B-.05) if s < 0 else (0,0,B+.05), (0,y1-y0,0), mat, .7)
    for zc in mid:
        base = floor(zc-bay/2+.1)
        with at(s*X,0,zc,0,-s*half,0):
            # An arched opening on to a niche.
            hole = arch(.86, 2.45, 3.18)
            plate('Bay', [[(-bay/2,1.4),(bay/2,1.4),(bay/2,4.14),(-bay/2,4.14)], hole], .08, 'plaster', .0, 1, 0)
            sheet('Bay top', (-bay/2,4.14,.08), (bay,0,0), (0,.4,0), 'plaster', .5); rbox('Bay line', 0,4.17,.09, bay-.44,.05,.04, 'stone', .01, 1)
            R = .86
            bent('Niche', lambda u, t: (-R*cos(pi*u), 2.45+.73*t, -.55*sin(pi*u)), 14, 4, 'night')
            bent('Niche top', lambda u, t: (-R*cos(pi*u)*cos(half*t), 3.18+R*sin(half*t), -.55*sin(pi*u)*cos(half*t)), 14, 6, 'night')
            sheet('Niche floor', (-.86,2.452,.02), (1.72,0,0), (0,0,-.58), 'stone', .4)
            pipe('Archivolt', [(x,y,.10) for x,y in arch(.93,2.45,3.18,18)[1:]]+[(-.93,2.45,.10)], .055, 'stone', n=8)
            pipe('Archivolt line', [(x,y,.135) for x,y in arch(.93,2.45,3.18,18)[1:]]+[(-.93,2.45,.135)], .017, 'brass', n=6)
            with at(0,4.10,.12): rbox('Keystone', 0,0,0, .22,.34,.14, 'stone', .02, 2); ball('Keystone boss', 0,.02,.08, .055, 'brass', seg=10, rings=6)
            # The sill with its little balustrade and a plant.
            rbox('Sill', 0,2.40,.10, 2.12,.11,.34, 'stone', .018, 2); rbox('Sill line', 0,2.335,.09, 2.0,.03,.28, 'brass', .006, 1)
            for i in range(7): lathe('Baluster', [(.026,2.455),(.042,2.57),(.024,2.71)], 'stone', 6, x=-.66+i*.22, z=.10)
            rbox('Rail', 0,2.735,.10, 1.62,.05,.12, 'stone', .012, 1)
            k = round((zc-first)/bay)+(s > 0)
            for q in ((-.34,.36) if k%2 else (.02,)):
                lathe('Pot', [(0,2.46),(.09,2.46),(.13,2.64),(.145,2.66),(.12,2.67),(0,2.67)], 'pot', 12, x=q, z=-.17)
                rnd = random.Random(k*7+int(q*10))
                for j in range(13):
                    a, u = j*2.4, .2+.5*rnd.random(); tip = (q+u*.34*cos(a), 2.72+.55*(1-u*.7)*rnd.uniform(.7,1.15), -.17+u*.2*sin(a))
                    w = (-.03*sin(a), 0, .03*cos(a)); m_ = (q+u*.2*cos(a), tip[1]*.55+2.72*.45+.06, -.17+u*.12*sin(a))
                    mesh('Leaf', [(q,2.66,-.17),(m_[0]+w[0],m_[1],m_[2]+w[2]),tip,(m_[0]-w[0],m_[1],m_[2]-w[2])], [(0,1,2,3)], ('leaf','leaflight')[j%2], .2)
            # Panelling of dark wood, resting on its own step.
            rbox('Dado', 0,(base+2.0)/2,.035, bay,2.0-base,.07, 'walnut', 0)
            rbox('Dado cap', 0,2.02,.07, bay,.09,.16, 'cherry', .02, 2); rbox('Dado line', 0,1.955,.055, bay,.022,.13, 'brass', .005, 1)
            rbox('Skirting', 0,base+.10,.055, bay,.20,.11, 'cherry', .015, 1)
            for j in range(3):
                x, y0, y1 = (j-1)*.88, base+.30, 1.86
                plate('Panel rim', [rounded(.76,y1-y0,.05,x,(y0+y1)/2,2), rounded(.66,y1-y0-.10,.03,x,(y0+y1)/2,2)], .035, 'cherry', .008, 1, .07)
                rbox('Panel field', x,(y0+y1)/2,.075, .60,y1-y0-.18,.03, 'cherry', .014, 1)
    # Pilasters with a bracket lamp, then the cornice and the parapet under the sky.
    for i in range(5):
        zc = first+bay*i
        base = floor(zc+.02)
        with at(s*X,0,zc,0,-s*half,0):
            rbox('Pilaster foot', 0,base+.15,.13, .56,.30,.28, 'stone', .02, 2); rbox('Pilaster', 0,(base+4.3)/2,.10, .40,4.3-base-.2,.20, 'stone', .015, 1)
            for x in (-.1,0,.1): rbox('Flute', x,2.45+base/2,.202, .035,3.1-base,.012, 'plasterdark', .004, 1)
            rbox('Capital', 0,4.36,.13, .54,.16,.28, 'aged', .03, 2); rbox('Capital top', 0,4.48,.14, .62,.07,.32, 'stone', .012, 1)
            for x in (-.19,.19): ball('Volute', x,4.33,.27, .065, 'aged', seg=10, rings=6)
            if i < 4 or True:
                y = 2.92
                plate('Lamp plate', [oval(0,y,.085,.20,14)], .03, 'aged', .008, 1, .21)
                for q in (-1,1):
                    pipe('Lamp arm', [(0,y-.08,.24),(q*.07,y-.15,.33),(q*.16,y-.10,.38),(q*.165,y+.0,.38)], .013, 'brass', n=6)
                    lathe('Lamp cup', [(0,y-.01),(.035,y),(.05,y+.03),(.03,y+.035),(0,y+.035)], 'brass', 10, x=q*.165, z=.38)
                    lathe('Shade', [(.045,y+.03),(.075,y+.09),(.085,y+.17),(.07,y+.24)], 'opal', 12, x=q*.165, z=.38, cap=False)
                    ball('Bulb', q*.165,y+.11,.38, .036, 'bulb', .05, seg=8, rings=6)
                lamp('POINT', 0,y+.12,.62, 26, 'ffb870', .12)
    with at(s*X,0,0,0,-s*half,0):
        x0, x1 = (-5.1,Z+B) if s > 0 else (-Z-B,5.1)
        ring = [(0,4.52),(.20,4.52),(.22,4.60),(.32,4.66),(.36,4.76),(.46,4.80),(.46,4.88),(0,4.88)]
        profile('Cornice', ring, x0, x1, 'stone', 0)
        rbox('Cornice line', (x0+x1)/2,4.565,.225, x1-x0,.028,.03, 'brass', .006, 1)
        n = int((x1-x0)/.36)
        for j in range(n):
            u = x0+(j+.5)*(x1-x0)/n; rbox('Dentil', u,4.705,.36, .14,.07,.09, 'plaster', 0)
        rbox('Parapet foot', (x0+x1)/2,4.92,.30, x1-x0,.08,.22, 'stone', 0); rbox('Parapet rail', (x0+x1)/2,5.32,.30, x1-x0,.07,.20, 'stone', .015, 1)
        for j in range(n):
            u = x0+(j+.5)*(x1-x0)/n
            if j%9 == 4: rbox('Parapet post', u,5.12,.30, .24,.36,.22, 'stone', 0); ball('Finial', u,5.46,.30, .11, 'stone', seg=10, rings=7)
            else: lathe('Parapet baluster', [(.045,4.95),(.07,5.09),(.036,5.29)], 'stone', 5, x=u, z=.30, cap=False)

# ---------------------------------------------------------------- the sky
Q, y0 = X-.25, 4.80
bent('Sky', lambda u, t: (-Q*cos(pi*u), y0+(H-y0+.12)*sin(pi*u)**.8, -5.05+t*(Z+B+5.05)), 22, 18, 'sky', 3)

# ---------------------------------------------------------------- the stage
piece('stage')
P = -5.05
opening = [(-4.42,top),(4.42,top)]+[(4.42-.95+.95*cos(a),4.85+.95*sin(a)) for a in [half*i/8 for i in range(9)]]+[(-4.42+.95-.95*cos(a),4.85+.95*sin(a)) for a in [half*(8-i)/8 for i in range(9)]]
plate('Proscenium', [[(-X,0),(X,0),(X,H+.3),(-X,H+.3)], opening], .3, 'plaster', 0, 1, P-.3)
line = opening[1:]+[opening[0]]
for z, r, mat in ((P+.02,.10,'aged'),(P+.10,.045,'brass'),(P-.02,.17,'stone')):
    grow = {.10:0,.045:-.10,.17:.17}[r]
    c = (0, 2.9); path = []
    for x, y in line:
        d = Vector((x-c[0], y-c[1])); path.append((x+grow*(1 if x > 0 else -1), y+(grow if y > 4.8 else 0), z))
    pipe('Arch moulding', path, r, mat, n=10)
for i in range(22):  # bosses set in the moulding
    t = i/21*(len(line)-1); a, b = Vector(line[int(t)]), Vector(line[min(int(t)+1, len(line)-1)])
for s in (-1,1):
    for j in range(9): ball('Boss', s*4.62,.95+j*.46,P+.10, .055, 'brass', seg=6, rings=4)
for j in range(15): ball('Boss', (j-7)*.47,5.99,P+.10, .055, 'brass', seg=6, rings=4)
# The boards run under the curtain to the screen.
D = front+7.25
for i in range(16):
    z = front-.03-(i+.5)*D/16
    rbox('Board', 0,top-.02,z, 2*X-.02,.04,D/16-.008, ('boards','boardlight','boards','boarddark')[i%4], 0)
rbox('Apron', 0,top/2-.03,front-.05, 2*X,top-.06,.10, 'walnut', 0); rbox('Lip', 0,top-.015,front+.02, 2*X,.085,.13, 'brass', .03, 3)
for i in range(14):
    x = -X+(i+.5)*2*X/14
    plate('Apron panel', [rounded(.86,.36,.05,x,.26,1), rounded(.76,.26,.04,x,.26,1)], .03, 'aged', .008, 1, front)
    rbox('Apron field', x,.26,front+.005, .72,.22,.02, 'cherry', .006, 1)
for i in range(13):
    with at(-4.2+i*.7,top,front-.16):
        bent('Footlight shell', lambda u, t: (.10*cos(pi*u), .13*sin(half*t)+.005, .05-.07*sin(pi*u)*cos(half*t*.6)), 8, 4, 'brass', 3); ball('Footlight', 0,.05,-.005, .032, 'bulb', seg=8, rings=6)
for s in (-1,1):  # three steps up to the stage at each side
    for j in range(2): rbox('Stage step', s*5.7,(j+1)*top/3/2,front+.62-j*.3, 1.3,(j+1)*top/3,.34, 'boards', .012, 1); rbox('Step edge', s*5.7,(j+1)*top/3,front+.78-j*.3, 1.3,.02,.03, 'brass', .004, 1)
# Piers beside the arch: organ pipes in a gilded frame.
for s in (-1,1):
    with at(s*5.72,0,P):
        rbox('Pier plinth', 0,1.12,.10, 1.95,1.15,.22, 'stone', .02, 2); rbox('Pier top', 0,1.72,.13, 2.05,.09,.30, 'stone', .015, 1); rbox('Pier line', 0,1.66,.12, 1.98,.025,.27, 'brass', .005, 1)
        plate('Pier panel', [rounded(1.5,.66,.08,0,1.13,3), rounded(1.36,.52,.06,0,1.13,3)], .03, 'aged', .008, 1, .21)
        rbox('Pier field', 0,1.13,.205, 1.34,.50,.02, 'terra', 0); plate('Pier star', [star(0,1.13,.17)], .04, 'brass', .006, 1, .21)
        hs = [2.3,2.62,2.95,3.3,2.95,2.62,2.3] if s < 0 else [2.3,2.62,2.95,3.3,2.95,2.62,2.3]
        for j, h in enumerate(hs):
            x = (j-3)*.225
            lathe('Organ pipe', [(.02,1.78),(.075,2.02),(.082,2.05),(.082,1.75+h*.86),(.074,1.76+h*.86)], 'aged' if j%2 else 'brass', 12, x=x, z=.13)
            rbox('Mouth', x,2.13,.205, .07,.07,.02, 'dark', .004, 1)
        frame_ = [(-.86,1.76),(.86,1.76)]+[(.86*cos(a),3.86+.86*sin(a)) for a in [pi*i/14 for i in range(15)]]
        pipe('Organ frame', [(x,y,.10) for x,y in frame_[1:]]+[(-.86,1.76,.10)], .06, 'stone', n=8); pipe('Organ line', [(x,y,.15) for x,y in frame_[1:]]+[(-.86,1.76,.15)], .02, 'brass', n=6)
        rbox('Organ band', 0,2.42,.22, 1.62,.07,.04, 'aged', .012, 1)
        lamp('POINT', 0,1.9,.55, 14, 'ffb060', .1)
# Crest over the arch: star and moon.
with at(0,6.02,P+.16):
    plate('Crest', [oval(0,0,.80,.40,32)], .09, 'aged', .02, 2); plate('Crest rim', [oval(0,0,.70,.32,32), oval(0,0,.64,.27,32)], .03, 'brass', .008, 1, .09); plate('Crest face', [oval(0,0,.64,.27,32)], .02, 'night', .004, 1, .09)
    plate('Crest star', [star(-.22,0,.19)], .035, 'brass', .008, 1, .11)
    a = [(.24+.17*cos(t), .17*sin(t)) for t in [(-.62+1.24*i/14)*pi+pi for i in range(15)]]; b = [(.31+.135*cos(t), .135*sin(t)) for t in [(-.60+1.20*i/14)*pi+pi for i in range(15)]]
    plate('Crest moon', [a+b[::-1]], .035, 'brass', .006, 1, .11)
    for s in (-1,1):
        for j in range(5):
            with at(s*(.80+j*.20),-.02+.05*sin(j*1.1),.03,0,0,s*(-.5-j*.12)): plate('Laurel', [[(0,-.17),(.07,-.02),(0,.17),(-.07,-.02)]], .035, ('aged','brass')[j%2], .01, 1)
# Valance: seven swags over a pleated band.
v0 = P-.42
folds('Valance back', -4.5,4.5, 5.15,6.0, v0-.12, 'drapedark', 34, .07)
for i in range(7):
    cx, w = -4.5+9/14+i*9/7, 9/7
    pts, k, m_ = [], 7, 14
    for j in range(k+1):
        d = j/k
        for q in range(m_+1):
            t = q/m_; sag = sin(pi*t)
            pts.append((cx+(t-.5)*w*1.02, 5.86-d*(.16+.46*sag)+.0, v0+.05+.045*cos(d*pi*5)*sag+.09*sag*sin(pi*d)))
    raw('Swag', pts, [(j*(m_+1)+q,(j+1)*(m_+1)+q,(j+1)*(m_+1)+q+1,j*(m_+1)+q+1) for j in range(k) for q in range(m_)], 'drape', 1.4)
    pipe('Fringe', [(cx+(t/m_-.5)*w*1.02, 5.70-.46*sin(pi*t/m_)-.02, v0+.07) for t in range(m_+1)], .03, 'aged', n=6)
for i in range(8): lathe('Tassel', [(0,5.86),(.05,5.84),(.035,5.76),(.055,5.72),(.065,5.48),(0,5.47)], 'aged', 9, x=-4.5+i*9/7, z=v0+.13)
# The screen: black border round the white cloth (the picture itself is the game's).
sw, sh, sy, sz = scr['w'], scr['h'], scr['y'], scr['z']
for s in (-1,1): rbox('Mask', s*(sw/2+.35),sy,sz+.03, .7,sh+1.2,.05, 'dark', 0)
rbox('Mask', 0,sy-sh/2-.15,sz+.03, sw,.30,.05, 'dark', 0); rbox('Mask', 0,sy+sh/2+.35,sz+.03, sw,.7,.05, 'dark', 0)
sheet('Stage end', (-X,0,sz-.04), (2*X,0,0), (0,H,0), 'dark', 1.4)
for s in (-1,1): folds('Leg', *((-6.2,-4.35) if s < 0 else (4.35,6.2)), top,5.9, sz+.45, 'drapedark', 9, .10, seed=4+s)

# ---------------------------------------------------------------- behind the last row
piece('rear')
L = len(edges)*rise
for s in (-1,1):
    x, w = s*2.83, 3.9
    rbox('Screen wall', x,L+.42,3.62, w,.84,.10, 'walnut', 0); rbox('Screen cap', x,L+.88,3.62, w+.04,.10,.20, 'plush', .045, 3); rbox('Cap line', x,L+.82,3.62, w+.02,.025,.17, 'brass', .005, 1)
    for f in (-1,1):
        for j in range(5): rbox('Screen panel', x-w/2+(j+.5)*w/5,L+.42,3.62+f*.055, w/5-.14,.56,.02, 'cherry', .008, 1)
    for e in (-1,1): rbox('End post', x+e*w/2,L+.48,3.62, .12,.98,.16, 'cherry', .015, 1); ball('End ball', x+e*w/2,L+1.04,3.62, .07, 'brass', seg=12, rings=8)
# Star lanterns on chains, out of the way of the picture.
for s in (-1,1):
    for z in (-1.6,1.42,4.45):
        with at(s*5.35,0,z):
            y = 4.15; pipe('Chain', [(0,5.55,0),(0,y+.40,0)], .010, 'iron', n=5)
            lathe('Lantern cap', [(0,y+.40),(.05,y+.38),(.12,y+.28),(0,y+.27)], 'brass', 8)
            core = [Vector(v).normalized() for v in ((1,1,1),(1,1,-1),(1,-1,1),(1,-1,-1),(-1,1,1),(-1,1,-1),(-1,-1,1),(-1,-1,-1))]
            for ax in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)):
                a = Vector(ax); near = sorted([c_ for c_ in core if c_.dot(a) > 0], key=lambda c_: atan2(c_.dot(a.cross(Vector((a.y,a.z,a.x)))), c_.dot(Vector((a.y,a.z,a.x)))))
                for q in range(4): mesh('Lantern', [tuple(near[q]*.17+Vector((0,y,0))), tuple(near[(q+1)%4]*.17+Vector((0,y,0))), tuple(a*.30+Vector((0,y,0)))], [(0,1,2)], ('opal','bulb')[q%2], .1)
                pipe('Lantern rib', [tuple(near[0]*.17+Vector((0,y,0))),tuple(a*.305+Vector((0,y,0))),tuple(near[2]*.17+Vector((0,y,0)))], .009, 'brass', n=4)
            lamp('POINT', 0,y,0, 34, 'ffc27a', .28)

# ---------------------------------------------------------------- the entrance wall, hidden from a camera behind it
piece('back')
sheet('Back wall', (X,L,Z), (-2*X,0,0), (0,H-L+.4,0), 'plaster', .6)
with at(0,L,Z,0,pi,0):
    rbox('Back dado', -4.35,.55,.035, 5.0,1.1,.07, 'walnut', 0); rbox('Back dado', 4.35,.55,.035, 5.0,1.1,.07, 'walnut', 0)
    for s in (-1,1): rbox('Back cap', s*4.35,1.12,.06, 5.0,.08,.14, 'cherry', .02, 2)
    rbox('Door frame', 0,1.42,.05, 3.1,2.86,.12, 'cherry', .02, 1); rbox('Door head', 0,2.92,.10, 3.4,.18,.24, 'aged', .03, 2)
    for s in (-1,1):
        rbox('Door', s*.66,1.27,.13, 1.28,2.5,.06, 'leather', .03, 2)
        for j in range(5):
            for i in range(4): ball('Stud', s*.66+(i-1.5)*.29+(.14 if j%2 else 0)*(1 if i < 3 else 0),.35+j*.30,.165, .018, 'brass', seg=6, rings=4)
        plate('Porthole', [oval(s*.66,1.98,.21,.21,20), oval(s*.66,1.98,.16,.16,20)], .035, 'brass', .008, 1, .155); plate('Port glass', [oval(s*.66,1.98,.165,.165,20)], .012, 'opal', 0, 1, .155)
        pipe('Handle', [(s*.12,1.0,.17),(s*.12,1.03,.23),(s*.12,1.37,.23),(s*.12,1.40,.17)], .016, 'brass', n=8)
        folds('Door curtain', *((-2.35,-1.5) if s < 0 else (1.5,2.35)), 0,3.0, .10, 'drape', 6, .10, seed=9+s); pipe('Tie', [(s*1.5,1.2,.24),(s*1.95,1.12,.27),(s*2.33,1.2,.22)], .03, 'aged', n=6)
        plate('Frame', [rounded(1.0,1.36,.05,s*4.3,2.05,2), rounded(.86,1.22,.03,s*4.3,2.05,2)], .05, 'aged', .012, 1, .02)
        lamp('POINT', s*4.3,3.0,.5, 12, 'ffc080', .1)
    rbox('Exit', 0,3.22,.08, .86,.26,.08, 'glassdark', .015, 1); words('出口', 0,3.22,.12, .19, .012, 'exit', 0)
    rbox('Port', 0,4.1,.06, 1.0,.55,.12, 'walnut', .02, 1); rbox('Port hole', 0,4.1,.12, .78,.34,.02, 'opal', 0)

# ---------------------------------------------------------------- the seat, and the curtain that moves
piece('seat')


def seat():
    # Tip-up seat: buttoned back in a wooden frame, sprung cushion, gilded iron standards.
    with at(0,.40,.23,.20,0,0):
        plate('Back', [spline([(-.27,-.02),(.27,-.02),(.28,.38),(.20,.55),(0,.60),(-.20,.55),(-.28,.38)],3)], .10, 'plush', .03, 2, -.09)
        plate('Back shell', [spline([(-.285,-.05),(.285,-.05),(.30,.40),(.215,.58),(0,.635),(-.215,.58),(-.30,.40)],3)], .035, 'walnut', .012, 1, .0)
        for i,(x,y) in enumerate(((-.14,.14),(0,.14),(.14,.14),(-.07,.28),(.07,.28),(-.14,.42),(0,.42),(.14,.42))): ball('Button', x,y,-.094, .013, 'plushdark', seg=5, rings=3)
        plate('Number', [oval(0,.50,.045,.03,8)], .008, 'brass', .002, 1, .034)
    rbox('Cushion', 0,.43,-.05, .54,.13,.48, 'plush', .05, 2); rbox('Pan', 0,.35,-.04, .50,.05,.42, 'walnut', .012, 1)


seat_spots = [(s['x'], s['y'], s['z']) for s in plan['seats']]
seat()
for s in (-1,1):
    x = s*.31 if s < 0 else .31
    rbox('Arm', x,.645,-.02, .075,.045,.46, 'cherry', .016, 1)
    plate_side = [(.20,.02),(.24,.02),(.22,.10),(.15,.20),(.14,.36),(.20,.60),(.08,.62),(-.14,.62),(-.20,.60),(-.10,.50),(-.03,.34),(-.05,.18),(-.16,.08),(-.20,.02)]
    with at(x,0,0,0,-half,0): plate('Standard', [plate_side], .035, 'aged', 0, 1, -.018)
piece('drape')
wide = 4.6
pts, n = [], 22
for j, t in enumerate((0,.05,.3,.65,1)):
    for i in range(n*4+1):
        q = i/4; d = .11*(1.2-.35*t)*(cos(tau*(q+.18*sin(q*1.3)))*.5+.5)**.8; pts.append((wide*i/(n*4), top+.04+(5.75-top)*t, d))
raw('Cloth', pts, [(r*(n*4+1)+i, r*(n*4+1)+i+1, (r+1)*(n*4+1)+i+1, (r+1)*(n*4+1)+i) for r in range(4) for i in range(n*4)], 'drape', 1.4)
hem = pts[:n*4+1]; raw('Hem', [(x,y+u,z+.012) for u in (.05,.22) for x,y,z in hem], [(i,i+1,n*4+2+i,n*4+1+i) for i in range(n*4)], 'aged', 1.4)

# ---------------------------------------------------------------- light
for s in (-1,1):
    lamp('AREA', s*(X-.62),5.0,1.4, 120, 'ff9a5c', .25, (s*(X-2.2),7.5,1.4), h=13, spread=2.4)  # dusk along the edge of the sky
    for zc in mid: lamp('POINT', s*(X+.2),2.62,zc, 11, 'ff9d58', .08)
lamp('AREA', 0,6.3,1, 150, '93abff', 7, (0,0,1), h=10)
lamp('AREA', 0,5.05,1.2, 120, '6f8dff', 5, (0,8,1.2), h=11)
for x in (-3,0,3): lamp('SPOT', x,5.5,-2.6, 170, 'ffd9a8', .15, (x*.8,2.4,-5.9), spread=1.5)
lamp('AREA', scr['x'],scr['y'],scr['z']+.12, 260, 'ffffff', scr['w'], (0,scr['y'],0), 'screen', h=scr['h'])

done = {}
for n_, g in parts.items(): done[n_] = join('cinema-star-'+n_, list(g.objects))
for n_, c in (('room',.62),('stage',.9),('rear',.9),('back',.8),('seat',1),('drape',1.3)): refine(done[n_], c)
# The curtain and the seats stand in the room while the light is measured.
s1, d1 = done['seat'], done['drape']
C3 = C.to_3x3()
copies = []
for x, y, z in seat_spots:
    o = bpy.data.objects.new('Seat copy', s1.data); bpy.context.scene.collection.objects.link(o); o.location = C@Vector((x,y,z)); copies.append(o)
s1.hide_render = True
for s in (-1,1):
    o = bpy.data.objects.new('Drape copy', d1.data); bpy.context.scene.collection.objects.link(o); o.location = C@Vector((s*4.55,0,-5.95)); o.scale = (-s*.24,1,1); copies.append(o)
d1.hide_render = True
if 'look' in sys.argv:
    out = Path(sys.argv[-1])
    look(out/'star-a.jpg', (0,3.9,10.5), (0,1.9,0)); look(out/'star-b.jpg', (2.0,2.4,4.5), (-5.5,2.6,-2)); look(out/'star-c.jpg', (0,2.6,-3.5), (0,2.0,6))
    sys.exit()
for n_ in ('room','stage','rear','back'): bake(done[n_], Z)
# One seat and the curtain are measured where they stand for all.
s1.hide_render = False; s1.location = C@Vector((1.36,.2*2,.15)); s1.data.transform(Matrix());
export_at = s1.location.copy(); near = min(copies[:len(seat_spots)], key=lambda o: (o.location-export_at).length); near.hide_render = True
s1.data.transform(Matrix.Translation(export_at)); s1.location = (0,0,0); bpy.context.view_layer.update(); bake(s1); s1.data.transform(Matrix.Translation(-export_at)); near.hide_render = False
for c_ in copies[-2:]: c_.hide_render = True
d1.hide_render = False; back_ = C@Vector((-4.55,0,-5.95)); d1.data.transform(Matrix.Translation(back_)); bake(d1); d1.data.transform(Matrix.Translation(-back_))
for n_, o in done.items(): export(o, o.name)
for l, k in lamps: l.hide_render = False
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'cinema-star.blend'), compress=True)
print({n_: len(o.data.vertices) for n_, o in done.items()})
