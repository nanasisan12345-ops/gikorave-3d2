"""Blender -b --factory-startup --python tools/blender/harborland.py
Brick warehouses, the drawbridge and the upper-street mall, in metres.
Proportions follow photographs of Kobe Harborland, scaled to this town.
"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
green, bronze, seam, zinc = '244c40', '3b2b27', 'a7b1b5', '87949b'
white, timber, plank, roof = 'eef0ea', '46322b', '9b6b47', '5d5254'
terra, granite, leaf, lime = 'c9805a', 'b7b2ab', '4c7d4c', '86a653'


def quad(name, pts, color):
    return part(name, pts+[(x,y-.02,z) for x,y,z in pts],
                [(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)], color)


def arc(x, r, spring, rise, n=10):
    return [(x+r*cos(i*pi/n),spring+rise*sin(i*pi/n)) for i in range(n+1)]


def arched(x, r, sill, spring, rise, z, door=False, tone=green, goods=None):
    """Joinery set inside a masonry opening. Front face at z."""
    extrude('Pane',[(x-r,sill),(x+r,sill)]+arc(x,r,spring,rise),z-.05,.03,glass)
    pts=arc(x,r-.035,spring,rise-.035)
    for a,b in zip(pts,pts[1:]): beam('Arch frame',(*a,z),(*b,z),.085,tone)
    for s in (-1,1): box('Jamb',x+s*(r-.04),(sill+spring)/2,z,.085,spring-sill,.1,tone)
    box('Transom',x,spring,z+.01,2*r,.075,.11,tone)
    for a in (pi/3,2*pi/3): beam('Fanlight',(x,spring,z),(x+r*cos(a),spring+rise*sin(a),z),.035,tone)
    if door:
        box('Meeting stile',x,(sill+spring)/2,z+.015,.1,spring-sill,.1,tone)
        for s in (-1,1):
            u=x+s*r*.5
            box('Kick panel',u,sill+.3,z+.02,r-.09,.56,.07,tone)
            box('Raised panel',u,sill+.3,z+.06,r-.27,.36,.03,'356556')
            for h in (.75,1.2): box('Glazing bar',u,sill+h,z,r,.04,.05,tone)
            box('Pull',x+s*.115,sill+.98,z+.1,.035,.34,.05,gold)
        box('Threshold',x,sill+.02,z+.1,2*r+.16,.05,.34,granite)
    else:
        for u in (-r/3,r/3): box('Mullion',x+u,(sill+spring)/2,z,.04,spring-sill,.05,tone)
        for h in (.36,.7): box('Bar',x,sill+(spring-sill)*h,z,2*r,.035,.05,tone)
        for j in range(goods or 0):
            h=.12+.07*((j*5)%3)
            box('Display',x+(j-(goods-1)/2)*r*1.6/goods,sill+h/2,z+.06,.1,h,.08,['b5573d','d9a24d','3e7d86','ead9b5'][j%4])


def voussoirs(x, r, sill, spring, rise, z, base=False):
    """Raised brick arch, key stone and sill around one opening."""
    n=9
    for i in range(n):
        a,b=i*pi/n+.02,(i+1)*pi/n-.02
        p=[(x+q*r*cos(t),spring+(rise+(q-1)*r)*sin(t)) for q,t in ((1.02,a),(1.27,a),(1.27,b),(1.02,b))]
        extrude('Voussoir',p,z+.02,.09,'dcc6a4' if i==n//2 else ('8f3f30' if i%2 else 'a34a37'))
    if not base: box('Sill',x,sill-.05,z+.05,2*r+.26,.1,.22,granite)


def hip(w, d, eave, ridge, over=.28):
    """Standing-seam hipped roof with gutters and ridge vents."""
    x,z=w/2+over,d/2+over
    u=x-z
    a,b,c,e=(-x,eave,z),(x,eave,z),(x,eave,-z),(-x,eave,-z)
    l,r=(-u,ridge,0),(u,ridge,0)
    part('Roof',[a,b,c,e,l,r],[(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4),(3,2,1,0)],zinc)
    n=round(2*x/.5)
    for i in range(1,n):
        p=-x+2*x*i/n
        f=min(1,(x-abs(p))/z)
        for s in (-1,1): beam('Seam',(p,eave+.015,s*z),(p,eave+(ridge-eave)*f+.015,s*z*(1-f)),.035,seam)
    m=round(2*z/.5)
    for i in range(1,m):
        p=-z+2*z*i/m
        f=1-abs(p)/z
        for s in (-1,1): beam('Hip seam',(s*x,eave+.015,p),(s*(x-z*f),eave+(ridge-eave)*f+.015,p),.035,seam)
    for q,t in ((a,l),(b,r),(c,r),(e,l)): beam('Hip cap',q,t,.085,seam)
    beam('Ridge cap',l,r,.13,seam)
    for q,t in ((a,b),(b,c),(c,e),(e,a)): beam('Gutter',q,t,.1,green)
    for s in (-1,1):
        box('Ridge vent',s*u*.55,ridge+.1,0,.5,.26,.42,seam)
        box('Vent hood',s*u*.55,ridge+.25,0,.66,.06,.58,zinc)
        for j in range(3): box('Louvre',s*u*.55,ridge+.03+.06*j,.215,.42,.025,.03,ink)


def gooseneck(x, y, z):
    beam('Lamp arm',(x,y,z),(x,y+.2,z+.28),.035,ink)
    beam('Lamp drop',(x,y+.2,z+.28),(x,y+.08,z+.42),.035,ink)
    turn('Shade',[(0,.15),(.09,.05),(.13,.03)],green,x,y-.05,z+.42,10)
    box('Bulb',x,y-.05,z+.42,.12,.05,.12,warm)


def canopy(x0, x1, y, z, depth, cloth, drop=.42):
    """Cloth stretched on triangulated steel brackets."""
    n=max(2,round((x1-x0)/1.15))
    quad('Canopy cloth',[(x0,y,z),(x0,y-drop,z+depth),(x1,y-drop,z+depth),(x1,y,z)],cloth)
    for i in range(n+1):
        x=x0+(x1-x0)*i/n
        beam('Rafter',(x,y+.02,z),(x,y-drop+.02,z+depth),.05,green)
        beam('Tie',(x,y-drop-.05,z),(x,y-drop-.05,z+depth),.04,green)
        for f in (.33,.66):
            beam('Lattice',(x,y-drop*f,z+depth*f),(x,y-drop-.05,z+depth*(f-.33)),.028,green)
            beam('Lattice',(x,y-drop*f,z+depth*f),(x,y-drop-.05,z+depth*(f+.05)),.028,green)
    beam('Front rail',(x0,y-drop,z+depth),(x1,y-drop,z+depth),.06,green)
    n=round((x1-x0)/.28)
    for i in range(n):
        a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n
        extrude('Valance',[(a,y-drop),(a,y-drop-.13),((a+b)/2,y-drop-.2),(b,y-drop-.13),(b,y-drop)],z+depth+.03,.02,cloth)


# Openings are also cut into the textured masonry in src/harborland.js.
L=8.8
for name,d in (('shed-sea',2.9),('shed-land',2.8)):
    sea=name=='shed-sea'
    begin(name)
    front,wall=d/2,d/2-.16
    hip(L,d,2.78,3.92)
    for s in (-1,1):
        box('Concrete plinth',0,.2,s*(front+.03),L+.14,.4,.1,'b9b3aa')
        box('End plinth',s*(L/2+.03),.2,0,.1,.4,d,'b9b3aa')
        box('Corbel',0,2.66,s*(front+.05),L+.2,.09,.12,'8f3f30')
        box('Dentil course',0,2.55,s*(front+.03),L+.1,.05,.07,'a34a37')
        for i in range(34): box('Dentil',(i-16.5)*.262,2.6,s*(front+.05),.12,.08,.09,'a34a37')
        for t in (-1,1):
            for i in range(7): box('Corner quoin',s*(L/2-.1),.6+.3*i,t*(front+.012),.36 if i%2 else .24,.15,.05,'8f3f30')
            beam('Downpipe',(s*(L/2-.34),.1,t*(front+.09)),(s*(L/2-.34),2.7,t*(front+.09)),.07,'d9d4c4')
    for x in ((-3.5,-1.8,1.8,3.5) if sea else (-3.4,-1.85,1.85,3.4)):
        arched(x,.52,.78,1.72,.38,wall,goods=6)
        voussoirs(x,.52,.78,1.72,.38,front)
    arched(0,.72,.06,1.78,.46,wall,True)
    voussoirs(0,.72,.06,1.78,.46,front,True)
    for s in (-1,1):
        with Placed(0,0,0,s*pi/2):
            arched(0,.62,.78,1.72,.42,L/2-.16,goods=5)
            voussoirs(0,.62,.78,1.72,.42,L/2)
            for t in (-1,1):
                box('Iron shutter',t*1.0,1.28,L/2+.05,.62,1.12,.05,green)
                for h in (.92,1.64): box('Strap hinge',t*1.0,h,L/2+.085,.6,.06,.03,ink)
                beam('Shutter brace',(t*.74,.95,L/2+.085),(t*1.26,1.6,L/2+.085),.04,ink)
    if sea:
        with Placed(0,0,0,pi):
            for x in (-3.1,-1.05,1.05,3.1):
                arched(x,.46,.92,1.7,.34,wall,goods=4)
                voussoirs(x,.46,.92,1.7,.34,front)
        canopy(-1.25,1.25,2.52,front+.03,1.0,'5a3a2e',.36)
        for x in (-3.5,-1.8,1.8,3.5): gooseneck(x,2.38,front+.06)
    else:
        canopy(-4.1,4.1,2.6,front+.03,1.12,'f0dca6',.4)
        for x in (-2.65,2.65): gooseneck(x,1.9,front+.06)
    box('Bracket arm',1.42,2.02,front+.34,.04,.04,.7,ink)
    export(name,-24 if sea else -12)

# --- Drawbridge. X runs along the span, origin on the quay at mid channel. ---
begin('haneko-bridge')
top=lambda u:.7*(1-(u/3.2)**2)
for i in range(31):
    u=-3.1+i*6.2/30
    if abs(u)<.02: continue
    box('Deck board',u,top(u)-.045,0,.19,.07,2.36,'b98d62' if i%3 else 'a87a52')
for s in (-1,1):
    box('Leaf nose',s*.055,top(0)-.03,0,.095,.12,2.42,'cfd3cd')
    for t in (-1,1):
        z=t*1.2
        for i in range(12):
            a,b=s*(.04+3.1*i/12),s*(.04+3.1*(i+1)/12)
            beam('Edge girder',(a,top(a)-.1,z),(b,top(b)-.1,z),.15,white)
        for i in range(7):
            a=s*(.1+i*.4)
            box('Rail post',a,top(a)+.36,z,.05,.76,.05,white)
            if i<6:
                b=s*(.1+(i+1)*.4)
                for h in (.16,.72): beam('Hand rail',(a,top(a)+h,z),(b,top(b)+h,z),.05 if h>.5 else .035,white)
                beam('Rail lattice',(a,top(a)+.16,z),(b,top(b)+.7,z),.026,white)
                beam('Rail lattice',(a,top(a)+.7,z),(b,top(b)+.16,z),.026,white)
    x=s*2.05
    for t in (-1,1):
        z=t*1.45
        box('Masonry foot',x,.24,z,.5,.48,.42,granite)
        # Tapered riveted column.
        part('Portal column',[(x+a*w,h,z+b*w*.8) for h,w in ((.46,.17),(3.02,.13)) for a,b in ((-1,1),(1,1),(1,-1),(-1,-1))],
             [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],white)
        box('Column shoe',x,.52,z,.42,.1,.36,'cfd3cd')
        for h in (1.1,1.8,2.5): box('Plate joint',x,h,z,.315-.028*h,.03,.26-.024*h,'cfd3cd')
        box('Pivot block',x,3.6,z*.93,.3,.2,.2,'4f6467')
        # Balance beam: low at the leaf, high over the counterweight.
        beam('Balance beam',(s*.42,3.5,z*.93),(s*4.25,4.06,z*.93),.2,white)
        for i in range(12):
            u=.62+i*.31
            box('Beam lamp',s*u,3.62+(u-.42)*.146,z*.93+t*.12,.05,.05,.05,'glow_ffe9b0')
        for i in range(8): box('Column lamp',x,.85+i*.28,z+t*.16,.045,.045,.045,'glow_ffe9b0')
        beam('Lift chain',(s*.46,3.46,z*.93),(s*.46,top(.46)+.02,t*1.24),.03,'56666a')
        for i in range(9): box('Chain link',s*.46,1.0+i*.27,t*(1.26+.01*i),.06,.09,.05,'56666a')
    with Placed(x,0,0,pi/2):
        extrude('Portal beam',[(-1.62,3.5),(-1.62,2.72),(-1.3,2.72),(-.78,3.08),(.78,3.08),(1.3,2.72),(1.62,2.72),(1.62,3.5)],0,.27,white)
        for t in (-1,1): box('Flange',0,3.5,0,3.34,.07,.36,'cfd3cd')
        box('Name plate',0,3.28,s*.15,1.3,.28,.03,'36565c')
    box('Counterweight',s*4.12,4.02,0,.42,.36,2.86,'cfd3cd')
    box('Cross tie',s*3.05,3.88,0,.15,.15,2.6,white)
    beam('Wind brace',(s*3.1,3.89,-1.3),(s*4.0,4.02,1.3),.08,white)
    beam('Wind brace',(s*3.1,3.89,1.3),(s*4.0,4.02,-1.3),.08,white)
    box('Tip tie',s*.52,3.52,0,.12,.12,2.6,white)
export('haneko-bridge',0)

begin('haneko-boat')
rib=[(-1.25,.0),(-.95,.3),(-.3,.43),(.45,.4),(1.0,.22),(1.3,0)]
hull=[(x,z) for x,z in rib]+[(x,-z) for x,z in reversed(rib[1:-1])]
slab('Boat floor',[(x*.93,-z*.8) for x,z in hull],.02,.06,plank)
for k,(h,g,c) in enumerate(((.1,.9,'245a6b'),(.22,.97,'245a6b'),(.34,1.03,white))):
    n=len(hull)
    for i in range(n):
        (a,b),(p,q)=hull[i],hull[(i+1)%n]
        beam('Strake',(a*g,h,b*g),(p*g,h,q*g),.13,c)
for x in (-.55,.35): box('Thwart',x,.3,0,.24,.05,.72,'c8925e')
for s in (-1,1): beam('Oar',(-.8,.42,s*.2),(.9,.38,s*.32),.045,'d6b27e')
export('haneko-boat',8)


# --- Mall. Origin at the middle of the block on the quay; +Z is south. ---
D=3.47
def pierced(w, h, holes, z, t, color, base=0):
    """Wall with real openings: holes are (x,half width,sill,head)."""
    cuts=[-w/2]+[v for x,r,_,_ in holes for v in (x-r,x+r)]+[w/2]
    for a,b in zip(cuts[::2],cuts[1::2]):
        if b-a>.005: box('Pier',(a+b)/2,base+h/2,z,b-a,h,t,color)
    for x,r,s,q in holes:
        if s>.005: box('Apron',x,base+s/2,z,2*r,s,t,color)
        box('Lintel wall',x,base+(q+h)/2,z,2*r,h-q,t,color)


def shelfbay(x, r, sill, head, z, kind, depth=.5, base=0):
    """A lit recess with goods standing in it."""
    lit='glow_f2c98d'
    y0,y1=base+sill,base+head
    box('Back',x,(y0+y1)/2,z-depth,2*r,y1-y0,.05,lit)
    box('Bay floor',x,y0+.02,z-depth/2,2*r,.05,depth,plank)
    box('Bay ceiling',x,y1-.02,z-depth/2,2*r,.05,depth,timber)
    for s in (-1,1): box('Bay cheek',x+s*(r-.02),(y0+y1)/2,z-depth/2,.05,y1-y0,depth,timber)
    n=max(3,round(r*2/.3))
    for row in range(3 if head-sill>1.3 else 2):
        h=y0+.05+row*.5
        if row: box('Glass shelf',x,h-.03,z-depth*.62,2*r-.1,.035,.24,'d9b98c')
        for i in range(n):
            u=x+(i-(n-1)/2)*(2*r-.25)/n
            q=(i*7+row*3)%5
            if kind=='glass': turn('Glassware',[(0,.05),(.03,.06),(.06,.02),(.14,.02),(.2,.07),(.27,.06)],['5cb7c4','e59a4f','d2604f','7fae6a','efe3bd'][q],u,h,z-depth*.6,7)
            elif kind=='crepe':
                turn('Crepe cone',[(0,.015),(.2,.075),(.22,.06)],'e6b974',u,h,z-depth*.6,7)
                turn('Cream',[(.2,.07),(.27,.06),(.31,.01)],['fff3df','f6b7bd','8a5238'][q%3],u,h,z-depth*.6,6)
                box('Berry',u+.02,h+.31,z-depth*.6,.045,.045,.045,['d2374a','4a5aa8','f0b03e'][(q+row)%3])
            elif kind=='bread': turn('Loaf',[(0,.1),(.06,.115),(.12,.07),(.14,.01)],['c98443','dba25a','b56f38'][q%3],u,h,z-depth*.6,8,1.15)
            elif kind=='bag':
                box('Canvas tote',u,h+.13,z-depth*.6,.2,.24,.09,['3a6b85','d9c79c','b4553f','e7dcc2','587c52'][q])
                beam('Handle',(u-.05,h+.25,z-depth*.6),(u,h+.36,z-depth*.6),.02,timber);beam('Handle',(u+.05,h+.25,z-depth*.6),(u,h+.36,z-depth*.6),.02,timber)
            else:
                box('Model hull',u,h+.05,z-depth*.6,.22,.07,.07,['b4553f','285b73','e7dcc2'][q%3])
                box('Mast',u,h+.2,z-depth*.6,.015,.26,.015,timber)
                extrude('Sail',[(u+.015,h+.1),(u+.1,h+.1),(u+.015,h+.31)],z-depth*.6,.012,cream)
    box('Lamp strip',x,y1-.06,z-.12,2*r-.2,.03,.05,warm)


def awning(x, w, y, z, depth, a, b, base=0):
    n=round(w/.26)
    for i in range(n):
        p,q=x-w/2+w*i/n,x-w/2+w*(i+1)/n
        c=a if i%2 else b
        quad('Awning',[(p,base+y,z),(p,base+y-.32,z+depth),(q,base+y-.32,z+depth),(q,base+y,z)],c)
        extrude('Scallop',[(p,base+y-.32),(p,base+y-.42),((p+q)/2,base+y-.49),(q,base+y-.42),(q,base+y-.32)],z+depth,.02,c)
    for s in (-1,1): beam('Awning stay',(x+s*(w/2-.05),base+y-.5,z),(x+s*(w/2-.05),base+y-.33,z+depth-.03),.035,ink)


def shutters(x, y, r, h, z, c, base=0):
    for s in (-1,1):
        box('Shutter',x+s*(r+.2),base+y,z+.03,.34,h,.05,c)
        for j in range(6): box('Slat',x+s*(r+.2),base+y-h/2+.1+j*(h-.2)/5,z+.062,.27,.03,.02,timber)


def window(x, y, r, h, z, frame=white, base=0):
    box('Window glass',x,base+y,z-.09,2*r,h,.03,glass)
    for s in (-1,1):
        box('Frame',x+s*r,base+y,z-.02,.07,h+.07,.16,frame)
        box('Frame',x,base+y+s*h/2,z-.02,2*r+.07,.07,.16,frame)
    box('Sash',x,base+y,z-.06,.045,h,.05,frame)
    box('Sash',x,base+y+.1,z-.06,2*r,.04,.05,frame)
    box('Window sill',x,base+y-h/2-.06,z+.07,2*r+.24,.07,.18,granite)


def balcony(x, y, w, d, z, base=0):
    y+=base
    box('Balcony floor',x,y,z+d/2,w,.09,d,timber)
    for s in (-1,1): beam('Knee brace',(x+s*(w/2-.12),y-.42,z+.02),(x+s*(w/2-.12),y-.04,z+d-.1),.08,timber)
    for h in (.12,.78): box('Balcony rail',x,y+h,z+d-.03,w,.07,.06,timber)
    n=round(w/.15)
    for i in range(n+1): box('Baluster',x-w/2+.02+(w-.04)*i/n,y+.42,z+d-.03,.035,.72,.035,timber)
    for s in (-1,1):
        box('Side rail',x+s*(w/2-.03),y+.78,z+d/2,.06,.07,d,timber)
        for j in range(3): box('Baluster',x+s*(w/2-.03),y+.42,z+.1+j*d/3,.035,.72,.035,timber)


def flowers(x, y, z, w, base=0):
    box('Flower trough',x,base+y,z,w,.16,.2,terra)
    n=round(w/.13)
    for i in range(n):
        u=x-w/2+w*(i+.5)/n
        turn('Leaf tuft',[(0,.07),(.08,.1),(.15,.02)],leaf if i%2 else lime,u,base+y+.06,z,5)
        box('Bloom',u,base+y+.2,z+.05,.06,.06,.06,['ff8a70','ffd36b','fff2dd'][i%3])


def tiled_roof(w, d, y, rise, over=.42, base=0, color=roof):
    """Low gabled roof, ridge along the street, with deep eaves."""
    y+=base
    z,x=d/2+over,w/2+.22
    for s in (-1,1):
        pts=[(-x,y+rise,0),(-x,y,s*z),(x,y,s*z),(x,y+rise,0)]
        quad('Tiled slope',pts if s>0 else pts[::-1],color)
        n=round(2*x/.24)
        for i in range(n+1): beam('Roll tile',(-x+2*x*i/n,y+rise+.03,0),(-x+2*x*i/n,y+.03,s*z),.06,color if i%4 else '6f6263')
        box('Eave board',0,y-.03,s*z,2*x,.1,.06,timber)
        m=round(2*x/.42)
        for i in range(m+1): beam('Rafter end',(-x+.05+(2*x-.1)*i/m,y+rise*(over+.12)/z-.07,s*(z-over-.12)),(-x+.05+(2*x-.1)*i/m,y-.07,s*(z-.04)),.07,timber)
    beam('Ridge tile',(-x-.04,y+rise+.06,0),(x+.04,y+rise+.06,0),.15,'6f6263')
    for s in (-1,1): extrude('Gable',[(-d/2,y),(d/2,y),(0,y+rise*(d/2)/z+.02)],0,.1,'d9c3a0').data.transform(Matrix.Translation((s*w/2,0,0))@Matrix.Rotation(pi/2,4,'Z'))


def house(w, d, tone, shop, kind, cloth, rear='window', h2=2.55, h3=2.05, balcony_at=0, shutter='3f6b61', pavilion=False):
    """Shop below, rooms above. Local +Z is the street front, floor at 0."""
    f=d/2
    if pavilion:
        for x in (-w/2+.11,w/2-.11):
            for z in (-f+.11,f-.11):
                box('Timber post',x,h2/2,z,.18,h2,.18,timber)
                for t in (-1,1):
                    if abs(x+t*.5)<w/2: beam('Post brace',(x,h2-.6,z),(x+t*.45,h2-.08,z),.08,timber)
        box('Coffered ceiling',0,h2-.04,0,w,.1,d,'c79a68')
        for i in range(5): box('Ceiling joist',-w/2+w*(i+.5)/5,h2-.13,0,.09,.1,d,timber)
        for x in (-w/4,w/4):
            box('Lantern rod',x,h2-.28,0,.025,.3,.025,ink)
            turn('Lantern',[(0,.09),(.05,.13),(.2,.13),(.25,.05)],warm,x,h2-.66,0,8)
    else:
        r=w/2-.42
        pierced(w,h2,[(0,r,.86 if shop else .5,2.05)],f-.06,.12,tone)
        shelfbay(0,r,.86 if shop else .5,2.05,f-.02,kind,.62)
        for s in (-1,1): box('Side wall',s*(w/2-.06),h2/2,0,.12,h2,d,tone)
        pierced(w,h2,[(0,.5,.95,1.95)],-f+.06,.12,tone)
        with Placed(0,0,0,pi): window(0,1.45,.5,1.0,f,cream);shutters(0,1.45,.5,1.0,f,shutter)
        if shop:
            box('Counter top',0,.9,f+.16,2*r+.2,.08,.42,'dcae74')
            box('Counter front',0,.46,f+.06,2*r+.06,.78,.12,cloth)
            for i in range(round(2*r/.2)): box('Tongue and groove',-r+.1+i*.2,.46,f+.128,.03,.74,.02,cream)
            box('Goods case',-r*.45,1.1,f+.14,r*.8,.32,.3,'glass_cfe9ea')
            for i in range(5): turn('Cake',[(0,.05),(.07,.05),(.09,.02)],['e8b86f','d66b64','f3e3c0','8c5a3c','9fbf78'][i],-r*.45+(i-2)*r*.15,.95,f+.14,7)
            for i in range(3): box('Menu stand',r*.45+(i-1)*.17,1.06,f+.17,.13,.2,.03,[cream,'f0b45a','8fc0b8'][i])
        awning(0,2*r+.3,2.42,f,.62,cloth,cream)
        box('Shop sign',0,2.62,f+.05,min(2.3,2*r+.1),.36,.09,timber)
    box('Belt course',0,h2+.02,0,w+.08,.14,d+.1,timber)
    pierced(w,h3,[(0,.62,.18,1.6)],f-.06,.12,tone,h2)
    window(0,.89,.62,1.42,f,cream,h2)
    for s in (-1,1): box('Upper side',s*(w/2-.06),h2+h3/2,0,.12,h3,d,tone)
    pierced(w,h3,[(-w*.22,.36,.55,1.55),(w*.22,.36,.55,1.55)],-f+.06,.12,tone,h2)
    with Placed(0,0,0,pi):
        for x in (-w*.22,w*.22): window(x,1.05,.36,1.0,f,cream,h2)
        flowers(0,.36,f+.13,w*.62,h2)
    if balcony_at: balcony(0,.1,min(w-.3,2.3),.55,f,h2);flowers(0,.56,f+.6,1.5,h2)
    else: shutters(0,.89,.62,1.42,f,shutter,h2);flowers(0,.42,f+.14,1.3,h2)
    # End walls: a side window, climbing plants and a tie band, never a blank slab.
    for s in (-1,1):
        with Placed(0,0,0,s*pi/2):
            e=w/2+.005
            for h,q in ((1.42,.92),(h2+.98,.92)):
                if pavilion and h<h2: continue
                window(0,h,.34,q,e+.1,cream);shutters(0,h,.34,q,e,shutter);flowers(0,h-q/2-.12,e+.14,.8)
            for t in (-1,1):
                if not pavilion: box('Corner board',t*(f-.05),h2/2,e+.02,.1,h2,.05,timber)
                box('Corner board',t*(f-.05),h2+h3/2,e+.02,.1,h3,.05,timber)
            if not pavilion:
                for i in range(11):
                    a=-.1+.13*sin(i*1.9)
                    turn('Climber',[(0,.05),(.09,.13),(.2,.02)],leaf if i%3 else lime,-f+.26+a*.6,.1+i*.2,e+.05,5)
    tiled_roof(w,d,h2+h3,.62)


case=material('glass_cfe9ea')
case.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.3
begin('mall')
yellow,wine,cocoa='e7bb63','9c4a43','7a4a3a'
# Quay-level shops under the upper street, seen from the promenade.
with Placed(4.8,0,-.8,pi/2):
    bays=[(-4.05,.98,.5,2.35),(-1.35,.98,.86,2.35),(1.35,.98,.5,2.35),(4.05,.98,.5,2.35)]
    pierced(10.8,D-.2,bays,-.14,.16,yellow)
    for i,(x,r,s,q) in enumerate(bays):
        shelfbay(x,r,s,q,-.1,['ship','bread','bag','glass'][i],.6)
        awning(x,2*r+.3,2.78,-.06,.5,['2f7280','b5483c','6a7f45','2f7280'][i],cream)
        box('Name board',x,2.98,-.02,1.72,.32,.08,timber)
    box('Counter',-1.35,.9,.06,2.1,.08,.4,'dcae74');box('Counter front',-1.35,.45,0,2.0,.8,.12,'b5483c')
    for i in range(9): box('Tongue and groove',-2.15+i*.2,.46,.068,.03,.74,.02,cream)
    for x in (-5.3,-2.7,0,2.7,5.3):
        box('Timber pier',x,(D-.15)/2,0,.2,D-.15,.2,timber)
        box('Pier foot',x,.2,.01,.32,.4,.3,granite)
        beam('Deck bracket',(x,D-.75,.05),(x,D-.2,.42),.1,timber)
    for i in range(24): box('Joist end',-5.3+i*.46,D-.14,.28,.1,.12,.5,timber)
    box('Fascia',0,D-.1,.5,10.9,.2,.07,timber)
# North side.
with Placed(0,0,-6.2,pi):
    holes=[(-3.3,.62,.8,2.1),(-.9,.62,.8,2.1),(1.5,.62,.8,2.1),(3.7,.5,.8,2.1)]
    pierced(9.6,D-.1,holes,-.06,.12,yellow)
    for x,r,s,q in holes: window(x,1.45,r,1.3,0,cream);shutters(x,1.45,r,1.3,0,'3f6b61');flowers(x,.62,.18,1.3)
    box('Base',0,.22,.02,9.7,.44,.1,granite);box('Cornice',0,D-.1,.05,9.7,.18,.2,timber)
# Beach side, behind the west houses.
with Placed(-4.8,0,-1.5,-pi/2):
    holes=[(-3.15,.7,.7,2.1),(0,.7,.7,2.1),(3.15,.7,.7,2.1)]
    pierced(9.4,D-.1,holes,-.06,.12,yellow)
    for x,r,s,q in holes: window(x,1.4,r,1.4,0,cream);shutters(x,1.4,r,1.4,0,wine);awning(x,1.9,2.5,.02,.42,wine,cream)
    box('Base',0,.22,.02,9.4,.44,.1,granite);box('Cornice',0,D-.1,.05,9.4,.18,.2,timber)
    for x in (-1.57,1.57): box('Pilaster',x,D/2,.03,.22,D,.1,'d3a551')
box('Landing wall west',-4.74,D/2,5.45,.12,D,1.5,yellow)
# South face under the stair: stepped masonry with blind arches of ivy.
x0,x1=-2.14,4.8
extrude('Stair wall',[(-4.8,0),(x1,0),(x1,.12),(x0,D-.05),(-4.8,D-.05)],6.14,.12,yellow)
extrude('Stair wall back',[(x0,0),(x1,0),(x1,.12),(x0,D-.05)],4.66,.1,yellow)
extrude('Stair base',[(-4.86,0),(x1,0),(x1-.8,.4),(-4.86,.4)],6.2,.08,granite)
window(-3.45,1.6,.55,1.2,6.2,cream);shutters(-3.45,1.6,.55,1.2,6.2,wine);flowers(-3.45,.86,6.36,1.2)
for x,r,h in ((-1.05,.62,2.05),(.75,.52,1.35),(2.25,.38,.78)):
    extrude('Blind arch',[(x-r,.42),(x+r,.42)]+arc(x,r,h-.25,r*.7),6.2,.03,'cf9a4c')
    for a,b in zip(arc(x,r,h-.25,r*.7),arc(x,r,h-.25,r*.7)[1:]): beam('Arch trim',(*a,6.23),(*b,6.23),.09,terra)
    for i in range(7): turn('Ivy',[(0,.08),(.1,.12),(.2,.02)],leaf if i%2 else lime,x+(i-3)*r*.25,.45+.09*((i*3)%4),6.28,5)
N=20
for i in range(N):
    h=(i+1)*D/N
    x=x1-(i+.5)*(x1-x0)/N
    w=(x1-x0)/N
    box('Tread',x,h-.03,5.4,w+.02,.06,1.5,terra if i%2 else 'd18e66')
    box('Riser',x+w/2-.01,h-D/N/2-.02,5.4,.03,D/N,1.46,granite)
    for z in (4.68,6.12):
        if i%2==0: box('Stair baluster',x,h+.42,z,.045,.86,.045,ink)
for z in (4.68,6.12):
    beam('Stair rail',(x1-.17,.17+.86,z),(x0+.17,D+.86,z),.075,timber)
    beam('Stair lower rail',(x1-.17,.17+.2,z),(x0+.17,D+.2,z),.04,ink)
    turn('Newel cap',[(0,.1),(.1,.1),(.17,.02)],gold,x1-.1,1.18,z,8)
    box('Newel',x1-.1,.6,z,.15,1.2,.15,timber)
# Railings round the upper level.
def balustrade(a, b, y=D):
    n=max(1,round(Vector((b[0]-a[0],b[1]-a[1])).length/1.35))
    m=n*8
    for i in range(m+1):
        x,z=a[0]+(b[0]-a[0])*i/m,a[1]+(b[1]-a[1])*i/m
        if i%8==0:
            box('Rail post',x,y+.5,z,.11,1.02,.11,timber);box('Post cap',x,y+1.03,z,.15,.05,.15,gold)
        else: box('Rail baluster',x,y+.5,z,.035,.76,.035,timber)
    for h,t in ((.12,.06),(.92,.09)): beam('Top rail',(a[0],y+h,a[1]),(b[0],y+h,b[1]),t,timber)
balustrade((4.74,-6.14),(4.74,4.6))
balustrade((4.74,4.6),(-2.0,4.6))
balustrade((-2.4,-6.14),(.2,-6.14))
balustrade((2.1,-6.14),(4.74,-6.14))
balustrade((-4.74,6.14),(-2.14,6.14))
balustrade((-4.74,4.7),(-4.74,6.14))
# Houses above. Different plaster, eaves and openings give each its own face.
with Placed(-3.6,D,-4.63,pi/2): house(3.13,2.4,'e8c06a',True,'bread','8a5a34',balcony_at=0,shutter='74543c')
with Placed(-3.6,D,-1.5,pi/2): house(3.13,2.4,'dd7f78',True,'crepe','c4505c',h2=2.7,h3=2.3,balcony_at=1)
with Placed(-3.6,D,1.63,pi/2): house(3.13,2.4,'efe4cb',True,'glass','3b8a96',h2=2.45,h3=1.9,shutter='2f7280')
with Placed(1.15,D,-4.45,-pi/2): house(3.5,1.9,'d98d4e',False,'ship','7b3340',h2=2.6,h3=2.1,balcony_at=1)
with Placed(1.15,D,.1,-pi/2): house(3.0,1.9,'f0d9a6',False,'bag','6a7f45',h2=2.6,h3=1.95,pavilion=True,balcony_at=0)
# Lattice footbridge joining the upper rooms across the street.
for s in (-1,1):
    box('Bridge chord',-1.1,D+2.66,-3.0+s*.5,2.7,.12,.1,timber);box('Bridge chord',-1.1,D+3.55,-3.0+s*.5,2.7,.1,.1,timber)
    for i in range(9):
        a=-2.4+i*.3
        beam('Lattice',(a,D+2.7,-3.0+s*.5),(a+.3,D+3.52,-3.0+s*.5),.045,timber);beam('Lattice',(a+.3,D+2.7,-3.0+s*.5),(a,D+3.52,-3.0+s*.5),.045,timber)
box('Bridge floor',-1.1,D+2.68,-3.0,2.7,.08,1.0,plank)
quad('Bridge roof',[(-2.5,D+4.05,-3.0),(-2.5,D+3.68,-2.2),(.3,D+3.68,-2.2),(.3,D+4.05,-3.0)],roof)
quad('Bridge roof',[(.3,D+4.05,-3.0),(.3,D+3.68,-3.8),(-2.5,D+3.68,-3.8),(-2.5,D+4.05,-3.0)],roof)
for i in range(3): turn('Hanging lamp',[(0,.08),(.04,.12),(.18,.12),(.23,.04)],warm,-1.9+i*.8,D+2.3,-3.0,8);box('Lamp rod',-1.9+i*.8,D+2.6,-3.0,.02,.16,.02,ink)
# The link from the lookout: masonry pier, landing and nine treads.
box('Link pier',-5.75,D/2-.05,3.95,1.9,D-.1,1.5,'a5503c')
def coursed(w, h, z):
    """Laid brick faces with a stone foot, for the small piers."""
    for r in range(int((h-.45)/.16)):
        for j in range(int(w/.42)):
            box('Brick',-w/2+.24+j*.42+(r%2)*.12,.53+r*.16,z,.36,.12,.02,['b45d45','96452f','bf7256'][(r*2+j)%3])
    box('Stone foot',0,.21,z,w+.06,.42,.08,granite)
with Placed(-5.75,0,3.95,pi): coursed(1.9,D-.1,.76)
with Placed(-5.75,0,3.95,-pi/2):
    coursed(1.5,D-.1,.96)
    extrude('Blind arch',[(-.42,.42),(.42,.42)]+arc(0,.42,1.7,.4),.985,.03,'6a5f63')
    for a,b in zip(arc(0,.46,1.7,.44),arc(0,.46,1.7,.44)[1:]): beam('Arch ring',(*a,1.0),(*b,1.0),.1,'dcc6a4')
    for i in range(6): turn('Ivy',[(0,.08),(.1,.13),(.22,.02)],leaf if i%2 else lime,-.36+i*.14,.45+.12*(i*3%4),1.02,5)
for i in range(9):
    h=D+(i+1)*(4.97-D)/9
    z=4.7+(i+.5)*3/9
    box('Link tread',-6.0,h-.03,z,1.4,.06,.35,terra if i%2 else 'd18e66')
    box('Link masonry',-6.0,h/2-.05,z,1.36,h-.1,.34,'a5503c')
    for r in range(int((h-.4)/.32)): box('Brick',-6.69,.5+r*.32+(i%2)*.16,z,.02,.13,.3,['b45d45','96452f','bf7256'][(r+i)%3])
for x in (-6.66,-5.34):
    if x<-6: balustrade((x,3.25),(x,4.7))
    beam('Link rail',(x,D+.92,4.7),(x,4.97+.92,7.66),.08,timber)
    for i in range(12): box('Link baluster',x,D+.5+(4.97-D)*(i+.5)/12,4.7+2.96*(i+.5)/12,.04,.86,.04,timber)
balustrade((-6.66,3.25),(-4.8,3.25))
export('mall',0)

begin('mall-table')
turn('Table foot',[(0,.26),(.04,.24),(.07,.05),(.68,.04),(.7,.12)],ink,n=10)
turn('Mosaic table',[(.7,.5),(.74,.52),(.77,.5)],'e6d5b2',n=16)
for i in range(16):
    a=i*tau/16
    with Placed(.38*sin(a),.775,.38*cos(a),a): box('Tessera',0,0,0,.12,.014,.11,['2f7f92','d9674f','efb64e','8fb8a2'][i%4])
for i in range(8):
    a=i*tau/8
    with Placed(.2*sin(a),.775,.2*cos(a),a): box('Tessera',0,0,0,.12,.014,.1,['efb64e','2f7f92'][i%2])
turn('Parasol pole',[(.75,.03),(2.35,.03)],timber,n=8)
for i in range(8):
    a,b=i*tau/8,(i+1)*tau/8
    c=cream if i%2 else '2f7f92'
    p=[(0,2.4,0),(1.1*sin(a),1.98,1.1*cos(a)),(1.1*sin(b),1.98,1.1*cos(b))]
    part('Parasol',p+[(x,y-.03,z) for x,y,z in p],[(0,1,2),(5,4,3),(1,4,5,2)],c)
    beam('Rib',(0,2.36,0),(1.08*sin(a),1.95,1.08*cos(a)),.022,timber)
export('mall-table',14)

begin('mall-stool')
turn('Rattan seat',[(.42,.2),(.47,.225),(.5,.2)],'c98f52',n=12)
for i in range(4):
    a=pi/4+i*pi/2
    beam('Leg',(.13*sin(a),.43,.13*cos(a)),(.2*sin(a),0,.2*cos(a)),.035,ink)
turn('Foot ring',[(.14,.165),(.165,.17),(.18,.16)],ink,n=10)
export('mall-stool',16)

bpy.ops.wm.save_as_mainfile(filepath=str(assets/'harborland.blend'),compress=True)
