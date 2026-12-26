"""Farmhouse hearth room: sunken fire, hanging kettle, open stair and night lattice.
Blender -b --factory-startup --python tools/blender/irori.py"""
from pathlib import Path
exec((Path(__file__).parent/'seating.py').read_text(encoding='utf-8'))
soot,soot2,timber,timber2='2a1a12','1d120d','5a3620','47291a'
black,black2,paper='1b1a1c','2d2b2e','glow_ffdf9e'

# Hearth 3.0 square. Wooden kerb, ash bed, split logs and trout on skewers.
begin('Hearth')
for s in (-1,1):
    box('Kerb',0,.09,s*1.33,3.0,.18,.34,'8a6a34');box('Kerb',s*1.33,.09,0,.34,.18,2.32,'7d5f2e')
    box('Kerb light',0,.182,s*1.24,2.4,.006,.05,'b58a44');box('Kerb light',s*1.24,.182,0,.05,.006,2.4,'b58a44')
    box('Inner clay',0,.05,s*1.15,2.32,.1,.04,'c07a24');box('Inner clay',s*1.15,.05,0,.04,.1,2.32,'c07a24')
box('Ash',0,.04,0,2.3,.08,2.3,'9c8f84')
for x,z,r,h,c in ((0,0,.85,.09,'b7a797'),(-.6,.55,.42,.05,'a89a8c'),(.62,-.5,.5,.05,'a89a8c')):
    turn('Ash heap',[(.08,r),(.08+h*.6,r*.6),(.08+h,.004)],c,x,0,z,14)
for i in range(5):turn('Ash furrow',[(.081,.98-i*.04),(.087,.97-i*.04)],'8b7f76',n=20) if i%2 else None
for a in (.4,2.1,3.75,5.2):
    b=(.13*sin(a),.2,.13*cos(a));e=(.62*sin(a),.15,.62*cos(a))
    beam('Log',e,b,.13,'4a2c1c');beam('Charred end',(b[0]*1.7,.195,b[2]*1.7),b,.138,'1c1413')
    beam('Ember',(b[0]*1.35,.262,b[2]*1.35),b,.05,'glow_ff6a1c')
turn('Ember bed',[(.15,.2),(.19,.12),(.191,.004)],'glow_ff7d22',n=10)
beam('Spare log',(.55,.17,.6),(.95,.17,.42),.12,'3b2519')
# In the one free corner: the places before the cushions belong to the guests (src/roast.js).
for i in range(3):
    # Round river fish, browned, with salt on the tail and the fins.
    a=-1.0+i*.215;x,z=.80*sin(a),.80*cos(a);tall=.02*(i%2)
    beam('Skewer',(x*1.03,.09,z*1.03),(x*.94,.82+tall,z*.94),.020,'d9b06e')
    with Placed(x*.985,.45+tall,z*.985,a+.5+i*.2):
        turn('Trout',[(-.17,.016),(-.10,.032),(-.01,.050),(.08,.055),(.12,.052)],'b8763a',n=9)
        turn('Trout head',[(.12,.0525),(.165,.044),(.205,.024),(.225,.004)],'99602e',n=9)
        for y,r in ((-.075,.040),(-.02,.050),(.035,.0545),(.085,.0565)): turn('Scorched',[(y-.009,r),(y,r+.0015),(y+.009,r)],'7a4620',n=9)
        extrude('Salted tail',[(-.014,-.155),(.014,-.155),(.062,-.245),(.020,-.225),(-.020,-.225),(-.062,-.245)],0,.012,'eadfca')
        extrude('Salted fin',[(.044,-.02),(.052,.06),(.085,.01)],0,.010,'eadfca');extrude('Salted fin',[(-.036,-.06),(-.047,.0),(-.075,-.05)],0,.010,'eadfca')
        for s in (-1,1): beam('Trout eye',(.018,.170,s*.034),(.018,.170,s*.045),.016,'2a1a12')
turn('Mushroom dish',[(.09,.12),(.12,.2),(.11,.17),(.1,.004)],'3a2a22',-.75,0,.02,12)
for x,z in ((-.8,.0),(-.7,.08),(-.72,-.07)):turn('Mushroom',[(.12,.03),(.15,.075),(.18,.05),(.19,.004)],'e8dcc0',x,0,z,8)
for x in (-.96,-.9):beam('Fire tongs',(x,.1,-.62),(x-.03,.72,-.72),.022,black2)
for i in range(4):
    for s in (-.62,.62):
        a=i*pi/2;x,z=s*cos(a)+1.33*sin(a),1.33*cos(a)-s*sin(a)
        turn('Bamboo cup',[(.18,.06),(.33,.066),(.33,.052),(.25,.045),(.251,.003)],'b9a765',x,0,z,9);turn('Bamboo node',[(.23,.066),(.245,.068)],'8d7c40',x,0,z,9)
export('irori-hearth',0)

# Pot hanger with a carved fish, hung from the beam above. Origin on the floor.
begin('Kettle')
turn('Bamboo pole',[(2.05,.045),(3.62,.045)],'2b1b13',n=9)
for y in (2.4,2.85,3.3):turn('Pole node',[(y,.053),(y+.03,.053)],'3f291c',n=9)
extrude('Fish bar',[(-.36,1.98),(-.2,1.9),(.1,1.9),(.26,1.96),(.42,1.86),(.4,2.12),(.26,2.04),(.1,2.12),(-.2,2.12),(-.36,2.05)],0,.09,'4a2c1a')
turn('Fish eye',[(0,.022),(.052,.02),(.053,.003)],'d9b06e',n=8);upright([list(group.objects)[-1]],-.24,2.03,0)
beam('Hook rod',(0,1.95,0),(0,1.5,0),.028,black2)
for i in range(8):
    a,b=-.2+i*pi*1.1/8,-.2+(i+1)*pi*1.1/8
    beam('Handle',(.21*cos(a),1.24+.26*sin(a),0),(.21*cos(b),1.24+.26*sin(b),0),.026,black2)
turn('Iron kettle',[(.88,.12),(.93,.2),(1.03,.25),(1.13,.24),(1.22,.17),(1.25,.11)],black,n=18)
turn('Kettle shine',[(1.12,.244),(1.16,.227)],'4a464a',n=18)
turn('Kettle lid',[(1.24,.12),(1.27,.1),(1.285,.03),(1.33,.035),(1.34,.004)],black2,n=14)
beam('Spout',(.2,1.05,0),(.38,1.22,0),.075,black);beam('Spout lip',(.37,1.21,0),(.42,1.27,0),.06,black2)
export('irori-kettle',4)

# Stew pot on a trivet. Ladle and lid stick resting on the rim.
begin('Stew pot')
for i in range(3):
    a=i*tau/3+.4;beam('Trivet leg',(.3*sin(a),0,.3*cos(a)),(.32*sin(a),.3,.32*cos(a)),.045,black2)
turn('Pot',[(.2,.16),(.24,.3),(.36,.43),(.52,.46),(.56,.48),(.56,.43),(.5,.41)],black,n=20)
turn('Stew',[(.5,.42),(.501,.004)],'c57a34',n=20)
for i in range(12):
    a=i*2.4;r=.07+.028*i
    box('Stew piece',r*sin(a),.51,r*cos(a),.1,.04,.08,('e8d6a8','d9642c','8a5a34','f2ead4')[i%4])
for s in (-1,1):box('Ear',s*.47,.58,0,.05,.09,.09,black2)
beam('Ladle handle',(.05,.55,.1),(.5,.86,.3),.034,'a8783e')
for i in range(10):
    a,b=i*pi/10,(i+1)*pi/10
    beam('Pot bail',(.46*cos(a),.6+.4*sin(a),-.02),(.46*cos(b),.6+.4*sin(b),-.02),.026,black2)
export('irori-pot',7)

# Flames are swayed in the game, so they stay apart from the logs.
begin('Flame')
def flame(x,z,h,w,c,lean):
    pts=[(0,0),(w*.5,h*.16),(w*.42,h*.42),(w*.12+lean*.5,h*.72),(lean,h),(-w*.18+lean*.3,h*.66),(-w*.46,h*.4),(-w*.5,h*.14)]
    for a in (0,pi/2):
        with Placed(x,0,z,a+x):extrude('Flame',pts,0,.018,c)
for x,z,h,w,l in ((0,0,.66,.34,.05),(-.16,.05,.5,.24,-.1),(.17,-.03,.54,.25,.12),(.02,.15,.42,.22,-.04)):flame(x,z,h,w,'glow_ff9d1e',l)
for x,z,h,w,l in ((0,.02,.42,.22,.03),(-.12,.04,.3,.15,-.05),(.13,0,.32,.15,.06)):flame(x,z,h,w,'glow_ffe07a',l)
flame(0,.03,.22,.16,'glow_fffbe6',0)
export('irori-flame',9)

# Open stair up to the loft: foot at z=0, climbing towards -Z.
begin('Stair')
L,H,W=4.5,3.7,1.2
for s in (-1,1):
    x=s*(W/2+.04)
    part('Stringer',[(x+d,y,z) for d in (-.04,.04) for y,z in ((-.0,.12),(.0,-.26),(H,-L-.22),(H,-L+.16),(.32,.12))],
         [(0,1,2,3,4),(9,8,7,6,5),(0,5,6,1),(1,6,7,2),(2,7,8,3),(3,8,9,4),(4,9,5,0)],timber2)
for i in range(9):
    y=(i+.85)*H/9.6;z=-y*L/H-.05
    box('Tread',0,y,z,W,.07,.42,timber);box('Tread nose',0,y+.012,z+.2,W,.05,.03,'7a4c2c')
beam('Hand rail',(W/2+.04,.95,.02),(W/2+.04,H+.55,-L+.4),.07,'7a4c2c');beam('Rail post',(W/2+.04,0,.02),(W/2+.04,1.0,.02),.08,timber2)
export('irori-stair',12)

# Red lacquered merchant chest with iron corners. Back at z=0, faces +Z.
begin('Chest')
W,H,D='',0,0
W,H,D=2.0,1.15,.78
box('Chest',0,H/2,D/2,W,H,D,'6e2018');box('Chest top',0,H+.02,D/2,W+.05,.05,D+.05,'85291e')
for r in range(3):
    for s in (-1,1):
        y=.2+r*.36
        box('Drawer',s*.49,y,D+.01,.94,.32,.03,'8c2d20');box('Drawer line',s*.49,y+.13,D+.028,.86,.018,.006,'a5402e')
        box('Iron plate',s*.49,y+.02,D+.03,.2,.12,.012,black)
        for i in range(6):
            a,b=pi+i*pi/6,pi+(i+1)*pi/6
            beam('Ring pull',(s*.49+.09*cos(a),y+.02+.08*sin(a),D+.05),(s*.49+.09*cos(b),y+.02+.08*sin(b),D+.05),.02,black2)
for sx in (-1,1):
    for y in (.08,H-.08):
        box('Corner iron',sx*(W/2-.07),y,D+.032,.17,.17,.02,black);box('Corner iron',sx*(W/2+.004),y,D-.08,.02,.17,.17,black)
        box('Corner iron',sx*(W/2+.004),y,.1,.02,.17,.17,black)
    box('Side bail',sx*(W/2+.02),H*.68,D/2,.04,.05,.3,black2)
export('irori-chest',16)

# Paper floor lantern.
begin('Andon')
W,H=.62,1.12
box('Paper',0,.6,0,W-.08,.86,W-.08,paper);box('Base',0,.1,0,W+.06,.1,W+.06,timber);box('Cap',0,H-.02,0,W+.1,.08,W+.1,timber)
for sx in (-1,1):
    for sz in (-1,1):box('Post',sx*(W/2-.02),H/2,sz*(W/2-.02),.06,H,.06,timber2)
for i in range(4):
    with Placed(0,0,0,i*pi/2):
        box('Bar',0,.6,W/2-.03,.028,.86,.024,timber2)
        for y in (.38,.6,.82):box('Bar',0,y,W/2-.03,W-.1,.024,.024,timber2)
export('irori-andon',19)

# Round tray with a gourd flask and two cups.
begin('Sake tray')
turn('Tray',[(0,.4),(.02,.44),(.1,.46),(.1,.42),(.035,.4),(.034,.004)],'6b1f18',n=22);turn('Tray floor',[(.036,.4),(.037,.004)],'2b2024',n=22)
turn('Gourd',[(.04,.1),(.08,.14),(.17,.145),(.27,.085),(.33,.075),(.4,.09),(.45,.05),(.5,.04),(.52,.055)],'b98a5a',-.06,0,-.05,14)
turn('Cord',[(.285,.088),(.31,.086)],'b3261c',-.06,0,-.05,12)
cup(.2,.036,.12,'d9cdb4');cup(.05,.036,.24,'d9cdb4')
export('irori-tray',21)

# Heavy lattice sliding door, 1.6 wide and 2.7 high; paper is lit in the game.
begin('Lattice door')
W,H=1.6,2.7
for s in (-1,1):box('Stile',s*(W/2-.06),H/2,.05,.12,H,.1,soot)
for y,h in ((.05,.1),(H-.06,.12)):box('Rail',0,y,.05,W,h,.1,soot)
box('Skirt',0,.36,.04,W-.2,.54,.05,soot2)
for y in (.2,.36,.52):box('Skirt batten',0,y,.07,W-.2,.03,.02,timber2)
for i in (1,2):box('Mullion',-W/2+i*W/3,1.62,.05,.13,2.02,.1,soot)
for i in range(4):box('Bar',0,.66+i*.49,.05,W-.1,.12,.1,soot)
box('Pull',.66,1.12,.106,.05,.2,.012,'8a6a34')
export('irori-lattice',24)

# Smoke-black roof log, 13 long. Lies along X, slightly crooked.
begin('Roof log')
prof=[(0,.2),(1.4,.21),(3.1,.19),(5.2,.215),(7.4,.2),(9.2,.21),(11.3,.185),(13,.2)]
turn('Log',prof,soot,n=9);turn('Cut end',[(13,.2),(13.002,.004)],timber,n=9)
for i,(h,a) in enumerate(((2.2,.4),(4.6,2.2),(6.7,4.1),(9.8,1.2))):
    turn('Knot',[(h-.09,.2),(h,.245),(h+.09,.2)],soot2,n=9)
for i in range(5):
    a=i*tau/5;beam('Bark line',(.2*sin(a),.3+i*.4,.2*cos(a)),(.2*sin(a+.15),12.4-i*.5,.2*cos(a+.15)),.02,timber2)
for o in list(group.objects):
    o.data.transform(o.matrix_basis);o.matrix_basis=Matrix()
    o.data.transform(Matrix.Rotation(pi/2,4,'Y'));o.data.transform(Matrix.Translation((-6.5,0,0)))
export('irori-log',27)

# Straw raincoat and sedge hat on pegs. Back at z=0.
begin('Raincoat')
box('Peg rail',0,2.45,.03,1.7,.12,.06,timber)
for x in (-.42,.48):beam('Peg',(x,2.45,.04),(x,2.5,.2),.045,'7a4c2c')
for r in range(4):
    y=2.3-r*.36;w=.3+r*.11
    for i in range(9):
        a=(i-4)/4
        beam('Straw',(-.42+a*w*.72,y,.13-.05*a*a),(-.42+a*w*1.06,y-.5,.17-.05*a*a),.085,('b0935a','9a7d48','c4a86c')[(i+r)%3])
beam('Straw collar',(-.66,2.3,.13),(-.18,2.3,.13),.09,'7d6236')
turn('Sedge hat',[(0,.44),(.05,.42),(.16,.24),(.27,.07),(.29,.004)],'bfa468',n=20)
turn('Hat ring',[(.1,.335),(.125,.3)],'8f7440',n=20)
for o in list(group.objects)[-2:]:upright([o],.48,2.12,.05)
export('irori-raincoat',35)

# Split firewood stacked between two stakes. Ends face +Z.
begin('Firewood')
W=1.9
for s in (-1,1):box('Stake',s*(W/2+.05),.6,.3,.08,1.2,.08,timber2)
for r in range(5):
    n=8-(r%2)
    for i in range(n):
        x=(i-(n-1)/2)*.235;y=.12+r*.205;c=('7a5232','6a4529','85603a')[(i+2*r)%3]
        turn('Split log',[(0,.115),(.6,.115)],c,n=5+(i+r)%3);o=list(group.objects)[-1];upright([o],x,y,.62)
        turn('Cut face',[(0,.1),(.012,.1),(.013,.004)],('d9ae74','c99a5e')[(i+r)%2],n=5+(i+r)%3);o=list(group.objects)[-1];upright([o],x,y,.625)
export('irori-firewood',38)

# Glazed water jar with a split lid and dipper.
begin('Water jar')
turn('Jar',[(0,.26),(.04,.3),(.3,.42),(.6,.44),(.82,.36),(.9,.38),(.94,.39),(.94,.33)],'4a3226',n=20)
turn('Glaze',[(.62,.442),(.8,.374),(.9,.386)],'7a5a34',n=20)
for s in (-1,1):slab('Lid',[(p*s,q*s) for p,q in ((-.38,.01),(.38,.01),(.27,.27),(0,.38),(-.27,.27))],.94,.04,'9a7044')
beam('Lid grip',(-.3,1.0,0),(.3,1.0,0),.06,timber)
turn('Dipper',[(.99,.08),(1.11,.09),(1.11,.075),(1.02,.004)],'c49a5c',.05,0,.2,10);beam('Dipper handle',(.1,1.06,.24),(.42,1.12,.5),.03,'c49a5c')
export('irori-jar',41)

# Strings of drying persimmons, hung from the origin.
begin('Persimmons')
beam('Pole',(-.75,-.08,0),(.75,-.08,0),.06,'9a8a4a')
for i in range(5):
    x=-.56+i*.28;beam('Cord',(x,-.1,0),(x,-1.0-.1*(i%2),0),.014,'d9c79a')
    for j in range(4):
        y=-.26-j*.21-.05*(i%2);turn('Persimmon',[(-.07,.03),(-.04,.075),(.02,.08),(.055,.03)],('d9601e','c04f18')[(i+j)%2],x,y,0,9);turn('Calyx',[(.05,.045),(.062,.02),(.063,.003)],'5d6a34',x,y,0,6)
export('irori-persimmon',43)

begin('Cushion')
pillow(('4a4568','5b5478','6b6386'),'332f4a',tassel=None,stitch='8d84a8')
export('irori-cushion',46)
save('irori')
