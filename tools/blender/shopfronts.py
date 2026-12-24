"""Eight shop fronts of the north street, each built around the room behind it.
References in SHOP_REFERENCES.md. The street is on +Z, the wall line is z=0 and
every building stays inside x -3.25..3.25, z -6..0 apart from eaves and signs.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/shopfronts.py
"""
from pathlib import Path
from random import Random
from mathutils import Matrix
exec((Path(__file__).parent/'scenery.py').read_text(encoding='utf-8'))
rnd = Random(12)
half = pi/2


def solid(name, ring, a, b, put, color):
    """Extrude a ring (u,v) along w; put() turns (u,v,w) into game coordinates."""
    n = len(ring)
    if sum(ring[i][0]*ring[(i+1)%n][1]-ring[(i+1)%n][0]*ring[i][1] for i in range(n)) < 0:
        ring = ring[::-1]
    faces = [tuple(reversed(range(n))), tuple(range(n,2*n))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return part(name, [put(u,v,w) for w in (a,b) for u,v in ring], faces, color)


def front(name, ring, z0, z1, color):
    """A shape seen from the street, points are (x,y)."""
    return solid(name, ring, z0, z1, lambda u,v,w:(u,v,w), color)


def side(name, ring, x0, x1, color):
    """A profile seen from the side, points are (z,y)."""
    return solid(name, [(-z,y) for z,y in ring], x0, x1, lambda u,v,w:(w,v,-u), color)


def plan(name, ring, y0, y1, color):
    """A floor plan, points are (x,z)."""
    return solid(name, [(x,-z) for x,z in ring], y0, y1, lambda u,v,w:(u,w,-v), color)


def block(name, x0, x1, y0, y1, z0, z1, color):
    return box(name,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,abs(z1-z0),color)


def oval(x,y,r,q=None,n=20,a0=0,a1=tau):
    q=q or r;m=n if a1-a0>6.2 else n+1
    return [(x+r*cos(a0+(a1-a0)*i/n),y+q*sin(a0+(a1-a0)*i/n)) for i in range(m)]


def archway(x,y0,spring,r,n=12):
    return [(x-r,y0),(x+r,y0)]+oval(x,spring,r,n=n,a0=0,a1=pi)


def hoop(name,x,y,r0,r1,z0,z1,color,n=14,foot=None):
    """Half ring standing on two legs down to foot."""
    for i in range(n):
        a,b=pi*i/n,pi*(i+1)/n
        front(name,[(x+r*cos(t),y+r*sin(t)) for r,t in ((r0,a),(r1,a),(r1,b),(r0,b))],z0,z1,color)
    if foot is not None:
        for s in (-1,1):block(name,*sorted((x+s*r0,x+s*r1)),foot,y,z0,z1,color)


def post(name,x,y0,y1,z,r,color,n=10,top=None):
    top=r if top is None else top
    v=[(x+q*cos(i*tau/n),y,z+q*sin(i*tau/n)) for q,y in ((r,y0),(top,y1)) for i in range(n)]
    return part(name,v,[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]+[tuple(range(n)),tuple(range(2*n-1,n-1,-1))],color)


def dome(name,x,y,z,r,h,color,n=14,rings=4,lower=False):
    v=[];s=-1 if lower else 1
    for j in range(rings):
        t=half*j/rings
        v+=[(x+r*cos(t)*cos(i*tau/n),y+s*h*sin(t),z+r*cos(t)*sin(i*tau/n)) for i in range(n)]
    v.append((x,y+s*h,z));f=[]
    for j in range(rings-1):
        for i in range(n):f.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
    f+=[((rings-1)*n+i,rings*n,(rings-1)*n+(i+1)%n) for i in range(n)]+[tuple(range(n))]
    return part(name,v,f if not lower else [tuple(reversed(q)) for q in f],color)


def window(x,y,z,w,h,cols,rows,frame,light,t=.06,sill=None):
    """Glass set 8cm into its frame, with real bars standing in front."""
    box('Glass',x,y,z-.05,w,h,.03,light)
    for s in (-1,1):
        box('Jamb',x+s*(w/2+t/2),y,z,t,h+2*t,.16,frame);box('Head',x,y+s*(h/2+t/2),z,w,t,.16,frame)
    for i in range(1,cols):box('Bar',x+w*(i/cols-.5),y,z,t*.62,h,.07,frame)
    for i in range(1,rows):box('Bar',x,y+h*(i/rows-.5),z,w,t*.62,.06,frame)
    if sill:box('Sill',x,y-h/2-t-.04,z+.07,w+.28,.09,.27,sill)


def tiled(x0,x1,za,ya,zb,yb,color,roll,step=.27,t=.11):
    """A roof slope from its ridge (za,ya) to its eave (zb,yb) with round tiles."""
    side('Slope',[(za,ya),(zb,yb),(zb,yb-t),(za,ya-t)],x0,x1,color)
    n=round((x1-x0)/step)
    for i in range(n+1):
        x=x0+(x1-x0)*i/n;beam('Tile roll',(x,ya+.02,za),(x,yb+.02,zb),.085,roll)
    beam('Eave',(x0,yb-.03,zb),(x1,yb-.03,zb),.12,roll)


def leafpot(x,z,s=1):
    post('Pot',x,0,.4*s,z,.2*s,'a4553c',9,.27*s)
    for i in range(7):
        a=i*2.4;dome('Leaves',x+.13*s*cos(a),.4*s+.05*(i%3),z+.13*s*sin(a),.17*s,.3*s,('4e894a','6fa24b','3d7748')[i%3],6,2)


def lean(first,angle,y,z):
    """Tip everything made since the given part towards the street."""
    c=Vector((0,-z,y));m=Matrix.Translation(c)@Matrix.Rotation(angle,4,'X')@Matrix.Translation(-c)
    for obj in list(group.objects)[first:]:obj.data.transform(m)


slate,roll='4a5566','5d6a7d'
offset=[0]


def finish(name):
    offset[0]+=9;export('front-'+name,offset[0])


# 1. Banquet hall: a two-storey restaurant in timber with a rounded porch gable.
wood,dark,plaster='7a452c','4f2c21','f3e6cf'
begin('Banquet house')
block('Footing',-3.2,3.2,0,.26,-5.95,.04,'8d8580')
block('Ground floor',-3.12,3.12,.2,3.2,-5.85,-.12,plaster);block('Upper floor',-3.05,3.05,3.1,5.9,-5.85,-.95,plaster)
for x in (-3.1,-1.28,1.28,3.1):box('Post',x,1.65,-.06,.19,2.9,.2,wood)
box('Lintel',0,2.62,-.03,6.35,.2,.24,wood)
for s in (-1,1):
    # Projecting lattice bays.
    x=s*2.2;block('Bay',x-.72,x+.72,.55,2.35,-.1,.2,dark);box('Lit paper',x,1.47,.215,1.32,1.56,.02,'glow_ffdca0')
    for i in range(11):box('Lattice',x+(i-5)*.128,1.47,.26,.045,1.62,.07,wood)
    for y in (.62,1.95,2.3):box('Rail',x,y,.265,1.46,.07,.1,wood)
    side('Bay roof',[(.0,2.56),(.44,2.42),(.44,2.36),(0,2.42)],x-.82,x+.82,dark);box('Bay foot',x,.47,.06,1.36,.14,.24,dark)
    # Sliding shoji doors in the middle.
    d=s*.55;box('Door paper',d,1.5,-.02,1.0,1.72,.03,'glow_fff0cd')
    for i in range(4):box('Door stile',d+(i-1.5)*.333,1.32,.03,.05,2.2,.06,wood)
    for y in (.3,.72,1.1,1.5,1.9,2.36):box('Door rail',d,y,.03,1.05,.055,.055,wood)
    box('Door panel',d,.5,.0,1.0,.42,.05,'a4683c')
    tiled(*sorted((s*1.62,s*3.24)),-.95,3.5,.72,2.86,slate,roll,.27)
    for i in range(3):beam('Bracket',(s*(1.8+i*.65),2.45,0),(s*(1.8+i*.65),2.82,.6),.085,wood)
box('Stone step',0,.08,.13,2.5,.16,.3,'a79c92')
# Porch gable, bulging outwards.
def curve(x):return 2.86+1.02*(1-(abs(x)/1.72)**1.9)
xs=[-1.72+3.44*i/16 for i in range(17)]
front('Porch roof',[(x,curve(x)) for x in xs]+[(x,curve(x)-.13) for x in xs[::-1]],-.95,1.2,slate)
for i in range(6):
    z=-.7+i*.36
    for a,b in zip(xs,xs[1:]):beam('Porch tile',(a,curve(a)+.03,z),(b,curve(b)+.03,z),.085,roll)
front('Barge board',[(x*.97,curve(x)-.13) for x in xs]+[(x*.93,curve(x)-.33) for x in xs[::-1]],1.06,1.16,'a4683c')
front('Porch wall',[(x*.9,max(2.72,curve(x)-.3)) for x in xs]+[(-1.5,2.66),(1.5,2.66)][::-1],.0,.08,plaster)
block('Porch ridge',-.1,.1,3.84,4.02,-.9,1.24,roll);front('Ridge end',oval(0,3.9,.14,n=8),1.2,1.3,roll)
box('Porch beam',0,2.68,.98,2.96,.17,.17,wood)
for s in (-1,1):beam('Porch arm',(s*1.34,2.05,.02),(s*1.34,2.62,.94),.13,wood);box('Porch purlin',s*1.34,2.68,.5,.15,.15,1.1,wood)
# A gilded sea bream instead of the usual gable pendant.
front('Bream',oval(-.04,3.2,.34,.2,16),1.1,1.2,'d5533f');front('Tail',[(.22,3.2),(.52,3.42),(.45,3.2),(.52,2.98)],1.1,1.18,'d5533f')
front('Fin',[(-.2,3.36),(.12,3.36),(.02,3.5)],1.1,1.18,'e98a4a');front('Eye',oval(-.22,3.25,.04,n=8),1.2,1.225,cream)
# Gallery with paper screens, a rail and the red and white festival cloth.
block('Gallery',-3.12,3.12,3.36,3.48,-.98,-.12,wood)
for i in range(6):
    x=(i-2.5)*.98;box('Screen',x,4.42,-.93,.9,1.72,.03,'glow_ffe6b4')
    for j in range(1,3):box('Screen bar',x+(j/3-.5)*.9,4.42,-.905,.03,1.72,.03,wood)
    for j in range(1,4):box('Screen bar',x,3.56+j*.43,-.905,.9,.03,.03,wood)
for i in range(7):box('Gallery post',(i-3)*.98,4.52,-.9,.09,2.1,.11,wood)
for i in range(5):box('Rail post',(i-2)*1.52,3.82,-.16,.1,.74,.1,wood)
for y in (3.9,4.18):box('Hand rail',0,y,-.16,6.3,.075,.1,wood)
for i in range(20):box('Festival cloth',(i-9.5)*.304,3.68,-.08,.304,.42,.03,'c93a31' if i%2 else 'fff7ea')
tiled(-3.36,3.36,-3.35,7.5,.32,5.72,slate,roll,.28);tiled(-3.36,3.36,-3.35,7.5,-6.1,6.05,slate,roll,.42)
for s in (-1,1):
    side('Gable',[(-.9,5.8),(-5.85,5.8),(-3.35,7.38)],*sorted((s*2.92,s*3.05)),plaster)
    front('Ridge tile',oval(s*3.38,7.62,.22,n=8),-3.5,-3.2,roll)
box('Ridge',0,7.55,-3.35,6.75,.27,.3,roll)
for i in range(9):box('Rafter',(i-4)*.78,5.68,-.3,.08,.1,1.15,wood)
finish('enkai')

# 2. The four and a half mat flat: rendered timber, tin roof, a steel outside stair.
render,tin,steel='dcc59c','8c5140','6d7f86'
begin('Boarding house')
block('Footing',-3.2,.95,0,.3,-5.9,.03,'9c948a');block('Ground floor left',-3.18,.92,.2,2.86,-5.88,0,render)
block('Yard slab',.92,3.2,0,.05,-1.05,.02,'9c948a');block('Ground floor right',.92,3.18,0,2.86,-5.88,-1.05,'cdb487');block('Upper floor',-3.18,3.18,2.86,5.42,-5.88,-1.05,render)
for i in range(9):box('Boarding',-1.13,.36+i*.09,.012,4.1,.02,.03,'b39a70')
# Entrance: two glazed timber sliding doors below a little tin hood.
for s in (-1,1):
    box('Door light',s*.35,1.52,.0,.6,1.1,.04,'glow_ffd996');box('Door panel',s*.35,.58,.03,.66,.68,.05,'a06a3e')
    for x in (.04,.66):box('Stile',s*x,1.22,.05,.07,2.1,.07,wood)
    for y in (.95,1.5,2.1):box('Rail',s*.35,y,.05,.62,.06,.06,wood)
box('Door head',0,2.3,.05,1.5,.12,.16,wood);side('Hood',[(0,2.72),(.85,2.46),(.85,2.41),(0,2.66)],-.98,.9,tin)
for i in range(8):beam('Hood rib',(-.92+i*.25,2.72,.02),(-.92+i*.25,2.47,.86),.045,'a4634d')
for x in (-.85,.78):beam('Hood strut',(x,2.1,.02),(x,2.45,.72),.05,wood)
window(-2.12,1.52,.03,1.5,1.05,4,2,wood,'glow_ffe0a6',.07,'c9b48a')
for i in range(6):box('Window guard',-2.12+(i-2.5)*.27,1.4,.16,.03,.8,.03,steel)
for y in (1.02,1.78):box('Window guard',-2.12,y,.16,1.55,.035,.035,steel)
# Letter boxes, meters and the shared washing machine under the stair.
for i in range(4):box('Letter box',1.2+.27*(i%2),1.7+.24*(i//2),-1.0,.24,.2,.13,('b8463c','8a9ba1')[i%3==0]);box('Slot',1.2+.27*(i%2),1.74+.24*(i//2),-.93,.16,.025,.012,ink)
box('Washing machine',1.35,.48,-.66,.66,.86,.6,'e6ebe6');box('Lid',1.35,.93,-.66,.6,.05,.54,'8fc0c4');box('Dials',1.35,1.03,-.88,.62,.16,.12,'b9cbc9')
# Stair in its own recess, so nothing stands on the pavement.
n=13
for i in range(n):x=3.06-(i+.5)*2.0/n;box('Tread',x,(i+1)*2.92/n,-.55,.19,.045,.84,steel)
for z in (-.98,-.12):
    beam('Stringer',(3.1,.06,z),(1.04,2.98,z),.13,tin);beam('Stair rail',(3.1,.98,z),(1.04,3.85,z),.05,tin)
    for i in range(6):t=i/5;x=3.08-2.02*t;beam('Baluster',(x,.1+2.86*t,z),(x,.98+2.86*t,z),.035,tin)
block('Landing',-3.2,1.02,2.86,3.0,-1.06,.0,'a29a90');box('Gallery edge',-1.09,2.93,.02,4.26,.17,.08,tin)
for i in range(22):box('Rail bar',-3.13+i*.197,3.45,-.04,.028,.9,.028,tin)
for y in (3.05,3.92):box('Gallery rail',-1.09,y,-.04,4.2,.06,.06,tin)
for x in (-3.13,1.0):box('Gallery post',x,4.2,-.04,.08,2.45,.08,tin)
box('Gallery beam',-1.08,5.38,-.04,4.25,.12,.1,tin)
for x in (-2.6,-.35):
    box('Flat door',x,4.02,-1.02,.82,2.0,.08,'9a6237');box('Door pane',x,4.5,-.97,.44,.28,.02,'glow_a8d4dc');box('Knob',x+.3,3.95,-.95,.06,.06,.05,gold)
    window(x+1.07,4.28,-1.0,.78,.72,2,1,steel,'glow_ffe9bb' if x<-1 else '7d98a0',.05);box('Fan',x+1.07,4.92,-.98,.3,.24,.1,'b9c0bd')
window(2.2,4.22,-1.0,1.25,1.05,2,1,steel,'glow_ffdda0',.06,'c9b48a')
# Futon and washing out to air.
side('Futon',[(-.12,3.3),(-.12,4.0),(.0,4.03),(.1,3.96),(.1,3.22),(.05,3.22),(.05,3.9),(-.07,3.94),(-.07,3.3)],-3.02,-2.18,'5d86b5')
for i in range(3):box('Futon stripe',-2.88+i*.28,3.57,.106,.07,.66,.012,'f2eee2')
beam('Clothes pole',(-3.1,4.98,-.1),(1.0,4.98,-.1),.035,'cfd6d2')
for x,c in ((-1.35,'f7f3e8'),(-.75,'d86a55'),(.55,'8fb4a2')):
    front('Shirt',[(x-.15,4.3),(x+.15,4.3),(x+.15,4.72),(x+.29,4.62),(x+.33,4.74),(x+.14,4.93),(x-.14,4.93),(x-.33,4.74),(x-.29,4.62),(x-.15,4.72)],-.12,-.08,c)
for x in (-.18,.02):box('Sock',x,4.8,-.1,.09,.24,.03,'4d6f8f')
# Low tin gable towards the street.
front('Gable wall',[(-3.18,5.4),(3.18,5.4),(0,6.28)],-5.88,-.95,render)
for s in (-1,1):
    front('Tin roof',[(0,6.5),(s*3.4,5.52),(s*3.4,5.44),(0,6.41)],-6.05,.3,tin)
    for i in range(17):z=.24-i*.39;beam('Tin rib',(0,6.52,z),(s*3.4,5.54,z),.05,'a4634d')
box('Ridge cap',0,6.53,-2.88,.3,.06,6.4,'74402f');front('Vent',oval(0,5.86,.17,n=10),-.95,-.9,'8b7450')
beam('Aerial mast',(-1.7,6,-2.4),(-1.7,8.0,-2.4),.05,steel)
for i in range(5):box('Aerial',-1.7,7.86,-2.75+i*.2,.95-.13*i,.028,.028,steel)
box('Aerial boom',-1.7,7.86,-2.35,.03,.03,1.0,steel);leafpot(2.72,.76,.9);leafpot(2.96,.15,.6)
finish('yojo')

# 3. The hackers' den: raw concrete, a half-closed shutter, aerials and cables.
conc,seam,rust='aeb0a8','8d918c','b4512f'
begin('Concrete den')
block('Block behind',-3.18,3.18,0,7.05,-5.9,-.9,conc);block('Upper front',-3.18,3.18,2.95,7.05,-.9,0,conc)
for a,b in ((-3.18,-2.95),(-1.05,-.72),(.72,.98),(2.95,3.18)):block('Pier',a,b,0,2.95,-.9,0,conc)
block('Sill wall',.98,2.95,0,.72,-.9,0,conc);block('Den floor',-2.95,-1.05,0,.1,-.9,0,seam)
for s in (-1,1):block('Rust pillar',*sorted((s*3.02,s*3.24)),0,7.05,-.04,.1,rust)
for y in (3.94,4.95,5.96):box('Form seam',0,y,.005,6.05,.025,.02,seam)
for x in (-1.5,0,1.5):box('Form seam',x,5.0,.005,.025,4.05,.02,seam)
for i in range(6):
    for j in range(4):front('Tie hole',oval((i-2.5)*1.02+.2,3.43+j*1.02,.045,n=6),-.01,.012,'73776f')
# Shutter stopped half way; screens glow in the dark behind it.
for i in range(11):box('Shutter slat',-2.0,2.83-i*.125,-.1,1.9,.1,.07,('8ba0a3','7d9296')[i%2])
box('Shutter foot',-2.0,1.44,-.08,1.9,.09,.12,'4f5f65');box('Den dark',-2.0,1.4,-.86,1.9,2.7,.03,'1d2b30')
for x,y,w,h,c in ((-2.55,.96,.6,.42,'glow_7dffb4'),(-1.9,.92,.5,.36,'glow_6fd3ff'),(-1.38,.95,.4,.42,'glow_ff9ad0')):
    box('Monitor',x,y,-.62,w+.1,h+.1,.24,'2f3b42');box('Screen',x,y,-.49,w,h,.02,c)
    for i in range(4):box('Code line',x-w*.12+.03*(i%2),y+h*(.3-i*.19),-.476,w*(.58-.12*(i%3)),.02,.008,'173b34')
box('Desk',-2.0,.62,-.55,1.86,.06,.55,'a2703f');box('Desk drawer',-1.35,.35,-.55,.42,.5,.45,'c78d45')
# Steel door, camera, keypad.
box('Door frame',0,1.22,-.04,1.44,2.44,.16,'39474e');box('Steel door',0,1.2,.03,1.2,2.3,.1,'5d7076')
for y in (.62,1.78):box('Door press',0,y,.085,.9,.78,.02,'6c8187')
box('Spy hole',0,1.62,.1,.34,.09,.03,'glow_7dffb4');box('Handle',.45,1.14,.13,.07,.34,.1,gold);box('Keypad',.85,1.28,.04,.17,.27,.07,'26343a')
for i in range(9):box('Key',.805+.045*(i%3),1.34-.05*(i//3),.08,.03,.03,.012,'glow_9dffc8')
box('Camera arm',-.85,2.62,.12,.06,.06,.3,ink);beam('Camera',(-.85,2.62,.2),(-.72,2.5,.52),.14,'d7dcd8');front('Camera light',oval(-.72,2.49,.03,n=6),.54,.56,'glow_ff4a3a')
side('Door hood',[(0,2.78),(.75,2.7),(.75,2.64),(0,2.66)],-.95,.95,'4f5f65');box('Bulkhead lamp',0,2.6,.3,.42,.07,.18,'glow_d8ffe6')
# Window of stacked sets behind a grille.
box('Set shelf dark',1.96,1.85,-.84,1.94,2.2,.03,'1d2b30')
for i,(x,y,w,h,c) in enumerate(((1.38,1.0,.66,.5,'glow_ffe28a'),(2.1,.98,.62,.46,'glow_7dffb4'),(2.66,1.0,.4,.5,'glow_6fd3ff'),(1.45,1.62,.56,.46,'glow_6fd3ff'),(2.2,1.64,.8,.52,'glow_ff9ad0'),(1.7,2.24,.7,.46,'glow_7dffb4'),(2.5,2.24,.56,.42,'glow_ffe28a'))):
    box('Set',x,y,-.5,w,h+.06,.5,('6b5a4b','3b464d','8a8274')[i%3]);box('Set screen',x-.03,y,-.24,w*.74,h*.76,.02,c)
for i in range(8):box('Grille',1.1+i*.245,1.83,-.03,.03,2.2,.04,ink)
for y in (.76,1.83,2.9):box('Grille',1.96,y,-.03,1.95,.05,.05,ink)
# Upper strip windows with crooked blinds.
for x,w in ((-1.55,2.3),(1.6,2.1)):
    window(x,5.25,.02,w,1.0,3,1,'39474e','glow_b9ffd6',.07,seam)
    for i in range(9):beam('Blind',(x-w/2+.04,5.68-i*.095-.03*(i%3==1),.0),(x+w/2-.04,5.68-i*.095+.04*(i%4==2),.0),.052,'c8cbbb')
for x,y in ((-2.45,4.2),(-1.35,4.2),(2.35,6.35)):
    box('Cooler',x,y,.24,.84,.56,.36,'d3d8d2');front('Cooler fan',oval(x-.1,y,.21,n=12),.42,.445,'6f7f82');box('Cooler shelf',x,y-.31,.2,.9,.05,.42,steel)
    beam('Hose',(x+.36,y-.1,.12),(x+.5,y+.72,.05),.06,'eceade')
for i,c in enumerate((ink,'2f6f5a','b4512f',ink)):
    x=.12+i*.09;beam('Cable',(x,7.1,.05),(x+.03,4.0+.05*i,.05),.045,c);beam('Cable',(x+.03,4.0+.05*i,.05),(1.0+.05*i,3.75+.05*i,.05),.045,c);beam('Cable',(1.0+.05*i,3.75+.05*i,.05),(1.02+.05*i,2.96,.05),.045,c)
box('Parapet',0,7.14,-2.95,6.44,.2,6.0,seam);box('Roof',0,7.2,-2.95,6.0,.12,5.5,'7e847f')
for x,z in ((-2.0,-1.6),(-1.4,-1.6),(-1.7,-2.12)):beam('Mast leg',(x,7.2,z),(-1.7+(x+1.7)*.35,9.5,-1.77+(z+1.77)*.35),.055,rust)
for i in range(5):
    t=.12+i*.19;q=1-.65*t;p=[(-1.7+a*q,7.2+2.3*t,-1.77+b*q) for a,b in ((-.3,.17),(.3,.17),(0,-.35))]
    for j in range(3):beam('Mast tie',p[j],p[(j+1)%3],.035,rust)
beam('Whip',(-1.7,9.4,-1.77),(-1.7,10.3,-1.77),.03,steel)
for x,y,z,r in ((1.6,7.95,-1.2,.62),(2.55,7.7,-2.3,.42)):
    post('Dish stand',x,7.2,y,z,.05,steel,6);v=[(x+q*cos(i*tau/14),y+q*sin(i*tau/14)*.95+.1,z+d-.25*sin(i*tau/14)*q) for q,d in ((0.04,.0),(r*.6,.08),(r,.24)) for i in range(14)]
    part('Dish',v,[(j*14+i,j*14+(i+1)%14,(j+1)*14+(i+1)%14,(j+1)*14+i)[::k] for j in (0,1) for i in range(14) for k in (1,-1)][::1],'e4e6df')
    beam('Feed',(x,y+.1,z),(x,y+.12,z+.5),.035,steel)
finish('hacker')

# 4. The bar: brick, round-headed windows, slate mansard and a burgundy awning.
brick,brick2,ivory,wine='99503f','85402f','ecd9b8','5e1f27'
begin('Brick bar')
block('Core',-3.15,3.15,0,5.85,-5.9,-.75,brick)
# The front wall is cut into piers so the windows are true openings.
for a,b in ((-3.2,-2.92),(-1.38,-.86),(.86,1.38),(2.92,3.2)):block('Pier',a,b,0,2.85,-.75,.06,brick)
for x in (-2.15,2.15):
    block('Under window',x-.77,x+.77,0,.72,-.75,.06,brick)
    top=[(x+.77*cos(pi*i/12),1.86+.77*sin(pi*i/12)) for i in range(13)]
    front('Arch wall',[(x+.77,2.85)]+top+[(x-.77,2.85)],-.75,.06,brick)
    hoop('Voussoirs',x,1.86,.77,.92,.04,.12,ivory,10);front('Keystone',[(x-.09,2.58),(x+.09,2.58),(x+.13,2.88),(x-.13,2.88)],.04,.17,ivory)
    front('Lit room',archway(x,.72,1.86,.76),-.74,-.7,'glow_ffb765')
    # Bottles on two shelves behind the window.
    for j,y in enumerate((.98,1.62)):
        box('Shelf',x,y,-.5,1.5,.05,.28,wine)
        for i in range(7):
            c=('3f7a45','a64a2c','d99b3d','3c5f7f')[(i*3+j)%4];p=x-.6+i*.2;post('Bottle',p,y+.03,y+.29,-.48,.055,c,7);post('Neck',p,y+.29,y+.44,-.48,.022,c,5)
    box('Mullion',x,1.6,.0,.055,1.95,.07,wine);box('Transom',x,1.86,.0,1.5,.055,.07,wine);hoop('Window frame',x,1.86,.71,.78,-.04,.05,wine,10,.72)
    box('Window ledge',x,.71,.12,1.76,.11,.28,ivory);box('Dado',x,.36,.09,1.5,.5,.06,wine);box('Dado panel',x,.36,.125,1.2,.3,.02,'7c2f35')
top=[(.86*cos(pi*i/12),1.98+.86*sin(pi*i/12)*.8) for i in range(13)]
front('Door arch wall',[(.86,2.95)]+top+[(-.86,2.95)],-.75,.06,brick)
block('Upper wall',-3.2,3.2,2.84,5.8,-.8,.06,brick)
box('Threshold',0,.05,-.1,1.7,.1,.5,'8d8580')
for s in (-1,1):block('Door case',*sorted((s*.6,s*.86)),0,2.7,-.32,-.1,wine)
box('Bar door',0,1.12,-.2,1.2,2.22,.1,'8c2127');front('Fanlight',archway(0,2.28,2.28,.6,10),-.28,-.2,'glow_ffcf86')
front('Port ring',oval(0,1.55,.25),-.15,-.1,gold);front('Port glass',oval(0,1.55,.19),-.1,-.085,'glow_ffd58e')
box('Kick plate',0,.2,-.14,1.0,.22,.02,gold);box('Pull',.42,1.12,-.1,.06,.4,.08,gold)
for i in range(7):front('Fan bar',[(-.015,2.3),(.015,2.3),(.55*cos(pi*(i+1)/8)+.02,2.3+.55*sin(pi*(i+1)/8)),(.55*cos(pi*(i+1)/8)-.02,2.3+.55*sin(pi*(i+1)/8))],-.2,-.17,wine)
# Quarter-round awning in wine and gold.
for i in range(8):
    x=-1.12+i*.28;pts=[(.06+1.0*sin(t),2.55+.62*cos(t)) for t in (half*j/6 for j in range(7))]
    side('Awning',pts+[(z-.04 if z>.1 else z,y-.05) for z,y in pts[::-1]],x,x+.28,wine if i%2 else 'd8ab62')
    side('Valance',[(1.05,2.57),(1.07,2.57),(1.07,2.4),(1.05,2.4)],x,x+.28,wine if i%2 else 'd8ab62')
# Brick texture and string courses.
for i in range(120):
    x,y=rnd.uniform(-3.05,3.05),.12*round(rnd.uniform(24,47))
    if any(abs(x-a)<.62 and 3.95<y<5.45 for a in (-2.1,0,2.1)):continue
    box('Brick',x,y,.062,.24,.085,.02,rnd.choice((brick2,'a96150','8f4838')))
for y,h in ((3.02,.13),(5.68,.2)):box('String course',0,y,.08,6.46,h,.18,ivory)
for i in range(17):box('Dentil',(i-8)*.385,5.52,.09,.17,.13,.12,ivory)
for x in (-2.1,0,2.1):
    front('Upper light',archway(x,4.12,4.95,.36,10),.05,.075,'glow_ffc678' if x else '6f8590');hoop('Upper trim',x,4.95,.36,.48,.05,.13,ivory,10,4.12)
    box('Upper bar',x,4.62,.09,.04,1.2,.03,wine);box('Upper bar',x,4.72,.09,.7,.04,.03,wine);box('Upper sill',x,4.06,.14,1.1,.1,.26,ivory)
    for s in (-1,1):
        box('Shutter',x+s*.63,4.58,.1,.27,.98,.05,wine)
        for i in range(6):box('Louvre',x+s*.63,4.22+i*.145,.13,.2,.05,.02,'7c2f35')
# Flower box under the middle window.
box('Flower box',0,3.95,.26,.98,.2,.22,wine)
for i in range(9):dome('Flowers',(i-4)*.11,4.04,.27+.05*(i%2),.085,.13,('d9483f','f0b65a','4e894a')[i%3],6,2)
side('Mansard',[(.12,5.78),(-.75,7.2),(-5.2,7.2),(-6,5.78)],-3.26,3.26,'434b5e')
for j in range(6):
    y=5.86+j*.23;z=.12-.613*(y-5.78)
    for i in range(16):box('Slate',(i-7.5)*.402+.1*(j%2),y,z+.02,.37,.2,.035,('4e586d','596379','465064')[(i+j*2)%3])
box('Mansard cap',0,7.24,-.74,6.6,.12,.18,ivory)
for x in (-1.5,1.5):
    block('Dormer',x-.42,x+.42,5.95,6.6,-1.2,-.04,wine);front('Dormer head',oval(x,6.6,.5,n=10,a0=0,a1=pi),-1.3,.02,'434b5e');front('Dormer glass',oval(x,6.42,.27,n=14),-.04,.0,'glow_ffce87')
    hoop('Dormer ring',x,6.42,.27,.34,-.04,.03,ivory,10);box('Dormer bar',x,6.42,.01,.04,.52,.02,wine);box('Dormer bar',x,6.42,.01,.52,.04,.02,wine)
block('Chimney',2.1,2.75,6.9,8.05,-3.3,-2.6,brick);block('Chimney cap',2.02,2.83,8.0,8.14,-3.38,-2.52,ivory)
for x in (2.28,2.57):post('Chimney pot',x,8.12,8.42,-2.95,.1,'b0603f',8,.08)
# Wall lamps and a barrel by the door.
for s in (-1,1):
    beam('Lamp arm',(s*1.12,2.18,.06),(s*1.12,2.32,.3),.045,iron);post('Lamp glass',s*1.12,1.98,2.24,.3,.075,'glow_ffe2a0',6,.11);post('Lamp cap',s*1.12,2.24,2.36,.3,.14,iron,6,.02)
post('Barrel',2.72,.02,.36,.76,.25,'8a5531',12,.32);post('Barrel',2.72,.36,.7,.76,.32,'8a5531',12,.25);post('Lid',2.72,.68,.71,.76,.23,'b57d47',12)
for y,r in ((.12,.285),(.56,.3)):post('Hoop',2.72,y,y+.06,.76,r,iron,12)
for x,c in ((2.65,'3f7a45'),(2.82,'a64a2c')):post('Bottle',x,.7,.9,.76,.05,c,7);post('Neck',x,.9,1.02,.76,.02,c,5)
finish('bar')

# 5. BAR Giko: white streamline front with green bands and a cat-eared tower.
white,green,black='eef1ec','23774c','20282c'
begin('Streamline bar')
def rounded(w,z1,r=.75,n=6):
    p=[(-w,-5.9)]+[(-w+r-r*cos(half*i/n),z1-r+r*sin(half*i/n)) for i in range(n+1)]
    return p+[(-x,z) for x,z in p[::-1]]
plan('Upper body',rounded(3.18,0),2.75,5.8,white);block('Back body',-3.18,3.18,0,2.8,-5.9,-1.15,white)
for a,b in ((-3.18,-2.72),(-.86,-.62),(.62,.86),(2.72,3.18)):plan('Pier',[(a,-1.2),(b,-1.2),(b,0 if b<3 else -.3),(a,0 if a>-3 else -.3)],0,2.8,white)
for a,b in ((-3.18,-.62),(.62,3.18)):block('Tile dado',a+(.4 if a<-3 else 0),b-(.4 if b>3 else 0),0,.82,-.3,.05,green);block('Black ledge',a+(.4 if a<-3 else 0),b-(.4 if b>3 else 0),.8,.9,-.3,.12,black)
for s in (-1,1):
    for i in range(5):box('Tile joint',s*(.98+i*.4),.42,.052,.02,.78,.012,'3c9463')
    box('Tile joint',s*1.75,.42,.052,2.1,.02,.012,'3c9463')
    # Counter room seen through the window.
    x=s*1.79;box('Room glow',x,1.8,-1.12,1.86,1.9,.03,'glow_fff6df');box('Counter front',x,.98,-.82,1.86,.35,.3,green);box('Counter',x,1.18,-.75,1.86,.07,.5,black)
    for i in range(3):p=x+(i-1)*.58;post('Stool stem',p,.85,1.05,-.42,.03,'cfd4d2',6);post('Stool',p,1.05,1.15,-.42,.16,'d3302c',12)
    for i in range(5):post('Back bottle',x-.7+i*.35,1.62,1.86,-1.0,.05,('c8342e','2d57a0','8b6a45')[i%3],6)
    box('Back shelf',x,1.6,-1.0,1.7,.04,.18,black)
    for i in (-1,1):
        p=x+i*.45;beam('Pendant wire',(p,2.8,-.5),(p,2.42,-.5),.02,black);post('Pendant',p,2.2,2.42,-.5,.24,'2f9860',10,.05);post('Bulb',p,2.17,2.21,-.5,.16,'glow_fff3c1',8)
    box('Window head',x,2.72,.02,1.92,.09,.12,black)
    for i in range(3):box('Window bar',x+(i-1)*.62,1.8,.03,.04,1.76,.05,black)
box('Door case',0,1.25,-.05,1.3,2.5,.16,black);box('Giko door',0,1.2,.05,1.1,2.3,.08,green)
front('Port ring',oval(0,1.62,.27),.08,.13,'cfd4d2');front('Port glass',oval(0,1.62,.2),.13,.145,'glow_ffe6b0')
box('Door panel',0,.68,.095,.8,.66,.02,'1b6140');box('Pull',.4,1.15,.13,.07,.42,.08,'cfd4d2');box('Step',0,.04,.12,1.6,.08,.34,'b8bcb8')
def lip(w,z,r,y0,y1,c):plan('Canopy',[(-w,-.6)]+[(-w+r-r*cos(half*i/7),z-r+r*sin(half*i/7)) for i in range(8)]+[(w-r+r*sin(half*i/7),z-r+r*cos(half*i/7)) for i in range(8)]+[(w,-.6)],y0,y1,c)
lip(3.24,1.12,.85,2.84,2.95,black);lip(3.22,1.16,.88,2.95,3.12,green);lip(3.24,1.1,.85,3.12,3.18,white);lip(2.7,.86,.6,2.8,2.845,'glow_fff3d0')
for y in (4.9,5.1,5.3):plan('Speed line',rounded(3.21,.035,.78),y,y+.09,green)
plan('Coping',rounded(3.25,.06,.8),5.8,5.96,black);block('Flat roof',-2.9,2.9,5.9,6.0,-5.6,-.4,'9aa29e')
for x in (.55,1.62,2.55):front('Porthole ring',oval(x,4.53,.31),.0,.07,'cfd4d2');front('Porthole',oval(x,4.53,.24),.07,.085,'glow_fff0c4');box('Porthole bar',x,4.53,.095,.48,.03,.02,black)
# Sign tower; the letters are fixed by the game.
block('Tower',-2.86,-1.74,3.1,7.35,-.5,.34,green);block('Tower edge',-2.92,-2.84,3.1,7.35,-.52,.38,white);block('Tower edge',-1.76,-1.68,3.1,7.35,-.52,.38,white)
block('Tower face',-2.7,-1.9,3.3,7.2,.33,.37,black)
face=[(-.78,.05),(-.7,-.38),(-.42,-.6),(.42,-.6),(.7,-.38),(.78,.05),(.72,.42),(.78,.98),(.34,.62),(-.34,.62),(-.78,.98),(-.72,.42)]
front('Cat outline',[(-2.3+x*1.08,7.98+y*1.08) for x,y in face],-.2,.24,black);front('Cat face',[(-2.3+x,7.98+y) for x,y in face],-.26,.3,'glow_fffdf2')
for s in (-1,1):front('Cat eye',oval(-2.3+s*.33,8.08,.065,.1,10),.3,.33,black)
front('Cat nose',[(-2.44,7.78),(-2.16,7.78),(-2.3,8.03)],.3,.33,black);front('Cat nose light',[(-2.385,7.81),(-2.215,7.81),(-2.3,7.965)],.33,.34,'glow_fffdf2')
# Menu stand.
for z,t in ((.9,-.12),(.62,.12)):beam('Stand leg',(2.5,.0,z),(2.5,.98,z+t),.05,black);beam('Stand leg',(2.94,.0,z),(2.94,.98,z+t),.05,black)
side('Menu board',[(.89,.18),(.8,.96),(.77,.96),(.86,.18)],2.5,2.94,'1b6140')
for i in range(4):beam('Chalk',(2.58,.84-i*.14,.835+.016*i),(2.8+.05*(i%2),.84-i*.14,.835+.016*i),.025,cream)
finish('giko')

# 6. Convenience store: one storey, all glass, a lit fascia and a stocked room.
begin('Convenience store')
shell='e9ece6'
block('Back',-3.2,3.2,0,3.0,-5.9,-1.75,shell);block('Shop floor',-3.2,3.2,0,.07,-1.75,.04,'d8d3c5')
for s in (-1,1):block('End wall',*sorted((s*3.02,s*3.22)),0,3.0,-1.75,.05,shell)
block('Ceiling',-3.1,3.1,2.66,2.76,-1.75,0,'glow_f4f3ea');box('Lit back wall',0,1.4,-1.73,6.0,2.6,.03,'glow_fbf3dc')
for i in range(3):box('Tube light',(i-1)*2,2.63,-.9,1.3,.05,.12,'glow_ffffff')
# Drinks in the wall cooler.
for j in range(4):
    y=.42+j*.5;box('Cooler shelf',0,y,-1.52,5.7,.04,.34,'c5d2d4')
    for i in range(26):post('Drink',-2.72+i*.218,y+.02,y+.3,-1.48,.07,'glow_'+('e0574a','4f9fd0','6fb45a','f0b84c','b87fc4','f4efe0')[(i*5+j*7)%6],6)
for i in range(7):box('Cooler door',-2.85+i*.95,1.32,-1.3,.05,2.1,.04,'8b9aa0')
# Magazine rack below the left window, coffee counter on the right.
for j in range(3):
    box('Rack',-1.98,.26+j*.34,-.34+.06*j,1.9,.03,.24,wood)
    for i in range(9):box('Magazine',-2.78+i*.2,.42+j*.34,-.24+.02*j,.17,.27,.03,'glow_'+('d9685a','f2c85b','5f9fc4','f7efe0','8cbf6a','c987b5')[(i*7+j*5)%6])
box('Counter',2.0,.5,-.52,1.9,.9,.56,'9a5a35');box('Counter top',2.0,.97,-.52,1.96,.06,.62,cream)
box('Coffee machine',1.5,1.28,-.55,.44,.56,.4,black);box('Coffee light',1.5,1.36,-.34,.28,.14,.02,'glow_8fe0ff')
box('Bun steamer',2.45,1.28,-.55,.66,.56,.42,'glow_ffe9b8')
for j in range(2):
    box('Steamer shelf',2.45,1.05+j*.27,-.34,.68,.03,.05,steel)
    for i in range(3):dome('Bun',2.24+i*.21,1.07+j*.27,-.35,.09,.11,cream,8,2)
for x in (2.1,2.8):box('Steamer frame',x,1.28,-.34,.04,.58,.05,steel)
# Glazing: mullions, the coloured safety band and the automatic doors.
for x in (-3.02,-1.98,-.94,.94,1.98,3.02):box('Mullion',x,1.36,.02,.07,2.66,.1,'87979c')
for y in (.1,2.66):box('Glazing rail',0,y,.02,6.1,.09,.12,'87979c')
for s in (-1,1):
    for j,c in enumerate(('ed8751','fff7d4','328e80')):box('Safety band',s*1.98,1.2-j*.05,.03,2.02,.05,.015,c)
    for x in (.05,.88):box('Door stile',s*x,1.3,-.06,.06,2.4,.06,'5f7076')
    for y in (.14,2.46):box('Door rail',s*.46,y,-.06,.86,.09,.06,'5f7076')
    box('Door dot',s*.46,1.25,-.03,.16,.16,.01,'ed8751')
for x,c in ((-2.6,'f2b84f'),(1.3,'d9584a')):box('Poster',x,2.1,.05,.44,.6,.015,c);front('Poster rice ball',[(x-.13,1.98),(x+.13,1.98),(x+.02,2.24),(x-.02,2.24)],.055,.07,cream);box('Seaweed',x,2.02,.072,.09,.08,.01,black)
# Fascia, wrapped round the corners.
block('Fascia',-3.25,3.25,2.8,3.86,-1.6,.42,'227055');block('Lit fascia',-3.23,3.23,2.98,3.7,.41,.45,'glow_2d9271')
for j,c in enumerate(('glow_ed8751','glow_fff7d4','glow_43ab98')):block('Stripe',-3.27,3.27,2.72+j*.09,2.81+j*.09,-1.62,.47,c)
block('Fascia top',-3.27,3.27,3.86,3.94,-1.62,.47,cream);block('Upper wall',-3.2,3.2,2.9,3.75,-5.9,-1.6,shell);block('Roof',-3.05,3.05,3.74,3.8,-5.75,-1.6,'8d9896');box('Soffit light',0,2.71,.24,5.6,.03,.14,'glow_fffbe8')
for a,b,c,d in ((-3.22,3.22,-5.92,-5.78),(-3.22,-3.08,-5.9,-1.6),(3.08,3.22,-5.9,-1.6)):block('Parapet',a,b,3.72,3.98,c,d,cream)
for x in (.9,2.1):
    box('Roof cooler',x,4.15,-3.7,.95,.7,.7,'cbd2cd');post('Fan guard',x,4.5,4.55,-3.7,.27,'6f7f82',12)
beam('Duct',(-1.6,3.95,-4.4),(2.3,3.95,-4.4),.24,'b4bfbc');post('Vent',-1.9,3.8,4.5,-4.4,.2,'b4bfbc',10);post('Vent hat',-1.9,4.48,4.66,-4.4,.32,'87979c',10,.05)
# Rice ball sign on the roof.
for x in (-1.95,-1.05):beam('Sign leg',(x,3.8,-.5),(x,4.35,-.4),.08,'5f7076')
def ball(s):return [(-1.5+s*x,4.95+s*y) for x,y in ((-.72,-.5),(-.62,-.64),(.62,-.64),(.72,-.5),(.7,-.34),(.2,.56),(.0,.66),(-.2,.56),(-.7,-.34))]
front('Rice ball edge',ball(1.1),-.55,-.15,'227055');front('Rice ball',ball(1),-.6,-.1,'glow_fffdf2');block('Rice ball seaweed',-1.76,-1.24,4.31,4.68,-.62,-.08,black)
for s in (-1,1):front('Rice ball eye',oval(-1.5+s*.18,5.0,.045,.07,8),-.1,-.07,black)
front('Rice ball mouth',[(-1.57,4.84),(-1.43,4.84),(-1.5,4.94)],-.1,-.07,black)
for i,c in enumerate(('d9685a','4f9fd0','6fb45a')):
    x=2.48+i*.24;box('Bin',x,.4,.76,.22,.78,.36,c);box('Bin lid',x,.82,.76,.23,.08,.38,'5f7076');box('Bin mouth',x,.66,.945,.13,.08,.012,black)
finish('mart')

# 7. Beef bowl shop: orange band, counter seats behind the glass, a giant bowl.
orange,tile2='d9622b','4c3c39'
begin('Beef bowl shop')
block('Back',-3.2,3.2,0,4.0,-5.9,-1.6,'f0dcc0');block('Upper wall',-3.12,3.12,3.6,5.25,-5.85,-.55,'f0dcc0');block('Shop floor',-3.2,3.2,0,.07,-1.6,.03,'a7a59e')
for s in (-1,1):block('End pier',*sorted((s*2.95,s*3.22)),0,2.9,-1.6,.08,orange);block('Low wall',*sorted((s*.85,s*2.98)),0,.62,-.1,.06,orange);block('Ledge',*sorted((s*.85,s*2.98)),.6,.68,-.14,.13,cream)
box('Room glow',0,1.6,-1.57,5.9,2.4,.03,'glow_ffe7bd');block('Ceiling',-3,3,2.68,2.78,-1.6,0,'glow_fff1d2')
box('Kitchen band',0,2.38,-1.5,5.9,.42,.05,'glow_e8803f')
for i in range(13):box('Menu slip',(i-6)*.42,2.38,-1.46,.24,.34,.02,'glow_fff8e6');box('Menu ink',(i-6)*.42,2.38,-1.445,.06,.24,.008,'4c2f25')
for s in (-1,1):
    x=s*1.95;block('Counter',x-.95,x+.95,.1,.92,-1.05,-.72,orange);block('Counter top',x-1.0,x+1.0,.92,1.0,-1.15,-.58,'glow_ffe9c4')
    for i in range(4):
        p=x+(i-1.5)*.5;post('Stool stem',p,.05,.6,-.36,.035,'cfd4d2',6);post('Stool',p,.6,.7,-.36,.16,'cf2f28',12)
        post('Bowl',p,1.0,1.1,-.84,.06,'glow_eef1f4',8,.11)
    box('Head rail',x,2.62,.02,2.15,.1,.12,wood)
    for i in range(4):box('Glazing bar',s*(.9+i*.69),1.64,.02,.06,2.0,.08,wood)
    for y in (1.0,):box('Glazing bar',x,y+.95,.02,2.08,.045,.06,wood)
for s in (-1,1):
    box('Door glass frame',s*.42,2.3,-.02,.82,.08,.07,wood);box('Door foot',s*.42,.2,-.02,.82,.26,.07,wood)
    for x in (.05,.8):box('Door stile',s*x,1.22,-.02,.07,2.26,.07,wood)
beam('Noren pole',(-.95,2.62,.3),(.95,2.62,.3),.05,wood)
for i in range(5):
    x=(i-2)*.37;box('Noren',x,2.28,.3,.35,.62,.025,orange)
front('Noren mark',oval(0,2.28,.2,n=16),.315,.33,'fff7e6');front('Noren bowl',[(-.13,2.29),(.13,2.29),(.07,2.17),(-.07,2.17)],.33,.342,orange)
# The band carries the sign. Tiled skirt roof and a low upper storey above it.
block('Band',-3.25,3.25,2.76,3.66,-.6,.34,orange);block('Band lip',-3.27,3.27,2.7,2.78,-.6,.4,cream);block('Band lip',-3.27,3.27,3.64,3.71,-.6,.4,cream)
box('Band light',0,2.69,.2,5.9,.03,.12,'glow_fff0c8')
tiled(-3.28,3.28,-.6,4.28,.62,3.74,tile2,'63504b',.3)
for s in (-1,1):window(s*2.12,4.82,-.5,1.2,.52,4,1,wood,'glow_ffd996',.06)
# The bowl: real depth, half of it standing free of the wall.
bowl=len(group.objects)
dome('Great bowl',0,4.95,.12,.98,.78,'f4f2ea',20,5,True);post('Bowl rim',0,4.92,5.02,.12,1.02,'315c92',20)
post('Bowl foot',0,4.1,4.26,.12,.42,'315c92',14,.5)
for i in range(12):a=pi*(i+.5)/12;front('Bowl pattern',oval(.88*cos(a),4.68,.075,n=8),.12+.88*sin(a)-.03,.12+.88*sin(a)+.02,'315c92') if .25<a<2.9 else None
dome('Rice',0,4.98,.12,.94,.2,'fff8e8',16,3)
for i in range(22):
    a=i*2.4;r=.18+.68*((i*7)%11)/11;dome('Beef',r*cos(a),5.0+.17*(1-r),.12+r*sin(a),.26,.15,('8a4a2e','a45c38','74391f','c98d62')[i%4],6,2)
dome('Egg white',-.18,5.17,.32,.32,.07,'fffaf0',12,2);dome('Yolk',-.18,5.21,.32,.17,.15,'f6a92c',12,3)
for i in range(6):box('Ginger',.3+.07*(i%3),5.25+.03*(i%2),.42-.06*(i//2),.16,.04,.04,'d8392f')
lean(bowl,.5,4.75,.12)
tiled(-3.32,3.32,-3.2,6.3,-.1,5.18,tile2,'63504b',.34);tiled(-3.32,3.32,-3.2,6.3,-6.1,5.25,tile2,'63504b',.5);box('Ridge',0,6.34,-3.2,6.7,.2,.26,'63504b')
for s in (-1,1):side('Gable',[(-.55,5.1),(-5.85,5.1),(-3.2,6.15)],*sorted((s*2.98,s*3.12)),'f0dcc0')
# Projecting sign on the left edge; the letters are fixed by the game.
for y in (4.15,5.35):beam('Blade arm',(-3.02,y,-.5),(-3.02,y,.42),.06,iron)
block('Blade',-3.12,-2.92,4.0,5.5,.3,1.1,'glow_fff4dc');block('Blade edge',-3.14,-2.9,5.48,5.56,.28,1.12,orange);block('Blade edge',-3.14,-2.9,3.94,4.02,.28,1.12,orange)
# Food case on a stand.
box('Case stand',2.72,.32,.76,.42,.62,.34,wood);box('Case',2.72,.86,.7,.5,.42,.06,'glow_fff1d2');box('Case roof',2.72,1.1,.76,.58,.06,.44,orange)
for x in (2.55,2.88):post('Sample bowl',x,.64,.74,.8,.05,'315c92',8,.1);dome('Sample',x,.73,.8,.095,.06,'8a4a2e',8,2)
finish('gyudon')

# 8. Monachat: a white cube and a black slab, speech bubbles and a rainbow door.
paper,night='f6f6f3','24252b'
begin('White cube')
block('White cube',-3.2,1.72,0,6.25,-5.9,-1.0,paper);block('Black slab',1.72,3.22,0,7.15,-5.9,.05,night)
block('White front',-3.2,1.72,2.95,3.98,-1.0,0,paper);block('White head',-3.2,1.72,5.86,6.25,-1.0,0,paper)
block('White pier',-3.2,-3.0,0,6.25,-1.0,0,paper);block('White wall',-3.0,-1.56,0,2.95,-1.0,0,paper);block('White wall',1.56,1.72,0,6.25,-1.0,0,paper)
# Light room behind the bubbles, a metre deep.
block('Light wall',-3.0,1.56,3.98,5.86,-1.0,-.94,'glow_fbfbff');block('Light floor',-3.0,1.56,3.94,4.0,-.96,0,'e4e4e6')
beam('Rail',(-2.95,5.78,-.3),(1.52,5.78,-.3),.05,'9a9ba2')
for x,y,z,r,c in ((-2.35,5.05,-.2,.62,'8a5fd6'),(-1.35,5.35,-.5,.6,'5b86e8'),(-1.75,4.55,.12,.6,'f0944a'),(-.55,4.8,-.05,.66,'f0d63e'),(.05,5.4,-.45,.64,'e85fd0'),(.42,4.55,.14,.62,'45d2e0'),(1.0,5.12,-.2,.5,'48cf62')):
    beam('Hanger',(x,5.78,-.3),(x,y+.2,z),.02,'9a9ba2');front('Bubble',oval(x,y,r,r*.42,22),z-.05,z+.05,'glow_'+c);front('Bubble tail',[(x-.12,y-.36*r),(x+.1,y-.36*r),(x-.02,y-.42*r-.2)],z-.05,z+.05,'glow_'+c)
# Rainbow tunnel round the door.
for i,c in enumerate(('d8413a','ef8c39','f3d141','4fb55b','3f86d0','7b55b8')):
    r=1.52-i*.115;hoop('Rainbow',0,1.36,r-.115,r,-.92,.3-.1*i,c,16,0)
front('Door niche',archway(0,0,1.36,.84,14),-.97,-.9,'3a3b43');front('Door',archway(0,.04,1.3,.66,14),-.9,-.82,'glow_ffffff');box('Door split',0,1.0,-.81,.03,1.92,.02,'9a9ba2')
front('Spandrel',[(1.56,2.96),(1.56,1.36)]+oval(0,1.36,1.5,n=16,a0=0,a1=pi)+[(-1.56,1.36),(-1.56,2.96)],-1.0,0,paper)
for s in (-1,1):front('Door paw',oval(s*.18,1.02,.05,n=10),-.82,-.79,night)
# Blocks set into the white wall like the counter inside.
for x,y,w,z in ((-2.55,.22,.85,.1),(-2.35,.62,.7,.07),(-2.62,1.02,.62,.12)):box('Block',x,y,z-.08,w,.36,.3,'ffffff');box('Block edge',x,y-.185,z-.08,w+.02,.02,.32,night);box('Block edge',x,y+.185,z-.08,w+.02,.02,.32,night)
# Chalk drawing: sun, cat and a row of houses.
def chalk(*pts):
    for a,b in zip(pts,pts[1:]):beam('Chalk',(a[0],a[1],.065),(b[0],b[1],.065),.035,'f2f2ee')
c=[(2.47+.24*cos(i*tau/12),6.3+.24*sin(i*tau/12)) for i in range(13)];chalk(*c)
for i in range(8):a=i*tau/8;chalk((2.47+.33*cos(a),6.3+.33*sin(a)),(2.47+.47*cos(a),6.3+.47*sin(a)))
chalk((2.0,4.55),(2.02,5.0),(2.0,5.42),(2.24,5.22),(2.7,5.22),(2.94,5.42),(2.92,5.0),(2.94,4.55),(2.7,4.4),(2.24,4.4),(2.0,4.55))
for s in (-1,1):chalk((2.47+s*.2,4.95),(2.47+s*.2,4.82))
chalk((2.37,4.6),(2.57,4.6),(2.47,4.77),(2.37,4.6))
chalk((1.86,3.45),(1.86,3.85),(2.05,4.05),(2.24,3.85),(2.24,3.45),(2.24,4.0),(2.46,4.2),(2.68,4.0),(2.68,3.45),(2.68,3.75),(2.88,3.95),(3.08,3.75),(3.08,3.45),(1.86,3.45))
# Drawing screen with its palette.
box('Easel screen',2.36,1.75,.09,.92,1.1,.06,'glow_ffffff');box('Easel frame',2.47,1.13,.1,1.22,.08,.12,'9a9ba2')
for i,p in enumerate(('d8413a','ef8c39','f3d141','4fb55b','3f86d0','7b55b8')):box('Palette',2.95,2.2-i*.18,.09,.2,.17,.06,'glow_'+p)
def pen(*pts):
    for a,b in zip(pts,pts[1:]):beam('Pen',(a[0],a[1],.125),(b[0],b[1],.125),.022,night)
pen((2.1,1.42),(2.12,1.85),(2.1,2.12),(2.24,2.0),(2.48,2.0),(2.62,2.12),(2.6,1.85),(2.62,1.42));pen((2.29,1.6),(2.43,1.6),(2.36,1.73),(2.29,1.6))
for x in (2.24,2.48):pen((x,1.86),(x,1.78))
box('White coping',-.74,6.29,-2.95,4.98,.09,6.0,'d5d6da');box('Black coping',2.47,7.19,-2.93,1.56,.09,6.05,'3a3b43');block('White footing',-3.22,-1.56,0,.1,-1,.04,'c3c4ca')
for i,(x,z,s) in enumerate(((2.68,.76,.44),(2.95,.45,.34),(2.7,.76,.36))):box('Cube',x,(.22,.17,.62)[i],z,s,s,s,'ffffff')
finish('mona')
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'shopfronts.blend'),compress=True)
