import { T, canvas, Kit, half, flat, label, worldPlane } from './art.js'
import {swimmer} from './aquarium.js'
import { landings,depthAt,waterAt } from './swimming.js'

export function reef(root,k){
  for(const [j,a] of landings.entries()){
    const x=j?37.62:29.01,z=j?27.78:38.86
    k.box(x,.24,z,.067,1.53,.069,'#795539')
    k.box(x,1,z,.14,.58,1.88,'#125469')
    for(const s of [-1,1])k.plane(x+s*.076,1,z,1.77,.49,label('海中さんぽ','#ffffff','#125469'),s*half)
    k.ball(x,1.42,z,.098,.099,.098,'!#ffe69e')
    k.glow(x,1.42,z,1.5)
  }
  const garden=new T.Group()
  root.add(garden)
  const clock={value:0},night={value:0}
  const seabed=worldPlane(garden,1,1,new T.ShaderMaterial({
    uniforms:{clock,night},
    vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
    fragmentShader:`varying vec3 v;uniform float clock,night;
    void main(){
      vec2 p=v.xz*3.;float t=clock*.6;
      float r=sin(p.x+.8*cos(p.y+t))+cos(p.y+.8*cos(p.x-t));
      float shine=pow(max(0.,1.-abs(r)*.67),5.);
      float bank=.5+.5*cos(p.x*.34+sin(p.y*.6));
      vec3 sand=mix(vec3(.91,.84,.61),vec3(.28,.61,.59),.34*bank+smoothstep(2.,11.,-v.y)*.48)+shine*.165+.028*r;
      sand*=1.-.38*smoothstep(1.,13.,-v.y);
      gl_FragColor=vec4(mix(sand,vec3(.035,.51,.68),smoothstep(4.,23.,length(v-cameraPosition)))*(1.-night*.58),1.);
    }`
  }),53,-.56,6)
  seabed.geometry.dispose()
  seabed.geometry=new T.PlaneGeometry(73,133,116,170)
  const floor=seabed.geometry.attributes.position
  for(let i=0;i<floor.count;i++){
    const x=53+floor.getX(i),z=6-floor.getY(i)
    floor.setZ(i,-depthAt(x,z)+.067*Math.sin(x*3.4+Math.cos(z*2)))
  }
  seabed.receiveShadow=false
  const water=new T.Mesh(new T.SphereGeometry(23,28,16),new T.ShaderMaterial({
    side:T.BackSide,uniforms:{night},
    vertexShader:'varying float h;void main(){h=position.y/23.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float h;uniform float night;void main(){gl_FragColor=vec4(mix(vec3(.02,.31,.55),vec3(.22,.78,.9),h+.44)*(1.-night*.56),1.);}'
  }))
  garden.add(water)
  // Nearby patches are recycled on a deterministic grid, so density stays
  // bounded as the swimmer travels from the shallows into open water.
  const biome=[]
  for(let n=0;n<5;n++){
    const patch=new T.Group(),r=new Kit(patch)
    for(let j=0;j<6;j++){
      const x=Math.sin(13*j+n),z=Math.cos(j*4+n)
      r.ball(x*.81,.04,z*.92,.58,.33+.27*Math.sin(j),.59,['#597688','#547574','#46586a'][j%3],1)
      const col=['#ff8760','#e9a23c','#b77fc3','#309b86','#6aaf55'][n]
      r.group(x,.19,z,j*1.81,()=>{
        for(let i=-2;i<=2;i++){
          const a=i*.167,b=.44+((j+5+i)%4)*.146
          if(n>=3)r.ball(a,b*.63,.1*i,.064,b*.68,.135,col,1)
          else{
            r.beam([0,0,0],[a,b,.12*i],.065,col)
            r.beam([a*.61,b*.6,i*.071],[a+.17,b-.05,.18*i],.052,col)
            r.ball(a,b,.12*i,.063,.095,.063,'#ffe5a9')
          }
        }
      })
    }
    r.finish();biome.push(patch)
  }
  const rocks=new Map()
  // Full fins, mouth, eyes and flexible tails even in the mobile pool.
  const species=[
    [[.27,.172,.35],'#ff7d34','#fff8cf',2,.57],
    [[.32,.162,.35],'#ffdc48','#325379',3,.72],
    [[.197,.125,.25],'#3daed9','#c1feff',3,.89],
    [[.38,.183,.42],'#1c68b6','#ffcd41',1,.67],
    [[.23,.149,.312],'#63929e','#246379',3,1.91],
  ]
  const models=Array.from({length:5},(_,i)=>{
    const type=i%5,[shape,body,trim,pattern,size]=species[type]
    const model=swimmer(shape,body,trim,pattern),shoal=new T.Group()
    // Groups share geometries and materials across the active cells.
    for(let j=0;j<(type===4?1:type===2?8:4);j++){
      const o=j?model.clone():model
      o.scale.setScalar(size*(1+.074*Math.sin(j*3.87)))
      o.position.set(-j*.39,.22*Math.sin(j*16),j%2?.48:-.21*j)
      shoal.add(o)
    }
    return {shoal,type,clock:model.userData.stroke}
  })
  const schools=new Map()
  function active(pool,cells,count,make){
    const keep=new Set()
    for(const cell of cells.slice(0,count)){
      const key=cell.seed
      keep.add(key)
      if(!pool.has(key)){
        const o=make(cell)
        garden.add(o);pool.set(key,o)
      }
    }
    for(const [key,o] of pool)if(!keep.has(key)){garden.remove(o);pool.delete(key)}
  }
  const animals=[true,false].map(turtle=>{
    const o=new T.Group(),a=new Kit(o),col=turtle?'#9cb365':'#344e76'
    a.ball(0,0,0,.67,.185,.51,col,2)
    if(turtle){
      a.ball(0,.11,0,.633,.233,.491,'#467453',2)
      a.ball(.69,.082,0,.23,.166,.18,col,2)
      for(let j=0;j<6;j++)a.ball(.4*Math.sin(j*1.047),.277,.29*Math.cos(j*1.047),.14,.06,.145,'#789140',1)
    }else a.beam([-.42,0,0],[-1.74,.04,0],.036,col)
    for(let s of [-1,1]){
      a.ball(turtle?.74:.44,.149,s*.147,.052,.055,.047,'#111b34')
      a.ball(.23,-.082,s*.53,.33,.08,turtle?.41:.84,col,2)
      if(turtle)a.ball(-.47,-.04,s*.43,.18,.064,.22,col,1)
    }
    a.finish();garden.add(o)
    const phase={value:0}
    a.solid.customProgramCacheKey=()=>'wingStroke'
    a.solid.onBeforeCompile=s=>{
      s.uniforms.beat=phase
      s.vertexShader='uniform float beat;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n transformed.y+=.39*sin(beat+abs(position.z)*2.1+position.x)*smoothstep(.32,1.25,abs(position.z));')
    }
    return {o,phase}
  })
  const rays=[]
  const light=flat('#cefff6',{transparent:true,opacity:.039,blending:T.AdditiveBlending,depthWrite:false})
  const shaft=new T.CylinderGeometry(.66,.19,7.12,6,1,true)
  for(let j=0;j<15;j++){
    const o=new T.Mesh(shaft,light)
    o.position.set(21+(j*3.35)%21,-3.38,21+(j*5.48)%23)
    o.rotation.z=.32;garden.add(o);rays.push(o)
  }
  const positions=new T.BufferAttribute(new Float32Array(75*3),3)
  const bubbles=new T.Points(new T.BufferGeometry().setAttribute('position',positions),new T.PointsMaterial({
    map:canvas(32,32,c=>{
      c.strokeStyle='#eaffff';c.lineWidth=2;c.beginPath();c.arc(16,16,13,0,7);c.stroke()
      c.fillStyle='#fff';c.beginPath();c.arc(11,10,3,0,7);c.fill()
    }),color:0xd8ffff,size:.117,transparent:true,opacity:.75,depthWrite:false
  }))
  bubbles.frustumCulled=false;garden.add(bubbles)
  const plankton=new T.Points(new T.BufferGeometry().setAttribute('position',
    new T.Float32BufferAttribute(Array.from({length:540},(_,i)=>11*Math.sin(i*7.72)),3)),
    new T.PointsMaterial({color:0x99eded,size:.029,opacity:.56,transparent:true,depthWrite:false}))
  garden.add(plankton)
  const spray=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(96*3),3)),
    new T.PointsMaterial({color:0xfaffff,size:.083,opacity:.83,transparent:true,depthWrite:false}))
  garden.add(spray);spray.frustumCulled=false
  let avg=.026
  return (p,cam,t,dt,dark)=>{
    const diving=cam.y<-.58 && !!p.swim
    garden.visible=cam.x>9 || !!p.swim
    if(!garden.visible)return
    clock.value=t%4096;night.value=dark
    water.visible=diving
    water.position.copy(cam)
    avg+=(Math.min(dt,.18)-avg)*.041
    const low=avg>.044||innerWidth<540,limit=avg>.076?2:low?4:6
    const cx=Math.round(cam.x/6),cz=Math.round(cam.z/6),near=[]
    for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
      const u=cx+a,v=cz+b,seed=u*43+v*37
      const x=u*6+1.28*Math.sin(seed),z=v*6+1.64*Math.cos(seed)
      if(waterAt(x,z)&&depthAt(x,z)>2.63)near.push({x,z,seed,d:Math.hypot(x-cam.x,z-cam.z)})
    }
    near.sort((a,b)=>a.d-b.d)
    active(rocks,near,limit*4,({x,z,seed})=>{
      const o=biome[Math.abs(seed)%5].clone()
      o.position.set(x,-.66-depthAt(x,z),z)
      o.rotation.y=seed;o.scale.setScalar(.91+.22*Math.sin(seed))
      return o
    })
    active(schools,near,limit*2,cell=>{
      const model=models[Math.abs(cell.seed)%5]
      const o=model.shoal.clone()
      o.userData={...cell,type:model.type}
      return o
    })
    for(const {clock,type} of models)clock.value=t*(type===4?3:6)+type
    for(const o of schools.values()){
      const {x,z,seed,type}=o.userData
      const a=t*(type===4?.17:type===2?.46:.31)+seed
      const radius=type===4?3.51:type===2?2.69:1.54
      const xx=x+radius*Math.sin(a),zz=z+radius*Math.cos(a)
      const depth=depthAt(xx,zz)
      o.visible=waterAt(xx,zz)&&depth>2.1
      o.position.set(xx,-.56-Math.min(depth-1.24,(type===4?.65:type===1?.39:.74)*depth+.22*Math.cos(a*2)),zz)
      o.rotation.y=a
      o.scale.setScalar(Math.min(1,depth*.41))
    }
    for(const [j,{o,phase}] of animals.entries()){
      const cell=near[2+j*2]
      o.visible=!!cell
      if(!o.visible)continue
      const a=t*.19+cell.seed
      const x=cell.x+3.8*Math.sin(a),z=cell.z+3.8*Math.cos(a)
      o.visible=waterAt(x,z)&&depthAt(x,z)>4
      o.position.set(x,-depthAt(x,z)*.59+.31*Math.sin(a),z)
      o.rotation.y=a;phase.value=t*2.43+j
    }
    rays.forEach((o,i)=>{
      o.visible=diving&&i<limit*2+2
      o.position.set(p.x+8*Math.sin(i*3.68),-4.2,p.z+8*Math.cos(i*3.68))
      o.rotation.z=.29+.074*Math.sin(t*.56+i)
    })
    plankton.visible=diving
    plankton.position.set(p.x,cam.y+.22*Math.cos(t*.32),p.z)
    plankton.geometry.setDrawRange(0,limit*30)
    spray.visible=!diving&&p.z>18
    if(spray.visible){
      const pos=spray.geometry.attributes.position
      for(let i=0;i<limit*16;i++){
        const wake=p.gear===2&&i<limit*5
        const x=wake?p.x+.74+.46*Math.cos(i):32+((1+i%3)*17-(t*3.4)%17)
        const z=wake?p.z+.57*Math.sin(i*16):28+(i*1.72)%19
        pos.setXYZ(i,x,-.56+Math.abs(Math.sin(i+t*6))*.26,z)
      }
      pos.needsUpdate=true;spray.geometry.setDrawRange(0,limit*16)
    }
    bubbles.visible=diving
    if(!diving)return
    const n=limit*11
    for(let i=0;i<n;i++){
      const a=(t*.81+i*3.67)%4.25
      positions.setXYZ(i,p.x+.45+Math.sin(i*22)*.29+.14*Math.sin(a*3),Math.min(-.68,cam.y-.1+a),p.z+.27*Math.cos(i*11))
    }
    positions.needsUpdate=true;bubbles.geometry.setDrawRange(0,n)
  }
}
