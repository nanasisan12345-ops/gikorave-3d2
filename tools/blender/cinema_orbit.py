"""星空シネマ, room 2: オービット. The bridge of a ship: a curved screen in a steel portal, fins of
dark panels with lines of light, line arrays, and the orbits of a small sun under the ceiling.
Run: blender -b --factory-startup --python tools/blender/cinema_orbit.py [-- look <folder>]"""
import sys
from pathlib import Path
exec((Path(__file__).parent/'litroom.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'hull': ('3a4357',.75,.40,0), 'hulldark': ('171d2b',.6,.5,0), 'panel': ('6a7790',.75,.36,0), 'felt': ('2b3656',0,.92,0), 'feltblue': ('2f4a86',0,.92,0), 'feltdark': ('1c2338',0,.94,0), 'space': ('10162c',0,.95,0),
    'cyan': ('4fc8ff',0,.3,1), 'cyandim': ('2f93e0',0,.3,.35), 'amber': ('ffb14a',0,.3,1), 'carpet': ('1a2140',0,1,0), 'step': ('0f1424',0,.8,0), 'dark': ('06080f',0,.95,0), 'cone': ('0c0e14',0,.5,0), 'ring': ('8c97ad',.9,.3,0), 'mesh_': ('14171f',0,.7,0),
    'hide': ('2a3350',0,.46,0), 'hideblue': ('2f63b8',0,.46,0), 'hidedark': ('171c2c',0,.5,0), 'sun': ('ffcf6a',0,.4,1), 'white': ('ffffff',0,.8,0), 'sign': ('2fd08a',0,.4,1),
})
plan = plans['rooms'][1]
X, Z, H, B = plan['w']/2, plan['d']/2, plan['high'], 13.5
edges, rise, scr, front, top = plan['edges'], plan['rise'], plan['screen'], plan['stage']['front'], plan['stage']['high']
L = len(edges)*rise
floor = lambda z: sum(z > e for e in edges)*rise
parts = {}


def piece(name): begin(name); parts[name] = group


piece('room')
cuts = [front]+edges+[Z+B]
for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
    y = i*rise
    sheet('Floor', (-X,y,b), (2*X,0,0), (0,0,a-b), 'carpet', 1.1)
    if i:
        sheet('Riser', (X,y-rise,a), (-2*X,0,0), (0,rise,0), 'step', 1.1)
        rbox('Nosing', 0,y+.002,a+.03, 2*X-.02,.016,.06, 'hull', .004, 1)
        for s in (-1,1):
            rbox('Half step', s*3.73,y-rise*.75,a-.19, 1.16,rise/2,.38, 'step', 0); rbox('Half nosing', s*3.73,y-rise/2+.002,a-.36, 1.16,.014,.05, 'hull', 0)
            rbox('Step line', s*3.73,y-.05,a-.006, 1.12,.022,.02, 'cyan', 0); rbox('Step line', s*3.73,y-rise/2-.05,a-.386, 1.12,.022,.02, 'cyandim', 0)
# The walls: fins that open towards the visitor, each with a line of light at its edge.
n, w = 7, 2.6
for s in (-1,1):
    o = (-X,0,Z+B) if s < 0 else (X,0,Z-.2)
    sheet('Wall on', o, (0,0,-B-.2) if s < 0 else (0,0,B+.2), (0,H,0), 'feltdark', 1.5)
    sheet('Wall far', (-X,0,-8.35) if s < 0 else (X,0,-Z), (0,0,-1.65*(-s) if s > 0 else -1.65) if False else ((0,0,1.65) if s > 0 else (0,0,-1.65)), (0,H,0), 'dark', 1.5)
    for i in range(n):
        zc = -8.3+(i+.5)*w; base = floor(zc-.6)
        with at(s*X,0,zc,0,-s*half,0):
            d0, d1 = (.10,.86) if s < 0 else (.86,.10); y1 = 8.7
            raw('Fin side', [(w/2,base,d1),(w/2,base,.0),(w/2,y1,.0),(w/2,y1,d1)] if s < 0 else [(-w/2,base,0),(-w/2,base,d0),(-w/2,y1,d0),(-w/2,y1,0)], [(0,1,2,3)], 'hulldark')
            raw('Fin top', [(-w/2,y1,d0),(w/2,y1,d1),(w/2,H,.02),(-w/2,H,.02)], [(0,1,2,3)], 'felt')
            ang = atan2(d1-d0, w); far = sqrt(w*w+(d1-d0)**2)
            with at(0,0,(d0+d1)/2,0,-ang,0):
                sheet('Fin', (-far/2,base,0), (far,0,0), (0,y1-base,0), 'hulldark', 1.2)
                for a, b, mat in ((base+.25,3.1,'felt'),(3.28,5.9,('feltblue','felt')[i%2]),(6.08,8.5,'felt')):
                    c = .22; u = far/2-.07
                    plate('Panel', [[(-u,a),(u-c,a),(u,a+c),(u,b),(-u+c,b),(-u,b-c)]], .05, mat, .012, 1, .01)
                rbox('Line', 0,3.19,.045, far-.1,.05,.03, 'cyan', 0); rbox('Line', 0,5.99,.045, far-.1,.03,.03, 'cyandim', 0)
                if i%2 == 0 and i:
                    rbox('Speaker', 0,4.75,.22, .74,1.02,.34, 'hull', .04, 2); rbox('Speaker face', 0,4.75,.395, .64,.92,.015, 'mesh_', .01, 1)
                    for y, r in ((4.55,.23),(5.0,.12)): lathe_at = None; plate('Cone rim', [oval(0,y,r,r,16),oval(0,y,r*.8,r*.8,16)], .02, 'ring', 0, 1, .40); plate('Cone', [oval(0,y,r*.8,r*.8,14)], .008, 'cone', 0, 1, .40)
                elif i%2 and i < 6:
                    with at(0,4.6,.065):  # a chart of orbits
                        for r in (.34,.58,.82): plate('Chart', [oval(0,0,r,r*.62,28), oval(0,0,r-.02,r*.62-.02,28)], .012, 'cyandim', 0, 1)
                        ball('Chart sun', 0,0,.02, .09, 'amber', seg=10, rings=6); ball('Chart world', .34*cos(i),.21*sin(i),.02, .04, 'cyan', seg=8, rings=5); ball('Chart world', .82*cos(i*2+1),.51*sin(i*2+1),.02, .055, 'panel', seg=8, rings=5)
            q = w/2-.03 if s < 0 else -w/2+.03
            rbox('Edge', q,(base+y1)/2,.88, .06,y1-base-.1,.05, 'panel', .01, 1); rbox('Edge line', q,(base+y1)/2+.1,.912, .022,y1-base-.8,.012, 'cyan', 0)
            rbox('Rail', 0,base+.09,.93, w,.18,.10, 'hull', .02, 1)
# Ceiling: dark plates in ribs; the orbits are lit channels, with the sun in the middle.
sheet('Ceiling', (-X,H,-Z), (2*X,0,0), (0,0,2*Z+B), 'space', 1.6)
for i in range(9): rbox('Rib', 0,H-.14,-9+i*2.4, 2*X-.3,.26,.16, 'hulldark', .03, 1)
S = (0,8.75,.6)
for k, (r, tilt) in enumerate(((1.75,.10),(3.1,-.07),(4.6,.05))):
    with at(S[0],S[1],S[2],tilt,0,tilt*1.4):
        for q, m_, a_ in ((0,'hull',.085),(-.075,'cyan',.026)): pipe('Orbit', [(r*sin(tau*j/48),q,r*cos(tau*j/48)) for j in range(48)], a_, m_, True, 6 if q else 8)
        for j in range(3): a = tau*j/3+k; pipe('Stay', [(r*sin(a),.05,r*cos(a)),(r*sin(a),H-S[1]+.3,r*cos(a))], .014, 'panel', n=4)
with at(*S):
    ball('Sun', 0,0,0, .52, 'sun', seg=24, rings=16); pipe('Sun rod', [(0,.5,0),(0,H-S[1]+.1,0)], .035, 'panel', n=6)
    for j in range(3): pipe('Sun cage', [(.62*sin(tau*i/28)*cos(j*pi/3),.62*cos(tau*i/28),.62*sin(tau*i/28)*sin(j*pi/3)) for i in range(28)], .018, 'ring', True, 5)
lamp('POINT', *S, 520, 'ffd28a', .52)

# ---------------------------------------------------------------- the portal of the screen
piece('stage')
sw, sh, sy, sz, bend = scr['w'], scr['h'], scr['y'], scr['z'], scr['bend']
sheet('End', (-X,0,-Z+.05), (2*X,0,0), (0,H,0), 'dark', 2)
curve = lambda u: sz-bend*(1-(2*u/sw)**2)
for y0, y1 in ((0,sy-sh/2),(sy+sh/2,H)): bent('Mask', lambda u, t: (-sw/2+sw*u, y0+(y1-y0)*t, curve(-sw/2+sw*u)+.03), 20, 1, 'dark')
for s in (-1,1): sheet('Mask', (-X,0,sz+.03) if s < 0 else (sw/2,0,sz+.03), (X-sw/2,0,0), (0,H,0), 'dark', 2)
a, b, y0, y1, c = sw/2+.34, 1.1, sy-sh/2-.30, sy+sh/2+.36, .75
gate = [(-a+c,y0),(a-c,y0),(a,y0+c),(a,y1-c),(a-c,y1),(-a+c,y1),(-a,y1-c),(-a,y0+c)]
pipe('Portal', [(x,y,sz+.25) for x,y in gate], .30, 'hull', True, 8); pipe('Portal inner', [(x*.978,sy+(y-sy)*.965,sz+.50) for x,y in gate], .035, 'cyan', True, 6); pipe('Portal rib', [(x*1.012,sy+(y-sy)*1.02,sz+.53) for x,y in gate], .07, 'panel', True, 6)
for (xa,ya),(xb,yb) in zip(gate, gate[1:]+gate[:1]):
    d = sqrt((xb-xa)**2+(yb-ya)**2)
    for j in range(max(1,int(d/1.7))):
        t = (j+.5)/max(1,int(d/1.7))
        with at(xa+(xb-xa)*t,ya+(yb-ya)*t,sz+.25,0,0,atan2(yb-ya,xb-xa)): rbox('Clamp', 0,0,0, .44,.74,.72, 'hulldark', .05, 1); rbox('Clamp light', 0,.0,.37, .22,.035,.012, 'amber' if (j == 0 and d < 2) else 'cyandim', 0)
# The deck under it, with hatches and a rail of light.
sheet('Deck', (-X,top,front), (2*X,0,0), (0,0,-2.6), 'hulldark', 1.4); sheet('Deck front', (-X,0,front), (2*X,0,0), (0,top,0), 'hull', 1.4)
rbox('Deck lip', 0,top,front+.03, 2*X,.09,.12, 'panel', .03, 2); rbox('Deck line', 0,top-.10,front+.02, 2*X-.4,.03,.03, 'cyan', 0)
for i in range(9): rbox('Hatch', -8+i*2,.22,front+.02, 1.7,.26,.03, 'hulldark', .02, 1); [rbox('Slit', -8.45+i*2+q*.3,.22,front+.04, .16,.12,.01, 'dark', 0) for q in range(4)]
for s in (-1,1):  # line arrays, hanging in a curve
    y, z, tilt = 8.5, front-.1, -.10
    for j in range(8):
        with at(s*8.05,y,z,tilt,-s*.25,0): rbox('Array', 0,-.24,0, 1.15,.46,.6, 'hull', .04, 1); rbox('Array grille', 0,-.24,.305, 1.05,.38,.02, 'mesh_', .01, 1); rbox('Array horn', 0,-.24,.32, .20,.34,.012, 'cone', 0)
        y -= .47*cos(tilt); z += .47*sin(tilt)*-1*.6; tilt += .075
    for x in (-.4,.4): pipe('Array chain', [(s*8.05+x,8.5,front-.1),(s*8.05+x,H,front-.1)], .02, 'ring', n=5)
    for x in (6.9,8.2): rbox('Bass', s*x,top+.52,front-.62, 1.15,1.02,.8, 'hull', .05, 2); rbox('Bass face', s*x,top+.52,front-.21, 1.03,.9,.02, 'mesh_', .01, 1); plate('Bass rim', [oval(s*x,top+.52,.36,.36,20),oval(s*x,top+.52,.30,.30,20)], .03, 'ring', 0, 1, front-.21); plate('Bass cone', [oval(s*x,top+.52,.30,.30,18)], .01, 'cone', 0, 1, front-.20)

# ---------------------------------------------------------------- behind the last row
piece('rear')
for x, _z, w_, _d, h_ in plan['blocks']:
    zb = plan['blocks'][0][1]
    rbox('Barrier', x,L+.44,zb, w_,.88,.12, 'hull', .03, 2); rbox('Barrier top', x,L+.93,zb, w_+.06,.10,.24, 'hidedark', .045, 3); rbox('Barrier line', x,L+.80,zb+.062, w_-.2,.03,.012, 'cyan', 0); rbox('Barrier line', x,L+.80,zb-.062, w_-.2,.03,.012, 'cyandim', 0)
    for f in (-1,1):
        for j in range(3): rbox('Barrier panel', x+(j-1)*w_/3.1,L+.42,zb+f*.064, w_/3.1-.12,.52,.015, 'panel', .006, 1)

# ---------------------------------------------------------------- the air lock
piece('back')
sheet('Back wall', (X,L,Z), (-2*X,0,0), (0,H-L,0), 'felt', 1.2)
with at(0,L,Z,0,pi,0):
    for s in (-1,1):
        for i in range(3): plate('Back panel', [[(s*(2.4+i*2.1)-.95,.3),(s*(2.4+i*2.1)+.95,.3),(s*(2.4+i*2.1)+.95,3.6),(s*(2.4+i*2.1)-.95,3.6)]], .06, ('hull','hulldark')[i%2], .015, 1); rbox('Back line', s*(2.4+i*2.1),3.75,.05, 1.9,.04,.03, 'cyandim', 0)
        for i in range(2): plate('Round window', [oval(s*(3.4+i*2.6),2.1,.62,.62,24),oval(s*(3.4+i*2.6),2.1,.50,.50,24)], .10, 'panel', .02, 1, .06); plate('Window night', [oval(s*(3.4+i*2.6),2.1,.51,.51,24)], .02, 'space', 0, 1, .065); ball('World', s*(3.4+i*2.6)+.12,1.98,.09, .20, 'cyandim', .20, .02, seg=16, rings=10)
        rbox('Lock leaf', s*.64,1.32,.10, 1.26,2.6,.10, 'hulldark', .02, 1); plate('Leaf rib', [[(s*.10,.25),(s*.75,.25),(s*1.12,.95),(s*1.12,1.75),(s*.75,2.4),(s*.10,2.4)][::s], [(s*.18,.33),(s*.71,.33),(s*1.03,.97),(s*1.03,1.73),(s*.71,2.32),(s*.18,2.32)][::s]], .04, 'panel', .008, 1, .15)
        rbox('Leaf light', s*.02,1.32,.155, .03,2.4,.01, 'cyan', 0)
    pipe('Lock frame', [(-1.45,0,.08),(-1.45,2.35,.08),(-1.1,2.8,.08),(1.1,2.8,.08),(1.45,2.35,.08),(1.45,0,.08)], .16, 'hull', n=8); pipe('Lock line', [(-1.36,0,.22),(-1.36,2.3,.22),(-1.05,2.70,.22),(1.05,2.70,.22),(1.36,2.3,.22),(1.36,0,.22)], .02, 'cyan', n=5)
    rbox('Exit', 0,3.2,.08, .92,.28,.08, 'dark', .015, 1); words('出口', 0,3.2,.125, .20, .012, 'sign', 0)
    rbox('Booth', 0,5.2,.10, 3.4,.8,.2, 'hull', .04, 2)
    for i in (-1,0,1): rbox('Booth window', i*1.0,5.2,.205, .7,.42,.02, 'cyandim', .01, 1)

# ---------------------------------------------------------------- the seat of a pilot
seat_begin('seat', parts)
with at(0,.40,.20,.24,0,0):
    plate('Back', [spline([(-.29,-.04),(.29,-.04),(.33,.30),(.27,.60),(.19,.86),(0,.90),(-.19,.86),(-.27,.60),(-.33,.30)],2)], .13, 'hide', .035, 2, -.10)
    plate('Shell', [spline([(-.31,-.08),(.31,-.08),(.355,.30),(.29,.62),(.20,.90),(0,.94),(-.20,.90),(-.29,.62),(-.355,.30)],2)], .05, 'hull', .012, 1, .03)
    for s in (-1,1): rbox('Wing', s*.27,.26,-.12, .10,.52,.12, 'hideblue', .035, 2)
    rbox('Head rest', 0,.72,-.13, .30,.17,.09, 'hideblue', .035, 2); rbox('Back line', 0,.30,.085, .30,.022,.01, 'cyan', 0)
rbox('Cushion', 0,.42,-.08, .54,.15,.56, 'hide', .05, 2); rbox('Leg rest', 0,.27,-.38, .46,.24,.10, 'hidedark', .035, 1)
rbox('Pedestal', 0,.18,0, .30,.36,.34, 'hulldark', .03, 1); rbox('Foot', 0,.03,0, .50,.06,.50, 'hull', .015, 1); rbox('Under light', 0,.045,.255, .40,.02,.012, 'cyandim', 0)
for s in (-1,1): rbox('Arm', s*.345,.60,-.06, .11,.07,.52, 'hidedark', .025, 1); rbox('Arm post', s*.345,.42,.06, .07,.32,.24, 'hull', .015, 1); lathe('Cup rim', [(.036,.63),(.048,.63),(.048,.645),(.036,.645)], 'ring', 10, x=s*.345, z=-.26, cap=False)

# ---------------------------------------------------------------- light
for x in (-4.6,0,4.6):
    for z in (-4.4,-.6,3.4,7.6): lamp('SPOT', x,H-.3,z, 2600, 'd4e2ff', .2, (x,0,z), spread=1.25)
for s in (-1,1):
    lamp('AREA', s*(X-1.0),3.2,.5, 520, '4aa8ff', .3, (s*X,3.6,.5), h=17); lamp('AREA', s*(X-1.1),4.2,.5, 120, '4aa8ff', .3, (0,1,.5), h=17)
lamp('AREA', 0,H-.5,-1, 420, '9cb8ff', 12, (0,0,-1), h=12)
lamp('AREA', 0,.6,front+.5, 90, '4fc0ff', 15, (0,3,-9.5), h=.3)
lamp('AREA', 0,8.2,sz+1.3, 420, '5cc4ff', 13, (0,0,2), h=.3)
lamp('AREA', 0,sy,sz+.15, 7.2*sw*sh, 'ffffff', sw, (0,sy,0), 'screen', h=sh)
complete('orbit', plan, parts, {'room':1.5,'stage':2.0,'rear':1.5,'back':1.6,'seat':2}, views=[((0,5.4,16),(0,3.4,-4)),((3.5,4.2,4),(-7,3,-5)),((0,3.8,-4.6),(0,2.6,8)),((0,5.4,16),(0,3.4,-4),'screen')])
