"""Street faces of the two shops in the underground hall, after the original
basement: Nanashi (violet noren, stepping stones, paper lantern) and BAR774
(black arched door under a violet neon). References in SHOP_REFERENCES.md.
z=0 is the hall wall, the hall is on +Z.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/basement.py
"""
from pathlib import Path
from random import Random
exec((Path(__file__).parent/'shopkit.py').read_text(encoding='utf-8'))
rnd = Random(774)
W,H,F=3.05,5.26,.28


def courses(cols,free):
    """Raised bricks in running bond, left out where free(x,y) says so."""
    for j in range(25):
        for i in range(-6,7):
            x=i*.5+(j%2)*.25;y=.13+j*.21
            if abs(x)<W-.24 and free(x,y) and rnd.random()<.62:box('Brick',x,y,F+.008,.47,.18,.03,rnd.choice(cols))


# Nanashi: a lattice door of yellow bamboo, two violet cloths, a white gravel bed.
begin('Nanashi')
brick=('7d4741','6a3834','874f45');bamboo,bamboo2,violet='c2a83e','8f7a2a','34106b'
holes=[(-.96,.96,0,2.5),(-2.62,-1.42,.95,2.25),(1.42,2.62,.95,2.25)]
wall(-W,W,0,H,0,F,'733f3a',holes)
courses(brick,lambda x,y:all(x+.25<a or x-.25>b or y+.1<c or y-.1>d+.12 for a,b,c,d in holes) and not(abs(x)<1.95 and 2.85<y<3.95))
for a,b,c,d in holes:block('Room',a,b,c,d,.01,.04,'glow_ffe2a6')
for s in (-1,1):
    beam('Bamboo post',(s*.99,0,F+.02),(s*.99,2.62,F+.02),.1,bamboo)
    for y in (.5,1.1,1.7,2.3):box('Node',s*.99,y,F+.02,.125,.03,.125,bamboo2)
    for i in (0,1,2):box('Shoji frame',s*(.03+.445*i),1.24,.2,.055,2.4,.06,bamboo)
    for y in (.05,.62,1.2,1.78,2.44):box('Shoji rail',s*.475,y,.2,.93,.055,.05,bamboo)
    box('Door panel',s*.475,.33,.18,.86,.5,.03,'8a5a34');box('Pull',s*.13,1.0,.245,.05,.24,.03,dark)
    x=s*2.02;glaze(x-.6,x+.6,.95,2.25,1,1,'6b4128',.22)
    for i in range(1,8):box('Lattice',x-.6+i*.15,1.6,.24,.04,1.24,.045,'6b4128')
    box('Sill',x,.9,.36,1.36,.09,.26,'5a3522')
box('Lintel',0,2.56,F+.01,2.1,.12,.12,bamboo)
beam('Noren pole',(-1.42,2.66,.56),(1.42,2.66,.56),.075,bamboo)
for s in (-1,1):
    box('Pole hook',s*1.12,2.67,.42,.05,.06,.3,bamboo2);box('Pole end',s*1.42,2.66,.56,.05,.1,.1,bamboo2)
    box('Noren',s*.475,2.24,.56,.92,.74,.028,violet)
    for i in (-1,0,1):box('Loop',s*.475+i*.33,2.65,.56,.09,.13,.1,violet)
# Name board under a shallow shingled hood, lit from above.
box('Name board',0,3.36,.36,3.5,.72,.09,'4c2d1e')
for y in (3.0,3.72):box('Board edge',0,y,.38,3.6,.06,.13,bamboo2)
side('Hood',[(F,3.98),(.86,3.8),(.86,3.75),(F,3.9)],-1.92,1.92,'5b3a26')
for i in range(17):x=-1.84+i*.23;beam('Hood lath',(x,3.99,F),(x,3.815,.86),.045,'7a5033')
for s in (-1,1):beam('Hood strut',(s*1.8,3.5,F),(s*1.8,3.78,.76),.07,'5b3a26')
box('Hood light',0,3.75,.6,3.1,.035,.06,'glow_fff0c4')
# Gravel bed with two stepping stones.
box('Bed edge',0,.03,.93,1.98,.06,1.26,'cfcabd')
for i in range(9):
    for j in range(6):
        x=-.86+i*.215+(j%2)*.05;z=.42+j*.2
        dome('Pebble',x,.05,z,.115,.05,('f4f2ea','e2e0d8','ffffff')[(i*2+j)%3],6,2)
for x,z in ((-.24,.72),(.26,1.16)):
    plan('Stepping stone',[(x+.36*cos(a*tau/9)*(1+.1*sin(a*2.3)),z+.2*sin(a*tau/9)) for a in range(9)],.05,.115,'8c8f92')
# Paper lantern standing by the door.
ax,az=1.72,.98
box('Lantern paper',ax,.72,az,.6,1.12,.6,'glow_fff0cc')
for s in (-1,1):
    for t in (-1,1):box('Lantern post',ax+s*.31,.7,az+t*.31,.065,1.4,.065,bamboo)
for y in (.13,1.3):
    for s in (-1,1):box('Lantern rail',ax+s*.31,y,az,.06,.07,.62,bamboo);box('Lantern rail',ax,y,az+s*.31,.62,.07,.06,bamboo)
box('Lantern top',ax,1.41,az,.74,.05,.74,bamboo2)
# Straw-wrapped sake casks.
for x,y in ((-2.42,0),(-1.7,0),(-2.06,.62)):
    post('Cask',x,y,y+.6,.72,.3,'eadfb8',14,.33);post('Cask lid',x,y+.6,y+.62,.72,.28,'c79a5c',14)
    for q in (.12,.48):post('Rope',x,y+q,y+q+.06,.72,.335,'a88748',14)
    front('Cask crest',oval(x,y+.31,.17,n=12),1.02,1.055,'b83a34')
finish('nanashi')

# BAR774: wine-dark brick, an arched steel door and violet neon.
begin('Bar 774')
neon,lamp='glow_a78bff','glow_7fe6ff';wine=('4b2a35','3f222d','58333c')
r,spring=.8,1.72
holes=[(-1.0,1.0,0,2.72),(-2.55,-1.5,1.0,2.35)]
wall(-W,W,0,H,0,F,'45262f',holes)
courses(wine,lambda x,y:all(x+.25<a or x-.25>b or y+.1<c or y-.1>d+.1 for a,b,c,d in holes) and not(abs(x)<1.6 and 2.85<y<3.95) and not(1.35<x<2.75 and 1.0<y<2.6))
for s in (-1,1):front('Spandrel',[(s*1.0,0),(s*1.0,2.72),(0,2.72)]+[(s*r*sin(a*half/8),spring+r*cos(a*half/8)) for a in range(9)]+[(s*r,0)],.05,F,'45262f')
for i in range(13):
    a,b=pi*i/13+.012,pi*(i+1)/13-.012
    front('Voussoir',[(q*cos(t),spring+q*sin(t)) for q,t in ((r,a),(r+.24,a),(r+.24,b),(r,b))],.1,F+.05,('8a4d4b','70393c')[i%2])
for s in (-1,1):
    for j in range(8):box('Quoin',s*(r+.12),.11+j*.215,.19,.24,.19,.28,('70393c','8a4d4b')[j%2])
front('Door',archway(0,0,spring,r-.01),.03,.1,'17161c')
for x in (-.4,0,.4):box('Door seam',x,1.14,.103,.02,2.2,.012,'2f2d38')
for y in (.34,1.06):
    box('Door strap',0,y,.11,1.52,.09,.03,'2f2d38')
    for i in range(7):post('Rivet',-.66+i*.22,y-.015,y+.015,.125,.02,steel,6)
ring('Porthole',0,1.76,.2,.29,.09,.15,'8d93a8',16);front('Porthole glass',oval(0,1.76,.21,n=16),.09,.115,neon)
box('Lever plate',-.58,1.22,.12,.09,.28,.03,'8f8f3a');beam('Lever',(-.6,1.24,.17),(-.3,1.27,.17),.06,'glow_d8e23c')
box('Step',0,.035,.62,2.3,.07,.72,'2b2833');box('Step light',0,.035,.985,2.2,.035,.02,lamp)
# Neon plate with rounded ends.
def pill(w,h,n=7):return [(s*(w-h)+h*sin(a)*s,3.42+h*cos(a)*s) for s in (1,-1) for a in [pi*i/n for i in range(n+1)]]
front('Neon plate',pill(1.42,.4),F+.05,F+.13,'3a2c78')
for w,h,c in ((1.42,.4,neon),(1.31,.3,'glow_6e5be0')):
    p=pill(w,h)
    for a,b in zip(p,p[1:]+p[:1]):beam('Neon tube',(*a,F+.16),(*b,F+.16),.035,c)
for s in (-1,1):box('Plate arm',s*1.0,3.42,F+.03,.12,.12,.08,'22202a')
# Glass bricks, backlit, and a neon cocktail glass.
for i in range(4):
    for j in range(5):box('Glass brick',-2.42+i*.263,1.135+j*.27,.13,.235,.24,.1,('glow_5b4bb8','glow_7a5fd8','glow_4a6fc4')[(i*2+j)%3])
glaze(-2.55,-1.5,1.0,2.35,1,1,'22202a',.22);block('Room',-2.55,-1.5,1.0,2.35,.01,.04,'22202a')
cx,cy=2.05,1.82
for a,b,c in (((-.42,.42),(.42,.42),lamp),((-.42,.42),(0,-.1),lamp),((.42,.42),(0,-.1),lamp),((0,-.1),(0,-.58),lamp),((-.24,-.58),(.24,-.58),lamp),((-.29,.26),(.29,.26),'glow_ff6fae'),((.02,.1),(.36,.68),'glow_ffd45a')):
    beam('Neon glass',(cx+a[0],cy+a[1],F+.09),(cx+b[0],cy+b[1],F+.09),.04,c)
ring('Neon olive',cx+.1,cy+.24,.05,.09,F+.08,F+.13,'glow_9be36a',8)
box('Neon board',cx,cy+.03,F+.04,1.16,1.62,.05,'22202a')
# Cask table with bottles and glasses.
post('Barrel',-2.05,0,.45,.82,.3,'7a4a2c',14,.36);post('Barrel',-2.05,.45,.9,.82,.36,'7a4a2c',14,.3)
for y in (.1,.42,.76):post('Barrel hoop',-2.05,y,y+.06,.82,.33+.035*(y==.42),'3b3942',14)
post('Table top',-2.05,.9,.96,.82,.42,'4a2c1c',16)
goods('bottle',-2.24,-1.98,.96,.74,2,['2f6b4a','8a3b2a'])
for x,z in ((-1.86,.88),(-2.1,1.02)):post('Glass foot',x,.96,.98,z,.05,'c9d6e4',8);post('Glass stem',x,.98,1.07,z,.012,'c9d6e4',5);post('Glass bowl',x,1.07,1.18,z,.03,'glow_ff9ac0',8,.06)
finish('bar774')
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'basement.blend'),compress=True)
