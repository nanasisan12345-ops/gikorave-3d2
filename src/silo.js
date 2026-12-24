// Silo with a walkable roof and the wind turbine behind it, after the original
// room. Models come from tools/blender/silo.py, the layout from silo-plan.js.
import {T,Kit,half,flat,label} from './art.js'
import {silo,roof,turbine,roofPiano,benches,around} from './silo-plan.js'

const rad=Math.PI/180
// Slope over the treads and a disc on the roof, for taps only.
function taps(){
  const pos=[],index=[],n=48
  for(let i=0;i<=n;i++){
    const a=silo.from+(silo.end-silo.from)*i/n,y=silo.base+silo.rise*Math.min(1,(a-silo.from)/(silo.to-silo.from))+.02
    for(const d of [silo.r,silo.out-.1]){const p=around(a,d);pos.push(p.x,y,p.z)}
    if(i<n){const k=i*2;index.push(k,k+1,k+2,k+2,k+1,k+3)}
  }
  const ramp=new T.BufferGeometry();ramp.setAttribute('position',new T.Float32BufferAttribute(pos,3));ramp.setIndex(index);ramp.computeVertexNormals()
  const top=new T.CircleGeometry(silo.r,40).rotateX(-half).translate(silo.x,roof+.02,silo.z)
  return [ramp,top].map(geometry=>{const mesh=new T.Mesh(geometry,flat(0xffffff));mesh.visible=false;return mesh})
}

export function siloside(g,scene,{put,share}){
  // Tall enough to be seen from the streets, so it does not hide with the wood.
  const root=new T.Group(),k=share(new Kit(root)),y=silo.base;scene.add(root)
  put(k,'silo-body',silo.x,y,silo.z);k.shade(silo.x,y+.02,silo.z,15.6)
  // The round wall as strips, for the camera and sight lines.
  for(let i=-4;i<=4;i++){const z=i*silo.r/4.5,w=2*Math.sqrt(silo.r**2-z*z);g.overhead(silo.x,silo.z+z,w*.98,silo.r/4.5,silo.rise-.1,y)}

  // The grand piano looks over the town. Benches on both sides of the roof.
  const px=roofPiano.x+1.45,pz=roofPiano.z
  k.group(px,roof,pz,-half,()=>put(k,'silo-piano',0,0,0));k.shade(px-.3,roof+.012,pz,3.7,2.6)
  g.block(px+.2,pz,1.8,1.9,1,roof);g.block(roofPiano.x,pz,.5,.76,.52,roof)
  for(const {x,z} of benches){
    put(k,'silo-bench',x,roof,z,half);k.shade(x,roof+.012,z,1,2.6);g.block(x,z,.52,2.1,.44,roof)
    g.seat({x,z,dir:half,kind:'屋上の長椅子',height:.44,capacity:2,spacing:1.04,forward:.72})
  }
  // Lamps on the wall over the stair and on the roof's railing.
  for(const a of [112,172,232,292]){
    const p=around(a,silo.r+.08),v=y+silo.rise*(a-silo.from)/(silo.to-silo.from)+1.75
    k.group(p.x,v,p.z,a*rad,()=>{k.box(0,0,0,.2,.3,.12,'#6d7f8c');k.box(0,-.01,.07,.14,.22,.05,'!#ffe6b4')})
    const q=around(a,silo.r+.35);k.glow(q.x,v,q.z,2,0xffcf8a,.4)
  }
  for(const a of [30,150,270]){
    const p=around(a,silo.r-.1);k.ball(p.x,roof+1.12,p.z,.09,.09,.09,'!#ffeecb',1);k.glow(p.x,roof+1.12,p.z,1.9,0xffd9a0,.42)
  }
  k.light(silo.x,roof+.02,silo.z,8,8,0xffd9a0,.22)
  // Name board beside the lowest step; the ladder is for maintenance only.
  const s=around(silo.from+6,silo.out+.6)
  k.group(s.x,y,s.z,80*rad,()=>{
    for(const u of [-.42,.42])k.box(u,.72,-.03,.06,1.44,.06,'#6d7f8c')
    k.box(0,1.2,0,1.08,.6,.05,'#eef4f6');k.plane(0,1.31,.028,.9,.28,label('サイロ','#22385a','#eef4f6',64));k.plane(0,1.05,.028,.94,.2,label('屋上へ　階段 ↗','#22385a','#eef4f6',48))
  })
  g.round(s.x,s.z,.3,1.5,y)
  const l=around(402,silo.r+.28);k.group(l.x,y+1.92,l.z,42*rad,()=>k.plane(0,0,0,.52,.2,label('点検用','#fff6d8','#a8443a',60)))

  put(k,'silo-turbine',turbine.x,y,turbine.z,turbine.yaw);k.shade(turbine.x,y+.02,turbine.z,3.4)
  g.round(turbine.x,turbine.z,turbine.r+.36,3.5,y)
  const hx=Math.sin(turbine.yaw),hz=Math.cos(turbine.yaw)
  k.ball(turbine.x-hx,y+turbine.hub+.72,turbine.z-hz,.1,.12,.1,'!#ff5a48',1);k.glow(turbine.x-hx,y+turbine.hub+.72,turbine.z-hz,2.4,0xff4a3a,.5)
  k.finish()
  const rotor=new T.Group(),blades=share(new Kit(rotor));put(blades,'silo-rotor',0,0,0);blades.finish()
  rotor.position.set(turbine.x+hx*1.14,y+turbine.hub,turbine.z+hz*1.14);rotor.rotation.order='YXZ';rotor.rotation.y=turbine.yaw;root.add(rotor)
  const floors=taps();root.add(...floors)
  let last=0
  return {floors,rotor,tick(time){rotor.rotation.z-=.62*Math.min(.1,Math.max(0,time-last));last=time}}
}
