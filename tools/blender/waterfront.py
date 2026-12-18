"""Blender -b --factory-startup --python tools/blender/waterfront.py
Build editable models in metres. Local +Z faces the promenade in the game.
"""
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


def arch(x,r,base,door=False):
    spring=1.85
    def polar(t,scale=1):
        return x+r*scale*cos(t),spring+.48*scale*sin(t)
    outline=[(x-r,base),(x+r,base)]+[polar(pi*i/12) for i in range(13)]
    extrude('Arched shop glazing',outline,1.894,.069,glass)
    for j in range(11):
        a,b=j*pi/11+.009,(j+1)*pi/11-.009
        extrude('Cut voussoir',[polar(a),polar(a,1.19),polar(b,1.19),polar(b)],1.937,.15,
                cream if j==5 else stone)
    for i in range(1,4):
        beam('Fanlight bar',(x,spring,1.948),(*polar(pi*i/4),1.948),.038,iron)
    for side in [-1,1]:
        box('Jamb',x+side*r,(base+spring)/2,1.936,.083,spring-base,.146,ink)
        if door:
            box('Brass pull',x+.106*side,1.06,2.036,.045,.266,.062,gold)
        else:
            box('Window frame',x+side*r*.34,1.16,1.951,.042,1.42,.051,iron)
    for h in [base,spring]:
        box('Transom',x,h,1.96,r*2+.08,.075,.116,ink)
    if door:
        box('Centre stile',x,.98,1.962,.056,1.81,.095,ink)
        for s in [-1,1]:
            box('Door panel',x+r*.5*s,.31,1.965,r-.11,.46,.059,ink)
            box('Inlaid panel',x+r*.5*s,.31,2,r-.2,.37,.03,'345567')
    else:
        box('Sill',x,base-.028,1.981,2*r+.24,.143,.253,stone)
        box('Oak shelf',x,.96,1.943,2*r,.054,.024,'623628')
        for i in range(6):
            h=.109+.086*(i%3)
            box('Display',x+(i-2.5)*.192,.985+h/2,1.934,.104,h,.011,['94563e','ba6e37','575245'][i%3])
        box('Pendant',x,1.62,1.944,.02,.48,.015,iron)
        box('Pendant glass',x,1.41,1.94,.24,.16,.023,warm)


for cafe in (True,False):
    begin('Wave Cafe' if cafe else 'Maritime Goods')
    w=5.94 if cafe else 5.32
    accent='176568' if cafe else 'a64838'
    # The inset walls receive a repeating masonry texture at runtime.
    for h,t,d,col in [(.17,.3,.13,stone),(2.8,.1,.09,'8c3a2d'),(3.76,.152,.15,ink),(3.87,.09,.22,'683e39')]:
        box('Stone plinth and cornice',0,h,0,w+d,t,3.7+d,col)
    for s in [-1,1]:
        for f in [-1,1]:
            x=s*(w*.5-.149)
            box('Corner pier',x,1.95,f*1.82,.305,3.52,.214,'a24732')
            for i in range(8):
                box('Quoin',x, .43+.436*i,f*1.84,.362,.144,.21,'bc6449')
        arch(s*w*.292,w*.131,.53)
        for i in [-1,1]:
            z=i*.846
            box('Side window',s*(w/2+.016),1.42,z,.062,1.47,1.25,glass)
            for t in [-.62,-.2,.2,.62]:
                box('Steel mullion',s*(w/2+.057),1.42,z+t,.08,1.51,.07,iron)
            for h in [.65,1.68,2.16]:
                box('Stone sill',s*(w/2+.066),h,z,.13,.092,1.43,iron)
        x=s*(w/2-.38)
        beam('Awning brace',(x,2.06,1.91),(x,2.34,2.64),.068,iron)
        beam('Gooseneck',(x,3.16,1.91),(x,3.42,2.35),.047,iron)
        box('Lantern',x,3.32,2.36,.17,.18,.17,warm)
        box('Shade',x,3.44,2.36,.31,.082,.3,iron)
    arch(0,.615,.06,True)
    box('Shop sign',0,3.25,1.965,3.38,.747,.136,gold)
    box('Shop sign inset',0,3.25,2.03,3.29,.661,.079,ink)
    for j in range(21):
        x=(j-10)*(w-.47)/21
        t=(w-.47)/21
        color=accent if j%2==0 else cream
        fabric=box('Striped awning',x,0,0,t,.064,1.005,color)
        fabric.rotation_euler.x=.377
        fabric.location=(0,-2.335,2.527)
        valance=[(x-t/2,2.36)]+[(x-t*.5*cos(i*pi/6),2.22-.069*sin(i*pi/6)) for i in range(7)]+[(x+t/2,2.36)]
        extrude('Scalloped valance',valance,2.797,.051,color)
    export('cafe' if cafe else 'goods',-7 if cafe else 0)

begin('GIKO SEASIDE')
for word,y,w in [('GIKO',2.32,3.36),('SEASIDE',.995,5.98)]:
    font=bpy.data.curves.new(word,'FONT')
    font.body=word
    font.align_x=font.align_y='CENTER'
    font.extrude=.185
    font.offset=.031
    font.space_character=1.23
    font.resolution_u=4
    ob=bpy.data.objects.new(word,font)
    group.objects.link(ob)
    ob.rotation_euler.x=pi/2
    ob.location=(0,-.117,y)
    bpy.context.view_layer.objects.active=ob
    bpy.context.view_layer.update()
    ob.scale=(w/ob.dimensions.x,1.118/ob.dimensions.y,1)
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.ops.object.convert(target='MESH')
    ob.data.materials.append(material('368696'))
    ob.data.materials.append(material('glow_cefbff'))
    for f in ob.data.polygons:
        if f.normal.z>.8: f.material_index=1
for s in [-1,1]:
    arc=[(s*(2.56+cos(i*pi/16)),1.38+sin(i*pi/16)) for i in range(17)]
    arc.extend([(s*(2.56+.63*cos(i*pi/16)),1.38+.63*sin(i*pi/16)) for i in reversed(range(17))])
    extrude('Curling surf',arc if s>0 else arc[::-1],-.112,.206,'30b7c4')
    box('Wave foot',s*3.36,1.11,-.105,.4,.74,.207,'30b7c4')
star=[]
for j in range(10):
    a=pi/2+j*pi/5
    r=.48 if j%2==0 else .246
    star.append((2.14+r*cos(a),2.486+r*sin(a)))
extrude('Evening star',star,.17,.218,'glow_ffdc6d')
export('seaside-sign',7)

begin('Harbor piano')
blue='142d49'
# The keyboard lies along local X. The pianist faces local -Z.
for x,z in [(-.82,.31),(.82,.31),(-.42,-1.01)]:
    box('Tapered leg',x,.4,z,.094,.8,.094,blue)
    box('Caster',x,.056,z,.132,.09,.136,gold)
    box('Collar',x,.63,z,.158,.135,.158,blue)
outline=[(-.96,-.43),(-.96,.79),(-.88,1.06),(-.61,1.27),(-.28,1.29),(.03,1.2),
         (.32,.88),(.57,.69),(.9,.61),(.96,.55),(.96,-.43)]
for name,h,d,paint,tilt in [('Case',.794,.259,blue,0),('Soundboard',.934,.023,gold,0),('Lid',1.509,.067,ink,.588)]:
    obj=extrude(name,outline[::-1],0,d,paint)
    obj.location.z=h
    obj.rotation_euler=(pi/2,tilt,0)
beam('Lid prop',(-.66,.91,.1),(-.66,1.95,.1),.038,gold)
box('Keyboard',0,.728,.567,1.96,.109,.427,ink)
for i in range(35):
    x=(i-17)*.051
    box('Ivory key',x,.803,.571,.048,.052,.355,'fff9ed')
    if i%7 not in [2,6]: box('Ebony key',x+.026,.852,.476,.036,.069,.18,iron)
for i in range(16):
    box('Strings',(i-8)*.09,.95,-.056,.009,.014,.79,cream)
box('Music desk',0,1.11,.275,.726,.34,.06,blue)
box('Score',0,1.136,.316,.654,.236,.017,cream)
for i in range(4):
    box('Staff',0,1.085+.025*i,.333,.624,.009,.008,iron)
for s in [-1,1]:
    box('Pedal',s*.074,.145,.575,.074,.043,.239,gold)
    box('Pedal lyre',s*.074,.413,.519,.045,.549,.062,ink)
    for f in [-1,1]:
        box('Stool leg',s*.365,.243,1.235+.184*f,.077,.486,.077,iron)
box('Padded stool',0,.492,1.235,.908,.124,.511,'843f3e')
export('grand',13)

for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active
        view.region_3d.view_distance=21
        view.shading.color_type='MATERIAL'
        view.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'waterfront.blend'),compress=True)
