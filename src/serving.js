// Same small canvas and hand anchor as the AA character. No per-dish textures.
// Glasses of the bars: outline, inside from the bottom to the surface of a full glass, colours
// from the bottom up.
const bar={
  beer:['M-12 -21H10L9 15H-11Z',14,-13,['#e58d10','#ffc23c']],highball:['M-9 -26H9L8 15H-8Z',14,-21,['#dd9a35','#f6ca76']],
  mojito:['M-10 -23H10L9 15H-9Z',14,-18,['#bfe39b','#e4f5d2']],sunrise:['M-9 -27H9Q8 0 4 10L7 16H-7L-4 10Q-8 0 -9 -27Z',9,-21,['#cf1030','#f2541f','#ffa42a','#ffb43c']],
  umeshu:['M-12 -9H12L10 14H-10Z',13,-3,['#dd9c26','#f3ca62']],oldfash:['M-12 -9H12L10 14H-10Z',11,-3,['#8e3c10','#d17a2c']],
  martini:['M-17 -21H17L1.5 -3V13H8V16H-8V13H-1.5V-3Z',-3,-18,['#dfe8cf','#f6f9ec']],margarita:['M-16 -20Q-15 -9 -6 -8Q-5 -2 -1.5 -1V13H8V16H-8V13H-1.5V-1Q5 -2 6 -8Q15 -9 16 -20Z',-1,-17,['#c3dc6e','#e4f0ac']],
  secret:['M-15 -18Q-14 -5 -1.5 -4V13H8V16H-8V13H1.5V-4Q14 -5 15 -18Z',-4,-15,['#5a2fd6','#b23fd8','#ff74b4']],water:['M-9 -14H9L8 14H-8Z',13,-9,['#cfe8f4','#ecf8fd']],
  mule:['M-12 -11H12V14H-12Z',0,0,null,'#d5773f'],sake:['M-9 -5H9L5 9H-5Z',0,0,null,'#f7f2e6'],
}
import { bowlOf, drawBowl } from './gyudon.js'
import { drawMona, isMona } from './mona-menu.js'
import { drawCinema, isCinema } from './cinema-menu.js'
export const isBarDrink=kind=>Object.hasOwn(bar,kind)
export function drawServing(c,{kind:k,left},x,y,sip){
  c.save()
  c.translate(x,y-5)
  c.rotate(.16*sip)
  const rim='#482e32',milk='#fff8dd',leaf='#539740',gold='#f6ae36',red='#ec4842'
  function shape(d,col,w=1.8){
    const path=new Path2D(d)
    c.fillStyle=col;c.fill(path)
    c.strokeStyle=rim;c.lineWidth=w
    if(w)c.stroke(path)
  }
  function oval(x,y,r,h,col,w=1.4){
    c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2)
    c.fillStyle=col;c.fill()
    c.strokeStyle=rim;c.lineWidth=w
    if(w)c.stroke()
  }
  const glass={blue:'#3792ff',sunset:'#fe6333',lemon:'#ffd437',mint:'#6ce59f',cream:'#40c780',pink:'#ff87a6',ramune:'#46c8eb',milk,parfait:'#49c2e8'}
  const syrup={ice:'#ff7882',icelemon:'#ffd84a',icemelon:'#5fd07a',iceblue:'#4fbdf0',icegrape:'#a77be0'}
  const stick=()=>{c.fillStyle='#d9b878';c.strokeStyle=rim;c.lineWidth=1;c.beginPath();c.rect(-1.6,4,3.2,15);c.fill();c.stroke()}
  if(bowlOf(k))drawBowl(c,k,left,{shape,oval})
  else if(isMona(k))drawMona(c,k,left,{shape,oval})
  else if(isCinema(k))drawCinema(c,k,left,{shape,oval})
  else if(k==='yaki'||k==='yakimi'||k==='koge'){
    // On its skewer in the hand, eaten from the top.
    const dark=k==='koge',skin=dark?'#2a211f':k==='yaki'?'#b8702f':'#dca765',back=dark?'#171211':k==='yaki'?'#7c4220':'#94572a'
    c.strokeStyle=rim;c.lineWidth=4.4;c.lineCap='round';c.beginPath();c.moveTo(0,19);c.lineTo(0,-31);c.stroke()
    c.strokeStyle='#dbb877';c.lineWidth=2;c.stroke()
    if(left){
      c.save();c.beginPath();c.rect(-30,[0,2,-11,-40][left],60,60);c.clip()
      if(k==='yakimi'){
        shape('M-11 -21Q0 -27 11 -20L12 9Q1 15 -11 9Z',skin,2)
        shape('M-11 -21Q0 -27 11 -20L11 -15Q0 -21 -11 -16Z',back,1.4)
        c.strokeStyle=back;c.lineWidth=1.6;c.beginPath();for(const y of [-9,-2,5]){c.moveTo(-8,y);c.quadraticCurveTo(0,y+4,8,y)}c.stroke()
      }else{
        shape('M0 -29Q11 -20 9 -6Q8 4 3 9L8 17Q0 13 -8 17L-3 9Q-9 3 -9 -7Q-9 -20 0 -29Z',skin,2)
        shape('M0 -29Q11 -20 9 -6Q8 4 3 9Q5 -8 0 -29Z',back,0)
        c.fillStyle=milk;c.beginPath();c.arc(-3.4,-19,2.1,0,7);c.fill();c.fillStyle=rim;c.beginPath();c.arc(-3.4,-19,1.1,0,7);c.fill()
        c.strokeStyle=back;c.lineWidth=1.8;c.beginPath();for(const y of [-10,-3,4]){c.moveTo(-6,y);c.lineTo(1,y-3)}c.stroke()
      }
      c.restore()
    }
  }else if(isBarDrink(k)){
    const [d,low,high,colors,solid]=bar[k],path=new Path2D(d),slice=(x,y,r,col,part=2)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*part);c.closePath();c.fillStyle='#fff6cf';c.fill();c.strokeStyle=col;c.lineWidth=2;c.stroke()}
    if(k==='beer'||k==='mule'){c.strokeStyle=rim;c.lineWidth=5.5;c.beginPath();c.ellipse(11,-1,8,8,0,-1.5,1.5);c.stroke();c.strokeStyle=k==='mule'?'#e0ac48':'#d9ecf4';c.lineWidth=2.4;c.stroke()}
    c.fillStyle=solid??'#e0f2fae0';c.fill(path)
    if(colors&&left){
      const top=low+(high-low)*left/3,g=c.createLinearGradient(0,low,0,high)
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
      c.save();c.clip(path);c.fillStyle=g;c.fillRect(-20,top,40,low-top)
      if('highball mojito sunrise water umeshu oldfash'.includes(k)){c.fillStyle='#ffffff9c';for(let i=0;i<left;i++){c.fillRect(-6+i%2*5,top+1+i*8,6,6)}}
      if(k==='beer'){c.fillStyle='#fffaf0';c.fillRect(-20,top-7,40,8)}
      c.restore()
    }
    c.strokeStyle=rim;c.lineWidth=1.8;c.stroke(path)
    if(k==='mule'){c.strokeStyle='#a4532a';c.beginPath();c.moveTo(-11,-6);c.lineTo(11,-6);c.stroke()}
    if(k==='sake'){c.strokeStyle='#2f57b8';c.beginPath();c.moveTo(-8,-1);c.lineTo(8,-1);c.stroke()}
    if(k==='highball')slice(8,-26,6,'#f7cd21');if(k==='mule'||k==='margarita')slice(-10,k==='mule'?-13:-22,5.5,'#3f9a2e');if(k==='sunrise'){slice(8,-28,7,'#f58a1c');oval(-5,-29,3.4,3.4,'#c3122a',1)}
    if(k==='mojito'){oval(-4,-26,4,7,'#4db04a',1);oval(3,-27,4,6,'#2c7d38',1)}
    if(k==='martini'){c.strokeStyle='#8a949c';c.lineWidth=1.4;c.beginPath();c.moveTo(-2,-8);c.lineTo(16,-28);c.stroke();oval(5,-16,4,3.4,'#9aa33a',1)}
    if(k==='oldfash')oval(5,-8,3.4,3.4,'#c3122a',1);if(k==='umeshu'&&left)oval(3,6,4.4,4.2,'#a9a23c',1)
    if(k==='margarita'){c.strokeStyle='#fff';c.lineWidth=2.6;c.beginPath();c.moveTo(-15,-20.5);c.lineTo(4,-20.5);c.stroke()}
  }else if(k==='cloud'||k==='cloudpink'){
    stick()
    const col=k==='cloud'?'#fffdfa':'#ffc4dc'
    if(left){c.translate(0,5-left*2);c.scale(.5+left/6,.5+left/6);for(const [a,b,r] of [[-9,-9,10],[9,-8,10],[0,-19,12],[-8,-19,9],[9,-20,9]])oval(a,b,r,r,col);oval(0,-13,14,12,col,0)}
  }else if(k==='cucumber'||k==='banana'){
    stick()
    if(left){
      const h=left*11,col=k==='banana'?'#5b3018':'#4f9a35'
      shape('M-6 6Q-8 '+(-h/2)+' -4 '+(4-h)+'Q0 '+(-h)+' 4 '+(4-h)+'Q8 '+(-h/2)+' 6 6Z',col)
      if(k==='banana'){shape('M-6 6L-6 1H6V6Z','#f6e39a',1.2);for(let i=0;i<left*3;i++){c.fillStyle=['#ff6fa8','#ffe14d','#6fd0ff'][i%3];c.fillRect(-3+i%3*2.4,-1-i*3.2,2,2)}}
      else for(let i=0;i<left*2;i++){c.fillStyle='#a8d67c';c.fillRect(-2+i%2*3,1-i*5,1.6,2.6)}
    }
  }else if(k==='taiyaki'){
    if(left){
      const tail=left===3?'L17 -13L15 -4L18 5L8 -1':''
      shape('M'+(left===1?-4:9)+' -8Q-2 -16 -12 -11Q-21 -4 -12 4Q-2 9 '+(left===1?-4:9)+' 1'+tail.replace('L8 -1','')+'Z','#d39a4c')
      oval(-13,-6,1.6,1.6,rim,0);if(left<3)oval(left===1?-4:9,-3.5,2.5,4.5,'#4a1f22',0)
    }
  }else if(k==='pizza'){
    oval(0,3,24,9,milk)
    // A third of it goes with every bite.
    for(let i=0;i<left*2;i++){
      const a=i*Math.PI/3-.4,b=a+Math.PI/3-.06,at=(t,r)=>(r*20*Math.cos(t)).toFixed(1)+' '+(r*7.2*Math.sin(t)).toFixed(1)
      shape('M0 0L'+at(a,1)+'Q'+at((a+b)/2,1.17)+' '+at(b,1)+'Z','#d9974a',1.2)
      shape('M0 0L'+at(a+.1,.82)+'L'+at(b-.1,.82)+'Z','#d8452c',0)
      oval(11*Math.cos((a+b)/2),4*Math.sin((a+b)/2),3.4,1.7,'#fff6e0',0)
      if(i%2)oval(7*Math.cos(a+.3),2.4*Math.sin(a+.3),2,1.1,leaf,0)
    }
  }else if(k==='potato'){
    shape('M-20 0H20L15 11H-15Z',milk)
    if(left){oval(0,-4,6+left*3,5+left*2,'#d6a24c');shape('M-5 -9L5 -11L7 -5L-3 -3Z','#fff0a0',1)}
  }else if(glass[k]){
    const bottle=['ramune','pink','milk'].includes(k)
    shape(bottle?'M-6 -25H6V-13L11 -8V14H-11V-8L-6 -13Z':'M-14 -19H14L10 14H-10Z','#e0f6ff')
    const h=left*8
    c.fillStyle=glass[k];c.fillRect(-8,12-h,16,h)
    if(bottle)shape('M-7 -26H7V-22H-7Z',gold)
    if(left){
      oval(-4,7-h,1.7,2,milk,0)
      if(k==='parfait'||k==='cream'){
        oval(0,10-h,11,9,milk);oval(4,1-h,4,4,red)
      }else if(!bottle)oval(10,-17,6,6,gold)
    }
  }else if(['tea','latte','coffee'].includes(k)){
    oval(11,0,9,8,milk);oval(12,0,4,4,rim)
    shape('M-15 -10H15Q15 13 6 13H-6Q-15 13 -15 -10Z',k==='tea'?'#428673':milk)
    oval(0,-10,15,5,milk)
    if(left)oval(0,-10,9+left,1+left,k==='tea'?leaf:k==='latte'?'#ca8847':'#593123',0)
  }else if(['udon','tempura','tsukimi','beef','egg','soba','sobaegg'].includes(k)||syrup[k]){
    shape('M-22 -4H22Q18 13 8 14H-8Q-18 13 -22 -4Z',syrup[k]?'#8ecfe3':milk)
    oval(0,-5,22,8,milk)
    if(left){
      oval(0,-5,14+left,2+left,syrup[k]??'#ad5529')
      if(syrup[k]){oval(0,-7,16,5*left,'#f4fbff');oval(0,-7-2.2*left,11,2.6*left,syrup[k],0)}
      else{
        for(let i=0;i<left;i++)oval(-10+i*8,-6,5,3,k==='beef'?'#733515':milk,0)
        if(k==='egg'||k==='tsukimi'||k==='sobaegg')oval(6,-9,6,5,gold)
        else if(k==='tempura')shape('M-2 -8L15 -22L19 -16L6 -5Z',gold)
        else oval(6,-9,7,4,k==='udon'?gold:leaf)
      }
    }
  }else if(['apple','orange','dora','chestnut','pudding','sakura','mochi'].includes(k)){
    if(left){
      c.scale(.52+.16*left,.52+.16*left)
      const col={apple:red,orange:gold,mochi:milk,sakura:'#ffa0ac',pudding:gold,dora:'#d48b42',chestnut:'#eea450'}[k]
      oval(0,1,16,14,col,2)
      if(k==='apple'||k==='orange')oval(4,-13,7,3,leaf)
      else if(k==='mochi')oval(1,-10,6,7,red)
      else oval(0,k==='pudding'?-11:1,16,4,k==='sakura'?leaf:'#863720')
    }
  }else{
    shape('M-25 0H25L18 11H-18Z',milk)
    if(k==='tako'||k==='negi'){
      for(let j=0;j<Math.ceil(left*8/3);j++){
        const a=-15+(j%4)*10,b=j<4?-9:-2
        oval(a,b,6,6,'#df852b')
        oval(a,b-2,5,2,k==='negi'?leaf:'#622821',0)
        oval(a-1,b-3,2,1,milk,0)
      }
    }else for(let i=0;i<left;i++){
      const a=(i-1)*12
      const colors={dango:['#79b654',milk,'#ffabb5'][i],moon:milk,mitarashi:'#cd7831',beans:leaf,steak:'#8a4321',salmon:'#ff8067',rice:milk}
      if(colors[k]){
        oval(a,-5,7,8,colors[k])
        if(k==='rice'){c.fillStyle=rim;c.fillRect(a-3,-6,6,7)}
      }else{
        const col={choco:'#874028',matcha:'#8aa335',toast:'#c07b35'}[k]||gold
        shape('M'+(a-6)+' 0v-13h12V0Z',col)
        oval(a,-14,6,3,k==='berry'||k==='shrimp'?red:k==='tart'?gold:milk)
      }
    }
  }
  c.restore()
}
