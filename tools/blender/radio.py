"""Radio station: lobby, dressing room, studios one and two, backstage.
Blender -b --factory-startup --python tools/blender/radio.py"""
from pathlib import Path
exec((Path(__file__).parent/'barware.py').read_text(encoding='utf-8'))
black,grey,steel,lightsteel='1c1c20','55565b','8f9298','d6d7da'
red,red2,rim='d30a0e','8f0609','4a1012'

# ---------------------------------------------------------------- lobby
# Soundproof double door, opening 2.1 x 2.5. Round push plates. Faces +Z.
begin('Studio door')
box('Frame',0,1.28,.02,2.24,2.56,.04,'2b2326')
for s in [-1,1]:
    box('Leaf',s*.525,1.25,.06,1.02,2.46,.06,red)
    box('Leaf top light',s*.525,2.32,.0935,.94,.2,.007,'e63236')
    box('Kick plate',s*.525,.2,.095,.94,.3,.012,'9a9da3')
    for h in (.35,1.25,2.2):box('Hinge',s*1.045,h,.085,.04,.17,.05,steel)
    before=set(group.objects)
    turn('Push rim',[(0,.17),(.05,.17),(.052,.14)],red2,n=20)
    turn('Push plate',[(.045,.145),(.075,.135),(.08,.004)],'b3090d',n=20)
    fresh=[o for o in group.objects if o not in before]
    upright(fresh,s*.25,1.12,.09)
box('Seal',0,1.25,.075,.022,2.46,.05,'2b0608')
box('Threshold',0,.02,.1,2.2,.04,.2,'7d7f85')
export('radio-double',0)

# Staff door 1.15 x 2.35 with a round knob. Leaf colour from the game.
begin('Staff door')
box('Frame',0,1.21,.02,1.28,2.42,.04,'3a3634')
box('Leaf',0,1.19,.06,1.15,2.36,.05,TINT)
box('Kick plate',0,.18,.09,1.05,.28,.01,'b9b5a6')
turnings=set(group.objects)
turn('Rose',[(0,.075),(.02,.075),(.022,.03)],'a6a38f',n=14)
turn('Knob',[(.02,.035),(.05,.035),(.07,.062),(.12,.06),(.135,.004)],'cfccb8',n=14)
upright([o for o in group.objects if o not in turnings],-.42,1.08,.085)
export('radio-plain',3)

# Standing ash bin with a slatted steel top.
begin('Smoking stand')
box('Body',0,.3,0,.8,.6,.8,'5b5b5e')
for s in [-1,1]:box('Body light',0,.3,s*.402,.8,.6,.004,'6b6b6f')
box('Plinth',0,.03,0,.84,.06,.84,'2c2c2f')
box('Top',0,.69,0,.86,.18,.86,'b9babd')
box('Top edge',0,.785,0,.88,.02,.88,'e4e5e7')
box('Well',0,.797,0,.6,.008,.6,'3b3b3e')
for i in range(6):box('Slat',-.25+i*.1,.808,0,.05,.016,.58,'d9dadd')
for x,z in [(.1,.12),(-.16,-.08)]:
    beam('Cigarette end',(x,.825,z),(x+.09,.825,z+.05),.022,'f4efe2');beam('Filter',(x+.09,.825,z+.05),(x+.12,.825,z+.066),.023,'d58a3c')
export('radio-ashtray',5)

# Pedestal stool. The game chooses the cushion colour for each room.
begin('Pedestal stool')
turn('Base',[(0,.27),(.03,.27),(.05,.2),(.052,.03)],'8b8d92',n=20)
turn('Base edge',[(0,.285),(.022,.285),(.024,.26)],rim,n=20)
turn('Column',[(.04,.045),(.4,.045)],steel,n=10)
turn('Collar',[(.36,.09),(.41,.16)],rim,n=14)
turn('Cushion',[(.4,.3),(.41,.33),(.52,.33),(.55,.3),(.552,.27)],TINT,n=22)
turn('Seam',[(.405,.335),(.43,.337),(.432,.32)],rim,n=22)
turn('Seat top',[(.55,.285),(.56,.004)],TINT,n=22)
export('radio-stool',7)

begin('Pedestal table')
turn('Base',[(0,.38),(.03,.38),(.06,.26),(.062,.04)],'8b8d92',n=22)
turn('Base edge',[(0,.395),(.022,.395),(.024,.37)],rim,n=22)
turn('Column',[(.05,.055),(.7,.055)],steel,n=10)
turn('Collar',[(.64,.1),(.7,.3)],rim,n=16)
turn('Top',[(.69,.6),(.7,.64),(.78,.64),(.79,.62),(.792,.004)],TINT,n=28)
turn('Top edge',[(.69,.645),(.715,.65),(.717,.63)],rim,n=28)
export('radio-table',9)

# ON AIR lamp box, 1.5 wide.
begin('On air lamp')
box('Case',0,0,.09,1.5,.44,.18,'2a2a2e')
box('Face',0,0,.183,1.38,.34,.012,'glow_c40d12')
box('Face light',0,.03,.19,1.2,.2,.006,'glow_ea1f22')
lettering('ON AIR',0,0,.2,.26,.02,'glow_fff6e4',0,1.12)
for s in [-1,1]:box('Bracket',s*.6,.27,.06,.06,.12,.06,steel)
export('radio-onair',12)

# ------------------------------------------------------------ dressing room
wood_light,edge='fbf3e2','4e3410'
begin('Dressing table')
W=1.5
box('Back board',0,.98,.05,W,1.96,.1,wood_light)
for s in [-1,1]:box('Side',s*(W/2-.02),.98,.075,.04,1.98,.15,edge)
box('Cap',0,1.975,.08,W+.02,.05,.18,edge)
box('Mirror frame',0,1.36,.11,1.26,.86,.03,edge)
# A slanting reflection built from strips, cool at the top.
for i,c in enumerate(['d9f6f4','c2eeee','abe5e8','96dce2','a9e4e7']):
    box('Mirror',0,1.68-i*.16,.129,1.16,.16,.008,c)
for x,w in [(-.2,.1),(.02,.05)]:
    part('Reflection',[(x-w,1.0,.1345),(x+w,1.0,.1345),(x+w+.42,1.72,.1345),(x-w+.42,1.72,.1345)],[(0,1,2,3)],'eefcfb')
for s in [-1,1]:
    for i in range(4):
        o=set(group.objects)
        turn('Lamp holder',[(0,.045),(.02,.045),(.022,.01)],'c9b68c',n=8);turn('Lamp',[(.02,.028),(.045,.04),(.07,.028),(.08,.004)],'glow_fff1c8',n=8)
        upright([q for q in group.objects if q not in o],s*.675,1.03+i*.22,.1)
box('Shelf',0,.79,.42,W-.01,.06,.66,wood_light)
box('Shelf edge',0,.79,.756,W-.01,.065,.014,edge)
box('Drawer',0,.67,.4,W-.12,.16,.56,'f3e2c4');box('Drawer gap',0,.67,.684,.02,.16,.006,edge)
for s in [-1,1]:box('Pull',s*.32,.67,.69,.16,.025,.02,edge)
box('Lower panel',0,.3,.12,W-.02,.6,.06,'f6e7cb')
for s in [-1,1]:box('Leg',s*(W/2-.05),.38,.68,.05,.76,.05,edge)
export('radio-mirror',15)

# Long low table 7.2 x 1.9 with splayed legs.
begin('Long low table')
L,D,H=7.2,1.9,.52
box('Top',0,H-.05,0,L,.1,D,'83700a')
box('Top edge',0,H-.095,0,L+.02,.03,D+.02,'4c4103')
gloss(0,H+.001,0,L-.3,D-.16,'83700a','a48c1b',8)
for sx in [-1,1]:
    for sz in [-1,1]:
        x,z=sx*(L/2-.42),sz*(D/2-.2)
        extrude('Leg',[(x-.09,0),(x+.09,0),(x+.13-.05*sx,H-.1),(x-.13-.05*sx,H-.1)],z,.1,'9c8a16')
    box('Rail',sx*(L/2-.44),H-.16,0,.09,.09,D-.5,'655608')
export('radio-lowtable',19)

begin('Vacuum flask')
turn('Foot',[(0,.2),(.03,.215),(.12,.215)],'fbfbf8',n=20)
turn('Label band',[(.12,.216),(.31,.216)],'1a63d8',n=20)
turn('Body',[(.31,.215),(.5,.215),(.6,.19)],'9b9b9d',n=20)
turn('Shoulder',[(.6,.2),(.64,.2),(.67,.16),(.672,.05)],'f4e204',n=20)
turn('Push top',[(.66,.11),(.72,.11),(.74,.09),(.742,.004)],'c9b900',n=16)
extrude('Spout',[(-.36,.55),(-.2,.44),(-.17,.6),(-.35,.6)],0,.08,'b4b4b6')
for a,b in [((.2,.6,0),(.31,.58,0)),((.31,.58,0),(.31,.36,0)),((.31,.36,0),(.21,.33,0))]:beam('Handle',a,b,.045,'f4f4f0')
export('radio-flask',25)

begin('Slippers')
def foot(x):
    slab('Sole',outline([(x-.085,-.17,.08),(x+.085,-.17,.08),(x+.085,.17,.06),(x-.085,.17,.06)][::-1],4),0,.035,'1484d6')
    slab('Insole',outline([(x-.066,-.145,.06),(x+.066,-.145,.06),(x+.066,.15,.05),(x-.066,.15,.05)][::-1],4),.035,.006,'0a2f55')
    turn('Vamp',[(.03,.1),(.09,.092),(.115,.05),(.118,.004)],'1c9bf0',x,0,-.075,14,1,1)
foot(-.11);foot(.11)
export('radio-slippers',27)

# Same cut as the izakaya cushion, dyed indigo.
begin('Indigo cushion')
n=8
def swell(sign,base):
    pts,faces=[],[]
    for j in range(n+1):
        for i in range(n+1):
            u,v=i/n*2-1,j/n*2-1
            x=.55*u*(.92+.08*v*v);z=.55*v*(.92+.08*u*u)
            pts.append((x,base+sign*.095*((1-u**4)*(1-v**4))**.5,z))
    for j in range(n):
        for i in range(n):
            a=j*(n+1)+i;q=(a,a+n+1,a+n+2,a+1)
            faces.append(q if sign>0 else q[::-1])
    return pts,faces
pts,faces=swell(1,.1)
def ringed(lo,hi):return [q for i,q in enumerate(faces) if lo<=max(abs(i%n-3.5),abs(i//n-3.5))<hi]
for lo,hi,c in ((3,9,'41357a'),(2,3,'4c3f8a'),(0,2,'574998')):part('Cushion top',pts,ringed(lo,hi),c)
part('Cushion side',*swell(-1,.1),'2c2358')
for a in (0,pi/2):beam('Stitch',(-.09*cos(a),.197,-.09*sin(a)),(.09*cos(a),.197,.09*sin(a)),.018,'8f82d0')
for sx in (-1,1):
    beam('Piping',(sx*.52,.1,-.51),(sx*.52,.1,.51),.03,'2c2358');beam('Piping',(-.51,.1,sx*.52),(.51,.1,sx*.52),.03,'2c2358')
    for sz in (-1,1):beam('Tassel',(sx*.53,.1,sz*.53),(sx*.62,.04,sz*.62),.035,'574998')
export('radio-cushion',29)

# Small green board on the wall, 2.7 x 1.5, with tray, chalk and eraser.
begin('Notice blackboard')
box('Frame',0,0,.03,2.86,1.66,.06,'cfcac4');box('Frame lip',0,0,.063,2.76,1.56,.008,'9f9a94')
box('Board',0,0,.07,2.68,1.48,.012,'0b6410')
box('Tray',0,-.86,.12,2.96,.05,.2,'dcd7d1');box('Tray lip',0,-.83,.215,2.96,.05,.014,'b9b4ae')
for i,c in enumerate(['ffffff','ffe27a','f59ab0']):beam('Chalk',(.4+i*.17,-.822,.12),(.51+i*.17,-.822,.13),.026,c)
box('Eraser',-.7,-.8,.12,.26,.05,.1,'2d5aa0');box('Eraser felt',-.7,-.828,.12,.26,.02,.1,'e4e0d4')
export('radio-blackboard',32)

# ------------------------------------------------------------- studio one
# Control room behind a window. Opening 4.4 x 1.5, sill at y=0 locally.
begin('Control room')
W,H,D=4.4,1.5,1.7
box('Back',0,H/2,-D,W+.3,H+.4,.04,'2f3542')
for s in [-1,1]:box('Side',s*(W/2+.05),H/2,-D/2,.1,H+.4,D,'3a4252')
box('Floor',0,-.08,-D/2,W,.12,D,'23262e');box('Head',0,H+.08,-D/2,W,.12,D,'2a2f3a')
box('Strip lamp',0,H+.01,-D/2,3,.03,.12,'glow_fff0cf')
box('Desk',0,.1,-.62,3.7,.1,.8,'3b2c26')
extrude('Console',[(-1.35,.15),(1.35,.15),(1.35,.3),(-1.35,.3)],-.62,.6,'8d929b')
for i in range(16):
    x=-1.24+i*.165
    box('Fader slot',x,.305,-.5,.012,.008,.26,'22252b');box('Fader',x,.318,-.5+.09*sin(i*2.1),.06,.024,.05,['f4f4f0','d8433c','f0c040'][i%5%3])
    for j in range(2):box('Knob',x,.316,-.74-j*.08,.045,.024,.045,['3f8fd8','e8e8ea'][j])
for x in (-1.0,0,1.0):
    box('Screen case',x,.68,-1.2,.84,.52,.05,'15171b');box('Screen',x,.68,-1.17,.76,.44,.012,'glow_1c3d55')
    for i in range(14):box('Level',x-.33+i*.05,.5+.13*abs(sin(i*1.7+x*3)),-1.16,.032,.02+.26*abs(sin(i*1.7+x*3)),.008,'glow_5fe08a' if i%5 else 'glow_ffd257')
    box('Screen foot',x,.36,-1.2,.1,.2,.05,'15171b')
for s in [-1,1]:
    box('Monitor',s*1.85,.82,-1.0,.42,.66,.36,'26282d')
    for y,r in [(.7,.14),(.98,.07)]:
        o=set(group.objects);turn('Cone',[(0,r),(.02,r),(.012,r*.6),(.03,.004)],'d9c27a',n=16);upright([q for q in group.objects if q not in o],s*1.85,y,-.81)
for x in (-1.5,.2,1.45):
    box('Rack light',x,1.24,-1.66,.5,.03,.02,'glow_ff8a4a')
pane('Window',0,H/2,.0,W,H,'glass_bfe6f0',alpha=.14)
for y in (0,H):box('Trim',0,y,.05,W+.24,.12,.16,'6d4a2c')
for s in [-1,1]:box('Trim',s*(W/2+.06),H/2,.05,.12,H+.12,.16,'6d4a2c')
box('Sill',0,-.05,.14,W+.34,.05,.26,'8b613b')
export('radio-booth',36)

# Pyramid foam, 1.2 square. Four bands of light give it relief.
begin('Foam panel')
box('Tray',0,0,.02,1.22,1.22,.04,'2b2b33')
m=5;s0=1.2/m
for i in range(m):
    for j in range(m):
        cx,cy=(i-(m-1)/2)*s0,(j-(m-1)/2)*s0
        a=s0/2-.004
        base=[(cx-a,cy-a,.04),(cx+a,cy-a,.04),(cx+a,cy+a,.04),(cx-a,cy+a,.04),(cx,cy,.15)]
        for f,c in [((3,4,2),'8f7f72'),((0,1,4),'463c3a'),((0,4,3),'6b5e57'),((1,2,4),'5b504b')]:part('Foam',base,[f if f!=(3,4,2) else (2,3,4)],c)
export('radio-foam',42)

# Microphone on a table arm, with pop shield.
begin('Table microphone')
turn('Clamp',[(0,.09),(.04,.09),(.05,.03)],black,n=12)
beam('Arm',(0,.03,0),(-.16,.42,0),.03,steel);beam('Arm',(-.16,.42,0),(.12,.6,.05),.026,steel)
turn('Microphone',[(.36,.045),(.4,.062),(.56,.062),(.61,.04),(.612,.004)],'3a3b40',.14,0,.06,12)
turn('Grille',[(.5,.066),(.6,.05),(.615,.004)],'c9ccd2',.14,0,.06,12)
turn('Ring',[(.46,.066),(.475,.068),(.48,.062)],'e2b03a',.14,0,.06,12)
export('radio-mic',45)

# ------------------------------------------------------------- studio two
# Stage 12.6 x 6.3, .45 high. Two light floors, open steps in the middle.
begin('Club stage')
W,D,H=12.6,6.3,.45
NX,NW,ND=-.7,1.7,.64
violet,violet2='4c3a63','5d4678'
a,b=NX-NW/2,NX+NW/2
for x0,x1,z0,z1 in [(-W/2,W/2,-D/2,D/2-ND),(-W/2,a,D/2-ND,D/2),(b,W/2,D/2-ND,D/2)]:
    box('Deck',(x0+x1)/2,H-.04,(z0+z1)/2,x1-x0,.08,z1-z0,violet)
for i in range(9):box('Deck joint',-W/2+.7+i*1.4,H+.001,-ND/2,.018,.003,D-ND,'33264a')
for i,c in enumerate(['523f6c','5a4676','624d80']):
    w=3.2-i*.8;slab('Pool of light',[(NX+w*.62*cos(-t*tau/24),-.55+w*.8*sin(-t*tau/24)) for t in range(24)],H,.002+.001*i,c)
for x0,x1 in [(-W/2,a),(b,W/2)]:
    box('Front',(x0+x1)/2,(H-.02)/2,D/2-.03,x1-x0,H-.02,.06,'2a2632');box('Nosing',(x0+x1)/2,H-.01,D/2-.02,x1-x0,.05,.06,'6e6a7a')
    box('Edge light',(x0+x1)/2,.1,D/2+.004,x1-x0-.1,.03,.012,'glow_6a4bff')
box('Notch back',NX,(H-.02)/2,D/2-ND-.03,NW,H-.02,.06,'2a2632')
for s in (a,b):box('Notch side',s,(H-.02)/2,D/2-ND/2,.05,H-.02,ND,'2a2632')
for i in range(2):
    y,z=.15*(i+1),D/2-.16-i*.32
    box('Step',NX,y/2,z,NW,y,.32,'39324a');box('Step edge',NX,y+.004,z+.135,NW-.04,.014,.035,'glow_b9a4ff')
for cx in (-4.2,2.8):
    cz=-.65
    box('Light bed',cx,H+.004,cz,4.24,.012,3.84,'c9ba52')
    for i in range(6):
        for j in range(6):
            r=max(abs(i-2.5),abs(j-2.5))
            box('Light tile',cx+(i-2.5)*.705,H+.012,cz+(j-2.5)*.638,.68,.012,.613,'glow_'+('fffbd0' if r<1 else 'fff7a0' if r<2 else 'fdee6a'))
    # Low barrier on the audience side of each floor.
    front=D/2-.95
    extrude('Barrier end',[(cx-2.3,H),(cx-2.0,H),(cx-2.0,H+.42)],front,.1,'b8b8bc')
    box('Barrier',cx+.05,H+.21,front,4.1,.42,.09,'35353b');box('Barrier cap',cx+.05,H+.43,front,4.1,.03,.11,'54545c')
export('radio-stage',50)

# Hanging board 9 x 2.7. Fourteen-segment capitals like a deck display.
begin('Club board')
W,H=9,2.7
box('Board',0,0,.08,W,H,.16,'glow_0c0b22')
for i in range(9):
    f=1-i*.105;c='%02x%02x%02x'%tuple(round(p+(q-p)*(i/8)**1.4) for p,q in zip((14,13,40),(84,58,246)))
    w,h=3.6*f,1.29*f
    extrude('Glow',[(1.0+w*.55*cos(t*tau/36),h*sin(t*tau/36)) for t in range(36)],.162+i*.0015,.002,'glow_'+c)
for s in [-1,1]:
    box('Shroud',s*2.7,H/2+.12,.14,3,.26,.3,'34343a');box('Shroud lip',s*2.7,H/2+.0,.29,3,.03,.03,'17171a')
for s in [-1,1]:box('Edge',s*(W/2),0,.09,.05,H,.18,'050508')
box('Edge',0,-H/2,.09,W,.05,.18,'050508')
T,GW,GH=.105,.66,1.3
seg={'A':((0,2),(1,2)),'a':((0,2),(.5,2)),'F':((0,1),(0,2)),'B':((1,1),(1,2)),'E':((0,0),(0,1)),'C':((1,0),(1,1)),'D':((0,0),(1,0)),
     'g':((0,1),(.5,1)),'h':((.5,1),(1,1)),'I':((.5,1),(.5,2)),'L':((.5,0),(.5,1)),'K':((.5,1),(1,2)),'M':((.5,1),(1,0))}
words=[('B','AFEBCDgh'),('E','AFEDgh'),('A','AFBECgh'),('T','AIL'),(' ',''),('G','AFEDCh'),('I','IL'),('K','FEgKM'),('O','AFBECD')]
lean=.2;x=-3.55
for ch,use in words:
    if ch==' ':x+=.55;continue
    for q in use:
        (u0,v0),(u1,v1)=seg[q]
        p=(x+u0*GW+lean*(v0-1)*GH/2,-.12+(v0-1)*GH/2);r=(x+u1*GW+lean*(v1-1)*GH/2,-.12+(v1-1)*GH/2)
        dx,dy=r[0]-p[0],r[1]-p[1];d=(dx*dx+dy*dy)**.5;dx/=d;dy/=d;t=T/2;g=.035
        p=(p[0]+dx*g,p[1]+dy*g);r=(r[0]-dx*g,r[1]-dy*g);nx,ny=-dy*t,dx*t
        pts=[p,(p[0]+dx*t-nx,p[1]+dy*t-ny),(r[0]-dx*t-nx,r[1]-dy*t-ny),r,(r[0]-dx*t+nx,r[1]-dy*t+ny),(p[0]+dx*t+nx,p[1]+dy*t+ny)]
        extrude('Segment',pts,.2,.05,'glow_fff200')
    x+=GW+.24 if ch!='I' else GW+.2
lettering('CLUB',-3.55,.95,.2,.42,.05,'glow_3a48ff',.35,1.05)
export('radio-beat',60)

# DJ booth. The turntable faces the player behind it, the vents the floor.
begin('DJ booth')
W,D,H=1.9,.86,.98
box('Cabinet',0,H/2,0,W,H,D,'303035')
for s in [-1,1]:
    box('Panel',s*.48,.5,D/2+.006,.86,.84,.012,'3e3e45')
    for i in range(9):box('Vent',s*.48,.2+i*.075,D/2+.016,.7,.028,.012,'17171a')
box('Seam',0,.5,D/2+.01,.03,.86,.02,'121214')
box('Top',0,H+.02,0,W+.06,.05,D+.06,'8d8d93');box('Top light',0,H+.047,0,W-.04,.006,D-.06,'b4b4ba')
for s in [-1,1]:
    x=s*.58
    turn('Platter',[(H+.05,.29),(H+.075,.29),(H+.077,.02)],'3c3c42',x,0,0,24)
    turn('Record',[(H+.077,.265),(H+.085,.262),(H+.086,.09)],'111114',x,0,0,24);turn('Record label',[(H+.085,.09),(H+.089,.088),(H+.09,.004)],'e0b030' if s>0 else 'd84040',x,0,0,16)
    turn('Pivot',[(H+.05,.045),(H+.13,.04),(H+.131,.004)],'dcdce0',x+s*.3,0,-.28,10)
    beam('Tone arm',(x+s*.3,H+.13,-.28),(x+s*.22,H+.12,.1),.02,'f0f0f2');beam('Tone arm',(x+s*.22,H+.12,.1),(x+s*.12,H+.105,.15),.024,'f0f0f2')
box('Mixer',0,H+.08,.02,.4,.07,.6,'1c1c20')
for i in range(3):
    for j in range(3):box('Pad',-.1+i*.1,H+.12,-.16+j*.1,.075,.014,.075,'glow_35ff3e')
box('Level strip',0,H+.12,.16,.3,.012,.07,'glow_1f6bff')
for i in range(3):box('Fader',-.1+i*.1,H+.125,.25+.02*(i%2),.05,.022,.04,'f2f2f2')
export('radio-decks',72)

# Bar 5.6 long, 1.02 high. Blue bolster end at -X, black gloss tops. Guests at +Z.
begin('Club counter')
L,H=5.6,1.02
x0=-L/2
box('Apron',.45,.5,-.12,L-.9,.9,.5,'201c26')
for i in range(4):
    cx=x0+.95+(i+.5)*(L-1.0)/4;w=(L-1.0)/4
    box('Front panel',cx,.52,.135,w-.08,.72,.02,'35303e');box('Front light',cx,.52,.147,w-.3,.5,.006,'453d54')
    box('Top',cx,H-.04,0,w-.02,.08,.9,'101013');gloss(cx,H+.001,0,w-.04,.88,'101013','dadade',9)
box('Silver edge',.45,H-.045,.455,L-.92,.1,.03,'cdc9c9');box('Silver edge',.45,H-.045,-.455,L-.92,.1,.03,'8c8888')
box('Rim line',.45,H-.1,.46,L-.92,.02,.034,rim)
box('End leg',L/2-.05,H/2-.03,0,.1,H-.06,.86,'d9d6d6');box('End foot',L/2-.05,.03,0,.18,.06,.9,rim)
beam('Foot rail',(x0+1,.22,.4),(L/2-.1,.22,.4),.05,'c9c5d8')
for i in range(5):beam('Rail post',(x0+1.1+i*1.2,.22,.4),(x0+1.1+i*1.2,.22,.14),.035,'c9c5d8')
box('Under light',.45,.9,.16,L-1.1,.03,.02,'glow_5a4bff')
# Rounded blue head of the bar, running back to the wall.
prof=[(-.5,.12),(.42,.12)]
def tube(z0,z1,scale,c,n=22):
    r=.46*scale
    pts=[(x0+.5+r*cos(t*tau/n),.62+r*sin(t*tau/n)) for t in range(n)]
    extrude('Bolster',pts,(z0+z1)/2,z1-z0,c)
tube(-1.35,.5,1,'0a12b8');tube(.5,.515,.93,'1a26e6');tube(.515,.53,.7,'2f40ff');tube(.53,.545,.42,'5a6cff')
box('Bolster foot',x0+.5,.1,-.42,.7,.2,1.7,'15131c')
for z in (-.95,-.1):tube(z-.03,z+.03,1.02,'050970')
export('radio-counter',78)

# --------------------------------------------------------------- backstage
fur,line,shade='fcf3d8','5e4a10','e6d8b2'
begin('Shop dummy')
turn('Base',[(0,.36),(.03,.36),(.05,.3),(.052,.03)],'9a9a9d',n=22);turn('Base edge',[(0,.375),(.02,.375),(.022,.35)],rim,n=22)
turn('Pole',[(.04,.035),(.4,.035)],rim,0,0,-.06,8)
for s in [-1,1]:turn('Leg',[(.05,.1),(.07,.125),(.32,.13),(.42,.12)],fur,s*.16,0,.02,20)
turn('Body',[(.3,.24),(.34,.31),(.7,.33),(1.0,.31),(1.08,.33),(1.2,.4),(1.38,.42),(1.54,.37),(1.63,.24),(1.66,.004)],fur,0,0,0,40,1,.82)
for s in [-1,1]:
    pts=[(s*.12,1.56),(s*.36,1.46),(s*.27,1.86)]
    extrude('Ear',pts if s>0 else pts[::-1],0,.12,fur);inner=[(s*.17,1.58),(s*.31,1.52),(s*.265,1.76)]
    extrude('Ear lining',inner if s>0 else inner[::-1],.063,.01,'f0b9a4')
    beam('Arm',(s*.3,.88,.12),(s*.1,.92,.42),.13,fur);o=set(group.objects);turn('Paw',[(0,.05),(.03,.085),(.1,.085),(.13,.05),(.131,.004)],fur,n=10);upright([q for q in group.objects if q not in o],s*.09,.92,.38)
    turn('Eye',[(1.4,.028),(1.43,.036),(1.46,.028),(1.462,.004)],line,s*.17,0,.315,8)
    for i in range(2):beam('Whisker mark',(s*.3,1.2-i*.05,.26),(s*.25,1.16-i*.05,.3),.014,line)
def stroke(a,b):beam('Muzzle',a,b,.022,line)
stroke((-.045,1.4,.345),(.045,1.4,.345));stroke((-.045,1.4,.345),(-.085,1.22,.35));stroke((.045,1.4,.345),(.085,1.22,.35));stroke((-.12,1.22,.35),(.12,1.22,.35));stroke((-.115,1.22,.35),(-.115,1.17,.35));stroke((.115,1.22,.35),(.115,1.17,.35))
tail=[(0,.55,-.24),(-.16,.6,-.4),(-.3,.7,-.42),(-.42,.62,-.42),(-.52,.68,-.42)]
for p,q in zip(tail,tail[1:]):beam('Tail',p,q,.05,line)
box('Price tag',.33,.76,.24,.16,.1,.012,'f7f7f2');beam('String',(.33,.82,.24),(.24,1.02,.26),.008,line)
export('radio-dummy',86)

begin('Flight case')
W,H,D=1.2,.78,.7
box('Shell',0,H/2+.1,0,W,H,D,'26262b')
for y in (.12,.62,.86):box('Band',0,y,0,W+.03,.04,D+.03,'b9bcc2')
for sx in [-1,1]:
    for sz in [-1,1]:
        box('Corner',sx*W/2,H/2+.1,sz*D/2,.06,H+.02,.06,'c9ccd1')
        for y in (.12,.86):turn('Ball corner',[(y-.05,.03),(y,.06),(y+.05,.03),(y+.052,.004)],'e6e8eb',sx*W/2,0,sz*D/2,8)
        turn('Castor',[(0,.03),(.02,.055),(.08,.055),(.1,.03)],'111113',sx*(W/2-.14),0,sz*(D/2-.12),10)
for s in [-1,1]:
    box('Latch',s*.34,.62,D/2+.025,.16,.14,.02,'dfe1e4');box('Latch bar',s*.34,.62,D/2+.04,.06,.1,.02,'6f737a')
box('Handle plate',0,.4,D/2+.02,.3,.16,.012,'8b8f96');beam('Handle',(-.1,.4,D/2+.05),(.1,.4,D/2+.05),.03,'111113')
export('radio-case',90)

begin('Cable coil')
for i,(r,y,c) in enumerate([(.34,.03,'1b1b1e'),(.31,.075,'d4762a'),(.35,.12,'1b1b1e'),(.32,.165,'242428')]):
    for t in range(18):
        a,b=t*tau/18,(t+1)*tau/18
        beam('Cable',(r*sin(a),y,r*cos(a)),(r*sin(b),y+.004,r*cos(b)),.05,c)
beam('Loose end',(.34,.05,0),(.62,.03,.16),.045,'1b1b1e');box('Plug',.68,.04,.19,.12,.06,.06,'e8c23a')
export('radio-cable',93)

# Step ladder, folded and leant on the wall at -Z.
begin('Step ladder')
for s in [-1,1]:
    beam('Rail',(s*.3,0,.62),(s*.22,2.5,.08),.06,'c9ccd2');beam('Back rail',(s*.26,0,.5),(s*.2,2.42,.03),.045,'9da1a8')
for i in range(8):
    t=(i+.7)/8.4
    box('Tread',0,2.5*t,.62-.54*t,.56-.13*t,.035,.12,'e4e6e9')
box('Top cap',0,2.5,.09,.5,.05,.16,'e0a42c')
export('radio-ladder',96)

# Black side curtain, 1.6 wide, hanging from a rail at 3.4.
begin('Side curtain')
n=26
pts=[];faces=[]
for j,y in enumerate((.03,3.36)):
    for i in range(n+1):pts.append((-.8+1.6*i/n,y,.09*sin(i*pi/2)))
for i in range(n):
    q=(i,i+1,i+n+2,i+n+1);c=['3c1d26','54232f','3c1d26','270f17'][i%4]
    part('Fold',[pts[v] for v in q],[(0,1,2,3)],c);part('Fold back',[pts[v] for v in q],[(3,2,1,0)],'1d0c12')
beam('Rail',(-.9,3.4,0),(.9,3.4,0),.05,'a5a8ae')
for i in range(9):box('Hook',-.76+i*.19,3.37,0,.025,.06,.05,'a5a8ae')
export('radio-drape',99)
# Stage clothes on a rail, 2.2 long. Hangers run across it.
begin('Costume rail')
for s in [-1,1]:
    beam('Upright',(s*1.05,.1,0),(s*1.05,1.72,0),.05,'c9ccd2');beam('Foot',(s*1.05,.1,-.3),(s*1.05,.1,.3),.05,'c9ccd2')
    for z in (-.28,.28):turn('Castor',[(0,.03),(.02,.05),(.07,.05),(.09,.03)],'111113',s*1.05,0,z,10)
beam('Rail',(-1.05,1.72,0),(1.05,1.72,0),.05,'e2e4e8');beam('Low rail',(-1.05,.22,0),(1.05,.22,0),.04,'c9ccd2')
for i,(c,d,l) in enumerate([('c4181c','8f0f12',1.05),('f2c21e','c08a10',.9),('2f62d8','1d3f98',1.15),('f4f1ea','cfcabb',.95),('7a2fa8','541c78',1.2),('1c1c22','3a3a44',1.0),('e65aa0','b03474',.85),('2f9a5a','1d6a3c',1.1)]):
    x=-.84+i*.24;y=1.56
    beam('Hanger hook',(x,1.74,0),(x,y+.04,0),.016,'8f9298')
    extrude('Garment',[(x-.045,y-l),(x+.045,y-l),(x+.035,y),(x-.035,y)],0,.44,c)
    for s in [-1,1]:
        beam('Sleeve',(x,y-.05,s*.2),(x,y-.5,s*.31),.075,c);box('Cuff',x,y-.5,s*.31,.085,.05,.085,d)
    box('Hem',x,y-l+.05,0,.1,.06,.45,d);box('Lapel',x+.042,y-.24,.0,.012,.3,.07,d)
export('radio-costumes',104)
save('radio')
