"""Blender -b --factory-startup --python tools/blender/shop.py"""
from pathlib import Path
exec((Path(__file__).parent/'scenery.py').read_text(encoding='utf-8'))

# Revolve a profile from the lower outside edge up to the rim, then inside.
def turn(name, profile, paint, lobes=0, n=16):
    verts, faces=[],[]
    for j,(height,r) in enumerate(profile):
        for i in range(n):
            a=i*tau/n
            radius=r*(1+lobes*(i%2))
            verts.append((radius*sin(a),height,radius*cos(a)))
            if j:
                p=j*n+i
                q=j*n+(i+1)%n
                faces.append((p-n,q-n,q,p))
    part(name,verts,faces,paint)

begin('Kissa')
turn('Saucer',[(0,.01),(.006,.104),(.032,.168),(.04,.167),(.018,.116),(.018,.004)],cream)
turn('Band',[(.03,.167),(.034,.17)],gold)
turn('Porcelain',[(.018,.071),(.045,.092),(.128,.123),(.196,.125),(.196,.11),(.136,.103)],'fff6dc')
turn('Gilt lip',[(.183,.126),(.195,.126)],gold)
turn('Brew',[(.175,.111),(.176,.003)],'57291c')
turn('Crema',[(.176,.107),(.177,.091)],'c68a48')
for i in range(8):
    def at(a):
        return (.109+.073*sin(a),.119+.054*cos(a),0)
    beam('Handle',at(i*pi/8),at((i+1)*pi/8),.021,cream)
export('kissacup',-1)
begin('Fluted glass pendant')
turn('Brushed brass',[(.051,.075),(.154,.064),(.176,.04),(.18,.005)],gold)
turn('Diffuser',[(-.267,.001),(-.241,.105),(-.155,.144),(-.061,.126),(.03,.046)],warm)
turn('Shade',[(-.119,.331),(-.062,.307),(.047,.19),(.091,.071)],'478182',.09,24)
turn('Rim',[(-.138,.332),(-.114,.332)],gold,.09,24)
export('pendant',0)
begin('Chochin')
turn('Washi',[(-.355,.078),(-.29,.164),(-.166,.202),(.015,.19),(.094,.145),(.126,.08)],'glow_ffda91')
for y,r in [(-.32,.137),(-.264,.183),(-.207,.204),(-.15,.21),(-.093,.207),(-.036,.202),(.021,.197),(.078,.164)]:
    turn('Bamboo rib',[(y-.006,r),(y+.006,r)],'b06435')
for y in [-.385,.12]:
    turn('Lacquer cap',[(y,.105),(y+.043,.105),(y+.044,.015)],iron)
export('chochin',1)
# A glazed kyusu. The cane handle is a flattened arch, not a solid loop.
begin('Kyusu')
jade='226559'
turn('Clay body',[(.004,.09),(.031,.125),(.106,.212),(.183,.223),(.269,.182),(.293,.121)],jade)
turn('Glaze',[(.101,.213),(.115,.218)],gold)
turn('Lid',[(.291,.151),(.316,.148),(.348,.046),(.378,.047),(.399,.019)],gold)
for i in range(12):
    def cane(a):
        return (.183*cos(a),.239+.323*sin(a),-.044)
    beam('Bent cane',cane(i*pi/12),cane((i+1)*pi/12),.031,'b98246')
for i in range(5):
    def lip(u):
        return (.13+.253*u,.14+.188*u*u,0)
    beam('Spout',lip(i/5),lip((i+1)/5),.102-i*.011,jade)
export('kyusu',2)
begin('Field camera')
box('Camera body',0,.261,0,.809,.506,.473,iron)
box('Leather bellows',0,.269,.296,.529,.404,.279,'65382a')
for i in range(5):box('Pleat',0,.269,.186+i*.06,.56,.422,.036,'251d26')
for y in [.031,.489]:box('Metal trim',0,y,0,.834,.044,.501,'bac3be')
for x in [-.31,.31]:box('Shoulder',x,.544,0,.118,.085,.216,gold)
box('Finder',0,.55,0,.21,.153,.252,iron)
box('Finder glass',0,.557,.14,.167,.115,.04,'597bc4')
def lens(name,depth,r,paint):
    verts=[]
    for z in [depth-.026,depth+.026]:
        for j in range(16):verts.append((r*cos(tau*j/16),.272+r*sin(tau*j/16),z))
    part(name,verts,[(j,(j+1)%16,(j+1)%16+16,j+16) for j in range(16)]+[tuple(range(16,32))],paint)
for j,(r,col) in enumerate([(.191,gold),(.162,iron),(.168,gold),(.149,iron),(.109,'223965'),(.065,'40829d')]):
    lens('Lens',.463+j*.048,r,col)
export('bellows',3)
begin('Gramophone')
for i in range(9):
    def arc(t):
        return (0,.36+.302*sin(t),-.24-.264*cos(t))
    beam('Throat',arc(i*pi/18),arc((i+1)*pi/18),.081,gold)
beam('Support',(0,0,-.504),(0,.37,-.504),.086,gold)
for j in range(14):
    def horn(i,u):
        r=.051+.421*u**2.24
        a=tau*i/14
        return (r*cos(a),.66+r*sin(a),-.24+.71*u)
    for i in range(6):
        pts=[horn(j,i/6),horn(j+1,i/6),horn(j+1,(i+1)/6),horn(j,(i+1)/6)]
        part('Bell',pts,[(0,1,2,3)],gold if j%2 else 'ecb76a')
        part('Lining',[(x*.963,.66+(y-.66)*.963,z) for x,y,z in pts],[(3,2,1,0)],'926027' if j%2 else '78451b')
    beam('Rolled lip',horn(j,1),horn(j+1,1),.032,'ffe093')
export('horn',4)
begin('Blue porcelain udon')
turn('Foot',[(.001,.093),(.043,.13),(.114,.211),(.212,.281),(.229,.275),(.229,.255),(.176,.222)],cream)
turn('Bowl border',[(.166,.251),(.192,.268)],ink)
turn('Dashi',[(.206,.263),(.207,.001)],'985928')
for n in range(5):
    for j in range(6):
        def noodle(t):
            return (t*.162,.214+.012*sin(6*t+n),n*.06-.103+.026*sin(t*4.3+n))
        beam('Noodle',noodle(j/3-1),noodle((j+1)/3-1),.023,'fff4ca')
for x in [-.056,.042,.138]:box('Scallion',x,.247,.037,.053,.031,.036,'4c8a3c')
box('Fried tofu',.034,.239,-.094,.226,.049,.12,'d69437')
export('udon',5)
begin('Barber chair')
chrome,oxblood='c1d0cf','9e2838'
turn('Pedestal',[(0,.43),(.063,.43),(.09,.36),(.13,.142),(.313,.142),(.326,.355),(.36,.36)],chrome)
turn('Leather cushion',[(.341,.37),(.379,.433),(.478,.427),(.505,.35),(.505,.001)],oxblood)
turn('Piping',[(.389,.434),(.402,.434)],cream)
for s in [-1,1]:
    for z in [-.23,.25]:beam('Chromed arm',(s*.362,.288,z),(s*.51,.723,z),.061,chrome)
    box('Arm rest',s*.51,.75,0,.15,.115,.737,oxblood)
    box('Rail',s*.51,.691,0,.155,.028,.738,chrome)
    beam('Step',(s*.247,.309,.21),(s*.247,.14,.607),.041,chrome)
    box('Headrest post',s*.16,1.16,-.423,.058,.426,.06,chrome)
box('Toe plate',0,.131,.672,.66,.055,.233,chrome)
for i in range(-4,5):box('Grip',.068*i,.166,.672,.028,.016,.184,iron)
box('Back',0,.83,-.453,.83,.706,.175,oxblood)
for i in range(-3,4):box('Stitched leather',i*.117,.841,-.355,.106,.58,.041,'ba3e3d')
box('Headrest',0,1.402,-.418,.579,.226,.247,oxblood)
box('Headrest towel',0,1.439,-.418,.39,.165,.26,cream)
export('barber',7)

begin('Refractor')
tube=[(-1.27,.092),(-1.11,.092),(-1.11,.05),(-.89,.05),(-.89,.141),(-.66,.141),(-.66,.183),(.79,.183),(.79,.22),(1.11,.22),(1.11,.202),(1.06,.202),(1.06,0)]
def barrel(name,profile,col):
    verts,faces=[],[]
    for z,r in profile:
        for j in range(16):
            x=r*sin(j*pi/8)
            y=r*cos(j*pi/8)
            verts.append((x,.883*y+.47*z,.47*y-.883*z))
    for i in range(len(profile)-1):
        for j in range(16):
            a=i*16+j
            b=i*16+(j+1)%16
            faces.append((a,b,b+16,a+16))
    part(name,verts,faces,col)
for i in range(len(tube)-1):
    barrel('Objective',tube[i:i+2],iron if i<3 or i>9 else cream if i==6 else gold)
for u in [-.6,-.12,.14,.736]:
    barrel('Band',[(u,.192),(u+.047,.192)],ink)
beam('Finder',(0,.117,.378),(0,.324,-.024),.085,ink)
box('Mount',0,-.166,0,.196,.324,.22,gold)
export('refractor',9)

begin('Longcase')
oak='64321e'
box('Walnut case',0,1.596,0,1.22,3.19,.57,oak)
for y,w in [(.14,1.55),(.321,1.37),(1.899,1.51),(3.26,1.55),(3.43,1.68)]:
    box('Crown',0,y,0,w,.153,.725,oak)
    box('Moulding',0,y+.069,0,w+.018,.027,.736,gold)
box('Inset',0,1.112,.287,.798,1.41,.034,'281d23')
for s in [-1,1]:
    for y,h,x in [(1.136,1.46,.532),(2.592,1.22,.686)]:
        beam('Pillar',(x*s,y-h/2,.326),(x*s,y+h/2,.326),.121,'a26234')
        for j in [-1,1]:box('Capital',x*s,y+h*.465*j,.326,.182,.12,.188,gold)
for r,z,c in [(.643,.373,gold),(.603,.431,'fff3d8')]:
    extrude('Bezel',[(r*cos(i*pi/16),2.579+r*sin(i*pi/16)) for i in range(32)],z,.063,c)
for i in range(12):
    def tick(r):
        return (r*cos(i*pi/6),2.579+r*sin(i*pi/6),.478)
    beam('Hour index',tick(.435),tick(.55),.039,iron)
export('longcase',11)

begin('Garden rose')
for i in range(14):
    a=2.4*i
    verts=[]
    faces=[]
    for k in range(4):
        for j in range(5):
            u=(j-2)*.391
            r=.005+(.019+.007*i)*(k/3)**.8+.015*u*u
            verts.append((r*sin(a+u),-.02+(.131-.004*i-.046*u*u)*k/3,r*cos(a+u)))
            if k and j:
                m=k*5+j
                f=(m-6,m-5,m,m-1)
                faces.extend([f,f[::-1]])
    part('Curled petal',verts,faces,['d32449','ff6073','ea364e'][i%3])
export('rose',13)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'shop.blend'),compress=True)
