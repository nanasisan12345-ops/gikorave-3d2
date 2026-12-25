"""The game corner behind the curtain of the hall: fittings of the room in room coordinates
(x right, -z to the back wall) and the medal pusher around its own middle. Run:
blender -b --factory-startup --python tools/blender/corner.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'navy': ('1b2350',0,.45,0), 'indigo': ('2c2f78',0,.4,0), 'teal': ('1d8f93',0,.4,0), 'coral': ('f2695c',0,.42,0), 'butter': ('ffd25e',0,.42,0), 'mint': ('8fe0c4',0,.45,0), 'milk': ('f6f1e6',0,.4,0),
    'neon': ('ffb63a',0,.3,1), 'neonpink': ('ff5f8d',0,.3,1), 'neonblue': ('4fd4ff',0,.3,1), 'neongreen': ('10c832',0,.5,1), 'bulb': ('fff0c8',0,.3,1),
    'steel': ('b9c0cc',1,.3,0), 'dark': ('12131f',0,.4,0), 'felt': ('174a55',0,.5,0), 'clothred': ('b8384a',0,.75,0), 'clothblue': ('3a5fb0',0,.75,0), 'clothgreen': ('3c8a63',0,.75,0), 'clothplum': ('74408f',0,.75,0),
    'brass': ('e6bd62',1,.21,0), 'brassfield': ('b98a3c',1,.40,0),
    'rope': ('f2e2b8',0,.7,0), 'leaf': ('2f8a4c',0,.6,0), 'leafdark': ('1f6038',0,.65,0),
})
X, Z, H = 7, 6, 4.4


def loop3(points, r, mat, n=8): pipe('Tube',points,r,mat,True,n)


def token(r, t, n, d, grand=False):
    """A struck brass medal lying on y=0: milled edge, raised rim, a duller sunk field, a paw
    on the upper side and a cat's head on the lower one."""
    def turned(name, rings, mat, angle, caps=0):
        v=[(q(i)*sin(i*tau/n),h,q(i)*cos(i*tau/n)) for q,h in rings for i in range(n)]
        f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rings)-1) for i in range(n)]
        if caps<0: f.append(tuple(range(n))[::-1])
        if caps>0: f.append(tuple(range((len(rings)-1)*n,len(rings)*n)))
        # The faces already look outwards; mesh() would guess wrong on an open ring.
        me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); finish(me,name,mat,angle)
    even=lambda k: lambda i: r*k
    teeth=lambda i: r*(1 if i%2 else .968)
    turned('Medal rim',[(even(.845),0),(even(.945),0),(teeth,t*.13),(teeth,t*.87),(even(.945),t),(even(.845),t)],'brass',.40)
    turned('Medal field',[(even(.845),t),(even(.80),t-d)],'brassfield',.5,1)
    turned('Medal field',[(even(.80),d),(even(.845),0)],'brassfield',.5,-1)
    with at(0,t-d,0,-half):
        for l in paw_loops(0,-.02*r,r*(.88 if grand else 1.02),0,2 if grand else 1,14 if grand else 7): cushion('Medal paw',l,-.0002,d*1.05,'brass',3 if grand else 2)
        if grand:
            for i in range(16): plate('Medal star',[star(r*.70*sin(i*tau/16),r*.70*cos(i*tau/16),r*.055,.45,-i*tau/16)],d*.8,'brass',.0004,1)
    with at(0,d,0,half):
        cushion('Medal cat',scaled(spline(catface,2) if grand else catface,r*(.80 if grand else .92),0,-.06*r),-.0002,d*1.05,'brass',3 if grand else 2)
        if grand:
            for i in range(16): plate('Medal star',[star(r*.70*sin(i*tau/16),r*.70*cos(i*tau/16),r*.055,.45,-i*tau/16)],d*.8,'brass',.0004,1)


def cover(x, z, w, d, h, mat, seed):
    """A cabinet under a dust sheet: flat on top, folds that open towards the floor."""
    v, f, n, m = [], [], 56, 9
    for j in range(m+1):
        t=j/m; y=h*(1-t)
        for i in range(n):
            a=tau*i/n; c,s=cos(a),sin(a); k=(abs(c)**7+abs(s)**7)**(-1/7)
            fold=.016*t+.040*t*t*sin(i*1.7+seed)*(1 if i%2 else .7); g=.94+.06*min(1,t*7)
            v.append((x+(w/2+fold)*c*k*g,y+(.012*sin(i*.9+seed) if j==m else 0)+.012,z+(d/2+fold)*s*k*g))
    for j in range(m):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    f.append(tuple(range(n))[::-1]); mesh('Dust sheet',v,f,mat,.9)
    loop=[]
    for i in range(48):
        a=tau*i/48; c,s=cos(a),sin(a); k=(abs(c)**7+abs(s)**7)**(-1/7); loop.append((x+(w/2+.022)*c*k,h*.60+.03*sin(a*4+seed),z+(d/2+.022)*s*k))
    loop3(loop,.017,'rope',6)
    with at(x,h*.60,z+d/2+.045):
        for s in (-1,1): pipe('Bow',spline([(0,0,0),(s*.07,.06,.01),(s*.12,.01,.015),(s*.06,-.03,.01)],4),.012,'rope',True,6); pipe('End',[(0,0,0),(s*.05,-.10,.01),(s*.06,-.19,.0)],.011,'rope',n=6)
        rbox('Label',0,.30,-.012,.46,.20,.014,'milk',.006); outline('Label rim',rounded(.42,.16,.02,0,.30,3),.0,.005,'coral',5)
        words('じゅんび中',0,.298,-.004,.080,.006,'navy',0,'YuGothB.ttc',1)


def bench(x, z, ry, n):
    w=n*.92
    with at(x,0,z,0,ry):
        rbox('Bench base',0,.16,0,w,.18,.56,'dark',.02); pipe('Bench glow',[(-w/2+.04,.055,.27),(w/2-.04,.055,.27)],.012,'neonblue',n=6)
        for i in range(n):
            u=(i-(n-1)/2)*.92
            rbox('Bench seat',u,.35,.02,.89,.20,.66,('teal','coral','butter')[i%3],.05,3); rbox('Bench back',u,.74,-.27,.89,.56,.14,('teal','coral','butter')[i%3],.05,3)
            for l in paw_loops(u,.76,.13,(-.15,.12)[i%2],2,10): cushion('Bench paw',l,-.200,.012,'milk',2)


begin('corner-room')
# --- name of the room in tubes over a night-blue board
rbox('Board',0,3.30,-Z+.07,6.6,1.18,.12,'dark',.03); outline('Board rim',rounded(6.6,1.18,.12,0,3.30,5),-Z+.14,.026,'neonblue',8)
words('ゲームコーナー',0,3.28,-Z+.13,.74,.07,'neon',.012,'YuGothB.ttc',1)
for s in (-1,1):
    outline('Neon star',[(s*2.86+a,3.30+b) for a,b in star(0,0,.26,.45,s*.2)],-Z+.17,.018,'neonpink',6)
# --- comets of neon tube across the back wall, a row of bulbs below the ceiling
for s in (-1,1):
    for j,m in enumerate(('neonpink','neon','neonblue')):
        pipe('Comet',spline([(s*3.65,2.62-.10*j,-Z+.06),(s*4.6,2.90-.10*j,-Z+.06),(s*5.5,3.48-.10*j,-Z+.06),(s*6.3,3.62-.10*j,-Z+.06)],8,False),.020,m,n=8)
    # on the right GIKO BEAT stands in front of it
    if s<0: outline('Comet star',[(s*3.42+a,2.47+b) for a,b in star(0,0,.22,.45,.2)],-Z+.06,.022,'neon',6)
# --- padded dado in three colours, rounded ledge and skirting
def dado(a,b,z,ry):
    with at(0,0,0,0,ry):
        n=max(1,round((b-a)/.84)); g=(b-a)/n
        rbox('Skirting',(a+b)/2,.09,-z+.03,b-a,.18,.06,'dark',.01); rbox('Ledge',(a+b)/2,1.14,-z+.045,b-a,.07,.09,'milk',.02)
        for i in range(n): rbox('Pad',a+g*(i+.5),.64,-z+.022,g-.03,.86,.05,('indigo','teal','indigo','coral')[i%4],.022)
        pipe('Ledge glow',[(a,1.195,-z+.05),(b,1.195,-z+.05)],.012,('neonblue'),n=6)
dado(-X,X,Z,0); dado(-Z-8,Z,X,half); dado(-Z,2.78,X,-half); dado(5.02,Z+8,X,-half)
# --- the machine still to come
for x,m,h,w,seed in ((-2.26,'clothplum',1.96,1.00,6.3),): cover(x,-5.15,w,.95,h,m,seed)
# --- low stage for the middle of the back wall, with a big ball of yarn to look at
lathe('Stage',[(1.12,0),(1.12,.10),(1.06,.14),(0,.14)],'indigo',48,0,0,-5.0); loop3([(1.10*cos(a),.115,-5.0+1.10*sin(a)) for a in (tau*i/48 for i in range(48))],.016,'neonpink',6)
# --- benches at the left wall and the way in on the right
bench(-6.55,.6,half,3); bench(-6.55,3.9,half,2)
with at(X,0,3.9,0,-half):
    for s in (-1,1): rbox('Door post',s*1.13,1.42,.05,.16,2.84,.14,'indigo',.03); pipe('Door tube',[(s*1.13,.10,.14),(s*1.13,2.66,.14)],.018,'neonpink',n=8)
    rbox('Door head',0,2.86,.05,2.50,.42,.16,'dark',.03); outline('Door head rim',rounded(2.42,.34,.05,0,2.86,4),.14,.014,'neon',6)
    words('カジノ',0,2.855,.135,.22,.02,'bulb',0,'YuGothB.ttc',1)
# --- high tables with a cup, to stand at
for x,z in ((5.5,.75),(6.15,-.75)):
    with at(x,0,z):
        lathe('High table',[(.26,0),(.26,.02),(.06,.05),(.04,.10),(.04,.94),(.12,.98),(.36,1.0),(.38,1.02),(.36,1.04),(0,1.04)],'steel',32); loop3([(.385*cos(a),1.02,.385*sin(a)) for a in (tau*i/36 for i in range(36))],.010,'neonblue',5)
        lathe('Cup',[(.028,0),(.040,.12),(.044,.12),(.036,.112),(0,.105)],'coral',16,.10,1.04,.06); pipe('Straw',[(.10,1.10,.06),(.125,1.24,.05),(.155,1.25,.04)],.005,'milk',n=6)
# --- plant by the door and one in the front corner
for x,z,s in ((6.4,1.9,.8),(-6.35,5.35,.95)):
    with at(x,0,z,0,x,0,s):
        lathe('Pot',[(.22,0),(.27,.05),(.31,.40),(.29,.44),(.25,.40),(0,.40)],'coral' if x>0 else 'butter',24)
        for i in range(12):
            a=i*2.39996; h=.95+.32*((i*5)%4)/3; r=.20+.14*((i*3)%5)/4
            p=[Vector((0,.38,0)),Vector((r*.35*cos(a),.38+h*.5,r*.35*sin(a))),Vector((r*cos(a),.38+h,r*sin(a)))]; side=Vector((-sin(a),0,cos(a)))*.055
            mesh('Blade',[p[0]-side*.5,p[0]+side*.5,p[1]+side,p[2],p[1]-side],[(0,1,2,3,4)],'leaf' if i%2 else 'leafdark',3)
# --- three hanging stars and moons
for i,(x,y,z,m) in enumerate(((-3.6,3.55,-1.6,'butter'),(3.5,3.7,-1.2,'mint'),(-2.9,3.8,3.0,'coral'),(3.2,3.5,3.2,'butter'))):
    pipe('Thread',[(x,H,z),(x,y+.2,z)],.004,'steel',n=4)
    with at(x,y,z,0,.4+i): plate('Hanging star',[[(a,b) for a,b in star(0,0,.26,.5,0)]],.09,m,.03,3,-.045)
pack('corner-room')

# --- the medal pusher: four players around one tower. One side is written down and turned.
# Heights and edges are those of src/pusher.js.
field, back, front = .56, .62, 1.42
begin('pusher-body')
for q in range(4):
    with at(0,0,0,0,q*half):
        # cabinet front with rounded corners, kick plate, medal tray and the control deck
        profile('Cabinet',[(.60,.08),(1.64,.08),(1.70,.62),(1.70,.80),(.60,.80)],-.86,.86,'navy',.02)
        rbox('Kick',0,.05,1.20,1.80,.10,.86,'dark',.01); pipe('Kick glow',[(-.84,.11,1.660),(.84,.11,1.660)],.014,'neonblue',n=6)
        for i,m in enumerate(('coral','butter','teal')): pipe('Stripe',[(-.84,.30+i*.075,1.674+i*.008),(.84,.30+i*.075,1.674+i*.008)],.020,m,n=6)
        profile('Deck',[(1.50,.86),(1.50,.975),(1.80,.905),(1.83,.87),(1.80,.80),(1.62,.80)],-.86,.86,'milk',.014)
        for l in paw_loops(-.60,.52,.10,.2,2,10): cushion('Badge',l,1.698,.012,'butter',2)
        for l in paw_loops(.60,.52,.10,-.2,2,10): cushion('Badge',l,1.698,.012,'butter',2)
        # what lies on the deck: a dish of medals, the slot they go into and three round lamps
        with at(0,.952,1.665,.23):
            rbox('Dish',-.30,.004,0,.62,.024,.19,'navy',.012,3); pipe('Dish rim',[(-.30+a,.018,b) for a,b in rounded(.62,.19,.05)],.007,'gold',True,6)
            rbox('Slot plate',.36,.004,-.01,.24,.018,.14,'gold',.008); rbox('Slot',.36,.014,-.01,.012,.006,.095,'dark',.001,1)
            for i,m in enumerate(('neonpink','neon','neonblue')): ball('Deck lamp',.58+i*.075,.004,.0,.026,m,.014,seg=14,rings=6)
        # bed of the field, its open front edge and the chute
        rbox('Bed',0,.925,1.02,field*2,.05,front-back+.02,'steel',.003,1); rbox('Bed lip',0,.945,front-.004,field*2,.012,.012,'gold',.004)
        rbox('Chute',0,.84,1.47,field*2+.10,.02,.12,'dark',.002,1); rbox('Gutter',0,.86,1.05,1.36,.02,.86,'dark',.002,1)
        for s in (-1,1):
            # side walls stop before the edge: there the bed is open to the gutter
            rbox('Side wall',s*(field+.012),1.03,(back+1.31)/2,.024,.17,1.31-back,'gold',.006); rbox('Glass post',s*.72,1.49,1.52,.05,1.12,.05,'steel',.012)
            rbox('Side panel',s*.72,1.49,1.06,.03,1.12,.88,'indigo',.006); pipe('Panel tube',[(s*.695,1.02,1.40),(s*.695,1.95,1.40)],.012,'neonpink',n=6)
            rbox('Corner',s*.79,.45,1.57,.16,.72,.16,'indigo',.05,3)
        # wall above the pusher: a gold frame for the strip of drums and the relief map below it
        rbox('Back wall',0,1.57,back-.03,1.40,1.06,.06,'indigo',.006); rbox('Map back',0,1.504,back+.004,1.18,.592,.012,'dark',.004,1); outline('Map frame',rounded(1.190,.600,.030,0,1.504,5),back+.020,.014,'gold',8); pipe('Map bar',[(-.585,1.637,back+.022),(.585,1.637,back+.022)],.007,'gold',n=8)
        rbox('Scraper',0,1.046,back+.006,field*2,.024,.03,'gold',.004)
        for s in (-1,1):
            for h in (1.206,1.802): ball('Map stud',s*.593,h,back+.030,.020,'butter',rz=.012,seg=12,rings=8)
        # canopy with the name
        profile('Canopy',[(.56,2.06),(1.58,2.06),(1.66,2.14),(1.66,2.36),(1.58,2.42),(.56,2.42)],-.86,.86,'coral',.02)
        for s in (-1,1): pipe('Canopy tube',[(-.82,2.24+s*.135,1.672),(.82,2.24+s*.135,1.672)],.013,'neon',n=8)
        words('ネコメダル',0,2.235,1.655,.19,.03,'bulb',.004,'YuGothB.ttc',1); rbox('Canopy light',0,2.055,1.30,1.10,.012,.10,'bulb',.004)
# corners between the sides, up to the canopy
for q in range(4):
    with at(0,0,0,0,q*half+half/2):
        rbox('Corner post',0,1.25,1.36,.62,2.34,.10,'indigo',.04,3); pipe('Corner tube',[(0,.20,1.425),(0,2.30,1.425)],.020,'neonblue',n=8)
        for h in (.5,1.0,1.5): ball('Corner lamp',.18,h,1.41,.032,'bulb',rz=.02,seg=10,rings=6); ball('Corner lamp',-.18,h,1.41,.032,'bulb',rz=.02,seg=10,rings=6)
# tower: drum of coloured bands, crown of lamps and a dish for the great medal
lathe('Roof',[(1.62,2.41),(1.50,2.50),(.86,2.57),(.80,2.60),(0,2.60)],'navy',8,angle=.3)
lathe('Drum',[(.62,2.58),(.62,2.67),(.56,2.70),(.56,3.02),(.62,3.05),(.70,3.12),(.70,3.16),(.60,3.19),(0,3.19)],'indigo',48)
for h,r,m in ((2.68,.625,'neonpink'),(3.05,.632,'neon')): loop3([(r*cos(a),h,r*sin(a)) for a in (tau*i/48 for i in range(48))],.016,m,6)
for i in range(16):
    a=tau*i/16; ball('Drum lamp',.66*sin(a),3.09,.66*cos(a),.034,'bulb',seg=10,rings=6)
for i in range(8):
    with at(0,2.86,0,0,i*tau/8): plate('Drum star',[[(a,b) for a,b in star(0,0,.12,.48,0)]],.024,('butter','mint')[i%2],.006,2,.548)
pack('pusher-body')

# --- what moves: the pushing table and the paw that catches medals for the lottery
begin('pusher-slide')
# front face at z=0, reaching back behind the wall
rbox('Slide',0,.990,-.26,field*2-.012,.078,.52,'teal',.004,1); rbox('Slide top',0,1.0275,-.26,field*2-.012,.004,.52,'steel',.001,1); rbox('Slide lip',0,.992,-.001,field*2-.014,.070,.006,'butter',.002,1)
for i in range(5):
    for l in paw_loops(-.40+i*.20,.992,.022,0,1,8): cushion('Slide paw',l,.002,.003,'coral',2)
pack('pusher-slide')
begin('pusher-gate')
loop3([(.072*cos(a),0,.050*sin(a)) for a in (tau*i/32 for i in range(32))],.009,'neongreen',8)
for s in (-1,1): pipe('Gate arm',spline([(s*.050,0,-.036),(s*.045,.01,-.075),(0,.02,-.095)],5,False),.006,'gold',n=6)
with at(0,.030,-.060,-.25):
    for l in paw_loops(0,.03,.062,0,2,10): cushion('Gate paw',l,0,.014,'milk',3)
pack('pusher-gate')
# the spout the medals fall from; its mouth is at y=0
begin('pusher-spout')
rbox('Spout box',0,.054,-.006,.126,.076,.062,'coral',.016,4)
for s in (-1,1):
    plate('Spout ear',[[(s*.022,.084),(s*.060,.080),(s*.056,.118)][::s]],.022,'coral',.004,2,-.018); plate('Spout ear in',[[(s*.033,.087),(s*.054,.086),(s*.052,.105)][::s]],.004,'butter',.001,1,.003)
    ball('Spout lamp',s*.046,.066,.024,.0085,'neon',rz=.006,seg=12,rings=8)
plate('Spout arrow',[[(-.027,.084),(0,.040),(.027,.084)]],.007,'bulb',.002,2,.023)
rbox('Spout lip',0,.017,.026,.112,.030,.022,'gold',.008,3); rbox('Spout mouth',0,.015,.0368,.086,.013,.003,'dark',.001,1)
pipe('Spout arm',[(0,.058,-.034),(0,.058,-.056)],.012,'gold',n=10)
pack('pusher-spout')
# --- the medals of src/pusher.js: medal and giant
begin('pusher-medal'); token(.036,.0095,56,.0016); pack('pusher-medal')
begin('pusher-giant'); token(.074,.015,112,.0024,True); pack('pusher-giant')
begin('pusher-stool')
lathe('Stool foot',[(.24,0),(.24,.02),(.20,.045),(.045,.07),(.04,.52)],'steel',28); lathe('Seat',[(.06,.50),(.20,.51),(.225,.54),(.225,.585),(.20,.615),(.10,.624),(0,.624)],'coral',30)
loop3([(.226*cos(a),.548,.226*sin(a)) for a in (tau*i/30 for i in range(30))],.011,'milk',6)
pack('pusher-stool')
save('game-corner')
