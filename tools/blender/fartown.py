"""The town on the far side of the sea, seen from the lighthouse: green hills, houses up the
slope, towers by the water, a harbour with red cranes and a long white bridge. One mesh, looked
at from two hundred metres: shapes are large and plain, and every lit window is a surface of its
own (finish 1), so that the game can light it at night.
x runs along the shore, y up, z towards the sea; the waterline is y=0. Run:
blender -b --factory-startup --python tools/blender/fartown.py"""
from pathlib import Path
import random
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.clear()
finishes.update({n: (c,0,.8,g) for n,c,g in (
    ('hill','5f8a62',0), ('hillfar','6f93a0',0), ('wood','4c7757',0), ('quay','a9a59d',0), ('green','6f9a5e',0), ('sand','e2d2ac',0),
    ('white','f3eee2',0), ('cream','e6d6b8',0), ('stone','c9c4bb',0), ('blue','9fb8c9',0), ('glass','7fa3b8',0), ('brick','b5745c',0), ('slate','65707c',0),
    ('tile','a8563f',0), ('tileblue','587086',0), ('tilegreen','5d8277',0), ('red','cf4b3a',0), ('steel','dfe5e8',0), ('dark','4d5560',0),
    ('warm','ffd08a',1), ('gold','ffb65c',1), ('cool','dcecff',1), ('teal','8ff0e0',1), ('pinklight','ff9ac0',1))})
R = random.Random(41)
walls = ('white','cream','stone','blue','brick'); roofs = ('tile','tile','tileblue','tilegreen','slate')
lights = ('warm','warm','warm','gold','cool')


def box(name, x, y, z, w, h, d, mat, turn=0):
    """x and z of the middle, y of the foot; no underside."""
    a, b = w/2, d/2
    with at(x,y,z,0,turn,0):
        mesh(name, [(-a,0,-b),(a,0,-b),(a,0,b),(-a,0,b),(-a,h,-b),(a,h,-b),(a,h,b),(-a,h,b)], [(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)], mat, .3)


panes = {}
def pane(x, y, z, w, h, mat):
    """A lit window that looks out to sea; all of one colour become one piece at the end."""
    v, f = panes.setdefault(mat, ([],[])); n = len(v)
    v += [(x-w/2,y-h/2,z),(x+w/2,y-h/2,z),(x+w/2,y+h/2,z),(x-w/2,y+h/2,z)]; f.append((n,n+1,n+2,n+3))


slope = ((0,0),(.18,.36),(.42,.74),(.72,1),(1.2,.62),(1.7,0)) # how far back, how high
hills = []
def ground(x, z):
    """How high the slope stands there: whatever is built on it asks first."""
    best = .8
    for x0,x1,z0,depth,lift,base in hills:
        t = (x-x0)/(x1-x0); a = (z0-z)/depth
        if not (0<t<1 and 0<a<1.7): continue
        p = slope
        for (a0,b0),(a1,b1) in zip(p,p[1:]):
            if a0<=a<=a1: best = max(best, base+lift(t)*(b0+(b1-b0)*(a-a0)/(a1-a0)))
    return best
def ridge(name, x0, x1, z, depth, height, mat, seed, n=26, base=-1):
    """A hill as a strip of slopes: foot by the town, crest, and down behind."""
    r = random.Random(seed); v, f = [], []
    k = [r.uniform(0,6) for _ in range(4)]
    rise = lambda t: height*(.62+.22*sin(t*5.2+k[0])+.12*sin(t*11+k[1])+.05*sin(t*23+k[2]))*min(1,t*5,(1-t)*5)**.7
    hills.append((x0,x1,z,depth,rise,base))
    for i in range(n+1):
        t = i/n; x = x0+(x1-x0)*t; lift = rise(t)
        for a, b in slope:
            v.append((x+r.uniform(-.8,.8), base+lift*b+(r.uniform(-.5,.5) if b else 0), z-depth*a))
    for i in range(n):
        for j in range(5): f.append((i*6+j,i*6+6+j,i*6+7+j,i*6+1+j))
    mesh(name, v, f, mat, .7)


begin('Far town')
# The hills. The farther ridge is paler, as in the haze.
ridge('Far ridge', -96,92,-44,26,27,'hillfar',7)
ridge('Hill', -84,64,-14.5,24,18.5,'hill',12)
ridge('Low hill', 40,100,-13,16,8.5,'wood',5,14)
# Level ground with a stone quay, a beach at the eastern end.
box('Ground', -8,-.9,-12,132,1.7,22,'green')
box('Quay', -14,-.9,.4,104,1.9,4.2,'quay')
with at(47,-.5,1.5): mesh('Beach', [(-11,.9,-5),(-11,.0,2.4),(12,0,3.4),(15,.9,-5)], [(0,1,2,3)], 'sand')

# Towers by the harbour: a cluster that rises towards its middle.
def tower(x, z, w, d, h, wall, kind):
    box('Tower', x,.8,z, w,h,d, wall)
    top = .8+h; front = z+d/2+.05
    if kind == 0: box('Crown', x,top,z, w*.6,1.1,d*.6, 'slate')
    elif kind == 1:
        box('Step', x-w*.12,top,z, w*.62,2.4,d*.7, wall); box('Mast', x-w*.12,top+2.4,z, .22,3.2,.22, 'dark')
    elif kind == 2: box('Cap', x,top,z, w+.5,.5,d+.5, 'steel')
    else:
        a,b=w/2,d/2
        with at(x,top,z): mesh('Slant', [(-a,0,-b),(a,0,-b),(a,0,b),(-a,0,b),(-a,2.6,-b),(-a,2.6,b)], [(0,4,1),(3,2,5),(4,5,2,1),(0,3,5,4)], 'glass', .3)
    rows, cols = int(h/1.45), max(2,int(w/1.05))
    for i in range(rows):
        for j in range(cols):
            if R.random() < .68: pane(x+(j+.5-cols/2)*w/cols, 1.75+i*1.45, front, .58,.72, R.choice(lights))
for i,(x,w,h) in enumerate(((-39,4.2,10),(-34,4.6,15),(-28.6,4,12.5),(-23.5,5,20),(-17.6,4.4,25.5),(-12.4,4.2,18),(-7,5.2,22.5),(-1.2,4.4,14.5),(4,4.8,17.5),(9.7,4.2,11),(-31.2,4,18.5),(-14.8,4,16),(1.6,4,12))):
    tower(x, -5.2-(i*2.7%4.2)-(4 if i>9 else 0), w, 3.8+i%3*.5, h, ('glass','white','stone','blue','cream')[i%5], i%4)

# A look-out tower with a round deck, lit teal.
with at(-45.5,.8,-3):
    lathe('Lookout', [(0,0),(1.25,0),(.62,3),(.5,14.4),(1.9,15.6),(2.1,16),(2.1,17.2),(1.5,17.9),(.3,18.4),(.12,22.6),(0,22.6)], 'steel', 10)
    lathe('Lookout light', [(2.12,16.1),(2.14,16.15),(2.14,17.0),(2.12,17.05)], 'teal', 10, cap=False)

# Low buildings behind the quay, sheds with rounded lamps before them.
for i in range(26):
    x = -62+i*4.05; h = R.uniform(2.6,5.2); w = R.uniform(2.9,3.8)
    box('Block', x,.8,-1.9-R.uniform(0,1.6), w,h,3, R.choice(walls))
    for a in range(int(w/1.1)):
        for b in range(int(h/1.4)):
            if R.random()<.72: pane(x+(a+.5-int(w/1.1)/2)*1.1, 1.75+b*1.35, -.32, .62,.74, R.choice(lights))
# Houses up the slope: a box with a roof each, rows that follow the hill.
def house(x, y, z, s, wall, roof):
    a, b, h = 1.25*s, 1.05*s, 1.5*s
    box('House', x,y-1.6,z, 2*a,h+1.6,2*b, wall)
    with at(x,y+h,z): mesh('Roof', [(-a-.2,0,-b-.2),(a+.2,0,-b-.2),(a+.2,0,b+.2),(-a-.2,0,b+.2),(-a-.2,1.05*s,0),(a+.2,1.05*s,0)], [(0,4,5,1),(3,2,5,4),(0,3,4),(1,5,2)], roof, .3)
    for j in (-1,1):
        if R.random()<.7: pane(x+j*.55*s, y+.75*s, z+b+.05, .5*s,.55*s, R.choice(('warm','warm','gold')))
for row in range(5):
    for i in range(20):
        x = -74+i*6.7+R.uniform(-1.5,1.5)+row*1.3
        if R.random()<.14 or x>46: continue
        z = -17.8-row*2.9+R.uniform(-.5,.5)
        if row and ground(x,z)<1.4: continue
        house(x, ground(x,z+1)+.45, z, R.uniform(.85,1.2), R.choice(walls), R.choice(roofs))
# The street lamps on the slope, for src/far-town-plan.js.
lamps = [(-70+i*3.1+1.7*sin(i*7), -15.6-i%5*2.9) for i in range(36)]
print('LAMPS', [[round(x,1),round(ground(x,z)+1.7,1),round(z+.6,1)] for x,z in lamps if ground(x,z)>1.4 and x<50])
# A church with a pointed tower on the slope.
with at(23,ground(23,-17)+.4,-18.2):
    box('Church', 0,-2,0, 3,5,5,'white'); box('Belfry', 0,3,1.6, 1.5,4,1.5,'white')
    mesh('Spire', [(-.95,7,.65),(.95,7,.65),(.95,7,2.55),(-.95,7,2.55),(0,11.4,1.6)], [(0,1,4),(1,2,4),(2,3,4),(3,0,4)], 'tilegreen', .2)
    mesh('Nave roof', [(-1.8,3,-2.7),(1.8,3,-2.7),(1.8,3,2.7),(-1.8,3,2.7),(0,5,-2.7),(0,5,2.7)], [(0,4,5,3),(1,2,5,4),(0,1,4),(3,5,2)], 'tilegreen', .2)
    pane(23,ground(23,-17)+5.8,-15.78,.7,1.4,'gold')
# Woods between the houses.
for i in range(46):
    x = -70+i*2.7+R.uniform(-1.4,1.4); z = -16.4-R.randrange(5)*2.9
    if x>62 or abs(x-23)<3: continue
    with at(x, ground(x,z)-.35, z): lathe('Tree', [(0,3.1),(.75,2.4),(1.05,1.3),(.7,.3),(0,0)][::-1], 'wood', 6)

# The harbour: a pier with three red gantry cranes and boxes, and a white ship alongside.
box('Pier', -68,-.9,5, 26,1.9,9, 'quay')
for i,x in enumerate((-77,-69.5,-62)):
    for s in (-1,1):
        for z in (3.2,6.8): box('Crane leg', x+s*1.5,1,z, .42,7.6,.42, 'red')
    box('Crane beam', x,8.5,5.6, 1.5,.8,13, 'red'); box('Crane head', x,9.3,3, .5,4.2,.5, 'red'); box('Crane cab', x,7.5,7.6, 1.2,1,1.2, 'white')
    pipe('Crane stay', [(x,13.3,3),(x,9.3,11.6)], .13, 'red', n=4); pane(x,8.0,8.3,.8,.5,'cool')
for i in range(18): box('Container', -79+i%9*2.7,1+(i//9)*1.05,1.6, 2.4,1,1.1, R.choice(('red','tileblue','tilegreen','brick','cream')))
with at(-31,-.4,6.4):
    box('Boot', -.6,-.1,0, 17.6,.75,2.7,'tileblue'); mesh('Hull', [(-9,0,-1.3),(8,0,-1.3),(8,0,1.3),(-9,0,1.3),(-9.6,2.2,-1.7),(10.8,2.6,0),(8.4,2.2,-1.7),(8.4,2.2,1.7),(-9.6,2.2,1.7)], [(0,1,6,4),(3,8,7,2),(1,5,6),(2,7,5),(1,2,5),(0,4,8,3),(4,6,5,7,8)], 'white', .3)
    box('Deck', -1.4,2.2,0, 14,1.3,2.6,'white'); box('Deck', -2,3.5,0, 11,1.2,2.2,'white'); box('Funnel', -4.6,4.7,0, 1.5,1.8,1.1,'tileblue')
    for j in range(12): pane(-38.6+j*1.12,2.55,7.76,.6,.46,'warm')
    for j in range(9): pane(-37.8+j*1.12,3.75,7.56,.6,.46,'warm')

# The long bridge from the eastern beach to the cape: two white towers and hung cables.
y0, x0, x1, t0, t1, high = 5.6, 47, 128, 65, 110, 19
box('Bridge deck', (x0+x1)/2,y0,2.6, x1-x0,.55,2.6,'steel')
for t in (t0,t1):
    for s in (-1,1): box('Bridge tower', t,-1,2.6+s*1.2, .95,high+1,.7,'steel')
    for y in (9.6,13.6,high-.8): box('Cross beam', t,y,2.6, .7,.7,2.4,'steel')
    box('Foot', t,-1,2.6, 3.4,1.9,4.6,'stone')
for x in (x0-1,x1+1): box('Anchorage', x,-1,2.6, 3.4,y0+1.2,3.6,'stone')
def sag(x):
    if x<t0: return y0+.5+(high-y0-.5)*((x-x0)/(t0-x0))**1.35
    if x>t1: return y0+.5+(high-y0-.5)*((x1-x)/(x1-t1))**1.35
    u=(x-(t0+t1)/2)/((t1-t0)/2); return y0+1.5+(high-y0-1.5)*u*u
for s in (-1,1):
    xs=[x0+(x1-x0)*i/30 for i in range(31)]
    pipe('Cable', [(x,sag(x),2.6+s*1.2) for x in xs], .16, 'steel', n=4)
for i in range(1,36):
    x=x0+(x1-x0)*i/36
    if sag(x)-y0>.9: box('Hanger', x,y0+.4,3.8, .09,sag(x)-y0-.4,.09,'steel')
# The cape at the far end.
ridge('Cape', 118,158,8,17,11,'hill',9,12)
for mat,(v,f) in panes.items(): mesh('Lit '+mat, v, f, mat)

bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active = group.objects[0]
for o in group.objects: o.select_set(True)
bpy.ops.object.join()
o = bpy.context.view_layer.objects.active; o.name = 'Far town'
o.data.calc_loop_triangles(); print('triangles', len(o.data.loop_triangles))
bpy.ops.export_scene.gltf(filepath=str(assets/'far-town.glb'), export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_texcoords=False)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'far-town.blend'), compress=True)
