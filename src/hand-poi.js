// ポイ from one visitor to another who stands close by. The giver picks a person, lays the money
// on a tray and looks at it once more; it only moves when the other has taken it.
import { closeEnough } from './drinks.js'
import { cash } from './money.js'
import { dayMost, handMost } from './account.js'

const $ = id => document.getElementById(id), many = n => n.toLocaleString('ja-JP')
const tray = n => `<div class="tray">${n ? cash(n) : ''}<b>${n ? many(n) + 'ポイ' : 'ここにお金をのせます'}</b></div>`
export function handPoi({ player, online, panel, modal, toast, wallet, line, fly = () => {} }) {
  let offer = null, waiting = null
  const near = () => online.nearby().filter(p => !p.hidden && closeEnough(p, player))
  const find = id => online.nearby().find(p => p.id === id)
  function button(text, click, box = $('handKeys'), kind = '') {
    const b = document.createElement('button')
    b.className = 'streetChoice ' + kind
    b.textContent = text
    b.onclick = click
    box.append(b)
    return b
  }
  // Names are written by other people: always as text, never as markup.
  function show(title, name, html) {
    panel(title, '<p class="handWho"><b></b><span></span></p>' + html + '<div id="handKeys"></div>')
    $('contents').querySelector('.handWho b').textContent = name
    return text => { $('contents').querySelector('.handWho span').textContent = text }
  }
  function choose() {
    if (offer) return receive()
    if (waiting) return wait()
    const w = wallet()
    if (!w.online) return toast('いま、おさいふにつながっていません')
    panel('ポイを手渡す', '<p>近くにいる人に、ポイを手渡せます。相手が受け取るまで、ポイは動きません。</p><div id="handKeys"></div>')
    const people = near()
    for (const p of people) button(p.name + ' に渡す', () => amount(p)).dataset.give = p.id
    if (people.length) return
    const none = document.createElement('p')
    none.className = 'handNone'
    none.textContent = 'いま、近くに人がいません。渡したい人のそばまで行ってから、もう一度ひらいてください。'
    $('handKeys').append(none)
  }
  function amount(p, sum = 0) {
    const w = wallet(), top = Math.min(handMost, w.free)
    const say = show('ポイを手渡す', p.name, `${tray(sum)}<div class="handCoins"></div><p class="handNote">手渡せるのは <b>${many(top)}ポイ</b> まで${w.poi > w.free ? '。はじめの50ポイと、前から持っていた分は、自分で使えますが手渡しはできません' : ''}</p>`)
    say(' にいくら渡しますか？')
    for (const n of [1, 5, 10, 50, 100]) {
      const b = button(n + 'ポイ', () => amount(p, sum + n), $('contents').querySelector('.handCoins'))
      b.insertAdjacentHTML('afterbegin', cash(n, { still: true }))
      b.setAttribute('aria-label', n + 'ポイをのせる')
      b.disabled = sum + n > top
    }
    button('やりなおす', () => amount(p), undefined, 'quiet').disabled = !sum
    button('つぎへ', () => confirm(p, sum), undefined, 'main').disabled = !sum
  }
  function confirm(p, sum) {
    const say = show('この内容で渡しますか？', p.name, tray(sum) + '<p class="handNote">渡したポイは、相手が受け取ったあとは取り消せません。</p>')
    say(' に ' + many(sum) + 'ポイ')
    button('もどる', () => amount(p, sum), undefined, 'quiet')
    button('渡す', () => {
      const now = find(p.id)
      if (!now || !closeEnough(now, player)) return toast('もう少し近づいてください')
      waiting = { id: p.id, name: p.name, poi: sum, until: Date.now() + 31000 }
      line.say({ act: 'offer', id: p.id, poi: sum })
      wait()
    }, undefined, 'main')
  }
  function wait() {
    const say = show('手渡し', waiting.name, tray(waiting.poi))
    say(' が受け取るのを待っています…')
    $('contents').firstChild.id = 'handWait'
    button('やめる', () => {
      line.say({ act: 'cancel' })
      waiting = null
      modal.close()
    }, undefined, 'quiet')
  }
  function receive() {
    const { id, key, poi, name } = offer, say = show('ポイを受け取る', name, tray(poi))
    say(' が ' + many(poi) + 'ポイを差し出しています')
    $('contents').firstChild.id = 'handOffer'
    button('断る', () => {
      line.say({ act: 'decline', id, key })
      drop()
      modal.close()
    }, undefined, 'quiet')
    button('受け取る', () => {
      line.say({ act: 'take', id, key, poi })
      drop()
      modal.close()
    }, undefined, 'main')
  }
  function drop() {
    offer = null
    $('handTag').hidden = true
  }
  // The sheet that is open may be about something that is over.
  const shut = id => { if (modal.open && $(id)) modal.close() }
  $('handTag').onclick = () => offer && receive()
  const accept = { label: 'ポイを受け取る', use: receive }
  return {
    choose,
    offered: () => !!offer,
    context: () => offer ? accept : null,
    tick() {
      if (offer && Date.now() > offer.until) { drop(); shut('handOffer') }
      if (waiting && Date.now() > waiting.until) {
        toast(waiting.name + ' は受け取りませんでした')
        waiting = null
        shut('handWait')
      }
    },
    message(m) {
      const name = m.name || 'ゲスト'
      if (m.act === 'offer') {
        offer = { id: m.id, key: m.key, poi: m.poi, name, until: Date.now() + m.wait }
        const tag = $('handTag')
        tag.innerHTML = cash(m.poi, { most: 2, still: true }) + '<span></span>'
        tag.lastElementChild.textContent = name + 'から' + many(m.poi) + 'ポイ'
        tag.setAttribute('aria-label', name + 'から' + m.poi + 'ポイ。押すと受け取るかどうかを選べます')
        tag.hidden = false
        toast(name + ' がポイを差し出しています', true)
      } else if (m.act === 'gone') {
        if (offer?.key === m.key) { drop(); shut('handOffer'); toast('手渡しは取りやめになりました') }
      } else if (m.act === 'gave') {
        waiting = null
        shut('handWait')
        toast(name + ' に ' + m.poi + 'ポイ渡しました')
        fly(player, find(m.id), m.poi)
      } else if (m.act === 'got') {
        toast(name + ' から ' + m.poi + 'ポイもらった')
        fly(find(m.id), player, m.poi)
      } else if (m.act === 'declined') {
        if (waiting?.id !== m.id) return
        waiting = null
        shut('handWait')
        toast(name + ' は受け取りませんでした')
      } else if (m.act === 'no') {
        waiting = null
        shut('handWait')
        toast(m.text)
      } else if (m.act === 'off') {
        waiting = null
        drop()
        shut('handWait')
        shut('handOffer')
      }
    },
    limits: { once: handMost, day: dayMost },
  }
}
