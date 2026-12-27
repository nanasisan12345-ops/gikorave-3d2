// 大貧民, UNO and ネコジャラ as they are played here: the residents on the chairs, and the page around the table
// with the own hand (that of ネコジャラ is in neko-page.js). What is dealt and what is allowed is decided by card-table.js in the town
// server; without a connection a table of this page's own plays against residents, for nothing.
import { T, half } from './art.js'
import { actor } from './actors.js'
import { makeVisual } from './avatar.js'
import { perform } from './gestures.js'
import { seated, sitDown, stepSeat } from './seating.js'
import { tableFrame, tallScreen } from './table-frame.js'
import { bitsToRules, cardGames, fewest, most, reactions, rulesToBits } from './card-table.js'
import { makeTable } from './neko-table.js'
import { nekoPage } from './neko-page.js'
import * as dai from './daihinmin.js'
import * as uno from './uno.js'
import { cellOf, inks, place, sheet } from './card-faces.js'
import { long, rows } from './card-stage.js'
import { moods, regulars } from './card-cast.js'

const names = cardGames.map(g => g.name), every = names.map((_, t) => t), el = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text })
const nameOf = c => { const v = uno.valueOf(c), k = uno.colorOf(c); return (k < 0 ? '' : uno.colors[k] + 'の') + (v < 10 ? v : uno.words[v - 10]) }

export function cardTables({ player, scene, view, online, toast, faceOf }) {
  const states = every.map(() => null), cast = new Map(), listeners = new Set()
  let self = null, served = false, local = null, stages = null, room = null, clock = 0
  // The table of this page, for when there is no town.
  function own() {
    return local ??= every.map(t => makeTable(t, {
      now: () => Date.now(), random: Math.random, name: () => player.name, keep() {}, prize: () => ({ off: true }),
      tell: (id, e) => receive(JSON.parse(JSON.stringify(e))), room: of => receive(JSON.parse(JSON.stringify(of('me')))),
    }))
  }
  const me = () => served ? self : 'me'
  const send = (t, act, more) => served ? online.cards({ t, act, ...more }) : (own()[t].act('me', { act, ...more }), true)
  function connect(id, able) {
    self = id
    served = able
    local = null
    for (const t of every) receive({ t, phase: 'idle', size: fewest, seats: [], queue: [], game: null, rules: 0, quiet: true })
  }
  function disconnect() {
    // Every failed try to reach the town ends here too: a game for practice goes on.
    if (!served) return
    connect(null, false)
    for (const l of listeners) l({ off: true })
  }
  function receive(m) {
    // A newer town may have tables this page does not know.
    if (!names[m.t]) return
    if (m.phase) {
      const was = states[m.t]
      m.at = performance.now()
      states[m.t] = m
      const step = !m.quiet && was && (m.game?.ply !== was.game?.ply || m.phase !== was.phase)
      stages?.[m.t].show(m, m.quiet || !was || !was.game && m.game?.ply > 0)
      if (step && room) for (const [s, text, gesture] of moods(m.t, m)) talk(m.t, s, text, gesture)
      if (step && room && m.last?.k === 'uno') talk(m.t, m.last.s, 'UNO！')
    } else if (m.react !== undefined) talk(m.t, m.s, reactions[m.react], [undefined, undefined, 'clap', undefined, 'cheer', 'bow'][m.react])
    for (const l of listeners) l(m)
  }
  // Words over a head: in the room, and beside the name while somebody plays.
  function talk(t, s, text, gesture) {
    const seat = states[t]?.seats[s], p = seat?.npc !== undefined ? cast.get(seat.npc)?.p : seat?.id === me() ? null : online.person?.(seat?.id)
    if (p) {
      Object.assign(p, { message: text, until: clock + 2.6 })
      if (gesture) perform(p, gesture, clock)
    }
    for (const l of listeners) l({ t, talk: text, s })
  }
  function drop(k) {
    cast.get(k)?.visual.dispose()
    cast.delete(k)
  }
  // The residents of the tables, for as long as somebody is in the room.
  function tick(inside, args) {
    const next = inside?.plan?.i === 32 ? inside : null
    clock = args[1]
    if (next !== room) {
      room = next
      for (const k of [...cast.keys()]) drop(k)
      stages = room?.machines.filter(m => m.table !== undefined).map(m => m.unit) ?? null
      stages?.forEach((s, t) => s.show(states[t], true))
    }
    if (local) for (const t of local) t.tick()
    if (!room) return
    const here = new Set()
    stages.forEach((stage, t) => {
      states[t]?.seats.forEach((seat, i) => {
        if (seat?.npc === undefined) return
        here.add(seat.npc)
        const slot = stage.slots[i]
        let c = cast.get(seat.npc)
        if (!c) {
          const r = regulars[seat.npc], p = actor(r.name, r.avatar, slot.center.x, slot.center.z, { npc: true, outfit: r.outfit, room: 'inside', phase: seat.npc * 1.7 })
          cast.set(seat.npc, c = { p, visual: makeVisual(p, scene, view) })
        }
        Object.assign(c.p, { action: 'sit', x: slot.x, z: slot.z, dir: slot.dir, seat: seated(slot, 1) })
        c.p.unseen = !!args[0].hides?.(c.p)
      })
      stage.tick(clock)
    })
    for (const k of [...cast.keys()]) if (!here.has(k)) drop(k)
    for (const { visual } of cast.values()) visual.update(...args)
  }
  const portrait = seat => faceOf(seat.npc !== undefined ? regulars[seat.npc] : seat.id === me() ? player : online.person?.(seat.id))

  /* ------- the page around the table */
  function game({ panel, sound: audio, volume, leave }) {
    const ui = tableFrame({ id: 'cards', leave: exit, audio, volume }), $ = q => ui.root.querySelector(q)
    const head = $('.gtTop'), title = el('span', 'cdTitle'), help = el('button', '', '遊び方')
    head.prepend(title)
    head.insertBefore(help, $('[data-exit]'))
    help.onclick = rules
    const say = ui.row('cdSay'), text = el('b'), clockBar = el('i'), hand = ui.row('cdHand'), acts = ui.row('cdActs'), side = el('div', 'cdReact'), sheetBox = el('section', 'cdPanel')
    say.append(text, clockBar)
    ui.root.insertBefore(sheetBox, ui.bar)
    ui.root.append(side)
    ui.side.classList.add('cdTags')
    const face = el('button', 'cdFace', '💬'), choice = el('div', 'cdWords')
    face.setAttribute('aria-label', 'ひとこと')
    face.setAttribute('aria-expanded', 'false')
    choice.hidden = true
    face.onclick = () => { choice.hidden = !choice.hidden; face.setAttribute('aria-expanded', String(!choice.hidden)) }
    reactions.forEach((r, i) => { const b = el('button', '', r); b.onclick = () => { send(t, 'react', { i }); choice.hidden = true; face.setAttribute('aria-expanded', 'false') }; choice.append(b) })
    side.append(choice, face)
    let t = 0, stage = null, open = false, m = null, chosen = [], wild = null, custom = false, home = null, chair = -1, prize = null, sure = 0, time = 0, tags = [], drawn = null, seen = -1, told = '', handKey = '', medals = null
    const seat = () => m?.seats.findIndex(p => p?.id === me()) ?? -1
    const send_ = (act, more) => { if (!send(t, act, more)) toast('街につながっていないため、送れませんでした') }

    function hear(e) {
      if (!open) return
      if (e.off) { toast('街との接続が切れました'); return leave() }
      if (e.t !== t) return
      if (e.text) { toast(e.text); if (e.out) return leave() }
      if (e.prize) { prize = e.prize; draw() }
      if (e.medals) { medals = e.medals; draw() }
      if (e.talk) bubble(e.s, e.talk)
      if (e.phase) update(e)
    }
    // Those at the table are never seen through.
    ui.camera.close = .5
    ui.camera.hides = p => { const i = p.seat ? stage.slots.indexOf(p.seat.slot) : -1; return i >= 0 && stage.before(i) }
    listeners.add(hear)
    function bubble(s, words) {
      const tag = tags[s]
      if (!tag) return
      tag.talk.textContent = words
      tag.talk.hidden = false
      tag.until = time + 2.5
    }
    // Everything that has just happened: to be heard and, if it matters, read in the middle.
    function update(next) {
      const was = m, g = next.game
      m = next
      const mine = seat()
      if (mine !== chair || was?.size !== next.size) take(mine)
      const step = g && (!was?.game || g.ply !== was.game.ply || g.ply === 0 && was.phase !== next.phase)
      if (step && t === 2) {
        neko.step(next, was)
        if (next.phase === 'play' && (next.own?.can || g.turn === mine && !g.call && was?.game?.turn !== mine) && ui.sound) [76, 83].forEach((n, i) => ui.sound.vibes(n, ui.sound.c.currentTime + .4 + i * .09, .10, .6))
      } else if (step) {
        chosen = chosen.filter(c => next.own?.hand.includes(c))
        wild = null
        const { last } = next, tg = g.tags ?? [], a = ui.sound, now = a?.c.currentTime
        if (a) {
          if (last?.k === 'deal') for (let i = 0; i < 12; i++) a.hiss(now + i * .07, .05, .10, 'bandpass', 2300 + i % 3 * 300)
          else if (last?.cards) { a.hiss(now + .22, .07, .16, 'bandpass', 2500); a.tone(170, now + .24, .07, .10, { type: 'triangle', slide: 90 }) }
          else if (last?.k === 'draw' || g.drawn?.length) a.hiss(now, .08, .12, 'bandpass', 3000)
          if (tg.includes('革命')) a.win(2)
          else if (tg.includes('8切り') || tg.includes('スペ3返し') || tg.includes('縛り')) a.win(0)
          if (last?.k === 'uno') a.win(1)
        }
        const who = s => name(next, s)
        if (tg.includes('革命')) ui.banner(g.up ? '革命！' : '革命返し！', g.up ? '3がいちばん強く、2がいちばん弱くなる' : '強さが元にもどった', 2.6, 'big')
        else if (tg.includes('都落ち')) ui.banner('都落ち', who(g.fallen) + 'は大貧民に', 2.4)
        else if (tg.includes('反則上がり')) ui.banner('反則上がり', who(last.s) + 'は最下位に', 2.2)
        else if (last?.k === 'forgot') ui.banner('UNOの言い忘れ', who(last.s) + 'は2枚引く', 2.2)
        else if (tg.includes('スペ3返し')) ui.banner('スペードの3返し', '', 1.5)
        else if (tg.includes('8切り')) ui.banner('8切り', '', 1.1)
        else if (tg.includes('11バック')) ui.banner('11バック', '場が流れるまで、強さがさかさま', 1.8)
        else if (tg.includes('縛り')) ui.banner('縛り', g.bind?.map(s => dai.suits[s]).join('') + ' だけ出せる', 1.6)
        else if (last?.s !== mine && g.drawn?.some(o => o.s === mine) && next.last.k !== 'late') ui.banner(g.drawn.find(o => o.s === mine).n + '枚引いた', '自分の番はお休み', 1.7)
        if (last?.k === 'late' && last.s === mine) toast('時間切れで、自動で進めました')
        const turned = next.phase === 'play' && g.turn === mine && (was?.game?.turn !== mine || g.call)
        if (turned && a) [76, 83].forEach((n, i) => a.vibes(n, now + .35 + i * .09, .10, .6))
        if (next.own?.drew != null) chosen = [next.own.drew]
      }
      if (next.phase === 'over' && was?.phase !== 'over' && t === 2) shownAt = time + (g.sets ? 5.3 : 2.4)
      else if (next.phase === 'over' && was?.phase !== 'over') {
        const place_ = next.order.indexOf(mine)
        if (mine >= 0) { ui.sound?.win(place_ ? place_ === next.order.length - 1 ? 0 : 1 : 2); if (place_ === next.order.length - 1) ui.sound?.miss() }
        shownAt = time + 1.9
      }
      if (next.phase !== 'over') prize = medals = null
      if (next.phase === 'wait' && was?.phase !== 'wait') custom = next.t === 0 && dai.setOf(bitsToRules(next.rules)) < 0
      draw()
    }
    let shownAt = 0
    const neko = nekoPage({ ui, hand, send: send_, toast, seat, state: () => m, draw: () => draw(), name: (s, i) => name(s, i), button: (...args) => button(...args), open: (...args) => panel(...args), portrait: p => portrait(p) })
    const name = (s, i) => { const p = s.seats[i]; return !p ? 'だれか' : p.npc !== undefined ? regulars[p.npc].name : p.id === me() ? 'あなた' : p.name }

    // On the chair the town has given.
    function take(i) {
      chair = i
      const from = i < 0 ? home : null, slot = i < 0 ? null : stage.slots[i]
      player.seat = null
      player.gesture = null
      if (slot) {
        Object.assign(player, { x: slot.x, z: slot.z, dir: slot.dir })
        sitDown(player, slot)
        stepSeat(player, 1)
      } else if (from) Object.assign(player, from, { action: 'idle' })
      aim(true)
    }
    let shot = null
    // Who has a chair looks from there. A long table is seen lengthwise on a tall screen and from
    // one of its long sides on a wide one.
    function aim(force) {
      const n = m?.size ?? fewest, tall = tallScreen(), beside = innerHeight <= 500, key = [n, tall, chair, beside].join()
      if (shot?.key === key && !force) return
      const c = chair < 0 ? null : stage.seats[chair], end = tall && rows(n) > 1
      const yaw = !c || !tall && rows(n) > 1 && Math.abs(c.x) < .1 ? tall ? 0 : half : end ? c.z < -.01 ? Math.PI : 0 : c.x > .1 ? half : c.x < -.1 ? -half : c.z < 0 ? Math.PI : 0
      const flat = Math.abs(Math.sin(yaw)) > .5, wide = flat ? long(n) : 1.06, deep = flat ? 1.06 : long(n)
      // Tiles have to be read from above, more than cards.
      if (t === 2) {
        shot = { key, yaw, w: tall ? .90 : 1.2, d: tall ? 1.0 : .90, z: tall ? .02 : 0, y: .79, h: tall ? .3 : .12, rise: tall ? 1.10 : beside ? .98 : .96, clear: 1.05 }
        return stage.watch(yaw, chair, true)
      }
      // On a large screen close to the table, so that the cards in its middle are easily read.
      const near = !tall && !beside, rise = tall ? .92 : beside ? .74 : .98
      shot = { key, yaw, w: wide + (tall ? .52 : near ? .2 : .9), d: near ? deep - .06 : deep + .16, z: tall ? -.12 : near ? -.05 : -.16, y: .84, h: tall ? .8 : near ? .2 : .62, rise, clear: Math.cos(rise) * deep / 2 + .42 }
      stage.watch(yaw, chair, true)
    }

    /* ------- drawing the page */
    const button = (label, act, cls = '', parent = acts) => { const b = el('button', cls, label); b.onclick = act; parent.append(b); return b }
    function draw() {
      if (!open || !m) return
      const g = m.game, mine = seat(), playing = m.phase === 'play', turn = playing && g.turn === mine && mine >= 0 && !g.call
      title.innerHTML = '<b></b><small></small>'
      title.firstChild.textContent = names[t]
      title.lastChild.textContent = t === 2 ? m.game && m.rounds > 1 ? '第' + (m.round + 1) + '回戦／全' + m.rounds + '回' : 'おなじ絵を3枚ずつ3組' : t ? m.size + '人' : (dai.sets[dai.setOf(bitsToRules(m.rules))]?.name ?? 'カスタム') + '・' + m.size + '人'
      side.hidden = mine < 0
      drawTags()
      if (t === 2) neko.hand()
      else drawHand(turn)
      acts.replaceChildren()
      let line = '', mood = ''
      const waiting = m.queue.some(q => q.id === me())
      if (m.phase === 'idle') line = '席を用意しています…'
      else if (t === 2 && playing) ({ line, mood = '' } = neko.acts())
      else if (m.phase === 'trade') {
        const give = m.own?.give ?? 0
        line = give ? 'いらないカードを' + give + '枚えらんで渡す' : m.own?.gave && m.own.got ? 'カードを交換した。はじまるのを待っています' : m.own?.gave ? '強いカード' + m.own.gave.length + '枚を渡した。返事を待っています' : 'カードの交換中'
        mood = give ? 'on' : ''
        if (give) button(give + '枚わたす', () => { send_('give', { cards: chosen }); chosen = [] }, 'gtMain').disabled = chosen.length !== give
      } else if (playing) {
        if (g.call) {
          line = g.call.s === mine ? '残り1枚！ 3秒以内に「UNO！」を押そう' : name(m, g.call.s) + 'は残り1枚…'
          mood = g.call.s === mine ? 'hot' : ''
          if (g.call.s === mine) button('UNO！', () => send_('uno'), 'cdUno')
        } else if (turn && wild) {
          line = 'つぎの色をえらぶ'
          mood = 'on'
          uno.colors.forEach((c, i) => { const b = button(c, () => play(i), 'cdColor'); b.style.setProperty('--ink', inks[i]) })
          button('やめる', () => { wild = null; draw() }, 'cdSmall')
        } else if (turn) {
          mood = 'on'
          const can = allowed()
          line = t ? m.own.drew != null ? '引いたカードは、すぐ出せる' : can.size ? 'あなたの番' : '出せるカードがない。山から引こう' : can.size ? g.field ? 'あなたの番' : 'あなたの番。好きなカードから出そう' : '出せるカードがない'
          if (t) button(m.own.drew != null ? '出さずに次へ' : '山から1枚引く', () => send_(m.own.drew != null ? 'keep' : 'draw', { ply: g.ply }), can.size ? '' : 'gtMain')
          else button('パス', () => { chosen = []; send_('pass', { ply: g.ply }) }, can.size ? '' : 'gtMain').disabled = !g.field
          button('出す', () => play(), can.size ? 'gtMain' : '').disabled = !ready()
        } else {
          line = mine < 0 ? (waiting ? '次の対戦から入ります。いまは' : '観戦中　') + name(m, g.turn) + 'の番' : !g.count[mine] ? 'あがり！ みんなを待っています' : name(m, g.turn) + 'の番'
        }
      } else if (m.phase === 'over') line = waiting ? '次の対戦から入ります' : ''
      else if (m.phase === 'wait') line = ''
      if (t < 2 && playing && mine >= 0 && !g.call && !wild && m.own?.drew == null) line += onTable(g)
      if (text.textContent !== line) text.textContent = line
      say.hidden = !line
      say.className = 'cdSay ' + mood
      drawPanel()
    }
    // What lies on the table, in words: small cards are hard to read on a phone.
    function onTable(g) {
      if (t) return '　場は ' + (uno.colorOf(g.top) < 0 ? uno.words[uno.valueOf(g.top) - 10] + '（' + uno.colors[g.color] + '）' : nameOf(g.top))
      const f = g.field
      if (!f) return g.turn === seat() ? '' : '　場は 空'
      return '　場は ' + (f.kind === 'run' ? dai.sorted(f.cards).map(c => dai.ranks[dai.rankOf(c)]).join('・') + 'の階段' : (f.rank === 13 ? 'ジョーカー' : dai.ranks[f.rank]) + (f.count > 1 ? 'が' + f.count + '枚' : '')) + (g.bind ? '・縛り' : '') + (g.up !== g.back ? '（弱いほど強い）' : '')
    }
    function note(place, n) { return t ? place + 1 + '位' : dai.titleOf(place, n) }
    function drawTags() {
      const g = m.game
      while (tags.length > m.seats.length) tags.pop().root.remove()
      while (tags.length < m.seats.length) {
        const root = el('div', 'cdTag'), talk = el('em'), who = el('b'), count = el('i'), info = el('small')
        talk.hidden = true
        root.append(talk, who, count, info)
        ui.side.append(root)
        tags.push({ root, talk, who, count, info, until: 0 })
      }
      m.seats.forEach((p, i) => {
        const tag = tags[i], on = m.phase === 'play' && g && (g.call ? g.call.s === i : g.turn === i)
        if (t === 2) {
          tag.who.textContent = !p ? '空席' : p.npc !== undefined ? regulars[p.npc].name : p.name
          tag.count.textContent = g && m.coins ? (m.gain ? stage.purse : m.coins)[i] + '枚' : ''
          tag.count.className = 'nkHas'
          tag.info.textContent = neko.tag(i)
          tag.root.className = 'cdTag' + (m.phase === 'play' && g && (g.call ? g.call.s === i : g.turn === i) ? ' on' : '') + (p ? '' : ' free') + (i === seat() ? ' self' : '') + (tag.info.textContent ? ' one' : '')
          return
        }
        const over = m.order?.indexOf(i) ?? -1, done = !t && g ? g.done.indexOf(i) : -1
        tag.who.textContent = !p ? '空席' : p.npc !== undefined ? regulars[p.npc].name : p.name
        tag.count.textContent = g && m.phase !== 'over' && g.count[i] ? g.count[i] : ''
        tag.info.textContent = over >= 0 ? note(over, m.size) : done >= 0 ? done + 1 + '位' : g && !t && g.fallen === i ? '都落ち' : g && !t && g.fouls.includes(i) ? '反則' : g && !t && g.passed[i] ? 'パス' : g && t && g.count[i] === 1 && !g.call ? 'UNO' : g && !t && g.prev ? dai.titleOf(g.prev.indexOf(i), m.size) : ''
        tag.root.className = 'cdTag' + (on ? ' on' : '') + (p ? '' : ' free') + (g && !t && g.passed[i] ? ' pass' : '') + (i === seat() ? ' self' : '') + (tag.info.textContent === 'UNO' ? ' one' : '')
      })
    }
    // Cards that may be played now, alone or with others.
    let kept = { key: '', set: new Set(), list: [] }
    function allowed() {
      const g = m?.game, key = g ? m.rev + ':' + t : ''
      if (kept.key === key) return kept.set
      let list = []
      if (g && m.own && m.phase === 'play' && g.turn === seat()) {
        if (t) { const now = unoGame(); list = uno.playable(now, 0).map(c => [c]) } else list = dai.plays(daiGame(), 0)
      }
      kept = { key, list, set: new Set(list.flat()) }
      return kept.set
    }
    const daiGame = () => ({ n: 1, rules: bitsToRules(m.rules), hands: [m.own.hand], turn: 0, field: m.game.field, rev: m.game.up, back: m.game.back, bind: m.game.bind, fallen: -1 })
    const unoGame = () => ({ hands: [m.own.hand], turn: 0, over: false, call: m.game.call, drew: m.own.drew, pile: [m.game.top], color: m.game.color })
    function ready() {
      if (!chosen.length || !m.own) return false
      return t ? allowed().has(chosen[0]) : !!dai.reading(daiGame(), chosen)
    }
    function play(color) {
      if (!ready() || m.game.turn !== seat()) return
      if (t && uno.colorOf(chosen[0]) < 0 && color === undefined) { wild = chosen[0]; ui.sound?.click(); return draw() }
      if (!t && dai.foul({ ...daiGame() }, chosen) && chosen.length === m.own.hand.length && sure < time) { sure = time + 4; return toast('このまま上がると「反則上がり」です。出すならもう一度押す') }
      send_('play', { ply: m.game.ply, cards: chosen, color })
      wild = null
    }
    function why(c) {
      const g = m.game
      if (t) {
        if (m.own.drew != null) return 'いま引いたカードだけ、すぐ出せます'
        if (uno.valueOf(c) === uno.wild4) return uno.colors[g.color] + 'のカードがあるときは、ワイルドドロー4を出せません'
        const v = uno.valueOf(g.top)
        return uno.colors[g.color] + 'か、' + (v < 10 ? 'おなじ数字の' + v : v < 13 ? 'おなじ「' + uno.words[v - 10] + '」' : 'ワイルド') + 'が出せます'
      }
      const f = g.field
      if (f.kind === 'run') return (g.bind ? dai.suits[g.bind[0]] + 'の、' : '') + 'もっと強い' + f.count + '枚の階段が出せます'
      return (g.bind ? '縛り（' + g.bind.map(s => dai.suits[s]).join('') + '）中。' : '') + (f.rank === 13 ? 'ジョーカーより強いのは、スペードの3だけです' : dai.ranks[f.rank] + 'より強い' + (f.count > 1 ? 'おなじ数字' + f.count + '枚' : 'カード') + 'が出せます')
    }
    function pick(c) {
      ui.sound?.click()
      const mine = m.phase === 'play' && m.game.turn === seat() && !m.game.call
      wild = null
      if (chosen.includes(c)) {
        // A second tap on the only card plays it.
        if (mine && t && ready()) return play()
        chosen = chosen.filter(o => o !== c)
        return draw()
      }
      if (m.phase === 'trade') { if (m.own.give) chosen = [...chosen, c].slice(-m.own.give); return draw() }
      if (t) chosen = [c]
      else {
        chosen = [...chosen, c]
        const f = m.game.field
        if (mine && f && chosen.length <= f.count) {
          // The rest of the set comes along, if there is one with these cards.
          const all = kept.key && allowed() && kept.list.filter(l => chosen.every(o => l.includes(o)))
          if (all?.length) chosen = f.count > 1 ? [...all.sort((a, b) => cost(a) - cost(b))[0]] : [c]
          else chosen = allowed().has(c) ? kept.list.filter(l => l.includes(c)).sort((a, b) => cost(a) - cost(b))[0].slice() : [c]
        } else if (mine && f && chosen.length > f.count) chosen = [c]
      }
      if (mine && !allowed().has(c)) toast(why(c))
      draw()
    }
    const cost = l => l.filter(c => dai.rankOf(c) === 13).length * 10
    function drawHand(turn) {
      const own = m.own?.hand ?? [], up = m.game && !t && m.game.up !== m.game.back, list = t ? own : dai.sorted(own, up), n = list.length
      hand.hidden = !n || m.phase === 'over' || m.phase === 'wait'
      if (hand.hidden) { hand.replaceChildren(); handKey = ''; return }
      const low = innerHeight <= 500, narrow = innerWidth < 600, w = low ? 54 : narrow ? 64 : Math.round(Math.max(86, Math.min(132, innerHeight * .155, innerWidth * .1))), h = Math.round(w * 1.41), room = low ? Math.min(300, innerWidth * .42) : Math.min(1180, innerWidth - (narrow ? 16 : 40)), least = low ? 28 : narrow ? 35 : Math.round(w * .46)
      const per = Math.max(1, Math.floor((room - w) / least) + 1), lines = Math.ceil(n / per), each = Math.ceil(n / lines), rise = Math.round(h * (lines > 2 ? .44 : .60)), lift = low ? 9 : 14
      const can = turn ? allowed() : null, key = list.join() + [w, room]
      if (key !== handKey) {
        handKey = key
        hand.replaceChildren(...list.map(c => {
          const b = el('button', 'cdCard')
          b.style.backgroundImage = `url(${sheet(t).url})`
          b.style.backgroundPosition = place(cellOf(t, c))
          b.setAttribute('aria-label', t ? nameOf(c) : dai.suits[dai.suitOf(c)] + dai.ranks[dai.rankOf(c)])
          b.dataset.card = c
          b.onclick = () => pick(c)
          return b
        }))
        hand.style.height = h + rise * (lines - 1) + lift + 'px'
      }
      ;[...hand.children].forEach((b, i) => {
        const c = list[i], line = Math.floor(i / each), k = i % each, many = Math.min(each, n - line * each), step = many < 2 ? 0 : Math.min(w + 5, (room - w) / (many - 1)), on = chosen.includes(c)
        Object.assign(b.style, { width: w + 'px', height: h + 'px', left: `calc(50% - ${(w + step * (many - 1)) / 2 - k * step}px)`, top: lift + line * rise - (on ? lift : 0) + 'px', zIndex: i })
        b.classList.toggle('sel', on)
        b.classList.toggle('no', !!can && !can.has(c))
        b.setAttribute('aria-pressed', String(on))
      })
    }

    /* ------- before and after a game */
    function drawPanel() {
      const show = m.phase === 'wait' || m.phase === 'over' && time >= shownAt
      sheetBox.hidden = !show
      ui.side.hidden = show || m.phase === 'idle'
      if (!show) return
      const host = m.host === me(), key = JSON.stringify([m.phase, m.seats, m.queue, m.rules, m.size, m.host, m.again, m.order, custom, prize, medals, m.rounds, m.round, m.final])
      if (sheetBox.dataset.key === key) return
      sheetBox.dataset.key = key
      const at = sheetBox.scrollTop
      sheetBox.replaceChildren()
      if (m.phase === 'wait') lobby(host)
      else result(host)
      sheetBox.scrollTop = at
    }
    function lobby(host) {
      const box = sheetBox, people = m.seats.filter(Boolean).length
      box.append(el('h2', '', names[t] + 'のテーブル'))
      const list = el('ul', 'cdSeats')
      m.seats.forEach(p => {
        const li = el('li', p ? '' : 'free')
        if (p) { const img = el('img'); img.alt = ''; img.src = portrait(p); li.append(img, el('b', '', p.id === me() ? p.name + '（あなた）' : p.name)) } else li.append(el('b', '', 'NPCが入ります'))
        list.append(li)
      })
      box.append(list)
      if (t === 2) box.append(el('p', 'cdHint', '4人で遊びます。空いた席にはNPCが入ります'))
      const size = el('div', 'cdSize')
      size.append(el('span', '', '人数'))
      for (let n = fewest; n <= most; n++) {
        const b = button(n + '', () => send_('setup', { size: n }), '', size)
        b.setAttribute('aria-pressed', String(n === m.size))
        b.setAttribute('aria-label', n + '人')
        b.disabled = !host || n < people
      }
      if (t < 2) box.append(size)
      if (t === 2) neko.lobby(box, host)
      else if (t) box.append(el('p', 'cdHint', m.size > 4 ? 'カードは2組、216枚を使います' : 'カードは108枚。最初に7枚ずつ配ります'))
      else {
        const rules = bitsToRules(m.rules), now = custom ? 2 : dai.setOf(rules), row = el('div', 'cdSets')
        ;[...dai.sets, { name: 'カスタム', about: 'ルールをひとつずつ選ぶ' }].forEach((s, i) => {
          const b = button(s.name, () => { custom = i === 2; if (s.rules) send_('setup', { rules: rulesToBits(s.rules) }); draw() }, '', row)
          b.setAttribute('aria-pressed', String((now < 0 ? 2 : now) === i))
          b.disabled = !host
        })
        box.append(row)
        if (now === 2 || now < 0) {
          const all = el('div', 'cdRules')
          for (const o of dai.options) {
            const b = button('', () => send_('setup', { rules: rulesToBits({ ...rules, [o.id]: !rules[o.id] }) }), '', all)
            b.append(el('b', '', o.name), el('small', '', o.about))
            b.setAttribute('aria-pressed', String(rules[o.id]))
            b.disabled = !host
          }
          box.append(all)
        } else box.append(el('p', 'cdHint', dai.sets[now].about + (dai.packs(m.size) > 1 ? '　トランプは2組使います' : '')))
      }
      const row = el('div', 'gtActs')
      box.append(row)
      if (host) button('はじめる', () => send_('start'), 'gtMain', row)
      else box.append(el('p', 'cdHint', (m.seats.find(p => p?.id === m.host)?.name ?? '最初に座った人') + (t === 2 ? 'が「はじめる」を押すと始まります' : 'がルールを決めて、はじめます')))
      if (!served) box.append(el('p', 'cdHint', 'いまは街につながっていないので、NPCだけの練習です。' + (t === 2 ? 'メダルとポイ' : 'ポイ') + 'はもらえません'))
    }
    function result(host) {
      const box = sheetBox, mine = seat(), n = m.size
      if (t === 2) {
        neko.result(box, { prize, medals, off: !served })
        return replies(box, mine, host && m.final)
      }
      const place_ = m.order.indexOf(mine)
      box.append(el('h2', '', mine < 0 ? '対戦終了' : t ? place_ ? place_ + 1 + '位' : '1位！' : dai.titleOf(place_, n) + (place_ ? '' : '！')))
      const list = el('ol', 'cdOrder' + (n > 4 ? ' many' : ''))
      list.style.setProperty('--rows', Math.ceil(n / 2))
      m.order.forEach((s, i) => {
        const p = m.seats[s], li = el('li', s === mine ? 'self' : ''), img = el('img')
        img.alt = ''
        img.src = portrait(p)
        li.append(el('i', '', note(i, n)), img, el('b', '', p.npc !== undefined ? regulars[p.npc].name : p.name))
        if (t) li.append(el('small', '', i ? '残り' + m.game.count[s] + '枚' : 'あがり'))
        if (m.again.includes(p.id)) li.append(el('small', '', 'もう一度'))
        list.append(li)
      })
      box.append(list)
      if (mine >= 0) box.append(el('p', 'cdPrize', prize?.poi ? '賞金　' + prize.poi + 'ポイ！（きょうはあと' + prize.left + '回）' : prize?.full ? 'きょうの賞金は、もう3回もらいました' : prize?.off ? '' : place_ > 1 ? '2位までに入ると、賞金がもらえます' : ''))
      replies(box, mine, host)
    }
    function replies(box, mine, host) {
      const row = el('div', 'gtActs')
      box.append(row)
      if (mine >= 0) {
        const wait = m.again.includes(me())
        button(wait ? 'みんなの返事を待っています' : t === 2 && !m.final ? '次の対戦へ' : 'もう一度', () => send_('again'), 'gtMain', row).disabled = wait
        if (host) button(t === 2 ? '回数を変える' : 'ルールを変える', () => send_('setup'), '', row)
      }
    }
    function rules() {
      if (t === 2) return panel('ネコジャラの遊び方', neko.about() + '<h3>賞金</h3><p>上がるたびに8ポイ、リーチして上がると10ポイ。1日3回までもらえます。</p><p>順番がきて25秒たつと自動で進みます。2回続くと、NPCに代わります。</p>')
      panel(names[t] + 'の遊び方', t ? `<p>手札を先になくした人の勝ちです。順番に、場のカードと<b>同じ色</b>か<b>同じ数字・記号</b>のカードを1枚出します。出せないときは山から1枚引きます。引いたカードが出せるなら、すぐ出せます。</p>
        <table class="gtTable"><tr><td>スキップ</td><td>次の人の番を飛ばす</td></tr><tr><td>リバース</td><td>順番が逆まわりになる</td></tr><tr><td>ドロー2</td><td>次の人は2枚引いて、番もお休み</td></tr><tr><td>ワイルド</td><td>いつでも出せて、色を決められる</td></tr><tr><td>ワイルドドロー4</td><td>色を決めて、次の人は4枚引いてお休み。場の色のカードを持っているときは出せない</td></tr></table>
        <h3>UNO！</h3><p>残り1枚になったら、出てくる「UNO！」を3秒以内に押します。押し忘れると、自動で2枚引きます。NPCもたまに忘れます。</p>`
        : `<p>手札を先になくした人の勝ちです。場のカードより<b>強いカード</b>を、同じ枚数で出します。出せない・出したくないときはパス。パスすると、場が流れるまでお休みです。全員がパスすると場が流れて、最後に出した人から始めます。</p><p>強さは　3・4・5・6・7・8・9・10・J・Q・K・A・2　の順です。</p>
        <table class="gtTable">${dai.options.map(o => `<tr${m && !bitsToRules(m.rules)[o.id] ? ' class="cdOff"' : ''}><td>${o.name}</td><td>${o.about}</td></tr>`).join('')}</table><small>うすい字のルールは、いまは使っていません。</small>`)
      const box = document.querySelector('#contents')
      box?.insertAdjacentHTML('beforeend', '<h3>賞金</h3><p>1位は人数＋4ポイ、2位は4ポイ。大貧民とUNOで、それぞれ1日3回までもらえます。</p><p>順番がきて25秒たつと自動で進みます。2回続くと、NPCに代わります。</p>')
    }
    // Leaving in the middle hands the cards to a resident: asked twice.
    function exit() {
      if (seat() >= 0 && (m.phase === 'play' || m.phase === 'trade') && (t === 2 || m.game.count[seat()]) && !(sure > time)) { sure = time + 4; return toast('対戦のとちゅうです。もう一度押すと席を立ち、NPCが引き継ぎます') }
      leave()
    }
    const v = new T.Vector3()
    function label() {
      const slots = stage.seats
      tags.forEach((tag, i) => {
        if (tag.until && time > tag.until) { tag.until = 0; tag.talk.hidden = true }
        const c = slots[i], mine = i === chair
        if (!c || mine && m.phase !== 'wait') { tag.root.style.visibility = mine && !tag.talk.hidden ? '' : 'hidden' } else tag.root.style.visibility = ''
        if (!c) return
        if (mine) { tag.root.style.transform = `translate(-50%,-100%) translate(${innerWidth / 2}px,${ui.bar.getBoundingClientRect().top - 4}px)`; return }
        // Who sits on the near side of a long table has the name on its edge, not under the own hand.
        const near = stage.before?.(i) ? .40 : 0
        v.set(c.x + Math.sin(c.dir) * (near || .1), near ? .79 : .98, c.z + Math.cos(c.dir) * (near || .1))
        // Beside the far corners of the table, where no tiles lie.
        if (t === 2 && shot) { const side = c.x * Math.cos(shot.yaw) - c.z * Math.sin(shot.yaw), far = Math.abs(side) > .1 ? .50 : .56; v.set(Math.cos(shot.yaw) * side * .56 - Math.sin(shot.yaw) * far, .82, -Math.sin(shot.yaw) * side * .56 - Math.cos(shot.yaw) * far) }
        stage.group.localToWorld(v).project(ui.camera)
        // Measured only when the words change, so that a long one stays on the screen too.
        const said = tag.who.textContent + tag.count.textContent + tag.info.textContent + (tag.talk.hidden ? '' : tag.talk.textContent) + innerWidth
        if (tag.said !== said) { tag.said = said; tag.half = Math.max(46, Math.max(tag.root.offsetWidth, tag.talk.hidden ? 0 : tag.talk.offsetWidth) / 2 + 5) }
        const x = Math.max(tag.half, Math.min(innerWidth - tag.half, (v.x + 1) / 2 * innerWidth)), y = Math.max(74, (1 - v.y) / 2 * innerHeight)
        tag.root.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`
      })
    }
    let looked = ''
    // Only what hangs from the ceiling is left out as long as the eye itself is in the room.
    const inRoom = p => p.x > -6.6 && p.z > -97.7 && p.z < -82.3
    return {
      camera: ui.camera,
      open(machine) {
        t = machine.table
        stage = machine.unit
        open = true
        m = null
        Object.assign(ui.root.dataset, { game: cardGames[t].id })
        neko.reset()
        chosen = []; wild = null; prize = null; medals = null; chair = -1; sure = 0; handKey = ''; sheetBox.dataset.key = ''; shot = null
        home = { x: player.x, z: player.z, dir: player.dir }
        ui.open(stage.group, 0)
        ui.sound?.play('off')
        choice.hidden = true
        const now = states[t] ?? { t, phase: 'idle', size: fewest, seats: [], queue: [], game: null, rules: 0 }
        update({ ...now })
        send_('sit')
      },
      close() {
        open = false
        send(t, 'leave')
        const slot = chair >= 0 ? stage.slots[chair] : null
        player.seat = null
        Object.assign(player, slot ? { x: slot.x, z: slot.z } : { x: home.x, z: home.z }, { action: 'idle' })
        stage.watch(half, -1, false)
        for (const tag of tags) tag.root.remove()
        tags = []
        ui.close()
      },
      frame(now, dt) {
        time = now
        if (!m) return
        neko.tick(now)
        // The numbers follow the coins on the table.
        if (t === 2 && m.gain) tags.forEach((tag, i) => { const n = stage.purse[i] + '枚'; if (tag.count.textContent !== n) tag.count.textContent = n })
        const size = innerWidth + 'x' + innerHeight
        if (size !== looked) { looked = size; draw() }
        aim()
        if (m.phase === 'over' && sheetBox.hidden && time >= shownAt) drawPanel()
        const left = m.limit && m.left ? Math.max(0, m.left - (performance.now() - m.at)) : 0
        clockBar.style.transform = `scaleX(${left ? left / m.limit : 0})`
        const s = m.phase === 'wait' && left ? 'あと' + Math.ceil(left / 1000) + '秒ではじまります' : m.phase === 'over' && left ? (t === 2 && !m.final ? '次の対戦まで、あと' : '返事は、あと') + Math.ceil(left / 1000) + '秒' : ''
        if (s !== told && (m.phase === 'wait' || m.phase === 'over')) { told = s; text.textContent = s; say.hidden = !s }
        ui.frame(now, dt, { x: 0, y: shot.y, z: shot.z, w: shot.w, d: shot.d, h: shot.h, rise: shot.rise, yaw: shot.yaw, clear: inRoom(ui.camera.position) ? innerHeight <= 500 ? 1.3 : 1.75 : shot.clear, pace: 5 })
        label()
      },
      click() { choice.hidden = true },
      key(e) {
        if (e.code === 'Escape') return exit()
        const list = [...hand.children]
        if (['ArrowLeft', 'ArrowRight'].includes(e.code) && list.length) {
          e.preventDefault()
          const i = list.indexOf(document.activeElement)
          return list[(i + (e.code === 'ArrowLeft' ? -1 : 1) + list.length) % list.length].focus()
        }
        if (e.repeat) return
        if (t === 2) return neko.key(e)
        if (e.code === 'KeyU' && m?.game?.call?.s === seat()) return send_('uno')
        if (e.code === 'KeyP' && !t && m?.phase === 'play' && m.game.turn === seat() && m.game.field) return send_('pass', { ply: m.game.ply })
        if (e.code === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); if (m?.phase === 'play') play() }
      },
      look: () => t === 2 ? { t, m, chair, stage, states, ...neko.look() } : { t, m, chair, chosen, allowed: [...allowed()], stage, states },
      set(q) { if (q.pick) pick(q.pick); if (q.play) play(q.color); if (q.send) send_(...q.send) },
    }
  }
  return { connect, disconnect, receive, tick, game, states }
}
