"""BAR Giko, both floors: black tops on green cast brackets, red stools, wall niches.
Counters are modelled in room coordinates, see src/origin-bars.js for the grid.
Blender -b --factory-startup --python tools/blender/gikobar.py"""
from pathlib import Path
exec((Path(__file__).parent/'barware.py').read_text(encoding='utf-8'))
black,edge,joint='1c1c1f','2e2e33','0c0c0e'
green,light,shade='2f9a66','62c795','1f6b47'
red,red2,steel='d3151a','8f0c10','c9ccd0'


def bracket(x, z, yaw, h):
    """Cast S-shaped leg. Its foot and head reach towards the guest (+Z before yaw)."""
    s=h/.98
    path=[(.4,.97),(.24,.93),(.13,.8),(.08,.6),(.1,.38),(.18,.2),(.3,.1),(.44,.06)]
    with Placed(x,0,z,yaw):
        for a,b in zip(path,path[1:]):
            dz,dy=b[0]-a[0],(b[1]-a[1])*s
            n=(dz*dz+dy*dy)**.5
            oz,oy=-dy/n*.055,dz/n*.055
            pts=[(-a[0]-oz,a[1]*s+oy),(-b[0]-oz,b[1]*s+oy),(-b[0]+oz,b[1]*s-oy),(-a[0]+oz,a[1]*s-oy)]
            m=extrude('Bracket',pts if 0 else pts[::-1],0,.11,light)
            m.data.transform(Matrix.Rotation(pi/2,4,'Z'))
        box('Bracket foot',0,.03,.42,.13,.06,.16,light)


def sheen(x, z, w, d, y):
    gloss(x,y-.001,z,w,d,black,'43434b')


def top(corners, h=1.0):
    slab('Top',outline(corners),h,.075,black)


def body(x, z, w, d, h=1.0):
    box('Panel',x,h/2,z,w,h,d,green)
    box('Panel foot',x,.05,z,w+.02,.1,d+.02,shade)


D=.86
# --- upper floor. Column pitch .95, row pitch 1.125.
begin('Nook counter')
top([(-5.655,2.117,.5),(-3.8,2.117),(-3.8,1.257),(-4.795,1.257),(-4.795,-4.63),(-3.8,-4.63),(-3.8,-5.49),(-5.655,-5.49,.5)])
body(-5.02,-1.69,.08,6.6);body(-4.4,1.45,1.3,.08);body(-4.4,-4.83,1.3,.08)
rows=[-5.0625+i*1.125 for i in range(7)]
for z in rows[1:-1]:sheen(-5.225,z,D,1.06,1.076)
for x,z in ((-5.2,rows[0]),(-5.2,rows[-1]),(-4.22,rows[0]),(-4.22,rows[-1])):sheen(x,z,.9,.8,1.076)
for z in [(a+b)/2 for a,b in zip(rows,rows[1:])]:
    box('Joint',-5.225,1.081,z,D-.02,.006,.018,joint);bracket(-5.06,z,-pi/2,1.0)
for x in (-4.72,-3.98):
    bracket(x,1.49,0,1.0);bracket(x,-4.87,pi,1.0)
box('Staff shelf',-4.9,.62,-1.69,.24,.04,5.6,steel)
export('gikobar-nook',0)

begin('Long counter')
top([(-2.85,2.117),(1.9,2.117),(1.9,1.257),(-2.85,1.257)])
body(-.475,1.45,4.7,.08)
for i in range(5):sheen(-2.375+i*.95,1.687,.9,D,1.076)
for i in range(4):box('Joint',-1.9+i*.95,1.081,1.687,.018,.006,D-.02,joint)
for i in range(6):bracket(-2.78+i*.922,1.49,0,1.0)
box('Staff shelf',-.475,.62,1.32,4.2,.04,.2,steel)
export('gikobar-long',12)

begin('Return counter')
top([(2.85,2.117),(8.505,2.117,.5),(8.505,.02),(7.645,.02),(7.645,1.257),(2.85,1.257)])
body(5.45,1.45,5.1,.08);body(7.98,.72,.08,1.4)
for i in range(5):sheen(3.325+i*.95,1.687,.9,D,1.076)
sheen(8.04,1.66,.8,.8,1.076);sheen(8.075,.6,D,1.0,1.076)
for i in range(5):box('Joint',3.8+i*.95,1.081,1.687,.018,.006,D-.02,joint);bracket(3.8+i*.95-.45,1.49,0,1.0)
bracket(7.62,1.49,0,1.0);bracket(8.02,.95,pi/2,1.0)
export('gikobar-return',22)

# --- lower floor. Column pitch 1.3, row pitch 1.125.
begin('Annex counter')
top([(2.6,-6.88),(8.88,-6.88,.5),(8.88,-8.98),(8.02,-8.98),(8.02,-7.74),(2.6,-7.74)])
body(5.5,-7.55,5.7,.08);body(8.35,-8.3,.08,1.36)
for i in range(4):sheen(3.25+i*1.3,-7.31,1.24,D,1.076)
sheen(8.44,-7.32,.8,.8,1.076);sheen(8.45,-8.4,D,1.0,1.076)
for i in range(4):box('Joint',3.9+i*1.3,1.081,-7.31,.018,.006,D-.02,joint)
for i in range(5):bracket(2.68+i*1.3,-7.51,0,1.0)
bracket(8.39,-8.1,pi/2,1.0)
export('gikobar-annex',36)

begin('Ring counter')
x0,x1,z0,z1=-7.75,-2.65,2.32,6.68
mid=(x0+x1)/2
top([(x0,z1,.75),(mid,z1),(mid,z1-D),(x0+D,z1-D),(x0+D,z0+D),(mid,z0+D),(mid,z0),(x0,z0,.75)])
top([(mid,z1),(x1,z1,.75),(x1,z0,.75),(mid,z0),(mid,z0+D),(x1-D,z0+D),(x1-D,z1-D),(mid,z1-D)])
for z in (z0+D-.18,z1-D+.18):body(mid,z,x1-x0-1.4,.08)
for x in (x0+D-.18,x1-D+.18):body(x,(z0+z1)/2,.08,z1-z0-1.4)
for i in range(3):
    for z in (z0+D/2,z1-D/2):sheen(mid-1.25+i*1.25,z,1.16,D,1.076)
for i in range(2):
    for x in (x0+D/2,x1-D/2):sheen(x,(z0+z1)/2-.65+i*1.3,D,1.16,1.076)
for x in (x0+.5,x1-.5):
    for z in (z0+.5,z1-.5):sheen(x,z,.8,.8,1.076)
for i in range(4):
    x=mid-1.72+i*1.147
    bracket(x,z1-D+.22,0,1.0);bracket(x,z0+D-.22,pi,1.0)
for i in range(3):
    z=(z0+z1)/2-1.25+i*1.25
    bracket(x0+D-.22,z,-pi/2,1.0);bracket(x1-D+.22,z,pi/2,1.0)
# Round bottle island for the staff in the middle of the ring.
cz=(z0+z1)/2
turn('Island',[(0,.62),(.08,.66),(.1,.5),(.78,.5),(.8,.66),(.88,.66),(.881,.004)],shade,mid,0,cz,24)
turn('Island tier',[(.88,.34),(1.2,.34),(1.21,.004)],green,mid,0,cz,20)
for i in range(12):
    a=i*tau/12
    bottle(mid+.5*sin(a),.881,cz+.5*cos(a),('c8232a','3f59d8','2c8a35')[i%3],'f3ead2','e8e4da')
for i in range(5):
    a=i*tau/5
    bottle(mid+.2*sin(a),1.21,cz+.2*cos(a),('c8232a','2536b8')[i%2],'f3ead2','e5b23a')
export('gikobar-ring',50)


def table(n, pitch=1.125):
    """n joined tops along Z. Guests sit on the +X and -X sides."""
    long=n*pitch
    slab('Table top',outline([(-.46,long/2),(.46,long/2),(.46,-long/2),(-.46,-long/2)]),.7,.075,black)
    box('Table lip',0,.69,0,.86,.05,long-.06,edge)
    for i in range(n):sheen(0,(i-(n-1)/2)*pitch,.9,pitch*.92,.776)
    for i in range(n-1):box('Joint',0,.781,(i-(n-2)/2)*pitch,.9,.006,.018,joint)
    for s in (-1,1):
        box('Table end',0,.36,s*(long/2-.12),.24,.68,.08,green)
        for t in (-1,1):bracket(t*-.04,s*(long/2-.12),t*pi/2,.7)
    box('Table spine',0,.4,0,.07,.5,long-.24,green)
for i,name in enumerate(('single','double','triple')):
    begin('Table '+name)
    table(i+1)
    export('gikobar-'+name,58+i*3)


def stool(h):
    turn('Base',[(0,.2),(.02,.2),(.045,.07)],'3a3a3e',n=16)
    turn('Base ring',[(.0,.25),(.02,.262),(.04,.25),(.03,.215)],steel,n=18)
    turn('Post',[(.04,.045),(h-.16,.045)],steel,n=10)
    turn('Seat side',[(h-.19,.24),(h-.17,.29),(h-.05,.295)],red2,n=20)
    turn('Chrome band',[(h-.12,.294),(h-.105,.302),(h-.09,.296)],steel,n=20)
    turn('Seat top',[(h-.05,.295),(h-.015,.265),(h,.1),(h-.003,.004)],red,n=20)
    turn('Seat sheen',[(h+.004,.16),(h+.007,.05),(h+.005,.003)],'ee4a42',n=14)
begin('Red bar stool')
stool(.74)
turn('Foot ring',[(.27,.19),(.285,.205),(.3,.19)],steel,n=16)
for i in range(3):beam('Ring arm',(0,.285,0),(.19*sin(i*tau/3),.285,.19*cos(i*tau/3)),.022,steel)
export('gikobar-barstool',70)
begin('Red low stool')
stool(.5)
export('gikobar-stool',71)

# Two openings, 3.9 wide in total height 1.7. Back at z=-.62, face at z=0.
begin('Wall niche')
W,H,DP=3.9,1.7,.62
box('Niche back',0,H/2,-DP+.02,W,H,.04,'8b8d92')
box('Niche middle',0,H/2,-DP/2,W,.1,DP,'d3d5d8')
box('Niche floor',0,-.03,-DP/2,W+.12,.06,DP,'dcdee0');box('Niche roof',0,H+.03,-DP/2,W+.12,.06,DP,'a5a8ad')
for s in (-1,1):box('Niche end',s*(W/2+.03),H/2,-DP/2,.06,H+.12,DP,'b9bbbf')
for y in (H/2-.07,H-.02):box('Niche lamp',0,y,-.12,W-.3,.025,.05,'glow_fff4d8')
for x0,y0,w,h in ((0,-.03,W+.12,.07),(0,H/2,W,.1),(0,H+.03,W+.12,.07)):box('Niche trim',x0,y0,.012,w,h,.03,'4b4d52')
for s in (-1,1):box('Niche trim',s*(W/2+.03),H/2,.012,.07,H+.12,.03,'4b4d52')
u,l=H/2+.05,0
for x,c in ((-1.6,'c8232a'),(-1.32,'e04a3e'),(-.92,'2536b8'),(-.64,'3f59d8'),(.1,'c8232a'),(.38,'8f1220')):bottle(x,u,-.3,c,'f3ead2','e8e4da')
for i in range(6):tumbler(.95+(i%3)*.24,u,-.42+(i//3)*.2)
for i,x in enumerate((-1.6,-1.28,-.7,-.38)):bottle(x,l,-.32,'a39a88','e6dfcf','c9ccd0','jar')
leaning(.95,.38,-.3,squid);box('Plate rest',.95,.035,-.12,.5,.07,.06,'4b4d52')
export('gikobar-niche',74)

# Steps going up behind an opening 1.1 wide. Opening plane z=0, stairs run to -Z.
begin('Stairwell')
W,H,DP=1.1,2.3,2.5
for i in range(8):
    y=.2*(i+1)
    box('Step',0,y/2,-.3-i*.28,W,y,.28,'c9cbce' if i%2 else 'bfc1c5');box('Step edge',0,y+.004,-.18-i*.28,W,.012,.05,light)
for s in (-1,1):
    box('Stair wall',s*(W/2+.03),1.9,-DP/2-.03,.06,3.8,DP,'85878c')
    beam('Hand rail',(s*.47,1.0,-.1),(s*.47,2.72,-2.4),.05,steel)
box('Stair back',0,1.9,-DP,W,3.8,.06,'5e6066');box('Stair light',0,3.0,-DP+.05,.8,.5,.02,'glow_fff0cc')
box('Stair ceiling',0,3.75,-DP/2-.03,W,.06,DP,'5e6066')
for s in (-1,1):box('Opening trim',s*(W/2+.03),H/2,.02,.09,H,.05,'4b4d52')
box('Opening trim',0,H+.03,.02,W+.24,.09,.05,'4b4d52')
export('gikobar-stairs',80)

# Door down to the lower floor, green with a round window. Faces +Z.
begin('Green door')
box('Frame',0,1.24,0,1.5,2.48,.12,'4b4d52');box('Leaf',0,1.18,.05,1.28,2.32,.07,green)
box('Upper panel',0,1.72,.09,1.02,.92,.02,shade);box('Lower panel',0,.62,.09,1.02,.84,.02,shade)
turn('Pane',[(0,.27),(.012,.004)],'glow_ffe9b8',n=22);upright([list(group.objects)[-1]],0,1.72,.1)
turn('Pane rim',[(0,.32),(.05,.32),(.05,.26),(0,.26)],steel,n=22);upright([list(group.objects)[-1]],0,1.72,.095)
beam('Pull',(.48,.95,.16),(.48,1.4,.16),.05,steel)
for y in (.98,1.37):beam('Pull arm',(.48,y,.08),(.48,y,.16),.035,steel)
export('gikobar-door',84)

begin('Hidden door')
box('Leaf',0,1.12,.02,1.12,2.24,.06,'8d98a6')
for x in (-.58,.58):box('Gap',x,1.12,.01,.05,2.3,.03,'3a3b40')
box('Gap',0,2.27,.01,1.2,.05,.03,'3a3b40');box('Pull',.42,1.05,.06,.05,.2,.03,'7d7f85')
face=[(-.2,1.5),(-.2,1.72),(-.12,1.64),(.12,1.64),(.2,1.72),(.2,1.5),(-.2,1.5)]
for a,b in zip(face,face[1:]):beam('Cat mark',(a[0],a[1],.055),(b[0],b[1],.055),.022,green)
for x in (-.08,.08):box('Cat eye',x,1.585,.055,.03,.04,.012,green)
export('gikobar-hidden',87)

# Pendant with an enamel shade, hangs from the origin.
begin('Pendant')
beam('Cord',(0,0,0),(0,-.66,0),.025,black)
turn('Shade',[(-.98,.36),(-.86,.3),(-.74,.12),(-.64,.06),(-.63,.004)],green,n=20)
turn('Shade rim',[(-1.0,.365),(-.975,.37),(-.95,.355)],steel,n=20)
turn('Shade inner',[(-.975,.004),(-.97,.34)],'glow_ffe6b0',n=20)
export('gikobar-pendant',90)

# Neon house sign, two lines of tube lettering on a black plate. Faces +Z.
begin('House neon')
extrude('Plate',rounded(2.3,1.24,.16),.03,.06,'17171a')
extrude('Plate line',rounded(2.18,1.12,.13),.063,.01,'glow_1f8f5c');extrude('Plate face',rounded(2.1,1.04,.11),.07,.012,'1d1d20')
lettering('BAR',0,.24,.11,.5,.05,'glow_ff4a44',0,1.1)
lettering('ギコ',0,-.25,.11,.56,.05,'glow_7dffbe',0,1.05)
export('gikobar-neon',93)
save('gikobar')
