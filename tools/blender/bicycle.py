"""The bicycles of the town, the tandem and the rack they stand in.
Written in the real measures of a 26 inch city bicycle (docs/BICYCLE_PLAN.md) and brought to the size
of the town by S. Game coordinates: x to the rider's left, y up, z forwards; the origin lies on the
ground below the saddle. The surface called paint gets its colour in the game (src/bicycle-model.js),
and that file and src/bicycle-plan.js know the places of the axles below. Run:
blender -b --factory-startup --python tools/blender/bicycle.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
S = .82
finishes.update({
    'paint': ('ff00ff',.15,.22,0), 'steel': ('c8ccd2',1,.3,0), 'bright': ('e6e9ed',1,.13,0), 'dull': ('8d939a',1,.45,0), 'dark': ('2a2c30',.8,.4,0),
    'rubber': ('17171a',0,.78,0), 'wall': ('a8794a',0,.7,0), 'leather': ('7a4526',0,.48,0), 'stitch': ('d9b98a',0,.7,0), 'grip': ('6b3c22',0,.6,0),
    'cable': ('202226',0,.4,0), 'amberlens': ('ff8a1c',0,.2,.35), 'redlens': ('d3121c',0,.18,.35), 'lamp': ('fff3cf',0,.12,1), 'brass': ('d8a648',1,.24,0),
    'zinc': ('a9b1b6',1,.42,0), 'post': ('30485a',.3,.4,0), 'board': ('f7f2e4',0,.55,0), 'boardblue': ('1f5fa8',0,.45,0), 'plastic': ('1b1c20',0,.42,0), 'label': ('f4d23c',0,.5,0),
})
R = .33                     # wheel with its tyre
REAR, FRONT, AXLE = -.24, .86, R
BB = (.28, .22)             # bottom bracket: y, z
SEAT = .745                 # top of the saddle
lean = .404                 # the steering axis goes back this much for every metre up
axis = lambda y: .795-(y-AXLE)*lean
GAP = 1.28                  # from the front saddle of the tandem to the rear one
fine = True


def q(a, b): return a if fine else b
def tube(name, pts, r, mat, n=10, m=5, smooth=5, caps=True):
    """Points are (x,y,z); more than two of them make a curve."""
    if len(pts) > 2: pts = spline(pts, q(smooth, max(1, smooth//3)), False)
    rr = r if not hasattr(r, '__len__') else [r[0]+(r[1]-r[0])*i/(len(pts)-1) for i in range(len(pts))]
    return pipe(name, pts, rr, mat, n=q(n, m), caps=caps)
def turned(name, ring, mat, x, y, z, n=24, m=10, way=1, angle=.62):
    """A part turned around an axle that lies across the bicycle: (radius, place along x)."""
    with at(x, y, z, 0, 0, -half*way): return lathe(name, ring, mat, q(n, m), angle=angle, cap=ring[0][0] < .1)
def flat(name, loops, d, mat, x, bevel=.0015):
    """A plate that stands lengthways: loops of (z,y), its middle at x."""
    with at(x, 0, 0, 0, -half): return plate(name, loops, d, mat, bevel if fine else 0, 1, -d/2)


def wheel(z, y=AXLE, spin=0, rear=False):
    """Tyre, rim, crossed spokes, hub, valve and reflectors, around (y,z)."""
    n = q(44, 18)
    with at(0, y, z, spin):
        ring = lambda pts, name, mat, angle: turned(name, pts, mat, 0, 0, 0, 44, 18, angle=angle)
        k = q(7, 5)
        tyre = [(.3135+.0172*sin(a), .0172*cos(a)) for a in (-.62+(pi+1.24)*i/k for i in range(k+1))]
        ring(tyre+[tyre[0]], 'Tyre', 'rubber', 1.2)
        if fine:
            for s in (-1, 1): ring([(.3035, s*.0165), (.3125, s*.0177), (.3125, s*.0172), (.3035, s*.016), (.3035, s*.0165)], 'Side wall', 'wall', 1.2)
        ring([(.3045, -.0135), (.2925, -.0115), (.2875, -.005), (.2875, .005), (.2925, .0115), (.3045, .0135)]+([(.3045, -.0135)] if fine else []), 'Rim', 'bright', .5)
        w, r = .031, .021
        if not fine: turned('Hub', [(0, -.05), (.013, -.04), (.013, .04), (0, .05)], 'bright', 0, 0, 0, 6, 6)
        else: turned('Hub', [(.004, -.052), (.009, -.052), (.009, -.036), (.012, -w-.002), (r, -w-.002), (r, -w+.002), (.012, -w+.004), (.0115, 0), (.012, w-.004), (r, w-.002), (r, w+.002), (.012, w+.002), (.009, .036), (.009, .052), (.004, .052)], 'bright', 0, 0, 0, 16, 7)
        count = q(36, 12)
        for i in range(count):
            s = 1 if i%2 else -1; cross = 1 if i%4 < 2 else -1
            a = tau*i/count; b = a+cross*(.95 if fine else .5)
            pipe('Spoke', [(s*w*(1 if i%4 in (0, 3) else .92), .0195*cos(b), .0195*sin(b)), (s*.003, .288*cos(a), .288*sin(a))], q(.00125, .0021), 'steel', n=q(4, 3), caps=False)
        if fine:
            pipe('Valve', [(0, .288, .012), (0, .257, .012)], .003, 'brass', n=6)
            for a in (.8, .8+pi):
                with at(.0, 0, 0, a): rbox('Wheel reflector', 0, .20, 0, .012, .028, .062, 'amberlens', .003, 1)


def crank(turn=0, pedals=True, rings=(-.047,)):
    """Chainwheels, arms and pedals around the bottom bracket; the drive is on the rider's right."""
    y, z = BB
    with at(0, y, z, turn):
        teeth = q(40, 14); ring_ = [((.0835 if i%2 else .079)*sin(tau*i/(2*teeth)), (.0835 if i%2 else .079)*cos(tau*i/(2*teeth))) for i in range(2*teeth)] if fine else oval(0, 0, .082, n=16)
        holes = [oval(.050*sin(a), .050*cos(a), .0165, n=10) for a in (tau*i/5+.3 for i in range(5))] if fine else []
        for x in rings: flat('Chainwheel', [ring_]+holes, .0035, 'steel', x, 0)
        turned('Spindle', [(.0, -.066), (.011, -.066), (.012, -.058), (.0, -.058)], 'dark', 0, 0, 0, 12, 6)
        for s in (-1, 1):
            x = s*.066
            arm = [(0, -.017), (.012, -.012), (.150, -.0095), (.165, -.012), (.177, 0), (.165, .012), (.150, .0095), (.012, .012)]
            flat('Crank arm', [[(b, -s*a) for a, b in arm]], .013, 'bright', x, .0025)
            turned('Crank bolt', [(0, -.008), (.0085, -.008), (.0085, .008), (0, .008)], 'dark', x, 0, 0, 10, 6)
            if pedals:
                with at(0, -s*.165, 0): pedal(s, -turn)


def pedal(s, level=0):
    """One pedal, its spindle at the origin; it stays level while the arm goes round."""
    with at(0, 0, 0, level):
        turned('Pedal spindle', [(.0045, -.062), (.0045, .062)], 'steel', s*.118, 0, 0, 8, 5)
        for z in (-.0265, .0265):
            rbox('Pedal rubber', s*.121, 0, z, .086, .021, .022, 'rubber', q(.004, 0), 1)
            if fine:
                for i in range(5): rbox('Pedal rib', s*(.088+i*.0165), .0112, z, .007, .003, .020, 'rubber', 0)
                rbox('Pedal reflector', s*.121, 0, z*1.44, .046, .011, .002, 'amberlens', 0)
        for x in (.076, .166): rbox('Pedal end', s*x, 0, 0, .004, .019, .072, 'steel', q(.0012, 0), 1)


def chain(x=-.047, end=(AXLE, REAR, .036)):
    """Two runs and two arcs of links, seen above and below the guard."""
    (y0, z0), r0 = BB, .0815; y1, z1, r1 = end
    d = Vector((z1-z0, y1-y0)); l = d.length; base = atan2(d.y, d.x); k = pi/2-atan2(0, 1)
    off = __import__('math').acos((r0-r1)/l)
    path = []
    for i in range(25): a = base+off+(tau-2*off)*i/24; path.append((z0+r0*cos(a), y0+r0*sin(a)))
    for i in range(13): a = base-off+2*off*i/12; path.append((z1+r1*cos(a), y1+r1*sin(a)))
    path.append(path[0])
    if not fine:
        pipe('Chain', [(x, b, a) for a, b in path[:-1:2]], .0055, 'dark', True, 3); return
    way = [0]
    for a, b in zip(path, path[1:]): way.append(way[-1]+((a[0]-b[0])**2+(a[1]-b[1])**2)**.5)
    links = round(way[-1]/.0165/2)*2; j = 0
    def spot(s):
        i = next(i for i in range(len(way)-1) if way[i+1] >= s-1e-9); t = (s-way[i])/(way[i+1]-way[i]); a, b = path[i], path[i+1]
        return a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t
    for i in range(links):
        a = spot(way[-1]*i/links); b = spot(way[-1]*((i+1)%links)/links); c = ((a[0]+b[0])/2, (a[1]+b[1])/2)
        with at(x, c[1], c[0], -atan2(b[1]-a[1], b[0]-a[0])):
            rbox('Link', 0, 0, 0, .0075 if i%2 else .0045, .0075, .0190 if i%2 else .0145, 'dull' if i%2 else 'dark', 0)


def fender(z, a0, a1, r=.352, w=.026, mat='paint', y=AXLE):
    """A mudguard: a shallow channel that follows the wheel from angle a0 to a1 (0 is straight up, forwards is positive)."""
    n, m = q(24, 10), q(4, 2); v, f = [], []
    for side_, drop in ((1, 0), (-1, .0022)):
        for i in range(n+1):
            a = a0+(a1-a0)*i/n
            for j in range(m+1):
                u = -1+2*j/m; rr = r-.011*u*u-.004*abs(u)**6-drop
                v.append((u*w, y+rr*cos(a), z+rr*sin(a)))
    L = (n+1)*(m+1)
    for i in range(n):
        for j in range(m):
            a = i*(m+1)+j; f.append((a, a+1, a+m+2, a+m+1)); f.append((L+a, L+a+m+1, L+a+m+2, L+a+1))
    for i in range(n):
        for j in (0, m): a = i*(m+1)+j; f.append((a, a+m+1, L+a+m+1, L+a))
    for i in (0, n):
        for j in range(m): a = i*(m+1)+j; f.append((a, L+a, L+a+1, a+1))
    mesh('Mudguard', v, f, mat, 1.1)
    if fine:
        for s in (-1, 1): tube('Mudguard edge', [(s*w, y+(r-.0155)*cos(a), z+(r-.0155)*sin(a)) for a in (a0+(a1-a0)*i/14 for i in range(15))], .0018, mat, 5, 3, 1)


seat = lambda h: BB[1]-.02-(h-BB[0])*.40
def front_part():
    """Head tube and the bows behind it."""
    y, z = BB
    # Two low bows run from the head down to the bottom bracket and the seat tube, easy to step through.
    tube('Lower bow', [(0, .655, axis(.655)-.006), (0, .56, axis(.56)-.105), (0, .40, .435), (0, .30, .31), (0, y, z+.012)], .0165, 'paint', 12, 6, 6)
    tube('Upper bow', [(0, .775, axis(.775)-.006), (0, .665, axis(.665)-.125), (0, .53, .36), (0, .465, .235), (0, .455, seat(.455))], .0135, 'paint', 12, 6, 6)
    tube('Head tube', [(0, .635, axis(.635)), (0, .81, axis(.81))], .0185, 'paint', 14, 6)
    for h in (.632, .806): tube('Head cup', [(0, h, axis(h)), (0, h+.013, axis(h+.013))], .0235, 'bright', 14, 6)
    if fine:
        # The crest of the town
        with at(0, .725, axis(.725)+.0175, -.38): cushion('Crest', oval(0, 0, .0105, .016, 14), 0, .003, 'brass', 2)


def seat_part():
    """Seat tube, bottom bracket and saddle of one rider."""
    y, z = BB
    tube('Seat tube', [(0, y, z-.018), (0, .60, seat(.60))], .0158, 'paint', 12, 6)
    tube('Seat clamp', [(0, .592, seat(.592)), (0, .618, seat(.618))], .0195, 'steel', 12, 6)
    turned('Bottom bracket', [(.012, -.036), (.0215, -.036), (.0215, .036), (.012, .036)], 'paint', 0, y, z, 16, 7)
    if fine:
        # The maker's band on the seat tube
        for h, m in ((.47, 'board'), (.482, 'brass')): tube('Band', [(0, h, seat(h)), (0, h+.008, seat(h+.008))], .0163, m, 12)
    p = SEAT-.075
    tube('Seat post', [(0, .60, seat(.60)), (0, p, seat(p))], .0125, 'bright', 12, 5)
    saddle(seat(p))


def tail_part():
    """Everything behind the last seat tube: stays, the parts of the rear wheel, mudguard, carrier, chain."""
    y, z = BB
    for s in (-1, 1):
        tube('Chain stay', [(s*.017, y+.004, z-.018), (s*.030, y+.012, .10), (s*.054, AXLE-.004, REAR+.03)], (.0105, .0075), 'paint', 8, 4)
        tube('Seat stay', [(s*.013, .575, seat(.575)-.012), (s*.034, .52, .055), (s*.054, AXLE+.012, REAR+.012)], (.0085, .0065), 'paint', 8, 4)
        flat('Drop out', [[(REAR+.045, AXLE-.004), (REAR+.02, AXLE+.024), (REAR-.012, AXLE+.016), (REAR-.02, AXLE-.012), (REAR+.012, AXLE-.02)]], .006, 'steel', s*.056)
        turned('Axle nut', [(0, -.012), (.0105, -.012), (.0105, .006), (0, .006)] if s < 0 else [(0, -.006), (.0105, -.006), (.0105, .012), (0, .012)], 'steel', s*.066, AXLE, REAR, 6, 6)
    # Rear wheel: cog, drum brake with its arm, mudguard, carrier, ring lock, reflector
    turned('Cog', [(0, -.004), (.036, -.004), (.036, .0), (0, .0)], 'dull', -.045, AXLE, REAR, 18, 8)
    turned('Brake drum', [(0, -.012), (.045, -.012), (.052, -.006), (.052, .010), (0, .012)], 'bright', .040, AXLE, REAR, 24, 8)
    tube('Brake arm', [(.046, AXLE-.01, REAR), (.044, AXLE-.03, REAR+.13)], .0055, 'steel', 6, 3)
    fender(REAR, -2.02, .92)
    for s in (-1, 1): tube('Mudguard stay', [(s*.058, AXLE, REAR), (s*.030, AXLE+.337*cos(-1.62), REAR+.337*sin(-1.62))], .0024, 'steel', 5, 3)
    carrier()
    if fine:
        with at(0, .545, .03, .42):
            pipe('Ring lock', [(.043*cos(a), .043*sin(a), 0) for a in (-.35*pi+1.7*pi*i/16 for i in range(17))], .010, 'plastic', n=8)
            rbox('Lock body', .046, -.012, 0, .024, .052, .022, 'plastic', .005, 1); rbox('Lock key', .061, -.012, 0, .012, .014, .003, 'brass', .001, 1)
    with at(0, AXLE+.375*cos(-1.05), REAR+.375*sin(-1.05), -.18):
        rbox('Reflector back', 0, 0, .004, .058, .038, .012, 'plastic', q(.004, 0), 1); rbox('Reflector', 0, 0, -.004, .050, .030, .008, 'redlens', q(.003, 0), 1)
    guard(); chain()


def frame_part():
    front_part(); seat_part(); tail_part()
    if fine:
        # Cables from the handlebar go along the lower bow to the drum.
        tube('Rear cable', [(.020, .70, axis(.70)-.03), (.020, .55, .53), (.021, .39, .41), (.024, .262, .22), (.030, .285, .05), (.044, .300, REAR+.14)], .0026, 'cable', 5, 3)


def tandem_frame():
    """Two riders in a row. The crank in front turns the one behind through a chain on the left, and only
    that one drives the wheel, on the right. The second handlebar is held by the post of the front saddle."""
    y, z = BB
    front_part(); seat_part()
    with at(0, 0, -GAP): seat_part(); tail_part()
    # The boom between the brackets, a low bow for the second rider to step over and a strut below it.
    tube('Boom', [(0, y-.002, z-.018), (0, y-.002, z-GAP+.018)], .0205, 'paint', 14, 6)
    a, b = seat(.50), seat(.47)-GAP
    tube('Long bow', [(0, .50, a), (0, .455, a-.20), (0, .415, (a+b)/2), (0, .425, b+.22), (0, .47, b)], .0145, 'paint', 12, 6, 6)
    tube('Strut', [(0, .43, a-.36), (0, y+.012, z-GAP+.03)], .0115, 'paint', 10, 5)
    # The front bracket sits off centre in a wider shell, to tighten the chain; two bolts hold it.
    turned('Eccentric', [(.022, -.034), (.031, -.034), (.031, .034), (.022, .034)], 'paint', 0, y-.004, z, 20, 8)
    if fine:
        for s in (-1, 1): tube('Eccentric bolt', [(s*.018, y-.040, z-.006), (s*.018, y-.030, z-.006)], .0052, 'steel', 6)
    chain(.047, (y, z-GAP, .0815))
    # The second handlebar
    h = .628
    tube('Bar collar', [(0, h-.016, seat(h-.016)), (0, h+.016, seat(h+.016))], .0205, 'bright', 14, 6)
    tube('Bar neck', [(0, h, seat(h)-.012), (0, h+.012, -.13), (0, .705, -.265), (0, .86, -.330), (0, .932, -.352)], .0140, 'bright', 12, 5, 5)
    turned('Bar clamp', [(.012, -.022), (.0185, -.022), (.0185, .022), (.012, .022)], 'bright', 0, .938, -.354, 14, 6)
    for s in (-1, 1):
        tube('Second bar', [(0, .938, -.354), (s*.055, .938, -.354), (s*.140, .958, -.350), (s*.228, .983, -.400), (s*.262, .987, -.520), (s*.2685, .982, -.700), (s*.2690, .977, -.840)], .0111, 'bright', 9, 5, 4)
        tube('Grip', [(s*.2688, .981, -.735), (s*.2690, .977, -.846)], .0165, 'grip', 12, 6)
        if fine:
            for i in range(5): tube('Grip ring', [(s*.2689, .9808-i*.0007, -.746-i*.021), (s*.2689, .9808-i*.0007, -.750-i*.021)], .0178, 'grip', 12)
            tube('Grip end', [(s*.2690, .977, -.846), (s*.2690, .977, -.851)], .0178, 'bright', 12)
    if fine:
        tube('Rear cable', [(.020, .70, axis(.70)-.03), (.020, .55, .53), (.021, .39, .41), (.024, .256, .22), (.024, .254, -.40), (.024, .262, .16-GAP), (.030, .285, .05-GAP), (.044, .300, REAR+.14-GAP)], .0026, 'cable', 5, 3)


def saddle(z):
    """Broad leather with a dip in the middle and two coils at the back."""
    m = q(10, 6); v, f = [], []
    # length from the nose (+) to the back (-), half width, height of the ridge
    keys = [(.183, .002, -.030), (.180, .010, -.020), (.170, .017, -.011), (.150, .022, -.004), (.090, .030, -.002), (.030, .052, -.006), (-.025, .088, -.004), (-.070, .104, .004), (-.095, .092, .004), (-.108, .050, -.006)]
    curve = spline(keys, q(3, 1), False)
    for l, w, h in curve:
        for j in range(m+1):
            u = -1+2*j/m; e = abs(u)
            v.append((u*w, SEAT+h-.006*(1-e**2)*(1 if l < .06 else .3)-.036*e**5, z+.035+l))
    k = m+1; rows = len(curve); L = len(v)
    v += [(a*.93, b-.010, c*1+0) for a, b, c in v]
    for i in range(rows-1):
        for j in range(m): a = i*k+j; f += [(a, a+1, a+k+1, a+k), (L+a, L+a+k, L+a+k+1, L+a+1)]
        for j in (0, m): a = i*k+j; f.append((a, a+k, L+a+k, L+a))
    for i in (0, rows-1):
        for j in range(m): a = i*k+j; f.append((a, L+a, L+a+1, a+1))
    mesh('Saddle', v, f, 'leather', 1.2)
    y = SEAT-.062
    if fine:
        for s in (-1, 1):
            pipe('Saddle seam', [(s*w*.80, SEAT+h-.0005-.006*(1-.64)*(1 if l < .06 else .3)-.036*.8**5+.0012, z+.035+l) for l, w, h in curve[2:-2]], .0013, 'stitch', n=4)
            coil = [(s*.062+.0165*cos(t), y+.004+.040*t/(tau*4), z-.045+.0165*sin(t)) for t in (tau*4*i/30 for i in range(31))]; pipe('Saddle spring', coil, .0030, 'bright', n=5)
        for t in (-.050, .050): rbox('Saddle rivet', t, SEAT-.012, z-.068, .012, .004, .012, 'brass', .0015, 1)
    else:
        for s in (-1, 1): tube('Saddle spring', [(s*.062, y, z-.045), (s*.062, y+.046, z-.045)], .014, 'steel', 6, 4)
    for s in (-1, 1): tube('Saddle rail', [(s*.062, y, z-.045), (s*.024, y+.002, z), (s*.018, y+.014, z+.09), (s*.008, y+.042, z+.175)], .0040, 'bright', 6, 3)
    rbox('Saddle clamp', 0, y+.004, z, .058, .026, .034, 'steel', q(.005, 0), 1)


def carrier():
    y = .715
    for s in (-1, 1):
        tube('Carrier side', [(s*.030, y, -.005), (s*.062, y, -.05), (s*.066, y, -.20), (s*.066, y, -.40), (s*.040, y+.004, -.452), (0, y+.006, -.46)], .0050, 'steel', 6, 4, 3)
        tube('Carrier leg', [(s*.064, y-.004, -.33), (s*.060, .52, -.285), (s*.062, AXLE+.01, REAR)], .0045, 'steel', 6, 3)
        tube('Carrier brace', [(s*.030, y, -.005), (s*.017, .665, .030)], .0045, 'steel', 6, 3)
    for z in (-.09, -.17, -.25, -.33, -.40): tube('Carrier bar', [(-.066, y, z), (.066, y, z)], .0036, 'steel', 6, 3)
    tube('Carrier middle', [(0, y+.001, -.07), (0, y+.001, -.44)], .0036, 'steel', 6, 3)
    if fine:
        # The clip that holds a parcel
        pipe('Clip', [(-.043, y+.008, -.075), (-.043, y+.012, -.30), (-.034, y+.014, -.325), (.034, y+.014, -.325), (.043, y+.012, -.30), (.043, y+.008, -.075)], .0034, 'bright', n=6)
        for s in (-1, 1): pipe('Clip spring', [(s*(.044+.0011*t), y+.007+.008*sin(t), -.075+.008*cos(t)) for t in (tau*3*i/24 for i in range(25))], .0020, 'bright', n=4)


def guard():
    """The slim cover over the upper run of the chain, with a line of brass."""
    y, z = BB
    up = [(z+.112, y+.004), (z+.103, y+.050), (z+.070, y+.092), (z+.018, y+.112), (z-.06, y+.118), (-.12, AXLE+.072), (REAR+.015, AXLE+.062), (REAR-.045, AXLE+.040)]
    low = [(REAR-.050, AXLE+.018), (REAR+.02, AXLE+.034), (-.12, AXLE+.040), (z-.06, y+.080), (z+.01, y+.078), (z+.052, y+.060), (z+.078, y+.030), (z+.086, y+.002)]
    flat('Chain guard', [spline(up, q(4, 1), False)+spline(low, q(4, 1), False)], .016, 'paint', -.060, .005)
    if fine:
        pipe('Guard line', [(-.0688, b, a) for a, b in spline([(z+.094, y+.028), (z+.062, y+.078), (z+.012, y+.096), (z-.06, y+.100), (-.12, AXLE+.057), (REAR+.0, AXLE+.046)], 4, False)], .0014, 'brass', n=4)


def stand():
    """The two-legged stand, hinged at the rear axle: that is its origin. It folds back while riding."""
    with at():
        for s in (-1, 1): tube('Stand leg', [(s*.064, .004, .0), (s*.084, -.16, -.035), (s*.105, -.318, -.062)], .0072, 'steel', 8, 4)
        tube('Stand foot', [(-.150, -.324, -.063), (.150, -.324, -.063)], .0072, 'steel', 8, 4)
        for s in (-1, 1): tube('Stand rubber', [(s*.150, -.324, -.063), (s*.128, -.324, -.063)], .0090, 'rubber', 8, 4)


def steer_part():
    """Everything that turns with the handlebar."""
    crown = .60
    tube('Steerer', [(0, crown+.02, axis(crown+.02)), (0, .955, axis(.955))], .0128, 'bright', 12, 5)
    rbox('Fork crown', 0, crown+.020, axis(crown+.020), .098, .026, .040, 'paint', q(.009, 0), 2)
    for s in (-1, 1):
        tube('Fork blade', [(s*.041, crown+.016, axis(crown+.016)), (s*.046, .49, axis(.49)+.002), (s*.050, .40, axis(.40)+.022), (s*.053, AXLE, FRONT)], (.0125, .0075), 'paint', 10, 5, 6)
        turned('Front nut', [(0, -.010), (.010, -.010), (.010, .008), (0, .008)], 'steel', s*.063, AXLE, FRONT, 6, 6)
        tube('Front stay', [(s*.060, AXLE, FRONT), (s*.029, AXLE+.337*cos(-1.55), FRONT+.337*sin(-1.55))], .0024, 'steel', 5, 3)
    fender(FRONT, -1.92, .62)
    # Stem and the swept-back bar
    top = .985; zt = axis(.955)
    tube('Stem', [(0, .925, axis(.925)), (0, .965, axis(.965)), (0, top, zt+.012), (0, top+.004, zt+.055)], .0135, 'bright', 12, 5)
    turned('Bar clamp', [(.014, -.022), (.0185, -.022), (.0185, .022), (.014, .022)], 'bright', 0, top+.004, zt+.062, 14, 6)
    for s in (-1, 1):
        tube('Handlebar', [(0, top+.004, zt+.062), (s*.055, top+.004, zt+.062), (s*.135, top+.022, zt+.070), (s*.225, top+.045, zt+.030), (s*.262, top+.046, zt-.055), (s*.270, top+.040, zt-.185)], .0111, 'bright', 9, 5, 4)
        tube('Grip', [(s*.2665, top+.0425, zt-.095), (s*.2705, top+.0395, zt-.196)], .0165, 'grip', 12, 6)
        if fine:
            for i in range(5): tube('Grip ring', [(s*(.267+i*.0008), top+.0425-i*.0006, zt-.104-i*.020), (s*(.267+i*.0008), top+.0425-i*.0006, zt-.108-i*.020)], .0178, 'grip', 12)
            tube('Grip end', [(s*.2705, top+.0395, zt-.196), (s*.2707, top+.0393, zt-.201)], .0178, 'bright', 12)
            # Brake lever with its bracket and cable
            rbox('Lever bracket', s*.258, top+.036, zt-.040, .026, .022, .024, 'steel', .005, 1)
            tube('Brake lever', [(s*.256, top+.026, zt-.030), (s*.250, top+.008, zt-.070), (s*.262, top+.000, zt-.130), (s*.268, top+.006, zt-.170)], (.0062, .0045), 'bright', 7)
        pts = [(s*.250, top+.036, zt-.026), (s*.200, top+.095, zt+.105), (s*.090, top+.070, zt+.120)]
        tube('Cable', pts+([(-.030, .84, axis(.84)+.045), (-.012, .655, axis(.655)+.045)] if s < 0 else [(.035, .85, axis(.85)+.040), (.022, .72, axis(.72)-.028)]), .0026, 'cable', 5, 3, 5)
    if fine:
        # Caliper of the front brake
        for s in (-1, 1): tube('Caliper', [(0, crown+.052, axis(crown)+.040), (s*.030, crown+.040, axis(crown)+.044), (s*.034, crown+.004, axis(crown)+.050)], .0048, 'steel', 6); rbox('Brake shoe', s*.022, crown+.020, axis(crown)+.056, .010, .012, .036, 'rubber', .002, 1)
        bell(top, zt)
    basket(zt)
    lamp()


def bell(top, z):
    """A chrome dome with its thumb lever, next to the left grip."""
    with at(.232, top+.062, z+.006, -.12, 0, .10):
        lathe('Bell base', [(.0, -.012), (.013, -.012), (.013, .0), (.021, .002), (.021, .006), (0, .006)], 'dark', 16)
        lathe('Bell', [(.0255, .006), (.0262, .009), (.0245, .018), (.0185, .0265), (.010, .0305), (.003, .0315), (0, .0335)], 'bright', 24, angle=1.2)
        tube('Bell lever', [(.018, .002, -.012), (.032, .002, -.028), (.034, .004, -.040)], (.0032, .0052), 'bright', 7)


def basket(zt):
    """Steel wire, wider at the top: 37 by 30 by 22.5 cm."""
    y0, y1, z = .752, .977, .800
    size = lambda t: (.290+.080*t, .232+.068*t)
    def ring(t, r, mat='steel', n=4, m=3):
        w, d = size(t); pts = rounded(w, d, .045, 0, 0, q(4, 1)); pipe('Basket ring', [(a, y0+(y1-y0)*t, z+b) for a, b in pts], r, mat, True, q(n, m))
    ring(1, .0042, 'bright', 7, 4); ring(0, .0034, 'steel', 5, 3)
    for t in q((.18, .36, .54, .72, .88), (.5,)): ring(t, .0017 if fine else .003)
    wires = []
    k = q(1, 3)
    for i in range(0, 13, k): wires += [('x', -.5+i/12)]
    for i in range(1, 10, k): wires += [('z', -.5+i/10)]
    for kind, u in wires:
        for s in (-1, 1):
            pts = []
            for t in (0, 1):
                w, d = size(t); lim = .045
                if kind == 'x': a, b = u*(w-.050), s*d/2
                else: a, b = s*w/2, u*(d-.050)
                pts.append((a, y0+(y1-y0)*t, z+b))
            pipe('Basket wire', pts, q(.0015, .0026), 'steel', n=q(4, 3), caps=False)
    w, d = size(0)
    for i in range(q(9, 4)): a = -.5+(i+.5)/q(9, 4); pipe('Basket floor', [(a*w, y0, z-d/2), (a*w, y0, z+d/2)], q(.0016, .0028), 'steel', n=q(4, 3), caps=False)
    for i in range(q(7, 2)): b = -.5+(i+.5)/q(7, 2); pipe('Basket floor', [(-w/2, y0, z+b*d), (w/2, y0, z+b*d)], q(.0016, .0028), 'steel', n=q(4, 3), caps=False)
    for s in (-1, 1): tube('Basket stay', [(s*.100, y0, z+.030), (s*.082, .58, FRONT-.01), (s*.061, AXLE+.006, FRONT)], .0038, 'steel', 6, 3)
    tube('Basket holder', [(0, .905, axis(.905)), (0, .905, z-.130)], .0070, 'steel', 7, 4)
    if fine:
        rbox('Basket plate', 0, .905, z-.137, .070, .040, .004, 'plastic', .0015, 1)
        rbox('Name plate', 0, .872, z+.1415, .092, .046, .003, 'board', .0012, 1)


def lamp():
    """The round lamp below the basket."""
    with at(0, .690, FRONT-.055, half-.10):
        lathe('Lamp shell', [(0, -.040), (.012, -.036), (.024, -.018), (.0285, .006), (.0285, .016), (.026, .018)], 'bright', q(20, 8), cap=False)
        lathe('Lamp glass', [(.026, .015), (.020, .021), (.010, .024), (0, .025)], 'lamp', q(20, 8), cap=False)
    tube('Lamp arm', [(0, .690, FRONT-.095), (0, .645, axis(.645)+.030)], .0055, 'steel', 6, 3)


# --- What moves on its own while somebody rides. The game puts the parts together,
# also for the bicycles that stand in the racks.
def part(name, make, *more):
    begin(name)
    with at(s=S): make(*more)
    pack(name)
def spindle():
    with at(0, -BB[0], -BB[1]): crank(0, False)
def whole():
    """One simple bicycle in one piece, for the ones far away."""
    global fine
    fine = False
    frame_part(); wheel(REAR, AXLE, .2); crank(.5); steer_part(); wheel(FRONT, AXLE, .5)
    fine = True

def long_whole():
    global fine
    fine = False
    tandem_frame(); wheel(REAR-GAP, AXLE, .2); steer_part(); wheel(FRONT, AXLE, .5); crank(.5, True, (.047,))
    with at(0, 0, -GAP): crank(.5)
    fine = True
def long_spindle(rings):
    with at(0, -BB[0], -BB[1]): crank(0, False, rings)


part('bike-frame', frame_part)
part('bike-steer', steer_part)
part('bike-wheel', wheel, 0, 0)
part('bike-crank', spindle)
part('bike-pedal', pedal, 1)
part('bike-stand', stand)
part('bike-low', whole)
part('tandem-frame', tandem_frame)
part('tandem-front', long_spindle, (.047,))
part('tandem-back', long_spindle, (-.047, .047))
part('tandem-low', long_whole)
# --- The rack: two rails with a hoop for each front wheel, and a post with the board.
# Bicycles stand every .60 m of the town along x with their front wheels at z = 0.
begin('bike-rack')
PITCH, COUNT = .60/S, 5
frame.append(frame[-1]@Matrix.Scale(S, 4))
w = PITCH*COUNT
for z in (-.13, .15): pipe('Rail', [(-w/2-.05, .030, z), (w/2+.05, .030, z)], .020, 'zinc', n=10)
for x in (-w/2-.02, 0, w/2+.02):
    pipe('Tie', [(x, .030, -.13), (x, .030, .15)], .016, 'zinc', n=8)
    for z in (-.13, .15): rbox('Foot', x, .006, z, .11, .012, .10, 'zinc', .003, 1); lathe('Anchor', [(0, .012), (.012, .012), (.012, .020), (0, .022)], 'dull', 6, x+.035, 0, z)
for i in range(COUNT):
    x = -w/2+PITCH*(i+.5)
    for s in (-1, 1):
        pipe('Hoop', spline([(x+s*.034, .030, -.13), (x+s*.034, .20, -.115), (x+s*.034, .37, -.045), (x+s*.034, .405, .03), (x+s*.034, .33, .10), (x+s*.034, .18, .14), (x+s*.034, .030, .15)], 2, False), .0095, 'zinc', n=6)
    pipe('Hoop tie', [(x-.034, .395, -.005), (x-.034, .425, .005), (x+.034, .425, .005), (x+.034, .395, -.005)], .0075, 'zinc', n=6)
# The post stands at the end of the row. Its board looks to the side from which one takes a bicycle.
frame.append(frame[-1]@Matrix.Translation((w/2+.30, 0, 0))@Matrix.Rotation(pi, 4, 'Y')); px = 0
lathe('Post foot', [(0, 0), (.13, 0), (.13, .012), (.07, .026), (.05, .06), (0, .06)], 'post', 20, px, 0, 0)
pipe('Post', [(px, .03, 0), (px, 2.12, 0)], .032, 'post', n=14)
lathe('Post cap', [(.034, 2.10), (.040, 2.115), (.036, 2.15), (0, 2.17)], 'post', 14, px, 0, 0)
rbox('Board back', px, 1.66, .045, .50, .72, .030, 'post', .012, 2)
rbox('Board', px, 1.66, .0625, .46, .68, .006, 'board', .003, 1)
rbox('Board head', px, 1.87, .067, .46, .26, .004, 'boardblue', .001, 1)
# A little lamp bends over the board and the first bicycles.
pipe('Lamp neck', spline([(px, 2.10, 0), (px, 2.32, .02), (px, 2.42, .14), (px, 2.38, .27)], 5, False), .014, 'post', n=8)
with at(px, 2.36, .28, .25):
    lathe('Lamp shade', [(.024, .045), (.040, .04), (.120, -.030), (.124, -.040), (.112, -.036), (.030, .025)], 'post', 20, cap=False); lathe('Lamp glass', [(.080, -.022), (.055, -.045), (0, -.054)], 'lamp', 16, cap=False)
frame.pop()
frame.pop()
pack('bike-rack')

# The drawing on the board: a bicycle from the side.
begin('bike-icon')
for z in (-.105, .105): plate('Icon wheel', [oval(z, 0, .066, n=24), oval(z, 0, .050, n=24)], .004, 'board', 0)
for a, b in (((-.105, 0), (-.045, .095)), ((-.045, .095), (.065, .095)), ((-.105, 0), (-.012, 0)), ((-.012, 0), (-.055, .125)), ((-.012, 0), (.072, .095)), ((.105, 0), (.058, .135)), ((-.082, .127), (-.028, .127)), ((.058, .135), (.022, .138))): pipe('Icon tube', [(a[0], a[1], .002), (b[0], b[1], .002)], .0062, 'board', n=6)
pack('bike-icon')
save('bicycle')
