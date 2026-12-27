"""しおさいボウル from outside: the hall at the west end of the south street and what moves on it.
After Japanese bowling halls with a giant pin on the roof and the roadside halls of the fifties
(SHOP_REFERENCES.md): a long low block, a parapet that sweeps up to a tower, a wide canopy with
bulbs. From the hill one sees a lane on the roof: ten round skylights stand like pins.
The street is on +Z, the wall line is z=0.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/bowlfront.py
"""
from pathlib import Path
from mathutils import Matrix
from random import Random
import json, subprocess
exec((Path(__file__).parent/'shopkit.py').read_text(encoding='utf-8'))
outline = json.loads(subprocess.run(['node','--input-type=module','-e',"import('./src/bowling-physics.js').then(m=>console.log(JSON.stringify(m.outline)))"], cwd=Path(__file__).resolve().parents[2], capture_output=True, text=True, check=True).stdout)

cream,cream2,white='f2e7d0','dccba9','fbf7ec'
teal,tealdark,navy,ink='2c8b95','1d646d','22305c','2b3140'
red,mustard,coral='d0352f','eaae45','e2673f'
oak,oak2,steel='c08a52','8a5a34','c9cfd3'
W,D,H=7.8,-16.0,6.2
balls=('e0457a','f08a2c','2aa869','2f63c9','4a2a86')


def out(name):
    offset[0]+=22;export(name,offset[0])


def globe(name,x,y,z,r,color,n=14,rings=4):
    dome(name,x,y,z,r,r,color,n,rings);dome(name,x,y,z,r,r,color,n,rings,True)


def lathe(name,pts,x,z,color,n=20):
    v=[(x+r*cos(i*tau/n),y,z+r*sin(i*tau/n)) for r,y in pts for i in range(n)];m=len(pts)
    f=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(m-1) for i in range(n)]+[tuple(range(n)),tuple(range(m*n-1,(m-1)*n-1,-1))]
    return part(name,v,f,color)


def pin(x,y,z,tall,n=20,few=False):
    """A pin of the real outline, `tall` metres high, with its two red rings."""
    k=tall/outline[-1][0];pts=[(max(.004,r*k),y+h*k) for i,(h,r) in enumerate(outline) if not few or i%2==0 or i==len(outline)-1]
    lathe('Pin',pts,x,z,white,n)
    at_=lambda h:next(a[1]+(b[1]-a[1])*(h-a[0])/(b[0]-a[0]) for a,b in zip(outline,outline[1:]) if a[0]<=h<=b[0])
    for a,b in ((.245,.262),(.274,.291)):lathe('Pin ring',[((at_(h)+.0012)*k,y+h*k) for h in (a,(a+b)/2,b)],x,z,red,n)


def holes(x,y,z,r,a=0,size=.12):
    """Three finger holes on a ball, looking up and towards the street."""
    for u,v in ((-.2,.62),(.16,.62),(-.02,.92)):
        t,q=v,u+a;d=Vector((sin(q)*cos(t),sin(t),cos(q)*cos(t)));c=Vector((x,y,z))+d*r*.985
        s=d.cross(Vector((0,1,0))).normalized();o=s.cross(d)
        ring_=[tuple(c+d*.02*r+(s*cos(i*tau/8)+o*sin(i*tau/8))*r*size) for i in range(8)];part('Hole',ring_,[tuple(range(8)),tuple(range(7,-1,-1))],'14151c')


# ---- The building ----------------------------------------------------------
begin('Bowling hall')
left=(-6.9,-2.05,.5,3.0,'glow_ffe2b0');gate=(-1.5,1.5,0,2.72,'glow_ffe9c4');right=(2.05,4.45,.5,3.0,'glow_ffdca4')
block('Body',-W,W,0,H,D,-1.9,cream);wall(-W,W,0,H,-1.9,0,cream,[left,gate,right])
for a,b,c,d,light in (left,gate,right):
    block('Room',a,b,c,d,-1.9,-1.87,light)
    if c<.2:block('Floor',a,b,c,.05,-1.9,.02,'8a6c4c')
for x0,x1 in ((-W,-1.5),(1.5,W)):
    block('Plinth',x0,x1,0,.42,0,.07,'6f7a80');block('Plinth cap',x0,x1,.42,.5,-.02,.12,steel)

# Behind the left window: the lanes at sunset, and a rack of balls in front of them.
a,b=left[:2]
for y0,y1,c in ((1.75,2.05,'e2627a'),(2.05,2.4,'f2836b'),(2.4,2.72,'ffd08a'),(2.72,3.0,'9a4f93')):block('Mural',a,b,y0,y1,-1.87,-1.86,'glow_'+c)
front('Mural sun',oval(-4.45,2.1,.34,n=16)[:9],-1.86,-1.85,'glow_fff0bf')
for i in range(5):
    x=-6.2+i*.88;front('Lane',[(x-.38,.5),(x+.38,.5),(x*.35-2.9+.13,1.62),(x*.35-2.9-.13,1.62)],-1.86,-1.85,'glow_e0b277')
    for u,v in ((0,1.6),(-.05,1.65),(.05,1.65)):front('Far pin',oval(x*.35-2.9+u,v+.05,.028,.07,8),-1.85,-1.845,'glow_ffffff')
block('Mural foot',a,b,1.66,1.76,-1.85,-1.8,navy)
for j in range(2):
    y=.72+j*.36;block('Rack board',-6.6,-3.2,y-.05,y,-.95-.22*j,-.68-.22*j,oak)
    for i in range(12):globe('Ball',-6.45+i*.28,y+.115,-.82-.22*j,.115,balls[(i*2+j)%5],10,3)
for x in (-6.62,-4.9,-3.18):side('Rack side',[(-.6,.5),(-.6,.8),(-.95,1.3),(-1.2,1.3),(-1.2,.5)],x-.03,x+.03,oak2)
# Behind the right window: the shoes in their pigeonholes and a lamp.
a,b=right[:2];block('Shelf',a+.1,b-.1,.5,2.6,-1.86,-1.55,oak2)
for i in range(7):
    for j in range(6):
        x=a+.3+i*(b-a-.6)/6;y=.6+j*.33;block('Hole',x-.14,x+.14,y,y+.27,-1.55,-1.54,'5a3a22')
        if (i*5+j*3)%7:
            c1,c2=((red,'fff8e8'),(teal,mustard),(navy,coral))[(i+j)%3]
            for q in (-.06,.06):box('Shoe',x+q,y+.06,-1.5,.09,.1,.1,c1);box('Toe',x+q,y+.035,-1.43,.09,.06,.06,c2)
for x in (2.75,3.75):beam('Cord',(x,3.0,-.9),(x,2.72,-.9),.02,ink);post('Lamp shade',x,2.5,2.72,-.9,.24,red,12,.07);dome('Bulb',x,2.5,-.9,.11,.1,'glow_fff3cf',10,3,True)
glaze(-6.9,-2.05,.5,3.0,5,1,ink,.0,.08);glaze(2.05,4.45,.5,3.0,3,1,ink,.0,.08)
for a,b in (left[:2],right[:2]):block('Sill',a-.1,b+.1,.42,.5,-.05,.2,steel)
# The entrance: two glass doors with pins for handles, a mat, and the hall behind.
for i in range(15):x=-1.4+i*.2;block('Slat',x-.04,x+.04,.05,2.62,-1.86,-1.78,oak)
front('Hall disc',oval(0,1.62,.62,n=20),-1.78,-1.76,'glow_fff0c4')
for s in (-1,1):
    x=s*.7;block('Door glass',x-.6,x+.6,.12,2.4,-.12,-.1,'glow_dcefee' if s>0 else 'glow_ffe6bc')
    for q in (-.64,.64):block('Door frame',x+q-.05,x+q+.05,0,2.5,-.16,-.04,ink)
    for y in (.09,2.44):block('Door rail',x-.6,x+.6,y-.07,y+.07,-.16,-.04,ink)
    pin(s*.24,.82,-.0,.62,10,True)
block('Gate head',-1.5,1.5,2.5,2.72,-.2,.04,red);box('Mat',0,.056,-.55,2.2,.012,.8,navy);block('Step',-1.7,1.7,0,.045,0,.5,'b9b0a4')
for s in (-1,1):block('Gate post',*sorted((s*1.5,s*1.72)),0,3.1,-.02,.12,red)

# The canopy: one long sweep with a pale edge, and bulbs under it.
edge=lambda x:1.12+.34*sin((x+7.6)/12.4*pi)
xs=[-7.5+i*(12.3/24) for i in range(25)]
plan('Canopy',[(-7.5,0)]+[(x,edge(x)) for x in xs]+[(4.8,0)],3.2,3.44,teal);plan('Canopy soffit',[(-7.4,0)]+[(x*.99,edge(x)-.1) for x in xs]+[(4.7,0)],3.17,3.2,'f6ecd6')
for x0,x1 in zip(xs,xs[1:]):beam('Canopy edge',(x0,3.33,edge(x0)+.02),(x1,3.33,edge(x1)+.02),.11,white)
for i in range(25):x=-7.35+i*.5;dome('Bulb',x,3.18,edge(x)-.12,.07,.09,'glow_ffe9a8',8,2,True)
for x in (-6.4,-3.4,-.4,2.6):beam('Canopy stay',(x,3.44,1.05),(x,4.15,.12),.045,ink)

# The parapet sweeps up to the tower in the three colours of the walls inside.
top_=lambda x:6.45+1.75*max(0,(x+7.8)/12.7)**1.9
ps=[-W+i*(12.8/22) for i in range(23)]
front('Parapet',[(-W,H-.4)]+[(5.0,H-.4)]+[(x,top_(x)) for x in reversed(ps)],-.45,.02,cream)
for j,c in enumerate((red,mustard,teal)):
    up=[(x,top_(x)-j*.25*(.75+.25*(x+W)/12.8)) for x in ps];low_=[(x,top_(x)-(j+1)*.25*(.75+.25*(x+W)/12.8)) for x in ps]
    for k in range(22):front('Sweep',[up[k],up[k+1],low_[k+1],low_[k]],.02,.09-.015*j,c)
for k in range(22):side_=[(ps[k],top_(ps[k])),(ps[k+1],top_(ps[k+1]))];beam('Parapet cap',(side_[0][0],side_[0][1]+.03,-.2),(side_[1][0],side_[1][1]+.03,-.2),.13,white)
# The sign board; its name is written by the game.
front('Sign',[(-6.5,4.22),(2.9,4.22),(3.15,4.4),(3.15,5.42),(2.9,5.6),(-6.5,5.6),(-6.75,5.42),(-6.75,4.4)],.0,.24,navy)
for y in (4.2,5.62):block('Sign edge',-6.6,3.0,y-.035,y+.035,.0,.29,mustard)
for i in range(20):x=-6.4+i*.484;dome('Bulb',x,5.66,.17,.055,.08,'glow_ffe9a8',6,2)

# The tower that carries the pin.
tx=5.85
block('Tower',tx-.95,tx+.95,0,7.3,-1.7,.42,teal);block('Tower foot',tx-1.0,tx+1.0,0,.5,-1.72,.48,'6f7a80')
for i in range(5):x=tx-.8+i*.4;block('Tower rib',x-.035,x+.035,.5,2.9,.42,.48,tealdark)
for s in (-1,1):block('Tower edge',*sorted((tx+s*.95,tx+s*.84)),.5,7.3,.42,.5,white)
block('Tower board',tx-.62,tx+.62,3.1,7.0,.42,.52,navy)
for s in (-1,1):
    for i in range(9):dome('Bulb',tx+s*.73,3.3+i*.44,.52,.05,.05,'glow_ffe9a8',6,2)
lathe('Tower cap',[(1.05,7.3),(1.5,7.55),(1.5,7.72),(.95,7.86)],tx,-.62,red,24);lathe('Tower ring',[(1.505,7.58),(1.54,7.63),(1.505,7.69)],tx,-.62,'glow_fff0c0',24)
for i in range(16):t=i*tau/16;dome('Bulb',tx+1.28*cos(t),7.75,-.62+1.28*sin(t),.07,.1,'glow_ffe9a8',6,2)

# The roof: a lane of maple with its arrows, ten round skylights for pins, and a tank like a ball.
block('Roof deck',-W+.2,W-.2,H,H+.06,D+.2,-.4,'37848c')
for x0,x1,z0,z1 in ((-W,-W+.28,D,-.4),(W-.28,W,D,.02),(-W,W,D,D+.28),(5.0,W,-.4,.02)):block('Roof edge',x0,x1,H-.02,H+.42,z0,z1,cream);block('Roof cap',x0-.05,x1+.05,H+.42,H+.5,z0-.05,z1+.05,red)
lx=.4
for i in range(12):x=lx-2.85+i*.475;block('Roof board',x,x+.475,H+.06,H+.1,-15.3,-.7,('dcb27a','d1a469','e3bd89')[i*2%3])
for s in (-1,1):block('Roof gutter',*sorted((lx+s*2.85,lx+s*3.35)),H+.06,H+.12,-15.3,-.7,'4a5566')
for k in range(-2,3):
    x=lx+k*.95;z=-4.75+abs(k)*.42;part('Arrow',[(x-.17,H+.11,z+.62),(x,H+.11,z+.42),(x+.17,H+.11,z+.62),(x,H+.11,z)],[(0,1,2,3),(3,2,1,0)],navy)
for r in range(4):
    for i in range(r+1):
        x=lx+(i-r/2)*1.36;z=-8.3-r*1.75
        post('Skylight curb',x,H+.1,H+.34,z,.62,red,16);post('Skylight rim',x,H+.34,H+.4,z,.6,white,16);dome('Skylight',x,H+.4,z,.54,.4,'glow_fff4d6',14,3)
by=H+1.72;bz=-2.55
post('Tank stand',lx,H+.1,H+.62,bz,.95,steel,16,.75);globe('Tank',lx,by,bz,1.25,'2f63c9',22,6);holes(lx,by,bz,1.25)
for i in range(5):t=i*1.3+.4;dome('Tank cloud',lx+1.02*cos(t)*.86,by-.35+.18*i,bz+1.02*sin(t)*.86,.34,.18,'5d8ce6',8,2)
# Coolers, pipes and the hut over the stairs keep to the sides.
for z in (-3.4,-6.0,-8.6):
    box('Cooler',-5.4,H+.52,z,1.7,.9,1.25,'dfe2dd');box('Cooler foot',-5.4,H+.09,z,1.5,.08,1.1,ink)
    for q in (-.4,.4):post('Cooler fan',-5.4+q,H+.97,H+1.0,z,.33,'5d676a',12);post('Cooler hub',-5.4+q,H+1.0,H+1.03,z,.09,ink,8)
    beam('Pipe',(-6.4,H+.3,z),(-6.9,H+.3,z),.12,steel)
beam('Pipe',(-6.9,H+.3,-2.6),(-6.9,H+.3,-13.8),.16,steel)
block('Hut',-6.6,-4.2,H+.06,H+2.2,-14.6,-11.6,cream2);block('Hut roof',-6.8,-4.0,H+2.2,H+2.34,-14.8,-11.4,teal);box('Hut door',-5.4,H+1.0,-11.58,.85,1.8,.06,tealdark);box('Hut lamp',-5.4,H+2.02,-11.5,.4,.1,.14,'glow_ffe7b0')
for i in range(4):
    z=-4.4-i*2.6;box('Roof bed',6.2,H+.2,z,1.1,.3,1.9,oak2)
    for j in range(6):dome('Roof plant',6.2+.28*sin(j*2.1+i),H+.32,z-.75+j*.3,.27,.26+.06*(j%3),('5f8f4c','7fae58','4b7d4b')[(i+j)%3],7,2)

# The sides and the back.
for s in (-1,1):
    x=s*W;c0,c1=sorted((x,x+s*.05))
    block('Side plinth',*sorted((x,x+s*.07)),0,.5,D,.0,'6f7a80')
    zs=[D+i*(16/20) for i in range(21)];w_=lambda z:3.3+.55*sin((z+1.5)*.42)
    for j,c in enumerate((red,mustard,teal)):
        for z0,z1 in zip(zs,zs[1:]):
            q=[(z0,w_(z0)-j*.36),(z1,w_(z1)-j*.36),(z1,w_(z1)-(j+1)*.36),(z0,w_(z0)-(j+1)*.36)];side('Side sweep',q,*sorted((x,x+s*(.05-.01*j))),c)
    for i in range(5):
        z=-2.6-i*2.75
        for r0,c,t in ((.58,ink,.07),(.48,('glow_ffdf9c','7d98a0')[(i+(s>0))%3==2],.09)):solid('Port',oval(z,5.05,r0,n=16),*sorted((x,x+s*t)),lambda u,v,w:(w,v,u),c)
    for z in (-1.0,-5.35,-10.85,-15.4):block('Pier',*sorted((x,x+s*.16)),0,H+.02,z-.16,z+.16,cream2)
for i in range(5):x=-5.6+i*2.8;block('Back pier',x-.18,x+.18,0,H,D-.16,D,cream2)
for x in (-4.2,-1.4,1.4,4.2):box('Back frame',x,4.6,D-.03,1.5,.9,.1,ink);box('Back glass',x,4.6,D-.05,1.34,.74,.1,('glow_ffdf9c','7d98a0')[x>0])
box('Back door',2.8,1.2,D-.04,1.6,2.4,.12,tealdark);box('Back lamp',2.8,2.62,D-.14,.5,.12,.22,'glow_ffe7b0');block('Back plinth',-W,W,0,.5,D-.07,D,'6f7a80')

# Before the front: a planter, and two old balls that keep the carts away.
block('Planter',-6.8,-2.3,0,.42,.42,1.02,oak2);block('Planter cap',-6.86,-2.24,.42,.48,.36,1.08,oak)
for i in range(15):
    x=-6.55+i*.29;dome('Leaves',x,.42,.6+.24*(i%2),.21,.24+.07*(i%3),('4e894a','6fa24b','3d7748')[i%3],7,2)
    if i%2:dome('Flower',x,.7,.66,.09,.09,('f6d36a','e8637c','fff4e0')[i//2%3],6,2)
for s,c in ((-1,'e0457a'),(1,'2aa869')):post('Ball seat',s*2.0,0,.12,1.55,.24,steel,12);globe('Old ball',s*2.0,.42,1.55,.34,c,16,5);holes(s*2.0,.42,1.55,.34,s*.5)
out('front-bowling')

# ---- What moves on it --------------------------------------------------------
begin('Great pin');pin(0,0,0,5.2,26);out('move-bowlbig')
begin('Rolling ball');globe('Ball',0,0,0,.31,'2f63c9',16,5);holes(0,0,0,.31,0,.15);holes(0,0,0,.31,pi,.15);out('move-bowlball')
begin('Small pin');pin(0,0,0,.86,12,True);out('move-bowlpin')
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'bowlfront.blend'),compress=True)
