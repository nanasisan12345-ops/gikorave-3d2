"""Festival stalls beside the shrine, by day and by night.
Blender -b --factory-startup --python tools/blender/matsuri.py
Counters face +Z. One bay is 2.66 m wide, the table 0.8 m deep and high."""
from pathlib import Path
from random import Random
exec((Path(__file__).parent/'garden.py').read_text(encoding='utf-8'))
W=2.66;TOP=.8
pipe,pipe2='a08650','8a7040'
steel,steel2,iron,iron2='a9adb0','7d8186','2f3135','45484d'
wood,wood2='7a5630','5f4226'


def shape(name,pts,x,y,z,s,d,paint,a=0):
    """Flat relief on a counter front."""
    c,q=cos(a),sin(a)
    return extrude(name,[(x+s*(u*c-v*q),y+s*(u*q+v*c)) for u,v in pts],z,d,paint)


def can(name,x,y,z,r,h,paint,inside='202225',n=12):
    turn(name,[(0,r),(h,r),(h+.004,r*.88),(h*.55,r*.86),(h*.55-.002,.003)],paint,x,y,z,n)
    if inside:turn(name+' content',[(h*.6,r*.86),(h*.602,.003)],inside,x,y,z,n)


def tub(x,z,r,h,body='b9bdc0'):
    turn('Tub',[(0,r*.94),(h,r),(h+.006,r*.95),(h-.05,r*.92),(h-.052,.004)],body,x,TOP,z,18)
    turn('Ice water',[(h-.045,r*.92),(h-.043,.004)],'9fd2dc',x,TOP,z,18)


def packs(x,z,cols,nx=3,s=.2):
    """Clear lunch boxes, stacked beside the griddle."""
    for i,c in enumerate(cols):
        a,b=x+(i%nx)*(s+.03),z-(i//nx)*(s+.02);box('Pack food',a,TOP+.05,b,s*.86,.08,s*.86,c);box('Pack lid',a,TOP+.1,b,s,.02,s,'e8ecec');box('Pack tray',a,TOP+.012,b,s,.024,s,'f4f4f0')


def squeeze(x,z,paint,cap):
    turn('Sauce',[(0,.045),(.15,.045),(.19,.02),(.27,.006)],paint,x,TOP,z,9);turn('Sauce cap',[(.18,.024),(.21,.018)],cap,x,TOP,z,9)


# ---------------------------------------------------------------- frame
begin('Stall frame')
H=2.5
for s in (-1,1):
    x=s*(W/2-.045)
    tube('Front pole',[(x,0,.5),(x,H,.5)],[.03,.03],pipe,8);tube('Back pole',[(x,0,-2.6),(x,H+.12,-2.6)],[.03,.03],pipe,8)
    tube('Side rail',[(x,H,.82),(x,H+.12,-2.64)],[.024,.024],pipe,6);tube('Side brace',[(x,1.62,-2.6),(x,H+.05,-1.8)],[.018,.018],pipe2,6)
    for z in (.5,-2.6):turn('Pole foot',[(0,.075),(.03,.07),(.035,.034)],steel2,x,0,z,10);turn('Clamp',[(-.05,.045),(.05,.045)],steel2,x,H-.04+(z<0)*.1,z,8)
for z,y in ((.82,H),(-.6,H+.06),(-2.64,H+.12)):tube('Cross rail',[(-W/2+.01,y,z),(W/2-.01,y,z)],[.024,.024],pipe,6)
box('Wind board',0,.42,-2.6,W-.16,.76,.035,'6d4a2c')
for y in (.12,.42,.72):box('Board rail',0,y,-2.572,W-.16,.05,.03,wood2)
# Knots that tie the cloth to the front rail.
for i in range(7):
    x=-1.2+i*.4;ball('Tie',x,H+.022,.82,.026,.034,.034,'f3efe2',7,5);beam('Tie end',(x,H+.02,.84),(x+.03,H-.08,.872),.012,'f3efe2')
export('fest-frame',0)

begin('Stall counter')
L=W-.16
box('Table top',0,TOP-.02,0,L,.04,.8,wood);box('Shelf',0,.2,-.02,L-.1,.03,.68,wood2)
for s in (-1,1):
    box('Side panel',s*(L/2-.02),.4,0,.04,.76,.76,wood)
    for z in (-.36,.36):box('Leg',s*(L/2-.03),.4,z,.055,.8,.055,steel2)
for y in (.05,.74):box('Front rail',0,y,.37,L,.05,.04,steel2)
export('fest-counter',5)

# ------------------------------------------------------------------ day
begin('Fried noodle griddle')
box('Griddle stand',-.35,TOP+.07,0,1.35,.14,.62,steel2);box('Griddle',-.35,TOP+.165,0,1.42,.05,.68,iron)
for s in (-1,1):box('Griddle lip',-.35,TOP+.2,s*.33,1.42,.05,.025,iron2);box('Griddle lip',-.35+s*.7,TOP+.2,0,.025,.05,.68,iron2)
r=Random(8);colors=('b9703a','a55c2c','c98748')
for i in range(64):
    a,d=r.uniform(0,tau),r.uniform(0,.25);x,z=-.45+cos(a)*d*1.7,sin(a)*d;l=r.uniform(.08,.2);b=r.uniform(0,tau);y=TOP+.2+.1*(1-d/.25)+r.uniform(0,.02)
    tube('Noodle',[(x-cos(b)*l,y-.02,z-sin(b)*l*.7),(x,y+.025,z),(x+cos(b)*l,y-.02,z+sin(b)*l*.7)],[.012]*3,colors[i%3],4)
turn('Noodle heap',[(0,.3),(.05,.24),(.09,.1),(.1,.004)],'9c5427',-.45,TOP+.19,0,12,1.5,.85)
for i in range(13):x,z=-.45+r.uniform(-.34,.34),r.uniform(-.18,.18);box('Cabbage',x,TOP+.27+r.uniform(0,.03),z,.055,.014,.04,('9cc45a','d9e2a0','e2543f')[i%3])
for x,a in ((.06,.24),(.16,.1)):beam('Spatula handle',(x,TOP+.25,.02),(x+a,TOP+.4,.3),.024,wood);box('Spatula',x-.03,TOP+.215,-.04,.1,.012,.12,steel)
packs(.62,.16,('7aa838','b5474a','d9b08a','a55c2c','b9703a','c9cdb0'));squeeze(.46,.3,'f0dba0','c33a2c')
export('fest-yakisoba',10)

begin('Lottery table')
with Placed(-.12,TOP,.08):
    box('Lottery box',0,.12,0,.42,.24,.36,'e8573f');box('Box band',0,.12,.183,.4,.17,.006,'f7f0e2');turn('Hand hole',[(.241,.12),(.243,.004)],'221512',n=16);turn('Hole rim',[(.236,.14),(.25,.14),(.25,.12)],'b8321f',n=16)
with Placed(.72,TOP,.06):
    box('Prize tray',0,.012,0,.66,.024,.46,steel)
    for s in (-1,1):box('Tray side',0,.07,s*.22,.66,.13,.02,'c7cbce');box('Tray side',s*.32,.07,0,.02,.13,.46,'c7cbce')
    for i in range(22):ball('Small prize',r.uniform(-.26,.26),.05+r.uniform(0,.05),r.uniform(-.16,.16),.04,.035,.04,('f05fa0','4f8fd8','f3c64a','6cbc62','e9e4da','e2543f')[i%6],7,4)
for i in range(4):
    with Placed(-.95+i*.13,TOP+.005,.12+.05*(i%2),i*.8):part('Slip',[(-.05,0,-.04),(.05,0,-.04),(.05,0,.04),(-.05,0,.04),(0,.025,0)],[(0,3,4),(3,2,4),(2,1,4),(1,0,4)],'f8f2e2')
export('fest-kuji',15)

begin('Prize shelf')
L=W-.3
for i,(y,z,d) in enumerate(((.62,-1.5,.5),(1.06,-1.62,.3))):
    box('Tier',0,y,z,L,.05,d,'8c2f2f');box('Tier front',0,y-.13,z+d/2-.012,L,.24,.024,'f2ece2' if i==0 else '8c2f2f')
box('Shelf cloth',0,.26,-1.262,L,.5,.02,'7a2323');box('Shelf back',0,1.0,-1.79,L,1.45,.03,'6d2020')
for s in (-1,1):box('Shelf side',s*(L/2-.015),.72,-1.53,.03,1.0,.46,'6d2020')
for x,w,h,c,rib in ((-.8,.46,.34,'f5f1e8','c63a3a'),(.02,.5,.28,'e9e4f5','4d63b4'),(.82,.42,.36,'f7ecd0','3f8a54')):
    box('Prize box',x,.645+h/2,-1.5,w,h,.3,c);box('Ribbon',x,.645+h/2,-1.5,.05,h+.012,.312,rib);box('Ribbon',x,.645+h/2,-1.5,w+.012,.05,.312,rib)
    for s in (-1,1):ball('Bow',x+s*.055,.66+h,-1.5,.06,.035,.035,rib,8,5)
for i in range(6):x=-.95+i*.38;h=(.2,.26,.17)[i%3];box('Toy box',x,1.085+h/2,-1.62,.24,h,.16,('4f8fd8','f3c64a','e2543f','6cbc62','b58ad8','f08a4a')[i]);box('Toy window',x,1.085+h/2,-1.538,.15,h*.55,.008,'f8f6ee')
export('fest-kujishelf',20)

begin('Cotton candy')
with Placed(.62,TOP,-.02):
    box('Machine',0,.09,0,.72,.18,.62,steel2);box('Machine top',0,.19,0,.76,.03,.66,iron2);turn('Pan',[(.2,.3),(.25,.31),(.255,.29),(.215,.27),(.214,.004)],steel,n=22)
    turn('Spinner',[(.21,.09),(.3,.09),(.31,.07),(.33,.06),(.331,.004)],'c98b4a',n=14);turn('Spun sugar',[(.24,.17),(.29,.19),(.32,.13)],'fde8f2',n=16)
    for i in range(9):
        a=-.55*pi+i*1.1*pi/9+pi;b=a+1.1*pi/9;R=.31;p,q=(R*sin(a),R*cos(a)),(R*sin(b),R*cos(b));m=((p[0]+q[0])/2,(p[1]+q[1])/2)
        pane('Shield',m[0],.41,m[1],((p[0]-q[0])**2+(p[1]-q[1])**2)**.5,.32,'glass_f58a35',(a+b)/2,.42)
    turn('Knob',[(0,.03),(.03,.026),(.031,.003)],'d63a35',.24,.205,.27,8)
with Placed(-.62,TOP,0):
    # Tilted rack with nine bags. Faces are drawn by the game.
    part('Rack',[(-.6,0,.36),(.6,0,.36),(.6,0,-.3),(-.6,0,-.3),(-.6,1.02,-.3),(.6,1.02,-.3)],[(0,1,5,4),(1,2,5),(3,0,4),(2,3,4,5),(3,2,1,0)],'c8b8a4')
    cols=('f0a860','7cc4ee','f7e27a','dfe6fb','f7bdf0','c9b2ec','f6cfae','a9cf74','e98a48')
    for j in range(3):
        for i in range(3):
            x=-.39+i*.39;t=.05+j*.31;y,z=t*1.0,.36-t*.647
            turn('Candy bag',[(0,.12),(.03,.165),(.14,.18),(.25,.165),(.31,.1),(.335,.03),(.36,.05),(.362,.004)],cols[(2-j)*3+i],x,y,z,12,1,.62);turn('Bag tie',[(.325,.034),(.342,.034)],'d6423c',x,y,z,8,1,.8)
export('fest-wataame',25)

fishy=[(-.5,.02),(-.4,.2),(-.16,.3),(.12,.2),(.26,.08),(.46,.24),(.42,0),(.47,-.22),(.27,-.08),(.1,-.2),(-.14,-.27),(-.36,-.2)]
begin('Fish cake irons')
box('Burner',.12,TOP+.05,0,1.62,.1,.62,iron)
for i in range(3):
    x=-.42+i*.54
    box('Iron',x,TOP+.13,.02,.5,.05,.56,iron2);box('Hinge',x,TOP+.16,0,.5,.03,.03,steel2)
    for k in (-1,1):
        tube('Iron handle',[(x+.12*k,TOP+.15,-.26),(x+.12*k,TOP+.2,-.38)],[.013,.017],'8a2f3a',6)
        for j in range(3):
            u=x+(j-1)*.155;v=.02+k*.14
            slab('Fish cake',[(u+b*.13*.9,v-a*.23) for a,b in fishy],TOP+.156,.024,'d39a4c' if k<0 else 'e4b878')
            if k>0:box('Bean jam',u,TOP+.184,v+.01,.06,.012,.1,'4a1f22')
can('Batter can',-1.05,TOP,-.05,.11,.24,steel,'f3dfa8');tube('Ladle',[(-1.05,TOP+.14,-.05),(-1.0,TOP+.42,-.09)],[.012,.012],steel2,6);can('Bean pot',-.82,TOP,-.22,.09,.12,'6b4a32','4a1f22')
for i in range(4):
    with Placed(1.08,TOP+.02+i*.03,.12,.3*i):slab('Finished fish',[(a*.36,b*.36) for a,b in fishy],0,.028,'d39a4c')
for i,(x,a) in enumerate(((-.78,.12),(0,-.35),(.76,-.12))):
    shape('Fish sign',fishy,x,.42,.405,.44,.03,'8a5a1e',a);shape('Fish sign',fishy,x,.42,.42,.4,.03,'d9a23e',a);ball('Fish eye',x-.13,.45+.02,.44,.02,.02,.008,'5a3512',7,4)
export('fest-taiyaki',30)

begin('Butter potato')
can('Big pot',-.95,TOP,-.02,.24,.26,steel,'8d5a35',18)
for i in range(7):ball('Potato',-.95+.12*cos(i*.9),TOP+.19,-.02+.12*sin(i*.9),.075,.055,.06,('c8913f','b97f36')[i%2],8,5)
with Placed(-.52,TOP,-.18):
    box('Butter',0,.09,0,.16,.12,.16,'f6dc80')
    for i in range(4):pane('Butter box',.125*sin(i*pi/2),.11,.125*cos(i*pi/2),.25,.22,'glass_e6f1f3',i*pi/2,.3)
    beam('Butter knife',(0,.14,0),(.05,.33,-.02),.02,wood)
squeeze(-.62,.28,'f0dba0','d9b04a');turn('Salt',[(0,.032),(.1,.032),(.13,.026)],'f8f8f4',-.5,TOP,.28,8);turn('Salt cap',[(.13,.034),(.16,.03),(.161,.003)],'c8302c',-.5,TOP,.28,8)
with Placed(.12,TOP,0):
    for s in (-1,1):box('Steamer side',0,.12,s*.29,1.0,.24,.04,'b48a5a');box('Steamer side',s*.48,.12,0,.04,.24,.6,'a57c4e');box('Steamer ear',s*.53,.14,.24,.06,.1,.08,'8a6440')
    box('Steamer rack',0,.1,0,.94,.02,.54,iron)
    for i in range(15):x,z=-.36+(i%5)*.18,-.18+(i//5)*.18;ball('Potato',x,.16,z,.08,.06,.072,('c8913f','b97f36','d6a24c')[i%3],8,5);box('Cut',x,.216,z,.075,.008,.012,'7c4c1c')
    for x,z in ((-.36,0),(0,-.18),(.18,.18)):box('Butter pat',x,.226,z,.05,.03,.05,'f8e594')
with Placed(.96,TOP,.1):
    box('Lid',0,.05,0,.42,.1,.52,'9a7750')
    for i in range(3):box('Lid batten',0,.115,-.16+i*.16,.4,.03,.05,'7a5a38')
export('fest-jaga',35)

# ---------------------------------------------------------------- night
def loop(a,b,n=9):
    """Stadium outline, counter-clockwise from above."""
    return [(a*sin(0)+(a+b*cos(t)),b*sin(t)) for t in [pi/2-i*pi/n for i in range(n+1)]]+[(-a-b*cos(t),-b*sin(t)) for t in [pi/2-i*pi/n for i in range(n+1)]]
def band(name,a,b,y0,y1,paint,flip=False):
    p=loop(a,b);n=len(p);v=[(x,y,z) for y in (y0,y1) for x,z in p];part(name,v,[((i,(i+1)%n,(i+1)%n+n,i+n) if flip else (i+n,(i+1)%n+n,(i+1)%n,i)) for i in range(n)],paint)
def flatring(name,a,b,c,d,y,paint):
    p,q=loop(a,b),loop(c,d);n=len(p);part(name,[(x,y,z) for x,z in p]+[(x,y,z) for x,z in q],[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[(i+n,(i+1)%n+n,(i+1)%n,i) for i in ()],paint)
begin('Bouncy ball pool')
A,B=.74,.5
for y,g in ((.1,.0),(.27,.02),(.42,.0)):
    p=[(0,B-.03+g)]+loop(A,B-.03+g);tube('Pool rim',[(x,y,z) for x,z in p+p[:1]],[.085]*(len(p)+1),('4ea6c4','79c7de','4ea6c4')[int(y*10)//2 if y<.4 else 2],7,(False,False))
slab('Water',loop(A,B-.07)[::-1],.05,.31,'4fb6d2')
p=[(0,.13)]+loop(A-.12,.13);tube('Centre rim',[(x,.36,z) for x,z in p+p[:1]],[.05]*(len(p)+1),'2c5f78',6,(False,False));slab('Centre',loop(A-.12,.13)[::-1],.3,.08,'2c5f78')
r=Random(5);cols=('ff5fa8','ffe14d','52d273','ff8b3d','5fa4ff','c77dff','ff5252','f8f6ff')
for i in range(58):
    t=i/58*tau;u=r.uniform(.24,.36);x=(A+u*.9)*max(-1,min(1,1.28*cos(t)))*.86;z=u*(1 if sin(t)>0 else -1) if abs(cos(t))<.76 else u*sin(t)*1.3
    ball('Bouncy ball',x,.375,z,.042,.042,.042,cols[i%8],8,5)
export('fest-pool',42)

begin('Cork guns')
for i in range(4):
    x=-.93+i*.62
    turn('Cork dish',[(0,.1),(.02,.12),(.021,.1),(.012,.09),(.011,.003)],steel,x+.2,TOP,.18,14)
    for k in range(3):turn('Cork',[(0,.02),(.035,.016),(.036,.003)],'d8b07c',x+.16+k*.04,TOP+.012,.17+.03*(k%2),7)
    with Placed(x,TOP+.04,.04,-.22):
        tube('Barrel',[(0,.05,.02),(0,.05,-.42)],[.018,.015],iron2,8);tube('Barrel tip',[(0,.05,-.4),(0,.05,-.44)],[.022,.022],iron,8)
        part('Stock',[(s*.024,y,z) for s in (-1,1) for y,z in ((.075,-.06),(.02,-.06),(.0,.1),(-.035,.33),(.045,.33),(.07,.12))],[(5,4,3,2,1,0),(6,7,8,9,10,11)]+[(i2,(i2+1)%6,(i2+1)%6+6,i2+6) for i2 in range(6)],'9a6a38')
        tube('Trigger guard',[(0,.02,.02),(0,-.02,.05),(0,.01,.1)],[.006]*3,steel2,5);box('Bolt',.03,.06,.04,.05,.014,.014,steel)
export('fest-guns',47)

begin('Target tiers')
L=W-.3
for i,(y,z,d) in enumerate(((.7,-1.42,.34),(1.02,-1.6,.26),(1.34,-1.73,.16))):box('Tier',0,y-.02,z,L,.04,d,'a83232');box('Tier riser',0,y-.17,z+d/2-.01,L,.3,.02,('23306e','8f2626','8f2626')[i])
box('Tier cloth',0,.28,-1.26,L,.54,.02,'23306e');box('Tier back',0,1.25,-1.815,L,1.1,.02,'701b1b')
for s in (-1,1):box('Tier side',s*(L/2-.015),.68,-1.52,.03,1.3,.5,'8f2626')
export('fest-tiers',52)

begin('Prize bear');ball('Body',0,.1,0,.075,.09,.06,'c08a50',10,6);ball('Head',0,.23,0,.068,.062,.058,'c08a50',10,6);ball('Muzzle',0,.215,.05,.03,.024,.02,'ecd3a8',8,5)
for s in (-1,1):ball('Ear',s*.052,.285,0,.024,.024,.014,'a8743c',7,5);ball('Arm',s*.082,.13,.01,.026,.045,.026,'a8743c',7,5);ball('Leg',s*.045,.025,.035,.034,.028,.045,'a8743c',7,5);ball('Eye',s*.025,.245,.052,.008,.01,.006,'221812',6,4)
export('fest-prize-a',56)
begin('Prize rabbit');ball('Body',0,.09,0,.065,.085,.055,'f1eef0',10,6);ball('Head',0,.21,0,.06,.055,.052,'f1eef0',10,6)
for s in (-1,1):ball('Ear',s*.03,.32,0,.018,.075,.014,'f1eef0',7,6);ball('Inner ear',s*.03,.32,.01,.01,.055,.01,'f4a9bb',6,5);ball('Eye',s*.024,.22,.047,.008,.01,.006,'b3272d',6,4);ball('Leg',s*.04,.022,.03,.03,.024,.045,'e3dee2',7,5)
export('fest-prize-b',57)
begin('Prize cat');ball('Body',0,.12,0,.07,.12,.055,'f7f7f7',10,6);ball('Head',0,.3,0,.098,.078,.06,'f7f7f7',12,7)
for s in (-1,1):part('Ear',[(s*.03,.35,.02),(s*.095,.34,.02),(s*.082,.43,0),(s*.03,.35,-.02),(s*.095,.34,-.02)],[(0,1,2),(2,1,0),(4,3,2),(2,3,4)],'f7f7f7');ball('Eye',s*.036,.305,.056,.01,.013,.006,'222222',6,4);ball('Leg',s*.035,.02,.02,.03,.025,.04,'e6e6e6',7,5)
export('fest-prize-c',58)
begin('Prize sweets');box('Caramel box',0,.09,0,.13,.18,.06,'f2c53d');box('Caramel band',0,.11,.031,.13,.06,.004,'b3272d');export('fest-prize-d',59)
begin('Prize game');box('Game box',0,.1,0,.2,.2,.07,'3f8f5c');box('Game picture',0,.11,.036,.15,.12,.004,'cfe8d2');box('Game title',0,.035,.036,.15,.025,.004,'f6efc9');export('fest-prize-e',60)
begin('Prize heart');extrude('Heart',[(0,.03),(.09,.12),(.1,.17),(.07,.205),(.03,.2),(0,.17),(-.03,.2),(-.07,.205),(-.1,.17),(-.09,.12)],0,.06,'e8323a');box('Heart foot',0,.018,0,.08,.036,.07,'f7f0e2');export('fest-prize-f',61)

begin('Ice shaver')
with Placed(.62,TOP,-.02):
    box('Drip tray',0,.05,0,.74,.1,.62,'8d9196');box('Tray inside',0,.102,0,.62,.006,.5,'5d6166')
    for a in (-1,1):
        for b in (-1,1):beam('Leg',(a*.2,.1,b*.17),(a*.16,.46,b*.14),.05,'3d4247')
    box('Yoke',0,.47,0,.42,.05,.38,'3d4247');turn('Drum',[(.49,.2),(.54,.21),(.56,.16),(.62,.06),(.72,.05),(.73,.004)],'50565c',n=16);turn('Blade ring',[(.4,.17),(.45,.18)],steel,n=16);turn('Ice block',[(.36,.13),(.45,.14)],'e6f6fb',n=12)
    # Flywheel at the left, with a turning handle.
    for i in range(18):
        a,b=i*tau/18,(i+1)*tau/18;tube('Flywheel',[(-.31,.62+.27*sin(a),.27*cos(a)),(-.31,.62+.27*sin(b),.27*cos(b))],[.02,.02],'3d4247',6,(False,False))
    for i in range(5):a=i*tau/5;beam('Spoke',(-.31,.62,0),(-.31,.62+.26*sin(a),.26*cos(a)),.026,'50565c')
    tube('Axle',[(-.4,.62,0),(0,.62,0)],[.024,.024],steel2,8);tube('Handle',[(-.32,.75,.2),(-.44,.75,.2)],[.018,.022],'b3743a',8)
    turn('Bowl',[(.1,.06),(.13,.1),(.17,.12)],'e2473d',.0,0,.02,14);turn('Shaved ice',[(.16,.115),(.22,.09),(.28,.03),(.285,.003)],'f6fcff',0,0,.02,14)
for i,c in enumerate(('f2b93c','3da64c','2fb4d8','7b3fb0','d8283a')):
    x=-1.03+i*.2
    with Placed(x,TOP,.16):
        box('Syrup',0,.105,0,.14,.19,.3,c);box('Syrup lid',0,.225,0,.17,.03,.33,'e8f0f2')
        for s in (-1,1):pane('Syrup case',s*.082,.11,0,.33,.22,'glass_e2f4f8',pi/2,.3)
        pane('Syrup case',0,.11,.166,.165,.22,'glass_e2f4f8',0,.3);tube('Tap',[(0,.05,.16),(0,.05,.2),(0,.02,.205)],[.012]*3,steel,6)
for i,c in enumerate(('4f9e3c','a33a4a','f3ead2')):can('Topping can',-.96+i*.19,TOP,-.2,.08,.2,c,('4f7a28','6d2430','fbf6e4')[i])
can('Spoon can',-.36,TOP,-.2,.07,.16,steel)
for i in range(5):tube('Spoon',[(-.36+.02*(i-2),TOP+.08,-.2),(-.36+.05*(i-2),TOP+.3,-.22+.02*(i%2))],[.008,.012],('f05fa0','5fa4ff','f3c64a')[i%3],5)
export('fest-kakigori',66)

begin('Octopus balls')
box('Burner',-.02,TOP+.05,0,1.42,.1,.6,iron)
for i in range(3):
    x=-.46+i*.44;box('Ball iron',x,TOP+.13,0,.42,.06,.52,iron2)
    for a in range(5):
        for b in range(4):
            u,v=x-.156+a*.078,-.18+b*.12
            if i==0:turn('Hollow',[(.161,.034),(.1615,.003)],'17181a',u,TOP,v,9)
            elif i==1:turn('Batter',[(.16,.035),(.168,.02),(.169,.003)],'f2e3bd',u,TOP,v,9)
            else:ball('Octopus ball',u,TOP+.175,v,.036,.034,.036,('c9772c','b7651f')[(a+b)%2],8,5)
with Placed(-1.04,TOP,.2,.15):
    part('Boat',[(-.16,.05,.07),(.16,.05,.07),(.12,0,.045),(-.12,0,.045),(-.16,.05,-.07),(.16,.05,-.07),(.12,0,-.045),(-.12,0,-.045)],[(0,3,2,1),(4,5,6,7),(3,7,6,2),(0,4,7,3),(1,2,6,5),(3,2,6,7),(1,2,3,0),(7,6,5,4)],'e3c791')
    for i in range(6):ball('Served ball',-.08+(i%3)*.08,.045,-.03+(i//3)*.06,.04,.038,.04,'b7651f',8,5);box('Sauce top',-.08+(i%3)*.08,.084,-.03+(i//3)*.06,.045,.008,.04,'4a1c12')
    for i in range(5):beam('Mayonnaise',(-.12+i*.05,.092,-.05),(-.09+i*.05,.092,.05),.009,'fbf3d6')
can('Oil can',-1.08,TOP,-.18,.1,.2,steel,'e0b352');can('Sauce pot',-.86,TOP,-.24,.1,.18,'3a2a26','2a120e');beam('Brush',(-.86,TOP+.1,-.24),(-.8,TOP+.36,-.28),.026,wood);squeeze(-.86,.26,'f6eac2','c8302c')
packs(.84,.2,('d9b0e0','e2543f','8fbf56','e6cf86','b58a6a','cbb6da'),2)
squidy=[(-.5,0),(-.36,.2),(-.08,.17),(.02,.1),(.3,.2),(.52,.24),(.3,.09),(.55,.08),(.32,0),(.55,-.08),(.3,-.09),(.52,-.24),(.3,-.2),(.02,-.1),(-.08,-.17),(-.36,-.2)]
for x,a in ((-.78,-.1),(0,-.4),(.76,-.7)):shape('Squid sign',squidy,x,.42,.42,.44,.03,'d8463a',a)
export('fest-tako',71)

begin('Cucumber and chocolate bananas')
for x,kind in ((-.98,0),(1.0,1)):
    tub(x,0,.21,.2)
    for i in range(5):ball('Ice',x+.13*cos(i*1.3),TOP+.165,.13*sin(i*1.3),.045,.03,.04,'e8f7fb',6,4)
    if kind==0:
        for i in range(4):turn('Ramune',[(0,.036),(.12,.036),(.15,.026),(.17,.032),(.23,.026),(.24,.028),(.27,.028),(.271,.003)],'45b9cf',x-.09+i*.06,TOP+.1,-.03+.05*(i%2),8)
    else:
        for i in range(5):a=.2*(i-2);tube('Cucumber',[(x-.1+i*.05,TOP+.1,.02*(i%2)),(x-.1+i*.05+a*.1,TOP+.36,.02*(i%2)-.02)],[.026,.022],('3f8a2f','347727')[i%2],7);tube('Stick',[(x-.1+i*.05+a*.1,TOP+.35,-.02),(x-.1+i*.05+a*.14,TOP+.44,-.024)],[.006,.006],'d9b878',4)
box('Stand',.02,TOP+.05,0,1.34,.1,.44,'c0a468');box('Stand top',.02,TOP+.104,0,1.36,.012,.46,'d2b87c')
for j in range(2):
    for i in range(12):
        x=-.56+i*.105;z=.11-j*.2;banana=i<6;y=TOP+.11
        tube('Stick',[(x,y-.02,z),(x,y+.09,z)],[.007,.007],'e0c48c',4)
        pts=[(x,y+.08,z),(x+.004,y+.16,z+.02),(x+.004,y+.26,z+.015),(x,y+.34,z-.025)]
        if banana:
            c=('4a2a1a','4a2a1a')[j] if i%3!=2 else ('f3e6cc','e58fc2')[j]
            tube('Banana',pts,[.024,.036,.034,.012],c,8);tube('Banana foot',[(x,y+.06,z),(x+.001,y+.1,z+.006)],[.022,.029],'f6e39a',8)
            for k in range(6):ball('Sprinkle',x+.03*sin(k*2.1),y+.15+k*.03,z+.034+.008*cos(k),.006,.009,.006,('ff6fa8','ffe14d','6fd0ff','ffffff')[k%4],5,3)
        else:tube('Cucumber',pts,[.024,.03,.03,.014],('3f8a2f','347727')[(i+j)%2],8)
export('fest-kyuri',76)

# ------------------------------------------------- lamps, horn and bench
for n,(a,b) in enumerate((('red','c43a22'),('white','f4e8c8'))):
    begin('Paper lantern '+a);prof=[(-.17,.075)]
    for i in range(9):t=-1+i*.25;prof+=[(t*.165,.17*(1-.62*t*t)+.004),(t*.165+.008,.17*(1-.62*(t+.05)**2)-.004)]
    turn('Lantern paper',prof[:-1]+[(.17,.075)],b,n=16)
    for i in range(8):t=-.875+i*.25;turn('Lantern hoop',[(t*.165-.004,.17*(1-.62*t*t)+.003),(t*.165+.004,.17*(1-.62*t*t)+.003)],'5d2016' if n==0 else '8a7550',n=16)
    for s in (-1,1):turn('Lantern cap',[(s*.185-.02,.08),(s*.185+.02,.08),(s*.185+.021,.003)],'1d1b1c',n=12);turn('Cap under',[(s*.185-.021,.003),(s*.185-.02,.08)],'1d1b1c',n=12)
    tube('Hook',[(0,.2,0),(0,.29,0)],[.008,.008],'1d1b1c',5);export('fest-lamp-'+a,82+n)
begin('Horn speaker')
turn('Horn',[(0,.07),(.1,.09),(.2,.14),(.3,.24),(.32,.25),(.31,.235),(.2,.12),(.1,.05),(.099,.004)],'b6ae84',n=16);turn('Driver',[(-.14,.004),(-.138,.07),(-.02,.075),(0,.07)],'8c8562',n=12)
upright(list(group.objects));beam('Bracket',(0,-.02,-.05),(0,-.2,-.05),.03,steel2);export('fest-horn',86)
begin('Festival bench')
box('Bench frame',0,.36,0,1.9,.06,.62,wood)
for s in (-1,1):
    for z in (-.22,.22):box('Bench leg',s*.8,.17,z,.07,.34,.07,wood2)
    box('Bench tie',s*.8,.14,0,.05,.05,.46,wood2)
box('Red felt',0,.4,0,1.72,.025,.66,'c22a2a')
for s in (-1,1):box('Felt side',0,.33,s*.325,1.72,.14,.014,'a81f22')
export('fest-bench',89)

# ----------------------------------------------- the great lantern float
begin('Float deck')
box('Deck',0,.52,0,5.6,.16,2.3,'2b2c2f');box('Deck edge',0,.62,0,5.7,.05,2.4,'3c3d41')
for s in (-1,1):
    box('Skirt',0,.38,s*1.12,5.5,.14,.05,'1f2022')
    for x in (-2.1,0,2.1):
        with Placed(x,.27,s*1.06):
            before=set(group.objects);turn('Wheel',[(-.07,.004),(-.069,.24),(-.05,.27),(.05,.27),(.069,.24),(.07,.004)],'151516',n=18);turn('Hub',[(.07,.09),(.085,.08),(.086,.004)],steel2,n=10) if s>0 else turn('Hub',[(-.086,.004),(-.085,.08),(-.07,.09)],steel2,n=10)
            bpy.context.view_layer.update();upright([o for o in group.objects if o not in before])
for s in (-1,1):tube('Pull bar',[(s*2.8,.52,-.5),(s*3.1,.6,-.5),(s*3.1,.6,.5),(s*2.8,.52,.5)],[.03]*4,wood,7)
export('fest-float',94)

begin('Great lantern')
D=.645;paper='fbe6cf';grid='b98f68'
def ribs(name,pts,r,n,paint):
    tube(name,pts,[r]*len(pts),paint,n,(False,False))
# Cat head: a paper dome over wire hoops, looking a little towards the gate.
HW,HD,HH=1.0,.78,1.72
prof=lambda t:(1-max(0,(t-.12)/.88)**2.7)**.5*(1-.1*(1-min(1,t/.2)))
with Placed(-.5,D,.12,-.3):
    N=20;turn('Head paper',[(HH*i/12,max(.004,prof(i/12))) for i in range(13)],'glow_'+paper,n=N,sx=HW,sz=HD)
    for i in range(1,12,2):
        t=i/12;ribs('Head hoop',[(HW*(prof(t)+.008)*sin(a*tau/N),HH*t,HD*(prof(t)+.008)*cos(a*tau/N)) for a in range(N+1)],.012,4,grid)
    for a in range(0,N,2):ribs('Head wire',[(HW*(prof(i/12)+.008)*sin(a*tau/N),HH*i/12,HD*(prof(i/12)+.008)*cos(a*tau/N)) for i in range(12)],.011,4,grid)
    for s in (-1,1):
        v=[(s*.2,1.55,.24),(s*.78,1.3,.22),(s*.66,2.06,.0),(s*.2,1.55,-.24),(s*.78,1.3,-.22)]
        part('Ear paper',v,[(0,1,2),(2,1,0),(3,4,2),(2,4,3),(0,2,3),(3,2,0),(1,2,4),(4,2,1)],'glow_'+paper)
        for a,b in ((0,2),(1,2),(3,2),(4,2)):beam('Ear wire',v[a],v[b],.022,grid)
    front=lambda x,y:HD*max(0,(prof(y/HH)+.02)**2-(x/HW)**2)**.5+.02
    def stroke(pts,r):
        out=[]
        for (a,b),(c,d) in zip(pts,pts[1:]):
            for k in range(5):t=k/5;out.append((a+(c-a)*t,b+(d-b)*t))
        out.append(pts[-1]);tube('Ink',[(x,y,front(x,y)) for x,y in out],[r]*len(out),'2a1a12',6)
    for s in (-1,1):
        stroke([(s*.62,1.36),(s*.5,1.3),(s*.26,1.1)],.036);stroke([(s*.6,1.33),(s*.62,1.12),(s*.5,.99),(s*.33,1.0),(s*.27,1.09)],.03);tube('Pupil',[(s*.45,1.13,front(s*.45,1.13)-.01),(s*.45,1.13,front(s*.45,1.13)+.035)],[.075,.06],'2a1a12',10)
        stroke([(s*.13,.86),(s*.16,.6),(s*.2,.36)],.036);stroke([(s*.2,.36),(s*.3,.3),(s*.29,.17)],.036)
    stroke([(-.15,.86),(0,.87),(.15,.86)],.036);stroke([(-.22,.37),(0,.36),(.22,.37)],.036)

# Squid carried over the head: mantle, fin, two lamps for eyes, three arms.
def lantern(name,pts,radii,col,line,rings=True,n=12):
    tube(name,pts,radii,'glow_'+col,n)
    P=[Vector(p) for p in pts]
    for i in range(1,len(P)-1):
        t=(P[i+1]-P[i-1]).normalized();u=t.cross(Vector((0,0,1))).normalized();v=t.cross(u);R=radii[i]+.008
        ribs(name+' hoop',[tuple(P[i]+R*(cos(k*tau/n)*u+sin(k*tau/n)*v)) for k in range(n+1)],.012,4,line)
    for k in range(0,n,3):
        w=[]
        for i,p in enumerate(P):
            t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();u=t.cross(Vector((0,0,1))).normalized();v=t.cross(u);w.append(tuple(p+(radii[i]+.006)*(cos(k*tau/n)*u+sin(k*tau/n)*v)))
        ribs(name+' wire',w,.011,4,line)
lantern('Mantle',[(-2.46,1.55,-.42),(-2.3,2.0,-.42),(-2.0,2.45,-.42),(-1.55,2.82,-.42),(-1.0,3.06,-.42),(-.4,3.16,-.42),(.2,3.1,-.42),(.72,2.92,-.42)],[.1,.28,.4,.46,.49,.48,.44,.36],'d957d6','8d2f93')
v=[(-2.5,1.35,-.42),(-2.72,2.15,-.42),(-2.1,2.6,-.42),(-1.72,2.0,-.42),(-1.9,1.55,-.42)]
part('Fin',[(x,y,z+o) for o in (.05,-.05) for x,y,z in v],[(4,3,2,1,0),(5,6,7,8,9)]+[(i,(i+1)%5,(i+1)%5+5,i+5) for i in range(5)],'glow_c044c4')
for a,b in zip(v,v[1:]+v[:1]):beam('Fin wire',a,b,.035,'8d2f93')
for y,z in ((3.1,-.1),(2.62,-.1)):ball('Lamp eye',.72,y,z,.17,.17,.17,'glow_ffa040',14,8)
for i,(pts,c) in enumerate((([(.95,3.05,-.42),(1.4,3.1,-.42),(1.95,2.92,-.42),(2.4,2.62,-.42),(2.62,2.4,-.42)],'e060d8'),([(.95,2.8,-.3),(1.35,2.66,-.3),(1.85,2.36,-.3),(2.25,2.02,-.3),(2.42,1.82,-.3)],'cf4bcc'),([(.85,2.52,-.42),(1.15,2.3,-.42),(1.5,1.92,-.42),(1.8,1.56,-.42),(1.92,1.36,-.42)],'b83ab8'))):
    lantern('Arm',pts,[.13,.19,.24,.24,.12],c,'7d2884')
for a,b in (((-1.6,D,-.5),(-1.62,2.5,-.45)),((.1,D,-.62),(.12,2.75,-.5)),((1.55,D,-.5),(1.6,1.75,-.45))):beam('Prop',a,b,.07,'3a2c22')
beam('Arm prop',(1.55,2.1,-.4),(1.72,2.95,-.42),.05,'3a2c22')

# Breaking waves around the head, orange paper with pale and violet crests.
def swirl(x,y,z,r,s,paint):
    tube('Curl',[(x+s*r*(1-i/16)*cos(-.6+i*.52),y+r*(1-i/16)*sin(-.6+i*.52),z) for i in range(13)],[.045*(1-i/20) for i in range(13)],paint,6)
wave=[(-1.98,2.02,.34),(-1.96,1.5,.5),(-1.66,1.06,.74),(-1.1,.86,.96),(-.45,.8,1.04),(.2,.86,.98),(.72,1.06,.8),(1.04,1.44,.58),(1.1,1.95,.36)]
tube('Wave',wave,[.05,.2,.25,.24,.22,.24,.25,.21,.05],'glow_f29a24',10)
tube('Wave back',[(-1.75,1.55,-.15),(-1.7,1.0,-.2),(-.4,.84,-.72),(.75,1.0,-.2),(.86,1.5,-.15)],[.06,.26,.2,.26,.06],'glow_d97f1c',9)
for o,col,rr in ((.17,'cfe0b0',.04),(-.02,'8f9a56',.034),(.1,'9d86b8',.034)):
    tube('Wave line',[(x*(1.0+.02*i%2),y+o,z+(.2 if 1<i<7 else .16)) for i,(x,y,z) in enumerate(wave)][1:-1],[rr]*7,'glow_'+col,6)
swirl(-1.72,1.74,.66,.2,1,'glow_dff0d0');swirl(.86,1.68,.72,.2,-1,'glow_e6dcf2');swirl(.62,1.28,.98,.14,-1,'glow_e6dcf2')
# Pale tail at the end of the deck, standing on two little feet.
rows=[(D,1.85,.62),(1.0,1.82,.6),(1.35,1.9,.56),(1.65,2.05,.5),(1.9,2.24,.42)]
for (y0,x0,w0),(y1,x1,w1) in zip(rows,rows[1:]):
    for z0,z1,sg in ((.62,.62,1),(.4,.4,-1)):
        q=[(x0,y0+.02,z0),(x0+w0,y0+.02,z0),(x1+w1,y1,z1),(x1,y1,z1)];part('Tail paper',q,[(0,1,2,3) if sg>0 else (3,2,1,0)],'glow_a9cddf')
    part('Tail side',[(x0,y0+.02,.62),(x0,y0+.02,.4),(x1,y1,.4),(x1,y1,.62)],[(3,2,1,0),(0,1,2,3)],'glow_93b9cd');part('Tail side',[(x0+w0,y0+.02,.62),(x0+w0,y0+.02,.4),(x1+w1,y1,.4),(x1+w1,y1,.62)],[(0,1,2,3),(3,2,1,0)],'glow_93b9cd');beam('Tail hoop',(x1,y1,.63),(x1+w1,y1,.63),.02,'5f8296')
for k in (.2,.5,.8):ribs('Tail wire',[(x+w*k,y+.02,.632) for y,x,w in rows],.01,4,'5f8296')
part('Tail top',[(2.24,1.9,.62),(2.66,1.9,.62),(2.66,1.9,.4),(2.24,1.9,.4)],[(0,1,2,3)],'glow_c4e0ee')
for x in (1.98,2.32):ball('Tail foot',x,D+.05,.66,.1,.07,.12,'glow_a9cddf',9,5)
export('fest-nebuta',100)
save('matsuri')
