"""The bedding of the keeper's room: dropped onto the bed by Blender as real cloth, so that its folds are those of cloth.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/keeper_cloth.py
Writes assets/keeper-quilt.npz, which keeper_room.py takes over. Frame as in src/keeper-room-plan.js."""
import bpy, bmesh, json, subprocess, sys
import numpy as np
from math import *
from pathlib import Path
from mathutils import Vector, noise
root = Path(__file__).resolve().parents[2]
P = json.loads(subprocess.run(['node','--input-type=module','-e',"import('./src/keeper-room-plan.js').then(m=>console.log(JSON.stringify(m)))"], cwd=root, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
B = P['bed']; X0, X1, Y0, Y1, TOP = B['x0'], B['x1'], B['y0'], B['y1'], B['top']
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; out = {}

def obj(name, v, f):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); o = bpy.data.objects.new(name, me); S.collection.objects.link(o); return o
def solid_box(name, x0, x1, y0, y1, z0, z1, r=.05):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = ((x0+x1)/2+v.co.x*(x1-x0), (y0+y1)/2+v.co.y*(y1-y0), (z0+z1)/2+v.co.z*(z1-z0))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r, segments=4, profile=.5, affect='EDGES'); me = bpy.data.meshes.new(name); bm.to_mesh(me); o = bpy.data.objects.new(name, me); S.collection.objects.link(o); return o
def hard(o, thick=.012):
    m = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = thick; o.collision.cloth_friction = 12; return o
def sheet(name, x0, x1, y0, y1, z, n, turn=0, puff=0, cells=0):
    """A flat cloth; with puff > 0 it is two layers sewn together at the rim, to be blown up."""
    nx = max(2, round((x1-x0)/n)); ny = max(2, round((y1-y0)/n)); cx, cy = (x0+x1)/2, (y0+y1)/2; v = []; f = []
    def pt(i, j, dz): x = x0+(x1-x0)*i/nx-cx; y = y0+(y1-y0)*j/ny-cy; return (cx+x*cos(turn)-y*sin(turn), cy+x*sin(turn)+y*cos(turn), z+dz+.02*noise.noise(Vector((x*3,y*3,4))))
    idx = {}
    for s in ((0,1) if puff else (0,)):
        for j in range(ny+1):
            for i in range(nx+1):
                rim = i in (0,nx) or j in (0,ny) or cells and (i%cells == 0 or (j+(cells//2 if (i//cells)%2 else 0))%cells == 0)
                if s and rim: idx[s,i,j] = idx[0,i,j]; continue
                idx[s,i,j] = len(v); v.append(pt(i,j,(.012 if s else -.012) if puff and not rim else 0))
        q = [(idx[s,i,j],idx[s,i+1,j],idx[s,i+1,j+1],idx[s,i,j+1]) for j in range(ny) for i in range(nx)]
        f += q if s or not puff else [t[::-1] for t in q]
    if cells:      # how far a corner is from the seams around its chamber
        b = np.zeros(len(v),np.float32)
        for (s,i,j),q in idx.items():
            if s: b[q] = (sin(pi*(i%cells)/cells)*sin(pi*((j+(cells//2 if (i//cells)%2 else 0))%cells)/cells))**.55
        out[name+'_b'] = b
    return obj(name, v, f), len(v)
def cloth(o, mass, stiff, bend, pressure=0, self_=True, shrink=0):
    m = o.modifiers.new('k', 'CLOTH'); s = m.settings; s.quality = 8; s.mass = mass; s.tension_stiffness = s.compression_stiffness = stiff; s.shear_stiffness = stiff*.4; s.bending_stiffness = bend; s.air_damping = 2; s.tension_damping = s.compression_damping = 8
    if pressure: s.use_pressure = True; s.uniform_pressure_force = pressure; s.shrink_min = shrink
    c = m.collision_settings; c.collision_quality = 4; c.distance_min = .008; c.use_self_collision = self_; c.self_distance_min = .007; c.self_friction = 8; return m
def run(o, frames, name):
    m = o.modifiers['k']; m.point_cache.frame_start = 1; m.point_cache.frame_end = frames; S.frame_start = 1; S.frame_end = frames
    for i in range(1, frames+1): S.frame_set(i)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); v = np.array([tuple(x.co) for x in me.vertices], np.float32); f = np.array([tuple(p.vertices) for p in me.polygons], np.int32)
    out[name+'_v'] = v; out[name+'_f'] = f; print(name, len(v), 'z', v[:,2].min().round(3), v[:,2].max().round(3), flush=True)
    k = obj(name+'_still', v.tolist(), f.tolist()); o.hide_render = True; bpy.data.objects.remove(o, do_unlink=True); return k

hard(solid_box('mattress', X0+.06, X1, Y0+.03, Y1-.03, .12, TOP, .07)); hard(solid_box('floor', -6, 3, -5, 1, -.3, 0, .01)); hard(solid_box('head', X0-.3, X0+.04, Y0-.1, Y1+.1, 0, 1.05, .02))
# Feathers between two sheets. It covers the lower two thirds and is thrown back at the top.
S.frame_set(1)
q, _ = sheet('quilt', X0+.74, X1+.36, Y0-.36, Y1+.36, TOP+.18, .030, .03, 1, 13); cloth(q, .24, 9, .25, 5.2, True, -.16); q = hard(run(q, 60, 'quilt'), .010)
np.savez_compressed(root/'assets'/'keeper-quilt.npz', **out); print('DONE')