"""Plank bridge, timber bench, round wells, folding stools and meadow plants.
Blender -b --factory-startup --python tools/blender/brook.py
Sizes follow src/brook-plan.js. The bridge runs along X, the bench along Z."""
from pathlib import Path
from random import Random
exec((Path(__file__).parent/'garden.py').read_text(encoding='utf-8'))
oak,oak2,oak3='b8824a','9a6a3a','d6a566'
board,board2,board3='a06a44','8a5a3a','b57c52'
rnd=Random(5)


def leaf(name,quads,paint):
    """Thin faces seen from both sides. Each side keeps its own points, or the
    normals of the two sides cancel out and the leaf turns black in the game."""
    back=[[(x+.0015,y-.0015,z+.0015) for x,y,z in reversed(q)] for q in quads]
    return sheet(name,quads+back,paint)


def blade(x,z,h,lean,a,w,paint,y=0):
    """One grass blade, bent once, seen from both sides."""
    c,s=cos(a),sin(a);p=lambda t,o:(x+c*lean*t*t-s*o,y+h*t,z+s*lean*t*t+c*o)
    q=[[p(0,-w),p(0,w),p(.55,w*.8),p(.55,-w*.8)],[p(.55,-w*.8),p(.55,w*.8),p(1,0)]]
    leaf('Blade',q,paint)


def bloom(x,y,z,r,petals,paint,heart,tilt=.3,a=0):
    """Open flower: a ring of separate petals round a raised centre."""
    quads=[]
    for i in range(petals):
        t=a+i*tau/petals;d=tau/petals*.43
        f=lambda k,o,u:(x+k*r*cos(t+o),y+u*r+tilt*k*r*sin(t+o),z+k*r*sin(t+o))
        quads.append([f(.2,-d,0),f(.92,-d,.16),f(1,0,.13),f(.92,d,.16),f(.2,d,0)])
    leaf('Petals',quads,paint)
    turn('Flower heart',[(0,r*.3),(r*.16,r*.22),(r*.2,.002)],heart,x,y,z,6)


# ---------------------------------------------------------------- bridge
begin('Plank bridge')
L,W=4.3,2.1
for i,(p,o) in enumerate(((board,.0),(board3,.05),(board2,-.04))):
    z=(i-1)*(W/3);w=W/3-.035
    # Thick sawn boards with slightly uneven ends and split grain.
    slab('Board',[(-L/2+o,z-w/2),(-L/2+o+.03,z+w/2),(L/2+o-.02,z+w/2),(L/2+o,z-w/2)],.085,.075,p)
    for k in range(4):
        x=-1.7+k*1.02+.2*(i%2);beam('Grain',(x,.1625,z-.16+.11*(k%3)),(x+.8,.1625,z-.13+.1*(k%3)),.012,'6e452b')
    for x in (-1.85,1.85):
        for dz in (-.2,.2):turn('Bolt',[(0,.026),(.012,.02),(.013,.002)],'4a4442',x,.16,z+dz,7)
for x in (-1.85,1.85):
    box('Sleeper',x,.02,0,.24,.15,W+.24,'6d4a31')
    for s in (-1,1):ball('Bank stone',x+.05*s,-.02,s*(W/2+.24),.2,.13,.17,(st1,st2)[s>0],8,5)
for z in (-.62,.62):box('Girder',0,.035,z,3.6,.1,.14,'5e3f2a')
export('brook-bridge',0)
begin('Bridge snow')
for i,(x,z,a,b) in enumerate(((-1.35,-.7,.66,.26),(.2,-.74,.7,.22),(1.4,-.66,.5,.27),(-1.5,.72,.52,.25),(-.2,.76,.8,.2),(1.35,.7,.62,.26),(-.6,-.1,.5,.13))):
    turn('Snow',[(0,1),(.03,.86),(.045,.5),(.047,.004)],'f4f8fc',x,.158,z,10,a,b)
export('brook-bridge-snow',0)

# ---------------------------------------------------------------- bench
begin('Timber bench')
n=3.3
box('Beam',0,.27,0,.52,.36,n,oak)
box('Beam top',0,.452,0,.5,.012,n-.02,oak3)
for i in range(5):
    x=-.2+i*.1;pts=[(x+.02*sin(k*1.3+i),.46,-n/2+.05+k*(n-.1)/8) for k in range(9)]
    for a,b in zip(pts,pts[1:]):beam('Wood grain',a,b,.007,oak2)
for s in (-1,1):
    for r in (.08,.14,.2):
        ring=[(r*cos(t*tau/12)*.95,.27+r*.72*sin(t*tau/12),s*(n/2+.003)) for t in range(12)]
        for a,b in zip(ring,ring[1:]+ring[:1]):beam('Year ring',a,b,.009,oak2)
for z in (-1.15,1.15):box('Foot',0,.05,z,.44,.1,.24,'5e4a38')
export('brook-bench',6)
begin('Bench snow')
for z,a,b in ((-1.1,.2,.42),(-.1,.22,.5),(1.05,.21,.46)):turn('Snow',[(0,1),(.04,.88),(.06,.5),(.062,.004)],'f4f8fc',0,.456,z,10,a,b)
export('brook-bench-snow',6)

# ---------------------------------------------------------------- well
begin('Round well')
R,r,H=1.25,.92,.56
def arc(name,r0,r1,y0,y1,a0,a1,paint,bevel=.03,n=3):
    """One curved stone with a softened top edge."""
    v=[];f=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n;c,s=cos(a),sin(a)
        v+=[(c*r1,y0,s*r1),(c*r1,y1-bevel,s*r1),(c*(r1-bevel),y1,s*(r1-bevel)),(c*(r0+bevel),y1,s*(r0+bevel)),(c*r0,y1-bevel,s*r0),(c*r0,y0,s*r0)]
    for i in range(n):
        for k in range(5):p=i*6+k;f.append((p,p+1,p+7,p+6))
    f+=[(0,5,4,3,2,1),tuple(n*6+k for k in range(6))]
    part(name,v,f,paint)
for i in range(12):
    a=i*tau/12;arc('Coping',r,R+.03,.4,H,a+.008,a+tau/12-.008,('b9babc','aeafb2','c4c5c6','b3b4b6')[i*5%4])
for j in range(2):
    for i in range(12):
        a=(i+.5*(j%2==0))*tau/12;arc('Course',r+.02,R-.02,-.12+j*.26,.13+j*.265,a+.01,a+tau/12-.01,('9b9ca0','8f9095','a6a7aa')[(i*7+j)%3],.018)
turn('Shaft',[(.5,r+.035),(-.2,r+.035)],'5b6a70',n=24)
for i in range(9):
    a=i*2.4;ball('Foot stone',(R+.1)*cos(a),-.01,(R+.1)*sin(a),.13+.04*(i%3),.08,.11,(st2,st1,st4)[i%3],7,4)
for i in range(7):
    a=i*.9+.3;ball('Moss',(R-.01)*cos(a),.05+.05*(i%2),(R-.01)*sin(a),.12,.06,.12,'6f8f4a',7,4)
export('brook-well',12)
begin('Well snow')
for i in range(12):
    if i%5==3:continue
    a0=i*tau/12+.05;a1=a0+tau/12-.1-.08*(i%3);arc('Snow',r+.05+.03*(i%2),R-.02,H-.002,H+.045+.012*(i%3),a0,a1,'f4f8fc',.03)
export('brook-well-snow',12)

# ---------------------------------------------------------------- stool
begin('Folding stool')
wood,wood2='c98f4a','a8713a'
for z in (-.17,.17):
    for s in (-1,1):beam('Leg',(-s*.2,0,z+.012*s),(s*.2,.42,z+.012*s),.034,(wood,wood2)[s>0])
    turn('Pin',[(-.02,.016),(.02,.016)],'5b5550',0,.21,z,7)
for s in (-1,1):
    beam('Seat rail',(s*.2,.425,-.21),(s*.2,.425,.21),.036,wood);beam('Foot rail',(s*.2,.04,-.18),(s*.2,.04,.18),.026,wood2)
v=[(-.215+.43*i/4,.448-.035*sin(pi*i/4),z) for z in (-.19,.19) for i in range(5)]
part('Canvas seat',v,[(i,i+5,i+6,i+1) for i in range(4)]+[(i+1,i+6,i+5,i) for i in range(4)],'f0d193')
for s in (-1,1):box('Hem',s*.2,.43,0,.05,.035,.36,'dcb56e')
export('brook-stool',16)

# ---------------------------------------------------------------- stones
for name,seed in (('a',1),('b',4),('c',9)):
    begin('River stones '+name);q=Random(seed)
    for i in range(6):
        a=i*2.4+seed;d=.12+.075*i;ball('Stone',d*cos(a),.02+.02*q.random(),d*sin(a),.1+.12*q.random(),.06+.07*q.random(),.09+.1*q.random(),('8d9399','6f757c','a5a9ac','7f8890')[(i+seed)%4],8,5)
    export('brook-stones-'+name,20+seed)
begin('Seat stone')
turn('Flat stone',[(-.2,.3),(.04,.42),(.2,.41),(.27,.33),(.285,.004)],st1,0,0,0,11,1,.86)
turn('Worn top',[(.27,.32),(.291,.2),(.292,.004)],st4,0,0,0,11,1,.86)
for a in (.6,2.4,4.4):ball('Moss',.38*cos(a),.03,.33*sin(a),.12,.05,.1,'6f8f4a',7,4)
export('brook-seatstone',32)

# ---------------------------------------------------------------- plants
begin('Bank grass')
for i in range(15):blade(.5*cos(i*2.4)*(i/15)**.5,.3*sin(i*2.4)*(i/15)**.5,.24+.22*rnd.random(),.08+.1*rnd.random(),i*1.9,.017,('7ab53a','5f9a30','93c94a')[i%3])
export('brook-grass',36)
begin('Tall grass')
for i in range(9):blade(.16*cos(i*2.4),.16*sin(i*2.4),.75+.5*rnd.random(),.16+.2*rnd.random(),i*2.4,.034,('6fcf3a','4fae2c','9be35c')[i%3])
export('brook-tall',38)
begin('Pampas grass')
for i in range(11):blade(.14*cos(i*2.4),.14*sin(i*2.4),.7+.4*rnd.random(),.3,i*2.4,.022,('b79a4c','9c8440')[i%2])
for i in range(5):
    a=i*1.3;x,z=.28*cos(a),.28*sin(a);tube('Stalk',[(0,0,0),(x*.5,.75,z*.5),(x,1.2,z)],[.01,.009,.006],'a58d4e',4);ball('Plume',x*1.12,1.34,z*1.12,.05,.2,.05,'efe3c6',6,5)
export('brook-pampas',40)
begin('Dandelions')
for i in range(6):
    x,z=.3*cos(i*2.4)*(i/6+.2),.3*sin(i*2.4)*(i/6+.2);h=.1+.09*rnd.random();tube('Stem',[(x,0,z),(x+.01,h,z)],[.007,.006],'6aa23a',3);bloom(x,h,z,.055,8,'ffd21f','f0a800',.15,i)
for i in range(8):blade(.1*cos(i),.1*sin(i),.1,.16,i*.8,.02,'5f9a30')
export('brook-dandelion',42)
begin('Clover')
ball('Leaves',0,.03,0,.26,.07,.22,'3f9a50',9,5)
for i in range(7):x,z=.2*cos(i*2.4)*(i/7)**.5,.17*sin(i*2.4)*(i/7)**.5;ball('Clover flower',x,.12+.02*(i%2),z,.034,.034,.034,'fbfbf4',6,4)
export('brook-clover',44)
begin('Cosmos')
for i in range(9):
    a=i*2.4;d=.32*(i/9)**.5;x,z=d*cos(a),d*sin(a);h=.62+.4*rnd.random();tube('Stem',[(x*.6,0,z*.6),(x,h*.6,z),(x*1.15,h,z*1.15)],[.008,.007,.005],'6b9a45',3)
    bloom(x*1.15,h,z*1.15,.095,8,('f49ac1','fbe6ef','d8488c','f7b7d2')[i%4],'f6c52e',.5,i)
for i in range(10):blade(.2*cos(i*2.4),.2*sin(i*2.4),.45+.2*rnd.random(),.16,i*1.7,.008,'7fae52')
export('brook-cosmos',46)
begin('Garden flowers')
for i in range(6):
    a=i*2.4;d=.3*(i/6)**.5+.04;x,z=d*cos(a),d*sin(a);h=.3+.16*rnd.random();tube('Stem',[(x,0,z),(x,h,z)],[.012,.01],'3f8f3a',4)
    bloom(x,h,z,.115,6,('fffdf2','6a5fe0','f08a86')[i%3],'ffd23a',.35,i)
    for s in (0,pi):blade(x,z,.2,.15,a+s,.03,'4f9f3f')
export('brook-flowers',48)
save('brook')
