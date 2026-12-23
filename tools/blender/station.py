"""Blender -b --factory-startup --python tools/blender/station.py"""
from pathlib import Path
exec((Path(__file__).parent/'scenery.py').read_text(encoding='utf-8'))
teal,steel,ash,navy='0c7973','a4b4b7','736e67','142d41'
begin('Nine steps up from platform to the concourse')
for i in range(9):
    y=.19*(i+1)
    z=-.38*i
    box('Granite riser',0,y-.091,z-.19,2.76,.182,.38,'827e79')
    box('Tread',0,y-.018,z-.186,2.76,.036,.384,'c5bdb0')
    box('Contrast strip',0,y-.02,z+.012,2.76,.04,.028,'ffcc45' if i in (0,8) else 'f5ead5')
    for k in range(2):
        box('Nonslip insert',0,y+.003,z-.042-.047*k,2.71,.006,.028,'383e44')
for s in [-1,1]:
    for j in range(6):
        z=-j*.76
        box('Enamel lining',s*1.41,1.76,z-.38,.09,6.18,.752,'e1ded0' if j%2 else 'ede7d9')
    for dy,w,c in [(1.72,.165,teal),(1.59,.046,'cc953e'),(.968,.063,steel),(.68,.045,steel),(-.075,.22,ash)]:
        x=s*(1.201 if c==steel else 1.341)
        beam('Rail or band',(x,dy,0),(x,dy+1.71,-3.42),w,c)
        box('Landing extension',x,dy+1.71,-3.98,w,w,1.12,c)
    for n in [0,3,6,9]:
        z=-n*.38
        y=n*.19
        box('Rail bracket',s*1.29,y+.928,z,.173,.054,.044,iron)
        box('Rail post',s*1.2,y+.467,z,.051,.94,.046,steel)
box('Upper landing',0,1.665,-4.04,2.775,.09,1.24,'c7bfb1')
box('Warning mat',0,1.716,-3.79,2.32,.012,.31,'ffb31a')
for n in range(16):
    box('Raised guide',-.99+.132*n,1.732,-3.79,.061,.021,.246,'ffda52')
for z in [-.87,-2.71,-4.25]:
    box('Recess',0,4.13+(-z*.42),z,2.77,.16,.32,navy)
    box('Tube',0,4.04+(-z*.42),z,1.96,.049,.164,'glow_fffaed')
export('rail-stair',0)

begin('Ticket vending machine')
box('Enamel body',0,1.042,0,1.158,2.084,.688,'d6ddd7')
box('Toe recess',0,.115,.348,1.16,.23,.035,navy)
box('Service cover',0,.505,.35,1.05,.505,.038,steel)
box('Machine face',0,1.26,.36,1.058,.986,.069,navy)
box('Panel',-.124,1.431,.406,.68,.464,.019,'glow_94dcf7')
for i in range(3):
    for j in range(2):
        box('Touch key',-.33+i*.212,1.348+j*.152,.428,.169,.114,.022,'fdfaf1' if j==0 else '339491')
box('Coins',.34,1.515,.414,.176,.041,.058,'glow_ffe981')
box('Paper slot',.341,1.27,.43,.22,.075,.074,steel)
box('Ticket tray',-.199,.954,.486,.485,.065,.239,teal)
box('Return slot',.288,.97,.425,.256,.134,.071,'d19655')
box('Green lintel',0,1.902,.37,1.122,.254,.064,teal)
export('rail-machine',5)

begin('Staff access')
box('Door jamb',0,1.254,0,1.51,2.51,.128,navy)
box('Steel door',0,1.205,.076,1.35,2.41,.084,'879c9f')
box('Vision frame',0,1.77,.129,.81,.693,.046,steel)
box('Wired glass',0,1.77,.162,.717,.609,.039,'304458')
for i in range(6):
    box('Vent',0,.291+i*.061,.134,.876,.036,.043,'475b63')
box('Handle',.462,1.04,.205,.234,.034,.077,cream)
export('rail-access',8)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'station.blend'),compress=True)
