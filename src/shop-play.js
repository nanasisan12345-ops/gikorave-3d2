import { tray } from './money.js'
import {menus,cellar,water,bite,serve,finished,servedIn} from './orders.js'
import {drawServing} from './serving.js'
import {compose,extras,sizes,words} from './gyudon.js'
import {monaDrinks,monaCakes} from './mona-menu.js'
import {wings} from './room-list.js'
import {helpShop} from './shop-help.js'
import {radioTracks} from './catalog.js'

export const activities={
  理髪店:'鏡で身支度',白波:'ボードを彩る',古書店:'立ち読み',日用品店:'タオルを染める',
  交番:'道を聞く',めがね:'視力ゲーム',レコード:'試聴する',ラヂヲ局:'スタジオ棟へ',
  時計堂:'ぜんまいを巻く',写真館:'記念撮影',天文堂:'星座を探す',金魚屋:'えさをあげる',
  緑の店:'鉢を育てる',花屋:'花束を作る',星見座:'上映する',港の雑貨店:'絵はがきを作る',
}
const $=id=>document.getElementById(id)
const picture=parts=>'<svg viewBox="0 0 240 130" aria-hidden="true">'+parts+'</svg>'
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const colors=['#fb7f77','#ffe483','#70cbb9','#b99cfa']
const book=[
 '灯台守のポケットには、小さな貝が一つ。耳に当てると、夜の港の音がします。',
 '波の間に、ときどきピアノの音。今夜は一つ、音が足りません。',
 '灯台守は口笛で、最後の音を吹きました。海の向こうで誰かが手を振りました。',
]
function bloom(x,y,c){
  let path=''
  for(let i=0;i<7;i++)path+=circle(x+10*Math.cos(i*.898),y+10*Math.sin(i*.898),7,c)
  return path+circle(x,y,6,'#91402f')
}
function flowers(chosen){
  return picture(chosen.map((c,i)=>{
    const x=120+(i-1)*33,y=i===1?23:41
    return '<path d="M120 108L'+x+' '+y+'" stroke="#7ab965" stroke-width="5"/>'+bloom(x,y,c)
  }).join('')+'<path d="M76 55L119 121L164 55L120 73Z" fill="#ffe6c2"/><path d="M98 97L142 87V97L98 87Z" fill="#ff706d"/>')
}

export function shopPlay(p,panel,modal,toast,clock,closet,volume,visitRoom,lost,helping={left:()=>0,paid:()=>''},bar=null){
  const button=$('shopPlay')
  let shop='',preview
  modal.addEventListener('close',()=>{preview?.pause();preview=null})
  // Only game-owned text is used as markup. Track labels go through textContent.
  function choose(title,body,labels,run){
    panel(title,'<div id="shopStage">'+body+'</div><div class="roomGrid">'+
      labels.map(()=>'<button data-choice></button>').join('')+'</div>')
    $('contents').querySelectorAll('[data-choice]').forEach((el,i)=>{
      el.textContent=labels[i]
      el.onclick=()=>run(i)
    })
  }
  function order(name,i){
    if(p.meal)return toast('手に持っているものを先にどうぞ')
    serve(p,menus[name][i])
    if(name==='レモンソーダ')p.meal.takeaway=true
    p.gesture=null
    toast(p.meal.name+'、お待たせしました！',true)
  }
  /* ------- at the counter of a bar */
  function pour(item){
    modal.close()
    bar.make(item,near=>{
      serve(p,item)
      Object.assign(p.meal,{poured:item[1],strength:Number(item[3])||0,table:near})
      p.gesture=null
      toast(item[0]+'、お待たせしました！',true)
    })
  }
  function refuse(){
    panel('きょうはこのへんで','<p>'+bar.keeper()+'「だいぶ飲んでますね。次はお水にしておきましょう」</p><div class="roomGrid"></div>')
    const row=$('contents').querySelector('.roomGrid')
    for(const [label,run] of [['お水をもらう',()=>pour(water)],['やめておく',()=>modal.close()]]){
      const b=document.createElement('button')
      b.textContent=label
      b.onclick=run
      row.append(b)
    }
  }
  function barMenu(name){
    panel(name+' のメニュー','<h3>お酒</h3><div id="barList"></div><small id="barNote">お酒は二十歳になってから。</small><h3>お酒のほか</h3><div class="roomGrid" id="softList"></div>')
    for(const item of [...cellar[name],water]){
      const [label,kind,about,strength]=item,b=document.createElement('button'),art=document.createElement('canvas'),text=document.createElement('span'),note=document.createElement('small'),mark=document.createElement('em')
      art.width=88;art.height=104
      const c=art.getContext('2d')
      c.setTransform(1.72,0,0,1.72,42,63)
      drawServing(c,{kind,left:3},0,0,0)
      text.textContent=label
      note.textContent=strength?about:'酔いざましに'
      if(strength){mark.textContent='●'.repeat(strength)+'○'.repeat(3-strength);mark.setAttribute('aria-label','強さ '+strength)}
      text.append(note)
      b.append(art,text,mark)
      b.onclick=()=>strength&&bar.enough()?refuse():pour(item)
      $('barList').append(b)
    }
    menus[name].forEach((item,i)=>{
      const b=document.createElement('button')
      b.textContent=item[0]
      b.onclick=()=>{modal.close();order(name,i)}
      $('softList').append(b)
    })
  }
  // 吉野家: the bowl is put together, and one sees what will be said.
  const wish={size:0,more:0,egg:0}
  function bowlMenu(){
    panel('吉野家 のメニュー','<div id="bowl"><canvas width="360" height="250"></canvas><p></p><div id="bowlWish"></div><button class="primary" id="bowlOrder"></button></div>')
    const rows=[['大きさ','size',sizes],['具とつゆ','more',extras],['ギョク（生玉子）','egg',['なし','あり']]]
    const draw=()=>{
      const c=document.querySelector('#bowl canvas').getContext('2d')
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,360,250);c.setTransform(4.9,0,0,4.9,180,166)
      drawServing(c,{kind:compose(wish)[1],left:3},0,0,0)
      document.querySelector('#bowl p').textContent='「'+words(wish).join('、')+(words(wish).length>1?'」':'で」')
      $('bowlOrder').textContent=compose(wish)[0]+' をたのむ'
      $('bowlWish').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(wish[b.dataset.k]===+b.dataset.v)))
    }
    for(const [label,k,list] of rows){
      const row=document.createElement('div'),head=document.createElement('b')
      head.textContent=label
      row.append(head)
      list.forEach((text,v)=>{
        const b=document.createElement('button')
        b.textContent=text
        Object.assign(b.dataset,{k,v})
        b.onclick=()=>{wish[k]=v;draw()}
        row.append(b)
      })
      $('bowlWish').append(row)
    }
    $('bowlOrder').onclick=()=>{
      modal.close()
      serve(p,compose(wish))
      p.gesture=null
      toast(p.meal.name+'、お待たせしました！',true)
    }
    draw()
  }
  // もなちゃと: everything is shown as it comes to the hand.
  function monaCard(){
    panel('もなちゃと のカウンター','<div id="mona"><h3>ドリンク</h3><div></div><h3>ケーキ</h3><div></div></div><small>注文したら、席に座ってゆっくりどうぞ。</small>')
    const rows=document.querySelectorAll('#mona div')
    ;[monaDrinks,monaCakes].forEach((list,r)=>list.forEach(item=>{
      const b=document.createElement('button'),art=document.createElement('canvas'),label=document.createElement('b'),about=document.createElement('small')
      art.width=160;art.height=150
      const c=art.getContext('2d')
      c.setTransform(2.4,0,0,2.4,80,r?104:102)
      drawServing(c,{kind:item[1],left:3},0,0,0)
      label.textContent=item[0]
      about.textContent=item[2]
      b.append(art,label,about)
      b.onclick=()=>{modal.close();serve(p,item);p.gesture=null;toast(item[0]+'、お待たせしました！',true)}
      rows[r].append(b)
    }))
  }
  function menu(name){
    if(p.meal)return toast('手に持っているものを先にどうぞ')
    if(bar?.busy())return
    if(bar&&cellar[name])barMenu(name)
    else if(name==='吉野家')bowlMenu()
    else if(name==='もなちゃと')monaCard()
    else choose(name+' のメニュー','お好きな一品をどうぞ。<br>注文後は、手元のボタンでひと口ずつ。',menus[name].map(item=>item[0]),i=>{
      modal.close()
      order(name,i)
    })
    const help=document.createElement('button'),rest=helping.left()
    help.id='helpShop'
    help.className='streetChoice'
    help.textContent='お店を手伝う'
    const note=document.createElement('small')
    note.textContent=rest?'注文をおぼえて渡す仕事。ポイがもらえるのは、きょうあと'+rest+'回':'きょうの分のポイは、もうもらいました'
    help.append(note)
    help.onclick=()=>helpShop({name,items:menus[name],panel,modal,paid:helping.paid})
    $('contents').append(help)
    if(name==='夕映え'&&helping.plates?.()){
      const quiet=document.createElement('button')
      quiet.className='streetChoice quiet'
      quiet.textContent='……これ、見てもらえますか'
      quiet.onclick=()=>{
        const poi=helping.sell()
        if(!poi)return
        panel('夕映え','<p>店員は何も言わず、小判を木の盆に並べた。</p><p>パチ、パチ、とそろばんの音がする。</p><p>すこし厚みのある封筒が、すっと差し出された。</p><p class="envelope">'+poi.toLocaleString('ja-JP')+'<small>ポイ</small></p>'+tray(poi))
      }
      $('contents').append(quiet)
    }
  }
  function play(){
    const title=activities[shop]
    if(p.meal){
      if(p.action==='dance'||p.seat?.slot.recline)return toast('踊りや寝そべりを終えてからどうぞ')
      if(bite(p,clock())){
        if(p.meal.poured)bar.sip(p.meal)
        button.disabled=true
        p.gesture=null
      }
      return
    }
    if(menus[shop])return menu(shop)
    switch(shop){
      case '理髪店':return closet()
      case '写真館':return $('photo').click()
      case '交番':{
        if(!lost?.carrying)return $('rooms').click()
        panel('落とし物','<p>巡「落とし物ですね。いま調べます」</p>')
        return lost.handIn().then(thanks=>!thanks?panel('落とし物','<p>巡「いま街と連絡がつかなくて。すみませんが、あとでもう一度来てください」</p>'):panel('落とし物',thanks.rich?'<p>巡「ああ、これは……！ 持ち主の方が、ちょうどいらしてます」</p><p>身なりのいい人が深々と頭を下げて、ぶ厚い封筒を手渡してくれた。</p><p><b>'+thanks.poi+'ポイ</b> もらった！</p>'+tray(thanks.poi)
          :'<p>巡「届けてくれてありがとう。持ち主の方からお礼です」</p><p><b>'+thanks.poi+'ポイ</b> もらった。</p>'+tray(thanks.poi)))
      }
      case 'ラヂヲ局':return visitRoom(wings[shop])
      case '時計堂':
        if(p.woundAt==null){
          p.woundAt=clock()
          return toast('カチッ。奥の柱時計が動き始めた！',true)
        }
        p.woundAt=null
        return toast('振り子を止めた')
      case '金魚屋':{
        const kinds=['和金','琉金','出目金','らんちゅう','更紗和金']
        return choose(title,'えさをあげる水槽を選んでね',kinds,i=>{
          modal.close()
          p.tank=i;p.feedAt=clock()
          toast(kinds[i]+'が水面に集まってきた！',true)
        })
      }
      case '古書店':{
        const page=i=>choose('『向こう岸のワルツ』　'+(i+1)+' / 3',book[i],
          [i?'前の頁':'本を閉じる',i===2?'本を返す':'次の頁'],j=>{
            const at=i+(j?1:-1)
            if(at<0||at>2)modal.close()
            else page(at)
          })
        return page(0)
      }
      case 'めがね':{
        const opts=['右','下','左','上']
        function round(n){
          const at=Math.floor(Math.random()*4)
          choose(title,'輪の切れ目はどっち？'+picture('<g transform="translate(120 68) rotate('+at*90+') scale('+(1-n*.31)+')"><path d="M28 10A30 30 0 1 1 28 -10" stroke="white" stroke-width="10" fill="none"/></g>'),opts,i=>{
            if(i!==at||n===2){modal.close();toast(i===at?'全問正解！':'惜しい！ 切れ目は'+opts[at])}
            else round(n+1)
          })
        }
        return round(0)
      }
      case 'レコード':{
        const choices=radioTracks.slice(0,4)
        choose('試聴台','自分だけに聞こえます。',choices.map(t=>t.label),i=>{
          preview?.pause()
          preview=new Audio(choices[i].src)
          preview.volume=volume()
          preview.controls=true
          $('shopStage').replaceChildren(choices[i].label,preview)
          preview.play().catch(()=>{})
        })
        return
      }
      case '緑の店':{
        const grow=n=>choose(title,picture('<path d="M120 90v-'+n*19+'" stroke="#7db365" stroke-width="6"/>'+
          [1,2,3].slice(0,n).map(i=>circle(120+(i%2?9:-9),92-i*16,10,'#60b874')).join('')+
          (n===3?bloom(120,27,colors[1]):'')+'<path d="M87 83h66l-9 37H96Z" fill="#c66c47"/>')+
          ['土の中に種がひとつ','芽が出た！','つぼみがついた','花が咲いた！'][n],[['水をやる','日に当てる','霧を吹く','飾る'][n]],()=>{
            if(n<3)grow(n+1)
            else {modal.close();p.gesture={id:'clap',start:clock()}}
          })
        return grow(0)
      }
      case '花屋':{
        const bunch=[]
        function arrange(){
          choose(title,flowers(bunch)+(bunch.length===3?'できあがり！':'好きな色を３本選んでね'),
            bunch.length===3?['作り直す','包む']:['紅','黄','ミント','紫'],i=>{
              if(bunch.length===3){
                if(i){modal.close();toast('花束をリボンで包みました');return}
                bunch.length=0
              }else bunch.push(colors[i])
              arrange()
            })
        }
        return arrange()
      }
      case '天文堂':case '星見座':{
        const theater=shop==='星見座'
        const skies=theater?['港の夕焼け','月夜の灯台']:['北斗七星','カシオペヤ座']
        const show=i=>{
          const points=i?[[33,41],[75,83],[116,37],[160,77],[201,29]]:[[26,29],[61,40],[86,65],[123,59],[135,98],[188,91],[199,48],[123,59]]
          const scene=theater?'<rect width="240" height="130" fill="'+(i?'#253558':'#cc7368')+'"/>'+circle(68,61,28,'#ffedaf')+
            '<rect y="84" width="240" height="46" fill="#326584"/><path d="M181 33L40 14V48Z" fill="#fff9af" opacity=".5"><animate attributeName="opacity" values=".1;.8;.1" dur="3s" repeatCount="indefinite"/></path><path d="M166 94L174 31H188L196 94Z" fill="white"/><path d="M166 28L181 14L196 28Z" fill="#bb4248"/>':
            '<polyline points="'+points.join(' ')+'" stroke="#6d94c6" fill="none"/>'+points.map(([x,y])=>circle(x,y,4,'#fff9ad')).join('')
          choose(skies[i],picture(scene),skies,show)
        }
        return show(0)
      }
      default:{
        const board=shop==='白波',card=shop==='港の雑貨店'
        const paint=i=>{
          const pattern=board?'<ellipse cx="120" cy="65" rx="30" ry="62" fill="'+colors[i]+'"/><path d="M120 4v122M93 83l54 -24" stroke="#fff9dc" stroke-width="6"/>':
            '<rect x="38" y="10" width="164" height="110" rx="8" fill="'+colors[i]+'"/>'+
            (card?circle(75,47,18,'#fff7bf')+'<path d="M145 73V25L184 73Z" fill="white"/><path d="M130 78H192L182 90H140Z" fill="#214458"/><text x="61" y="109" fill="#142345" font-size="15">GIKO SEASIDE</text>':'<path d="M51 13v104M189 13v104" stroke="white" stroke-width="9"/>')
          choose(title,picture(pattern),['珊瑚','砂浜','青磁','藤色'],paint)
        }
        return paint(0)
      }
    }
  }
  button.onclick=play
  return {
    order,menu,
    reset(){bar?.clear();p.meal=null;p.woundAt=null;p.feedAt=undefined;shop='';button.hidden=true},
    update(name,annex){
      shop=annex&&wings[name]!=null?'':name
      if(p.meal){
        if(p.swim||p.ticket||p.activity||(!p.meal.takeaway&&!shop&&!servedIn(p.room)))p.meal=null
        else if(finished(p,clock())){
          if(!p.meal.poured||bar.sober())toast(p.meal.name+'、ごちそうさま！',true)
          p.meal=null
        }
      }
      const m=p.meal
      const making=!m&&bar?.busy()
      const label=making?'作っています…':m?m.verb+'　'+m.left+'/3':menus[shop]?'メニュー':shop==='時計堂'&&p.woundAt!=null?'振り子を止める':shop==='交番'&&lost?.carrying?'財布を届ける':activities[shop]
      button.hidden=!label
      button.disabled=making||!!m&&clock()-p.biteAt<1
      if(label&&button.textContent!==label)button.textContent=label
      return !!label
    }
  }
}
