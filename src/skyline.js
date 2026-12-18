import { T, Kit, half } from './art.js'

// Only the outer blocks are scenery. Keep them clear of every playable street.
export function skyline(k,models) {
  const plots=[[],[],[]], batches=[], eye=new T.Vector3(Infinity,0,0)
  function building(type,x,z,yaw,scale) {
    const matrix=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(.97+.122*Math.sin(x+z),scale,1)).setPosition(x,-.23,z)
    const shade=new T.Color([0xffefe6,0xdfecff,0xfdfbf6,0xe0d6c9][Math.abs(Math.round(x+z))%4])
    plots[type].push({x,z,matrix,shade})
  }
  function verge(x,z,yaw) {
    k.group(x,-.21,z,yaw,()=>{
      k.cyl(0,1.5,0,.058,3,'#374958',6)
      k.ball(0,3,0,.159,.235,.159,'!#ffdda4')
      k.cyl(-1.65,.97,0,.13,2,'#714b39',6)
      k.ball(-1.65,2.43,0,1.11,1.51,1.02,'#417258')
      k.ball(-2.14,1.94,.1,.92,1.08,.95,'#528368')
    })
  }
  const land='#6f8763', road='#656370'
  k.box(-61,-1.31,5,52,2.2,168,land)
  k.box(-37.28,-.21,5,4.14,.071,119,road)
  for(let i=0;i<13;i++){
    const z=-39+i*7.15
    building(i%3===1?1:0,-43,z,half,1)
    verge(-39.79,z+2.9,half)
    building(2,-54,z,half,.63+.5*Math.abs(Math.cos(i*4)))
    if(i%2)building(2,-65,z-2,half,1.14)
  }
  for(const s of [-1,1]) {
    const end=s<0?-31:42, yaw=s<0?0:Math.PI
    k.box(-4.15,-1.31,end+s*23,61.7,2.2,46,land)
    k.box(-9.2,-.21,end+s*2.24,56.1,.071,3.81,road)
    for(let i=0;i<8;i++){
      const x=-33+i*7.11
      building(i%3===1?1:0,x,end+s*8.74,yaw,.89+.16*(i%2))
      verge(x+2.66,end+s*4.68,yaw)
      k.box(x,-.165,end+s*2.24,1.81,.015,.071,'#e0d0ac')
      building(2,x,end+s*(22+i%2*5),yaw,.55+.56*Math.abs(Math.sin(i*4+s)))
      k.ball(x,-2.24,end+s*16,5.2,3.46,3.41,'#536f56')
    }
    // Sloping dune, then a broken stone edge at the waterline.
    for(let j=0;j<12;j++){
      const z=end+s*(1.85+j*3.74)
      k.ball(21,-1.23,z,5.11,1.6+Math.min(2,j*.37),3.81,'#6d8e5d')
      k.ball(25.86,-.86,z,1.41+.54*Math.cos(j),1.29+.34*Math.sin(j),2.8,'#918678')
      if(j%2===1) k.cyl(20.8,2.11,z,1.49,3.21,'#315f52',7,.16)
    }
    for(let i=0;i<8;i++)
      k.ball(15-i*13,-4,end+s*(39+3*Math.sin(i)),15,10+i%3*2.76,12,'#495c69')
  }
  for(const [type,list] of plots.entries()){
    for(const far of [false,true]){
      const prototype=new T.Group(), kit=new Kit(prototype)
      kit.model(models[type][Number(far)])
      kit.finish()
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
        if(mesh.material.isMeshBasicMaterial) mesh.material.color.setRGB(.24+.76*lamps,.4+.6*lamps,.65+.35*lamps)
        if(!refresh) continue
        let count=0
        for(const {x,z,matrix,shade} of list) {
          const d=(camera.x-x)**2+(camera.z-z)**2
          if(d<140**2 && far===(d>39**2)){
            mesh.setColorAt(count,shade)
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
