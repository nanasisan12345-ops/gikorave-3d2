"""The mural on the back of the club: a cat scratching the moon like a record, and the town
below it dancing as an equaliser. A painted relief with neon tubes, up to 16 cm deep.
Coordinates: x from the middle of the wall, y from the ground, z out of the wall. Run:
blender -b --factory-startup --python tools/blender/mural.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'night': ('1b1650',0,.8,.30), 'dusk': ('3a1d7c',0,.8,.30), 'violet': ('6a2aa0',0,.8,.30), 'magenta': ('b8328f',0,.8,.30), 'town': ('0e1034',0,.8,.12), 'townroof': ('272a6e',0,.7,.25),
    'line': ('0b0a26',0,.7,.05), 'fur': ('fff6ee',0,.7,.36), 'shade': ('b9b4ea',0,.7,.30), 'earpink': ('ff9cc0',0,.6,.34), 'cheekpink': ('ff8fb4',0,.6,.40),
    'jacket': ('f0407e',0,.55,.30), 'jacketdark': ('a81f66',0,.6,.24), 'stripe': ('ffd84f',0,.5,.40), 'phones': ('28c4d8',0,.35,.30), 'phonesdark': ('17346e',0,.5,.16),
    'glass': ('231a5e',0,.15,.20), 'glint': ('ff8ad0',0,.3,.55), 'vinyl': ('14122e',0,.32,.10), 'groove': ('4a4690',0,.3,.30), 'moon': ('ffe9a0',0,.6,.62), 'crater': ('eebd5c',0,.6,.50),
    'ncyan': ('3df2ff',0,.4,1), 'npink': ('ff4fc0',0,.4,1), 'nyellow': ('ffe04a',0,.4,1), 'ngreen': ('5cff9a',0,.4,1), 'nwhite': ('fff4e0',0,.4,1), 'chalk': ('ffffff',0,.5,.75), 'pupil': ('0b0a26',0,.3,0),
})
L, R, B, T0 = -5.40, 5.40, .06, 5.36


def flow(x): return 3.02+.46*sin(x*.98+.55)+.14*sin(x*2.3)      # the same curve is in src/club-mural.js
def tower(i): return .72+.50*abs(sin(i*1.7+.3))+.42*abs(sin(i*.62+1))  # and these heights as well
def curve(p, n=8): return spline(p, n)
def soft(points, r, n=5):
    out = []; k = len(points)
    for i in range(k):
        a, b, c = (Vector(points[(i+j)%k]) for j in (-1,0,1)); p = b+(a-b).normalized()*r; q = b+(c-b).normalized()*r
        out += [tuple((1-t)**2*p+2*t*(1-t)*b+t*t*q) for t in (j/n for j in range(n+1))]
    return out
def paint(loop, z, mat, d=.012, b=.004): return plate('Paint', [loop], d, mat, b, 1, z)
def band(f, z, mat):
    n = 60; xs = [L+(R-L)*i/n for i in range(n+1)]
    return plate('Sky', [[(L,B),(R,B)]+[(x,f(x)) for x in reversed(xs)]], .010, mat, .002, 1, z)


begin('club-mural')
rbox('Wall', 0, (B+T0)/2, .010, R-L, T0-B, .024, 'night', .006, 1)
band(lambda x: 3.55+.30*sin(x*.8+2)+.10*sin(x*2.1), .020, 'dusk')
band(lambda x: 2.55+.26*sin(x*.9+.4)+.10*sin(x*2.6+1), .028, 'violet')
band(lambda x: 1.80+.20*sin(x*1.1+3)+.08*sin(x*3.1), .036, 'magenta')

# --- five neon lines run across the wall like a stave blown by the wind
for k, m in enumerate(('ncyan','npink','nyellow','npink','ncyan')):
    o = (k-2)*.185
    pipe('Stave', [(x, flow(x)+o*(1+.22*sin(x*.7+1)), .064) for x in (L+.10+(R-L-.20)*i/90 for i in range(91))], .017, m, n=7)

# --- the town: roofs with a little of everything; the windows are lit by the page
n = 24; w = (R-L)/n
for i in range(n):
    x, h = L+(i+.5)*w, tower(i)
    rbox('House', x, (h+B)/2, .062, w-.030, h-B, .050, 'town', .008, 1)
    k = i%6
    if k==0:
        for s in (-1,1): paint([(x+s*.17,h-.01),(x+s*.03,h-.01),(x+s*.155,h+.15)][::s], .040, 'town', .045, .006)
    elif k==1: pipe('Aerial', [(x+.08,h,.06),(x+.08,h+.30,.06)], .010, 'townroof', n=6); ball('Red lamp', x+.08, h+.31, .064, .026, 'npink', seg=10, rings=6)
    elif k==2: paint([(x-.21,h-.005),(x+.21,h-.005),(x,h+.17)], .040, 'townroof', .045, .006)
    elif k==3: rbox('Tank', x-.05, h+.10, .06, .17, .13, .045, 'townroof', .01, 1); [pipe('Leg',[(x-.05+s*.06,h,.06),(x-.05+s*.06,h+.05,.06)],.009,'townroof',n=5) for s in (-1,1)]
    elif k==4: rbox('Roof', x, h+.02, .062, w+.01, .045, .060, 'townroof', .008, 1)
    else: paint([(x-.21,h-.005),(x+.21,h-.005),(x+.21,h+.03),(x-.21,h+.15)], .040, 'townroof', .045, .006)

# --- the cat. Head 2.7 m wide; thick dark line like in a comic.
hx, hy = -1.30, 3.28
head = [(hx+a*1.0, hy+b) for a,b in curve([(0,.98),(.72,.88),(1.24,.42),(1.34,-.16),(1.06,-.68),(.48,-.94),(0,-.98),(-.48,-.94),(-1.06,-.68),(-1.34,-.16),(-1.24,.42),(-.72,.88)], 6)]
def grown(loop, d, cx, cy): return [(x+d*(x-cx)/hypot(x-cx,y-cy), y+d*(y-cy)/hypot(x-cx,y-cy)) for x,y in loop]
from math import hypot
# body, jacket and the arm that reaches for the moon
torso = curve([(-2.36,.30),(-2.30,1.35),(-1.96,2.15),(-1.30,2.40),(-.62,2.20),(-.22,1.40),(-.14,.30)], 6)
torso = [p for p in torso if p[1]>.30]
paint(grown(torso,.055,-1.3,1.3), .050, 'line', .062); paint(torso, .100, 'jacket', .030, .010)
paint(soft([(-1.62,.34),(-.96,.34),(-1.02,2.2),(-1.58,2.2)],.05), .112, 'fur', .026, .008)
for l in paw_loops(-1.29,1.52,.17,0,2,10): cushion('Shirt paw', l, .136, .012, 'jacket', 2)
for s in (-1,1):
    pipe('Zip', [(-1.29+s*.35,y,.138) for y in (.36,.9,1.5,2.18)], .017, 'nyellow', n=6)
    paint(soft([(-1.29+s*.98,.34),(-1.29+s*.40,.34),(-1.29+s*.40,.47),(-1.29+s*.99,.47)][::s],.02), .126, 'jacketdark', .012)
def limb(p, r, z, sleeve, cuff):
    """Arm along a curve: dark line, sleeve with two stripes, bare paw."""
    c = [Vector(q) for q in spline(p, 8, False)]; k = len(c)
    def strip(a, b, wide):
        l, m = [], []
        for i in range(a, b+1):
            t = (c[min(k-1,i+1)]-c[max(0,i-1)]).normalized(); q = Vector((-t.y,t.x)); l.append(tuple(c[i]+q*wide)); m.append(tuple(c[i]-q*wide))
        return l+m[::-1]
    paint(strip(0,k-1,r+.055), z-.045, 'line', .050); paint(strip(0,cuff,r), z, sleeve, .034, .010); paint(strip(cuff,k-1,r*.86), z, 'fur', .030, .010)
    paint(strip(cuff-3,cuff-2,r+.004), z+.010, 'stripe', .032, .006); paint(strip(cuff,cuff+1,r+.03), z+.006, 'jacketdark', .036, .008)
def hand(x, y, r, z, turn):
    loop = curve([(x+r*(a*cos(turn)-b*sin(turn)), y+r*(a*sin(turn)+b*cos(turn))) for a,b in ((-1,-.35),(-.95,.35),(-.72,.82),(-.36,.72),(-.02,1.02),(.36,.74),(.72,.82),(.95,.35),(1,-.35),(.55,-.92),(-.55,-.92))], 5)
    paint(grown(loop,.05,x,y), z-.040, 'line', .042); cushion('Paw', loop, z, .034, 'fur', 3)
    for d in (-.36,.36): pipe('Finger', [(x+r*(d*cos(turn)-b*sin(turn)), y+r*(d*sin(turn)+b*cos(turn)), z+.030) for b in (.30,.62)], .016, 'line', n=5)
paint(grown(head,.060,hx,hy), .062, 'line', .060)
for s in (-1,1):
    ear = soft([(hx+s*.34,hy+.86),(hx+s*1.16,hy+.40),(hx+s*1.27,hy+1.62)][::s], .13)
    ex, ey = hx+s*.92, hy+.96
    paint(grown(ear,.060,ex,ey), .062, 'line', .054); paint(ear, .106, 'fur', .026, .010)
    paint([(ex+(x-ex)*.58+s*.03, ey+(y-ey)*.58+.02) for x,y in ear], .124, 'earpink', .016, .006)
cushion('Head', head, .118, .024, 'fur', 5)
# headphones
arc = [(hx+1.40*sin(t), hy+.05+1.24*cos(t)) for t in (-1.42+2.84*i/28 for i in range(29))]
pipe('Phones line', [(x,y,.040) for x,y in arc], .125, 'line', n=12); pipe('Phones band', [(x,y,.100) for x,y in arc], .080, 'phones', n=12); pipe('Phones light', [(x,y,.180) for x,y in arc[4:-4]], .015, 'nwhite', n=6)
for s in (-1,1):
    cx, cy = hx+s*1.36, hy-.04
    paint(oval(cx,cy,.40,.56,28), .090, 'line', .050); paint(oval(cx,cy,.345,.505,28), .138, 'phonesdark', .022, .008); paint(oval(cx,cy,.27,.42,28), .156, 'phones', .016, .008)
    outline('Phones ring', oval(cx,cy,.305,.462,28), .166, .022, 'npink' if s<0 else 'ncyan', 7)
    paint([(cx+x*1.0,cy+y) for x,y in ([(-.06,-.20),(.12,.03),(.01,.03),(.06,.22),(-.12,-.02),(-.01,-.02)])], .170, 'nyellow', .010, .002)
# star shades, reflecting pink bars
for s in (-1,1):
    cx, cy = hx+s*.50, hy+.10
    lens = soft(star(cx,cy,.50,.60,s*.10),.10,4)
    paint(grown(lens,.045,cx,cy), .134, 'line', .016); paint(lens, .148, 'glass', .012); outline('Shades', lens, .164, .021, 'npink' if s<0 else 'ncyan', 7)
    for o,q in ((-.10,.055),(.02,.030)): paint([(cx+o-.10,cy-.16),(cx+o-.10+q,cy-.16),(cx+o+.10+q,cy+.20),(cx+o+.10,cy+.20)], .159, 'glint', .004, .001)
pipe('Bridge', [(hx-.10,hy+.16,.158),(hx,hy+.20,.166),(hx+.10,hy+.16,.158)], .026, 'nwhite', n=7)
paint(soft([(hx-.075,hy-.27),(hx+.075,hy-.27),(hx,hy-.36)][::-1],.025), .138, 'earpink', .016, .004)
pipe('Mouth', [(hx+x,hy+y,.146) for x,y in spline([(-.36,-.40),(-.28,-.55),(-.12,-.55),(0,-.38),(.12,-.55),(.28,-.55),(.36,-.40)],6,False)], .024, 'line', n=7)
paint(curve([(hx-.13,hy-.545),(hx,hy-.44),(hx+.13,hy-.545),(hx+.08,hy-.72),(hx-.08,hy-.72)],4), .136, 'cheekpink', .010, .003)
for s in (-1,1):
    paint(oval(hx+s*.86,hy-.40,.17,.10,18), .130, 'cheekpink', .012)
    for j in (0,1): pipe('Whisker', [(hx+s*(.98),hy-.26-.15*j,.142),(hx+s*1.24,hy-.22-.20*j,.146),(hx+s*1.60,hy-.24-.27*j,.150)], [.016,.013,.006], 'line', n=5)
# arms last: one to the moon, one on the headphones
limb([(-.46,1.72),(.22,1.52),(.78,1.86),(1.20,2.44)], .235, .128, 'jacket', 15); hand(1.27,2.60,.30,.150,-.42)
limb([(-2.10,1.66),(-2.78,1.60),(-3.06,2.12),(-2.90,2.66)], .220, .128, 'jacket', 15); hand(-2.86,2.86,.28,.160,-.30)
# the arm of the record player, a golden fish bone
arm = spline([(4.72,4.86),(4.62,4.20),(4.22,3.62),(3.62,3.42)],6,False)
pipe('Tone arm line', [(x,y,.128) for x,y in arm], .050, 'line', n=7); pipe('Tone arm', [(x,y,.146) for x,y in arm], .030, 'stripe', n=8)
for t in (5,8,11): (ax,ay),(bx,by) = arm[t-1],arm[t+1]; d = Vector((-(by-ay),bx-ax)).normalized()*.13; x,y = arm[t]; pipe('Bone', [(x-d.x,y-d.y,.150),(x+d.x,y+d.y,.150)], .022, 'stripe', n=6)
with at(4.72,4.86,.09,half): lathe('Pivot', [(.21,0),(.21,.030),(.17,.055),(.09,.055),(.09,.078),(0,.078)], 'phones', 22)
paint(soft([(3.68,3.56),(3.42,3.52),(3.40,3.32),(3.62,3.28)],.03), .140, 'nwhite', .030, .008)
# rim light of the moon and three waves around it
outline('Moon rim', oval(2.55,3.62,1.40,None,56), .070, .030, 'nyellow', 8)
for k,(r,m) in enumerate(((1.58,'npink'),(1.74,'ncyan'))):
    for a in (-.62,2.45): pipe('Beat', [(2.55+r*cos(a+t),3.62+r*sin(a+t),.060) for t in (-.42+.84*i/14 for i in range(15))], .020, m, n=6)
# stars and crosses of light
import random as rnd
rnd.seed(7)
for x,y,r,m in ((-4.75,4.72,.17,'nyellow'),(-3.55,4.92,.11,'nwhite'),(-4.15,4.18,.08,'chalk'),(-3.05,4.45,.09,'chalk'),(.42,4.94,.15,'nyellow'),(.95,4.35,.08,'chalk'),(5.05,2.42,.12,'nwhite'),(4.55,2.02,.08,'chalk'),(-5.05,3.98,.08,'chalk'),(.62,3.55,.08,'chalk'),(-4.98,2.10,.10,'nwhite'),(1.30,4.98,.07,'chalk'),(-3.75,2.15,.07,'chalk'),(5.12,3.75,.08,'chalk'),(3.95,5.10,.08,'chalk')): paint(star(x,y,r,.40,.2), .044, m, .022, .005)
for i in range(46):
    x,y = rnd.uniform(L+.15,R-.15), rnd.uniform(3.5,T0-.1)
    if hypot(x-2.55,y-3.62)>1.85 and hypot((x-hx)/1.7,(y-hy-.3)/1.7)>1: ball('Star dust', x, y, .034, .012+.012*rnd.random(), 'chalk', rz=.008, seg=6, rings=4)
# paint that has run down from the brush
for x,l,m in ((-5.02,.42,'ncyan'),(-4.30,.26,'npink'),(-3.42,.36,'nyellow'),(.10,.30,'ncyan'),(.52,.20,'npink'),(4.52,.38,'npink'),(5.08,.24,'nyellow')):
    o = flow(x)-.37; pipe('Drip', [(x,o+.02,.056),(x,o-l*.6,.056),(x,o-l,.058)], [.012,.013,.022], m, n=6)
# narrow frame of tubes just inside the pilasters
outline('Frame', rounded(R-L-.06,T0-B-.06,.12,0,(B+T0)/2,5), .040, .016, 'npink', 6)
pack('club-mural')

# --- the moon as a record; the page turns it
begin('club-moon')
with at(0,0,0,half):
    lathe('Vinyl', [(1.36,0),(1.36,.018),(1.33,.026),(.72,.026),(0,.026)], 'vinyl', 72)
    for r in (.82,.92,1.02,1.12,1.22,1.30): lathe('Groove', [(r+.010,.024),(r+.006,.030),(r-.006,.030),(r-.010,.024)], 'groove', 64, cap=False)
    lathe('Moon', [(.74,.024),(.74,.040),(.70,.052),(.40,.060),(0,.062)], 'moon', 48)
for x,y,r in ((-.34,.30,.16),(.30,.40,.10),(.42,-.12,.17),(-.12,-.40,.13),(-.50,-.14,.08),(.08,-.62,.05),(.12,.60,.05)): paint(oval(x,y,r,r*.92,20), .046, 'crater', .018, .005)
for a in (.6,.6+pi):
    paint([((r)*cos(a+t),(r)*sin(a+t)) for r,t in [(1.28,-.10+.20*i/6) for i in range(7)]+[(.80,.10-.20*i/6) for i in range(7)]], .025, 'groove', .008, .001)
ball('Spindle', 0, 0, .062, .040, 'line', rz=.030, seg=14, rings=8)
pack('club-moon')

# --- a fish that is a note: head, stem and flag. White; every one gets its own colour.
begin('club-fish')
paint(grown(curve([(.27,.02),(.12,.15),(-.10,.12),(-.24,.03),(-.42,.16),(-.38,0),(-.43,-.14),(-.24,-.04),(-.08,-.13),(.13,-.12)],5),.022,0,0), 0, 'line', .018, .004)
cushion('Fish', curve([(.27,.02),(.12,.15),(-.10,.12),(-.24,.03),(-.42,.16),(-.38,0),(-.43,-.14),(-.24,-.04),(-.08,-.13),(.13,-.12)],5), .016, .020, 'chalk', 3)
pipe('Stem', [(.20,.06,.022),(.20,.66,.022)], .020, 'chalk', n=7); paint(curve([(.20,.68),(.30,.52),(.46,.44),(.48,.24),(.42,.36),(.30,.42),(.20,.48)],4), .012, 'chalk', .020, .005)
ball('Eye', .13, .045, .036, .030, 'pupil', rz=.008, seg=10, rings=6)
pack('club-fish')
save('club-mural')
