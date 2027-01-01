// Singing together in the karaoke box. As at the pictures, the camera stops straight before the
// screen and YouTube's own player lies exactly on it; nothing is ever drawn over the player. The
// book of songs opens beside it (below it on a tall screen), so one can choose while others sing.
import * as T from 'three'
import { youtube } from './station.js'
import { lensFor } from './cinema.js'
import { filmId, genres, library, search, seek } from './karaoke-list.js'
import { songs } from './karaoke-songs.js'
import { cheers, highest, ownLong, position, rates, refusals, Stage, songOf, standIn } from './karaoke-stage.js'
import { crowd } from './karaoke-crowd.js'
import { t as translate } from './language.js'

const smallest = 200, gone = new Set([2, 5, 100, 101, 150]), shut = new Set([100, 101, 150])
// Others hear the voice of the singer a moment late: for them the music waits as long.
export const voiceLag = .22
export const stale = 30 * 86400000
const spell = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')

// Where the picture goes, with room for the bar below; a tall screen has the book there as well.
export function stageIn(w, h, left = 292) {
  const wide = w > h, x0 = wide ? Math.min(left, w * .42) : 6, x1 = w - (wide ? 14 : 6), low = h < 480, y0 = wide ? (low ? 54 : 74) : 100
  const room = h - y0 - (wide ? (low ? 100 : 132) : 330), width = Math.max(smallest, Math.min(x1 - x0, room * 16 / 9)), height = Math.max(smallest, width * 9 / 16)
  return { x: x0 + (x1 - x0 - width) / 2, y: y0, w: width, h: height }
}

// The songs somebody likes and has sung, kept in this browser only. What came from YouTube (names
// of films that are not in the book) is asked for again after thirty days.
const shelf = 'gikorave.karaoke'
export function notebook(store = globalThis.localStorage) {
  let book = { fav: [], past: [] }
  try {
    const read = JSON.parse(store.getItem(shelf))
    for (const k in book) if (Array.isArray(read?.[k])) book[k] = read[k].filter(s => typeof s?.title === 'string' && (typeof s.film === 'string' || Number.isInteger(s.own))).slice(0, 200)
  } catch {}
  const save = () => { try { store.setItem(shelf, JSON.stringify(book)) } catch {} }
  const same = (a, b) => a.film ? a.film === b.film : a.own === b.own
  const slim = (s, now) => ({ ...(s.film ? { film: s.film } : { own: s.own }), title: s.title, singer: s.singer, long: s.long || 0, at: now })
  return {
    list: kind => book[kind].map(s => songOf(s) ?? s),
    liked: s => book.fav.some(f => same(f, s)),
    like(s, now) {
      const i = book.fav.findIndex(f => same(f, s))
      if (i < 0) book.fav.unshift(slim(s, now))
      else book.fav.splice(i, 1)
      save()
    },
    sung(s, now) {
      book.past = [slim(s, now), ...book.past.filter(p => !same(p, s))].slice(0, 60)
      save()
    },
    old: now => [...book.fav, ...book.past].filter(s => s.film && !songOf(s) && now - s.at > stale).map(s => s.film),
    renew(s, now) {
      for (const k in book) book[k] = book[k].map(o => same(o, s) ? slim(s, now) : o)
      save()
    },
  }
}

const make = (tag, props = {}, ...inside) => {
  const e = Object.assign(document.createElement(tag), props)
  e.append(...inside)
  return e
}

export function karaokeRoom({ player, box, online, now, sound, volume, voiceGain, toast, modal, game, sit, paid = () => '', gesture = () => {} }) {
  const notes = notebook(), local = new Stage(), party = crowd({ sound, volume })
  let self = null, shared = false, state = { now: null, queue: [] }, watching = false, run = null, rect, eased = 0, from = null, lens = null
  let tab = 'find', genre = 'all', count = 40, asked = null, measured = 0, called = 0, said = '', pressed = 0, level = 1, drawn = '', looked = 0
  // Unless somebody says they wear headphones, the music from their speakers is kept out of the line.
  let headphones = false, told = false
  try { const kept = localStorage.getItem('gikorave.karaoke.ears'); headphones = kept === 'on'; told = !!kept } catch {}
  const goal = new T.Vector3(), ahead = new T.Quaternion()

  /* ------------------------------------------------- one list for all, or one's own */
  const me = () => ({ id: 'me', w: 'me', name: player.name || 'あなた' })
  const mine = song => !!song && (shared ? song.host === self : true)
  // Without the town (or with a server from before) the page keeps the list itself.
  function alone(m) {
    const t = now(), who = me(), { now: last } = local.s
    if (m.op === 'cheer') return party.cheer(m.kind)
    if (m.op === 'look' || m.op === 'add') {
      const song = songOf(m) ?? { film: m.film, title: 'YouTubeの曲', singer: '', long: 0 }
      if (m.op === 'look') return receive({ look: song })
      const no = local.add(who, song, t, [who])
      if (no) return receive({ no })
      receive({ added: song.title, by: 'me', ...local.view([who]) })
      return
    }
    if (m.op === 'bad') { local.next(t, [who], 4000); receive({ no: 'bad' }) }
    else if (m.op === 'at') local.report(who, m, t, [who])
    else if (m.op === 'tune') local.tune(who, m, t, [who])
    else if (m.op === 'skip') local.skip(who, m.key, t, [who])
    else if (m.op === 'drop') local.drop(who, m.key, [who])
    receive({ ...local.view([who]), ...(last?.t && local.s.now !== last ? { sung: { title: last.title, name: last.name } } : {}) })
  }
  // At the end of a song several things are to be said: one after the other.
  const news = []
  let quiet = 0
  function announce(...lines) { news.push(...lines) }
  function speak() {
    if (!news.length || performance.now() < quiet) return
    const line = news.shift()
    quiet = performance.now() + Math.max(2200, line.length * 75)
    toast(line)
  }
  const tell = m => shared ? online().karaoke(m) : alone(m)
  function receive(m) {
    if (m.cheer !== undefined) {
      party.cheer(m.cheer)
      const who = m.id === self ? '' : online().person?.(m.id)?.name
      if (who) cheered(who, m.cheer)
      return
    }
    if (m.look) {
      notes.renew(m.look, now())
      if (asked?.film === m.look.film) asked = m.look
      drawn = ''
      return fill()
    }
    // The answer to a pasted address stands in its own row.
    if (asked?.wait && (m.no === 'film' || m.no === 'busy')) {
      asked = m.no === 'film' ? { film: asked.film, title: 'この動画は予約できません', singer: '見つからないか、ほかのページでは流せない設定です', none: true } : { film: asked.film, title: 'YouTubeの動画', singer: '' }
      drawn = ''
      return fill()
    }
    if (m.no) toast(refusals[m.no] ?? '予約できませんでした')
    if (!m.queue) return
    const old = state.now
    state = { now: m.now, queue: m.queue }
    if (m.added) toast((m.by === (self ?? 'me') ? '予約しました　' : '予約が入りました　') + '♪ ' + m.added)
    if (m.sung) {
      party.cheer(0, 2.6)
      if (watching) announce('♪ ' + m.sung.title + '　' + m.sung.name + ' さん、おつかれさまでした！')
    }
    if (old && old.key !== state.now?.key && old.t && mine(old) && position(old, now()) > 15) notes.sung(old, now())
    // Points for clapping in time, for the songs of the town.
    const unit = box()
    if (old?.own != null && old.key !== state.now?.key && unit?.claps?.used) announce('手拍子 ' + unit.claps.points + '点！　' + paid('karaoke', unit.claps.points))
    unit?.show(state)
    drawn = ''
    fill()
    head()
  }

  /* --------------------------------------------------------------- what is shown */
  const root = make('div', { id: 'karaoke', hidden: true }), pane = make('div', { id: 'karaokePlayer' })
  const title = make('b'), note = make('small', { role: 'status' }), next = make('div', { id: 'karaokeNext' }), mood = make('span', { id: 'karaokeMood' })
  const button = (text, use, more = {}) => make('button', { type: 'button', textContent: text, onclick: use, ...more })
  const mic = button('マイクで歌う', () => voice(), { className: 'sing' }), book = button('曲を予約', () => drawer(root.classList.contains('open') ? null : 'find'), { className: 'pick' })
  const clapRow = make('div', { className: 'cheers' }, ...cheers.map((c, i) => button(c, () => cheer(i))), mood)
  const bar = make('div', { id: 'karaokeBar' }, make('div', { className: 'song' }, title, note), next,
    make('div', { className: 'deeds' }, book, mic, button('調整', () => drawer(root.classList.contains('open') && tab === 'tune' ? null : 'tune')), button('もどる', () => close())), clapRow)
  const tabs = make('div', { className: 'tabs' }), body = make('div', { className: 'pages' })
  const input = make('input', { type: 'search', placeholder: '曲名・歌手名、またはYouTubeのURL', autocomplete: 'off', maxLength: 120, ariaLabel: '曲名・歌手名でさがす' })
  const chips = make('div', { className: 'chips' }), list = make('div', { className: 'songs' })
  const panel = make('section', { id: 'songBook', ariaLabel: '選曲', hidden: true }, make('div', { className: 'top' }, tabs, button('閉じる', () => drawer(null), { className: 'shut' })), body)
  root.append(pane, bar, panel)
  game.append(root)
  const here = button('歌う・画面を見る', () => open(), { id: 'singHere', className: 'glass', hidden: true })
  document.getElementById('nearActions').prepend(here)
  for (const [key, name] of [['find', 'さがす'], ['queue', '予約'], ['fav', '★'], ['past', '履歴'], ['tune', '調整']])
    tabs.append(button(name, () => { tab = key; count = 40; fill(true) }, { value: key, ...(key === 'fav' ? { ariaLabel: 'お気に入り', title: 'お気に入り' } : {}) }))
  for (const [key, name] of [['all', 'すべて'], ['own', '街の歌'], ...genres.map(g => [g.key, g.name])])
    chips.append(button(name, () => { genre = key; count = 40; fill(true) }, { value: key }))
  // Letters typed here are not steps through the town.
  panel.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); else { e.stopPropagation(); drawer(null) } })
  input.oninput = () => { count = 40; asked = null; fill(true) }

  const say = t => { if (said !== t) note.textContent = said = t }
  function cheer(kind) {
    if (performance.now() - pressed < 380) return
    pressed = performance.now()
    tell({ op: 'cheer', kind })
    if (kind === 0) gesture('clap')
  }
  let moodAt = 0, noted = '', notedAt = 0
  function cheered(who, kind) {
    mood.textContent = who + '：' + cheers[kind]
    moodAt = performance.now()
  }
  const all = [...songs.map((s, own) => ({ own, title: s.title, singer: '街の歌（キーを変えられます）', reading: s.reading, long: ownLong[own], genre: 'own', lang: s.lang ?? 'ja' })), ...library]
  function row(song, extra) {
    const name = make('b', { textContent: song.title, lang: song.lang ?? '' }), info = make('small', { textContent: [song.singer, song.long ? spell(song.long) : '', extra].filter(Boolean).join('　') })
    if (song.none) return make('div', { className: 'songRow' }, make('span', { className: 'no', textContent: '×' }), make('span', {}, name, info))
    const star = button(notes.liked(song) ? '★' : '☆', () => { notes.like(song, now()); const on = notes.liked(song); star.textContent = on ? '★' : '☆'; star.classList.toggle('on', on); star.ariaPressed = on; if (tab === 'fav') fill(true) }, { className: 'star' + (notes.liked(song) ? ' on' : ''), ariaLabel: 'お気に入り　' + song.title, ariaPressed: notes.liked(song) })
    return make('div', { className: 'songRow' }, star, make('span', {}, name, info), button('予約', () => tell(song.film ? { op: 'add', film: song.film } : { op: 'add', own: song.own }), { className: 'book', ariaLabel: '予約　' + song.title, disabled: !!(song.none || song.wait) }))
  }
  function more(found) {
    list.replaceChildren(...found.slice(0, count).map(s => row(s)))
    if (found.length > count) list.append(button('もっと見る（あと' + (found.length - count) + '曲）', () => { count += 60; const y = list.scrollTop; fill(true); list.scrollTop = y }, { className: 'more' }))
  }
  function find() {
    const text = input.value.trim(), id = filmId(text)
    for (const b of chips.children) b.setAttribute('aria-pressed', b.value === genre)
    if (id && text.length > 11 || id && !search(text, all).length) {
      const song = songOf({ film: id })
      if (!song && asked?.film !== id && performance.now() - looked > 900) { looked = performance.now(); asked = { film: id, title: '調べています…', singer: 'YouTube', wait: true }; tell({ op: 'look', film: id }) }
      const shown = song ?? (asked?.film === id ? asked : { film: id, title: 'YouTubeの動画', singer: '' })
      list.replaceChildren(row(shown), make('p', { textContent: 'ほかのページで流せない設定の動画は、再生できません。その時は、つぎの曲へ進みます。' }))
      return
    }
    const found = search(text, genre === 'all' ? all : all.filter(s => s.genre === genre))
    more(found)
    if (!found.length) list.append(make('p', { textContent: '選曲リストには見つかりませんでした。YouTubeでカラオケ動画をさがし、URLをここに貼ると予約できます。' }))
    if (text || genre === 'all') list.append(make('a', { className: 'seek', href: seek(text), target: '_blank', rel: 'noopener', textContent: (text ? '「' + text.slice(0, 20) + '」を' : 'ほかの曲を') + 'YouTubeでさがす（別の画面）' }))
    list.append(make('p', { className: 'fine' }, '曲はYouTubeの公式プレーヤーで流れます。広告が入ることがあります。', make('a', { href: 'https://www.youtube.com/t/terms', target: '_blank', rel: 'noopener', textContent: 'YouTube利用規約' }), '　', make('a', { href: 'https://policies.google.com/privacy', target: '_blank', rel: 'noopener', textContent: 'Googleプライバシーポリシー' })))
  }
  function waitingFor(i) {
    // How long until the song at place i, as far as the lengths are known.
    const t = now(), song = state.now
    let s = song ? Math.max(0, (song.long || 240) - position(song, t)) : 0
    for (const q of state.queue.slice(0, i)) s += (q.long || 240) + 7
    return s
  }
  function queue() {
    const rows = []
    if (state.now) rows.push(make('div', { className: 'songRow now' }, make('span', { className: 'no', textContent: '♪' }), make('span', {}, make('b', { textContent: state.now.title }), make('small', { textContent: '歌う人　' + state.now.name })), ...(skippable() ? [button(mine(state.now) ? 'やめる' : 'つぎへ', skip)] : [])))
    for (const [i, q] of state.queue.entries()) rows.push(make('div', { className: 'songRow' }, make('span', { className: 'no', textContent: i + 1 }), make('span', {}, make('b', { textContent: q.title }), make('small', { textContent: q.name + (q.host || !shared ? '' : '（席を外しています）') + '　約' + Math.max(1, Math.round(waitingFor(i) / 60)) + '分後' })), ...(mine(q) || !q.host ? [button('取り消す', () => tell({ op: 'drop', key: q.key }))] : [])))
    if (!rows.length) rows.push(make('p', { textContent: '予約はまだありません。「さがす」から選んでください。' }))
    else rows.push(make('p', { className: 'fine', textContent: '予約 ' + state.queue.length + '曲　終わるまで約' + Math.max(1, Math.round(waitingFor(state.queue.length) / 60)) + '分' }))
    return rows
  }
  function range(name, value, use, min = 0, max = 100) {
    const r = make('input', { type: 'range', min, max, value, ariaLabel: name, oninput: () => use(+r.value) })
    return make('label', { className: 'slide' }, name, r)
  }
  const steps = (name, shown, down, up, hint) => make('div', { className: 'step' }, make('span', {}, name, make('small', { textContent: hint })), button('−', down, { disabled: !down, ariaLabel: name + 'を下げる' }), make('output', { textContent: shown }), button('＋', up, { disabled: !up, ariaLabel: name + 'を上げる' }))
  function tuning() {
    const song = state.now, may = song && mine(song), own = song?.own != null, i = rates.indexOf(song?.rate ?? 1), shift = song?.shift ?? 0
    const tune = m => () => tell({ op: 'tune', key: song.key, ...m })
    const ears = make('input', { type: 'checkbox', checked: headphones, onchange: () => { headphones = ears.checked; try { localStorage.setItem('gikorave.karaoke.ears', headphones ? 'on' : 'off') } catch {} ; if (online().voice?.state?.on) toast('つぎにマイクを入れたときから変わります') } })
    return [
      steps('テンポ', '×' + (song?.rate ?? 1), may && i > 0 && tune({ rate: rates[i - 1] }), may && i < rates.length - 1 && tune({ rate: rates[i + 1] }), '歌う人が変えると、みんなの画面も変わります'),
      steps('キー', (shift > 0 ? '+' : '') + shift, may && own && shift > -highest && tune({ shift: shift - 1 }), may && own && shift < highest && tune({ shift: shift + 1 }), own ? '半音ずつ変わります' : '「街の歌」だけで変えられます（YouTubeのプレーヤーに、キーを変える機能が無いため）'),
      range('曲の音量', Math.round(level * 100), v => { level = v / 100; loud() }),
      range('みんなの声', Math.round(voiceGain.value), v => { voiceGain.value = v }),
      make('label', { className: 'check' }, ears, make('span', {}, 'イヤホンで歌う', make('small', { textContent: '声がそのままきれいに届きます。スピーカーで聞いているときは入れないでください（みんなに曲が二重に聞こえます）' }))),
      button('画面をみんなに合わせる', () => align(true), { className: 'more', disabled: !run?.ready }),
    ]
  }
  // Drawn again only when something in it has changed, so that a scrolled list stays where it is.
  function fill(force) {
    if (panel.hidden) return
    for (const b of tabs.children) { b.setAttribute('aria-pressed', b.value === tab); if (b.value === 'queue') b.textContent = '予約' + (state.queue.length ? ' ' + state.queue.length : '') }
    const key = tab + genre + (tab === 'queue' || tab === 'tune' ? JSON.stringify([state.now?.key, state.now?.rate, state.now?.shift, state.now?.votes, state.queue.map(q => q.key + (q.host ?? ''))]) : '')
    if (!force && key === drawn) return
    if (drawn && !force && tab === 'find' && !asked) { drawn = key; return }
    const top = body.dataset.tab === tab ? list.scrollTop : 0
    drawn = key
    body.dataset.tab = tab
    if (tab === 'find') {
      if (!input.isConnected) body.replaceChildren(input, chips, list)
      find()
    } else {
      body.replaceChildren(list)
      if (tab === 'queue') list.replaceChildren(...queue())
      else if (tab === 'tune') list.replaceChildren(...tuning())
      else {
        const found = notes.list(tab)
        more(found)
        if (!found.length) list.append(make('p', { textContent: tab === 'fav' ? '曲の ☆ を押すと、ここに入ります。' : 'あなたが歌った曲が、ここに並びます。' }))
        // The names of films that are not in the book are asked for again after thirty days.
        for (const film of notes.old(now()).slice(0, 3)) tell({ op: 'look', film })
      }
    }
    list.scrollTop = force ? 0 : top
  }
  function drawer(which) {
    const on = !!which
    if (on) tab = which === 'find' && tab !== 'tune' && tab !== 'queue' ? tab : which
    panel.hidden = !on
    root.classList.toggle('open', on)
    game.classList.toggle('songbook', on)
    book.textContent = on ? '選曲を閉じる' : '曲を予約'
    drawn = ''
    fill(true)
    place()
    if (on && which === 'find' && !matchMedia('(hover:none)').matches) input.focus()
  }

  /* ------------------------------------------------------------------ the player */
  function place() {
    const chat = document.getElementById('chat')?.getBoundingClientRect()
    const to = stageIn(innerWidth, innerHeight, Math.max(180, Math.ceil(chat?.right ?? 278) + 14))
    if (!rect || ['x', 'y', 'w', 'h'].some(k => rect[k] !== to[k])) {
      rect = to
      Object.assign(pane.style, { left: rect.x + 'px', top: rect.y + 'px', width: rect.w + 'px', height: rect.h + 'px' })
      Object.assign(bar.style, { left: rect.x + 'px', top: rect.y + rect.h + 6 + 'px', width: rect.w + 'px' })
    }
    // The button for clapping along finds its place below the bar, or in the corner of a low window.
    const foot = innerHeight - rect.y - rect.h - bar.offsetHeight - 14, spot = foot > 92 ? [foot - 82 + 'px', rect.x + rect.w / 2 + 'px'] : [innerHeight - (chat?.height ? chat.top : innerHeight) + 10 + 'px', Math.max(104, rect.x / 2) + 'px']
    document.body.style.setProperty('--clap-foot', spot[0])
    document.body.style.setProperty('--clap-side', spot[1])
    const wide = innerWidth > innerHeight
    Object.assign(panel.style, wide ? { left: '8px', top: rect.y + 'px', width: Math.max(200, rect.x - 18) + 'px', height: innerHeight - rect.y - 10 + 'px' } : { left: '6px', top: rect.y + rect.h + 6 + 'px', width: innerWidth - 12 + 'px', height: innerHeight - rect.y - rect.h - 14 + 'px' })
  }
  function drop() {
    const last = run
    run = null
    clearTimeout(last?.guard)
    last?.player?.destroy?.()
    pane.replaceChildren()
    pane.classList.remove('on')
  }
  const lag = () => mine(state.now) ? 0 : voiceLag * (state.now?.rate ?? 1)
  const where = () => Math.max(0, position(state.now, now()) - lag())
  const loud = () => run?.ready && run.player.setVolume(Math.round(volume() * level * 100))
  // The singer leads: wherever their player is, that is where the song is. Everybody else follows.
  function lead(kind) {
    const p = run?.player, song = state.now
    if (!run?.ready || !song || run.key !== song.key) return
    const at = p.getCurrentTime?.() ?? 0, hold = kind === 2 || p.getPlayerState?.() === 2
    if (song.t && song.hold === hold && Math.abs(position(song, now()) - at) < .45) return
    if (performance.now() - run.told < 900) { run.owes = true; return }
    run.told = performance.now()
    run.owes = false
    tell({ op: 'at', key: song.key, at, t: Math.round(now()), hold, long: p.getDuration?.() || 0 })
  }
  function align(force) {
    const p = run?.player, song = state.now
    if (!run?.ready || !song?.t || !p.getCurrentTime || run.leads) return
    const drift = p.getCurrentTime() - where(), age = performance.now() - run.moved
    if (!force && (age < 3500 || Math.abs(drift) < .4)) return
    // A jump takes a moment itself. How long is learned from the last one; after a few tries a
    // small difference is left alone, for every jump is heard.
    if (run.tries && Math.abs(drift) < 3) run.ahead = Math.max(0, Math.min(2.5, run.ahead - drift))
    if (!force && Math.abs(drift) < 1.2 && run.tries >= 4) return
    run.tries++
    run.moved = performance.now()
    p.seekTo(Math.max(0, where() + run.ahead), true)
  }
  function fail(code) {
    const { key } = run
    const closed = shut.has(code)
    drop()
    asleep = { key, until: closed ? Infinity : performance.now() + 5000 }
    if (closed && mine(state.now)) return tell({ op: 'bad', key })
    say(closed ? 'この動画は、ここでは流せません' : 'つながりが切れました。もうすぐ、つなぎ直します…')
  }
  let asleep = null
  async function start(song) {
    const mineNow = mine(song), it = run = { key: song.key, moved: -Infinity, told: -Infinity, tries: 0, ahead: .3, leads: mineNow }
    say('YouTubeを読み込んでいます…')
    try {
      const api = await youtube()
      if (run !== it) return
      const frame = document.createElement('div')
      pane.replaceChildren(frame)
      pane.classList.add('on')
      it.guard = setTimeout(() => run === it && !it.ready && fail(0), 20000)
      it.player = new api.Player(frame, {
        host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: song.film,
        playerVars: { playsinline: 1, controls: 1, rel: 0, hl: 'ja', origin: location.origin, start: song.t ? Math.max(0, Math.floor(where())) : 0 },
        events: {
          onReady: ({ target }) => {
            if (run !== it) return
            clearTimeout(it.guard)
            it.ready = true
            loud()
            if (state.now?.rate !== 1) target.setPlaybackRate(state.now.rate)
            if (!document.hidden && !modal.open) target.playVideo()
            say('画面の中の▶を押すと始まります')
          },
          onAutoplayBlocked: () => run === it && say('画面の中の▶を押してください'),
          onError: ({ data }) => run === it && gone.has(data) && fail(it.seen ? 0 : data),
          onStateChange: ({ data }) => {
            if (run !== it) return
            if (data === 1) {
              if (document.hidden || modal.open) return it.player.pauseVideo()
              it.seen = true
              it.rested = false
              if (!it.leads && !state.now?.t) it.leads = !state.now?.host
              if (it.leads) lead(1)
              else align(Math.abs(it.player.getCurrentTime() - where()) > .8)
              if (state.now?.rate !== 1) it.player.setPlaybackRate(state.now?.rate ?? 1)
            } else if (data === 2 && it.leads && it.seen) lead(2)
            else if (data === 0 && it.leads) tell({ op: 'skip', key: it.key })
          },
        },
      })
    } catch { if (run === it) fail(0) }
  }

  /* ------------------------------------------------------------ the microphone */
  function voice() {
    const line = online().voice, v = line?.state
    if (!shared) return toast('街につながると、同じ部屋の人に声が届きます')
    if (v.on || v.asking) line.hush()
    else {
      if (!told) toast('イヤホンで聞いているなら「調整」の「イヤホンで歌う」を入れると、声がもっときれいに届きます')
      told = true
      line.sing(headphones)
    }
  }
  function skippable() { return !!state.now && (mine(state.now) || !state.now.host || online().nearby?.().length > 1) }
  function skip() {
    const song = state.now
    if (!song) return
    if (!mine(song) && song.host && !confirm(translate('「' + song.title + '」をとばすことに賛成しますか？\n' + song.need + '人が賛成すると、つぎの曲へ進みます。'))) return
    tell({ op: 'skip', key: song.key })
  }

  /* ---------------------------------------------------------------- coming and going */
  function open(which) {
    if (!box()) return
    if (innerWidth < smallest + 12) return toast('画面を広げてからどうぞ')
    if (!watching) {
      if (!player.seat) sit()
      watching = true
      eased = 0
      from = null
      root.hidden = false
      game.classList.add('karaoke')
      place()
      head()
    }
    if (which) drawer(which)
  }
  function close() {
    if (!watching) return
    watching = false
    drop()
    drawer(null)
    root.hidden = true
    lens?.clearViewOffset()
    lens = null
    game.classList.remove('karaoke')
  }
  addEventListener('resize', () => watching && place())
  addEventListener('keydown', e => { if (watching && e.key === 'Escape' && !modal.open) close() })
  document.addEventListener('visibilitychange', () => {
    if (!run?.ready) return
    // A page behind another one shows nothing, so it plays nothing. The singer stops the song for all.
    if (document.hidden) run.player.pauseVideo()
    else if (run.seen && !modal.open) { align(true); run.player.playVideo() }
  })
  function head() {
    const song = state.now, t = now()
    const name = song ? '♪ ' + song.title + (song.singer ? '　' + song.singer : '') : '歌いたい曲を予約してください'
    if (title.textContent !== name) title.textContent = name
    const q = state.queue[0], line = q ? 'つぎは　' + q.title + '（' + q.name + '）' + (state.queue.length > 1 ? '　ほか' + (state.queue.length - 1) + '曲' : '') : song ? 'つぎの予約はありません' : '同じ部屋の人と、予約リストをいっしょに使えます'
    if (next.textContent !== line) next.textContent = line
    if (!song) return say(shared ? '' : 'いまは、ひとりで練習')
    const who = '歌う人　' + song.name + (mine(song) ? '（あなた）' : '')
    if (t < song.open) return say(who + '　あと' + Math.ceil((song.open - t) / 1000) + '秒')
    if (song.film && !run && asleep?.key === song.key) return
    if (song.film && run?.ready && !run.seen) {
      const at = run.player.getCurrentTime?.() ?? 0, going = run.player.getPlayerState?.() === -1 && run.last != null && at !== run.last
      run.last = at
      return say(going || run.advert ? (run.advert = true, '広告のあと、曲が始まります') : said)
    }
    if (song.film && !run?.seen) return
    if (song.film && !song.t && !run.leads) return say(who + '　始まるのを待っています')
    say(who + (song.hold ? '　一時停止中' : '　のこり ' + spell(Math.max(0, (song.long || 0) - position(song, t)))) + (song.votes ? '　とばす ' + song.votes + '/' + song.need : ''))
  }
  function tick() {
    const unit = box(), show = !!unit && !watching
    if (here.hidden === show) here.hidden = !show
    if (!unit) { if (watching) close(); return }
    speak()
    unit.watched = watching
    unit.covered = watching && !!run?.player && !pane.hidden
    if (!unit.linked) {
      unit.linked = true
      unit.connect({ time: now, sound, volume: () => volume() * level, lag: () => mine(state.now) ? 0 : voiceLag })
      unit.show(state)
    }
    const song = state.now, t = now()
    // It is somebody's turn: whoever booked the song is taken to the screen.
    if (song && mine(song) && called !== song.key) {
      called = song.key
      if (!watching && !modal.open) open()
      announce('あなたの番です　♪ ' + song.title)
    }
    // A song that is over (or never began) makes room, whoever notices it.
    if (song && performance.now() > (tick.ask ?? 0)) {
      const long = song.long || 900, over = song.t ? t > song.t && position(song, t) > (song.own != null ? long : long + (mine(song) ? 1 : 4)) : t - song.open > 182000
      if (over) { tick.ask = performance.now() + 4000; tell({ op: 'skip', key: song.key }) }
    }
    if (!watching) return
    if (player.action === 'walk') return close()
    if (performance.now() - measured > 500) { measured = performance.now(); place(); head(); voices() }
    if (mood.textContent && performance.now() - moodAt > 2600) mood.textContent = ''
    if (pane.hidden !== modal.open) {
      pane.hidden = modal.open
      if (run?.ready) { if (modal.open) run.player.pauseVideo(); else { align(true); run.player.playVideo() } }
    }
    if (run && (!song?.film || run.key !== song.key)) drop()
    if (!run && song?.film && t >= song.open && eased >= 1 && (asleep?.key !== song.key || performance.now() > asleep.until)) start(song)
    if (!run?.seen || !run.ready) return
    const doing = run.player.getPlayerState?.()
    if (run.leads) {
      if (run.owes || performance.now() - (run.checked ?? 0) > 1500) { run.checked = performance.now(); if (doing === 1 || doing === 2) lead(doing) }
    // Everybody has their own advertisements: who is ready first waits for the singer, a while.
    } else if (song.hold || !song.t && t - song.open < standIn + 2000) { if (doing === 1) { run.rested = true; run.player.pauseVideo() } }
    else if (doing === 2 && run.rested) { run.rested = false; run.player.playVideo() }
    else if (doing === 1) song.t ? align(false) : lead(1)
    if (run.rate !== song.rate) { run.rate = song.rate; run.player.setPlaybackRate(song.rate); run.tries = 0 }
  }
  function voices() {
    const v = shared ? online().voice.state : null, text = v?.on ? 'マイクを切る' : v?.asking ? 'マイクを準備中…' : 'マイクで歌う'
    if (mic.textContent !== text) mic.textContent = text
    mic.classList.toggle('on', !!v?.on)
    if (mood.textContent) return
    // What the line has to say is said once, not for ever.
    if (noted !== (v?.note ?? '')) { noted = v?.note ?? ''; notedAt = performance.now() }
    const line = noted && (v.asking || performance.now() - notedAt < 6000) ? noted : (v?.voices.length ? '♪ マイク：' + v.voices.join('、') + (v.heard ? '' : '（つないでいます）') : '')
    if (clapRow.dataset.voice !== line) { clapRow.dataset.voice = line; mood.title = line }
    if (line) mood.textContent = line, moodAt = performance.now()
  }
  return {
    open, close, tick, receive,
    connect(id, ok) { self = id; shared = ok; if (ok) local.clear(); state = { now: null, queue: [] }; box()?.show(state) },
    disconnect() { self = null; shared = false; state = local.view([me()]); drop(); box()?.show(state); drawn = ''; fill() },
    left() { state = shared ? { now: null, queue: [] } : (local.clear(), { now: null, queue: [] }); news.length = 0; close() },
    get active() { return watching },
    state: () => ({ ...state, run: run?.ready ? { at: run.player.getCurrentTime(), want: where(), state: run.player.getPlayerState(), leads: run.leads, tries: run.tries } : null, rect }),
    clapping: () => state.now?.own != null && box()?.playing ? box() : null,
    frame(camera, dt) {
      const screen = box()?.screen
      if (!watching || !screen) return false
      from ??= { p: camera.position.clone(), q: camera.quaternion.clone() }
      eased = Math.min(1, eased + dt / .7)
      const to = lensFor(rect, screen, innerHeight, innerWidth, camera.fov), t = eased * eased * (3 - 2 * eased)
      camera.position.lerpVectors(from.p, goal.set(to.x, to.y, to.z), t)
      camera.quaternion.slerpQuaternions(from.q, ahead, t)
      camera.setViewOffset(innerWidth, innerHeight, to.ox * t, to.oy * t, innerWidth, innerHeight)
      camera.updateMatrixWorld()
      lens = camera
      return true
    },
  }
}
