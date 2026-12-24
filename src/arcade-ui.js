// The game hall for its visitors: the exchange counter and the frame every machine is
// played in. A game is one object {open, frame, click, key, close}; ネコポイ777 is the first.
import { exchanges, medalsPerPoi } from './wallet.js'
import { slotGame } from './slot-game.js'
import { rouletteGame } from './roulette-game.js'
import { blackjackGame } from './blackjack-game.js'
import { pusherGame } from './pusher-game.js'

const $ = id => document.getElementById(id)
export const number = n => n.toLocaleString('ja-JP')

export function arcade({ player, panel, toast, sound, volume, wallet, sit, still }) {
  const games = {}
  let game = null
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
  function change() {
    const w = wallet()
    panel('メダル両替', `<div class="purse"><span>ポイ<b>${number(w.poi)}</b></span><i>→</i><span>メダル<b>${number(w.medals)}</b></span></div>
      <p>1ポイ＝メダル${medalsPerPoi}枚</p><div id="changeRow"></div>`)
    const box = $('changeRow')
    const swap = n => {
      const got = w.exchange(n)
      if (!got) return
      game?.refresh?.()
      change()
      toast('メダル ' + number(got) + '枚を受け取った')
    }
    for (const n of exchanges) button(box, n + 'ポイ', () => swap(n), 'メダル ' + number(n * medalsPerPoi) + '枚').disabled = w.poi < n
    if (w.poi > 1 && !exchanges.includes(w.poi)) button(box, 'ぜんぶ', () => swap(w.poi), 'メダル ' + number(w.poi * medalsPerPoi) + '枚')
    if (!w.poi) $('contents').insertAdjacentHTML('beforeend', '<small>ポイは、街の人の「小さなお願い」をかなえるともらえます。</small>')
  }
  function open(name, machine) {
    if (game || !machine) return
    const make = { slot: slotGame, roulette: rouletteGame, blackjack: blackjackGame, pusher: pusherGame }[name]
    game = games[name] ??= make({ player, panel, toast, wallet, change, sound, volume, leave: () => close() })
    const gift = wallet().greet()
    sit?.(machine)
    still?.()
    document.body.classList.add('atGame')
    game.open(machine)
    if (gift) toast('はじめてのお客さまへ　メダル ' + gift + '枚をどうぞ')
  }
  function close() {
    if (!game) return
    const last = game
    game = null
    document.body.classList.remove('atGame')
    last.close()
  }
  return {
    active: () => !!game,
    look: () => game?.look?.(),
    get camera() { return game?.camera },
    frame: (time, dt) => game?.frame(time, dt),
    click: (x, y) => game?.click(x, y),
    key: e => game?.key(e),
    test: v => game?.set?.(v),
    open, close, change,
  }
}
