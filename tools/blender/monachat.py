"""Monachat lounge: speech bubbles on rails, input-box counter and status blocks.
Blender -b --factory-startup --python tools/blender/monachat.py"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
white,edge,black,steel='f7f7f5','2a2a2c','232325','c4c7cb'

# The long input field as a wedge counter, 6.9 along X. Guests sit on the +Z side.
begin('Input counter')
L=6.9
side=[(-.42,0),(.42,0),(.42,.6),(-.42,.98)]
extrude('Wedge',side,0,L,'e9f3fb')
body=list(group.objects)[-1]
body.data.transform(Matrix.Rotation(-pi/2,4,'Z'))
def outline_edges():
    # Drawn outline of the original becomes a slim black inlay on every arris.
    # After the turn the low side faces +Z and the ridge is at -Z.
    for y,z in [(.6,.42),(.98,-.42),(.02,.42),(.02,-.42)]:beam('Inlay',(-L/2,y,z),(L/2,y,z),.028,edge)
    for x in [-L/2,L/2]:
        beam('Inlay',(x,.02,.42),(x,.6,.42),.028,edge)
        beam('Inlay',(x,.02,-.42),(x,.98,-.42),.028,edge)
        beam('Inlay',(x,.6,.42),(x,.98,-.42),.028,edge)
outline_edges()
box('Caret',-L/2+.34,.8,-.02,.035,.022,.3,edge)
export('monachat-counter',0)

begin('OK key')
box('OK block',0,.36,0,.86,.72,.24,white)
for s in [-1,1]:
    for y in [.01,.71]:beam('OK edge',(-.43,y,s*.12),(.43,y,s*.12),.026,edge)
    for x in [-.43,.43]:beam('OK edge',(x,.01,s*.12),(x,.71,s*.12),.026,edge)
lettering('OK',0,.36,.135,.5,.04,black)
export('monachat-ok',4)

# Return arrow, a bent white ribbon standing on the floor. Faces +Z.
begin('Return arrow')
path=[(.30,.98),(.46,.9),(.52,.72),(.46,.5),(.28,.4),(.0,.38)]
for i in range(len(path)-1):
    a,b=path[i],path[i+1]
    dx,dy=b[0]-a[0],b[1]-a[1]
    n=(dx*dx+dy*dy)**.5
    ox,oy=-dy/n*.075,dx/n*.075
    pts=[(a[0]-ox,a[1]-oy),(b[0]-ox,b[1]-oy),(b[0]+ox,b[1]+oy),(a[0]+ox,a[1]+oy)]
    extrude('Ribbon',pts,0,.1,white)
extrude('Arrow head',[(-.34,.38),(.0,.14),(.0,.62)],0,.1,white)
beam('Arrow edge',(-.34,.38,.052),(0,.62,.052),.022,edge)
beam('Arrow edge',(-.34,.38,.052),(0,.14,.052),.022,edge)
beam('Arrow post',(.28,0,0),(.28,.36,0),.05,steel)
turn('Arrow foot',[(0,.2),(.03,.19),(.032,.004)],steel,.28,0,0,14)
export('monachat-arrow',6)

# A status name block. The game adds the word to the front face.
begin('Status block')
W,H,D=1.18,.44,.46
box('Block',0,H/2,0,W,H,D,white)
for s in [-1,1]:
    for y in [.01,H-.01]:beam('Block edge',(-W/2,y,s*D/2),(W/2,y,s*D/2),.026,edge)
    for x in [-W/2,W/2]:beam('Block edge',(x,.01,s*D/2),(x,H-.01,s*D/2),.026,edge)
for x in [-W/2,W/2]:
    for y in [.01,H-.01]:beam('Block edge',(x,y,-D/2),(x,y,D/2),.026,edge)
turn('String ring',[(0,.035),(.02,.03),(.021,.003)],edge,0,H,0,10)
export('monachat-block',8)

# The broken one: a corner missing, amber glow inside.
begin('Broken block')
slab('Lower half',[(-.59,.23),(.59,.23),(.59,-.23),(-.59,-.23)],0,.24,'8f8f92')
slab('Upper part',[(-.59,.23),(-.05,.23),(.12,.02),(-.1,-.23),(-.59,-.23)],.24,.2,'77777b')
slab('Glow',[(-.02,.2),(.55,.2),(.55,-.2),(.02,-.2),(.14,.02)],.24,.015,'glow_c98316')
for x,z,r in [(.2,.06,.2),(.4,-.05,.7),(.3,.13,1.1)]:
    with Placed(x,.255,z,r):box('Rubble',0,.05,0,.17,.1,.12,'a87a2a')
for x in [-.59,.59]:beam('Block edge',(x,.01,.23),(x,.24,.23),.026,edge)
beam('Block edge',(-.59,.24,.232),(.59,.24,.232),.026,edge)
beam('Block edge',(-.59,.44,.232),(-.05,.44,.232),.026,edge)
export('monachat-broken',10)

begin('Black stool')
turn('Stool ring',[(.012,.25),(.03,.27),(.048,.25),(.03,.23),(.012,.25)],'5a0f12',n=18)
for i in range(3):beam('Stool spoke',(0,.03,0),(.25*sin(i*tau/3),.03,.25*cos(i*tau/3)),.028,'5a0f12')
turn('Stool post',[(.03,.05),(.36,.05)],steel,n=10)
turn('Stool side',[(.35,.28),(.38,.315),(.49,.315)],'1d1d1f',n=20)
for y in [.375,.485]:turn('Stool welt',[(y,.318),(y+.014,.324),(y+.028,.316)],'7a1216',n=20)
turn('Stool top',[(.505,.314),(.53,.28),(.54,.1),(.537,.004)],'3a3a3d',n=20)
export('monachat-stool',12)

# Speech bubble: a thin tilted lens with a beak. Tint comes from the game.
begin('Speech bubble')
lens=[(1.3*cos(i*tau/28),.36*sin(i*tau/28)) for i in range(28)]
verts=[(x,y,0) for x,y in lens]+[(0,0,.07),(0,0,-.07)]
faces=[(i,(i+1)%28,28) for i in range(28)]+[((i+1)%28,i,29) for i in range(28)]
part('Bubble',verts,faces,'glass_ff00ff')
extrude('Beak',[(-.1,-.33),(.02,-.56),(.14,-.33)],0,.05,'glass_ff00ff')
m=bpy.data.materials['glass_ff00ff']
m.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.62
m.surface_render_method='DITHERED'
for i in range(28):
    a,b=lens[i],lens[(i+1)%28]
    beam('Bubble rim',(a[0],a[1],0),(b[0],b[1],0),.022,TINT)
export('monachat-bubble',14)

# Curved ceiling rails, seen from below. One hook turns left, one right.
begin('Bubble rails')
def rail(points):
    for a,b in zip(points,points[1:]):beam('Rail',a,b,.06,steel)
def bend(cx,cz,r,a0,a1,n=6):
    return [(cx+r*cos(a0+(a1-a0)*i/n),0,cz+r*sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
rail([(-1.0,0,-4.2)]+bend(-1.45,-3.75,.45,0,pi/2)+[(-4.7,0,-3.3)])
rail([(1.1,0,-4.2)]+bend(1.55,-3.75,.45,pi,pi/2)+[(4.9,0,-3.3)])
for x,z in [(-1.0,-3.95),(-1.6,-3.3),(-3.0,-3.3),(-4.5,-3.3),(1.1,-3.95),(1.7,-3.3),(3.2,-3.3),(4.7,-3.3)]:
    beam('Rail hanger',(x,0,z),(x,.62,z),.03,steel)
export('monachat-rails',18)

# Rainbow bolster on a dark red mat with an ashtray stand.
begin('Rainbow bolster')
slab('Mat',[(-.72,.95),(.72,.95),(.72,-.95),(-.72,-.95)],.0,.03,'3a1420')
hues=['3b2a72','5a2f86','2f5f8c','2f7a55','8c7a26','a34f1f','a01534','6d0f2a']
n=len(hues)
for i,c in enumerate(hues):
    z0,z1=-.66+i*1.32/n,-.66+(i+1)*1.32/n
    arch=[(-.46,0)]+[(.46,0)]+[(.46*cos(j*pi/10),.34+.42*sin(j*pi/10)) for j in range(0,11)]
    extrude('Bolster',arch,(z0+z1)/2,z1-z0,c)
for s in [-1,1]:extrude('Bolster cap',[(-.38,.05),(.38,.05)]+[(.38*cos(j*pi/10),.34+.34*sin(j*pi/10)) for j in range(11)],s*.67,.03,'26121c')
turn('Ash stand',[(.0,.16),(.03,.15),(.05,.05),(.6,.045),(.64,.13),(.72,.15),(.7,.1),(.66,.004)],'77777c',-.55,0,-.78,14)
export('monachat-bolster',24)

# Wall screen: portrait of a cat drawn in relief beside a colour strip. Faces +Z.
begin('Wall screen')
box('Screen frame',0,0,.03,2.0,1.5,.06,'101012')
box('Screen sheet',-.14,.08,.066,1.64,1.24,.012,'glow_fbfbf8')
for i,(a,b) in enumerate([('ffe95a','ef7ae0'),('b7dc2e','e0482c'),('38d4e6','8a5be8'),('3a86d8','3a4a66')]):
    box('Swatch',.79,.545-i*.31,.066,.13,.3,.012,'glow_'+a);box('Swatch',.92,.545-i*.31,.066,.13,.3,.012,'glow_'+b)
face=[(-.46,-.34),(-.42,.18),(-.4,.42),(-.24,.27),(.0,.27),(.16,.42),(.18,.18),(.22,-.34)]
for a,b in zip(face,face[1:]):beam('Cat line',(a[0],a[1]+.12,.08),(b[0],b[1]+.12,.08),.024,edge)
for x in [-.25,.0]:turn('Cat eye',[(0,.03),(.01,.026),(.011,.003)],edge,n=10);upright([list(group.objects)[-1]],x,.22,.075)
for a,b in [((-.16,.13),(-.12,.2)),((-.12,.2),(-.08,.13)),((-.08,.13),(-.16,.13))]:beam('Cat nose',(a[0],a[1]+.0,.08),(b[0],b[1]+.0,.08),.02,edge)
beam('Cat leg',(-.12,-.22,.08),(-.12,-.02,.08),.022,edge)
for i in range(5):box('Caption',-.3+i*.09,-.39,.075,.06,.05,.006,edge)
box('Tray',0,-.83,.16,2.0,.05,.3,'2b2b2e')
box('Tray light',0,-.79,.2,1.8,.02,.12,'glow_f4f4f0')
export('monachat-screen',28)

# Yellow cursor and the small dark block it is pointing at.
begin('Cursor')
extrude('Pointer',[(0,.62),(.05,.24),(.16,.34),(.36,.36)],0,.05,'glow_f2ee3a')
beam('Pointer pin',(.12,0,0),(.12,.33,0),.02,steel)
box('Reload block',0,.09,.0,.62,.18,.42,'55555a')
box('Reload face',0,.184,0,.54,.008,.34,'77777d')
export('monachat-cursor',31)

# Chalk drawing on the dark wall: sun and three cats. Our own figures. Faces +Z.
begin('Chalk drawing')
chalk='0c0c0e'
def line(pts,close=False,t=.03):
    for a,b in zip(pts,pts[1:]+([pts[0]] if close else [])):beam('Line',(a[0],a[1],.02),(b[0],b[1],.02),t,chalk)
line([(.28*cos(i*tau/12),1.36+.22*sin(i*tau/12)) for i in range(12)],True)
for i in range(9):
    a=i*tau/9+.2
    line([(.38*cos(a),1.36+.32*sin(a)),(.55*cos(a),1.36+.47*sin(a))])
def cat(x,y,s,arm):
    line([(x+s*u,y+s*v) for u,v in [(-.3,-.55),(-.36,0),(-.33,.38),(-.17,.2),(.13,.2),(.3,.38),(.33,0),(.28,-.55)]])
    for u in [-.14,.13]:line([(x+s*u-.02,y+s*.05),(x+s*u+.02,y+s*.05)],t=.05)
    line([(x-.05*s,y-.08*s),(x,y-.02*s),(x+.05*s,y-.08*s)])
    line([(x+s*.3*arm,y-.15*s),(x+s*.62*arm,y+.25*s)])
cat(-.78,.62,.75,-1);cat(.02,.5,.9,1);cat(.88,.66,.7,1)
# A row of narrow houses below.
for x,w,h in [(-1.0,.62,.7),(-.3,.7,.95),(.5,.8,.62),(1.18,.5,.86)]:
    y=-1.35
    line([(x-w/2,y),(x-w/2,y+h),(x,y+h+.2),(x+w/2,y+h),(x+w/2,y)])
    line([(x-.12,y),(x-.12,y+.3),(x+.12,y+.3),(x+.12,y)])
    for u in [-.17,.17]:line([(x+u-.07,y+h-.2),(x+u+.07,y+h-.2),(x+u+.07,y+h-.05),(x+u-.07,y+h-.05)],True,.022)
line([(-1.5,-1.35),(1.6,-1.35)])
export('monachat-chalk',34)

begin('House logo')
lettering('もなちゃと',.025,-.025,.03,1.15,.03,'glow_e4e4e6',.22,1.02)
lettering('もなちゃと',0,0,.06,1.15,.05,'glow_c3c4c8',.22,1.02)
export('monachat-logo',36)

# Loft ladder in a white alcove, leading to the attic. Faces +Z.
begin('Loft ladder')
box('Hatch frame',0,3.3,.32,1.24,.1,.82,'b9babd')
box('Hatch dark',0,3.36,.32,1.06,.06,.66,'3a2d26')
for s in [-1,1]:
    beam('Ladder side',(s*.36,0,.62),(s*.36,3.4,.16),.075,'c79a63')
    box('Ladder shoe',s*.36,.03,.62,.12,.06,.14,black)
for i in range(9):
    t=(i+.6)/9.4
    box('Ladder rung',0,3.4*t,.62-.46*t,.7,.05,.11,'dcb37c')
export('monachat-ladder',38)
save('monachat')
