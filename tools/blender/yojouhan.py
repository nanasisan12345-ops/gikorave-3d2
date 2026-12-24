"""Four-and-a-half-mat room: kotatsu, built-in cupboards and a shelf of old electronics.
Blender -b --factory-startup --python tools/blender/yojouhan.py"""
from pathlib import Path
exec((Path(__file__).parent/'interior.py').read_text(encoding='utf-8'))
green,dgreen,oak,oak2,brown,brown2='6f8c5b','55703f','a87d49','8c6538','5d4032','4a3127'
dark,grey,cream3='2a2829','70727a','efe6d2'

# Top board .86 half width. The quilt falls to the floor in uneven folds.
begin('Kotatsu')
def quilt(name,half,drop,y0,paint,lift,wave,phase,n=11):
    ring=[]
    for side in range(4):
        for i in range(n):
            t=i/n*2-1
            a=side*pi/2
            fold=wave*sin(i*2.1+side*1.7+phase)
            corner=.1*abs(t)**6
            for r,y in [(0,0)]:
                pass
            ring.append((a,t,fold,corner))
    verts,faces=[],[]
    rows=[(.80,y0,0),(.90,y0-.02,.15),(half-.12,y0-drop*.45,.55),(half,lift,1)]
    m=len(ring)
    for r,y,amount in rows:
        for a,t,fold,corner in ring:
            d=r+fold*amount-corner*amount
            u=t*r
            # Local edge, facing outwards at angle a. Ring order is counter-clockwise from above.
            x=d*sin(a)+u*cos(a)
            z=d*cos(a)-u*sin(a)
            verts.append((x,y+.045*amount*(1+sin(t*9+a*3+phase)),z))
    for j in range(len(rows)-1):
        for i in range(m):
            k=(i+1)%m
            p,q=j*m+i,j*m+k
            # Outside faces of the falling cloth.
            faces.append((p,p+m,q+m,q))
    obj=part(name,verts,faces,paint)
    obj.data.materials[0].use_backface_culling=False
    return obj
quilt('Under quilt',1.3,.5,.46,'c98a1e',.012,.05,.6)
quilt('Patterned quilt',1.22,.44,.5,'a9743a',.05,.075,2.4)
for s in [-1,1]:
    for z in [-1,1]:box('Leg',s*.72,.24,z*.72,.08,.48,.08,brown2)
box('Quilt top',0,.495,0,1.64,.03,1.64,'a9743a')
box('Table top',0,.545,0,1.78,.06,1.78,'6e3315')
box('Table edge',0,.545,0,1.8,.026,1.8,'4d210c')
# Portable burner and earthenware pot.
with Placed(0,.575,0):
    box('Burner',0,.045,0,.52,.09,.42,dark)
    box('Burner gas bay',.2,.1,0,.1,.03,.38,grey)
    turn('Burner ring',[(.09,.17),(.11,.16),(.112,.02)],grey,-.04,0,0,14)
    turn('Burner dial',[(0,.03),(.03,.028),(.032,.002)],cream3,.2,.09,.16,8)
    turn('Donabe',[(.11,.12),(.16,.2),(.24,.235),(.26,.235)],'6f6552',-.04,0,0,18)
    turn('Donabe lid',[(.26,.24),(.275,.235),(.34,.13),(.36,.05),(.36,.045),(.395,.055),(.41,.045),(.412,.002)],'857a62',-.04,0,0,18)
    turn('Lid stripe',[(.301,.2),(.315,.18)],'4d4638',-.04,0,0,18)
    for s in [-1,1]:box('Donabe ear',-.04+s*.255,.24,0,.07,.035,.11,'6f6552')
def mandarin(x,z,r=.052):
    turn('Mandarin',[(0,r*.6),(r*.55,r*1.1),(r*1.15,r*.95),(r*1.5,r*.25),(r*1.45,.002)],'f08a1c',x,.575,z,9)
    turn('Mandarin stem',[(r*1.4,.012),(r*1.7,.008),(r*1.72,.001)],'4c7a38',x,.575,z,5)
for x,z in [(-.52,.3),(-.34,.55),(.52,-.34),(.3,-.62),(.6,.22),(.12,.66),(-.62,-.24)]:mandarin(x,z)
for x,z in [(-.68,.05),(.0,-.68),(.66,-.05),(.36,.62),(-.12,.7),(-.56,-.56),(.62,.56)]:
    turn('Tea cup',[(0,.044),(.015,.047),(.115,.052),(.115,.043),(.09,.04)],'8a8368' if x>0 else 'a39b7c',x,.575,z,10)
    turn('Tea',[(.095,.044),(.096,.002)],'7f8a3a',x,.575,z,10)
export('yojouhan-kotatsu',0)

# Two-door green refrigerator, facing +Z.
begin('Green refrigerator')
box('Body',0,1.0,-.04,1.12,1.88,.98,dgreen)
box('Timber top',0,1.96,0,1.2,.09,1.12,'4a2a1e')
extrude('Upper door',rounded(1.1,.62,.05,0,1.58),.5,.08,green)
extrude('Lower door',rounded(1.1,1.12,.05,0,.67),.5,.08,green)
for y,h in [(1.5,.25),(.98,.25)]:
    box('Handle plate',-.38,y,.548,.11,h,.02,dgreen)
    beam('Handle',(-.38,y-h/2+.02,.585),(-.38,y+h/2-.02,.585),.035,dark)
turn('Badge',[(0,.1),(.012,.095),(.013,.002)],'c9b7a0',0,0,0,14)
badge=list(group.objects)[-1]
badge.data.transform(Matrix.Rotation(pi/2,4,'X'))
move([badge],.12,1.56,.54)
box('Kick',0,.05,.4,1.02,.1,.1,dark)
export('yojouhan-fridge',3)

# Built-in cupboard below the window. 5.4 long, faces +Z.
begin('Low cupboard')
L=5.4
box('Cupboard back',0,.46,-.5,L,.92,.06,oak2)
box('Cupboard floor',0,.05,0,L,.1,1.02,oak2)
for x in [-L/2+.04,-.02,L/2-.04]:box('Upright',x,.48,0,.08,.84,1.02,oak2)
box('Cupboard top',0,.93,.01,L+.02,.07,1.12,'9a7140')
box('Upper track',0,.87,.47,L,.05,.1,oak2)
box('Lower track',0,.13,.47,L,.05,.1,oak2)
for i,(x,z) in enumerate([(-2.0,.5),(-.72,.46),(.68,.5),(1.72,.46)]):
    box('Sliding panel',x,.5,z,1.26,.7,.03,oak)
    for y in [.17,.83]:box('Panel rail',x,y,z+.018,1.26,.035,.012,oak2)
    turn('Finger pull',[(0,.045),(.008,.04),(.009,.002)],'5a3d20',0,0,0,10)
    pull=list(group.objects)[-1]
    pull.data.transform(Matrix.Rotation(pi/2,4,'X'))
    move([pull],x+(.5 if i%2 else -.5),.5,z+.015)
box('Inside shelf',2.45,.48,0,.44,.03,.9,oak2)
for i in range(4):box('Folded towel',2.47,.2+i*.05,.12,.3,.045,.4,['d9a0a0','a8c4d8','e6dcc0','9fbf9a'][i])
export('yojouhan-lowboard',8)

# Three rows of drawers along the back wall, facing +Z.
begin('Drawer chest')
L=5.3
box('Carcass',0,.45,0,L,.9,1.1,brown2)
box('Top',0,.93,.01,L+.04,.07,1.18,brown)
for i in range(4):
    for j in range(3):
        x=(i-1.5)*1.29
        y=.2+j*.27
        box('Drawer',x,y,.562,1.2,.235,.03,brown)
        box('Drawer face',x,y,.58,1.08,.16,.012,'6b4b3b')
        beam('Drawer pull',(x-.13,y,.605),(x+.13,y,.605),.022,'2c1d17')
export('yojouhan-drawers',14)

begin('Record shelf')
box('Shelf back',0,.64,-.3,.8,1.24,.03,brown2)
for s in [-1,1]:box('Shelf side',s*.4,.64,0,.045,1.28,.64,brown)
for y in [.02,.43,.84,1.26]:box('Shelf board',0,y,0,.8,.04,.64,brown)
for j in range(3):
    for i in range(13):
        c=[['c7a6a0','8f6f6a','b8866c'],['e39aa6','f0dcd8','d9707e'],['8fb0a0','d6dccb','5f8a86']][2-j][(i*5+j)%3]
        h=.29+.03*((i*7+j)%3)
        box('Sleeve',-.335+i*.0558,.045+j*.41+h/2,.02,.043,h,.48,c)
        box('Sleeve title',-.335+i*.0558,.045+j*.41+h*.66,.262,.02,h*.36,.004,'f5efe2')
export('yojouhan-records',18)

# Portable television with loop feet and a pair of aerials.
begin('Red television')
extrude('Cabinet',rounded(1.16,.86,.07,0,.47),-.08,.74,'a8131b')
box('Roof trim',0,.9,-.1,1.02,.04,.62,'6e1a18')
extrude('Bezel',rounded(1.06,.74,.05,0,.46),.3,.03,dark)
extrude('Tube surround',rounded(.76,.64,.13,-.13,.46),.325,.03,'3c3a3c')
tube=rounded(.7,.58,.14,-.13,.46)
part('Tube',[(x,y,.345) for x,y in tube]+[(-.13,.46,.395)],[(i,(i+1)%len(tube),len(tube)) for i in range(len(tube))],'glow_c4d0d6')
part('Tube shine',[(-.38,.6,.372),(-.3,.6,.38),(-.26,.68,.37),(-.34,.69,.36)],[(0,1,2,3)],'glow_eef6f8')
for y in [.7,.54]:
    turn('Channel dial',[(0,.066),(.05,.06),(.052,.002)],grey,0,0,0,12)
    dial=list(group.objects)[-1]
    dial.data.transform(Matrix.Rotation(pi/2,4,'X'))
    move([dial],.4,y,.32)
    box('Dial mark',.4,y,.375,.016,.1,.01,cream3)
box('Television speaker',.4,.27,.325,.17,.24,.02,'1b1a1c')
for i in range(6):box('Speaker slat',.4,.175+i*.038,.338,.15,.014,.01,grey)
for s in [-1,1]:box('Television foot',s*.42,.02,-.06,.1,.05,.5,dark)
turn('Aerial base',[(0,.21),(.05,.19),(.08,.08),(.082,.002)],dark,0,.92,-.08,14,1,.7)
for s in [-1,1]:
    beam('Aerial',(s*.06,.97,-.08),(s*.4,1.52,-.12),.014,grey)
    turn('Aerial tip',[(0,.012),(.02,.012),(.022,.001)],grey,s*.4,1.51,-.12,6)
export('yojouhan-tv',20)

begin('Radio cassette')
extrude('Radio body',rounded(1.12,.5,.05,0,.27),0,.28,'34343a')
beam('Carry handle',(-.46,.56,0),(.46,.56,0),.035,grey)
for s in [-1,1]:
    beam('Handle arm',(s*.46,.48,0),(s*.46,.57,0),.03,grey)
    for r,p,z in [(.185,'5d5f66',.142),(.15,'1d1c20',.152),(.05,'8d9098',.17)]:
        turn('Speaker',[(0,r),(.018,r*.94),(.019,.003)],p,0,0,0,16)
        cone=list(group.objects)[-1]
        cone.data.transform(Matrix.Rotation(pi/2,4,'X'))
        move([cone],s*.36,.24,z)
box('Cassette door',0,.2,.145,.3,.2,.02,'55575e')
box('Cassette window',0,.21,.158,.2,.09,.008,'b7c3c8')
box('Tuner',0,.43,.143,.92,.06,.012,'e2d8b6')
box('Tuner needle',.16,.43,.152,.012,.06,.006,'d8322c')
for i in range(6):box('Transport key',-.2+i*.08,.535,.06,.065,.03,.09,'c7cacd')
beam('Radio aerial',(-.48,.5,-.1),(-.82,1.14,-.12),.012,grey)
export('yojouhan-radio',22)

begin('Vacuum flask')
turn('Flask',[(0,.15),(.03,.165),(.44,.165),(.5,.14)],'f6efe2',n=16)
turn('Flask base',[(0,.17),(.045,.17)],'c9b7a0',n=16)
turn('Flask lid',[(.5,.15),(.56,.145),(.62,.08),(.65,.075),(.652,.002)],'fffaf0',n=16)
box('Spout',0,.55,.16,.1,.07,.1,'fffaf0')
beam('Flask handle',(0,.6,-.12),(0,.6,-.2),.04,'f0e4d4')
beam('Flask handle',(0,.6,-.2),(0,.34,-.2),.04,'f0e4d4')
for i in range(12):
    a=i*2.4
    y=.12+(i%4)*.08
    x,z=.167*sin(a),.167*cos(a)
    with Placed(x,y,z,a):
        for j in range(5):box('Petal',.022*cos(j*tau/5),.022*sin(j*tau/5),.002,.018,.018,.006,'ef8b4b' if i%2 else 'e25a58')
export('yojouhan-flask',23.4)

begin('Small things')
box('Tissue box',0,.08,0,.42,.16,.24,'ecb9c4')
box('Tissue band',0,.08,0,.424,.05,.244,'9aa0a4')
part('Tissue',[(-.1,.16,-.02),(.1,.16,-.02),(.1,.16,.03),(-.1,.16,.03),(-.05,.27,.01),(.07,.25,-.01)],[(0,3,4),(3,2,5,4),(2,1,5),(1,0,4,5)],'ffffff')
with Placed(-.75,0,0):
    box('Clock radio',0,.08,0,.34,.16,.2,'b01c20')
    box('Clock face',.02,.085,.102,.26,.09,.01,dark)
    box('Clock digits',.02,.087,.108,.16,.045,.004,'glow_ff8757')
export('yojouhan-small',24.6)

begin('Aloe')
turn('Pot',[(0,.14),(.2,.2),(.25,.215),(.25,.19),(.21,.18)],'8c9488',n=14)
turn('Soil',[(.215,.185),(.22,.003)],'4a3428',n=14)
for i in range(11):
    a=i*2.4
    r=.07+.012*i
    h=.62-.035*i
    ox,oz=.05*sin(a),.05*cos(a)
    tx,tz=(r+.1)*sin(a),(r+.1)*cos(a)
    sx,sz=.035*cos(a),-.035*sin(a)
    part('Aloe leaf',[(ox-sx,.2,oz-sz),(ox+sx,.2,oz+sz),(ox*1.6,.22,oz*1.6),(ox,.2,oz),(tx,.22+h*.8,tz)],
         [(0,2,4),(2,1,4),(1,3,4),(3,0,4)],'2f7d4e' if i%2 else '3f9a5c')
export('yojouhan-aloe',25.6)

begin('Game console')
box('Console',0,.06,0,.5,.12,.38,'efe3c8')
box('Console deck',0,.125,-.03,.3,.02,.24,'8d1f2d')
box('Cartridge',0,.2,-.06,.24,.16,.045,'d9a13a')
box('Cartridge label',0,.215,-.035,.18,.08,.006,'4a7fb0')
for s in [-1,1]:
    box('Controller dock',s*.27,.085,0,.05,.13,.36,'8d1f2d')
    box('Controller',s*.36,.03,.36,.28,.05,.13,'efe3c8')
    box('Controller face',s*.36,.057,.36,.24,.008,.09,'8d1f2d')
    box('Direction pad',s*.36-.07,.066,.36,.05,.01,.016,dark)
    box('Direction pad',s*.36-.07,.066,.36,.016,.01,.05,dark)
    for u in [.05,.09]:box('Button',s*.36+u,.066,.36,.024,.012,.024,'d8322c')
    beam('Controller lead',(s*.3,.04,.3),(s*.27,.05,.18),.012,dark)
for i in range(6):box('Cartridge stack',.62,.04+i*.06,-.04,.28,.052,.2,['3b67ab','c8382f','2f8a5a','e9c23c','70727a','8b4fa0'][i])
export('yojouhan-console',26.6)

# Aluminium sash for the opening in the left wall. Faces +Z.
begin('Sash window')
alu='9aa3a8'
W,H=2.3,1.12
for y in [-H/2,H/2]:box('Sash rail',0,y,0,W+.1,.08,.2,alu)
for x in [-W/2,W/2]:box('Sash stile',x,0,0,.08,H,.2,alu)
for s in [-1,1]:
    z=.03*s
    for u in [s*.03,s*(W/2-.06)]:box('Slide stile',u,0,z,.055,H-.06,.04,'b7bfc3')
    for y in [-H/2+.06,H/2-.06]:box('Slide rail',s*W/4,y,z,W/2,.055,.04,'b7bfc3')
box('Crescent lock',0,.0,.075,.05,.12,.04,grey)
box('Window board',0,-H/2-.06,.12,W+.24,.05,.34,oak2)
export('yojouhan-sash',30)

begin('Room door')
box('Lintel',0,2.3,.02,1.3,.12,.2,oak2)
for s in [-1,1]:box('Door post',s*.6,1.12,.02,.1,2.24,.2,oak2)
box('Door leaf',0,1.12,0,1.1,2.22,.07,'86602f')
for x,y,w,h in [(0,.52,.82,.72),(0,1.3,.82,.42)]:
    box('Door moulding',x,y,.04,w,h,.02,'6d4a22')
    box('Door panel',x,y,.05,w-.1,h-.1,.02,'936b37')
box('Door light frame',0,1.82,.045,.64,.34,.03,'6d4a22')
box('Door light',0,1.82,.056,.54,.24,.02,'glow_6f8fb4')
turn('Door knob',[(0,.03),(.05,.03),(.06,.06),(.1,.062),(.115,.03),(.116,.002)],grey,0,0,0,12)
knob=list(group.objects)[-1]
knob.data.transform(Matrix.Rotation(pi/2,4,'X'))
move([knob],.42,1.02,.03)
box('Door plate',.42,1.02,.04,.1,.2,.014,'8d9098')
export('yojouhan-door',33)

# Pennants, calendar relief and the kotatsu socket hang on the walls.
begin('Pennant')
part('Felt',[(-.55,.24,0),(-.55,-.24,0),(.62,.0,.03),(-.55,.24,-.012),(-.55,-.24,-.012),(.62,0,.018)],[(0,1,2),(5,4,3),(1,4,5,2),(3,0,2,5),(0,3,4,1)],TINT)
part('Felt border',[(-.55,.2,.012),(-.55,-.2,.012),(.42,.0,.036)],[(0,1,2)],'f0c23c')
part('Felt field',[(-.52,.165,.02),(-.52,-.165,.02),(.28,0,.042)],[(0,1,2)],TINT)
for y in [.22,.08,-.08,-.22]:beam('Tassel',(-.56,y,0),(-.64,y-.06,.0),.016,'f0c23c')
export('yojouhan-pennant',35)
begin('Calendar')
box('Calendar sheets',0,0,0,.88,1.3,.03,'f3ead6')
box('Calendar picture',0,.3,.017,.8,.58,.008,'e8a873')
box('Calendar dusk',0,.12,.02,.8,.22,.008,'f3cfa0')
part('Mount',[(-.34,.04,.028),(.36,.04,.028),(.07,.38,.03),(-.05,.38,.03)],[(0,1,2,3)],'6b5470')
part('Snow',[(-.145,.27,.034),(-.05,.24,.034),(.0,.28,.034),(.08,.235,.034),(.165,.27,.034),(.07,.38,.036),(-.05,.38,.036)],[(0,1,2,3,4,5,6)],'fffaf0')
for i in range(31):
    c,r=(i+2)%7,(i+2)//7
    box('Date',-.33+c*.11,-.11-r*.1,.019,.05,.042,.006,'d8433c' if c==0 else '3e6aa8' if c==6 else '6f625a')
for i in range(12):beam('Calendar ring',(-.38+i*.069,.62,.03),(-.38+i*.069,.68,.0),.013,grey)
export('yojouhan-calendar',37)
begin('Ceiling lamp')
beam('Lamp cord',(0,0,0),(0,.62,0),.02,dark)
turn('Lamp shade',[(-.14,.42),(-.1,.42),(.02,.16),(.05,.05)],'e9dcc0',n=18)
turn('Lamp ring',[(-.13,.3),(-.1,.33),(-.07,.3),(-.1,.27),(-.13,.3)],'glow_fff4d6',n=18)
turn('Lamp bulb',[(-.17,.004),(-.15,.06),(-.08,.06)],'glow_ffcf89',n=10)
beam('Pull cord',(.05,-.14,0),(.05,-.52,0),.01,cream3)
export('yojouhan-lamp',39)
save('yojouhan')
