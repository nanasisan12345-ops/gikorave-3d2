"""Shared parts of the town's shop fronts. Lengths in metres; the street is on +Z
and the wall line is z=0. Used by shopfronts.py and townshops.py."""
exec((Path(__file__).parent/'scenery.py').read_text(encoding='utf-8'))
rnd = Random(12)
half = pi/2


def solid(name, ring, a, b, put, color):
    """Extrude a ring (u,v) along w; put() turns (u,v,w) into game coordinates."""
    n = len(ring)
    if sum(ring[i][0]*ring[(i+1)%n][1]-ring[(i+1)%n][0]*ring[i][1] for i in range(n)) < 0:
        ring = ring[::-1]
    faces = [tuple(reversed(range(n))), tuple(range(n,2*n))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return part(name, [put(u,v,w) for w in (a,b) for u,v in ring], faces, color)


def front(name, ring, z0, z1, color):
    """A shape seen from the street, points are (x,y)."""
    return solid(name, ring, z0, z1, lambda u,v,w:(u,v,w), color)


def side(name, ring, x0, x1, color):
    """A profile seen from the side, points are (z,y)."""
    return solid(name, [(-z,y) for z,y in ring], x0, x1, lambda u,v,w:(w,v,-u), color)


def plan(name, ring, y0, y1, color):
    """A floor plan, points are (x,z)."""
    return solid(name, [(x,-z) for x,z in ring], y0, y1, lambda u,v,w:(u,w,-v), color)


def block(name, x0, x1, y0, y1, z0, z1, color):
    return box(name,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,abs(z1-z0),color)


def oval(x,y,r,q=None,n=20,a0=0,a1=tau):
    q=q or r;m=n if a1-a0>6.2 else n+1
    return [(x+r*cos(a0+(a1-a0)*i/n),y+q*sin(a0+(a1-a0)*i/n)) for i in range(m)]


def archway(x,y0,spring,r,n=12):
    return [(x-r,y0),(x+r,y0)]+oval(x,spring,r,n=n,a0=0,a1=pi)


def hoop(name,x,y,r0,r1,z0,z1,color,n=14,foot=None):
    """Half ring standing on two legs down to foot."""
    for i in range(n):
        a,b=pi*i/n,pi*(i+1)/n
        front(name,[(x+r*cos(t),y+r*sin(t)) for r,t in ((r0,a),(r1,a),(r1,b),(r0,b))],z0,z1,color)
    if foot is not None:
        for s in (-1,1):block(name,*sorted((x+s*r0,x+s*r1)),foot,y,z0,z1,color)


def post(name,x,y0,y1,z,r,color,n=10,top=None):
    top=r if top is None else top
    v=[(x+q*cos(i*tau/n),y,z+q*sin(i*tau/n)) for q,y in ((r,y0),(top,y1)) for i in range(n)]
    return part(name,v,[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]+[tuple(range(n)),tuple(range(2*n-1,n-1,-1))],color)


def dome(name,x,y,z,r,h,color,n=14,rings=4,lower=False):
    v=[];s=-1 if lower else 1
    for j in range(rings):
        t=half*j/rings
        v+=[(x+r*cos(t)*cos(i*tau/n),y+s*h*sin(t),z+r*cos(t)*sin(i*tau/n)) for i in range(n)]
    v.append((x,y+s*h,z));f=[]
    for j in range(rings-1):
        for i in range(n):f.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
    f+=[((rings-1)*n+i,rings*n,(rings-1)*n+(i+1)%n) for i in range(n)]+[tuple(range(n))]
    return part(name,v,f if not lower else [tuple(reversed(q)) for q in f],color)


def window(x,y,z,w,h,cols,rows,frame,light,t=.06,sill=None):
    """Glass set 8cm into its frame, with real bars standing in front."""
    box('Glass',x,y,z-.05,w,h,.03,light)
    for s in (-1,1):
        box('Jamb',x+s*(w/2+t/2),y,z,t,h+2*t,.16,frame);box('Head',x,y+s*(h/2+t/2),z,w,t,.16,frame)
    for i in range(1,cols):box('Bar',x+w*(i/cols-.5),y,z,t*.62,h,.07,frame)
    for i in range(1,rows):box('Bar',x,y+h*(i/rows-.5),z,w,t*.62,.06,frame)
    if sill:box('Sill',x,y-h/2-t-.04,z+.07,w+.28,.09,.27,sill)


def tiled(x0,x1,za,ya,zb,yb,color,roll,step=.27,t=.11):
    """A roof slope from its ridge (za,ya) to its eave (zb,yb) with round tiles."""
    side('Slope',[(za,ya),(zb,yb),(zb,yb-t),(za,ya-t)],x0,x1,color)
    n=round((x1-x0)/step)
    for i in range(n+1):
        x=x0+(x1-x0)*i/n;beam('Tile roll',(x,ya+.02,za),(x,yb+.02,zb),.085,roll)
    beam('Eave',(x0,yb-.03,zb),(x1,yb-.03,zb),.12,roll)


def leafpot(x,z,s=1):
    post('Pot',x,0,.4*s,z,.2*s,'a4553c',9,.27*s)
    for i in range(7):
        a=i*2.4;dome('Leaves',x+.13*s*cos(a),.4*s+.05*(i%3),z+.13*s*sin(a),.17*s,.3*s,('4e894a','6fa24b','3d7748')[i%3],6,2)


def lean(first,angle,y,z):
    """Tip everything made since the given part towards the street."""
    c=Vector((0,-z,y));m=Matrix.Translation(c)@Matrix.Rotation(angle,4,'X')@Matrix.Translation(-c)
    for obj in list(group.objects)[first:]:obj.data.transform(m)


slate,roll='4a5566','5d6a7d'


def ring(name,x,y,r0,r1,z0,z1,color,n=10,q=1):
    """Flat ring seen from the street."""
    v=[(x+r*cos(i*tau/n),y+q*r*sin(i*tau/n),z) for z in (z0,z1) for r in (r0,r1) for i in range(n)];f=[]
    for i in range(n):
        j=(i+1)%n
        f+=[(2*n+i,3*n+i,3*n+j,2*n+j),(n+i,n+j,3*n+j,3*n+i),(j,i,2*n+i,2*n+j),(i,j,n+j,n+i)]
    return part(name,v,f,color)


def wall(x0,x1,y0,y1,z0,z1,color,holes=()):
    """Masonry between true openings (x0,x1,y0,y1)."""
    xs=sorted({x0,x1,*[max(x0,min(x1,v)) for h in holes for v in h[:2]]})
    for a,b in zip(xs,xs[1:]):
        if b-a<.004:continue
        y=y0
        for h in sorted((h for h in holes if h[0]<(a+b)/2<h[1]),key=lambda h:h[2]):
            if h[2]-y>.004:block('Wall',a,b,y,h[2],z0,z1,color)
            y=max(y,h[3])
        if y1-y>.004:block('Wall',a,b,y,y1,z0,z1,color)


def shell(w,h,color,holes,back=.9,light='glow_ffe0a8',floor='a79c92',sides=None):
    """Solid body with lit rooms behind the openings of its front wall."""
    block('Body',-w,w,0,h,-5.78,-back,sides or color);wall(-w,w,0,h,-back,0,color,holes)
    for q in holes:
        a,b,c,d=q[:4];block('Room',a,b,c,d,-back,-back+.03,q[4] if len(q)>4 else light)
        if c<.2:block('Floor',a,b,c,c+.05,-back,.02,floor)


def flank(w,ys,frame,light='7d98a0',z=-2.9,s=1.5,h=1.1):
    """Windows on the two side walls."""
    for x in (-w,w):
        for y in ys:
            box('Side frame',x,y,z,.08,h+.16,s+.16,frame);box('Side glass',x,y,z,.11,h,s,light)
            box('Side bar',x,y,z,.14,h,.05,frame);box('Side bar',x,y,z,.14,.05,s,frame)


def glaze(x0,x1,y0,y1,cols,rows,frame,z=0,t=.07):
    """Open window frame, so the goods behind it are seen."""
    for x in (x0+t/2,x1-t/2):box('Frame',x,(y0+y1)/2,z,t,y1-y0,.12,frame)
    for y in (y0+t/2,y1-t/2):box('Frame',(x0+x1)/2,y,z,x1-x0,t,.12,frame)
    for i in range(1,cols):box('Bar',x0+(x1-x0)*i/cols,(y0+y1)/2,z,t*.6,y1-y0,.07,frame)
    for i in range(1,rows):box('Bar',(x0+x1)/2,y0+(y1-y0)*i/rows,z,x1-x0,t*.6,.06,frame)


def entry(kind,frame,light='glow_ffe0a0',w=1.3,h=2.35,z=-.1,panel=None):
    """Two leaves in the doorway: slide, glass or solid."""
    panel=panel or frame
    for s in (-1,1):
        x=s*w/4
        if kind=='solid':
            box('Leaf',x,h/2,z,w/2-.02,h,.09,panel);box('Leaf light',x,h*.7,z+.05,w/2-.24,h*.34,.02,light)
            box('Leaf press',x,h*.24,z+.05,w/2-.22,h*.26,.02,frame);box('Knob',s*.09,h*.46,z+.09,.05,.22,.07,gold)
            continue
        box('Leaf light',x,h*.58,z-.03,w/2-.04,h*.8,.02,light)
        for q in (.03,w/2-.03):box('Stile',s*q,h/2,z,.06,h,.06,frame)
        for y in ((.05,h-.04) if kind=='glass' else (.05,h*.27,h*.46,h*.64,h*.82,h-.04)):box('Rail',x,y,z,w/2,.06,.05,frame)
        if kind=='glass':box('Pull',s*.1,h*.48,z+.06,.035,.5,.05,gold)
        else:
            box('Leaf panel',x,h*.14,z,w/2-.06,h*.23,.04,panel)
            for i in (1,2):box('Stile',s*(w/6*i),h*.62,z,.03,h*.72,.04,frame)


def goods(kind,x0,x1,y,z,n,cols):
    """A row of stock standing on a shelf."""
    for i in range(n):
        x=x0+(x1-x0)*(i+.5)/n;c=cols[(i*3+n)%len(cols)];g=(x1-x0)/n
        if kind=='bottle':post('Bottle',x,y,y+.22,z,min(.07,g*.38),c,6);post('Neck',x,y+.22,y+.36,z,.025,c,5)
        elif kind=='jar':post('Jar',x,y,y+.24,z,min(.1,g*.42),c,8);post('Lid',x,y+.24,y+.29,z,min(.085,g*.36),wood,8)
        elif kind=='book':h=.24+.05*((i*5)%3);box('Book',x,y+h/2,z,g*.86,h,.18,c)
        elif kind=='box':h=.16+.05*((i*3)%3);box('Packet',x,y+h/2,z,g*.78,h,.2,c)
        elif kind=='ball':dome('Round',x,y,z,min(.12,g*.46),.17,c,7,2)
        elif kind=='cup':post('Cup',x,y,y+.13,z,.045,c,7,.08)
        elif kind=='bloom':
            post('Pail',x,y,y+.2,z,.08,'9fb2b0',7,.11);dome('Leaves',x,y+.16,z,.15,.16,'4e894a',6,2)
            for j in range(3):dome('Bloom',x+.1*cos(j*2.1+i),y+.27+.04*j,z+.07+.07*sin(j*2.1+i),.1,.12,c,6,2)


def shelves(kind,x0,x1,ys,z,n,cols,board=None):
    for j,y in enumerate(ys):
        box('Shelf',(x0+x1)/2,y-.03,z,x1-x0,.05,.28,board or wood);goods(kind,x0+.04,x1-.04,y,z,n-(j%2),cols[j%len(cols):]+cols[:j%len(cols)])


def canvas(x0,x1,y,d,drop,cols,n,z=0,lip=.2):
    """Straight striped awning."""
    for i in range(n):
        a=x0+(x1-x0)*i/n;b=x0+(x1-x0)*(i+1)/n;c=cols[i%len(cols)]
        side('Awning',[(z,y),(z+d,y-drop),(z+d,y-drop-.05),(z,y-.06)],a,b,c);block('Valance',a,b,y-drop-lip,y-drop,z+d-.03,z+d,c)


def noren(x0,x1,y,h,z,n,color,mark=None):
    beam('Noren pole',(x0-.08,y,z),(x1+.08,y,z),.05,wood);g=(x1-x0)/n
    for i in range(n):
        x=x0+g*(i+.5);box('Noren',x,y-h/2,z,g*.93,h,.025,color)
        if mark:front('Noren mark',oval(x,y-h*.5,min(g,h)*.26,n=10),z+.013,z+.02,mark)


def hip(x0,x1,z0,z1,y0,y1,run,color,rolls=None,t=.14,step=.32):
    """Four slopes from the eaves y0 to a ridge y1; run is the ridge inset."""
    m=(z0+z1)/2;run=min(run,(x1-x0)/2-.01)
    part('Hip roof',[(x0,y0,z1),(x1,y0,z1),(x1,y0,z0),(x0,y0,z0),(x0+run,y1,m),(x1-run,y1,m),(x0,y0-t,z1),(x1,y0-t,z1),(x1,y0-t,z0),(x0,y0-t,z0)],
         [(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4),(6,7,1,0),(7,8,2,1),(8,9,3,2),(9,6,0,3),(9,8,7,6)],color)
    if not rolls:return
    n=round((x1-x0)/step)
    for i in range(1,n):
        x=x0+(x1-x0)*i/n;f=min(1,(x-x0)/run,(x1-x)/run);beam('Roll',(x,y0+.02,z1),(x,y0+(y1-y0)*f+.02,z1+(m-z1)*f),.07,rolls)
    for a,b in (((x0,z1),x0+run),((x1,z1),x1-run)):beam('Hip roll',(a[0],y0+.03,a[1]),(b,y1+.03,m),.12,rolls)
    box('Ridge',(x0+x1)/2,y1+.05,m,x1-x0-2*run+.2,.16,.2,rolls);beam('Eave',(x0,y0-.04,z1),(x1,y0-.04,z1),.1,rolls)


def gabled(w,z0,z1,y0,y1,color,rib=None,t=.13,x=0,step=.45):
    """Ridge towards the street, eaves at both sides."""
    for s in (-1,1):
        front('Slope',[(x,y1),(x+s*w,y0),(x+s*w,y0-t),(x,y1-t)],z0,z1,color)
        if rib:
            for i in range(int((z1-z0)/step)+1):z=z1-.06-i*step;beam('Rib',(x,y1+.02,z),(x+s*w,y0+.02,z),.055,rib)
    if rib:box('Ridge',x,y1+.03,(z0+z1)/2,.22,.12,z1-z0+.04,rib)


def rails(x0,x1,y,z,h,n,color,t=.04):
    for i in range(n+1):box('Baluster',x0+(x1-x0)*i/n,y+h/2,z,t,h,t,color)
    for q in (.06,h):box('Hand rail',(x0+x1)/2,y+q,z,x1-x0+t,.06,.08,color)


def cat(x,y,s,z,skin='fffdf6',line='20282c'):
    """The round-eared Giko face of the original signs."""
    f=[(-.78,.05),(-.7,-.38),(-.42,-.6),(.42,-.6),(.7,-.38),(.78,.05),(.72,.42),(.78,.98),(.34,.62),(-.34,.62),(-.78,.98),(-.72,.42)]
    front('Cat edge',[(x+s*a*1.09,y+s*b*1.09) for a,b in f],z,z+.03,line);front('Cat',[(x+s*a,y+s*b) for a,b in f],z+.02,z+.05,skin)
    for q in (-1,1):front('Cat eye',oval(x+q*.33*s,y+.12*s,.07*s,.12*s,8),z+.05,z+.065,line)
    front('Cat mouth',[(x-.16*s,y-.24*s),(x+.16*s,y-.24*s),(x,y+.04*s)],z+.05,z+.065,'c8433a')


def specs(x,y,z,s,c,lens='glow_dff6f2',square=False,n=8):
    """A pair of glasses facing the street."""
    for q in (-1,1):ring('Rim',x+q*.55*s,y,.36*s,.48*s,z,z+.03+.05*s,c,4 if square else n,.8);front('Lens',oval(x+q*.55*s,y,.38*s,.31*s,n),z,z+.02,lens)
    box('Bridge',x,y+.06*s,z+.02,.24*s,.09*s,.03+.04*s,c)


wood,dark,plaster='7a452c','4f2c21','f3e6cf'
steel,black='6d7f86','20282c'
offset=[0]


def finish(name):
    offset[0]+=14;export('front-'+name,offset[0])
