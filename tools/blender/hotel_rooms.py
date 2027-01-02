"""Four guest rooms of the hotel as they are proposed: 202, 204, 301, 501. Pictures to choose from, not a model of the game.
blender -b --factory-startup --python hotel_rooms.py -- <out folder> --room 202 [--shots a,b,plan] [--scale 60] [--samples 128] [--views folder] [--art folder]
x runs along the row of rooms, y looks out to sea, z = 0 is the floor of the room. `views` holds the town as the game draws it from
each room (202-day-0.jpg ...: four pictures 45 degrees wide, from left to right), `art` what hotel_rooms_art.html draws.
Materials and helpers come from hotel_design.py and hotel_inside.py."""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); _in = open(os.path.join(HERE,'hotel_inside.py'),encoding='utf-8').read()
exec(_in[:_in.index('# ---------------------------------------------------------------- the shell, shared')])
from mathutils import noise as mnoise
ROOM = opt('room','202'); VIEWS = opt('views',''); ART = opt('art',''); MAIN = B; CEIL = {}
def above(f):
    """What hangs over the room: left out of the plan."""
    global B
    B = CEIL; f(); B = MAIN

# ---------------------------------------------------------------- materials
def wood(name,l,d,rough=.38,coat=.2):
    for i,k in enumerate('xyz'):
        n = N(name+k,l,rough); s = [10,10,10]; s[i] = .7; g = n.noise(3.2,n.pos(tuple(s)),7,.62); n.link(n.ramp(g,[(.28,d),(.5,l),(.74,d)]),n.b.inputs['Base Color']); n.set('Coat Weight',coat); n.set('Coat Roughness',.15); n.bump(g,.08,.003)
wood('mahog','835034','553220',.3,.35); wood('hinoki','dcb88a','c39a68',.5,.05); wood('pale','d9c3a0','bfa37c',.55,.05); wood('dark','4f3526','33211a',.35,.3); wood('whitewood','f2eee4','dcd5c6',.55,.05)
def wbox(m,x,y,z,w,d,h,a=0,bevel=.006): box(m+'xyz'[max(range(3),key=lambda i:(w,d,h)[i])],x,y,z,w,d,h,a,bevel)
def boards(name,a,b,seam,width,axis=0,rough=.4,gap=.05,coat=.15):
    n = planks(name,a,b,width,axis,rough,0,coat); x = n.new('SeparateXYZ'); n.link(n.pos(),x.inputs[0]); j = n.math('LESS_THAN',n.math('FRACT',n.math('DIVIDE',x.outputs[axis],width)),gap); m = n.new('Mix',data_type='RGBA'); n.link(j,m.inputs[0]); l = next(l for l in n.t.links if l.to_socket == n.b.inputs['Base Color']); s = l.from_socket; n.link(s,m.inputs[6]); m.inputs[7].default_value = srgb(seam); n.link(m.outputs[2],n.b.inputs['Base Color']); return n
boards('shipdeck','8f5f3a','6b4327','d9c7a0',.085,0,.28,.07,.4); boards('bare','e0cfae','c4ac84','8d7755',.15,0,.6,.03,.0); boards('creamboard','f3ecdb','e9dfc8','b5a88c',.14,0,.55,.05,.0)
boards('engawa','b98a58','9a6d41','5d3f25',.14,0,.3,.03,.25); boards('hinokiceil','d8b88c','c6a274','8b6a43',.30,0,.55,.02,.0)
n = N('whiteboard','f5f2e9',.6); x = n.new('SeparateXYZ'); n.link(n.pos(),x.inputs[0]); u = n.math('DIVIDE',x.outputs[2],.17); j = n.math('LESS_THAN',n.math('FRACT',u),.035); w = n.new('TexWhiteNoise',noise_dimensions='1D'); n.link(n.math('FLOOR',u),w.inputs['W']); g = n.noise(5,n.pos((.8,.8,7)),6,.6)
n.link(n.mul(n.mul(n.ramp(g,[(.3,'e9e5da'),(.6,'f8f5ed')]),n.ramp(w.outputs[0],[(0,.95),(1,1.)])),n.ramp(j,[(0,1.),(1,.62)])),n.b.inputs['Base Color']); n.bump(n.math('MULTIPLY',j,-1.),.5,.006)
def tatami():
    n = N('tatami','c9bf84',.75); p = n.pos(); c = n.new('TexChecker',i_Scale=1/.88); n.link(p,c.inputs['Vector']); w = [n.noise(1,n.pos(s),3,.6) for s in ((260,7,1),(7,260,1))]
    a = n.ramp(w[0],[(.3,'b9b274'),(.7,'d3ca92')]); b = n.ramp(w[1],[(.3,'aba566'),(.7,'c5bd82')]); m = n.new('Mix',data_type='RGBA'); n.link(c.outputs['Fac'],m.inputs[0]); n.link(a,m.inputs[6]); n.link(b,m.inputs[7])
    x = n.new('SeparateXYZ'); n.link(p,x.inputs[0]); e = [n.math('LESS_THAN',n.math('FRACT',n.math('DIVIDE',x.outputs[i],.88)),.012) for i in (0,1)]; j = n.math('MAXIMUM',*e); n.link(n.mul(m.outputs[2],n.ramp(j,[(0,1.),(1,.45)])),n.b.inputs['Base Color']); n.bump(n.math('SUBTRACT',n.math('ADD',w[0],w[1]),n.math('MULTIPLY',j,3.)),.25,.004)
tatami()
speck('juraku','dcc79c','cdb688',5,.95,.35,.006); speck('navypaint','23395a','1d3050',2,.5,.05,.004); speck('whitewall','f4f0e6','eae4d6',2.5,.85,.2,.006); speck('duskwall','e3bda4','d5a78d',1.2,.9,.2,.008); speck('plastersand','e6d3b6','d8c2a1',1.4,.9,.25,.01)
n = N('washi','fbf4e2',.9); n.set('Transmission Weight',0.); n.set('Subsurface Weight',0.); n.set('Emission Color',srgb('fff1d6')); n.set('Emission Strength',.18)
n = N('indigo','24406e',.85); g = n.new('TexCoord'); x = n.new('SeparateXYZ'); n.link(g.outputs['Object'],x.inputs[0]); n.link(n.ramp(n.math('ADD',n.math('DIVIDE',x.outputs[2],2.2),n.math('MULTIPLY',n.noise(6,n.pos((1,1,.3)),5,.6),.16)),[(.16,'162c55'),(.42,'31558a'),(.66,'8fa9c0'),(.9,'ece6d4')]),n.b.inputs['Base Color'])
n = N('sunset','e08a5c',.8); x = n.new('SeparateXYZ'); n.link(n.pos(),x.inputs[0]); n.link(n.ramp(n.math('DIVIDE',n.math('SUBTRACT',x.outputs[2],.55),1.8),[(0,'8d5a7c'),(.3,'cf6d5c'),(.6,'eb9a5a'),(1,'f7cf8a')]),n.b.inputs['Base Color'])
for k,c in dict(quilt='2b4a78',blush='f1c6c2',skyblue='c3e0e5',mint='cfe6da',terracotta='b9775c',apricot='e0b08f',stone_='d8cbb4',ink='22304a',rope='d9c59b',straw='c8a86c',mustard='d0a04a',oat='e9dfcc',white_='f6f2e8',leathernavy='243a56',red='b23a34').items(): cloth(k,c)
n = M['leathernavy'].node_tree.nodes; next(x for x in n if x.type == 'BSDF_PRINCIPLED').inputs['Roughness'].default_value = .38
N('iron','f3f1ea',.35,.1); N('enamel','9fc8cf',.2); N('ceramic','f2ece0',.25); N('clay','b9795a',.8); N('slate','3f4648',.35); N('mirror_','e8ecec',.02,1.); N('tv','0c0e12',.12); N('soil_','3c2e22',.95)
PAINT = ['e9514a','f0883e','f4c542','8fbf5a','3f9d8a','4aa3d0','3a5fa8','7c5fa6','e58fae','f6f2e8','6b4a35','2b2f38']
for i,c in enumerate(PAINT): N('paint%d'%i,c,.3)
n = water('tub','d3f3ef',.0,((2.2,1.),(6,.25)),.035,.02); n.set('Transmission Weight',1.); N('basin','3fa8a6',.3)
glow('soft','ffdcae',4.); glow('paperlamp','ffdfae',3.2); glow('line','ffc27e',9.)

# ---------------------------------------------------------------- shapes
def surf(m,f,nu,nv,closed=False):
    v = [f(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]; w = nu+1; put(m,v,[(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(nv) for i in range(nu)],0,True)
wob = lambda *p: mnoise.noise(Vector(p))
def pillow(m,x,y,z,w,d,h,a=0,tilt=0,seed=0):
    """A stuffed cushion lying at (x, y); `tilt` stands it up, leaning back from its front edge."""
    c,s = cos(a),sin(a); ct,st = cos(tilt),sin(tilt)
    def f(side):
        def g(u,v):
            u = 2*u-1; v = 2*v-1; k = max(0,(1-abs(u)**2.6)*(1-abs(v)**2.6))**.45; X = u*w/2*(1-.07*(1-v*v)*abs(u)); Y = v*d/2*(1-.07*(1-u*u)*abs(v)); Z = side*h/2*k*(1+.12*wob(u*2+seed,v*2,seed))
            Y,Z = Y*ct-Z*st,Y*st+Z*ct; return (x+X*c-Y*s,y+X*s+Y*c,z+Z+(d/2*st if tilt else h/2))
        return g
    surf(m,f(1),22,22); surf(m,lambda u,v: f(-1)(1-u,v),22,22)
def drape(m,x0,x1,y0,y1,z,l=.3,r=.3,near=.0,far=.3,seed=1,puff=.03,n=64):
    """A cover that lies on a bed and falls over its sides (l, r, near, far: how far down)."""
    R = .045
    def fall(s,a,b,da,db):
        if s < a: d = a-s; q = min(d/R,pi/2); return a-R*sin(q),-(R*(1-cos(q))+max(0,d-R*pi/2)),min(1,d/max(da,.01))
        if s > b: d = s-b; q = min(d/R,pi/2); return b+R*sin(q),-(R*(1-cos(q))+max(0,d-R*pi/2)),min(1,d/max(db,.01))
        return s,0,0
    def f(u,v):
        s = x0-l+(x1-x0+l+r)*u; t = y0-near+(y1-y0+near+far)*v; X,dx,ex = fall(s,x0,x1,l,r); Y,dy,ey = fall(t,y0,y1,near,far); w = wob(s*2.1,t*2.1,seed)*puff+wob(s*5.5,t*4.5,seed+9)*puff*.45; e = .035
        if ex: X += (1 if s > x1 else -1)*ex*e*(.6+sin(t*17+3*wob(t,seed,0)))
        if ey: Y += (1 if t > y1 else -1)*ey*e*(.6+sin(s*17+3*wob(s,seed,4)))
        return (X,Y,z+min(dx,dy) if (ex and ey) else z+dx+dy+(0 if ex or ey else w+puff))
    surf(m,f,n,n)
def curtain(m,a,b,z0,z1,fold=.13,amp=.045,seed=0):
    L = math.hypot(b[0]-a[0],b[1]-a[1]); ux,uy = (b[0]-a[0])/L,(b[1]-a[1])/L
    surf(m,lambda u,v: (lambda w: (a[0]+ux*L*u-uy*w,a[1]+uy*L*u+ux*w,z0+(z1-z0)*v))(amp*(.75+.25*(1-v))*sin(u*L/fold*tau+1.2*wob(u*4,v*.8,seed))),int(L/fold*14),12)
def pic(name,path,c,rough=.7,coat=0,border=None):
    """A picture on four corners: lower left, lower right, upper right, upper left."""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in c],[],[(0,1,2,3)]); u = me.uv_layers.new(); [setattr(u.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    if name not in M:
        k = N(name,'ffffff',rough)
        if path and os.path.exists(path): t = k.new('TexImage'); t.image = bpy.data.images.load(path); k.link(t.outputs[0],k.b.inputs['Base Color'])
        if coat: k.set('Coat Weight',coat)
    me.materials.append(M[name]); o = bpy.data.objects.new('in '+name,me); sc.collection.objects.link(o); return o
art = lambda n: os.path.join(ART,n+'.jpg') if ART else ''
def onwall(name,file,side,x,y,z,w,h,frame=None,t=.025,mat=0):
    """A picture on a wall. side: 'x' looks towards +x, '-x', 'y', '-y'."""
    d = {'x':(0,1,1,0),'-x':(0,-1,-1,0),'y':(-1,0,0,1),'-y':(1,0,0,-1)}[side]; ax,ay,nx,ny = d; q = lambda s,k,o: (x+ax*s+nx*o,y+ay*s+ny*o,z+k)
    if frame: [wbox(frame,*q(s*(w/2+mat+.012),-h/2-mat-.024,t/2),(.024 if ax else t),(.024 if ay else t),h+2*mat+.048) for s in (-1,1)]; [wbox(frame,*q(0,k,t/2),(w+2*mat if ax else t),(w+2*mat if ay else t),.024) for k in (-h/2-mat-.024,h/2+mat)]
    if mat: box('paper',*q(0,-h/2-mat,t*.3),(w+2*mat if ax else t*.5),(w+2*mat if ay else t*.5),h+2*mat,0,0)
    elif not frame: box('white_',*q(0,-h/2,t/2-.002),(w if ax else t),(w if ay else t),h,0,.003)
    pic(name,art(file),[q(-w/2,-h/2,t+.003 if not mat else t*.6+.003),q(w/2,-h/2,t+.003 if not mat else t*.6+.003),q(w/2,h/2,t+.003 if not mat else t*.6+.003),q(-w/2,h/2,t+.003 if not mat else t*.6+.003)])
def books(x,y,z,L,axis='y',seed=1,h=.24,depth=.17):
    r = random.Random(seed); s = 0
    while s < L-.03:
        t = r.uniform(.018,.045); k = h*r.uniform(.72,1); m = r.choice(['navy','cognac','cream','mossy','coral','velvet','sand','ink','mustard','oat']); lean = r.random() < .06
        if axis == 'y': box(m,x,y+s+t/2,z,depth*r.uniform(.85,1),t*.94,k,0,.003)
        else: box(m,x+s+t/2,y,z,t*.94,depth*r.uniform(.85,1),k,0,.003)
        s += t+(.05 if lean else 0)
def holed(m,P,w,h,hole,depth,sides=True):
    """A panel w by h with a hole in it; P takes (along, up, back) to the room. Its front looks away from back: the game does not draw the other side."""
    n = len(hole); out_ = []; ca,cb = sum(p[0] for p in hole)/n,sum(p[1] for p in hole)/n
    for a,b in hole:
        da,db = a-ca,b-cb; k = min(((w/2 if da > 0 else -w/2)-ca)/da if abs(da) > 1e-6 else 1e9,((h/2 if db > 0 else -h/2)-cb)/db if abs(db) > 1e-6 else 1e9); out_.append((ca+da*k,cb+db*k))
    for c in ((w/2,h/2),(-w/2,h/2),(-w/2,-h/2),(w/2,-h/2)): i = min(range(n),key=lambda i: math.hypot(out_[i][0]-c[0],out_[i][1]-c[1])); out_[i] = c
    v = [P(a,b,0) for a,b in hole]+[P(a,b,0) for a,b in out_]+[P(a,b,depth) for a,b in hole]; put(m,v,[(n+i,n+(i+1)%n,(i+1)%n,i) for i in range(n)]+[(i,(i+1)%n,2*n+(i+1)%n,2*n+i) for i in range(n)])
def rrect(w,h,r,n=10): return [(sx*(w/2-r)+r*cos(pi/2*(k+i/n)),sy*(h/2-r)+r*sin(pi/2*(k+i/n))) for k,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))) for i in range(n+1)]
def ringtube(m,P,loop,r): n = len(loop); [tube(m,P(*loop[i],0),P(*loop[(i+1)%n],0),r,8) for i in range(n)]
def sconce(x,y,z,nx,ny=0,e=5): lathe('brass',[(0,0),(.05,0),(.05,.02),(0,.02)],x+nx*.03,y+ny*.03,z-.06,18); tube('brass',(x,y,z-.05),(x+nx*.10,y+ny*.10,z-.05),.009); lathe('soft',[(0,-.05),(.045,-.04),(.055,.03),(.04,.08),(0,.085)],x+nx*.11,y+ny*.11,z,18); point(x+nx*.17,y+ny*.17,z+.02,e,.06)
def vase(m,x,y,z,s=1.,green=None,k=1.):
    lathe(m,[(0,0),(.06*s,0),(.10*s,.07*s),(.09*s,.16*s),(.035*s,.24*s),(.045*s,.28*s),(.028*s,.28*s),(.02*s,.22*s)],x,y,z,28)
    if green: o = stand(green,x,y,z+.26*s,k)
def line(pts,m,r): [tube(m,a,b,r,8) for a,b in zip(pts,pts[1:])]
flat = lambda m,pts,z,up=True: put(m,[(x,y,z) for x,y in pts],[tuple(range(len(pts)))[::1 if up else -1]])
ccw = lambda p: p if sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))) > 0 else p[::-1]
def window(pts,z1,step,m='bronze',bars=(),t=.05):
    ribbon('glass',pts,.05,z1); ribbon(m,pts,0,.06,.03,.10); ribbon(m,pts,z1-.07,z1,.03,.10); [ribbon(m,pts,b,b+.035,.015,.05) for b in bars]
    for x,y,a in along(pts,step,.02): box(m,x,y,0,t,.11,z1,a,0)
    x,y = pts[-1]; box(m,x,y,0,t,.11,z1,0,0)
def terrace(x0,x1,y0,y1,floor='deck'):
    box(floor,(x0+x1)/2,(y0+y1)/2,-.07,x1-x0,y1-y0,.06,0,0); box('stone',(x0+x1)/2,y1-.22,-.10,x1-x0,.44,.58,0,.01); r = random.Random(5)
    for i in range(int((x1-x0)*4.5)): x = r.uniform(x0+.1,x1-.1); o = stand((BUSH+GRASS)[i%5],x,y1-.24+r.uniform(-.08,.08),.44,r.uniform(.35,.6))
    ribbon('bulb',[(x1,y0+.02),(x1,y1-.5)][::-1],.10,.115)
def lounger(x,y,a=0):
    """The head end with its cushion is towards the room: whoever lies here looks out to sea."""
    a += pi
    q = at(x,y,a); wbox('teak_' if 'teak_x' in M else 'pale',*q(0,0),.16,.68,1.85,.05,a); box('oat',*q(0,-.25),.21,.62,1.25,.09,a,.035); u,v = q(0,.62)
    c,s = cos(a),sin(a); pillow('oat',u,v,.25,.62,.72,.10,a,-.75) if False else box('oat',*q(0,.62),.26,.62,.55,.09,a,.035); pillow('terracotta',*q(0,.72),.36,.42,.24,.12,a); [box('pale'+'z',*q(i*.3,j*.8),-.01,.05,.05,.18,a,.005) for i in (-1,1) for j in (-1,1)]

# ---------------------------------------------------------------- 202: the captain's cabin
def captain():
    L,R,D,H = -2.3,2.3,8.6,2.62; box('shipdeck',0,D/2,-.05,4.6,D,.05,0,0)
    above(lambda: [box('creamboard',0,D/2,H,4.6,D,.05,0,0)]+[wbox('whitewood',0,.55+i*1.08,H-.14,4.6,.10,.15) for i in range(8)]+[wbox('whitewood',s*2.2,D/2,H-.18,.2,D,.19) for s in (-1,1)])
    def wall(x,n,y0,y1,skip=()):
        box('navypaint',x-n*.05,(y0+y1)/2,0,.1,y1-y0,H,0,0); wbox('mahog',x+n*.012,(y0+y1)/2,0,.024,y1-y0,1.0); wbox('mahog',x+n*.03,(y0+y1)/2,1.0,.07,y1-y0,.04); wbox('mahog',x+n*.025,(y0+y1)/2,0,.05,y1-y0,.12); k = round((y1-y0)/.62)
        for i in range(k+1): wbox('mahog',x+n*.026,y0+.04+(y1-y0-.08)*i/k,.12,.03,.08,.88)
        wbox('mahog',x+n*.026,(y0+y1)/2,.91,.03,y1-y0,.09); box('brass',x+n*.012,(y0+y1)/2,2.18,.014,y1-y0,.018,0,0)
    wall(L,1,0,D); wall(R,-1,0,D); box('navypaint',0,-.05,0,4.6,.1,H,0,0)
    # the back: a door with a port in it, lockers with slats
    P = lambda a,b,c: (1.25-a,.06-c,1.05+b); holed('mahogz',P,.86,2.1,[(.17*cos(tau*i/32),.42+.17*sin(tau*i/32)) for i in range(32)],.05); ringtube('brass',P,[(.17*cos(tau*i/32),.42+.17*sin(tau*i/32)) for i in range(32)],.018); disc('glass',1.25,.02,1.3,.01); box('smokeglass',1.25,.005,1.27,.4,.01,.4,0,0); [wbox('mahog',1.25+s*.435,.0275,0,.03,.055,2.1) for s in (-1,1)]; wbox('mahog',1.25,.0275,2.09,.90,.055,.03); lathe('brass',[(0,0),(.03,0),(.03,.05),(0,.05)],.94,.07,1.0,16)
    for i in range(4):
        x = L+.33+i*.62; wbox('mahog',x,.30,0,.6,.58,2.2)
        for j in range(17): wbox('mahog',x,.605,.34+j*.095,.44,.02,.05,0,.004)
        [wbox('mahog',x+s*.26,.61,.1,.07,.03,2.0) for s in (-1,1)]; box('brass',x+.2,.64,1.05,.02,.02,.12)
    # the berth, built in
    X = L+1.5; Y0,Y1 = 2.35,4.95; C = (Y0+Y1)/2; W = Y1-Y0
    [wbox('mahog',L+.75,y,0,1.5,.07,H) for y in (Y0+.035,Y1-.035)]; wbox('mahog',L+.75,C,0,1.44,W-.14,.60)
    P = lambda a,b,c: (X-c+.02,C+a,.62+(H-.62)/2+b); hole = rrect(W-.36,1.50,.34); hole = [(a,b-.10) for a,b in hole]; holed('mahogy',P,W,H-.62,hole,.07); ringtube('brass',P,hole,.011); [wbox('mahog',X+.007,y,.62,.02,.03,H-.62) for y in (Y0+.015,Y1-.015)]
    for j in range(2):
        for i in range(3): y = C+(i-1)*(W/3-.03); wbox('mahog',X+.005,y,.07+j*.265,.03,W/3-.08,.235); box('brass',X+.04,y,.20+j*.265,.018,.13,.022,0,.006)
    box('white_',L+.74,C,.60,1.34,W-.2,.18,0,.05); drape('white_',L+.08,X-.10,Y0+.14,Y1-.2,.78,0,0,0,0,3,.025); drape('quilt',L+.08,X-.09,Y0+.13,Y1-.85,.815,0,.06,0,0,5,.045); drape('oat',L+.07,X-.08,Y0+.55,Y0+1.02,.875,0,.06,0,0,8,.02)
    for i,(m,dx,dy,w) in enumerate((('white_',.40,.27,.62),('white_',1.05,.27,.62),('ink',.46,.50,.5),('cognac',1.02,.52,.46))): pillow(m,L+dx,Y1-dy,.82+.05*(i>1),w,.42,.16,0,.95,i)
    box('navypaint',L+.02,C,.6,.02,W-.1,H-.62,0,0); wbox('mahog',L+.13,C,1.62,.24,W-.14,.03); books(L+.12,Y0+.3,1.65,1.1,'y',4); ship(L+.15,Y1-.62,1.65,.34,pi/2); ribbon('line',[(L+.24,Y0+.12),(L+.24,Y1-.12)],1.595,1.61); point(L+.35,C,1.5,7,.3)
    sconce(L+.05,Y1-.5,1.32,1,0,4); veil(X-.14,Y0+.14); tube('brass',(X-.14,Y0+.1,2.29),(X-.14,Y1-.1,2.29),.010); wbox('mahog',X+.25,C-.6,0,.36,.5,.28); box('oat',X+.25,C-.6,.28,.33,.46,.03,0,.012)
    # what hangs on the end of the berth and on the long wall
    onwall('chartframe','chart','-y',L+.80,Y0-.0,1.62,.84,.515,'mahog',.03,.06); wbox('mahog',L+.8,Y0-.015,1.12,1.1,.03,.07); [(lathe('brass',[(0,0),(.016,0),(.02,.02),(0,.03)],L+.42+i*.25,Y0-.07,1.16,14),tube('brass',(L+.42+i*.25,Y0-.02,1.15),(L+.42+i*.25,Y0-.07,1.165),.007)) for i in range(4)]
    lathe('white_',[(0,.13),(.13,.125),(.155,.09),(.125,.05),(.12,.045)],L+.42,Y0-.14,1.10,30); lathe('ink',[(.121,.0),(.123,.05)],L+.42,Y0-.14,1.10,30); lathe('black',[(0,0),(.115,-.004),(.15,-.012),(.155,-.008),(.12,.004)],L+.42,Y0-.155,1.10,30); curtain('ink',(L+.98,Y0-.07),(L+1.24,Y0-.07),.35,1.13,.10,.03,5)
    onwall('chartbig','chart','x',L+.03,6.25,1.62,1.15,.70,'mahog',.03,.0); cage(L,5.3,1.66,1); cage(L,7.15,1.66,1)
    # the chest with the round mirror
    Y = 3.35; wbox('mahog',R-.26,Y,.06,.50,1.9,.76); wbox('dark',R-.24,Y,0,.44,1.8,.06); wbox('mahog',R-.27,Y,.82,.55,1.96,.035)
    for i in range(3):
        for j in range(3): wbox('mahog',R-.52,Y+(i-1)*.61,.10+j*.235,.02,.57,.21); box('brass',R-.54,Y+(i-1)*.61,.20+j*.235,.018,.11,.02,0,.005)
    [tube('brass',(R-.50,Y+s*.95,.86),(R-.50,Y+s*.95,.93),.007) for s in (-1,-.33,.33,1)]; tube('brass',(R-.50,Y-.95,.93),(R-.50,Y+.95,.93),.007)
    P = lambda a,b,c: (R-.04,Y+a,1.58+b); c = [(.42*cos(tau*i/48),.42*sin(tau*i/48)) for i in range(48)]; put('mirror_',[P(a,b,0) for a,b in c],[tuple(range(48))]); ringtube('brass',P,c,.032); [tube('brass',P(.455*cos(t),.455*sin(t),0),(R-.09,Y+.455*cos(t),1.58+.455*sin(t)),.016,10) for t in (pi/4+k*pi/2 for k in range(4))]
    for s in (-.72,.72): cage(R,Y+s,1.62,-1)
    ship(R-.27,Y-.45,.86,.62,pi/2); lathe('ceramic',[(0,0),(.09,0),(.11,.05),(.10,.055),(.08,.02),(0,.015)],R-.27,Y+.5,.86,24); vase('navy',R-.24,Y+.78,.86,.8);
    # the chart table
    Y = 6.35; wbox('mahog',R-.44,Y,.74,.88,2.0,.045); [wbox('mahog',R-.43,Y+s*.72,0,.80,.50,.74) for s in (-1,1)]
    for s in (-1,1):
        for j in range(5): wbox('mahog',R-.84,Y+s*.72,.06+j*.135,.02,.46,.12); [box('brass',R-.86,Y+s*.72+k*.11,.105+j*.135,.016,.06,.02,0,.005) for k in (-1,1)]
    z = .788; pic('chart',art('chart'),[(R-.80,Y+.58,z),(R-.80,Y-.52,z),(R-.13,Y-.52,z),(R-.13,Y+.58,z)],.8); [box('brass',R-.46+a*.31,Y+.03+b*.5,z,.05,.05,.025,0,.006) for a in (-1,1) for b in (-1,1)]
    tube('brass',(R-.45,Y-.05,z+.01),(R-.36,Y+.12,z+.012),.006); tube('brass',(R-.45,Y-.05,z+.01),(R-.28,Y+.03,z+.012),.006); lathe('brass',[(0,0),(.06,0),(.06,.03),(0,.03)],R-.62,Y+.25,z,24); lathe('paper',[(0,.031),(.05,.031)],R-.62,Y+.25,z,24)
    lathe('brass',[(0,0),(.09,0),(.09,.02),(.012,.03),(.012,.34),(0,.34)],R-.2,Y+.82,z,20); surf('velvet',lambda u,v: (R-.26+.075*cos(pi*v),Y+.66+.32*u,z+.32+.075*sin(pi*v)),4,12); point(R-.26,Y+.82,z+.27,5,.05)
    captainchair(R-1.25,Y+.0,0)
    for dy,r in ((-.42,.16),(.02,.13),(.38,.13)): P = lambda a,b,c: (R-.05,Y+dy+a,1.62+b); c = [(r*cos(tau*i/36),r*sin(tau*i/36)) for i in range(36)]; put('paper',[P(a,b,0) for a,b in c],[tuple(range(36))]); ringtube('brass',P,c,.02); hands(R-.06,Y+dy,1.62,r)
    wbox('mahog',R-.12,Y,1.96,.24,1.7,.03); [tube('paper',(R-.14,Y-.7+i*.02,2.02+(i%2)*.06),(R-.14,Y-.05+i*.03,2.02+(i%2)*.06),.032,12) for i in range(3)]; books(R-.12,Y+.2,1.99,.55,'y',9,.2,.15)
    # a bench by the window, a round table
    wbox('mahog',L+.95,D-.52,0,1.86,.74,.34); box('leathernavy',L+.95,D-.52,.34,1.84,.72,.13,0,.04); wbox('mahog',L+.05,D-1.15,0,.08,2.0,.95); wbox('mahog',L+.42,D-1.42,0,.72,1.1,.34); box('leathernavy',L+.42,D-1.42,.34,.70,1.08,.13,0,.04)
    for i in range(2): box('leathernavy',L+.16,D-.55-i*.9,.47,.16,.82,.42,0,.05)
    pillow('oat',L+.42,D-.42,.47,.46,.46,.16,pi/2-.3,1.1,2); pillow('cognac',L+.40,D-1.55,.47,.44,.44,.16,pi/2+.1,1.1,6); pillow('red',L+1.55,D-.34,.47,.42,.42,.15,-.2,1.0,7)
    lathe('brass',[(0,0),(.20,0),(.20,.02),(.025,.04),(.02,.5),(0,.5)],L+1.25,D-1.60,0,24); lathe('mahogx',[(0,.5),(.32,.5),(.33,.52),(.32,.54),(0,.54)],L+1.25,D-1.60,0,40); cup(L+1.15,D-1.65,.54); cup(L+1.4,D-1.53,.54)
    box('navy',.05,4.55,.0,1.55,3.5,.012,0,.004); [box('oat',.05+a*.68,4.55,.0125,.025,3.3,.002,0,0) or box('oat',.05,4.55+b*1.65,.0125,1.38,.025,.002,0,0) for a in (-1,1) for b in (-1,1)]
    for y in (1.6,3.76,5.92): above(lambda: [lathe('brass',[(.11,H-.005),(.11,H-.03),(.09,H-.05),(.09,H-.03)],.05,y+.02,0,28),lathe('soft',[(.085,H-.04),(.08,H-.10),(.05,H-.14),(0,H-.15)],.05,y+.02,0,24)]); point(.05,y,H-.22,15,.09)
    lathe('brass',[(0,.0),(.10,.01),(.085,.05),(.06,.12),(.045,.17),(0,.18)],R-.20,1.55,1.66,28); tube('brass',(R-.0,1.55,1.9),(R-.20,1.55,1.9),.01); tube('brass',(R-.20,1.55,1.84),(R-.20,1.55,1.9),.008); tube('rope',(R-.20,1.55,1.66),(R-.20,1.55,1.48),.009)
    window([(L,D),(R,D)],2.45,1.15,'bronze'); wbox('mahog',0,D-.03,2.45,4.6,.14,.2); curtain('ink',(L+.05,D-.16),(L+.46,D-.16),0,2.44,.10,.04); curtain('ink',(R-.42,D-.16),(R-.05,D-.16),0,2.44,.10,.04)
    [box('stone',s*2.46,D+1.5,-.1,.32,3.4,2.9,0,.01) for s in (-1,1)]; terrace(L,R,D+.05,D+3.15); lounger(.95,D+1.68,.0); lounger(-.95,D+1.68,.0)
def veil(x,y): curtain('ink',(x,y),(x,y+.36),.80,2.28,.075,.035)
def hands(x,y,z,r): tube('black',(x,y,z),(x,y+r*.55,z+r*.35),.004); tube('black',(x,y,z),(x,y-r*.1,z+r*.75),.004)
def ship(x,y,z,s,a):
    """A three-masted ship on a stand, s long."""
    q = at(x,y,a); k = lambda u,v: (lambda t,w: (*q((t-.5)*s,w*.11*s*(1-abs(2*t-1)**3.2)**.6*(1-.55*(1-abs(2*v-1))**0*(0 if 0 else 0))*(2*v-1)),0))(u,v)
    def hull(u,v): t = 2*u-1; w = .085*s*max(0,1-abs(t)**3)**.6; b = 2*v-1; h = .10*s*(1-abs(b)**2.4)**.5; e = .05*s*t*t; X,Y = q(t*s*.46,b*w); return (X,Y,z+.17*s-h+e)
    surf('mahogx',hull,24,12); surf('pale'+'x',lambda u,v: (*q((2*u-1)*s*.45,(2*v-1)*.08*s*max(0,1-abs(2*u-1)**3)**.6),z+.165*s+.05*s*(2*u-1)**2),24,4); wbox('dark',x,y,z,(.36*s if abs(cos(a)) > .5 else .10*s),(.10*s if abs(cos(a)) > .5 else .36*s),.02); [tube('brass',(*q(d*s,0),z),(*q(d*s,0),z+.09*s),.008*s+.002) for d in (-.15,.15)]
    for d,h in ((-.27,.5),(.0,.62),(.25,.52)):
        tube('pale'+'z',(*q(d*s,0),z+.15*s),(*q(d*s,0),z+(.17+h)*s),.006*s+.001)
        for j in range(3): z0 = z+(.26+j*.155*h/.56)*s; w = (.15-.03*j)*s; hh = .13*s*h/.56; surf('oat',lambda u,v: (*q(d*s+.045*s*sin(pi*v)+.01*s,(2*u-1)*w*(1-.12*v)),z0+hh*v),8,6)
    line([(*q(.46*s,0),z+.22*s),(*q(.66*s,0),z+.29*s)],'pale'+'x',.005*s+.001)
def cage(x,y,z,n): lathe('brass',[(0,-.02),(.07,-.02),(.07,.02),(0,.02)],x+n*.06,y,z-.13,20); tube('brass',(x,y,z-.13),(x+n*.06,y,z-.13),.012); lathe('soft',[(0,-.10),(.045,-.10),(.048,.03),(.03,.07),(0,.08)],x+n*.06,y,z,18); [tube('brass',(x+n*.06+.058*cos(t),y+.058*sin(t),z-.11),(x+n*.06+.058*cos(t),y+.058*sin(t),z+.06),.005,6) for t in (tau*i/6 for i in range(6))]; lathe('brass',[(.063,.055),(.063,.07),(0,.11)],x+n*.06,y,z,20); point(x+n*.16,y,z,5,.06)
def cup(x,y,z): lathe('ceramic',[(0,.008),(.025,.008),(.036,.03),(.038,.065),(.034,.065),(.03,.02),(0,.015)],x,y,z,22); lathe('ceramic',[(0,0),(.055,.004),(.062,.012),(0,.006)],x,y,z,24)
def captainchair(x,y,a):
    q = at(x,y,a); tub(x,y,a,'cognac','mahogz',1.0); [sweep('mahogx',x,y,0,[(.33,.76),(.39,.76),(.39,.795),(.33,.795)],a+.95,a+tau-.95,30,0,False)]

# ---------------------------------------------------------------- 204: a tatami room that bends along the sea
PAPER = True    # the sliding doors stand where they are; the game moves them
def washitsu():
    A,BB,H = 8.25,11.2,2.55; e = lambda t,d=0: ((A-d)*sin(t),(BB-d)*cos(t)); G = [e(pi/2*i/48) for i in range(49)]+[(7.95,-1.6)]; I = [e(pi/2*i/9,1.5) for i in range(10)]; yb = -1.6
    T_ = ccw([(0,yb),(I[-1][0],yb)]+I[::-1]); flat('tatami',T_,0); band = ccw(I+[(I[-1][0],yb)]+G[::-1]); flat('engawa',band,-.012)
    for a,b in zip(I+[(I[-1][0],yb)],I[1:]+[(I[-1][0],yb)]):
        if a == b: continue
        m = ((a[0]+b[0])/2,(a[1]+b[1])/2); t = math.atan2(b[1]-a[1],b[0]-a[0]); L = math.hypot(b[0]-a[0],b[1]-a[1]); wbox('hinoki',*m,-.03,L,.12,.034,t); wbox('hinoki',*m,1.98,L,.12,.10,t); wbox('hinoki',*m,H-.06,L,.12,.06,t); k = int(L/.055); [wbox('hinoki',a[0]+(b[0]-a[0])*(i+.5)/k,a[1]+(b[1]-a[1])*(i+.5)/k,2.08,.014,.03,H-2.14,t,.002) for i in range(k)]
    for x,y in I+[(I[-1][0],yb)]: wbox('hinoki',x,y,-.02,.11,.11,H+.02)
    above(lambda: [flat('hinokiceil',T_,H,False),flat('soffit',band,H-.10,False)]+[wbox('hinoki',3.4,y,H-.03,7.6,.035,.03) for y in (-1.2+.62*i for i in range(6))]+[wbox('hinoki',1.9+.0,2.52+.62*i,H-.03,max(.5,2*(6.75*math.sqrt(max(0,1-((2.52+.62*i)/9.7)**2))-1.9)),.035,.03) for i in range(12)])
    def shoji(a,b,z=1.96):
        t = math.atan2(b[1]-a[1],b[0]-a[0]); L = math.hypot(b[0]-a[0],b[1]-a[1]); q = lambda s,o: (a[0]+(b[0]-a[0])*s/L-sin(t)*o,a[1]+(b[1]-a[1])*s/L+cos(t)*o); box('washi',*q(L/2,0),.03,L-.03,.006,z-.05,t,0)
        for s in (.02,L-.02): wbox('hinoki',*q(s,0),0,.04,.034,z,t,.003)
        for k in (.0,.30,z-.05): wbox('hinoki',*q(L/2,0),k,L,.034,.05 if k != .3 else .03,t,.003)
        for i in range(1,4): wbox('hinoki',*q(L*i/4,0),.05,.011,.018,z-.1,t,0)
        for j in range(1,7): wbox('hinoki',*q(L/2,0),.30+(z-.35)*j/7,L-.05,.018,.011,t,0)
    mid = lambda a,b,s: (a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s)
    for i in range(9) if PAPER else ():
        a,b = I[i],I[i+1]
        if i in (0,): shoji(a,mid(a,b,.52)); shoji(mid(a,b,.48),b)
        elif i in (2,6): shoji(mid(a,b,.5),b)
        elif i in (8,): shoji(a,mid(a,b,.5)); shoji(mid(a,b,.5),b)
    window(G,2.40,1.15,'bronze'); ribbon('bronze',G,2.40,H,.02,.06)
    # the left wall: closets, the alcove, the shelves
    box('juraku',-.05,4.,0,.1,11.3,H,0,0); box('juraku',3.4,yb-.05,0,6.8,.1,H,0,0)
    wbox('hinoki',.36,.45,1.98,.74,4.1,.10); box('juraku',.36,.45,2.08,.70,4.1,H-2.08,0,0); [wbox('hinoki',.72,y,0,.10,.10,H) for y in (-1.55,2.5)]
    for i in range(4): y = -1.06+i*.99; x = .68-.03*(i%2); box('indigo',x,y,.02,.025,1.0,1.95,0,0); [wbox('dark',x,y+s*.49,.0,.035,.02,1.98,0,.002) for s in (-1,1)]; [wbox('dark',x,y,k,.035,1.0,.02,0,.002) for k in (.01,1.95)]; lathe('black',[(0,0),(.03,0),(.03,.006),(0,.006)],x+.016,y+(.38 if i%2 else -.38),.95,20)
    y0,y1 = 2.55,4.75; box('dark'+'y',.36,(y0+y1)/2,0,.72,y1-y0,.13,0,.008); box('tatami',.36,(y0+y1)/2,.13,.66,y1-y0-.02,.012,0,0); wbox('hinoki',.70,(y0+y1)/2,2.02,.10,y1-y0,.13); box('juraku',.70,(y0+y1)/2,2.15,.08,y1-y0,H-2.15,0,0)
    lathe('dark'+'z',[(.075,0),(.07,.6),(.078,1.3),(.068,2.0),(.073,H)],.66,y1+.04,0,20); spot(.5,(y0+y1)/2,2.12,26,(.05,(y0+y1)/2,1.),1.5,.1)
    Y = (y0+y1)/2-.15; box('ink',.022,Y,.52,.008,.56,1.46,0,0); pic('scroll',art('scroll'),[(.03,Y-.23,.66),(.03,Y+.23,.66),(.03,Y+.23,1.84),(.03,Y-.23,1.84)]); tube('dark'+'y',(.035,Y-.32,.52),(.035,Y+.32,.52),.016,12); tube('dark'+'y',(.03,Y-.29,1.98),(.03,Y+.29,1.98),.008)
    vase('clay',.38,y1-.42,.142,1.05); twig(.38,y1-.42,.42)
    Y0,Y1 = 4.95,7.1; wbox('dark',.33,(Y0+Y1)/2,0,.66,Y1-Y0,.42); [box('indigo',.665,Y0+.27+i*.535,.03,.012,.51,.36,0,0) for i in range(4)]; wbox('dark',.22,Y0+.6,1.05,.40,1.2,.03); wbox('dark',.22,Y1-.65,1.32,.40,1.3,.03); wbox('dark',.22,Y0+1.1,1.05,.38,.03,.30); [lathe(m,[(0,0),(.05,0),(.085,.07),(.08,.075),(.045,.01),(0,.01)],.24,Y0+.25+i*.28,1.08,24) for i,m in enumerate(('ceramic','navy','clay'))]; vase('ink',.24,Y1-.35,1.35,.8); lathe('ceramic',[(0,0),(.11,0),(.15,.07),(.11,.15),(.06,.17),(0,.18)],.3,Y1-.5,.42,28)
    andon(.34,Y0+.5,.42,.20,.42,10)
    # the bed on its low platform
    x0,x1 = 1.75,5.15; wbox('hinoki',(x0+x1)/2,-.42,.0,x1-x0+.5,2.36,.16); ribbon('line',[(x0-.2,.72),(x1+.2,.72)][::-1],.02,.03); wbox('hinoki',(x0+x1)/2,yb+.06,0,x1-x0+.5,.1,1.05); box('indigo',(x0+x1)/2,yb+.02,1.05,x1-x0+.5,.03,1.1,0,0); ribbon('line',[(x0-.2,yb+.09),(x1+.2,yb+.09)],1.055,1.065); point(x0+.9,yb+.25,1.3,5,.3); point(x1-.9,yb+.25,1.3,5,.3)
    for i,x in enumerate((x0+.83,x1-.83)):
        box('white_',x,-.45,.16,1.5,2.05,.16,0,.05); drape('white_',x-.74,x+.74,-1.42,.56,.33,.12,.12,0,.12,20+i,.045); drape('quilt' if i == 0 else 'straw',x-.76,x+.76,-.02,.48,.40,.14,.14,0,.0,30+i,.02); [pillow(m,x+dx,-1.22+dy,.38+.05*k,.6,.38,.16,0,.35,i*3+k) for k,(m,dx,dy) in enumerate((('white_',0,0),('ink' if i else 'oat',.0,.22)))]
    andon(x1+.55,-1.25,0,.24,.62,12)
    # the kotatsu
    cx,cy = 3.7,4.55; K = .78; box('dark'+'x',cx,cy,.02,1.1,1.1,.30,0,0)
    def futon(u,v):
        u = 2*u-1; v = 2*v-1; r = max(abs(u),abs(v)); g = 1.32; X,Y = u*g,v*g; top = .60; k = max(0,(r-.50)/.50); z = .36*(1-min(1,k*1.25)**.8)+.035; w = wob(X*2.6,Y*2.6,3)*.05*min(1,k*2.2); return (cx+X,cy+Y,max(.02,z+w) if k < .98 else .012)
    surf('quilt',futon,56,56); pattern(cx,cy); wbox('dark',cx,cy,.405,1.28,1.28,.045,0,.012); [box('straw',cx+a*1.05,cy+b*1.05,.0,.58,.58,.06,0,.028) if 0 else pillow(m,cx+a*1.42,cy+b*1.42,.0,.62,.62,.10,0,0,i) for i,(a,b,m) in enumerate(((1,0,'straw'),(-1,0,'straw'),(0,1,'straw'),(0,-1,'straw')))]
    for a,b in ((1,0),(-1,0)): zaisu(cx+a*1.5,cy,pi if a > 0 else 0)
    tray(cx,cy,.45); lathe('ceramic',[(0,0),(.10,0),(.17,.07),(.165,.075),(.09,.012),(0,.012)],cx+.32,cy+.3,.45,30); [lathe('orange_' if 'orange_' in M else 'paint1',[(0,0),(.032,.008),(.042,.032),(.03,.058),(0,.062)],cx+.32+.055*cos(t),cy+.3+.055*sin(t),.465+.045*(k==3),16) for k,t in enumerate((.2,2.3,4.4,1.))]
    def lamp_(): lathe('paperlamp',[(.02,1.62),(.24,1.64),(.38,1.72),(.43,1.82),(.38,1.92),(.24,2.0),(.02,2.02)],cx,cy,0,44); [lathe('hinoki'+'z',[(.43*k+.003,z),(.43*k+.007,z+.003),(.43*k+.003,z+.006)],cx,cy,0,44) for k,z in ((.60,1.645),(.84,1.69),(.97,1.77),(1.,1.82),(.97,1.87),(.84,1.95),(.60,1.995))]; tube('black',(cx,cy,2.0),(cx,cy,H),.005)
    above(lamp_); point(cx,cy,1.55,24,.35); point(cx,cy,2.12,8,.3)
    # the veranda inside the glass
    for t,tt in ((1.02,.98),(1.28,1.32)): x,y = e(t,.74); lowchair(x,y,math.atan2(cos(tt)/BB,sin(tt)/A))
    x,y = e(1.15,.62); lathe('hinoki'+'x',[(0,.34),(.27,.34),(.28,.355),(.27,.37),(0,.37)],x,y,0,36); [tube('hinoki'+'z',(x+.18*cos(k),y+.18*sin(k),.34),(x+.22*cos(k),y+.22*sin(k),0),.014) for k in (.4,2.5,4.6)]; cup(x-.08,y+.05,.37); cup(x+.1,y-.06,.37)
    x,y = e(.22,.72); pot(x,y,'tree',.75,.26); x,y = e(.56,.72); andon(x,y,0,.26,.7,12); x,y = e(.40,.70); andon(x,y,0,.22,.5,9)
    x,y = e(1.08,.35); lathe('glass',[(.03,2.06),(.055,2.03),(.06,1.99),(.05,1.955)],x,y,0,22); tube('ink',(x,y,2.06),(x,y,2.44),.003); tube('red',(x,y,1.97),(x,y,1.82),.002); box('paper',x,y,1.62,.05,.003,.2,.6,0)
    # outside
    O = [e(pi/2*i/30,-1.15) for i in range(31)]+[(9.2,-1.6)]; ring_ = ccw(O+G[::-1]); flat('deck',ring_,-.06); O2 = [e(pi/2*i/30,-1.15) for i in range(31)]; O3 = [e(pi/2*i/30,-1.6) for i in range(31)]; slab('stone',O3+O2[::-1],-.1,.55,0); r = random.Random(3)
    for i in range(95): t = r.uniform(0.02,1.55); x,y = e(t,-1.38+r.uniform(-.06,.06)); stand((BUSH+GRASS)[i%5],x,y,.42,r.uniform(.3,.5))
    box('stone',-.16,12.,-.1,.32,2.2,2.9,0,.01)
def pattern(cx,cy): pass
def twig(x,y,z):
    r = random.Random(11); p = Vector((x,y,z)); d = Vector((.18,.1,1)).normalized()
    for i in range(9):
        q = p+d*.085; tube('bark',p,q,.008-.0006*i,6)
        if i > 1:
            for k in (-1,1): s = Vector((.5*k*r.uniform(.2,1),.9*k*r.uniform(.3,1),.9)).normalized()*r.uniform(.10,.2); tube('bark',q,q+s,.0035,5); [lathe('blush',[(0,-.012),(.014,-.004),(.016,.004),(0,.012)],*(q+s*t+Vector((r.uniform(-.02,.02),)*3)),8) for t in (.5,.75,1.)]
        p = q; d = (d+Vector((r.uniform(-.2,.35),r.uniform(-.35,.25),.1))).normalized()
def andon(x,y,z,w,h,e): box('paperlamp',x,y,z+.05,w-.03,w-.03,h-.08,0,0); [wbox('dark',x+a*w/2,y+b*w/2,z,.018,.018,h,0,.002) for a in (-1,1) for b in (-1,1)]; [(wbox('dark',x+a*w/2,y,z+k,.016,w,.016,0,.002),wbox('dark',x,y+a*w/2,z+k,w,.016,.016,0,.002)) for a in (-1,1) for k in (.035,h*.36,h-.02)]; point(x,y+w,z+h*.7,e*.35,.15); point(x+w,y,z+h*.7,e*.35,.15)
def zaisu(x,y,a): q = at(x,y,a); surf('hinoki'+'x',lambda u,v: (*q(-.30-.16*max(0,v-.25)**1.3+.42*(1-v)*(1 if v < .25 else 0)*4*(.25-v)*0+(.5*(1-v/.25) if v < .25 else 0),(2*u-1)*.24*(1-.08*v)),.075+(0 if v < .25 else .62*(v-.25)/.75)),10,20); pillow('ink',*q(-.37,0),.16,.44,.44,.09,a-pi/2,1.25,3)
def tray(x,y,z): box('red',x-.18,y-.12,z,.36,.26,.012,.2,.005); lathe('slate',[(0,0),(.05,0),(.075,.04),(.06,.085),(.025,.095),(0,.1)],x-.25,y-.12,z+.012,24); [lathe('ceramic',[(0,0),(.022,0),(.034,.05),(.031,.05),(.02,.006),(0,.006)],x-.1+i*.09,y-.16+i*.06,z+.012,18) for i in range(2)]
def lowchair(x,y,a):
    q = at(x,y,a); surf('straw',lambda u,v: (*q(.36-.74*v if v < .6 else -.085-.30*(v-.6)/.4*.8,(2*u-1)*.30),.34-.05*v/.6 if v < .6 else .29+.50*(v-.6)/.4),8,24); pillow('ink',*q(.05,0),.32,.52,.5,.10,a,0,4); pillow('oat',*q(-.20,0),.36,.44,.36,.12,a-pi/2,1.15,5)
    for s in (-.32,.32): line([(*q(.34,s),0),(*q(.36,s),.35),(*q(-.12,s),.29),(*q(-.36,s),.80)],'hinoki'+'x',.016); line([(*q(-.34,s),0),(*q(-.10,s),.30)],'hinoki'+'x',.016); line([(*q(.36,s),.35),(*q(.30,s),.54),(*q(-.24,s),.56)],'hinoki'+'x',.014)

# ---------------------------------------------------------------- 301: the painter's room
def painter():
    L,R,D,H = -2.3,2.3,6.7,2.78; box('bare',0,D/2,-.05,4.6,D,.05,0,0); [box('whiteboard',s*2.35,D/2,0,.1,D,H,0,0) for s in (-1,1)]; box('skyblue',0,-.05,0,4.6,.1,H,0,0)
    [wbox('whitewood',s*2.285,D/2,0,.03,D,.14) for s in (-1,1)]; above(lambda: [box('whitewall',0,D/2,H,4.6,D,.05,0,0)]+[wbox('pale',0,.7+i*1.5,H-.16,4.6,.12,.16) for i in range(5)])
    r = random.Random(4)
    for i in range(70): x,y = r.gauss(-.35,.55),r.gauss(4.5,.55); s = r.uniform(.004,.022); lathe('paint%d'%r.randrange(10),[(0,.0015),(s,.001)],x,y,0,10) if abs(x) < 2.2 and y < D-.1 else None
    # the studio window: a grid of white bars, a door at the right
    window([(L,D),(R,D)],2.62,.66,'iron',(.55,1.24,1.93),.035); wbox('whitewood',0,D-.02,2.62,4.6,.12,.16); [curtain('sheer',(x,D-.14),(x+.42,D-.14),0,2.6,.09,.035) for x in (L+.04,R-.46)]
    # the iron bed, its head against the back wall on the left
    x0,x1,y0,y1 = L+.22,L+1.72,.16,2.2
    for y,h in ((y0-.03,1.22),(y1+.04,.82)):
        [tube('iron',(x,y,0),(x,y,h),.019,12) for x in (x0,x1)]; [lathe('brass',[(0,-.03),(.03,-.015),(.034,.01),(.02,.035),(0,.04)],x,y,h+.02,16) for x in (x0,x1)]; c = (x0+x1)/2; w = (x1-x0)/2; line([(c+w*cos(pi*i/20),y,h-.10+.16*sin(pi*i/20)) for i in range(21)],'iron',.014); tube('iron',(x0,y,.42),(x1,y,.42),.013); tube('iron',(x0,y,h-.14),(x1,y,h-.14),.012); [tube('iron',(x0+(x1-x0)*i/7,y,.42),(x0+(x1-x0)*i/7,y,h-.10+.16*sin(pi*i/7)),.009) for i in range(1,7)]
    [tube('iron',(x,y0,.34),(x,y1,.34),.018) for x in (x0,x1)]; box('white_',c,(y0+y1)/2,.36,1.44,1.98,.20,0,.06); drape('white_',x0+.02,x1-.02,y0+.05,y1-.05,.56,.16,.16,0,.05,40,.03); drape('blush',x0+.0,x1+.0,y0+.62,y1-.03,.625,.30,.30,0,.04,41,.045); drape('skyblue',x0-.01,x1+.01,y1-.62,y1-.18,.685,.26,.26,0,0,42,.022)
    for i,(m,dx,dy,w_,t) in enumerate((('white_',-.36,.28,.66,.85),('white_',.36,.28,.66,.85),('mint',-.3,.50,.46,.95),('blush',.28,.52,.44,.95))): pillow(m,c+dx,y0+dy,.62+.03*(i>1),w_,.46 if i < 2 else .42,.17,0,-t+pi if False else t-2*t,i) if False else pillow(m,c+dx,y0+dy,.62+.03*(i>1),w_,.44,.16,pi,t,i)
    box('whitewoodz',x1+.32,.28,0,.42,.42,.5,0,.01); lathe('clay',[(0,0),(.07,0),(.09,.10),(.05,.20),(.02,.23),(0,.23)],x1+.32,.26,.5,24); lathe('shadeglow',[(.15,.22),(.09,.40),(0,.40)],x1+.32,.26,.5,24); point(x1+.32,.3,.78,5,.06); books(x1+.16,.33,.5,.1,'x',3,.03,.2)
    # canvases on the back wall and studies pegged to a line
    onwall('canvas2','canvas2','y',c,.0,1.86,.95,.76); onwall('canvas1','canvas1','y',1.84,.0,1.72,.56,.70,'pale'); plaindoor(.72,.0,'whitewood','brass')
    a,b = (L+.05,2.5),(L+.05,5.3)
    line([(L+.06,2.5+2.8*i/20,2.02-.10*sin(pi*i/20)) for i in range(21)],'rope',.004)
    for i in range(6): y = 2.74+i*.46; z = 2.02-.10*sin(pi*(y-2.5)/2.8); w,h = .27,.345; t = .05*sin(i*2.1); pic('study%d'%i,art('study%d'%i),[(L+.065+.02,y-w/2,z-h-t*w),(L+.065+.02,y+w/2,z-h+t*w),(L+.065,y+w/2,z+t*w*.3),(L+.065,y-w/2,z)]); wbox('pale',L+.07,y,z-.03,.012,.012,.06,0,.002)
    # a long shelf of pigments and a work bench along the left wall
    for j,z in enumerate((1.18,)): wbox('whitewood',L+.11,3.9,z,.22,2.6,.03); [jar(L+.11,2.75+i*.135,z+.03,i) for i in range(18)]
    wbox('pale',L+.36,3.95,.72,.66,2.5,.05); [wbox('whitewood',L+.1+a*.54,2.78+b*2.34,0,.06,.06,.72) for a in (0,1) for b in (0,1)]; wbox('whitewood',L+.36,3.95,.20,.6,2.4,.03)
    for i in range(3): y = 3.0+i*.33; brushes(L+.28,y,.77,i)
    lathe('whitewoodx',[(0,0),(.19,0),(.19,.012),(0,.012)],L+.42,4.35,.77,30); [lathe('paint%d'%i,[(.028,.0),(.02,.014),(0,.017)],L+.42+.135*cos(i*.62),4.35+.135*sin(i*.62),.782,12) for i in range(10)]; [box('paint%d'%(i%9),L+.5+.02*(i%3),4.72+i*.045,.77,.13,.03,.022,.25*sin(i*3),.008) for i in range(9)]
    for i,(w,h,m) in enumerate(((.8,.6,'oat'),(.6,.75,'white_'),(.5,.5,'mint'))): box(m,L+.26+i*.07,3.2+i*.5,.235,.025,w*.8,.36+.05*i,0,.003)
    # the easel in the light of the window
    ex,ey,ea = -.55,5.05,radians(287); q = at(ex,ey,ea);
    for s in (-.34,.34): tube('pale'+'z',(*q(.16,s),0),(*q(-.06,s*.18),2.02),.018)
    tube('pale'+'z',(*q(-.62,0),0),(*q(-.07,0),1.92),.016); wbox('pale',*q(.10,0),.78,.05,.95,.05,ea); wbox('pale',*q(.0,0),1.62,.04,.16,.05,ea); P = lambda s,k: (*q(.14-.075*k/.8,s),.83+k); w,h = 1.02,.785
    put('oat',[P(-w/2,0),P(w/2,0),P(w/2,h),P(-w/2,h)]+[(x-.02*cos(ea),y-.02*sin(ea),z) for x,y,z in (P(-w/2,0),P(w/2,0),P(w/2,h),P(-w/2,h))],[(7,6,5,4),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); [tube('paley',*((x-.03*cos(ea),y-.03*sin(ea),z) for x,y,z in (P(*a),P(*b))),.018) for a,b in (((-w/2+.02,.02),(w/2-.02,.02)),((-w/2+.02,h-.02),(w/2-.02,h-.02)),((-w/2+.02,.02),(-w/2+.02,h-.02)),((w/2-.02,.02),(w/2-.02,h-.02)),((0,.02),(0,h-.02)))]; pic('easel',art('easel'),[(x+.004*cos(ea),y+.004*sin(ea),z) for x,y,z in (P(-w/2,0),P(w/2,0),P(w/2,h),P(-w/2,h))],.45,.15)
    sx,sy = q(.80,-.62); lathe('pale'+'x',[(0,.60),(.17,.60),(.18,.62),(.17,.645),(0,.65)],sx,sy,0,30); [tube('pale'+'z',(sx+.12*cos(k),sy+.12*sin(k),.60),(sx+.20*cos(k),sy+.20*sin(k),0),.014) for k in (.3,1.87,3.44,5.01)]; ring('pale'+'x',sx,sy,.24,.145,.17,.018,30)
    sx,sy = q(.18,.86); box('whitewoodz',sx,sy,0,.42,.38,.66,ea,.01); brushes(sx-.08,sy+.05,.66,7); lathe('pale'+'x',[(0,0),(.15,0),(.15,.01),(0,.01)],sx+.08,sy-.04,.66,24); [lathe('paint%d'%k,[(.022,0),(.016,.012),(0,.014)],sx+.08+.10*cos(k*.9),sy-.04+.10*sin(k*.9),.67,10) for k in range(7)]
    # the right wall: a big table, an armchair, canvases leaning
    for i,(w,h,m) in enumerate(((1.0,1.25,'white_'),(.8,1.0,'blush'),(1.1,.8,'skyblue'))): y = 1.25+i*.28; put(m,[(R-.05-.22-i*.05,y-w/2,0),(R-.05-.22-i*.05,y+w/2,0),(R-.06-i*.03,y+w/2,h),(R-.06-i*.03,y-w/2,h)],[(3,2,1,0)]); put('pale'+'y',[(R-.03-.22-i*.05,y-w/2,0),(R-.03-.22-i*.05,y+w/2,0),(R-.04-i*.03,y+w/2,h),(R-.04-i*.03,y-w/2,h)],[(0,1,2,3)])
    pic('lean',art('canvas1'),[(R-.43,1.0,.0),(R-.43,1.62,.0),(R-.17,1.62,.76),(R-.17,1.0,.76)][::1] if 0 else [(R-.44,1.72,0),(R-.44,1.10,0),(R-.20,1.10,.76),(R-.20,1.72,.76)])
    wing(1.35,3.35,radians(150),'mint'); lathe('pale'+'x',[(0,.42),(.25,.42),(.26,.435),(.25,.45),(0,.45)],1.95,4.15,0,32); [tube('pale'+'z',(1.95+.15*cos(k),4.15+.15*sin(k),.42),(1.95+.2*cos(k),4.15+.2*sin(k),0),.013) for k in (.5,2.6,4.7)]; cup(1.9,4.12,.45); vase('ceramic',2.03,4.24,.45,.55)
    onwall('wallbig','easel','-x',R,4.35,1.6,1.15,.88,'pale',.03,.10) if 0 else [onwall('st%d'%i,'study%d'%i,'-x',R,3.15+.62*k,1.72-.0*k,.34,.435,'pale',.022,.05) for k,i in enumerate((5,2,0))]
    strip(.55,3.1)
    for x,y in ((-.9,3.7),(.9,3.7),(-.9,1.4)): above(lambda: [lathe('enamel',[(.19,2.06),(.18,2.09),(.07,2.20),(.05,2.26),(.0,2.27)],x,y,0,36),lathe('soft',[(0,2.05),(.04,2.07),(.045,2.11),(0,2.15)],x,y,0,16),tube('black',(x,y,2.26),(x,y,H),.005)]); point(x,y,2.0,9,.08)
    pot(1.95,6.2,'blade',.7,.24); [box('stone',s*2.46,D+1.3,-.1,.32,2.8,2.9,0,.01) for s in (-1,1)]; terrace(L,R,D+.05,D+2.7); lounger(1.1,D+1.15); lathe('iron',[(0,.68),(.32,.68),(.33,.69),(0,.70)],-.9,D+1.1,0,36); lathe('iron',[(0,0),(.2,0),(.02,.03),(.018,.68)],-.9,D+1.1,0,20)
def plaindoor(x,y,m,knob,w=.86,h=2.08):
    """A door in the back wall, with two fields."""
    wbox(m,x,y+.02,0,w,.04,h); [wbox(m,x+s*(w/2+.045),y+.03,0,.09,.06,h+.09) for s in (-1,1)]; wbox(m,x,y+.03,h,w+.18,.06,.09)
    for z,k in ((.16,.72),(1.02,.92)): [wbox(m,x+s*(w/2-.13),y+.045,z,.03,.02,k) for s in (-1,1)]; [wbox(m,x,y+.045,z+q,w-.23,.02,.03) for q in (0,k-.03)]
    lathe(knob,[(0,0),(.028,.01),(.032,.03),(.02,.05),(0,.055)],x-w/2+.07,y+.075,.98,14)
def jar(x,y,z,i): s = .045; h = .11+.02*(i%3); lathe('paint%d'%((i*5)%9 if 0 else min(8,i//2)),[(0,.004),(s*.86,.004),(s*.86,h*.78),(0,h*.80)],x,y,z,16); lathe('glass',[(s,0),(s,h*.9),(s*.8,h)],x,y,z,16); lathe('pale'+'x',[(0,h-.005),(s*.82,h-.005),(s*.82,h+.018),(0,h+.018)],x,y,z,16)
def brushes(x,y,z,k):
    r = random.Random(k+30); lathe(('enamel','ceramic','clay')[k%3],[(0,0),(.045,0),(.05,.12),(.044,.12),(.04,.01),(0,.01)],x,y,z,20)
    for i in range(9): a,b = r.uniform(-.05,.05),r.uniform(-.05,.05); h = r.uniform(.24,.34); p,q = Vector((x+a*.4,y+b*.4,z+.02)),Vector((x+a*1.5,y+b*1.5,z+h)); tube(r.choice(['pale'+'z','red','ink','enamel']),p,p+(q-p)*.84,.0045,6); tube('brass',p+(q-p)*.84,p+(q-p)*.9,.0055,6); tube('paint%d'%r.randrange(10),p+(q-p)*.9,q,.0065,6)
def strip(x,y):
    for i in range(16): box(('blush','white_','skyblue','white_')[i%4],x,y-1.0+i*.13,.0,1.5,.13,.012,0,.003)

# ---------------------------------------------------------------- 501: the suite of the evening calm
def suite():
    global WARM; WARM = (1,.90,.78); L,R,H = -4.6,4.6,2.85; G = [(L,5.35),(0,5.35),(0,5.8),(R,5.8)]; slab('floorstone',[(L,0),(R,0),(R,5.8),(0,5.8),(0,5.35),(L,5.35)],-.05,.05,0); box('stone',L-.05,2.9,0,.1,5.8,H,0,0); box('plastersand',R+.05,2.9,0,.1,5.8,H,0,0); box('stone',-2.3,-.05,0,4.6,.1,H,0,0); box('duskwall',2.3,-.05,0,4.6,.1,H,0,0)
    above(lambda: [slab('whitewall',[(L,0),(R,0),(R,5.8),(0,5.8),(0,5.35),(L,5.35)],H,.05,0),ribbon('cove',[(L+.06,.12),(R-.06,.12)],H-.06,H-.02),box('whitewall',0,.14,H-.10,9.2,.02,.10,0,0)])
    # the evening sun: a disc of plaster, lit from behind, where the room parts in two
    box('stone',0,.45,0,.20,.9,H,0,.0)
    cx,cz = -2.55,1.52; P = lambda a,b,o: (cx+a,o,cz+b); n_ = 72; c = [(.88*cos(tau*i/n_),.88*sin(tau*i/n_)) for i in range(n_)]; put('sunset',[P(a,b,.10) for a,b in c]+[P(a*.985,b*.985,.06) for a,b in c],[tuple(range(n_))[::-1]]+[(i,(i+1)%n_,n_+(i+1)%n_,n_+i) for i in range(n_)]); [put('line',[P(a*k,b*k,.035) for k in (.93,.97) for a,b in c],[(i,(i+1)%n_,n_+(i+1)%n_,n_+i) for i in range(n_)])]; [point(cx+1.0*cos(t),.16,cz+1.0*sin(t),3.2,.12,(1,.62,.36)) for t in (tau*i/10 for i in range(10))]
    # the living room: a long sofa that bends, a round table of stone, a low fire along the wall
    SX,SY = -2.55,2.75; sweep('stone_',SX,SY,0,rprof(.98,1.86,.10,.42,.10),pi+.12,tau-.12,54,.3); sweep('stone_',SX,SY,0,rprof(1.64,1.92,.36,.78,.11),pi+.12,tau-.12,54,.3); sweep('dark'+'x',SX,SY,0,[(1.05,.0),(1.78,.0),(1.78,.10),(1.05,.10)],pi+.2,tau-.2,40,0,False)
    for i,(t,m) in enumerate(((pi+.5,'terracotta'),(pi+.82,'apricot'),(pi+1.45,'oat'),(tau-.95,'plum'),(tau-.52,'terracotta'))): pillow(m,SX+1.50*cos(t),SY+1.50*sin(t),.44,.48,.48,.17,t+pi/2+pi,1.15,i) if False else pillow(m,SX+1.50*cos(t),SY+1.50*sin(t),.43,.46,.46,.17,t-pi/2,1.15,i)
    ring('rugsand',SX,SY+.0,.0,0,2.25,.012,96); ring('rugrust',SX,SY,.0115,1.9,1.98,.002,96); ring('apricot',SX,SY,.0115,2.06,2.1,.002,96)
    lathe('marble',[(0,.0),(.18,0),(.21,.04),(.21,.24),(.41,.28),(.44,.30),(.44,.335),(.42,.35),(0,.35)],SX,SY+.35,0,60); lathe('bronze',[(0,0),(.16,0),(.2,.0),(.2,.42),(0,.44)],SX-.70,SY+2.27,0,40); vase('clay',SX-.14,SY+.43,.35,.8,BUSH[2],.30); cup(SX+.17,SY+.2,.35); cup(SX-.68,SY+2.25,.44); box('terracotta',SX+.08,SY+.55,.35,.24,.17,.03,.3,.004)
    wing(SX-1.15,SY+1.55,-.95,'terracotta'); wing(SX+.05,SY+1.97,-1.55,'terracotta')
    wbox('dark',L+.26,2.7,.0,.5,3.6,.30); box('marble',L+.26,2.7,.30,.52,3.64,.05,0,.006); box('black',L+.04,2.7,.62,.06,2.1,.44,0,.004); box('smokeglass',L+.075,2.7,.66,.012,2.0,.36,0,0); [lathe('flame',[(.0,0),(.022,.03),(.016,.10),(0,.19+.05*sin(i*2.7))],L+.10,1.8+i*.095,.67,8) for i in range(20)]; [point(L+.25,1.9+i*.8,.85,3.5,.1,(1,.5,.2)) for i in range(3)]
    vase('ceramic',L+.25,1.2,.35,1.3,BLADE[0],.5); lathe('terracotta',[(0,0),(.1,0),(.16,.09),(.10,.2),(.07,.22),(0,.22)],L+.27,4.2,.35,30); arc(L+.55,.55,SX-.2,SY-.1)
    # a round table to eat at, by the glass
    dx,dy = .62,4.68; lathe('marble',[(0,.71),(.49,.71),(.51,.725),(.49,.74),(0,.74)],dx,dy,0,60); lathe('bronze',[(0,0),(.30,0),(.30,.02),(.07,.06),(.05,.4),(.09,.71)],dx,dy,0,40); [tub(dx+.72*cos(t),dy+.72*sin(t),t+pi,'apricot' if k%2 else 'terracotta','dark'+'z',.86) for k,t in enumerate((.25,1.95,3.45,4.95))]; [setting(dx+.31*cos(t),dy+.31*sin(t),.74,t+pi) for t in (.25,1.95,3.45,4.95)]; candle(dx,dy,.74); vase('ceramic',dx+.06,dy-.12,.74,.45)
    above(lambda: [lathe('dropglow',[(0,1.64),(.05,1.66),(.07,1.72),(.05,1.78),(0,1.8)],dx,dy,0,24),lathe('copper',[(.24,1.70),(.20,1.80),(.06,1.88),(0,1.89)],dx,dy,0,44),tube('bronze',(dx,dy,1.88),(dx,dy,H),.005)]); point(dx,dy,1.58,10,.07)
    # the bedroom: the bed looks out to sea
    bx = 2.75; wbox('dark',bx,1.25,.0,2.5,2.5,.20); ribbon('line',[(bx-1.24,2.44),(bx+1.24,2.44)][::-1],.03,.045,.0) ; box('white_',bx,1.22,.20,1.96,2.1,.26,0,.07); drape('white_',bx-.97,bx+.97,.22,2.24,.47,.20,.20,0,.18,50,.05); drape('terracotta',bx-.99,bx+.99,1.42,2.12,.55,.24,.24,0,.0,51,.03); box('oat',bx,2.62,.0,1.5,.42,.40,0,.07)
    for i in range(18): w = .17; x = bx-1.62+.19*i; surf('plastersand',lambda u,v: (x+w*(u-.5),.10+.055*sin(pi*u),.25+1.05*v),8,1)
    box('dark'+'x',bx,.07,1.30,3.5,.14,.04,0,.006); ribbon('line',[(bx-1.7,.10),(bx+1.7,.10)],1.345,1.36); [point(bx+k,.22,1.55,4.5,.25,(1,.66,.4)) for k in (-1.1,0,1.1)]
    for i,(m,ddx,ddy,w,t) in enumerate((('white_',-.5,.30,.78,.9),('white_',.5,.30,.78,.9),('oat',-.48,.50,.62,.95),('oat',.48,.50,.62,.95),('apricot',0,.66,.62,1.0))): pillow(m,bx+ddx,.14+ddy,.53+.02*(i>1),w,.46,.18,pi,t,i+10)
    for s in (-1,1): wbox('dark',bx+s*1.42,.34,.28,.52,.44,.22); lathe('clay',[(0,0),(.08,0),(.10,.12),(.05,.20),(0,.20)],bx+s*1.42,.33,.50,26); lathe('shadeglow',[(.17,.19),(.13,.42),(0,.42)],bx+s*1.42,.33,.50,30); point(bx+s*1.42,.36,.80,5,.06)
    box('rugsand',bx,2.3,.0,3.1,2.2,.012,0,.004); wing(3.75,4.55,2.5,'cream'); lathe('marble',[(0,0),(.16,0),(.17,.44),(.16,.46),(0,.46)],3.1,5.0,0,36); cup(3.1,5.,.46); pot(4.2,5.4,'blade',.75,.24)
    [wbox('dark',0,1.02+i*.15,.0,.20,.035,H,0,.004) for i in range(12)]; plaindoor(.56,.0,'dark','brass',.80)   # thin posts let the light through
    window(G[:2],2.62,1.15,'bronze'); window(G[2:],2.62,1.15,'bronze'); ribbon('glass',[(0,5.35),(0,5.8)],0,2.62); box('whitewall',-2.3,5.35,2.62,4.6,.14,.23,0,0); box('whitewall',2.3,5.8,2.62,4.6,.14,.23,0,0)
    [curtain('sheer',a,b,0,2.6,.10,.045) for a,b in (((L+.05,5.2),(L+.6,5.2)),((-.55,5.2),(-.06,5.2)),((R-.6,5.65),(R-.06,5.65)))]; [curtain('apricot',a,b,0,2.6,.12,.05,3) for a,b in (((L+.05,5.06),(L+.35,5.06)),((R-.34,5.5),(R-.06,5.5)))]
    # the terrace, its own round bath, the roof that reaches out
    flat('paving',[(L,5.35),(0,5.35),(0,5.8),(R,5.8),(R,9.0),(L,8.6)],-.03); r = random.Random(6);
    slab('stone',[(L,8.15),(R,8.55),(R,9.0),(L,8.6)],-.1,.42,0); [stand((BUSH+GRASS)[i%5],(x := r.uniform(L+.1,R-.1)),8.4+(x-L)*.043,.28,r.uniform(.22,.38)) for i in range(60)]
    TX,TY = -2.75,7.05; lathe('stone',[(0,-.02),(1.06,-.02),(1.06,.50),(1.03,.53),(.90,.53),(.87,.50)],TX,TY,0,72); lathe('basin',[(.87,.50),(.86,.10),(0,.06)],TX,TY,0,72); lathe('tub',[(0,.45),(.868,.45)],TX,TY,0,64,False); ring('bulb',TX,TY,.02,1.07,1.085,.02,72); [point(TX+.6*cos(t),TY+.6*sin(t),.30,2.2,.12,(.5,.95,1)) for t in (0.5,2.6,4.7)]; [box('stone',TX+1.28,TY-.55+.0,-.02,.5,1.0,.2,0,.01)]; box('oat',TX+1.28,TY-.75,.18,.32,.3,.10,0,.03); box('terracotta',TX+1.28,TY-.75,.28,.30,.28,.08,0,.03)
    lathe('hinoki'+'z',[(0,0),(.10,0),(.12,.14),(.11,.14),(.095,.01),(0,.01)],TX+1.28,TY-.28,.18,24); lounger(.9,7.1,.0); lounger(2.9,7.2,.0); [box('stone',s*4.76,7.2,-.1,.32,3.4,3.3,0,.01) for s in (-1,1)]
    above(lambda: [box('soffit',0,7.0,3.0,9.6,3.4,.12,0,0)]); [spot(x,6.9,2.95,16,(x,6.9,0),1.3,.06) for x in (-2.75,1.4,3.2)]
    for i in range(6): lathe('candle_' if 'candle_' in M else 'shadeglow',[(0,0),(.03,0),(.03,.06+.02*(i%3)),(0,.06+.02*(i%3))],L+.35+.13*i,8.02+.02*(i%2),.0,14)
def arc(x0,y0,x1,y1):
    lathe('marble',[(0,0),(.17,0),(.17,.06),(0,.06)],x0,y0,0,30); pts = [(x0+(x1-x0)*t,y0+(y1-y0)*t,.06+2.02*sin(min(1,t*1.0)*pi*.62)/1.0) for t in (i/26 for i in range(27))]; line(pts,'brass',.012); x,y,z = pts[-1]; lathe('copper',[(.19,-.16),(.15,-.06),(.05,-.0),(0,.0)],x,y,z,36); lathe('dropglow',[(0,-.16),(.06,-.14),(.06,-.08),(0,-.05)],x,y,z,20); point(x,y,z-.24,12,.08)

ROOMS = {
 '202':dict(build=captain,eye=(0,12.5,1.5),plan=((0,5.9),13.0,(1000,2400)),mid=(0,4.3),
   a=('dusk',(.95,.95,1.58),(-.42,7.0,1.02),16.5),b=('night',(1.0,7.75,1.58),(-1.15,2.6,1.05),15.5)),
 '204':dict(build=washitsu,eye=(5.6,9.9,1.5),plan=((4.5,5.2),14.6,(1400,1900)),
   a=('day',(5.75,.15,1.52),(2.75,6.3,.74),16),b=('dusk',(1.25,8.85,1.12),(6.3,5.1,.72),15.5)),
 '301':dict(build=painter,ev=.85,eye=(0,10.3,1.5),plan=((0,4.7),10.6,(1100,2100)),
   a=('day',(1.7,.75,1.55),(-.75,5.6,1.02),16.5),b=('day',(1.15,6.3,1.62),(-.72,.9,.86),15.5)),
 '501':dict(build=suite,ev=.4,eye=(0,10.3,1.5),plan=((0,4.5),11.,(2000,2000)),
   a=('dusk',(-.42,5.12,1.66),(-2.95,1.0,1.0),14),b=('dusk',(-4.0,5.75,1.5),(-1.1,8.6,.92),15),c=('dusk',(4.3,.75,1.62),(-.6,5.0,.86),14.5)),
}
me = ROOMS[ROOM]; me['build']()
def flush(b,name):
    for (m,bevel,smooth),(v,f,uv) in b.items():
        if m not in M: print('NO MATERIAL',m); continue
        d = bpy.data.meshes.new(m); d.from_pydata(v,[],f); d.materials.append(M[m]); d.validate(); d.update(); soft = bevel >= .025
        if smooth or soft: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
        o = bpy.data.objects.new(name+m,d); sc.collection.objects.link(o)
        if bevel: k = o.modifiers.new('b','BEVEL'); k.width = bevel; k.segments = 5 if soft else 2; k.limit_method = 'ANGLE'; k.angle_limit = radians(50)
        if soft: k = o.modifiers.new('w','WEIGHTED_NORMAL'); k.keep_sharp = False
        if smooth: k = o.modifiers.new('e','EDGE_SPLIT'); k.split_angle = radians(60)
n = M['teal'].node_tree; [n.links.remove(l) for l in list(n.links) if l.to_socket.name in ('Base Color','Normal') and l.to_node.type == 'BSDF_PRINCIPLED']; next(x for x in n.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = srgb('1a7273')
flush(MAIN,'in '); flush(CEIL,'up ')
LAMPS = []; WARM = globals().get('WARM')
for kind_,x,y,z,e,c,s,to,cone,day_ in lights:
    d = bpy.data.lights.new('l',kind_); d.energy = e; d.color = WARM if WARM and c == (1,.74,.47) else c; d.shadow_soft_size = s; o = bpy.data.objects.new('l',d); o.visible_glossy = False; o.visible_camera = False; o.location = (x,y,z)
    if kind_ == 'SPOT': d.spot_size = cone; d.spot_blend = .8; o.rotation_euler = (Vector(to)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler()
    sc.collection.objects.link(o); LAMPS.append((o,e))
# ---------------------------------------------------------------- the town outside, the hour, the camera
sun = bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); sc.collection.objects.link(sun); sun.data.angle = .012; BACK_ = []
def outside(hour,gain):
    [bpy.data.objects.remove(o) for o in BACK_]; BACK_.clear(); ex,ey,ez = me['eye']; D_ = 80.
    for k in range(6):
        f = os.path.join(VIEWS,'%s-%s-%d.jpg'%(ROOM,hour,k))
        if not os.path.exists(f): print('NO VIEW',f) if k < 4 else None; continue
        t = (k-1.5)*pi/4; d = Vector((sin(t),cos(t),0)); s = Vector((cos(t),-sin(t),0)); w = D_*math.tan(pi/8); h = D_*math.tan(pi/6); c = Vector((ex,ey,ez))+d*D_; nm = 'view-%s-%d'%(hour,k)
        o = pic(nm,None,[c-s*w-Vector((0,0,h)),c+s*w-Vector((0,0,h)),c+s*w+Vector((0,0,h)),c-s*w+Vector((0,0,h))]); m = M[nm].node_tree; m.nodes.clear(); i = m.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f); e = m.nodes.new('ShaderNodeEmission'); u = m.nodes.new('ShaderNodeHueSaturation'); u.inputs['Saturation'].default_value = 1.12; q = m.nodes.new('ShaderNodeOutputMaterial'); e.inputs[1].default_value = gain; m.links.new(i.outputs[0],u.inputs['Color']); m.links.new(u.outputs[0],e.inputs[0]); m.links.new(e.outputs[0],q.inputs[0])
        o.visible_diffuse = False; o.visible_shadow = False; BACK_.append(o)
def light(hour):
    """day, dusk, night: the sky, the sun where the game has it, the lamps."""
    v = {'day':([(0,'d9ecf3'),(.12,'b5d9ee'),(.45,'6fabdf'),(1,'3f7cc4')],2.3,5.5,(1,.93,.82),(.80,.55,.50),.55,.95),'dusk':([(0,'ffc79c'),(.05,'f9b79c'),(.16,'cfb0c4'),(.36,'9a9dcb'),(1,'5a68a8')],1.6,2.4,(1,.62,.38),(.86,.50,.16),1.35,.8),'night':([(0,'2b3a72'),(.10,'1d2b62'),(.5,'0e1a45'),(1,'081030')],.8,.08,(.6,.75,1),(.6,.5,.6),2.1,1.05)}[hour]
    world(v[0],v[1],(.0,'ffffff')); sun.data.energy = v[2]; sun.data.color = v[3]; sun.rotation_euler = Vector(v[4]).to_track_quat('Z','Y').to_euler(); [setattr(o.data,'energy',e*v[5]) for o,e in LAMPS]; ev = v[6]+me.get('ev',0); sc.view_settings.exposure = ev; outside(hour,{'day':1.25,'dusk':1.0,'night':1.25}[hour]/2**ev*1.5)
cam = bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_end = 4000; cam.data.clip_start = .05
sc.render.engine = 'CYCLES'; cy_ = sc.cycles; cy_.samples = int(opt('samples',96)); cy_.use_denoising = True; cy_.max_bounces = 10; cy_.diffuse_bounces = 6; cy_.transparent_max_bounces = 32; cy_.sample_clamp_indirect = 5; cy_.use_adaptive_sampling = True; cy_.caustics_reflective = cy_.caustics_refractive = False
pr = bpy.context.preferences.addons['cycles'].preferences
for k in ('OPTIX','CUDA'):
    try: pr.compute_device_type = k; pr.get_devices(); [setattr(d,'use',d.type == k) for d in pr.devices]; cy_.device = 'GPU'; print('DEVICE',k); break
    except Exception as e: print(k,e)
try: cy_.denoiser = 'OPENIMAGEDENOISE'; cy_.denoising_use_gpu = True
except Exception: pass
sc.render.resolution_percentage = int(opt('scale',60)); sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 93; sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
for s in opt('shots','a,b,plan').split(','):
    if s == 'plan':
        (x,y),wide,size = me['plan']; light('day'); cam.data.type = 'ORTHO'; cam.data.ortho_scale = wide; cam.location = (x,y,2.0); cam.rotation_euler = (0,0,0); cam.data.clip_start = .001; cam.data.shift_y = 0; sc.render.resolution_x,sc.render.resolution_y = size; sc.view_settings.exposure = .35; sun.data.energy = 2.5; sun.rotation_euler = Vector((.5,.4,1.3)).to_track_quat('Z','Y').to_euler(); [setattr(o,'hide_render',True) for o in bpy.data.objects if o.name.startswith('up ')]
    else:
        hour,a,b,lens = me[s]; light(hour); cam.data.type = 'PERSP'; cam.data.clip_start = .05; cam.location = a; cam.rotation_euler = (Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler(); cam.data.lens = lens; sc.render.resolution_x,sc.render.resolution_y = 1600,1120
    sc.render.filepath = os.path.join(out,'hotel-%s-%s.jpg'%(ROOM,s)); bpy.ops.render.render(write_still=True); print('DONE',ROOM,s,flush=True)
    if s == 'plan': [setattr(o,'hide_render',False) for o in bpy.data.objects if o.name.startswith('up ')]
if opt('blend'): bpy.ops.wm.save_as_mainfile(filepath=opt('blend'),compress=True)
