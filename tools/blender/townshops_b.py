# Second half of townshops.py: the inner row, the harbour side and the south alley.
# Some shops also show their back, to the beach or to the west street.
B=-5.78
def rear(x,y,w,h,nx,ny,frame,glow='glow_ffe3ae'):
    box('Rear frame',x,y,B-.03,w+.16,h+.16,.1,frame);box('Rear light',x,y,B-.09,w,h,.03,glow)
    for i in range(1,nx):box('Rear bar',x-w/2+i*w/nx,y,B-.12,.045,h,.04,frame)
    for j in range(1,ny):box('Rear bar',x,y-h/2+j*h/ny,B-.12,w,.045,.04,frame)
def reardisc(x,y,r,k,color,n=24):front('Rear disc',oval(x,y,r,n=n),B-.03-.015*k,B+.02,color)
# ---- Inner row, facing west ------------------------------------------------
def swirl(x,y0,y1,z,r,cols=('d23a34','f6f6f2','2f5fa8','f6f6f2'),n=12,m=10):
    for k in range(len(cols)):
        v=[(x+r*cos(i*tau/n),y0+(y1-y0)*j/m,z+r*sin(i*tau/n)) for j in range(m+1) for i in range(n)];f=[]
        for j in range(m):
            for i in range(n):
                if ((i+j)//1)%len(cols)==k:f.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
        part('Swirl',v,f,cols[k])


# Barber: wide, low and tiled, with a comb for a cornice.
W=5.1
begin('Barber shop')
tiles,mint2='eef4ee','8fcabb'
shell(W,3.6,tiles,[(-4.75,-1.35,.8,2.5,'glow_f3fbf2'),(-.9,.9,0,2.45),(1.35,4.75,.8,2.5,'glow_f3fbf2')],1.3)
def chairs(s):
    x=s*3.05;box('Dado',x+s*.22,.38,.03,4.0,.72,.06,mint2);glaze(x-1.7,x+1.7,.8,2.5,1,1,'c3ccd0',0,.1);box('Dado cap',x+s*.22,.77,.06,4.0,.07,.12,black)
    for i in range(12):box('Tile joint',x+s*.22-1.9+i*.345,.38,.065,.02,.7,.01,'6fae9f')
    for i in range(3):
        u=x+(i-1)*1.1;box('Mirror frame',u,1.75,-1.22,.72,1.0,.04,mint2);box('Mirror',u,1.75,-1.19,.6,.88,.02,'glow_cfe8f0')
        post('Chair foot',u,.05,.12,-.65,.26,'c3ccd0',10);post('Chair stem',u,.1,.9,-.65,.07,'c3ccd0',6);box('Chair seat',u,1.0,-.65,.54,.18,.5,'b5372f');box('Chair back',u,1.4,-.42,.5,.66,.12,'b5372f');box('Head rest',u,1.83,-.42,.28,.16,.1,'b5372f')
        for q in (-.3,.3):box('Arm rest',u+q,1.2,-.65,.07,.07,.44,'c3ccd0')
    post('Pole cap',s*1.12,2.42,2.52,.16,.16,'c3ccd0',12);post('Pole cap',s*1.12,.9,1.0,.16,.16,'c3ccd0',12)
both(chairs)
plan('Canopy',[(-W,0),(-W,.7),(-W+.3,1.0),(W-.3,1.0),(W,.7),(W,0)],2.68,2.84,mint2);box('Canopy light',0,2.66,.5,8.4,.03,.14,'glow_ffffff');plan('Canopy edge',[(-W-.02,0),(-W-.02,.72),(-W+.28,1.03),(W-.28,1.03),(W+.02,.72),(W+.02,0)],2.73,2.79,'c8342e')
# Comb along the roof with open scissors on top of it.
box('Comb back',0,4.42,-.1,2*W,.26,.18,mint2)
for i in range(46):box('Comb tooth',-W+.12+i*.2213,4.02,-.1,.1,.6,.14,mint2)
# The blades and the striped poles turn: lively.py.
front('Screw',oval(2.75,4.95,.08,n=8),.04,.1,gold);beam('Scissor stay',(3.1,4.5,-.1),(3.1,4.9,-.1),.08,iron)
entry('glass','c3ccd0','glow_f3fbf2',w=1.7,h=2.4);flank(W,(1.8,),'c3ccd0');post('Pole foot',-4.42,0,.12,.64,.24,black,12);dome('Pole globe',-4.42,1.1,.64,.2,.24,'glow_fff6dc',12,3)
finish('rihatsu')

# Shiranami: a surf house. Boards on the wall, sun deck, watch tower and a wave.
begin('Surf house')
board1='5fb0bf'
shell(W,3.1,board1,[(-4.7,-2.95,.65,2.4),(-.9,.9,0,2.45),(2.95,4.7,.65,2.4)],.8)
for i in range(9):
    for a,b in ((-W,-.95),(.95,W)):block('Clapboard',a,b,.3+i*.32,.32+i*.32,0,.02,'4a98a8') if i not in range(2,7) else block('Clapboard',*((-2.9,-.95) if a<0 else (.95,2.9)),.3+i*.32,.32+i*.32,0,.02,'4a98a8')
def quiver(s):
    for i,(c,d) in enumerate((('f2c14e','d9483f'),('fdfbf2','2f7fa8'),('ef7f6a','fff4dc'))):
        x=s*(1.32+i*.53);h=2.35-.14*i;front('Surfboard',[(x+.21*sin(pi*t/10)**.7*q,.1+h*t/10) for q,r in ((1,range(0,11)),(-1,range(9,0,-1))) for t in r],.04,.12,c);box('Stringer',x,.1+h/2,.125,.03,h*.94,.012,d)
        front('Board stripe',[(x-.17,.1+h*.62),(x+.17,.1+h*.72),(x+.17,.1+h*.8),(x-.17,.1+h*.7)],.12,.135,d);front('Fin',[(x,.2),(x+.07,.2),(x+.02,.4)],.12,.2,black)
    x=s*3.82;glaze(x-.87,x+.87,.65,2.4,2,1,white);shelves('box',x-.82,x+.82,(.95,1.5),-.4,5,['f2c14e','ef7f6a','fdfbf2','2f7fa8'],white);box('Sill',x,.6,.09,1.95,.1,.26,white)
both(quiver)
block('Deck',-W,W,3.1,3.24,-5.78,.95,'d9b382')
for i in range(18):box('Deck end',-W+.28+i*.57,3.0,.9,.12,.18,.1,'a06a3e')
rails(-W+.1,W-.1,3.24,.86,.72,34,white,.04)
block('Upper room',-W+.2,W-.2,3.24,5.9,-5.78,-1.5,'f6f3e6')
for x in (-3.4,-1.2,1.0,3.2):window(x,4.5,-1.46,1.5,1.7,2,1,board1,'glow_d8f0f0',.09)
for i in range(3):box('Lounger',2.0+i*1.1,3.55,-.4,.7,.08,1.1,('f2c14e','ef7f6a','2f7fa8')[i]);beam('Lounger back',(2.0+i*1.1,3.55,-.9),(2.0+i*1.1,4.1,-1.25),.3,('f2c14e','ef7f6a','2f7fa8')[i])
post('Sunshade pole',-.2,3.24,5.35,-.4,.045,white,6);v=[(-.2+1.05*cos(i*tau/12),5.1,-.4+.95*sin(i*tau/12)) for i in range(12)]+[(-.2,5.65,-.4)]
for k,c in enumerate(('ef7f6a','fdfbf2')):part('Sunshade',v,[q for i in range(k,12,2) for q in ((i,12,(i+1)%12),((i+1)%12,12,i))],c)
# Breaking wave over the roof.
def curl(k):
    base=5.75;p=[(-1.6,base),(5.0,base),(5.0,6.2+.5*k)]
    p+=[(4.4,6.95+.45*k),(3.5,7.6+.4*k),(2.5,7.85+.4*k),(1.5,7.65+.4*k),(.85,7.1+.3*k),(.75,6.65+.2*k),(1.15,6.95),(1.75,7.05),(2.2,6.75),(2.1,6.35),(1.4,6.05),(-.2,5.95)];return p
front('Wave back',curl(1),-2.5,-2.2,'fdfbf2');front('Wave',curl(.45),-2.35,-2.0,'3f9fc0');front('Wave face',[(x+.25,5.75+(y-5.75)*.72) for x,y in curl(.2)],-2.1,-1.85,'2f7fa8')
for i,(x,y,r) in enumerate(((.85,6.7,.24),(1.15,6.95,.18),(.6,7.1,.2),(1.0,7.4,.26),(1.55,7.8,.26),(2.3,8.1,.28),(3.1,7.95,.24),(.35,6.75,.13))):dome('Foam',x,y,-2.05,r,r,'fdfbf2',8,3);dome('Foam',x,y,-2.05,r,r,'fdfbf2',8,3,True)
block('Roof',-W+.1,W-.1,5.86,6.0,-5.8,-1.25,'d9b382')
# Watch tower.
block('Tower',-4.7,-2.5,6.0,7.9,-4.2,-1.9,white);window(-3.6,7.05,-1.86,1.5,.8,3,1,board1,'glow_ffe7b0',.08)
for i in range(4):box('Tower stripe',-3.6,6.15+i*.0+.12*i,-1.88,2.2,.05,.03,('d9483f','fdfbf2')[i%2])
hip(-4.95,-2.25,-4.45,-1.6,7.95,8.85,1.34,'d9483f');ring('Life ring',-3.6,3.92,.24,.42,.9,1.0,'e8562f',14)
entry('solid',white,'glow_d8f0f0',w=1.7,h=2.4,panel='2f7fa8');flank(W,(1.7,4.6),white)
post('Fin box',-4.42,0,.5,.64,.26,'d9b382',8);dome('Beach ball',-4.42,.66,.64,.2,.2,'f2c14e',10,3);dome('Beach ball',-4.42,.66,.64,.2,.16,'ef7f6a',10,3,True)
finish('shiranami')

# Coffee roaster: dark brick, the drum in the window, a flue and a huge bean.
W=2.98
begin('Coffee roaster')
burnt,burnt2='6d3b2c','5a2f24'
shell(W,3.9,burnt,[(-2.7,-.9,.55,2.5,'glow_ffc98a'),door,(.9,2.7,.55,2.5,'glow_ffd9a4')],1.0)
for i in range(70):
    x,y=rnd.uniform(-2.85,2.85),.13*rnd.randrange(1,29)
    if y>2.65 or abs(abs(x)-2.84)<.1 or abs(abs(x)-.79)<.05:box('Brick',x,y,.005,.25,.09,.02,rnd.choice((burnt2,'7f4a37','8f5a44')))
side('Roaster drum',[(-.8+.34*cos(i*tau/14),1.35+.34*sin(i*tau/14)) for i in range(14)],-2.4,-1.45,'b5342c');front('Drum door',oval(-1.92,1.35,.27,n=14),-.45,-.38,black);ring('Drum rim',-1.92,1.35,.26,.35,-.46,-.34,gold,14)
post('Hopper',-1.92,1.75,2.25,-.75,.12,gold,10,.32);post('Cooling tray',-1.45,.92,1.02,-.35,.36,'9aa0a4',14);post('Beans',-1.45,1.0,1.04,-.35,.31,'3d2219',14);post('Roaster foot',-1.92,.55,1.05,-.75,.2,black,8)
for x in (-1.8,1.8):glaze(x-.9,x+.9,.55,2.5,2,1,black);box('Sill',x,.5,.08,2.0,.12,.28,'2f2a28')
shelves('jar',.95,2.65,(1.1,1.6,2.08),-.5,6,['3d2219','6b3f28','8f5a3a','c49a6a'],wood)
for i in range(3):dome('Sack',1.25+i*.52,.58,-.45,.24,.36,'c9ad7c',9,3);post('Sack beans',1.25+i*.52,.86,.9,-.45,.14,'3d2219',9)
side('Roof',[(.95,2.9),(.95,2.82),(-.05,3.15),(-.05,3.26)],-W,W,'3c4046')
for i in range(22):x=-W+.08+i*.277;beam('Roof wave',(x,2.92,.95),(x,3.28,-.05),.06,'525960')
side('Main roof',[(.1,4.02),(-5.8,4.9),(-5.8,3.88),(.1,3.88)],-W-.05,W+.05,'3c4046')
post('Flue',-2.15,3.9,6.3,-1.2,.24,'9aa0a4',12)
for y in (4.6,5.3,5.95):post('Flue band',-2.15,y,y+.07,-1.2,.27,'6d7f86',12)
post('Cowl',-2.15,6.42,6.68,-1.2,.42,'9aa0a4',12,.06)
for a in range(3):beam('Cowl leg',(-2.15+.2*cos(a*2.1),6.28,-1.2+.2*sin(a*2.1)),(-2.15+.2*cos(a*2.1),6.46,-1.2+.2*sin(a*2.1)),.04,iron)
bean=len(group.objects)
front('Bean',oval(1.45,4.75,.98,.66,20),-.9,-.55,'4f2b1c');front('Bean belly',oval(1.45,4.75,.88,.57,20),-.56,-.4,'6b3a24');front('Bean belly',oval(1.45,4.75,.7,.42,18),-.41,-.3,'7d4630')
for i in range(12):t=i/12;u=(i+1)/12;beam('Bean groove',(.62+1.66*t,4.75+.15*sin(tau*t),-.28),(.62+1.66*u,4.75+.15*sin(tau*u),-.28),.075,'2e1710')
entry('solid','2f2a28','glow_ffd9a4',panel='7b4a30');flank(W,(1.8,),black);post('Barrel sack',2.3,0,.5,.64,.24,'c9ad7c',9,.27);post('Sack top',2.3,.5,.56,.64,.22,'3d2219',9);box('Scoop',2.36,.6,.7,.14,.06,.2,gold)
finish('coffee')

# 星空シネマ: a wooden picture house in navy and gold. A great shaped sign under seven bare
# lamps, a ticket booth, posters on both sides of the doors, a red carpet out to the street.
# The letters of the sign, the posters and the timetable are put on by src/cinema-front.js.
begin('Picture palace')
navy2,navy3,gilt,velvet,oak2='1f2a63','263372','e0b04c','9d1f2b','6b3a24'
shell(W,6.25,navy2,[(-2.82,-1.62,1.02,2.42,'glow_ffcf8a'),(-.86,.86,0,2.5,'glow_ffcf8a')],1.3,floor=velvet)
# Boards: a shadow line between them, and a gilded post at both ends.
for i in range(17):
    x=-W+.35*(i+.55)
    for y0,y1 in ((3.36,6.2),(.42,2.62)):
        if y0<1 and (-2.95<x<-1.5 or abs(x)<.98):continue
        block('Board line',x-.018,x+.018,y0,y1,-.01,.022,navy3)
block('Base',-W,-.86,0,.42,0,.07,oak2);block('Base',.86,W,0,.42,0,.07,oak2)
for y,h,d in ((.42,.05,.1),(3.3,.08,.12),(6.12,.14,.16)):
    if y<1:
        for a,b in ((-W,-.88),(.88,W)):block('Gilt line',a,b,y,y+h,0,d,gilt)
    else:block('Gilt line',-W,W,y,y+h,0,d,gilt)
for s in (-1,1):block('Corner post',*sorted((s*(W-.16),s*W)),0,6.25,0,.12,oak2);block('Corner gilt',*sorted((s*(W-.19),s*(W-.15))),.4,6.2,0,.135,gilt)
# Parapet with a stepped, rounded crest.
def crest(w,y,g=0):
    p=[(-w,y),(w,y),(w,y+.34),(w*.74,y+.34)]
    p+=[(w*.74-w*.16*sin(half*i/6),y+.34+.36*(1-cos(half*i/6))) for i in range(1,7)]
    p+=[(1.42*cos(t),y+.70+.62*sin(t)) for t in (pi*i/16 for i in range(17))]
    p+=[(-(w*.74-w*.16*sin(half*i/6)),y+.34+.36*(1-cos(half*i/6))) for i in range(6,0,-1)]
    return p+[(-w*.74,y+.34),(-w,y+.34)]
front('Crest edge',[(x*1.0,y+(.09 if y>6.3 else 0)) for x,y in crest(W,6.2)],-.42,.06,gilt);front('Crest',crest(W-.09,6.2),-.36,.1,navy2)
def fivestar(x,y,r,z0,z1,c,turn=0):front('Star',[(x+(r if i%2==0 else r*.42)*cos(half+turn+i*pi/5),y+(r if i%2==0 else r*.42)*sin(half+turn+i*pi/5)) for i in range(10)],z0,z1,c)
def crescent(x,y,r,z0,z1,c,n=14):
    a=[(x+r*cos(t),y+r*sin(t)) for t in (-.62*pi+1.24*pi*i/n+pi for i in range(n+1))];b=[(x+r*.42+r*.80*cos(t),y+r*.80*sin(t)) for t in (-.60*pi+1.2*pi*i/n+pi for i in range(n+1))]
    for i in range(n):front('Moon',[a[i],a[i+1],b[i+1],b[i]],z0,z1,c)
crescent(-.12,7.02,.42,.1,.2,'glow_ffe28a');fivestar(.34,7.16,.24,.1,.2,'glow_ffe9a0');fivestar(-1.62,6.62,.13,.1,.17,'glow_ffe9a0',.2);fivestar(1.62,6.62,.13,.1,.17,'glow_ffe9a0',-.2)
# The great sign stands on four brackets: a gilded outline, a red line, the navy board.
def shaped(w,h,y,c=.3,n=7):
    out=[]
    for sx,sy in ((1,-1),(1,1),(-1,1),(-1,-1)):
        arc=[(sx*(w/2-c*cos(half*i/n)),y+sy*(h/2-c*sin(half*i/n))) for i in range(n+1)]
        arc=[(sx*(w/2-c+0*i),0) for i in ()]+[(sx*(w/2-c*sin(half*i/n)),y+sy*(h/2-c*(1-0)*cos(half*i/n))) for i in range(n+1)]
        out+=arc if (sx>0)==(sy>0) else arc[::-1]
    return out
SY=4.62
front('Sign edge',shaped(5.5,1.9,SY),.16,.36,gilt);front('Sign line',shaped(5.32,1.72,SY),.3,.4,velvet);front('Sign board',shaped(5.16,1.56,SY),.3,.42,'141b45')
for sx in (-1,1):
    for y in (SY-.62,SY+.62):block('Sign bracket',*sorted((sx*2.3,sx*2.42)),y-.05,y+.05,0,.18,black)
def round_sign(n,x0,x1,y,z):
    for i in range(n):front('Bulb',oval(x0+(x1-x0)*i/(n-1),y,.05,n=6),z,z+.06,'glow_fff0b8')
# Seven bare lamps on bent arms light it from above.
for i in range(7):
    x=-2.34+i*.78
    beam('Lamp arm',(x,5.86,.0),(x,5.98,.3),.035,black);beam('Lamp arm',(x,5.98,.3),(x,5.9,.6),.035,black)
    post('Lamp shade',x,5.76,5.9,.62,.17,'24407e',10,.06);dome('Lamp',x,5.77,.62,.085,.12,'glow_ffe9b0',8,3,True)
# Canopy with a scalloped red edge and bulbs above and below.
plan('Canopy',[(-W,0),(-W,.72),(-W+.3,1.04),(W-.3,1.04),(W,.72),(W,0)],2.94,3.14,navy2);plan('Canopy edge',[(-W-.03,0),(-W-.03,.74),(-W+.29,1.08),(W-.29,1.08),(W+.03,.74),(W+.03,0)],3.14,3.22,gilt)
for i in range(13):
    x=-W+.3+(2*W-.6)*(i+.5)/13;h=(2*W-.6)/26
    front('Scallop',[(x-h,2.96)]+[(x-h*cos(t),2.80-.13*sin(t)) for t in (pi*j/6 for j in range(7))]+[(x+h,2.96)],1.03,1.07,(velvet,'b92b36')[i%2]);front('Fringe',[(x-h*cos(t),2.80-.13*sin(t)) for t in (pi*j/6 for j in range(7))]+[(x+h*cos(t),2.765-.13*sin(t)) for t in (pi*j/6 for j in range(7))],1.035,1.08,gilt)
for s in (-1,1):block('Valance end',*sorted((s*(W-.02),s*W)),2.76,2.96,.02,.72,velvet)
round_sign(16,-2.55,2.55,3.05,1.04)
for i in range(6):
    for j in range(2):post('Soffit bulb',-2.25+i*.9,2.9,2.95,.3+j*.4,.08,'glow_fff0b8',8)
# The ticket booth on the left: a little wooden house of its own under the canopy.
bx,bw=-2.22,.68
block('Booth',bx-bw,bx+bw,0,1.0,0,.29,oak2);wall(bx-bw,bx+bw,1.0,2.6,.17,.29,oak2,[(bx-.52,bx+.52,1.06,2.12)])
for i in range(5):block('Booth panel',bx-.6+i*.25,bx-.4+i*.25,.12,.88,.29,.315,'84492d')
for s in (-1,1):block('Booth side',*sorted((bx+s*bw,bx+s*(bw-.07))),1.0,2.6,0,.19,oak2);post('Booth column',bx+s*(bw-.05),0,2.6,.305,.042,gilt,8)
block('Booth sill',bx-bw-.04,bx+bw+.04,.98,1.06,.12,.352,'8c5232');block('Booth sill gilt',bx-bw-.04,bx+bw+.04,.965,.985,.3,.355,gilt)
for i in range(9):
    a,b=pi*i/9,pi*(i+1)/9
    part('Booth roof',[(bx-.8*cos(t)*k,2.42+.42*sin(t)*k,z) for z,k in ((.02,1),(.52,1)) for t in (a,b)],[(0,1,3,2)],('8c1823','a52634')[i%2])
front('Booth gable',[(bx-.74*cos(t),2.42+.38*sin(t)) for t in (pi*i/14 for i in range(15))],.36,.46,'84492d');ring('Booth moon ring',bx,2.58,.1,.13,.46,.49,gilt,12);dome('Booth lamp',bx,2.16,.5,.07,.09,'glow_ffe2a4',8,3,True)
for i in range(3):block('Booth grille',bx-.3+i*.3-.01,bx-.3+i*.3+.01,1.72,2.12,.2,.22,gilt)
box('Ticket roll',bx+.34,1.12,.24,.16,.12,.12,'e8b04a');box('Bell',bx-.36,1.1,.24,.12,.08,.12,gold)
# Frames of the posters; two to the right of the doors, one between them and the booth.
for x,w in ((-1.22,.5),(1.2,.44),(1.78,.44)):
    h=w*1.44;y=1.62
    block('Poster frame',x-w/2-.06,x+w/2+.06,y-h/2-.06,y+h/2+.06,.02,.07,gilt);block('Poster back',x-w/2,x+w/2,y-h/2,y+h/2,.06,.078,'0d1231')
    beam('Poster lamp',(x,y+h/2+.08,.05),(x,y+h/2+.16,.2),.03,black);box('Poster lamp',x,y+h/2+.15,.22,.24,.05,.09,'glow_ffe0a0')
# Navy doors with round windows and long gold handles.
for s in (-1,1):
    x=s*.41
    box('Leaf',x,1.2,-.3,.8,2.4,.09,navy3);box('Leaf edge',x,1.2,-.26,.7,2.24,.02,gilt);box('Leaf face',x,1.2,-.25,.66,2.2,.03,navy2)
    front('Leaf light',oval(x,1.72,.2,n=16),-.24,-.2,'glow_ffdf9c');ring('Leaf ring',x,1.72,.2,.25,-.24,-.18,gilt,16);box('Leaf cross',x,1.72,-.2,.02,.4,.02,gilt);box('Leaf cross',x,1.72,-.2,.4,.02,.02,gilt)
    box('Leaf panel',x,.55,-.23,.44,.6,.03,navy3);box('Kick',x,.12,-.225,.62,.16,.03,gilt);post('Handle',s*.1,.85,1.5,-.16,.028,gold,8)
    beam('Door curtain',(s*.83,2.5,-.12),(s*.8,.9,-.12),.13,velvet);beam('Door curtain',(s*.62,2.52,-.13),(s*.79,1.5,-.13),.15,velvet);box('Curtain tie',s*.79,1.32,-.08,.17,.06,.14,gilt)
block('Door head',-.94,.94,2.46,2.6,-.02,.1,gilt)
# The timetable stands on the pavement at the right.
for s in (-1,1):beam('Stand leg',(2.3+s*.36,0,.78),(2.3+s*.34,1.62,.60),.05,oak2);beam('Stand leg',(2.3+s*.36,0,.40),(2.3+s*.34,1.6,.56),.045,oak2)
front('Stand top',[(2.3-.4*cos(t),1.60+.13*sin(t)) for t in (pi*i/10 for i in range(11))],.55,.63,gilt)
flank(W,(1.8,4.8),gilt)
finish('hoshimi')

# ---- Harbour street ---------------------------------------------------------
# Development office: the original's little house in its walled yard, tiles
# missing, grass on the roof, a faded red door and olive shutters.
W=3.9
begin('Development office')
wallc,blockc,til='d9cfc6','bdb9a4','9b9da0'
H=2.65;p=2.45
shell(p,2.72,wallc,[door,(1.0,2.1,1.0,2.05,'glow_c8f2f6')],.4)
front('Gable wall',[(-p,2.7),(p,2.7),(0,4.35)],-5.7,0,wallc)
block('Yard',-W,W,0,.05,-5.78,.0,'8f8d86')
gabled(p+.42,-5.85,.98,2.52,4.62,til,'b4b6b8',.12,step=.36)
# Tiles: rows down both slopes, some of them gone.
for s in (-1,1):
    for j in range(18):
        z=.82-j*.37
        for i in range(6):
            t=(i+.5)/6;x=s*(p+.42)*t;y=4.62-2.1*t+.05
            if (i*7+j*5+(s>0)*3)%19==4:box('Lost tile',x,y-.02,z,.4,.03,.3,'5b4a3c',0) if False else None;continue
            part('Tile',[(x-s*.24,y+.2,z-.15),(x+s*.26,y-.17,z-.15),(x+s*.26,y-.17,z+.13),(x-s*.24,y+.2,z+.13),(x-s*.24,y+.13,z+.13),(x+s*.26,y-.24,z+.13)],[(0,1,2,3)[::-1] if s>0 else (0,1,2,3),(3,2,5,4) if s<0 else (4,5,2,3)],('a6a8ab','909396','b2b4b6')[(i+j)%3])
beam('Ridge pipe',(0,4.72,-5.9),(0,4.72,.96),.26,'a6a8ab');front('Ridge end',oval(0,4.72,.2,n=10),.92,1.04,'8a8c8f');cat(0,4.76,.2,1.02,'b4b6b8')
for x,y,z in ((-1.1,3.95,-.6),(.9,4.1,-1.9),(2.2,3.1,-.4),(-2.3,3.0,-2.4),(.3,4.7,-3.2)):
    for i in range(4):beam('Roof grass',(x,y-.05,z),(x+.12*cos(i*1.7),y+.42+.08*(i%2),z+.12*sin(i*1.7)),.03,'4e8f4a')
box('Red door',0,1.14,-.06,1.02,2.22,.08,'b06f6c');glaze(-.68,.68,0,2.4,1,1,'8f7f78',-.02,.12);box('Door pane',0,1.62,-.01,.62,.36,.03,'glow_dff4f8')
for a,b in (((-.1,1.76),(.06,1.62)),((.06,1.62),(.0,1.46)),((.06,1.62),(.24,1.56))):beam('Crack',(*a,.015),(*b,.015),.018,black)
box('Lock',.38,1.1,.0,.12,.22,.06,'6d7377');box('Door step',0,.06,.14,1.3,.12,.36,'c9cacb')
glaze(1.0,2.1,1.0,2.05,2,1,'efece4')
for s in (-1,1):
    x=1.55+s*.68;box('Shutter',x,1.52,.05,.26,1.12,.05,'83861f')
    for i in range(8):box('Louvre',x,1.08+i*.125,.08,.22,.04,.02,'6a6d16')
for a,b in (((1.66,1.9),(1.8,1.62)),((1.8,1.62),(1.72,1.3)),((1.8,1.62),(2.0,1.5))):beam('Crack',(*a,.05),(*b,.05),.018,black)
# Yard wall of concrete blocks.
def yard(s):
    a,b=sorted((s*(p+.02),s*W));block('Yard wall',a,b,0,1.72,-.18,.0,blockc);block('Wall cap',a-.02,b+.02,1.72,1.8,-.22,.04,'cfcbb6')
    for i in range(4):box('Course',(a+b)/2,.38+i*.4,.004,b-a,.02,.01,'98947f')
    for i in range(5):box('Joint',a+.3+(i%2)*.4+(i//2)*.35,.19+i*.39,.004,.02,.36,.01,'98947f')
    block('Yard side',*sorted((s*W,s*(W-.14))),0,1.72,-5.7,-.1,blockc)
    for i in range(6):beam('Yard grass',(s*(3.1+.1*i),0,-.6-.5*(i%3)),(s*(3.15+.1*i),.6,-.6-.5*(i%3)),.05,'4e8f4a')
both(yard);block('Yard back',-W,W,0,1.72,-5.78,-5.64,blockc)
beam('Wall drawing',(3.1,.95,.012),(3.2,.6,.012),.02,black);beam('Wall drawing',(3.12,.85,.012),(2.95,.7,.012),.02,black);beam('Wall drawing',(3.12,.85,.012),(3.35,.92,.012),.02,black);ring('Wall drawing',3.02,1.05,.07,.09,.0,.015,black,8)
box('Meter',-1.05,1.75,.06,.3,.42,.14,'9aa0a4');front('Meter dial',oval(-1.05,1.8,.09,n=8),.13,.145,'glow_eaf6f6');beam('Drain pipe',(-2.36,.05,.06),(-2.36,2.5,.06),.08,'9aa0a4')
finish('kaihatsu')

# Tsukimido: an open moon-viewing stage above a wide dango shop.
W=5.335
begin('Moon viewing house')
maroon,nightb='6d2b38','1f2f52'
shell(W,3.05,maroon,[(-4.9,-1.1,.75,2.4),door,(1.1,4.9,.75,2.4)],.9)
for x in (-5.24,-.95,.95,5.24):box('Post',x,1.52,.03,.19,3.05,.16,dark)
def shoji(s):
    x=s*3.0
    for i in range(4):
        u=x+(i-1.5)*.94;box('Shoji',u,1.72,-.12,.88,1.3,.03,'glow_fff0cd') if i%3 else shelves('ball',u-.42,u+.42,(1.12,1.72),-.4,4,['fffaf0','f6b8c4','a9c97a'],dark)
        for q in (-.3,0,.3):box('Shoji bar',u+q,1.72,-.09,.03,1.3,.03,dark) if i%3 else None
        for y in (1.35,1.72,2.1):box('Shoji bar',u,y,-.09,.9,.03,.03,dark) if i%3 else None
        box('Stile',u-.47,1.57,.0,.07,1.65,.08,dark)
    box('Bench front',x,.7,.1,3.9,.1,.3,'a4683c');box('Panel',x,.36,.03,3.8,.5,.05,'572230')
both(shoji)
tiled(-W-.04,W+.04,-.02,3.5,1.1,2.98,slate,roll,.31,.1);block('Stage',-W,W,3.05,3.5,-5.78,-.05,dark);block('Stage boards',-3.3,3.3,3.5,3.56,-3.0,-.1,'a4683c')
block('Night wall',-3.35,3.35,3.5,6.2,-5.7,-2.6,nightb)
for i in range(22):x,y=rnd.uniform(-3.2,3.2),rnd.uniform(4,6.1);box('Star',x,y,-2.58,.05,.05,.02,'glow_fff3c1')
front('Moon',oval(0,4.98,1.12,n=30),-2.6,-2.48,'glow_ffe9a0')
def rabbit(x,y,s):
    front('Rabbit',oval(x,y,.17,.24,10),-2.48,-2.45,'b98a4a');front('Rabbit head',oval(x+s*.1,y+.3,.12,n=8),-2.48,-2.45,'b98a4a')
    for q in (0,.1):beam('Rabbit ear',(x+s*(.06+q),y+.38,-2.46),(x+s*(q-.02),y+.66,-2.46),.05,'b98a4a')
rabbit(-.45,4.6,1);rabbit(.45,4.6,-1);front('Mortar',[(-.13,4.36),(.13,4.36),(.18,4.72),(-.18,4.72)],-2.48,-2.44,'8a5a35');beam('Pestle',(-.32,5.1,-2.44),(.12,4.88,-2.44),.07,'8a5a35')
def wing(s):
    a,b=sorted((s*3.35,s*(W-.03)));block('Side room',a,b,3.5,5.85,-5.7,-.5,maroon);window(s*4.33,4.75,-.46,1.4,1.3,3,3,dark,'glow_ffe3ae',.08)
    x0,x1=sorted((s*3.1,s*(W+.05)));hip(x0,x1,-5.85,.1,5.8,6.7,1.1,slate,roll)
    for i,c in enumerate(('a9c97a','fffaf0','f6a9ba')):x=s*2.75;y=3.98+i*.5;dome('Dango',x,y,-.55,.29,.29,c,12,3);dome('Dango',x,y,-.55,.29,.29,c,12,3,True)
    post('Skewer',s*2.75,3.5,5.5,-.55,.05,'d8b27a',6)
    post('Vase',s*1.75,3.56,4.05,-1.9,.14,'33506e',10,.18)
    for i in range(6):
        t=(i-2.5)*.16;beam('Pampas',(s*1.75,4.0,-1.9),(s*1.75+t,5.0+.12*(i%3),-1.9),.03,'8b9a5a');dome('Plume',s*1.75+t*1.1,5.0+.12*(i%3),-1.9,.07,.42,'efe0bd',6,2)
both(wing);rails(-3.25,3.25,3.52,-.14,.55,16,'c93a2a',.06)
for x in (-3.2,3.2):box('Stage post',x,4.9,-.3,.15,2.8,.15,dark)
hip(-3.5,3.5,-5.8,.25,6.25,7.1,2.2,'39475c','55647c');box('Offering stand',0,3.76,-1.2,.7,.4,.5,'d8b27a')
for i,(x,y) in enumerate(((-.18,3.96),(0,3.96),(.18,3.96),(-.09,4.1),(.09,4.1),(0,4.24))):dome('Moon dumpling',x,y,-1.1,.1,.17,'fffaf0',8,3)
noren(-.68,.68,2.38,.62,.12,3,'c9572b','fff0cd');entry('slide',dark);flank(W,(1.7,4.7),dark)
box('Stool',-4.655,.24,.64,.5,.06,.4,'c93a2a')
for a in (-.18,.18):
    for b in (.5,.78):beam('Stool leg',(-4.655+a,0,b),(-4.655+a,.24,b),.05,dark)
post('Tea',-4.6,.27,.38,.62,.05,'5f8f6a',8,.07)
finish('tsukimi')

# Ramune: glass blocks, a barrel roof and two bottles as tall as the shop.
W=3.8
begin('Ramune stand')
glassb='6fc3cf'
shell(W,3.0,'2f8f9f',[(-2.75,-.85,.85,2.45,'glow_dff8fa'),door,(.85,2.75,.85,2.45,'glow_dff8fa')],1.0)
block('Block wall back',-2.75,2.75,3.0,5.35,-5.78,-.12,'2f7f8f')
for j in range(6):
    for i in range(14):box('Glass block',-2.53+i*.389,3.22+j*.385,-.06,.35,.345,.12,('glow_9fe3ea','glow_c9f2f2','glow_7fd0dc','6fc3cf')[(i*3+j*5+i*j)%4])
def vault(r,z0,z1,color):
    p=[(2.85*cos(pi*i/16),5.33+r*sin(pi*i/16)) for i in range(17)];return front('Vault',p+[(x*.96,5.33+(y-5.33)*.9-.02) for x,y in p[::-1]],z0,z1,color)
for i in range(12):vault(.95,-5.8+i*.5,-5.3+i*.5,('fbfbf4','3aa0b4')[i%2])
front('Vault end',[(2.7*cos(pi*i/16),5.33+.84*sin(pi*i/16)) for i in range(17)],-.15,-.05,'fbfbf4');ring('Marble',0,5.72,.2,.3,-.05,.08,'2f7f8f',14);front('Marble',oval(0,5.72,.2,n=14),-.05,.04,'glow_8fe0ea')
def bottle(s):
    x=s*3.3;z=-.12
    for y0,y1,r0,r1,c in ((0,.12,.4,.42,'2a7f8c'),(.12,2.9,.42,.42,glassb),(2.9,3.3,.42,.26,glassb),(3.3,3.55,.26,.26,'2a7f8c'),(3.55,4.0,.26,.36,glassb),(4.0,4.5,.36,.24,glassb),(4.5,5.0,.24,.24,'8fd8e0'),(5.0,5.22,.3,.3,'2f6fc0')):post('Bottle',x,y0,y1,z,r0,c,14,r1)
    post('Label',x,1.0,2.1,z,.43,'fbfbf4',14);post('Label stripe',x,1.2,1.32,z,.436,'e8562f',14);post('Label stripe',x,1.78,1.9,z,.436,'2f6fc0',14);front('Label drop',oval(x,1.55,.15,n=10),.3,.33,'2f8f9f')
    for i in range(5):dome('Fizz',x+.15*cos(i*2.2),2.3+i*.13,z+.36,.05,.06,'eafcfc',6,2)
    dome('Glass marble',x,3.78,z+.24,.14,.14,'eafcfc',8,3)
    u=s*1.8;glaze(u-.95,u+.95,.85,2.45,1,1,'fbfbf4');box('Ice bath',u,1.0,-.35,1.86,.28,.6,'d5e8ec')
    for i in range(7):post('Ramune',u-.78+i*.26,1.12,1.5,-.3+.12*(i%2),.07,'glow_8fdbe4',7,.05);post('Ramune cap',u-.78+i*.26,1.5,1.58,-.3+.12*(i%2),.05,('2f6fc0','e8758a')[i%2],6)
    for i in range(8):box('Ice',u-.8+i*.23,1.16,-.12,.12,.1,.1,'f4feff')
    box('Counter',u,.82,.1,2.05,.09,.36,'fbfbf4')
both(bottle);canvas(-2.78,2.78,2.98,1.05,.42,['2f8f9f','fbfbf4'],14);entry('glass','fbfbf4','glow_dff8fa');flank(W,(1.8,4.4),'fbfbf4','glow_9fe3ea')
box('Crate',-3.12,.2,.64,.46,.4,.38,'f2c14e')
for i in range(6):post('Empty',-3.25+.13*(i%3),.3,.6,.55+.17*(i//3),.05,glassb,6)
for i in range(3):rear(-2.2+i*2.2,1.7,1.3,1.2,2,1,'fbfbf4','glow_dff8fa')
block('Rear stripe',-W,W,2.62,2.8,B-.05,B+.02,'fbfbf4');block('Rear stripe',-W,W,2.86,2.94,B-.05,B+.02,'e8562f')
for x,y,r in ((-1.9,4.3,.62),(-.55,3.75,.36),(.35,4.6,.48),(1.5,3.95,.68),(2.35,4.85,.3)):reardisc(x,y,r,1,'9fe3ea');reardisc(x,y,r*.82,2,'3f9aa8');reardisc(x+r*.3,y+r*.34,r*.18,3,'fbfbf4',10)
beam('Rear pipe',(3.0,.1,B-.06),(3.0,2.95,B-.06),.09,'fbfbf4')
finish('ramune')

# Umikazeso: a seaside inn with a glazed gallery under blue glazed tiles.
W=2.965
begin('Seaside inn')
paint,blue='b4ced6','2f6f9c'
shell(W,5.9,paint,[(-2.65,-.95,.5,2.35,'glow_fff0cd'),(-.72,.72,0,2.4),(.95,2.65,.5,2.35,'glow_fff0cd')],.7)
for i in range(17):box('Weatherboard',0,3.0+i*.17,.005,5.9,.02,.03,'93b2bd')
block('Gallery',-2.8,2.8,3.4,5.4,-.02,.34,white);block('Gallery light',-2.7,2.7,3.95,5.1,.3,.35,'glow_ffeec6')
for i in range(9):box('Gallery bar',-2.7+i*.675,4.52,.37,.07,1.2,.06,white)
for y in (3.93,4.5,5.12):box('Gallery bar',0,y,.37,5.5,.06,.05,white)
for i in range(3):
    x=-1.8+i*1.8;box('Bamboo blind',x,4.86,.42,1.05,.5,.03,'d0b46a')
    for j in range(5):box('Blind line',x,4.68+j*.09,.44,1.05,.015,.01,'9a8240')
tiled(-W-.05,W+.05,-2.9,7.15,.7,5.62,blue,'4f93bf',.29);tiled(-W-.05,W+.05,-2.9,7.15,-5.95,5.85,blue,'4f93bf',.5);box('Ridge',0,7.2,-2.9,6.1,.2,.26,'4f93bf')
for s in (-1,1):side('Gable',[(.0,5.75),(-5.75,5.75),(-2.9,7.0)],*sorted((s*(W-.12),s*(W-.01))),paint);front('Wave tile',oval(s*(W+.02),7.34,.24,n=10),-3.0,-2.8,'4f93bf')
tiled(-W-.03,W+.03,-.02,3.36,1.0,2.92,blue,'4f93bf',.29,.09)
def innside(s):
    x=s*1.8;glaze(x-.85,x+.85,.5,2.35,3,3,white);box('Sill',x,.46,.08,1.85,.1,.24,white)
    for i in range(3):beam('Bracket',(s*(.9+i*.9),2.45,.02),(s*(.9+i*.9),2.9,.7),.08,white)
both(innside)
ring('Buoy',2.35,1.42,.24,.42,.06,.17,'fdfbf2',16)
for a in range(4):front('Buoy band',[(2.35+r*cos(a*half+t+.78),1.42+r*sin(a*half+t+.78)) for r,t in ((.235,-.2),(.425,-.2),(.425,.2),(.235,.2))],.055,.18,'e8562f')
beam('Oar',(-2.5,.2,.1),(-1.2,2.4,.1),.06,wood);front('Oar blade',[(-1.36,2.2),(-1.18,2.1),(-.95,2.52),(-1.12,2.62)],.07,.13,'e8562f')
noren(-.7,.7,2.36,.72,.14,4,'2f6f9c','fff7ea');entry('slide',white,'glow_fff0cd');flank(W,(1.7,4.6),white)
post('Lobster pot',2.28,0,.5,.64,.27,'a4823c',10)
for y in (.1,.28,.46):post('Pot hoop',2.28,y,y+.05,.64,.285,'5b4a24',10)
dome('Glass float',2.28,.5,.64,.2,.24,'4fa88a',10,3)
for i in range(9):box('Rear board',0,.3+i*.3,B-.005,5.8,.02,.03,'93b2bd')
rear(0,4.6,4.6,1.35,8,2,white,'glow_ffeec6');rear(-1.5,1.6,1.5,1.3,3,2,white,'glow_fff0cd');rear(1.5,1.6,1.5,1.3,3,2,white,'glow_fff0cd')
box('Rear hood',0,5.42,B-.12,5.0,.09,.3,'2f6f9c');box('Rear rail',0,3.78,B-.16,4.8,.07,.06,white)
for i in range(5):
    x=-1.9+i*.95;box('Towel',x,3.5,B-.17,.6,.55,.03,('e8562f','fdfbf2','2f6f9c','f2c14e','fdfbf2')[i])
finish('umikaze')

# General store: patterned copper plates and everything hung outside.
W=2.985
begin('Copper general store')
copper1,copper2,copper3='5fa08c','4b8a78','7ab8a3'
shell(W,3.05,'8a5a35',[(-2.75,-.86,.0,2.55,'f3e6cf'),door,(.86,2.75,.0,2.55,'f3e6cf')],1.2)
wall(-W,W,3.05,6.1,-.4,0,copper1,[(-2.3,-1.1,4.35,5.6),(-.6,.6,4.35,5.6),(1.1,2.3,4.35,5.6)]);block('Upper body',-W,W,3.05,5.9,-5.78,-.4,'8a6a4c')
front('Stepped top',[(-W,6.1),(W,6.1),(W,6.3),(1.9,6.3),(1.9,6.55),(1.0,6.55),(1.0,6.85),(-1.0,6.85),(-1.0,6.55),(-1.9,6.55),(-1.9,6.3),(-W,6.3)],-.4,.05,copper2)
for x in (-1.7,0,1.7):window(x,4.98,-.05,1.12,1.18,2,3,'f3e6cf','glow_ffe3ae',.06);front('Window hood',[(x-.75,5.72),(x+.75,5.72),(x,6.04)],-.02,.16,copper3);box('Window sill',x,4.28,.1,1.42,.1,.24,copper3)
for i in range(18):
    for j in range(3):x=-2.82+i*.332;y=3.98+j*.0;c=(copper2,copper3)[(i+j)%2];front('Diamond plate',[(x-.15,4.02),(x,3.87),(x+.15,4.02),(x,4.17)],.0,.03,c) if j==0 else None
for x in (-2.64,-.85,.85,2.64):
    for j in range(7):front('Scale plate',oval(x,4.45+j*.2,.17,.12,8,pi,tau),.0,.025+.004*(j%2),(copper2,copper3)[j%2])
front('Crest',oval(0,6.48,.24,n=16),.05,.12,gold);front('Broom crest',[(-.05,6.62),(.05,6.62),(.05,6.48),(.14,6.32),(-.14,6.32),(-.05,6.48)],.12,.14,copper2)
def hangings(s):
    x=s*1.8;box('Pole',x,2.5,.12,1.9,.05,.05,wood)
    shelves('box',x-.92,x+.92,(.42,.86,1.3,1.74),-.72,6,['c93a2a','f2c14e','3f7fa8','fffaf0','5fa08c'],wood)
    for i in range(4):
        u=x+(i-1.5)*.47
        if (i+(s>0))%4==0:beam('Broom',(u,2.46,.12),(u,1.5,.12),.035,'d8b27a');front('Broom head',[(u-.05,1.55),(u+.05,1.55),(u+.17,1.1),(u-.17,1.1)],.07,.17,'b98a3c')
        elif (i+(s>0))%4==1:beam('Hook',(u,2.46,.12),(u,2.3,.12),.02,iron);post('Pail',u,1.95,2.25,.12,.14,('5f9fc4','e8758a')[s>0],10,.18);ring('Pail grip',u,2.25,.15,.17,.11,.13,iron,10)
        elif (i+(s>0))%4==2:beam('Hook',(u,2.46,.12),(u,2.2,.12),.02,iron);dome('Kettle',u,1.95,.12,.17,.2,'d9b04a',10,3);post('Kettle',u,1.87,1.95,.12,.13,'d9b04a',10,.17);beam('Spout',(u+.12,1.97,.12),(u+.27,2.1,.12),.05,'d9b04a')
        else:ring('Sieve',u,2.12,.2,.25,.06,.17,'d8b27a',14);front('Mesh',oval(u,2.12,.2,n=14),.1,.12,'c9b98f')
    box('Enamel sign',s*2.86,1.5,.04,.2,.9,.03,('2f5f9c','c93a2a')[s>0]);box('Enamel band',s*2.86,1.5,.06,.12,.6,.01,'fffaf0')
both(hangings)
side('Tin eave',[(-.02,3.2),(1.02,2.86),(1.02,2.79),(-.02,3.1)],-W,W,copper2)
for i in range(19):x=-W+.09+i*.322;beam('Eave seam',(x,3.2,-.02),(x,2.88,1.02),.045,copper3)
entry('glass',wood);flank(W,(1.7,4.9),'f3e6cf');post('Basin',2.3,0,.26,.64,.2,'9fb2b0',12,.28);post('Basin',2.3,.2,.46,.64,.2,'9fb2b0',12,.28);post('Bowl stack',2.3,.4,.62,.64,.14,'5f9fc4',10,.2)
for x in (-1.7,0,1.7):rear(x,4.7,1.1,1.1,2,3,'f3e6cf')
rear(-1.6,1.6,1.7,1.1,5,1,'5b3a28');rear(1.6,1.6,1.7,1.1,5,1,'5b3a28')
block('Rear band',-W,W,2.95,3.2,B-.16,B+.02,'4b8a78');block('Rear dado',-W,W,0,.7,B-.05,B+.02,'5b3a28')
for i,c in enumerate(('d8b27a','b98a3c','d8b27a')):ring('Rear basket',-.42+i*.42,1.85-.24*(i%2),.1,.19,B-.12,B-.02,c,12)
beam('Rear pipe',(2.75,.1,B-.06),(2.75,5.8,B-.06),.09,'4b8a78')
finish('nichiyo')

# Wagashi: a black plaster storehouse shop with thick shutters.
begin('Storehouse confectioner')
sumi,namako='2c2e35','8d959c'
shell(W,5.95,sumi,[(-2.65,-.95,.9,2.4,'glow_ffe7bd'),door,(.95,2.65,.9,2.4,'glow_ffe7bd')],.7)
def dado(s):
    x=s*1.84;block('Tile dado',*sorted((s*.72,s*2.96)),0,.8,0,.06,namako)
    for i in range(7):
        for d in (-1,1):u=s*(.9+i*.33);beam('White joint',(u-d*.15,.06,.08),(u+d*.15,.74,.08),.055,white)
    box('Dado cap',x,.83,.07,2.26,.08,.16,white);shelves('ball',x-.8,x+.8,(1.2,1.75),-.38,7,['f6b8c4','fffaf0','a9c97a','d9a15a'],'a4683c')
    glaze(x-.85,x+.85,.9,2.4,1,1,'5b2f26')
    for i in range(10):box('Fine bar',x-.76+i*.169,1.65,.0,.03,1.45,.04,'5b2f26')
    # Upper window with shutters folded back, each stepped like a safe door.
    u=s*1.5;window(u,4.75,.02,.72,1.05,3,1,white,'glow_ffd79a',.1)
    for q in (-1,1):
        for k in range(3):box('Shutter step',u+q*(.72),4.75,.06+k*.07,.5-.09*k,1.36-.13*k,.07,(sumi,'3b3e47','4a4e58')[k])
        box('Shutter ring',u+q*.72,4.75,.28,.09,.09,.04,gold)
    side('Hachimaki',[(0,5.55),(.16,5.6),(.3,5.95),(0,5.95)],*sorted((0,s*(W+.02))),sumi)
both(dado)
for y,d in ((5.95,.75),(5.8,.5)):box('Eave step',0,y,d/2-.05,2*W+.04,.13,d,sumi)
tiled(-W-.06,W+.06,-2.9,7.35,.95,6.02,'454b57','5b6270',.29);tiled(-W-.06,W+.06,-2.9,7.35,-5.95,6.1,'454b57','5b6270',.5)
for s in (-1,1):side('Gable',[(-.3,6.0),(-5.75,6.0),(-2.9,7.2)],*sorted((s*(W-.12),s*(W-.01))),sumi);block('Ridge ogre',*sorted((s*(W-.3),s*(W+.1))),7.3,8.05,-3.2,-2.6,'454b57')
block('Ridge box',-W+.1,W-.1,7.3,7.72,-3.12,-2.68,sumi);block('Ridge line',-W+.1,W-.1,7.42,7.5,-3.14,-2.66,white);block('Ridge tiles',-W+.05,W-.05,7.72,7.84,-3.2,-2.6,'5b6270')
tiled(-W-.03,W+.03,-.02,3.42,1.05,2.92,'454b57','5b6270',.29,.09)
noren(-.7,.7,2.38,.95,.16,3,'9e2f45','ffe6d2');entry('slide','5b2f26');flank(W,(4.6,),white,'glow_ffd79a')
box('Red bench',2.3,.28,.64,.5,.08,.36,'c93a2a')
for a in (-.18,.18):box('Bench leg',2.3+a,.13,.64,.06,.26,.3,dark)
post('Dango plate',2.3,.32,.35,.64,.14,'8a5a35',10)
for i in range(3):dome('Dango',2.22+i*.08,.35,.64,.05,.08,('f6b8c4','fffaf0','a9c97a')[i],6,2)
block('Rear dado',-W,W,0,1.1,B-.05,B+.02,namako)
for i in range(16):
    for d in (-1,1):u=-2.75+i*.367;beam('Rear joint',(u-d*.18,.06,B-.07),(u+d*.18,1.04,B-.07),.055,white)
for x in (-1.5,1.5):
    rear(x,4.6,.8,1.0,3,1,white,'glow_ffd79a')
    for q in (-1,1):box('Rear shutter',x+q*.78,4.6,B-.08,.5,1.25,.14,'3b3e47')
box('Rear line',0,3.1,B-.03,5.9,.14,.08,white);rear(0,2.0,1.6,.8,8,1,white,'glow_ffe7bd')
finish('wagashi')

# Castella: a pastel western house with a two-storey veranda.
W=2.94
begin('Veranda house')
lemon,shut='f3dc98','3f7a5e'
block('House',-W,W,0,5.75,-5.78,-1.15,lemon);block('Veranda floor',-W,W,0,.1,-1.15,.1,'d8cfc0');block('Gallery floor',-W,W,2.95,3.2,-1.2,.1,white);block('Frieze',-W,W,5.5,5.85,-1.2,.1,white)
for i in range(30):box('Clapboard',0,.25+i*.182,-1.14,5.85,.018,.03,'dcc47e')
for y0,y1 in ((.1,2.95),(3.2,5.5)):
    for x in (-2.78,-.92,.92,2.78):
        post('Column',x,y0+.14,y1-.16,-.08,.11,white,12,.09);box('Column foot',x,y0+.07,-.08,.32,.14,.32,white);box('Column head',x,y1-.09,-.08,.32,.16,.3,white)
    for a,b in ((-2.78,-.92),(-.92,.92),(.92,2.78)):
        m,r=(a+b)/2,(b-a)/2-.1;pts=[(m+r*cos(pi*i/12),y1-.5+.42*sin(pi*i/12)) for i in range(13)]
        front('Arch',[(b,y1)]+[(b,y1-.5)]+pts+[(a,y1-.5),(a,y1)],-.14,.0,white)
def french(s):
    x=s*1.85
    for y,h in ((1.32,1.95),(4.3,1.75)):
        window(x,y,-1.08,.8,h,2,4,white,'glow_ffe9b4',.07)
        for q in (-1,1):
            box('Shutter',x+q*.64,y,-1.07,.36,h+.1,.06,shut)
            for i in range(9):box('Louvre',x+q*.64,y-h/2+.12+i*h/9,-1.03,.28,.05,.02,'2f6249')
    rails(*sorted((s*1.03,s*2.68)),3.2,-.06,.66,9,white,.05)
    box('Glass case',x,.62,-.55,1.2,.7,.4,'glow_fff3d0')
    for i in range(3):box('Castella',x+(i-1)*.36,1.06,-.52,.3,.13,.3,'f2c14e');box('Castella crust',x+(i-1)*.36,1.14,-.52,.3,.04,.3,'8a4a24')
both(french)
window(0,4.3,-1.08,1.0,1.9,2,4,white,'glow_ffe9b4',.07)
# A sliced castella on the gallery instead of a balustrade.
box('Loaf',0,3.62,-.02,1.46,.52,.42,'f6cf5c');box('Loaf crust',0,3.93,-.02,1.48,.12,.44,'7d4020');box('Loaf foot',0,3.35,-.02,1.48,.07,.44,'a8602f')
for x in (-.36,0,.36):box('Slice',x,3.65,.2,.025,.5,.02,'d9a93c')
front('Pediment',[(-1.4,5.85),(1.4,5.85),(0,6.6)],-1.2,.16,white);front('Pediment face',[(-1.05,5.93),(1.05,5.93),(0,6.46)],.16,.19,lemon);front('Pediment light',oval(0,6.12,.15,n=12),.19,.22,'glow_ffe9b4')
hip(-W-.12,W+.12,-5.92,.3,5.88,7.0,1.9,'a5543d','8c4330');block('Chimney',1.7,2.2,6.3,7.7,-3.9,-3.4,'c98a6a');block('Chimney cap',1.64,2.26,7.66,7.78,-3.96,-3.34,white)
entry('solid',white,'glow_ffe9b4',z=-1.02,panel=shut);flank(W,(1.7,4.4),white)
side('Awning rail',[(.1,3.1),(.5,2.95),(.5,2.88),(.1,3.0)],-W,W,shut)
box('Planter',2.26,.2,.64,.42,.4,.4,white);dome('Topiary',2.26,.42,.64,.24,.44,'3d7748',8,3)
finish('castella')

# Second-hand books: scratch tiles, a mansard and an open book for a porch.
begin('Tiled bookshop')
scratch,scr2='7b5138','6a442e'
shell(W,5.3,scratch,[(-2.7,-.84,.12,2.5,'4a2b20'),door,(.84,2.7,.12,2.5,'4a2b20')],.75)
for j in range(24):
    y=2.78+j*.105
    for i in range(11):
        x=-2.7+i*.54+.27*(j%2)
        if abs(x)<2.8 and not (4.0<y<5.05 and min(abs(x-a) for a in (-1.85,0,1.85))<.72):box('Scratch tile',x,y,.005,.5,.085,.02,(scr2,'8a5f45','72492f')[(i*2+j*3)%3])
bookc=['8c3b2e','2f5a6b','d0a24a','4f6b45','e9dcc0','5b3a5e','b5603a']
def stacks(s):
    x=s*1.77;shelves('book',x-.9,x+.9,(.2,.66,1.12,1.58,2.04),-.42,13,bookc,dark);glaze(x-.93,x+.93,.12,2.5,1,1,dark);box('Kerb',x,.08,.06,1.95,.16,.24,'8d8580')
    box('Cart box',x,.36,.2,1.6,.3,.24,'a4683c')
    for i in range(12):box('Bargain book',x-.72+i*.131,.52,.2,.1,.24,.2,bookc[(i*3)%7])
both(stacks)
for x in (-1.85,0,1.85):
    window(x,4.52,.03,.98,.92,2,2,'5f8f80','glow_ffd79a',.08,'cbb58c')
    for i in range(6):box('Window book',x-.38+i*.15,4.2,.0,.11,.24+.05*(i%3),.06,bookc[(i*2+int(x))%7])
box('Tile band',0,5.24,.06,5.95,.2,.2,'cbb58c')
side('Mansard',[(.1,5.32),(-.85,6.75),(-5.0,6.75),(-5.85,5.32)],-W-.04,W+.04,'5f8f80')
for i in range(15):x=-2.8+i*.4;beam('Copper seam',(x,5.34,.12),(x,6.77,-.83),.05,'78a896')
block('Dormer',-.75,.75,5.5,6.55,-1.4,-.12,'5f8f80');window(0,6.0,-.08,1.0,.66,3,1,'cbb58c','glow_ffd79a',.07);front('Dormer roof',[(-.95,6.5),(.95,6.5),(0,7.05)],-1.6,.05,'4d7a6c')
# Open book over the door: two bowed pages, cover and a ribbon.
for s in (-1,1):
    pts=[(s*(.03+.26*i),2.86+.26*sin(pi*min(1,i/7.5)*.62)) for i in range(7)]
    front('Book page',pts+[(x,y-.13) for x,y in pts[::-1]],.0,1.0,'fbf3dc');front('Book cover',[(x*1.03,y-.13) for x,y in pts]+[(x*1.03,y-.2) for x,y in pts[::-1]],-.02,1.06,'8c3b2e')
    for i in range(4):beam('Page edge',(pts[0][0],pts[0][1]-.03*i-.02,1.005),(pts[6][0],pts[6][1]-.03*i-.02,1.005),.012,'d8c9a0')
box('Ribbon',.1,2.6,1.02,.1,.42,.02,gold)
entry('solid',dark,'glow_ffe0a0',panel='5b2f26');flank(W,(1.6,4.5),'5f8f80')
for i in range(6):box('Book pile',2.26+.03*(i%2),.07+i*.13,.64,.44-.03*i,.12,.34,bookc[(i*3)%7])
finish('kosho')

# ---- South alley: nothing stands on the lane here ---------------------------
W=3.65
# Greengrocer: a market hall roof over stepped crates.
begin('Market greengrocer')
mgreen='2f7a4a'
shell(W,3.05,'e9e2c8',[(-3.3,-.85,.0,2.6,'glow_fff3d0'),door,(.85,3.3,.0,2.6,'glow_fff3d0')],1.4)
fruit=[['e0452f','f2a02e','8fbf3f'],['f2a02e','f6d33c','e0452f'],['6fa24b','b04a7a','f2a02e'],['8a4a9c','8fbf3f','f6d33c']]
def crates(s):
    x=s*2.07
    for j in range(4):
        y=.34+j*.36;z=-.12-j*.32;box('Crate',x,y,z,2.4,.16,.34,'c99a5a');box('Crate lip',x,y+.06,z+.17,2.4,.14,.03,'a87a40')
        for q in (-.4,.4):box('Crate split',x+q,y+.05,z,.04,.16,.34,'a87a40')
        for i in range(3):
            for k in range(4):dome('Fruit',x-.98+i*.81+k*.19-.12,y+.07,z-.03+.08*(k%2),.1,.16,fruit[(j+(s>0))%4][i],7,2)
    for i in range(3):box('Price card',x+(i-1)*.8,1.0,.08,.3,.2,.02,'fffaf0');box('Price ink',x+(i-1)*.8,1.02,.095,.18,.04,.01,'d9302a')
    for q in (-1,1):box('Iron post',x+q*1.26,1.5,.0,.1,3.0,.12,mgreen)
    for i in range(2):beam('Lamp wire',(x-.5+i,2.6,-.4),(x-.5+i,2.38,-.4),.02,black);post('Lamp shade',x-.5+i,2.2,2.38,-.4,.22,mgreen,10,.05);dome('Lamp',x-.5+i,2.2,-.4,.09,.09,'glow_fff0b8',8,2,True)
both(crates);canvas(-W+.03,W-.03,2.98,1.0,.36,[mgreen,'fdfbf0'],18,lip=.18);entry('glass',mgreen,'glow_fff3d0')
front('Hall end',[(-W,3.05),(W,3.05),(W,4.1),(2.4,5.05),(-2.4,5.05),(-W,4.1)],-5.7,-.12,'glow_dff0dc')
for a,b in (((-W,4.1),(-2.4,5.05)),((-2.4,5.05),(2.4,5.05)),((2.4,5.05),(W,4.1)),((-W,4.1),(W,4.1))):beam('Truss',(*a,-.08),(*b,-.08),.12,mgreen)
for i in range(9):x=-2.92+i*.73;t=5.05 if abs(x)<2.4 else 4.1+(W-abs(x))*.76;beam('Truss web',(x,4.1,-.08),(x+(.36 if i%2 else -.36)*(abs(x)<2.5),t,-.08),.06,mgreen);box('Hall bar',x,3.6,-.08,.06,1.0,.06,mgreen)
block('Lantern roof',-1.3,1.3,5.05,5.5,-5.4,-.5,'glow_eaf6e4');gabled(1.55,-5.6,-.25,5.42,5.95,mgreen,'3f9460',.1)
for s in (-1,1):front('Hall roof',[(s*2.3,5.17),(s*(W+.1),4.13),(s*(W+.1),4.02),(s*2.3,5.06)],-5.8,.12,mgreen);block('Hall roof',*sorted((s*1.25,s*2.35)),5.05,5.17,-5.8,.12,mgreen)
dome('Apple',-2.75,4.72,-.7,.52,.5,'d9302a',14,4);dome('Apple',-2.75,4.72,-.7,.52,.42,'d9302a',14,4,True);beam('Apple stalk',(-2.75,5.1,-.7),(-2.65,5.45,-.7),.06,wood);front('Apple leaf',oval(-2.45,5.38,.2,.1,8),-.72,-.68,'6fb45a')
flank(W,(1.8,),mgreen)
finish('seika')

# Kazamitei: charred cedar under one long slope, a wind cock on the high side.
begin('Weathercock grill')
char,oak='34302f','b07a46'
shell(W,3.05,char,[(-3.3,-.95,.65,2.4),door,(.95,3.3,.65,2.4)],.8)
front('Slope wall',[(-W,3.05),(W,3.05),(W,6.35),(-W,4.15)],-5.7,0,char)
for i in range(29):x=-3.55+i*.2535;t=5.25+x*.3;box('Batten',x,(3.05+t)/2,.02,.05,t-3.05,.04,'4a4442')
front('Long roof',[(-W-.12,4.24),(W+.12,6.49),(W+.12,6.32),(-W-.12,4.07)],-5.85,.75,'7a3a2c')
for i in range(12):x=-3.6+i*.655;y=5.25+x*.3;beam('Roof seam',(x,y+.14,-5.85),(x,y+.14,.76),.05,'944a38')
window(1.75,4.75,.04,2.3,1.5,4,2,oak,'glow_ffdca0',.1);window(-1.7,3.92,.04,1.5,.66,3,1,oak,'glow_ffdca0',.08);box('Window box',1.75,3.86,.18,2.5,.2,.26,oak)
for i in range(9):dome('Herb',.7+i*.265,3.94,.2,.14,.2,('6fa24b','4e894a')[i%2],6,2)
def dining(s):
    x=s*2.12;glaze(x-1.17,x+1.17,.65,2.4,2,1,oak);box('Counter',x,.92,-.4,2.2,.07,.42,oak);goods('cup',x-1.0,x+1.0,.96,-.38,5,['e9dcc0','33506e']);box('Oak dado',x,.33,.03,2.4,.6,.05,oak)
    for i in range(3):post('Lamp shade',x+(i-1)*.7,2.05,2.25,-.35,.18,'d9772e',10,.05);dome('Lamp',x+(i-1)*.7,2.05,-.35,.08,.08,'glow_fff0b8',8,2,True)
both(dining);side('Lean-to',[(-.02,3.16),(1.0,2.86),(1.0,2.78),(-.02,3.06)],-W,W,'7a3a2c')
for i in range(14):x=-3.5+i*.54;box('Rafter',x,2.86,.5,.08,.09,.9,oak)
noren(-.7,.7,2.36,.8,.16,3,'fdf8ea','c8542e');entry('slide',oak)
beam('Vane mast',(2.6,6.2,-.9),(2.6,7.6,-.9),.07,iron)
for a,b in (((2.05,7.0,-.9),(3.15,7.0,-.9)),((2.6,7.0,-1.4),(2.6,7.0,-.4))):beam('Compass arm',a,b,.04,iron)
# The arrow and the cock turn on the mast: lively.py.
flank(W,(1.7,),oak)
finish('kazami')

# Clock shop: a carved cuckoo-clock chalet with weights and a pendulum.
begin('Cuckoo clock house')
carv,carv2,leaf='8b4f2c','6d3a20','4f7a3c'
shell(W,3.0,carv,[(-3.25,-.95,.7,2.4),door,(.95,3.25,.7,2.4)],.8)
block('Upper',-W+.12,W-.12,3.0,5.9,-5.7,0,carv);front('Gable',[(-W+.12,5.9),(W-.12,5.9),(0,8.45)],-5.7,0,carv)
for i in range(18):y=3.12+i*.3;w=W-.14 if y<5.9 else (8.45-y)*1.38;box('Log line',0,y,.006,2*max(.1,w),.03,.02,carv2) if w>.2 else None
gabled(W+.02,-5.85,.75,5.72,8.75,carv2,'5a2e18',.16)
for s in (-1,1):
    for i in range(9):t=(i+.5)/9;x=s*(W-.05)*(1-t);y=5.68+3.0*t;front('Carved edge',oval(x,y-.12,.2,n=8),.7,.8,'a4683c')
    # Oak leaves round the dial.
    for i in range(7):
        a=-.5+i*.42;x=s*1.62*cos(a);y=5.35+1.5*sin(a);front('Oak leaf',oval(x,y,.3,.17,7),.04,.12+.02*(i%2),(leaf,'638f48')[i%2])
front('Dial edge',oval(0,5.3,1.2,n=30),.0,.14,gold);front('Dial',oval(0,5.3,1.08,n=30),.14,.17,'fbf3dc')
for i in range(12):
    a=i*tau/12;beam('Hour',(.84*sin(a),5.3+.84*cos(a),.18),(1.0*sin(a),5.3+1.0*cos(a),.18),.09 if i%3==0 else .05,carv2)
# Hands, bird, shutters and pendulums move: lively.py.
for s in (-1,1):
    x=s*2.62;box('Pendulum case',x,4.22,.03,.80,2.0,.10,'a4683c');box('Pendulum back',x,4.22,.085,.64,1.82,.03,'2e1710')
    front('Case gable',[(x-.5,5.2),(x+.5,5.2),(x,5.52)],-.02,.2,carv2);front('Case leaf',oval(x,5.3,.1,.08,8),.2,.23,leaf);box('Case foot',x,3.19,.06,.88,.09,.18,carv2)
    for q in (-1,1):box('Case jamb',x+q*.36,4.22,.13,.07,1.96,.14,'a4683c')
box('Cuckoo frame',0,7.12,.04,.9,.9,.12,'a4683c');box('Cuckoo dark',0,7.12,.09,.66,.68,.05,'2e1710')
# Pine-cone weights hang beside the door, high over the step.
for s in (-1,1):
    beam('Chain',(s*.82,3.95,.24),(s*.82,2.75,.24),.03,gold)
    for i in range(5):r=(.08,.13,.15,.12,.06)[i];post('Pine cone',s*.82,2.2+i*.12,2.32+i*.12,.24,r,('5a2e18','7d4a2c')[i%2],8,r*.75)
def clocks(s):
    x=s*2.1;glaze(x-1.15,x+1.15,.7,2.4,2,1,'a4683c');box('Window dado',x,.36,.04,2.4,.6,.06,carv2)
    for i,(dx,y,r) in enumerate(((-.8,1.95,.24),(-.15,1.85,.33),(.65,1.95,.27),(-.7,1.25,.28),(.1,1.2,.22),(.8,1.25,.25))):
        front('Clock',oval(x+dx,y,r,n=12),-.76,-.7,(gold,'33506e','a5342c')[i%3]);front('Clock face',oval(x+dx,y,r*.78,n=12),-.7,-.68,'glow_fffaf0');beam('Clock hand',(x+dx,y,-.67),(x+dx+r*.4,y+r*.35,-.67),.025,black);beam('Clock hand',(x+dx,y,-.67),(x+dx-r*.1,y+r*.6,-.67),.02,black)
both(clocks);side('Hood',[(0,3.12),(.95,2.86),(.95,2.78),(0,3.02)],-W+.1,W-.1,carv2)
for i in range(22):front('Hood edge',oval(-3.35+i*.319,2.8,.13,n=7),.92,.98,'a4683c')
entry('solid',carv2,'glow_ffe0a0',panel=leaf);flank(W-.1,(1.7,4.5),'a4683c')
finish('tokei')

# Takoyaki: a red stand with a griddle and the octopus holding the roof.
begin('Octopus stand')
tred,tyel='c5281f','f6cf3c'
shell(W,3.75,tred,[(-3.3,-.85,.95,2.35,'glow_ffdca0'),door,(.85,3.3,.95,2.35,'glow_ffdca0')],1.2)
for i in range(36):x=-3.55+i*.203;box('Corrugation',x,3.2,.0,.07,1.0,.06,'a81f18') if i%2 else None
def griddle(s):
    x=s*2.07;box('Iron plate',x,1.02,-.4,2.3,.1,.62,'33373b');box('Counter',x,.9,.12,2.55,.1,.42,'d8b27a');box('Yellow dado',x,.45,.03,2.5,.78,.06,tyel)
    for i in range(9):
        for j in range(3):dome('Ball',x-1.0+i*.25,1.07,-.58+j*.19,.085,.13,('b5682d','c98540','a4562a')[(i+j)%3],7,2)
    for i in range(3):front('Dado ball',oval(x+(i-1)*.8,.45,.24,n=12),.06,.08,tred);front('Dado ball',oval(x+(i-1)*.8,.45,.15,n=10),.08,.09,'fff3d2')
    for i in range(3):box('Boat',x-.6+i*.6,.99,.16,.42,.07,.18,'e9d3a0');[dome('Ball',x-.72+i*.6+k*.12,1.01,.16,.06,.1,'b5682d',6,2) for k in range(3)]
    glaze(x-1.22,x+1.22,.95,2.35,1,1,'8c1f18');box('Hood',x,2.2,-.7,2.3,.24,.7,'9aa0a4')
both(griddle);canvas(-W+.03,W-.03,2.8,1.0,.3,[tyel,tred],16,lip=.17)
noren(-.68,.68,2.38,.6,.12,3,'fff3d2',tred);entry('slide','8c1f18');block('Roof',-W-.04,W+.04,3.72,3.9,-5.82,.06,'8c1f18');flank(W,(1.8,),tyel)
# The octopus holding the roof moves: lively.py and src/lively.js.
finish('tako')

# Green shop: a concrete frame filled with plants, and a tree through the roof.
begin('Planted frame')
frame,leafs='d3d0c4',('4e894a','6fa24b','3d7748','8ab85c')
shell(W,3.0,frame,[(-3.25,-.9,.35,2.5,'glow_eef6dc'),door,(.9,3.25,.35,2.5,'glow_eef6dc')],1.1)
block('Green room',-W,W,3.0,5.9,-5.78,-1.2,'8fae8a')
for x in (-3.55,-1.2,1.2,3.55):block('Frame post',x-.11,x+.11,3.0,6.1,-1.3,.02,frame)
for y in (3.0,4.45,5.95):block('Frame slab',-W,W,y,y+.17,-1.3,.02,frame)
for j,y in enumerate((3.17,4.62)):
    for i in range(3):
        x=(i-1)*2.37
        if (i+j)%2:box('Garden window',x,y+.62,-1.17,1.9,1.1,.03,'glow_f3f6d8')
        box('Long planter',x,y+.13,-.12,2.05,.24,.28,'a4553c')
        for k in range(6):
            u=x-.86+k*.345;h=(.35,.62,.45,.8,.5,.7)[(k+i*2+j)%6];dome('Plant',u,y+.22,-.16,.2,h,leafs[(k+i+j)%4],7,3)
            if (k+i)%3==0:
                for q in range(4):dome('Trailing leaf',u+.05*(q%2),y+.02-q*.17,.06,.1,.14,leafs[(q+k)%4],6,2)
            if (k+j)%4==1:dome('Bloom',u,y+.22+h*.8,-.02,.09,.12,('f6d33c','ee697f','fff4cf')[k%3],6,2)
# The tree grows from the middle bay.
beam('Trunk',(0,3.1,-.75),(.12,5.2,-.8),.22,wood);beam('Trunk',(.12,5.2,-.8),(-.1,6.5,-.9),.17,wood)
for i,(x,y,z,r) in enumerate(((-.1,6.55,-1.0,.95),(.75,6.35,-1.3,.7),(-.85,6.3,-1.2,.72),(.1,7.0,-1.4,.6))):dome('Crown',x,y,z,r,r*.85,leafs[i],10,3);dome('Crown',x,y,z,r,r*.4,leafs[i],10,2,True)
def pots(s):
    x=s*2.07;glaze(x-1.17,x+1.17,.35,2.5,2,1,black);shelves('jar',x-1.1,x+1.1,(1.5,),-.55,6,['4e894a','a4553c','6fa24b'],'b98a54')
    for i in range(5):
        u=x-.92+i*.46;post('Terracotta',u,.4,.68,-.4,.11,'a4553c',8,.16)
        if i%2:
            for q in range(5):beam('Blade leaf',(u,.66,-.4),(u+.22*cos(q*1.25),1.25+.1*(q%2),-.4+.18*sin(q*1.25)),.05,leafs[q%4])
        else:dome('Cactus',u,.66,-.4,.13,.5,'3d7748',8,3);dome('Cactus flower',u,1.13,-.4,.06,.08,'ee697f',6,2)
    post('Hanging pot',x,2.0,2.2,-.25,.1,'d8b27a',8,.16);dome('Hanging leaf',x,1.72,-.25,.24,.42,'6fa24b',7,2)
both(pots);box('Canopy',0,2.92,.5,2*W-.1,.12,1.0,'8a5a35');box('Canopy light',0,2.85,.5,6.0,.02,.1,'glow_fff6dc');entry('glass',black,'glow_eef6dc');flank(W,(1.7,),black)
finish('midori')

# Yubae: a rounded clay house with a setting sun over the door.
begin('Sunset clay house')
clay,clay2='de8f5c','c97545'
prof=[(-W,0),(W,0),(W,3.3),(3.45,3.75),(3.0,4.02),(2.2,4.1),(1.7,4.4),(1.05,4.82),(0,4.98),(-1.05,4.82),(-1.7,4.4),(-2.2,4.1),(-3.0,4.02),(-3.45,3.75),(-W,3.3)]
shell(W,2.72,clay,[(-3.1,-1.15,.9,2.2,'glow_ffcf8a'),door,(1.15,3.1,.9,2.2,'glow_ffcf8a')],.7)
front('Clay top',[(x,max(2.72,y)) for x,y in prof[2:]]+[(-W,2.72),(W,2.72)],-5.78,0,clay);front('Clay edge',[(x,y+.02) for x,y in prof[2:]]+[(x*.975,y-.16) for x,y in prof[2:][::-1]],-.1,.09,clay2)
cols=['glow_ffe07a','glow_ffc45e','glow_ff9f52','glow_f77a52','glow_d95a60','8c4a72']
for i in range(6):r=1.3-i*.0;a=0;y0=3.42+(5-i)*.205;y1=y0+.17;q=[(s*(max(0,1.28**2-(y-3.42)**2))**.5,y) for s,y in ((1,y0),(1,(y0+y1)/2),(1,min(4.69,y1)),(-1,min(4.69,y1)),(-1,(y0+y1)/2),(-1,y0))];front('Sun band',q,.0,.07+.01*i,cols[i])
hoop('Sun rim',0,3.42,1.3,1.42,.0,.13,'f6d9a8',18)
for s in (-1,1):
    for i in range(4):y=3.42+i*.14;beam('Sea line',(s*(1.6+.18*i),y,.03),(s*(3.2-.1*i),y,.03),.05,('5f8fa8','8c4a72','f6d9a8','5f8fa8')[i])
def patio(s):
    x=s*2.12;glaze(x-.97,x+.97,.9,2.2,2,1,'8a4a2c');front('Window brow',[(x+1.12*cos(pi*i/10),2.2+.24*sin(pi*i/10)) for i in range(11)],-.02,.1,clay2);box('Tile sill',x,.84,.1,2.2,.1,.3,'f6d9a8')
    for i in range(8):box('Sill tile',x-.96+i*.274,.84,.255,.24,.08,.01,('2f7f9c','f2c14e')[i%2])
    box('Table',x,1.05,-.36,1.5,.05,.36,'8a4a2c')
    for i in range(3):post('Squash',x-.5+i*.5,1.08,1.2,-.34,.06,'glow_f0603c',8,.07);post('Squash',x-.5+i*.5,1.2,1.38,-.34,.07,'glow_ffb84a',8,.085);beam('Straw',(x-.5+i*.5,1.3,-.34),(x-.42+i*.5,1.55,-.34),.02,white)
    for i in range(3):beam('Roof pole',(s*(2.45+i*.42),3.0,-.2),(s*(2.45+i*.42),3.0,.3),.13,'8a4a2c')
both(patio)
side('Reed awning',[(-.02,2.74),(.95,2.6),(.95,2.53),(-.02,2.66)],-1.5,1.5,'c9a65e')
for i in range(16):beam('Reed',(-1.45+i*.193,2.75,-.02),(-1.45+i*.193,2.61,1.0),.05,('b8923f','d9b86a')[i%2])
entry('solid','8a4a2c','glow_ffcf8a',panel='2f7f9c');flank(W,(1.6,),'8a4a2c')
for x,h in ((-3.2,.62),(-2.86,.4)):post('Clay jar',x,.02,h*.5,.18,.1,'a4553c',9,.16);post('Clay jar',x,h*.5,h,.18,.16,'a4553c',9,.09)
finish('yubae')

# ---- Record shop, next to the club -----------------------------------------
W=3.415
begin('Record front')
ink2,pop='1e1c26','f0a02e'
shell(W,6.2,ink2,[(-3.0,-.9,.5,2.45,'3a2f48'),door,(.9,3.0,.5,2.45,'3a2f48')],.8)
ring('Plinth',-1.25,4.62,1.42,1.62,-.02,.1,'4a4658',30);front('Platter',oval(-1.25,4.62,1.3,n=28),.0,.03,'d8dfe3')
front('Shine',[(-1.25+r*cos(a),4.62+r*sin(a)) for r,a in ((.6,.75),(1.38,.65),(1.38,1.0),(.6,.95))],.145,.155,'3d3d50');front('Shine',[(-1.25+r*cos(a+pi),4.62+r*sin(a+pi)) for r,a in ((.6,.75),(1.38,.65),(1.38,1.0),(.6,.95))],.145,.155,'3d3d50')
front('Spindle',oval(-1.25,4.62,.07,n=8),.18,.26,'d8dfe3')
post('Arm base',1.0,5.58,5.62,.1,.01,'d8dfe3',6);front('Arm base',oval(.95,5.75,.26,n=16),.0,.22,'d8dfe3');front('Arm cap',oval(.95,5.75,.15,n=12),.22,.3,ink2)
for i in range(6):
    h=(5,8,6,9,4,7)[i]
    for j in range(9):box('Level lamp',1.42+i*.32,3.5+j*.215,.02,.25,.16,.04,'3a3848')
for i,c in enumerate(('d9483f',pop,'f6e2a8','2a8f8a')):block('Pop stripe',-W,W,2.62+i*.085,2.705+i*.085,-.02,.05+.012*i,c);block('Top stripe',-W-.02,W+.02,6.2+i*.07,6.27+i*.07,-5.8,.06,c)
sleeve=['d9483f','f0a02e','2a8f8a','f6e2a8','6a48b0','e85f9a','3f7fa8','1e1c26']
def racks(s):
    x=s*1.95;glaze(x-1.05,x+1.05,.5,2.45,1,1,'4a4658',0,.08)
    for i in range(4):
        for j in range(3):
            u,y=x+(i-1.5)*.5,.95+j*.56;box('Sleeve',u,y,-.6+.12*(2-j),.45,.45,.03,sleeve[(i*3+j*5+(s>0))%8]);front('Sleeve art',oval(u,y,.14,n=(3,8,4,12)[(i+j)%4]),-.58+.12*(2-j),-.565+.12*(2-j),sleeve[(i*5+j*3+4)%8])
    for y in (.7,1.26,1.82):box('Sleeve ledge',x,y,-.4,2.0,.04,.14,'4a4658')
    box('Bin',x,.27,.06,2.1,.42,.12,pop)
both(racks);block('Canopy',-W+.05,W-.05,2.5,2.62,0,1.0,'2a8f8a');box('Canopy light',0,2.49,.5,6.0,.03,.12,'glow_ff9ad0');entry('glass','d8dfe3','glow_ffe0a0');flank(W,(1.7,4.6),'4a4658')
box('Speaker',2.735,.4,.64,.42,.8,.4,'4a2b20');ring('Cone',2.735,.3,.08,.17,.84,.87,'d8dfe3',12);ring('Cone',2.735,.62,.03,.08,.84,.87,'d8dfe3',10)
# The west street sees this wall: a painted sleeve with half a record.
block('Rear mural',-3.1,3.1,.7,5.7,B-.04,B+.02,'2a8f8a')
for i,c in enumerate(('f6e2a8',pop,'d9483f')):block('Rear stripe',-3.1,3.1,1.1+i*.34,1.44+i*.34,B-.06,B+.02,c)
for i,(r,c) in enumerate(((1.75,'0d0c12'),(1.5,'34323f'),(1.46,'0d0c12'),(1.16,'34323f'),(1.12,'0d0c12'),(.62,pop),(.4,'fff3d2'),(.09,'0d0c12'))):reardisc(.75,3.55,r,i+3,c,30)
for i,h in enumerate((1.0,1.7,2.4,1.4,.8)):block('Rear level',-2.75+i*.36,-2.5+i*.36,2.3,2.3+h,B-.06,B+.02,('f6e2a8',pop)[i%2])
block('Rear frame',-3.2,3.2,5.7,5.82,B-.08,B+.02,'d8dfe3');block('Rear frame',-3.2,3.2,.58,.7,B-.08,B+.02,'d8dfe3')
for s in (-1,1):block('Rear frame',*sorted((s*3.1,s*3.2)),.58,5.82,B-.08,B+.02,'d8dfe3')
for x in (-2,0,2):beam('Rear lamp',(x,6.0,B),(x,6.05,B-.3),.05,'d8dfe3');box('Rear lamp',x,5.98,B-.3,.4,.08,.12,'glow_ffe0a0')
finish('record')
