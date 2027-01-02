// The room of the keeper as far as it is sheets of paper: the line in the list of places for whoever may
// come in, the computer on the desk with its invitations and passwords, and the invitation itself for
// whoever gets one. Who may do what is settled by the town (worker/keep.js); here it is only shown.
// Names are written by other people: always as text, never as markup.
import { areaName } from './chat-area.js'
import { guestMinutes } from './keep.js'
import { keepGo } from './keep-go.js'
import { keepTown } from './keep-town.js'
import { keepWatch } from './keep-watch.js'

const $ = id => document.getElementById(id)
const left = ms => Math.max(1, Math.ceil(ms / 60000))
const day = at => new Date(at + 9 * 3600000).toISOString().slice(0, 10).replaceAll('-', '/')
export const keepTitle = '管理人の部屋'

export function keepPanel({ panel, modal, toast, online, wallet, key, go, home, letters, roomName, eye, travel, town, now = () => Date.now() }) {
  let me = null, list = null, offset = 0, invited = null, fresh = null, draft = '', page = '', waiting = false, told = true, filled = 0
  const clock = () => now() + offset
  const el = (tag, text, name) => {
    const e = document.createElement(tag)
    if (text !== undefined) e.textContent = text
    if (name) e.className = name
    return e
  }
  const button = (text, click, kind = '') => {
    const b = el('button', text, 'streetChoice ' + kind)
    b.onclick = click
    return b
  }
  const own = text => { const b = el('b', text); b.dataset.own = ''; return b }
  // A sheet of its own, so that an answer that comes late never writes over something else.
  function sheet(name, title = '管理人のPC') {
    page = name
    panel(title, '<div id="keepSheet"></div>')
    return $('keepSheet')
  }
  const showing = name => modal.open && page === name && $('keepSheet')
  const ask = m => online.keep(m) || toast('いま、街につながっていません')
  const where = room => areaName(room) ?? roomName(room) ?? ''

  // ---- The computer on the desk. Everything about the people of the town is in keep-watch.js.
  const watch = keepWatch({ el, button, own, sheet, showing, ask, where, online, clock, invite: p => minutes(p), desk: () => desk(), letters, eye, go: { fly: p => out.fly(p), call: p => out.call(p) }, helm: { tell: () => helm.tell(), here: () => helm.here() } })
  const helm = keepTown({ el, button, own, sheet, showing, ask, head: name => watch.head(name), where, town, online, toast })
  const out = keepGo({ el, button, own, sheet, showing, ask, where, online, modal, toast, travel, eye, now, changed: () => { tag(); if (me) eye.posts(out.views) } })
  function open() {
    if (!me || me.role === 'guest') return
    fresh = null
    ask({ act: 'list' })
    ask({ act: 'watch' })
    watch.all()
  }
  function desk() {
    const box = sheet('desk')
    box.append(watch.head('desk'))
    box.append(el('p', '招待した人も、あなたも、この部屋にいるあいだは街の人から見えません。', 'handNote'))
    box.append(el('h3', '部屋に招待する'))
    const guests = el('div', undefined, 'keepList'), people = el('div', undefined, 'keepList')
    guests.id = 'keepGuests'
    people.id = 'keepPeople'
    box.append(guests, people)
    if (me.role === 'keeper') {
      box.append(el('h3', '任命した人'))
      const staff = el('div', undefined, 'keepList')
      staff.id = 'keepStaff'
      box.append(staff, button('新しく任命する', appoint, 'main'))
    }
    fill()
  }
  function fill() {
    if (!showing('desk')) return
    const guests = $('keepGuests'), people = $('keepPeople'), staff = $('keepStaff')
    guests.replaceChildren(...(list?.guests ?? []).map(g => {
      const row = el('div', undefined, 'keepRow'), text = el('small')
      if (g.until) text.append(el('span', g.inside ? '部屋にいます' : '接続が切れています'), '　', el('span', '残り ' + left(g.until - clock()) + '分'))
      else text.textContent = '返事を待っています'
      row.append(own(g.name), text, button(g.until ? '終わりにする' : '取り消す', () => ask({ act: 'end', id: g.id })))
      return row
    }))
    // Whoever has already been asked stands above.
    const asked = new Set((list?.guests ?? []).map(g => g.peer)), town = online.townsfolk().filter(p => !asked.has(p.id))
    people.replaceChildren(...town.map(p => {
      const row = el('div', undefined, 'keepRow')
      row.append(own(p.name), el('small', where(p.room)), button('招待', () => minutes(p)))
      return row
    }))
    if (!town.length && !guests.childElementCount) people.append(el('p', 'いま、街にはほかの人がいません。', 'handNote'))
    staff?.replaceChildren(...(list?.staff ?? []).map(s => {
      const row = el('div', undefined, 'keepRow')
      row.append(own(s.name), el('small', s.inside ? '部屋にいます' : s.used ? '任命ずみ' : '合言葉を渡したあと、まだ使われていません'), button('取り消す', () => revoke(s)))
      return row
    }))
    if (staff && !staff.childElementCount) staff.append(el('p', 'まだいません。合言葉を渡した人だけが、あなたと同じように部屋に入れます。', 'handNote'))
  }
  function minutes(p) {
    const box = sheet('minutes'), who = el('p', undefined, 'handWho')
    who.append(own(p.name), el('span', ' を、どのくらい招待しますか？'))
    const keys = el('div', undefined, 'keepKeys')
    for (const n of guestMinutes) keys.append(button(n + '分', () => { ask({ act: 'invite', id: p.id, minutes: n }); desk() }, 'main'))
    box.append(who, keys, el('p', '相手が受けたときから数えます。招待された人は、部屋と窓の景色を楽しめますが、PCは使えません。途中で終わりにすることもできます。', 'handNote'), button('もどる', desk, 'quiet'))
  }
  function appoint() {
    const box = sheet('appoint'), label = el('label', 'だれに渡しますか', 'wordField'), input = el('input'), next = button('合言葉を作る', () => {
      if (!input.value.trim()) return input.focus()
      next.disabled = true
      draft = input.value
      ask({ act: 'issue', name: input.value })
    }, 'main')
    Object.assign(input, { id: 'keepName', maxLength: 12, autocomplete: 'off', placeholder: '名前（12文字まで。あなた用の控え）', value: draft })
    input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) next.click() }
    label.append(input)
    box.append(el('p', '任命した人は、あなたと同じように姿を見せずに部屋へ入り、人を招待できます。合言葉を出したり取り消したりできるのは、あなただけです。', 'handNote'), label, next, button('もどる', desk, 'quiet'))
    input.focus({ preventScroll: true })
  }
  // The words are told once. The town keeps only their fingerprint.
  function words() {
    const box = sheet('words', '合言葉ができました'), who = el('p', undefined, 'handWho'), card = el('div', undefined, 'secret'), line = el('b')
    who.append(own(fresh.name), el('span', ' に渡す合言葉'))
    line.append(...fresh.text.split(/[・\s]+/).map(w => el('span', w)))
    card.append(el('small', '1人・1回だけ使えます'), line)
    const how = el('ol', undefined, 'keepHow')
    for (const t of ['この合言葉を、本人だけに伝えます。', '本人が、しおかぜ銀行の3番窓口で「合言葉」→「別の端末の合言葉を入れる」に入れます。', '本人のルーラのいちばん上に「管理人の部屋」が出ます。']) how.append(el('li', t))
    box.append(who, card, button('合言葉を写しとる', () => navigator.clipboard?.writeText(fresh.text).then(() => toast('合言葉を写しとりました'), () => toast('写しとれませんでした。書きとめてください')) ?? toast('写しとれませんでした。書きとめてください'), 'main'),
      how, el('p', 'この画面を閉じると、合言葉はもう見られません。なくしたときは、取り消して作り直してください。', 'handNote'), button('もどる', () => { fresh = null; desk() }, 'quiet'))
  }
  function revoke(s) {
    const box = sheet('revoke', '任命を取り消しますか？'), who = el('p', undefined, 'handWho')
    who.append(own(s.name), el('span', ' の任命'))
    box.append(who, el('p', '取り消すと、次から部屋に入れません。いま部屋にいるときは、すぐ街に戻ります。', 'handNote'), button('取り消す', () => { ask({ act: 'revoke', id: s.id }); desk() }, 'main'), button('もどる', desk, 'quiet'))
  }

  // ---- For whoever is invited.
  function offer() {
    if (!invited) return
    const box = sheet('offer', keepTitle)
    box.append(el('p', '管理人の部屋に招待されています', 'keepAsk'), el('p', invited.minutes + '分のあいだ、街の上にある部屋で過ごせます。', 'handNote'),
      el('p', '部屋にいるあいだ、街の人からは、あなたが街を出たように見えます。時間が来ると、街に戻ります。', 'handNote'))
    const keys = el('div', undefined, 'keepKeys')
    keys.append(button('断る', () => { online.keep({ act: 'decline', id: invited.id }); drop(); modal.close() }, 'quiet'), button('受ける', () => go(invited.key), 'main'))
    box.append(keys)
  }
  function drop() {
    invited = null
    if (showing('offer')) modal.close()
    tag()
  }
  function stay() {
    const box = sheet('stay', keepTitle)
    box.append(el('p', '残り ' + left(me.until - clock()) + '分', 'keepAsk'), el('p', '時間が来ると、街に戻ります。先に戻ることもできます。戻ると、この招待は終わります。', 'handNote'))
    const keys = el('div', undefined, 'keepKeys')
    keys.append(button('もう少しいる', () => modal.close(), 'quiet'), button('街へ戻る', () => { modal.close(); home() }, 'main'))
    box.append(keys)
  }
  // The little sign above: an invitation, or how long one may still stay.
  function tag() {
    const inner = me && me.role !== 'guest'
    const text = me?.until ? '残り ' + left(me.until - clock()) + '分' : inner ? watch.reported ? '通報 ' + watch.reported + '件' : watch.waiting ? '確認待ち ' + watch.waiting + '人' : '' : out.called ? '管理人が呼んでいます' : invited ? '招待が届いています' : ''
    if (tag.text === text) return
    tag.text = text
    $('keepTag').hidden = !text
    $('keepTag').classList.toggle('calling', !!inner || (!!invited || out.called) && !me)
    $('keepTag').textContent = text
  }
  $('keepTag').onclick = () => me?.until ? stay() : !me ? out.called ? out.shown() : offer() : watch.reported ? watch.showReports() : watch.all()

  const reasons = { time: '時間になったので、街に戻りました', ended: '招待が終わったので、街に戻りました', revoked: '任命が取り消されたので、街に戻りました' }
  let why = ''
  return {
    open, tag, fly: out.fly, call: out.call, saveView: out.save, dropView: out.unsave, person: watch.person, where,
    get views() { return out.views },
    get inside() { return !!me },
    get role() { return me?.role },
    // Whether the list of places has the line at all.
    get way() { return !!wallet()?.money.data.way },
    enter: () => go(key()),
    get busy() { return waiting },
    set busy(v) { waiting = v },
    // Let in, for the first time or once more after the line had broken.
    welcome({ role, until }) {
      me = { role, until }
      offset = 0
      invited = null
      why = ''
      tag()
      // What has come in meanwhile is said once.
      told = role === 'guest'
      if (!told) { online.keep({ act: 'watch' }); online.keep({ act: 'views' }) }
    },
    left() {
      me = list = fresh = null
      watch.clear()
      helm.clear()
      out.clear()
      if (['people', 'person', 'stop', 'reports', 'marks', 'log', 'desk', 'minutes', 'appoint', 'words', 'revoke', 'stay', ...out.sheets, ...helm.sheets].some(showing)) modal.close()
      tag()
    },
    barred(code) {
      toast(reasons[why] ?? (code === 4001 ? 'いま部屋がいっぱいです。あとでもう一度どうぞ' : code === 4006 ? '街に戻りました' : '部屋に入れませんでした'), true)
      why = ''
    },
    receive(m) {
      if (m.act === 'list') {
        offset = m.now - now()
        list = m
        fill()
        watch.receive(m)
        tag()
      } else if (m.act === 'guard' || m.act === 'log') {
        watch.receive(m)
        tag()
        if (!told && m.reports?.length) toast('通報が ' + m.reports.length + '件あります。机のPCで見られます', true)
        told = true
      } else if (m.act === 'alert') {
        toast(m.name + ({ report: ' が通報されました', held: ' の発言を止めて、確認を待っています', desk: ' が「管理人へ」に書きました' }[m.what] ?? ''), true)
      } else if (m.act === 'word') {
        fresh = m
        draft = ''
        words()
      } else if (m.act === 'no') {
        helm.receive(m)
        toast(m.text, true)
        if (showing('appoint')) appoint()
      } else if (out.receive(m) || helm.receive(m)) return
      else if (m.act === 'declined') toast(m.name + ' は、招待を受けませんでした', true)
      else if (m.act === 'over') why = m.why
      else if (m.act === 'invited') {
        invited = { ...m, until: now() + m.wait }
        tag()
        toast('管理人の部屋に招待されています', true)
        if (!modal.open) offer()
      } else if (m.act === 'gone' && invited?.id === m.id) {
        drop()
        toast('招待は取りやめになりました', true)
      }
    },
    // Something about the town itself has changed, or who is on the air.
    changed: () => { if (me) helm.fill() },
    peersChanged: () => { fill(); if (me) watch.fill() },
    tick() {
      if (invited && now() > invited.until) drop()
      out.tick()
      if (me?.until || invited) tag()
      if (me && modal.open && now() - filled > 20000) { filled = now(); watch.tick(); if (!document.activeElement?.closest?.('#keepSheet .keepCard, #keepSheet .keepList')) helm.fill() }
    },
  }
}
