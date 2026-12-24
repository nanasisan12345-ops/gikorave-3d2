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


def save(name):
    bpy.ops.wm.save_as_mainfile(filepath=str(assets/(name+'.blend')),compress=True)
