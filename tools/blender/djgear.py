"""The gear on the table of the DJ booth, run by dj.py: a club player with screen and jog wheel (four
of them stand there) and the mixer with four channels between them. The places of all keys follow the
drawings of the top panels in the manuals of CDJ-3000X (page 13) and DJM-A9 (page 9), measured in
millimetres from the middle of the body; see SHOP_REFERENCES.md. Names of maker and model are left out.

Whatever is printed on the faces, and where every key, knob, fader and lamp sits, goes to
assets/dj/gear.json: the page draws the prints, lights the lamps and finds the keys with it."""
finishes.update({
    'body': ('2a2c33',.25,.50,0), 'face': ('34363f',.35,.46,0), 'seam': ('050506',0,.7,0), 'key': ('454852',.1,.50,0), 'keyrim': ('767b89',.85,.34,0), 'glass': ('05060a',.2,.10,0),
    'alu': ('9da3b0',1,.30,0), 'darkalu': ('7e8492',1,.32,0), 'jogside': ('565a66',1,.30,0), 'jogtop': ('30323a',.75,.36,0), 'groovy': ('15161b',.5,.30,0), 'dimple': ('a3a9b8',1,.26,0), 'well': ('08080b',.1,.55,0),
    'port': ('c4c9d4',1,.35,0), 'goldpin': ('d8a94a',1,.3,0), 'white': ('e9edf5',0,.4,.35), 'capblack': ('202229',.2,.46,0), 'redring': ('b3202a',0,.4,0), 'whitering': ('d5d8de',0,.4,0), 'cable': ('0c0c0f',0,.6,0),
})
gear = {}
mm = S/1000


class Panel:
    """One device: collects what is printed on it and where its parts are."""
    def __init__(self, name, box, face):
        self.d = gear[name] = {'box': box, 'face': face, 'print': [], 'keys': {}, 'rounds': {}, 'knobs': {}, 'faders': {}, 'switches': {}, 'meters': {}, 'lamps': {}}
        self.y = face; self.lean = 0
    def text(self, t, x, z, size=3, color='w', align='c', bold=1): self.d['print'].append(['t',t,x,z,size,color,align,bold])
    def line(self, *points, w=.5, color='g'): self.d['print'].append(['l',[round(v,2) for v in points],w,color])
    def dot(self, x, z, r=.55, color='g'): self.d['print'].append(['d',round(x,2),round(z,2),r,color])
    def patch(self, x, z, w, h, color='w'): self.d['print'].append(['b',x,z,w,h,color])
    def arc(self, x, z, r, a, b, w=.6, color='g'): self.d['print'].append(['a',x,z,r,a,b,w,color])
    def key(self, n, x, z, w, d, legend='', size=2.6, color='w', h=3.2, mat='key'):
        """A key with a frame; lit from below if the page wants to."""
        rbox('Key rim',x,self.y+.5,z,w+2.2,1.4,d+2.2,'keyrim',.5,1); rbox('Key',x,self.y+h/2,z,w,h,d,mat,.8,1)
        self.d['keys'][n] = [x,z,w,d,round(self.y+h,2),self.lean]
        if legend:
            rows = legend.split('\n')
            for i, t in enumerate(rows): self.text(t,x,z+(i-(len(rows)-1)/2)*size*1.12,size,color)
    def round(self, n, x, z, r, legend='', size=2.6, color='w', h=4, ring=None, mat='key', seg=20):
        """A round button in a ring; ring: inner and outer edge of what lights up around it."""
        o = (ring or (r+.6,r+2.6))[1]
        lathe('Button rim',[(o+.8,self.y),(o+.8,self.y+1.0),(o,self.y+1.5),(r+.4,self.y+1.5),(r+.4,self.y)],'darkalu',seg,x,0,z,cap=False)
        lathe('Button',[(r,self.y),(r,self.y+h-.9),(r-.9,self.y+h),(0,self.y+h+.1)],mat,seg,x,0,z)
        self.d['rounds'][n] = [x,z,r,round(self.y+h+.1,2),(ring or (r+.6,r+2.6))[0],o]
        if legend: self.text(legend,x,z,size,color)
    def knob(self, n, x, z, r, rest=.5, low='', high='', name='', size=2.7, dots=11, arc=False, h=0):
        """The knob itself moves, so it belongs to the page; here is its scale."""
        lathe('Knob seat',[(r+1.1,self.y),(r+1.1,self.y+.7),(r+.2,self.y+.9)],'keyrim',20,x,0,z,cap=False)
        self.d['knobs'][n] = [x,z,r,rest]
        for i in range(dots):
            a = (i/(dots-1)-.5)*5.2; q = r+3.1
            if arc: continue
            if i in (0,dots//2,dots-1): self.line(x+(r+1.8)*sin(a),z-(r+1.8)*cos(a),x+(r+3.9)*sin(a),z-(r+3.9)*cos(a),w=.5)
            else: self.dot(x+q*sin(a),z-q*cos(a),.42)
        if arc: self.arc(x,z,r+2.9,-2.5,-.12,1.0,'w'); self.arc(x,z,r+2.9,.12,2.5,1.0,'w')
        if name: self.text(name,x,z-r-5.6,size)
        if low: self.text(low,x-r-1.6,z+r+3.4,2.0,'g')
        if high: self.text(high,x+r+1.6,z+r+3.4,2.0,'g')
    def switch(self, n, x, z, w, d, at_, places=3, upright=False):
        rbox('Switch rim',x,self.y+.5,z,w,1.6,d,'keyrim',.5,1); rbox('Switch well',x,self.y+.95,z,w-3,.9,d-3,'seam',.2,1)
        self.d['switches'][n] = [x,z,round((w if not upright else d)/2-5.2,2),at_,int(upright)]
    def slot(self, n, x, z, long, upright=True, reach=None, cap=(21,9.5)):
        w, d = (2.6,long) if upright else (long,2.6)
        rbox('Slot',x,self.y+.12,z,w,.3,d,'seam',0)
        self.d['faders'][n] = [x,z,reach or long/2-4,int(upright),*cap]


# ------------------------------------------------------------------ the player
F = 103
P = Panel('player',[-172.3,-179,172.3,245],F)
tilt = atan2(24,191)
P.d['tilt'] = [106.6,-54,round(tilt,5),[-130,-245,130,-54]]
begin('dj-player')
with at(s=mm):
    for a in (-1,1):
        for z in (-145,212): lathe('Foot',[(17,0),(18,2),(18,8),(15,9)],'rubber',20,a*145,0,z)
    rbox('Pan',0,26,33,340,36,418,'body',3,2)
    profile('Shell',[(-179,46),(245,46),(245,91),(235,F),(-179,F)],-172.3,172.3,'body',2.4,3)
    rbox('Seam',0,45,33,341,1.6,421,'seam',0)
    rbox('Face',0,F-.4,26,337,1.0,402,'face',.4,1)
    # the screen in its wedge, which hangs over the back
    profile('Wedge',[(-54,F-1),(-54,106),(-245,130),(-245,111),(-178,96)],-130,130,'body',2.0,3)
    with at(0,106.6,-54,tilt):
        P.lean = 1; P.y = 0
        rbox('Wedge face',0,-.5,-95.5,256,1.0,188,'face',.4,1)
        rbox('Glass',0,.4,-83.5,245,1.4,159,'glass',.6,2)
        for i, n in enumerate(('SOURCE','BROWSE','TAG LIST','PLAYLIST','SEARCH','MENU')):
            x = -94+i*37.6; rbox('Top key rim',x,.4,-171,32,1.2,10,'keyrim',.5,1); rbox('Top key',x,1.4,-171,30,2.4,8,'key',.7,2)
            P.d['keys'][n.lower().replace(' ','')] = [round(x,1),-225,30,8,2.6,1]; P.text(n,round(x,1),-225,3.0)
        P.d['screen'] = [0,-138.2,216,135,1.3]
    P.lean = 0; P.y = F
    # left column: two sockets for memory, stop keys, quantize and slip
    for i, z in enumerate((-155.5,-108.5)):
        rbox('Socket rim',-154.5,F+.4,z,24,1.6,24,'keyrim',.6,1); rbox('Socket well',-154.5,F+.9,z,20.6,1.0,20.6,'well',.2,1); rbox('Socket',-154.5,F+1.6,z-3.2,13 if not i else 9,1.2,5.4 if not i else 3.2,'port',.4,1); rbox('Tongue',-154.5,F+2.0,z-3.2,10 if not i else 6.4,.8,2.2 if not i else 1.0,'seam',0)
        rbox('Shutter',-154.5,F+1.5,z+6.6,20,1.6,4.6,'body',.4,1)
        P.text('USB %d'%(i+1),-154.5,z-15.2,2.8); P.text('– STOP',-154.5,z+14.0,2.2); rbox('Stop',-154.5,F+.9,z+18,9,1.8,3.4,'key',.5,1); P.d['keys']['usb%d'%(i+1)] = [-154.5,z+18,9,3.4,F+1.8,0]
    P.key('quantize',-154.5,-73.5,15,7,'QUANTIZE',2.3); P.key('slip',-154.5,-59.6,15,7,'SLIP',2.8)
    # hot cues in one row under the screen
    rbox('Call rim',-154.5,F+.3,-40.5,23,1.2,11.5,'keyrim',.5,1); rbox('Call',-154.5,F+1.6,-40.5,9,3,7.4,'key',.8,2); P.text('CALL / DELETE',-154.5,-49.4,2.2); P.d['keys']['call'] = [-154.5,-40.5,9,7.4,F+3.1,0]
    P.line(-137,-40,-120,-40); P.line(-115.5,-50,-9,-50); P.line(20,-50,116,-50); P.text('HOT CUE',5.5,-50,2.9)
    for i in range(8):
        x = -104.6+i*29.95; P.key('cue'+'ABCDEFGH'[i],round(x,1),-40,21.4,11.4,h=3.6); P.text('ABCDEFGH'[i],round(x-8,1),-42.6,3.4)
    # loop
    P.text('IN / CUE',-154,-26.3,2.5); P.text('OUT',-128.6,-26.3,2.5); P.text('RELOOP / EXIT',-98.4,-26.3,2.5); P.line(-143.5,-14.4,-139,-14.4); P.line(-118.5,-14.4,-109,-14.4); P.line(-88,-14.4,-70,-14.4); P.text('LOOP',-63.5,-14.4,2.7)
    P.round('in',-154,-14.4,5.4,ring=(6.0,8.2)); P.round('out',-128.6,-14.4,5.4,ring=(6.0,8.2)); P.round('reloop',-98.4,-14.4,4.0,ring=(5.6,7.6)); P.dot(-98.4,-14.4,1.6,'w')
    P.patch(-154,-1.8,17,3.2); P.text('IN ADJUST',-154,-1.8,2.1,'k'); P.patch(-128.6,-1.8,19,3.2); P.text('OUT ADJUST',-128.6,-1.8,2.1,'k')
    P.round('beat4',-154,12,4.4,'4',4.0,ring=(4.9,6.2)); P.round('beat8',-128.6,12,4.4,'8',4.0,ring=(4.9,6.2)); P.line(-146.5,12,-136.5,12); P.line(-121,12,-110,12); P.text('BEAT LOOP',-98.5,12,2.7)
    P.patch(-154,21.6,8,3.2); P.text('1/2X',-154,21.6,2.2,'k'); P.patch(-128.6,21.6,8,3.2); P.text('2X',-128.6,21.6,2.2,'k')
    P.key('jumpback',-154,35.6,13.6,11.6,'◀',4); P.key('jumpon',-128.6,35.6,13.6,11.6,'▶',4); P.text('BEAT',-141.3,33.8,2.3); P.text('JUMP',-141.3,37.4,2.3)
    # direction
    rbox('Direction rim',-143.6,F+.4,69.6,39,1.6,23.4,'keyrim',.7,2); rbox('Direction well',-152.6,F+.9,69.6,17,1.2,20,'well',.3,1); rbox('Direction plate',-133.6,F+.9,69.6,16.6,1.2,20,'face',.3,1); P.d['levers'] = {'direction':[-152.6,69.6,6]}
    for t,z in (('SLIP REV',63.6),('FWD',69.8),('REV',75.8)): P.text(t,-133.6,z,2.4)
    P.d['raised'] = [[-133.6,69.6,16.6,20,F+1.5]]
    # track search, search
    for t,z,a,b in (('TRACK SEARCH',106.5,'I◀◀','▶▶I'),('SEARCH',133.6,'◀◀','▶▶')):
        P.text(t,-143.5,z-12.6,2.6); plate_ = rounded(38.4,18.4,9.1)
        with at(-143.5,F,z,-half): plate('Pill',[plate_],1.4,'keyrim',.4,1); plate('Pill in',[rounded(36,16,7.9)],1.8,'face',.3,1)
        n = t.lower().replace(' ','')
        for k,x,l in ((0,-153.6,a),(1,-133.6,b)):
            lathe('Search',[(6.4,F),(6.4,F+3.6),(5.6,F+4.4),(0,F+4.5)],'key',24,x,0,z); P.d['rounds'][n+str(k)] = [x,z,6.4,F+4.5,0,0]; P.text(l,x,z,2.6)
    # the two large buttons
    for n,z,l in (('cue',172,'CUE'),('play',218,'▶ / ❙❙')):
        P.round(n,-143.5,z,13.0,l,4.2,h=6.4,ring=(14.2,17.0),mat='darkalu',seg=44)
    # around the jog wheel
    P.text('CUE / LOOP',55.4,-26.3,2.5); P.text('CALL',55.4,-22.9,1.9,'g'); P.text('DELETE',86,-26.3,2.5); P.text('MEMORY',104,-26.3,2.5)
    for n,x,l in (('callback',46,'◀'),('callon',64.7,'▶')): P.round(n,x,-14.8,4.0,l,2.8,ring=(4.4,5.0))
    P.round('delete',86,-14.8,4.6,ring=(5.6,7.2)); P.round('memory',104,-14.8,4.0,ring=(4.3,4.9)); P.line(71,-14.8,77,-14.8); P.line(95,-14.8,98,-14.8)
    P.knob('jogfeel',91.4,15,6.2,.5,'LIGHT','HEAVY','JOG FEEL',2.5)
    P.round('reset',114.3,164.4,4.2,ring=(5.0,6.6)); P.text('TEMPO',114.3,150.2,2.4); P.text('RESET',114.3,153.4,2.4)
    # the right column: power, sync, tempo; before them the rotary selector between four keys
    P.arc(143.5,-170.6,2.0,.5,5.78,.5,'w'); P.line(143.5,-173.6,143.5,-171,w=.5,color='w')
    # The selector has a block of its own. It cuts into the edge of the screen (drawing on page 13), so
    # it leans with the screen and stands a little higher: nothing of the screen may cover its keys.
    cx, cz = 141.6, -119.2
    edge = lambda u: 36+3*(1-(u/17.1)**2)
    def block(g):
        r = 3.0; w = 17.1+g; e = w-r; h = edge(14.1)+g-r
        top_ = [(e+r*cos(a),h+r*sin(a)) for a in (i*half/4 for i in range(4))]+[(u,edge(u)+g) for u in (14.1-28.2*i/10 for i in range(11))]+[(-e-r*sin(a),h+r*cos(a)) for a in (half*(i+1)/4 for i in range(4))]
        return top_+[(-u,-v) for u,v in top_]
    def sector(sx, sv, g):
        """A key beside the selector: its inner side follows the ring, its outer side the end of the block."""
        a, b, R = 1.4-g, 15.3+g, 23.2-g
        out = [(u,edge(u)-1.3+g) for u in (a+(b-1.6-a)*i/6 for i in range(7))]+[(b-.5,edge(b)-1.6+g),(b,edge(b)-3.0+g)]
        return [(sx*u,sv*v) for u,v in out+[(u,sqrt(R*R-u*u)) for u in (b-(b-a)*i/8 for i in range(9))]]
    with at(cx,F-.1,cz,-half): plate('Island seam',[block(1.1)],.6,'seam',.1,1)
    with at(0,106.6,-54,tilt):
        P.lean = 1; P.y = I = 1.6
        with at(cx,I-21.6,cz+54,-half): plate('Island',[block(0)],21.6,'body',1.0,2)
        with at(cx,I-.2,cz+54,-half): plate('Island face',[block(-1.0)],.35,'face',.1,1)
        for n,sx,sv,l in (('back',-1,1,'BACK'),('tagtrack',1,1,'TAG TRACK\n/ REMOVE'),('filter',-1,-1,'TRACK\nFILTER\n– EDIT'),('shortcut',1,-1,'SHORT\nCUT')):
            with at(cx,I,cz+54,-half): plate('Key rim',[sector(sx,sv,.8)],.9,'keyrim',.3,1); plate('Key',[sector(sx,sv,0)],2.2,'key',.7,2)
            x, z = round(cx+sx*8.3,1), round(cz-sv*29.5,1); P.d['keys'][n] = [x,z,13.2,11.2,I+2.2,1]
            rows = l.split('\n')
            for i,t in enumerate(rows): P.text(t,x,round(z+(i-(len(rows)-1)/2)*2.5,2),1.75 if n=='tagtrack' else 2.1)
        lathe('Selector ring',[(14.8,I),(14.6,I+1.0),(13.8,I+1.5),(13.2,I+1.1),(13.1,I)],'darkalu',44,cx,0,cz+54,cap=False)
        # Middle, radius, foot of the turning part above the leaning face.
        P.d['dial'] = [cx,cz,10.6,round(I-6.6,2),I]
    P.lean = 0; P.y = F
    P.text('VINYL SPEED',145,-55.4,2.4); P.text('ADJUST',145,-52.0,2.4); P.knob('vinyl',145.2,-40,6.4,.35,dots=11)
    rbox('Mode rim',144,F+.4,-14.6,38,1.5,14,'keyrim',.6,1); rbox('Mode glass',135.4,F+.9,-14.6,17.4,1.2,11.6,'glass',.3,1); P.text('VINYL',135.4,-17.4,2.8,'c'); P.text('CDJ',135.4,-11.8,2.8,'g'); P.d['raised'].append([135.4,-14.6,17.4,11.6,F+1.5])
    P.key('jogmode',154,-14.6,14.6,10.6,'JOG\nMODE',2.4)
    P.text('▔ INST. DOUBLES',145,2.0,2.2); rbox('Sync rim',144.5,F+.3,21.4,38.4,1.0,34,'keyrim',.6,1); rbox('Sync plate',144.5,F+.5,21.4,36.4,1.0,32,'face',.4,1)
    P.key('sync',134.6,14.8,13,12,'BEAT\nSYNC',2.8); P.key('master',154.4,14.8,13,12,'MASTER',2.5); P.key('keysync',144.5,31.2,19,6.4,'KEY SYNC',2.8)
    P.text('TEMPO',144.8,53.6,2.5); P.text('±6 / ±10 / ±16 / WIDE',144.8,57.0,1.9,'g'); P.round('range',144.8,64.2,3.6,ring=(3.9,4.5)); P.text('MASTER',144.8,77.2,2.5); P.text('TEMPO',144.8,80.6,2.5); P.round('mastertempo',144.8,88.2,3.4,ring=(3.7,4.8))
    rbox('Tempo rim',144.8,F+.5,164.4,25,1.6,130,'keyrim',.8,2); rbox('Tempo bed',144.8,F+.9,164.4,21.6,1.2,126.6,'well',.3,1)
    P.y = F+1.4; P.slot('tempo',144.8,164.4,107,cap=(18,19),reach=50); P.y = F
    for i in range(41): P.line(129.2 if i%10 else 127.6,114.4+i*2.5,131.0,114.4+i*2.5,w=.35)
    P.text('0',125,164.4,2.4); P.text('–',126,113,3); P.text('+',126,216.4,3)
    # collar of the jog wheel; the wheel itself turns
    lathe('Collar',[(114,F),(114,F+2.6),(112.4,F+4.4),(110.4,F+4.8),(110.2,F+3.8),(104.6,F+3.8),(104.4,F)],'jogside',96,0,0,102.4,cap=False)
    P.d['jog'] = [0,102.4,103.6,F+18,34.6]
    # the back: sockets, power key, vents
    with at(0,0,-179,0,pi):
        rbox('Back plate',0,62,.6,320,26,1.4,'face',.4,1)
        for i in range(14): rbox('Vent',-26+i*7.4,31,.4,3.2,16,1.6,'seam',.4,1)
        for x,m in ((-60,'whitering'),(-40,'redring')):
            with at(x,62,1.2,half): lathe('Phono',[(5.6,0),(5.6,3),(4.6,3.4),(4.6,9),(3.4,9),(3.4,1),(0,1)],'goldpin',20); lathe('Phono ring',[(5.8,3.0),(4.7,3.2)],m,20,cap=False)
        with at(-85,62,1.2,half): lathe('Digital',[(5.6,0),(5.6,3),(4.6,3.4),(4.6,9),(3.4,9),(3.4,1),(0,1)],'port',20)
        rbox('Network',-112,62,1.4,17,15,2.4,'port',.5,1); rbox('Network hole',-112,61,2.4,12.6,10,1.4,'seam',.3,1); rbox('Bus',-136,62,1.4,12,6,2,'port',1,2); rbox('Bus hole',-136,62,2.2,8.6,2.6,1.2,'seam',.4,1)
        rbox('Mains',112,62,1.4,30,22,2.4,'seam',1.4,2); rbox('Mains in',112,62,2.4,24,16,1.4,'well',1.2,2)
        for a in (-6,0,6): rbox('Mains pin',112+a,62,3.2,2,6,2,'port',.2,1)
        rbox('Power',142,62,1.4,16,11,3.4,'key',.8,2)
        for x in (-160,160):
            for y in (54,70): bolt(x,y,1.2,2.2)
pack('dj-player')

begin('dj-jog')
# The wheel: a ring with 24 hollows and three points between each two, a grooved top, a hole for the display.
with at(s=mm):
    lathe('Wheel',[(103.6,-14),(103.6,-6),(101.6,-3.0),(99.0,-1.6),(90.0,-.6),(87.8,-.9),(87.4,-1.8)],'jogside',96,cap=False)
    lathe('Edge',[(103.75,-12.6),(103.75,-7.2)],'darkalu',96,cap=False)
    for i in range(24):
        a = tau*i/24
        with at(94.6*sin(a),-1.05,94.6*cos(a),0,a):
            with at(rx=.10): lathe('Hollow',[(6.7,-.3),(6.3,.75),(5.6,.85),(3.0,.28),(0,.12)],'dimple',12)
        b = a+tau/48
        for k,r in enumerate((90.0,94.6,99.2)):
            c = b+(k-1)*.022; lathe('Point',[(1.35,-2.4),(1.25,-.3+(-.55 if k==2 else 0)),(0,.2+(-.55 if k==2 else 0))],'darkalu',6,r*sin(c),0,r*cos(c),cap=False)
    lathe('Top',[(87.4,-1.8),(86.4,-1.5),(40,-1.0),(38.4,-.6)],'jogtop',72,cap=False)
    for i in range(15):
        r = 42+i*3; lathe('Groove',[(r+2.5,-1.45),(r+1.3,-.85),(r,-1.4)],'groovy' if i%2 else 'jogtop',56,cap=False)
    lathe('Bezel',[(38.4,-1.0),(38.2,.1),(37.0,.4),(35.2,.2),(35.0,-1.4)],'darkalu',64,cap=False); lathe('Display bed',[(35.0,-1.0),(0,-1.0)],'glass',48)
pack('dj-jog')

# ------------------------------------------------------------------ the mixer
G = 88
M = Panel('mixer',[-203.7,-211,203.7,211],G)
begin('dj-mixer')
with at(s=mm):
    for a in (-1,1):
        for z in (-170,175): lathe('Foot',[(15,0),(16,2),(16,7),(13,8)],'rubber',20,a*170,0,z)
    profile('Case',[(-211,7),(211,7),(211,76),(204,G),(-211,G)],-203.7,203.7,'body',2.4,3); rbox('Top',0,G-.4,-3.6,399,1.0,410,'face',.4,1)
    # left: sockets for computers, microphones and their effects
    for i,x in enumerate((-176.6,-131.4)):
        rbox('Socket rim',x,G+.4,-175.6,34,1.6,24,'keyrim',.6,1); rbox('Socket well',x,G+.9,-175.6,31,1.2,21,'well',.3,1); rbox('Socket B',x-8,G+1.7,-177.6,11,1.4,10,'port',.8,1); rbox('Socket B hole',x-8,G+2.2,-177.6,7.6,.8,6,'seam',.3,1); rbox('Socket C',x+9,G+1.6,-174,9,1.2,3,'port',.5,1); rbox('Shutter',x,G+1.8,-167.2,31,1.4,4,'body',.4,1); M.text('AB'[i],x,-192,3.6)
    M.text('MIC',-176.6,-155.5,3.2); M.line(-153.6,-153,-153.6,182,w=.5)
    for n,t,z,lo,hi in (('mic1','1',-140,'-∞','0'),('mic2','2',-115.6,'-∞','0'),('michi','HI',-88,'-12','+12'),('miclow','LOW',-63.8,'-12','+12')): M.knob(n,-176.6,z,6.2,.5 if 'm' not in t and z>-100 else .12,lo,hi); M.text(t,-190.5,z,2.8)
    M.text('LEVEL',-161.6,-127.6,2.4); M.text('EQ',-161.6,-75.6,2.6)
    M.text('TALKOVER',-176.6,-46.6,2.8); M.round('talkover',-176.6,-37.7,3.0,ring=(3.4,4.6)); M.text('MIC FX',-176.6,-23.6,3.1); M.line(-176.6,-8,-176.6,2); M.line(-176.6,12,-176.6,22); M.line(-176.6,33,-176.6,40)
    for n,z,l in (('micecho',-13.7,'ECHO'),('micpitch',7,'PITCH'),('megaphone',27.5,'MEGA-\nPHONE')): M.key(n,-176.6,z,12.4,7.6,l,2.3)
    M.knob('micfx',-176.6,56,6.8,.5,'LOW','HI','PARAMETER',2.7,arc=True); M.text('MIC REVERB',-176.6,79.6,2.9); M.key('micreverb',-176.6,89.6,12.4,7.6,'ON',2.6); M.knob('reverb',-176.6,114.6,6.8,.12,'MIN','MAX','PARAMETER',2.7,arc=True)
    M.text('BEAT FX',-176.6,139.4,2.3); rbox('Lamp',-176.6,G+.3,146,4.4,.9,2.8,'well',.3,1); M.d['lamps']['fxlampMic'] = [-176.6,146,3.4,1.9,G+.8]; M.text('MIC',-176.6,156.6,3.0); M.text('– PUSH TO TALK',-176.6,161.4,2.2); M.round('micon',-176.6,172,5.0,'ON',2.8,ring=(5.4,6.6))
    # second column: colour effects and headphones
    for n,z,t,l in (('phantom',-140,'– ON / OFF','+48V'),('bluetooth',-115,'BLUETOOTH','ᛒ'),('midi',-88.5,'MIDI  ON / OFF','▬'),('midistart',-68,'START / STOP','▶/■')): M.key(n,-128.8,z,12.4,7.6,l,2.5); M.text(t,-128.8,z-8.4,2.4)
    M.text('SOUND COLOR FX',-128.8,-54.4,3.0); M.text('CENTER LOCK',-133,-46,2.5); rbox('Lock lamp',-114,G+.3,-46,5,.9,3.2,'well',.3,1); M.d['lamps']['lock'] = [-114,-46,4,2.2,G+.8]; M.text('OFF • • ON',-128.8,-40.6,2.2); M.switch('centerlock',-128.8,-34,14,8.4,1,2)
    for n,x,z,l in (('space',-139.4,-13.7,'SPACE'),('dubecho',-118.4,-13.7,'DUB\nECHO'),('crush',-139.4,7,'CRUSH'),('sweep',-118.4,7,'SWEEP'),('noise',-139.4,27.5,'NOISE'),('filter',-118.4,27.5,'FILTER')): M.key(n,x,z,12.4,7.6,l,2.4)
    M.knob('parameter',-128.8,56,6.8,.5,'MIN','MAX','PARAMETER',2.7)
    for s,x,z0 in (('A',-128.8,79.6),('B',96,60)):
        M.text('HEADPHONES '+s,x,z0,3.2); dx = 10.5; q = 89.6 if s=='A' else 69.6
        M.key('link'+s,x-dx,q,11.6,7.6,'LINK\nCUE',2.3); M.key('split'+s,x+dx,q,11.6,7.6,'MONO\nSPLIT',2.3)
        M.knob('mix'+s,x,114.6 if s=='A' else 91,6.6 if s=='A' else 5.6,.3,'CUE','MASTER','MIX',2.7); M.knob('level'+s,x,143 if s=='A' else 115,6.6 if s=='A' else 5.6,.6,'-∞','0','LEVEL',2.7)
    M.text('PHONES A',-128.8,161.4,3.0)
    lathe('Mini jack',[(3.8,G),(3.8,G+1.4),(3.0,G+1.8),(1.8,G+1.8),(1.8,G-.0),(0,G+.02)],'alu',24,-128.8,0,173.6); lathe('Jack',[(6.0,G),(6.0,G+1.6),(5.0,G+2.2),(3.3,G+2.2),(3.3,G),(0,G+.02)],'alu',28,-128.8,0,191.6)
    # four channels
    M.line(-101,58,66,58,w=.7); M.line(-107,-88,-107,72,w=.5); M.line(72,-193,72,183,w=.5); M.line(117,-193,117,185,w=.5)
    for i in range(4):
        x = round(-80+42.93*i,1); n = str(i+1)
        if i:
            for a,b in ((-184,-153),(-49,-29),(-22,50),(60,72),(126,160)): M.line(round(x-22.4,1),a,round(x-22.4,1),b,w=.4)
        M.knob('input'+n,x,-172.8,5.8,.5,dots=0)
        for t,a,q in (('A',-1.45,12.5),('B',-.98,12.5),('DIGITAL',-.55,12.4),('LINE',0,10.6),('PHONO',.58,12.4),('RETURN',1.02,14.6),('USB',1.45,13)): M.text(t,round(x+q*sin(a),1),round(-172.8-q*cos(a)*.95,1),1.9); M.line(x+7.2*sin(a),-172.8-7.2*cos(a),x+8.8*sin(a),-172.8-8.8*cos(a),w=.4)
        M.text(n,x-12.4,-157.6,9.5)
        M.knob('trim'+n,x,-143.9,5.6,.6,'-∞','+9','TRIM',2.7); M.text('EQ/',x-9.4,-129.4,2.2); M.text('ISO',x-9.4,-126.2,2.2)
        for m,z,t in (('high',-113,'HI'),('mid',-80.5,'MID'),('low',-47.9,'LOW')): M.knob(m+n,x,z,7.0,.5,'-26/-∞','+6',t,2.9)
        M.text('COLOR',x,-21.2,3.0); M.patch(x,-16.7,7.4,2.6); M.text('LOCK',x,-16.7,1.9,'k'); M.knob('color'+n,x,-2.8,8.8,.5,'LOW','HI',arc=True)
        # its level, fifteen lamps
        mx = round(x-20,1); rbox('Meter',mx,G+.3,-102.6,3.8,1.2,99.4,'glass',.4,1); M.d['meters'][n] = [mx,-55.6,-6.7,15,2.2,5.0,round(G+.95,2)]
        for k,v in enumerate(('12','9','6','3','0','-3','-6','-9','-12','-15','-18','-21','-24','-27','-30','dB')): M.text(v,mx+4.8,round(-148.4+k*6.44,1),1.9,'g')
        M.text('A',x-9,25.8,1.9,'g'); M.text('B',x+10.4,25.8,1.9,'g'); M.key('cueA'+n,x-9,33,16.6,7.4,'CUE',3.0); M.key('cueB'+n,x+10.4,33,10.4,7.4,'CUE',2.6)
        rbox('Lamp',x-8.3,G+.3,48,4.4,.9,2.8,'well',.3,1); M.d['keys']['fxlamp'+n] = [x-8.3,48,3.4,1.9,G+.8,0]; M.text('BEAT FX',x+3.2,48,2.3)
        M.slot('vol'+n,x,99.8,50.6,reach=22)
        for k in range(11): z = 78+k*4.4; M.line(x-14,z,x-2.2,z,w=.7 if k in (0,3,7,10) else .35); M.line(x+2.2,z,x+14,z,w=.7 if k in (0,3,7,10) else .35); M.text(str(10-k),round(x+20.6,1),round(z,1),2.2) if i<3 else None
        M.text('A   THRU   B',x,142,2.5); M.text('•  •  •',x,145,1.8); M.switch('assign'+n,x,151.6,16.4,10.6,(0,2)[i%2])
    M.line(-88,162.5,-88,164.6,-36,164.6,w=.4); M.line(5,164.6,57,164.6,57,162.5,w=.4); M.text('CROSSFADER ASSIGN',-15.6,164.8,2.9)
    M.slot('cross',-15.6,188.6,55,False,reach=22.6,cap=(20.6,11.6))
    for k in range(11): x = -38.1+k*4.5; M.line(x,176.6,x,186.4,w=.4); M.line(x,190.8,x,200.6,w=.4)
    M.text('❮ A',-56.4,188.6,4.4); M.text('B ❯',25.6,188.6,4.4)
    # master, booth, second headphones, curves
    M.text('MASTER',96,-198,3.8); M.knob('master',96,-180,7.0,.72,'-∞','+5dB','LEVEL',2.6); M.d['lamps']['clip'] = [96,-162.6,12,3.4,G+.4]; M.patch(96,-162.6,12,3.4,'r'); M.text('CLIP',96,-162.6,2.4)
    for n,x in (('L',86.6),('R',105.4)): rbox('Meter',x,G+.3,-103.6,3.8,1.2,99.4,'glass',.4,1); M.d['meters'][n] = [x,-56.6,-6.7,15,2.2,5.0,round(G+.95,2)]
    for k,v in enumerate(('9','6','3','0','-3','-6','-9','-12','-15','-18','-21','-24','-27','-30','-33')): M.text(v,96,round(-148.2+k*6.5,1),2.0,'g')
    M.text('BOOTH EQ',96,-47.4,2.9); M.knob('boothhi',96,-36,4.8,.5,'-12','+6'); M.text('HI',82.6,-36,2.3); M.knob('boothlow',96,-16,4.8,.5,'-12','+6'); M.text('LOW',82.0,-16,2.3); M.knob('booth',96,8.4,6.8,.6,'-∞','0','BOOTH LEVEL',2.6)
    M.key('cueA5',88,33,16.6,7.4,'CUE',3.0); M.key('cueB5',107,33,10.4,7.4,'CUE',2.6); rbox('Lamp',88,G+.3,48,4.4,.9,2.8,'well',.3,1); M.d['lamps']['fxlampMaster'] = [88,48,3.4,1.9,G+.8]; M.text('BEAT FX',99.4,48,2.3)
    M.text('EQ CURVE',96,130.6,2.5); M.switch('eqcurve',96,138.4,15,9.6,2,2); M.text('ISO',84.6,138.4,2.4); M.text('EQ',107,138.4,2.4); M.text('CH FADER',96,150.4,2.5); M.switch('fadercurve',96,158.4,15,9.6,1); M.text('CROSSFADER',96,167.4,2.5); M.switch('crosscurve',96,178.6,15,9.6,1)
    # right: external loop, then BEAT FX from the display to the large button
    M.text('MULTI I/O',158.5,-198,3.6); M.text('SEND CH',131.6,-190.6,2.6); M.knob('sendch',131.6,-176,5.8,.4,dots=7); M.text('INSERT SOURCE',158.5,-190.6,2.2); M.text('RETURN',158.5,-186.6,2.0,'g'); M.switch('insertsource',158.5,-176,8,14,0,2,True); M.text('USB',158.5,-166,2.0,'g'); M.text('USB',182.6,-190.6,2.8)
    rbox('Socket rim',182.6,G+.4,-176,19,1.6,22,'keyrim',.6,1); rbox('Socket well',182.6,G+.9,-176,16,1.2,19,'well',.3,1); rbox('Socket A',182.6,G+1.6,-176,6,1.2,13.4,'port',.4,1); rbox('Socket A hole',182.6,G+2.0,-176,2.4,.8,10.6,'seam',0)
    M.knob('sendlevel',131.6,-147,6.8,.5,'-∞','0','SEND LEVEL',2.5); M.text('INSERT',158.5,-157.4,2.7); M.round('insert',158.5,-147,4.6,ring=(5.2,6.8))
    M.line(125,-128,193,-128,w=.6); rbox('Display rim',158.8,G+.5,-98,61.6,1.6,45.6,'glass',.8,2); M.d['display'] = [158.8,-98.4,54,40.4,round(G+1.4,2)]
    M.line(125,-68.4,193,-68.4,w=.6); M.text('X-PAD',158.8,-64.4,2.9); rbox('Pad rim',159.2,G+.6,-53.4,67.6,2.0,15.6,'darkalu',.8,2); rbox('Pad',159.2,G+1.3,-53.4,64,1.4,11.6,'glass',.5,2); M.d['xpad'] = [159.2,-53.4,60,10,round(G+2.05,2)]
    M.key('beatless',141.6,-32.6,16,7.4,'◀',3.4); M.key('beatmore',176.2,-32.6,16,7.4,'▶',3.4); M.text('BEAT',158.9,-32.6,3.0)
    M.text('AUTO',139,-23.4,2.3); M.text('/ TAP',139,-20.2,2.3); M.round('autotap',139,-12.6,3.0,ring=(3.4,4.4)); M.round('tap',158.5,-15,5.8,'TAP',3.0,ring=(6.6,8.6)); M.text('QUANTIZE',178,-23.4,2.3); M.text('– UTILITY',178,-20.2,2.1); M.round('fxquantize',178,-12.6,3.0,ring=(3.4,4.4)); M.patch(178,-5.4,11,3); M.text('WAKE UP',178,-5.4,1.9,'k')
    M.line(125,-1.8,193,-1.8,w=.6); M.text('FX FREQUENCY',158.5,2.2,2.8)
    for n,x,l in (('fxlow',139,'LOW'),('fxmid',158.5,'MID'),('fxhigh',178,'HI')): M.key(n,x,9.8,12.6,7.6,l,2.9)
    M.knob('fxkind',158.5,35.4,6.8,.0,dots=0); M.d['effects'] = names = ['DELAY','ECHO','PING PONG','SPIRAL','HELIX','REVERB','FLANGER','PHASER','FILTER','TRIPLET FILTER','TRANS','ROLL','TRIPLET ROLL','MOBIUS']
    for k,t in enumerate(names):
        a = (k/13-.5)*5.2; M.line(158.5+8.3*sin(a),35.4-8.3*cos(a),158.5+9.9*sin(a),35.4-9.9*cos(a),w=.4)
        zs = (45.8,41.8,37.7,33.6,29.6,25.6,21.8); xs = (152,149,147.4,147.6,148.6,152,157); j = k if k<7 else 13-k
        M.text(t,xs[j] if k<7 else round(317-xs[j],1),zs[j],2.05,'w','r' if k<7 else 'l')
    for i in range(4): M.key('to'+'1234'[i],134.6+16*i,65,9,5.4,'1234'[i],3.0); M.key('to'+('Mic','A','B','Master')[i],134.6+16*i,83.6,9,5.4,('MIC','CF.A','CF.B','MST')[i],2.2)
    M.text('CH SELECT',158.5,74.3,2.8); M.text('TIME',158.5,100,2.9); M.knob('time',158.5,112,6.8,.5,dots=0); M.knob('depth',158.5,146.6,7.0,.6,'MIN','MAX','LEVEL / DEPTH',2.8); M.text('ON / OFF',158.5,166.8,2.9); M.round('fxon',158.5,181.8,7.6,h=5,ring=(8.6,12.0),seg=40)
    # the back: rows of sockets, aerial
    with at(0,0,-211,0,pi):
        rbox('Back plate',0,46,.6,390,66,1.4,'face',.4,1)
        for i in range(4):
            for y in (30,50,68):
                for k in (0,1):
                    with at(-24+i*28+k*13,y,1.2,half): lathe('Phono',[(4.6,0),(4.6,2),(3.8,2.4),(3.8,8),(2.8,8),(2.8,1),(0,1)],'goldpin' if y>40 else 'port',14); lathe('Phono ring',[(4.8,2.0),(3.9,2.2)],'redring' if k else 'whitering',14,cap=False)
        for x,y in ((-60,60),(-90,60)):
            with at(x,y,1.0,half): lathe('XLR',[(12,0),(12,2.4),(10,3.2),(9,3.2),(9,.6),(0,.6)],'port',28)
        for x,y in ((120,60),(-60,30),(-90,30),(120,30),(142,30),(142,60)):
            with at(x,y,1.0,half): lathe('Jack',[(6.4,0),(6.4,1.6),(5.4,2.6),(3.4,2.6),(3.4,.4),(0,.4)],'alu',18)
        rbox('Mains',-168,48,1.4,30,22,2.4,'seam',1.4,2); rbox('Network',166,34,1.4,17,15,2.4,'port',.5,1); rbox('Network hole',166,33,2.4,12.6,10,1.4,'seam',.3,1)
        with at(176.6,70,4): lathe('Aerial foot',[(6,-6),(6,6),(4,8)],'rubber',16); pipe('Aerial',[(0,6,0),(0,24,0),(0,52,0)],[4.2,4.2,3.2],'rubber',n=12); ball('Aerial tip',0,52,0,3.2,'rubber',seg=10,rings=6)
    for x in (-150,-128):
        with at(x,38,211,half): lathe('Phones B',[(6.4,0),(6.4,1.2),(5.2,1.8),(3.2,1.8),(3.2,.2),(0,.2)],'alu',20)
pack('dj-mixer')

# ------------------------------------------------------------------ what moves; sized by the page
begin('dj-knob')
# Radius one; twelve ribs, a white line on top.
lathe('Skirt',[(1,0),(1,.16),(.94,.26),(.86,.30)],'capblack',28,cap=False); lathe('Knob',[(.84,.2),(.78,1.90),(.70,2.04),(0,2.06)],'capblack',28)
for i in range(12):
    a = tau*i/12+.13
    with at(.81*sin(a),1.12,.81*cos(a),0,a): rbox('Rib',0,0,0,.20,1.62,.12,'key',0)
rbox('Line',0,2.07,-.42,.13,.05,.72,'white',0); rbox('Line down',0,1.55,-.86,.13,1.0,.05,'white',0)
pack('dj-knob')
begin('dj-fader')
# Width, depth and height one.
with at(): profile('Cap',[(-.5,.16),(.5,.16),(.44,.86),(.16,.90),(.10,.80),(-.10,.80),(-.16,.90),(-.44,.86)],-.5,.5,'capblack',.03,2); rbox('Stripe',0,.815,0,.99,.03,.10,'white',0); rbox('Stem',0,.09,0,.10,.18,.14,'alu',0)
pack('dj-fader')
begin('dj-switch')
rbox('Slide',0,1.9,0,5.0,3.4,6.0,'darkalu',.7,2)
for k in (-1,0,1): rbox('Rib',k*1.3,3.65,0,.5,.5,5.0,'capblack',.1,1)
pack('dj-switch')
begin('dj-dial')
# The selector of the player, which turns for ever; its foot is the face.
with at(s=mm):
    lathe('Selector',[(10.6,7),(10.6,20),(9.4,22),(7.6,22),(7.0,21.2),(0,21.2)],'jogside',40)
    for i in range(20):
        a = tau*i/20
        with at(10.6*sin(a),14.5,10.6*cos(a),0,a): rbox('Rib',0,0,0,1.6,11.5,.9,'darkalu',.3,1)
pack('dj-dial')
(assets/'dj'/'gear.json').write_text(json.dumps(gear,separators=(',',':'),ensure_ascii=False)+'\n',encoding='utf-8')
