"""What stands in the ash of the hearth: the bamboo skewer, a slice of a large fish and an arm of an
octopus. Smaller fish stand there whole and are those of fishing.py. A slice lies like a fish, one unit
along x with its upper end to the left; the skewer stands on y=0. Run:
blender -b --factory-startup --python-exit-code 1 --python tools/blender/hearth.py"""
from pathlib import Path
exec((Path(__file__).parent/'casino.py').read_text(encoding='utf-8'))
fresh()
finishes.update({
    'bamboo': ('d8b777',0,.55,0), 'bamboodk': ('a8844a',0,.6,0), 'char': ('4a3626',0,.8,0),
    'flesh': ('f7e6d2',0,.5,0), 'flake': ('e3c4a6',0,.55,0), 'skinsilver': ('8d9aa3',.35,.34,0), 'skindark': ('4d5a64',.3,.36,0), 'blood': ('c98a78',0,.5,0),
    'octo': ('b9583f',0,.45,0), 'octodk': ('8a3a2c',0,.48,0), 'octocut': ('fbeee4',0,.45,0), 'sucker': ('f6d8c4',0,.5,0),
})

# Split bamboo, a little flat, the point up and the foot dark from the ash.
begin('yaki-skewer')
pipe('Skewer',[(0,-.08,0),(0,.10,0),(.002,.5,0),(0,.92,0),(0,1.0,0)],[.0125,.0125,.012,.0105,.002],'bamboo',n=7)
pipe('Foot',[(0,-.08,0),(0,.07,0),(0,.09,0)],[.0132,.0132,.0126],'char',n=7,caps=False)
for y in (.33,.71): pipe('Node',[(0,y-.008,0),(0,y,0),(0,y+.008,0)],[.0122,.0145,.0122],'bamboodk',n=7,caps=False)
pack('yaki-skewer')

# A slice through the back of a large fish: skin along the top edge, flakes in the flesh.
begin('yaki-fillet')
loop=spline([(-.33,-.20),(-.37,.02),(-.31,.19),(-.05,.235),(.22,.20),(.36,.08),(.33,-.13),(.10,-.215),(-.14,-.225)],5)
plate('Flesh',[loop],.150,'flesh',.034,3,-.075)
edge=[(x*1.012,y*1.02) for x,y in spline([(-.355,.03),(-.31,.19),(-.05,.235),(.22,.20),(.36,.07)],7,False)]
for i in range(len(edge)-1):
    (a,b),(c,d)=edge[i],edge[i+1]; long=sqrt((c-a)**2+(d-b)**2)
    with at((a+c)/2,(b+d)/2,0,0,0,atan2(d-b,c-a)): rbox('Skin',0,0,0,long*1.25,.018,.112,'skindark' if i%5==2 else 'skinsilver',.006,1)
for s in (-1,1):
    for k,(x,h) in enumerate(((-.24,.15),(-.13,.17),(-.01,.18),(.11,.17),(.22,.13))):
        pipe('Flake',spline([(x+.05,h,s*.0735),(x-.022,h*.35,s*.0765),(x-.022,-h*.4,s*.0765),(x+.045,-h*1.02,s*.0735)],4,False),.0052,'flake',n=5)
    pipe('Blood line',spline([(-.29,.045,s*.0745),(-.10,.070,s*.0765),(.12,.060,s*.0765),(.29,.020,s*.0735)],5,False),.0085,'blood',n=6)
pack('yaki-fillet',.6)

# One arm of the octopus, wound along the skewer.
begin('yaki-tako')
path=spline([(-.40,.02,0),(-.30,.10,.03),(-.17,.05,-.02),(-.06,-.09,.02),(.06,-.05,.03),(.15,.08,-.01),(.26,.06,.02),(.34,-.05,.02),(.43,-.03,.0),(.45,.06,.0),(.39,.08,0)],6,False); k=len(path)
wide=[.098*(1-i/k)**.72+.013 for i in range(k)]
pipe('Arm',path,wide,'octo',n=14)
with at(path[0][0]-.002,path[0][1],path[0][2],0,-half,0): lathe('Cut',[(0,-.012),(.080,-.012),(.090,0),(.080,.008),(0,.010)],'octocut',18)
for i in range(3,k-4,3):
    c=Vector(path[i]); t=(Vector(path[i+1])-Vector(path[i-1])).normalized(); side=Vector((-t.y,t.x,0)).normalized(); r=wide[i]
    if side.y>0: side=-side
    for s in (-1,1): ball('Sucker',*(c+side*r*.62+Vector((0,0,s*r*.74))),r*.31,'sucker',seg=10,rings=6,rz=r*.20)
    ball('Dark',*(c-side*r*.55+Vector((0,0,r*.72))),r*.22,'octodk',seg=8,rings=5,rz=r*.12)
pack('yaki-tako',.42)
save('hearth')
