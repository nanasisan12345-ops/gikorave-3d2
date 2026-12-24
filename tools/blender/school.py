"""School rooms: classroom, international class, PC room, corridor and gymnasium.
Blender -b --factory-startup --python tools/blender/school.py"""
from pathlib import Path
exec((Path(__file__).parent/'barware.py').read_text(encoding='utf-8'))
pipe,pipe2,foot,wood,wood2='f1f0ea','c9c8c0','4a4440','c9824f','9c5d33'
silver,silver2='d4d1cc','a5a19b'

def frame_board(name,W,H,face,edge,tray,lip):
    begin(name)
    box('Frame',0,0,.04,W+.26,H+.26,.08,edge);box('Frame lip',0,0,.083,W+.1,H+.1,.008,lip)
    box('Face',0,0,.09,W,H,.01,face)
    box('Tray',0,-H/2-.16,.17,W+.36,.05,.26,tray);box('Tray lip',0,-H/2-.12,.295,W+.36,.07,.014,lip)

frame_board('Classroom blackboard',8.6,2.35,'06690b','glow_c9c8c2','glow_d8d7d0','glow_a9a8a2')
for i,c in enumerate(['ffffff','ffffff','ffe27a','f59ab0','9ed0f5']):beam('Chalk',(1.2+i*.2,-1.3,.17),(1.33+i*.2,-1.3,.18),.03,c)
for x in (-2.6,2.9):
    box('Eraser',x,-1.275,.17,.3,.06,.12,'2d5aa0');box('Eraser felt',x,-1.3,.17,.3,.02,.12,'e4e0d4')
box('Pointer',-1.1,-1.3,.2,1.1,.022,.022,'d9b27a')
export('school-blackboard',0)

frame_board('Classroom whiteboard',7,1.75,'glow_f3f4f4','glow_c9c8c2','glow_d8d7d0','glow_a9a8a2')
for i,c in enumerate(['1b1b1e','1414e0','d30a0e']):
    beam('Marker',(1.4+i*.3,-.985,.18),(1.6+i*.3,-.985,.18),.036,'f4f4f2');beam('Marker cap',(1.6+i*.3,-.985,.18),(1.66+i*.3,-.985,.18),.04,c)
box('Eraser',-1.6,-.97,.18,.28,.06,.12,'2f3036')
export('school-whiteboard',10)

# Pupil's desk: 1.0 x .7 top on white tube, with a book shelf.
begin('Pupil desk')
W,D,H=1.02,.72,.78
box('Top',0,H-.03,0,W,.06,D,TINT);box('Top band',0,H-.062,0,W+.012,.022,D+.012,'7d6a58')
for sx in (-1,1):
    for sz in (-1,1):
        beam('Leg',(sx*(W/2-.08),.03,sz*(D/2-.08)),(sx*(W/2-.08),H-.07,sz*(D/2-.08)),.055,pipe)
        box('Foot',sx*(W/2-.08),.035,sz*(D/2-.08),.075,.07,.075,foot)
    beam('Side rail',(sx*(W/2-.08),.2,-D/2+.08),(sx*(W/2-.08),.2,D/2-.08),.045,pipe2)
    beam('Shelf rail',(sx*(W/2-.08),H-.23,-D/2+.08),(sx*(W/2-.08),H-.23,D/2-.08),.04,pipe)
beam('Back rail',(-W/2+.08,.2,-D/2+.08),(W/2-.08,.2,-D/2+.08),.045,pipe2)
box('Shelf',0,H-.22,-.02,W-.2,.025,D-.2,'dcd9cf');box('Shelf back',0,H-.15,-D/2+.1,W-.2,.14,.02,'c5c1b6')
beam('Bag hook',(W/2-.06,H-.28,.08),(W/2+.03,H-.3,.08),.022,silver2)
export('school-desk',18)

begin('Pupil chair')
S=.46
box('Seat',0,S,0,.6,.045,.54,wood);box('Seat light',0,S+.024,.02,.5,.004,.4,'d8955f')
for sx in (-1,1):
    x=sx*.27
    beam('Front leg',(x,.03,.23),(x,S-.02,.23),.05,pipe);beam('Back leg',(x,.03,-.27),(x,S-.02,-.22),.05,pipe)
    beam('Back post',(x,S-.02,-.24),(x,.98,-.34),.05,pipe);beam('Seat rail',(x,S-.04,-.24),(x,S-.04,.25),.05,pipe)
    beam('Stretcher',(x,.17,-.25),(x,.17,.23),.04,pipe2)
    for z in (.23,-.27):box('Foot',x,.035,z,.07,.07,.07,foot)
beam('Top rail',(-.27,.98,-.34),(.27,.98,-.34),.05,pipe);beam('Cross rail',(-.27,.17,-.03),(.27,.17,-.03),.04,pipe2)
before=set(group.objects)
box('Back rest',0,0,0,.5,.27,.035,wood);box('Back light',0,.02,.02,.42,.15,.004,'d8955f')
bpy.context.view_layer.update()
for o in [o for o in group.objects if o not in before]:o.data.transform(Matrix.Translation((0,.3,.8))@Matrix.Rotation(-.18,4,'X'))
export('school-chair',20)

begin('Teacher desk')
box('Body',0,.44,-.04,1.5,.86,.62,'b9763f');box('Panel',0,.46,.275,1.34,.66,.02,'cf8d52');box('Plinth',0,.04,-.02,1.54,.08,.68,'6e4425')
box('Top',0,.9,0,1.66,.07,.8,'dba066');box('Top edge',0,.86,0,1.68,.03,.82,'7d4c28')
box('Register',.45,.95,.08,.34,.03,.24,'1c1c22');box('Register label',.45,.967,.08,.2,.004,.08,'f7f4e8')
for i,c in enumerate(['d64b3c','3f78c0','f0c040']):box('Book',-.5+i*.02,.955+i*.045,.02,.36-.03*i,.042,.27,c)
export('school-lectern',22)

begin('Globe')
turn('Foot',[(0,.17),(.03,.17),(.05,.05),(.1,.03)],'6e4425',n=18)
n=18;R=.2
prof=[(.34+R*sin(t*pi/10-pi/2),max(.004,R*cos(t*pi/10-pi/2))) for t in range(11)]
turn('Sea',prof,'2f86d2',n=n)
def patch(lat0,lat1,lon0,lon1,c):
    pts=[]
    for la,lo in [(lat0,lon0),(lat0,lon1),(lat1,lon1),(lat1,lon0)]:pts.append((1.012*R*cos(la)*sin(lo),.34+1.012*R*sin(la),1.012*R*cos(la)*cos(lo)))
    part('Land',pts,[(0,1,2,3)],c)
for la,lo,a,b in [(.3,-.5,.5,.5),(.7,.1,.4,.7),(-.2,.1,.5,.4),(-.55,.9,.3,.4),(.5,2.2,.5,.7),(-.4,2.6,.5,.4),(.2,1.1,.4,.4),(.6,-1.6,.4,.5)]:patch(la-a/2,la+a/2,lo-b/2,lo+b/2,'56a84a')
for t in range(12):
    a,b=-pi/2+t*pi/12,-pi/2+(t+1)*pi/12
    beam('Meridian',(.235*cos(a),.34+.235*sin(a),0),(.235*cos(b),.34+.235*sin(b),0),.022,'d9b04a')
export('school-globe',24)

# Double sliding door 2.1 x 2.45 in a steel track. Blue-lit panes.
def bluepane(x,y,z,w,h,n=6):
    for i in range(n):
        f=i/(n-1);c='glow_%02x%02x%02x'%tuple(round(p+(q-p)*f) for p,q in zip((92,86,232),(214,218,255)))
        part('Pane',[(x-w/2+w*i/n,y-h/2,z),(x-w/2+w*(i+1)/n,y-h/2,z),(x-w/2+w*(i+1)/n,y+h/2,z),(x-w/2+w*i/n,y+h/2,z)],[(0,1,2,3)],c)
begin('Classroom door')
for s in (-1,1):box('Jamb',s*1.13,1.28,.05,.1,2.56,.1,'8c8a80')
box('Head',0,2.53,.06,2.36,.12,.12,'8c8a80');box('Rail',0,.015,.08,2.3,.03,.14,'77756c')
for s,z in ((-1,.045),(1,.085)):
    box('Leaf',s*.54,1.24,z,1.12,2.44,.035,'glow_f1efe2');box('Leaf foot',s*.54,.2,z+.019,1.06,.3,.004,'glow_dbd9c9')
    box('Pane frame',s*.54,1.72,z+.019,.74,.74,.012,'5a5a58');bluepane(s*.54,1.72,z+.028,.68,.68)
    box('Pull',s*.94,1.12,z+.02,.09,.26,.01,'8d7c34');box('Pull recess',s*.94,1.12,z+.027,.05,.2,.004,'3a3216')
box('Meeting stile',.0,1.24,.105,.05,2.44,.008,'glow_c4c2b2')
export('school-door',27)

begin('Classroom window')
W,H=2.5,1.75
box('Recess',0,0,.02,W+.2,H+.2,.04,'5b5b60')
for s in (-1,1):
    bluepane(s*W/4,0,.045,W/2-.05,H-.04,7)
    for a,b,w,h in ((0,H/2-.03,W/2,.06),(0,-H/2+.03,W/2,.06),(-W/4+.03,0,.06,H),(W/4-.03,0,.06,H)):box('Sash',s*W/4+a,b,.065+.02*s,w,h,.045,'8d8f96')
box('Crescent lock',0,-.05,.115,.05,.16,.04,'e2e3e6')
box('Sill',0,-H/2-.12,.12,W+.34,.07,.24,'d7d5cd')
for s in (-1,1):box('Reveal',s*(W/2+.1),0,.07,.05,H+.2,.14,'d7d5cd')
box('Reveal',0,H/2+.1,.07,W+.25,.05,.14,'d7d5cd')
export('school-window',31)

begin('Rainbow flowerpot')
n=14
for i,c in enumerate(['e81e1e','f58a12','f7e01c','35c43a','1fa8e8','2c43e0','9a2ae0']*2):
    a,b=i*tau/n,(i+1)*tau/n
    part('Pot',[(.13*sin(a),0,.13*cos(a)),(.13*sin(b),0,.13*cos(b)),(.15*sin(b),.34,.15*cos(b)),(.15*sin(a),.34,.15*cos(a))],[(0,1,2,3)],c)
turn('Rim',[(.32,.16),(.35,.16),(.352,.13),(.33,.004)],'5a3a22',n=14)
beam('Stem',(0,.32,0),(.02,.62,.01),.028,'3f8f3a')
for s in (-1,1):part('Leaf',[(0,.38,0),(s*.14,.5,.05),(s*.2,.5,.0),(s*.1,.4,-.03)],[(0,1,2,3),(3,2,1,0)],'55b04a')
for i in range(8):
    a=i*tau/8
    o=set(group.objects);turn('Petal',[(0,.03),(.012,.052),(.03,.04),(.036,.004)],'ffd6ea' if i%2 else 'ffffff',n=8);upright([q for q in group.objects if q not in o],.02+.092*sin(a),.68+.092*cos(a),.0)
o=set(group.objects);turn('Eye',[(0,.05),(.05,.045),(.06,.004)],'f6c21c',n=10);upright([q for q in group.objects if q not in o],.02,.68,.0)
export('school-flower',34)

# Cream computer desk 1.25 wide, user on +Z. Flat screen, keyboard and mouse.
begin('Computer desk')
W,D,H=1.26,.78,.78
box('Top',0,H-.03,0,W,.06,D,'fbf6c4');box('Top edge',0,H-.03,0,W+.01,.03,D+.01,'c9c284')
for sx in (-1,1):
    for sz in (-1,1):beam('Leg',(sx*(W/2-.06),0,sz*(D/2-.06)),(sx*(W/2-.06),H-.06,sz*(D/2-.06)),.06,'8f9094')
    beam('Side rail',(sx*(W/2-.06),.12,-D/2+.06),(sx*(W/2-.06),.12,D/2-.06),.05,'8f9094')
box('Modesty panel',0,.5,-D/2+.07,W-.16,.46,.03,'f2ecb4');box('Drawer unit',W/2-.24,.55,.02,.34,.4,D-.18,'f6f0ba')
for y in (.66,.48):box('Drawer line',W/2-.24,y,D/2-.066,.3,.012,.006,'a59e64');box('Drawer pull',W/2-.24,y-.06,D/2-.062,.12,.02,.016,'8f9094')
box('Screen foot',-.02,H+.015,-.16,.34,.03,.22,'e9e4c0');box('Screen neck',-.02,H+.09,-.2,.1,.16,.05,'d8d2a8')
box('Screen case',-.02,H+.36,-.16,.66,.5,.07,'f6f1cf');box('Screen bezel',-.02,H+.375,-.122,.58,.41,.01,'b9b48e');box('Screen',-.02,H+.375,-.115,.53,.36,.008,'glow_f2f6ff')
box('Desktop',-.02,H+.375,-.109,.5,.33,.004,'glow_2f62d8');box('Window',.03,H+.39,-.105,.3,.2,.004,'glow_f4f6ff');box('Window bar',.03,H+.475,-.102,.3,.03,.004,'glow_f0a020');box('Task bar',-.02,H+.22,-.104,.5,.025,.004,'glow_c9ccd6')
for i in range(3):box('Icon',-.22,H+.5-i*.07,-.104,.035,.035,.004,'glow_ffe66b')
box('Power lamp',.27,H+.145,-.12,.02,.012,.006,'glow_54ff6a')
box('Keyboard',-.06,H+.018,.17,.56,.035,.2,'efe9c6')
for j in range(4):box('Key row',-.06,H+.038,.1+j*.045,.52,.008,.034,'ffffff' if j%2 else 'f4f0dc')
box('Mouse',.36,H+.02,.17,.09,.04,.13,'2f3036');box('Mouse mat',.36,H+.002,.16,.26,.006,.24,'3f78c0');beam('Mouse cord',(.36,H+.02,.1),(.24,H+.015,-.12),.014,'2f3036')
export('school-computer',37)

begin('Round pipe stool')
for sx in (-1,1):
    for sz in (-1,1):
        beam('Leg',(sx*.25,.03,sz*.25),(sx*.17,.46,sz*.17),.05,'9a9ba0');box('Foot',sx*.25,.03,sz*.25,.07,.06,.07,'2b2b2e')
turn('Ring',[(.2,.29),(.235,.29),(.236,.25),(.2,.25)],'8a8b90',n=18)
turn('Seat',[(.44,.29),(.45,.31),(.52,.31),(.54,.28),(.545,.004)],'c9cacd',n=22);turn('Seat edge',[(.445,.312),(.465,.316),(.47,.3)],'6f7075',n=22);turn('Seat light',[(.546,.2),(.55,.004)],'e6e7e9',.02,0,.02,18)
export('school-stool',40)

# Wall loudspeaker, leaning into the room, flat top for a plate.
begin('Class loudspeaker')
w=1.25
def wedge(name,x0,x1,y0,y1,z1,z2,c):
    # Taller at the front, so the grille looks down.
    part(name,[(x0,y0,0),(x1,y0,0),(x1,y0,z1),(x0,y0,z1),(x0,y1,0),(x1,y1,0),(x1,y1,z2),(x0,y1,z2)],[(0,1,2,3)[::-1],(4,7,6,5),(3,2,6,7),(0,3,7,4),(1,5,6,2),(0,4,5,1)],c)
wedge('Cabinet',-w/2,w/2,-.38,.38,.36,.62,'2a2a2d');box('Top',0,.39,.31,w+.02,.03,.64,'55565b')
for i in range(5):
    y=-.27+i*.135;z=.36+.26*(y+.38)/.76+.008
    for j in range(12):part('Grille',[(-.55+j*.1-.028,y-.03,z-.01),(-.55+j*.1+.028,y-.03,z-.01),(-.55+j*.1+.028,y+.03,z+.011),(-.55+j*.1-.028,y+.03,z+.011)],[(0,1,2,3)],'6a6b71')
box('Badge',.42,-.34,.385,.24,.05,.012,'d9dadd')
export('school-speaker',43)

# School shop: opening 2.9 x 2.1 from y=0, counter with stock behind it.
begin('School shop')
W,H,D=2.9,2.15,1.35
box('Back',0,H/2,-D,W+.1,H+.1,.04,'d9d6c4')
for s in (-1,1):box('Side',s*(W/2+.03),H/2,-D/2,.06,H,D,'c9c5b0')
box('Head',0,H+.03,-D/2,W+.1,.06,D,'bdb9a4');box('Floor',0,-.01,-D/2,W,.02,D,'8f8a78');box('Lamp',0,H-.02,-D/2,2,.03,.16,'glow_fff4d8')
box('Counter front',-.35,.42,-.05,W-.7,.84,.08,'d8d7a2');box('Counter band',-.35,.72,-.004,W-.7,.12,.02,'8d6a10');box('Counter top',-.35,.88,-.12,W-.7,.07,.5,'a87c18')
for x in (W/2-.7,):box('Post',x,H/2,-.02,.09,H,.09,'8d6a10')
for y in (.62,1.08,1.54):box('Shelf',0,y,-D+.24,W-.06,.04,.42,'b9b4a0')
for i in range(17):box('Exercise book',.22+i*.066,1.27,-D+.24,.05,.32+.03*(i%3),.26,['d64b3c','3f78c0','f0c040','4fa65a','f4f1e4'][i%5])
for i in range(3):box('Paper stack',-1.2+i*.36,1.13+.02*i,-D+.24,.3,.08+.04*i,.26,['ffffff','cfe8ff','ffe4ee'][i])
for i in range(6):turn('Ink bottle',[(0,.05),(.12,.05),(.14,.028),(.19,.03),(.192,.004)],['2c43e0','e81e1e','1c1c22'][i%3],-1.25+i*.15,1.56,-D+.26,10)
for i in range(4):box('Pencil box',.35+i*.27,1.6+.01*(i%2),-D+.24,.22,.08,.16,['f58a12','35c43a','1fa8e8','e65aa0'][i])
box('Carton',-.95,.76,-D+.24,.5,.24,.34,'c99a62')
# Rolls and juice on the counter.
box('Bread tray',-1.1,.93,-.14,.62,.04,.4,'e9e6da')
for i in range(6):
    o=set(group.objects);turn('Roll',[(0,.07),(.04,.085),(.08,.06),(.1,.004)],['d99a4a','c77f34'][i%2],0,0,0,10,1.15,.9);move([q for q in group.objects if q not in o],-1.3+(i%3)*.2,.95,-.23+(i//3)*.18)
for i in range(4):box('Juice carton',-.55+i*.13,1.0,-.2,.095,.17,.095,['f58a12','fff3c1','e65aa0','7a4a2a'][i]);box('Juice top',-.55+i*.13,1.095,-.2,.095,.02,.05,'ffffff')
box('Till',.38,1.0,-.18,.38,.18,.3,'3a3c44');box('Till display',.38,1.14,-.2,.24,.1,.04,'26282d');box('Till digits',.38,1.14,-.177,.18,.05,.004,'glow_5fe08a')
for i in range(6):box('Till key',.27+(i%3)*.07,1.096,-.13+(i//3)*.07,.05,.012,.05,'f2f2ee')
for y in (0,H):
    if y:box('Trim',0,y+.04,.03,W+.24,.12,.1,'8d6a10')
for s in (-1,1):box('Trim',s*(W/2+.06),H/2,.03,.12,H,.1,'8d6a10')
export('school-shop',46)

# Shoe lockers, 2.6 wide.
begin('Shoe lockers')
W,H,D=2.7,1.35,.46
box('Case',0,H/2,D/2,W,H,D,'a9b7b2');box('Cap',0,H+.02,D/2,W+.05,.05,D+.04,'8a5a34');box('Plinth',0,.05,D/2+.01,W+.02,.1,D,'4c5450')
for i in range(6):
    for j in range(4):
        x,y=-W/2+.225+i*.45,.25+j*.29
        if (i*3+j*5)%7==0:
            box('Open locker',x,y,D+.004,.41,.25,.01,'39433f');box('Indoor shoes',x-.06,y-.08,D-.02,.1,.07,.1,'f6f4ec');box('Indoor shoes',x+.08,y-.08,D-.02,.1,.07,.1,'f6f4ec');continue
        box('Door',x,y,D+.012,.42,.26,.022,'d9e3df' if (i+j)%2 else 'cbd8d3')
        box('Name card',x-.08,y+.07,D+.026,.16,.05,.006,'fffdf2');box('Catch',x+.15,y,D+.03,.03,.09,.014,'6f7a76')
export('school-shoes',50)

begin('Fire point')
box('Cabinet',0,.72,.12,.86,1.44,.24,'c41a16');box('Door',0,.62,.245,.74,1.1,.014,'dd2a24');box('Pull',.28,.66,.26,.08,.16,.02,'e9e9e9')
box('Vent',0,1.3,.245,.74,.12,.012,'8f0f0c')
o=set(group.objects);turn('Lamp',[(0,.1),(.06,.1),(.12,.07),(.14,.004)],'glow_ff3a2a',n=14);upright([q for q in group.objects if q not in o],-.2,1.58,.03)
o=set(group.objects);turn('Alarm',[(0,.1),(.03,.1),(.035,.05),(.05,.05),(.051,.004)],'c41a16',n=14);upright([q for q in group.objects if q not in o],.18,1.58,.03)
box('Plate',0,1.58,.015,.86,.3,.03,'f3efe4')
turn('Extinguisher',[(0,.1),(.03,.115),(.44,.115),(.52,.06),(.58,.04),(.582,.004)],'d6201b',.66,0,.18,14);turn('Extinguisher label',[(.16,.117),(.32,.117)],'f7f4ea',.66,0,.18,14);beam('Hose',(.66,.56,.18),(.8,.34,.22),.03,'1c1c20');box('Valve',.66,.62,.18,.12,.05,.05,'2b2b2e')
export('school-hydrant',54)

# ------------------------------------------------------------------ gymnasium
# End wall 17 wide with three openings: store, stage, broadcasting room.
# The front face is at z=0. The stage deck is .6 high and juts .3 forward.
begin('Gym stage')
brown,brown2,trim='8a4a22','74390f','5c2a12'
def wallpart(x0,x1,y0,y1,c=brown):box('Wall',(x0+x1)/2,(y0+y1)/2,-.09,x1-x0,y1-y0,.18,c)
for a,b,y0,y1 in ((-8.5,-7.9,0,7),(-7.9,-5.2,2.55,7),(-5.2,-4.5,0,7),(-4.5,4.5,4.35,7),(4.5,5.2,0,7),(5.2,7.9,2.55,7),(7.9,8.5,0,7)):wallpart(a,b,y0,y1)
for x in (-8.2,-4.85,4.85,8.2):
    for y in range(7):box('Board line',x,.5+y*1,.003,.6,.02,.006,brown2)
for y in range(3):box('Board line',0,4.95+y*.7,.003,9,.02,.006,brown2)
for cx in (-6.55,6.55):
    for y in range(4):box('Board line',cx,3.2+y,.003,2.7,.02,.006,brown2)
    for s in (-1,1):box('Opening trim',cx+s*1.4,1.29,.03,.12,2.62,.12,trim)
    box('Opening trim',cx,2.61,.03,2.92,.12,.12,trim)
# Stage: deck, front panels, steps cut into the front at x=-3.
H,F=.6,.32
NX,NW,ND=-3,1.5,.96
box('Deck',0,H-.03,(-3.8+F-ND)/2,9,.06,3.8+F-ND,'d28a3e')
for a,b in ((-4.5,NX-NW/2),(NX+NW/2,4.5)):
    box('Deck',(a+b)/2,H-.03,F-ND/2,b-a,.06,ND,'d28a3e');box('Front',(a+b)/2,(H-.05)/2,F-.03,b-a,H-.05,.06,'9a5a1e');box('Nosing',(a+b)/2,H-.02,F+.005,b-a,.06,.03,trim)
    n=max(1,round((b-a)/1.2))
    for i in range(n):
        x=a+(i+.5)*(b-a)/n;box('Chair store',x,.27,F+.003,(b-a)/n-.08,.4,.008,'b06c28');box('Chair pull',x,.4,F+.012,.2,.03,.014,'e0c07a')
for i in range(8):box('Deck line',-4.5+.56*(2*i+1),H+.001,-1.9,.012,.003,3.4,'a9672a')
for s in (NX-NW/2,NX+NW/2):box('Step side',s,(H-.05)/2,F-ND/2,.05,H-.05,ND,'9a5a1e')
box('Step back',NX,(H-.05)/2,F-ND-.03,NW,H-.05,.06,'9a5a1e')
for i in range(2):box('Step',NX,.1*(i+1)*1.0,F-.16-i*.32,NW,.2*(i+1),.32,'c27c34');box('Step edge',NX,.2*(i+1)+.004,F-.03-i*.32,NW-.04,.012,.05,'f0d24a')
box('Step',NX,.3,F-.8,NW,.6,.32,'c27c34')
# Lining of the stage box and warm sheen on the back curtain.
for i in range(36):
    x=-4.5+(i+.5)*.25;f=1-abs(x)/5.4
    c='%02x%02x%02x'%tuple(round(p+(q-p)*f*(.86 if i%2 else 1)) for p,q in zip((86,40,14),(214,140,44)))
    part('Back curtain',[(x-.125,H,-3.72+.05*(i%2)),(x+.125,H,-3.72+.05*((i+1)%2)),(x+.125,4.6,-3.72+.05*((i+1)%2)),(x-.125,4.6,-3.72+.05*(i%2))],[(0,1,2,3)],c)
for s in (-1,1):
    box('Stage side',s*4.53,2.3,-1.95,.06,4.6,3.7,'6b3614')
    # Drawn maroon curtain with a gold hem.
    for i in range(9):
        x=s*(4.42-i*.13);z=-.32+.07*(i%2)
        a,b=(x-.065,x+.065)
        zz=(z,-.32+.07*((i+1)%2)) if s<0 else (-.32+.07*((i+1)%2),z)
        part('Curtain',[(a,H+.03,zz[0]),(b,H+.03,zz[1]),(b,4.4,zz[1]),(a,4.4,zz[0])],[(0,1,2,3)],['7d1730','631026'][i%2]);part('Curtain hem',[(a,H+.03,zz[0]+.006),(b,H+.03,zz[1]+.006),(b,H+.2,zz[1]+.006),(a,H+.2,zz[0]+.006)],[(0,1,2,3)],'d9a83a')
box('Stage ceiling',0,4.6,-1.9,9,.05,3.8,'2c1a14')
for i in range(30):
    x=-4.5+(i+.5)*.3;part('Pelmet',[(x-.15,3.72+.05*(i%2),.03+.03*(i%2)),(x+.15,3.72+.05*((i+1)%2),.03+.03*((i+1)%2)),(x+.15,4.42,.03),(x-.15,4.42,.03)],[(0,1,2,3)],['7d1730','6a1229'][i%2]);box('Pelmet fringe',x,3.72,.066,.28,.09,.012,'d9a83a')
o=set(group.objects);turn('Crest',[(0,.5),(.03,.5),(.05,.44)],'d9a83a',n=24);turn('Crest field',[(.045,.44),(.05,.004)],'7d1730',n=24);upright([q for q in group.objects if q not in o],0,4.2,.09)
for a,b in (((-.24,-.2),(-.3,.2)),((-.3,.2),(-.1,.08)),((-.1,.08),(.1,.08)),((.1,.08),(.3,.2)),((.3,.2),(.24,-.2)),((.24,-.2),(-.24,-.2))):beam('Crest cat',(a[0],4.2+a[1],.15),(b[0],4.2+b[1],.15),.05,'f6d97a')
for x in (-2.4,0,2.4):box('Stage light',x,4.5,-1.4,1.3,.05,.2,'glow_fff0c0')
# Side rooms: linings, one plain lamp each.
for cx,c,c2 in ((-6.7,'9c9484','837b6c'),(6.7,'8d8f96','777980')):
    box('Room back',cx,1.6,-3.78,3.6,3.2,.04,c);box('Room top',cx,3.2,-1.95,3.6,.04,3.7,'c9c4b6');box('Room lamp',cx,3.15,-1.7,.24,.05,1.8,'glow_fff6e0')
    for s in (-1,1):box('Room side',cx+s*1.78,1.6,-1.95,.04,3.2,3.7,c2)
# Wall loudspeakers either side of the stage.
for s in (-1,1):
    box('Loudspeaker',s*4.85,5.35,.2,.52,1.15,.34,'4a1d24')
    for y,r in ((5.62,.17),(5.16,.19)):
        o=set(group.objects);turn('Cone',[(0,r),(.02,r),(.012,r*.5),(.03,.004)],'2a1014',n=16);upright([q for q in group.objects if q not in o],s*4.85,y,.37)
export('school-gymstage',62)

begin('Speech desk')
box('Column',0,.5,0,.62,1.0,.4,'8a4a22');box('Face',0,.52,.206,.5,.8,.012,'a55c2c');box('Foot',0,.03,0,.8,.06,.56,'5c2a12')
part('Top',[(-.46,1.02,.3),(.46,1.02,.3),(.46,1.16,-.26),(-.46,1.16,-.26),(-.46,.97,.3),(.46,.97,.3),(.46,1.11,-.26),(-.46,1.11,-.26)],[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],'c98242')
o=set(group.objects);turn('Crest',[(0,.13),(.02,.13),(.025,.004)],'d9a83a',n=16);upright([q for q in group.objects if q not in o],0,.68,.212)
beam('Microphone stem',(.12,1.08,.02),(.1,1.42,.1),.022,'2b2b2e');turn('Microphone',[(1.4,.03),(1.43,.042),(1.52,.042),(1.55,.02),(1.552,.004)],'2b2b2e',.1,0,.11,10)
export('school-podium',74)

begin('Mat pile')
for i in range(3):box('Mat',.01*(i%2),.05+i*.1,.012*(i%2),2.6,.094,1.55,['f3f1ea','fbfaf5','f6f4ed'][i]);box('Mat seam',.01*(i%2),.1+i*.1,.012*(i%2),2.61,.012,1.56,'b9b5a8')
for sx in (-1,1):
    for sz in (-.45,.45):box('Strap',sx*1.32,.25,sz,.05,.05,.2,'8d6a3a')
export('school-mats',77)

begin('Vaulting box')
for i in range(5):
    y=.09+i*.17;w,d=1.0-.05*i,.72-.07*i
    part('Tier',[(-w/2,y-.08,d/2),(w/2,y-.08,d/2),(w/2,y-.08,-d/2),(-w/2,y-.08,-d/2),(-w/2+.024,y+.08,d/2-.034),(w/2-.024,y+.08,d/2-.034),(w/2-.024,y+.08,-d/2+.034),(-w/2+.024,y+.08,-d/2+.034)],[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],'d9a45c' if i%2 else 'cd954a');box('Hand hole',0,y,d/2-.012,.24,.05,.012,'4a2f16')
box('Pad',0,.99,0,.8,.12,.42,'f6f2e6');box('Pad band',0,.94,0,.82,.03,.44,'c0392b')
export('school-vault',80)

begin('Ball cage')
for sx in (-1,1):
    for sz in (-1,1):beam('Post',(sx*.5,.08,sz*.36),(sx*.5,.95,sz*.36),.045,'3f78c0');box('Castor',sx*.5,.05,sz*.36,.08,.1,.08,'1c1c20')
for y in (.16,.55,.95):
    for s in (-1,1):beam('Rail',(-.5,y,s*.36),(.5,y,s*.36),.035,'3f78c0');beam('Rail',(s*.5,y,-.36),(s*.5,y,.36),.035,'3f78c0')
box('Base',0,.14,0,1,.03,.72,'2f5c94')
def ball(x,y,z,r,c,l):
    m=[(y+r*sin(t*pi/7-pi/2),max(.004,r*cos(t*pi/7-pi/2))) for t in range(8)]
    turn('Ball',m,c,x,0,z,12)
    if l:turn('Ball line',[(y-.012,r*1.012),(y+.012,r*1.012)],l,x,0,z,12)
for i,(x,z) in enumerate([(-.32,-.17),(.0,-.17),(.32,-.17),(-.32,.17),(0,.17),(.32,.17)]):
    ball(x,.33,z,.16,['e07a2a','f4f1e8','e07a2a'][i%3],['5a2a10','3f78c0','5a2a10'][i%3]);ball(x*.94,.64,z*.95,.16,['f4f1e8','e07a2a','f0c93a'][i%3],['c0392b','5a2a10','2f62d8'][i%3])
for x,z in ((-.17,0),(.18,.03)):ball(x,.92,z,.16,'e07a2a','5a2a10')
export('school-balls',82)

begin('Broadcast desk')
W=2.9
box('Desk',0,.42,0,W,.84,.62,'5d5f66');box('Desk top',0,.86,.02,W+.04,.05,.72,'9a9ca3');box('Knee hole',0,.42,.315,W-.5,.72,.012,'2c2d32')
extrude('Mixer',[(-1.2,.88),(-.1,.88),(-.1,1.02),(-1.2,1.02)],-.02,.46,'3a3b40')
for i in range(9):
    x=-1.1+i*.115;box('Slot',x,1.023,.1,.012,.006,.16,'111114');box('Fader',x,1.034,.06+.05*sin(i*2),.05,.02,.035,['f4f4f0','d8433c'][i%4==0]);box('Knob',x,1.032,-.12,.035,.02,.035,'3f8fd8')
box('Radio cassette',.55,1.08,-.06,.8,.4,.22,'2b2c30');box('Cassette door',.55,1.05,.055,.24,.15,.012,'8f9298');box('Dial',.55,1.21,.055,.5,.05,.01,'glow_ffe08a')
for s in (-1,1):
    o=set(group.objects);turn('Cone',[(0,.12),(.012,.12),(.016,.02)],'6a6c73',n=14);upright([q for q in group.objects if q not in o],.55+s*.27,1.06,.055)
beam('Carry handle',(.2,1.3,-.06),(.9,1.3,-.06),.03,'8f9298')
beam('Microphone arm',(-.0,.88,.12),(.02,1.24,.22),.022,'1c1c20');turn('Microphone',[(1.22,.03),(1.25,.045),(1.35,.045),(1.38,.02),(1.382,.004)],'c9ccd2',.02,0,.22,10)
box('Lamp',1.2,.98,.0,.26,.18,.2,'2b2c30');box('On lamp',1.2,.99,.104,.2,.1,.006,'glow_ff4a34')
export('school-broadcast',85)

begin('Basketball hoop')
for sx in (-1,1):beam('Bracket',(sx*.5,.3,0),(sx*.4,.1,.62),.06,'9a9ba0');beam('Bracket',(sx*.5,-.4,0),(sx*.4,-.2,.62),.06,'9a9ba0')
box('Backboard',0,.12,.66,1.75,1.15,.05,'fdfcf6')
for a,b,w,h in ((0,.67,1.75,.05),(0,-.43,1.75,.05),(-.85,.12,.05,1.15),(.85,.12,.05,1.15),(0,.2,.6,.035),(0,-.2,.6,.035),(-.3,0,.035,.42),(.3,0,.035,.42)):box('Line',a,b,.69,w,h,.008,'d6421f' if h<.04 or w<.04 else '26262a')
for i in range(16):
    a,b=i*tau/16,(i+1)*tau/16
    beam('Ring',(.24*sin(a),-.24,.98+.24*cos(a)),(.24*sin(b),-.24,.98+.24*cos(b)),.034,'ee5a1c')
    beam('Net',(.24*sin(a),-.25,.98+.24*cos(a)),(.15*sin(b),-.62,.98+.15*cos(b)),.012,'f6f4ee')
    beam('Net',(.24*sin(b),-.25,.98+.24*cos(b)),(.15*sin(a),-.62,.98+.15*cos(a)),.012,'f6f4ee')
box('Ring plate',0,-.24,.72,.2,.12,.06,'ee5a1c')
export('school-hoop',89)

# Upper gallery, one 4.5 m bay. Wall at z=0, walkway 1.5 deep, floor at y=0.
begin('Gallery bay')
L=4.5
box('Walkway',0,-.08,.75,L,.16,1.5,'7a3f1c');box('Walkway edge',0,-.08,1.52,L,.26,.06,'4a1c22');box('Walkway under',0,-.17,.75,L,.02,1.46,'5c2f16')
for i in range(16):beam('Baluster',(-L/2+.14+i*.281,0,1.46),(-L/2+.14+i*.281,.92,1.46),.03,'d9b27a')
beam('Handrail',(-L/2,.95,1.46),(L/2,.95,1.46),.08,'c98242');beam('Low rail',(-L/2,.12,1.46),(L/2,.12,1.46),.04,'d9b27a')
for x in (-1.12,1.12):
    box('Window frame',x,1.65,.03,1.95,2.0,.06,'5c2a12')
    for i in range(2):
        for j in range(2):box('Window light',x-.46+i*.92,1.18+j*.94,.066,.84,.86,.012,'glow_fff3d6' if j else 'glow_ffe6b8')
beam('Truss',(L/2,-.2,.1),(L/2,-.2,1.5),.09,'4a1c22');beam('Truss',(L/2,-.9,.04),(L/2,-.22,1.3),.08,'4a1c22')
export('school-gallery',92)
save('school')
