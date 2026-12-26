import { drinks, hand, finishCan, sip, closeEnough, isDrink } from './drinks.js'
import { errands } from './errands.js'
import { bookOf } from './ledger.js'
import { facesBy, favorBook } from './favor-book.js'
import { destinationOf } from './town.js'
import { left, works } from './earnings.js'
import { prizeList } from './prizes.js'
import { trinketList } from './trinkets.js'
import { poiText } from './account.js'
import { cash, dye, pocketful, turnable } from './money.js'

const $ = id => document.getElementById(id)
const distance = (p,q) => Math.hypot(p.x-q.x,p.z-q.z)
function button(label, click, parent = $('contents')) {
  const b = document.createElement('button')
  b.className = 'streetChoice'
  b.textContent = label
  b.onclick = click
  parent.append(b)
  return b
}

export function streetMenu(player, residents, online, panel, toast, clock, wallet, search, thank, giving = () => null, sea = () => null, robe = null, drawFigure = () => {}, studio = () => null) {
  // The book of deliveries is read again when the town has sent another one.
  let read, pages
  const book = {
    get now() {
      const w = wallet()
      if (w && w.errand !== read) { read = w.errand; pages = bookOf(w.money) }
      return w ? pages : null
    },
    get active() { return this.now?.active },
    get stamps() { return this.now?.stamps ?? [] },
    next: name => wallet()?.online ? book.now.next(name, wallet().now()) : null,
    do: op => wallet().run({ k: 'errand', ...op }),
  }
  let gift, nextCan = 0
  // Gone into a shop for the evening, or out of the rain.
  const indoors = p => p.hidden && p.outing?.arrived && p.outing.target.enter ? p.outing.target.name : null
  let shop = null
  const locate = name => {
    const person = residents.find(n => n.name === name)
    if (person && indoors(person)) return name+' ・ '+indoors(person)+'の中'
    if (!person || person.hidden) return name+'（今はお休み）'
    const place = destinationOf(person)?.name || '町'
    return name+' ・ '+place+(player.room === 'inside' ? '' : '　約'+Math.round(distance(person,player))+'m')
  }
  const favor = favorBook({ player, residents, wallet, panel, modal: $('modal'), toast, locate, thank, clock, faceOf: facesBy(drawFigure) })
  const close = message => { $('modal').close(); toast(message) }
  function vending() {
    if (player.drink) return can()
    panel('街角の自販機','<p>好きな飲み物をどうぞ。当たりが出たらもう1本！</p>')
    for (const [kind,[title,color]] of Object.entries(drinks)) {
      const b = button(title, () => {
        if (clock() < nextCan) return toast('少し待ってからどうぞ')
        if (!hand(player,kind,clock(),Math.random() < .1)) return
        nextCan = clock()+4
        close(player.extra ? '★ 当たり！ もう1本ついてきた！' : title+' を手に取った')
      })
      b.dataset.can = kind
      b.style.borderLeft = '8px solid '+color
    }
    $('contents').insertAdjacentHTML('beforeend','<small>歩いていても、座っていても時々ひと口。ジェスチャーから人に渡せます。</small>')
    // Whoever looks here looks here. Nothing says that it is worth it.
    const low = document.createElement('div')
    low.className = 'faint'
    $('contents').append(low)
    for (const [where,title] of [['cup','おつり口'],['gap','下のすきま']]) button(title, () => { $('modal').close(); search(where) }, low)
  }
  function receive(m, name) {
    if (!isDrink(m.kind)) return
    if (m.act === 'offer' && !player.drink) {
      gift = { ...m, name, until:Date.now()+20000 }
      toast(name+' から飲み物です。ジェスチャーで受け取れます')
    } else if (m.act === 'given' && m.kind === player.drink) {
      finishCan(player,clock())
      toast(name+' に渡しました')
    } else if (m.act === 'got' && hand(player,m.kind,clock())) {
      gift = null
      toast(name+' から '+drinks[m.kind][0]+' を受け取りました')
    }
  }
  const offered = () => gift && gift.until > Date.now() && !player.drink
  function can() {
    if (offered()) {
      const offer = gift
      panel('飲み物のおすそわけ','')
      button(offer.name+' から '+drinks[offer.kind][0]+' を受け取る', () => {
        online.drink('take',offer.id)
        $('modal').close()
      })
      button('遠慮する', () => { gift = null; $('modal').close() })
      return
    }
    if (!player.drink) return panel('飲み物','<p>開発局通りの赤い自販機をタップしてみよう。</p>')
    panel(drinks[player.drink][0],'<p>あと '+(3-player.sips)+' 口'+(player.extra ? ' ・ 当たりのもう1本あり' : '')+'</p>')
    button('ひと口飲む', () => {
      if (player.action === 'dance' || player.seat?.slot.recline) return toast('踊りや寝そべりを終えてから飲めます')
      if (player.sips >= 3 || clock() < player.sipStart+1.6) return toast('いま飲んでいます')
      player.sipAt = clock()
      $('modal').close()
    })
    button('飲み終える', () => close(finishCan(player,clock())))
    $('contents').insertAdjacentHTML('beforeend','<h3>近くの人に渡す</h3><small>同じ場所で手が空いている人に、20秒間だけ受け取りの案内を送ります。</small>')
    for (const p of online.nearby().filter(p => !p.hidden && !p.drink && closeEnough(p,player))) {
      button(p.name+' に渡す', () => {
        online.drink('offer',p.id)
        close('受け取りを待っています')
      }).dataset.give = p.id
    }
  }
  function nearby() {
    if (shop) return residents.find(p => indoors(p) === shop && favor.between(p.name) !== undefined)
    return residents.filter(p => !p.hidden && p.room === player.room && distance(p,player) < 3.25).sort((a,b) => distance(a,player)-distance(b,player)).find(p => favor.between(p.name) !== undefined || book.next(p.name))
  }
  function journal() {
    const p = nearby(), q = p && book.next(p.name)
    panel('町の人のお願い', wallet().online ? '' : '<p class="handNote">いま街とつながっていないので、お願いは聞けません。</p>')
    if (p) favor.talk($('contents'), p)
    const line = text => {
      const paragraph = document.createElement('p')
      paragraph.textContent = text
      $('contents').append(paragraph)
    }
    if (q) {
      const giving = !!book.active
      $('contents').insertAdjacentHTML('beforeend', '<h3>届けもの</h3>')
      line(giving ? p.name+'「あっ、'+q.from+'からの届け物？」' :
        p.name+'「'+q.to+'に、'+q.item+'を届けてくれる？ お礼に'+q.poi+'ポイあげるね」')
      button(giving ? '手渡す' : '引き受ける', () => {
        const got = book.do({ act: giving ? 'give' : 'take', i: errands.indexOf(q) })
        if (!got) return
        p.message = giving ? '届けてくれて、ありがとう！' : 'よろしくね！'
        p.until = clock()+3
        if (giving) {
          if (got.poi) thank?.(p, got.poi)
        }
        close(giving ? (got.poi ? 'お礼に '+got.poi+'ポイもらった　' : 'きょうはたくさんありがとう！　')+q.stamp : '届け先　'+locate(q.to))
      }).id = 'errandAction'
    }
    favor.list($('contents'), journal)
    studio()?.list($('contents'))
    $('contents').insertAdjacentHTML('beforeend', '<h3>人から人への届けもの</h3>')
    if (!q && !book.active) {
      line('近くに来たら、声をかけてみよう。いま頼みたい人')
      line(errands.filter(({from}) => book.next(from)).map(({from}) => locate(from)).join('　／　') || 'きょうは、もうみんな届いたようです。')
    }
    if (book.active) {
      line('届けるもの　'+book.active.item+'（'+book.active.from+'から）')
      line('届け先　'+locate(book.active.to))
      line('お礼　'+book.active.poi+'ポイ')
      button('お願いを取り消す', () => { if (book.do({ act: 'drop' })) journal() })
    }
    line('集めたスタンプ　'+book.stamps.length+' / '+errands.length)
    for (const stamp of book.stamps) line(stamp)
  }
  function pocket() {
    const w = wallet()
    panel('おさいふ','<div class="purse"><span>ポイ<b>'+poiText(w.poi)+'</b></span><span>メダル<b>'+w.medals.toLocaleString('ja-JP')+'</b></span></div>'+(w.endless ? '<p class="keeperNote">管理人のおさいふです。ポイは、使っても渡しても減りません。</p>' : pocketful(w.poi))+(w.online ? '' : '<p class="handNote">いま街とつながっていないので、ポイをもらったり使ったりできません。</p>')+(w.safe.poi || w.safe.medals ? '<p class="handNote">しおかぜ銀行のお預かり　<b>'+w.safe.poi.toLocaleString('ja-JP')+'ポイ</b>・<b>メダル '+w.safe.medals.toLocaleString('ja-JP')+'枚</b></p>' : '')+'<div id="pocketHand"></div><p>別の端末でも同じおさいふを使うには、南通りの「しおかぜ銀行」3番の窓口へどうぞ。</p><p>ポイは街のお金。ゲームセンターでメダルに替えて遊べます。'+(w.endless ? '' : 'お金を押すと裏返ります。')+'</p>'+prizeList(w.prizes)+trinketList(w.trinkets)+'<h3>ポイがもらえること</h3>'+
      '<table class="works">'+Object.entries(works).map(([id,v])=>{
        const n = left(w,id,w.now())
        return '<tr'+(n ? '' : ' class="done"')+'><td>'+v.name+'</td><td>'+v.pay+'ポイ</td><td>'+(n ? 'あと'+n+'回' : 'また明日')+'</td></tr>'
      }).join('')+'</table><small>回数は毎日0時に戻ります。ほかに、町の人のお願いや写真館の依頼、釣った魚・砂浜で拾ったものを売ってももらえます。</small>')
    turnable($('contents'))
    if (sea()) button('魚かごと、海の図鑑', () => sea().creel(), $('pocketHand')).id = 'seaCollection'
    if (giving()) {
      button(giving().offered() ? 'ポイを受け取る' : w.endless ? '近くの人にポイを贈る' : '近くの人にポイを手渡す', () => giving().choose(), $('pocketHand'))
      if (w.endless) button('贈り物の記録', () => giving().record(), $('pocketHand'))
    }
    if (w.endless && robe) {
      const b = button('', () => {
        toast(robe.turn() ? '管理人の姿と、金色の名前になりました' : 'ふだんの姿になりました。名前の色も、みんなと同じです')
        label()
      }, $('pocketHand')), label = () => { b.textContent = robe.on ? 'ふだんの姿に戻る' : '管理人の姿になる' }
      b.id = 'robeSwitch'
      label()
    }
  }
  // The tags are written only when something about them has changed.
  let shownPoi = null, shownErrand, shownLive
  function tags(time) {
    const { poi, online } = wallet(), tag = $('poiTag'), to = book.active ? '✉ '+book.active.to+'へ届ける' : [favor.line, studio()?.line].filter(Boolean).join('　') || null
    if (online !== shownLive) {
      shownLive = online
      tag.classList.toggle('off', !online)
    }
    if (poi !== shownPoi) {
      tag.querySelector('b').textContent = poiText(poi)
      tag.classList.toggle('endless', !!wallet().endless)
      if (shownPoi != null && poi > shownPoi && !wallet().endless) {
        const up = tag.querySelector('em')
        up.innerHTML = '+'+(poi-shownPoi)+cash(poi-shownPoi)
        up.getAnimations?.().forEach(a => a.cancel())
        up.animate?.([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none',offset:.12},{opacity:1,transform:'none',offset:.8},{opacity:0,transform:'translateY(-8px)'}],{duration:2600})
      }
      shownPoi = poi
    }
    if (to !== shownErrand) {
      shownErrand = to
      $('errandTag').hidden = !to
      $('errandTag').textContent = to ?? ''
    }
  }
  $('poiTag').onclick = pocket
  $('errandTag').onclick = journal
  const machine = { label:'自販機を使う', use:vending }
  const requests = new Map()
  // The same words give the same object, so the button stays as it is.
  const request = label => { if (!requests.has(label)) requests.set(label, { label, use: journal }); return requests.get(label) }
  const talkOf = p => { const i = favor.between(p.name); return request(i === undefined ? '小さなお願い' : favor.label(i)) }
  const look = { label:'よく見る', use: () => { const i = favor.here(); if (i !== undefined) favor.stop(i) } }
  const accept = { label:'飲み物を受け取る', use:can }
  return {
    favor,
    // Somebody close by wants something, even when the button in the middle belongs to a door.
    // Whoever has gone into this shop is called from the back.
    asks(within) {
      shop = within ?? null
      const p = nearby()
      if (!p || favor.between(p.name) === undefined) return null
      if (within) return request(p.name + (favor.label(favor.between(p.name)) === 'お願いを聞く' ? 'のお願いを聞く' : 'に' + favor.label(favor.between(p.name))))
      // They stand still for whoever comes up to them.
      if (!p.dj && !p.seat && !p.life?.seat && ['idle', 'walk'].includes(p.action)) { p.asks = true; p.action = 'idle'; p.wait = Math.max(p.wait || 0, clock() + .6) }
      return talkOf(p)
    },
    start() {
      player.drink = gift = null
      nextCan = 0
      shownPoi = null
      shownErrand = undefined
      tags()
      dye()
      $('status').hidden = false
    },
    stop() { $('status').hidden = true },
    receive, vending,
    vendorAt(world) { return world.vendors.some(v => distance(v,player)<2.1) ? machine : null },
    context() { return giving()?.context() ?? (offered() ? accept : favor.here() !== undefined && player.room !== 'inside' ? look : (p => p ? talkOf(p) : null)(nearby())) },
    menu() {
      const row = document.createElement('div')
      row.className = 'streetActions'
      $('reactions').before(row)
      button(offered() ? '受け取る' : player.drink ? drinks[player.drink][0] : '飲み物', can, row).id = 'myDrink'
      button(book.active || favor.line || studio()?.line ? '行き先' : 'お願い', journal, row).id = 'requests'
      button('おさいふ', pocket, row).id = 'purse'
      if (giving()) button(giving().offered() ? 'ポイを受け取る' : 'ポイを渡す', () => giving().choose(), row).id = 'handing'
    },
    tick(time) {
      tags(time)
      const message = sip(player,time)
      if (message) toast(message)
    },
  }
}
