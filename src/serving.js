// Same small canvas and hand anchor as the AA character. No per-dish textures.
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
  if(k==='cloud'||k==='cloudpink'){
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
