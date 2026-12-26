"""The fittings of 天文堂: the star projector (its stand, and the two balls that turn in it), the
refractor (its tripod, and the tube that turns to a star), the reclining chair, the table of the
star chart and the celestial globe. x right, y up, z to the entrance; the floor at y=0, and the
parts that turn round their own middle. The room is src/star-room.js. Run:
blender -b --factory-startup --python tools/blender/starroom.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'hull': ('27304f',.35,.34,0), 'hulldark': ('171c30',.3,.42,0), 'iron': ('23232e',.5,.5,0), 'steel': ('c3c9d2',1,.27,0), 'brass': ('d9a34a',1,.3,0),
    'lens': ('ffe9b4',0,.2,1), 'glass': ('16264e',.1,.08,0), 'enamel': ('f3ead6',0,.3,0), 'walnut': ('5a2f22',0,.42,0), 'oak': ('9d5432',0,.48,0),
    'plush': ('2f3f86',0,.82,0), 'plushdark': ('232f66',0,.86,0), 'night': ('152a62',.1,.4,0), 'star': ('ffe9b0',0,.3,.35), 'felt': ('1b2550',0,.8,0), 'rubber': ('17161c',0,.6,0),
})


def save(name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in group.objects: o.select_set(True)
    print('TRIS', name, sum(len(p.vertices)-2 for o in group.objects for p in o.data.polygons))
    bpy.ops.export_scene.gltf(filepath=str(assets/(name+'.glb')), export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_texcoords=False)


def along(name, ring, mat, n=20, x=0, y=0, z=0, **more):
    """A turned part whose axis runs along +z: (radius, z) pairs."""
    with at(x,y,z, half,0,0): return lathe(name, ring, mat, n, **more)


# ---- the stand of the projector: a round step, a drum with a control panel, two arms.
begin('Projector stand')
lathe('Step', [(0,0),(.86,0),(.88,.03),(.88,.10),(.84,.13),(0,.13)], 'walnut', 36)
lathe('Step ring', [(.885,.05),(.905,.065),(.885,.08)], 'brass', 36, cap=False)
lathe('Drum', [(.60,.13),(.62,.16),(.58,.20),(.55,.40),(.60,.44),(.60,.49),(.52,.52),(0,.52)], 'hull', 32)
lathe('Drum ring', [(.605,.445),(.625,.465),(.605,.485)], 'brass', 32, cap=False)
for i in range(10):
    a = tau*i/10
    with at(.575*sin(a),.30,.575*cos(a), 0,a,0): rbox('Panel', 0,0,-.012, .20,.13,.03, 'hulldark', .008, 1)
for s in (-1,1):
    profile('Arm', [(-.20,.50),(.20,.50),(.085,1.44),(.10,1.55),(.055,1.63),(-.055,1.63),(-.10,1.55),(-.085,1.44)], s*.60-.045, s*.60+.045, 'hull', .014, 2)
    rbox('Arm inlay', s*.648,1.0,0, .012,.62,.08, 'brass', .004, 1)
    with at(s*.60,1.55,0, 0,half,0):
        along('Bearing', [(0,-.10),(.075,-.10),(.092,-.08),(.092,.08),(.075,.10),(0,.10)], 'brass', 20)
        for j in range(6): ball('Bolt', .056*cos(j*tau/6),.056*sin(j*tau/6),s*.10, .010, 'iron', seg=6, rings=4)
# The console to the front: buttons and a dial.
with at(0,.60,.50, .55,0,0):
    rbox('Console', 0,0,0, .46,.05,.24, 'hulldark', .014, 2)
    rbox('Console rim', 0,-.022,0, .49,.022,.27, 'brass', .006, 1)
    for i in range(5): lathe('Key', [(0,.02),(.018,.02),(.018,.036),(.012,.042),(0,.042)], ('lens','ruby','lens','blue','lens')[i], 10, x=-.15+i*.075, z=.055)
    lathe('Dial', [(0,.02),(.045,.02),(.045,.045),(.036,.055),(0,.055)], 'brass', 16, x=-.12, z=-.045)
    rbox('Scale', .07,.026,-.045, .19,.012,.06, 'lens', .003, 1)
rbox('Console neck', 0,.50,.40, .16,.16,.14, 'hull', .02, 1)
save('star-stand')

# ---- the part that turns: a ball of stars at each end, the cage with the planets between them.
begin('Projector')
for s in (-1,1):
    with at(0,0,s*.76, 0,0 if s>0 else pi,0):
        ball('Star ball', 0,0,0, .345, 'hull', seg=26, rings=14)
        along('Belt', [(.340,-.028),(.362,-.018),(.362,.018),(.340,.028)], 'brass', 30, cap=False)
        along('Cap', [(.12,.318),(.125,.338),(.09,.352),(0,.356)], 'brass', 20, cap=False)
        # Lenses over the ball, as evenly as the seeds of a sunflower.
        n = 34
        for i in range(n):
            z = 1-2*(i+.5)/n; r = sqrt(1-z*z); a = i*2.39996
            if z < -.62 or z > .93 or abs(z) < .10: continue
            u = Vector((r*cos(a), r*sin(a), z)); turn = u.to_track_quat('Y','Z').to_matrix().to_4x4()
            frame.append(frame[-1]@Matrix.Translation(u*.338)@turn)
            lathe('Socket', [(.036,-.004),(.036,.020),(.025,.022)], 'steel', 7, cap=False)
            lathe('Lens', [(.026,.018),(0,.027)], 'lens', 7, cap=False)
            frame.pop()
        along('Neck', [(.20,-.27),(.235,-.31),(.235,-.36),(.17,-.40),(.17,-.44)], 'hulldark', 24, cap=False)
        along('Collar', [(.232,-.318),(.25,-.335),(.232,-.352)], 'brass', 24, cap=False)
        for i in range(8):
            a = tau*(i+.5)/8
            with at(.27*cos(a),.27*sin(a),-.36, 0,0,a-half):
                with at(0,0,0, -.45,0,0):
                    lathe('Bright star', [(0,-.03),(.028,-.03),(.028,.07),(.034,.075),(.034,.095),(.024,.095)], 'steel', 7, cap=False); lathe('Lens', [(.024,.09),(0,.094)], 'lens', 7, cap=False)
for z in (-.33,-.11,.11,.33): along('Disc', [(.10,z-.012),(.225,z-.012),(.235,z),(.225,z+.012),(.10,z+.012)], 'brass' if abs(z) > .2 else 'steel', 24, cap=False)
for i in range(8):
    a = tau*i/8
    pipe('Bar', [(.205*cos(a),.205*sin(a),-.34),(.205*cos(a),.205*sin(a),.34)], .011, 'steel', n=6)
along('Axle', [(.052,-.42),(.052,.42)], 'iron', 12)
for i,(a,z) in enumerate([(.4,-.22),(1.7,-.22),(3.0,-.22),(4.3,-.22),(5.5,-.22),(.9,.22),(2.2,.22),(3.5,.22),(4.8,.22),(6.0,.22)]):
    with at(.10*cos(a),.10*sin(a),z, 0,0,a-half):
        lathe('Planet', [(.034,0),(.034,.10),(.041,.105),(.041,.145),(.030,.145)], 'hulldark' if i%2 else 'brass', 9, cap=False); lathe('Lens', [(.030,.138),(0,.146)], 'lens', 9, cap=False)
for s in (-1,1):
    with at(0,0,0, 0,s*half,0): along('Trunnion', [(.10,.19),(.10,.24),(.06,.28),(.05,.52)], 'steel', 16)
along('Waist', [(.225,-.055),(.245,-.045),(.245,.045),(.225,.055)], 'hull', 24, cap=False)
save('star-balls')

# ---- the telescope. Three wooden legs with a tray, and the head it turns on.
begin('Tripod')
for i in range(3):
    a = tau*i/3+pi/3
    for s in (-1,1):
        u, w = (.11*sin(a)+s*.045*cos(a), .11*cos(a)-s*.045*sin(a)), (.60*sin(a)+s*.020*cos(a), .60*cos(a)-s*.020*sin(a))
        pipe('Leg', [(u[0],1.16,u[1]),(w[0],.10,w[1])], [.026,.020], 'oak', n=6)
    pipe('Shoe', [(.592*sin(a),.13,.592*cos(a)),(.622*sin(a),.0,.622*cos(a))], [.042,.018], 'brass', n=8)
    pipe('Brace', [(.05*sin(a),.60,.05*cos(a)),(.36*sin(a),.62,.36*cos(a))], .010, 'brass', n=6)
    with at(.12*sin(a),1.15,.12*cos(a), 0,a,0): rbox('Hinge', 0,0,0, .13,.09,.07, 'brass', .012, 1)
lathe('Tray', [(0,.615),(.20,.615),(.215,.63),(.215,.65),(.20,.64),(0,.64)], 'walnut', 24)
for i,h in enumerate((.09,.07,.08)): lathe('Eyepiece', [(0,0),(.026,0),(.026,h*.6),(.034,h*.65),(.034,h),(0,h)], ('rubber','brass','rubber')[i], 12, x=.10*sin(i*2.1), y=.64, z=.10*cos(i*2.1))
lathe('Head', [(0,1.12),(.15,1.12),(.16,1.15),(.16,1.19),(.10,1.22),(.075,1.27),(.075,1.36),(.095,1.38),(.095,1.41),(0,1.41)], 'brass', 24)
lathe('Circle', [(.13,1.195),(.185,1.20),(.185,1.215),(.13,1.22)], 'steel', 28, cap=False)
save('star-tripod')

# The tube looks along +z; its middle is where it turns.
begin('Tube')
along('Yoke', [(0,-.09),(.07,-.09),(.085,-.07),(.085,.07),(.07,.09),(0,.09)], 'brass', 18)
with at(0,0,0, 0,half,0):
    along('Cross', [(.045,-.36),(.045,.12)], 'steel', 14)
    along('Weight', [(0,-.50),(.10,-.50),(.115,-.48),(.115,-.36),(.10,-.34),(0,-.34)], 'iron', 20)
    along('Weight ring', [(.114,-.43),(.122,-.42),(.114,-.41)], 'brass', 20, cap=False)
X0 = .235
rbox('Saddle', .13,0,0, .06,.13,.46, 'iron', .012, 1)
T0 = dict(x=X0)
along('Barrel', [(.118,-.62),(.118,.72)], 'enamel', 26, cap=False, **T0)
along('Dew shield', [(.120,.68),(.150,.70),(.155,.72),(.155,1.06),(.148,1.07),(.138,1.06),(.136,.80)], 'enamel', 26, cap=False, **T0)
along('Front ring', [(.155,.99),(.163,1.0),(.163,1.05),(.152,1.07)], 'brass', 26, cap=False, **T0)
along('Objective', [(.138,.80),(.09,.83),(0,.845)], 'glass', 24, cap=False, **T0)
for z in (-.22,.22,-.55,.60): along('Band', [(.118,z-.032),(.129,z-.026),(.129,z+.026),(.118,z+.032)], 'brass', 26, cap=False, **T0)
along('Back', [(.119,-.60),(.119,-.65),(.072,-.72),(.066,-.74),(.066,-.86),(.072,-.87),(.072,-.90),(.046,-.91),(.046,-1.0)], 'brass', 24, cap=False, **T0)
for s in (-1,1):
    with at(X0+s*.085,-.05,-.80, 0,s*half,0): along('Focus knob', [(0,-.03),(.012,-.03),(.012,.012),(.036,.012),(.040,.02),(.040,.045),(.034,.052),(0,.052)], 'rubber' if s < 0 else 'brass', 14)
# The mirror that turns the light upwards, and the eyepiece.
rbox('Mirror box', X0,.012,-1.03, .10,.12,.11, 'iron', .02, 2)
with at(X0,.06,-1.045, -.35,0,0): lathe('Eyepiece', [(.034,0),(.034,.07),(.044,.075),(.044,.13),(.036,.15),(.030,.14)], 'rubber', 16, cap=False); lathe('Eye lens', [(.031,.135),(0,.139)], 'glass', 14, cap=False)
with at(X0-.10,.165,-.38):
    along('Finder', [(.026,-.24),(.030,-.22),(.024,-.20),(.024,.16),(.036,.18),(.036,.30),(.031,.30),(.030,.26)], 'hull', 14, cap=False); along('Finder lens', [(.031,.27),(0,.275)], 'glass', 12, cap=False)
    for z in (-.12,.12): pipe('Finder foot', [(0,-.02,z),(.05,-.075,z)], .010, 'brass', n=6)
save('star-tube')

# ---- a chair that leans back. It looks towards -z, as the seats of the cinema do.
begin('Chair')
lathe('Foot', [(0,0),(.27,0),(.28,.02),(.26,.04),(.07,.07),(.055,.10),(.055,.26),(.10,.29),(0,.29)], 'iron', 16)
lathe('Foot ring', [(.27,.03),(.285,.022),(.28,.012)], 'brass', 16, cap=False)
rbox('Pan', 0,.315,-.03, .58,.05,.52, 'walnut', .012, 1)
rbox('Cushion', 0,.385,-.05, .60,.12,.56, 'plush', .05, 2)
with at(0,.38,.20, .72,0,0):
    rbox('Back shell', 0,.40,.072, .54,.80,.04, 'walnut', .014, 1)
    rbox('Back', 0,.36,.0, .60,.72,.12, 'plush', .05, 2)
    rbox('Pillow', 0,.80,-.012, .46,.19,.13, 'plushdark', .055, 2)
    for y in (.20,.42): rbox('Seam', 0,y,-.060, .50,.010,.010, 'plushdark', 0)
for s in (-1,1):
    pipe('Arm', spline([(s*.33,.34,-.22),(s*.345,.52,-.24),(s*.345,.585,-.10),(s*.345,.60,.16),(s*.335,.52,.28)],2,False), .020, 'brass', n=6)
    rbox('Arm pad', s*.345,.612,.02, .075,.035,.34, 'walnut', .014, 2)
save('star-chair')

# ---- the table of the star chart. The sky itself is drawn on it by the page.
begin('Chart table')
lathe('Foot', [(0,0),(.36,0),(.38,.02),(.36,.05),(.16,.09),(.09,.14),(.075,.30),(.11,.36),(.075,.42),(.085,.60),(.14,.66),(0,.66)], 'walnut', 28)
for y,r in ((.36,.112),(.055,.355)): lathe('Foot ring', [(r,y-.012),(r+.014,y),(r,y+.012)], 'brass', 28, cap=False)
with at(0,.80,0, .34,0,0):
    lathe('Top', [(0,-.10),(.45,-.10),(.70,-.05),(.755,-.03),(.755,.02),(.72,.045),(.68,.03),(.675,.012),(0,.012)], 'walnut', 44)
    lathe('Rim', [(.756,-.018),(.775,-.004),(.756,.010)], 'brass', 44, cap=False)
    lathe('Scale', [(.612,.013),(.612,.026),(.672,.026),(.672,.013)], 'brass', 44, cap=False)
    for i in range(24):
        a = tau*i/24
        with at(.642*sin(a),.027,.642*cos(a), 0,a,0): rbox('Mark', 0,.001,0, .010 if i%6 else .022,.004,.042, 'hulldark', 0)
    for a in (.6,2.5): ball('Grip', .735*sin(a),.055,.735*cos(a), .024, 'brass', seg=10, rings=6)
    pipe('Lamp arm', spline([(-.50,.03,-.53),(-.50,.30,-.56),(-.36,.46,-.42),(-.24,.44,-.28)],4,False), .012, 'brass', n=7)
    with at(-.22,.43,-.26, .5,.7,0): lathe('Lamp shade', [(.012,.03),(.035,.02),(.085,-.055),(.080,-.055),(.03,.008)], 'brass', 16, cap=False); ball('Lamp', 0,-.03,0, .026, 'lens', seg=8, rings=6)
save('star-table')

# ---- a globe of the sky in a turned stand.
begin('Globe')
lathe('Foot', [(0,0),(.30,0),(.32,.02),(.30,.05),(.10,.10),(.06,.16),(.055,.34),(.09,.39),(.055,.44),(.06,.58),(.10,.62),(0,.62)], 'walnut', 18)
lathe('Foot ring', [(.088,.378),(.104,.39),(.088,.402)], 'brass', 20, cap=False)
C0 = 1.14
for i in range(4):
    a = tau*(i+.5)/4
    pipe('Rib', spline([(.05*sin(a),.60,.05*cos(a)),(.34*sin(a),.72,.34*cos(a)),(.53*sin(a),.94,.53*cos(a)),(.555*sin(a),C0,.555*cos(a))],3,False), .017, 'oak', n=6)
lathe('Horizon', [(.485,C0-.022),(.60,C0-.022),(.615,C0-.008),(.615,C0+.012),(.60,C0+.022),(.485,C0+.022)], 'walnut', 32, cap=False)
lathe('Horizon scale', [(.50,C0+.0225),(.50,C0+.028),(.585,C0+.028),(.585,C0+.0225)], 'brass', 32, cap=False)
with at(0,C0,0, 0,0,.55):
    ball('Sky', 0,0,0, .43, 'night', seg=26, rings=16)
    ring = [(.462*sin(tau*i/36), .462*cos(tau*i/36), 0) for i in range(36)]
    pipe('Meridian', ring, .013, 'brass', True, 6)
    for y in (-1,1): lathe('Pole', [(0,.0),(.022,.0),(.018,.055),(0,.065)], 'brass', 10, y=.43 if y > 0 else -.495)
    lathe('Equator', [(.4305,-.006),(.434,0),(.4305,.006)], 'brass', 40, cap=False)
    with at(0,0,0, .409,0,0): lathe('Path of the Sun', [(.4305,-.004),(.433,0),(.4305,.004)], 'star', 40, cap=False)
    # The brighter constellations, where they are: right ascension, declination, size.
    figures = [
        [(88.8,7.4,3),(81.3,6.3,2),(83,-.3,2),(84,-1.2,2),(85.2,-1.9,2),(86.9,-9.7,2),(78.6,-8.2,3)], [(165.9,61.8,2),(165.5,56.4,2),(178.5,53.7,2),(183.9,57,1),(193.5,56,2),(201,55,2),(206.9,49.3,2)],
        [(2.3,59.1,2),(10.1,56.5,2),(14.2,60.7,2),(21.5,60.2,2),(28.6,63.7,1)], [(310.4,45.3,3),(305.6,40.3,2),(299,35.1,1),(292.7,28,1)], [(296.6,45.1,1),(305.6,40.3,1),(311.6,34,1)],
        [(241.4,-19.8,2),(240,-22.6,2),(247.4,-26.4,3),(249,-28.2,1),(252.5,-34.3,2),(253,-42.4,1),(264.3,-43,2),(265.6,-39,2),(263.4,-37.1,2)],
        [(152.1,12,3),(151.8,16.8,1),(155,19.8,2),(168.5,20.5,2),(177.3,14.6,2),(168.6,15.4,1),(152.1,12,1)], [(346.2,15.2,2),(345.9,28.1,2),(2.1,29.1,2),(3.3,15.2,2),(346.2,15.2,1)],
        [(69,16.5,3),(65,15.6,1),(60.2,12.5,1)], [(69,16.5,1),(81.6,28.6,2)], [(113.6,31.9,2),(116.3,28,3),(99.4,16.4,2)], [(279.2,38.8,3),(282.5,33.4,1),(284.7,32.7,1)], [(296.6,10.6,1),(297.7,8.9,3),(298.8,6.4,1)],
        [(213.9,19.2,3),(221.2,27.1,2),(218,38.3,1)], [(201.3,-11.2,3),(190.4,-1.4,2)], [(101.3,-16.7,3),(104.7,-29,2),(107.1,-26.4,2),(111,-29.3,2)], [(276,-34.4,2),(283.8,-26.3,2),(285.7,-29.9,2),(276,-34.4,1)],
    ]
    def on(ra, dec, r): return Vector((cos(dec*pi/180)*cos(ra*pi/180)*r, sin(dec*pi/180)*r, -cos(dec*pi/180)*sin(ra*pi/180)*r))
    for f in figures:
        for i,(ra,dec,m) in enumerate(f):
            p = on(ra,dec,.431)
            ball('Star', *p, (.006,.0085,.0115)[m-1], 'star', seg=5, rings=3)
            if i:
                q = on(f[i-1][0],f[i-1][1],.431); pipe('Line', [p, ((p+q)/2).normalized()*.4315, q], .0016, 'brass', n=3, caps=False)
save('star-globe')
begin('All')
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'star-room.blend'), compress=True)
