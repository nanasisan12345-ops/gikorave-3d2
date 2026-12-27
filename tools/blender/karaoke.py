"""Private karaoke room after the original plan: rack with the machine, floor amplifier,
hanging speakers, low table with thick rounded legs, wine sofas and a mirror ball.
Pieces face +Z with their back at z=0 unless noted.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/karaoke.py"""
from pathlib import Path
exec((Path(__file__).parent/'seating.py').read_text(encoding='utf-8'))
black,coal,grey='17161c','25242c','4a4a56'
violet,violet2='3a2a8c','5a48c0'
wine,wine2,wine3='6a1420','4c0d18','8a2230'

def mic(x,y,z,yaw=0,grip='26262e',ring_='c9ccd8',lying=True):
    """Hand microphone, lying along local X with its head at +X."""
    with Placed(x,y,z,yaw):
        turn('Mic grip',[(0,.02),(.01,.026),(.2,.034),(.215,.04)],grip,n=10)
        turn('Mic ring',[(.215,.044),(.235,.044)],ring_,n=10)
        turn('Mic head',[(.235,.046),(.27,.058),(.31,.05),(.335,.028),(.342,.004)],'8d919e',n=10)
        if lying:
            for o in list(group.objects)[-3:]:o.data.transform(Matrix.Rotation(pi/2,4,'Y'));o.data.transform(Matrix.Translation((0,0,.058)))

# Door 1.16 x 2.3 with the tall yellow light and the long bent pull.
begin('Karaoke door')
box('Frame',0,1.2,.03,1.4,2.4,.06,'2a1712');box('Leaf',0,1.17,.07,1.18,2.3,.06,'7a3f26')
for y in (.62,1.72):box('Leaf panel',-.24,y,.102,.44,.86,.012,'8c4a2e')
box('Glass frame',.16,1.28,.104,.3,1.62,.03,'3a2018');box('Glass',.16,1.28,.121,.2,1.5,.012,'glow_f0d060')
beam('Glass glint',(.1,.75,.13),(.1,1.8,.13),.03,'glow_fff2b4')
for y in (.82,1.62):beam('Pull arm',(.46,y,.09),(.46,y,.2),.045,'c8924e')
beam('Pull',(.46,.8,.2),(.46,1.64,.2),.05,'e0ac62');box('Kick plate',0,.12,.104,1.1,.18,.012,'c8924e')
for y in (.4,1.9):box('Hinge',-.6,y,.09,.05,.16,.05,'b0b4c0')
export('karaoke-door',0)

# House phone and the light switch beside the door.
begin('House phone')
box('Phone plate',0,0,.02,.22,.46,.04,'3a3550');box('Cradle',0,.03,.05,.17,.36,.05,'5a1a30')
box('Handset',0,.03,.105,.075,.3,.05,'b02a50')
for y in (-.1,.16):box('Handset end',0,y,.11,.1,.09,.08,'c83a62')
for i in range(9):
    a=i/8;beam('Cord',(.02*sin(i*2.6),-.18-.2*a,.07),(.02*sin(i*2.6+2.6),-.18-.2*(a+.125),.07),.014,'b02a50')
box('Switch plate',.32,0,.012,.15,.23,.024,'8f8a80');box('Switch',.32,.03,.03,.06,.09,.02,'d8d2c4');box('Switch lamp',.32,-.06,.03,.02,.02,.01,'glow_6affa0')
export('karaoke-phone',3)

# Amplifier and loudspeaker standing on the floor: .95 wide, .72 deep, 1.26 high.
begin('Amplifier')
extrude('Cabinet',rounded(.95,1.12,.04,0,.6,3),.34,.68,black)
box('Baffle',0,.55,.688,.83,.94,.02,'5c2418')
for i in range(13):box('Cloth thread',-.36+i*.06,.55,.7,.012,.92,.006,'6e3020')
turn('Woofer',[(0,.3),(.012,.3),(.012,.26),(-.0,.1),(.02,.09),(.03,.004)],'3e1811',n=20);upright([list(group.objects)[-1]],0,.42,.701)
turn('Tweeter',[(0,.12),(.012,.12),(.012,.1),(.0,.004)],'3e1811',n=14);upright([list(group.objects)[-1]],0,.88,.701)
beam('Baffle edge',(-.43,.075,.7),(.43,.075,.7),.03,coal)
part('Top desk',[(-.475,1.12,.68),(.475,1.12,.68),(.475,1.26,.3),(-.475,1.26,.3),(-.475,1.1,0),(.475,1.1,0),(-.475,1.1,.68),(.475,1.1,.68)],[(0,1,2,3),(3,2,5,4),(6,7,1,0),(1,7,5,2),(6,0,3,4)],coal)
for i in range(5):
    x=-.34+i*.13;turn('Knob',[(0,.034),(.03,.03),(.032,.004)],'c9ccd8',x,1.175+.02*(i%2),.52-.04*(i%2),10)
with Placed(.3,1.2,.47):
    o=box('Panel display',0,0,0,.2,.02,.1,'glow_8ae8ff');
for s in (-1,1):
    for z in (.12,.56):turn('Caster',[(0,.03),(.05,.03)],grey,s*.4,-.0,z,8)
export('karaoke-amp',6)

# Rack 3.3 x .82 x .74: catalogue books and discs in the left bay, two decks in the right bay.
begin('Karaoke rack')
w,h,d=3.3,.74,.82;oak,oak2,deep='8a7634','6a5a26','2e2814'
box('Rack top',0,h-.03,d/2,w,.06,d,oak);box('Rack foot',0,.05,d/2,w-.04,.1,d-.04,oak2);box('Rack back',0,h/2,.02,w,h-.06,.04,deep)
for x in (-w/2+.03,.02,w/2-.03):box('Rack side',x,h/2,d/2,.06,h-.08,d-.01,oak2)
box('Shelf floor',0,.12,d/2,w-.06,.04,d-.02,oak2)
cols=['b8463c','3a6fb0','d9b24a','4f8a5a','8a5ab0','d9d2c0','2f8a9a','c8708a']
x=-w/2+.09;i=0
while x<-.1:
    t=.035+.022*((i*7)%3);k=.4+.05*((i*5)%4)
    box('Songbook',x+t/2,.14+k/2,d-.2-.03*(i%2),t,k,.3,cols[(i*3+i//5)%8]);box('Spine band',x+t/2,.14+k*.8,d-.045-.03*(i%2),t*.7,.03,.012,'d9c79a')
    x+=t+.008;i+=1
for j,y in enumerate((.27,.5)):
    box('Deck',.83,y,d-.32,1.36,.18,.56,'c4c8d2' if j else '9a9eaa');box('Deck face',.83,y,d-.035,1.32,.15,.012,'3a3c48')
    box('Deck window',.62,y+.012,d-.026,.56,.07,.012,'glow_5affd0' if j else 'glow_ffb45a')
    for q in range(5):box('Deck key',1.02+q*.075,y-.02,d-.026,.05,.035,.014,'d8dce6')
    turn('Deck dial',[(0,.045),(.025,.04),(.027,.004)],'d8dce6',n=12);upright([list(group.objects)[-1]],.24,y,d-.028)
box('Deck board',.83,.385,d/2+.05,1.5,.025,d-.14,oak2)
export('karaoke-rack',10)

# The machine itself: violet case, sea-green screen and a column of blue keys.
begin('Karaoke machine')
extrude('Case',rounded(1.12,.62,.05,0,.33,3),.36,.66,violet);box('Case top',0,.648,.36,1.0,.02,.58,'2c2a34')
for i in range(7):box('Vent',-.36+i*.12,.662,.3,.05,.012,.36,'16151b')
box('Fascia',0,.33,.695,1.04,.53,.012,'2c1f72')
box('Screen rim',-.16,.38,.704,.6,.36,.016,'16122e');box('Screen',-.16,.38,.714,.54,.3,.01,'glow_9af2d8')
for i in range(4):box('Bars',-.34+i*.12,.32+.05*((i*3)%4),.721,.1,.022,.006,'glow_ffcf4a')
for i in range(4):turn('Blue key',[(0,.035),(.022,.03),(.024,.004)],'glow_58b8ff',n=10);upright([list(group.objects)[-1]],.31,.52-i*.105,.7)
for i in range(4):turn('Pink key',[(0,.03),(.018,.026),(.02,.004)],'glow_ff6ac0' if i%2 else 'glow_b48aff',n=8);upright([list(group.objects)[-1]],.43,.52-i*.105,.7)
for i in range(6):box('Slot',-.4+i*.1,.115,.703,.07,.03,.012,('glow_ff5a5a','d8dce6','d8dce6','d8dce6','d8dce6','glow_6affa0')[i])
for s in (-1,1):box('Foot',s*.42,.012,.36,.1,.024,.5,black)
export('karaoke-machine',15)

# Charging cradle with two microphones, a desk lamp shade and tambourine.
begin('Microphone cradle')
extrude('Cradle',rounded(.62,.16,.04,0,.08,3),.24,.34,violet);box('Cradle top',0,.164,.24,.56,.012,.28,violet2)
for s,c in ((-1,'2a3aa0'),(1,'a03a7a')):
    with Placed(s*.15,.12,.24):mic(0,0,0,0,c,lying=False)
    box('Charge lamp',s*.15,.06,.412,.05,.03,.008,'glow_6affa0')
turn('Tambourine',[(0,.2),(.07,.2),(.07,.185),(.0,.185)],'e8b23a',.68,0,.3,18)
for i in range(6):a=i*tau/6;turn('Jingle',[(0,.035),(.02,.035),(.021,.004)],'f0ece0',.68+.2*sin(a),.022,.3+.2*cos(a),8)
for s in (-1,1):
    beam('Maraca grip',(-.62+.05*s,.03,.42),(-.62-.03*s,.05,.16),.035,'e8c98a');turn('Maraca',[(0,.004),(.02,.05),(.08,.075),(.14,.05),(.16,.004)],'d9402a' if s<0 else '2f9a6a',-.62-.05*s,0,.08,10)
export('karaoke-cradle',19)

# Microphone on its boom stand.
begin('Microphone stand')
turn('Stand foot',[(0,.27),(.025,.27),(.05,.2),(.06,.03)],coal,n=20);turn('Pole',[(.05,.02),(.9,.018),(.9,.026),(1.0,.026),(1.0,.014),(1.32,.013)],'9a9eaa',n=8)
beam('Boom',(-.16,1.24,0),(.22,1.42,0),.024,'9a9eaa');turn('Joint',[(1.29,.03),(1.35,.03)],coal,n=8)
with Placed(.2,1.4,0):
    mic(0,0,0)
    for o in list(group.objects)[-3:]:o.data.transform(Matrix.Rotation(-.5,4,'Y'))
export('karaoke-stand',22)

# Screen 3.4 x 1.9125 (16:9) in a thin metal frame on a wall bracket, .13 deep, with a sound bar
# below and a strip of light down each side. The picture is drawn by the game at z=.13.
begin('Screen frame')
w,h=3.4,1.9125
box('Bracket',0,0,.03,1.2,.8,.06,coal)
extrude('Screen case',rounded(w+.12,h+.12,.045,0,0,3),.09,.07,black)
for s in (-1,1):
    beam('Bezel side',(s*(w/2+.03),-h/2-.045,.126),(s*(w/2+.03),h/2+.045,.126),.045,'8d919e')
    beam('Bezel rail',(-w/2-.05,s*(h/2+.03),.126),(w/2+.05,s*(h/2+.03),.126),.045,'8d919e')
    beam('Bezel lip',(s*(w/2+.004),-h/2,.133),(s*(w/2+.004),h/2,.133),.012,black)
    beam('Light case',(s*(w/2+.17),-h/2,.05),(s*(w/2+.17),h/2,.05),.09,coal)
    beam('Light strip',(s*(w/2+.17),-h/2+.05,.1),(s*(w/2+.17),h/2-.05,.1),.035,'glow_ff7ac8' if s<0 else 'glow_6fdcff')
box('Badge',0,-h/2-.03,.152,.2,.022,.006,'d8dce6');box('Power lamp',w/2-.12,-h/2-.03,.152,.03,.012,.006,'glow_58ff9a')
extrude('Sound bar',rounded(1.9,.13,.05,0,-h/2-.2,3),.09,.13,black);box('Sound bar cloth',0,-h/2-.2,.158,1.8,.09,.01,'34323e')
for i in range(30):box('Cloth rib',-.87+i*.06,-h/2-.2,.164,.008,.086,.004,'4a4856')
export('karaoke-screen',25)
# Loudspeaker hung from the ceiling. The origin is at the ceiling, the box tips down.
begin('Hanging speaker')
beam('Drop rod',(0,0,0),(0,-.62,0),.05,black);turn('Rose',[(-.03,.1),(0,.1)],black,n=12)
beam('Yoke',(-.33,-.62,0),(.33,-.62,0),.045,coal)
for s in (-1,1):beam('Yoke arm',(s*.33,-.62,0),(s*.33,-.9,0),.04,coal)
before=len(group.objects)
extrude('Speaker box',[(-.3,-.26),(.3,-.26),(.3,.26),(-.3,.26)],0,.4,black)
box('Speaker face',0,0,.206,.54,.46,.014,'4e7a78')
turn('Cone',[(0,.17),(.014,.17),(.008,.14),(-.004,.06),(.012,.05),(.014,.004)],'1d2c30',n=16);upright([list(group.objects)[-1]],0,-.02,.213)
box('Speaker badge',.17,-.17,.215,.12,.04,.008,'c9ccd8')
for o in list(group.objects)[before:]:o.data.transform(Matrix.Translation((0,0,-.9))@Matrix.Rotation(.42,4,'X'))
export('karaoke-speaker',29)

# Table 3.4 x 2.05 x .46 with an arched apron flowing into four thick legs.
begin('Low table')
w,d,h=3.4,2.05,.46;top,edge='8d83b0','6e6690'
slab('Table top',outline([(-w/2,d/2,.12),(w/2,d/2,.12),(w/2,-d/2,.12),(-w/2,-d/2,.12)],4),h-.07,.07,top)
slab('Table sheen',outline([(-w/2+.1,d/2-.1,.1),(w/2-.1,d/2-.1,.1),(w/2-.1,-d/2+.1,.1),(-w/2+.1,-d/2+.1,.1)],3),h,.002,'9a90bc')
def apron(L):
    r=.24;n=5;pts=[(-L/2,0),(-L/2+.24,0)]
    for i in range(n+1):a=pi-i*pi/2/n;pts.append((-L/2+.24+r+r*cos(a),h-.12-r+r*sin(a)+.0))
    for i in range(n+1):a=pi/2-i*pi/2/n;pts.append((L/2-.24-r+r*cos(a),h-.12-r+r*sin(a)))
    return pts+[(L/2-.24,0),(L/2,0),(L/2,h-.06),(-L/2,h-.06)]
for s in (-1,1):
    extrude('Apron',apron(w-.12),s*(d/2-.15),.18,edge)
    before=len(group.objects);extrude('Apron',apron(d-.12),0,.18,edge)
    for o in list(group.objects)[before:]:o.data.transform(Matrix.Translation((s*(w/2-.15),0,0))@Matrix.Rotation(pi/2,4,'Z'))
export('karaoke-table',32)

# Things on the table, around its centre at table height.
begin('Table things')
def glass(x,z,c):
    turn('Glass',[(0,.055),(.02,.06),(.2,.075),(.2,.068),(.16,.066),(.158,.004)],c,x,0,z,12);beam('Straw',(x-.01,.05,z),(x+.05,.3,z-.02),.014,'f4f0ea')
    turn('Coaster',[(0,.1),(.006,.1),(.007,.004)],'3a2a4c',x,0,z,14)
glass(-1.2,-.12,'d8304a');glass(1.2,-.55,'4fbf5a');glass(.75,.62,'e8a03a')
slab('Songbook cover',[(-.38,.27),(.38,.27),(.38,-.27),(-.38,-.27)],0,.05,'2a2620');box('Songbook pages',0,.025,.0,.73,.04,.52,'efe6cf')
move([o for o in list(group.objects)[-2:]],.38,0,.12,.35)
box('Gold rule',.38,.052,.12,.4,.004,.05,'c89a3a')
mic(-.4,0,.55,.5,'26262e');mic(1.05,0,.2,2.3,'2a2a55')
turn('Snack bowl',[(0,.1),(.03,.17),(.1,.22),(.1,.2),(.07,.17),(.068,.004)],'e6e2f0',-.15,0,-.62,16)
for i in range(16):
    a=i*2.4;r=.04+.12*((i*7)%5)/5;beam('Chip',(-.15+r*cos(a),.09,-.62+r*sin(a)),(-.15+(r+.05)*cos(a+.4),.14,-.62+(r+.05)*sin(a+.4)),.035,('f0b83a','e09a2a','ffd46a')[i%3])
export('karaoke-things',36)

# Song tablet leaning on its stand; the page is drawn by the game.
begin('Song tablet')
before=len(group.objects)
extrude('Tablet',rounded(.62,.44,.04,0,.22,3),0,.045,violet2);box('Tablet face',0,.22,.026,.54,.36,.01,'16122e')
for o in list(group.objects)[before:]:o.data.transform(Matrix.Rotation(-.55,4,'X'))
beam('Tablet leg',(0,.3,-.2),(0,.0,-.34),.05,violet)
box('Tablet base',0,.012,-.1,.46,.024,.36,violet)
for i in range(5):
    turn('Tablet key',[(0,.018),(.01,.016),(.011,.003)],('ff6ac0','58b8ff','ffcf4a','6affa0','d8dce6')[i],-.16+i*.08,.024,.045,8)
box('Tablet dock lamp',.2,.026,.06,.03,.008,.02,'glow_6affa0')
export('karaoke-tablet',39)

# Two sofas in wine velvet, seat .42 high. Four places each, 1.2 apart.
def sofa(name,W,places,offset):
    begin(name)
    D=.86;skin=[tuple(range(7)),tuple(range(13,6,-1))]+[(i+7,(i+1)%7+7,(i+1)%7,i) for i in range(7)]
    for s in range(places):
        x=(s-(places-1)/2)*W/places
        ring_=[(-.02,.2),(D-.02,.2),(D+.02,.25),(D+.02,.36),(D-.06,.43),(.1,.41),(-.02,.38)]
        part('Seat cushion',[(x+q*(W/places/2-.012),y,z) for q in (-1,1) for z,y in ring_],skin,wine if s%2 else '641320')
        back=[(-.08,.3),(.16,.36),(.2,.6),(.17,.82),(.1,.9),(-.02,.9),(-.1,.8)]
        part('Back cushion',[(x+q*(W/places/2-.012),y,z) for q in (-1,1) for z,y in back],skin,wine2 if s%2 else '56101c')
        for q in (-1,1):
            for y in (.52,.74):turn('Button',[(0,.022),(.012,.016),(.013,.003)],wine3,n=7);upright([list(group.objects)[-1]],x+q*.24,y,.196)
        beam('Piping',(x-W/places/2+.02,.415,D-.03),(x+W/places/2-.02,.415,D-.03),.022,wine3)
    box('Sofa base',0,.17,D/2-.02,W-.05,.08,D-.1,black)
    for s in (-1,0,1):
        for z in (.08,D-.12):turn('Sofa foot',[(0,.028),(.14,.04)],'5a5a66',s*(W/2-.16),0,z,8)
    for s in (-1,1):extrude('Sofa arm',rounded(.12,.5,.05,s*(W/2+.05),.4,3),D/2-.04,D-.02,wine2)
    export(name.lower().replace(' ','-'),offset)
sofa('Karaoke sofa',4.8,4,44)

begin('Corner stool')
turn('Stool',[(0,.22),(.03,.24),(.36,.3),(.4,.31),(.43,.29),(.445,.2),(.45,.004)],'5e3320',n=20)
for y in (.06,.34):turn('Stool band',[(y,.238+.17*y*1.02),(y+.03,.244+.17*y*1.02)],'c8924e',n=20)
export('karaoke-stool',48)

# Mirror ball, hanging from the ceiling at the origin.
begin('Mirror ball')
beam('Ball rod',(0,0,0),(0,-.24,0),.03,grey);turn('Motor',[(-.09,.07),(0,.07)],coal,n=12)
R,n,m=.27,18,10
for j in range(m):
    a,b=-pi/2+pi*j/m,-pi/2+pi*(j+1)/m
    turn('Mirrors',[(-.5+R*sin(a),max(.004,R*cos(a))),(-.5+R*sin(b),max(.004,R*cos(b)))],('dfe6f4','aeb8d6','f4f6ff')[j%3],n=n)
for i in range(46):
    a,b=i*2.399,-1.2+2.4*(i+.5)/46
    c=(R+.004)*cos(b);x,y,z=c*cos(a),-.5+(R+.004)*sin(b),c*sin(a)
    beam('Tile glint',(x-.018*sin(a),y,z+.018*cos(a)),(x+.018*sin(a),y,z-.018*cos(a)),.03,('glow_ffffff','glow_c8d6ff','glow_ffd8f4')[i%3])
export('karaoke-ball',51)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'karaoke.blend'),compress=True)
