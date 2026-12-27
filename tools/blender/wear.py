"""What visitors wear, modelled and rendered in layers on a clear ground: the hats, the
glasses and the headphones.
Run: blender -b --factory-startup --python tools/blender/wear.py -- <folder for the png files> [part]
The parts: front, side, back and glasses for the straw hat and the round glasses; more-front, more-side,
more-back, shades and phones for the others; save for the file to edit.
tools/wear-pictures.py puts the layers into assets/wear/. The page draws the ink round them itself, in
the colour and width of the character, and dyes the ribbon, which is grey here for that reason.

One unit is 100 units of the drawings (src/avatar.js), so the picture of a hat is 192 x 96 of those."""
import sys
from math import cos, sin, pi, radians, sqrt
from pathlib import Path
import bmesh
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

# --- The other hats: a cap, a knitted hat and the hat of Santa. Grey cloth is dyed by the page.
view = part.removeprefix('more-')
wool, seam = material('wool', 'e2e2e2', .85, 0, .4), material('seam', '9c9c9c', .8)
fluff, white = material('fluff', 'fffaf0', .9, 0, .5), material('white', 'fffaf0', .6)
button = material('button', 'ffcf5c', .35)


def many(name, centers, axes, mat, cols=14, rows=9):
    """Many ovals as one mesh: `axes` holds the three half axes of each as columns."""
    a, b = np.meshgrid(np.arange(cols) * tau / cols, np.linspace(-pi / 2, pi / 2, rows))
    unit = np.stack([np.cos(b) * np.cos(a), np.cos(b) * np.sin(a), np.sin(b)], -1)
    made = [grid(name, np.array(c) + unit @ np.array(m, float).T, mat) for c, m in zip(centers, axes)]
    with bpy.context.temp_override(active_object=made[0], selected_editable_objects=made): bpy.ops.object.join()
    return made[0]


def round_axes(r): return np.eye(3) * r


def fluffy(name, center, r, n, dot, mat=fluff):
    """A pompom: small balls all over a ball."""
    i = np.arange(n) + .5
    b, a = np.arccos(1 - 2 * i / n), i * pi * (1 + 5 ** .5)
    p = np.stack([np.cos(a) * np.sin(b), np.sin(a) * np.sin(b), np.cos(b)], -1) * (r - dot * .55)
    return many(name, np.concatenate([p, [[0, 0, 0]]]) + center, [round_axes(dot * (.9 + .25 * rng.random())) for _ in range(n)] + [round_axes(r - dot * .5)], mat)


def dome(line, a, h, off=0.):
    r = np.interp(h, line[:, 1], line[:, 0]) + off
    return np.stack([r * np.sin(a), -r * np.cos(a), np.broadcast_to(h, np.shape(r * a))], -1)


cap_line = curve([(.54, -.01), (.545, .08), (.52, .17), (.45, .255), (.32, .315), (.15, .34), (.004, .345)])
cap_h = cap_line[::4]
shell = np.stack([np.stack([r * np.sin(angle), -r * np.cos(angle), np.full(turn, h)], -1) for r, h in cap_h])
panel = np.abs((angle / tau * 6) % 1 - .5) * tau / 6  # How far from the nearest seam.
shell[..., :2] *= (1 - .035 * np.exp(-(panel / .045) ** 2))[None, :, None]
crown_of_cap = grid('Cap', shell, cloth)
# The opening behind, above its strap.
mesh = crown_of_cap.data
for poly in mesh.polygons:
    x, y, z = poly.center
    if y > 0 and .035 < z < .035 + .10 * sqrt(max(0, 1 - (x / .16) ** 2)): poly.material_index = 1
mesh.materials.append(material('gone', '000000'))
bm = bmesh.new(); bm.from_mesh(mesh)
bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index == 1], context='FACES')
bm.to_mesh(mesh); bm.free()
hollow = grid('Hollow', shell * .95, cloth)
seams = [tube('Seam', dome(cap_line, (k + .5) * tau / 6, np.linspace(.02, .335, 30), .001), .0065, seam) for k in range(6)]
va = np.linspace(-1.08, 1.08, 33)
out_to = np.linspace(0, 1, 14)
peak = np.stack([np.stack([(.525 + .34 * q * np.cos(va * 1.38) ** .55) * np.sin(va), -(.525 + .34 * q * np.cos(va * 1.38) ** .55) * np.cos(va), .014 - .05 * q - .06 * q * np.sin(va) ** 2], -1) for q in out_to])
visor = grid('Peak', peak, cloth, closed=(False, False))
thick = visor.modifiers.new('Thick', 'SOLIDIFY'); thick.thickness, thick.offset = .026, 0
lines = [tube('Stitch', peak[k][2:-2] + [0, 0, .015], .0055, seam) for k in (5, 9, 12)]
letter = np.array([(-.105, .245), (0, .105), (.105, .245)])
vee = np.concatenate([np.linspace(letter[0], letter[1], 16), np.linspace(letter[1], letter[2], 16)[1:]])
hats = {
    'cap': {'crown': [crown_of_cap, *seams], 'visor': [visor, *lines],
            'mark': [tube('V', np.array([dome(cap_line, x / .52, h, .004) for x, h in vee]), .024, white), many('Button', [(0, 0, .35)], [np.diag([.05, .05, .03])], button, 24, 12)]},
}

knit_line = curve([(.53, .0), (.545, .10), (.52, .20), (.45, .29), (.32, .355), (.16, .385), (.004, .39)])
cores = grid('Knit', np.stack([np.stack([(r - .012) * np.sin(angle), -(r - .012) * np.cos(angle), np.full(turn, h)], -1) for r, h in knit_line[::4]]), seam)
plain_row, dyed_rows = ([], []), ([], [])
steps = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(knit_line, axis=0).T))])
at_step = np.linspace(.17, steps[-1] - .10, 6)
gap = at_step[1] - at_step[0]
for k, w in enumerate(at_step):
    r, h = np.interp(w, steps, knit_line[:, 0]), np.interp(w, steps, knit_line[:, 1])
    r2, h2 = np.interp(w + .01, steps, knit_line[:, 0]), np.interp(w + .01, steps, knit_line[:, 1])
    up_r, up_h = (r2 - r) / .01, (h2 - h) / .01
    n = max(8, round(tau * r / .155))
    for i in range(n):
        for s in (-1, 1):
            a = (i + .25 * s) * tau / n
            o_, e_, u_ = np.array([sin(a), -cos(a), 0]), np.array([cos(a), sin(a), 0]), np.array([up_r * sin(a), -up_r * cos(a), up_h])
            lean = u_ * .87 + e_ * s * .5
            flat = np.cross(o_ * up_h - np.array([0, 0, up_r]), lean)
            normal = np.cross(lean, flat)
            c_, x_ = plain_row if k == 1 else dyed_rows
            c_.append(np.array([r * sin(a), -r * cos(a), h]))
            x_.append(np.stack([lean * gap * .66, flat / np.linalg.norm(flat) * tau * r / n * .27, normal / np.linalg.norm(normal) * .034], 1))
cuff_h = np.linspace(0, 1, 24)
cuff_r = .57 + .030 * np.abs(np.cos(angle * 15)) ** .6
cuff = np.stack([np.stack([(cuff_r * 1 - .045 * (1 - q)) * np.sin(angle), -(cuff_r - .045 * (1 - q)) * np.cos(angle), np.full(turn, .075 + .092 * d)], -1)
                 for q, d in ((sqrt(max(0, 1 - (2 * v - 1) ** 4)), 2 * v - 1) for v in cuff_h)])
hats['knit'] = {'crown': [cores, many('Stitches', *dyed_rows, wool, 10, 7)], 'row': [many('White stitches', *plain_row, fluff, 10, 7)], 'cuff': [grid('Cuff', cuff, wool)],
                'pom': [fluffy('Pompom', np.array([0, 0, .455]), .125, 90, .030)]}

# The tip of Santa's hat falls to the right, seen from the front, and backwards, seen from the side.
to, near = {'side': ((0, 1), (-1, 0)), 'back': ((1, 0), (0, 1))}.get(view, ((1, 0), (0, -1)))
spine = curve([(-.01, .0, .02), (-.01, .0, .13), (.03, .01, .25), (.17, .04, .345), (.36, .10, .32), (.52, .17, .20), (.60, .22, .06)], 12)
girth = np.interp(np.linspace(0, 1, len(spine)), [0, .17, .34, .5, .67, .84, 1], [.53, .52, .42, .27, .19, .125, .07])
girth = girth * (1 - .035 * np.maximum(0, np.sin(np.linspace(0, 1, len(spine)) * 40)) ** 2)
lay = lambda p: np.stack([p[:, 0] * to[0] + p[:, 1] * near[0], p[:, 0] * to[1] + p[:, 1] * near[1], p[:, 2]], -1)
felt = material('felt', 'dadada', .8, 0, .35)
ring_a = np.arange(26) * tau / 26
trim_c = np.concatenate([np.stack([.535 * np.sin(ring_a + d), -.535 * np.cos(ring_a + d), np.full(26, h)], -1) for d, h in ((0, .03), (tau / 52, .095), (0, .155))])
hats['santa'] = {'cone': [tube('Cone', lay(spine), girth, felt, n=64)],
                 'trim': [many('Trim', trim_c, [round_axes(.072 + .012 * rng.random()) for _ in trim_c], fluff)],
                 'pom': [fluffy('Tip', lay(np.array([[.62, .26, .0]]))[0], .145, 90, .034)]}

# --- Sunglasses: one lens with its frame, the bridge and a temple.
black, dark = material('black', '2a2e42', .16), material('lens', '141a38', .07)
eye = curve([(-.215, .085), (-.12, .108), (0, .115), (.12, .108), (.215, .085), (.212, .02), (.165, -.09), (.08, -.142), (0, -.152), (-.08, -.142), (-.165, -.09), (-.212, .02), (-.215, .085)], 10)[:-1]
rim3 = np.stack([eye[:, 0], np.zeros(len(eye)), eye[:, 1]], -1)
bulge = np.linspace(1, .001, 12)
shades = {
    'rim': [tube('Shade rim', rim3, .021, black, True), tube('Shade hinge', [(.19, 0, .075), (.215, 0, .078), (.235, .004, .076)], .021, black)],
    'lens': [grid('Lens', np.stack([rim3 * b + [0, -.05 * (1 - b * b), 0] for b in bulge]), dark)],
    'bridge': [tube('Shade bridge', curve([(-.10, 0, -.004), (-.05, -.01, .014), (0, -.014, .020), (.05, -.01, .014), (.10, 0, -.004)], 14), .019, black)],
    'temple': [tube('Shade temple', [(-.07, 0, -.028), (0, .0, 0), (.07, .0, .030)], [.019, .018, .016], black)],
}

# --- Headphones, from the front and, for the suit of the keeper, from the side.
gloss, cushion = material('gloss', 'dcdcdc', .22), material('cushion', '30364e', .75)


def spun(name, profile, mat, at, turn_z, tilt=0):
    """A round thing: (radius, out) along an axis that points out, turned to the viewer."""
    a = np.arange(64) * tau / 64
    p = np.stack([np.stack([r * np.cos(a), np.full(64, -d), r * np.sin(a)], -1) for r, d in profile])
    o = grid(name, p, mat)
    o.location, o.rotation_euler = at, (0, tilt, turn_z)
    return o


def cup(x, turn_z, k=1):
    at_ = (x, 0, -.20)
    scale = lambda ps: [(r * k, d * k) for r, d in ps]
    return ([spun('Cup', scale([(.001, .13), (.10, .13), (.15, .12), (.178, .09), (.185, .05), (.18, .0), (.001, .0)]), gloss, at_, turn_z)],
            [spun('Cushion', scale([(.001, .005), (.15, .005), (.20, -.012), (.212, -.045), (.195, -.085), (.001, -.09)]), cushion, at_, turn_z)],
            [spun('Badge', scale([(.001, .155), (.05, .152), (.08, .142), (.088, .128)]), button, at_, turn_z)])


arc = np.linspace(pi, 0, 80)
over = np.stack([.70 * np.cos(arc), np.full(80, .02), -.16 + .56 * np.sin(arc) ** .82], -1)
left, right = cup(-.665, -.62), cup(.665, .62)
phones = {
    'front': {'pads': left[1] + right[1], 'shell': [tube('Band', over, .043, gloss, n=28), *left[0], *right[0]], 'badge': left[2] + right[2]},
}
side_cup = cup(0, 0, .98)
up_line = curve([(.07, .06, .52), (.028, .05, .36), (.004, .045, .18), (0, .03, -.06)], 20)
phones['side'] = {'pads': side_cup[1], 'shell': [tube('Band', up_line, .043, gloss, n=28), *side_cup[0]], 'badge': side_cup[2]}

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
kinds = [hat, glasses, *hats.values(), shades, *phones.values()]
everything = [o for kind in kinds for group in kind.values() for o in group] + [hollow]


def shoot(name, group, others=(), cut=None):
    # The other layers are not in the picture, but their shadows are. What is in `cut` also hides
    # what lies behind it: the crown the far side of the ribbon.
    for o in everything:
        o.hide_render = o not in group and o not in others
        o.is_holdout = o in (cut if cut is not None else hat['crown'] if name.startswith('hat-ribbon') else ())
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
elif part.startswith('more-'):
    root = bpy.data.objects.new('Turn', None)
    scene.collection.objects.link(root)
    root.rotation_euler = (0, 0, {'front': 0, 'side': pi / 2, 'back': pi}[view])
    scene.render.resolution_x, scene.render.resolution_y = 768, 384
    look(13, 1.92, .16)
    for kind, layers in hats.items():
        whole = [o for g in layers.values() for o in g] + ([hollow] if kind == 'cap' else [])
        for o in whole: o.parent = root
        for layer, group in layers.items():
            # From the side the letter would only be a white scrap behind the peak.
            if kind == 'cap' and view == 'side': group = [o for o in group if o.name != 'V']; whole = [o for o in whole if o.name != 'V']
            rest = [o for o in whole if o not in group]
            shoot(kind + '-' + layer + '-' + view, group, rest, rest)
elif part == 'shades':
    for layer, (w, h, wide) in {'rim': (480, 352, .60), 'lens': (480, 352, .60), 'bridge': (192, 96, .24), 'temple': (160, 96, .20)}.items():
        scene.render.resolution_x, scene.render.resolution_y = w, h
        look(0, wide, 0)
        shoot('shades-' + layer, shades[layer])
elif part == 'phones':
    for side_, (w, h, wide) in {'front': (768, 448, 1.92), 'side': (256, 448, .64)}.items():
        whole = [o for g in phones[side_].values() for o in g]
        scene.render.resolution_x, scene.render.resolution_y = w, h
        # The width of the picture counts, also when it is higher than wide.
        cam.data.sensor_fit = 'HORIZONTAL'
        look(0, wide, .02)
        for layer, group in phones[side_].items():
            rest = [o for o in whole if o not in group]
            shoot('phones-' + layer + '-' + side_, group, rest, rest)
else:
    # Side by side, to look at and to change.
    for i, kind in enumerate([*hats.values(), *phones.values()]):
        for group in kind.values():
            for o in group: o.location.x += 2 * (i + 1)
    hollow.location.x += 2
    for i, group in enumerate(shades.values()):
        for o in group: o.location = (-.9 + .6 * i, -1.8, 0)
    for o in everything: o.hide_render, o.visible_camera, o.is_holdout = False, True, False
    for i, group in enumerate(glasses.values()):
        for o in group: o.location = (-.3 + .3 * i, -1.3, 0)
    look(13, 1.92, .16)
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).resolve().parents[2] / 'assets' / 'wear.blend'), compress=True)
