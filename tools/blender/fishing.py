"""Everything of the fishing and the beach that is seen from near: twenty-one fish, fourteen things the
tide leaves, three rods and the float. A fish is one unit long, seen from its side with the nose to the
left (a flounder that has its eyes on the right lies the other way). Run:
blender -b --factory-startup --python-exit-code 1 --python tools/blender/fishing.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'silver': ('dfe8ec',.45,.30,0), 'belly': ('f4f1ea',.12,.36,0), 'steelblue': ('2f6590',.35,.30,0), 'sideblue': ('8fb4c8',.45,.30,0), 'spot': ('26394a',.1,.4,0),
    'ajiback': ('5f8c86',.35,.32,0), 'yellowfin': ('ebc353',0,.45,0), 'scute': ('fff6d8',.4,.3,0), 'sababack': ('2f8f96',.35,.30,0), 'sabaline': ('17454f',.1,.36,0),
    'sand': ('ecd2b0',.2,.38,0), 'sandback': ('cfa983',.2,.38,0), 'beragreen': ('62b98a',.1,.35,0), 'berablue': ('2b6f9e',.1,.35,0), 'berared': ('e8693f',0,.4,0), 'berapale': ('d9e79a',.1,.38,0),
    'rockred': ('b8452e',0,.45,0), 'rockdark': ('7a2a20',0,.45,0), 'rockpale': ('f0b48c',0,.45,0), 'mebaru': ('7a6650',.1,.4,0), 'mebarudk': ('4d3f33',.1,.42,0), 'mebarupl': ('b59d78',.1,.4,0),
    'fugu': ('8d9a4a',0,.42,0), 'fugudot': ('f3f4d8',0,.45,0), 'white': ('fbf9f2',0,.42,0), 'hagi': ('c0a884',0,.5,0), 'hagidk': ('8a7153',0,.5,0), 'finlime': ('dfd06a',0,.45,0),
    'pearlwhite': ('f7f5ee',.05,.35,0), 'sun': ('ffc62f',0,.38,0), 'band': ('201d24',0,.38,0), 'chevron': ('9aa5ad',0,.4,0), 'horse': ('e9a23c',0,.45,0), 'horsedk': ('b06a22',0,.48,0), 'horsefin': ('ffe2a0',0,.4,0),
    'flat': ('8a7350',0,.5,0), 'flatdk': ('5f4d36',0,.5,0), 'flatpl': ('c7ad7f',0,.5,0), 'flatfin': ('a48a60',0,.5,0), 'hira': ('6f6a4a',0,.5,0), 'hiradk': ('45422f',0,.5,0), 'hirapl': ('d8d2a4',0,.5,0),
    'octo': ('b9583f',0,.45,0), 'octodk': ('8a3a2c',0,.48,0), 'sucker': ('f6d8c4',0,.5,0), 'squid': ('f0ddd2',.05,.3,0), 'squiddot': ('b0684f',0,.4,0), 'squidfin': ('f8ece4',.05,.3,0),
    'blade': ('dde5ec',.75,.20,0), 'bladeback': ('a7b6c4',.6,.25,0), 'seaglass': ('8fa9b8',0,.4,0),
    'chinu': ('66707c',.45,.32,0), 'chinupl': ('a9b3bc',.5,.30,0), 'chinudk': ('3e4650',.3,.36,0), 'bass': ('7d9490',.4,.30,0), 'red': ('e4574c',.15,.32,0), 'redpale': ('f6b1a4',.2,.34,0), 'bluedot': ('6fd3ef',.1,.3,.1), 'reddk': ('a82f33',.1,.38,0),
    'buri': ('3b6c80',.4,.30,0), 'buriline': ('f0c64c',.2,.35,0), 'kue': ('a98c66',0,.48,0), 'kuedk': ('594530',0,.48,0), 'kuepl': ('dcc7a0',0,.48,0),
    'gold': ('f3c64a',.5,.25,0), 'eyewhite': ('f7f4e8',0,.25,0), 'pupil': ('11131a',0,.12,0), 'mouth': ('6a2b2b',0,.5,0), 'gill': ('5b6770',.1,.45,0),
    # the beach
    'shellwhite': ('fdf6e8',0,.42,0), 'shellcream': ('ecd3ab',0,.45,0), 'shelltan': ('c48c5a',0,.48,0), 'coral': ('f2917a',0,.42,0), 'coralpale': ('ffd3bf',0,.42,0), 'nacre': ('f3eef5',.25,.22,0), 'cherry': ('ffb3c4',.05,.25,0), 'cherrypale': ('ffdbe2',.05,.25,0),
    'drift': ('b9a58c',0,.75,0), 'driftdk': ('8d7860',0,.8,0), 'driftend': ('d8c6a8',0,.75,0), 'glassgreen': ('6fc3a0',.05,.5,.12), 'glassblue': ('4f8fd0',.05,.5,.12), 'glassred': ('dd5350',.05,.5,.12),
    'starfish': ('f0803a',0,.55,0), 'stardot': ('ffd9a6',0,.5,0), 'urchin': ('b48bc0',0,.5,0), 'urchindot': ('f3e4f4',0,.45,0), 'cowrie': ('8b4a2c',.05,.16,0), 'cowriedot': ('f3dcb2',.05,.18,0), 'cowriepale': ('f7ead6',.05,.2,0),
    'buoy': ('5fc4b2',.1,.12,.2), 'rope': ('b48a57',0,.85,0), 'nautstripe': ('b4522c',0,.35,0), 'oyster': ('8f8a86',0,.7,0), 'pearl': ('fff4f2',.35,.12,.12),
    # the tackle
    'cork': ('d6ae7c',0,.75,0), 'blank0': ('c79a4a',.1,.35,0), 'blank1': ('2a6f9c',.3,.25,0), 'blank2': ('7a1f2c',.35,.2,0), 'wrap': ('fff3d2',0,.4,0), 'reel': ('4a5260',.7,.3,0), 'reelgold': ('e0b04a',.9,.25,0), 'tip': ('ff5a3c',0,.4,.35), 'floatred': ('f2452f',0,.35,.35), 'floatyellow': ('ffd23f',0,.35,.35), 'floatblack': ('22232b',0,.4,0),
})


# =========================== fish
def skin(stations, mats, paint, n=20, m=34, sharp=1.0):
    """Body through (x, middle, half height, half width), x from the nose (0) to the root of the tail."""
    s = spline(stations, 12, False); xs = [p[0] for p in s]; ring = []
    for j in range(m+1):
        x = xs[0]+(xs[-1]-xs[0])*(j/m)**.88
        k = max(0, min(len(s)-2, next((i for i in range(len(s)-1) if xs[i+1] >= x), len(s)-2)))
        t = (x-xs[k])/max(1e-6, xs[k+1]-xs[k]); ring.append([s[k][q]+(s[k+1][q]-s[k][q])*t for q in range(4)])
    v, f, at_ = [], [], []
    for x, y, h, w in ring:
        for i in range(n):
            a = i*tau/n; c, d = cos(a), sin(a)
            v.append((x-.5, y+max(.002,h)*c, max(.002,w)*(abs(d)**sharp)*(1 if d >= 0 else -1)))
    for j in range(m):
        for i in range(n):
            f.append((j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i)); at_.append(((j+.5)/m, cos((i+.5)*tau/n), 1 if sin((i+.5)*tau/n) > 0 else -1))
    f += [tuple(range(n)), tuple(range(m*n, (m+1)*n))]; at_ += [(0,0,1), (1,0,1)]
    me = bpy.data.meshes.new('Body'); me.from_pydata(v, [], f)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = finish(me, 'Body', None, 2.6)
    for name in mats: o.data.materials.append(material(name))
    for p in o.data.polygons:
        t, u, side = at_[p.index]; p.material_index = paint(t, u, side)
    def surface(x, y):
        r = min(ring, key=lambda r: abs(r[0]-x)); q = max(-1, min(1, (y-r[1])/max(1e-6, r[2])))
        return r[3]*sqrt(max(0, 1-q*q))
    return surface


def fin(points, mat, rays=0, d=.012, n=3, z=0, raymat=None, root=None):
    loop = spline(points, n); plate('Fin', [[(x-.5,y) for x,y in loop]], d, mat, .003, 1, z-d/2)


def pectoral(surface, x, y, points, mat, open_=.55, d=.008):
    z = surface(x, y)
    for s in (-1,1):
        with at(x-.5, y, s*(z-.004), 0, -s*open_): plate('Side fin', [spline(points,3)], d, mat, .002, 1, -d/2)


def eye(surface, x, y, r, iris='gold', only=0):
    z = surface(x, y)
    for s in ((-1,1) if not only else (only,)):
        ball('Eye', x-.5, y, s*(z-r*.35), r, iris, seg=16, rings=10, rz=r*.62); ball('Pupil', x-.5, y, s*(z-r*.35+r*.30), r*.62, 'pupil', seg=14, rings=8, rz=r*.44)
        ball('Spark', x-.5-r*.22, y+r*.26, s*(z-r*.35+r*.66), r*.17, 'spark', seg=6, rings=5)


def face(surface, mouth, gill=None, mat='gill', r=.0035):
    for s in (-1,1):
        pipe('Mouth', [(x-.5, y, s*(surface(x,y)+.0015)) for x,y in spline(mouth,3,False)], r, 'mouth', n=5)
        if gill: pipe('Gill', [(x-.5, y, s*(surface(x,y)+.001)) for x,y in spline(gill,4,False)], r*1.1, mat, n=5)


def spikes(points, back, mat, n, h, x0, x1, lean=.03):
    """Spines of a dorsal fin that stand out over its edge."""
    for i in range(n):
        x = x0+(x1-x0)*i/(n-1); y = back(x); k = h*(.75+.25*sin(pi*(i+.6)/n)); pipe('Spine', [(x-.5,y-.01,0),(x+lean-.5,y+k,0)], [.0055,.0015], mat, n=5)


def slim(H, W, at_=.36, y=0, nose=.012, root=.028, head=.62):
    """Stations of an ordinary fish of half height H."""
    return [(0,y-.004,nose,nose*.8), (.05,y-.002,H*.46,W*.52), (.14,y,H*head*1.18,W*.82), (at_,y,H,W), (.56,y,H*.80,W*.80), (.70,y,H*.46,W*.44), (.82,y,root,root*.45)]


def forked(span, deep, mat, x=.80, tip=1.0, root=.022):
    deep += .042
    fin([(x,root),(x+.05,root*1.5),(tip-.03,span*.86),(tip,span),(x+deep+.02,span*.30),(x+deep,0),(x+deep+.02,-span*.30),(tip,-span),(tip-.03,-span*.86),(x+.05,-root*1.5),(x,-root)], mat)


wave = lambda t, u: .5*sin(t*31)+.5*sin(t*17+u*5)

# --- マイワシ
begin('fish-iwashi')
S = skin(slim(.088,.052,.38), ['silver','steelblue','sideblue','spot'], lambda t,u,s: 1 if u>.55 else 3 if .10<u<.34 and .26<t<.86 and int(t*27)%3==0 else 2 if u>.38 else 0)
forked(.105,.05,'sideblue'); fin([(.40,.078),(.44,.128),(.50,.098),(.53,.070)],'sideblue'); fin([(.64,-.048),(.67,-.074),(.76,-.040),(.76,-.028)],'silver')
pectoral(S,.20,-.045,[(0,.012),(.09,.008),(.10,-.008),(0,-.012)],'silver'); eye(S,.075,.012,.021); face(S,[(.0,-.004),(.03,-.022),(.05,-.028)],[(.135,.045),(.165,.0),(.145,-.05)]); pack('fish-iwashi',.8)
# --- マアジ
begin('fish-aji')
S = skin(slim(.128,.058,.36), ['silver','ajiback','sideblue','belly'], lambda t,u,s: 1 if u>.42 else 2 if u>.18 else 3 if u<-.62 else 0)
forked(.135,.06,'yellowfin'); fin([(.27,.112),(.31,.195),(.37,.165),(.42,.118)],'ajiback'); fin([(.43,.112),(.47,.160),(.60,.098),(.76,.048),(.76,.030)],'ajiback'); fin([(.48,-.108),(.52,-.150),(.62,-.095),(.76,-.046),(.76,-.028)],'yellowfin')
for s in (-1,1): pipe('Scutes',[(x-.5,y,s*(S(x,y)+.002)) for x,y in spline([(.15,.055),(.32,.052),(.44,.012),(.60,.002),(.80,.0)],5,False)],[.0025]*8+[.0055]*13,'scute',n=5)
pectoral(S,.215,-.03,[(0,.016),(.10,.022),(.17,-.004),(.09,-.014),(0,-.014)],'yellowfin'); eye(S,.085,.022,.031); face(S,[(0,-.004),(.035,-.022),(.06,-.040)],[(.16,.075),(.19,.0),(.155,-.075)]); pack('fish-aji',.8)
# --- マサバ
begin('fish-saba')
S = skin(slim(.112,.064,.38), ['silver','sababack','sabaline','belly'], lambda t,u,s: (2 if t>.16 and sin(t*62+2.4*sin(u*7))>.35 else 1) if u>.18 else 3 if u<-.6 else 0, 24, 46)
forked(.115,.05,'sababack'); fin([(.27,.098),(.30,.170),(.38,.118),(.40,.096)],'sababack'); fin([(.53,.080),(.56,.112),(.64,.062)],'sababack'); fin([(.55,-.078),(.58,-.106),(.65,-.060)],'silver')
for i in range(5):
    for u in (1,-1): fin([(.67+i*.025,u*(.052-i*.005)),(.688+i*.025,u*(.066-i*.006)),(.692+i*.025,u*(.044-i*.005))],'sababack',n=1,d=.008)
pectoral(S,.21,.005,[(0,.014),(.08,.012),(.09,-.006),(0,-.014)],'sabaline'); eye(S,.078,.016,.024); face(S,[(0,-.002),(.04,-.022),(.07,-.032)],[(.155,.065),(.185,.0),(.155,-.065)]); pack('fish-saba',.75)
# --- シロギス
begin('fish-kisu')
S = skin([(0,-.012,.010,.009),(.06,-.008,.030,.022),(.16,0,.058,.040),(.32,0,.076,.047),(.54,0,.062,.040),(.70,0,.038,.024),(.82,0,.022,.010)], ['sand','sandback','belly','pearlwhite'], lambda t,u,s: 1 if u>.5 else 3 if -.12<u<.10 else 2 if u<-.5 else 0)
forked(.075,.09,'sand',root=.018); fin([(.28,.070),(.31,.140),(.39,.108),(.45,.068)],'sand'); fin([(.47,.066),(.50,.100),(.66,.066),(.72,.034)],'sand'); fin([(.48,-.062),(.51,-.092),(.66,-.062),(.72,-.032)],'pearlwhite')
pectoral(S,.21,-.012,[(0,.012),(.08,.012),(.09,-.008),(0,-.012)],'pearlwhite'); eye(S,.105,.014,.019); face(S,[(0,-.012),(.025,-.020)],[(.165,.045),(.19,.0),(.165,-.045)]); pack('fish-kisu',.8)
# --- ベラ
begin('fish-bera')
S = skin([(0,-.006,.014,.012),(.06,0,.048,.032),(.18,0,.092,.050),(.38,0,.112,.054),(.60,0,.096,.044),(.74,0,.066,.026),(.84,0,.048,.012)], ['beragreen','berablue','berared','berapale'], lambda t,u,s: 1 if .28<u<.52 and t>.14 else 2 if (.70<u<.80 or .02<u<.12 or -.36<u<-.27) and t>.10 else 3 if u<-.55 else 2 if t<.2 and abs(sin(t*40+u*6))<.25 else 0, 28, 38)
fin([(.82,.048),(.92,.082),(.985,.072),(1.0,0),(.985,-.072),(.92,-.082),(.82,-.048)],'berablue'); fin([(.22,.090),(.27,.148),(.50,.156),(.72,.128),(.79,.080),(.78,.050)],'berared'); fin([(.46,-.100),(.50,-.140),(.68,-.122),(.78,-.076),(.77,-.048)],'berapale')
pectoral(S,.22,-.022,[(0,.016),(.09,.026),(.11,-.010),(0,-.016)],'berapale'); eye(S,.105,.034,.018,'berared'); face(S,[(0,-.006),(.03,-.014)],[(.17,.065),(.20,.0),(.165,-.07)],'berablue'); pack('fish-bera',.72)
# --- カサゴ
begin('fish-kasago')
S = skin([(0,-.020,.022,.024),(.05,-.012,.066,.058),(.16,.004,.126,.088),(.32,.006,.150,.082),(.52,.002,.112,.060),(.68,0,.066,.034),(.80,0,.046,.018)], ['rockred','rockdark','rockpale','belly'], lambda t,u,s: 3 if u<-.72 else 2 if wave(t*1.4,u*1.6)>.52 else 1 if sin(t*20+u*2.2)>.45 and u>-.45 else 0, 24, 36)
back = lambda x: .006+.150*max(.2,1-((x-.32)/.62)**2)
fin([(.20,.125),(.24,.190),(.40,.188),(.52,.130),(.58,.150),(.68,.120),(.73,.058)],'rockred'); spikes(None,back,'rockpale',8,.085,.21,.50); fin([(.79,.046),(.88,.082),(.985,.086),(1,0),(.985,-.086),(.88,-.082),(.79,-.046)],'rockred'); fin([(.52,-.105),(.56,-.158),(.66,-.120),(.72,-.056)],'rockdark')
pectoral(S,.27,-.045,[(0,.040),(.08,.075),(.16,.045),(.165,-.030),(.09,-.075),(0,-.040)],'rockpale',.75); eye(S,.115,.072,.029); face(S,[(0,-.018),(.05,-.044),(.105,-.052)],[(.215,.10),(.255,.01),(.21,-.10)],'rockdark')
for s in (-1,1): pipe('Cheek spine',[(-.30,.02,s*.082),(-.255,.028,s*.094)],[.007,.001],'rockpale',n=5)
pack('fish-kasago',.7)
# --- メバル
begin('fish-mebaru')
S = skin([(0,-.006,.020,.018),(.05,0,.068,.046),(.16,.006,.134,.068),(.33,.006,.166,.070),(.54,.002,.124,.052),(.70,0,.066,.030),(.81,0,.046,.014)], ['mebaru','mebarudk','mebarupl','belly'], lambda t,u,s: 3 if u<-.78 else 1 if sin(t*22-.6)>.35 and u>-.25 else 2 if u<-.35 or wave(t*2,u)>.66 else 0, 24, 36)
back = lambda x: .006+.166*max(.2,1-((x-.33)/.58)**2)
fin([(.20,.140),(.25,.205),(.42,.196),(.53,.140),(.60,.165),(.69,.128),(.74,.058)],'mebarudk'); spikes(None,back,'mebarupl',8,.085,.21,.51); fin([(.80,.046),(.89,.088),(.985,.092),(.965,0),(.985,-.092),(.89,-.088),(.80,-.046)],'mebarudk'); fin([(.52,-.112),(.56,-.170),(.67,-.126),(.72,-.056)],'mebaru')
pectoral(S,.27,-.040,[(0,.028),(.09,.052),(.17,.02),(.16,-.028),(.07,-.048),(0,-.028)],'mebarupl',.65); eye(S,.115,.062,.043); face(S,[(0,-.004),(.045,-.038),(.085,-.050)],[(.215,.10),(.25,.01),(.205,-.11)],'mebarudk'); pack('fish-mebaru',.7)
# --- クサフグ
begin('fish-fugu')
dots = [(.16+.085*i+.04*(j%2), .92-.25*j) for j in range(4) for i in range(8)]
S = skin([(0,.004,.026,.026),(.06,0,.080,.076),(.20,-.010,.142,.134),(.38,-.018,.160,.144),(.56,-.006,.110,.092),(.70,.004,.052,.040),(.82,.004,.034,.018)], ['fugu','white','fugudot','band'], lambda t,u,s: 1 if u<-.05+.05*sin(t*30) else 3 if (t-.36)**2*8+(u-.42)**2*.6<.012 else 2 if any((t-a)**2*7+(u-b)**2*.8<.0052 for a,b in dots) else 0, 36, 50)
fin([(.58,.095),(.62,.168),(.69,.140),(.68,.064)],'finlime'); fin([(.59,-.092),(.63,-.158),(.69,-.128),(.68,-.052)],'finlime'); fin([(.81,.036),(.90,.080),(.985,.076),(.995,0),(.985,-.070),(.90,-.074),(.81,-.028)],'finlime')
pectoral(S,.36,-.010,[(0,.034),(.07,.050),(.10,.012),(.09,-.036),(0,-.034)],'finlime',.85); eye(S,.15,.068,.024,'berared'); face(S,[(-.0,.004),(.016,-.006)])
for s in (-1,1): ball('Tooth',-.500,.006+s*.007,0,.011,'white',.006,.014,10,6)
pack('fish-fugu',.62)
# --- カワハギ
begin('fish-hagi')
S = skin([(0,-.030,.018,.012),(.06,-.018,.052,.026),(.18,.006,.140,.044),(.36,.004,.232,.052),(.52,0,.220,.042),(.66,0,.112,.026),(.78,0,.042,.012)], ['hagi','hagidk','sand'], lambda t,u,s: 1 if wave(t*1.7,u*2.6)>.38 else 2 if t<.14 or u<-.75 else 0, 24, 36)
fin([(.40,.215),(.44,.285),(.60,.262),(.735,.118),(.72,.048)],'finlime'); fin([(.40,-.215),(.44,-.285),(.60,-.262),(.735,-.118),(.72,-.048)],'finlime'); fin([(.77,.042),(.87,.092),(.98,.100),(1,0),(.98,-.100),(.87,-.092),(.77,-.042)],'finlime')
pipe('Horn',[(-.275,.165,0),(-.262,.245,0),(-.235,.300,0)],[.013,.009,.002],'hagidk',n=7); pipe('Back thread',spline([(-.10,.215,0),(-.045,.300,0),(.06,.345,0)],5,False),.0035,'finlime',n=5)
pectoral(S,.27,-.010,[(0,.022),(.06,.038),(.085,0),(.06,-.034),(0,-.022)],'finlime',.7); eye(S,.205,.098,.026); face(S,[(0,-.030),(.022,-.036)],[(.215,.055),(.235,.02),(.225,-.018)],'hagidk'); pack('fish-hagi',.75)
# --- トゲチョウチョウウオ
begin('fish-butterfly')
S = skin([(0,-.020,.013,.010),(.07,-.014,.034,.022),(.15,0,.118,.040),(.30,.008,.232,.052),(.48,.006,.262,.050),(.64,.002,.190,.034),(.76,0,.062,.014)], ['pearlwhite','sun','band','chevron'], lambda t,u,s: 2 if abs(t-(.215+.03*u))<.028 and u>-.92 else 1 if t+.10*u>.70 else 3 if t>.27 and abs(sin((t*13 if u>0 else -t*13)+u*6.5))<.17 else 0, 40, 56)
fin([(.30,.225),(.36,.300),(.56,.318),(.72,.300),(.90,.250),(.80,.170),(.74,.060)],'sun'); ball('False eye',.245,.215,0,.020,'band',.026,.0095,14,8); fin([(.44,-.245),(.50,-.300),(.66,-.292),(.78,-.180),(.74,-.055)],'sun'); fin([(.75,.060),(.84,.090),(.94,.094),(.95,0),(.94,-.094),(.84,-.090),(.75,-.060)],'sun')
pectoral(S,.30,-.030,[(0,.018),(.08,.030),(.10,0),(.06,-.028),(0,-.018)],'pearlwhite',.6); eye(S,.185,.055,.022,'eyewhite'); face(S,[(0,-.020),(.022,-.024)]); pack('fish-butterfly',.55)
# --- タツノオトシゴ: upright, head to the left
begin('fish-seahorse')
P = spline([(-.045,.335,0),(.045,.300,0),(.070,.190,0),(.050,.060,0),(-.010,-.060,0),(.000,-.180,0),(.055,-.290,0),(.050,-.400,0),(-.025,-.440,0),(-.075,-.385,0),(-.045,-.330,0),(-.012,-.355,0)],5,False)
R = [.060,.060,.056,.052,.050,.052,.058,.066,.074,.080,.086,.090,.092,.092,.090,.086,.080,.072,.064,.056,.049,.044,.040,.036,.033,.030,.028,.026,.024,.022,.020,.019,.018,.017,.016,.015,.014,.013,.012,.011,.010,.009,.009,.008,.008,.007,.007,.006,.006,.005,.005,.005,.004,.004,.004,.004]
pipe('Body',P,R[:len(P)],'horse',n=14)
for i in range(4,len(P)-6,2):
    a,b=Vector(P[i-1]),Vector(P[i+1]); t=(b-a).normalized(); s=Vector((-t.y,t.x,0)); c=Vector(P[i]); r=R[i]*1.04
    pipe('Ring',[c+r*(cos(q)*s+sin(q)*Vector((0,0,1))) for q in (tau*j/12 for j in range(12))],max(.003,R[i]*.075),'horsedk',True,5)
ball('Head',-.060,.355,0,.070,'horse',.060,.052,18,12); pipe('Snout',[(-.105,.345,0),(-.185,.322,0),(-.225,.310,0)],[.030,.019,.024],'horse',n=10); ball('Lip',-.232,.308,0,.016,'horsedk',.018,.016,10,6)
for i,(x,y) in enumerate(((-.060,.430),(-.030,.432),(.002,.420))): pipe('Crown',[(x+.010,y-.040,0),(x+.018*i-.018,y+.030,0)],[.014,.003],'horsedk',n=6)
plate('Back fin',[spline([(.030,.055),(.150,.110),(.175,.030),(.150,-.050),(.040,-.040)],4)],.010,'horsefin',.003,1,-.005)
for i in range(4): pipe('Fin ray',[(.05,.045-i*.026,0),(.158,.085-i*.040,0)],.0045,'horsedk',n=5)
for s in (-1,1):
    ball('Eye',-.082,.366,s*.040,.021,'gold',rz=.013,seg=14,rings=8); ball('Pupil',-.083,.366,s*.048,.012,'pupil',rz=.009,seg=12,rings=7); ball('Spark',-.088,.372,s*.056,.004,'spark',seg=6,rings=4)
    with at(-.012,.318,s*.040,0,-s*.6): plate('Ear fin',[oval(.022,0,.026,.018,12)],.007,'horsefin',.002,1,-.003)
pack('fish-seahorse',.62)
# --- マコガレイ、ヒラメ
def flatfish(name, mats, blots, mirror, big):
    begin(name); o0=len(group.objects)
    S = skin([(0,.004,.020,.014),(.05,.006,.072,.024),(.16,.004,.160,.036),(.36,0,.215,.042),(.56,0,.178,.034),(.71,0,.088,.020),(.80,0,.038,.012)], mats, lambda t,u,s: 3 if s<0 else blots(t,u), 24, 38)
    ring=[(.09,.115),(.14,.205),(.28,.275),(.46,.268),(.63,.196),(.755,.072),(.74,.030),(.60,.110),(.36,.170),(.16,.100)]
    fin(ring,mats[4]); fin([(x,-y) for x,y in ring[2:]] if big else [(x,-y) for x,y in ring[1:]],mats[4]); fin([(.79,.040),(.88,.088),(.985,.080),(1,0),(.985,-.080),(.88,-.088),(.79,-.040)],mats[4])
    for i in range(10):
        x=.225+i*.046; y=.215*sqrt(max(.02,1-((x-.38)/.42)**2))
        for u in (1,-1): pipe('Ray',[(x-.5,u*y*.96,.004),(x-.49,u*(y+.040),.004)],.003,mats[1],n=4)
    eye(S,.115,.052,.022,'gold',1); eye(S,.160,-.016,.022,'gold',1)
    m=[(0,.004),(.05,-.030),(.095,-.052)] if big else [(0,.0),(.03,-.022)]
    pipe('Mouth',[(x-.5,y,S(x,y)+.002) for x,y in spline(m,4,False)],.0042,'mouth',n=5); pipe('Gill',[(x-.5,y,S(x,y)+.001) for x,y in spline([(.22,.10),(.25,.0),(.215,-.11)],4,False)],.004,mats[1],n=5)
    with at(-.24,-.010,.036,0,-.35): plate('Side fin',[spline([(0,.018),(.10,.026),(.12,-.004),(0,-.018)],3)],.007,mats[4],.002,1,0)
    if mirror:
        for o in group.objects:
            o.data.transform(Matrix.Diagonal((-1,1,1,1))); o.data.flip_normals()
    pack(name,.7)
flatfish('fish-karei',['flat','flatdk','flatpl','belly','flatfin'],lambda t,u: 1 if wave(t*1.9,u*2)>.50 else 2 if wave(t*1.3+2,u*3)>.62 else 0,True,False)
flatfish('fish-hirame',['hira','hiradk','hirapl','belly','hira'],lambda t,u: 2 if sin(t*52)*sin(u*11+1)>.74 else 1 if wave(t*1.7,u*2.2)>.52 else 0,False,True)
# --- マダコ
begin('fish-tako')
ball('Mantle',-.02,.27,-.02,.175,'octo',.205,.165,26,18); ball('Head',0,.085,.025,.135,'octo',.105,.125,22,14)
for i in range(16):
    a,b=i*2.4,.24+.17*(i%4); ball('Wart',-.02+.175*b*cos(a),.29+.19*b*sin(a),-.02+.165*sqrt(max(0,1-(b*cos(a))**2-(.1+.927*b*sin(a))**2)),.012,'octodk',seg=8,rings=5,rz=.007)
for s in (-1,1):
    ball('Eye lump',s*.088,.135,.090,.042,'octo',.040,.040,14,8); ball('Eye',s*.092,.142,.118,.026,'gold',rz=.017,seg=14,rings=8); rbox('Pupil',s*.092,.142,.134,.030,.010,.008,'pupil',.003,1); ball('Spark',s*.092-.009,.151,.137,.005,'spark',seg=6,rings=4)
pipe('Siphon',[(.060,.045,.110),(.105,.030,.165)],[.028,.020],'octodk',n=10)
arms=[[(-.09,.03,.05),(-.22,-.05,.10),(-.36,-.02,.09),(-.45,.08,.06),(-.42,.16,.05),(-.37,.13,.05)],[(-.07,.01,.08),(-.16,-.13,.15),(-.29,-.23,.13),(-.42,-.22,.09),(-.45,-.14,.08),(-.39,-.12,.08)],[(-.03,.00,.10),(-.06,-.16,.17),(-.13,-.31,.15),(-.25,-.38,.12),(-.31,-.33,.10),(-.27,-.29,.10)],[(.03,.00,.10),(.05,-.17,.18),(.05,-.33,.16),(.13,-.43,.13),(.21,-.39,.11),(.18,-.33,.11)],
      [(.07,.01,.08),(.16,-.12,.15),(.27,-.24,.13),(.38,-.28,.09),(.45,-.21,.08),(.40,-.16,.08)],[(.09,.03,.05),(.22,-.04,.10),(.35,-.05,.09),(.46,.03,.06),(.45,.12,.05),(.39,.11,.05)],[(-.05,.02,-.04),(-.17,-.10,-.08),(-.30,-.13,-.09),(-.40,-.08,-.07)],[(.05,.02,-.04),(.17,-.10,-.08),(.30,-.14,-.09),(.41,-.10,-.07)]]
for a in arms:
    p=spline(a,6,False); k=len(p); pipe('Arm',p,[.050*(1-i/k)**.8+.008 for i in range(k)],'octo',n=10)
    if a[0][2]>0:
        for i in range(4,k-3,3):
            c=Vector(p[i]); t=(Vector(p[i+1])-Vector(p[i-1])).normalized(); r=.050*(1-i/k)**.8+.008; side=Vector((-t.y,t.x,0)).normalized(); side=side if side.y<0 else -side
            ball('Sucker',*(c+side*r*.55+Vector((0,0,r*.80))),r*.40,'sucker',seg=8,rings=5,rz=r*.22)
pack('fish-tako',.55)
# --- アオリイカ: tip of the mantle to the right
begin('fish-ika')
S = skin([(.30,0,.066,.056),(.36,0,.098,.074),(.50,0,.108,.080),(.70,0,.086,.062),(.88,0,.040,.030),(.97,0,.006,.005)], ['squid','squiddot'], lambda t,u,s: 1 if u>-.35 and sin(t*58)*sin(u*13+t*9)>.80 else 0, 26, 40)
for u in (1,-1): fin([(.34,u*.060),(.40,u*.170),(.58,u*.215),(.78,u*.165),(.97,u*.010),(.80,u*.030),(.56,u*.060)],'squidfin',d=.010)
ball('Head',-.235,0,0,.062,'squid',.058,.056,18,12)
for s in (-1,1): ball('Eye',-.238,.008,s*.050,.034,'glassgreen',rz=.020,seg=16,rings=9); ball('Pupil',-.238,.006,s*.063,.020,'pupil',rz=.011,seg=12,rings=7); ball('Spark',-.246,.016,s*.073,.005,'spark',seg=6,rings=4)
for i in range(8):
    a=i*tau/8+.2; y,z=.034*sin(a),.034*cos(a); p=spline([(-.285,y,z),(-.36,y*1.5,z*1.6),(-.44,y*1.3-.012,z*1.2)],4,False); pipe('Arm',p,[.015*(1-j/len(p))+.003 for j in range(len(p))],'squid' if i%2 else 'squiddot',n=7)
for s in (-1,1):
    p=spline([(-.285,-.010,s*.018),(-.38,-.030,s*.045),(-.48,-.010,s*.030),(-.50,.020,s*.020)],5,False); pipe('Tentacle',p,[.007]*(len(p)-5)+[.010,.014,.015,.012,.004],'squid',n=7)
pack('fish-ika',.7)
# --- タチウオ
begin('fish-tachi')
S = skin([(0,.006,.006,.006),(.04,.004,.020,.011),(.10,.004,.036,.014),(.28,.006,.042,.014),(.52,-.006,.034,.011),(.76,.004,.018,.007),(.92,.010,.006,.003),(1.0,.012,.002,.002)], ['blade','bladeback'], lambda t,u,s: 1 if u>.74 else 0, 16, 46)
fin([(.10,.038),(.12,.066),(.34,.070),(.56,.048),(.80,.036),(.82,.022),(.56,.024),(.30,.044)],'bladeback',d=.006); pectoral(S,.15,-.008,[(0,.008),(.05,.016),(.055,-.004),(0,-.008)],'bladeback'); eye(S,.062,.014,.013,'eyewhite'); face(S,[(0,.0),(.03,-.006),(.056,-.008)],[(.105,.026),(.118,0),(.105,-.024)],r=.002)
for i in range(3): pipe('Fang',[(-.485+i*.016,-.003,.009),(-.483+i*.016,-.014,.010)],[.0022,.0004],'white',n=4)
pack('fish-tachi',.8)
# --- クロダイ、マダイ
def bream(name, mats, paint, dorsal, spine, tail, extra=None):
    begin(name)
    S = skin([(0,-.018,.018,.016),(.05,-.004,.074,.040),(.14,.014,.150,.060),(.32,.012,.198,.066),(.54,.004,.146,.050),(.70,0,.066,.026),(.81,0,.042,.012)], mats, paint, 30, 42)
    back=lambda x:.012+.198*max(.2,1-((x-.32)/.57)**2)
    fin([(.21,.180),(.25,.245),(.42,.240),(.58,.192),(.70,.120),(.735,.054)],dorsal); spikes(None,back,spine,10,.075,.22,.58,.035); fin([(.55,-.128),(.59,-.176),(.68,-.130),(.735,-.050)],dorsal)
    fin([(.80,.042),(.90,.105),(1.0,.158),(.945,.055),(.925,0),(.945,-.055),(1.0,-.158),(.90,-.105),(.80,-.042)],tail); fin([(.25,-.165),(.31,-.235),(.345,-.215),(.32,-.176)],dorsal)
    pectoral(S,.255,-.045,[(0,.020),(.10,.030),(.20,-.010),(.11,-.022),(0,-.020)],dorsal,.5); eye(S,.125,.060,.029); face(S,[(0,-.018),(.04,-.044),(.07,-.050)],[(.205,.115),(.245,.01),(.20,-.125)],spine)
    if extra: extra(S)
    pack(name,.62)
bream('fish-kurodai',['chinu','chinupl','chinudk','silver'],lambda t,u,s: 3 if u<-.70 else 2 if u>.72 or sin(t*30)>.70 and u>-.1 else 1 if u<-.05 else 0,'chinudk','chinupl','chinudk')
def freckles(S):
    for i in range(22):
        x=.24+.022*(i*7%22); y=.012+.150*(.22+.62*((i*5%11)/11))*max(.35,1-((x-.32)/.60)**2)
        for s in (-1,1): ball('Blue dot',x-.5,y,s*S(x,y),.0070,'bluedot',seg=8,rings=5,rz=.0035)
    fin([(.985,.140),(1.0,.158),(.945,.055),(.925,0),(.945,-.055),(1.0,-.158),(.985,-.140),(.932,-.050),(.912,0),(.932,.050)],'reddk',n=2,d=.014)
bream('fish-madai',['red','redpale','reddk','belly'],lambda t,u,s: 3 if u<-.72 else 1 if u<-.18 else 2 if u>.84 else 0,'red','redpale','red',freckles)
# --- スズキ
begin('fish-suzuki')
S = skin([(0,-.014,.016,.014),(.06,-.006,.056,.036),(.17,0,.096,.054),(.36,0,.118,.060),(.56,0,.098,.048),(.72,0,.054,.026),(.82,0,.034,.012)], ['silver','bass','belly','spot'], lambda t,u,s: 3 if u>.30 and t>.2 and sin(t*61)*sin(u*15)>.84 else 1 if u>.48 else 2 if u<-.62 else 0, 26, 42)
back=lambda x:.118*max(.2,1-((x-.36)/.62)**2)
forked(.122,.075,'bass',root=.03); fin([(.30,.108),(.34,.182),(.46,.150),(.53,.094)],'bass'); spikes(None,back,'silver',7,.075,.31,.50); fin([(.555,.090),(.59,.142),(.68,.098),(.73,.046)],'bass'); fin([(.57,-.090),(.61,-.138),(.68,-.094),(.72,-.046)],'silver'); fin([(.27,-.105),(.33,-.150),(.36,-.108)],'silver')
pectoral(S,.24,-.024,[(0,.018),(.08,.020),(.10,-.006),(0,-.018)],'silver'); eye(S,.095,.022,.023); face(S,[(0,-.010),(.05,-.036),(.105,-.046)],[(.20,.075),(.235,.0),(.195,-.085)]); pack('fish-suzuki',.68)
# --- ブリ
begin('fish-buri')
S = skin(slim(.128,.078,.37,0,.014,.026,.60), ['silver','buri','buriline','belly'], lambda t,u,s: 2 if .10<u<.30 and t>.07 else 1 if u>.2 else 3 if u<-.62 else 0, 28, 40)
forked(.158,.045,'buriline',root=.024); fin([(.33,.118),(.36,.150),(.42,.122)],'buri'); fin([(.44,.115),(.48,.175),(.56,.118),(.78,.046),(.78,.026)],'buri'); fin([(.52,-.108),(.56,-.152),(.63,-.092),(.78,-.042),(.78,-.024)],'buriline')
pectoral(S,.215,-.016,[(0,.018),(.09,.018),(.11,-.006),(0,-.018)],'buriline'); eye(S,.085,.010,.021); face(S,[(0,-.006),(.045,-.030),(.08,-.036)],[(.17,.082),(.205,.0),(.17,-.085)]); pack('fish-buri',.72)
# --- クエ
begin('fish-kue')
S = skin([(0,-.030,.030,.032),(.05,-.020,.082,.066),(.16,-.002,.140,.094),(.34,0,.172,.098),(.55,0,.140,.074),(.71,0,.086,.044),(.82,0,.062,.022)], ['kue','kuedk','kuepl','belly'], lambda t,u,s: 3 if u<-.80 else 1 if sin(t*27+u*1.9)>.30 and t>.10 or u>.86 else 2 if wave(t*2.2,u*2)>.66 or u<-.55 else 0, 28, 44)
back=lambda x:.172*max(.2,1-((x-.34)/.64)**2)
fin([(.24,.155),(.28,.215),(.48,.208),(.58,.165),(.66,.190),(.74,.150),(.77,.074)],'kuedk'); spikes(None,back,'kuepl',9,.062,.25,.56); fin([(.81,.062),(.90,.108),(.98,.098),(1.0,0),(.98,-.098),(.90,-.108),(.81,-.062)],'kuedk'); fin([(.60,-.125),(.64,-.185),(.73,-.140),(.76,-.074)],'kuedk'); fin([(.28,-.155),(.33,-.225),(.37,-.165)],'kuedk')
pectoral(S,.28,-.040,[(0,.034),(.09,.062),(.16,.022),(.15,-.034),(.07,-.058),(0,-.034)],'kue',.65); eye(S,.125,.062,.024); face(S,[(0,-.030),(.06,-.066),(.135,-.074)],[(.235,.115),(.275,.0),(.225,-.125)],'kuedk',.0045)
for s in (-1,1): pipe('Lip',[(x-.5,y-.012,s*(S(x,y-.012)+.002)) for x,y in spline([(0,-.034),(.06,-.070),(.13,-.080)],4,False)],.011,'kuepl',n=7)
pack('fish-kue',.65)


# =========================== what lies on the beach. The ground is y=0; seen from above and in front.
def valve(name, w, h, dome, ribs, deep, paint, mats, m=9, thick=.012):
    """Half of a bivalve, hinge at the back, lying with its hollow side down."""
    v, f, tone = [], [], []; n = ribs*5+1 if ribs else 25
    for j in range(m+1):
        r = j/m
        for i in range(n):
            a = pi*(i/(n-1)); rib = cos(a*ribs*2) if ribs else 0
            R = r*(1+deep*.045*rib*r); x = -w*cos(a)*R; z = h*(-.42+1.42*r*(.18+.82*sin(a)**.62)) if r else -h*.42
            v.append((x, (dome+deep*.16*rib*r*dome)*(sqrt(max(0,1-((r-.38)/.62)**2)) if r > .38 else .5+.5*sin(r/.38*pi/2))*(.04+.96*sin(a)**.55)+.004, z))
    for j in range(m):
        for i in range(n-1): f.append((j*n+i, (j+1)*n+i, (j+1)*n+i+1, j*n+i+1)); tone.append(((j+.5)/m, (i+.5)/(n-1)))
    k = len(v); v += [(x, max(.0,y-thick), z) for x,y,z in v]; f += [tuple(q+k for q in reversed(p)) for p in f[:]]; tone += [(-1,0)]*(len(tone))
    f += [(m*n+i, m*n+i+k, m*n+i+1+k, m*n+i+1) for i in range(n-1)]; tone += [(1,0)]*(n-1)
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f)
    o = finish(me, name, None, 1.0)
    for q in mats: o.data.materials.append(material(q))
    for p in o.data.polygons: p.material_index = paint(*tone[p.index])
    return o


begin('drift-white'); valve('Shell',.115,.150,.062,9,.5,lambda r,a: 1 if r>0 and int(r*9)%3==1 else 0,['shellwhite','shellcream']); ball('Beak',0,.030,-.058,.022,'shellcream',.018,.018,12,8); pack('drift-white',.8)
begin('drift-scallop'); valve('Shell',.170,.200,.052,7,1.0,lambda r,a: 0 if r<0 else 1 if int(r*9) in (3,6) else 2 if r>.9 else 0,['coral','coralpale','shellwhite'])
for s in (-1,1): plate_=[(s*.012,-.02),(s*.082,-.035),(s*.080,.022),(s*.02,.045)]; mesh('Ear',[(x,y,z-.075) for y in (.012,.026) for x,z in plate_],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],'coralpale')
pack('drift-scallop',.8)
begin('drift-sakura')
for s in (-1,1):
    with at(s*.066,.0,.0,0,s*.42,0): valve('Shell',.074,.100,.026,0,0,lambda r,a: 1 if r>.72 or 0<r<.25 else 0,['cherry','cherrypale'],m=8,thick=.006)
pack('drift-sakura',.85)
# --- a turret lying on its side
begin('drift-spiral')
with at(0,.055,0,0,.5,-.10):
    v,f,tone=[],[],[]; turns,per,n=6,18,12
    for j in range(turns*per+1):
        t=j/(turns*per); a=t*turns*tau; g=.86**(turns*t*1.55); R=.060*g; r=.046*g
        cx=-.115+.29*(1-g)
        for i in range(n):
            b=i*tau/n; v.append((cx+r*sin(b)*1.05,(R+r*cos(b))*cos(a)*.86,(R+r*cos(b))*sin(a)*.86))
    for j in range(turns*per):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i)); tone.append(1 if (j+abs(i-6))%6<2 else 0)
    f.append(tuple(range(n))); tone.append(2)
    me=bpy.data.meshes.new('Turret'); me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=finish(me,'Turret',None,1.2)
    for q in ('shellcream','shelltan','coralpale'): o.data.materials.append(material(q))
    for p in o.data.polygons: p.material_index=tone[p.index]
    pipe('Lip',[(-.115+.048*sin(b),(.060+.048*cos(b))*.86,.012) for b in (tau*i/14 for i in range(14))],.008,'shellwhite',True,6)
pack('drift-spiral',.62)
# --- driftwood
begin('drift-wood')
p=spline([(-.30,.045,.03),(-.16,.052,-.02),(.02,.040,.0),(.17,.060,.04),(.31,.085,.02)],6,False); k=len(p); pipe('Branch',p,[.034+.010*sin(i*.9) if i<k-5 else .034-.005*(i-k+5) for i in range(k)],'drift',n=10)
q=spline([(.04,.050,.01),(.12,.075,-.07),(.19,.125,-.12)],4,False); pipe('Twig',q,[.024-.0018*i for i in range(len(q))],'driftdk',n=8); ball('Knot',-.10,.062,.010,.024,'driftdk',.018,.024,10,7)
for a in (.6,2.0,3.4): pipe('Grain',[(x,y+.036*cos(a),z+.036*sin(a)) for x,y,z in p[2:-6]],.0022,'driftdk',n=4)
for e,r in ((p[0],.031),): ball('End',e[0]-.002,e[1],e[2],.010,'driftend',r,r,12,8)
pack('drift-wood',.8)
# --- sea glass: rounded pieces of bottles
def pebble(name,mat,loop,h,small):
    begin(name)
    def one(l,h,x,z,t,tip):
        with at(x,0,z,-half+tip,0,t): cushion('Glass',spline(l,5),h*.5,h*.55,mat,5); cushion('Glass',[(a,b) for a,b in spline(l,5)][::-1],h*.5,-h*.5,mat,3)
    one(loop,h,0,0,.3,.10)
    if small: one([(a*.52,b*.50) for a,b in loop[::-1]][::-1],h*.8,.115,.070,1.7,.0)
    pack(name,.9)
pebble('drift-green','glassgreen',[(-.095,-.05),(.02,-.075),(.105,-.02),(.075,.065),(-.03,.082),(-.10,.03)],.056,True)
pebble('drift-blue','glassblue',[(-.075,-.075),(.055,-.07),(.095,.01),(.03,.095),(-.055,.07),(-.092,.0)],.062,True)
pebble('drift-red','glassred',[(-.105,-.03),(-.01,-.085),(.092,-.045),(.085,.05),(-.02,.075),(-.09,.045)],.066,False)
# --- starfish
begin('drift-star')
def arm(a): return [(r*sin(a+s*w),r*cos(a+s*w)) for r,w,s in ((.060,tau/10,-1),(.120,.20,-1),(.172,.075,-1),(.186,0,1),(.172,.075,1),(.120,.20,1))]
loop=[q for i in range(5) for q in arm(i*tau/5+.2)]
with at(0,.004,0,-half): cushion('Star',spline(loop,3),0,.050,'starfish',6)
for i in range(5):
    a=i*tau/5+.2
    for j in range(5): ball('Bump',(.024+j*.032)*sin(a),.053-.0018*j*j*.5,-(.024+j*.032)*cos(a),.0095-.0009*j,'stardot',seg=8,rings=5)
    for s in (-1,1): ball('Bump',.060*sin(a+s*.42),.048,-.060*cos(a+s*.42),.006,'stardot',seg=6,rings=4)
pack('drift-star',.8)
# --- test of a sea urchin
begin('drift-urchin'); ball('Test',0,.058,0,.118,'urchin',.062,.118,30,16)
for i in range(10):
    a=i*tau/10
    for j in range(7):
        t=.42+j*.19; r=.118*sin(t); y=.058+.062*cos(t)
        for s in (-1,1): ball('Dot',r*sin(a+s*.07),y,r*cos(a+s*.07),.0062 if 0<j<6 else .0045,'urchindot',seg=6,rings=4)
lathe('Crown',[(.024,.119),(.026,.124),(.016,.125),(.012,.117)],'urchindot',14); pack('drift-urchin',.75)
# --- cowrie
begin('drift-cowrie')
o=ball('Cowrie',0,.062,0,.085,None,.064,.122,40,26)
for q in ('cowrie','cowriedot','cowriepale'): o.data.materials.append(material(q))
inv=(C@frame[-1]).inverted()
for p in o.data.polygons:
    c=inv@p.center; y=(c.y-.062)/.064; p.material_index=2 if y<-.42 or abs(c.z)>.112 else 1 if y<.82 and sin(c.x*150+sin(c.z*60))*sin(c.z*118+c.x*30)>.34 else 0
pipe('Line',[(.014,.0625+.064*sqrt(max(0,1-(z/.122)**2-.03)),z) for z in (-.108+.216*i/14 for i in range(15))],.0035,'cowriepale',n=5); pack('drift-cowrie',.8)
# --- glass float in its net
begin('drift-float'); ball('Glass',0,.135,0,.132,'buoy',seg=28,rings=18); lathe('Seal',[(.026,.262),(.024,.274),(0,.277)],'buoy',14)
for i in range(6):
    a=i*pi/6; pipe('Rope',[(.137*sin(t)*sin(a),.135+.137*cos(t),.137*sin(t)*cos(a)) for t in (tau*j/22 for j in range(22))],.0075,'rope',True,6)
for y in (.070,.135,.200): r=sqrt(.137**2-(y-.135)**2); pipe('Rope',[(r*sin(t),y,r*cos(t)) for t in (tau*j/22 for j in range(22))],.0075,'rope',True,6)
pipe('Loop',[(.022*cos(t),.292+.028*sin(t),0) for t in (tau*j/12 for j in range(12))],.0075,'rope',True,6); pack('drift-float',.62)
# --- nautilus, standing half in the sand
begin('drift-nautilus')
with at(0,.115,0,0,.35,0):
    v,f,tone=[],[],[]; m,n=52,16
    for j in range(m+1):
        t=j/m; a=t*tau*1.52+.9; g=.030*2.72**(t*1.66);
        for i in range(n): b=i*tau/n; r=g*(1+.98*cos(b)*.92); v.append((-r*cos(a),r*sin(a),g*1.02*sin(b)))
    for j in range(m):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i)); tone.append(1 if j<m*.80 and (j+abs(((i+.5)/n*2)-1)*5)%6<2.6 and (i<n*.42 or i>=n*.58) else 0)
    me=bpy.data.meshes.new('Nautilus'); me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=finish(me,'Nautilus',None,1.3)
    for q in ('shellwhite','nautstripe'): o.data.materials.append(material(q))
    for p in o.data.polygons: p.material_index=tone[p.index]
    a=tau*1.52+.9; g=.030*2.72**1.66; ring=[(-g*(1+.90*cos(b))*cos(a),g*(1+.90*cos(b))*sin(a),g*1.02*sin(b)) for b in (tau*i/20 for i in range(20))]
    pipe('Lip',ring,.007,'nacre',True,6); mesh('Inside',[(x*.93+.004,y*.93,z*.92) for x,y,z in ring],[tuple(range(20))],'nacre')
    for s in (-1,1): ball('Navel',0,0,s*.030,.020,'nautstripe',.020,.010,12,8)
pack('drift-nautilus',.8)
# --- open oyster with its pearl
begin('drift-pearl')
rough=lambda r,a: 0 if r>0 else 1
lower=valve('Shell',.135,.165,.050,4,.7,rough,['oyster','nacre'])
lower.data.transform(Matrix.Diagonal((1,1,-1,1))); lower.data.flip_normals(); lower.data.transform(Matrix.Translation((0,0,.058)))
with at(0,.062,-.070,-1.72): valve('Shell',.135,.165,.050,4,.7,rough,['oyster','nacre'])
ball('Bed',0,.050,.020,.088,'nacre',.012,.078,20,8); ball('Pearl',.004,.086,.030,.036,'pearl',seg=22,rings=14); pack('drift-pearl',.8)


# =========================== rods, along +Z from the hand, and the float
def rod(i, long, blank, reelmat):
    begin('rod-%d'%i)
    pipe('Grip',[(0,0,-.26),(0,0,-.24),(0,0,-.10),(0,0,-.06),(0,0,.10),(0,0,.14)],[.014,.021,.019,.015,.018,.012],'cork',n=10); ball('Butt',0,0,-.265,.021,'floatblack',seg=10,rings=6)
    pipe('Seat',[(0,0,-.09),(0,0,.02)],.0185,reelmat,n=10)
    k=22; pipe('Blank',[(0,0,.12+(long-.12)*j/k) for j in range(k+1)],[.0115*(1-j/k)+.0028 for j in range(k+1)],blank,n=8); pipe('Tip',[(0,0,long-.13),(0,0,long)],[.0052,.0042],'tip',n=6)
    for j in range(5+i):
        z=.42+(long-.45)*(j/(4+i))**.85; r=.022*(1-j/(5+i))+.007
        pipe('Wrap',[(0,0,z-.022),(0,0,z+.022)],.0125*(1-z/long)+.0050,'wrap',n=8); pipe('Guide',[(r*cos(a),-.012-r-r*sin(a)*1,z) for a in (tau*q/10 for q in range(10))],.0026,'reel',True,5)
    if i: # a spinning reel below the hand
        pipe('Foot',[(0,-.015,-.035),(0,-.070,-.030)],.008,'reel',n=7); ball('Gear',0,-.085,-.040,.030,'reel',.028,.036,12,8)
        with at(0,-.085,.018,half): lathe('Spool',[(.018,-.040),(.034,-.036),(.034,-.028),(.024,-.024),(.024,.012),(.034,.016),(.030,.026),(0,.028)],reelmat,16)
        pipe('Crank',[(.028,-.085,-.040),(.062,-.085,-.040),(.066,-.045,-.040)],.006,'reel',n=6); ball('Knob',.074,-.043,-.040,.013,'cork',seg=8,rings=6)
        pipe('Bail',spline([(-.036,-.085,.010),(-.030,-.125,.040),(.030,-.125,.040),(.036,-.085,.010)],4,False),.003,'steel' if 'steel' in finishes else 'reel',n=5)
    pack('rod-%d'%i,1)
rod(0,1.75,'blank0','reel'); rod(1,2.05,'blank1','reel'); rod(2,2.30,'blank2','reelgold')
begin('bobber')
lathe('Float',[(0,-.110),(.010,-.105),(.012,-.070),(.034,-.030),(.040,.000)],'floatblack',16,cap=False); lathe('Float',[(.040,.000),(.036,.030),(.020,.058)],'floatred',16,cap=False); lathe('Float',[(.020,.058),(.012,.075),(.011,.120)],'floatyellow',12,cap=False); lathe('Float',[(.011,.120),(.013,.150),(.013,.215),(0,.222)],'floatred',12,cap=False); pack('bobber',1)
save('fishing')
