"""Convenience store fittings and goods.
Blender -b --factory-startup --python tools/blender/konbini.py"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
wood,edge,dark,white,pale='b0773c','8a5a2c','2b2a30','f4f2ec','fff6d8'
top,steel,grey='5a4640','a9b0b6','66666e'

# Double-sided snack gondola. Its long side runs along Z, as in the original room.
begin('Gondola')
box('Plinth',0,.11,0,1.42,.22,3.74,wood)
box('Toe kick',0,.03,0,1.44,.06,3.76,edge)
box('Spine',0,.79,0,.1,1.16,3.66,wood)
for s in [-1,1]:
    for y,d in [(.235,.64),(.62,.55),(.98,.46)]:
        box('Shelf',s*(.05+d/2),y,0,d,.036,3.62,'c98f50')
        box('Price rail',s*(.055+d),y+.012,0,.024,.075,3.62,white)
        for i in range(9):
            box('Price card',s*(.071+d),y+.012,-1.56+i*.39,.008,.052,.15,'ffd94a' if i%3 else 'ee5b4c')
    for i in range(12):
        beam('Hook',(s*.05,1.31,-1.6+i*.291),(s*.33,1.33,-1.6+i*.291),.014,dark)
box('Top tray',0,1.4,0,.82,.036,3.62,wood)
for s in [-1,1]:
    box('Tray lip',s*.41,1.42,0,.024,.07,3.62,edge)
    with Placed(0,0,s*1.87):
        side=[(-.27,0),(.27,0),(.27,1.42)]+[(.27*cos(i*pi/8),1.42+.2*sin(i*pi/8)) for i in range(1,8)]+[(-.27,1.42)]
        extrude('Rounded end panel',side,0,.09,edge)
export('konbini-gondola',0)

# Open chilled case. Glazed ends, lit shelves, timber canopy.
begin('Chilled case')
W,D=2.72,1.22
box('Base',0,.2,0,W,.4,D,wood)
box('Vent',0,.13,D/2+.006,W-.3,.12,.02,dark)
box('Back',0,1.12,-D/2+.04,W,1.5,.07,'dfe7ea')
box('Canopy',0,1.95,0,W,.42,D,wood)
box('Canopy top',0,2.17,0,W+.04,.03,D+.04,'d3a06a')
box('Lamp',0,1.72,D/2-.13,W-.16,.035,.09,'glow_f4fdff')
for y,d in [(.42,.98),(.86,.78),(1.28,.7)]:
    box('Chilled shelf',0,y,-D/2+.08+d/2,W-.1,.032,d,'e8eef0')
    box('Shelf rail',0,y+.018,-D/2+.09+d,W-.1,.07,.02,white)
    box('Shelf light',0,y-.022,-D/2+.06+d,W-.16,.012,.02,'glow_eafbff')
for s in [-1,1]:
    pane('End glass',s*(W/2-.012),1.08,0,D-.06,1.33,'glass_a8dfd6',pi/2)
    for z in [-D/2+.03,D/2-.03]:
        box('Glass edge',s*(W/2-.012),1.08,z,.03,1.34,.03,'62b98d')
export('konbini-cooler',4)

# Low ice cream island with nine baskets.
begin('Freezer island')
for s in [-1,1]:
    box('Long side',0,.36,s*1.04,2.42,.72,.1,wood)
    box('Short side',s*1.16,.36,0,.1,.72,1.98,wood)
    box('Long rim',0,.735,s*1.04,2.44,.045,.13,'caa06f')
    box('Short rim',s*1.16,.735,0,.13,.045,2.0,'caa06f')
    box('Inner rim',0,.7,s*.955,2.2,.05,.07,dark)
    box('Inner rim',s*1.075,.7,0,.07,.05,1.9,dark)
    box('Divider',s*.36,.62,0,.05,.18,1.9,dark)
    box('Divider',0,.62,s*.325,2.14,.18,.05,dark)
box('Basket floor',0,.52,0,2.2,.04,1.96,'3a3c46')
box('Kick',0,.03,0,2.45,.06,2.2,edge)
export('konbini-chest',8)

# Main counter, facing +Z. Hot case, steamer, till, card reader.
begin('Till counter')
L=7.3
box('Front',0,.44,0,L,.88,.88,pale)
box('Top',0,.92,0,L+.08,.085,.98,top)
box('Kick',0,.05,.42,L-.06,.1,.09,'cbbf9d')
for i in range(-3,4):
    box('Panel seam',i*1.04,.48,.443,.012,.72,.008,'d8cfae')
for i in range(2):
    box('Drawer',3.1,.66-i*.2,.448,.62,.17,.02,'fffbe9')
    box('Pull',3.1,.69-i*.2,.466,.17,.026,.02,'d99a7a')
box('Bag niche',2.36,.6,.442,.48,.4,.016,dark)
box('Bags',2.36,.52,.452,.38,.21,.012,'e9e4d2')
# Steamed bun case
with Placed(-2.75,.96,.06):
    box('Steamer base',0,.06,0,.86,.12,.64,top)
    box('Steamer cap',0,.78,0,.88,.12,.66,white)
    box('Steamer back',0,.42,-.29,.82,.62,.03,'eceff0')
    for y in [.2,.43]:
        box('Rack',0,y,0,.78,.018,.54,steel)
        for i in range(3):
            for j in range(2):
                turn('Bun',[(0,.085),(.04,.1),(.085,.07),(.11,.015)],'fffaf0',-.25+i*.25,y+.009,-.12+j*.24,8)
    for s in [-1,1]:
        for z in [-.29,.29]:box('Post',s*.4,.42,z,.035,.62,.035,steel)
    pane('Steamer glass',0,.42,.305,.8,.6,'glass_dff4f4')
# Fried food case with warm light
with Placed(-1.02,.96,.06):
    box('Case base',0,.07,0,2.05,.14,.74,dark)
    box('Case cap',0,.88,0,2.08,.13,.7,white)
    box('Case back',0,.48,-.33,1.98,.7,.03,'d8a75c')
    box('Heat lamp',0,.795,.1,1.86,.035,.16,'glow_ffd08a')
    for s in [-1,0,1]:
        for z in [-.33,.33]:box('Post',s*.99,.48,z,.05,.72,.05,dark)
    for y in [.15,.47]:
        box('Warming tray',0,y,0,1.9,.025,.6,'c9a26a')
        for i in range(8):
            u=-.81+i*.231
            for z in [-.12,.13]:
                if i<4:turn('Croquette',[(0,.06),(.04,.09),(.07,.055),(.075,.005)],'c97a26',u,y+.014,z,8,1.05,.8)
                elif i<6:
                    box('Skewer meat',u,y+.045,z,.15,.06,.11,'a9521f')
                    beam('Skewer',(u,y+.05,z+.05),(u,y+.05,z+.19),.014,'e6c48c')
                else:turn('Fried chicken',[(0,.05),(.05,.095),(.1,.06),(.11,.005)],'b8651d',u,y+.014,z,6)
    pane('Case glass',0,.48,.345,1.95,.68,'glass_ffe9c0')
# Notice stand, till, card reader, coin tray
with Placed(1.1,.96,.2):
    beam('Notice stand',(-.0,.0,.02),(-.0,.62,-.16),.03,dark)
    with Placed(0,.35,.03):
        obj=box('Notice frame',0,0,0,.5,.66,.03,dark)
        box('Notice sheet',0,0,.018,.43,.58,.008,white)
        for i in range(5):box('Notice line',0,.17-i*.075,.024,.3-.04*(i%2),.022,.004,'9aa4aa')
        box('Notice heading',0,.24,.024,.34,.05,.004,'e5823c')
with Placed(2.12,.96,-.04):
    box('Till drawer',0,.07,0,.62,.14,.6,grey)
    box('Till body',0,.2,-.09,.5,.14,.36,dark)
    beam('Screen arm',(0,.25,-.1),(0,.5,-.14),.06,dark)
    box('Customer screen',0,.55,-.09,.42,.28,.035,dark)
    box('Customer display',0,.55,-.071,.37,.23,.008,'glow_9fe0ea')
    box('Clerk screen',0,.55,-.17,.46,.32,.035,dark)
    for i in range(4):
        for j in range(3):box('Key',-.17+i*.075,.277,-.02-j*.06,.055,.018,.042,white if i else 'e37b50')
box('Card reader',2.72,1.01,.22,.17,.07,.23,dark)
box('Card reader light',2.72,1.048,.2,.12,.008,.09,'glow_7ee6a0')
box('Coin tray',1.72,.975,.3,.28,.02,.2,'5f8fb8')
box('Mat',1.72,.99,.3,.22,.012,.14,'39444f')
export('konbini-till',13)

# Wall counter behind the staff, facing +Z.
begin('Staff wall')
L=8.2
box('Cabinet',0,.43,0,L,.86,.7,'ffe7c6')
box('Aqua worktop',0,.89,.01,L+.02,.07,.76,'cdf0f3')
box('Upstand',0,1.03,-.345,L,.22,.03,'b9e0e3')
for i in range(-5,6):box('Door seam',i*.74,.46,.354,.012,.7,.008,'dcc49f')
def cigarettes(x,w,cols,seed):
    with Placed(x,.93,-.05):
        box('Rack back',0,.8,-.2,w,1.62,.05,'8d7bd4')
        for s in [-1,1]:box('Rack side',s*w/2,.8,-.02,.06,1.66,.42,'b3a3f0')
        box('Rack head',0,1.62,-.02,w+.06,.07,.42,'6f5cc0')
        for j in range(5):
            y=.05+j*.31
            box('Rack shelf',0,y,-.02,w-.05,.028,.34,'a8703a')
            for i in range(cols):
                c=['f6f3ea','223c86','c8382f','2f8a5a','e9c23c','23232b','79b6dc','e98fa8'][(i*3+j*5+seed)%8]
                u=(i-(cols-1)/2)*(w-.14)/cols
                box('Packet',u,y+.115,.04,(w-.14)/cols*.86,.19,.12,c)
                box('Packet label',u,y+.09,.102,(w-.14)/cols*.55,.05,.006,'f6f3ea' if c!='f6f3ea' else 'c8382f')
cigarettes(-1.9,.86,5,1)
cigarettes(-.55,1.62,10,4)
for i in range(2):
    with Placed(.98+i*1.02,.925,0):
        for j in range(2):
            y=.23+j*.47
            box('Microwave',0,y,0,.92,.44,.54,grey)
            box('Microwave door',-.1,y,.275,.64,.35,.02,dark)
            box('Microwave window',-.1,y,.289,.5,.23,.008,'3f4a52')
            beam('Microwave handle',(.24,y-.13,.31),(.24,y+.13,.31),.026,steel)
            box('Microwave panel',.36,y+.09,.275,.15,.14,.015,'glow_8fe3c0' if j else dark)
            turn('Microwave dial',[(0,.045),(.03,.04),(.032,.004)],steel,.36,y-.1,.27,8)
with Placed(-3.05,.925,0):
    box('Label printer',0,.17,0,.5,.34,.42,dark)
    for i in range(5):box('Vent',0,.08+i*.05,.215,.38,.014,.01,grey)
    box('Papers',-.55,.22,-.03,.38,.44,.3,'b9b2e6')
    for i in range(4):box('Binder',-.67+i*.08,.22,.125,.05,.38,.012,'7d74c0' if i%2 else 'e6e3f8')
box('Fryer',3.1,.95,0,1.0,.09,.6,dark)
box('Fryer basin',3.1,1.0,0,.8,.02,.42,'5a4326')
beam('Fryer handle',(3.1,1.06,.1),(3.1,1.1,.46),.03,steel)
box('Fryer basket',3.1,1.04,-.02,.5,.07,.3,steel)
turn('Soap',[(0,.055),(.15,.055),(.17,.02),(.23,.018),(.235,.002)],white,2.36,.925,.17,8)
box('Extractor',3.1,2.62,-.02,1.3,.42,.66,steel)
box('Extractor lip',3.1,2.41,-.02,1.36,.05,.72,'c7ccd0')
export('konbini-staff',22)

# Self-service coffee counter, facing +Z.
begin('Coffee station')
box('Cabinet',0,.44,0,2.62,.88,.8,pale)
box('Counter',0,.92,0,2.68,.08,.88,top)
box('Stool niche',-.86,.42,.402,.5,.72,.012,'d8d0b4')
with Placed(-.86,.06,.43):
    for s in [-1,1]:beam('Step leg',(s*.17,0,.02),(s*.13,.6,-.0),.035,'7b52c9')
    for y in [.18,.38,.58]:box('Step',0,y,.02,.33,.035,.1,'8f66dd')
box('Bin opening',-.08,.66,.402,.46,.2,.014,dark)
box('Bin flap',-.08,.7,.415,.4,.1,.012,steel)
with Placed(-.86,.96,0):
    box('Hot water body',0,.34,-.06,.48,.68,.42,grey)
    box('Hot water head',0,.68,.03,.54,.2,.56,'4b4b53')
    box('Amber gauge',0,.32,.155,.055,.42,.014,'glow_ffb63f')
    box('Drip tray',0,.03,.16,.42,.05,.24,dark)
    beam('Tap',(0,.6,.23),(0,.5,.23),.045,steel)
for i in range(2):
    for j in range(6):
        turn('Cup',[(0,.06),(.12,.08),(.122,.07)],'c9cfa8' if i else 'e4e6cf',-.36+i*.2,.96+j*.055,-.16+.1*i,10)
box('Sugar basket',-.27,1.0,.2,.42,.07,.22,'8a5a2c')
for i in range(6):box('Sugar',-.42+i*.06,1.05,.2+.03*(i%2),.045,.05,.09,white if i%2 else 'e3b26a')
with Placed(.66,.96,-.04):
    box('Brewer back',0,.52,-.16,.98,1.04,.4,'4a4347')
    box('Brewer head',0,.79,.12,.98,.5,.4,'5b5257')
    box('Brewer base',0,.07,.12,.98,.14,.44,dark)
    for s in [-1,1]:box('Brewer cheek',s*.45,.33,.12,.08,.42,.4,'4a4347')
    box('Brewer screen',0,.91,.326,.56,.17,.012,'glow_8fd4ff')
    for i in range(4):
        for j in range(2):box('Brewer button',-.27+i*.18,.73-j*.09,.328,.12,.055,.014,'e9e4dc' if j else ['c8743a','7a4a30','4f9ad0','e9e4dc'][i])
    turn('Nozzle',[(-.1,.03),(0,.05),(.02,.05)],steel,0,.52,.16,8)
    turn('Paper cup',[(0,.06),(.15,.08),(.152,.07)],white,0,.14,.18,10)
    turn('Coffee',[(.0,.07),(.002,.004)],'5a2d18',0,.275,.18,10)
export('konbini-coffee',32)

# Sliding glass entrance, facing +Z (into the shop).
begin('Automatic entrance')
alu='b8bec6'
for s in [-1,1]:box('Jamb',s*1.12,1.22,0,.1,2.44,.16,alu)
box('Header',0,2.53,0,2.34,.2,.22,alu)
box('Sensor',0,2.52,.13,.34,.08,.06,dark)
box('Sill track',0,.012,0,2.3,.024,.18,'8e959d')
for s,z in [(-1,.02),(1,-.035)]:
    for u in [s*.06,s*1.04]:box('Leaf stile',u,1.2,z,.06,2.36,.045,alu)
    for y in [.07,2.36]:box('Leaf rail',s*.55,y,z,1.02,.1,.045,alu)
    pane('Leaf glass',s*.55,1.2,z,.96,2.2,'glass_cfe0ff',0,.2)
    for i in range(3):box('Safety stripe',s*.55,1.16+i*.07,z+.012,.92,.03,.006,['ed8751','fff7d4','328e80'][i])
box('Door mat',0,.018,.78,1.9,.03,1.05,'6f5a4c')
for i in range(9):box('Mat rib',0,.036,.36+i*.105,1.78,.01,.03,'8a7262')
export('konbini-entry',38)

# Nested baskets on a trolley.
begin('Shopping baskets')
for i in range(5):
    y=.16+i*.13
    pts=[(-.24,-.2),(.24,-.2),(.24,.2),(-.24,.2)]
    ring=[]
    for h,g in [(y,.86),(y+.3,1.06),(y+.3,1.0),(y+.05,.82)]:
        ring.append([(a*g,h,b*g) for a,b in pts])
    verts=[v for r in ring for v in r]
    faces=[]
    for j in range(3):
        for k in range(4):
            a,b=j*4+k,j*4+(k+1)%4
            faces.append((b,a,a+4,b+4))
    faces.append((12,13,14,15))
    part('Basket',verts,faces,'a4d62a' if i%2 else 'b8e63c')
    beam('Grip',(-.25,y+.32,.0),(.25,y+.32,.0),.03,'7b52c9')
for s in [-1,1]:
    box('Trolley rail',s*.21,.09,0,.03,.03,.46,steel)
    for z in [-.19,.19]:turn('Castor',[(0,.03),(.06,.035),(.065,.003)],dark,s*.21,0,z,8)
beam('Trolley handle',(-.24,.09,-.24),(-.24,1.16,-.24),.03,'7b52c9')
beam('Trolley handle',(.24,.09,-.24),(.24,1.16,-.24),.03,'7b52c9')
beam('Trolley handle',(-.24,1.16,-.24),(.24,1.16,-.24),.03,'7b52c9')
export('konbini-baskets',42)

# Washroom vanity seen through the lit opening.
begin('Vanity')
box('Vanity cabinet',0,.41,0,1.12,.82,.5,'3a2c2c')
for s in [-1,1]:
    box('Vanity door',s*.27,.42,.255,.5,.66,.014,'4d3b39')
    box('Vanity pull',s*.06,.5,.268,.02,.14,.012,steel)
box('Vanity top',0,.85,.01,1.18,.06,.56,'6b5450')
turn('Basin',[(0,.19),(.05,.23),(.07,.23),(.06,.2),(.01,.12),(.005,.01)],white,-.1,.875,.02,14,1.1,.85)
beam('Tap post',(-.1,.88,-.18),(-.1,1.1,-.18),.035,steel)
beam('Tap spout',(-.1,1.09,-.18),(-.1,1.07,-.02),.03,steel)
box('Mirror frame',0,1.56,-.235,.82,.98,.03,steel)
box('Mirror',0,1.56,-.215,.75,.91,.012,'d5e4e6')
box('Mirror light',0,2.12,-.19,.7,.07,.08,'glow_fff0bd')
turn('Hand soap',[(0,.045),(.12,.045),(.14,.015),(.18,.015),(.182,.002)],'79c6a8',.36,.88,.05,8)
export('konbini-vanity',46)

# Stepped magazine rack below the street window, facing +Z.
begin('Magazine rack')
L=4.2
for s in [-1,1]:
    extrude('Rack cheek',[(-.24,0),(.24,0),(.24,.36),(-.02,.98),(-.24,1.04)],0,.04,wood)
    cheek=list(group.objects)[-1]
    cheek.data.transform(Matrix.Rotation(-pi/2,4,'Z'))
    move([cheek],s*(L/2-.02),0,0)
for j,(y,z) in enumerate([(.13,.12),(.44,-.02),(.74,-.14)]):
    box('Rack shelf',0,y,z,L-.06,.03,.24,'c98f50')
    box('Rack stop',0,y+.05,z+.12,L-.06,.08,.018,white)
    for i in range(11):
        x=-1.9+i*.38
        c=['e2574c','3f7fb8','f2c14e','6aa86a','f4efe4','8d6bb0','e98fa8'][(i*3+j*2)%7]
        box('Magazine',x,y+.2,z+.03,.29,.37,.05,c)
        box('Masthead',x,y+.33,z+.057,.25,.06,.004,white if c!='f4efe4' else 'c8382f')
        box('Cover photo',x,y+.19,z+.057,.19,.16,.004,['f0d3b0','bfe0ea','f7e9a8'][(i+j)%3])
export('konbini-rack',48)

# Cash machine of the bank in the town, facing +Z: slimmer than those in the branch, with a
# second screen above, a shelf for a basket and cheeks against curious eyes.
begin('Store cash machine')
teal,deep='2f7f8a','124c55'
def flank(name,points,x,w,paint):
    extrude(name,points,0,w,paint)
    obj=list(group.objects)[-1]
    obj.data.transform(Matrix.Rotation(-pi/2,4,'Z'))
    move([obj],x,0,0)
flank('Case',[(-.32,.08),(.24,.08),(.24,.82),(.33,.9),(.33,.97),(.06,1.12),(-.02,1.52),(-.32,1.52)],0,.76,white)
box('Foot',0,.045,-.04,.72,.09,.52,dark)
flank('Side stripe',[(-.33,.3),(.245,.3),(.245,.42),(-.33,.42)],0,.775,teal)
flank('Side stripe',[(-.33,.45),(.245,.45),(.245,.48),(-.33,.48)],0,.775,'e79a55')
for s in [-1,1]:
    flank('Cheek',[(-.05,.98),(.36,.92),(.38,1.02),(.2,1.5),(-.05,1.56)],s*.4,.035,teal)
    flank('Cheek edge',[(.355,.9),(.4,.9),(.42,1.03),(.235,1.52),(.195,1.52),(.375,1.02)],s*.4,.05,deep)
# The desk with the screen to touch, the keys and the slots.
flank('Screen frame',[(.3,.985),(.1,1.1),(.1,1.115),(.3,1.0)],-.1,.46,dark)
flank('Screen lit',[(.285,1.003),(.115,1.1),(.115,1.108),(.285,1.011)],-.1,.41,'glow_9be0ea')
flank('Screen key',[(.275,1.018),(.225,1.047),(.225,1.052),(.275,1.023)],-.2,.17,'glow_ffe3a0')
flank('Screen key',[(.275,1.018),(.225,1.047),(.225,1.052),(.275,1.023)],0,.17,'glow_bdf3cf')
for j in range(4):
    for i in range(3):box('Key',.2+i*.052,1.012+.029*(3-j)*.95,.27-(3-j)*.05,.04,.018,.03,'8d9698' if j<3 or i==1 else ('d5533e' if i==0 else '3f9a66'))
box('Bill mouth',-.1,.845,.285,.42,.045,.05,dark);box('Bill light',-.1,.875,.306,.36,.012,.012,'glow_8fe0b0')
box('Coin mouth',.25,.845,.285,.16,.045,.05,dark)
# Second screen over it, with the harbour the bank likes to show.
flank('Upper screen',[(.045,1.17),(-.01,1.47),(-.03,1.47),(.025,1.17)],0,.62,dark)
flank('Upper lit',[(.05,1.19),(.0,1.45),(-.01,1.45),(.04,1.19)],0,.56,'glow_8fd0dc')
flank('Upper sea',[(.053,1.19),(.035,1.28),(.03,1.28),(.048,1.19)],0,.56,'glow_2f93a5')
flank('Upper tower',[(.055,1.24),(.02,1.42),(.015,1.42),(.05,1.24)],.17,.045,'glow_fffaf0')
flank('Upper sun',[(.032,1.355),(.02,1.41),(.015,1.41),(.027,1.355)],-.16,.07,'glow_ffcf5a')
for i,c in enumerate(['glow_ffd98a','glow_8fe0b0']):box('Card slot',.27,1.2-.0*i,.115+.06*i,.13,.03,.02,c) if i==0 else box('Receipt slot',.27,1.13,.13,.15,.022,.02,c)
# Lit head, camera, shelf for the bag, a cup for waste slips.
box('Head',0,1.7,-.18,.78,.34,.24,teal);box('Head light',0,1.7,-.055,.7,.26,.014,'glow_fdf6da');box('Head cap',0,1.885,-.18,.82,.03,.28,deep)
box('Neck',0,1.525,-.18,.5,.03,.2,steel);box('Lamp',0,1.522,-.05,.5,.014,.05,'glow_fff2d0')
turn('Camera',[(-.035,.004),(-.03,.022),(0,.03)],dark,.3,1.53,-.06,10)
box('Bag shelf',0,.6,.3,.6,.03,.16,steel)
for s in [-1,1]:beam('Shelf arm',(s*.24,.59,.36),(s*.24,.47,.24),.02,steel)
turn('Slip bin',[(0,.09),(.3,.105),(.32,.105),(.32,.085),(.05,.075),(.045,.004)],grey,.56,0,.02,12)
for i in range(3):box('Slip',.53+i*.03,.3+.02*(i%2),.02-.02*i,.05,.09,.012,white)
export('konbini-atm',50)
# Goods. One marker colour per package lets a shelf vary without extra models.
begin('Cup noodle')
turn('Cup',[(0,.068),(.17,.095),(.178,.1),(.178,.004)],white,n=10)
turn('Band',[(.045,.077),(.125,.09)],TINT,n=10)
turn('Lid',[(.179,.092),(.186,.088),(.187,.004)],white,n=10)
turn('Lid print',[(.188,.062),(.189,.004)],TINT,n=10)
export('goods-cup',50)
begin('Snack bag')
front=[(-.12,.02),(.12,.02),(.13,.3),(-.13,.3)]
part('Bag',[(x,y,0) for x,y in front]+[(0,.16,.062),(0,.16,-.062)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(1,0,5),(2,1,5),(3,2,5),(0,3,5)],TINT)
box('Top crimp',0,.317,0,.262,.036,.012,TINT)
box('Lower crimp',0,.01,0,.244,.026,.012,TINT)
part('Label',[(-.075,.13,.04),(.075,.13,.04),(.07,.21,.04),(-.07,.21,.04),(0,.17,.068)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],pale)
export('goods-bag',50.5)
begin('Biscuit carton')
box('Carton',0,.12,0,.24,.24,.15,TINT)
box('Window',0,.13,.078,.16,.12,.006,pale)
box('Stripe',0,.045,.079,.236,.03,.006,'5a2d18')
export('goods-carton',51)
begin('Drink bottle')
turn('Bottle',[(0,.05),(.02,.056),(.2,.056),(.26,.03),(.3,.022)],TINT,n=8)
turn('Label',[(.085,.058),(.175,.058)],pale,n=8)
turn('Cap',[(.3,.026),(.335,.026),(.336,.003)],white,n=8)
export('goods-bottle',51.5)
begin('Drink can')
turn('Can',[(0,.044),(.014,.053),(.19,.053),(.205,.044)],TINT,n=8)
turn('Can label',[(.07,.0545),(.14,.0545)],pale,n=8)
turn('Can lid',[(.204,.046),(.206,.004)],steel,n=8)
export('goods-can',52)
begin('Rice ball')
tri=[(-.105,.0),(.105,.0),(.12,.03),(.03,.175),(-.03,.175),(-.12,.03)]
extrude('Rice',tri,0,.075,'fffdf4')
extrude('Nori',[(-.06,-.002),(.06,-.002),(.05,.085),(-.05,.085)],0,.084,'1f2c26')
box('Sticker',0,.125,.041,.06,.034,.006,TINT)
export('goods-onigiri',52.5)
begin('Lunch box')
box('Tray',0,.03,0,.36,.06,.27,dark)
box('Rice',-.09,.064,0,.15,.03,.22,'fffdf4')
turn('Plum',[(0,.022),(.02,.018),(.024,.002)],'c8382f',-.09,.076,0,8)
box('Main dish',.085,.07,.05,.15,.045,.1,TINT)
box('Greens',.05,.066,-.07,.08,.03,.08,'5c9447')
box('Omelette',.13,.068,-.07,.06,.04,.08,'f2c84b')
export('goods-bento',53)
begin('Milk carton')
box('Carton',0,.13,0,.125,.26,.125,white)
box('Colour',0,.09,0,.128,.11,.128,TINT)
extrude('Gable',[(-.0625,.26),(.0625,.26),(0,.32)],0,.125,white)
box('Seam',0,.335,0,.02,.035,.125,TINT)
export('goods-milk',53.5)
begin('Ice cream cup')
turn('Cup',[(0,.07),(.08,.09)],white,n=10)
turn('Lid',[(.078,.098),(.1,.098),(.101,.004)],TINT,n=10)
turn('Lid print',[(.103,.055),(.104,.004)],white,n=10)
export('goods-icecup',54)
begin('Ice bar')
box('Wrapper',0,.025,0,.12,.05,.3,TINT)
box('Wrapper print',0,.052,0,.08,.006,.14,white)
export('goods-icebar',54.5)
begin('Flat pack')
box('Pack',0,.03,0,.3,.06,.38,TINT)
box('Pack label',0,.063,.04,.18,.006,.14,white)
export('goods-flat',55)
save('konbini')
