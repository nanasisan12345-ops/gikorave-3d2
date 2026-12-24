"""The parts of the shop fronts that move: goldfish, the neon cat of the game hall, the
octopus on the takoyaki stand and the eyes of the spectacles board. Each part is modelled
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

bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'lively.blend'),compress=True)
