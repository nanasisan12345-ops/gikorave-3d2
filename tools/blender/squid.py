"""Live house G-Squid: stage, sign, backline, piano, PA, crates and drinks.
Blender -b --factory-startup --python tools/blender/squid.py"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
black,grey,steel='1f1f22','4a4a4e','c3c6ca'
plank,plank2,joint,riser='9a6b52','8d6049','3d251c','a63e0c'
red,red2,gold,skin='c0141a','8d0d14','e2b41c','f8f5ee'

# Stage 11.7 x 6.5, .45 high, with a two-step notch at the front right.
begin('Stage')
W,D,H=11.7,6.5,.45
NW,ND=1.3,.64
n=22
pw=D/n
for i in range(n):
    z=-D/2+(i+.5)*pw
    w=W-(NW if z>D/2-ND else 0)
    box('Plank',-(W-w)/2,H-.03,z,w-.01,.06,pw-.022,plank if i%3 else plank2)
box('Plank bed',0,H-.07,-ND/2,W,.02,D-ND,joint)
box('Plank bed',-NW/2,H-.07,D/2-ND/2,W-NW,.02,ND,joint)
box('Front riser',-NW/2,(H-.02)/2,D/2-.03,W-NW,H-.02,.06,riser)
box('Notch side',W/2-NW-.03,(H-.02)/2,D/2-ND/2,.06,H-.02,ND,riser)
box('Notch back',W/2-NW/2,(H-.02)/2,D/2-ND-.03,NW,H-.02,.06,riser)
box('Front nosing',-NW/2,H+.004,D/2-.05,W-NW,.022,.1,'5b2a14')
for i in range(2):
    y=.15*(i+1)
    z=D/2-.16-i*.32
    box('Step',W/2-NW/2,y/2,z,NW,y,.32,'7d3310')
    box('Step tread',W/2-NW/2,y+.006,z,NW-.04,.016,.29,plank)
    box('Step edge',W/2-NW/2,y+.012,z+.135,NW-.04,.018,.035,'glow_ffcf6b')
export('squid-stage',0)

# Oval board. Nested discs carry the original's red bloom. Faces +Z.
begin('House sign')
def disc(w,h,x,y,z,d,c,m=44):
    extrude('Oval',[(x+w*cos(i*tau/m),y+h*sin(i*tau/m)) for i in range(m)],z,d,c)
disc(4.7,1.52,0,0,.03,.06,'glow_080304')
for i,c in enumerate(['glow_'+c for c in ['1a0305','38060a','5a070b','80090d','a80a0f','d00c12','f41016']]):
    f=.95-i*.128
    disc(4.7*f,1.52*f,.1*i,-.05*i,.065+i*.006,.008,c)
lettering('live house',-.55,.84,.16,.5,.06,'glow_ffffff',.3,1.02)
def arc(cx,cy,rx,ry,a,b,n=9):
    return [(cx+rx*cos((a+(b-a)*i/n)*pi/180),cy+ry*sin((a+(b-a)*i/n)*pi/180)) for i in range(n+1)]
# Slab-serif typewriter letters, drawn as strokes: (advance, polylines).
glyphs=[
    (.7,[arc(.3,.36,.26,.34,42,342,13)+[(.55,.3)],[(.34,.31),(.64,.31)],[(.55,.31),(.55,.06)],[(.49,.7),(.49,.52)]]),
    (.62,[[(.06,.32),(.5,.32)]]),
    (.66,[arc(.3,.53,.2,.17,35,270,9)+arc(.3,.19,.23,.17,90,-145,9),[(.49,.7),(.49,.54)],[(.09,.02),(.09,.18)]]),
    (.68,[arc(.27,.25,.21,.23,0,360,14),[(.62,.48),(.49,.48),(.49,-.24)],[(.36,-.24),(.64,-.24)]]),
    (.66,[[(.02,.48),(.13,.48),(.13,.2)]+arc(.29,.2,.16,.18,180,350,7),[(.34,.48),(.46,.48),(.46,.02),(.6,.02)]]),
    (.56,[[(.12,.48),(.29,.48),(.29,.02)],[(.08,.02),(.5,.02)],[(.29,.67),(.29,.7)]]),
    (.66,[arc(.27,.25,.21,.23,0,360,14),[(.36,.72),(.49,.72),(.49,.02),(.63,.02)]]),
]
size,pen,lean=1.55,.052,.26
left=-sum(w for w,_ in glyphs)*size/2-.12
for wide,lines in glyphs:
    def at(p,o=(0,0)):
        x,y=p[0]+o[0],p[1]+o[1]
        return (left+(x+lean*y)*size,-.98+y*size)
    for line in lines:
        for a,b in zip(line,line[1:]):
            dx,dy=b[0]-a[0],b[1]-a[1]
            k=pen/(dx*dx+dy*dy)**.5
            nx,ny=-dy*k,dx*k
            extrude('Stroke',[at(a,(-nx,-ny)),at(b,(-nx,-ny)),at(b,(nx,ny)),at(a,(nx,ny))],.18,.1,'glow_ffffff')
        for p in line:
            extrude('Joint',[at(p,(pen*cos(i*pi/4),pen*sin(i*pi/4))) for i in range(8)],.18,.1,'glow_ffffff')
    left+=wide*size
export('squid-sign',14)

begin('Drum kit')
# Bass drum faces +Z.
turn('Kick shell',[(-.3,.4),(-.26,.43),(.26,.43),(.3,.4)],red,n=22)
turn('Kick hoop',[(.25,.43),(.27,.46),(.32,.46),(.33,.42)],black,n=22)
turn('Kick hoop',[(-.33,.42),(-.32,.46),(-.27,.46),(-.25,.43)],black,n=22)
turn('Kick head',[(.3,.42),(.315,.004)],skin,n=22)
upright(list(group.objects),0,.46,.22)
lettering('G',0,.46,.545,.62,.02,black,.2)
for s in [-1,1]:beam('Spur',(s*.36,.3,.32),(s*.62,.0,.5),.03,black)
def drum(x,y,z,r,h,tilt=0,tone=red):
    with Placed(x,y,z,0):
        before=set(group.objects)
        turn('Shell',[(0,r*.96),(.02,r),(h-.02,r),(h,r*.96)],tone,n=18)
        for q in [0,h-.03]:turn('Hoop',[(q,r),(q,r+.02),(q+.035,r+.02),(q+.035,r)],steel,n=18)
        turn('Head',[(h,r*.97),(h+.006,.004)],skin,n=18)
        for i in range(6):
            a=i*tau/6
            box('Lug',(r+.012)*sin(a),h/2,(r+.012)*cos(a),.035,h*.6,.035,steel)
        for o in [v for v in group.objects if v not in before]:o.data.transform(Matrix.Rotation(tilt,4,'X'))
drum(-.24,.98,.16,.19,.24,-.3);drum(.25,.98,.16,.21,.26,-.3)
drum(.72,.32,-.22,.27,.42);drum(-.52,.62,-.34,.24,.17,0,'d9d5cc')
for x,z in [(.72,-.22),(-.52,-.34)]:
    for i in range(3):
        a=i*tau/3+.4
        beam('Drum leg',(x+.2*sin(a),.34 if x>0 else .6,z+.2*cos(a)),(x+.3*sin(a),0,z+.3*cos(a)),.026,steel)
beam('Tom post',(0,.86,.16),(0,1.12,.16),.045,steel)
def cymbal(x,y,z,r,t):
    beam('Cymbal stand',(x,0,z),(x,y,z),.03,black)
    for i in range(3):
        a=i*tau/3
        beam('Stand foot',(x,.22,z),(x+.27*sin(a),0,z+.27*cos(a)),.024,black)
    before=set(group.objects)
    turn('Cymbal',[(-.012,r),(0,r),(.03,r*.4),(.06,r*.18),(.075,.004)],gold,n=22)
    turn('Cymbal foot',[(-.013,.004),(-.012,r)],'b98d12',n=22)
    objs=[v for v in group.objects if v not in before]
    for o in objs:o.data.transform(Matrix.Rotation(t,4,'X'))
    move(objs,x,y,z)
cymbal(-.78,1.42,.18,.34,-.2);cymbal(.82,1.5,.2,.4,-.22);cymbal(-.92,.92,-.4,.24,0);cymbal(.3,1.62,.46,.3,-.2)
export('squid-drums',26)

begin('Drum throne')
for i in range(3):
    a=i*tau/3
    beam('Throne leg',(0,.24,0),(.24*sin(a),0,.24*cos(a)),.035,steel)
turn('Throne post',[(.12,.035),(.42,.035)],steel,n=8)
turn('Throne seat',[(.4,.2),(.43,.25),(.5,.25),(.53,.2),(.535,.004)],red,n=18)
turn('Throne trim',[(.425,.252),(.445,.258),(.46,.252)],red2,n=18)
export('squid-throne',28)

# Baby grand. The player sits at -Z and faces +Z; the tail points to +Z.
begin('Baby grand')
curve=[(-.72,-.3),(-.72,.98),(-.62,1.13),(-.42,1.18),(-.2,1.1),(-.06,.92),(.06,.72),(.24,.56),(.5,.44),(.68,.28),(.72,.08),(.72,-.3)]
slab('Case',curve,.62,.27,black)
slab('Case rim',[(x*1.012,z*1.012) for x,z in curve],.885,.028,'0f0f11')
lid=[(x*1.03,z*1.03) for x,z in curve]
slab('Closed lid',lid,.913,.03,'2b2b2f')
slab('Lid polish',[(-.55,-.05),(-.55,.86),(-.4,.92),(.12,.3),(.5,.1),(.5,-.05)],.944,.003,'48484e')
box('Key bed',0,.63,-.47,1.46,.09,.38,black)
for s in [-1,1]:box('Key cheek',s*.7,.72,-.45,.07,.16,.36,black)
box('White keys',0,.7,-.5,1.32,.05,.24,'f7f4ea')
for i in range(28):box('Key gap',-.65+i*.048,.7265,-.5,.005,.003,.24,'8b8780')
for i in range(28):
    if i%7 not in (2,6):box('Black key',-.625+i*.048,.745,-.45,.026,.045,.14,'141416')
box('Fall board',0,.79,-.34,1.34,.14,.04,'17171a')
box('Music desk',0,1.06,-.2,.72,.24,.03,black)
for s in [-1,1]:box('Score',s*.16,1.07,-.222,.28,.2,.008,'f7f4ea')
for x,z in [(-.55,-.12),(.55,-.12),(-.34,.92)]:
    turn('Piano leg',[(.07,.045),(.3,.06),(.62,.085)],black,x,0,z,10)
    turn('Brass castor',[(0,.045),(.07,.05),(.072,.004)],'d6a63c',x,0,z,10)
beam('Lyre',(-.08,.62,-.1),(-.08,.12,-.1),.03,black);beam('Lyre',(.08,.62,-.1),(.08,.12,-.1),.03,black)
for x in [-.07,0,.07]:box('Pedal',x,.08,-.17,.035,.02,.16,'d6a63c')
box('Pedal box',0,.1,-.08,.26,.07,.08,black)
export('squid-piano',30)

begin('Piano bench')
for s in [-1,1]:
    for t in [-1,1]:box('Bench leg',s*.3,.22,t*.12,.05,.44,.05,black)
box('Bench frame',0,.44,0,.74,.07,.36,black)
box('Bench cushion',0,.5,0,.7,.07,.33,'4c2a77')
export('squid-bench',32)

begin('Microphone')
for i in range(3):
    a=i*tau/3
    beam('Mic foot',(0,.2,0),(.34*sin(a),.01,.34*cos(a)),.026,black)
beam('Mic post',(0,.1,0),(0,1.06,0),.03,black)
beam('Mic clip',(0,1.04,0),(0,1.12,.05),.05,grey)
beam('Mic handle',(0,1.06,.18),(0,1.18,-.06),.06,black)
turn('Mic head',[(-.08,.03),(-.05,.07),(.0,.082),(.05,.07),(.08,.03),(.082,.003)],'b6bcc2',0,1.21,-.1,12)
turn('Mic band',[(-.006,.084),(.006,.084)],'6d7379',0,1.21,-.1,12)
export('squid-mic',34)

begin('PA stack')
W,H,D=1.16,1.92,1.02
box('Cabinet',0,H/2+.06,0,W,H,D,'333336')
box('Cabinet top',0,H+.066,0,W+.02,.03,D+.02,'58585c')
box('Grille',0,H/2+.06,D/2+.008,W-.12,H-.12,.02,'26262a')
def cone(y,r):
    fresh=set(group.objects)
    turn('Cone frame',[(0,r),(.03,r*.98),(.035,r*.86)],'6a6a6f',n=22)
    turn('Cone',[(.034,r*.86),(.005,r*.45),(.004,.004)],'17171a',n=22)
    turn('Cone cap',[(.0,r*.4),(.045,r*.28),(.06,.004)],'8a8a90',n=16)
    upright([v for v in group.objects if v not in fresh],0,y,D/2+.02)
cone(1.36,.38);cone(.5,.2)
for s in [-1,1]:
    for y in [.12,H]:box('Cabinet corner',s*(W/2-.05),y,D/2-.03,.12,.12,.12,'111113')
    beam('Cabinet handle',(s*(W/2+.03),1.1,-.12),(s*(W/2+.03),1.1,.12),.04,'111113')
box('Badge',.38,.2,D/2+.022,.2,.06,.01,'glow_ff4a3a')
export('squid-speaker',36)

# Theatre lantern with barn doors. Hangs at the origin, beam points down and +Z.
begin('Stage lantern')
beam('Clamp post',(0,.0,0),(0,-.42,0),.09,black)
box('Yoke',0,-.44,0,.86,.07,.12,grey)
for s in [-1,1]:box('Yoke arm',s*.4,-.66,0,.06,.46,.12,grey)
before=set(group.objects)
part('Lantern body',[(-.2,.36,-.2),(.2,.36,-.2),(.2,.36,.2),(-.2,.36,.2),(-.36,-.12,-.34),(.36,-.12,-.34),(.36,-.12,.34),(-.36,-.12,.34)],
     [(3,2,1,0),(7,6,2,3),(6,5,1,2),(5,4,0,1),(4,7,3,0)],'26262a')
box('Lantern lip',0,-.14,0,.78,.06,.74,'3d3d42')
box('Lens',0,-.18,0,.6,.03,.56,'glow_ffffff')
for i in range(4):
    a=i*pi/2
    c,s=cos(a),sin(a)
    def r(x,y,z):return (x*c+z*s,y,-x*s+z*c)
    part('Barn door',[r(-.34,-.16,.36),r(.34,-.16,.36),r(.42,-.46,.62),r(-.42,-.46,.62)],[(0,1,2,3),(3,2,1,0)],'55555b')
turn('Beam',[(-2.2,.98),(-.3,.34)],'glass_fff0e6',n=20)
objs=[v for v in group.objects if v not in before]
for o in objs:o.data.transform(Matrix.Rotation(-.5,4,'X'))
move(objs,0,-.86,0)
m=bpy.data.materials['glass_fff0e6']
m.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.1
m.surface_render_method='DITHERED'
export('squid-lantern',40)

begin('Crate seat')
crate('Crate seat',.72,.5,'a06a48','74462c','2b1a12')
export('squid-crate',47)

begin('Round foot table')
turn('Foot',[(0,.36),(.025,.35),(.05,.09)],'c9ccd0',n=20)
turn('Post',[(.04,.05),(.66,.05)],steel,n=10)
box('Top',0,.72,0,1.12,.08,1.12,'7a4529')
box('Top edge',0,.72,0,1.14,.045,1.14,'4d2816')
box('Top sheen',0,.762,0,.74,.004,.74,'94583a')
export('squid-table',49)

begin('Beer bottles')
for x,z in [(-.24,.18),(.02,-.2),(.24,.12),(.0,.24)]:
    turn('Beer',[(0,.075),(.02,.083),(.3,.083),(.42,.036),(.58,.03),(.6,.036)],'2c8a35',x,0,z,10)
    turn('Beer label',[(.08,.085),(.24,.085)],'f1c93e',x,0,z,10)
    turn('Beer cap',[(.59,.04),(.62,.04),(.622,.004)],'e8e4da',x,0,z,8)
export('squid-beer',51)

begin('Squid plate')
turn('Plate',[(0,.34),(.03,.4),(.024,.33),(.012,.3),(.011,.004)],'fbfaf5',n=24,sz=.72)
slab('Mantle',[(-.3,0),(-.16,.1),(.08,.075),(.1,0),(.08,-.075),(-.16,-.1)],.02,.06,'f0a7b4')
slab('Fin',[(-.33,0),(-.2,.15),(-.12,0),(-.2,-.15)],.025,.03,'e88b9f')
box('Cut',-.02,.083,0,.02,.006,.11,'c4566f')
for i in range(5):beam('Tentacle',(.09,.05,-.05+i*.025),(.3,.045,-.11+i*.055),.024,'e88b9f')
export('squid-plate',52)

begin('Squid emblem')
slab('Emblem mantle',[(-.42,0),(-.2,.17),(.14,.13),(.17,0),(.14,-.13),(-.2,-.17)],0,.05,'f0a7b4')
slab('Emblem fin',[(-.46,0),(-.26,.27),(-.12,0),(-.26,-.27)],0,.035,'e88b9f')
for i in range(5):
    y=-.09+i*.045
    beam('Emblem arm',(.15,.02,y),(.34,.02,y*2.1),.035,'e88b9f')
    beam('Emblem arm',(.34,.02,y*2.1),(.5,.02,y*1.5),.03,'e88b9f')
for s in [-1,1]:slab('Emblem eye',[(.08+.03*cos(-i*pi/4),s*.07+.03*sin(-i*pi/4)) for i in range(8)],.05,.012,'2b0a0c')
bpy.context.view_layer.update()
for o in group.objects:
    o.data.transform(o.matrix_basis);o.matrix_basis=Matrix()
    o.data.transform(Matrix.Rotation(pi/2,4,'Z'))
upright(list(group.objects))
export('squid-emblem',53)

# Bright backstage opening and the audience door. Both face +Z.
begin('Backstage door')
box('Opening frame',0,1.06,0,1.16,2.12,.1,'2b0a0c')
box('Opening',0,1.03,.045,.98,2.02,.03,'glow_f2f2f2')
box('Opening shade',0,.4,.066,.98,.76,.01,'9a9a9e')
box('Opening shade',0,.14,.075,.98,.26,.01,'4b4b50')
box('Curtain rail',0,2.14,.1,1.3,.05,.05,steel)
for i in range(4):box('Curtain fold',.38+i*.085,1.06,.12+.03*(i%2),.08,2.08,.05,'6d0f16' if i%2 else '8d141c')
export('squid-backdoor',54)
begin('Sound door')
box('Sound frame',0,1.2,0,2.1,2.4,.1,'2a1012')
for s in [-1,1]:
    box('Sound leaf',s*.48,1.16,.06,.94,2.28,.07,'3d3d42')
    for i in range(3):
        for j in range(6):box('Quilt stud',s*.48+(i-1)*.27,.28+j*.36,.1,.05,.05,.02,'8a8a90')
    beam('Push bar',(s*.12,1.02,.17),(s*.84,1.02,.17),.05,steel)
    for u in [.14,.82]:beam('Bar mount',(s*u,1.02,.1),(s*u,1.02,.17),.04,steel)
    box('Porthole rim',s*.48,1.76,.1,.36,.36,.02,steel);box('Porthole',s*.48,1.76,.112,.28,.28,.01,'glow_ffdf9e')
export('squid-door',57)

begin('Wall vent')
box('Vent frame',0,0,.03,2.9,.42,.06,'1f1f22')
for i in range(5):box('Vent blade',0,-.14+i*.07,.066,2.74,.022,.03,'55555b')
export('squid-vent',61)
save('squid')
