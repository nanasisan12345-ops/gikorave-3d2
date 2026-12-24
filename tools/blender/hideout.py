"""The secret bar: long counter, floating shelves, round lamp-lit tables and a bookcase door.
Blender -b --factory-startup --python tools/blender/hideout.py"""
from pathlib import Path
exec((Path(__file__).parent/'barware.py').read_text(encoding='utf-8'))
wine,wine2,wine3,deep='5a0808','6d100e','420507','260304'
brass,steel,black='c99a3a','c3c6ca','26262a'

# Counter in room coordinates: runs from the left wall, returns at the right end.
begin('Long bar')
A,B,F,N,E,R=-7.5,4.5,-2.35,-3.4,-4.6,3.45
def run(i,r):return outline([(A,F-i),(B-i,F-i,r),(B-i,E),(R+i*.4,E),(R+i*.4,N+i*.4),(A,N+i*.4)])
slab('Top',run(0,.6),1.0,.075,wine);slab('Top edge',run(.04,.57),.93,.07,deep)
slab('Front',run(.24,.45),.16,.77,wine);slab('Plinth',run(.36,.4),0,.16,deep)
for i in range(7):
    x=-6.75+i*1.5
    gloss(x,1.075,-2.875,1.46,1.0,wine,'861a14')
    box('Joint',x+.75,1.082,-2.875,.018,.005,1.02,deep)
    # Raised panels with a brass line on the guests' side.
    extrude('Panel',rounded(1.2,.52,.05,x,.56),-2.585,.03,wine2)
    extrude('Panel face',rounded(1.08,.4,.04,x,.56),-2.57,.03,wine3)
gloss(3.95,1.075,-2.9,1.0,1.0,wine,'861a14');gloss(3.975,1.075,-4.05,1.0,1.0,wine,'861a14')
box('Under light',-1.7,.945,-2.41,11.4,.02,.03,'glow_ffb060')
beam('Foot rail',(A,.24,-2.22),(3.7,.24,-2.22),.05,brass)
for i in range(6):beam('Rail arm',(-6.4+i*1.9,.24,-2.22),(-6.4+i*1.9,.24,-2.62),.03,brass)
box('Work shelf',-2,.76,-3.56,10.6,.04,.34,steel)
for x in (-6,-1.2):
    box('Sink',x,.783,-3.56,.7,.01,.26,'777d84')
    beam('Tap',(x,.78,-3.46),(x,1.02,-3.46),.035,steel);beam('Tap',(x,1.01,-3.46),(x,.98,-3.6),.03,steel)
turn('Shaker',[(0,.06),(.2,.085),(.27,.06),(.33,.035),(.36,.035),(.361,.004)],'dfe6ea',1.3,.78,-3.56,12)
for i in range(4):tumbler(1.7+i*.2,.78,-3.56)
export('hideout-counter',0)

# Shelves hung on the wall, 12 long. Back at z=0, faces +Z.
begin('Floating shelves')
W,DP=12,.74
def tier(x,y,w):
    box('Tier',x,y,DP/2,w,.12,DP,wine);box('Tier lip',x,y-.02,DP+.012,w,.1,.024,wine3)
    for i in range(round(w/1.5)):gloss(x-w/2+(i+.5)*w/round(w/1.5),y+.06,DP/2,w/round(w/1.5),DP,wine,'7d1713',5)
    for i in range(int(w//2)+1):box('Bracket',x-w/2+.15+i*(w-.3)/max(1,int(w//2)),y-.16,.16,.06,.2,.3,deep)
levels=(.5,1.18,1.9)
tier(0,levels[0],W);tier(0,levels[1],W);tier(-4.7,levels[2],2.6);tier(4.5,levels[2],3)
g0,g1,g2=[y+.067 for y in levels]
for i in range(6):bottle(-5.75+i*.42,g2,.28 if i%2 else .48,'8a3a1c','f2c85a','d8b25a')
for i in range(7):bottle(-5.75+i*.42,g1,.26 if i%2 else .48,'b05a4c','f3b9a2','e8d9c4')
for i in range(7):bottle(-5.75+i*.42,g0,.26 if i%2 else .48,'8e2b20','f0c65a','e5b23a')
for i in range(5):bottle(-2.6+i*.4,g1,.26 if i%2 else .48,'2c8a35','f1c93e','e5b23a')
for i in range(6):bottle(-2.6+i*.4,g0,.26 if i%2 else .48,'2c8a35','f1c93e','e5b23a')
for x,y in ((1.9,g1),(1.35,g0),(1.95,g0)):bottle(x,y,.36,'34346a','f2e6b4','c21d1d','flask')
for i in range(6):tumbler(-.2+i*.22,g1,.28+.16*(i%2))
leaning(3.1,g0+.34,.3,fish,.9);leaning(4.7,g0+.34,.3,squid,.9)
for x in (3.1,4.7):box('Plate rest',x,g0+.03,.5,.5,.06,.05,wine3)
for i in range(4):bottle(3.2+i*.45,g1,.38,'6f7f88','e9ecec','c9ccd0','jar')
for i in range(3):bottle(3.3+i*.42,g2,.38,'34346a' if i%2 else '7b2a18','f2e6b4','e5b23a')
export('hideout-shelf',13)

# House name in low relief, almost the colour of the wall.
begin('Faint name')
lettering('BARぎこぽい',0,0,.03,.78,.05,'glow_8c6c64',.22,1.05)
export('hideout-name',27)

# Round table 2.4 across on crossed feet.
begin('Round table')
turn('Top',[(.68,.004),(.681,1.14),(.7,1.2),(.755,1.2),(.77,1.17),(.771,.004)],wine,n=32)
turn('Top rim',[(.695,1.205),(.72,1.215),(.745,1.205)],deep,n=32)
for i in range(7):
    t=(i+1)/7;c=''.join('%02x'%round(a+(b-a)*t) for a,b in ((0x5a,0x86),(0x08,0x1c),(0x08,0x12)))
    r=1.12-i*.16;y=.772+i*.0012
    turn('Bloom',[(y,r),(y+.0002,.003)],c,n=28)
turn('Column',[(.1,.14),(.2,.09),(.5,.08),(.62,.16),(.69,.3)],wine3,n=14)
for i in range(4):
    a=pi/4+i*pi/2;s,c=sin(a),cos(a)
    beam('Foot',(.06*s,.2,.06*c),(.55*s,.1,.55*c),.13,wine2);beam('Foot',(.5*s,.1,.5*c),(.9*s,.055,.9*c),.11,wine2)
export('hideout-table',30)

# Small conical reading lamp with a visible pool of light.
begin('Table lamp')
turn('Base',[(0,.15),(.025,.14),(.04,.03)],black,0,0,-.08,16)
beam('Stem',(0,.03,-.08),(0,.66,-.08),.035,black);beam('Arm',(0,.65,-.08),(0,.68,.04),.03,black)
turn('Shade',[(.48,.21),(.72,.1),(.76,.07),(.762,.004)],'3a3a40',n=18)
turn('Shade lining',[(.487,.004),(.486,.19)],'glow_fff1cc',n=18)
turn('Light cone',[(.02,.4),(.48,.18)],'glass_fff0c4',n=20)
bpy.data.materials['glass_fff0c4'].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.3
export('hideout-lamp',33)

# Bookcase that is really the door. Opening plane z=0, hinge on the left.
begin('Bookcase door')
W,H=1.5,2.5
for s in (-1,1):box('Door jamb',s*(W/2+.07),H/2+.05,.03,.14,H+.1,.12,deep)
box('Door head',0,H+.1,.03,W+.28,.16,.14,deep)
box('Passage back',0,H/2,-.5,W,H,.04,'12382a');box('Passage light',.42,1.2,-.47,.2,1.9,.02,'glow_2f9a66')
box('Passage floor',0,.02,-.25,W,.04,.5,'2b2b2e')
for s in (-1,1):box('Passage side',s*(W/2+.02),H/2,-.27,.04,H,.46,'1d2a24')
books=('7d2a22','2f4d6b','3d6b45','b88a34','5a3a6b','a8583a','d9cba4','28282c')
with Placed(-W/2,0,.05,-.34):
    box('Case back',W/2,H/2,.02,W-.02,H-.02,.04,wine3)
    for x in (.03,W-.03):box('Case side',x,H/2,.18,.06,H-.02,.34,'6b2a18')
    for i in range(6):box('Case shelf',W/2,.05+i*.48,.18,W-.06,.05,.34,'6b2a18')
    for r in range(5):
        x,j=.09,r*3
        while x<W-.16:
            w=.05+.017*((j*7)%4);h=.3+.03*((j*5)%4)
            if r==2 and .5<x<.95:
                if j%2:pass
                x+=.02;j+=1
                if x>=.93:continue
                continue
            box('Book',x+w/2,.075+r*.48+h/2,.21,w-.006,h,.24,books[(j*3+r)%8])
            if j%3==0:box('Book band',x+w/2,.075+r*.48+h*.75,.332,w-.006,.03,.006,'e0c98a')
            x+=w;j+=1
    # A little green cat is the only hint.
    with Placed(.72,1.035,.2):
        turn('Cat body',[(0,.09),(.12,.08),(.17,.05)],'2f9a66',n=12);turn('Cat head',[(.14,.05),(.18,.095),(.26,.09),(.31,.003)],'2f9a66',n=12)
        for s in (-1,1):extrude('Cat ear',[(s*.06-.03,.26),(s*.06+.03,.26),(s*.07,.34)],0,.04,'2f9a66')
export('hideout-bookdoor',36)

# Horn gramophone on a record cabinet. Faces +Z.
begin('Gramophone')
box('Cabinet',0,.42,.28,1.1,.8,.52,'5a2415');box('Cabinet top',0,.84,.28,1.18,.05,.58,'6b2a18')
box('Cabinet bay',0,.4,.535,.94,.6,.02,deep)
for i in range(17):box('Record sleeve',-.42+i*.052,.36,.5,.03,.5,.1,books[(i*5)%8])
box('Player box',0,.96,.28,.56,.2,.46,'7a3a20');box('Player trim',0,.88,.28,.6,.04,.5,deep)
turn('Platter',[(0,.21),(.02,.21),(.021,.004)],'1a1a1c',0,1.06,.28,20);turn('Record label',[(.022,.07),(.023,.004)],'c21d1d',0,1.06,.28,12)
horn=turn('Horn',[(0,.03),(.28,.05),(.5,.12),(.66,.26),(.74,.42),(.735,.41),(.64,.24),(.48,.1),(.3,.03)],brass,n=10)
o=list(group.objects)[-1];o.data.transform(Matrix.Rotation(1.0,4,'X'));o.data.transform(Matrix.Translation((.05,-.12,1.36)))
beam('Horn neck',(.05,1.38,.12),(.12,1.12,.12),.045,brass);beam('Tone arm',(.12,1.12,.12),(.06,1.1,.26),.03,steel)
beam('Crank',(.28,.96,.28),(.42,.96,.28),.025,steel);beam('Crank',(.42,.96,.28),(.42,.88,.28),.025,steel)
export('hideout-gramophone',40)

# Brass wall lamp with a paper shade. Back at z=0.
begin('Wall lamp')
turn('Rose',[(0,.09),(.02,.08),(.03,.003)],brass,n=14);upright([list(group.objects)[-1]],0,0,0)
beam('Arm',(0,0,.02),(0,.02,.2),.03,brass);beam('Stem',(0,0,.2),(0,.12,.2),.03,brass)
turn('Shade',[(.1,.15),(.34,.09)],'glow_ffcf86',0,0,.2,14);turn('Shade top',[(.34,.09),(.341,.003)],'glow_ffe6b8',0,0,.2,14)
export('hideout-sconce',43)
save('hideout')
