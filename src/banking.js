// しおかぜ銀行 for its customers: the cash machines (in the bank and in the convenience store) and the
// four windows. Amounts are typed on a pad; nothing moves before the figures were looked at once
// more. The third window also has the password that opens the same purse on another device.
import { bankName } from './bank-front.js'
import { cash } from './money.js'
import { limit, poiText } from './account.js'

const $ = id => document.getElementById(id), many = poiText
const kinds = { poi: ['ポイ', 'ポイ'], medals: ['メダル', '枚'] }
const sum = (kind, n) => (kind === 'poi' ? '' : 'メダル ') + many(n) + kinds[kind][1]
const day = at => new Date(at + 9 * 3600000).toISOString().slice(5, 16).replace('-', '/').replace('T', ' ')
// Adding a digit to what is on the pad. It never holds more than there is.
export function typed(n, key, most) {
  if (key === 'all') return most
  if (key === 'back') return Math.floor(n / 10)
  if (key === 'clear') return 0
  return Math.min(most, n * 10 ** key.length + Number(key))
}

export function banking({ panel, toast, wallet, line, modal }) {
  let place = null
  function button(text, click, kind = '', box = $('tellerKeys')) {
    const b = document.createElement('button')
    b.className = 'streetChoice ' + kind
    b.textContent = text
    b.onclick = click
    box.append(b)
    return b
  }
  const says = text => place.says ? `<p class="tellerSays">「${text}」</p>` : ''
  function show(html) { panel(place.title, `<div class="teller${place.says ? '' : ' machine'}">${html}</div><div id="tellerKeys"></div>`) }
  const table = () => {
    const w = wallet(), cell = n => `<td>${many(n)}</td>`
    return `<table class="accounts"><tr><th></th><th>ポイ</th><th>メダル</th></tr><tr><th>手持ち</th>${cell(w.poi)}${cell(w.medals)}</tr><tr class="kept"><th>お預かり</th>${cell(w.safe.poi)}${cell(w.safe.medals)}</tr></table>`
  }
  const ready = () => wallet().online || (toast('いま、銀行とつながっていません。少し待ってから、もう一度どうぞ'), false)
  function home() {
    show(says('いらっしゃいませ') + (place.says ? '' : '<p class="screenLine">いらっしゃいませ。ご希望のお取引を押してください</p>') + table())
    button('お預け入れ', () => amount(1), 'main')
    button('お引き出し', () => amount(-1), 'main')
    button('通帳を見る', passbook)
  }

  /* ------- in and out */
  function amount(way, kind = 'poi', n = 0) {
    if (!ready()) return
    const w = wallet(), from = way > 0 ? w : w.safe, most = Math.min(from[kind], limit - (way > 0 ? w.safe[kind] : 0))
    show(says(way > 0 ? 'お預け入れですね。いくらになさいますか？' : 'お引き出しですね。いくらになさいますか？')
      + `<div class="purseKinds">${Object.entries(kinds).map(([k, [name]]) => `<button type="button" class="streetChoice${k === kind ? ' on' : ''}" data-kind="${k}" aria-pressed="${k === kind}">${name}<small>${way > 0 ? '手持ち' : 'お預かり'} ${many(from[k])}</small></button>`).join('')}</div>
      <output class="figure" id="figure" aria-live="polite"></output><div class="pad" id="pad" tabindex="-1"></div>`)
    const paint = () => {
      $('figure').innerHTML = `<small>${way > 0 ? 'お預け入れ' : 'お引き出し'}</small><b>${many(n)}</b>${kinds[kind][1]}`
      next.disabled = !n
    }
    const key = k => { n = typed(n, k, most); paint() }
    for (const [k, text] of [...'123456789'].map(k => [k, k]).concat([['back', '訂正'], ['0', '0'], ['all', '全部']])) {
      const b = button(text, () => key(k), k.length > 1 ? 'word' : '', $('pad'))
      b.dataset.key = k
      b.disabled = !most
    }
    for (const b of $('contents').querySelectorAll('[data-kind]')) b.onclick = () => amount(way, b.dataset.kind)
    button('もどる', place.home, 'quiet')
    const next = button('確認', () => confirm(way, kind, n), 'main')
    $('pad').onkeydown = e => {
      const k = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'back' : null
      if (k && most) { e.preventDefault(); e.stopPropagation(); key(k) }
      else if (e.key === 'Enter' && n && e.target === $('pad')) { e.preventDefault(); confirm(way, kind, n) }
    }
    paint()
    $('pad').focus({ preventScroll: true })
  }
  const coins = (kind, n) => kind === 'poi' ? cash(n) : `<span class="medalPile" aria-hidden="true">${'<i></i>'.repeat(Math.min(5, 1 + Math.floor(Math.log10(n))))}</span>`
  function confirm(way, kind, n) {
    const w = wallet(), left = { ...w.safe }
    left[kind] += way * n
    show(says(way > 0 ? sum(kind, n) + 'をお預かりします。よろしいですか？' : sum(kind, n) + 'をお出しします。よろしいですか？')
      + `<div class="tray">${coins(kind, n)}<b>${sum(kind, n)}</b></div><p class="screenLine">${way > 0 ? 'お預け入れ' : 'お引き出し'}後のお預かり　${sum(kind, left[kind])}</p>`)
    button('もどる', () => amount(way, kind, n), 'quiet')
    const go = button(way > 0 ? '預ける' : '引き出す', async () => {
      if (!ready()) return
      go.disabled = true
      const sheet = $('tellerKeys'), done = await w.ask({ k: way > 0 ? 'put' : 'draw', [kind]: n })
      if (!modal.open || sheet !== $('tellerKeys')) return
      done ? receipt(done) : failed()
    }, 'main')
  }
  function failed() {
    show(says('申し訳ございません。いまのお取引は確かめられませんでした') + '<p class="screenLine">お取引を確かめられませんでした。下の残高をごらんください</p>' + table())
    button('はじめにもどる', place.home, 'main')
  }
  function receipt({ at, way, poi, medals, left }) {
    const kind = poi ? 'poi' : 'medals'
    show(says('ありがとうございました') + `<div class="receipt"><h3>ご利用明細</h3><p>${bankName}　${day(at)}</p>
      <dl><dt>${way > 0 ? 'お預け入れ' : 'お引き出し'}</dt><dd>${sum(kind, poi || medals)}</dd><dt>お預かり残高</dt><dd>${many(left.poi)}ポイ<br>メダル ${many(left.medals)}枚</dd></dl><p>ご利用ありがとうございました</p></div>`)
    button('つづける', place.home)
    button('おわる', () => modal.close(), 'main')
  }

  /* ------- the passbook */
  function passbook() {
    const { book } = wallet()
    show(says('通帳でございます') + table() + `<div class="passbook"><table><tr><th>日時</th><th>お取引</th><th>お預かり残高</th></tr>${book.length ? [...book].reverse().map(l => {
      const kind = l.poi ? 'poi' : 'medals'
      return `<tr><td>${day(l.at)}</td><td class="${l.way > 0 ? 'in' : 'out'}">${l.way > 0 ? '入' : '出'}　${sum(kind, l[kind])}</td><td>${sum(kind, l.left[kind])}</td></tr>`
    }).join('') : '<tr><td colspan="3" class="empty">まだお取引はありません</td></tr>'}</table></div>`)
    button('もどる', place.home, 'main')
  }

  /* ------- the password */
  const card = text => `<div class="secret"><small>引き継ぎの合言葉</small><b>${text.split(/[・\s]+/).map(w => `<span>${w}</span>`).join('')}</b></div>`
  function password() {
    if (!ready()) return
    const p = line.password
    show(says(p.made ? '合言葉のことですね。どうなさいますか？' : '合言葉を作ると、別の端末でも同じおさいふをお使いになれます')
      + (p.text ? card(p.text) + '<p class="handNote">この合言葉を知っている人は、だれでもこのおさいふを使えます。人には教えないでください。</p>'
        : p.made ? '<p class="handNote">合言葉は作ってありますが、この端末には控えがありません。わからなくなったときは、新しく作りなおせます。</p>'
          : '<p class="handNote">ポイ・メダル・お預かりが、そのまま別の端末でも使えます。ゲームの続きと最高記録は、端末ごとに残ります。</p>')
      + (p.many > 1 ? `<p class="handNote">いま <b>${p.many}台</b> の端末で、このおさいふを使っています。</p>` : ''))
    if (p.text) button('合言葉を写しとる', () => copy(p.text), 'main')
    if (!p.made) button('合言葉を作る', () => renew(false), 'main')
    else button('新しい合言葉にする', () => sure('新しい合言葉にすると、前の合言葉は使えなくなります。もうつながっている端末は、そのまま使えます。', '新しくする', () => renew(false)))
    if (p.many > 1) button('ほかの端末を切り離す', () => sure('ほかの端末では、このおさいふを使えなくなります。合言葉も新しくなります。', '切り離す', () => renew(true)))
    button('別の端末の合言葉を入れる', () => enter())
    if (p.before) button('この端末の前のおさいふに戻す', () => sure('いまのおさいふは、合言葉があればまた使えます。先に合言葉を書きとめておいてください。', '前のおさいふに戻す', async () => {
      if (await line.back()) { toast('前のおさいふに戻しました'); password() }
    }))
    button('もどる', place.home, 'quiet')
  }
  function sure(text, yes, go) {
    show(says('よろしいですか？') + `<p class="handNote">${text}</p>`)
    button('もどる', password, 'quiet')
    const b = button(yes, () => { b.disabled = true; go() }, 'main')
  }
  async function renew(alone) {
    const m = await line.renew(alone)
    if (!modal.open) return
    if (m?.act !== 'word') { toast(m?.text ?? 'いまは合言葉を作れません'); return password() }
    show(says('こちらが新しい合言葉です。書きとめておいてください') + card(m.text)
      + '<p class="handNote">別の端末でこの銀行に来て、3番の窓口で「別の端末の合言葉を入れる」を選んでください。</p><p class="handNote">この合言葉を知っている人は、だれでもこのおさいふを使えます。人には教えないでください。</p>')
    button('写しとる', () => copy(m.text), 'main')
    button('もどる', password, 'quiet')
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      toast('合言葉を写しとりました。大事な所にしまってください')
    } catch { toast('写しとれませんでした。紙に書きとめてください') }
  }
  function enter(value = '', note = '') {
    const w = wallet()
    show(says('合言葉をこちらにお書きください') + `<label class="wordField">合言葉<input id="wordInput" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ことば・ことば・ことば・ことば・ことば"></label><p class="wordNote" role="alert"></p>
      <p class="handNote">つなぐと、この端末でも合言葉のおさいふを使います。いまこの端末にあるおさいふ（${many(w.poi)}ポイ・メダル ${many(w.medals)}枚）は混ざらずに残り、あとで戻せます。</p>`)
    const input = $('wordInput')
    input.value = value
    $('contents').querySelector('.wordNote').textContent = note
    button('もどる', password, 'quiet')
    const go = button('つなぐ', async () => {
      const text = input.value.trim()
      if (!text || !ready()) return
      go.disabled = true
      const sheet = $('tellerKeys'), m = await line.link(text)
      if (!modal.open || sheet !== $('tellerKeys')) return
      if (m?.act === 'keeper') {
        show(says('管理人さんでしたか。いつもありがとうございます') + table() + '<p class="handNote">ポイは、使っても渡しても減りません。近くの人に贈るときは、左上の「ポイ」からどうぞ。</p>')
        return button('おわる', () => modal.close(), 'main')
      }
      if (m?.act === 'staff') {
        show(says('管理人さんから、お話をうかがっております。お待ちしていました') + '<p class="handNote">このおさいふで、管理人の部屋に入れるようになりました。「ルーラ」のいちばん上からどうぞ。ルーラのその行は、あなたの画面にだけ出ます。</p><p class="handNote">おさいふの中身は、そのままです。この合言葉は、もう使えません。</p>')
        return button('おわる', () => modal.close(), 'main')
      }
      if (m?.act !== 'linked') return enter(text, m?.text ?? 'いまはつなげられませんでした')
      show(says('つながりました。こちらのおさいふをお使いください') + table())
      button('おわる', () => modal.close(), 'main')
    }, 'main')
    input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) go.click() }
    input.focus({ preventScroll: true })
  }

  function advice() {
    show(says('はじめての方でも大丈夫ですよ') + `<dl class="advice"><dt>お預け入れ・お引き出し</dt><dd>1番と2番の窓口か、ATMでどうぞ。ATMはコンビニにもあります。手数料はいただきません。</dd>
      <dt>別の端末で使うとき</dt><dd>3番の窓口で合言葉をお作りください。別の端末で入れると、同じおさいふが開きます。</dd>
      <dt>2つの端末で同時に開いたとき</dt><dd>あとから開いたほうで使えます。</dd></dl>`)
    button('3番の窓口へ', () => window3(), 'main')
    button('おわる', () => modal.close(), 'quiet')
  }
  function window3() {
    place = { title: '3番窓口　通帳・合言葉', says: true, home: window3 }
    show(says('通帳と合言葉の窓口です') + table())
    button('合言葉', password, 'main')
    button('通帳を見る', passbook, 'main')
  }
  const windows = {
    1: () => { place = { title: '1番窓口　お預け入れ', says: true, home }; amount(1) },
    2: () => { place = { title: '2番窓口　お引き出し', says: true, home }; amount(-1) },
    3: window3,
    4: () => { place = { title: '4番窓口　ご相談', says: true, home: advice }; advice() },
  }
  return {
    machine() { place = { title: bankName + '　ATM', says: false, home }; home() },
    window: n => windows[n](),
  }
}
