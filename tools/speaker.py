"""Run blender -b --factory-startup --python tools/speaker.py from the repository root."""
from pathlib import Path
from math import pi
from mathutils import Vector
import bpy

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
black, case, grille, trim, cap, brass = palette = (
    '0d1024', '282342', '443969', '767aa5', '6057a0', 'efbf79')
materials = {}
for key in palette:
    m = bpy.data.materials.new(key)
    m.diffuse_color = [pow(int(key[i:i+2], 16)/255, 2.2) for i in (0, 2, 4)] + [1]
    m.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value = m.diffuse_color
    materials[key] = m


def part(color):
    bpy.context.object.data.materials.append(materials[color])


def ring(z, radius, height, color, top=None, x=0, y=0, axis='z', n=16):
    rot = {'x': (0, pi/2, 0), 'y': (-pi/2, 0, 0), 'z': (0, 0, 0)}[axis]
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=radius, radius2=top or radius,
                                    depth=height, location=(x, y, z), rotation=rot)
    part(color)


def block(x, y, z, w, d, h, color):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x,y,z))
    bpy.context.object.dimensions = (w,d,h)
    part(color)



# Dual woofer cabinet with edge guards and vented horn.
# The front points towards -Y in Blender, +Z after glTF conversion.
block(0, .57, 1.55, 1.53, 1.08, 3.10, case)
block(0, .02, 1.55, 1.44, .065, 3.03, black)
for x in (-.74,.74):
    block(x, .028, 1.55, .07, .13, 3.09, grille)
    for h in (.096,1.34,2.54,3.02):
        block(x, .036, h, .104, .181, .132, trim)
        ring(h, .023, .018, black, x=x, y=-.06, axis='y', n=6)
for h in (.04, 1.34, 2.54, 3.064):
    block(0, .025, h, 1.47, .086, .039, grille)
for h in (.703,1.94):
    for y,r,t,color in [(-.025,.578,.056,trim),(-.058,.548,.043,case),
                        (-.087,.492,.027,grille),(-.11,.455,.026,black)]:
        ring(h,r,t,color,y=y,axis='y',n=24)
    ring(h,.19,.121,grille,.437,y=-.182,axis='y',n=24)
    ring(h,.195,.04,black,y=-.251,axis='y',n=16)
    ring(h,.115,.062,cap,.17,y=-.281,axis='y',n=16)
    for x in (-.59,.59):
        for dz in (-.44,.44):
            ring(h+dz,.029,.033,brass,x=x,y=-.033,axis='y',n=6)
block(0,-.03,2.8,1.11,.071,.32,grille)
block(0,-.076,2.8,1.02,.046,.244,black)
for i in range(-2,3):
    block(i*.182,-.11,2.8,.028,.057,.21,trim)
for x in (-.618,.618):
    block(x,-.034,2.8,.042,.06,.21,brass)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.join()
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.context.object.name = 'Neon stack'
(root / 'assets').mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(root / 'assets/speaker.glb'), export_format='GLB',
                          use_selection=True, export_texcoords=False, export_normals=False)
# Print a three-quarter view for review. Keep camera and lights out of the asset.
(root / 'node_modules/local-qa').mkdir(exist_ok=True, parents=True)
bpy.ops.object.camera_add(location=(-2.8, -6, 3.6))
scene.camera = bpy.context.object
scene.camera.rotation_euler = (Vector((0,.25,1.55))-scene.camera.location).to_track_quat('-Z','Y').to_euler()
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 3.96
scene.world = bpy.data.worlds.new('Sea mist')
scene.world.node_tree.nodes.get('Background').inputs['Color'].default_value = (.55,.67,.76,1)
bpy.ops.object.light_add(type='AREA',location=(-3,-2,4))
bpy.context.object.data.energy = 580
bpy.context.object.data.shape = 'DISK'
bpy.context.object.data.size = 3
scene.render.engine = 'CYCLES'
scene.cycles.samples = 5
scene.render.resolution_x = 420
scene.render.resolution_y = 490
scene.render.resolution_percentage = 100
scene.render.filepath = str(root/'node_modules/local-qa/speaker-preview.png')
bpy.ops.render.render(write_still=True)
