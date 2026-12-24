"""Izakaya "no name": eight-mat room with shoji, an alcove and a serving hatch.
Blender -b --factory-startup --python tools/blender/zashiki.py"""
from pathlib import Path
exec((Path(__file__).parent/'barware.py').read_text(encoding='utf-8'))
wood,wood2,wood3,pale='c98640','9c5f28','6b3a1c','dcae72'
lacquer,lacquer2='4a281a','2c1510'
white,blue='f4f6f6','4d52c8'

# One sliding screen, 1.5 wide and 2.5 high. Back at z=0, faces +Z.
begin('Shoji')
W,H=1.5,2.5
box('Paper',0,1.55,.03,W-.1,1.84,.012,'glow_fff6e2')
for s in (-1,1):box('Stile',s*(W/2-.035),H/2,.035,.07,H,.05,wood)
for y,h in ((.04,.08),(.6,.07),(H-.04,.08)):box('Rail',0,y,.035,W-.14,h,.05,wood)
for i in range(1,5):box('Muntin',-W/2+.07+i*(W-.14)/5,1.55,.045,.018,1.83,.02,pale)
for i in range(1,7):box('Muntin',0,.64+i*1.82/7,.045,W-.14,.018,.02,pale)
box('Skirt board',0,.32,.03,W-.14,.5,.02,pale)
for y in (.2,.32,.44):box('Skirt batten',0,y,.044,W-.14,.022,.014,wood)
box('Finger pull',.6,1.02,.062,.05,.16,.006,wood3)
export('zashiki-shoji',0)

# Alcove 3.0 wide and 1.35 deep behind the wall plane z=0.
begin('Alcove')
W,D=3.0,1.35
for s in (-1,1):box('Side',s*(W/2+.03),1.7,-D/2-.03,.06,3.4,D,'f1f3e4')
box('Back',0,1.7,-D-.03,W+.12,3.4,.06,'f8faec')
box('Ceiling',0,3.0,-D/2-.05,W,.05,D,wood2)
box('Floor',0,.12,-D/2,W,.16,D,'8a4526')
for i in range(3):box('Floor grain',0,.202,-.3-i*.38,W-.1,.004,.05+.03*(i%2),'a35a34')
box('Front sill',0,.11,.02,W,.22,.1,wood)
box('Lintel',0,2.66,.02,W,.16,.1,wood)
export('zashiki-alcove',3)

# Dark log post beside the alcove, slightly crooked, with knots.
begin('Log post')
turn('Log',[(0,.16),(.4,.15),(.9,.165),(1.5,.145),(2.1,.155),(2.7,.14),(3.4,.15)],'4b1f1a',n=11)
for y,a,r in ((.7,.3,.05),(1.35,1.1,.06),(1.9,-.5,.045),(2.45,.6,.05)):
    o=turn('Knot',[(0,r),(.02,r*.8),(.035,r*.3),(.036,.003)],'2d100e',n=8)
    upright([list(group.objects)[-1]],0,0,0)
    list(group.objects)[-1].data.transform(Matrix.Translation((0,-.145,y)))
    list(group.objects)[-1].data.transform(Matrix.Rotation(a,4,'Z'))
for i in range(6):
    a=i*tau/6+.2
    beam('Bark line',(.155*sin(a),.1+i*.12,.155*cos(a)),(.15*sin(a+.12),2.9-i*.15,.15*cos(a+.12)),.014,'6a322a')
export('zashiki-post',8)

# Hanging scroll without its writing. Back at z=0.
begin('Scroll')
box('Mount',0,0,.02,.86,2.0,.02,'6d5a94')
for y,h in ((.86,.2),(-.86,.2)):box('Mount band',0,y,.026,.86,h,.02,'5a2a62')
for y in (.66,-.66):box('Mount line',0,y,.03,.86,.07,.02,'8d3f7a')
box('Paper edge',0,0,.032,.62,1.16,.02,'9c8a4e');box('Paper',0,0,.036,.56,1.1,.02,'efe6bd')
beam('Top rod',(-.46,1.0,.04),(.46,1.0,.04),.05,lacquer2);beam('Roller',(-.5,-1.0,.05),(.5,-1.0,.05),.08,lacquer2)
for s in (-1,1):beam('Cord',(s*.36,1.0,.04),(0,1.26,.02),.018,lacquer2)
export('zashiki-scroll',10)

# The house joke: a squid arranged head down in a flower jar.
begin('Squid vase')
turn('Vase',[(0,.13),(.03,.15),(.18,.21),(.34,.23),(.47,.18),(.53,.12),(.58,.13),(.62,.16),(.6,.13),(.5,.1),(.499,.004)],'6a5f4b',n=16)
turn('Vase glaze',[(.3,.233),(.36,.231),(.46,.187)],'8a7d64',n=16)
turn('Squid head',[(.5,.09),(.72,.1),(.8,.07),(.801,.004)],'f2a9b4',n=12)
for s in (-1,1):
    turn('Squid eye',[(0,.022),(.014,.018),(.015,.002)],'1d1512',n=8)
    upright([list(group.objects)[-1]],s*.045,.69,.092)
for i in range(7):
    a=i*tau/7;x,z=.05*sin(a),.05*cos(a)
    path=[(x,.78,z),(x*2.2,.95,z*2.2),(x*2.6,1.1,z*2.6),(x*4,1.2,z*4)]
    for p,q in zip(path,path[1:]):beam('Tentacle',p,q,.035,'e8909f')
export('zashiki-vase',12)

# Low lacquered table 2.7 square with flasks, cups and two dishes.
begin('Low table')
box('Top',0,.47,0,2.7,.08,2.7,lacquer);box('Top edge',0,.42,0,2.74,.07,2.74,lacquer2)
gloss(0,.51,0,2.6,2.6,lacquer,'6b3d28')
for sx in (-1,1):
    box('Apron',sx*1.2,.34,0,.06,.12,2.4,lacquer2);box('Apron',0,.34,sx*1.2,2.4,.12,.06,lacquer2)
    for sz in (-1,1):
        turn('Leg',[(0,.1),(.05,.12),(.1,.075),(.22,.09),(.3,.13),(.4,.14)],lacquer2,sx*1.16,0,sz*1.16,10)
Y=.52
def flask(x,z):
    turn('Tokkuri',[(0,.075),(.02,.1),(.14,.125),(.24,.09),(.32,.035),(.4,.032),(.43,.048),(.42,.03)],white,x,Y,z,12)
    turn('Brush band',[(.15,.1265),(.185,.1155)],blue,x,Y,z,12);turn('Brush line',[(.1,.121),(.115,.1235)],blue,x,Y,z,12)
for x,z in ((-.75,.15),(-.12,-.1),(.14,-.42)):flask(x,z)
before=set(group.objects);flask(0,0)
fallen=[o for o in group.objects if o not in before]
for o in fallen:
    o.data.transform(Matrix.Translation((0,0,-Y)))
    o.data.transform(Matrix.Rotation(pi/2,4,'Y'));o.data.transform(Matrix.Rotation(-.5,4,'Z'))
    o.data.transform(Matrix.Translation((.3,-.28,Y+.12)))
for x,z in ((-.52,.42),(-.4,.72),(.62,-.55),(.75,.5),(.05,.85)):
    turn('Cup',[(0,.04),(.09,.055),(.09,.045),(.03,.036),(.031,.003)],white,x,Y,z,10)
def dish(x,z,r,c):turn('Dish',[(0,r*.6),(.02,r*.7),(.055,r),(.05,r*.9),(.025,r*.55),(.026,.004)],c,x,Y,z,16)
dish(-.62,-.66,.27,'3d5a7a')
for i in range(12):
    a=i*2.4;r=.045+.013*i
    beam('Bean pod',(-.62+r*sin(a)-.05,Y+.06+.012*(i%3),-.66+r*cos(a)),(-.62+r*sin(a)+.05,Y+.075+.012*(i%3),-.66+r*cos(a)+.03),.036,'7fae45' if i%2 else '96c25a')
dish(.72,.02,.3,'b9a98a')
for i in range(3):
    a=i*tau/3+.3
    with Placed(.72+.115*sin(a),Y+.035,.02+.115*cos(a),a):
        slab('Rice ball',outline([(-.1,.08,.04),(.1,.08,.04),(0,-.1,.04)],3),0,.07,'e8c98f')
        slab('Toasted top',outline([(-.085,.068,.035),(.085,.068,.035),(0,-.08,.035)],3),.07,.006,'b06a26')
        box('Seaweed',0,.037,.055,.09,.086,.06,'20261c')
export('zashiki-table',14)

# Floor cushion 1.1 across, pinched corners and tassels.
begin('Cushion')
n=8;c1,c2,c3='63345a','74406a','7f4a75'
def swell(sign,base):
    pts,faces=[],[]
    for j in range(n+1):
        for i in range(n+1):
            u,v=i/n*2-1,j/n*2-1
            x=.53*u*(.93+.07*v*v);z=.53*v*(.93+.07*u*u)
            pts.append((x,base+sign*.095*((1-u**4)*(1-v**4))**.5,z))
    for j in range(n):
        for i in range(n):
            a=j*(n+1)+i;q=(a,a+n+1,a+n+2,a+1)
            faces.append(q if sign>0 else q[::-1])
    return pts,faces
# Three shades from the seams to the crown make the filling readable.
pts,faces=swell(1,.1)
def ringed(lo,hi):return [q for i,q in enumerate(faces) if lo<=max(abs(i%n-3.5),abs(i//n-3.5))<hi]
for lo,hi,c in ((3,9,c1),(2,3,c2),(0,2,c3)):part('Cushion top',pts,ringed(lo,hi),c)
part('Cushion side',*swell(-1,.1),'4d2646')
for sx in (-1,1):
    beam('Piping',(sx*.5,.1,-.5),(sx*.5,.1,.5),.03,'4d2646');beam('Piping',(-.5,.1,sx*.5),(.5,.1,sx*.5),.03,'4d2646')
for a in (0,pi/2):beam('Stitch',(-.09*cos(a),.197,-.09*sin(a)),(.09*cos(a),.197,.09*sin(a)),.018,'c08db2')
for sx in (-1,1):
    for sz in (-1,1):beam('Tassel',(sx*.52,.1,sz*.52),(sx*.6,.04,sz*.6),.035,c3)
export('zashiki-cushion',19)

# Large sake bottle that rolled away. Lies along X, label up.
begin('Rolled bottle')
turn('Glass',[(0,.15),(.02,.165),(.68,.165),(.86,.09),(1.06,.05),(1.1,.06),(1.14,.055)],'8f5a5c',n=16)
turn('Stopper',[(1.13,.05),(1.18,.05),(1.181,.003)],'e8dfc8',n=10)
turn('Label',[(.14,.168),(.6,.168)],'efe4c6',n=16)
for i,ch in enumerate('名無し'):lettering(ch,0,.51-i*.14,.176,.14,.02,'1d1512',0,1)
for o in list(group.objects):
    o.data.transform(Matrix.Rotation(-.8,4,'Z'))
    o.data.transform(Matrix.Rotation(pi/2,4,'Y'));o.data.transform(Matrix.Translation((-.55,0,.17)))
export('zashiki-bottle',21)

# Serving hatch: opening 1.9 wide above a boarded front, kitchen shelf behind.
begin('Serving hatch')
W,H0,H1,D=1.9,.98,2.42,1.0
for i in range(7):box('Front board',0,.07+i*.14,.03,W,.125,.05,wood if i%2 else 'b87432')
box('Front back',0,H0/2,0,W,H0,.03,wood3)
box('Ledge',0,H0+.03,.05,W+.06,.06,.42,wood)
for s in (-1,1):box('Hatch side',s*(W/2+.03),1.7,-D/2,.06,1.5,D-.04,'3a2c26')
box('Hatch back',0,1.7,-D,W+.12,1.5,.05,'2e2420');box('Hatch floor',0,H0-.02,-D/2-.05,W,.05,D-.1,'6b4a30');box('Hatch roof',0,H1+.03,-D/2-.02,W,.05,D,'3a2c26')
box('Kitchen shelf',0,1.78,-D+.2,W,.05,.34,wood2)
for i in range(6):bottle(-.75+i*.29,1.0,-D+.24,('3c6b3f','6b4327','3c6b3f')[i%3],'efe4c6','e8dfc8')
for i in range(5):
    for j in range(2+i%2):turn('Bowl',[(0,.06),(.08,.12),(.08,.1),(.02,.05)],('8f2a22','e6dcc4')[i%2],-.72+i*.34,1.81+j*.05,-D+.2,12)
box('Hatch lamp',0,H1-.02,-.3,1.3,.03,.08,'glow_ffd58a')
box('Tray',.42,H0+.08,.06,.6,.03,.34,lacquer2)
for x in (.28,.52):turn('Tokkuri',[(0,.05),(.12,.075),(.24,.028),(.3,.036)],white,x,H0+.09,.06,10)
for s in (-1,1):box('Jamb',s*(W/2+.02),1.25,.03,.09,2.5,.1,wood)
export('zashiki-hatch',24)

# Red paper lantern with the shop name. Hangs from the origin.
begin('Lantern')
beam('Cord',(0,0,0),(0,-.3,0),.02,lacquer2)
prof=[(-1.06,.17)]
for i in range(9):
    y=-1.04+i*.085;r=.3-.09*abs((i-4)/4)**2.4
    prof+=[(y,r-.018),(y+.042,r)]
prof.append((-.33,.17))
turn('Paper',prof,'glow_d6321e',n=18)
for y in (-1.1,-.35):turn('Cap',[(y,.004),(y+.001,.18),(y+.06,.18),(y+.061,.004)],lacquer2,n=16)
for i,ch in enumerate('名無し'):lettering(ch,0,-.5-i*.2,.292,.19,.02,'1d1512',0,1)
export('zashiki-lantern',28)

# Regulars' bottles with name tags and a beckoning cat. Wall mounted, faces +Z.
begin('Bottle shelf')
W=3.4
for y in (0,.86):
    box('Shelf',0,y,.2,W,.06,.4,wood2);box('Shelf lip',0,y+.05,.39,W,.05,.025,wood)
for x in (-W/2,0,W/2):box('Upright',x,.62,.18,.06,1.36,.36,wood3)
for i in range(7):
    x=-1.48+i*.225;bottle(x,.03,.2,('3c6b3f','6b4327','2f5a66')[i%3],'efe4c6','e8dfc8')
    box('Name tag',x,.36,.315,.1,.15,.012,pale)
for i in range(6):
    x=.22+i*.24;bottle(x,.03,.2,('6b4327','8f5a5c')[i%2],'efe4c6','c8302a')
    box('Name tag',x,.36,.315,.1,.15,.012,pale)
for i in range(4):turn('Sake cup box',[(0,.09),(.14,.09),(.14,.075),(.02,.07),(.021,.004)],pale,-1.45+i*.27,.89,.2,4)
with Placed(.85,.89,.2):
    turn('Cat body',[(0,.13),(.05,.16),(.2,.13),(.27,.09)],white,n=14);turn('Cat head',[(.24,.06),(.28,.125),(.38,.145),(.47,.1),(.5,.004)],white,n=14)
    for s in (-1,1):extrude('Cat ear',[(s*.085-.045,.45),(s*.085+.045,.45),(s*.1,.55)],.0,.05,white)
    beam('Raised paw',(.13,.18,.03),(.17,.48,.07),.075,white);turn('Collar',[(.235,.1),(.265,.108)],'c8302a',n=14)
    for s in (-1,1):box('Cat eye',s*.05,.385,.138,.022,.035,.012,'1d1512')
    box('Coin',-.02,.12,.16,.09,.14,.02,'e0b23c')
for i in range(3):turn('Stored jar',[(0,.1),(.16,.13),(.24,.09),(.25,.1),(.26,.004)],('6a5f4b','3d5a7a','8a4526')[i],-.28+i*.31,.89,.2,12)
export('zashiki-shelf',31)

# Shoe lockers with wooden key tags; sandals and boots on top. Faces +Z.
begin('Shoe lockers')
W=1.8
box('Locker body',0,.55,.2,W,1.06,.38,wood2);box('Locker top',0,1.1,.21,W+.08,.06,.44,wood);box('Locker foot',0,.03,.2,W-.1,.06,.34,wood3)
for r in range(3):
    for c in range(5):
        x,y=-.7+c*.35,.24+r*.32
        box('Locker door',x,y,.4,.32,.29,.025,pale);box('Key tag',x+.09,y,.425,.07,.13,.025,wood3 if (r*5+c)%4 else 'efe4c6')
for x in (-.55,-.33):
    box('Sandal',x,1.19,.2,.16,.03,.34,pale)
    for z in (.1,.28):box('Sandal tooth',x,1.155,z,.14,.05,.04,pale)
    for s in (-1,1):beam('Thong',(x,1.21,.13+.17),(x+s*.06,1.21,.16),.022,'c8302a')
export('zashiki-lockers',35)

# Square paper ceiling lamp, hangs from the origin.
begin('Paper lamp')
for s in (-1,1):beam('Cord',(s*.3,0,0),(s*.3,-.5,0),.02,lacquer2)
box('Lamp paper',0,-.72,0,1.24,.36,1.24,'glow_ffefc8')
for y in (-.52,-.92):
    for s in (-1,1):box('Lamp rail',s*.64,y,0,.06,.06,1.34,wood);box('Lamp rail',0,y,s*.64,1.34,.06,.06,wood)
for sx in (-1,1):
    for sz in (-1,1):box('Lamp post',sx*.64,-.72,sz*.64,.06,.44,.06,wood)
    box('Lamp slat',sx*.21,-.72,.63,.02,.36,.02,wood);box('Lamp slat',sx*.21,-.72,-.63,.02,.36,.02,wood)
    box('Lamp slat',.63,-.72,sx*.21,.02,.36,.02,wood);box('Lamp slat',-.63,-.72,sx*.21,.02,.36,.02,wood)
export('zashiki-lamp',38)
save('zashiki')
