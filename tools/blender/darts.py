"""The dartboard of Bar 774: a bristle board in its cabinet, the lamp over it, the mat with
the throwing line and the darts. Measures are those of a real board in millimetres, set to
the size of the town by S; the numbers are those of src/darts.js. Run:
blender -b --factory-startup --python tools/blender/darts.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'sisalblack': ('17161a',0,.86,0), 'sisalcream': ('e6d3a4',0,.86,0), 'sisalred': ('bf1f26',0,.80,0), 'sisalgreen': ('16804a',0,.80,0),
    'wire': ('d5dae0',.85,.30,0), 'ringblack': ('0d0c0f',0,.62,0), 'numberwire': ('f0f3f5',.45,.30,0),
    'walnut': ('5a2d17',0,.38,0), 'walnutdark': ('3a1a0d',0,.42,0), 'felt': ('1f3a30',0,.92,0), 'slate': ('1d2522',0,.88,0), 'brass': ('d99f3e',1,.28,0),
    'iron': ('19181c',.5,.42,0), 'bulb': ('fff0c4',0,.3,1),
    'tungsten': ('9aa2ac',1,.30,0), 'grip': ('4a4f57',.9,.46,0), 'point': ('dfe4ea',1,.18,0), 'shaftblack': ('141316',0,.34,0),
    'flightorange': ('f2742a',0,.44,0), 'flightblue': ('2f7fd6',0,.44,0), 'flightpale': ('fff1d6',0,.44,0),
    'rubber': ('1d1c21',0,.88,0), 'rubberedge': ('313039',0,.80,0), 'mark': ('f3ead2',0,.66,0), 'markred': ('c42730',0,.66,0),
})
S = .00125
ORDER = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
BULL, OUTER, T0, T1, D0, D1, RIM = 6.35, 15.9, 99.4, 107.4, 162, 170, 225.5


def spot(r, a): return (r*sin(a), r*cos(a))
def wedge(r0, r1, i, n):
    """One bed of the board, clockwise from the top."""
    a, b = (i-.5)*tau/20, (i+.5)*tau/20
    return [spot(r1, a+(b-a)*j/n) for j in range(n+1)]+[spot(r0, b+(a-b)*j/n) for j in range(n+1)]
def flat_bed(name, loop, z, mat):
    area = sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(loop, loop[1:]+loop[:1]))
    me = bpy.data.meshes.new(name)
    me.from_pydata([(x,y,z) for x,y in loop], [], [tuple(range(len(loop)))[::1 if area > 0 else -1]])
    finish(me, name, mat)
def circle(r, n=60): return [spot(r, i*tau/n) for i in range(n)]


# =============================================================== the board, its centre at 0,0
begin('darts-board')
with at(0,0,0,0,0,0,S):
    lathe_ring = [(RIM-6,0),(RIM,5),(RIM,33),(RIM-5,38),(D1+1,38)]
    with at(0,0,0,half): lathe('Number ring', lathe_ring, 'ringblack', 80, cap=False)
    for i in range(20):
        dark = i%2 == 0
        for k,(r0,r1,n) in enumerate(((OUTER,T0,3),(T0,T1,4),(T1,D0,4),(D0,D1,4))):
            mat = ('sisalblack' if dark else 'sisalcream') if k%2 == 0 else ('sisalred' if dark else 'sisalgreen')
            flat_bed('Bed', wedge(r0,r1,i,n), 38, mat)
        a = (i+.5)*tau/20
        # The spider: thin blades standing a little out of the sisal.
        pipe('Spider', [(*spot(OUTER,a),38.6),(*spot(D1+6,a),38.6)], .85, 'wire', n=4)
    loop = circle(OUTER,32)
    flat_bed('Outer bull', loop, 38, 'sisalgreen'); flat_bed('Bull', circle(BULL,20), 38.25, 'sisalred')
    for r,n in ((BULL,20),(OUTER,32),(T0,80),(T1,80),(D0,80),(D1,80)): outline('Spider ring', circle(r,n), 38.7, .85, 'wire', 4)
    # Numbers of bent wire on their own hoop.
    outline('Number hoop', circle(219,80), 39.5, 1.3, 'numberwire', 4)
    for i,n in enumerate(ORDER):
        x,y = spot(197, i*tau/20)
        words(str(n), x, y, 38.2, 33, 3.2, 'numberwire', 0, 'arialbd.ttf', 2, .94)
pack('darts-board')

# =============================================================== cabinet with its doors open
begin('darts-cabinet')
W, H, D = .66, .74, .115
rbox('Back',0,0,.010,W,H,.020,'walnutdark',.003)
plate('Surround',[rounded(W-.03,H-.03,.01),circle(RIM*S+.004,72)],.030,'felt',.003,1,.020)
for s in (-1,1):
    rbox('Side',s*(W/2-.010),0,D/2,.020,H,D,'walnut',.004); rbox('Top and bottom',0,s*(H/2-.010),D/2,W,.020,D,'walnut',.004)
# Doors folded back against the wall, slate towards the room.
for s in (-1,1):
    x = s*(W/2+.006+W/4)
    rbox('Door',x,0,.017,W/2,H,.022,'walnut',.005); rbox('Slate',x,0,.0285,W/2-.062,H-.074,.003,'slate',.001)
    for e in (-1,1):
        rbox('Stile',x+e*(W/4-.016),0,.031,.032,H,.012,'walnut',.004); rbox('Rail',x,e*(H/2-.019),.031,W/2-.03,.038,.012,'walnut',.004)
        rbox('Hinge',s*(W/2+.002),e*.24,.034,.026,.070,.008,'brass',.002)
    ball('Knob',x+s*(W/4-.016),0,.046,.011,'brass',seg=12,rings=8)
    rbox('Chalk ledge',x,-H/2+.030,.052,W/2-.05,.010,.040,'walnut',.003)
    for j,c in enumerate(('mark','flightorange' if s<0 else 'flightblue')):
        with at(x-.05+.07*j,-H/2+.040,.056,0,0,half): lathe('Chalk',[(.0055,-.022),(.006,.022)],c,10)
# Holder with the darts waiting under the board.
rbox('Dart shelf',0,-H/2-.045,.045,.34,.016,.075,'walnut',.004); rbox('Dart shelf back',0,-H/2-.034,.012,.36,.076,.018,'walnutdark',.004)
pack('darts-cabinet')

# =============================================================== lamp on an arm over the board
begin('darts-lamp')
rbox('Lamp foot',0,0,.008,.10,.07,.016,'brass',.005,3)
pipe('Arm',spline([(0,.0,.014),(0,.075,.06),(0,.112,.20),(0,.085,.33),(0,.03,.375)],6,False),.0075,'brass',n=8)
with at(0,.022,.385,.50):
    with at(0,0,0,0,0,half): lathe('Shade',[(.010,-.232),(.046,-.226),(.050,-.215),(.050,.215),(.046,.226),(.010,.232)],'iron',20)
    rbox('Lit strip',0,-.046,0,.40,.012,.060,'bulb',.004)
pack('darts-lamp')

# =============================================================== rubber mat, from the wall to the line
begin('darts-mat')
L, B = 2.62, .74
rbox('Mat',0,.0035,L/2+.10,B,.007,L,'rubber',.003);
for s in (-1,1): rbox('Mat edge',s*(B/2-.018),.0072,L/2+.10,.018,.002,L-.06,'rubberedge',.0008)
rbox('Line',0,.0076,2.4625,B-.08,.003,.030,'mark',.001)
rbox('Line edge',0,.0078,2.441,B-.08,.003,.010,'markred',.001)
with at(0,.0072,0,-half):
    words('2.37 m',0,-2.36,0,.085,.0016,'mark',0,'arialbd.ttf',2)
    for x,y,k,mat in ((0,-1.30,.13,'markred'),): paw(x,y,0,k,mat,.0016,0,1,7)
pack('darts-mat')

# =============================================================== darts, point at 0,0,0, flight to +z
def dart(name, wing, stripe):
    begin(name)
    with at(0,0,0,0,0,0,S):
        with at(0,0,0,half):
            lathe('Point',[(.15,0),(1.05,7),(1.15,34)],'point',8)
            ring = [(1.2,33),(2.6,35.5),(3.3,39)]
            for j in range(9): ring += [(3.45,40.5+j*4.4),(2.85,41.6+j*4.4),(2.85,43.2+j*4.4),(3.45,44.3+j*4.4)]
            lathe('Barrel',ring+[(3.2,82),(2.2,85)],'tungsten',12,angle=.9)
            lathe('Shaft',[(2.2,84.5),(2.9,87),(2.2,91),(2.1,118),(1.4,124)],'shaftblack',10)
            lathe('Shaft ring',[(2.4,99),(2.9,100),(2.9,102),(2.4,103)],stripe,10)
        for q in range(2):
            with at(0,0,0,0,0,q*half+half/2):
                with at(0,0,0,0,half,0):
                    # Side view: x runs back along the dart after the turn.
                    side = [(-112,1),(-120,12),(-128,17.5),(-146,17.5),(-151,12),(-151,-12),(-146,-17.5),(-128,-17.5),(-120,-12),(-112,-1)]
                    plate('Flight',[side],.9,wing,0,1,-.45)
                    for s in (-1,1): plate('Flight stripe',[[(-131,s*13.4),(-146,s*13.4),(-146,s*16),(-131,s*16)][::s]],1.3,stripe,0,1,-.65)
    pack(name)
dart('darts-orange','flightorange','flightpale')
dart('darts-blue','flightblue','flightpale')
save('darts')
