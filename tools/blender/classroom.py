"""Sliding timber school doors and high corridor windows, facing +Z."""
from pathlib import Path
exec((Path(__file__).parent/'scenery.py').read_text(encoding='utf-8'))
oak,pale,trim,pane='885937','e7c48e','485858','99b8bf'
begin('Sliding classroom entrance')
box('Recess',0,1.404,0,2.49,2.81,.113,trim)
for s in [-1,1]:
    x=s*.584
    z=.081+s*.022
    box('Frame',s*1.217,1.396,.058,.107,2.792,.148,oak)
    box('Slide',x,1.203,z,1.138,2.328,.07,pale)
    box('Sash',x,1.57,z+.041,.98,1.308,.02,oak)
    box('Safety glass',x,1.57,z+.062,.921,1.226,.024,pane)
    for i in range(2):
        box('Glazing bar',x,1.359+i*.449,z+.082,.925,.035,.021,pale)
    for i in range(5):
        box('Vent',x,.22+i*.069,z+.054,.84,.025,.024,oak)
    box('Finger pull',s*.139,1.109,z+.09,.077,.361,.046,trim)
    box('Transom',x,2.58,.067,1.124,.324,.049,'cadbdb')
box('Rail',0,2.389,.097,2.41,.074,.116,oak)
box('Head',0,2.83,.092,2.624,.106,.168,oak)
box('Track',0,.022,.104,2.438,.043,.214,trim)
export('schoolslide',0)
begin('High classroom windows')
box('Frame',0,1.962,0,2.58,1.56,.135,oak)
for i in [-1,0,1]:
    box('Pane',i*.835,1.967,.073,.761,1.387,.025,'95abb0')
    box('Transom',i*.835,2.456,.103,.765,.055,.053,pale)
box('Shelf',0,1.164,0,2.68,.083,.359,pale)
export('schoolwindow',4)
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'classroom.blend'),compress=True)
