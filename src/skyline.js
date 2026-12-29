import { T, Kit, half } from './art.js'
import {stand,pick,chance} from './woods.js'
import {keen} from './night-light.js'

function facade(k,type,v,far){
  const h=[4.96,9.48,15.36][type], trim=v===1?'#41636a':'#9c4937'
  const ink='#3c4355', ivory='#fae7bd'
  if(type){
    const mast=v===1?-1.75:1.64
    k.box(mast,h+.86,-1.54,.079,1.89,.075,ink)
    for(const dy of [1.48,1.73])k.box(mast,h+dy,-1.54,.91,.048,.052,ink)
    for(const s of [-1,1]){
      k.box(s*2.63,h*.49,-.16,.41,h*.98,1.15,trim)
      for(let j=1;j<(type===1?4:7);j++){
        const y=j*(type===1?2.34:2.18)
        k.box(2.75*s,y+.53,1.19,.35,.61,1.16,j%3===v?'!#ffd593':ink)
        k.box(2.65*s,y,1.16,.91,.127,1.63,ivory)
      }
    }
    if(v===1){
      k.cyl(1.31,h+1.24,.51,.59,.87,ivory,8)
      k.cyl(1.31,h+1.69,.51,.62,.09,ink,8)
    }else{
      k.box(-1,h+1.26,-.45,2.38,.18,2.56,trim)
      k.box(-2.22,h*.5,2.42,.24,h,.16,trim)
    }
  }else if(v===2) k.box(0,h+1.11,0,5.84,.23,.3,ink)
  for(let i=1;i<[2,4,7][type];i++){
    const y=1.18+i*[2.42,2.34,2.18][type]
    const j=(i+v+type)%3
    k.box((j-1)*1.65,y,2.343,1.23,1.17,.014,(i+j)%3===1?'!#fff3c3':'#3f5365')
    if(!far&&i%2===v-1){
      k.box(1.77,y-.34,2.57,.83,.55,.33,ivory)
      k.cyl(1.92,y-.34,2.74,.21,.036,ink,10,.21,Math.PI/2)
      k.box(-.65,y+.71,2.65,3.59,.12,.84,trim,0,.17)
    }
  }
  k.box(1.4,2.42,2.51,2.21,.44,.13,trim)
  if(far)return
  k.box(.96,2.05,2.84,2.28,.13,1.08,trim,0,.18)
  for(let j=0;j<4;j++)k.box(.16+j*.53,1.79,3.34,.48,.35,.055,j%2?ivory:trim)
  for(let j=0;j<v+2;j++)k.box(.76+j*.39,2.42,2.59,.19,.21,.035,'!#ffe8ac')
  k.box(-1.88,1.27,2.65,.22,2.54,.64,trim)
}

// Only the outer blocks are scenery. Keep them clear of every playable street.
export function skyline(k,models) {
  const plots=Array.from({length:9},()=>[]), batches=[], eye=new T.Vector3(Infinity,0,0)
  function building(type,x,z,yaw,scale) {
    const variant=Math.abs(Math.round(x*1.72-z*3.13))%3
    const matrix=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(
      .96+.14*Math.sin(x+z),scale*(.99+.097*Math.sin(z-x)),.96+.06*variant)).setPosition(x,-.23,z)
    const shade=new T.Color([0xffefe6,0xdfecff,0xfdfbf6,0xe0d6c9][Math.abs(Math.round(x+z))%4])
    const glow=new T.Color([0xffe2a6,0xffd084,0xfff0cf,0xffc46e][Math.abs(Math.round(x*3-z))%4]).multiplyScalar(.86+.4*Math.abs(Math.sin(x*2-z)))
    plots[type*3+variant].push({x,z,matrix,shade,glow})
  }
  function verge(x,z,yaw) {
    k.group(x,-.21,z,yaw,()=>{
      k.cyl(0,1.5,0,.058,3,'#374958',6)
      k.ball(0,3,0,.159,.235,.159,'!#ffdda4')
    })
    // Every garden of the outer blocks has a tree of its own kind.
    const u=x-1.65*Math.cos(yaw),v=z+1.65*Math.sin(yaw)
    stand(k,pick(['keyaki','kusu','ichou','momiji','matsu-a','shirakaba','sakura-b','hinoki'],u,v),u,-.21,v,3.5+1.1*chance(u,v),1.05+.25*chance(u,v,2))
  }
  const land='#6f8763', road='#656370'
  // The land runs on behind the school, 22 m beyond the shopping street.
  k.box(-7.15,-1.31,-59,55.7,2.2,56,land)
  k.box(-72.5,-1.31,-14.5,75,2.2,273,land)
  k.box(-37.28,-.21,12,4.14,.071,78,road)
  // Under the south street, up to the outer blocks behind it.
  k.box(-12,-1.31,60.5,46,2.2,31,land)
  for(let i=-3;i<17;i++){
    const z=-39+i*7.15
    // The south street ends here. Only the towers behind it go on.
    if(i>12){
      // The bowling hall takes the place of two houses; what is behind it stands further back.
      if(i<14||i>15)building(i%3===1?1:0,-51,z+(i<14?-1.2:1.6),half,1.05)
      building(2,-64.5,z-2,half,.7+.4*Math.abs(Math.cos(i*3)))
      continue
    }
    // The shrine wood takes the north-west. Beyond it the towers stand back.
    if(z<5){
      building(2,-91,z,half,.63+.5*Math.abs(Math.cos(i*4)))
      if(i%2)building(2,-101,z-2,half,1.14)
      continue
    }
    building(i%3===1?1:0,-43,z,half,1)
    // The game hall stands here instead of the twelfth garden.
    if(i!==11)verge(-39.79,z+2.9,half)
    if(i===7)continue // the athletics ground ends here
    building(2,-54,z,half,.63+.5*Math.abs(Math.cos(i*4)))
    if(i%2)building(2,-65,z-2,half,1.14)
  }
  for(const s of [-1,1]) {
    const end=s<0?-87:76, yaw=s<0?0:Math.PI
    // In the south the eastern half belongs to the hotel on its point (hotel.js).
    const wide=s<0?55.7:27
    k.box(s<0?-7.15:-21.5,-1.31,end+s*23,wide,2.2,46,land)
    k.box(s<0?-9.2:-22,-.21,end+s*2.24,s<0?56.1:30.5,.071,3.81,road)
    for(let i=0;i<8;i++){
      if(s>0&&i>2)break
      const x=-33+i*7.11
      building(i%3===1?1:0,x,end+s*8.74,yaw,.89+.16*(i%2))
      verge(x+2.66,end+s*4.68,yaw)
      k.box(x,-.165,end+s*2.24,1.81,.015,.071,'#e0d0ac')
      building(2,x,end+s*(22+i%2*5),yaw,.55+.56*Math.abs(Math.sin(i*4+s)))
      k.ball(x,-2.24,end+s*16,5.2,3.46,3.41,'#536f56')
    }
    // Sloping dune, then a broken stone edge at the waterline.
    if(s<0)for(let j=0;j<18;j++){
      const z=-31+s*(1.85+j*3.74)
      k.ball(21,-1.23,z,5.11,1.6+Math.min(2,j*.37),3.81,'#6d8e5d')
      if(j>2) k.ball(25.86,-.86,z,1.41+.54*Math.cos(j),1.29+.34*Math.sin(j),2.8,'#918678')
      if(j%2===1) stand(k,pick(['matsu-a','matsu-b'],j,s),20.8,.15+Math.min(2,j*.37),z,2.9+.9*chance(j,s),1.25+.4*chance(j,s,2))
    }
    for(let i=s<0?0:3;i<8;i++)
      k.ball(15-i*13,-4,end+s*(39+3*Math.sin(i)),15,10+i%3*2.76,12,'#495c69')
  }
  // The Blender shells retain matching silhouettes at both LODs. Vary
  // shutters, window lights and rooftop equipment in shared batches.
  for(const [index,list] of plots.entries()){
    if(!list.length)continue
    const type=Math.floor(index/3),variant=index%3
    for(const far of [false,true]){
      const prototype=new T.Group(), kit=new Kit(prototype)
      kit.model(models[type][Number(far)])
      if(variant) facade(kit,type,variant,far)
      kit.finish()
      keen(kit.unlit,.88)
      const meshes=prototype.children.map(({geometry,material})=>{
        const mesh=new T.InstancedMesh(geometry,material,list.length)
        mesh.frustumCulled=false
        mesh.count=0
        k.root.add(mesh)
        return mesh
      })
      batches.push({list,far,meshes})
    }
  }
  return (camera,lamps)=>{
    const refresh=eye.distanceToSquared(camera)>2.25
    if(refresh) eye.copy(camera)
    for(const {list,far,meshes} of batches) {
      for(const mesh of meshes){
        if(mesh.material.isMeshBasicMaterial) mesh.material.color.setRGB(.2+1.02*lamps,.33+.79*lamps,.53+.47*lamps)
        if(!refresh) continue
        let count=0
        for(const {x,z,matrix,shade,glow} of list) {
          const d=(camera.x-x)**2+(camera.z-z)**2
          if(d<140**2 && far===(d>39**2)){
            mesh.setColorAt(count,mesh.material.isMeshBasicMaterial ? glow : shade)
            mesh.setMatrixAt(count++,matrix)
          }
        }
        mesh.count=count
        mesh.instanceMatrix.needsUpdate=true
        if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true
      }
    }
  }
}
