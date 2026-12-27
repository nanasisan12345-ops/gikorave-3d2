"""Rooms whose light is worked out by Blender. The lamps of the room and the light of its screen are
baked for every corner of the model; the game only multiplies (src/lit.js), so a room full of
lamps costs a phone no more than a bare one. Loads casino.py."""
from pathlib import Path
import json, subprocess, random
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
import numpy as np

root = Path(__file__).resolve().parents[2]
plans = json.loads(subprocess.run(['node','--input-type=module','-e',"import('./src/cinema-plan.js').then(m=>console.log(JSON.stringify({rooms:m.plans,lobby:m.lobby??null})))"], cwd=root, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
reach = 2.0  # the brightest light that is kept


def raw(name, verts, faces, mat, angle=.62):
    """Faces exactly as given: a wall is seen from one side only."""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces)
    return finish(me, name, mat, angle)


def sheet(name, o, u, v, mat, cell=.5):
    """A rectangle from corner o along u and v, seen from the side of u x v, in small fields."""
    o, u, v = Vector(o), Vector(u), Vector(v)
    nu, nv = max(1, round(u.length/cell)), max(1, round(v.length/cell))
    pts = [o+u*(i/nu)+v*(j/nv) for j in range(nv+1) for i in range(nu+1)]
    return raw(name, pts, [(j*(nu+1)+i, j*(nu+1)+i+1, (j+1)*(nu+1)+i+1, (j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)], mat)


def bent(name, f, nu, nv, mat, angle=1.2):
    """A curved sheet: f(s, t) for s, t from 0 to 1."""
    pts = [f(i/nu, j/nv) for j in range(nv+1) for i in range(nu+1)]
    return raw(name, pts, [(j*(nu+1)+i, j*(nu+1)+i+1, (j+1)*(nu+1)+i+1, (j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)], mat, angle)


def folds(name, x0, x1, y0, y1, z, mat, n=16, deep=.09, flare=1.15, face=0, seed=1):
    """A hanging cloth with rounded folds. `face`: 0 looks to +z; else turned about y."""
    rnd = random.Random(seed); k = n*4; pts = []
    ph = [rnd.uniform(-.5,.5) for _ in range(n+2)]
    ys = [0,.06,.5,1]
    for t in ys:
        for i in range(k+1):
            s = i/k; q = s*n; j = int(q); w = ph[j]*(1-(q-j))+ph[min(j+1,n+1)]*(q-j)
            d = deep*(flare-(flare-.8)*t)*(cos(tau*(q+w*.35))*.5+.5)**.8
            pts.append((x0+(x1-x0)*s+.02*sin(q*2.3)*(1-t), y0+(y1-y0)*t, z+d))
    fs = [(r*(k+1)+i, r*(k+1)+i+1, (r+1)*(k+1)+i+1, (r+1)*(k+1)+i) for r in range(len(ys)-1) for i in range(k)]
    return raw(name, pts, fs, mat, 1.4)


# ---------------------------------------------------------------- lamps
lamps = []


def lamp(kind, x, y, z, power, color, size=.1, aim=None, set_='house', spread=None, h=None):
    li = bpy.data.lights.new('Lamp', kind); li.energy = power; li.color = [((n/255+.055)/1.055)**2.4 for n in bytes.fromhex(color)]
    if kind == 'AREA':
        li.size = size
        if h: li.shape, li.size_y = 'RECTANGLE', h
        if spread: li.spread = spread
    elif kind == 'SPOT': li.spot_size, li.spot_blend, li.shadow_soft_size = spread or 1.2, .8, size
    else: li.shadow_soft_size = size
    o = bpy.data.objects.new('Lamp', li); bpy.context.scene.collection.objects.link(o)
    p = C@frame[-1]@Vector((x,y,z)); o.location = p
    if aim is not None:
        q = C@frame[-1]@Vector(aim); o.rotation_euler = (q-p).to_track_quat('-Z','Y').to_euler()
    lamps.append((o, set_))
    return o


def join(name, objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = name
    return o


def refine(o, cell):
    """No edge longer than `cell`, so that light can change along it; narrow strips are cut three times as rarely."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    for _ in range(7):
        long = [e for e in bm.edges if e.calc_length() > cell and (e.calc_length() > cell*3 or max((f.calc_area()/e.calc_length() for f in e.link_faces), default=0) > .22)]
        if not long: break
        bmesh.ops.subdivide_edges(bm, edges=long, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    bm.to_mesh(o.data); bm.free(); o.data.update()


def engine(samples):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = samples; s.cycles.max_bounces = 6; s.cycles.diffuse_bounces = 5; s.cycles.sample_clamp_indirect = 6
    s.cycles.use_denoising = False
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX','CUDA','NONE'):
        try: prefs.compute_device_type = kind
        except TypeError: continue
        prefs.get_devices()
        if any(d.type == kind for d in prefs.devices):
            for d in prefs.devices: d.use = d.type == kind
            s.cycles.device = 'GPU'; return kind
    s.cycles.device = 'CPU'; return 'CPU'


def dull(on):
    """While light is measured every surface is matt, and bulbs do not count twice."""
    for m in bpy.data.materials:
        if not m.use_nodes or 'Principled BSDF' not in m.node_tree.nodes or m.name not in finishes: continue
        _, metal, rough, light = finishes[m.name]; b = m.node_tree.nodes['Principled BSDF'].inputs
        b['Metallic'].default_value = 0 if on else metal; b['Roughness'].default_value = 1 if on else rough
        b['Emission Strength'].default_value = 0 if on else light
        if 'Specular IOR Level' in b: b['Specular IOR Level'].default_value = 0 if on else .5


def bake(o, mirror=None, samples=384, gain=1.0, screen=1.0, clear=None, soften=None):
    """Measures the light at every corner of o a little inside its face, where no neighbour buries it."""
    me = o.data; n = len(me.loops)
    co = np.empty(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1,3)
    vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi)
    cn = np.empty(n*3, np.float32); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1,3)
    fc = np.empty(len(me.polygons)*3, np.float32); me.polygons.foreach_get('center', fc); fc = fc.reshape(-1,3)
    ls = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_total', ls)
    face = np.repeat(np.arange(len(me.polygons)), ls)
    key = np.column_stack([vi, np.round(cn*40).astype(np.int32)])
    _, first, group = np.unique(key, axis=0, return_index=True, return_inverse=True); group = group.reshape(-1); m = len(first)
    inward = np.zeros((m,3), np.float32); np.add.at(inward, group, fc[face]-co[vi]); inward /= np.bincount(group, minlength=m)[:,None]
    far = np.linalg.norm(inward, axis=1, keepdims=True)+1e-9; inward *= np.minimum(.07, far*.4)/far
    nn = cn[first]; pos = co[vi[first]]+inward+nn*.004
    if mirror is not None:  # behind the entrance the room goes on for the camera: the light of its reflection
        w = -pos[:,1] > mirror; pos[w,1] = -2*mirror-pos[w,1]; nn = nn.copy(); nn[w,1] *= -1
        # Floor and side walls close to the entrance wall: without its shadow, for it is often not there.
        w = (np.abs(nn[:,1]) < .5) & (-pos[:,1] > mirror-.5); pos[w,1] = -(mirror-.5)
    if clear is not None: pos = clear(pos)  # what hangs on a wall must not darken the wall around it
    side = np.cross(nn, np.where(np.abs(nn[:,2:3])<.9, [[0,0,1]], [[1,0,0]])); side /= np.linalg.norm(side, axis=1, keepdims=True); other = np.cross(nn, side)
    e = .0016; tri = np.stack([pos+side*e, pos-side*e*.5+other*e*.87, pos-side*e*.5-other*e*.87], 1).reshape(-1,3)
    pm = bpy.data.meshes.new('Probe'); pm.from_pydata(tri.tolist(), [], np.arange(m*3).reshape(-1,3).tolist())
    pm.materials.append(material('white')); po = bpy.data.objects.new('Probe', pm); bpy.context.scene.collection.objects.link(po)
    for k in ('visible_diffuse','visible_glossy','visible_shadow','visible_transmission','visible_camera'): setattr(po, k, False)
    dull(True); kind = engine(samples); out = []
    b = bpy.context.scene.render.bake; b.target = 'VERTEX_COLORS'; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 0
    for set_ in ('house','screen'):
        for l, s in lamps: l.hide_render = s != set_
        a = pm.color_attributes.new(set_, 'FLOAT_COLOR', 'POINT'); pm.color_attributes.active_color = a; pm.color_attributes.render_color_index = list(pm.color_attributes).index(a)
        bpy.ops.object.select_all(action='DESELECT'); po.select_set(True); bpy.context.view_layer.objects.active = po
        bpy.ops.object.bake(type='DIFFUSE')
        v = np.empty(m*12, np.float32); pm.color_attributes[set_].data.foreach_get('color', v); out.append(v.reshape(m,3,4)[:,:,:3].mean(1))
    for l, s in lamps: l.hide_render = s != 'house'
    dull(False); bpy.data.objects.remove(po, do_unlink=True)
    house, glow = out[0]*gain, out[1]*screen
    if soften is not None: house, glow = soften(co[vi[first]], nn, house), soften(co[vi[first]], nn, glow)
    print('light', o.name, kind, m, 'corners; house mean', house.mean(0).round(3), 'max', house.max().round(2), 'screen mean', glow.mean().round(3), 'max', glow.max().round(2))
    store = lambda name, v: me.color_attributes.new(name, 'FLOAT_COLOR', 'CORNER').data.foreach_set('color', np.column_stack([np.sqrt(np.clip(v/reach,0,1)), np.ones(m)]).astype(np.float32)[group].reshape(-1))
    store('house', house); store('screen', glow); me.color_attributes.active_color_index = 0; me.color_attributes.render_color_index = 0
    return m


def export(o, name):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.export_scene.gltf(filepath=str(assets/(name+'.glb')), export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_active_vertex_color_when_no_material=True)


def look(name, eye, at_, fov=54, size=(1100,700), set_='house', samples=48):
    """A quick picture of the room as the game will stand in it."""
    s = bpy.context.scene; engine(samples); s.cycles.use_denoising = True
    for l, k in lamps: l.hide_render = not (set_ == 'both' or k == set_)
    cam = bpy.data.objects.new('Eye', bpy.data.cameras.new('Eye')); s.collection.objects.link(cam); cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = fov*pi/180
    p, q = C@Vector(eye), C@Vector(at_); cam.location = p; cam.rotation_euler = (q-p).to_track_quat('-Z','Y').to_euler(); s.camera = cam
    s.render.resolution_x, s.render.resolution_y = size; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'JPEG'
    s.world = s.world or bpy.data.worlds.new('Dark'); s.world.use_nodes = True
    if 'Background' in s.world.node_tree.nodes: s.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    s.render.filepath = str(name); bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam, do_unlink=True)


def complete(key, plan, parts, cells=None, drape=None, moving=None, views=(), mirror=True, samples=384):
    """Seats and curtains take their places, the light is measured, everything is written out.
    parts: name -> collection; a part named after a seat is that seat, facing the screen, at the origin.
    moving: name -> the point it turns about. drape: at, z, width as in the game."""
    cells, moving = cells or {}, moving or {}
    name = lambda m: 'seat' if m == key else m
    spots = {}
    for s in [*plan['seats'], *plan.get('pieces',[])]:
        if s.get('model'): spots.setdefault(name(s['model']), []).append(s)
    done = {n: join('cinema-'+key+'-'+n, list(g.objects)) for n, g in parts.items()}
    for n, o in done.items(): refine(o, cells.get(n, 1.0))
    def spot(s):
        y = s['y'] if 'y' in s else sum(s['z'] > e for e in plan['edges'])*plan['rise']
        return C@Matrix.Translation((s['x'],y,s['z']))@Matrix.Rotation(s.get('dir',pi)-pi,4,'Y')@C.inverted()
    copies = {n: [] for n in spots}
    for n, list_ in spots.items():
        for s in list_:
            o = bpy.data.objects.new('Copy', done[n].data); bpy.context.scene.collection.objects.link(o); o.matrix_world = spot(s); copies[n].append(o)
        done[n].hide_render = True
    curtains = []
    if drape:
        for s in (-1,1):
            o = bpy.data.objects.new('Curtain', done['drape'].data); bpy.context.scene.collection.objects.link(o); o.location = C@Vector((s*drape['at'],0,drape['z'])); o.scale = (-s*drape['width'],1,1); curtains.append(o)
        done['drape'].hide_render = True
    if 'look' in sys.argv:
        out = Path(sys.argv[-1])
        for i, (eye, to, *kind) in enumerate(views):
            b = done.get('back')
            if b: b.hide_render = eye[2] > plan['d']/2
            look(out/(key+'-'+'abcdef'[i]+'.jpg'), eye, to, set_=kind[0] if kind else 'house')
        print('TRIS', {n: sum(len(p.vertices)-2 for p in o.data.polygons)*max(1,len(spots.get(n,[0]))) for n, o in done.items()}); sys.exit()
    Z = plan['d']/2 if mirror else None
    for n, o in done.items():
        if n in spots or n == 'drape': continue
        bake(o, Z, samples)
        if n in moving: o.data.transform(Matrix.Translation(-(C@Vector(moving[n]))))
    for n, list_ in spots.items():
        o, k = done[n], len(list_)//2; M = spot(list_[k])
        o.hide_render, copies[n][k].hide_render = False, True; o.data = o.data.copy() if o.data.users > 1 else o.data
        o.data.transform(M); bake(o, None, samples); o.data.transform(M.inverted()); o.hide_render, copies[n][k].hide_render = True, False
    if drape:
        o = done['drape']; o.data = o.data.copy()
        for c_ in curtains: c_.hide_render = True
        M = Matrix.Translation(C@Vector((-drape['at'],0,drape['z']))); o.hide_render = False; o.data.transform(M); bake(o, None, samples); o.data.transform(M.inverted())
    for o in done.values(): o.hide_render = False; export(o, o.name)
    bpy.ops.wm.save_as_mainfile(filepath=str(assets/('cinema-'+key+'.blend')), compress=True)
    print({n: sum(len(p.vertices)-2 for p in o.data.polygons)*max(1,len(spots.get(n,[0]))) for n, o in done.items()})


def curtain(wide, y0, y1, mat, hem, n=22, deep=.11):
    """One half of a curtain from x=0 to `wide`; the game draws it aside by its scale."""
    pts, k = [], n*4
    for t in (0,.05,.3,.65,1):
        for i in range(k+1):
            q = i/4; pts.append((wide*i/k, y0+(y1-y0)*t, deep*(1.2-.35*t)*(cos(tau*(q+.18*sin(q*1.3)))*.5+.5)**.8))
    raw('Cloth', pts, [(r*(k+1)+i, r*(k+1)+i+1, (r+1)*(k+1)+i+1, (r+1)*(k+1)+i) for r in range(4) for i in range(k)], mat, 1.4)
    if hem: e = pts[:k+1]; raw('Hem', [(x,y+u,z+.012) for u in (.03,.17) for x,y,z in e], [(i,i+1,k+2+i,k+1+i) for i in range(k)], hem, 1.4)


def seat_begin(name, parts):
    begin(name); parts[name] = group
