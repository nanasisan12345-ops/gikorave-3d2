"""星空シネマ, room 5: 黒猫館. The hall of a house on a hill: black panelling with boards come loose, paper
that peels, moonlight in tall windows, a cold green fire, portraits, a chandelier that hangs awry.
Run: blender -b --factory-startup --python tools/blender/cinema_kuroneko.py [-- look <folder>]"""
import sys
from math import exp
from pathlib import Path
exec((Path(__file__).parent/'litroom.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'wood': ('3a2830',0,.52,0), 'wooddark': ('261a21',0,.55,0), 'woodlight': ('553a3e',0,.55,0), 'paper': ('5a4668',0,.93,0), 'paperline': ('6d567c',0,.93,0), 'plaster': ('8d8494',0,.95,0), 'boards': ('33262b',0,1,0), 'runner': ('6a1a2c',0,.95,0), 'runnerline': ('a07a3c',0,.95,0),
    'stone': ('5d5866',0,.9,0), 'stonedark': ('403c49',0,.92,0), 'brass': ('8f7238',1,.5,0), 'iron': ('1d1a20',.5,.55,0), 'dark': ('07050a',0,.95,0), 'moon': ('a9c4ff',0,.3,1), 'lead': ('17151c',0,.6,0), 'wax': ('e6dcc4',0,.6,0), 'flame': ('ffb454',0,.3,1),
    'ember': ('58ff9a',0,.4,1), 'emberdim': ('2fae78',0,.5,.35), 'log': ('2a1c18',0,.9,0), 'web': ('b9b4c6',0,.9,0), 'rag': ('4a1c3a',0,.88,0), 'ragdark': ('35142b',0,.9,0), 'cloth': ('c9c4cf',0,.92,0), 'cat': ('0d0b11',0,.32,0), 'eye': ('ffd84a',0,.3,1),
    'velvet': ('5e1f34',0,.88,0), 'velvetgreen': ('2f4a3e',0,.88,0), 'velvetblue': ('33365c',0,.88,0), 'stuffing': ('d9cfb4',0,.95,0), 'canvasred': ('5a2430',0,.8,0), 'canvasgreen': ('2f4038',0,.8,0), 'canvasblue': ('2b3350',0,.8,0), 'mirror': ('8fa0b8',1,.12,0), 'ivory': ('d8ccb0',0,.7,0), 'sign': ('2fd08a',0,.4,1), 'collar': ('8a1f2c',0,.6,0),
})
plan = plans['rooms'][4]
X, Z, H, B = plan['w']/2, plan['d']/2, plan['high'], 7.5
edges, rise, scr, front, top = plan['edges'], plan['rise'], plan['screen'], plan['stage']['front'], plan['stage']['high']
L = len(edges)*rise
floor = lambda z: sum(z > e for e in edges)*rise
rnd = random.Random(13)
parts = {}


def piece(name): begin(name); parts[name] = group


def web(x, y, z, r, a0, a1, turn=0, n=6):
    with at(x,y,z,0,turn,0):
        for q in range(n+1): a = a0+(a1-a0)*q/n; pipe('Web', [(0,0,0),(r*cos(a),r*sin(a),.01)], .0035, 'web', n=3)
        for k in range(1,5): rr = r*k/4.6; pipe('Web ring', [(rr*(1-.10*(q%2))*cos(a0+(a1-a0)*q/(2*n)), rr*(1-.10*(q%2))*sin(a0+(a1-a0)*q/(2*n)), .008) for q in range(2*n+1)], .003, 'web', n=3)


def gothic(w, y0, spring, n=8, x=0):  # a pointed window or panel
    r = w; return [(x-w/2,y0),(x+w/2,y0)]+[(x-w/2+r*cos(1.047*i/n), spring+r*sin(1.047*i/n)) for i in range(n+1)]+[(x+w/2-r*cos(1.047*i/n), spring+r*sin(1.047*i/n)) for i in range(n-1,-1,-1)]


piece('room')
cuts = [front]+edges+[Z+B]
for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
    y = i*rise; sheet('Floor', (-X,y,b), (2*X,0,0), (0,0,a-b), 'boards', .7)
    if i: raw('Riser', [(X,y-rise,a),(-X,y-rise,a),(-X,y,a),(X,y,a)], [(0,1,2,3)], 'wooddark'); rbox('Nosing', 0,y+.001,a+.03, 2*X-.02,.022,.07, 'woodlight', .005, 1)
    # A carpet down the middle, worn through at the edges.
    z0, z1 = max(a,-4.3), min(b,5.7); m = max(2,int((z1-z0)/.16)); L_, R_ = [], []
    for q in range(m+1): z = z0+(z1-z0)*q/m; L_.append((-.62-rnd.uniform(-.05,.07)*(q%2),y+.012,z)); R_.append((.62+rnd.uniform(-.05,.07)*(q%2),y+.012,z))
    raw('Runner', L_+R_, [(q,q+1,m+2+q,m+1+q) for q in range(m)], 'runner')
    for s in (-1,1): raw('Runner line', [(s*.46-.02,y+.016,z0+.04),(s*.46-.02,y+.016,z1-.04),(s*.46+.02,y+.016,z1-.04),(s*.46+.02,y+.016,z0+.04)], [(0,1,2,3)], 'runnerline')
bays = [-4.4,-2.2,0,2.2,4.4]
for s in (-1,1):
    o = lambda y: (-X,y,Z+B) if s < 0 else (X,y,-Z)
    sheet('Wall', o(1.7), (0,0,(-1 if s < 0 else 1)*(2*Z+B)), (0,H-1.7,0), 'paper', .38); sheet('Dado', o(0), (0,0,(-1 if s < 0 else 1)*(2*Z+B)), (0,1.75,0), 'wooddark', .7)
    with at(s*X,0,0,0,-s*half,0):
        u0, u1 = (-Z-B,Z) if s < 0 else (-Z,Z+B); mid_, wide = (u0+u1)/2, u1-u0
        rbox('Dado cap', mid_,1.73,.06, wide,.09,.13, 'woodlight', .02, 2); rbox('Skirting', mid_,.14,.04, wide,.28,.08, 'wood', .015, 1); rbox('Cornice', mid_,H-.14,.12, wide,.28,.24, 'wood', .04, 2); rbox('Cornice low', mid_,H-.36,.06, wide,.08,.12, 'woodlight', .015, 1)
        for i in range(int(2*Z/.55)): u = -Z+(i+.5)*.55; rbox('Paper stripe', u,3.25,.004, .05,3.0,.006, 'paperline', 0)
        for i in range(int(2*Z/.62)):  # panels; one here and there has slipped
            u, slip = -Z+(i+.5)*.62, (rnd.uniform(-.10,.10) if rnd.random() < .22 else 0); y0 = floor(u*s)
            with at(u,(y0+1.68)/2+.08,.02,0,0,slip): h_ = 1.60-y0-.36; plate('Panel rim', [rounded(.50,h_,.03,0,0,1),rounded(.40,h_-.10,.02,0,0,1)], .03, 'wood', .008, 1); rbox('Panel', 0,0,.012, .36,h_-.14,.02, 'woodlight', .008, 1)
        for u, y, w_, l_ in ((-3.35,H-.42,.42,.9),(-.6,H-.42,.34,.62),(3.2,H-.42,.5,1.1),(1.45,3.1,.26,.5)):  # paper that has let go of the wall
            bent('Peel', lambda p, t: (u+(p-.5)*w_*(1-.25*t), y-l_*(1-.25*t*t)*t, .012+.30*t*t*l_), 3, 7, 'plaster', 1.4); bent('Peel back', lambda p, t: (u-(p-.5)*w_*(1-.25*t), y-l_*(1-.25*t*t)*t, .006+.30*t*t*l_), 3, 7, 'paper', 1.4)
            plate('Bare wall', [[(u-w_*.52,y),(u-w_*.30,y-l_*.8),(u+.02,y-l_*.98),(u+w_*.36,y-l_*.85),(u+w_*.52,y)]], .006, 'plaster', 0, 1)
# Left: two tall windows with the moon behind them, and the fireplace between.
with at(-X,0,0,0,half,0):
    for u in (3.3,-3.3):  # local x is -z
        f = gothic(1.15, 1.95, 3.35); g_ = gothic(.95, 2.05, 3.35)
        f, g_ = [(x+u,y) for x,y in f], [(x+u,y) for x,y in g_]
        plate('Window frame', [f,g_], .16, 'wood', .02, 1); plate('Moonlight', [g_], .02, 'moon', 0, 1)
        for q in (-.16,.16): rbox('Mullion', u+q,2.95,.05, .03,1.85,.03, 'lead', 0)
        for y in (2.45,2.85,3.25): rbox('Lead', u,y,.05, .94,.022,.03, 'lead', 0)
        for q in (-1,1): pipe('Tracery', [(u+q*.47*(1-i/8),3.35+.62*sin(i/8*half),.05) for i in range(9)], .018, 'lead', n=4)
        rbox('Sill', u,1.92,.13, 1.35,.08,.26, 'woodlight', .015, 1)
        for q in (-1,1):  # torn curtains
            k, pts = 14, []
            for j in range(5):
                for i in range(k+1): t = j/4; x = u+q*(.48+.34*i/k*(1-.12*t)); hang = 4.35-(2.15+.30*sin(i*2.1+q)+.25*(i%3 == 0))*t; pts.append((x,hang,.20+.05*cos(i*1.6)*(1-.3*t)))
            fs = [(j*(k+1)+i,(j+1)*(k+1)+i,(j+1)*(k+1)+i+1,j*(k+1)+i+1) for j in range(4) for i in range(k)]; raw('Rag', pts, fs if q > 0 else [f_[::-1] for f_ in fs], 'rag', 1.4)
        pipe('Pole', [(u-1.0,4.36,.22),(u+1.0,4.33,.22)], .025, 'brass', n=6)
        lamp('AREA', u,3.0,.30, 46, '8fb0ff', .9, (u,.0,3.2), h=1.6)
fx, fz, fw, fd, fh = plan['blocks'][0]
with at(-X,floor(fz),fz,0,half,0):
    for q in (-1,1): rbox('Pillar', q*.92,.66,.42, .34,1.32,.62, 'stone', .03, 2); rbox('Pillar foot', q*.92,.09,.44, .44,.18,.74, 'stonedark', .02, 1); rbox('Pillar head', q*.92,1.26,.45, .42,.14,.72, 'stonedark', .02, 1)
    rbox('Lintel', 0,1.12,.42, 1.6,.36,.60, 'stone', .03, 2); rbox('Mantel', 0,1.40,.44, 2.3,.12,.86, 'wood', .025, 2); sheet('Fire back', (-.76,0,.02), (1.52,0,0), (0,1.0,0), 'dark', .5); rbox('Hearth', 0,.03,.55, 2.3,.06,.90, 'stonedark', .015, 1)
    with at(0,1.12,.73): plate('Stone cat', [[(x*.15,y*.15) for x,y in catface]], .05, 'stonedark', .012, 1)
    for i,(x,z,a) in enumerate(((-.2,.36,.4),(.2,.34,-.5),(0,.46,.1),(.05,.30,1.2))):
        with at(x,.14+.09*(i > 1),z,0,a,0): pipe('Log', [(-.30,0,0),(.30,.02,0)], .065, 'log', n=7)
    for i in range(14): ball('Ember', rnd.uniform(-.36,.36),.10+rnd.uniform(0,.10),.36+rnd.uniform(-.10,.14), rnd.uniform(.02,.05), ('ember','emberdim')[i%2], seg=6, rings=4)
    for x in (-.45,.45): pipe('Fire dog', [(x,.02,.70),(x,.36,.70)], .022, 'iron', n=6); ball('Dog knob', x,.40,.70, .05, 'brass', seg=8, rings=6); pipe('Dog bar', [(x,.10,.70),(x,.10,.2)], .018, 'iron', n=5)
    lamp('POINT', 0,.42,.62, 26, '5cffa0', .16)
    plate('Mirror frame', [oval(0,2.45,.52,.70,28),oval(0,2.45,.43,.61,28)], .06, 'brass', .015, 1); plate('Mirror', [oval(0,2.45,.44,.62,28)], .02, 'mirror', 0, 1)
    for a in (.3,1.5,2.4,3.9,5.1): pipe('Crack', [(.08,2.52,.024),(.08+.22*cos(a),2.52+.22*sin(a),.024),(.08+.38*cos(a+.2),2.52+.38*sin(a+.2),.024)], .004, 'lead', n=3)
    for x, h_ in ((-.86,.24),(-.70,.15),(.62,.20),(.80,.30)): lathe('Holder', [(0,1.46),(.06,1.46),(.02,1.50),(.045,1.54),(0,1.54)], 'brass', 10, x=x, z=.50); lathe('Candle', [(.026,1.54),(.026,1.54+h_),(0,1.55+h_)], 'wax', 8, x=x, z=.50); ball('Flame', x,1.585+h_,.50, .016, 'flame', .036, seg=6, rings=5)
    lamp('POINT', -.75,1.95,.62, 9, 'ffab5a', .05); lamp('POINT', .75,1.98,.62, 9, 'ffab5a', .05)
# Right: a row of portraits of the family, not one of them straight; brackets with candles; the clock.
faces = []
with at(X,0,0,0,-half,0):
    for i,(u,y,w_,h_,a,c_) in enumerate(((-3.55,2.95,.86,1.12,.05,'canvasred'),(-2.25,3.05,.70,.90,-.09,'canvasgreen'),(-1.0,2.90,.96,1.26,.03,'canvasblue'),(.40,3.10,.72,.92,.13,'canvasred'),(1.65,2.95,.84,1.10,-.04,'canvasgreen'))):
        with at(u,y,.02,0,0,a):
            ov = i%2; out_, in_ = (oval(0,0,w_/2,h_/2,26),oval(0,0,w_/2-.09,h_/2-.09,26)) if ov else (rounded(w_,h_,.02,0,0,1),rounded(w_-.18,h_-.18,.01,0,0,1))
            plate('Frame', [out_,in_], .07, 'brass', .018, 1); plate('Canvas', [in_], .02, c_, 0, 1)
            k = w_*.21; plate('Sitter body', [[(-k*1.25,-h_/2+.11),(k*1.25,-h_/2+.11),(k*1.05,-h_*.22),(k*.5,-h_*.10),(-k*.5,-h_*.10),(-k*1.05,-h_*.22)]], .008, ('wooddark','ivory','cat','collar','wooddark')[i], 0, 1, .02)
            plate('Sitter', [[(px*k,py*k+.06) for px,py in catface]], .010, ('ivory','cat','plaster','ivory','cat')[i], 0, 1, .026)
            plate('Collar', [oval(0,-h_*.12,k*.62,.035,12)], .008, ('collar','runnerline','ivory')[i%3], 0, 1, .036)
    for u in (-2.9,-.32,1.05):
        with at(u,2.12,.02,0,0,.10*sin(u*5)):
            plate('Bracket', [oval(0,0,.06,.12,12)], .02, 'brass', .005, 1); pipe('Bracket arm', [(0,-.03,.02),(0,-.10,.12),(0,-.05,.20),(0,.0,.20)], .012, 'brass', n=5); lathe('Bracket cup', [(0,0),(.05,.0),(.06,.025),(0,.025)], 'brass', 10, z=.20); lathe('Candle', [(.022,.02),(.022,.17),(0,.175)], 'wax', 8, z=.20); ball('Flame', 0,.21,.20, .016, 'flame', .036, seg=6, rings=5)
        lamp('POINT', u,2.42,.42, 15, 'ffa75a', .05)
cx, cz, cw_, cd_, ch_ = plan['blocks'][1]
with at(X-.02,floor(cz),cz,0,-half,0):
    rbox('Clock foot', 0,.16,.38, .78,.32,.62, 'wood', .03, 2); rbox('Clock side', -.27,1.10,.36, .08,1.56,.46, 'wood', .015, 1); rbox('Clock side', .27,1.10,.36, .08,1.56,.46, 'wood', .015, 1); rbox('Clock back', 0,1.10,.16, .50,1.56,.06, 'wooddark', 0); rbox('Clock belt', 0,1.92,.37, .74,.10,.56, 'woodlight', .02, 1)
    rbox('Clock head', 0,2.28,.36, .68,.64,.50, 'wood', .03, 2); plate('Clock gable', [[(-.40,2.58),(.40,2.58),(.22,2.78),(0,2.98),(-.22,2.78)]], .50, 'woodlight', .02, 1, .12); plate('Clock ring', [oval(0,2.28,.24,.24,24),oval(0,2.28,.20,.20,24)], .03, 'brass', .006, 1, .61); plate('Clock face', [oval(0,2.28,.205,.205,24)], .012, 'ivory', 0, 1, .61)
    for i in range(12): rbox('Hour', .165*sin(tau*i/12),2.28+.165*cos(tau*i/12),.628, .012,.03,.006, 'dark', 0)
    for a, l_ in ((-.35,.11),(.1,.16)): pipe('Hand', [(0,2.28,.635),(l_*sin(a),2.28+l_*cos(a),.635)], .007, 'dark', n=4)
# Ceiling: black beams, a cracked plaster, webs in the corners.
sheet('Ceiling', (-X,H,-Z), (2*X,0,0), (0,0,2*Z+B), 'plaster', .9)
for i in range(6):
    with at(0,H-.14,-5+i*2.2,0,.012*(-1)**i,.006*(-1)**i): rbox('Beam', 0,0,0, 2*X+.1,.26,.24, 'wooddark', .03, 1)
for x in (-3.0,3.0): rbox('Beam along', x,H-.10,.9, .20,.18,2*Z+3, 'wood', .02, 1)
for s in (-1,1): web(s*(X-.03), H-.30, -2.6, 1.0, -half, 0 if s < 0 else -half-half, .7*s if False else 0); web(s*(X-.03), H-.3, 2.5, .8, -half, 0 if s < 0 else -pi)

# ---------------------------------------------------------------- the stage
piece('stage')
sw, sh, sy, sz = scr['w'], scr['h'], scr['y'], scr['z']
sheet('End', (-X,0,-Z+.02), (2*X,0,0), (0,H,0), 'dark', 1.2)
for i in range(8): z = front-.02-(i+.5)*1.45/8; rbox('Stage board', .02*(i%2),top-.02,z, 2*X-.05,.04,1.45/8-.012, ('wood','woodlight','wooddark')[i%3], 0)
sheet('Stage front', (-X,0,front), (2*X,0,0), (0,top,0), 'wooddark', .8); rbox('Stage lip', 0,top-.02,front+.03, 2*X,.10,.10, 'woodlight', .02, 2)
for i in range(12): plate('Stage arch', [gothic(.62,.06,.22,5,-5.04+i*.917), gothic(.50,.06,.22,5,-5.04+i*.917)], .03, 'wood', .006, 1, front)
P = -4.95
for s in (-1,1):
    rbox('Side wall', s*4.65,2.6,P, 1.75,5.2,.12, 'paper', 0); rbox('Side dado', s*4.65,1.25,P+.07, 1.7,1.5,.04, 'wooddark', 0)
    for j,(w_,z_) in enumerate(((.42,.10),(.26,.22))): rbox('Pier', s*3.68,2.55,P+z_, w_,4.2,.22, ('wood','woodlight')[j], .02, 1)
    for y in (.62,2.2,3.8): rbox('Pier ring', s*3.68,y,P+.24, .50,.10,.36, 'woodlight', .02, 1)
    lathe('Pier spire', [(.20,4.66),(.16,4.76),(.05,5.05),(0,5.15)], 'brass', 8, x=s*3.68, z=P+.2)
    # A black cat on a stone keeps watch over each side.
    with at(s*4.65,top,front-.36):
        rbox('Plinth', 0,.32,0, .52,.64,.44, 'stone', .03, 2); rbox('Plinth cap', 0,.67,0, .60,.07,.52, 'stonedark', .015, 1)
        ball('Cat body', 0,.95,-.03, .17, 'cat', .26, .17, seg=16, rings=12); ball('Cat chest', 0,1.05,.05, .12, 'cat', .17, .11, seg=14, rings=10); ball('Cat head', 0,1.36,.05, .145, 'cat', .125, .13, seg=16, rings=12)
        for q in (-1,1): lathe('Cat ear', [(.055,1.44),(.028,1.52),(0,1.60)], 'cat', 6, x=q*.085, z=.04); pipe('Cat leg', [(q*.065,1.02,.11),(q*.07,.86,.15),(q*.07,.72,.15)], .038, 'cat', n=7); ball('Cat paw', q*.07,.725,.175, .045, 'cat', .03, .055, seg=8, rings=6)
        pipe('Cat tail', [(s*-.10,.76,-.12),(s*-.24,.74,-.02),(s*-.25,.76,.14),(s*-.14,.76,.22)], .03, 'cat', n=6); pipe('Cat collar', [(.10*sin(tau*i/12),1.235+.02*cos(tau*i/12),.055+.09*cos(tau*i/12)) for i in range(12)], .016, 'collar', True, 5)
    lamp('SPOT', s*4.4,4.6,front+1.2, 60, '9a78ff', .1, (s*4.65,1.6,front-.4), spread=.7)
for j,(y,h_,z_) in enumerate(((4.62,.22,.16),(4.86,.16,.24))): rbox('Head beam', 0,y,P+z_, 7.7,h_,.30, ('wood','woodlight')[j], .025, 1)
for i in range(9): c_ = -2.96+i*.74; plate('Tracery', [gothic(.70,4.0 if False else 4.52,4.52,6,c_)][:0] or [[(x,9.04-y) for x,y in gothic(.70,4.50,4.62,5,c_)][::-1]], .05, 'woodlight', .008, 1, P+.10) if False else pipe('Tracery', [(c_-.35,4.52,P+.20),(c_-.2,4.36,P+.20),(c_,4.28,P+.20),(c_+.2,4.36,P+.20),(c_+.35,4.52,P+.20)], .028, 'woodlight', n=5)
for s in (-1,1): rbox('Mask', s*(sw/2+.42),sy,sz+.03, .84,sh+1.2,.05, 'dark', 0)
rbox('Mask', 0,sy-sh/2-.2,sz+.03, sw,.40,.05, 'dark', 0); rbox('Mask', 0,sy+sh/2+.3,sz+.03, sw,.6,.05, 'dark', 0)
k = 72; pts = []
for j in range(4):
    for i in range(k+1): t = j/3; x = -3.5+7*i/k; dip = .30+.22*abs(sin(i*pi/12))+.16*rnd.random()*(j == 3); pts.append((x,4.52-dip*t*1.4,P-.06+.05*cos(i*1.35)))
raw('Torn valance', pts, [((j+1)*(k+1)+i,(j+1)*(k+1)+i+1,j*(k+1)+i+1,j*(k+1)+i) for j in range(3) for i in range(k)], 'ragdark', 1.4)
web(-3.45,4.50,P+.36, 1.1, -half, 0); web(3.45,4.50,P+.36, .8, -pi, -half)

# ---------------------------------------------------------------- things under sheets, a fallen board, a stack of books
piece('rear')
bx, bz, bw, bd, bh = plan['blocks'][2]
with at(bx,L,bz):  # a sofa under a dust sheet
    hh = lambda x, z: .52+.34*(1/(1+exp((z-.02)*-16)))+.10*(1/(1+exp((abs(x)-.62)*-22)))
    nn_ = 18; m_ = 9; pts = []
    for j in range(m_+1):
        for i in range(nn_+1):
            x, z = (i/nn_-.5)*bw*1.0, (j/m_-.5)*bd*1.1; rim_ = min(i,nn_-i,j,m_-j)
            y = .0+.02*(i%2) if rim_ == 0 else hh(x,z)+.015*sin(i*1.9+j) ; g_ = 1.10+.03*sin(i*2.6+j*1.7) if rim_ == 0 else 1
            pts.append((x*g_,y,z*g_))
    raw('Dust sheet', pts, [((j+1)*(nn_+1)+i,(j+1)*(nn_+1)+i+1,j*(nn_+1)+i+1,j*(nn_+1)+i) for j in range(m_) for i in range(nn_)], 'cloth', 1.0)
with at(3.1,L,5.4):
    for i in range(6): rbox('Book', .02*sin(i*3),.035+i*.065,.02*cos(i*2), .36-.02*i,.058,.26, ('canvasred','canvasgreen','velvetblue','woodlight','canvasblue','collar')[i], .008, 1)
    lathe('Holder', [(0,.40),(.07,.40),(.02,.44),(.04,.48),(0,.48)], 'brass', 10); lathe('Candle', [(.028,.48),(.028,.60),(0,.605)], 'wax', 8); ball('Flame', 0,.645,0, .017, 'flame', .038, seg=6, rings=5); lamp('POINT', 0,.85,0, 9, 'ffab5a', .05)

# ---------------------------------------------------------------- the entrance
piece('back')
with at(0,L,Z,0,pi,0):
    sheet('Back wall', (-X,1.6,0), (2*X,0,0), (0,H-L-1.6,0), 'paper', .6); sheet('Back dado', (-X,0,0), (2*X,0,0), (0,1.65,0), 'wooddark', .7)
    for q in (-1,1): rbox('Back cap', q*3.4,1.64,.06, 4.2,.09,.13, 'woodlight', .02, 2)
    d = gothic(2.2,0,1.75,10); plate('Door frame', [gothic(2.6,0,1.75,10),d], .16, 'stone', .025, 1)
    plate('Door', [d], .06, 'wood', 0, 1)
    for i in range(8): x = -.95+i*.272; h_ = 1.75+sqrt(max(0,2.2**2-(1.1+abs(x))**2)); rbox('Plank', x,h_/2,.07, .24,h_-.08,.03, ('woodlight','wood')[i%2], .008, 1)
    for y in (.6,1.7): [rbox('Strap', q*.62,y,.10, .84,.07,.02, 'iron', .006, 1) for q in (-1,1)]
    for q in (-1,1): pipe('Ring', [(q*.14+.07*sin(tau*i/12),1.12+.07*cos(tau*i/12),.12) for i in range(12)], .012, 'brass', True, 5)
    rbox('Exit', 0,4.24,.06, .74,.22,.06, 'dark', .012, 1); words('出口', 0,4.24,.095, .16, .01, 'sign', 0)
    for q in (-1,1):
        with at(q*3.3,2.9,.02,0,0,q*.08): plate('Frame', [oval(0,0,.46,.60,26),oval(0,0,.37,.51,26)], .07, 'brass', .018, 1); plate('Canvas', [oval(0,0,.38,.52,26)], .02, 'canvasblue', 0, 1); plate('Sitter', [[(px*.19,py*.19) for px,py in catface]], .012, 'cat', 0, 1, .02)
        lamp('POINT', q*2.1,2.6,.6, 12, 'ffa75a', .1)
    web(-X+.02,H-L-.05,.05, 1.1, -half, 0)

# ---------------------------------------------------------------- what hangs and swings
piece('chandelier')
hang = (0,H-.12,.4)
with at(*hang):
    pipe('Chain', [(0,0,0),(0,-.70,0)], .018, 'iron', n=5); lathe('Stem', [(0,-.68),(.05,-.72),(.03,-.86),(.09,-.98),(.03,-1.10),(.05,-1.22),(0,-1.30)], 'brass', 10)
    with at(0,-.98,0,.10,0,.13):
        pipe('Ring', [(.86*sin(tau*i/28),0,.86*cos(tau*i/28)) for i in range(28)], .028, 'brass', True, 6)
        for i in range(4): pipe('Spoke', [(-.86*sin(pi*i/4),0,-.86*cos(pi*i/4)),(.86*sin(pi*i/4),0,.86*cos(pi*i/4))], .014, 'brass', n=5)
        for i in range(8):
            a = tau*i/8; x, z = .86*sin(a), .86*cos(a); lathe('Cup', [(0,.02),(.05,.03),(.06,.055),(0,.055)], 'brass', 8, x=x, z=z)
            if i != 3: lathe('Candle', [(.024,.05),(.024,.17+.03*(i%3)),(0,.175+.03*(i%3))], 'wax', 7, x=x, z=z); ball('Flame', x,.215+.03*(i%3),z, .017, 'flame', .038, seg=6, rings=5)
            pipe('Drop', [(x,-.02,z),(x,-.09,z)], .005, 'web', n=3); ball('Tear', x,-.12,z, .018, 'mirror', .034, seg=6, rings=5)
        for i in range(6): a = tau*i/6+.3; pipe('Cobweb', [(0,.24,0),(.4*sin(a),.06-.05*(i%2),.4*cos(a)),(.86*sin(a),.02,.86*cos(a))], .004, 'web', n=3)
lamp('POINT', 0,H-.92,.4, 95, 'ffb066', .5)
piece('pendulum')
tick = (X-.40,floor(cz)+1.80,cz)
with at(*tick,0,-half,0): pipe('Pendulum rod', [(0,0,0),(0,-.92,0)], .008, 'brass', n=5); plate('Bob', [oval(0,-.98,.095,.095,18)], .02, 'brass', .006, 1, -.01)
piece('drape')  # frayed to different lengths
n_, k = 15, 60; pts = []
lengths = [rnd.uniform(0,.5)*(.4+.6*(i%4 == 0)) for i in range(k+1)]
for t in (0,.12,.4,.7,1):
    for i in range(k+1): q = i/4; y0 = top+.06+lengths[i]; pts.append((3.3*i/k, y0+(4.46-y0)*t, .10*(1.2-.35*t)*(cos(tau*(q+.18*sin(q*1.3)))*.5+.5)**.8))
raw('Frayed cloth', pts, [(r*(k+1)+i,r*(k+1)+i+1,(r+1)*(k+1)+i+1,(r+1)*(k+1)+i) for r in range(4) for i in range(k)], 'rag', 1.4)

# ---------------------------------------------------------------- three kinds of chairs, none of them new
def leg(x, z, h=.36, r=.026, mat='wood'): lathe('Leg', [(0,0),(r*.7,0),(r*1.2,.05),(r*.7,.12),(r*1.3,h*.7),(r,h),(0,h)], mat, 7, x=x, z=z)
seat_begin('high', parts)  # a pointed back like a church window
for x in (-.23,.23): leg(x,-.21); leg(x,.21)
rbox('High frame', 0,.38,0, .54,.07,.52, 'wood', .015, 1); rbox('High seat', 0,.445,-.01, .48,.09,.45, 'velvet', .035, 2)
with at(0,.40,.24,.10,0,0):
    plate('High back', [gothic(.54,0,.56,7),gothic(.36,.10,.52,7)], .05, 'wood', .012, 1, -.02); plate('High pad', [gothic(.37,.09,.52,7)], .03, 'velvet', 0, 1, -.035)
    for x in (-.25,.25): lathe('Finial', [(.03,.52),(.02,.60),(.035,.65),(0,.74)], 'woodlight', 7, x=x)
seat_begin('round', parts)  # balloon back
for x in (-.21,.21): leg(x,-.20); leg(x,.20)
lathe('Round frame', [(0,.35),(.26,.35),(.28,.39),(.26,.42),(0,.42)], 'woodlight', 20); lathe('Round seat', [(0,.42),(.25,.42),(.25,.46),(.18,.495),(0,.50)], 'velvetgreen', 20)
with at(0,.42,.20,.14,0,0):
    pipe('Balloon', [(-.17,0,0),(-.20,.14,0),(-.255,.32,0),(-.22,.50,0),(-.11,.58,0),(.11,.58,0),(.22,.50,0),(.255,.32,0),(.20,.14,0),(.17,0,0)], .026, 'woodlight', n=7); plate('Balloon pad', [oval(0,.35,.155,.165,20)], .05, 'velvetgreen', .02, 2, -.03); pipe('Balloon bar', [(-.21,.13,0),(0,.17,0),(.21,.13,0)], .02, 'woodlight', n=6)
seat_begin('wing', parts)  # the arm chair of someone who is gone; its stuffing shows
for x in (-.27,.27): leg(x,-.26,.18); leg(x,.26,.18)
rbox('Wing base', 0,.27,0, .66,.20,.62, 'velvetblue', .045, 2); rbox('Wing seat', 0,.42,-.05, .48,.15,.54, 'velvetblue', .055, 2)
with at(0,.44,.24,.10,0,0): rbox('Wing back', 0,.32,.02, .60,.76,.14, 'velvetblue', .065, 2); [rbox('Wing ear', q*.29,.44,-.11, .09,.44,.26, 'velvetblue', .04, 2) for q in (-1,1)]; plate('Tear', [[(-.12,.50),(-.085,.42),(-.10,.36),(-.055,.28),(-.075,.17),(-.11,.26),(-.145,.33),(-.125,.41)]], .014, 'stuffing', .003, 1, -.066)
for q in (-1,1): rbox('Wing arm', q*.31,.50,-.06, .12,.24,.52, 'velvetblue', .05, 2)
ball('Stuffing', .20,.49,-.24, .06, 'stuffing', .03, seg=8, rings=5)

# ---------------------------------------------------------------- light
lamp('AREA', 0,H-.4,.3, 60, 'b7a2ff', 6, (0,0,.3), h=9); lamp('SPOT', 0,4.3,-2.4, 70, 'c09aff', .1, (0,2.0,-5.6), spread=1.7)
lamp('AREA', 0,sy,sz+.12, 7.8*sw*sh, 'ffffff', sw, (0,sy,0), 'screen', h=sh)
complete('kuroneko', plan, parts, {'room':.9,'stage':1.0,'rear':1.0,'back':.9,'high':2,'round':2,'wing':2}, {'at':3.25,'z':-5.2,'width':.24}, {'chandelier':hang,'pendulum':tick}, [((0,3.0,10.0),(0,1.9,-2)),((3.0,2.5,4.0),(-5.4,1.9,-1.0)),((-3.0,2.5,4.0),(5.4,1.9,-.6)),((0,2.4,-3.4),(0,2.0,6))])
