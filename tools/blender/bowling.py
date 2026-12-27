"""しおさいボウル: the hall with its six lanes, the seats, the counter and the pins. Measures of lane and pin are
those of the real thing (SHOP_REFERENCES.md), taken from src/bowling-plan.js and src/bowling-physics.js.
The light of the lamps is baked as in the picture house (litroom.py); its second set is the violet light of the dark hour.
Run: blender -b --factory-startup --python-exit-code 1 --python tools/blender/bowling.py [-- look <folder>]"""
import sys
from pathlib import Path
exec((Path(__file__).parent/'litroom.py').read_text(encoding='utf-8'))
P = json.loads(subprocess.run(['node','--input-type=module','-e',"const p=await import('./src/bowling-plan.js'),q=await import('./src/bowling-physics.js');console.log(JSON.stringify({...p,laneX:undefined,lanes:[0,1,2,3,4,5].map(p.laneX),lane:q.lane,outline:q.outline,spots:q.spots}))"], cwd=root, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
fresh()
finishes.update({
    'cream': ('f3e7cd',0,.8,0), 'white': ('fbf7ec',0,.75,0), 'teal': ('2f8088',0,.55,0), 'tealdark': ('225f68',0,.6,0), 'oak': ('c08a52',0,.42,0), 'oakdark': ('8a5a34',0,.48,0),
    'navy': ('22305c',0,.7,0), 'night': ('10142a',0,.8,0), 'pit': ('15151b',0,.85,0), 'felt': ('262a35',0,.92,0), 'carpet': ('2a3563',0,1,0), 'boards': ('d9a566',0,1,0), 'deck': ('e8c795',0,1,0), 'ink': ('2c1c14',0,.3,0),
    'red': ('c62f2b',0,.34,0), 'leather': ('b3262a',0,.36,0), 'leatherdark': ('8d1b22',0,.42,0), 'piping': ('f6ead2',0,.4,0), 'mustard': ('eaae45',0,.6,0), 'coral': ('e2553f',0,.6,0),
    'chrome': ('dfe3e8',1,.14,0), 'steel': ('a9b0ba',1,.34,0), 'gutter': ('4a4f5c',0,.3,0), 'capping': ('3a3f4e',0,.45,0), 'black': ('121318',0,.35,0), 'rubber': ('1d1e24',0,.8,0),
    'glow': ('fff3d8',0,.4,1), 'warm': ('ffd48c',0,.4,1), 'pinlight': ('ffffff',0,.4,1), 'day': ('bfe0ee',0,.3,.35), 'exit': ('2fd08a',0,.4,1), 'screen': ('3f8fd8',0,.2,1), 'lamp': ('d8402f',0,.35,.35),
    'pinwhite': ('fbfaf4',0,.16,0), 'pinred': ('cf2027',0,.2,0), 'gold': ('e8b345',1,.24,0), 'leaf': ('4f8a4a',0,.6,0), 'leaflight': ('7fb35c',0,.6,0), 'paper': ('fff8e8',0,.7,0), 'glass': ('a7cfd8',0,.1,.35), 'brown': ('6d4630',0,.6,0),
    'b0': ('e0457a',0,.08,0), 'b1': ('f08a2c',0,.08,0), 'b2': ('2aa869',0,.08,0), 'b3': ('2f63c9',0,.08,0), 'b4': ('4a2a86',0,.08,0), 'b5': ('1a1b22',0,.08,0),
})
X, Z, H, B = P['X'], P['Z'], P['high'], 7.5
foul, end, low = P['foul'], P['floorEnd'], P['ceilingLow']
L, pairs, off, deck, pit, mk = P['lanes'], P['pairs'], P['off'], P['deckEnd'], P['pitEnd'], P['mask']
hw, gw, gd = P['lane']['half'], P['lane']['gutter'], P['lane']['deep']
parts = {}
def piece(name): begin(name); parts[name] = group
def quad(name, a, b, c, e, mat): raw(name, [a,b,c,e], [(0,1,2,3)], mat)


# ================================================================ the hall
piece('room')
sheet('Carpet', (-X,0,Z+B), (2*X,0,0), (0,0,end-Z-B), 'carpet', .7)
rbox('Edge', 0,.005,end, 2*X,.03,.07, 'chrome', .006, 1)
# Gutters: a round channel beside every lane, and what lies between the lanes.
for x in L:
    for s in (-1,1):
        a, b = x+s*hw, x+s*(hw+gw)
        n, m = 6, 18
        def g_(u, t, a=a, s=s):
            ang = pi*u; r = gw/2
            return (a+s*(r-r*cos(ang)), -gd*sin(ang)**.8, foul+(deck-foul)*t)
        pts = [g_(i/n,j/m) for j in range(m+1) for i in range(n+1)]
        fs = [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(m) for i in range(n)]
        raw('Gutter', pts, [f if s > 0 else f[::-1] for f in fs], 'gutter', 1.4)
strips = [(-X,L[0]-hw-gw,'felt'),(L[5]+hw+gw,X,'felt')]+[(p-off+hw+gw,p+off-hw-gw,'capping') for p in pairs]+[(pairs[i]+off+hw+gw,pairs[i+1]-off-hw-gw,'felt') for i in (0,1)]
for a, b, m_ in strips:
    sheet('Divide', (a,.035,foul), (b-a,0,0), (0,0,mk['z']-foul), m_, .9)
    for x, s in ((a,-1),(b,1)):
        if abs(x) < X-.01: v = [(x,-.02,foul),(x,-.02,mk['z']),(x,.035,mk['z']),(x,.035,foul)]; raw('Divide side', v if s > 0 else v[::-1], [(0,1,2,3)], 'steel')
    quad('Divide end', (a,0,foul),(b,0,foul),(b,.035,foul),(a,.035,foul), 'steel')
    if m_ == 'capping':
        for s in (-1,1): rbox('Rail', (a+b)/2+s*.17,.045,(foul+mk['z'])/2, .018,.02,foul-mk['z'], 'chrome', 0)
# The pits, with the pins under their own light.
top_ = mk['y0']+.04
for x in L:
    for s in (-1,1):
        q = x+s*.765; v = [(q,-.27,mk['z']),(q,-.27,pit),(q,top_,pit),(q,top_,mk['z'])]
        raw('Kickback', v[::-1] if s > 0 else v, [(0,1,2,3)], 'pit'); raw('Kick plate', [(q-s*.004,.0,mk['z']-.05),(q-s*.004,.0,deck),(q-s*.004,.42,deck),(q-s*.004,.42,mk['z']-.05)][::-1 if s > 0 else 1], [(0,1,2,3)], 'steel')
    quad('Pit floor', (x-.765,-.26,deck),(x+.765,-.26,deck),(x+.765,-.26,pit),(x-.765,-.26,pit), 'rubber'); quad('Deck end', (x+.765,-.26,deck),(x-.765,-.26,deck),(x-.765,0,deck),(x+.765,0,deck), 'pit')
    folds('Pit cloth', x-.765,x+.765, -.26,top_, pit-.04, 'pit', 7, .05, seed=3); quad('Pit top', (x-.765,top_,pit),(x+.765,top_,pit),(x+.765,top_,mk['z']),(x-.765,top_,mk['z']), 'pit')
    rbox('Pin lamp', x,top_-.03,mk['z']-.13, 1.3,.04,.07, 'pinlight', 0)
edges = [-X]+[v for x in L for v in (x-.765,x+.765)]+[X]
for a, b in zip(edges[::2], edges[1::2]): quad('Pier', (a,0,mk['z']),(b,0,mk['z']),(b,top_,mk['z']),(a,top_,mk['z']), 'navy')
rbox('Mask foot', 0,mk['y0']+.01,mk['z']+.03, 2*X,.05,.08, 'chrome', .012, 2); rbox('Mask head', 0,mk['y1']+.03,mk['z']+.07, 2*X,.07,.18, 'chrome', .015, 2); rbox('Mask lamp', 0,mk['y1']-.005,mk['z']+.11, 2*X-.2,.012,.05, 'glow', 0)
sheet('End wall', (-X,mk['y1'],mk['z']), (2*X,0,0), (0,low+.4-mk['y1'],0), 'navy', .8)
for i in range(9):  # gulls and a row of round lamps over the picture
    u = -6+i*1.5; ball('Round lamp', u,2.62,mk['z']+.06, .085, 'warm', rz=.05, seg=14, rings=8)
    pipe('Lamp ring', [(u+.125*cos(tau*k/18),2.62+.125*sin(tau*k/18),mk['z']+.03) for k in range(18)], .014, 'gold', True, 6)
# Over the lanes the ceiling rises in steps; the lamps are hidden behind each of them.
n = 5; deep_ = (foul+.3-mk['z'])/n
for i in range(n):
    z0, z1 = foul+.3-i*deep_, foul+.3-(i+1)*deep_
    sheet('Lane ceiling', (X,low,z0), (-2*X,0,0), (0,.34,z1-z0), 'white', .9); v = [(-X,low,z1),(X,low,z1),(X,low+.34,z1),(-X,low+.34,z1)]
    if i < n-1: raw('Step', v, [(0,1,2,3)], 'white')
    rbox('Step edge', 0,low-.01,z0, 2*X,.04,.05, 'oak', .008, 1); rbox('Cove lamp', 0,low+.03,z0-.10, 2*X-.4,.03,.05, 'glow', 0)
# The front of that ceiling carries the screens.
sheet('Fascia', (-X,low,foul+.3), (2*X,0,0), (0,H-low,0), 'tealdark', .8); rbox('Fascia foot', 0,low+.02,foul+.33, 2*X,.07,.10, 'oak', .012, 1)
sc = P['screens']
for x in L: rbox('Screen frame', x,sc['y'],sc['z']-.045, sc['w']+.10,sc['h']+.10,.10, 'black', .02, 2)
# The high ceiling: pale fields between beams, rings of light over the seats.
sheet('Ceiling', (-X,H,foul+.3), (2*X,0,0), (0,0,Z+B-foul-.3), 'white', .9)
for z in (6.1,8.7,12.1,14.3): rbox('Beam', 0,H-.06,z, 2*X,.12,.16, 'oak', .015, 1)
for i in range(29): rbox('Slat', -6.86+i*.49,H-.13,13.2, .05,.10,2.05, 'oakdark', 0)
for p in pairs:
    pipe('Ring', [(p+.95*cos(tau*k/40),3.42,10.35+.95*sin(tau*k/40)) for k in range(40)], .045, 'glow', True, 8); pipe('Ring band', [(p+1.0*cos(tau*k/40),3.46,10.35+1.0*sin(tau*k/40)) for k in range(40)], .03, 'gold', True, 6)
    for k in range(3): a = tau*k/3+.5; pipe('Ring wire', [(p+.98*cos(a),3.47,10.35+.98*sin(a)),(p+.12*cos(a),H-.05,10.35+.12*sin(a))], .006, 'steel', n=4)
    lathe('Ring rose', [(0,H-.08),(.16,H-.08),(.19,H),(0,H)], 'gold', 16, x=p, z=10.35)
for x in L:
    for z in (5.2,7.3): lathe('Down light', [(0,H-.012),(.085,H-.012),(.11,H-.02),(.12,H)], 'glow', 14, x=x, z=z)
# Side walls: panelling up to the hand, and broad bands of colour that swing down to the pins.
def side_wall(s, f):
    with at(s*X,0,0,0,-s*half,0): f()
for s in (-1,1):
    o = lambda y, z: (s*X,y,z)
    a = [o(0,mk['z']),(0,0,Z+B-mk['z'])] if s > 0 else [o(0,Z+B),(0,0,mk['z']-Z-B)]
    sheet('Wall', a[0], a[1], (0,H,0), 'cream', .8)
    def strip(y0, y1, mat, t, s=s):
        nn, zz = 44, [mk['z']+(Z+B-mk['z'])*i/44 for i in range(45)]
        wave = lambda z: 1.98+.36*sin((z+3)*.36)-.38*max(0,min(1,(3-z)/16))
        k = [1-.42*max(0,min(1,(1-z)/14)) for z in zz]
        pts = [(s*(X-t),wave(z)+y*q,z) for y in (y0,y1) for z, q in zip(zz,k)]
        fs = [(i,i+1,nn+2+i,nn+1+i) for i in range(nn)]; raw('Band', pts, fs if s > 0 else [f[::-1] for f in fs], mat)
        e = [(s*X,wave(z)+y1*q,z) for z, q in zip(zz,k)]+[(s*(X-t),wave(z)+y1*q,z) for z, q in zip(zz,k)]; raw('Band edge', e, [f if s < 0 else f[::-1] for f in fs], mat)
    strip(-.44,-.18,'teal',.03); strip(-.14,.12,'mustard',.03); strip(.16,.42,'coral',.03); strip(.46,.52,'navy',.03)
    zc, zl = (end+Z+B)/2, Z+B-end
    rbox('Panel', s*(X-.03),.5,zc, .06,1.0,zl, 'teal', 0); rbox('Panel cap', s*(X-.05),1.02,zc, .12,.06,zl, 'oak', .012, 1); rbox('Skirting', s*(X-.04),.09,zc, .09,.18,zl, 'oakdark', .01, 1)
    rbox('Skirting low', s*(X-.03),.08,(foul+end)/2, .06,.16,end-foul, 'oakdark', .01, 1)

# ================================================================ lanes: see-through in the game, over their own reflection
piece('lanes')
sheet('Approach', (-X,0,end), (2*X,0,0), (0,0,foul-end), 'boards', .5)
for x in L:
    sheet('Lane', (x-hw,0,foul), (2*hw,0,0), (0,0,deck-foul), 'boards', .53)
    flat_ = lambda pts: raw('Mark', [(px,.003,pz) for px,pz in pts], [tuple(range(len(pts)))], 'ink')
    flat_([(x-hw,foul+.012),(x+hw,foul+.012),(x+hw,foul-.012),(x-hw,foul-.012)])
    for k in range(-3,4):  # seven arrows, every fifth board
        u, v = x+k*.1352, foul-4.72+abs(k)*.17-.51; flat_([(u-.042,v+.30),(u,v+.20),(u+.042,v+.30),(u,v)])
    dot = lambda u, v, r: flat_([(u+r*cos(-tau*q/10),v+r*sin(-tau*q/10)) for q in range(10)][::-1])
    for k in (-3,-2,-1,1,2,3): dot(x+k*.1352, foul-2.05, .012)
    for k in range(-3,4): dot(x+k*.1352, foul+.09, .012); dot(x+k*.1352, foul+3.66, .014)
    for sx, sz in P['spots']: dot(x+sx, foul+sz, .029)

# ================================================================ what stands in the hall
piece('fit')
def bowl(x, y, z, mat, a=0, r=.1085, seg=16):
    ball('Ball', x,y,z, r, mat, seg=seg, rings=max(6,seg*5//8))
    with at(x,y,z,.5,a,0):
        for u, v in ((-.018,.012),(.018,.012),(0,-.040)): plate('Hole', [oval(u,v,.0125,.0125,8)], .003, 'black', 0, 1, r-.0018)
colors = ['b0','b1','b2','b3','b4','b5']
for i, p in enumerate(pairs):
    with at(p,0,P['rack']['z']):  # the ball return: a tongue of lacquer with a hood towards the pins
        lathe_y = P['rack']['top']; hl = P['rack']['long']/2
        rbox('Return base', 0,.06,.04, .40,.12,1.42, 'black', .03, 2); rbox('Return body', 0,.30,.02, .50,.40,1.56, 'red', .10, 4); rbox('Return belt', 0,.38,.02, .515,.05,1.50, 'piping', .02, 2)
        ring = [(.21*(1 if q < 2 else -1)*0+.0,0,0) for q in range(0)]
        track = [(.20*cos(a_),lathe_y-.09,.12+.42*(1 if sin(a_) > 0 else -1)*(1 if abs(sin(a_)) > .01 else 0)+.20*sin(a_)) for a_ in (tau*(k+.5)/24 for k in range(24))]
        pipe('Track', track, .016, 'chrome', True, 8); pipe('Track in', [(x*.42,y-.035,.12+(z-.12)*.80) for x,y,z in track], .014, 'chrome', True, 8)
        for z in (-.25,.12,.50): pipe('Track leg', [(-.20,lathe_y-.10,z),(-.10,.49,z),(.10,.49,z),(.20,lathe_y-.10,z)], .012, 'steel', n=6)
        bent('Hood', lambda u, t: (.27*(1-.10*(2*t-1)**2)*cos(pi*u), .46+.44*(sin(pi*u)**.7)*(1-.35*t**2), -.42-.44*t), 14, 6, 'red'); raw('Hood end', [(.27*.9*cos(pi*k/14),.46+.44*.65*sin(pi*k/14)**.7,-.86) for k in range(15)], [tuple(range(14,-1,-1))], 'red')
        raw('Hood dark', [(.255*cos(pi*k/14)*.9,.47+.40*sin(pi*k/14)**.7,-.455) for k in range(15)], [tuple(range(15))], 'black'); pipe('Hood lip', [(.265*.9*cos(pi*k/14),.46+.44*sin(pi*k/14)**.7,-.42) for k in range(15)], .014, 'chrome', n=6)
        rbox('Blower', 0,.49,.80, .16,.05,.07, 'black', .012, 1)
        for k,(u,v) in enumerate(((-.0,.62),(.0,.34),(-.0,.06))): bowl(u,lathe_y+.035,v, colors[(i*2+k)%6], k*1.3)
    for s in (-1,1):  # sofas face the table
        with at(p+s*P['sofa']['x'],0,P['sofa']['z'],0,-s*half,0):
            W_, D_ = P['sofa']['long'], P['sofa']['deep']
            rbox('Sofa base', 0,.23,-.03, W_-.06,.20,D_-.10, 'leatherdark', .03, 2); rbox('Sofa foot', 0,.065,-.03, W_-.24,.07,D_-.26, 'black', 0); rbox('Sofa rail', 0,.115,.35, W_-.12,.025,.02, 'chrome', 0)
            for k in range(4): u = (k-1.5)*P['sofa']['pitch']; rbox('Sofa seat', u,.40,.06, .62,.17,.62, 'leather', .05, 2); rbox('Sofa back', u,.68,-.285, .62,.44,.17, 'leather', .06, 2); pipe('Piping', [(u-.27,.482,.345),(u+.27,.482,.345)], .008, 'piping', n=5); pipe('Piping', [(u-.27,.885,-.235),(u+.27,.885,-.235)], .008, 'piping', n=5)
            rbox('Sofa shell', 0,.55,-.40, W_,.74,.06, 'leatherdark', .025, 2)
            for q in (-1,1): rbox('Sofa arm', q*(W_/2-.012),.42,-.04, .06,.50,.80, 'leatherdark', .025, 2); pipe('Arm bar', [(q*W_/2,.69,-.36),(q*W_/2,.70,.28),(q*W_/2,.62,.36)], .016, 'chrome', n=6)
    with at(p+P['table']['x'],0,P['table']['z']):
        r, y = P['table']['r'], P['table']['y']
        lathe('Table', [(0,0),(.26,0),(.26,.025),(.06,.05),(.05,.40),(.09,y-.06),(r-.03,y-.045),(r,y-.03),(r,y-.008),(r-.01,y),(0,y)], 'oak', 28); lathe('Table band', [(r-.002,y-.034),(r+.006,y-.030),(r+.006,y-.010),(r-.002,y-.006)], 'chrome', 28, cap=False)
        for s in (-1,1):
            with at(s*.17,y,-.06,0,s*half*.0,0):
                lathe('Console foot', [(0,0),(.06,0),(.05,.02),(.018,.03),(.018,.10),(0,.10)], 'steel', 12)
                with at(0,.17,0,-.5,0,0): rbox('Console', 0,0,0, .27,.20,.03, 'black', .012, 2); rbox('Console face', 0,.005,.016, .235,.155,.004, 'screen', 0); rbox('Console line', 0,.045,.019, .20,.022,.002, 'paper', 0); [rbox('Console mark', -.08+k*.04,-.015,.019, .026,.026,.002, ('mustard','paper','coral')[k%3], 0) for k in range(5)]
        for u,v,c_ in ((-.16,.20,'coral'),(.05,.26,'teal'),(.22,.15,'mustard')): lathe('Cup', [(0,y),(.028,y),(.038,y+.10),(.035,y+.10),(.027,y+.02),(0,y+.02)], c_, 12, x=u, z=v); lathe('Drink', [(0,y+.085),(.034,y+.085)], 'brown', 12, x=u, z=v, cap=False)
for x in (-2.2,2.2):  # a low partition with leaves between two sofas
    rbox('Partition', x,.46,P['sofa']['z'], .10,.92,2.66, 'oak', .015, 1); rbox('Trough', x,.97,P['sofa']['z'], .17,.12,2.5, 'oakdark', .015, 1)
    rnd = random.Random(int(x*10))
    for k in range(34):
        z = P['sofa']['z']-1.18+k*.0715; a_, l_ = rnd.uniform(-1.1,1.1), rnd.uniform(.16,.34); q = Vector((sin(a_)*.13,l_,rnd.uniform(-.10,.10))); s_ = Vector((rnd.uniform(-.02,.02),0,.035))
        mesh('Leaf', [(x,1.02,z),tuple(Vector((x,1.02,z))+q*.55+s_),tuple(Vector((x,1.02,z))+q),tuple(Vector((x,1.02,z))+q*.55-s_)], [(0,1,2,3)], ('leaf','leaflight')[k%2], .2)
for s in (-1,1):  # a ledge for bags along the wall
    rbox('Ledge', s*6.76,.26,P['sofa']['z'], .46,.50,2.6, 'oak', .02, 1); rbox('Ledge top', s*6.76,.525,P['sofa']['z'], .50,.035,2.66, 'oakdark', .01, 1)
    for k,(z,c_,w_) in enumerate(((9.5,'coral',.38),(10.25,'navy',.46),(11.15,'mustard',.36))):
        rbox('Bag', s*6.76,.66,z, .24,.24,w_, c_, .07, 3); pipe('Bag strap', [(s*6.76,.76,z-w_*.3),(s*6.76,.93,z-w_*.18),(s*6.76,.93,z+w_*.18),(s*6.76,.76,z+w_*.3)], .012, 'brown', n=6)
# The counter: slats of oak under a pale top, with a band of light along the floor.
D_ = P['desk']
with at(D_['x'],0,D_['z'],0,-half,0):  # its front looks to -x
    l = D_['long']
    rbox('Counter', 0,.52,0, l,.96,D_['w']-.12, 'oakdark', .01, 1); rbox('Counter light', 0,.05,D_['w']/2-.10, l-.1,.03,.03, 'warm', 0)
    for k in range(30): rbox('Counter slat', -l/2+.05+k*(l-.10)/29,.55,D_['w']/2-.055, .045,.80,.03, 'oak', .008, 1)
    rbox('Counter top', 0,1.035,0, l+.08,.055,D_['w']+.08, 'white', .02, 2); rbox('Counter band', 0,.98,D_['w']/2-.01, l+.02,.045,.05, 'red', .01, 1)
    with at(-.95,1.06,-.02): rbox('Till', 0,.05,0, .34,.10,.34, 'black', .02, 2); [rbox('Till screen', 0,.24,q*.02, .30,.22,.02, ('black','screen')[q < 0], .01, 1) for q in (0,-1)]; pipe('Till arm', [(0,.08,0),(0,.18,.0)], .02, 'steel', n=6)
    with at(.15,1.06,.05): lathe('Bell', [(0,0),(.055,0),(.055,.012),(.048,.02),(.045,.045),(.025,.065),(0,.07)], 'gold', 16); ball('Bell knob', 0,.078,0, .010, 'gold', seg=8, rings=5)
    for q in (-1,1):  # a pair of shoes, ready to go
        with at(.75+q*.065,1.06,.04): rbox('Sole', 0,.012,0, .095,.022,.28, 'paper', .01, 1); rbox('Shoe', 0,.05,-.045, .088,.07,.17, 'red', .03, 2); rbox('Toe', 0,.038,.085, .088,.045,.10, 'navy', .02, 2); [rbox('Lace', 0,.082-.010*k,-.02+.026*k, .05,.006,.008, 'paper', 0) for k in range(3)]
    rbox('Leaflets', 1.22,1.12,.05, .22,.12,.10, 'teal', .01, 1); [rbox('Leaflet', 1.15+k*.07,1.20,.05, .05,.12,.012, ('paper','mustard','coral')[k], 0) for k in range(3)]
rbox('Counter end', 5.8,.52,D_['z']-l/2+.06, 1.3,1.0,.08, 'oak', .01, 1); rbox('Counter end top', 5.8,1.035,D_['z']-l/2+.06, 1.34,.05,.16, 'white', .012, 1)
# Shoes in their pigeonholes.
S_ = P['shoes']
with at(S_['x']+S_['deep']/2,0,S_['z'],0,-half,0):
    l, n_, m_ = S_['long'], 11, 7; cw, ch = (l-.08)/n_, .27
    rbox('Shelf back', 0,1.18,.03, l,2.10,.05, 'oakdark', 0); rbox('Shelf foot', 0,.12,.20, l,.24,.40, 'oakdark', .01, 1); rbox('Shelf head', 0,2.22,.21, l+.06,.08,.46, 'oak', .015, 1)
    for i in range(n_+1): rbox('Upright', -l/2+.04+i*cw,1.20,.21, .022,1.96,.38, 'oak', 0)
    for j in range(m_+1): rbox('Board', 0,.255+j*ch,.21, l,.022,.38, 'oak', 0)
    for i in range(n_):
        for j in range(m_):
            if (i*7+j*5)%13 == 4: continue
            c1, c2 = (('red','paper'),('teal','mustard'),('navy','coral'))[(i+j)%3]
            for q in (-1,1):
                with at(-l/2+.04+(i+.5)*cw+q*.052,.268+j*ch,.27): rbox('Sole', 0,.010,0, .084,.018,.25, 'paper', 0); rbox('Heel', 0,.052,-.055, .078,.07,.13, c1, 0); profile('Toe', [(.0,.018),(.12,.018),(.12,.045),(.06,.075),(.0,.085)], -.039,.039, c2, 0)
for k in range(3):  # lamps over the counter
    z = D_['z']-1+k; pipe('Lamp cord', [(D_['x'],H,z),(D_['x'],2.72,z)], .007, 'black', n=4); lathe('Lamp shade', [(.045,2.72),(.07,2.68),(.19,2.50),(.20,2.47)], 'lamp', 20, x=D_['x'], z=z, cap=False); ball('Lamp bulb', D_['x'],2.52,z, .075, 'glow', seg=12, rings=8)
# House balls on two stands against the left wall.
for r_, R in enumerate(P['houseBalls']):
    with at(R['x'],0,R['z'],0,half,0):
        for q in (-1,1): rbox('Stand side', q*.80,.50,-.05, .05,1.0,.62, 'oak', .02, 1)
        for j in range(3):
            y, z = .20+j*.31, .16-j*.16
            for q in (-.055,.075): pipe('Stand bar', [(-.79,y,z+q),(.79,y,z+q)], .014, 'chrome', n=6)
            for k in range(6): bowl(-.655+k*.262,y+.103,z+.01, colors[(j*2+r_+(k > 2))%6], k*1.1+j, seg=14)
            rbox('Weight', 0,y-.055,z+.10, .30,.055,.015, 'paper', .004, 1)
rbox('Shoe bench', P['bench']['x'],.40,P['bench']['z'], P['bench']['long'],.12,.46, 'leather', .05, 3); [rbox('Bench leg', P['bench']['x']+q*.75,.17,P['bench']['z'], .06,.34,.36, 'oak', .01, 1) for q in (-1,1)]; pipe('Bench bar', [(P['bench']['x']-.75,.12,P['bench']['z']),(P['bench']['x']+.75,.12,P['bench']['z'])], .014, 'chrome', n=6)
# A great pin by the door, and the board of the best.
def pin(k=1, seg=24, mat='pinwhite', x=0, z=0, y=0, few=False):
    pts = [(r, h) for i, (h, r) in enumerate(P['outline']) if not few or i in (0,2,4,6,9,13,15,16)]
    lathe('Pin', [(max(0,r)*k,h*k) for r, h in pts], mat, seg, x=x, y=y, z=z, angle=1.5)
    line_ = [(h, r) for r, h in pts]
    R_ = lambda h: next((a[1]+(b[1]-a[1])*(h-a[0])/(b[0]-a[0]) for a, b in zip(line_, line_[1:]) if a[0] <= h <= b[0]), .02)
    for a, b in ((.247,.261),(.274,.288)): lathe('Pin band', [((R_(a)+.0006)*k,a*k),((R_((a+b)/2)+.0010)*k,(a+b)/2*k),((R_(b)+.0006)*k,b*k)], 'pinred', seg, x=x, y=y, z=z, cap=False, angle=1.5)
lathe('Plinth', [(0,0),(.26,0),(.26,.07),(.22,.09),(0,.09)], 'red', 24, x=P['statue']['x'], z=P['statue']['z']); pin(3.7, 24, x=P['statue']['x'], z=P['statue']['z'], y=.09)
b_ = P['board']
with at(-X,0,b_['z'],0,half,0):
    rbox('Board', 0,b_['y'],.05, b_['w']+.14,b_['h']+.14,.08, 'black', .02, 2); rbox('Board trim', 0,b_['y']+b_['h']/2+.10,.07, b_['w']+.3,.06,.14, 'gold', .015, 1)

# ================================================================ the entrance
piece('back')
sheet('Back wall', (X,0,Z), (-2*X,0,0), (0,H,0), 'cream', .7)
with at(0,0,Z,0,pi,0):
    for a, b in ((-X,-1.45),(1.45,X)): c_, l = (a+b)/2, b-a; rbox('Back panel', c_,.5,.03, l,1.0,.05, 'teal', 0); rbox('Back cap', c_,1.02,.05, l,.06,.11, 'oak', .012, 1)
    rbox('Door frame', 0,1.32,.04, 2.9,2.64,.10, 'oak', .02, 2)
    for s in (-1,1):
        rbox('Door', s*.66,1.20,.09, 1.26,2.36,.05, 'oakdark', .015, 1); rbox('Door glass', s*.66,1.28,.115, 1.02,1.94,.012, 'day', 0)
        for y in (.66,1.90): rbox('Door bar', s*.66,y,.122, 1.02,.05,.02, 'oakdark', 0)
        pipe('Door pull', [(s*.14,.82,.12),(s*.14,.84,.19),(s*.14,1.56,.19),(s*.14,1.58,.12)], .017, 'gold', n=8)
        rbox('Window frame', s*2.75,1.85,.05, 1.9,1.36,.10, 'oak', .02, 1); rbox('Window', s*2.75,1.85,.10, 1.72,1.18,.012, 'day', 0); rbox('Window bar', s*2.75,1.85,.11, .05,1.18,.03, 'oak', 0)
    rbox('Exit', 0,2.80,.06, .8,.23,.07, 'black', .012, 1); words('出口', 0,2.80,.10, .16, .01, 'exit', 0)
    lathe_ = [(.30*cos(tau*k/28),3.45+.30*sin(tau*k/28)) for k in range(28)]
    plate('Clock', [lathe_], .05, 'paper', .01, 1, .02); pipe('Clock rim', [(x,y,.06) for x,y in lathe_], .024, 'red', True, 8); rbox('Hand', .0,3.54,.08, .018,.20,.006, 'ink', 0); rbox('Hand', .06,3.45,.08, .13,.022,.006, 'ink', 0)
    for u, c_, t in ((-5.2,'coral','投げる前に　となりを見よう'),(5.2,'teal','専用の靴に　はきかえよう')): rbox('Notice', u,1.95,.05, 1.3,.62,.05, 'paper', .015, 1); rbox('Notice band', u,2.17,.078, 1.3,.17,.008, c_, 0)

# ================================================================ small moving things: the game gives them their light
for name, seg in (('pin',18),('pinlow',8)):
    piece(name); pin(1, seg, few=name == 'pinlow')
piece('rake')
rbox('Sweep', 0,.09,0, 1.46,.14,.05, 'steel', .012, 1); rbox('Sweep rubber', 0,.025,.0, 1.44,.04,.03, 'rubber', 0); [rbox('Sweep arm', s*.70,.32,-.05, .035,.56,.05, 'steel', .008, 1) for s in (-1,1)]; rbox('Sweep sign', 0,.10,.027, .40,.06,.004, 'red', 0)
piece('setter')
rbox('Setter', 0,0,0, 1.24,.07,1.02, 'steel', .015, 1)
for sx, sz in P['spots']: lathe('Cup', [(.040,-.10),(.046,-.035),(.03,-.03)], 'capping', 12, x=sx, z=sz-P['lane']['head']+.42, cap=False)

# ================================================================ light
for i in range(n):
    z0 = foul+.3-i*deep_; lamp('AREA', 0,low+.02,z0-.16, 105, 'ffe6bd', 13, (0,low+.30,z0-1.6), h=.12, spread=2.6)
for x in L:
    lamp('AREA', x,top_-.05,mk['z']-.14, 26, 'ffffff', 1.2, (x,.05,P['head']-.35), h=.06); lamp('SPOT', x,H-.05,5.2, 74, 'fff0d6', .10, (x,0,5.2), spread=1.9); lamp('SPOT', x,H-.05,7.3, 74, 'fff0d6', .10, (x,0,7.3), spread=1.9)
lamp('AREA', 0,(mk['y0']+mk['y1'])/2,mk['z']+.10, 30, 'bfe2ff', 13, (0,.8,0), h=1.2)
for p in pairs: lamp('AREA', p,3.36,10.35, 66, 'ffe2b0', 1.9, (p,0,10.35), h=1.9); lamp('AREA', p,3.50,10.35, 14, 'ffe2b0', 1.9, (p,9,10.35), h=1.9)
lamp('AREA', 0,H-.24,14.7, 230, 'ffeed2', 12, (0,0,14.7), h=2.4); lamp('AREA', 0,1.0,13.6, 40, 'ffe2ba', 11, (0,9,13.6), h=4)
for k in range(3): lamp('POINT', D_['x'],2.40,D_['z']-1+k, 9, 'ffcf8f', .08)
for a, b, m_ in strips: lamp('AREA', (a+b)/2,.10,(foul+mk['z'])/2, 26, 'ffffff', b-a, ((a+b)/2,9,(foul+mk['z'])/2), 'screen', h=17)
for x in (-X+.2,X-.2): lamp('AREA', x,2.9,1.0, 34, 'ffffff', .2, (0,1.2,1.0), 'screen', h=22)
for p in pairs: lamp('POINT', p,3.2,10.35, 26, 'ffffff', .5, set_='screen')
lamp('AREA', 0,(mk['y0']+mk['y1'])/2,mk['z']+.12, 40, 'ffffff', 13, (0,.8,0), 'screen', h=1.2)
for x in L: lamp('AREA', x,top_-.05,mk['z']-.14, 16, 'ffffff', 1.2, (x,.05,P['head']-.35), 'screen', h=.06)

cells = {'room':.95,'lanes':.8,'fit':1.0,'back':.8}
done = {n_: join('bowl-'+n_, list(g.objects)) for n_, g in parts.items()}
for n_, c_ in cells.items(): refine(done[n_], c_)
loose = [done[n_] for n_ in done if n_ not in cells]
for o in loose: o.hide_render = True
print('TRIS', {n_: sum(len(q.vertices)-2 for q in o.data.polygons) for n_, o in done.items()})
if 'look' in sys.argv:
    out_ = Path(sys.argv[-1])
    for i, (eye, to, back, kind) in enumerate((((0,2.5,14.6),(0,1.0,-6),True,'house'),((1.02,1.5,8.2),(1.02,.3,-14),True,'house'),((-1.5,2.2,12.2),(6.5,1.1,14.9),True,'house'),((3.2,2.3,12.6),(-6.5,1.3,14.4),True,'house'),((0,2.2,6),(0,1.4,16),False,'house'),((0,2.5,14.6),(0,1.0,-6),True,'screen'))):
        done['back'].hide_render = back; look(out_/('bowl-'+'abcdef'[i]+'.jpg'), eye, to, fov=58, set_=kind, size=(960,600), samples=40)
    sys.exit()
def clear(p):
    # Walls and ceiling are measured in front of the panels, bands and frames they carry.
    a = .15; p = p.copy()
    for s in (-1,1): w = np.abs(p[:,0]-s*X) < .006; p[w,0] = s*(X-a)
    w = np.abs(-p[:,1]-Z) < .006; p[w,1] = -(Z-a)
    w = np.abs(p[:,2]-H) < .006; p[w,2] = H-a
    w = np.abs(-p[:,1]-foul-.3) < .006; p[w,1] = -(foul+.3+a)
    return p
def soften(p, n, v):
    # The light on the long side walls runs smoothly; what stands close to them does not stain them.
    v = v.copy()
    for s in (-1,1):
        w = np.flatnonzero((np.abs(p[:,0]-s*X) < .006) & (np.abs(n[:,0]) > .9))
        if not len(w): continue
        q = p[w]; d = ((q[:,None,1:]-q[None,:,1:])**2).sum(2); own = v[w].mean(1)
        k = np.exp(-d/(2*.75**2))*(own > np.median(own)*.35)[None,:]+1e-9; v[w] = k@v[w]/k.sum(1,keepdims=True)
    # A point of the ceiling that lies inside a slat has no light of its own: it takes that of its neighbours.
    w = np.flatnonzero(np.abs(p[:,2]-H) < .006)
    if len(w):
        q = p[w]; d = ((q[:,None,:2]-q[None,:,:2])**2).sum(2); own = v[w].mean(1); dark = own < np.median(own)*.4
        k = np.exp(-d/(2*.8**2))*(~dark)[None,:]+1e-9; near = k@v[w]/k.sum(1,keepdims=True); v[w[dark]] = near[dark]
    return v
for n_ in cells: bake(done[n_], Z, 320, clear=clear, soften=soften)
for o in done.values(): o.hide_render = False; export(o, o.name)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'bowling.blend'), compress=True)
