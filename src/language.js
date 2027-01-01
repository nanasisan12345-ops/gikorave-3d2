// Japanese or English. The town is written in Japanese; for English every piece of text on the page that
// is in the list of english.js is shown in its translation, also what is written there later on. What
// visitors write themselves is never touched, and what is not in the list stays as it is.
import { english, learn, resident } from './english.js'

const store = 'gikorave.language'
export function language() {
  try {
    const kept = localStorage.getItem(store)
    if (kept === 'ja' || kept === 'en') return kept
  } catch {}
  return /^ja\b/i.test(globalThis.navigator?.language ?? 'ja') ? 'ja' : 'en'
}
export const t = text => current === 'en' ? english(text) : text

let current = 'ja', watcher
// What visitors and residents say, and names.
const theirs = '#log, #log *, .townLog p, .townLog p *, #townList span, #labels .tag:not(.npc) *, #labels .tag p, #noteList article p, #deskList article p, .songRow b, #myName, #lookName, #aiBox pre, script, style, textarea, [data-own], [data-own] *'
// The name of somebody and nothing else: that of a resident is written in Latin letters, others stay.
const names = '.cdSeats li:not(.free) b, .cdOrder b, .cdTag b, .bwRow strong, .handWho b, #shogiNames span, #padList b, #labels .tag.npc span'
const named = ['placeholder', 'title', 'aria-label']
const texts = new WeakMap(), marks = new WeakMap()
function word(node) {
  const now = node.data, kept = texts.get(node)
  if (kept && now === kept.en) return
  const on = node.parentElement, en = on?.matches(theirs) ? now === 'ゲスト' && !on.matches('p') ? 'Guest' : now : on?.matches(names) ? resident(now) : english(now)
  if (en === now) return texts.delete(node)
  texts.set(node, { ja: now, en })
  node.data = en
}
function mark(el, name) {
  const now = el.getAttribute(name)
  if (!now || el.matches('[data-own]')) return
  const kept = marks.get(el) ?? {}
  if (now === kept[name]?.en) return
  const en = english(now)
  if (en === now) return
  marks.set(el, { ...kept, [name]: { ja: now, en } })
  el.setAttribute(name, en)
}
function each(root, text, attribute) {
  if (root.nodeType === 3) return text(root)
  if (root.nodeType !== 1) return
  const walk = document.createTreeWalker(root, 5)
  for (let n = root; n; n = walk.nextNode()) if (n.nodeType === 3) text(n)
  else for (const name of named) if (n.hasAttribute(name)) attribute(n, name)
}
const observe = () => watcher.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: named })
// The Japanese of a text that may be shown in English, for whoever reads it from the page.
export const source = el => [...el.childNodes].map(n => texts.get(n)?.en === n.data ? texts.get(n).ja : n.textContent).join('')
// The long lists come a moment later; what is on the page by then is gone through once more.
let more
const rest = () => more ??= Promise.all([import('./english-town.js'), import('./english-games.js')]).then(all => {
  for (const m of all) learn(m.default)
  if (current === 'en') each(document.body, word, mark)
}).catch(() => { more = undefined })
export function setLanguage(next, keep = true) {
  if (keep) try { localStorage.setItem(store, next) } catch {}
  document.documentElement.lang = next
  if (next === current) return
  current = next
  if (next === 'en') {
    each(document.body, word, mark)
    rest()
    watcher ??= new MutationObserver(list => {
      for (const m of list) {
        if (m.type === 'childList') m.addedNodes.forEach(n => each(n, word, mark))
        else if (m.type === 'attributes') mark(m.target, m.attributeName)
        else word(m.target)
      }
      // One's own changes need no second look.
      watcher.takeRecords()
    })
    observe()
  } else {
    watcher?.disconnect()
    each(document.body, n => { const k = texts.get(n); if (k && n.data === k.en) n.data = k.ja; texts.delete(n) },
      (el, name) => { const k = marks.get(el)?.[name]; if (k && el.getAttribute(name) === k.en) el.setAttribute(name, k.ja) })
  }
}
export const startLanguage = () => setLanguage(language(), false)
