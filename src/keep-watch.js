// The sheets of the computer in the keeper's room about the people of the town: who is there, what was
// reported, who is stopped, and the record of what was done. What may be done is settled by the town
// (worker/guard.js). Names and words of others are always text, never markup.
import { patterns } from './almanac.js'
import { periods } from './daycycle.js'
import { banSpans, memoMost, muteSpans, restText, spanText } from './guard.js'

const stamp = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
const deeds = {
  mute: 'ミュート', unmute: 'ミュートを解除', kick: '退出', ban: 'BAN', unban: 'BANを解除', pass: '発言を許可', clear: '通報を片づけ',
  issue: '合言葉を作成', redeem: '合言葉を使用', revoke: '任命を取り消し', invite: '招待', end: '招待を終了',
  note: 'お知らせを出した', unnote: 'お知らせを消した', news: '更新情報を足した', renews: '更新情報を直した', unnews: '更新情報を消した', backnews: '更新情報を戻した',
  sky: '天気と時間を変更', unsky: '天気と時間を元に戻した', fire: '花火を打ち上げ', unfire: '花火を取りやめ', uncast: '配信を止めた', shut: '街を閉めた', open: '街を開けた',
  call: '呼び寄せ', reply: '「管理人へ」に返事', unreply: '「管理人へ」の返事を消去', remove: '「管理人へ」を削除', wipe: '絵を削除',
}
// What was chosen, where there are no words of anybody's.
const chosen = l => [l.kind === 'urgent' && '緊急', l.weather, periods[l.period], l.act === 'fire' && (patterns[l.shape] ?? '形をまぜる'), l.count && l.count + '発'].filter(Boolean)
const kinds = { note: '伝言板', picture: 'もなちゃとの絵' }

export function keepWatch({ el, button, own, sheet, showing, ask, where, online, clock, invite, desk, letters, eye, go, helm }) {
  let people = [], left = [], reports = [], marks = [], log = null, search = '', who = null
  const info = id => people.find(p => p.id === id)
  const chip = (text, kind = '') => el('span', text, 'keepChip ' + kind)
  const waiting = () => people.filter(p => p.like !== undefined)
  const tabs = [['people', '人', () => waiting().length, all], ['reports', '通報', () => reports.length, showReports], ['marks', '制限中', () => 0, showMarks], ['tell', '知らせ', () => 0, () => helm.tell()], ['town', '街', () => 0, () => helm.here()], ['desk', '招待・任命', () => 0, desk], ['log', '記録', () => 0, showLog]]

  // The row of tabs above every list. The number is what waits for an answer.
  function head(name) {
    const row = el('div', undefined, 'keepTabs')
    for (const [id, text, count, open] of tabs) {
      const b = el('button', undefined), n = count()
      b.append(el('span', text))
      if (n) b.append(el('em', String(n)))
      b.setAttribute('aria-pressed', String(id === name))
      b.onclick = open
      row.append(b)
    }
    return row
  }
  function page(name) {
    const box = sheet(name), body = el('div', undefined, 'keepBody')
    box.append(head(name), body)
    return body
  }
  const note = text => el('p', text, 'handNote')
  const since = p => p?.since ? ['　', el('span', '入室から ' + restText(clock() - p.since))] : []
  function chips(p) {
    const list = []
    if (p?.mute !== undefined) list.push(chip('ミュート中', 'warn'))
    if (p?.like !== undefined) list.push(chip('確認待ち', 'warn'))
    if (p?.cast) list.push(chip('配信中'))
    if (p?.staff) list.push(chip('任命した人'))
    return list
  }

  // ---- Everybody in the town.
  function all() {
    const body = page('people'), find = el('input')
    Object.assign(find, { type: 'search', id: 'keepFind', placeholder: '名前か場所でさがす', autocomplete: 'off', value: search })
    find.setAttribute('aria-label', '名前か場所でさがす')
    find.onkeydown = e => e.stopPropagation()
    find.oninput = () => { search = find.value; fillPeople() }
    const list = el('div', undefined, 'keepList'), gone = el('div', undefined, 'keepList')
    list.id = 'keepAll'
    gone.id = 'keepGone'
    body.append(button('モニターを見る', () => eye.open({}), 'main'), find, list, gone)
    fillPeople()
  }
  function fillPeople() {
    if (!showing('people')) return
    const plain = s => s.normalize('NFKC').toLowerCase(), key = plain(search.trim()), fits = (...s) => !key || s.some(t => plain(t ?? '').includes(key))
    const town = online.townsfolk().map(p => ({ ...p, ...info(p.id), at: where(p.room) })).filter(p => fits(p.name, p.at))
    const first = p => p.like !== undefined ? 0 : p.mute !== undefined ? 1 : 2
    town.sort((a, b) => first(a) - first(b) || (a.since ?? 0) - (b.since ?? 0))
    const rows = town.map(p => {
      const row = el('div', undefined, 'keepRow'), name = own(p.name), small = el('small')
      small.append(el('span', p.at || '場所を確認しています'), ...since(p), ...chips(p))
      row.append(name, small, button('選ぶ', () => person(p)))
      return row
    })
    document.getElementById('keepAll').replaceChildren(el('h3', '街にいる人 ' + town.length + '人'), ...rows.length ? rows : [note(key ? '見つかりませんでした。' : 'いま、街にはほかの人がいません。')])
    const before = left.filter(p => fits(p.name))
    document.getElementById('keepGone').replaceChildren(...before.length ? [el('h3', 'さっきまでいた人'), ...before.map(p => {
      const row = el('div', undefined, 'keepRow'), small = el('small')
      small.append(el('span', restText(clock() - p.at) + '前に退出'))
      row.append(own(p.name), small, button('選ぶ', () => person({ ...p, gone: true })))
      return row
    }), note('1時間だけ覚えています。')] : [])
  }

  // ---- One of them. `p.report` when one comes from a report.
  function person(p) {
    who = p
    sheet('person')
    fillPerson()
  }
  function fillPerson() {
    const box = showing('person')
    if (!box) return
    const p = who, here = online.townsfolk().find(t => t.id === (p.report?.who ?? p.id)), now = here && info(here.id), target = here?.id ?? p.report?.id ?? p.id, name = el('p', undefined, 'handWho'), small = el('p', undefined, 'keepWhere')
    name.append(own(p.name))
    if (here) small.append(el('span', where(here.room) || '場所を確認しています'), ...since(now), ...chips(now))
    else small.append(el('span', 'いまは街にいません'))
    box.replaceChildren(name, small)
    if (p.report) box.append(quote(p.report.text, '通報された発言'))
    if (now?.like !== undefined) {
      const why = el('p', undefined, 'handNote')
      why.append(el('span', 'BANした人と同じ回線です：'), own(now.like))
      box.append(why, note('家族や、同じ携帯会社の別の人かもしれません。発言は、まだだれにも届いていません。'))
      for (const text of now.said ?? []) box.append(quote(text, '送ろうとした発言'))
      box.append(button('発言を許可する', () => ask({ act: 'pass', id: here.id }), 'main'))
    }
    if (now?.mute !== undefined) box.append(note(now.mute ? 'ミュート中です。あと' + restText(now.mute - clock()) + 'で終わります。' : 'ミュート中です。解除するまで続きます。'))
    const keys = el('div', undefined, 'keepKeys')
    if (here) keys.append(button('追う', () => eye.follow(here.id)), button('そばへ飛ぶ', () => go.fly(here)), button('呼び寄せ', () => go.call(here)), button('招待', () => invite(here)))
    keys.append(button('ミュート', () => stop('mute', target, p.name)))
    if (here) keys.append(button('退出', () => stop('kick', target, p.name)))
    keys.append(button('BAN', () => stop('ban', target, p.name), 'danger'))
    box.append(keys, button('もどる', eye.active ? eye.back : p.report ? showReports : all, 'quiet'))
  }
  function quote(text, label) {
    const q = el('blockquote', undefined, 'keepQuote')
    q.append(el('small', label), own(text))
    return q
  }
  const about = {
    mute: ['ミュートする', 'を、ミュートしますか？', 'チャット・伝言板・絵・配信が使えなくなります。歩いたり遊んだりはできます。本人にも知らせます。'],
    kick: ['退出させる', 'を、退出させますか？', 'すぐに街の外へ出します。1分たつと、また入れます。'],
    ban: ['BANする', 'を、BANしますか？', 'すぐに街の外へ出し、期間が終わるまで入れません。名前を変えても、同じ端末か同じおさいふなら入れません。同じ回線から来た別の人は、発言だけ確認待ちになります。'],
  }
  function stop(kind, id, name) {
    const [doIt, question, text] = about[kind], spans = { mute: muteSpans, ban: banSpans }[kind], box = sheet('stop'), title = el('p', undefined, 'handWho')
    let span = kind === 'mute' ? 10 : 1440
    title.append(own(name), el('span', question))
    box.append(title, note(text))
    const memo = el('input')
    if (spans) {
      const keys = el('div', undefined, 'keepKeys spans'), all = spans.map(n => {
        const b = button(spanText(n), () => { span = n; mark() })
        keys.append(b)
        return [n, b]
      }), mark = () => { for (const [n, b] of all) b.setAttribute('aria-pressed', String(n === span)) }
      mark()
      const label = el('label', 'メモ（本人には見えません）', 'wordField')
      Object.assign(memo, { id: 'keepMemo', maxLength: memoMost, autocomplete: 'off', placeholder: 'なくてもかまいません' })
      memo.onkeydown = e => e.stopPropagation()
      label.append(memo)
      box.append(keys, label)
    }
    box.append(button(doIt, () => { ask({ act: kind, id, span: spans ? span : undefined, why: memo.value || undefined }); kind === 'kick' ? all() : showMarks() }, kind === 'ban' ? 'danger' : 'main'), button('もどる', () => person(who), 'quiet'))
  }

  // ---- What was reported.
  function showReports() {
    const body = page('reports'), list = el('div', undefined, 'keepList')
    list.id = 'keepReports'
    body.append(list, note('通報は24時間で消えます。'), button('「管理人へ」を開く', letters, 'quiet'))
    fillReports()
  }
  function fillReports() {
    if (!showing('reports')) return
    document.getElementById('keepReports').replaceChildren(...reports.length ? reports.map(r => {
      const card = el('div', undefined, 'keepCard'), top = el('p'), small = el('small'), keys = el('div', undefined, 'keepKeys')
      top.append(own(r.name), ...r.here ? [chip('街にいます')] : [])
      small.append(el('span', stamp.format(r.at)), ...r.kind ? ['　', el('span', kinds[r.kind])] : [], ...r.by ? ['　', el('span', '通報した人：'), own(r.by)] : [])
      keys.append(button('片づける', () => ask({ act: 'clear', id: r.id }), 'quiet'), button('この人を選ぶ', () => person({ id: r.who, name: r.name, report: r })))
      card.append(top, own(r.text), small, keys)
      return card
    }) : [note('通報はありません。')])
  }

  // ---- Who is stopped.
  function showMarks() {
    const body = page('marks'), list = el('div', undefined, 'keepList')
    list.id = 'keepMarks'
    body.append(list)
    fillMarks()
  }
  function fillMarks() {
    if (!showing('marks')) return
    document.getElementById('keepMarks').replaceChildren(...marks.length ? marks.map(m => {
      const row = el('div', undefined, 'keepRow'), small = el('small')
      small.append(chip(m.kind === 'ban' ? 'BAN' : 'ミュート', m.kind === 'ban' ? 'danger' : 'warn'), el('span', m.until === null ? '解除するまで' : 'あと' + restText(m.until - clock())), '　', own(m.by), ...m.why ? ['　', own(m.why)] : [])
      row.append(own(m.name), small, button('解除', () => ask({ act: 'free', id: m.id })))
      return row
    }) : [note('止めている人はいません。')])
  }

  // ---- The record.
  function showLog() {
    page('log').id = 'keepLog'
    ask({ act: 'log' })
    fillLog()
  }
  function fillLog() {
    if (!showing('log')) return
    document.getElementById('keepLog').replaceChildren(...!log ? [note('読み込んでいます…')] : log.length ? [...log.map(l => {
      const row = el('div', undefined, 'keepLine'), top = el('p'), small = el('small')
      top.append(el('span', deeds[l.act] ?? l.act, 'keepDeed'), own(l.name ?? l.text ?? ''), ...chosen(l).flatMap(t => [' ', el('span', t, 'keepChip')]), ...l.span !== undefined ? ['　', el('span', l.act === 'sky' && !l.span ? '戻すまで' : spanText(l.span))] : [])
      small.append(el('span', stamp.format(l.at)), '　', own(l.by), ...l.why ? ['　', own(l.why)] : [])
      row.append(top, small)
      return row
    }), note('新しい順に300件まで残ります。消すことはできません。')] : [note('まだ記録はありません。')])
  }

  function fill() {
    const name = tabs.map(t => t[0]).find(showing)
    if (name) showing(name).querySelector('.keepTabs')?.replaceWith(head(name))
    fillPeople(); fillPerson(); fillReports(); fillMarks()
  }
  return {
    head, all, fill, showReports, person,
    get waiting() { return waiting().length },
    get reported() { return reports.length },
    receive(m) {
      if (m.act === 'list') ({ people = [], left = [] } = m)
      else if (m.act === 'guard') {
        // The record has new lines when one of these lists has changed.
        ({ reports, marks } = m)
        if (showing('log')) ask({ act: 'log' })
      } else if (m.act === 'log') { log = m.log; return fillLog() }
      fill()
    },
    // The minutes go on while one looks at them.
    tick() { if (!document.activeElement?.closest?.('#keepSheet .keepList')) { fillPeople(); fillMarks() } },
    clear() { people = []; left = []; reports = []; marks = []; log = who = null; search = '' },
  }
}
