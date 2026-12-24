"""One building for each of the 35 shops in the arcade, the plaza and the alleys.
Koban, Megane, Ginga and Kaihatsu follow the outside views of the original rooms,
the others the trade inside. References in SHOP_REFERENCES.md.
The wall line is z=0, the body runs back to z=-5.8, W is half the frontage.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/townshops.py
"""
from pathlib import Path
from random import Random
exec((Path(__file__).parent/'shopkit.py').read_text(encoding='utf-8'))
rnd = Random(35)
white = 'f6f3ea'
door = (-.68,.68,0,2.4)


def both(f):
    for s in (-1,1):f(s)


def fish(x,y,z,s,c='e8562f',d=1):
    front('Fish',oval(x,y,.3*s,.17*s,10),z,z+.05,c);front('Fish tail',[(x-d*.24*s,y),(x-d*.55*s,y+.2*s),(x-d*.46*s,y),(x-d*.55*s,y-.2*s)],z,z+.04,c)
    front('Fish eye',oval(x+d*.16*s,y+.04*s,.035*s,n=6),z+.05,z+.06,black)


def karahafu(w,y,rise,z0,z1,tile,rolls,board):
    """Porch roof with the bulging bath-house gable."""
    def c(x):return y+rise*(1-(abs(x)/w)**1.9)
    xs=[-w+2*w*i/14 for i in range(15)]
    front('Porch roof',[(x,c(x)) for x in xs]+[(x,c(x)-.14) for x in xs[::-1]],z0,z1,tile)
    for i in range(5):
        z=z0+.2+i*(z1-z0-.3)/4
        for a,b in zip(xs,xs[1:]):beam('Porch roll',(a,c(a)+.03,z),(b,c(b)+.03,z),.08,rolls)
    front('Barge board',[(x*.97,c(x)-.14) for x in xs]+[(x*.92,c(x)-.36) for x in xs[::-1]],z1-.14,z1-.04,board)


# ---- North side of the plaza ----------------------------------------------
# Photo studio: white rendered house, slanted studio light and a camera for a corner.
W=3.225;skin='f1ece0'
begin('Photo studio')
shell(W,3.2,skin,[(-2.85,-.95,.55,2.55,'8c2f3c'),door,(.95,2.85,.55,2.55,'8c2f3c')],.7)
side('Studio',[(-5.78,3.2),(-.05,3.2),(-.05,3.85),(-2.0,5.7),(-5.78,5.7)],-W,.95,skin)
side('Studio light',[(-.02,3.88),(-1.95,5.71),(-1.99,5.67),(-.06,3.84)],-W+.2,.75,'glow_c4e6ee')
for i in range(8):x=-W+.2+i*.54;beam('Studio bar',(x,3.9,-.02),(x,5.73,-1.95),.05,steel)
for i in range(5):t=i/4;beam('Studio bar',(-W+.18,3.9+1.83*t,-.02-1.93*t),(.77,3.9+1.83*t,-.02-1.93*t),.05,steel)
block('Studio cap',-W-.03,1.0,5.68,5.8,-5.8,-1.95,'cfc7b6')
# The corner room is a folding camera: leather body, top plate, lens and finder.
block('Camera',.95,W,3.2,5.05,-5.78,-.05,'2b2a30');block('Top plate',.95,W,5.05,5.35,-5.78,-.05,'c3c8cc');box('Finder',1.45,5.5,-.6,.62,.32,.9,'c3c8cc');box('Finder glass',1.45,5.5,-.14,.42,.18,.03,'glow_bfe4ee')
post('Shutter',2.75,5.35,5.5,-.6,.16,gold,10)
for r0,r1,z,c in ((.62,.82,.14,'c3c8cc'),(.44,.66,.24,'2b2a30'),(.36,.46,.3,'c3c8cc')):ring('Lens ring',2.08,4.12,r0,r1,-.05,z,c,18)
front('Lens',oval(2.08,4.12,.4,n=18),0,.12,'31597a');front('Lens shine',oval(1.95,4.27,.11,.08,8),.12,.135,'glow_e9fbff')
for x in (1.12,3.05):box('Leather edge',x,4.1,-.03,.06,1.7,.05,'c3c8cc')
def portraits(s):
    x=s*1.9;glaze(x-.95,x+.95,.55,2.55,1,1,'2f3a44')
    for i,(dx,y,w,h) in enumerate(((-.48,1.55,.66,.9),(.36,1.85,.6,.44),(.36,1.22,.6,.52))):
        box('Gold frame',x+dx,y,-.62,w,h,.06,gold);box('Mount',x+dx,y,-.585,w-.12,h-.12,.02,'glow_f7ecd2')
        front('Sitter',oval(x+dx,y+h*.12,h*.17,n=8),-.575,-.56,('5b3a2c','7a4a35')[i%2]);front('Sitter',[(x+dx-h*.28,y-h*.34),(x+dx+h*.28,y-h*.34),(x+dx+h*.2,y-h*.05),(x+dx-h*.2,y-h*.05)],-.575,-.56,('31597a','a8505a','4e7a5a')[i])
    box('Picture light',x,2.42,-.4,1.2,.05,.1,'glow_ffe7b0');box('Ledge',x,.5,.08,2.0,.1,.24,'cfc7b6')
both(portraits)
entry('solid','2f3a44','glow_ffe7b0',panel='7b4a30');plan('Canopy',[(-2.9,0),(-2.9,.55),(-2.6,.9),(2.6,.9),(2.9,.55),(2.9,0)],2.72,2.86,'cfc7b6');box('Canopy light',0,2.71,.45,3.6,.03,.12,'glow_fff1cf')
flank(W,(1.6,),'2f3a44');block('Step',-1.1,1.1,0,.1,0,.32,'a79c92')
for a in (0,2.1,4.2):beam('Tripod',(-2.54+.24*cos(a),0,.64+.24*sin(a)),(-2.54,.86,.64),.045,wood)
box('Plate camera',-2.54,1.03,.6,.34,.32,.24,'5b3324');box('Bellows',-2.54,1.03,.76,.22,.2,.12,black);front('Brass lens',oval(-2.54,1.03,.07,n=8),.82,.88,gold)
finish('shashin')

# Hatoya: a tall half-timbered grill house with a dove on the ridge.
timber='4a2b20';brick='a5523f'
begin('Western grill')
shell(W,3.05,brick,[(-2.85,-.95,.7,2.4),door,(.95,2.85,.7,2.4)],.8)
for i in range(46):box('Brick',rnd.uniform(-3,3),.12+.13*rnd.randrange(22),.005,.26,.09,.02,rnd.choice(('91442f','b7654c'))) if i%2 else None
block('Timber floor',-W,W,3.05,6.2,-5.78,0,plaster)
for y in (3.12,4.5,6.12):box('Timber',0,y,.02,2*W,.17,.12,timber)
for x in (-3.13,-1.62,0,1.62,3.13):box('Timber',x,4.62,.02,.17,3.0,.12,timber)
def grill(s):
    beam('Brace',(s*3.05,3.2,.03),(s*1.7,4.4,.03),.13,timber);beam('Brace',(s*1.7,3.2,.03),(s*3.05,4.4,.03),.13,timber)
    window(s*.82,5.32,.03,1.2,1.1,3,3,timber,'glow_ffdc9c',.05);window(s*2.4,5.32,.03,1.1,1.1,3,3,timber,'glow_ffc98a',.05)
    x=s*1.9;glaze(x-.95,x+.95,.7,2.4,3,1,white);box('Sill',x,.66,.09,2.05,.1,.28,white)
    for i in range(8):
        for j in range(2):box('Check',x-.83+i*.237,1.62+j*.12,-.12,.118,.12,.02,('d23a30','fff6e8')[(i+j)%2]);box('Check',x-.71+i*.237,1.62+j*.12,-.12,.118,.12,.02,('fff6e8','d23a30')[(i+j)%2])
    box('Table',x,1.0,-.45,1.5,.06,.42,'fff6e8');goods('cup',x-.6,x+.6,1.03,-.42,3,['fff6e8','d9a15a'])
    beam('Flower chain',(s*2.4-.6,4.72,.2),(s*2.4+.6,4.72,.2),.16,timber)
    for i in range(5):dome('Geranium',s*2.4+(i-2)*.26,4.8,.2,.13,.17,('d9483f','4e894a')[i%2],6,2)
both(grill)
front('Gable',[(-W,6.2),(W,6.2),(0,8.5)],-5.78,-.02,plaster);gabled(W+.13,-5.85,.42,6.12,8.72,'a8432f','8a3426',.16)
for s in (-1,1):beam('Barge',(s*(W+.1),6.05,.42),(0,8.6,.42),.2,timber);beam('Gable timber',(s*1.5,6.2,.0),(s*.5,7.6,.0),.13,timber)
box('Gable timber',0,7.15,.0,.15,1.9,.1,timber);window(0,6.95,.04,.8,.8,2,2,timber,'glow_ffdc9c',.06)
canvas(-W+.15,W-.15,2.98,1.05,.42,['c63a2f','fff2dc'],14);entry('solid',timber,'glow_ffdc9c',panel='7a2f26')
# Weather dove.
beam('Vane',(0,8.7,-.2),(0,9.35,-.2),.05,iron);front('Dove',[(-.42,9.42),(-.1,9.36),(.2,9.4),(.4,9.62),(.56,9.62),(.42,9.75),(.24,9.72),(.1,9.58),(-.05,9.62),(-.3,9.86),(-.2,9.6)],-.24,-.16,'fffaf0')
flank(W,(1.6,5.2),timber);box('Menu post',2.54,.5,.64,.07,1.0,.07,timber);side('Menu',[(.7,1.2),(.82,.62),(.76,.62),(.64,1.2)],2.3,2.78,'fff6e8');box('Menu foot',2.54,.04,.64,.42,.08,.42,timber)
for i in range(4):y=1.1-i*.12;box('Menu line',2.54,y,.722+.207*(1.2-y),.34-.06*(i%2),.03,.015,('c63a2f','4a2b20')[i>0])
finish('hatoya')

# Megane: the violet portal of the original shop, teal light, rows of glasses,
# an eye chart, its lens lettering and the staring spectacles board.
violet,plum='3b2152','573071'
begin('Spectacles shop')
shell(W,5.75,violet,[(-2.62,-.8,.42,2.62,'glow_8fcfca'),door,(.8,2.62,.42,2.62,'glow_8fcfca')],.8)
def frames(s):
    x=s*1.71;box('Lit counter',x,.68,-.42,1.8,.1,.66,'glow_e6fff3');box('Blue base',x,.52,-.12,1.8,.24,.08,'5f7fbd')
    for j in range(4):
        for i in range(3):specs(x+(i-1)*.56,1.1+j*.38,-.75,.2,('c8342e','2a2a35','3d8a4c','d99a2c','6a48b0','2f6fa8')[(i*2+j*3+(s>0))%6],n=6)
    for i in range(3):specs(x+(i-1)*.56,.79,-.3,.19,('2a2a35','d9508a','e0a030')[i],n=6)
    glaze(x-.91,x+.91,.42,2.62,1,1,plum);block('Pier',*sorted((s*2.68,s*3.27)),0,5.75,-.05,.14,plum)
both(frames)
box('Gold line',0,2.72,.06,6.0,.06,.12,'glow_ffdd7a');entry('glass',plum,'glow_f8e6c0')
box('Eye chart',-2.97,1.55,.15,.44,1.15,.03,'fbfaf5')
for j in range(4):
    r=.13-.026*j
    ring('Test ring',-2.97,1.95-j*.26,r*.6,r,.165,.18,black,10);box('Test gap',-2.97+(r*.8 if j%2 else 0),1.95-j*.26+(0 if j%2 else r*.8),.182,r*.42,r*.42,.012,'fbfaf5')
# Board with the glasses and their watching eyes.
block('Board',-1.55,1.55,3.72,5.55,.0,.34,'9aa0a4');block('Board face',-1.45,1.45,3.8,5.47,.34,.4,'glow_fbfbf8')
def eye(s):
    q=[(s*.1,5.12),(s*1.22,5.26),(s*1.2,4.5),(s*.96,4.22),(s*.3,4.26),(s*.14,4.6)];front('Red rim',q,.4,.52,'d5231f')
    c=(s*.67,4.74);front('Eye',[(c[0]+(x-c[0])*.68,c[1]+(y-c[1])*.68) for x,y in q],.52,.54,'fbfbf8');front('Pupil',oval(c[0]+.12,c[1]+.06,.16,.2,10),.54,.56,'3b3f45')
both(eye);box('Red bridge',0,4.95,.46,.4,.18,.12,'d5231f')
for i in range(5):box('Letter',(-.8+i*.4),3.98,.42,.22,.05,.02,'2766b5')
# Yellow lettering with lenses for the round letters.
for i,ch in enumerate('POIPOI'):
    x=(i-2.5)*.72
    if ch=='O':box('Lens letter',x,6.12,-.1,.56,.56,.14,'c8231f');box('Lens letter',x,6.12,-.01,.34,.34,.05,'glow_ffd21f')
    elif ch=='I':box('Letter',x,6.02,-.1,.15,.4,.12,'glow_ffd21f');box('Letter',x,6.36,-.1,.16,.14,.12,'c8231f')
    else:box('Letter',x-.17,6.08,-.1,.13,.66,.12,'glow_ffd21f');box('Letter',x+.03,6.35,-.1,.4,.12,.12,'glow_ffd21f');box('Letter',x+.03,6.1,-.1,.4,.12,.12,'glow_ffd21f');box('Letter',x+.19,6.22,-.1,.12,.2,.12,'c8231f')
box('Letter rail',0,5.8,-.1,4.6,.1,.2,plum);flank(W,(1.7,4.4),plum,'glow_8fcfca')
# Its white cat in orange shades.
post('Cat body',-2.54,0,.62,.64,.2,'fffdf6',10,.15);dome('Cat head',-2.54,.6,.64,.23,.34,'fffdf6',10,3)
for s in (-1,1):front('Cat ear',[(-2.54+s*.05,.86),(-2.54+s*.21,.78),(-2.54+s*.17,1.08)],.6,.68,'fffdf6')
specs(-2.54,.74,.86,.17,'e0403a','glow_ffb52e');box('Cat arm',-2.54,.46,.82,.3,.06,.06,black)
finish('megane')

# Ginga: the street cafe of the original (teal wall, amber folding doors, amber
# sign box with the cat, checkered cornice, wine awning, blue window), with a planet.
teal,amber,wine='2a6a74','eeaa45','5a1620'
begin('Galaxy cafe')
shell(W,4.55,teal,[(-3.0,-.86,.06,2.62,'1b2447'),door,(.95,2.65,.95,2.3,'glow_7db7f2')],1.3)
for i in range(26):box('Star',rnd.uniform(-2.9,-1),rnd.uniform(1.1,2.5),-1.26,.035,.035,.02,'glow_fff3c1')
box('Bench',-1.95,.42,-1.0,1.7,.5,.4,'3b2f63');post('Table stem',-1.95,.05,.72,-.55,.04,iron,6);post('Table',-1.95,.72,.77,-.55,.34,cream,12)
for x,c in ((-2.1,'glow_54b8ff'),(-1.8,'glow_ffd98a')):post('Glass',x,.77,1.02,-.55,.05,c,7,.08)
for a,b in (((-2.98,.0),(-2.74,.3)),((-2.74,.3),(-2.36,.02)),((-1.5,.02),(-1.12,.3)),((-1.12,.3),(-.9,.0))):
    for x,z in (a,b):beam('Leaf post',(x,.08,z),(x,2.56,z),.08,amber)
    for y in (.12,.7,2.52):beam('Leaf rail',(a[0],y,a[1]),(b[0],y,b[1]),.075,amber)
    m=((a[0]+b[0])/2,(a[1]+b[1])/2);part('Leaf glass',[(a[0],.16,a[1]),(b[0],.16,b[1]),(b[0],.66,b[1]),(a[0],.66,a[1])],[(0,1,2,3),(3,2,1,0)],'7a4a12')
glaze(.95,2.65,.95,2.3,2,1,teal);box('Window sill',1.8,.9,.1,1.86,.1,.26,cream);goods('cup',1.1,2.5,1.0,-.3,5,['f7ecd2','d9857a'])
block('Sign box',-W,W,3.02,4.02,-.1,.36,amber);block('Sign face',-W+.16,W-.16,3.13,3.91,.36,.4,'fbf2d6');cat(2.62,3.5,.34,.4)
n=13
for i in range(n):
    x=(i+.5)*2*(W+.08)/n-W-.08;c=(black,'f1e6bb')[i not in (0,n-1)]
    box('Cornice',x,4.66,.0,2*(W+.08)/n-.02,.24,.3,c)
for s in (-1,1):
    for i in range(11):box('Cornice',s*W,4.66,-.4-i*.52,.3,.24,.5,'f1e6bb' if i<10 else black)
block('Roof',-W+.1,W-.1,4.5,4.62,-5.7,-.1,'5c4f18');canvas(.05-1.0,2.95,2.92,1.1,.4,[wine],1,lip=.2)
beam('Stay',(-.95,2.9,.02),(-.95,2.5,1.08),.03,iron);entry('glass',amber,'glow_ffdf9a')
# Ringed planet.
post('Planet stand',2.2,4.6,5.15,-.9,.05,iron,6);dome('Planet',2.2,5.62,-.9,.5,.5,'d99a5a',14,4);dome('Planet',2.2,5.62,-.9,.5,.5,'c98549',14,4,True)
v=[(2.2+r*cos(i*tau/20),5.62+.28*r*cos(i*tau/20)+y,-.9+r*sin(i*tau/20)) for y in (-.02,.02) for r in (.66,.98) for i in range(20)]
part('Planet ring',v,[q for i in range(20) for j in ((i+1)%20,) for q in ((40+i,40+j,60+j,60+i),(i,20+i,20+j,j),(20+i,60+i,60+j,20+j),(i,j,40+j,40+i))],'f4dca0')
flank(W,(1.7,),amber,'glow_7db7f2')
for z,t in ((.86,-.18),(.42,.18)):
    for x in (2.34,2.74):beam('Board leg',(x,0,z),(x,.98,z+t),.045,'d1a14f')
side('Black board',[(.83,.16),(.69,.92),(.65,.92),(.79,.16)],2.34,2.74,'1d4a4c')
for i in range(4):box('Chalk',2.5+.02*(i%2),.78-i*.14,.735+.027*i,.24,.025,.02,cream)
finish('ginga')

# Yoimachi: a slim deco hall that carries the clock tower. Flat top at 9.35 m.
W=2.96;night='43234f'
begin('Deco lounge')
shell(W,9.35,night,[(-2.5,-.95,.6,2.35,'glow_ffb765'),door,(.95,2.5,.6,2.35,'glow_ffb765')],.6)
for x in (-2.86,-1.02,1.02,2.86):block('Rib',x-.13,x+.13,0,9.2,-.05,.2,'5a3168');block('Gilt',x-.03,x+.03,4.4,9.0,.2,.23,gold)
for x,h in ((-1.94,8.2),(0,8.75),(1.94,8.2)):
    box('Tall frame',x,(4.75+h)/2,.02,1.3,h-4.75+.24,.12,gold);box('Tall light',x,(4.75+h)/2,.08,1.12,h-4.75,.03,'glow_ffb45e')
    for y in (5.35,5.95,6.55,7.15,7.75):
        if y<h:front('Chevron',[(x-.56,y-.12),(x,y+.14),(x+.56,y-.12),(x+.56,y-.05),(x,y+.21),(x-.56,y-.05)],.09,.12,night)
    box('Tall bar',x,(4.75+h)/2,.1,.05,h-4.75,.04,night)
for i in range(9):
    a=pi*(i+.5)/9;front('Ray',[(.32*cos(a-.05),3.42+.32*sin(a-.05)),(1.5*cos(a-.1),3.42+1.02*sin(a-.1)),(1.5*cos(a+.1),3.42+1.02*sin(a+.1)),(.32*cos(a+.05),3.42+.32*sin(a+.05))],.2,.27,('glow_ffcf6e',gold)[i%2])
front('Setting sun',oval(0,3.42,.36,n=12,a0=0,a1=pi),.2,.32,'glow_ff8a4a')
plan('Marquee',[(-2.4,0),(-2.4,.5),(-1.9,.95),(1.9,.95),(2.4,.5),(2.4,0)],2.46,2.62,gold);box('Marquee light',0,2.45,.45,3.4,.03,.2,'glow_ffe2a0')
def bar(s):
    x=s*1.72;glaze(x-.77,x+.77,.6,2.35,3,1,gold);shelves('bottle',x-.72,x+.72,(1.0,1.55),-.36,7,['3f7a45','a64a2c','d99b3d','6a48b0'],night)
both(bar);entry('solid',gold,'glow_ffd58e',panel='6d2340');flank(W,(1.6,4.4,7.0),gold,'glow_ffb45e')
post('Lamp foot',-2.28,0,.1,.64,.2,gold,10);post('Lamp stem',-2.28,.1,.8,.64,.03,gold,6);dome('Lamp globe',-2.28,.92,.64,.15,.16,'glow_ffe2a0',10,3);dome('Lamp globe',-2.28,.92,.64,.15,.13,'glow_ffe2a0',10,3,True)
finish('yoimachi')

# Koban: the original's cream box, open bay, flat canopy with the red lamp and
# the green notice board; desk, lockers and posters from the original room.
pale='fbf8e2'
begin('Police box')
shell(W,3.75,pale,[(-.82,1.62,0,2.5,'c9caad')],1.9,floor='2f4c55')
block('Roof',-W-.04,W+.04,3.72,3.86,-5.82,.04,'fffef4');block('Canopy',-.95,2.5,2.56,2.92,-.1,1.12,'fffef0');block('Canopy trim',-.97,2.52,2.5,2.57,-.1,1.14,'e9e4c2')
block('Pier',1.72,2.2,0,2.56,-.02,.26,'fffef0');box('Bay light',.4,2.47,-.9,1.4,.04,.2,'glow_ffffff')
post('Lamp base',2.05,2.92,3.0,.68,.2,'8b9aa0',12);dome('Red lamp',2.05,3.16,.68,.27,.27,'glow_ff3b2f',14,4);dome('Red lamp',2.05,3.16,.68,.27,.2,'glow_e02a20',14,3,True)
box('Notice board',-1.92,1.5,.03,1.66,1.1,.05,'39561c')
for y in (.93,2.07):box('Board rail',-1.92,y,.06,1.76,.09,.1,'c8641e')
box('Notice',-1.55,1.52,.065,.6,.78,.02,'fdfdfd');box('Notice line',-1.55,1.76,.08,.44,.05,.01,'c8342e')
for i in range(4):box('Notice line',-1.55,1.6-i*.12,.08,.42,.025,.01,'8b9aa0')
for x,c in ((-2.45,'glow_f4d23c'),(-2.13,'5fa7b8')):box('Poster',x,1.55,.065,.26,.4,.02,c)
box('Desk',.95,.42,-1.35,1.1,.74,.6,'8d9297');box('Desk top',.95,.8,-1.35,1.18,.05,.68,'6d7377');box('Files',.75,.95,-1.45,.3,.24,.3,black);box('Phone',1.2,.88,-1.3,.22,.1,.2,black)
box('Lockers',-.45,1.0,-1.68,.62,1.9,.34,'b4b8ba');box('Locker gap',-.45,1.0,-1.5,.02,1.8,.02,'73797c');box('Map',.95,1.75,-1.85,.9,.7,.03,'e6ecdf');box('Safety strip',.0,2.2,-1.85,.7,.2,.03,'glow_f4d23c')
box('Chair seat',.2,.45,-.95,.4,.05,.36,'3d4658');box('Chair back',.2,.76,-1.14,.4,.34,.04,'3d4658')
for x in (.03,.37):beam('Chair leg',(x,0,-.8),(x,.45,-1.1),.03,'8b9aa0');beam('Chair leg',(x,0,-1.12),(x,.45,-.8),.03,'8b9aa0')
box('Air cooler',-2.1,4.12,-3.2,.8,.52,.6,'d3d8d2');beam('Aerial',(2.3,3.8,-3.6),(2.3,6.2,-3.6),.05,steel)
for i in range(3):box('Aerial arm',2.3,5.4+i*.3,-3.6,.9-.2*i,.03,.03,steel)
window(2.56,1.5,.03,.5,1.1,1,2,'8b9aa0','glow_d9eef0',.05);flank(W,(1.8,),'8b9aa0')
post('Cone foot',2.28,0,.06,.64,.24,black,8);post('Cone',2.28,.06,.72,.64,.18,'e8562f',10,.04);post('Cone band',2.28,.32,.46,.64,.135,'fffdf6',10,.105)
finish('koban')

# ---- West arcade -----------------------------------------------------------
W=3.46
# Florist: an iron glasshouse on a shop with stepped flower stands.
begin('Glasshouse florist')
mint='a9cdb0'
shell(W,3.05,mint,[(-3.15,-.86,.0,2.62,'d9ead2'),door,(.86,3.15,.0,2.62,'d9ead2')],1.35)
def stand(s):
    x=s*2.0
    for j in range(4):
        box('Step stand',x,.17+j*.36,-.2-j*.3,2.2,.05,.32,white);goods('bloom',x-1.08,x+1.08,.2+j*.36,-.2-j*.3,6,[('e85f7a','fff4cf','f0b84c','b87fc4','ffffff','d9483f'),('ffca64','ee697f','8d6fd0')][j%2])
    for q in (-1.12,1.12):box('Iron post',x+q,1.31,.02,.07,2.62,.1,white)
    for i in range(6):beam('Fan bar',(x,2.05,.02),(x+1.1*cos(pi*(i+.5)/6),2.05+.55*sin(pi*(i+.5)/6),.02),.03,white)
both(stand);canvas(-W+.05,W-.05,2.98,1.05,.4,['3f8a5c','fdf8ea'],16);entry('glass',white,'glow_f4f0c8')
block('Terrace',-W,W,3.05,3.16,-5.78,.02,white)
front('Glass room',[(-3.2,3.16),(3.2,3.16),(3.2,4.75),(0,6.35),(-3.2,4.75)],-5.7,-1.05,'glow_cfeee2')
for x in (-3.2,-2.13,-1.07,0,1.07,2.13,3.2):t=4.75+1.6*(1-abs(x)/3.2);beam('Iron bar',(x,3.16,-1.02),(x,t,-1.02),.07,white);beam('Roof bar',(x,t+.03,-1.0),(x,t+.03,-5.72),.06,white)
for y in (3.95,4.75):box('Iron bar',0,y,-1.02,6.4,.07,.07,white)
for s in (-1,1):
    beam('Iron eave',(s*3.25,4.72,-1.0),(0,6.38,-1.0),.12,white)
    for i in range(6):z=-1.05-i*.92;beam('Roof hoop',(s*3.2,3.16,z),(s*3.2,4.75,z),.07,white);beam('Roof hoop',(s*3.2,4.78,z),(0,6.38,z),.07,white)
for i in range(11):x=-3.0+i*.6;dome('Terrace leaves',x,3.16,-.55,.32,.5+.22*(i%3),('4e894a','6fa24b','3d7748')[i%3],7,2);dome('Terrace bloom',x+.1,3.62+.2*(i%3),-.42,.13,.15,('ee697f','ffca64','fff4cf','b87fc4')[i%4],6,2)
rails(-W+.08,W-.08,3.16,-.06,.5,24,white,.03);front('Finial',oval(0,6.62,.14,n=8),-1.1,-1.0,gold)
post('Barrel',-2.78,0,.42,.64,.24,'8a5531',10,.27);dome('Shrub',-2.78,.4,.64,.3,.42,'4e894a',8,3)
for i in range(6):dome('Shrub rose',-2.78+.2*cos(i*1.1),.55+.06*(i%3),.64+.2*sin(i*1.1),.075,.09,'ee697f',6,2)
finish('hana')

# Yuzukido: a low lacquered dorayaki shop under one great copper roof.
begin('Dorayaki shop')
lac,green='4a2c23','5f9c8a'
shell(W,3.0,lac,[door,(.95,3.05,.95,2.25,'glow_ffcf8a')],1.0)
for i in range(30):x=-3.4+i*.235;box('Board joint',x,1.5,.006,.02,2.9,.012,'38201a') if not -.7<x<.7 and not .9<x<3.1 else None
ring('Moon frame',-2.0,1.5,.92,1.08,-.02,.14,'8a5a35',22);front('Moon window',oval(-2.0,1.5,.94,n=22),.0,.03,'glow_ffd98a')
for i in range(5):h=.92*(1-((i-2)*.32/.94)**2)**.5;box('Moon lattice',-2.0+(i-2)*.32,1.5,.05,.035,2*h,.03,lac)
for y in (1.2,1.8):box('Moon lattice',-2.0,y,.05,1.74,.035,.03,lac)
front('Moon cloud',oval(-1.75,1.12,.4,.1,10),.05,.08,'8a5a35')
box('Griddle',2.0,1.0,-.45,2.0,.12,.6,'4a4f55')
for i in range(6):post('Pancake',1.2+i*.32,1.06,1.1,-.35,.12,'b5682d',10)
box('Counter ledge',2.0,.92,.1,2.2,.1,.32,'a4683c');glaze(.95,3.05,.95,2.25,1,1,'8a5a35')
for i in range(5):post('Dorayaki',1.3+i*.34,.97,1.09,.12,.12,'a4562a',9)
hip(-W-.08,W+.08,-5.9,1.12,2.95,5.0,2.3,green,'74b09d',.16)
hip(-1.35,1.35,-3.9,-1.4,4.75,5.65,.8,green,'74b09d',.12);block('Monitor',-1.05,1.05,4.3,4.75,-3.6,-1.7,lac)
noren(-.72,.72,2.3,.62,.2,4,'d9772e','fff4d8');entry('slide','a4683c')
for s in (-1,1):beam('Sign leg',(s*1.1,2.98,.86),(s*1.1,3.4,.86),.07,lac)
# The cake itself, cut to show the bean paste.
beam('Cake post',(2.5,3.4,.1),(2.5,3.85,.1),.08,iron);dome('Cake top',2.5,4.12,.1,.56,.24,'a4562a',16,3);post('Bean paste',2.5,4.0,4.12,.1,.5,'3f2222',16);dome('Cake foot',2.5,4.0,.1,.56,.2,'c98549',16,3,True)
flank(W,(1.6,),'8a5a35');post('Steamer',-2.78,.0,.5,.64,.25,'b98a54',12);dome('Steamer lid',-2.78,.5,.64,.27,.16,'d8b27a',12,2);box('Steamer band',-2.78,.26,.64,.53,.06,.3,lac)
finish('yuzuki')

# Goldfish shop: three storeys with red galleries and a tank two floors high.
begin('Goldfish house')
red,tilec='c93a2a','3d5560'
shell(W,8.4,white,[(-3.05,-.9,.5,2.45,'glow_bfe7ee'),door,(.9,3.05,.5,2.45,'glow_bfe7ee'),(-1.15,1.15,3.95,7.45,'glow_3fa3bf')],.7)
ring_pts=((-1.15,3.95),(1.15,3.95),(1.15,7.45),(-1.15,7.45))
glaze(-1.27,1.27,3.83,7.57,1,1,red,.05,.14);box('Water line',0,7.2,-.3,2.3,.04,.5,'glow_d9f6fa')
for x,y,s,c,d in ((-.4,4.7,1.5,'e8562f',1),(.45,5.4,1.3,'fff4ea',-1),(-.35,6.1,1.7,'d9302a',1),(.5,6.75,1.2,'f0944a',-1),(.55,4.35,.9,'2d3138',-1)):fish(x,y,-.3,s,c,d)
for x,h in ((-.9,1.6),(-.7,1.1),(.85,1.9),(.65,1.2)):
    for i in range(5):dome('Weed',x+.07*(i%2),3.98+h*i/5,-.42,.1,.3,'3f8a5c',5,2)
for i in range(9):dome('Pebble',-1.0+i*.25,3.95,-.3,.14,.1,('d9c7a0','b59b78')[i%2],6,2)
def tanks(s):
    x=s*1.98
    for j in range(3):
        for i in range(2):
            u=x+(i-.5)*1.0;y=.84+j*.58;box('Tank',u,y,-.4,.92,.42,.42,'glow_6cc7d8');box('Tank rim',u,y+.23,-.4,.96,.05,.46,black);fish(u-.1+.2*(i%2),y,-.18,.55,('e8562f','fff4ea','2d3138')[(i+j)%3],1-2*(j%2))
    glaze(x-1.07,x+1.07,.5,2.45,1,1,red);box('Sill',x,.46,.1,2.25,.1,.26,red)
    for y in (4.75,6.85):
        window(s*2.3,y,.03,1.5,1.15,1,1,red,'glow_ffe0a8',.09)
        for i in range(5):box('Lattice',s*2.3+(i-2)*.29,y,.06,.04,1.15,.04,red)
        for q in (-.2,.2):box('Lattice',s*2.3,y+q,.06,1.5,.04,.04,red)
both(tanks)
for y,d in ((3.05,1.05),(5.72,.62)):
    for s in (-1,1):
        a,b=sorted((s*(1.35 if y>4 else 0),s*(W+.06)));tiled(a,b,-.02,y+.42*d+.12,d,y-.06,tilec,'52707c',.3,.1)
        beam('Corner lift',(s*(W-.35),y,d),(s*(W+.12),y+.2,d+.04),.13,'52707c')
for s in (-1,1):rails(*sorted((s*1.45,s*3.3)),5.92,.3,.42,8,red)
hip(-W-.12,W+.12,-5.9,.7,8.4,9.35,1.6,tilec,'52707c',.14)
for s in (-1,1):beam('Corner lift',(s*(W-.4),8.42,.7),(s*(W+.16),8.7,.74),.15,'52707c')
entry('glass',red,'glow_ffe7bd');flank(W,(1.6,4.6,7.1),red)
post('Tub',-2.78,0,.42,.64,.22,'3f6fa8',12,.29);post('Water',-2.78,.36,.4,.64,.26,'glow_8ad4e0',12);dome('Tub fish',-2.72,.4,.7,.07,.04,'e8562f',6,2);dome('Tub fish',-2.86,.4,.58,.06,.04,'fff4ea',6,2)
finish('kingyo')

# Tea house: earthen walls below a thick thatched roof.
begin('Thatched tea house')
earth,straw,bamboo='c9a877','a38a52','b9a45c'
shell(W,3.1,earth,[(-3.0,-.95,1.05,2.2,'glow_fff0cd'),door,(.95,2.0,1.45,2.3,'glow_fff0cd')],.5)
block('Low boards',-W,-.68,0,.62,0,.05,'5b3a28');block('Low boards',.68,W,0,.62,0,.05,'5b3a28')
for x in (-3.4,-.76,.76,2.25,3.4):box('Post',x,1.5,.02,.13,3.0,.13,'5b3a28')
box('Lintel',0,2.48,.03,6.9,.12,.14,'5b3a28')
for i in range(15):box('Bamboo bar',-2.94+i*.137,1.62,.02,.035,1.15,.035,bamboo)
for y in (1.3,1.95):box('Bamboo bar',-1.98,y,.045,2.05,.035,.03,bamboo)
for i in range(5):box('Bamboo bar',1.05+i*.21,1.87,.02,.035,.85,.035,bamboo)
box('Crawl door',2.82,.62,.03,.72,.78,.05,'8a5a35');box('Crawl frame',2.82,1.04,.05,.86,.08,.08,'5b3a28');box('Crawl frame',2.82,.2,.05,.86,.08,.08,'5b3a28')
part('Thatch',[(-W-.1,2.72,1.0),(W+.1,2.72,1.0),(W+.1,2.72,-5.95),(-W-.1,2.72,-5.95),(-W-.14,3.25,1.12),(W+.14,3.25,1.12),(W+.14,3.25,-6.0),(-W-.14,3.25,-6.0),(-1.7,6.45,-2.45),(1.7,6.45,-2.45)],[(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,9,8),(5,6,9),(6,7,8,9),(7,4,8)],straw)
for i in range(34):
    x=-3.5+i*.212;f=min(1,(3.6-abs(x))/1.9);t=.25+.7*rnd.random();beam('Straw',(x,3.27+3.2*f*(t-.2),1.12-3.57*f*(t-.2)),(x,3.27+3.2*f*t,1.12-3.57*f*t),.05,('8b7440','b69c62')[i%2])
for i in range(26):box('Cut straw',-3.42+i*.274,2.98,1.08,.12,.44,.06,('8b7440','b69c62')[i%2])
block('Ridge cap',-1.85,1.85,6.32,6.62,-2.85,-2.05,'6b5a34')
for i in range(6):x=-1.6+i*.64;beam('Ridge log',(x-.1,6.0,-1.75),(x+.12,6.95,-2.6),.12,wood);beam('Ridge log',(x-.1,6.0,-3.15),(x+.12,6.95,-2.3),.12,wood)
beam('Ridge pole',(-1.95,6.66,-2.45),(1.95,6.66,-2.45),.16,bamboo)
for s in (-1,1):beam('Sign rope',(s*.9,2.76,.95),(s*.9,2.64,.95),.03,wood)
noren(-.7,.7,2.34,.8,.16,3,'4d7a4a','f3e6cf');entry('slide','5b3a28','glow_fff0cd');flank(W,(1.7,),'5b3a28','glow_fff0cd')
post('Basin',2.78,0,.44,.64,.25,'8f918a',9,.28);post('Water',2.78,.42,.46,.64,.19,'7fb0b4',9);beam('Spout',(2.78,.86,.42),(2.78,.68,.72),.05,bamboo);beam('Spout post',(2.78,0,.42),(2.78,.9,.42),.06,bamboo)
finish('sabo')

# Bath house: shrine-like gables, two curtains, Mount Fuji and a chimney.
begin('Bath house')
tile2,roll2='55606f','6b7788'
shell(W,4.6,white,[(-3.1,-1.7,1.0,2.4,'glow_ffe7bd'),(-1.45,1.45,0,2.6,'glow_ffdca0'),(1.7,3.1,1.0,2.4,'glow_ffe7bd')],.9)
for x in (-3.4,-1.57,1.57,3.4):box('Post',x,2.3,.02,.17,4.6,.16,wood)
for y in (.5,2.72,4.45):box('Beam',0,y,.03,6.9,.16,.14,wood) if y>1 else both(lambda s:box('Beam',s*2.5,.5,.03,1.9,.16,.14,wood))
def lattice(s):
    for i in range(8):box('Lattice',s*2.4+(i-3.5)*.18,1.7,.0,.05,1.4,.06,wood)
    box('Blue tile',s*2.5,.22,.03,1.8,.42,.05,'5594ae')
both(lattice)
noren(-1.4,-.05,2.52,.95,.08,3,'2f5f9c','fff7ea');noren(.05,1.4,2.52,.95,.08,3,'c0392f','fff7ea')
box('Shoe lockers',0,1.0,-.75,2.6,1.7,.2,'a4683c')
for i in range(8):
    for j in range(5):box('Locker',-1.12+i*.32,.38+j*.32,-.63,.27,.27,.03,'c98d52')
karahafu(2.15,3.0,.95,-.2,1.2,tile2,roll2,'a4683c')
for s in (-1,1):beam('Porch arm',(s*1.62,2.3,.05),(s*1.62,2.86,.95),.14,wood)
box('Porch beam',0,2.94,1.0,3.6,.16,.16,wood);front('Pendant',[(-.3,3.52),(.3,3.52),(.18,3.28),(0,3.14),(-.18,3.28)],1.17,1.24,gold)
# Great gable with the painted mountain.
g0,g1=4.75,7.0
front('Gable wall',[(-3.1,g0),(3.1,g0),(0,g1)],-5.7,-.1,'9fd0e0')
front('Fuji',[(-2.1,g0+.12),(2.1,g0+.12),(.4,5.98),(-.4,5.98)],-.1,-.04,'3f6fa8');front('Snow',[(-.72,5.72),(-.42,5.56),(-.2,5.7),(.05,5.52),(.3,5.7),(.52,5.56),(.72,5.72),(.4,6.0),(-.4,6.0)],-.04,-.0,'fffdf6')
front('Rising sun',oval(1.35,5.42,.24,n=12),-.1,-.05,'d9432f')
for i in range(5):front('Pine',oval(-1.9+i*.95,g0+.14,.36,.16,8),-.02,.03,'2f6a4a')
gabled(W+.12,-5.85,.4,4.72,7.25,tile2,roll2,.16);block('Ridge box',-.16,.16,7.2,7.5,-5.9,.46,roll2);front('Ridge end',oval(0,7.4,.26,n=8),.44,.56,roll2)
for s in (-1,1):beam('Barge',(s*(W+.08),4.62,.4),(0,7.12,.4),.18,'a4683c')
box('Gable beam',0,4.68,.0,6.4,.18,.3,wood)
post('Chimney',2.3,4.5,9.3,-4.7,.3,'d8d2c4',12,.22)
for y in (6.4,7.6,8.8):post('Chimney band',2.3,y,y+.12,-4.7,.3-.017*(y-4.5),'a4553c',12)
flank(W,(1.8,),wood)
post('Pail stack',2.78,0,.2,.64,.2,'d8b27a',10,.24);post('Pail stack',2.78,.2,.4,.64,.2,'f2c85b',10,.24);post('Pail stack',2.78,.4,.6,.64,.2,'d8b27a',10,.24);box('Towel',2.78,.62,.64,.34,.05,.2,'8fc0d4')
finish('hiyori')

# Tenmondo: a navy tower with an open observatory dome.
begin('Observatory')
navy,silver='1f2c55','c4cedb'
shell(W,6.15,navy,[(-3.0,-.95,.6,2.4,'131c3b'),door,(.95,3.0,.6,2.4,'131c3b')],.8)
for x in (-3.36,3.36):box('Pilaster',x,3.1,.04,.22,6.2,.2,silver)
for y in (3.0,6.12):box('Cornice',0,y,.06,7.0,.16,.26,silver)
stars=[(-2.7,5.3),(-2.1,5.05),(-1.55,5.2),(-1.0,4.75),(-1.15,4.15),(-.35,4.0),(-.2,4.62)];cass=[(1.0,5.35),(1.45,4.9),(1.9,5.3),(2.3,4.75),(2.85,5.15)]
for c in (stars+[stars[3]],cass):
    for a,b in zip(c,c[1:]):beam('Star line',(*a,.02),(*b,.02),.025,'8fa6d8')
    for x,y in c:front('Star',oval(x,y,.075,n=5),.02,.06,'glow_ffe9a8')
def scopes(s):
    x=s*1.98;glaze(x-1.02,x+1.02,.6,2.4,2,1,silver)
    if s<0:
        beam('Scope',(x-.4,1.1,-.35),(x+.35,1.75,-.3),.2,cream);beam('Scope end',(x+.33,1.73,-.3),(x+.5,1.88,-.29),.26,gold)
        for a in (-.3,0,.3):beam('Scope leg',(x,1.4,-.33),(x+a,.62,-.3+.1*abs(a)),.05,wood)
    else:
        dome('Globe',x,1.35,-.35,.42,.42,'3f7fa8',14,4);dome('Globe',x,1.35,-.35,.42,.42,'3f7fa8',14,4,True);ring('Meridian',x,1.35,.46,.52,-.38,-.32,gold,18);post('Globe foot',x,.62,.9,-.35,.24,gold,10,.05)
    for i in range(9):box('Star',x+rnd.uniform(-.9,.9),rnd.uniform(1.6,2.3),-.76,.04,.04,.02,'glow_fff3c1')
    front('Port',oval(s*2.6,3.65,.3,n=14),.02,.05,'glow_ffd98a');ring('Port ring',s*2.6,3.65,.3,.4,.0,.1,silver,14)
both(scopes)
post('Drum',0,6.15,6.9,-2.95,2.62,'e8ecef',20);post('Drum rim',0,6.86,7.0,-2.95,2.72,silver,20)
dome('Dome',0,7.0,-2.95,2.5,2.0,silver,20,5)
for i in range(7):
    a=.12+i*.19;b=a+.2;y0,y1=7.02+2.03*sin(a),7.02+2.03*sin(b);z0,z1=-2.93+2.53*cos(a),-2.93+2.53*cos(b)
    part('Dome slit',[(-.42,y0,z0),(.42,y0,z0),(.42,y1,z1),(-.42,y1,z1)],[(0,1,2,3)],'0f1630')
    for s in (-1,1):beam('Slit rail',(s*.45,y0+.02,z0+.01),(s*.45,y1+.02,z1+.01),.09,'8fa0b4')
beam('Great tube',(0,7.75,-2.2),(0,8.75,.05),.44,cream);beam('Tube end',(0,8.7,-.05),(0,8.86,.3),.54,gold)
box('Door hood',0,2.62,.45,2.0,.12,.95,silver);entry('solid',silver,'glow_ffd98a',panel='2f4378');flank(W,(1.6,4.6),silver,'glow_ffd98a')
post('Sundial',-2.78,0,.62,.64,.16,'a7adb4',8,.13);post('Dial',-2.78,.62,.7,.64,.27,'d8dde2',14);front('Gnomon',[(-2.95,.7),(-2.6,.7),(-2.95,.98)],.62,.66,gold)
finish('tenmon')

# Mizuiro: a sea-blue parlour with a wave for a parapet and bubble windows.
begin('Water blue parlour')
aqua,sea='bfe4ec','5fb4c9'
shell(W,5.4,aqua,[(-3.05,-.9,.55,2.4,'glow_e8fbff'),door,(.9,3.05,.55,2.4,'glow_e8fbff')],.8)
xs=[-W+2*W*i/28 for i in range(29)]
for k,(c,z) in enumerate((('eaf8fa',-.6),(sea,-.3),('2f8fae',.02))):
    front('Wave',[(-W,5.0),(W,5.0)]+[(x,5.95-.28*k+.3*sin(x*1.75+k*1.3)) for x in xs[::-1]],z-.3,z+.06,c)
for x,y,r in ((-2.55,4.35,.5),(-1.45,3.95,.34),(-1.25,4.7,.24),(-.35,4.4,.46),(.55,3.92,.28),(.6,4.72,.2)):ring('Bubble ring',x,y,r,r+.1,-.02,.1,white,16);front('Bubble',oval(x,y,r,n=16),.0,.03,'glow_9be0ee');front('Bubble shine',oval(x-r*.35,y+r*.35,r*.2,r*.13,8),.03,.04,'ffffff')
# A parfait taller than a person on the balcony.
box('Balcony',2.2,3.12,.2,2.2,.12,.8,white);rails(1.15,3.25,3.18,.52,.4,9,white,.03)
post('Glass foot',2.2,3.18,3.26,.1,.34,'e6f6f8',14);post('Glass stem',2.2,3.26,3.62,.1,.06,'e6f6f8',8)
for y0,y1,r0,r1,c in ((3.62,3.92,.2,.3,'d9607a'),(3.92,4.2,.3,.38,'fff6e2'),(4.2,4.5,.38,.45,'5fb4c9'),(4.5,4.72,.45,.5,'f3d9a4')):post('Parfait',2.2,y0,y1,.1,r0,c,14,r1)
dome('Ice cream',2.02,4.7,.1,.32,.42,'fffaf0',12,3);dome('Ice cream',2.42,4.7,.16,.3,.36,'9be0ee',12,3);dome('Cherry',2.2,5.1,.2,.12,.18,'d9302a',8,3);beam('Wafer',(2.5,4.75,-.05),(2.75,5.5,-.05),.13,'c98d52');beam('Straw',(1.95,4.8,-.05),(1.7,5.6,-.05),.07,'e8562f')
def parlour(s):
    x=s*1.98;glaze(x-1.07,x+1.07,.55,2.4,3,1,white);box('Table',x,1.0,-.4,1.7,.05,.4,white)
    for i in range(4):post('Soda',x-.6+i*.4,1.03,1.3,-.38,.06,('glow_4fc3d9','glow_7fd6a4','glow_f28fb0')[i%3],8,.09);dome('Float',x-.6+i*.4,1.3,-.38,.09,.1,'fffaf0',8,2)
    front('Wave dado',[(x-1.1,.02),(x+1.1,.02)]+[(x+1.1-.22*i,.36+.07*(i%2)) for i in range(11)],.0,.06,sea)
both(parlour)
for i in range(14):x=-W+.1+(i+.5)*(2*W-.2)/14;front('Scallop',[(x-.24,2.98),(x+.24,2.98)][::-1]+oval(x,2.62,.24,.2,8,pi,tau),.98,1.03,(sea,'fffaf0')[i%2]);side('Awning',[(0,3.05),(1.03,2.95),(1.03,2.88),(0,2.99)],x-.24,x+.24,(sea,'fffaf0')[i%2])
entry('glass',white,'glow_d9f6fa');flank(W,(1.6,4.2),white,'glow_9be0ee')
dome('Shell',2.78,.05,.64,.28,.4,'f3b7a6',10,3);dome('Coral',2.95,.0,.8,.12,.5,'e8758a',6,2);post('Shell sand',2.78,0,.08,.64,.29,'ecd9a8',12)
finish('mizuiro')

# Radio station: the whole front is an old table set. Flat top at 6.72 m for the mast.
begin('Radio set')
walnut,cloth,rred='7a4326','d8b77d','c4262c'
shell(W,3.0,rred,[(-3.05,-.9,.45,2.4,'glow_fff1d8'),door,(.9,3.05,.45,2.4,'glow_fff1d8')],1.1,floor=white)
block('Radio case',-W,W,3.0,6.72,-5.78,.0,walnut);block('Case foot',-W-.03,W+.03,2.98,3.2,-.05,.16,'4f2a18');block('Case top',-W-.03,W+.03,6.5,6.72,-5.8,.16,'4f2a18')
for x in (-3.38,3.38):block('Case side',x-.1,x+.1,3.2,6.5,-.05,.16,'92552f')
front('Speaker cloth',oval(-1.62,4.92,1.3,n=26),.0,.05,cloth);ring('Speaker ring',-1.62,4.92,1.28,1.45,.0,.16,gold,26)
for i in range(9):h=1.27*(1-((i-4)*.29/1.28)**2)**.5;box('Speaker slat',-1.62+(i-4)*.29,4.92,.09,.07,2*h,.07,walnut)
box('Dial frame',1.62,5.42,.04,2.7,1.2,.14,gold);box('Dial',1.62,5.42,.12,2.5,1.0,.03,'glow_ffdf9a')
for i in range(21):box('Dial mark',.5+i*.112,5.62,.14,.02,.26 if i%5==0 else .14,.012,'4f2a18')
box('Dial line',1.62,5.45,.14,2.3,.025,.012,'4f2a18');box('Needle',2.05,5.42,.15,.045,.88,.02,'d9302a')
for i in range(6):box('Dial word',.62+i*.4,5.18,.14,.2,.06,.012,'8a5a35')
for x in (.75,2.5):ring('Knob ring',x,4.1,.3,.38,.0,.08,gold,16);front('Knob',oval(x,4.1,.3,n=16),.0,.26,'4f2a18');box('Knob mark',x,4.28,.27,.04,.16,.02,gold)
for i in range(4):box('Key',1.32+i*.2,4.08,.08,.15,.34,.18,cream if i!=1 else 'd9302a')
def lobby(s):
    x=s*1.98;glaze(x-1.07,x+1.07,.45,2.4,2,1,white);box('White band',x,.3,.03,2.3,.1,.03,white)
    if s<0:box('Desk',x,.85,-.6,1.5,.75,.4,white);box('Desk stripe',x,.95,-.39,1.5,.12,.02,rred);post('Mic arm',x+.3,1.22,1.62,-.55,.025,black,5);dome('Mic',x+.3,1.6,-.5,.1,.16,'9aa0a4',8,3)
    else:
        box('Rack',x,1.3,-.8,1.5,1.6,.3,black)
        for i in range(5):box('Rack unit',x,.68+i*.3,-.64,1.36,.22,.03,'3b464d');box('Rack light',x-.5+.2*i,.68+i*.3,-.62,.3,.06,.02,('glow_7dffb4','glow_ffcf6e','glow_ff6a5a')[i%3])
both(lobby)
box('On air',0,2.66,.12,1.35,.34,.24,black);box('On air light',0,2.66,.25,1.2,.22,.02,'glow_ff4a3a')
side('Hood',[(0,3.0),(1.0,2.94),(1.0,2.85),(0,2.88)],-W+.1,W-.1,'4f2a18');entry('glass',white,'glow_fff1d8');flank(W,(1.6,4.9),gold)
box('Speaker box',2.78,.42,.64,.44,.84,.42,black);ring('Cone',2.78,.32,.08,.17,.85,.88,'9aa0a4',12);ring('Cone',2.78,.65,.03,.09,.85,.88,'9aa0a4',10)
finish('radio')

# Yofukashi: a stainless night diner with neon and a crescent on a pole.
begin('Night diner')
chrome,mid='c1cbd6','22315e'
def bus(w,z1,r,n=6):
    p=[(-w,-5.75)]+[(-w+r-r*cos(half*i/n),z1-r+r*sin(half*i/n)) for i in range(n+1)];return p+[(-x,z) for x,z in p[::-1]]
block('Back',-W,W,0,3.1,-5.78,-1.2,mid)
for s in (-1,1):
    arc=[(s*(W-.8+.8*cos(half*i/6)),-.8+.8*sin(half*i/6)) for i in range(7)];poly=[(s*W,-1.2)]+arc+[(s*.72,0),(s*.72,-1.2)]
    plan('Chrome dado',poly,0,1.05,chrome);plan('Chrome head',poly,2.42,3.1,chrome)
    for y in (.3,.52,.74):plan('Navy band',[(x+(s*.015 if abs(x)>1 else 0),z+.015) for x,z in poly],y,y+.1,mid)
    box('Window light',s*2.0,1.73,-1.16,2.5,1.4,.03,'glow_ffdf9a')
    for i in range(3):box('Mullion',s*(.75+i*.95),1.73,-.03,.07,1.4,.07,chrome)
    beam('Corner post',(s*(W-.24),1.05,-.24),(s*(W-.24),2.42,-.24),.07,chrome);box('Pier',s*(W-.03),1.73,-1.05,.06,1.4,.3,chrome)
    box('Counter',s*1.95,1.12,-.55,2.3,.07,.5,'c8342e');box('Pie case',s*2.3,1.36,-.6,.6,.38,.34,'glow_fff3d0')
    for i in range(3):dome('Pie',s*2.3+(i-1)*.18,1.24,-.42,.08,.1,'c98549',7,2)
    for i in range(2):post('Mug',s*(1.2+i*.35),1.16,1.32,-.5,.06,white,8)
box('Door head',0,2.76,-.6,1.5,.68,1.2,chrome);entry('glass',chrome,'glow_ffdf9a',h=2.38)
plan('Roof',bus(W+.06,.1,.85),3.1,3.24,mid);side('Barrel roof',[(-5.75,3.24)]+[(-2.85-2.85*cos(pi*i/12),3.24+.62*sin(pi*i/12)) for i in range(1,12)]+[(0,3.24)],-W+.35,W-.35,chrome)
for y,c in ((3.03,'glow_ff6fa5'),(2.5,'glow_6fd3ff')):
    pts=bus(W+.05,.07,.84)[1:-1]
    for a,b in zip(pts,pts[1:]):beam('Neon',(a[0],y,a[1]),(b[0],y,b[1]),.055,c) if y>3 or abs(a[0])>.75 and a[0]*b[0]>0 else None
for s in (-1,1):beam('Sign leg',(s*1.2,3.2,-.1),(s*1.2,3.5,-.1),.07,iron)
beam('Moon pole',(2.75,3.2,-.5),(2.75,4.75,-.5),.1,iron)
out=oval(2.75,5.25,.72,n=16,a0=.75,a1=tau-.75);inn=[(2.75+.32+.6*cos(t),5.25+.6*sin(t)) for t in [(tau-1.0)-(tau-2.0)*i/16 for i in range(17)]]
for i in range(16):front('Crescent',[out[i],out[i+1],inn[15-i],inn[16-i]],-.6,-.4,'glow_ffe28a')
front('Neon star',[(3.12+(.2 if i%2==0 else .085)*cos(half+i*pi/5),5.35+(.2 if i%2==0 else .085)*sin(half+i*pi/5)) for i in range(10)],-.56,-.44,'glow_6fd3ff')
flank(W,(1.75,),chrome,'glow_ffdf9a',-3.2);post('Stool foot',-2.78,0,.06,.64,.2,chrome,12);post('Stool stem',-2.78,.06,.6,.64,.045,chrome,6);post('Stool seat',-2.78,.6,.74,.64,.24,'c8342e',14)
finish('yofukashi')

# Udon: a tall timber house; chopsticks lift the noodles past two floors.
# The upper eave stops at the white panel, so the noodles hang clear of it.
begin('Udon tower')
cedar,cedar2='a06a3e','6b4128'
shell(W,8.35,cedar,[(-3.05,-.9,.7,2.4),door,(.9,3.05,.7,2.4)],.8)
for y in (3.0,5.7,8.2):box('Floor beam',0,y,.05,7.0,.22,.24,cedar2)
for x in (-3.36,-1.7,1.7,3.36):box('Post',x,4.2,.03,.2,8.4,.18,cedar2)
for y in (4.45,7.0):
    for s in (-1,1):
        window(s*2.53,y,.03,1.36,1.3,1,1,cedar2,'glow_ffe3ae',.07)
        for i in range(5):box('Lattice',s*2.53+(i-2)*.25,y,.06,.045,1.3,.05,cedar2)
    box('White panel',0,y-.05,.02,3.1,2.1,.03,'fbf4e2')
for y,d,runs in ((3.1,1.05,((-W-.06,W+.06),)),(5.8,.55,((-W-.06,-1.62),(1.62,W+.06)))):
    for a,b in runs:tiled(a,b,-.02,y+.42*d+.14,d,y-.04,slate,roll,.31,.1)
    for i in range(8):
        x=-3.2+i*.914
        if any(a<x<b for a,b in runs):box('Out beam',x,y-.12,d*.45,.09,.11,d*.9,cedar2)
tiled(-W-.1,W+.1,-2.9,9.15,.75,8.3,slate,roll,.31);tiled(-W-.1,W+.1,-2.9,9.15,-5.95,8.4,slate,roll,.6);box('Ridge',0,9.2,-2.9,7.1,.2,.28,roll)
for s in (-1,1):side('Gable',[(-.4,8.3),(-5.75,8.3),(-2.9,9.05)],*sorted((s*(W-.15),s*(W-.02))),'fbf4e2')
# Bowl on the first eave, noodles, sticks.
post('Bowl foot',0,3.62,3.76,.3,.36,'33506e',14,.44);post('Bowl',0,3.76,4.32,.3,.5,'33506e',18,.92);post('Broth',0,4.27,4.33,.3,.86,'d9a15a',18)
for i in range(9):x=-.42+i*.105;beam('Noodle',(x*1.15,4.25,.36+.05*(i%3)),(x,6.72,.42+.04*(i%2)),.085,('fff3d2','f1dfb0')[i%2])
for i in range(8):beam('Noodle',(-.6+i*.17,4.34,.6+.1*(i%2)),(-.4+i*.17,4.36,.05),.085,'fff3d2')
for z in (.3,.6):beam('Chopstick',(-.95,6.52,z),(2.6,7.75,z+.05),.13,'8c2f25')
post('Leek',-.5,4.34,4.4,.72,.1,'6fb45a',8);post('Fish cake',.5,4.34,4.4,.7,.17,'ffd9de',10);front('Fried tofu',[(-.2,4.34),(.35,4.34),(.1,4.72)],-.2,-.1,'c98540')
noren(-3.1,-.78,2.62,.6,.14,5,'264a72','fff7ea');noren(.78,3.1,2.62,.6,.14,5,'264a72','fff7ea');noren(-.68,.68,2.62,.6,.14,3,'264a72','fff7ea')
def kitchen(s):
    x=s*1.98;glaze(x-1.07,x+1.07,.7,2.4,1,1,cedar2);box('Counter',x,.86,-.4,2.0,.12,.5,'d8b27a')
    if s<0:
        box('Dough board',x,.95,-.36,1.2,.05,.4,'f1dfb0');beam('Rolling pin',(x-.5,1.05,-.3),(x+.4,1.05,-.3),.08,wood)
        for i in range(9):beam('Cut noodle',(x+.62,1.0,-.52+i*.04),(x+.95,1.0,-.52+i*.04),.025,'fff3d2')
    else:
        for i in range(2):post('Boiler',x-.4+i*.8,.92,1.24,-.45,.3,'9aa0a4',12);dome('Steam',x-.4+i*.8,1.3,-.45,.24,.4,'glow_fff9ec',8,2)
both(kitchen);entry('slide',cedar2);flank(W,(1.7,4.5,7.0),cedar2)
post('Lantern foot',-2.78,0,.14,.64,.16,black,10);post('Red lantern',-2.78,.14,.4,.64,.19,'glow_f0523a',12,.27);post('Red lantern',-2.78,.4,.7,.64,.27,'glow_f0523a',12,.19);post('Lantern cap',-2.78,.7,.8,.64,.17,black,10)
finish('udon')
exec((Path(__file__).parent/'townshops_b.py').read_text(encoding='utf-8'))
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'townshops.blend'),compress=True)
