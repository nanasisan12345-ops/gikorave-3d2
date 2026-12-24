"""Cushions, slippers and small tableware shared by the floor-seated rooms. Loads barware.py."""
exec((Path(__file__).parent/'barware.py').read_text(encoding='utf-8'))


def pillow(tones, side, n=6, s=.5, h=.09, tassel=None, stitch=None):
    """Square floor cushion. Three tones from the seams to the crown show the filling."""
    def swell(sign):
        pts,faces=[],[]
        for j in range(n+1):
            for i in range(n+1):
                u,v=i/n*2-1,j/n*2-1
                pts.append((s*u*(.92+.08*v*v),h+sign*h*((1-u**4)*(1-v**4))**.5,s*v*(.92+.08*u*u)))
        for j in range(n):
            for i in range(n):
                a=j*(n+1)+i;q=(a,a+n+1,a+n+2,a+1)
                faces.append(q if sign>0 else q[::-1])
        return pts,faces
    pts,faces=swell(1)
    m=(n-1)/2
    rank=lambda i:max(abs(i%n-m),abs(i//n-m))/m
    for lo,hi,c in ((.72,9,tones[0]),(.38,.72,tones[1]),(-1,.38,tones[2])):
        ring=[q for i,q in enumerate(faces) if lo<=rank(i)<hi]
        if ring:part('Cushion top',pts,ring,c)
    pts,faces=swell(-1)
    part('Cushion side',pts,[q for i,q in enumerate(faces) if rank(i)>.5],side)
    if stitch:
        for a in (0,pi/2):beam('Stitch',(-.08*cos(a),2*h-.003,-.08*sin(a)),(.08*cos(a),2*h-.003,.08*sin(a)),.018,stitch)
    if tassel:
        for sx in (-1,1):
            for sz in (-1,1):beam('Tassel',(sx*s*.98,h,sz*s*.98),(sx*s*1.12,.035,sz*s*1.12),.03,tassel)


def slippers(c, sole, x=0, z=0, yaw=0):
    with Placed(x,0,z,yaw):
        for s in (-1,1):
            slab('Sole',outline([(s*.09-.065,.17,.05),(s*.09+.065,.17,.05),(s*.09+.065,-.17,.05),(s*.09-.065,-.17,.05)],2),.01,.03,sole)
            slab('Strap',outline([(s*.09-.07,.0,.02),(s*.09+.07,.0,.02),(s*.09+.06,-.17,.05),(s*.09-.06,-.17,.05)],2),.04,.05,c)


def squid_plate(y=0, r=.3, plate='fbfaf5'):
    turn('Plate',[(y,r*.7),(y+.03,r),(y+.022,r*.86),(y+.012,.004)],plate,n=14,sz=.66)
    k=r/.44
    slab('Squid mantle',[(-.34*k,0),(-.18*k,.1*k),(.1*k,.08*k),(.1*k,-.08*k),(-.18*k,-.1*k)],y+.03,.045,'f0a7b4')
    slab('Squid fin',[(-.37*k,0),(-.22*k,.16*k),(-.15*k,0),(-.22*k,-.16*k)],y+.03,.03,'e88b9f')
    for i in range(3):beam('Tentacle',(.1*k,y+.05,(-.05+i*.05)*k),(.34*k,y+.045,(-.12+i*.12)*k),.026,'e88b9f')


def cup(x, y, z, c='f4f6f6', h=.09, r=.05):
    turn('Cup',[(y,r*.8),(y+h,r),(y+h,r*.82),(y+h*.7,.004)],c,x,0,z,8)
