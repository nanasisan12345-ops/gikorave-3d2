"""School seen from outside: L-shaped school house, gymnasium, gate and playground.
Blender -b --factory-startup --python tools/blender/schoolyard.py"""
from pathlib import Path
exec((Path(__file__).parent/'barware.py').read_text(encoding='utf-8'))
green,green2,green3='d2ffdc','c2fbcc','9fe6ae'
roof,roof2,seam='d6456a','c92c55','b02449'
sash,sash2,white='e3ded6','bdb6ac','fbfaf5'
base,brown,brown2='b9b0a2','8a4708','6b3405'
steel,steel2='a2a3a8','7f8086'


def pane_grid(w,h,n,m,gloss_every=3):
    """Window as in the original: broad frame, white panes with a blue glint."""
    box('Frame',0,0,.05,w+.5,h+.42,.1,sash);box('Frame shade',0,0,.104,w+.16,h+.16,.012,sash2)
    pw,ph=w/n,h/m
    for i in range(n):
        for j in range(m):
            x,y=-w/2+(i+.5)*pw,-h/2+(j+.5)*ph;a,b=pw/2-.035,ph/2-.035
            box('Pane',x,y,.113,2*a,2*b,.008,'glow_f7fbff')
            if (i*2+j)%gloss_every==0:part('Glint',[(x-a,y+b*.1,.1185),(x-a,y-b*.75,.1185),(x+a*.7,y+b,.1185),(x-a*.2,y+b,.1185)],[(0,1,2,3)],'glow_9fefff')
    box('Mullion',0,0,.125,.09,h,.03,sash)
    box('Sill',0,-h/2-.25,.14,w+.62,.09,.26,sash2)


# ------------------------------------------------------------ school house
# Origin at the entrance on the inner face of the north wing; yard on +Z.
begin('School house')
WL,WI,WO,DN,WS,EH=-18.65,9.37,14.9,5.6,19.2,3.9
box('North wing',(WL+WO)/2,EH/2,-DN/2,WO-WL,EH,DN,green)
box('East wing',(WI+WO)/2,EH/2,WS/2,WO-WI,EH,WS,green2)
box('Plinth',(WL+WI)/2,.17,.03,WI-WL,.34,.08,base);box('Plinth',WI-.03,.17,WS/2,.08,.34,WS,base)
box('Plinth',WL-.03,.17,-DN/2,.08,.34,DN,base);box('Plinth',(WI+WO)/2,.17,WS+.03,WO-WI,.34,.08,base)
for x in (-6.15,-9.25,-12.35,-15.45):box('Pilaster',x,EH/2,.06,.22,EH,.12,green3)
for z in (3.6,6.8,10,13.2,16.4):box('Pilaster',WI-.06,EH/2,z,.12,EH,.22,green3)
# Hipped roof. The two slopes over the yard meet in a valley at the corner.
o,rh=.72,3.4
ya,yb=EH-.12,EH-.12+rh
xi,xr,xo=WI-o,(WI+WO)/2,WO+o
zi,zr,zo=o,-DN/2+.0,-DN-o
L=WL-o;S=WS+o;rl=L+3.5;rs=S-3.5
P=[(L,ya,zi),(xi,ya,zi),(xr,yb,zr),(rl,yb,zr)]
part('Roof north',P,[(0,1,2,3)],roof)
part('Roof east',[(xi,ya,zi),(xi,ya,S),(xr,yb,rs),(xr,yb,zr)],[(0,1,2,3)],roof)
part('Roof back',[(xo,ya,zo),(L,ya,zo),(rl,yb,zr),(xr,yb,zr)],[(0,1,2,3)],roof2);part('Roof far',[(xo,ya,S),(xo,ya,zo),(xr,yb,zr),(xr,yb,rs)],[(0,1,2,3)],roof2)
part('Hip west',[(L,ya,zo),(L,ya,zi),(rl,yb,zr)],[(0,1,2)],roof2);part('Hip south',[(xi,ya,S),(xo,ya,S),(xr,yb,rs)],[(0,1,2)],roof2)
part('Soffit',[(L,ya-.02,zo),(xo,ya-.02,zo),(xo,ya-.02,S),(xi,ya-.02,S),(xi,ya-.02,zi),(L,ya-.02,zi)],[(0,1,2,3,4,5)],'f0e6da')
# Standing seams, clipped to the hip and the valley.
def seamline(a,b):beam('Seam',(a[0],a[1]+.03,a[2]),(b[0],b[1]+.03,b[2]),.055,seam)
x=L+.8
while x<xr-.3:
    lo=(x,ya,zi) if x<xi else (x,ya+rh*(x-xi)/(xr-xi),zi+(zr-zi)*(x-xi)/(xr-xi))
    t=min(1,(x-L)/3.5);seamline(lo,(x,ya+rh*t,zi+(zr-zi)*t));x+=1.18
z=S-.8
while z>zr+.3:
    lo=(xi,ya,z) if z>zi else (xi+(xr-xi)*(zi-z)/(zi-zr),ya+rh*(zi-z)/(zi-zr),z)
    t=min(1,(S-z)/3.5);seamline(lo,(xi+(xr-xi)*t,ya+rh*t,z));z-=1.18
for a,b in (((rl,yb,zr),(xr,yb,zr)),((xr,yb,zr),(xr,yb,rs)),((L,ya,zi),(rl,yb,zr)),((xi,ya,S),(xr,yb,rs)),((xo,ya,S),(xr,yb,rs)),((L,ya,zo),(rl,yb,zr))):beam('Ridge',a,b,.2,roof2)
beam('Valley',(xi,ya+.02,zi),(xr,yb+.02,zr),.12,'8f1c3c')
for a,b in (((L,ya,zi),(xi,ya,zi)),((xi,ya,zi),(xi,ya,S)),((L,ya,zo),(L,ya,zi)),((xi,ya,S),(xo,ya,S))):beam('Gutter',a,b,.16,'f0e6da')
for x,z in ((WL+.2,.12),(WI-.14,.14),(WI-.12,WS-.2)):beam('Downpipe',(x,.1,z),(x,ya,z),.1,'e8e2d6')
for x in (4.55,7.45,-4.6,-7.7,-10.8,-13.9,-17.0):
    with Placed(x,2.12,0):pane_grid(2.1,1.5,4,2)
for z in (2.0,5.2,8.4,11.6,14.8,17.8):
    with Placed(WI,2.12,z,-pi/2):pane_grid(2.1 if z<17 else 1.7,1.5,4,2)
with Placed(xr,2.1,WS):pane_grid(2,1.4,2,1,2)
# Entrance: glazed doors under a small gabled porch.
box('Reveal',0,1.45,.06,4.3,2.9,.14,'6b5a4c');box('Entrance glow',0,1.4,.135,3.9,2.66,.01,'glow_fff0c8')
for i in range(4):
    x=-1.46+i*.975
    for a,b,w,h in ((0,2.62,.95,.09),(0,.1,.95,.2),(-.44,1.38,.075,2.6),(.44,1.38,.075,2.6),(0,1.02,.95,.06)):box('Door frame',x+a,b,.2+.03*(i%2),w,h,.06,'3f7a5c')
    pane('Door glass',x,1.5,.2+.03*(i%2),.82,2.3,'glass_cfeef4',alpha=.35);box('Pull',x+(.34 if i%2==0 else -.34),1.18,.27+.03*(i%2),.05,.5,.05,'d9b04a')
box('Landing',0,.035,1.15,5.6,.07,2.3,'d8d2c4');box('Mat',0,.075,.95,3.2,.015,.9,'6b4a34')
for s in (-1,1):
    box('Porch post',s*2.5,1.55,1.95,.28,3.1,.28,white);box('Post foot',s*2.5,.2,1.95,.38,.4,.38,base);box('Post cap',s*2.5,3.05,1.95,.4,.12,.4,sash2)
    box('Porch lamp',s*1.5,3.1,1.0,.9,.05,.16,'glow_fff0c8')
box('Porch beam',0,3.28,1.1,5.7,.36,2.2,white)
extrude('Porch gable',[(-3.0,3.46),(3.0,3.46),(0,4.75)],1.1,2.2,'f4eee2')
for s in (-1,1):
    a=[(0,4.92,2.42),(0,4.92,-1.3),(s*3.3,3.45,-1.3),(s*3.3,3.45,2.42)];part('Porch roof',a,[(0,1,2,3) if s<0 else (3,2,1,0)],roof)
    beam('Porch verge',(0,4.88,2.4),(s*3.3,3.42,2.4),.17,roof2)
    for i in range(1,5):
        f=i/5*3.3;beam('Porch seam',(s*f,4.95-1.47*f/3.3,2.4),(s*f,4.95-1.47*f/3.3,-.6),.05,seam)
export('academy',0)

# Cat's-head clock on the roof corner, with a squid weathervane. The dial is
# drawn by the game. Origin at the ridge.
begin('Cat clock')
silver,silver2='dfe0e3','b4b5bb'
box('Clock foot',0,.12,0,.95,.36,.95,silver2);turn('Clock neck',[(.2,.3),(.75,.24)],silver,n=18)
R=1.28
turn('Cat head',[(1.95+R*.92*sin(t*pi/14-pi/2),max(.01,R*cos(t*pi/14-pi/2)**.92)) for t in range(15)],silver,n=32)
for s in (-1,1):
    e=[(s*.28,2.95),(s*1.08,2.5),(s*.98,3.62)];extrude('Ear',e if s>0 else e[::-1],0,.3,silver);i=[(s*.48,2.95),(s*.95,2.7),(s*.89,3.32)];extrude('Ear lining',i if s>0 else i[::-1],.155,.02,'f0b9c4')
before=set(group.objects)
turn('Dial rim',[(0,1.02),(.16,1.02),(.2,.95),(.17,.93)],'6f7077',n=32);upright([q for q in group.objects if q not in before],0,1.98,1.08)
box('Name plate',0,.72,1.18,1.1,.34,.08,'33343a');lettering('GIKO',0,.72,1.235,.32,.03,'f4f4f0',0,1.1)
beam('Vane post',(0,3.05,0),(0,4.1,0),.06,'6f7077')
def flat_shape(name,pts,d,c):extrude(name,pts,0,d,c)
flat_shape('Squid outline',[(-1.0,4.0),(.42,3.93),(.42,3.7),(1.2,4.2),(.42,4.7),(.42,4.47),(-1.0,4.4)],.09,'7a2f42')
flat_shape('Squid body',[(-.92,4.06),(.46,4.0),(.46,3.82),(1.08,4.2),(.46,4.58),(.46,4.4),(-.92,4.34)],.13,'ffb3c4')
for i in range(5):beam('Squid leg',(-.9,4.08+i*.06,0),(-1.35-.1*(i%2),3.98+i*.11,0),.05,'ffb3c4')
for s in (-1,1):box('Squid eye',-.55,4.22,s*.07,.09,.11,.02,'2b1a20')
export('catclock',36)

# ------------------------------------------------------------- gymnasium
begin('School gymnasium')
W,D,H=12.6,6,5.4
wood,wood2='9a5a2c','7d431f'
box('Hall',0,H/2,-D/2,W,H,D,green);box('Plinth',0,.35,.03,W+.04,.7,.08,base)
n=14
arc=[(W/2+.35)*cos(i*pi/n) for i in range(n+1)];top=[H-.1+3.1*sin(i*pi/n) for i in range(n+1)]
part('Gable',[(x*.96,y-.12 if 0<i<n else H-.1,.0) for i,(x,y) in enumerate(zip(arc,top))],[tuple(range(n+1))],wood)
for i in range(n):
    part('Barrel roof',[(arc[i],top[i],.75),(arc[i],top[i],-D-.4),(arc[i+1],top[i+1],-D-.4),(arc[i+1],top[i+1],.75)],[(0,1,2,3)],roof if i%2 else 'cc3a61')
    part('Roof edge',[(arc[i],top[i]-.24,.76),(arc[i],top[i],.76),(arc[i+1],top[i+1],.76),(arc[i+1],top[i+1]-.24,.76)],[(0,1,2,3)],roof2);part('Roof under',[(arc[i],top[i]-.24,.76),(arc[i+1],top[i+1]-.24,.76),(arc[i+1],top[i+1]-.24,0),(arc[i],top[i]-.24,0)],[(0,1,2,3)],'f0e6da')
for i in range(23):
    x=-5.5+i*.5;box('Louvre',x,H+.05+1.35*(1-(x/6.4)**2),.07,.09,.3+2.7*(1-(x/6.4)**2),.1,wood2)
for x in (-6.2,-3.1,3.1,6.2):box('Pilaster',x,H/2,.08,.34,H,.16,green3)
box('Belt',0,H-.05,.1,W+.1,.26,.2,sash)
for s in (-1,1):
    with Placed(s*4.65,3.75,0):pane_grid(2.1,1.7,3,3)
    with Placed(s*4.65,1.35,0):pane_grid(2.1,.7,3,1)
box('Reveal',0,1.45,.08,4.1,2.9,.16,'5c2a12')
for s in (-1,1):
    box('Door leaf',s*.95,1.36,.18,1.84,2.62,.07,wood)
    for y,h in ((1.95,1.1),(.72,.95)):box('Door panel',s*.95,y,.22,1.5,h,.02,'c08548')
    box('Door light',s*.95,2.0,.235,1.1,.7,.01,'glow_fff0c8');box('Pull',s*.18,1.25,.26,.06,.6,.06,'d9b04a')
box('Landing',0,.035,1.1,5,.07,2.1,'d8d2c4')
box('Canopy',0,3.1,1.0,5.6,.26,2.1,white);box('Canopy edge',0,3.27,1.02,5.8,.1,2.2,roof2)
for s in (-1,1):box('Canopy post',s*2.5,1.5,1.85,.22,3,.22,white)
export('gymhall',52)

# ------------------------------------------------------------------- gate
# Ashlar wall 2.6 long, 2.35 high, .55 deep, capped. Origin at the middle.
begin('Gate wall')
L,H,D=2.6,2.35,.55
stones=['cfcac3','c8c2ba','d3cec7','c4beb6']
for j in range(4):
    y=.02+j*.56;cuts=[-L/2,-.15 if j%2 else .25,L/2]
    for i in range(2):
        a,b=cuts[i],cuts[i+1];box('Stone',(a+b)/2,y+.27,0,b-a-.025,.535,D-.0,stones[(i*2+j)%4]);box('Stone face',(a+b)/2,y+.29,D/2+.004,b-a-.14,.4,.008,'dad6cf' if (i+j)%2 else 'd2cdc5')
box('Joint',0,1.12,0,L-.05,2.24,D-.05,'7d776f');box('Cap',0,2.3,0,L+.1,.12,D+.12,'b3ada5')
for x in (-.9,-.3,.5,1.0):part('Rain mark',[(x-.09,2.24,D/2+.0095),(x-.03,1.85-.1*(x>0),D/2+.0095),(x+.07,2.24,D/2+.0095)],[(0,1,2)],'b9b3aa')
export('yard-wall',68)

begin('Sliding gate leaf')
L,H=4.3,1.75
for x in (-L/2,L/2):box('End post',x,H/2+.04,0,.13,H+.1,.13,'17171a')
for y in (.14,.3,H-.14,H):box('Rail',0,y,0,L,.07,.07,'222226')
n=17
for i in range(1,n):box('Bar',-L/2+i*L/n,H/2+.06,0,.055,H-.3,.055,'1c1c20' if i%2 else '2c2c31')
for x in (-1.7,1.7):turn('Wheel',[(.0,.02),(.02,.09),(.05,.09),(.07,.02)],'6f7077',x,.02,0,10)
export('yard-gate',72)

# Fence: concrete base, green posts and mesh. One 3 m bay.
begin('Fence bay')
L=3
box('Kerb',0,.17,0,L,.34,.2,'c9c2b6');box('Kerb cap',0,.36,0,L,.05,.25,'dcd6ca')
box('Post',-L/2,.95,0,.08,1.6,.08,'2f7a55');box('Post cap',-L/2,1.76,0,.11,.05,.11,'225c40')
for y in (.46,1.68):box('Rail',0,y,0,L,.05,.05,'2f7a55')
for i in range(11):
    x=-L/2+i*L/10
    for s in (-1,1):
        a,b=x,x+s*1.2
        t=1.0
        if b>L/2:t=(L/2-x)/1.2
        if b<-L/2:t=(x+L/2)/1.2
        if t>.02:beam('Mesh',(x,.48,0),(x+s*1.2*t,.48+1.18*t,0),.022,'4c9a72')
for y0 in (.87,1.27):
    for s in (-1,1):
        x=-s*L/2;t=(1.66-y0)/1.18;beam('Mesh',(x,y0,0),(x+s*1.2*t,1.66,0),.022,'4c9a72')
export('yard-fence',78)

begin('Street lamp')
turn('Pole',[(0,.2),(.05,.2),(.06,.13),(1.5,.13),(1.58,.105),(2.3,.1),(2.4,.075),(4.6,.075),(4.66,.05),(4.665,.004)],'b7b8bc',n=14)
for y in (1.52,2.34,4.5):turn('Collar',[(y,.14 if y<2 else .11),(y+.05,.14 if y<2 else .11)],'8a8b90',n=14)
beam('Arm',(0,4.3,.05),(0,4.42,.55),.07,'a2a3a8')
extrude('Lamp head',[(-.2,4.36),(.2,4.36),(.16,4.52),(-.16,4.52)],1.0,1.0,'f4f4f2');box('Lamp glass',0,4.345,1.0,.32,.03,.9,'glow_fff3c8')
export('yard-lamp',82)

# ------------------------------------------------------------- playground
blue,yellow='63c4f8','f6ea12'
begin('Swing frame')
B,SP=2.62,2.35
beam('Top bar',(-SP,B,0),(SP,B,0),.12,blue)
for s in (-1,1):
    for t in (-1,1):
        beam('Leg',(s*SP,B-.02,0),(s*(SP+.12),.06,t*1.12),.12,blue);box('Concrete foot',s*(SP+.12),.04,t*1.12,.44,.1,.44,'b9bcc2')
        beam('Bracket',(s*SP,B+.02,0),(s*(SP+.02),B-.36,t*.17),.17,yellow)
    box('Bracket',s*(SP-.12),B,0,.34,.19,.19,yellow);box('Bolt',s*(SP-.12),B,.1,.05,.05,.03,'8a7f00')
for x in (-1.45,-.65,.65,1.45):box('Hanger',x,B-.02,0,.13,.2,.18,yellow);box('Hanger bolt',x,B,.1,.05,.05,.02,'8a7f00')
export('yard-swing',90)

# Origin on the bar. Seat .5 m above the ground, chains .8 apart.
begin('Swing seat')
for s in (-1,1):
    x=s*.4
    for i in range(11):
        y=-.16-i*.175
        if i%3==0:
            for a,b in (((x-.04,y),(x+.04,y)),((x+.04,y),(x+.04,y-.13)),((x+.04,y-.13),(x-.04,y-.13)),((x-.04,y-.13),(x-.04,y))):beam('Link',(a[0],a[1],0),(b[0],b[1],0),.022,'8a8b90')
        else:beam('Link',(x,y+.03,0),(x,y-.17,0),.03,'a2a3a8')
    beam('Hook',(x,-.12,0),(x,-.02,0),.04,'8a8b90')
box('Seat',0,-2.12,0,.98,.07,.36,'8f4a08');box('Seat edge',0,-2.165,0,1.0,.03,.38,'6b1c14')
for x in (-.25,.25):box('Grain',x,-2.084,0,.36,.003,.26,'a5590f')
export('yard-swingseat',98)

begin('Jungle gym')
c=.98;n=3
for i in range(n+1):
    for j in range(n+1):
        a,b=(i-n/2)*c,(j-n/2)*c
        beam('Upright',(a,0,b),(a,n*c-.0,b),.075,'9a9ba0')
        if i<n:
            for h in range(1,n+1):
                beam('Bar',(a,h*c-.04,b),(a+c,h*c-.04,b),.065,'8a8b91' if (h+j)%2 else 'a6a7ac');beam('Bar',(b,h*c-.04,a),(b,h*c-.04,a+c),.065,'8a8b91' if (h+i)%2 else 'a6a7ac')
for i in range(n+1):
    for j in range(n+1):box('Joint',(i-n/2)*c,n*c-.03,(j-n/2)*c,.11,.11,.11,'b9babf')
export('yard-jungle',104)

# Open carton. The front is lettered by the game.
begin('Mandarin box')
W,H,D=1.5,.72,1.2;c1,c2,c3='ffb27c','f59f66','b98a72'
box('Bottom',0,.03,0,W,.04,D,'c79a80')
for s in (-1,1):
    box('Long side',0,H/2,s*(D/2-.015),W,H,.03,c1);box('Short side',s*(W/2-.015),H/2,0,.03,H,D,c2)
    box('Inside',0,H/2,s*(D/2-.034),W-.06,H-.02,.006,c3);box('Inside',s*(W/2-.034),H/2,0,.006,H-.02,D-.06,'a97c66')
    beam('Flap hinge',(-W/2,H,s*D/2),(W/2,H,s*D/2),.02,'d98a54')
    for a,b in ((0,.1),):
        q=[(-W/2,H,s*D/2),(W/2,H,s*D/2),(W/2-.03,H+.16,s*(D/2+.4)),(-W/2+.03,H+.16,s*(D/2+.4))];part('Flap',q,[(0,1,2,3),(3,2,1,0)],'ffc497')
    q=[(s*W/2,H,-D/2),(s*W/2,H,D/2),(s*(W/2+.38),H-.1,D/2-.03),(s*(W/2+.38),H-.1,-D/2+.03)];part('Flap',q,[(0,1,2,3),(3,2,1,0)],'f7b283')
for x,z in ((.5,.38),(.28,.42),(.55,.15)):turn('Mandarin',[(.05,.03),(.08,.1),(.13,.12),(.18,.1),(.2,.03),(.202,.004)],'f58a12',x,0,z,12);box('Mandarin leaf',x,.255,z,.05,.012,.03,'3f8f3a')
export('yard-mikan',110)

begin('Sandpit')
W,D=4.8,3.2
for s in (-1,1):
    box('Kerb',0,.12,s*D/2,W+.2,.24,.2,'b0703c');box('Kerb top',0,.245,s*D/2,W+.2,.02,.22,'c98a55')
    box('Kerb',s*W/2,.12,0,.2,.24,D,'9a5f30');box('Kerb top',s*W/2,.245,0,.22,.02,D,'bd7e4a')
box('Mud',0,.05,0,W-.1,.1,D-.1,'7c4108')
for x,z,r,h,c in ((-1.3,-.5,.8,.24,'8f4f12'),(1.35,.45,.95,.3,'87480c'),(.1,-.9,.6,.14,'925315')):turn('Mound',[(.08,r),(.08+h*.45,r*.72),(.08+h*.85,r*.36),(.08+h,.004)],c,x,0,z,14)
for x,z,sx,sz in ((.2,.35,.62,.36),(-1.6,.75,.45,.28)):slab('Puddle',[(x+sx*cos(-i*tau/16),z+sz*sin(-i*tau/16)) for i in range(16)],.1,.006,'9c7a5a');slab('Puddle light',[(x-.1+sx*.5*cos(-i*tau/12),z-.05+sz*.4*sin(-i*tau/12)) for i in range(12)],.106,.003,'c9b8a6')
for i in range(26):
    x,z=2.1*sin(i*2.4),1.3*cos(i*3.7);box('Pebble',x,.12,z,.05+.02*(i%3),.04,.05,['6d6f75','a86a34','55565b'][i%3])
turn('Bucket',[(.1,.13),(.36,.17),(.37,.15),(.2,.12)],'e23a3a',-.45,0,.2,14);beam('Bucket handle',(-.6,.36,.2),(-.3,.36,.2),.02,'f4f4f0')
beam('Spade',(-1.9,.14,-.9),(-1.5,.2,-.6),.035,'f0c020');box('Spade blade',-1.44,.2,-.55,.16,.03,.2,'3f78c0')
# Small castle.
box('Castle',.95,.26,-.65,.56,.36,.44,'a8621c')
for dx in (-.28,.28):
    for dz in (-.22,.22):turn('Turret',[(.08,.12),(.54,.11),(.56,.13),(.62,.13),(.622,.004)],'b56c24',.95+dx,0,-.65+dz,10)
beam('Castle flag pole',(.95,.44,-.65),(.95,.78,-.65),.018,'f4f4f0');part('Castle flag',[(.95,.78,-.65),(1.12,.72,-.65),(.95,.66,-.65)],[(0,1,2),(2,1,0)],'e23a3a')
export('yard-sandpit',114)

# Hen house 4.2 x 1.5, wire front on +Z.
begin('Hen house')
W,D,H=4.2,1.5,1.45
box('Straw',0,.06,0,W-.1,.12,D-.1,'2f9a10');box('Back',0,H/2,-D/2,W,H,.06,brown2)
for s in (-1,1):
    box('Side',s*W/2,H/2,0,.07,H,D,'8f4a08');extrude('Gable',[(-D/2,H),(D/2,H),(0,H+.72)],0,.07,'8f4a08');g=list(group.objects)[-1];g.data.transform(Matrix.Rotation(pi/2,4,'Z'));move([g],s*W/2,0,0)
for x in (-W/2,.62,W/2):box('Post',x,H/2,D/2,.11,H,.11,'a5500f')
for y in (.08,H-.03):box('Rail',0,y,D/2,W,.11,.09,'a5500f')
for s in (-1,1):
    q=[(-W/2-.3,H+.86,0),(W/2+.3,H+.86,0),(W/2+.3,H-.1,s*(D/2+.38)),(-W/2-.3,H-.1,s*(D/2+.38))];part('Roof',q,[(3,2,1,0) if s>0 else (0,1,2,3)],'9a5320' if s>0 else '7d3f12');part('Roof under',q,[(0,1,2,3) if s>0 else (3,2,1,0)],'5c2c0c')
    for i in range(5):f=(i+.5)/5;beam('Roof board',(-W/2-.3,H+.87-.96*f,s*(D/2+.38)*f),(W/2+.3,H+.87-.96*f,s*(D/2+.38)*f),.035,'6b3405')
beam('Ridge',(-W/2-.32,H+.88,0),(W/2+.32,H+.88,0),.12,'6b3405')
def lattice(x0,x1,y0,y1,p=.42):
    z=D/2+.03;h=y1-y0
    for s in (-1,1):
        x=x0-h
        while x<x1+h:
            a,b=(x,y0),(x+s*h,y1);lo,hi=0,1
            dx=b[0]-a[0]
            t0,t1=sorted(((x0-a[0])/dx,(x1-a[0])/dx));lo,hi=max(lo,t0),min(hi,t1)
            if hi-lo>.02:beam('Wire',(a[0]+dx*lo,y0+h*lo,z),(a[0]+dx*hi,y0+h*hi,z),.03,'c4c5c9')
            x+=p
lattice(-1.1,.56,.13,H-.08);lattice(.68,W/2-.05,.13,H-.08)
# The first bay is open so that a hen can look out.
box('Feed tray',-1.6,.18,.35,.6,.1,.24,'c9c2b6');box('Feed',-1.6,.232,.35,.52,.02,.17,'e8c04a');box('Nest box',1.5,.3,-.4,.9,.36,.5,'c98a55')
for x in (1.35,1.6):turn('Egg',[(.48,.03),(.52,.065),(.57,.06),(.62,.02),(.622,.004)],'fffaf0',x,0,-.36,10)
box('Name board',.0,H+.08,D/2+.42,1.5,.3,.04,'f4e6c4')
export('yard-coop',122)

begin('Hen')
turn('Body',[(.14,.05),(.2,.2),(.36,.27),(.52,.22),(.6,.1),(.602,.004)],'fbfbf8',0,0,-.05,18,.85,1.15)
turn('Neck',[(.42,.17),(.62,.13),(.72,.17),(.88,.2),(1.02,.15),(1.09,.05),(1.092,.004)],'ffffff',0,0,.2,18)
for x,y,r in ((-.0,1.12,.07),(0,1.1,.06)):pass
for i,(z,h) in enumerate(((.1,.12),(.2,.17),(.3,.12))):turn('Comb',[(1.02,.05),(1.02+h*.6,.06),(1.02+h,.03),(1.022+h,.004)],'ff5ac0',0,0,z,8,.6,1)
part('Beak',[(-.06,.84,.38),(.06,.84,.38),(0,.9,.38),(0,.72,.62)],[(0,1,3),(1,2,3),(2,0,3)],'f5a81c');turn('Wattle',[(.62,.02),(.66,.05),(.72,.03),(.722,.004)],'ff4ad0',0,0,.4,8)
for s in (-1,1):
    o=set(group.objects);turn('Eye',[(0,.05),(.02,.05),(.024,.004)],'55565b',n=12);upright([q for q in group.objects if q not in o],s*.09,.92,.375)
    part('Wing',[(s*.23,.5,.1),(s*.26,.3,.05),(s*.2,.28,-.35),(s*.18,.5,-.3)],[(0,1,2,3),(3,2,1,0)],'e3e4e8');beam('Leg',(s*.09,.16,0),(s*.1,.0,.03),.03,'f5a81c')
    box('Foot',s*.1,.012,.07,.1,.02,.14,'f5a81c')
for i in range(3):part('Tail',[(-.05+i*.03,.5,-.28),(.05+i*.02,.42,-.3),(.02+(i-1)*.1,.72+.05*i,-.56)],[(0,1,2),(2,1,0)],'eef0f4')
export('yard-hen',128)

# Ride-on animal: barrel body, cat ears, long face, curly tail. Looks to +Z.
begin('Ride-on animal')
def lathe_z(name,prof,c,x=0,y=0,z=0,n=22,sx=1,sz=1):
    o=set(group.objects);turn(name,prof,c,0,0,0,n,sx,sz);upright([q for q in group.objects if q not in o],x,y,z)
lathe_z('Body',[(-.72,.02),(-.7,.2),(-.58,.36),(-.3,.45),(.1,.46),(.4,.42),(.62,.36),(.78,.26),(.84,.12),(.842,.004)],TINT,0,.66,0)
for sx in (-1,1):
    for sz in (-.42,.42):turn('Leg',[(.0,.13),(.03,.15),(.42,.14),(.5,.12)],TINT,sx*.25,0,sz,12);turn('Hoof',[(0,.135),(.09,.157),(.092,.13)],'5b5148',sx*.25,0,sz,12)
    e=[(sx*.1,1.02),(sx*.34,.93),(sx*.28,1.3)];extrude('Ear',e if sx>0 else e[::-1],.48,.09,TINT);beam('Ear line',(sx*.12,1.03,.53),(sx*.28,1.28,.53),.028,'55505a');beam('Ear line',(sx*.28,1.28,.53),(sx*.33,.95,.53),.028,'55505a')
    lathe_z('Eye',[(0,.05),(.02,.05),(.024,.03)],'55505a',sx*.17,.86,.715,10);lathe_z('Eye white',[(0,.028),(.026,.026),(.028,.004)],'f4f4f0',sx*.17,.86,.72,10)
for a,b in (((-.05,.84),(.05,.84)),((-.05,.84),(-.07,.62)),((.05,.84),(.07,.62)),((-.12,.62),(.12,.62)),((-.12,.62),(-.12,.55)),((.12,.62),(.12,.55))):beam('Muzzle',(a[0],a[1],.845),(b[0],b[1],.845),.028,'55505a')
pts=[(0,.9,-.66),(-.08,1.02,-.76),(.06,1.08,-.84),(-.04,1.18,-.92),(.1,1.2,-1.0)]
for a,b in zip(pts,pts[1:]):beam('Tail',a,b,.05,'55505a')
beam('Handle',(-.34,1.05,.3),(.34,1.05,.3),.06,'c9ccd2');box('Saddle',0,1.1,-.1,.44,.05,.46,'f4f0e4')
export('yard-animal',133)

begin('Morning platform')
W,D,H=2.2,1.4,.8
box('Deck',0,H-.04,0,W,.08,D,'c9a26a')
for i in range(6):box('Deck board',0,H+.002,-D/2+.12+i*.233,W-.04,.006,.2,'dbb780' if i%2 else 'd0aa70')
for sx in (-1,1):
    for sz in (-1,1):beam('Leg',(sx*(W/2-.1),0,sz*(D/2-.1)),(sx*(W/2-.1),H-.06,sz*(D/2-.1)),.08,'f4f4f0')
    beam('Brace',(sx*(W/2-.1),.1,-D/2+.1),(sx*(W/2-.1),H-.1,D/2-.1),.05,'d9dadd');beam('Hand rail',(sx*(W/2-.05),H,-D/2+.05),(sx*(W/2-.05),H+.75,-D/2+.05),.05,'f4f4f0')
    beam('Hand rail',(sx*(W/2-.05),H+.75,-D/2+.05),(sx*(W/2-.05),.35,-D/2-.72),.05,'f4f4f0')
box('Front cloth',0,.42,D/2+.01,W-.1,.62,.02,'2f7a55')
for i in range(3):box('Step',0,.2+i*.2,-D/2-.55+i*.2,1.1,.05,.24,'c9a26a')
export('yard-platform',138)

begin('Drinking trough')
W=3.2
box('Body',0,.4,0,W,.8,.62,'c9d3d6');box('Body tile',0,.42,.314,W-.1,.62,.006,'9fd0dc')
for i in range(12):box('Tile joint',-W/2+.13+i*.27,.42,.319,.02,.62,.004,'f4f8f8')
box('Basin rim',0,.83,0,W+.08,.08,.72,'e6ebec');box('Basin',0,.872,.04,W-.2,.004,.5,'8fa0a6');box('Water',0,.876,.04,W-.4,.003,.34,'bfe6f0')
box('Back board',0,1.02,-.3,W+.04,.36,.1,'dfe6e8')
for i in range(4):
    x=-1.2+i*.8;beam('Tap',(x,1.06,-.24),(x,1.06,-.04),.05,'d9b04a');beam('Tap',(x,1.06,-.05),(x,.96,-.02),.045,'d9b04a');box('Tap handle',x,1.13,-.14,.14,.03,.04,'b98a20');turn('Soap',[(.86,.045),(.9,.05),(.93,.03),(.932,.004)],'f7e36a',x+.3,0,.22,10)
export('yard-trough',144)

begin('Flag pole')
box('Foot',0,.1,0,.7,.2,.7,'b9bcc2');turn('Pole',[(.2,.08),(3,.065),(7.2,.05),(7.25,.004)],'e6e8eb',n=12);turn('Knob',[(7.2,.03),(7.28,.12),(7.38,.12),(7.46,.03),(7.462,.004)],'d9b04a',n=14)
n=8
for i in range(n):
    a,b=i/n,(i+1)/n
    f=lambda t:.13*sin(t*6.2)*t**.6
    q=[(.07+1.7*a,5.95,f(a)),(.07+1.7*b,5.95,f(b)),(.07+1.7*b,7.05,f(b)),(.07+1.7*a,7.05,f(a))];part('Flag',q,[(0,1,2,3),(3,2,1,0)],'2f7a55' if i%2 else '37895f')
    if 2<=i<6:
        c=[(x,6.5+(y-6.5)*(.62 if i in (3,4) else .4),z+.012) for x,y,z in q];part('Flag crest',c,[(0,1,2,3)],'f6d97a');part('Flag crest',[(x,y,z-.024) for x,y,z in c],[(3,2,1,0)],'f6d97a')
beam('Rope',(.09,.8,.05),(.07,7.0,.04),.014,'f4f4f0')
export('yard-flag',149)

# Covered way between the school house and the gymnasium. One 2.5 m bay.
begin('Covered way')
L=2.5
for z in (-.75,.75):box('Post',-L/2,1.38,z,.12,2.76,.12,'f4f4f0');box('Post foot',-L/2,.1,z,.24,.2,.24,base)
for z in (-.75,.75):box('Beam',0,2.72,z,L,.14,.12,'f4f4f0')
part('Roof',[(-L/2,2.8,1.15),(L/2,2.8,1.15),(L/2,3.2,0),(-L/2,3.2,0)],[(0,1,2,3),(3,2,1,0)],roof);part('Roof',[(-L/2,3.2,0),(L/2,3.2,0),(L/2,2.8,-1.15),(-L/2,2.8,-1.15)],[(0,1,2,3),(3,2,1,0)],roof2)
beam('Ridge',(-L/2,3.22,0),(L/2,3.22,0),.1,roof2);box('Slab',0,.03,0,L,.06,1.9,'d8d2c4')
export('yard-walkway',154)
save('schoolyard')
