"""The three pachinko machines (ネコ夏祭り, ネコの洋菓子店, 忍びの黒猫), their row, chair and the
parts that move. The fields are written in millimetres of a real machine and set to the size of
the town by S; the numbers are those of src/pachinko-plans.js. Run:
blender -b --factory-startup --python tools/blender/pachinko.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'vermilion': ('b3131a',.25,.17,0), 'wine': ('5c0a14',.2,.2,0), 'graphite': ('23242b',.55,.34,0), 'steel': ('c2cddd',.7,.26,0), 'smoke': ('0d0d12',0,.09,0),
    'cup': ('ff8a1f',0,.12,.35), 'cupred': ('e8232c',0,.12,.35), 'cuppink': ('ff6f9d',0,.14,.35), 'leaf': ('1f8f55',.1,.3,0), 'blueglass': ('1f66d6',0,.12,.35),
    'chrome': ('d5dfee',.72,.15,0), 'title': ('ffd447',.35,.22,.35), 'lampred': ('ff1f14',0,.10,.35), 'lampgold': ('ff9a10',0,.10,.35), 'lampwhite': ('fff3d2',0,.2,1), 'button': ('ff1f2e',0,.10,.35), 'neon': ('ffb63a',0,.3,1), 'neonred': ('ff4a3a',0,.3,1),
    'walnut': ('4a2413',0,.32,0), 'leather': ('7c1119',0,.46,0), 'rubber': ('1a1a1d',0,.7,0), 'cloth': ('1c2c66',0,.6,0), 'cream': ('fff3dc',0,.34,0),
    'berry': ('e2557c',.12,.20,0), 'rosewood': ('8c2f4c',.1,.26,0), 'icing': ('fff2ea',0,.24,0), 'choco': ('4a2415',0,.22,0), 'mint': ('62cfae',0,.2,.2), 'biscuit': ('dca35c',0,.55,0), 'straw': ('f0263a',0,.12,.3), 'lampmint': ('4affc4',0,.10,.4), 'lamprose': ('ff5a9a',0,.10,.4), 'ricepink': ('ffb3c6',0,.3,0),
    'indigo': ('171c40',.35,.2,0), 'midnight': ('0b0d1e',.25,.22,0), 'tile': ('2a3150',.3,.3,0), 'silver': ('cfd8e8',.8,.2,0), 'moon': ('ffe9a0',0,.3,.7), 'lampblue': ('2f8dff',0,.10,.45), 'lampviolet': ('a04bff',0,.10,.45), 'blade': ('b9c6dc',.85,.14,0), 'crimson': ('b3131a',.1,.25,0), 'nightfur': ('15151c',0,.7,0), 'catgold': ('ffc52e',0,.08,.5),
})
S, CY, R = .00165, 1.36, 210
HOLE = .358


def disc_loop(r, x=0, y=0, n=72): return [(x+r*cos(tau*i/n), y+r*sin(tau*i/n)) for i in range(n)]
def arc(r, a, b, n, x=0, y=0): return [(x+r*cos((a+(b-a)*i/n)*pi/180), y+r*sin((a+(b-a)*i/n)*pi/180)) for i in range(n+1)]
def field(): return at(0,CY,0,0,0,0,S)
def band(name, r, a, b, w, d, mat, n=60):
    """A strip of metal standing on the board along an arc."""
    plate(name,[arc(r+w/2,a,b,n)+arc(r-w/2,b,a,n)],d,mat,.0002 if w<3 else .6,1,0)


# =============================================================== the door with its trays
def crest_festival():
    # --- crest with the name between two horns
    crest=[(x,1.782+.070*max(0,cos(x/.405*half))**.8+(.030*(abs(x)/.40)**6)) for x in [.405-.81*i/40 for i in range(41)]]
    plate('Crest',[[(-.405,1.700)]+[(x,1.700+.030*cos(x/.405*half)) for x in [-.33+.66*i/14 for i in range(15)]]+[(.405,1.700)]+crest],.050,'vermilion',.012,3,.095)
    pipe('Crest rim',[(x,y-.004,.140) for x,y in crest],.0075,'gold',n=8)
    pipe('Crest foot',[(x,1.706+.030*cos(x/.405*half),.142) for x in [-.33+.66*i/20 for i in range(21)]],.005,'gold',n=8)
def crest_sweets():
    # icing that runs down over the front, with cherries on top
    top=[(x,1.812+.034*abs(cos(x/.135*pi/2))+.020*cos(x/.40*half)) for x in [.405-.81*i/72 for i in range(73)]]
    run=[(x,1.712-.020*(.5+.5*cos(x*46))-.012*(.5+.5*cos(x*23+1))) for x in [-.405+.81*i/60 for i in range(61)]]
    plate('Icing',[run+top],.052,'icing',.014,3,.095)
    pipe('Icing rim',[(x,y-.002,.140) for x,y in top],.0055,'ricepink',n=8)
    for i in range(7):
        x=(i-3)*.135; y=1.844+.020*cos(x/.40*half)
        ball('Cherry',x,y+.010,.122,.019,'straw',seg=12,rings=7); pipe('Stalk',spline([(x,y+.026,.122),(x+.008,y+.044,.122),(x+.022,y+.054,.122)],3,False),.0018,'leaf',n=5)
    for i in range(26):
        a=i*2.399; x=.385*sin(a*1.7); y=1.835-.060*((i*7)%11)/11
        if abs(x)>.262 or y>1.834:
            with at(x,y-.012,.1475,0,0,a): rbox('Sprinkle',0,0,0,.013,.0034,.003,('mint','berry','title','blueglass')[i%4],0,1)
def crest_ninja():
    # the roof of a keep: a steep gable, tiles, and gold fish at both ends
    top=[(.405,1.760),(.330,1.790),(.150,1.838),(.030,1.880),(0,1.886),(-.030,1.880),(-.150,1.838),(-.330,1.790),(-.405,1.760)]
    plate('Keep',[[(-.405,1.700)]+[(x,1.700+.030*cos(x/.405*half)) for x in [-.33+.66*i/14 for i in range(15)]]+[(.405,1.700)]+top],.050,'midnight',.008,2,.095)
    pipe('Ridge',[(x,y,.128) for x,y in top],.011,'silver',n=8)
    for s in (-1,1):
        for i in range(9):
            x=.045+i*.041; y=1.886-x*.31; pipe('Tile',[(s*x,y-.004,.142),(s*(x+.012),y-.034,.150)],.0065,'tile',n=7); ball('Tile end',s*(x+.012),y-.036,.1545,.0068,'gold',.0068,.003,10,6)
        fish=spline([(0,0),(.012,.020),(.030,.030),(.036,.052),(.024,.070),(.040,.076),(.050,.060),(.052,.036),(.040,.012),(.022,-.004)],4)
        with at(s*.392,1.752,.108,0,0 if s>0 else pi): plate('Gold fish',[[(-a,b) for a,b in fish]],.020,'gold',.006,2,-.010)
crests=[crest_festival,crest_sweets,crest_ninja]
def cabinet(no,tail,shell,panel,title,big,letter):
    begin('pachi-body'+tail)
    plate('Door',[rounded(.84,1.22,.030,0,1.27),disc_loop(HOLE,0,CY)],.092,'graphite',.006,2,0)
    plate('Red shell',[rounded(.812,.80,.05,0,1.420),disc_loop(HOLE+.012,0,CY)],.018,shell,.007,2,.088)
    plate('Shell edge',[disc_loop(HOLE+.020,0,CY),disc_loop(HOLE+.002,0,CY)],.012,'chrome',.004,2,.104)
    outline('Shell rim',rounded(.800,.788,.046,0,1.420,6),.106,.0055,'gold',8)
    # --- wings beside the glass: lacquer ribs with gold feet, the lamps between them are apart
    for s in (-1,1):
        for i in range(8):
            a=(-56+i*16)*pi/180; r=.3935
            with at(s*r*cos(a),CY+r*sin(a),.108,0,0,s*(a)):
                rbox('Rib',0,0,.004,.034,.010,.030,'gold',.003,2)
    crests[no]()
    plate('Title board',[rounded(.50,.106,.030,0,1.776,5)],.010,'smoke',.003,2,.142); outline('Title rim',rounded(.496,.102,.028,0,1.776,5),.152,.0035,'gold',8)
    words(title,0,1.776,.1525,big,.012,letter,.0008,'YuGothB.ttc',1,1.0)
    for s in (-1,1):
        with at(s*.336,1.775,.143,half):
            lathe('Horn',[(.050,0),(.050,.008),(.044,.014),(.038,.010),(.034,.003),(.012,.001),(0,.006)],'chrome',36)
            for q in range(3): lathe('Horn ring',[(.031-q*.009,.004),(.029-q*.009,.007),(.027-q*.009,.004)],'smoke',28,cap=False)
    # --- lower door: panel, upper tray, push button
    rbox('Lower panel',0,.835,.070,.836,.35,.060,panel,.012,3)
    def tray(x0,x1,z0,z1,floor,rim,lip,mat,low):
        """An open trough with walls: left and right blocks, a rounded lip, chrome on the rim."""
        profile('Lip',[(z1,low),(z1+lip*.55,low+.004),(z1+lip,low+.045),(z1+lip*.92,rim-.018),(z1+lip*.4,rim),(z1,rim)],x0-.012,x1+.012,mat,.006,3)
        rbox('Trough floor',(x0+x1)/2,floor-.006,(z0+z1)/2,x1-x0+.02,.012,z1-z0+.01,'steel',.001,1)
        for x in (x0-.006,x1+.006): rbox('Trough side',x,(low+rim)/2,(z0+z1)/2,.012,rim-low,z1-z0+.01,mat,.002)
        rbox('Trough under',(x0+x1)/2,(low+floor)/2-.004,(z0+z1)/2,x1-x0+.02,floor-low-.01,z1-z0+.01,mat,.002)
        pipe('Trough rim',[(x,rim+.001,-y) for x,y in rounded(x1-x0+.012,z1-z0+.012,.018,(x0+x1)/2,-(z0+z1)/2,5)],.0055,'chrome',True,8)
    tray(-.375,.070,.105,.185,.905,.955,.034,shell,.862)
    profile('Button block',[(.09,.862),(.200,.866),(.219,.905),(.212,.940),(.180,.962),(.09,.975)],.082,.405,shell,.010,3)
    rbox('Block end',-.396,.910,.140,.020,.096,.110,shell,.008,3)
    pipe('Block trim',[(-.402,.866,.218),(.402,.866,.218)],.0045,'gold',n=8)
    with at(.190,.955,.158,.30):
        lathe('Button ring',[(.071,-.010),(.071,.008),(.064,.018),(.056,.018),(.055,.008),(.055,.002)],'chrome',44)
        loops=36
        pipe('Button light',[(.0675*cos(a),.0155,.0675*sin(a)) for a in (tau*i/loops for i in range(loops))],.0035,'lampgold',True,6)
    with at(.325,.955,.168,.30):
        rbox('Lend plate',0,.004,0,.100,.010,.070,'smoke',.004); outline_=[(-.026,'lampgold'),(.026,'lampred')]
        for x,m in outline_: lathe('Lend button',[(.017,.006),(.017,.014),(.013,.018),(0,.018)],m,20,x,0,.010)
        for i in range(3): rbox('Lend digit',-.018+i*.018,.0105,-.020,.012,.002,.017,'lampred',.0005,1)
    # --- lower tray, handle seat, lock
    tray(-.335,.085,.100,.215,.735,.795,.036,'graphite',.690)
    plate('Tray badge',[rounded(.22,.040,.014,-.125,.745)],.004,'gold',.0015,2,.248); words('ネコ玉',-.125,.744,.2515,.029,.003,'cream',0,'YuGothB.ttc',1)
    rbox('Handle seat',.285,.750,.108,.200,.135,.040,'graphite',.016,3)
    with at(.285,.757,.126,half):
        lathe('Handle flange',[(.074,0),(.074,.008),(.066,.018),(.050,.022),(.042,.022),(.042,.050),(.036,.052)],'chrome',44)
    with at(.392,.985,.096,half): lathe('Lock',[(.013,0),(.013,.005),(.010,.007),(0,.007)],'chrome',20)
    # spouts from the machine into the two trays
    for x,y,w in ((-.30,.940,.070),(-.06,.782,.075)): rbox('Spout',x,y,.106,w,.030,.010,'smoke',.004); outline('Spout rim',rounded(w+.004,.034,.008,x,y,3),.111,.0028,'chrome',6)
    # --- counter over the machine
    rbox('Counter case',0,2.010,.030,.640,.215,.110,'smoke',.020,4); outline('Counter rim',rounded(.622,.196,.022,0,2.010,5),.086,.0045,'chrome',8)
    rbox('Counter foot',0,1.891,.020,.22,.030,.07,'graphite',.006)
    for s in (-1,1): lathe('Lamp foot',[(.040,2.112),(.040,2.122),(.034,2.126)],'chrome',28,s*.215,0,.030)
    lathe('Lamp foot',[(.054,2.112),(.054,2.122),(.046,2.126)],'chrome',32,0,0,.030)
    # --- the lending unit in the gap on the right
    rbox('Lender',.490,1.270,.030,.116,1.22,.130,'graphite',.010,3); rbox('Lender face',.490,1.42,.097,.092,.60,.010,'smoke',.008,3)
    rbox('Note mouth',.490,1.600,.104,.070,.014,.012,'chrome',.004); rbox('Note slot',.490,1.600,.111,.056,.004,.002,'smoke',0)
    rbox('Lender lamp',.490,1.660,.104,.050,.012,.006,'lampgold',.003); rbox('Lender eye',.490,1.50,.103,.050,.050,.004,'blueglass',.008,3)
    with at(.490,1.50,.1055):
        for l in paw_loops(0,0,.026,0,2,8): cushion('Lender paw',l,0,.002,'cream',2)
    rbox('Lender plate',.490,1.33,.103,.066,.10,.003,'gold',.004)
    words('玉',.490,1.332,.1055,.062,.003,'cream',0,'YuGothB.ttc',1)
    pipe('Nozzle',spline([(.455,1.045,.100),(.430,1.050,.150),(.400,1.030,.175),(.385,1.005,.178)],5,False),.012,'chrome',n=10)
    pack('pachi-body'+tail)
cabinet(0,'','vermilion','wine','ネコ夏祭り',.080,'title')
cabinet(1,'2','berry','rosewood','ネコの洋菓子店',.063,'cream')
cabinet(2,'3','indigo','midnight','忍びの黒猫',.080,'moon')

# =============================================================== lamps: they blink with the play
def lamps(tail,one,two):
    begin('pachi-lamps'+tail)
    for s in (-1,1):
        for i in range(7):
            a=(-48+i*16)*pi/180; r=.3925
            with at(s*r*cos(a),CY+r*sin(a),.112,0,0,s*a): ball('Wing lamp',0,0,0,.0165,(one,two)[i%2],.043,.020,14,12)
        lathe('Side dome',[(.034,2.122),(.034,2.135),(.028,2.156),(.015,2.168),(0,2.171)],one,28,s*.215,0,.030)
    lathe('Top dome',[(.046,2.122),(.046,2.142),(.038,2.170),(.021,2.187),(0,2.192)],two,32,0,0,.030)
    pack('pachi-lamps'+tail)
lamps('','lampred','lampgold'); lamps('2','lamprose','lampmint'); lamps('3','lampblue','lampviolet')
begin('pachi-button')
lathe('Button dome',[(.054,0),(.054,.010),(.050,.024),(.036,.038),(.018,.044),(0,.045)],'button',44)
with at(0,.0435,.002,-half):
    for l in paw_loops(0,.0,.030,0,2,9): cushion('Button paw',l,-.004,.007,'cream',2)
pack('pachi-button')
begin('pachi-handle')
with at(0,0,0,half):
    lathe('Handle drum',[(.040,0),(.052,.004),(.055,.016),(.052,.030),(.046,.036),(.040,.036)],'rubber',44)
    lathe('Handle cap',[(.040,.034),(.041,.044),(.036,.054),(.022,.061),(0,.064)],'chrome',40)
for a in (.35,2.05,3.75):
    with at(0,0,.018,0,0,a): plate('Handle finger',[[(-.012,.046),(.012,.046),(.020,.064),(.019,.086),(.008,.092),(-.004,.083),(-.010,.066)]],.022,'rubber',.006,2,-.011)
with at(0,0,.0635):
    for l in paw_loops(0,0,.020,0,2,8): cushion('Handle paw',l,-.0015,.003,'gold',2)
pack('pachi-handle')

# =============================================================== the middle piece and the pockets, in millimetres
begin('pachi-field')
with field():
    # rails and the rubber
    band('Outer rail',R+1.2,-139,226,2.4,14,'chrome',110); band('Inner rail',191.4,141,254,1.2,13,'chrome',50); band('Outer rail',R+1.2,226,221,2.4,14,'chrome',4)
    with at(cos(.576)*(R-8.5),sin(.576)*(R-8.5),0,0,0,.576): rbox('Stop rubber',0,0,6.5,17,4,13,'rubber',1.2)
    ball('Flap pin',-150,121,6,2.2,'gold',2.2,7,10,8)
    # --- frame of the screen: a festival stage under a curved roof
    side,foot=97,-38
    roof=[]
    for i in range(33):
        u=i/16-1; roof.append((u*side,62+(128-62)*sqrt(1-u*u*.92)-18*abs(u)**6))
    out=roof+[(side,foot+8),(side-10,foot),(26,-44),(9,-46),(-9,-46),(-26,-44),(-side+10,foot),(-side,foot+8)]
    lcd=rounded(172,118,3,0,40,2)
    plate('Stage frame',[out,lcd],15,'vermilion',1.4,2,0); plate('Shaft',[rounded(178,124,3,0,40,2),lcd],11.5,'wine',.1,1,-11)
    pipe('Roof ridge',[(x,y-2.2,15.5) for x,y in roof],2.5,'gold',n=8)
    pipe('Roof line',[(x*.94,y-8.5-abs(x)*.03,15.2) for x,y in roof[2:-2]],1.0,'gold',n=6)
    outline('Screen rim',rounded(174,120,3.5,0,40,3),15,1.7,'gold',8)
    for i in range(23):
        u=(i/22-.5)*1.72; x=u*side; y=62+(128-62)*sqrt(1-u*u*.92)-18*abs(u)**6
        ball('Roof tile',x*.968,y-5.4,15.6,1.7,'gold',seg=8,rings=6)
    for s in (-1,1):
        # pillars, bunting and paper lanterns
        rbox('Pillar',s*91.6,20,15,5.2,82,3,'gold',1); rbox('Pillar red',s*91.6,20,16.8,2.6,78,1,'wine',.3)
        for q in range(4): rbox('Pillar ring',s*91.6,-14+q*22,16.8,6.6,3,2.4,'gold',.7)
        with at(s*66,109,0):
            ball('Lantern',0,0,17,8.6,'lampred',10.2,6.4,18,12)
            for h in (-10,10): rbox('Lantern cap',0,h,17,8,2.6,7,'gold',.8)
            words('祭',0,-.2,23.2,8.4,.5,'cream',0,'YuGothB.ttc',1)
    # stage lip in polished gold; the ball swings on it
    lip=[(-62+124*i/20,-36.5+((-62+124*i/20)/60)**2*5) for i in range(21)]
    plate('Stage',[lip+[(62,-38),(20,-44),(-20,-44),(-62,-38)]],13.5,'gold',.6,1,0)
    plate('Stage glass',[rounded(120,5,1.5,0,-23.5,2)],1.4,'blueglass',.4,1,14.6)
    for x in (-40,-20,20,40): paw(x,-39.7,13.6,2.3,'wine',.8)
    # mouth of the warp on the left flank
    outline('Warp ring',rounded(12,19,4,-93.5,12,4),15.6,1.8,'chrome',8); plate('Warp dark',[rounded(11,18,3.6,-93.5,12,4)],1.2,'smoke',.3,1,14.6)
    outline('Warp ring',rounded(12,19,4,93.5,12,4),15.6,1.8,'chrome',8); plate('Warp dark',[rounded(11,18,3.6,93.5,12,4)],1.2,'smoke',.3,1,14.6)
    # --- the festival cat looks over the roof, a twisted band round its head
    with at(0,115,14):
        ball('Cat head',0,0,0,19,'cream',15.6,10,30,18)
        for s in (-1,1):
            with at(s*11.6,11.5,0,0,0,s*-.30):
                ear=spline([(-6.4,-4),(-5.2,4),(-.8,10.5),(.8,10.5),(5.2,4),(6.4,-4)],4,False)
                plate('Cat ear',[ear],7,'orange' if s>0 else 'black',1.6,2,-2.5); cushion('Cat ear in',[(a*.58,b*.62) for a,b in ear],4.6,.8,'pink',2)
            ball('Cat eye',s*7,-.6,8.6,2.3,'eye',3.0,1.7,14,10); ball('Cat spark',s*7+.8,.8,10.1,.75,'spark',seg=8,rings=6)
            ball('Cat cheek',s*11.6,-5.6,6.8,2.6,'blush',1.7,1.4,10,6)
            for j in (-1,1): pipe('Cat whisker',[(s*12.6,-3.4+j*1.0,7.0),(s*20.5,-3.0+j*2.3,5.4)],[.32,.15],'brown',n=4,caps=False)
            pipe('Cat mouth',spline([(0,-5.0,10.0),(s*1.6,-6.8,9.7),(s*3.6,-5.8,9.2)],4,False),.42,'brown',n=5)
            pipe('Cat arm',spline([(s*15,-14,3),(s*17,-13,8),(s*15.5,-10,11)],4,False),3.6,'cream',n=10)
        ball('Cat nose',0,-3.6,10.0,1.3,'pink',.9,.9,10,6)
        for q,m in ((0,'cream'),(pi,'cloth')): pipe('Head band',[(18.4*sin(t),6.2+1.0*cos(t*13+q)-1.2*cos(t),9.8*cos(t)+.9*sin(t*13+q)) for t in (-1.75+3.5*i/70 for i in range(71))],1.55,m,n=7)
        for s in (-1,1): pipe('Band knot',spline([(4.5,8.0,9.8),(4.5+s*3.4,11.4,10),(4.5+s*6,12.6,9.4)],4,False),[1.5]*4+[1.4]*4+[.5],'cream',n=7)
    # --- pockets
    def cup(x,y,w,mat,h=14,z=12.4):
        for s in (-1,1): rbox('Cup side',x+s*(w/2+.2),y-h/2+.6,6.3,1.5,h,12.6,mat,.5)
        plate('Cup front',[[(x-w/2-2.2,y+.6),(x-w/2+1,y-h),(x+w/2-1,y-h),(x+w/2+2.2,y+.6)]],2.6,mat,.8,2,z)
    cup(0,-84,15,'cup')
    for l in paw_loops(0,-91,5.2,0,2,8): cushion('Start paw',l,14.8,1.0,'gold',2)
    for s in (-1,1):
        low=-97 if s<0 else -93
        cup(s*117.5,low,15,'cuppink')
        for i in range(5):
            a=tau*i/5+half; ball('Petal',s*117.5+3.5*cos(a),low-7+3.5*sin(a),15.2,2.5,'gold',2.5,1,10,6)
        ball('Petal heart',s*117.5,low-7,16.0,1.9,'cupred',seg=10,rings=6)
    # wing pocket under the start: a plum of gold, the wings are apart
    plate('Wing plate',[rounded(24,16,4,0,-117.5,4)],2.8,'gold',.9,2,12.2); rbox('Wing dark',0,-109.8,6.2,16,1.2,12,'smoke',.3)
    for l in [spline(catface,2)]: cushion('Wing cat',scaled(l,8.4,0,-118.3),14.9,1.2,'cupred',3)
    # great pocket: gold frame round a dark mouth, a plaque with three paws below
    plate('Great frame',[rounded(94,27,4,0,-147,4),rounded(77,13,2,0,-147.2,3)],14,'gold',1.2,2,0)
    rbox('Great dark',0,-147,1,78,14,2,'smoke',.2)
    plaque=[(-52,-162),(52,-162),(58,-170),(40,-183),(17,-187),(-17,-187),(-40,-183),(-58,-170)]
    plate('Plaque',[plaque],12,'vermilion',1.4,2,0); outline('Plaque rim',plaque,12.2,1.2,'gold',6)
    words('大入',0,-173.6,12.4,15,1.6,'title',.15,'YuGothB.ttc',2)
    for s in (-1,1): paw(s*28,-173,12.2,8,'gold',1.6,s*-.2,2,10)
    # gate
    gx,gy=-141,9
    for s in (-1,1): rbox('Gate post',gx+s*11.6,gy+1,7,2.4,13,13,'leaf',.7)
    plate('Gate bar',[rounded(28,7,2.4,gx,gy+7.4,3)],2.4,'leaf',.7,2,12.4); words('通',gx,gy+7.3,14.9,5.6,.5,'cream',0,'YuGothB.ttc',1)
    # way out
    plate('Out ring',[rounded(44,13,6,0,-201,5),rounded(38,8,4,0,-201,4)],10,'chrome',.8,1,0); rbox('Out dark',0,-201,.6,38,8,1.2,'black',.1)
    # small lamps between the nails on both lower flanks: goldfish that swim to the middle
    for s in (-1,1):
        for x,y,t,k in ((158,-128,.5,1.0),(128,-148,.2,.8)):
            with at(s*x,y,0,0,0 if s<0 else pi,0):
                with at(0,0,0,0,0,t): pass
            with at(s*x,y,0,0,0,s*t):
                body=spline([(-s*9*k,0),(-s*4*k,4.6*k),(s*3*k,3.4*k),(s*7*k,.6*k),(s*13*k,6*k),(s*11.5*k,0),(s*13*k,-6*k),(s*7*k,-.6*k),(s*3*k,-3.8*k),(-s*4*k,-4.6*k)],4)
                cushion('Goldfish',body,.6,2.6,'cupred',3); ball('Fish eye',-s*5.2*k,1.2*k,3.0,.9*k,'cream',seg=8,rings=6)
pack('pachi-field')

begin('pachi-wheel')
with at(0,0,0,0,0,0,S):
    for i in range(6):
        a=tau*i/6
        with at(0,0,0,0,0,a): plate('Vane',[[(1,-1.3),(7.5,-3.4),(9.8,0),(7.5,3.4),(1,1.3)]],8,('cupred','cream')[i%2],.8,2,2.4)
    with at(0,0,0,half): lathe('Wheel hub',[(3.6,2),(3.6,11.4),(2.4,13),(0,13.4)],'gold',18)
pack('pachi-wheel')
begin('pachi-wing')     # one of two; hinge at its foot, leaning out when open
with at(0,0,0,0,0,0,S):
    plate('Wing',[spline([(-1.5,-1),(1.7,-1),(2.2,8),(.6,16.5),(-1.4,16.8),(-2.2,8)],3)],12.4,'cup',.7,2,0)
pack('pachi-wing')
begin('pachi-door')     # hinge along its lower edge
with at(0,0,0,0,0,0,S):
    plate('Great door',[rounded(76,12.6,1.6,0,6.3,3)],2.8,'cupred',.8,2,0); outline('Door rim',rounded(71,8.4,1.4,0,6.3,3),2.9,.55,'gold',5)
    for x in (-24,0,24): paw(x,6.0,2.8,4.0,'gold',.9)
pack('pachi-door')

# =============================================================== parts that every board has
def rails():
    band('Outer rail',R+1.2,-139,226,2.4,14,'chrome',110); band('Inner rail',191.4,141,254,1.2,13,'chrome',50); band('Outer rail',R+1.2,226,221,2.4,14,'chrome',4)
    with at(cos(.576)*(R-8.5),sin(.576)*(R-8.5),0,0,0,.576): rbox('Stop rubber',0,0,6.5,17,4,13,'rubber',1.2)
    ball('Flap pin',-150,121,6,2.2,'gold',2.2,7,10,8)
    plate('Out ring',[rounded(44,13,6,0,-201,5),rounded(38,8,4,0,-201,4)],10,'chrome',.8,1,0); rbox('Out dark',0,-201,.6,38,8,1.2,'black',.1)
def mouth(x,y,w,mat,h=14,z=12.4):
    for s in (-1,1): rbox('Cup side',x+s*(w/2+.2),y-h/2+.6,6.3,1.5,h,12.6,mat,.5)
    plate('Cup front',[[(x-w/2-2.2,y+.6),(x-w/2+1,y-h),(x+w/2-1,y-h),(x+w/2+2.2,y+.6)]],2.6,mat,.8,2,z)
def picture(out,w,h,y,mat,shaft,rim):
    """The middle piece with a hole for the picture, which lies behind the board."""
    lcd=rounded(w,h,3,0,y,3)
    plate('Frame',[out,lcd],15,mat,1.4,2,0); plate('Shaft',[rounded(w+6,h+6,3,0,y,3),lcd],11.5,shaft,.1,1,-11)
    outline('Screen rim',rounded(w+2,h+2,3.5,0,y,4),15,1.7,rim,8)
def ledge(mat,glass):
    lip=[(-62+124*i/20,-36.5+((-62+124*i/20)/60)**2*5) for i in range(21)]
    plate('Stage',[lip+[(62,-38),(20,-44),(-20,-44),(-62,-38)]],13.5,mat,.6,1,0); plate('Stage glass',[rounded(104,5,1.5,0,-23.5,2)],1.4,glass,.4,1,14.6)
def hole(x,y,h):
    outline('Warp ring',rounded(12,h+2,4,x,y,4),15.6,1.8,'chrome',8); plate('Warp dark',[rounded(11,h+1,3.6,x,y,4)],1.2,'smoke',.3,1,14.6)
def gatepost(gx,gy,mat,word='通'):
    for s in (-1,1): rbox('Gate post',gx+s*11.6,gy+1,7,2.4,13,13,mat,.7)
    plate('Gate bar',[rounded(28,7,2.4,gx,gy+7.4,3)],2.4,mat,.7,2,12.4); words(word,gx,gy+7.3,14.9,5.6,.5,'cream',0,'YuGothB.ttc',1)
def wingpocket(x,y,mat,dark='smoke'):
    plate('Wing plate',[rounded(24,16,4,x,y-8.5,4)],2.8,mat,.9,2,12.2); rbox('Wing dark',x,y-.8,6.2,16,1.2,12,dark,.3)
def greatpocket(x,y,w,mat):
    plate('Great frame',[rounded(w+16,27,4,x,y-7,4),rounded(w-1,13,2,x,y-7.2,3)],14,mat,1.2,2,0); rbox('Great dark',x,y-7,1,w,14,2,'smoke',.2)
def face(fur,left,right,eye,x,y,k=1,lean=0):
    """The head of a cat that looks over the middle piece."""
    with at(x,y,14,0,0,lean,k):
        ball('Cat head',0,0,0,19,fur,15.6,10,30,18)
        for s in (-1,1):
            with at(s*11.6,11.5,0,0,0,s*-.30):
                ear=spline([(-6.4,-4),(-5.2,4),(-.8,10.5),(.8,10.5),(5.2,4),(6.4,-4)],4,False)
                plate('Cat ear',[ear],7,right if s>0 else left,1.6,2,-2.5); cushion('Cat ear in',[(a*.58,b*.62) for a,b in ear],4.6,.8,'pink',2)
            ball('Cat eye',s*7,-.6,8.6,2.5,eye,3.2,1.7,14,10); ball('Cat pupil',s*7,-.6,10.0,.9,'eye',2.3,.7,8,8); ball('Cat spark',s*7+.8,.8,10.5,.7,'spark',seg=8,rings=6)
            for j in (-1,1): pipe('Cat whisker',[(s*12.6,-3.4+j*1.0,7.0),(s*20.5,-3.0+j*2.3,5.4)],[.32,.15],'cream' if fur=='nightfur' else 'brown',n=4,caps=False)
            pipe('Cat arm',spline([(s*15,-14,3),(s*17,-13,8),(s*15.5,-10,11)],4,False),3.6,fur,n=10)

# =============================================================== the board of the pastry shop
begin('pachi-field2')
with field():
    rails()
    ring=[(96*cos(a),38+96*sin(a)) for a in ((218-256*i/48)*pi/180 for i in range(49))]
    out=ring+[(62,-38),(26,-44),(9,-46),(-9,-46),(-26,-44),(-62,-38)]
    picture(out,150,103,42,'biscuit','choco','gold')
    # a wreath of icing round the plate, with strawberries and sugar pearls
    for i in range(41):
        a=(214-248*i/40)*pi/180; x,y=88.5*cos(a),38+88.5*sin(a)
        if i%5==2:
            with at(x,y,15,0,0,a-half): ball('Strawberry',0,-.5,1.6,5.0,'straw',6.0,3.6,10,6); plate('Leaf',[star(0,4.6,4.2,.4,0,5)],1.2,'leaf',.3,1,3.2)
        else: ball('Rosette',x,y,14.6,5.3,'icing',5.3,3.6,10,6); ball('Rosette',x,y,17.4,2.9,'ricepink' if i%2 else 'icing',2.9,2.0,8,4)
    for i in range(40):
        a=(217-254*i/39)*pi/180; ball('Pearl',94.6*cos(a),38+94.6*sin(a),15.2,1.5,'gold',seg=6,rings=4)
    ledge('icing','mint')
    for x in (-40,-20,20,40): ball('Drop',x,-40.6,13.0,2.6,('straw','title')[abs(x)//20-1],2.6,1.4,10,6)
    hole(-91.5,30,12); hole(91.5,30,12)
    # the cook: a cream cat with a tall hat
    face('cream','biscuit','cream','amber',0,122)
    with at(0,134,15,0,0,.06):
        lathe('Hat band',[(12.5,0),(12.8,7),(12.2,7.6)],'icing',28)
        for x,y,r in ((-8,11.5,7.5),(8,11.5,7.5),(0,14.5,8.6),(-4,10,7),(4,10,7)): ball('Hat puff',x,y,0,r,'icing',r*.86,r*.8,12,7)
        ball('Hat berry',0,3.6,12.4,2.2,'straw',seg=10,rings=6)
    mouth(0,-84,15,'berry')
    with at(0,-91,14.8): ball('Start berry',0,-.4,.4,3.6,'straw',4.4,1.6,12,8); plate('Start leaf',[star(0,3.6,3.2,.4)],.8,'leaf',.2,1,1.6)
    for s in (-1,1):
        low=-97 if s<0 else -93
        mouth(s*117.6,low,15,'mint'); pipe('Stem',[(s*117.6,low-14,8),(s*117.6,low-22,7)],1.7,'leaf',n=8)
        for q in (-1,1): plate('Tulip leaf',[spline([(s*117.6,low-22),(s*117.6+q*7,low-17),(s*117.6+q*10,low-11),(s*117.6+q*4,low-15)],3)],1.4,'leaf',.4,1,5)
    wingpocket(0,-109,'biscuit')
    for a in range(5): ball('Cream star',3.4*cos(tau*a/5+half),-118+3.4*sin(tau*a/5+half),15.2,2.4,'icing',2.4,1.2,10,6)
    greatpocket(0,-140,78,'choco')
    # a ribbon with the sign of the shop
    plaque=[(-50,-162),(50,-162),(62,-168),(54,-174),(62,-181),(46,-186),(-46,-186),(-62,-181),(-54,-174),(-62,-168)]
    plate('Ribbon',[plaque],12,'berry',1.4,2,0); outline('Ribbon rim',plaque,12.2,1.1,'icing',6)
    words('おかし',0,-174.2,12.4,14,1.6,'cream',.15,'YuGothB.ttc',2)
    for s in (-1,1): ball('Ribbon sweet',s*36,-174,13,4.4,'straw',4.4,2.4,12,8)
    gatepost(-141,9,'mint')
    # biscuits and sweets between the nails at the foot
    for s in (-1,1):
        for x,y,k,m in ((160,-122,1.0,'biscuit'),(122,-158,.8,'choco')):
            with at(s*x,y,0,0,0,s*.4):
                lathe_=[(3*k,0),(8.4*k,.6),(9.4*k,2.2),(8.2*k,3.6),(3.2*k,3.4)]
                with at(0,0,.4,half): lathe('Doughnut',lathe_,m,24,cap=False)
                for i in range(6): ball('Sugar',6.2*k*cos(i*tau/6),6.2*k*sin(i*tau/6),4.0,.9,('icing','mint','ricepink')[i%3],seg=5,rings=3)
pack('pachi-field2')
begin('pachi-wheel2')      # a windmill of icing
with at(0,0,0,0,0,0,S):
    for i in range(5):
        a=tau*i/5
        with at(0,0,0,0,0,a): plate('Petal',[spline([(1.4,-1),(5.6,-4.2),(9.6,-1.6),(9.4,2.4),(5,3.2),(1.4,1.2)],3)],8,('ricepink','icing','mint','ricepink','icing')[i],.9,2,2.4)
    with at(0,0,0,half): lathe('Wheel hub',[(3.4,2),(3.4,11.4),(2.4,13),(0,13.4)],'gold',18)
pack('pachi-wheel2')
begin('pachi-door2')
with at(0,0,0,0,0,0,S):
    plate('Great door',[rounded(76,12.6,1.6,0,6.3,3)],2.8,'berry',.8,2,0); outline('Door rim',rounded(71,8.4,1.4,0,6.3,3),2.9,.55,'icing',5)
    for x in (-26,-13,0,13,26): ball('Door sweet',x,6.2,2.8,2.6,('straw','icing')[abs(x)//13%2],2.6,1.2,10,6)
pack('pachi-door2')
begin('pachi-petal')       # one of two; it leans on its foot
with at(0,0,0,0,0,0,S):
    plate('Tulip petal',[spline([(-1.2,-1),(2.6,1),(4.6,7),(3.0,14),(-.6,17.5),(-2.4,9)],4)],12.4,'straw',.9,2,.4)
    pipe('Petal vein',spline([(.6,1,13),(1.8,7,13.2),(.6,14,13)],4,False),.5,'ricepink',n=5)
pack('pachi-petal')

# =============================================================== the board of the black cat
begin('pachi-field3')
with field():
    rails()
    top=[(-97,84),(-55,112),(-14,131),(0,135),(14,131),(55,112),(97,84)]
    out=top+[(97,-30),(87,-38),(26,-44),(9,-46),(-9,-46),(-26,-44),(-87,-38),(-97,-30)]
    picture(out,164,112.5,33,'midnight','indigo','gold')
    # a roof of tiles, its ridge in silver
    for s in (-1,1):
        slope=[(s*96,83),(s*55,110),(s*14,129),(0,133)]
        pipe('Ridge',[(x,y-1.6,15.6) for x,y in slope],2.4,'silver',n=8)
        for i in range(13):
            x=6+i*7.2; y=133-.29*x if x<14 else 129-(x-14)*.463 if x<55 else 110-(x-55)*.66
            pipe('Tile',[(s*x,y-4,15),(s*(x+.8),y-11.5-(4 if i<9 else 1),15.6)],1.9,'tile',n=6); ball('Tile end',s*(x+.9),y-12.4-(4 if i<9 else 1),16.4,2.0,'gold',2.0,.8,8,6)
        # gold fish on the corners, red pillars, a lamp of paper
        fish=spline([(0,0),(5,7),(12,9),(15,17),(11,24),(17,26),(21,20),(21,11),(16,3),(8,-2)],4)
        with at(s*84,84,15,0,0 if s>0 else pi): plate('Gold fish',[[(-a*.7+4,b*.7) for a,b in fish]],4,'gold',1.2,2,0 if s>0 else -4)
        rbox('Pillar',s*92,18,15,5,92,3,'crimson',.8)
        for q in range(4): rbox('Pillar ring',s*92,-22+q*26,16.8,6.6,3,2.4,'gold',.7)
    ledge('silver','blueglass')
    for x in (-40,-20,20,40): plate('Star',[star(x,-40.4,3.4,.36,.3,4)],1.4,'gold',.2,1,13.4)
    hole(-93.5,12,17); hole(93.5,12,17)
    # the black cat: a hood, only the eyes shine
    face('nightfur','nightfur','nightfur','catgold',0,119)
    pipe('Hood',[(19*sin(t),4.8+119-1.4*cos(t),14+10.2*cos(t)) for t in (-1.75+3.5*i/40 for i in range(41))],2.6,'cloth',n=7)
    plate('Hood plate',[rounded(13,5.4,1.2,0,123.2,3)],1.4,'silver',.4,1,25.2); plate('Hood star',[star(0,123.2,2.2,.36,.3,4)],.5,'midnight',.05,1,26.6)
    cushion('Scarf',spline([(-15,-9.5+119),(0,-13+119),(15,-9.5+119),(13,-16+119),(0,-19+119),(-13,-16+119)],4),21.5,3.4,'crimson',3)
    for i,q in ((0,0),(1,.35)): plate('Scarf end',[spline([(13,107-i*2),(26,109-i*6),(38,104-i*9),(36,100-i*9),(25,104-i*6),(13,103-i*2)],4)],2.2,'crimson',.6,2,17+i*2)
    mouth(0,-84,15,'lampblue')
    plate('Start star',[star(0,-91,5.2,.36,.3,4)],1.4,'gold',.2,1,14.8); ball('Start eye',0,-91,16.0,1.2,'midnight',seg=8,rings=6)
    mouth(-117.8,-97,15,'lampviolet'); plate('Side moon',[spline([(-119.4,-99.5),(-114.4,-102),(-114.6,-107),(-119,-109),(-116.6,-104.5)],4)],1.2,'moon',.3,1,14.8)
    wingpocket(137,-28,'gold','smoke'); plate('Wing star',[star(137,-37,6,.36,.3,4)],1.4,'crimson',.2,1,15)
    greatpocket(112,-112,66,'gold')
    plate('Great mask',[rounded(82,9,3,112,-133,3)],13,'midnight',.8,2,0); words('大勝利',112,-133.2,13,7.4,.8,'moon',0,'YuGothB.ttc',1)
    # arrows of light that show the way to the right
    for i in range(3):
        with at(170-i*3,44-i*18,0,0,0,-half-.15): plate('Arrow',[[(-5,-4.5),(0,-4.5),(5,0),(0,4.5),(-5,4.5),(0,0)]],2.4,'lampblue',.4,1,0)
    # moon and the sign of the hidden village at the foot
    plaque=[(-44,-164),(44,-164),(56,-174),(44,-186),(-44,-186),(-56,-174)]
    plate('Plaque',[plaque],12,'midnight',1.4,2,0); outline('Plaque rim',plaque,12.2,1.2,'gold',6)
    words('忍',0,-175.4,12.4,17,1.8,'moon',.15,'YuGothB.ttc',2)
    for s in (-1,1): plate('Plaque star',[star(s*30,-175,6.4,.36,.3,4)],1.6,'silver',.3,1,12.2)
    gatepost(-141,9,'crimson')
    # bamboo at the left foot
    for x,y,h,t in ((-164,-142,34,.16),(-152,-150,44,.05),(-140,-160,30,-.12)):
        with at(x,y,0,0,0,t):
            for i in range(4): pipe('Bamboo',[(0,i*h/4,3),(0,(i+1)*h/4-.8,3)],2.3,'leaf',n=8); rbox('Bamboo ring',0,(i+1)*h/4,3,5.4,.9,5.4,'gold',.2,1)
            for i in (1,2,3): plate('Bamboo leaf',[spline([(1,i*h/4),(7,i*h/4+3),(15,i*h/4+1),(7,i*h/4)],3)],.8,'leaf',.2,1,4)
pack('pachi-field3')
begin('pachi-wheel3')      # a throwing star
with at(0,0,0,0,0,0,S):
    for i in range(4):
        with at(0,0,0,0,0,tau*i/4): plate('Blade',[[(1.2,-2.6),(9.8,-1.4),(3.2,2.4)]],8,'blade',.5,1,2.4)
    with at(0,0,0,half): lathe('Wheel hub',[(3.2,2),(3.2,11.4),(2.4,13),(0,13.4)],'gold',18)
pack('pachi-wheel3')
begin('pachi-door3')
with at(0,0,0,0,0,0,S):
    plate('Great door',[rounded(64,12.6,1.6,0,6.3,3)],2.8,'crimson',.8,2,0); outline('Door rim',rounded(59,8.4,1.4,0,6.3,3),2.9,.55,'gold',5)
    for x in (-20,0,20): plate('Door star',[star(x,6.2,4.4,.36,.3,4)],1.2,'gold',.2,1,2.8)
pack('pachi-door3')

# =============================================================== the great ornaments: they wait behind the board over the picture and come down before it
begin('pachi-fall')        # a round fan of the festival, fireworks round it
with at(0,0,0,0,0,0,S):
    plate('Fan rays',[star(0,4,52,.80,0,20)],2.2,'gold',.5,1,0); plate('Fan rim',[oval(0,4,45,44,48)],3.0,'cupred',.8,2,1.6); plate('Fan face',[oval(0,4,41,40,48)],1.4,'cream',.4,1,4.2)
    for i in range(18):
        a=tau*i/18; pipe('Fan rib',[(14*cos(a),4+14*sin(a),5.7),(39*cos(a),4+38*sin(a),5.7)],.45,'ricepink',n=4); ball('Fan lamp',48*cos(a),4+47*sin(a),3.4,2.2,'lampgold',2.2,1.2,8,6)
    words('祭',0,3.4,5.6,54,1.8,'lampred',.2,'YuGothB.ttc',2)
    rbox('Fan grip',0,-48,3,7,16,4.6,'walnut',1.2)
pack('pachi-fall')
begin('pachi-fall2')       # a cake of three floors, candles burning
with at(0,0,0,0,0,0,S):
    for y,w,h,m in ((-38,112,26,'icing'),(-13,84,24,'ricepink'),(9,56,21,'icing')):
        plate('Cake',[rounded(w,h,3,0,y,3)],5.4,m,1.2,2,0)
        drip=[(-w/2+w*i/40,y+h/2-4-3.4*(.5+.5*cos(i*1.55))) for i in range(41)]
        plate('Cake drip',[[(-w/2,y+h/2+1)]+drip+[(w/2,y+h/2+1)]],2.0,'choco',.7,2,5.0)
        for i in range(int(w//14)+1):
            x=-w/2+7+i*(w-14)/(w//14); ball('Cake berry',x,y-h/2+4.4,5.6,3.0,('straw','lampgold')[i%2],3.0,2.0,10,6)
    for x in (-20,-7,7,20): rbox('Candle',x,26,3,3.2,14,3.2,('berry','mint')[abs(x)//7%2],.6); ball('Flame',x,37,3.4,2.2,'lampgold',4.6,2.0,10,8)
    for s in (-1,1):
        plate('Cake star',[star(s*46,14,10,.45,s*.2)],3,'lampgold',.6,1,1.4)
pack('pachi-fall2')
begin('pachi-fall3')       # the great throwing star; it spins
with at(0,0,0,0,0,0,S):
    for i in range(4):
        with at(0,0,0,0,0,tau*i/4):
            plate('Star blade',[[(3,-17),(20,-15),(55,-3),(26,7),(14,17)]],4.4,'blade',.7,1,0); plate('Star edge',[[(24,-11),(50,-3.4),(27,3.6)]],1.0,'lampblue',.2,1,4.4)
    plate('Star heart',[oval(0,0,20,20,40)],2.4,'midnight',.6,2,4.2); outline('Star ring',oval(0,0,19,19,40),6.6,1.3,'gold',7)
    words('忍',0,-.6,6.4,25,1.4,'moon',.1,'YuGothB.ttc',2)
pack('pachi-fall3')

# =============================================================== the row: counter, foot rail, sign
begin('pachi-bank')
W=1.53
rbox('Bank back',0,1.24,-.250,2*W,2.48,.46,'graphite',.02); rbox('Bank floor',0,.05,-.02,2*W-.04,.10,.42,'rubber',.01)
rbox('Bank front',0,.33,.010,2*W-.06,.50,.10,'walnut',.012,3)
profile('Bank counter',[(-.05,.585),(.262,.585),(.300,.610),(.298,.640),(.255,.658),(-.05,.658)],-W+.03,W-.03,'walnut',.010,3)
pipe('Counter edge',[(-W+.04,.622,.300),(W-.04,.622,.300)],.0065,'gold',n=8)
for i in range(3):
    x=(i-1)*.98-.04
    plate('Front panel',[rounded(.80,.36,.03,x,.33)],.014,'vermilion',.005,2,.058); outline('Panel rim',rounded(.80,.36,.03,x,.33,5),.072,.006,'gold',8)
    for l in paw_loops(x,.335,.20,0,2,12): cushion('Panel paw',l,.071,.012,'gold',3)
    with at(x+.42,.660,.215):
        lathe('Cup ring',[(.044,0),(.044,.007),(.036,.009),(.034,.002),(0,.002)],'chrome',30)
pipe('Foot rail',[(-W+.10,.150,.190),(W-.10,.150,.190)],.018,'chrome',n=12)
for i in range(4): rbox('Rail arm',-W+.16+i*(2*W-.32)/3,.150,.110,.020,.020,.150,'steel',.004)
for s in (-1,1):
    rbox('End wall',s*(W+.012),1.24,-.090,.050,2.48,.78,'walnut',.014,3); pipe('End trim',[(s*(W+.012),.02,.304),(s*(W+.012),2.46,.304)],.009,'gold',n=8)
# sign over the row
profile('Sign',[(-.10,2.215),(.10,2.215),(.225,2.265),(.245,2.45),(.18,2.62),(-.10,2.62)],-W+.03,W-.03,'vermilion',.014,3)
with at(0,2.372,.2405,-.105):
    plate('Sign field',[rounded(2.76,.250,.05,0,0,6)],.010,'smoke',.004,2,0); outline('Sign tube',rounded(2.74,.232,.046,0,0,7),.016,.0085,'neonred',8)
    words('パチンコ',0,-.004,.014,.235,.026,'title',.0022,'YuGothB.ttc',2,1.55)
    for s in (-1,1):
        for x,t in ((1.02,.2),(1.22,-.2)): paw(s*x,0,.012,.13,'neonred' if x>1.1 else 'neon',.012,s*t,2,12)
for i in range(30): ball('Sign bulb',-W+.10+i*(2*W-.20)/29,2.245,.205,.015,'lampwhite',seg=10,rings=6)
for i in range(30): ball('Sign bulb',-W+.10+i*(2*W-.20)/29,2.560,.222,.015,'lampwhite',seg=10,rings=6)
pack('pachi-bank')

begin('pachi-chair')
lathe('Chair foot',[(.23,0),(.23,.014),(.19,.034),(.050,.056),(.036,.080),(.036,.47),(.060,.49)],'chrome',36)
rbox('Chair shell',0,.510,0,.46,.040,.44,'graphite',.016,3); rbox('Chair seat',0,.572,.0,.465,.100,.445,'leather',.042,5)
for i in (-1,1): pipe('Seat seam',[(i*.085,.6245,-.19),(i*.085,.6275,0),(i*.085,.6245,.19)],.004,'wine',n=6)
for s in (-1,1): pipe('Back arm',spline([(s*.13,.505,.19),(s*.14,.560,.262),(s*.14,.68,.272),(s*.14,.80,.262)],5,False),.013,'chrome',n=9)
with at(0,.800,.245,.10):
    rbox('Chair back',0,0,0,.42,.27,.075,'leather',.034,5); outline('Back piping',rounded(.38,.23,.04,0,0,5),-.036,.004,'gold',6)
    with at(0,0,.036):
        for l in paw_loops(0,-.004,.10,0,2,10): cushion('Back paw',l,0,.010,'gold',3)
pack('pachi-chair')

begin('pachi-box')     # the box for a big win
bw,bd,bh=.44,.27,.115
for s in (-1,1): rbox('Box side',s*bw/2,bh/2,0,.012,bh,bd,'vermilion',.004); rbox('Box end',0,bh/2,s*bd/2,bw,bh,.012,'vermilion',.004)
rbox('Box floor',0,.008,0,bw,.016,bd,'vermilion',.003)
pipe('Box rim',[(x,bh,-y) for x,y in rounded(bw+.01,bd+.01,.02,0,0,4)],.009,'gold',True,8)
words('大入',0,bh/2,bd/2+.006,.066,.006,'gold',.001,'YuGothB.ttc',1)
pack('pachi-box')
# =============================================================== the prize: small gold plates
finishes.update({'koban': ('f0b63c',.75,.24,0), 'felt': ('27306b',0,.8,0), 'bead': ('7a3d1c',0,.3,0), 'oakwood': ('9a6236',0,.4,0)})
def koban(x,y,z,k,rx=0,ry=0,rz=0):
    """An oval plate with hammered lines and a paw stamp, lying on its back at (x,y,z)."""
    with at(x,y,z,rx,ry,rz,k):
        oval=[(.034*cos(tau*i/40)*(1-.06*abs(sin(tau*i/40))),.060*sin(tau*i/40)) for i in range(40)]
        plate('Koban',[oval],.0045,'koban',.0012,2,0); outline('Koban rim',[(a*.93,b*.95) for a,b in oval],.0047,.0010,'gold',4)
        for i in range(-5,6):
            if abs(i)>2: rbox('Koban line',0,i*.0088,.0047,.040*sqrt(max(.1,1-(i/6.6)**2)),.0011,.0010,'gold',.0002,1)
        for l in paw_loops(0,0,.017,0,2,8): cushion('Koban paw',l,.0042,.0016,'gold',2)
# sample case on the exchange counter; its front looks to +z
begin('koban-case')
rbox('Case base',0,.020,0,.56,.040,.22,'walnut',.006,3); rbox('Case felt',0,.043,.004,.52,.008,.18,'felt',.002)
rbox('Case back',0,.150,-.100,.56,.225,.016,'walnut',.005,3)
plate('Case step',[rounded(.50,.11,.01,0,0)],.012,'felt',.003,2,0) if False else rbox('Case step',0,.075,-.050,.50,.060,.075,'felt',.005,3)
for s in (-1,1):
    for z in (-.092,.092): rbox('Case post',s*.268,.150,z,.010,.215,.010,'gold',.002)
for z in (-.092,.092): rbox('Case beam',0,.258,z,.546,.010,.010,'gold',.002)
for s in (-1,1): rbox('Case beam',s*.268,.258,0,.010,.010,.194,'gold',.002)
for x,k,n in ((-.165,1.15,'大'),(.015,.88,'中'),(.165,.66,'小')):
    koban(x,.105+.060*k,-.040,k,-.22)
    rbox('Case card',x,.054,.062,.070,.034,.004,'cream',.001); words(n,x,.054,.0645,.026,.001,'wine',0,'YuGothB.ttc',1)
pack('koban-case')
# a wooden tray with an abacus beside it, for a counter in the evening light
begin('koban-tray')
rbox('Tray floor',0,.008,0,.34,.012,.24,'oakwood',.003); rbox('Tray felt',0,.0155,0,.30,.004,.20,'felt',.001)
for s in (-1,1): rbox('Tray side',s*.170,.018,0,.014,.034,.254,'walnut',.004,3); rbox('Tray end',0,.018,s*.120,.34,.034,.014,'walnut',.004,3)
with at(.36,0,.01,0,-.22):
    for s in (-1,1): rbox('Abacus rail',0,.016,s*.062,.30,.026,.012,'walnut',.003,3); rbox('Abacus end',s*.150,.016,0,.012,.028,.136,'walnut',.003,3)
    rbox('Abacus beam',0,.016,-.024,.29,.018,.006,'cream',.001)
    for i in range(13):
        x=(i-6)*.0218
        pipe('Abacus rod',[(x,.017,-.058),(x,.017,.058)],.0014,'oakwood',n=5)
        up=(i*5)%3==0; low=(i*7)%5
        for z in [-.030 if up else -.050]+[(-.013+j*.0125 if j<low else .057-(3-j)*.0125) for j in range(4)]:
            lathe_=[(.0022,-.0052),(.0098,0),(.0022,.0052)]
            with at(x,.017,z,half): lathe('Abacus bead',lathe_,'bead',10)
pack('koban-tray')
save('pachinko')
