import {T,half,flat,canvas,TAU,lampTex} from './art.js'
import {furnish,footboard,exitPanel,enclosure,fittings,painting} from './furnish.js'
import {plaque} from './shop-signs.js'
import { opening } from './star-room.js'
const oak='#c17b4c',nut='#723c2a',gold='#e7ae58',cream='#fff1cd',blue='#276281',iron='#31273a'
const metal=()=>new T.MeshPhongMaterial({color:0xe0dbcc,specular:0xdcd8cc,shininess:33})
function noise(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function tiles(color,n,m,gloss=11){
  const random=noise(21)
  const map=canvas(512,512,c=>{
    c.fillStyle='#f7dbbc';c.fillRect(0,0,512,512)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=i*512/n,y=j*512/m,w=512/n-1.35,h=512/m-1.35
      c.fillStyle=color;c.fillRect(x,y,w,h)
      c.fillStyle='rgba(35,13,31,'+random()*.18+')';c.fillRect(x,y,w,h)
      c.fillStyle='#fffbea49';c.fillRect(x,y,w,1.8);c.fillRect(x,y,1,h)
    }
  })
  return new T.MeshPhongMaterial({map,shininess:gloss,specular:0x443b31})
}
function starfield(rounds,sky){
  const rng=noise(831)
  const map=canvas(1024,512,c=>{
    c.fillStyle='#101539';c.fillRect(0,0,1024,512)
    if(!sky)for(let i=0;i<345;i++){
      const x=rng()*1024,y=438-x*.36+Math.sin(x*.013)*45+(rng()-.5)*186
      const g=c.createRadialGradient(x,y,0,x,y,12+76*rng())
      g.addColorStop(0,['#cf81ee46','#5e82fe60','#aebafa54','#0c0b3659'][i%4])
      g.addColorStop(1,'#39206100');c.fillStyle=g;c.fillRect(x-90,y-90,180,180)
    }
    for(let i=0;i<(sky?530:1200);i++){
      const x=rng()*1024,y=rng()*512,r=.4+rng()**5*1.8
      c.fillStyle=i%4?'#fff4c8':'#bceaff'
      c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
      if(i%22===0){c.fillRect(x-.66,y-5,1.32,10);c.fillRect(x-4,y-.65,8,1.3)}
    }
    c.globalCompositeOperation='destination-out'
    for(const [x,y,r] of rounds){
      c.beginPath();c.ellipse((.5+x/11)*1024,(1-y/5.4)*512,r*1024/11,r*512/5.4,0,0,TAU);c.fill()
    }
  })
  return flat(0xffffff,{map,alphaTest:.6})
}
// Open wall bays look onto several shallow layers, all in the local shop frame.
export function outlook(p,Z,coast,updates){
  const {plane}=p,sky=flat('#8cc9ed'),distant=flat('#7d90ab'),near=flat('#8d7768'),trees=flat('#426a58'),lights=flat('#e1c18e')
  plane(0,-5.3,-Z-11,80,24,sky)
  plane(0,-4.65,-Z-6,58,13,distant)
  for(let i=-6;i<=6;i++){
    const x=i*2.9,y=1.63+Math.sin(i*4.9)*.54
    if(!coast){
      plane(x,.42,-Z-5.5,2.86,3.8+y,distant)
      plane(x,.42,-Z-3.7,2.82,1.64+y,near)
      for(let j=-1;j<=1;j++)plane(x+j*.75,y*.5+.65,-Z-3.6,.48,.57,lights)
      plane(x,y*.5+1.22,-Z-3.42,2.91,.22,trees)
    }else{
      plane(x,.65,-Z-4,3,2.33,near)
      plane(x,1.63+i%3*.05,-Z-3.97,1.3,.047,lights)
    }
    plane(x+.44,1.17,-Z-1.1,.076,2.19,trees)
    for(let j=-2;j<=2;j++)plane(x+.44+j*.17,1.75-.14*Math.abs(j),-Z-1.09,.24,.91,trees)
  }
  const rain=new T.Color('#8c9aab')
  let prev=''
  updates.push((time,n,lamps,weather)=>{
    const key=weather+Math.round(lamps*80)+':'+Math.round(n*80)
    if(prev===key)return
    prev=key
    const haze=weather==='霧'?.68:weather==='雨'?.45:weather==='晴れ'?0:.23
    sky.color.set('#8cc9ed').lerp(new T.Color('#ffa677'),lamps).lerp(new T.Color('#131d48'),n).lerp(rain,haze*.69)
    near.color.set(coast?'#3ba9cc':'#aa7960').lerp(rain,haze).multiplyScalar(1-.83*lamps)
    trees.color.set('#4a7154').multiplyScalar(1-.75*lamps)
    distant.color.set('#728bab').lerp(rain,haze).multiplyScalar(1-.84*lamps)
    lights.color.set(lamps>.4?'#ffce7e':'#b7d7d6')
  })
}
function plasterFinish(wall){
  // Paint a soft falloff under the eaves and along the skirting, per interior.
  return flat(0xffffff,{map:canvas(512,256,(c,w,h)=>{
    c.fillStyle=wall;c.fillRect(0,0,w,h)
    const wash=c.createLinearGradient(0,0,0,h)
    for(const [y,colour] of [[0,'#28142891'],[.24,'#37191221'],[.56,'#ffe5ab27'],[1,'#1a111d92']])
      wash.addColorStop(y,colour)
    c.fillStyle=wash;c.fillRect(0,0,w,h)
    for(let i=0;i<3000;i++){
      c.fillStyle=i%2?'#ffeccb12':'#51372d13'
      c.fillRect((i*29.341)%w,(i*17.45+i*i*.017)%h,1.4,.87)
    }
  })})
}
export function envelope(p,{name,trim,wall,stars,bath,coast,side,tea,lanterns,windows,updates,dome}){
  const {k,plane,box,ball,cyl,tag,X,Z}=p
  enclosure(p.k,p.X,p.Z,dome?9.3:undefined)
  const wood=flat(nut),gilt=flat(gold),plaster=plasterFinish(wall)
  const rounds=stars?[[-.96,2.49,.69],[2.86,2.49,.69]]:[]
  const blueTile=bath&&tiles('#5996bd',30,6)
  outlook(p,Z,coast,updates)
  if(stars){
    plane(0,2.7,-Z,2*X,5.4,starfield(rounds,false))
    for(const [x,y,r] of rounds){
      k.add(new T.TorusGeometry(r,.079,7,36),gold,x,y,-Z+.03,1,1,1)
      k.add(new T.TorusGeometry(r+.1,.031,6,36),oak,x,y,-Z+.03,1,1,1)
    }
  }else{
    const [x,y,w,h]=windows,l=x-w/2,r=x+w/2
    for(const [cx,cy,a,b] of [[(l-X)/2,2.7,X+l,5.4],[(X+r)/2,2.7,X-r,5.4],[x,(y+h/2+5.4)/2,w,5.4-y-h/2],[x,(y-h/2)/2,w,y-h/2]])
      plane(cx,cy,-Z,a,b,plaster)
    const pane=flat('#d9f9ff',{transparent:true,opacity:bath?.48:.12,depthWrite:false})
    plane(x,y,-Z+.01,w,h,pane)
    const count=Math.max(2,Math.round(w/1.1))
    for(let j=0;j<=count;j++)box(l+w*j/count,y,-Z+.09,.074,h,.13,nut)
    for(const a of [-.5,.27,.5])box(x,y+h*a,-Z+.09,w+.16,.09,.16,nut)
    if(bath)plane(0,1.03,-Z+.02,2*X,2.06,blueTile)
  }
  for(let i=1;i<=3;i++)k.group(0,0,0,i*half,()=>{
    const a=i===2?X:Z,b=i===2?Z:X
    if(i!==2){
      const u=(i===1?1:-1)*(a+6)
      plane(u,3.19,-b,12,6.38,plaster)
      plane(u,.59,-b+.01,12,1.18,blueTile||wood)
      plane(u,1.17,-b+.02,12,.074,gilt)
    }
    if(stars && (i===1 || i===2)){
      const wx=i===1?1.36:3.32
      const mask=canvas(512,256,c=>{
        c.fillStyle=wall;c.fillRect(0,0,512,256);c.globalCompositeOperation='destination-out'
        c.beginPath();c.ellipse(256+256*wx/a,116,256*.73/a,256*.73/5.4,0,0,TAU);c.fill()
      })
      plane(0,2.7,-b,2*a,5.4,flat(0xffffff,{map:mask,alphaTest:.6}))
      for(let j=0;j<25;j++){
        const u=j*TAU/25
        plane(wx+Math.sin(u)*.73,2.95+Math.cos(u)*.73,-b+.017,.16,.27,gilt,0,0,-u)
      }
      const sky=flat('#a0cbea')
      plane(0,-1.3,-b-4,28,16,sky)
      plane(wx,1.73,-b-2.6,12,1.83,wood)
      for(let j=-6;j<=6;j++)plane(wx+j*.89,2.29,-b-2.55,.5,.42,gilt)
      updates.push((t,n,l,w)=>sky.color.set(w==='晴れ'?'#a1d8ff':'#9dabb8').multiplyScalar(1-.91*n))
    }else if(i===side)bay(p,i,a,b,tea,coast,wall,updates)
    else plane(0,2.7,-b,2*a,5.4,plaster)
    plane(0,bath?1.04:.59,-b+.01,2*a,bath?2.08:1.18,blueTile||wood)
    for(let j=-2;j<=2;j++)if(i!==side && (!stars||j!==1))plane(j*(a-.09)/2,2.69,-b+.03,.11,5.38,wood)
    for(const h of [.11,bath?2.1:1.17,4.41,4.68])plane(0,h,-b+.04,2*a,.074,gilt)
    if(i!==2){
      k.shade(0,0,-b+.05,2*a+1,1.04)
      for(const [y,h,d] of [[.102,.19,.154],[bath?2.11:1.17,.092,.135],[4.65,.148,.18],[5.18,.24,.273]])
        box(0,y,-b+d*.5,a*2,h,d,nut)
      if(!bath)for(let j=-7;j<8;j++){
        const x=j*a/7.5
        box(x,.584,-b+.061,.035,1.02,.054,oak)
        box(x,.584,-b+.09,.011,1.02,.005,iron)
      }
      if(i!==side&&!stars&&!bath){
        const seaside=coast||/金魚|ラムネ/.test(name)
        for(let j of [-1,1]){
          const x=j*a*.49,y=2.79
          box(x,y,-b+.075,2.37,1.73,.113,nut)
          box(x,y,-b+.14,2.22,1.6,.039,cream)
          plane(x,y,-b+.164,1.98,1.35,painting(seaside?(j===1?'海':'夕月'):tea?'富士':j===1?'星図':'地図'))
          box(x,y+1.025,-b+.17,1.43,.083,.24,iron)
          box(x,y+.973,-b+.212,1.33,.024,.14,'!#ffe6a2')
          k.glow(x,y+.911,-b+.24,1.49,0xffce75,.37)
        }
      }
    }
    if(i===2){
      exitPanel(p.k,-b+.06,trim)
      tag(name,-a*.64,2.48,-b+.08,2.13,.72,trim)
      for(let s of [-1,1])plane(1.36*s,2.58,-b+.11,.23,.64,flat('#ffcd7a'))
    }
  })
  if(dome)opening(p,plaster)
  else{
    plane(0,5.39,0,X*2,Z*2,
      stars?starfield([],true):flat('#aa7550'),0,half)
    plane(0,5.39,Z+6,X*2,12,plaster,0,half)
    for(let z of [-Z+.14,0,Z-.14])box(0,5.19,z,2*X,.27,.19,nut)
  }
  for(const [x,z,y=3.75] of lanterns){
    const top=dome?4.72:5.37
    cyl(x,(top+y)/2,z,.026,top-y,iron)
    cyl(x,top-.079,z,.143,.115,nut,12)
    if(fittings)k.group(x,y,z,0,()=>k.model(tea||bath||/たこ焼き|うどん/.test(name)?fittings.chochin:fittings.pendant))
    else ball(x,y-.16,z,.18,.195,.18,'!#ffdc8c',1)
    k.glow(x,y-.17,z,2.34,0xffb758,.67)
    k.light(x,0,z,5,5,0xffb875,.46)
  }
}

export function counter(p,x,z,a,paint){
  const {box,k,block}=p
  box(x,.51,z,a,.86,.93,paint)
  box(x,.96,z,a+.18,.11,1.12,oak)
  box(x,.1,z,a-.08,.17,.9,nut)
  for(let i=0;i<=Math.round(a/.45);i++)box(x-a/2+a*i/Math.round(a/.45),.51,z+.47,.036,.81,.052,nut)
  box(x,.86,z+.47,a,.045,.05,gold)
  k.shade(x,0,z,a*1.49,2.2)
  block(x,z,a,1,1.03)
  register(p,x+a/2-.44,1.03,z)
}
function register({box},x,y,z){
  box(x,y+.09,z,.49,.18,.34,iron)
  box(x,y+.26,z-.07,.42,.23,.11,nut,0,-.27)
  box(x,y+.27,z,.35,.14,.014,'!#7bd9bc',0,-.27)
  for(let j=-2;j<=2;j++)box(x+j*.064,y+.187,z+.082,.044,.025,.05,cream)
}
export function sofa(p,x,z,dir,col){
  const {k,box,ball,g,block}=p
  k.group(x,0,z,dir,()=>{
    for(let i of [-1,1]){
      for(let j of [-1,1])box(i*1.18,.139,j*.32,.12,.28,.12,nut)
      box(i*1.35,.51,0,.17,.54,1.05,col)
      box(i*1.35,.81,0,.21,.08,1.08,oak)
      box(i*.63,.39,0,1.23,.29,.93,col)
      box(i*.63,.78,-.42,1.24,.92,.26,col,0,-.13)
      box(i*.63,.44,.465,1.19,.016,.018,gold)
      ball(i*.99,.79,-.14,.263,.294,.132,i<0?'#5e9fb0':'#d29959',1)
    }
    k.shade(0,0,0,4.6,1.98)
  })
  const turn=Math.abs(Math.sin(dir))>.5
  block(x,z,turn?.92:2.83,turn?2.83:.92,1.11)
  g.seat({x,z:z-90,dir,kind:'ソファ',height:.53,capacity:2,spacing:1.21,forward:1.04,side:1.92})
}
export function vapour(p,updates,x,y,z,r){
  const m=flat('#fff7df',{map:lampTex,transparent:true,opacity:.53,depthWrite:false})
  const g=new T.Group()
  p.k.root.add(g);g.position.set(x,y,z-90)
  for(let j=0;j<6;j++){
    const steam=new T.Mesh(new T.PlaneGeometry(r,r*1.52),m)
    g.add(steam)
  }
  updates.push(t=>g.children.forEach((o,i)=>{
    const a=(t*.41+i/6)%1
    o.position.set((Math.sin(i*32)*.48+.14*Math.sin(t+i))*r,a*r,Math.cos(i*14)*r*.28)
    o.scale.setScalar(.54+Math.sin(a*Math.PI)*.82)
  }))
}
function galaxy(p,updates){
  const {k,plane,box,cyl,ball,beam,tag,cup,plant,bottle,desk}=p
  plane(.91,3.95,-4.83,4.81,1.08,plaque('喫茶☆銀河'))
  const glass=flat('#bafaff',{transparent:true,opacity:.33,depthWrite:false})
  for(let row=0;row<3;row++){
    const y=1.29+row*.57
    box(-3.52,y,-4.56,3.13,.094,.61,oak)
    box(-3.52,y-.057,-4.25,3.14,.029,.025,'!#ffd482')
    for(let j=0;j<7;j++){
      const x=-4.78+j*.412
      if((row*2+j)%4===1)bottle(x,y+.044,-4.61,j%2?blue:nut)
      else cup(x,y+.05,-4.54,j%3?'#81c6ba':cream,.103)
    }
  }
  counter(p,-.58,-1.97,6.16,'#283659')
  tag('珈琲  450   /   星のクッキー  250',-.52,.58,-1.465,3.18,.43,'#292131')
  for(let j=0;j<6;j++){
    const x=j<3?-3.22+j*.49:.69+(j-3)*.42
    cyl(x,1.26,-1.91,.183,.462,glass,12)
    cyl(x,1.516,-1.91,.185,.063,oak,12)
    for(let i=0;i<9;i++)ball(x+Math.sin(9*i)*.086,1.099+.037*i,-1.89+.072*Math.cos(7*i),.076,.061,.052,j%2?gold:'#bf663f')
  }
  const steel=metal()
  ball(-.53,1.25,-1.98,.256,.236,.23,steel,1)
  beam([-.56,1.21,-1.98],[-.97,1.46,-1.98],.078,steel)
  k.add(new T.TorusGeometry(.201,.033,5,16),iron,-.53,1.44,-1.98,1,1,1)
  cup(.11,1.024,-1.8,cream)
  cyl(.11,1.4,-1.8,.072,.26,oak,12,.196)
  for(const s of [-1,1]){
    const x=s*3.19
    sofa(p,4.67*s,1.34,-s*half,'#274475')
    desk(x,1.32,1.09,2.64,.687)
    cup(x,.697,.55,'#84ddd2');vapour(p,updates,x,.95,.55,.39)
    plant(x,.69,2.21)
    cyl(x,.721,1.38,.31,.049,cream,24)
    for(let j=-1;j<=1;j++)cyl(x+j*.115,.77,1.38+j*.084,.12,.063,gold,9)
    plant(s*4.85,0,3.78,true);plant(s*4.65,0,-2.6)
    k.group(s*5.42,0,1.34,-s*half,()=>{
      if(s>0)tag('天の川珈琲',0,2.34,0,2.42,.84,'#263259',cream)
    })
  }
  k.ground(0,.017,2.29,3.46,4.34,flat(0xffffff,{map:canvas(256,320,c=>{
    c.fillStyle='#23518a';c.fillRect(0,0,256,320);c.strokeStyle='#e0bd72';c.lineWidth=3;c.strokeRect(7,7,242,306)
    c.beginPath()
    for(let i=0;i<21;i++){const x=126+93*Math.cos(5.91*i+Math.cos(i)),y=33+i*12+Math.sin(i*5)*18;c.lineTo(x,y);c.fillStyle='#fff2ac';c.fillRect(x-3,y-3,6,6)}
    c.lineWidth=1;c.stroke()
  })}))
}
function sento(p,updates){
  const {k,plane,box,cyl,ball,beam,tag,poster,bench,block,bottle,X,Z}=p
  const steel=metal(),water=new T.MeshPhongMaterial({color:0x4dccda,transparent:true,opacity:.66,shininess:65,specular:0xfffede})
  poster('富士',-2.74,2.71,-Z+.099,4.9,2.38)
  plane(.93,4.28,-Z+.04,2.66,.78,plaque('日和湯'))
  // Dry lobby, then a curtained doorway into the wet room.
  k.ground(0,.014,2.57,11.65,4.61,tiles('#cf9961',24,9))
  for(const s of [-1,1]){
    box(s*3.57,1.23,.16,4.56,2.46,.14,nut)
    box(s*3.57,1.65,.16,4.48,1.4,.151,'#ffdc9c')
    for(let j=-5;j<=5;j++)box(s*3.57+j*.41,1.65,.16,.054,1.44,.18,nut)
    block(s*3.57,.16,4.56,.14,2.46)
    box(s*.64,2.57,.16,1.22,.89,.05,blue)
    tag('ゆ',s*.64,2.57,.192,.61,.55,blue)
  }
  box(0,3.06,.16,11.7,.1,.17,nut)
  counter(p,-3.24,1.69,2.71,nut)
  tag('番 台',-3.24,.53,2.18,1.38,.48,nut)
  tag('入浴料　450円',-3.24,2.65,.27,2.1,.47,nut)
  for(let i=0;i<4;i++)box(-4,1.06+.089*i,1.78,.64,.083,.34,i%2?cream:blue)
  // Shoe cubbies and open towels alternate with keyed locker doors.
  for(let side=0;side<2;side++){
    const x=side?3.53:-X+.42,z=side?.64:2.68
    k.group(x,0,z,side?0:half,()=>{
      tag(side?'脱衣棚':'下駄箱',0,2.73,.33,1.56,.42,nut)
      box(0,1.23,-.31,2.81,2.4,.08,nut)
      for(let j=-2;j<=2;j++)box(j*.69,1.22,0,.048,2.41,.67,oak)
      for(let j=0;j<=4;j++)box(0,.063+j*.59,0,2.83,.063,.69,oak)
      for(let j=0;j<16;j++){
        const a=(j%4-1.5)*.69,b=.11+.59*Math.floor(j/4)
        if(side&&j%5){
          box(a,b+.257,.32,.64,.527,.054,j%3?oak:nut)
          ball(a+.195,b+.25,.38,.05,.05,.058,gold)
        }else if(side){
          for(let n=0;n<3;n++)box(a,b+.053+n*.111,.05,.47,.102,.42,n%2?cream:blue)
        }else if(j%3)for(let s of [-1,1]){
          box(a+.135*s,b+.069,0,.207,.088,.46,nut)
          beam([a+.13*s,b+.185,.14],[a+.13*s+.086,b+.11,-.016],.056,cream)
          beam([a+.13*s,b+.185,.14],[a+.13*s-.086,b+.11,-.016],.056,cream)
        }
      }
    })
    block(x,z,side?2.8:.69,side?.72:2.81,2.44)
  }
  // The bath has an open well, a tiled bottom and a split stone rim.
  const x=3.27,z=-2.54
  k.ground(x,.04,z,3.97,3.81,tiles('#32809f',13,11))
  for(let s of [-1,1]){
    box(x+s*1.99,.32,z,.21,.64,3.94,cream)
    box(x,.32,z+s*1.86,3.93,.64,.22,cream)
    box(x+s*1.99,.65,z,.29,.09,4.07,oak)
    box(x,.65,z+s*1.86,3.84,.09,.29,oak)
  }
  block(x,z,4.15,3.95,.64)
  k.box(x,.48,z,3.78,.034,3.52,'#55c4cc')
  for(const u of [-.72,.72])p.g.seat({x:2.13,z:z+u-90,dir:-half,kind:'湯船',height:.025,forward:1.64})
  const pool=new T.Mesh(new T.PlaneGeometry(3.8,3.58,16,14),water)
  pool.rotation.x=-half;pool.position.set(x,.55,z-90);k.root.add(pool)
  const v=pool.geometry.attributes.position
  updates.push(t=>{
    for(let i=0;i<v.count;i++)v.setZ(i,.022*Math.sin(i*4+t*2.14)+.011*Math.sin(i*17+t))
    v.needsUpdate=true;pool.geometry.computeVertexNormals()
  })
  for(let i=0;i<3;i++){
    vapour(p,updates,x-1+i, .59,z+Math.sin(i*4),1.21)
    const a=2+i*1.23
    cyl(a,1.36,-Z+.53,.08,.79,steel,10,.08,half)
    cyl(a,1.22,-Z+.93,.08,.34,steel)
    cyl(a,.808,-Z+.93,.043,.59,'!#acf1f1')
    k.ground(a,.57,-Z+.93,.79,.78,flat(0xffffff,{transparent:true,map:lampTex,depthWrite:false}))
    k.group(-X+.067,0,-3.78+i*1.21,half,()=>{
      box(0,1.34,0,.85,.96,.11,nut);box(0,1.34,.067,.76,.86,.04,'!#a0cfd7')
      cyl(0,.66,.24,.052,.47,steel,9,.052,half)
      cyl(0,.57,.47,.048,.22,steel)
      cyl(0,.18,.62,.19,.36,gold,14,.265);cyl(0,.363,.62,.218,.012,nut,14)
    })
  }
  block(-X+.4,-2.57,.76,3.51)
  for(let s of [-1,1]){
    if(s>0)bench(3.28,2.11,-half,nut,'ベンチ')
    cyl(s*2.04,.046,3.32,.32,.08,nut,14)
    for(let i=0;i<6;i++)k.add(new T.TorusGeometry(.31+.02*i,.031,5,16),i%2?oak:gold,s*2.04,.094+i*.049,3.32,1,1,1,half)
    box(s*2.04,.21,3.32,.52,.17,.33,cream)
    block(s*2.04,3.32,.56,.58,.35)
  }
  block(5.11,3.73,1.08,1.71,2)
  k.group(5.21,0,3.72,-1.12,()=>{
    box(0,1.03,0,1.69,1.99,.58,cream)
    box(0,1.08,.31,1.55,1.82,.1,'!#acdbea')
    for(let j=0;j<3;j++){
      box(0,.15+.61*j,.55,1.59,.048,.49,cream)
      for(let i=-2;i<=2;i++)bottle(i*.29,.18+.61*j,.53,cream)
    }
    for(const i of [-1,1])box(i*.81,1.04,.5,.06,1.95,.51,oak)
    box(0,2.1,.36,1.74,.39,.83,nut)
    tag('牛 乳',0,2.1,.79,1.38,.37,nut)
  })
}
export function featureShop(scene,name){
  const bath=name==='日和湯',trim=bath?blue:'#174b71',updates=[]
  const style={w:bath?11.7:11,d:9.8,dim:!bath,trim,wall:bath?'#f4cc9d':'#17264a',
    surface:bath?tiles('#54a2bf',32,27,37):tiles('#aa6650',18,16)}
  style.shell=p=>envelope(p,{...style,name,bath,stars:!bath,updates,windows:[3.55,2.99,3.86,1.49],
    lanterns:bath?[[-4,1],[-1,-2.61],[2,1.55],[4,-2.91]]:[[-3.33,1.44,3.23],[3.33,1.44,3.23],[-2.85,-2.5,3.74],[3.45,-2.33,3.97]]})
  const room=furnish(scene,style,p=>(bath?sento:galaxy)(p,updates))
  room.shop=true
  room.host=bath?{x:-3.24,z:-89.25}:{x:-1.83,z:-93.38}
  footboard(room)
  room.animate=(...args)=>updates.forEach(f=>f(...args))
  return room
}

// Each shop has an independently chosen display bay, lighting direction,
// floor finish and frontage. The service end stays at local Z = -6.
export function retail(name,wall,trim,updates){
  const domed=/天文/.test(name), coast=/波音|港の|海風荘|ミズイロ/.test(name), night=/天文|夜ふかし|宵待/.test(name)
  const tea=/茶房|海風荘|月見|夕月/.test(name), office=/交番|開発局|写真館|時計|めがね/.test(name)
  const side=/花屋|レコード|ラムネ|ミズイロ|海風荘|夕月|月見|たこ焼き|うどん|夜ふかし|写真館|開発局/.test(name)?3:1
  const seed=[...name].reduce((s,c)=>s+c.charCodeAt(0),0)
  const color=night?'#4a3554':office?'#b0a28b':/ソーダ|ラムネ/.test(name)?'#82c3c8':'#cc9e75'
  const flooring=/うどん|金魚|洋食|ソーダ|港|交番|開発局|夜ふかし|時計堂|ラムネ/.test(name)?tiles(/金魚/.test(name)?'#466369':color,12+(seed%5)*3,13+seed%8):undefined
  const opts={wall,trim,dim:night,w:/写真館|時計堂|港の雑貨店|洋食|ミズイロ|夕映え/.test(name)?12.27:13,surface:flooring}
  const lamps=domed?[[-5.35,-4.55,3.71],[5.35,-4.55,3.71],[-5.5,4.35,3.6],[5.5,4.35,3.6]]:night?[[-4,-2.85,3.71],[4,-2.85,3.71],[0,3,4.38]]:
    tea?[[-2.84,-1,3.52],[2.84,2,3.56]]:office?[[-3.6,1,4],[3.6,-1,4]]:
    Array.from({length:4},(_,i)=>[-4.65+i*3.1,seed%3===0?-.4:-2.6,3.6+(i%2)*.33])
  opts.shell=p=>{
    const X=p.X
    const shift=side===3?-1:1
    envelope(p,{name,wall,trim,updates,coast,side,tea,dome:domed,lanterns:lamps,windows:[shift*3.95,4.08,3.22,1.07]})
    if(tea)for(let i=-2;i<=2;i++)p.box(2.98+i*.91,4.85,0,.13,.19,11.9,nut)
    if(office)for(const x of [-3,3]){
      p.box(x,4.7,.8,3.22,.12,.48,iron)
      p.box(x,4.62,.8,3.08,.04,.42,'!#fff2c5')
    }
    if(night&&!domed)for(let i=0;i<7;i++){
      p.cyl(i-3,4.78,-3,.15,.34,iron,8)
      p.cyl(i-3,4.58,-3,.143,.045,'!#ffdf88')
    }
    // Display entrance, half-height returns. Keep the line to the exit open.
    const start=tea?4.91:office?4.6:night?5.56:5.16
    if(!/金魚|宵待|開発局|ラムネ|月見堂|波音|うどん|写真館|時計|洋食|たこ焼き/.test(name)){
      for(let s of [-1,1]){
        if((tea||office||coast)&&s===1)continue
        const x=(X+2.41)/2*s,w=X-2.41
        p.box(x,.35,start,w,.69,.46,trim);p.box(x,.728,start,w+.04,.084,.52,oak)
        p.block(x,start,w,.41,.75)
        for(let j=-1;j<=1;j++){
          if(j===0){
            p.k.group(x,.77,start,Math.PI,()=>p.tag(name,0,.23,0,1.55,.41,trim))
            p.tag(name,x,1.01,start+.016,1.55,.41,trim)
          }else if(tea)p.plant(x+j*1.11,.77,start)
          else if(office)p.box(x+j*1.08,.86,start,.34,.19,.35,cream)
          else p.plant(x+j*1.09,.77,start,true)
        }
      }
    }
    if(!flooring&&!/海風荘|花屋|月見|レコード|宵待|天文|波音|写真館/.test(name)){
      p.k.ground(0,.005,3.84,3.31,1.51,flat(trim))
      for(let z of [3.16,4.53])p.box(0,.014,z,3.15,.008,.036,gold)
    }
  }
  return opts
}
export function bay(p,side,a,b,tea,coast,wall,updates,mid=side===1?1.1:-.64){
  const {plane,k}=p,bar=flat(tea?nut:'#5b3829')
  const color=plasterFinish(wall), sill=tea?1.04:1.29,top=tea?3.6:3.42
  const span=tea?5.4:coast?6.86:3.88
  plane(0,sill/2,-b,2*a,sill,color);plane(0,(top+5.4)/2,-b,2*a,5.4-top,color)
  for(let s of [-1,1]){
    const extent=a-span*.5-s*mid
    plane(s*(a-extent*.5),.5*(top+sill),-b,extent,top-sill,color)
  }
  k.group(0,0,-b,0,()=>outlook(p,0,coast,updates))
  for(const s of [-1,1]){
    k.box(mid+s*span*.5,(top+sill)/2,-b+.081,.127,top-sill+.12,.161,nut)
    k.box(mid,s>0?top:sill,-b+.135,span+.26,.114,.276,oak)
  }
  if(!tea){
    plane(mid,(top+sill)*.5,-b+.029,span,top-sill,flat('#add6e6',{opacity:.127,transparent:true,depthWrite:false}))
    for(let i=0;i<4;i++)
      k.box(mid,top-.095*i,-b+.12,span,.035,.136,nut,0,.37)
  }
  const cols=tea?9:coast?4:3
  for(let i=0;i<=cols;i++)plane(mid-span/2+i*span/cols,(top+sill)/2,-b+.06,.072,top-sill,bar)
  for(let i=0;i<=(tea?5:2);i++)plane(mid,sill+(top-sill)*i/(tea?5:2),-b+.066,span+.18,.061,bar)
  if(tea)plane(mid,(top+sill)/2,-b+.01,span,top-sill,flat('#ffe5b7',{transparent:true,opacity:.64,depthWrite:false}))

}
