// Building blocks shared by the rooms rebuilt from the original floor plans.
import {T,half,flat,canvas,label} from './art.js'
import {outlook} from './shop-fitout.js'

export const library=typeof embeddedOrigin==='undefined'?null:embeddedOrigin
export const isMarker=c=>typeof c==='number'&&c>>16>250&&(c>>8&255)<6&&(c&255)>250
export function place(k,name,x,y,z,yaw=0,tint){
  const parts=library?.[name]
  if(!parts)return
  k.group(x,y,z,yaw,()=>k.model(tint?parts.map(p=>isMarker(p.color)?{...p,color:tint}:p):parts))
}
// Matte paint with only a faint falloff. No dark bands at the ceiling or floor.
export function paint(color,mottle='#ffffff'){
  return flat(0xffffff,{map:canvas(256,256,(c,w,h)=>{
    c.fillStyle=color;c.fillRect(0,0,w,h)
    const wash=c.createLinearGradient(0,0,0,h)
    for(const [y,a] of [[0,'#fff6e222'],[.55,'#fff6e200'],[1,'#3a1f1a24']])wash.addColorStop(y,a)
    c.fillStyle=wash;c.fillRect(0,0,w,h)
    for(let i=0;i<900;i++){
      c.fillStyle=i%2?mottle+'0d':'#4c322a0b'
      c.fillRect(i*37.13%w,(i*61.7+i*i*.013)%h,2,1)
    }
  })})
}
export function flooring(color,line,w,d,cell,shine){
  const map=canvas(256,256,(c,s)=>{
    c.fillStyle=color;c.fillRect(0,0,s,s)
    if(shine){
      const g=c.createLinearGradient(0,0,s,s)
      for(const [a,b] of [[0,'#ffffff00'],[.45,shine],[.62,'#ffffff22'],[1,'#ffffff00']])g.addColorStop(a,b)
      c.fillStyle=g;c.fillRect(0,0,s,s)
    }
    for(let i=0;i<420;i++){c.fillStyle=i%2?'#ffffff16':'#5f49400d';c.fillRect(i*53.7%s,i*i*.71%s,2,2)}
    c.strokeStyle=line;c.lineWidth=2;c.strokeRect(0,0,s,s)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(w/cell,d/cell)
  return new T.MeshLambertMaterial({map})
}
// Walls are single-sided and run on past the entrance, so the trailing camera
// sees one continuous room instead of the dark backing around it.
export const beyond=9, tall=7
export function wallRun(k,mat,a,b,edge,y0=0,y1=tall){
  k.plane((a+b)/2,(y0+y1)/2,edge,b-a,y1-y0,typeof mat==='function'?mat(b-a,y1-y0):mat)
}
// Solid wall with one opening: [centre, bottom, width, height].
export function pierced(k,mat,a,b,edge,[u,v,w,h]){
  wallRun(k,mat,a,u-w/2,edge)
  wallRun(k,mat,u+w/2,b,edge)
  if(v>0)wallRun(k,mat,u-w/2,u+w/2,edge,0,v)
  wallRun(k,mat,u-w/2,u+w/2,edge,v+h)
}
export function runOn(p,wide,color,line,cell,shine){
  // The same floor grid continues underneath the camera.
  const m=flooring(color,line,wide,beyond,cell,shine)
  p.k.ground(0,-.006,p.Z+beyond/2,wide,beyond,m)
}
// Seen after turning round. Only inward faces, so it never blocks the entry view.
export function glassFront(p,{frame,wall,band,trim,updates,text}){
  const {k,X,Z}=p,edge=flat(frame),face=paint(wall)
  const glass=flat('#cfe8f4',{transparent:true,opacity:.16,depthWrite:false})
  k.group(0,0,0,Math.PI,()=>{
    const e=-Z,open=X-.7
    wallRun(k,face,-X,-open,e);wallRun(k,face,open,X,e)
    wallRun(k,face,-open,open,e,2.72)
    for(const s of [-1,1])wallRun(k,flat(band),s>0?1.25:-open,s>0?open:-1.25,e+.004,0,.5)
    k.group(0,0,e,0,()=>outlook(p,0,false,updates))
    k.plane(0,1.36,e+.02,2*open,2.72,glass)
    const bar=(x,y,w,h,d=.05)=>k.plane(x,y,e+d,w,h,edge)
    bar(0,2.72,2*open+.1,.12);bar(0,2.36,2*open,.07)
    for(const s of [-1,1]){
      bar(s*open,1.36,.1,2.72)
      bar(s*(open+1.25)/2,1.42,.07,1.95)
      bar(s*(open+1.25)/2,.5,open-1.25,.08)
      bar(s*1.22,1.2,.11,2.36,.07)
      bar(s*.05,1.2,.075,2.3,.09);bar(s*1.12,1.2,.075,2.3,.09)
      bar(s*.6,.08,1.1,.12,.09);bar(s*.6,2.3,1.1,.08,.09)
      k.plane(s*.6,1.12,e+.1,1.02,.045,flat(trim));k.plane(s*.6,1.05,e+.1,1.02,.03,flat('#fff7e4'))
      k.plane(s*.13,1.06,e+.12,.045,.42,flat('#4b535a'))
    }
    k.plane(0,2.54,e+.1,1.06,.27,label(text,'#fffbe8','#2c7a52'))
  })
}
export function ceiling(p,h,mat){p.k.plane(0,h,beyond/2,2*p.X,2*p.Z+beyond,mat,0,half)}
// Garden soil outside an opened side wall; darkens with the evening.
export function garden({k,Z},from,side,updates){
  const soil=new T.MeshBasicMaterial({color:'#7c9468'}),day=new T.Color('#7c9468'),night=new T.Color('#26382f')
  k.ground(side*(from+5),-.075,0,10,2*Z+22,soil)
  updates.push((time,n,lamps)=>soil.color.copy(day).lerp(night,Math.max(n,lamps*.85)))
}
// Built in room coordinates. Heights stay below the camera test, so shelves
// block walking without making the view jump.
export const solid=(p,x,z,w,d,h=1.3)=>p.g.block(x,z-90,w,d,Math.min(h,1.35))
// Printed sheet, drawn in metres from its top left corner.
export const sans='"Yu Gothic",Meiryo,sans-serif',brush='"HGP行書体","Yu Mincho","Hiragino Mincho ProN",serif'
export function sheet(w,h,draw,px=200){
  return flat(0xffffff,{map:canvas(Math.round(w*px),Math.round(h*px),c=>{
    c.scale(px,px);c.textAlign='center';c.textBaseline='middle'
    const r=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
    const t=(text,x,y,size,color,{font=sans,weight='bold',max,align='center'}={})=>{c.textAlign=align;c.fillStyle=color;c.font=`${weight} ${size}px ${font}`;c.fillText(text,x,y,max)}
    draw(r,t,c)
  })})
}
// Shallow framed board on a wall, facing local +Z.
export function framed(k,x,y,z,w,h,frame,draw,rim=.06){
  k.box(x,y,z+.025,w+rim*2,h+rim*2,.05,frame)
  k.plane(x,y,z+.054,w,h,sheet(w,h,draw))
}
export function panels(p,h,xs,zs,color=0xfff0d2){
  for(const x of xs)for(const z of zs){
    p.box(x,h-.04,z,1.3,.07,1.3,'#d9d8d2');p.box(x,h-.08,z,1.16,.02,1.16,'!#fffdf4');p.k.light(x,0,z,3.6,3.6,color,.1)
  }
}
export function skirting(p,color,line){
  const {box,X,Z}=p,long=2*Z+beyond
  box(0,.07,-Z+.02,2*X,.14,.04,color)
  for(const s of [-1,1])box(s*(X-.02),.07,beyond/2,.04,.14,long,color)
  if(line){box(0,line[1],-Z+.02,2*X,.05,.04,line[0]);for(const s of [-1,1])box(s*(X-.02),line[1],beyond/2,.04,.05,long,line[0])}
}
