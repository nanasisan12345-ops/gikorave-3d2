"""ネコポイ777: the cabinet, its lever and button, the paw medal and the black cat chip.
Run: blender -b --factory-startup --python tools/blender/slot.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()

# Shared with src/slot-machine.js. The head leans back around its lower front edge.
W, HEAD, LEAN = .56, (1.35,.30), -.075
WIN = (0,.405,.80,.56)      # reel window in head space: centre x,y, width, height
TRAY = (-.40,.27,.455,.745) # medal tray x0,x1,z0,z1
FLOOR, RIM = .845, .895


def crown_top(x): return .83+.17*cos(min(1,abs(x)/W)*half)


def head_loop(m=0, y0=0):
    xs = [W-m-(2*(W-m))*i/24 for i in range(25)]
    return [(-W+m,y0+m),(W-m,y0+m)]+[(x,crown_top(x)-m) for x in xs]


begin('slot-body')
# --- lower cabinet
profile('Base',[(-.44,.06),(.40,.06),(.40,.74),(-.44,.74)],-W+.02,W-.02,'lacquer',.012)
rbox('Plinth',0,.035,-.02,2*W-.1,.07,.80,'satin',.01)
rbox('Kick trim',0,.082,.402,2*W-.06,.022,.016,'gold',.006)
plate('Belly',[rounded(.96,.52,.05,0,.41)],.022,'red',.006,2,.395)
outline('Belly rim',rounded(.97,.53,.055,0,.41,6),.418,.011,'gold')
outline('Belly line',rounded(.88,.44,.03,0,.41,4),.417,.0035,'gold',4)
for i,(x,y,s,t) in enumerate([(-.31,.33,.10,.25),(-.10,.49,.10,-.18),(.12,.33,.10,.2),(.33,.49,.10,-.22)]):
    for l in paw_loops(x,y,s,t,2,10): cushion('Belly paw',l,.416,.012,'gold')
for x,y,s in ((-.36,.54,.022),(-.2,.27,.018),(.01,.6,.016),(.25,.25,.02),(.40,.31,.016),(-.02,.24,.014)): plate('Star',[star(x,y,s)],.005,'gold',.001,1,.417)
for s in (-1,1):
    rbox('Corner post',s*(W-.03),.41,.385,.035,.66,.05,'gold',.012)
    with at(s*(W-.019),0,0,0,s*half):
        plate('Side inlay',[rounded(.62,.52,.05,.02*s,.41)],.012,'red',.004,1,0)
        outline('Side rim',rounded(.63,.53,.055,.02*s,.41,4),.012,.007,'gold',5)
        for l in paw_loops(.02*s,.42,.19,0,2,10): cushion('Side paw',l,.011,.012,'gold')

# --- tray table: a real bin with a floor, walls and a rounded rim
x0,x1,z0,z1 = TRAY
profile('Table lip',[(z1,.74),(.80,.76),(.815,.80),(.81,.86),(.79,RIM),(z1,RIM)],-W+.01,W-.01,'lacquer',.01)
for a,b in ((-W+.01,x0),(x1,W-.01)): rbox('Table',(a+b)/2,(.74+RIM)/2,.575,b-a,RIM-.74,.44,'lacquer',.008)
rbox('Table back',(x0+x1)/2,(.74+RIM)/2,(z0+.38)/2,x1-x0+.02,RIM-.74,z0-.38,'lacquer',.004)
rbox('Tray floor',(x0+x1)/2,FLOOR-.02,(z0+z1)/2,x1-x0+.02,.04,z1-z0+.02,'tray',0)
for x in (x0,x1): rbox('Tray side',x,(FLOOR+RIM)/2,(z0+z1)/2,.012,RIM-FLOOR,z1-z0,'deepgold',0)
for z in (z0,z1): rbox('Tray end',(x0+x1)/2,(FLOOR+RIM)/2,z,x1-x0,RIM-FLOOR,.012,'deepgold',0)
rim=[(x,RIM+.002,-y) for x,y in rounded(x1-x0+.02,z1-z0+.02,.03,(x0+x1)/2,-(z0+z1)/2,4)]
pipe('Tray rim',rim,.0115,'gold',True,8)
pipe('Lip trim',[(-W+.02,.885,.80),(W-.02,.885,.80)],.008,'gold')
pipe('Lip trim',[(-W+.02,.772,.806),(W-.02,.772,.806)],.008,'gold')
for x in (-.40,-.2,0,.2,.4):
    with at(0,.828,.812,-.1): paw(x,0,0,.042,'gold',.004)
# medal slot, left of the tray
lathe('Slot plate',[(.054,0),(.054,.008),(.048,.013),(.04,.013),(.038,.009),(0,.009)],'gold',24,-.48,RIM,.60)
rbox('Slot',-.48,RIM+.012,.60,.052,.007,.011,'black',0)
rbox('Slot lamp',-.48,RIM+.004,.70,.055,.012,.022,'redlight',.004)

# --- front between tray and button deck
profile('Chest',[(-.44,.72),(.43,.72),(.43,1.17),(.40,1.24),(-.44,1.24)],-W+.02,W-.02,'lacquer',.008)
plate('Name plate',[rounded(.54,.165,.022,0,1.075)],.018,'gold',.006,2,.428)
plate('Name field',[rounded(.505,.13,.014,0,1.075)],.006,'black',.002,1,.444)
words('ネコポイ777',0,1.073,.449,.100,.008,'name',.0018,'YuGothB.ttc',1,.95)
for s in (-1,1):
    plate('Speaker',[rounded(.20,.125,.02,s*.405,1.075)],.014,'gold',.004,1,.428)
    plate('Speaker cloth',[rounded(.175,.10,.012,s*.405,1.075)],.004,'deepgold',.001,1,.441)
    for i in range(9):
        for j in range(5):
            u,v=s*.405+(i-4+(j%2)*.5-.25)*.0185,1.075+(j-2)*.0185
            mesh('Speaker hole',[(u+.0062*cos(a),v+.0062*sin(a),.4456) for a in (tau*q/6 for q in range(6))],[tuple(range(6))],'black')
# payout mouth
plate('Mouth',[rounded(.34,.062,.02,-.065,.945),rounded(.30,.034,.012,-.065,.943)],.026,'gold',.005,2,.426)
rbox('Mouth dark',-.065,.943,.436,.30,.034,.006,'black',0)

# --- button deck, sloping towards the player
DECK=(1.105,.60,-1.13)
STOPS=(-.292,-.165,-.038)     # as in src/slot-machine.js
def stop_cap():
    lathe('Cap',[(.045,0),(.045,.014),(.041,.021),(.032,.0245),(0,.027)],'stoplight',26)
def stop_paw(x=0,y=0,z=.0255):
    for l in paw_loops(x,y-.0015,.027,0,2,8): cushion('Cap paw',l,z,.004,'ivory',2)
profile('Deck',[(.36,1.19),(.485,1.175),(.51,1.19),(.506,1.215),(.325,1.342),(.26,1.342)],-W-.006,W+.006,'lacquer',.01)
pipe('Deck trim',[(-W-.004,1.194,.512),(W+.004,1.194,.512)],.0085,'gold')
with at(0,1.283,.418,-half+.611):
    outline('Deck line',rounded(1.07,.190,.02,0,0,4),.004,.0035,'gold',4)
    # One stop button for each reel; the lit caps are parts of their own.
    for x in STOPS:
        with at(x,0,.002,half): lathe('Stop ring',[(.061,0),(.061,.010),(.056,.016),(.049,.016),(.047,.009),(.047,.004)],'gold',28)
    plate('Stop plate',[rounded(.40,.150,.030,STOPS[1],0)],.003,'satin',.001,2,0)
    outline('Stop rim',rounded(.40,.150,.030,STOPS[1],0,5),.003,.0035,'gold',5)
    for x,c in ((-.462,'redlight'),):
        with at(x,-.012,.004,half):
            lathe('Small ring',[(.040,0),(.040,.010),(.034,.014),(.030,.010)],'gold',20)
            lathe('Small lamp',[(.030,.006),(.030,.014),(0,.022)],c,18)
    with at(.27,0,.002,half): lathe('Spin ring',[(.082,0),(.082,.012),(.075,.019),(.066,.019),(.064,.010),(.064,.004)],'gold',32)

# --- head
with at(0,HEAD[0],HEAD[1],LEAN):
    wx,wy,ww,wh=WIN
    hole=rounded(ww+.105,wh+.105,.03,wx,wy,3)
    plate('Face',[head_loop(),hole],.045,'lacquer',.010,2,-.045)
    outline('Head rim',head_loop(.002),-.004,.0125,'gold',8)
    plate('Hood',[head_loop(.004),hole],.60,'lacquer',.006,1,-.66)
    outline('Back rim',head_loop(.003),-.655,.010,'gold',6)
    # bezel: gold frame, red flame field, inner gold lip
    plate('Bezel',[rounded(ww+.125,wh+.125,.036,wx,wy,3),rounded(ww+.085,wh+.085,.024,wx,wy,3)],.030,'gold',.007,2,-.012)
    plate('Flame field',[rounded(ww+.095,wh+.095,.026,wx,wy,3),rounded(ww+.012,wh+.012,.010,wx,wy,2)],.012,'red',.002,1,-.012)
    plate('Lip',[rounded(ww+.024,wh+.024,.014,wx,wy,2),rounded(ww,wh,.006,wx,wy,2)],.022,'gold',.004,1,-.016)
    # tunnel behind the glass, and the posts between the reels
    for s in (-1,1):
        rbox('Tunnel side',wx+s*(ww/2+.006),wy,-.075,.012,wh+.02,.13,'black',0)
        rbox('Tunnel end',wx,wy+s*(wh/2+.006),-.075,ww+.02,.012,.13,'black',0)
        rbox('Reel post',wx+s*ww/6,wy,-.052,.020,wh,.05,'satin',.004)
        pipe('Post trim',[(wx+s*ww/6,wy-wh/2,-.024),(wx+s*ww/6,wy+wh/2,-.024)],.004,'gold',n=6)
    rbox('Reel back',wx,wy,-.50,ww+.02,wh+.02,.01,'black',0)
    # scattered gold paws and stars on the black face
    for s in (-1,1):
        for i,(y,t) in enumerate(((.09,.3),(.21,-.25),(.33,.2),(.45,-.3),(.57,.25),(.69,-.2))): paw(s*.51,y,0,.026+.003*(i%2),'gold',.004,t*s)
        for x,y,z,t in ((.42,.80,.030,-.2),(.31,.875,.026,.2),(.21,.80,.020,-.3)): paw(s*x,y,0,z,'gold',.004,t*s)
        for x,y,r in ((.47,.775,.012),(.36,.77,.013),(.26,.86,.014),(.255,.775,.009),(.40,.87,.010),(.17,.90,.013)): plate('Star',[star(s*x,y,r)],.004,'gold',.001,1,0)
    for i,x in enumerate((-.36,-.24,-.12,0,.12,.24,.36)): paw(x,.062,0,.021,'gold',.004,(.2,-.2)[i%2])
    # cat ears
    for s in (-1,1):
        with at(s*.375,.90,-.13,-.04,s*-.10,s*-.16,1.22):
            ear=spline([(-.155,-.06),(-.135,.07),(-.075,.21),(.012,.315),(.03,.31),(.10,.19),(.148,.05),(.155,-.08)],5,False)
            ear=[(a*s,b) for a,b in ear]
            plate('Ear',[ear],.10,'fur',.020,3,-.05)
            inner=[(a*.70,b*.76+.012) for a,b in ear]
            cushion('Ear inside',inner,.0495,.005,'pink',3)
            outline('Ear seam',inner,.051,.007,'fur',5)
            outline('Ear rim',[(a*1.0,b*1.0) for a,b in ear],.0,.007,'gold',6)
            for i in range(26):
                u=(i%13-6)/6.5; b=.0+.05*(i//13); a=u*.085
                tip=(a*.55+.008*sin(i*7),b+.085+.035*cos(i*3),.062+.012*sin(i*5))
                pipe('Ear hair',[(a,b,.050),((a+tip[0])/2,(b+tip[1])/2,.062),tip],[.0065,.005,.0008],'blush' if i%3 else 'white',n=4,caps=False)

    # --- mascot: a calico with a crown, holding a sack of medals
    with at(0,.965,.045,0,0,0,1.0):
        kitty()
    ball('Seat',0,.965-.145,.02,.17,'velvet',.022,.085,24,8)
pack('slot-body')
# The quiet cabinet carries its caps as one piece with the rest.
with at(0,1.283,.418,-half+.611):
    for x in STOPS:
        with at(x,0,.004,half): stop_cap()
        stop_paw(x,0,.030)
pack('slot-idle',.24)

# --- parts that move. Their origin is the pivot.
begin('slot-lever')
lathe('Ball joint',[(.0,-.02),(.026,-.012),(.030,.004),(.022,.02),(.013,.028),(.011,.10),(.0,.10)],'chrome',18)
# a plush calico tail: it swells, bends and ends in a soft white tip
pts=spline([(0,.07,0),(.002,.13,.004),(.008,.19,.010),(.016,.25,.008),(.018,.31,-.004),(.006,.365,-.018),(-.014,.405,-.024)],5,False)
n=len(pts); rad=[.013+.027*sin(pi*min(1,.06+.90*i/(n-1)))**.75 if i<n-6 else 0 for i in range(n)]
for i in range(n-6,n): rad[i]=max(.0015,rad[n-7]*sqrt(max(0,1-((i-n+7)/6.02)**2)))
marks=[(0,8,'orange'),(8,12,'fur'),(12,16,'orange'),(16,20,'fur'),(20,24,'orange'),(24,n-1,'ivory')]
for i,j,c in marks: pipe('Tail',pts[i:j+1],rad[i:j+1],c,n=16)
for i in range(84):
    j=3+i*(n-11)//84; a=i*2.39996; p=Vector(pts[j]); r=rad[j]*.95; c=next(c for u,v,c in marks if u<=j<=v)
    d=Vector((cos(a),0,sin(a))); up=(Vector(pts[j+1])-p).normalized()
    pipe('Tuft',[p+d*r,p+d*(r+.0035)+up*.012,p+d*(r+.0015)+up*.027],[.0055,.0038,.0006],c,n=4,caps=False)
pack('slot-lever')

begin('slot-stop')
with at(rx=half): stop_cap()
stop_paw()
pack('slot-stop')

begin('slot-spin')
with at(rx=half):
    lathe('Cap',[(.062,0),(.062,.018),(.057,.026),(.045,.030),(0,.033)],'redlight',30)
for l in paw_loops(0,-.002,.040,0,2,10): cushion('Cap paw',l,.0305,.005,'ivory',2)
pack('slot-spin')


# --- medal: paws in front, a sitting cat behind. d is the diameter.
def medal(r=.0425, t=.0105, fine=True):
    n=48 if fine else 20
    with at(rx=half):
        if fine: lathe('Medal',[(0,-t/2+.0014),(r*.60,-t/2+.0014),(r*.62,-t/2+.0006),(r*.66,-t/2+.0006),(r*.68,-t/2+.0014),(r*.90,-t/2+.0014),(r*.92,-t/2),(r*.985,-t/2),(r,-t/2+.0008),
            (r,t/2-.0008),(r*.985,t/2),(r*.92,t/2),(r*.90,t/2-.0014),(r*.68,t/2-.0014),(r*.66,t/2-.0006),(r*.62,t/2-.0006),(r*.60,t/2-.0014),(0,t/2-.0014)],'gold',n)
        else: lathe('Medal',[(0,-t/2+.0014),(r*.86,-t/2+.0014),(r*.91,-t/2),(r,-t/2+.001),(r,t/2-.001),(r*.91,t/2),(r*.86,t/2-.0014),(0,t/2-.0014)],'gold',n)
    for l in paw_loops(0,-r*.05,r*.62 if fine else r*.80,0,2 if fine else 1,12 if fine else 7): cushion('Paw',l,t/2-.0015,.0026,'gold',3 if fine else 2)
    with at(ry=pi):
        plate('Cat',[scaled(spline(sitting,2) if fine else sitting[::1],r*.72,-r*.10)],.0016,'black',.0004,1,t/2-.0016)
        if fine:
            for i in range(12): plate('Star',[star(r*.79*sin(i*tau/12),r*.79*cos(i*tau/12),r*.075,.42,-i*tau/12)],.0012,'gold',.0003,1,t/2-.0016)
    if fine:
        for i in range(12): plate('Star',[star(r*.79*sin(i*tau/12),r*.79*cos(i*tau/12),r*.075,.42,-i*tau/12)],.0012,'gold',.0003,1,t/2-.0016)


begin('slot-medal'); medal(); pack('slot-medal')
begin('slot-coin'); medal(fine=False); pack('slot-coin')

# --- black cat casino chip, for the games that will be played with chips
begin('slot-chip')
r,t=.05,.0125
with at(rx=half): lathe('Chip',[(0,-t/2),(r*.985,-t/2),(r,-t/2+.001),(r,t/2-.001),(r*.985,t/2),(0,t/2)],'chipblack',48)
for i in range(8):
    a0,a1=i*tau/8-.19,i*tau/8+.19; c='chipwhite' if i%2 else 'chipred'
    for w,q in ((1,1),(-1,1)):
        ring=[(p*r*sin(a0+(a1-a0)*j/4),p*r*cos(a0+(a1-a0)*j/4)) for p,js in ((1.004,range(5)),(.76,range(4,-1,-1))) for j in js]
        plate('Edge face',[ring],.0010,c,.0002,1,w*(t/2)-(.0004 if w>0 else .0006))
    v=[(1.004*r*sin(a0+(a1-a0)*j/4),1.004*r*cos(a0+(a1-a0)*j/4),z) for z in (-t/2,t/2) for j in range(5)]
    mesh('Edge',v,[(j,j+1,j+6,j+5) for j in range(4)],c)
    b=(i+.5)*tau/8
    for w in (1,-1):
        for du in (-.05,.05):
            for dv in (-.05,.05): plate('Pip',[oval(r*(.88+dv)*sin(b+du),r*(.88+dv)*cos(b+du),r*.022,n=4)],.0006,'chipwhite',.0001,1,w*t/2-(.0001 if w>0 else .0005))
for w in (0,pi):
    with at(ry=w): plate('Ring',[oval(0,0,r*.70,n=40),oval(0,0,r*.665,n=40)],.0010,'gold',.0002,1,t/2-.0004)
f=spline(catface,3)
plate('Face',[scaled(f,r*.80,0,-r*.02)],.0016,'gold',.0005,1,t/2-.0002)
for s in (-1,1):
    plate('Eye',[oval(s*r*.21,-r*.02,r*.055,r*.075,10)],.0006,'black',.0001,1,t/2+.0012)
    for j in (-1,0,1): pipe('Whisker',[(s*r*.27,-r*(.17-.05*j),t/2+.0015),(s*r*.50,-r*(.17-.085*j),t/2+.0015)],.0005,'black',n=4)
    pipe('Mouth',[(0,-r*.17,t/2+.0015),(s*r*.05,-r*.22,t/2+.0015),(s*r*.11,-r*.19,t/2+.0015)],.0005,'black',n=4)
plate('Nose',[[(-r*.035,-r*.12),(0,-r*.17),(r*.035,-r*.12)]],.0006,'black',.0001,1,t/2+.0012)
with at(ry=pi):
    for l in paw_loops(0,-r*.03,r*.52,0,2,12): cushion('Paw',l,t/2-.0002,.0026,'gold',3)
pack('slot-chip')
save('slot')
