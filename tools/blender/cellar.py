"""Basement bar 774: black counter, bottle recess, duct, neon and teal stools.
Blender -b --factory-startup --python tools/blender/cellar.py"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
black,sheen,panel,kick='1d1d20','3b3b40','2b2b2f','17171a'
steel,brown,brown2,teal,navy='c3c6ca','8a5237','6b3d28','1187b4','14205e'

# L-shaped counter. Local origin: outer front corner line, long run towards -Z.
begin('Black counter')
R,LONG,DEEP,SHORT=.42,9.6,1.12,1.5
def run(inset, back=0):
    """Counter-clockwise from above: outer edge right, front, then the inner L."""
    a,b=-inset,-inset
    r=R-inset*.5
    pts=[(-DEEP-SHORT,b),]
    for i in range(6):
        t=pi/2-i*pi/2/5
        pts.append((a-r+r*cos(t),b-r+r*sin(t)))
    pts+= [(a,-LONG),(-DEEP+back,-LONG),(-DEEP+back,-DEEP+back),(-DEEP-SHORT,-DEEP+back)]
    return pts
slab('Top',run(0),1.0,.075,black)
slab('Top edge',run(.03,.03),.94,.06,sheen)
slab('Front',run(.24,.12),.16,.78,panel)
slab('Plinth',run(.36,.2),0,.16,kick)
# Polished streaks, panel joints, foot rail.
for i in range(7):
    z=-1.15-i*1.32
    box('Top joint',-DEEP/2,1.078,z,DEEP-.02,.006,.02,'0d0d0f')
    if i<6:
        # Long soft reflections across each lacquered section.
        for j,(wide,tone) in enumerate([(.96,'232327'),(.6,'2b2b30'),(.26,'36363c')]):
            box('Polish',-DEEP/2,1.076+j*.0025,z-.66,DEEP-.05,.004,wide,tone)
    box('Front joint',-.236,.55,z,.012,.74,.03,'0d0d0f')
beam('Foot rail',(-.12,.26,-.75),(-.12,.26,-LONG+.1),.05,steel)
for i in range(6):beam('Rail bracket',(-.12,.26,-1.0-i*1.66),(-.3,.26,-1.0-i*1.66),.03,steel)
beam('Foot rail',(-.75,.26,-.12),(-DEEP-SHORT+.1,.26,-.12),.05,steel)
# Working side: shelf, sink, ice bin.
box('Work shelf',-DEEP-.02,.72,-5.4,.34,.04,7.8,steel)
box('Sink',-DEEP-.02,.735,-3.4,.28,.03,.62,'8d9298')
beam('Tap',(-DEEP+.1,.74,-3.4),(-DEEP+.1,1.0,-3.4),.035,steel)
beam('Tap',(-DEEP+.1,.99,-3.4),(-DEEP-.08,.96,-3.4),.03,steel)
box('Ice bin',-DEEP-.03,.76,-4.5,.3,.09,.5,'e3edf2')
for i in range(3):box('Under shelf',-DEEP-.05,.4,-2.2-i*2.6,.28,.44,2.3,'232327')
export('cellar-counter',0)

begin('Teal bar stool')
turn('Base ring',[(.012,.24),(.03,.262),(.048,.24),(.03,.218),(.012,.24)],black,n=18)
for i in range(3):beam('Spoke',(0,.03,0),(.24*sin(i*tau/3),.03,.24*cos(i*tau/3)),.028,black)
turn('Post',[(.03,.05),(.52,.05)],steel,n=10)
turn('Collar',[(.44,.07),(.5,.09),(.53,.2)],black,n=12)
turn('Seat side',[(.53,.27),(.56,.305),(.68,.305)],'0d6f97',n=20)
turn('Seat welt',[(.555,.309),(.575,.316),(.59,.309)],navy,n=20)
turn('Seat welt',[(.668,.309),(.69,.316),(.705,.3)],navy,n=20)
turn('Seat top',[(.695,.303),(.725,.27),(.738,.12),(.734,.004)],teal,n=20)
turn('Seat sheen',[(.742,.15),(.746,.05),(.744,.003)],'35b4dc',n=14)
export('cellar-barstool',4)

begin('Teal low stool')
for i in range(4):
    a=i*pi/2+pi/4
    beam('Leg',(.23*sin(a),0,.23*cos(a)),(.17*sin(a),.4,.17*cos(a)),.045,black)
for i in range(4):
    a,b=i*pi/2+pi/4,(i+1)*pi/2+pi/4
    beam('Stretcher',(.21*sin(a),.17,.21*cos(a)),(.21*sin(b),.17,.21*cos(b)),.028,black)
turn('Low side',[(.36,.24),(.39,.3),(.48,.3)],'0d6f97',n=20)
turn('Low welt',[(.385,.302),(.4,.31),(.415,.302)],navy,n=20)
turn('Low welt',[(.468,.302),(.486,.31),(.5,.294)],navy,n=20)
turn('Low top',[(.49,.296),(.52,.25),(.53,.1),(.527,.004)],teal,n=20)
turn('Low sheen',[(.534,.14),(.537,.04),(.535,.003)],'35b4dc',n=14)
export('cellar-stool',5)

begin('Black table')
turn('Table foot',[(0,.36),(.03,.35),(.06,.09)],steel,n=20)
turn('Table post',[(.04,.055),(.68,.055)],steel,n=10)
box('Table top',0,.735,0,1.22,.09,1.22,black)
box('Table face',0,.783,0,1.16,.008,1.16,'2a2a2e')
part('Table polish',[(-.5,.789,.3),(-.2,.789,.55),(.52,.789,-.3),(.22,.789,-.55)],[(0,1,2,3)],'3c3c42')
turn('Ashtray',[(.785,.1),(.83,.11),(.832,.085),(.8,.07),(.799,.004)],'9ec6d2',.28,0,.22,12)
export('cellar-table',6)

# Recessed shelf. Local: back at z=0, opening faces +Z, 6 long.
begin('Bottle recess')
L,H,D=6.0,1.24,.62
box('Recess back',0,H/2,.02,L,H,.04,'d9dbdd')
box('Recess floor',0,-.03,D/2,L,.06,D+.06,'e6e7e8')
box('Recess ceiling',0,H+.03,D/2,L,.06,D,'b9bbbf')
for s in [-1,1]:box('Recess end',s*(L/2+.03),H/2,D/2,.06,H+.12,D,'c8cacd')
box('Recess light',0,H-.02,.16,L-.2,.03,.07,'glow_fff2c9')
box('Shelf lip',0,-.03,D+.04,L+.12,.1,.04,'9a9da2')
def bottle(x,z,body,label,kind):
    if kind=='cognac':
        turn('Cognac',[(0,.13),(.06,.17),(.2,.165),(.29,.06),(.36,.045)],body,x,0,z,12,1.05,.6)
        turn('Cognac cap',[(.35,.05),(.47,.045),(.475,.004)],'c21d1d',x,0,z,8)
        box('Cognac label',x,.15,z+.103,.17,.1,.01,label)
        return
    turn('Bottle',[(0,.085),(.02,.095),(.42,.095),(.56,.045),(.74,.036),(.76,.04)],body,x,0,z,10)
    turn('Bottle cap',[(.74,.042),(.79,.042),(.792,.004)],'e5b23a' if kind=='green' else 'f1ede2',x,0,z,8)
    turn('Bottle label',[(.12,.0975),(.34,.0975)],label,x,0,z,10)
    if kind=='sake':
        for i in range(2):box('Sake mark',x,.29-i*.1,z+.1,.055,.06,.006,'2b2523')
for x,z in [(-2.68,.2),(-2.5,.44)]:bottle(x,z,'25234d','f2e6b4','cognac')
for i in range(6):bottle(-2.12+(i//2)*.33+.12*(i%2),.2 if i%2==0 else .46,'2c8a35','f1c93e','green')
for i in range(5):bottle(-1.05+i*.23,.2 if i%2==0 else .44,'b95f4a','f0bd4a','brown')
for i in range(6):bottle(.12+(i//2)*.3+.13*(i%2),.2 if i%2==0 else .46,'8d5a58','f7f2e6','sake')
# Two platters leaning on stands: striped fish and squid.
def platter(x):
    turn('Platter',[(0,.44),(.03,.47),(.025,.4),(.012,.37),(.011,.004)],'fbfaf5',0,0,0,24,1,.62)
with Placed(1.52,.42,.3):
    before=set(group.objects)
    platter(0)
    body=[(-.34,0),(-.2,-.1),(.08,-.12),(.26,-.05),(.36,-.1),(.35,.09),(.26,.04),(.08,.12),(-.2,.1)]
    slab('Fish',body[::-1],.02,.055,'a8683c')
    slab('Fish belly',[(-.3,.01),(-.2,.085),(.08,.105),(.22,.045),(.05,.03)],.06,.02,'d9a071')
    for i in range(5):beam('Grill mark',(-.17+i*.085,.083,-.075),(-.13+i*.085,.083,.075),.02,'4a2616')
    turn('Fish eye',[(.075,.02),(.088,.015),(.089,.002)],'1d1512',-.26,0,-.02,8)
    for o in [v for v in group.objects if v not in before]:
        bpy.context.view_layer.update();o.data.transform(o.matrix_basis);o.matrix_basis=Matrix()
        o.data.transform(Matrix.Rotation(1.05,4,'X'))
with Placed(2.42,.42,.32):
    before=set(group.objects)
    platter(0)
    slab('Squid mantle',[(-.36,0),(-.2,.11),(.1,.085),(.12,0),(.1,-.085),(-.2,-.11)],.02,.06,'f0a7b4')
    slab('Squid fin',[(-.38,0),(-.24,.17),(-.16,.0),(-.24,-.17)],.025,.03,'e88b9f')
    box('Squid cut',-.03,.083,0,.02,.006,.13,'c4566f')
    for i in range(5):beam('Tentacle',(.1,.05,-.06+i*.03),(.36,.045,-.13+i*.065),.026,'e88b9f')
    for o in [v for v in group.objects if v not in before]:
        bpy.context.view_layer.update();o.data.transform(o.matrix_basis);o.matrix_basis=Matrix()
        o.data.transform(Matrix.Rotation(1.05,4,'X'))
for x in [1.52,2.42]:box('Plate rest',x,.04,.42,.5,.08,.06,'8a5237')
export('cellar-recess',12)

# Wall lamp and the visible cone below it. Faces +Z.
begin('Spot lamp')
turn('Wall rose',[(0,.09),(.03,.08),(.031,.004)],brown2,n=12)
upright([list(group.objects)[-1]])
beam('Lamp arm',(0,0,.0),(0,.1,.3),.04,brown2)
beam('Lamp arm',(0,.1,.3),(0,-.06,.44),.04,brown2)
turn('Lamp hood',[(-.38,.19),(-.16,.14),(-.06,.1),(-.05,.004)],'2d2d31',0,0,.46,16)
turn('Lamp rim',[(-.4,.2),(-.37,.2)],'55555b',0,0,.46,16)
turn('Lamp bulb',[(-.41,.004),(-.385,.17)],'glow_fff3c4',0,0,.46,16)
cone=turn('Light cone',[(-2.9,.72),(-.4,.18)],'glass_fff4c0',0,0,.46,18)
m=bpy.data.materials['glass_fff4c0']
m.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.17
m.surface_render_method='DITHERED'
export('cellar-lamp',20)

# Rounded neon plate. Letters are tubes standing off the wall.
begin('Neon sign')
extrude('Neon back',rounded(2.7,.92,.2),.03,.05,'39406e')
extrude('Neon halo',rounded(2.62,.84,.18),.06,.02,'glow_6f6ae0')
extrude('Neon face',rounded(2.42,.66,.13),.075,.02,'glow_8fb7d8')
lettering('BAR',-.62,-.01,.13,.44,.05,'glow_ffffff',.12,1.08)
lettering('774',.55,-.0,.13,.56,.05,'glow_ffffff',.16,1.06)
for s in [-1,1]:beam('Neon lead',(s*1.0,.44,.02),(s*1.0,.72,.02),.03,'2d2d31')
export('cellar-neon',24)

# Duct under the ceiling, 9 m along X. Runs left to right, elbow at the right.
begin('Duct')
def tube(name,pts,paint,n=18):
    """Straight pipe along X between (x, radius) stations."""
    verts,faces=[],[]
    for j,(x,r) in enumerate(pts):
        for i in range(n):
            a=i*tau/n
            verts.append((x,r*sin(a),r*cos(a)))
            if j:
                p,q=j*n+i,j*n+(i+1)%n
                faces.append((p-n,q-n,q,p)[::-1])
    return part(name,verts,faces,paint)
tube('Duct pipe',[(-4.42,.46),(4.05,.46)],'bccad6')
for x in [-2.3,-.2,1.9]:tube('Duct seam',[(x-.03,.462),(x,.475),(x+.03,.462)],'a3a7ac')
for s,x in [(-1,-4.42),(1,4.05)]:
    tube('Duct flange',[(x-.05,.46),(x-.05,.55),(x+.05,.55),(x+.05,.46)],brown)
tube('Open end',[(4.09,.45),(4.06,.004)],'5b5e63')
for x in [-3.6,-1.45,.7,2.85]:
    for z in [-.53,.53]:box('Strap side',x,.12,z,.17,1.36,.06,brown)
    box('Strap base',x,-.54,0,.17,.07,1.12,brown)
    box('Strap top',x,.78,-.05,.17,.06,1.3,brown2)
    for z in [-.53,.53]:box('Strap bolt',x,-.4,z+(.04 if z>0 else -.04),.06,.06,.03,steel)
# Branch: down, then into the wall behind.
# One sweep: down out of the duct, round the elbow and into the wall flange.
rings=[(-.3,0,0),(-1.0,0,0)]+[(-1.0-.36*sin(t),-.36+.36*cos(t),t) for t in [i*pi/12 for i in range(1,7)]]+[(-1.36,-.62,pi/2)]
verts,faces,m=[],[],16
for j,(cy,cz,t) in enumerate(rings):
    for i in range(m):
        u=i*tau/m
        verts.append((2.0+.3*cos(u),cy-.3*sin(u)*sin(t),cz+.3*sin(u)*cos(t)))
        if j:
            p,q=j*m+i,j*m+(i+1)%m
            faces.append((p-m,q-m,q,p))
part('Branch',verts,faces,'b3c1cd')
turn('Branch collar',[(-.52,.3),(-.52,.36),(-.44,.36),(-.44,.3)],brown,2.0,0,0,16)
turn('Wall flange',[(0,.3),(.0,.41),(.07,.41),(.07,.3)],brown,n=16)
upright([list(group.objects)[-1]],2.0,-1.36,-.62)
export('cellar-duct',32)

begin('Wall cupboard')
box('Cupboard body',0,0,.14,1.24,1.3,.28,brown2)
box('Cupboard frame',0,0,.29,1.2,1.26,.04,brown)
box('Cupboard groove',0,0,.312,1.0,1.06,.012,'4e2a1b')
box('Cupboard panel',0,0,.32,.92,.98,.016,'96603f')
beam('Cupboard pull',(-.37,-.12,.36),(-.37,.18,.36),.045,'4e2a1b')
for y in [-.42,.42]:box('Cupboard hinge',.6,y,.315,.05,.14,.02,'3a2016')
export('cellar-cupboard',40)

begin('Wooden crate')
crate('Crate',.98,.62,'a06443','7c472d','2b211c')
export('cellar-crate',43)

save('cellar')
