// Playing shogi in the shrine precinct: lobby, seats, the view from the player's side,
// tapping, the clock-free opponent and matches with people in town.
import { dress } from './money.js'
import { T } from './art.js'
import { seated, sitDown } from './seating.js'
import { Board, base, describe, dropOf, encode, fromOf, move, names, resign, square, start, startGame, toOf, upOf, PAWN } from './shogi.js'
import { choose } from './shogi-mind.js'
import { site, cw, cd, handSpot, moveTime } from './shogi-view.js'
import { t as translate } from './language.js'

const $ = id => document.getElementById(id)
const tilt = .33
// Whoever looks on from elsewhere stands behind the third stool, inside the fence.
export const watcher = { x: site.x - 1.9, z: site.z + .35, dir: Math.PI / 2 }
export const roster = [
  ['まめ', 'やさしい', ['えーっと、ここ！', 'その駒、かっこいいね。', 'むむむ…。'], 'やった、勝っちゃった！ もう一回やろう。', '負けちゃった。強いね！'],
  ['ちどり', 'ふつう', ['ここが気になってたの。', 'ふふ、どうする？', 'いい手だと思うな。'], '楽しかった。またお相手してね。', 'お見事。参りました。'],
  ['灯台守', '強い', ['…そこか。', '海を見るように、盤を見るんだ。', 'ゆっくり考えな。'], 'いい将棋だった。また来な。', '…参った。大したもんだ。'],
]
function add(parent, tag, text, click) {
  const node = document.createElement(tag)
  node.textContent = text
  if (click) node.onclick = click
  parent.append(node)
  return node
}
const action = (root, text, id, fn) => {
  const b = add(root, 'button', text, fn)
  b.id = id
  return b
}
const read = key => { try { return JSON.parse(localStorage.getItem(key)) } catch { return null } }
const write = (key, value) => { try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)) } catch {} }
function record(name, level, result) {
  const key = 'gikorave.shogi.v1.' + name + '.' + level, saved = read(key)
  const stats = [0, 1, 2].map(i => Number.isSafeInteger(saved?.[i]) ? saved[i] : 0)
  if (result != null) { stats[result]++; write(key, stats) }
  return stats[0] + '勝 ' + stats[1] + '敗 ' + stats[2] + '分'
}
// A game is kept as its moves and played through again, so a damaged record is dropped.
const shelf = name => 'gikorave.shogi.game.v1.' + name
export function restore(saved) {
  if (!saved || ![0, 1, 2].includes(saved.level) || ![1, 2].includes(saved.me) || !Array.isArray(saved.moves) || !saved.moves.length) return null
  const past = [startGame()]
  for (const m of saved.moves) {
    const next = move(past.at(-1), m)
    if (!next) return null
    past.push(next)
  }
  return past.at(-1).turn ? { level: saved.level, me: saved.me, past } : null
}

// One worker for the page. Without it the same search runs here, for a shorter time.
let worker, asked = 0
const waiting = new Map()
function ask(game, level, time) {
  const id = ++asked
  if (worker === undefined) {
    try {
      worker = typeof embeddedMind === 'undefined' ? null : new Worker(URL.createObjectURL(new Blob([embeddedMind], { type: 'text/javascript' })))
      if (worker) {
        worker.onmessage = ({ data }) => { waiting.get(data.id)?.done(data.move); waiting.delete(data.id) }
        worker.onerror = e => {
          e.preventDefault?.()
          worker = null
          for (const w of waiting.values()) w.here()
          waiting.clear()
        }
      }
    } catch { worker = null }
  }
  return new Promise(done => {
    const here = () => setTimeout(() => done(choose(game, level, { time: Math.min(time ?? 500, 500) })), 30)
    if (!worker) return here()
    waiting.set(id, { done, here })
    worker.postMessage({ id, game, level, time })
  })
}

// Wood on wood: a short knock with the ring of a thick board under it.
function knock(c, level, hard) {
  if (!c || !level || c.state !== 'running') return
  const t = c.currentTime + .01, out = c.createGain()
  out.gain.value = level * (hard ? .62 : .4)
  out.connect(c.destination)
  for (const [f, a, d] of [[1650, .5, .035], [930, .55, .06], [310, .5, .11]]) {
    const o = c.createOscillator(), g = c.createGain()
    o.frequency.setValueAtTime(f * 1.06, t)
    o.frequency.exponentialRampToValueAtTime(f, t + .02)
    g.gain.setValueAtTime(a, t)
    g.gain.exponentialRampToValueAtTime(.0005, t + d)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + d + .02)
  }
}

export function shogiUI({ world, board, player, online, panel, toast, prepare, sound, volume, won: paid = () => '' }) {
  const dialog = $('modal')
  const seats = world.seats.filter(s => s.kind === '腰掛け' && Math.abs(s.center.x - site.x) < .2 && Math.abs(s.center.z - site.z) < 1.4).sort((a, b) => b.center.z - a.center.z)
  const height = board.group.position.y + .527
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 4.7, 40)
  // Nobody is drawn in this view: heads would cover the board.
  camera.table = camera.compact = true
  const root = document.createElement('section')
  root.id = 'shogi'
  root.hidden = true
  root.innerHTML = `<section id="shogiInfo" class="glass"><div id="shogiNames"></div><div id="shogiTurn" role="status"></div>
    <div id="shogiKeys"><button id="shogiHint">ヒント</button><button id="shogiUndo">待った</button><button id="shogiResign">投了</button><button id="shogiExit">やめる</button></div></section>
    <div id="shogiSpace"><div id="shogiCells" aria-label="将棋盤"></div><div id="shogiHands" aria-label="持ち駒"></div>
    <div id="shogiAsk" class="glass" hidden role="dialog" aria-label="成りますか"><span>成りますか？</span><button id="shogiUp">成る</button><button id="shogiStay">成らない</button></div></div>
    <div id="shogiLine" class="glass" aria-live="polite"></div>`
  document.body.append(root)
  const cells = Array.from({ length: 81 }, (_, i) => add($('shogiCells'), 'button', '', () => tap(session?.view === 2 ? 80 - i : i)))
  const hands = [0, 1].map(side => [0, 1, 2, 3, 4, 5, 6, 7].map(kind => kind ? add($('shogiHands'), 'button', '', () => pick(side, kind)) : null))
  let server = null, self = null, session, pending = false, lastResult, lastInvite, first = 1, question
  const side = m => m?.players.findIndex(p => p.id === self) + 1 || 0
  const send = (act, extra) => {
    if (online.shogi({ act, id: server?.id, ...extra })) return true
    toast('街への接続が必要です')
    return false
  }

  /* ---------- lobby */
  function directory() {
    const b = $('shogiLink')
    if (!b) return
    b.textContent = '将棋　' + (server?.game ? server.game.turn ? '対局中・観戦' : '対局終了' :
      server?.invite === self && self ? '招待が届いています' : server ? '対戦相手を募集中' : 'NPC対戦・相手募集') + ' →'
    b.onclick = lobby
  }
  function lobby() {
    if (player.gallery) return toast('先に展望台から降りてください')
    if (player.ticket) return toast('先に船を降りてください')
    panel('神社の将棋', '<section id="shogiLobby"></section>')
    const box = $('shogiLobby'), m = server
    add(box, 'small', '駒をタップすると、動ける場所が光ります。動かせない手は選べないので、反則にはなりません。終わると元の場所に戻ります。')
    if (player.room !== 'jinja') add(box, 'small', '神社へ移ると、今の場所での配信と受信は終了します。')
    if (m && !m.game) {
      const mine = side(m)
      add(box, 'h3', mine ? '相手を待っています' : m.players[0].name + ' が対局を募集中')
      if (mine) {
        add(box, 'p', (m.invite ? '招待への返事を待っています。' : 'ルーラからも参加できます。') + '募集は2分間です。閉じると取り消します。')
        action(box, '募集を取り消す', 'shogiCancel', () => send('leave'))
      } else if (!m.invite || m.invite === self) {
        action(box, '対戦する', 'shogiJoin', () => send('join')).className = 'main'
        if (m.invite) action(box, '招待を断る', 'shogiDecline', () => send('leave'))
      } else add(box, 'small', 'ほかの人を招待中です。')
    } else if (m?.game) {
      add(box, 'h3', m.players.map(p => p.name).join(' 対 '))
      if (!m.game.turn) {
        add(box, 'p', '対局終了　' + m.game.end)
        if (side(m)) rematch(box)
      } else action(box, side(m) ? '対局に戻る' : '観戦する', 'shogiWatch', () => begin(m)).className = 'main'
    } else if (self) {
      add(box, 'h3', 'プレイヤーと対戦')
      action(box, '対戦相手を募集する', 'shogiOffer', () => send('offer')).className = 'main'
      const peers = online.opponents()
      if (peers.length) {
        const row = add(box, 'div', '')
        row.className = 'inviteRow'
        const list = add(row, 'select', '')
        list.setAttribute('aria-label', '招待する相手')
        for (const [id, name] of peers) list.add(new Option(name, id))
        action(row, '招待する', 'shogiInvite', () => send('offer', { invite: list.value }))
      }
    } else add(box, 'small', '一人用です。街に接続すると対人戦ができます。')
    if (side(m)) return
    const saved = restore(read(shelf(player.name)))
    if (saved) {
      add(box, 'h3', '途中の対局')
      const b = action(box, '', 'shogiResume', () => begin(null, saved.level, saved))
      b.className = 'main'
      add(b, 'strong', roster[saved.level][0] + 'との続きから')
      add(b, 'small', saved.past.length - 1 + '手まで')
    }
    add(box, 'h3', 'NPCと対戦')
    const row = add(box, 'div', '')
    row.className = 'sides'
    const turns = [[1, '自分が先手'], [2, '相手が先手']].map(([n, text]) => {
      const b = add(row, 'button', text, () => { first = n; turns.forEach(([k, o]) => o.setAttribute('aria-pressed', String(k === n))) })
      b.setAttribute('aria-pressed', String(first === n))
      return [n, b]
    })
    roster.forEach(([name, strength], i) => {
      const b = action(box, '', 'shogiNpc' + i, () => begin(null, i))
      add(b, 'strong', name + '　' + strength)
      add(b, 'small', record(player.name, i))
    })
    action(box, '駒の動かし方', 'shogiRules', rules)
  }
  function rules() {
    panel('駒の動かし方', '<section id="shogiHelp"></section>')
    const box = $('shogiHelp')
    add(box, 'p', '相手の玉を、次に必ず取れる形（詰み）にすると勝ちです。取った駒は持ち駒になり、空いたマスに打てます。相手の陣（奥の3段）に入る・出る・中で動くとき、金と玉以外は成れます。')
    const grid = add(box, 'div', '')
    grid.className = 'kinds'
    const b = new Board('9/9/9/9/9/9/9/9/9 b - 1')
    for (const [p, note] of [[8, '玉'], [7, '飛（成ると龍）'], [6, '角（成ると馬）'], [5, '金'], [4, '銀'], [3, '桂'], [2, '香'], [1, '歩'], [15, '龍'], [14, '馬'], [9, 'と・成香・成桂・成銀']]) {
      const item = add(grid, 'figure', ''), s = add(item, 'div', ''), size = [6, 7, 14, 15, 2].includes(p) ? 7 : 5, mid = size >> 1
      s.className = 'steps'
      s.style.gridTemplateColumns = `repeat(${size},1fr)`
      if (size > 5) s.classList.add('wide')
      b.cells.fill(0)
      b.cells[49 - 9] = p
      const goes = new Set(b.moves().map(toOf))
      for (let y = -mid; y <= mid; y++) for (let x = -mid; x <= mid; x++) {
        const c = add(s, 'i', !x && !y ? names[p][0] : '')
        if (goes.has(40 + y * 9 + x)) c.className = 'on'
      }
      add(item, 'figcaption', note)
    }
    add(box, 'p', 'できない手　同じ筋に自分の歩を2枚置く（二歩）、打った歩でそのまま詰ませる（打ち歩詰め）、先に動けない所へ置く、王手を受けずにほかの手を指す。')
    add(box, 'p', '同じ局面が4回出ると引き分け（千日手）。王手を続けて4回になったときは、王手をしていた側の負けです。400手でも引き分けにします。')
    action(box, '戻る', 'shogiBack', lobby)
  }
  function rematch(box) {
    const wait = server.again.includes(self)
    action(box, wait ? '再戦の返事を待っています' : 'もう一度指す', 'shogiAgain', () => send('again')).disabled = wait
    action(box, '席を空ける', 'shogiFree', () => dialog.close())
  }

  /* ---------- a game */
  function begin(match, level, saved) {
    if (session) release()
    dialog.close()
    lastResult = null
    const npc = !match, me = match ? side(match) : saved?.me ?? first
    const people = match ? match.players.map(p => p.name) : me === 1 ? [player.name, roster[level][0]] : [roster[level][0], player.name]
    const { x, z, dir, seat, action: was, room } = player
    const back = { x, z, dir, seat, room, swim: player.swim, action: was === 'walk' ? 'idle' : was }
    player.swim = undefined
    player.room = 'jinja'
    const own = seats[(me || 1) - 1]
    if (me) {
      sitDown(player, own)
      player.seat = seated(own, 1)
    } else if (room !== 'jinja') Object.assign(player, { ...watcher, seat: null, action: 'idle' })
    const restoreRoom = prepare()
    session = { chatOpen: !$('log').hidden, me, npc, level, people, back, restoreRoom, id: match?.id, view: me || 1, past: saved?.past ?? [match?.game ?? startGame()], held: null, talk: 0 }
    document.body.classList.add('atTable')
    if (session.chatOpen) $('fold').click()
    root.hidden = false
    $('shogiHint').hidden = $('shogiUndo').hidden = !npc
    $('shogiResign').hidden = !me
    $('shogiExit').textContent = me ? npc ? '中断' : 'やめる' : '観戦を終える'
    layout()
    update(session.past.at(-1), null, saved ? '続きから始めます。' : null)
  }
  function release() {
    if (!session) return
    const { back, restoreRoom, chatOpen } = session
    Object.assign(player, back)
    session = null
    pending = false
    closeAsk()
    root.hidden = true
    document.body.classList.remove('atTable')
    if (chatOpen === $('log').hidden) $('fold').click()
    board.pose(false, false)
    board.show(server?.game?.at || startGame().at)
    restoreRoom()
  }
  const now = () => session.past.at(-1)
  const keep = () => write(shelf(player.name), session.past.length > 1 ? { level: session.level, me: session.me, moves: session.past.slice(1).map(g => g.last) } : null)
  function result() {
    const { level, people, me, npc, past } = session, game = past.at(-1), won = game.winner
    const title = !won ? '引き分け' : !me ? people[won - 1] + ' の勝ち' : won === me ? 'あなたの勝ち！' : 'あなたの負け'
    if (npc) write(shelf(player.name), null)
    release()
    panel(title, '<section id="shogiEnd"></section>')
    const box = $('shogiEnd')
    add(box, 'h3', '☗ ' + people[0] + '　対　' + people[1] + ' ☖')
    add(box, 'p', game.ply + '手　' + game.end + (won && game.end === '詰み' ? '。' + people[2 - won] + ' の玉は、どこへ逃げても取られてしまいます。' : ''))
    if (npc) {
      const them = roster[level]
      add(box, 'p', them[0] + '「' + (!won ? 'いい勝負だったね。' : won === me ? them[4] : them[3]) + '」')
      add(box, 'small', '対戦成績　' + record(player.name, level, !won ? 2 : won === me ? 0 : 1))
      const thanks = won && won === me && paid(level)
      if (thanks) dress(add(box, 'p', thanks)).className = 'thanks'
      action(box, 'もう一度指す', 'shogiAgain', () => begin(null, level)).className = 'main'
      action(box, 'ほかの相手をえらぶ', 'shogiOther', lobby)
    } else if (me && server) {
      lastResult = server.id
      rematch(box)
    }
  }
  function stop(sure = true) {
    if (!session) return
    const { npc, me, id } = session, game = now()
    if (sure && !game.turn) return result()
    if (sure && !npc && me && !confirm(translate('対局を途中でやめますか？'))) return
    if (id && me) send('leave')
    release()
    if (sure && npc && game.ply) toast('続きは盤の「途中の対局」から指せます')
  }
  $('shogiExit').onclick = () => stop()
  $('shogiResign').onclick = () => {
    if (!session?.me || !now().turn || !confirm(translate('負けを認めて、対局を終えますか？'))) return
    if (session.npc) update(resign(now(), session.me), null, '投了しました。')
    else pending = send('resign', { ply: now().ply })
  }
  $('shogiUndo').onclick = () => {
    const s = session
    if (!s?.npc || s.busy) return
    const n = s.past.length - (now().turn === s.me ? 2 : 1)
    if (n < 1 || (s.me === 2 && n < 2)) return
    s.past.length = n
    s.think = null
    keep()
    update(now(), null, '一手戻しました。')
  }
  $('shogiHint').onclick = async () => {
    const s = session, game = now()
    if (!s?.npc || s.busy || game.turn !== s.me || s.hinting) return
    s.hinting = true
    say('考え中…')
    controls()
    const m = await ask(game, 2, 900)
    if (session !== s) return
    s.hinting = false
    if (now() !== game) return
    s.hint = m
    say('ヒント　' + describe({ last: m }, game) + '。光っている駒を動かします。')
    controls()
  }
  dialog.addEventListener('close', () => {
    if (dialog.open || session || !side(server)) return
    if ($('shogiLobby') || $('shogiEnd')) send('leave')
  })
  const say = text => { $('shogiLine').textContent = text }
  function update(game, previous, note) {
    const s = session
    pending = false
    closeAsk()
    if (previous) s.past.push(game)
    else s.past[s.past.length - 1] = game
    s.held = s.hint = null
    s.busy = !!previous
    s.until = performance.now() + (previous ? moveTime * 1000 : 0) + (game.turn ? 60 : 1300)
    s.think = null
    board.show(game.at, previous?.at, game.last)
    if (previous) {
      const text = describe(game, previous), mover = previous.turn
      if (s.npc && mover !== s.me) {
        const lines = roster[s.level][2], talk = game.ply % 6 < 2 ? '　' + s.people[mover - 1] + '「' + lines[(game.ply / 6 | 0) % 3] + '」' : ''
        note = text + (game.check ? '　王手！' : talk)
      } else note = text + (game.check ? '　王手！' : '')
      s.knock = performance.now() + moveTime * 560
      s.hard = game.taken || game.check
    }
    if (s.npc && s.past.length > 1 && game.turn) keep()
    say(note ?? (!game.turn ? game.end : s.me ? (game.turn === s.me ? 'あなたからです。' : s.people[game.turn - 1] + 'からです。') + '駒をタップしてください。' : '観戦中です。'))
    controls()
  }
  const legal = () => {
    const s = session, game = now()
    if (s.legal?.at !== game.at) s.legal = { at: game.at, list: new Board(game.at).legal() }
    return s.legal.list
  }
  const myTurn = () => !!session?.me && now().turn === session.me && !pending && !session.busy
  function pick(who, kind) {
    const s = session
    if (!myTurn() || who !== s.me - 1 || !new Board(now().at).hands[who][kind]) return
    closeAsk()
    s.held = s.held === 81 + kind ? null : 81 + kind
    explain()
  }
  function explain() {
    const s = session
    board.hold(s.held)
    if (s.held != null && !legal().some(m => fromOf(m) === s.held)) say(now().check ? '王手を防ぐ手ではありません。ほかの駒を選んでください。' : 'この駒は、今は動かせません。')
    else if (s.held != null) say('行き先をタップしてください。もう一度タップすると、選び直せます。')
    controls()
  }
  function tap(s81) {
    const s = session
    if (!myTurn()) return
    const game = now(), b = new Board(game.at), sign = s.me === 1 ? 1 : -1
    closeAsk()
    if (b.cells[s81] * sign > 0) {
      s.held = s.held === s81 ? null : s81
      return explain()
    }
    if (s.held == null) return
    const list = legal().filter(m => fromOf(m) === s.held && toOf(m) === s81)
    if (!list.length) {
      const possible = b.moves(), pawn = s.held === 81 + PAWN
      say(pawn && !b.cells[s81] && Array.from({ length: 9 }, (_, r) => b.cells[r * 9 + s81 % 9]).includes(sign) ? 'この筋にはもう歩があります（二歩）。' :
        possible.some(m => fromOf(m) === s.held && toOf(m) === s81) ? game.check ? '王手を防ぐ手ではありません。' : pawn ? '打った歩で詰ませることはできません（打ち歩詰め）。' : 'そこへ動かすと、自分の玉が取られてしまいます。' : 'そこへは動かせません。')
      return
    }
    if (list.length === 1) return play(list[0])
    question = list
    const box = $('shogiAsk'), cell = cells[s.view === 2 ? 80 - s81 : s81].getBoundingClientRect(), r = $('shogiSpace').getBoundingClientRect()
    box.hidden = false
    const w = box.offsetWidth, h = box.offsetHeight, below = cell.bottom + 8 + h < r.bottom
    box.style.left = Math.max(4, Math.min(r.width - w - 4, cell.x + cell.width / 2 - r.x - w / 2)) + 'px'
    box.style.top = (below ? cell.bottom + 8 - r.y : cell.y - 8 - h - r.y) + 'px'
    $('shogiUp').focus()
  }
  function closeAsk() { question = null; $('shogiAsk').hidden = true }
  $('shogiUp').onclick = () => question && play(question.find(upOf))
  $('shogiStay').onclick = () => question && play(question.find(m => !upOf(m)))
  function play(m) {
    const s = session, game = now(), next = move(game, m)
    closeAsk()
    if (!next) return
    if (s.npc) return update(next, game)
    s.held = null
    board.hold(null)
    pending = send('move', { ply: game.ply, at: m })
    controls()
  }
  function controls() {
    const s = session, game = now(), b = new Board(game.at), mine = myTurn(), sign = s.me === 2 ? -1 : 1
    const goes = mine && s.held != null ? new Set(legal().filter(m => fromOf(m) === s.held).map(toOf)) : new Set()
    const king = game.check ? b.kings[game.turn === 2 || (!game.turn && game.winner === 1) ? 1 : 0] : -1
    cells.forEach((node, i) => {
      const at = s.view === 2 ? 80 - i : i, c = b.cells[at], own = c * sign > 0
      node.disabled = !mine
      node.className = [goes.has(at) && (c ? 'take' : 'go'), s.held === at && 'held', game.ply && toOf(game.last) === at && 'last', game.ply && !dropOf(game.last) && fromOf(game.last) === at && 'left',
        king === at && 'danger', s.hint != null && (toOf(s.hint) === at ? 'hint to' : fromOf(s.hint) === at && 'hint')].filter(Boolean).join(' ')
      node.setAttribute('aria-label', square(at) + ' ' + (c ? (s.me ? own ? '自分の' : '相手の' : c > 0 ? '先手の' : '後手の') + names[Math.abs(c)] : '空き') + (goes.has(at) ? ' 動けます' : ''))
    })
    hands.forEach((list, who) => list.forEach((node, kind) => {
      if (!node) return
      const n = b.hands[who][kind]
      node.hidden = !n
      node.disabled = !mine || who !== s.me - 1
      node.className = [s.held === 81 + kind && who === s.me - 1 && 'held', s.hint != null && who === s.me - 1 && fromOf(s.hint) === 81 + kind && 'hint'].filter(Boolean).join(' ')
      node.replaceChildren()
      if (n > 1) add(node, 'b', n).style.setProperty('--edge', .028 + Math.min(.0065 * (n - 1), kind === 1 && !s.thin ? .065 : .017))
      node.setAttribute('aria-label', (s.me ? who === s.me - 1 ? '自分の' : '相手の' : who ? '後手の' : '先手の') + '持ち駒 ' + names[kind] + ' ' + n + '枚')
    }))
    const line = $('shogiNames')
    line.replaceChildren()
    s.people.forEach((name, i) => {
      const o = add(line, 'div', '')
      o.classList.toggle('current', game.turn === i + 1)
      add(o, 'b', i ? '☖' : '☗')
      add(o, 'span', name).title = (i ? '後手 ' : '先手 ') + name
    })
    $('shogiTurn').textContent = (s.me ? '' : '観戦中　') + (!game.turn ? game.end : (game.check ? '王手　' : '') + (game.turn === s.me ? 'あなたの番' : s.people[game.turn - 1] + (s.npc ? ' が考え中…' : ' の番'))) + (game.ply ? '　' + game.ply + '手' : '')
    $('shogiHint').disabled = !mine || !!s.hinting
    $('shogiUndo').disabled = !s.npc || s.busy || !game.turn || s.past.length - (game.turn === s.me ? 2 : 1) < (s.me === 2 ? 2 : 1)
    $('shogiResign').disabled = !game.turn
  }

  /* ---------- messages from the relay */
  function receive(m, id, reason) {
    self = id
    const previous = server
    server = m
    directory()
    if (m?.invite === self && self && lastInvite !== m.id) {
      lastInvite = m.id
      toast(m.players[0].name + ' から将棋の招待です。ルーラから参加できます')
    }
    // A late answer must not pull someone in after closing the lobby.
    if (m && !m.game && side(m) && !(dialog.open && $('shogiLobby'))) send('leave')
    if (session?.npc) return
    if (!m) {
      if (session && !now().turn) result()
      else if (session) release()
      if (previous && reason && (side(previous) || lastResult || (dialog.open && $('shogiLobby')))) toast(reason)
      if (lastResult && $('shogiEnd')) {
        $('shogiAgain')?.remove()
        $('shogiFree')?.remove()
        lastResult = null
      }
      board.show(startGame().at)
    } else if (m.game?.turn && (side(m) || session?.id)) {
      if (!session || m.id !== session.id) begin(m)
      else follow(m.game)
      return
    } else if (session && m.game && !m.game.turn && now().turn) return follow(m.game)
    else if (!session) board.show(m.game?.at || startGame().at, m.game && previous?.game?.ply === m.game.ply - 1 ? previous.game.at : undefined, m.game?.last)
    if (lastResult && m?.id === lastResult && $('shogiEnd')) {
      $('shogiAgain')?.remove()
      $('shogiFree')?.remove()
      rematch($('shogiEnd'))
    }
    if (dialog.open && $('shogiLobby')) lobby()
  }
  function follow(game) {
    const old = now()
    update(game, game.ply === old.ply + 1 ? old : null, game.end === '投了' ? session.people[2 - game.winner] + ' が投了しました。' : undefined)
  }

  /* ---------- picture */
  const bounds = new T.Box3(new T.Vector3(site.x - .75, height - .53, site.z - .5), new T.Vector3(site.x + .75, height + .1, site.z + .5)), hit = new T.Vector3()
  const prompt = { label: '将棋を指す', use: lobby }
  const distance = () => Math.hypot(player.x - site.x, player.z - site.z)
  function frame(t, dt, night) {
    board.tick(dt, night, !!session)
    const s = session
    if (!s) return
    if (s.knock && t >= s.knock) {
      s.knock = 0
      knock(sound(), volume(), s.hard)
    }
    if (t < s.until) return
    if (s.busy) { s.busy = false; if (now().turn) controls() }
    const game = now()
    if (!game.turn) return result()
    if (s.npc && game.turn !== s.me && !s.think) {
      const token = s.think = {}, since = performance.now()
      ask(game, s.level).then(m => {
        // Never answer in an instant; it should feel like somebody sitting there.
        setTimeout(() => { if (session === s && s.think === token && now() === game) update(move(game, m), game) }, Math.max(0, 650 - (performance.now() - since)))
      })
    }
  }
  function layout() {
    if (!session) return
    const r = $('shogiSpace').getBoundingClientRect(), c = Math.cos(tilt)
    if (!r.width || !r.height) return
    // Stands beside the board when there is room, else a tray at either end.
    const plans = [[1.50, .87 * c + .05, false], [.83, 1.235 * c + .03, true]].map(([w, h, thin]) => ({ thin, scale: Math.min(r.width / w, r.height / h) }))
    const { thin, scale } = plans[0].scale >= plans[1].scale ? plans[0] : plans[1], turn = session.view === 2 ? -1 : 1
    board.pose(thin, cw * scale < 50)
    $('shogiHands').style.setProperty('--unit', scale + 'px')
    if (session.thin !== thin) {
      session.thin = thin
      controls()
    }
    camera.position.set(site.x, height + 5 * c, site.z + turn * 5 * Math.sin(tilt))
    camera.up.set(0, 0, -turn)
    camera.lookAt(site.x, height, site.z)
    const grid = $('shogiCells')
    grid.style.width = 9 * cw * scale + 'px'
    grid.style.height = 9 * cd * c * scale + 'px'
    hands.forEach((list, who) => list.forEach((node, kind) => {
      if (!node) return
      const [x, z] = handSpot(who, kind, thin), w = (kind === 1 && !thin ? .26 : thin ? .106 : .13) * scale, h = (thin ? .14 : .086) * c * scale
      Object.assign(node.style, { width: w + 'px', height: h + 'px', left: r.width / 2 + turn * x * scale - w / 2 + 'px', top: r.height / 2 + turn * z * c * scale + .02 * Math.sin(tilt) * scale - h / 2 + 'px' })
    }))
    const x = r.x + r.width / 2, y = r.y + r.height / 2
    camera.left = -x / scale
    camera.right = (innerWidth - x) / scale
    camera.top = y / scale
    camera.bottom = (y - innerHeight) / scale
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  new ResizeObserver(layout).observe($('shogiSpace'))
  window.addEventListener('resize', layout)
  return {
    active: () => !!session, camera, frame, receive, directory, stop, layout,
    peersChanged() { if (dialog.open && $('shogiLobby') && !server) lobby() },
    failure(message) {
      pending = false
      if (session) { controls(); say(message) }
      if (dialog.open && $('shogiLobby')) add($('shogiLobby'), 'small', message)
    },
    nearby: () => player.room === 'jinja' && player.x < site.x + 1.35 && distance() < 2.3 ? prompt : null,
    click(ray, limit) {
      if (distance() > 13 || !ray.intersectBox(bounds, hit) || ray.origin.distanceTo(hit) > limit || world.obstruct(ray.origin, hit, .01, true) < .95) return false
      lobby()
      return true
    },
  }
}
