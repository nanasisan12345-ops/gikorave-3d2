import {T, half} from './art.js'
import {sofa} from './shop-fitout.js'
import {hues} from './furnish.js'
import {rich} from './rich.js'

const oak='#92552f',paper='#fff2ce',gold='#d79e4c',black='#252436',red='#b53736',jade='#3a745c'

// Each plan keeps the arrival aisle at x=0 clear. Use the room's local
// coordinates for both the display and its walkable approaches.
export function specialInterior(name,p,tools){
  const {k,ball,cyl,tag,box,plant,desk,bench,block,shelf,cup,bottle,beam,poster,mats}=p
  const {trim,counter,discs,deck,caseOf,sweets,art,side,steam,teapot}=tools
  function drum(x,y,z,r,h,col){
    cyl(x,y,z,r,h,col,16,r,half)
  }
  function roundTable(x,z,r){
    cyl(x,.06,z,.42,.105,black)
    cyl(x,.39,z,.104,.76,gold)
    cyl(x,.751,z,r,.09,oak,24)
    cyl(x,.803,z,r-.04,.024,trim,24)
    block(x,z,1.7*r,1.7*r,.81)
    k.shade(x,0,z,2.95*r,2.95*r)
  }
  function packageBox(x,y,z,c){
    box(x,y+.116,z,.47,.231,.32,c)
    box(x,y+.121,z,.092,.25,.33,paper)
    box(x,y+.231,z,.478,.026,.332,gold)
  }
  switch(name){
    case '宵待':{
      // Brass gramophone, velvet listening booth and two tall speaker cabinets.
      counter(-2.48,-2.57,4.92)
      for(const x of [-4.16,-2.86,-1.56])bench(x,-1.34,Math.PI,trim,'スツール',.75)
      deck(-3.72,1.15,-2.56,true)
      for(let i=0;i<3;i++)bottle(-2.35+i*.59,1.15,-2.58,hues[i])
      side('bar',4,6)
      tag('蓄音機の夕べ',2.7,3.02,-5.67,3,.57,black,gold)
      for(const x of [1.1,4.29]){
        box(x,1.28,-5.14,.97,2.52,.79,oak)
        box(x,1.27,-4.73,.88,2.32,.064,black)
        for(const [y,r] of [[.78,.373],[1.79,.236]]){
          drum(x,y,-4.682,r,.055,gold);drum(x,y,-4.643,r*.89,.046,black)
          drum(x,y,-4.611,r*.39,.055,'#936e56')
        }
        block(x,-5.14,1,.95,2.56)
      }
      for(let i=0;i<3;i++)discs(2.06+i*.61,1.54,-5.67,hues[i])
      desk(3.07,-.64,2.49,1.08,.65)
      for(const x of [2.36,3.67])cup(x,.66,-.62)
      sofa(p,3.08,.83,Math.PI,'#813856')
      shelf(-5.86,2.46,3.47,3,5,discs,half)
      break
    }
    case '夜ふかし':{
      // Night reading counter with individual green reading lamps.
      for(const x of [-4,0,4])side('books',4,10,x)
      counter(3.59,-2.28,3.37)
      tag('深夜文庫',3.59,.57,-1.725,1.61,.43)
      desk(-3.36,-.09,1.49,6.38,.83)
      for(const z of [-2.26,-.12,2.05]){
        bench(-2,z,-half,trim)
        for(const s of [-1,1])box(-3.15,.879,z+s*.19,.53,.035,.38,paper,0,s*.13)
        cyl(-3.81,.87,z,.183,.079,gold)
        cyl(-3.81,1.17,z,.032,.58,gold)
        ball(-3.71,1.48,z,.23,.13,.32,jade,1)
        ball(-3.71,1.416,z,.17,.087,.282,'!#ffecaa')
        k.glow(-3.68,1.33,z,1.1,0xffcf8c,.45)
      }
      sofa(p,3.36,2.85,Math.PI,'#365984')
      roundTable(3.36,1.48,.69);cup(3.38,.82,1.46)
      break
    }
    case '夕映え':{
      poster('夕月',0,2.22,-5.83,5.25,2.03)
      for(const s of [-1,1]){
        for(let j=0;j<7;j++)cyl(s*(3.13+j*.38),2.35,-5.57,.22,4.69,j%2?'#9f4434':'#b95842')
        for(let j=0;j<4;j++)cyl(s*(3.06+j*.75),1.36,-5.57,.12,.1,gold)
      }
      counter(4.45,-2.97,2.2)
      for(let i=0;i<4;i++)bottle(3.74+i*.47,1.15,-3.24,hues[i])
      {
        const tray=rich('koban-tray')
        tray.position.set(4.0,1.146,-92.72)
        tray.scale.setScalar(1.5)
        tray.name='koban-tray'
        k.root.add(tray)
      }
      for(const [x,z] of [[-3.16,-2.84],[3.23,1.31],[-3.89,2.12]]){
        roundTable(x,z,.93)
        for(const s of [-1,1]){
          bench(x+s*1.43,z,-s*half,red)
          const a=x+s*.56
          cyl(a,.841,z,.112,.031,paper)
          cyl(a,.968,z,.019,.235,paper)
          cyl(a,1.17,z,.056,.211,s>0?'#c36936':'#a33237',10,.155)
        }
        cyl(x,1.02,z,.068,.42,paper)
        ball(x,1.283,z,.053,.106,.053,'!#ffbd36')
        k.glow(x,1.281,z,.77,0xffba35,.68)
      }
      break
    }
    case '月見堂':{
      // Moon dumplings on a wooden stand and a wrapping station.
      drum(0,2.23,-5.74,1.16,.091,'!#ffda82')
      k.glow(0,2.2,-5.6,4.6,0xff9237,.48)
      for(const x of [-4,4])side(packageBox,3,4,x)
      counter(0,-2.53,3.15)
      box(0,1.306,-2.56,.82,.313,.71,oak)
      box(0,1.494,-2.56,1.42,.104,1.12,paper)
      for(let h=0;h<4;h++)for(let i=0;i<4-h;i++)for(let j=0;j<4-h;j++)
        ball((i-1.5+h*.5)*.258,1.67+h*.206,-2.54+(j-1.5+h*.5)*.258,.132,.13,.133,paper,1)
      tag('月見だんご',0,.643,-1.98,1.88,.39)
      caseOf(-3.88,-.14,3.91,sweets)
      desk(3.61,.77,3.15,1.28)
      for(let j=-2;j<3;j++)packageBox(3.61+j*.56,.76,.69,j%2?red:jade)
      bench(3.57,2.04,Math.PI,trim)
      break
    }
    case '夕月堂':{
      // Griddle and batter station for dorayaki.
      counter(-2.71,-2.03,4.96)
      side(packageBox,4,5,3.72)
      tag('焼きたて　どら焼き',-2.78,2.62,-5.77,3.84,.62,trim)
      box(-2.85,1.21,-2.03,2.76,.11,.946,black)
      for(let i=0;i<12;i++)cyl(-3.92+i%6*.424,1.294,-2.26+Math.floor(i/6)*.43,.187,.05,i%3?'#be6a29':gold,14)
      steam(-3.18,1.37,-2.1)
      cyl(-.974,1.32,-2.08,.227,.36,'#948781',14,.36)
      beam([-.99,1.39,-2.06],[-.76,1.92,-2.14],.041,oak)
      caseOf(3.62,-1.65,3.76,(x,y,z)=>{
        for(let i=0;i<3;i++)cyl(x,y+.044+i*.068,z,i===1?.142:.18,.076,i===1?'#551f2c':'#cf8138',14)
      })
      for(const x of [-3.86,3.86]){
        desk(x,1.62,2.53,.97,.716);teapot(x,.72,1.58)
        for(const s of [-1,1]){bench(x+s*.63,2.87,Math.PI,red);cup(x+s*.64,.72,1.61)}
      }
      break
    }
    case '理髪店':{
      tag('カット　・　シェービング',0,2.37,-5.76,3.19,.47)
      for(const x of [-3.33,3.33]){
        counter(x,-4.61,3.77)
        box(x,2.17,-5.51,2.31,2.32,.11,gold)
        box(x,2.17,-5.43,2.13,2.21,.06,'!#cae3eb')
        for(const a of [-1,1])for(let j=0;j<5;j++)ball(x+a*1.134,1.45+j*.37,-5.33,.076,.076,.071,'!#ffffd7')
        for(let j=0;j<3;j++)bottle(x-.58+j*.52,1.15,-4.54,hues[j])
        bench(x,-2.9,Math.PI,red,'理容椅子')
      }
      sofa(p,-3.67,2.42,Math.PI,'#315568')
      for(let j=0;j<20;j++)cyl(4.36,.15+j*.12,1.66,.24,.124,[red,paper,'#275981',paper][j%4],14)
      block(4.36,1.66,.51,.51,2.6)
      break
    }
    case '古書店':{
      for(const x of [-4,0,4])side('books',4,12,x)
      for(const x of [-4.78,-2.23,4.89])shelf(x,-.69,6.03,4,18,'books',half)
      desk(2.49,1.83,1.74,2.48)
      for(let j=0;j<7;j++)box(2.59,.82+j*.086,1.28,.73,.084,.45,hues[j],j*.14)
      bench(2.57,3.63,Math.PI)
      break
    }
    case '青果店':{
      for(let a=0;a<6;a++){
        const x=a%2?3.61:-3.61,z=-3.87+3.14*Math.floor(a/2)
        desk(x,z,3.73,1.88,.61)
        for(let s of [-1,1]){
          box(x+s*1.81,.75,z,.135,.31,1.94,oak)
          box(x,.75,z+s*.93,3.7,.31,.093,oak)
        }
        for(let j=0;j<32;j++){
          const u=x-1.44+(j%8)*.41,v=z-.61+.39*Math.floor(j/8)
          ball(u,.878,v,.198,a===3?.22:.18,.18,['#af362e','#fb9818','#9dc346','#437832','#d26f26','#973954'][a],1)
          ball(u+.044,1.049,v,.067,.032,.042,jade)
        }
        tag(['りんご','みかん','梨','キャベツ','柿','ぶどう'][a],x,.69,z+1,1.32,.34)
      }
      bench(4.94,4.2,Math.PI)
      break
    }
    case '日用品店':{
      const item=(x,y,z,c,i,j)=>j%2?packageBox(x,y,z,c):bottle(x,y,z,c)
      for(const x of [-4,0,4])side(item,4,6,x)
      for(let i=0;i<3;i++){
        const z=-2.5+i*2.57
        shelf(-3.5,z,4.26,3,7,item)
        tag(['台所','洗濯','タオル'][i],-3.5,3.61,z,1.6,.46)
      }
      counter(3.6,.15,3.3)
      tag('お会計',3.6,.63,.698,1.21,.45)
      bench(4.17,2.57,Math.PI)
      break
    }
    case '白波':{
      art('海',6.84,2.73)
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          const x=s*(2.36+.89*j)
          ball(x,1.58,-3.88,.421,1.63,.173,hues[j+1],2)
          box(x,1.54,-3.705,.083,2.11,.032,paper)
        }
        block(s*3.69,-3.88,3.74,.38,3.21)
        sofa(p,4.69*s,1.23,-s*half,'#3f8a9d')
        k.add(new T.TorusGeometry(.639,.157,7,24),red,4.6*s,2.25,-5.66,1,1,1)
      }
      break
    }
    case '珈琲豆':{
      counter(2.55,-2.34,4.98)
      side(packageBox,4,5,3.58)
      for(const x of [-4.62,-2.57]){
        box(x,.46,-2.83,1.51,.92,1.69,black)
        drum(x,1.57,-2.79,.734,1.62,'#bd7844')
        drum(x,1.57,-1.952,.537,.082,gold)
        drum(x,1.57,-1.902,.423,.059,black)
        cyl(x,2.54,-2.85,.192,.631,gold,12,.68)
        block(x,-2.83,1.53,1.68,2.93)
      }
      desk(-3.54,1.36,3.94,1.34,.76)
      for(let j=0;j<4;j++){
        const x=-4.92+.91*j
        cyl(x,1.03,1.36,.29,.57,'#d6b686',10,.37)
        for(let i=0;i<19;i++)ball(x+.066*Math.sqrt(i)*Math.sin(i*2.4),1.36,1.36+.06*Math.sqrt(i)*Math.cos(i*2.4),.073,.038,.048,'#59311c')
        cup(.72+j*1.11,1.15,-2.26)
        bench(.72+j*1.11,-1,Math.PI,trim,'スツール',.74)
      }
      break
    }
    case 'カステラ':{
      for(const x of [-3.95,3.95]){
        box(x,1.38,-5.14,3.29,2.76,1.37,black)
        block(x,-5.14,3.32,1.39,2.76)
        for(let j=0;j<3;j++){
          box(x,.57+j*.81,-4.42,2.84,.59,.084,'!#ffad4d')
          box(x,1.02+j*.81,-4.31,2.64,.074,.16,gold)
        }
      }
      tag('焼きたて',0,2.61,-5.72,2.36,.46)
      caseOf(-3.19,-1.42,4.71,(x,y,z)=>{
        for(let j=-1;j<=1;j++){
          box(x+j*.198,y+.143,z,.18,.282,.39,'#ffc954')
          box(x+j*.198,y+.292,z,.18,.036,.395,'#974522')
        }
      })
      counter(3.23,-1.63,3.89)
      for(let j=0;j<5;j++)packageBox(1.94+j*.68,1.16,-1.57,paper)
      sofa(p,-3.14,2.86,Math.PI,'#994428')
      break
    }
    case '和菓子':{
      for(const x of [-4,0,4])side(packageBox,3,5,x)
      for(const x of [-3.61,3.61]){
        caseOf(x,-2.52,4.18,sweets)
        caseOf(x,.28,4.18,(u,y,z,c,i)=>{
          cyl(u,y+.032,z,.22,.06,black,14)
          for(let j=0;j<6;j++)ball(u+.099*Math.cos(j*1.047),y+.117,z+.099*Math.sin(j*1.047),.071,.066,.072,i%2?'#ef9da3':paper,1)
          ball(u,y+.15,z,.048,.054,.048,gold)
        })
        bench(x,2.4,Math.PI,red,'ベンチ')
      }
      break
    }
    case '風見亭':{
      tag('本日の定食　焼き魚とごはん',0,2.72,-5.81,4.41,.62)
      for(const s of [-1,1]){
        mats(s*3.68,0,4.48,9.14)
        for(const z of [-2.36,2.08]){
          desk(s*3.72,z,2.84,1.27,.49)
          for(const j of [-1,1]){
            const x=s*3.72+j*.64
            box(x,.516,z,1.14,.061,.894,red)
            cyl(x-.21,.641,z,.15,.192,paper,12,.21)
            box(x+.26,.59,z,.427,.06,.664,black)
            ball(x+.26,.68,z,.124,.059,.27,'#cf864e',1)
            bench(s*3.72,z+j*1.26,j>0?Math.PI:0,jade,'座布団',.18)
          }
        }
      }
      break
    }
    default:return false
  }
  return true
}
