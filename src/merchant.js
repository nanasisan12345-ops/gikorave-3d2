import {specialInterior} from './special-interiors.js'
import { aquarist } from './aquarium.js'
import { featureShop, retail, sofa, vapour } from './shop-fitout.js'
import { furnish, footboard, hues, fittings, exitPanel } from './furnish.js'
import { plaque, shops, shopKey } from './shop-signs.js'
import { T, Kit, half, flat } from './art.js'
import { craftModel } from './craft-view.js'
import { rich, richMaterial, richUnion } from './rich.js'

const milk='#fff1d4',ink='#242036',oak='#9d5432',gold='#edb356',aqua='#42c4ce',red='#d43736'
const leaf=new T.IcosahedronGeometry(1,0)
function bouquet({k,cyl,ball,beam},x,y,z,type,seed,scale=1){
  k.group(x,y,z,(seed-1)*.16,()=>{
    k.frame.scale(new T.Vector3(scale,scale,scale))
    cyl(0,.137,0,.128,.274,[milk,oak,'#699990'][seed%3],10,.186)
    cyl(0,.26,0,.194,.044,gold)
    cyl(0,.286,0,.17,.014,'#603e29')
    for(let a=-1;a<2;a++){
      const u=.169*a,h=.598+.114*Math.cos(a*2+seed*.27),v=-.068+.127*a*a
      beam([a*.056,.27,0],[u,h,v],.018,'#477145')
      k.add(leaf,a?'#619649':'#30744c',u,.417,.04,.044,.118,.035,.46,0,-a*.82)
      const rose=type===0,tulip=type===1
      const color=[['#f24b67','#d92348','#ffa8aa'],['#fa7182','#ffba38','#f5eada'],['#fffbef','#f98d61','#ff9bbf'],['#ffbc1a','#ffc632','#ffac16']][type][(seed+a+4)%3]
      k.group(u,h,v,0,()=>{
        k.frame.multiply(new T.Matrix4().makeRotationX(tulip?.24:.93))
        if(rose&&scale>1&&fittings)return k.model(fittings.rose)
        const petals=tulip?6:rose?9:12
        for(let i=0;i<petals;i++){
          const r=rose?.035+i*.006:tulip?.062:.084
          k.group(0,0,0,rose?i*2.4:i*2*Math.PI/petals,()=>{
            k.add(leaf,color,0,rose?.052-i*.006:.014,r,tulip?.066:rose?.072:.032,tulip?.115:rose?.058:.023,rose?.042:tulip?.035:.069,tulip?.16:rose?.39:-.21)
          })
        }
        ball(0,.036,0,.055,.04,.055,type===3?'#653627':type===2?gold:color,1)
      })
    }
  })
}
export function merchant(scene,name) {
  name=shopKey(name)
  if(name==="喫茶☆銀河"||name==="日和湯")return featureShop(scene,name)
  const [, , ,w,t]=shops[name],trim='#'+t,wall='#'+w
  const is=re=>re.test(name)
  const sun=is(/宵待|夕/), updates=[]
  const result=furnish(scene,retail(name,wall,trim,updates),p=>{
    const {k,box,cyl,ball,plane,beam,block,tag,poster,bench,desk,cup,bottle,plant,shelf,mats}=p
    const side=(stock,n=4,m=7,x=-3.98)=>shelf(x,-5.48,3.58,n,m,stock)
    const art=(type,a=3.73,b=1.97)=>poster(type,0,2.47,-5.84,a,b)
    const stand=(x,y,z)=>{for(let a=0;a<6;a+=2)beam([x,y,z],[x+.46*Math.sin(a),0,z+.46*Math.cos(a)],.056,ink)}
    const menu=(a,b)=>{tag(a,0,2.77,-5.81,3.74,.78,trim);tag(b,0,1.96,-5.8,3.39,.47,ink)}
    const counter=(x=0,z=-2.24,a=6.12,col=trim)=>{
      box(x,.54,z,a,1.08,1.05,col)
      box(x,1.08,z,a+.15,.13,1.17,oak)
      for(let i of [.12,.95])box(x,i,z+.539,a,.036,.036,gold)
      for(let j=0;j<Math.ceil(a/.46);j++)box(x-a*.46+j*.46,.54,z+.534,.031,.78,.036,oak)
      k.shade(x,0,z,a*1.65,2.72)
      box(x,.083,z,a+.04,.151,1.09,ink)
      box(x,.996,z,a+.048,.043,1.13,oak)
      k.shade(x,0,z,a*1.46,2.61)
      block(x,z,a,1.07,1.14)
    }
    const discs=(x,y,z,col)=>{
      box(x,y+.255,z,.467,.504,.106,col)
      cyl(x,y+.26,z+.062,.185,.04,ink,16,.185,half)
      cyl(x,y+.26,z+.09,.055,.03,gold,10,.055,half)
    }
    function deck(x,y,z,horn=false){
      box(x,y+.113,z,1.32,.205,.84,ink)
      cyl(x-.11,y+.235,z,.37,.052,'#110f17',32)
      cyl(x-.11,y+.27,z,.105,.02,red)
      beam([x+.54,y+.29,z-.24],[x+.16,y+.3,z+.23],.041,gold)
      if(horn&&fittings)k.group(x+.39,y+.217,z,.253,()=>k.model(fittings.horn))
      else if(horn){
        cyl(x+.42,y+.6,z,.071,.77,gold)
        cyl(x+.42,y+1,z,.14,.62,gold,12,.425,half)
        cyl(x+.42,y+1,z+.32,.33,.018,oak,12,.33,half)
      }
    }
    function teapot(x,y,z){
      if(fittings)return k.group(x,y,z,-.33,()=>k.model(fittings.kyusu))
      ball(x,y+.17,z,.25,.21,.23,'#18695b')
      beam([x,y+.12,z],[x+.38,y+.27,z],.081,'#18695b')
      cyl(x,y+.39,z,.07,.08,gold)
    }
    function sweets(x,y,z,col){
      cyl(x,y+.06,z,.205,.12,milk)
      for(let i=-1;i<2;i++)ball(x+i*.11,y+.18,z,.082,.086,.08,i===1?milk:col)
    }
    function lounger(x,col=trim){
      const z=is(/夜ふかし|波音/)?1.52:2.13
      desk(x,z,2.46,1.01,.7)
      sofa(p,x,z+1.21,Math.PI,col)
      for(let s of [-1,1])cup(x+s*.55,.71,z)
      if(/カフェ/.test(name))vapour(p,updates,x+.55,.94,z,.36)
      else bottle(x,.71,z,'#6b356e')
    }
    function parasol(x,z){
      cyl(x,1.38,z,.051,2.76,oak)
      cyl(x,2.86,z,1.5,.49,'#eb755b',12,.19)
      for(let j=0;j<6;j++)beam([x,3.13,z],[x+Math.cos(j*1.047)*1.5,2.64,z+Math.sin(j*1.047)*1.5],.115,milk)
    }
    const glass=flat('#9edce6',{transparent:true,opacity:.24,depthWrite:false})
    function caseOf(x,z,a,stock){
      desk(x,z,a,1.22,.63)
      for(let sign of [-1,1])box(x+sign*a*.486,1,z,.061,.77,1.2,gold)
      box(x,1.39,z,a,.053,1.25,glass)
      plane(x,1,z+.615,a,.78,glass)
      for(let j of [-1,1])for(let i=-2;i<=2;i++)stock(x+i*a*.17,.645,z+j*.28,hues[i+3],i,j)
    }
    function steam(x,y,z){
      for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)
        ball(x+i*.22+.08*Math.sin(j*2),y+j*.155,z,.098,.129,.1,flat('#fffaef',{transparent:true,opacity:.41-j*.085,depthWrite:false}))
    }
    function dial(x,y,z,r){
      for(const [s,col,d] of [[1,oak,0],[.87,milk,.04]])cyl(x,y,z+d,r*s,.06,col,24,r*s,half)
      for(const a of [1,-1.28])beam([x,y,z+.09],[x+r*.64*Math.sin(a),y+r*.64*Math.cos(a),z+.09],.034,ink)
    }
    const glasses=(x,y,z,col)=>{
      for(let s of [-1,1]){
        cyl(x+s*.132,y+.135,z,.13,.07,col,12,.13,half)
        cyl(x+s*.132,y+.135,z+.04,.098,.03,'#ddfaff',12,.098,half)
      }
    }
    const watch=(x,y,z,col)=>{box(x,y+.03,z,.18,.06,.45,col);cyl(x,y+.095,z,.12,.07,gold);cyl(x,y+.136,z,.091,.02,milk)}
    // A woven runner, wall art and local accent lights break up the long aisles.
    if(is(/銀河|海風|夜ふかし|レコード|天文|ラムネ|ミズ|港|波音|星見|交番|時計/)){
      const color=trim
      box(0,.009,2.19,2.47,.015,4.76,color)
      for(let x of [-1.1,1.1])box(x,.021,2.19,.027,.01,4.59,gold)
      k.ground(0,.028,1.67,1.53,1.43,flat(color))
      cyl(0,.037,1.67,.78,.01,gold,36)
      cyl(0,.044,1.67,.727,.01,color,36)
      for(let i=0;i<8;i++)box(Math.sin(i*.785)*.33,.053,1.67+Math.cos(i*.785)*.33,.088,.01,i%2?.29:.61,milk,i*.785)
    }
    if(is(/カフェ|ソーダ|花屋|ラムネ|夕映え|夜ふかし|宵待|レコード|銀河|写真館|金魚/)){
      for(let i=-12;i<=12;i++){
        const x=i*.51,y=4.33+.55*(i/12)**2
        beam([x,y,-2.79],[x+.51,4.33+.55*((i+1)/12)**2,-2.79],.021,ink)
        ball(x,y-.069,-2.79,.061,.082,.061,i%2?'!#fff5da':'!#ffce86')
        if(!(i%3))k.glow(x,y-.09,-2.79,.84,0xffbd78,.72)
      }
    }
    if(is(/花屋|天文|波音|銀河|夜ふかし|宵待|夕映え|写真館|ソーダ|港|海風/)){
      for(const x of [-5.7,5.7]){
        cyl(x,.28,-2,.32,.56,oak,9,.42)
        for(let j=-2;j<=2;j++)beam([x,.46,-2],[x+j*.19,1.71-.15*Math.abs(j),-2+j%2*.31],.17,j%2?'#2d7047':'#448648')
      }
    }
    const small=is(/花屋|緑の店|レコード|天文堂|日和湯|写真館|星見座/)
    box(0,4.02,-5.82,4.49,1.21,.19,oak)
    plane(0,4.02,-5.71,4.32,1.055,plaque(name))
    k.glow(-2.24,4.34,-5.52,1.5,0xffc369,.55)
    k.glow(2.24,4.34,-5.52,1.5,0xffc369,.55)
    if(is(/港/))for(const x of [-5.54,5.54])plant(x,0,3.93,true)
    if(specialInterior(name,p,{trim,counter,discs,deck,caseOf,sweets,art,side,steam,teapot}))return
    if(!small && !is(/海風荘|茶房|ハトヤ|レモン|金魚|レコード|開発局|夕月堂|時計堂|めがね/))counter()
    if(is(/開発局|めがね/))counter(-.67,-2.24,4.74)
    if(name==='時計堂')counter(-3.66,-2.24,3.31)
    if(is(/レコード/))counter(3.28,-2.67,3.85)
    if(is(/カフェ/)){
      for(const x of [-3.98,3.98])side((x,y,z)=>cup(x,y,z),3,5,x)
      tag('珈琲　・　季節のタルト',0,2.5,-5.76,3.51,.67,ink)
      lounger(3.62)
      desk(-4.41,1.55,1.75,2.49,.81)
      for(const j of [-1,1]){
        bench(-4.41+j*1.36,1.55,-j*half,trim)
        cup(-4.41+j*.43,.82,2.05)
      }
      plant(-4.41,.84,.76,true)
      for(let x of [-2,-.75,.52,1.73,2.55])cup(x,1.15,-2.24)
      tag('テラス席　→',4.84,3.77,-5.78,2.41,.59,trim)
      for(let i=0;i<6;i++)for(let j=-2;j<=2;j++)beam([-2+i*.78,.4,-1.68],[-2+i*.78+j*.071,.68-Math.abs(j)*.044,-1.68],.037,milk)
      for(let x of [-1.84,-.61,.61,1.84])bench(x,-.93,Math.PI,trim,'スツール',.75)
    } else if(is(/交番|開発局/)){
      side('books');art('地図')
      box(4,2.29,-5.76,3.15,2.23,.12,oak)
      for(let i=0;i<6;i++)tag(['回覧','案内','地図','通達','広報','公募'][i],3+i%3,1.79+Math.floor(i/3),-5.67,.8,.85,milk,ink)
      tag('受 付',0,.56,-1.69,1.67,.58)
      box(-1.61,1.53,-2.25,1.08,.74,.13,ink)
      box(-1.61,1.54,-2.178,.97,.58,.032,'!#84b9cf')
      for(let i=0;i<3;i++)bench(-4.6,1+i,half,trim)
      if(is(/交番/)){
        desk(3.34,1.77,3.31,1.42)
        for(let i=0;i<4;i++)box(2.51+i*.54,.82,1.71,.43,.08,.62,milk,i*.16)
        tag('落とし物　窓口',3.24,1.33,1.76,2.19,.46,trim)
        cyl(2,1.21,-2.2,.29,.14,ink);ball(2,1.45,-2.2,.246,.306,.246,'!#ff3030');k.glow(2,1.52,-2.2,1.34,0xff1200)}
      else{
        k.group(-6.11,0,-1.14,half,()=>exitPanel(k,0,trim,'局舎・奥へ'))
        desk(3.46,2.14,3.41,1.6)
        desk(-1.25,1.74,3.13,1.53);poster("地図",-1.25,1.33,1.46,2.29,.95)
        for(let i=0;i<15;i++)box(2.18+i%5*.61,.95,1.58+Math.floor(i/5)*.51,.37,.37+i%4*.09,.31,hues[i%7])
        for(let s of [-1,1])bench(3.4+s*1.37,3.42,Math.PI)
      }
    } else if(is(/ハトヤ/)){
      menu('本日のメニュー','ハンバーグ　850　　エビフライ　900')
      box(-4,2.42,-5.73,3.58,1.74,.16,ink)
      for(let i=0;i<4;i++){cyl(-5.13+i*.76,1.82,-5.54,.23,.36,'#a8a3a2');cyl(-5.13+i*.76,2,-5.54,.25,.065,milk)}
      tag('厨 房',-4,2.94,-5.59,2.52,.46,milk,ink)
      plane(4,2.36,-5.75,3,.89,plaque(name))
      for(let x of [-3.43,3.43])for(let z of [-2.5,2.08]){
        desk(x,z,2.7,1.23,.79,milk)
        for(let j of [-1,1]){cyl(x+j*.8,.83,z,.27,.04,milk);ball(x+j*.8,.92,z,.18,.095,.13,oak)}
        for(let s of [-1,1]){bench(x,z+s*1.44,s>0?Math.PI:0,red);cup(x+s*.67,.81,z)}
      }
    } else if(is(/レコード/)){
      for(let x of [-3.91,0,3.91])side(discs,4,6,x)
      desk(-2.55,1,3,1.4);deck(-2.73,.76,1);bench(-2.65,2.49,Math.PI)
      shelf(5.78,.12,5.25,4,10,discs,-half)
      for(let i=0;i<3;i++){
        desk(3.25,.01+i*1.36,3,.89,.72,oak)
        for(let j=-3;j<=3;j++)discs(3.25+j*.412,.74,.01+i*1.36,hues[j+3])
      }
      tag('試聴　♪',-2.67,1.1,.58,1.1,.34)
      tag('JAZZ　✦　LIVE',2.68,3.85,-5.65,1.6,.46,red)
    } else if(is(/めがね|時計堂/)){
      const watches=is(/時計/)
      if(watches)for(let x of [-3.95,3.95])side((x,y,z)=>dial(x,y+.31,z,.267),3,5,x)
      else for(const s of [-1,1])shelf(s*5.72,-2.1,5.86,5,8,glasses,-s*half)
      caseOf(-3.73,1.47,3.63,watches?watch:glasses)
      if(watches){
        if(fittings)k.group(0,0,-5.41,0,()=>k.model(fittings.longcase))
        else {box(0,1.68,-5.41,1.57,3.35,.56,oak);dial(0,2.58,-5,.65)}
        const moving=(y,z,make)=>{
          const o=new T.Group(),kit=new Kit(o)
          o.position.set(0,y,z-90)
          k.root.add(o)
          make(kit)
          kit.finish()
          return o
        }
        const pendulum=moving(1.82,-5.033,r=>{
          r.box(0,-.496,0,.042,1,.043,gold)
          r.ball(0,-1.06,0,.22,.22,.05,gold)
        })
        const hands=[.29,.409].map((h,i)=>moving(2.579,-4.91+i*.029,r=>r.box(0,h/2,0,.039,h,.022,ink)))
        updates.push((t,night,lights,weather,player)=>{
          const running=player.woundAt!=null
          const minutes=running?(t-player.woundAt)*6:0
          pendulum.rotation.z=running?.184*Math.sin((t-player.woundAt)*3.2):0
          hands[0].rotation.z=.96-minutes*Math.PI/360
          hands[1].rotation.z=-1.11-minutes*Math.PI/30
        })
        desk(3.35,1.5);bench(3.35,2.76,Math.PI)
        for(let i=0;i<4;i++)watch(2.6+i*.48,.76,1.5,ink)
      }else{
        box(0,1.9,-5.61,1.86,3.22,.16,oak);box(0,1.9,-5.51,1.62,3,.045,'!#c0d7df')
        beam([-.6,1.79,-5.47],[.6,3,-5.47],.09,milk)
        for(let i=0;i<7;i++)cyl(-2+i*.54,1.19,-2.26,.23,.06,hues[i],24)
        bench(3.48,2.5,Math.PI)
      }
    } else if(is(/ミズイロ/)){
      // Blue glass bar: iced drinks, tall parfaits and a curved tasting table.
      const parfait=(x,y,z,c,i)=>{
        cyl(x,y+.021,z,.135,.04,glass)
        cyl(x,y+.114,z,.025,.19,milk)
        cyl(x,y+.326,z,.083,.32,i%2?'#47bbc7':'#65abef',12,.169)
        ball(x,y+.49,z,.165,.147,.16,milk,1)
        ball(x+.052,y+.63,z,.065,.061,.06,red,1)
        beam([x-.067,y+.33,z],[x-.18,y+.79,z],.022,aqua)
      }
      tag('クリームソーダ　・　海色パフェ',0,2.48,-5.8,4.13,.55,trim)
      for(let i=-3;i<=3;i++)parfait(i*.72,1.15,-2.19,milk,i)
      for(const s of [-1,1]){
        const x=s*3.7,z=1.32
        cyl(x,.36,z,.11,.72,oak)
        cyl(x,.747,z,1.18,.09,milk,26)
        cyl(x,.799,z,1.08,.02,aqua,26)
        block(x,z,1.94,1.94,.81)
        for(const a of [-1,1]){
          bench(x,z+a*1.61,a>0?Math.PI:0,trim)
          parfait(x,.81,z+.61*a,0,a>0?1:2)
        }
        for(let i=0;i<6;i++){
          const r=.28+.14*Math.cos(i*3)
          ball(s*(2.91+i*.41),1.89+Math.sin(i*2),-5.53,r,r,.16,i%2?milk:aqua,1)
        }
      }
    } else if(is(/ソーダ|ラムネ|港の雑貨店/)){
      const port=is(/港/)
      const goods=(x,y,z,col,i,j)=>{
        if(port){
          if(j===3){cyl(x,y+.36,z,.285,.12,i%2?red:aqua,16,.285,half);cyl(x,y+.36,z+.08,.148,.07,oak,16,.148,half)}
          else if(j===2){box(x,y+.255,z,.48,.42,.04,hues[i+1]);ball(x,y+.26,z+.044,.118,.101,.039,milk)}
          else if(j===1){cyl(x,y+.04,z,.3,.055,milk);cyl(x,y+.134,z,.17,.167,gold)}
          else for(let n=-2;n<=2;n++)beam([x,y,z],[x+n*.09,y+.28-Math.abs(n)*.04,z],.082,milk)
        }else if(is(/ソーダ/) && j%2)ball(x,y+.14,z,.18,.14,.131,'#ffe02d')
        else bottle(x,y,z,aqua)
      }
      side(goods,4,5);side(goods,4,5,4)
      tag(is(/港/)?'旅の小物　・　貝のアクセサリー':'冷たい飲み物',0,2.25,-5.72,3.29,.62,trim)
      caseOf(-2.64,1.91,3.26,(x,y,z,c,i)=>is(/港/)?goods(x,y,z,c,i,0):is(/レモン/)?ball(x,y+.126,z,.165,.129,.115,gold):bottle(x,y,z,aqua))
      if(port){
        box(0,1.31,-2.22,1.61,.28,.44,milk);cyl(0,1.88,-2.22,.03,1.34,ink)
        for(let j=0;j<11;j++)box(.35-j*.027,1.53+j*.076,-2.22,.64-j*.054,.078,.025,milk)
      }else if(is(/ソーダ/)){
        counter(-1,-1.94,3.8,aqua);parasol(-1,-1.94)
        for(let s of [-1,1])cyl(-1+s*1.27,.31,-1.34,.35,.17,ink,16,.35,half)
        for(let i=0;i<6;i++){bottle(-2.54+i*.52,1.15,-1.67,aqua);beam([-2.54+i*.52,1.69,-1.67],[-2.4+i*.52,1.99,-1.68],.033,red)}
      }else if(is(/ラムネ/)){
        shelf(-5.86,1,3.72,4,7,goods,half)
        box(-5.48,1.71,1,.02,3.22,3.7,glass)
        for(let i=0;i<25;i++)ball(-1.77+i*.147,1.22,-2.21,.081,.081,.081,hues[i%7])
      }
      if(port){
        // The workshop: two seats at the bench by the wall, one more next to it.
        block(5.62,1.4,1.12,2)
        for(let s of [-1,1])bench(4.42,1.4+s*.5,half)
        bench(4.6,3.3,-half)
      }else for(let i=0;i<3;i++)bench(4.6,1+i,-half)
    } else if(is(/茶房|海風荘/)){
      const inn=is(/荘/)
      side(inn?'books':(x,y,z)=>teapot(x,y,z),3,4)
      side(inn?(x,y,z)=>{cyl(x,y+.14,z,.039,.28,gold);ball(x,y+.28,z,.09,.08,.09,gold)}:sweets,4,6,4)
      art(inn?'海':'富士')
      if(inn){
        desk(-3.58,2.14,2.72,1.24);bottle(-3.76,.76,2.11,trim)
        for(let j=0;j<3;j++)box(-3.06,.83+j*.126,2.1,.84,.126,.66,j%2?milk:aqua)
      }
      if(!inn){
        desk(-3.51,1.49,2.81,1.75,.61)
        cyl(-3.52,.67,1.48,.67,.041,ink,16)
        cyl(-3.52,.82,1.46,.41,.33,ink,16,.31)
        steam(-3.52,1.08,1.49)
        tag('お抹茶',-3.55,.53,2.39,1.37,.32)
      }
      else {counter(-3.62,-1.99,3.82);tag('帳場',-3.6,.64,-1.43,1.67,.51)}
      shelf(-5.91,-2.45,3,3,5,inn?(x,y,z)=>box(x,y+.13,z,.32,.18,.42,oak):plant,half)
      if(!inn){
        for(let i=0;i<14;i++)for(let j=0;j<5;j++)plane(6.34,.95+j*.55,-4.82+i*.74,.69,.51,flat(milk),-half)
        plant(5.6,0,-2)
      }
      mats(3.79,2.14,4.72,4.42)
      desk(3.81,2.23,2.54,1.23,.46);teapot(3.87,.46,2.18)
      for(let s of [-1,1]){
        cup(3.85+s*.72,.46,2.24)
        bench(3.81,2.23+s*1.21,s>0?Math.PI:0,trim,'座布団',.19)
      }
    } else if(is(/たこ焼き/)){
      menu('たこ焼き　八個','ソース　・　ねぎ塩')
      box(0,1.211,-2.19,3.08,.13,.98,ink)
      for(let i=0;i<30;i++){
        const x=-1.35+i%10*.3,z=-2.49+Math.floor(i/10)*.3
        cyl(x,1.281,z,.143,.022,'#482728',12)
        if(i%9!==0)ball(x,1.312,z,.135,.114,.135,i%4?'#e49946':'#be6626',1)
      }
      steam(-.7,1.39,-2.25)
      for(const s of [-1,1]){
        bottle(2*s,1.15,-2.19,s>0?oak:milk)
        for(let j=0;j<3;j++)cyl(s*(2.14+j*.77),3.24,-2.38,.24,.48,j%2?'!#ffb849':'!#ff6755',12)
        desk(s*3.42,1.47,2.75,1.32,.76)
        for(const a of [-1,1]){
          const x=s*3.42+a*.63
          bench(x,2.68,Math.PI,trim,'スツール')
          k.group(x,.79,1.57,a*.13,()=>{
            box(0,0,0,.91,.044,.482,'#ffdb97')
            for(const edge of [-1,1]){
              box(0,.053,edge*.264,1.01,.135,.028,'#ffd495',0,edge*.35)
              box(edge*.47,.062,0,.035,.171,.52,'#ffd495',0,0,-edge*.52)
            }
            for(let i=0;i<8;i++){
              const u=(i%4-1.5)*.222,v=i<4?-.112:.112
              ball(u,.12,v,.113,.11,.113,'#d68534',1)
              ball(u,.194,v,.098,.05,.099,'#823822',1)
              for(let j of [-1,1]){
                box(u+.035*j,.243,v,.021,.012,.151,milk,.46)
                ball(u+.04*j,.252,v+.036*j,.022,.01,.017,'#558340')
              }
            }
            beam([-.33,.15,-.12],[-.59,.54,-.16],.016,oak)
          })
        }
      }
    } else if(is(/うどん/)){
      side('bar')
      menu('ゆでたて　うどん','きつね　・　月見　・　天ぷら')
      {
        cyl(0,1.39,-2.25,.48,.49,ink,16);cyl(0,1.65,-2.25,.45,.04,gold);steam(0,1.77,-2.24)
        for(let i=0;i<3;i++){box(-1.19+i*1.19,3.35,-3.41,1.15,1.12,.04,trim);tag('うどん'[i],-1.19+i*1.19,3.37,-3.38,.54,.61)}
        for(let x of [-2.01,1.99])for(let j=0;j<8;j++)cyl(x,1.22+j*.036,-2.2,.34-j*.024,.051,milk)
      }
      for(let i=0;i<4;i++)bench(-4.8,i,half)
      desk(-3.61,1.46,1.13,4.08,.77)
      for(let i=0;i<4;i++){
        if(fittings)k.group(-3.64,.777,i,0,()=>k.model(fittings.udon))
        else cyl(-3.64,.87,i,.169,.19,milk,13,.31)
        for(let j=0;j<2;j++)box(-3.65,1.066,i+.049*j,.78,.023,.024,gold,.41)
      }
      {desk(3.9,2,2.28,1.15);for(let z of [.79,3.14])bench(3.9,z,z>2?Math.PI:0,trim)}
    } else if(is(/金魚/)){
      aquarist(p,updates)
    } else if(is(/緑の店/)){
      tag('観葉植物　と　鉢',0,2.53,-5.8,3.4,.53,trim)
      for(const s of [-1,1]){
        side((x,y,z)=>plant(x,y,z),3,3,s*3.67)
        for(const z of [-2.7,.19,3]){
          const x=s*4.65
          block(x,z,1.38,1.38,1.74)
          cyl(x,.364,z,.43,.72,s>0?oak:milk,12,.63)
          cyl(x,.735,z,.62,.04,'#523425')
          for(let i=0;i<9;i++){
            const a=i*2.4,h=1.43+Math.cos(a*3)*.49
            k.group(x,0,z,a,()=>{
              beam([0,.74,0],[0,h,.61],.043,'#37622e')
              k.add(leaf,i%2?'#58a24d':'#387751',0,h,.65,.275,.072,.557,i*.09-.48)
            })
          }
        }
      }
      desk(0,-3.74,3,.93)
      for(let j=-2;j<=2;j++)cyl(j*.54,.99,-3.74,.169,.42,hues[j+2],12,.24)
    } else if(is(/花屋/)){
      for(let i=-1;i<=1;i++)side((x,y,z,c,a,b)=>bouquet(p,x,y,z,(i+1+b)%4,a),3,3,i*3.96)
      shelf(-5.9,0,6.54,3,5,(x,y,z,c,i,j)=>bouquet(p,x,y,z,(i+j)%4,j),half)
      for(const s of [-1,1]){
        for(const z of [-1.68,2.22]){
          const x=s*3.41,kind=(s>0?2:0)+(z>0?1:0)
          desk(x,z,3.04,1.36,.71)
          for(let i=-1;i<=1;i++)bouquet(p,x+i*.92,.73,z,kind,i+1,1.52)
          tag(['バラ','チューリップ','ガーベラ','ひまわり'][kind],x,.651,z+.71,1.19,.29,trim)
        }
      }
      bench(-3.38,-.36,Math.PI)
    } else if(is(/天文堂|写真館/)){
      const stars=is(/天文/)
      art(stars?'星図':'海',5.51,2.49)
      desk(-3.79,2.41,2.24,1.16)
      if(stars){
        for(let j=0;j<4;j++)box(-4.23,.79+j*.095,2.43,.69,.081,.57,hues[j],j*.1)
        ball(-3.19,1.21,2.36,.39,.39,.39,trim,1)
      }else{
        for(let j=0;j<3;j++)box(-4.52+j*.73,1.05,2.36,.69,.57,.06,oak)
      }
      side(stars?'books':(x,y,z,col,i,j)=>{box(x,y+.29,z,.46,.52,.09,milk);box(x,y+.29,z+.05,.39,.44,.03,col);ball(x,y+.34,z+.07,.081,.081,.02,gold)},4,6,4.58)
      side(stars?'books':(x,y,z,col)=>box(x,y+.26,z,.47,.55,.33,col),4,5,-4.58)
      stand(-1.51,1.47,-1.43)
      if(stars){
        if(fittings)k.group(-1.51,1.62,-1.43,-.398,()=>k.model(fittings.refractor))
        else cyl(-1.51,1.62,-1.43,.19,2.11,oak,16,.25,2.04)
        ball(2.81,1.58,-1.51,.83,.83,.83,'#142e65',1)
        cyl(2.81,.66,-1.51,.19,1.32,gold)
        for(let i=0;i<30;i++)ball(2.81+.86*Math.sin(i*.21),1.58,-1.51+.86*Math.cos(i*.21),.07,.07,.07,gold)
      }else{
        if(fittings)k.group(-1.51,1.45,-1.43,.165,()=>k.model(fittings.bellows))
        else box(-1.51,1.69,-1.43,.79,.47,.42,ink)
        cyl(-1.51,1.69,-1.18,.185,.18,oak,12,.185,half)
        for(let x of [-3,3]){stand(x,2,-3);box(x,2.22,-3,.74,.81,.15,'!#fff8d1');k.glow(x,2.22,-2.89,2)}
      }
      desk(3.72,1.8);bench(3.72,3.13,Math.PI);tag(stars?'星図':'受付',3.72,.59,2.34,1.1,.35)
    } else{
      box(0,.22,-4.21,9.79,.44,3.27,oak);block(0,-4.21,9.79,3.27,.44)
      art('銀河',7.5,2.75)
      for(let s of [-1,1])for(let i=0;i<6;i++)cyl(s*(3.61+i*.21),2.32,-4.33,.16,3.87,i%2?trim:red)
      for(let i=0;i<6;i++)tag('✦',-3+i*1.2,3.03,-4.5,.41,.41,'transparent',gold)
      for(let s of [-1,1])for(let i=0;i<12;i++)bench(s*(1.51+i%4*.96),-1+Math.floor(i/4)*1.82,Math.PI,trim)
      counter(-4,4.54,2.4);tag('受付',-4,.63,5.09,1.24,.41);tag('星の演奏会',-4,2.51,-5.67,1.51,.74)
    }
  })
  result.animate=(...args)=>updates.forEach(f=>f(...args))
  if(is(/写真館/)){
    // Three frames for the visitor's own pictures; plain mounts until there are some.
    result.prints=[0,1,2].map(j=>{
      const print=new T.Mesh(new T.PlaneGeometry(.59,.468),new T.MeshBasicMaterial({color:['#8fb3c4','#d9a58c','#9dbd9b'][j]}))
      print.position.set(-4.52+j*.73,1.05,-90+2.394)
      result.group.add(print)
      return print
    })
  }
  if(is(/港の雑貨店/)){
    // The bench, and samples of what can be made there: two on the counter, one that turns in the air.
    const put=(x,y,z,s,r=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z-90),new T.Quaternion().setFromEuler(new T.Euler(0,r,0)),new T.Vector3(s,s,s)),glow=richMaterial({envMapIntensity:.5})
    richUnion('harbour-bench',[['craft-bench',put(5.62,0,1.4,1.16,-half)],[craftModel('lamp'),put(2.35,1.43,-2.2,.46,-.2)],[craftModel('frame'),put(-2.35,1.45,-2.2,.5,.25)]])
    result.group.add(rich('harbour-bench',glow))
    const hung=rich(craftModel('mobile'),glow)
    hung.position.set(4.55,2.62,-88.6);hung.scale.setScalar(.62)
    result.group.add(hung)
    updates.push(t=>{hung.rotation.y=Math.sin(t*.42)*1.1;hung.rotation.z=Math.sin(t*.9)*.03})
  }
  result.shop=true
  const aisle=[[.69,-93.29],[-1.35,-93.46],[1.63,-93.43],[-.68,-91.17],[1,-90.65],[2.71,-89],[-4.22,-86.58],[.18,-90.46]].find(q=>result.ground.can(...q,.58))
  if(aisle)result.host={x:aisle[0],z:aisle[1]}
  if(aisle?.[0]===-1.35)footboard(result,.42)
  return result
}
