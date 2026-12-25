"""ボーナスタイム of the medal pusher: the rail with seven bells below the map and the large
ring. Heights and edges are those of src/pusher.js. The bells hang flat against the wall:
the paw with its ring runs past in front of them. Run:
blender -b --factory-startup --python tools/blender/bells.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'bellgold': ('ffc22e',.25,.30,.42), 'bellband': ('ffe7a0',.2,.30,.42), 'bellslit': ('2a1210',0,.6,0), 'railgold': ('d9a440',1,.28,0),
    'neongreen': ('10c832',0,.5,1), 'milk': ('f6f1e6',0,.4,0), 'coral': ('f2695c',0,.42,0), 'butter': ('ffd25e',0,.42,0),
})
def ring3(points, r, mat, n=8): pipe('Tube', points, r, mat, True, n)
def oval3(a, b, y=0, z=0, n=36): return [(a*cos(tau*i/n), y, z+b*sin(tau*i/n)) for i in range(n)]

# the rail, its middle at 0; the bells hang every .15
begin('pusher-rail')
pipe('Rail', [(-.545,0,0),(.545,0,0)], .0055, 'railgold', n=10)
for s in (-1,1): ball('Rail end', s*.548, 0, 0, .012, 'railgold', rz=.010, seg=14, rings=10)
for i in range(8): rbox('Rail foot', -.525+i*.15, 0, -.006, .012, .018, .010, 'railgold', .002)
pack('pusher-rail')

# one bell, hanging from 0
begin('pusher-bell')
ring3([(.0085*cos(tau*i/20), -.004+.0085*sin(tau*i/20), 0) for i in range(20)], .0026, 'bellband', 8)
ball('Cap', 0, -.0165, 0, .0095, 'bellband', ry=.006, rz=.006, seg=16, rings=8)
ball('Body', 0, -.0425, 0, .0290, 'bellgold', ry=.0270, rz=.0100, seg=32, rings=20)
for y in (-.0385,-.0445): ring3(oval3(.0290, .0102, y), .0016, 'bellband', 6)
rbox('Slit', 0, -.0575, .0078, .0042, .0150, .0050, 'bellslit', .0015, 2)
ball('Slit end', 0, -.0500, .0090, .0046, 'bellslit', rz=.0024, seg=14, rings=8)
pack('pusher-bell')

# the ring of the bonus: twice as wide, held by a larger paw
begin('pusher-ring')
ring3(oval3(.147, .058, n=48), .0105, 'neongreen', 10)
for s in (-1,1):
    pipe('Ring arm', spline([(s*.100,0,-.044),(s*.080,.012,-.078),(0,.022,-.094)],6,False), .0065, 'railgold', n=8)
    ball('Ring stud', s*.147, .004, 0, .017, 'butter', seg=16, rings=10)
with at(0,.036,-.062,-.25):
    for l in paw_loops(0,.034,.080,0,2,10): cushion('Ring paw', l, 0, .015, 'milk', 3)
    for l in paw_loops(0,.034,.050,0,2,10): cushion('Ring paw in', l, .012, .006, 'coral', 2)
pack('pusher-ring')
save('pusher-bonus')
