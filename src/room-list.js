// Stable door numbers, independent of the order in which the street is built.
// Width and depth are also checked by the multiplayer Worker.
import { stays } from './hotel-stay-plan.js'
const plans=[
 ['囲炉裏',12,13,9],['宴会場',90,21,18],['開発局',16,8.6,13.8],
 ['学校 教室',9,13,12],['学校 国際科教室',12,15],['学校 体育館',6,17,18],
 ['学校 パソコンルーム',12,15],['学校 廊下',0,7.84,13],['コンビニ',0,13],
 ['地下街 居酒屋 名無し',9,9,9],['地下街 バー774',11,9,12],['電車',24,11.4,18],
 ['バー',19,13.5,13.5],['BARギコ',41,19,15.75],['BARギコ 下階',58,20.8,18],
 ['ハッカーのアジト',14,8.7,13.6],['秘密のバー',24,15,14],['もなちゃと',6,10,8.75],
 ['屋根裏',6,10,9],['吉野家',26,17,15],['四畳半',9,8,8],['ラヂヲ局',12,13,10],
 ['ラヂオ局 楽屋',15,13.6,12.4],['ラヂヲ局 第1スタジオ',26,13.6,12.4],
 ['ラヂヲ局 第2スタジオ BEAT GIKO',8,12.6,14],['ラヂヲ局 第3スタジオ G-SQUID',18,11.7,15.6],
 ['ラヂヲ局 舞台裏',0,6,13.5],['忘れられた開発局',8,8.4,10.4],['地下街',3,12,18],
 ['ゲームセンター',16,14,12],['カラオケボックス',9,10.4,8.8],['屋根の上',7,14,14],
 ['ゲームコーナー',32,14,16],['銀行',12],['アジトの地下室',2,8.4,7.6],
 // The five rooms of the picture house, behind its lobby (src/cinema-plan.js).
 ['星空シネマ 1番 星の劇場',36,14,15],['星空シネマ 2番 オービット',60,18,20],['星空シネマ 3番 ソファシアター',18,10,9],
 ['星空シネマ 4番 名画座 ゆうなぎ',30,9,13],['星空シネマ 5番 黒猫館',22,11,12],
 // The bowling alley at the west end of the south street (src/bowling-plan.js).
 ['しおさいボウル',28,14,33],
 // Lobby, restaurant and lounge of the hotel on the southern headland (src/hotel-ground-plan.js).
 ['ギコシーサイドホテル 1階',73,40,18.8],
 // Its guest rooms (src/hotel-stay-plan.js), reached by the lifts.
 ...stays.map(s=>[s.name,s.seats.length,...s.size]),
]
export const cinemaFirst=35,cinemaRooms=5,bowlingRoom=40,hotelRoom=41
export const isStay=i=>i>hotelRoom&&i<=hotelRoom+stays.length
export const isCinema=i=>i>=cinemaFirst&&i<cinemaFirst+cinemaRooms
export const rooms=plans.map(([name,count,w=13,d=12],i)=>({name,count,w,d,i,id:'door'+(60+i)}))
// Where the list of rooms says nothing.
export const unlisted=new Set([34])
export const boundsFor=id=>rooms.find(v=>v.id===id)
export const subway={x:-25.28,z:12.99,yaw:0,name:'地下街'}
export const neighbors={
  7:[3,4,5,6],3:[7],4:[7],5:[7],6:[7],9:[28],10:[28],28:[9,10,11],11:[28],
  13:[14],14:[13,16],16:[14],21:[23,24,25,22],22:[26,21],23:[21],24:[21,26],25:[21,26],26:[24,25,22],
  15:[34],34:[15],2:[27],27:[2],17:[18],18:[17,31],31:[0,18],0:[31],29:[32],32:[29],
}

// Every room belongs to a physical doorway, independent of the entry method.
export const wings={開発局:2,ラヂヲ局:21}
const frontDoors=[0,1,2,7,7,5,7,7,8,28,28,28,12,13,13,15,13,17,17,19,20,21,21,21,21,21,21,2,28,29,30,0,29,33,15]
export function streetExit(index,doors){
  if(isCinema(index))return doors.find(d=>d.name==='星空シネマ')
  const entry=isStay(index)?hotelRoom:index===bowlingRoom||index===hotelRoom?index:frontDoors[index]
  if(entry==null)return
  if(entry===28)return subway
  return doors.find(d=>d.index===entry||wings[d.name]===entry)
}
