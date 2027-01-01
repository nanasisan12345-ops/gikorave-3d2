// The part of the notice board that is for the keeper of the town: reports of faults and wishes,
// read by everybody, kept until the writer or the keeper takes them down.
import { t } from './language.js'
import { checkReply, checkReport, replyLimit, reportKinds, reportLimit, reportsEach, tidyReport } from './keeper-notes.js'

const $ = id => document.getElementById(id)
const clock = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const done = { post: '管理人への欄に書きました', edit: '書き直しました', remove: '消しました', reply: '返事を書きました' }
// Text of the visitors is never put in as markup.
function add(parent, tag, text, handler) {
  const el = document.createElement(tag)
  el.textContent = text
  if (handler) { el.type = 'button'; el.onclick = handler }
  parent.append(el)
  return el
}

export function keeperDesk(send) {
  // `items` is null until the town has told; `draft` outlives a look at another tab.
  let items = null, online = false, known = false, editing = null, word = ''
  // The keeper's answer that is being written, and for which of them.
  let able = false, answering = null, answer = ''
  let draft = { kind: reportKinds[0], text: '' }, kept = null
  const shown = () => $('modal').open && $('deskList')
  const say = text => { word = text; if ($('deskSaid')) $('deskSaid').textContent = text }
  function ask(payload) {
    if (!online || !send(payload)) return say('街に接続してからご利用ください')
    if (payload.act !== 'list') say('送信中…')
  }
  function fill() {
    if (!$('deskForm')) return
    $('deskKind').value = draft.kind
    $('deskText').value = draft.text
    $('deskSend').textContent = editing ? '書き直す' : '送る'
    $('deskStop').hidden = !editing
    left()
  }
  const left = () => { $('deskLeft').textContent = Array.from($('deskText').value).length + ' / ' + reportLimit }
  function edit(n) {
    if (!editing) kept = draft
    editing = n.id
    draft = { kind: n.kind, text: n.text }
    say('')
    fill()
    render()
    $('deskText').focus()
  }
  function stop() {
    if (!editing) return
    editing = null
    draft = kept ?? { kind: reportKinds[0], text: '' }
    kept = null
    fill()
    render()
  }
  // Kept while the list is drawn anew, because others may write at the same time.
  function respond(card, n) {
    const form = add(card, 'form', ''), box = add(form, 'textarea', ''), row = add(form, 'div', ''), count = add(row, 'span', '')
    form.id = 'deskReply'
    box.id = 'deskAnswer'
    box.rows = 3
    box.setAttribute('aria-label', '管理人の返事')
    box.placeholder = 'この書きこみへの返事（みんなが読めます）'
    box.value = answer
    const left = () => { count.textContent = Array.from(box.value).length + ' / ' + replyLimit }
    left()
    box.oninput = () => { answer = box.value; left() }
    add(row, 'button', 'やめる', () => { answering = null; render() })
    add(row, 'button', '返事を送る').className = 'send'
    form.onsubmit = e => {
      e.preventDefault()
      const text = tidyReport(answer), error = text ? checkReply(text) : '内容を書いてください'
      if (error) return say(error)
      ask({ act: 'reply', id: n.id, text })
    }
  }
  function render() {
    const list = shown()
    const cursor = document.activeElement?.id === 'deskAnswer' ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null
    if (!list) return
    $('deskForm').hidden = !online || !items
    list.replaceChildren()
    if (!online) return void add(list, 'p', '一人用では使えません。街に接続すると、読んだり書いたりできます。')
    if (!items) return void add(list, 'p', '読みこんでいます…')
    if (!items.length) add(list, 'p', 'まだ書きこみはありません。')
    for (const n of [...items].sort((a, b) => b.at - a.at)) {
      const card = add(list, 'article', '')
      card.dataset.report = reportKinds.indexOf(n.kind)
      card.classList.toggle('editing', n.id === editing)
      add(card, 'strong', n.kind + (n.mine ? '　あなたの書きこみ' : ''))
      add(card, 'p', n.text)
      add(card, 'small', n.name + ' ・ ' + clock.format(n.at) + (n.edited ? ' ・ 書き直しあり' : ''))
      if (n.reply) {
        const box = add(card, 'blockquote', '')
        add(box, 'strong', '管理人より')
        add(box, 'p', n.reply.text)
        add(box, 'small', clock.format(n.reply.at))
      }
      if (answering === n.id) { respond(card, n); continue }
      if (!n.mine && !n.clear) continue
      const tools = add(card, 'div', '')
      if (able && n.answer) {
        add(tools, 'button', n.reply ? '返事を直す' : '返事を書く', () => { answering = n.id; answer = n.reply?.text ?? ''; say(''); render(); $('deskAnswer').focus() })
        if (n.reply) add(tools, 'button', '返事を消す', () => { if (confirm(t('この返事を消しますか？'))) ask({ act: 'reply', id: n.id, text: '' }) })
      }
      if (n.mine) add(tools, 'button', '書き直す', () => edit(n))
      if (n.clear) add(tools, 'button', '消す', () => {
        if (confirm(t('この書きこみを消しますか？ 元には戻せません。'))) ask({ act: 'remove', id: n.id })
      })
    }
    if (cursor && $('deskAnswer')) { $('deskAnswer').focus(); $('deskAnswer').setSelectionRange(...cursor) }
  }
  return {
    // A town server from before this part would not understand.
    get hidden() { return online && !known },
    html: '<form id="deskForm"><select id="deskKind" aria-label="種類"></select>' +
      '<textarea id="deskText" rows="3" aria-label="管理人への報告・要望" placeholder="困ったことや、ほしいもの" required></textarea>' +
      '<div><span id="deskLeft"></span><button type="button" id="deskStop">やめる</button><button id="deskSend">送る</button></div></form>' +
      '<small>街のみんなが読めます。時間がたっても消えません。消せるのは書いた本人と管理人だけです。1人' + reportsEach + '件まで。URL・連絡先・個人情報は書かないでください。</small>' +
      '<div id="deskSaid" role="status"></div><section id="deskList"></section>',
    open() {
      for (const kind of reportKinds) $('deskKind').add(new Option(kind, kind))
      $('deskKind').onchange = () => { draft.kind = $('deskKind').value }
      $('deskText').oninput = () => { draft.text = $('deskText').value; left() }
      $('deskStop').onclick = () => { say(''); stop() }
      $('deskForm').onsubmit = e => {
        e.preventDefault()
        const text = tidyReport(draft.text), error = checkReport(draft.kind, text)
        if (error) return say(error)
        ask({ act: editing ? 'edit' : 'post', id: editing ?? undefined, kind: draft.kind, text })
      }
      word = ''
      fill()
      render()
      if (online) ask({ act: 'list' })
    },
    connect(ok, replies) {
      online = true
      known = ok
      able = !!replies
      items = null
      if (ok && shown()) ask({ act: 'list' })
      render()
    },
    // Another purse is open now, so other things may be one's own.
    again() { if (known && shown()) ask({ act: 'list' }) },
    disconnect() {
      online = known = false
      items = null
      render()
    },
    receive(m) {
      if (m.all) items = m.all
      else if (m.put && items) items = [...items.filter(n => n.id !== m.put.id), m.put]
      else if (m.gone && items) {
        items = items.filter(n => n.id !== m.gone)
        if (editing === m.gone) { stop(); say('この書きこみは消されました') }
        if (answering === m.gone) answering = null
      } else if (m.act) {
        say(m.error || done[m.act])
        if (!m.error && m.act === 'reply') answering = null
        if (!m.error && m.act === 'edit') stop()
        if (!m.error && m.act === 'post') { draft = { kind: draft.kind, text: '' }; fill() }
      }
      render()
    },
  }
}
