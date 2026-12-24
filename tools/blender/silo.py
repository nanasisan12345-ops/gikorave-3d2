"""Silo with a walkable roof, its winding stair, the wind turbine and the roof
piano, after the original room silo. References in SHOP_REFERENCES.md.
Numbers match src/silo-plan.js. Angles run from south (+Z) towards the east.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/silo.py
"""
from pathlib import Path
from random import Random
from math import radians
exec((Path(__file__).parent/'shopkit.py').read_text(encoding='utf-8'))
R,OUT,RISE,TREADS,FROM,TO,END=4.8,6.7,8.2,41,85,340,372
OPEN=(343,370)
pale,shade,line,rail='b3cbe0','9bb4cb','eef4f6','e6edf0'
stepc,under,iron2='c2d3e2','8aa2ba','6d7f8c'


def at(a,d,y):return (d*sin(radians(a)),y,d*cos(radians(a)))


def sector(name,a0,a1,r0,r1,y0,y1,color,n=1):
    """Piece of a ring seen from above, with its own sides."""
    v=[];f=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n;v+=[at(a,r0,y0),at(a,r1,y0),at(a,r1,y1),at(a,r0,y1)]
    for i in range(n):
        p,q=i*4,i*4+4
        for j in range(4):f.append((p+j,q+j,q+(j+1)%4,p+(j+1)%4))
    f+=[(3,2,1,0),(n*4,n*4+1,n*4+2,n*4+3)]
    return part(name,v,f,color)


def level(a):return RISE*max(0,min(1,(a-FROM)/(TO-FROM)))


begin('Silo')
# Plain round wall with a plinth, three pour lines and the band under the roof.
post('Wall',0,0,RISE-.03,0,R,pale,64);sector('Plinth',0,360,R-.02,R+.09,0,.34,shade,64)
for y in (2.1,4.1,6.1):sector('Pour line',0,360,R-.02,R+.02,y,y+.05,shade,64)
sector('Band',FROM-32,FROM+262,R-.02,R+.13,RISE-1.02,RISE-.8,line,48)
post('Roof',0,RISE-.03,RISE,0,R-.02,'c0d3e4',64);sector('Edge',0,360,R-.2,R+.02,RISE-.05,RISE+.012,line,64)
for r in (1.7,3.3):sector('Joint',0,360,r,r+.03,RISE-.01,RISE+.006,shade,40)
for i in range(8):
    a=i*45+12;x,_,z=at(a,1.72,0);u,_,w=at(a,R-.2,0);beam('Joint',(x,RISE-.004,z),(u,RISE-.004,w),.02,shade)
# Forty-one real treads, each on a bracket, with a deep outer stringer.
w=(TO-FROM)/TREADS
for i in range(TREADS):
    a=FROM+i*w;y=(i+1)*RISE/TREADS
    sector('Tread',a,a+w+.35,R-.02,OUT-.06,y-.07,y,stepc,2)
    sector('Nosing',a,a+.45,R,OUT-.08,y-.02,y+.006,line)
    if i:sector('Riser',a,a+.3,R,OUT-.1,y-RISE/TREADS-.02,y-.05,under)
    b=a+w;v=[]
    for q,t in ((a,y-RISE/TREADS),(b+.05,y)):
        for d,h in ((OUT-.08,-.2),(OUT,-.2),(OUT,.07),(OUT-.08,.07)):v.append(at(q,d,max(.0,t+h)))
    part('Stringer',v,[(3,2,1,0),(4,5,6,7)]+[(j,(j+1)%4,(j+1)%4+4,j+4) for j in range(4)],shade)
    if i%4==2:beam('Bracket',at(a+w/2,R,max(.1,y-1.0)),at(a+w/2,OUT-.25,y-.12),.09,under)
sector('Landing',TO,END,R-.02,OUT,RISE-.16,RISE,stepc,8);sector('Landing edge',TO,END,OUT-.08,OUT,RISE-.24,RISE+.07,shade,8)
for a in (TO+3,TO+16,END-3):beam('Bracket',at(a,R,RISE-1.6),at(a,OUT-.2,RISE-.18),.12,under)


def fence(points,h=1.02,every=1):
    for i,(p,q) in enumerate(zip(points,points[1:])):
        for k in (h,h*.55):beam('Rail',(p[0],p[1]+k,p[2]),(q[0],q[1]+k,q[2]),.055 if k==h else .032,rail)
        if i%every==0:beam('Rail post',p,(p[0],p[1]+h,p[2]),.05,rail)
    p=points[-1];beam('Rail post',p,(p[0],p[1]+h,p[2]),.05,rail)


outer=[FROM+i*(TO-FROM)/30 for i in range(31)]
fence([at(a,OUT-.04,max(.06,level(a))) for a in outer]+[at(TO+i*8,OUT-.04,RISE) for i in range(1,5)])
fence([at(END-.2,OUT-.04-i*(OUT-R-.02)/3,RISE) for i in range(4)])
# The roof is fenced all round except at the head of the stair.
fence([at(OPEN[1]+i*(360-OPEN[1]+OPEN[0])/34,R-.1,RISE) for i in range(35)])
for a in OPEN:post('Gate post',at(a,R-.1,0)[0],RISE,RISE+1.16,at(a,R-.1,0)[2],.06,line,8)
for d in (R+.12,OUT-.04):post('Stair post',at(FROM,d,0)[0],0,1.16,at(FROM,d,0)[2],.06,line,8)
# Service ladder with a locked cover, and the hatch at the foot of the wall.
la=402
def lad(u,d,y):
    x,_,z=at(la,d,0);c,s=cos(radians(la)),sin(radians(la));return (x+u*c,y,z-u*s)
for s in (-1,1):beam('Ladder rail',lad(s*.24,R+.16,.5),lad(s*.24,R+.16,RISE-.25),.05,line)
for i in range(24):beam('Rung',lad(-.24,R+.16,.65+i*.31),lad(.24,R+.16,.65+i*.31),.032,line)
for y in (1,3,5,7):
    for s in (-1,1):beam('Ladder stay',lad(s*.24,R+.16,y),lad(s*.24,R-.02,y),.04,shade)
for u in range(-3,4):beam('Ladder cover',lad(u*.1,R+.24,.45),lad(u*.1,R+.24,2.45),.035,iron2)
for y in (.5,1.45,2.4):beam('Ladder cover',lad(-.33,R+.24,y),lad(.33,R+.24,y),.05,iron2)
export('silo-body',0)

begin('Turbine')
post('Footing',0,-.1,.16,0,1.05,'c3ccd0',20,.98);post('Tower',0,.1,16.2,0,.56,pale,24,.3)
for y in (5.4,10.8):post('Flange',0,y,y+.07,0,.56-.26*y/16.2+.025,shade,24)
box('Door frame',0,1.05,.5,.62,1.5,.14,shade);box('Door',0,1.05,.55,.48,1.34,.08,iron2)
post('Yaw ring',0,16.16,16.3,0,.36,shade,20)
# Egg-shaped housing along Z, its nose towards the viewer.
prof=[(-1.75,.04),(-1.6,.34),(-1.1,.55),(-.3,.64),(.4,.6),(.86,.46)]
v=[(q*cos(i*tau/16),16.62+q*.94*sin(i*tau/16),z) for z,q in prof for i in range(16)]
f=[(j*16+i,j*16+(i+1)%16,(j+1)*16+(i+1)%16,(j+1)*16+i) for j in range(len(prof)-1) for i in range(16)]
part('Housing',v,f+[tuple(reversed(range(16))),tuple(range(80,96))],'c3d6e6')
beam('Vane mast',(0,17.2,-1.1),(0,17.75,-1.1),.04,iron2);beam('Vane',(-.2,17.7,-1.1),(.2,17.7,-1.1),.035,iron2)
export('silo-turbine',16)

begin('Rotor')
# Three broad leaf-shaped blades, thicker at the root. The hub lies on z=0.
prof=[(-.26,.4),(.1,.47),(.36,.36),(.52,.16),(.57,.02)]
v=[(q*cos(i*tau/16),q*sin(i*tau/16),z) for z,q in prof for i in range(16)]
f=[(j*16+i,j*16+(i+1)%16,(j+1)*16+(i+1)%16,(j+1)*16+i) for j in range(4) for i in range(16)]
part('Hub',v,f+[tuple(reversed(range(16))),tuple(range(64,80))],'d0dfec')
shape=[(.3,.15,.15,.12),(.8,.2,.2,.1),(1.5,.2,.52,.085),(2.4,.17,.6,.07),(3.6,.13,.5,.055),(4.8,.09,.36,.04),(5.7,.05,.2,.025),(6,.0,.05,.012)]
for k in range(3):
    t=k*tau/3;v=[]
    for r,a,b,h in shape:
        tw=.3*(1-r/6)
        for x,z in ((-a,0),((b-a)/2,h),(b,0),((b-a)/2,-h)):
            p,q=x*cos(tw)-z*sin(tw),x*sin(tw)+z*cos(tw);v.append((p*cos(t)-r*sin(t),p*sin(t)+r*cos(t),q))
    n=len(shape);f=[(j*4+i,j*4+4+i,j*4+4+(i+1)%4,j*4+(i+1)%4) for j in range(n-1) for i in range(4)]+[(0,1,2,3),(n*4-1,n*4-2,n*4-3,n*4-4)]
    part('Blade',v,f,'d4e3ef')
export('silo-rotor',32)

begin('Roof piano')
# Closed black grand. The keys lie along X and the pianist faces -Z.
gloss,edge2='1d1b26','34313f'
outline=[(-.92,-.43),(-.92,.82),(-.84,1.1),(-.58,1.3),(-.27,1.32),(.03,1.22),(.3,.92),(.55,.72),(.87,.63),(.92,.56),(.92,-.43)]
def slab(n,y0,y1,c,s=1):return part(n,[(x*s,y,-z*s) for y in (y0,y1) for x,z in outline],[tuple(range(11))[::-1],tuple(range(11,22))]+[(i,(i+1)%11,(i+1)%11+11,i+11) for i in range(11)],c)
slab('Case',.6,.93,gloss);slab('Lid',.945,.985,edge2,1.015)
for x,z in ((-.74,.24),(.74,.24),(-.42,-1.02)):
    post('Leg',x,.1,.62,z,.05,gloss,8,.09);post('Caster',x,0,.1,z,.055,gold,8)
box('Key bed',0,.66,.62,1.84,.1,.42,gloss)
for s in (-1,1):box('Cheek',s*.89,.76,.6,.07,.2,.44,gloss)
for i in range(35):
    x=(i-17)*.049;box('Ivory key',x,.735,.65,.045,.05,.3,'fff9ed')
    if i%7 not in (2,6):box('Ebony key',x+.0245,.775,.575,.03,.05,.17,'14121a')
box('Fall board',0,.85,.44,1.72,.18,.04,gloss);box('Music desk',0,1.1,.2,.7,.24,.03,edge2);box('Score',0,1.12,.225,.52,.22,.012,'fbf7ea')
box('Lyre',0,.36,.42,.2,.5,.05,gloss)
for s in (-1,0,1):box('Pedal',s*.07,.09,.5,.045,.025,.16,gold)
for s in (-1,1):
    for q in (-1,1):box('Stool leg',s*.3,.22,1.45+q*.17,.05,.44,.05,gloss)
box('Stool',0,.47,1.45,.72,.09,.44,edge2);box('Cushion',0,.505,1.45,.66,.035,.38,'23212c')
export('silo-piano',44)

begin('Roof bench')
# White slatted bench for two, facing +Z.
for s in (-1,1):
    box('Bench leg',s*.88,.2,0,.08,.4,.4,shade)
for i in range(3):box('Bench slat',0,.415,-.17+i*.17,2.1,.05,.14,line)
export('silo-bench',52)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'silo.blend'),compress=True)
