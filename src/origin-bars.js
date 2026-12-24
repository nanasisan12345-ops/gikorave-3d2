// The small bar and both floors of BAR Giko, after the original floor plans.
// Fittings come from tools/blender/{taproom,gikobar}.py.
import {T,half,flat,canvas,label} from './art.js'
import {enclosure} from './furnish.js'
import {place,paint,beyond,tall,wallRun,runOn,ceiling,solid} from './origin-parts.js'
import {sit} from './origin-halls.js'
import {outlook} from './shop-fitout.js'
import {jukeboxMachine} from './jukebox-machine.js'

// Wall with several openings: [centre, bottom, width, height], left to right.
export function openings(k,mat,a,b,edge,holes){
  let from=a
  for(const [u,v,w,h] of holes){
    wallRun(k,mat,from,u-w/2,edge)
    if(v>0)wallRun(k,mat,u-w/2,u+w/2,edge,0,v)
    wallRun(k,mat,u-w/2,u+w/2,edge,v+h)
    from=u+w/2
  }
  wallRun(k,mat,from,b,edge)
}
// Two-line sign painted at its true proportions.
function board(k,x,y,z,w,h,bg,line,rows){
  const map=canvas(512,Math.round(512*h/w),(c,cw,ch)=>{
    c.fillStyle=bg;c.fillRect(0,0,cw,ch);c.strokeStyle=line;c.lineWidth=9;c.strokeRect(16,16,cw-32,ch-32)
    c.textAlign='center';c.textBaseline='middle'
    for(const [text,color,size,at] of rows){c.font='bold '+size+'px sans-serif';c.fillStyle=color;c.fillText(text,cw/2,ch*at,cw-70)}
  })
  k.plane(x,y,z,w,h,flat(0xffffff,{map}))
}
// Framed print. The drawing is made here, so each one says what it shows.
// The wall behind the guests is seen through from outside, so it only takes planes.
export function print(k,x,y,z,yaw,w,h,frame,draw,thin=false){
  k.group(x,y,z,yaw,()=>{
    if(thin)k.plane(0,0,.05,w+.14,h+.14,flat(frame));else k.box(0,0,.03,w+.14,h+.14,.06,frame)
    k.plane(0,0,.066,w,h,flat(0xffffff,{map:canvas(256,Math.round(256*h/w),draw)}))
  })
}
// Lower wall in one sheet: boards, their seams, skirting and cap.
function wainscot(k,a,b,edge,height,board,seam,trim){
  const map=canvas(128,96,(c,w,h)=>{
    c.fillStyle=board;c.fillRect(0,0,w,h);c.fillStyle=seam;c.fillRect(0,0,3,h);c.fillRect(w-3,0,3,h)
    c.fillStyle=trim;c.fillRect(0,0,w,6);c.fillRect(0,h-16,w,16)
  })
  map.wrapS=T.RepeatWrapping;map.repeat.set((b-a)/1.6,1)
  k.plane((a+b)/2,height/2,edge+.012,b-a,height,flat(0xffffff,{map}))
}
function panels(k,a,b,edge,thin=false){
  wainscot(k,a,b,edge,1.14,'#5f3833','#472623','#3f0d0e')
  if(thin){k.plane((a+b)/2,3.72,edge+.012,b-a,.1,flat('#3f0d0e'));return}
  k.box((a+b)/2,1.13,edge+.03,b-a,.08,.06,'#3f0d0e');k.box((a+b)/2,.1,edge+.03,b-a,.2,.06,'#3f0d0e');k.box((a+b)/2,3.72,edge+.03,b-a,.1,.06,'#3f0d0e')
}
export const drinkPrint=(name,color,garnish)=>(c,w,h)=>{
  c.fillStyle='#f3e4c4';c.fillRect(0,0,w,h)
  c.fillStyle='#5e0a0c';c.fillRect(0,0,w,h*.17)
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f3e4c4';c.font='bold 27px sans-serif'
  c.fillText('本日の一杯',w/2,h*.085)
  c.fillStyle=color;c.fill(new Path2D(`M88 ${h*.42}H168L158 ${h*.76}H98Z`))
  c.strokeStyle='#3b2320';c.lineWidth=6;c.lineJoin='round';c.stroke(new Path2D(`M82 ${h*.3}L98 ${h*.77}H158L174 ${h*.3}`))
  c.fillStyle='#ffffffb0';for(const [x,y] of [[106,.45],[134,.5]])c.fillRect(x,h*y,20,20)
  c.fillStyle=garnish;c.beginPath();c.arc(172,h*.3,19,0,7);c.fill();c.strokeStyle='#fff7e0';c.lineWidth=3;c.stroke()
  c.fillStyle='#3b2320';c.font='bold 30px sans-serif';c.fillText(name,w/2,h*.89,w-20)
}
export const catPrint=(bg,fur,word)=>(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.fillStyle=fur;c.strokeStyle='#17171a';c.lineWidth=7;c.lineJoin='round'
  const face=new Path2D('M58 190V96L70 44L104 78H152L186 44L198 96V190Z')
  c.fill(face);c.stroke(face)
  c.fillStyle='#17171a';for(const x of [98,158]){c.beginPath();c.ellipse(x,116,7,12,0,0,7);c.fill()}
  c.stroke(new Path2D('M128 130L116 152H140Z'))
  c.fillStyle='#17171a';c.fillRect(0,h-52,w,52)
  c.fillStyle='#f4f4f2';c.textAlign='center';c.textBaseline='middle';c.font='bold 32px sans-serif';c.fillText(word,w/2,h-26,w-16)
}

/* --------------------------------------------------------------- small bar */
function taproom(p,updates){
  const {k,X,Z,box}=p,h=4.1
  enclosure(k,X,Z)
  runOn(p,2*X,'#86635d','#76544f',1.5,'#ffffff1c')
  const back=paint('#8f6c66'),side=paint('#7a5853'),trim='#3f0d0e'
  wallRun(k,back,-X,X,-Z)
  k.group(0,0,0,half,()=>{wallRun(k,side,-Z-beyond,Z,-X);panels(k,-Z-beyond,Z,-X)})
  k.group(0,0,0,-half,()=>{wallRun(k,back,-Z,Z+beyond,-X);panels(k,-Z,Z+beyond,-X)})
  k.group(0,0,-Z,0,()=>panels(k,-X,X,0))
  // Shelves, map and lamps on the back wall.
  place(k,'taproom-backbar',0,0,-Z);solid(p,0,-Z+.39,10.4,.8,1.3)
  place(k,'taproom-map',.1,2.72,-Z)
  for(const x of [-2.1,1.95,4.6]){place(k,'cellar-lamp',x,3.5,-Z);k.glow(x,2.4,-Z+.6,1.9,0xfff0c4,.18)}
  // Counter, open towards the shelves so staff can step in behind it.
  place(k,'taproom-counter',0,0,0);k.shade(0,0,-1.1,8.6,2.4)
  for(const s of [-1,1]){k.shade(s*3.2,0,-3,2.2,5);solid(p,s*3.175,-2.875,1.05,4.15,1.05)}
  solid(p,0,-1.325,7.4,1.05,1.05)
  place(k,'taproom-hatch',-1.5,0,-3.7)
  const stool={kind:'スツール',height:.74},low={kind:'丸椅子',height:.53}
  for(const s of [-1,1])for(const z of [-4.5,-3,-1.5])sit(p,'taproom-barstool',s*4.2,z,-s*half,stool)
  for(let i=-2;i<=2;i++)sit(p,'taproom-barstool',i*1.5,-.32,Math.PI,stool)
  for(const x of [-3,3]){
    for(const z of [3,4.5]){
      k.shade(x,0,z,2.1,2.1);place(k,'taproom-table',x,0,z)
      for(const s of [-1,1])sit(p,'taproom-stool',x+s*1.12,z,-s*half,low)
    }
    solid(p,x,3.75,1.42,2.94,.78)
  }
  // Lamps along the left wall, each lighting a drinks print. Ladder to the roof.
  for(const [i,z] of [2.9,.2,-2.5].entries()){
    place(k,'cellar-lamp',-X,3.55,z,half);k.light(-X+.55,0,z,2.3,2.3,0xfff0c0,.34)
    print(k,-X,1.95,z,half,.98,1.3,'#3f0d0e',[drinkPrint('レモンジンジャー','#e3a838','#f2d64b'),drinkPrint('夜空ソーダ','#3557b0','#f2d64b'),catPrint('#c0801f','#f7efe0','いらっしゃい')][i])
  }
  place(k,'taproom-ladder',-X,0,5.35,half);solid(p,-X+.15,5.35,.36,.7,1.3)
  // Street door and jukebox on the right.
  place(k,'taproom-door',X-.04,0,0,-half)
  k.plane(X-.17,2.72,0,1.02,.27,label('出 口','#ffe9c8','#3f0d0e',84),-half)
  const unit=jukeboxMachine(k.root,X-.02,3.4-90,-half);solid(p,X-.36,3.4,.72,1.22,1.3)
  updates.push(time=>unit.tick(time))
  k.glow(X-.8,1.1,3.4,2.4,0xff7a4a,.4);k.light(X-1.1,0,3.4,2.4,2.4,0xff8a5a,.3)
  ceiling(p,h,paint('#5c403c'))
  for(const x of [-4.4,-1.5,1.5,4.4])k.plane(x,h-.02,beyond/2,.2,2*Z+beyond,flat('#3f0d0e'),0,half)
  for(const x of [-2.3,0,2.3])k.light(x,0,.3,2.2,1.6,0xffd9a8,.2)
  k.group(0,0,0,Math.PI,()=>{
    wallRun(k,side,-X,X,-Z)
    panels(k,-X,X,-Z,true)
    // Opening hours board, seen when leaving the tables.
    board(k,0,2.2,-Z+.04,2.9,1.36,'#26302d','#7a1412',[['BAR','#ffd98f',104,.37],['ごゆっくりどうぞ','#f5efdc',42,.74]])
  })
  return [{unit,seat:null}]
}

/* ---------------------------------------------------------------- bar giko */
const slate=['#bcbdbf','#a8aaad',1.5,'#ffffff2c']
const greenRail='#2f9a66',ink='#1c1c1f'
const barStool={kind:'スツール',height:.74},lowStool={kind:'丸椅子',height:.5}
// Skirting and rail along one inward wall, in that wall's own direction.
function bands(k,a,b,edge,dado='#8f9196',seam='#7b7d83',thin=false){
  wainscot(k,a,b,edge,1.06,dado,seam,ink)
  if(thin){k.plane((a+b)/2,3.3,edge+.012,b-a,.07,flat(greenRail));return}
  k.box((a+b)/2,1.05,edge+.03,b-a,.07,.06,ink)
  k.box((a+b)/2,.09,edge+.025,b-a,.18,.05,ink);k.box((a+b)/2,3.3,edge+.02,b-a,.07,.04,greenRail)
}
// Tables run along Z, guests left and right. rows: seat positions from the centre.
function tableSet(p,x,z,n,yaw=0){
  const {k}=p,name=['gikobar-single','gikobar-double','gikobar-triple'][n-1],long=n*1.125
  const at=(u,v)=>yaw?[x+v,z+u]:[x+u,z+v]
  k.shade(x,0,z,yaw?long*1.35:1.7,yaw?1.7:long*1.35)
  place(k,name,x,0,z,yaw)
  solid(p,x,z,yaw?long:.92,yaw?.92:long,.76)
  for(const s of [-1,1])for(let i=0;i<n;i++){
    const [a,b]=at(s*.88,(i-(n-1)/2)*1.125)
    sit(p,'gikobar-stool',a,b,yaw?(s>0?Math.PI:0):-s*half,lowStool)
  }
}
function pendants(p,h,spots){
  for(const [x,z] of spots){place(p.k,'gikobar-pendant',x,h,z);p.k.glow(x,h-1.05,z,1.7,0xffe0a0,.34);p.k.light(x,0,z+.5,2.8,2.4,0xffe6b8,.24)}
}
function gikoCeiling(p,h,color,beam){
  const {k,X,Z}=p
  ceiling(p,h,paint(color))
  for(let x=-X+1.6;x<X;x+=3.2)k.plane(x,h-.02,beyond/2,.16,2*Z+beyond,flat(beam),0,half)
}
function gikoFront(p,mat,dado=['#8f9196','#7b7d83']){
  const {k,X,Z}=p
  k.group(0,0,0,Math.PI,()=>{
    wallRun(k,mat,-X,X,-Z)
    bands(k,-X,X,-Z,...dado,true)
    for(const x of [-6,6])print(k,x,2.05,-Z,0,1.0,1.2,ink,catPrint(...(x<0?['#f0c93e','#ffffff','乾杯']:['#2f6fd0','#f4f4f2','GIKO'])),true)
    board(k,0,2.25,-Z+.05,2.3,1.24,'#1d1d20','#1f8f5c',[['BAR','#ff6a60',112,.32],['ギコ','#7dffbe',118,.7]])
  })
}
function giko(p,updates){
  const {k,g,X,Z,box}=p,h=3.9,wall=-3.8
  enclosure(k,X,Z)
  runOn(p,2*X,...slate)
  const light=paint('#cdd0d4'),grey=paint('#a9abb0')
  // The kitchen block fills the back right, so the room bends round it.
  g.block((X+wall)/2,-90-Z/2,X-wall,Z,4)
  wallRun(k,light,-X,wall,-Z);k.group(0,0,-Z,0,()=>bands(k,-X,wall,0))
  k.group(0,0,0,-half,()=>{wallRun(k,light,-Z,0,-wall);bands(k,-Z,0,-wall)})
  const niches=[-.7,5.1],stairs=8.93
  openings(k,grey,wall,X,0,[[niches[0],1.25,3.9,1.7],[niches[1],1.25,3.9,1.7],[stairs,0,1.1,2.3]])
  bands(k,wall,stairs-.6,0)
  for(const x of niches){place(k,'gikobar-niche',x,1.25,0);k.glow(x,2.1,.3,3.6,0xfff0d0,.2)}
  place(k,'gikobar-stairs',stairs,0,0);k.plane(stairs,2.62,.04,1.06,.3,label('出口 ↑','#ffffff','#1f6b47',78))
  // Window band on the left, over the two small tables.
  k.group(0,0,0,half,()=>{
    const hole=[1.1,1.3,8.4,1.75]
    openings(k,light,-Z-beyond,Z,-X,[hole])
    k.group(0,0,-X,0,()=>outlook(p,0,false,updates))
    k.plane(hole[0],2.175,-X+.02,8.4,1.75,flat('#cfe8f4',{transparent:true,opacity:.14,depthWrite:false}))
    for(let i=0;i<=5;i++)box(hole[0]-4.2+i*1.68,2.175,-X+.05,.08,1.83,.12,ink)
    for(const y of [1.3,3.05])box(hole[0],y,-X+.05,8.5,.09,.16,ink)
    bands(k,-Z-beyond,Z,-X)
  })
  k.group(0,0,0,-half,()=>{wallRun(k,light,0,Z+beyond,-X);bands(k,0,Z+beyond,-X)})
  // Way down, with the floor sign beside it.
  place(k,'gikobar-door',X-.04,0,4.4,-half);k.plane(X-.06,2.72,4.4,1.3,.32,label('下階 B1 ↓','#ffffff','#1f6b47',78),-half)
  for(const [z,...art] of [[1.5,'#f0c93e','#ffffff','GIKO'],[6.9,'#d3151a','#f4f4f2','BAR ギコ']])print(k,X,1.95,z,-half,1.0,1.2,ink,catPrint(...art))
  // Counters, stools first from the nook.
  place(k,'gikobar-nook',0,0,0);place(k,'gikobar-long',0,0,0);place(k,'gikobar-return',0,0,0)
  k.shade(-5.2,0,-1.7,2.1,9);k.shade(-.47,0,1.75,5.9,2);k.shade(5.7,0,1.75,7,2)
  solid(p,-5.225,-1.69,.86,7.6,1.05);solid(p,-4.7,1.687,1.8,.86,1.05);solid(p,-4.7,-5.06,1.8,.86,1.05)
  solid(p,-.475,1.687,4.75,.86,1.05);solid(p,5.72,1.687,5.57,.86,1.05);solid(p,8.075,.85,.86,1.7,1.05)
  const col=y=>(y+.5)*.95-9.5,row=x=>(x+.5)*1.125-Z
  for(let x=2;x<=8;x++)sit(p,'gikobar-barstool',-6.05,row(x),half,barStool)
  for(const y of [4,5]){sit(p,'gikobar-barstool',col(y),-5.89,0,barStool);sit(p,'gikobar-barstool',col(y),2.52,Math.PI,barStool)}
  for(const y of [7,8,9,10,11,13,14,15,16,17])sit(p,'gikobar-barstool',col(y),2.52,Math.PI,barStool)
  for(const x of [3,8])tableSet(p,-9.0,row(x),1,half)
  for(const y of [2,6,13,17])tableSet(p,col(y),row(12.5),2)
  // Staff door behind the nook counter, then the sign and drinks board.
  k.group(wall,0,-.68,-half,()=>{
    box(0,1.12,.02,1.16,2.24,.05,ink);box(0,1.1,.04,1.02,2.12,.05,'#8f9196');box(.38,1.05,.09,.05,.22,.04,'#e4e6e8')
    k.plane(0,1.62,.07,.8,.2,label('STAFF ONLY','#ffffff','#1f6b47',70))
  })
  place(k,'gikobar-neon',-6.65,2.35,-Z);k.glow(-6.65,2.3,-Z+.4,3.4,0x62ffb0,.28)
  k.group(wall,2.2,-2.6,-half,()=>{
    box(0,0,.04,2.5,1.5,.08,ink);k.plane(0,0,.085,2.38,1.38,flat('#2a2a2e'))
    k.plane(0,.42,.1,1.9,.34,label('MENU','#62c795','#2a2a2e',84))
    k.plane(0,-.02,.1,2.1,.32,label('ギコスカッシュ','#8fc7ff','#2a2a2e',74));k.plane(0,-.42,.1,2.1,.32,label('メロンクリーム','#c9f08a','#2a2a2e',74))
  })
  pendants(p,h,[[-5.2,-3.9],[-5.2,-.6],[-1.9,1.7],[.95,1.7],[3.8,1.7],[6.6,1.7],[-7.1,6.7],[-3.3,6.7],[3.3,6.7],[7.1,6.7]])
  gikoCeiling(p,h,'#d9dadc','#b4b6ba')
  gikoFront(p,light)
}

function gikoCellar(p){
  const {k,g,X,Z,box}=p,h=3.7
  enclosure(k,X,Z)
  runOn(p,2*X,'#9c9ea2','#85878c',1.5,'#ffffff24')
  const light=paint('#b4b6ba'),grey=paint('#7f8187'),pale=paint('#c6c8cb')
  const stairs=9.65
  openings(k,grey,-X,X,-Z,[[5.2,1.25,3.9,1.7],[stairs,0,1.1,2.3]])
  k.group(0,0,-Z,0,()=>{bands(k,-X,stairs-.6,0,'#24523d','#1b4030')})
  place(k,'gikobar-niche',5.2,1.25,-Z);k.glow(5.2,2.1,-Z+.4,3.8,0xfff0d0,.26)
  place(k,'gikobar-stairs',stairs,0,-Z);k.plane(stairs,2.62,-Z+.04,1.06,.3,label('上階 ↑','#ffffff','#1f6b47',78))
  k.group(0,0,0,half,()=>{wallRun(k,grey,-Z-beyond,Z,-X);bands(k,-Z-beyond,Z,-X,'#24523d','#1b4030')})
  k.group(0,0,0,-half,()=>{wallRun(k,light,-Z,Z+beyond,-X);bands(k,-Z,Z+beyond,-X,'#24523d','#1b4030')})
  // Square column in the middle and the stubs that narrow each side.
  function column(x,z,w,d){
    for(const [yaw,u,out] of [[0,w,d],[half,d,w],[Math.PI,w,d],[-half,d,w]])k.group(x,0,z,yaw,()=>{
      k.plane(0,h/2,out/2,u,h,yaw===0?pale:Math.abs(yaw)===half?light:grey)
      k.plane(0,.52,out/2+.012,u,1.04,flat('#24523d'));k.box(0,1.05,out/2+.02,u+.05,.07,.05,ink)
      k.box(0,.09,out/2+.02,u+.04,.18,.04,ink);k.box(0,3.3,out/2+.015,u+.03,.07,.03,greenRail)
    })
    g.block(x,z-90,w,d,4)
  }
  column(0,0,2.6,2.25);column(0,-Z+.56,2.6,1.13)
  column(-X+.65,0,1.3,2.25);column(X-.65,0,1.3,2.25)
  place(k,'gikobar-neon',0,2.3,1.13);k.glow(0,2.2,1.6,3.6,0x62ffb0,.3);k.light(0,0,2,3.2,1.9,0x62ffb0,.22)
  print(k,-1.3,1.95,0,-half,1.0,1.2,ink,catPrint('#62c795','#ffffff','B1'))
  print(k,1.3,1.95,0,half,1.0,1.2,ink,catPrint('#2f6fd0','#f4f4f2','GIKO'))
  for(const [z,...art] of [[-6.2,'#d3151a','#ffffff','乾杯'],[-3.4,'#f0c93e','#ffffff','まったり'],[4.5,'#62c795','#f4f4f2','ゴルァ']])print(k,-X,1.95,z,half,1.0,1.2,ink,catPrint(...art))
  for(const [z,...art] of [[-3.6,'#f0c93e','#ffffff','本日も'],[4.0,'#2f6fd0','#ffffff','おかわり'],[6.4,'#d3151a','#f4f4f2','BAR ギコ']])print(k,X,1.95,z,-half,1.0,1.2,ink,catPrint(...art))
  // Unmarked door between the tables. Only a small cat gives it away.
  place(k,'gikobar-hidden',-4.55,0,-Z+.01)
  const col=y=>(y+.5)*1.3-X,row=x=>(x+.5)*1.125-Z
  // Ring counter with stools on all four sides.
  place(k,'gikobar-ring',0,0,0);k.shade(-5.2,0,4.5,6.6,5.8)
  solid(p,-5.2,4.5,5.1,4.36,1.05)
  for(let i=0;i<4;i++){
    sit(p,'gikobar-barstool',-7.15+i*1.3,1.92,0,barStool);sit(p,'gikobar-barstool',-7.15+i*1.3,7.08,Math.PI,barStool)
    sit(p,'gikobar-barstool',-8.15,row(10+i),half,barStool);sit(p,'gikobar-barstool',-2.25,row(10+i),-half,barStool)
  }
  place(k,'gikobar-annex',0,0,0);k.shade(5.7,0,-7.2,7.6,2);solid(p,5.74,-7.31,6.28,.86,1.05);solid(p,8.45,-8.2,.86,1.6,1.05)
  for(let y=10;y<=13;y++)sit(p,'gikobar-barstool',col(y),-6.48,Math.PI,barStool)
  tableSet(p,col(2),row(2),3);tableSet(p,col(2),row(5),1);tableSet(p,col(6),row(1),1);tableSet(p,col(6),row(4),3)
  tableSet(p,col(9),row(10.5),2);tableSet(p,col(9),row(13.5),2)
  for(const x of [10,12,14])tableSet(p,col(13),row(x),1)
  tableSet(p,col(13.5),row(5),2,half);tableSet(p,col(10.5),row(5),2,half)
  pendants(p,h,[[-6.6,3],[-3.8,3],[-6.6,6],[-3.8,6],[-7.1,-5.6],[-2,-4],[3.9,-2.8],[7.8,-2.8],[1.95,5],[7.15,3.2],[7.15,6.4],[4,-7.2],[7,-7.2]])
  gikoCeiling(p,h,'#55575d','#3d3f44')
  gikoFront(p,grey,['#24523d','#1b4030'])
}

export const bars={
  12:{shell:taproom,snug:true,floor:['#86635d','#76544f',1.5,'#ffffff1c'],start:{x:0,z:5.2},links:[{index:-1,x:5.8,z:0,dir:-half,label:'外に出る'},
    {x:5.5,z:3.4,dir:half,label:'ジュークボックスで曲を選ぶ',juke:true,box:new T.Box3(new T.Vector3(5.9,0,-87.25),new T.Vector3(6.75,1.85,-85.95))},
    {x:-5.95,z:5.35,dir:-half,label:'はしごで屋上へ',roof:true},
  // As in the original, the hatch behind the counter opens on the underground street.
  {index:28,x:-1.5,z:-3.35,dir:Math.PI,label:'床の扉から地下街へ',arrive:{x:-4.55,z:-94.6,dir:half,yaw:-.62},box:new T.Box3(new T.Vector3(-2.15,0,-94.35),new T.Vector3(-.85,.12,-93.05))}]},
  13:{shell:giko,snug:true,floor:slate,start:{x:0,z:5.1},links:[
    {index:-1,x:9,z:.7,dir:0,label:'外に出る'},{index:14,x:8.6,z:4.4,dir:-half,label:'BARギコ 下階 へ'}]},
  14:{shell:gikoCellar,snug:true,floor:['#9c9ea2','#85878c',1.5,'#ffffff24'],start:{x:-.6,z:6.6},links:[
    {index:13,x:9.7,z:-8.2,dir:0,label:'BARギコ へ'},{index:16,x:-4.55,z:-8.2,dir:0,label:'奥の扉を調べる'}]},
}
