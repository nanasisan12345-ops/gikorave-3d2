"""The drinks of the bars: a glass for each, its garnish, the ice, the coaster and the vessels
they are poured from. The inside of every glass is described in src/bar-glasses.json, so that
the game can fill it exactly; shapes and garnishes follow SHOP_REFERENCES.md. Run:
blender -b --factory-startup --python tools/blender/drinks.py"""
import json
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'glass': ('dfeaf0',0,.08,0), 'ice': ('eaf6ff',0,.12,.35), 'steel': ('cfd5db',1,.20,0), 'copper': ('e58a50',.55,.26,.18), 'copperdark': ('b05e32',.55,.34,.12), 'brass': ('e0ac48',1,.24,0),
    'rindlemon': ('f7cd21',0,.42,0), 'pithlemon': ('fdf3bf',0,.6,0), 'fleshlemon': ('ffe04a',0,.18,.35),
    'rindlime': ('3f9a2e',0,.42,0), 'pithlime': ('eaf5c4',0,.6,0), 'fleshlime': ('a6d84a',0,.18,.35),
    'rindorange': ('f58a1c',0,.42,0), 'pithorange': ('ffe9bd',0,.6,0), 'fleshorange': ('ffa632',0,.18,.35),
    'mint': ('4db04a',0,.55,0), 'mintdark': ('2c7d38',0,.55,0), 'olive': ('9aa33a',0,.25,0), 'pimento': ('d8352a',0,.3,0),
    'cherry': ('c3122a',0,.10,0), 'stalk': ('6b7a2c',0,.6,0), 'ume': ('a9a23c',0,.25,0), 'salt': ('fdfcf6',0,.85,.35),
    'straw': ('fff4e2',0,.7,0), 'strawred': ('df3b3b',0,.7,0), 'strawgreen': ('2f9d6a',0,.7,0),
    'china': ('f7f2e6',0,.22,0), 'chinablue': ('2f57b8',0,.25,0),
    'whiskyglass': ('7a3c12',0,.10,0), 'ginglass': ('1f7a58',0,.10,0), 'rumglass': ('bcd3da',0,.10,0), 'beerglass': ('5b2f12',0,.10,0), 'sodaglass': ('8fd0dc',0,.10,0), 'juiceglass': ('ff9d22',0,.14,0),
    'label': ('f4e6c2',0,.7,0), 'labelred': ('b3262c',0,.6,0), 'labelgold': ('e6b44a',.7,.3,0), 'cork': ('c99a63',0,.85,0), 'coastered': ('9c2b2f',0,.8,0), 'coaster': ('e9d3a8',0,.85,0),
    'stardust': ('ffe27a',0,.35,.35),
})
glasses = json.loads((Path(__file__).resolve().parents[2]/'src/bar-glasses.json').read_text(encoding='utf-8'))


def shell(name):
    """Base, outside, rim and inside in one closed line."""
    g = glasses[name]; inner, wall = g['inner'], g['wall']; low = inner[0][1]
    if 'stem' in g:
        s = g['stem']
        out = [(0,0),(s,0),(s+.001,.002),(s*.55,.005),(.009,.010),(.0052,.020),(.0045,low-.022),(.0065,low-.010),(max(.010,inner[1][0]*.75),low-.004)]
    else:
        r = inner[1][0]+wall
        out = [(0,0),(r-.003,0),(r,.003)]
    out += [(r+wall, max(h,.004)) for r,h in inner[2 if 'stem' in g else 2:]]
    top = inner[-1]
    return out+[(top[0]+wall*.5, top[1]+wall*.5)]+[(r,h) for r,h in inner[::-1]]


def fluted(name, ring, ribs, deep, lo, hi, n=72):
    """Lathe whose outside is cut into upright facets between lo and hi."""
    o = lathe(name, ring, None, n)
    inv = (C@frame[-1]).inverted(); m = C@frame[-1]
    for v in o.data.vertices:
        p = inv@v.co; r = sqrt(p.x**2+p.z**2)
        if r < .058 or not lo <= p.y <= hi: continue
        k = 1-deep*(.5+.5*cos(ribs*atan2(p.x,p.z)))
        v.co = m@Vector((p.x*k,p.y,p.z*k))
    return o


def slice_of(fruit, r, d=.007, part=1):
    """A cut slice standing in the x-y plane, its rind round the edge."""
    n = 40
    def disc(q, a0=0, a1=1): return [(q*cos(t),q*sin(t)) for t in (tau*(a0+(a1-a0)*i/n) for i in range(n+(a1-a0 < 1)))]
    whole = part == 1
    plate('Rind',[disc(r,0,part)],d,'rind'+fruit,.0012,1,-d/2)
    plate('Pith',[disc(r*.91,0,part)],d+.0012,'pith'+fruit,.0002,1,-d/2-.0006)
    count = 8 if whole else 5
    for i in range(count):
        a, b = tau*part*(i+.07)/count, tau*part*(i+.93)/count
        wedge = [(r*.14*cos((a+b)/2),r*.14*sin((a+b)/2))]+[(r*.82*cos(a+(b-a)*j/5),r*.82*sin(a+(b-a)*j/5)) for j in range(6)]
        plate('Flesh',[wedge],d+.0026,'flesh'+fruit,.0009,1,-d/2-.0013)


def on_rim(name, turn, fruit, r, part=1, sink=.45):
    top, h = glasses[name]['inner'][-1]
    with at(top*sin(turn), h+r*(1-sink)-(.0 if part == 1 else r*.35), top*cos(turn), 0, turn+half*.72, 0):
        with at(0,0,0,0,0,.35): slice_of(fruit, r, part=part)


def leaf(s, mat):
    loop = spline([(0,0),(.32,.22),(.40,.50),(.26,.82),(0,1.05),(-.26,.82),(-.40,.50),(-.32,.22)],3)
    n, v, f = len(loop), [], []
    for z in (0,.03): v += [(x*s, y*s, s*(z+.42*abs(x)-.35*(y-.4)**2)) for x,y in loop]
    v += [(0,.5*s,-.02*s),(0,.5*s,.02*s)]
    for i in range(n): j=(i+1)%n; f += [(i,j,n+j,n+i),(j,i,2*n),(n+i,n+j,2*n+1)]
    mesh('Leaf',v,f,mat,.9)
    pipe('Vein',[(0,.06*s,-.02*s),(0,.5*s,.032*s),(0,.98*s,-.09*s)],.014*s,'mint' if mat == 'mintdark' else 'mintdark',n=4)


def sprig(s):
    pipe('Stem',[(0,-s*1.5,0),(.05*s,-.5*s,0),(0,.3*s,0)],.06*s,'mintdark',n=6)
    for k,(n,h,lean,size) in enumerate(((4,-.35,1.25,1.0),(4,.02,.85,.9),(3,.30,.42,.7))):
        for i in range(n):
            with at(0,h*s,0,0,i*tau/n+k*.7):
                with at(0,0,.02*s,lean): leaf(s*size,'mint' if (i+k)%2 else 'mintdark')


def straw(x, z, lean, length, stripe, r=.0042):
    with at(x,.02,z,0,0,lean):
        n = 14
        for i in range(n): pipe('Straw',[(0,length*i/n,0),(0,length*(i+1)/n,0)],r,'straw' if i%2 else stripe,n=10,caps=i in (0,n-1))


def cherry(x, y, z, r=.013):
    ball('Cherry',x,y,z,r,'cherry',r*.94,seg=16,rings=12)
    pipe('Stalk',spline([(x,y+r*.8,z),(x+.004,y+r*2,z),(x+.014,y+r*3.3,z+.004)],4,False),.0011,'stalk',n=5)


# =============================================================== the glasses
for name in glasses:
    begin('drink-'+name)
    if name == 'mule':
        lathe('Mug',shell(name),'copper',48)
        for h in (.030,.094): lathe('Band',[(.0552,h),(.0566,h+.002),(.0552,h+.004)],'copperdark',48,cap=False)
        pipe('Handle',spline([(.053,.100,0),(.078,.106,0),(.092,.082,0),(.086,.046,0),(.053,.030,0)],6,False),.0052,'brass',n=12)
        for h in (.100,.030): ball('Rivet',.056,h,0,.0075,'brass',seg=12,rings=8)
    elif name == 'sake':
        lathe('Cup',shell(name),'china',36)
        lathe('Blue ring',[(.0335,.033),(.0352,.036),(.0362,.041),(.0350,.041)],'chinablue',36,cap=False)
        for r in (.0125,.0065): lathe('Bullseye',[(r-.0016,.0088),(r-.0016,.0098),(r+.0016,.0098),(r+.0016,.0088)],'chinablue',28,cap=False)
    elif name == 'beer':
        fluted('Mug',[(0,0),(.060,0),(.066,.004),(.066,.020),(.066,.0201),(.066,.060),(.066,.110),(.066,.150),(.066,.1501),(.064,.160),(.064,.200),(.060,.204),(.056,.200),(.056,.120),(.056,.030),(.050,.016),(0,.016)],10,.085,.0200,.1502)
        for m in ('glass',): group.objects[0].data.materials.clear(); group.objects[0].data.materials.append(material(m))
        pipe('Handle',spline([(.060,.166,0),(.086,.172,0),(.106,.150,0),(.108,.095,0),(.094,.048,0),(.060,.040,0)],6,False),.0088,'glass',n=12)
    else:
        lathe('Glass',shell(name),'glass',48)
    pack('drink-'+name)

# =============================================================== what goes on top
begin('drink-highball-trim'); on_rim('highball',.75,'lemon',.030); pack('drink-highball-trim')
begin('drink-mule-trim'); on_rim('mule',-.75,'lime',.029); pack('drink-mule-trim')
begin('drink-umeshu-trim')
ball('Plum',.020,.040,.018,.021,'ume',.020,seg=20,rings=14); pipe('Crease',[(.020+.0213*sin(a),.040+.0203*cos(a),.018+.004) for a in (i*.25-.2 for i in range(9))],.0012,'stalk',n=5)
pack('drink-umeshu-trim')
begin('drink-mojito-trim')
with at(-.014,.192,.004,.1,.4,.18): sprig(.036)
with at(.024,.100,.030,.2,.5,.3): slice_of('lime',.024,.005)
for i,(x,y,z,a) in enumerate(((-.022,.060,.028,.4),(.028,.052,-.020,2.1),(-.010,.125,.036,4.0),(.004,.036,.030,5.2))):
    with at(x,y,z,.9,a,a): leaf(.026,'mint' if i%2 else 'mintdark')
straw(-.006,-.010,-.13,.225,'strawgreen')
pack('drink-mojito-trim')
begin('drink-martini-trim')
# The pick leans from the bottom of the cone over the rim.
a, b = Vector((-.012,.134,.004)), Vector((.088,.226,.010)); way = b-a
pipe('Pick',[a,b],.0014,'steel',n=8); ball('Pick head',*b,.0045,'steel',seg=10,rings=8)
for t in (.36,.60):
    p = a+way*t
    with at(p.x,p.y,p.z,0,0,atan2(way.y,way.x)):
        ball('Olive',0,0,0,.0150,'olive',.0125,.0125,18,12); ball('Pimento',.0128,0,0,.0052,'pimento',seg=10,rings=8)
pack('drink-martini-trim')
begin('drink-margarita-trim')
R, H = glasses['margarita']['inner'][-1]; R += .0013
arc = [half*.25+i*pi/40 for i in range(41)]
pipe('Salt',[(R*sin(t),H+.0006,R*cos(t)) for t in arc],.0040,'salt',n=8)
for i in range(130):
    t = half*.25+pi*((i*.618)%1); u = i*2.4
    rbox('Grain',(R+.0040*cos(u))*sin(t),H+.0006+.0040*sin(u),(R+.0040*cos(u))*cos(t),.0024,.0024,.0024,'salt',0)
on_rim('margarita',-.75,'lime',.028)
pack('drink-margarita-trim')
begin('drink-sunrise-trim')
on_rim('sunrise',.75,'orange',.036,.5,.2); cherry(-.018,.205,.018); straw(-.004,-.006,-.10,.262,'strawred')
pack('drink-sunrise-trim')
begin('drink-oldfash-trim')
with at(-.030,.094,.020,.3,.3,.5):
    v, f, k = [], [], 22
    for i in range(k+1):
        t = i/k; a = t*2.9
        for w in (-.008,.008):
            for d in (0,.0022): v.append(((.020+d)*cos(a)-.004, w+.022*t, (.020+d)*sin(a)))
    for i in range(k): q = i*4; f += [(q,q+2,q+6,q+4),(q+1,q+5,q+7,q+3),(q,q+4,q+5,q+1),(q+2,q+3,q+7,q+6)]
    f += [(0,1,3,2),(k*4,k*4+2,k*4+3,k*4+1)]
    mesh('Peel',v,f,'rindorange',.9)
cherry(.030,.098,.024)
pack('drink-oldfash-trim')
begin('drink-secret-trim')
with at(0,0,0,-half): plate('Star peel',[star(0,0,.026,.46)],.0035,'rindlemon',.0012,2,0)
for i in range(16):
    a = i*2.4; r = .010+.034*sqrt(i/16)
    ball('Dust',r*sin(a),.0024,r*cos(a),.0013,'stardust',seg=6,rings=4)
pack('drink-secret-trim')

# =============================================================== ice and coaster
begin('drink-ice'); rbox('Cube',0,0,0,.029,.029,.029,'ice',.005,3); pack('drink-ice')
begin('drink-bigice'); rbox('Block',0,0,0,.058,.058,.058,'ice',.008,3); pack('drink-bigice')
begin('drink-iceball'); ball('Ball',0,0,0,.035,'ice',seg=28,rings=20); pack('drink-iceball')
begin('drink-coaster')
with at(0,0,0,-half):
    plate('Coaster',[oval(0,0,.078,n=48)],.004,'coaster',.001,1); plate('Ring',[oval(0,0,.075,n=48),oval(0,0,.070,n=48)],.0046,'coastered',.0003,1)
    plate('Cat',[spline(scaled(catface,.075,0,-.004),2)],.0045,'coastered',.0003,1)
pack('drink-coaster')

# =============================================================== vessels, the lip at 0,0,0 and the body below
def bottle(name, glass, body, neck, high, tall, label='label', band='labelred', stopper=True):
    begin('drink-'+name)
    lathe('Bottle',[(.0085,-.004),(.0085,0),(.0135,0),(.0135,-.012),(neck,-.016),(neck,-high),(body*.80,-high-.034),(body,-high-.058),(body,-tall+.006),(body-.006,-tall),(0,-tall+.006)],glass,32)
    if label:
        a, b = -high-.075, -tall+.030
        lathe('Label',[(body,a),(body+.0009,a),(body+.0009,b),(body,b)],label,32,cap=False)
        for h in (a-.010,b+.008): lathe('Label band',[(body+.0009,h),(body+.0016,h),(body+.0016,h-.006),(body+.0009,h-.006)],band,32,cap=False)
        with at(0,(a+b)/2,body+.0012): paw(0,0,0,.022,band,.0016,0,2,8)
    pack('drink-'+name)
bottle('whisky','whiskyglass',.042,.0135,.070,.300,band='labelgold')
bottle('gin','ginglass',.039,.0130,.085,.310)
bottle('rum','rumglass',.038,.0130,.080,.300,band='chinablue')
bottle('beerbottle','beerglass',.037,.0135,.080,.290,band='labelgold')
bottle('soda','sodaglass',.032,.0125,.060,.215,band='chinablue')
begin('drink-juice')
lathe('Carafe',[(.030,-.004),(.033,0),(.036,0),(.030,-.020),(.026,-.050),(.046,-.105),(.052,-.150),(.048,-.200),(.044,-.206),(0,-.204)],'juiceglass',36); lathe('Neck',[(.0365,0),(.0305,-.020),(.0265,-.048),(.0285,-.056)],'rumglass',36,cap=False)
pack('drink-juice')
begin('drink-tokkuri')
lathe('Flask',[(.011,-.012),(.015,0),(.020,0),(.0135,-.020),(.0145,-.038),(.036,-.074),(.043,-.108),(.038,-.142),(.034,-.146),(0,-.143)],'china',36)
for r,h in ((.0415,-.090),(.0432,-.104),(.0424,-.120)): lathe('Blue band',[(r-.0010,h+.004),(r+.0009,h+.003),(r+.0009,h-.003),(r-.0014,h-.004)],'chinablue',36,cap=False)
pack('drink-tokkuri')
begin('drink-shaker')
lathe('Shaker',[(.012,-.004),(.014,0),(.019,0),(.021,-.006),(.022,-.030),(.040,-.052),(.046,-.066),(.0465,-.090)],'steel',40,cap=False); lathe('Seam',[(.0465,-.088),(.0485,-.090),(.0485,-.097),(.0465,-.099)],'steel',40,cap=False)
lathe('Shaker body',[(.0465,-.098),(.045,-.160),(.036,-.232),(.033,-.236),(0,-.233)],'steel',40)
pack('drink-shaker')
begin('drink-shakercap'); lathe('Cap',[(.0205,-.006),(.0215,-.004),(.0210,.020),(.0150,.030),(0,.033)],'steel',32); pack('drink-shakercap')
begin('drink-mixer')
lathe('Tin',[(.048,0),(.051,0),(.050,-.006),(.040,-.150),(.037,-.154),(0,-.150)],'steel',40); lathe('Inside',[(.048,0),(.037,-.146),(0,-.146)],'steel',40)
lathe('Strainer',[(0,.003),(.044,.003),(.046,0),(0,0)],'steel',32); pipe('Spring',[((.046+.003*sin(i*1.9))*sin(i*tau/60),.002+.003*cos(i*1.9),(.046+.003*sin(i*1.9))*cos(i*tau/60)) for i in range(60)],.0011,'steel',True,4)
pack('drink-mixer')
save('drinks')
