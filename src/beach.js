import {T,Kit,half,label,flat} from './art.js'
import {offshore} from './swimming.js'

const cedar='#a46240',trim='#613c2d',sand='#ffedcb',navy='#194c61',aqua='#25bdbc'
function ring(k,x,y,z,c){
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5
    k.add(new T.TorusGeometry(.425,.146,7,5,Math.PI/5),j%2?sand:c,x,y,z,1,1,1,half,0,a)
  }
}
function plank(k,color){
  k.ball(0,0,0,.413,.088,1.35,color,2)
  k.ball(0,.019,0,.35,.085,1.29,sand,2)
  k.ball(0,.041,0,.082,.076,1.3,color,1)
  for(let j of [-1,1])k.box(j*.104,-.117,-.87,.039,.18,.24,navy,0,.38)
}
export function floatModel(tube){
  const group=new T.Group(),k=new Kit(group)
  if(tube)ring(k,0,0,0,'#ff6769')
  else plank(k,aqua)
  k.finish()
  return group
}
const hut={x:18.1,z:32.3}
export const counter={x:hut.x+2.29,z:hut.z+.34},court={x:26.1,z:30.03}
export const shells=[[29.72,32.51],[31.12,38.77],[26.37,24.1],[24.7,18.52]]
export function beach(root,k,g){
  const {x,z}=hut
  g.block(x,z,3.34,8.1,3.31)
  k.group(x,-.6,z,half,()=>{
    // Recess the serving counter into the timber facade.
    k.box(0,1.46,-.98,7.92,2.94,1.26,cedar)
    for(const [u,w] of [[-3.14,1.64],[2.7,2.52]]) k.box(u,1.46,.22,w,2.94,1.18,cedar)
    k.box(-.44,2.62,.22,3.76,.65,1.18,cedar)
    k.box(0,.058,0,8.06,.12,3.34,trim)
    for(let a=-18;a<=18;a++)k.box(a*.211,.105,.92,.2,.07,1.52,'#d09b66')
    for(const i of [-3.92,-2.35,1.5,3.89])k.box(i,1.47,1.1,.14,2.94,.14,trim)
    for(let j=0;j<15;j++)for(const [u,w] of [[-3.14,1.64],[2.7,2.52]])k.box(u,.23+j*.18,.81,w,.017,.02,trim)
    // A side window and return directions face the street approach.
    for(let i=-1;i<=1;i++)k.box(3.981,1.62,-.4+i*.608,.061,.87,.54,'!#ffdfab')
    k.plane(4.03,2.39,-.4,2.22,.46,label('海の家　貸出・返却',sand,navy),half)
    k.box(-.43,3.78,-.36,4.48,1.96,2.29,'#efcca4')
    for(let s of [-1,1]){
      k.box(-.43+s*1.02,3.87,.82,1.68,1.24,.103,trim)
      for(let a=-1;a<=1;a++)for(let b of [-1,1])
        k.box(-.43+s*1.02+a*.505,3.87+b*.268,.884,.46,.48,.03,'!#ffd89b')
      k.box(-.43+s*2.22,3.78,.83,.136,2,.159,trim)
      k.box(-.43,4.94,s*.754-.36,4.94,.18,1.65,trim,0,s*.27)
    }
    k.box(0,2.78,0,8.52,.17,3.96,trim,0,.14)
    for(let i=-18;i<=18;i++)k.box(i*.228,2.88,0,.054,.065,3.85,cedar,0,.14)
    const sign=(x,y,z,name,w,h,c=navy)=>k.plane(x,y,z,w,h,label(name,sand,c))
    k.box(-.42,2.97,1.91,3.45,1.02,.15,trim)
    k.plane(-.42,2.97,2,3.27,.85,label('海 の 家',trim,'#ffdb96'))
    k.box(-.42,1.51,-.28,3.73,1.71,.11,navy)
    for(let j=-3;j<=3;j++)k.box(-.42+j*.5,2.31,1.68,.48,.32,.08,navy)
    for(const a of [-1.98,1.16]){
      k.cyl(a,2.06,1.91,.16,.41,'!#ff843e')
      k.glow(a,2.03,1.92,1.33,0xffb965,.5)
    }
    k.box(-.42,.51,1.32,3.48,.84,.59,cedar)
    k.box(-.42,.95,1.34,3.76,.096,.71,trim)
    sign(-.4,.59,1.623,'かき氷　やきそば',2.43,.44)
    for(let i=0;i<3;i++){
      k.cyl(-1.81+i*.419,1.08,1.42,.12,.19,sand,10,.19)
      k.ball(-1.81+i*.419,1.23,1.42,.197,.17,.183,['#ea455a','#80cf53','#73d8ff'][i],1)
      k.cyl(-.44+i*.24,1.18,1.43,.094,.38,i?aqua:sand)
    }
    for(let j=0;j<5;j++)k.box(-3.78+j*.274,1.24,.98,.256,2.2,.089,'#327481')
    sign(-3.24,2.16,1.04,'更衣室',1.24,.41)
    k.cyl(-3.85,1.28,1.49,.047,2.43,navy)
    k.box(-3.54,2.45,1.49,.69,.076,.08,navy)
    k.cyl(-3.23,2.39,1.49,.18,.104,navy,10,.084)
    for(let j=0;j<3;j++)for(let i=0;i<2;i++){
      k.box(2.14+j*.49,.57+i*.65,1.02,.47,.621,.34,'#37759e')
      k.box(2.26+j*.49,.57+i*.65,1.2,.055,.118,.04,sand)
    }
    sign(2.67,2.29,1.22,'貸出 ・ 返却',2.12,.42)
    for(let i=0;i<3;i++)k.group(1.98+i*.68,1.81,1.27,0,()=>{k.frame.scale(new T.Vector3(.6,.6,.6));k.frame.multiply(new T.Matrix4().makeRotationX(half));ring(k,0,0,0,['#ff7785',aqua,'#ffe24b'][i])})
    for(let i=0;i<2;i++)k.group(3.88+i*.63,1.25,1.19,0,()=>{
      k.frame.multiply(new T.Matrix4().makeRotationZ(-.14)).multiply(new T.Matrix4().makeRotationX(1.28))
      plank(k,i?'#ef7057':aqua)
    })
    k.light(0,.15,1.71,6.1,3.34,0xffb364,.63)
  })
  for(let i of [-1,1]){
    const x=court.x+1.84*i
    k.cyl(x,.24,court.z,.046,1.68,navy)
    g.round(x,court.z,.063,1.68)
    k.box(court.x,-.578,court.z+i*2.02,3.73,.025,.052,sand)
    k.box(x,-.578,court.z,.048,.025,4.08,sand)
  }
  g.block(court.x,court.z,3.6,.06,1.62,-.6)
  for(let j=0;j<19;j++)k.box(court.x-1.8+j*.2,.67,court.z,.014,.72,.012,sand)
  for(let j=0;j<=5;j++)k.box(court.x,.32+j*.142,court.z,3.69,j===5?.052:.012,.016,sand)
  const ball=new T.Group(),b=new Kit(ball)
  b.ball(0,0,0,.23,.23,.23,sand,2)
  b.ball(0,0,0,.239,.113,.238,'#ff9933',2)
  b.finish();root.add(ball)
  const items=shells.map(([x,z],i)=>{
    const group=new T.Group(),k=new Kit(group)
    for(let j=-4;j<=4;j++)k.group(0,0,0,j*.26,()=>k.ball(0,0,.13,.054,.071,.179,i%2?'#fc907c':'#fff2c2',1))
    k.finish();root.add(group);group.position.set(x,-.551,z)
    return group
  })
  // Two piles beside the loungers leave the middle of the beach open.
  for(const [x,z,n] of [[20.88,36.12,2],[22.12,35.97,3]]){
    for(let i=0;i<n;i++)ring(k,x,-.45+.284*i,z,i%2?aqua:'#ff9478')
    g.round(x,z,.51,n*.284)
  }
  const buoy=(x,z)=>{k.ball(x,-.47,z,.22,.26,.22,'#ff8546',1);k.cyl(x,-.4,z,.216,.074,sand)}
  for(let z=offshore.north;z<=offshore.south;z+=3)buoy(offshore.east,z)
  for(let x=33;x<76;x+=3)for(const z of [offshore.north,offshore.south])buoy(x,z)
  let service=-10
  return {items,serve(t){service=t},update(t){
    const a=Math.min(1,(t-service)/1.34)
    ball.position.set(court.x+.38*Math.sin(a*3.14),-.347+2.5*Math.sin(Math.PI*a),court.z+1.61*Math.cos(Math.PI*a))
    ball.rotation.x=a*9
  }}
}

export function beachMenu(p,beach,panel,modal,toast,time,closet,paddle,order){
  let found=0
  const house={house:true,label:'海の家 ・ 貸出と返却',use(){
    const name=gear=>gear===3?'浮き輪':'サーフボード'
    const btn=(i,text)=>'<button data-beach="'+i+'">'+text+'</button>'
    const current=p.gear||p.stored
    const rent=current?'<strong>借りているもの　'+name(current)+(p.stored?'（保管中）':'')+'</strong>'+
      (current===1&&!p.stored?btn(8,'このボードで海へ'):'')+btn(2,name(current)+'を返す')+
      btn(7,p.stored?'ロッカーから取り出す':'ロッカーに一時保管'):
      btn(8,'サーフボードを借りて海へ')+btn(0,'ボードを手に持って歩く')+btn(1,'浮き輪を借りる')
    panel('海の家','<div class="rentals">'+rent+
      '<small>海から戻ったら、浜の「返す」ボタンで返却できます。</small></div>'+
      '<div class="roomGrid">'+['かき氷','やきそば','シャワー','更衣室'].map((s,i)=>btn(i+3,s)).join('')+'</div>')
    document.querySelectorAll('[data-beach]').forEach(el=>el.onclick=()=>{
      const i=+el.dataset.beach
      modal.close()
      if(i===8){p.gear=1;return paddle()}
      if(i===2)p.stored=undefined
      if(i<3)p.gear=[1,3,undefined][i]
      if(i===6)return closet()
      if(i===7){const gear=p.gear;p.gear=p.stored;p.stored=gear}
      if(i===3||i===4)return order('海の家',i-3)
      toast(['ボードを借りました。南の浜で海に入ろう','浮き輪を借りました','返却しました',null,null,'シャワーで砂を流しました',null,p.stored?'道具を預けました':p.gear?'道具を取り出しました':'ロッカーは空です'][i])
    })
  }}
  const serve={label:'バレー ・ サーブ',use:()=>beach.serve(time())}
  const collect=shells.map((_,i)=>({label:'貝殻を拾う',use(){
    if(!beach.items[i].visible)return
    beach.items[i].visible=false;toast('貝殻を拾った！　'+(++found)+' / '+shells.length)
  }}))
  return ()=>{
    if(p.room!=='sea'||p.seat||p.ticket||p.activity)return
    if(Math.abs(p.x-counter.x)<1.93&&Math.abs(p.z-counter.z)<4.77)return house
    if(Math.hypot(p.x-court.x,p.z-court.z)<2.95)return serve
    return collect.find((_,i)=>beach.items[i].visible&&Math.hypot(p.x-shells[i][0],p.z-shells[i][1])<1.33)
  }
}
