"""星空シネマ, room 4: 名画座 ゆうなぎ. A narrow wooden picture house of the Showa years: boards, posts and
ochre plaster, a coffered ceiling with faded flowers, red seats in white covers, and the machine
that is seen through the window of its booth.
Run: blender -b --factory-startup --python tools/blender/cinema_yunagi.py [-- look <folder>]"""
import sys
from pathlib import Path
exec((Path(__file__).parent/'litroom.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'ochre': ('d8b57a',0,.93,0), 'ochrelight': ('e8cd98',0,.93,0), 'cedar': ('8e5b36',0,.58,0), 'cedarlight': ('a8703f',0,.6,0), 'post': ('4f2f1d',0,.5,0), 'postdark': ('38210f',0,.55,0), 'boards': ('7a5232',0,1,0),
    'cell': ('d9bd84',0,.85,0), 'cellpale': ('e6d0a0',0,.85,0), 'ai': ('3c5f8c',0,.85,0), 'shu': ('b8503a',0,.85,0), 'uguisu': ('7d8a4c',0,.85,0), 'gofun': ('f3ead6',0,.85,0),
    'milk': ('fff0cc',0,.35,.35), 'bulb': ('ffdf9c',0,.3,1), 'brass': ('b98a44',1,.42,0), 'iron': ('2b282b',.6,.5,0), 'dark': ('100b0a',0,.9,0), 'evening': ('e8884a',0,.4,.35), 'steel': ('a8adb2',.9,.38,0), 'green': ('5d7a63',.3,.5,0),
    'red': ('a3262c',0,.86,0), 'reddark': ('7c1a22',0,.88,0), 'cover': ('f6f1e4',0,.9,0), 'coverline': ('d9d0ba',0,.9,0), 'wine': ('7e1f2f',0,.84,0), 'winedark': ('5c1523',0,.86,0), 'gold': ('d8a648',.3,.6,0), 'wave': ('e8d8b0',0,.85,0),
    'paper': ('f1e4c4',0,.9,0), 'sea': ('3f7f94',0,.9,0), 'sun': ('d9543a',0,.9,0), 'ink': ('2c2430',0,.9,0), 'pine': ('4d6b4a',0,.9,0), 'cloth': ('9a8f78',0,.95,0), 'sign': ('2fd08a',0,.4,1), 'fire': ('ff7a30',0,.4,1), 'glass': ('ffd9a0',0,.2,.35),
})
plan = plans['rooms'][3]
X, Z, H, B = plan['w']/2, plan['d']/2, plan['high'], 7.5
edges, rise, scr, front, top = plan['edges'], plan['rise'], plan['screen'], plan['stage']['front'], plan['stage']['high']
L = len(edges)*rise
floor = lambda z: sum(z > e for e in edges)*rise
parts = {}


def piece(name): begin(name); parts[name] = group


piece('room')
cuts = [front]+edges+[Z+B]
for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
    y = i*rise; sheet('Floor', (-X,y,b), (2*X,0,0), (0,0,a-b), 'boards', .7)
    if i: sheet('Riser', (-X,y-rise,a), (2*X,0,0), (0,rise,0), 'post', .7) if False else raw('Riser', [(X,y-rise,a),(-X,y-rise,a),(-X,y,a),(X,y,a)], [(0,1,2,3)], 'post'); rbox('Nosing', 0,y+.001,a+.03, 2*X-.02,.02,.06, 'cedarlight', .005, 1)
posts = [-5.0,-2.5,0,2.5,5.0]
for s in (-1,1):
    o = lambda y: (-X,y,Z+B) if s < 0 else (X,y,-Z)
    sheet('Wall', o(1.2), (0,0,(-1 if s < 0 else 1)*(2*Z+B)), (0,H-1.2,0), 'ochre', .3); sheet('Dado', o(0), (0,0,(-1 if s < 0 else 1)*(2*Z+B)), (0,1.25,0), 'cedar', .8)
    with at(s*X,0,0,0,-s*half,0):
        u0, u1 = (-Z-B,Z) if s < 0 else (-Z,Z+B); mid_, wide = (u0+u1)/2, u1-u0
        for i in range(int((2*Z)/.31)):
            u = -Z+(i+.5)*.31; rbox('Batten', u,.72,.012, .035,1.04,.024, 'post', 0)
        rbox('Dado foot', mid_,.11,.02, wide,.22,.05, 'post', .008, 1); rbox('Dado cap', mid_,1.26,.045, wide,.075,.10, 'cedarlight', .015, 2); rbox('Nageshi', mid_,2.92,.035, wide,.12,.08, 'post', .012, 1); rbox('Upper beam', mid_,H-.09,.06, wide,.20,.14, 'postdark', .015, 1)
        for zc in posts:
            u = zc*s*1.0; y0 = floor(zc-.1)
            rbox('Post', u,(y0+H)/2,.075, .19,H-y0,.16, 'post', .014, 1); rbox('Post foot', u,y0+.08,.09, .23,.16,.20, 'iron', .01, 1)
            with at(u,2.28,.16):  # milk glass on a bent arm
                plate('Lamp plate', [oval(0,0,.055,.095,12)], .02, 'brass', .005, 1); pipe('Lamp arm', [(0,.0,.02),(0,-.07,.10),(0,-.02,.17),(0,.05,.17)], .011, 'brass', n=6)
                lathe('Shade', [(.028,.05),(.055,.07),(.10,.15),(.085,.20),(.045,.235)], 'milk', 14, z=.17); lathe('Shade cap', [(0,.25),(.03,.245),(.05,.232),(.05,.225),(0,.225)], 'brass', 10, z=.17)
            lamp('POINT', u,2.42,.50, 17, 'ffc27c', .09)
        for j,(zc) in enumerate((-3.75,-1.25,1.25,3.75)):
            u = zc*s
            if (j+(s > 0))%2:  # shutters before a low sun
                rbox('Window', u,2.05,.03, 1.42,1.28,.07, 'post', .012, 1); rbox('Window glow', u,2.05,.066, 1.26,1.12,.01, 'evening', 0)
                for q in (-1,1):
                    rbox('Leaf', u+q*.32,2.05,.09, .60,1.12,.035, 'cedar', .006, 1)
                    for i in range(10):
                        with at(u+q*.32,1.58+i*.105,.115,.6,0,0): rbox('Slat', 0,0,0, .50,.075,.012, 'cedarlight', 0)
                rbox('Sill', u,1.38,.10, 1.6,.05,.20, 'cedarlight', .01, 1); lamp('AREA', u,2.05,.18, 5, 'ff9a52', 1.2, (u,1.2,2), h=1.0)
            else:  # painted bills of old films
                for q, kind in ((-.46,(j+(s>0))%4),(.46,(j+2)%4)):
                    x, y = u+q, 2.07; w_, h_ = .74,1.06
                    plate('Bill frame', [rounded(w_,h_,.01,x,y,1),rounded(w_-.07,h_-.07,.005,x,y,1)], .035, 'post', .005, 1); plate('Bill', [rounded(w_-.06,h_-.06,.005,x,y,1)], .010, 'paper', 0, 1)
                    zz = .012; top_ = y+.46
                    if kind == 0: plate('Sky', [rounded(.62,.62,.005,x,y+.13,1)], .004, 'cellpale', 0, 1, zz); plate('Sun', [oval(x+.08,y+.16,.17,.17,20)], .004, 'sun', 0, 1, zz+.004); plate('Sea', [[(x-.31,y-.18),(x+.31,y-.18),(x+.31,y+.02),(x+.16,y+.06),(x,y+.0),(x-.16,y+.06),(x-.31,y+.01)]], .004, 'sea', 0, 1, zz+.008)
                    elif kind == 1: plate('Night', [rounded(.62,.62,.005,x,y+.13,1)], .004, 'ai', 0, 1, zz); plate('Hill', [[(x-.31,y-.18),(x+.31,y-.18),(x+.31,y-.02),(x+.05,y+.26),(x-.1,y+.12),(x-.31,y+.02)]], .004, 'pine', 0, 1, zz+.004); plate('Moon', [oval(x-.14,y+.30,.075,.075,16)], .004, 'gofun', 0, 1, zz+.004)
                    elif kind == 2: plate('Ground', [rounded(.62,.62,.005,x,y+.13,1)], .004, 'shu', 0, 1, zz); plate('Cat', [scaled(catface,.24,x,y+.10)], .004, 'gofun', 0, 1, zz+.004) if False else plate('Cat', [[(px*.24+x,py*.24+y+.10) for px,py in catface]], .004, 'gofun', 0, 1, zz+.004); [plate('Cat eye', [oval(x+e*.075,y+.10,.018,.028,10)], .003, 'ink', 0, 1, zz+.009) for e in (-1,1)]
                    else: plate('Field', [rounded(.62,.62,.005,x,y+.13,1)], .004, 'uguisu', 0, 1, zz); plate('Umbrella', [[(x-.24,y+.06)]+[(x+.24*cos(pi*i/12),y+.06+.24*sin(pi*i/12)) for i in range(13)]], .004, 'sun', 0, 1, zz+.004); rbox('Stick', x,y-.03,zz+.006, .014,.20,.004, 'ink', 0)
                    for i, wd in enumerate((.46,.32)): rbox('Title', x,y-.29-.09*i,zz, wd,.05,.004, ('ink','shu')[i], 0)
# A clock over the way, and the coffered ceiling.
with at(X,3.42,-1.25,0,-half,0): plate('Clock', [oval(0,0,.27,.27,24)], .07, 'post', .012, 1); plate('Clock face', [oval(0,0,.225,.225,24)], .01, 'gofun', 0, 1, .07); [rbox('Hour', .19*sin(tau*i/12),.19*cos(tau*i/12),.083, .014,.03,.004, 'ink', 0) for i in range(12)]
nx, nz = 7, 11; cw, cd = 2*X/nx, 2*Z/nz
for j in range(nz+6):
    for i in range(nx):
        x0, z0 = -X+i*cw, -Z+j*cd; sheet('Cell', (x0,H,z0), (cw,0,0), (0,0,cd), ('cell','cellpale')[(i+j)%2], 1.3)
        if (i+j)%2 == 0 and j < nz:
            with at(x0+cw/2,H-.004,z0+cd/2,half,0,0):
                k = (i*3+j)%4; c_ = ('ai','shu','uguisu','shu')[k]
                if k == 3: plate('Flower', [star(0,0,.26)], .006, c_, 0, 1)
                else: plate('Flower', [[((.17+.09*cos((5+k)*a))*cos(a),(.17+.09*cos((5+k)*a))*sin(a)) for a in (tau*q/30 for q in range(30))]], .006, c_, 0, 1)
                plate('Flower heart', [oval(0,0,.055,.055,8)], .010, 'gold', 0, 1)
for i in range(nx+1): rbox('Batten x', -X+i*cw,H-.05,B/2-.6, .09,.10,2*Z+5, 'post', 0)
for j in range(nz+6): rbox('Batten z', 0,H-.045,-Z+j*cd, 2*X,.09,.09, 'post', 0)
for x in (-2.4,2.4):
    for z in (-3.4,.6,4.4):
        with at(x,H,z): pipe('Drop', [(0,-.05,0),(0,-.55,0)], .012, 'brass', n=5); lathe('Pendant', [(.05,-.53),(.10,-.55),(.21,-.66),(.23,-.74),(.17,-.82),(0,-.85)], 'milk', 18); lathe('Pendant cap', [(0,-.50),(.06,-.51),(.075,-.55),(0,-.56)], 'brass', 12)
        lamp('POINT', x,H-1.0,z, 42, 'ffcf90', .2)

# ---------------------------------------------------------------- the stage
piece('stage')
sw, sh, sy, sz = scr['w'], scr['h'], scr['y'], scr['z']
sheet('End', (-X,0,-Z+.02), (2*X,0,0), (0,H,0), 'dark', 1.2)
for i in range(9): z = front-.02-(i+.5)*1.36/9; rbox('Stage board', 0,top-.02,z, 2*X,.04,1.36/9-.006, ('cedar','cedarlight','cedar')[i%3], 0)
sheet('Stage front', (-X,0,front), (2*X,0,0), (0,top,0), 'cedar', .8); rbox('Stage lip', 0,top-.02,front+.03, 2*X,.09,.09, 'post', .015, 2)
for i in range(11): rbox('Stage post', -4.1+i*.82,.22,front+.015, .06,.42,.03, 'post', 0)
P = -5.45
for s in (-1,1):
    rbox('Side wall', s*4.0,2.35,P, 1.1,3.8,.12, 'ochrelight', 0); rbox('Side post', s*3.42,2.35,P+.08, .24,3.8,.26, 'postdark', .02, 1); rbox('Side dado', s*4.0,.95,P+.07, 1.0,.86,.03, 'cedar', 0); rbox('Side cap', s*4.0,1.40,P+.09, 1.02,.06,.08, 'cedarlight', .01, 1)
    with at(s*4.0,2.35,P+.12):  # wooden loudspeaker with a cloth front
        rbox('Speaker', 0,0,.13, .66,1.05,.26, 'post', .025, 2); rbox('Speaker cloth', 0,0,.265, .54,.92,.012, 'cloth', .01, 1)
        for i in range(5): rbox('Speaker bar', -.2+i*.1,0,.275, .02,.92,.012, 'cedar', 0)
rbox('Transom beam', 0,3.92,P+.08, 2*X,.24,.28, 'postdark', .02, 1); rbox('Transom sill', 0,4.14,P+.08, 2*X,.10,.22, 'post', .01, 1)
for i in range(3):  # waves cut in a board under the beam
    pts = [(-3.3+q*.0825, 3.70-i*.055+.035*sin(q*.62+i*1.5)) for q in range(81)]; pipe('Carved wave', [(x,y,P+.10+.03*i) for x,y in pts], .020, ('gold','wave','gold')[i], n=5)
with at(0,3.93,P+.225): rbox('Name board', 0,0,0, 2.3,.42,.05, 'postdark', .02, 2); pipe('Name rim', [(-1.1,-.17,.03),(1.1,-.17,.03),(1.1,.17,.03),(-1.1,.17,.03)], .014, 'gold', True, 5); words('ゆうなぎ', 0,0,.03, .27, .02, 'gold', 0)
for s in (-1,1): rbox('Mask', s*(sw/2+.42),sy,sz+.03, .84,sh+1.2,.05, 'dark', 0)
rbox('Mask', 0,sy-sh/2-.2,sz+.03, sw,.40,.05, 'dark', 0); rbox('Mask', 0,sy+sh/2+.3,sz+.03, sw,.6,.05, 'dark', 0)
folds('Valance', -3.32,3.32, 3.40,3.86, P-.10, 'winedark', 26, .06); pipe('Valance fringe', [(-3.3+i*.1,3.40+.012*sin(i*2.3),P-.02) for i in range(67)], .022, 'gold', n=5)
for s in (-1,1):
    with at(s*3.55,top,front-.22): lathe('Pot', [(0,0),(.13,0),(.19,.22),(.17,.28),(.14,.27),(0,.25)], 'ai', 16); [mesh('Leaf', [(0,.24,0),(.16*sin(j*2.4)-.03*cos(j*2.4),.42+.02*j,.16*cos(j*2.4)+.03*sin(j*2.4)),(.30*sin(j*2.4),.52+.03*(j%4),.30*cos(j*2.4)),(.16*sin(j*2.4)+.03*cos(j*2.4),.42+.02*j,.16*cos(j*2.4)-.03*sin(j*2.4))], [(0,1,2,3)], 'pine', .2) for j in range(11)]

# ---------------------------------------------------------------- at the back: a case with the old machine, a bench
piece('rear')
bx, bz, bw, bd, _h = plan['blocks'][0]
with at(bx,L,bz,0,half,0):
    rbox('Case', 0,.40,0, bd,.80,bw, 'cedar', .02, 1); rbox('Case top', 0,.83,0, bd+.06,.06,bw+.06, 'post', .015, 1)
    for i in range(2): rbox('Case door', -.29+i*.58,.40,bw/2+.005, .52,.62,.02, 'cedarlight', .01, 1); ball('Case knob', -.08+i*.16,.44,bw/2+.03, .018, 'brass', seg=6, rings=4)
    rbox('Small body', 0,1.07,0, .40,.40,.24, 'green', .03, 2); pipe('Small lens', [(.18,1.10,0),(.36,1.10,0)], .045, 'steel', n=12)
    for x, y, r in ((-.16,1.46,.19),(.20,1.52,.21)): plate('Small reel', [oval(x,y,r,r,22)]+[oval(x+r*.55*cos(q*tau/3),y+r*.55*sin(q*tau/3),r*.27,r*.27,10) for q in range(3)], .02, 'steel', .003, 1, .10); plate('Small film', [oval(x,y,r*.72,r*.72,20)], .03, 'ink', 0, 1, .06)
    for i in range(3): lathe('Can', [(0,.86+i*.05),(.17,.86+i*.05),(.17,.90+i*.05),(0,.90+i*.05)], ('steel','green','steel')[i], 18, x=-.42, z=.02)
bx, bz, bw, bd, bh = plan['blocks'][1]
with at(bx,L,bz,0,-half,0):
    rbox('Bench seat', 0,.42,0, bd,.07,bw*.8, 'cedarlight', .015, 1); [rbox('Bench leg', q*(bd/2-.12),.2,0, .09,.4,bw*.7, 'post', .01, 1) for q in (-1,1)]
    for q in (-.45,0,.45): rbox('Zabuton', q,.485,0, .40,.075,.40, ('ai','shu','uguisu')[int(q/.45)+1], .03, 2)

# ---------------------------------------------------------------- the entrance, and above it the booth
piece('back')
hole = [(-.95,2.62),(.95,2.62),(.95,3.22),(-.95,3.22)]
with at(0,L,Z,0,pi,0):
    plate('Back wall', [[(-X,1.2),(X,1.2),(X,H),(-X,H)], hole], .04, 'ochre', 0, 1, -.04); sheet('Back dado', (-X,0,0), (2*X,0,0), (0,1.25,0), 'cedar', .8)
    for q in (-1,1): rbox('Back cap', q*2.75,1.26,.045, 3.5,.075,.10, 'cedarlight', .015, 2); rbox('Back post', q*1.05,1.25,.07, .17,2.5,.15, 'post', .012, 1); rbox('Back post', q*3.0,2.1,.07, .17,4.2,.15, 'post', .012, 1)
    rbox('Head', 0,2.46,.08, 2.6,.14,.18, 'postdark', .012, 1)
    for q in (-1,1):
        rbox('Door', q*.47,1.18,.05, .90,2.32,.05, 'cedar', .01, 1); rbox('Door glass', q*.47,1.60,.078, .66,1.16,.012, 'glass', 0)
        for i in range(3): rbox('Door bar', q*.47,1.22+i*.38,.09, .66,.022,.015, 'post', 0)
        rbox('Door bar', q*.47,1.60,.09, .022,1.16,.015, 'post', 0); rbox('Push', q*.10,1.15,.10, .035,.42,.03, 'brass', .008, 1)
    # The booth: a lit cell with the great projector, its lens at the window.
    sheet('Booth back', (-.95,2.5,-1.1), (1.9,0,0), (0,.9,0), 'cellpale', .5); sheet('Booth floor', (-.95,2.62,0), (1.9,0,0), (0,0,-1.1), 'post', .5)
    for q in (-1,1): raw('Booth side', [(q*.95,2.6,0),(q*.95,2.6,-1.1),(q*.95,3.3,-1.1),(q*.95,3.3,0)][::-q], [(0,1,2,3)], 'cellpale')
    raw('Booth top', [(-.95,3.22,0),(.95,3.22,0),(.95,3.22,-1.1),(-.95,3.22,-1.1)][::-1], [(0,1,2,3)], 'cellpale') if False else raw('Booth top', [(-.95,3.22,-1.1),(.95,3.22,-1.1),(.95,3.22,0),(-.95,3.22,0)], [(0,1,2,3)], 'cellpale')
    rbox('Projector', -.12,2.86,-.55, .34,.34,.62, 'green', .03, 2); pipe('Lens', [(-.12,2.90,-.26),(-.12,2.90,-.02)], .075, 'steel', n=14); pipe('Lens rim', [(-.12,2.90,-.05),(-.12,2.90,.0)], .088, 'brass', n=14); rbox('Lamp house', -.12,2.92,-.92, .42,.44,.30, 'iron', .03, 1)
    for z_, y_ in ((-.40,3.06),(-.72,3.05)):
        with at(.10,y_,z_,0,half,0): plate('Reel', [oval(0,0,.15,.15,20)]+[oval(.082*cos(q*tau/3),.082*sin(q*tau/3),.042,.042,8) for q in range(3)], .018, 'steel', 0, 1)
    pipe('Booth frame', [(-.98,2.60,.03),(.98,2.60,.03),(.98,3.24,.03),(-.98,3.24,.03)], .045, 'post', True, 6); rbox('Mullion', .36,2.92,.02, .06,.6,.05, 'post', 0)
    lamp('POINT', .5,3.05,-.5, 7, 'ffd08a', .08)
    with at(-2.0,2.05,.04): rbox('Notice', 0,0,0, .34,.86,.03, 'gofun', .005, 1); words('禁煙', 0,0,.02, .20, .004, 'shu', 0)
    with at(2.0,2.05,.04): rbox('Notice', 0,0,0, .74,.52,.03, 'postdark', .01, 1); rbox('Notice paper', 0,0,.018, .64,.42,.006, 'paper', 0); [rbox('Notice line', 0,.12-i*.08,.023, .5-.1*(i%2),.025,.003, 'ink', 0) for i in range(4)]
    rbox('Exit', 0,2.30,.13, .60,.18,.06, 'dark', .01, 1); words('出口', 0,2.30,.165, .13, .008, 'sign', 0)

# ---------------------------------------------------------------- the fan that turns, the curtain, the seat
piece('fan')
fan_at = (0,H-.62,-.4)
with at(*fan_at):
    lathe('Fan hub', [(0,.10),(.07,.09),(.12,.03),(.12,-.04),(.06,-.09),(0,-.10)], 'brass', 16)
    for i in range(4):
        with at(0,0,0,0,i*half,0):
            pipe('Fan arm', [(.10,0,0),(.24,0,0)], .014, 'brass', n=5)
            with at(.62,.0,0,.20,0,0): rbox('Fan blade', 0,0,0, .80,.012,.15, 'cedarlight', .004, 1)
piece('rod'); pipe('Fan rod', [(0,H-.05,-.4),(0,H-.54,-.4)], .022, 'brass', n=8); lathe('Fan rose', [(0,H-.05),(.10,H-.06),(.07,H-.12),(0,H-.12)], 'brass', 14, z=-.4)
piece('drape'); curtain(3.15, top+.03, 3.72, 'wine', 'gold', 16, .10)
for i in range(3): pipe('Curtain wave', [(3.15*q/48, top+.55+i*.10+.05*sin(q*.8+i*1.3), .135+.055*(cos(tau*(q/3+.18*sin(q/3*1.3)))*.5+.5)) for q in range(49)], .014, 'wave', n=4)
seat_begin('seat', parts)
with at(0,.40,.19,.17,0,0):
    rbox('Back frame', 0,.22,.025, .57,.56,.035, 'post', .015, 1); rbox('Back', 0,.21,-.03, .51,.50,.09, 'red', .035, 2)
    rbox('Cover', 0,.385,-.022, .535,.21,.115, 'cover', .035, 2); rbox('Cover hem', 0,.283,-.022, .542,.014,.12, 'coverline', 0)
rbox('Cushion', 0,.42,-.05, .51,.11,.44, 'red', .04, 2); rbox('Pan', 0,.35,-.04, .49,.04,.40, 'post', .008, 1)
for s in (-1,1): rbox('Arm', s*.30,.63,-.03, .06,.04,.44, 'cedarlight', .012, 1); rbox('Arm side', s*.30,.33,.0, .035,.58,.34, 'post', .008, 1); rbox('Foot', s*.30,.02,0, .06,.04,.44, 'iron', .006, 1)

# ---------------------------------------------------------------- light
lamp('AREA', 0,H-.35,.2, 90, 'ffd9a4', 5, (0,0,.2), h=11)
for x in (-1.6,1.6): lamp('SPOT', x,3.7,-3.2, 60, 'ffd9a0', .1, (x*.9,1.9,-5.9), spread=1.5)
lamp('AREA', 0,sy,sz+.12, 7.6*sw*sh, 'ffffff', sw, (0,sy,0), 'screen', h=sh)
complete('yunagi', plan, parts, {'room':.9,'stage':1.0,'rear':1.0,'back':.8,'seat':2}, {'at':3.05,'z':-5.78,'width':.2}, {'fan':fan_at}, [((0,3.0,10.5),(0,1.7,-2)),((2.2,2.6,4.5),(-4.4,1.7,-1.5)),((0,2.3,-3.6),(0,1.9,6)),((-2.4,2.6,4.5),(4.4,1.7,-1.5))])
