// What ネコジャラ puts around the table (cards-game.js holds the seats, the waiting and the names): the
// tiles of the own hand, what may be done with them, and the big words when something happens.
import * as neko from './nekojara.js'
import { place, sheet } from './neko-tiles.js'

const el = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text })
const word = c => neko.motifs[neko.kindOf(c)]
const picture = (c, tag = 'span', cls = '') => {
  const b = el(tag, 'nkTile ' + cls), i = el('i')
  i.style.backgroundImage = `url(${sheet().url})`
  i.style.backgroundPosition = place(neko.kindOf(c))
  b.append(i)
  return b
}

export function nekoPage({ ui, hand, button, send, draw, toast, name, state, seat }) {
  let chosen = null, aiming = false, key = ''
  const reset = () => { chosen = null; aiming = false; key = '' }
  // The own hand as the rules want it; nobody else's is known.
  const melds = () => state().game.melds[seat()].length
  const mine = () => { const m = state(); return m?.own && m.phase === 'play' ? { over: false, call: m.game.call, turn: m.game.turn === seat() ? 0 : 1, reach: [m.game.reach[seat()]], hands: [m.own.hand], melds: [m.game.melds[seat()]], drew: m.own.drew, wall: Array(m.game.wall) } : null }
  // How many of a picture this page can see: in the own hand and open on the table.
  function seen(k) {
    const m = state()
    return [...m.own.hand, ...m.game.rivers.flat().map(r => r.c), ...m.game.melds.flat().flatMap(x => x.cards)].filter(c => neko.kindOf(c) === k).length
  }
  function step(next, was) {
    const g = next.game, { last } = next, a = ui.sound, now = a?.c.currentTime, me = seat()
    aiming = false
    if (chosen !== null && !next.own?.hand.includes(chosen)) chosen = null
    if (a) {
      // Tiles are heavier than cards: a short hard knock with a little ring.
      const knock = (at, loud = 1) => { a.hiss(at, .018, .30 * loud, 'bandpass', 3600); a.tone(1450, at, .035, .07 * loud, { type: 'triangle', slide: 900 }); a.tone(210, at, .05, .12 * loud, { type: 'sine', slide: 120 }) }
      if (last?.k === 'deal') for (let i = 0; i < 16; i++) knock(now + i * .055 + Math.random() * .02, .35)
      else if (last?.k === 'drop') knock(now + .2)
      else if (last?.k === 'pon') for (let i = 0; i < 3; i++) knock(now + .06 + i * .07, .9)
      if (last?.reach) a.win(1)
      if (g.over) a.win(g.over.k === 'out' ? 0 : 2)
    }
    const who = s => name(next, s)
    if (g.over?.k === 'tsumo') ui.banner('ツモ！', who(g.over.s) + (g.over.s === me ? 'の上がり！' : 'が上がり'), 2.7, 'cut gold')
    else if (g.over?.k === 'ron') ui.banner('ロン！', who(g.over.from) + 'の「' + word(g.over.c) + '」で、' + who(g.over.s) + 'が上がり', 2.7, 'cut red')
    else if (g.over) ui.banner('引き分け', '山の牌がなくなった', 2.2, 'cut blue')
    else if (last?.k === 'pon') ui.banner('ポン！', who(last.s) + 'が「' + word(last.c) + '」をもらった', 1.5, 'cut green')
    else if (last?.reach) ui.banner('リーチ！', who(last.s) + 'は、あと1枚', 1.9, 'cut pink')
    if (last?.late && last.s === me && last.k === 'drop') toast('時間切れで、引いた牌を捨てました')
  }
  const drop = (c, reach) => { send('drop', { ply: state().game.ply, c, reach }); chosen = null; aiming = false }
  function pick(c) {
    const g = mine()
    ui.sound?.click()
    if (!g || g.turn || g.call) { chosen = chosen === c ? null : c; return draw() }
    if (aiming) {
      if (neko.reachable(g, 0).includes(c)) return drop(c, true)
      return toast('それを捨てると、あと1枚の形がくずれます')
    }
    // A second tap puts it down.
    if (chosen === c) { if (g.reach[0] && c !== g.drew) return toast('リーチのあとは、引いた牌だけ捨てられます'); return drop(c) }
    chosen = c
    draw()
  }
  // The line above the hand and the buttons below it.
  function acts() {
    const m = state(), g = m.game, me = seat(), own = m.own
    if (me < 0) return { line: (m.queue.length ? '次の対戦から入ります。いまは' : '観戦中　') + name(m, g.turn < 0 ? g.call?.s ?? 0 : g.turn) + 'の番' }
    if (own.can) {
      const ron = own.can.includes('ron'), say = act => send(act, { ply: g.ply }), c = word(g.call.c)
      if (ron) button('ロン！', () => say('ron'), 'nkWin')
      if (own.can.includes('pon')) button('ポン', () => say('pon'), ron ? '' : 'gtMain')
      button(ron ? '見送る' : 'いらない', () => say('pass'))
      return { line: ron ? '「' + c + '」で上がれる！' : '「' + c + '」をもらって、3枚そろえる？', mood: ron ? 'hot' : 'on' }
    }
    const now = mine(), left = neko.missing(own.hand, neko.sets - melds()), turn = !now.turn && !g.call
    const wait = own.hand.length % 3 === 2 ? neko.waits(own.hand, melds()) : []
    if (turn) {
      if (neko.canWin(now, 0)) {
        button('ツモ！', () => send('win', { ply: g.ply }), 'nkWin')
        return { line: '3組そろった！', mood: 'hot' }
      }
      if (now.reach[0]) return { line: 'リーチ中。引いた牌は自動で捨てます', mood: 'on' }
      const can = neko.reachable(now, 0)
      if (aiming) {
        button('やめる', () => { aiming = false; draw() })
        return { line: 'どれを捨ててリーチする？', mood: 'on' }
      }
      if (can.length) button('リーチ', () => { if (new Set(can.map(neko.kindOf)).size === 1) return drop(can.at(-1), true); aiming = true; chosen = null; draw() }, 'nkReach')
      button('捨てる', () => chosen !== null && drop(chosen), 'gtMain').disabled = chosen === null
      return { line: chosen !== null ? '「' + word(chosen) + '」　見えているのは6枚中' + seen(neko.kindOf(chosen)) + '枚' : can.length ? 'あと1枚！ リーチできる' : 'いらない牌を1枚捨てる（あと' + left + '枚で上がり）', mood: 'on' }
    }
    const rest = wait.length ? '待ち「' + wait.map(k => neko.motifs[k]).join('・') + '」' : 'あと' + left + '枚'
    return { line: name(m, g.call ? g.call.s : g.turn) + 'の番　' + rest }
  }
  function drawHand() {
    const m = state(), own = m.own
    hand.hidden = !own || m.phase !== 'play'
    if (hand.hidden) { hand.replaceChildren(); key = ''; return }
    const now = mine(), low = innerHeight <= 500, narrow = innerWidth < 600, room = low ? Math.min(330, innerWidth * .44) : Math.min(640, innerWidth - 16)
    // Without a drawn one all lie together: after a ポン one of them has to go.
    const list = [...neko.sorted(own.hand.filter(c => c !== own.drew)), ...own.drew !== null ? [own.drew] : []], gap = own.drew !== null ? 12 : 0
    const w = Math.min(low ? 40 : narrow ? 54 : 62, Math.floor((room - 12) / 9 - 3)), h = Math.round(w * 1.34), lift = low ? 7 : 12, all = list.length * (w + 3) - 3 + gap
    const id = list.join() + [w, own.drew]
    if (id !== key) {
      key = id
      hand.replaceChildren(...list.map(c => {
        const b = picture(c, 'button')
        b.dataset.card = c
        b.setAttribute('aria-label', word(c))
        b.onclick = () => pick(c)
        return b
      }))
      hand.style.height = h + lift + 9 + 'px'
    }
    const n = {}, can = aiming ? neko.reachable(now, 0) : now.reach[0] && !now.turn && !now.call ? [now.drew] : null
    for (const c of list) (n[neko.kindOf(c)] ??= []).push(c)
    ;[...hand.children].forEach((b, i) => {
      const c = list[i], on = chosen === c || aiming && can.includes(c), at = n[neko.kindOf(c)].indexOf(c)
      Object.assign(b.style, { width: w + 'px', height: h + 'px', left: `calc(50% - ${all / 2 - i * (w + 3) - (c === own.drew ? gap : 0)}px)`, top: (on ? 0 : lift) + 'px' })
      b.classList.toggle('sel', on)
      b.classList.toggle('no', !!can && !can.includes(c))
      // Whatever already belongs to three equal ones is underlined.
      b.classList.toggle('set', at < Math.floor(n[neko.kindOf(c)].length / 3) * 3)
      b.setAttribute('aria-pressed', String(chosen === c))
    })
  }
  const tag = i => {
    const { game: g, phase } = state()
    if (!g) return ''
    if (phase === 'over') return g.over.s === i && g.sets ? '上がり' : g.waiting[i]?.length ? 'あと1枚' : ''
    return g.reach[i] ? 'リーチ' : ''
  }
  function result(box) {
    const m = state(), { over, sets } = m.game, me = seat()
    if (!sets) {
      box.append(el('h2', '', '引き分け'), el('p', 'cdHint', '山の牌がなくなりました' + (over.waiting[me] ? '。あと1枚でした' : '')))
      return
    }
    const p = m.seats[over.s]
    box.append(el('h2', '', over.s === me ? 'あなたの上がり！' : name(m, over.s) + 'の上がり'))
    const row = el('div', 'nkSets')
    for (const s of sets) { const set = el('div'); for (const c of s) set.append(picture(c, 'span', c === over.c ? 'last' : '')); row.append(set) }
    row.setAttribute('role', 'img')
    row.setAttribute('aria-label', sets.map(s => word(s[0])).join('、'))
    box.append(row, el('p', 'cdHint', (over.k === 'tsumo' ? 'ツモ：自分で「' + word(over.c) + '」を引いた' : 'ロン：' + name(m, over.from) + 'が捨てた「' + word(over.c) + '」') + (over.reach ? '　リーチ成功' : '')))
    return p
  }
  const about = `<p>牌を1枚引いて、いらない牌を1枚捨てます。<b>おなじ絵を3枚</b>そろえた組を、<b>3組</b>先に作った人の勝ちです。役や点数はありません。</p>
    <div class="nkSets nkHow">${[0, 1, 4].map(k => `<div>${[0, 1, 2].map(i => picture(k * neko.copies + i).outerHTML).join('')}</div>`).join('')}</div>
    <table class="gtTable nkRules"><tr><td>ポン</td><td>手に2枚ある絵をだれかが捨てたら、もらって1組にできる。その組は開いて置く</td></tr><tr><td>リーチ</td><td>あと1枚で上がりのときに言える。ねこじゃらしを置いて、あとは引いた牌を捨てるだけになる。上がると賞金が2ポイ多い</td></tr><tr><td>ツモ</td><td>自分で引いた牌で上がる</td></tr><tr><td>ロン</td><td>ほかの人が捨てた牌で上がる</td></tr></table>
    <h3>牌の絵</h3><p>12種類、6枚ずつ。${neko.motifs.join('・')}</p><div class="nkAll">${neko.motifs.map((_, k) => picture(k * neko.copies).outerHTML).join('')}</div>`
  return {
    step, acts, hand: drawHand, tag, result, about, reset, pick,
    look: () => ({ chosen, aiming, now: mine() }),
    key(e) {
      const m = state(), can = m?.own?.can
      if (e.code === 'KeyP' && can?.includes('pon')) return send('pon', { ply: m.game.ply })
      if (e.code === 'KeyR' && can?.includes('ron')) return send('ron', { ply: m.game.ply })
      if (e.code === 'Enter' && document.activeElement?.tagName !== 'BUTTON' && chosen !== null && mine() && !mine().turn) { e.preventDefault(); pick(chosen) }
    },
  }
}
