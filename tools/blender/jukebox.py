"""The jukebox of the small bar, after the arched selectors of 1946: light tubes round an
arch, bubble tubes inside them and a window on the record that is playing. The tubes, the
bubbles, the title cards and the sleeve are added by src/jukebox-machine.js; the disc and
the arm are models of their own, around their pivots. Faces +Z, back at z=0.
References in SHOP_REFERENCES.md.
blender -b --factory-startup --python-exit-code 1 --python tools/blender/jukebox.py"""
from pathlib import Path
from random import Random
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
exec((Path(__file__).parent/'shopkit.py').read_text(encoding='utf-8'))
walnut,walnut2,dark,chrome,chrome2,red,cream='6b2f18','87421f','2a100c','d3d8dd','9aa3ad','a3161c','f4e6c4'
W,SPRING=.58,1.16


def arch(r, foot, n=18):
    return [(-r,foot),(r,foot)]+[(r*cos(pi*i/n),SPRING+r*sin(pi*i/n)) for i in range(n+1)]


begin('Jukebox')
front('Back',arch(W,.1),.0,.27,walnut)
hoop('Front arch',0,SPRING,.37,W,.27,.56,walnut2,18,.1)
hoop('Arch bead',0,SPRING,.445,.462,.56,.585,chrome,18,.2)
hoop('Arch bead',0,SPRING,.37,.388,.56,.60,chrome,18,.98)
hoop('Outer bead',0,SPRING,.562,.584,.55,.585,chrome,18,.2)
# Plinth and chrome kick plate, a little wider than the cabinet.
block('Plinth',-.6,.6,0,.12,.02,.62,dark);block('Kick plate',-.58,.58,.03,.10,.62,.635,chrome2)
block('Tube shoe',-.575,-.40,.12,.24,.54,.66,chrome);block('Tube shoe',.40,.575,.12,.24,.54,.66,chrome)
for s in (-1,1):
    for i in range(3):block('Shoe line',min(s*.41,s*.565),max(s*.41,s*.565),.145+i*.03,.153+i*.03,.66,.664,chrome2)
    # Clamps half way up and at the spring of the arch.
    for y in (.66,1.13):block('Clamp',min(s*.395,s*.565),max(s*.395,s*.565),y,y+.045,.555,.648,chrome)
hoop('Crown',0,SPRING,.40,.60,.555,.65,chrome,3) if False else None
front('Crown clamp',[(-.07,1.545),(.07,1.545),(.10,1.755),(0,1.80),(-.10,1.755)],.54,.655,chrome)
front('Crown heart',[(-.035,1.60),(.035,1.60),(.05,1.71),(0,1.735),(-.05,1.71)],.655,.668,red)

# Window: a lit back wall, a shelf, and two racks of records waiting on edge.
front('Window back',[(-.37,.97),(.37,.97)]+[(.37*cos(pi*i/16),SPRING+.37*sin(pi*i/16)) for i in range(17)],.27,.282,'5a1d22')
for i in range(9):
    a=pi*(i+.5)/9;beam('Sun ray',(.12*cos(a),1.13+.10*sin(a),.286),(.35*cos(a),SPRING+.335*sin(a),.286),.012,'c98a34')
block('Mechanism bed',-.37,.37,.97,1.0,.28,.56,'3b3f46');block('Bed edge',-.37,.37,.985,1.004,.55,.565,chrome)
hoop('Window lamp',0,SPRING,.345,.362,.30,.32,'glow_ffd391',14)
for s in (-1,1):
    block('Rack',min(s*.15,s*.335),max(s*.15,s*.335),1.0,1.05,.30,.45,chrome2)
    for i in range(7):
        x=s*(.165+i*.026);r=.085
        solid('Record',oval(-.375,1.13,r,n=14),x-.0035,x+.0035,lambda u,v,w:(w,v,-u),'17171a')
        solid('Record label',oval(-.375,1.13,.03,n=10),x-.0045,x+.0045,lambda u,v,w:(w,v,-u),('e0a030','c23b34','3f8f86')[i%3])
# Turntable: a chrome spindle leaning towards the guest.
with Placed(0,1.045,.43):
    first=set(group.objects)
    turn('Platter',[(-.03,.05),(-.02,.165),(-.004,.17),(.0,.165),(.001,.004)],chrome2,n=26)
    turn('Platter felt',[(.002,.155),(.003,.004)],'5b1a1f',n=22)
    bpy.context.view_layer.update()
    for o in [v for v in group.objects if v not in first]:o.data.transform(Matrix.Rotation(.62,4,'X'))
turn('Arm post',[(0,.03),(.10,.024),(.11,.03),(.13,.026),(.131,.003)],chrome,.255,1.0,.49,12)

# Sloping selector: the title cards lie on its face, a key under each of them.
side('Selector',[(.54,.72),(.665,.74),(.60,.985),(.54,.985)],-.37,.37,chrome2)
side('Selector end',[(.54,.71),(.675,.73),(.61,.995),(.54,.995)],-.385,-.368,chrome);side('Selector end',[(.54,.71),(.675,.73),(.61,.995),(.54,.995)],.368,.385,chrome)
block('Key shelf',-.37,.37,.655,.725,.54,.70,chrome);block('Key shelf dark',-.35,.35,.665,.715,.70,.704,dark)
for i in range(6):
    x=-.27+i*.108;block('Key',x-.04,x+.04,.672,.708,.70,.726,('c0301f','f7f2e6')[i%2])

# Speaker: red cloth behind a fan of chrome bars, a record and a pair of notes on it.
block('Cloth',-.37,.37,.12,.655,.27,.53,'7a1015')
for i in range(-4,5):
    beam('Fan bar',(i*.022,.15,.545),(i*.083,.64,.545),.017,chrome)
for y in (.135,.645):beam('Grille edge',(-.37,y,.545),(.37,y,.545),.026,chrome)
front('Badge',oval(0,.41,.135,n=28),.545,.572,'17171a');ring('Badge rim',0,.41,.128,.146,.55,.584,chrome,28)
for r in (.105,.085):ring('Badge groove',0,.41,r-.003,r,.572,.5735,'3a3a42',28)
front('Badge label',oval(0,.41,.058,n=18),.572,.58,'e0a030')
for x in (-.018,.022):
    front('Note',oval(x-.006,.393,.011,.008,n=10),.58,.587,dark);block('Note stem',x+.002,x+.006,.393,.44,.58,.587,dark)
front('Note beam',[(-.016,.432),(.028,.432),(.028,.442),(-.016,.442)],.58,.587,dark)
block('Coin plate',.405,.455,.80,.98,.56,.572,chrome) if False else None
export('taproom-jukebox',0)

# The record that plays, lying at its pivot; its label can be told apart when it turns.
begin('Playing record')
turn('Disc',[(0,.15),(.004,.155),(.008,.15),(.0085,.055)],'17171a',n=30)
for r in (.135,.115,.095,.075):turn('Groove',[(.0088,r+.002),(.0092,r-.002)],'3d3d47',n=30)
turn('Label',[(.0086,.055),(.0098,.05),(.0099,.006)],'e0a030',n=20)
box('Label mark',0,.0106,.03,.05,.0012,.012,red);box('Label mark',0,.0106,-.03,.028,.0012,.007,dark)
turn('Spindle',[(.0,.006),(.028,.005),(.029,.001)],chrome,n=8)
export('taproom-jukedisc',3)

# Pickup arm: pivot at its post, pointing along -X.
begin('Pickup arm')
turn('Hub',[(-.012,.022),(.012,.022),(.014,.004)],chrome,n=12)
beam('Arm',(.05,0,0),(-.17,.0,0),.014,chrome);box('Weight',.055,0,0,.035,.03,.035,chrome2)
box('Head',-.19,-.006,0,.05,.022,.03,cream);beam('Needle',(-.205,-.015,0),(-.205,-.034,0),.005,chrome2)
export('taproom-jukearm',5)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'jukebox.blend'),compress=True)
