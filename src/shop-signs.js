import { canvas, flat } from './art.js'

// The same enamel plaque hangs over the street and behind the counter.
export const shops = {
  理髪店:['1f4759','fff3d2','✂\ufe0e','d4e1d3','2a606f'],
  白波:['1e5778','eaffff','anchor','ace0d9','2a6d91'],
  古書店:['573627','f8e9c3','本','a68658','52644a'],
  青果店:['306d44','fffcc6','葉','edcf98','5b7335'],
  日用品店:['145573','fff5d1','日','cee0dd','2e7693'],
  珈琲豆:['502b1c','ffeabc','豆','c58d62','704032'],
  カステラ:['9a3e20','fff2ad','菓','e7ba73','a9562b'],
  和菓子:['873553','ffe6bb','菓','e1b9aa','9e4352'],
  風見亭:['272f44','fff1bc','bowl','bd9874','536438'],
  '喫茶☆銀河':['15224b','fff5dd','☾✦','222347','416195'],
  宵待:['481b50','ffde87','sun','945969','5b2938'],
  交番:['fffbea','105287','shield','e5dbc2','355a7c'],
  めがね:['fff9e5','342232','glasses','bf9269','9b4b31'],
  洋食ハトヤ:['bd3532','ffffff','bird','db8d5a','bc3536'],
  レコード:['1f1b2b','ffda49','disc','844f3a','16645d'],
  レモンソーダ:['fff4b4','09869c','slice','ba7950','189a9e'],
  月見堂:['854830','fff2bb','rabbit','a45437','973d39'],
  開発局:['114979','ffffff','⚙\ufe0e ▥','d3dddb','2f6d93'],
  ラムネ:['126b87','e4ffff','bottle','a2dbea','2e809e'],
  海風荘:['123d6c','fff5de','roof','ae7550','235475'],
  時計堂:['bf8544','292336','clock','e0b991','254963'],
  写真館:['67331d','ffe09a','camera','af6a40','396975'],
  うどん:['e8bb7e','3b241c','bowl','884429','14517a'],
  夜ふかし:['162444','d9ecff','☾ ⋆','112041','22577b'],
  ラヂヲ局:['ba282b','ffffff','mic','342f42','b92328'],
  ミズイロ:['e1fbff','147da3','drop','a8734a','177fa1'],
  天文堂:['182041','f8d491','scope','1b284b','334887'],
  日和湯:['fffaea','b02f20','fuji','e8c8a2','5594ae'],
  茶房:['ecd398','265138','bowl','d8b279','416439'],
  金魚屋:['fff4db','c52b1e','fish','86432c','214b8c'],
  夕月堂:['ffc694','76292d','sun☾','dc7868','7b3340'],
  緑の店:['235e49','ffecab','drop','cedab4','366744'],
  花屋:['326552','ffd6db','flower','a8d4db','6c9162'],
  夕映え:['6d3825','ffca78','sun≈','e19270','c45528'],
  たこ焼き:['c92720','ffea71','octo','96412b','b73422'],
  星空シネマ:['171d44','ffdf70','star','502934','8c1823'],
  港の雑貨店:['154e71','ffffff','anchor','a06744','224974'],
  波音カフェ:['247d95','ffffff','cup','c38258','297da1'],
  浜手ベーカリー:['7a4a26','fff0cc','麦','e0b27a','8a5a34'],
  モザイククレープ:['b8404f','fff4e2','flower','e8a9a2','c4505c'],
  港のジェラート:['f2f6ee','2c7886','drop','bfe0dc','3b8a96'],
  波止場スタンド:['a63d31','fff1d8','cup','d59a78','b5483c'],
}
export const shopKey = name => name==='はなや'?'緑の店':name.replaceAll(' ','')
const enamel = new Map()
export function plaque(name, fallback, ratio = 4) {
  const key=shopKey(name)
  if(!shops[key]) return fallback?.()
  if(enamel.has(key+ratio))return enamel.get(key+ratio)
  const [bg,fg,mark]=shops[key].map((s,i)=>i<2?'#'+s:s)
  const W=Math.round(128*ratio)
  const map=canvas(W,128,c=>{
    function rect(x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
    function dot(x,y,r,col=fg){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
    function line(path,col=fg,w=5){c.lineJoin=c.lineCap='round';c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(path))}
    function glyph(s,x=0,y=0,size=51,col=fg,max=94){
      c.font=(key==='宵待'?'500 ':'900 ')+size+'px "Yu Gothic","Meiryo",sans-serif'
      c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,max)
    }
    rect(0,0,W,128,bg);rect(5,5,W-10,118,fg,15);rect(8,8,W-16,112,bg,13)
    // Emblem and name are centred together, however short the name is.
    const badge=88,gap=12,size=Math.min(84,(W-36-badge-gap)/key.length),wide=size*key.length,left=(W-badge-gap-wide)/2
    glyph(key,left+badge+gap+wide/2,64,size,fg,wide)
    c.translate(left+badge/2,64)
    const gold='#ffbd3c'
    const wave=()=>line('M-37 24q9 -9 18 0t18 0t18 0t18 0')
    switch(mark){
      case 'glasses': for(const x of [-21,21]){dot(x,2,20);dot(x,2,14,bg)}line('M-42 -7h84');break
      case 'fish':dot(9,0,25);dot(18,-6,5,bg);line('M-15 0L-36 -17L-29 0L-36 17Z',fg,9);break
      case 'octo':dot(0,-7,25);for(const x of [-10,10])dot(x,-11,4,bg);for(let x=-21;x<=21;x+=14)line('M'+x+' 10q8 24 -8 15');dot(0,3,6,bg);dot(34,-21,7);break
      case 'shield':rect(-43,-40,86,8,fg);line('M-26 -18L0 -26L26 -18Q26 15 0 31Q-26 15 -26 -18Z');glyph('✦',0,0,33);break
      case 'bottle':rect(-19,-12,31,47,fg,9);rect(-12,-36,17,33,fg,5);rect(-19,1,31,17,bg);for(let j=0;j<3;j++)dot(21+j%2*7,-31+j*16,4+j);break
      case 'camera':rect(-35,-19,68,46,fg,6);rect(-16,-27,28,12,fg);dot(0,3,17,bg);dot(0,3,10);glyph('✦',32,-25,28);break
      case 'flower':for(let i=0;i<3;i++){line('M0 33L'+(i-1)*21+' -9');dot((i-1)*21,i===1?-21:-8,13);dot((i-1)*21,i===1?-21:-8,5,gold)}break
      case 'mic':rect(-10,-35,20,40,fg,10);line('M-21 -14Q-21 30 0 21Q21 23 21 -14M0 19V33M-12 33H12M-30 -28q-12 13 0 25 M30 -28q12 13 0 25');break
      case 'sun':case 'sun≈':case 'sun☾':dot(-4,5,28,gold);rect(-36,7,70,25,bg);line('M-34 9H33');if(mark!=='sun☾')wave();else glyph('☾',24,-17,36);break
      case 'disc':case 'slice':case 'clock':{
        const col=mark==='slice'?gold:fg;dot(0,0,35,col);dot(0,0,31,bg)
        if(mark==='disc'){dot(0,0,24,'#423542');dot(0,0,12);dot(0,0,4,bg)}
        else if(mark==='clock'){line('M-14 -12L0 0L18 -21');line('M51 -7l9 8 14 -15',fg,3)}
        else for(let i=0;i<8;i++){c.rotate(Math.PI/4);line('M0 0V31',gold,4)}
        break
      }
      case 'cup':case 'bowl':line('M-32 -4H25Q21 24 -3 24Q-25 24 -32 -4M-15 28H9')
        if(mark==='cup'){line('M26 0q20 0 0 16');c.translate(0,-44);wave()}else glyph('♨\ufe0e',0,-23,29);break
      case 'bird':dot(-8,6,18);dot(4,-12,10);dot(6,-14,2,bg);line('M11 -12h7M-21 1l-16 -9 14 20M30 29V-23M23 -23V-9H37V-23');break
      case 'rabbit':dot(-9,0,30,gold);dot(11,15,17);for(const x of [6,20])rect(x,-15,7,27,fg,4);dot(17,11,3,bg);break
      case 'scope':line('M-29 6L24 -19',fg,17);line('M-22 33L0 -4L21 33M17 -30L30 -7');glyph('✧',-19,-24,28);break
      case 'anchor':glyph('⚓︎',-7,2,62);for(let i=0;i<5;i++)line('M29 26l'+(i-2)*5+' -16',gold,3);break
      case 'star':glyph('★',0,0,45);for(let x of [-35,35])rect(x-5,-32,10,64,'#ed5955',4);break
      case 'drop':line('M0 -31Q-35 8 0 10Q35 8 0 -31');wave();break
      case 'roof':line('M-34 -6L0 -27L34 -6M-21 -12V6H21V-12');wave();break
      case 'fuji':dot(0,0,36);line('M-26 15L-8 -4H9L26 15',bg);glyph('♨\ufe0e',0,-18,23,bg);break
      default:glyph(mark)
    }
  },false,true)
  const material=flat(0xffffff,{map,fog:false})
  material.userData.fit=r=>{const next=Math.round(r*10)/10;return Math.abs(next/ratio-1)<.06?material:plaque(name,undefined,next)}
  enamel.set(key+ratio,material)
  return material
}
