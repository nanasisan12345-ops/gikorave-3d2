"""The fittings of 星空シネマ: the red folding seat, the stage with its golden frame and pelmet,
one half of the curtain, the hanging lamp and the popcorn stand. The layout follows
src/cinema-hall.js: x right, y up, z to the entrance, the floor of each piece at y=0. Run:
blender -b --factory-startup --python tools/blender/cinema.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'plush': ('b31f2c',0,.82,0), 'plushdark': ('7d1420',0,.86,0), 'walnut': ('4b2520',0,.42,0), 'cherry': ('7a3a2c',0,.38,0), 'brass': ('d9a34a',1,.32,0), 'iron': ('23212b',.5,.5,0),
    'drape': ('a01b28',0,.8,0), 'drapedark': ('8a1522',0,.84,0), 'navy': ('1b2358',0,.5,0), 'cream': ('fff1d2',0,.6,0), 'bulb': ('ffe2a4',0,.3,1), 'shade': ('24407e',.2,.35,0),
    'corn': ('fff0b8',0,.8,.35), 'cornlight': ('ffdf86',0,.8,.35), 'stripe': ('fff6e4',0,.5,0), 'boards': ('5b2c22',0,.4,0), 'boardlight': ('6e3829',0,.4,0),
    'cola': ('5a1c14',0,.2,0), 'melon': ('4bd07a',0,.15,.35), 'orangeade': ('ff9a3a',0,.15,.35), 'steel': ('cfd5db',1,.25,0), 'shadow': ('140f18',0,.8,0),
})


def save(name):
    """One file for the game, and the scene to go on working in."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in group.objects: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(assets/(name+'.glb')), export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_texcoords=False)


# One seat. It looks at the screen, towards -z; thirty-two of them stand in the hall.
begin('Seat')
rbox('Cushion', 0,.43,-.04, .62,.14,.52, 'plush', .05, 2)
rbox('Pan', 0,.345,-.02, .56,.05,.44, 'plushdark', 0)
with at(0,.40,.24, .16,0,0):
    rbox('Back', 0,.34,.0, .64,.68,.12, 'plush', .05, 2)
    rbox('Back shell', 0,.31,.075, .56,.58,.035, 'walnut', 0)
    for x in (-.11,.11): rbox('Seam', x,.35,-.058, .012,.50,.012, 'plushdark', 0)
for s in (-1,1):
    rbox('Side', s*.355,.32,.04, .05,.64,.40, 'walnut', 0)
    rbox('Arm', s*.355,.655,.0, .085,.045,.48, 'cherry', .014, 1)
    rbox('Foot', s*.355,.015,.04, .09,.03,.46, 'iron', 0)
save('cinema-seat')

# The stage: boards, a rounded lip with footlights, the gold frame round the screen, the pelmet.
begin('Stage')
front, back, top, W = -4.55, -7.0, .5, 6.5
rbox('Body', 0,top/2-.02,(front+back)/2, 2*W,top-.04,front-back, 'walnut', .01, 1)
for i in range(12):
    z = back+.1+(front-back-.05)*(i+.5)/12
    rbox('Board', 0,top-.02,z, 2*W-.02,.04,(front-back)/12-.012, ('boards','boardlight')[i%2], .004, 1)
rbox('Lip', 0,top-.01,front+.01, 2*W,.07,.10, 'brass', .025, 2)
for i in range(18): rbox('Panel', -W+.36+i*(2*W/18),.235,front+.008, .60,.34,.02, 'cherry', .008, 1)
for i in range(15):
    x = -5.6+i*.8
    with at(x,top+.005,front-.17):
        rbox('Foot shell', 0,.05,.035, .17,.10,.02, 'brass', .008, 1)
        ball('Footlight', 0,.055,-.02, .04, 'bulb', seg=8, rings=6)
# Black masking round the white cloth, then the gold frame.
sw, sh, sy, sz = 6.6, 6.6*9/16, 2.98, -6.5
for s in (-1,1):
    rbox('Mask', s*(sw/2+.13),sy,sz+.01, .26,sh+.5,.06, 'shadow', 0)
rbox('Mask', 0,sy-sh/2-.12,sz+.01, sw+.5,.24,.06, 'shadow', 0); rbox('Mask', 0,sy+sh/2+.12,sz+.01, sw+.5,.24,.06, 'shadow', 0)
for s in (-1,1):
    with at(s*4.18,0,-6.02):
        lathe('Pillar', [(0,top),(.26,top),(.26,top+.12),(.20,top+.16),(.17,top+.26),(.155,4.45),(.20,4.55),(.23,4.62),(.23,4.74),(0,4.74)], 'brass', 16)
        for j in range(4): lathe('Ring', [(.16,1.2+j*.95),(.185,1.23+j*.95),(.185,1.29+j*.95),(.16,1.32+j*.95)], 'deepgold', 16, cap=False)
    # Still drapes between the frame and the side wall.
    n, x0, x1 = 15, 4.36, 6.42
    v, f = [], []
    for i in range(n*2+1):
        t = i/(n*2); x = s*(x0+(x1-x0)*t); z = -6.12+.10*cos(i*pi)*(1 if i%4 else .6)
        v += [(x,top,z+.02),(x,2.2,z),(x,5.7,z-.03)]
    for i in range(n*2):
        for j in range(2): f.append((i*3+j,i*3+3+j,i*3+4+j,i*3+1+j))
    mesh('Side drape', v, f, 'drape', 1.0)
    pipe('Tie', [(s*4.4,1.75,-5.98),(s*5.3,1.62,-5.92),(s*6.4,1.78,-5.98)], .035, 'brass', n=6)
# Pelmet: five swags with a fringe, and a crest with the star and the moon.
rbox('Pelmet', 0,5.42,-6.0, 2*W-.04,.62,.14, 'drapedark', .02, 1)
rbox('Pelmet rail', 0,5.12,-5.95, 2*W-.04,.06,.20, 'brass', .015, 1)
for i in range(7):
    cx, w = -W+2*W/14+i*(2*W/7), 2*W/7
    v, f, m, k = [], [], 12, 5
    for j in range(k+1):
        d = j/k
        for q in range(m+1):
            t = q/m; sag = sin(pi*t)
            v.append((cx+(t-.5)*w, 5.12-d*(.10+.46*sag)+.02, -5.90+.06*sin(d*pi*2.5)*sag+.05*sag))
    for j in range(k):
        for q in range(m): f.append((j*(m+1)+q,(j+1)*(m+1)+q,(j+1)*(m+1)+q+1,j*(m+1)+q+1))
    mesh('Swag', v, f, 'drape', 1.2)
    pipe('Fringe', [(cx+(t/m-.5)*w, 5.12-(.10+.46*sin(pi*t/m))+.01, -5.84+.05*sin(pi*t/m)) for t in range(m+1)], .028, 'gold', n=6)
with at(0,5.36,-5.90):
    plate('Crest', [oval(0,0,.62,.30,28)], .06, 'gold', .012, 2); plate('Crest face', [oval(0,0,.56,.25,28)], .05, 'navy', .008, 1, .03)
    plate('Crest star', [star(-.18,0,.17)], .03, 'name', .006, 1, .08)
    a = [(.20+.16*cos(t), .16*sin(t)) for t in [(-.62+1.24*i/14)*pi+pi for i in range(15)]]; b = [(.265+.125*cos(t), .125*sin(t)) for t in [(-.60+1.20*i/14)*pi+pi for i in range(15)]]
    plate('Crest moon', [a+b[::-1]], .03, 'name', .004, 1, .08)
save('cinema-stage')

# Half of the curtain. It hangs from its outer edge (x=0) and reaches 3.78 m to the middle;
# the game draws it aside by making it narrower.
begin('Drape')
n, long, v, f = 26, 3.78, [], []
for i in range(n*2+1):
    x = long*i/(n*2); z = .085*cos(i*pi)*(1+.25*sin(i*1.7)); lean = .012*sin(i*2.3)
    v += [(x+lean,.52,z*1.2),(x+lean*.6,.70,z*1.15),(x,2.6,z),(x,5.0,z*.7)]
for i in range(n*2):
    for j in range(3): f.append((i*4+j,i*4+4+j,i*4+5+j,i*4+1+j))
mesh('Cloth', v, f, 'drape', 1.0)
v, f = [], []
for i in range(n*2+1):
    x, z = v and 0 or 0, 0
    x = long*i/(n*2)+.012*sin(i*2.3); z = .085*cos(i*pi)*(1+.25*sin(i*1.7))*1.2+.014
    v += [(x,.53,z),(x,.66,z)]
for i in range(n*2): f.append((i*2,i*2+2,i*2+3,i*2+1))
mesh('Hem', v, f, 'gold', 1.0)
save('cinema-drape')

# Bare bulb under an enamel shade on a long cord. y=0 is the ceiling.
begin('Lamp')
lathe('Rose', [(0,0),(.07,0),(.06,-.035),(0,-.04)], 'brass', 12)
pipe('Cord', [(0,-.03,0),(0,-1.02,0)], .009, 'iron', n=5)
lathe('Neck', [(0,-1.0),(.03,-1.0),(.035,-1.09),(0,-1.09)], 'brass', 10)
lathe('Shade', [(.036,-1.06),(.08,-1.10),(.21,-1.23),(.215,-1.245),(.20,-1.235),(.07,-1.11),(.034,-1.075)], 'shade', 20, cap=False)
lathe('Edge', [(.205,-1.236),(.222,-1.240),(.222,-1.256),(.205,-1.250)], 'brass', 20, cap=False)
ball('Bulb', 0,-1.215,0, .072, 'bulb', .085, seg=12, rings=8)
save('cinema-lamp')

# The popcorn stand: 2.7 m of counter, two machines, a till, the cups; behind it the shelf.
begin('Popcorn stand')
L, H = 1.35, 1.02
rbox('Body', 0,H/2,.02, 2*L-.06,H-.04,.70, 'plush', .02, 1)
rbox('Plinth', 0,.05,.03, 2*L-.02,.10,.74, 'walnut', .01, 1)
rbox('Top', 0,H,.02, 2*L+.06,.055,.84, 'cream', .018, 2)
rbox('Top edge', 0,H-.045,.02, 2*L+.03,.035,.80, 'brass', .01, 1)
for i in range(9):
    x = -L+.17+i*(2*L-.34)/8
    rbox('Stripe', x,H/2+.03,.375, .15,H-.20,.02, 'stripe', .006, 1)
for s in (-1,1): rbox('Corner', s*(L-.03),H/2,.36, .07,H-.06,.08, 'brass', .015, 1)


def popper(x):
    with at(x,H+.03,-.02):
        rbox('Drawer', 0,.09,0, .56,.18,.50, 'red', .02, 2); rbox('Drawer line', 0,.18,0, .58,.025,.52, 'brass', .008, 1)
        for sx in (-1,1):
            for sz in (-1,1): rbox('Post', sx*.265,.50,sz*.235, .025,.66,.025, 'brass', .004, 1)
        rbox('Roof', 0,.85,0, .60,.08,.54, 'red', .02, 2); rbox('Roof line', 0,.80,0, .59,.025,.53, 'brass', .006, 1)
        for k in range(8):
            a0, a1 = tau*k/8+pi/8, tau*(k+1)/8+pi/8
            q = lambda a, r, y: (r*cos(a)*1.0, y, r*sin(a)*.92)
            mesh('Canopy', [q(a0,.34,.89),q(a1,.34,.89),q(a1,.10,1.07),q(a0,.10,1.07)], [(0,1,2,3)], ('red','stripe')[k%2], .2)
        ball('Finial', 0,1.10,0, .055, 'gold', seg=10, rings=8)
        lathe('Kettle', [(0,.50),(.09,.50),(.115,.54),(.115,.61),(.09,.64),(0,.65)], 'steel', 16)
        pipe('Kettle arm', [(0,.65,0),(0,.80,0)], .012, 'steel', n=6); pipe('Crank', [(.11,.57,0),(.22,.57,.02),(.255,.60,.02)], .010, 'steel', n=6)
        # A heap of popcorn that never lies flat.
        for i in range(46):
            a, r = i*2.39996, sqrt(i/46)
            px, pz = .235*r*cos(a), .205*r*sin(a)
            ball('Corn', px, .205+.15*(1-r*r)+.014*sin(i*5.1), pz, .043+.008*sin(i*3.3), ('corn','corn','cornlight')[i%3], .036, seg=5, rings=3)
        ball('Lamp', 0,.775,.12, .035, 'bulb', seg=8, rings=6)


popper(1.0); popper(.36)
# Till with a small sloped display.
with at(-.18,H+.028,.0):
    rbox('Till', 0,.06,0, .36,.12,.34, 'iron', .02, 2)
    with at(0,.12,-.05, -.5,0,0): rbox('Till face', 0,.07,0, .30,.17,.03, 'cream', .01, 1); rbox('Till glow', 0,.075,-.018, .24,.10,.006, 'cornlight', 0)
# Paper cups for popcorn, a stack and three full ones.


def tub(x, z, y, s, full):
    with at(x,y,z,s=s):
        n = 16
        for k in range(n):
            a0, a1 = tau*k/n, tau*(k+1)/n
            mesh('Tub', [(.052*sin(a0),0,.052*cos(a0)),(.052*sin(a1),0,.052*cos(a1)),(.075*sin(a1),.17,.075*cos(a1)),(.075*sin(a0),.17,.075*cos(a0))], [(0,1,2,3)], ('red','stripe')[k%2], .2)
        if full:
            for i in range(9):
                a, r = i*2.4, sqrt(i/9)*.058
                ball('Corn', r*cos(a),.178+.035*(1-r/.062),r*sin(a), .027, ('corn','cornlight')[i%3==0], seg=5, rings=3)


tub(-.98,.10,H+.028,1.1,True); tub(-1.18,.20,H+.028,1.1,True); tub(-1.16,-.06,H+.028,1.2,True)
for i in range(6): tub(-1.0,-.18,H+.028+i*.035,1.1,False)
# Drinks with straws.
for i,c in enumerate(('cola','melon','orangeade')):
    with at(-.92-i*.15,H+.028,.34):
        lathe('Glass', [(0,0),(.034,0),(.045,.13),(0,.13)], c, 12); lathe('Glass rim', [(.045,.128),(.048,.155),(.045,.155),(.043,.13)], 'stripe', 12, cap=False)
        pipe('Straw', [(.01,.03,0),(.02,.23,.0),(.055,.255,0)], .006, 'red', n=6)
# The shelf at the wall behind whoever serves.
with at(0,0,-1.78):
    rbox('Cabinet', 0,.48,0, 2*L,.96,.36, 'walnut', .012, 1); rbox('Cabinet top', 0,.98,.01, 2*L+.04,.045,.40, 'cream', .012, 1)
    for i in range(4): rbox('Door', -1.0+i*.667,.47,.185, .58,.74,.02, 'cherry', .008, 1); ball('Knob', -.78+i*.667,.52,.205, .018, 'brass', seg=8, rings=6)
    for y in (1.42,1.82): rbox('Shelf', 0,y,-.05, 2*L-.1,.035,.26, 'cherry', .008, 1)
    for i in range(6): tub(-1.10+i*.44,-.05,1.44,1.05,False)
    for i in range(12):
        with at(-1.16+i*.21,1.84,-.05): lathe('Bottle', [(0,0),(.036,0),(.036,.15),(.014,.20),(.014,.24),(0,.24)], ('cola','melon','orangeade','navy')[i%4], 10)
    # The drinks fountain.
    rbox('Fountain', -.62,1.17,0, .62,.34,.28, 'steel', .02, 2)
    for i,c in enumerate(('cola','melon','orangeade')):
        rbox('Fountain label', -.80+i*.18,1.27,.145, .13,.09,.01, c, .003, 1); pipe('Tap', [(-.80+i*.18,1.17,.14),(-.80+i*.18,1.15,.20),(-.80+i*.18,1.10,.20)], .013, 'iron', n=6)
    for i in range(3): tub(.35+i*.28,.02,1.003,1.15,True)
# Low gates at both ends keep visitors on their side.
for s in (-1,1):
    rbox('Gate', s*(L+.02),.50,-1.0, .05,.80,1.14, 'cherry', .012, 1); rbox('Gate top', s*(L+.02),.92,-1.0, .08,.04,1.18, 'brass', .012, 1)
save('cinema-stand')
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'cinema.blend'), compress=True)
