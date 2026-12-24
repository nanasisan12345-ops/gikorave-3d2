"""Trees of the town, one skeleton per species, so no two kinds share a shape.
Blender -b --factory-startup --python tools/blender/trees.py

Sizes are for scale 1 in src/woods.js. Street kinds keep their leaves inside a
radius of 1.9 m and between 2.3 and 5.7 m, clear of signs and awnings. The three
leaf colours and the bark colour are markers: the game swaps them for the shared
materials that follow the season, the wind and the snow."""
from pathlib import Path
from random import Random
import bmesh
exec((Path(__file__).parent/'garden.py').read_text(encoding='utf-8'))
A,B,C='3f8f4a','5aa851','2f7a43'
bark='663d33'
rnd=Random(1)


def limb(pts,r0,r1,paint=bark,n=6,tip=True):
    k=len(pts)-1
    return tube('Limb',pts,[r0+(r1-r0)*(i/k)**.8 for i in range(k+1)],paint,n,(False,tip))


centres=[];fine=Random(8)


def twigs(tips,paint=bark,r=.05,least=.3,many=4):
    """Boughs and twigs inside the leaves, seen when the leaves are down. Every
    bigger body of leaves is reached from the nearest bough and forks there."""
    for x,y,z,a,b,c in centres:
        if a<least:continue
        t=min(tips,key=lambda p:(p[0]-x)**2+(p[2]-z)**2+1.5*(p[1]-y+.35)**2)
        mid=((t[0]+x)/2,(t[1]+y)/2+.05,(t[2]+z)/2);limb([t,mid,(x,y,z)],r,r*.45,paint,4)
        for i in range(many):
            u=i*tau/many+fine.uniform(-.4,.4);e=(x+a*.68*cos(u),y+b*fine.uniform(.15,.72),z+c*.68*sin(u));limb([(x,y,z),e],r*.42,r*.14,paint,3)
            if i%2:v=u+.9;m=[(p+q)/2 for p,q in zip((x,y,z),e)];limb([tuple(m),(x+a*.7*cos(v),y+b*fine.uniform(.3,.8),z+c*.7*sin(v))],r*.28,r*.12,paint,3)
    centres.clear()


def mass(x,y,z,rx,ry,rz,paint,spikes=13,rough=.13,flat=.4,pull=1.24):
    """Leaves as one uneven body: flat below, with tufts pulled out of the surface.
    It stays a single connected piece, because the game folds each piece away on
    its own when the leaves fall."""
    centres.append((x,y,z,rx,ry,rz))
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
    pts=[]
    for v in bm.verts:
        q=v.co*(1+rnd.uniform(-rough,rough));h=q.z
        if h<-.3:h=-.3+(h+.3)*flat
        pts.append([q.x,h,-q.y])
    faces=[tuple(v.index for v in f.verts) for f in bm.faces];bm.free()
    out=[]
    picked=set(rnd.sample(range(len(faces)),spikes))
    for i,f in enumerate(faces):
        if i not in picked:out.append(f);continue
        c=[sum(pts[j][k] for j in f)/3 for k in range(3)];s=pull+rnd.uniform(-.08,.1)
        pts.append([c[0]*s+rnd.uniform(-.06,.06),c[1]*(s if c[1]>-.2 else 1.05),c[2]*s+rnd.uniform(-.06,.06)]);n=len(pts)-1
        out+=[(f[0],f[1],n),(f[1],f[2],n),(f[2],f[0],n)]
    return part('Leaves',[(x+rx*p[0],y+ry*p[1],z+rz*p[2]) for p in pts],out,paint)


def pad(x,y,z,r,h,paint,n=9,droop=.3):
    """Flat cushion of a pine or a layered maple, with a toothed rim."""
    centres.append((x,y,z,r,h,r))
    a0=rnd.uniform(0,tau);v=[(x+rnd.uniform(-.1,.1)*r,y+h,z+rnd.uniform(-.1,.1)*r)]
    for j,(k,u) in enumerate(((.62,.78),(1,.12))):
        for i in range(2*n):
            a=a0+i*pi/n;s=(1 if j==0 or i%2 else .78)*rnd.uniform(.92,1.08)
            v.append((x+r*k*s*cos(a),y+h*u-(droop*h if j and i%2 else 0),z+r*k*s*sin(a)))
    v.append((x,y-.02,z));m=2*n;f=[]
    for i in range(m):
        q=(i+1)%m;f+=[(0,1+q,1+i),(1+i,1+q,1+m+q,1+m+i),(1+m+i,1+m+q,2*m+1)]
    return part('Pad',v,f,paint)


def skirt(y,r,h,paint,n=9,x=0,z=0,drop=.34,inner=.3):
    """One drooping layer of a cedar: long and short boughs round the trunk."""
    a0=rnd.uniform(0,tau);v=[(x,y+h,z)]
    for i in range(2*n):
        a=a0+i*pi/n;s=(1 if i%2 else .7)*rnd.uniform(.86,1.1);v.append((x+r*s*cos(a),y-(drop if i%2 else .02)*h*rnd.uniform(.7,1.2),z+r*s*sin(a)))
    v.append((x,y+inner*h,z));m=2*n
    return part('Boughs',v,[(0,1+(i+1)%m,1+i) for i in range(m)]+[(1+i,1+(i+1)%m,m+1) for i in range(m)],paint)


def finish(name,offset):
    centres.clear()
    # Shared corners keep the file small. The game shades every face flat anyway.
    for o in group.objects:
        for p in o.data.polygons:p.use_smooth=True
    export('tree-'+name,offset)


# ------------------------------------------------ cherry, three habits
begin('Cherry, spreading')
limb([(0,0,0),(.07,.7,.02),(-.02,1.5,.05),(.05,2.1,0)],.25,.17,n=8)
for i in range(6):
    a=i*tau/6+.3;x,z=1.1*cos(a),1.1*sin(a);limb([(.05,1.95,0),(x*.42,2.6,z*.42),(x*.95,3.25,z*.95)],.12,.05,n=5)
# A wide roof of blossom: a scalloped rim, a second ring over its gaps, a crown.
for i in range(8):
    a=i*tau/8+.12;r=(1.22,1.1)[i%2];mass(r*cos(a),3.22+.2*((i*3)%4)/3,r*sin(a),.74+.08*(i%3),.42,.7,(A,C,B,A)[i%4],15,.15,.45)
for i in range(5):
    a=i*tau/5+.5;mass(.82*cos(a),3.82+.12*(i%2),.82*sin(a),.74,.46,.72,(B,A,C)[i%3],14,.14,.5)
mass(-.12,4.35,.05,.86,.5,.82,B,15);mass(.5,4.22,-.3,.55,.38,.52,A,12)
for i in range(7):a=i*tau/7+.4;mass(1.72*cos(a),3.05+.3*(i%2),1.72*sin(a),.26,.17,.25,(B,A)[i%2],8,.2,.6)
twigs([(1.05*cos(i*tau/6+.3),3.25,1.05*sin(i*tau/6+.3)) for i in range(6)],least=.2)
finish('sakura-a',0)

begin('Cherry, upright')
limb([(0,0,0),(-.05,.6,0),(.03,1.2,.03)],.23,.18,n=8)
for i in range(5):
    a=i*tau/5+.5;x,z=.72*cos(a),.72*sin(a);limb([(.02,1.15,.02),(x*.55,2.2,z*.55),(x,3.2,z)],.12,.045,n=5)
for i in range(6):a=i*tau/6;mass(.8*cos(a),3.05+.22*(i%2),.8*sin(a),.62,.56,.6,(A,C,B)[i%3],14,.15,.5)
for i in range(5):a=i*tau/5+.35;mass(.68*cos(a),3.85+.2*(i%2),.68*sin(a),.6,.56,.58,(B,A,C)[i%3],14,.15,.6)
for i in range(3):a=i*tau/3+.9;mass(.36*cos(a),4.55+.14*i,.36*sin(a),.52,.5,.5,(A,B,C)[i],13,.14,.6)
mass(.02,5.05,.02,.36,.42,.35,B,11)
twigs([(.72*cos(i*tau/5+.5),3.2,.72*sin(i*tau/5+.5)) for i in range(5)])
finish('sakura-b',4)

begin('Cherry, weeping')
limb([(0,0,0),(.12,.9,.03),(.02,1.9,-.03),(.1,3.2,0),(-.05,4.4,.05)],.24,.08,n=8)
for i in range(9):
    a=i*tau/9+.2;r=1.18+.3*(i%2);limb([(.05,3.3+.12*(i%3),0),(r*.55*cos(a),4.3,r*.55*sin(a)),(r*cos(a),3.95,r*sin(a))],.06,.022,n=5)
for i in range(3):mass(.4*cos(i*2.1),4.55+.1*i,.4*sin(i*2.1),.62,.36,.6,(A,B,C)[i],12)
for i in range(30):
    a=i*tau/30+rnd.uniform(-.08,.08);r=(.85,1.25,1.62)[i%3];top=4.45-.24*(i%3);h=(1.25,1.75,2.05)[i%3]*rnd.uniform(.8,1.08);w=.13+.05*rnd.random();c,s=cos(a),sin(a)
    v=[]
    for j in range(5):
        t=j/4;q=r*(.72+.42*sin(t*pi*.55));y=top-h*t;ww=w*(.7,1.15,1,.75,.12)[j];v+=[(c*q-s*ww,y,s*q+c*ww),(c*(q+.07),y+.02,s*(q+.07)),(c*q+s*ww,y,s*q-c*ww),(c*(q-.05),y,s*(q-.05))]
    f=[(4*j+k,4*j+(k+1)%4,4*j+4+(k+1)%4,4*j+4+k) for j in range(4) for k in range(4)]+[(3,2,1,0)]
    part('Strand',v,f,(A,B,C)[i%3])
for i in range(27):a=i*2.4;r=1.0+.3*(i%3);limb([(r*.8*cos(a),4.15,r*.8*sin(a)),(r*1.05*cos(a),3.6,r*1.05*sin(a)),(r*1.12*cos(a),2.5+.3*(i%4)/3,r*1.12*sin(a))],.022,.007,bark,3)
finish('shidare',8)

# ------------------------------------------------ broadleaf kinds that change with the season
begin('Zelkova')
grey='8b7868'
limb([(0,0,0),(.02,.8,0),(0,1.55,0)],.24,.19,grey,8)
for i in range(8):
    a=i*tau/8+.2;r=1.2 if i%2 else .72;y=4.05 if i%2 else 4.75;x,z=r*cos(a),r*sin(a)
    limb([(0,1.5,0),(x*.28,2.5,z*.28),(x*.62,3.4,z*.62),(x,y,z)],.095,.028,grey,5)
    mass(x,y,z,.68 if i%2 else .62,.5,.64,(A,B,C)[i%3],14,.15,.35)
mass(0,5.15,0,.62,.42,.62,B,14)
for i in range(7):a=i*tau/7+.6;mass(1.3*cos(a),3.55+.15*(i%2),1.3*sin(a),.56,.36,.54,(C,A,B)[i%3],10)
twigs([((1.2 if i%2 else .72)*.8*cos(i*tau/8+.2),3.85 if i%2 else 4.3,(1.2 if i%2 else .72)*.8*sin(i*tau/8+.2)) for i in range(8)],grey,.034)
finish('keyaki',12)

begin('Ginkgo')
limb([(0,0,0),(0,2,0),(.02,4.9,0)],.2,.05,'7c6c5a',7)
for i in range(13):
    t=i/12;a=i*2.4;r=.72*sin(pi*(.24+.72*t))**.8;y=2.45+2.55*t;x,z=r*cos(a),r*sin(a)
    limb([(0,y-.45,0),(x*.7,y,z*.7)],.045,.02,'7c6c5a',4)
    mass(x,y,z,.52-.2*t,.56-.1*t,.52-.2*t,(A,B,C)[i%3],12,.12,.75,1.3)
mass(0,5.25,0,.24,.46,.24,B,10,.1,.9,1.25)
twigs([(0,2.2+.3*i,0) for i in range(10)],'7c6c5a',.03,.2,4)
finish('ichou',16)

begin('Maple, layered')
for k,(x,z,d) in enumerate(((.62,.2,.0),(-.55,.35,.4),(.05,-.62,.8))):limb([(.04*k,0,.03*k),(x*.35,1.0,z*.35),(x*.9,2.2,z*.9),(x*1.3,3.2+d*.4,z*1.3)],.13,.045,n=7)
for i,(x,y,z,r) in enumerate(((1.05,2.75,.35,.86),(-1.0,2.95,.6,.84),(.1,2.85,-1.12,.8),(-.75,3.4,-.6,.8),(.85,3.45,-.5,.78),(.2,3.5,.85,.8),(-.35,3.95,.25,.9),(.4,4.2,-.2,.74),(0,4.6,.05,.5))):
    limb([(x*.35,y-.55,z*.35),(x*.8,y,z*.8)],.05,.025,n=4);pad(x,y,z,r,.34,(A,B,C)[i%3],8,.5)
twigs([(.62*1.2,3.0,.24),(-.55*1.2,3.1,.42),(.06,3.3,-.75)],bark,.045)
finish('momiji',20)

begin('Oak, open crown')
limb([(0,0,0),(.1,.8,.03),(.02,1.6,0),(.22,2.5,.05),(.12,3.5,0)],.25,.1,'6c5647',8)
# Uneven outline: one heavy side, a shoulder on the other and a bay between them.
for i,(x,y,z,r,h) in enumerate(((1.08,3.05,.42,.78,.56),(1.2,3.3,-.45,.7,.52),(-1.0,3.2,-.35,.86,.6),(-.72,3.05,.62,.68,.5),(.25,3.3,-1.1,.7,.52),(.3,3.35,1.12,.66,.5),(.72,3.95,-.05,.82,.58),(-.62,3.95,-.1,.78,.56),(.05,4.0,.62,.7,.5),(.1,4.1,-.62,.7,.5),(.32,4.7,.08,.76,.54),(-.42,4.6,.05,.56,.42))):
    if i<6:limb([(.08,1.7+.14*i,0),(x*.5,y-.6,z*.5),(x*.92,y,z*.92)],.095,.035,'6c5647',5)
    mass(x,y,z,r,h,r*.92,(A,C,B)[i%3],15,.19,.5,1.2)
twigs([(1.0,3.05,.38),(1.1,3.3,-.42),(-.92,3.2,-.32),(-.66,3.05,.57),(.23,3.3,-1.0),(.28,3.35,1.03),(.12,3.5,0)],'6c5647',.05)
finish('kunugi',24)

begin('Birch, two stems')
white,mark='ece7dc','4c4540'
for k,(dx,dz,h,o) in enumerate(((.22,.05,5.2,0),(-.24,-.08,4.5,2))):
    pts=[(dx*.4,0,dz*.4),(dx,1.4,dz),(dx*1.5,3,dz*1.6),(dx*1.7,h,dz*1.8)];limb(pts,.1,.025,white,7)
    for j in range(6):
        y=.35+j*.55;t=min(1,y/1.4);x=dx*(.4+.6*t)+(dx*.5*(y-1.4)/1.6 if y>1.4 else 0);z=dz*(.4+.6*t);a=j*2.1+k;r=.098-.012*y;beam('Bark mark',(x+r*cos(a-.5),y,z+r*sin(a-.5)),(x+r*cos(a+.5),y+.02,z+r*sin(a+.5)),.03,mark)
    for i in range(9):
        t=i/8;a=i*2.4+o;y=2.55+(h-2.5)*t;r=.78*(1-t*.75);x,z=dx*1.6+r*cos(a),dz*1.7+r*sin(a)
        limb([(dx*1.5,y-.1,dz*1.6),(x*.9,y+.12,z*.9)],.024,.012,white,4);mass(x,y+.1,z,.37-.1*t,.26,.35-.1*t,(A,B,C)[(i+k)%3],9,.2,.7,1.35)
twigs([(.35,3+.45*i,.08) for i in range(5)]+[(-.38,2.9+.4*i,-.13) for i in range(4)],white,.02,.22,3)
finish('shirakaba',28)

begin('Willow')
limb([(0,0,0),(-.1,.8,.03),(.08,1.7,0),(.02,2.6,.03)],.27,.17,'6e5c47',8)
for i in range(7):a=i*tau/7;r=1.05;limb([(.03,2.4,0),(.5*cos(a),3.6,.5*sin(a)),(r*cos(a),4.2+.2*(i%2),r*sin(a))],.09,.03,'6e5c47',5)
for i in range(6):a=i*tau/6+.3;mass(.74*cos(a),4.42+.1*(i%2),.74*sin(a),.68,.4,.66,(A,B,C)[i%3],12)
mass(0,4.72,0,.7,.36,.68,B,12)
# Curtains of thin leaves. Each one is a tapering, slightly folded ribbon.
for i in range(78):
    a=i*2.39996;ring=i%4;r=(1.02,1.28,1.5,1.68)[ring];top=(4.62,4.5,4.34,4.12)[ring];low=(1.9,1.55,1.35,1.5)[ring]+.7*rnd.random();w=.16+.07*rnd.random();c,s=cos(a),sin(a);v=[]
    for j in range(5):
        t=j/4;q=r+.2*sin(t*pi*.62);y=top+(low-top)*t;ww=w*(.9,1.25,1,.66,.08)[j];b=.05*sin(i+j*1.7);v+=[(c*q-s*(b-ww),y,s*q+c*(b-ww)),(c*(q+.07)-s*b,y,s*(q+.07)+c*b),(c*q-s*(b+ww),y,s*q+c*(b+ww))]
    part('Strand',v,[(3*j+k,3*j+(k+1)%3,3*j+3+(k+1)%3,3*j+3+k) for j in range(4) for k in range(3)]+[(2,1,0)],(A,B,C)[(i+ring)%3])
for i in range(36):a=i*2.4;r=1.05+.2*(i%4);limb([(r*.8*cos(a),4.3,r*.8*sin(a)),(r*1.08*cos(a),3.7,r*1.08*sin(a)),(r*1.12*cos(a),2.2+.5*(i%5)/4,r*1.12*sin(a))],.02,.006,'6e5c47',3)
finish('yanagi',32)

# ------------------------------------------------ evergreens
begin('Camphor, heaped')
limb([(0,0,0),(.03,.9,0),(0,1.7,0)],.33,.24,'6b5545',8)
for i in range(6):a=i*tau/6;limb([(0,1.5,0),(.55*cos(a),2.4,.55*sin(a)),(1.0*cos(a),2.95,1.0*sin(a))],.13,.06,'6b5545',5)
for i in range(7):a=i*tau/7;mass(1.18*cos(a),3.05+.14*(i%2),1.18*sin(a),.7,.56,.68,(A,C,B)[i%3],12,.1,.4,1.14)
for i in range(5):a=i*tau/5+.4;mass(.72*cos(a),3.85+.1*(i%2),.72*sin(a),.68,.56,.66,(B,A,C)[i%3],12,.1,.4,1.14)
mass(.05,4.5,0,.72,.6,.7,B,13,.1,.4,1.14)
finish('kusu',36)

red1,red3='a85a3c','7d4a38'
begin('Red pine, bent')
limb([(0,0,0),(.32,.9,.05),(.1,1.9,.12)],.2,.15,red3,8,False);limb([(.1,1.9,.12),(-.28,2.9,.02),(.08,3.9,-.05),(.2,4.6,0)],.15,.05,red1,7)
for i,(x,y,z,r) in enumerate(((1.12,3.05,.35,.72),(-1.15,3.2,.1,.74),(.15,3.35,1.0,.62),(-.35,3.7,-.95,.66),(.95,3.95,-.4,.66),(-.55,4.3,.4,.62),(.25,4.75,0,.72))):
    limb([(-.1+.05*i,min(4.4,y-.35),0),(x*.55,y-.2,z*.55),(x*.95,y+.02,z*.95)],.065,.03,red1,5);pad(x,y,z,r,.4,(A,B,C)[i%3],10,.2);pad(x*.92+.1,y+.24,z*.92,r*.58,.3,(B,C,A)[i%3],7,.2)
finish('matsu-a',40)

begin('Red pine, leaning')
limb([(0,0,0),(-.15,1.0,0),(-.55,2.0,.1)],.19,.14,red3,8,False);limb([(-.55,2,.1),(-.45,3.0,.1),(.1,3.9,0),(.5,4.4,-.05)],.14,.045,red1,7)
for i,(x,y,z,r) in enumerate(((-1.25,2.75,.35,.62),(.95,3.45,.25,.78),(-.6,3.6,-.6,.62),(1.15,4.15,-.35,.66),(.3,4.55,.3,.78),(-.2,4.1,.85,.5))):
    limb([(-.3+.12*i,y-.4,.05),(x*.6,y-.15,z*.6),(x*.95,y+.02,z*.95)],.06,.028,red1,5);pad(x,y,z,r,.36,(A,C,B)[i%3],10,.2);pad(x-.08,y+.22,z+.05,r*.55,.27,(C,B,A)[i%3],7,.2)
finish('matsu-b',44)

begin('Cedar, tall')
limb([(0,0,0),(0,2.4,0),(0,7,0)],.2,.05,n=7)
for i in range(9):t=i/8;skirt(1.75+t*4.75,1.32*(1-t)**.75+.2,1.25-.35*t,(A,B,C)[i%3],8)
finish('sugi-a',48)

begin('Cedar, old')
limb([(0,0,0),(.05,2.6,0),(-.05,5.2,0)],.28,.1,n=8)
for i,(y,r,x,z) in enumerate(((2.3,1.35,.12,0),(2.95,1.5,-.15,.1),(3.55,1.2,.18,-.08),(4.3,1.25,-.05,.12),(4.85,.9,.1,0),(5.35,.75,-.12,-.05),(5.75,.42,0,0))):skirt(y,r,1.0,(B,A,C)[i%3],7,x,z,.45)
for x,y,z in ((1.05,2.05,.35),(-1.1,3.6,-.3)):limb([(0,y-.2,0),(x,y,z)],.06,.03,n=5);mass(x,y+.1,z,.42,.3,.4,A,9)
finish('sugi-b',52)

begin('Cypress')
limb([(0,0,0),(0,1.3,0)],.17,.14,n=7)
n=12;rows=((.75,.3),(1.15,.82),(1.9,1.02),(2.7,.95),(3.5,.82),(4.3,.62),(5.0,.38),(5.7,.03))
for k,(paint,off) in enumerate(((A,0),(B,.26),(C,.52))):
    v=[]
    for j,(y,r) in enumerate(rows):
        for i in range(n):a=i*tau/n+off+.26*(j%2);s=(1.12 if (i+k)%3==0 else .84)*rnd.uniform(.94,1.06);v.append((r*s*cos(a),y+.16*((i+j)%2)+.05*k,r*s*sin(a)))
    f=[(j*n+i,j*n+n+i,j*n+n+(i+1)%n,j*n+(i+1)%n) for j in range(len(rows)-1) for i in range(n)]+[tuple(range(n))]
    part('Column',v,f,paint)
finish('hinoki',56)

begin('Fir, tiered')
limb([(0,0,0),(0,2.4,0),(0,5.3,0)],.19,.04,n=7)
for j in range(8):
    t=j/7;y=1.75+3.3*t;R=1.82*(1-t)**.85+.2;m=8 if j<5 else 6
    for i in range(m):
        a=i*tau/m+j*.42;c,s=cos(a),sin(a);L=R*rnd.uniform(.88,1.08);w=.3*L+.07;h=.3*(1-.5*t)
        q=lambda r,o,u:(c*r-s*o,y+u,s*r+c*o)
        v=[q(.02,0,h+.12),q(L*.5,-w,-.02),q(L*.62,0,.1),q(L*.5,w,-.02),q(L,0,-.2*L+.12),q(L*.45,0,-.14)]
        part('Bough',v,[(0,2,1),(0,3,2),(1,2,4),(2,3,4),(0,1,5),(0,5,3),(1,4,5),(5,4,3)],(A,B,C)[(i+j)%3])
skirt(5.0,.26,.62,B,5)
finish('momi',60)
save('trees')
