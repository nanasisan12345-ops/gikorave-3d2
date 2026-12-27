"""The table of ネコジャラ in the game corner: a square table with a padded rail and a drum for the dice
in the middle like those of a mahjong parlour, a swivel chair, a paper lamp, the tile, the foxtail
that is laid down for a リーチ, the shelf on the wall, and the coins with the trays they lie in. What is printed on tiles and cloth is drawn
in the page (src/neko-tiles.js, src/neko-stage.js). y up, metres. Run:
blender -b --factory-startup --python tools/blender/neko.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'cherry': ('7a3420',0,.28,0), 'cherrydark': ('43190f',0,.36,0), 'cherrylight': ('a5583a',0,.27,0), 'pad': ('1d3b3c',0,.42,0), 'stitch': ('c9a368',0,.7,0),
    'brass': ('d8ac52',1,.24,0), 'chrome': ('c3c9d2',1,.2,0), 'under': ('150d0c',0,.7,0), 'rubber': ('17161a',0,.6,0), 'smoke': ('1a1c26',0,.12,0),
    'die': ('fbf4e4',0,.3,0), 'pip': ('b3202c',0,.4,0), 'teal': ('1c6f6c',0,.46,0), 'tealdark': ('0f4644',0,.5,0),
    'ivory': ('fbf3df',0,.22,0), 'amber': ('e08a1e',0,.2,0), 'stalk': ('8fa548',0,.6,0), 'tail': ('d9c26a',0,.8,0), 'taildark': ('b0933e',0,.8,0),
    'copper': ('c9743f',1,.30,0), 'copperlight': ('eda56c',1,.22,0), 'silver': ('d5dce6',1,.24,0), 'silverlight': ('f4f7fb',1,.16,0), 'note': ('efe6cc',0,.72,0), 'tray': ('2a1210',0,.55,0),
    'paper': ('ffe6b4',0,.6,.35), 'frame': ('2a1712',0,.4,0), 'vase': ('27508a',0,.18,0),
})
W, R = 1.02, .13


def ringloft(name, ring, mat, angle=.9):
    """A cross-section (inset, height) carried once round the square; outwards first, then over the top."""
    rows=[rounded(W-2*i,W-2*i,max(.02,R-i),n=7) for i,_ in ring]; n=len(rows[0])
    v=[(x,h,z) for row,(_,h) in zip(rows,ring) for x,z in row]
    f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(ring)-1) for i in range(n)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],[q[::-1] for q in f]); finish(me,name,mat,angle)
def edge(inset, h): return [(x,h,z) for x,z in rounded(W-2*inset,W-2*inset,max(.02,R-inset),n=7)]


begin('neko-table')
# Heights: rail .803, wooden track .770, cloth .764.
ringloft('Rail',[(.004,.736),(-.005,.750),(-.006,.770),(.002,.788),(.015,.799),(.033,.803),(.050,.799),(.062,.789),(.068,.776),(.069,.767)],'pad',1.2)
ringloft('Track',[(.067,.7690),(.071,.7715),(.092,.7715),(.096,.7685),(.096,.758)],'cherrylight',.7)
ringloft('Apron',[(.026,.655),(.018,.663),(.018,.680),(.012,.700),(.008,.720),(.008,.738)],'cherry',.7)
ringloft('Below',[(.300,.676),(.026,.655)],'under',.7)
for inset,h,m,r,k in ((-.0065,.761,'stitch',.0015,4),(.0665,.780,'stitch',.0015,4),(.003,.7355,'brass',.0040,6),(.0945,.7702,'brass',.0021,5)): pipe('Seam',edge(inset,h),r,m,True,k)
for q in range(4):
    with at(0,0,0,0,q*half):
        # a small drawer for every place, with a paw on its front
        rbox('Drawer',0,.697,W/2-.010,.30,.046,.016,'cherrydark',.005)
        for l in paw_loops(0,.697,.026,0,1,8): cushion('Paw',l,W/2-.003,.004,'brass',2)
    with at(0,0,0,0,q*half+half/2):
        # legs under the corners, braced, on castors
        pipe('Leg',[(0,.690,.560),(0,.40,.575),(0,.055,.590)],[.034,.027,.021],'cherry',n=10)
        lathe('Ferrule',[(.022,.050),(.026,.052),(.026,.090),(.023,.094)],'brass',12,0,0,.589,cap=False); lathe('Castor',[(0,0),(.022,0),(.030,.014),(.030,.034),(.020,.050),(0,.050)],'rubber',12,0,0,.590)
        rbox('Bracket',0,.655,.500,.06,.06,.16,'cherrydark',.012)
# the box with the works, as deep as the drawers
rbox('Works',0,.620,0,.62,.13,.62,'under',.03,3)
# drum for the dice in the middle
rbox('Drum base',0,.768,0,.150,.018,.150,'smoke',.007,3); pipe('Drum rim',[(x,.7775,z) for x,z in rounded(.146,.146,.018,n=4)],.0028,'brass',True,6)
lathe('Drum ring',[(.047,.776),(.053,.777),(.053,.783),(.047,.785)],'brass',28,cap=False); lathe('Drum floor',[(.047,.7785),(0,.7785)],'pad',28,cap=False)
for x,z,a in ((-.015,.008,.4),(.017,-.010,1.1)):
    with at(x,.7785,z,0,a):
        rbox('Die',0,.0105,0,.021,.021,.021,'die',.004,3); ball('Pip',0,.0212,0,.0044,'pip',.0010,seg=10,rings=4)
        for u in (-1,1): ball('Pip',u*.0050,.0105+u*.0050,.0106,.0022,'smoke',.0022,.0006,8,4)
for q in range(4):
    with at(0,0,0,0,q*half): rbox('Lamp seat',0,.7775,.0655,.070,.0025,.011,'smoke',.001,1)
# a tray for the coins at the right hand of every place
for q in range(4):
    with at(0,0,0,0,q*half):
        with at(.352,.7635,.352):
            rbox('Tray',0,.0012,0,.112,.0036,.112,'tray',.0016,2)
            loop=rounded(.114,.114,.014,n=5)
            pipe('Tray rim',[(x,.0042,z) for x,z in loop],.0034,'cherrylight',True,8); pipe('Tray line',[(x*.945,.0036,z*.945) for x,z in loop],.0011,'brass',True,5)
pack('neko-table')

# --- swivel chair with a low round back; the seat looks towards +z
begin('neko-chair')
for i in range(5):
    a=tau*i/5+.3; u,w=sin(a),cos(a)
    pipe('Foot',[(u*.02,.105,w*.02),(u*.13,.088,w*.13),(u*.245,.058,w*.245)],[.020,.016,.012],'chrome',n=8); ball('Castor',u*.245,.026,w*.245,.026,'rubber',seg=12,rings=8)
lathe('Column',[(.034,.08),(.034,.24),(.022,.25),(.022,.375),(.06,.385),(.06,.395)],'chrome',18)
lathe('Pan',[(.0,.388),(.19,.388),(.215,.400),(.215,.412)],'tealdark',30)
lathe('Seat',[(.205,.408),(.226,.424),(.232,.446),(.222,.466),(.190,.476),(.10,.479),(0,.479)],'teal',36)
pipe('Piping',[(.2325*sin(tau*i/36),.445,.2325*cos(tau*i/36)) for i in range(36)],.0050,'stitch',True,6)
def back(u, h, out=0):
    a=u*1.02; r=.245+out+.10*(h-.55)
    return (r*sin(a), h, -r*cos(a))
cols, rows = 14, 6
def cover(side, out, mat):
    v=[]
    for j in range(rows+1):
        for i in range(cols+1):
            u=i/cols*2-1; t=j/rows; e=(1-abs(u)**5)*sin(pi*min(1,max(0,t)))**.6 if 0<t<1 else 0
            v.append(back(u,.585+.225*t-.020*u*u*(1 if t>.5 else -1)*abs(2*t-1),side*(out*e+.006)))
    f=[(j*(cols+1)+i,j*(cols+1)+i+1,(j+1)*(cols+1)+i+1,(j+1)*(cols+1)+i) for j in range(rows) for i in range(cols)]
    me=bpy.data.meshes.new('Back'); me.from_pydata(v,[],f if side<0 else [q[::-1] for q in f]); finish(me,'Back',mat,1.2)
cover(-1,.026,'teal'); cover(1,.014,'tealdark')
rim=[back(i/9,.585+.020*(i/9)**2) for i in range(-9,10)]+[back(1,.605+.185*t/4) for t in range(1,5)]+[back(-i/9,.810-.020*(i/9)**2) for i in range(-8,10)]+[back(-1,.790-.185*t/4) for t in range(1,4)]
pipe('Back rim',rim,.0105,'chrome',True,8)
for s in (-1,1): pipe('Stay',spline([(s*.10,.395,-.12),(s*.125,.43,-.225),(s*.128,.53,-.245),back(s*.55,.62,.012)],4,False),.010,'chrome',n=8)
pack('neko-chair')

# --- lamp of paper in a dark frame, with two ears
begin('neko-lamp')
L, H0 = .25, .17
for q in range(4):
    with at(0,0,0,0,q*half):
        rbox('Paper',0,H0/2,L-.006,2*L-.02,H0-.02,.004,'paper',0)
        for x in (-L,-L/3,L/3): rbox('Bar',x,H0/2,L,.016 if x<-L*.9 else .008,H0,.016 if x<-L*.9 else .010,'frame',.002,1)
        for y,h in ((0,.016),(H0*.62,.007),(H0,.016)): rbox('Rail',0,y,L,2*L+.016,h,.016 if h>.01 else .010,'frame',.002,1)
rbox('Diffuser',0,.010,0,2*L-.02,.004,2*L-.02,'paper',0); rbox('Lid',0,H0,0,2*L,.010,2*L,'frame',.003,1)
for s in (-1,1):
    for z in (-1,1): plate('Ear',[[(s*.235,H0+.004),(s*.120,H0+.004),(s*.215,H0+.110)][::-s]],.016,'frame',.003,1,z*(L-.004)-.008); plate('Ear paper',[[(s*.220,H0+.014),(s*.150,H0+.014),(s*.208,H0+.082)][::-s]],.018,'paper',0,1,z*(L-.004)-.009)
    pipe('Cord',[(s*.16,2.15,0),(s*.16,H0,0)],.004,'frame',n=6)
pack('neko-lamp')

# --- one tile, lying with its face up: ivory above, amber below
begin('neko-tile')
rbox('Back',0,-.0100,0,.0500,.0160,.0660,'amber',.0045,3); rbox('Front',0,.0055,0,.0500,.0250,.0660,'ivory',.0048,3)
pack('neko-tile')

# --- coins, lying: copper with a paw for one, silver with the head of a cat for five; .0030 and .0034 thick
def coin(r, h, base, light):
    b=r-.0019
    lathe('Coin',[(0,0),(r-.0006,0),(r,.0006),(r,h-.0006),(r-.0005,h),(b+.0004,h),(b,h-.0007),(0,h-.0007)],base,24,angle=.5)
    lathe('Rim',[(r-.0003,h-.0002),(r-.0009,h+.0003),(b+.0002,h-.0001)],light,24,angle=1.4,cap=False)
begin('neko-coin1')
coin(.0150,.0030,'copper','copperlight')
with at(0,.0022,.0004,-half):
    for l in paw_loops(0,0,.0178,0,1,8): cushion('Paw',l,0,.0013,'copperlight',2)
pack('neko-coin1')
begin('neko-coin5')
coin(.0172,.0034,'silver','silverlight')
with at(0,.0026,0,-half):
    cushion('Face',[(x*.0208,y*.0208-.0004) for x,y in spline(catface,2)],0,.0013,'silverlight',3)
    for s in (-1,1):
        ball('Eye',s*.0046,-.0004,.0009,.0013,'silver',.0019,.0007,8,5)
        for k in (-1,1): pipe('Whisker',[(s*.0078,-.0042+k*.0004,.0010),(s*.0124,-.0044+k*.0014,.0006)],.00030,'silver',n=4)
    ball('Nose',0,-.0036,.0013,.0010,'silver',.0007,.0005,6,4)
pack('neko-coin5')
# a note of .076 by .040 that has been folded once; what is printed on it lies .0003 above (src/neko-stage.js)
begin('neko-note')
n=10; v=[]
for side in (0,1):
    for i in range(n+1):
        u=i/n*2-1; y=.0004+.0011*u*u-.0004*side
        v+=[(u*.038,y,-.020),(u*.038,y,.020)]
f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)]+[(2*(n+1)+2*i,2*(n+1)+2*i+2,2*(n+1)+2*i+3,2*(n+1)+2*i+1) for i in range(n)]
for i in range(n):
    for e in (0,1): a,b=2*i+e,2*i+2+e; c=2*(n+1); f.append((a,b,b+c,a+c) if e else (b,a,a+c,b+c))
for i,o in ((0,1),(2*n,0)): c=2*(n+1); f.append((i,i+1,i+1+c,i+c)[::1 if o else -1])
mesh('Note',v,f,'note',.9)
pack('neko-note')

# --- the foxtail that a リーチ lays on the cloth, along x with its tail on the right
begin('neko-wand')
pipe('Stalk',spline([(-.120,.004,.004),(-.05,.0045,-.003),(.02,.006,.001),(.050,.0075,.004)],5,False),.0021,'stalk',n=6)
pipe('Leaf',spline([(-.045,.005,-.003),(-.010,.010,-.018),(.020,.005,-.026)],5,False),[.0008+.0016*sin(pi*i/10) for i in range(11)],'stalk',n=5)
ball('Tail',.083,.0125,.006,.0105,'taildark',.0105,.0105,14,10)
for i in range(120):
    t=(i+.5)/120; a=i*2.39996; r=.0098*sin(pi*(.08+.86*t))**.6; x=.044+.078*t
    p=Vector((x,.0125+r*cos(a)*.95,.006+r*sin(a))); d=Vector((.45,cos(a)*.95,sin(a))).normalized()*.0125; s=Vector((0,-sin(a),cos(a)))*.0011
    tip=p+d; tip.y=max(.0006,tip.y); mesh('Hair',[p-s,p+s,tip,p-Vector((.0018,0,0))],[(0,1,2),(1,3,2),(3,0,2)],'tail' if i%3 else 'taildark',3)
pack('neko-wand')

# --- shelf for the wall: a lucky cat between two vases of foxtails
begin('neko-shelf')
rbox('Board',0,0,.13,1.70,.045,.26,'cherry',.012,3); rbox('Lip',0,-.004,.262,1.70,.026,.008,'brass',.003)
for s in (-1,1):
    profile('Bracket',[(0,-.022),(.21,-.022),(.19,-.050),(.06,-.10),(.03,-.19),(0,-.20)],s*.66-.016,s*.66+.016,'cherrydark',.004)
    with at(s*.60,.022,.13):
        lathe('Vase',[(0,0),(.045,0),(.060,.03),(.072,.09),(.060,.15),(.032,.185),(.030,.205),(.040,.218),(.034,.216),(.024,.20),(0,.19)],'vase',24); lathe('Vase line',[(.0725,.085),(.0745,.090),(.0725,.095)],'brass',24,cap=False)
        for i in range(5):
            a=i*2.4+s; u,w=.10*cos(a),.05*sin(a); h=.42+.05*(i%3)
            pts=spline([(0,.19,0),(u*.35,h*.7,w*.35),(u,h,w)],4,False); pipe('Stem',pts,.0028,'stalk',n=5)
            top=[Vector(pts[-1])+Vector((u*.45,.030*k-.012*(k/3)**2*k,w*.45))*(k/3 if k else 0) for k in range(4)]
            pipe('Foxtail',[Vector((u*(1+.16*k),h+.034*k-.004*k*k,w*(1+.16*k))) for k in range(4)],[.009,.017,.016,.006],'tail' if i%2 else 'taildark',n=8)
with at(0,.208,.120,0,0,0,1.3): kitty(seg=26)
pack('neko-shelf')
save('neko-table')
