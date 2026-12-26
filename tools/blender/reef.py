"""The coral sea: twelve animals that are seen while diving and eleven things that grow or sit on the
reef. Fish are one unit long with the nose to the left, like the ones an angler lands (fishing.py), but
light enough for a whole shoal. Coral stands on y=0 and is about one unit wide. Run:
blender -b --factory-startup --python-exit-code 1 --python tools/blender/reef.py"""
from pathlib import Path
import random
exec((Path(__file__).parent/'fishing.py').read_text(encoding='utf-8').split('# --- マイワシ')[0])
random.seed(11)
finishes.update({
    'clown': ('ff7a1e',0,.36,0), 'clownwhite': ('fffaf0',0,.36,0), 'ink': ('17161c',0,.4,0),
    'aqua': ('7fe0d4',.1,.32,0), 'aquapale': ('c9f7ea',.1,.32,0), 'aquadeep': ('43b9c4',.1,.32,0),
    'fusiblue': ('2f8fd8',.3,.28,0), 'fusipale': ('bfe3f2',.35,.28,0), 'fusiline': ('ffd84a',.1,.32,0), 'fusired': ('d8473c',0,.4,0),
    'tang': ('1e55e0',.1,.3,0), 'tangink': ('12143a',0,.36,0), 'tangtail': ('ffd21f',0,.36,0),
    'idolwhite': ('fff8dc',0,.36,0), 'idolsun': ('ffd84c',0,.36,0),
    'snap': ('ffcf2e',.05,.34,0), 'snapblue': ('5fb4ef',.1,.32,0), 'snapbelly': ('fff0d6',.05,.36,0),
    'devil': ('1c6bff',.1,.28,.12), 'devilpale': ('46b2ff',.1,.28,.1), 'antho': ('ff7d3c',0,.36,0), 'anthorose': ('ff6f9c',0,.36,0), 'antholilac': ('d58bff',0,.36,0),
    'parrot': ('2fb8a6',.1,.32,0), 'parrotblue': ('2f86cf',.1,.32,0), 'parrotrose': ('f28fa4',0,.36,0), 'beak': ('f4ead0',0,.3,0),
    'eel': ('c9a14c',0,.45,0), 'eeldk': ('6e4c22',0,.48,0), 'gum': ('ffd9c9',0,.4,0),
    'shella': ('5d6a34',.05,.34,0), 'shellb': ('7c7a3c',.05,.34,0), 'shellc': ('42522c',.05,.34,0), 'shellline': ('cdbf82',0,.45,0), 'skin': ('4e5b3c',0,.5,0), 'skinline': ('d8cf98',0,.5,0), 'plastron': ('f4e8b8',0,.45,0),
    'mantatop': ('1f2836',0,.42,0), 'mantagrey': ('48566a',0,.42,0), 'mantawhite': ('f3f6f7',0,.42,0),
    'rock': ('8d7a63',0,.8,0), 'rockshade': ('5c5347',0,.85,0), 'pinkcrust': ('c98294',0,.75,0), 'weed': ('6f7f45',0,.8,0), 'sandrock': ('b7a583',0,.8,0),
    'stag': ('d3bd98',0,.6,0), 'stagtip': ('fff8ea',0,.5,0), 'table': ('bfa983',0,.65,0), 'tableedge': ('eadfc2',0,.6,0),
    'brain': ('a9b45c',0,.6,0), 'braindk': ('6c7a34',0,.7,0), 'leather': ('d9c49a',0,.65,0), 'leatherdot': ('fff3d0',0,.6,0), 'stalk': ('c9b28a',0,.7,0),
    'gorgon': ('e6e0dc',0,.6,0), 'anecol': ('b06fc0',0,.5,0), 'anearm': ('b8c98a',0,.4,0), 'anetip': ('e9b8f0',0,.35,.05),
    'clamshell': ('e8dcc0',0,.6,0), 'clamfold': ('bda67e',0,.65,0), 'mantle': ('1f63d8',.1,.25,.08), 'mantlespot': ('45e0c8',.1,.25,.12), 'siphon': ('0c1a44',0,.4,0),
    'bluestar': ('2f6fe0',0,.5,0), 'bluestardk': ('1f4db0',0,.5,0), 'spine': ('1a1620',.1,.35,0), 'urchinring': ('4fb7ff',0,.3,.4),
    'gardeneel': ('f4efdf',0,.45,0), 'gardendot': ('2a2622',0,.45,0),
})


# A thinner one for the far side of a shoal or a reef.
lows = {**{'sea-'+n: .27 for n in ('clown','chromis','fusilier','tang','idol','snapper','damsel','anthias','parrot')}, 'reef-head-a': .26, 'reef-head-b': .26, 'reef-staghorn': .3, 'reef-table': .2, 'reef-brain': .2, 'reef-leather': .24, 'reef-fan': .4, 'reef-anemone': .24, 'reef-eel': .3}
full = pack
def pack(name, keep=1):
    full(name, keep)
    if name in lows: full(name+'-low', keep*lows[name])


def thin(points, mat, d=.010, n=2, z=0):
    plate('Fin', [[(x-.5,y) for x,y in spline(points, n)]], d, mat, 0, 1, z-d/2)

def side(surface, x, y, points, mat, open_=.6, d=.007):
    z = surface(x, y)
    for s in (-1,1):
        with at(x-.5, y, s*(z-.004), 0, -s*open_): plate('Side fin', [spline(points,2)], d, mat, 0, 1, -d/2)

def look(surface, x, y, r, iris='gold'):
    z = surface(x, y)
    for s in (-1,1):
        ball('Eye', x-.5, y, s*(z-r*.35), r, iris, seg=12, rings=7, rz=r*.62); ball('Pupil', x-.5, y, s*(z-r*.05), r*.62, 'pupil', seg=10, rings=6, rz=r*.44)
        ball('Spark', x-.5-r*.22, y+r*.26, s*(z+r*.31), r*.17, 'spark', seg=5, rings=3)

def tones(o, names, choose):
    """Give every face of a finished part its own finish."""
    o.data.materials.clear()
    for name in names: o.data.materials.append(material(name))
    for p in o.data.polygons: p.material_index = choose(p)
    return o

place = lambda t, end: end*t**.88          # along the body, from the nose
bend_ = lambda u: .020*(1-u*u)
near = lambda a, b, w: abs(a-b) < w

def merged(edges, base, gap):
    """The edges of the pattern, and whatever of the even spacing does not crowd them."""
    return sorted(set(edges)|{b for b in base if all(abs(b-e) > gap for e in edges)})

def coated(stations, end, xs, us, mats, paint, n=16, warp=None):
    """A body whose rings lie exactly on the edges of its pattern. xs: places along it, us: heights
    (1 the back, -1 the belly) where the colour changes; warp(x,u) leans a ring."""
    s = spline(stations, 12, False)
    def ring(x):
        k = next((i for i in range(len(s)-1) if s[i+1][0] >= x), len(s)-2); q = max(0,min(1,(x-s[k][0])/max(1e-6,s[k+1][0]-s[k][0])))
        return [s[k][c]+(s[k+1][c]-s[k][c])*q for c in (1,2,3)]
    X = merged([0,end]+list(xs), [end*(i/n)**1.25 if i < n*.4 else end*(.4**1.25+(1-.4**1.25)*(i/n-.4)/.6) for i in range(n+1)], end/n*.45)
    U = merged(us, [.93,.76,.52,.26,0,-.26,-.52,-.76,-.93], .09)[::-1]
    row = [(1,1)]+[(u,1) for u in U]+[(-1,1)]+[(u,-1) for u in U[::-1]]; m = len(row); v, f, tag = [], [], []
    lean = lambda x, u: warp(x,u)*min(1,x*12)*min(1,(end-x)*12) if warp else 0
    for x in X:
        y, h, w = ring(x); v += [(x+lean(x,u)-.5, y+max(.002,h)*u, side*max(.002,w)*sqrt(max(0,1-u*u))) for u, side in row]
    for j in range(len(X)-1):
        for i in range(m):
            f.append((j*m+i,j*m+(i+1)%m,(j+1)*m+(i+1)%m,(j+1)*m+i)); a, b = row[i], row[(i+1)%m]; tag.append(((X[j]+X[j+1])/2,(a[0]+b[0])/2,1 if i < m/2 else -1))
    f += [tuple(range(m)), tuple(range((len(X)-1)*m,len(X)*m))]; tag += [(0,0,1),(end,0,1)]
    me = bpy.data.meshes.new('Body'); me.from_pydata(v, [], f)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = finish(me, 'Body', None, 2.6)
    for name in mats: o.data.materials.append(material(name))
    for p in o.data.polygons: p.material_index = paint(*tag[p.index])
    def surface(x, y):
        mid, h, w = ring(x); q = max(-1, min(1, (y-mid)/max(1e-6,h))); return w*sqrt(max(0,1-q*q))
    return surface

def patch(surface, loop, mat, lift=.0022, rings=4, n=4, middle=None):
    """A clean-edged marking that lies on both flanks."""
    q = spline(loop, n); k = len(q); cx, cy = middle or (sum(a for a,_ in q)/k, sum(b for _,b in q)/k)
    for s in (-1,1):
        v = [(cx-.5,cy,s*(surface(cx,cy)+lift))]; f = []
        for r in range(1,rings+1):
            c = r/rings; v += [(cx+(a-cx)*c-.5, cy+(b-cy)*c, s*(surface(cx+(a-cx)*c,cy+(b-cy)*c)+lift)) for a,b in q]
        f += [(0,1+i,1+(i+1)%k) for i in range(k)]
        for r in range(rings-1): f += [(1+r*k+i,1+r*k+(i+1)%k,1+(r+1)*k+(i+1)%k,1+(r+1)*k+i) for i in range(k)]
        if s < 0: f = [q[::-1] for q in f]
        me = bpy.data.meshes.new('Marking'); me.from_pydata(v, [], f); finish(me, 'Marking', mat, 3)

def dots(list_, mat, n=7, lift=.003):
    """Flat round spots: (centre, normal, radius, stretch)."""
    v, f = [], []
    for c, d, r, *more in list_:
        c, d = Vector(c), Vector(d).normalized(); a = d.orthogonal().normalized(); b = d.cross(a); k = len(v); v.append(c+d*lift*1.3)
        v += [c+d*lift+r*(cos(i*tau/n)*a*(more[0] if more else 1)+sin(i*tau/n)*b) for i in range(n)]; f += [(k,k+1+i,k+1+(i+1)%n) for i in range(n)]
    me = bpy.data.meshes.new('Spots'); me.from_pydata(v, [], f); finish(me, 'Spots', mat, 3)

def along(P, R, count, skip=0, seed=0):
    """Places on a tube, spread evenly: point, outward direction."""
    out = []; k = len(P)
    for i in range(count):
        t = (i+.5)/count*(k-1-skip)+skip; j = min(k-2,int(t)); a, b = Vector(P[j]), Vector(P[j+1]); q = (b-a).normalized(); up = Vector((0,0,1)); up = (up-q*up.dot(q)).normalized(); s = q.cross(up); w = i*2.4+seed; d = cos(w)*up+sin(w)*s; out.append((a.lerp(b,t-j)+d*(R[j]+(R[j+1]-R[j])*(t-j)), d))
    return out

# =========================== fish
# --- カクレクマノミ: three white bands with a dark rim
begin('sea-clown')
bands = ((.225,.040),(.475,.050),(.765,.028)); rimw = .016
def coat(x,u,s):
    for c, w in bands:
        if near(x,c,w): return 1
        if near(x,c,w+rimw): return 2
    return 0
S = coated([(0,-.004,.022,.020),(.06,0,.082,.056),(.18,.004,.148,.082),(.38,.004,.180,.086),(.60,0,.138,.062),(.74,0,.084,.034),(.84,0,.062,.016)], .84,
    [c+k for c,w in bands for k in (-w-rimw,-w,w,w+rimw)], [], ['clown','clownwhite','ink'], coat, 18, lambda x,u: -.040*(1-u*u)*max(0,1-abs(x-.475)/.16)-.018*(1-u*u)*max(0,1-abs(x-.225)/.12))
for grow, mat, d in ((.016,'ink',.007),(0,'clown',.013)):
    g = grow
    thin([(.24-g,.140),(.30-g,.215+g),(.42,.222+g),(.50,.190+g*.6),(.60,.222+g),(.70+g,.172+g),(.735+g*.5,.075),(.50,.12)],mat,d,3); thin([(.52-g,-.130),(.58,-.205-g),(.69+g,-.168-g),(.735+g*.5,-.070),(.62,-.09)],mat,d,3)
    thin([(.81,.058),(.90,.105+g),(.975+g,.080+g),(.99+g,0),(.975+g,-.080-g),(.90,-.105-g),(.81,-.058)],mat,d,3)
for g, mat, o in ((.012,'ink',.007),(0,'clown',.013)): side(S,.31,-.030,[(0,.022+g),(.07,.060+g),(.135+g,.040+g),(.140+g,-.026-g),(.07,-.056-g),(0,-.022-g)],mat,.75,o)
look(S,.115,.040,.028,'clownwhite'); face(S,[(0,-.012),(.028,-.024)]); pack('sea-clown')
# --- デバスズメダイ
begin('sea-chromis')
S = coated([(0,.004,.016,.012),(.07,.004,.074,.040),(.20,.006,.142,.060),(.38,.006,.172,.062),(.58,.002,.124,.044),(.72,0,.060,.022),(.80,0,.040,.011)], .80, [], [.62,-.42], ['aqua','aquapale','aquadeep'], lambda x,u,s: 2 if u>.62 else 1 if u<-.42 else 0, 13)
thin([(.80,.036),(.88,.090),(1.0,.165),(.93,.060),(.895,0),(.93,-.060),(1.0,-.165),(.88,-.090),(.80,-.036)],'aquadeep',.010,3); thin([(.26,.140),(.34,.212),(.52,.196),(.70,.130),(.68,.040),(.46,.12)],'aquapale'); thin([(.46,-.138),(.54,-.205),(.70,-.128),(.68,-.040)],'aquapale')
patch(S,[(.055,.040),(.085,.062),(.115,.040),(.085,.012)],'aquadeep',.0018,2,3)
side(S,.25,-.010,[(0,.016),(.09,.030),(.10,-.010),(0,-.016)],'aquapale'); look(S,.095,.032,.028); face(S,[(0,.0),(.02,-.008)],[(.175,.075),(.200,.0),(.170,-.07)],'aquadeep'); pack('sea-chromis')
# --- グルクン（タカサゴ）
begin('sea-fusilier')
S = coated(slim(.098,.056,.36), .82, [.09], [.50,.34,.06,-.08,-.24], ['fusipale','fusiblue','fusiline'], lambda x,u,s: 2 if x>.09 and (.34<u<.50 or -.08<u<.06) else 1 if u>-.24 else 0, 14)
thin([(.79,.024),(.86,.056),(.985,.140),(.92,.040),(.885,0),(.92,-.040),(.985,-.140),(.86,-.056),(.79,-.024)],'fusiblue',.010,3)
for u in (1,-1): thin([(.925,u*.088),(.985,u*.146),(1.0,u*.150),(.955,u*.080)],'fusired',.013,1)
thin([(.28,.082),(.33,.140),(.46,.112),(.70,.062),(.70,.030),(.46,.07)],'fusiblue'); thin([(.54,-.070),(.58,-.112),(.72,-.054),(.72,-.028)],'fusipale'); side(S,.21,-.012,[(0,.012),(.10,.014),(.11,-.006),(0,-.012)],'fusipale'); look(S,.080,.018,.027); face(S,[(0,-.004),(.03,-.016)],[(.150,.055),(.178,.0),(.150,-.055)]); pack('sea-fusilier')
# --- ナンヨウハギ: the black palette on its flank, with a blue island in it
begin('sea-tang')
S = coated([(0,-.012,.016,.012),(.05,-.010,.066,.030),(.16,.002,.165,.046),(.36,.004,.225,.052),(.56,.002,.185,.040),(.71,0,.082,.022),(.82,0,.038,.011)], .82, [], [], ['tang'], lambda x,u,s: 0, 15)
patch(S,[(.095,.075),(.150,.140),(.260,.196),(.400,.206),(.540,.168),(.680,.080),(.805,.024),(.805,-.022),(.690,-.040),(.580,-.030),(.500,-.062),(.400,-.080),(.290,-.060),(.225,.0),(.170,.045)],'tangink',.0022,5,3,(.40,.070))
patch(S,[(.255,.060),(.320,.112),(.440,.118),(.540,.082),(.575,.045),(.500,.0),(.400,-.030),(.300,-.012)],'tang',.0085,5,4)
thin([(.80,.036),(.87,.092),(.985,.142),(.945,0),(.985,-.142),(.87,-.092),(.80,-.036)],'tangink',.007,3); thin([(.815,.018),(.90,.070),(.965,.096),(.930,0),(.965,-.096),(.90,-.070),(.815,-.018)],'tangtail',.013,3)
for g, mat, d in ((.010,'tangink',.006),(0,'tang',.012)): thin([(.16,.135),(.24,.232+g),(.42,.276+g),(.62,.236+g),(.745+g,.118+g),(.735,.030),(.45,.18)],mat,d,3); thin([(.34,-.190),(.44,-.262-g),(.62,-.228-g),(.745+g,-.112-g),(.735,-.030),(.52,-.17)],mat,d,3)
side(S,.27,-.030,[(0,.020),(.08,.042),(.12,.010),(.08,-.028),(0,-.018)],'tangtail',.7); look(S,.120,.070,.026); face(S,[(0,-.014),(.020,-.022)]); pack('sea-tang')
# --- ツノダシ
begin('sea-idol')
def coat(x,u,s):
    if x < .030 or .178 < x < .285 or .520 < x < .665: return 2
    if .070 < x < .125 and u > -.1 or x > .400: return 1
    return 0
S = coated([(0,-.050,.014,.012),(.06,-.046,.026,.020),(.12,-.026,.070,.032),(.20,.004,.190,.044),(.36,.012,.272,.052),(.52,.006,.222,.040),(.65,0,.110,.022),(.76,0,.040,.011)], .76, [.030,.070,.125,.178,.285,.400,.520,.665], [-.1], ['idolwhite','idolsun','ink'], coat, 15, lambda x,u: .030*u*min(1,x*3) if x < .5 else .02*(1-u*u))
thin([(.28,.250),(.31,.400),(.42,.560),(.62,.660),(.86,.690),(1.02,.670),(.86,.660),(.66,.600),(.52,.460),(.47,.330),(.60,.290),(.70,.200),(.69,.050),(.45,.22)],'idolwhite',.009,3)
thin([(.36,-.235),(.46,-.350),(.58,-.330),(.70,-.190),(.69,-.050),(.50,-.20)],'idolsun',.010,3); thin([(.545,.200),(.565,.300),(.63,.265),(.70,.200),(.69,.050),(.62,.120)],'ink',.013,3); thin([(.545,-.190),(.560,-.338),(.63,-.285),(.70,-.190),(.69,-.050),(.62,-.110)],'ink',.013,3)
thin([(.75,.038),(.82,.085),(.90,.120),(.885,0),(.90,-.120),(.82,-.085),(.75,-.038)],'ink',.010,3); thin([(.880,.100),(.90,.128),(.915,.120),(.900,0),(.915,-.120),(.90,-.128),(.880,-.100),(.888,0)],'idolwhite',.013)
for s in (-1,1): pipe('Horn',[(-.305,.150,s*.024),(-.335,.185,s*.030)],[.010,.002],'ink',n=5)
side(S,.30,-.040,[(0,.016),(.07,.028),(.09,0),(.06,-.024),(0,-.016)],'idolwhite',.6); look(S,.195,.078,.022,'idolwhite'); face(S,[(0,-.052),(.02,-.056)]); pack('sea-idol')
# --- ヨスジフエダイ: four pale blue lines with a dark edge
begin('sea-snapper')
lines = (.70,.36,.02,-.32); lw = .075
S = coated([(0,-.018,.018,.014),(.06,-.010,.066,.036),(.18,.004,.128,.056),(.35,.006,.146,.058),(.56,.002,.104,.042),(.71,0,.052,.022),(.81,0,.036,.011)], .81, [.075,.74], [c+k for c in lines for k in (-lw,lw)]+[-.62], ['snap','snapblue','snapbelly'], lambda x,u,s: 2 if u<-.62 else 1 if .075<x<.74 and any(near(u,c,lw) for c in lines) else 0, 13)
thin([(.79,.034),(.87,.078),(.985,.120),(.945,0),(.985,-.120),(.87,-.078),(.79,-.034)],'snap',.010,3); thin([(.24,.118),(.29,.205),(.42,.196),(.56,.150),(.66,.140),(.73,.085),(.71,.030),(.45,.11)],'snap',.010,3); thin([(.52,-.096),(.57,-.160),(.68,-.122),(.71,-.032)],'snap')
side(S,.24,-.030,[(0,.016),(.12,.024),(.15,-.004),(.06,-.026),(0,-.016)],'snap'); look(S,.115,.034,.027); face(S,[(0,-.016),(.045,-.036)],[(.20,.075),(.235,.0),(.20,-.08)],'snap'); pack('sea-snapper')
# --- ルリスズメダイ
begin('sea-damsel')
S = coated([(0,0,.016,.013),(.07,0,.066,.040),(.20,.002,.120,.058),(.40,.002,.142,.058),(.60,0,.104,.042),(.73,0,.056,.022),(.81,0,.044,.012)], .81, [.11], [.10,-.06,-.45], ['devil','devilpale','ink'], lambda x,u,s: 2 if -.06<u<.10 and x<.11 else 1 if u<-.45 else 0, 12)
thin([(.80,.042),(.88,.080),(.975,.088),(.955,0),(.975,-.088),(.88,-.080),(.80,-.042)],'devilpale',.010,3); thin([(.24,.110),(.31,.180),(.52,.176),(.70,.128),(.70,.040),(.45,.11)],'devil'); thin([(.48,-.114),(.55,-.176),(.70,-.122),(.70,-.040)],'devil')
flank = lambda x,y: (x-.5,y,S(x,y))
dots([((x-.5,y,s*S(x,y)),(0,y*2,s),.0085) for s in (-1,1) for i in range(6) for j in range(3) for x,y in ((.27+.07*i+.035*(j%2),(.070-.045*j)*(1-.09*i)),)],'devilpale',5)
side(S,.25,-.014,[(0,.016),(.08,.028),(.09,-.010),(0,-.016)],'devilpale'); look(S,.100,.026,.025); face(S,[(0,-.004),(.02,-.010)]); pack('sea-damsel')
# --- キンギョハナダイ
begin('sea-anthias')
S = coated([(0,0,.016,.013),(.07,0,.068,.040),(.19,.004,.122,.056),(.38,.004,.138,.056),(.58,0,.092,.040),(.71,0,.046,.020),(.79,0,.034,.011)], .79, [], [-.34], ['antho','anthorose'], lambda x,u,s: 1 if u<-.34 else 0, 13)
patch(S,[(.095,.010),(.16,.004),(.235,-.024),(.240,-.040),(.16,-.018),(.095,-.004)],'antholilac',.002,2,3)
thin([(.78,.032),(.85,.080),(1.0,.170),(1.04,.176),(.93,.066),(.885,0),(.93,-.066),(1.04,-.176),(1.0,-.170),(.85,-.080),(.78,-.032)],'antho',.010,3); thin([(.22,.112),(.27,.270),(.295,.262),(.31,.182),(.50,.178),(.68,.126),(.67,.035),(.44,.10)],'antholilac'); thin([(.48,-.100),(.56,-.180),(.70,-.116),(.67,-.035)],'anthorose')
side(S,.24,-.016,[(0,.014),(.11,.026),(.13,-.008),(0,-.016)],'anthorose'); look(S,.095,.026,.026,'antholilac'); face(S,[(0,-.002),(.028,-.016)]); pack('sea-anthias')
# --- イラブチャー（ブダイのなかま）: every scale edged in rose
begin('sea-parrot')
S = coated([(0,-.020,.034,.026),(.05,-.010,.085,.048),(.16,.004,.142,.066),(.36,.006,.160,.068),(.58,.002,.126,.052),(.73,0,.076,.028),(.83,0,.062,.014)], .83, [.235], [.62,-.72], ['parrot','parrotblue','parrotrose'], lambda x,u,s: 1 if u>.62 else 2 if u<-.72 else 0, 16)
ball('Beak',-.492,-.022,0,.026,'beak',.034,.026,12,8)
for s in (-1,1):
    for q, w in (([(.012,-.010),(.07,.014),(.14,.022),(.215,.010)],.0055),([(.020,-.046),(.08,-.044),(.15,-.036),(.215,-.046)],.0055),([(.215,.125),(.245,.060),(.250,-.030),(.225,-.110)],.0070)): pipe('Line',[(a-.5,b,s*S(a,b)) for a,b in spline(q,5,False)],w,'parrotrose',n=5)
for i in range(9):
    for j in range(5):
        x = .315+.054*i; y = (.092-.044*j-.022*(i%2))*(1-.055*i); r = .020*(1-.035*i)
        for s in (-1,1):
            q = [(x+r*sin(a)*.75,y+r*cos(a)) for a in (pi*k/6 for k in range(7))]; pipe('Scale',[(a-.5,b,s*(S(a,b)+.0008)) for a,b in q],.0030,'parrotrose' if (i+j)%3 else 'parrotblue',n=4,caps=False)
thin([(.81,.060),(.89,.090),(.995,.130),(.960,0),(.995,-.130),(.89,-.090),(.81,-.060)],'parrotblue',.010,3); thin([(.840,.030),(.90,.058),(.955,.070),(.935,0),(.955,-.070),(.90,-.058),(.840,-.030)],'parrotrose',.014,3)
thin([(.22,.140),(.27,.205),(.50,.200),(.72,.150),(.75,.060),(.48,.13)],'parrotblue',.010,3); thin([(.24,.140),(.28,.182),(.50,.176),(.71,.126),(.74,.060),(.48,.13)],'parrotrose',.014,3); thin([(.48,-.120),(.53,-.182),(.70,-.142),(.75,-.060)],'parrotblue')
side(S,.27,-.010,[(0,.020),(.08,.046),(.15,.034),(.13,-.014),(0,-.020)],'parrotblue',.8); look(S,.140,.056,.022,'parrotrose'); pack('sea-parrot',.6)
# --- ウツボ: neck and head out of a hole, mouth ajar. Looks to -x
begin('sea-moray')
P = spline([(.10,-.22,0),(.09,.02,.01),(.05,.21,.02),(-.045,.325,.012),(-.165,.352,.002),(-.235,.350,0)],6,False); k=len(P); R=[.082+.016*sin(pi*i/(k-1)) if i < k-8 else .082-.0045*(i-k+8) for i in range(k)]
pipe('Body',P,R,'eel',n=16)
with at(-.225,.366,0,0,0,.06): ball('Upper jaw',-.085,.010,0,.150,'eel',.046,.050,20,12)
with at(-.225,.330,0,0,0,.30): ball('Lower jaw',-.070,-.012,0,.125,'eel',.027,.043,20,10)
with at(-.225,.345,0,0,0,.16): ball('Mouth inside',-.075,.0,0,.112,'gum',.022,.038,16,8)
for i in range(6):
    for s in (-1,1): pipe('Tooth',[(-.300-.018*i,.352,s*(.036-.004*i)),(-.302-.018*i,.332,s*(.035-.004*i))],[.005,.0008],'clownwhite',n=4)
dots([(c,d,.014+.008*((i*7)%5)/5,1.2) for i,(c,d) in enumerate(along(P,R,92,0,1))],'eeldk',7,.0035); dots([(c,d,.008,1) for c,d in along(P,R,70,0,2.3)],'fusiline',5,.0042)
for s in (-1,1):
    ball('Eye',-.300,.412,s*.036,.019,'gold',rz=.013,seg=12,rings=7); ball('Pupil',-.302,.413,s*.045,.0105,'pupil',rz=.008,seg=10,rings=6); ball('Spark',-.307,.418,s*.052,.003,'spark',seg=5,rings=3); pipe('Nostril',[(-.366,.396,s*.018),(-.384,.424,s*.024)],[.006,.004],'fusiline',n=5)
crest = P[9:-3]; q = [Vector(p) for p in crest]
plate('Crest',[[(p.x+.045,p.y+.030) for p in q]+[(p.x+.075-.05*i/len(q),p.y+.075+.055*i/len(q)) for i,p in list(enumerate(q))[::-1]]],.014,'eeldk',0,1,.004); pack('sea-moray',.7)
# --- アオウミガメ: carapace .27 to each side, front flippers to .78
begin('sea-turtle')
S = coated([(.12,.030,.012,.050),(.16,.036,.050,.150),(.28,.046,.098,.240),(.46,.050,.120,.272),(.64,.044,.100,.236),(.80,.030,.058,.140),(.90,.022,.012,.040)], .90, [.12], [-.10], ['shellline','plastron'], lambda x,u,s: 1 if u<-.10 else 0, 18)
outline_ = spline([(.12,.030,.012,.050),(.16,.036,.050,.150),(.28,.046,.098,.240),(.46,.050,.120,.272),(.64,.044,.100,.236),(.80,.030,.058,.140),(.90,.022,.012,.040)],12,False)
def dome(x, z):
    i = min(range(len(outline_)),key=lambda i: abs(outline_[i][0]-x)); _,y,h,w = outline_[i]; return y+h*sqrt(max(0,1-min(1,(z/w)**2)))
def scute(loop, seed):
    cx, cz = sum(a for a,_ in loop)/len(loop), sum(b for _,b in loop)/len(loop)
    q = []
    for i in range(len(loop)):
        a, b = loop[i], loop[(i+1)%len(loop)]; q += [(a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t) for t in (0,1/3,2/3)]
    k = len(q)
    def layer(c0, lift, mat, wave=0):
        v = [(cx-.5,dome(cx,cz)+lift+.004,cz)]; f = []
        for r in (.5,1):
            for i,(a,b) in enumerate(q): c = c0*r*(1-wave*(i%2)); x, z = cx+(a-cx)*c, cz+(b-cz)*c; v.append((x-.5,dome(x,z)+lift,z))
        f += [(0,1+i,1+(i+1)%k) for i in range(k)]+[(1+i,1+(i+1)%k,1+k+(i+1)%k,1+k+i) for i in range(k)]
        mesh('Scute',v,f,mat,3)
    layer(.93,.0030,'shellc'); layer(.80,.0052,'shella',.30); layer(.46,.0072,'shellb',.42)
rows_ = [.155,.275,.410,.555,.700,.840]
for i in range(5):
    a, b = rows_[i], rows_[i+1]; m = (a+b)/2; w = (.062,.082,.086,.076,.054)[i]; e = w*.62
    scute([(a,-e),(a,e),(m,w),(b,e*(.9 if i<4 else .5)),(b,-e*(.9 if i<4 else .5)),(m,-w)],i)
for s in (-1,1):
    for i in range(4):
        a, b = rows_[i]+.060, rows_[i+1]+.066; A, B = (.140,.208,.224,.196,.118)[i], (.208,.224,.196,.118)[i]; ia, ib = (.080,.092,.090,.074)[i], (.092,.090,.074,.052)[i]
        scute([(a,s*ia),((a+b)/2,s*(ia+ib)/2*.80),(b,s*ib),(b+.004,s*B),((a+b)/2,s*(A+B)/2*1.03),(a,s*A)],i+7)
    for i in range(10):
        x = .185+.068*i; w = min(outline_,key=lambda o: abs(o[0]-x)); z = w[3]*.955; dots([((x-.5,dome(x,z*.985)+.002,s*z*.985),(0,.7,s*.7),.019,.8)],'shellc',6,.0015)
ball('Neck',-.395,.030,0,.095,'skin',.060,.070,14,8); ball('Head',-.505,.050,0,.098,'skin',.070,.070,20,13); ball('Throat',-.500,.030,0,.092,'plastron',.056,.062,16,9)
def on(x, y, z): d = Vector((x/.098,y/.070,z/.070)).normalized(); return (-.505+d.x*.098,.050+d.y*.070,d.z*.070), (d.x/.098,d.y/.070,d.z/.070)
for ring_, spots in (('skinline',1.0),('shellc',.74)): dots([(*on(*c),r*spots,1) for c,r in [((-.05,.06,0),.024),((.0,.07,.018),.022),((.0,.07,-.018),.022),((.045,.065,0),.022)]+[((x,y,s*z),r) for s in (-1,1) for x,y,z,r in ((-.02,.045,.045,.018),(.03,.045,.050,.019),(.065,.03,.05,.018),(.02,.012,.065,.019),(.062,-.004,.06,.018),(-.01,-.012,.068,.016))]],ring_,6,.002 if ring_=='skinline' else .0035)
for s in (-1,1):
    ball('Eye',-.550,.066,s*.054,.021,'ink',rz=.013,seg=12,rings=7); ball('Iris',-.551,.066,s*.058,.0165,'gold',rz=.011,seg=12,rings=7); ball('Pupil',-.552,.066,s*.063,.011,'pupil',rz=.008,seg=10,rings=6); ball('Spark',-.557,.072,s*.069,.0035,'spark',seg=5,rings=3)
    pipe('Mouth',[(-.600,.028,s*.012),(-.565,.024,s*.050),(-.515,.032,s*.068)],.004,'mouth',n=5)
    def paddle(name, pts, y, spots):
        q = spline(pts,4); cx = sum(a for a,_ in q)/len(q); cz = sum(b for _,b in q)/len(q); k = len(q)
        for mat, c, th in (('skinline',1,.007),('skin',.90,.013)):
            v = [(cx,y+th*1.3,s*cz),(cx,y-th*1.3,s*cz)]; v += [(cx+(a-cx)*c,y+th*.35*e,s*(cz+(b-cz)*(c+.05*(c<1)))) for e in (1,-1) for a,b in q]
            f = [(0,2+i,2+(i+1)%k) for i in range(k)]+[(1,2+k+(i+1)%k,2+k+i) for i in range(k)]+[(2+i,2+k+i,2+k+(i+1)%k,2+(i+1)%k) for i in range(k)]; mesh(name,v,f,mat,1.0)
        for mat, g, l in (('skinline',1,.017),('shellc',.72,.0185)): dots([((a,y+w*(l-.004*(abs(a-cx)+abs(b-cz))/.2),s*b),(0,w,0),r*g,1) for a,b,r in spots for w in (-1,1)],mat,6,0)
    paddle('Front flipper',[(-.36,.12),(-.33,.24),(-.36,.40),(-.28,.60),(-.12,.78),(-.10,.72),(-.16,.52),(-.17,.34),(-.20,.20)],.022,[(-.29,.24,.026),(-.23,.27,.022),(-.29,.31,.026),(-.23,.34,.022),(-.30,.385,.026),(-.24,.41,.023),(-.285,.45,.023),(-.22,.48,.021),(-.255,.52,.022),(-.20,.555,.019),(-.225,.59,.018),(-.175,.63,.016)])
    paddle('Hind flipper',[(.26,.10),(.30,.20),(.42,.30),(.50,.30),(.47,.20),(.38,.10)],.012,[(.33,.155,.022),(.375,.195,.021),(.42,.235,.019),(.39,.145,.018),(.445,.20,.016)])
pipe('Tail',[(.36,.015,0),(.47,.006,0)],[.022,.004],'skin',n=6); pack('sea-turtle',.8)
# --- マンタ: one unit from tip to tip
begin('sea-manta')
def wing():
    A, B = 30, 12; v, f, tag = [], [], []
    front = lambda q: -.235+.30*q**1.7-.05*sin(pi*min(1,q*2.2)); rear = lambda q: .150-.17*q+.27*q**2.6+.02*cos(q*pi*3)*(1-q)-.165*q**12
    for a in range(A+1):
        s = -1+2*a/A; q = abs(s); x0, x1 = front(q), max(front(q)+.004, rear(q)); th = .062*(1-q)**1.15+.0022
        for b in range(2*B):
            c = b/B if b <= B else 2-b/B; top = 1 if b < B else -1; c2 = (1-cos(pi*c))/2
            v.append((x0+(x1-x0)*c2, top*th*sin(pi*min(1,c2**.62))*(1 if top > 0 else .75)+.030*q*q, s*.5))
    for a in range(A):
        for b in range(2*B): f.append((a*2*B+b, a*2*B+(b+1)%(2*B), (a+1)*2*B+(b+1)%(2*B), (a+1)*2*B+b))
    return mesh('Body', v, f, 'mantatop', 2)
front = lambda q: -.235+.30*q**1.7-.05*sin(pi*min(1,q*2.2)); rear = lambda q: .150-.17*q+.27*q**2.6+.02*cos(q*pi*3)*(1-q)-.165*q**12
def skin_at(x, z, top):
    q = min(.995,abs(z)*2); x0, x1 = front(q), max(front(q)+.004,rear(q)); c2 = max(0,min(1,(x-x0)/(x1-x0))); return top*(.062*(1-q)**1.15+.0022)*sin(pi*min(1,c2**.62))*(1 if top > 0 else .75)+.030*q*q
def flash(loop, mat, top, lift=.0045, rings=6):
    q = spline(loop,5); k = len(q); cx, cz = sum(a for a,_ in q)/k, sum(b for _,b in q)/k
    for s in (-1,1):
        v = [(cx,skin_at(cx,cz,top)+top*lift,s*cz)]+[(cx+(a-cx)*c/rings,skin_at(cx+(a-cx)*c/rings,cz+(b-cz)*c/rings,top)+top*lift,s*(cz+(b-cz)*c/rings)) for c in range(1,rings+1) for a,b in q]
        f = [(0,1+i,1+(i+1)%k) for i in range(k)]+[(1+c*k+i,1+c*k+(i+1)%k,1+(c+1)*k+(i+1)%k,1+(c+1)*k+i) for c in range(rings-1) for i in range(k)]
        me = bpy.data.meshes.new('Flash'); me.from_pydata([tuple(p) for p in v],[],[p[::-1] if (s > 0) == (top > 0) else p for p in f]); finish(me,'Flash',mat,3)
wing()
flash([(-.150,.060),(-.175,.110),(-.150,.180),(-.095,.265),(-.070,.262),(-.085,.200),(-.080,.140),(-.105,.085)],'mantawhite',1)
flash([(-.205,.006),(-.190,.120),(-.130,.230),(-.050,.330),(.030,.385),(.050,.340),(.045,.220),(.085,.110),(.120,.006)],'mantawhite',-1)
dots([((x,skin_at(x,z,-1)-.0022,z),(0,-1,0),w,1) for x,z,w in ((.035,.05,.010),(.05,-.035,.012),(.075,.02,.007),(.01,-.085,.009),(-.01,.11,.008),(.06,.085,.007),(.03,-.13,.007))],'mantagrey',6,0)
for s in (-1,1):
    with at(-.212,-.004,s*.088,.15*s,s*.25,-.18): plate('Horn',[spline([(.02,.022),(-.07,.028),(-.125,.010),(-.130,-.014),(-.07,-.020),(.02,-.026)],4)],.014,'mantatop',.004,1,-.007)
    ball('Eye',-.185,.010,s*.118,.015,'mantatop',seg=12,rings=7); ball('Pupil',-.190,.010,s*.130,.008,'pupil',seg=10,rings=6); ball('Spark',-.194,.014,s*.137,.0025,'spark',seg=5,rings=3)
    for i in range(5): pipe('Gill',[(-.110+.032*i,-.043+.002*i,s*(.040+.004*i)),(-.100+.032*i,-.040+.002*i,s*(.088-.004*i))],.0035,'mantagrey',n=4)
rbox('Mouth',-.226,-.006,0,.016,.030,.135,'siphon',.006,1); thin([(.62,.030),(.66,.066),(.70,.030)],'mantatop',.010); pipe('Tail',spline([(.145,.012,0),(.30,.008,0),(.52,-.006,.01)],4,False),[.012-.0012*i for i in range(9)],'mantatop',n=5); pack('sea-manta')


# =========================== the reef
from mathutils import noise as pn
def lump(name, sub, shape, mats, paint):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    for q in bm.verts: q.co = shape(q.co.copy())
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return tones(finish(me, name, None, 3), mats, paint)

def cerebral(x, y, z, r, rows, n):
    """A dark dome with pale winding ridges."""
    ball('Dome',x,y,z,r,'braindk',r*.86,r,n,9)
    for i in range(rows):
        q = (i+.45)/rows*1.42; m = max(8,int(n*1.9*sin(q)+7)); loop = []
        for j in range(m): a = j*tau/m; b = q+.075*sin(a*(3+i%3*2)+i*1.7)*(4/rows)**.5+.05*sin(a*7+i); loop.append((x+r*1.005*sin(b)*sin(a),y+r*.865*cos(b),z+r*1.005*sin(b)*cos(a)))
        pipe('Ridge',loop,r*.36/rows,'brain',True,5)

def head(name, seed, squash):
    begin(name); off = Vector((seed*7.3,seed*2.1,1.7))
    def shape(p):
        d = p.normalized(); k = 1+.20*pn.noise(d*1.7+off)+.11*pn.noise(d*4.1+off); y = max(-.10, abs(p.y)**.62*(1 if p.y > 0 else -1))*k*squash
        r = max(1e-4, sqrt(p.x*p.x+p.z*p.z)); f = (r**.72/r)*k*(1 if y > .06 else 1.04)
        return Vector((p.x*f, y, p.z*f))
    coat = lambda p: 0
    lump('Rock',4,shape,['rock'],coat)
    top = lambda a, d: (d*sin(a), squash*max(0,1-d**2.4)**.6, d*cos(a))
    for i in range(9):
        a, d = i*2.4+seed, .22+.66*random.random(); x, y, z = top(a,d); r = .09+.09*random.random()
        if i%3 == 0: cerebral(x,y-.02,z,r*1.2,5,20)
        elif i%3 == 1:
            for j in range(6): q = j*2.4; pipe('Tube',[(x+.055*sin(q)*sqrt(j),y-.05,z+.055*cos(q)*sqrt(j)),(x+.085*sin(q)*sqrt(j),y+.07+.05*random.random(),z+.085*cos(q)*sqrt(j))],[.030,.036],'pinkcrust' if seed%2 else 'fusiline',n=7)
        else:
            for j in range(9): q = j*2.4; pipe('Twig',[(x,y-.03,z),(x+.15*sin(q),y+.10+.05*random.random(),z+.15*cos(q))],[.024,.010],'stagtip' if j%3==0 else 'stag',n=5)
    pack(name,.5)
head('reef-head-a',1,.98); head('reef-head-b',4,1.02)
# --- エダサンゴ
begin('reef-staghorn')
for i in range(13):
    a = i*2.4; d = .10+.035*i; lean = .20+.055*i; h = .62-.018*i+.10*random.random(); foot = Vector((d*sin(a)*.6,-.03,d*cos(a)*.6)); tip = foot+Vector((lean*sin(a),h,lean*cos(a))); mid = (foot+tip)/2+Vector((.04*sin(a*3),.03,.04*cos(a*3)))
    pipe('Branch',[foot,mid,tip],[.042,.034,.022],'stag',n=6); pipe('Tip',[tip,tip+(tip-mid)*.16],[.022,.010],'stagtip',n=6)
    for j in range(3):
        b = a+2.1*j+i; base = foot.lerp(tip,.38+.17*j); out = base+Vector((.15*sin(b),.17+.05*random.random(),.15*cos(b))); pipe('Twig',[base,out],[.026,.017],'stag',n=5); pipe('Tip',[out,out+(out-base)*.22],[.017,.008],'stagtip',n=5)
pack('reef-staghorn')
# --- テーブルサンゴ
begin('reef-table')
lathe('Stalk',[(.24,-.05),(.15,.08),(.13,.20),(.26,.31)],'rockshade',10,cap=False)
def rim(a, r): return r*(1+.09*sin(a*3+1)+.05*sin(a*7))
v, f = [], []; R = (.16,.45,.74,1.0); n = 30
for s in (1,-1):
    for r in R: v += [(rim(j*tau/n,r)*sin(j*tau/n), (.395+.055*r*r+.02*sin(j*tau/n*5)*r) if s > 0 else .315+.085*r*r+.02*sin(j*tau/n*5)*r, rim(j*tau/n,r)*cos(j*tau/n)) for j in range(n)]
for s in range(2):
    for i in range(3):
        for j in range(n): a = (s*4+i)*n; f.append((a+j,a+(j+1)%n,a+n+(j+1)%n,a+n+j))
f += [(3*n+j,3*n+(j+1)%n,7*n+(j+1)%n,7*n+j) for j in range(n)]+[tuple(range(n)),tuple(range(4*n,5*n))]
mesh('Plate',v,f,'table',1.0)
pipe('Edge',[(rim(j*tau/n,1.0)*sin(j*tau/n),.425+.02*sin(j*tau/n*5),rim(j*tau/n,1.0)*cos(j*tau/n)) for j in range(n)],.030,'tableedge',True,6)
pack('reef-table')
# --- ノウサンゴ
begin('reef-brain')
cerebral(0,.0,0,1,8,26); pack('reef-brain',.65)
# --- ウミキノコ
begin('reef-leather')
for x, z, s in ((0,0,1),(.55,.25,.62),(-.42,.42,.5)):
    n = 26; ring = [(.24,-.04),(.17,.12),(.18,.30),(.42,.40),(.62,.46),(.60,.53),(.38,.55),(.14,.52),(0,.50)]
    o = lathe('Cap',[(r*s,h*s) for r,h in ring],'leather',n,x,0,z,3,False)
    for q in o.data.vertices:
        a = atan2(q.co.x-x, -q.co.y-z); r = sqrt((q.co.x-x)**2+(-q.co.y-z)**2); q.co.z += .10*s*sin(a*6+s*9)*min(1,(r/(.62*s))**3)
    tones(o,['leather','stalk'],lambda p: 1 if p.center.z < .30*s else 0)
    for i in range(int(46*s)): a = i*2.4; r = .56*s*sqrt((i+.5)/(46*s)); y = .52*s+.10*s*sin(a*6+s*9)*(r/(.62*s))**3; pipe('Polyp',[(x+r*sin(a),y-.01,z+r*cos(a)),(x+r*sin(a)*1.05,y+.055*s,z+r*cos(a)*1.05)],[.010*s,.017*s],'leatherdot',n=4)
pack('reef-leather')
# --- ウミウチワ: a flat net across the current
begin('reef-fan')
def grow(p, a, r, l, left):
    q = p+Vector((l*sin(a),l*cos(a),.015*sin(a*9))); pipe('Net',[p,q],[r,r*.8],'gorgon',n=4,caps=False)
    if left:
        for d in ((-.36,.34) if left%2 else (-.30,.08,.42)): grow(q, a+d+.10*(random.random()-.5), r*.76, l*(.80+.10*random.random()), left-1)
for a in (-.55,0,.5): grow(Vector((0,-.04,0)),a,.032,.27,4)
pack('reef-fan')
# --- センジュイソギンチャク
begin('reef-anemone')
lathe('Column',[(.34,-.05),(.40,.06),(.50,.20),(.62,.30),(.56,.36),(.25,.36),(0,.34)],'anecol',20,cap=False)
for i in range(86):
    a = i*2.4; r = .60*sqrt((i+.5)/86); lean = .16+.55*r; h = .40-.22*r+.07*random.random(); p = Vector((r*sin(a),.34,r*cos(a))); q = p+Vector((lean*sin(a+.5)*.5,h*.6,lean*cos(a+.5)*.5)); e = q+Vector((lean*sin(a+.9)*.4,h*.45,lean*cos(a+.9)*.4))
    pipe('Arm',[p,q,e],[.030,.026,.022],'anearm',n=5,caps=False); ball('Tip',*e,.031,'anetip',seg=6,rings=4)
pack('reef-anemone',.5)
# --- シャコガイ: open upwards, a wavy blue mantle between the shells
begin('reef-clam')
W = lambda t: .085*sin(t*pi*4+half)*sin(pi*t)**.5
for s in (-1,1):
    v, f = [], []; A, B = 28, 8
    for a in range(A+1):
        t = a/A; x = (t-.5)*1.5; e = sin(pi*t)**.6
        for b in range(B+1): k = b/B; y = -.05+(.50*e+.10+W(t)*1.1)*k; v.append((x*(.70+.30*k), y, s*((.05+.42*e*sin(k*half)*(1-.18*k*k))+(.10*k*sin(t*pi*4+half)*e))))
    for a in range(A):
        for b in range(B): i = a*(B+1)+b; f.append((i,i+1,i+B+2,i+B+1))
    o = mesh('Shell',v,f,'clamshell',1.2); [pipe('Fold',[Vector(v[a*(B+1)+b])+Vector((0,0,s*.004)) for a in range(1,A)],.014,'clamfold',n=4,caps=False) for b in (2,4,6)]
    v, f = [], []
    for a in range(A+1):
        t = a/A; x = (t-.5)*1.42; e = sin(pi*t)**.6; y = .05+.50*e+W(t)*1.1
        for b, (dz, dy) in enumerate(((.02,-.10),(.16*e,-.045),(.30*e,.0),(.42*e+.03,.045),(.46*e+.05,.01))): v.append((x, y+dy, s*(dz+.10*sin(t*pi*4+half)*e*b/4)))
    for a in range(A):
        for b in range(4): i = a*5+b; f.append((i,i+1,i+6,i+5))
    mesh('Mantle',v,f,'mantle',3); dots([((Vector(v[i])+Vector(v[i+1]))/2,((0,1,-s*.55)),.020-.004*(i%3),1.3) for i in range(6,len(v)-6) if i%5 in (1,2,3)],'mantlespot',6,.009)
rbox('Dark',0,.22,0,1.05,.30,.10,'siphon',.04,2); pack('reef-clam',.6)
# --- アオヒトデ
begin('reef-star')
for i in range(5):
    a = i*tau/5+.2; b = a+.16*(1 if i%2 else -1); p = spline([(0,.09,0),(.42*sin(a),.09,.42*cos(a)),(.78*sin(b),.075,.78*cos(b)),(1.0*sin(b*1.02),.06,1.0*cos(b*1.02))],4,False); k = len(p)
    pipe('Arm',p,[.155-.075*(j/(k-1)) for j in range(k)],'bluestar',n=9); ball('End',*p[-1],.080,'bluestardk',seg=8,rings=5)
    for j in range(1,6): x, y, z = p[j*2]; ball('Pore',x,y+.140-.012*j,z,.020,'bluestardk',.010,.020,6,4)
ball('Middle',0,.09,0,.20,'bluestar',.165,.20,14,8); pack('reef-star',.42)
# --- ガンガゼ
begin('reef-urchin')
ball('Body',0,.26,0,.26,'spine',.22,.26,16,10); ball('Ring',0,.475,0,.070,'urchinring',.020,.070,12,6); ball('Middle',0,.490,0,.036,'ink',.016,.036,8,5)
for i in range(74):
    y = 1-1.28*(i+.5)/74; a = i*2.4; r = sqrt(max(0,1-y*y)); d = Vector((r*sin(a),y,r*cos(a))); l = .62+.36*random.random(); pipe('Spine',[Vector((0,.26,0))+d*.22,Vector((0,.26,0))+d*l],[.016,.002],'spine',n=3,caps=False)
pack('reef-urchin')
# --- チンアナゴ: one unit of it above the sand, looking to -x
begin('reef-eel')
P = spline([(.02,-.30,0),(0,.0,0),(.012,.35,0),(.0,.68,0),(-.035,.88,0),(-.115,.965,0),(-.185,.965,0)],5,False); k = len(P)
R = [.034+.012*max(0,(j-.62*k)/k) if j < k-3 else .036-.008*(j-k+4) for j in range(k)]
pipe('Body',P,R,'gardeneel',n=10)
spots = along(P,R,74,5,.5); dots([(c,d,.0085,1) for c,d in spots],'gardendot',5,.0015)
for j, r in ((int(k*.62),.021),(int(k*.40),.019)): dots([(Vector(P[j])+Vector((0,0,s*R[j])),(0,0,s),r,1) for s in (-1,1)],'gardendot',8,.003)
for s in (-1,1): ball('Eye',-.150,.978,s*.028,.017,'eyewhite',rz=.011,seg=10,rings=6); ball('Pupil',-.153,.979,s*.034,.0115,'pupil',rz=.008,seg=8,rings=5)
pipe('Mouth',[(-.196,.952,.014),(-.204,.950,0),(-.196,.952,-.014)],.003,'mouth',n=4); pack('reef-eel')
save('reef')
