"""The card tables of the game corner: a walnut table with a padded leather rail that opens in the
middle for more people, a club chair and a brass lamp. The cloth and the cards are printed in
the page (src/card-room.js). x across the table, z along it, y up, metres. Run:
blender -b --factory-startup --python tools/blender/cards.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'walnut': ('6d3d20',0,.30,0), 'walnutdark': ('3c2013',0,.36,0), 'walnutlight': ('8a5430',0,.28,0),
    'rail': ('2b1a17',0,.40,0), 'thread': ('b98f5a',0,.7,0), 'brass': ('d8ac52',1,.24,0), 'under': ('1a100c',0,.7,0),
    'hide': ('7a1f2a',0,.42,0), 'hidedark': ('561019',0,.5,0), 'foot': ('17110f',0,.6,0),
    'shade': ('12492f',0,.14,0), 'milkglass': ('fff1cf',0,.35,1),
})
# One end of the table: half of a rounded rectangle, open side at z=0.
W, D, R = 1.06, .53, .34


def edge(inset, n=9):
    """Half outline from the right side round to the left one, moved inwards."""
    w, d, r = W/2-inset, D-inset, max(.02, R-inset)
    out = [(w,0)]
    for cx, a0 in ((w-r,0),(-w+r,half)): out += [(cx+r*cos(a0+i*half/n), d-r+r*sin(a0+i*half/n)) for i in range(n+1)]
    return out+[(-w,0)]


def loft(name, ring, mat, angle=.9, straight=False):
    """A cross-section (inset, height) carried along the edge, or along a straight metre on both sides."""
    if straight:
        for s in (1,-1):
            v=[(s*(W/2-i),h,z) for i,h in ring for z in (0,1)]
            f=[(2*j,2*j+1,2*j+3,2*j+2) for j in range(len(ring)-1)]
            surface(name,v,f if s>0 else [q[::-1] for q in f],mat,angle)
        return
    rows=[edge(i) for i,_ in ring]; n=len(rows[0])
    v=[(x,h,z) for row,(_,h) in zip(rows,ring) for x,z in row]
    f=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(len(ring)-1) for i in range(n-1)]
    surface(name,v,f,mat,angle)


def surface(name, v, f, mat, angle):
    """Open sheets keep the direction they are written in: outwards, then inwards over the top."""
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],[q[::-1] for q in f]); finish(me,name,mat,angle)


# Heights: rail .806, wooden track .770, cloth .764.
roll=[(.004,.738),(-.006,.752),(-.007,.772),(.000,.790),(.014,.802),(.034,.8065),(.056,.803),(.072,.793),(.080,.778),(.082,.768)]
track=[(.080,.7695),(.084,.7715),(.116,.7715),(.121,.7685),(.121,.760)]
apron=[(.030,.640),(.022,.648),(.022,.664),(.030,.672),(.020,.690),(.010,.718),(.010,.738)]
below=[(.44,.660),(.030,.640)]
def body(straight):
    loft('Rail',roll,'rail',1.2,straight); loft('Track',track,'walnutlight',.7,straight)
    loft('Apron',apron,'walnut',.7,straight); loft('Below',below,'under',.7,straight)
    # Two seams in the leather, a brass bead where it meets the wood.
    seams=((-.0075,.763,'thread',.0016),(.0795,.782,'thread',.0016),(.004,.7375,'brass',.0042),(.1185,.7705,'brass',.0022))
    for inset,h,m,r in seams:
        if straight:
            for s in (1,-1): pipe('Seam',[(s*(W/2-inset),h,0),(s*(W/2-inset),h,1)],r,m,n=5 if m=='brass' else 4,caps=False)
        else: pipe('Seam',[(x,h,z) for x,z in edge(inset)],r,m,n=5 if m=='brass' else 4,caps=False)

begin('card-end')
body(False)
for x in (-.30,0,.30):
    # carved panels on the end
    if not x: rbox('Panel',0,.697,D-.012,.34,.036,.012,'walnutdark',.004)
with at(0,0,.23):
    lathe('Column',[(.085,.655),(.085,.635),(.060,.610),(.048,.570),(.062,.520),(.078,.460),(.078,.400),(.060,.340),(.044,.290),(.052,.255),(.070,.235),(.070,.150),(.055,.135),(0,.135)],'walnut',20)
    for h,r in ((.605,.062),(.262,.056)): lathe('Ring',[(r-.006,h-.007),(r+.004,h-.004),(r+.004,h+.004),(r-.006,h+.007)],'brass',20,cap=False)
    for a in (0,half*.92,-half*.92):
        with at(0,0,0,0,a):
            pts=spline([(0,.195,.05),(0,.170,.13),(0,.095,.21),(0,.040,.275),(0,.030,.300)],3,False)
            pipe('Foot',pts,[.034-.0011*i for i in range(len(pts))],'walnut',n=8)
            lathe('Caster',[(.0,0),(.022,0),(.026,.012),(.020,.028),(0,.032)],'brass',10,0,0,.300)
pack('card-end')

begin('card-leaf')
body(True)
rbox('Beam',0,.640,.5,.16,.05,1.0,'walnutdark',0)
pack('card-leaf')

# --- club chair: buttoned back, piped seat, turned legs. The seat looks towards +z.
begin('card-chair')
rbox('Seat rail',0,.372,.0,.44,.060,.42,'walnut',.012,2)
rbox('Seat',0,.432,.005,.455,.085,.435,'hide',.032,3)
pipe('Piping',[(x,.445,z) for x,z in ((a,b+.005) for a,b in rounded(.462,.442,.05,n=3))],.0055,'hidedark',True,6)
def back(u, h, out=0):
    # A gentle curve round the sitter that leans back with height.
    a=u*.62; r=.37
    return (r*sin(a)*1.02, h, .165-r*cos(a)*1.0-.10*(h-.45)-out)
cols, rows = 10, 7
for side,out,m in ((1,-.026,'hide'),(-1,.022,'walnutdark')):
    v=[]
    for j in range(rows+1):
        for i in range(cols+1):
            u=i/cols*2-1; t=j/rows; h=.50+.36*t+.030*(1-u*u)*t
            q=out
            if side>0: q=-.020-.016*sin(pi*t)**.5*(1-abs(u)**6) if 0<t<1 and abs(u)<1 else -.004
            v.append(back(u*.98,h,q))
    f=[(j*(cols+1)+i,j*(cols+1)+i+1,(j+1)*(cols+1)+i+1,(j+1)*(cols+1)+i) for j in range(rows) for i in range(cols)]
    me=bpy.data.meshes.new('Back'); me.from_pydata(v,[],f if side>0 else [q[::-1] for q in f]); finish(me,'Back',m,1.2)
rim=[back(-.98,.50+.36*t/6+0) for t in range(7)]+[back(u/6*.98,.86+.030*(1-(u/6)**2)) for u in range(-5,6)]+[back(.98,.86-.36*t/6) for t in range(7)]
pipe('Back frame',rim,.017,'walnut',n=8)
pipe('Back foot',[back(u/5*.98,.50) for u in range(-5,6)],.015,'walnut',n=6)
for j,h in ((0,.60),(1,.70),(2,.80)):
    for u in ((-.5,0,.5) if j%2==0 else (-.25,.25)):
        x,y,z=back(u,h+.02,-.036); ball('Button',x,y,z,.0085,'hidedark',.0085,.005,8,6)
for s in (-1,1):
    x,_,z=back(s*.98,.50); pipe('Post',[(x,.50,z),(s*.195,.36,-.19)],.017,'walnut',n=8)
    pipe('Front leg',[(s*.190,.36,.180),(s*.193,.20,.186),(s*.198,.012,.196)],[.021,.017,.011],'walnut',n=8)
    pipe('Back leg',[(s*.190,.36,-.185),(s*.193,.20,-.195),(s*.198,.012,-.225)],[.021,.017,.011],'walnut',n=8)
    for z in (.196,-.225): lathe('Ferrule',[(.0,0),(.0135,0),(.0145,.030),(0,.030)],'brass',8,s*.198,0,z)
    pipe('Stretcher',[(s*.193,.17,.187),(s*.193,.17,-.198)],.008,'walnutdark',n=6)
for i in range(9): ball('Nail',(i-4)*.048,.378,.2125,.0062,'brass',.0062,.0032,8,5)
pack('card-chair')

# --- lamp over the middle: two green glass shades on a brass bar
begin('card-lamp')
for s in (-1,1):
    pipe('Rod',[(0,2.1,s*.22),(0,.115,s*.22)],.006,'brass',n=8)
    with at(0,0,s*.22):
        lathe('Shade',[(.034,.120),(.050,.112),(.095,.086),(.140,.040),(.158,.0),(.152,-.002),(.134,.036),(.090,.078),(.046,.104)],'shade',28,cap=False)
        lathe('Shade rim',[(.156,-.004),(.162,-.002),(.162,.006),(.156,.008)],'brass',28,cap=False)
        lathe('Cap',[(.0,.150),(.018,.146),(.026,.130),(.038,.122),(.038,.112),(0,.112)],'brass',18)
        ball('Bulb',0,.040,0,.040,'milkglass',.046,seg=14,rings=9)
pipe('Bar',[(0,.165,-.34),(0,.165,.34)],.011,'brass',n=10)
for s in (-1,1): ball('Bar end',0,.165,s*.345,.017,'brass',seg=10,rings=7)
lathe('Rose',[(0,2.12),(.05,2.12),(.055,2.10),(.02,2.08),(0,2.08)],'brass',16,0,0,.22); lathe('Rose',[(0,2.12),(.05,2.12),(.055,2.10),(.02,2.08),(0,2.08)],'brass',16,0,0,-.22)
pack('card-lamp')
save('card-tables')
