"""Rounded, smooth-shaded parts for the slot cabinet, medals and chips.
Everything is written in game coordinates (x right, y up, z to the player). The finish
of a surface comes from its material, so the game can light it like metal or lacquer."""
from pathlib import Path
from math import sin, cos, pi, tau, sqrt, atan2
import bpy, bmesh
from mathutils import Matrix, Vector

assets = Path(__file__).resolve().parents[2] / 'assets'
half = pi/2
# name: colour, metallic, roughness, emission strength
finishes = {
    'lacquer': ('0b0a0e', 0, .16, 0), 'satin': ('17151b', 0, .5, 0), 'gold': ('f0b445', 1, .24, 0), 'deepgold': ('b87a22', 1, .36, 0),
    'red': ('8f0b14', 0, .2, 0), 'velvet': ('5a0710', 0, .75, 0), 'chrome': ('d9dde2', 1, .16, 0), 'tray': ('2a2320', .6, .42, 0),
    'white': ('fff8ee', 0, .62, 0), 'orange': ('d9853b', 0, .66, 0), 'brown': ('6b3f28', 0, .7, 0), 'fur': ('100e12', 0, .82, 0),
    'pink': ('f0939c', 0, .6, 0), 'blush': ('ffb3b0', 0, .7, 0), 'eye': ('120c0a', 0, .08, 0), 'spark': ('ffffff', 0, .2, 1), 'amber': ('7a4416', 0, .12, 0),
    'sack': ('d9ac73', 0, .8, 0), 'ribbon': ('c51620', 0, .45, 0), 'ruby': ('d40f24', 0, .08, .25), 'redlight': ('ff2a22', 0, .3, 1), 'stoplight': ('2f8dff', 0, .3, 1),
    'name': ('ffd873', 0, .3, 1), 'ivory': ('f6ead0', 0, .4, 0), 'fishorange': ('f27a1c', 0, .28, 0), 'fishgold': ('ffc247', 0, .3, 0),
    'yarn': ('8a4fc0', 0, .7, 0), 'yarnlight': ('b27fe0', 0, .7, 0), 'blue': ('2f7fd0', 0, .3, 0), 'black': ('08070a', 0, .35, 0),
    'chipblack': ('121114', 0, .42, 0), 'chipred': ('b3131f', 0, .42, 0), 'chipwhite': ('f4f0e8', 0, .42, 0),
}
C = Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
frame = [Matrix()]
group = None


def fresh():
    global group
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    group = None


def begin(name):
    global group
    group = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(group)


def material(name):
    if name not in bpy.data.materials:
        color, metal, rough, light = finishes[name]
        m = bpy.data.materials.new(name)
        rgba = [((n/255+.055)/1.055)**2.4 if n > 10 else n/255/12.92 for n in bytes.fromhex(color)]+[1]
        m.diffuse_color = rgba
        m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        for key, v in (('Base Color', rgba), ('Metallic', metal), ('Roughness', rough), ('Emission Color', rgba), ('Emission Strength', light)):
            b.inputs[key].default_value = v
    return bpy.data.materials[name]


class at:
    """with at(x,y,z,rx,ry,rz): parts are made in a moved and turned frame."""
    def __init__(self, x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
        self.m = Matrix.Translation((x,y,z))@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(s,4)
    def __enter__(self): frame.append(frame[-1]@self.m)
    def __exit__(self, *_): frame.pop()


def finish(me, name, mat, angle=.62):
    me.transform(C@frame[-1])
    if mat: me.materials.append(material(mat))
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=angle)
    me.update()
    o = bpy.data.objects.new(name, me)
    group.objects.link(o)
    return o


def mesh(name, verts, faces, mat, angle=.62):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    return finish(me, name, mat, angle)


def spline(points, n=6, closed=True):
    """Catmull-Rom curve through the points."""
    out, k = [], len(points)
    for i in range(k if closed else k-1):
        p = [Vector(points[(i+j)%k] if closed else points[min(k-1,max(0,i+j))]) for j in (-1,0,1,2)]
        for s in range(n):
            t = s/n
            out.append(tuple(.5*(2*p[1]+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3)))
    if not closed: out.append(tuple(points[-1]))
    return out


def oval(x, y, r, q=None, n=16, turn=0):
    q = q or r
    return [(x+r*cos(a)*cos(turn)-q*sin(a)*sin(turn), y+r*cos(a)*sin(turn)+q*sin(a)*cos(turn)) for a in (tau*i/n for i in range(n))]


def rounded(w, h, r, x=0, y=0, n=4):
    return [(x+cx+r*cos(a0+i*half/n), y+cy+r*sin(a0+i*half/n)) for cx,cy,a0 in
            ((w/2-r,-h/2+r,-half),(w/2-r,h/2-r,0),(-w/2+r,h/2-r,half),(-w/2+r,-h/2+r,pi)) for i in range(n+1)]


def star(x, y, r, q=.42, turn=0, n=5):
    return [(x+(r if i%2==0 else r*q)*sin(turn+i*pi/n), y+(r if i%2==0 else r*q)*cos(turn+i*pi/n)) for i in range(2*n)]


def plate(name, loops, d, mat, bevel=.004, res=1, z=0):
    """Flat shape with holes, thickness d from z towards the player, softened edges."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions, cu.fill_mode = '2D', 'BOTH'
    cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.offset = max(0, d/2-bevel), bevel, res-1, -bevel
    for loop in loops:
        s = cu.splines.new('POLY'); s.points.add(len(loop)-1); s.use_cyclic_u = True
        for p, (u, v) in zip(s.points, loop): p.co = (u, v, 0, 1)
    return solidify(name, cu, z+d/2, mat)


def solidify(name, cu, z, mat):
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o, do_unlink=True)
    me.materials.clear()
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(me); bm.free()
    me.transform(Matrix.Translation((0,0,z)))
    return finish(me, name, mat, .7)


fonts = {}


def words(text, x, y, z, size, d, mat, bevel=.002, font='YuGothB.ttc', res=2, wide=1):
    if font not in fonts: fonts[font] = bpy.data.fonts.load('C:/Windows/Fonts/'+font)
    cu = bpy.data.curves.new(text, 'FONT')
    cu.body, cu.size, cu.extrude, cu.bevel_depth, cu.resolution_u = text, size, max(0,d/2-bevel), bevel, res
    if not bevel: cu.extrude = d/2
    cu.font = fonts[font]; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.offset = .012*size
    with at(x, y, 0):
        frame[-1] = frame[-1]@Matrix.Diagonal((wide,1,1,1))
        return solidify(text, cu, z+d/2, mat)


def rbox(name, x, y, z, w, h, d, mat, b=.008, seg=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.transform(bm, matrix=Matrix.Translation((x,y,z))@Matrix.Diagonal((w,h,d,1)), verts=bm.verts)
    if b: bmesh.ops.bevel(bm, geom=bm.edges, offset=b, segments=seg, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return finish(me, name, mat, .9)


def profile(name, ring, x0, x1, mat, b=.008, seg=2):
    """Side view (z,y) drawn out along x, with softened edges."""
    n = len(ring)
    bm = bmesh.new()
    a = [bm.verts.new((x0,y,z)) for z,y in ring]; c = [bm.verts.new((x1,y,z)) for z,y in ring]
    bm.faces.new(a); bm.faces.new(c[::-1])
    for i in range(n): bm.faces.new((a[i],a[(i+1)%n],c[(i+1)%n],c[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if b: bmesh.ops.bevel(bm, geom=bm.edges, offset=b, segments=seg, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return finish(me, name, mat, .9)


def ball(name, x, y, z, r, mat, ry=None, rz=None, seg=16, rings=10):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1)
    bmesh.ops.transform(bm, matrix=Matrix.Translation((x,y,z))@Matrix.Diagonal((r,ry or r,rz or r,1))@Matrix.Rotation(half,4,'X'), verts=bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return finish(me, name, mat, 3)


def lathe(name, ring, mat, n=24, x=0, y=0, z=0, angle=.62, cap=True):
    """Turn (radius, height) pairs around the vertical axis."""
    v, f = [], []
    for r, h in ring: v += [(x+r*sin(i*tau/n), y+h, z+r*cos(i*tau/n)) for i in range(n)]
    for j in range(len(ring)-1):
        for i in range(n): f.append((j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i))
    if cap and ring[0][0] > 1e-5: f.append(tuple(range(n)))
    if cap and ring[-1][0] > 1e-5: f.append(tuple(range((len(ring)-1)*n, len(ring)*n)))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    return finish(me, name, mat, angle)


def pipe(name, points, r, mat, closed=False, n=8, caps=True):
    """Tube along points; r is a number or one radius for each point."""
    P = [Vector(p) for p in points]; k = len(P); R = r if hasattr(r,'__len__') else [r]*k
    v, f, up = [], [], None
    for i, p in enumerate(P):
        t = (P[(i+1)%k]-P[i-1] if closed else P[min(k-1,i+1)]-P[max(0,i-1)]).normalized()
        if up is None: up = t.orthogonal().normalized()
        up = (up-t*up.dot(t)).normalized(); s = t.cross(up)
        v += [p+R[i]*(cos(a)*up+sin(a)*s) for a in (tau*j/n for j in range(n))]
    for i in range(k if closed else k-1):
        a, b = i*n, (i+1)%k*n
        # A closed loop may come back turned; join the nearest corner.
        q = min(range(n), key=lambda q:(v[b+q]-v[a]).length) if closed and i == k-1 else 0
        f += [(a+j, a+(j+1)%n, b+(j+1+q)%n, b+(j+q)%n) for j in range(n)]
    if not closed and caps: f += [tuple(range(n))[::-1], tuple(range((k-1)*n, k*n))]
    return mesh(name, v, f, mat, 1.2)


def outline(name, loop, z, r, mat, n=6):
    return pipe(name, [(x,y,z) for x,y in loop], r, mat, True, n)


pad = [(0,.30),(.16,.24),(.30,.06),(.47,-.13),(.50,-.34),(.36,-.47),(.17,-.42),(0,-.38),(-.17,-.42),(-.36,-.47),(-.50,-.34),(-.47,-.13),(-.30,.06),(-.16,.24)]
toes = [(-.50,.24,.155,.215,.42),(-.185,.56,.165,.235,.12),(.185,.56,.165,.235,-.12),(.50,.24,.155,.215,-.42)]


def paw_loops(x=0, y=0, s=1, turn=0, fine=2, n=10):
    c, d = cos(turn), sin(turn)
    loops = [spline(pad, fine)]+[oval(a,b,r,q,n,t) for a,b,r,q,t in toes]
    return [[(x+s*(u*c-v*d), y+s*(u*d+v*c)) for u,v in l] for l in loops]


def paw(x, y, z, s, mat, d=.004, turn=0, fine=1, n=7):
    """Small flat paw: a low dome for each pad, so it still catches the light."""
    for l in paw_loops(x,y,s,turn,fine,n): cushion('Paw',l,z-.0005,d*1.4,mat,2)


def cushion(name, loop, z, h, mat, rings=3):
    """Domed relief over an outline."""
    cx = sum(p[0] for p in loop)/len(loop); cy = sum(p[1] for p in loop)/len(loop); n = len(loop); v, f = [], []
    for j in range(rings):
        t = half*j/rings
        v += [(cx+(x-cx)*cos(t), cy+(y-cy)*cos(t), z+h*sin(t)) for x,y in loop]
    v.append((cx,cy,z+h))
    for j in range(rings-1): f += [(j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i) for i in range(n)]
    f += [((rings-1)*n+i, (rings-1)*n+(i+1)%n, rings*n) for i in range(n)]
    return mesh(name, v, f, mat, 1.4)


sitting = [(-.03,.62),(.02,.50),(.10,.50),(.15,.62),(.19,.46),(.20,.32),(.14,.20),(.17,.08),(.25,-.10),(.28,-.32),(.36,-.46),(.48,-.44),(.55,-.28),(.50,-.08),(.45,.08),(.52,.14),(.58,.02),(.64,-.24),(.57,-.52),(.40,-.62),(.10,-.62),(-.22,-.62),(-.26,-.55),(-.16,-.50),(-.15,-.30),(-.16,-.08),(-.10,.12),(-.10,.22),(-.17,.32),(-.13,.46)]
catface = [(-.52,.12),(-.56,-.14),(-.40,-.38),(-.16,-.48),(.16,-.48),(.40,-.38),(.56,-.14),(.52,.12),(.50,.34),(.52,.62),(.34,.50),(.20,.36),(-.20,.36),(-.34,.50),(-.52,.62),(-.50,.34)]


def scaled(loop, s, x=0, y=0): return [(x+s*a, y+s*b) for a,b in loop]


def kitty(fur='white', left='brown', right='orange', iris='amber', sack=True, seg=64):
    """A sitting cat with a crown, about .45 tall. The sack of medals is optional."""
    ball('Body',0,-.02,0,.105,fur,.115,.085,24,14)
    head=ball('Head',0,.165,.012,.128,None,.108,.105,seg,seg*5//8)
    for m in (fur,right,left): head.data.materials.append(material(m))
    inv=(C@frame[-1]).inverted()
    for p in head.data.polygons:
        q=inv@p.center; u,v,w=q.x/.128,(q.y-.165)/.108,(q.z-.012)/.105
        edge=.17+.42*max(0,.35-v)+.03*sin(v*21)
        if v>-.18+.10*sin(u*9) and abs(u)>edge or w<-.35 and v>-.3: p.material_index=2 if u<0 else 1
    for s in (-1,1):
        with at(s*.082,.255,0,0,s*.15,s*-.32):
            e=spline([(-.044,-.03),(-.034,.03),(-.004,.076),(.004,.076),(.034,.03),(.044,-.03)],4,False)
            plate('Cat ear',[e],.036,right if s>0 else left,.011,2,-.018)
            cushion('Cat ear in',[(a*.6,b*.66) for a,b in e],.0185,.003,'pink',2)
        # eyes sit into the face and look forward
        ball('Eye',s*.052,.166,.104,.0235,'eye',.0295,.015,18,12)
        ball('Iris',s*.052,.158,.1105,.0165,iris,.017,.0105,14,8)
        ball('Pupil',s*.052,.164,.1135,.0115,'eye',.0165,.0095,12,8)
        ball('Spark',s*.052+.008,.178,.1215,.0062,'spark',seg=8,rings=6)
        ball('Spark',s*.052-.009,.156,.1215,.0032,'spark',seg=6,rings=4)
        ball('Cheek',s*.026,.127,.106,.030,fur,.022,.021,14,8)
        ball('Blush',s*.083,.128,.086,.016,'blush',.010,.012,10,6)
        for j in (-1,0,1): pipe('Whisker',[(s*.045,.128+.004*j,.122),(s*.10,.129+.012*j,.118),(s*.145,.127+.024*j,.098)],[.0013,.0012,.0006],fur,n=4,caps=False)
        pipe('Mouth',[(0,.118,.127),(s*.010,.110,.127),(s*.022,.113,.124)],.0018,'brown',n=5)
        # arms around the sack, feet with pink pads
        pipe('Arm',spline([(s*.085,.045,.03),(s*.105,.0,.065),(s*.078,-.018,.105)],5,False),[.030]*6+[.031]*5,fur,n=10)
        ball('Hand',s*.070,-.016,.112,.034,fur,.032,.030,14,10)
        for j in (-1,0,1): pipe('Finger',[(s*.070+j*.013,-.022,.139),(s*.070+j*.013,-.006,.142)],.0011,'brown',n=4)
        ball('Leg',s*.082,-.105,.045,.047,fur,.040,.055,16,10)
        ball('Foot',s*.092,-.118,.098,.036,fur if s<0 else right,.040,.026,16,10)
        with at(s*.092,-.118,.1225):
            for l in paw_loops(0,-.004,.026,0,1,7): cushion('Foot pad',l,0,.0035,'pink',2)
    ball('Nose',0,.131,.1285,.0088,'pink',.0062,.006,10,6)
    if not sack:
        for s in (-1,1): plate('Bow tie',[[(0,.052),(s*.05,.082),(s*.05,.026)]],.016,'ribbon',.005,2,.088)
        ball('Tie knot',0,.054,.098,.012,'ribbon',seg=10,rings=6)
    if sack:
        ball('Sack',0,-.070,.092,.088,'sack',.072,.062,24,14)
        pipe('Sack neck',[(.070*cos(a),-.014+.006*sin(a*5),.096+.045*sin(a)) for a in (tau*i/20 for i in range(20))],.014,'sack',True,8)
        pipe('Sack ribbon',[(.074*cos(a),-.030,.095+.050*sin(a)) for a in (tau*i/20 for i in range(20))],.0065,'ribbon',True,6)
        for i in range(9):
            a=i*2.4; r=.018*sqrt(i)
            with at(r*cos(a),.004+.010*(i%3),.100+r*.62*sin(a),.5+.5*sin(i*3),0,.4*cos(i*5)): lathe('Coin',[(0,-.0035),(.021,-.0035),(.022,0),(.021,.0035),(.016,.0035),(.015,.0022),(0,.0022)],'gold',14)
    with at(0,.268,.006,-.06):
        lathe('Crown band',[(.044,0),(.047,.004),(.047,.014),(.044,.018),(.040,.018),(.040,0)],'gold',24)
        for i in range(6):
            a=i*tau/6; u,w=.0445*sin(a),.0445*cos(a)
            pipe('Crown point',[(u*1.02,.012,w*1.02),(u*1.16,.036,w*1.16),(u*1.28,.056,w*1.28)],[.013,.008,.0025],'gold',n=6)
            ball('Crown pearl',u*1.30,.059,w*1.30,.0062,'gold',seg=8,rings=6)
            ball('Crown gem',u*1.07,.009,w*1.07,.0055,'ruby',seg=8,rings=6)
        ball('Crown cap',0,.018,0,.036,'ruby',.030,seg=14,rings=8)
    pipe('Tail',spline([(-.07,-.10,-.02),(-.15,-.115,.0),(-.185,-.075,.02),(-.165,-.035,.03)],5,False),[.022]*10+[.021]*6,right,n=10)


def pack(name, keep=1):
    """Join the collection and write it with its smooth normals; keep < 1 thins it out."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in group.objects: o.select_set(True)
    bpy.context.view_layer.objects.active = group.objects[0]
    bpy.ops.object.duplicate(); bpy.ops.object.join()
    baked = bpy.context.view_layer.objects.active
    if keep < 1:
        m = baked.modifiers.new('Thin','DECIMATE'); m.ratio = keep
        bpy.ops.object.modifier_apply(modifier='Thin')
    baked.data.calc_loop_triangles()
    print('TRIS', name, len(baked.data.loop_triangles))
    bpy.ops.export_scene.gltf(filepath=str(assets/(name+'.glb')), export_format='GLB', use_selection=True,
                              export_normals=True, export_texcoords=False, export_animations=False)
    bpy.data.objects.remove(baked, do_unlink=True)


def save(name):
    bpy.ops.wm.save_as_mainfile(filepath=str(assets/(name+'.blend')), compress=True)
