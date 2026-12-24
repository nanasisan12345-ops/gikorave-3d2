"""Banquet hall: stage with a striped curtain, rows of tray tables, a gallery above the corridor.
Blender -b --factory-startup --python tools/blender/enkai.py"""
from pathlib import Path
exec((Path(__file__).parent/'seating.py').read_text(encoding='utf-8'))
wood,wood2,wood3,pale='c98640','a8652c','6b3a1c','dcae72'
lacquer,red='17131a','c4202c'

# One guest's tray table .78 square: whole squid, soup and a cup.
begin('Tray table')
box('Tray',0,.36,0,.78,.05,.78,lacquer);box('Tray inside',0,.388,0,.7,.008,.7,red)
for s in (-1,1):
    box('Tray rim',s*.375,.4,0,.03,.05,.78,lacquer);box('Tray rim',0,.4,s*.375,.72,.05,.03,lacquer)
    box('Leg board',s*.3,.17,0,.05,.34,.6,'221c26')
squid_plate(.394,.31)
turn('Soup bowl',[(.392,.06),(.46,.1),(.46,.085),(.44,.004)],'8f2a22',-.24,0,.24,9);turn('Rice bowl',[(.392,.06),(.46,.1),(.5,.07),(.52,.004)],'f7f3e8',.05,0,.25,9)
cup(.26,.392,.24);beam('Chopsticks',(-.1,.4,.345),(.24,.4,.335),.02,'d9a25c')
export('enkai-tray',0)

begin('Cushion')
pillow(('43387e','4e4290','5b4fa0'),'2f2760',n=5,s=.41,h=.08,stitch='8f84cf')
export('enkai-cushion',1.6)

# Red and white bunting, one pair 1.75 wide and 4.4 high, softly pleated. Back at z=0.
begin('Striped curtain')
W,H=1.75,4.4
def pleat(x):return .07+.045*sin(x/W*tau*3)
for k,c in enumerate(('d9202a','fdfaf4')):
    xs=[-W/2+k*W/2+i*W/2/6 for i in range(7)]
    for i,(a,b) in enumerate(zip(xs,xs[1:])):
        lit=pleat(b)>pleat(a);shade={'d9202a':('e8262f','c41c26'),'fdfaf4':('fffdf8','e6e0dc')}[c][0 if lit else 1]
        part('Pleat',[(a,0,pleat(a)),(b,0,pleat(b)),(b,H,pleat(b)*.5+.03),(a,H,pleat(a)*.5+.03)],[(0,1,2,3)],shade)
beam('Curtain rope',(-W/2,H-.05,.08),(W/2,H-.05,.08),.05,'5b2d8a')
export('enkai-bunting',4)

# Stage 16.8 x 4.2 with boards, a facing and two steps cut into the front left.
begin('Stage')
W,D,H=16.8,4.2,.5
nx,nw,nd=-7.45,1.5,.64
box('Deck',0,H-.06,-nd/2,W,.12,D-nd,'7a4a36')
box('Deck front',nw/2,H-.06,D/2-nd/2,W-nw,.12,nd,'7a4a36')
for i in range(14):
    z=-D/2+.15+i*.3
    long=W if z<D/2-nd else W-nw
    box('Board',0 if long==W else nw/2,H+.003,z,long-.04,.008,.27,('8c5a42','82523c','94614a')[i%3])
box('Facing',nw/2,H/2-.03,D/2-.03,W-nw,H-.06,.06,'b5651d');box('Facing cap',nw/2,H-.02,D/2+.01,W-nw,.07,.06,'d98a34')
for i in range(12):box('Facing rib',nw/2-W/2+nw/2+.5+i*1.32,H/2-.03,D/2+.005,.05,H-.1,.02,'94501a')
for i in range(2):
    h=(i+1)*H/3;box('Step',nx-.2,h/2,D/2-nd*(i+.5)/2,nw,h,nd/2,('a05c24','8c4f1e')[i]);box('Step nose',nx-.2,h-.015,D/2-nd*i/2-.02,nw,.03,.05,'d98a34')
for s in (-1,1):box('End board',s*(W/2-.02),H/2-.03,-(nd/2 if s<0 else 0),.05,H-.04,D-(nd if s<0 else 0),'94501a')
export('enkai-stage',14)

# Side drape with a gold valance, 1.5 wide, 3.7 high, hung from y=3.7.
begin('Drape')
for i in range(10):
    a,b=-.75+i*.15,-.6+i*.15
    da,db=.06*(-1)**i,-.06*(-1)**i
    pinch=lambda x,y:x*(1-.22*sin(pi*min(1,y/2.6)))
    pts=[]
    ys=(0,.9,1.8,2.7,3.7)
    for y in ys:pts+=[(pinch(a,y),y,da),(pinch(b,y),y,db)]
    part('Drape',pts,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(4)],('2c2a66','3a3784')[i%2])
    part('Drape back',pts,[(2*j+2,2*j+3,2*j+1,2*j) for j in range(4)],'25235a')
    extrude('Valance',[(a,3.72),(a,3.38),((a+b)/2,3.26),(b,3.38),(b,3.72)],.1,.03,('f2b51e','ffcf4a')[i%2])
beam('Tie band',(-.6,1.5,.1),(.6,1.5,.1),.09,'f2b51e')
export('enkai-drape',26)

# Six lanterns along the front beam; the letters are a netiquette-era laugh.
begin('Lanterns')
for i,ch in enumerate('テラワロスｗ'):
    with Placed(-7+i*2.8,0,0):
        beam('Cord',(0,.02,0),(0,-.12,0),.025,wood3)
        prof=[(-.88,.14)]
        for j in range(6):
            y=-.86+j*.12;r=.36-.13*abs((j-2.5)/2.5)**2.2
            prof+=[(y,r-.02),(y+.06,r)]
        prof.append((-.13,.15))
        turn('Paper',prof,'glow_ff7a3c',n=14)
        turn('Paper belly',[(-.63,.366),(-.38,.366)],'glow_ffd69a',n=14)
        for y in (-.92,-.15):turn('Cap',[(y,.004),(y+.001,.15),(y+.05,.15),(y+.051,.004)],'2a1a16',n=12)
        lettering(ch,0,-.505,.375,.34,.02,'1d1512')
export('enkai-lanterns',30)

# Corridor screen 1.5 x 2.45: paper above, boarded below.
begin('Corridor screen')
W,H=1.5,2.45
box('Paper',0,1.68,.03,W-.1,1.4,.012,'glow_fff8ea')
for s in (-1,1):box('Stile',s*(W/2-.035),H/2,.035,.07,H,.05,wood)
for y,h in ((.04,.08),(.95,.08),(H-.04,.08)):box('Rail',0,y,.035,W-.14,h,.05,wood)
for i in range(1,5):box('Muntin',-W/2+.07+i*(W-.14)/5,1.68,.045,.018,1.4,.02,pale)
for i in range(1,5):box('Muntin',0,.98+i*.28,.045,W-.14,.018,.02,pale)
for i in range(5):box('Panel board',0,.16+i*.165,.03,W-.14,.155,.02,('d8a468','cf985a')[i%2])
box('Finger pull',.6,1.1,.062,.05,.16,.006,wood3)
export('enkai-screen',44)

# Gallery bay 3.6 wide: rail, two half-open paper screens and the room behind.
begin('Gallery bay')
W,H,D=3.6,1.75,1.5
box('Gallery floor',0,-.05,-D/2,W,.1,D,'b9b56a')
for i in range(3):box('Mat hem',-1.2+i*1.2,.004,-D/2,.07,.01,D,'3f5f58')
box('Sill',0,-.02,.03,W,.16,.14,wood);box('Head',0,H-.02,.03,W,.14,.12,wood)
for s in (-1,1):
    x=s*(W/2-.48)
    box('Half screen',x,1.02,.0,.86,1.24,.012,'glow_fff8ea')
    for t in (-1,1):box('Half stile',x+t*.42,H/2+.02,.01,.05,H-.1,.04,wood)
    for i in range(1,4):box('Half bar',x-.43+i*.215,1.02,.012,.016,1.24,.016,pale)
    for i in range(4):box('Half bar',x,.5+i*.33,.012,.84,.018,.016,pale)
    pane('Half glass',x,.26,.0,.84,.36,'glass_cfe3d2',alpha=.3)
beam('Hand rail',(-W/2,.42,.06),(W/2,.42,.06),.06,wood2)
for i in range(13):beam('Baluster',(-W/2+.15+i*.275,.04,.06),(-W/2+.15+i*.275,.42,.06),.03,wood)
export('enkai-gallery',48)

# Somebody upstairs is fishing for squid. Rod base at the origin, line down to the corridor.
begin('Fishing rod')
pts=[(0,0,0),(0,.36,.4),(0,.52,.85),(0,.5,1.2),(0,.36,1.45)]
for i,(a,b) in enumerate(zip(pts,pts[1:])):beam('Rod',a,b,.05-.009*i,('7a4c22','8f5f2e')[i%2])
beam('Line',(0,.36,1.45),(0,-1.5,1.45),.012,'dfe9ee');turn('Float',[(-1.32,.004),(-1.28,.05),(-1.22,.05),(-1.18,.004)],'e23a2c',0,0,1.45,9)
beam('Lure',(0,-1.5,1.45),(0,-1.72,1.45),.05,'8fd6e8');beam('Lure hook',(0,-1.7,1.45),(.05,-1.78,1.48),.02,'aab2b8')
export('enkai-rod',52)

begin('Slippers')
for i in range(5):slippers('1f8fe0','1567b0',(i-2)*.46,.02*(i%2),(.05,-.04,.09,0,-.07)[i])
export('enkai-slippers',55)

# Spilt sake: one flask on its side, one upright, two cups.
begin('Flasks')
def flask(x,z):turn('Tokkuri',[(0,.075),(.02,.1),(.14,.125),(.24,.09),(.32,.035),(.4,.032),(.43,.048),(.42,.03)],'f4f6f6',x,0,z,10);turn('Brush band',[(.14,.1265),(.185,.1155)],'4d52c8',x,0,z,10)
before=set(group.objects);flask(0,0)
for o in [v for v in group.objects if v not in before]:
    o.data.transform(Matrix.Rotation(pi/2,4,'Y'));o.data.transform(Matrix.Rotation(.6,4,'Z'));o.data.transform(Matrix.Translation((.1,0,.125)))
flask(-.32,.18);cup(.02,0,.34);cup(-.1,0,-.3)
export('enkai-flasks',58)

# Little karaoke unit on the corridor floor beside the stage.
begin('Karaoke')
box('Unit',0,.42,0,.86,.8,.56,'26262c');box('Unit top',0,.84,0,.92,.05,.62,'3a3a42')
box('Slot',0,.62,.285,.66,.14,.012,'0f1014');box('Lamp',-.24,.62,.293,.1,.04,.01,'glow_58e08a');box('Display',.1,.62,.293,.34,.08,.01,'glow_ffb648')
for s in (-1,1):
    turn('Speaker cone',[(0,.15),(.02,.14),(.03,.05),(.031,.004)],'4a4a54',n=14);upright([list(group.objects)[-1]],s*.21,.27,.275)
box('Tablet',.16,.92,.05,.4,.03,.28,'14161c');box('Tablet screen',.16,.938,.05,.35,.006,.23,'glow_7fd0ff')
beam('Microphone',(-.32,.91,-.08),(-.12,.91,.12),.05,'1b1b20');turn('Mic head',[(-.05,.02),(-.02,.055),(.03,.055),(.055,.02)],'b9bec6',-.36,.92,-.12,10)
for s in (-1,1):box('Foot',s*.34,.02,0,.1,.04,.46,'15151a')
export('enkai-karaoke',61)
save('enkai')
