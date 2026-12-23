"""Blender -b --factory-startup --python tools/blender/seaside.py"""
from pathlib import Path
exec((Path(__file__).parent/'scenery.py').read_text(encoding='utf-8'))

def mesh(name, verts, faces, colors):
    # Design points in game space. Convert +Z bow, +Y up to Blender.
    data = bpy.data.meshes.new(name)
    data.from_pydata([(x,-z,y) for x,y,z in verts], [], faces)
    palette = list(dict.fromkeys(colors))
    for color in palette:
        data.materials.append(material(color))
    for f, color in zip(data.polygons, colors):
        f.material_index = palette.index(color)
    data.update()
    obj = bpy.data.objects.new(name,data)
    group.objects.link(obj)
    return obj

# Loft the launch over curved frames. Retain the original deck and gunwale dimensions.
frames = [(-3.47,.84,0),(-3.4,1,0),(-3.18,1.1,0),(-2.65,1.17,0),(-1.34,1.26,0),
          (0,1.27,.012),(.9,1.24,.034),(1.6,1.16,.068),(2.1,1.05,.1),(2.65,.88,.17),
          (3.04,.65,.23),(3.44,.36,.32),(3.81,.035,.42)]
bands = [(-.33,.63,'17425f'),(.05,.85,'17334e'),(.26,.91,'159ea7'),(.34,.95,'fffdf5'),
         (.7,1,'203c58'),(.78,1.018,'e5ac62'),(.815,1.018,'fffaee'),(.86,1,'b77f51')]
vertices, faces, colors = [], [], []
for z,width,lift in frames:
    vertices += [(s*width*flare, y+lift*max(0,y/.86),z)
                 for s in [1,-1] for y,flare,_ in (bands if s>0 else reversed(bands))]
n = 2*len(bands)
for j in range(len(frames)-1):
    for i in range(n-1):
        a = j*n+i
        faces.append((a,a+1,a+1+n,a+n))
        colors.append(bands[min(i,n-2-i)][2])
for j in [0,len(frames)-1]:
    for i in range(len(bands)-1):
        a,b=j*n+i,(j+1)*n-1-i
        face=(a,a+1,b-1,b)
        faces.append(face if j else face[::-1])
        colors.append(bands[i][2])

white, teal, navy, pane = 'fffff8','087781','183954','glow_305a71'
begin('Shiokaze | panorama launch')
hull = mesh('Flared hull, brass rubrail and teak deck',vertices,faces,colors)


def handrail(points,t=.035):
    for (x,y,z),p in zip(points, [None]+points):
        if p: beam('Varnished cap rail',p,(x,y,z),t,gold)
        beam('Stanchion',(x,y-.48,z),(x,y,z),t*.73,white)
        if p: beam('Lifeline',(p[0],p[1]-.24,p[2]),(x,y-.24,z),.017,white)


def pennant(y,z):
    for i,color in enumerate(['d7463c','fffdf5','d7463c']):
        box('Pennant',0,y,z-i*.19,.026,.31-.067*i,.19,color)


# Raised aft saloon, raked wraparound windscreen and an upper viewing deck.
box('Salon',0,1.12,-2.24,1.98,.55,1.94,white)
box('Waist stripe',0,1.39,-2.24,2.02,.066,1.96,teal)
for s in [-1,1]:
    x=s*.994
    pts=[(x,1.42,-3.19),(x,1.42,-1.27),(x*.87,2.28,-1.62),(x*.87,2.28,-3.08)]
    part('Side glazing',pts,[(0,1,2,3),(3,2,1,0)],pane)
    for i in range(4):
        beam('Window mullion',(x,1.42,-3.19+i*.64),(x*.87,2.28,-3.08+i*.487),.063,white)
    handrail([(s*.91,2.91,-3.18),(s*.96,2.91,-2.35),(s*.91,2.91,-1.51)])
    handrail([(s*1.12,1.34,-2.96),(s*1.21,1.34,-1.87),(s*1.21,1.34,-.54)])
    handrail([(s*1.2,1.36,.54),(s*1.12,1.41,1.65),(s*.84,1.51,2.62),(s*.33,1.65,3.39),(0,1.7,3.67)])
    box('Running light',s*1.06,2.39,-1.64,.084,.096,.2,'glow_ff443c' if s<0 else 'glow_5cffaf')
    for z in [-2.45,-1.89,-1.33,.87,1.43]:
        box('Hull light',s*(1.245 if z>-.5 or z<-1.85 else 1.267),.59,z,.033,.095,.19,warm)
for za,zb in [(-1.27,-1.62),(-3.19,-3.08)]:
    part('Panoramic glass',[(s*x,y,z) for x,y,z in [(.994,1.42,za),(.865,2.28,zb)] for s in [-1,1]],
         [(0,1,3,2),(2,3,1,0)],pane)
    beam('Centre bar',(0,1.42,za),(0,2.28,zb),.057,white)
    handrail([(-.91,2.91,zb),(0,2.91,zb),(.91,2.91,zb)])
for y,w,d,h,color in [(2.245,2.08,1.94,.06,warm),(2.31,2.19,2.05,.095,white),
                        (2.38,2.21,2.07,.05,teal),(2.42,1.94,1.78,.048,'c79863')]:
    box('Sun deck',0,y,-2.33,w,h,d,color)
beam('Radar mast',(0,2.43,-2.68),(0,3.67,-2.88),.087,white)
box('Radar',0,3.07,-2.79,.79,.09,.14,navy)
box('Beacon',0,3.68,-2.88,.14,.13,.14,warm)
pennant(3.43,-2.94)
# Four foredeck seat centres match cruise.js. Clear the port opening at z=0.
for x in [-.58,.58]:
    for z in [-.64,1]:
        box('Seat base',x,1.03,z-.08,.74,.34,.58,white)
        box('Marine cushion',x,1.26,z-.05,.85,.132,.65,teal)
        box('Padded back',x,1.46,z-.414,.85,.49,.107,navy)
        box('Piping',x,1.7,z-.414,.86,.04,.112,cream)
        for side in [-1,1]:
            box('Arm rest',x+.409*side,1.408,z-.061,.044,.075,.588,gold)
export('launch',-2.8)

begin('Asanagi | rigged sloop')
hull = mesh('Yacht hull',vertices,faces,colors)
# Cambered mainsail and jib. Their seam stripes follow the belly of the sails.
for jib in (False,True):
    verts,faces,colors=[],[],[]
    for j in range(9):
        t=j/8
        for i in range(6):
            u=i/5
            verts.append(((.48 if jib else .56)*sin(pi*u)*(1-t)**.76 + (.21 if jib else -.28)*u*(1-t), (1.61 if jib else 2.08)+t*4.28+u*.22*(1-t),
                          .38+(1 if jib else -1)*(.09+u*(1-t*.975)*(2.79 if jib else 3.26))))
            if j and i:
                a=j*6+i
                q=(a-7,a-6,a,a-1)
                faces.append(q)
                colors.extend([('148e9e' if j==2 else 'eca24e' if j==3 or j==7 else 'fffae8')])
    total=len(verts)
    verts.extend([(x+.008,y,z) for x,y,z in verts])
    faces.extend([tuple(i+total for i in reversed(face)) for face in faces])
    colors=colors*2
    mesh('Jib' if jib else 'Mainsail',verts,faces,colors).select_set(True)

for y,w,h,d,color in [(1.04,1.65,.36,2.76,white),(1.37,1.5,.305,2.45,pane),(1.56,1.69,.11,2.65,white)]:
    box('Deckhouse',0,y,-.4,w,h,d,color)
beam('Mast',(0,1.6,.38),(0,6.77,.38),.078,white)
for j in range(7):
    y=2.14+.676*j
    beam('Luff tie',(0,y,.235),(0,y,.53),.029,cream)
for s in [-1,1]:
    beam('Spreader',(0,4.32,.38),(s*.61,4.32,.33),.042,white)
    beam('Cap shroud',(0,6.61,.38),(s*.61,4.32,.33),.02,cream)
    beam('Lower shroud',(s*.61,4.32,.33),(s*1.1,1.,.29),.02,cream)
    for z in [-1.37,.42]:
        box('Fairlead',s*1.16,.96,z,.128,.135,.192,white)
        beam('Fender line',(s*1.16,.98,z),(s*1.31,.67,z),.03,cream)
        beam('Fender',(s*1.31,.72,z),(s*1.34,.34,z),.148,'188293')
box('Anchor light',0,6.79,.38,.115,.147,.115,warm)
beam('Boom',(0,2.05,.39),(0,2.26,-2.94),.074,white)
beam('Forestay',(0,6.68,.38),(0,1.16,3.52),.023,cream)
pennant(6.52,.21)
for s in [-1,1]:
    beam('Shroud',(0,6.63,.38),(s,.95,-2.62),.023,cream)
    beam('Sheet',(0,2.25,-2.9),(s*.76,.87,-2.21),.025,cream)
    for z in [-1.59,-.74,.097,.79]: box('Glazing bar',s*.75,1.37,z,.066,.31,.062,white)
    handrail([(s*.98,1.34,-3.05),(s*1.2,1.34,-1.45),(s*1.16,1.36,.86),(s*.94,1.46,2.22),(0,1.72,3.66)],.028)
export('sails',2.8)
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        v=area.spaces.active
        v.region_3d.view_distance=11
        v.shading.color_type='MATERIAL'
        v.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'seaside.blend'),compress=True)
