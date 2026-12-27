"""The popcorn stand of 星空シネマ: 2.7 m of counter, two machines, a till, the cups; behind it the shelf.
Run inside cinema_lobby.py, which brings the finishes and the place."""
L, Hc = 1.35, 1.02
rbox('Body', 0,Hc/2,.02, 2*L-.06,Hc-.04,.70, 'plush', .02, 1)
rbox('Plinth', 0,.05,.03, 2*L-.02,.10,.74, 'walnut', .01, 1)
rbox('Top', 0,Hc,.02, 2*L+.06,.055,.84, 'cream', .018, 2)
rbox('Top edge', 0,Hc-.045,.02, 2*L+.03,.035,.80, 'brass', .01, 1)
for i in range(9):
    x = -L+.17+i*(2*L-.34)/8
    rbox('Stripe', x,Hc/2+.03,.375, .15,Hc-.20,.02, 'stripe', .006, 1)
for s in (-1,1): rbox('Corner', s*(L-.03),Hc/2,.36, .07,Hc-.06,.08, 'brass', .015, 1)


def popper(x):
    with at(x,Hc+.03,-.02):
        rbox('Drawer', 0,.09,0, .56,.18,.50, 'red', .02, 2); rbox('Drawer line', 0,.18,0, .58,.025,.52, 'brass', .008, 1)
        for sx in (-1,1):
            for sz in (-1,1): rbox('Post', sx*.265,.50,sz*.235, .025,.66,.025, 'brass', .004, 1)
        rbox('Roof', 0,.85,0, .60,.08,.54, 'red', .02, 2); rbox('Roof line', 0,.80,0, .59,.025,.53, 'brass', .006, 1)
        for k in range(8):
            a0, a1 = tau*k/8+pi/8, tau*(k+1)/8+pi/8
            q = lambda a, r, y: (r*cos(a)*1.0, y, r*sin(a)*.92)
            mesh('Canopy', [q(a0,.34,.89),q(a1,.34,.89),q(a1,.10,1.07),q(a0,.10,1.07)], [(0,1,2,3)], ('red','stripe')[k%2], .2)
        ball('Finial', 0,1.10,0, .055, 'gold', seg=10, rings=8)
        lathe('Kettle', [(0,.50),(.09,.50),(.115,.54),(.115,.61),(.09,.64),(0,.65)], 'steel', 16)
        pipe('Kettle arm', [(0,.65,0),(0,.80,0)], .012, 'steel', n=6); pipe('Crank', [(.11,.57,0),(.22,.57,.02),(.255,.60,.02)], .010, 'steel', n=6)
        # A heap of popcorn that never lies flat.
        for i in range(46):
            a, r = i*2.39996, sqrt(i/46)
            px, pz = .235*r*cos(a), .205*r*sin(a)
            ball('Corn', px, .205+.15*(1-r*r)+.014*sin(i*5.1), pz, .043+.008*sin(i*3.3), ('corn','corn','cornlight')[i%3], .036, seg=5, rings=3)
        ball('Lamp', 0,.775,.12, .035, 'bulb', seg=8, rings=6)


popper(1.0); popper(.36)
# Till with a small sloped display.
with at(-.18,Hc+.028,.0):
    rbox('Till', 0,.06,0, .36,.12,.34, 'iron', .02, 2)
    with at(0,.12,-.05, -.5,0,0): rbox('Till face', 0,.07,0, .30,.17,.03, 'cream', .01, 1); rbox('Till glow', 0,.075,-.018, .24,.10,.006, 'cornlight', 0)
# Paper cups for popcorn, a stack and three full ones.


def tub(x, z, y, s, full):
    with at(x,y,z,s=s):
        n = 16
        for k in range(n):
            a0, a1 = tau*k/n, tau*(k+1)/n
            mesh('Tub', [(.052*sin(a0),0,.052*cos(a0)),(.052*sin(a1),0,.052*cos(a1)),(.075*sin(a1),.17,.075*cos(a1)),(.075*sin(a0),.17,.075*cos(a0))], [(0,1,2,3)], ('red','stripe')[k%2], .2)
        if full:
            for i in range(9):
                a, r = i*2.4, sqrt(i/9)*.058
                ball('Corn', r*cos(a),.178+.035*(1-r/.062),r*sin(a), .027, ('corn','cornlight')[i%3==0], seg=5, rings=3)


tub(-.98,.10,Hc+.028,1.1,True); tub(-1.18,.20,Hc+.028,1.1,True); tub(-1.16,-.06,Hc+.028,1.2,True)
for i in range(6): tub(-1.0,-.18,Hc+.028+i*.035,1.1,False)
# Drinks with straws.
for i,c in enumerate(('cola','melon','orangeade')):
    with at(-.92-i*.15,Hc+.028,.34):
        lathe('Glass', [(0,0),(.034,0),(.045,.13),(0,.13)], c, 12); lathe('Glass rim', [(.045,.128),(.048,.155),(.045,.155),(.043,.13)], 'stripe', 12, cap=False)
        pipe('Straw', [(.01,.03,0),(.02,.23,.0),(.055,.255,0)], .006, 'red', n=6)
# The shelf at the wall behind whoever serves.
with at(0,0,-1.78):
    rbox('Cabinet', 0,.48,0, 2*L,.96,.36, 'walnut', .012, 1); rbox('Cabinet top', 0,.98,.01, 2*L+.04,.045,.40, 'cream', .012, 1)
    for i in range(4): rbox('Door', -1.0+i*.667,.47,.185, .58,.74,.02, 'cherry', .008, 1); ball('Knob', -.78+i*.667,.52,.205, .018, 'brass', seg=8, rings=6)
    for y in (1.42,1.82): rbox('Shelf', 0,y,-.05, 2*L-.1,.035,.26, 'cherry', .008, 1)
    for i in range(6): tub(-1.10+i*.44,-.05,1.44,1.05,False)
    for i in range(12):
        with at(-1.16+i*.21,1.84,-.05): lathe('Bottle', [(0,0),(.036,0),(.036,.15),(.014,.20),(.014,.24),(0,.24)], ('cola','melon','orangeade','navy')[i%4], 10)
    # The drinks fountain.
    rbox('Fountain', -.62,1.17,0, .62,.34,.28, 'steel', .02, 2)
    for i,c in enumerate(('cola','melon','orangeade')):
        rbox('Fountain label', -.80+i*.18,1.27,.145, .13,.09,.01, c, .003, 1); pipe('Tap', [(-.80+i*.18,1.17,.14),(-.80+i*.18,1.15,.20),(-.80+i*.18,1.10,.20)], .013, 'iron', n=6)
    for i in range(3): tub(.35+i*.28,.02,1.003,1.15,True)
# Low gates at both ends keep visitors on their side.
for s in (-1,1):
    rbox('Gate', s*(L+.02),.50,-1.0, .05,.80,1.14, 'cherry', .012, 1); rbox('Gate top', s*(L+.02),.92,-1.0, .08,.04,1.18, 'brass', .012, 1)
