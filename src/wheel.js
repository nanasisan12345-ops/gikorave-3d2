import { T, Kit, half, TAU, label, flat } from './art.js'
import { railing } from './seaside.js'
import { wheel, cabin, wheelTurn } from './attractions.js'
import { brass, iron } from './props.js'
import { wharf } from './town.js'
import { keen, lampString } from './night-light.js'

export function observationWheel(k,scene,g) {
  const {x,y,z,radius, cabins}=wheel
  const pearl='#fff4e0', teal='#185569', gold='!#ffda88'
  const base=wharf.level
  // The entire swept volume is fenced. Only the ride can enter it.
  g.block(x,z,4.87,9.5,y+radius+.4,base)
  k.box(x,base+.062,z,4.86,.124,9.5,teal)
  k.box(x,base+.139,z,4.78,.045,9.41,'#ca9469')
  for (const s of [-1,1]) {
    railing(k,x-2.42,z+4.73*s,x+2.42,z+4.73*s,4)
    railing(k,x-2.42,z+4.73*s,x-2.42,z+1.08*s,3)
  }
  railing(k,x+2.42,z-4.73,x+2.42,z+4.73,7)
  for(const s of [-1,1]){
    k.group(x-2.58,base,z+s*2.77,s===1?.29:Math.PI-.29,()=>{
      k.box(0,1.54,0,.084,3.08,.081,teal)
      k.box(0,2.75,0,1.9,.54,.108,brass)
      k.plane(0,2.75,-.06,1.82,.48,label('観覧車',pearl,teal),Math.PI)
      k.plane(0,2.75,.06,1.82,.48,label('↑ 観覧車',pearl,teal))
    })
  }
  k.group(x-2.44,base,z,-half,()=>{
    for(const s of [-1,1]) k.box(1.1*s,1.38,0,.103,2.76,.112,teal)
    k.box(0,2.54,0,2.82,.694,.189,brass)
    k.plane(0,2.54,.105,2.74,.62,label('観覧車 のりば',pearl,teal,104))
    k.box(0,2.95,0,2.99,.11,.43,teal)
    k.ground(0,.032,1.96,2.15,.57,label('↑  のりば',teal,'#ffe4a3'))
    k.light(0,0,1.13,4.8,3.34)
    for (let i=0;i<2;i++) for(const s of [-1,1])
      k.beam([0,.022,.55+i*.51],[s*.41,.022,.83+i*.51],.073,gold)
  })
  const legs=new T.Group(), supports=new Kit(legs)
  scene.add(legs)
  supports.cyl(x,y,z,.32,4.5,brass,16,.32,0,half)
  for(const s of [-1,1]){
    for(const u of [-1,1]) {
      const foot=[x+2.03*s,base+.13,z+2.91*u],top=[x+1.91*s,y,z]
      supports.beam(foot,top,.195,pearl)
      supports.beam([foot[0]+s*.1,foot[1],foot[2]],[top[0]+s*.1,y,z],.049,gold)
      supports.box(foot[0],base+.3,foot[2],.53,.46,.53,teal)
    }
    supports.cyl(x+2.18*s,y,z,.68,.14,teal,24,.68,0,half)
    supports.cyl(x+2.26*s,y,z,.51,.032,gold,16,.51,0,half)
    supports.plane(x+2.28*s,y,z,.89,.34,label('GIKO',teal,'#ffe3a4'),s*half)
  }
  supports.finish()
  const frame = new T.Group(), rim=new Kit(frame)
  frame.position.set(x,y,z)
  frame.name='シーサイド観覧車'
  scene.add(frame)
  const cars=[], bulbs=[], ways=[]
  keen(rim.unlit,.8)
  const glass=flat('#91deef',{transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})
  const colors=['#dd5367','#27afbf','#f5a844','#9366ac']
  for(let i=0;i<cabins;i++) {
    const a=-TAU*i/cabins
    const point=(s,r,b=a)=>[s*1.36,-r*Math.cos(b),-r*Math.sin(b)]
    rim.beam(point(-1,radius),point(1,radius),.095,brass)
    for(const s of [-1,1]){
      rim.beam(point(s,.04),point(s,radius),.081,pearl)
      rim.beam(point(s,.48),point(s,radius-.32,a+TAU/16),.044,teal)
      for(let j=0;j<6;j++){
        const angle=a+j*TAU/(6*cabins), next=angle+TAU/(6*cabins)
        rim.beam(point(s,radius,angle),point(s,radius,next),.09,pearl)
        rim.beam(point(s,radius-.33,angle),point(s,radius-.33,next),.044,teal)
        rim.ball(...point(s*1.04,radius,angle),.093,.093,.093,i%2?'!#ffb3a0':'!#8cf4ff')
        bulbs.push(...point(s*1.08,radius,angle));ways.push([0,angle])
        if(j%3===0) rim.beam(point(s,radius,angle),point(s,radius-.33,angle),.061,gold)
      }
    }
    // Rows of lamps run out along every spoke.
    for(const s of [-1,1]) for(let j=1;j<8;j++){
      const r=radius*j/8
      rim.ball(...point(s*1.06,r),.062,.062,.062,'!#ffe9b0')
      bulbs.push(...point(s*1.1,r));ways.push([1,r/radius])
    }
    const car=new T.Group(), c=new Kit(car), paint=colors[i%4]
    // Suspension, curved roof, open windows, guard rails and recessed bench.
    c.cyl(0,0,0,.135,2.65,brass,12,.135,0,half)
    c.box(0,-2.615,0,2.28,.16,1.41,paint)
    c.box(0,-2.52,0,2.26,.045,1.42,gold)
    c.box(0,-2.08,-.095,2.06,.18,.79,teal)
    c.box(0,-1.945,-.497,2.09,.62,.102,teal)
    c.box(0,-2.34,-.18,1.92,.37,.49,teal)
    c.box(0,-2.724,0,1.8,.08,1.2,teal)
    c.cyl(0,-.54,0,.118,.068,'!#fff0b2')
    c.box(0,-.355,0,1.68,.106,1.44,paint)
    c.box(0,-.481,0,2.36,.054,1.47,gold)
    for(const s of [-1,1]){
      c.beam([.28*s,0,0],[.85*s,-.366,0],.081,iron)
      c.beam([.805*s,-.35,0],[1.18*s,-.449,0],.1,paint)
      c.box(.978*s,-.4,0,.412,.105,1.44,paint,0,0,-.265*s)
      for(const f of [-1,1]) c.box(1.076*s,-1.43,.607*f,.062,1.93,.065,pearl)
      c.box(0,-2.32,s*.646,2.23,.385,.073,paint)
      c.box(s*1.093,-2.32,0,.071,.385,1.32,paint)
      c.box(0,-1.929,s*.648,2.26,.061,.067,pearl)
      c.box(s*1.092,-1.925,0,.065,.062,1.31,pearl)
      c.plane(0,-1.21,.627*s,2.12,1.36,glass,s<0?Math.PI:0)
      c.plane(1.08*s,-1.21,0,1.18,1.36,glass,s*half)
      c.box(.90*s,-1.51,.679,.032,2.015,.046,pearl)
      c.box(.90*s,-1.214,-.632,.032,1.39,.05,pearl)
      c.box(s*.791,-1.744,.724,.133,.05,.05,gold)
      for(const h of [-.71,-2.23])c.box(.90*s,h,.709,.064,.127,.036,brass)
      c.box(.84*s,-2.346,.699,.213,.085,.047,gold)
    }
    c.finish()
    car.name='ゴンドラ'+(i+1)
    scene.add(car)
    cars.push(car)
    for(const mesh of car.children) mesh.castShadow=false
  }
  rim.finish()
  for(const mesh of frame.children) mesh.castShadow=false
  k.light(x,base+.13,z,5.3,5.9,0xffbb78,.58)
  // After dark: the rim turns slowly through its colours while a brighter patch runs round,
  // light travels out along the spokes, and every gondola has its lamp.
  const string=lampString(frame,bulbs,ways.map(([spoke])=>spoke?1.7:2.5)), hue=new T.Color()
  const inside=lampString(scene,Array(cabins*3).fill(0),Array(cabins).fill(3.6)), heart=lampString(frame,[0,0,0],[11])
  for(let i=0;i<cabins;i++) inside.geometry.attributes.color.setXYZ(i,.62,.43,.20)
  return (now, lamps=1)=>{
    const a=now/8300
    rim.unlit.color.setRGB(1.12+.44*Math.sin(a),.97+.36*Math.sin(a+2),1+.42*Math.cos(a)).multiplyScalar(.74+.26*lamps)
    frame.rotation.x=wheelTurn(now)
    for(let i=0;i<cars.length;i++){
      const q=cabin(now,i)
      cars[i].position.set(q.x,q.y,q.z)
      if(string.visible) inside.geometry.attributes.position.setXYZ(i,q.x,q.y-1.1,q.z)
    }
    if(!string.visible) return
    const color=string.geometry.attributes.color, t=now/1000
    ways.forEach(([spoke,w],i)=>{
      if(spoke){const v=.22+.46*Math.max(0,Math.cos((w-t*.22)*TAU))**4;color.setXYZ(i,v,v*.76,v*.42)}
      else{
        hue.setHSL((((w/TAU-t*.03)%1)+1)%1,1,.52).multiplyScalar(.36+.6*Math.max(0,Math.cos(w*2+t*1.1))**6)
        color.setXYZ(i,hue.r,hue.g,hue.b)
      }
    })
    hue.setHSL(((t*.03)%1+1)%1,.7,.6);heart.geometry.attributes.color.setXYZ(0,hue.r*.34,hue.g*.34,hue.b*.34)
    for(const a of [color,inside.geometry.attributes.position,heart.geometry.attributes.color]) a.needsUpdate=true
  }
}
