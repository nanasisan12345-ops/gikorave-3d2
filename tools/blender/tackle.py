"""The tackle cart of the fishing pier: rods to lend, bait in a cool box, nets and glass floats. Its front
is +Z, the ground y=0. The fish on the mast turns with the wind.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/tackle.py"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
teal,navy,oak,oak2,oak3,brass,rope='2f7f86','1f3f5a','c98f56','a8703f','7d5230','d9a24a','c9a875'

begin('Tackle cart')
# --- box on two large and two small wheels
box('Chassis',0,.34,0,1.62,.07,.84,oak3)
for i in range(5): box('Front plank',0,.44+i*.098,.42,1.62,.092,.035,(oak,oak2)[i%2])
for i in range(5): box('Back plank',0,.44+i*.098,-.42,1.62,.092,.035,(oak2,oak)[i%2])
for s in (-1,1):
    for i in range(5): box('Side plank',s*.80,.44+i*.098,0,.035,.092,.84,(oak,oak2)[(i+1)%2])
    for z in (-.42,.42): box('Corner',s*.80,.66,z,.062,.62,.062,navy)
box('Counter',0,.925,0,1.76,.05,.96,oak); box('Counter edge',0,.925,.485,1.78,.075,.025,navy)
def wheel(x,z,r):
    n=14
    for i in range(n):
        a,b=i*tau/n,(i+1)*tau/n
        extrude('Rim',[(r*cos(a)+0,r+r*sin(a)),(r*cos(b),r+r*sin(b)),((r-.045)*cos(b),r+(r-.045)*sin(b)),((r-.045)*cos(a),r+(r-.045)*sin(a))][::1],0,.05,navy)
    parts=list(group.objects)[-n:]
    for i in range(4):
        a=i*pi/4; parts.append(beam('Spoke',(-(r-.03)*cos(a),r-(r-.03)*sin(a),0),((r-.03)*cos(a),r+(r-.03)*sin(a),0),.028,brass))
    parts.append(box('Hub',0,r,0,.09,.09,.10,brass))
    move(parts,x,0,z)
for s in (-1,1): wheel(s*.50,.475,.245)
# --- on the counter: bait boxes with a lid of glass, scales, a bell
for i,(c,d) in enumerate((('f3d9b0','c98a64'),('ffd9cf','f08a78'),('cfe6ee','7fb2cc'))):
    x=-.60+i*.27; box('Bait box',x,.985,.26,.24,.07,.30,'fbf6ea')
    box('Bait',x,1.022,.26,.20,.012,.26,c)
    for j in range(7): box('Bait bit',x-.065+.045*(j%4),1.034,.17+.075*(j//2%3)+.02*(j%2),.036,.018,.018,d)
box('Card',-.33,1.10,.115,.62,.15,.02,'fff6dc')
# cool box
box('Cool box',.47,1.075,.12,.52,.25,.36,'3f86b8'); box('Cool lid',.47,1.225,.12,.55,.06,.39,'f7f5ee'); box('Cool grip',.47,1.268,.12,.22,.025,.05,'3f86b8'); box('Cool latch',.47,1.18,.305,.07,.06,.02,brass)
# --- two masts with the board between them and the rods fanned out behind
for s in (-1,1): box('Mast',s*.80,1.62,-.38,.06,1.42,.06,navy)
box('Rail',0,1.30,-.38,1.60,.05,.05,oak3); box('Rail',0,1.72,-.38,1.60,.05,.05,oak3)
for i in range(7):
    x=-.66+i*.22; c=('c79a4a','2a6f9c','c79a4a','7a1f2c','c79a4a','2a6f9c','c79a4a')[i]; t=(i-3)*.045
    beam('Rod grip',(x,.96,-.33),(x+t*.25,1.32,-.33),.036,'d6ae7c'); beam('Rod',(x+t*.25,1.32,-.33),(x+t*1.6,2.72-.05*abs(i-3),-.35),.016,c); beam('Rod tip',(x+t*1.6,2.72-.05*abs(i-3),-.35),(x+t*1.95,2.98-.05*abs(i-3),-.36),.012,'ff6a48')
# --- striped awning over the counter, leaning to the walk
for i in range(8):
    x=-.875+i*.25; c=('fff1d2',teal)[i%2]
    part('Awning',[(x-.125,2.34,-.40),(x+.125,2.34,-.40),(x+.125,2.12,.40),(x-.125,2.12,.40),(x-.125,2.31,-.40),(x+.125,2.31,-.40),(x+.125,2.09,.40),(x-.125,2.09,.40)],[(3,2,1,0),(4,5,6,7),(2,3,7,6),(0,1,5,4),(1,2,6,5),(3,0,4,7)],c)
    extrude('Valance',[(x-.125,1.98),(x,1.94),(x+.125,1.98),(x+.125,2.115),(x-.125,2.115)],.405,.02,c)
for s in (-1,1): beam('Awning arm',(s*.80,1.78,-.36),(s*.84,2.09,.37),.035,navy)
box('Mast top',0,2.345,-.40,1.84,.05,.05,navy)
# --- glass floats and a net at the side, a bucket and a landing net on the ground
for x,y,z,r,c in ((.93,1.52,-.30,.10,'63bfae'),(.96,1.30,-.24,.12,'e2794f'),(.92,1.12,-.33,.09,'63bfae')):
    turn('Float',[(y-r,.004),(y-r*.72,r*.70),(y,r),(y+r*.72,r*.70),(y+r,.004)],c,x,0,z,12); beam('Rope',(x,y+r,z),(.86,1.92,-.36),.012,rope)
turn('Bucket',[(.0,.10),(.24,.135),(.245,.12),(.02,.09)],'d8543f',-.98,0,.26,14); turn('Water',[(.185,.004),(.186,.118)],'6fc6dc',-.98,0,.26,14)
beam('Net pole',(-.93,.02,-.12),(-.90,1.52,-.34),.028,oak2)
for i in range(12):
    a,b=i*tau/12,(i+1)*tau/12; beam('Net hoop',(-.90+.16*cos(a),1.68+.16*sin(a),-.36),(-.90+.16*cos(b),1.68+.16*sin(b),-.36),.018,brass)
for i in range(-2,3):
    h=.15*sqrt(max(0,1-(i/2.7)**2)) if 'sqrt' in globals() else .15*(max(0,1-(i/2.7)**2))**.5
    beam('Net',(-.90+i*.055,1.68-h,-.37),(-.90+i*.055,1.68+h,-.37),.006,'fff6dc'); beam('Net',(-.90-h,1.68+i*.055,-.37),(-.90+h,1.68+i*.055,-.37),.006,'fff6dc')
# --- board: the name above the awning, drawn in the game
box('Name board',0,2.56,-.30,1.50,.36,.05,navy); box('Name rim',0,2.755,-.30,1.56,.035,.07,brass); box('Name rim',0,2.365,-.30,1.56,.035,.07,brass)
# --- lantern for the evening
box('Lantern hook',.70,2.00,.30,.02,.16,.02,navy); box('Lantern cap',.70,1.93,.30,.15,.03,.15,navy); box('Lantern',.70,1.835,.30,.11,.16,.11,'glow_ffd58a'); box('Lantern foot',.70,1.745,.30,.14,.025,.14,navy)
box('Vane post',-.62,2.80,-.38,.035,.94,.035,navy); box('Vane knob',-.62,3.28,-.38,.07,.05,.07,brass)
export('tackle-cart',0)

begin('Tackle vane')
extrude('Fish',[(-.34,.0),(-.24,.085),(-.06,.115),(.12,.075),(.21,.022),(.36,.12),(.32,.0),(.36,-.12),(.21,-.022),(.12,-.075),(-.06,-.115),(-.24,-.085)],0,.05,'e2794f')
extrude('Fin',[(-.10,.10),(-.02,.19),(.08,.09)],0,.035,'f7d9a0'); extrude('Fin',[(-.08,-.10),(.0,-.17),(.06,-.09)],0,.035,'f7d9a0')
for s in (-1,1): box('Eye',-.235,.028,s*.028,.05,.05,.012,'fff8e6'); box('Pupil',-.238,.028,s*.036,.024,.024,.010,'16202c'); box('Gill',-.15,.0,s*.028,.016,.12,.010,'b24d2f')
box('Pin',0,-.15,0,.03,.12,.03,brass)
export('tackle-vane',3)
# --- a dinghy, keel up on two logs
begin('Shore boat')
rows=[]
for i in range(9):
    t=i/8; x=-1.5+3.0*t; w=.58*(max(.0,1-abs((t-.42)/.62)**2.6))**.55 if t<.99 else .02; low=.17+.13*(abs(t-.42)/.58)**2; top=.66-.10*(abs(t-.42)/.58)**2.4
    rows.append([(x,low,-w),(x,low+.09,-w*.985),(x,low+(top-low)*.62,-w*.80),(x,top-.03,-.05),(x,top-.03,.05),(x,low+(top-low)*.62,w*.80),(x,low+.09,w*.985),(x,low,w)])
for j,c in enumerate((oak,'f4ead2','3f93a6','2f7f86','3f93a6','f4ead2',oak)):
    v=[p for r in rows for p in (r[j],r[j+1])]; part('Strake',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(8)],c)
part('Stern',rows[0],[tuple(range(8))],oak2); part('Hollow',[p for r in rows for p in (r[0],r[7])],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(8)],oak3)
beam('Keel',(-1.44,.60,0),(1.02,.63,0),.06,oak2); beam('Keel',(1.0,.63,0),(1.48,.36,0),.06,oak2)
for x in (-.85,.75): beam('Log',(x,.085,-.80),(x+.08,.085,.80),.17,'8d7860')
beam('Oar',(-1.15,.03,.98),(1.05,.05,.86),.045,oak); box('Oar blade',1.22,.055,.85,.46,.03,.15,'f4ead2')
export('shore-boat',6)
save('tackle')
