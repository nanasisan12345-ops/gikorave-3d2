"""The moving and the edible things of もなちゃと: a glossy speech bubble that the game tints and
floats through the room, and the wagon behind the input-box counter with the four drinks and
the four cakes of the menu (src/mona-menu.js). Run:
blender -b --factory-startup --python tools/blender/monatalk.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'balloon': ('ffffff',0,.20,.35), 'frost': ('f5f7fa',0,.30,0), 'ink': ('26262a',0,.45,0), 'steel': ('cfd5db',1,.22,0), 'tyre': ('2a2a2e',0,.7,0),
    'china': ('fbf8f1',0,.18,0), 'glass': ('dcecf4',0,.06,0), 'cream': ('fff8ea',0,.55,0), 'sponge': ('f0c578',0,.8,0), 'crust': ('c98a3f',0,.7,0), 'cherry': ('d81f38',0,.10,0),
    'melon': ('3fd07a',0,.12,.35), 'crimson': ('ea2f3c',0,.12,.35), 'lemon': ('ffdf3a',0,.12,.35), 'grape': ('8f5be8',0,.12,.35), 'straw': ('ffffff',0,.6,0),
    'r0': ('f0525e',0,.6,0), 'r1': ('f99a3e',0,.6,0), 'r2': ('ffdf52',0,.6,0), 'r3': ('55c46c',0,.6,0), 'r4': ('4f8df0',0,.6,0), 'r5': ('a262e6',0,.6,0),
    'pinkcream': ('ff9cc8',0,.45,0), 'cheese': ('fff0bd',0,.5,0), 'yellow': ('ffe23c',0,.3,.35), 'mintleaf': ('4db04a',0,.55,0),
})


def save(name):
    """One file for the game, and the scene to go on working in."""
    global group
    bpy.ops.object.select_all(action='DESELECT')
    for o in group.objects: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(assets/(name+'.glb')), export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_texcoords=False)


# A cushion: the outline drawn in towards the front and the back, with a flat middle for the words.
begin('Talk bubble')
W, H, R, D = 2.34, 1.16, .52, .17
edge = rounded(W, H, R, n=9)
layers, count = 9, len(edge)
verts, faces = [], []
for k in range(layers):
    a = half*(2*k/(layers-1)-1)
    inset, z = (1-cos(a))*.17, D*sin(a)
    for x, y in edge: verts.append((x*(1-2*inset/W), y*(1-2*inset/H), z))
    if k: faces += [(k*count-count+i, k*count-count+(i+1)%count, k*count+(i+1)%count, k*count+i) for i in range(count)]
faces += [tuple(range(count))[::-1], tuple(range((layers-1)*count, layers*count))]
mesh('Cushion', verts, faces, 'balloon', 1.2)
# The beak, bent to one side.
verts, faces, n, steps = [], [], 14, 7
for j in range(steps+1):
    t = j/steps
    r, x, y = .17*(1-t)**.8+.006, -.34-.22*t*t, -.44-.42*t
    for i in range(n): verts.append((x+r*cos(tau*i/n), y+.03*sin(tau*i/n)*(1-t), r*.72*sin(tau*i/n)))
    if j: faces += [((j-1)*n+i, (j-1)*n+(i+1)%n, j*n+(i+1)%n, j*n+i) for i in range(n)]
faces.append(tuple(range(steps*n, steps*n+n)))
mesh('Beak', verts, faces, 'balloon', 1.2)
save('mona-talk')

begin('Wagon')
top, low = .80, .30
for y, d in ((top,.56), (low,.52)):
    rbox('Shelf', 0,y,0, 1.72,.036,d, 'frost', .014)
    rbox('Shelf line', 0,y-.03,0, 1.66,.022,d-.05, 'ink', .006)
for sx in (-1,1):
    for sz in (-1,1):
        with at(sx*.80, 0, sz*.22):
            lathe('Post', [(0,.09),(.017,.09),(.017,top-.02),(0,top-.02)], 'steel', 12)
            with at(0,.055,0,0,0,half): lathe('Wheel', [(0,-.016),(.04,-.016),(.05,-.008),(.05,.008),(.04,.016),(0,.016)], 'tyre', 16)
    # The handle at each end.
    for sz in (-1,1):
        with at(sx*.80, 0, sz*.22): lathe('Handle post', [(0,top),(.014,top),(.014,top+.20),(0,top+.20)], 'steel', 10)
    with at(sx*.80, top+.20, 0, half, 0, 0): lathe('Handle', [(0,-.235),(.016,-.23),(.016,.23),(0,.235)], 'steel', 12)
# A step for the cakes, so that they are seen over the counter.
rbox('Step', 0,top+.066,-.13, 1.5,.10,.24, 'frost', .012)
rbox('Step line', 0,top+.02,-.006, 1.5,.012,.012, 'ink', .003)


def glass(x, z, liquid, high=.20):
    with at(x, top+.018, z):
        lathe('Glass foot', [(0,0),(.042,0),(.044,.006),(.040,.014),(0,.014)], 'glass', 20)
        lathe('Drink', [(0,.014),(.038,.014),(.047,high),(0,high)], liquid, 20)
        lathe('Glass rim', [(.0475,high),(.0525,high),(.0545,high+.035),(.051,high+.037),(.049,high+.035)], 'glass', 20)
        with at(.012, high-.05, -.008, .10, 0, -.16): lathe('Straw', [(0,0),(.006,0),(.006,.17),(0,.17)], 'straw', 8)


def dish(x, z, r=.105):
    return at(x, top+.118, z)


glass(-.57,.14,'melon'); glass(-.19,.14,'crimson'); glass(.19,.14,'lemon'); glass(.57,.14,'grape')
with at(-.57,top+.018,.14):
    ball('Ice cream',0,.225,0,.046,'cream'); ball('Cherry',.018,.278,.008,.017,'cherry')
with at(-.19,top+.018,.14):
    for a in (0,1.3):
        with at(.03,.215,.012,.5,a,.4): plate('Leaf',[oval(0,.03,.014,.032,10)],.004,'mintleaf',.001)
with at(.19,top+.018,.14):
    with at(.046,.225,.01,0,.5,0):
        plate('Rind',[oval(0,0,.036)],.009,'r2',.002); plate('Slice',[oval(0,0,.030)],.0105,'cream',.001,1,-.0008)
with at(.57,top+.018,.14):
    ball('Foam',0,.203,0,.047,'cream',.022); ball('Berry',-.012,.232,.01,.016,'grape')
for x in (-.57,-.19,.19,.57):
    with at(x, top+.118, -.13):
        lathe('Dish', [(0,0),(.055,0),(.060,.006),(.105,.016),(.108,.021),(.102,.022),(.055,.012),(0,.012)], 'china', 24)
# The speech-bubble cake.
with at(-.57, top+.130, -.13):
    talk = [(x,y+.098) for x,y in rounded(.17,.115,.05)]
    cut = [(-.045,.045),(-.068,.004),(-.012,.042)]
    plate('Cake',[talk],.085,'pinkcream',.012,2,-.0425)
    plate('Cake beak',[cut],.07,'pinkcream',.006,1,-.035)
    for i in (-1,0,1): ball('Dot',i*.038,.098,.046,.012,'cream',seg=10,rings=7)
# The rainbow roll, its end towards the guests.
with at(-.19, top+.202, -.13):
    for i,r in enumerate((.070,.060,.050,.040,.030,.020)): plate('Roll',[oval(0,0,r,n=28)],.10+i*.004,'r%d'%i,.003,1,-.05-i*.0005)
    ball('Heart',0,0,.062,.010,'cream',seg=10,rings=7)
# The OK key as a cheesecake.
with at(.19, top+.130, -.13):
    rbox('Key base',0,.010,0,.150,.020,.120,'crust',.005)
    rbox('Key',0,.075,0,.146,.110,.116,'cheese',.012,3)
    words('OK',0,.075,.0585,.062,.008,'ink',.001)
# A lemon tart with the pointer on it.
with at(.57, top+.130, -.13):
    lathe('Tart', [(0,0),(.060,0),(.080,.034),(.076,.038),(.070,.034),(0,.034)], 'crust', 22)
    lathe('Curd', [(.070,.034),(.045,.042),(0,.044)], 'lemon', 22)
    with at(-.01,.042,.004,-.12,0,0): plate('Pointer',[[(-.036,.118),(-.036,.012),(-.012,.034),(.006,.0),(.024,.009),(.007,.042),(.038,.042)]],.016,'yellow',.003,1,-.008)
# Stacked plates and spare glasses below.
for x in (-.55,-.27):
    for i in range(5):
        with at(x, low+.018+i*.013, 0): lathe('Plate', [(0,0),(.07,0),(.125,.014),(.122,.018),(.07,.006),(0,.006)], 'china', 22)
for i in range(6):
    with at(.12+(i%3)*.17, low+.018, -.09+(i//3)*.18): lathe('Spare glass', [(0,0),(.040,0),(.050,.15),(.046,.152),(.037,.008),(0,.008)], 'glass', 18)
save('mona-wagon')
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'mona-talk.blend'), compress=True)
