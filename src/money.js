// The money of the town as something to look at: a shell for 1 ポイ, a wooden token for 5, a
// blue silver coin for 10 and paper for 50 and 100. An amount is always shown in the fewest
// pieces. The medals of the game hall are gold and have nothing to do with this file.
export const kinds = [100, 50, 10, 5, 1]
export const titles = { 100: ['100ポイ札', ''], 50: ['50ポイ札', ''], 10: ['10ポイ', '銀青の硬貨'], 5: ['5ポイ', '木のトークン'], 1: ['1ポイ', '貝がら'] }
export const isNote = kind => kind >= 50
export const pictures = typeof embeddedPoi === 'undefined' ? {} : embeddedPoi

export function split(amount) {
  let rest = Math.max(0, Math.floor(amount) || 0)
  return kinds.map(kind => {
    const n = Math.floor(rest / kind)
    rest -= n * kind
    return [kind, n]
  })
}
// One entry for each piece, the largest first, and never more than there is room for.
export function pieces(amount, most = 6) {
  const list = []
  for (const [kind, n] of split(amount)) for (let i = 0; i < n && list.length < most; i++) list.push(kind)
  return list
}

// Every picture is written into the page once, however often it is shown.
let dyed = false
export function dye() {
  if (dyed || typeof document === 'undefined') return
  dyed = true
  const sheet = document.createElement('style')
  sheet.textContent = Object.entries(pictures).map(([name, url]) => `.poi-${name}{background-image:url(${url})}`).join('')
  document.head.append(sheet)
}
const picture = (name, more = '') => `<span class="poi poi-${name}${parseInt(name) >= 50 ? ' note' : ''}"${more}></span>`
// A few pieces side by side; they fall into place one after the other unless they are still.
export function cash(amount, { most = 6, still = false } = {}) {
  dye()
  return `<span class="cash${still ? ' still' : ''}" aria-hidden="true">${pieces(amount, most).map((kind, i) => picture(kind, ` style="--i:${i}"`)).join('')}</span>`
}
// The small tray on a counter: what was paid, and what came back for it.
export const tray = (amount, got = '') => `<div class="tray">${cash(amount)}${got && `<em>→</em><b>${got}</b>`}</div>`
// Sentences that tell of money received get the money itself beside them.
const told = /＋(\d+)ポイ|(\d+)ポイ(?:もらった|をプレゼント)/
export const toldOf = text => { const m = told.exec(text); return m ? +(m[1] ?? m[2]) : 0 }
export function dress(el) {
  const n = toldOf(el.textContent)
  if (n) el.insertAdjacentHTML('beforeend', cash(n))
  return el
}
// What is in the purse. Each kind can be turned over.
export const pocketful = amount => {
  dye()
  return '<div class="wealth">' + split(amount).map(([kind, n]) => `<button type="button" class="pile${isNote(kind) ? ' paper' : ''}${n ? n > 2 ? ' many' : n > 1 ? ' two' : '' : ' none'}" aria-label="${titles[kind].join('　').trim()}　${n}枚。押すと裏返ります"><span class="turn">${picture(kind)}${picture(kind + '-back')}</span><small>${titles[kind][0]}<b>×${n.toLocaleString('ja-JP')}</b>${titles[kind][1] && `<span>${titles[kind][1]}</span>`}</small></button>`).join('') + '</div>'
}
export function turnable(box) {
  for (const pile of box.querySelectorAll('.pile')) pile.onclick = () => pile.classList.toggle('over')
}
