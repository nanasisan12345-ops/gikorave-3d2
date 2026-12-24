"""The small bar: maroon U-shaped counter, tiered back bar, map, ladder and hatch.
Blender -b --factory-startup --python tools/blender/taproom.py"""
from pathlib import Path
exec((Path(__file__).parent/'barware.py').read_text(encoding='utf-8'))
wine,wine2,wine3,deep='5e0a0c','7a1412','4a0508','2c0305'
ochre,ochre2,steel='c0801f','8f5a12','c3c6ca'

# U counter in room coordinates. The bartender's side opens towards the shelves.
begin('U counter')
X,F,B,D=3.7,-.8,-4.95,1.05
def u(inset, inner, r):
    a,b,c=X-inset,F-inset,X-D+inner
    return outline([(-a,b,r),(a,b,r),(a,B),(c,B),(c,F-D+inner),(-c,F-D+inner),(-c,B),(-a,B)])
slab('Top',u(0,0,.75),1.0,.075,wine)
slab('Top edge',u(.04,.03,.72),.93,.07,wine3)
slab('Front',u(.26,.14,.55),.16,.77,wine)
slab('Plinth',u(.36,.2,.5),0,.16,deep)
# Soft bloom on every lacquered section, joints between them.
cells=[(-X+D/2,z,D,1.2) for z in (-4.32,-3.0)]+[(X-D/2,z,D,1.2) for z in (-4.32,-3.0)]+[(x,F-D/2,1.2,D) for x in (-1.9,-.63,.63,1.9)]
for x,z,w,d in cells:
    gloss(x,1.075,z,w,d,wine,'84201a')
for x in (-2.55,-1.27,0,1.27,2.55):
    box('Joint',x,1.079,F-D/2,.02,.006,D-.02,deep);box('Front joint',x,.55,F-.255,.03,.74,.012,deep)
for s in (-1,1):
    for z in (-2.35,-3.65):
        box('Joint',s*(X-D/2),1.079,z,D-.02,.006,.02,deep);box('Front joint',s*(X-.255),.55,z,.012,.74,.03,deep)
# Brass rail follows the guests round all three sides.
rail=[(-X+.12,B+.1),(-X+.12,F-.8),(-X+.33,F-.33),(-X+.8,F-.12),(X-.8,F-.12),(X-.33,F-.33),(X-.12,F-.8),(X-.12,B+.1)]
for a,b in zip(rail,rail[1:]):beam('Foot rail',(a[0],.24,a[1]),(b[0],.24,b[1]),.05,'d6a63c')
for x in (-1.9,0,1.9):beam('Rail arm',(x,.24,F-.12),(x,.24,F-.3),.03,'d6a63c')
for s in (-1,1):
    for z in (-2.2,-3.9):beam('Rail arm',(s*(X-.12),.24,z),(s*(X-.3),.24,z),.03,'d6a63c')
# Working side: sink, tap, ice bucket, clean glasses.
box('Work shelf',0,.74,F-D-.16,4.4,.04,.36,steel)
box('Sink',-1,.762,F-D-.16,.7,.012,.28,'777d84')
beam('Tap',(-1,.76,F-D-.02),(-1,1.02,F-D-.02),.035,steel);beam('Tap',(-1,1.01,F-D-.02),(-1,.97,F-D-.2),.03,steel)
turn('Ice bucket',[(0,.13),(.24,.17),(.25,.15),(.18,.14),(.181,.004)],'dfe6ea',.5,.76,F-D-.16,14)
for i in range(4):tumbler(1.1+i*.2,.76,F-D-.16)
export('taproom-counter',0)

begin('Ochre bar stool')
def stool(h):
    turn('Foot',[(0,.27),(.025,.26),(.05,.08)],steel,n=18)
    turn('Post',[(.04,.045),(h-.18,.045)],steel,n=10)
    turn('Seat side',[(h-.21,.26),(h-.19,.3),(h-.05,.3)],ochre2,n=20)
    for y in (h-.195,h-.06):turn('Seat welt',[(y,.302),(y+.014,.31),(y+.028,.3)],wine3,n=20)
    turn('Seat top',[(h-.035,.298),(h-.01,.26),(h,.1),(h-.003,.004)],ochre,n=20)
    turn('Seat sheen',[(h+.004,.15),(h+.007,.05),(h+.005,.003)],'dba040',n=14)
stool(.74)
turn('Foot ring',[(.27,.19),(.285,.205),(.3,.19)],steel,n=16)
for i in range(3):beam('Ring arm',(0,.285,0),(.19*sin(i*tau/3),.285,.19*cos(i*tau/3)),.022,steel)
export('taproom-barstool',9)
begin('Ochre low stool')
stool(.53)
export('taproom-stool',10)

begin('Maroon table')
turn('Foot',[(0,.4),(.03,.39),(.06,.09)],steel,n=20)
turn('Post',[(.04,.055),(.68,.055)],steel,n=10)
box('Table top',0,.73,0,1.44,.09,1.44,wine);box('Table edge',0,.73,0,1.46,.05,1.46,deep)
gloss(0,.775,0,1.44,1.44,wine,'84201a')
export('taproom-table',12)

# Three-tier back bar, 10.4 wide. Stands on the floor, back at z=0, faces +Z.
begin('Back bar')
W,DP=10.4,.78
levels=(.42,1.12,1.86)
for y in levels[:2]:
    box('Tier',0,y,DP/2,W,.13,DP,wine);box('Tier lip',0,y-.03,DP+.012,W,.1,.024,wine3)
    box('Tier sheen',0,y+.067,DP/2,W-.2,.004,.34,'6c0f0f')
for x,w in ((-3.85,2.7),(3.95,2.5)):
    box('Top tier',x,levels[2],DP/2,w,.13,DP,wine);box('Top lip',x,levels[2]-.03,DP+.012,w,.1,.024,wine3)
for x in (-5.14,-2.56,0,2.76,5.14):
    top=levels[2] if abs(x)>2 else levels[1]
    box('Upright',x,top/2,DP/2-.06,.1,top,DP-.16,wine3)
box('Base',0,.16,DP/2-.08,W-.1,.32,DP-.2,deep)
for i in range(8):box('Base door',-4.5+i*1.286,.17,DP-.17,1.2,.27,.02,wine3)
for y in levels[:2]:box('Tier back',0,y+.36,.02,W-.1,.6,.03,'3b0507')
# Left to right after the original: plates, flasks, green, clear red, dark red.
g0,g1,g2=[y+.066 for y in levels]
leaning(-4.55,g1+.4,.34,squid);leaning(-3.45,g1+.4,.34,fish)
for x in (-4.55,-3.45):box('Plate rest',x,g1+.035,.5,.5,.07,.06,wine3)
for i in range(3):bottle(-2.1+i*.5,(g1 if i==0 else g0),.36,'2a2a55','f2e6b4','c21d1d','flask')
bottle(-1.55,g1,.42,'34346a','f2e6b4','c21d1d','flask')
for i in range(7):bottle(-.72+(i//2)*.42+.18*(i%2),g1,.24 if i%2 else .48,'2c8a35','f1c93e','e5b23a')
for i in range(6):bottle(.1+(i//2)*.42+.18*(i%2),g0,.26 if i%2 else .5,'2c8a35','f1c93e','e5b23a')
for i in range(9):bottle(1.45+i*.41,g1,.26 if i%2 else .5,'b8473a','f4dfae','e8e4da')
for i in range(8):bottle(1.75+i*.42,g0,.26 if i%2 else .5,'8e2b20','f0c65a','e5b23a')
for i in range(5):bottle(3.05+i*.45,g2,.28 if i%2 else .5,'7b2a18','f0c65a','e5b23a')
for i in range(5):bottle(-4.8+i*.42,g0,.4,'6f7f88','e9ecec','c9ccd0','jar')
for i in range(6):tumbler(-2.95-i*.18,g2,.3+.16*(i%2))
turn('Lamp base',[(0,.15),(.03,.14),(.06,.03),(.32,.028)],'2d2d31',-4.6,g2,.42,14)
turn('Lamp bulb',[(.34,.004),(.35,.15)],'glow_fff3c4',-4.6,g2,.42,14)
turn('Lamp shade',[(.32,.25),(.6,.14),(.61,.004)],'3a3a3f',-4.6,g2,.42,16)
export('taproom-backbar',16)

# Raised map sheet. Continents are simple pads of our own drawing. Faces +Z.
begin('World map')
box('Map backing',0,0,.02,3.0,1.7,.04,'7a5a34')
box('Map sheet',0,0,.045,2.86,1.56,.016,'f0dfb0')
lands=[[(-1.2,.5),(-.95,.3),(-.8,.05),(-.62,.1),(-.42,.4),(-.6,.62),(-1.0,.66)],
       [(-.72,.0),(-.62,-.45),(-.52,-.62),(-.34,-.12),(-.45,.02)],
       [(-.12,.05),(.02,-.12),(.1,-.5),(.24,-.48),(.38,-.05),(.28,.14),(.0,.2)],
       [(-.1,.28),(.12,.24),(.4,.12),(.58,-.08),(.68,.1),(.95,.12),(1.2,.42),(1.1,.62),(.5,.68),(.05,.56)],
       [(.86,-.3),(.98,-.48),(1.22,-.44),(1.24,-.26),(1.05,-.18)],[(-.34,.66),(-.24,.52),(-.12,.64),(-.22,.72)]]
for p in lands:extrude('Land',p,.062,.02,'cba463')
for i in range(5):box('Meridian',-1.14+i*.57,0,.055,.006,1.5,.004,'d8c085')
for i in range(3):box('Parallel',0,-.45+i*.45,.055,2.8,.006,.004,'d8c085')
for a,b in zip([(-.5,.34),(-.2,.1),(.2,.02),(.72,.04)],[(-.2,.1),(.2,.02),(.72,.04),(1.05,.28)]):beam('Route',(a[0],a[1],.078),(b[0],b[1],.078),.018,'a33a24')
for s in (-1,1):
    for t in (-1,1):turn('Pin',[(0,.03),(.02,.026),(.021,.003)],'a33a24',n=8);upright([list(group.objects)[-1]],s*1.36,t*.71,.055)
export('taproom-map',28)

begin('Wall ladder')
for s in (-1,1):
    beam('Ladder rail',(s*.24,0,.16),(s*.24,3.9,.16),.055,'f4f4f2')
    for y in (.5,2.0,3.5):beam('Ladder tie',(s*.24,y,0),(s*.24,y,.16),.04,'c9ccd0')
for i in range(13):beam('Rung',(-.24,.24+i*.29,.16),(.24,.24+i*.29,.16),.04,'f4f4f2')
box('Roof hatch',0,3.93,.42,1.0,.08,.84,wine3);box('Hatch lip',0,3.89,.42,.8,.03,.64,'2a1a18')
export('taproom-ladder',31)

begin('Floor hatch')
box('Hatch rim',0,.012,0,1.24,.024,1.24,'5a4340');box('Hatch leaf',0,.022,0,1.12,.02,1.12,'806260')
for i in range(3):box('Hatch board',0,.034,-.28+i*.28,1.04,.004,.012,'5a4340')
box('Hatch pull',0,.04,.38,.3,.018,.07,steel)
export('taproom-hatch',34)

# Street door with a brass porthole. Faces +Z.
begin('Bar door')
box('Door frame',0,1.26,0,1.62,2.52,.14,deep)
box('Door leaf',0,1.2,.06,1.36,2.36,.07,wine2)
for y,h in ((.52,.74),):
    box('Door panel',0,y,.1,1.06,h,.02,wine);box('Door bead',0,y,.108,.94,h-.12,.02,wine3)
def ring(name,r,w,d,z,c):
    turn(name,[(0,r),(d,r),(d,r-w),(0,r-w)],c,n=24);upright([list(group.objects)[-1]],0,1.68,z)
turn('Porthole',[(0,.26),(.012,.004)],'glow_ffd58a',n=24);upright([list(group.objects)[-1]],0,1.68,.1)
ring('Porthole rim',.31,.06,.05,.09,'d6a63c')
beam('Pull',(.5,.95,.17),(.5,1.35,.17),.05,'d6a63c')
for y in (.98,1.32):beam('Pull arm',(.5,y,.09),(.5,y,.17),.035,'d6a63c')
box('Kick plate',0,.12,.1,1.28,.18,.012,'d6a63c')
box('Exit box',0,2.72,.06,1.1,.34,.12,deep)
export('taproom-door',37)

# Jukebox with bubble tubes and a rack of records. Faces +Z.
begin('Jukebox')
arch=[(-.52,.1),(.52,.1)]+[(.52*cos(i*pi/14),1.02+.52*sin(i*pi/14)) for i in range(15)]
extrude('Cabinet',arch,.3,.56,'5a2415')
inner=[(x*.84,.1+(y-.1)*.93) for x,y in arch]
extrude('Face',inner,.585,.03,'2a100c')
def tube(r,c,z):
    pts=[(-r,.28)]+[(-r*cos(i*pi/12),1.02+r*sin(i*pi/12)) for i in range(13)]+[(r,.28)]
    for a,b in zip(pts,pts[1:]):beam('Light tube',(a[0],a[1],z),(b[0],b[1],z),.075,c)
tube(.47,'glow_ff9a3c',.61);tube(.385,'glow_ff4f6e',.61)
extrude('Window',[(-.3,.88),(.3,.88)]+[(.3*cos(i*pi/10),1.02+.3*sin(i*pi/10)) for i in range(11)],.605,.02,'glow_ffe6a8')
for i in range(9):box('Record',-.2+i*.05,1.03,.63,.018,.24,.03,'1d1d20')
box('Selector',0,.76,.63,.62,.13,.08,'d9d5cc')
for i in range(10):box('Key',-.26+i*.058,.77,.675,.04,.05,.02,'c0801f' if i%2 else 'f7f2e6')
for i in range(5):box('Grille bar',-.2+i*.1,.44,.61,.03,.4,.03,'d6a63c')
box('Grille',0,.44,.598,.56,.44,.012,'7a1412')
for s in (-1,1):box('Foot',s*.38,.05,.3,.18,.1,.46,'2a100c')
export('taproom-jukebox',40)
save('taproom')
