"""Eight shop fronts of the north street, each built around the room behind it.
References in SHOP_REFERENCES.md. The street is on +Z, the wall line is z=0 and
every building stays inside x -3.25..3.25, z -6..0 apart from eaves and signs.
Blender -b --factory-startup --python-exit-code 1 --python tools/blender/shopfronts.py
"""
from pathlib import Path
from random import Random
exec((Path(__file__).parent/'shopkit.py').read_text(encoding='utf-8'))

# 1. Banquet hall: a two-storey restaurant in timber with a rounded porch gable.
wood,dark,plaster='7a452c','4f2c21','f3e6cf'
begin('Banquet house')
block('Footing',-3.2,3.2,0,.26,-5.95,.04,'8d8580')
block('Ground floor',-3.12,3.12,.2,3.2,-5.85,-.12,plaster);block('Upper floor',-3.05,3.05,3.1,5.9,-5.85,-.95,plaster)
for x in (-3.1,-1.28,1.28,3.1):box('Post',x,1.65,-.06,.19,2.9,.2,wood)
box('Lintel',0,2.62,-.03,6.35,.2,.24,wood)
for s in (-1,1):
    # Projecting lattice bays.
    x=s*2.2;block('Bay',x-.72,x+.72,.55,2.35,-.1,.2,dark);box('Lit paper',x,1.47,.215,1.32,1.56,.02,'glow_ffdca0')
    for i in range(11):box('Lattice',x+(i-5)*.128,1.47,.26,.045,1.62,.07,wood)
    for y in (.62,1.95,2.3):box('Rail',x,y,.265,1.46,.07,.1,wood)
    side('Bay roof',[(.0,2.56),(.44,2.42),(.44,2.36),(0,2.42)],x-.82,x+.82,dark);box('Bay foot',x,.47,.06,1.36,.14,.24,dark)
    # Sliding shoji doors in the middle.
    d=s*.55;box('Door paper',d,1.5,-.02,1.0,1.72,.03,'glow_fff0cd')
    for i in range(4):box('Door stile',d+(i-1.5)*.333,1.32,.03,.05,2.2,.06,wood)
    for y in (.3,.72,1.1,1.5,1.9,2.36):box('Door rail',d,y,.03,1.05,.055,.055,wood)
    box('Door panel',d,.5,.0,1.0,.42,.05,'a4683c')
    tiled(*sorted((s*1.62,s*3.24)),-.95,3.5,.72,2.86,slate,roll,.27)
    for i in range(3):beam('Bracket',(s*(1.8+i*.65),2.45,0),(s*(1.8+i*.65),2.82,.6),.085,wood)
box('Stone step',0,.08,.13,2.5,.16,.3,'a79c92')
# Porch gable, bulging outwards.
def curve(x):return 2.86+1.02*(1-(abs(x)/1.72)**1.9)
xs=[-1.72+3.44*i/16 for i in range(17)]
front('Porch roof',[(x,curve(x)) for x in xs]+[(x,curve(x)-.13) for x in xs[::-1]],-.95,1.2,slate)
for i in range(6):
    z=-.7+i*.36
    for a,b in zip(xs,xs[1:]):beam('Porch tile',(a,curve(a)+.03,z),(b,curve(b)+.03,z),.085,roll)
front('Barge board',[(x*.97,curve(x)-.13) for x in xs]+[(x*.93,curve(x)-.33) for x in xs[::-1]],1.06,1.16,'a4683c')
front('Porch wall',[(x*.9,max(2.72,curve(x)-.3)) for x in xs]+[(-1.5,2.66),(1.5,2.66)][::-1],.0,.08,plaster)
block('Porch ridge',-.1,.1,3.84,4.02,-.9,1.24,roll);front('Ridge end',oval(0,3.9,.14,n=8),1.2,1.3,roll)
box('Porch beam',0,2.68,.98,2.96,.17,.17,wood)
for s in (-1,1):beam('Porch arm',(s*1.34,2.05,.02),(s*1.34,2.62,.94),.13,wood);box('Porch purlin',s*1.34,2.68,.5,.15,.15,1.1,wood)
# A gilded sea bream instead of the usual gable pendant.
front('Bream',oval(-.04,3.2,.34,.2,16),1.1,1.2,'d5533f');front('Tail',[(.22,3.2),(.52,3.42),(.45,3.2),(.52,2.98)],1.1,1.18,'d5533f')
front('Fin',[(-.2,3.36),(.12,3.36),(.02,3.5)],1.1,1.18,'e98a4a');front('Eye',oval(-.22,3.25,.04,n=8),1.2,1.225,cream)
# Gallery with paper screens, a rail and the red and white festival cloth.
block('Gallery',-3.12,3.12,3.36,3.48,-.98,-.12,wood)
for i in range(6):
    x=(i-2.5)*.98;box('Screen',x,4.42,-.93,.9,1.72,.03,'glow_ffe6b4')
    for j in range(1,3):box('Screen bar',x+(j/3-.5)*.9,4.42,-.905,.03,1.72,.03,wood)
    for j in range(1,4):box('Screen bar',x,3.56+j*.43,-.905,.9,.03,.03,wood)
for i in range(7):box('Gallery post',(i-3)*.98,4.52,-.9,.09,2.1,.11,wood)
for i in range(5):box('Rail post',(i-2)*1.52,3.82,-.16,.1,.74,.1,wood)
for y in (3.9,4.18):box('Hand rail',0,y,-.16,6.3,.075,.1,wood)
for i in range(20):box('Festival cloth',(i-9.5)*.304,3.68,-.08,.304,.42,.03,'c93a31' if i%2 else 'fff7ea')
tiled(-3.36,3.36,-3.35,7.5,.32,5.72,slate,roll,.28);tiled(-3.36,3.36,-3.35,7.5,-6.1,6.05,slate,roll,.42)
for s in (-1,1):
    side('Gable',[(-.9,5.8),(-5.85,5.8),(-3.35,7.38)],*sorted((s*2.92,s*3.05)),plaster)
    front('Ridge tile',oval(s*3.38,7.62,.22,n=8),-3.5,-3.2,roll)
box('Ridge',0,7.55,-3.35,6.75,.27,.3,roll)
for i in range(9):box('Rafter',(i-4)*.78,5.68,-.3,.08,.1,1.15,wood)
finish('enkai')

# 2. The four and a half mat flat: rendered timber, tin roof, a steel outside stair.
render,tin,steel='dcc59c','8c5140','6d7f86'
begin('Boarding house')
block('Footing',-3.2,.95,0,.3,-5.9,.03,'9c948a');block('Ground floor left',-3.18,.92,.2,2.86,-5.88,0,render)
block('Yard slab',.92,3.2,0,.05,-1.05,.02,'9c948a');block('Ground floor right',.92,3.18,0,2.86,-5.88,-1.05,'cdb487');block('Upper floor',-3.18,3.18,2.86,5.42,-5.88,-1.05,render)
for i in range(9):box('Boarding',-1.13,.36+i*.09,.012,4.1,.02,.03,'b39a70')
# Entrance: two glazed timber sliding doors below a little tin hood.
for s in (-1,1):
    box('Door light',s*.35,1.52,.0,.6,1.1,.04,'glow_ffd996');box('Door panel',s*.35,.58,.03,.66,.68,.05,'a06a3e')
    for x in (.04,.66):box('Stile',s*x,1.22,.05,.07,2.1,.07,wood)
    for y in (.95,1.5,2.1):box('Rail',s*.35,y,.05,.62,.06,.06,wood)
box('Door head',0,2.3,.05,1.5,.12,.16,wood);side('Hood',[(0,2.72),(.85,2.46),(.85,2.41),(0,2.66)],-.98,.9,tin)
for i in range(8):beam('Hood rib',(-.92+i*.25,2.72,.02),(-.92+i*.25,2.47,.86),.045,'a4634d')
for x in (-.85,.78):beam('Hood strut',(x,2.1,.02),(x,2.45,.72),.05,wood)
window(-2.12,1.52,.03,1.5,1.05,4,2,wood,'glow_ffe0a6',.07,'c9b48a')
for i in range(6):box('Window guard',-2.12+(i-2.5)*.27,1.4,.16,.03,.8,.03,steel)
for y in (1.02,1.78):box('Window guard',-2.12,y,.16,1.55,.035,.035,steel)
# Letter boxes, meters and the shared washing machine under the stair.
for i in range(4):box('Letter box',1.2+.27*(i%2),1.7+.24*(i//2),-1.0,.24,.2,.13,('b8463c','8a9ba1')[i%3==0]);box('Slot',1.2+.27*(i%2),1.74+.24*(i//2),-.93,.16,.025,.012,ink)
box('Washing machine',1.35,.48,-.66,.66,.86,.6,'e6ebe6');box('Lid',1.35,.93,-.66,.6,.05,.54,'8fc0c4');box('Dials',1.35,1.03,-.88,.62,.16,.12,'b9cbc9')
# Stair in its own recess, so nothing stands on the pavement.
n=13
for i in range(n):x=3.06-(i+.5)*2.0/n;box('Tread',x,(i+1)*2.92/n,-.55,.19,.045,.84,steel)
for z in (-.98,-.12):
    beam('Stringer',(3.1,.06,z),(1.04,2.98,z),.13,tin);beam('Stair rail',(3.1,.98,z),(1.04,3.85,z),.05,tin)
    for i in range(6):t=i/5;x=3.08-2.02*t;beam('Baluster',(x,.1+2.86*t,z),(x,.98+2.86*t,z),.035,tin)
block('Landing',-3.2,1.02,2.86,3.0,-1.06,.0,'a29a90');box('Gallery edge',-1.09,2.93,.02,4.26,.17,.08,tin)
for i in range(22):box('Rail bar',-3.13+i*.197,3.45,-.04,.028,.9,.028,tin)
for y in (3.05,3.92):box('Gallery rail',-1.09,y,-.04,4.2,.06,.06,tin)
for x in (-3.13,1.0):box('Gallery post',x,4.2,-.04,.08,2.45,.08,tin)
box('Gallery beam',-1.08,5.38,-.04,4.25,.12,.1,tin)
for x in (-2.6,-.35):
    box('Flat door',x,4.02,-1.02,.82,2.0,.08,'9a6237');box('Door pane',x,4.5,-.97,.44,.28,.02,'glow_a8d4dc');box('Knob',x+.3,3.95,-.95,.06,.06,.05,gold)
    window(x+1.07,4.28,-1.0,.78,.72,2,1,steel,'glow_ffe9bb' if x<-1 else '7d98a0',.05);box('Fan',x+1.07,4.92,-.98,.3,.24,.1,'b9c0bd')
window(2.2,4.22,-1.0,1.25,1.05,2,1,steel,'glow_ffdda0',.06,'c9b48a')
# Futon and washing out to air.
side('Futon',[(-.12,3.3),(-.12,4.0),(.0,4.03),(.1,3.96),(.1,3.22),(.05,3.22),(.05,3.9),(-.07,3.94),(-.07,3.3)],-3.02,-2.18,'5d86b5')
for i in range(3):box('Futon stripe',-2.88+i*.28,3.57,.106,.07,.66,.012,'f2eee2')
beam('Clothes pole',(-3.1,4.98,-.1),(1.0,4.98,-.1),.035,'cfd6d2')
for x,c in ((-1.35,'f7f3e8'),(-.75,'d86a55'),(.55,'8fb4a2')):
    front('Shirt',[(x-.15,4.3),(x+.15,4.3),(x+.15,4.72),(x+.29,4.62),(x+.33,4.74),(x+.14,4.93),(x-.14,4.93),(x-.33,4.74),(x-.29,4.62),(x-.15,4.72)],-.12,-.08,c)
for x in (-.18,.02):box('Sock',x,4.8,-.1,.09,.24,.03,'4d6f8f')
# Low tin gable towards the street.
front('Gable wall',[(-3.18,5.4),(3.18,5.4),(0,6.28)],-5.88,-.95,render)
for s in (-1,1):
    front('Tin roof',[(0,6.5),(s*3.4,5.52),(s*3.4,5.44),(0,6.41)],-6.05,.3,tin)
    for i in range(17):z=.24-i*.39;beam('Tin rib',(0,6.52,z),(s*3.4,5.54,z),.05,'a4634d')
box('Ridge cap',0,6.53,-2.88,.3,.06,6.4,'74402f');front('Vent',oval(0,5.86,.17,n=10),-.95,-.9,'8b7450')
beam('Aerial mast',(-1.7,6,-2.4),(-1.7,8.0,-2.4),.05,steel)
for i in range(5):box('Aerial',-1.7,7.86,-2.75+i*.2,.95-.13*i,.028,.028,steel)
box('Aerial boom',-1.7,7.86,-2.35,.03,.03,1.0,steel);leafpot(2.72,.76,.9);leafpot(2.96,.15,.6)
finish('yojo')

# 3. The hackers' den: the original's pale house with a violet hipped roof, black door with a
# yellow lever and a green window, wired up from the ground to the ridge.
violet,cream2,leaf='8a54de','f0dade','4fbf5a'
lime,mauve='glow_49f08a','glow_a765ff';cable,cable2='15151a','24242c'
def wire(points,t,c,name='Cable'):
    for a,b in zip(points,points[1:]):beam(name,a,b,t,c)
def loop(x,z,r,turns,t=.05,c=cable,n=12):
    for k in range(turns):wire([(x+(r-.05*k)*cos(i*tau/n+k)*(1+.08*sin(2*i)),.05+.045*k,z+(r-.05*k)*.7*sin(i*tau/n+k)) for i in range(n+1)],t,c,'Coil')
def pixels(x,y,z,s,rows,colors,d=.03):
    """A picture of square tiles, one letter each."""
    for j,row in enumerate(rows):
        i=0
        while i<len(row):
            q=i
            while q<len(row) and row[q]==row[i]:q+=1
            if row[i] in colors:box('Pixel',x+((i+q)/2-len(row)/2)*s,y+(len(rows)/2-j-.5)*s,z,(q-i)*s,s,d,colors[row[i]])
            i=q
begin('Violet roof house')
shell(3.2,3.05,cream2,[(-.68,.68,0,2.3,'14141a'),(1.35,2.65,1.0,2.15,'glow_7a4fe0')],1.0)
hip(-3.42,3.42,-6.02,.4,3.02,5.35,2.35,violet,None,.12)
part('Shaded slope',[(3.43,3.03,.4),(3.43,3.03,-6.02),(1.08,5.36,-2.81)],[(0,1,2)],'6c3cc0');beam('Ridge',(-1.1,5.36,-2.81),(1.1,5.36,-2.81),.1,'a674ee')
for s in (-1,1):beam('Hip line',(s*3.42,3.05,.4),(s*1.07,5.37,-2.81),.07,'a674ee')
for j in range(1,6):
    u=j/6;beam('Course',(-3.42+2.35*u,3.05+2.33*u,.41-3.21*u),(3.42-2.35*u,3.05+2.33*u,.41-3.21*u),.035,'7a48cc')
# Light under the eaves, and what it does to the top of the wall.
box('Eave light',0,2.9,.33,6.7,.05,.05,lime);box('Lit band',0,2.955,.004,6.4,.13,.008,'9af0b4');box('Lit band',0,2.83,.003,6.4,.13,.006,'c6e6c4')
for s in (-1,1):box('Eave light',s*3.33,2.9,-2.8,.05,.05,6.2,lime);box('Wall foot',s*2.0,.12,.02,2.5,.24,.05,'6b6478')
# Door: a sheet of black steel with a slit, a lever, and light along one edge.
box('Black door',0,1.15,-.06,1.3,2.26,.1,'17181c');box('Slit',.3,1.42,-.004,.12,1.0,.012,'2f3a44');box('Slit light',.3,1.42,.004,.035,.9,.006,'glow_4fae86')
for x,y in ((-.56,2.1),(-.56,.2),(.56,2.1),(.56,.2)):box('Rivet',x,y,-.004,.05,.05,.02,'4a4d58')
beam('Lever',(-.5,1.12,.06),(-.22,1.16,.06),.07,'f4d020');box('Lever plate',-.5,1.12,.0,.1,.24,.04,'f4d020');box('Edge light',.655,1.15,.0,.045,2.24,.03,lime);box('Step',0,.05,.14,1.6,.1,.4,'8c8798')
for s in (-1,1):box('Door frame',s*.71,1.17,.02,.07,2.34,.12,'3a3944')
box('Door frame',0,2.33,.02,1.5,.07,.12,'3a3944')
# Window: green frame, a blind, and two colours of light behind it.
glaze(1.35,2.65,1.0,2.15,2,1,leaf,.03,.1);box('Green sill',2.0,.93,.09,1.5,.09,.2,'3d9a48')
for x,y,w,h,c in ((1.7,1.42,.5,.4,lime),(2.32,1.5,.46,.46,'glow_6fd3ff')):box('Monitor',x,y,-.5,w+.1,h+.1,.2,'2f3b42');box('Screen',x,y,-.39,w,h,.02,c)
box('Desk',2.0,1.12,-.5,1.3,.05,.5,wood)
for i in range(11):box('Slat',2.0,1.09+i*.098,-.03,1.22,.042,.05,('d6cfe6','c4bcd8')[i%2])
for x in (1.6,2.4):box('Blind cord',x,1.57,.0,.014,1.1,.014,'8d86a4')
for s in (-1,1):box('Side frame',s*3.21,1.6,-2.9,.06,1.3,1.5,leaf);box('Side glass',s*3.22,1.6,-2.9,.08,1.1,1.3,mauve);box('Side bar',s*3.24,1.6,-2.9,.08,1.1,.09,leaf);box('Side bar',s*3.24,1.6,-2.9,.08,.09,1.3,leaf)
# Left of the door: the outdoor unit, its pipes, a fuse box, boards and warnings.
block('Unit',-3.0,-2.02,2.01,2.67,.06,.44,'c9c6d2');box('Unit face',-2.66,2.34,.445,.56,.56,.012,'8f8ca0');ring('Unit grille',-2.66,2.34,.2,.235,.45,.47,'5a5868',14);ring('Unit grille',-2.66,2.34,.09,.115,.45,.47,'5a5868',10)
box('Unit hub',-2.66,2.34,.46,.07,.07,.03,'5a5868')
for i in range(5):box('Unit slot',-2.19,2.17+i*.085,.446,.22,.03,.01,'8f8ca0')
for s in (-2.86,-2.16):box('Bracket',s,1.97,.24,.06,.05,.4,'4a4858');beam('Bracket stay',(s,1.73,.03),(s,1.95,.38),.04,'4a4858')
for i,(x,c) in enumerate(((-2.92,'c2412f'),(-2.8,'3f9a68'),(-2.68,cable))):wire([(x,1.98,.1),(x,1.02-.06*i,.07),(x+.2+.05*i,.88-.06*i,.07),(x+.2+.05*i,.04,.07)],.055,c)
box('Pipe clamp',-2.8,1.5,.08,.42,.06,.1,'8d8a9c')
box('Fuse box',-1.98,1.3,.09,.46,.6,.16,'8f8ca4');box('Fuse door',-1.98,1.3,.176,.38,.5,.012,'a8a5ba');box('Fuse handle',-1.84,1.28,.19,.04,.12,.02,'4a4858')
for i,c in enumerate((lime,lime,'glow_ffb648')):box('Status light',-2.1+i*.08,1.47,.19,.045,.045,.012,c)
wire([(-1.98,1.0,.08),(-1.98,.6,.06),(-1.6,.42,.06),(-1.6,.04,.06)],.05,cable);wire([(-1.8,1.6,.07),(-1.8,1.9,.06),(-1.95,2.0,.08)],.045,cable)
pixels(-1.2,1.92,.03,.062,('..#####..','.#######.','##.###.##','##.###.##','####.####','.#######.','..#.#.#..','..#.#.#..'),{'#':'c6b2f0','.':'3a2f56'})
box('Skull board',-1.2,1.92,.012,.62,.56,.02,'3a2f56')
box('Circuit board',-1.2,1.24,.02,.5,.54,.03,'12181a')
for a,b,w,h in ((-.12,.12,.2,.02),(-.02,.03,.02,.2),(.1,.0,.2,.02),(-.1,-.12,.26,.02),(.14,-.1,.02,.16),(.02,.2,.34,.02)):box('Trace',-1.2+a,1.24+b,.038,w,h,.006,lime)
for a,b in ((-.18,.12),(.18,.0),(-.2,-.12),(.14,-.19),(.17,.2)):box('Pad',-1.2+a,1.24+b,.04,.05,.05,.008,'glow_7dffb4')
box('Chip',-1.17,1.23,.042,.13,.13,.016,'2f3a44')
front('Warning',[(-1.44,.5),(-.96,.5),(-1.2,.9)],.01,.03,'1b1b20');front('Warning face',[(-1.38,.535),(-1.02,.535),(-1.2,.835)],.03,.036,'f0c02c');box('Warning mark',-1.2,.7,.04,.035,.12,.008,'1b1b20');box('Warning mark',-1.2,.58,.04,.035,.035,.008,'1b1b20')
# Printed circuit on the plaster, as if the wall itself were one.
def trace(points):
    wire([(x,y,.008) for x,y in points],.026,'5fd88a','Wall trace')
    for x,y in (points[0],points[-1]):box('Wall pad',x,y,.012,.075,.075,.02,'8af0ae')
trace(((-1.62,2.2),(-1.62,1.85),(-1.75,1.72),(-1.75,1.66)));trace(((-2.4,.86),(-2.4,.56),(-2.2,.36),(-2.2,.3)));trace(((-1.72,.92),(-1.55,.74),(-1.55,.62)));trace(((2.8,2.1),(2.8,1.5),(2.95,1.35),(2.95,1.1)));trace(((3.05,2.0),(3.05,1.7)));trace(((1.12,.86),(1.12,.66),(1.3,.5)));trace(((1.7,.8),(2.1,.8),(2.3,.64)))
# Right of the door: lock, keypad and the ventilator (its blades are a part of their own).
pixels(1.03,1.86,.03,.044,('..###..','.#...#.','.#...#.','#######','###-###','###-###','#######'),{'#':'f08a2c','-':'2a1c14'})
box('Keypad',1.03,1.32,.05,.26,.44,.09,'34343f');box('Keypad screen',1.03,1.46,.098,.18,.08,.008,lime)
for r in range(4):
    for c in range(3):box('Key',.965+c*.065,1.37-r*.06,.1,.045,.04,.014,'c4c0d4' if (r,c)!=(3,2) else 'glow_49f08a')
wire([(1.03,1.1,.05),(1.03,.95,.04),(1.2,.86,.04),(1.32,.86,.04)],.035,cable)
block('Vent',2.36,2.96,2.24,2.8,.0,.1,'7d7a90');ring('Vent ring',2.66,2.52,.21,.25,.1,.14,'4a4858',16);front('Vent dark',oval(2.66,2.52,.21,n=14),.1,.104,'15151a')
# On the roof: three aerials; the dish turns and is a part of its own.
for x,z,h in ((-1.7,-1.7,2.0),(-.2,-2.6,1.55),(1.6,-1.9,2.3)):
    y=3.02+2.33*min(1,(.4-z)/3.21);beam('Mast',(x,y-.1,z),(x,y+h,z),.055,'5a5f70')
    if x<-1:
        for i in range(5):box('Aerial',x,y+h-.15,z-.4+i*.2,.95-.13*i,.03,.03,'8d92a8')
        box('Aerial boom',x,y+h-.15,z,.03,.03,1.0,'8d92a8')
    elif x<0:
        for i in range(4):box('Aerial',x,y+h-.1-.16*i,z,.24+.16*i,.03,.03,'8d92a8')
    else:
        for i in range(6):
            a=i*pi/3;beam('Aerial ray',(x,y+h-.1,z),(x+.42*cos(a),y+h-.1+.42*sin(a),z),.026,'8d92a8')
        ring('Aerial ring',x,y+h-.1,.26,.29,z-.015,z+.015,'8d92a8',12)
    for s in (-1,1):beam('Stay',(x,y+h*.6,z),(x+s*.7,y+.05,z+.25),.014,'3a3d48')
beam('Dish post',(-2.85,3.2,-.25),(-2.85,3.86,-.25),.09,'5a5f70');box('Dish foot',-2.85,3.3,-.2,.3,.1,.3,'5a5f70')
# The thick bundle: out of the dish, over the eave and down to a heap on the pavement.
for i in range(5):
    x=-3.17+.05*i;wire([(-2.85,3.55,-.2),(x,3.3,.3),(x,3.0,.46),(x-.01,2.6,.2+.02*(i%2)),(x+.012*(i%3),1.4,.12),(x,.3,.14+.02*(i%2)),(x+.12,.05,.4)],.055,(cable,cable2)[i%2])
for y in (2.4,1.5,.6):box('Bundle clip',-3.07,y,.14,.34,.07,.14,'8d8a9c')
loop(-2.72,.5,.36,3)
wire([(1.9,2.98,.42),(1.75,2.72,.16),(1.72,2.3,.05)],.04,cable);wire([(-1.75,2.98,.42),(-1.78,2.7,.12),(-2.05,2.62,.2)],.04,cable)
# On the pavement: two cable drums, three computer cases and one tired plant.
def drum(x,z,r,w,c):
    disc=lambda name,a,b,q,color,n=14:side(name,oval(z,r,q,n=n),x+a,x+b,color)
    for s in (-1,1):disc('Drum side',s*w/2-.02,s*w/2+.02,r,'8a5a34',16);disc('Drum hub',s*w/2-.035,s*w/2+.035,.05,'3a3944',8)
    disc('Drum core',-w/2,w/2,r*.72,c)
    for i in range(4):disc('Drum turn',-w*.36+i*w*.24-.018,-w*.36+i*w*.24+.018,r*.76,cable2 if c==cable else '3ac86e')
drum(2.38,.42,.34,.42,cable);drum(2.94,.5,.25,.34,'2f9a58')
def tower(x,y,z,w,h,d,c):
    block('Case',x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,c);block('Case face',x-w/2+.02,x+w/2-.02,y+.02,y+h-.02,z+d/2,z+d/2+.02,'34343f')
tower(1.36,.02,.36,.27,.62,.5,'26262e');tower(1.76,.02,.36,.29,.56,.5,'3a3944');block('Case',1.2,1.9,.64,.86,.12,.6,'2c2c36');block('Case face',1.22,1.88,.66,.84,.6,.62,'3f3f4c')
for x,y,w,h,c in ((1.36,.54,.18,.05,'4a4a58'),(1.36,.46,.18,.05,'4a4a58'),(1.76,.48,.2,.05,'55555f'),(1.42,.75,.28,.05,'55555f')):box('Drive',x,y,.635,w,h,.02,c)
for x,y,c in ((1.29,.36,lime),(1.68,.36,mauve),(1.79,.79,lime),(1.79,.72,'glow_ff5a4a')):box('Case light',x,y,.632,.05,.03,.012,c)
for i in range(4):box('Case slot',1.36,.12+i*.05,.632,.16,.02,.01,'15151a');box('Case slot',1.76,.12+i*.05,.632,.17,.02,.01,'15151a')
wire([(1.9,.3,.3),(2.05,.05,.62),(2.35,.05,.84),(2.8,.05,.86)],.04,cable)
leafpot(-.98,.42,.72)
finish('hacker')

# 4. The bar: the original's windowless brick box with a water tank on the roof,
# a black door under a wine-red slab, a yellow BAR light and a railed step.
brick,brick2,wine='6b3935','5a2d2b','8a0a2c'
begin('Brick box bar')
shell(3.2,4.35,brick,[(-.68,.68,0,2.35,'2b1512')],.6)
for j in range(28):
    y=.1+j*.153
    for i in range(12):
        x=-3.0+i*.545+.27*(j%2)
        if abs(x)<3.05 and not (abs(x)<.98 and y<2.45) and (i*5+j*7)%3:box('Brick',x,y,.004,.5,.125,.02,(brick2,'7a443e','643330')[(i+j*2)%3])
for s in (-1,1):
    for j in range(14):
        for i in range(6):box('Side brick',s*3.205,.18+j*.306,-.5-i*.95-.4*(j%2),.02,.125,.6,(brick2,'7a443e')[(i+j)%2])
for a,b,c,d in ((-3.24,3.24,-.32,.05),(-3.24,3.24,-5.95,-5.6),(-3.24,-2.9,-5.7,-.3),(2.9,3.24,-5.7,-.3)):block('Parapet',a,b,4.3,4.68,c,d,'7a443e')
box('Black door',0,1.17,-.08,1.3,2.3,.1,'17181b');box('Door sheen',.3,1.55,-.025,.14,1.1,.012,'33363d');beam('Lever',(-.5,1.12,.04),(-.2,1.17,.04),.07,'f4d020')
block('Slab',-1.15,1.15,2.52,2.7,-.02,1.15,wine);box('Slab light',0,2.51,.6,1.6,.02,.1,'glow_ffcf86')
box('Bar light',0,3.12,.55,1.5,.62,.22,'e0c400');box('Bar light face',0,3.12,.665,1.4,.52,.02,'glow_ffe92e')
for s in (-1,1):beam('Light leg',(s*.5,2.7,.55),(s*.5,2.85,.55),.06,iron)
box('Door step',0,.06,.14,1.7,.12,.38,'c4bfb6')
for i in range(6):box('Step rail',1.02,.55,-.02+i*.06,.03,1.0,.03,iron)
box('Step rail',1.02,1.05,.14,.05,.05,.38,iron)
# Tank with a ladder and its overflow pipe.
# The roof can be walked on (src/bar-roof-plan.js holds the same places).
tx,tz=-2,-2.95
post('Tank',tx,4.4,6.35,tz,.82,'e9eef1',22);dome('Tank top',tx,6.35,tz,.82,.2,'f8fafb',22,3);post('Tank band',tx,4.4,4.62,tz,.84,'a9c6cf',22)
for s in (-1,1):
    beam('Ladder',(tx+s*.17,4.4,tz+.88),(tx+s*.17,6.62,tz+.88),.045,'dfe5e8')
    beam('Ladder tie',(tx+s*.17,6.3,tz+.88),(tx+s*.17,6.3,tz+.78),.035,'dfe5e8');beam('Ladder tie',(tx+s*.17,4.9,tz+.88),(tx+s*.17,4.9,tz+.78),.035,'dfe5e8')
for i in range(8):box('Rung',tx,4.6+i*.25,tz+.88,.34,.035,.035,'dfe5e8')
beam('Overflow',(-2.8,4.4,-2.3),(-2.8,6.78,-2.3),.09,'dfe5e8');beam('Overflow',(-2.8,6.78,-2.3),(-2.2,6.78,-2.75),.09,'dfe5e8');beam('Overflow',(-2.2,6.8,-2.75),(-2.2,6.45,-2.75),.09,'dfe5e8')
# Bricks along the edge, two joints wide.
for i in range(12):
    for z in (-.135,-5.775):box('Edge joint',-2.97+i*.54,4.683,z,.022,.008,.37,brick2)
for i in range(10):
    for s in (-1,1):box('Edge joint',s*3.07,4.683,-.6-i*.54,.34,.008,.022,brick2)
# The hatch stands open, its leaf against the edge, with the ladder coming up through it.
hx,hz=-2.32,-.9
for a,b,c,d in ((hx-.47,hx+.47,hz+.37,hz+.47),(hx-.47,hx+.47,hz-.47,hz-.37),(hx-.47,hx-.37,hz-.37,hz+.37),(hx+.37,hx+.47,hz-.37,hz+.37)):block('Hatch rim',a,b,4.38,4.58,c,d,brick)
block('Hatch shaft',hx-.37,hx+.37,4.38,4.42,hz-.37,hz+.37,'1d1012')
side('Hatch leaf',[(hz+.40,4.58),(hz+.46,4.58),(hz+.60,5.36),(hz+.54,5.36)],hx-.46,hx+.46,brick2);side('Hatch lining',[(hz+.385,4.6),(hz+.40,4.6),(hz+.54,5.34),(hz+.525,5.34)],hx-.40,hx+.40,'8f5a50')
for s in (-1,1):beam('Way down',(hx-.30,4.36,hz+s*.2),(hx-.30,5.32,hz+s*.2),.05,'f4f4f2')
for i in range(4):beam('Way down rung',(hx-.30,4.46+i*.26,hz-.2),(hx-.30,4.46+i*.26,hz+.2),.036,'f4f4f2')
block('Low box',-1.02,-.18,4.38,4.76,-1.2,-.7,'7a443e');block('Low box top',-1.05,-.15,4.76,4.8,-1.23,-.67,'8a524a')
# Beer crates, one lamp and a round window were added for the street.
front('Port ring',oval(2.05,1.75,.42,n=18),.0,.1,iron);front('Port glass',oval(2.05,1.75,.33,n=18),.1,.12,'glow_ffb765');box('Port bar',2.05,1.75,.13,.66,.04,.02,iron);box('Port bar',2.05,1.75,.13,.04,.66,.02,iron)
for i in range(2):
    box('Beer crate',2.72,.17+i*.34,.76,.5,.3,.4,('e0b400','d9a000')[i])
    for j in range(4):box('Crate gap',2.72,.17+i*.34,.965,.42-.0*j,.05,.012,'8a6a00') if j==0 else None
for i in range(6):post('Beer bottle',2.57+.15*(i%3),.62,.86,.67+.18*(i//3),.045,'5b3a1c',6)
finish('bar')

# 5. BAR Giko: the original's plain grey block, a dark stairway going down and
# the lit stand with red letters (the letters are fixed by the game).
grey,grey2='bdbdbd','d4d4d4'
begin('Grey block bar')
wall(-3.2,3.2,0,4.1,-1.5,0,grey,[(-.68,.68,0,2.45)]);block('Body',-3.2,3.2,0,4.1,-5.9,-1.5,grey2);block('Roof',-3.2,3.2,4.1,4.16,-5.9,0,'dcdcdc')
for s in (-1,1):block('Stair cheek',*sorted((s*.6,s*.7)),0,2.45,-1.5,-.02,'8c8c8c')
for i,c in enumerate(('9a9a9a','7d7d7d','626262','4a4a4a')):box('Stair',0,.1-i*.02,-.16-i*.32,1.2,.05,.3,c)
box('Stair dark',0,1.25,-1.47,1.3,2.4,.03,'232323');box('Down light',0,.42,-1.42,1.0,.55,.02,'glow_a8402c');box('Stair lamp',0,2.38,-.7,.5,.05,.2,'glow_ffcfa0')
for s in (-1,1):beam('Hand rail',(s*.55,1.0,-.05),(s*.55,.72,-1.3),.05,'5a5a5a')
for x in (-2.2,-1.1,1.1,2.2):box('Cast joint',x,2.05,.004,.02,4.1,.012,'a6a6a6')
for y in (1.36,2.72):
    for s in (-1,1):box('Cast joint',s*1.95,y,.004,2.5,.02,.012,'a6a6a6')
for x in (-2.75,-1.65,1.65,2.75):
    for y in (.68,2.04,3.4):front('Tie hole',oval(x,y,.05,n=6),.0,.012,'8c8c8c')
box('Gutter',2.95,2.0,.05,.1,4.0,.08,'9a9a9a');box('Wall vent',-2.55,3.35,.03,.5,.34,.06,'8c8c8c')
for i in range(4):box('Vent slat',-2.55,3.24+i*.075,.065,.44,.025,.02,'6a6a6a')
box('Kerb',0,.03,.1,1.5,.06,.3,'d4d4d4')
block('Sign foot',2.42,3.02,0,.07,.5,1.02,'3a3a3a');block('Sign box',2.46,2.98,.09,.98,.58,.94,'6d6d6d');block('Sign face',2.49,2.95,.16,.93,.935,.955,'glow_ffffff')
finish('giko')

# 6. Convenience store: one storey, all glass, a lit fascia and a stocked room.
begin('Convenience store')
shell='e9ece6'
block('Back',-3.2,3.2,0,3.0,-5.9,-1.75,shell);block('Shop floor',-3.2,3.2,0,.07,-1.75,.04,'d8d3c5')
for s in (-1,1):block('End wall',*sorted((s*3.02,s*3.22)),0,3.0,-1.75,.05,shell)
block('Ceiling',-3.1,3.1,2.66,2.76,-1.75,0,'glow_f4f3ea');box('Lit back wall',0,1.4,-1.73,6.0,2.6,.03,'glow_fbf3dc')
for i in range(3):box('Tube light',(i-1)*2,2.63,-.9,1.3,.05,.12,'glow_ffffff')
# Drinks in the wall cooler.
for j in range(4):
    y=.42+j*.5;box('Cooler shelf',0,y,-1.52,5.7,.04,.34,'c5d2d4')
    for i in range(26):post('Drink',-2.72+i*.218,y+.02,y+.3,-1.48,.07,'glow_'+('e0574a','4f9fd0','6fb45a','f0b84c','b87fc4','f4efe0')[(i*5+j*7)%6],6)
for i in range(7):box('Cooler door',-2.85+i*.95,1.32,-1.3,.05,2.1,.04,'8b9aa0')
# Magazine rack below the left window, coffee counter on the right.
for j in range(3):
    box('Rack',-1.98,.26+j*.34,-.34+.06*j,1.9,.03,.24,wood)
    for i in range(9):box('Magazine',-2.78+i*.2,.42+j*.34,-.24+.02*j,.17,.27,.03,'glow_'+('d9685a','f2c85b','5f9fc4','f7efe0','8cbf6a','c987b5')[(i*7+j*5)%6])
box('Counter',2.0,.5,-.52,1.9,.9,.56,'9a5a35');box('Counter top',2.0,.97,-.52,1.96,.06,.62,cream)
box('Coffee machine',1.5,1.28,-.55,.44,.56,.4,black);box('Coffee light',1.5,1.36,-.34,.28,.14,.02,'glow_8fe0ff')
box('Bun steamer',2.45,1.28,-.55,.66,.56,.42,'glow_ffe9b8')
for j in range(2):
    box('Steamer shelf',2.45,1.05+j*.27,-.34,.68,.03,.05,steel)
    for i in range(3):dome('Bun',2.24+i*.21,1.07+j*.27,-.35,.09,.11,cream,8,2)
for x in (2.1,2.8):box('Steamer frame',x,1.28,-.34,.04,.58,.05,steel)
# Glazing: mullions, the coloured safety band and the automatic doors.
for x in (-3.02,-1.98,-.94,.94,1.98,3.02):box('Mullion',x,1.36,.02,.07,2.66,.1,'87979c')
for y in (.1,2.66):box('Glazing rail',0,y,.02,6.1,.09,.12,'87979c')
for s in (-1,1):
    for j,c in enumerate(('ed8751','fff7d4','328e80')):box('Safety band',s*1.98,1.2-j*.05,.03,2.02,.05,.015,c)
    for x in (.05,.88):box('Door stile',s*x,1.3,-.06,.06,2.4,.06,'5f7076')
    for y in (.14,2.46):box('Door rail',s*.46,y,-.06,.86,.09,.06,'5f7076')
    box('Door dot',s*.46,1.25,-.03,.16,.16,.01,'ed8751')
for x,c in ((-2.6,'f2b84f'),(1.3,'d9584a')):box('Poster',x,2.1,.05,.44,.6,.015,c);front('Poster rice ball',[(x-.13,1.98),(x+.13,1.98),(x+.02,2.24),(x-.02,2.24)],.055,.07,cream);box('Seaweed',x,2.02,.072,.09,.08,.01,black)
# Fascia, wrapped round the corners.
block('Fascia',-3.25,3.25,2.8,3.86,-1.6,.42,'227055');block('Lit fascia',-3.23,3.23,2.98,3.7,.41,.45,'glow_2d9271')
for j,c in enumerate(('glow_ed8751','glow_fff7d4','glow_43ab98')):block('Stripe',-3.27,3.27,2.72+j*.09,2.81+j*.09,-1.62,.47,c)
block('Fascia top',-3.27,3.27,3.86,3.94,-1.62,.47,cream);block('Upper wall',-3.2,3.2,2.9,3.75,-5.9,-1.6,shell);block('Roof',-3.05,3.05,3.74,3.8,-5.75,-1.6,'8d9896');box('Soffit light',0,2.71,.24,5.6,.03,.14,'glow_fffbe8')
for a,b,c,d in ((-3.22,3.22,-5.92,-5.78),(-3.22,-3.08,-5.9,-1.6),(3.08,3.22,-5.9,-1.6)):block('Parapet',a,b,3.72,3.98,c,d,cream)
for x in (.9,2.1):
    box('Roof cooler',x,4.15,-3.7,.95,.7,.7,'cbd2cd');post('Fan guard',x,4.5,4.55,-3.7,.27,'6f7f82',12)
beam('Duct',(-1.6,3.95,-4.4),(2.3,3.95,-4.4),.24,'b4bfbc');post('Vent',-1.9,3.8,4.5,-4.4,.2,'b4bfbc',10);post('Vent hat',-1.9,4.48,4.66,-4.4,.32,'87979c',10,.05)
# Rice ball sign on the roof.
for x in (-1.95,-1.05):beam('Sign leg',(x,3.8,-.5),(x,4.35,-.4),.08,'5f7076')
def ball(s):return [(-1.5+s*x,4.95+s*y) for x,y in ((-.72,-.5),(-.62,-.64),(.62,-.64),(.72,-.5),(.7,-.34),(.2,.56),(.0,.66),(-.2,.56),(-.7,-.34))]
front('Rice ball edge',ball(1.1),-.55,-.15,'227055');front('Rice ball',ball(1),-.6,-.1,'glow_fffdf2');block('Rice ball seaweed',-1.76,-1.24,4.31,4.68,-.62,-.08,black)
for s in (-1,1):front('Rice ball eye',oval(-1.5+s*.18,5.0,.045,.07,8),-.1,-.07,black)
front('Rice ball mouth',[(-1.57,4.84),(-1.43,4.84),(-1.5,4.94)],-.1,-.07,black)
for i,c in enumerate(('d9685a','4f9fd0','6fb45a')):
    x=2.48+i*.24;box('Bin',x,.4,.76,.22,.78,.36,c);box('Bin lid',x,.82,.76,.23,.08,.38,'5f7076');box('Bin mouth',x,.66,.945,.13,.08,.012,black)
finish('mart')

# 7. Beef bowl shop: the original's flat amber roof band, bent forward over the
# door, with a white line below it, cream walls and full glass.
orange,tile2='f7ac00','e08a00'
begin('Beef bowl shop')
block('Back',-3.2,3.2,0,3.0,-5.9,-1.6,'fdfac6');block('Shop floor',-3.2,3.2,0,.07,-1.6,.03,'a7a59e')
for s in (-1,1):block('End pier',*sorted((s*2.95,s*3.2)),0,2.9,-1.6,.0,'fdfac6')
box('Room glow',0,1.6,-1.57,5.9,2.4,.03,'glow_fff0c8');block('Ceiling',-3,3,2.68,2.78,-1.6,0,'glow_fff6dc')
box('Kitchen band',0,2.38,-1.5,5.9,.42,.05,'glow_f7ac00')
for i in range(13):box('Menu slip',(i-6)*.42,2.38,-1.46,.24,.34,.02,'glow_fff8e6');box('Menu ink',(i-6)*.42,2.38,-1.445,.06,.24,.008,'4c2f25')
for s in (-1,1):
    x=s*1.95;block('Counter',x-.95,x+.95,.1,.92,-1.05,-.72,'c8622a');block('Counter top',x-1.0,x+1.0,.92,1.0,-1.15,-.58,'glow_ffe9c4')
    for i in range(4):
        p=x+(i-1.5)*.5;post('Stool stem',p,.05,.6,-.36,.035,'cfd4d2',6);post('Stool',p,.6,.7,-.36,.16,'cf2f28',12)
        post('Bowl',p,1.0,1.1,-.84,.06,'glow_eef1f4',8,.11)
    for q in (.72,1.82,2.92):box('Mullion',s*q,1.38,.0,.09,2.62,.12,'77787c')
    for q in (1.27,2.37):
        for d in (0,.2):front('Glass shine',[(s*q-.4,.5+d*2.2),(s*q-.4,.62+d*2.2),(s*q+.4,1.62+d*2.2),(s*q+.4,1.5+d*2.2)],.0,.012,'f4f6fb')
    box('Door rail',s*.36,.12,-.03,.66,.14,.06,'77787c');box('Door stile',s*.04,1.38,-.03,.06,2.5,.06,'77787c');box('Pull',s*.13,1.2,.03,.03,.4,.05,'77787c')
for y in (.05,2.66):box('Glazing rail',0,y,.0,5.9,.1,.12,'77787c')
def band(y0,y1,o,c):plan('Band',[(-3.25-o,-6.0),(-3.25-o,.06+o),(-1.95,.06+o),(-1.5,.42+o),(1.5,.42+o),(1.95,.06+o),(3.25+o,.06+o),(3.25+o,-6.0)],y0,y1,c)
band(3.02,3.98,.02,orange);band(2.86,3.02,.03,'ffffff');band(2.76,2.86,.0,orange);band(2.68,2.76,.04,'ffffff');band(3.98,4.06,.0,'ffc400')
box('Band light',0,2.67,.25,2.8,.03,.1,'glow_fff0c8');block('Roof cooler',.8,1.8,4.06,4.7,-4.2,-3.4,'cbd2cd')
box('Case stand',2.72,.32,.76,.42,.62,.34,'8a5a35');box('Case',2.72,.86,.7,.5,.42,.06,'glow_fff1d2');box('Case roof',2.72,1.1,.76,.58,.06,.44,orange)
for x in (2.55,2.88):post('Sample bowl',x,.64,.74,.8,.05,'315c92',8,.1);dome('Sample',x,.73,.8,.095,.06,'8a4a2e',8,2)
finish('gyudon')

# 8. Monachat: a white cube and a black slab, speech bubbles and a rainbow door.
paper,night='f6f6f3','24252b'
begin('White cube')
block('White cube',-3.2,1.72,0,6.25,-5.9,-1.0,paper);block('Black slab',1.72,3.22,0,7.15,-5.9,.05,night)
block('White front',-3.2,1.72,2.95,3.98,-1.0,0,paper);block('White head',-3.2,1.72,5.86,6.25,-1.0,0,paper)
block('White pier',-3.2,-3.0,0,6.25,-1.0,0,paper);block('White wall',-3.0,-1.56,0,2.95,-1.0,0,paper);block('White wall',1.56,1.72,0,6.25,-1.0,0,paper)
# Light room behind the bubbles, a metre deep.
block('Light wall',-3.0,1.56,3.98,5.86,-1.0,-.94,'glow_fbfbff');block('Light floor',-3.0,1.56,3.94,4.0,-.96,0,'e4e4e6')
beam('Rail',(-2.95,5.78,-.3),(1.52,5.78,-.3),.05,'9a9ba2')
# The bubbles swing on the rail: lively.py.
# Rainbow tunnel round the door.
for i,c in enumerate(('d8413a','ef8c39','f3d141','4fb55b','3f86d0','7b55b8')):
    r=1.52-i*.115;hoop('Rainbow',0,1.36,r-.115,r,-.92,.3-.1*i,c,16,0)
front('Door niche',archway(0,0,1.36,.84,14),-.97,-.9,'3a3b43');front('Door',archway(0,.04,1.3,.66,14),-.9,-.82,'glow_ffffff');box('Door split',0,1.0,-.81,.03,1.92,.02,'9a9ba2')
front('Spandrel',[(1.56,2.96),(1.56,1.36)]+oval(0,1.36,1.5,n=16,a0=0,a1=pi)+[(-1.56,1.36),(-1.56,2.96)],-1.0,0,paper)
for s in (-1,1):front('Door paw',oval(s*.18,1.02,.05,n=10),-.82,-.79,night)
# Blocks set into the white wall like the counter inside.
for x,y,w,z in ((-2.55,.22,.85,.1),(-2.35,.62,.7,.07),(-2.62,1.02,.62,.12)):box('Block',x,y,z-.08,w,.36,.3,'ffffff');box('Block edge',x,y-.185,z-.08,w+.02,.02,.32,night);box('Block edge',x,y+.185,z-.08,w+.02,.02,.32,night)
# Chalk drawing: sun, cat and a row of houses.
def chalk(*pts):
    for a,b in zip(pts,pts[1:]):beam('Chalk',(a[0],a[1],.065),(b[0],b[1],.065),.035,'f2f2ee')
c=[(2.47+.24*cos(i*tau/12),6.3+.24*sin(i*tau/12)) for i in range(13)];chalk(*c)
for i in range(8):a=i*tau/8;chalk((2.47+.33*cos(a),6.3+.33*sin(a)),(2.47+.47*cos(a),6.3+.47*sin(a)))
chalk((2.0,4.55),(2.02,5.0),(2.0,5.42),(2.24,5.22),(2.7,5.22),(2.94,5.42),(2.92,5.0),(2.94,4.55),(2.7,4.4),(2.24,4.4),(2.0,4.55))
for s in (-1,1):chalk((2.47+s*.2,4.95),(2.47+s*.2,4.82))
chalk((2.37,4.6),(2.57,4.6),(2.47,4.77),(2.37,4.6))
chalk((1.86,3.45),(1.86,3.85),(2.05,4.05),(2.24,3.85),(2.24,3.45),(2.24,4.0),(2.46,4.2),(2.68,4.0),(2.68,3.45),(2.68,3.75),(2.88,3.95),(3.08,3.75),(3.08,3.45),(1.86,3.45))
# Drawing screen with its palette.
box('Easel screen',2.36,1.75,.09,.92,1.1,.06,'glow_ffffff');box('Easel frame',2.47,1.13,.1,1.22,.08,.12,'9a9ba2')
for i,p in enumerate(('d8413a','ef8c39','f3d141','4fb55b','3f86d0','7b55b8')):box('Palette',2.95,2.2-i*.18,.09,.2,.17,.06,'glow_'+p)
def pen(*pts):
    for a,b in zip(pts,pts[1:]):beam('Pen',(a[0],a[1],.125),(b[0],b[1],.125),.022,night)
pen((2.1,1.42),(2.12,1.85),(2.1,2.12),(2.24,2.0),(2.48,2.0),(2.62,2.12),(2.6,1.85),(2.62,1.42));pen((2.29,1.6),(2.43,1.6),(2.36,1.73),(2.29,1.6))
for x in (2.24,2.48):pen((x,1.86),(x,1.78))
box('White coping',-.74,6.29,-2.95,4.98,.09,6.0,'d5d6da');box('Black coping',2.47,7.19,-2.93,1.56,.09,6.05,'3a3b43');block('White footing',-3.22,-1.56,0,.1,-1,.04,'c3c4ca')
for i,(x,z,s) in enumerate(((2.68,.76,.44),(2.95,.45,.34),(2.7,.76,.36))):box('Cube',x,(.22,.17,.62)[i],z,s,s,s,'ffffff')
finish('mona')
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'shopfronts.blend'),compress=True)
