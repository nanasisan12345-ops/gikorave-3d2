"""The game hall seen from the south alley: a tall black and gold picture-palace front
with cat ears on the roof. The wall line is z=0, the street is +Z, W is half the width.
References in SHOP_REFERENCES.md. The bulbs that run along the canopy and around the cat
are placed by src/arcade-front.js, which uses the same numbers.
blender -b --factory-startup --python-exit-code 1 --python tools/blender/arcade.py"""
from pathlib import Path
from random import Random
exec((Path(__file__).parent/'shopkit.py').read_text(encoding='utf-8'))
rnd = Random(77)
W = 2.32
night, coal, brass_, brassd, wine, wined = '1d1922', '2b2530', 'e0a63f', 'a8742a', '9c1c28', '6d1420'
pink, lit, neon, neonp, cloth = 'f2a0b0', 'glow_ffe2a4', 'glow_ffc14a', 'glow_ff7fa6', 'c22a34'


def smooth(points, n=4):
    out=[];k=len(points)
    for i in range(k):
        p=[Vector(points[(i+j)%k]) for j in (-1,0,1,2)]
        for s in range(n):
            t=s/n;out.append(tuple(.5*(2*p[1]+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3)))
    return out


def tube(points, z, t, c, closed=True):
    k=len(points)
    for i in range(k if closed else k-1):
        a,b=points[i],points[(i+1)%k];beam('Neon',(a[0],a[1],z),(b[0],b[1],z),t,c)


def pawmark(x, y, s, z, c, d=.05):
    main=[(0,.30),(.16,.24),(.30,.06),(.47,-.13),(.50,-.34),(.36,-.47),(.17,-.42),(0,-.38),(-.17,-.42),(-.36,-.47),(-.50,-.34),(-.47,-.13),(-.30,.06),(-.16,.24)]
    front('Paw',[(x+s*a,y+s*b) for a,b in main],z,z+d,c)
    for a,b in ((-.50,.24),(-.185,.56),(.185,.56),(.50,.24)):front('Paw toe',oval(x+s*a,y+s*b,.16*s,.22*s,9),z,z+d,c)


begin('Game hall')
top = 7.7
# --- body with a deep entrance and two show windows
shell(W,top,night,[(-1.02,1.02,0,2.62,'5a1018'),(-2.02,-1.34,.62,2.4,'7a1a26'),(1.34,2.02,.62,2.4,'7a1a26')],1.1,floor='8f1a26')
block('Plinth',-W,-1.02,0,.34,0,.07,'100d13');block('Plinth',1.02,W,0,.34,0,.07,'100d13')
# --- entrance: gilded frame, two glass leaves, a lit hall behind them
for s in (-1,1):
    block('Door post',*sorted((s*1.02,s*1.16)),0,2.62,-.02,.10,brass_)
    x=s*.5
    box('Hall light',x,1.36,-.98,.94,2.3,.03,lit)
    for q in (.035,.965):box('Stile',s*q,1.28,-.45,.07,2.5,.07,brass_)
    for y in (.09,1.02,2.5):box('Rail',x,y,-.45,.94,.09 if y>.5 else .18,.06,brass_)
    box('Leaf glass',x,1.78,-.47,.86,1.42,.02,'glow_ffd48a');box('Leaf glass',x,.6,-.47,.86,.76,.02,wine)
    pawmark(x,1.72,.42,-.455,wine,.02);box('Pull',s*.15,1.12,-.38,.05,.74,.07,brass_)
    # the bank of machines glows at the back
    for i in range(2):box('Far machine',s*(.3+.42*i),.86,-.94,.26,.9,.03,wined);box('Far screen',s*(.3+.42*i),1.1,-.92,.2,.24,.02,'glow_ffb04a')
box('Door head',0,2.66,.03,2.36,.12,.16,brass_)
block('Carpet',-.92,.92,.0,.035,-.4,1.15,wine)
for s in (-1,1):block('Carpet edge',*sorted((s*.84,s*.92)),.03,.045,-.4,1.15,brass_)
# --- show windows: a tower of medals and a tower of chips
for s in (-1,1):
    x=s*1.68;glaze(x-.34,x+.34,.62,2.4,1,1,brass_,.03,.07);box('Window lamp',x,2.3,-.4,.56,.05,.3,lit);box('Window step',x,.74,-.5,.66,.24,.6,coal)
    for i in range(9):post('Medal' if s<0 else 'Chip',x+.012*sin(i*2),.86+i*.07,.924+i*.07,-.42,.17,(brass_,'f0bd58')[i%2] if s<0 else (night,cloth,'f3ead8')[i%3],12)
    front('Big coin',oval(x,1.78,.24,n=16),-.44,-.38,brass_ if s<0 else cloth);front('Big coin',oval(x,1.78,.19,n=16),-.38,-.36,'f0bd58' if s<0 else night);pawmark(x,1.77,.24,-.36,brassd if s<0 else brass_,.03)
    box('Sill',x,.55,.06,.86,.1,.22,brass_)
# --- canopy: stepped front, gold edges, lit from below
plan('Canopy',[(-W-.02,0),(-W-.02,.72),(-1.5,1.12),(1.5,1.12),(W+.02,.72),(W+.02,0)],2.86,3.42,wine)
for y in (2.86,3.40):plan('Canopy edge',[(-W-.06,0),(-W-.06,.74),(-1.52,1.17),(1.52,1.17),(W+.06,.74),(W+.06,0)],y-.035,y+.035,brass_)
box('Canopy light',0,2.80,.5,3.9,.03,.5,lit)
# --- upper wall: gold fins rising in steps to the crown
steps=[(-2.32,-1.96,7.2),(-1.96,-1.6,7.7),(1.6,1.96,7.7),(1.96,2.32,7.2)]
for a,b,h in steps:block('Fin wall',a,b,3.42,h,0,.10,coal)
for x,h in ((-2.27,7.24),(-1.96,7.78),(-1.6,8.2),(1.6,8.2),(1.96,7.78),(2.27,7.24)):
    block('Fin',x-.045,x+.045,3.42,h,.02,.24,brass_);front('Fin tip',[(x-.045,h),(x+.045,h),(x,h+.22)],.04,.22,brass_)
block('Crown',-1.6,1.6,top-.02,8.12,-1.5,.12,night)
for y in (8.12,7.98):block('Crown line',-1.62,1.62,y-.03,y+.03,-1.52,.16,brass_)
# --- the ears stand on the roof
for s in (-1,1):
    ear=[(s*.52,8.06),(s*.62,8.75),(s*1.02,9.42),(s*1.42,8.95),(s*1.60,8.06)]
    front('Ear',ear,-.9,-.05,night);front('Ear inner',[(s*.74,8.12),(s*.80,8.66),(s*1.03,9.08),(s*1.27,8.72),(s*1.38,8.12)],-.06,.01,pink)
    tube(ear,-.03,.06,brass_,False)
# --- the cat of the house, its face in neon tubes
ring('Halo',0,5.62,1.36,1.46,.0,.10,brass_,32);front('Halo field',oval(0,5.62,1.38,n=32),0,.05,wined)
for i in range(16):
    a=i*tau/16;beam('Ray',(.98*cos(a),5.62+.98*sin(a),.06),(1.33*cos(a),5.62+1.33*sin(a),.06),.035,brassd)
f=smooth([(-.52,.12),(-.56,-.14),(-.40,-.38),(-.16,-.48),(.16,-.48),(.40,-.38),(.56,-.14),(.52,.12),(.50,.34),(.52,.62),(.34,.50),(.20,.36),(-.20,.36),(-.34,.50),(-.52,.62),(-.50,.34)],3)
face=[(1.62*x,5.56+1.62*y) for x,y in f]
front('Cat face',face,.05,.20,night);tube(face,.22,.055,neon)
for s in (-1,1):
    front('Cat eye',oval(s*.38,5.60,.13,.19,14),.20,.24,neon);front('Pupil',oval(s*.38,5.60,.045,.15,10),.24,.26,night)
    front('Cat ear',[(s*.50,6.14),(s*.58,6.30),(s*.74,6.42),(s*.72,6.16)],.20,.23,neonp)
    for j in (-1,0,1):beam('Whisker',(s*.46,5.20+.07*j,.25),(s*1.12,5.18+.20*j,.25),.03,neonp)
    beam('Mouth',(0,5.12,.24),(s*.13,5.04,.24),.03,neonp);beam('Mouth',(s*.13,5.04,.24),(s*.25,5.10,.24),.03,neonp)
front('Nose',[(-.08,5.26),(.08,5.26),(0,5.15)],.20,.25,neonp)
for x,y,s in ((-1.18,4.06,.2),(1.18,4.06,.2),(-1.28,7.28,.2),(1.28,7.28,.2),(0,7.38,.26)):pawmark(x,y,s,.0,brass_)
# --- side walls: plain, with gold courses
for s in (-1,1):
    for y in (3.42,top-.05):block('Course',*sorted((s*W,s*(W+.05))),y-.05,y+.05,-5.78,0,brass_)
finish('arcade')
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'arcade.blend'),compress=True)
