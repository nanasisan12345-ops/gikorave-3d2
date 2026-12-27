"""The hackers' den after dark, and what lies below it: the case that moves, servers, cables,
the lounger, the fridge, the stair, the chest and the great computer in the cellar.
Backs stand at z=0, everything faces +Z. The rest of the room is in hacker.py.
Blender -b --factory-startup --python tools/blender/hackerden.py"""
from pathlib import Path
exec((Path(__file__).parent/'seating.py').read_text(encoding='utf-8'))
steel,steel2,black,black2,black3='6e6a80','555166','17171c','22222a','2f2f3a'
wood,wood2,wood3='9a5a2c','7c431f','5d3016'
cable,cable2='121216','1d1d24'


def hang(a, b, sag, t, c, n=8, out=0):
    """A cable between two points, sinking in the middle."""
    pts=[]
    for i in range(n+1):
        u=i/n;s=4*u*(1-u)
        pts.append((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-sag*s,a[2]+(b[2]-a[2])*u+out*s))
    for p,q in zip(pts,pts[1:]):beam('Cable',p,q,t,c)


def coil(x, z, r, turns=3, t=.045, c=cable, n=12, y=.03):
    for k in range(turns):
        pts=[(x+(r-.04*k)*cos(i*tau/n+k)*(1+.1*sin(3*i+k)),y+.035*k+.012*(i%3),z+(r-.05*k)*.72*sin(i*tau/n+k)) for i in range(n)]
        for p,q in zip(pts,pts[1:]+pts[:1]):beam('Coil',p,q,t,c)


def book(x, y, z, w, h, d, c, band=None):
    box('Book',x,y+h/2,z,w,h,d,c)
    if band:box('Book band',x,y+h*.74,z+d/2+.004,w*.98,.035,.008,band)
    box('Pages',x,y+h+.001,z-.01,w*.72,.004,d*.9,'e9e2cc')


def plush(x, y, z, yaw, lying):
    with Placed(x,y,z,yaw):
        before=set(group.objects);w='f7f5f0'
        turn('Body',[(0,.1),(.05,.14),(.17,.12),(.24,.06)],w,n=12);turn('Head',[(.2,.07),(.25,.13),(.33,.15),(.42,.1),(.45,.004)],w,n=12)
        for s in (-1,1):
            extrude('Ear',[(s*.085-.045,.39),(s*.085+.045,.39),(s*.1,.51)],0,.05,w);beam('Arm',(s*.11,.17,.03),(s*.2,.1 if s>0 else .24,.08),.055,w)
            beam('Foot',(s*.07,.03,.06),(s*.12,.03,.2),.065,w);beam('Shut eye',(s*.035,.34,.14),(s*.085,.325,.13),.013,'1d1512')
        turn('Mouth',[(-.02,.004),(0,.028),(.004,.004)],'d9486a',0,.28,.142,8)
        for o in [v for v in group.objects if v not in before]:
            o.data.transform(o.matrix_basis);o.matrix_basis=Matrix()
            if lying:o.data.transform(Matrix.Rotation(pi/2-.12,4,'Y'));o.data.transform(Matrix.Translation((0,0,.12)))


def spray(x, y, z, r=.13, c='4f8f4a', c2='3a7340'):
    turn('Pot',[(0,r*.62),(r*1.2,r*.86),(r*1.25,r*.7)],'e7e2ea',x,y,z,10)
    for i in range(9):
        a=i*2.4;h=r*(2.6+.9*(i%3));beam('Leaf',(x,y+r,z),(x+r*1.5*sin(a),y+h,z+r*1.2*cos(a)),r*.24,(c,c2)[i%2])

# ---------------------------------------------------------------- the case
begin('Moving case')
W,H,D=2.0,1.5,.62
box('Tall back',0,1.08,.025,W,2.16,.05,wood2)
for i in range(6):box('Back board',-.835+i*.334,1.8,.056,.31,.62,.012,(wood,'8f5228')[i%2])
for s in (-1,1):box('Case side',s*(W/2-.035),H/2,D/2,.07,H,D,wood);box('Side face',s*(W/2-.035),H/2,D+.004,.07,H,.01,'ad6a36')
for y in (.05,.78,H-.035):box('Case shelf',0,y,D/2,W,.07,D,wood);box('Shelf face',0,y,D+.004,W,.07,.01,'ad6a36')
# On the lower shelf: files, a stack of game boxes and a basket of adapters.
for i,(c,h) in enumerate((('3f6b4a',.5),('d9a13a',.54),('2f5d8a',.48),('8f2a22',.56),('4b3f87',.46),('c9b48a',.52))):book(-.86+i*.105,.085,.32,.09,h,.36,c,('e9e2cc',None)[i%2])
for i,(c,w) in enumerate((('2f62c8',.42),('d9486a',.38),('26262f',.4))):box('Game box',.12,.145+i*.12,.34,w,.115,.4,c);box('Game title',.12,.145+i*.12,.544,w*.62,.05,.006,'f1ede0')
box('Basket',.66,.22,.34,.44,.26,.4,'3a3744')
for i in range(5):box('Adapter',.54+i*.06,.36+.02*(i%2),.3+.05*(i%3),.07,.09,.1,(black3,'8d9198')[i%2])
hang((.5,.36,.5),(.8,.36,.5),.2,.02,cable,6,.03)
# On the upper shelf: radio, plant and a row of manuals with one place left free.
box('Old radio',-.68,.95,.34,.44,.26,.24,'7c8c98');box('Radio dial',-.6,.97,.465,.2,.1,.008,'glow_ffcf7a');turn('Radio knob',[(0,.035),(.03,.03),(.031,.004)],black,n=10);upright([list(group.objects)[-1]],-.8,.97,.46);beam('Aerial',(-.86,1.08,.3),(-.62,1.42,.24),.014,'c9ccd0')
spray(-.24,.815,.36,.12)
row=(('1f7a8a',.48),('c9602a',.52),('5a5c62',.46),('e0c04a',.5),None,('6a3f8a',.51),('2f6b52',.47),('b03a4a',.5))
for i,b in enumerate(row):
    if b:book(.08+i*.115,.815,.34,.1,b[1],.36,b[0],('f1ede0','e0c04a',None)[i%3])
# On top and pinned to the back: cats, a globe of wire, notes.
plush(-.46,H,.3,.2,True);plush(.08,H,.32,-.12,False);spray(.72,H,.28,.12,'5aa05a','3f7f48')
for x,y,w,h,c,r in ((-.78,1.88,.2,.26,'e9e2cc',.06),(-.5,1.94,.16,.16,'e8c84a',-.1),(.44,1.9,.22,.16,'9fd8b4',.05),(.86,1.96,.15,.15,'e8c84a',.12),(-.16,2.0,.18,.13,'e6a8c8',-.05)):
    o=box('Note',0,0,0,w,h,.008,c);o.data.transform(Matrix.Rotation(r,4,'Y'));o.location=(x,-.07,y)
    box('Pin',x,y+h*.38,.078,.03,.03,.012,'d9302a')
for s in (-1,1):box('Runner',s*.8,.012,.3,.3,.024,.5,black)
export('hacker-case',0)

# The book with no dust on it. It turns about its lower front edge.
begin('Tome')
book(0,0,-.18,.1,.53,.36,'8c1f2c','e0b03a');box('Tome band',0,.1,.004,.098,.03,.008,'e0b03a');box('Tome mark',0,.27,.005,.05,.09,.008,'e0b03a')
export('hacker-tome',2)

# ---------------------------------------------------------------- servers
def rack(x, W=.96, H=2.1, D=.82, seed=0, units=4):
    box('Cabinet',x,H/2,D/2,W,H,D,black);box('Cabinet cap',x,H+.02,D/2,W+.04,.05,D+.04,black3);box('Plinth',x,.05,D/2,W+.03,.1,D+.03,'0f0f13')
    for s in (-1,1):box('Rail',x+s*(W/2-.05),H/2,D+.012,.05,H-.14,.03,black3)
    u=(H-.3)/units
    for i in range(units):
        y=.2+u*(i+.5);box('Unit',x,y,D+.012,W-.16,u-.05,.03,black2)
        for j in range(3):box('Slot',x,y+u*.28-j*u*.22,D+.03,W-.24,.03,.008,'3b3b48')
        for j in range(8):
            k=(i*7+j*5+seed)%11
            if k<8:box('Lamp',x-W*.33+j*W*.095,y+u*.28-(j%2)*u*.22,D+.036,.028,.024,.008,('glow_49f08a','glow_49f08a','glow_7dffb4','glow_ff5a4a','glow_49f08a','glow_ffb648','glow_49f08a','glow_58a8ff')[k])
        box('Status bar',x-W*.18,y-u*.3,D+.034,W*.3,.03,.008,('glow_6fd3ff','glow_b07aff')[(i+seed)%2]);turn('Fan',[(0,.05),(.008,.046),(.009,.004)],'0c0c10',n=10);upright([list(group.objects)[-1]],x+W*.27,y-u*.28,D+.03)
begin('Server')
rack(0)
for i in range(4):hang((-.3+i*.18,2.12,.2),(-.24+i*.15,3.3,.06),-.02,.035,(cable,cable2)[i%2],4,.05)
export('hacker-server',4)

begin('Mainframe')
for i,x in enumerate((-1.56,-.52,.52,1.56)):
    rack(x,1.0,2.2,.8,i*3,3)
# Two reels of tape and a green tube between the cabinets' doors.
for x in (-.74,-.3):
    turn('Reel',[(0,.19),(.02,.19),(.021,.17),(.022,.05),(.05,.045),(.051,.004)],'c9ccd6',n=20);upright([list(group.objects)[-1]],x,1.78,.86)
    for i in range(3):a=i*tau/3;box('Reel hole',x+.1*cos(a),1.78+.1*sin(a),.886,.06,.06,.004,black)
box('Tube frame',.52,1.72,.86,.74,.56,.08,black3);box('Tube face',.52,1.72,.904,.62,.44,.008,'glow_0d2a1c')
for i,w in enumerate((.4,.26,.46,.34,.2)):box('Tube line',.26+w/2,1.86-i*.07,.91,w,.022,.004,'glow_49f08a')
box('Key shelf',0,.98,1.02,2.0,.05,.42,black3)
for r in range(4):
    for c in range(14):box('Key',-.62+c*.095,1.02,.9+r*.075,.075,.03,.055,('d8d3c4','b9b4a6')[r==3])
for i in range(4):box('Switch',.84,1.02,.9+i*.07,.06,.05,.03,('d9302a','e0b03a','49c87a','2f62c8')[i])
for i in range(7):hang((-1.9+i*.62,2.24,.3),(-1.6+i*.62,2.24,.3),-.18,.04,(cable,cable2)[i%2],6)
export('hacker-mainframe',7)

# ---------------------------------------------------------------- cables
begin('Wires')
for i,(s,t,c) in enumerate(((.18,.045,cable),(.24,.04,cable2),(.3,.045,cable),(.36,.035,cable2),(.14,.03,cable))):hang((-1.7,-.02*i,.05+.012*i),(1.7,-.02*i,.05+.012*i),s,t,c,10,.02)
box('Clip',-1.7,-.05,.05,.07,.16,.1,'8d9198')
export('hacker-wires',11)
begin('Drop')
for i in range(5):
    x=-.12+i*.06;hang((x,3.2,.05),(x*.7+.03*sin(i),.05,.07),0,.04,(cable,cable2)[i%2],7,.03+.02*(i%3))
for y in (2.5,1.5,.6):box('Clip',0,y,.08,.36,.06,.07,'8d9198')
coil(.1,.52,.42)
export('hacker-drop',14)
begin('Coil')
coil(0,0,.36,4)
export('hacker-coil',15.4)

# ---------------------------------------------------------------- to sit and to keep cool
begin('Lounger')
hide,hide2,plum,plum2='9a5a34','7f4526','5b3f86','6d4f9c'
side=lambda name,pts,x0,x1,c:part(name,[(x,y,z) for x in (x0,x1) for z,y in pts],[tuple(range(len(pts))),tuple(range(2*len(pts)-1,len(pts)-1,-1))]+[(i,i+len(pts),(i+1)%len(pts)+len(pts),(i+1)%len(pts)) for i in range(len(pts))],c)
side('Cushion',[(-.1,.03),(-.1,.2),(.1,.24),(.75,.25),(.86,.2),(.88,.08),(.84,.03)],-.52,.52,hide)
side('Back rest',[(-.06,.12),(-.42,.86),(-.36,.96),(-.22,.96),(.12,.28),(.1,.18)],-.5,.5,hide);side('Back seam',[(-.03,.24),(-.33,.86),(-.31,.87),(0,.26)],-.36,.36,hide2)
for s in (-1,1):side('Side roll',[(-.1,.05),(-.1,.26),(.8,.3),(.86,.22),(.84,.05)],*sorted((s*.5,s*.6)),hide2)
n=7;pts=[];fs=[]
for j in range(n+1):
    for i in range(n+1):
        u,v=i/n,j/n;e=min(u,1-u,v,1-v)
        pts.append((-.5+1.06*u+.04*sin(5*v),.29+.13*min(1,e*5)+.05*sin(7*u+4*v),.12+.82*v+.03*sin(6*u)))
for j in range(n):
    for i in range(n):a=j*(n+1)+i;fs.append((a,a+n+1,a+n+2,a+1))
part('Blanket',pts,[f for k,f in enumerate(fs) if (k%7+k//7)%3],plum);part('Blanket fold',pts,[f for k,f in enumerate(fs) if not (k%7+k//7)%3],plum2)
rim=[j for j in range(n+1)]+[(n+1)*k+n for k in range(1,n+1)]+[(n+1)*n+k for k in range(n-1,-1,-1)]+[(n+1)*k for k in range(n-1,0,-1)]
low=[(pts[k][0]*1.03,.05,pts[k][2]+(.03 if pts[k][2]>.5 else 0)) for k in rim];m=len(rim)
part('Blanket side',[pts[k] for k in rim]+low,[(i,(i+1)%m,(i+1)%m+m,i+m) for i in range(m)],plum)
o=box('Small pillow',0,0,0,.5,.13,.32,'c9a9cf');o.data.transform(Matrix.Rotation(-.9,4,'X'));o.location=(-.05,.0,.55)
export('hacker-lounger',17.4)

begin('Fridge')
box('Fridge',0,.5,.4,.8,.94,.78,'b9b4cc');box('Fridge door',0,.5,.815,.78,.9,.05,'cbc6dc');box('Fridge foot',0,.03,.4,.72,.06,.7,black)
box('Freezer line',0,.72,.843,.78,.016,.006,'8d88a4');box('Handle',.31,.52,.865,.05,.3,.04,'e0b03a');box('Fridge top',0,.98,.42,.82,.03,.82,'d6d2e4')
o=box('Sticker',0,0,0,.3,.13,.006,'f1ede0');o.data.transform(Matrix.Rotation(-.14,4,'Y'));o.location=(-.14,-.846,.5)
o=box('Sticker',0,0,0,.16,.16,.006,'26263a');o.data.transform(Matrix.Rotation(.78,4,'Y'));o.location=(-.05,-.848,.3);box('Magnet',-.26,.86,.848,.06,.06,.012,'d9302a');box('Memo',-.2,.82,.844,.16,.12,.004,'e8c84a')
for x,z,c,c2 in ((-.22,.42,'2f9a6a','c93f8f'),(.02,.3,'2f9a6a','c93f8f'),(.12,.56,'2f62c8','e6eef6')):
    turn('Can',[(.995,.07),(1.01,.086),(1.22,.086),(1.25,.068),(1.251,.004)],c,x,0,z,14);turn('Can band',[(1.05,.088),(1.14,.088)],c2,x,0,z,14);turn('Can lid',[(1.25,.066),(1.256,.056),(1.257,.004)],'c9ccd0',x,0,z,12)
export('hacker-fridge',19)

begin('Curtain')
box('Night',0,0,.012,2.3,1.5,.02,'07070c');box('Rod',0,.84,.13,2.7,.045,.045,black3)
for s in (-1,1):turn('Rod end',[(0,.05),(.05,.05),(.051,.004)],black3,s*1.36,.82,.13,8)
for s,a,b in ((-1,-1.26,-.16),(1,.2,1.26)):
    n=round((b-a)/.105)
    for i in range(n):
        x=a+(i+.5)*(b-a)/n;z=.08+.045*(i%2);box('Fold',x,-.02+.012*sin(i*3),z,(b-a)/n+.03,1.68+.02*sin(i*2),.05,('3d3854','322d47')[i%2])
for x in (-.03,.08):box('Far lamp',x,-.2+x,.026,.03,.03,.004,'glow_ffd27a')
box('Mullion',.02,0,.03,.04,1.5,.02,black3)
export('hacker-curtain',21.6)

begin('Cartons')
def carton(x,y,z,w,h,d,yaw,c='9c6a48'):
    with Placed(x,y,z,yaw):
        box('Carton',0,h/2,0,w,h,d,c);box('Carton tape',0,h+.003,0,.09,.006,d+.004,'c79f78');box('Tape end',0,h-.08,d/2+.003,.09,.16,.006,'c79f78');box('Label',-w*.2,h*.45,d/2+.004,w*.3,h*.22,.006,'f1ede0')
        for i in range(2):box('Label line',-w*.2,h*.48-i*.05,d/2+.008,w*.2,.014,.004,'5a5c62')
        for s in (-1,1):box('Flap',s*w*.25,h+.002,0,w*.46,.004,d,'a87652')
carton(-.42,0,.36,.7,.52,.6,.1);carton(.38,0,.38,.78,.6,.66,-.06,'946241');carton(.3,.6,.36,.66,.5,.56,.14)
export('hacker-cartons',24.2)

begin('Whiteboard')
W,H=2.0,1.24
box('Board',0,0,.03,W,H,.03,'cfd0dc')
for s in (-1,1):box('Rim',0,s*(H/2+.02),.035,W+.08,.05,.06,wood);box('Rim',s*(W/2+.02),0,.035,.05,H+.04,.06,wood)
box('Pen tray',0,-H/2-.05,.09,W*.9,.03,.12,wood)
for x,c in ((.2,'26262a'),(.36,'5b3fd0'),(-.1,'d9302a')):beam('Pen',(x,-H/2-.02,.1),(x+.13,-H/2-.02,.1),.03,c)
box('Eraser',.72,-H/2-.01,.1,.18,.05,.07,black3)
export('hacker-board',26.8)

# What lies about on the low table: tool box, books, boards, a handful of parts.
begin('Bits')
box('Tool box',.22,.14,-1.0,.36,.24,.24,black2);box('Tool lid',.22,.27,-1.0,.38,.04,.26,black3);box('Tool lock',.22,.2,-.875,.07,.07,.01,'e0b03a');beam('Tool grip',(.12,.34,-1.0),(.32,.34,-1.0),.03,'8d9198')
for s in (-1,1):beam('Grip post',(.22+s*.1,.29,-1.0),(.22+s*.1,.34,-1.0),.025,'8d9198')
for i,c in enumerate(('6a6f86','8d92a8','565b72')):box('Case stack',-.34,.04+i*.07,-1.05,.42-.02*i,.062,.3,c)
for x,z,w,d in ((.26,-.25,.2,.14),(.05,-.02,.16,.1),(.32,.02,.12,.1)):
    box('Loose board',x,.012,z,w,.02,d,'1f6a4a');box('Loose chip',x,.03,z,w*.4,.02,d*.5,black);box('Loose pins',x+w*.32,.028,z,w*.12,.016,d*.8,'c9a24a')
for i in range(12):a=i*2.4;r=.05+.018*i;box('Screw',.12+r*cos(a),.008,-.42+r*.7*sin(a),.02,.014,.02,('8d9198',black3)[i%2])
beam('Iron',(-.02,.03,.24),(.22,.03,.3),.03,'d9602a');beam('Iron tip',(.22,.03,.3),(.34,.03,.33),.014,'c9ccd0');hang((-.02,.03,.24),(-.34,.02,.5),-.0,.018,cable,6,.08)
export('hacker-bits',29)

# ---------------------------------------------------------------- the stair, nine steps
run,rise,steps,half_w=.38,.19,9,.7
stone,stone2,brick='5a5668','4a4658','3a3548'
def flight(sign):
    """z runs back from 0. sign -1: down from the den, 1: up from the cellar."""
    long=run*steps
    for i in range(steps):
        z=-(i+.5)*run;top=sign*rise*(i+1 if sign>0 else i)-(rise if sign<0 else 0)
        box('Step',0,top-.09,z,half_w*2,.18,run+.01,stone if i%2 else '625e72')
        box('Nosing',0,top-.012,z+run/2-.03,half_w*2,.028,.05,'8a86a0')
    end=sign*steps*rise;lo,hi=min(0,end),max(0,end)
    box('Landing',0,end-.06,-long-.7,half_w*2,.12,1.42,stone2)
    slope=2.05
    for s in (-1,1):
        x=s*half_w
        # One wall following the slope, with a rail and a strip of light on it.
        pts=[(0,-.2),(0,slope),(-long,end+slope),(-long-1.4,end+slope),(-long-1.4,end-.2),(-long,end-.2)]
        v=[(x,y,z) for z,y in pts];part('Stair wall',v,[tuple(range(5,-1,-1)) if s<0 else tuple(range(6))],brick if s<0 else '342f42')
        beam('Hand rail',(x-s*.06,.86,-.05),(x-s*.06,end+.86,-long),.045,'8d9198')
        beam('Strip',(x-s*.02,.1,-.05),(x-s*.02,end+.1,-long),.03,('glow_49f08a','glow_a765ff')[s>0])
    part('Stair roof',[(-half_w,slope,0),(half_w,slope,0),(half_w,end+slope,-long),(-half_w,end+slope,-long),(half_w,end+slope,-long-1.4),(-half_w,end+slope,-long-1.4)],[(0,3,2,1),(3,5,4,2)],'2a2636')
    part('Stair end',[(-half_w,end-.1,-long-1.4),(half_w,end-.1,-long-1.4),(half_w,end+slope,-long-1.4),(-half_w,end+slope,-long-1.4)],[(0,1,2,3)],'1b2a26' if sign<0 else '2a2636')
    box('Far light',0,end+(1.2 if sign<0 else 1.8),-long-1.36,.5,.05,.03,'glow_7dffb4')
    for i in range(3):hang((-half_w+.05,slope-.08-.04*i+0,-.02),(-half_w+.05,end+slope-.08-.04*i,-long),.02,.03,cable,8)
begin('Stair down');flight(-1);export('hacker-stairdown',31.5)
begin('Stair up');flight(1);export('hacker-stairup',34)

# ---------------------------------------------------------------- in the cellar
oak,oak2,gold,gold2='7a4524','5f3319','e0a83a','b57a1e'
begin('Chest')
box('Chest',0,.27,.32,.98,.5,.62,oak);box('Chest foot',0,.03,.32,1.02,.06,.66,oak2)
for i in range(3):box('Chest board',0,.12+i*.15,.634,.94,.012,.008,oak2)
for x in (-.42,0,.42):box('Chest band',x,.27,.32,.08,.52,.64,gold);box('Chest band shade',x+.045,.27,.642,.01,.5,.004,gold2)
for s in (-1,1):box('Chest corner',s*.47,.06,.62,.08,.1,.06,gold2)
box('Lock',0,.44,.655,.17,.17,.05,gold);box('Keyhole',0,.43,.684,.03,.07,.006,black)
box('Inside',0,.5,.32,.86,.03,.5,'1a0f0a')
for i in range(26):
    a=i*2.4;r=.055*i**.5;turn('Coin',[(0,.055),(.014,.055),(.015,.004)],('ffd257','f0b53a','ffe08a')[i%3],.36*cos(a)*r/.28,.51+.05*(1-r/.28)+.006*(i%4),.32+.2*sin(a)*r/.28,10)
export('hacker-chest',37)
# The lid turns about its rear edge, which lies at the origin.
begin('Lid')
n=8;v=[];
for x in (-.49,.49):
    for i in range(n+1):a=pi*i/n;v.append((x,.24*sin(a),.31-.31*cos(a)))
m=n+1;part('Lid',v,[tuple(range(m-1,-1,-1)),tuple(range(m,2*m))]+[(i,i+1,i+1+m,i+m) for i in range(n)]+[(0,m,2*m-1,m-1)],oak)
for x in (-.42,0,.42):
    v=[]
    for u in (x-.04,x+.04):
        for i in range(n+1):a=pi*i/n;v.append((u,.255*sin(a),.31-.325*cos(a)))
    part('Lid band',v,[tuple(range(m-1,-1,-1)),tuple(range(m,2*m))]+[(i,i+1,i+1+m,i+m) for i in range(n)],gold)
box('Hasp',0,-.02,.645,.11,.16,.03,gold2)
export('hacker-lid',38.4)

begin('Memo desk')
box('Desk top',0,.74,.34,1.5,.06,.68,wood);box('Desk lip',0,.7,.67,1.46,.05,.02,wood3)
for s in (-1,1):
    for z in (.06,.62):box('Desk leg',s*.7,.36,z,.07,.72,.07,wood2)
box('Drawer',.36,.62,.36,.6,.16,.6,wood2);box('Drawer pull',.36,.62,.67,.16,.03,.02,gold)
beam('Lamp foot',(-.58,.77,.2),(-.62,1.2,.2),.03,black3);beam('Lamp arm',(-.62,1.2,.2),(-.36,1.42,.3),.03,black3);turn('Lamp shade',[(0,.15),(.12,.05),(.13,.004)],'2f6b52',-.32,1.32,.32,14);turn('Lamp bulb',[(-.02,.05),(.02,.05),(.021,.004)],'glow_ffe6a8',-.32,1.33,.32,10);turn('Lamp base',[(0,.13),(.03,.12),(.031,.004)],black3,-.58,.77,.2,14)
for x,z,yaw,c in ((-.1,.4,.1,'f1ede0'),(.1,.32,-.2,'e9e2cc'),(.02,.48,.35,'f7f2e2')):
    with Placed(x,.772,z,yaw):
        box('Sheet',0,.004,0,.3,.006,.38,c)
        for i in range(6):box('Writing',-.02,.009,-.13+i*.045,.2-.03*(i%3),.002,.012,'5a5c62')
box('Ink',.44,.81,.2,.09,.08,.09,'26263a');beam('Quill',(.44,.85,.2),(.56,1.06,.12),.02,'e6eef6')
for i,c in enumerate(('6a3f8a','2f6b52','8c1f2c')):box('Old book',.52,.8+i*.06,.46,.3-.02*i,.056,.22,c)
export('hacker-memodesk',40)

# A cartridge under a dome of glass, on a post with a brass plate.
begin('Stand')
turn('Stand',[(0,.3),(.08,.3),(.1,.2),(.72,.17),(.78,.28),(.84,.3),(.86,.29),(.861,.004)],'3a3548',n=16);turn('Stand ring',[(.861,.27),(.875,.27),(.876,.24)],gold,n=18);box('Plate',0,.5,.2,.2,.09,.02,gold)
export('hacker-stand',42)

# The cartridge itself: grey case, coloured label, contacts below. .3 wide.
begin('Cartridge')
box('Case',0,.14,0,.3,.24,.05,'6f7482');box('Case ridge',0,.255,0,.24,.03,.052,'878c9a');box('Case foot',0,.012,0,.22,.024,.036,'c9a24a')
for i in range(3):box('Grip',-.132,.1+i*.05,.0,.012,.02,.054,'565b68');box('Grip',.132,.1+i*.05,.0,.012,.02,.054,'565b68')
box('Label',0,.135,.026,.22,.16,.006,TINT);box('Label back',0,.135,-.026,.22,.16,.006,TINT);box('Label strip',0,.196,.031,.22,.03,.004,'f7f2e2')
export('hacker-cart',43.4)

begin('Pipes')
for i,(y,z,r,c) in enumerate(((0,.12,.07,'6d5a7c'),(-.2,.1,.05,'8a5a3c'),(-.34,.09,.035,'4f7a6c'))):
    o=turn('Pipe',[(-1.9,r),(1.9,r)],c,n=10);o.data.transform(Matrix.Rotation(pi/2,4,'Y'));o.location=(0,-z,y)
    for x in (-1.5,0,1.5):box('Pipe clamp',x,y,z,.08,r*2.3,r*2.3,'8d9198')
export('hacker-pipes',45.6)
save('hackerden')
