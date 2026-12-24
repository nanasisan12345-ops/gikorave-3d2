"""Shogi set for the shrine precinct: a thick legged board, a piece stand, a long tray for
narrow screens and one piece, one unit wide, long and thick, scaled for each kind in src/shogi-view.js.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/shogi.py"""
from pathlib import Path
from random import Random
exec((Path(__file__).parent/'garden.py').read_text(encoding='utf-8'))
dice=Random(81)
kaya,kaya2,kaya3,edge='glow_e3bd6e','glow_dcb464','glow_d3a857','glow_efd08a'
side,side2,side3='glow_c2934a','glow_b58540','glow_a87836'
ink='glow_1d1610'
W,D,TOP,BASE=.80,.87,.526,.185          # 1.1 to 1.2, as a full-size board is cut
CW,CD=.0835,.0915


def flat(name,x0,z0,x1,z1,y,paint):
    return part(name,[(x0,y,z0),(x0,y,z1),(x1,y,z1),(x1,y,z0)],[(0,1,2,3)],paint)


def slab_block(name,w,d,y0,y1,top,flank,b=.008):
    """Block whose upper edge is planed off; the top is left open for its own grain."""
    v=[(i*w/2,y,k*d/2) for y in (y0,y1-b) for i,k in ((-1,1),(1,1),(1,-1),(-1,-1))]
    v+=[(i*(w/2-b),y1,k*(d/2-b)) for i,k in ((-1,1),(1,1),(1,-1),(-1,-1))]
    part(name+' flank',v,[(k,(k+1)%4,4+(k+1)%4,4+k) for k in range(4)]+[(3,2,1,0)],flank)
    part(name+' edge',v,[(4+k,4+(k+1)%4,8+(k+1)%4,8+k) for k in range(4)],edge)
    part(name+' top',v,[(8,9,10,11)],top)


begin('Shogi board')
slab_block('Board',W,D,BASE,TOP,kaya,side)
# Straight grain runs from player to player and shows as rings at the ends.
x=-W/2+.02
while x<W/2-.03:
    w=.004+.007*dice.random()
    c=(kaya2,kaya3,kaya2)[dice.randrange(3)]
    flat('Grain',x,-D/2+.009,x+w,D/2-.009,TOP+.002,c)
    for s in (-1,1):box('End grain',x+w/2,(BASE+TOP)/2-.004,s*D/2,w,TOP-BASE-.02,.002,(side2,side3)[dice.randrange(2)])
    x+=w+.012+.03*dice.random()
for s in (-1,1):
    for i in range(6):box('Side grain',s*W/2,BASE+.035+i*.047+.012*dice.random(),0,.002,.005+.004*dice.random(),D-.02,(side2,side3)[i%2])
for i in range(10):
    t=.005 if i in (0,9) else .004
    flat('File',(i-4.5)*CW-t/2,-4.5*CD-.0022,(i-4.5)*CW+t/2,4.5*CD+.0022,TOP+.004,ink)
    flat('Rank',-4.5*CW-.0022,(i-4.5)*CD-t/2,4.5*CW+.0022,(i-4.5)*CD+t/2,TOP+.004,ink)
for i in (-1.5,1.5):
    for k in (-1.5,1.5):
        n=12;part('Star',[(i*CW+.0062*cos(j*tau/n),TOP+.005,k*CD+.0062*sin(j*tau/n)) for j in range(n)],[tuple(reversed(range(n)))],ink)
# Legs turned like a gardenia fruit: eight ribs, narrow at foot and collar.
for i in (-1,1):
    for k in (-1,1):
        rings=[(0,.036),(.012,.05),(.05,.074),(.10,.082),(.145,.066),(.168,.044),(.19,.05)];n=16
        v=[((r*(1 if j%2 else .86))*cos(j*tau/n)+i*.285,y,(r*(1 if j%2 else .86))*sin(j*tau/n)+k*.32) for y,r in rings for j in range(n)]
        f=[(q*n+j,(q+1)*n+j,(q+1)*n+(j+1)%n,q*n+(j+1)%n) for q in range(len(rings)-1) for j in range(n)]
        part('Leg light',v,[a for m,a in enumerate(f) if m%2],side);part('Leg dark',v,[a for m,a in enumerate(f) if not m%2],side3)
export('shrine-ban',0)

mul,mul2,mul3='glow_a86f3d','glow_8a5730','glow_c0854c'
begin('Piece stand')
slab_block('Stand',.29,.37,.478,.505,mul,mul2,.006)
for i in range(7):flat('Stand grain',-.13+i*.038,-.178,-.124+i*.038+.004*(i%3),.178,.507,(mul3,mul2)[i%2])
turn('Stand post',[(.06,.055),(.1,.036),(.26,.030),(.40,.036),(.44,.062),(.479,.075)],mul2,n=10)
slab_block('Stand foot',.22,.27,0,.062,mul,mul2,.014)
export('shrine-komadai',2)

begin('Long tray')
slab_block('Tray',.80,.155,.470,.497,mul,mul2,.006)
for i in range(5):flat('Tray grain',-.39,-.064+i*.029,.39,-.060+i*.029+.003*(i%2),.499,(mul3,mul2)[i%2])
for k in (-1,1):box('Tray lip',0,.4985,k*.0745,.80,.012,.006,mul2)
for i in (-1,1):box('Tray lip',i*.397,.4985,0,.006,.012,.155,mul2)
export('shrine-tray',4)

# Five-sided wedge pointing to -Z: thick at the foot, thin at the tip.
begin('Piece')
P=[(-.5,.5),(.5,.5),(.415,-.30),(0,-.5),(-.415,-.30)]
def rise(z):return 1-.42*(.5-z)
C=.035
inner=[(-.5+C*1.1,.5-C),(.5-C*1.1,.5-C),(.415-C*1.0,-.30+C*.35),(0,-.5+C*1.25),(-.415+C*1.0,-.30+C*.35)]
v=[(a,0,b) for a,b in P]+[(a,rise(b)-.14,b) for a,b in P]+[(a,rise(b),b) for a,b in inner]
walls=[(k,(k+1)%5,5+(k+1)%5,5+k) for k in range(5)];rims=[(5+k,5+(k+1)%5,10+(k+1)%5,10+k) for k in range(5)]
part('Foot face',v,[walls[0]],'glow_d9ab5e');part('Right face',v,[walls[1]],'glow_b98a45');part('Left face',v,[walls[4]],'glow_c99a50')
part('Tip faces',v,[walls[2],walls[3]],'glow_a97b3a');part('Lit rim',v,[rims[0],rims[4]],'glow_fff0c4');part('Rim',v,[rims[1],rims[2],rims[3]],'glow_e2b96d')
part('Upper face',v,[(10,11,12,13,14)],'glow_f6d798');part('Under face',v,[(4,3,2,1,0)],'glow_c99a50')
export('shrine-koma',6)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'shogi.blend'),compress=True)
