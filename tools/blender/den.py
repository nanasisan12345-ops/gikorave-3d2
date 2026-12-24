"""The game hall: everything that stands still in the room, in room coordinates (x right,
-z towards the slot machines). Collisions and signs are in src/den.js. Run:
blender -b --factory-startup --python tools/blender/den.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'mahogany': ('4a1710',0,.34,0), 'wood': ('6d2a18',0,.38,0), 'marble': ('efe6da',0,.18,0), 'nero': ('141217',0,.12,0), 'leather': ('8e1420',0,.42,0), 'buttoned': ('5f0c15',0,.5,0),
    'curtain': ('8a0f1c',0,.7,0), 'fold': ('5b0912',0,.8,0), 'bulb': ('ffd79a',0,.3,1), 'crystal': ('fff0cf',0,.05,.55), 'neon': ('ffb63a',0,.3,1), 'neonpink': ('ff5f8d',0,.3,1),
    'leaf': ('2f6b3c',0,.6,0), 'leafdark': ('1f4f30',0,.65,0), 'panel': ('1b1014',0,.3,0), 'plinth': ('2b1216',0,.3,0), 'blackfur': ('1a171d',0,.7,0), 'paper': ('f6ead0',0,.7,0),
})
X, Z, H = 7, 6, 5


def pilaster(x, z, ry):
    with at(x,0,z,0,ry):
        rbox('Pilaster foot',0,.22,.10,.46,.44,.24,'nero',.02)
        rbox('Pilaster',0,2.45,.07,.34,4.1,.16,'panel',.012)
        for u in (-.10,0,.10): pipe('Flute',[(u,.52,.155),(u,4.28,.155)],.016,'gold',n=6)
        for i,(w,h) in enumerate(((.44,.10),(.52,.10),(.60,.12))): rbox('Capital',0,4.42+i*.12,.10+.012*i,w,h,.22+.04*i,'gold',.016)
        plate('Capital paw',paw_loops(0,4.18,.11),.02,'gold',.005,2,.15)


def rope(points, h=.86):
    for x,z in points:
        lathe('Stanchion',[(.15,0),(.15,.018),(.12,.034),(.03,.05),(.022,.08),(.022,h),(.034,h+.01),(.034,h+.03),(.0,h+.075)],'gold',20,x,0,z)
    for (a,b),(c,d) in zip(points,points[1:]):
        pipe('Rope',[(a+(c-a)*t,h-.02-.20*sin(pi*t),b+(d-b)*t) for t in (i/12 for i in range(13))],.024,'leather',n=8)


def stool(x, z):
    with at(x,0,z):
        lathe('Stool foot',[(.25,0),(.25,.02),(.21,.045),(.05,.07),(.042,.10),(.042,.52)],'gold',28)
        lathe('Foot ring',[(.17,.21),(.185,.215),(.185,.235),(.17,.24)],'gold',28)
        for i in range(3): pipe('Spoke',[(0,.225,0),(.175*cos(i*tau/3),.225,.175*sin(i*tau/3))],.01,'gold',n=6)
        lathe('Seat',[(.06,.50),(.20,.51),(.225,.54),(.225,.585),(.20,.615),(.10,.624),(0,.624)],'leather',30)
        pipe('Seat piping',[(.226*cos(a),.548,.226*sin(a)) for a in (tau*i/30 for i in range(30))],.010,'gold',True,6)


def stack(x, y, z, n, r=.05, t=.012, mat='gold'):
    ring=[(r*.95,0)]
    for i in range(n): ring+=[(r,i*t+t*.5),(r*.95,i*t+t)]
    lathe('Stack',ring+[(0,n*t)],mat,8 if r>.06 else 12,x,y,z,.3)


def sofa(x, z, ry, n, back=True):
    w=n*.94
    with at(x,0,z,0,ry):
        rbox('Sofa base',0,.17,0,w+.10,.20,.76,'mahogany',.02)
        for s in (-1,1):
            for t in (-1,1): lathe('Sofa foot',[(.02,0),(.035,.07),(.03,.08)],'gold',10,s*(w/2-.05),0,t*.30)
        for i in range(n):
            u=(i-(n-1)/2)*.94
            rbox('Cushion',u,.36,.04,.92,.20,.70,'leather',.055,3)
            if back:
                rbox('Back',u,.70,-.33,.92,.62,.20,'leather',.07,3)
                for a in (-.25,0,.25):
                    for b in (.60,.80): ball('Button',u+a,b,-.224,.017,'gold',rz=.010,seg=8,rings=6)
        if back:
            for s in (-1,1): rbox('Arm',s*(w/2+.09),.44,-.02,.18,.56,.80,'buttoned',.07,3)
            pipe('Sofa trim',[(-w/2-.17,.715,.36),(-w/2-.17,.715,-.38)],.012,'gold',n=6); pipe('Sofa trim',[(w/2+.17,.715,.36),(w/2+.17,.715,-.38)],.012,'gold',n=6)


begin('den-hall')
# --- slot bank: a black marble step edge, the sign above it and gold pilasters
for x in (-6.55,-3.35,3.35,6.55): pilaster(x,-Z,0)
rbox('Sign board',0,3.98,-Z+.10,6.1,1.42,.18,'panel',.03)
outline('Sign rim',rounded(6.1,1.42,.10,0,3.98,5),-Z+.20,.035,'gold',8)
outline('Sign line',rounded(5.62,.98,.05,0,3.98,4),-Z+.20,.012,'gold',6)
words('ネコポイ777',0,3.955,-Z+.20,.80,.07,'neon',.012,'YuGothB.ttc',1)
for s in (-1,1): plate('Sign paw',paw_loops(s*2.52,3.98,.17,-s*.2),.06,'gold',.012,2,-Z+.19)
rbox('Back ledge',0,3.22,-Z+.12,6.3,.08,.24,'gold',.02)
# back panel behind the machines
for i in range(3):
    u=(i-1)*2.05
    plate('Bank panel',[rounded(1.86,2.86,.06,u,1.66)],.04,'plinth',.012,2,-Z+.01); outline('Bank rim',rounded(1.72,2.72,.05,u,1.66,4),-Z+.055,.012,'gold',6)
# --- neon cats on both sides
for s in (-1,1):
    f=scaled(spline(catface,4),1.05,s*4.95,2.75)
    outline('Neon cat',f,-Z+.09,.026,'neon',8)
    for e in (-1,1):
        outline('Neon eye',oval(s*4.95+e*.24,2.76,.075,.11,16),-Z+.09,.018,'neonpink',6)
        for j in (-1,0,1): pipe('Neon whisker',[(s*4.95+e*.36,2.50+.05*j,-Z+.09),(s*4.95+e*.80,2.50+.14*j,-Z+.09)],.014,'neonpink',n=6)
    pipe('Neon mouth',spline([(s*4.95-.16,2.50,-Z+.09),(s*4.95-.07,2.45,-Z+.09),(s*4.95,2.55,-Z+.09),(s*4.95+.07,2.45,-Z+.09),(s*4.95+.16,2.50,-Z+.09)],5,False),.016,'neonpink',n=6)
# --- dado and cornice along the walls
def dado(a,b,z,ry):
    with at(0,0,0,0,ry):
        n=max(1,round((b-a)/1.35)); g=(b-a)/n
        rbox('Skirting',(a+b)/2,.10,-z+.03,b-a,.20,.06,'mahogany',.01)
        rbox('Dado rail',(a+b)/2,1.08,-z+.035,b-a,.08,.07,'mahogany',.012); pipe('Dado line',[(a,1.13,-z+.06),(b,1.13,-z+.06)],.010,'gold',n=5)
        for i in range(n): rbox('Dado panel',a+g*(i+.5),.62,-z+.018,g-.12,.74,.036,'mahogany',.014)
        rbox('Cornice',(a+b)/2,H-.10,-z+.05,b-a,.16,.10,'mahogany',.02); pipe('Cornice line',[(a,H-.20,-z+.10),(b,H-.20,-z+.10)],.018,'gold',n=6)
dado(-X,-3.6,Z,0); dado(3.6,X,Z,0); dado(-Z-8,Z,X,half); dado(-Z,Z+8,X,-half)
rbox('Cornice',0,H-.10,-Z+.05,7.2,.16,.10,'mahogany',.02)
# wall sconces, two on each side
for s in (-1,1):
    for z in ((-.1,4.6) if s<0 else (-1.7,4.75)):
        with at(s*(X-.02),2.55,z,0,-s*half):
            plate('Sconce plate',[oval(0,0,.10,.20,20)],.03,'gold',.008,2)
            for e in (-1,1):
                pipe('Sconce arm',spline([(0,-.08,.03),(e*.08,-.13,.12),(e*.15,-.05,.15)],5,False),.013,'gold',n=6)
                lathe('Sconce cup',[(.02,0),(.045,.03),(.05,.035),(0,.035)],'gold',14,e*.15,-.05,.15); lathe('Sconce flame',[(.024,0),(.034,.05),(.022,.11),(0,.15)],'bulb',12,e*.15,-.015,.15,2)

# --- cashier, along the left wall
cx=-5.05
rbox('Counter',cx,.53,-2.35,.55,1.06,3.5,'mahogany',.02)
rbox('Counter top',cx+.02,1.09,-2.35,.78,.07,3.66,'marble',.022,3)
rbox('Counter foot',cx+.02,.07,-2.35,.60,.14,3.54,'nero',.02)
with at(cx+.275,0,-2.35,0,half):
    for i in range(4):
        u=(i-1.5)*.84
        plate('Counter panel',[rounded(.72,.72,.04,u,.57)],.018,'wood',.006,2); outline('Counter panel rim',rounded(.66,.66,.03,u,.57,3),.020,.007,'gold',5)
        for l in paw_loops(u,.57,.17,(-.15,.15)[i%2],2,10): cushion('Counter paw',l,.018,.014,'gold')
rbox('Counter end',-6.05,.53,-.66,1.50,1.06,.12,'mahogany',.02); rbox('Counter end top',-6.05,1.09,-.66,1.60,.07,.30,'marble',.02)
# brass cage with two windows
for z in (-4.10,-2.35,-.60): lathe('Cage post',[(.045,1.12),(.045,1.17),(.028,1.20),(.028,2.52),(.045,2.55),(.045,2.60)],'gold',12,cx,0,z)
rbox('Cage beam',cx,2.66,-2.35,.14,.14,3.72,'gold',.02)
for i in range(29):
    z=-4.0+i*.118
    m=min(abs(z+3.22),abs(z+1.48))
    low=1.12 if m>.42 else 1.12+.62*sqrt(max(0,1-(m/.42)**2))+.02
    pipe('Cage bar',[(cx,low,z),(cx,2.60,z)],.0095,'gold',n=6)
for z in (-3.22,-1.48): pipe('Cage arch',[(cx,1.12+.64*sin(a),z+.43*cos(a)) for a in (pi*i/18 for i in range(19))],.017,'gold',n=6)
with at(cx+.02,0,-2.35,0,half):
    plate('Cage sign',[rounded(1.9,.52,.08,0,3.02)],.07,'panel',.016,2); outline('Cage sign rim',rounded(1.9,.52,.08,0,3.02,5),.072,.020,'gold',8)
    words('メダル両替',0,3.015,.075,.30,.03,'neon',0,'YuGothB.ttc',1)
# shelves of medals behind the bars
for j,y in enumerate((1.05,1.62,2.19)):
    rbox('Medal shelf',-6.84,y,-2.6,.30,.05,3.0,'wood',.008); pipe('Shelf line',[(-6.69,y,-4.1),(-6.69,y,-1.1)],.010,'gold',n=5)
    for i in range(12):
        z=-3.95+i*.245
        if (i*5+j*3)%7<5: stack(-6.84,y+.025,z,3+(i*7+j*5)%7,.085,.040)
        else: rbox('Medal box',-6.84,y+.13,z,.18,.20,.17,('leather','nero')[(i+j)%2],.012);
for z,n in ((-2.62,9),(-2.50,5),(-2.38,12),(-2.20,3)): stack(cx+.05,1.125,z,n,.055,.0135)
# the black cat who keeps the counter
with at(-5.88,1.02,-3.22,0,half,0,3.1): kitty('blackfur','blackfur','blackfur','gold',False,28)
lathe('Cat stool',[(.30,0),(.30,.03),(.06,.06),(.05,.50),(.26,.53),(.28,.58),(.0,.62)],'gold',24,-5.90,0,-3.22)

# --- exchange machine on the left wall, near the entrance
with at(-X+.42,0,2.25,0,half):
    profile('Changer',[(-.40,0),(.30,0),(.30,.86),(.40,.92),(.40,.98),(.24,1.12),(.18,1.86),(-.40,1.86)],-.46,.46,'lacquer',.014)
    plate('Changer front',[rounded(.80,.70,.04,0,.45)],.014,'red',.005,2,.30); outline('Changer rim',rounded(.80,.70,.04,0,.45,4),.315,.009,'gold',6)
    for l in paw_loops(0,.55,.30,0,3,12): cushion('Changer paw',l,.313,.024,'gold')
    with at(0,1.50,.213,-.081):
        plate('Screen frame',[rounded(.74,.56,.03)],.02,'gold',.007,2); plate('Screen',[rounded(.66,.48,.015)],.004,'black',.001,1,.019)
    for s in (-1,1): pipe('Changer edge',[(s*.462,.02,.30),(s*.462,.86,.302),(s*.462,.95,.40),(s*.462,1.12,.245),(s*.462,1.86,.182)],.011,'gold',n=6)
    rbox('Changer cup',0,.17,.33,.34,.12,.08,'deepgold',.012); rbox('Changer cup dark',0,.19,.368,.28,.07,.012,'black',.003)
    with at(.22,1.045,.325,-.86,0,0):
        with at(rx=half): lathe('Changer button',[(.055,0),(.055,.012),(.044,.018),(.040,.028),(0,.034)],'gold',22)
    rbox('Poi slot',-.16,1.045,.325,.16,.018,.022,'black',.002); rbox('Poi slot trim',-.16,1.045,.318,.20,.055,.022,'gold',.006)
    rbox('Changer head',0,2.06,-.10,.98,.40,.50,'lacquer',.03); outline('Changer head rim',rounded(.98,.40,.03,0,2.06,4),.152,.014,'gold',6)
    words('両 替',0,2.055,.15,.27,.03,'neon',0,'YuGothB.ttc',1)
    for s in (-1,1):
        with at(s*.34,2.24,-.06,0,0,-s*.14): plate('Changer ear',[spline([(-.12,-.02),(-.09,.14),(0,.26),(.09,.14),(.12,-.02)],5,False)],.10,'blackfur',.028,3,-.05); cushion('Changer ear in',spline([(-.07,.02),(-.05,.12),(0,.19),(.05,.12),(.07,.02)],5,False),.05,.006,'pink',2)

# --- showcase of the giant medal and the casino chips, right side
with at(5.35,0,-1.05):
    lathe('Pedestal',[(.72,0),(.72,.07),(.66,.10),(.60,.14),(.56,.20),(.56,.74),(.60,.79),(.66,.82),(.66,.87),(.63,.89),(0,.89)],'nero',48)
    for h,r in ((.115,.655),(.17,.585),(.765,.585),(.845,.668)): pipe('Pedestal ring',[(r*cos(a),h,r*sin(a)) for a in (tau*i/48 for i in range(48))],.012,'gold',True,6)
    for i in range(8):
        with at(0,0,0,0,i*tau/8):
            for l in paw_loops(0,.45,.13,0,2,8): cushion('Pedestal paw',l,.545,.018,'gold',2)
    lathe('Velvet',[(.56,.89),(.56,.905),(.50,.93),(0,.935)],'velvet',40)
    lathe('Display foot',[(.10,.93),(.10,.95),(.03,.97),(.025,1.02),(.05,1.04),(0,1.04)],'gold',20)
# --- curtained stage in the back right corner, kept for the next games
def curtain(x0,x1,z,h,depth=.09,pull=0):
    n=round((x1-x0)/.055); v,f=[],[]
    for i in range(n+1):
        x=x0+(x1-x0)*i/n
        for y in (.03,h*.35,h*.7,h):
            k=pull*sin(pi*min(1,y/h))
            v.append((x-k*(x-x0),y,z+depth*sin(i*1.05)*(1-.35*y/h)+.02*sin(i*2.7)))
    for i in range(n):
        for j in range(3): a=i*4+j; f.append((a,a+4,a+5,a+1))
    mesh('Curtain',v,f,'curtain',3)
with at(X,0,-4.05,0,-half):
    rbox('Stage step',0,.09,.36,2.5,.18,.72,'nero',.02); pipe('Stage line',[(-1.24,.17,.725),(1.24,.17,.725)],.012,'gold',n=6)
    curtain(-1.12,0.02,.20,3.0); curtain(-.02,1.12,.22,3.0)
    for s in (-1,1): lathe('Curtain post',[(.09,.18),(.09,.24),(.055,.27),(.055,3.10),(.09,3.13),(.09,3.20)],'gold',16,s*1.20,0,.24)
    rbox('Pelmet',0,3.28,.22,2.70,.22,.34,'mahogany',.03); outline('Pelmet rim',rounded(2.70,.22,.03,0,3.28,3),.395,.012,'gold',6)
    for i in range(6):
        u=-1.0+i*.4
        cushion('Swag',spline([(u-.21,3.20),(u-.10,3.02),(u,2.96),(u+.10,3.02),(u+.21,3.20)],5,False),.33,.05,'curtain',3); pipe('Fringe',spline([(u-.2,3.19,.37),(u,2.95,.39),(u+.2,3.19,.37)],8,False),.013,'gold',n=5)
rope([(5.62,-5.1),(5.62,-4.05),(5.62,-3.0)])
# --- lounge, right front
sofa(X-.62,2.75,-half,3); sofa(3.95,2.75,half,2,False)
with at(5.08,0,2.75):
    lathe('Table',[(.27,0),(.27,.02),(.10,.06),(.05,.12),(.045,.38),(.12,.43),(.30,.45),(.34,.455),(.34,.485),(.32,.50),(0,.50)],'gold',36)
    lathe('Table top',[(.40,.485),(.415,.50),(.415,.52),(.40,.535),(0,.535)],'marble',40)
    stack(.12,.535,.06,6,.05,.0125,'chipred'); stack(.02,.535,-.08,4,.05,.0125,'chipblack'); stack(.16,.535,-.06,2,.05,.0125,'chipwhite')
    for a,b in ((-.18,.10),(-.14,-.16)): lathe('Glass',[(.045,0),(.045,.006),(.008,.012),(.007,.09),(.03,.12),(.05,.17),(.046,.17),(.0,.115)],'crystal',14,a,.535,b)
# --- a palm in a gold pot beside the counter and one by the entrance
for x,z,s in ((-6.35,-5.25,1.0),(6.35,5.25,.92),(-6.35,5.25,.92)):
    with at(x,0,z,0,x,0,s):
        lathe('Pot',[(.20,0),(.27,.10),(.30,.36),(.33,.40),(.33,.44),(.28,.44),(.27,.40),(0,.40)],'gold',24)
        lathe('Trunk',[(.05,.40),(.04,.9),(.045,1.0),(0,1.02)],'wood',10)
        for i in range(11):
            a=i*2.39996; r=.62+.16*(i%3); up=.55-.05*(i%4); q=spline([(0,1.0,0),(r*.35*cos(a),1.0+up*.75,r*.35*sin(a)),(r*.75*cos(a),1.0+up*.80,r*.75*sin(a)),(r*1.05*cos(a),1.0+up*.28,r*1.05*sin(a))],4,False)
            pipe('Stem',q,[.012]*(len(q)-1)+[.003],'leafdark',n=4)
            for k in range(3,len(q)-1):
                for e in (-1,1):
                    p=Vector(q[k]); d=Vector((-sin(a),0,cos(a)))*e; out=Vector((cos(a),-.35,sin(a)))
                    l=.26*sin(pi*(k/len(q))*.86+.25)
                    t=p+d*l+out*l*.55; m=p+d*l*.5+out*l*.18+Vector((0,.03,0))
                    mesh('Leaf',[p,m+out*.03,t,m-out*.035],[(0,1,2,3)],'leaf' if (i+k)%2 else 'leafdark',3)
# --- chandelier
with at(0,.92,1.1,0,0,0,.82):
    pipe('Chain',[(0,4.98,0),(0,4.45,0)],.018,'gold',n=6); lathe('Rose',[(.0,4.92),(.22,4.95),(.26,5.0)],'gold',24)
    lathe('Hub',[(0,3.62),(.05,3.66),(.09,3.76),(.05,3.90),(.12,4.02),(.05,4.16),(.09,4.30),(.03,4.46),(0,4.47)],'gold',20)
    for r,h,n in ((.92,3.86,12),(.52,4.18,8)):
        pipe('Ring',[(r*cos(a),h,r*sin(a)) for a in (tau*i/48 for i in range(48))],.022,'gold',True,8)
        for i in range(n):
            a=i*tau/n; u,w=cos(a),sin(a)
            if i%2==0: pipe('Arm',spline([(.05*u,h-.02,.05*w),(r*.5*u,h-.14,r*.5*w),(r*u,h,r*w)],5,False),.014,'gold',n=6)
            lathe('Candle cup',[(.02,.0),(.05,.035),(.055,.045),(0,.045)],'gold',12,r*u,h+.01,r*w); lathe('Candle',[(.024,0),(.036,.05),(.024,.12),(0,.17)],'bulb',10,r*u,h+.05,r*w,2)
        for i in range(n*2):
            a=(i+.5)*tau/n/2
            for k in range(2): ball('Crystal',r*cos(a),h-.06-.075*k,r*sin(a),.020-.003*k,'crystal',.034-.004*k,seg=6,rings=4)
    ball('Crystal',0,3.50,0,.07,'crystal',.10,seg=12,rings=8)
pack('den-hall')

# --- the stool belongs to each machine, the bulbs of the sign are lit by the game
begin('den-stool'); stool(0,0); pack('den-stool')
save('den')
