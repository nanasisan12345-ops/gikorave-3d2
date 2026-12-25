"""The crane game of the game corner: cabinet, moving parts, twelve plush balls and the locker they
are kept in. Sizes are those of src/crane.js; the floor of the field lies at y = FLOOR. Run:
blender -b --factory-startup --python-exit-code 1 --python tools/blender/crane.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'milk': ('f7f1e8',0,.38,0), 'mint': ('7fd6c2',0,.38,0), 'mintdark': ('3f9f92',0,.42,0), 'coral': ('f2695c',0,.38,0), 'butter': ('ffd25e',0,.42,0), 'sky': ('8ecbe8',0,.6,0), 'skylow': ('cfe9f2',0,.6,0),
    'steel': ('c3cad6',1,.26,0), 'dark': ('1a1c2c',0,.45,0), 'shaft': ('30344e',0,.6,0), 'mat': ('f3e6ee',0,.8,0), 'cushpink': ('f59fb4',0,.75,0), 'cushmint': ('9fdccb',0,.75,0), 'ink': ('2a2740',0,.5,0),
    'bulb': ('fff0c8',0,.3,1), 'neonpink': ('ff5f8d',0,.3,1), 'neonmint': ('3fe0c0',0,.3,1), 'lampred': ('ff4a48',0,.3,1), 'rubber': ('ff7f98',0,.55,0),
    'cellpink': ('f3b7c6',0,.7,0), 'cellmint': ('a9ddd0',0,.7,0), 'cellblue': ('a9cdea',0,.7,0), 'cellcream': ('f4e2b4',0,.7,0), 'oak': ('c99a66',0,.5,0), 'oakdark': ('8d6239',0,.55,0), 'brassy': ('e6bd62',1,.25,0),
    # cloth of the plush balls
    'cwhite': ('f8f6f0',0,.9,0), 'cblush': ('fff3ee',0,.9,0), 'cshade': ('d9d8dc',0,.9,0), 'cpale': ('d3e2f2',0,.9,0), 'cpink': ('f7a9ab',0,.9,0), 'cred': ('dc3f45',0,.85,0), 'corange': ('ee8f32',0,.9,0), 'ccream': ('fff1d8',0,.9,0),
    'ctan': ('e3a35c',0,.9,0), 'cbrown': ('a5693f',0,.9,0), 'cteal': ('2f8a84',0,.85,0), 'cgreen': ('98d873',0,.9,0), 'cgreendk': ('6fb558',0,.9,0), 'cnavy': ('33466c',0,.9,0), 'cnight': ('4a4470',0,.9,0), 'cnightdk': ('2f2b4e',0,.9,0),
    'cblue': ('3d8fe0',0,.8,0), 'cyellow': ('ffcf52',0,.8,0), 'cnori': ('1f2b35',0,.8,0), 'cturq': ('5fe6d3',0,.4,.35), 'cviolet': ('9a86f2',0,.45,0), 'cspace': ('1d2560',.25,.45,0), 'cstar': ('ffe49a',0,.4,1), 'clav': ('a9a4f0',0,.8,0),
    'thread': ('241f2b',0,.55,0), 'shine': ('ffffff',0,.2,1), 'cgold': ('ffc62e',.32,.30,.10), 'cgolddk': ('e39a1c',.32,.38,.05),
})
FLOOR, W, D = .86, .47, .40          # field: half width, half depth
CX, CZ, FENCE = -.155, .085, .15     # edges of the chute, height of its panes
TOP = 1.88


def paws(name, x, y, z, s, t, h, mat, fine=2):
    for l in paw_loops(x,y,s,t,fine,10): cushion(name,l,z,h,mat,2)


# =========================== cabinet
begin('crane-body')
# --- lower part: a rounded box, the front has the opening of the prize door
rbox('Plinth',0,.04,0,1.02,.08,.86,'dark',.01)
for s in (-1,1):
    rbox('Side',s*.525,.45,0,.05,.76,.92,'mint',.018,3); rbox('Side foot',s*.525,.115,0,.062,.07,.93,'milk',.012)
    with at(s*.55,0,0,0,s*half):
        for i,m in enumerate(('coral','butter','milk')): pipe('Side stripe',spline([(-.44,.30+i*.05,.001),(-.15,.36+i*.05,.001),(.15,.27+i*.05,.001),(.44,.33+i*.05,.001)],6,False),.013,m,n=5)
        paws('Side paw',0,.60,0,.17,.12,.014,'milk')
rbox('Back',0,.45,-.44,1.06,.76,.04,'mintdark',.01)
door=(-.3125,.42,.27,.24)
plate('Front',[rounded(1.04,.70,.03,0,.46),rounded(door[2],door[3],.03,door[0],door[1])],.05,'mint',.010,2,.405)
rbox('Front foot',0,.115,.43,1.06,.07,.06,'milk',.012)
outline('Door rim',rounded(door[2]+.03,door[3]+.03,.04,door[0],door[1],5),.455,.013,'neonpink',8)
# round window of colour with the claw's paw on it
plate('Badge',[oval(.20,.45,.185,n=40)],.014,'milk',.005,2,.452); outline('Badge rim',oval(.20,.45,.185,n=40),.466,.010,'coral',6); paws('Badge paw',.20,.445,.464,.21,-.12,.018,'coral')
for x,y,r in ((-.05,.70,.030),(.44,.66,.024),(.43,.24,.028),(-.05,.20,.022)): plate('Front star',[star(x,y,r,.5,x)],.010,'butter',.003,1,.452)
# bin behind the door, with a slope that brings the prize to the front
rbox('Bin floor',door[0],.285,.27,.30,.02,.34,'shaft',.003,1); rbox('Bin back',door[0],.55,.075,.32,.62,.02,'shaft',0)
for x in (-.475,-.150): rbox('Bin side',x,.57,.24,.012,.58,.33,'shaft',0)
rbox('Bin top',door[0],.62,.40,.30,.12,.02,'shaft',0)
# --- deck with the lever and the button
profile('Deck',[(.42,.80),(.42,.930),(.47,.930),(.715,.862),(.735,.835),(.72,.775),(.46,.755)],-.55,.55,'milk',.014,3)
pipe('Deck glow',[(-.53,.800,.737),(.53,.800,.737)],.010,'neonmint',n=6)
SLOPE=-half+atan2(.068,.245)
with at(0,.896,.592,SLOPE):
    # in this frame x is to the right, y away from the player, z out of the deck
    plate('Lever plate',[rounded(.26,.17,.05,-.21,0)],.006,'coral',.002,2,0); plate('Press plate',[rounded(.26,.17,.05,.12,0)],.006,'mint',.002,2,0)
    with at(-.21,0,.004,half): lathe('Lever ring',[(.050,0),(.050,.008),(.040,.014),(.030,.012),(0,.012)],'dark',28)
    for a in range(4): plate('Lever arrow',[[(-.21+.066*sin(a*half)+.014*u*cos(a*half)+.012*v*sin(a*half),.066*cos(a*half)-.014*u*sin(a*half)+.012*v*cos(a*half)) for u,v in ((-1,-.5),(1,-.5),(0,1))][::-1]],.003,'milk',0,1,.006)
    with at(.12,0,.004,half): lathe('Press ring',[(.062,0),(.062,.012),(.055,.018),(.047,.018),(.046,.006)],'steel',32)
    plate('Pay plate',[rounded(.13,.14,.02,.41,0)],.006,'dark',.002,2,0); rbox('Pay slot',.41,.030,.007,.050,.007,.004,'steel',.001,1)
# --- the field: soft floor beside the chute, cushions along the glass
rbox('Floor',(CX+W)/2,FLOOR-.02,0,W-CX,.04,2*D,'mat',.004,1); rbox('Floor',(CX-W)/2,FLOOR-.02,(CZ-D)/2,CX+W,.04,CZ+D,'mat',.004,1)
def cushions(x0,z0,x1,z1,n):
    for i in range(n):
        a,b=(i+.5)/n,1/n; lx,lz=abs(x1-x0),abs(z1-z0)
        rbox('Cushion',x0+(x1-x0)*a,FLOOR+.055,z0+(z1-z0)*a,max(.044,lx*b-.004),.11,max(.044,lz*b-.004),('cushpink','cushmint')[i%2],.018,3)
cushions(-W,-D+.018,W,-D+.018,5); cushions(W-.018,-D+.05,W-.018,D-.04,4); cushions(-W+.018,-D+.05,-W+.018,CZ-.02,3); cushions(CX+.02,D-.018,W-.04,D-.018,3)
# shaft of the chute and the steel edge of its panes
for x in (CX+.004,-W-.004): rbox('Shaft side',x,.72,(CZ+D)/2,.008,.28,D-CZ,'shaft',0)
for z in (CZ-.004,D+.004): rbox('Shaft end',(CX-W)/2,.72,z,CX+W,.28,.008,'shaft',0)
pipe('Pane edge',[(-W+.01,FLOOR+FENCE,CZ),(CX-.012,FLOOR+FENCE,CZ),(CX,FLOOR+FENCE,CZ+.012),(CX,FLOOR+FENCE,D-.01)],.007,'steel',n=8); pipe('Pane post',[(CX,FLOOR-.02,CZ),(CX,FLOOR+FENCE,CZ)],.007,'steel',n=8)
# --- back wall: sky with clouds, stars and a big moon
rbox('Sky',0,(FLOOR+TOP)/2,-.435,1.0,TOP-FLOOR,.02,'sky',0); rbox('Sky low',0,FLOOR+.20,-.424,.98,.40,.004,'skylow',0)
def cloud(x,y,s,m):
    for i,(a,b,r) in enumerate(((-.09,0,.055),(0,.028,.075),(.09,.004,.060),(.03,-.012,.055),(-.04,-.012,.055))): plate('Cloud',[oval(x+a*s,y+b*s,r*s,n=18)],.008+i*.0022,m,.002,1,-.424)
cloud(-.27,1.34,1.25,'milk'); cloud(.30,1.50,1.0,'milk'); cloud(.12,1.21,.8,'milk')
plate('Moon',[oval(-.22,1.66,.095,n=30)],.010,'butter',.003,2,-.424)
for x,y,r in ((.05,1.71,.030),(.36,1.70,.024),(-.40,1.50,.024),(.18,1.56,.018),(-.05,1.52,.020),(.40,1.32,.020)): plate('Sky star',[star(x,y,r,.5,x*3)],.008,'butter',.002,1,-.424)
# --- posts, glass frame and top
for sx in (-1,1):
    for sz in (-1,1): rbox('Post',sx*.515,(.84+TOP)/2,sz*.425,.050,TOP-.80,.050,'milk',.016,3)
    pipe('Post tube',[(sx*.515,.95,.454),(sx*.515,1.84,.454)],.009,'neonpink',n=8)
    rbox('Side sill',sx*.515,.855,0,.05,.05,.84,'milk',.012); rbox('Side rail',sx*.462,1.815,0,.030,.030,.82,'steel',.006)
rbox('Front sill',0,.945,.425,1.0,.03,.05,'milk',.010); rbox('Ceiling',0,TOP+.02,0,1.08,.05,.92,'milk',.014); rbox('Ceiling lamp',0,TOP-.008,.10,.80,.012,.40,'bulb',.003,1)
# --- crown: board with the name, two ears, a white face that looks over it
top=[(-.56,1.86),(.56,1.86),(.56,2.10)]+[(.56*cos(a),2.10+.115*sin(a)) for a in (pi*i/20 for i in range(1,20))]+[(-.56,2.10)]
plate('Crown',[top],.10,'coral',.020,3,.36); outline('Crown rim',[(x*.955,1.885+(y-1.86)*.92) for x,y in top],.462,.008,'milk',6)
rbox('Crown back',0,1.99,-.02,1.06,.20,.76,'mint',.02,3)
with at(0,2.24,.27):
    ball('Face',0,.02,0,.190,'cwhite',.150,.135,32,18)
    for s in (-1,1):
        with at(s*.118,.128,-.01,-.05,0,s*-.28):
            e=spline([(-.066,-.04),(-.050,.05),(-.008,.112),(.008,.112),(.050,.05),(.066,-.04)],4,False); plate('Face ear',[e],.050,'cwhite',.016,3,-.025); cushion('Face ear in',[(a*.60,b*.68) for a,b in e],.0255,.004,'cpale',2)
        outline('Face eye',oval(s*.075,.030,.013,.020,14),.127,.0045,'thread',6)
        ball('Paw',s*.165,-.060,.115,.040,'cwhite',.034,.034,14,8)
    outline('Face mouth',[(-.026,-.026),(.026,-.026),(0,.020)],.137,.0045,'thread',6)
pack('crane-body',.55)

# Lamps and lettering keep all their corners.
begin('crane-lamps')
words('まるぬいキャッチ',0,2.020,.455,.118,.022,'bulb',0,'YuGothB.ttc',1,.98)
words('とりだし口',door[0],.590,.452,.052,.008,'milk',0,'YuGothB.ttc',1)
with at(0,.896,.592,SLOPE): words('10枚',.41,-.022,.006,.046,.003,'bulb',0,'YuGothB.ttc',1)
for i in range(13):
    a=pi*(i+.5)/13; ball('Lamp',.500*cos(a),2.105+.088*sin(a),.466,.015,('bulb','lampred')[i%2],rz=.010,seg=8,rings=4)
for s in (-1,1):
    for j in range(3): ball('Lamp',s*.505,1.90+j*.075,.466,.015,('lampred','bulb')[j%2],rz=.010,seg=10,rings=6)
pack('crane-lamps')

# =========================== moving parts, around their own pivots
begin('crane-rail')
rbox('Beam',0,0,0,.90,.034,.034,'steel',.006)
for s in (-1,1): rbox('Runner',s*.448,.004,0,.05,.055,.12,'coral',.012);
pipe('Cable',spline([(-.44,.03,-.02),(-.2,.045,-.02),(.1,.03,-.02),(.44,.045,-.02)],5,False),.006,'dark',n=6)
pack('crane-rail')
begin('crane-cart')
rbox('Cart',0,.005,0,.13,.075,.11,'milk',.016,3); rbox('Cart band',0,.002,0,.134,.018,.114,'coral',.004); lathe('Cart ring',[(.030,-.055),(.034,-.050),(.034,-.030),(.028,-.028)],'steel',20)
pack('crane-cart')
begin('crane-hub')
# a cat's head: the fingers come out below its chin
lathe('Hub plate',[(.046,-.056),(.060,-.052),(.062,-.040),(.050,-.034)],'steel',28)
ball('Hub head',0,.008,0,.078,'coral',.052,.070,28,16)
for s in (-1,1):
    with at(s*.046,.046,0,0,0,s*-.30): plate('Hub ear',[[(-.022,-.012),(.022,-.012),(.004,.034),(-.004,.034)]],.020,'coral',.006,2,-.010)
    ball('Hub eye',s*.026,.014,.063,.0065,'thread',.0085,.004,10,8)
pipe('Hub mouth',spline([(-.014,-.004,.069),(-.007,-.010,.0685),(0,-.005,.070),(.007,-.010,.0685),(.014,-.004,.069)],3,False),.0022,'thread',n=5)
lathe('Neck',[(.020,.050),(.020,.075),(.012,.080)],'steel',18)
pack('crane-hub',.7)
begin('crane-finger')
# x away from the middle, y down; the pivot is the joint below the hub
pipe('Finger',spline([(-.004,.004,0),(.036,-.026,0),(.041,-.055,0),(.036,-.095,0),(.015,-.132,0)],5,False),[.0095]*21,'steel',n=10); pipe('Finger tip',spline([(.017,-.129,0),(.004,-.145,0),(-.014,-.157,0)],4,False),[.0125]*8+[.008],'rubber',n=10)
ball('Joint',0,0,0,.013,'milk',seg=12,rings=8); ball('Elbow',.040,-.047,0,.0135,'coral',rz=.012,seg=12,rings=8)
pack('crane-finger',.7)
begin('crane-stick')
pipe('Rod',[(0,0,0),(0,.075,0)],.008,'steel',n=10); lathe('Skirt',[(.034,0),(.026,.012),(.014,.020),(.009,.024)],'dark',20); ball('Knob',0,.092,0,.030,'cred',seg=20,rings=12)
pack('crane-stick')
begin('crane-press')
lathe('Cap',[(.045,0),(.045,.016),(.040,.024),(.028,.028),(0,.029)],'lampred',30)
with at(0,.0285,0,-half): paws('Cap paw',0,0,0,.036,0,.004,'milk')
pack('crane-press')

# =========================== plush balls. One is a sphere of radius 1 here, .088 in the game.
R=.088
round_=lambda v: sqrt(max(0,1-v*v))
def onigiri(v):
    p=[(-.93,.0),(-.90,.62),(-.78,.86),(-.55,.98),(-.25,.95),(.05,.82),(.35,.63),(.65,.44),(.88,.27),(1.02,.12),(1.06,0)]
    for (a,r),(b,q) in zip(p,p[1:]):
        if a<=v<=b: t=(v-a)/(b-a); return r+(q-r)*t
    return 0
form=round_
def on(u,v,l=0):
    r=form(v); w=sqrt(max(0,r*r-u*u)); n=Vector((u,v*.9 if form is round_ else .25,w)).normalized(); return Vector((u,v,w))+n*l
def patch(loop,mat,l=.012,rings=4,dome=.012):
    """Cloth sewn on: it follows the round body and stands out a little."""
    n=len(loop); cx=sum(p[0] for p in loop)/n; cy=sum(p[1] for p in loop)/n; v=[on(x,y,-.012) for x,y in loop]; f=[]
    for j in range(rings):
        t=1-j/rings; v+=[on(cx+(x-cx)*(t if j else .985),cy+(y-cy)*(t if j else .985),l+dome*(1-t*t)) for x,y in loop]
    v.append(on(cx,cy,l+dome))
    for j in range(rings): f+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    f+=[(rings*n+i,rings*n+(i+1)%n,(rings+1)*n) for i in range(n)]
    return mesh('Patch',v,f,mat,1.2)
def stroke(pts,w=.026,mat='thread',closed=False,l=.008): return pipe('Stitch',[on(u,v,l) for u,v in pts],w,mat,closed,5)
def curve(pts,n=4): return spline(pts,n,False)
def dots(x=.33,y=.10,r=.062,mat='thread'):
    for s in (-1,1): p=on(s*x,y,.0); ball('Eye',*p,r,mat,r*1.2,r*.55,12,8); q=on(s*x+.016,y+.028,.036); ball('Spark',*q,.015,'shine',seg=6,rings=4)
def smiles(x=.36,y=.10,w=.12,mat='thread'):
    for s in (-1,1): stroke(curve([(s*x-w,y-.05),(s*x-w*.5,y+.05),(s*x,y+.08),(s*x+w*.5,y+.05),(s*x+w,y-.05)],3),.026,mat)
def omega(y=-.14,w=.12,mat='thread'): stroke(curve([(-w*1.25,y+.05),(-w*.9,y-.05),(-w*.45,y-.06),(0,y+.045),(w*.45,y-.06),(w*.9,y-.05),(w*1.25,y+.05)],3),.024,mat)
def cheeks(x=.60,y=-.08,mat='cpink'):
    for s in (-1,1): patch(oval(s*x,y,.115,.075,14),mat,.008,2,.004)
def lines(x=.60,y=-.07,mat='cpink'):
    for s in (-1,1):
        for i in (-1,0,1): stroke([(s*x+i*.065-.018,y-.06),(s*x+i*.065+.018,y+.06)],.017,mat,l=.004)
def ears(outer,inner,x=.56,y=.70,s=1.0,turn=.42,tall=1.0):
    for k in (-1,1):
        with at(k*x,y,-.04,-.10,k*.10,k*-turn,s):
            e=spline([(-.33,-.16),(-.27,.18*tall),(-.05,.52*tall),(.05,.52*tall),(.27,.18*tall),(.33,-.16)],4,False)
            plate('Ear',[e],.24,outer,.085,3,-.12); cushion('Ear in',[(a*.56,b*.66+.02) for a,b in e],.112,.022,inner,2)
def body(mat,shade=None,feet=True,seam=True):
    if form is round_: ball('Body',0,0,0,1,mat,.97,1,28,18)
    else: lathe('Body',[(form(-.93+i*1.99/18)*1.0,-.93+i*1.99/18) for i in range(19)],mat,28,angle=3)
    if feet:
        for s in (-1,1): ball('Foot',s*.36,-.80,.44,.20,mat,.15,.23,14,8)
    if seam and form is round_: pipe('Seam',[(1.003*cos(a),.972*sin(a),-.10) for a in (tau*i/32 for i in range(32))],.011,shade or mat,True,4)
    # little cloth label at the side
    with at(.80,-.52,-.18,0,.9,.5): rbox('Label',.10,0,0,.16,.10,.014,'cred',.004,1)
def tail(pts,r,mat,tipmat=None):
    p=curve(pts,4); k=len(p); pipe('Tail',p,[r*(1 if i<k-2 else (.75 if i==k-2 else .30)) for i in range(k)],mat,n=8)
    if tipmat: ball('Tail tip',*p[-2],r*1.12,tipmat,seg=10,rings=6)
def scarf(mat,knob='cyellow',y=-.56):
    r=form(y)
    pipe('Scarf',[((r+.02)*cos(a),y+.03*sin(a*2),(r+.02)*sin(a)) for a in (tau*i/28 for i in range(28))],.085,mat,True,8)
    p=on(.12,y,.10); ball('Knot',*p,.075,knob,seg=12,rings=8)
    with at(.26,y-.20,.88,-.55,.2,.35): plate('Scarf end',[[(-.09,.16),(.09,.16),(.12,-.14),(0,-.06),(-.12,-.14)][::-1]],.05,mat,.015,2,-.02)
def plush(name):
    begin('plush-'+name)
    return at(s=R)

with plush('white'):
    body('cwhite','cshade'); ears('cwhite','cpale'); tail([(.10,-.45,-.92),(.35,-.50,-1.15),(.62,-.30,-1.12),(.70,-.05,-1.05)],.10,'cwhite')
    for s in (-1,1): stroke(oval(s*.42,.12,.055,.085,12),.022,closed=True)
    stroke([(-.13,-.17),(.13,-.17),(0,.07)],.025,closed=True)
pack('plush-white',.44)
with plush('blush'):
    body('cblush','cpink'); ears('cblush','cpink'); smiles(); omega(); lines(); tail([(-.10,-.45,-.92),(-.35,-.50,-1.15),(-.62,-.30,-1.12),(-.70,-.05,-1.05)],.10,'cblush')
pack('plush-blush',.44)
form=onigiri
with plush('rice'):
    body('cwhite','cshade'); patch([(-.26,-.86),(.26,-.86),(.27,-.52),(-.27,-.52)],'cnori',.014,3,.0); dots(.36,-.04,.060)
    for s in (-1,1): stroke([(s*.50,.13),(s*.28,.20)],.020)
    stroke([(-.10,-.32),(0,-.21),(.10,-.32)],.024)
pack('plush-rice',.44)
form=round_
with plush('pup'):
    body('cwhite','cshade'); dots(.34,.12); p=on(0,.0,.01); ball('Nose',*p,.075,'thread',.055,.05,12,8); stroke([(0,-.03),(0,-.10)],.018); omega(-.14,.10); lines(.60,-.05)
    for s in (-1,1):
        with at(s*.86,.38,.10,0,0,s*.42): ball('Ear',0,-.16,0,.17,'cwhite',.42,.25,16,10); ball('Ear edge',s*.05,-.17,.02,.145,'cpale',.36,.21,14,8)
    tail([(0,-.40,-.92),(.10,-.20,-1.12),(.02,.02,-1.10)],.13,'cwhite')
pack('plush-pup',.44)
with plush('bunny'):
    body('cblush','cpink'); dots(.36,.08); cheeks(.60,-.10); stroke([(-.07,-.11),(.07,-.25)],.024); stroke([(.07,-.11),(-.07,-.25)],.024); ball('Tail',0,-.42,-1.0,.20,'cblush',seg=14,rings=8)
    for s in (-1,1):
        with at(s*.36,.80,-.05,-.10,0,s*-.26): ball('Ear',0,.36,0,.17,'cblush',.50,.12,16,12); ball('Ear in',0,.36,.055,.10,'cpink',.38,.085,12,8)
    with at(.52,.80,.28,-.35,.3,-.30):
        for s in (-1,1):
            with at(s*.15,0,0,0,0,s*.25): ball('Bow',0,0,0,.16,'cred',.13,.075,14,8)
        ball('Bow knot',0,0,.04,.065,'cyellow',seg=12,rings=8)
pack('plush-bunny',.44)
with plush('penguin'):
    body('cnavy','cnightdk')
    # the white of the face reaches down over the belly
    patch(spline([(0,.30),(.20,.44),(.46,.40),(.62,.12),(.56,-.20),(.60,-.46),(.40,-.74),(0,-.84),(-.40,-.74),(-.60,-.46),(-.56,-.20),(-.62,.12),(-.46,.40),(-.20,.44)],2),'ccream',.014,6,.006)
    for s in (-1,1): p=on(s*.32,.14,.02); ball('Eye',*p,.055,'thread',.070,.035,12,8); q=on(s*.32+.014,.165,.058); ball('Spark',*q,.014,'shine',seg=6,rings=4)
    with at(*on(0,-.02,.02)): ball('Beak',0,0,.02,.15,'cyellow',.07,.12,14,8); pipe('Beak line',[(-.13,-.005,.05),(0,-.012,.142),(.13,-.005,.05)],.010,'cbrown',n=4)
    for s in (-1,1): patch(oval(s*.46,-.06,.085,.055,12),'cpink',.022,2,.003); ball('Wing',s*.98,-.18,.02,.10,'cnavy',.36,.24,12,8)
    for s in (-1,1): ball('Foot',s*.34,-.86,.46,.18,'cyellow',.08,.22,12,6)
    with at(-.10,.90,.04,-.10,0,.16):
        lathe('Cap',[(.44,0),(.46,.05),(.46,.13),(.56,.22),(.55,.28),(.40,.31),(0,.31)],'cwhite',24); lathe('Cap band',[(.468,.02),(.475,.03),(.475,.11),(.468,.12)],'cblue',24,cap=False); ball('Cap badge',0,.17,.50,.06,'cyellow',rz=.04,seg=10,rings=6)
pack('plush-penguin',.44)
with plush('bear'):
    body('ctan','cbrown'); dots(.38,.16); cheeks(.63,-.06,'cred')
    for s in (-1,1): ball('Ear',s*.66,.74,-.04,.27,'ctan',.27,.15,16,10); ball('Ear in',s*.66,.75,.055,.17,'cbrown',.17,.09,14,8)
    with at(*on(0,-.10,-.06)): ball('Muzzle',0,0,0,.27,'ccream',.20,.16,18,10); ball('Nose',0,.08,.14,.075,'thread',.055,.045,12,8); pipe('Muzzle line',curve([(-.10,-.045,.135),(-.05,-.075,.145),(0,-.03,.160),(.05,-.075,.145),(.10,-.045,.135)],3),.016,'thread',n=5)
    scarf('cteal')
pack('plush-bear',.44)
with plush('frog'):
    body('cgreen','cgreendk'); patch(spline([(0,-.38),(.36,-.44),(.46,-.64),(.30,-.82),(0,-.88),(-.30,-.82),(-.46,-.64),(-.36,-.44)],2),'ccream',.010,4,.004)
    for s in (-1,1):
        ball('Eye base',s*.48,.80,.18,.30,'cgreen',.30,.27,18,12)
        with at(s*.50,.84,.40): ball('Eye white',0,0,0,.20,'cwhite',.21,.10,16,10); ball('Pupil',-s*.02,0,.075,.095,'thread',.11,.045,12,8); ball('Spark',-s*.02+.03,.04,.115,.028,'shine',seg=6,rings=4)
    stroke(curve([(-.36,.12),(-.20,.0),(0,-.04),(.20,.0),(.36,.12)],4),.026); cheeks(.58,.02,'cpink')
    for s in (-1,1): p=on(s*.05,.26,.0); ball('Nostril',*p,.018,'thread',seg=6,rings=4)
pack('plush-frog',.44)
with plush('fox'):
    body('ccream','corange'); patch(spline([(0,.52),(.10,.70),(.40,.62),(.62,.70),(.40,.88),(0,.96),(-.40,.88),(-.62,.70),(-.40,.62),(-.10,.70)],2),'corange',.010,4,.004)
    ears('corange','cred',.60,.68,1.10,.46,1.15); smiles(.38,.14); p=on(0,.0,.01); ball('Nose',*p,.075,'thread',.055,.05,12,8); omega(-.12,.10)
    for s in (-1,1):
        for i in (-1,0,1): stroke([(s*.56,-.06+i*.08),(s*.76,-.04+i*.11)],.016,'corange')
    scarf('cred'); tail([(-.10,-.55,-.90),(-.40,-.55,-1.22),(-.62,-.25,-1.30)],.22,'corange','cwhite')
pack('plush-fox',.44)
with plush('dj'):
    body('cnight','cnightdk'); ears('cnight','cpink')
    for s in (-1,1): stroke([(s*.44-.13,.10),(s*.44+.13,.10)],.030,'cyellow'); ball('Cup',s*1.02,.10,.02,.13,'cviolet',.30,.28,18,12); ball('Cup light',s*1.11,.10,.02,.08,'cturq',.20,.19,14,8)
    stroke([(-.13,-.20),(0,-.11),(.13,-.20)],.024,'cwhite')
    pipe('Band',[(1.10*cos(a),.10+1.12*sin(a),.02) for a in (pi*i/20 for i in range(21))],.070,'cviolet',n=8)
    tail([(-.10,-.45,-.92),(-.35,-.50,-1.15),(-.62,-.30,-1.12),(-.68,-.10,-1.05)],.10,'cnight','cturq')
pack('plush-dj',.44)
with plush('star'):
    body('cspace','clav'); ears('cspace','clav')
    for s in (-1,1): stroke(curve([(s*.38-.13,.12),(s*.38-.05,.05),(s*.38+.05,.05),(s*.38+.13,.12)],3),.026,'cstar')
    omega(-.13,.11,'cstar'); cheeks(.62,-.08,'clav')
    patch([(.17*cos(a),.50+.17*sin(a)) for a in (pi*.15+pi*1.3*i/12 for i in range(13))]+[(.06+.13*cos(a),.53+.13*sin(a)) for a in (pi*1.35-pi*1.1*i/10 for i in range(11))],'cstar',.012,1,.0)
    for i in range(26):
        a=i*2.39996; h=1-2*(i+.5)/26; r=sqrt(1-h*h); d=Vector((r*sin(a),h,r*cos(a)))
        if d.z>.35 and -.35<d.y<.75: continue
        with at(*(d*.99),-atan2(d.y,sqrt(d.x*d.x+d.z*d.z)),atan2(d.x,d.z)): plate('Star',[star(0,0,(.12,.075,.095)[i%3],.45,i)],.03,'cstar',.008,1,-.006)
pack('plush-star',.44)
with plush('gold'):
    body('cgold','cgolddk'); ears('cgold','cgolddk'); tail([(.10,-.45,-.92),(.35,-.50,-1.15),(.62,-.30,-1.12),(.70,-.05,-1.05)],.10,'cgold')
    for s in (-1,1): stroke(oval(s*.42,.12,.055,.085,12),.024,closed=True)
    stroke([(-.13,-.17),(.13,-.17),(0,.07)],.027,closed=True); cheeks(.66,-.10,'cred')
pack('plush-gold',.44)

# =========================== the locker: four across, three high. Cells as in src/crane-machine.js.
begin('locker-body')
CW,CH,LD=.53,.50,.42
cell=lambda i,j: ((i-1.5)*CW,1.56-j*CH)
rbox('Base',0,.10,0,2.24,.20,LD+.02,'oakdark',.012);
for s in (-1,1): rbox('Side',s*1.10,1.02,0,.05,1.66,LD,'oak',.012)
rbox('Back',0,1.02,-LD/2+.012,2.18,1.66,.02,'oakdark',0); rbox('Top',0,1.86,0,2.28,.06,LD+.04,'oak',.014)
holes=[rounded(CW-.09,CH-.10,.045,*cell(i,j),4) for i in range(4) for j in range(3)]
plate('Doors',[rounded(2.20,1.66,.02,0,1.02)]+holes,.034,'oak',.007,2,LD/2-.034)
for j in range(4): rbox('Shelf',0,1.56+CH/2-j*CH,-.01,2.16,.028,LD-.05,'oak',.003,1)
for i in range(5): rbox('Divider',(i-2)*CW,1.06,-.01,.026,1.52,LD-.05,'oak',.003,1)
for i in range(4):
    for j in range(3):
        x,y=cell(i,j); rbox('Cell back',x,y,-LD/2+.028,CW-.03,CH-.03,.006,('cellpink','cellmint','cellblue','cellcream')[(i+j)%4],0)
        rbox('Cell lamp',x,y+CH/2-.022,.06,CW-.16,.012,.05,'bulb',.003,1); lathe('Stand',[(.115,0),(.125,.006),(.125,.020),(.110,.030),(0,.030)],'milk',28,x,y-CH/2+.014,-.03)
        outline('Door line',rounded(CW-.082,CH-.092,.049,x,y,4),LD/2+.002,.0055,'brassy',5); ball('Knob',x+CW/2-.022,y,LD/2+.010,.012,'brassy',seg=10,rings=6)
# board on top: name between two paws
plate('Board',[rounded(1.86,.27,.10,0,2.035)],.05,'coral',.012,2,-.02); outline('Board line',rounded(1.80,.21,.075,0,2.035,5),.031,.006,'milk',5)
words('自分の景品ロッカー',0,2.032,.026,.135,.014,'bulb',.002,'YuGothB.ttc',1)
for s in (-1,1): paws('Board paw',s*.77,2.03,.028,.085,s*-.2,.010,'milk')
pack('locker-body',.42)
save('crane-game')
