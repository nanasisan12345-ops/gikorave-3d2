import { T, canvas, Kit, half, flat, label, worldPlane } from './art.js'
import { landings } from './swimming.js'

export function reef(root,k){
  for(const [j,a] of landings.entries()){
    const x=j?37.62:24.61,z=j?27.78:34.45
    k.box(x,.24,z,.067,1.53,.069,'#795539')
    k.box(x,1,z,.14,.58,1.88,'#125469')
    for(const s of [-1,1])k.plane(x+s*.076,1,z,1.77,.49,label('海中さんぽ','#ffffff','#125469'),s*half)
    k.ball(x,1.42,z,.098,.099,.098,'!#ffe69e')
    k.glow(x,1.42,z,1.5)
  }
  const garden=new T.Group(),r=new Kit(garden)
  root.add(garden)
  const clock={value:0},night={value:0}
  const seabed=worldPlane(garden,60,60,new T.ShaderMaterial({
    uniforms:{clock,night},
    vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
    fragmentShader:`varying vec3 v;uniform float clock,night;
    void main(){
      vec2 p=v.xz*3.;float t=clock*.6;
      float r=sin(p.x+.8*cos(p.y+t))+cos(p.y+.8*cos(p.x-t));
      float shine=pow(max(0.,1.-abs(r)*.67),5.);
      vec3 sand=vec3(.82,.82,.64)+shine*.125+.035*r;
      gl_FragColor=vec4(mix(sand,vec3(.035,.51,.68),smoothstep(3.,14.,length(v-cameraPosition)))*(1.-night*.58),1.);
    }`
  }),32,-6.79,32)
  seabed.receiveShadow=false
  const water=new T.Mesh(new T.SphereGeometry(23,28,16),new T.ShaderMaterial({
    side:T.BackSide,uniforms:{night},
    vertexShader:'varying float h;void main(){h=position.y/23.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float h;uniform float night;void main(){gl_FragColor=vec4(mix(vec3(.02,.31,.55),vec3(.22,.78,.9),h+.44)*(1.-night*.56),1.);}'
  }))
  garden.add(water)
  for(let n=0;n<74;n++){
    const x=19+n*5.618%27,z=18+(n*13.62)%32
    const col=['#ed716b','#e59052','#ba6abc','#3ba987','#1d8c9c'][n%5]
    r.group(x,-6.82,z,n*.81,()=>{
      r.ball(-.61,.17,0,.38+n%3*.17,.38+n%4*.15,.59,'#536982')
      for(let j=0;j<4;j++){
        const a=(j-1.5)*.21,b=.66+(n+j*3)%5*.095
        r.beam([0,0,0],[a,b,j*.11],.083,col)
        r.beam([a*.67,b*.62,j*.08],[a+.24,b*.94,j*.18],.071,col)
        r.beam([a+.24,b*.94,j*.18],[a+.212,b+.19,j*.18],.052,col)
      }
      for(let j=0;j<3;j++){
        const a=j*.19+.51
        for(let l=0;l<4;l++)r.beam([a+.11*Math.sin(l+j),l*.29,0],[a+.11*Math.sin(l+j+1),(l+1)*.29,0],.076,'#279573')
      }
    })
  }
  r.finish()
  const schools=[]
  for(let i=0;i<6;i++){
    const shoal=new T.Group(),b=new Kit(shoal)
    const col=['#ffd34a','#28bbf9','#ff7653','#4162ec','#75eead','#ff9d42'][i]
    for(let j=0;j<8;j++)b.group(j*.36,Math.sin(j*37)*.48,j%3*.46,0,()=>{
      b.ball(0,0,0,.228,.141,.081,col)
      b.ball(-.212,0,0,.088,.132,.049,col)
      for(let s of [-1,1])b.ball(.117,.03,s*.06,.026,.026,.021,'#142640')
      b.ball(-.02,0,0,.032,.139,.085,milk)
    })
    b.finish();garden.add(shoal);schools.push(shoal)
  }
  const animals=[true,false].map(turtle=>{
    const o=new T.Group(),a=new Kit(o),col=turtle?'#94b464':'#364f75'
    a.ball(0,0,0,.67,.185,.51,col,1)
    if(turtle){
      a.ball(0,.11,0,.633,.233,.491,'#54834c',1)
      a.ball(.69,.082,0,.23,.166,.18,col,1)
      for(let j=0;j<6;j++)a.ball(.4*Math.sin(j*1.047),.277,.29*Math.cos(j*1.047),.14,.06,.145,'#789140')
    }else a.beam([-.42,0,0],[-1.74,.04,0],.036,col)
    for(let s of [-1,1]){
      a.ball(turtle?.74:.44,.149,s*.147,.052,.055,.047,'#111b34')
      a.ball(.23,-.082,s*.53,.235,.08,turtle?.37:.84,col)
      if(turtle)a.ball(-.47,-.04,s*.43,.18,.064,.22,col)
    }
    a.finish();garden.add(o);return o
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
  let avg=.026
  return (p,cam,t,dt,dark)=>{
    const diving=p.swim===2
    garden.visible=diving||Math.hypot(cam.x-32,cam.z-33)<24
    if(!garden.visible)return
    clock.value=t%4096;night.value=dark
    water.visible=diving
    water.position.copy(cam)
    avg+=(Math.min(dt,.18)-avg)*.041
    const low=avg>.044||innerWidth<540,limit=avg>.076?1:low?3:6
    for(const [i,o] of schools.entries()){
      o.visible=i<limit
      if(!o.visible)continue
      const a=t*.18+i*4
      if(i===0){o.position.set(30.82+1.16*Math.sin(a),-3.67+.28*Math.sin(t*.51),32+1.62*Math.cos(a));o.rotation.y=a;continue}
      o.position.set(31+5.74*Math.sin(a),-3.51+.91*Math.sin(i+a),32+6.25*Math.cos(a+i))
      o.rotation.y=Math.atan2(Math.sin(a+i),Math.cos(a))
    }
    for(const [j,o] of animals.entries()){
      const a=(t+j*32)%64
      o.visible=a<32
      o.position.set(20+a*.79,-3.14+.43*Math.sin(t*.64),33+3.27*Math.cos(t*.18))
      o.rotation.x=.093*Math.sin(t*1.31)
    }
    rays.forEach((o,i)=>{o.visible=diving&&i<limit*2+2;o.rotation.z=.29+.074*Math.sin(t*.56+i)})
    bubbles.visible=diving
    if(!diving)return
    const n=limit*11
    for(let i=0;i<n;i++){
      const a=(t*.81+i*3.67)%4.25
      positions.setXYZ(i,p.x+.45+Math.sin(i*22)*.29+.14*Math.sin(a*3),-4.14+a,p.z+.27*Math.cos(i*11))
    }
    positions.needsUpdate=true;bubbles.geometry.setDrawRange(0,n)
  }
}
const milk='#fff8c4'
