"""GIKO BEAT: the rhythm game of the game corner with its neon, the four round buttons, and the
DJ booth beside it. Game coordinates (x right, y up, z to the player); the origin lies on the
floor. Every neon tube is also written down as a line (assets/beat/neon.json), so that the game
can lay a soft halo over it. Run:
blender -b --factory-startup --python tools/blender/beat.py"""
from pathlib import Path
import json
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
# Roughness .41 stands for woven carbon and .43 for the grille: src/beat-cabinet.js draws both.
finishes.update({
    'carbon': ('0d0e14',.35,.41,0), 'grille': ('101018',.3,.43,0), 'shell': ('08080c',.55,.22,0), 'plate': ('15161f',.7,.34,0), 'edge': ('4a4f60',1,.28,0), 'pit': ('030306',0,.6,0),
    'bolt': ('9aa2b4',1,.25,0), 'cyan': ('19d8ff',0,.3,1), 'pinktube': ('ff3fc0',0,.3,1), 'yellow': ('ffd61e',0,.3,1), 'letter': ('5af4ff',0,.3,1), 'pinkletter': ('ff7ad6',0,.3,1), 'blueletter': ('6fc8ff',0,.3,1),
    'dimblue': ('0f4a86',0,.4,.35), 'dimpink': ('7a1a72',0,.4,.35), 'silver': ('c9ced9',1,.24,0), 'vinyl': ('0a0a0d',.2,.3,0), 'cushion': ('17171d',0,.7,0), 'redlabel': ('d8335a',0,.4,0), 'bluelabel': ('2f86d8',0,.4,0),
})
font = json.loads((assets/'beat'/'font.json').read_text(encoding='utf-8'))
lines = {}


def world(p): return frame[-1]@Vector(p)


def halo(points, mat, r, normal=(0,0,1), wide=.055, power=1):
    tint = {'cyan':0,'letter':0,'blueletter':0,'dimblue':0,'pinktube':1,'pinkletter':1,'dimpink':1,'yellow':2}[mat]
    n = (frame[-1].to_3x3()@Vector(normal)).normalized()
    lines.setdefault(group.name, []).append({'c':tint,'w':round(wide+r,3),'k':power,'n':[round(v,3) for v in n],'p':[round(v,4) for q in points for v in world(q)]})


def neon(points, mat, r=.007, normal=(0,0,1), wide=.055, power=1, n=6):
    """A glass tube along the points, with a halo in the plane it lies in."""
    pts = [tuple(p) if len(p) == 3 else (p[0],p[1],0) for p in points]
    closed = pts[0] == pts[-1]
    pipe('Neon', pts[:-1] if closed else pts, r, mat, closed, n)
    halo(pts, mat, r, normal, wide, power)


def ribbon(points, w):
    """Outline of a broad pen line with mitred corners."""
    P = [Vector((p[0],p[1])) for p in points]; closed = (P[0]-P[-1]).length < 1e-6
    if closed: P = P[:-1]
    k, left, right = len(P), [], []
    for i, p in enumerate(P):
        a = (p-P[i-1]).normalized() if closed or i > 0 else None
        b = (P[(i+1)%k]-p).normalized() if closed or i < k-1 else None
        a, b = a or b, b or a
        n1, n2 = Vector((-a.y,a.x)), Vector((-b.y,b.x)); m = (n1+n2).normalized(); s = w/2/max(.35,m.dot(n1))
        left.append(p+m*s); right.append(p-m*s)
    return ([left, right[::-1]] if closed else [left+right[::-1]])


def measure(text, h):
    u = h/font['height']; x = 0
    for ch in text: x += (font['glyphs'][ch][0]+font['gap'])*u
    return x-font['gap']*u


def letters(text, x, y, z, h, d, mat, pen=1.05, slant=0, align=0, glow=None, bevel=0):
    """Angular capitals; y is the foot of the line. Returns its width."""
    u = h/font['height']; wide = measure(text, h); at_x = x-(wide/2 if align == 0 else 0 if align < 0 else wide)
    for ch in text:
        width, *strokes = font['glyphs'][ch]
        for st in strokes:
            pts = [(at_x+a*u+slant*b*u, y+b*u) for a, b in st]
            ring = ribbon(pts, pen*u)
            if bevel: plate('Letter', ring, d, mat, bevel, 1, z)
            else:
                # Flat letters need no more than their face.
                bm = bmesh.new(); n = len(pts)-(1 if pts[0] == pts[-1] else 0)
                if len(ring) == 2:
                    l, r = ring[0], ring[1][::-1]; q = [(l[i],l[(i+1)%n],r[(i+1)%n],r[i]) for i in range(n)]
                else:
                    l, r = ring[0][:n], ring[0][n:][::-1]; q = [(l[i],l[i+1],r[i+1],r[i]) for i in range(n-1)]
                for f in q:
                    if (f[1]-f[0]).cross(f[2]-f[0]) < 0: f = f[::-1]
                    bm.faces.new([bm.verts.new((v.x,v.y,z+d)) for v in f])
                me = bpy.data.meshes.new('Letter'); bm.to_mesh(me); bm.free(); finish(me,'Letter',mat)
            if glow: halo([(a,b,z+d) for a,b in pts], mat, pen*u/2, wide=glow[0], power=glow[1])
        at_x += (width+font['gap'])*u
    return wide


def mirror(points): return [(-p[0],*p[1:]) for p in points]
def both(points): return (points, mirror(points))


def bolt(x, y, z, r=.011):
    with at(x,y,z,half): lathe('Bolt',[(r*1.25,-.004),(r*1.25,.002),(r,.006),(0,.006)],'bolt',6,cap=False)


tilt, slope = .15, .13
begin('beat-cabinet')
# --- foot, lower body and its armour
rbox('Kick',0,.045,.02,1.52,.09,.90,'pit',.01,1)
rbox('Body',0,.49,-.02,1.56,.86,.86,'carbon',.02)
for s in (-1,1):
    # side plate with the outline of the whole cabinet
    with at(s*.80,0,0,0,half):
        side = [(-.72,.03),(-.50,0),(.40,0),(.46,.06),(.46,.88),(.16,.99),(.03,2.02),(-.06,2.52),(.46,2.40)]
        # z runs to the left in this frame: u = -z
        ring = [(-z,y) for z,y in [(-.46,.02),(.46,.02),(.52,.10),(.46,.40),(.50,.56),(.66,.66),(.72,.80),(.70,.90),(.14,1.00),(.02,1.10),(-.16,2.22),(-.46,2.22)]]
        plate('Side',[ring],.05,'shell',.008,1,-.025)
        for f in (1,-1):
            with at(0,0,.026 if f>0 else -.026,0,0 if f>0 else pi):
                g = -f
                neon([(g*.40,.10),(g*.38,.42),(g*.44,.58),(g*.60,.70),(g*.62,.82)],'cyan',.007)
                neon([(g*-.38,.14),(g*-.38,.92),(g*-.28,1.04),(g*-.28,1.60),(g*-.34,1.72),(g*-.34,2.12)],'pinktube',.007)
                if f == s:
                    # a cat of neon on the outer side
                    ring2 = scaled(catface,.24,g*.05,.52); neon(ring2+[ring2[0]],'cyan',.007)
                    for e in (-1,1): neon([(g*.05+e*.05,.55),(g*.05+e*.05,.50)],'cyan',.008,wide=.03)
                    neon([(g*.05-.035,.455),(g*.05,.475),(g*.05+.035,.455)],'pinktube',.005,wide=.03)
    # armour in front: a slanted cheek on both sides
    cheek = [(s*x,y) for x,y in [(.42,.06),(.78,.06),(.80,.30),(.74,.40),(.80,.52),(.80,.62),(.56,.62),(.42,.36)]]
    plate('Cheek',[cheek[::s]],.06,'carbon',.008,1,.405)
    plate('Cheek plate',[[(s*x,y) for x,y in [(.52,.12),(.70,.12),(.72,.28),(.67,.37),(.72,.49),(.60,.54),(.52,.38)]][::s]],.014,'plate',.004,1,.463)
    neon([(s*.745,.47,.472),(s*.625,.445,.472),(s*.515,.25,.472),(s*.515,.10,.472)][::1],'cyan',.0085)
    neon([(s*.785,.245,.472),(s*.690,.215,.472),(s*.605,.075,.472)],'pinktube',.0085)
    for y in (.10,.58): bolt(s*.755,y,.466)
# --- the bulge in the middle with the loudspeaker
hexagon = lambda w,h,c,y: [(-w,y+h),(w,y+h),(w+c,y+h*.35),(w*.62,y-h),(-w*.62,y-h),(-w-c,y+h*.35)]
plate('Bulge',[hexagon(.41,.20,.085,.475)],.30,'shell',.014,2,.38)
plate('Speaker rim',[hexagon(.345,.145,.07,.475),hexagon(.315,.118,.060,.475)[::-1]],.022,'plate',.005,1,.680)
plate('Grille',[hexagon(.32,.122,.062,.475)],.008,'grille',.001,1,.678)
h = hexagon(.330,.131,.065,.475)
neon([(h[1][0],h[1][1],.703),(h[0][0],h[0][1],.703),(h[5][0],h[5][1],.703)],'cyan',.0075); neon([(h[1][0],h[1][1],.703),(h[2][0],h[2][1],.703)],'cyan',.0075)
neon([(h[5][0],h[5][1],.703),(h[4][0],h[4][1],.703),(h[3][0],h[3][1],.703),(h[2][0],h[2][1],.703)],'pinktube',.0075)
rbox('Coin door',0,.17,.42,.44,.20,.05,'plate',.010); rbox('Coin slot',-.09,.19,.447,.10,.055,.006,'pit',.002,1); rbox('Coin slot',.09,.19,.447,.10,.055,.006,'pit',.002,1)
for s in (-1,1): neon([(s*.13,.115,.449),(s*.05,.115,.449)],'yellow',.004,wide=.025)
# --- the deck: a broad plate that leans to the player
for s in (-1,1):
    skirt = [(.30,.62),(.60,.62),(.70,.72),(.725,.86),(.30,.93)]
    profile('Skirt',skirt,min(s*.36,s*.895),max(s*.36,s*.895),'carbon',.012)
    neon([(s*.875,.800,.722),(s*.52,.762,.715),(s*.44,.762,.715)],'cyan',.010,(0,-.15,1),.07)
    bolt(s*.845,.70,.700); bolt(s*.47,.70,.700)
with at(0,.935,.42,-half+slope):
    deck = [(-.80,-.33),(.80,-.33),(.925,-.22),(.925,.12),(.84,.31),(-.84,.31),(-.925,.12),(-.925,-.22)]
    plate('Deck',[deck],.07,'carbon',.012,2,-.07)
    # raised rim, broken in the middle of the front
    for s in (-1,1):
        rim = [(s*.84,.29),(s*.908,.12),(s*.908,-.212),(s*.795,-.312),(s*.46,-.312)]
        neon([(a,b,.006) for a,b in rim],'pinktube',.0085,wide=.06)
        neon([(a,b,.004) for a,b in [(s*.63,.265),(s*.735,.265),(s*.83,.09),(s*.83,-.06),(s*.70,-.225),(s*.56,-.225)]],'cyan',.0055)
        neon([(a,b,.004) for a,b in [(s*.70,.225),(s*.775,.09),(s*.775,.02)]],'pinktube',.004,wide=.035)
        for a,b in ((.872,-.17),(.872,.10),(.52,-.27)): bolt(s*a,b,.0,.010)
        plate('Deck inlay',[[(s*x,y) for x,y in [(.012,-.285),(.40,-.285),(.47,-.255),(.66,-.255),(.79,-.12),(.79,.09),(.70,.24),(.012,.24)]][::s]],.004,'carbon',.0015,1)
    neon([(-.09,.272,.003),(.09,.272,.003)],'pinktube',.004,wide=.035)
    for i in range(4):
        x = (i-1.5)*.32; m = 'cyan' if i%2==0 else 'pinktube'
        with at(x,.025,0,half):
            # chrome flange, dark groove, ring of light and the seat of the dome
            lathe('Flange',[(.140,.002),(.140,.012),(.132,.022),(.122,.024),(.120,.012)],'silver',40,cap=False)
            lathe('Groove',[(.120,.012),(.112,.010),(.112,.024)],'pit',40,cap=False)
            lathe('Light ring',[(.113,.010),(.115,.030),(.108,.042),(.101,.044)],m,40,cap=False)
            lathe('Collar',[(.101,.040),(.100,.052),(.094,.056),(.090,.050),(.090,.010)],'silver',40,cap=False)
        letters('LANE '+str(i+1),x,-.195,.0045,.036,.001,'blueletter' if i%2==0 else 'pinkletter',.95,.10,glow=(.018,.6))
# --- three small buttons on the lip
with at(0,.842,.752,-.62):
    plate('Lip',[[(-.40,-.075),(-.36,-.092),(.36,-.092),(.40,-.075),(.46,.055),(.42,.082),(-.42,.082),(-.46,.055)]],.07,'shell',.010,2,-.07)
    for x,w,hh,text,m,l in ((-.262,.185,.070,'SELECT','dimblue','blueletter'),(0,.255,.092,'START','yellow','yellow'),(.262,.185,.070,'OPTION','dimpink','pinkletter')):
        box8 = lambda q: [(x-w/2+q+.018,-hh/2+q),(x+w/2-q-.018,-hh/2+q),(x+w/2-q,-hh/2+q+.018),(x+w/2-q,hh/2-q-.018),(x+w/2-q-.018,hh/2-q),(x-w/2+q+.018,hh/2-q),(x-w/2+q,hh/2-q-.018),(x-w/2+q,-hh/2+q+.018)]
        plate(text,[box8(.004)],.016,'pit',.004,1); r = [(a,b,.015) for a,b in box8(.0)]
        neon(r+[r[0]],m,.0065 if m=='yellow' else .0040,wide=.045 if m=='yellow' else .02,power=1 if m=='yellow' else .5)
        size = .038 if m=='yellow' else .023
        letters(text,x,-size/2,.0165,size,.001,l,1.0,.08,glow=(.022,.8) if m=='yellow' else None)
    for s in (-1,1): bolt(s*.405,.052,.0,.008)
# --- the housing of the screen leans back
with at(0,1.045,.115,-tilt):
    rbox('Back',0,.60,-.235,1.56,1.28,.40,'shell',.02)
    plate('Bezel',[[(-.745,-.055),(.745,-.055),(.745,1.225),(-.745,1.225)],[(-.702,.012),(-.702,1.168),(.702,1.168),(.702,.012)]],.040,'shell',.008,2,-.022)
    rbox('Screen bed',0,.59,-.040,1.42,1.18,.02,'pit',.002,1)
    for s in (-1,1):
        post = [(.725,-.07),(.905,-.07),(.905,.17),(.868,.25),(.868,.60),(.830,.69),(.830,1.265),(.725,1.265)]
        plate('Post',[[(s*x,y) for x,y in post][::s]],.30,'carbon',.010,2,-.235)
        plate('Post plate',[[(s*x,y) for x,y in [(.745,.30),(.800,.30),(.800,.56),(.770,.64),(.770,.92),(.745,.92)]][::s]],.012,'plate',.003,1,.066)
        neon([(s*.878,-.035,.071),(s*.878,.185,.071),(s*.842,.262,.071),(s*.842,.612,.071),(s*.803,.704,.071),(s*.803,1.06,.071),(s*.770,1.12,.071)],'cyan',.0095,wide=.075)
        neon([(s*.757,1.02,.080),(s*.757,.70,.080)],'pinktube',.004,wide=.03)
        for y in (.02,1.215): bolt(s*.76,y,.066)
        # hinge between housing and sign
        rbox('Neck',s*.56,1.31,-.12,.26,.24,.22,'plate',.012)
# --- the sign
with at(0,2.585,.03,.10):
    out = [(-.70,-.265),(-.44,-.265),(-.40,-.300),(.40,-.300),(.44,-.265),(.70,-.265),(.845,-.150),(.845,.125),(.745,.245),(.43,.245),(.36,.205),(-.36,.205),(-.43,.245),(-.745,.245),(-.845,.125),(-.845,-.150)]
    inn = [(-.665,-.205),(.665,-.205),(.775,-.115),(.775,.095),(.690,.185),(-.690,.185),(-.775,.095),(-.775,-.115)]
    plate('Sign',[out],.34,'shell',.016,2,-.27); plate('Sign rim',[out,inn[::-1]],.040,'carbon',.008,2,.066)
    plate('Sign panel',[inn],.010,'pit',.001,1,.066)
    # circuit lines behind the name
    seed = 5
    for i in range(26):
        seed = (seed*1103+377)%9973; a = (seed%1000)/1000; b = (seed*7%1000)/1000; c = (seed*13%1000)/1000
        x, y, l = -.70+1.28*a, -.155+.31*b, .05+.13*c; d = .022 if seed%2 else -.022
        if abs(y)>.15: d = -abs(d) if y>0 else abs(d)
        pts = [(x,y),(x+l*.5,y),(x+l*.5+abs(d),y+d),(min(.72,x+l+abs(d)),y+d)]
        for l1 in ribbon(pts,.0036): plate('Trace',[l1],.002,'dimblue' if i%3 else 'dimpink',0,1,.076)
    letters('GIKO BEAT',0,-.072,.084,.180,.030,'letter',1.12,0,glow=(.075,1.15),bevel=.006)
    top = [(-.40,.178),(-.665,.178),(-.752,.092),(-.752,-.108),(-.655,-.188),(-.47,-.188)]
    for s in (-1,1):
        neon([(s*x,y,.108) for x,y in [(.33,.185),(.395,.225),(.735,.225),(.822,.118),(.822,-.142),(.692,-.245),(.47,-.245)]],'pinktube',.0085,wide=.07)
        neon([(s*-x,y,.086) for x,y in top],'cyan',.0065,wide=.06)
    neon([(-.33,.185,.108),(.33,.185,.108)],'pinktube',.0085,wide=.07)
    # the tongue below with the second line
    tongue = [(-.40,-.310),(.40,-.310),(.47,-.255),(.40,-.198),(-.40,-.198),(-.47,-.255)]
    plate('Tongue',[tongue],.030,'pit',.005,1,.088)
    neon([(a,b,.119) for a,b in [(-.395,-.203),(-.460,-.255),(-.395,-.305)]],'cyan',.0045,wide=.035); neon([(a,b,.119) for a,b in [(.395,-.203),(.460,-.255),(.395,-.305)]],'cyan',.0045,wide=.035)
    letters('RHYTHM GAME • DJ MIX',0,-.274,.1185,.038,.001,'pinkletter',1.0,0,glow=(.022,.8))
    for s in (-1,1):
        for x,y in ((.60,.215),(.785,-.18)): bolt(s*x,y-.02 if y<0 else y+.008,.104,.009)
pack('beat-cabinet')

begin('beat-dome')
# A shallow dome of milky plastic; its seat is at y=0.
lathe('Dome',[(.0885,-.012),(.0885,.010),(.086,.020),(.078,.033),(.064,.044),(.046,.0515),(.024,.0555),(0,.0565)],'spark',36,angle=3)
pack('beat-dome')

# --- the DJ booth: two decks and a mixer on a table, headphones and a sign on the wall
begin('beat-booth')
front = [(-1.02,.02),(1.02,.02),(1.06,.12),(1.06,.80),(.98,.90),(-.98,.90),(-1.06,.80),(-1.06,.12)]
plate('Booth',[front],.58,'carbon',.014,2,.02); plate('Booth top',[[(-1.09,.02),(1.09,.02),(1.09,.60),(.98,.68),(-.98,.68),(-1.09,.60)]],.001,'pit',0,1) if False else rbox('Booth top',0,.915,.33,2.16,.04,.70,'shell',.012)
rbox('Booth kick',0,.05,.32,2.0,.10,.50,'pit',.01,1)
neon([(-.96,.16,.608),(-.96,.72,.608),(-.86,.82,.608),(-.30,.82,.608)],'cyan',.009,wide=.07); neon([(.96,.16,.608),(.96,.72,.608),(.86,.82,.608),(.30,.82,.608)],'pinktube',.009,wide=.07)
plate('Booth inlay',[hexagon(.50,.23,.10,.44)],.012,'grille',.002,1,.598); h = [(a,b,.612) for a,b in hexagon(.51,.24,.10,.44)]; neon(h[:3],'cyan',.007); neon(h[2:]+[h[0]],'pinktube',.007)
for u in range(9): neon([(-.32+u*.08,.33,.616),(-.32+u*.08,.38+.13*abs(sin(u*1.9+.6)),.616)],'yellow' if u%3==1 else 'cyan' if u%3 else 'pinktube',.009,wide=.03)
for s in (-1,1):
    with at(s*.66,.936,.33):
        rbox('Deck case',0,.030,0,.52,.060,.44,'plate',.010); lathe('Platter',[(.182,.060),(.182,.074),(.176,.078),(0,.078)],'silver',40,-.045*s,0,.0)
        lathe('Record',[(.172,.079),(.172,.082),(.060,.082)],'vinyl',40,-.045*s,0,0,cap=False); lathe('Record label',[(.060,.0822),(0,.0822)],'redlabel' if s<0 else 'bluelabel',24,-.045*s,0,0)
        for r in (.10,.135): pipe('Groove',[(-.045*s+r*cos(a),.0825,r*sin(a)) for a in (tau*i/36 for i in range(36))],.0009,'edge',True,3)
        pipe('Arm',[(s*.205,.10,-.15),(s*.205,.10,.02),(s*.115,.092,.105)],.006,'silver',n=6); lathe('Arm base',[(.030,.060),(.030,.092),(.018,.105),(0,.105)],'silver',16,s*.205,0,-.15); rbox('Needle',s*.108,.090,.112,.022,.014,.034,'shell',.003,1)
        rbox('Pitch',s*.215,.064,.14,.018,.006,.10,'pit',.001,1); rbox('Pitch knob',s*.215,.070,.13,.026,.010,.014,'silver',.002,1)
        lathe('Key',[(.022,.060),(.022,.068),(0,.068)],'cyan' if s<0 else 'pinktube',14,-s*.215,0,.165)
with at(0,.936,.33):
    rbox('Mixer',0,.040,0,.36,.080,.44,'shell',.010)
    for i in range(4):
        for j in range(3): lathe('Knob',[(.013,.080),(.012,.100),(0,.100)],('silver','cyan','pinktube')[j] if i in (0,3) else 'silver',10,-.12+i*.08,0,-.17+j*.055)
        rbox('Fader slot',-.12+i*.08,.081,.07,.006,.002,.12,'pit',0); rbox('Fader',-.12+i*.08,.088,.04+.025*(i*3%4),.024,.014,.014,'silver',.002,1)
    for s in (-1,1):
        for j in range(6): rbox('Level',s*.012,.081,-.16+j*.020,.014,.003,.012,'yellow' if j==0 else 'cyan',0)
    rbox('Cross',.0,.081,.185,.16,.002,.006,'pit',0); rbox('Cross fader',.02,.088,.185,.014,.014,.026,'silver',.002,1)
for s in (-1,1):
    with at(s*.62,1.80,.05,0,0,s*.10):
        pipe('Hook',[(0,.165,-.05),(0,.165,.02),(0,.185,.03)],.006,'silver',n=6)
        pipe('Band',[(.105*sin(a),.045+.115*cos(a),.0) for a in (-1.75+3.5*i/14 for i in range(15))],[.010]*4+[.015]*7+[.010]*4,'shell',n=8)
        for e in (-1,1):
            with at(e*.108,.005,.0,0,e*half): lathe('Cup',[(.050,-.012),(.060,.0),(.060,.022),(.046,.030),(0,.030)],'shell',24) if False else None
            with at(e*.112,.005,0,0,0,-e*half):
                lathe('Cup',[(.044,-.030),(.058,-.024),(.060,-.004),(.050,.016),(0,.022)],'shell',24); lathe('Cup ring',[(.047,.0165),(.040,.0205)],'cyan' if s<0 else 'pinktube',24,cap=False); lathe('Pad',[(.030,-.046),(.054,-.044),(.057,-.028)],'cushion',24,cap=False)
with at(0,2.46,.07):
    w = measure('DJ BOOTH • LIVE',.20)/2
    rbox('Sign back',0,.02,-.035,2*w+.34,.40,.03,'shell',.010)
    r = [(-w-.13,-.13),(-w-.09,-.17),(w+.09,-.17),(w+.13,-.13),(w+.13,.17),(w+.09,.21),(-w-.09,.21),(-w-.13,.17)]; neon([(a,b,-.012) for a,b in r+[r[0]]],'pinktube',.008,wide=.06)
    letters('DJ BOOTH • LIVE',0,-.08,-.018,.20,.018,'pinkletter',.80,.0,glow=(.07,1),bevel=.004)
    for s in (-1,1): pipe('Chain',[(s*w*.8,.22,-.03),(s*w*.8,1.86,-.03)],.004,'silver',n=4)
pack('beat-booth')
(assets/'beat'/'neon.json').write_text(json.dumps(lines,separators=(',',':'))+'\n',encoding='utf-8')
save('giko-beat')
