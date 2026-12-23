"""Blender -b --factory-startup --python tools/blender/subway.py
A modular electric multiple unit. The aisle is on local +Z.
"""
from pathlib import Path
exec((Path(__file__).parent/'scenery.py').read_text(encoding='utf-8'))
silver,white,band,seat,handle='9eabb6','f7f4e9','0c978f','187686','fa8d37'
charcoal='2e3c49'
def rounded(name,x,y,z,w,h,r,d,col):
    pts=[]
    for i,(a,b) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
        for j in range(5):
            t=pi*(i+j/4)/2
            pts.append((x+a*(w/2-r)+r*cos(t),y+b*(h/2-r)+r*sin(t)))
    extrude(name,pts,z,d,col)
def outer(w):
    for y,h,col in [(.48,.19,band),(.62,.06,gold),(2.98,.09,band)]:
        box('Route stripe',0,y,-.108,w,h,.026,col)
    box('Roof trim',0,3.12,-.07,w,.09,.21,silver)
    box('Kick plate',0,.135,.091,w,.185,.04,silver)
def strap(x,h):
    box('Hanger',x,(2.86+h)/2,.965,.052,2.86-h,.043,charcoal)
    box('Fastener',x,h,.965,.084,.087,.068,silver)
    points=[(x+a,h+b,.965) for a,b in [(0,0),(.139,-.177),(.117,-.221),(-.117,-.221),(-.139,-.177),(0,0)]]
    for a,b in zip(points,points[1:]):beam('Grip',a,b,.037,handle)
begin('Three seat bay')
for y,h in [(.626,1.25),(2.753,.794)]:box('Side wall',0,y,0,3,h,.18,white)
for s in (-1,1):
    box('Pillar',s*1.412,1.81,0,.176,1.15,.18,white)
    box('Partition edging',s*1.42,.79,.486,.063,1.094,.83,silver)
    box('Partition insert',s*1.42,.785,.5,.067,.964,.734,white)
    beam('Vertical stanchion',(s*1.422,.38,.935),(s*1.422,2.79,.935),.046,silver)
    beam('Shelf bracket',(s*1.42,2.38,.119),(s*1.42,2.75,.901),.059,silver)
for s in (-1,1):
    for r,w,h,c in [(.156,2.689,1.158,charcoal),(.137,2.587,1.056,silver)]:
        corners=[]
        for i,(a,b) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for j in range(4):
                t=pi*(i+j/3)/2
                corners.append((a*(w/2-r)+r*cos(t),1.8+b*(h/2-r)+r*sin(t),s*.103))
        for j,p in enumerate(corners):beam('Window gasket',corners[j-1],p,.066,c)
    box('Glass bead',0,2.021,.183*s,2.54,.035,.014,charcoal)
outer(3)
box('Heater',0,.235,.442,2.73,.34,.576,silver)
for j in range(4):box('Return vent',0,.146+j*.052,.739,2.33,.022,.034,charcoal)
for j in [-1,0,1]:
    u=.91*j
    rounded('Bucket seat',u,.473,.56,.902,.169,.065,.826,seat)
    rounded('Seat back',u,.922,.222,.898,.844,.125,.195,seat)
    box('Piping',u,.488,.977,.811,.026,.021,'74ccbc')
    for l in range(4):
        box('Jacquard',u-.285+.188*l,.867,.322,.032,.548,.014,'26889b')
    strap(u,2.447 if j else 2.31)
for z in [.221,.852]:box('Rack rail',0,2.495,z,2.973,.066,.068,silver)
box('Handrail',0,2.86,.966,3,.058,.06,silver)
box('Advertisement rail',0,2.936,.143,2.73,.065,.123,silver)
export('rail-bay',-4)

begin('Door frame')
for s in [-1,1]:
    box('Seal',s*.966,1.21,0,.062,2.424,.165,charcoal)
    box('Safety yellow',s*.951,1.275,.108,.044,2.282,.034,'ffcc3d')
    box('Open indicator',s*.87,2.52,.123,.067,.194,.067,'glow_75ffb2')
    beam('Grab rail',(s*.918,1.931,.181),(s*.918,.63,.181),.043,silver)
    strap(s*.49,2.492)
box('Lintel',0,2.776,0,2,.724,.195,white)
box('Display bezel',0,2.785,.107,1.482,.521,.102,charcoal)
box('Destination bezel',0,2.757,-.117,1.64,.47,.107,iron)
box('Handrail',0,2.86,.966,2,.058,.06,silver)
for z in [-.081,0,.081]:box('Threshold',0,.019,z,2,.024,.06,silver)
export('rail-portal',0)

begin('Closed sliding doors')
for s in [-1,1]:
    x=s*.463
    box('Steel leaves',x,1.216,0,.908,2.396,.088,silver)
    box('Yellow edge',s*.048,1.233,.052,.047,2.33,.017,'ffcf53')
    rounded('Black rubber',x,1.624,.053,.699,1.15,.139,.038,iron)
    rounded('Glass',x,1.624,.082,.632,1.079,.117,.025,'395166')
    box('Caution sticker',x,1.281,.107,.42,.079,.024,'ffec99')
    box('Door trim',x,.38,.064,.893,.116,.046,band)
export('rail-leaves',3)

begin('Platform gate')
box('Pedestal',0,.051,0,.431,.102,1.573,iron)
box('Gate',0,.532,0,.394,.942,1.54,silver)
box('Reader',0,1.048,0,.406,.127,1.56,charcoal)
box('IC pad',0,1.121,.511,.282,.028,.295,'glow_54ddff')
box('Indicator',0,.76,.785,.242,.205,.026,iron)
for s in [-1,1]:beam('Proceed',(s*.089,.716,.805),(0,.83,.805),.037,'glow_64efc8')
export('rail-gate',5)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'subway.blend'),compress=True)
