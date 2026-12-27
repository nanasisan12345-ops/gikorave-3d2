"""An idea of the hotel by the sea, only for looking at: not a model of the game.
blender -b --factory-startup --python hotel_idea.py -- <out folder> [scale]"""
import bpy, sys, math, random
from math import sin, cos, pi, tau
from mathutils import Vector, Matrix
out=sys.argv[sys.argv.index('--')+1]; scale=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 100
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; random.seed(4)

def mat(name,color,rough=.5,metal=0,glow=0,trans=0,alpha=1,bump=None):
    m=bpy.data.materials.new(name)
    try: m.use_nodes=True
    except Exception: pass
    n=m.node_tree.nodes; b=n.get('Principled BSDF') or next(x for x in n if x.type=='BSDF_PRINCIPLED')
    c=[((int(color[i:i+2],16)/255)**2.2) for i in (0,2,4)]+[1]
    b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if trans: b.inputs['Transmission Weight'].default_value=trans
    if alpha<1: b.inputs['Alpha'].default_value=alpha
    if glow: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=glow
    if bump:
        s,k,d=bump; t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=s; t.inputs['Detail'].default_value=4
        o=n.new('ShaderNodeTexCoord'); u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=k; u.inputs['Distance'].default_value=d
        l=m.node_tree.links; l.new(o.outputs['Object'],t.inputs['Vector']); l.new(t.outputs['Fac'],u.inputs['Height']); l.new(u.outputs['Normal'],b.inputs['Normal'])
    return m
M=dict(wall=mat('wall','f6f1e6',.7),trim=mat('trim','ffffff',.5),teal=mat('teal','1f9c98',.22,.15),gold=mat('gold','e6b64c',.25,.9),wood=mat('wood','9a6236',.55),
    glass=mat('glass','bfe4ea',.05,0,0,0,.24),pane=mat('pane','28475a',.06,.4),room=mat('room','ffcf90',.8,0,.12),dark=mat('dark','4a5a6e',.4),hill=mat('hill','6f9e58',.95,bump=(.25,.5,.5)),hill2=mat('hill2','86a88c',1),curtain=mat('curtain','fff6e6',.8,0,.12),stone=mat('stone','d9cbb2',.8,bump=(6,.3,.05)),
    grass=mat('grass','6ea548',.9,bump=(9,.5,.1)),sand=mat('sand','f3e2bd',.95,bump=(1.4,.35,.2)),sea=mat('sea','1fa6b4',.07,0,bump=(.55,.35,.35)),deep=mat('deep','0f6fa0',.07,0,bump=(.4,.45,.5)),pool=mat('pool','44d0e0',.04,0,.10,bump=(1.4,.15,.08)),bath=mat('bath','8fe6e0',.05,0,.15,bump=(3,.12,.05)),
    leaf=mat('leaf','3f8a3c',.6),leaf2=mat('leaf2','2f6f3a',.7),trunk=mat('trunk','8a6a48',.9),red=mat('red','ff7d6b',.7),white=mat('white','ffffff',.7),lamp=mat('lamp','ffd890',.4,0,3),foam=mat('foam','ffffff',.9,0,.1),flower=mat('flower','f26a92',.7),road=mat('road','cdbb9c',.9))

def mesh(name,v,f,m,smooth=False):
    d=bpy.data.meshes.new(name); d.from_pydata(v,[],f); d.materials.append(M[m]); d.update()
    if smooth:
        for p in d.polygons: p.use_smooth=True
    o=bpy.data.objects.new(name,d); sc.collection.objects.link(o); return o
def box(x,y,z,w,d,h,m,a=0,bevel=.04):
    """x/y: middle, z: foot."""
    v=[(sx*w/2,sy*d/2,q) for q in (0,h) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))]
    o=mesh('box',v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m); o.location=(x,y,z); o.rotation_euler.z=a
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=2
    return o
def slab(points,z,h,m,bevel=.05):
    n=len(points); v=[(x,y,z) for x,y in points]+[(x,y,z+h) for x,y in points]
    o=mesh('slab',v,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=2; b.limit_method='ANGLE'
    return o
def lathe(profile,x,y,z,m,n=48,smooth=True):
    v=[(r*cos(tau*i/n),r*sin(tau*i/n),q) for r,q in profile for i in range(n)]; k=len(profile)
    f=[(a*n+i,a*n+(i+1)%n,(a+1)*n+(i+1)%n,(a+1)*n+i) for a in range(k-1) for i in range(n)]
    o=mesh('lathe',v,f,m,smooth); o.location=(x,y,z); return o
def blob(cx,cy,rx,ry,wob=0,n=64,turn=0,seed=0):
    return [(cx+rx*cos(a)*(1+wob*sin(3*a+seed))*cos(turn)-ry*sin(a)*(1+wob*sin(2*a+seed))*sin(turn),cy+rx*cos(a)*(1+wob*sin(3*a+seed))*sin(turn)+ry*sin(a)*(1+wob*sin(2*a+seed))*cos(turn)) for a in (tau*i/n for i in range(n))]
def copy(o,x,y,z,a=0,s=1):
    c=bpy.data.objects.new(o.name,o.data); sc.collection.objects.link(c); c.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(s,4)@o.matrix_world
    for q in o.modifiers:
        k=c.modifiers.new(q.name,q.type); k.width=q.width; k.segments=q.segments
    return c

# ---- ground: lawn on a low wall, the beach, the sea (towards -y)
def shore(off): return [(-120,60)]+[(-120+240*i/60,-30-off+3.2*sin(i*.42)+1.6*sin(i*.97)-4*cos(i*.10)) for i in range(61)]+[(120,60)]
slab(shore(0),-1.4,1.0,'sand',0); slab(shore(3.2),-1.5,.86,'foam',0); slab(shore(4.4),-1.6,.98,'sea',0)
slab([(-400,-52),(400,-52),(400,-700),(-400,-700)],-1.5,.89,'deep',0); slab([(-400,60),(400,60),(400,-700),(-400,-700)],-1.8,1.05,'sea',0)
slab([(-400,42),(400,42),(400,400),(-400,400)],-.45,.2,'hill',0)
for x,y,r,h,m in ((-70,95,60,15,'hill'),(20,130,90,22,'hill'),(110,100,70,17,'hill'),(-150,190,120,40,'hill2'),(60,230,150,48,'hill2'),(210,200,110,38,'hill2')): o=lathe([(r*cos(t),h*sin(t)) for t in (pi/2*i/12 for i in range(13))],x,y,-1,m,48); o.scale=(1,.5,1)
slab(blob(4,2,47,24,.03),-.5,.75,'stone',.1); slab(blob(4,2,46,23.2,.03),-.4,.72,'grass',.1)

# ---- the row of rooms: each one a little further out than the last, each floor further back
H=3.3; W=5.0; turn=-.26; dirx=Vector((cos(turn),sin(turn))); diry=Vector((-sin(turn),cos(turn)))
def at(i,f): return Vector((-25+i*W*.985,6+i*.0))+Vector((0,-i*1.05))+diry*(f*1.75)
count=[9,9,8,7,6]; first=[0,0,0,1,1]
def room(i,f):
    p=at(i,f); z=.35+f*H; a=turn
    def b(dx,dy,dz,w,d,h,m,bevel=.03): q=p+dirx*dx+diry*dy; return box(q.x,q.y,z+dz,w,d,h,m,a,bevel)
    deep=11-f*1.2
    b(0,deep/2+1.6,0,W,deep,H,'wall',.02)                       # the body
    b(0,.55,-.12,W+.16,4.4,.24,'trim'); b(0,-1.5,-.20,W+.16,.30,.36,'trim')     # the terrace
    for s in (-1,1): b(s*(W/2-.06),.75,.1,.20,3.5,H-.2,'wall')   # walls between the terraces
    b(0,1.58,.12,W-.5,.10,2.62,'dark' if (i*5+f*3)%7 in (1,4) else 'room',0); b(0,1.50,.10,W-.4,.06,.14,'wood',0)
    for s in (-1,1): b(s*(W/2-.62),1.50,.16,.72,.06,2.5,'curtain',0)
    b(0,1.44,.10,W-.4,.04,2.66,'glass',0)
    for x in (-1.45,0,1.45): b(x,1.42,.1,.07,.07,2.66,'trim',0)
    b(0,-1.52,.18,W-.28,.05,.90,'glass',0); b(0,-1.52,1.08,W-.2,.10,.07,'wood',.01)
    if (i+f)%2: b(-1.2,-.1,.12,.7,1.5,.30,'white'); b(-1.2,.55,.40,.7,.55,.12,'white')
    else: b(1.1,-.2,.12,.62,.62,.42,'wood'); b(-.2,-.2,.12,.62,.62,.42,'wood')
    if f>0 or True:
        b(0,-1.95,-.10,W*.86,.50,.34,'wall',.04)
        for k in range(7):
            q=p+dirx*((k-3)*.62)+diry*-1.98; o=copy(bush if k%3 else bloom,q.x,q.y,z+.32,k,.34+.10*random.random())
    b(0,1.35,2.86,W,.16,.10,'gold',0)
def ico(m,r=1,flat=.8):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=(0,0,-60)); o=bpy.context.object; o.data.materials.append(M[m]); o.location=(0,0,0); o.scale=(1,1,flat)
    for v in o.data.vertices: v.co*=1+.16*random.uniform(-1,1)
    bpy.context.view_layer.update(); return o
bush=ico('leaf2'); bloom=ico('flower'); green=ico('leaf')
for f in range(5):
    for i in range(first[f],count[f]): room(i,f)
    # roof of the rooms that have none above them
for f in range(5):
    nxt=(range(first[f+1],count[f+1]) if f<4 else [])
    for i in range(first[f],count[f]):
        if i not in nxt:
            p=at(i,f)+diry*(1.7+(11-f*1.2)/2); box(p.x,p.y,.35+(f+1)*H-.05,W+.5,12.2-f*1.2,.30,'trim',turn); q=at(i,f)+diry*5; box(q.x,q.y,.35+(f+1)*H+.25,W-.7,5,.12,'grass',turn)
            for k in range(4): r=q+dirx*(k-1.5)*1.1+diry*random.uniform(-1.6,1.6); copy(green if k%2 else bloom,r.x,r.y,.35+(f+1)*H+.4,k,.5)

# ---- the lobby: a round tower with the teal dome, glass towards the sea
tx,ty=29.5,2.2; R=8.4
lathe([(R,0),(R,.5)],tx,ty,.3,'stone'); lathe([(R-.5,.5),(R-.5,6.2)],tx,ty,.3,'glass',48,False); lathe([(R-1.2,.5),(R-1.2,6.2)],tx,ty,.3,'room',48)
for i in range(24):
    a=tau*i/24; box(tx+(R-.45)*cos(a),ty+(R-.45)*sin(a),.8,.34,.24,5.7,'trim',a)
lathe([(R-.4,6.3),(R+1.4,6.3),(R+1.5,6.5),(R+1.4,6.9),(R-.8,6.9)],tx,ty,.3,'trim'); lathe([(R+1.42,6.52),(R+1.56,6.6),(R+1.42,6.68)],tx,ty,.3,'gold')
lathe([(R-1.5,6.9),(R-1.5,18.0)],tx,ty,.3,'wall')
for f in range(3):
    z=8.0+f*3.4
    for i in range(16):
        a=tau*i/16+.1; x,y=tx+(R-1.46)*cos(a),ty+(R-1.46)*sin(a)
        box(x,y,z+.3,.10,1.5,2.2,'room',a,0); box(x+.05*cos(a),y+.05*sin(a),z+.3,.10,1.5,2.2,'glass',a,0); box(x+.08*cos(a),y+.08*sin(a),z+.12,.28,1.9,.16,'trim',a); box(x+.06*cos(a),y+.06*sin(a),z+2.5,.16,1.8,.14,'gold',a,0)
lathe([(R-1.6,17.9),(R-.6,17.9),(R-.5,18.3),(R-1.4,18.5)],tx,ty,.3,'trim')
lathe([(R-1.6,18.4),(R-1.6,20.6)],tx,ty,.3,'room')
for i in range(16): a=tau*i/16; box(tx+(R-1.5)*cos(a),ty+(R-1.5)*sin(a),18.6,.42,.42,2.4,'trim',a)
lathe([(R-1.7,20.6),(R-.8,20.6),(R-.7,21.0),(R-1.2,21.2)],tx,ty,.3,'trim')
dome=[((R-1.3)*cos(t)**.92,21.2+5.6*sin(t)) for t in (pi/2*i/20 for i in range(20))]+[(.35,26.8)]
lathe(dome,tx,ty,.3,'teal',64)
for i in range(16):
    a=tau*i/16; v=[];
    for r,z in dome: v+=[((r+.07)*cos(a-.012),(r+.07)*sin(a-.012),z+.05),((r+.07)*cos(a+.012),(r+.07)*sin(a+.012),z+.05)]
    o=mesh('rib',v,[(2*k,2*k+1,2*k+3,2*k+2) for k in range(len(dome)-1)],'gold'); o.location=(tx,ty,.3)
lathe([(.0,27.0),(1.1,27.0),(1.1,28.4),(1.35,28.5),(.75,29.4),(.12,30.0),(.10,32.2),(0,32.3)],tx,ty,.1,'gold',24)
# a low wing between rooms and tower, with the terrace of the lobby
box(20.2,4.4,.3,9.5,9.5,5.2,'wall',-.12); box(20.2,4.2,5.5,10.2,10.4,.34,'trim',-.12)
for x in (-3,0,3): box(20.2+x,-.42,.7,2.5,.12,3.9,'room',-.12,0); box(20.2+x,-.50,.7,2.5,.06,3.9,'glass',-.12,0)

# ---- the open bath on the top: a fan turned towards the sea
c=at(3.4,4)+diry*6.2; z=.35+5*H+.25
def fan(r0,r1,a0,a1,n=30): return [(c.x+r1*cos(a),c.y+r1*sin(a)) for a in (a0+(a1-a0)*i/n for i in range(n+1))]+[(c.x+r0*cos(a),c.y+r0*sin(a)) for a in (a1+(a0-a1)*i/n for i in range(n+1))]
A0,A1=pi*1.08+turn,pi*1.92+turn
slab(fan(.4,9.9,A0-.06,A1+.06),z-.1,.34,'wood',.03); slab(fan(3.6,9.0,A0+.05,A1-.05),z+.2,.46,'stone',.05); slab(fan(4.0,8.6,A0+.09,A1-.09),z+.56,.14,'bath',0)
for i in range(13): a=A0+(A1-A0)*i/12; box(c.x+9.7*cos(a),c.y+9.7*sin(a),z+.2,.05,2.0,.95,'glass',a,0)
for i in range(7): a=A0+(A1-A0)*i/6; box(c.x+3.0*cos(a),c.y+3.0*sin(a),z+.2,.22,.22,2.9,'wood',a)
slab(fan(.2,3.7,A0-.2,A1+.2),z+3.05,.20,'teal',.04); box(c.x+diry.x*2.2,c.y+diry.y*2.2,z,11,4.4,3.0,'wall',turn); box(c.x+diry.x*2.2,c.y+diry.y*2.2,z+3,11.6,5,.28,'teal',turn)

# ---- garden: pool, deck, chairs, parasols, palms, a path to the beach
pc=(3,-13.4); slab(blob(*pc,14.6,6.3,.10,seed=1),.26,.16,'trim',.05); slab(blob(*pc,13.7,5.5,.11,seed=1),.30,.15,'pool',0)
slab(blob(pc[0]+17.6,pc[1]+1.2,3.4,3.0,.05),.26,.18,'trim',.05); slab(blob(pc[0]+17.6,pc[1]+1.2,2.8,2.4,.05),.31,.17,'bath',0)
slab(blob(pc[0]-4,pc[1]-.4,1.8,1.3,.08),.3,.5,'stone',.2)
def chair(x,y,a):
    for dx,dy,dz,w,d,h,m in ((0,0,.35,.72,1.9,.12,'white'),(0,.72,.42,.72,.62,.12,'white'),(-.3,0,0,.08,1.6,.36,'wood'),(.3,0,0,.08,1.6,.36,'wood')): box(x+dx*cos(a)-dy*sin(a),y+dx*sin(a)+dy*cos(a),.36+dz,w,d,h,m,a,.02)
def shade(x,y,m,z=.4):
    lathe([(.05,0),(.05,2.6)],x,y,z,'wood',8); n=16; v=[(0,0,3.0)]+[(1.75*cos(tau*i/n),1.75*sin(tau*i/n),2.3) for i in range(n)]
    d=bpy.data.meshes.new('shade'); d.from_pydata(v,[],[(0,1+i,1+(i+1)%n) for i in range(n)]); d.materials.append(M[m]); d.materials.append(M['white'])
    for i,p in enumerate(d.polygons): p.material_index=i//2%2
    o=bpy.data.objects.new('shade',d); o.location=(x,y,z); sc.collection.objects.link(o)
for i in range(8):
    x=-11.5+i*3.9; y=-5.5-.55*i*.6+ (0 if i<6 else -.3); chair(x,y,.05); chair(x+1.15,y-.05,.05)
    if i%2==0: shade(x+.6,y+.9,('red','teal')[i//2%2])
for i in range(7): x=-24+i*8.5; y=-26.6+1.0*sin(i*2); shade(x,y,('teal','red')[i%2],-.45);
for i in range(13): t=i/12; box(-4.4+1.4*sin(t*2.4),-20.6-t*5.6,.30-.62*min(1,t*1.8),2.8,.40,.10,'wood',.16*cos(t*2.4),.02)
def palm(h,lean):
    v=[];f=[];n=7;seg=8
    for i in range(seg+1):
        t=i/seg; r=.24-.11*t+.03*(i%2); x=lean*t*t
        v+=[(x+r*cos(tau*k/n),r*sin(tau*k/n),h*t) for k in range(n)]
    f=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(seg) for k in range(n)]
    trunk=mesh('trunk',v,f,'trunk',True); v=[];f=[]
    for j in range(15):
        a=j*2.399; up=.75-.85*(j/15); L=3.5+.4*sin(j)
        for i in range(12):
            t=i/11; x=L*t; zz=up*x-.30*x*x*(.55+.35*j/15); w=.52*sin(pi*min(1,.14+t*.86))**.7
            for s in (-1,0,1): v.append((lean+x*cos(a)-s*w*sin(a),x*sin(a)+s*w*cos(a),h+zz-(.30*abs(s))))
        q=len(v)-36
        for i in range(11):
            for s in (0,1): f.append((q+i*3+s,q+i*3+s+1,q+i*3+s+4,q+i*3+s+3))
    return trunk,mesh('fronds',v,f,'leaf')
kinds=[palm(7.6,.9),palm(6.2,-.7),palm(8.8,.4)]
spots=[(-14,-9.5),(-17.5,-14),(-9,-20.2),(9.5,-20.6),(17.5,-19),(26,-14.5),(32,-12),(38,-7.5),(42,0),(-29,-7),(-34,-1),(-38,5),(23.5,-9.2),(-22,-19),(37,9),(-3.5,-21.6)]
for i,(x,y) in enumerate(spots):
    for o in kinds[i%3]: copy(o,x,y,.2,i*1.7,.85+.25*random.random())
for t in kinds:
    for o in t: o.location.z=-80
for i in range(90):
    a=tau*i/90; x,y=4+44*cos(a),2+21.5*sin(a)
    if -7<x<3 and y<-10: continue
    copy((green,bush,bloom)[i%3],x+random.uniform(-.6,.6),y+random.uniform(-.6,.6),.45,i,.7+.5*random.random())
for i in range(18):
    x=-12+i*1.9; copy((bloom,green)[i%2],x,-3.0-i*.33,.4,i,.55)
for o in (bush,bloom,green): o.location.z=-80
lights=[(-13,-17.5),(-4,-21),(7,-21.4),(18,-16.5),(22,-6),(-8,-7.2),(12,-6.5),(30,-9.5),(-20,-9)]
for x,y in lights: lathe([(.07,0),(.05,2.3)],x,y,.3,'gold',8); lathe([(0,2.2),(.22,2.35),(.26,2.6),(.18,2.85),(0,2.95)],x,y,.3,'lamp',14)
# flags on the roof and a jetty with a little boat
for i in range(3):
    p=at(1+i*2.4,4)+diry*9.2; zz=.35+5*H+.3; lathe([(.05,0),(.04,4.4)],p.x,p.y,zz,'gold',8); v=[(.05+1.7*k/8,.12*sin(k*1.1),zz+4.3-h_) for k in range(9) for h_ in (0,1.1)]; o=mesh('flag',v,[(2*k,2*k+1,2*k+3,2*k+2) for k in range(8)],('teal','red','gold')[i],True); o.location=(p.x,p.y,0)
for i in range(16): box(-33,-29-i*1.1,-.35,2.2,.95,.12,'wood',0,.02)
for i in range(5):
    for s in (-1,1): box(-33+s*1.0,-30-i*3.8,-1.6,.18,.18,2.2,'wood',0,.02)

# ---- light and eye
def world(top,low,power):
    w=bpy.data.worlds.new('w');
    try: w.use_nodes=True
    except Exception: pass
    sc.world=w; n=w.node_tree.nodes; l=w.node_tree.links; n.clear(); o=n.new('ShaderNodeOutputWorld'); b=n.new('ShaderNodeBackground'); r=n.new('ShaderNodeValToRGB'); s=n.new('ShaderNodeSeparateXYZ'); g=n.new('ShaderNodeTexCoord')
    l.new(g.outputs['Generated'],s.inputs[0]); l.new(s.outputs['Z'],r.inputs[0]); l.new(r.outputs[0],b.inputs[0]); l.new(b.outputs[0],o.inputs[0]); b.inputs[1].default_value=power
    hexc=lambda q:[((int(q[i:i+2],16)/255)**2.2) for i in (0,2,4)]+[1]
    e=r.color_ramp.elements; e[0].position=0; e[0].color=hexc(low); e[1].position=.42; e[1].color=hexc(top)
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); sc.collection.objects.link(sun); sun.data.angle=.012
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.clip_end=2000
def look(a,b,lens): cam.location=a; cam.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler(); cam.data.lens=lens
sc.render.engine='CYCLES'; sc.cycles.samples=72; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6; sc.cycles.transparent_max_bounces=16
try:
    pr=bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX','CUDA','HIP','ONEAPI'):
        try: pr.compute_device_type=kind
        except Exception: continue
        pr.get_devices(); used=[d for d in pr.devices if d.type==kind]
        if used:
            for d in pr.devices: d.use=d.type==kind
            sc.cycles.device='GPU'; print('DEVICE',kind); break
except Exception as e: print('CPU',e)
sc.render.resolution_x=1500; sc.render.resolution_y=940; sc.render.resolution_percentage=scale; sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=90
sc.view_settings.view_transform='AgX'
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception: pass
def shot(name): sc.render.filepath=out+'/'+name; bpy.ops.render.render(write_still=True); print('DONE',name)
world('2f7fe0','bfe6ff',1.0); sun.data.energy=4.2; sun.data.color=(1,.94,.82); sun.rotation_euler=(.80,.12,-.75)
look((-34,-78,30),(3,-3,7.5),36); shot('hotel-day.jpg')
world('1a2468','ff9c78',.62); sun.data.energy=.9; sun.data.color=(1,.52,.30); sun.rotation_euler=(1.36,0,-1.15)
for n,g in (('room',1.15),('curtain',.42),('lamp',9),('pool',.55),('bath',.8),('teal',0)):
    b=next(x for x in M[n].node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Emission Strength'].default_value=g
for x,y in lights: p=bpy.data.objects.new('p',bpy.data.lights.new('p','POINT')); p.data.energy=120; p.data.color=(1,.72,.38); p.data.shadow_soft_size=.3; p.location=(x,y,2.9); sc.collection.objects.link(p)
M['room'].node_tree.nodes; look((-27,-52,9),(4,0,8.4),30); shot('hotel-dusk.jpg')
