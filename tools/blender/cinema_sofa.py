"""星空シネマ, room 3: ソファシアター. A low bright living room: panelling in teal, warm plaster, beams with
round lamps, shelves, and sofas and cushions that were never bought together.
Run: blender -b --factory-startup --python tools/blender/cinema_sofa.py [-- look <folder>]"""
import sys
from math import asin
from pathlib import Path
exec((Path(__file__).parent/'litroom.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'plaster': ('f3dfba',0,.88,0), 'teal': ('3a8f88',0,.6,0), 'tealdark': ('2c716c',0,.62,0), 'oak': ('b98453',0,.5,0), 'oakdark': ('8a5a36',0,.52,0), 'ceil': ('f7ead0',0,.9,0), 'rug': ('e9d6b0',0,.97,0), 'boards': ('b07a4c',0,1,0),
    'glow': ('fff0c8',0,.4,1), 'shade': ('ffe2a8',0,.6,.35), 'cord_': ('3a2c26',0,.7,0), 'brass': ('d9a34a',1,.32,0), 'dark': ('17131a',0,.9,0), 'white': ('ffffff',0,.75,0), 'milk': ('fff6e4',0,.6,0),
    'mustard': ('e0a52e',0,.86,0), 'mustarddark': ('c08a20',0,.88,0), 'sea': ('3f8f9f',0,.84,0), 'seadark': ('2f7482',0,.86,0), 'moss': ('6f8f4a',0,.9,0), 'mossdark': ('587539',0,.92,0), 'rose': ('d9637c',0,.84,0), 'rosedark': ('b84a64',0,.86,0),
    'tango': ('df6d34',0,.86,0), 'sky': ('7fb2dc',0,.86,0), 'plum': ('8a5a98',0,.86,0), 'cream': ('f6e6c6',0,.86,0), 'leaf': ('4f8a4a',0,.7,0), 'leaflight': ('74a858',0,.7,0), 'pot': ('c9683f',0,.75,0), 'red': ('cf3f36',0,.6,0), 'blue': ('3f6fb8',0,.6,0), 'yolk': ('f2bf3e',0,.6,0),
    'grille': ('57463c',0,.9,0), 'steel': ('c8ced6',1,.3,0), 'sign': ('2fd08a',0,.4,1), 'evening': ('6f86c8',0,.3,.35), 'flower': ('f3a2b4',0,.7,0),
})
plan = plans['rooms'][2]
X, Z, H, B = plan['w']/2, plan['d']/2, plan['high'], 7.5
edge, rise, scr, front, top = plan['edges'][0], plan['rise'], plan['screen'], plan['stage']['front'], plan['stage']['high']
parts = {}


def piece(name): begin(name); parts[name] = group


piece('room')
sheet('Floor', (-X,0,edge), (2*X,0,0), (0,0,-Z-edge), 'boards', .55); sheet('Floor up', (-X,rise,Z+B), (2*X,0,0), (0,0,edge-Z-B), 'boards', .7)
sheet('Riser', (X,0,edge), (-2*X,0,0), (0,rise,0), 'oakdark', .6) if False else sheet('Riser', (-X,0,edge-.001), (2*X,0,0), (0,rise,0), 'oakdark', .6)
raw('Riser front', [(X,0,edge),(-X,0,edge),(-X,rise,edge),(X,rise,edge)], [(0,1,2,3)], 'oakdark'); rbox('Nosing', 0,rise-.01,edge+.03, 2*X-.02,.05,.08, 'oak', .015, 2)
for i in range(12): ball('Step lamp', -4.4+i*.8,rise-.10,edge-.01, .022, 'glow', seg=8, rings=5)
rbox('Rug', 0,.012,-1.55, 5.6,.024,2.5, 'rug', .008, 1)
for z in (-2.8,-.3):  # fringe
    for i in range(56): rbox('Fringe', -2.77+i*.1007,.008,z+(-.06 if z < -1 else .06), .03,.012,.12, 'cream', 0)
walls = lambda s: at(s*X,0,0,0,-s*half,0)
for s in (-1,1):
    o = lambda y: (-X,y,Z+B) if s < 0 else (X,y,-Z)
    sheet('Wall', o(1.15), (0,0,(-1 if s < 0 else 1)*(2*Z+B)), (0,H-1.15,0), 'plaster', .6)
    with walls(s):
        u0, u1 = (-Z-B,Z) if s < 0 else (-Z,Z+B)
        rbox('Skirting', (u0+u1)/2,.10,.03, u1-u0,.20,.06, 'tealdark', .01, 1); rbox('Dado cap', (u0+u1)/2,1.17,.04, u1-u0,.06,.09, 'oak', .015, 2)
        m = int((u1-u0)/.22)
        for i in range(m):  # tongue and groove boards
            u = u0+(i+.5)*(u1-u0)/m; raw('Groove board', [(u-.103,.2,.03),(u+.103,.2,.03),(u+.103,1.15,.03),(u-.103,1.15,.03),(u-.11,.2,.012),(u+.11,.2,.012),(u+.11,1.15,.012),(u-.11,1.15,.012)], [(0,1,2,3),(4,0,3,7),(1,5,6,2)], 'teal', .2)
# Ceiling with oak beams and round lamps on cords.
sheet('Ceiling', (-X,H,-Z), (2*X,0,0), (0,0,2*Z+B), 'ceil', .7)
for i in range(6): rbox('Beam', 0,H-.09,-3.9+i*1.72, 2*X,.18,.17, 'oak', .02, 1)
rbox('Beam long', 0,H-.10,.4, .20,.20,2*Z+3, 'oakdark', .02, 1)
globes = [(-3.4,-2.2,.62,.15),(3.4,-2.2,.55,.13),(-3.6,.55,.50,.17),(-1.35,.95,.42,.11),(1.35,.70,.52,.14),(3.5,.9,.44,.12),(-2.5,3.0,.48,.13),(2.4,2.9,.55,.16),(0,3.4,.40,.12)]
for x, z, drop, r in globes:
    with at(x,H,z): pipe('Cord', [(0,0,0),(.01,-drop*.5,0),(0,-drop,0)], .008, 'cord_', n=4); lathe('Cap', [(0,-drop+.02),(.035,-drop+.01),(.045,-drop-.04),(0,-drop-.04)], 'brass', 10); ball('Globe', 0,-drop-.04-r*.93,0, r, 'glow', seg=18, rings=12); lathe('Rose', [(0,0),(.05,0),(.045,-.03),(0,-.03)], 'brass', 10)
    lamp('POINT', x,H-drop-r,z, 34, 'ffdca4', r)
# Left wall: a window on the evening with short curtains, a shelf full of things.
with walls(-1):
    with at(1.9,2.15,0):
        rbox('Window frame', 0,0,.05, 1.62,1.26,.10, 'milk', .02, 2); rbox('Evening', 0,0,.09, 1.44,1.08,.02, 'evening', 0); rbox('Bar', 0,0,.11, .05,1.08,.03, 'milk', 0); rbox('Bar', 0,.16,.11, 1.44,.04,.03, 'milk', 0); rbox('Sill', 0,-.66,.12, 1.8,.06,.26, 'oak', .015, 2)
        for q in (-1,1): folds('Window curtain', *((-.98,-.52) if q < 0 else (.52,.98)), -.72,.70, .12, 'mustard', 4, .07, seed=6+q)
        pipe('Curtain pole', [(-1.05,.72,.17),(1.05,.72,.17)], .018, 'brass', n=8)
        for q in (-.35,.25): lathe('Sill pot', [(0,-.63),(.055,-.63),(.075,-.52),(0,-.52)], 'pot', 12, x=q, z=.15); [ball('Sill leaf', q+.05*sin(j*2.1),-.47+.05*(j%3),.15+.05*cos(j*2.1), .045, ('leaf','leaflight','flower')[j%3], seg=6, rings=4) for j in range(7)]
    with at(-.2,0,0):  # the low shelf stands at z=.2
        rbox('Shelf', 0,.40,.33, 1.3,.80,.60, 'oak', .02, 2); rbox('Shelf in', 0,.42,.62, 1.18,.62,.04, 'dark', 0); rbox('Shelf board', 0,.42,.62, 1.18,.03,.06, 'oak', 0)
        rnd = random.Random(8); x = -.55
        while x < .54:
            w_, h_ = rnd.uniform(.03,.07), rnd.uniform(.18,.26); rbox('Book', x+w_/2,.115+h_/2,.61, w_-.004,h_,.08, rnd.choice(['red','blue','yolk','milk','plum','moss']), .004, 1); x += w_
        for i in range(3): rbox('Game box', -.33+i*.33,.52,.60, .26,.13+.03*i,.09, ('tango','sky','rose')[i], .006, 1)
        rbox('Player', -.2,.86,.33, .56,.12,.42, 'milk', .02, 1); lathe('Record', [(0,.93),(.17,.93),(.17,.937),(0,.937)], 'dark', 24, x=-.25, z=.33); lathe('Label', [(0,.938),(.055,.938),(.055,.942),(0,.942)], 'red', 14, x=-.25, z=.33); pipe('Tone arm', [(-.02,.95,.20),(-.02,.96,.36),(-.12,.95,.42)], .008, 'steel', n=5)
        lathe('Vase', [(0,.80),(.06,.80),(.09,.90),(.05,1.02),(.06,1.05),(0,1.05)], 'sea', 14, x=.42, z=.33)
        for j in range(6): a = j*1.05; pipe('Stem', [(.42,1.04,.33),(.42+.08*sin(a),1.24,.33+.08*cos(a)),(.42+.15*sin(a),1.36+.05*(j%2),.33+.15*cos(a))], .005, 'leaf', n=3); ball('Bloom', .42+.15*sin(a),1.38+.05*(j%2),.33+.15*cos(a), .04, ('flower','yolk')[j%2], seg=7, rings=5)
    for j,(u,y,w_,h_,c_) in enumerate(((-2.3,2.35,.62,.78,'sky'),(-1.45,2.15,.5,.5,'yolk'),(-1.5,2.78,.42,.34,'rose'),(-3.2,2.25,.54,.70,'tango'),(.55,2.35,.36,.46,'moss'))):
        plate('Frame', [rounded(w_,h_,.02,u,y,2),rounded(w_-.08,h_-.08,.01,u,y,2)], .035, ('oak','milk','brass','oakdark','milk')[j], .006, 1); plate('Print', [rounded(w_-.07,h_-.07,.01,u,y,2)], .008, c_, 0, 1); plate('Print shape', [oval(u,y-.02,w_*.24,w_*.24,18)] if j%2 else [star(u,y,w_*.27)], .006, 'milk', 0, 1, .009)
# Right wall: paper shapes in many colours, a neon smile of lamps, a tall plant, a box of toys.
with walls(1):
    for i,(u,y,r,c_,t) in enumerate(((-2.4,2.55,.42,'tango',0),(-1.75,2.05,.28,'sky',1),(-1.05,2.65,.33,'yolk',2),(-.35,2.10,.40,'rose',0),(.35,2.75,.24,'sea',1),(.9,2.15,.30,'moss',2),(1.6,2.6,.40,'plum',0),(2.35,2.1,.30,'yolk',1),(2.95,2.7,.28,'tango',2),(-2.95,1.75,.20,'moss',2),(.25,1.60,.16,'yolk',0),(1.55,1.7,.18,'red',1))):
        loop = oval(u,y,r,r,22) if t == 0 else [(u+r*1.2*sin(i+q*tau/3), y+r*1.2*cos(i+q*tau/3)) for q in (0,2,1)] if t == 1 else [(u-r,y-r*.8),(u+r*.8,y-r),(u+r,y+r*.8),(u-r*.8,y+r)]
        plate('Paper', [loop], .03+.012*(i%3), c_, .006, 1, 0)
    # A floor lamp with a drum shade, and the toy box.
    with at(-3.1,0,.45): lathe('Lamp foot', [(0,0),(.17,0),(.17,.025),(.02,.05),(.02,1.35),(0,1.35)], 'brass', 16); lathe('Drum', [(.22,1.30),(.17,1.66)], 'shade', 20, cap=False); ball('Drum bulb', 0,1.46,0, .07, 'glow', seg=8, rings=6)
    with at(1.0,rise if False else 0,.38): pass
lamp('POINT', X-.5,1.5,-3.1, 30, 'ffd9a0', .14)
with at(4.62,rise,1.0):
    lathe('Side table', [(0,0),(.16,0),(.16,.02),(.025,.05),(.025,.50),(.24,.52),(.24,.56),(0,.56)], 'oak', 18)
    for j in range(5): ball('Popcorn', .05*sin(j*2.4),.66+.02*(j%2),.05*cos(j*2.4), .035, 'cream', seg=5, rings=4)
    lathe('Bowl', [(.05,.56),(.10,.60),(.12,.67),(.11,.67),(.09,.61),(0,.58)], 'red', 14)
with at(-4.5,0,-3.1):  # a rubber plant in the corner
    lathe('Pot', [(0,0),(.20,0),(.27,.40),(.29,.42),(.26,.44),(0,.42)], 'pot', 18); pipe('Trunk', [(0,.4,0),(.03,.9,.02),(-.02,1.5,0)], .022, 'oakdark', n=6)
    for j in range(16):
        a, y = j*2.4, .75+j*.068; tip = Vector((.42*sin(a),y+.10,.42*cos(a))); mid = tip*.55+Vector((0,y*.45+.08,0)); sd = Vector((cos(a),0,-sin(a)))*.09
        mesh('Leaf', [(0,y,0),tuple(mid+sd),tuple(tip),tuple(mid-sd)], [(0,1,2,3)], ('leaf','leaflight')[j%2], .2)

# ---------------------------------------------------------------- the end wall: the cloth in a frame of oak, loudspeakers of a hi-fi
piece('stage')
sw, sh, sy, sz = scr['w'], scr['h'], scr['y'], scr['z']
sheet('End wall', (-X,0,-Z), (2*X,0,0), (0,H,0), 'teal', .6)
rbox('Cloth back', 0,sy,sz-.09, sw+.30,sh+.30,.10, 'dark', .02, 1)
pipe('Frame', [(-sw/2-.10,sy-sh/2-.10,sz+.0),(sw/2+.10,sy-sh/2-.10,sz+.0),(sw/2+.10,sy+sh/2+.10,sz+.0),(-sw/2-.10,sy+sh/2+.10,sz+.0)], .075, 'oak', True, 8)
for i in range(15): ball('Frame bulb', -2.45+i*.35,sy+sh/2+.12,sz+.09, .030, 'glow', seg=8, rings=5)
rbox('Sideboard', 0,.19,-4.18, 9.4,.38,.55, 'oak', .02, 2)
for i in range(8): rbox('Drawer', -4.1+i*1.17,.19,front-.0, 1.08,.27,.02, 'oakdark', .008, 1); ball('Knob', -4.1+i*1.17,.21,front+.02, .024, 'brass', seg=8, rings=5)
for s in (-1,1):
    with at(s*3.15,.38,-4.12):
        rbox('Hi-fi', 0,.62,0, .62,1.24,.44, 'oakdark', .025, 2); rbox('Hi-fi face', 0,.62,.225, .54,1.14,.015, 'grille', .01, 1); plate('Woofer', [oval(0,.38,.19,.19,22),oval(0,.38,.155,.155,22)], .02, 'steel', 0, 1, .23); plate('Cone', [oval(0,.38,.155,.155,20)], .008, 'dark', 0, 1, .232); plate('Tweeter', [oval(0,.88,.09,.09,18),oval(0,.88,.065,.065,18)], .02, 'steel', 0, 1, .23); ball('Dome', 0,.88,.235, .045, 'dark', seg=10, rings=6)
    with at(s*4.25,.38,-4.15):
        if s < 0: ball('Bear', 0,.20,0, .19, 'cream', .20, .16, seg=14, rings=10); ball('Bear head', 0,.50,.02, .16, 'cream', .15, .14, seg=14, rings=10); [ball('Bear ear', q*.12,.62,.02, .055, 'tango', seg=8, rings=6) for q in (-1,1)]; [ball('Bear eye', q*.055,.52,.155, .014, 'dark', seg=6, rings=4) for q in (-1,1)]; ball('Bear nose', 0,.47,.165, .022, 'dark', seg=6, rings=4)
        else:
            for j,(w_,c_) in enumerate(((.44,'red'),(.38,'yolk'),(.40,'blue'),(.33,'milk'))): rbox('Film box', .02*(j%2),.05+j*.095,0, w_,.085,.30, c_, .008, 1)
            lathe('Snow globe', [(0,.385),(.10,.385),(.09,.44),(0,.44)], 'oakdark', 14); ball('Snow', 0,.53,0, .105, 'evening', seg=14, rings=10)
    rbox('Poster board', s*4.25,2.35,-Z+.04, .86,1.16,.05, 'milk', .015, 1); plate('Poster shape', [star(s*4.25,2.35,.27)] if s < 0 else [oval(s*4.25,2.35,.26,.26,22)], .02, ('rose' if s < 0 else 'yolk'), .005, 1, -Z+.065)
rail = [(-4.7,H-.30,-4.22),(4.7,H-.30,-4.22)]
pipe('Rail', rail, .022, 'brass', n=8)

# ---------------------------------------------------------------- the entrance
piece('back')
sheet('Back wall', (X,rise,Z), (-2*X,0,0), (0,H-rise,0), 'plaster', .6)
with at(0,rise,Z,0,pi,0):
    for s in (-1,1): rbox('Back boards', s*3.1,.52,.02, 3.8,1.04,.04, 'teal', 0); rbox('Back cap', s*3.1,1.06,.05, 3.8,.06,.10, 'oak', .015, 2)
    rbox('Door frame', 0,1.26,.03, 1.9,2.52,.08, 'milk', .02, 2); rbox('Door', 0,1.20,.08, 1.66,2.36,.06, 'tango', .02, 2)
    for j in range(7):
        for i in range(5):
            with at((i-2)*.29+(.07 if j%2 else -.07),.26+j*.29,.105,0,0,pi/4): cushion('Pad', rounded(.18,.18,.04,0,0,2), 0, .045, 'tango', 2)
    ball('Door knob', -.68,1.1,.16, .045, 'brass', seg=10, rings=7)
    rbox('Exit', 0,2.68,.06, .78,.22,.06, 'dark', .012, 1); words('出口', 0,2.68,.095, .16, .01, 'sign', 0)
    for s in (-1,1):  # coats and bags on pegs
        rbox('Peg rail', s*2.4,1.75,.05, 1.4,.10,.05, 'oak', .012, 1)
        for i in range(4): pipe('Peg', [(s*2.4-.52+i*.35,1.75,.06),(s*2.4-.52+i*.35,1.78,.16)], .014, 'brass', n=6)
        rbox('Bag', s*2.4-.17,1.42,.13, .30,.40,.10, ('red' if s < 0 else 'sky'), .04, 2); pipe('Bag strap', [(s*2.4-.28,1.6,.13),(s*2.4-.17,1.80,.14),(s*2.4-.06,1.6,.13)], .012, 'oakdark', n=5)

# ---------------------------------------------------------------- places to sit; every one faces -z
def couch(w_, body, seat_mat, pillows, legs='oakdark', cushions=3, arm=.17, round_=.07, back_h=.46):
    rbox('Couch base', 0,.25,.04, w_,.22,.86, body, .04, 2); rbox('Couch back', 0,.40+back_h/2,.36, w_-.06,back_h+.14,.24, body, .09, 3)
    for s in (-1,1): rbox('Couch arm', s*(w_/2-arm/2),.44,.0, arm,.40,.90, body, round_, 3)
    inner = w_-2*arm; c_ = inner/cushions
    for i in range(cushions): rbox('Seat cushion', -inner/2+(i+.5)*c_,.40,-.06, c_-.012,.16,.68, seat_mat, .055, 3); rbox('Back cushion', -inner/2+(i+.5)*c_,.64,.20, c_-.03,.40,.17, seat_mat, .07, 3)
    for x in (-w_/2+.12,w_/2-.12):
        for z in (-.32,.40): lathe('Leg', [(0,.0),(.018,0),(.03,.15),(0,.15)], legs, 8, x=x, z=z)
    for x, m_, a in pillows:
        with at(x,.62,-.02,-.35,0,a): rbox('Pillow', 0,0,-.03, .36,.34,.13, m_, .058, 3)


seat_begin('long', parts); couch(2.42, 'mustard', 'mustarddark', ((-.95,'sea',.2),(.92,'tango',-.25)))
seat_begin('love', parts); couch(1.72, 'sea', 'seadark', ((.60,'yolk',.3),), cushions=2, arm=.15)
seat_begin('cord', parts)
couch(2.56, 'moss', 'mossdark', ((-1.0,'rose',-.2),(1.02,'cream',.25)), cushions=3, arm=.18)
for i in range(20): rbox('Cord', -1.2+i*.126,.66,.482, .05,.42,.012, 'mossdark', 0)
seat_begin('patch', parts)
couch(1.74, 'plum', 'tango', ((-.58,'sky',.2),), cushions=2, arm=.16)
for i,(x,y,m_) in enumerate(((-.68,.34,'yolk'),(-.45,.22,'sky'),(-.1,.30,'rose'),(.28,.22,'moss'),(.62,.33,'tango'))): rbox('Patch', x,y-.05,-.395, .20,.13,.008, m_, .004, 1)
seat_begin('wing', parts)
rbox('Wing base', 0,.27,.02, .74,.22,.70, 'rose', .05, 2); rbox('Wing seat', 0,.42,-.05, .56,.16,.62, 'rosedark', .06, 3); rbox('Wing back', 0,.78,.30, .66,.80,.16, 'rose', .08, 3)
for s in (-1,1):
    rbox('Wing arm', s*.34,.52,-.02, .14,.26,.66, 'rose', .06, 3); rbox('Wing ear', s*.33,.92,.16, .10,.46,.30, 'rose', .045, 2)
    for z in (-.26,.28): lathe('Leg', [(0,0),(.018,0),(.03,.17),(0,.17)], 'oakdark', 8, x=s*.28, z=z)
for x, y in ((-.14,.86),(.14,.86),(0,.72),(0,1.0),(-.14,.60),(.14,.60)): ball('Button', x,y,.222, .016, 'rosedark', seg=6, rings=4)
seat_begin('tub', parts)  # white here; the game gives each its colour
bent('Tub', lambda u, t: ((.36+.03*t)*sin((u-.5)*4.3), .16+(.30+.32*(.5+.5*cos((u-.5)*4.3)))*t, (.36+.03*t)*cos((u-.5)*4.3)), 20, 4, 'white'); bent('Tub in', lambda u, t: (-.27*sin((u-.5)*4.3), .16+(.31+.31*(.5+.5*cos((u-.5)*4.3)))*t, .27*cos((u-.5)*4.3)), 20, 4, 'white')
pipe('Tub rim', [(.33*sin((i/20-.5)*4.3), .47+.31*(.5+.5*cos((i/20-.5)*4.3)), .33*cos((i/20-.5)*4.3)) for i in range(21)], .058, 'white', n=8)
rbox('Tub seat', 0,.38,-.06, .56,.17,.58, 'white', .07, 3); lathe('Tub foot', [(0,.0),(.24,0),(.24,.03),(.05,.06),(.05,.20),(0,.20)], 'oakdark', 16)
seat_begin('bean', parts)
rings = [(.36,0),(.45,.09),(.475,.22),(.43,.38),(.33,.52),(.19,.62),(.07,.665)]
def bean(u, t):
    r, y = rings[round(t*6)]; b_ = .5+.5*cos(tau*u); w_ = 1+.035*cos(tau*u*5)
    return (r*w_*sin(tau*u), y*(.86+.24*(2*b_-1)*min(1,r/.4)), r*w_*cos(tau*u)*.98+.16*y)
bent('Bean', bean, 24, 6, 'white', 1.6)
for j in range(5): pipe('Bean seam', [tuple(Vector(bean((j+.5)/5,i/6))*1.004) for i in range(7)], .008, 'white', n=4)
ball('Bean top', 0,.665*.88,.106, .075, 'white', .03, seg=10, rings=6)
seat_begin('pouf', parts)
lathe('Pouf', [(0,.02),(.27,.02),(.33,.08),(.35,.22),(.33,.36),(.27,.43),(.10,.455),(0,.45)], 'white', 24)
for i in range(12): a = tau*i/12; pipe('Pouf seam', [((r)*sin(a),y,(r)*cos(a)) for r, y in ((.275,.03),(.338,.08),(.357,.22),(.338,.36),(.275,.436),(.05,.462))], .010, 'white', n=4)
ball('Pouf button', 0,.458,0, .035, 'white', .016, seg=8, rings=5)

# ---------------------------------------------------------------- light
lamp('AREA', 0,H-.25,.2, 110, 'ffe9c4', 7, (0,0,.2), h=6); lamp('AREA', 0,.9,.2, 26, 'ffe0b4', 7, (0,9,.2), h=6)
lamp('AREA', 0,H-.42,-3.7, 26, 'ffd9a0', 5, (0,1.6,-4.6), h=.1); lamp('AREA', -X+.3,2.15,-1.9, 14, '8fa8ff', 1.4, (0,1,-1.9), h=1.0)
lamp('AREA', 0,sy,sz+.12, 8*sw*sh, 'ffffff', sw, (0,sy,0), 'screen', h=sh)
complete('sofa', plan, parts, {'room':.8,'stage':.9,'back':.9}, views=[((0,2.7,8.2),(0,1.3,-1.5)),((2.6,2.4,3.0),(-3.8,1.0,-1.6)),((-2.6,2.4,3.0),(3.8,1.0,-1.6)),((0,1.9,-3.0),(0,.9,3))])
