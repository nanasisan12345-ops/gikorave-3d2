"""Shared Blender primitives. Build in game coordinates, with +Y up."""
from pathlib import Path
from math import sin, cos, pi, tau
import bpy
from mathutils import Vector

assets = Path(__file__).resolve().parents[2] / 'assets'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
ink, iron, gold, cream = '16364b', '132639', 'da9857', 'f9e7c4'
stone, glass, warm = 'e5bc96', 'glow_ffcf89', 'glow_fff3c1'


def material(name):
    if name not in bpy.data.materials:
        m = bpy.data.materials.new(name)
        m.diffuse_color = [((n/255+.055)/1.055)**2.4 for n in bytes.fromhex(name[-6:])] + [1]
        m.use_nodes=True
        m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=m.diffuse_color
    return bpy.data.materials[name]


def part(name, points, faces, color):
    m = bpy.data.meshes.new(name)
    m.from_pydata([(x,-z,y) for x,y,z in points], [], faces)
    m.materials.append(material(color))
    m.update()
    obj = bpy.data.objects.new(name,m)
    group.objects.link(obj)
    return obj


def extrude(name, points, z, d, color):
    # Polygon is counter-clockwise looking from the promenade.
    n = len(points)
    faces = [tuple(reversed(range(n))), tuple(range(n,2*n))]
    for i in range(n):
        j=(i+1)%n
        faces.append((i,j,j+n,i+n))
    return part(name, [(x,y,z+dz) for dz in [-d/2,d/2] for x,y in points], faces, color)


def box(name,x,y,z,w,h,d,color):
    return extrude(name,[(x+i*w/2,y+j*h/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],z,d,color)


def beam(name,a,b,t,color):
    delta=Vector(b)-Vector(a)
    obj=box(name,0,0,0,t,delta.length,t,color)
    c=(Vector(a)+Vector(b))/2
    obj.location=(c.x,-c.z,c.y)
    obj.rotation_mode='QUATERNION'
    obj.rotation_quaternion=Vector((delta.x,-delta.z,delta.y)).to_track_quat('Z','Y')
    return obj


def begin(name):
    global group
    group=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(group)


def export(name,offset):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in group.objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active=group.objects[0]
    bpy.ops.object.duplicate()
    bpy.ops.object.join()
    baked=bpy.context.view_layer.objects.active
    bpy.ops.export_scene.gltf(filepath=str(assets/(name+'.glb')),export_format='GLB',
                              use_selection=True,export_normals=False,export_texcoords=False,
                              export_animations=False)
    bpy.data.objects.remove(baked,do_unlink=True)
    for obj in group.objects:
        obj.location.x+=offset
