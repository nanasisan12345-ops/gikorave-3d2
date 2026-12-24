import {T,half,flat,label} from './art.js'
import {stationGate,stationLength} from './station-steps.js'
import {enclosure} from './furnish.js'

const steel='#a5afb9',white='#faf4e6',navy='#14344c',line='#097975',yellow='#fbbe24'
const car=-2.39, bays=[-7.5,-2.5,2.5,7.5],doors=[-5,0,5]
function model(k,name){
  if(typeof embeddedRail!=='undefined')k.model(embeddedRail[name])
}

// Finish the wall in separate runs so that the stairs open into real space.
function tiles(p,l,r,h){
  const {box}=p,w=r-l,x=(l+r)/2
  box(x,h/2,-9.08,w,h,.16,'#858b8b')
  const n=Math.ceil(w/.93)
  for(let i=0;i<n;i++){
    const u=l+(i+.5)*w/n
    box(u,.61,-8.99,w/n-.016,1.22,.032,i%3?'#758281':'#808989')
    box(u,h/2+.61,-8.99,w/n-.016,h-1.24,.032,i%3?'#e2dfd1':'#e8e4d7')
  }
  for(const [y,b,c] of [[.11,.22,navy],[1.21,.17,line],[1.344,.034,'#e3ad55'],[h-.14,.26,navy]])
    box(x,y,-8.941,w,b,.068,c)
}
function stationEnd(p,platform,preview=false){
  const {box,k,g,X,tag,plane,cyl,block}=p
  const f=stationGate[platform?11:28],x=f.x,h=preview?3.23:platform?4.32:5.31
  if(!preview)g.flight=f
  tiles(p,platform?.14:-X,x-1.38,h)
  tiles(p,x+1.38,X,h)
  const y=platform?0:-1.71
  if(preview)box(x,1.51,-9.07,2.82,3.04,.115,navy)
  else k.group(x,y,platform?-9:-9-stationLength,platform?0:Math.PI,()=>model(k,'stair'))
  for(const s of [-1,1]){
    box(x+s*1.432,1.68,-8.908,.13,3.36,.19,steel)
    block(x+s*1.432,-10,.119,3.89,4.26)
    k.group(x+s*1.124,0,-8.075,0,()=>model(k,'gate'))
    block(x+s*1.124,-8.075,.422,1.534,1.15)
    if(!preview)box(x+s*.94,3.11,-8.74,.07,1.4,.06,steel)
  }
  box(x,(h+3.16)/2,-9.05,2.79,h-3.16,.18,'#58626c')
  box(x,2.876,-8.648,3.13,.651,.217,navy)
  tag(platform?'↑ 出口　地下街へ':'↓ 電車　１番ホーム',x,2.876,-8.527,3,.518,platform?yellow:navy,platform?navy:white)
  box(x,2.519,-8.651,2.78,.031,.128,'!#fff8dc')
  box(x,.053,-7.053,2.62,.025,.28,yellow)
  for(let n=-8;n<=8;n++)box(x+n*.14,.072,-7.053,.074,.018,.226,'#ffe581')
  if(preview)return ticketAlcove(p,true)
  // Distant landing, visible through the opening before the room change.
  const level=platform?1.71:-1.71
  box(x,level-.12,-14.22,3.95,.19,3.64,'#888480')
  for(const s of [-1,1]){
    box(x+s*1.39,level+1.69,-13.987,.14,3.46,2.92,'#e5e1d4')
    box(x+s*1.309,level+1.1,-13.987,.061,.167,2.92,line)
  }
  box(x,level+1.6,-15.2,5.84,4.12,.17,'#dedbcf')
  for(let i=0;i<5;i++)box(x,level-.018,-12.58-i*.544,2.624,.018,.526,'#beb7ab')
  box(x,level+1.12,-15.09,5.85,.17,.046,line)
  tag(platform?'← 地下街　　地上出口 →':'西商店街　 G03',x,level+1.96,-15.05,2.52,.53,navy,white)
  plane(x,4.97+y,-11.81,3.2,6.52,flat('#3c4b57'),0,half)
  if(!platform)ticketAlcove(p,false)
}
function ticketAlcove({box,tag,block,k,cyl},preview){
  // Concourse ticket alcove and a schematic local guide.
  if(!preview)box(1.98,3.67,-8.764,7.78,.93,.302,navy)
  if(!preview)tag('← 居酒屋 名無し　　西商店街　　バー 774 →',1.98,3.66,-8.59,7.48,.616,navy,white)
  for(let i=0;i<2;i++){
    const u=-.94+i*1.232
    k.group(u,0,-8.519,0,()=>model(k,'machine'))
    tag('きっぷ',u,1.899,-8.103,.98,.228,line,white)
  }
  block(-.324,-8.519,2.42,.82,2.09)
  box(-.34,2.53,-8.597,2.52,.548,.551,steel)
  tag('乗車券　 Tickets',-.34,2.54,-8.3,2.45,.436,line,white)
  box(3.34,1.878,-8.806,4.14,2.197,.18,navy)
  box(3.34,1.878,-8.694,4.003,2.076,.062,'!#fff1cc')
  tag('西商店街　周辺案内',3.34,2.652,-8.63,3.88,.396,navy,white)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)
    box(1.94+.933*i,1.189+.445*j,-8.642,.802,.337,.028,i===3?'#78c5cf':j===2?'#b1c88c':'#d9b992')
  box(3.26,1.86,-8.592,3.8,.054,.024,line)
  for(const [x,y,n,c] of [[1.98,1.54,'現在地','#c44637'],[2.91,2.13,'噴水広場',navy],[3.83,1.54,'高台',navy],[4.74,2.13,'海辺',line]]){
    tag(n,x,y,-8.578,.898,.302,c,white)
    cyl(x,1.86,-8.555,.085,.054,c,12,.085,half)
  }
  for(let i=0;i<10;i++)box(3.46+i*.193,.386,-8.851,.088,.77,.112,'#945533')
}
// Use the same floor grid and guidance strip on both sides of the scene seam.
export function hallFloor(k){
  k.box(0,.011,0,11.95,.019,17.92,'#656475')
  for(let z=-8;z<=8;z+=2)k.box(0,.027,z,12,.01,.024,'#302d36')
  for(let x=-5;x<=5;x+=2)k.box(x,.027,0,.018,.01,17.9,'#444252')
  const guide=(x,z,w,d)=>{
    k.box(x,.038,z,w,.013,d,'#df9e25')
    for(let n=-1;n<=1;n++)
      k.box(x+(w<d?n*.113:0),.05,z+(w>d?n*.113:0),w<d?.046:w,.014,w<d?d:.046,'#ffe477')
  }
  guide(0,-2.46,.418,1.91)
  guide(-1.72,-3.63,3.44,.418)
  guide(-3.44,-5.277,.418,2.87)
}
export function gates(p){stationEnd(p,false)}

// Far side of B1, seen only through the opening in the street. Keep its
// signs and the Blender assets below the pavement, without a second physics map.
export function hallBeyondSteps(k){
  hallFloor(k)
  stationEnd({k,X:6,block(){},box:k.box.bind(k),cyl:k.cyl.bind(k),
    tag:(text,x,y,z,w,h,bg,fg)=>k.plane(x,y,z,w,h,label(text,fg,bg,78))},false,true)
  for(const side of [-1,1]){
    k.box(side*6,1.51,-3.91,.13,3.05,10.25,'#937e6a')
    k.box(side*1.43,1.59,5.28,.16,3.2,7.38,'#82969e')
    k.box(side*1.455,1.57,.97,.21,3.14,.22,'#82969e')
  }
}


function platformSouth(p){
  const {k,box,tag,X}=p
  k.group(0,0,0,Math.PI,()=>{
    tiles(p,-X,-.14,4.33)
    k.group(-4.634,0,-8.797,0,()=>model(k,'access'))
    tag('係員専用',-4.634,1.194,-8.61,.84,.25,navy,white)
    box(-1.98,2.028,-8.762,3.218,1.302,.224,navy)
    tag('西 商 店 街　 G03',-1.98,2.217,-8.631,3.067,.692,white,navy)
    tag('← 噴水広場　　ギコシーサイド →',-1.98,1.619,-8.63,3.07,.376,line,white)
    box(-2,2.971,-8.69,3.24,.089,.346,'!#fff3cb')
    for(let i=0;i<3;i++)box(-1.984,.65+i*.144,-8.906,2.88,.071,.091,steel)
  })
  for(const s of [-1,1]){
    box(car,1.87,s*13.57,4.999,5.45,.136,'#121923')
    for(let i=0;i<3;i++){
      box(.042,2.06,s*(9.4+i*1.51),.21,4.122,.125,navy)
      box(-.083,2.39,s*(9.4+i*1.51),.059,.149,.138,'!#ffc873')
    }
  }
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
  platformSouth(p)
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
  stationEnd(p,true)
}
