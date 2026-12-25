"""Roulette and blackjack for the game hall, each around its own middle: players at +z, the
dealer at -z, y=0 on the carpet. Felt, numbers and cards are drawn in src/. Run:
blender -b --factory-startup --python tools/blender/tables.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'mahogany': ('4a1710',0,.30,0), 'wood': ('7a3218',0,.26,0), 'walnut': ('3a1a10',0,.24,0), 'nero': ('141217',0,.12,0), 'leather': ('3a1016',0,.42,0),
    'feltred': ('a3141f',0,.4,0), 'feltblack': ('131116',0,.4,0), 'feltgreen': ('12804a',0,.4,0), 'panel': ('1b1014',0,.3,0), 'acrylic': ('2a2430',0,.08,0),
    'chipblue': ('2456b8',0,.42,0), 'chipgreen': ('1c7a48',0,.42,0), 'grey': ('8d8a92',0,.7,0), 'greydark': ('55525e',0,.7,0), 'cream': ('f3dcc0',0,.7,0), 'vest': ('7a0f1c',0,.6,0),
})
order = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
reds = {1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36}
top = .92


def flatplate(name, loop, y, d, mat, bevel=.006, res=1, hole=None):
    """A board lying down: loop in (x, z), its underside at y."""
    with at(0,y,0,-half): plate(name,[[(x,-z) for x,z in l] for l in (loop,hole) if l],d,mat,bevel,res)


def pedestal(x, z=0):
    with at(x,0,z):
        lathe('Pedestal',[(.34,0),(.34,.04),(.30,.07),(.16,.11),(.12,.18),(.11,.40),(.16,.62),(.24,.72),(.26,.76),(0,.76)],'walnut',28)
        for h,r in ((.075,.30),(.17,.128),(.60,.158)): pipe('Pedestal ring',[(r*cos(a),h,r*sin(a)) for a in (tau*i/28 for i in range(28))],.011,'gold',True,6)


def stack(x, y, z, n, mat, r=.021, t=.0075):
    ring=[(r*.93,0)]
    for i in range(n): ring+=[(r,i*t+t*.5),(r*.93,i*t+t)]
    lathe('Chips',ring+[(0,n*t)],mat,14,x,y,z,.3)


# --- roulette: the wheel in the left end, the layout to the right of it
W, D, wx = 1.52, .76, -.98
def body(grow=0):
    """Straight on the right, round about the wheel on the left."""
    r=D+grow
    return [(W+grow-.10,-r),(W+grow-.03,-r+.03),(W+grow,-r+.10),(W+grow,r-.10),(W+grow-.03,r-.03),(W+grow-.10,r)]+[(-.80+(.74+grow)*cos(a),r*sin(a)) for a in (half+pi*i/22 for i in range(23))]
begin('roulette-table')
flatplate('Apron',body(-.10),.72,.075,'mahogany'); flatplate('Table',body(),.80,.115,'walnut',.012,2,oval(wx,0,.445,.445,60))
pipe('Rail',[(x,top+.010,z) for x,z in body(-.015)],.047,'leather',True,10)
pipe('Rail line',[(x,.862,z) for x,z in body(.004)],.010,'gold',True,6); pipe('Apron line',[(x,.735,z) for x,z in body(-.10)],.008,'gold',True,5)
for x in (-.95,.95): pedestal(x)
pipe('Foot rail',[(-.95,.13,0),(.95,.13,0)],.022,'gold',n=8)
for i in range(4):
    with at(-.40+i*.52,.765,D-.103): paw(0,0,0,.036,'gold',.006)
# bowl of the wheel, turned from one block
with at(wx,0,0):
    lathe('Bowl',[(0,.798),(.455,.798),(.455,.90),(.470,.93),(.470,.985),(.455,1.004),(.425,1.006),(.412,.996),(.402,.978),(.392,.972),(.380,.973),(.372,.966),(.330,.938),(.282,.914),(.276,.900),(.276,.803),(0,.803)],'wood',72)
    lathe('Bowl rim',[(.468,.953),(.478,.965),(.468,.977)],'gold',72,cap=False)
    for r,h in ((.411,.998),(.371,.9675),(.281,.9155)): pipe('Bowl line',[(r*cos(a),h,r*sin(a)) for a in (tau*i/72 for i in range(72))],.0028,'gold',True,5)
    # the eight canoes that throw the ball about
    for i in range(8):
        with at(0,0,0,0,i*tau/8+.2):
            with at(0,.952,.350,.58,0,0 if i%2 else half): ball('Canoe',0,0,0,.021,'gold',.007,.006,12,6)
# the dealer's side: rack of chips and a little brass rail
rbox('Rack',.55,top+.008,-.615,1.02,.020,.16,'panel',.006)
for i in range(11):
    u=.10+i*.09
    stack(u,top+.018,-.655,8+(i*5)%7,('chipwhite','chipred','chipblue','chipgreen','chipblack')[i//2%5]); stack(u,top+.018,-.595,5+(i*7)%9,('chipwhite','chipred','chipblue','chipgreen','chipblack')[i//2%5])
pipe('Rack rail',[(.05,top+.045,-.548),(1.05,top+.045,-.548)],.005,'gold',n=6)
for u in (.05,.55,1.05): pipe('Rack post',[(u,top,-.548),(u,top+.045,-.548)],.005,'gold',n=6)
pack('roulette-table')

# --- the part that turns, its middle at the origin, y=0 at the number ring's inner edge
begin('roulette-rotor')
step=tau/37
def sector(name, r0, y0, r1, y1, a, b, mat, n=3):
    v,f=[],[]
    for i in range(n+1):
        t=a+(b-a)*i/n; v+=[(r0*sin(t),y0,r0*cos(t)),(r1*sin(t),y1,r1*cos(t))]
    for i in range(n): f.append((i*2,i*2+1,i*2+3,i*2+2))
    mesh(name,v,f,mat)
for i,n in enumerate(order):
    a=(i-.5)*step; mat='feltgreen' if n==0 else 'feltred' if n in reds else 'feltblack'
    sector('Pocket',.150,-.030,.206,-.026,a,a+step,mat); sector('Pocket back',.206,-.026,.207,0,a,a+step,mat); sector('Pocket front',.150,-.030,.147,-.004,a,a+step,'gold')
    with at(0,0,0,0,a): rbox('Fret',0,-.012,.178,.0026,.030,.056,'gold',.0008,1)
pipe('Ring line',[(.2075*cos(a),.001,.2075*sin(a)) for a in (tau*i/74 for i in range(74))],.0022,'gold',True,5)
pipe('Ring line',[(.262*cos(a),.0105,.262*sin(a)) for a in (tau*i/74 for i in range(74))],.0026,'gold',True,5)
lathe('Rotor edge',[(.268,-.08),(.270,.004),(.264,.0105),(.258,.008)],'walnut',74,cap=False)
lathe('Cone',[(.148,-.004),(.140,.004),(.095,.028),(.060,.040),(.046,.043)],'wood',74)
for i in range(8):
    with at(0,0,0,0,i*tau/8): mesh('Inlay',[(0,.0418,.058),(.012,.0318,.090),(0,.0075,.134),(-.012,.0318,.090)],[(0,1,2,3)],'gold')
lathe('Turret',[(.052,.040),(.052,.048),(.030,.056),(.018,.066),(.015,.090),(.026,.100),(.030,.108),(.022,.118),(.010,.126),(.009,.140),(.016,.150),(.012,.162),(0,.167)],'gold',32)
for i in range(4):
    with at(0,0,0,0,i*half):
        pipe('Spoke',[(0,.104,.022),(0,.106,.070)],.006,'gold',n=8); ball('Spoke end',0,.106,.076,.0125,'gold',seg=12,rings=8)
pack('roulette-rotor')

# --- blackjack: a half round of felt, the dealer behind the straight side
begin('blackjack-table')
def arc(grow=0): return [(1.10+grow,-.46-grow*.6),(1.13+grow,-.42)]+[((1.13+grow)*cos(a),-.30+(.98+grow)*sin(a)) for a in (pi*i/30 for i in range(31))]+[(-1.13-grow,-.42),(-1.10-grow,-.46-grow*.6)]
flatplate('Apron',arc(-.12),.72,.10,'mahogany'); flatplate('Table',arc(),.81,.105,'walnut',.012,2)
pipe('Arm rest',[(x,top+.012,z) for x,z in arc(-.02)[1:-1]],.055,'leather',False,10)
pipe('Table line',[(x,.862,z) for x,z in arc(.004)],.010,'gold',True,6)
for x in (-.55,.55): pedestal(x,.02)
pipe('Foot rail',spline([(-.55,.13,.02),(-.40,.13,.36),(0,.13,.50),(.40,.13,.36),(.55,.13,.02)],6,False),.020,'gold',n=8)
for i in range(5):
    a=pi*(i+1)/6
    with at(1.012*cos(a),.77,-.30+.862*sin(a),0,half-a): paw(0,0,0,.036,'gold',.006)
# chip tray of the dealer
rbox('Tray',0,top+.010,-.375,.74,.024,.15,'panel',.008); outline_ring=[(x,top+.024,-.375+z) for x,z in rounded(.74,.15,.02)]
pipe('Tray line',outline_ring,.004,'gold',True,5)
for i in range(9):
    with at(-.32+i*.08,top+.036,-.44,half): stack(0,0,0,11+(i*4)%6,('chipblack','chipgreen','chipblue','chipred','chipwhite')[i//2%5],.024)
# shoe on the dealer's left, box for the used cards on the right
with at(.80,top,-.26,0,-.42):
    profile('Shoe',[(-.13,0),(-.13,.115),(-.09,.12),(.10,.055),(.14,.02),(.14,0)],-.055,.055,'acrylic',.006); profile('Shoe trim',[(.085,.050),(.095,.064),(.150,.026),(.145,.012)],-.057,.057,'gold',.002,1)
    rbox('Next card',0,.030,.118,.064,.004,.05,'white',.001,1)
with at(-.82,top,-.25,0,.42):
    rbox('Discard foot',0,.006,0,.095,.012,.125,'gold',.003)
    for s in (-1,1): rbox('Discard side',s*.043,.045,0,.004,.08,.12,'acrylic',.001,1)
    rbox('Discard back',0,.045,-.058,.088,.08,.004,'acrylic',.001,1); rbox('Used cards',0,.026,.004,.064,.026,.09,'white',.002,1)
pack('blackjack-table')

# --- the dealers: a calico at the wheel, a grey tabby with the cards
LIFT=.42
def dealer(name, *fur):
    begin(name)
    with at(0,.40+LIFT,0,0,0,0,3.0): kitty(*fur,False,28)
    # waistcoat, sleeves garters and a green visor instead of a second bow
    with at(0,.40+LIFT,0,0,0,0,3.0):
        for s in (-1,1): cushion('Waistcoat',[(s*.012,.030),(s*.066,.046),(s*.090,-.010),(s*.080,-.074),(s*.016,-.086)],.066,.028,'vest',3)
        for h in (.004,-.030,-.062): ball('Button',0,h,.088,.006,'gold',seg=10,rings=6)
    lathe('Dealer drum',[(.45,0),(.45,.05),(.42,.07),(.41,LIFT-.09),(.44,LIFT-.07),(.44,LIFT-.02),(0,LIFT-.02)],'mahogany',36)
    lathe('Dealer cushion',[(.43,LIFT-.02),(.445,LIFT),(.43,LIFT+.025),(.36,LIFT+.035),(0,LIFT+.038)],'leather',36)
    for h,r in ((.058,.436),(LIFT-.08,.428)): pipe('Drum ring',[(r*cos(a),h,r*sin(a)) for a in (tau*i/36 for i in range(36))],.010,'gold',True,6)
    for i in range(6):
        with at(0,0,0,0,i*tau/6): paw(0,.20,.413,.13,'gold',.010)
    pack(name,.8)
dealer('dealer-calico','white','brown','orange','amber')
dealer('dealer-tabby','grey','greydark','cream','gold')
save('tables')
