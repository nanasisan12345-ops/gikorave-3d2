"""Rebuild the two optional street studies. Run in a factory-startup Blender process."""
import bpy
import bmesh
from math import sin, cos, tau, pi
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "assets" / "studies"
ROOT.mkdir(parents=True, exist_ok=True)

# Metres in town coordinates, +Y up, +Z facing the viewer.
def mesh(name, verts, faces, paint, bevel=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata([(x, -z, y) for x, y, z in verts], [], faces)
    bm = bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    if bevel:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=1, affect='EDGES')
    bm.to_mesh(data)
    bm.free()
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    mat = bpy.data.materials.get(paint)
    if not mat:
        mat = bpy.data.materials.new(paint)
        mat.diffuse_color = [((v / 255 + .055) / 1.055) ** 2.4 for v in bytes.fromhex(paint[-6:])] + [1]
        mat.roughness = .74
        mat.use_nodes = True
        shader = mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value = mat.diffuse_color
        shader.inputs['Roughness'].default_value = .74
        if paint.startswith('glass_'):
            shader.inputs['Alpha'].default_value = .14
            mat.surface_render_method = 'DITHERED'
    data.materials.append(mat)
    return obj


def box(name, x, y, z, w, h, d, paint, yaw=0, tilt=0, bevel=0):
    verts = []
    for i in range(8):
        a, b, c = [(1 if i & (1 << j) else -1) * size / 2 for j, size in enumerate((w, h, d))]
        a, b = a*cos(tilt) - b*sin(tilt), b*cos(tilt) + a*sin(tilt)
        verts.append((x + a*cos(yaw) + c*sin(yaw), y + b, z + c*cos(yaw) - a*sin(yaw)))
    faces = [(0,1,3,2), (4,6,7,5), (0,4,5,1), (2,3,7,6), (0,2,6,4), (1,5,7,3)]
    return mesh(name, verts, faces, paint, bevel)


def lathe(name, profile, paint, n=32, x=0, z=0, start=0, sweep=tau):
    closed = sweep == tau
    count = n if closed else n+1
    verts, faces = [], []
    for i in range(count):
        a = start + sweep*i/n
        verts.extend([(x + sin(a)*r, y, z + cos(a)*r) for r, y in profile])
    size = len(profile)
    for i in range(n):
        for j in range(size):
            k = (j+1) % size
            a, b = i*size, (i+1) % count*size
            faces.append((a+j, b+j, b+k, a+k))
    if not closed:
        faces.extend([tuple(range(size)), tuple(range(n*size, (n+1)*size))])
    mesh(name, verts, faces, paint)


def cylinder(name, x, y, z, radius, h, paint, n=12):
    vertices = [(x + radius*sin(tau*i/n), y + d*h/2, z + radius*cos(tau*i/n))
                for d in [-1,1] for i in range(n)]
    faces = [(i, (i+1)%n, (i+1)%n+n, i+n) for i in range(n)]
    mesh(name, vertices, faces+[tuple(range(n)), tuple(range(n,n*2))], paint)


def export(name):
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / (name + '.blend')), compress=True)
    bpy.ops.export_scene.gltf(filepath=str(ROOT / (name + '.glb')), export_format='GLB',
                              export_yup=True, export_normals=False, export_texcoords=False,
                              export_animations=False, export_cameras=False, export_lights=False)


def fountain():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    stone, rim, brass, teal = 'b69479', 'ffe4b6', 'e7aa52', '317881'
    for i in range(40):
        a = tau*i/40
        lathe('Promenade inlay', [(3.25,.01),(3.91,.01),(3.91,.043),(3.25,.043)],
              ['d39e73','b97960','ecbd8c','b97960'][i%4], 1, start=a, sweep=tau/40-.006)
        if i % 5 == 0:
            box('Compass star', 3.58*sin(a), .048, 3.58*cos(a), .22,.01,.33, rim, a+pi/4)
    lathe('Carved step', [(1.93,.04),(2.58,.04),(2.58,.14),(2.5,.22),(1.93,.22)], stone, 48)
    lathe('Blue glaze', [(1.96,.21),(2.34,.21),(2.28,.32),(2.28,.59),(2.35,.67),(1.96,.67)], '275265', 48)
    for i in range(24):
        a = tau*i/24
        lathe('Limestone coping', [(1.94,.64),(2.4,.64),(2.44,.74),(2.39,.81),(1.94,.81)],
              rim if i%2 else 'edca9b', 2, start=a, sweep=tau/24-.006)
        lathe('Glazed tile', [(2.255,.3),(2.31,.3),(2.31,.59),(2.255,.59)], teal if i%2 else '418b91',
              2, start=a+.007, sweep=tau/24-.014)
        a += pi/24
        for r, w, paint in [(2.316,.185,brass), (2.337,.114,'glow_a6eff5')]:
            box('Diamond inlay', r*sin(a),.443,r*cos(a),w,w,.027,paint,a,pi/4)
    for y in [.265,.618]:
        lathe('Brass fillet', [(2.29,y-.02),(2.357,y-.02),(2.357,y+.018),(2.29,y+.018)],brass,48)
    cylinder('Pedestal',0,.76,0,.6,.32,'426a79',16)
    lathe('Pedestal foot',[(.24,.91),(.64,.91),(.64,1),(.49,1.12),(.24,1.12)],rim,16)
    for y, r, outlets in [(1.778,1.05,12),(2.707,.56,8)]:
        cylinder('Column',0,y-.57,0,.22,.74,teal,16)
        for i in range(8):
            a = tau*i/8
            cylinder('Fluting',.216*sin(a),y-.57,.216*cos(a),.046,.65,brass,6)
        lathe('Bell bowl',[(.12,y-.49),(.32,y-.49),(.43*r,y-.38),(.89*r,y-.22),
                            (r,y-.08),(r,y+.018),(.9*r,y+.018),(.88*r,y-.08),(.12,y-.14)],rim,32)
        lathe('Enamel lip',[(r-.03,y-.1),(r+.018,y-.1),(r+.018,y-.037),(r-.03,y-.037)],teal,32)
        cylinder('Hub',0,y,0,.124,.185,brass,12)
        for i in range(outlets):
            a = tau*i/outlets
            box('Spout',.155*sin(a),y+.005,.155*cos(a),.054,.07,.084,brass,a)
    cylinder('Finial',0,2.876,0,.086,.32,brass)
    lathe('Beacon',[(.012,2.95),(.166,3.079),(.093,3.215),(.012,3.29)],'glow_fff0a4',8)
    export('fountain')


def soda():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    red, metal, dark, warm = 'dc343d','548095','202d43','fff2cf'
    box('Feet',0,.099,0,1.3,.198,.64,dark)
    box('Vermilion cabinet',0,1.17,0,1.505,2.094,.767,red,bevel=.046)
    box('Door reveal',0,1.16,.383,1.438,2.01,.034,'932635')
    box('Front door',0,1.16,.405,1.405,1.977,.029,red)
    box('Lamp fascia',0,2.064,.451,1.34,.056,.133,'glow_ffdfa4',bevel=.012)
    box('Enamel bezel',0,1.555,.451,1.342,.982,.074,warm,bevel=.026)
    box('Display case',0,1.555,.497,1.284,.92,.04,metal)
    drinks = ['e65947','51afca','edac38','59ac8b','6984bc','f1d799','e47292']
    for j in range(3):
        y = 1.274 + .302*j
        box('Lit back panel',0,y,.525,1.25,.226,.02,'glow_fff2d5')
        box('Shelf',0,y-.142,.547,1.28,.067,.117,dark)
        for i in range(7):
            x = (i-3)*.171
            color = drinks[(i+j*3)%7]
            bottle = (i+j)%3 == 0
            cylinder('Bottle' if bottle else 'Can',x,y-.01,.566,.053,.15 if bottle else .174,color,8)
            cylinder('Label',x,y-.013,.566,.054,.045,warm,8)
            cylinder('Cap',x,y+.081,.566,.028 if bottle else .049,.035 if bottle else .016,metal,8)
            box('Selection button',x,y-.144,.613,.103,.024,.016,'glow_77e4ea' if j else 'glow_ff8757')
    for x in [-.646,.646]:
        box('Window seal',x,1.556,.577,.033,.941,.103,warm)
    mesh('Protective glass', [(-.63,1.098,.628),(.63,1.098,.628),(.63,2.022,.628),(-.63,2.022,.628)],
         [(0,1,2,3)], 'glass_a2e7ff')
    box('Change panel',.411,.853,.451,.412,.354,.071,dark,bevel=.017)
    box('Coin slot',.505,.87,.499,.136,.032,.031,metal)
    box('Price readout',.331,.931,.493,.154,.062,.02,'glow_8effbc')
    box('Change return',.424,.741,.497,.275,.072,.021,metal)
    box('Return flap',.424,.737,.513,.22,.044,.014,'0e162c')
    box('Delivery well',0,.474,.436,1.028,.245,.08,dark,bevel=.022)
    box('Hinged cover',0,.515,.482,.973,.115,.019,metal)
    box('Pull',0,.471,.503,.283,.021,.026,warm)
    for x in range(12):
        box('Cooling vent',.263+x*.032,.253,.423,.013,.078,.011,dark)
    export('soda')


fountain()
soda()
