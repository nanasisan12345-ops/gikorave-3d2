"""ネコの宝島: four relief maps for the back wall of the medal pusher, the travelling cat and
the treasure chests. The squares come from src/islands.js (tools/islands.mjs). Board
coordinates: x from the middle, y up from the lower edge, z towards the player. Run:
blender -b --factory-startup --python tools/blender/islands.py"""
from pathlib import Path
import json
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'sea': ('2f8fc4',0,.30,.16), 'seadeep': ('1c5f9c',0,.30,.14), 'foam': ('e8fbff',0,.5,.25), 'sand': ('f3d9a0',0,.75,.10), 'path': ('d9b071',0,.8,.10),
    'grass': ('7cc35a',0,.7,.10), 'jungle': ('3f9a56',0,.7,.10), 'ash': ('6d5a62',0,.8,.08), 'temple': ('e9c46a',0,.6,.10),
    'leaf': ('3fae52',0,.6,.10), 'leafdark': ('1f7d47',0,.65,.08), 'leaflight': ('9fd84f',0,.6,.10), 'trunk': ('8a5a34',0,.7,.05), 'rock': ('9a94a0',0,.8,.05), 'rockdark': ('5b4a52',0,.8,.05),
    'lava': ('ff5a1c',0,.4,.9), 'lavahot': ('ffc23a',0,.4,1), 'smoke': ('d8cfd6',0,.8,.12), 'plain': ('fff6e2',0,.45,.22), 'windblue': ('37a9e8',0,.4,.25), 'crabred': ('f0503c',0,.4,.2), 'forkplum': ('9a5bd0',0,.4,.22), 'goalred': ('e8274f',0,.4,.35),
    'brass': ('f0c860',1,.24,.10), 'stone': ('d8b260',0,.55,.10), 'stonedark': ('a87a34',0,.6,.06), 'wood': ('8b4f2a',0,.55,.05), 'wooddark': ('5d3119',0,.6,.03), 'cloth': ('fffaf0',0,.7,.15),
    'coral': ('ff7f6e',0,.5,.1), 'petal': ('ff8fc0',0,.5,.15), 'petalgold': ('ffd84a',0,.5,.15), 'catwhite': ('fffdf6',0,.55,.22), 'catred': ('e0303a',0,.5,.12), 'ink': ('15110f',0,.3,0), 'torch': ('ffb03a',0,.4,1),
})
text = (Path(__file__).resolve().parents[2]/'src'/'islands.js').read_text(encoding='utf-8')
isles = json.loads(text[text.index('export const islands = ')+len('export const islands = '):])
W, H = 1.0, .355
TOP = .0205


def contour(f, step=.0125):
    """Loops where f changes its sign, by marching over a grid a little larger than the board."""
    nx, ny = int(W/step)+5, int(H/step)+5
    X = [-W/2-2*step+i*step for i in range(nx)]; Y = [-2*step+j*step for j in range(ny)]
    v = [[f(x,y) if 1<i<nx-2 and 1<j<ny-2 else -1 for i,x in enumerate(X)] for j,y in enumerate(Y)]
    pts, link = {}, {}
    def cross(a, b):
        k=(min(a,b),max(a,b))
        if k not in pts:
            (i,j),(m,n)=k; t=v[j][i]/(v[j][i]-v[n][m]); t=min(.92,max(.08,t)); pts[k]=(X[i]+(X[m]-X[i])*t,Y[j]+(Y[n]-Y[j])*t)
        return k
    for j in range(ny-1):
        for i in range(nx-1):
            c=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]; s=[v[b][a]>0 for a,b in c]
            e=[cross(c[k],c[(k+1)%4]) if s[k]!=s[(k+1)%4] else None for k in range(4)]; g=[k for k in e if k]
            pairs=[(g[0],g[1])] if len(g)==2 else ([(e[0],e[1]),(e[2],e[3])] if s[0] else [(e[3],e[0]),(e[1],e[2])]) if len(g)==4 else []
            for a,b in pairs: link.setdefault(a,[]).append(b); link.setdefault(b,[]).append(a)
    loops, seen = [], set()
    for k in link:
        if k in seen: continue
        loop, prev, now = [], None, k
        while now not in seen:
            seen.add(now); loop.append(pts[now]); nxt=[q for q in link[now] if q!=prev and q not in seen]
            if not nxt: break
            prev, now = now, nxt[0]
        if len(loop)>7: loops.append([tuple(sum(loop[(i+d)%len(loop)][a]*w for d,w in ((-1,.25),(0,.5),(1,.25))) for a in (0,1)) for i in range(len(loop))])
    return loops


def segment(px, py, a, b):
    dx, dy = b['x']-a['x'], b['y']-a['y']; t=max(0,min(1,((px-a['x'])*dx+(py-a['y'])*dy)/(dx*dx+dy*dy)))
    return sqrt((px-a['x']-dx*t)**2+(py-a['y']-dy*t)**2)


def tree(x, y, s, a='leaf', b='leafdark'):
    pipe('Trunk',[(x,y,TOP+.004*s),(x,y+.020*s,TOP+.006*s)],.004*s,'trunk',n=6)
    for dx,dy,r,m in ((0,.036,.019,b),(-.011,.030,.013,a),(.011,.031,.013,a),(0,.046,.012,a)): cushion('Crown',oval(x+dx*s,y+dy*s,r*s,None,12),TOP+.004*s,.012*s,m,3)


def pine(x, y, s):
    pipe('Trunk',[(x,y,TOP+.004*s),(x,y+.014*s,TOP+.004*s)],.0035*s,'trunk',n=6)
    for i in range(3): cushion('Pine',[(x-(.018-.004*i)*s,y+(.012+.013*i)*s),(x+(.018-.004*i)*s,y+(.012+.013*i)*s),(x+.004*s,y+(.030+.013*i)*s),(x-.004*s,y+(.030+.013*i)*s)],TOP+.003*i*s,.010*s,'leafdark' if i%2 else 'leaf',2)


def palm(x, y, s, lean=1):
    p=[(x,y,TOP+.003),(x+.004*lean*s,y+.016*s,TOP+.006*s),(x+.011*lean*s,y+.036*s,TOP+.010*s)]; pipe('Palm',spline(p,4,False),[.0042*s]*4+[.0032*s]*5,'trunk',n=6); tx,ty=p[-1][0],p[-1][1]
    for i in range(7):
        a=-.35+i*(pi+.7)/6; r=.024*s; q=[(tx+r*t*cos(a),ty+r*t*sin(a)-.014*s*t*t,TOP+.011*s+.006*s*sin(t*pi)) for t in (0,.35,.7,1)]
        side=Vector((-sin(a),cos(a),0))*.0050*s; v=[q[0]]; f=[]
        for k in (1,2): v+= [Vector(q[k])+side*(1.15-k*.25),Vector(q[k])+Vector((0,0,.003*s)),Vector(q[k])-side*(1.15-k*.25)]
        v.append(q[3]); f=[(0,2,1),(0,3,2),(1,2,5,4),(2,3,6,5),(4,5,7),(5,6,7)]
        mesh('Frond',v,f,'leaf' if i%2 else 'leaflight',3)
    for k in (-1,0,1): ball('Coconut',tx+k*.004*s,ty-.003*s,TOP+.014*s,.003*s,'wooddark',seg=8,rings=6)


def rock(x, y, s, m='rock'):
    for dx,r in ((-.008,.010),(.007,.012),(.0,.008)): cushion('Rock',[(x+dx*s+r*s*cos(a)*(1+.12*sin(a*3+dx*900)),y+r*s*max(0,sin(a))*1.05) for a in (pi*i/8 for i in range(9))],TOP-.001,.010*s,m,2)


def flower(x, y, s, m):
    for i in range(5): cushion('Petal',oval(x+.0042*s*sin(i*tau/5),y+.0042*s*cos(i*tau/5),.0034*s,None,7),TOP,.004*s,m,2)
    ball('Heart',x,y,TOP+.004*s,.0024*s,'petalgold' if m!='petalgold' else 'coral',seg=8,rings=5)


def torch(x, y, s=1):
    pipe('Pole',[(x,y,TOP+.004),(x,y+.022*s,TOP+.004)],.0022*s,'wooddark',n=6); cushion('Flame',spline([(x-.005*s,y+.022*s),(x+.005*s,y+.022*s),(x+.004*s,y+.030*s),(x,y+.040*s),(x-.004*s,y+.030*s)],2),TOP+.002,.006*s,'torch',2)


def waves(spots):
    for x,y in spots: pipe('Wave',[(x+(k/6-.5)*.036,y+.0035*abs(sin(k*pi/3)),.0035) for k in range(7)],.0013,'foam',n=5)


def ship(x, y, s, d=1):
    with at(x,y,.006,0,0,0,s):
        cushion('Hull',spline([(-.034*d,.012),(-.026*d,-.004),(.022*d,-.004),(.036*d,.014),(.010*d,.009)],3),0,.014,'wood',3)
        pipe('Mast',[(0,.006,.008),(0,.066,.008)],.0018,'wooddark',n=6); cushion('Sail',spline([(-.020*d,.020),(.020*d,.020),(.017*d,.056),(-.017*d,.056)],3),.008,.008,'cloth',3)
        for l in paw_loops(0,.036,.015,0,1,7): cushion('Sail paw',l,.0140,.0035,'catred',2)
        plate('Pennant',[[(0,.062),(.018*d,.067),(0,.073)]],.002,'catred',.0004,1,.007)


def crab(x, y, s, z):
    cushion('Crab',oval(x,y,.0085*s,.0060*s,14),z,.007*s,'crabred',3)
    for k in (-1,1):
        cushion('Claw',oval(x+k*.0115*s,y+.0065*s,.0040*s,.0046*s,9),z,.005*s,'crabred',2); ball('Eye',x+k*.0030*s,y+.0062*s,z+.006*s,.0018*s,'cloth',seg=8,rings=6); ball('Pupil',x+k*.0030*s,y+.0064*s,z+.0076*s,.0008*s,'ink',seg=6,rings=4)
        for j in range(3): pipe('Leg',[(x+k*.007*s,y-.001*s-j*.002*s,z+.002*s),(x+k*(.0125-.001*j)*s,y-.004*s-j*.0022*s,z+.001*s)],.0008*s,'crabred',n=4)


def square(n, node):
    x, y, kind = node['x'], node['y'], node['kind']
    m = {'$':'brass','w':'windblue','k':'crabred','f':'forkplum','g':'goalred','c':'wood'}.get(kind,'plain')
    with at(x,y,TOP-.001,half): lathe('Square',[(.0165,0),(.0165,.0030),(.0150,.0046),(.0128,.0046),(.0122,.0038),(0,.0038)],m if kind!='k' else 'plain',22)
    z = TOP+.0028
    if kind=='$':
        for l in paw_loops(x,y,.0125,0,1,7): cushion('Paw',l,z,.0020,'brass',2)
    if kind=='w':
        for k in (0,1): outline_part=[(x+(.0095-.0040*k)*cos(a)*(1-a/9),y+(.0095-.0040*k)*sin(a)*(1-a/9),z+.0014) for a in (k*pi+i*.5 for i in range(9))]; pipe('Wind',outline_part,.0013,'foam',n=5)
    if kind=='k': crab(x,y,.92,z)
    if kind=='f':
        pipe('Post',[(x,y-.006,z+.001),(x,y+.030,z+.004)],.0020,'wooddark',n=6)
        for d,h in ((1,.024),(-1,.014)): plate('Arrow',[[(x-d*.012,y+h-.004),(x+d*.010,y+h-.004),(x+d*.017,y+h),(x+d*.010,y+h+.004),(x-d*.012,y+h+.004)]],.0030,'cloth',.0006,1,z+.004)
    if kind=='g':
        for t in (.785,-.785):
            c,s=cos(t),sin(t); plate('Cross',[[(x+a*c-b*s,y+a*s+b*c) for a,b in ((-.013,-.003),(.013,-.003),(.013,.003),(-.013,.003))]],.0030,'cloth',.0006,1,z)


themes = [
    dict(land='grass', extra=[(-.40,.17,.045),(.17,.15,.045),(-.04,.15,.03),(.42,.20,.05),(-.10,.30,.02)]),
    dict(land='jungle', extra=[(-.42,.19,.05),(-.20,.13,.05),(.02,.12,.055),(.21,.13,.05),(.30,.26,.05),(-.43,.06,.045)]),
    dict(land='ash', extra=[(-.02,.17,.10),(.40,.18,.055),(-.43,.15,.03),(.15,.31,.02)]),
    dict(land='temple', extra=[(-.19,.16,.055),(.20,.13,.05),(-.40,.09,.05),(.02,.17,.05),(.36,.17,.05),(.27,.29,.03)]),
]
for n,isle in enumerate(isles):
    nodes=isle['nodes']; ways=[(nodes[i],nodes[k]) for i in range(len(nodes)) for k in nodes[i]['next']]; th=themes[n]
    begin('isle-%d'%n)
    rbox('Sea',0,H/2,-.006,W+.02,H+.012,.016,'seadeep',.004,2); rbox('Shallows',0,H/2,.0005,W-.012,H-.018,.004,'sea',.0015,1)
    def land(x,y,r):
        d=min(segment(x,y,a,b) for a,b in ways); d=min([d]+[hypot(x-ex,y-ey)-er+.030 for ex,ey,er in th['extra']])
        return r+.0035*sin(x*61+n)*cos(y*73+n*2)-d
    from math import hypot
    plate('Beach',contour(lambda x,y:land(x,y,.046)),.013,'sand',.003,2,.001)
    plate('Land',contour(lambda x,y:land(x,y,.034)),.0075,th['land'],.002,2,.0125)
    # The way: a flat trodden ribbon under the squares.
    for a,b in ways:
        d=Vector((b['x']-a['x'],b['y']-a['y'],0)); s=Vector((-d.y,d.x,0)).normalized()*.0052; p,q=Vector((a['x'],a['y'],TOP+.0006)),Vector((b['x'],b['y'],TOP+.0006))
        me=bpy.data.meshes.new('Way'); me.from_pydata([p-s,q-s,q+s,p+s],[],[(0,1,2,3)]); finish(me,'Way','path')
    for i,node in enumerate(nodes): square(i,node)
    if n==0:
        waves([(-.45,.17),(-.44,.30),(.44,.30),(-.02,.325),(-.27,.022),(.18,.06),(.20,.10),(-.38,.33)]); ship(.165,.052,.9,-1)
        for x,y,s,l in ((-.415,.155,1.15,1),(-.375,.175,.95,-1),(.165,.135,1.2,1),(.205,.15,.95,-1),(-.045,.13,1.0,1),(.425,.19,1.2,-1),(.385,.205,.9,1)): palm(x,y,s,l)
        for x,y,m in ((-.395,.145,'petal'),(.135,.14,'petalgold'),(.45,.175,'petal'),(-.02,.125,'coral'),(.19,.125,'petal')): flower(x,y,1.1,m)
        rock(.445,.165,.8); plate('Starfish',[star(-.435,.112,.011,.45,.3)],.004,'coral',.0008,1,.013); plate('Starfish',[star(.395,.128,.009,.45,.1)],.004,'petalgold',.0008,1,TOP-.001)
        with at(.415,.232,TOP-.002):  # beach hut
            rbox('Hut',0,.012,.006,.032,.022,.014,'wood',.002,1); cushion('Roof',[(-.024,.021),(.024,.021),(.013,.040),(-.013,.040)],.001,.017,'petalgold',2); rbox('Door',0,.009,.0135,.009,.016,.002,'wooddark',.0005,1)
    if n==1:
        waves([(-.46,.02),(.02,.33),(-.02,.03),(.27,.33),(-.15,.33),(.38,.02),(.46,.02),(-.05,.30)]); ship(-.02,.055,.8,1)
        for i,(x,y,s) in enumerate(((-.44,.20,1.2),(-.405,.185,1.0),(-.425,.165,1.25),(-.45,.06,1.2),(-.41,.05,1.0),(-.225,.13,1.25),(-.19,.145,1.0),(-.19,.105,1.15),(.005,.13,1.25),(.04,.145,1.0),(.03,.095,1.2),(.20,.13,1.2),(.235,.115,1.0),(.19,.09,1.1),(.295,.25,1.25),(.33,.27,1.0),(.265,.27,1.0))): (pine if i%3==1 else tree)(x,y,s)
        for x,y,m in ((-.39,.215,'petal'),(-.245,.165,'petalgold'),(.055,.175,'petal'),(.215,.165,'coral'),(.32,.225,'petalgold'),(-.165,.17,'coral')): flower(x,y,1.5,m)
        # a mushroom house and a pond with stepping stones
        with at(-.235,.085,TOP-.001,0,0,0,1.1): cushion('Stalk',oval(0,.010,.010,.012,12),0,.010,'cloth',3); cushion('Cap',spline([(-.021,.018),(0,.014),(.021,.018),(.013,.036),(-.013,.036)],3),.003,.013,'crabred',3); [ball('Dot',a,b,.0145,.003,'cloth',rz=.0016,seg=8,rings=5) for a,b in ((-.009,.026),(.005,.030),(.010,.022))]; cushion('Door',oval(0,.006,.004,.006,9),.0085,.003,'wooddark',2)
    if n==2:
        waves([(.44,.32),(-.47,.325),(-.19,.03),(.19,.03),(-.46,.10),(.44,.12),(-.24,.17),(.33,.32)]); ship(-.205,.045,.72,1)
        with at(-.02,.085,TOP-.002):  # the mountain of fire
            cushion('Mountain',spline([(-.105,.0),(-.06,.055),(-.032,.118),(-.018,.142),(.018,.142),(.034,.112),(.060,.050),(.100,.0)],3),0,.034,'rockdark',5)
            cushion('Crater',oval(0,.142,.020,.007,16),.004,.012,'lavahot',2)
            for p in ([(-.004,.142,.013),(-.012,.110,.026),(-.004,.082,.033),(-.018,.050,.032),(-.012,.018,.022)],[(.008,.140,.013),(.018,.105,.024),(.034,.070,.024),(.040,.035,.018)]): pipe('Lava',spline(p,4,False),.0052,'lava',n=7); pipe('Lava heart',[(a,b,c+.0032) for a,b,c in spline(p,4,False)],.0026,'lavahot',n=6)
        for x,y,s in ((.385,.175,1.4),(.425,.195,1.1),(.40,.225,1.0),(-.43,.155,1.0),(.335,.075,.8),(.10,.20,.9),(-.115,.20,.9),(.12,.10,.8)): rock(x,y,s,'rockdark')
        for x,y,r in ((.415,.165,.010),(.355,.215,.007),(-.105,.075,.008)): cushion('Lava pool',oval(x,y,r*1.5,r,14),TOP-.001,.003,'lava',2)
        for x,y in ((.375,.245),(-.395,.115),(.075,.235),(-.24,.225)): torch(x,y,1.0)
    if n==3:
        waves([(-.46,.03),(-.47,.33),(.46,.33),(.46,.02),(-.12,.33),(.0,.03),(.27,.02),(-.01,.10)]); ship(-.385,.035,.72,1)
        for x,y,s in ((-.19,.115,1.15),(.205,.092,.95)):  # stepped pyramids
            with at(x,y,TOP-.002,0,0,0,s):
                for j in range(5): rbox('Step',0,.008+j*.0145,.010-.0012*j,.094-j*.018,.0145,.024-.0036*j,'stone' if j%2==0 else 'stonedark',.0012,1)
                rbox('Shrine',0,.084,.004,.017,.014,.008,'stone',.001,1); rbox('Stairs',0,.036,.0235,.013,.070,.004,'cloth',.0008,1); cushion('Sun',oval(0,.100,.0075,None,14),.002,.006,'brass',3)
                for a in range(8): pipe('Ray',[(.010*cos(a*tau/8),.100+.010*sin(a*tau/8),.004),(.0145*cos(a*tau/8),.100+.0145*sin(a*tau/8),.004)],.0011,'brass',n=5)
        for x,y in ((-.42,.10),(-.355,.095),(.02,.145),(.345,.15),(.385,.165),(.26,.30)):  # pillars with golden cats
            pipe('Pillar',[(x,y,TOP+.005),(x,y+.034,TOP+.005)],.0050,'stone',n=10); rbox('Capital',x,y+.036,TOP+.005,.016,.005,.013,'stonedark',.001,1); cushion('Idol',spline([(x-.0065,y+.039),(x+.0065,y+.039),(x+.0045,y+.047),(x+.0058,y+.056),(x+.0024,y+.0525),(x-.0024,y+.0525),(x-.0058,y+.056),(x-.0045,y+.047)],2),TOP+.001,.008,'brass',3)
        for x,y in ((-.385,.075),(.0,.19),(.045,.185),(.325,.195),(-.125,.185)): torch(x,y,1.1)
        for x,y,s,l in ((-.445,.075,.9,1),(.375,.20,.85,-1),(.0,.13,.85,-1)): palm(x,y,s,l)
    pack('isle-%d'%n)

# --- the traveller, about 5 cm tall, standing at the origin
begin('isle-cat')
finishes['coat']=('2450d6',0,.4,.35)
ball('Body',0,.0125,.004,.0112,'coat',.0135,.0090,18,12)
for s in (-1,1): ball('Foot',s*.0050,.0020,.0075,.0044,'catwhite',.0026,.0056,12,8); pipe('Arm',[(s*.0085,.0180,.0060),(s*.0145,.0150,.0085),(s*.0165,.0185,.0110)],[.0034,.0032,.0030],'coat',n=8)
ball('Head',0,.0330,.0050,.0175,'catwhite',.0140,.0130,22,14)
for s in (-1,1):
    plate('Ear',[[(s*.0040,.0430),(s*.0150,.0395),(s*.0148,.0535)] if s<0 else [(s*.0150,.0395),(s*.0040,.0430),(s*.0148,.0535)]],.0060,'catwhite',.0012,2,.0020)
    ball('Eye',s*.0062,.0338,.0172,.0019,'ink',.0027,.0011,10,8)
    ball('Cheek',s*.0105,.0288,.0152,.0024,'blush',.0014,.0010,10,6)
plate('Nose',[[(-.0026,.0286),(.0026,.0286),(0,.0318)]],.0014,'pink',.0004,1,.0172)
# red kerchief with a knot, and a scarf
cushion('Kerchief',spline([(-.0168,.0385),(.0168,.0385),(.0130,.0480),(0,.0510),(-.0130,.0480)],4),.0060,.0135,'catred',4); pipe('Hem',[(-.0168,.0385,.0085),(-.0095,.0402,.0172),(0,.0408,.0192),(.0095,.0402,.0172),(.0168,.0385,.0085)],.0014,'cloth',n=6)
for s in (-1,1): cushion('Knot',spline([(.0172,.0400),(.0265,.0400+s*.0050),(.0240,.0400+s*.0095)],3),.004,.004,'catred',2)
for x,y,z in ((-.0085,.0452,.0165),(0,.0468,.0186),(.0085,.0452,.0165)): ball('Dot',x,y,z,.0014,'cloth',rz=.0010,seg=8,rings=5)
pipe('Tail',spline([(-.0080,.0050,-.0020),(-.0170,.0060,-.0030),(-.0215,.0150,-.0010),(-.0175,.0220,.0020)],4,False),.0024,'catwhite',n=8)
pack('isle-cat')

# --- chest: body and lid apart, so that it opens. Width 4.4 cm; the hinge is the origin of the lid.
begin('isle-chest')
rbox('Body',0,.0125,0,.0440,.0250,.0300,'wood',.0018,2)
for x in (-.0165,0,.0165): rbox('Band',x,.0125,0,.0044,.0258,.0310,'brass',.0008,1)
for y in (.0012,.0238): rbox('Rim',0,y,0,.0452,.0026,.0312,'brass',.0008,1)
rbox('Inside',0,.0254,0,.0400,.0008,.0258,'wooddark',.0002,1)
for l in paw_loops(0,.0120,.0085,0,1,8): cushion('Paw',l,.0154,.0022,'brass',2)
for s in (-1,1): pipe('Handle',[(s*.0222,.0150,-.0055),(s*.0262,.0128,0),(s*.0222,.0150,.0055)],.0012,'brass',n=6)
pack('isle-chest')
begin('isle-lid')
ring=[(.0,0),(.0300,0),(.0300,.0030),(.0270,.0100),(.0205,.0148),(.0150,.0160),(.0095,.0148),(.0030,.0100),(.0,.0030)]
profile('Lid',ring,-.0220,.0220,'wood',.0010,1)
for x in (-.0165,0,.0165): profile('Lid band',[(z+(z-.015)*.045,y*1.05) for z,y in ring],x-.0022,x+.0022,'brass',.0004,1)
rbox('Lid rim',0,.0014,.0150,.0452,.0028,.0312,'brass',.0008,1); cushion('Lock',spline([(-.0038,-.0040),(.0038,-.0040),(.0038,.0040),(-.0038,.0040)],2),.0300,.0030,'brass',2); ball('Keyhole',0,0,.0332,.0011,'ink',.0016,.0006,8,6)
pack('isle-lid')
# --- what lies in it
begin('isle-gold')
for i in range(46):
    a=i*2.39996; r=.0165*sqrt(i/46); x,z=r*1.10*cos(a),r*.66*sin(a); h=.0270+.0085*(1-(r/.0165)**2)
    with at(x,h,z,.35*sin(i*1.7),i,.35*cos(i*2.3)): lathe('Coin',[(.0040,0),(.0044,.0004),(.0044,.0009),(.0040,.0013),(0,.0013)],'brass',12)
for x,z,m in ((-.0095,.0070,'crabred'),(.0085,.0075,'windblue'),(.0010,.0090,'leaflight')): ball('Jewel',x,.0325,z,.0032,m,.0032,.0032,8,5)
pack('isle-gold')
save('treasure-islands')
