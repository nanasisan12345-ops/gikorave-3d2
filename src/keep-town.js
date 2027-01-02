// The sheets of the computer in the keeper's room about the town itself: notices, what is new, the weather and
// the hour, fireworks, who is on the air, and closing for a while. What may be done, and until when, is
// settled by the town (worker/herald.js). Everything somebody wrote is text, never markup.
import { patterns } from './almanac.js'
import { noticeCard } from './bulletin.js'
import { weatherTypes } from './climate.js'
import { periods } from './daycycle.js'
import { restText, spanText } from './guard.js'
import { fireCounts, fireEnd, fireWaits, lineLimit, lineLimitEn, linesInNews, mixed, noteLimit, noteLimitEn, noteSpans, shutSpans, shutWaits, skySpans, titleLimit, titleLimitEn } from './herald.js'
import { withNews } from './updates.js'

const today = now => new Date(now + 9 * 3600000).toISOString().slice(0, 10)
const held = n => n ? spanText(n) : '戻すまで'

export function keepTown({ el, button, own, sheet, showing, ask, head, where, town, online, toast }) {
  const note = text => el('p', text, 'handNote')
  // What is being written outlives the sheet, until it has gone out.
  const blank = () => ({ kind: 'plain', ja: '', en: '', span: 60 })
  let draft = blank(), entry = null, news = [], waiting = false
  let sky = { weather: undefined, period: undefined, span: 60 }, show = { shape: mixed, count: 3, wait: 30, tell: true }, shut = { wait: 5, span: 60 }
  const clock = () => town.time(), rest = until => until === null ? '戻すまで' : 'あと' + restText(until - clock())

  function page(name) {
    const box = sheet(name), body = el('div', undefined, 'keepBody')
    box.append(head(name), body)
    return body
  }
  // One of several, all of them in sight.
  function choice(title, options, value, pick) {
    const row = el('div', undefined, 'keepKeys spans' + (options.length > 3 ? ' many' : '')), all = options.map(([v, text]) => {
      const b = button(text, () => { pick(v); mark(v) })
      row.append(b)
      return [v, b]
    }), mark = now => { for (const [v, b] of all) b.setAttribute('aria-pressed', String(v === now)) }
    mark(value)
    return [el('h3', title), row]
  }
  function field(title, tag, more, set) {
    const label = el('label', title, 'wordField'), input = el(tag)
    Object.assign(input, { autocomplete: 'off', ...more })
    input.onkeydown = e => e.stopPropagation()
    input.oninput = () => set(input.value)
    label.append(input)
    return [label, input]
  }
  const keys = (...all) => { const k = el('div', undefined, 'keepKeys'); k.append(...all); return k }

  // ---- Words for everybody.
  function tell() {
    const body = page('tell'), notes = el('div', undefined, 'keepList'), list = el('div', undefined, 'keepList')
    notes.id = 'keepNotes'
    list.id = 'keepNews'
    body.append(button('お知らせを出す', compose, 'main'), notes, el('h3', '更新情報'), button('更新情報を足す', () => edit()), list)
    ask({ act: 'news' })
    fillTell()
  }
  function fillTell() {
    if (!showing('tell')) return
    const notes = (town.state.notes ?? []).filter(n => n.until > clock())
    document.getElementById('keepNotes').replaceChildren(...notes.length ? notes.toReversed().map(n => {
      const row = el('div', undefined, 'keepRow'), small = el('small')
      small.append(el('span', n.kind === 'urgent' ? '緊急' : 'お知らせ', 'keepChip' + (n.kind === 'urgent' ? ' danger' : '')), el('span', rest(n.until)))
      row.append(own(n.ja), small, button('消す', () => ask({ act: 'unnote', id: n.id })))
      return row
    }) : [note('いま出ているお知らせはありません。')])
    const all = withNews(news), gone = news.filter(n => n.gone)
    document.getElementById('keepNews').replaceChildren(...all.map(n => {
      const row = el('div', undefined, 'keepRow'), small = el('small')
      small.append(el('span', n.date.replaceAll('-', '/')))
      if (news.some(c => c.id === n.id)) small.append('　', el('span', /^b\d+$/.test(n.id) ? '直した' : '足した', 'keepChip'))
      row.append(own(n.ja[0]), small, button('直す', () => edit(n)))
      return row
    }), ...gone.map(n => {
      const row = el('div', undefined, 'keepRow'), small = el('small'), was = withNews().find(u => u.id === n.id)
      if (!was) return ''
      small.append(el('span', was.date.replaceAll('-', '/')), '　', el('span', '消してある', 'keepChip warn'))
      row.append(own(was.ja[0]), small, button('戻す', () => ask({ act: 'newsback', id: n.id })))
      return row
    }))
  }
  // A first English from the interpreter of the town. It is looked over before it goes out.
  function english(what, lines) {
    const b = button(waiting ? '英語の下書きを作っています…' : '英語の下書きを作る', () => {
      const said = lines()
      if (!said.length || !said[0].trim()) return toast('先に日本語を書いてください', true)
      if (!ask({ act: 'draft', what, lines: said })) return
      waiting = true
      b.disabled = true
      b.textContent = '英語の下書きを作っています…'
      setTimeout(() => { if (waiting) { waiting = false; again() } }, 20000)
    })
    b.disabled = waiting
    return b
  }
  function again() { if (showing('note')) compose(); else if (showing('news')) edit(entry) }

  function compose() {
    const box = sheet('note', 'お知らせを出す')
    const [ja] = field('日本語（' + noteLimit + '文字まで）', 'textarea', { id: 'noteJa', maxLength: noteLimit, rows: 3, value: draft.ja }, v => { draft.ja = v })
    const [en] = field('英語（空のままでも出せます）', 'textarea', { id: 'noteEn', maxLength: noteLimitEn, rows: 3, value: draft.en }, v => { draft.en = v })
    box.append(...choice('出し方', [['plain', 'ふつう'], ['urgent', '緊急']], draft.kind, v => { draft.kind = v }), note('「ふつう」は画面の上に十数秒出て消えます。「緊急」は、読んだ人が閉じるまで残ります。どちらもチャットの欄にも残ります。'),
      ja, english('note', () => [draft.ja]), en,
      ...choice('あとから来た人にも見せる時間', noteSpans.map(n => [n, spanText(n)]), draft.span, v => { draft.span = v }),
      button('見え方を確かめる', () => draft.ja.trim() ? check() : toast('先に日本語を書いてください', true), 'main'), button('もどる', tell, 'quiet'))
  }
  // Nothing goes out to everybody without having been seen as they will see it.
  function check() {
    const box = sheet('check', 'これで出しますか？')
    box.append(noticeCard(draft.kind, draft.ja.trim(), true))
    box.append(draft.en.trim() ? noticeCard(draft.kind, draft.en.trim(), true) : note('英語が空なので、英語で見ている人にも日本語で出ます。'))
    box.append(keys(button('書き直す', compose, 'quiet'), button('街のみんなに出す', () => {
      const { kind, ja, en, span } = draft
      if (ask({ act: 'note', kind, ja: ja.trim().replace(/\s*\n\s*/g, ' '), en: en.trim().replace(/\s*\n\s*/g, ' ') || undefined, span })) tell()
    }, 'main')))
  }

  // ---- What is new.
  const split = text => text.split('\n').map(l => l.trim()).filter(Boolean)
  function edit(n) {
    if (n !== entry) entry = n ? { id: n.id, date: n.date, ja: n.ja[0], lines: n.ja[1].join('\n'), en: n.en?.[0] ?? '', more: n.en?.[1].join('\n') ?? '', title: n.ja[0] } : entry && !entry.id ? entry : { date: today(clock()), ja: '', lines: '', en: '', more: '' }
    const e = entry, box = sheet('news', e.id ? '更新情報を直す' : '更新情報を足す')
    const [date] = field('日付', 'input', { type: 'date', id: 'newsDate', value: e.date }, v => { e.date = v })
    const [ja] = field('題', 'input', { id: 'newsJa', maxLength: titleLimit, value: e.ja }, v => { e.ja = v })
    const [lines] = field('中身（1行に1つ、' + linesInNews + '行まで）', 'textarea', { id: 'newsLines', maxLength: (lineLimit + 1) * linesInNews, rows: 5, value: e.lines }, v => { e.lines = v })
    const [en] = field('英語の題（空のままでも出せます）', 'input', { id: 'newsEn', maxLength: titleLimitEn, value: e.en }, v => { e.en = v })
    const [more] = field('英語の中身', 'textarea', { id: 'newsMore', maxLength: (lineLimitEn + 1) * linesInNews, rows: 5, value: e.more }, v => { e.more = v })
    box.append(date, ja, lines, english('news', () => [e.ja, ...split(e.lines)]), en, more, button('保存して見せる', () => {
      if (!e.ja.trim()) return toast('題を書いてください', true)
      ask({ act: 'newsput', id: e.id, date: e.date, ja: [e.ja.trim(), split(e.lines)], en: e.en.trim() ? [e.en.trim(), split(e.more)] : undefined })
    }, 'main'))
    if (e.id) box.append(button('この更新情報を消す', () => drop(e), 'danger'))
    box.append(note('入室画面・設定・紹介ページの「更新情報」に出ます。ほかの人に出るまで、1分ほどかかることがあります。'), button('もどる', () => { if (e.id) entry = null; tell() }, 'quiet'))
  }
  function drop(e) {
    const box = sheet('unnews', 'この更新情報を消しますか？'), who = el('p', undefined, 'handWho')
    who.append(own(e.title))
    box.append(who, note(/^b\d+$/.test(e.id) ? 'あとから「戻す」で元に戻せます。' : '消すと、元には戻せません。'), keys(button('もどる', () => edit(entry), 'quiet'), button('消す', () => { ask({ act: 'newsdrop', id: e.id, title: e.title }); entry = null; tell() }, 'danger')))
  }

  // ---- The town itself.
  function here() {
    const body = page('town')
    body.id = 'keepTown'
    fillTown()
  }
  function card(title, text, ...all) {
    const c = el('div', undefined, 'keepCard'), top = el('p')
    top.append(el('strong', title))
    c.append(top, ...text, keys(...all))
    return c
  }
  const line = (...parts) => { const s = el('small'); s.append(...parts.flatMap((p, i) => i ? ['　', p] : [p])); return s }
  function fillTown() {
    const body = showing('town') && document.getElementById('keepTown')
    if (!body) return
    const { sky, fire, shut } = town.state, now = clock(), live = online.channels(), on = sky && (sky.until === null || sky.until > now), lit = fire && fireEnd(fire) > now
    const air = live.map(c => {
      const row = el('div', undefined, 'keepRow')
      row.append(own(c.name), line(el('span', where(c.room)), el('span', c.video ? 'カメラ＋音声' : '音声のみ'), el('span', c.viewers + '人が視聴中')), button('止める', () => uncast(c)))
      return row
    })
    body.replaceChildren(
      card('天気と時間', [on ? line(...sky.weather ? [el('span', sky.weather)] : [], ...sky.period === undefined ? [] : [el('span', periods[sky.period])], el('span', rest(sky.until))) : line(el('span', '東京の天気と日本時間のまま'))],
        ...on ? [button('元に戻す', () => ask({ act: 'unsky' }), 'quiet')] : [], button('変える', setSky)),
      card('海の花火', [lit ? line(el('span', fire.at > now ? 'あと' + restText(fire.at - now) + 'で打ち上げ' : '打ち上げ中'), el('span', fire.shapes.length + '発')) : line(el('span', '毎晩19時から、10分ごとに上がっています'))],
        lit ? button('取りやめる', () => ask({ act: 'unfire' }), 'quiet') : button('打ち上げる', setFire)),
      card('配信中の人', air.length ? air : [line(el('span', 'いま配信している人はいません'))]),
      card('メンテナンス', [shut && shut.until > now ? line(el('span', shut.at > now ? 'あと' + restText(shut.at - now) + 'で始まります' : 'メンテナンス中です', 'keepChip ' + (shut.at > now ? 'warn' : 'danger')), ...shut.at > now ? [] : [el('span', rest(shut.until) + 'で自動で終わります')]) : line(el('span', '街は開いています'))],
        shut && shut.until > now ? button(shut.at > now ? '取りやめる' : '街を開ける', () => ask({ act: 'open' }), 'main') : button('街を閉める', setShut)))
  }
  function setSky() {
    const box = sheet('sky', '天気と時間を変える')
    box.append(...choice('天気', [[undefined, '東京のまま'], ...Object.keys(weatherTypes).map(w => [w, w])], sky.weather, v => { sky.weather = v }),
      ...choice('時間', [[undefined, '日本時間'], ...[3, 2, 1, 0].map(p => [p, periods[p]])], sky.period, v => { sky.period = v }),
      ...choice('いつまで', skySpans.map(n => [n, held(n)]), sky.span, v => { sky.span = v }),
      note('街のみんなの空が変わります。設定で天気や時間を自分で選んでいる人には効きません。時計塔は日本時間のままです。'),
      keys(button('もどる', here, 'quiet'), button('街に反映する', () => {
        if (sky.weather === undefined && sky.period === undefined) return toast('天気か時間を選んでください', true)
        ask({ act: 'sky', ...sky })
        here()
      }, 'main')))
  }
  function setFire() {
    const box = sheet('fire', '海の花火を打ち上げる'), label = el('label', undefined, 'keepTick'), tick = el('input')
    Object.assign(tick, { type: 'checkbox', id: 'fireTell', checked: show.tell, onchange: () => { show.tell = tick.checked } })
    label.append(tick, el('span', '街のみんなにお知らせも出す'))
    box.append(...choice('形', [[mixed, '形をまぜる'], ...patterns.map((p, i) => [i, p])], show.shape, v => { show.shape = v }),
      ...choice('数', fireCounts.map(n => [n, n + '発']), show.count, v => { show.count = v }),
      ...choice('いつ', fireWaits.map(n => [n, n < 60 ? n + '秒後' : n / 60 + '分後']), show.wait, v => { show.wait = v }),
      label, note('8秒に1発ずつ上がります。浜と高台と灯台の島から見えます。'),
      keys(button('もどる', here, 'quiet'), button('打ち上げる', () => { ask({ act: 'fire', ...show }); here() }, 'main')))
  }
  function uncast(c) {
    const box = sheet('uncast', '配信を止めますか？'), who = el('p', undefined, 'handWho')
    who.append(own(c.name), el('span', ' の配信'))
    box.append(who, note('本人にも知らせます。本人は、もう一度配信を始められます。続けて止めたいときは「ミュート」を使ってください。'), keys(button('もどる', here, 'quiet'), button('止める', () => { ask({ act: 'uncast', id: c.host }); here() }, 'danger')))
  }
  function setShut() {
    const box = sheet('shut', '街を閉めますか？')
    box.append(note('始まると、街にいる人は外に出て、新しく入れなくなります。その間も一人では歩けます。あなたと任命した人は、街にも部屋にも入れます。'),
      ...choice('いつから', shutWaits.map(n => [n, spanText(n) + '後']), shut.wait, v => { shut.wait = v }),
      ...choice('長くてもここまで', shutSpans.map(n => [n, spanText(n)]), shut.span, v => { shut.span = v }),
      note('始まるまで、街のみんなの画面に残り時間が出ます。時間が来ると自動で開きます。早く終わったら、いつでも開けられます。'),
      keys(button('もどる', here, 'quiet'), button('閉める', () => { ask({ act: 'shut', ...shut }); here() }, 'danger')))
  }

  function fill() { fillTell(); fillTown() }
  return {
    tell, here, fill,
    sheets: ['tell', 'note', 'check', 'news', 'unnews', 'town', 'sky', 'fire', 'uncast', 'shut'],
    receive(m) {
      if (m.act === 'news') { news = m.news; fillTell() }
      else if (m.act === 'drafted') {
        waiting = false
        if (m.what === 'note') [draft.en] = m.lines
        else if (entry) [entry.en, entry.more] = [m.lines[0], m.lines.slice(1).join('\n')]
        again()
        toast('英語の下書きができました。読み直してから出してください', true)
      } else if (m.act === 'done') {
        if (m.what === 'note') draft = blank()
        if (m.what === 'newsput') { entry = null; tell(); toast('更新情報を保存しました', true) }
      } else if (m.act === 'no' && waiting) { waiting = false; again(); return false }
      else return false
      return true
    },
    clear() { news = []; draft = blank(); entry = null; waiting = false },
  }
}
