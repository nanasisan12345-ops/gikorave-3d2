// The notices of the keeper in the chat: each stands among the lines of the whole town as a card, and while it
// runs and its card is out of sight, one line above the chat says it still. That line opens to the full words.
// What somebody wrote is text, never markup.
import { icon } from './icons.js'

const labels = { plain: 'お知らせ', urgent: '緊急のお知らせ' }
function card(n) {
  const row = document.createElement('div'), head = document.createElement('small'), name = document.createElement('span'), words = document.createElement('strong')
  head.innerHTML = icon('horn')
  head.append(name)
  // Written by the keeper in both languages: nothing here to translate.
  words.dataset.own = ''
  row.append(head, words)
  write(row, n)
  return row
}
function write(row, n) {
  row.className = 'noteCard' + (n.kind === 'urgent' ? ' urgent' : '')
  row.firstChild.lastChild.textContent = labels[n.kind] ?? labels.plain
  row.lastChild.textContent = n.text
}
// Can the card be read where it stands? Most of it has to be inside the part of the chat that shows.
export const readable = (row, log) => row.height > 0 && Math.min(row.bottom, log.bottom) - Math.max(row.top, log.top) >= row.height * .6

// log: the lines of the whole town; folded: is the chat folded up; put: sets the line where it belongs now.
export function chatNotes({ log, folded, put, fold }) {
  const cards = new Map(), pin = document.createElement('div'), key = document.createElement('button'), all = document.createElement('div')
  let list = [], open = false, waiting = false
  pin.id = 'notePin'
  pin.hidden = true
  key.innerHTML = icon('horn')
  const words = document.createElement('span'), more = document.createElement('em'), arrow = document.createElement('span')
  words.className = 'words'
  key.append(words, more, arrow)
  all.className = 'noteAll'
  pin.append(key, all)
  key.onclick = () => { open = !open; look() }

  function look() {
    if (!folded()) waiting = false
    if (!list.length) open = waiting = false
    const gone = list.filter(n => { const c = cards.get(n.id); return !c?.isConnected || !readable(c.getBoundingClientRect(), log.getBoundingClientRect()) })
    pin.hidden = !open && !gone.length
    fold.classList.toggle('noteWaits', waiting)
    fold.classList.toggle('urgent', waiting && list.some(n => n.kind === 'urgent'))
    if (pin.hidden) return
    put(pin)
    const one = open ? list[0] : gone[0], rest = open ? 0 : gone.length - 1
    pin.className = (open ? 'open' : '') + (one.kind === 'urgent' ? ' urgent' : '')
    // Open, the words stand below, and the line only names them.
    if (open) delete words.dataset.own
    else words.dataset.own = ''
    const text = open ? labels.plain : one.text
    if (words.textContent !== text) words.textContent = text
    more.hidden = !rest
    more.textContent = rest ? 'ほか' + rest + '件' : ''
    arrow.innerHTML = icon(open ? 'up' : 'down')
    key.setAttribute('aria-expanded', open)
    key.title = open ? 'お知らせを閉じる' : 'お知らせを全部読む'
    all.hidden = !open
    all.replaceChildren(...(open ? list.map(card) : []))
  }
  // To the last line; a card that is higher than the chat is shown from its beginning.
  function down() {
    log.scrollTop = log.scrollHeight
    const last = log.lastElementChild
    if (!last?.classList.contains('noteCard') || !last.offsetHeight) return
    // The chat makes room for it, with the line before it still in sight.
    const before = last.previousElementSibling?.getBoundingClientRect(), { top, bottom } = last.getBoundingClientRect()
    log.style.setProperty('--noteTall', Math.ceil(bottom - (before?.height < 30 ? before.top : top)) + 8 + 'px')
    log.scrollTop = log.scrollHeight
    const over = last.getBoundingClientRect().top - log.getBoundingClientRect().top
    if (over < 0) log.scrollTop += over - 2
  }
  log.addEventListener?.('scroll', look, { passive: true })
  return {
    look,
    down,
    // Everything that runs now, the most important first. Gives back whether one of them is new here.
    show(next) {
      list = next
      let fresh = false
      // The most important one comes last, where the eye is.
      for (const n of [...list].reverse()) {
        const had = cards.get(n.id)
        if (had) { write(had, n); continue }
        const row = card(n)
        cards.set(n.id, row)
        log.append(row)
        fresh = true
      }
      if (fresh) { if (folded()) waiting = true; down() }
      look()
      return fresh
    },
    // Back to the lines: whoever changes to another conversation wants to read that.
    close() { open = false },
    // The chat was emptied.
    forget() { cards.clear(); list = []; open = waiting = false; look() },
  }
}
