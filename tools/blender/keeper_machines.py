# Run by keeper_room.py. What is bolted to the walls of the cabin: boxes with round corners, instruments, sockets,
# hoses and bundles of cable. First the parts, then fit_out(), which hangs them up.
# The frame of a part: x to the right, y up, z out of the wall.
def slab(m, w, h, d, r=.04, b=.012, x=0, y=0, z=0):
    """A plate with round corners and a soft rim."""
    r = min(r,min(w,h)*.49); b = min(b,d*.9,r*.9); k = 5; rings = [(0,0),(0,d-b),(b*.29,d-b*.29),(b,d),(b+min(w,h)*.15,d)]; v = []
    for o,t in rings:
        q = max(r-o,.0015)
        for sx,sy,a0 in ((1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,pi*1.5)): v += [(x+sx*(w/2-o-q)+q*cos(a0+pi/2*i/k), y+sy*(h/2-o-q)+q*sin(a0+pi/2*i/k), z+t) for i in range(k+1)]
    n_ = 4*(k+1); put(m, v, [(j*n_+i,j*n_+(i+1)%n_,(j+1)*n_+(i+1)%n_,(j+1)*n_+i) for j in range(len(rings)-1) for i in range(n_)]+[tuple((len(rings)-1)*n_+i for i in range(n_))])
def screws(w, h, z, r=.009, o=.028): [bolt(a*(w/2-o),b*(h/2-o),z,(0,0,1),r) for a in (-1,1) for b in (-1,1)]
def knob(x, y, z, r=.018, m='black'): lathe_at(x,y,z,'steel',[(r*1.25,0),(r*1.2,.004)],18); lathe_at(x,y,z,m,[(r,.003),(r*.92,.022),(r*.8,.026),(0,.026)],18); box('cream',x,y+r*.5,z+.026,.003,r*.8,.0015,0)
def lathe_at(x, y, z, m, prof, n=20):
    with at(x,y,z): lathe(m,prof,n)

def cabinet(w, h, d=.12, m='hull2', grip=True):
    """A box in two layers with a seam; what is on its lid depends on its size."""
    q = random.Random(int(w*1000)*31+int(h*1000)); k = q.random(); t = d+.005
    slab(m,w,h,d*.52,.05,.012); slab('dark',w-.022,h-.022,.02,.04,.002,z=d*.52-.012); slab(m,w-.010,h-.010,d*.48,.045,.020,z=d*.52+.005)
    for s in (-1,1): rod('steel',(-w/2-.004,s*h*.27-.03,d*.55),(-w/2-.004,s*h*.27+.03,d*.55),.011,12)
    if k < .34:          # two doors
        slab('hull',w-.11,h-.11,.008,.022,.004,z=t-.001); box('dark',0,0,t+.006,.005,h-.13,.003,0); slab('dark',.05,.075,.004,.012,.002,w*.13,0,t+.006); slab('steel',.022,.055,.018,.008,.004,w*.13,0,t+.007); box('hull3',-w*.2,h*.16,t+.006,w*.18,h*.16,.004,.001)
    elif k < .67:        # cartridges side by side
        slab('dark',w-.11,h-.11,.004,.022,.002,z=t-.001); n_ = 3 if h > .3 else 2
        for i in range(n_): y = (i-(n_-1)/2)*(h-.16)/n_; rod('pipe',(-w*.34,y,t+.018),(w*.30,y,t+.018),.017,14); rod(('copper','cablep','copper')[i],(w*.12,y,t+.018),(w*.34,y,t+.018),.019,14); box('hull3',-w*.20,y,t,.03,.05,.042,.008)
    else:                # a deep grip
        slab('hull3',w*.66,h*.46,.006,.03,.003,z=t-.001); slab('dark',w*.58,h*.36,.004,.024,.002,z=t+.004); rod('steel',(-w*.20,0,t+.034),(w*.20,0,t+.034),.016,14); [rod('hull3',(s*w*.20,0,t),(s*w*.20,0,t+.036),.018,12) for s in (-1,1)]; slab('ledo',.045,.018,.008,.005,.002,w*.22,h*.32,t)
    screws(w,h,t)
def vent(w, h, m='hull3'):
    slab('hull2',w,h,.036,.035,.012); slab('dark',w-.055,h-.055,.003,.022,.001,z=.035); k = max(2,int((h-.07)/.030))
    for i in range(k):
        with at(0,-(k-1)*.015+i*.030,.046,rx=.62): box('pipe',0,0,0,w-.075,.022,.005,.002)
    screws(w,h,.036,.007,.017)
def grip_box(w, h, d=.20):
    """The heavy drawers under the ceiling: a lid that leans, a bar to pull, an orange light."""
    slab('hull3',w+.06,h+.06,.04,.06,.012); slab('hull2',w,h,d*.6,.06,.018,z=.035); slab('hull',w-.05,h-.05,d*.4,.05,.030,z=.03+d*.6); t = .03+d
    slab('dark',w*.44,h*.52,.003,.03,.001,-w*.04,0,t); slab('hull3',w*.36,h*.42,.010,.025,.004,-w*.04,0,t); rod('steel',(-w*.20,0,t+.045),(w*.12,0,t+.045),.020,14); [rod('hull3',(u,0,t),(u,0,t+.045),.022,12) for u in (-w*.20,w*.12)]; slab('ledo',w*.13,h*.11,.012,.010,.004,w*.28,h*.18,t); slab('hull3',w*.10,h*.28,.010,.012,.004,w*.30,-h*.14,t); screws(w,h,t,.011,.04)
def instrument(w, h, seed, show='crt'):
    """A panel with a screen and everything one turns and presses. show: a colour of light, or the number of a drawing."""
    q = random.Random(seed); z = .078; slab('hull2',w,h,.062,.065,.020); slab('hull3',w-.055,h-.055,.020,.045,.008,z=.058)
    sw, sh, sx, sy = w*.46, h*.44, w*.06, h*.04; slab('hull2',sw+.07,sh+.07,.016,.035,.008,sx,sy,z-.002); slab('black',sw+.035,sh+.035,.008,.026,.003,sx,sy,z+.012)
    if isinstance(show,str): slab(show,sw,sh,.006,.020,.003,sx,sy,z+.018)
    else:
        with at(sx,sy,z+.0225,rx=-pi/2): picture(0,0,-sh/2,sw,sh,show)
    area('screen',(sx,sy,z+.07),(0,0,1),sw,sh,2.4)
    lx_ = -w*.33                                                         # the left column: a lamp, a slot, two buttons
    slab('ledo',w*.13,h*.085,.012,.010,.004,lx_,h*.33,z); slab('dark',w*.10,h*.26,.006,.016,.003,lx_,h*.07,z); [box('pipe',lx_,h*.07+(i-2)*h*.042,z+.005,w*.075,h*.018,.006,.002) for i in range(5)]; slab('cream',w*.055,h*.06,.016,.010,.005,lx_,-h*.16,z); [slab('ledr' if i else 'ledo',.018,.018,.008,.006,.003,lx_-.018+i*.036,-h*.31,z) for i in range(2)]
    [slab('ledc',w*.035,h*.10,.008,.004,.002,sx+w*(.02+i*.055),h*.385,z) for i in range(4)]; knob(sx-w*.14,h*.37,z,.024); slab('black',w*.10,h*.05,.006,.006,.002,sx+w*.33,h*.385,z)
    for i in range(3): knob(sx+w*.33,h*(.19-i*.16),z,.017,('black','hull3','black')[i])
    u = -w*.20
    while u < w*.40:                                                     # the lowest row
        k = q.random(); y = -h*.345
        if k < .40: slab(q.choice(('ledo','ledc','ledo','ledr')),.022,.022,.008,.007,.003,u,y,z); u += .040
        elif k < .7: slab(q.choice(('black','cream','hull2')),.034,.030,.014,.007,.005,u+.006,y,z); u += .052
        else: knob(u+.012,y,z,.019); u += .060
    screws(w,h,.060,.011,.022)
def socket(x, y, m='cable'):
    with at(x,y,0): slab('hull3',.10,.12,.022,.022,.006); lathe('steel',[(.036,.02),(.036,.046),(.030,.052),(0,.052)],20); lathe('black',[(.024,.05),(.024,.085),(.018,.095),(.014,.135),(0,.137)],16); [bolt(0,s*.046,.022,(0,0,1),.006) for s in (-1,1)]
def hang(m, p, q, dip, r, out=Vector((0,0,0))):
    p, q = Vector(p), Vector(q); c = (p+q)/2+Vector((0,0,-dip))+out; tube(m,[p,p.lerp(c,.45)+Vector((0,0,-dip*.28))+out*.3,c,q.lerp(c,.45)+Vector((0,0,-dip*.28))+out*.3,q],r,9,.045); [rod('steel',e-(f-e).normalized()*.02,e+(f-e).normalized()*.035,r*1.7,12) for e,f in ((p,p.lerp(c,.3)),(q,q.lerp(c,.3)))]
def hose(m, pts, R, pitch=.026):
    """A hose with rings all along."""
    p = spline(pts,pitch/4); tube(m,p,lambda t: R*(1+.11*sin(t*(len(p)-1)*pi/2)),12,curve=False)
def pipeline(m, pts, R, every=.34, collar='steel'):
    """A pipe in lengths, with a double collar at every joint."""
    p = spline(pts,.05); tube(m,p,R,18,curve=False); d = every*.5
    for a,b in zip(p,p[1:]):
        L = (b-a).length; d -= L
        if d <= 0: t = (b-a)/L; rod(collar,b-t*.030,b+t*.004,R*1.16,20); rod(collar,b+t*.012,b+t*.030,R*1.16,20); d = every
def gauge(x, y, r=.055, a=.7):
    with at(x,y,0): lathe('steel',[(r*1.15,0),(r*1.15,.030),(r*1.05,.038),(r*.96,.034)],28); lathe('cream',[(r*.97,.026),(0,.026)],24); [box('black',cos(t)*r*.76,sin(t)*r*.76,.0262,.004,.004,.001,0) for t in [-.6+i*.55 for i in range(9)]]
    with at(x,y,.028,rz=a): box('red',r*.30,0,0,r*.8,.005,.003,.001)
def valve(x, y, r=.085, m='red'):
    with at(x,y,0): lathe('steel',[(.045,0),(.045,.02),(.022,.03),(.018,.12),(0,.12)],18); tube(m,[(r*cos(tau*i/22),r*sin(tau*i/22),.105) for i in range(23)],.012,10,curve=False,cap=False); [rod(m,(0,0,.105),(r*cos(t),r*sin(t),.105),.008,8) for t in (.3,.3+tau/3,.3+tau*2/3)]
class pan:
    """A place on a wall. L, R: u metres along the hull from the floor, v along the room; W (the window), B (the hatch): x and z."""
    def __init__(s, side, u, v, d=.055, t=0):
        s.a = on(u,v,d) if side == 'L' else on(FULL-u,v,d) if side == 'R' else at(u,D-.05-d,v,rx=pi/2) if side == 'W' else at(u,-D+.05+d,v,rz=pi,rx=pi/2); s.b = at(rz={'L':-pi/2,'R':pi/2}.get(side,0)+t)
    def __enter__(s): s.a.__enter__(); s.b.__enter__()
    def __exit__(s,*_): s.b.__exit__(); s.a.__exit__()
up_ = lambda z: z+.237        # the upright part of the hull: from a height to metres along it
def bundle(side, y, s0, s1, what, every=.58):
    """Cables side by side up the wall, held by clamps."""
    wide = sum(r*2+.014 for _,r,_ in what); u = -wide/2; r_ = random.Random(int(y*100)+50)
    for m,r,kind in what:
        o = u+r; n_ = max(3,round((s1-s0)/.30)); pts = []
        for i in range(n_+1): s = s0+(s1-s0)*i/n_; p,_ = hull(s if side == 'L' else FULL-s,.105 if 0 < i < n_ else .02); pts.append(p+Vector((0,y+o+(r_.uniform(-.010,.010) if 0 < i < n_ else 0),0)))
        (hose if kind else tube)(m,pts,r,*(() if kind else (10,.06))); u += r*2+.014
    s = s0+.25
    while s < s1-.1:
        with pan(side,s,y): slab('hull2',wide+.09,.052,.030,.014,.008); slab('hull3',wide+.05,.038,.034,.014,.010,z=.066); [bolt(a*(wide/2+.028),0,.030,(0,0,1),.008) for a in (-1,1)]; box('hull2',-wide/2-.012,0,.02,.02,.036,.07,.005); box('hull2',wide/2+.012,0,.02,.02,.036,.07,.005)
        s += every

# Where the large things go; the small plates of the armour keep away from there: metres along the hull and along the room.
BUSY = [(1.2,3.35,-3.5,-1.5),(.5,4.4,-1.12,-.52),(.5,3.7,2.42,3.02),(2.9,3.65,-.1,2.45),(FULL-2.7,FULL-1.2,-2.7,3.0),(5.9,6.9,1.9,2.9),(FULL-6.9,FULL-5.9,1.9,2.9),(5.9,6.9,-.5,.6),(FULL-6.9,FULL-5.9,-.5,.6)]
def fit_out():
    # over the head of the bed: two instruments, a board for notes
    with pan('L',up_(1.95),-2.10): instrument(.94,.62,1,'crt')
    with pan('L',up_(1.66),-3.04): instrument(.66,.46,2,2)
    with pan('L',up_(1.315),-2.10):
        slab('hull3',.96,.44,.020,.045,.008); screws(.96,.44,.020,.010,.03)
        for x,y,w,h,m,t in ((.02,.03,.15,.21,'paper',.06),(.20,.05,.14,.20,'note',-.09)):
            with at(x,y,.0205,rz=t): box(m,0,0,0,w,h,.0015,0); [box('hull3',-w*.05,h*.30-i*.022,.0015,w*(.72-.1*(i%3)),.004,.0006,0) for i in range(7)]; lathe_at(0,h*.43,.0015,'red',[(.007,0),(.006,.008),(0,.010)],10)
        socket(.39,-.02)
    with pan('L',2.86,-3.02,.05): cabinet(.52,.34,.13)
    with pan('L',2.98,-2.10,.05): grip_box(.66,.34,.16)
    hang('cableo',(-4.80,-1.71,1.30),(-4.86,-1.78,1.62),-.02,.011,Vector((.09,.10,0))); hang('cable',(-4.80,-1.71,1.28),(-4.84,-2.75,1.48),.12,.010,Vector((.07,0,0)))
    # up the walls
    bundle('L',-.83,.62,4.15,(('black',.030,1),('cableo',.020,0),('cable',.026,0),('cablep',.012,0),('cable',.015,0)))
    bundle('L',2.70,.62,3.75,(('cable',.024,0),('cableo',.016,0),('black',.026,1)))
    bundle('R',-.12,.62,2.62,(('black',.032,1),('cableo',.018,0),('cable',.022,0)))
    # above the six screens
    with pan('L',3.24,.33,.05): cabinet(.64,.42,.16)
    with pan('L',3.24,1.98,.05): grip_box(.72,.42,.18)
    with pan('L',3.30,.90,.05): [socket(x,0) for x in (-.12,0,.12)]
    for i,(y,m) in enumerate(((.78,'cable'),(.90,'cableo'),(1.02,'cable'))): a = hull(3.28,.19)[0]; b = hull(3.92,.10)[0]; a.y = y; b.y = y+.30+.05*i; hang(m,a,b,.34-.05*i,.013,Vector((.10,0,0)))
    # under the ceiling, on both sides of the lamps
    for side in 'LR':
        with pan(side,6.28,2.42,.05): grip_box(.70,.46,.20)
        with pan(side,6.28,.05,.05): cabinet(.78,.44,.15)
        k = (lambda s: s) if side == 'L' else (lambda s: FULL-s)
        run('hull2',k(5.14),.24 if side == 'L' else .15,.105 if side == 'L' else .07,flanges=5); run('pipe',k(5.52),.18,.045,flanges=4)
        for i,(m,r) in enumerate((('cable',.016),('cableo',.016),('cable',.016),('cablep',.012))): a, b = hull(k(6.05+.04*i),.10)[0], hull(k(5.36),.16)[0]; a.y = 3.02+i*.10; b.y = 2.86+i*.15; hang(m,a,b,.46-.06*i,r)
        for i in range(4):
            with pan(side,6.02+.04*i,3.02+i*.10,.03): lathe('steel',[(.034,0),(.034,.03),(.024,.04),(.022,.09),(0,.09)],16)
        for y in (1.9,-.95) if side == 'L' else (): a, b = hull(k(6.9),.12)[0], hull(k(5.2),.30)[0]; a.y, b.y = y, y-.35; hang('cableo' if y > 0 else 'cable',a,b,.20,.018)
    # beside the window, on the right
    with pan('W',2.80,1.84,.02): gauge(0,0,.062,.9)
    with pan('W',2.80,1.66,.02): gauge(0,0,.045,2.2)
    with pan('W',3.86,1.42,.02): valve(0,0)
    hose('black',[(3.10,D-.10,1.78),(3.10,D-.18,1.50),(3.16,D-.30,1.20),(3.34,3.36,.98),(3.45,3.28,.80)],.034); tube('cableo',[(3.34,D-.10,1.78),(3.36,D-.20,1.45),(3.44,D-.34,1.10),(3.60,3.30,.80)],.015,9)
    pipeline('pipe',[(4.32,D-.16,.02),(4.32,D-.16,1.3),(4.32,D-.16,2.45)],.055,.42); pipeline('copper',[(4.50,D-.15,.02),(4.50,D-.15,1.5),(4.50,D-.15,2.45)],.036,.42)
    # under the loft
    with pan('R',up_(1.76),2.06): instrument(.90,.52,3,0)
    with pan('R',up_(1.76),.52): instrument(.78,.52,4,'crt')
    with pan('R',up_(1.66),-.66): cabinet(.50,.56,.14)
    with pan('R',up_(1.62),-2.12): cabinet(.66,.48,.15)
    with pan('R',up_(2.12),-2.12): [socket(x,0) for x in (-.2,-.06,.08,.22)]
    for i,(y0,y1,m) in enumerate(((-1.92,-1.62,'cableo'),(-2.06,-2.52,'cable'),(-2.20,-1.74,'cable'),(-2.34,-2.66,'cablep'))): hang(m,(4.80,y0,2.10),(4.86,y1,1.72-.05*i),.20,.012,Vector((-.08,0,0)))
    pipeline('copper',[(4.72,2.80,.02),(4.72,2.80,1.45),(4.72,2.84,1.95),(4.72,3.15,2.18),(4.72,3.86,2.20)],.062)
    pipeline('pipe',[(4.70,-2.98,.02),(4.70,-2.98,1.2),(4.72,-2.98,2.42)],.070,.5)
    # the wall with the hatch, behind the bed
    with pan('B',-3.62,2.12): instrument(.74,.54,6,3)
    with pan('B',-3.72,1.46): cabinet(.52,.34,.12)
    with pan('B',-3.02,2.20): valve(0,0)
    with pan('B',-3.05,1.72): gauge(0,0,.06,1.9)
    hang('cableo',(-3.40,-D+.12,1.86),(-3.05,-D+.12,1.62),.16,.012,Vector((0,.06,0)))
    with pan('B',3.4,2.0): instrument(.62,.46,7,2)
    for x in (-2.42,2.30): pipeline('pipe' if x < 0 else 'copper',[(x,-D+.16,.02),(x,-D+.16,1.8),(x*1.02,-D+.16,3.3),(x*1.12,-D+.16,4.15)],.050,.5)
    hose('black',[(-2.25,-D+.15,.05),(-2.25,-D+.16,1.2),(-2.22,-D+.16,2.6),(-2.5,-D+.16,3.6)],.030)
