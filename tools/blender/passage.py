"""Blender -b --factory-startup --python tools/blender/passage.py
Stone and brick fittings of the vaulted way under the lookout, in metres.
Origin on the sand at mid length, 8.4 m from mouth to mouth along Z. The brick lining and the
walls themselves come from src/passage.js, where they share the texture of the warehouses.
"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
granite, pale, dark, red, deep = 'b7b2ab', 'd2cbc0', '8f8a86', 'a34a37', '8f3f30'
R, SPRING, END = 1.45, 1.95, 4.2


def ring(name, r0, r1, z, depth, n, paints, SPRING=SPRING):
    """Wedge stones round the arch, each a little apart from the next."""
    for i in range(n):
        a,b=pi*(i+.04)/n,pi*(i+.96)/n
        pts=[(r1*cos(a),SPRING+r1*sin(a)),(r1*cos(b),SPRING+r1*sin(b)),(r0*cos(b),SPRING+r0*sin(b)),(r0*cos(a),SPRING+r0*sin(a))]
        extrude(name,pts,z,depth,paints[i%len(paints)])


begin('lookout-passage')
for s in (-1,1):
    with Placed(0,0,0,0 if s>0 else pi):
        # Two rows of wedge stones, a key stone, impost blocks and quoined jambs.
        ring('Voussoir',R-.02,R+.24,END+.04,.16,15,[pale,red])
        ring('Outer ring',R+.26,R+.36,END+.03,.1,27,[deep,red])
        extrude('Key stone',[(.13,SPRING+R-.09),(.2,SPRING+R+.5),(-.2,SPRING+R+.5),(-.13,SPRING+R-.09)],END+.07,.24,granite)
        for t in (-1,1):
            box('Impost',t*(R+.15),SPRING-.06,END+.05,.42,.14,.24,granite)
            for j in range(6):
                w=.36 if j%2 else .25
                box('Quoin',t*(R-.02+w/2),.42+j*.262,END+.04,w,.24,.14,pale if j%2 else granite)
            box('Foot stone',t*(R+.17),.14,END+.06,.42,.28,.24,dark)
            # Iron ring for a boat rope, as on the quay walls.
            box('Ring plate',t*(R+.62),1.15,END+.02,.14,.14,.03,'384455')
            for i in range(10):
                a,b=i*tau/10,(i+1)*tau/10
                beam('Iron ring',(t*(R+.62)+.1*sin(a),1.06+.1*cos(a),END+.05),(t*(R+.62)+.1*sin(b),1.06+.1*cos(b),END+.05),.024,'384455')
        box('Threshold',0,.012,END+.06,2*R,.03,.34,granite)
# Brick ribs carry the vault, each on a pair of flat piers.
for z in (-3.7,-1.3,1.3,3.7):
    n=18
    for i in range(n):
        a,b=pi*i/n,pi*(i+1)/n
        r=R-.045
        with Placed(0,0,0,0): beam('Vault rib',(r*cos(a),SPRING+r*sin(a),z),(r*cos(b),SPRING+r*sin(b),z),.13,red if i%2 else deep)
        for t in (-1,1): beam('Rib edge',(r*cos(a),SPRING+r*sin(a),z+t*.12),(r*cos(b),SPRING+r*sin(b),z+t*.12),.1,deep if i%2 else red)
    for s in (-1,1):
        for j in range(8): box('Rib pier',s*(R-.045),.32+j*.2,z,.1,.18,.36 if j%2 else .3,red if j%2 else deep)
        box('Pier cap',s*(R-.05),SPRING-.02,z,.14,.1,.42,granite)
for s in (-1,1):
    for j in range(14):
        z=-END+.3+j*.6
        box('Kerb',s*(R-.07),.07,z,.14,.14,.585,granite if j%2 else dark)
        box('String course',s*(R-.025),SPRING-.02,z,.05,.07,.585,pale)
        box('Gutter',s*(R-.2),.024,z,.1,.012,.55,'5d5254')
    for z in (-2.5,0,2.5):
        # Ship's lamps in a cage; the bulbs themselves are placed by the game.
        x=s*(R-.03)
        box('Lamp plate',x,1.72,z,.05,.34,.24,'384455')
        box('Lamp hood',x-s*.1,1.89,z,.2,.035,.24,'d4a260')
        box('Lamp foot',x-s*.09,1.55,z,.16,.035,.2,'d4a260')
        for t in (-1,0,1): beam('Cage bar',(x-s*(.17 if t==0 else .13),1.56,z+t*.08),(x-s*(.17 if t==0 else .13),1.88,z+t*.08),.014,'d4a260')
    beam('Conduit',(s*(R-.03),2.02,-3.9),(s*(R-.03),2.02,3.9),.03,'5d5254')
    for z in (-2.5,0,2.5): beam('Conduit drop',(s*(R-.03),2.02,z),(s*(R-.03),1.88,z),.03,'5d5254')
export('lookout-passage',0)

# Recess in the southern wall: an old anchor among plants.
begin('lookout-niche')
box('Bed stone',0,.45,-.22,1.6,.1,.62,granite)
box('Bed front',0,.36,.06,1.72,.22,.1,pale)
ring('Niche arch',.79,1.0,.08,.12,11,[pale,red],1.75)
for s in (-1,1): box('Niche impost',s*.9,1.7,.09,.24,.11,.16,granite)
iron='4a5560'
beam('Shank',(-.12,.62,-.3),(.1,1.86,-.44),.09,iron)
beam('Stock',(-.36,1.66,-.3),(.5,1.56,-.44),.07,'7a4a3a')
flukes=[(-.62,1.02),(-.5,.76),(-.3,.6),(-.12,.55),(.08,.6),(.26,.76),(.36,1.0)]
for a,b in zip(flukes,flukes[1:]): beam('Arms',(*a,-.3),(*b,-.3),.08,iron)
for x,y,d in ((-.64,1.04,1),(.38,1.02,-1)): extrude('Fluke',[(x-.12,y-.1),(x+.1,y-.12),(x-.02*d,y+.16)],-.29,.05,iron)
for i in range(10):
    a,b=i*tau/10,(i+1)*tau/10
    beam('Shackle',(.12+.09*sin(a),1.96+.09*cos(a),-.45),(.12+.09*sin(b),1.96+.09*cos(b),-.45),.026,iron)
for j in range(4):
    for i in range(12):
        a,b=i*tau/12,(i+1)*tau/12
        r=.2-.012*j
        beam('Rope coil',(.52+r*sin(a),.53+.045*j,-.16+r*.8*cos(a)),(.52+r*sin(b),.53+.045*j,-.16+r*.8*cos(b)),.05,'d4ae7c' if (i+j)%2 else 'c09a68')
for i in range(9):
    x=-.7+.155*i
    if .2<x<.75: continue
    turn('Coast plant',[(0,.09),(.1,.14),(.24,.1),(.33,.02)],['4c7d4c','86a653','5f8f5a'][i%3],x,.5,-.05+.07*((i*2)%3),6)
    if i%2==0: turn('Bloom',[(0,.02),(.03,.05),(.06,.015)],['ffd36b','ff8a70'][i//2%2],x+.03,.8,.02,5)
export('lookout-niche',4)
save('passage')
