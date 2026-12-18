"""Blender -b --factory-startup --python tools/blender/seaside.py"""
import bpy
from pathlib import Path
from math import pi, sin

assets = Path(__file__).resolve().parents[2] / "assets"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0

def material(key):
    if key not in bpy.data.materials:
        mat = bpy.data.materials.new(key)
        mat.diffuse_color = [((v / 255 + .055) / 1.055) ** 2.4 for v in bytes.fromhex(key)] + [1]
        mat.use_nodes=True
        mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=mat.diffuse_color
    return bpy.data.materials[key]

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
    bpy.context.collection.objects.link(obj)
    return obj

def export(name):
    bpy.ops.export_scene.gltf(filepath=str(assets / (name+'.glb')), export_format='GLB',
        use_selection=True, export_normals=False, export_texcoords=False, export_animations=False)

# Loft the launch over curved frames. Retain the original deck and gunwale dimensions.
frames = [(-3.47,.84,0),(-3.4,1,0),(-3.18,1.1,0),(-2.65,1.17,0),(-1.34,1.26,0),
          (0,1.27,.012),(.9,1.24,.034),(1.6,1.16,.068),(2.1,1.05,.1),(2.65,.88,.17),
          (3.04,.65,.23),(3.44,.36,.32),(3.81,.035,.42)]
bands = [(-.33,.63,'a63c3c'),(.05,.85,'17334e'),(.26,.91,'159ea7'),(.34,.95,'fffaf1'),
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
hull = mesh('Shiokaze • flared hull, brass rubrail and teak deck',vertices,faces,colors)
hull.select_set(True)
export('launch')
hull.select_set(False)

# Cambered mainsail and jib. Their seam stripes follow the belly of the sails.
for jib in (False,True):
    verts,faces,colors=[],[],[]
    for j in range(9):
        t=j/8
        for i in range(6):
            u=i/5
            verts.append((.27*sin(pi*u)*(1-t), (1.61 if jib else 2.08)+t*4.28+u*.22*(1-t),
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
export('sails')
hull.select_set(True)
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        v=area.spaces.active
        v.region_3d.view_distance=11
        v.shading.color_type='MATERIAL'
        v.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'seaside.blend'),compress=True)
