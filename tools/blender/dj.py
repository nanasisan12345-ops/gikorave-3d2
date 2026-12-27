"""The DJ booth of the game corner, to be played: a table with two turntables and a mixer, and on
the wall behind it the sign, headphones and two loudspeakers. Whatever moves (record, tone arm,
knobs, faders) is a model of its own. x right and z towards the DJ, who stands at the wall; the
front of the table (z-) looks into the room. The gear has the proportions of the real thing
(SHOP_REFERENCES.md), 1.15 times as large as life like everything people handle in the town. Run:
blender -b --factory-startup --python tools/blender/dj.py"""
from pathlib import Path
# The neon tubes, letters and finishes of GIKO BEAT, without its models.
exec((Path(__file__).parent/'beat.py').read_text(encoding='utf-8').split('\ntilt, slope = ')[0])
finishes.update({
    'plinth': ('b9bec8',1,.34,0), 'plinthside': ('17181e',.2,.42,0), 'strobe': ('e8ebf0',1,.2,0), 'groove': ('15151a',.35,.24,0), 'rubber': ('0c0c0f',0,.75,0),
    'mixer': ('101116',.4,.36,0), 'line': ('8d94a6',0,.5,0), 'screen': ('0b2f44',0,.2,.35), 'cone': ('1c1d24',0,.55,0), 'wood': ('6e4a33',0,.5,0), 'paper': ('f2ead6',0,.7,0), 'soda': ('58d2b0',0,.15,0),
})
top = .94
S = 1.15
deck_x = .478


def front(fn):
    """What faces the room is written as seen from there."""
    with at(0,0,0,0,pi): fn()


begin('dj-desk')
# --- the table: carbon front with the neon of the old booth
outline8 = [(-1.02,.02),(1.02,.02),(1.06,.12),(1.06,.80),(.98,.90),(-.98,.90),(-1.06,.80),(-1.06,.12)]
def face():
    # seen from the room: z grows towards the guests
    plate('Booth',[outline8],.10,'carbon',.014,2,.22)
    neon([(-.96,.16,.328),(-.96,.72,.328),(-.86,.82,.328),(-.30,.82,.328)],'cyan',.009,wide=.07); neon([(.96,.16,.328),(.96,.72,.328),(.86,.82,.328),(.30,.82,.328)],'pinktube',.009,wide=.07)
    hexagon = lambda w,h,c,y: [(-w,y+h),(w,y+h),(w+c,y+h*.35),(w*.62,y-h),(-w*.62,y-h),(-w-c,y+h*.35)]
    plate('Inlay',[hexagon(.50,.23,.10,.44)],.012,'grille',.002,1,.318); h = [(a,b,.332) for a,b in hexagon(.51,.24,.10,.44)]; neon(h[:3],'cyan',.007); neon(h[2:]+[h[0]],'pinktube',.007)
    for u in range(9): neon([(-.32+u*.08,.33,.336),(-.32+u*.08,.38+.13*abs(sin(u*1.9+.6)),.336)],'yellow' if u%3==1 else 'cyan' if u%3 else 'pinktube',.009,wide=.03)
front(face)
for s in (-1,1): rbox('Side',s*1.01,.46,0,.06,.88,.52,'carbon',.012)
rbox('Kick',0,.05,-.04,2.0,.10,.42,'pit',.01,1)
rbox('Shelf',0,.42,.02,1.96,.03,.46,'plinthside',.006,1)
rbox('Table',0,top-.02,0,2.16,.04,.68,'shell',.012)
# crates of records under the table, on the side of the DJ
for s in (-1,1):
    with at(s*.52,.435,.03):
        for a in (-.20,.20): rbox('Crate side',a,.10,0,.014,.20,.34,'wood',.003,1)
        rbox('Crate end',0,.08,.165,.40,.16,.014,'wood',.003,1); rbox('Crate floor',0,.008,0,.40,.014,.34,'wood',0)
        for i in range(17): rbox('Sleeve',-.176+i*.022,.135+.008*(i*5%3),-.01,.006,.25,.27,('paper','redlabel','bluelabel','plate','silver')[(i*7+s)%5],0)
# --- turntables: platter to the left, arm to the right, start button near the left hand
for s in (-1,1):
    with at(s*deck_x,top,.02):
        w, d = .453*S, .353*S
        for a in (-1,1):
            for b in (-1,1): lathe('Foot',[(.026,0),(.030,.006),(.030,.022),(.022,.030)],'rubber',16,a*(w/2-.05),0,b*(d/2-.05))
        rbox('Base',0,.048,0,w,.040,d,'plinthside',.010); rbox('Plinth',0,.078,0,w,.024,d,'plinth',.008,3)
        # well of the platter
        lathe('Well',[(.196,.0902),(.196,.0912),(.190,.0912),(.190,.0902)],'plinthside',48,-.052,0,-.004,cap=False)
        # start and stop, speed keys, strobe lamp
        rbox('Start',-.222,.0915,.160,.052,.006,.044,'silver',.003,2); rbox('Start rim',-.222,.0900,.160,.060,.003,.052,'plinthside',.001,1)
        for i in range(2): rbox('Speed',-.166+i*.036,.0912,.176,.028,.005,.016,'silver',.002,1)
        lathe('Lamp',[(.017,.090),(.016,.104),(.010,.108),(0,.108)],'silver',20,-.236,0,.098); lathe('Lamp eye',[(.005,.1082),(0,.1086)],'redlabel',10,-.232,0,.094)
        lathe('Light',[(.007,.090),(.007,.098),(0,.100)],'spark',12,.052,0,.176)
        # pitch: slot, scale and the green light in the middle
        rbox('Pitch slot',.226,.0906,.085,.010,.001,.150,'pit',0)
        for i in range(11): rbox('Pitch mark',.206,.0906,.015+i*.014,.016 if i%5==0 else .009,.0008,.0016,'plinthside',0)
        # base of the arm with its ring, rest and counterweight dial
        lathe('Arm ring',[(.052,.090),(.052,.100),(.046,.104),(.040,.104),(.040,.098)],'silver',36,.186,0,-.115,cap=False); lathe('Arm base',[(.040,.098),(.036,.112),(.018,.116),(.018,.128),(0,.128)],'plinth',28,.186,0,-.115)
        for i in range(24):
            a = tau*i/24; rbox('Tick',.186+.043*sin(a),.1045,-.115+.043*cos(a),.0014,.0008,.0040,'plinthside',0)
        lathe('Rest',[(.008,.090),(.007,.116),(.010,.120),(.010,.126),(.004,.126)],'silver',14,.196,0,-.022)
        lathe('Holder',[(.012,.090),(.012,.102),(.008,.104),(0,.104)],'plinthside',16,.146,0,-.172)
# --- the mixer: two channels, each with gain, three bands and a filter, and faders
with at(0,top,.02):
    rbox('Mixer',0,.047,0,.333*S,.094,.414*S,'mixer',.010)
    rbox('Mixer face',0,.0945,0,.333*S-.018,.003,.414*S-.018,'plate',.001,1)
    for s in (-1,1):
        x = s*.108
        for i in range(5):
            z = -.190+i*.050
            lathe('Knob ring',[(.0185,.0962),(.0185,.0968),(.0170,.0968),(.0170,.0962)],'line',28,x,0,z,cap=False)
            for j in range(-5,6): a = j*.45; rbox('Dot',x+.0225*sin(a),.0964,z-.0225*cos(a),.0016,.0006,.0016,'line',0)
        rbox('Fader slot',x,.0963,.110,.006,.0008,.104,'pit',0)
        for j in range(9): rbox('Fader mark',x-.018,.0963,.062+j*.012,.010 if j%4==0 else .006,.0006,.0012,'line',0)
    rbox('Cross slot',0,.0963,.206,.150,.0008,.006,'pit',0)
    for j in range(9): rbox('Cross mark',-.064+j*.016,.0963,.192,.0012,.0006,.008 if j%4==0 else .005,'line',0)
    # BEAT FX between the channels, from top to bottom as on the real mixer: display, beat keys,
    # frequency keys, X-PAD, the selectors of effect and channel, depth, and the large key.
    # (Lamps and knobs that move belong to src/dj-unit.js.)
    rbox('Screen rim',0,.0964,-.176,.128,.002,.062,'shell',.0008,1); rbox('Screen',0,.0970,-.176,.118,.002,.052,'screen',.0006,1)
    def words(text,x,z,h,mat='line',wide=0):
        with at(x,.0961,z,-half): letters(text,0,-h/2,0,h,.0005,mat,1.0)
    for s in (-1,1):
        rbox('Beat key',s*.020,.0980,-.128,.030,.005,.014,'rubber',.0015,2)
        with at(s*.020,.1007,-.128,-half,0): plate('Arrow',[[(s*.004,0),(-s*.003,.004),(-s*.003,-.004)][::s]],.0004,'spark',0,1)
    words('BEAT',-.054,-.128,.0060)
    for i in range(3): rbox('Range key',-.030+i*.030,.0976,-.103,.024,.004,.011,'pit',.001,1)
    rbox('X-pad rim',0,.0966,-.072,.134,.0026,.030,'silver',.001,2); rbox('X-pad',0,.0974,-.072,.128,.0024,.024,'shell',.0008,1)
    for i in range(1,8): rbox('X-pad mark',-.064+i*.016,.0988,-.072,.0006,.0003,.020,'line',0)
    for x,z,n in ((-.036,-.018,14),(.036,-.018,3),(-.036,.046,0)):
        lathe('Knob ring',[(.0185,.0962),(.0185,.0968),(.0170,.0968),(.0170,.0962)],'line',28,x,0,z,cap=False)
        for j in range(n or 11):
            a = (j/((n or 11)-1)-.5)*4.7; rbox('Dot',x+.0225*sin(a),.0964,z-.0225*cos(a),.0016,.0006,.0016,'line',0)
    words('BEAT FX',-.036,.012,.0055); words('CHANNEL',.036,.012,.0048); words('DEPTH',-.036,.076,.0055); words('ON/OFF',.036,.076,.0055)
    lathe('On rim',[(.0200,.0962),(.0200,.0990),(.0165,.0990),(.0165,.0962)],'silver',32,.036,0,.046,cap=False)
    # the sockets of the headphones, on the side of the DJ
    for i in range(2):
        with at(-.140+i*.034,.040,.207*S,half): lathe('Phones',[(.010,0),(.010,.004),(.006,.004),(.006,-.004),(0,-.004)],'silver',16)
# --- what lies about: headphones, a glass of soda, a slip of paper with the order of songs
with at(.90,top,.05,0,.5):
    pipe('Phones band',[(.095*sin(a),.012+.0*a,-.095*cos(a)-.01) for a in (-1.75+3.5*i/14 for i in range(15))],[.007]*4+[.011]*7+[.007]*4,'shell',n=8)
    for e in (-1,1):
        with at(e*.095,.030,.022,0,-e*.3): lathe('Cup',[(.048,-.030),(.050,-.012),(.048,.0),(.040,.010),(0,.014)],'shell',24); lathe('Cup ring',[(.034,.0125),(.028,.0135)],'cyan',20,cap=False)
with at(-.90,top,-.12):
    lathe('Coaster',[(.050,0),(.050,.006),(0,.006)],'redlabel',24)
    lathe('Glass',[(.026,.008),(.032,.112),(.030,.112),(.0245,.012)],'silver',20,cap=False); lathe('Soda',[(.0245,.012),(.029,.092),(0,.092)],'soda',20); ball('Cherry',.006,.098,.004,.010,'ribbon',seg=10,rings=7)
    pipe('Straw',[(-.006,.014,0),(.018,.150,-.006),(.040,.166,-.012)],.003,'paper',n=6)
with at(-.90,top+.001,.14,0,.2):
    rbox('List',0,.0012,0,.13,.0016,.18,'paper',0)
    for i in range(7): rbox('Writing',-.008*(i%3),.0024,-.066+i*.021,.085-.012*(i*2%3),.0004,.004,'plinthside',0)
pack('dj-desk')

begin('dj-disc')
# Platter with its rows of strobe dots, mat and record. The label is a picture of the page.
lathe('Platter',[(.182,.0),(.191,.004),(.191,.020),(.186,.024),(.176,.024)],'plinth',72)
for row,(h,n) in enumerate(((.0075,60),(.0160,66))):
    for i in range(n):
        a = tau*i/n+row*.02
        with at(.1912*sin(a),h,.1912*cos(a),0,a): rbox('Dot',0,0,0,.0075,.0044,.0014,'strobe',0)
lathe('Mat',[(.176,.0242),(.176,.0268),(0,.0268)],'rubber',48)
lathe('Record',[(.1735,.0270),(.1745,.0285),(.1735,.0300),(.168,.0300),(.060,.0296),(.056,.0302),(0,.0302)],'groove',72)
for i in range(13):
    r = .064+i*.0083
    if i in (4,8): continue
    lathe('Track',[(r+.0066,.0298+.0),(r+.0033,.0306),(r,.0298)],'vinyl',72,cap=False)
lathe('Pin',[(.0036,.030),(.0036,.040),(.002,.042),(0,.042)],'silver',12)
pack('dj-disc')

begin('dj-arm')
# Turns round its own foot: the S-shaped tube, weight and head shell, resting beside the record.
with at(0,0,0):
    lathe('Gimbal',[(.015,0),(.015,.018),(.010,.022),(0,.022)],'silver',20)
    pipe('Tube',spline([(0,.012,-.045),(0,.012,.02),(.002,.012,.10),(-.010,.0115,.155),(-.022,.011,.190),(-.022,.0105,.215)],6,False),.0045,'silver',n=10)
    with at(0,.012,-.060,half): lathe('Weight',[(.017,-.022),(.019,-.018),(.019,.014),(.015,.018),(0,.018)],'silver',24)
    with at(-.022,.006,.236,0,-.38): rbox('Shell',0,.002,0,.017,.005,.044,'plinthside',.002,2); rbox('Cartridge',0,-.006,.006,.014,.010,.022,'redlabel',.002,1); pipe('Lift',[(.008,.003,.010),(.020,.004,.016),(.026,.008,.018)],.0014,'silver',n=5)
pack('dj-arm')

begin('dj-knob')
lathe('Knob',[(.0150,0),(.0150,.003),(.0125,.006),(.0118,.020),(.0104,.022),(0,.022)],'rubber',26); rbox('Pointer',0,.0205,-.0072,.0022,.0036,.0092,'spark',0)
pack('dj-knob')
begin('dj-fader')
rbox('Cap',0,.010,0,.030,.014,.015,'silver',.003,2); rbox('Stem',0,.002,0,.004,.006,.006,'pit',0); rbox('Stripe',0,.0172,0,.030,.0008,.0022,'pit',0)
pack('dj-fader')

begin('dj-wall')
# On the wall behind the DJ, seen from the room: sign, headphones, two loudspeakers.
for s in (-1,1):
    with at(s*.62,1.80,.05,0,0,s*.10):
        pipe('Hook',[(0,.165,-.05),(0,.165,.02),(0,.185,.03)],.006,'silver',n=6)
        pipe('Band',[(.105*sin(a),.045+.115*cos(a),.0) for a in (-1.75+3.5*i/14 for i in range(15))],[.010]*4+[.015]*7+[.010]*4,'shell',n=8)
        for e in (-1,1):
            with at(e*.112,.005,0,0,0,-e*half):
                lathe('Cup',[(.044,-.030),(.058,-.024),(.060,-.004),(.050,.016),(0,.022)],'shell',24); lathe('Cup ring',[(.047,.0165),(.040,.0205)],'cyan' if s<0 else 'pinktube',24,cap=False); lathe('Pad',[(.030,-.046),(.054,-.044),(.057,-.028)],'cushion',24,cap=False)
    # a loudspeaker on a bracket, turned a little to the floor
    with at(s*1.36,2.06,.30,.16,-s*.16):
        rbox('Cabinet',0,0,0,.40,.66,.34,'shell',.018); rbox('Baffle',0,0,.171,.36,.62,.006,'mixer',.002,1)
        with at(0,-.12,.175,half): lathe('Woofer rim',[(.158,0),(.158,.008),(.146,.014),(.138,.008)],'silver',40,cap=False); lathe('Woofer',[(.138,.010),(.128,.013),(.112,.002),(.050,-.030),(.046,-.022),(0,-.012)],'cone',40,cap=False)
        with at(0,.19,.175,half): lathe('Horn rim',[(.082,0),(.082,.008),(.074,.010)],'silver',32,cap=False); lathe('Horn',[(.074,.008),(.030,-.030),(.026,-.030),(0,-.016)],'cone',32,cap=False)
        neon([(.165*cos(a),-.12+.165*sin(a),.186) for a in (tau*i/36 for i in range(37))],'cyan' if s<0 else 'pinktube',.0055,wide=.05)
        for a in (-1,1):
            for b in (-1,1): bolt(a*.165,b*.295,.176,.007)
    rbox('Bracket',s*1.36,2.06,.06,.10,.16,.12,'plate',.006,1)
with at(0,2.46,.07):
    w = measure('DJ BOOTH • LIVE',.20)/2
    rbox('Sign back',0,.02,-.035,2*w+.34,.40,.03,'shell',.010)
    r = [(-w-.13,-.13),(-w-.09,-.17),(w+.09,-.17),(w+.13,-.13),(w+.13,.17),(w+.09,.21),(-w-.09,.21),(-w-.13,.17)]; neon([(a,b,-.012) for a,b in r+[r[0]]],'pinktube',.008,wide=.06)
    letters('DJ BOOTH • LIVE',0,-.08,-.018,.20,.018,'pinkletter',.80,.0,glow=(.07,1),bevel=.004)
    for s in (-1,1): pipe('Chain',[(s*w*.8,.22,-.03),(s*w*.8,1.86,-.03)],.004,'silver',n=4)
pack('dj-wall')
(assets/'dj'/'neon.json').write_text(json.dumps(lines,separators=(',',':'))+'\n',encoding='utf-8')
save('dj-booth')
