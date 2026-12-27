"""The DJ booth of the game corner, to be played: a table with four club players and a mixer
(djgear.py), and on the wall behind it the sign, headphones and two loudspeakers. x right and z
towards the DJ, who stands at the wall; the front of the table (z-) looks into the room. The gear
has the measures of the real thing (SHOP_REFERENCES.md), 1.15 times as large as life like
everything people handle in the town. Run:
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
# Where the devices stand: the players 3 1 | mixer | 2 4 as in a club, with their fronts in one line.
player_x = (.4365,.8368)
player_z, mixer_z = .020, .059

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
# --- cables behind the gear, tied together and led through the table
for s in (-1,1):
    for x in player_x:
        a = s*x; pipe('Cable',spline([(a-.048,top+.071,-.200),(a-.050,top+.060,-.236),(a-.03,top+.012,-.268),(a*.7,top+.008,-.286),(s*.26,top+.008,-.262),(s*.20,top+.030,-.215),(s*.18,top+.055,-.190)],5,False),.0042,'cushion',n=6)
        pipe('Mains cable',spline([(a-.129,top+.071,-.200),(a-.130,top+.050,-.240),(a-.12,top+.010,-.292),(a-.10,top+.006,-.318),(a-.09,top-.03,-.334)],5,False),.0048,'cushion',n=6)
# --- headphones on a hook at the end of the table, a glass of soda on the shelf below
with at(1.085,.80,.10,0,half):
    pipe('Hook',[(0,.09,-.006),(0,.09,.045),(0,.105,.055)],.006,'silver',n=6)
    pipe('Phones band',[(.095*sin(a),.095*cos(a)-.004,.026) for a in (-1.75+3.5*i/14 for i in range(15))],[.007]*4+[.011]*7+[.007]*4,'shell',n=8)
    for e in (-1,1):
        with at(e*.095,-.020,.026,0,0,-e*half): lathe('Cup',[(.044,-.030),(.048,-.012),(.046,.0),(.038,.010),(0,.014)],'shell',24); lathe('Cup ring',[(.033,.0125),(.027,.0135)],'cyan',20,cap=False)
with at(0,.435,.06):
    lathe('Coaster',[(.050,0),(.050,.006),(0,.006)],'redlabel',24)
    lathe('Glass',[(.026,.008),(.032,.112),(.030,.112),(.0245,.012)],'silver',20,cap=False); lathe('Soda',[(.0245,.012),(.029,.092),(0,.092)],'soda',20); ball('Cherry',.006,.098,.004,.010,'ribbon',seg=10,rings=7)
    pipe('Straw',[(-.006,.014,0),(.018,.150,-.006),(.040,.166,-.012)],.003,'paper',n=6)
pack('dj-desk')

exec((Path(__file__).parent/'djgear.py').read_text(encoding='utf-8'))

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
