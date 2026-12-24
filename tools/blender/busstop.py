"""Bus stop on the school street: red corrugated shelter on three white posts, two dark
slatted benches, a round-headed sign, a full wire bin and bollards.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/busstop.py"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
white,shade,red,red2='f2f3f1','c9ccca','d8403c','a8282a'

# 5.2 wide. Posts at z=0, the roof reaches to z=1.45. Rear glass behind the benches.
begin('Bus shelter')
xs=(-2.3,0,2.3)
for x in xs:
    box('Post',x,1.24,0,.1,2.48,.1,white);box('Post foot',x,.12,0,.15,.24,.15,shade)
    beam('Arm',(x,2.36,.02),(x,2.56,1.34),.075,white);beam('Brace',(x,1.95,.04),(x,2.44,.62),.05,white);beam('Rear arm',(x,2.38,0),(x,2.33,-.26),.07,white)
for z,y in ((-.2,2.38),(.62,2.49),(1.3,2.59)):beam('Purlin',(-2.55,y,z),(2.55,y,z),.055,shade)
# Trapezoid ribs run from the gutter at the back up to the front edge.
n=15;p=5.3/n;pts=[]
for i in range(n):
    x=-2.65+i*p;pts+=[(x,0),(x+p*.18,.085),(x+p*.55,.085),(x+p*.73,0)]
pts.append((2.65,0));m=len(pts)
def lift(z):return 2.43+.15*(z+.32)/1.8
v=[(x,y+lift(z)+q,z) for q in (0,-.02) for z in (-.32,1.48) for x,y in pts]
f=[(i+m,i+m+1,i+1,i) for i in range(m-1)];under=[(2*m+i,2*m+i+1,3*m+i+1,3*m+i) for i in range(m-1)]
flat_=[q for i,q in enumerate(f) if i%4!=1];crown=[q for i,q in enumerate(f) if i%4==1]
part('Roof valleys',v,flat_,red2);part('Roof ribs',v,crown,'e85a52');part('Roof underside',v,under,'c23a38')
part('Roof edge',v,[(3*m+i,3*m+i+1,m+i+1,m+i) for i in range(m-1)],red)
part('Roof edge',v,[(i,i+1,2*m+i+1,2*m+i) for i in range(m-1)],red2)
box('Gutter',0,2.4,-.36,5.34,.09,.1,shade)
beam('Downpipe',(2.42,2.36,-.33),(2.42,.05,-.1),.05,shade)
for a,b in zip(xs,xs[1:]):
    c=(a+b)/2;w=b-a-.12
    pane('Rear glass',c,1.33,-.02,w,1.5,'glass_9fb4bd',0,.34)
    for y in (.56,2.1):box('Glass rail',c,y,-.02,w,.05,.05,white)
    box('Glass band',c,1.42,-.012,w,.07,.006,'f7f8f6')
export('stop-shelter',0)

begin('Bus bench')
for i in range(4):box('Slat',0,.42,-.165+i*.11,1.9,.05,.09,'55555a' if i%2 else '4a4a50')
for s in (-1,1):
    box('Bench leg',s*.72,.2,0,.09,.4,.32,'3a3a40');box('Bench foot',s*.72,.03,0,.13,.06,.44,'3a3a40')
export('stop-bench',7)

# Sign: concrete foot, tapering stem, lit panel with a rounded head. Print at z=+-.066.
begin('Bus sign')
turn('Sign foot',[(0,.3),(.17,.3),(.2,.27),(.201,.004)],'c4c4c0',n=24)
extrude('Stem',[(-.06,.2),(.06,.2),(.06,.34),(.25,.66),(-.25,.66),(-.06,.34)],0,.09,'9fb4c4')
head=[(-.27,.64),(.27,.64),(.27,1.72)]+[(.27*cos(i*pi/14),1.72+.27*sin(i*pi/14)) for i in range(1,14)]+[(-.27,1.72)]
extrude('Sign panel',head,0,.11,'aebfcb')
extrude('Sign light',[(x*.86,.03+y*.985) for x,y in head],0,.124,'glow_dff0fa')
export('stop-sign',10)

begin('Wire bin')
R0,R1,h,n=.21,.29,.66,16
for i in range(n):
    for d in (-1,1):
        for j in range(5):
            a,b=(i+d*j*.5)*tau/n,(i+d*(j+1)*.5)*tau/n;r,s=R0+(R1-R0)*j/5,R0+(R1-R0)*(j+1)/5
            beam('Wire',(r*cos(a),.04+h*j/5,r*sin(a)),(s*cos(b),.04+h*(j+1)/5,s*sin(b)),.014,'e9ebea')
turn('Bin foot',[(0,R0+.01),(.05,R0+.015),(.05,R0-.02)],shade,n=n);turn('Bin rim',[(h+.02,R1+.005),(h+.07,R1+.02),(h+.07,R1-.02)],white,n=n)
turn('Bag',[(.05,R0-.03),(h,R1-.035),(h+.02,.004)],'8f959a',n=12)
for i in range(13):
    a=i*2.4;r=.2*((i*.618)%1)**.5;c=('d8dad6','aeb4b6','c8433a','f0f0ea','5f9ac0','8f959a')[i%6]
    beam('Litter',(r*cos(a)-.07,h+.05+.04*(i%3),r*sin(a)),(r*cos(a)+.08*cos(a*2),h+.13+.05*(i%4),r*sin(a)+.08*sin(a*2)),.1+.02*(i%3),c)
beam('Can',(.5,.045,.22),(.62,.045,.3),.08,'c8433a');beam('Paper',(-.36,.03,.34),(-.26,.05,.38),.07,'f0f0ea')
export('stop-bin',13)

begin('Bollard')
turn('Bollard',[(0,.13),(.56,.13),(.565,.145),(.62,.145),(.66,.12),(.675,.004)],'dcdedb',n=18)
turn('Bollard band',[(.42,.133),(.5,.133)],'e8b83a',n=18)
export('stop-bollard',16)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'busstop.blend'),compress=True)
