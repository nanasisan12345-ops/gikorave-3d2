"""The development bureau (two tatami rooms with an alcove) and its forgotten predecessor.
Blender -b --factory-startup --python tools/blender/bureau.py"""
from pathlib import Path
exec((Path(__file__).parent/'seating.py').read_text(encoding='utf-8'))
wood,wood2,wood3,pale='c98640','9c5f28','6b3a1c','dcae72'
lacquer,lacquer2,black='4a281a','2c1510','1b1719'
white='f4f6f6'

# Shelf alcove 4.6 wide, 1.35 deep behind z=0: low cupboards, long board, staggered shelves.
begin('Shelf alcove')
W,D=4.6,1.35
for s in (-1,1):box('Side',s*(W/2+.03),1.55,-D/2-.03,.06,3.1,D,'eceade')
box('Back',0,1.55,-D-.03,W+.12,3.1,.06,'f3f1e6');box('Ceiling',0,2.68,-D/2-.05,W,.05,D,wood2)
box('Floor',0,.1,-D/2,W,.16,D,'a8642c');box('Front sill',0,.1,.02,W,.2,.1,wood);box('Lintel',0,2.62,.02,W,.18,.1,wood)
box('Cupboard',0,.44,-D+.36,W,.54,.66,'2a2026')
for i in range(4):
    x=-1.72+i*1.147
    box('Cupboard door',x,.44,-D+.7,1.04,.44,.03,'f6f4ea');box('Door hem',x,.235,-D+.718,1.04,.03,.01,'c9a24a')
    turn('Door pull',[(0,.05),(.012,.045),(.013,.02),(.004,.018)],'8a6a2c',n=12);upright([list(group.objects)[-1]],x+(.36 if i%2 else -.36),.44,-D+.715)
box('Cupboard board',0,.74,-D+.38,W,.07,.76,'d9a25c');box('Board front',0,.74,-D+.765,W,.05,.02,'b87a34')
# Staggered pair with a short strut between, the upper one with an upturned edge.
box('Lower shelf',.75,1.28,-D+.3,W/2+.75,.06,.56,wood);box('Upper shelf',-1.0,1.64,-D+.3,W/2+.3,.06,.56,wood)
for z in (-D+.12,-D+.5):box('Strut',-.14,1.46,z,.07,.3,.07,wood2)
for i in range(7):
    a,b=i*pi*.9/7,(i+1)*pi*.9/7
    beam('Upturned edge',(.15+.1*sin(a),1.77-.1*cos(a),-D+.3),(.15+.1*sin(b),1.77-.1*cos(b),-D+.3),.05,'e0a860') if i<6 else None
box('Edge block',.16,1.66,-D+.3,.1,.05,.56,'e0a860')
# Real work lives here: bound logs, a tea caddy and a boxed release.
for i,(c,h) in enumerate((('2f5d8a',.3),('8f2a22',.34),('3f6b4a',.31),('d9a13a',.33),('4b3f87',.3),('c9b48a',.35))):box('Log book',-1.95+i*.13,1.67+h/2,-D+.28,.11,h,.24,c)
turn('Tea caddy',[(1.31,.11),(1.55,.11),(1.56,.1),(1.57,.004)],'8f2a22',1.5,0,-D+.3,14);turn('Caddy lid',[(1.5,.115),(1.6,.115),(1.605,.004)],'c9a24a',1.5,0,-D+.3,14)
box('Release box',.72,1.45,-D+.28,.42,.28,.26,'2f62a8');box('Release label',.72,1.45,-D+.415,.3,.16,.01,'f7efd8')
turn('Bowl',[(.775,.08),(.86,.17),(.85,.14),(.79,.004)],'5a7a6a',-1.3,0,-D+.4,16)
export('bureau-shelves',0)

begin('Vase')
turn('Vase',[(0,.13),(.03,.15),(.2,.21),(.36,.22),(.5,.15),(.56,.12),(.63,.17),(.65,.18),(.63,.14),(.5,.1),(.499,.004)],'6a5f4b',n=16)
turn('Vase glaze',[(.3,.2235),(.38,.219),(.49,.156)],'8a7d64',n=16)
for s in (-1,1):beam('Vase ear',(s*.14,.55,0),(s*.2,.44,0),.045,'574d3c')
for i,(x,y,z) in enumerate(((.05,1.35,.02),(-.16,1.15,.05),(.2,1.05,-.03))):
    beam('Pine twig',(0,.55,0),(x,y,z),.026,'5a3a22')
    for j in range(9):
        a=j*tau/9;beam('Needle',(x,y,z),(x+.15*sin(a),y+.07+.03*(j%2),z+.15*cos(a)),.013,('3f7a4a','2f6238')[j%2])
for x,y in ((.12,.92),(-.08,.86)):turn('Berry',[(-.03,.01),(0,.034),(.03,.01)],'d9302a',x,y,.05,8)
export('bureau-vase',5)

# Lacquered long table 4.9 x 1.8 on curled legs.
begin('Long table')
W,D=4.9,1.8
box('Top',0,.46,0,W,.08,D,lacquer);box('Top edge',0,.41,0,W+.05,.06,D+.05,lacquer2);gloss(0,.5,0,W-.1,D-.1,lacquer,'6b3d28')
for s in (-1,1):
    box('Apron',0,.34,s*(D/2-.12),W-.4,.1,.05,lacquer2);box('Apron',s*(W/2-.14),.34,0,.05,.1,D-.4,lacquer2)
    for t in (-1,1):turn('Leg',[(0,.09),(.05,.12),(.1,.075),(.2,.09),(.28,.14),(.39,.15)],lacquer2,s*(W/2-.18),0,t*(D/2-.18),10)
export('bureau-longtable',9)

# Whole Christmas cake with a chocolate plaque, on its board.
begin('Cake')
box('Cake board',0,.02,0,1.3,.04,1.3,'fbfaf5');box('Board edge',0,.012,0,1.36,.02,1.36,'d9d4c8')
turn('Sponge',[(.04,.5),(.1,.52),(.34,.52),(.4,.49),(.405,.004)],'fffaf0',n=30);turn('Cream line',[(.17,.523),(.2,.523)],'f6e6b8',n=30)
for i in range(18):
    a=i*tau/18;turn('Cream',[(0,.07),(.04,.055),(.08,.004)],'ffffff',.5*sin(a),.04,.5*cos(a),7)
for i in range(13):
    a=i*tau/13
    turn('Strawberry',[(0,.075),(.05,.08),(.13,.03),(.15,.004)],'d9202a',.415*sin(a),.4,.415*cos(a),9)
with Placed(0,.42,.0,-.1):
    before=set(group.objects)
    slab('Plaque',[(.29*cos(i*tau/16),-.19*sin(i*tau/16)) for i in range(16)],0,.03,'4a2616')
    for i,t in enumerate(('merry Xmas','for all')):lettering(t,0,.055-i*.12,.036,.095,.008,'ffe9a8')
    bpy.context.view_layer.update()
    for o in [v for v in group.objects if v not in before]:
        if o.name.startswith('Letters'):
            o.data.transform(Matrix.Rotation(-pi/2,4,'X'));o.data.transform(Matrix.Translation((0,0,0)))
export('bureau-cake',13)

# Round table 2.3 across with the house squid on a plate.
begin('Round table')
turn('Round top',[(.38,1.1),(.4,1.15),(.47,1.15),(.49,1.12),(.4905,.004)],'9c3a10',n=36)
for r,c in ((.95,'a5400f'),(.7,'ae470f'),(.42,'b64d10')):turn('Shine',[(.4915+.0012*(1.1-r),r),(.4925+.0012*(1.1-r),.004)],c,-.12,0,-.1,30)
turn('Under rim',[(.3,1.0),(.39,1.04)],'6e2408',n=30)
for i in range(4):
    a=i*pi/2+pi/4;turn('Leg',[(0,.075),(.3,.1),(.39,.11)],'7a2a0a',.82*sin(a),0,.82*cos(a),9)
with Placed(.34,.492,.28,.5):squid_plate(0,.4)
export('bureau-round',16)

# Tea chest: glass door, small drawers, iron corners. Back at z=0, faces +Z.
begin('Tea chest')
W,H,D=1.3,1.2,.7
box('Body',0,H/2,D/2,W,H,D,'4e211a');box('Top',0,H+.015,D/2,W+.04,.05,D+.04,'5e2a20')
box('Dark inside',-.2,.72,D-.02,.72,.62,.06,'241211');pane('Door glass',-.2,.72,D+.022,.7,.6,'glass_c9d6da',alpha=.22)
for x in (-.57,.17):box('Door stile',x,.72,D+.02,.06,.68,.05,'6e2c20')
for y in (.4,1.04):box('Door rail',-.2,y,D+.02,.78,.06,.05,'6e2c20')
box('Shelf inside',-.2,.74,D-.0,.7,.02,.04,'8a5a3a')
for i in range(3):turn('Tea bowl',[(0,.05),(.07,.085),(.07,.07),(.02,.004)],('e6dcc4','5a7a8a','c9b48a')[i],-.42+i*.22,.755,D-.05,9)
for i in range(3):box('Small drawer',.41,.52+i*.23,D+.01,.36,.19,.04,'63271c');turn('Knob',[(0,.03),(.03,.022),(.031,.004)],'d9b06e',n=8);upright([list(group.objects)[-1]],.41,.52+i*.23,D+.03)
for s in (-1,1):box('Long drawer',s*.31,.2,D+.01,.58,.26,.04,'63271c');box('Pull',s*.31,.2,D+.045,.16,.03,.03,black)
for sx in (-1,1):
    for y in (.07,H-.07):box('Iron corner',sx*(W/2-.05),y,D+.022,.13,.13,.03,black);box('Iron corner',sx*(W/2+.004),y,D-.08,.016,.13,.16,black)
export('bureau-chest',20)

# A dried squid propped against the chest, and a tray with one cup.
begin('Standing squid')
with Placed(0,.0,0,0):
    before=set(group.objects)
    extrude('Mantle',[(-.13,.36),(.13,.36),(.15,.66),(.1,.84),(-.1,.84),(-.15,.66)],0,.06,'e6b184')
    extrude('Fin',[(-.23,.86),(0,1.14),(.23,.86),(.1,.84),(-.1,.84)],0,.05,'dba06e')
    box('Band',0,.4,.032,.24,.025,.008,'2a1a14')
    for s in (-1,1):box('Eye',s*.05,.31,.03,.03,.03,.01,'1d1512')
    extrude('Head',[(-.1,.25),(.1,.25),(.12,.36),(-.12,.36)],0,.06,'e6b184')
    for i in range(5):beam('Leg',(-.08+i*.04,.26,0),(-.17+i*.085,.02,.06),.032,'d2945f')
    for o in [v for v in group.objects if v not in before]:
        o.data.transform(o.matrix_basis);o.matrix_basis=Matrix();o.data.transform(Matrix.Rotation(-.2,4,'X'))
export('bureau-squid',22.5)
begin('Tea tray')
turn('Tray',[(0,.26),(.02,.3),(.05,.31),(.05,.28),(.025,.27),(.026,.004)],'4a281a',n=20)
turn('Tea cup',[(.027,.06),(.05,.075),(.13,.085),(.13,.07),(.11,.004)],'cfe0ee',-.03,0,-.02,12);turn('Tea',[(.112,.068),(.113,.004)],'8fae4a',-.03,0,-.02,12)
export('bureau-tray',24)

# The host in crested kimono: papier-mache figure with the sorry face, 1.55 tall.
begin('Host figure')
turn('Hakama',[(0,.42),(.05,.43),(.34,.34),(.6,.24)],'6b6b72',n=16,sz=.72)
for i in range(7):
    a=-1.05+i*.35;beam('Hakama pleat',(.43*sin(a),.03,.31*cos(a)),(.25*sin(a),.58,.18*cos(a)),.026,'4d4d54')
turn('Haori',[(.42,.36),(.62,.32),(.86,.27),(.98,.16)],'4a4a50',n=16,sz=.8)
for s in (-1,1):
    beam('Sleeve',(s*.24,.88,0),(s*.46,.6,.1),.26,'4a4a50');beam('Sleeve end',(s*.44,.61,.09),(s*.49,.55,.12),.27,'3a3a40')
    turn('Crest',[(0,.04),(.008,.04),(.009,.004)],'f4f6f6',n=10);upright([list(group.objects)[-1]],s*.13,.8,.215)
box('Obi',0,.63,.2,.4,.07,.12,'b5432c');beam('Cord',(-.05,.72,.26),(.05,.72,.26),.04,'f7f3e8')
extrude('Collar',[(-.09,.96),(0,.72),(.09,.96)],.2,.04,'f7f3e8')
turn('Head',[(.94,.2),(1.0,.33),(1.15,.4),(1.32,.37),(1.44,.24),(1.48,.004)],'eefaff',n=20,sz=.82)
for s in (-1,1):
    extrude('Ear',[(s*.25-.11,1.36),(s*.25+.11,1.32),(s*.29,1.62)][::1 if s>0 else 1],0,.09,'eefaff')
    box('Eye',s*.17,1.2,.315,.045,.07,.03,'1d1512');beam('Brow',(s*.13,1.33,.3),(s*.24,1.28,.29),.024,'1d1512')
for s in (-1,1):
    for i in range(4):
        a,b=pi+i*pi/4,pi+(i+1)*pi/4
        beam('Mouth',(s*.045+.045*cos(a),1.12+.045*sin(a),.335),(s*.045+.045*cos(b),1.12+.045*sin(b),.335),.02,'1d1512')
export('bureau-host',27)

begin('Cushion')
pillow(('43387e','4e4290','5b4fa0'),'2f2760',tassel='5b4fa0',stitch='8f84cf')
export('bureau-cushion',29)
begin('Old cushion')
pillow(('5f5a78','6c6785','7a7592'),'454058',h=.055,stitch='9a96ac')
export('bureau-oldcushion',31)

# Snow-viewing screen 1.4 x 2.5: paper, a strip of glass, boards.
begin('Snow screen')
W,H=1.4,2.5
box('Paper',0,1.86,.03,W-.1,1.12,.012,'glow_fff8ea');pane('Glass',0,1.1,.03,W-.12,.36,'glass_bcd4dc',alpha=.24)
for s in (-1,1):box('Stile',s*(W/2-.035),H/2,.035,.07,H,.05,wood)
for y,h in ((.04,.08),(.9,.07),(1.29,.05),(H-.04,.08)):box('Rail',0,y,.035,W-.14,h,.05,wood)
for i in range(1,5):box('Muntin',-W/2+.07+i*(W-.14)/5,1.86,.045,.016,1.12,.02,pale)
for i in range(1,5):box('Muntin',0,1.31+i*.225,.045,W-.14,.016,.02,pale)
for i in range(5):box('Board',0,.16+i*.155,.03,W-.14,.145,.02,('d39a5a','c98d4c')[i%2])
box('Pull',.55,1.1,.062,.05,.16,.006,wood3)
export('bureau-screen',33)

# Transom between the rooms: head beam, slats and a lower groove, 8.5 wide from y=2.62.
begin('Transom')
W=8.5
box('Head beam',0,2.7,0,W,.16,.16,wood);box('Top beam',0,3.42,0,W,.12,.14,wood2);box('Centre post',0,3.06,0,.12,.6,.1,wood2)
for i in range(41):
    x=-W/2+.15+i*(W-.3)/40
    if abs(x)>.1:box('Slat',x,3.06,0,.035,.6,.03,pale)
for y in (2.94,3.18):box('Slat tie',0,y,0,W,.035,.05,wood)
box('Threshold',0,.03,0,W,.05,.17,wood);
for z in (-.035,.035):box('Groove',0,.056,z,W,.004,.03,wood2)
for s in (-1,1):box('Room post',s*(W/2-.02),1.75,0,.15,3.5,.17,wood2)
export('bureau-transom',42)

# Veranda deck 3.3 wide, 1.2 deep behind z=0, with a stepping stone and garden edge.
begin('Veranda')
W,D=3.3,1.2
for i in range(7):box('Deck board',0,-.02,-.09-i*.17,W,.07,.155,('c98640','bd7a36','d18f49')[i%3])
box('Deck edge',0,-.06,-D-.02,W,.14,.06,wood2)
for s in (-1,1):box('Veranda post',s*(W/2-.08),1.3,-D+.05,.12,2.6,.12,wood2)
box('Eave',0,2.6,-D/2-.1,W,.08,D+.3,wood3)
for i in range(11):turn('Bush',[(-.4,.2),(0,.27),(.22,.2),(.32,.004)],('3f6b45','4f7f50','355d3d')[i%3],-W/2+.1+i*.31,0,-D-.55-.12*(i%2),8)
export('bureau-veranda',48)

# Developer's corner: low desk, beige computer, notes and a mug. Faces +Z.
begin('Work desk')
W,D=2.0,.85
box('Desk top',0,.5,D/2,W,.06,D,'b87a44');
for s in (-1,1):box('Desk side',s*(W/2-.05),.24,D/2,.06,.48,D-.1,wood2)
box('Desk back',0,.3,.05,W-.1,.34,.04,wood2)
box('Computer',-.35,.62,.34,.74,.18,.56,'d9d2c0');box('Drive slot',-.18,.62,.626,.26,.03,.01,'3a3632');box('Power lamp',-.6,.62,.626,.03,.03,.01,'glow_58e08a')
box('Monitor',-.35,1.03,.32,.7,.58,.5,'d9d2c0');box('Screen rim',-.35,1.05,.575,.58,.44,.02,'4a4640');box('Screen',-.35,1.05,.588,.52,.38,.01,'glow_12361f')
for i,w in enumerate((.34,.24,.4,.18,.3)):box('Code',-.58+w/2,1.19-i*.065,.596,w,.022,.006,'glow_7af09a')
box('Keyboard',-.35,.555,.72,.66,.04,.2,'cfc8b6');box('Keys',-.35,.578,.72,.6,.01,.15,'8f897a')
for i in range(5):box('Paper pile',.5,.54+i*.022,.4,.44,.016,.32,('f7f3e8','ece4cf')[i%2])
turn('Mug',[(.53,.06),(.67,.065),(.67,.05),(.64,.004)],'2f62a8',.82,0,.62,12)
export('bureau-desk',52)

# Stuck old sliding door 1.7 x 2.4, one leaf left ajar over darkness.
begin('Stuck door')
W,H=1.7,2.4
box('Dark',0,H/2,.012,W,H,.02,'0f0c0e')
for s in (-1,1):box('Frame',s*(W/2+.05),H/2,.05,.12,H+.1,.12,wood2)
box('Frame head',0,H+.05,.05,W+.22,.14,.12,wood2)
with Placed(-.2,0,.0,0):
    box('Leaf rim',0,H/2,.05,1.3,H,.04,'2a2026');box('Leaf',0,H/2,.066,1.2,H-.12,.02,'cfc6a8')
    for i,(x,y,w) in enumerate(((-.3,1.7,.4),(.2,1.5,.5),(-.1,.6,.6),(.32,.4,.3))):box('Faded cloud',x,y,.078,w,.06,.004,'b9a878')
    turn('Pull',[(0,.06),(.012,.055),(.013,.02),(.004,.018)],'6a5226',n=12);upright([list(group.objects)[-1]],.48,1.1,.076)
box('Paper strip',.32,1.45,.085,.16,.62,.008,'f3ead0')
export('bureau-door',55)

# ---- forgotten room ----
# Lifted mat: bare joists over the crawl space, 2.6 x 1.9.
begin('Open floor')
W,D=2.6,1.9
box('Pit',0,-.01,0,W,.02,D,'17110f')
for i in range(5):box('Joist',-W/2+.2+i*(W-.4)/4,.02,0,.1,.05,D,'4a3324')
for i in range(3):box('Loose board',-W/2+.45+i*.02,.055,-D/2+.25+i*.3,.9,.03,.24,('7a5a3c','6e5034','846244')[i])
for s in (-1,1):box('Pit rim',0,.03,s*(D/2),W,.06,.05,'3f5f45')
box('Pit rim',W/2,.03,0,.05,.06,D,'3f5f45')
export('bureau-pit',58)

# Boarded window 2.2 x 1.4 leaking daylight. Back at z=0.
begin('Boarded window')
for s in (-1,1):box('Window post',s*1.13,0,.05,.09,1.56,.1,wood3);box('Window rail',0,s*.73,.05,2.34,.09,.1,wood3)
for i,(y,r) in enumerate(((-.53,.02),(-.22,-.03),(.09,.025),(.4,-.015),(.6,.0))):
    x=1.14*cos(r);dy=1.14*sin(r)
    part('Plank',[(sx*x+0,y+sx*dy+sy*.12,.07+dz) for dz in (0,.035) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],('8a6a4a','7a5c3f','957455')[i%3])
    for s in (-1,1):box('Nail',s*1.05,y+s*dy,.11,.03,.03,.01,'3a3632')
export('bureau-boards',62)

# Cartons of old source listings, one open. Faces +Z.
begin('Cartons')
def carton(x,y,z,w,h,d,yaw,text):
    with Placed(x,y,z,yaw):
        box('Carton',0,h/2,0,w,h,d,'b98f5c');box('Tape',0,h+.002,0,.12,.006,d,'d9c08a');box('Tape end',0,h*.86,d/2+.003,.12,h*.28,.006,'d9c08a')
        box('Carton label',0,h*.42,d/2+.004,w*.62,h*.34,.006,'f3ead0');lettering(text,0,h*.42,d/2+.012,.13,.008,'2a2026')
carton(-.45,0,.42,.86,.6,.66,.05,'資料 平成15');carton(.52,0,.4,.82,.56,.62,-.09,'旧版');carton(-.38,.6,.4,.78,.5,.6,-.12,'FLASH')
for i in range(7):box('Listing',.52+.004*(i%3),.575+i*.02,.4,.5,.016,.38,('f3ead0','e2d6b6')[i%2])
export('bureau-cartons',66)

# Cobweb for an upper corner: spokes and three rings, in the x-y plane.
begin('Cobweb')
spokes=[(cos(-a)*r,sin(-a)*r) for a,r in ((0,1),(.4,.9),(.8,.95),(1.18,.88),(1.57,1.02))]
for x,y in spokes:beam('Spoke',(0,0,.02),(x,y,.02),.008,'c9c9cc')
for t in (.3,.52,.74,.92):
    for (a,b),(c,d) in zip(spokes,spokes[1:]):
        m=((a+c)/2*t*.88,(b+d)/2*t*.88)
        beam('Thread',(a*t,b*t,.02),(*m,.02),.006,'b9b9bd');beam('Thread',(*m,.02),(c*t,d*t,.02),.006,'b9b9bd')
export('bureau-web',69)

# Bare bulb on a flex, hung from the origin.
begin('Bulb')
beam('Flex',(0,0,0),(0,-.62,0),.018,'2a2422');turn('Socket',[(-.76,.05),(-.62,.045),(-.61,.004)],'2a2422',n=10)
turn('Shade',[(-.82,.3),(-.8,.3),(-.66,.07),(-.65,.05)],'d8dccf',n=18);turn('Shade inside',[(-.67,.06),(-.815,.29)][::-1],'f3f1e0',n=18)
turn('Bulb',[(-.95,.004),(-.92,.05),(-.86,.075),(-.78,.04)],'glow_ffe9b0',n=12)
export('bureau-bulb',72)
save('bureau')
