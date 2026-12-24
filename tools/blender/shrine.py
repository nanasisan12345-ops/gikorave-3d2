"""Shrine quarter: walled lane, bamboo approach and the shrine precinct.
Blender -b --factory-startup --python tools/blender/shrine.py"""
from pathlib import Path
from random import Random
exec((Path(__file__).parent/'barware.py').read_text(encoding='utf-8'))
red,red2,black='b81413','8d0d10','201f22'
st1,st2,st3,st4='8c8d90','77787c','64656a','a3a4a6'
slate,slate2,slate3='47484c','3c3d41','2f3034'
plank,plank2,plank3='6f4b4a','5e3f40','4a3032'
tile1,tile2,tile3='858a90','70757c','5b6068'
timber,timber2,timber3='8a5a34','6b4226','a87446'
cane,cane2,cane3='b59a4c','93793a','7b642e'


def tube(name,pts,radii,paint,n=6,ends=(True,True)):
    """Tapered round bar through a list of points."""
    P=[Vector(p) for p in pts];verts=[];faces=[];u=None
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized()
        if u is None:u=t.cross(Vector((0,0,1)) if abs(t.z)<.9 else Vector((1,0,0)))
        u=(u-t*u.dot(t)).normalized();v=t.cross(u)
        for k in range(n):verts.append(tuple(p+radii[i]*(cos(k*tau/n)*u+sin(k*tau/n)*v)))
        if i:
            a=(i-1)*n
            for k in range(n):q=(k+1)%n;faces.append((a+k,a+q,a+n+q,a+n+k))
    if ends[0]:faces.append(tuple(reversed(range(n))))
    if ends[1]:faces.append(tuple(range(len(verts)-n,len(verts))))
    return part(name,verts,faces,paint)


def ball(name,x,y,z,rx,ry,rz,paint,n=12,m=7):
    return turn(name,[(-ry*cos(pi*j/m),max(.002,sin(pi*j/m))) for j in range(m+1)],paint,x,y,z,n,rx,rz)


def sheet(name,quads,paint,both=False):
    """Loose quads or triangles joined into one part."""
    verts=[];faces=[]
    for q in quads:
        b=len(verts);verts+=q;f=tuple(range(b,b+len(q)));faces.append(f)
        if both:faces.append(f[::-1])
    return part(name,verts,faces,paint)


def stone_block(name,x,y,z,w,h,d,paint,b=.05):
    """Block with a bevelled top edge, so stone does not read as a plain box."""
    v=[(x+i*w/2,y+o,z+k*d/2) for o in (0,h-b) for i,k in ((-1,1),(1,1),(1,-1),(-1,-1))]
    v+=[(x+i*(w/2-b),y+h,z+k*(d/2-b)) for i,k in ((-1,1),(1,1),(1,-1),(-1,-1))]
    f=[(a,a%4+(a//4)*4,0,0) for a in ()]
    for r in (0,4):
        for k in range(4):q=(k+1)%4;f.append((r+k,r+q,r+4+q,r+4+k))
    f.append((8,9,10,11))
    return part(name,v,f,paint)


# --------------------------------------------------------------- main hall
# Origin at ground level in the middle of the body, facing +Z.
begin('Shrine hall')
BW,BD=6.2,4.2;eave,rise=3.2,3.3;F=BD/2
stone_block('Podium',0,0,0,BW+.7,.75,BD+.7,st2)
for s in (-1,1):
    for x in (-2.2,-.7,.7,2.2):box('Podium joint',x,.37,s*(F+.352),.02,.7,.012,st3)
    for z in (-1.2,.4,1.6):box('Podium joint',s*(BW/2+.352),.37,z,.012,.7,.02,st3)
    box('Podium vent',s*2.45,.42,F+.356,.62,.26,.02,'2b2b2e')
    for i in range(6):box('Vent bar',s*2.45-.26+i*.104,.42,F+.372,.03,.26,.02,st4)
box('Hall core',0,2.05,0,BW-.12,2.6,BD-.12,'f2efe6')
for s in (-1,1):
    box('Lower boards',s*(BW/2-.03),1.33,0,.1,1.16,BD,'6e3526');box('Back beam',0,1.96,-s*(F-.01),BW+.06,.14,.14,'a98545')
    box('Side beam',s*(BW/2-.01),1.96,0,.14,.14,BD+.06,'a98545');box('Head beam',s*(BW/2-.01),3.1,0,.16,.2,BD+.1,timber2);box('Head beam',0,3.1,s*(F-.01),BW+.1,.2,.16,timber2)
    box('Foot beam',s*(BW/2),.82,0,.16,.14,BD+.08,'a98545');box('Foot beam',0,.82,s*F,BW+.08,.14,.16,'a98545')
    for z in (-F,-.7,.7,F):box('Post',s*BW/2,1.95,z,.2,2.4,.2,timber2)
    for j in range(5):box('Board line',s*(BW/2+.024),.98+j*.19,0,.012,.016,BD-.1,'55271b')
box('Back boards',0,1.33,-F+.03,BW,1.16,.1,'6e3526')
for s in (-1,1):
    box('Front boards',s*2.25,1.33,F-.03,1.7,1.16,.1,'6e3526')
    for j in range(5):box('Board line',s*2.25,.98+j*.19,F+.024,1.66,.016,.012,'55271b')
    for x in (1.38,BW/2):box('Post',s*x,1.95,F,.2,2.4,.2,timber2)
    # Lattice doors with lamplight behind the paper.
    for i in (0,1):
        x=s*(.34+.66*i);box('Door paper',x,1.95,F+.0,.62,2.02,.05,'glow_ffe6ac')
        for k in range(4):box('Lattice',x-.24+k*.16,2.15,F+.045,.028,1.62,.03,timber2)
        for k in range(8):box('Lattice',x,1.4+k*.21,F+.045,.62,.028,.03,timber2)
        box('Door panel',x,1.12,F+.05,.62,.42,.04,'7d4b2b');box('Door stile',x-.31,1.95,F+.05,.05,2.05,.06,timber2);box('Door stile',x+.31,1.95,F+.05,.05,2.05,.06,timber2)

# Hipped roof, hollow in profile, lifting a little at the corners.
EX,EZ,RX=BW/2+1.05,F+1.0,1.9;N,M=6,8
def lift(t):return rise*(.46*t+.54*t*t)
def front(u,t,o=0):
    c=.3*abs(u)**5*(1-t)**2
    return (u*(EX+(RX-EX)*t),eave+lift(t)+c-o,EZ*(1-t))
def side(u,t,o=0):
    c=.3*abs(u)**5*(1-t)**2
    return (EX+(RX-EX)*t,eave+lift(t)+c-o,-u*EZ*(1-t))
for f,name in ((front,'Slope'),(side,'Hip')):
    for i in range(N):
        a,b=i/N,(i+1)/N;top=[];under=[]
        for j in range(M):
            p,q=-1+2*j/M,-1+2*(j+1)/M;quad=[f(p,a),f(q,a),f(q,b),f(p,b)]
            if i==N-1 and f is side:quad=quad[:3]
            top.append(quad);top.append([(-x,y,-z) for x,y,z in quad])
            if i<2:
                low=[f(p,a,.16),f(p,b,.16),f(q,b,.16),f(q,a,.16)];under.append(low);under.append([(-x,y,-z) for x,y,z in low])
        sheet(name,top,(slate,slate2)[i%2])
        if under:sheet(name+' soffit',under,'7a5636')
    edge=[]
    for j in range(M):
        p,q=-1+2*j/M,-1+2*(j+1)/M;e=[f(p,0,.18),f(q,0,.18),f(q,0),f(p,0)];edge+=[e,[(-x,y,-z) for x,y,z in e]]
    sheet(name+' edge',edge,slate3)
for s in (-1,1):
    for z in (-1,1):tube('Hip ridge',[(s*front(1,t/5)[0],front(1,t/5)[1]+.05,z*front(1,t/5)[2]) for t in range(6)],[.09]*6,slate3)
tube('Ridge',[(-RX-.22,eave+rise+.12,0),(0,eave+rise+.05,0),(RX+.22,eave+rise+.12,0)],[.2,.18,.2],slate3,8)
for s in (-1,1):ball('Ridge end',s*(RX+.24),eave+rise+.14,0,.1,.26,.26,slate2,10,6)
# Rafter ends under the front eaves.
for i in range(23):
    x=-EX+.35+i*(2*EX-.7)/22
    if abs(x)>2.55:beam('Rafter',(x,eave-.1,EZ-.12),(x,eave+.12,F),.07,timber3)

# Porch: its own swept gable in front of the doors, on two red posts.
PZ=F+2.95;PW=2.55;PT,PB=5.35,3.1
def sweep(s,o=0):return (PW*s,PB+(PT-PB)*(1-abs(s))**1.75-o)
K=8
for i in range(K):
    for sg in (-1,1):
        a,b=sweep(sg*i/K),sweep(sg*(i+1)/K);c,d=sweep(sg*i/K,.15),sweep(sg*(i+1)/K,.15)
        q=[(a[0],a[1],PZ),(b[0],b[1],PZ),(b[0],b[1],.5),(a[0],a[1],.5)];part('Porch roof',q,[(0,1,2,3) if sg>0 else (3,2,1,0)],(slate,slate2)[i%2])
        q=[(c[0],c[1],PZ),(d[0],d[1],PZ),(d[0],d[1],1.2),(c[0],c[1],1.2)];part('Porch soffit',q,[(3,2,1,0) if sg>0 else (0,1,2,3)],'8a5f3a')
        # Barge boards in two steps, brown under a dark tile edge.
        for z,o1,o2,col in ((PZ+.02,-.03,.13,slate3),(PZ-.02,.13,.42,'7b4327')):
            e=[(a[0],a[1]-o1),(a[0],a[1]-o2),(b[0],b[1]-o2),(b[0],b[1]-o1)]
            extrude('Barge board',e if sg>0 else e[::-1],z,.12,col)
for sg in (-1,1):
    a=sweep(sg);box('Porch verge',a[0],a[1]-.07,(PZ+1)/2,.12,.16,PZ-1,slate3)
tube('Porch ridge',[(0,PT+.06,.7),(0,PT+.06,PZ+.08)],[.13,.13],slate3,8);ball('Porch ridge end',0,PT+.08,PZ+.12,.2,.24,.07,slate2,10,6)
# Gable panel and the curved red tie above the bell.
gable=[sweep(-1+j/6,.4) for j in range(2,11)]
extrude('Gable panel',[(-1.7,3.3),(1.7,3.3)]+gable[::-1],PZ-.32,.06,'5c2f1e')
arc=lambda x,o:3.02+.42*cos(min(1,abs(x)/1.62)*pi/2)**1.5+o
xs=[-1.66+i*.332 for i in range(11)]
extrude('Red tie',[(x,arc(x,-.02)) for x in xs]+[(x,arc(x,.2)) for x in xs[::-1]],PZ-.5,.2,red)
extrude('Gable carving',[(-.42,3.86),(-.2,3.7),(0,3.62),(.2,3.7),(.42,3.86),(.2,4.02),(0,4.3),(-.2,4.02)],PZ-.24,.08,'b98a45')
for s in (-1,1):
    tube('Red post',[(s*1.55,.3,PZ-.6),(s*1.55,3.12,PZ-.6)],[.16,.15],red,12);stone_block('Post stone',s*1.55,.3,PZ-.6,.5,.14,.5,st4)
    box('Post cap',s*1.55,3.12,PZ-.6,.42,.14,.42,red2);beam('Porch tie',(s*1.55,3.05,PZ-.6),(s*1.4,3.05,F),.18,red2)
# Two broad steps, walked on by visitors.
stone_block('Terrace',0,0,(F+PZ+.1)/2,4.9,.3,PZ+.1-F,st1);stone_block('Low step',0,0,PZ+.32,4.3,.15,.5,st4)
for x in (-1.6,-.55,.55,1.6):box('Terrace joint',x,.302,PZ-.9,.018,.006,2.0,st3)
for i in range(3):stone_block('Door step',0,.3+i*.15,F+.95-i*.22,2.9,.15,.44,(st4,st1)[i%2])
# Offertory box.
with Placed(0,.3,PZ-1.35):
    box('Box',0,.36,0,1.5,.6,.72,'8f5a30');box('Box foot',0,.05,0,1.6,.1,.82,timber2);box('Box rim',0,.68,.36,1.6,.1,.08,timber2);box('Box rim',0,.68,-.36,1.6,.1,.08,timber2)
    for s in (-1,1):
        box('Box rim',s*.76,.68,0,.08,.1,.8,timber2);box('Box post',s*.72,.36,.37,.08,.6,.03,timber2)
        for y in (.18,.56):turn('Stud',[(0,.025),(.02,.02),(.021,.002)],'3b2a20',s*.72,y,.39,6)
    box('Box dark',0,.665,0,1.44,.01,.64,'2a1a12')
    for i in range(7):beam('Slat',(-.62+i*.207,.71,.33),(-.62+i*.207,.71,-.33),.075,timber3)
export('shrine-hall',0)

# Bell and rope. Origin where it hangs, so the game can swing it.
begin('Shrine bell')
upright([],0,0,0)
ball('Bell',0,-.18,0,.2,.2,.2,'c9a13b',14,8);turn('Bell band',[(-.21,.206),(-.15,.206)],'8f6f22',n=14);box('Bell slot',0,-.32,0,.3,.05,.04,'3b2d12');tube('Bell loop',[(0,.02,0),(0,.16,0)],[.03,.03],'8f6f22')
pts=[(0,-.36-i*.105,0) for i in range(13)]
for i in range(12):tube('Rope twist',[pts[i],pts[i+1]],[.048,.066] if i%2 else [.066,.048],('f0ead8','d9534a','f0ead8','e6dcc2')[i%4],7,(i==0,i==11))
turn('Tassel',[(-1.98,.12),(-1.72,.055),(-1.62,.075),(-1.6,.004)],'d9534a',n=10)
export('shrine-bell',10)

# ------------------------------------------------------------------- torii
begin('Torii')
S=1.72;H=3.5
for s in (-1,1):
    tube('Pillar',[(s*S,.0,0),(s*(S-.14),H,0)],[.17,.145],red,14);tube('Pillar sleeve',[(s*(S+.004),0,0),(s*(S-.015),.42,0)],[.205,.195],'3a3b3f',14)
    turn('Pillar base',[(0,.36),(.05,.36),(.11,.23),(.112,.02)],st2,s*S,0,0,14);turn('Collar',[(-.05,.2),(.05,.2),(.051,.12)],red2,s*(S-.14),H-.03,0,14)
    for k in (-1,1):box('Wedge',s*(S-.12)+k*.2,2.95,0,.13,.07,.3,red2)
box('Nuki',0,2.82,0,2*S+1.05,.2,.13,red);box('Strut',0,3.18,0,.2,.56,.13,red)
sori=lambda x:.26*(abs(x)/2.55)**2.4
def bar(name,w,y0,y1,d,c,sl=.1):
    xs=[-w+2*w*i/16 for i in range(17)]
    extrude(name,[(x*(1-sl*.12),y0+sori(x)) for x in xs]+[(x,y1+sori(x)) for x in xs[::-1]],0,d,c)
bar('Shimagi',2.36,H,H+.2,.3,red);bar('Kasagi',2.52,H+.2,H+.33,.4,red2);bar('Kasagi top',2.56,H+.33,H+.42,.5,black)
box('Plaque back',0,3.2,.11,.5,.66,.06,'c79a3c');box('Plaque',0,3.2,.145,.4,.56,.03,'23242a')
export('shrine-torii',20)

# ------------------------------------------------------------ stone guardians
def pedestal(w,h,d):
    stone_block('Plinth',0,0,0,w+.24,.14,d+.24,st3)
    v=[(i*w/2*k,y,z*d/2*k) for y,k in ((.14,1.0),(.14+h,.84)) for i,z in ((-1,1),(1,1),(1,-1),(-1,-1))]
    part('Pedestal',v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],st2)
begin('Guardian dog')
pedestal(.95,.95,.95);y=1.09
g1,g2,g3='8b8d91','7a7c81','6a6c71'
turn('Dog body',[(0,.3),(.12,.33),(.34,.29),(.56,.2),(.66,.14),(.67,.01)],g1,0,y,-.06,14,.92,1.05)
for s in (-1,1):
    ball('Haunch',s*.2,y+.15,-.05,.14,.17,.22,g2,10,6);ball('Hind paw',s*.23,y+.05,.15,.08,.06,.12,g1,8,5)
    tube('Fore leg',[(s*.1,y+.42,.14),(s*.12,y+.18,.23),(s*.12,y+.03,.24)],[.09,.07,.065],g1,8);ball('Paw',s*.12,y+.05,.29,.08,.055,.1,g1,8,5)
ball('Dog head',0,y+.82,.1,.24,.29,.25,g1,14,9);ball('Muzzle',0,y+.74,.33,.145,.125,.17,g1,12,7);ball('Nose',0,y+.81,.485,.055,.042,.04,'232428',8,5)
for s in (-1,1):
    ball('Ear',s*.245,y+.74,.07,.055,.22,.1,g3,10,7);ball('Eye',s*.1,y+.9,.315,.03,.038,.02,'1c1d20',8,5)
    tube('Mouth',[(0,y+.71,.488),(s*.045,y+.675,.47),(s*.085,y+.69,.44)],[.011]*3,'232428',5)
tube('Tail',[(0,y+.1,-.34),(.04,y+.3,-.46),(.02,y+.46,-.4)],[.07,.065,.03],g2,8)
export('shrine-komainu',28)

begin('Fox')
pedestal(1.0,.86,.95);y=1.0;w1,w2='f7f5f0','e2ddd4'
turn('Fox body',[(0,.27),(.12,.29),(.34,.22),(.56,.15),(.68,.12),(.69,.01)],w1,0,y,-.04,14,.9,1.05)
for s in (-1,1):
    ball('Haunch',s*.17,y+.15,-.06,.13,.17,.2,w1,10,6);tube('Fore leg',[(s*.08,y+.4,.13),(s*.09,y+.05,.22)],[.07,.05],w1,8);ball('Paw',s*.09,y+.04,.26,.06,.045,.09,w1,8,5)
    ear=[(s*.05,y+.98,0),(s*.21,y+.93,0),(s*.17,y+1.27,-.02)];part('Ear',[(a,b,c+d) for d in (.05,-.05) for a,b,c in ear],[(0,1,2) if s>0 else (2,1,0),(5,4,3) if s>0 else (3,4,5)]+[((i,i+3,(i+1)%3+3,(i+1)%3) if s>0 else ((i+1)%3,(i+1)%3+3,i+3,i)) for i in range(3)],w1)
    ear=[(s*.085,y+.98,.056),(s*.178,y+.955,.056),(s*.16,y+1.17,.045)];part('Ear red',ear,[(0,1,2) if s>0 else (2,1,0)],red)
    tube('Eye',[(s*.055,y+.86,.215),(s*.1,y+.885,.185),(s*.145,y+.87,.14)],[.012,.016,.008],red,5)
ball('Fox head',0,y+.84,.06,.2,.17,.19,w1,14,8);tube('Muzzle',[(0,y+.8,.16),(0,y+.77,.36)],[.11,.035],w1,10);ball('Nose',0,y+.785,.37,.028,.024,.022,'2a2a2c',7,5)
turn('Bib',[(.42,.225),(.6,.165),(.68,.135),(.69,.12)],red,0,y,-.01,14,.95,1.1);ball('Gold bell',0,y+.5,.25,.05,.05,.05,'d9b04a',8,6)
tube('Tail',[(0,y+.08,-.26),(0,y+.2,-.48),(0,y+.55,-.56),(0,y+.86,-.44),(0,y+1.06,-.5)],[.06,.13,.17,.11,.01],w1,10);tube('Tail tip',[(0,y+.86,-.44),(0,y+1.08,-.5)],[.112,.008],w2,10)
export('shrine-fox',32)

# --------------------------------------------------------- basin and fortune
begin('Purification basin')
W,D=1.9,1.05
for s in (-1,1):box('Basin side',0,.35,s*(D/2-.09),W,.7,.18,(st2,st1)[s>0]);box('Basin end',s*(W/2-.1),.35,0,.2,.7,D-.36,st1)
box('Basin floor',0,.2,0,W-.3,.3,D-.3,st3);box('Water',0,.56,0,W-.38,.02,D-.34,'glow_9fd6e0')
box('Plinth',0,.04,0,W+.24,.08,D+.24,st3)
for z in (.1,-.28):box('Ladle rest',0,.74,z,W+.16,.07,.09,'9a6b33') if z>0 else None
for x in (-.42,-.1):
    beam('Ladle handle',(x,.8,.42),(x+.05,.82,-.02),.026,'b98a4c');turn('Ladle cup',[(0,.055),(.09,.065),(.092,.055),(.02,.045),(.021,.003)],'c89a58',x+.06,.79,-.08,10)
tube('Spout',[(.62,1.0,-.62),(.42,.94,-.12)],[.06,.055],'3f9a34',9);tube('Spout node',[(.545,.977,-.43),(.535,.974,-.4)],[.066,.066],'2f7a28',9);box('Spout post',.62,.5,-.66,.12,1.0,.12,st3)
tube('Falling water',[(.42,.9,-.1),(.4,.76,-.02),(.4,.57,0)],[.022,.018,.03],'glow_d8f4f8',6)
for sx in (-1,1):
    for z,h in ((-.72,1.98),(.5,2.28)):box('Post',sx*(W/2+.12),h/2,z,.08,h,.08,'c08a52')
    beam('Rafter',(sx*(W/2+.12),1.96,-.86),(sx*(W/2+.12),2.34,.72),.08,'c08a52')
v=[(-W/2-.32,2.0,-.94),(W/2+.32,2.0,-.94),(W/2+.32,2.42,.82),(-W/2-.32,2.42,.82)]
part('Roof',v+[(x,yy-.06,z) for x,yy,z in v],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],'46513a')
for i in range(9):x=-W/2-.2+i*(W+.4)/8;beam('Roof batten',(x,2.03,-.93),(x,2.445,.81),.03,'36402c')
export('shrine-tearai',36)

begin('Fortune box')
turn('Post',[(0,.13),(.86,.12)],red,n=14);stone_block('Foot',0,0,0,.5,.08,.5,st2)
box('Case',0,1.22,0,.62,.8,.62,red);box('Case top',0,1.65,0,.7,.07,.7,red2);box('Case foot',0,.83,0,.68,.06,.68,red2);box('Slot frame',0,1.0,.32,.34,.17,.02,'6d0a0c');box('Slot',0,1.0,.332,.26,.09,.01,'161214')
export('shrine-omikuji',41)

# ----------------------------------------------------------- sacred tree
rnd=Random(7)
def stake(x,z,h,r=.055):
    tube('Stake',[(x,0,z),(x,h*.48,z)],[r,r],cane,7,(False,False));tube('Stake node',[(x,h*.48,z),(x,h*.53,z)],[r*1.16,r*1.16],cane2,7,(False,False));tube('Stake',[(x,h*.53,z),(x,h,z)],[r*.97,r*.95],cane,7,(False,True))
begin('Sacred tree')
tube('Trunk',[(0,0,0),(.02,.5,0),(-.02,1.6,.02),(.03,3.0,0),(0,6.6,0)],[.62,.44,.37,.32,.08],'59402f',10,(False,True))
for i in range(6):
    a=i*tau/6+.3;tube('Root',[(cos(a)*.38,.42,sin(a)*.38),(cos(a)*.78,.04,sin(a)*.78)],[.16,.05],'4d3728',6)
greens=('2f5d2b','386a31','43773a','29522a')
for i in range(7):
    t=i/6;ry=3.1+t*4.6;R=(1.9,2.05,1.95,1.7,1.35,.95,.5)[i]
    for j in range(6 if i<5 else 4):
        a=j*tau/(6 if i<5 else 4)+i*.7;f=.52*R
        ball('Foliage',cos(a)*f,ry+rnd.uniform(-.15,.15),sin(a)*f,R*.62,.78,R*.62,greens[(i+j)%4],8,5)
ball('Foliage top',0,8.2,0,.42,.75,.42,greens[2],8,5)
for i in range(16):
    a=i*tau/16;b=(i+1)*tau/16;tube('Sacred rope',[(cos(a)*.43,1.5,sin(a)*.43),(cos(b)*.43,1.5,sin(b)*.43)],[.075,.095] if i%2 else [.095,.075],('e6d39a','d3bc7c')[i%2],6,(False,False))
for i in range(6):
    a=i*tau/6+.2;x,z=cos(a)*.51,sin(a)*.51;u,v=-sin(a),cos(a)
    q=[]
    for k in range(3):
        o=(-.05,.05,-.05)[k];q.append([(x+u*(o-.06),1.42-k*.13,z+v*(o-.06)),(x+u*(o-.06),1.29-k*.13,z+v*(o-.06)),(x+u*(o+.06),1.29-k*.13,z+v*(o+.06)),(x+u*(o+.06),1.42-k*.13,z+v*(o+.06))])
    sheet('Paper streamer',q,'fbfaf5',True)
for i in range(13):a=i*tau/13;stake(1.02*cos(a),1.02*sin(a),.74+.12*(i%2))
export('shrine-tree',46)

begin('Bamboo stakes')
for i in range(5):stake(-.8+i*.4,.04*(i%2),1.02+.05*(i%3),.062)
export('shrine-stakes',52)

# ------------------------------------------------------------- office
begin('Shrine office')
W,D=3.6,1.7
box('Floor',0,.12,0,W,.24,D,'b9b0a2');box('Back',0,1.35,-D/2+.05,W,2.3,.1,'efe9dc')
for s in (-1,1):box('End wall',s*(W/2-.05),1.35,0,.1,2.3,D,'efe9dc');box('Corner',s*(W/2-.06),1.3,D/2-.06,.14,2.35,.14,timber2);box('Corner',s*(W/2-.06),1.3,-D/2+.06,.14,2.35,.14,timber2)
box('Front low',0,.52,D/2-.06,W-.2,.62,.1,'f3efe4');box('Front rail',0,.27,D/2-.02,W,.08,.14,timber);box('Counter',0,.88,D/2-.22,W-.1,.08,.62,timber3);box('Counter edge',0,.86,D/2+.08,W-.1,.12,.05,timber2)
box('Lintel',0,2.42,D/2-.04,W,.6,.12,'f3efe4');box('Back head',0,2.6,-D/2+.05,W,.3,.1,'efe9dc');box('Lintel beam',0,2.1,D/2-.02,W,.07,.15,timber2);box('Lamp',0,2.02,.2,2.2,.06,.14,'glow_fff0c4')
box('Back shelf',0,1.35,-D/2+.24,W-.3,.05,.28,timber3);box('Back shelf',0,1.8,-D/2+.22,W-.3,.05,.24,timber3)
cols=('c3282c','2f4f9e','f1efe8','d9a93a','7a3c8c','3f8a54')
for i in range(12):
    x=-1.55+i*.27;box('Amulet',x,1.47,-D/2+.24,.12,.19,.04,cols[i%6]);box('Amulet cord',x,1.585,-D/2+.24,.03,.05,.03,'f7f3e6');box('Tablet',x,1.95,-D/2+.22,.1,.25,.03,'e9d3a4')
for t,(x0,w,c) in enumerate(((-1.18,1.0,'2b3a66'),(0,1.1,'7b2a2a'),(1.16,1.0,'dfe9ea'))):
    with Placed(x0,.92,D/2-.2):
        box('Tray',0,.03,0,w,.06,.46,'f7f4ea');box('Tray cloth',0,.064,0,w-.08,.01,.38,c)
        for i in range(6):
            for j in range(3):box('Charm',-w/2+.14+i*(w-.28)/5,.082,-.12+j*.12,.075,.03,.07,cols[(i+j+t)%6])
with Placed(1.0,1.02,-.1):turn('Fortune drum',[(0,.13),(.3,.13),(.301,.02)],timber,n=6)
R=[(-D/2-.5,2.68),(-D/2*.45,2.96),(0,3.62),(D/2*.45,2.96),(D/2+.5,2.68)]
for i in range(4):
    a,b=R[i],R[i+1];x=W/2+.42;part('Roof',[(-x,a[1],a[0]),(x,a[1],a[0]),(x,b[1],b[0]),(-x,b[1],b[0])],[(3,2,1,0)],(slate2,slate)[i in (1,2)]);part('Roof under',[(-x,a[1]-.09,a[0]),(x,a[1]-.09,a[0]),(x,b[1]-.09,b[0]),(-x,b[1]-.09,b[0])],[(0,1,2,3)],timber2)
for s in (-1,1):
    x=s*(W/2+.42);v=[(x,p[1]+.01,p[0]) for p in R]+[(x,p[1]-.1,p[0]) for p in R[::-1]]
    for i in range(4):q=[(x,R[i][1],R[i][0]),(x,R[i][1]-.12,R[i][0]),(x,R[i+1][1]-.12,R[i+1][0]),(x,R[i+1][1],R[i+1][0])];part('Verge',q,[(0,1,2,3),(3,2,1,0)],slate3)
    part('Gable',[(s*W/2,2.45,-D/2),(s*W/2,2.45,D/2),(s*W/2,2.9,D/2*.45),(s*W/2,3.54,0),(s*W/2,2.9,-D/2*.45)],[(0,1,2,3,4),(4,3,2,1,0)],'efe9dc')
    box('Eave edge',0,2.64,s*(D/2+.5),W+.84,.1,.06,slate3)
tube('Ridge',[(-W/2-.46,3.65,0),(W/2+.46,3.65,0)],[.1,.1],slate3,8)
export('shrine-office',56)

begin('Votive tablets')
W=2.2
for s in (-1,1):box('Post',s*W/2,1.0,0,.11,2.0,.11,timber2);stone_block('Post foot',s*W/2,0,0,.26,.12,.26,st2)
for y in (.72,1.16,1.6):box('Bar',0,y,0,W,.06,.06,timber)
box('Backing',0,1.2,-.05,W-.1,1.1,.03,'5a4128')
for r in range(2):
    for i in range(7):
        x=-.9+i*.3;y=.98+r*.44;z=.05+.012*(i%2)
        extrude('Ema',[(x-.12,y-.1),(x+.12,y-.1),(x+.12,y+.06),(x,y+.13),(x-.12,y+.06)],z,.018,('e2c38c','d8b478','ebd09c')[(i+r)%3])
        ball('Ema picture',x-.03,y-.01,z+.012,.045,.04,.006,('c3423a','3d7a52','3a5a9a','2b2b2b')[(i*3+r)%4],7,4);box('Ema line',x+.065,y-.01,z+.012,.012,.12,.004,'5a4030');beam('Ema cord',(x,y+.12,z),(x,y+.2,0),.012,'c3282c')
for s in (-1,1):
    v=[(-W/2-.3,2.32,0),(W/2+.3,2.32,0),(W/2+.3,1.98,s*.46),(-W/2-.3,1.98,s*.46)];part('Roof',v,[(3,2,1,0) if s>0 else (0,1,2,3)],'2f4a34');part('Roof',[(x,yy-.05,z) for x,yy,z in v],[(0,1,2,3) if s>0 else (3,2,1,0)],timber2)
box('Ridge',0,2.34,0,W+.66,.08,.1,'22382a')
export('shrine-ema',62)

# ----------------------------------------------------------------- bamboo
def culm(r,x,z,h,yaw,bend,thick,leafy=1.0,flags=0):
    """One arching bamboo with nodes and drooping sprays of narrow leaves."""
    dx,dz=sin(yaw),cos(yaw);n=8
    at=lambda t:(x+dx*bend*t**2.5,h*(t-.13*(bend/h)*t**4),z+dz*bend*t**2.5)
    ts=[i/n for i in range(n+1)];rad=lambda t:thick*(1-.78*t)
    tube('Culm',[at(t) for t in ts],[rad(t) for t in ts],r.choice(('4a7a38','55853f','416f34')),6,(False,True))
    for t in ts[1:-1]:
        a,b=at(t-.006),at(t+.006);tube('Node',[a,b],[rad(t)*1.22]*2,'86a35a',6,(False,False))
    leaves={0:[],1:[],2:[]}
    for i in range(int(15*leafy)):
        t0=.5 if leafy<2 else .2;t=t0+(1-t0)*(i+.5)/int(15*leafy);p=Vector(at(t));a=r.uniform(0,tau);reach=r.uniform(.35,.85)*(1.25-.5*t)
        tip=p+Vector((cos(a)*reach+dx*.2,r.uniform(-.05,.22),sin(a)*reach+dz*.2))
        for k in range(4):
            b=a+(k-1.5)*.62+r.uniform(-.2,.2);o=p.lerp(tip,.45+.18*k);l=r.uniform(.3,.46);d=Vector((cos(b),-r.uniform(.25,.75),sin(b))).normalized();w=d.cross(Vector((0,1,0))).normalized()*(.045 if leafy<2 else .075)
            m=o+d*l*.4;e=o+d*l
            leaves[(i+k)%3].append([tuple(o),tuple(m-w),tuple(e),tuple(m+w)])
    for k,c in enumerate(('6f9440','86a84c','577f38')):sheet('Leaves',leaves[k],c,True)
    if flags:
        for i in range(flags):
            t=.36+.5*i/flags;p=at(t);a=r.uniform(0,tau);q=(p[0]+cos(a)*.26,p[1]-.05,p[2]+sin(a)*.26);tube('Tag cord',[p,q],[.008,.008],'e8e2d0',4)
            u,v=-sin(a)*.05,cos(a)*.05;sheet('Wish tag',[[(q[0]-u,q[1],q[2]-v),(q[0]-u,q[1]-.3,q[2]-v),(q[0]+u,q[1]-.3,q[2]+v),(q[0]+u,q[1],q[2]+v)]],('f7f4ea','f2a7b8','f6dc7a','a8d5ea','c9b4e6')[i%5],True)
for name,seed,spots in (('shrine-take',3,((-1.05,.1,5.6,.1,1.7),(-.55,-.25,6.3,-.15,2.1),(0,.18,5.2,.05,1.5),(.5,-.15,6.6,.2,2.2),(1.05,.12,5.8,-.1,1.8))),
                        ('shrine-take-b',11,((-.9,0,6.2,.5,1.3),(-.25,.25,5.0,-.4,1.6),(.35,-.2,6.7,.15,1.9),(.95,.1,5.4,.35,1.2)))):
    begin(name);r=Random(seed)
    for x,z,h,yaw,bend in spots:culm(r,x,z,h,yaw,bend,.075+.012*r.random())
    export(name,70+seed)
begin('Wish bamboo');r=Random(5)
for x,z,h,yaw,bend in ((-.3,0,2.7,-.6,.5),(.3,.1,3.0,.7,.6)):culm(r,x,z,h,yaw,bend,.04,2.6,9)
export('shrine-sasa',88)

# ----------------------------------------------------------------- walls
# One bay of plank wall on a stone footing under a tiled coping. Front is +Z.
begin('Plank wall')
L=2.6
for i in range(4):stone_block('Footing',-L/2+.325+i*.65,0,0,.64,.42,.46,(st1,st4,st2,st1)[i],.03)
box('Sill',0,.47,0,L,.1,.26,plank3);box('Planks',0,1.3,0,L,1.6,.12,plank)
for s in (-1,1):
    for i in range(8):box('Batten',-L/2+.1625+i*.325,1.3,s*.075,.05,1.58,.04,plank3 if i%4==0 else plank2)
box('Head',0,2.12,0,L,.1,.3,plank3)
for s in (-1,1):
    v=[(-L/2,2.52,0),(L/2,2.52,0),(L/2,2.2,s*.52),(-L/2,2.2,s*.52)];part('Coping',v,[(3,2,1,0) if s>0 else (0,1,2,3)],tile2);part('Coping under',[(a,b-.06,c) for a,b,c in v],[(0,1,2,3) if s>0 else (3,2,1,0)],plank2);box('Coping edge',0,2.17,s*.52,L,.08,.03,tile3)
    for i in range(10):x=-L/2+.13+i*.26;tube('Tile roll',[(x,2.53,s*.04),(x,2.22,s*.55)],[.045,.045],tile1,6,(False,True))
for i in range(4):tube('Coping ridge',[(-L/2+i*.65,2.57,0),(-L/2+(i+1)*.65-.01,2.57,0)],[.1,.095],(tile1,tile2)[i%2],8)
export('shrine-fence',96)

begin('White wall')
L=3
box('Footing',0,.12,0,L,.24,.44,st3);box('Plaster',0,.98,0,L,1.5,.3,'f7f6f2')
for i in (-1,0):box('Plaster joint',i*L/2+.01,.98,.152,.03,1.5,.006,'cfccc4')
tube('Cap',[(-L/2,1.8,0),(L/2,1.8,0)],[.25,.25],'3b2a20',10);box('Cap board',0,1.7,0,L,.08,.56,'4a3527')
export('shrine-whitewall',100)

begin('Bamboo fence')
L=2.4
for i in range(24):x=-L/2+.05+i*.1;tube('Cane',[(x,0,0),(x,1.42+.03*(i%3),0)],[.044,.044],(cane,cane2,'a88d44')[i*7%3],6,(False,True))
for y in (.3,.8,1.24):
    for s in (-1,1):tube('Rail',[(-L/2,y,s*.075),(L/2,y,s*.075)],[.035,.035],cane3,6)
    for i in range(4):box('Tie',-L/2+.35+i*.6,y,0,.03,.1,.24,'2a2420')
box('Post',-L/2,.8,0,.11,1.6,.11,timber2)
export('shrine-bamboofence',104)

# ------------------------------------------- lane house with sliding doors
# The front wall line is z=0; the house stands behind it, eaves over the lane.
begin('Lane house')
W=5.2
box('House',0,1.6,-2.35,W-.1,3.2,3.5,'b08a62');stone_block('Threshold stone',0,0,-.28,W,.16,.9,st4,.03)
for s in (-1,1):
    box('Corner post',s*(W/2-.1),1.5,-.2,.2,3.0,.24,timber2)
    for j in range(7):box('Side board',s*(W/2-.02),.4+j*.36,-2.35,.06,.34,3.5,(timber2,'5f3a22')[j%2])
box('Front wall',0,1.5,-.62,W-.3,2.9,.08,timber2);box('Door head',0,2.32,-.5,W-.3,.14,.2,timber);box('Door sill',0,.2,-.5,W-.3,.1,.26,timber)
box('Transom paper',0,2.56,-.55,W-.5,.32,.04,'glow_ffe9b8')
for i in range(17):box('Transom bar',-2.3+i*.2875,2.56,-.52,.035,.32,.03,timber2)
def shoji(x,z,w=1.16):
    box('Paper',x,1.28,z,w,2.02,.03,'glow_fff0cc');box('Kick board',x,.42,z+.02,w,.36,.04,timber)
    for i in range(4):box('Bar',x-w/2+i*w/3,1.28,z+.03,.045 if i in (0,3) else .025,2.06,.04,timber2)
    for j in range(6):box('Bar',x,.62+j*.33,z+.03,w,.025 if j<5 else .05,.04,timber2)
shoji(-1.75,-.5);shoji(1.75,-.5)
for s in (-1,1):
    x=s*.57;z=-.46 if s<0 else -.4
    for j in range(5):box('Painted door',x,.44+j*.41,z,1.12,.41,.05,('2f7a4d','5a9a62','8fbd7c','c3d79f','e4e6bd')[j])
    for a in (-.54,.54):box('Door frame',x+a,1.27,z+.02,.05,2.08,.06,timber2)
    box('Door frame',x,2.28,z+.02,1.12,.05,.06,timber2);ball('Pull',x-s*.38,1.2,z+.04,.05,.07,.02,'2a2420',8,5)
ball('Painted moon',.0-.57,1.62,-.43,.24,.24,.012,'b9cf8e',16,6)
# Tiled roof with a deep eave.
E0,E1,Rg=(2.86,1.0),(2.95,-4.6),(4.35,-1.85)
for a,sg in ((E0,1),(E1,-1)):
    v=[(-W/2-.12,Rg[0],Rg[1]),(W/2+.12,Rg[0],Rg[1]),(W/2+.12,a[0],a[1]),(-W/2-.12,a[0],a[1])];part('Roof',v,[(3,2,1,0) if sg>0 else (0,1,2,3)],tile2);part('Roof under',[(x,y-.1,z) for x,y,z in v],[(0,1,2,3) if sg>0 else (3,2,1,0)],timber2)
    for i in range(19):x=-W/2+.02+i*(W-.04)/18;tube('Tile roll',[(x,Rg[0]+.03,Rg[1]),(x,a[0]+.04,a[1]+sg*.03)],[.055,.055],tile1,6,(False,True))
    box('Eave board',0,a[0]-.06,a[1],W+.26,.12,.05,tile3)
for i in range(4):f=(i+1)/5;box('Tile course',0,Rg[0]+(E0[0]-Rg[0])*f+.012,Rg[1]+(E0[1]-Rg[1])*f,W+.2,.012,.03,tile3)
tube('Roof ridge',[(-W/2-.18,Rg[0]+.1,Rg[1]),(W/2+.18,Rg[0]+.1,Rg[1])],[.15,.15],tile3,8)
for s in (-1,1):part('Gable',[(s*(W/2-.05),2.9,-4.1),(s*(W/2-.05),2.9,-.6),(s*(W/2-.05),4.28,Rg[1])],[(0,1,2),(2,1,0)],'c9a67c');ball('Ridge end',s*(W/2+.2),Rg[0]+.14,Rg[1],.06,.22,.22,tile2,8,5)
for x in (-2.4,-1.2,0,1.2,2.4):beam('Eave rafter',(x,2.84,.9),(x,3.25,-.55),.09,timber2)
# Tub, wooden lantern and a scrap of bamboo fence, as on the drawing.
turn('Tub',[(0,.17),(.3,.2),(.301,.17),(.24,.165),(.239,.01)],'c89a3a',1.12,.16,-.1,12);turn('Tub hoop',[(.07,.183),(.11,.187)],cane3,1.12,.16,-.1,12);turn('Tub hoop',[(.21,.196),(.25,.2)],cane3,1.12,.16,-.1,12)
with Placed(2.1,.16,.02):
    box('Lantern foot',0,.05,0,.34,.1,.34,timber2);box('Lantern post',0,.3,0,.13,.42,.13,timber2);box('Lantern table',0,.53,0,.42,.05,.42,timber2);box('Lantern light',0,.72,0,.27,.32,.27,'glow_ffdf9a')
    for a in (-1,1):
        for b in (-1,1):box('Lantern bar',a*.15,.72,b*.15,.04,.34,.04,timber2)
    part('Lantern roof',[(-.32,.89,.32),(.32,.89,.32),(.32,.89,-.32),(-.32,.89,-.32),(0,1.12,0)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(3,2,1,0)],tile3)
for i in range(5):
    with Placed(-2.4+i*.2,.14,-.02+.02*(i%2)):stake(0,0,.62+.08*(i%2),.05)
export('shrine-house',110)

# ------------------------------------------------------------ small pieces
begin('Way stones')
for x,h,z in ((-.28,1.35,0),(.28,1.12,.16)):
    stone_block('Stele foot',x,0,z,.5,.12,.42,st3);box('Stele',x,.12+h/2,z,.36,h,.24,st1);extrude('Stele top',[(x-.18,.12+h),(x+.18,.12+h),(x+.1,.26+h),(x-.1,.26+h)],z,.24,st4)
export('shrine-stele',118)
begin('Go table')
yl='dcc56c';box('Table',0,.36,0,.84,.3,.84,yl);box('Table top',0,.515,0,.86,.02,.86,'e2c987')
for i in range(8):p=-.36+i*.1029;box('Line',p,.527,0,.01,.004,.74,'5a4620');box('Line',0,.527,p,.74,.004,.01,'5a4620')
for a in (-1,1):
    for b in (-1,1):turn('Foot',[(0,.03),(.12,.055),(.22,.07)],'c4a94f',a*.32,0,b*.32,8)
for i,(a,b) in enumerate(((0,1),(1,1),(2,1),(3,0),(1,2),(5,6),(4,5),(3,6),(6,5),(2,4))):ball('Piece',-.309+a*.1029,.545,-.309+b*.1029,.038,.018,.038,'f4f1e6' if i<5 else '2b2422',8,4)
export('shrine-table',122)
begin('Round stool')
turn('Seat',[(.34,.29),(.36,.3),(.43,.3),(.45,.28),(.451,.01)],'c2a552',n=18)
for i in range(3):a=i*tau/3+.5;turn('Leg',[(0,.05),(.34,.05)],'a88c3e',.18*cos(a),0,.18*sin(a),8)
turn('Seat under',[(.33,.02),(.34,.28)],'a88c3e',n=18)
export('shrine-stool',125)
begin('Stone seat')
turn('Stone seat',[(0,.31),(.03,.33),(.42,.33),(.46,.3),(.462,.01)],'d9d9d4',n=20)
export('shrine-seat',127)
begin('Stone lantern')
turn('Lantern base',[(0,.36),(.12,.36),(.2,.24),(.24,.15)],st2,n=6);turn('Lantern post',[(.2,.13),(.95,.11),(.98,.15),(1.02,.15)],st1,n=12);turn('Lantern shelf',[(1.0,.14),(1.1,.31),(1.18,.31),(1.181,.02)],st2,n=6)
turn('Lantern light',[(1.18,.17),(1.46,.17)],'glow_ffe0a0',n=6)
for i in range(6):a=i*tau/6;box('Lantern bar',.19*sin(a),1.32,.19*cos(a),.06,.3,.06,st1)
turn('Lantern roof',[(1.44,.2),(1.46,.46),(1.5,.47),(1.68,.17),(1.69,.02)],st3,n=6);turn('Lantern jewel',[(1.66,.07),(1.74,.09),(1.84,.05),(1.9,.004)],st1,n=8)
export('shrine-lantern',130)
begin('Garden rocks')
r=Random(4)
for x,z,a,b in ((-.62,.2,.5,.36),(.05,-.35,.46,.34),(.62,.25,.42,.33),(.0,.62,.36,.3)):
    k=[r.uniform(.88,1.1) for _ in range(9)]
    p=[(x+a*k[i]*sin(i*tau/9),z+b*k[i]*cos(i*tau/9)) for i in range(9)];slab('Rock',p,0,.05,'9aa2a8');slab('Rock top',[(x+(u-x)*.86,z+(v-z)*.86) for u,v in p],.05,.02,'aeb6bb')
export('shrine-rocks',134)
begin('Vertical banner')
turn('Banner stone',[(0,.24),(.24,.2),(.241,.01)],st3,n=8);tube('Banner pole',[(0,.1,0),(0,3.5,0)],[.032,.026],cane,7);tube('Banner arm',[(0,3.36,0),(.66,3.36,0)],[.018,.018],cane2,6)
export('shrine-banner',138)
save('shrine')
