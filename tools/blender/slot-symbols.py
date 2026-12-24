"""Reel symbols of ネコポイ777, modelled and rendered one by one on a clear ground.
Run: blender -b --factory-startup --python tools/blender/slot-symbols.py -- <folder for the png files>
tools/slot-atlas.mjs puts them together as assets/slot-symbols.webp."""
import sys
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
out = Path(sys.argv[sys.argv.index('--')+1])
fresh()
finishes.update({'rose': ('f58a9c',0,.22,0), 'seven': ('ffbe3c',1,.2,0), 'sevenred': ('b80d18',0,.18,0), 'bellgold': ('f7b733',1,.2,0), 'scale': ('d95f12',0,.3,0),
                 'finlight': ('ffb545',0,.3,0), 'belly': ('ffe3ad',0,.35,0), 'sapphire': ('1f5fd0',0,.06,.2), 'gold': ('ffc04a',1,.2,0)})
made = []


def symbol(name):
    begin(name); made.append((name, group))


symbol('paw')
for l in paw_loops(0,-.02,.86,0,8,28):
    big=scaled(l,1); cx=sum(p[0] for p in l)/len(l); cy=sum(p[1] for p in l)/len(l); k=1.17 if len(l)>40 and abs(cx)<.05 and cy<0 else 1.27
    plate('Rim',[[(cx+(x-cx)*k,cy+(y-cy)*k) for x,y in l]],.16,'gold',.05,4,-.12)
    cushion('Pad',l,.03,.17,'rose',10)

symbol('fish')
body=spline([(.74,.02),(.55,.26),(.20,.40),(-.20,.34),(-.50,.08),(-.50,-.08),(-.20,-.36),(.20,-.42),(.55,-.28)],8)
cushion('Body',body,0,.26,'fishorange',14); cushion('Body',body,0,-.05,'fishorange',3)
cushion('Belly',spline([(.60,-.16),(.30,-.16),(-.10,-.14),(-.34,-.10),(-.12,-.30),(.20,-.37),(.50,-.26)],6),.125,.06,'belly',6)
with at(-.10,0,.0):
    plate('Tail',[spline([(-.36,.0),(-.62,.34),(-.86,.40),(-.74,.04),(-.86,-.36),(-.60,-.32)],6)],.12,'finlight',.045,4,-.03)
    for a in (-.34,-.14,.10,.30): pipe('Tail ray',[(-.44,a*.2,.092),(-.62,a*.65,.10),(-.76,a*.95,.092)],.016,'scale',n=8)
plate('Fin',[spline([(.36,.30),(.10,.62),(-.24,.60),(-.30,.24)],6)],.10,'finlight',.04,4,-.04)
plate('Fin',[spline([(.24,-.34),(.02,-.60),(-.20,-.56),(-.16,-.26)],6)],.10,'finlight',.04,4,-.04)
plate('Side fin',[spline([(.10,-.04),(-.18,.10),(-.30,-.06),(-.12,-.20)],6)],.07,'finlight',.03,4,.23)
for i in range(4):
    for j in range(3):
        x,y=.14-i*.145+(j%2)*.07,.19-j*.15
        if x>-.36: pipe('Scale',[(x+.055*cos(a),y+.07*sin(a),.262-.30*(x*x*.6+y*y)) for a in (half+pi*q/8 for q in range(9))],.011,'scale',n=6)
pipe('Gill',[(.33+.05*cos(a),.0+.24*sin(a),.235) for a in (half+pi*q/12 for q in range(13))],.016,'scale',n=8)
ball('Eye white',.50,.085,.195,.10,'white',.115,.05,28,16); ball('Eye',.515,.085,.225,.064,'eye',.078,.035,24,14); ball('Spark',.54,.12,.258,.022,'spark',seg=12,rings=8)
pipe('Mouth',[(.735,-.05,.05),(.68,-.10,.10),(.60,-.115,.14)],.014,'brown',n=8)

symbol('yarn')
ball('Core',0,-.02,0,.66,'yarn',seg=48,rings=30)
for tilt,turn,n,c in ((.5,.3,9,'yarn'),(-.75,.2,8,'yarnlight'),(1.35,-.5,6,'yarn')):
    with at(0,-.02,0,tilt,0,turn):
        for i in range(n):
            h=(i-(n-1)/2)*.105; r=sqrt(max(.01,.69**2-h*h))
            pipe('Strand',[(r*cos(a),h,r*sin(a)) for a in (tau*q/56 for q in range(56))],.052,c,True,10)
pipe('Loose end',spline([(.30,-.62,.30),(.52,-.74,.32),(.72,-.66,.24),(.86,-.74,.18),(.96,-.68,.16)],10,False),.05,'yarnlight',n=12)

symbol('bell')
with at(0,-.04,0,.10):
    lathe('Bell',[(.66,-.46),(.70,-.42),(.68,-.36),(.58,-.26),(.50,-.08),(.46,.16),(.38,.38),(.24,.52),(.10,.57),(0,.58)],'bellgold',72,angle=3)
    for h,r in ((-.27,.595),(.14,.468)): pipe('Band',[(r*cos(a),h,r*sin(a)) for a in (tau*q/64 for q in range(64))],.022,'deepgold',True,10)
    pipe('Loop',[(.12*cos(a),.67+.13*sin(a),0) for a in (tau*q/32 for q in range(32))],.042,'bellgold',True,12)
    ball('Clapper',0,-.52,.10,.17,'deepgold',.15,seg=32,rings=20)
    pipe('Bow',spline([(-.05,.60,.22),(-.34,.76,.20),(-.46,.58,.20),(-.30,.48,.24)],8),.055,'ribbon',True,12)
    pipe('Bow',spline([(.05,.60,.22),(.34,.76,.20),(.46,.58,.20),(.30,.48,.24)],8),.055,'ribbon',True,12); ball('Knot',0,.59,.25,.085,'ribbon',seg=24,rings=14)


def crown(s=1, points=5):
    lathe('Band',[(.62*s,-.40*s),(.65*s,-.37*s),(.65*s,-.20*s),(.62*s,-.17*s),(.58*s,-.17*s),(.58*s,-.40*s)],'gold',72)
    n=120; v,f=[],[]
    for i in range(n):
        a=tau*i/n; q=a*points/pi/2%1; tip=(1-abs(q-.5)*2)**1.25
        r=.62*s
        for rr,h in ((r,-.20*s),(r*(1+.16*tip),(-.10+.62*tip)*s),(r*(1+.16*tip)-.035*s,(-.10+.62*tip)*s),(r-.035*s,-.20*s)): v.append((rr*sin(a+pi/points),h,rr*cos(a+pi/points)))
    for i in range(n):
        j=(i+1)%n
        for k in range(4): f.append((i*4+k,j*4+k,j*4+(k+1)%4,i*4+(k+1)%4))
    mesh('Points',v,f,'gold',1.0)
    for i in range(points):
        a=tau*i/points; ball('Pearl',.72*s*sin(a),.58*s,.72*s*cos(a),.085*s,'gold',seg=24,rings=14)
        ball('Gem',.655*s*sin(a),-.285*s,.655*s*cos(a),.075*s,'ruby' if i%2==0 else 'sapphire',seg=20,rings=12)
        ball('Drop',.665*s*sin(a),.10*s,.665*s*cos(a),.055*s,'ruby',.09*s,seg=20,rings=12)
    ball('Lining',0,-.12*s,0,.56*s,'velvet',.42*s,seg=40,rings=20)


symbol('crown')
with at(0,-.10,0,.20): crown(1.12)

symbol('cat')
f=[(-.66,.10),(-.72,-.16),(-.56,-.46),(-.24,-.60),(.24,-.60),(.56,-.46),(.72,-.16),(.66,.10),(.62,.34),(.60,.70),(.38,.56),(.20,.38),(-.20,.38),(-.38,.56),(-.60,.70),(-.62,.34)]
loop=spline(f,8); plate('Outline',[[(x*1.05,y*1.05) for x,y in loop]],.10,'brown',.04,3,-.12)
head=cushion('Head',loop,-.03,.30,None,16)
for m in ('white','orange','brown'): head.data.materials.append(material(m))
for p in head.data.polygons:
    x,y=p.center.x,p.center.z
    if y>.02+.05*sin(x*9) and abs(x)>.15+.22*max(0,.22-y): p.material_index=2 if x<0 else 1
for s in (-1,1):
    cushion('Ear',spline([(s*.53,.58),(s*.40,.44),(s*.42,.30),(s*.54,.32)],6),.06,.07,'pink',5)
    ball('Eye',s*.27,-.06,.235,.115,'eye',.145,.06,32,20); ball('Iris',s*.27,-.09,.262,.078,'amber',.085,.045,24,14); ball('Pupil',s*.27,-.06,.280,.05,'eye',.08,.035,24,14)
    ball('Spark',s*.27+.04,.0,.305,.034,'spark',seg=16,rings=10); ball('Spark',s*.27-.04,-.11,.305,.017,'spark',seg=12,rings=8)
    ball('Cheek',s*.10,-.29,.235,.135,'white',.10,.075,28,16); ball('Blush',s*.46,-.25,.17,.09,'blush',.05,.03,20,12)
    for j in (-1,0,1): pipe('Whisker',[(s*.24,-.29+.02*j,.30),(s*.52,-.27+.06*j,.29),(s*.82,-.27+.13*j,.20)],[.013,.012,.005],'black',n=8)
    pipe('Mouth',spline([(0,-.31,.31),(s*.05,-.36,.31),(s*.12,-.35,.30)],6,False),.014,'brown',n=8)
ball('Nose',0,-.25,.315,.045,'pink',.032,.03,20,12)
with at(0,.60,.10,.14): crown(.37)

symbol('seven')
g=[(-.50,.70),(.54,.70),(.54,.44),(.30,.10),(.16,-.24),(.12,-.72),(-.26,-.72),(-.20,-.26),(-.02,.12),(.16,.36),(-.22,.36),(-.30,.22),(-.50,.22)]
with at(0,0,0,0,-.18):
    plate('Edge',[[(x*1.12+.0,y*1.09) for x,y in g]],.16,'sevenred',.04,4,-.20)
    plate('Seven',[g],.24,'seven',.07,6,-.06)
    for x,y,r in ((.40,.58,.05),(-.40,.58,.04)): plate('Star',[star(x,y,r)],.03,'spark',.008,1,.18)
symbol('medal')
r=.80
with at(rx=half): lathe('Medal',[(0,.0),(r,.0),(r*1.02,.03),(r*1.02,.13),(r,.16),(r*.92,.16),(r*.89,.12),(r*.70,.12),(r*.68,.15),(r*.64,.15),(r*.62,.12),(0,.12)],'gold',96)
for l in paw_loops(0,-.05,.56,0,8,24): cushion('Paw',l,.12,.09,'gold',8)
for i in range(12): plate('Star',[star(r*.795*sin(i*tau/12),r*.795*cos(i*tau/12),.065,.42,-i*tau/12)],.03,'gold',.008,1,.12)

s=bpy.context.scene
cam=bpy.data.objects.new('Camera',bpy.data.cameras.new('Camera')); s.collection.objects.link(cam); s.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=2.02; cam.location=(0,-6,0); cam.rotation_euler=(half,0,0)
for p,energy,size,c in (((-2.6,3.4,4),420,2.4,(1,.95,.88)),((3,1.2,3.4),190,1.6,(1,.88,.74)),((0,-3,2.4),90,2.4,(1,.7,.5)),((0,2.6,-3),200,2,(.85,.9,1))):
    l=bpy.data.lights.new('Light','AREA'); l.energy,l.size,l.color=energy,size,c; o=bpy.data.objects.new('Light',l)
    o.location=(p[0],-p[2],p[1]); o.rotation_euler=(-Vector(o.location)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o)
# Bright and dark bands for the gold to reflect.
w=bpy.data.worlds.new('World'); s.world=w; w.use_nodes=True; t=w.node_tree; bg=t.nodes['Background']
co=t.nodes.new('ShaderNodeTexCoord'); sep=t.nodes.new('ShaderNodeSeparateXYZ'); ramp=t.nodes.new('ShaderNodeValToRGB')
t.links.new(co.outputs['Generated'],sep.inputs[0]); m=t.nodes.new('ShaderNodeMapRange'); m.inputs[1].default_value=-1; t.links.new(sep.outputs['Z'],m.inputs[0]); t.links.new(m.outputs[0],ramp.inputs[0]); t.links.new(ramp.outputs[0],bg.inputs[0])
e=ramp.color_ramp.elements; e[0].position,e[0].color=0,(.10,.045,.02,1); e[1].position,e[1].color=1,(1,.94,.84,1)
for at_,c in ((.36,(.42,.24,.12,1)),(.43,(.14,.07,.04,1)),(.48,(1,.86,.62,1)),(.56,(.92,.80,.62,1)),(.74,(.40,.32,.26,1))):
    n=e.new(at_); n.color=c
bg.inputs[1].default_value=.9
s.render.engine='CYCLES'; s.cycles.samples=96; s.cycles.use_denoising=True; s.render.film_transparent=True
s.view_settings.view_transform='Standard'
s.render.resolution_x=s.render.resolution_y=512; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
for name,g in made:
    for n,o in made: o.hide_render=n!=name
    s.render.filepath=str(out/(name+'.png')); bpy.ops.render.render(write_still=True)
for _,o in made: o.hide_render=False
for i,(_,o) in enumerate(made):
    for q in o.objects: q.location.x+=i*2.4
save('slot-symbols')
