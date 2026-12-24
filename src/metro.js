import {subway} from './room-list.js'
import {hallBeyondSteps} from './subway.js'
import {T,Kit,half,flat,label} from './art.js'

// Same profile in both scenes, with the handoff in the middle of the flat landing.
// Local depth increases toward the underground corridor (-Z).
const count=9,rise=.19,run=.38,flight=count*run,pad=1.8
export const landing=flight+pad/2, length=landing*2
export const upper={x:subway.x,z:12.26,y:.015}, lower={x:0,z:-82.32,y:2*count*rise}
export function stepY(origin,x,z,smooth=false){
  const d=origin.z-z
  if(Math.abs(x-origin.x)>1.42 || d<0 || d>(origin===upper?flight+pad:length))return
  const n=Math.min(count,d/run)+Math.max(0,(d-flight-pad)/run)
  return origin.y-rise*(smooth?n:Math.ceil(n-1e-7))
}
// Keep a clear sightline beneath the pavement, then raise the eye only
// after it has passed the rear wall. Both scenes share the landing height.
export function ascentView(depth,zoom){
  const blend=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
  const tunnel=blend((depth-1.32)/1.19)
  const offset=3.74-.98*blend((depth-.46)/1.63)+.79*blend((depth-2.35)/1.68)
  return {behind:Math.min(zoom,offset),ceiling:1.72-2.7*tunnel}
}
// Ease under the lintel before swapping scenes. At the landing the two
// camera poses differ only by the translation between street and B1.
export function descentView(depth,zoom){
  const edge=(a,b)=>T.MathUtils.smoothstep(depth,a,b)
  const narrow=edge(1.12,3.8)-edge(5.45,8.2)
  const ceiling=2.24-2.14*edge(1.12,3.75)-.26*edge(3.69,5.25)-.29*edge(6.71,8.46)
    +.85*(edge(5.02,5.99)-edge(6.3,8.05))
  return {behind:Math.min(zoom,3.76-.41*narrow),ceiling}
}
export function stairTarget(ray,o){
  // Intersect actual horizontal treads and vertical risers, even from below.
  const {origin:p,direction:v}=ray
  let hit,t=Infinity
  function offer(u,a,b){
    const x=p.x+u*v.x-o.x
    if(u>0&&u<t&&Math.abs(x)<1.4){
      t=u;hit={x:o.x+Math.max(-.88,Math.min(.88,x)),z:o.z-(a+b)/2}
    }
  }
  for(let j=0;j<=2*count;j++){
    const a=j<=count?j*run:(j-1)*run+pad,b=a+(j===count?pad:run)
    const y=o.y-rise*(j<count?j+1:j)
    let u=(y-p.y)/v.y,d=o.z-p.z-u*v.z
    if(d>=a&&d<=b)offer(u,a,b)
    u=(o.z-a-p.z)/v.z
    const h=p.y+v.y*u
    if(j!==count&&h>=y&&h<=y+rise)offer(u,a,b)
  }
  return hit
}
// Split the pavement and its foundation around the open stairwell.
export function aroundGate(x,z,w,d,draw){
  const l=upper.x-1.42,r=upper.x+1.42,n=upper.z-flight-pad,s=upper.z
  for(const [a,b,c,e] of [[x-w/2,l,z-d/2,z+d/2],[r,x+w/2,z-d/2,z+d/2],[l,r,z-d/2,n],[l,r,s,z+d/2]])
    draw((a+b)/2,(c+e)/2,b-a,e-c)
}
const navy='#184051',stone='#bcc1bf',tile='#82969e',chrome='#d2d5ce',ink='#364453'
function tactile(k,z,y){
  k.box(0,y,z,2.66,.02,.35,'#df9e25')
  for(let i=-11;i<=11;i++)for(let j=-1;j<=1;j++)k.cyl(i*.11,y+.014,z+j*.105,.025,.013,'#ffdd61',6)
}
function stair(k,street){
  for(let n=0;n<2;n++){
    const start=n*(flight+pad),top=-n*count*rise
    for(let i=1;i<=count;i++){
      const y=top-i*rise,z=-start-(i-.5)*run
      k.box(0,y-.112,z,2.82,.216,run,ink)
      k.box(0,y-.024,z-.014,2.82,.048,run+.017,i%2?stone:'#adb6b7')
      k.box(0,y+.004,z-.133,2.75,.009,.056,'#344852')
      k.box(0,y+.004,z-.173,2.75,.009,.021,'#f6ca64')
      k.box(0,y+rise*.48,z+run*.5-.008,2.81,rise*.75,.016,tile)
      for(const s of [-1,1]){
        const h=n===0?1.03-y:1.07
        k.box(s*1.424,y+h/2-.27,z,.162,h+.54,run,'#687788')
        k.box(s*1.424,y+h,z,.178,.068,run,stone)
        k.box(s*1.334,y+.085,z,.038,.17,run,ink)
      }
    }
    for(const s of [-1,1]){
      const x=s*1.195
      k.beam([x,top+.91,-start],[x,top+.91-count*rise,-start-flight],.067,chrome)
      for(let i of [0,3,6,9]){
        const y=top-i*rise,z=-start-i*run
        k.cyl(x,y+.38,z,.035,1.06,chrome)
        k.cyl(x,y+.023,z+.048,.079,.046,ink)
        k.box(s*1.269,y+.668,z,.17,.039,.048,chrome)
        k.ball(x,y+.91,z,.051,.051,.051,ink)
      }
      k.beam([s*1.42,top-.44,-start],[s*1.42,top-.44-count*rise,-start-flight],.23,ink)
    }
  }
  const mid=-count*rise
  k.box(0,mid-.18,-landing,2.88,.36,pad,tile)
  for(let s of [-1,1]){
    k.box(s*1.424,mid/2+.31,-landing,.162,1.45-mid,pad,tile)
    k.box(s*1.195,mid+.91,-landing,.068,.068,pad,chrome)
    k.box(s*1.425,1.03,-landing,.183,.068,pad,stone)
    for(const d of [.08,2.51,5.08])k.box(s*1.42,2,-d,.14,2.1,.12,navy)
    for(const y of [1.32,2.85])k.box(s*1.42,y,-2.58,.083,.06,5.2,chrome)
    for(let j=0;j<9;j++)k.box(s*1.338,.27-j*.235,-2.61,.009,.016,5.22,'#475c68')
    for(let j=0;j<12;j++)k.box(s*1.335,-.67,-.22-j*.43,.008,2.07,.012,'#475c68')
  }
  k.box(0,3.1,-2.53,3.23,.19,5.66,navy)
  for(let z of [-1,-3.75]){
    k.box(0,2.989,z,1.62,.064,.22,'!#fff3ca')
    k.glow(0,2.92,z,1.6,0xffd091,.32)
  }
  k.box(0,2.713,-.05,3.04,.57,.16,ink)
  k.plane(0,2.72,.039,2.94,.52,label('↘　地下街   B1', '#fff8cc',navy))
  k.plane(0,2.72,-.14,2.94,.52,label('↑　西の商店街','#fff8cc',navy),Math.PI)
  k.box(0,1.46,-5.2,2.94,3.12,.12,tile)
  k.plane(0,.84,-5.128,2.54,.49,label('名無し ・ バー774  ↓', '#fff6c4',navy))
  if(street){
    tactile(k,.38,.012)
    k.box(0,-.164,-6.96,2.84,.026,3.5,ink)
    for(const s of [-1,1])k.box(s*1.27,-.211,-6.89,.083,.044,3.28,'!#ffda92')
  }
}
export function metroGate(k,g){
  const {x,y,z}=upper
  k.group(x,y,z,0,()=>stair(k,true))
  for(const s of [-1,1])g.block(x+s*1.37,z-2.6,.34,5.28,5.1,-2)
  g.block(x,z-5.19,2.89,.14,5.1,-2)
  g.overhead(x,z-2.59,3,5.3,.17,2.92)
  g.stair=upper
  const hall=new T.Group()
  hall.name='地下街・階段の先'
  hall.position.set(x,y-lower.y,z-(lower.z+90))
  const preview=new Kit(hall)
  hallBeyondSteps(preview)
  tactile(preview,-1.33,.041)
  preview.finish()
  for(const mesh of hall.children)mesh.castShadow=false
  hall.visible=false
  k.root.add(hall)
  return hall
}
export function concourse({k,g,X,Z}){
  g.stair=lower
  for(let s of [-1,1]){
    g.block(s*1.41,-85.93,.38,9.24,4.5)
    k.box(s*1.43,1.61,5.28,.16,3.22,7.38,tile)
    k.group(s*3.68,0,Z-.014,Math.PI,()=>{
      k.plane(0,2.65,0,4.67,5.34,flat(ink))
      for(let n=-2;n<=2;n++)k.box(n*.878,2.12,.052,.854,4.22,.087,n%2?'#bfb9ac':'#d6cfbd')
      k.box(0,1.12,.131,4.42,.177,.129,'#097975')
      k.box(0,2.32,.149,3.43,1.22,.15,navy)
      k.plane(0,2.51,.239,3.27,.58,label(s<0?'西商店街　 G03':'地下街　 B1','#fff6da',navy))
      k.plane(0,1.985,.239,3.28,.344,label(s<0?'地上出口　→':'←　地上出口',ink,'#ffd564'))
      k.box(0,3.227,.139,3.377,.092,.302,'!#fff3ca')
    })
    k.plane(s*X,2.65,0,18,5.34,flat('#938477'),-s*half)
    for(let i=0;i<16;i++)k.box(s*5.972,.82,-8.51+i,.05,1.62,.985,i%2?ink:navy)
    // The dado rail stops at each side of the shop front on this wall.
    const shop=s<0?-.21:1.08
    for(const [a,b] of [[-9,shop-3.05],[shop+3.05,9]])k.box(s*5.92,1.68,(a+b)/2,.16,.096,b-a,'#cc9252')
  }
  g.block(0,-81.49,2.9,.86,4.2)
  k.plane(0,5.31,-3.9,12,10.2,flat('#313944'),0,half)
  for(const s of [-1,1]){
    k.plane(s*3.67,5.31,5.07,4.7,8.11,flat('#313944'),0,half)
    k.box(s*1.46,4.15,5.2,.24,2.43,7.66,ink)
    k.box(s*1.455,2.71,1.05,.21,1.24,.23,ink)
    k.box(s*1.455,1.58,.97,.22,3.16,.21,tile)
    for(let z of [2,5,7.5])k.box(s*3.7,5.18,z,1.77,.092,.19,'!#ffefbb')
  }
  k.group(0,lower.y,lower.z+90,0,()=>stair(k,false))
  tactile(k,-1.33,.041)
  k.box(0,3.74,.98,3.05,.52,.12,navy)
  k.plane(0,3.74,.91,2.95,.48,label('↑  地上出口　西商店街','#fff5c7',navy),Math.PI)
  k.box(0,3.442,.98,2.28,.044,.13,'!#fff1be')
}
// Layers of street geometry beyond the opening; no photo or white backdrop.
export function streetView(k){
  const sky=flat('#87bcdc'),glass=flat('#ecc98b')
  k.plane(0,7.5,19,28,18,sky,Math.PI)
  k.box(0,4.07,16,4.8,1.29,.4,'#915845')
  for(let i=-3;i<=3;i++){
    k.box(i*.59,4.23,15.76,.55,.86,.061,glass)
    k.box(i*.59,4.32,15.7,.57,.057,.06,ink)
    k.box(i*.59,4.68,15.43,.59,.14,.83,i%2?'#b24332':'#ffdfa9')
  }
  k.plane(0,4.97,15.66,2.94,.56,label('西 商 店 街','#fff7c8',navy),Math.PI)
  for(let j=-4;j<=4;j++)k.ball(j*.42,5.55+j*j*.028,11.82,.085,.086,.085,glass)
  k.box(0,3.34,13.38,15,.16,11.43,stone)
  for(const s of [-1,1]){
    k.group(s*3.08,3.43,13.55,-s*half,()=>{
      k.box(0,2.67,0,8.2,5.38,.44,'#985137')
      for(let i=-3;i<=3;i++){
        k.box(i,1.36,.25,.91,1.97,.052,glass)
        k.box(i,3.86,.25,.71,1.26,.052,glass)
        k.box(i,1.35,.3,.036,2,.051,ink)
      }
      k.box(0,2.67,.56,8.28,.14,1.12,navy)
      k.plane(0,2.34,1.15,3.46,.56,label(s===1?'日和湯':'金魚屋','#fff4cf','#963f38'))
    })
    k.cyl(s*1.69,4.98,12,.056,3.14,ink)
    k.box(s*1.69,6.53,12,.39,.64,.39,glass)
    k.ball(s*2.77,6.44,16,1.47,1.73,1.38,'#426753',1)
  }
  return (_,night,lights,weather)=>{
    sky.color.set(weather==='晴れ'?'#82c8ed':'#8a9db0').multiplyScalar(1-night*.94)
    glass.color.set('#ffcf82').multiplyScalar(.47+.49*lights)
  }
}
