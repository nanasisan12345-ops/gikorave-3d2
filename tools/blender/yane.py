"""Under and on top of the thatched roof above the hearth room: chest, open stair with a
bamboo rail, gramophone, wide window with its shutters, ladder, ridge and neighbours.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/yane.py"""
from pathlib import Path
exec((Path(__file__).parent/'seating.py').read_text(encoding='utf-8'))
timber,timber2,old='6b4527','4a2e1b','8a5f38'
straw,straw2,straw3='b48a4a','96703a','cfa862'
bamboo,node='a9a052','7d7636'

def cane(a,b,t,c=bamboo,step=.38):
    beam('Bamboo',a,b,t,c);d=Vector(b)-Vector(a);n=int(d.length/step)
    for i in range(1,n+1):
        p=Vector(a)+d*(i/(n+1));q=d.normalized()*.012;beam('Node',tuple(p-q),tuple(p+q),t*1.22,node)

# Chest 1.9 wide, .72 deep, 1.02 high: three rows of two drawers with round pulls.
begin('Chest')
W,D,H=1.9,.72,1.02
box('Chest body',0,H/2,D/2,W,H,D,'5a4a2e');box('Chest top',0,H+.015,D/2+.01,W+.08,.05,D+.06,'6e5c3a');box('Chest foot',0,.05,D/2+.012,W+.04,.1,D+.02,'3d3220')
for r in range(3):
    for s in (-1,1):
        x,y=s*W/4,.24+r*.29;box('Drawer',x,y,D+.012,W/2-.09,.25,.03,'74613c');box('Drawer edge',x,y,D+.004,W/2-.05,.275,.02,'3d3220')
        for q in (-.2,.2):turn('Pull',[(0,.022),(.03,.034),(.045,.022),(.047,.003)],'d8c27a',n=10);upright([list(group.objects)[-1]],x+q,y,D+.026)
export('yane-drawers',0)

begin('Blue jar')
turn('Jar',[(0,.13),(.03,.17),(.14,.235),(.26,.25),(.37,.21),(.44,.12),(.47,.085),(.53,.085),(.57,.115),(.58,.1),(.52,.06),(.518,.004)],'3f4fa8',n=22)
turn('Jar glaze',[(.12,.2305),(.18,.2475),(.24,.2535)],'5a6cc8',n=22);turn('Jar shoulder',[(.4,.176),(.425,.147)],'6f82da',n=22);turn('Jar glint',[(.0,.035),(.004,.002)],'c8d2ff',n=8);upright([list(group.objects)[-1]],.09,.33,.226)
export('yane-jar',4)

# Large painted dish on its stand, leaning back.
begin('Painted dish')
before=len(group.objects)
turn('Dish',[(0,.12),(.02,.3),(.05,.36),(.062,.355),(.035,.29),(.02,.12),(.019,.004)],'e4dcd2',n=28);turn('Dish ring',[(.0385,.292),(.047,.32)],'3f5aa0',n=28)
for i in range(6):
    a=i*tau/6;turn('Petal',[(0,.045),(.004,.003)],'c25a4a',.215*cos(a),.03,.215*sin(a),8)
    beam('Leaf',(.13*cos(a+.5),.03,.13*sin(a+.5)),(.2*cos(a+.5),.036,.2*sin(a+.5)),.03,'5a8a5a')
turn('Heart',[(0,.07),(.012,.05),(.013,.003)],'d9a83a',0,.02,0,10)
for o in list(group.objects)[before:]:o.data.transform(Matrix.Translation((0,0,.38))@Matrix.Rotation(1.25,4,'X'))
for s in (-1,1):beam('Easel',(s*.14,.0,.2),(s*.14,.3,-.16),.03,timber2);beam('Easel foot',(s*.14,.015,-.16),(s*.14,.015,.24),.03,timber2);beam('Easel hook',(s*.14,.02,.22),(s*.14,.09,.23),.03,timber2)
export('yane-dish',7)

# Stair well 1.7 x 1.4, its top on the -X side. Boards run down towards +X.
begin('Stair well')
w,d=1.7,1.4
for s in (-1,1):box('Shaft side',0,-1.25,s*(d/2+.02),w+.08,2.5,.04,'3a2415')
box('Shaft end',w/2+.02,-1.25,0,.04,2.5,d,'33200f');box('Shaft head',-w/2-.02,-1.25,0,.04,2.5,d,'33200f');box('Shaft foot',0,-2.48,0,w,.04,d,'glow_a8501c')
for i in range(8):
    t=(i+.5)/8;x=-w/2+.1+t*(w-.16);y=-.2-i*.28
    box('Tread',x,y,0,.27,.05,d-.16,('8a4a22','a05424','b85c24','c8642a','d86e2c','e07a34','e88a40','f09a4c')[i])
for s in (-1,1):beam('String',(-w/2+.02,-.1,s*(d/2-.06)),(w/2-.02,-2.4,s*(d/2-.06)),.09,timber2)
for s in (-1,1):box('Well curb',0,.03,s*(d/2+.05),w+.2,.09,.1,timber);box('Well curb',s*(w/2+.05),.03 if s>0 else .012,0,.1,.09 if s>0 else .03,d,timber)
# Bamboo rail on the three closed sides.
for s in (-1,1):
    for i in range(7):cane((-w/2+i*w/6,.05,s*(d/2+.05)),(-w/2+i*w/6,.92-.03*(i%2),s*(d/2+.05)),.045)
    cane((-w/2-.04,.8,s*(d/2+.05)),(w/2+.08,.8,s*(d/2+.05)),.05)
for i in range(1,6):cane((w/2+.05,.05,-d/2+i*d/6),(w/2+.05,.9-.03*(i%2),-d/2+i*d/6),.045)
cane((w/2+.05,.8,-d/2-.04),(w/2+.05,.8,d/2+.04),.05)
export('yane-stair',11)

# Gramophone: red-brown case on four legs with a brass horn. The record turns separately.
begin('Gramophone')
box('Case',0,.36,0,.72,.26,.66,'6e3022');box('Case lid',0,.5,0,.8,.035,.74,'8a4030');box('Case foot',0,.235,0,.78,.03,.72,'4a1e16')
for sx in (-1,1):
    for sz in (-1,1):turn('Case leg',[(0,.022),(.12,.032),(.22,.045)],'3a2a1c',sx*.31,0,sz*.28,8)
box('Case panel',0,.36,.334,.56,.17,.012,'83402e');beam('Crank',(.36,.38,.05),(.47,.38,.05),.024,'b9a26a');beam('Crank',(.47,.38,.05),(.47,.28,.05),.022,'b9a26a');turn('Crank knob',[(0,.026),(.06,.026)],'2a1a12',.47,.22,.05,8)
turn('Platter',[(.515,.27),(.535,.27),(.536,.004)],'2c2620',-.04,0,.04,24)
beam('Tone arm',(.25,.6,-.24),(.05,.565,.1),.024,'d8b04a');turn('Sound box',[(.53,.05),(.575,.05),(.576,.004)],'d8b04a',.05,0,.1,12);turn('Arm post',[(.515,.03),(.62,.026)],'d8b04a',.25,0,-.24,10)
curve=[((.25,.6,-.24),.03),((.25,.74,-.3),.035),((.2,.88,-.3),.05),((.1,.98,-.2),.08),((-.03,1.04,-.02),.14),((-.12,1.06,.12),.22),((-.17,1.07,.2),.31)]
def tube(name,curve,c,inner=False):
    v,f=[],[];n=16
    for i,(p,r) in enumerate(curve):
        a=Vector(curve[max(0,i-1)][0]);b=Vector(curve[min(len(curve)-1,i+1)][0]);t=(b-a).normalized();u=t.cross(Vector((0,1,0))) if abs(t.y)<.95 else t.cross(Vector((0,0,1)));u.normalize();w_=t.cross(u)
        for j in range(n):
            q=Vector(p)+r*(1+.05*(j%2))*(cos(j*tau/n)*u+sin(j*tau/n)*w_);v.append(tuple(q))
    for i in range(len(curve)-1):
        for j in range(n):k=(j+1)%n;q=(i*n+j,(i+1)*n+j,(i+1)*n+k,i*n+k);f.append(q[::-1] if inner else q)
    return part(name,v,f,c)
tube('Horn',curve,'e0a92c');tube('Horn inside',curve[2:],'c8901c',True)
export('yane-gramophone',14)
begin('Record')
turn('Record',[(0,.25),(.012,.25),(.013,.09)],'1c1a1c',n=28);turn('Record label',[(.0125,.09),(.0135,.004)],'c8433a',n=16)
for r in (.13,.17,.21):turn('Groove',[(.0135,r),(.0138,r+.008)],'3c383c',n=28)
box('Record glint',.17,.0142,0,.13,.001,.02,'8a868c');box('Label mark',.05,.0145,0,.05,.001,.016,'f3ead0')
export('yane-record',17)

# Window opening 6.1 x 2.3: lintel, posts, triple-grooved sill and the shutters pushed to the right.
begin('Window frame')
for s in (-1,1):box('Window post',s*3.12,1.2,0,.2,2.42,.3,timber)
box('Lintel',0,2.42,0,6.6,.24,.34,timber);box('Lintel cap',0,2.57,0,6.9,.08,.42,timber2);box('Sill',0,.035,0,6.1,.07,.44,old)
for z in (-.12,0,.12):box('Groove',0,.073,z,6.0,.008,.05,timber2)
for i,z in enumerate((-.1,0,.1)):
    x=2.24+.08*i
    box('Shutter',x,1.19,z,1.62,2.2,.045,'9a6a3a')
    for q in (-1,1):box('Shutter stile',x+q*.77,1.19,z,.09,2.2,.065,timber);box('Shutter rail',x,1.19+q*1.06,z,1.62,.09,.065,timber)
    box('Shutter rail',x,1.19,z,1.6,.07,.062,timber)
    for q in range(5):box('Board seam',x-.52+q*.26,1.19,z,.014,2.05,.05,timber2)
box('Shutter pull',1.56,1.12,.075,.05,.26,.03,timber2)
export('yane-window',24)

begin('Wind chime')
turn('Chime bell',[(-.14,.075),(-.1,.085),(-.04,.07),(0,.035),(.012,.004)],'3f5a58',n=14);turn('Chime rim',[(-.15,.088),(-.13,.088)],'5f7f7a',n=14)
beam('Chime cord',(0,0,0),(0,.24,0),.01,'d8cfae');beam('Clapper',(0,-.28,0),(0,-.08,0),.01,'d8cfae');box('Chime strip',0,-.42,0,.085,.3,.008,'f4efe0');box('Strip mark',0,-.4,.006,.03,.14,.004,'4a7ac0')
export('yane-chime',30)

# Ladder from the veranda up the neighbouring slope: foot at the origin.
begin('Ladder')
top=(0,4.35,-9.1)
for s in (-1,1):cane((s*.27,0,0),(s*.25,top[1],top[2]),.07,'9a7a44',.6)
for i in range(1,24):
    t=i/24;beam('Rung',(-.33,top[1]*t,top[2]*t+.02),(.33,top[1]*t,top[2]*t+.02),.05,'b08c52')
    for s in (-1,1):beam('Rung rope',(s*.3,top[1]*t-.04,top[2]*t+.03),(s*.22,top[1]*t+.04,top[2]*t-.0),.075,'d8c08a')
export('yane-ladder',33)

# Ridge of the lower roof, 13.4 long along X. Its walking boards lie at y=0 (top).
begin('Roof ridge')
L=13.4;pro=[(-1.3,-1.12),(-1.25,-.7),(-1.08,-.28),(-.86,-.09),(.86,-.09),(1.08,-.28),(1.25,-.7),(1.3,-1.12)]
def run(name,ring_,x0,x1,c):
    n=len(ring_);v=[(x,y,z) for x in (x0,x1) for z,y in ring_]
    return part(name,v,[(i+n,i,(i+1)%n,(i+1)%n+n) for i in range(n-1)]+[tuple(range(n))[::-1],tuple(range(n,2*n))],c)
for i in range(20):x=-L/2+i*L/20;run('Ridge straw',pro,x+.0,x+L/20,(straw,straw2,'a57d40')[i%3])
for j in range(6):box('Ridge board',0,-.045,-.73+j*.292,L-.7,.08,.27,('8a6a42','7a5c38','94744a')[j%3])
for z,y in ((-1.2,-.36),(-1.3,-.78),(1.2,-.36),(1.3,-.78)):cane((-L/2-.15,y,z),(L/2+.15,y,z),.085,'a08c50',.9)
for i in range(8):
    x=-L/2+.8+i*(L-1.6)/7
    for s in (-1,1):beam('Ridge rope',(x,-.2,s*1.13),(x,-1.05,s*1.35),.045,'5a4428');beam('Ridge knot',(x-.06,-.36,s*1.24),(x+.06,-.36,s*1.24),.07,'5a4428')
for s in (-1,1):
    for z in (-.55,0,.55):turn('End bundle',[(0,.31),(.5,.3),(.52,.2),(.525,.004)],straw3,n=12);o=list(group.objects)[-1];o.data.transform(Matrix.Rotation(s*pi/2,4,'Y'));o.data.transform(Matrix.Translation((s*(L/2-.05),-z,-.42)))
export('yane-ridge',42)
begin('Ridge snow')
for s in (-1,1):
    for i in range(17):
        x=-L/2+.4+i*(L-.8)/16;h=.1+.05*((i*5)%3)
        turn('Snow',[(0,.44),(h*.6,.38),(h,.2),(h+.02,.004)],('f4f8ff','e6eefb')[i%2],x,-.12-.02*(i%2),s*1.06,10,1.15,.5)
export('yane-snow',58)

# Woven straw cushion and the things for watching the sun go down.
begin('Straw cushion')
for i,r in enumerate((.33,.26,.19,.12,.055)):turn('Coil',[(0,r),(.035,r+.012),(.07,r-.005),(.085,r-.045),(.086,.004)],(straw3,'c09a56')[i%2],0,.004*i,0,20)
export('yane-cushion',67)
begin('Tea and dumplings')
box('Tray',0,.03,0,.62,.03,.4,'7a3a24')
for s in (-1,1):box('Tray rim',0,.055,s*.2,.64,.05,.02,'5a2818');box('Tray rim',s*.31,.055,0,.02,.05,.4,'5a2818')
turn('Tea pot',[(0,.07),(.02,.1),(.09,.105),(.13,.06),(.14,.02),(.16,.024),(.175,.004)],'3f5a48',-.17,.045,-.04,14);beam('Spout',(-.08,.11,-.04),(-.01,.17,-.04),.03,'3f5a48');beam('Pot grip',(-.26,.13,-.04),(-.34,.15,-.04),.025,'3f5a48')
for x in (.02,.02):pass
for i,(x,z) in enumerate(((.02,.11),(-.12,.13))):cup(x,.045,z,('d8c8a8','a8b8c8')[i],.08,.042)
box('Plate',.18,.052,-.02,.2,.012,.3,'e8e2d4')
for i in range(3):
    z=-.12+i*.1;beam('Skewer',(.08,.08,z),(.31,.08,z),.01,'d8b880')
    for j,c in enumerate(('f0a0b0','f6f2e2','8fb86a')):turn('Dumpling',[(-.032,.004),(-.022,.026),(0,.034),(.022,.026),(.032,.004)],c,.13+j*.062,.085,z,8)
export('yane-tea',69)

# Straw bundles, a coil of rope and a winnowing basket under the low side of the roof.
begin('Straw bundles')
for i,(x,y,z) in enumerate(((-.62,.24,0),(0,.24,.03),(.62,.24,-.02),(-.31,.66,0),(.31,.66,.02),(0,1.06,0))):
    before=len(group.objects);turn('Bundle',[(-.62,.2),(-.5,.25),(-.16,.2),(0,.185),(.16,.2),(.5,.25),(.62,.2),(.621,.004)],(straw,straw3,'a57d40')[i%3],n=12);turn('Bundle end',[(-.621,.004),(-.62,.2)],straw2,n=12)
    turn('Twine',[(-.05,.2),(.05,.2)],'6a5030',n=12);turn('Twine',[(-.37,.236),(-.31,.232)],'6a5030',n=12);turn('Twine',[(.31,.232),(.37,.236)],'6a5030',n=12)
    for o in list(group.objects)[before:]:o.data.transform(Matrix.Rotation(pi/2,4,'X'));o.data.transform(Matrix.Translation((x,-z,y)))
turn('Rope coil',[(0,.26),(.05,.29),(.1,.26),(.15,.28),(.2,.24),(.2,.12),(.0,.12)],'c8ac70',1.25,0,.28,16)
export('yane-straw',74)
begin('Winnow and tools')
before=len(group.objects);turn('Winnow',[(0,.42),(.06,.46),(.085,.45),(.03,.4),(.02,.004)],'b8944e',n=22)
for i in range(7):box('Weave',0,.034,-.33+i*.11,.74-abs(i-3)*.09,.006,.02,'8a6a34')
for o in list(group.objects)[before:]:o.data.transform(Matrix.Translation((0,0,.46))@Matrix.Rotation(1.35,4,'X'))
beam('Rake handle',(.62,.02,.3),(.75,1.7,.02),.035,old);beam('Rake head',(.44,.05,.3),(.8,.05,.3),.045,timber)
for i in range(6):beam('Rake tooth',(.46+i*.065,.05,.3),(.46+i*.065,.0,.38),.018,bamboo)
export('yane-tools',79)

# Roof frame: ridge at (-4.4,4.35), the right side falls .4 per metre. Full pairs stand over
# the landing, half ones over the room, short ones carry the wide dormer.
def knots(at):
    for x,y in at:
        for i in range(4):box('Rope turn',x-.075+i*.05,y,0,.035,.27,.24,'c8ac70' if i%2 else 'b0924f')
def fall(x):return 4.35-.4*(x+4.4)-.14
for name,foot,column in (('pair',5.1,84),('half',5.1,96),('short',-.1,108)):
    begin('Rafter '+name)
    beam('Rafter',(foot,fall(foot),0),(-4.6,fall(-4.6),0),.17,timber)
    if name=='pair':beam('Rafter',(-7.1,2.83,0),(-4.2,4.31,0),.17,'5e3b22');beam('Collar',(-6.9,3.02,0),(-1.35,3.02,0),.14,timber2);knots(((-6.75,3.02),(-1.5,3.02)))
    elif name=='half':beam('Strut',(-3.15,3.02,0),(-1.35,3.02,0),.14,timber2);knots(((-1.5,3.02),))
    else:knots(((-.25,2.58),))
    export('yane-rafter'+name,column)

# Farmhouse of the village, gable on +Z. The roof colour follows the season.
begin('Cottage')
box('Cottage wall',0,.8,0,4,1.6,5.4,'8a6a48');box('Cottage plinth',0,.12,0,4.2,.24,5.6,'8a8478')
extrude('Cottage gable',[(-2,1.6),(2,1.6),(0,4.5)],2.66,.08,'a88a5e');extrude('Cottage gable',[(-2,1.6),(2,1.6),(0,4.5)],-2.66,.08,'a88a5e')
for s in (-1,1):
    o=[(0,5.0),(s*2.75,1.25),(s*2.55,1.05),(0,4.55)]
    extrude('Cottage roof',o if s<0 else o[::-1],0,6.2,TINT)
box('Cottage ridge',0,4.98,0,.5,.26,6.3,straw2)
for z in (-2.2,-.75,.75,2.2):
    for s in (-1,1):box('Cottage light',s*2.01,.95,z,.03,.75,.9,'glow_ffc870')
for x in (-1.1,1.1):box('Cottage light',x,.95,2.71,.8,.8,.03,'glow_ffc870')
box('Cottage door',0,.75,2.71,.9,1.4,.04,timber2);box('Loft light',0,2.4,2.71,.8,.7,.03,'glow_ffb050')
for x in (-.5,.5):box('Loft bar',x*.4,2.4,2.74,.05,.7,.03,timber2)
export('yane-cottage',122)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'yane.blend'),compress=True)
