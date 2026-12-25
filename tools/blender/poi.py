"""The coins of the town: 1 poi is a shell with a paw, 5 a carved wooden token, 10 a blue silver
coin with a cat in the waves. The patterns are height maps from tools/poi/relief.html, cut into
the surface as real relief; the shell follows the anatomy noted in SHOP_REFERENCES.md. Run:
node tools/poi/render.mjs relief <folder>
blender -b --factory-startup --python tools/blender/poi.py -- <folder>
Writes assets/poi.blend, poi-one / five / ten.glb and the pictures for the purse into <folder>."""
import sys
from pathlib import Path
import numpy as np
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
maps = Path(sys.argv[sys.argv.index('--')+1])
fresh()
finishes.update({
    'shell': ('f3dfb6',0,.34,0), 'shelllight': ('fff3d8',0,.26,0), 'shelldeep': ('d3ac72',0,.5,0), 'shellmark': ('d99a5e',0,.38,0),
    'wood': ('a9713f',0,.62,0), 'woodlight': ('bd8650',0,.58,0), 'woodcut': ('4e2c14',0,.8,0),
    'silver': ('7ba6d8',.42,.3,0), 'silverdeep': ('3f6aa3',.4,.42,0), 'silverlight': ('d3e3f3',.4,.22,0), 'catdark': ('23283a',.35,.42,0),
})
R = .085


def picture(name):
    im = bpy.data.images.load(str(maps/(name+'.png'))); im.colorspace_settings.name = 'Non-Color'
    w, h = im.size
    a = np.empty(w*h*4, dtype=np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im)
    return a.reshape(h, w, 4)[:, :, 0]


def look(a, x, y):
    """The picture at x, y from -1 to 1, up is up."""
    h, w = a.shape; u = min(w-1.001, max(0, (x+1)/2*w-.5)); v = min(h-1.001, max(0, (y+1)/2*h-.5))
    i, j = int(u), int(v); u -= i; v -= j
    return float((a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v)


def disc(front, back, thick, deep, rim, mats, mask=None, inner=.875, rings=150, n=420):
    """A coin standing in the x-y plane. mats: field, cut in, standing out, edge."""
    v, f, kinds = [], [], []
    rows = [inner*j/rings for j in range(1, rings+1)]
    # The rim rises, is rounded on both sides and carries the edge of the coin.
    edge = [(inner+.010, rim*.75), (inner+.022, rim), (.962, rim), (.985, rim*.7), (1, -.002)]
    def side(a, sign):
        base = len(v)
        def z(x, y): return thick/2+(look(a, sign*x, y)-128/255)*2*deep
        v.append((0, 0, sign*z(0, 0)*R))
        for r in rows:
            for i in range(n):
                x, y = r*sin(i*tau/n), r*cos(i*tau/n); v.append((x*R, y*R, sign*z(x, y)*R))
        for r, up in edge: v.extend((r*sin(i*tau/n)*R, r*cos(i*tau/n)*R, sign*(thick/2+up)*R) for i in range(n))
        total = len(rows)+len(edge)
        def kind(p):
            x = sum(v[k][0] for k in p)/len(p)/R; y = sum(v[k][1] for k in p)/len(p)/R; r = sqrt(x*x+y*y)
            if r > inner: return 3
            if mask is not None and sign > 0 and look(mask, x, y) > .5: return 4
            h = look(a, sign*x, y)
            return 1 if h < .40 else 2 if h > .68 else 0
        for i in range(n):
            p = (base, base+1+(i+1)%n, base+1+i); f.append(p); kinds.append(kind(p))
        for j in range(total-1):
            for i in range(n):
                a0 = base+1+j*n; p = (a0+i, a0+(i+1)%n, a0+n+(i+1)%n, a0+n+i); f.append(p); kinds.append(kind(p))
        return base+1+(total-1)*n
    a, b = side(picture('relief-'+front), 1), side(picture('relief-'+back), -1)
    for i in range(n): f.append((a+i, a+(i+1)%n, b+(i+1)%n, b+i)); kinds.append(3)
    o = mesh('Coin', v, f, None, 3)
    for m in mats: o.data.materials.append(material(m))
    o.data.polygons.foreach_set('material_index', kinds)
    return o


def shell(nr=170, nt=460, game=False):
    """A scallop: hinge below, seven lobes, the middle one broad enough for the paw and the 1.
    The one for the game has few corners, all where the ribs need them, and a paw and a 1 of their own:
    thinning out the fine one crushes it."""
    a = picture('relief-one-front'); low = -.95; A = 1.42
    bounds = [-1, -.80, -.56, -.27, .27, .56, .80, 1]
    def lobe(t):
        for i in range(7):
            if t <= bounds[i+1]+1e-9: return (t-bounds[i])/(bounds[i+1]-bounds[i]), i
    ts = [bounds[i]+(bounds[i+1]-bounds[i])*(1-cos(pi*k/12))/2 for i in range(7) for k in range(12)]+[1] if game else [-1+2*i/nt for i in range(nt+1)]
    nt = len(ts)-1
    def ease(x): x = min(1, max(0, x)); return x*x*(3-2*x)
    def spot(q, t, back):
        th = A*t; p, i = lobe(t); hump = abs(sin(pi*p))**.55
        far = -low*cos(th)+sqrt(max(0, low*low*cos(th)**2-low*low+1))
        r = q*far*(.945+.075*hump)
        x, y = r*sin(th)*1.10, low+r*cos(th)
        side = 1-abs(t)**5; dome = .30*sin(pi*(.12+.80*q))**.8*(.35+.65*side)
        rib = .105*(hump-.4)*ease(q*1.5)*(.45 if i == 3 else 1)*(.5+.5*side)
        z = dome+rib+.020*sin(q*34)*ease(q*3-2)*(0 if i == 3 else .35)
        mark = 0 if game else max(0, look(a, x, y)-128/255)*2
        h = z+.085*mark
        if back: h = z*.8-.13
        elif q > .93: h -= .055*ease((q-.93)/.07)
        return (x*R, y*R, h*R-.012), mark, hump
    v, f, kinds = [], [], []
    for back in (False, True):
        base = len(v); info = []
        for j in range(nr+1):
            for i in range(nt+1):
                p, m, h = spot(max(.05, j/nr), ts[i], back); v.append(p); info.append((m, h, j/nr))
        for j in range(nr):
            for i in range(nt):
                k = j*(nt+1)+i; f.append((base+k, base+k+1, base+k+nt+2, base+k+nt+1)); m, h, q = info[k]
                kinds.append(3 if m > .4 and not back else 1 if h < .42 and q > .12 or back and h < .5 else 0)
    one = (nr+1)*(nt+1)
    ring = [j*(nt+1) for j in range(nr+1)]+[nr*(nt+1)+i for i in range(1, nt+1)]+[j*(nt+1)+nt for j in range(nr-1, -1, -1)]
    for p, q in zip(ring, ring[1:]): f.append((p, q, q+one, p+one)); kinds.append(0)
    f.append(tuple([ring[0]]+[nt-i for i in range(0)]+[ring[-1], ring[-1]+one, ring[0]+one])); kinds.append(0)
    o = mesh('Shell', v, f, None, 3)
    for m in ('shell', 'shelldeep', 'shelllight', 'shellmark'): o.data.materials.append(material(m))
    o.data.polygons.foreach_set('material_index', kinds)
    # The two ears at the hinge.
    for s in (-1, 1):
        loop = spline([(s*.05*R, -.985*R), (s*.60*R, -.985*R), (s*.655*R, -.95*R), (s*.60*R, -.70*R), (s*.52*R, -.52*R), (s*.30*R, -.62*R), (s*.05*R, -.80*R)], 6)
        plate('Ear', [loop], .085*R, 'shell', .030*R, 4, -.012-.02*R)
        for k in (.34, .46): pipe('Ear rib', [(s*k*R, -.95*R, -.012+.066*R), (s*(k+.03)*R, -.74*R, -.012+.066*R)], .010*R, 'shelldeep', n=6)
    if game:
        def high(x, y): return spot(min(1, sqrt(x*x+(y-low)**2)/(1-low)/1.02), 0, False)[0][2]
        with at(0, .16*R, 0):
            for l in paw_loops(0, 0, .27*R, 0, 2, 10):
                cx, cy = sum(p[0] for p in l)/len(l), sum(p[1] for p in l)/len(l)
                cushion('Paw', l, high(cx/R, .16+cy/R)-.004*R, .075*R, 'shellmark', 3)
        words('1', 0, -.46*R, high(0, -.46)-.03*R, .60*R, .10*R, 'shellmark', .012*R, 'georgiab.ttf', 2)
    return o


def thin(o, ratio):
    """Fewer corners for the game. Thinning works on a copy a hundred times as large: at the
    size of a coin the distances are too small for it, and the shell caved in."""
    me = o.data.copy(); wide = max(o.dimensions)
    me.transform(Matrix.Scale(100, 4))
    c = bpy.data.objects.new(o.name, me); group.objects.link(c)
    c.modifiers.new('Thin', 'DECIMATE').ratio = ratio
    bpy.context.view_layer.update()
    small = bpy.data.meshes.new_from_object(c.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    small.transform(Matrix.Scale(.01, 4))
    bpy.data.objects.remove(c, do_unlink=True)
    o['full'] = o.data.name; full = o.data; full.use_fake_user = True; o.data = small
    bpy.context.view_layer.update()
    assert abs(max(o.dimensions)/wide-1) < .04, (o.name, wide, tuple(o.dimensions))
    return full


# keep: how much of the fine relief the game needs; a coin there is a few centimetres of screen.
def game(name, o, keep):
    full = thin(o, keep); pack(name); o.data = full


begin('one game'); shell(20, game=True); pack('poi-one')
bpy.data.collections['one game'].hide_render = True
begin('one'); shell()
begin('five'); game('poi-five', disc('five-front', 'five-back', .27, .060, .035, ('wood', 'woodcut', 'woodlight', 'wood')), .024)
begin('ten'); game('poi-ten', disc('ten-front', 'ten-back', .19, .055, .055, ('silver', 'silverdeep', 'silverlight', 'silver', 'catdark'), picture('mask-ten-front')), .026)


# ------- pictures for the purse, with wood grain and mother of pearl that the game does without
def grain(name, dark, scale):
    m = bpy.data.materials[name]; t = m.node_tree; b = t.nodes['Principled BSDF']; base = b.inputs['Base Color'].default_value[:]
    where, turn, noise, ramp = (t.nodes.new(k) for k in ('ShaderNodeTexCoord', 'ShaderNodeMapping', 'ShaderNodeTexNoise', 'ShaderNodeValToRGB'))
    turn.inputs['Scale'].default_value = (scale, scale, scale*.06); noise.inputs['Detail'].default_value = 7; noise.inputs['Scale'].default_value = 1; noise.inputs['Distortion'].default_value = .6
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = .36, .62
    ramp.color_ramp.elements[0].color = tuple(c*dark for c in base[:3])+(1,); ramp.color_ramp.elements[1].color = base
    t.links.new(where.outputs['Object'], turn.inputs['Vector']); t.links.new(turn.outputs['Vector'], noise.inputs['Vector']); t.links.new(noise.outputs['Fac'], ramp.inputs['Fac']); t.links.new(ramp.outputs['Color'], b.inputs['Base Color'])


for n in ('wood', 'woodlight'): grain(n, .60, 420)
for n in ('shell', 'shelllight'): grain(n, .86, 60)
s = bpy.context.scene
s.render.engine = 'CYCLES'; s.cycles.samples = 72; s.cycles.use_denoising = True; s.render.film_transparent = True
s.render.resolution_x = s.render.resolution_y = 512; s.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('Room'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.80, .88, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
def lamp(x, y, z, size, power, color=(1, .95, .87)):
    l = bpy.data.lights.new('Lamp', 'AREA'); l.size = size; l.energy = power; l.color = color
    o = bpy.data.objects.new('Lamp', l); s.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (Vector((0, 0, 0))-o.location).to_track_quat('-Z', 'Y').to_euler()
# Blender: x right, -y to the viewer, z up. Light grazes the relief from the upper left.
lamp(-.42, -.24, .40, .16, 2.3); lamp(.5, -.5, .1, .5, .8, (.8, .9, 1)); lamp(0, .1, .6, .4, .8)
cam = bpy.data.objects.new('Eye', bpy.data.cameras.new('Eye')); s.collection.objects.link(cam); s.camera = cam; cam.data.lens = 85
for name in ('one', 'five', 'ten'):
    for c in ('one', 'five', 'ten'): bpy.data.collections[c].hide_render = c != name
    for view, (x, z) in {'front': (.13, .10), 'back': (-.13, .10)}.items():
        y = -.60 if view == 'front' else .60
        cam.location = (x, y, z); cam.rotation_euler = (-cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 104
        if view == 'back':
            for l in [o for o in s.objects if o.type == 'LIGHT']: l.location.y *= -1; l.location.x *= -1; l.rotation_euler = (-l.location).to_track_quat('-Z', 'Y').to_euler()
        s.render.filepath = str(maps/f'coin-{name}-{view}.png'); bpy.ops.render.render(write_still=True)
        if view == 'back':
            for l in [o for o in s.objects if o.type == 'LIGHT']: l.location.y *= -1; l.location.x *= -1; l.rotation_euler = (-l.location).to_track_quat('-Z', 'Y').to_euler()
# The working file keeps a quarter of the corners: the full relief comes back by running this again.
for c in ('one', 'five', 'ten'):
    bpy.data.collections[c].hide_render = False
    for o in bpy.data.collections[c].objects:
        if len(o.data.vertices) > 9000:
            group = bpy.data.collections[c]; thin(o, .2)
for m in [m for m in bpy.data.meshes if len(m.vertices) > 60000]: bpy.data.meshes.remove(m)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'poi.blend'), compress=True)
