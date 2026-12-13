"""Run blender -b --factory-startup --python tools/lookout.py from the repository root."""
from pathlib import Path
from math import pi, sin, cos
from mathutils import Vector
import bpy

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
navy, enamel, mint, bronze, ivory, lens, glint = palette = (
    '193345', '247478', '65beb4', 'efad55', 'ffe9bb', '29578a', '9defff')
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


# Cast pedestal, brass edge and anchor bolts
ring(.04, .317, .08, navy)
ring(.094, .31, .028, bronze)
ring(.152, .3, .098, enamel, .185)
for i in range(6):
    a = i*pi/3
    ring(.154, .023, .046, ivory, x=.25*cos(a), y=.25*sin(a), n=6)
ring(.29, .19, .18, enamel, .129)
ring(.39, .15, .05, bronze)
ring(.734, .113, .64, mint, .092)
ring(1.062, .137, .06, navy)
ring(1.1, .14, .036, bronze)
block(0, 0, 1.171, .239, .694, .106, enamel)
block(-.086, 0, 1.018, .124, .185, .244, enamel)
block(-.151, 0, 1.03, .018, .144, .156, bronze)
block(-.162, 0, 1.044, .012, .095, .017, navy)
ring(1.455, .072, .71, navy, axis='y')
for sign in (-1, 1):
    y = .152*sign
    block(0, .327*sign, 1.317, .156, .066, .316, enamel)
    ring(1.455, .111, .096, enamel, y=.33*sign, axis='y')
    ring(1.455, .073, .018, bronze, y=.384*sign, axis='y')
    ring(1.455, .034, .022, navy, y=.398*sign, axis='y', n=6)
    # Eyecup, blue glass, porcelain barrel and objective hood
    for x, r, length, color, end in [
        (-.345,.06,.013,lens,None), (-.314,.092,.05,navy,None),
        (-.257,.081,.068,bronze,None), (-.194,.11,.078,enamel,None),
        (-.148,.12,.022,bronze,None), (.03,.116,.34,ivory,.144),
        (.205,.149,.035,bronze,None), (.278,.152,.11,enamel,None),
        (.334,.149,.013,navy,None), (.342,.122,.01,lens,None)]:
        ring(1.455,r,length,color,end,x,y,'x')
    for side in (-1,1):
        ring(1.482,.017,.009,glint,x=.351*side,y=y-.017,axis='x',n=8)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.join()
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.context.object.name = 'Cape viewer'
(root / 'assets').mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(root / 'assets/lookout.glb'), export_format='GLB',
                          use_selection=True, export_texcoords=False, export_normals=False)
# Print a three-quarter view for review. Keep camera and lights out of the asset.
(root / 'node_modules/local-qa').mkdir(exist_ok=True, parents=True)
bpy.ops.object.camera_add(location=(-3, -2.8, 2.3))
scene.camera = bpy.context.object
scene.camera.rotation_euler = (Vector((0,0,.85))-scene.camera.location).to_track_quat('-Z','Y').to_euler()
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 2.06
scene.world = bpy.data.worlds.new('Sea mist')
scene.world.node_tree.nodes.get('Background').inputs['Color'].default_value = (.55,.67,.76,1)
bpy.ops.object.light_add(type='AREA',location=(-3,-2,4))
bpy.context.object.data.energy = 310
bpy.context.object.data.shape = 'DISK'
bpy.context.object.data.size = 3
scene.render.engine = 'CYCLES'
scene.cycles.samples = 5
scene.render.resolution_x = 420
scene.render.resolution_y = 490
scene.render.resolution_percentage = 100
scene.render.filepath = str(root/'node_modules/local-qa/lookout-preview.png')
bpy.ops.render.render(write_still=True)
