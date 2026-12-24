"""Hackers' den: a long run of computers, a radio bench and a low table with cushions.
Blender -b --factory-startup --python tools/blender/hacker.py"""
from pathlib import Path
exec((Path(__file__).parent/'seating.py').read_text(encoding='utf-8'))
steel,steel2,top,top2='6e6a80','555166','c99c6c','a37a50'
dark,dark2,grey,beige='26262a','3a3a40','9aa0a6','dcd8cf'


def frame_desk(x0, x1, d, h, paint):
    w=x1-x0;x=(x0+x1)/2
    box('Desk top',x,h-.03,d/2,w,.06,d,paint);box('Desk lip',x,h-.03,d+.006,w,.05,.012,top2)
    for s in (x0+.05,x1-.05):
        for z in (.06,d-.06):box('Desk leg',s,(h-.06)/2,z,.08,h-.06,.08,steel)
        box('Desk brace',s,.18,d/2,.05,.05,d-.12,steel2)
    box('Desk rail',x,h-.1,.06,w-.1,.07,.05,steel2)


def keyboard(x, y, z, w, body, keys, yaw=0):
    with Placed(x,y,z,yaw):
        box('Keyboard',0,.02,0,w,.035,.24,body)
        for r in range(4):
            for c in range(9):box('Key',(c-4)*w*.103,.042,-.08+r*.054,w*.085,.012,.042,keys)


def tower(x, y, z, w, h, d, body, face, lamp='glow_58e08a'):
    box('PC tower',x,y+h/2,z,w,h,d,body);box('PC face',x,y+h/2,z+d/2+.006,w*.86,h*.94,.012,face)
    for i in range(3):box('Drive bay',x,y+h*.86-i*.1,z+d/2+.014,w*.7,.05,.008,body)
    box('Power',x,y+h*.46,z+d/2+.016,.05,.05,.01,lamp)
    for i in range(4):box('Vent',x,y+.1+i*.045,z+d/2+.014,w*.6,.016,.008,body)

# Radio bench 2.5 wide. Back at z=0, faces +Z.
begin('Radio bench')
frame_desk(-1.25,1.25,.95,.78,top2)
box('Speaker',-.72,1.0,.42,.42,.44,.4,dark2)
turn('Speaker cone',[(0,.15),(.02,.14),(.03,.06),(.05,.004)],'111114',n=16);upright([list(group.objects)[-1]],-.72,1.0,.62)
box('Transceiver',.28,1.0,.42,1.2,.44,.56,dark);box('Radio face',.28,1.0,.705,1.14,.38,.02,dark2)
box('Dial window',.12,1.1,.72,.44,.11,.012,'glow_49e08a');box('Meter',-.2,1.1,.72,.16,.11,.012,'glow_ffe08a');beam('Needle',(-.22,1.06,.73),(-.16,1.14,.73),.012,'b3261c')
turn('Tuning dial',[(0,.11),(.06,.1),(.061,.004)],'8a8d94',n=18);upright([list(group.objects)[-1]],.56,.96,.72)
turn('Dial dimple',[(0,.022),(.004,.02),(.005,.004)],dark,n=8);upright([list(group.objects)[-1]],.6,1.0,.781)
for i in range(6):
    turn('Knob',[(0,.036),(.035,.03),(.036,.004)],'8a8d94',n=9);upright([list(group.objects)[-1]],-.18+(i%3)*.13,.95-(i//3)*.09,.72)
for i in range(5):box('Vent',.76,.9+i*.05,.722,.14,.018,.008,'111114')
box('Hand mic',.75,.88,.86,.16,.2,.09,'5a5c62');box('Mic grille',.75,.91,.908,.1,.08,.01,dark)
pts=[(.75,.8,.88)]+[(.82+.06*cos(i*1.6),.7-.045*i+.0,.98+.05*sin(i*1.6)) for i in range(8)]+[(.95,.86,.74)]
for a,b in zip(pts,pts[1:]):beam('Curled lead',a,b,.026,dark)
with Placed(-.62,.785,.78,.25):
    box('Log sheet',0,.004,0,.5,.008,.3,'fbfaf5')
    for i in range(5):box('Log line',-.02,.009,-.1+i*.05,.38,.003,.01,'8a93a8')
beam('Red pencil',(-.42,.81,.72),(-.18,.81,.86),.022,'8f2a22')
export('hacker-radio',0)

begin('Stool')
turn('Seat',[(.42,.27),(.44,.3),(.54,.3),(.56,.27),(.561,.004)],'2b2b2f',n=20);turn('Seat top',[(.562,.25),(.563,.004)],'45454b',n=20)
turn('Column',[(.05,.035),(.42,.035)],grey,n=10)
for i in range(4):
    a=i*pi/2+pi/4;beam('Foot',(0,.09,0),(.27*sin(a),.03,.27*cos(a)),.045,'17171a')
export('hacker-stool',2.5)

# Bookcase with a telephone, games and two worn plush cats.
begin('Bookcase')
W,H,D=2.0,1.5,.62;c1,c2='a8642c','8a4f22'
box('Case back',0,H/2,.02,W,H,.04,c2)
for s in (-1,1):box('Case side',s*(W/2-.03),H/2,D/2,.06,H,D,c1)
for y in (.04,.78,H-.03):box('Case shelf',0,y,D/2,W,.06,D,c1)
with Placed(-.55,.81,.34,.15):
    box('Phone',0,.07,0,.4,.12,.34,'7c8c98');box('Phone keys',.07,.135,.03,.18,.012,.2,'3a4650');box('Handset',-.13,.16,0,.1,.07,.36,'5f6f7c')
for i,(x,c) in enumerate(((.2,'2f62c8'),(.24,'d9486a'))):box('Game box',x+.02,.07+.12-i*.0+(.12 if i==0 else 0),.34,.5,.11,.36,c)
for i,(c,h) in enumerate((('3f6b4a',.44),('d9a13a',.5),('2f5d8a',.46),('8f2a22',.52),('4b3f87',.42),('c9b48a',.48))):box('Manual',-.85+i*.1,.07+h/2,.28,.085,h,.34,c)
for i,(c,h) in enumerate((('1f7a8a',.42),('c9602a',.46),('5a5c62',.4),('e0c04a',.44))):box('Manual',.42+i*.1,.81+h/2,.28,.085,h,.34,c)
def plush(x,z,yaw,lying):
    with Placed(x,H,z,yaw):
        before=set(group.objects);w='f7f5f0'
        turn('Body',[(0,.1),(.05,.14),(.17,.12),(.24,.06)],w,n=12);turn('Head',[(.2,.07),(.25,.13),(.33,.15),(.42,.1),(.45,.004)],w,n=12)
        for s in (-1,1):
            extrude('Ear',[(s*.085-.045,.39),(s*.085+.045,.39),(s*.1,.51)],0,.05,w);beam('Arm',(s*.11,.17,.03),(s*.2,.1 if s>0 else .24,.08),.055,w)
            beam('Foot',(s*.07,.03,.06),(s*.12,.03,.2),.065,w);beam('Shut eye',(s*.035,.34,.14),(s*.085,.325,.13),.013,'1d1512')
        turn('Mouth',[(-.02,.004),(0,.028),(.004,.004)],'d9486a',0,.28,.142,8)
        for o in [v for v in group.objects if v not in before]:
            o.data.transform(o.matrix_basis);o.matrix_basis=Matrix()
            if lying:o.data.transform(Matrix.Rotation(pi/2-.12,4,'Y'));o.data.transform(Matrix.Translation((0,0,.12)))
plush(-.42,.32,.2,True);plush(.3,.3,-.1,False)
export('hacker-bookcase',5)

begin('Waste bin')
turn('Bin',[(0,.2),(.6,.27),(.63,.28),(.63,.25),(.5,.24)],'8a4f1e',n=18);turn('Bin inside',[(.5,.24),(.501,.004)],'2a1a12',n=18)
for x,z,y in ((-.08,.03,.56),(.07,.06,.58),(.0,-.09,.55),(.1,-.05,.52)):
    o=turn('Crumpled paper',[(-.06,.02),(-.03,.075),(.03,.07),(.065,.02)],'f3f1ea',x,y,z,6)
export('hacker-bin',7)

# Four-tier computer rack 1.5 wide. Faces +Z.
begin('Computer rack')
W=1.5
for s in (-1,1):
    for z in (.06,.8):box('Rack post',s*(W/2-.03),1.0 if z<.1 else .48,z,.07,2.0 if z<.1 else .96,.07,steel);turn('Foot',[(0,.05),(.04,.05)],'17171a',s*(W/2-.03),0,z,8)
box('Low shelf',0,.24,.42,W,.05,.76,'b5784a');box('Desk shelf',0,.94,.4,W,.05,.8,'b5784a');box('Top shelf',0,1.86,.26,W,.05,.44,'b5784a')
box('Key tray',0,.76,.82,W-.1,.04,.42,'c08654');keyboard(-.18,.78,.86,.84,'b9bec6','e6e8ea')
turn('Mouse',[(0,.05),(.03,.045),(.045,.004)],dark,.5,.78,.86,10,.8,1.3)
box('Monitor',0,1.4,.36,1.06,.72,.07,'c9ccd0');box('Screen',0,1.41,.4,.96,.62,.012,'glow_4a5058')
for r,cs in enumerate((('glow_7fd06a','glow_ffb648','glow_58a8ff','glow_ff6a5a','glow_ffb648','glow_c98aff'),('glow_ff6a5a','glow_58a8ff','glow_7fd06a','glow_ffe07a','glow_58a8ff','glow_7fd06a'),('glow_9aa0a6',)*6)):
    for i,c in enumerate(cs):box('Track clip',-.36+i*.145,1.64-r*.085,.41,.12,.05,.006,c)
for i in range(14):box('Mixer bar',-.42+i*.065,1.21+.012*(i*7%9),.41,.03,.06+.024*(i*7%9),.006,('glow_7fd06a','glow_ffe07a')[i%4==3])
turn('Monitor foot',[(.965,.22),(.98,.2),(.985,.05),(1.05,.05)],'b9bcc0',0,0,.36,16,1,.7)
for s in (-1,1):
    box('Bookshelf speaker',s*.46,2.07,.26,.3,.38,.3,'8a4a12');turn('Woofer',[(0,.1),(.015,.095),(.02,.04),(.03,.004)],'f1efe8',n=14);upright([list(group.objects)[-1]],s*.46,2.02,.41);turn('Tweeter',[(0,.045),(.01,.04),(.011,.004)],'1b1b1e',n=10);upright([list(group.objects)[-1]],s*.46,2.19,.41)
box('Printer',-.1,.4,.44,.96,.26,.52,'cfd2d6');box('Printer slot',-.1,.42,.705,.7,.05,.012,dark);box('Printed sheet',-.1,.34,.78,.5,.012,.3,'fbfaf5')
export('hacker-rack',9.5)

# The long bench: terminal, second system, open boards and three towers. 5.2 wide.
begin('Long bench')
H=.82;D=.95
frame_desk(-2.6,.1,D,H,'e0b68c');frame_desk(.1,2.6,D,H,top)
tower(-2.92,0,.5,.44,1.06,.8,dark,dark2);box('Drive on top',-2.92,1.1,.5,.34,.1,.4,'4a5a50')
def flat_monitor(x,y,z,w,h,rim,screen,yaw=0):
    with Placed(x,y,z,yaw):
        box('Monitor',0,h/2+.16,0,w,h,.06,rim);box('Screen',0,h/2+.16,.034,w-.09,h-.09,.01,screen)
        box('Stand',0,.1,-.02,.1,.2,.05,rim);turn('Stand foot',[(0,.2),(.02,.18),(.021,.004)],rim,n=16,sz=.7)
flat_monitor(-1.62,H,.34,1.16,.72,dark,'glow_10160f',.06)
with Placed(-1.62,H,.34,.06):
    for i,(a,w) in enumerate(((0,.5),(.08,.7),(.08,.42),(.16,.6),(.16,.34),(.08,.52),(0,.28),(0,.62),(.08,.46))):box('Code',-.48+a+w/2,.79-i*.062,.041,w,.02,.005,('glow_7ac85a','glow_c9d86a','glow_5aa84a')[i%3])
flat_monitor(-.42,H,.36,.94,.66,'e9e7e0','glow_8a2f5e',-.1)
with Placed(-.42,H,.36,-.1):
    box('Orange glow',.2,.44,.04,.4,.48,.004,'glow_d9642c');box('Window',-.04,.5,.044,.44,.32,.004,'glow_f3f1ea');box('Window bar',-.04,.64,.047,.44,.05,.004,'glow_4a3a44')
    for i in range(6):box('Launcher',-.385,.68-i*.075,.045,.045,.05,.005,('glow_ff8a4a','glow_f3f1ea','glow_58a8ff')[i%3])
keyboard(-1.66,H,.74,.74,dark,'4a4a52',.05)
beam('Lamp base arm',(-2.42,H,.28),(-2.5,1.4,.3),.035,dark);beam('Lamp arm',(-2.5,1.4,.3),(-2.12,1.82,.42),.035,dark);box('Lamp head',-1.86,1.84,.46,.66,.07,.2,'f1ece0');box('Lamp light',-1.86,1.8,.46,.6,.012,.15,'glow_fff6da')
box('Tablet',-.94,H+.015,.76,.3,.025,.2,dark);box('Tablet screen',-.94,H+.03,.76,.24,.006,.15,'glow_49b08a')
for i in range(8):
    a,b=i*pi/8,(i+1)*pi/8;beam('Headband',(-.4+.16*cos(a),H+.09+.17*sin(a),.74),(-.4+.16*cos(b),H+.09+.17*sin(b),.74),.03,'1b1b1e')
for s in (-1,1):turn('Ear pad',[(0,.08),(.05,.075),(.051,.004)],'2f2f35',-.4+s*.16,H,.74,12)
box('Drive cage',.52,H+.2,.42,.62,.4,.56,'8f979f')
for r in range(2):
    for c in range(3):turn('Port',[(0,.035),(.012,.03),(.013,.004)],('d9486a','49c8a0','dfe3e6')[c],n=8);upright([list(group.objects)[-1]],.34+c*.17,H+.12+r*.17,.7)
    box('Drive line',.52,H+.03+r*.17,.703,.54,.012,.006,'5f666d')
box('Circuit board',.52,H+.43,.42,.64,.03,.52,'1f7a4a')
for i,(x,z,w,d,c) in enumerate(((.42,.36,.18,.18,'26262a'),(.66,.4,.06,.24,'dfe3e6'),(.72,.3,.05,.2,'dfe3e6'),(.36,.58,.2,.05,'e0c04a'),(.58,.6,.1,.05,'5a5c62'))):box('Chip',x,H+.46,z,w,.05,d,c)
box('Small box',1.16,H+.86,.46,.34,.24,.3,'c9c4d0');box('Small box screen',1.16,H+.88,.614,.2,.1,.008,'17171a')
tower(1.12,H,.42,.42,.74,.66,'7d858e','6a727b','glow_58a8ff');tower(1.66,H,.42,.42,.74,.66,'4a4f58','6a727b','glow_ffb648')
tower(2.2,H,.42,.4,.66,.62,'9aa0a6','858c94')
for x in (1.12,1.66):
    for i in range(12):
        a=i*tau/12;turn('Fan hole',[(0,.014),(.006,.013),(.007,.002)],'26262a',n=6);upright([list(group.objects)[-1]],x+.1*sin(a),H+.32+.1*cos(a),.762)
for i in range(5):beam('Cable',(1.0+i*.2,H+.1,.1),(1.1+i*.18,.3+.06*(i%3),.12),.028,('1b1b1e','2f62c8','d9a13a')[i%3])
export('hacker-bench',13)

# Large television on an orange chest of drawers. 2.0 wide.
begin('Television')
box('Drawers',0,.44,.42,1.16,.86,.7,'b0660e')
for i in range(3):box('Drawer front',0,.17+i*.27,.776,1.06,.24,.02,'c47a1c');box('Drawer pull',0,.2+i*.27,.795,.24,.045,.02,'5a3208')
box('Player',.0,.92,.42,.8,.08,.46,dark)
box('TV',0,1.56,.42,2.0,1.16,.1,'17171a');box('TV screen',0,1.59,.476,1.88,1.02,.01,'0a0c12');box('TV sill',0,1.0,.48,2.0,.05,.03,'5a5c62');box('TV stand',0,.98,.42,.5,.08,.3,dark)
part('Reflection',[(-.8,1.2,.484),(-.3,1.2,.484),(.25,2.06,.484),(-.25,2.06,.484)],[(0,1,2,3)],'161b26');box('Standby',.88,1.0,.5,.03,.02,.01,'glow_ff4a3a')
export('hacker-tv',18)

# Old tube television on a dark open box with a game console.
begin('Tube television')
W=1.2
box('Box back',0,.36,.06,W,.72,.05,'241f1e')
for s in (-1,1):box('Box side',s*(W/2-.03),.36,.42,.06,.72,.76,'3a3230')
for y in (.03,.7):box('Box board',0,y,.42,W,.06,.78,'5a3a34' if y>.5 else 'a5783a')
box('Console',.1,.14,.44,.5,.14,.36,'d3d6d9');box('Console line',.1,.16,.625,.3,.02,.008,'6a727b');beam('Pad cord',(.0,.12,.62),(-.3,.07,.72),.018,'3a3a40');box('Pad',-.36,.08,.72,.2,.03,.1,'9aa0a6')
box('Tube case',0,1.16,.46,1.06,.84,.42,'8a9094');box('Tube back',0,1.16,.2,.8,.62,.3,'2a2e2c');box('Tube rim',0,1.2,.676,.9,.64,.02,'4a5054');box('Tube screen',0,1.2,.69,.78,.54,.012,'39423f')
part('Tube shine',[(-.3,1.0,.698),(-.12,1.0,.698),(.1,1.4,.698),(-.08,1.4,.698)],[(0,1,2,3)],'55605c');box('Tube panel',0,.8,.675,.5,.07,.02,'5f666a')
export('hacker-tube',21)

# Low table 5.4 long (along Z) and 1.3 wide with two cans and a spilt bottle under it.
begin('Low table')
for s in (-1,1):
    z=s*1.35;box('Table top',0,.5,z,1.3,.06,2.68,'cda172');box('Table edge',0,.45,z,1.24,.06,2.6,'e0b06c')
    for sx in (-1,1):
        for t in (-1,1):box('Table leg',sx*.56,.23,z+t*1.24,.1,.46,.1,steel)
for x,z in ((.18,1.5),(-.12,2.1)):
    turn('Can',[(.53,.06),(.55,.075),(.77,.075),(.8,.06),(.801,.004)],'17171a',x,0,z,14);turn('Can lid',[(.8,.058),(.806,.05),(.807,.004)],'c9ccd0',x,0,z,12)
    for s in (0,1):
        with Placed(x,0,z,.5+s*pi):extrude('Bolt',[(-.012,.59),(.03,.67),(.006,.67),(.026,.74),(-.03,.65),(-.004,.65)],.077,.004,'8fe04a')
box('Notebook',-.2,.54,-.9,.5,.03,.36,'2f3a4a');box('Notebook lid',-.2,.7,-1.1,.5,.32,.02,'2f3a4a');box('Notebook screen',-.2,.7,-1.086,.45,.27,.008,'glow_9fd0ff')
with Placed(.25,.535,.2,.4):box('Snack bag',0,.05,0,.3,.08,.22,'e0662a');box('Snack label',0,.092,0,.16,.004,.12,'fff0c0')
export('hacker-table',26)

begin('Cushion')
pillow((TINT,TINT,TINT),TINT,n=6,s=.5,h=.1)
for s in (-1,1):
    for a in (0,1):
        pts=[(.5*u*(.92+.08),.1,s*.5*(.92+.08*u*u)) for u in (-1,-.5,0,.5,1)]
        if a:pts=[(z,y,x) for x,y,z in pts]
        for p,q in zip(pts,pts[1:]):beam('Piping',p,q,.022,'8a8478')
export('hacker-cushion',29)

# Tool board over the left wall: outlines, tools, reels of cable. Back at z=0.
begin('Tool board')
W,H=3.0,1.5
box('Board',0,0,.03,W,H,.05,'d9c39a');box('Board rim',0,H/2+.03,.04,W+.1,.06,.08,top2);box('Board rim',0,-H/2-.03,.04,W+.1,.06,.08,top2)
for r in range(5):
    for c in range(13):box('Hole',-1.38+c*.23,-.58+r*.29,.057,.022,.022,.003,'8a7450')
beam('Driver',(-1.2,.5,.1),(-1.2,.22,.1),.05,'d9302a');beam('Driver shaft',(-1.2,.22,.1),(-1.2,-.06,.1),.018,grey);beam('Driver',(-1.0,.5,.1),(-1.0,.26,.1),.045,'2f62c8');beam('Driver shaft',(-1.0,.26,.1),(-1.0,.02,.1),.016,grey)
for s in (-1,1):beam('Pliers handle',(-.7,.22,.09),(-.7+s*.1,-.16,.09),.04,'d9302a');beam('Pliers jaw',(-.7+s*.012,.22,.09),(-.7+s*.028,.46,.09),.04,grey)
beam('Iron handle',(-.35,.5,.1),(-.35,.18,.1),.06,'e0a81e');beam('Iron tip',(-.35,.18,.1),(-.35,-.12,.1),.02,grey)
beam('Hammer handle',(-.05,.36,.1),(-.05,-.16,.1),.045,top2);box('Hammer head',-.05,.42,.1,.28,.09,.09,grey)
for i,c in enumerate(('d9302a','2f62c8','e0c04a','17171a')):
    x=.35+i*.32;turn('Cable reel',[(0,.13),(.02,.13),(.021,.09),(.09,.09),(.091,.13),(.11,.13),(.111,.004)],c,n=16);upright([list(group.objects)[-1]],x,.36,.06);turn('Reel hub',[(0,.03),(.12,.03),(.121,.004)],'f3f1ea',n=8);upright([list(group.objects)[-1]],x,.36,.06)
for i in range(8):box('Part drawer',.3+(i%4)*.3,-.12-(i//4)*.24,.13,.27,.21,.16,'c9d3da');box('Part label',.3+(i%4)*.3,-.08-(i//4)*.24,.214,.16,.05,.006,'fbfaf5');box('Part pull',.3+(i%4)*.3,-.17-(i//4)*.24,.22,.08,.03,.02,'8a9aa6')
box('Tape measure',-.72,-.45,.11,.24,.2,.1,'e0c04a');box('Meter',-1.12,-.42,.11,.26,.38,.1,'e0a81e');box('Meter screen',-1.12,-.32,.164,.18,.09,.008,'c9d6c0');turn('Meter dial',[(0,.055),(.02,.05),(.021,.004)],'17171a',n=12);upright([list(group.objects)[-1]],-1.12,-.48,.16)
export('hacker-tools',32)

# Plain flush door with a sticker and a chain. Back at z=0.
begin('Flat door')
box('Frame',0,1.25,.02,1.34,2.5,.06,'8a4f22');box('Leaf',0,1.22,.05,1.16,2.38,.05,'b9b08e');box('Leaf inset',0,1.72,.078,.86,1.0,.008,'c6be9e');box('Leaf inset',0,.62,.078,.86,.72,.008,'c6be9e')
turn('Knob',[(0,.03),(.05,.03),(.06,.055),(.1,.05),(.12,.004)],'c9ccd0',n=12);upright([list(group.objects)[-1]],.44,1.12,.075)
box('Letter flap',0,1.12,.084,.34,.08,.016,'c9ccd0');turn('Peephole',[(0,.03),(.012,.02),(.013,.004)],'3a3a40',n=10);upright([list(group.objects)[-1]],0,1.62,.082)
box('Chain plate',.36,1.42,.086,.16,.05,.014,'c9a24a')
for i in range(5):beam('Chain',(.42+.035*i,1.42-.05*i,.1),(.45+.035*i,1.38-.05*i,.1),.018,'c9a24a')
export('hacker-door',35)
save('hacker')
