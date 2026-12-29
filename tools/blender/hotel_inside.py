"""The ground floor of the hotel as it is proposed: lobby, restaurant and lounge. Pictures to choose from, not a model of the game.
blender -b --factory-startup --python hotel_inside.py -- <out folder> [--scale 60] [--samples 128] [--shots lobby,stairs,restaurant,kitchen,lounge,bar,plan] [--blend file.blend]
Same frame as hotel.py: +x along the row of rooms (south-east), +y out to sea (north-east), but z = 0 is the floor of the ground floor.
Materials and helpers come from hotel_design.py."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE,'hotel_design.py'),encoding='utf-8').read()
part = lambda a,b: src[src.index(a):src.index(b)]
exec(src[:src.index('# ---------------------------------------------------------------- the row of rooms')])
exec(part('def kind(name,parts)','K=dict(palm')); exec(part('def world(stops','def lamp(k')); _a = src.index('def along(pts'); exec(src[_a:src.index('    return r\n',_a)+13])
# ------'))
BACK, UE, CV = -12.2, 23.4, -9.0

# ---------------------------------------------------------------- materials of the rooms
def slabs(name,a,b,joint,w,h,rough,coat=0,vein=.9):
    n = N(name,a,rough); t = n.new('TexBrick',offset=.5)
    for k,v in (('Color1',a),('Color2',b),('Mortar',joint)): t.inputs[k].default_value = srgb(v)
    for k,v in (('Scale',1.),('Mortar Size',.004),('Brick Width',w),('Row Height',h)): t.inputs[k].default_value = v
    n.link(n.pos(),t.inputs['Vector']); f = n.noise(1.6,n.pos((.7,2.6,1)),8,.62); n.link(n.mul(t.outputs['Color'],n.ramp(f,[(.3,.80),(.62,1.)]),vein),n.b.inputs['Base Color'])
    if coat: n.set('Coat Weight',coat); n.set('Coat Roughness',.06)
    return n
slabs('floorstone','eadcc2','dfcfb2','a8977a',1.2,.6,.20,.35); slabs('darkstone','2f4a4a','294343','8a7f66',1.2,.6,.16,.4)
planks('oak','c99c6a','a3764a',.16,1,.42,.03,.08); planks('rib','d2b490','ad8b66',.9,1,.62,.0); planks('smoked','6d4c35','4b3222',.16,1,.34,.03,.2); planks('walnut','7b5233','4f3220',.30,2,.38,.0,.15)
n = N('marble','f1ece2',.14); f = n.noise(1.3,n.pos((1,1.6,1)),9,.68); n.link(n.ramp(f,[(.40,'f4efe6'),(.485,'c9bda9'),(.505,'b39f80'),(.53,'eee7da'),(.7,'f6f2ea')]),n.b.inputs['Base Color']); n.set('Coat Weight',.3)
def cloth(name,c,sheen=.35,rough=.9):
    n = N(name,c,rough); f = n.noise(70,n.pos(),3,.6); n.bump(f,.25,.004)
    for k in ('Sheen Weight','Sheen'):
        if k in n.b.inputs: n.set(k,sheen); break
    return n
for k,c in dict(velvet='14585b',navy='2f4a68',cream='e8dcc6',coral='c4694d',mossy='5f7050',sand='cdb692',plum='6e4152').items(): cloth(k,c)
for k,c in dict(rugsand='d9c7a6',rugaqua='7fa9a5',rugdeep='2d5257',rugrust='a3583c').items(): cloth(k,c,.2,1.)
n = N('cognac','87492a',.42); n.bump(n.noise(38,n.pos(),4,.7),.12,.004); n.set('Coat Weight',.12)
speck('mosswall','74876a','687b60',1.6,.92,.25,.012); speck('limewall','efe4d0','e6d8c0',1.3,.9,.2,.01); speck('inkceil','6d675c','635d53',1.4,.9,.1,.01)
N('copper','c3714a',.24,1.); N('steel','b9bdbd',.28,1.); N('smokeglass','4a3d30',.06,1.); N('plate','f7f4ec',.15); N('ash','2b2522',.9); N('paper','f4ead6',.9)
n = N('ktile','1f7f80',.12); n.set('Coat Weight',.7); t = n.new('TexBrick',offset=.0)
for k,v in (('Color1','2a8c8a'),('Color2','176a6d'),('Mortar','0d4144')): t.inputs[k].default_value = srgb(v)
for k,v in (('Scale',1.),('Mortar Size',.004),('Brick Width',.075),('Row Height',.22)): t.inputs[k].default_value = v
s_ = n.new('SeparateXYZ'); c_ = n.new('CombineXYZ'); n.link(n.pos(),s_.inputs[0]); n.link(s_.outputs[0],c_.inputs[0]); n.link(s_.outputs[2],c_.inputs[1]); n.link(c_.outputs[0],t.inputs['Vector']); n.link(t.outputs['Color'],n.b.inputs['Base Color']); n.bump(t.outputs['Fac'],-.3,.006)
for k,c in dict(dropclear='f2fbf8',dropaqua='7fd6cf',dropteal='2fa0a5').items(): N(k,c,.03,0,Transmission_Weight=.92,IOR=1.45)
glow('dropglow','ffd6a0',5.); glow('cove','ffc588',7.); glow('bulb','ffd3a0',14.); glow('shadeglow','ffd9a8',2.6); glow('ceil','ffe0b8',5.); glow('farlight','ffcf90',9.); glow('ember','ffa020',.45)
n = glow('flame','ff8a20',1.25); x_ = n.new('SeparateXYZ'); g_ = n.new('TexCoord'); n.link(g_.outputs['Generated'],x_.inputs[0]); n.link(n.ramp(x_.outputs[2],[(0,'ffd050'),(.45,'ffae24'),(1,'ff9010')]),n.b.inputs['Emission Color'])
n = glow('cut','8f8678',.62); n.set('Base Color',srgb('000000'))

# ---------------------------------------------------------------- shapes
def rprof(r0,r1,z0,z1,c=.06,n=4):
    c = min(c,(r1-r0)/2-.001,(z1-z0)/2-.001); return [(a+c*cos(t),b+c*sin(t)) for a,b,k in ((r1-c,z1-c,0),(r0+c,z1-c,1),(r0+c,z0+c,2),(r1-c,z0+c,3)) for t in (pi/2*(k+i/n) for i in range(n+1))]
def sweep(m,cx,cy,z,prof,a0,a1,n=48,end=.0,smooth=True):
    """A closed outline (radius, height) taken round an arc; `end` metres of it are rounded off."""
    mr = sum(p[0] for p in prof)/len(prof); mz = sum(p[1] for p in prof)/len(prof); e = end/mr; q = 6
    cuts = [(a0+e*(1-cos(pi/2*j/q)),max(.05,sin(pi/2*j/q))) for j in range(q)]+[(a0+e+(a1-a0-2*e)*i/n,1) for i in range(n+1)]+[(a1-e*(1-cos(pi/2*j/q)),max(.05,sin(pi/2*j/q))) for j in range(q-1,-1,-1)] if end else [(a0+(a1-a0)*i/n,1) for i in range(n+1)]
    k = len(prof); v = [(cx+(mr+(r-mr)*(.35+.65*s))*cos(a),cy+(mr+(r-mr)*(.35+.65*s))*sin(a),z+mz+(h-mz)*(.55+.45*s)) for a,s in cuts for r,h in prof]
    put(m,v,[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j)[::-1] for i in range(len(cuts)-1) for j in range(k)]+[tuple(range(k)),tuple(range((len(cuts)-1)*k,len(cuts)*k))[::-1]],0,smooth)
def helix(m,cx,cy,r0,r1,lo,hi,a0,a1,n=72):
    """A band that climbs: lo and hi give its heights along the way (0 to 1)."""
    v = []
    for i in range(n+1):
        t = i/n; a = a0+(a1-a0)*t; c,s = cos(a),sin(a); v += [(cx+r0*c,cy+r0*s,lo(t)),(cx+r1*c,cy+r1*s,lo(t)),(cx+r1*c,cy+r1*s,hi(t)),(cx+r0*c,cy+r0*s,hi(t))]
    put(m,v,[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(n) for j in range(4)]+[(3,2,1,0),(n*4,n*4+1,n*4+2,n*4+3)])
disc = lambda m,x,y,z,r,h=.02,n=48: lathe(m,[(0,0),(r,0),(r,h),(0,h)],x,y,z,n,False)
ring = lambda m,x,y,z,r0,r1,h=.004,n=96: lathe(m,[(r0,0),(r0,h),(r1,h),(r1,0)],x,y,z,n,False)
def tube(m,a,b,r,n=8):
    a,b = Vector(a),Vector(b); d = (b-a).normalized(); e = d.orthogonal().normalized(); g = d.cross(e); put(m,[tuple(p+(e*cos(tau*i/n)+g*sin(tau*i/n))*r) for p in (a,b) for i in range(n)],[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))],0,True)
at = lambda x,y,a: (lambda dx,dy: (x+dx*cos(a)-dy*sin(a),y+dx*sin(a)+dy*cos(a)))
lights = []
def spot(x,y,z,e,to=None,cone=1.5,size=.12,c=(1,.74,.47),day=1.): lights.append(('SPOT',x,y,z,e,c,size,to or (x,y,z-1),cone,day))
def point(x,y,z,e,size=.12,c=(1,.74,.47),day=1.): lights.append(('POINT',x,y,z,e,c,size,None,0,day))

# ---------------------------------------------------------------- furniture
def tub(x,y,a,m='navy',legs='teak',s=1.):
    """A round-backed armchair; `a` is where whoever sits in it looks."""
    q = at(x,y,a); lathe(m,[(0,.30*s),(.27*s,.30*s),(.30*s,.33*s),(.30*s,.42*s),(.26*s,.46*s),(0,.47*s)],x,y,0,28); sweep(m,x,y,0,rprof(.28*s,.37*s,.30*s,.76*s,.045),a+.95,a+tau-.95,26,.09)
    ring('brass',x,y,.27*s,.0,.29*s,.025,32)
    for dx,dy in ((.2,.2),(-.2,.2),(-.2,-.2),(.2,-.2)): u,v = q(dx*s,dy*s); u2,v2 = q(dx*1.15*s,dy*1.15*s); tube(legs,(u,v,.28*s),(u2,v2,0),.018)
def wing(x,y,a,m='cream'):
    """A deep lounge chair, low, with a rounded back."""
    q = at(x,y,a); sweep(m,x,y,0,rprof(.34,.50,.12,.74,.075),a+1.05,a+tau-1.05,30,.16); lathe(m,[(0,.14),(.36,.14),(.37,.2),(.37,.36),(.32,.42),(0,.43)],*q(.06,0),0,32); box('walnut',*q(-.02,0),.03,.62,.62,.09,a,.02); box('coral' if m != 'coral' else 'cream',*q(-.22,.0),.44,.12,.40,.32,a,.06)
def stool(x,y,a,m='cognac'):
    lathe('brass',[(0,0),(.20,0),(.20,.02),(.03,.035),(.022,.05),(.022,.62),(0,.62)],x,y,0,24); ring('brass',x,y,.22,.15,.165,.015,28); lathe(m,[(0,.62),(.18,.62),(.20,.65),(.20,.70),(.17,.73),(0,.735)],x,y,0,24); sweep(m,x,y,0,rprof(.16,.205,.72,.94,.022),a+2.1,a+tau-2.1,14,.05)
def setting(x,y,z,a,wine=True):
    q = at(x,y,a); u,v = q(0,0); lathe('plate',[(0,.012),(.075,.012),(.13,.022),(.13,.026),(.07,.017),(0,.017)],u,v,z,32); box('linen',*q(-.0,.0),z+.02,.05,.13,.018,a,.006)
    for d in (-.165,.165): box('brass',*q(0,d),z+.001,.19,.014,.005,a,0)
    if wine: u,v = q(.17,.13); lathe('glass',[(.03,0),(.004,.006),(.004,.085),(.034,.12),(.036,.16),(.028,.20)],u,v,z,18)
def candle(x,y,z): lathe('shadeglow',[(0,.0),(.035,.0),(.038,.075),(0,.075)],x,y,z,18); lathe('brass',[(.045,0),(.045,.012),(0,.012)],x,y,z,18)
def desklamp(x,y,z,h=.42): lathe('brass',[(.075,0),(.075,.012),(.01,.02),(.01,h)],x,y,z,20); lathe('shadeglow',[(.13,h-.16),(.085,h+.03),(0,h+.03)],x,y,z,24); point(x,y,z+h-.1,2.2,.05)
def floorlamp(x,y,h=1.55): lathe('brass',[(.16,0),(.16,.02),(.014,.03),(.014,h)],x,y,0,24); lathe('shadeglow',[(.24,h-.12),(.16,h+.2),(0,h+.2)],x,y,0,28); point(x,y,h-.05,9,.1)
TREE = [cluster('oliv%d'%i,'olive',2100,.62,.85,.12,120+i,(1.25,.05)) for i in range(2)]; BUSH = [cluster('bsh%d'%i,m,420,.5,.38,.17,i) for i,m in enumerate(('leaf','leafdark','olive'))]; BLADE = [tuft('bld%d'%i,'leaf',120,1.25,140+i,.55) for i in range(2)]; GRASS = [tuft('grs%d'%i,'grassy',130,.75,40+i) for i in range(2)]; PALMS = [palm(6.6,.7,1),palm(7.8,-.5,2),palm(5.6,.9,3)]
def stand(me,x,y,z=0,s=1.,a=None): o = bpy.data.objects.new(me.name,me); sc.collection.objects.link(o); o.matrix_world = Matrix.Translation((x,y,z))@Matrix.Rotation(random.random()*tau if a is None else a,4,'Z')@Matrix.Scale(s,4); return o
def pot(x,y,k='tree',s=1.,r=.34):
    lathe('band' if k == 'tree' else 'teal',[(0,0),(r*.72,0),(r,.42),(r*1.02,.55),(r*.9,.55),(r*.88,.5),(0,.5)],x,y,0,36); stand(random.choice(TREE if k == 'tree' else BLADE),x,y,.48,s)

# ---------------------------------------------------------------- the shell, shared by the three rooms
H = 3.40; TR = 5.25; DC = (0.,-2.2)          # height of the long rooms, radius of the lobby, middle of the wooden drum
gv = lambda u: 3.05+.45*max(0,min(3,int((u-5)/4.6)))
row = [(3.8,3.05),(9.6,3.05),(9.6,3.5),(14.2,3.5),(14.2,3.95),(18.8,3.95),(18.8,4.4),(UE,4.4)]
ell = lambda t,k=1.,d=0.: (UE+(9.95*k-d)*sin(t),CV+(13.4*k-d)*cos(t))
bend = [ell(pi/2*i/44) for i in range(1,45)]+[(33.15,-10.6),(32.65,BACK)]
front = row+bend
hall = [(3.3,3.05)]+front[1:]+[(26.5,BACK),(26.5,-9)]+[(UE+3.1*cos(t),CV+3.1*sin(t)) for t in (pi/2*i/16 for i in range(1,17))]+[(6.,-5.9),(6.,-2.5),(3.3,-2.5)]
def flat(m,pts,z,up=True,name=None): put(m,[(x,y,z) for x,y in pts],[tuple(range(len(pts)))[::1 if up else -1]])
ccw = lambda p: p if sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))) > 0 else p[::-1]
hall = ccw(hall)
def window(line,z0,z1,step,bars=(),door=None):
    ribbon('glass',line,z0,z1); ribbon('bronze',line,z0,z0+.07,.03,.09); ribbon('bronze',line,z1-.10,z1,.03,.09)
    for b in bars: ribbon('bronze',line,b,b+.05,.02,.07)
    for x,y,a in along(line,step,0.02): box('bronze',x,y,z0,.055,.13,z1-z0,a,0)
def sheers(line,z1,places,wide=.9,m='sheer'):
    q = offset(line,-.22)
    for x,y,a in along(q,.085,.0):
        if any(abs(math.hypot(x-px,y-py)) < wide/2 for px,py in places): d = .05*math.sin(37*(x+y)); box(m,x-d*sin(a),y+d*cos(a),.03,.10,.035,z1-.05,a,0)

# ---- the lobby: round, two storeys high
lathe('floorstone',[(0,-.05),(0,0),(TR+.1,0)],0,0,0,96,False); L0,L1 = 36*pi/180,331*pi/180     # the glass leaves the way to the restaurant open
for r0,r1,m in ((1.2,1.24,'brass'),(2.55,3.0,'darkstone'),(3.0,3.03,'brass'),(4.42,4.45,'brass'),(4.45,4.9,'darkstone')): ring(m,.0,.6 if r1 < 4 else 0,.0,r0 if r1 < 4 else r0,r1,.003)
for i in range(16): a = tau*i/16; box('brass',1.9*cos(a),.6+1.9*sin(a),.0,1.3,.018,.003,a,0)
arcline = [(TR*cos(a),TR*sin(a)) for a in (L0+(L1-L0)*i/96 for i in range(97))]
DOOR = 118*pi/180; door = [p for p in arcline if abs(math.atan2(p[1],p[0])-DOOR) > .19]; cut = next(i for i in range(len(door)-1) if math.hypot(door[i][0]-door[i+1][0],door[i][1]-door[i+1][1]) > .5)
for piece in (door[:cut+1],door[cut+1:]): ribbon('glass',piece,.02,2.95); ribbon('bronze',piece,.0,.08,.03,.09)
ribbon('glass',arcline,2.95,6.95); ribbon('bronze',arcline,2.92,3.02,.04,.12); ribbon('bronze',arcline,5.05,5.12,.03,.08); ribbon('bronze',arcline,6.8,6.95,.03,.1)
for i in range(34):
    a = L0+(L1-L0)*i/33; dz = 3.0 if abs(a-DOOR) < .19 else 0; box('bronze',TR*cos(a),TR*sin(a),dz,.13,.05,6.95-dz,a,0)
for i in range(16):
    a = DOOR-5*tau/16+tau*(i+.5)/16
    if not -.62 < math.atan2(sin(a),cos(a)) < .72: box('stone',(TR+.62)*cos(a),(TR+.62)*sin(a),-.1,.95,.34,7.1,a,.02)
for i in range(97):   # curtains of the tall windows, gathered behind the stair
    a = 200*pi/180+i*(118*pi/180)/96
    if (i//12)%2 == 0: r = TR-.24+.045*sin(i*2.4); box('sheer',r*cos(a),r*sin(a),.03,.03,.115,6.8,a,0)
# the turning door
dx,dy = TR*cos(DOOR),TR*sin(DOOR)
for s in (0,pi): sweep('glass',dx,dy,0,[(1.02,.05),(1.03,.05),(1.03,2.6),(1.02,2.6)],DOOR+s+pi/2-.62,DOOR+s+pi/2+.62,14,0,False); sweep('bronze',dx,dy,0,[(1.0,0),(1.05,0),(1.05,.05),(1.0,.05)],DOOR+s+pi/2-.62,DOOR+s+pi/2+.62,14,0,False)
lathe('bronze',[(0,2.6),(1.07,2.6),(1.07,2.95),(0,2.95)],dx,dy,0,40,False); lathe('brass',[(1.075,2.74),(1.075,2.78)],dx,dy,0,40,False); disc('darkstone',dx,dy,.0,1.0,.006); disc('ceil',dx,dy,2.585,.14,.01); tube('brass',(dx,dy,0),(dx,dy,2.6),.03)
for i in range(4):
    a = .5+i*pi/2; q = at(dx,dy,a); box('glass',*q(.5,0),.08,.92,.012,2.44,a,0); box('bronze',*q(.985,0),.04,.03,.045,2.54,a,0); box('bronze',*q(.5,0),.04,.96,.045,.07,a,0); box('bronze',*q(.5,0),2.5,.96,.045,.08,a,0); box('brass',*q(.72,.04),1.0,.42,.025,.03,a,.01)
# above the way to the restaurant: a wall of lime plaster, with the gallery of the first floor
for a0,a1,z0,z1 in ((-.52,.63,H,3.72),(-.52,-.44,3.72,6.95),(-.10,.63,3.72,6.95),(-.44,-.10,6.2,6.95)): sweep('limewall',0,0,0,[(TR-.12,z0),(TR+.12,z0),(TR+.12,z1),(TR-.12,z1)],a0,a1,16,0,False)
box('limewall',7.,-1.4,3.7,3.6,3.2,.02); box('limewall',8.6,-1.4,3.7,.1,3.4,2.6); box('limewall',7.,-3.,3.7,3.6,.1,2.6); box('limewall',7.,.3,3.7,3.6,.1,2.6); box('ceil',7.,-1.4,6.2,2.2,.12,.03); point(6.6,-1.4,5.6,22,.3)
box('velvet',8.45,-1.4,4.5,.04,1.5,1.1); box('brass',8.43,-1.4,4.46,.03,1.6,1.18)
# ceiling: three shallow rings, each hiding its light
lathe('limewall',[(TR+.1,6.92),(4.3,6.92),(4.3,7.16),(2.9,7.16),(2.9,7.40),(0,7.40)],0,0,0,96,False)
ring('cove',0,0,7.02,4.32,4.42,.03); ring('cove',0,0,7.26,2.92,3.02,.03); ring('brass',0,0,6.90,4.28,4.33,.03); ring('brass',0,0,7.14,2.88,2.92,.03)
# the drum of walnut in the middle, the counter before it and the stair behind
cx,cy = DC; lathe('walnut',[(1.42,0),(1.42,7.4)],cx,cy,0,64)
for i in range(84):
    a = tau*i/84; f = abs(math.atan2(sin(a-pi/2),cos(a-pi/2))) < .82; box('walnut',cx+1.47*cos(a),cy+1.47*sin(a),2.32 if f else 0,.075,.05,(7.4-2.32) if f else 7.4,a,.006)
KEY = [pi/2+(i-3.5)*.185 for i in range(8)]; sweep('walnut',cx,cy,0,[(1.42,1.02),(1.58,1.02),(1.58,1.08),(1.42,1.08)],pi/2-.84,pi/2+.84,30,0,False); sweep('walnut',cx,cy,0,[(1.42,2.24),(1.62,2.24),(1.62,2.32),(1.42,2.32)],pi/2-.84,pi/2+.84,30,0,False); sweep('walnut',cx,cy,0,[(1.42,1.64),(1.58,1.64),(1.58,1.68),(1.42,1.68)],pi/2-.84,pi/2+.84,30,0,False); sweep('cove',cx,cy,0,[(1.45,2.215),(1.49,2.215),(1.49,2.235),(1.45,2.235)],pi/2-.80,pi/2+.80,30,0,False); sweep('velvet',cx,cy,0,[(1.43,1.08),(1.44,1.08),(1.44,2.24),(1.43,2.24)],pi/2-.82,pi/2+.82,30,0,False)
for k,a in enumerate(KEY+[KEY[-1]+.185]): b = a-.0925; box('walnut',cx+1.5*cos(b),cy+1.5*sin(b),1.05,.17,.022,1.22,b,0)
for k,a in enumerate(KEY):
    for j,z in enumerate((1.12,1.72)):
        x,y = cx+1.53*cos(a),cy+1.53*sin(a); tube('brass',(x-.05*cos(a),y-.05*sin(a),z+.38),(x+.02*cos(a),y+.02*sin(a),z+.38),.007)
        if (k*3+j*5)%7 != 2: lathe('brass',[(.035,0),(.045,.004),(.045,.016),(.03,.02)],x,y,z+.29,16); box('brass',x,y,z+.17,.012,.022,.12,a,0); lathe('coral' if (k+j)%3 == 0 else 'teal',[(0,0),(.022,.02),(.016,.11),(0,.13)],x+.02*cos(a),y+.02*sin(a),z+.05,12)
for k in range(9):    # waves of brass over the keys
    z0 = 2.72+k*.17; helix('brass',cx,cy,1.51,1.53,lambda t,z0=z0,k=k: z0+.07*sin(t*13+k*.8)*sin(pi*t),lambda t,z0=z0,k=k: z0+.012+.07*sin(t*13+k*.8)*sin(pi*t),pi/2-.95+.03*k,pi/2+.95-.03*k,90)
D0,D1 = .72,pi-.72
sweep('stone',cx,cy,0,rprof(2.42,2.86,.10,.98,.05),D0,D1,56,.22); sweep('cove',cx,cy,0,[(2.46,.03),(2.80,.03),(2.80,.07),(2.46,.07)],D0+.05,D1-.05,40,0,False); sweep('marble',cx,cy,0,rprof(2.30,2.98,.98,1.04,.02),D0-.02,D1+.02,56,.25); sweep('brass',cx,cy,0,[(2.865,.52),(2.875,.52),(2.875,.55),(2.865,.55)],D0+.06,D1-.06,50,0,False)
for i in range(70): a = D0+.10+(D1-D0-.20)*i/69; box('stone',cx+2.865*cos(a),cy+2.865*sin(a),.14,.03,.022,.80,a,.006)
for a in (D0+.22,D1-.22): desklamp(cx+2.62*cos(a),cy+2.62*sin(a),1.04)
for a,m in ((pi/2+.12,'paper'),(pi/2-.35,'velvet')): box(m,cx+2.62*cos(a),cy+2.62*sin(a),1.04,.26,.36,.02,a,.004)
lathe('brass',[(.055,0),(.055,.01),(.045,.03),(.02,.045),(0,.05)],cx+2.75*cos(1.35),cy+2.75*sin(1.35),1.04,18); lathe('teal',[(0,0),(.06,0),(.09,.10),(.05,.22),(.035,.26),(.045,.28)],cx+2.6*cos(1.95),cy+2.6*sin(1.95),1.04,24); stand(cluster('vase','bloom',150,.20,.17,.09,77,None,0,('leaf',.4)),cx+2.6*cos(1.95),cy+2.6*sin(1.95),1.42)
S0,S1 = 1.10*pi,2.10*pi; UP = 3.90; NR = 22; hh = lambda t: UP*t
for i in range(NR):
    a0,a1 = S0+(S1-S0)*i/NR,S0+(S1-S0)*(i+1)/NR+.012; z = UP*(i+1)/NR; sweep('marble',cx,cy,0,[(1.53,z-.05),(2.93,z-.05),(2.93,z),(1.53,z)],a0,a1,5,0,False); sweep('limewall',cx,cy,0,[(1.53,z-UP/NR),(2.93,z-UP/NR),(2.93,z-.05),(1.53,z-.05)],a0+.012,a0+.03,1,0,False); sweep('cove',cx,cy,0,[(1.8,z-.065),(2.7,z-.065),(2.7,z-.052),(1.8,z-.052)],a0+.004,a0+.010,2,0,False)
helix('limewall',cx,cy,1.53,2.95,lambda t: max(0,hh(t)-.20),lambda t: max(.01,hh(t)-.02),S0,S1); helix('limewall',cx,cy,2.93,3.0,lambda t: max(0,hh(t)-.30),lambda t: hh(t)+1.0,S0,S1); helix('brass',cx,cy,2.90,3.03,lambda t: hh(t)+1.0,lambda t: hh(t)+1.04,S0,S1)
box('limewall',3.75,-1.65,3.66,2.9,1.35,.24); box('marble',3.75,-1.65,3.90,2.9,1.35,.012); [box('brass',2.32+i*.113,-.99,3.91,.014,.014,.97,0,0) for i in range(23)]; box('brass',3.55,-.99,4.88,2.7,.05,.04); box('glass',3.8,-2.31,3.93,2.0,.012,.95,0,0); box('brass',3.8,-2.31,4.88,2.0,.05,.04)
q = at(cx,cy,S0); [lathe('brass',[(.13,0),(.13,.02),(.016,.04),(.016,.9),(.03,.92),(0,.96)],*q(d,.18),0,18) for d in (1.75,2.75)]; P0,P1 = q(1.75,.18),q(2.75,.18)
for i in range(12): t0,t1 = i/12,(i+1)/12; s = lambda t: (P0[0]+(P1[0]-P0[0])*t,P0[1]+(P1[1]-P0[1])*t,.84-.22*sin(pi*t)); tube('velvet',s(t0),s(t1),.02)
# the chandelier: a wave of blown glass that turns down from the ceiling
CH = (.75,1.75); rnd = random.Random(4)
for i in range(330):
    t = i/330; a = t*tau*2.35+.4; w = rnd.uniform(-.32,.32); r = .45+1.35*sin(pi*min(1,t*1.08))**.8+w; z = 3.15+3.35*(1-t)**1.15+.30*sin(a*1.7)+rnd.uniform(-.18,.18); x,y = CH[0]+r*cos(a),CH[1]+r*sin(a); m = ('dropclear','dropaqua','dropclear','dropteal','dropglow','dropaqua')[i%6]; s = rnd.uniform(.75,1.35)*(.7 if m == 'dropglow' else 1)
    lathe(m,[(0,0),(.035*s,.02*s),(.055*s,.07*s),(.045*s,.13*s),(.012*s,.22*s),(0,.235*s)],x,y,z,12); tube('brass',(x,y,z+.22*s),(x,y,7.38),.0022,3)
lathe('brass',[(0,7.34),(1.25,7.34),(1.3,7.4)],*CH,0,64,False)
for z,e in ((5.8,60),(4.6,70),(3.6,45)): point(CH[0],CH[1],z,e,.35,(1,.78,.55),.35)
# to sit on: a round sofa under the glass, two chairs at the window
SO = (1.55,2.55); sweep('velvet',*SO,0,rprof(.52,1.18,.13,.44,.09),0,tau,64); lathe('velvet',[(.62,.40),(.60,.80),(.55,.86),(.46,.86),(.42,.80)],*SO,0,48); lathe('walnut',[(0,.02),(1.02,.02),(1.02,.13),(0,.13)],*SO,0,48,False); lathe('band',[(.43,.80),(.40,.90),(.36,.90)],*SO,0,40); disc('soil',*SO,.84,.4,.02); [stand(BLADE[i%2],SO[0]+.12*cos(i*2.1),SO[1]+.12*sin(i*2.1),.84,.42) for i in range(4)]
for a,s in ((2.95,1),(3.32,1)): wing(4.28*cos(a),4.28*sin(a),a+pi+.25*(1 if a < 3.1 else -1),'cream')
lathe('brass',[(.17,0),(.17,.015),(.02,.03),(.02,.5),(.23,.5),(.23,.52),(0,.52)],4.35*cos(3.135),4.35*sin(3.135),0,32); candle(4.35*cos(3.135),4.35*sin(3.135),.52); disc('rugsand',4.1*cos(3.135),4.1*sin(3.135),.003,1.22,.012,64); ring('rugaqua',4.1*cos(3.135),4.1*sin(3.135),.015,.86,1.0,.003)
for a in (3.72,1.02): pot(4.62*cos(a),4.62*sin(a),'tree',1.05)
q = at(.25,4.5,-.08); box('velvet',*q(0,0),.20,1.05,.58,.03,-.08,.01); [tube('brass',(*q(d,0),.2),(*q(d,0),1.55),.018) for d in (-.5,.5)]; [tube('brass',(*q(-.5*cos(pi*i/12),0),1.55+.42*sin(pi*i/12)),(*q(-.5*cos(pi*(i+1)/12),0),1.55+.42*sin(pi*(i+1)/12)),.018) for i in range(12)]; tube('brass',(*q(-.5,0),1.55),(*q(.5,0),1.55),.012); [box('brass',*q(d,e),.17,1.1 if e else .03,.03,.035,-.08,.005) for d,e in ((0,.29),(0,-.29))]; [lathe('black',[(0,-.03),(.075,-.03),(.075,.03),(0,.03)],*q(d,e),.08,18) for d in (-.45,.45) for e in (-.25,.25)]
box('cognac',*q(-.12,0),.23,.68,.30,.46,-.08,.05); box('sand',*q(.36,.0),.23,.22,.42,.62,-.08,.04); box('cognac',*q(-.12,0),.70,.52,.32,.22,-.08,.05); [box('brass',*q(d,.155),.40,.05,.01,.08,-.08,0) for d in (-.3,.06)]

# ---- the lifts, between the lobby and the restaurant
CORE = [(3.3,-2.5),(6.,-2.5),(6.,BACK),(3.3,BACK)]; box('stone',4.65,-7.2,0,2.7,9.4,H)
for x in (4.02,5.28):
    box('bronze',x,-2.50,0,1.14,.10,2.42); box('smokeglass',x,-2.46,0,.98,.06,2.32)
    for s in (-1,1): box('brass',x+s*.243,-2.425,.02,.478,.02,2.28,0,.004)
    for i in range(7):
        for s in (-1,1): box('bronze',x+s*(.07+i*.058),-2.412,.10,.008,.008,2.08,0,0)
    n_ = 24; put('bronze',[(x+.30*cos(pi*i/n_),-2.44,2.56+.30*sin(pi*i/n_)) for i in range(n_+1)]+[(x+.30*cos(pi*i/n_),-2.49,2.56+.30*sin(pi*i/n_)) for i in range(n_+1)],[tuple(range(n_+1))]+[(i+1,i,i+n_+1,i+n_+2) for i in range(n_)])
    for k in range(5): a = pi*(.90-.20*k); box('dropglow' if k == (0 if x < 5 else 3) else 'plate',x+.23*cos(a),-2.43,2.56+.23*sin(a)-.02,.035,.012,.035,0,.004)
    a = pi*(.90 if x < 5 else .30); tube('brass',(x,-2.42,2.57),(x+.17*cos(a),-2.42,2.57+.17*sin(a)),.007)
box('brass',4.65,-2.43,1.02,.09,.02,.22,0,.01); [lathe('dropglow',[(0,0),(.018,0),(.018,.02)],4.65,-2.42,z,12) for z in (1.08,1.16)]; spot(4.65,-1.6,3.3,30,(4.65,-2.4,1.0),1.4)
box('limewall',4.65,-1.65,3.36,2.7,1.7,.05); flat('limewall',ccw([(3.3,-2.5),(5.42,-2.5),(5.42,3.05),(3.3,3.05)]),H-.012,False)

# ---- floor and ceiling of the long rooms: the stone way leads from the counter of the lobby to the fire
flat('oak',hall,-.004)
way = [(3.0,2.2),(5.2,1.0),(7.2,-.72),(20.5,-.72),(23.2,-1.05),(25.0,-1.9),(24.2,-4.2),(22.4,-2.75),(6.05,-2.9),(6.05,-2.5),(3.0,-2.5)]; slab('floorstone',[tuple(p) for p in smoothline(way[:2],2)]+way[2:],-.02,.021,0)
for l in ([(5.2,1.0),(7.2,-.72),(20.5,-.72),(23.2,-1.05),(25.0,-1.9)],): ribbon('brass',l,-.01,.003,0,.03)
flat('inkceil',hall,H,False); disc('floorstone',4.6,.3,.0005,.0,.0005)
for u in (9.6,14.2,18.8): box('stone',u,gv(u-.1)-.02,0,.42,1.0,H); box('bulb',u,gv(u-.1)-.55,1.95,.10,.05,.30,0,.01); point(u,gv(u-.1)-.72,2.1,4,.06)
window(row+bend,0.02,H,1.533,(2.7,)); sheers(front,H-.05,[(9.0,3.05),(10.2,3.5),(13.6,3.5),(14.8,3.95),(18.2,3.95),(19.4,4.4),(5.0,3.05),(23.2,4.4)],.8)
sheers(front,H-.05,[ell(t) for t in (.36,.74,1.12,1.48)],.9)
box('limewall',14.7,-5.95,0,17.4,.10,H); box('limewall',3.6,3.05,0,.5,.5,H)
# the ceiling of the restaurant: ribs of oak whose lower edge runs like a swell towards the sea
for i in range(63):
    u = 5.5+i*.285; g = gv(u)-.35; m = 30; lo = [(-2.55+(g+2.55)*k/m) for k in range(m+1)]; z = [2.98+.15*sin(v*1.25-u*.33)+.06*sin(v*.5+u*.8) for v in lo]; v_ = [(u+s,v,zz) for s in (-.026,.026) for v,zz in zip(lo,z)]+[(u+s,v,H-.01) for s in (-.026,.026) for v in lo]; a,b,c,d = 0,m+1,2*m+2,3*m+3
    put('rib',v_,[(a+k,b+k,b+k+1,a+k+1) for k in range(m)]+[(a+k,a+k+1,c+k+1,c+k) for k in range(m)]+[(b+k+1,b+k,d+k,d+k+1) for k in range(m)]+[(a,c,d,b),(a+m,b+m,d+m,c+m)])
for i in range(16): u = 6.35+i*1.14; box('cove',u,.4,H-.05,.09,5.4,.02,0,0); point(u,.4,H-.12,7,.25,(1,.76,.5),.4)
box('cove',14.5,-2.70,H-.05,17.2,.06,.02,0,0)
for i in range(8): spot(6.4+i*2.25,-1.6,3.3,38,None,1.35,.08,(1,.76,.5),.5)

# ---------------------------------------------------------------- the restaurant
def pendant(x,y,z=1.72,m='dropaqua'): lathe(m,[(.17,0),(.20,.06),(.18,.17),(.09,.27),(.035,.31)],x,y,z,32); lathe('dropglow',[(0,.05),(.032,.062),(.045,.09),(.045,.12),(.032,.15),(0,.165)],x,y,z,24); lathe('brass',[(.04,.30),(.035,.38),(0,.40)],x,y,z,16); tube('brass',(x,y,z+.38),(x,y,3.3),.005,6); point(x,y,z-.04,9,.08,(1,.76,.5),.6)
for b in range(4):
    g = gv(5.2+4.6*b)
    for j,f in enumerate((.30,.72)):
        x,y = 5.+4.6*b+4.6*f,g-1.05; lathe('marble',[(0,.71),(.40,.71),(.42,.725),(.41,.745),(0,.745)],x,y,0,48); lathe('brass',[(.24,0),(.24,.015),(.035,.04),(.028,.35),(.035,.70),(.12,.71)],x,y,0,28)
        for s in (-1,1): a = pi/2+s*2.05; tub(x+.74*cos(a),y+.74*sin(a),a+pi+s*.35,('navy','cream','coral','mossy')[(b+j)%4]); setting(x+.25*cos(a),y+.25*sin(a),.745,a+pi)
        candle(x,y+.10,.745); pendant(x,y,1.86,('dropaqua','dropclear')[(b+j)%2])
    # a round booth that looks to the sea over a low back
    x,y = 5+4.6*(b+.5)+.05,.42; F = ('velvet','cognac','velvet','cognac')[b]; A0,A1 = pi-.12,tau+.12
    sweep(F,x,y,0,rprof(.70,1.24,.16,.45,.08),A0,A1,48,.24); sweep('walnut',x,y,0,[(.78,.02),(1.24,.02),(1.24,.16),(.78,.16)],A0+.1,A1-.1,40,0,False)
    for i in range(17): a = A0+.10+(A1-A0-.20)*(i+.5)/17; sweep(F,x,y,0,rprof(1.12,1.32,.42,.90,.07),a-(A1-A0-.2)/34+.002,a+(A1-A0-.2)/34-.002,4,.05)
    sweep('walnut',x,y,0,[(1.33,.02),(1.38,.02),(1.38,.93),(1.33,.93)],A0+.04,A1-.04,48,0,False); sweep('brass',x,y,0,[(1.29,.93),(1.40,.93),(1.40,.955),(1.29,.955)],A0+.04,A1-.04,48,0,False)
    lathe('walnut',[(0,.70),(.60,.70),(.62,.72),(.61,.745),(0,.745)],x,y+.10,0,56); lathe('brass',[(.30,0),(.30,.015),(.05,.05),(.04,.68),(.2,.70)],x,y+.10,0,28); candle(x,y+.12,.745); pendant(x,y+.05,1.78,'dropteal')
    for a in (pi+.35,pi*1.36,pi*1.64,tau-.35): setting(x+.42*cos(a),y+.10+.42*sin(a),.745,a+pi)
# the counter of the open kitchen
K0,K1 = 7.0,20.4; kx = (K0+K1)/2; box('walnut',kx,-3.40,.10,K1-K0,.80,.90); box('black',kx,-3.42,0,K1-K0-.1,.7,.10); box('cove',kx,-3.03,.045,K1-K0-.2,.03,.03,0,0); box('marble',kx,-3.32,1.0,K1-K0+.16,1.02,.06,0,.015); box('brass',kx,-2.95,.955,K1-K0+.02,.02,.03,0,0); tube('brass',(K0,-2.80,.22),(K1,-2.80,.22),.02)
for i in range(int((K1-K0)/.112)): lathe('teal',[(.052,.11),(.052,.94)],K0+.06+i*.112,-3.0,0,10,True,0,pi)
for i in range(10): stool(K0+.75+i*1.32,-2.52,-pi/2,('cognac','velvet')[i%2]); setting(K0+.75+i*1.32,-3.0,1.06,-pi/2,i%2 == 0)
for i in range(6): x = K0+1.3+i*2.16; tube('copper',(x,-3.45,2.35),(x,-3.45,3.35),.008); lathe('copper',[(.16,0),(.145,.05),(.06,.16),(.02,.2)],x,-3.45,2.18,28); lathe('dropglow',[(0,.0),(.07,.01),(0,.05)],x,-3.45,2.19,16); point(x,-3.45,2.12,13,.07,(1,.72,.44),.8)
box('ktile',kx,-5.86,.9,K1-K0+1.9,.05,1.75,0,0); box('limewall',kx,-4.4,2.62,K1-K0+2.2,3.1,.10); box('steel',kx-.9,-5.45,0,K1-K0-1.9,.75,.92); box('steel',kx-.9,-5.45,.92,K1-K0-1.8,.80,.04); box('brass',kx,-2.88,2.60,K1-K0+2.2,.03,.14,0,0)
hx = 12.3; put('copper',[(hx+a*w,-5.8 if b < 0 else y,z) for z,w,y in ((1.90,2.6,-4.75),(2.06,2.6,-4.75),(2.62,1.8,-5.1)) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],[(k*4+i,k*4+(i+1)%4,k*4+4+(i+1)%4,k*4+4+i) for k in range(2) for i in range(4)],.02); box('brass',hx,-4.74,1.90,5.22,.02,.05,0,0); [spot(hx+d,-5.2,1.96,14,None,1.7,.06) for d in (-1.8,0,1.8)]
for i,x in enumerate((10.5,11.5,12.6,13.7)):
    lathe('black',[(.17,0),(.17,.012),(.0,.014)],x,-5.38,.96,24); (lathe('copper',[(0,.02),(.15,.02),(.16,.05),(.16,.20),(.155,.20),(.145,.05),(0,.04)],x,-5.38,.96,28),tube('brass',(x+.15,-5.38,1.12),(x+.40,-5.30,1.14),.010)) if i%2 == 0 else (lathe('steel',[(0,.02),(.12,.02),(.17,.07),(.165,.07),(.115,.03),(0,.03)],x,-5.38,.96,28),tube('steel',(x+.15,-5.38,1.02),(x+.42,-5.30,1.07),.010))
box('walnut',8.35,-5.68,1.55,2.4,.30,.04); box('walnut',8.35,-5.68,2.05,2.4,.30,.04); box('cove',8.35,-5.80,1.535,2.2,.02,.015,0,0); box('cove',8.35,-5.80,2.035,2.2,.02,.015,0,0); rnd = random.Random(9)
for i in range(11): x = 7.3+i*.21; lathe('plate',[(0,0),(.09,0),(.095,.012*rnd.randint(4,12)),(0,.012*rnd.randint(4,12))],x,-5.66,1.59,20) if i%3 else lathe('teal',[(0,0),(.05,0),(.075,.09),(.07,.09)],x,-5.66,1.59,20); lathe(('dropaqua','dropteal','glass','cognac')[i%4],[(0,0),(.036,0),(.036,.17),(.014,.23),(.014,.29),(0,.29)],x,-5.66,2.09,14)
# the oven with the fire, at the end where the way turns to the lounge
ox,oy = 18.6,-5.1; lathe('marble',[(1.12,0),(1.12,.95),(1.06,1.0),(1.02,1.3),(.82,1.80),(.45,2.12),(.0,2.2)],ox,oy,0,48); lathe('copper',[(.16,2.1),(.16,2.62)],ox,oy,0,24); ring('brass',ox,oy,.96,1.10,1.135,.05,64)
arch = [(ox+.40*cos(pi*i/20),1.16+.36*sin(pi*i/20)) for i in range(21)]; yy = oy+1.06; put('ash',[(x,yy,z) for x,z in arch],[tuple(range(21))[::-1]]); put('copper',[(ox+(x-ox)*k,yy+d,1.16+(z-1.16)*k) for k,d in ((1.0,.05),(1.18,.05),(1.18,-.12),(1.0,-.12)) for x,z in arch],[(a*21+i,a*21+i+1,b*21+i+1,b*21+i) for a,b in ((0,1),(1,2),(3,0)) for i in range(20)]); box('copper',ox,yy+.06,1.09,1.05,.28,.06)
def fire(x,y,z,s,n=9,seed=1,flat_=1.):
    r_ = random.Random(seed)
    for i in range(n):
        a = i*2.4; d = s*.30*math.sqrt(i/n); h = s*(1.25-.75*i/n)*r_.uniform(.8,1.15); w = s*.17*r_.uniform(.8,1.2); px,py = x+d*cos(a),y+d*sin(a)*flat_; tw = r_.uniform(-.5,.5); V = []; k = 7
        for j in range(9): t = j/8; rr = w*sin(pi*min(1,t*.86+.14))**.9*(1-t)**.35; V += [(px+tw*s*.22*t*t*sin(3*t+i)+rr*cos(tau*q/k),py+(tw*s*.15*sin(4*t+i)*t+rr*sin(tau*q/k)*.8)*flat_,z+h*t) for q in range(k)]
        put('flame' if i%4 else 'ember',V,[(j*k+q,j*k+(q+1)%k,j*k+k+(q+1)%k,j*k+k+q) for j in range(8) for q in range(k)],0,True)
fire(ox,yy+.012,1.17,.24,8,3,.06); point(ox,yy+.35,1.4,14,.12,(1,.45,.16)); spot(ox,-3.9,2.55,26,(ox,oy,1.2),1.6)
# on the counter: bread, fruit, flowers, plates
for i,(x,k) in enumerate(((8.3,0),(10.4,1),(12.7,2),(15.0,0),(17.2,1),(19.4,2))):
    if k == 0: lathe('teal',[(0,.02),(.16,.03),(.26,.12),(.27,.12),(.25,.13),(.15,.05),(0,.04)],x,-3.55,1.06,32); [lathe(('coral','cushion','wall7')[j%3],[(0,-.05),(.035,-.036),(.05,0),(.035,.036),(0,.05)],x+.10*cos(j*2.1),-3.55+.10*sin(j*2.1),1.16+.05*(j%2),12) for j in range(7)]
    elif k == 1: [lathe('plate',[(0,0),(.13,.006),(.13,.012),(0,.008)],x+d,-3.6,1.06+j*.012,28) for d in (0,.32) for j in range(9)]
    else: lathe('band',[(0,0),(.09,0),(.13,.12),(.08,.28),(.10,.32)],x,-3.6,1.06,28); stand(cluster('flow%d'%i,'leaf',220,.30,.26,.12,80+i,None,0,('bloom',.35)),x,-3.6,1.56)
for x in (6.35,21.35): pot(x,-3.6,'blade',1.05,.30)

# ---------------------------------------------------------------- the lounge: smoked oak, moss green, leather, one fire in the middle
FC = (27.35,-3.45)
lounge = ccw([(23.0,-1.1),(23.0,4.35)]+[p for p in bend]+[(26.5,BACK),(26.5,-9)]+[(UE+3.1*cos(t),CV+3.1*sin(t)) for t in (pi/2*i/16 for i in range(1,17))]+[(23.0,-5.9)]); flat('smoked',lounge,.002); flat('mosswall',lounge,H-.10,False); ribbon('brass',[(23.0,-5.9),(23.0,4.35)],H-.11,H-.02,0,.04); ribbon('brass',[(23.0,-1.1),(23.0,4.35)],.0,.006,0,.03)
for r0,r1,m in ((0,1.55,'rugdeep'),(1.55,1.66,'rugsand'),(1.66,2.35,'rugdeep'),(2.35,2.42,'rugrust'),(2.42,3.25,'rugdeep'),(3.25,3.36,'rugsand')): ring(m,*FC,.004,r0,r1,.014)
hh_ = lambda t: (1.18*cos(t),1.18*sin(t))
lathe('stone',[(1.22,0),(1.22,.08),(1.16,.12),(1.16,.34),(1.26,.38),(1.26,.45),(.80,.45),(.74,.36),(0,.34)],*FC,0,72,False); lathe('black',[(.78,.40),(.72,.46),(.66,.38),(0,.37)],*FC,0,48); ring('cove',*FC,.10,1.13,1.17,.025)
for i in range(7): a = i*pi/3.5; q = at(*FC,a); tube('bark',(*q(-.42,.08*(i%3-1)),.42+.05*(i%2)),(*q(.36,-.10*(i%3-1)),.50+.05*(i%3)),.055,10)
for i in range(40): a = i*2.4; r = .6*math.sqrt(i/40); lathe('ember' if i%3 == 0 else 'ash',[(0,0),(.05,.02),(.04,.06),(0,.075)],FC[0]+r*cos(a),FC[1]+r*sin(a),.38,7)
fire(*FC,.44,.62,13,7); point(FC[0],FC[1],.95,95,.28,(1,.42,.14)); point(FC[0],FC[1],1.25,30,.3,(1,.5,.2))
hood = [(1.02,1.62),(1.04,1.70),(.98,1.84),(.72,2.06),(.46,2.34),(.35,2.70),(.33,3.31)]; lathe('limewall',hood,*FC,0,72); lathe('black',[(1.0,1.63),(.90,1.83),(.64,2.05),(.38,2.33),(.27,2.7)],*FC,0,48); lathe('brass',[(1.0,1.60),(1.05,1.60),(1.06,1.66),(1.03,1.70)],*FC,0,72)
for i in range(48):
    a = tau*i/48; c,s = cos(a),sin(a); V = []
    for r,z in hood[1:]: V += [(FC[0]+(r-.01)*c+.012*s,FC[1]+(r-.01)*s-.012*c,z),(FC[0]+(r+.035)*c,FC[1]+(r+.035)*s,z+.01),(FC[0]+(r-.01)*c-.012*s,FC[1]+(r-.01)*s+.012*c,z)]
    put('limewall',V,[(k*3+j,k*3+j+1,k*3+j+4,k*3+j+3) for k in range(len(hood)-2) for j in (0,1)])
ring('inkceil',*FC,H-.115,.33,1.5,.012); ring('cove',*FC,H-.125,1.5,1.56,.02); ring('brass',*FC,H-.13,1.56,1.60,.03)
def bench(a0,a1,m='cognac'):
    sweep(m,*FC,0,rprof(2.02,2.66,.17,.45,.08),a0,a1,60,.28); sweep('walnut',*FC,0,[(2.10,.02),(2.70,.02),(2.70,.17),(2.10,.17)],a0+.07,a1-.07,50,0,False); k = round((a1-a0-.14)*2.6/.42)
    for i in range(k): w = (a1-a0-.14)/k; b = a0+.07+w*(i+.5); sweep(m,*FC,0,rprof(2.52,2.74,.42,.80,.08),b-w/2+.0015,b+w/2-.0015,5,.05)
    sweep('walnut',*FC,0,[(2.75,.02),(2.80,.02),(2.80,.82),(2.75,.82)],a0+.05,a1-.05,60,0,False); sweep('brass',*FC,0,[(2.70,.82),(2.82,.82),(2.82,.84),(2.70,.84)],a0+.05,a1-.05,60,0,False)
rad = pi/180; bench(4*rad,118*rad); bench(196*rad,292*rad)
for a,m in ((22,'velvet'),(58,'cream'),(100,'velvet'),(212,'cream'),(250,'velvet'),(278,'coral')): t = a*rad; box(m,FC[0]+2.46*cos(t),FC[1]+2.46*sin(t),.46,.13,.42,.36,t,.06)
for a in (40,80,232,268): t = a*rad; x,y = FC[0]+1.70*cos(t),FC[1]+1.70*sin(t); lathe('brass',[(.13,0),(.13,.012),(.018,.03),(.018,.46),(.17,.47),(.17,.49),(0,.49)],x,y,0,28); (candle if a%80 else lambda *k: lathe('cream',[(0,0),(.03,0),(.038,.07),(.034,.07)],*k,18))(x,y,.49)
# books along the curve of the inner wall
def shelf(P,Z=2.75):
    for i,(x,y,a) in enumerate(P):
        q = at(x,y,a); box('walnut',*q(0,.02),0,.92,.05,Z); [box('walnut',*q(s*.46,.18),0,.035,.34,Z,a,.004) for s in (-1,1)]
        box('walnut',*q(0,.20),0,.92,.36,.55,a); [box('brass',*q(s*.05,.385),.24,.012,.015,.14,a,0) for s in (-1,1)]
        for j in range(5):
            z = .55+j*.44; box('walnut',*q(0,.18),z,.92,.34,.03,a,.003); box('cove',*q(0,.055),z+.415,.80,.015,.012,a,0)
            if j == 4: continue
            u = -.40; r_ = random.Random(i*7+j)
            while u < .36:
                if r_.random() < .12: k = r_.choice(('teal','band','copper')); lathe(k,[(0,0),(.05,0),(.075,.10),(.03,.20),(.04,.23)],*q(u+.08,.19),z+.03,20); u += .19; continue
                w = r_.uniform(.022,.055); hb = r_.uniform(.20,.33); box(r_.choice(('wall1','wall3','wall5','wall0','cognac','mossy','navy','plum','wall6','paper')),*q(u+w/2,.17),z+.03,w-.002,r_.uniform(.17,.24),hb,a,.002); u += w+(.0 if r_.random() > .06 else .10)
        box('walnut',*q(0,.18),Z,.96,.38,.06,a)
cyl = [(UE+3.1*cos(t),CV+3.1*sin(t),t-pi/2) for t in (pi/2-.16-i*.302 for i in range(5))]; sweep('mosswall',UE,CV,0,[(3.0,0),(3.1,0),(3.1,H),(3.0,H)],0,pi/2,30,0,False); shelf(cyl); box('mosswall',26.45,-10.6,0,.1,3.2,H); [spot(UE+4.5*cos(t),CV+4.5*sin(t),3.2,24,(UE+3.2*cos(t),CV+3.2*sin(t),1.2),1.3) for t in (.25,.75,1.25)]
# at the windows: pairs of chairs that look out
for k,t in enumerate((.20,.62,1.0,1.33)):
    x,y = ell(t,1.,1.25); a = pi/2-t; q = at(x,y,a); [wing(*q(0,s*.62),a+s*-.16,('cream','mossy','cream','coral')[k]) for s in (-1,1)]; lathe('walnut',[(0,.42),(.22,.42),(.23,.44),(0,.455)],*q(.12,0),0,32); lathe('brass',[(.14,0),(.14,.012),(.018,.03),(.018,.42)],*q(.12,0),0,24); candle(*q(.12,0),.455); floorlamp(*q(-.42,1.18 if k%2 else -1.18))
# the bar at the end
box('mosswall',29.8,BACK+.02,0,6.8,.10,H); box('walnut',29.7,-11.95,0,5.2,.36,2.85); box('smokeglass',29.7,-11.76,1.0,4.9,.02,1.75,0,0); rnd = random.Random(2)
for j in range(4):
    z = 1.0+j*.44; box('brass',29.7,-11.66,z,4.9,.24,.02,0,0); box('cove',29.7,-11.75,z+.022,4.8,.02,.012,0,0)
    if j < 4:
        for i in range(34):
            x = 27.4+i*.138+rnd.uniform(-.02,.02); hb = rnd.uniform(.22,.33); lathe(rnd.choice(('dropaqua','dropteal','cognac','glass','coral','mossy','dropclear')),[(0,0),(.036,0),(.036,hb*.6),(.013,hb*.78),(.013,hb),(0,hb)],x,-11.64,z+.022,12)
sweep('teal',29.7,-13.9,0,rprof(3.55,3.95,.10,1.0,.03),pi/2-.60,pi/2+.60,50,.08); sweep('marble',29.7,-13.9,0,rprof(3.45,4.12,1.0,1.06,.02),pi/2-.62,pi/2+.62,50,.12); sweep('cove',29.7,-13.9,0,[(3.9,.03),(3.95,.03),(3.95,.07),(3.9,.07)],pi/2-.55,pi/2+.55,40,0,False); sweep('brass',29.7,-13.9,0,[(4.02,.20),(4.06,.20),(4.06,.24),(4.02,.24)],pi/2-.55,pi/2+.55,40,0,False)
for i in range(60): a = pi/2-.56+1.12*i/59; lathe('teal',[(.034,.12),(.034,.98)],29.7+3.955*cos(a),-13.9+3.955*sin(a),0,8,True,a-pi/2,a+pi/2)
for i in range(6): a = pi/2-.46+.92*i/5; stool(29.7+4.42*cos(a),-13.9+4.42*sin(a),a+pi,'cognac'); lathe('dropteal',[(.09,0),(.11,.04),(.09,.12),(.03,.18)],29.7+3.8*cos(a),-13.9+3.8*sin(a),2.12,24); lathe('dropglow',[(0,.03),(.03,.05),(0,.10)],29.7+3.8*cos(a),-13.9+3.8*sin(a),2.12,12); tube('brass',(29.7+3.8*cos(a),-13.9+3.8*sin(a),2.3),(29.7+3.8*cos(a),-13.9+3.8*sin(a),3.3),.004,6); point(29.7+3.8*cos(a),-13.9+3.8*sin(a),2.08,6,.06)
[spot(x,-10.9,3.2,26,(x,-10.1,1.),1.5) for x in (28.2,29.7,31.2)]
for x,y in ((23.55,3.55),(32.2,-9.6)): pot(x,y,'tree' if y > 0 else 'blade',1.15)

# ---------------------------------------------------------------- outside: terrace, garden, pool, sea. Simple; the game shows the town itself
T = ccw([(5.,3.0),(5.,7.8),(UE,8.6)]+[ell(pi/2*i/20,1.,-2.6) for i in range(1,21)]+[(35.6,BACK),(33.0,BACK)]+bend[::-1]+row[::-1][:-1]); flat('paving',T,-.015)
def plane(m,x0,x1,y0,y1,z): put(m,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)])
plane('sea',-900,1500,-900,1600,-1.35); plane('paving',-14,40,-15,20.6,-.42); lathe('paving',[(0,-.02),(8.,-.02)],0,0,0,64,False); plane('lawn',-26,-14,-15,16,-.44)
slab('mirror',[(6.62,8.4),(UE,9.8),(26.5,9.4),(26.9,11.2),(UE,12.2),(6.62,11.8)],-.36,.02,0); slab('pool',[(8.6,15.),(27.2,15.),(29.8,16.4),(26.8,19.3),(8.6,19.85)],-.40,.055,0); [point(10+i*2.1,17.4,-.1,3.,.2,(.45,.95,1.)) for i in range(9)]
for i in range(8): u = 9.7+i*2.4; [box('linen',u+d,13.5,-.15,.6,1.7,.10,0,.04) or box('linen',u+d,12.85,-.02,.58,.5,.09,0,.04) for d in (-.42,.42)]
rnd = random.Random(8)
for i in range(120): u = rnd.uniform(6,31); stand((BUSH+GRASS)[i%5],u,(7.95+(u-6)*.045 if u < 24 else 8.7-(u-24)**2*.03)+rnd.uniform(-.2,.35),-.38,rnd.uniform(.6,.95))
for i in range(60): a = rnd.uniform(.2,5.9); stand((BUSH+GRASS)[i%5],8.6*cos(a),8.6*sin(a),-.40,rnd.uniform(.8,1.2)) if not (.0 < a < .62 or abs(a-DOOR) < .35 or a > 5.4) else None
for x,y,k in ((6.6,13.6,0),(13.6,12.7,1),(30.8,13.2,2),(35.6,4.2,0),(-8.8,5.2,1),(-9.4,-3.6,2),(37.,-4.,1),(3.2,12.4,2)): stand(PALMS[k],x,y,-.42,.95)
for i in range(9): x = 7+i*3.; lathe('bulb',[(.07,.42),(.07,.5)],x,7.35,-.4,10); point(x,7.4,.2,2.5,.05)
for i in range(420): x = -330+i*1.0+rnd.uniform(-1,1); y = 330+.25*(x+330)+rnd.uniform(-22,22); s = rnd.uniform(.25,.7); box('farlight',x,y,rnd.uniform(0,1)**2*26+1,s,s,s,0,0)

# ---------------------------------------------------------------- into Blender
def flush():
    for (m,bevel,smooth),(v,f,uv) in B.items():
        me = bpy.data.meshes.new(m); me.from_pydata(v,[],f); me.materials.append(M[m]); me.validate(); me.update(); soft = bevel >= .035
        if smooth or soft: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        o = bpy.data.objects.new('in '+m,me); sc.collection.objects.link(o)
        if bevel: b = o.modifiers.new('b','BEVEL'); b.width = bevel; b.segments = 5 if soft else 2; b.limit_method = 'ANGLE'; b.angle_limit = radians(50)
        if soft: w = o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp = False
        if smooth:
            e = o.modifiers.new('e','EDGE_SPLIT'); e.split_angle = radians(52)
n = M['teal'].node_tree; [n.links.remove(l) for l in list(n.links) if l.to_socket.name in ('Base Color','Normal') and l.to_node.type == 'BSDF_PRINCIPLED']; next(x for x in n.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = srgb('1a7273')
flush(); print('INSIDE TRIANGLES',sum(len(p.vertices)-2 for o in bpy.data.objects if o.name.startswith('in ') for p in o.data.polygons))
LAMPS = []
for kind_,x,y,z,e,c,s,to,cone,day_ in lights:
    d = bpy.data.lights.new('l',kind_); d.energy = e; d.color = c; d.shadow_soft_size = s; o = bpy.data.objects.new('l',d); o.visible_glossy = False; o.location = (x,y,z)
    if kind_ == 'SPOT': d.spot_size = cone; d.spot_blend = .8; o.rotation_euler = (Vector(to)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler()
    sc.collection.objects.link(o); LAMPS.append((o,e,day_))
sun = bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); sc.collection.objects.link(sun); sun.data.angle = .012
def lamps(k,day=False):
    for o,e,q in LAMPS: o.data.energy = e*k*(q if day else 1)
def dayl(): world([(0,'d9ecf3'),(.12,'9fcfee'),(.45,'3f8fdc'),(1,'1f63b8')],1.25,(.85,'ffffff')); sun.data.energy = 4.2; sun.data.color = (1,.90,.76); sun.rotation_euler = Vector((-.30,.72,.55)).to_track_quat('Z','Y').to_euler(); lamps(1.5,True); sc.view_settings.exposure = .85
def dusk(): world([(0,'ffb27a'),(.05,'f79a78'),(.16,'b98aa8'),(.36,'5a6fae'),(1,'1b2a66')],.75,(.8,'f0a48e')); sun.data.energy = .30; sun.data.color = (1,.5,.28); sun.rotation_euler = (radians(82),0,radians(-62)); lamps(1.7); sc.view_settings.exposure = .55
def night(): world([(0,'2b3a72'),(.10,'1d2b62'),(.5,'0e1a45'),(1,'081030')],.45,(.5,'33417a')); sun.data.energy = .08; sun.data.color = (.6,.75,1); lamps(1.7); sc.view_settings.exposure = .65
cam = bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_end = 4000; cam.data.clip_start = .05
def look(a,b,lens,size=(1600,1000),shift=0): cam.data.type = 'PERSP'; cam.location = a; cam.rotation_euler = (Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler(); cam.data.lens = lens; cam.data.shift_y = shift; sc.render.resolution_x,sc.render.resolution_y = size
sc.render.engine = 'CYCLES'; cy_ = sc.cycles; cy_.samples = int(opt('samples',96)); cy_.use_denoising = True; cy_.max_bounces = 10; cy_.diffuse_bounces = 5; cy_.transparent_max_bounces = 32; cy_.sample_clamp_indirect = 5; cy_.use_adaptive_sampling = True; cy_.caustics_reflective = cy_.caustics_refractive = False
pr = bpy.context.preferences.addons['cycles'].preferences
for k in ('OPTIX','CUDA'):
    try: pr.compute_device_type = k; pr.get_devices(); [setattr(d,'use',d.type == k) for d in pr.devices]; cy_.device = 'GPU'; print('DEVICE',k); break
    except Exception as e: print(k,e)
try: cy_.denoiser = 'OPENIMAGEDENOISE'; cy_.denoising_use_gpu = True
except Exception: pass
sc.render.resolution_percentage = int(opt('scale',50)); sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92; sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
SHOTS = {
 'lobby':(dusk,((-1.15,4.35,1.62),(.75,-1.6,2.75),14.5)),
 'stairs':(dayl,((-3.9,2.15,1.62),(-.2,-2.5,2.35),14.5)),
 'restaurant':(dusk,((6.3,-1.75,1.62),(15.5,1.35,1.42),17)),
 'kitchen':(dusk,((14.6,1.5,1.62),(11.4,-5.,1.42),17)),
 'lounge':(night,((23.6,-4.6,1.62),(28.4,-2.4,1.42),16)),
 'bar':(night,((30.9,-7.0,1.6),(28.1,-11.2,1.42),14.5)),
 'plan':(dayl,None),
}
if opt('blend'): bpy.ops.wm.save_as_mainfile(filepath=opt('blend'),compress=True)
for s in [x for x in opt('shots','lobby,restaurant,lounge').split(',') if x]:
    light,eye = SHOTS[s]; light()
    if s == 'bar': sc.view_settings.exposure += .75
    if eye: look(*eye)
    else:    # from above, cut at two metres
        cam.data.type = 'ORTHO'; cam.data.ortho_scale = 42; cam.location = (13.9,-3.2,2.02); cam.rotation_euler = (0,0,0); cam.data.shift_y = 0; cam.data.clip_start = .001; sc.render.resolution_x,sc.render.resolution_y = 2000,1000; sc.view_settings.exposure = .9
        B.clear(); circle = lambda x,y,r: [(x+r*cos(tau*i/48),y+r*sin(tau*i/48)) for i in range(48)]
        for q in (CORE,circle(*DC,1.5),circle(ox,oy,.72)): flat('cut',ccw(q),2.005)
        flat('cut',ccw([(6.,-5.92),(UE,-5.92)]+[(UE+3.05*cos(t),CV+3.05*sin(t)) for t in (pi/2*(1-i/16) for i in range(17))]+[(26.45,BACK),(6.,BACK)]),2.004); flush()
        for o in bpy.data.objects:
            if o.type == 'MESH' and o.name.startswith('in ') and o.data.materials[0].name in ('inkceil',): o.hide_render = True
    sc.render.filepath = os.path.join(out,'hotel-inside-'+s+'.jpg'); bpy.ops.render.render(write_still=True); print('DONE',s,flush=True)
