"""Run blender -b --factory-startup --python tools/blender/reversi.py."""
from math import cos, sin, pi, tau
from pathlib import Path
import bpy

assets = Path(__file__).resolve().parents[2] / "assets"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0


def material(key):
    mat = bpy.data.materials.get(key)
    if not mat:
        mat = bpy.data.materials.new(key)
        mat.diffuse_color = [v/3294.6 if v <= 10 else ((v / 255 + .055) / 1.055) ** 2.4 for v in bytes.fromhex(key[-6:])] + [1]
        mat.use_nodes = True
        mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = mat.diffuse_color
    return mat


def mesh(name, verts, faces, colors):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    palette = list(dict.fromkeys(colors))
    for color in palette:
        data.materials.append(material(color))
    for face, color in zip(data.polygons, colors):
        face.material_index = palette.index(color)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return obj


def quad(name, x, y, z, w, h, color):
    mesh(name, [(x+i*w/2, y+j*h/2, z) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],
         [(0,1,2,3)], [color])


def export(name):
    bpy.ops.export_scene.gltf(filepath=str(assets / (name+'.glb')), export_format='GLB',
                              export_yup=True, use_selection=True, export_normals=False,
                              export_texcoords=False, export_animations=False)


# A single flippable piece with its origin on the equator. Export first, at the origin.
n = 20
rings = [(.052,-.016),(.061,-.012),(.061,0),(.061,.012),(.052,.016)]
verts = [(r*cos(tau*i/n),r*sin(tau*i/n),z) for r,z in rings for i in range(n)]
faces, colors = [tuple(reversed(range(n)))], ['glow_ffffff']
for j, color in enumerate(['glow_f6f6f6','glow_bbbbbb','glow_101010','glow_252525']):
    for i in range(n):
        a, b = j*n+i, j*n+(i+1)%n
        faces.append((a,b,b+n,a+n))
        colors.append(color)
faces.append(tuple(range(4*n,5*n)))
colors.append('glow_000000')
stone = mesh('D5', verts, faces, colors)
stone.select_set(True)
export('reversi-stone')
stone.select_set(False)

# The base rests on the old table. Rounded corners, twin brass and green inlays.
profiles = [(.644,0),(.650,.008),(.650,.034),(.637,.047),(.620,.047),
            (.614,.047),(.586,.047),(.580,.041)]
verts, faces, colors = [], [], []
for r,z in profiles:
    for a in range(4):
        for b in range(4):
            x,y = [(1,1),(-1,1),(-1,-1),(1,-1)][a]
            angle = (a+b/3)*pi/2
            verts.append(((r-.036)*x+.036*cos(angle),(r-.036)*y+.036*sin(angle),z))
for j,color in enumerate(['131e29','2d3f4a','536575','24323f','glow_e2b76b','223341','172b2a']):
    for i in range(16):
        a,b = j*16+i,j*16+(i+1)%16
        faces.append((a,b,b+16,a+16))
        colors.append(color)
faces.append(tuple(range(112,128)))
colors.append('glow_188850')
mesh('Frame and playing surface',verts,faces,colors)
ink = 'glow_031d12'
for i in range(9):
    x = (i-4)*.14
    w = .009 if i in (0,8) else .008
    quad('File',x,0,.043,w,1.128,ink)
    quad('Rank',0,x,.043,1.128,w,ink)
for x in (-1,1):
    for y in (-1,1):
        for offset,r,h,color in [(.28,.015,.044,ink),(.593,.009,.048,'glow_f5d591')]:
            mesh('Inlay',[(x*offset+r*cos(tau*i/12),y*offset+r*sin(tau*i/12),h)
                          for i in range(12)], [tuple(range(12))], [color])
for obj in bpy.context.scene.objects:
    obj.select_set(obj != stone)
export('reversi')
bpy.ops.object.select_all(action='DESELECT')
for name,x,y in [('D5',-1,-1),('E4',1,1),('D4',-1,1),('E5',1,-1)]:
    obj = stone
    if name != 'D5':
        obj = stone.copy()
        bpy.context.collection.objects.link(obj)
    obj.name = name
    obj.location = (x*.07,y*.07,.060)
    obj.rotation_euler.x = 0 if x*y > 0 else pi
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        view = area.spaces.active
        view.region_3d.view_distance = 2.3
        view.shading.color_type = 'MATERIAL'
        view.overlay.show_overlays = False
bpy.ops.wm.save_as_mainfile(filepath=str(assets / 'reversi.blend'), compress=True)
