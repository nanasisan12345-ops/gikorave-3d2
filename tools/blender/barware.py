"""Bottles, plates and counter tops shared by the bar scripts. Loads interior.py."""
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))


def bottle(x, y, z, body, label, cap, kind='tall'):
    if kind=='flask':
        turn('Flask',[(0,.13),(.06,.17),(.2,.165),(.29,.06),(.36,.045)],body,x,y,z,12,1.05,.6)
        turn('Flask cap',[(.35,.05),(.47,.045),(.475,.004)],cap,x,y,z,8)
        box('Flask label',x,y+.15,z+.103,.17,.1,.01,label)
    elif kind=='jar':
        turn('Jar',[(0,.1),(.02,.112),(.3,.112),(.4,.08),(.46,.05),(.47,.004)],body,x,y,z,12)
        turn('Jar band',[(.08,.114),(.24,.114)],label,x,y,z,12)
    else:
        turn('Bottle',[(0,.085),(.02,.095),(.36,.095),(.48,.042),(.62,.034),(.64,.038)],body,x,y,z,10)
        turn('Bottle cap',[(.62,.04),(.67,.04),(.672,.004)],cap,x,y,z,8)
        turn('Bottle label',[(.1,.0975),(.29,.0975)],label,x,y,z,10)


def tumbler(x, y, z):
    turn('Tumbler',[(0,.055),(.17,.066),(.172,.058),(.05,.05),(.049,.004)],'dfe9ee',x,y,z,10)


def leaning(x, y, z, build, tilt=1.05):
    """Build something flat on the floor, then lean it back like a displayed plate."""
    with Placed(x,y,z):
        before=set(group.objects)
        turn('Platter',[(0,.44),(.03,.47),(.025,.4),(.012,.37),(.011,.004)],'fbfaf5',n=22,sz=.62)
        build()
        bpy.context.view_layer.update()
        for o in [v for v in group.objects if v not in before]:
            o.data.transform(o.matrix_basis)
            o.matrix_basis=Matrix()
            o.data.transform(Matrix.Rotation(tilt,4,'X'))


def squid():
    slab('Squid mantle',[(-.36,0),(-.2,.11),(.1,.085),(.12,0),(.1,-.085),(-.2,-.11)],.02,.06,'f0a7b4')
    slab('Squid fin',[(-.38,0),(-.24,.17),(-.16,0),(-.24,-.17)],.025,.03,'e88b9f')
    box('Squid cut',-.03,.083,0,.02,.006,.13,'c4566f')
    for i in range(5):beam('Tentacle',(.1,.05,-.06+i*.03),(.36,.045,-.13+i*.065),.026,'e88b9f')


def fish():
    body=[(-.34,0),(-.2,.1),(.08,.12),(.26,.04),(.35,.09),(.36,-.1),(.26,-.05),(.08,-.12),(-.2,-.1)]
    slab('Fish',body,.02,.055,'a8683c')
    for i in range(5):beam('Grill mark',(-.17+i*.085,.08,-.075),(-.13+i*.085,.08,.075),.02,'4a2616')
    turn('Fish eye',[(.075,.02),(.088,.015),(.089,.002)],'1d1512',-.26,0,-.02,8)


def gloss(x, y, z, w, d, dark, lit, steps=7):
    """Soft reflection on a lacquered top: many rounded steps between two colours."""
    a,b=[[int(c[i:i+2],16) for i in (0,2,4)] for c in (dark,lit)]
    for j in range(steps):
        t=(j+1)/steps
        f=.94-.72*j/(steps-1)
        c=''.join('%02x'%round(p+(q-p)*t) for p,q in zip(a,b))
        u,v=w*f/2,d*f/2
        r=min(u,v)*(.25+.7*t)
        pts=[(x+p,y+(j+1)*.0012,z+q) for p,q in outline([(-u,v,r),(u,v,r),(u,-v,r),(-u,-v,r)],3)]
        part('Gloss',pts,[tuple(range(len(pts)))],c)


def outline(corners, n=6):
    """Round chosen corners of a floor outline. Items are (x, z) or (x, z, radius)."""
    pts=[]
    for i,c in enumerate(corners):
        r=c[2] if len(c)>2 else 0
        if not r:
            pts.append(c[:2])
            continue
        p,q=corners[i-1],corners[(i+1)%len(corners)]
        def toward(o):
            d=((o[0]-c[0])**2+(o[1]-c[1])**2)**.5
            return ((o[0]-c[0])/d*r,(o[1]-c[1])/d*r)
        a,b=toward(p),toward(q)
        for j in range(n+1):
            t=j*pi/2/n
            u,v=1-sin(t),1-cos(t)
            pts.append((c[0]+a[0]*u+b[0]*v,c[1]+a[1]*u+b[1]*v))
    return pts
