"""Beef bowl restaurant: U counters, stools, table sets and the open kitchen.
Blender -b --factory-startup --python tools/blender/gyudon.py"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
cream2,orange,deep,steel,dark='ffe9cf','ec8f3a','d8701f','b9c0c5','3a3a40'

def outline(w, l, r, inner=0, n=6):
    """U seen from above, open towards -Z. Counter-clockwise in the floor plane."""
    outer=[(-w,0)]
    for i in range(n+1):
        a=pi+i*pi/2/n
        outer.append((-w+r+r*cos(a),l-r-r*sin(a)))
    for i in range(n+1):
        a=pi/2-i*pi/2/n
        outer.append((w-r+r*cos(a),l-r+r*sin(a)))
    outer.append((w,0))
    if not inner:return outer
    e=l-(w-inner)
    q=.16
    return outer+[(inner,0),(inner,e-q),(inner-q,e),(-inner+q,e),(-inner,e-q),(-inner,0)]

# Half width 1.82, length 8.2. The open end meets the kitchen partition.
begin('U counter')
W,L=1.82,8.2
slab('Counter top',outline(W,L,.95,.87),.93,.07,cream2)
slab('Orange edge',outline(W-.02,L-.02,.93,.89),.8,.13,orange)
slab('Panel',outline(W-.34,L-.34,.62,1.02),.14,.66,'dcdcd8')
slab('Plinth',outline(W-.4,L-.4,.56,1.08),0,.14,'67676c')
# Guest side seams follow the straight runs, plus a foot rail.
for s in [-1,1]:
    for i in range(6):box('Panel seam',s*(W-.334),.47,.7+i*1.1,.012,.62,.025,'aeb2b2')
    beam('Foot rail',(s*(W-.2),.2,.2),(s*(W-.2),.2,L-1.05),.045,steel)
    for i in range(5):beam('Rail bracket',(s*(W-.2),.2,.5+i*1.55),(s*(W-.4),.2,.5+i*1.55),.03,steel)
    box('Bag shelf',s*(W-.17),.74,(L-1)/2,.3,.025,L-1.1,'c9b9a4')
    # Staff side: orange lower doors and a stainless service shelf.
    box('Service shelf',s*.83,.62,(L-1.1)/2,.16,.03,L-1.3,steel)
    for i in range(5):box('Service door',s*1.008,.42,.75+i*1.25,.02,.5,1.16,deep)
beam('Front foot rail',(-W+.95,.2,L-.2),(W-.95,.2,L-.2),.045,steel)
box('Front service door',0,.42,L-.985,1.5,.5,.02,deep)
export('gyudon-counter',0)

begin('Counter stool')
turn('Floor plate',[(0,.23),(.025,.225),(.05,.06)],steel)
turn('Post',[(.04,.045),(.5,.045)],'d6dadd',n=10)
turn('Foot ring',[(.2,.17),(.222,.18),(.24,.17),(.222,.16),(.2,.17)],steel)
for i in range(3):beam('Ring spoke',(0,.22,0),(.165*sin(i*tau/3),.22,.165*cos(i*tau/3)),.02,steel)
turn('Seat pan',[(.49,.1),(.52,.25),(.545,.27)],'8d1018')
turn('Seat pad',[(.535,.27),(.56,.285),(.6,.285),(.625,.255),(.632,.15),(.628,.004)],'d3131c')
turn('Seat piping',[(.592,.288),(.606,.29),(.618,.268)],'a50d16')
export('gyudon-stool',5)

begin('Table set')
box('Tray',0,.012,0,.62,.024,.25,'4a2a1c')
with Placed(-.18,.024,0):
    turn('Ginger jar',[(0,.085),(.1,.09),(.11,.085)],cream2,n=12)
    turn('Ginger',[(.105,.082),(.125,.05),(.135,.004)],'e0364a',n=9)
    turn('Ginger lid',[(.13,.092),(.15,.08),(.165,.025),(.19,.022),(.192,.002)],'glass_ffffff',n=12)
with Placed(.0,.024,.02):
    turn('Chilli gourd',[(0,.04),(.05,.052),(.1,.03),(.13,.036),(.16,.02),(.162,.002)],'b5311f',n=9)
    turn('Chilli cap',[(.15,.022),(.185,.018),(.186,.002)],'2c1b17',n=8)
with Placed(.12,.024,-.02):
    turn('Soy bottle',[(0,.042),(.1,.046),(.14,.02),(.17,.02)],'3b1a10',n=9)
    turn('Soy cap',[(.165,.026),(.2,.024),(.202,.002)],'cf2b22',n=8)
box('Chopstick case',.25,.07,0,.1,.1,.24,'7a3d20')
box('Chopstick lid',.25,.125,0,.108,.014,.25,'9b5a30')
for i in range(4):box('Chopsticks',.222+i*.018,.132,.02,.009,.012,.2,'e9c98d')
export('gyudon-set',6)

begin('Beef bowl')
turn('Bowl',[(0,.075),(.03,.08),(.035,.075),(.08,.15),(.15,.205),(.158,.205),(.15,.19)],'f6f3ea',n=16)
turn('Blue band',[(.1,.1715),(.128,.1905)],'2c5fa8',n=16)
turn('Rice edge',[(.145,.193),(.158,.17),(.163,.13)],'fffdf4',n=14)
for i in range(11):
    a=i*2.4
    r=.035+.011*i
    with Placed(r*sin(a),.158+.012*(i%3),r*cos(a),a):
        part('Beef',[(-.07,0,-.035),(.06,.012,-.04),(.075,.0,.03),(-.05,.016,.04),(0,.034,0)],
             [(0,1,4)[::-1],(1,2,4)[::-1],(2,3,4)[::-1],(3,0,4)[::-1]],'8a4a26' if i%3 else '6d3519')
for i in range(5):
    a=i*1.3+.5
    beam('Onion',(.06*sin(a),.192,.06*cos(a)),(.12*sin(a+.5),.186,.12*cos(a+.5)),.018,'e9d3a0')
turn('Ginger',[(0,.035),(.022,.03),(.032,.004)],'e0364a',.05,.186,-.04,7)
export('gyudon-bowl',7)

begin('Tea cup')
turn('Cup',[(0,.05),(.02,.052),(.13,.06),(.13,.05),(.11,.046)],'e8dcc4',n=10)
turn('Cup band',[(.05,.0555),(.075,.0575)],'7a3d20',n=10)
turn('Tea',[(.112,.05),(.113,.003)],'8f8a34',n=10)
export('gyudon-tea',7.6)

# Open kitchen, facing +Z. Six and a half metres of steel against the back wall.
begin('Kitchen line')
L=6.6
box('Range base',0,.42,0,L,.84,.82,steel)
box('Range top',0,.87,0,L+.04,.06,.88,'d5dadd')
box('Splashback',0,1.32,-.42,L,.86,.03,'cfd5d8')
for i in range(6):
    x=-2.75+i*1.1
    box('Range door',x,.46,.416,1.02,.62,.02,'aab2b8')
    box('Range pull',x,.72,.436,.5,.03,.03,'e5e9eb')
box('Kick',0,.05,.38,L,.1,.08,dark)
# The wide shallow beef pan with its two-handled rim.
with Placed(-1.95,.9,.02):
    turn('Beef pan',[(0,.42),(.05,.5),(.26,.54),(.28,.56),(.27,.5),(.2,.48)],'9aa2a8',n=18)
    turn('Broth',[(.2,.49),(.205,.004)],'7b3f1c',n=18)
    for i in range(20):
        a=i*2.4
        r=.09*(i**.5)
        with Placed(r*sin(a),.2,r*cos(a),a):
            part('Simmering beef',[(-.09,.0,-.05),(.08,.012,-.05),(.09,0,.045),(-.07,.014,.05),(0,.05,0)],
                 [(0,1,4)[::-1],(1,2,4)[::-1],(2,3,4)[::-1],(3,0,4)[::-1]],'8a4a26' if i%4 else 'd9bd86')
    for s in [-1,1]:beam('Pan handle',(s*.6,.24,-.12),(s*.6,.24,.12),.04,dark)
    beam('Ladle',(.12,.24,.1),(.52,.62,.24),.03,steel)
with Placed(-.45,.9,0):
    turn('Rice warmer',[(0,.4),(.04,.42),(.46,.42),(.48,.4)],'eceff0',n=18)
    turn('Warmer band',[(.2,.424),(.27,.424)],orange,n=18)
    turn('Warmer lid',[(.48,.43),(.54,.4),(.62,.16),(.63,.004)],'c5ccd0',n=18)
    box('Warmer knob',0,.66,0,.2,.05,.07,dark)
with Placed(.75,.9,0):
    turn('Miso pot',[(0,.27),(.03,.29),(.44,.29),(.46,.31),(.44,.27)],'9aa2a8',n=16)
    turn('Miso soup',[(.4,.28),(.402,.004)],'b98446',n=16)
    beam('Miso ladle',(.05,.4,0),(.28,.74,.1),.026,steel)
for i in range(3):
    for j in range(5):
        turn('Stacked bowl',[(0,.08),(.05,.15),(.09,.19),(.085,.17)],'f6f3ea' if j%2 else 'dfe7f2',1.65+i*.45,.9+j*.052,-.05,12)
# Shelf of bowls and a long hood with lamps.
for y in [1.86,2.3]:
    box('Wall shelf',.4,y,-.24,5.2,.04,.4,'d5dadd')
    for i in range(12):
        n=3+(i*5)%3
        for j in range(n):
            turn('Shelf bowl',[(0,.07),(.05,.13),(.085,.165),(.08,.15)],['f6f3ea','3b67ab','f6f3ea','b5311f'][(i+j)%4 if j==n-1 else 0],-2.0+i*.42,y+.02+j*.045,-.22,10)
hood=[(-3.3,0),(3.3,0),(3.3,.22),(3.05,.62),(-3.05,.62),(-3.3,.22)]
with Placed(0,2.78,.08):
    extrude('Extractor hood',hood,0,1.05,'c5ccd0')
    box('Hood lip',0,.03,.53,6.62,.07,.03,'e5e9eb')
    for i in range(4):box('Hood lamp',-2.3+i*1.53,-.012,.1,.8,.03,.16,'glow_fff1cf')
box('Order rail',.2,2.68,.63,5.6,.03,.03,steel)
for i in range(7):box('Order slip',-2.2+i*.62+.09*(i%2),2.58,.645,.13,.2,.008,'fffbe9')
export('gyudon-kitchen',12)

# Two-door reach-in refrigerator for the block behind the right-hand counter.
begin('Steel refrigerator')
box('Refrigerator',0,1.0,0,1.5,2.0,.72,'c2c9ce')
for s in [-1,1]:
    for y,h in [(.56,.86),(1.45,.84)]:
        box('Refrigerator door',s*.37,y,.37,.7,h,.03,'d8dde0')
        beam('Refrigerator handle',(s*.08,y-.16,.41),(s*.08,y+.16,.41),.03,dark)
box('Thermometer',.52,1.93,.375,.24,.07,.02,'glow_8fe3c0')
for s in [-1,1]:box('Foot',s*.65,.04,.2,.09,.08,.09,dark)
export('gyudon-fridge',17)
save('gyudon')
