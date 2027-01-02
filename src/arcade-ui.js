// The game hall for its visitors: the exchange counter and the frame every machine is
// played in. A game is one object {open, frame, click, key, close}; ネコポイ777 is the first.
// The darts of Bar 774 and GIKO BEAT use the same frame, without medals.
import { ballsPerPoi, exchanges, lending, medalsPerPoi, plates, platesFor } from './wallet.js'
import { cash, tray } from './money.js'
import { poiText } from './account.js'
import { slotGame } from './slot-game.js'
import { rouletteGame } from './roulette-game.js'
import { blackjackGame } from './blackjack-game.js'
import { pusherGame } from './pusher-game.js'
import { pachinkoGame } from './pachinko-game.js'
import { dartsGame } from './darts-game.js'
import { beatGame } from './beat-game.js'
import { craneGame } from './crane-game.js'

const $ = id => document.getElementById(id)
export const number = n => n.toLocaleString('ja-JP')

export function arcade({ cards, bowling, den, player, panel, toast, sound, volume, wallet, sit, still, keeper, paid }) {
  const games = {}
  let game = null, playing = null
  function button(parent, text, click, note) {
    const b = document.createElement('button')
    b.className = 'streetChoice'
    b.textContent = text
    if (note) {
      const s = document.createElement('small')
      s.textContent = note
      b.append(s)
    }
    b.onclick = click
    parent.append(b)
    return b
  }
  const noPoi = '<small>ポイは、街の人の「小さなお願い」をかなえるともらえます。</small>'
  function lendRow(box, then) {
    const w = wallet(), swap = n => {
      const got = w.lend(n)
      if (!got) return
      game?.refresh?.()
      then({ paid: n, got: '玉 ' + number(got) + '個' })
      toast('玉 ' + number(got) + '個を借りた')
    }
    for (const n of lending) {
      const b = button(box, n + 'ポイ', () => swap(n), '玉 ' + number(n * ballsPerPoi) + '個')
      b.insertAdjacentHTML('afterbegin', cash(n, { still: true }))
      b.disabled = w.poi < n
    }
  }
  // At the machine balls can only be borrowed; prizes are handed out at the counter.
  function lend(last) {
    const w = wallet()
    panel('玉を借りる', `<div class="purse"><span>ポイ<b>${poiText(w.poi)}</b></span><i>→</i><span>玉<b>${number(w.balls)}</b></span></div>${last?.paid ? tray(last.paid, last.got) : ''}<p>1ポイ＝玉${ballsPerPoi}個</p><div id="changeRow"></div>`)
    lendRow($('changeRow'), lend)
    if (!w.poi) $('contents').insertAdjacentHTML('beforeend', noPoi)
  }
  function prizes() {
    const box = $('prizeRow'), w = wallet(), want = platesFor(w.balls), some = want.some(Boolean), list = n => plates.map((p, i) => n[i] ? p.name + number(n[i]) + '枚' : '').filter(Boolean).join('・')
    const left = w.balls - want.reduce((n, k, i) => n + k * plates[i].balls, 0)
    button(box, '玉を小判に替える', () => {
      const got = w.trade()
      if (!got.some(Boolean)) return
      game?.refresh?.()
      change()
      toast('小判　' + list(got) + 'を受け取った', true)
    }, some ? list(want) + (left ? '（のこり' + number(left) + '玉は預かり）' : '') : '玉' + plates.at(-1).balls + '個から').disabled = !some
    if (!w.kobans) return
    const own = document.createElement('p')
    own.className = 'kobans'
    own.innerHTML = plates.map(p => w.koban[p.id] ? `<span class="koban ${p.id}">${p.name}</span>×${number(w.koban[p.id])}` : '').join(' ')
    box.append(own)
    const reply = document.createElement('p')
    reply.className = 'hush'
    reply.hidden = true
    button(box, 'この小判は、何に使うんですか？', () => { reply.hidden = false; reply.textContent = '「さあ……当店では、ちょっと。……ただ、店を出て向かって右のお店に行かれる方が多いですね」' })
    box.append(reply)
  }
  function change(last) {
    // Whoever brings balls or plates finds the prizes first.
    const w = wallet(), won = w.kobans || w.balls >= plates.at(-1).balls, prize = '<h3>景品</h3><div id="prizeRow"></div>'
    panel('両替所', `<div class="purse"><span>ポイ<b>${poiText(w.poi)}</b></span><span>メダル<b>${number(w.medals)}</b></span><span>玉<b>${number(w.balls)}</b></span></div>${last?.paid ? tray(last.paid, last.got) : ''}
      ${won ? prize : ''}<h3>メダル<small>1ポイ＝${medalsPerPoi}枚</small></h3><div id="changeRow"></div><h3>パチンコ玉<small>1ポイ＝${ballsPerPoi}個</small></h3><div id="lendRow"></div>${won ? '' : prize}`)
    lendRow($('lendRow'), change)
    prizes()
    const box = $('changeRow')
    const swap = n => {
      const got = w.exchange(n)
      if (!got) return
      game?.refresh?.()
      change({ paid: n, got: 'メダル ' + number(got) + '枚' })
      toast('メダル ' + number(got) + '枚を受け取った')
    }
    for (const n of exchanges) {
      const b = button(box, n + 'ポイ', () => swap(n), 'メダル ' + number(n * medalsPerPoi) + '枚')
      b.insertAdjacentHTML('afterbegin', cash(n, { still: true }))
      b.disabled = w.poi < n
    }
    if (w.poi > 1 && !w.endless && !exchanges.includes(w.poi)) button(box, 'ぜんぶ', () => swap(w.poi), 'メダル ' + number(w.poi * medalsPerPoi) + '枚').insertAdjacentHTML('afterbegin', cash(w.poi, { still: true, most: 4 }))
    if (!w.poi) $('contents').insertAdjacentHTML('beforeend', noPoi)
  }
  function open(name, machine) {
    if (game || !machine) return
    const make = { slot: slotGame, roulette: rouletteGame, blackjack: blackjackGame, pusher: pusherGame, pachinko: pachinkoGame, darts: dartsGame, beat: beatGame, crane: craneGame, cards, bowling, ...den }[name]
    game = games[name] ??= make({ player, panel, toast, wallet, change, lend, sound, volume, keeper, paid: result => paid?.(name, result), leave: () => close() })
    const shut = game.shut?.()
    if (shut) { game = null; return toast(shut, true) }
    const balls = name === 'pachinko', gift = ['darts', 'beat', 'cards', 'bowling', 'cctv', 'eye', 'hack', 'retro', 'dj'].includes(name) ? 0 : balls ? wallet().treat() : wallet().greet()
    playing = name
    sit?.(machine)
    still?.()
    document.body.classList.add('atGame')
    game.open(machine)
    if (gift) toast('はじめてのお客さまへ　' + (balls ? '玉 ' + gift + '個' : 'メダル ' + gift + '枚') + 'をどうぞ')
  }
  function close() {
    if (!game) return
    const last = game
    game = playing = null
    document.body.classList.remove('atGame')
    last.close()
    wallet().rest()
  }
  return {
    active: () => !!game,
    // The name of the machine somebody stands at.
    get playing() { return playing },
    look: () => game?.look?.(),
    // The cameras of the town: seen from `eyes`, a few pictures a second.
    get spy() { return game?.eyes ? game : null },
    get camera() { return game?.camera },
    // Some games show the visitor from outside.
    get shows() { return !!game?.shows },
    frame: (time, dt) => game?.frame(time, dt),
    click: (x, y) => game?.click(x, y),
    key: e => game?.key(e),
    test: v => game?.set?.(v),
    open, close, change,
  }
}
