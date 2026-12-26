// The sheets around the sea: the creel, the books of fish and beach finds, the counters of the
// shops that buy, and the tackle stand. Only names from the game are written as markup.
import { baits, baitMost, big, creelMost, fish, fishOf, rods } from './fish.js'
import { bestShop, buyers, callIt, dayOf, price, sold, thing, wanted } from './market.js'
import { tray } from './money.js'
import { portraits } from './portraits.js'
import { drift, driftOf } from './shells.js'
import { gradeNames, helpings, isCut, refusal } from './roast.js'
import { dressed, modelOf } from './hearth-view.js'
import { craftModel } from './craft-view.js'
import { craftMost, craftOf } from './crafts.js'

const $ = id => document.getElementById(id)
export function seaBook({ panel, modal, toast, wallet, renderer, keeper = () => '店員' }) {
  const views = { fish: { w: 260, h: 172 }, drift: { w: 220, h: 184, turn: [.85, -.35, 0] }, craft: { w: 260, h: 200, turn: [.08, -.22, 0] }, rod: { w: 300, h: 74, turn: [0, Math.PI / 2, 0] } }
  // Several at once are drawn in one go.
  const pictures = (kind, ids) => {
    if (kind !== 'craft') return portraits(renderer, ids.map(id => kind + '-' + id), views[kind])
    const names = ids.map(craftModel), looks = portraits(renderer, names, views.craft)
    return Object.fromEntries(ids.map((id, i) => ['craft-' + id, looks[names[i]]]))
  }
  const stars = n => '<i class="stars">' + '★'.repeat(n) + '☆'.repeat(3 - n) + '</i>'
  const picture = (kind, id) => pictures(kind, [id])[kind + '-' + id]
  const today = () => dayOf(wallet().now())
  const offline = () => wallet().online ? '' : '<p class="handNote">いま街とつながっていないので、売ったり買ったりできません。</p>'
  const count = o => Object.values(o).reduce((a, b) => a + b, 0)
  function row(parent, { img, name, note, side, keys = [], wide }) {
    const r = document.createElement('div')
    r.className = 'seaRow' + (wide ? ' wide' : '') + (keys.length > 1 ? ' two' : '')
    r.innerHTML = `${img ? `<img src="${img}" alt="">` : ''}<span><b>${name}</b>${note ? `<small>${note}</small>` : ''}</span>${side ? `<em>${side}</em>` : ''}`
    const box = document.createElement('div')
    for (const [label, run, off] of keys) {
      const b = document.createElement('button')
      b.textContent = label
      b.disabled = !!off
      b.onclick = run
      box.append(b)
    }
    if (keys.length) r.append(box)
    parent.append(r)
    return r
  }
  function tabs(on) {
    const list = [['creel', `魚かご<small>${wallet().creel.length} / ${creelMost}</small>`, creel], ['basket', `拾ったもの<small>${count(wallet().basket)}こ</small>`, basketSheet], ['crafts', `小物<small>${wallet().crafts.length} / ${craftMost}</small>`, craftSheet], ['fish', `魚の図鑑<small>${Object.keys(wallet().log).length} / ${fish.length}</small>`, fishBook], ['drift', `浜の図鑑<small>${Object.keys(wallet().gathered).length} / ${drift.length}</small>`, driftBook]]
    const nav = document.createElement('div')
    nav.className = 'seaTabs'
    for (const [id, label, open] of list) {
      const b = document.createElement('button')
      b.innerHTML = label
      b.dataset.tab = id
      if (id === on) b.className = 'on'
      b.onclick = open
      nav.append(b)
    }
    $('contents').prepend(nav)
  }

  /* ------- what one has */
  function creel() {
    const own = [...wallet().creel].reverse(), looks = pictures('fish', [...new Set(own.map(f => f.id))])
    panel('海のコレクション', `${offline()}<p>${own.length ? '釣った魚は、魚を買ってくれるお店のカウンターで売れます。囲炉裏で焼いて食べることもできます。' : 'まだからっぽです。ギコシーサイドの桟橋の先か、灯台の島の岩場で釣りができます。'}</p><div id="seaList"></div>`)
    tabs('creel')
    for (const f of own) {
      const shop = bestShop('fish', f.id, f.cm, today())
      row($('seaList'), { img: looks['fish-' + f.id], name: fishOf(f.id).name + (big(f) ? ' <i>大物</i>' : ''), note: f.cm + 'cm' + (shop ? '　きょうは' + shop.shop + 'で' + shop.poi + 'ポイ' : ''), keys: [['逃がす', () => { if (wallet().run({ k: 'letgo', no: f.no })) { toast(fishOf(f.id).name + 'を海へ返しました'); creel() } }]] })
    }
  }
  function basketSheet() {
    const own = Object.entries(wallet().basket), looks = pictures('drift', own.map(([id]) => id))
    panel('海のコレクション', `${offline()}<p>${own.length ? '港の雑貨店・花屋・白波で売れます。港の雑貨店の工房で、小物を作ることもできます。' : 'まだからっぽです。ギコシーサイドの砂浜を歩くと、貝がらやシーグラスが見つかります。'}</p><div id="seaList"></div>`)
    tabs('basket')
    for (const [id, n] of own) {
      const shop = bestShop('drift', id, 0, today())
      row($('seaList'), { img: looks['drift-' + id], name: driftOf(id).name + ' ×' + n, note: shop ? 'きょうは' + shop.shop + 'で1こ' + shop.poi + 'ポイ' : '' })
    }
  }
  function craftSheet() {
    const own = [...wallet().crafts].reverse(), looks = pictures('craft', [...new Set(own.map(c => c.id))])
    panel('海のコレクション', `${offline()}<p>${own.length ? '写真館・ミズイロ・波音カフェで売れます。ほしがっている町の人もいます。' : 'まだ作っていません。浜で拾ったものを持って、港の雑貨店の工房へ行くと作れます。'}</p><div id="seaList"></div>`)
    tabs('crafts')
    for (const c of own) {
      const shop = bestShop('craft', c.id, c.stars, today())
      row($('seaList'), { img: looks['craft-' + c.id], name: craftOf(c.id).name, note: stars(c.stars) + (shop ? '　きょうは' + shop.shop + 'で' + shop.poi + 'ポイ' : '') })
    }
  }
  const shelf = (kind, list, has, line) => {
    const looks = pictures(kind, list.map(f => f.id))
    return `<div class="prizeShelf seaShelf">${list.map(f => has(f.id) ? `<figure${f.rare ? ' class="rare"' : ''}><img src="${looks[kind + '-' + f.id]}" alt=""><figcaption>${f.name}<b>${line(f.id)}</b></figcaption></figure>` : `<figure class="lack"><img src="${looks[kind + '-' + f.id]}" alt=""><figcaption>？？？</figcaption></figure>`).join('')}</div>`
  }
  function fishBook() {
    const { log } = wallet(), n = Object.keys(log).length
    panel('海のコレクション', `<p>${n} / ${fish.length}種類　${n === fish.length ? '<b>コンプリート！</b>' : '数字は、いままででいちばん大きかった長さです。'}</p>${shelf('fish', fish, id => log[id], id => log[id].cm + 'cm<small>' + log[id].n + 'ひき</small>')}<p><small>竿とエサ、場所と時間で、釣れる魚が変わります。</small></p>`)
    tabs('fish')
  }
  function driftBook() {
    const own = wallet().gathered, n = Object.keys(own).length
    panel('海のコレクション', `<p>${n} / ${drift.length}種類　${n === drift.length ? '<b>コンプリート！</b>' : 'いままでに拾った数です。'}</p>${shelf('drift', drift, id => own[id], id => '×' + own[id])}<p><small>砂浜には、しばらくすると別のものが打ち上がります。</small></p>`)
    tabs('drift')
  }

  /* ------- by the fire of the hearth */
  const grilled = f => {
    const name = modelOf(f) + '@' + f.grade + f.id
    return portraits(renderer, [name], { ...views.fish, dress: () => dressed(f) })[name]
  }
  function grill(start) {
    const own = [...wallet().creel].reverse(), looks = pictures('fish', [...new Set(own.map(f => f.id))]), { grilled: done, fed } = wallet(), left = Math.ceil((fed - wallet().now()) / 60000)
    panel('囲炉裏で焼く', `${offline()}<p>${own.length ? '魚かごから1ぴき選んで、串に刺します。火のほうがこんがりしたら裏がえして、両面がこんがりしたら、おろして食べよう。' : '魚かごはからっぽです。ギコシーサイドの桟橋の先か、灯台の島の岩場で釣った魚を、ここで焼いて食べられます。'}</p>
      ${left > 0 ? '<p class="wantLine">おなかがぽかぽか。<b>あと' + left + '分</b>、釣りで魚が早く食いつきます。</p>' : ''}<div id="seaList"></div>`)
    // Those that can be grilled first.
    for (const f of own.sort((a, b) => !!refusal(a.id) - !!refusal(b.id))) {
      const no = refusal(f.id), shop = bestShop('fish', f.id, f.cm, today()), best = done[f.id]?.best
      const note = no || f.cm + 'cm' + (isCut(f) ? '（切り身を串に）' : '') + '　' + helpings(f) + '人におすそわけできる' + (shop ? '<br>売ると、きょうは' + shop.poi + 'ポイ' : '') + (done[f.id] ? '　これまでの最高：' + gradeNames[best] : '')
      row($('seaList'), { img: looks['fish-' + f.id], name: fishOf(f.id).name + (big(f) ? ' <i>大物</i>' : ''), note, keys: no ? [] : [['焼く', () => start(f), !wallet().online]] })
    }
  }

  /* ------- selling */
  const star = '<i>きょう2倍</i>'
  function counter(i, told = '') {
    const b = buyers[i], day = today(), left = b.most - sold(wallet().stalls, i, day), want = wanted(i, day)
    const isFish = b.kind === 'fish', isCraft = b.kind === 'craft', one = isFish || isCraft, unit = isFish ? 'ひき' : 'こ', name = id => thing(b, id).name
    const goods = isFish ? wallet().creel.map(f => ({ ...f, poi: price(i, f.id, f.cm, day) })) : isCraft ? wallet().crafts.map(c => ({ ...c, cm: c.stars, poi: price(i, c.id, c.stars, day) })) : Object.entries(wallet().basket).map(([id, n]) => ({ id, n, poi: price(i, id, 0, day) }))
    const takes = goods.filter(g => g.poi).sort((a, b) => b.poi - a.poi), rest = goods.filter(g => !g.poi), looks = pictures(b.kind, [...new Set(goods.map(g => g.id))])
    panel(callIt(b) + (isFish ? '　魚の買い取り' : isCraft ? '　小物の買い取り' : '　浜の拾いものの買い取り'), `${offline()}<p>${keeper()}「${b.says}」</p>
      <p class="wantLine">きょう欲しいもの　${want.map(id => `<b>${name(id)}</b>`).join('・')}　<i>2倍</i></p>${told}
      <p class="handNote">${left ? `きょうは、あと${left}${unit}買ってもらえます。` : 'きょうの分は、もういっぱいです。また明日どうぞ。'}</p><div id="seaAll"></div><div id="seaList"></div>`)
    const sell = op => {
      const got = wallet().run({ k: 'vend', s: i, ...op })
      if (!got) return toast('いまは売れませんでした')
      counter(i, `<p class="soldLine">${got.n}${unit}売れました。</p>${tray(got.poi, '＋' + got.poi.toLocaleString('ja-JP') + 'ポイ')}`)
    }
    if (!goods.length) return void $('seaList').insertAdjacentHTML('beforeend', `<p>${isFish ? '魚かごはからっぽです。桟橋の先か、灯台の島の岩場で釣ってこよう。' : isCraft ? 'いまは小物を持っていません。港の雑貨店の工房で、浜の拾いものから作れます。' : 'まだ何も拾っていません。砂浜を歩いてみよう。'}</p>`)
    const off = !left || !wallet().online
    if (isFish && takes.length > 1) {
      const best = takes.slice(0, left), all = document.createElement('button')
      all.className = 'streetChoice main'
      all.disabled = off
      all.textContent = `高い順に${Math.max(1, best.length)}ひき、まとめて売る　${best.reduce((n, f) => n + f.poi, 0)}ポイ`
      all.onclick = () => sell({ no: best.map(f => f.no) })
      $('seaAll').append(all)
    }
    for (const g of takes) {
      const other = bestShop(b.kind, g.id, g.cm, day), more = other && other.poi > g.poi ? `　${other.shop}なら${other.poi}ポイ` : ''
      row($('seaList'), one
        ? { img: looks[b.kind + '-' + g.id], name: name(g.id) + (want.includes(g.id) ? ' ' + star : ''), note: (isFish ? g.cm + 'cm' : stars(g.stars)) + more, side: g.poi + 'ポイ', keys: [['売る', () => sell({ no: isFish ? [g.no] : g.no }), off]] }
        : { img: looks['drift-' + g.id], name: name(g.id) + ' ×' + g.n + (want.includes(g.id) ? ' ' + star : ''), note: more.trim(), side: '1こ' + g.poi + 'ポイ', keys: [['1こ', () => sell({ id: g.id, n: 1 }), off], ...(g.n > 1 ? [[Math.min(g.n, left || g.n) + 'こ', () => sell({ id: g.id, n: g.n }), off]] : [])] })
    }
    if (rest.length) {
      $('seaList').insertAdjacentHTML('beforeend', '<h3>この店では買っていないもの</h3>')
      for (const id of new Set(rest.map(g => g.id))) {
        const g = rest.find(g => g.id === id), other = bestShop(b.kind, id, g.cm ?? 0, day)
        row($('seaList'), { img: looks[b.kind + '-' + id], name: name(id), note: other ? 'きょうは' + other.shop + 'がいちばん高いです' : '' })
      }
    }
  }

  /* ------- the tackle stand */
  function tackle(told = '') {
    const w = wallet(), day = today(), next = rods[w.rod + 1], looks = pictures('rod', [0, 1, 2])
    const buy = (what, text) => { if (w.run({ k: 'tackle', w: what })) tackle(`<p class="soldLine">${text}</p>`) ; else toast('ポイが足りないか、これ以上は持てません') }
    panel('海づり屋', `${offline()}<p>しげ「竿は貸すよ。桟橋の先まで行って、海に向かって投げるんだ」</p>${told}
      <div class="wantBoard"><b>きょう、お店が欲しがっている魚</b>${buyers.map((b, i) => b.kind === 'fish' ? `<span>${callIt(b)}<em>${wanted(i, day).map(id => fishOf(id).name).join('・')}</em></span>` : '').join('')}<small>その店に持っていくと2倍</small></div>
      <h3>竿</h3><div id="rodList"></div><h3>エサ</h3><div id="baitList"></div><div id="seaAll"></div>`)
    rods.forEach((r, i) => row($('rodList'), { img: looks['rod-' + i], wide: true, name: r.name, note: r.about, side: i === w.rod ? 'いま使用中' : i < w.rod ? '' : r.poi + 'ポイ', keys: i > w.rod ? [['買う', () => buy('rod', r.name + 'を手に入れた！'), r !== next || w.poi < r.poi || !w.online]] : [] }))
    for (const b of baits) row($('baitList'), { name: b.name, note: b.about, side: b.poi ? `${b.many}こ ${b.poi}ポイ` : 'ただ', keys: b.poi ? [['買う', () => buy(b.id, b.name + 'を' + b.many + 'こ買いました。'), w.poi < b.poi || w.bait[b.id] + b.many > baitMost || !w.online]] : [] }).querySelector('span b').insertAdjacentHTML('beforeend', b.poi ? `<i class="have">のこり${w.bait[b.id]}</i>` : '')
    const open = document.createElement('button')
    open.className = 'streetChoice'
    open.textContent = '魚かごと図鑑を見る'
    open.onclick = creel
    $('seaAll').append(open)
  }
  return { creel, grill, grilled, basket: basketSheet, crafts: craftSheet, counter, tackle, picture }
}
