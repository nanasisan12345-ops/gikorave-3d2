"""Stone, timber and bamboo colours with round bars, balls and loose sheets.
Shared by the shrine and festival scripts. Loads barware.py."""
exec((Path(__file__).parent/'barware.py').read_text(encoding='utf-8'))
red,red2,black='b81413','8d0d10','201f22'
st1,st2,st3,st4='8c8d90','77787c','64656a','a3a4a6'
slate,slate2,slate3='47484c','3c3d41','2f3034'
plank,plank2,plank3='6f4b4a','5e3f40','4a3032'
tile1,tile2,tile3='858a90','70757c','5b6068'
timber,timber2,timber3='8a5a34','6b4226','a87446'
cane,cane2,cane3='b59a4c','93793a','7b642e'


def tube(name,pts,radii,paint,n=6,ends=(True,True)):
    """Tapered round bar through a list of points."""
    P=[Vector(p) for p in pts];verts=[];faces=[];u=None
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized()
        if u is None:u=t.cross(Vector((0,0,1)) if abs(t.z)<.9 else Vector((1,0,0)))
        u=(u-t*u.dot(t)).normalized();v=t.cross(u)
        for k in range(n):verts.append(tuple(p+radii[i]*(cos(k*tau/n)*u+sin(k*tau/n)*v)))
        if i:
            a=(i-1)*n
            for k in range(n):q=(k+1)%n;faces.append((a+k,a+q,a+n+q,a+n+k))
    if ends[0]:faces.append(tuple(reversed(range(n))))
    if ends[1]:faces.append(tuple(range(len(verts)-n,len(verts))))
    return part(name,verts,faces,paint)


def ball(name,x,y,z,rx,ry,rz,paint,n=12,m=7):
    return turn(name,[(-ry*cos(pi*j/m),max(.002,sin(pi*j/m))) for j in range(m+1)],paint,x,y,z,n,rx,rz)


def sheet(name,quads,paint,both=False):
    """Loose quads or triangles joined into one part."""
    verts=[];faces=[]
    for q in quads:
        b=len(verts);verts+=q;f=tuple(range(b,b+len(q)));faces.append(f)
        if both:faces.append(f[::-1])
    return part(name,verts,faces,paint)


def stone_block(name,x,y,z,w,h,d,paint,b=.05):
    """Block with a bevelled top edge, so stone does not read as a plain box."""
    v=[(x+i*w/2,y+o,z+k*d/2) for o in (0,h-b) for i,k in ((-1,1),(1,1),(1,-1),(-1,-1))]
    v+=[(x+i*(w/2-b),y+h,z+k*(d/2-b)) for i,k in ((-1,1),(1,1),(1,-1),(-1,-1))]
    f=[(a,a%4+(a//4)*4,0,0) for a in ()]
    for r in (0,4):
        for k in range(4):q=(k+1)%4;f.append((r+k,r+q,r+4+q,r+4+k))
    f.append((8,9,10,11))
    return part(name,v,f,paint)
