import {half,label} from './art.js'
import {lantern} from './props.js'

// One building for each room of the north street. Lengths are on the facade:
// x to the right, y up, z towards the street. Bodies stay behind z=0.
// eaves: parts over the pavement [x,z,width,depth,height,base] kept clear of cameras.
const plate=(k,x,y,z,w,h,text,fg,bg,frame)=>{
  if(frame)k.box(x,y,z-.06,w+.18,h+.18,.12,frame)
  k.plane(x,y,z+.012,w,h,label(text,fg,bg,91))
}
// Letters one below another, for blades and towers.
const column=(k,x,y,z,size,text,fg,bg,yaw=0)=>Array.from(text).forEach((c,i)=>
  k.plane(x,y-i*size,z,size*.94,size*.96,label(c,fg,bg,91),yaw))

export const fronts={
  1:{model:'enkai',height:7.4,light:0xffbe78,
    eaves:[[0,.6,3.44,1.2,1.4,2.66],[-2.4,.36,1.7,.72,.8,2.8],[2.4,.36,1.7,.72,.8,2.8]],
    dress(k){
      plate(k,0,4.63,-.02,2.7,.76,'宴会場','#ffe9b0','#4a2a20','#a4683c')
      for(let j=-1;j<=1;j++)k.box(j*.5,2.24,.42,.47,.56,.03,'#56407c')
      k.beam([-.86,2.54,.42],[.86,2.54,.42],.05,'#7a452c')
      for(let i=0;i<6;i++)lantern(k,(i-2.5)*1.08,5.27,.22,.52,i%2===0)
    }},
  20:{model:'yojo',height:5.6,light:0xffc987,
    eaves:[[0,.15,6.8,.3,.98,5.44],[-.04,.42,1.9,.84,.3,2.4]],
    dress(k){plate(k,-.72,3.46,.06,2.1,.74,'四畳半','#3f2a1e','#e9d3a0','#7a452c')}},
  // As in the original square: violet roof, black door, green window.
  15:{model:'hacker',height:4.6,light:0x8dffb8,goods:[[1.58,.36,.74,.56,.9],[2.62,.45,1.1,.6,.7],[-.98,.42,.4,.4,.6],[-2.72,.5,.8,.62,.3]],
    eaves:[[0,.2,6.8,.4,.5,2.88]],
    dress(k){plate(k,0,2.63,.09,3.3,.5,'ハッカーのアジト','#8dffc0','#1b1c20','#39474e')
      // The screens behind the blind, and the light under the eaves.
      k.glow(2,1.6,.5,2.5,0x9a78ff,.42);k.glow(-2.3,2.75,.5,1.9,0x58f09a,.26);k.glow(2.4,2.85,.5,1.6,0x58f09a,.22)}},
  // As in the original street: a plain brick box, wine slab and yellow light.
  12:{model:'bar',height:4.6,roof:4.3,light:0xffd060,
    eaves:[[0,.57,2.3,1.15,1,2.5]],
    dress(k){
      k.plane(0,3.12,.682,1.36,.5,label('BAR','#3a2c00','#ffe92e',91))
      plate(k,0,3.86,.09,1.5,.56,'バー','#ffe92e','#2b1512','#5a2d2b')
    }},
  // As in the original square: a grey block, a stair down and the lit stand.
  13:{model:'giko',height:4.1,light:0xffc8b8,
    eaves:[[0,.06,3.9,.2,.8,2.9]],
    dress(k){
      plate(k,0,3.3,.09,3.6,.66,'BARギコ','#e0261c','#fbfbfb','#6d6d6d')
      k.plane(2.72,.72,.962,.44,.32,label('BAR','#e0261c','#ffffff',91))
      k.plane(2.72,.4,.962,.44,.28,label('Giko','#e0261c','#ffffff',91))
      plate(k,1.62,1.62,.04,1.3,.3,'B1・下階 ↓','#4a4a4a','#e9e9e9')
    }},
  8:{model:'mart',height:3.95,light:0xf4fff4,
    eaves:[[0,.24,6.54,.48,1.24,2.7]],
    dress(k){plate(k,0,3.34,.47,3.5,.66,'コンビニ','#fffdf2','#2d9271')}},
  // As in the original square: the bent amber band with a name on each face.
  19:{model:'gyudon',height:4.05,light:0xffd98a,
    eaves:[[0,.22,6.55,.46,1.4,2.66]],
    dress(k){
      // Lit from inside, so the name can be read after dark.
      k.plane(0,3.5,.452,2.9,.8,label('吉野家','#241a08','#f7b21f',91))
      k.plane(-2.6,3.5,.092,1.16,.8,label('牛丼','#241a08','#f7b21f',76))
      k.plane(2.6,3.5,.092,1.16,.8,label('24時間','#241a08','#f7b21f',58))
    }},
  17:{model:'mona',height:6.3,light:0xffffff,
    eaves:[[0,.15,3.04,.3,1,1.9]],
    dress(k){
      plate(k,-.72,3.47,.02,4.3,.8,'もなちゃと','#33343c','#f6f6f3')
      k.plane(2.68,.22,.983,.4,.3,label('OK','#24252b','#ffffff'))
      k.plane(-2.55,.22,.176,.72,.26,label('通常','#24252b','#ffffff'))
      k.plane(-2.35,.62,.146,.58,.26,label('離席中','#24252b','#ffffff'))
      k.plane(-2.62,1.02,.196,.56,.26,label('取込中','#24252b','#ffffff'))
    }},
}

export function shopfront(k,g,index,x,z,yaw){
  const shop=fronts[index],width=6.49
  const sin=Math.round(Math.sin(yaw)),cos=Math.round(Math.cos(yaw))
  // The bar's roof is open to its guests: only the body below it is seen as solid here,
  // its walls come with the roof (bar-roof.js).
  if(shop.roof)g.overhead(x-3*sin,z-3*cos,sin?6:width,sin?width:6,shop.roof,0)
  else g.block(x-3*sin,z-3*cos,sin?6:width,sin?width:6,shop.height)
  const at=(u,v)=>[x+u*cos+v*sin,z-u*sin+v*cos]
  for(const [u,v,w,d,h,y] of shop.eaves)g.overhead(...at(u,v),sin?d:w,sin?w:d,h,y)
  if(shop.goods)for(const [u,v,w,d,h] of shop.goods)g.block(...at(u,v),sin?d:w,sin?w:d,h)
  else g.round(...at(2.72,.76),.3,.8)
  k.group(x,0,z,yaw,()=>{
    if(typeof embeddedCampus!=='undefined')k.model(embeddedCampus['front-'+shop.model])
    shop.dress(k)
    k.shade(0,.04,.5,width*1.47,2.27)
    k.glow(0,2.5,1.1,3.4,shop.light,.24)
    k.light(0,.04,1.119,6.14,4.35,shop.light,.46)
  })
}
