"""The hotel by the sea as it is planned for the southern headland: pictures to choose from, not a model of the game.
blender -b --factory-startup --python hotel_design.py -- <out folder> [--town <folder with town-pos.bin/town-col.bin>] [--scale 50] [--samples 96] [--shots day,dusk,...] [--mass file.json] [--blend file.blend]
Metres of the town. Built in the frame of the house: +x runs along the row of rooms (south-east), +y looks out to sea (north-east),
z is up and 0 is the level of the street. `T0` is the middle of the lobby tower, `TURN` how far the view turns from north to east."""
import bpy, sys, math, random, json, os
from math import sin, cos, pi, tau, radians
from mathutils import Vector, Matrix
argv=sys.argv[sys.argv.index('--')+1:]; out=argv[0]
opt=lambda n,d=None:(argv[argv.index('--'+n)+1] if '--'+n in argv else d)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; random.seed(7)
T0=(3.5,-90.0); TURN=radians(32); FRAME=Matrix.Translation((T0[0],T0[1],0))@Matrix.Rotation(-TURN,4,'Z')

# ---------------------------------------------------------------- materials
def srgb(h): return [((int(h[i:i+2],16)/255)**2.2) for i in (0,2,4)]+[1]
M={}
class N:
    """A material and a short way to wire its nodes."""
    def __init__(s,name,color='ffffff',rough=.5,metal=0,**k):
        m=bpy.data.materials.new(name); m.use_nodes=True; s.m=m; s.t=m.node_tree; s.b=next(x for x in s.t.nodes if x.type=='BSDF_PRINCIPLED'); M[name]=m; m['hex']=color
        s.set('Base Color',srgb(color)); s.set('Roughness',rough); s.set('Metallic',metal)
        for a,v in k.items(): s.set(a.replace('_',' '),v)
    def set(s,a,v): s.b.inputs[a].default_value=v
    def new(s,kind,**k):
        n=s.t.nodes.new('ShaderNode'+kind)
        for a,v in k.items():
            if a.startswith('i_'): n.inputs[a[2:].replace('_',' ')].default_value=v
            else: setattr(n,a,v)
        return n
    def link(s,a,b): s.t.links.new(a,b); return s
    def pos(s,scale=(1,1,1),obj=True):
        c=s.new('TexCoord'); p=s.new('Mapping'); p.inputs['Scale'].default_value=scale; s.link(c.outputs['Object'],p.inputs['Vector']); return p.outputs[0]
    def noise(s,scale,vec,detail=5,rough=.55): n=s.new('TexNoise',i_Scale=scale,i_Detail=detail,i_Roughness=rough); s.link(vec,n.inputs['Vector']); return n.outputs['Fac' if 'Fac' in n.outputs else 0]
    def ramp(s,fac,stops):
        r=s.new('ValToRGB'); e=r.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=srgb(c) if isinstance(c,str) else (c,c,c,1)
        s.link(fac,r.inputs[0]); return r.outputs[0]
    def bump(s,h,strength=.3,dist=.02): b=s.new('Bump',i_Strength=strength,i_Distance=dist); s.link(h,b.inputs['Height']); s.link(b.outputs[0],s.b.inputs['Normal']); return b
    def math(s,op,a,b=None):
        n=s.new('Math',operation=op)
        for i,x in enumerate((a,b)):
            if x is None: continue
            if isinstance(x,(int,float)): n.inputs[i].default_value=x
            else: s.link(x,n.inputs[i])
        return n.outputs[0]
    def mul(s,a,b,f=1.):
        n=s.new('Mix',data_type='RGBA',blend_type='MULTIPLY'); n.inputs[0].default_value=f; s.link(a,n.inputs[6]); s.link(b,n.inputs[7]); return n.outputs[2]
def travertine(name,light,dark,course=.62,rough=.55):
    """Cut along the vein: thin level streaks, small pits and a shadow joint at every course."""
    n=N(name,light,rough); p=n.pos((.5,.5,11)); q=n.pos((2.2,2.2,30)); a=n.ramp(n.noise(2.2,p,7,.6),[(.30,dark),(.62,light)]); f=n.noise(3,q,6,.7)
    x=n.new('SeparateXYZ'); n.link(n.pos(),x.inputs[0]); fr=n.math('FRACT',n.math('DIVIDE',x.outputs[2],course)); j=n.math('LESS_THAN',fr,.022)
    joint=n.ramp(j,[(0,1.),(1,.62)]); n.link(n.mul(n.mul(a,n.ramp(f,[(.22,.88),(.42,1.)])),joint),n.b.inputs['Base Color'])
    n.bump(n.math('SUBTRACT',f,n.math('MULTIPLY',j,1.2)),.35,.012); return n
def planks(name,light,dark,width,axis=0,rough=.45,gap=.10,coat=0):
    n=N(name,light,rough); x=n.new('SeparateXYZ'); n.link(n.pos(),x.inputs[0]); u=n.math('DIVIDE',x.outputs[axis],width); fr=n.math('FRACT',u); w=n.new('TexWhiteNoise',noise_dimensions='1D'); n.link(n.math('FLOOR',u),w.inputs['W'])
    g=n.noise(4,n.pos((9,.8,6) if axis==0 else (.8,9,6)),6,.6); c=n.ramp(g,[(.3,dark),(.7,light)]); c=n.mul(c,n.ramp(w.outputs[0],[(0,.72),(1,1.)])); j=n.math('LESS_THAN',fr,gap); c=n.mul(c,n.ramp(j,[(0,1.),(1,.12)])); n.link(c,n.b.inputs['Base Color'])
    n.bump(n.math('MULTIPLY',j,-1.),.6,.02); 
    if coat: n.set('Coat Weight',coat)
    return n
travertine('stone','f3e7d0','e6d7bb'); travertine('band','faf2e2','f1e6d0',9.,.5); travertine('warm','cdb692','b89d76',.62,.6)
N('plaster','f3ecdd',.8); planks('soffit','b9824e','7d5230',.16,1,.4,.14); planks('deck','b48d62','8a6642',.14,1,.6,.07); planks('panel','8f6239','5e3d22',.22,0,.35,.05,.2)
N('bronze','4a3b2c',.32,.85); N('gold','caa35a',.24,1.); N('linen','f3ede1',.9); N('cushion','e7dcc6',.95); N('teak','a5774a',.55); N('brass','d9b36a',.18,1.); N('black','20262a',.25)
N('shade','f7f1e4',.9); N('folded','efe6d4',.9); N('sheer','fff8ea',.9,Transmission_Weight=0,Alpha=.62); N('drape','cbb894',.95)
for i,c in enumerate(('d9c3a0','7fa7a4','c98f6b','5f7f94','e4d3b8','9a6b58','a9b69a','caa35a')): N('wall%d'%i,c,.85)
def glass():
    n=N('glass','dfeef0',.02); t=n.t; b=n.new('BsdfTransparent'); b.inputs[0].default_value=(.90,.95,.95,1); g=n.new('BsdfGlossy' if hasattr(bpy.types,'ShaderNodeBsdfGlossy') else 'BsdfAnisotropic'); g.inputs['Roughness'].default_value=.01
    f=n.new('Fresnel',i_IOR=1.5); f2=n.math('ADD',n.math('MULTIPLY',f.outputs[0],1.25),.03); m=n.new('MixShader'); n.link(f2,m.inputs[0]); n.link(b.outputs[0],m.inputs[1]); n.link(g.outputs[0],m.inputs[2]); o=next(x for x in t.nodes if x.type=='OUTPUT_MATERIAL'); n.link(m.outputs[0],o.inputs[0])
glass()
def water(name,color,rough,scales,strength,dist,deep=None):
    n=N(name,color,rough); n.set('IOR',1.33); h=None
    for s,k in scales:
        q=n.math('MULTIPLY',n.noise(s,n.pos((1,1.7,1)),3,.5),k); h=q if h is None else n.math('ADD',h,q)
    n.bump(h,strength,dist); return n
water('mirror','07100f',.015,((1.6,1.),(5,.25)),.05,.03)
p=water('pool','2fb6c4',.02,((1.1,1.),(3.4,.45)),.22,.06); c=p.new('TexVoronoi',feature='SMOOTH_F1',i_Scale=1.5); p.link(p.pos(),c.inputs['Vector']); p.link(p.ramp(c.outputs['Distance'],[(.0,'1ea3b8'),(.55,'39c3cb'),(.8,'9fe9e2')]),p.b.inputs['Base Color'])
water('bath','6fc7c0',.03,((2.4,1.),),.12,.03)
def sea():
    n=water('sea','1b7f9c',.06,((.22,1.6),(.7,.8),(2.3,.35)),.55,.4); g=n.new('NewGeometry'); x=n.new('SeparateXYZ'); n.link(g.outputs['Position'],x.inputs[0])
    d=n.math('ADD',n.math('SUBTRACT',x.outputs[0],27.),n.math('MULTIPLY',n.math('SUBTRACT',n.noise(.05,g.outputs['Position'],3),.5),16.)); n.link(n.ramp(n.math('DIVIDE',d,95.),[(0,'4fc4bd'),(.08,'2aa7ae'),(.22,'12809a'),(.45,'0b5a83'),(1.,'083a66')]),n.b.inputs['Base Color'])
sea()
n=N('teal','1e8f8a',.18); n.set('Coat Weight',.6); b=n.new('TexBrick',offset=.5,squash=1.); 
for a,v in (('Color1','23958e'),('Color2','12716f'),('Mortar','0b4a4c')): b.inputs[a].default_value=srgb(v)
for a,v in (('Scale',1.),('Mortar Size',.018),('Brick Width',.55),('Row Height',.42)): b.inputs[a].default_value=v
u=n.new('UVMap'); n.link(u.outputs[0],b.inputs['Vector']); n.link(b.outputs['Color'],n.b.inputs['Base Color']); n.bump(b.outputs['Fac'],-.25,.02)
def speck(name,a,b,scale,rough=.95,bump=.5,dist=.06): n=N(name,a,rough); f=n.noise(scale,n.pos(),6,.65); n.link(n.ramp(f,[(.3,b),(.7,a)]),n.b.inputs['Base Color']); n.bump(f,bump,dist); return n
speck('lawn','7da052','587d3a',1.4); speck('soil','6d5a45','4a3c2e',3); speck('rock','8f8574','5f574c',.9,.9,.9,.25); speck('hill','62803f','3f5e2c',.35,1,.6,.4); speck('paving','dccfb8','c4b498',2.4,.7,.15,.01)
n=N('sett','cdbfa6',.7); b=n.new('TexBrick',offset=.5); 
for a,v in (('Color1','d8cbb4'),('Color2','c3b397'),('Mortar','8c7f6b')): b.inputs[a].default_value=srgb(v)
for a,v in (('Scale',1.),('Mortar Size',.012),('Brick Width',.9),('Row Height',.45)): b.inputs[a].default_value=v
n.link(n.pos(),b.inputs['Vector']); n.link(b.outputs['Color'],n.b.inputs['Base Color'])
def leaf(name,a,b):
    n=N(name,a,.5); r=n.new('ObjectInfo'); w=n.new('NewGeometry'); f=n.math('FRACT',n.math('ADD',w.outputs['Random Per Island'],r.outputs['Random'])); n.link(n.ramp(f,[(0,b),(1,a)]),n.b.inputs['Base Color']); n.set('Subsurface Weight',0)
leaf('leaf','6f9a45','3d6a2c'); leaf('leafdark','4c7a3a','264d25'); leaf('palmleaf','7ba04a','466f2e'); leaf('olive','93a67c','62795a'); leaf('bloom','d8527e','f08fb0'); leaf('grassy','b9b57c','8b9a58')
N('bark','8d7355',.95)
def glow(name,color,power): n=N(name,color,.5); n.set('Emission Color',srgb(color)); n.set('Emission Strength',power); return n
glow('cove','ffc98a',0.); glow('bulb','ffd9a0',0.); glow('ceil','ffdcae',0.); glow('flame','ff9a3c',0.)
n=glow('pane','ffd3a0',0.); x=n.new('SeparateXYZ'); n.link(n.pos(),x.inputs[0]); an=n.math('ARCTAN2',x.outputs[1],x.outputs[0]); w=n.math('ADD',n.math('MULTIPLY',n.math('SINE',n.math('MULTIPLY',an,170.)),.5),.5); c=n.ramp(w,[(0,'a8703a'),(1,'ffe0b4')]); n.link(c,n.b.inputs['Emission Color']); n.link(c,n.b.inputs['Base Color'])

# ---------------------------------------------------------------- geometry, gathered by material
B={}
def put(m,v,f,bevel=0,smooth=False,uv=None):
    k=(m,bevel,smooth); b=B.setdefault(k,([],[],[])); o=len(b[0]); b[0].extend(tuple(p) for p in v); b[1].extend(tuple(i+o for i in q) for q in f)
    if uv: b[2].extend(uv)
    return b
def box(m,x,y,z,w,d,h,a=0,bevel=.02):
    c,s=cos(a),sin(a); v=[(x+sx*w/2*c-sy*d/2*s,y+sx*w/2*s+sy*d/2*c,q) for q in (z,z+h) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))]
    put(m,v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],bevel)
def slab(m,pts,z,h,bevel=.03):
    n=len(pts); area=sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n)); pts=pts if area>0 else pts[::-1]
    put(m,[(x,y,z) for x,y in pts]+[(x,y,z+h) for x,y in pts],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],bevel)
def lathe(m,prof,x,y,z,n=64,smooth=True,a0=0,a1=tau,uvs=None):
    full=abs(a1-a0-tau)<1e-6; k=n if full else n+1; v=[(x+r*cos(a0+(a1-a0)*i/n),y+r*sin(a0+(a1-a0)*i/n),z+q) for r,q in prof for i in range(k)]
    f=[(a*k+i,a*k+(i+1)%k,(a+1)*k+(i+1)%k,(a+1)*k+i) for a in range(len(prof)-1) for i in range(n)]; uv=None
    if uvs:
        L=[0]; R=max(r for r,_ in prof)
        for a in range(len(prof)-1): L.append(L[-1]+math.hypot(prof[a+1][0]-prof[a][0],prof[a+1][1]-prof[a][1]))
        uv=[]
        for a in range(len(prof)-1):
            for i in range(n): uv+=[(i/n*tau*R,L[a]),((i+1)/n*tau*R,L[a]),((i+1)/n*tau*R,L[a+1]),(i/n*tau*R,L[a+1])]
    put(m,v,f,0,smooth,uv)
def ribbon(m,pts,z0,z1,out=0,thick=0,bevel=0):
    """A standing strip along an open line of points; `thick` gives it a body towards the inside."""
    q=offset(pts,out) if out else pts; n=len(q)
    if not thick: put(m,[(x,y,z0) for x,y in q]+[(x,y,z1) for x,y in q],[(i,i+1,i+1+n,i+n) for i in range(n-1)]); return
    r=offset(pts,out-thick); v=[(x,y,z) for z in (z0,z1) for p in (q,r) for x,y in p]
    f=[]; 
    for i in range(n-1): f+=[(i+1,i,i+2*n,i+1+2*n),(n+i,n+i+1,3*n+i+1,3*n+i),(2*n+i+1,2*n+i,3*n+i,3*n+i+1),(i,i+1,n+i+1,n+i)]
    f+=[(0,n,3*n,2*n),(n-1,3*n-1,4*n-1,2*n-1)]; put(m,v,f,bevel)
def offset(pts,d):
    """Moves an open line to its left (d>0). Lines here run from the south-east end back to the tower, so left is out... see `line`."""
    r=[]; n=len(pts)
    for i in range(n):
        a=Vector(pts[max(0,i-1)]); b=Vector(pts[i]); c=Vector(pts[min(n-1,i+1)]); e=(b-a); f=(c-b)
        if e.length<1e-6: e=f
        if f.length<1e-6: f=e
        e.normalize(); f.normalize(); p=Vector((-e.y,e.x)); q=Vector((-f.y,f.x)); m=p+q; k=2/max(.6,m.length_squared); r.append(tuple(b+m*k*d/1.))
    return r
def smoothline(P,n=10,closed=False):
    r=[]; k=len(P)
    for i in range(k if closed else k-1):
        g=lambda j:P[j%k] if closed else P[max(0,min(k-1,j))]
        a,b,c,d=(Vector(g(i+j)) for j in (-1,0,1,2))
        for t in (j/n for j in range(n)): r.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return r if closed else r+[tuple(P[-1])]

# ---------------------------------------------------------------- the row of rooms: five floors, each stepping back
G=.45; H1=3.9; H=3.15; FL=[None,G]+[G+H1+H*i for i in range(5)]      # FL[1..5] floors, FL[6] roof
U0,BW,NB,CV,ST=5.0,4.6,4,-9.0,.45; UE=U0+BW*NB; BACK=-12.2
FRONT=[None,6.2,4.0,1.8,-.4,-2.6,-4.3]; AX=[None,12.6,10.9,9.2,7.5,5.8,4.2]
def line(front,ax,cut=NB,arc=True,n=26):
    """The edge of a floor from the tower to the back of the round end (left to right seen from the house, sea on the left hand)."""
    p=[(U0-1.2,front)]
    for i in range(cut):
        v=front+ST*i; p+=[(U0+BW*i+(0 if i else -1.2),v),(U0+BW*(i+1),v)]
    p=p[1:]
    if arc:
        b=front+ST*(cut-1)-CV; p+=[(UE+ax*sin(t),CV+b*cos(t)) for t in (pi/2*k/n for k in range(1,n+1))]+[(UE+ax*.98,-10.6),(UE+ax*.93,BACK)]
    return p
def whole(l): return l+[(U0-1.2,BACK)] if l[-1][1]<BACK+.1 else l+[(l[-1][0],BACK),(U0-1.2,BACK)]
OV=.95                                                               # how far a floor reaches out over the glass below it
edge=[None]+[line(FRONT[f],AX[f]) for f in range(1,6)]
def glassline(f): return line(FRONT[f+1]-OV,AX[f+1]-OV) if f<5 else line(FRONT[6]-.2,0,3,False)
hedge=[]                                                             # places for plants, filled in on the way
def along(pts,step,start=.5):
    d=start; r=[]; s=0
    for a,b in zip(pts,pts[1:]):
        L=math.hypot(b[0]-a[0],b[1]-a[1])
        while d<=s+L and L>0: t=(d-s)/L; r.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,math.atan2(b[1]-a[1],b[0]-a[0]))); d+=step
        s+=L
    return r
lights=[]
for f in range(1,6):
    z=FL[f]; h=FL[f+1]-z; e=edge[f]; g=glassline(f)
    if f>1:
        slab('band',whole(e),z-.46,.50,.05); ribbon('bronze',e,z-.30,z-.26,.012); slab('soffit',whole(offset(e,-.10)),z-.50,.05,0)
        ribbon('cove',offset(e,-.34),z-.515,z-.50,0,.05)
        # the trough for the plants along the edge and the glass rail behind it
        ribbon('band',e,z+.02,z+.46,0,.10,.02); ribbon('band',offset(e,-.62),z+.02,z+.46,0,.08,.02); slab_l=offset(e,-.36); ribbon('soil',slab_l,z+.30,z+.40,.2,.4)
        for x,y,a in along(offset(e,-.36),.42,.2): hedge.append((x,y,z+.40,a,f))
        ribbon('glass',offset(e,-.74),z+.08,z+1.0); ribbon('bronze',offset(e,-.72),z+1.0,z+1.045,0,.05)
    else:
        slab('stone',whole(e),-.3,.3+G-.06,.04); slab('paving',whole(offset(e,-.02)),G-.06,.06,.01)
    slab('deck',whole(offset(e,-.75)),z+.0,.045,0) if f>1 else None
    # behind the glass: floor, a lit back wall, the walls between the rooms
    top=FL[f+1]-.50; rooms=NB if f<5 else 3
    ribbon('glass',g,z+.05,top,0); ribbon('bronze',g,z+.05,z+.16,.03,.09); ribbon('bronze',g,top-.12,top,.03,.09); ribbon('bronze',g,z+2.35 if f>1 else z+2.7,z+2.40 if f>1 else z+2.76,.02,.06)
    for x,y,a in along(g,1.15 if f>1 else 1.533,.0): box('bronze',x,y,z+.05,.055,.12,top-z-.05,a,0)
    ribbon('sheer',offset(g,-.28),z+.05,top-.05) if False else None
    for i in range(rooms):
        u0=U0+BW*i; v=g[2*i][1]; k=(i*3+f*5)%8; deepw=4.9 if f>1 else 7.6
        box('plaster',u0+BW/2,v-deepw,z,BW,.12,top-z,0,0); box('wall%d'%k,u0+BW/2,v-deepw+.09,z+.1,BW-.3,.06,top-z-.2,0,0); box('plaster',u0+BW/2,v-deepw/2,top-.02,BW,deepw,.04,0,0)
        if f>1:
            # curtains drawn to the sides, a bed, lamps, a picture: every room its own colours
            for s in (-1,1):
                for q in range(5): box('sheer',u0+BW/2+s*(BW/2-.28-.17*q),v-.24-.05*(q%2),z+.06,.15,.05,top-z-.12,0,0)
            sd=1 if (i+f)%2 else -1; bx=u0+BW/2+sd*.55; by=v-deepw+1.35
            box('panel',bx,v-deepw+.17,z+.05,2.9,.10,1.35,0,.02); box('teak',bx,by,z+.06,1.9,2.1,.22,0,.03); box('linen',bx,by,z+.28,1.8,2.05,.26,0,.07); box('wall%d'%((k+3)%8),bx,by+.62,z+.545,1.84,.6,.04,0,.02)
            for s in (-.45,.45): box('linen',bx+s,by-.75,z+.54,.7,.42,.18,0,.07)
            for s in (-1.25,1.25): box('teak',bx+s,v-deepw+.45,z+.05,.42,.42,.45,0,.03); lathe('bulb',[(.0,.0),(.13,.0),(.10,.24),(0,.24)],bx+s,v-deepw+.45,z+.62,14)
            box('cushion',u0+BW/2-sd*1.35,v-1.35,z+.05,.78,.78,.42,.4,.09); box('cushion',u0+BW/2-sd*1.35-.1,v-1.62,z+.4,.74,.2,.42,.4,.07)
            box(('wall%d'%((k+5)%8)),bx,v-deepw+.24,z+1.62,1.5,.05,.72,0,.01)
            mood=(i*5+f*3)%7; lights.append((u0+BW/2,v-2.1,top-.25,(26,30,13,24,3,30,19)[mood],((1,.72,.42),(1,.76,.5),(1,.62,.32),(1,.72,.42),(1,.6,.3),(1,.8,.56),(1,.68,.38))[mood],.35))
            if mood!=4: ribbon('ceil',[(u0+.4,v-deepw+.35),(u0+BW-.4,v-deepw+.35)],top-.10,top-.06,0,.05)
            if mood in (2,5):
                for q in range(int((BW-.5)/.17)): box('sheer',u0+.3+q*.17,v-.22-.05*(q%2),z+.06,.16,.05,top-z-.12,0,0)
        else:
            # the restaurant along the sea: tables, lamps over them, the lit shelves of the open kitchen
            for a in (.28,.76):
                for b in (1.5,4.1):
                    x=u0+BW*a; y=v-b; lathe('linen',[(0,.72),(.52,.72),(.52,.66),(.06,.64),(.05,.03),(.3,.02),(.3,0)],x,y,z+.05,20); lathe('brass',[(.02,1.35),(.03,.55),(.20,.36),(.23,.20),(.0,.22)],x,y,z+1.55,18); lathe('bulb',[(0,0),(.09,.05),(.09,.12),(0,.16)],x,y,z+1.76,12)
                    for s in (0,pi/2,pi,3*pi/2): cx,cy=x+.72*cos(s+.4),y+.72*sin(s+.4); box('teak',cx,cy,z+.05,.40,.40,.40,s+.4,.03); box('cushion',cx,cy,z+.45,.42,.42,.07,s+.4,.03); box('teak',cx+.2*cos(s+.4),cy+.2*sin(s+.4),z+.45,.05,.42,.42,s+.4,.02)
            for q in range(4): box('panel',u0+BW/2,v-7.35,z+.9+q*.52,BW-.5,.3,.04,0,0); ribbon('ceil',[(u0+.35,v-7.38),(u0+BW-.35,v-7.38)],z+.87+q*.52,z+.89+q*.52,0,.04)
            for q in range(14): box('wall%d'%((q*3+i)%8),u0+.5+q*.28,v-7.3,z+.945+(q%4)*.52,.11,.11,.28,0,.02)
            lights.append((u0+BW/2,v-3.,top-.4,55,(1,.72,.42),.5))
    # walls of stone between the terraces: they carry the look of the house
    for i in range(0,rooms+(1 if f<5 else 1)):
        u=U0+BW*i; a=(g[min(2*i,2*rooms-1)][1] if i<rooms else g[2*rooms-1][1]); fr=FRONT[f]+ST*max(0,min(i,NB)-1)
        if f==1: box('stone',u,(a+fr-1.4)/2+.2,z-.02,.34,fr-1.4-a+.9,h-.44,0,.03)
        else: box('stone',u,(a+fr-.75)/2-.15,z-.02,.30,fr-.75-a+.9,h-.44,0,.03)
        box('plaster',u,a-2.4,z,.16,4.9 if f>1 else .16,h-.5,0,0)
        if f>1: box('bronze',u-.19,fr-1.5,z+1.75,.06,.10,.34,0,.01); box('bulb',u-.225,fr-1.5,z+1.79,.02,.07,.26,0,0); box('bulb',u+.225,fr-1.5,z+1.79,.02,.07,.26,0,0)
    # the round end: rooms with a corner on the sea
    if f<5:
        b=FRONT[f+1]-OV+ST*3-CV; ax=AX[f+1]-OV; core=[(UE+ax*.52*sin(t),CV+b*.52*cos(t)) for t in (pi/2*k/16 for k in range(17))]; ribbon('wall%d'%((f*2+1)%8),core,z,top); slab('plaster',core+[(UE,CV)],top-.03,.04,0)
        ribbon('ceil',offset(core,.12),top-.12,top-.08,0,.05)
        for q,t in enumerate((.02,.52,1.05,1.5)): 
            for s in ((-1,1) if f>1 else ()):
                x,y=UE+(ax-.3)*sin(t+s*.10),CV+(b-.3)*cos(t+s*.10); box('sheer',x,y,z+.06,.5,.06,top-z-.12,-t,0)
        for t in (.55,1.12): 
            x0,y0=UE+ax*sin(t),CV+b*cos(t); B1=FRONT[f]+ST*3-CV; x1,y1=UE+(AX[f]-1.0)*sin(t),CV+(B1-1.0)*cos(t); L=math.hypot(x1-x0,y1-y0); box('stone',(x0+x1)/2,(y0+y1)/2,z-.02,.30,L+.7,h-.44,-math.atan2(x1-x0,y1-y0),.03)
        for t in (.28,.85,1.35): x,y=UE+ax*.76*sin(t),CV+b*.76*cos(t); lights.append((x,y,top-.3,30,(1,.72,.42),.35)); box('cushion',x,y,z+.05,1.5,.8,.4,-t,.1); box('cushion',x-.3*sin(t),y-.3*cos(t),z+.4,1.5,.24,.4,-t,.09)
    # what stands on the terraces; no two alike
    if f>1:
        for i in range(rooms):
            u=U0+BW*(i+.5); v=FRONT[f]+ST*i-1.95; k=(i+f*2)%4
            if k==0:
                for s in (-.55,.55): box('teak',u+s,v,z+.05,.62,1.65,.2,0,.03); box('linen',u+s,v+.05,z+.25,.60,1.5,.11,0,.05); box('linen',u+s,v-.72,z+.34,.58,.42,.10,0,.04)
            elif k==1: lathe('band',[(0,0),(.86,0),(.92,.55),(.84,.56),(.80,.40),(0,.40)],u-.7,v,z+.05,40); lathe('bath',[(0,.50),(.83,.50)],u-.7,v,z+.05,40); box('teak',u+1.2,v,z+.05,.5,.5,.42,.3,.03)
            elif k==2:
                lathe('teak',[(0,.70),(.44,.70),(.44,.66),(.04,.64),(.04,.0),(.26,0)],u,v,z+.05,20)
                for s in (.6,2.4,4.4): box('teak',u+.72*cos(s),v+.62*sin(s),z+.05,.42,.42,.4,s,.03); box('cushion',u+.72*cos(s),v+.62*sin(s),z+.45,.42,.42,.08,s,.03); box('teak',u+.92*cos(s),v+.80*sin(s),z+.45,.05,.42,.38,s,.02)
            else: box('teak',u,v-.1,z+.05,1.9,1.1,.26,0,.04); box('linen',u,v-.1,z+.31,1.8,1.0,.14,0,.06); box('cushion',u,v-.52,z+.45,1.7,.22,.36,0,.08)
# the back of the house, to the road and the hill
for f in range(1,6):
    z=FL[f]; e=UE+AX[min(f+1,6)]*.8 if f<5 else UE-BW; box('stone',(U0-1+e)/2,BACK+.1,z,e-U0+1,.3,FL[f+1]-z,0,.02)
    for i in range(int((e-U0)/2.3)): box('bronze',U0+1.1+i*2.3,BACK-.07,z+.9,1.0,.06,1.5,0,.01); box('pane',U0+1.1+i*2.3,BACK-.105,z+.95,.9,.02,1.4,0,0)
# the roof of the suites: a thin plane of stone and timber that floats out over the terrace
r=[(U0-2.4,BACK-.4),(UE-BW+1.1,BACK-.4),(UE-BW+1.1,FRONT[5]+ST*2+.15),(U0-2.4,FRONT[5]-.45)]
slab('band',r,FL[6]-.02,.36,.05); slab('soffit',[(U0-2.25,BACK),(UE-BW+.95,BACK),(UE-BW+.95,FRONT[5]+ST*2),(U0-2.25,FRONT[5]-.6)],FL[6]-.07,.05,0); ribbon('bronze',[r[3],r[2],r[1]],FL[6]+.14,FL[6]+.18,.012)
slab('lawn',[(U0-1.6,BACK+.4),(UE-BW+.3,BACK+.4),(UE-BW+.3,-4.2),(U0-1.6,-4.9)],FL[6]+.34,.10,0)
for i in range(26): hedge.append((U0-1.+random.random()*13.6,-11.4+random.random()*6.2,FL[6]+.42,random.random()*6,9))
# ---- the open bath: a fan of water on the round end, for everybody who comes up
z=FL[5]; bx=AX[5]; by=FRONT[5]+ST*3-CV
def fan(k,t0=-.62,t1=pi/2+.02,n=40,dx=0): return [(UE+(bx*k+dx)*sin(t),CV+(by*k+dx)*cos(t)) for t in (t0+(t1-t0)*i/n for i in range(n+1))]
slab('stone',fan(.80)+fan(.36)[::-1],z+.04,.40,.03); slab('band',fan(.44)+fan(.355)[::-1],z+.44,.07,.02); slab('bath',fan(.775)+fan(.42)[::-1],z+.44,.02,0); ribbon('cove',fan(.81),z+.05,z+.09,0,.03)
for t in (-.3,.2,.7,1.2): x,y=UE+bx*.62*sin(t),CV+by*.62*cos(t); lights.append((x,y,z+.9,5,(.6,1,.9),.3))
C2=[(UE+3.0*sin(t),CV+3.4*cos(t)) for t in (-1.2+(pi/2+1.25)*i/30 for i in range(31))]
slab('band',C2+[(UE+2.9,BACK),(UE-3.0,BACK)],z+3.0,.26,.04); slab('soffit',offset(C2,-.08)+[(UE+2.8,BACK+.1),(UE-2.8,BACK+.1)],z+2.95,.05,0)
for t in (-.9,-.3,.3,.9,1.45): box('bronze',UE+2.75*sin(t),CV+3.1*cos(t),z,.11,.11,3.0,-t,0)
box('warm',UE,BACK+.5,z,5.6,.5,3.,0,.02); box('panel',UE+.2,BACK+1.0,z+.1,3.2,.3,2.4,0,.02); lights.append((UE,CV-1.,z+2.6,40,(1,.72,.42),.4))
for t in (-.35,.15): lathe('flame',[(0,.3),(.22,.18),(.1,.02),(0,0)],UE+bx*.24*sin(t),CV+by*.24*cos(t),z+.3,12)

# ---------------------------------------------------------------- the lobby: a round tower under a dome of glazed tiles
R=5.6; z=G
lathe('stone',[(R+2.4,-.7),(R+2.4,-.05),(R+2.35,0)],0,0,z,96); lathe('paving',[(0,0),(R+2.35,0)],0,0,z,96)
lathe('glass',[(R-.35,.05),(R-.35,7.0)],0,0,z,48,False)
for i in range(48):
    a=tau*i/48; box('bronze',(R-.35)*cos(a),(R-.35)*sin(a),z,.10,.05,7.0,a,0)
for q in (2.9,5.1): lathe('bronze',[(R-.42,q),(R-.28,q),(R-.28,q+.08),(R-.42,q+.08)],0,0,z,96,False)
for i in range(16):
    a=tau*(i+.5)/16; box('stone',(R+.12)*cos(a),(R+.12)*sin(a),z,.95,.34,7.1,a,.05); box('bulb',(R+.65)*cos(a),(R+.65)*sin(a),z+.06,.10,.16,.03,a,0); lights.append(((R+.85)*cos(a),(R+.85)*sin(a),z+.25,3.2,(1,.70,.40),.06))
lathe('band',[(R-.4,6.95),(R+1.35,6.95),(R+1.5,7.08),(R+1.5,7.46),(R+1.35,7.55),(R-.6,7.55)],0,0,z,96,False); lathe('soffit',[(R+.5,6.93),(R+1.3,6.93)],0,0,z,96); lathe('cove',[(R+.75,6.915),(R+.85,6.915)],0,0,z,96); lathe('bronze',[(R+1.505,7.20),(R+1.52,7.24),(R+1.505,7.28)],0,0,z,96)
# inside: a floor that shines, a ring of light, a chandelier of glass drops, the counter
lathe('warm',[(R-.6,0),(0,0)],0,0,z+.02,64); lathe('panel',[(2.0,.0),(2.0,6.9)],0,-1.6,z,48); lathe('ceil',[(2.4,6.6),(2.6,6.6)],0,0,z,64)
for i in range(150):
    t=i/150; a=i*2.39996; rr=1.7*math.sqrt(t); q=5.9-2.0*(1-t)**1.4-.3*random.random(); lathe('bulb' if i%3==0 else 'brass',[(0,.0),(.055,.10),(0,.22)],rr*cos(a),1.4+rr*sin(a),z+q,6); box('brass',rr*cos(a),1.4+rr*sin(a),z+q+.2,.008,.008,6.6-q,0,0)
lights+= [(0,1.4,z+4.4,170,(1,.74,.46),.9),(2.6,-2.4,z+3.2,60,(1,.74,.46),.5),(-2.6,-2.4,z+3.2,60,(1,.74,.46),.5)]
# above: two floors of tall windows, then the open gallery of the bar under the dome
R2=4.9; lathe('stone',[(R2,7.5),(R2,14.3)],0,0,z,96)
for f in range(2):
    q=z+8.05+f*3.15
    for i in range(16):
        a=tau*(i+.5)/16; box('bronze',(R2-.02)*cos(a),(R2-.02)*sin(a),q,.14,1.02,2.35,a,.01); box('pane',(R2+.045)*cos(a),(R2+.045)*sin(a),q+.08,.03,.88,2.19,a,0); box('glass',(R2+.07)*cos(a),(R2+.07)*sin(a),q+.08,.01,.88,2.19,a,0); box('bronze',(R2+.08)*cos(a),(R2+.08)*sin(a),q+.08,.03,.05,2.19,a,0)
        box('band',(R2+.12)*cos(a),(R2+.12)*sin(a),q-.16,.34,1.3,.14,a,.02); b=tau*i/16; box('stone',(R2+.10)*cos(b),(R2+.10)*sin(b),z+7.55,.30,.36,6.7,b,.04)
lathe('band',[(R2-.3,14.2),(R2+.95,14.2),(R2+1.05,14.3),(R2+1.05,14.62),(R2+.95,14.7),(R2-1.,14.7)],0,0,z,96,False); lathe('soffit',[(R2+.2,14.19),(R2+.9,14.19)],0,0,z,96); lathe('cove',[(R2+.42,14.175),(R2+.5,14.175)],0,0,z,96)
lathe('glass',[(R2+.85,14.72),(R2+.85,15.62)],0,0,z,64,False); lathe('bronze',[(R2+.82,15.6),(R2+.89,15.6),(R2+.89,15.66),(R2+.82,15.66)],0,0,z,96,False)
lathe('glass',[(R2-1.0,14.7),(R2-1.0,17.3)],0,0,z,48,False); lathe('panel',[(1.3,14.7),(1.3,17.3)],0,0,z,32); lathe('ceil',[(1.6,17.1),(1.9,17.1)],0,0,z,48); lights.append((0,2.4,z+16.6,70,(1,.7,.4),.5)); lights.append((0,-2.4,z+16.6,50,(1,.7,.4),.5))
for i in range(16): a=tau*(i+.5)/16; box('stone',(R2-.05)*cos(a),(R2-.05)*sin(a),z+14.7,.30,.30,2.65,a,.04); lathe('band',[(.24,0),(.24,.12),(.17,.2)],(R2-.05)*cos(a),(R2-.05)*sin(a),z+14.7,12)
lathe('band',[(R2-1.2,17.3),(R2+.35,17.3),(R2+.5,17.42),(R2+.5,17.72),(R2+.3,17.82),(R2-.2,17.9)],0,0,z,96,False); lathe('soffit',[(R2-.9,17.29),(R2+.3,17.29)],0,0,z,96); lathe('cove',[(R2+.12,17.275),(R2+.2,17.275)],0,0,z,96)
dome=[((R2-.15)*cos(t)**.86,17.88+4.1*sin(t)**1.02) for t in (pi/2*i/28 for i in range(28))]; dome=[p for p in dome if p[0]>.62]+[(.6,21.97)]
lathe('teal',dome,0,0,z,96,True,uvs=True)
for i in range(16):
    a=tau*i/16; v=[]; w=.045
    for r_,q in dome: v+=[(r_*cos(a)-w*sin(a),r_*sin(a)+w*cos(a),z+q),((r_+.07)*cos(a),(r_+.07)*sin(a),z+q+.05),(r_*cos(a)+w*sin(a),r_*sin(a)-w*cos(a),z+q)]
    put('gold',v,[(3*k+s,3*k+s+1,3*k+s+4,3*k+s+3) for k in range(len(dome)-1) for s in (0,1)],0,True)
lathe('gold',[(.62,21.9),(.78,21.95),(.78,22.05),(.55,22.1)],0,0,z,32); lathe('bulb',[(.42,22.1),(.42,22.9)],0,0,z,24); lathe('gold',[(.6,22.9),(.52,23.05),(.2,23.35),(.07,23.6),(.05,24.7),(0,24.8)],0,0,z,24)
for i in range(8): a=tau*i/8; box('gold',.47*cos(a),.47*sin(a),z+22.1,.06,.06,.82,a,0)
# the link between tower and row
box('stone',4.7,-7.2,G,2.6,9.4,FL[5]-G,0,.03)

# ---------------------------------------------------------------- arriving: a wide roof over the drive, north-west of the lobby
W2L=FRAME.inverted()
def loc(x,y): p=W2L@Vector((x,y,0)); return p.x,p.y
AR=radians(118); ca,sa=cos(AR),sin(AR); PC=(9.6*ca,9.6*sa)          # the canopy stands on the side of the road, towards the street
def port(p,q): return (PC[0]+p*(-sa)+q*ca,PC[1]+p*ca+q*sa)           # p along the drive, q away from the tower
def rr(w,d,r,n=8):
    return [(sx*(w/2-r)+r*cos(a),sy*(d/2-r)+r*sin(a)) for sx,sy,a0 in ((1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,3*pi/2)) for a in (a0+pi/2*k/n for k in range(n+1))]
slab('band',[port(*p) for p in rr(12.2,8.4,1.6)],4.55,.50,.05); slab('soffit',[port(*p) for p in rr(11.9,8.1,1.5)],4.50,.05,0); slab('lawn',[port(*p) for p in rr(11.4,7.6,1.3)],5.04,.05,0)
o=[port(*p) for p in rr(12.2,8.4,1.6)]; ribbon('bronze',o+[o[0]],4.78,4.82,-.012); o=[port(*p) for p in rr(11.0,7.2,1.1)]; ribbon('cove',o+[o[0]],4.485,4.50,0,.06)
for p in (-4.7,4.7):
    for q in (-2.7,2.7): x,y=port(p,q); box('stone',x,y,-.05,.72,.72,4.6,AR,.05); box('band',x,y,-.05,.95,.95,.35,AR,.04); lights.append((x+.6,y+.6,.4,5,(1,.7,.4),.08))
for p in (-3.2,-1.1,1.1,3.2):
    for q in (-2.2,0,2.2): x,y=port(p,q); lathe('bulb',[(0,0),(.11,0),(.11,.03)],x,y,4.47,14)
for p in (-3.,0,3.): lights.append((*port(p,0),4.2,55,(1,.74,.46),.5))
slab('sett',[port(*p) for p in rr(22,9.5,3)],-.02,.05,0)
# a brass trolley with cases, two tall pots at the door
x,y=port(-3.2,-3.0); box('brass',x,y,.2,1.1,.6,.05,AR,.01); box('panel',x,y,.26,.7,.42,.5,AR,.05); box('wall1',x,y,.77,.5,.36,.34,AR,.05)
for s in (-1,1): 
    for t in (-1,1): px,py=x+s*.5*(-sa)+t*.25*ca,y+s*.5*ca+t*.25*sa; box('brass',px,py,.22,.03,.03,1.5,AR,0)
box('brass',x,y,1.7,1.06,.56,.04,AR,0)

# ---------------------------------------------------------------- the headland, its garden and its water
land=smoothline([(-9,17.5),(-2,21.5),(5,20.6),(13,20.8),(22,21.2),(30,19.6),(36.4,14.4),(39.6,6.),(40.2,-4),(37.5,-14),(30,-23),(16,-27),(-2,-26),(-16,-20),(-19,-4),(-16,10)],10,True)
slab('rock',[(x*1.012,y*1.012) for x,y in land],-2.4,2.0,.1); slab('stone',land,-.7,.62,.04); slab('band',land,-.10,.10,.03); slab('lawn',[tuple(Vector(p)*.985) for p in land],-.02,.04,0)
sea_edge=[p for p in land if p[1]>12 or p[0]>34]
deck=smoothline([(3.5,12.9),(3.5,20.0),(13,20.25),(22,20.6),(29.6,19.1),(35.6,14.0),(38.6,5.8),(38.8,-3),(35.5,-3.),(35.4,4),(33.4,8.6),(29.5,12.6)],8,True); slab('paving',deck,.0,.05,.01)
# the still black water before the restaurant, crossed by stepping stones
mir=[(6.4,8.0),(UE-.4,9.6),(UE+3.6,8.9),(UE+4.2,10.4),(UE+3.4,12.1),(UE,12.6),(6.4,12.0)]; slab('black',mir,-.2,.34,.04); slab('mirror',[(6.62,8.2),(UE-.4,9.8),(UE+3.4,9.1),(UE+3.9,10.4),(UE+3.2,11.9),(UE,12.4),(6.62,11.8)],.10,.055,0)
for u in (9.6,UE-4.4): 
    for k in range(5): box('band',u,8.35+k*.86+(u-6)*.05,.05,1.7,.62,.2,0,.03)
    for k in range(3): box('band',u,6.45+k*.4,.0,2.6,.42,G-.10-k*.12,0,.02)
# the long pool; its far side is the edge of the sea
inner=[(8.6,15.0),(27.2,15.0)]; pool=smoothline([(27.2,15.0),(29.4,15.3),(30.8,16.2),(29.9,17.9),(26.8,19.35),(22,20.12)],8)+[(13,19.95),(8.6,19.85)]
P=[(8.6,15.0)]+pool; slab('band',[(8.2,14.6),(27.4,14.6)]+[tuple(p) for p in smoothline([(29.6,14.9),(31.4,16.2),(30.4,18.4),(27,19.8),(22,20.6)],8)]+[(13,20.4),(8.2,20.3)],-.02,.12,.02); slab('pool',P,.06,.055,0)
for i in range(9): lights.append((10+i*2.1,17.4,.35,2.2,(.45,.95,1.),.2))
slab('deck',[(17.2,16.6),(19.8,16.6),(19.8,18.8),(17.2,18.8)],.05,.10,.02); box('band',18.5,18.45,.15,2.5,.5,.36,0,.04); box('cushion',18.5,18.4,.5,2.4,.6,.12,0,.05); lathe('flame',[(0,.42),(.26,.24),(.12,.03),(0,0)],18.5,17.3,.42,12); lathe('black',[(0,0),(.34,.0),(.5,.28),(.44,.3),(0,.24)],18.5,17.3,.15,24); lights.append((18.5,17.3,.9,18,(1,.5,.2),.2))
def lounger(x,y,a):
    c,s=cos(a),sin(a); q=lambda dx,dy:(x+dx*c-dy*s,y+dx*s+dy*c)
    box('teak',*q(0,0),.16,.62,1.75,.09,a,.02); box('linen',*q(0,.18),.25,.60,1.25,.11,a,.05); box('linen',*q(0,-.62),.32,.60,.55,.11,a,.05); box('cushion',*q(0,-.72),.42,.44,.26,.10,a,.05)
    for dx in (-.26,.26):
        for dy in (-.7,.7): box('teak',*q(dx,dy),.04,.06,.06,.14,a,0)
def parasol(x,y,s=2.7):
    lathe('teak',[(.035,0),(.035,2.75)],x,y,.05,10); h=s/2; lathe('folded',[(.05,2.95),(.17,1.45),(.13,1.4),(0,1.4)],x,y,.0,12); put('shade',[(x,y,2.95)]+[(x+a*h,y+b*h,2.42) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))]+[(x+a*h,y+b*h,2.26) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,2),(0,2,3),(0,3,4),(0,4,1),(1,5,6,2),(2,6,7,3),(3,7,8,4),(4,8,5,1)]); lathe('band',[(0,0),(.3,0),(.3,.1),(0,.12)],x,y,.05,20)
for i in range(7):
    u=9.7+i*2.75
    if i==3: continue
    lounger(u-.48,13.75,0); lounger(u+.48,13.75,0); parasol(u,13.35)
for a,(u,v) in zip((-.85,-1.15,-1.42),((33.6,11.4),(35.9,7.0),(36.7,2.2))):
    # little pavilions with curtains, looking over the point
    c,s=cos(a),sin(a); q=lambda dx,dy:(u+dx*c-dy*s,v+dx*s+dy*c)
    box('deck',u,v,.04,3.0,3.0,.14,a,.02)
    for dx in (-1.35,1.35):
        for dy in (-1.35,1.35): box('teak',*q(dx,dy),.1,.11,.11,2.5,a,.01); box('linen',*q(dx*.92,dy*.97),.18,.30,.10,2.35,a,.03)
    box('band',u,v,2.58,3.3,3.3,.14,a,.03); box('soffit',u,v,2.54,3.1,3.1,.05,a,0); box('teak',u,v-.0,.18,2.1,1.7,.22,a,.03); box('linen',u,v,.40,2.0,1.6,.18,a,.07); box('cushion',*q(0,-.6),.58,1.8,.28,.34,a,.08); lights.append((u,v,2.3,10,(1,.72,.42),.3))
# steps down to the beach, low lamps along the ways
for k in range(5): x,y=loc(24.4+k*.1,-76.9+k*.42); box('band',x,y,-.72,3.0,.5,.60-k*.13,TURN,.02)
for x,y in ((4.6,13.4),(4.6,18.8),(8.0,12.9),(12.4,12.75),(22.2,13.0),(31.6,13.6),(31.9,9.5),(33.7,4.2),(34.2,-1.2),(1.5,12.5),(-3.,14.5),(-1.5,18.)): lathe('bronze',[(.05,0),(.05,.55),(.12,.56),(.12,.62),(0,.66)],x,y,.03,12); lathe('bulb',[(.09,.48),(.09,.55)],x,y,.03,12); lights.append((x,y,.42,3.0,(1,.7,.4),.06))

# ---------------------------------------------------------------- plants: a few kinds, set many times
hidden=bpy.data.collections.new('kinds'); sc.collection.children.link(hidden); hidden.hide_render=True
def kind(name,parts):
    me=bpy.data.meshes.new(name); V=[];F=[];K=[]
    for j,(m,v,f) in enumerate(parts): o=len(V); V+=v; F+=[tuple(i+o for i in q) for q in f]; K+=[j]*len(f); me.materials.append(M[m])
    me.from_pydata(V,[],F); me.polygons.foreach_set('material_index',K); me.update(); return me
def palm(h,lean,seed):
    rnd=random.Random(seed); v=[];f=[];n=10;s=14
    for i in range(s+1):
        t=i/s; r=.17-.06*t+.05*(1-t)**6+.012*(i%2); v+=[(lean*t**1.8+r*cos(tau*k/n),r*sin(tau*k/n),h*t) for k in range(n)]
    f=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(s) for k in range(n)]; a=('bark',v,f); v=[];f=[]
    for j in range(20):
        an=j*2.39996+rnd.random()*.3; up=1.15-1.65*(j/20)+rnd.random()*.15; L=2.5+.5*rnd.random(); ca_,sa_=cos(an),sin(an); P=[]
        for i in range(15): t=i/14; x=L*(t-.10*t*t)*(1-.18*abs(up)); P.append((x,h+up*x*.72-(.23+.05*rnd.random()*.2)*x*x*(.7+.4*j/20)))
        for i in range(1,14):
            (x,zz),(x2,z2)=P[i],P[i+1]; t=i/14; w=.78*sin(pi*min(1,.10+t*.88))**.65
            for sd in (-1,1):
                o=len(v); lx=x+w*.55; droop=zz-w*(.32+.35*t); bx_=lean+x*ca_; by_=x*sa_; v+=[(bx_,by_,zz),(lean+(x+.13)*ca_,(x+.13)*sa_,zz+(z2-zz)*.8),(lean+lx*ca_-sd*w*sa_,lx*sa_+sd*w*ca_,droop)]; f.append((o,o+1,o+2))
        o=len(v); v+=[(lean+x*ca_-.02*sa_,x*sa_+.02*ca_,zz+.01) for x,zz in P]+[(lean+x*ca_+.02*sa_,x*sa_-.02*ca_,zz+.01) for x,zz in P]; f+=[(o+i,o+i+1,o+16+i,o+15+i) for i in range(14)]
    return kind('palm%d'%seed,[a,('palmleaf',v,f)])
def cluster(name,m,count,rx,rz,size,seed,trunk=None,droop=0,mix=None):
    rnd=random.Random(seed); v=[];f=[];v2=[];f2=[]
    for i in range(count):
        a=rnd.random()*tau; q=rnd.random()*2-1; r=(.55+.45*rnd.random()**.5); c=math.sqrt(1-q*q); p=Vector((rx*r*c*cos(a),rx*r*c*sin(a),rz*r*q-(droop*r*c if droop else 0))); d=Vector((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-.6,1))).normalized(); e=d.cross(Vector((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-1,1)))).normalized(); s=size*(.7+.6*rnd.random())
        V,F=(v2,f2) if mix and rnd.random()<mix[1] else (v,f); o=len(V); V+=[tuple(p),tuple(p+d*s*.5+e*s*.28),tuple(p+d*s),tuple(p+d*s*.5-e*s*.28)]; F.append((o,o+1,o+2,o+3))
    parts=[(m,v,f)]+([(mix[0],v2,f2)] if mix else [])
    if trunk:
        h,rr_=trunk; k=8; parts=[(a,[(x,y,z+h) for x,y,z in b],c) for a,b,c in parts]; parts.append(('bark',[(rr_*(1-.4*j)*cos(tau*i/k),rr_*(1-.4*j)*sin(tau*i/k),j*h) for j in (0,1) for i in range(k)],[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]))
    return kind(name,parts)
def tuft(name,m,count,h,seed,wide=.35):
    rnd=random.Random(seed); v=[];f=[]
    for i in range(count):
        a=rnd.random()*tau; l=h*(.7+.5*rnd.random()); o=len(v); x,y=.10*rnd.random()*cos(a*3),.10*rnd.random()*sin(a*3); w=.02; b=wide*(.5+rnd.random()); v+=[(x-w*sin(a),y+w*cos(a),0),(x+w*sin(a),y-w*cos(a),0),(x+b*.45*cos(a),y+b*.45*sin(a),l*.75),(x+b*cos(a),y+b*sin(a),l)]; f+=[(o,o+1,o+2),(o+2,o+3,o)]
    return kind(name,[(m,v,f)])
K=dict(palm=[palm(6.6,.7,1),palm(7.8,-.5,2),palm(5.6,.9,3)],bush=[cluster('bush%d'%i,m,420,.5,.38,.17,i) for i,m in enumerate(('leaf','leafdark','olive'))],trail=[cluster('trail%d'%i,m,190,.30,.22,.13,10+i,None,.30,mx) for i,(m,mx) in enumerate((('leaf',None),('leafdark',None),('olive',None),('leaf',('bloom',.35))))],
    tree=[cluster('tree%d'%i,m,2600,1.9,1.35,.36,20+i,(3.0,.17)) for i,m in enumerate(('leafdark','leaf','olive'))],wood=[cluster('wood%d'%i,m,5200,2.6,2.3,.36,30+i,(2.6,.2)) for i,m in enumerate(('leafdark','leaf','leafdark'))],tuft=[tuft('tuft%d'%i,m,130,h,40+i) for i,(m,h) in enumerate((('grassy',.75),('leaf',.55)))],bloom=[cluster('bloom0','leaf',360,.5,.36,.15,50,None,0,('bloom',.5))])
plants=[]
def plant(name,i,x,y,z=0,s=1,world=False):
    o=bpy.data.objects.new(name,K[name][i%len(K[name])]); sc.collection.objects.link(o); m=Matrix.Translation((x,y,z))@Matrix.Rotation(random.random()*tau,4,'Z')@Matrix.Scale(s,4); o.matrix_world=m if world else FRAME@m; plants.append(o)
for i,(x,y,zz,a,f) in enumerate(hedge):
    k=random.random(); plant('trail' if k<.72 else 'tuft' if k<.86 else 'bush',random.randrange(4 if random.random()<.45 else 3),x,y,zz+.02,((.85 if k<.72 else .8)+.35*random.random())*(.55 if f==5 else 1))
for x,y,k in ((6.9,14.0,0),(12.9,12.9,1),(33.4,13.6,0),(35.6,-1.6,2),(37.4,10.6,0),(-7.6,14.,0),(29.6,9.4,1),(38.,-7,2),(36.2,-9.5,0),(-9.5,12.5,1)): plant('palm',k,x,y,.0,.88+.25*random.random()); [plant('tuft',j,x+random.uniform(-.5,.5),y+random.uniform(-.5,.5),.02,.9) for j in range(3)]
for i in range(64): u=6.0+random.random()*24; plant(('bush','tuft','bush','bloom')[i%4],i,u,6.75+random.random()*.9+(min(u,UE)-6)*.075,.02,.55+.35*random.random())
for x,y in ((5.3,8.6),(5.6,10.6),(28.6,6.6)): plant('tree',2,x,y,.0,.8)
for i in range(130):
    a=random.random()*tau; x,y=random.uniform(-10,40),random.uniform(-14,20); 
    if y>12.4 and x>3 or (3<x<36 and y>-13) or math.hypot(x,y)<9 or abs((x-PC[0])*ca+(y-PC[1])*sa)<6.5 and abs(-(x-PC[0])*sa+(y-PC[1])*ca)<12: continue
    plant(('bush','tuft','bloom','bush')[i%4],i,x,y,.02,.7+.6*random.random())
for p in along(land,1.0,.3):
    if p[1]>12 or p[0]>33: 
        for j in range(3): r_=.5+.75*random.random(); q=Vector((p[0],p[1]))*(1.0+.012*j+.02*random.random()); plants.append(('rock',q.x,q.y,-1.15+.25*random.random()-.2*j,r_))
rk=[]
for s in range(4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1,location=(0,0,-90)); o=bpy.context.object; me=o.data; rnd=random.Random(60+s); off=Vector((s*7,0,0))
    from mathutils import noise as mn
    for v in me.vertices: v.co*=1+.42*mn.noise(v.co*1.1+off)+.16*mn.noise(v.co*3+off)
    me.materials.append(M['rock']); rk.append(me); bpy.data.objects.remove(o)
for i,q in enumerate([p for p in plants if isinstance(p,tuple)]):
    o=bpy.data.objects.new('rock',rk[i%4]); sc.collection.objects.link(o); o.matrix_world=FRAME@Matrix.Translation(q[1:4])@Matrix.Rotation(i*1.3,4,'Z')@Matrix.Diagonal((q[4],q[4]*.8,q[4]*.72,1))
# the wooded hill behind the house, in the place of the four blocks of flats that stand there now
def mound(x,y,rx,ry,h): n=40; return [(x+rx*cos(tau*i/n)*cos(t),y+ry*sin(tau*i/n)*cos(t),h*sin(t)-1.0) for t in (pi/2*k/10 for k in range(11)) for i in range(n)],[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(10) for i in range(n)]
hills=((4,-122,30,17,8.5),(-22,-116,22,18,7.5),(26,-126,22,13,6.),(-4,-140,46,20,13),(-58,-112,30,22,8),(-88,-104,30,26,10))
HB=[]
for q in hills: v,f=mound(*q); me=bpy.data.meshes.new('hill'); me.from_pydata(v,[],f); me.materials.append(M['hill']); [setattr(p,'use_smooth',True) for p in me.polygons]; o=bpy.data.objects.new('hill',me); sc.collection.objects.link(o)
def hz(x,y): return max(h*math.sqrt(max(0,1-((x-a)/rx)**2-((y-b)/ry)**2))-1. for a,b,rx,ry,h in hills)
for i in range(900):
    x,y=random.uniform(-112,46),random.uniform(-152,-84); h=hz(x,y); lx,ly=loc(x,y)
    if h<.2 or (ly>-14.5 and -14<lx<37) or (y>-90 and x>-16): continue
    plant('wood',i,x,y,h-.3,.8+.7*random.random(),True)

# ---------------------------------------------------------------- the town as it stands, taken from the running page
folder=opt('town')
if folder:
    import numpy as np
    p=np.fromfile(folder+'/town-pos.bin','<f4').reshape(-1,3,3); c=np.fromfile(folder+'/town-col.bin','u1').reshape(-1,3,4); m=p.mean(axis=1)
    keep=~((m[:,2]>76.6)&(m[:,0]>-90))&~((m[:,2]>108))&~((m[:,2]>72.4)&(m[:,0]>14)&(m[:,1]>-.45))&~((m[:,2]>75.3)&(m[:,0]>-6)); g=c.astype('i4').mean(axis=1); keep&=~((m[:,2]>71)&(m[:,0]>14)&(g[:,1]>g[:,0])); p=p[keep]; c=c[keep]
    for lit in (0,1):
        s=c[:,0,3]>0 if lit else c[:,0,3]==0; q=p[s].reshape(-1,3); d=(c[s].reshape(-1,4)[:,:3]/255.)**2; q=np.stack([q[:,0],-q[:,2],q[:,1]],axis=1); n=len(q)//3; me=bpy.data.meshes.new('town%d'%lit)
        me.vertices.add(len(q)); me.vertices.foreach_set('co',q.ravel()); me.loops.add(len(q)); me.loops.foreach_set('vertex_index',np.arange(len(q))); me.polygons.add(n); me.polygons.foreach_set('loop_start',np.arange(0,len(q),3)); me.update(calc_edges=True)
        a=me.color_attributes.new('col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([d,np.ones((len(d),1))],axis=1).astype('f4').ravel())
        k=N('town%d'%lit,'ffffff',.8); at=k.new('VertexColor',layer_name='col'); k.link(at.outputs[0],k.b.inputs['Base Color']); 
        if lit: k.link(at.outputs[0],k.b.inputs['Emission Color']); k.set('Emission Strength',.0)
        me.materials.append(k.m); o=bpy.data.objects.new('town',me); sc.collection.objects.link(o)
far=opt('far')
if far:
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=far); new=[o for o in bpy.data.objects if o not in old]; px,pz=26.,99.; tx=55+cos(radians(57))*225+(px-55)*.6; tz=-26.4-sin(radians(57))*225+(pz+26.4)*.6; q=235/math.hypot(tx-px,tz-pz); tx,tz=px+(tx-px)*q,pz+(tz-pz)*q
    for o in new:
        if o.parent is None: o.matrix_world=Matrix.Translation((tx,-tz,-.8))@Matrix.Rotation(radians(57-90),4,'Z')@o.matrix_world
        if o.type=='MESH':
            print('FAR',[a.name for a in o.data.color_attributes],[a.name for a in o.data.attributes]); k=N('far','8d9bb0',.9); a_=o.data.color_attributes; 
            if a_: at=k.new('VertexColor',layer_name=a_[0].name); k.link(at.outputs[0],k.b.inputs['Base Color']); k.link(at.outputs[0],k.b.inputs['Emission Color'])
            o.data.materials.clear(); o.data.materials.append(k.m)
def flat(m,x0,x1,y0,y1,z): me=bpy.data.meshes.new(m); me.from_pydata([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[],[(0,1,2,3)]); me.materials.append(M[m]); o=bpy.data.objects.new(m,me); sc.collection.objects.link(o)
flat('sea',-900,1500,-1500,900,-.86); speck('sand','f1dfba','e2cb9e',.8,.95,.3,.05); flat('hill',-140,-14,-150,-76,-.35)

for (m,bevel,smooth),(v,f,uv) in B.items():
    me=bpy.data.meshes.new(m); me.from_pydata(v,[],f); me.materials.append(M[m]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if uv: l=me.uv_layers.new(name='UVMap'); [setattr(l.data[i],'uv',uv[i]) for i in range(len(uv))]
    o=bpy.data.objects.new('hotel '+m,me); o.matrix_world=FRAME; sc.collection.objects.link(o)
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=2; b.limit_method='ANGLE'; b.angle_limit=radians(50)
tri=sum(len(p.vertices)-2 for o in bpy.data.objects if o.name.startswith('hotel ') for p in o.data.polygons); print('HOTEL TRIANGLES',tri,'PLANTS',sum(1 for p in plants if not isinstance(p,tuple)))
if opt('mass'):
    # the plain shell, to stand it in the running town and look at it from the hill
    r=[]
    for o in bpy.data.objects:
        if not o.name.startswith('hotel ') or o.data.materials[0].name in ('sheer','glass','bulb','cove','soil'): continue
        m=o.data.materials[0].name; o.data.calc_loop_triangles(); mw=o.matrix_world; vs=[mw@v.co for v in o.data.vertices]; r.append(dict(name=m,color='#'+M[m]['hex'],glow=m in ('ceil','flame'),pos=[round(c,3) for t in o.data.loop_triangles for i in t.vertices for c in (vs[i].x,vs[i].z,-vs[i].y)]))
    for q in hills: v,f=mound(*q); r.append(dict(name='hill',color='#5b7a3c',glow=False,pos=[round(c,2) for k in f for i in (k[0],k[1],k[2],k[0],k[2],k[3]) for c in (v[i][0],v[i][2],-v[i][1])]))
    json.dump(r,open(opt('mass'),'w'))

# ---------------------------------------------------------------- light, sky and eye
lamps=[]
for x,y,zz,e,c,s in lights: d=bpy.data.lights.new('l','POINT'); d.energy=e; d.color=c; d.shadow_soft_size=s; o=bpy.data.objects.new('l',d); o.visible_glossy=False; o.matrix_world=FRAME@Matrix.Translation((x,y,zz)); sc.collection.objects.link(o); lamps.append((o,e))
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); sc.collection.objects.link(sun); sun.data.angle=.010
def world(stops,power,clouds=(.0,'ffffff')):
    w=bpy.data.worlds.new('w'); w.use_nodes=True; sc.world=w; n=w.node_tree.nodes; l=w.node_tree.links; n.clear(); new=lambda k:n.new('ShaderNode'+k); o=new('OutputWorld'); b=new('Background'); r=new('ValToRGB'); s=new('SeparateXYZ'); g=new('TexCoord'); l.new(g.outputs['Generated'],s.inputs[0]); l.new(s.outputs['Z'],r.inputs[0]); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for q,(p,c) in zip(e,stops): q.position=p; q.color=srgb(c)
    mp=new('Mapping'); mp.inputs['Scale'].default_value=(1.3,1.3,6.5); l.new(g.outputs['Generated'],mp.inputs[0]); t=new('TexNoise'); t.inputs['Scale'].default_value=2.1; t.inputs['Detail'].default_value=9; t.inputs['Roughness'].default_value=.58; l.new(mp.outputs[0],t.inputs[0]); k=new('ValToRGB'); k.color_ramp.elements[0].position=.50; k.color_ramp.elements[1].position=.74; k.color_ramp.elements[1].color=(clouds[0],)*3+(1,); l.new(t.outputs[0],k.inputs[0]); mx=new('Mix'); mx.data_type='RGBA'; l.new(k.outputs[0],mx.inputs[0]); l.new(r.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=srgb(clouds[1]); l.new(mx.outputs[2],b.inputs[0]); b.inputs[1].default_value=power; l.new(b.outputs[0],o.inputs[0])
def lamp(k,**g):
    for o,e in lamps: o.data.energy=e*k; o.hide_render=k==0
    for m,v in g.items():
        if m in M: next(x for x in M[m].node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=v
def day(): world([(0,'d9ecf3'),(.12,'9fcfee'),(.45,'3f8fdc'),(1,'1f63b8')],1.05,(.85,'ffffff')); sun.data.energy=3.9; sun.data.color=(1,.90,.76); sun.rotation_euler=Vector((.62,.52,.62)).to_track_quat('Z','Y').to_euler(); lamp(.12,cove=.6,bulb=2,ceil=1.0,pane=.35,flame=2,town1=.25); sc.view_settings.exposure=-.02
def dusk(): world([(0,'ffb27a'),(.05,'f79a78'),(.16,'b98aa8'),(.36,'5a6fae'),(1,'1b2a66')],.62,(.8,'f0a48e')); sun.data.energy=.35; sun.data.color=(1,.5,.28); sun.rotation_euler=(radians(84),0,radians(-62)); lamp(1.,cove=9,bulb=16,ceil=4,pane=1.5,flame=9,town1=1.2); sc.view_settings.exposure=.35
def night(): world([(0,'2b3a72'),(.10,'1d2b62'),(.5,'0e1a45'),(1,'081030')],.55,(.5,'33417a')); sun.data.energy=.10; sun.data.color=(.6,.75,1); sun.rotation_euler=(radians(50),0,radians(60)); lamp(1.25,cove=10,bulb=18,ceil=4,pane=1.7,flame=10,town1=1.6); sc.view_settings.exposure=.55
def by_day(d):
    for n_,h in (('hotel shade',not d),('hotel folded',d)): bpy.data.objects[n_].hide_render=h
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.clip_end=4000
def look(a,b,lens,size=(1600,1000),shift=0):
    a=FRAME@Vector(a); b=FRAME@Vector(b); cam.location=a; cam.rotation_euler=(b-a).to_track_quat('-Z','Y').to_euler(); cam.data.lens=lens; cam.data.shift_y=shift; sc.render.resolution_x,sc.render.resolution_y=size
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=int(opt('samples',96)); cy.use_denoising=True; cy.max_bounces=8; cy.transparent_max_bounces=24; cy.sample_clamp_indirect=6; cy.use_adaptive_sampling=True
pr=bpy.context.preferences.addons['cycles'].preferences
for k in ('OPTIX','CUDA'):
    try: pr.compute_device_type=k; pr.get_devices(); [setattr(d,'use',d.type==k) for d in pr.devices]; cy.device='GPU'; print('DEVICE',k); break
    except Exception as e: print(k,e)
try: cy.denoiser='OPTIX' if pr.compute_device_type=='OPTIX' else 'OPENIMAGEDENOISE'
except Exception: pass
sc.render.resolution_percentage=int(opt('scale',50)); sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=92; sc.view_settings.view_transform='AgX'
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception: pass
SHOTS={
 'day':(day,((33,62,15),(14,-3,6.2),40)),
 'dusk':(dusk,((28.6,18.3,.72),(9.0,2.6,6.6),21)),
 'arrive':(night,((*loc(13.4,-71.4),1.35),(*loc(5.0,-83.5),4.9),24)),
 'air':(day,((64,54,42),(14,-2,2),38)),
 'bath':(dusk,((UE+.9,CV+3.6,FL[5]+1.45),(UE-9,CV+60,FL[5]-7),21)),
 'sea':(dusk,((36,58,3.0),(15.5,0,8.2),41)),
 'near':(day,((21,16.5,7.2),(10.5,0,8.4),30)),
}
if opt('blend'): bpy.ops.wm.save_as_mainfile(filepath=opt('blend'),compress=True)
for s in [x for x in opt('shots','day,dusk').split(',') if x]:
    light,eye=SHOTS[s]; light(); by_day(light is day); look(*eye); sc.render.filepath=os.path.join(out,'hotel-'+s+'.jpg'); bpy.ops.render.render(write_still=True); print('DONE',s,flush=True)
