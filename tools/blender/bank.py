"""The bank at the end of the shopping street: its building, the parts of it that move
and the fittings of the banking hall. After branches of Japanese regional banks
(SHOP_REFERENCES.md): a low block with deep upright fins, a lit name band, the cash
corner beside the sliding doors, and a hall with timber slats behind the counters.
The street is on +Z, the wall line is z=0. Fittings stand on y=0 and face +Z.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/bank.py
"""
from pathlib import Path
from random import Random
from mathutils import Matrix
exec((Path(__file__).parent/'shopkit.py').read_text(encoding='utf-8'))

tile,joint,pale='d9c8ae','c2ae92','efe6d6'
teal,deep,bronze='1b6a72','124c55','54463b'
oak,oak2,top='b98554','94643b','f3efe6'
W,D=3.95,-7.4


def both(f):
    for s in (-1,1):f(s)


def out(name):
    offset[0]+=14;export(name,offset[0])


# ---- The building ----------------------------------------------------------
begin('Bank')
atm=(-3.5,-1.6,.0,2.5,'glow_e6f4f0');gate=(-1.15,1.15,0,2.62,'glow_ffe9c4');pane=(1.65,3.5,.5,2.55,'glow_ffe2b4')
block('Body',-W,W,0,7.2,D,-1.3,tile)
wall(-W,W,0,3.4,-1.3,0,tile,[atm,gate,pane])
for a,b,c,d,light in (atm,gate,pane):
    block('Room',a,b,c,d,-1.3,-1.27,light)
    if c<.2:block('Floor',a,b,c,.05,-1.3,.02,'8d9395')
# Tiles laid in courses, with a plinth of dark stone.
for x0,x1 in ((-W,-3.5),(-1.6,-1.15),(1.15,1.65),(3.5,W)):
    block('Plinth',x0,x1,0,.46,0,.05,'7f7a76')
    for i in range(7):block('Course',x0,x1,.72+i*.38,.745+i*.38,0,.012,joint)
block('Plinth',1.65,3.5,0,.46,0,.05,'7f7a76')
both(lambda s:[block('Side plinth',*sorted((s*W,s*(W+.05))),0,.46,D,.05,'7f7a76')]+[block('Side course',*sorted((s*W,s*(W+.012))),.72+i*.52,.75+i*.52,D+.02,-.02,joint) for i in range(12)])
# Cash corner: two machines under a lit board, seen through the glass.
for x in (-3.02,-2.1):
    block('Machine',x-.36,x+.36,.05,1.32,-1.25,-.72,'e9ecea');block('Machine foot',x-.36,x+.36,.05,.3,-.74,-.7,teal)
    side('Screen',[(-.72,1.05),(-.66,1.05),(-.86,1.5),(-.92,1.5)],x-.27,x+.27,'glow_7fd0dc');block('Hood',x-.4,x+.4,1.62,1.98,-1.25,-.78,teal);block('Hood light',x-.34,x+.34,1.68,1.92,-.78,-.765,'glow_fdf6da')
block('Between',-2.6,-2.52,.05,1.7,-1.25,-.5,oak);glaze(-3.5,-1.6,.02,2.5,3,1,bronze,-.04)
box('Rail',-2.55,.95,.0,1.86,.05,.05,'c9cfd0')
# Banking hall behind the entrance: slats, counter and a plant.
for i in range(14):x=-1.08+i*.166;block('Slat',x-.035,x+.035,.05,2.55,-1.26,-1.18,oak)
block('Hall counter',-.95,.95,.05,.92,-1.18,-.86,oak2);block('Hall counter top',-1.0,1.0,.92,.98,-1.2,-.8,top)
for s in (-1,1):
    x=s*.9;block('Side light',x-.24,x+.24,.1,2.35,-.075,-.055,'glow_dcefee');
    for q in (-.25,.25):block('Gate frame',x+q-.03,x+q+.03,0,2.4,-.13,-.0,bronze)
block('Gate head',-1.15,1.15,2.38,2.62,-.2,.02,bronze);block('Gate eye',-.12,.12,2.42,2.5,.02,.07,'20282c')
box('Mat',0,.056,-.42,1.7,.012,.7,'3f5a5c')
# Right hand window: posters, slats of a blind and a low planting trough.
glaze(1.65,3.5,.5,2.55,2,1,bronze)
for i in range(5):block('Blind',1.7,3.45,2.44-i*.11,2.47-i*.11,-.2,-.12,'f6f1e6')
for x,c,k in ((2.1,'2f7f8a','f6d36a'),(3.02,'e79a55','fff3d6')):
    box('Poster',x,1.25,-.17,.6,.86,.02,c);front('Poster sun',oval(x,1.4,.17,n=12),-.16,-.15,k);box('Poster band',x,.93,-.155,.5,.12,.01,k)
block('Trough',1.62,3.52,.05,.42,.05,.3,'8b6a4d')
for i in range(9):dome('Trough leaf',1.76+i*.205,.4,.18,.13,.2+.05*(i%3),('4e894a','6fa24b','3d7748')[i%3],6,2)
# Name band over the whole front, lit from below, with a canopy at the door.
block('Name band',-W-.04,W+.04,3.34,4.36,-.05,.26,teal);block('Band edge',-W-.07,W+.07,4.36,4.46,-.1,.32,'d7dcdb');block('Band edge',-W-.07,W+.07,3.26,3.34,-.1,.32,'d7dcdb')
block('Band light',-W+.2,W-.2,3.235,3.26,.18,.26,'glow_fff0c8')
plan('Canopy',[(-1.6,.26),(-1.6,1.05),(-1.4,1.22),(1.4,1.22),(1.6,1.05),(1.6,.26)],2.72,2.86,'e4e2da');plan('Canopy soffit',[(-1.5,.28),(-1.5,1.0),(-1.36,1.12),(1.36,1.12),(1.5,1.0),(1.5,.28)],2.69,2.72,oak)
for x in (-.9,0,.9):box('Down light',x,2.682,.72,.17,.012,.17,'glow_fff3cf')
both(lambda s:beam('Canopy stay',(s*1.3,2.86,1.05),(s*1.3,3.32,.3),.045,bronze))
# Upper floor: deep fins of pale stone, warm windows far behind them.
block('Upper sill',-1.95,W,4.46,4.62,-.75,.1,pale);block('Upper head',-1.95,W,6.86,7.2,-1.3,.1,pale)
block('Upper back',-1.95,W,4.62,6.86,-1.3,-.72,'8b8173')
n=8
for i in range(n+1):
    x=-1.87+i*(W+1.87-.09)/n;block('Fin',x-.085,x+.085,4.62,6.86,-.72,.1,pale)
    if i<n:
        u=x+(W+1.87-.09)/n/2;w=.5
        block('Office window',u-w/2,u+w/2,4.72,5.6,-.72,-.7,('glow_ffe0a0','glow_ffeec6','7fa3ab')[(i*2+1)%3]);block('Office window',u-w/2,u+w/2,5.86,6.74,-.72,-.7,('glow_ffeec6','7fa3ab','glow_ffd890')[(i*2)%3])
        block('Spandrel',x+.085,u+w/2+.02,5.6,5.86,-.72,-.4,joint)
# Clock bay with a small copper roof, higher than the rest.
block('Clock bay',-W,-1.95,3.3,8.05,-2.6,.1,tile)
for i in range(9):
    if not 2<i<7:block('Bay course',-W,-1.95,4.7+i*.38,4.725+i*.38,.1,.112,joint)
both(lambda s:block('Bay edge',*sorted((-2.95+s*1.0,-2.95+s*.82)),4.46,8.05,.1,.16,pale))
front('Dial rim',oval(-2.95,6.3,.74,n=28),.1,.2,bronze);front('Dial',oval(-2.95,6.3,.65,n=28),.2,.22,'glow_fff6dc')
for i in range(12):
    a=i*tau/12;r=.55;q=.1 if i%3==0 else .055;box('Hour',-2.95+r*sin(a),6.3+r*cos(a),.226,q*.6,q,.012,'2b3238')
block('Bay cornice',-W-.1,-1.85,8.05,8.2,-2.7,.24,pale)
hip(-W-.06,-1.89,-2.66,.2,8.3,9.25,1.0,'5f9a8c','4c8376',.1,.3)
post('Finial',-2.92,9.25,9.75,-1.23,.05,gold,8,.02);dome('Finial ball',-2.92,9.5,-1.23,.1,.1,gold,8,3)
# Upright name board, read from both ends of the street.
block('Blade',3.6,3.82,4.62,7.05,.2,1.06,teal);block('Blade edge',3.57,3.85,7.05,7.13,.17,1.09,'d7dcdb');block('Blade edge',3.57,3.85,4.54,4.62,.17,1.09,'d7dcdb')
for y in (4.9,6.7):beam('Blade arm',(3.71,y,.05),(3.71,y,.25),.09,bronze)
# Roof: parapet, planting beds, a skylight, panels to the sun and the plant room.
for x0,x1,z0,z1 in ((-W,W,D,D+.22),(-W,-W+.22,D,-2.6),(W-.22,W,D,.1),(-1.95,W,-.12,.1)):block('Parapet',x0,x1,7.2,7.62,z0,z1,pale)
block('Roof deck',-W+.2,W-.2,7.2,7.24,D+.2,-.1,'a9b0ac')
for x0,x1,z0,z1 in ((-1.7,3.6,-.95,-.3),(-3.6,-2.95,-6.9,-3.1)):
    block('Roof bed',x0,x1,7.24,7.42,z0,z1,oak2)
    m=round((x1-x0+abs(z1-z0))/.42)
    for i in range(m):
        t=(i+.5)/m;x=x0+(x1-x0)*(t if x1-x0>1 else .5)+.12*sin(i*2.1);z=z0+(z1-z0)*(t if abs(z1-z0)>1 else .5)+.12*cos(i*1.7)
        dome('Roof plant',x,7.4,z,.27,.24+.07*(i%3),('5f8f4c','7fae58','4b7d4b','a9b45f')[i%4],7,2)
block('Skylight curb',-1.6,1.0,7.24,7.5,-3.3,-1.7,'8d9395')
side('Skylight',[(-3.3,7.5),(-2.5,8.0),(-1.7,7.5)],-1.6,1.0,'glow_fff0c4')
for i in range(5):x=-1.6+i*.65;beam('Skylight bar',(x,7.52,-3.3),(x,8.03,-2.5),.06,bronze);beam('Skylight bar',(x,8.03,-2.5),(x,7.52,-1.7),.06,bronze)
beam('Skylight ridge',(-1.62,8.03,-2.5),(1.02,8.03,-2.5),.08,bronze)
for j in range(2):
    for i in range(3):
        x=1.75+i*.68;z=-2.6-j*1.25
        side('Panel',[(z+.45,7.32),(z-.45,7.72),(z-.45,7.67),(z+.45,7.27)],x-.31,x+.31,'2d4a72');beam('Panel bar',(x,7.36,z+.42),(x,7.74,z-.42),.02,'b9c6cf')
block('Plant room',-2.4,-.4,7.24,8.5,-6.6,-4.9,joint);block('Plant room roof',-2.5,-.3,8.5,8.6,-6.7,-4.8,deep);box('Plant door',-1.4,7.8,-4.87,.7,1.1,.05,bronze)
for x in (.55,1.75,2.95):
    box('Cooler',x,7.62,-5.8,.95,.76,.8,'d5d8d3');post('Cooler fan',x,8.0,8.03,-5.8,.3,'5d676a',12);post('Cooler hub',x,8.03,8.05,-5.8,.08,'2b3238',8)
# Side and back walls.
for x in (-W,W):
    for z in (-2.6,-4.4,-6.2) if x>0 else (-3.6,-5.0,-6.4):
        for y,g in ((1.75,'7d98a0'),(5.7,'glow_ffe0a0' if z<-4 and z>-6 else '7d98a0')):
            box('Side frame',x,y,z,.12,1.5,.92,pale);box('Side glass',x,y,z,.16,1.3,.72,g);box('Side bar',x,y,z,.2,.06,.72,bronze)
for x in (-2.6,-.9,.9,2.6):
    box('Rear frame',x,5.7,D,1.1,1.4,.12,pale);box('Rear glass',x,5.7,D-.01,.92,1.2,.14,('glow_ffe0a0','7d98a0')[x>0])
box('Rear door',2.4,1.15,D,1.1,2.3,.12,bronze);box('Rear lamp',2.4,2.5,D-.1,.4,.1,.2,'glow_ffe7b0')
for i in range(9):block('Rear course',-W,W,.75+i*.5,.78+i*.5,D-.012,D,joint)
out('front-bank')

# ---- What moves on it --------------------------------------------------------
begin('Bank leaf')
box('Leaf glass',0,1.2,0,.52,2.2,.02,'glow_dcefee')
for x in (-.275,.275):box('Leaf stile',x,1.18,0,.05,2.34,.05,bronze)
for y in (.05,2.33):box('Leaf rail',0,y,0,.6,.07,.05,bronze)
box('Leaf band',0,1.12,.016,.5,.07,.01,teal);front('Leaf mark',oval(0,1.42,.07,n=10),.012,.02,teal)
out('move-bankleaf')
begin('Bank hour hand');box('Hand',0,.15,.245,.06,.42,.016,'2b3238');front('Boss',oval(0,0,.055,n=10),.236,.262,'2b3238');out('move-bankhour')
begin('Bank minute hand');box('Hand',0,.24,.27,.04,.6,.014,'2b3238');front('Boss',oval(0,0,.04,n=10),.262,.285,gold);out('move-bankminute')
# The sign of the bank: a coin with a wave and the wind over it.
def coin(r,d):
    ring('Coin rim',0,0,r*.86,r,-d/2,d/2,'e0aa45',24);front('Coin face',oval(0,0,r*.87,n=24),-d*.36,d*.36,'glow_ffe3a0')
    for f in (-1,1):
        a,b=sorted((f*d*.36,f*d*.52))
        for j in range(3):
            y=-r*.42+j*r*.3;ringed=[(-r*.62+r*1.24*i/10,y+r*.09*sin(i*1.25+j)) for i in range(11)]
            front('Wave',[(x,y+r*.06) for x,y in ringed]+[(x,y-r*.06) for x,y in ringed[::-1]],a,b,teal)
        front('Sail',[(f*-r*.02,r*.72),(f*r*.34,r*.36),(f*-r*.02,r*.36)],a,b,teal)
begin('Bank coin');coin(.44,.13);post('Coin pin',0,-.62,-.4,0,.035,bronze,8);out('move-bankcoin')

# ---- Banking hall -------------------------------------------------------------
begin('High counter')
# 4.6 wide; customers stand on +Z, the desk behind is lower.
block('Counter front',-2.3,2.3,.1,1.0,-.1,.02,oak2)
for i in range(46):x=-2.25+i*.1;block('Counter slat',x-.03,x+.03,.12,.98,.02,.06,oak)
block('Counter kick',-2.28,2.28,0,.1,-.1,-.02,'4a4540');block('Counter top',-2.36,2.36,1.0,1.06,-.24,.24,top);block('Counter bag shelf',-2.2,2.2,.62,.66,.06,.24,top)
block('Desk',-2.3,2.3,.7,.74,-.86,-.1,'e8dfce')
for x in (-2.28,0,2.28):block('Desk side',x-.03,x+.03,0,.72,-.84,-.1,oak2)
for x in (-1.15,1.15):
    box('Tray',x,1.075,.02,.34,.03,.22,teal);box('Tray inside',x,1.094,.02,.28,.012,.16,'8fc3c4')
    box('Monitor',x+.62,1.0,-.52,.46,.32,.04,'2b3238');box('Monitor glow',x+.62,1.0,-.545,.4,.26,.01,'glow_a9dfe8');box('Monitor foot',x+.62,.8,-.52,.08,.12,.08,'2b3238');box('Keys',x+.62,.75,-.76,.42,.02,.14,'d8dcda')
    box('Counter lamp',x,2.62,-.05,1.3,.05,.12,'glow_fff2d0')
for x in (-2.33,0,2.33):block('Wing',x-.02,x+.02,1.06,1.5,-.22,.2,'glass_cfe6e6');
for x in (-.4,.5):box('Leaflets',x,1.09,.12,.2,.05,.14,('e79a55','2f7f8a')[x>0])
out('bank-counter')

begin('Low counter')
# Two places to sit, with timber wings between them.
block('Low front',-2.1,2.1,.06,.68,-.3,-.24,oak2)
for i in range(42):x=-2.05+i*.1;block('Low slat',x-.03,x+.03,.08,.66,-.24,-.2,oak)
block('Low top',-2.14,2.14,.7,.75,-.86,.36,top);block('Low edge',-2.14,2.14,.68,.7,-.84,.34,oak2)
for x in (-2.1,0,2.1):
    block('Low wing',x-.03,x+.03,0,1.3,-.5,.4,oak);block('Low wing cap',x-.045,x+.045,1.3,1.33,-.52,.42,oak2)
for x in (-1.05,1.05):
    box('Monitor',x-.55,1.0,-.42,.44,.3,.04,'2b3238');box('Monitor glow',x-.55,1.0,-.445,.38,.24,.01,'glow_a9dfe8');box('Monitor foot',x-.55,.81,-.42,.08,.12,.08,'2b3238')
    box('Paper',x+.05,.757,.1,.24,.008,.33,'fffdf5');box('Folder',x+.45,.765,-.05,.26,.024,.34,teal);beam('Pen',(x+.24,.765,.05),(x+.28,.765,.2),.014,'2b3238')
out('bank-lowcounter')

begin('Slatted wall')
block('Wall board',-3.0,3.0,0,3.2,-.08,-.03,'7d5a3a')
for i in range(40):x=-2.93+i*.15;block('Wall slat',x-.034,x+.034,0,3.2,-.03,.05,(oak,'c4925f',oak2)[(i*7)%5%3])
block('Wall cap',-3.02,3.02,3.2,3.3,-.1,.09,oak2);block('Wall light',-2.95,2.95,3.3,3.33,-.02,.06,'glow_ffe7b8')
out('bank-slats')

begin('Cash machine')
block('Case',-.42,.42,0,1.0,-.42,.3,'eceeec');side('Case top',[(-.42,1.0),(.3,1.0),(.3,1.08),(-.08,1.5),(-.42,1.5)],-.42,.42,'eceeec')
block('Case foot',-.43,.43,0,.16,-.42,.32,deep);block('Case band',-.425,.425,.72,.78,-.4,.306,teal)
side('Screen',[(.27,1.13),(-.04,1.46),(-.055,1.445),(.255,1.115)],-.27,.13,'20343a');side('Screen lit',[(.262,1.15),(-.025,1.455),(-.03,1.45),(.257,1.145)],-.25,.11,'glow_9be0ea')
for j,c in enumerate(('glow_ffd98a','glow_8fe0b0')):box('Slot',.27,1.3-j*.12,.12+j*.11,.18,.03,.03,c)
box('Bill tray',-.07,.93,.31,.4,.12,.02,'2b3238');box('Coin tray',.27,.93,.31,.16,.1,.02,'2b3238')
for j in range(4):
    for i in range(3):box('Key',.19+i*.045,1.085,.17+j*.03,.034,.014,.022,'8d9698')
block('Head',-.42,.42,1.62,2.0,-.42,-.16,teal);block('Head light',-.38,.38,1.67,1.95,-.16,-.145,'glow_fdf6da');block('Head arm',-.42,.42,1.5,1.62,-.42,-.3,'d5dad8')
out('bank-atm')
begin('Cash partition')
block('Screen board',-.03,.03,0,1.75,-.45,.5,oak);block('Screen cap',-.045,.045,1.75,1.79,-.47,.52,oak2);block('Screen pane',-.012,.012,.9,1.55,.52,.78,'glass_cfe6e6');out('bank-partition')

begin('Waiting bench')
block('Seat',-.92,.92,.34,.44,-.26,.28,teal);block('Seat board',-.95,.95,.29,.34,-.28,.3,oak)
side('Back',[(-.27,.5),(-.33,.9),(-.39,.9),(-.33,.5)],-.92,.92,teal);side('Back board',[(-.33,.42),(-.4,.94),(-.44,.94),(-.37,.42)],-.95,.95,oak)
for x in (-.8,0,.8):block('Leg',x-.03,x+.03,0,.3,-.24,.24,oak2)
for x in (-.31,.31):block('Seam',x-.008,x+.008,.44,.446,-.25,.27,deep)
out('bank-bench')
begin('Chair')
block('Chair seat',-.25,.25,.42,.5,-.24,.24,'d58a4a');side('Chair back',[(-.2,.56),(-.27,.94),(-.32,.94),(-.25,.56)],-.24,.24,'d58a4a')
for x in (-.21,.21):
    for z in (-.2,.2):beam('Chair leg',(x,.42,z),(x*1.12,0,z*1.12),.04,oak2)
    beam('Chair stay',(x,.44,-.22),(x,.92,-.31),.04,oak2)
out('bank-chair')

begin('Writing stand')
block('Stand top',-.95,.95,1.0,1.05,-.3,.3,top);block('Stand edge',-.93,.93,.96,1.0,-.28,.28,oak2);block('Stand back',-.95,.95,1.05,1.42,-.05,.0,oak)
for x in (-.8,.8):block('Stand leg',x-.05,x+.05,0,.96,-.22,.22,oak)
block('Stand shelf',-.75,.75,.4,.44,-.18,.18,oak2);block('Stand foot',-.95,.95,0,.05,-.28,.28,deep)
for f in (-1,1):
    for i,c in enumerate(('f4b9a8','bfe0c8','f7e2a4','c3d8ee')):x=-.66+i*.36;z0,z1=sorted((f*.03 if f>0 else -.05,f*.09 if f>0 else -.11));block('Slips',x-.12,x+.12,1.08,1.34,z0,z1,c)
    for x in (-.52,.52):post('Pen pot',x,1.05,1.12,f*.2,.045,'2b3238',8);beam('Pen',(x,1.1,f*.2),(x+.05,1.3,f*.16),.016,teal)
    box('Slip',-.05,1.056,f*.18,.26,.006,.16,'fffdf5')
out('bank-writer')

begin('Ticket machine')
block('Ticket post',-.17,.17,0,.95,-.15,.15,'eceeec');side('Ticket head',[(-.15,.95),(.2,.95),(.2,1.0),(-.02,1.32),(-.15,1.32)],-.2,.2,teal);side('Ticket screen',[(.185,1.03),(.02,1.27),(.012,1.262),(.177,1.022)],-.14,.14,'glow_c9f0f2')
block('Ticket foot',-.24,.24,0,.05,-.22,.22,deep);box('Ticket slot',0,.86,.152,.2,.03,.02,'2b3238');box('Ticket',0,.82,.165,.12,.1,.006,'fffdf5');out('bank-ticket')

begin('Leaflet rack')
for x in (-.5,.5):block('Rack side',x-.025,x+.025,0,1.6,-.16,.14,oak)
block('Rack back',-.5,.5,.1,1.6,-.16,-.12,oak2)
for j in range(4):
    y=.28+j*.34;side('Rack step',[(-.12,y),(.14-j*.03,y),(.14-j*.03,y+.05),(-.12,y+.05)],-.48,.48,oak)
    for i in range(4):x=-.36+i*.24;box('Leaflet',x,y+.19,.03-j*.03,.17,.25,.02,('2f7f8a','e79a55','f3e3b0','8fb56a','d9727a')[(i+j*3)%5]);box('Leaflet band',x,y+.24,.042-j*.03,.13,.05,.006,'fffdf5')
out('bank-rack')

begin('Office desk')
block('Office top',-.75,.75,.7,.75,-.36,.36,'e8dfce')
for x in (-.7,.7):block('Office side',x-.04,x+.04,0,.7,-.33,.33,oak2)
block('Drawers',.28,.66,.08,.68,-.3,.3,'d5d8d3')
box('Monitor',-.15,1.02,-.08,.48,.34,.04,'2b3238');box('Monitor glow',-.15,1.02,-.105,.42,.28,.01,'glow_a9dfe8');box('Monitor foot',-.15,.81,-.08,.08,.12,.1,'2b3238')
for i in range(5):box('File',.42+i*.055,.89,.1,.045,.28,.24,('2f7f8a','e79a55','d9727a','8fb56a','f3e3b0')[i])
post('Mug',-.55,.75,.85,.1,.045,'e8745a',8);box('Papers',.05,.765,-.24,.3,.03,.2,'fffdf5')
out('bank-desk')
begin('Files')
block('Cabinet',-.9,.9,0,1.9,-.3,.18,'c9d0cc')
for j in range(4):
    y=.12+j*.45;block('Shelf dark',-.84,.84,y,y+.38,.18,.19,'56605f')
    for i in range(11):h=.27+.05*((i*5+j)%2);x=-.76+i*.152;box('Binder',x,y+h/2+.01,.21,.115,h,.05,('2f7f8a','e8dfce','d58a4a','7d98a0','8fb56a')[(i*3+j*2)%5]);box('Binder tag',x,y+h*.62,.238,.07,.09,.006,'fffdf5')
out('bank-files')

begin('Round table')
post('Table top',0,.68,.74,0,.62,top,20);post('Table edge',0,.64,.68,0,.59,oak2,20);post('Table leg',0,.05,.66,0,.07,bronze,10);post('Table foot',0,0,.05,0,.34,bronze,14)
box('Pamphlet',-.16,.746,.12,.22,.01,.3,'2f7f8a');box('Pamphlet',.2,.746,-.12,.3,.01,.22,'f3e3b0');out('bank-table')
begin('Tall plant')
post('Plant pot',0,0,.44,0,.2,'eceeec',14,.27);post('Plant soil',0,.4,.42,0,.25,'4a3a2e',12)
for i in range(7):
    a=i*2.4;r=.16+.05*(i%3);h=.95+.14*(i%4);beam('Stem',(.05*cos(a),.4,.05*sin(a)),(r*cos(a),h,r*sin(a)),.026,'6d5a3c')
    for k in range(3):
        b=a+(k-1)*.9;part('Leaf',[(r*cos(a),h-.05+k*.05,r*sin(a)),(r*cos(a)+.2*cos(b)-.07*sin(b),h+.14+k*.06,r*sin(a)+.2*sin(b)+.07*cos(b)),(r*cos(a)+.4*cos(b),h+.02+k*.07,r*sin(a)+.4*sin(b)),(r*cos(a)+.2*cos(b)+.07*sin(b),h+.14+k*.06,r*sin(a)+.2*sin(b)-.07*cos(b))],[(0,1,2,3),(3,2,1,0)],('4e894a','3d7748','6fa24b')[(i+k)%3])
out('bank-plant')

bpy.ops.wm.save_as_mainfile(filepath=str(assets/'bank.blend'),compress=True)
