// もなちゃと, the page's side: who has said something, the drawings on the screen, and the pad on
// which one draws. The room itself is src/mona-lounge.js.
import { board, cost, easelRoom, encode, eraser, inks, life, most, paint, decode, pens, seen, showing } from './easel.js'
import { t } from './language.js'

export const chatRoom = 17
const names = ['くろ', 'あか', 'だいだい', 'きいろ', 'みどり', 'あお', 'むらさき', 'もも', '消しゴム'], widths = ['ほそい', 'ふつう', 'ふとい']

export function monachat({ player, panel, modal, toast, send, muted, nearby, speakers = () => [] }) {
  let lounge = null, now = 0, items = [], skew = 0, self = null, ready = false, said = '', saidAt = -9, loose = 0, since = 0
  const hidden = new Set(), heard = new Map(), present = new Set()
  // The last lines of the whole town are there already when one comes in.
  let recent = []
  const clock = () => Date.now() + skew
  const list = () => items.filter(p => p.at + life > clock() && !hidden.has(p.id) && !muted(p.author))
  function post(p) {
    if (p.name && p.text === said && now - saidAt < 3) return
    said = p.text
    saidAt = now
    lounge?.say(p, now)
  }

  /* ------- the pad */
  let strokes = [], ink = 1, pen = 1, live = null, note = '', waiting = false
  const $ = id => document.getElementById(id)
  function redraw() {
    const c = $('padSheet')?.getContext('2d')
    if (!c) return
    c.setTransform(2, 0, 0, 2, 0, 0)
    paint(c, live ? [...strokes, live] : strokes)
    const left = Math.max(0, 1 - cost(live ? [...strokes, live] : strokes) / most)
    $('padInk').firstElementChild.style.width = left * 100 + '%'
    $('padInk').setAttribute('aria-valuenow', Math.round(left * 100))
    $('padUndo').disabled = $('padClear').disabled = !strokes.length
    $('padShow').disabled = waiting || !seen(strokes)
    $('padNote').textContent = note
  }
  function gallery() {
    const box = $('padList')
    if (!box) return
    box.replaceChildren()
    const shown = list()
    $('padHead').textContent = shown.length ? 'いま画面に出ている絵　' + shown.length + '枚' : 'いま画面に出ている絵はありません'
    for (const p of shown) {
      const card = document.createElement('article'), art = document.createElement('canvas'), who = document.createElement('b'), rest = document.createElement('small'), b = document.createElement('button')
      art.width = board.w; art.height = board.h
      paint(art.getContext('2d'), decode(p.art) ?? [])
      const mine = p.author === self || p.own
      who.textContent = p.name
      rest.textContent = 'あと' + Math.max(1, Math.ceil((p.at + life - clock()) / 60000)) + '分'
      b.textContent = mine ? '消す' : '通報して隠す'
      b.onclick = () => {
        if (p.own) { items = items.filter(q => q !== p); return gallery() }
        if (!mine && !confirm(t('この絵を通報して、画面から隠しますか？'))) return
        send({ act: mine ? 'wipe' : 'report', id: p.id })
      }
      card.append(art, who, rest, b)
      box.append(card)
    }
  }
  function open() {
    panel('もなちゃとの画面にお絵描き', '<div id="pad"><canvas id="padSheet" width="' + board.w * 2 + '" height="' + board.h * 2 + '" aria-label="お絵描きの紙"></canvas><div id="padInk" role="meter" aria-label="のこりのインク" aria-valuemin="0" aria-valuemax="100"><i></i></div>'
      + '<div id="padInks"></div><div id="padTools"><span id="padPens"></span><button id="padUndo">ひとつ戻す</button><button id="padClear">ぜんぶ消す</button></div>'
      + '<button class="primary" id="padShow">画面に出す</button><p id="padNote" role="status"></p><h3 id="padHead"></h3><div id="padList"></div><small>絵は同じ部屋の人に見えます。1人1枚、20分で消えます。</small></div>')
    note = ready ? '' : 'いまは街につながっていないので、自分の画面にだけ出ます。'
    const group = (id, labels, get, set, look) => {
      const mark = () => $(id).querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === get())))
      labels.forEach((label, i) => {
        const b = document.createElement('button')
        b.setAttribute('aria-label', label)
        b.title = label
        look(b, i)
        b.onclick = () => { set(i); mark() }
        $(id).append(b)
      })
      mark()
    }
    group('padInks', names, () => ink, i => { ink = i }, (b, i) => { b.style.setProperty('--ink', inks[i]); if (i === eraser) b.textContent = '消' })
    group('padPens', widths, () => pen, i => { pen = i }, (b, i) => { b.style.setProperty('--pen', [5, 10, 18][i] + 'px') })
    const sheet = $('padSheet'), spot = e => {
      const r = sheet.getBoundingClientRect()
      return [Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (board.w - 1)), Math.round(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * (board.h - 1))]
    }
    let finger = null
    const add = e => {
      const [x, y] = spot(e), last = live.at[live.at.length - 1]
      if (last && Math.hypot(x - last[0], y - last[1]) < 4) return
      if (cost([...strokes, live]) + 3 > most) { note = 'インクを使いきりました。'; return }
      live.at.push([x, y])
    }
    sheet.onpointerdown = e => {
      if (finger !== null || e.button > 0) return
      finger = e.pointerId
      sheet.setPointerCapture(finger)
      live = { ink, pen, at: [] }
      add(e)
      redraw()
      e.preventDefault()
    }
    sheet.onpointermove = e => {
      if (e.pointerId !== finger || !live) return
      for (const m of e.getCoalescedEvents?.() ?? [e]) add(m)
      redraw()
    }
    sheet.onpointerup = sheet.onpointercancel = e => {
      if (e.pointerId !== finger) return
      finger = null
      if (live?.at.length) strokes.push(live)
      live = null
      redraw()
    }
    $('padUndo').onclick = () => { strokes.pop(); note = ''; redraw() }
    $('padClear').onclick = () => { strokes = []; note = ''; redraw() }
    $('padShow').onclick = () => {
      const art = encode(strokes)
      if (ready) { waiting = send({ act: 'show', art }) !== false; note = waiting ? '送っています…' : '街につながっていません。'; return redraw() }
      items = [...items.filter(p => !p.own), { id: 'own' + ++loose, own: true, at: clock(), author: null, name: player.name, art }]
      done()
    }
    redraw()
    gallery()
  }
  function done() {
    strokes = []
    waiting = false
    note = ''
    if ($('pad')) modal.close()
    toast('画面に出しました！', true)
  }

  return {
    open, list,
    say: post,
    // From the town: a line for everybody, or for those in this room.
    posted(p) {
      if (p.scope !== 'here') recent = [...recent, { ...p, when: Date.now() }].slice(-4)
      if (lounge) post(p)
    },
    connect(id, able) { self = id; ready = able; if (able) items = items.filter(p => !p.own) },
    disconnect() { ready = false; self = null; waiting = false; items = items.filter(p => p.own); recent = [] },
    receive(m) {
      skew = m.now - Date.now()
      if (m.all) items = m.all
      if (m.gone) items = items.filter(p => !m.gone.includes(p.id))
      if (m.add) {
        items = [...items.filter(p => p.id !== m.add.id), m.add]
        if (lounge && m.add.author !== self && !muted(m.add.author)) toast(m.add.name + 'さんの絵が画面に出ました')
      }
      if (m.act === 'show') return done()
      if (m.text) { waiting = false; note = m.text; if (!$('pad')) toast(m.text) }
      if (m.act === 'gone' || m.act === 'report') hidden.add(m.id)
      if ($('pad')) { redraw(); gallery() }
    },
    enter(index, unit, time) {
      now = time
      lounge = index === chatRoom ? unit : null
      since = time
      heard.clear()
      present.clear()
      if (!lounge) return
      lounge.hush(() => true)
      for (const p of recent) if (Date.now() - p.when < 180e3 && !muted(p.id)) lounge.say(p, time)
      lounge.say({ id: null, name: '', text: player.name + ' さんが入室しました' }, time)
    },
    leave() { lounge = null },
    tick(time, dt, camera) {
      now = time
      if (!lounge) return
      // Those who are here already, and those left behind outside, have not just come or gone.
      const settled = time - since > 2
      const here = new Set(nearby().map(p => p.name))
      for (const n of here) if (!present.has(n)) { present.add(n); if (settled) lounge.say({ id: null, name: '', text: n + ' さんが入室しました' }, time) }
      for (const n of present) if (!here.has(n)) { present.delete(n); if (settled) lounge.say({ id: null, name: '', text: n + ' さんが退室しました' }, time) }
      // The people who live here speak without the town.
      for (const p of speakers()) {
        const line = p.until > time ? p.message : ''
        if (line && heard.get(p) !== line) post({ id: p === player ? self ?? 'me' : p.name, name: p.name, text: line })
        heard.set(p, line)
      }
      lounge.hush(b => b.id && muted(b.id))
      lounge.tick(time, dt, camera, showing(list(), clock()))
    },
    room: easelRoom,
  }
}
