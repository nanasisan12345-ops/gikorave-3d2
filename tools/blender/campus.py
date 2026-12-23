"""Original school and shopping street models. References in SHOP_REFERENCES.md.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/campus.py
"""
from pathlib import Path
exec((Path(__file__).parent/'scenery.py').read_text(encoding='utf-8'))

wall, white, ochre, wood, teal = 'e8dbbe','fff5df','be7543','79432e','286861'
sky, steel, stone = '6895a1','385062','98877a'

def panes(x,y,z,w,h,n,shade):
    box('Recess',x,y,z,w+.12,h+.12,.12,steel)
    for j in range(n):
        a=x+((j+.5)/n-.5)*w
        box('Glass',a,y,z+.077,w/n-.058,h,.041,shade)
    box('Transom',x,y+h*.24,z+.118,w,.047,.036,steel)
    box('Sill',x,y-h*.5-.058,z+.095,w+.19,.102,.26,white)

def doors(z):
    box('Reveal',0,1.397,z,3.65,2.79,.22,ink)
    for i in [-1.5,-.5,.5,1.5]:
        x=.844*i
        box('Sliding door',x,1.33,z+.136,.82,2.52,.074,steel)
        for y,h in [(1.774,1.397),(.655,.596)]:
            box('Safety glass',x,y,z+.181,.706,h,.041,'57818b' if abs(i)<1 else '91b0ac')
        if abs(i)<1:box('Pull',x*.3,1.19,z+.245,.052,.65,.088,gold)
    box('Landing',0,.048,z+.4,4.57,.096,.97,stone)
    box('Tactile strip',0,.108,z+.681,3.82,.02,.28,'e6ac39')

begin('Giko school')
box('Three storeys',0,4.65,-3.4,19.4,9.3,6.8,wall)
for i in range(3):
    y=i*3.05
    for j in range(-3,4):
        x=j*2.726
        if i or abs(j)>1:
            panes(x,y+1.748,.066,2.29,1.86,4,sky if (i+j)%4 else 'glow_eac992')
        if j:
            box('Column',x-(1 if j>0 else -1)*1.36,y+1.52,.129,.176,3.01,.292,white)
    box('Eave',0,y+3.013,.207,19.69,.184,.776,white)
    box('Apron',0,y+.165,.05,19.52,.327,.23,stone)
    for s in [-1,1]:
        for j in range(4):
            box('End glass',s*9.713,y+1.86,-4.57+.78*j,.069,1.49,.711,sky)
        box('Downpipe',s*9.46,y+1.52,.31,.133,3.06,.123,steel)
box('Flat roof',0,9.401,-3.19,19.98,.198,7.89,steel)
box('Stair head',-4.43,10.12,-4.51,4.42,1.49,3.72,wall)
box('Cap',-4.43,10.91,-4.51,4.65,.15,3.91,steel)
for i in range(-9,10):box('Fence',i,10.025,-.44,.046,1.09,.047,steel)
for y in [9.88,10.537]:box('Rail',0,y,-.44,18.19,.049,.049,steel)
for s in [-1,1]:
    panes(2.77*s,1.45,.09,1.386,2.2,2,'glow_efc282')
    box('Post',s*3.56,1.6,1.115,.269,3.2,.28,wood)
    box('Foot',s*3.56,.29,1.115,.323,.58,.346,stone)
doors(.16)
box('Covered entrance',0,3.226,.961,8.01,.382,2.029,wood)
box('Copper fascia',0,3.417,.968,8.18,.128,2.13,teal)
for i in range(-14,15):box('Soffit',i*.257,3.02,.933,.142,.077,1.82,ochre)
for s in [-1,1]:box('Lamp',2.14*s,2.971,1.2,1.738,.049,.154,warm)
export('academy',0)

begin('Field house')
box('Hall',0,3.42,-4.1,11.26,6.84,8.2,wall)
extrude('Gable',[(-5.63,6.82),(5.63,6.82),(0,8.178)],-4.1,8.2,wall)
for s in [-1,1]:
    beam('Verge',(0,8.25,.36),(s*5.98,6.82,.36),.21,steel)
    verts=[(0,8.28,.43),(0,8.28,-8.6),(s*6.03,6.84,-8.6),(s*6.03,6.84,.43)]
    part('Roof',verts,[(0,1,2,3) if s<0 else (3,2,1,0)],'386471')
    for i in range(6):box('Wooden louvres',s*(2.751+.423*i),1.81,.173,.169,3.586,.281,ochre)
    panes(s*3.38,5.468,.071,3.673,1.52,5,sky)
box('Eave',0,3.35,.626,5.45,.272,1.401,teal)
doors(.08)
export('gymhall',-18)

begin('School shoe racks')
for j in range(6):box('Birch shelf',0,.101+j*.344,0,3.59,.063,.511,ochre)
for j in range(9):box('Divider',(j-4)*.44,.939,0,.047,1.798,.52,wood)
box('Shadow',0,.944,-.25,3.55,1.81,.061,ink)
for i in range(8):
    for j in range(5):
        if (i*7+j*3)%5<2:continue
        for s in [-1,1]:
            x=.44*(i-3.5)+s*.087
            box('Uwagutsu',x,.184+j*.344,.04,.131,.105,.316,white)
            box('Cap',x,.177+j*.344,.178,.138,.082,.105,teal if i%2 else 'b14035')
export('cubbies',-30)

begin('School desk')
box('Laminated top',0,.714,0,1.617,.088,.785,'d7a167')
box('Tray',0,.55,-.042,1.394,.04,.581,steel)
for s in [-1,1]:
    box('Tray end',s*.67,.617,-.042,.04,.16,.581,steel)
    box('Tubular base',s*.633,.069,0,.08,.071,.666,'78828a')
    for j in [-1,1]:
        beam('Leg',(s*.633,.07,.24*j),(s*.633,.689,.18*j),.061,'78828a')
        box('Rubber foot',s*.633,.048,j*.321,.091,.096,.104,iron)
    beam('Bag hook',(s*.727,.683,0),(s*.759,.542,.022),.035,iron)
export('pupildesk',-34)

begin('Suspended basketball hoop')
box('Board',0,0,0,1.96,1.246,.091,white)
for s in [-1,1]:
    beam('Truss',(s*.77,.45,-.09),(s*.392,2.47,-.53),.065,steel)
    beam('Truss',(s*.77,.45,-.09),(-s*.392,2.47,-.53),.047,steel)
    box('Target',s*.38,-.044,.058,.045,.596,.021,ink)
    box('Target',0,-.044+s*.28,.058,.78,.047,.021,ink)
box('Mount',0,-.338,.151,.28,.089,.198,iron)
def rim(j,t):
    a=tau*j/16
    return (.343*cos(a)*t,-.34-(1-t)*1.29,.489+.343*sin(a)*t)
for j in range(16):
    beam('Rim',rim(j,1),rim(j+1,1),.046,'dd4b1a')
    for s in [-1,1]:beam('Net',rim(j,1),rim(j+s*2,.62),.014,cream)
export('basket',-38)

# Infill frontages with period copper, timber and modern tiled parapets.
for kind,paint in enumerate([wood,teal,'d0af84']):
    begin(['Timber eaves','Copper parapet','Corner shop'][kind])
    box('House',0,3.37,-2.93,6.44,6.74,5.86,wall)
    box('Facade',0,3.41,.05,6.45,6.69,.15,paint)
    for s in [-1,1]:
        panes(s*1.483,5.188,.171,2.54,1.79,4,'glow_e0b680' if kind!=2 else sky)
        panes(s*2.088,1.471,.148,1.872,2.077,3,'glow_ffd291')
        box('Door',s*.494,1.242,.195,.952,2.478,.161,ink)
        box('Pane',s*.494,1.541,.287,.821,1.616,.054,'50717b')
        box('Handle',s*.165,1.19,.374,.056,.47,.091,gold)
        box('Reveal',s*3.092,3.39,.181,.164,6.692,.268,white)
        if kind==0:
            for j in range(8):box('Lattice',s*(1.21+j*.25),1.47,.321,.053,2.11,.087,wood)
            for j in range(3):box('Eave bracket',s*(.66+j*.933),2.642,.526,.138,.19,.832,wood)
        if kind==1:
            for j in range(8):box('Copper rib',s*(.277+j*.366),6.737,.173,.021,.951,.064,'448d82')
            box('Crown',s*1.399,7.023,.13,2.92,.312,.162,teal)
    box('Canopy',0,2.872,.583,6.61,.249,1.291,steel)
    box('Soffit',0,2.731,.72,5.61,.06,.201,warm)
    box('Coping',0,6.78,-2.72,6.68,.229,6.57,steel)
    box('Foundation',0,.12,.07,6.523,.241,.23,stone)
    if kind==0:
        for i in range(-16,17):beam('Tile',(i*.201,3.254,.12),(i*.201,2.988,1.24),.092,'58647b')
    export(['nagaya','copper','corner'][kind],10+kind*8)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'campus.blend'),compress=True)
