"""Athletics ground: hurdle, race clock, rail camera, end box, field marker, cone, goal,
floodlight, fence and gate.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/stadium.py"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
steel,steel2,black,yellow='d5d9dc','9aa1a6','1d1e22','e2bb3c'

# One lane wide, .7 high. The feet point to the runner (+Z); it tips over about z=0.
begin('Hurdle')
for s in (-1,1):
    box('Upright',s*.45,.34,0,.045,.66,.045,steel);box('Foot',s*.45,.03,.27,.05,.05,.6,steel2);box('Rubber',s*.45,.035,.56,.07,.07,.08,black)
box('Tie',0,.03,0,.9,.045,.045,steel2)
box('Bar',0,.66,.012,1.08,.11,.035,'f7f7f3')
for x in (-.4,0,.4):box('Bar mark',x,.66,.012,.17,.112,.039,black)
export('stad-hurdle',0)

# Yellow race clock on folding legs. Digits are drawn on the panel at z=+-.17.
begin('Race clock')
w,h=2.3,1.02
box('Clock body',0,1.1,0,w,h,.3,yellow);box('Clock rim',0,1.62,0,w+.05,.05,.34,'c79a26');box('Clock rim',0,.585,0,w+.05,.05,.34,'c79a26')
for s in (-1,1):box('Clock side',s*(w/2+.005),1.1,0,.05,h,.34,'c79a26')
for z in (-1,1):box('Clock panel',0,1.24,z*.153,w-.34,.5,.02,black)
box('Grip',0,1.72,0,.7,.045,.05,'8a6a1c')
for s in (-1,1):box('Grip post',s*.33,1.68,0,.045,.09,.05,'8a6a1c')
for s in (-1,1):
    for z in (-1,1):beam('Leg',(s*.8,.6,z*.08),(s*.95,.02,z*.5),.05,'b08a24')
    beam('Leg tie',(s*.9,.18,-.42),(s*.9,.18,.42),.035,'b08a24')
for z in (-1,1):beam('Leg tie',(-.92,.12,z*.45),(.92,.12,z*.45),.035,'b08a24')
export('stad-clock',5)

# Television camera on a dolly. The lens looks along +Z, over the lanes.
begin('Rail camera')
box('Dolly',0,.22,0,2.1,.16,1.1,'b9bdc0');box('Dolly skirt',0,.12,0,1.96,.08,.96,'74797d')
for x in (-.75,.75):
    for z in (-.42,.42):turn('Wheel',[(-.05,.004),(-.05,.1),(.05,.1),(.051,.004)],black,n=12);o=list(group.objects)[-1];o.data.transform(Matrix.Rotation(pi/2,4,'X'));o.data.transform(Matrix.Translation((x,-z,.1)))
turn('Pedestal',[(.3,.24),(.42,.17),(.85,.12),(.9,.2),(.95,.2),(.951,.004)],'5b6065',n=14)
box('Camera body',0,1.17,-.05,.42,.42,.82,'2a2c30');box('Camera cheek',.225,1.17,-.05,.03,.3,.6,'44484e');box('Camera cheek',-.225,1.17,-.05,.03,.3,.6,'44484e')
box('Lens hood',0,1.17,.58,.46,.4,.34,black);box('Lens glass',0,1.17,.755,.36,.3,.01,'5a86a8');box('Lens barrel',0,1.17,.38,.3,.3,.1,'3a3d42')
box('Tape reel',-.05,1.49,-.18,.16,.22,.5,'35383d');box('Finder',.3,1.42,-.3,.2,.18,.3,black);box('Tally lamp',0,1.42,.3,.09,.06,.09,'glow_ff4a3a')
for s in (-1,1):beam('Pan bar',(s*.18,1.05,-.4),(s*.34,.95,-.95),.035,steel2);box('Pan grip',s*.35,.945,-1.0,.05,.05,.14,black)
box('Saddle',.0,.62,-.42,.44,.06,.34,'44484e');beam('Saddle post',(0,.28,-.42),(0,.6,-.42),.07,'5b6065')
box('Case',-.78,.42,.1,.4,.26,.5,'2f3237');box('Case band',-.78,.44,.355,.36,.05,.01,steel)
export('stad-camera',10)

begin('Rail end box')
extrude('End box',[(-.55,0),(.55,0),(.55,.95),(.36,1.2),(-.36,1.2),(-.55,.95)],0,1.05,'3f3a24')
extrude('End face',[(-.45,.1),(.45,.1),(.45,.9),(.3,1.08),(-.3,1.08),(-.45,.9)],.53,.03,'575134')
for i in range(5):box('Vent',0,.3+i*.13,.552,.6,.04,.012,'27230f')
box('Latch',.36,.62,.56,.05,.16,.03,steel2)
export('stad-endbox',14)

# Grey box on a pole: the photo cell beside the lanes.
begin('Marker')
turn('Marker foot',[(0,.2),(.03,.2),(.05,.05),(.051,.004)],'6d7276',n=16);beam('Marker pole',(0,.03,0),(0,.9,0),.045,steel2)
box('Marker head',0,1.02,0,.32,.26,.32,'c3c7ca');box('Marker cap',0,1.16,0,.36,.03,.36,'8f959a');box('Marker eye',0,1.02,.165,.14,.12,.012,black);box('Marker lamp',0,1.02,.172,.05,.05,.012,'glow_ff5a4a')
export('stad-marker',17)

begin('Cone')
box('Cone foot',0,.025,0,.42,.05,.42,'c8342c');turn('Cone body',[(.05,.155),(.6,.035),(.605,.004)],'e2453a',n=14);turn('Cone band',[(.3,.106),(.43,.079)],'f7f5ef',n=14)
export('stad-cone',19)

# Football goal 3.6 wide, opening on +Z, with a hanging net.
begin('Goal')
W,H,D=3.6,1.75,1.1
for s in (-1,1):
    box('Post',s*W/2,H/2,0,.1,H,.1,'f8f8f5');beam('Top bar',(s*W/2,H,0),(s*W/2,H-.05,-.45),.05,steel);beam('Back stay',(s*W/2,H-.05,-.45),(s*W/2,.04,-D),.05,steel);beam('Ground bar',(s*W/2,.04,0),(s*W/2,.04,-D),.05,steel)
box('Crossbar',0,H,0,W+.1,.1,.1,'f8f8f5');beam('Back bar',(-W/2,.04,-D),(W/2,.04,-D),.05,steel)
net='eef1f2'
for i in range(1,12):
    x=-W/2+i*W/12;beam('Net',(x,H,-.03),(x,H-.06,-.45),.014,net);beam('Net',(x,H-.06,-.45),(x,.05,-D),.014,net)
for j in range(1,6):
    t=j/6;y,z=(H-.06)*(1-t)+.05*t,-.45-(D-.45)*t;beam('Net',(-W/2,y,z),(W/2,y,z),.014,net)
    for s in (-1,1):beam('Net',(s*W/2,y,z),(s*W/2,y,-.02),.014,net)
export('stad-goal',21)

begin('Floodlight')
turn('Mast foot',[(0,.2),(.25,.2),(.3,.1)],'8f959a',n=12);turn('Mast',[(.25,.085),(5.6,.06),(5.61,.004)],steel,n=10)
box('Lamp arm',0,5.55,.05,1.7,.09,.09,steel2)
for x in (-.6,0,.6):
    box('Lamp case',x,5.5,.16,.48,.36,.2,'4a5056');box('Lamp face',x,5.48,.265,.4,.29,.012,'glow_fff6d8')
box('Mast hatch',0,1.0,.088,.09,.3,.02,'8f959a')
export('stad-light',26)

begin('Ground fence')
box('Fence post',-1.17,.5,0,.06,1.0,.06,'f2f3f0')
for y in (.28,.62,.97):box('Fence rail',0,y,0,2.4,.05 if y<.9 else .07,.045 if y<.9 else .07,'f2f3f0')
export('stad-fence',29)
begin('Ground gate')
for s in (-1,1):
    box('Gate post',s*1.85,1.35,0,.2,2.7,.2,'f2f3f0');box('Gate cap',s*1.85,2.73,0,.26,.07,.26,'a8322c');box('Gate band',s*1.85,.5,0,.21,.4,.21,'a8322c')
box('Gate board',0,2.42,0,3.5,.56,.1,'a8322c');box('Gate rim',0,2.72,0,3.6,.05,.13,'f2f3f0');box('Gate rim',0,2.12,0,3.6,.05,.13,'f2f3f0')
export('stad-gate',32)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'stadium.blend'),compress=True)
