import { T, Kit, half, TAU, label } from './art.js'
import { wheel, cabin, wheelTurn } from './attractions.js'
import { brass } from './props.js'
import { wharf } from './town.js'

export function observationWheel(k,scene) {
  const {x,y,z,radius, cabins}=wheel
  const pearl='#fff4e0', teal='#185569', gold='!#ffda88'
  const base=wharf.level
  k.box(x,base-.12,z,5.3,.24,6.56,teal)
  k.box(x,base+.05,z,5.28,.14,6.5,'#cc976c')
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
  const cars=[]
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
        if(j%3===0) rim.beam(point(s,radius,angle),point(s,radius-.33,angle),.061,gold)
      }
    }
    const car=new T.Group(), c=new Kit(car), paint=colors[i%4]
    c.box(0,-2.44,0,2.23,.34,1.28,paint)
    c.box(0,-2.26,0,2.29,.075,1.32,gold)
    c.box(0,-2.15,0,2.08,.188,.84,teal)
    c.box(0,-.12,0,2.36,.135,1.48,paint)
    c.box(0,-.21,0,2.32,.052,1.44,gold)
    for(const s of [-1,1]){
      for(const f of [-1,1]) c.box(1.062*s,-1.24,.56*f,.056,2.2,.056,pearl)
      c.box(0,-2.08,s*.62,2.23,.061,.063,pearl)
      c.box(s*1.095,-2.03,0,.061,.09,1.2,pearl)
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
  return (now, riding)=>{
    // Cut away the surrounding truss for riders, preserving the shared cabin.
    frame.visible=legs.visible=riding==null
    frame.rotation.x=wheelTurn(now)
    for(let i=0;i<cars.length;i++){
      cars[i].visible=riding==null || riding===i
      const q=cabin(now,i)
      cars[i].position.set(q.x,q.y,q.z)
    }
  }
}
