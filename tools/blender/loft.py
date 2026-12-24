"""Attic of old toys: bamboo-fronted counter, net hammock, wall steps and a round window.
Blender -b --factory-startup --python tools/blender/loft.py"""
from pathlib import Path
exec((Path(__file__).parent/'seating.py').read_text(encoding='utf-8'))
timber,timber2,light='6a4430','4e3122','8a5c3e'
bamboo,bamboo2,bamboo3='6f7a24','55601a','8a9434'

# Counter 6.0 long, 1.45 deep, .92 high. Back at z=0, front faces +Z.
begin('Bamboo counter')
W,D,H=6.0,1.45,.92
box('Counter core',0,H/2,D/2-.05,W,H,D-.1,'2a2726');box('Counter top',0,H-.02,D/2,W,.05,D,'332f30');box('Top light',0,H+.007,D/2+.1,W-.3,.004,D-.6,'3d393a')
for r in range(4):
    y=.12+r*.225
    turn('Bamboo pole',[(0,.112),(W,.112)],(bamboo,bamboo2)[r%2],n=10);o=list(group.objects)[-1];o.data.transform(Matrix.Rotation(pi/2,4,'Y'));o.data.transform(Matrix.Translation((-W/2,-(D-.02),y)))
    beam('Pole shine',(-W/2+.05,y+.07,D+.062),(W/2-.05,y+.07,D+.062),.02,bamboo3)
    for i in range(6):
        x=-W/2+.55+i*1.0+.28*(r%2)
        turn('Node',[(0,.12),(.035,.12)],'3f4812',n=10);o=list(group.objects)[-1];o.data.transform(Matrix.Rotation(pi/2,4,'Y'));o.data.transform(Matrix.Translation((x,-(D-.02),y)))
for i in range(4):box('Lashing',-2.7+i*1.8,.46,D+.1,.05,.86,.03,'b08a4a')
export('loft-counter',0)

# Standing on the counter, from the back corner forward: dolls, windmills and marbles.
begin('Kokeshi dolls')
def kokeshi(x,z,s,body,band,hair,ears=False):
    with Placed(x,0,z,.12*sin(x*9)):
        turn('Doll body',[(0,.12*s),(.03*s,.13*s),(.3*s,.1*s),(.52*s,.12*s),(.56*s,.07*s)],body,n=14)
        for y in (.08,.44):turn('Doll band',[(y*s,.128*s if y<.2 else .117*s),((y+.035)*s,.125*s if y<.2 else .121*s)],band,n=14)
        for i in range(3):extrude('Petal',[(-.03*s+(i-1)*.045*s,.26*s),(.03*s+(i-1)*.045*s,.26*s),((i-1)*.07*s,.35*s)],.108*s,.012,band)
        turn('Doll head',[(.55*s,.08*s),(.6*s,.155*s),(.72*s,.185*s),(.84*s,.15*s),(.9*s,.004)],'f0dcb4',n=16)
        if hair:turn('Doll hair',[(.78*s,.176*s),(.85*s,.15*s),(.905*s,.004)],hair,n=16);box('Fringe',0,.8*s,.165*s,.16*s,.05*s,.03*s,hair)
        if ears:
            for t in (-1,1):extrude('Doll ear',[(t*.1*s-.05*s,.83*s),(t*.1*s+.05*s,.83*s),(t*.115*s,.97*s)],0,.05*s,'f0dcb4')
        for t in (-1,1):beam('Doll eye',(t*.045*s,.72*s,.182*s),(t*.095*s,.725*s,.168*s),.014,'1d1512');box('Cheek',t*.115*s,.67*s,.152*s,.035*s,.025*s,.012,'e0785a')
        beam('Smile',(-.025*s,.665*s,.186*s),(.025*s,.665*s,.186*s),.013,'b3261c')
kokeshi(-1.05,.42,1.05,'f3e6c4','c4202c','1d1512',True);kokeshi(-.72,.28,1.2,'efe0ba','8a5a34','3a3230');kokeshi(-.4,.5,1.1,'e9d3a2','2f7a4a',None)
kokeshi(-.05,.42,1.0,'d99a34','6a7a2a',None);kokeshi(-.62,.82,.95,'d9302a','f3e6c4',None,True)
def windmill(x,z,h,c):
    beam('Windmill stick',(x,.05,z),(x,h,z),.022,'d9b06e')
    for i in range(5):
        a=i*tau/5
        with Placed(x,h,z+.03):
            p=[(0,0),(.17*cos(a-.35),.17*sin(a-.35)),(.2*cos(a+.15),.2*sin(a+.15)),(.09*cos(a+.7),.09*sin(a+.7))]
            extrude('Windmill sail',p,0,.012,c[i%2])
    turn('Windmill hub',[(0,.025),(.03,.02),(.031,.004)],'f3e6c4',n=8);upright([list(group.objects)[-1]],x,h,z+.04)
box('Windmill rack',.68,.03,.38,.86,.06,.14,'7a4c2c')
windmill(.4,.38,.62,('4a62b8','7a8ed8'));windmill(.7,.36,.86,('d9302a','f0b01e'));windmill(.98,.4,.58,('4f9a4a','9ac85a'))
for i,(x,z,c) in enumerate(((.25,.85,'8a93a8'),(.42,.74,'c9b86a'),(.55,.9,'2f5dc8'),(.36,1.0,'b84a5a'),(.68,.78,'2f8a5a'),(.72,1.0,'3aa0b8'))):
    turn('Marble',[(0,.02),(.03,.062),(.08,.072),(.12,.045),(.14,.004)],c,x,0,z,10);turn('Marble glint',[(.118,.03),(.1285,.004)],'f7f5f0',x-.012,0,z+.012,6)
export('loft-dolls',5)

# Middle: stuffed sea lion, tea-drinking cat, beckoning cat, paper ball.
begin('Lucky cats')
with Placed(-1.05,0,.78,.25):
    turn('Sea lion',[(-.5,.03),(-.36,.13),(-.05,.2),(.25,.19),(.42,.13),(.5,.004)],'5a3a26',n=12)
    o=list(group.objects)[-1];o.data.transform(Matrix.Rotation(-pi/2,4,'Y'));o.data.transform(Matrix.Translation((0,0,.17)))
    for s in (-1,1):slab('Flipper',[(-.02,s*.14),(.16,s*.34),(.24,s*.3),(.18,s*.12)][::s],.02,.04,'4a2e1e');slab('Tail fin',[(.44,s*.02),(.66,s*.16),(.7,s*.08),(.5,0)][::s],.06,.04,'4a2e1e')
    for s in (-1,1):box('Seal eye',-.42,.23,s*.07,.03,.03,.02,'1d1512');beam('Whisker',(-.47,.16,s*.03),(-.5,.15,s*.14),.01,'e6dcc4')
def cat_head(y,r,c='eefaff'):
    turn('Cat head',[(y-r*.8,r*.5),(y-r*.4,r*.95),(y,r*1.05),(y+r*.5,r*.8),(y+r*.8,.004)],c,n=16)
    for s in (-1,1):extrude('Cat ear',[(s*r*.62-r*.3,y+r*.42),(s*r*.62+r*.3,y+r*.36),(s*r*.72,y+r*1.2)],0,r*.4,c)
with Placed(-.12,0,.72,-.05):
    turn('Tea cat',[(0,.2),(.06,.24),(.26,.21),(.42,.14)],'e6e2dc',n=16);cat_head(.56,.2,'e6e2dc')
    for s in (-1,1):box('Eye',s*.08,.59,.19,.02,.03,.02,'1d1512');beam('Tea arm',(s*.17,.3,.08),(s*.06,.22,.24),.07,'e6e2dc')
    for s in (-1,1):beam('Mouth',(0,.53,.207),(s*.035,.515,.204),.012,'1d1512')
    turn('Green tea',[(.14,.05),(.27,.06),(.27,.045),(.25,.004)],'7a9a3a',0,0,.27,10)
with Placed(.62,0,.76,-.08):
    turn('Lucky cat',[(0,.26),(.08,.31),(.34,.27),(.56,.18)],'eefaff',n=18);cat_head(.75,.25,'eefaff')
    turn('Collar',[(.53,.2),(.58,.205),(.59,.19)],'d9202a',n=18);turn('Bell',[(-.05,.01),(-.03,.05),(.03,.05),(.05,.01)],'e0a81e',0,.5,.2,10)
    beam('Raised arm',(.22,.42,.06),(.33,.86,.1),.12,'eefaff');beam('Paw',(.33,.84,.1),(.31,.95,.15),.13,'eefaff');beam('Coin arm',(-.2,.4,.08),(-.12,.28,.26),.1,'eefaff')
    extrude('Gold coin',[(.09*cos(i*tau/14),.26+.17*sin(i*tau/14)) for i in range(14)],.3,.03,'e0b23c')
    for i,ch in enumerate('千人'):lettering(ch,0,.32-i*.12,.32,.11,.01,'4a2a10')
    for s in (-1,1):turn('Round eye',[(0,.035),(.01,.03),(.011,.004)],'1d1512',n=10);upright([list(group.objects)[-1]],s*.1,.8,.232)
    for a,b in (((-.05,.7),(-.035,.78)),((-.035,.78),(.035,.78)),((.035,.78),(.05,.7)),((-.075,.7),(.075,.7)),((-.075,.7),(-.075,.665)),((.075,.7),(.075,.665))):beam('Mouth',(*a,.262),(*b,.262),.016,'1d1512')
    for i in range(2):box('Paw toe',-.16+i*.32,.05,.26,.14,.09,.14,'eefaff')
with Placed(.22,0,.3):
    for i in range(8):
        a0,a1=i*tau/8,(i+1)*tau/8;pts=[];ys=[(0,.02),(.06,.15),(.19,.22),(.33,.15),(.4,.02)]
        for y,r in ys:pts+=[(r*sin(a0),y,r*cos(a0)),(r*sin(a1),y,r*cos(a1))]
        part('Paper ball',pts,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(4)],('d9302a','f3f1ea','2f8a5a','f3f1ea','e0a81e','f3f1ea','2f5dc8','f3f1ea')[i])
export('loft-cats',9)

# Front end: battledores, kendama, nodding dog and spinning tops.
begin('Old games')
def battledore(x,z,body,ears,face):
    with Placed(x,0,z,.08):
        before=set(group.objects)
        beam('Bat handle',(0,0,0),(0,.24,0),.055,body);extrude('Bat',[(-.09,.2),(.09,.2),(.14,.74),(-.14,.74)],0,.045,body)
        if ears:
            for s in (-1,1):extrude('Bat ear',[(s*.09-.045,.73),(s*.09+.045,.73),(s*.1,.84)],0,.04,body)
        for s in (-1,1):beam('Bat eye',(s*.03,.52,.026),(s*.07,.53,.026),.012,face)
        beam('Bat mouth',(-.025,.46,.026),(.025,.46,.026),.012,face)
        for o in [v for v in group.objects if v not in before]:
            o.data.transform(o.matrix_basis);o.matrix_basis=Matrix();o.data.transform(Matrix.Rotation(-.14,4,'X'))
battledore(-.95,.3,'8a6a1c',False,'2a1a10');battledore(-.55,.3,'3a2420',False,'d9c39a');battledore(-.15,.32,'cdb184',False,'2a1a10');battledore(.24,.32,'c08a24',True,'2a1a10')
box('Bat hair',-.15,.73,.31,.2,.07,.055,'1d1512')
for x,z,c in ((-.72,.7,'d9486a'),(-.6,.86,'2fa0b8')):
    turn('Shuttle seed',[(0,.015),(.02,.035),(.05,.02)],'1d1512',x,0,z,8)
    for i in range(4):
        a=i*pi/2;beam('Shuttle feather',(x,.04,z),(x+.07*sin(a),.17,z+.07*cos(a)),.03,(c,'e0c04a')[i%2])
with Placed(-.25,0,.86,.4):
    turn('Kendama handle',[(0,.07),(.03,.06),(.09,.03),(.34,.035),(.42,.03)],'9a5a34',n=12)
    turn('Kendama cups',[(-.17,.09),(-.13,.075),(0,.045),(.13,.075),(.17,.1),(.15,.06)],'8a4c2a',n=12);o=list(group.objects)[-1];o.data.transform(Matrix.Rotation(pi/2,4,'Y'));o.data.transform(Matrix.Translation((0,0,.36)))
    turn('Kendama ball',[(.42,.02),(.45,.09),(.53,.125),(.61,.09),(.65,.02)],'d9402a',n=14)
with Placed(.5,0,.82,-.35):
    turn('Dog body',[(-.26,.06),(-.2,.13),(0,.16),(.2,.13),(.27,.05)],'e2e0dc',n=12);o=list(group.objects)[-1];o.data.transform(Matrix.Rotation(pi/2,4,'Y'));o.data.transform(Matrix.Translation((0,0,.3)))
    for x in (-.17,.17):
        for s in (-1,1):beam('Dog leg',(x,.22,s*.08),(x,.02,s*.09),.07,'e2e0dc')
    turn('Dog head',[(.36,.06),(.4,.13),(.5,.15),(.59,.08),(.61,.004)],'eceae6',.33,0,0,12);beam('Snout',(.42,.46,0),(.54,.44,0),.1,'eceae6');box('Dog nose',.6,.46,0,.03,.05,.06,'1d1512')
    for s in (-1,1):box('Dog ear',.3,.5,s*.14,.09,.17,.03,'b9b5ae');box('Dog eye',.46,.52,s*.06,.02,.03,.02,'1d1512')
    beam('Dog tail',(-.26,.36,0),(-.36,.52,0),.045,'e2e0dc')
def top(x,z,r,c1,c2,lean):
    with Placed(x,0,z,lean):
        before=set(group.objects)
        turn('Spinning top',[(0,.01),(.06,.03),(.1,r),(.15,r*1.02),(.17,r*.85)],c1,n=20);turn('Top ring',[(.171,r*.8),(.174,r*.5)],c2,n=20);turn('Top ring',[(.175,r*.5),(.178,.02),(.26,.018),(.261,.003)],c1,n=12)
        for o in [v for v in group.objects if v not in before]:o.data.transform(Matrix.Rotation(.3,4,'X'))
top(1.0,.86,.2,'d9486a','f0a81e',.3);top(1.28,.62,.11,'8a5ab8','f3e6c4',1.4)
beam('Bamboo copter stick',(.75,.03,1.12),(1.02,.03,1.2),.02,'d9b06e');beam('Bamboo copter blade',(.68,.05,1.02),(.8,.05,1.24),.04,'cdb184')
export('loft-games',13)

# Net hammock 4.3 long hung between two hooks. Ends at (+-2.15, 0), sags to -1.05.
begin('Net hammock')
L,n,m=4.3,14,6
def net(i,j):
    u=i/n;v=j/m*2-1
    spread=.52*sin(pi*u)**.7 if 0<u<1 else 0
    return (-L/2+L*u,-1.05*sin(pi*u)+.3*sin(pi*u)*v*v,spread*v)
for j in range(m+1):
    for i in range(n):beam('Net rope',net(i,j),net(i+1,j),.034 if j in (0,m) else .018,'a5783a' if j in (0,m) else 'c49a56')
for i in range(1,n):
    for j in range(m):beam('Net mesh',net(i,j),net(i+1 if i<n-1 and j%2 else i,j+1),.016,'b88c48')
for s in (-1,1):turn('Hook',[(0,.05),(.05,.05),(.051,.004)],'3a3230',s*L/2,-.02,0,8)
export('loft-net',18)

# Wall step: thick board 1.5 wide, .8 deep with cut corners. Back at z=0, top at y=0.
begin('Wall step')
slab('Step board',[(-.75,0),(-.75,.55),(-.5,.8),(.5,.8),(.75,.55),(.75,0)],-.14,.14,timber)
slab('Step face',[(-.7,.03),(-.7,.53),(-.48,.75),(.48,.75),(.7,.53),(.7,.03)],0,.008,'7a5240')
for s in (-1,1):beam('Step bracket',(s*.5,-.14,.52),(s*.5,-.55,.03),.07,timber2)
export('loft-step',21)

# Round window ring, 2.0 across. Back at z=0, view is painted in the game.
begin('Round window')
turn('Bamboo ring',[(0,1.16),(.16,1.14),(.2,1.06),(.18,1.0),(.02,.98)],bamboo,n=36);upright([list(group.objects)[-1]],0,0,0)
turn('Ring groove',[(.165,1.143),(.18,1.11)],bamboo2,n=36);upright([list(group.objects)[-1]],0,0,0)
for i in range(4):
    a=i*pi/2+.5;box('Ring lashing',1.08*cos(a),1.08*sin(a),.19,.14,.14,.04,'b08a4a')
box('Window bar',0,0,.05,.05,1.98,.05,timber2);box('Window bar',0,0,.05,1.98,.05,.05,timber2)
export('loft-window',24)

# Squid kite with paper streamers. Back at z=0, 1.9 tall.
begin('Squid kite')
extrude('Kite head',[(-.42,.62),(.42,.62),(0,1.25)],.05,.03,'7a5f78');extrude('Kite body',[(-.33,-.3),(.33,-.3),(.3,.62),(-.3,.62)],.05,.03,'8a6e88')
beam('Kite spar',(-.42,.62,.08),(.42,.62,.08),.03,'d9b06e');beam('Kite spar',(0,-.3,.08),(0,1.22,.08),.025,'d9b06e')
for s in (-1,1):turn('Kite eye',[(0,.1),(.01,.1),(.011,.004)],'f3f1ea',n=14);upright([list(group.objects)[-1]],s*.13,.06,.07);turn('Kite pupil',[(0,.045),(.01,.045),(.011,.004)],'1d1512',n=10);upright([list(group.objects)[-1]],s*.13,.05,.082)
for i in range(6):
    x=-.28+i*.112
    for j in range(4):box('Streamer',x+.02*sin(j*2+i),-.44-j*.24,.05+.015*(j%2),.075,.25,.01,('8a6e88','7a5f78')[i%2])
export('loft-kite',27)

# Coiled straw mat .95 across.
begin('Straw mat')
turn('Mat base',[(0,.47),(.03,.49),(.07,.47),(.071,.09)],'8a6426',n=26)
for i in range(6):r=.45-i*.063;turn('Coil',[(.07,r),(.088,r-.018),(.07,r-.045)],('b5883c','a5782f')[i%2],n=26)
turn('Mat hole',[(.071,.1),(.072,.004)],'4a3214',n=16)
export('loft-mat',29)

# Floor hatch with the head of a ladder and a rope rail. 1.3 square.
begin('Floor hatch')
box('Hatch dark',0,.012,0,1.2,.02,1.0,'0f0c0b')
for s in (-1,1):box('Hatch rim',s*.64,.05,0,.1,.1,1.2,timber2);box('Hatch rim',0,.05,s*.55,1.38,.1,.1,timber2)
for s in (-1,1):beam('Ladder rail',(s*.3,.0,.1),(s*.3,1.15,-.38),.08,light)
for i in range(4):beam('Ladder rung',(-.3,.14+i*.29,.04-i*.12),(.3,.14+i*.29,.04-i*.12),.06,timber)
box('Hatch lid',0,.62,-.66,1.2,1.1,.06,timber);
for y in (.3,.94):box('Lid batten',0,y,-.62,1.1,.1,.03,timber2)
export('loft-hatch',32)

# Pierced pottery lamp.
begin('Pot lamp')
turn('Pot',[(0,.17),(.04,.21),(.2,.31),(.38,.3),(.5,.22),(.53,.23),(.55,.22),(.54,.18),(.45,.2)],'4a4a62',n=20);turn('Glow',[(.46,.2),(.47,.004)],'glow_ffc070',n=18)
for r in range(2):
    for i in range(9):
        a=i*tau/9+r*.35;y=.2+r*.15
        turn('Pierced hole',[(0,.035),(.012,.033),(.013,.004)],'glow_ffb050',n=6)
        o=list(group.objects)[-1];upright([o]);o.data.transform(Matrix.Rotation(a,4,'Z'));o.data.transform(Matrix.Translation((.302*sin(a),-.302*cos(a),y)))
export('loft-lamp',34)

# Contents of the wall recess: folded bedding, toy trunk and rolled posters. 3.4 wide.
begin('Stored things')
for i,c in enumerate(('d9c7a0','7a93b8','e6dcc4','b8606a')):box('Folded bedding',-.95,.12+i*.2,.36,1.2,.18,.6,c);box('Fold',-.95,.12+i*.2,.665,1.16,.03,.02,'8a7450')
box('Toy trunk',.55,.27,.36,1.1,.5,.6,'7a3a24');box('Trunk lid',.55,.56,.36,1.16,.1,.66,'8f4a2e');box('Trunk plate',.55,.44,.67,.14,.14,.02,'e0b23c')
for s in (-1,1):box('Trunk band',.55+s*.4,.33,.366,.07,.6,.64,'d9a24a')
for i in range(3):beam('Rolled poster',(1.3+i*.12,.02,.3),(1.36+i*.12,1.0-.1*i,.2),.09,('f3ead0','c9d6e0','e6c4b4')[i])
box('Wicker basket',.55,.78,.36,.56,.34,.46,'c49a56')
for i in range(3):box('Wicker weave',.55,.68+i*.1,.36,.575,.02,.475,'a5783a')
export('loft-stored',37)
save('loft')
