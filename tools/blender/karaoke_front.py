"""Karaoke house at the north end of the north street: a narrow three-storey front with
a leaning microphone, lit private rooms behind the glass and a chequered entrance.
The street is on +Z, the wall line is z=0, the plot is 4.6 wide.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/karaoke_front.py"""
from pathlib import Path
from random import Random
from mathutils import Matrix
exec((Path(__file__).parent/'shopkit.py').read_text(encoding='utf-8'))
night,night2,pink,teal='2b2450','3d3370','e8468c','2aa39a'
W=2.3
begin('Karaoke house')
door=(-1.15,.55,0,2.5);hatch=(1.0,2.0,.85,2.3)
low=(-1.95,.35,3.55,5.05);high=(-1.95,.35,6.15,7.65)
shell(W,8.3,night,[(*door,'glow_ffb8d8'),(*hatch,'glow_ffe0a8'),(*low,'glow_c79aff'),(*high,'glow_7fd8e8')],back=1.15,sides='4a4460')
block('Footing',-W,-1.15,0,.3,0,.05,'1a1830');block('Footing',.55,W,0,.3,0,.05,'1a1830')
# Entrance: black and sea-green chequers inside, as on the floor of the room.
for i in range(4):
    for j in range(3):block('Check',-1.15+i*.425,-1.15+(i+1)*.425,.05,.062,-1.12+j*.375,-1.12+(j+1)*.375,'14161c' if (i+j)%2 else '2f7f7c')
block('Counter',-.95,.35,.05,1.0,-1.1,-.72,'7a3f26');block('Counter top',-1.0,.4,1.0,1.06,-1.12,-.66,'f0d9a8')
for i in range(4):post('Bell and cups',-.75+i*.3,1.06,1.2,-.88,.05,('e8b23a','d8304a','4fbf5a','f4f0ea')[i],8)
for i in range(5):box('Key tag',-.8+i*.26,1.75,-1.08,.16,.26,.03,('glow_ff9ac8','glow_9ae8ff')[i%2])
for x in (door[0]+.04,door[1]-.04):box('Jamb',x,1.25,-.03,.1,2.5,.2,'c9ccd8')
for s in (-1,1):
    x=-.3+s*.62;box('Glass leaf rail',x,2.38,-.06,.42,.1,.05,'c9ccd8');box('Glass leaf rail',x,.09,-.06,.42,.1,.05,'c9ccd8');box('Leaf stile',x-s*.2,1.22,-.06,.05,2.3,.05,'c9ccd8');box('Pull',x-s*.12,1.2,-.0,.035,.6,.05,gold)
# Menu board window on the right with drinks on its ledge.
glaze(*hatch,1,2,'c9ccd8');box('Ledge',1.5,.83,.12,1.16,.07,.28,'f0d9a8')
for i in range(4):post('Drink',1.14+i*.24,.87,1.09,.12,.055,('d8304a','4fbf5a','e8a03a','58b8ff')[i],9,.07);beam('Straw',(1.14+i*.24,1.0,.12),(1.19+i*.24,1.24,.1),.018,'f4f0ea')
for i in range(3):box('Price card',1.5,1.3+i*.3,-.62,.8,.2,.03,('fff6e0','ffd9e8','dff6f4')[i])
# Lit rooms upstairs: sofa, table, screen and people singing in the window.
def room(y,sofa,screen,skin):
    block('Room floor',-1.95,.35,y,y+.05,-1.12,-.02,'2f2a4c');block('Sofa',-1.85,-.55,y+.05,y+.36,-1.08,-.6,sofa);block('Sofa back',-1.85,-.55,y+.36,y+.7,-1.1,-.94,sofa)
    block('Low table',-1.45,-.75,y+.05,y+.26,-.5,-.18,'8d83b0');box('Set',.02,y+.86,-1.05,.5,.36,.04,black);box('Picture',.02,y+.86,-1.02,.44,.3,.02,screen)
    x=-.22;post('Singer',x,y+.05,y+.62,-.55,.17,skin,10,.12);dome('Head',x,y+.72,-.55,.17,.16,'fffdf6',10,3);dome('Chin',x,y+.72,-.55,.17,.12,'fffdf6',10,3,True)
    for s in (-1,1):front('Ear',[(x+s*.1-.06,y+.82),(x+s*.1+.06,y+.82),(x+s*.13,y+.99)],-.58,-.52,'fffdf6')
    beam('Arm',(x+.12,y+.48,-.5),(x+.2,y+.62,-.4),.055,skin);beam('Mic',(x+.19,y+.58,-.39),(x+.12,y+.72,-.38),.05,black)
room(low[2],'8a2230','glow_9af2d8','e8b23a');room(high[2],'2f5f9a','glow_ffd46a','d8304a')
for q in (low,high):
    glaze(*q,3,1,'c9ccd8',.0,.08);box('Sill',-.8,q[2]-.06,.08,2.5,.1,.26,'c9ccd8')
    block('Neon tube',-2.05,.45,q[3]+.12,q[3]+.17,.03,.08,'glow_ff7ac0' if q is low else 'glow_6ae8f0')
# Ribbon of five music lines climbing the front, with round notes on it.
def wave(t):return -2.1+4.2*t,3.0+.22*sin(t*5.2)
for k in range(5):
    pts=[wave(i/14) for i in range(15)]
    for a,b in zip(pts,pts[1:]):beam('Stave',(a[0],a[1]-.16+k*.08,.06),(b[0],b[1]-.16+k*.08,.06),.022,'glow_ffe9b0')
for i,(t,h) in enumerate(((.08,.02),(.24,.1),(.4,-.06),(.56,.06),(.74,.12),(.9,-.02))):
    x,y=wave(t);front('Note',oval(x,y+h,.085,.065,10),.06,.12,pink if i%2 else 'glow_9af2d8');beam('Note stem',(x+.075,y+h,.09),(x+.075,y+h+.36,.09),.026,pink if i%2 else 'glow_9af2d8')
    if i%2:beam('Note flag',(x+.075,y+h+.36,.09),(x+.2,y+h+.24,.09),.04,pink)
# Chequered canopy over the door.
side('Canopy',[(0,2.86),(.95,2.72),(.95,2.6),(0,2.6)],-1.5,.9,night2)
for i in range(12):box('Canopy check',-1.4+i*.2,2.66,.96,.2,.12,.03,'14161c' if i%2 else 'glow_7fe0d8')
for i in range(6):dome('Canopy lamp',-1.25+i*.4,2.6,.5,.07,.06,'glow_fff0c0',8,2,True)
# The microphone, taller than two storeys, leaning across the right side.
def rod(name,a,b,r0,r1,color,n=16):
    d=Vector(b)-Vector(a);o=post(name,0,0,d.length,0,r0,color,n,r1)
    q=Vector((d.x,-d.z,d.y)).to_track_quat('Z','Y');o.data.transform(Matrix.Translation((a[0],-a[2],a[1]))@q.to_matrix().to_4x4());return o
a,b=(1.12,3.35,.3),(1.62,6.35,.42)
at=lambda t:tuple(p+(q-p)*t for p,q in zip(a,b))
rod('Mic grip',a,at(.93),.2,.33,'202028');rod('Mic tail',at(-.05),a,.12,.2,'c9ccd8');rod('Mic collar',at(.93),at(1.0),.4,.4,'e8b23a')
rod('Mic light',at(.55),at(.6),.292,.298,'glow_ff7ac0');rod('Mic switch',at(.7),at(.78),.33,.335,'c9ccd8',6)
hx,hy,hz=at(1.13);dome('Mic mesh',hx,hy,hz,.52,.5,'b9bed0',18,5);dome('Mic mesh',hx,hy,hz,.52,.44,'8d93ac',18,4,True)
for i in range(9):
    t=i*tau/18;front('Mesh wire',[(hx+.53*cos(q)*cos(t)-.0,hy+.5*sin(q)) for q in (-.6,0,.6)]+[(hx+.5*cos(q)*cos(t),hy+.47*sin(q)) for q in (.6,0,-.6)],hz+.5*abs(sin(t))-.02,hz+.5*abs(sin(t))+.02,'5c6280')
rod('Mic band',(hx-.0,hy-.05,hz),(hx,hy+.05,hz),.56,.56,'e8b23a',20)
for t in (.2,.8):p=at(t);beam('Mic bracket',(p[0],p[1],0),(p[0],p[1],p[2]),.12,'6d7f86')
# Blade sign towards the school street, and a crown of coloured lamps.
block('Blade',-2.28,-2.06,3.3,7.9,.22,1.02,'fff6e0')
for y in (3.24,7.9):block('Blade cap',-2.32,-2.02,y,y+.1,.16,1.08,pink)
for z in (.18,1.02):block('Blade edge',-2.31,-2.03,3.3,7.9,z,z+.045,pink)
for y in (3.8,5.6,7.4):block('Blade arm',-2.22,-2.12,y,y+.1,0,.24,'6d7f86')
block('Parapet',-W-.06,W+.06,8.05,8.45,-.35,.12,night2);block('Parapet',-W-.06,W+.06,8.05,8.4,-5.8,-5.6,night2)
for s in (-1,1):block('Parapet side',*sorted((s*W,s*(W+.06))),8.05,8.4,-5.8,.1,night2)
for i in range(11):dome('Crown lamp',-2.1+i*.42,8.45,-.1,.09,.12,('glow_ff7ac0','glow_ffe070','glow_6ae8f0')[i%3],8,3)
# Roof plant, side windows and the service pipes.
block('Air unit',-.9,.3,8.3,8.95,-3.4,-2.5,'9aa2a8');post('Fan',-.3,8.95,9.0,-2.95,.34,'5a6268',14);block('Stair head',.7,2.0,8.3,9.9,-5.4,-3.8,'4a4460')
flank(W,(4.3,6.9),'c9ccd8','glow_c79aff',-3.0,1.1,1.0)
for z in (-1.7,-4.4):beam('Pipe',(-W-.06,.1,z),(-W-.06,8.0,z),.09,'6d7f86')
finish('karaoke')
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'karaoke-front.blend'),compress=True)
