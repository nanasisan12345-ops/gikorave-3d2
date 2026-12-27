"""The parts of the shop fronts that move: goldfish, the neon cat of the game hall, the
octopus on the takoyaki stand, the eyes of the spectacles board, the great record, the
cuckoo clock, the scissors, the weathercock, the observatory, the speech bubbles and the
udon sticks. Each part is modelled
around its own pivot; src/lively.js puts it back on the front it was taken from.
blender -b --factory-startup --python-exit-code 1 --python tools/blender/lively.py"""
from pathlib import Path
from random import Random
exec((Path(__file__).parent/'shopkit.py').read_text(encoding='utf-8'))


def done(name):
    offset[0]+=4;export('move-'+name,offset[0])


def tube(points, z, t, c, closed=True):
    k=len(points)
    for i in range(k if closed else k-1):
        a,b=points[i],points[(i+1)%k];beam('Neon',(a[0],a[1],z),(b[0],b[1],z),t,c)


# ---- The house of the hackers: a camera that looks about, a ventilator, a dish and a red lamp.
begin('Spy camera')
box('Eye arm',0,.05,-.09,.05,.05,.2,'8d8a9c');box('Eye body',0,0,.1,.17,.15,.4,'eceaf2');box('Eye hood',0,.085,.13,.2,.025,.44,'cfccda');post('Eye glass',0,0,0,0,.001,'15151a')
front('Eye lens',oval(0,0,.055,n=10),.3,.33,'15151a');front('Eye glint',oval(.012,.014,.022,n=8),.33,.334,'glow_7db8ff');box('Eye base',0,.05,-.2,.13,.18,.04,'8d8a9c')
done('spycam')
begin('Vent blades')
for i in range(5):
    a=i*tau/5;c,s=cos(a),sin(a)
    front('Blade',[(.03*c+.035*s,.03*s-.035*c),(.19*c+.065*s,.19*s-.065*c),(.2*c-.03*s,.2*s+.03*c),(.03*c-.03*s,.03*s+.03*c)],-.008,.008,('a8a5ba','8f8ca4')[i%2])
front('Blade hub',oval(0,0,.045,n=8),-.012,.02,'4a4858')
done('spyfan')
begin('Dish')
n=14;v=[];f=[]
for j,(r,z) in enumerate(((.02,0),(.2,.03),(.36,.1),(.47,.19))):v+=[(r*cos(i*tau/n),r*sin(i*tau/n)+.06,z) for i in range(n)]
for j in range(3):
    for i in range(n):q=(i+1)%n;f.append((j*n+i,j*n+q,j*n+n+q,j*n+n+i))
part('Dish',v,f,'d8d4e4');part('Dish back',[(x,y,z-.02) for x,y,z in v],[t[::-1] for t in f],'9a96ac')
for i in range(3):a=i*tau/3+.5;beam('Dish arm',(.42*cos(a),.42*sin(a)+.06,.17),(0,.06,.44),.018,'5a5f70')
box('Dish horn',0,.06,.45,.08,.08,.1,'3a3d48');box('Dish neck',0,0,-.05,.1,.16,.1,'5a5f70')
done('spydish')
begin('Red lamp')
box('Lamp',0,0,0,.05,.05,.03,'glow_ff3a2c')
done('spyled')

# ---- Goldfish, white so that each one can be tinted. It looks along +X.
begin('Goldfish')
rings=[(-.25,.035),(-.17,.075),(-.05,.145),(.08,.175),(.19,.145),(.27,.075)];n=9
v=[(x,r*cos(i*tau/n)+.012,r*.62*sin(i*tau/n)) for x,r in rings for i in range(n)]+[(-.28,.01,0),(.305,.005,0)]
f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rings)-1) for i in range(n)]
f+=[(len(v)-2,(i+1)%n,i) for i in range(n)]+[(len(v)-1,(len(rings)-1)*n+i,(len(rings)-1)*n+(i+1)%n) for i in range(n)]
part('Body',v,f,'ffffff')
fin='f4dcd2'
for s in (-1,1):front('Tail',[(-.22,.01),(-.30,s*.06),(-.44,s*.2),(-.57,s*.19),(-.50,s*.08),(-.42,.0)],-.012,.012,fin)
front('Back fin',[(.12,.17),(.02,.27),(-.12,.25),(-.10,.13)],-.011,.011,fin)
front('Belly fin',[(.04,-.14),(-.05,-.25),(-.13,-.22),(-.08,-.11)],-.011,.011,fin)
for s in (-1,1):
    front('Eye',oval(.185,.045,.036,n=8),*sorted((s*.072,s*.098)),'14161b')
    solid('Side fin',[(.10,-.03),(-.02,-.10),(-.06,-.05),(.0,-.01)],0,.012,lambda u,w,t:(u,w,s*(.105+.35*(.10-u)+t)),fin)
done('fish')

# ---- The neon cat: face, eyes, whiskers. Its middle is (0,5.56) on the front.
night,neon,neonp='1d1922','glow_ffc14a','glow_ff7fa6'
def smooth(points, n=3):
    out=[];k=len(points)
    for i in range(k):
        p=[Vector(points[(i+j)%k]) for j in (-1,0,1,2)]
        for s in range(n):
            t=s/n;out.append(tuple(.5*(2*p[1]+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3)))
    return out
begin('Neon cat')
face=[(1.62*x,1.62*y) for x,y in smooth([(-.52,.12),(-.56,-.14),(-.40,-.38),(-.16,-.48),(.16,-.48),(.40,-.38),(.56,-.14),(.52,.12),(.50,.34),(.52,.62),(.34,.50),(.20,.36),(-.20,.36),(-.34,.50),(-.52,.62),(-.50,.34)])]
front('Cat face',face,.07,.20,night);tube(face,.22,.055,neon)
for s in (-1,1):
    front('Cat ear',[(s*.50,.58),(s*.58,.74),(s*.74,.86),(s*.72,.60)],.20,.23,neonp)
    beam('Mouth',(0,-.44,.24),(s*.13,-.52,.24),.03,neonp);beam('Mouth',(s*.13,-.52,.24),(s*.25,-.46,.24),.03,neonp)
front('Nose',[(-.08,-.30),(.08,-.30),(0,-.41)],.20,.25,neonp)
done('catface')
begin('Neon cat eye');front('Cat eye',oval(0,0,.13,.19,14),.20,.24,neon);done('cateye')
begin('Neon cat pupil');front('Pupil',oval(0,0,.045,.15,10),.24,.26,night);done('catpupil')
begin('Neon cat wink');tube([(-.17,-.05),(-.10,.035),(0,.07),(.10,.035),(.17,-.05)],.22,.05,neon,False);done('catwink')
begin('Neon cat whiskers')
for j in (-1,0,1):beam('Whisker',(0,.07*j,.25),(.66,-.02+.20*j,.25),.03,neonp)
done('whisker')
begin('Wink star');front('Star',[((.17 if i%2 else .05)*sin(i*tau/8),(.17 if i%2 else .05)*cos(i*tau/8)) for i in range(8)],0,.03,'glow_fff3c4');done('winkstar')

# ---- The octopus. Its head stands on the roof at (0,3.9,-1.5).
pink,pink2='ee6a4a','d9533a'
begin('Octopus head')
dome('Octopus',0,1.15,0,1.22,1.25,pink,20,6);dome('Octopus',0,1.15,0,1.22,.75,pink,20,4,True);post('Neck',0,0,.85,0,.95,pink,18,.85)
for k in range(2):
    v=[(r*1.04*cos(i*tau/20),y-3.9,r*1.04*sin(i*tau/20)) for y,r in ((5.42+k*.17,1.2-k*.04),(5.59+k*.17,1.16-k*.05)) for i in range(20)]
    part('Headband',v,[(i,i+20,(i+1)%20+20,(i+1)%20) for i in range(20)],('fffaf0','2f5f9c')[k])
done('octohead')
begin('Octopus headband ends')
beam('Band knot',(0,0,0),(.55,.35,.12),.16,'fffaf0');beam('Band knot',(0,0,0),(.6,-.1,.12),.16,'fffaf0');dome('Knot',0,-.1,0,.13,.22,'fffaf0',8,2)
done('octoband')
begin('Octopus mouth');front('Mouth',oval(0,0,.24,n=12),0,.4,pink2);front('Mouth hole',oval(0,0,.14,n=10),.4,.42,'7a231a');done('octomouth')
begin('Octopus eye');front('Eye',oval(0,0,.25,.3,12),0,.17,'fffdf6');done('octoeye')
begin('Octopus pupil');front('Pupil',oval(0,0,.12,.16,10),.17,.20,black);front('Eye shine',oval(-.03,.07,.04,n=6),.20,.21,'ffffff');done('octopupil')
def arm(i,first=0,last=5,origin=(0,0,0)):
    s=(i-3.5)/3.5;x0=s*.9;x1=s*3.1;o=Vector(origin)
    pts=[tuple(Vector(p)-o) for p in [(x0,4.2,-1.1),(x0+(x1-x0)*.45,4.12,-.55),(x0+(x1-x0)*.8,4.08,-.05),(x1,3.75,.22),(x1+.12*(1 if s>0 else -1),3.42+.1*(i%2),.24),(x1+.02,3.3+.1*(i%2),.24)]]
    for k in range(first,last):beam('Arm',pts[k],pts[k+1],.34-.045*k,pink)
    for k in (1,2,3):
        if first<=k<=last and (first or k<last or last==5):front('Sucker',oval(pts[k][0],pts[k][1]-.02,.07,n=7),pts[k][2]+.15,pts[k][2]+.19,'fbd3c4')
begin('Octopus arms')
for i in range(8):arm(i,0,2 if i==0 else 5)
done('octoarms')
# The arm at one end lets go of the roof to wave.
begin('Octopus waving arm');arm(0,2,5,(-.9-2.2*.8,4.08,-.05));dome('Shoulder',0,-.12,0,.15,.24,pink,8,3);done('octohand')

# ---- Eyes of the spectacles board, (±.67,4.74) on the front.
begin('Board eye')
q=[(.1,5.12),(1.22,5.26),(1.2,4.5),(.96,4.22),(.3,4.26),(.14,4.6)];front('Eye',[((x-.67)*.68,(y-4.74)*.68) for x,y in q],.52,.54,'fbfbf8')
done('specseye')
begin('Board pupil');front('Pupil',oval(0,0,.16,.2,12),.54,.56,'3b3f45');front('Shine',oval(-.05,.08,.045,.055,8),.56,.565,'fbfbf8');done('specspupil')

# ---- Record (-1.25,4.62): the label shows that it turns. Tone arm on its base (.95,5.75).
pop='f0a02e'
begin('Great record');front('Vinyl',oval(0,0,1.45,n=32),.03,.14,'0d0c12')
for r in (.72,.9,1.08,1.26,1.38):ring('Groove',0,0,r-.012,r+.012,.14,.143,'4a4a5a',26)
front('Label',oval(0,0,.54,n=20),.14,.17,pop);front('Label half',oval(0,0,.54,n=12,a0=0,a1=pi),.17,.18,'fff3d2');front('Label paw',oval(0,-.27,.11,.09,10),.17,.185,'c8342e')
for a in (-.6,-.2,.2,.6):front('Label toe',oval(.16*sin(a*1.4),-.27+.17*cos(a*1.4),.038,n=7),.17,.185,'c8342e')
front('Label note',[(-.05,.16),(.0,.16),(.0,.42),(.17,.36),(.17,.42),(-.05,.49)],.18,.19,'2a8f8a');front('Label note',oval(-.07,.16,.075,.055,8),.18,.19,'2a8f8a');done('disc')
begin('Tone arm');beam('Tone arm',(0,0,.27),(-.23,-1.15,.27),.075,'d8dfe3');beam('Tone arm',(-.23,-1.15,.27),(-1.07,-1.63,.27),.075,'d8dfe3');beam('Cartridge',(-1.0,-1.59,.25),(-1.30,-1.77,.25),.17,pop);done('tonearm')

# ---- Clock house: hands about (0,5.3) pointing to twelve, bird, shutter, pendulum.
iron2,leaf='20201f','4f7a3c'
begin('Hour hand');front('Hand',[(-.05,-.12),(.05,-.12),(.07,.42),(0,.62),(-.07,.42)],.18,.21,iron2);done('hourhand')
begin('Minute hand');front('Hand',[(-.035,-.18),(.035,-.18),(.045,.72),(0,.92),(-.045,.72)],.215,.24,iron2);front('Boss',oval(0,0,.1,n=10),.2,.27,gold);done('minutehand')
begin('Cuckoo');beam('Perch',(0,-.26,-.1),(0,-.26,.6),.05,wood);dome('Cuckoo',0,-.20,.45,.15,.3,'5f9fc4',9,3);dome('Breast',0,-.17,.5,.115,.2,'f4e6c6',8,3);dome('Cuckoo head',0,.06,.5,.12,.14,'5f9fc4',9,3)
beam('Beak',(0,.12,.59),(0,.10,.75),.05,'f2a02e');beam('Tail',(0,-.14,.36),(0,-.02,.12),.1,'3f6f94')
for s in (-1,1):dome('Eye',s*.075,.12,.58,.022,.03,'14161b',6,2);solid('Wing',[(.55,-.12),(.32,.0),(.22,-.10),(.40,-.17)],0,.03,lambda u,v,w,s=s:(s*(.13+w),v,u),'3f6f94')
done('cuckoo')
begin('Cuckoo shutter');box('Shutter',-.165,0,.015,.32,.66,.03,leaf);box('Shutter panel',-.165,0,.034,.22,.52,.012,'638f48');front('Heart',[(-.165,-.09),(-.25,.0),(-.25,.06),(-.21,.09),(-.165,.055),(-.12,.09),(-.08,.06),(-.08,.0)],.04,.048,'fbf3dc');done('shutter')
begin('Pendulum');beam('Rod',(0,.0,.0),(0,-1.2,.0),.035,gold);front('Bob',oval(0,-1.28,.17,n=18),-.02,.03,gold);front('Bob face',oval(0,-1.28,.12,n=16),.03,.036,'fff0b8');dome('Hook',0,-.04,0,.04,.06,gold,6,2);done('pendulum')

# ---- Scissors about their screw (2.75,4.95), and the striped poles of the barber.
for s,name in ((-1,'bladea'),(1,'bladeb')):
    z=-.02+.03*s;begin('Scissor half');front('Blade',[(-.12,-.07-s*.02),(.2,-.075),(1.95,s*.36-.03),(1.95,s*.36+.03),(.2,.075),(-.12,.07-s*.02)],z-.03,z+.03,'d8dfe3')
    beam('Shank',(.05,0,z),(-.75,-s*.2,z),.12,'c8342e');ring('Finger ring',-1.03,-s*.27,.17,.29,z-.05,z+.05,'c8342e',14);done(name)
def swirl(y1,r,cols=('d23a34','f6f6f2','2f5fa8','f6f6f2'),n=12,m=10):
    for k in range(len(cols)):
        v=[(r*cos(i*tau/n),y1*j/m,r*sin(i*tau/n)) for j in range(m+1) for i in range(n)]
        part('Swirl',v,[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(m) for i in range(n) if (i+j)%len(cols)==k],cols[k])
begin('Striped pole');swirl(1.42,.12);done('swirlin');begin('Striped pole outside');swirl(.98,.17);done('swirlout')

# ---- Weathercock on its mast (2.6,7.55,-.9): the arrow looks along -X.
begin('Weathercock');beam('Arrow',(-.75,0,0),(.8,0,0),.05,gold);front('Arrow head',[(-.75,.15),(-.75,-.15),(-1.05,0)],-.03,.03,gold);front('Arrow tail',[(.62,.0),(.92,.17),(.80,0),(.92,-.17)],-.02,.02,gold)
c=[(2.05,8.12),(2.2,8.32),(2.42,8.25),(2.55,7.98),(2.85,7.98),(3.0,8.3),(3.3,8.38),(3.38,8.0),(3.12,7.7),(2.6,7.6),(2.3,7.72),(2.22,7.98)];front('Cock',[(x-2.6,y-7.55) for x,y in c],-.04,.04,'d9572e')
front('Comb',[(x-2.6,y-7.55) for x,y in [(2.14,8.3),(2.12,8.48),(2.22,8.4),(2.28,8.5),(2.36,8.38),(2.42,8.44),(2.42,8.24)]],-.04,.04,'c8231f')
for s in (-1,1):front('Cock eye',oval(-.34,.65,.035,n=6),*sorted((s*.04,s*.05)),black)
post('Vane socket',0,-.1,.12,0,.055,gold,8);done('vane')

# ---- Observatory dome on its drum (0,7,-2.95), slit and telescope with it.
silver='c4cedb'
begin('Dome');dome('Dome',0,0,0,2.5,2.0,silver,20,5)
for i in range(7):
    a=.12+i*.19;b=a+.2;y0,y1=.02+2.03*sin(a),.02+2.03*sin(b);z0,z1=.02+2.53*cos(a),.02+2.53*cos(b)
    part('Dome slit',[(-.42,y0,z0),(.42,y0,z0),(.42,y1,z1),(-.42,y1,z1)],[(0,1,2,3)],'0f1630')
    for s in (-1,1):beam('Slit rail',(s*.45,y0+.02,z0+.01),(s*.45,y1+.02,z1+.01),.09,'8fa0b4')
beam('Great tube',(0,.75,.75),(0,1.75,3.0),.44,cream);beam('Tube end',(0,1.7,2.9),(0,1.86,3.25),.54,gold);done('dome')

# ---- One white bubble, tinted seven times, with three dots of somebody who is writing.
begin('Speech bubble');front('Bubble',oval(0,0,.6,.6,22),-.05,.05,'glow_ffffff');front('Bubble tail',[(-.12,-.52),(.1,-.52),(-.02,-.78)],-.05,.05,'glow_ffffff');done('bubble')
begin('Bubble dot');front('Dot',oval(0,0,.055,n=10),.05,.065,'glow_ffffff');done('dot')

# ---- Udon: sticks as they stand over the bowl; noodles one unit long, hanging from them.
begin('Chopsticks')
for z in (.3,.6):beam('Chopstick',(-.95,6.52,z),(2.6,7.75,z+.05),.13,'8c2f25');beam('Stick band',(2.13,7.587,z+.043),(2.3,7.646,z+.046),.145,gold)
done('sticks')
begin('Lifted noodles')
for i in range(9):x=-.42+i*.105;beam('Noodle',(x*1.15,0,.36+.05*(i%3)),(x,2.47,.42+.04*(i%2)),.085,('fff3d2','f1dfb0')[i%2])
done('noodles')

bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'lively.blend'),compress=True)
