"""Extra primitives for the room interiors. Loaded after scenery.py by each room script."""
exec((Path(__file__).parent/'scenery.py').read_text(encoding='utf-8'))
from mathutils import Matrix

# Goods share one shape. The game swaps this marker for the colour of each package.
TINT = 'ff00ff'


def turn(name, profile, paint, x=0, y=0, z=0, n=14, sx=1, sz=1):
    """Revolve (height, radius) pairs, listed from the lower outside edge upwards."""
    verts, faces = [], []
    for j,(h,r) in enumerate(profile):
        for i in range(n):
            a=i*tau/n
            verts.append((x+sx*r*sin(a),y+h,z+sz*r*cos(a)))
            if j:
                p,q=j*n+i,j*n+(i+1)%n
                faces.append((p-n,q-n,q,p))
    return part(name,verts,faces,paint)


def slab(name, points, y, h, paint):
    """Extrude an outline in the floor plane. Points run counter-clockwise from above."""
    n=len(points)
    faces=[tuple(range(n)),tuple(reversed(range(n,2*n)))]
    for i in range(n):
        j=(i+1)%n
        faces.append((i+n,j+n,j,i))
    return part(name,[(px,y+h,pz) for px,pz in points]+[(px,y,pz) for px,pz in points],faces,paint)


def rounded(w, h, r, x=0, y=0, n=4):
    """Counter-clockwise rounded rectangle for extrude()."""
    pts=[]
    for cx,cy,a0 in [(w/2-r,-h/2+r,-pi/2),(w/2-r,h/2-r,0),(-w/2+r,h/2-r,pi/2),(-w/2+r,-h/2+r,pi)]:
        for i in range(n+1):
            a=a0+i*pi/2/n
            pts.append((x+cx+r*cos(a),y+cy+r*sin(a)))
    return pts


def move(objects, x=0, y=0, z=0, yaw=0):
    """Place finished parts, in game coordinates."""
    m=Matrix.Translation((x,-z,y))@Matrix.Rotation(yaw,4,'Z')
    for obj in objects:
        obj.data.transform(m)


class Placed:
    """with Placed(x,y,z,yaw): build around the origin, then move the whole piece."""
    def __init__(self,x=0,y=0,z=0,yaw=0):
        self.to=(x,y,z,yaw)
    def __enter__(self):
        self.before=set(group.objects)
    def __exit__(self,*_):
        bpy.context.view_layer.update()
        fresh=[o for o in group.objects if o not in self.before]
        for o in fresh:
            o.data.transform(o.matrix_basis)
            o.matrix_basis=Matrix()
        move(fresh,*self.to)


def pane(name, x, y, z, w, h, paint, yaw=0, alpha=.16):
    """Single glass quad. glass_ materials stay transparent in the game."""
    c,s=cos(yaw)*w/2,sin(yaw)*w/2
    obj=part(name,[(x-c,y-h/2,z+s),(x+c,y-h/2,z-s),(x+c,y+h/2,z-s),(x-c,y+h/2,z+s)],[(0,1,2,3)],paint)
    m=bpy.data.materials[paint]
    m.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=alpha
    m.surface_render_method='DITHERED'
    return obj


def upright(objects, x=0, y=0, z=0):
    """Tip parts made with turn() so their axis points out of a wall (+Z)."""
    for obj in objects:
        obj.data.transform(Matrix.Rotation(pi/2,4,'X'))
    move(objects,x,y,z)


def lettering(text, x, y, z, size, depth, paint, slant=0, spacing=1, yaw=0):
    """Raised letters facing +Z, centred on x,y. Uses Blender's bundled font."""
    curve=bpy.data.curves.new(text,'FONT')
    curve.body,curve.size,curve.extrude=text,size,depth/2
    curve.resolution_u,curve.shear,curve.space_character=2,slant,spacing
    curve.align_x,curve.align_y='CENTER','CENTER'
    source=bpy.data.objects.new(text,curve)
    bpy.context.scene.collection.objects.link(source)
    bpy.context.view_layer.update()
    mesh=bpy.data.meshes.new_from_object(source.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    c,s=cos(yaw),sin(yaw)
    points=[(x+v.co.x*c+v.co.z*s,y+v.co.y,z-v.co.x*s+v.co.z*c) for v in mesh.vertices]
    faces=[tuple(p.vertices) for p in mesh.polygons]
    bpy.data.objects.remove(source,do_unlink=True)
    return part('Letters',points,faces,paint)


def crate(name, w, h, wood, frame, bolt):
    """Slatted box with corner posts and a V brace on every side."""
    box(name,0,h/2,0,w*.94,h*.96,w*.94,wood)
    for i in range(4):
        with Placed(0,0,0,i*pi/2):
            for s in [-1,1]:
                box(name+' post',s*(w/2-.045),h/2,w/2-.02,.09,h,.04,frame)
                beam(name+' brace',(s*(w/2-.09),h*.86,w/2-.02),(0,h*.14,w/2-.02),.05,frame)
            for y in [.045,h-.045]:box(name+' rail',0,y,w/2-.018,w-.09,.09,.036,frame)
    box(name+' lid',0,h+.012,0,w,.03,w,frame)
    for i in range(4):box(name+' slat',(i-1.5)*w*.235,h+.03,0,w*.215,.014,w*.96,wood)
    for s in [-1,1]:
        for t in [-1,1]:box(name+' bolt',s*w*.43,h+.042,t*w*.43,.028,.014,.028,bolt)


def save(name):
    bpy.ops.wm.save_as_mainfile(filepath=str(assets/(name+'.blend')),compress=True)
