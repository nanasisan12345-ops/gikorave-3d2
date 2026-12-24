"""School furniture and shopping street models. References in SHOP_REFERENCES.md.
The school building and the gymnasium are made by schoolyard.py.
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
