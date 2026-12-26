"""What holds the finds of the beach together: cords, hooks, lamp stands and rods of the eight small
things made at the bench of the harbour shop. The shells themselves are those of fishing.py and are
put on in the game, so a trim lies in the places given by `board` in src/crafts.js: one unit is a
hundred steps of that board, (100, 75) is the middle, and the front looks at +z. Also the bench with
its tools, and the straw hat for the tips of the pier piano. Run:
blender -b --factory-startup --python-exit-code 1 --python tools/blender/crafts.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'cord': ('c9a878',0,.85,0), 'corddk': ('8d6b45',0,.88,0), 'hemp': ('e6d3ac',0,.9,0), 'brassy': ('e7b85a',1,.3,0), 'silver': ('d5dbe2',1,.24,0),
    'plank': ('b07a48',0,.6,0), 'plankdk': ('7c4f2c',0,.66,0), 'planktop': ('c8935c',0,.52,0), 'walnutd': ('5a3823',0,.6,0),
    'paper': ('fbf3e2',0,.8,0), 'seaA': ('58b4c6',0,.6,0), 'seaB': ('2f86a6',0,.6,0), 'sandy': ('f0d9a6',0,.7,0), 'sunny': ('ffb35c',0,.6,.35), 'sky': ('ffd9b0',0,.7,0),
    'glowing': ('ffcf7a',0,.4,1), 'glowsoft': ('ffe4ae',0,.4,.55), 'matgreen': ('2f7d6c',0,.7,0), 'matline': ('8fd0bd',0,.7,0), 'jar': ('bfe3e6',0,.12,0), 'lid': ('d9803f',0,.5,0),
    'glue': ('f7f1e4',0,.4,0), 'gluecap': ('e2574c',0,.4,0), 'steelc': ('b9c2cc',1,.3,0), 'enamel': ('1f6f86',0,.28,0), 'enamelin': ('fff3d4',0,.5,.6), 'shellw': ('fff3e6',0,.4,0), 'shellp': ('ffb9ac',0,.45,0), 'glassg': ('6fcfa6',0,.12,0), 'glassb': ('4f9fe0',0,.12,0),
    'straw': ('e8c987',0,.85,0), 'strawdk': ('c79f58',0,.88,0), 'strawin': ('a9803f',0,.9,0), 'band': ('274b7d',0,.6,0), 'coinblue': ('6f9fd8',.2,.4,0), 'coinbrown': ('a8693a',.3,.4,0), 'coinpearl': ('fff0dc',0,.3,0),
})
P = lambda x, y: ((x-100)/100, (75-y)/100)
def rope(points, r=.012, mat='cord', closed=False, z=0, fine=6): pipe('Cord', spline([(*p, z) if len(p)==2 else p for p in points], fine, closed), r, mat, closed, 7)
def ring(x, y, r, w=.006, mat='brassy', z=0, n=14): pipe('Ring', [(x+r*cos(tau*i/n), y+r*sin(tau*i/n), z) for i in range(n)], w, mat, True, 6)

# --- bracelet: two strands through the shells, closed by a wooden button above.
begin('craft-bracelet')
low = [P(48,62), P(73,88), P(100,96), P(127,88), P(152,62)]
for k, w in ((0,.0), (1,.022)):
    rope([(-.36,.34+w,-.05), (-.52,.27,-.04), (-.60,.14,-.03)]+[(x, y+w-.01, -.05) for x,y in low]+[(.60,.14,-.03), (.52,.27,-.04), (.36,.34+w,-.05), (.16,.385+w,-.05), (-.16,.385+w,-.05)], .013, 'cord' if k else 'corddk', True)
for x,y in ((-.40,0),(-.13,-.20),(.13,-.20),(.40,0)): ball('Bead', x, y-.004, -.03, .030, 'brassy', seg=12, rings=8)
with at(0,.395,-.02,half): lathe('Button', [(0,-.012),(.058,-.012),(.066,0),(.058,.014),(.046,.010),(0,.010)], 'plankdk', 20)
rope([(-.03,.41,.0),(.0,.385,.012),(.03,.41,.0)], .008, 'hemp', False)
pack('craft-bracelet')

# --- earrings: hooks, jump rings, a pearl between.
begin('craft-earring')
for s in (-1,1):
    x = s*.34
    pipe('Hook', spline([(x,.30,0),(x+.002,.37,0),(x+.03,.46,-.02),(x+.085,.47,-.05),(x+.105,.38,-.07),(x+.100,.28,-.07)],6,False), .0085, 'brassy', n=7)
    ring(x,.292,.022); ring(x,.080,.020); ball('Pearl', x, .038, .02, .028, 'shellw', seg=14, rings=9); ring(x,-.010,.022); pipe('Link', [(x,-.03,.0),(x,-.10,.0)], .006, 'brassy', n=6)
pack('craft-earring')

# --- frame: a little seaside picture behind the four branches, and the leg it stands on.
begin('craft-frame')
rbox('Back', 0,0,-.075, 1.00,1.00,.022, 'plankdk', .006, 1); rbox('Mount', 0,0,-.058, .90,.90,.016, 'paper', .004, 1)
rbox('Sky', 0,.09,-.048, .70,.52,.006, 'sky', .001, 1); rbox('Sea', 0,-.135,-.047, .70,.15,.008, 'seaB', .001, 1); rbox('Shallows', 0,-.225,-.046, .70,.06,.009, 'seaA', .001, 1); rbox('Sand', 0,-.300,-.045, .70,.10,.010, 'sandy', .001, 1)
plate('Sun', [oval(.12,.03,.105,None,20)], .004, 'sunny', .0, 1, -.044)
mesh('Sail', [(-.20,-.06,-.040),(-.20,.13,-.040),(-.08,-.06,-.040)], [(0,2,1)], 'paper'); rbox('Boat', -.165,-.078,-.040, .16,.022,.006, 'walnutd', .003, 1)
with at(0,-.10,-.22,.34): rbox('Leg', 0,0,0, .16,.86,.020, 'plank', .005, 1)
for x in (-.48,.48):
    for y in (-.51,.51):
        for k in (-1,1): rope([(x-.075,y+k*.060,.045),(x,y,.085),(x+.075,y-k*.060,.045)], .011, 'hemp')
pack('craft-frame')

# --- wind chime: strings from the branch, a loop above, a paper strip below.
begin('craft-chime')
for x,y in (P(58,84),P(100,104),P(142,84)): pipe('String', [(x,.48,0),(x,y+.14,0)], .0055, 'hemp', n=5); ball('Bead', x, y+.16, 0, .020, 'brassy', seg=10, rings=7)
rope([(-.42,.50,.0),(-.20,.62,0),(0,.68,0),(.20,.62,0),(.42,.50,.0)], .010, 'hemp'); ring(0,.705,.030,.007,'brassy')
for x in (-.42,0,.42):
    for d in (-.018,0,.018): ring(x+d,.485,.052,.007,'hemp',0,12) if False else pipe('Wrap', [(x+d, .487+.056*sin(tau*i/12), .056*cos(tau*i/12)) for i in range(12)], .0065, 'hemp', True, 5)
pipe('String', [(0,-.44,0),(0,-.54,0)], .005, 'hemp', n=5); rbox('Strip', 0,-.66,0, .11,.24,.004, 'paper', .001, 1); rbox('Wave', 0,-.70,.003, .11,.05,.002, 'seaA', .0005, 1)
pack('craft-chime')

# --- lamps of urchins on a branch: brass cups, and the light inside.
begin('craft-urchin')
for (x,y),r in ((P(74,84),.26),(P(128,90),.22)):
    # The light shows as a rim behind the test and through its holes.
    ball('Light', x, y, -.05, r*1.05, 'glowing', r*1.05, r*.34, 26, 12)
    for k in range(10):
        a=(k+.5)*tau/10
        for q in (.36,.60,.82): ball('Hole', x+r*q*sin(a), y+r*q*cos(a), .02+r*.53*sqrt(1-q*q), r*.052, 'glowing', seg=8, rings=5)
    ball('Crown', x, y, .02+r*.54, r*.13, 'glowing', seg=12, rings=7); pipe('Stem', [(x,-.47,0),(x,y-r*.80,0)], .016, 'brassy', n=8)
    with at(x,y-r*.86,0): lathe('Cup', [(0,-.03),(.045,-.028),(.070,.012),(.062,.016),(.040,-.012),(0,-.014)], 'brassy', 18)
pipe('Wire', spline([(.12,-.49,-.05),(.36,-.53,-.10),(.56,-.545,-.08),(.70,-.55,-.02)],6,False), .009, 'corddk', n=6)
rbox('Foot', -.30,-.565,0, .12,.05,.20, 'plankdk', .010, 2); rbox('Foot', .30,-.565,0, .12,.05,.20, 'plankdk', .010, 2)
pack('craft-urchin')

# --- lamp of sea glass: a light in the middle of a ring of pieces on a turned foot.
begin('craft-lamp')
lathe('Foot', [(0,-.60),(.34,-.60),(.36,-.57),(.33,-.54),(.20,-.525),(.17,-.49),(.30,-.475),(.31,-.455),(0,-.455)], 'plank', 30)
lathe('Rim', [(.305,-.462),(.325,-.455),(.320,-.440),(.300,-.445)], 'brassy', 30, cap=False)
ball('Light', 0,-.10,-.10, .235, 'glowing', .32, .20, 22, 16)
rope([(-.33,-.44,.02),(-.37,-.10,.03),(-.28,.20,.02),(0,.32,.0),(.28,.20,.02),(.37,-.10,.03),(.33,-.44,.02)], .014, 'brassy')
pipe('Bar', [(0,-.45,.03),(0,.32,.0)], .009, 'brassy', n=7); pipe('Bar', [(-.365,-.08,.03),(.365,-.08,.03)], .009, 'brassy', n=7)
lathe('Knob', [(0,.31),(.03,.32),(.034,.35),(.016,.375),(0,.38)], 'brassy', 14)
pack('craft-lamp')

# --- pendant: a cord, a cap of gold and the setting of the red drop.
begin('craft-pendant')
rope([(-.34,.36,-.02),(-.52,.52,-.04),(-.46,.70,-.05),(0,.80,-.06),(.46,.70,-.05),(.52,.52,-.04),(.34,.36,-.02),(.14,.24,.0),(0,.21,.0),(-.14,.24,.0)], .012, 'corddk', True)
pipe('Setting', [(.0+.250*cos(a)*(1-.10*sin(a)), -.23+.235*sin(a), .0) for a in (tau*i/30 for i in range(30))], .017, 'brassy', True, 8)
for a in (.6,2.5,3.8,5.6): ball('Claw', .235*cos(a), -.23+.222*sin(a), .035, .022, 'brassy', seg=10, rings=7)
ring(0,.035,.034,.009); ring(0,.375,.030,.008); ring(-.34,.35,.030,.007); ring(.34,.35,.030,.007)
pack('craft-pendant')

# --- mobile: the branch, three strings, and beads on the way down.
begin('craft-mobile')
for x,top,low in ((0,.50,.23),(-.5,.50,.03),(.5,.50,.03)):
    pipe('String', [(x,top,0),(x,low,0)], .0055, 'hemp', n=5); ball('Bead', x, (top+low)/2+.03, 0, .026, 'glassb' if x else 'glassg', seg=12, rings=8)
for x in (-.5,0,.5): pipe('Wrap', [(x, .53+.056*sin(tau*i/12), .056*cos(tau*i/12)) for i in range(12)], .0075, 'hemp', True, 5)
rope([(-.46,.55,0),(-.18,.70,0),(0,.76,0),(.18,.70,0),(.46,.55,0)], .010, 'hemp'); ring(0,.79,.032,.007)
pipe('String', [(0,-.40,0),(0,-.52,0)], .005, 'hemp', n=5); ball('Drop', 0,-.56,0, .045, 'shellp', .060, .045, 14, 10)
pack('craft-mobile')

# --- the bench: a table with a mat, jars of finds, a lamp, glue and tools. The front is +z.
begin('craft-bench')
rbox('Top', 0,.80,0, 1.70,.07,.86, 'planktop', .016, 2); rbox('Apron', 0,.70,0, 1.54,.13,.72, 'plank', .008, 1)
for x in (-.74,.74):
    for z in (-.34,.34): rbox('Leg', x,.35,z, .09,.70,.09, 'plankdk', .010, 1)
rbox('Shelf', 0,.20,0, 1.50,.035,.68, 'plank', .006, 1)
for x in (-.40,.40): rbox('Drawer', x,.70,.366, .62,.10,.016, 'planktop', .006, 1); ball('Pull', x,.70,.385, .020, 'brassy', seg=12, rings=8)
rbox('Mat', -.10,.842,.10, .78,.012,.52, 'matgreen', .006, 1)
for i in range(1,6): rbox('Line', -.49+.13*i,.849,.10, .004,.002,.48, 'matline', .0005, 1)
for i in range(1,4): rbox('Line', -.10,.849,-.16+.13*i, .74,.002,.004, 'matline', .0005, 1)
for i,(x,fill) in enumerate(((-.68,'shellp'),(-.50,'glassg'),(-.32,'shellw'))):
    with at(x,.835,-.30):
        lathe('Fill', [(0,.006),(.062,.006),(.064,.085+.02*(i%2)),(.030,.110+.02*(i%2)),(0,.112+.02*(i%2))], fill, 14)
        for k in range(7): a=k*2.4; ball('Bit', .040*cos(a), .100+.02*(i%2)+.006*(k%3), .040*sin(a), .020, fill if k%2 else 'shellw', .014, .018, 9, 6)
        for y,r in ((.004,.074),(.165,.074)): pipe('Rim', [(r*cos(t),y,r*sin(t)) for t in (tau*j/18 for j in range(18))], .006, 'jar', True, 6)
        for k in range(6): a=k*tau/6; pipe('Glass', [(.074*cos(a),.004,.074*sin(a)),(.074*cos(a),.165,.074*sin(a))], .0035, 'jar', n=4)
        lathe('Lid', [(0,.172),(.078,.172),(.080,.196),(.070,.202),(0,.202)], 'lid', 20)
with at(.62,.835,-.26):
    lathe('Base', [(0,0),(.095,0),(.10,.012),(.03,.028),(0,.028)], 'enamel', 24); pipe('Arm', spline([(0,.02,0),(.05,.22,-.02),(.02,.40,-.02),(-.12,.50,.05)],6,False), .012, 'brassy', n=8)
    with at(-.17,.47,.09,.5,0,.55): lathe('Shade', [(0,.066),(.048,.062),(.112,-.045),(.120,-.045),(.055,.08),(.030,.10),(0,.10)], 'enamel', 24); lathe('Inside', [(0,.050),(.044,.046),(.100,-.036),(.094,-.036),(.030,.036),(0,.036)], 'enamelin', 20); ball('Bulb', 0,.0,0, .036, 'glowing', seg=14, rings=9)
with at(.42,.835,-.30): lathe('Glue', [(0,0),(.040,0),(.043,.02),(.043,.10),(.020,.125),(.018,.14),(0,.14)], 'glue', 18); lathe('Cap', [(.019,.135),(.019,.165),(.006,.20),(0,.20)], 'gluecap', 14, cap=False)
# Pliers and a coil of cord.
with at(.50,.846,.16,-half,0,.5):
    for s in (-1,1): pipe('Grip', spline([(s*.012,.03,0),(s*.040,-.03,0),(s*.036,-.14,0)],5,False), .011, 'gluecap', n=8); pipe('Jaw', [(-s*.010,.02,0),(-s*.014,.05,0),(-s*.004,.12,0)], [.012,.011,.005], 'steelc', n=7)
    ball('Pin', 0,.026,.008, .013, 'steelc', seg=10, rings=6)
with at(.40,.855,-.06):
    for k in range(4): pipe('Coil', [((.062-.004*k)*cos(t),.008+.013*k,(.062-.004*k)*sin(t)) for t in (tau*j/18 for j in range(18))], .0095, 'hemp' if k%2 else 'cord', True, 6)
# A basket of driftwood on the shelf below.
with at(-.38,.22,0): lathe('Basket', [(0,0),(.17,0),(.21,.20),(.195,.20),(.16,.012),(0,.012)], 'strawdk', 22)
for i in range(7): a=i*.9; pipe('Stick', spline([(-.38+.09*cos(a),.28,.09*sin(a)),(-.38+.12*cos(a),.40,.10*sin(a)),(-.38+.17*cos(a),.50+.03*(i%3),.13*sin(a))],4,False), .017, 'corddk' if i%2 else 'cord', n=7)
rbox('Box', .36,.30,0, .46,.17,.40, 'enamel', .012, 2); rbox('Label', .36,.30,.204, .20,.08,.006, 'paper', .002, 1)
pack('craft-bench',.85)

# --- the straw hat, lying with its opening up, three coins in it already.
begin('piano-hat')
lathe('Hat', [(0,.0),(.120,.0),(.140,.016),(.158,.130),(.170,.146),(.250,.158),(.318,.180),(.322,.190),(.252,.170),(.166,.158),(.148,.140),(.130,.026),(0,.020)], 'straw', 34)
lathe('Inside', [(0,.021),(.124,.021),(.128,.030),(0,.030)], 'strawin', 30)
for r,y in ((.200,.1525),(.235,.1575),(.270,.1655),(.300,.1765)): pipe('Weave', [(r*cos(t),y+.0105,r*sin(t)) for t in (tau*j/30 for j in range(30))], .0045, 'strawdk', True, 5)
lathe('Band', [(.146,.045),(.151,.046),(.161,.118),(.156,.120)], 'band', 34, cap=False)
pipe('Rim', [(.321*cos(t),.186,.321*sin(t)) for t in (tau*j/34 for j in range(34))], .009, 'strawdk', True, 6)
for x,z,t,mat in ((-.04,.02,.12,'coinblue'),(.055,-.03,-.16,'coinbrown'),(.01,.075,.2,'coinpearl')):
    with at(x,.036,z,t,0,t*.8): lathe('Coin', [(0,-.006),(.040,-.006),(.043,0),(.040,.006),(.030,.004),(0,.004)], mat, 20)
pack('piano-hat')
save('crafts')
