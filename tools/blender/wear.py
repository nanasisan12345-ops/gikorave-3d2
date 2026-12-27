"""What visitors wear, modelled and rendered in layers on a clear ground: a straw hat and round glasses.
Run: blender -b --factory-startup --python tools/blender/wear.py -- <folder for the png files> [front|side|back|glasses|save]
tools/wear-pictures.py puts the layers into assets/wear/. The page draws the ink round them itself, in
the colour and width of the character, and dyes the ribbon, which is grey here for that reason.

One unit is 100 units of the drawings (src/avatar.js), so the picture of a hat is 192 x 96 of those."""
import sys
from math import cos, sin, pi, radians, sqrt
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
out, part = Path(args[0]), (args[1] if len(args) > 1 else 'save')
tau, scene = pi * 2, bpy.context.scene
rng = np.random.default_rng(7)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)


def lin(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def material(name, color=None, rough=.6, metal=0, sheen=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value, p.inputs['Metallic'].default_value = rough, metal
    if sheen: p.inputs['Sheen Weight'].default_value = sheen
    if color: p.inputs['Base Color'].default_value = (*lin(color), 1)
    else:
        a = m.node_tree.nodes.new('ShaderNodeAttribute')
        a.attribute_name = 'tone'
        m.node_tree.links.new(a.outputs['Color'], p.inputs['Base Color'])
    return m


def grid(name, points, mat, tones=None, closed=(True, False)):
    """A smooth surface through points[row][column]."""
    rows, cols = points.shape[:2]
    i, j = np.meshgrid(np.arange(rows if closed[1] else rows - 1), np.arange(cols if closed[0] else cols - 1), indexing='ij')
    at = lambda a, b: (a % rows) * cols + b % cols
    faces = np.stack([at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name)
    me.from_pydata([], [], [])
    me.vertices.add(rows * cols)
    me.vertices.foreach_set('co', points.reshape(-1).astype(np.float32))
    me.loops.add(faces.size)
    me.loops.foreach_set('vertex_index', faces.reshape(-1).astype(np.int32))
    me.polygons.add(len(faces))
    me.polygons.foreach_set('loop_start', np.arange(0, faces.size, 4, dtype=np.int32))
    me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth', np.ones(len(faces), dtype=bool))
    if tones is not None:
        a = me.color_attributes.new('tone', 'FLOAT_COLOR', 'POINT')
        a.data.foreach_set('color', np.concatenate([tones, np.ones((rows, cols, 1))], -1).reshape(-1).astype(np.float32))
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    return o


def tube(name, path, radius, mat, closed=False, n=20):
    p = np.array(path, float)
    d = np.roll(p, -1, 0) - np.roll(p, 1, 0) if closed else np.gradient(p, axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None]
    # The direction the line never runs in, so that the tube is not twisted anywhere.
    up = np.eye(3)[np.abs(d).max(0).argmin()][None]
    u = np.cross(d, up); u /= np.linalg.norm(u, axis=1)[:, None]
    v = np.cross(d, u)
    a = np.arange(n) * tau / n
    r = np.broadcast_to(np.asarray(radius, float), (len(p),))[:, None, None]
    return grid(name, p[:, None] + r * (np.cos(a)[None, :, None] * u[:, None] + np.sin(a)[None, :, None] * v[:, None]), mat, closed=(True, closed))


# --- The straw hat. The front is at -y.
straw, cloth = material('straw', None, .62), material('ribbon', 'dadada', .7, 0, .25)
light, warm, deep = lin('ffe3a0'), lin('f7bf57'), lin('a8641c')
turn = 700
angle = np.arange(turn) * tau / turn
# From the side the near half of the brim must not hang over the face.
droop = .045 if part == 'side' else .115


def shape_of_brim(r, a):
    """How high the brim is: down at the two sides, a little up in front and behind."""
    t = np.clip((r - .5) / .36, 0, 1)
    return -droop * t ** 1.5 * np.sin(a) ** 2 + .035 * t ** 2 * np.cos(a) ** 2


def braided(name, profile, row, brim=False):
    """A plait of straw laid round and round: every row is a ridge of slanting straws, over and under."""
    p = np.array(profile, float)
    way = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    rows = max(1, round(way[-1] / row))
    s = np.linspace(0, way[-1], rows * 12 + 1)
    r, h = np.interp(s, way, p[:, 0]), np.interp(s, way, p[:, 1])
    dr, dh = np.gradient(r), np.gradient(h)
    long = np.hypot(dr, dh)
    nr, nh = -dh / long, dr / long
    if not brim: nr, nh = np.abs(nr), np.abs(nh)
    k = s / way[-1] * rows
    ring = np.minimum(np.floor(k), rows - 1)
    q = k - ring
    rr, aa = np.meshgrid(r, angle, indexing='ij')
    Q, R = q[:, None], ring[:, None]
    # The same number of straws in a whole row, fewer where the round is small.
    mid = np.interp((ring + .5) / rows * way[-1], way, p[:, 0])
    count = np.maximum(10, np.round(tau * mid / (row * .92)))[:, None]
    slant = np.where(Q < .5, Q, 1 - Q) * 1.5
    w = aa / tau * count + slant + R * .37
    f = w - np.floor(w)
    straw_no = (np.floor(w) % count + R * 131).astype(int)
    over = np.sin(pi * np.clip(f, 0, 1)) ** .55
    ridge = np.sin(pi * Q) ** .5
    lift = row * (.20 * ridge + .17 * over * ridge)
    tone = rng.random(200000)[straw_no % 200000]
    dark = np.clip(1 - ridge * (.30 + .70 * over), 0, 1) ** 1.6
    body = warm + (light - warm) * (.10 + .80 * tone)[..., None]
    color = body + (deep - body) * (dark * .9)[..., None]
    z = h[:, None] + nh[:, None] * lift
    R2 = rr + nr[:, None] * lift
    if brim: z = z + shape_of_brim(rr, aa)
    return grid(name, np.stack([R2 * np.sin(aa), -R2 * np.cos(aa), z], -1), straw, color)


def curve(points, n=60):
    p = np.array(points, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out_ = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]
        for t in np.linspace(0, 1, n, endpoint=False):
            out_.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out_ + [p[-1]])


# Few and wide rows: in the town a hat is only some dots high, and a fine weave is lost there.
weave = .105
crown_line = curve([(.50, -.03), (.492, .08), (.475, .20), (.445, .305), (.385, .375), (.28, .405), (.14, .413), (.004, .415)])
hat = {
    'brim': [braided('Brim', [(.47, .0), (.87, .0)], weave, True)],
    'crown': [braided('Crown', crown_line, weave)],
    'ribbon': [],
}
edge = np.stack([.872 * np.sin(angle[::7]), -.872 * np.cos(angle[::7]), shape_of_brim(.872, angle[::7]) + .004], -1)
binding = material('binding', 'e2a03f', .6)
hat['brim'].append(tube('Edge', edge, .017, binding, True))


def strip(name, middle, across, thick=.008, ribs=0):
    """A band of cloth along a line, `across` gives half its width as a vector."""
    m, w = np.array(middle, float), np.array(across, float)
    d = np.gradient(m, axis=0)
    n = np.cross(d, w); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9
    u = np.concatenate([np.linspace(-1, 1, 13), np.linspace(1, -1, 13)])
    side = np.concatenate([np.ones(13), -np.ones(13)])
    pillow = thick * (1 - .6 * np.abs(u) ** 6) * side
    pts = m[:, None] + u[None, :, None] * w[:, None] + pillow[None, :, None] * n[:, None]
    return grid(name, pts, cloth, closed=(True, False))


def on_crown(h): return np.interp(h, crown_line[:, 1], crown_line[:, 0])


# The ribbon, plain.
heights = np.linspace(.0, .125, 20)
band = np.stack([np.stack([(on_crown(h) + .054 - .010 * abs(t) ** 8) * np.sin(angle), -(on_crown(h) + .054 - .010 * abs(t) ** 8) * np.cos(angle), np.full(turn, h)], -1)
                 for h, t in zip(heights, np.linspace(-1, 1, 20))])
hat['ribbon'].append(grid('Band', band, cloth))
# A flat bow behind, a little to one side, with two ends lying on the brim.
place = radians(152)


def behind(x, up, off):
    """A place on the cloth of the bow: along the ribbon, up, and away from the crown."""
    a = place + x / .53
    r = on_crown(max(0, min(.3, up))) + .064 + off
    return [r * sin(a), -r * cos(a), up]


t = np.linspace(0, 1, 60)
for s in (-1, 1):
    loop = [behind(s * .235 * sin(pi * q), .082 + .012 * sin(tau * q) * s, .014 + .062 * sin(pi * q) * (1 if q < .5 else .35)) for q in t]
    hat['ribbon'].append(strip('Loop', loop, [[0, 0, .034 + .052 * sin(pi * q)] for q in t]))
    tail = []
    for q in np.linspace(0, 1, 40):
        a = place + s * (.07 + .30 * q)
        r = .535 + .30 * q
        tail.append([r * sin(a), -r * cos(a), .062 * (1 - q) ** 2 + .026 + float(shape_of_brim(np.array(r), a))])
    hat['ribbon'].append(strip('Tail', tail, [[.062 * cos(place + s * .2), .062 * sin(place + s * .2), .0] for _ in tail]))
knot = [behind(x, .082, .056 - 9 * x * x) for x in np.linspace(-.044, .044, 14)]
hat['ribbon'].append(strip('Knot', knot, [[0, 0, .056]] * 14, .014))

# --- The glasses: one rim, the bridge and the start of a temple, put together on the face by the page.
gold = material('gold', 'f2b645', .2, 1)
ring = np.arange(160) * tau / 160
glasses = {
    'rim': [tube('Rim', np.stack([.18 * np.cos(ring), np.zeros(160), .16 * np.sin(ring)], -1), .0150, gold, True),
            tube('Hinge', [(.176, 0, .028), (.198, 0, .034), (.212, .004, .036)], .017, gold)],
    'bridge': [tube('Bridge', curve([(-.10, 0, -.012), (-.055, -.01, .022), (0, -.014, .034), (.055, -.01, .022), (.10, 0, -.012)], 14), .0135, gold)],
    'temple': [tube('Temple', [(-.07, 0, -.028), (0, .0, 0), (.07, .0, .030)], [.0145, .0135, .0125], gold)],
}

# --- The light of the entrance: soft, from the upper left, the same for every side.
cam = bpy.data.objects.new('Camera', bpy.data.cameras.new('Camera'))
scene.collection.objects.link(cam)
scene.camera = cam
cam.data.type = 'ORTHO'


def look(elevation, wide, middle):
    e = radians(elevation)
    cam.data.ortho_scale = wide
    cam.location = Vector((0, -6 * cos(e), middle + 6 * sin(e)))
    cam.rotation_euler = (pi / 2 - e, 0, 0)


for place_, power, size, c in (((-2.2, -3.0, 3.6), 210, 2.6, (1, .96, .9)), ((3, -2.6, 1.2), 60, 2.6, (1, .9, .8)), ((.6, 2.6, 2.6), 90, 2, (.9, .94, 1))):
    l = bpy.data.lights.new('Light', 'AREA')
    l.energy, l.size, l.color = power, size, c
    o = bpy.data.objects.new('Light', l)
    o.location = place_
    o.rotation_euler = (-Vector(place_)).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(o)
world = bpy.data.worlds.new('World')
scene.world = world
world.use_nodes = True
nodes, links = world.node_tree.nodes, world.node_tree.links
coord, sep, ramp = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeSeparateXYZ'), nodes.new('ShaderNodeValToRGB')
span = nodes.new('ShaderNodeMapRange')
span.inputs[1].default_value = -1
links.new(coord.outputs['Generated'], sep.inputs[0]); links.new(sep.outputs['Z'], span.inputs[0]); links.new(span.outputs[0], ramp.inputs[0])
links.new(ramp.outputs[0], nodes['Background'].inputs[0])
stops = ramp.color_ramp.elements
stops[0].color, stops[1].color = (.55, .42, .32, 1), (1, .98, .94, 1)
for where, c in ((.42, (.50, .36, .22, 1)), (.52, (.95, .88, .78, 1)), (.70, (.80, .78, .76, 1))): stops.new(where).color = c
nodes['Background'].inputs[1].default_value = .62

scene.render.engine = 'CYCLES'
scene.cycles.samples, scene.cycles.use_denoising = 48, True
scene.render.film_transparent = True
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format, scene.render.image_settings.color_mode = 'PNG', 'RGBA'
everything = [o for group in (*hat.values(), *glasses.values()) for o in group]


def shoot(name, group, others=()):
    # The other layers are not in the picture, but their shadows are. The crown hides the far side of
    # the ribbon.
    for o in everything:
        o.hide_render = o not in group and o not in others
        o.is_holdout = name.startswith('hat-ribbon') and o in hat['crown']
        o.visible_camera = o in group or o.is_holdout
    scene.render.filepath = str(out / (name + '.png'))
    bpy.ops.render.render(write_still=True)


if part in ('front', 'side', 'back'):
    root = bpy.data.objects.new('Turn', None)
    scene.collection.objects.link(root)
    whole = [o for g in hat.values() for o in g]
    for o in whole: o.parent = root
    root.rotation_euler = (0, 0, {'front': 0, 'side': pi / 2, 'back': pi}[part])
    scene.render.resolution_x, scene.render.resolution_y = 768, 384
    look(13, 1.92, .16)
    for layer, group in hat.items(): shoot('hat-' + layer + '-' + part, group, [o for o in whole if o not in group])
elif part == 'glasses':
    for layer, (w, h, wide) in {'rim': (384, 320, .48), 'bridge': (192, 96, .24), 'temple': (160, 96, .20)}.items():
        scene.render.resolution_x, scene.render.resolution_y = w, h
        look(0, wide, 0)
        shoot('glasses-' + layer, glasses[layer])
else:
    for o in everything: o.hide_render, o.visible_camera, o.is_holdout = False, True, False
    for i, group in enumerate(glasses.values()):
        for o in group: o.location = (-.3 + .3 * i, -1.3, 0)
    look(13, 1.92, .16)
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).resolve().parents[2] / 'assets' / 'wear.blend'), compress=True)
