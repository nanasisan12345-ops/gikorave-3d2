// What ネコジャラ puts around the table (cards-game.js holds the seats, the waiting and the names): the
// tiles of the own hand, what may be done with them, and the big words when something happens.
import * as neko from './nekojara.js'
import { coinIcon, inks, place, sheet } from './neko-tiles.js'
import { medalWorks } from './earnings.js'
import { regulars } from './card-cast.js'

const el = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text })
const word = neko.nameOf
const { each } = medalWorks.nekomatch
const coin = () => { const i = el('i', 'nkCoin'); i.style.backgroundImage = `url(${coinIcon()})`; return i }
const amount = n => { const b = el('span', 'nkAmount'); b.append(coin(), n + '枚'); return b }
const picture = (c, tag = 'span', cls = '') => {
  const b = el(tag, 'nkTile ' + cls), i = el('i')
  i.style.backgroundImage = `url(${sheet().url})`
  i.style.backgroundPosition = place(neko.kindOf(c))
  b.append(i)
  return b
}

export function nekoPage({ ui, hand, button, send, draw, toast, name, state, seat, open, portrait }) {
  let chosen = null, aiming = false, key = '', later = [], clock = 0
  const reset = () => { chosen = null; aiming = false; key = ''; later = [] }
  // The own coins and the list of hands, always at hand.
  const info = el('div', 'nkInfo'), purse = el('span', 'nkPurse'), list = el('button', '', '役の一覧')
  list.onclick = () => { ui.sound?.click(); open('役の一覧', roleList()) }
  info.append(purse, list)
  info.hidden = true
  ui.root.append(info)
  function drawInfo() {
    const m = state(), i = seat()
    info.hidden = m?.t !== 2 || m.phase !== 'play' || !m.coins
    purse.hidden = i < 0
    if (!info.hidden && i >= 0) purse.replaceChildren(coin(), m.coins[i] + '枚')
  }
  const after = (seconds, act) => later.push({ at: clock + seconds, act })
  function tick(time) {
    clock = time
    const due = later.filter(l => l.at <= time)
    if (due.length) { later = later.filter(l => l.at > time); for (const l of due) l.act() }
  }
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
    later = []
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
    if (g.over && g.over.k !== 'out') after(1.75, () => {
      const role = neko.roles[g.over.role]
      ui.banner(role.name, (g.over.reach ? 'リーチと合わせて ' : '') + 'ネココイン ' + g.over.coins + '枚', 3.1, 'cut role ' + (g.over.role < 4 ? 'gold' : 'pink'))
      const s = ui.sound, t = s?.c.currentTime
      if (!s) return
      s.win(g.over.role < 4 ? 2 : 1)
      for (let i = 0; i < Math.min(12, 3 + g.over.coins / 3); i++) { s.tone(2300 + i % 3 * 240, t + .7 + i * .11, .09, .05, { type: 'triangle', slide: 1900 }); s.tone(3900, t + .7 + i * .11, .14, .025, { type: 'sine' }) }
    })
    if (next.round && last?.k === 'deal') ui.banner(next.round + 1 === next.rounds ? 'さいごの対戦' : next.round + 1 + '回戦', '', 1.4)
    if (g.over?.k === 'tsumo') ui.banner('ツモ！', who(g.over.s) + (g.over.s === me ? 'の上がり！' : 'が上がり'), 1.7, 'cut gold')
    else if (g.over?.k === 'ron') ui.banner('ロン！', who(g.over.from) + 'の「' + word(g.over.c) + '」で、' + who(g.over.s) + 'が上がり', 1.7, 'cut red')
    else if (g.over) ui.banner('引き分け', '山の牌がなくなった', 2.2, 'cut blue')
    else if (last?.k === 'pon') ui.banner('ポン！', who(last.s) + 'が「' + word(last.c) + '」をもらった', 1.5, 'cut green')
    else if (last?.reach) ui.banner('リーチ！', who(last.s) + 'は、あと1枚', 1.9, 'cut pink')
    if (last?.late && last.s === me && last.k === 'drop') toast('時間切れで、引いた牌を捨てました')
  }
  const drop = (c, reach) => { send('drop', { ply: state().game.ply, c, reach }); chosen = null; aiming = false }
  function pick(c) {
    const g = mine()
    ui.sound?.click()
    if (neko.isWild(c)) return toast('にじねこは、どの絵の代わりにもなる牌です。捨てられません')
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
  // The best end that is no further away than any other.
  function goal(own) {
    const far = neko.toward(own.hand, state().game.melds[seat()]), least = Math.min(...far)
    return neko.roles[far.indexOf(least)]
  }
  const worth = (r, reach) => '「' + r.name + '」' + (r.coins + (reach ? neko.reachCoins : 0)) + '枚'
  // The line above the hand and the buttons below it.
  function acts() {
    const m = state(), g = m.game, me = seat(), own = m.own
    if (me < 0) return { line: (m.queue.length ? '次の対戦から入ります。いまは' : '観戦中　') + name(m, g.turn < 0 ? g.call?.s ?? 0 : g.turn) + 'の番' }
    if (own.can) {
      const ron = own.can.includes('ron'), say = act => send(act, { ply: g.ply }), c = word(g.call.c)
      if (ron) button('ロン！', () => say('ron'), 'nkWin')
      if (own.can.includes('pon')) button('ポン', () => say('pon'), ron ? '' : 'gtMain')
      button(ron ? '見送る' : 'いらない', () => say('pass'))
      return { line: ron ? '「' + c + '」で上がれる！　' + worth(neko.roles[neko.reading([...own.hand, g.call.c], g.melds[me]).role], g.reach[me]) : '「' + c + '」をもらって、3枚そろえる？', mood: ron ? 'hot' : 'on' }
    }
    const now = mine(), left = neko.missing(own.hand, neko.sets - melds()), turn = !now.turn && !g.call
    const wait = own.hand.length % 3 === 2 ? neko.waits(own.hand, melds()) : []
    if (turn) {
      if (neko.canWin(now, 0)) {
        button('ツモ！', () => send('win', { ply: g.ply }), 'nkWin')
        return { line: '3組そろった！　' + worth(neko.roles[neko.reading(own.hand, g.melds[me]).role], g.reach[me]), mood: 'hot' }
      }
      if (now.reach[0]) return { line: 'リーチ中。引いた牌は自動で捨てます', mood: 'on' }
      const can = neko.reachable(now, 0)
      if (aiming) {
        button('やめる', () => { aiming = false; draw() })
        return { line: 'どれを捨ててリーチする？', mood: 'on' }
      }
      if (can.length) button('リーチ', () => { if (new Set(can.map(neko.kindOf)).size === 1) return drop(can.at(-1), true); aiming = true; chosen = null; draw() }, 'nkReach')
      button('捨てる', () => chosen !== null && drop(chosen), 'gtMain').disabled = chosen === null
      return { line: chosen !== null ? '「' + word(chosen) + '」　見えているのは6枚中' + seen(neko.kindOf(chosen)) + '枚' : can.length ? 'あと1枚！ リーチできる' : '1枚捨てる　あと' + left + '枚で「' + goal(own).name + '」', mood: 'on' }
    }
    const rest = wait.length ? '待ち「' + wait.map(k => neko.motifs[k]).join('・') + '」' : 'あと' + left + '枚'
    return { line: name(m, g.call ? g.call.s : g.turn) + 'の番　' + rest }
  }
  function drawHand() {
    drawInfo()
    const m = state(), own = m.own
    hand.hidden = !own || m.phase !== 'play'
    if (hand.hidden) { hand.replaceChildren(); key = ''; return }
    const now = mine(), low = innerHeight <= 500, narrow = innerWidth < 600, room = low ? Math.min(300, innerWidth * .42) : Math.min(640, innerWidth - 16)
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
    if (phase === 'over') return g.over.s === i && g.over.k !== 'out' ? '上がり' : g.waiting[i]?.length ? 'あと1枚' : ''
    return g.reach[i] ? 'リーチ' : ''
  }
  // After every round: the hand, what it was called, who pays, and how many coins everybody has now.
  function result(box, { prize, medals, off }) {
    const m = state(), { over, sets } = m.game, me = seat(), coins = m.coins ?? [], places = coins.map((_, i) => neko.placeOf(coins, i))
    const round = el('small', 'nkRound', m.final ? (m.round + 1 < m.rounds ? 'コインがなくなった人がいるので、ここで終わり' : '最終結果') : m.round + 1 + '回戦／全' + m.rounds + '回')
    box.append(round, el('h2', '', m.final ? me < 0 ? '対戦終了' : places[me] ? places[me] + 1 + '位' : '1位！' : !sets ? '引き分け' : over.s === me ? 'あなたの上がり！' : name(m, over.s) + 'の上がり'))
    if (!sets) box.append(el('p', 'cdHint', '山の牌がなくなりました。コインは動きません' + (over.waiting[me] ? '。あと1枚でした' : '')))
    else {
      const role = neko.roles[over.role], title = el('p', 'nkRole'), row = el('div', 'nkSets')
      title.append(el('b', '', role.name), amount(over.coins))
      if (over.reach) title.append(el('small', '', 'リーチの' + neko.reachCoins + '枚を含む'))
      for (const s of sets) { const set = el('div'); for (const c of s) set.append(picture(c, 'span', c === over.c ? 'last' : '')); row.append(set) }
      row.setAttribute('role', 'img')
      row.setAttribute('aria-label', sets.map(s => word(s.find(c => !neko.isWild(c)) ?? s[0])).join('、'))
      box.append(title, row, el('p', 'cdHint', over.k === 'tsumo' ? (m.final ? name(m, over.s) + 'の' : '') + 'ツモ。ほかの3人が' + over.coins / 3 + '枚ずつ払う' : 'ロン。「' + word(over.c) + '」を捨てた' + name(m, over.from) + 'が払う'))
    }
    const list = el('ol', 'cdOrder nkPlaces')
    m.seats.map((_, i) => i).sort((a, b) => coins[b] - coins[a]).forEach(i => {
      const p = m.seats[i], li = el('li', i === me ? 'self' : ''), img = el('img'), gain = m.gain?.[i] ?? 0
      img.alt = ''
      img.src = portrait(p)
      li.append(el('i', '', places[i] + 1 + '位'), img, el('b', '', p.npc !== undefined ? regulars[p.npc].name : p.name))
      if (m.again.includes(p.id)) li.append(el('small', '', 'OK'))
      li.append(el('small', gain > 0 ? 'nkUp' : gain ? 'nkDown' : '', gain ? (gain > 0 ? '＋' : '−') + Math.abs(gain) : ''), amount(coins[i]))
      list.append(li)
    })
    box.append(list)
    if (me < 0) return
    const got = []
    if (medals?.medals) got.push(places[me] + 1 + '位のメダル　' + medals.medals + '枚！' + (medals.left ? '（きょうはあと' + medals.left + '回）' : '（きょうの分はここまで）'))
    else if (medals?.full) got.push('きょうの順位のメダルは、もう' + medalWorks.nekomatch.times + '回もらいました')
    if (prize?.poi) got.push('上がった賞金　' + prize.poi + 'ポイ（きょうはあと' + prize.left + '回）')
    for (const text of got) box.append(el('p', 'cdPrize', text))
    if (m.final && off) box.append(el('p', 'cdHint', '練習なので、メダルとポイはもらえません'))
  }
  // Before the first round.
  function lobby(box, host) {
    const m = state(), row = el('div', 'cdSize')
    row.append(el('span', '', '回数'))
    for (const n of neko.lengths) {
      const b = button(n + '回', () => send('setup', { rounds: n }), '', row)
      b.setAttribute('aria-pressed', String(n === m.rounds))
      b.disabled = !host
    }
    const medals = el('p', 'cdHint nkMedals')
    medals.innerHTML = '順位のメダル　' + each.map((n, i) => `<span>${i + 1}位 <b>${n * m.rounds}枚</b></span>`).join('')
    box.append(row, medals, el('p', 'cdHint', 'ネココイン' + neko.startCoins + '枚ずつで始めます。おなじ絵を3枚ずつ、3組そろえた人の勝ち。役が強いほど、コインがたくさん動きます'))
  }
  const tiles = kinds => kinds.map(k => picture(k * neko.copies).outerHTML).join('')
  // All hands with a name; during a game also how far away each of them is.
  function roleList() {
    const m = state(), own = m?.phase === 'play' && m.own ? neko.toward(m.own.hand, m.game.melds[seat()]) : null, least = own && Math.min(...own)
    return `<p>3組そろうと、かならずどれかの役になります。いくつか当てはまるときは、<b>いちばん強い役</b>だけを数えます。${own ? '右はしは、いまの手からあと何枚かの目安です。' : ''}</p>
      <div class="nkRoles">${neko.roles.map((r, i) => `<div${own && own[i] === least ? ' class="near"' : ''}><b>${r.name}</b><span class="nkAmount"><i class="nkCoin" style="background-image:url(${coinIcon()})"></i>${r.coins}枚</span><div>${r.of ? tiles(r.of) + (r.of.length < 3 ? '<em>＋好きな1組</em>' : '') : [[0, 0, 0], [0, 0, 1], [0, 1, 2]][[1, 2, 3].indexOf(i ? i - neko.roles.length + 4 : 1)].map(c => `<u style="background:${inks[c]}"></u>`).join('') + '<em>' + r.about + '</em>'}</div>${own ? `<small>${own[i] === Infinity ? '—' : own[i] ? 'あと' + own[i] + '枚' : 'できた'}</small>` : ''}</div>`).join('')}</div>
      <p>リーチして上がると、さらに${neko.reachCoins}枚。</p>
      <h3>牌の色</h3><p>牌のかどの色で見分けます。</p><div class="nkColors">${neko.colors.map((c, i) => `<div><b style="background:${inks[i]}">${c.name}</b>${tiles(c.of)}</div>`).join('')}</div>
      <h3>${neko.wildName}</h3><div class="nkWild">${picture(neko.wild * neko.copies).outerHTML}<p>どの絵の代わりにもなる、${neko.wilds}枚だけの特別な牌です。捨てることと、ポンに使うことはできません。</p></div>`
  }
  const about = () => `<p>牌を1枚引いて、いらない牌を1枚捨てます。<b>おなじ絵を3枚</b>そろえた組を、<b>3組</b>先に作った人の上がりです。</p>
    <div class="nkSets nkHow">${[0, 1, 4].map(k => `<div>${[0, 1, 2].map(i => picture(k * neko.copies + i).outerHTML).join('')}</div>`).join('')}</div>
    <table class="gtTable nkRules"><tr><td>ポン</td><td>手に2枚ある絵をだれかが捨てたら、もらって1組にできる。その組は開いて置く</td></tr><tr><td>リーチ</td><td>あと1枚で上がりのときに言える。ねこじゃらしを置いて、あとは引いた牌を捨てるだけになる</td></tr><tr><td>ツモ</td><td>自分で引いた牌で上がる。ほかの3人が、役の枚数を3人で分けて払う</td></tr><tr><td>ロン</td><td>ほかの人が捨てた牌で上がる。捨てた人が全部払う</td></tr></table>
    <h3>ネココイン</h3><p>はじめに${neko.startCoins}枚ずつ配り、上がるたびに役の強さだけ動きます。この対戦の中だけのもので、ポイやお財布は減りません。だれかのコインがなくなったら、そこで終わりです。</p>
    <h3>順位のメダル</h3><p>終わったときにコインの多い順に、ゲームセンターのメダルがもらえます。1回につき ${each.map((n, i) => i + 1 + '位 ' + n + '枚').join('、')}。2回戦なら2倍、4回戦なら4倍です。1日${medalWorks.nekomatch.times}回まで。</p>
    <h3>役</h3>` + roleList()
  return {
    step, acts, hand: drawHand, tag, result, lobby, about, reset, pick, tick,
    look: () => ({ chosen, aiming, now: mine() }),
    key(e) {
      const m = state(), can = m?.own?.can
      if (e.code === 'KeyP' && can?.includes('pon')) return send('pon', { ply: m.game.ply })
      if (e.code === 'KeyR' && can?.includes('ron')) return send('ron', { ply: m.game.ply })
      if (e.code === 'Enter' && document.activeElement?.tagName !== 'BUTTON' && chosen !== null && mine() && !mine().turn) { e.preventDefault(); pick(chosen) }
    },
  }
}
