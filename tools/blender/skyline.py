"""Blender -b --factory-startup --python tools/blender/skyline.py"""
from pathlib import Path
exec((Path(__file__).parent/'scenery.py').read_text(encoding='utf-8'))

# Reuse the same shell dimensions at both detail levels to avoid jumps.
slate,cedar,frame,window='34455c','764c40','594752','456782'
for n,(name,h,wall) in enumerate([('machiya',4.96,'ecd3b2'),('mansion',9.48,'cea28a'),('tower',15.36,'9babbc')]):
    for far in [False,True]:
        key=name+('-low' if far else '')
        begin(key)
        box('Stucco',0,h/2,0,5.3,h,4.5,wall)
        if not n:
            for s in [-1,1]:
                for x in [-2.55,2.55]: box('Hinoki',x,h/2,2.28*s,.16,h,.14,cedar)
                beam('Roof ridge',(s*2.93,h+1.25,0),(0,h+1.25,0),.21,slate)
                roof=box('Kawara',0,h+.54,s*1.35,5.92,.19,3.13,slate)
                # Tilt around the ridge along X, in Blender coordinates.
                pivot=(0,-s*1.35,h+.54)
                for v in roof.data.vertices: v.co-=Vector(pivot)
                roof.location=pivot
                roof.rotation_euler.x=s*.47
            extrude('Gable',[(-2.24,h),(2.24,h),(0,h+1.18)],0,5.31,wall).rotation_euler.z=pi/2
            box('Eaves',0,2.64,2.51,5.7,.16,.95,slate)
        else:
            box('Parapet',0,h,0,5.57,.24,4.78,stone)
            box('Stairhead',-1,h+.62,-.45,2.01,1.2,2.25,slate)
            box('Service tank',1.31,h+.46,.51,1.26,.89,1.47,'bec4c6')
            if not far:
                beam('TV aerial',(-1,h+1,-.12),(-1,h+2.9,-.12),.048,ink)
                box('Antenna',-1,h+2.8,-.12,1.1,.038,.048,ink)
        for i in range(1,[2,4,7][n]):
            y=1.18+i*[2.42,2.34,2.18][n]
            for j,x in enumerate([-1.65,0,1.65]):
                colour=window if (i+j+n)%3==1 else glass
                box('Sash',x,y,2.286,1.24,1.18,.088,colour)
                box('East window',2.66,y,x,.045,1.02,1.03,colour if n else frame)
                if not far:
                    for dx in [-.65,0,.65]: box('Frame',x+dx,y,2.35,.061,1.27,.065,frame)
                    box('Sill',x,y-.63,2.38,1.43,.081,.29,cedar)
            if n!=2:
                box('Balcony',0,y-.88,2.52,5.38,.235,.83,stone if n else cedar)
                box('Railing',0,y-.106,2.93,5.29,.077,.077,ink)
                if not far:
                    for j in range(-9,10): box('Spindle',j*.28,y-.49,2.93,.044,.76,.044,ink)
            if far: continue
            box('Condenser',2.87,y-.59,-.82,.49,.62,.94,'e8e1cf')
            for j in range(4): box('Vent',3.12,y-.8+j*.124,-.82,.035,.04,.71,slate)
        box('Entry',-.95,1.092,2.285,1.37,2.18,.094,ink)
        box('Shop window',.96,1.26,2.28,1.69,1.51,.082,glass)
        box('Shop sign',0,2.39,2.34,3.87,.39,.24,ink if n else cedar)
        if not far:
            for j in range(-4,5): box('Sliding lattice',-.95+j*.14,1.06,2.35,.045,2.13,.047,cedar)
            for j in range(-5,6):
                box('Noren',j*.34,1.98,2.76,.322,.49,.037,('a54a37' if n else '175277') if j%3 else cream)
            box('Rain hood',0,2.19,2.57,4.36,.11,.8,frame)
            box('Blade sign',2.36,2.95,2.66,.13,1.48,.84,'b9403c')
        export(key,(n-1)*8)
        for o in group.objects: o.location.y+=8 if far else 0
bpy.ops.wm.save_as_mainfile(filepath=str(assets/'skyline.blend'),compress=True)
