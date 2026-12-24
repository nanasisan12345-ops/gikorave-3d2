import {platform,gates,hallFloor} from './subway.js'
import { bay } from './shop-fitout.js'
import { furnish,hues } from './furnish.js'
import { rooms,neighbors } from './room-list.js'
import { half,flat,label } from './art.js'
import { hasOriginSet,originRoom } from './origin-rooms.js'

const dark='#201b29',tan='#985035',red='#ad302c',gold='#e5ad42',milk='#fff3d6',blue='#235571',green='#164849',steel='#78818d'
export {metroGate} from './metro.js'
import {concourse,streetView} from './metro.js'
export function memoryRoom(scene,plan){
  const {i,w,d,name}=plan
  if(hasOriginSet(i))return originRoom(scene,plan)
  const one=(...a)=>a.includes(i),school=i>=3&&i<=7
  const japanese=one(0,1,2,9,17,20,22,27),bar=one(10,12,13,14,16,24)
  const dim=bar||one(0,15,18,26,27,28)
  const wall=one(10,28)?'#545263':one(15,26)?'#192534':i===25?'#8b2634':i===24?'#241c3b':
    i===12?'#233c39':school||one(8,11)?'#efe3cb':dim?'#54322a':'#c79369'
  const trim=school?blue:i===25?red:dim?'#552d28':tan
  const campus=typeof embeddedCampus!=='undefined'&&embeddedCampus
  const links=[]
  const updates=[]
  const sideWindow=school?(props,side,a,b)=>{
    bay(props,side,a,b,false,false,wall,updates,i===7?2.39:undefined)
    props.plane(0,5.7,-b,2*a,.6,flat(wall))
  }:undefined
  let animate=school?(...args)=>updates.forEach(update=>update(...args)):undefined
  const start=i===11?{x:2,z:-87.2}:i===28?{x:0,z:-94.4}:{x:0,z:-90+d/2-1.13}
  const room=furnish(scene,{w,d,wall,trim,dim,sideWindow,sidePassage:one(11,28),shell:i===11?platform:i===28?concourse:undefined,tatami:japanese,window:dim?null:japanese?'月夜':'海'},p=>{
    const {X,Z,k,g,box,ball,cyl,plane,beam,block,tag,poster,bench,desk,cup,bottle,plant,shelf}=p
    const rear=-Z+.24
    const line=(n,step,fn)=>{for(let j=0;j<n;j++)fn((j-(n-1)*.5)*step,j)}
    const pad=(x,z,dir=0)=>bench(x,z,dir,'#435575','座布団',.169)
    const seat=(x,z,dir=0)=>bench(x,z,dir,i===25?red:bar?tan:blue)
    function portal(index,x,z,dir=0,text=rooms[index].name){
      k.group(x,0,z,dir,()=>{
        if(school && campus){
          k.model(campus.schoolslide)
          const title=text.replace('学校 ','')
          box(0,3.146,.073,2.647,.541,.129,blue)
          tag(title,0,3.142,.151,2.535,.46,blue)
          if(i===7 && dir){
            const side=dir<0?1:-1
            box(1.29*side,2.757,.684,.131,.532,1.417,blue)
            tag(index===6?'ＰＣ室':title,1.374*side,2.757,.684,1.39,.48,blue,milk,side*half)
          }
          return
        }
        if(school){
          box(0,1.454,0,2.438,2.908,.147,steel)
          for(const s of [-1,1]){
            box(.557*s,1.214,.091,1.083,2.341,.073,'#dcb080')
            box(.557*s,1.624,.139,.914,1.224,.053,'#3e5261')
            box(.557*s,1.624,.179,.818,1.127,.03,'#a7cbd3')
            box(.157*s,1.143,.223,.047,.363,.075,dark)
          }
          tag(text.replace('学校 ',''),0,2.629,.126,2.24,.461,blue)
          return
        }
        box(0,1.41,0,2.08,2.82,.09,tan)
        box(0,1.19,.06,1.79,2.38,.06,i===14&&index===16?tan:dark)
        if(index!==16)tag(text.replace(/^学校 |^ラヂヲ局 |^地下街 /,''),0,2.59,.12,2.03,.48,blue)
        ball(.64,1.21,.13,.067,.068,.066,gold)
      })
      links.push({index,x:x+Math.sin(dir)*1.12,z:z-90+Math.cos(dir)*1.12,dir})
    }
    if(school){
      for(const z of [-Z*.62,0,Z*.62]){
        box(0,5.68,z,w,.369,.248,'#ac7849')
        for(const s of [-1,1])box(s*X*.46,5.465,z,2.68,.079,.221,'!#fffceb')
      }
      if(i!==5)for(let j=-4;j<=4;j++)box(j*.365,5.89,0,.18,.099,d,'#b58256')
    }
    if(i===11)links.push({index:28,x:3.06,z:-97.53})
    else if(!one(7,21,26,28)){
      for(const [j,v] of (neighbors[i]||[]).entries())portal(v,X-.12,1+j*2.4,-half)
    }
    function squid(x,y,z){
      cyl(x,y+.134,z,.16,.25,milk,8,.13)
      cyl(x,y+.34,z,.27,.23,milk,4,.016)
      for(let s of [-1,1])ball(x+s*.065,y+.167,z+.143,.027,.031,.026,dark)
      for(let n=-2;n<=2;n++)beam([x,y+.044,z],[x+n*.1,y+.03,z+.29],.039,milk)
    }
    function food(x,y,z,j=0){
      cyl(x,y+.027,z,.239,.05,milk,12)
      if(i===1||i===22)squid(x,y+.057,z)
      else {cyl(x,y+.117,z,.16,.154,red,12,.23);ball(x,y+.204,z,.206,.075,.206,'#df994d')}
      box(x+.31,y+.03,z,.041,.04,.43,tan,.15)
      if(j%2===0)cup(x-.33,y,z)
    }
    function table(x,z,n,low=false,meal=true){
      const h=low?.46:.76
      desk(x,z,Math.max(1.39,n*1.04),1.15,h)
      for(let s of [-1,1])line(n,1.04,(dx,j)=>{
        ;(low?pad:seat)(x+dx,z+s*1.19,s===1?Math.PI:0)
        if(meal)food(x+dx,h,z+s*.278,j)
      })
      if(!low||i!==17)bottle(x+.31,h,z,green)
      if(one(1,9))cyl(x-.22,.19,z+.96,.103,.46,green,9,.1,half)
    }
    function pc(x,y,z){
      box(x,y+.39,z,.81,.51,.13,dark)
      box(x,y+.39,z+.077,.74,.43,.02,'!#39c9dc')
      box(x,y+.14,z,.14,.28,.16,steel)
      box(x,y+.037,z+.31,.61,.055,.2,dark)
    }
    function radio(x,y,z){
      box(x,y+.26,z,1.25,.52,.42,steel)
      for(let s of [-1,1])cyl(x+.38*s,y+.26,z+.22,.185,.046,dark,16,.185,half)
      box(x,y+.27,z+.22,.32,.24,.03,tan)
      beam([x-.39,y+.53,z],[x-1,y+1.11,z],.021,milk)
    }
    function lantern(x,y,z,col='!#ffbe67'){
      cyl(x,y,z,.257,.52,col,9)
      for(let s of [-1,1])cyl(x,y+s*.29,z,.21,.062,dark)
      k.glow(x,y,z,2.48,0xffae58,.49)
    }
    function stage(a=8,h=2.25){
      box(0,.195,rear+h*.5,a,.39,h,tan);block(0,rear+h*.5,a,h,.39)
      for(let s of [-1,1])for(let j=0;j<5;j++)cyl(s*(a/2-.18*j),2.33,rear+.6,.17,4,j%2?red:'#671d25')
      box(0,4.33,rear+.58,a,.52,.3,red)
      line(7,.92,x=>lantern(x,3.83,rear+.83))
    }
    function counter(n,z=-Z+3){
      const a=n*1.03+.71
      box(0,.556,z,a,1.1,.97,tan);box(0,1.115,z,a+.11,.11,1.06,'#b67541')
      block(0,z,a,1,1.18)
      line(n,1.03,(x,j)=>{
        bench(x,z+1.15,Math.PI,tan,'スツール',.74)
        if(i===19)food(x,1.17,z)
        else if(j%3)bottle(x,1.18,z,green)
        else cup(x,1.18,z)
      })
    }
    function rows(n,total,from,spacing=1.64){
      for(let j=0;j<total;j++){
        const col=j%n
        seat((col-(n-1)*.5)*1.18+(col<n/2?-.59:.59),from+Math.floor(j/n)*spacing,Math.PI)
      }
    }
    if(bar||one(0,15,18,27)){
      for(let s of [-1,1]){
        poster(one(0,18,27)?'月夜':i===15?'星図':'夕',s*(X-.12),2.66,-2.18,3.39,1.82,-s*half)
        plant(s*(X-.53),0,Z-.62)
        lantern(s*(X-.52),3.19,1.28)
      }
    }
    if(!one(7,11,28))tag(name,0,4.92,rear,Math.min(w*.69,Math.max(3.4,name.length*.49)),.64,trim)
    if(i===0){
      box(0,.12,0,3.38,.24,3.38,tan);box(0,.25,0,2.97,.04,2.97,dark);block(0,0,3.23,3.23)
      for(let n=0;n<4;n++)line(3,1.25,a=>pad(2.24*Math.sin(n*half)+a*Math.cos(n*half),2.24*Math.cos(n*half)-a*Math.sin(n*half),n*half+Math.PI))
      cyl(0,.48,0,.76,.36,dark);cyl(0,.679,0,.64,.036,gold)
      cyl(.76,3.87,-.36,.036,4.4,dark);ball(.76,1.59,-.36,.37,.266,.35,dark)
      beam([.76,1.63,-.36],[1.25,1.83,-.36],.117,dark);k.glow(0,.68,.1,3.66,0xff6d11)
      ball(-1.27,.56,1.1,.34,.31,.36,'#e99687');cyl(-1.27,.54,1.45,.169,.09,'#ecb1a1',10,.169,half)
      for(let x of [-1.4,-1.14])ball(x,.76,1.31,.082,.12,.074,red)
      bottle(1.34,.26,1.21,tan);cyl(-1.14,.33,-1,.31,.042,milk);box(-1.14,.33,-.61,.061,.04,.53,tan)
      for(let s of [-1,1])lantern(s*4,.66,-3.62)
    } else if(i===1){
      stage(12,1.95)
      for(let j=0;j<3;j++)line(4,5.64,(x,n)=>table(x,-4.59+j*4.61,j===2&&(n===0||n===3)?2:4,true))
      tag('大 漁 祝 賀 会',0,2.36,rear+.12,4.58,1.21,red)
    } else if(one(2,9,17,20,22,27)){
      if(i===27){
        cyl(0,.27,0,1.71,.31,tan,32);g.round(0,-90,1.65,.53)
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4
          pad(2.29*Math.sin(a),2.29*Math.cos(a),a+Math.PI)
          box(Math.sin(a),.44,Math.cos(a),.66,.01,.4,milk,a)
          box(3.71*Math.cos(a),.096,2.77*Math.sin(a),.5,.01,.34,milk,a)
        }
        shelf(-3.7,rear+.34,3.43,3,6,'books')
        tag('開発日誌　平成十五年',0,2.64,rear+.35,3.7,1,milk,tan)
      }
      if(one(2,9)){
        for(let s of [-1,1])for(let j of (i===2?[0,1]:[0]))table(s*3.04,j*4.3-1.53,2,true,i===9)
        if(i===2){
          desk(0,rear+1.02,3.48,1.11,.62)
          cyl(0,.88,rear+1.02,.67,.51,milk,23)
          line(5,.24,x=>ball(x,1.22,rear+1.02,.115,.129,.115,red))
          tag('Merry Christmas',0,1.57,rear+.96,2.31,.42,red)
        }else{
          tag(' ',0,2,rear+.1,1,2.61,milk,dark)
          for(const [j,ch] of [...'一期一会'].entries())tag(ch,0,2.93-j*.56,rear+.13,.58,.54,milk,dark)
          shelf(-4,rear+.41,3.3,3,7,'bar')
        }
      }
      if(i===17){
        table(0,0,3,true,false)
        for(let j=0;j<3;j++)cyl(-3,1+j*.68,-3,.96-j*.17,1.29,green,8,.05)
        for(let j=0;j<17;j++)ball(-3+Math.sin(j)*.56,.76+.13*j,-2.58,.09,.09,.09,j%2?red:'!#ffe46e')
        tag('★',-3,3.18,-2.99,.51,.51,'transparent',gold)
        shelf(2.7,rear+.52,3.1,4,6,'books')
      }
      if(i===20){
        table(.61,.26,2,true,false)
        box(.61,.224,.26,2.24,.36,1.58,'#c99536')
        for(let j=0;j<3;j++)box(.61,.29-j*.09,.26,2.35+.19*j,.088,1.62+.16*j,'#e7ae45')
        box(-2.87,.97,-2,1.79,1.39,.87,tan);box(-2.87,.98,-1.551,1.45,1.11,.06,dark)
        for(let s of [-1,1])beam([-2.87,1.63,-2],[-2.87+s*.59,2.49,-2],.035,steel)
        box(-2.19,.17,-.8,.69,.19,.46,milk);box(-2.19,.25,-.8,.62,.056,.35,red)
        radio(2.52,.13,-2);bottle(3.44,.06,-1.26,milk)
        tag('◀ 高台　　ギコシーサイド ▶',0,2.59,rear+.1,4.04,.76,blue)
      }
      if(i===22){
        for(let x of [-3.27,3.27])table(x,0,3,true,false)
        for(let x of [-1,0,1])pad(x,-3.21)
        squid(-3,.47,0);cyl(3,.79,0,.19,.62,'#bbe0ed')
        tag('本日の演目　・　楽屋',0,2.84,rear+.12,5.11,1.9,green)
        line(4,.91,x=>tag('連絡票',x,1.31,rear+.07,.68,.82,milk,dark))
        desk(-4.83,-4.95);cyl(-4.83,2.19,-5.08,.87,.09,'#cde1ed',24,.87,half)
        for(let j=0;j<9;j++)ball(-4.83+Math.sin(j*.7),2.19+Math.cos(j*.7),-4.95,.097,.094,.09,'!#ffedc1')
      }
      for(let s of [-1,1])for(let n=0;n<8;n++)box(s*(X-.14),2,-3.8+n*.46,.06,2.49,.41,i===27?'#ae9979':milk)
    } else if(one(3,4,6)){
      const n=i===3?3:4
      tag(i===6?'ネチケット':i===4?'ENGLISH    Hello, world !':'算数　 3 × 7 ＝ 21',0,2.78,rear,5.69,1.61,i===6?milk:green,i===6?dark:milk)
      if(i===4){
        box(-4.67,2.74,rear,2.53,1.51,.04,milk);cyl(-4.67,2.74,rear+.049,.47,.03,red,30,.47,half)
        poster('地図',4.62,2.66,rear,2.79,1.68)
        for(let j=0;j<10;j++)cyl(0,1.07+j*.09,-3.98,.27+.16*Math.sin(j*.57),.1,hues[j%7])
      }
      desk(0,-3.92,3.44,1,.96)
      if(i!==3)squid(i===6?4.1:-2.77,i===6?3.19:0,i===6?rear+.49:-3.67)
      for(let row=0;row<3;row++)line(n,2.53,(x,j)=>{
        const z=-2.14+row*2.49
        if(campus){
          k.group(x,0,z,0,()=>k.model(campus.pupildesk))
          block(x,z,1.55,.72,.76)
          k.shade(x,0,z,2.35,1.49)
        }else desk(x,z,1.67,.79)
        seat(x,z+.99,Math.PI)
        if(i===6)pc(x,.77,z-.13)
        else if(i===3&&row===1&&j===2)squid(x,.78,z)
        else box(x,.788,z,.53,.046,.39,milk,.13)
      })
    } else if(i===5){
      stage(8);tag('校歌募集中',-5.75,2.67,rear,2.81,.99);tag('放送室',5.73,2.67,rear,2.87,1.32)
      for(let s of [-1,1]){
        box(0,.015,6*s,14,.02,.075,milk)
        box(7*s,.015,0,.075,.02,12,milk)
        if(campus)k.group(7.58*s,3.39,0,-s*half,()=>k.model(campus.basket))
        else{
          box(7.7*s,3.37,0,.09,1.24,2.29,milk)
          cyl(s*7.19,2.87,0,.37,.06,red,16)
        }
        box(-4,.129,s*4.03,2.9,.19,1.74,blue)
      }
      box(0,.025,0,.057,.016,12,milk)
      for(let j=0;j<44;j++)box(2.21*Math.sin(j*.143),.039,2.21*Math.cos(j*.143),.32,.019,.055,milk,j*.143)
    } else if(i===7||i===21||i===26){
      if(i!==7)line(4,i===26?1.82:2.71,(x,j)=>portal(neighbors[i][j],x,rear))
      if(i===7){
        // The shoe lobby opens onto a staggered corridor. The last span is
        // the glazed crossing to the separate gym, not a fourth classroom.
        portal(3,X-.123,2.34,-half)
        portal(4,-X+.123,-1.21,half)
        portal(6,X-.123,-4.02,-half)
        portal(5,-1.41,rear,0,'体育館')
        k.group(-X+.46,0,6.66,half,()=>{
          if(campus)k.model(campus.cubbies)
          tag('上履き',0,2.12,.27,1.48,.406)
        })
        block(-X+.46,6.66,.586,3.59,1.85)
        k.group(X-.48,0,6.66,-half,()=>{
          box(0,1.221,0,3.77,2.44,.64,'#80a9ab')
          line(6,.59,(x,j)=>{
            box(x,1.28,.34,.52,2.18,.05,'#a3c5cc')
            for(let n=0;n<3;n++)box(x,2.14+n*.055,.372,.31,.02,.01,steel)
            box(x-.17,1.22,.384,.051,.235,.048,dark)
            tag(String(j+1),x,1.89,.378,.194,.15,milk,dark)
          })
        })
        block(X-.48,6.66,.66,3.77,2.44)
        if(campus)k.group(X-.071,0,-.86,-half,()=>k.model(campus.schoolwindow))
        for(const s of [-1,1]){
          for(const z of [4.49,-5.79]){
            box(s*(X-.17),2.21,z,.312,4.42,.332,'#c69665')
            box(s*(X-.17),.126,z,.345,.25,.364,steel)
          }
          // Timber baseboard, low rail and cross-passage glazing.
          box(s*(X-.052),.136,0,.092,.238,d,'#6d4b36')
          k.group(s*(X-.145),0,-7.35,-s*half,()=>{
            for(let j=-1;j<=1;j++){
              box(j*.945,2.07,0,.94,2.39,.097,steel)
              box(j*.945,2.07,.069,.86,2.26,.047,'#accfd6')
              box(j*.945,1.362,.108,.9,.056,.062,steel)
              box(j*.945,.54,.02,.932,.83,.064,'#84a1a4')
            }
            box(0,1.074,.154,2.83,.089,.053,tan)
          })
        }
        box(0,.021,-7.387,w,.038,3.18,'#8d9091')
        for(let j=-4;j<=4;j++)box(j*.84,.042,-7.387,.814,.013,3.12,'#c6c8bc')
        box(0,3.51,-5.79,w,.386,.35,'#865838')
        tag('← 体育館　渡り廊下',-.88,3.5,-5.584,3.12,.445,green)
        // Corridor noticeboard with pinned sheets, not another portal.
        k.group(-X+.11,0,-4.143,half,()=>{
          box(0,1.853,0,2.69,1.73,.105,tan)
          box(0,1.853,.061,2.568,1.61,.05,green)
          tag('今週のお知らせ',0,2.4,.11,2.144,.301,green)
          line(3,.75,(x,j)=>{
            box(x,1.765,.113,.643,.863,.011,[milk,'#fee799','#b8e5dd'][j])
            ball(x,2.128,.132,.053,.053,.035,red)
            for(let n=0;n<4;n++)box(x,1.958-n*.119,.124,.426,.028,.01,steel)
          })
        })
        tag('廊下は歩こう',1.754,2.265,rear,2.35,.564,milk,green)
        plant(2.451,0,-8.169)
      } else if(i===21){
        for(let s of [-1,1])for(let z of [-1.42,1.72]){
          desk(s*3,z,2.84,.75,.52);line(3,.93,x=>seat(s*3+x,z+.99,Math.PI))
        }
        tag('喫煙所　｜　掲示板',-6.36,2.31,-.54,3,.74,trim,milk,half)
        tag('受付',6.31,2.51,-.72,2,.73,trim,milk,-half)
        desk(5.47,-2.87,1.61)
      }else{
        for(let s of [-1,1])for(let j=0;j<4;j++){
          const z=-3+j*2.49,x=s*2.92
          if(s===-1){box(x,.56,z,1.04,1.12,1.41,dark);lantern(x,2.63,z);continue}
          cyl(x,.63,z,.05,1.26,steel);box(x,1.11,z,.39,.81,.33,milk)
          ball(x,1.82,z,.55,.44,.46,milk)
          for(let a of [-1,1]){box(x+a*.54,1.33,z,.84,.16,.18,milk);cyl(x+a*.32,2.31,z,.19,.38,milk,4,.01)}
          tag('ー ー',x,1.81,z+.45,.62,.21,milk,dark)
          block(x,z,1.1,.62,2.21)
        }
        tag('ステージ入口',0,3.63,rear+.16,3.7,.56)
      }
    } else if(i===8){
      for(let n=0;n<3;n++)shelf(-6.27+n*3.17,rear+.49,3,4,8,'bar')
      tag('お弁当　｜　おにぎり　｜　飲み物',-3,3.69,rear+.62,7,.59,blue)
      for(let x of [-5.69,-2.55]){
        shelf(x,.27,5.68,4,14,'books',half)
        shelf(x-.64,.27,5.68,4,11,'bar',-half)
      }
      desk(4.38,.84,4.55,1.28,1);pc(3.34,1.01,.63);pc(5.56,1.01,.63)
      desk(5.33,rear+1.21,3.24);radio(5.37,.76,rear+1.12)
      for(let x of [-4,0,4])box(x,4.87,0,3.11,.074,.32,'!#fffde7')
    } else if(i===11){
      // Platform, train interior and all 24 seats share one room.
    } else if(bar||i===19){
      const [n,tables]=({10:[7,1],12:[7,2],13:[9,8],14:[14,11],16:[8,4],19:[10,4],24:[6,1]})[i]
      const z=-Z+2.84
      for(let j of [-1,0,1])shelf(j*X*.52,rear+.47,X*.49,4,Math.round(X),i===19?'books':'bar')
      counter(n,z)
      if(i===12){
        for(let s of [-1,1]){
          box(s*3.89,.59,z+1.12,.71,1.18,3.15,tan);block(s*3.89,z+1.12,.71,3.15)
          for(let j=0;j<2;j++)seat(s*4.91,z+.71+j*1.19,-s*half)
        }
        for(let s of [-1,1])beam([3+s*.42,0,rear+1.34],[3+s*.42,3.67,rear+.82],.11,tan)
        for(let j=0;j<9;j++)box(3,j*.4+.31,rear+1.32-j*.054,.93,.095,.096,gold)
      }
      if(i===16)tag('BAR ぎこぽい',0,3.81,rear+1,6.18,.67,dark,'#ffd586')
      if(i===19)tag('牛丼　・　並　大盛　特盛',0,3.89,rear+1,6.87,.62,'#dc6624')
      if(i===24){
        tag('CLUB  BAR  GIKO',0,3.61,rear+.94,6.66,1.06,dark,'#ffe774')
        for(let j=0;j<25;j++)box(j%5-2,.026,Math.floor(j/5)-.42,.96,.046,.96,j%2?'!#ffc242':'!#fff5a1')
        ball(2.47,4.09,1.57,.59,.59,.59,'!#fbdf9b',1)
      }
      if(i===10) {tag('774',0,3.81,rear+.52,2.41,.69,dark,gold);plant(-4,0,2);for(let j=0;j<5;j++)ball(-2.1+.34*j,1.31,z,.137,.12,.137,hues[j])}
      if(i===13||i===14){
        const cols=i===14?6:4
        for(let j=0;j<tables;j++)table((j%cols-(cols-1)*.5)*(i===14?3.58:4.21),-Z+7.42+Math.floor(j/cols)*4.28,2)
        for(let n=0;n<27;n++)ball((n%9-4)*1.98,4.21+.3*Math.cos(n*1.57),Math.floor(n/9)*4-3.75,.092,.097,.095,'!#ffdf9e')
      }else if(i===24||i===10)table(-3.62,2.08,2)
      else for(let j=0;j<tables;j++)table((j%2?1:-1)*3.51,i===12?3.01:-.68+Math.floor(j/2)*4.17,2)
    } else if(i===15){
      line(5,2.18,x=>{desk(x,rear+1.09,2.11);pc(x,.76,rear+.9);seat(x,rear+2.26,Math.PI)})
      box(0,2.57,rear,3.41,1.52,.12,dark);box(0,2.57,rear+.09,3.14,1.29,.08,'!#45c9e8')
      for(let s of [-1,1]){table(s*3.1,1.75,2,true,false);radio(s*3.1,.47,1.71);line(4,.33,x=>cyl(s*3.1+x,.64,2.19,.111,.33,blue))}
    } else if(i===18){
      for(let s of [-1,1])for(let z of [-4,0,4])beam([s*X,2,z],[0,5.92,z],.24,tan)
      cyl(0,3.64,rear,1.01,.12,'!#ffeab7',28,1.01,half);k.glow(0,3.64,rear+.07,6)
      shelf(-4.36,rear+.56,3.55,3,4,(x,y,z,col,j)=>{
        if(j===0){cyl(x,y+.19,z,.11,.38,tan);ball(x,y+.46,z,.154,.157,.15,milk)}
        if(j===1){box(x,y+.27,z,.045,.51,.04,tan);for(let a=0;a<4;a++)box(x+.15*Math.sin(a*half),y+.47+.15*Math.cos(a*half),z,.16,.25,.04,hues[a],0,0,.52-a*half)}
        if(j===2){box(x,y+.28,z,.081,.52,.06,tan);box(x,y+.49,z,.23,.41,.071,red)}
        if(j===3){ball(x,y+.19,z,.22,.22,.2,milk);ball(x,y+.49,z,.194,.182,.158,milk);ball(x+.19,y+.51,z,.08,.21,.07,milk)}
      })
      for(let n=-6;n<=6;n++)box(n*.324,.39+n*n*.049,-2.24,.34,.088,1.04,'#dac79a')
      for(let s of [-1,1]){pad(s*.57,-2.24);g.seats.at(-1).height=.57;beam([s*1.94,2.16,-2.24],[s*3.73,4.57,-2.24],.063,milk)}
      for(let j=0;j<5;j++)box(-3.81,j*.17,2.92-j*.41,2,.16,.42,tan)
    } else if(one(23,25)){
      stage(11,2.91);rows(i===23?9:8,plan.count,-Z+5.13,1.98)
      for(let x of (i===25?[-1.1,0,1.1]:[0])){
        cyl(x,1.23,rear+2.34,.034,1.65,dark);ball(x,2.06,rear+2.34,.103,.121,.108,dark)
      }
      if(i===23)tag('メンバー募集',-5.77,2.47,rear+.18,2.21,1.01,milk,dark)
      else{
        box(-3.91,1.24,rear+1.62,2.33,.71,1.88,dark)
        box(-3.91,2.01,rear+1.62,2.38,.137,1.86,dark,0,-.41)
        line(18,.117,x=>box(-3.91+x,1.27,rear+2.67,.101,.075,.32,milk))
        for(let s of [-1,1])box(-3.91+s*.97,.76,rear+2.29,.094,.78,.09,dark)
        for(let x of [2.55,3.33,4.11]){cyl(x,1.01,rear+1.66,.43,.66,red,16,.43,half);cyl(x,1.01,rear+2.01,.38,.07,milk,16,.38,half);cyl(x,1.89,rear+1.49,.48,.038,gold)}
      }
    } else if(i===28){
      hallFloor(k)
      for(let s of [-1,1]){
        cyl(s*4.99,4.11,0,.17,d,steel,10,.17,half)
        const z=s===-1?-.21:1.08
        portal(s===-1?9:10,s*5.7,z,-s*half,s===-1?'居酒屋 名無し':'バー774')
        k.group(s*5.7,0,z,-s*half,()=>{
          box(0,3.21,0,5.32,.91,.22,dark)
          tag(s===-1?'居酒屋 名無し':'バー 774',0,3.21,.13,4.55,.72,dark,s===-1?'#ffdfa3':'#5defff')
          for(let j of [-1,1]){
            lantern(1.66*j,2.32,.51,s<0?'!#ff8642':'!#52e4f9')
            for(let a=0;a<4;a++)box(j*(1.36+.27*a),1.17,.14,.24,2.15,.14,tan)
          }
        })
      }
      gates(p)
      links.push({index:11,x:-3.44,z:-90+rear+1.61})
      for(let j=0;j<2;j++)box(0,4.58,-6+j*4,2.59,.07,.29,'!#d4e6ff')
      line(3,.96,z=>seat(-5.24,z+5.25,half))
      box(5.26,1.15,5.46,1.11,2.31,1.82,blue);block(5.26,5.46,1.11,1.82,2.31)
      for(let j=0;j<18;j++)box(4.68,1.01+Math.floor(j/6)*.42,4.86+j%6*.239,.08,.31,.15,'!'+hues[j%7])
      animate=streetView(k)
    }
  })
  return {...room,plan,links,start,animate}
}
