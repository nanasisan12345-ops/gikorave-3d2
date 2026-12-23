import {T,half,flat,label} from './art.js'
import {enclosure} from './furnish.js'

const steel='#a5afb9',white='#faf4e6',navy='#14344c',line='#097975',yellow='#fbbe24'
const car=-2.39, bays=[-7.5,-2.5,2.5,7.5],doors=[-5,0,5]
function model(k,name){
  if(typeof embeddedRail!=='undefined')k.model(embeddedRail[name])
}

export function gates({k,box,block,tag},x,z){
  for(const s of [-1,1]){
    k.group(x+s*1.09,0,z,0,()=>model(k,'gate'))
    block(x+s*1.09,z,.43,1.58,1.18)
    box(x+s*1.59,1.65,z-.57,.24,3.3,.62,steel)
  }
  box(x,1.29,z-.86,3.15,2.53,.089,'#193440')
  for(let j=0;j<8;j++)box(x,.176+j*.212,z-.78,2.58-j*.156,.094,.059,steel)
  box(x,2.89,z-.41,3.37,.81,.29,navy)
  tag('電車　↑ １番ホーム',x,2.91,z-.25,3.22,.57,navy,white)
  box(x,.057,z+.81,2.53,.032,.26,yellow)
}

export function platform(p){
  const {k,X,Z,plane,box,tag,block,cyl,g}=p
  enclosure(k,X,Z)
  const boarding=label('← 乗車口',white,navy)
  const tint=flat('#608b9d',{opacity:.33,transparent:true,depthWrite:false,side:T.DoubleSide})
  const glass=flat('#afe4eb',{opacity:.28,transparent:true,depthWrite:false,side:T.DoubleSide})
  const shell=flat('#d3d8d7')
  // Separate the floor surfaces, leaving a dark gap along the platform edge.
  box(car,.013,0,4.47,.026,18,'#727c8a')
  box(2.93,.013,0,5.54,.027,18,'#918d86')
  for(let j=-8;j<=8;j++){
    box(2.88,.03,j,5.46,.007,.021,'#595956')
    box(.82,.04,j,.441,.023,.985,yellow)
    for(let l=-1;l<2;l++)box(.82+l*.119,.056,j,.057,.018,.87,'#ffe478')
  }
  box(.244,.056,0,.129,.049,18,white)
  box(-.012,.019,0,.286,.035,18,'#242634')
  plane(0,2.25,-Z,2*X,4.5,shell)
  plane(0,2.25,Z,2*X,4.5,shell,Math.PI)
  plane(X,2.25,0,2*Z,4.5,shell,-half)
  plane(0,4.3,0,2*X,2*Z,flat('#454855'),0,half)
  plane(-X,2.25,0,2*Z,4.5,flat('#26323b'),half)
  box(-X+.082,2.13,0,.149,.159,17.96,steel)
  for(const z of bays)tag('西商店街　G03',-X+.12,1.87,z,1.95,.45,navy,white,half)
  g.overhead(X,-90,.06,18,4.4,0)
  for(let j=-8;j<=8;j++){
    box(5.66,1.87,j,.05,3.72,.965,j%2?'#c2c6c9':'#d0d3d5')
    box(5.59,1.35,j,.067,.243,1,line)
  }
  for(const z of doors){
    tag('西商店街　　G 03',5.56,2.24,z,3.6,.73,navy,white,-half)
    tag('噴水広場　　→　ギコシーサイド',5.56,1.68,z,3.59,.375,line,white,-half)
    box(2.72,4.146,z,5.61,.238,.31,steel)
    for(const x of [1.14,4.47])box(x,3.96,z,.24,.093,4.81,'!#fbfff8')
    box(2.86,3.39,z-1.79,3.28,.687,.24,navy)
    for(const x of [1.47,4.29])box(x,3.86,z-1.79,.057,.427,.063,steel)
    tag('１　ギコシーサイド方面',2.86,3.4,z-1.66,3.13,.494,navy,white)
    k.ground(1.77,.052,z,1.27,.48,boarding)
    // Door-level tactile pads. No barrier or lip across the opening.
    box(.034,.055,z,.55,.027,1.81,steel)
    for(let a=0;a<3;a++)for(let b=-3;b<=3;b++)
      cyl(.717+a*.108,.071,z+b*.125,.031,.021,'#ffe674',6)
  }
  for(const z of [-6.68,-1.86,3.06]){
    box(4.65,2.11,z,.57,4.22,.64,white)
    box(4.65,1.44,z,.591,.72,.66,line)
    block(4.65,z,.59,.65,4.2)
  }
  // The ceiling and end walls are one-sided to permit the trailing camera.
  plane(car,3.164,0,4.53,18,flat('#eae6d9'),0,half)
  for(const s of [-1,1]){
    const x=car+2.22*s,dir=-s*half
    for(const z of bays){
      k.group(x,0,z,dir,()=>{
        model(k,'bay')
        plane(0,1.80,0,2.56,1.064,tint)
        for(const u of [-1.414,1.414])plane(u,1.837,.492,.81,1.143,glass,half)
        plane(0,2.497,.538,2.78,.623,glass,0,half)
        tag(z>0?'海辺でひと休み　波音カフェ':'ギコシーサイド　灯台への船旅',0,2.724,.117,2.51,.324,z>0?line:navy,white)
        if(s>0){
          tag('GIKO  METRO',0,.889,-.126,1.49,.29,white,navy,Math.PI)
          box(0,.52,-.424,2.79,1.005,.142,'#ccd4da')
          box(0,1.07,-.424,2.87,.11,.19,line)
        }
      })
      block(x,z,.242,2.98,3.15)
      block(x-s*.475,z,.916,2.93,1.23)
      if(s>0)block(x+.424,z,.166,2.79,1.09)
      for(const u of [-.91,0,.91])g.seat({x:x-s*.59,z:-90+z+u,dir,kind:'ロングシート',height:.562,forward:.896})
    }
    for(const z of doors){
      k.group(x,0,z,dir,()=>{
        model(k,'portal')
        if(s<0)model(k,'leaves')
        tag('次は　ギコシーサイド',0,2.79,.165,1.407,.432,navy,white)
        tag('各停　ギコシーサイド',0,2.76,-.18,1.54,.372,'#141f28','#ffcb5e',Math.PI)
      })
      if(s<0)block(x,z,.22,2,3.16)
    }
    box(car+s*1.03,3.086,0,.169,.056,17.97,'!#fff9ea')
    for(let i=0;i<3;i++)box(car+s*(.214+.093*i),3.097,0,.029,.029,17.97,steel)
    k.group(car,0,s*8.936,s<0?0:Math.PI,()=>{
      plane(0,1.563,0,4.45,3.13,shell)
      plane(0,1.17,.017,1.48,2.34,flat(steel))
      plane(0,1.56,.034,1.132,1.13,flat(navy))
      tag('西商店街　▶　ギコシーサイド',0,2.67,.046,3.134,.434,navy,white)
    })
  }
  box(3.06,1.45,-8.752,3.7,2.89,.12,navy)
  for(let j=0;j<9;j++)box(3.06,.126+j*.224,-8.649,2.76-j*.16,.072,.027,'#95979c')
  for(const s of [-1,1])k.beam([3.06+1.36*s,.18,-8.58],[3.06+.68*s,2.012,-8.58],.064,white)
  tag('↑ 出口　地下街へ',3.06,2.63,-8.657,3.54,.47,yellow,navy)
  for(const s of [-1,1])k.group(3.06+1.22*s,0,-8.155,Math.PI,()=>model(k,'gate'))
}
