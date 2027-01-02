import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// As much of a page as the chat needs: every line has a height, and the log shows a part of them.
class Node {
  constructor(tag) { Object.assign(this, { tag, hidden: false, className: '', dataset: {}, children: [], parent: null, text: '', attributes: {}, tall: 20, vars: {}, heard: {}, scrolled: 0 }) }
  get style() { return { setProperty: (k, v) => { this.vars[k] = v } } }
  get classList() {
    const names = () => this.className.split(' ').filter(Boolean)
    return { contains: n => names().includes(n), toggle: (n, on) => { this.className = [...names().filter(x => x !== n), ...on ? [n] : []].join(' ') } }
  }
  append(...nodes) { for (const n of nodes) { n.remove?.(); n.parent = this; this.children.push(n) } }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(n => n !== this); this.parent = null } }
  replaceChildren(...nodes) { for (const n of this.children) n.parent = null; this.children = []; this.append(...nodes) }
  get firstChild() { return this.children[0] }
  get lastChild() { return this.children.at(-1) }
  get previousElementSibling() { const l = this.parent.children; return l[l.indexOf(this) - 1] }
  get lastElementChild() { return this.children.at(-1) }
  get isConnected() { return this.root || !!this.parent?.isConnected }
  set innerHTML(v) { this.html = v }
  get textContent() { return this.text + this.children.map(n => n.textContent).join('') }
  set textContent(v) { this.replaceChildren(); this.text = v }
  setAttribute(k, v) { this.attributes[k] = v }
  addEventListener(k, f) { this.heard[k] = f }
  get offsetHeight() { return this.parent?.hidden || this.hidden ? 0 : this.tall }
  get scrollHeight() { return this.children.reduce((n, c) => n + c.tall, 0) }
  get scrollTop() { return this.scrolled }
  set scrollTop(v) { this.scrolled = Math.max(0, Math.min(v, this.scrollHeight - this.tall)); this.heard.scroll?.() }
  getBoundingClientRect() {
    if (!this.isConnected || this.hidden || this.parent?.hidden) return { top: 0, bottom: 0, height: 0 }
    let top = 0
    if (!this.root) { const before = this.parent.children; top = -this.parent.scrolled; for (const c of before) { if (c === this) break; top += c.tall } }
    return { top, bottom: top + this.tall, height: this.tall }
  }
}
globalThis.document = { createElement: tag => new Node(tag) }
const { chatNotes, readable } = await import('../src/chat-notes.js')

function stand() {
  const s = { log: new Node('div'), fold: new Node('button'), folded: false, pin: null }
  s.log.root = true
  s.log.tall = 100
  s.notes = chatNotes({ log: s.log, fold: s.fold, folded: () => s.folded, put: pin => { s.pin = pin } })
  s.say = n => { for (let i = 0; i < n; i++) { s.log.append(new Node('p')); s.notes.down() } s.notes.look() }
  s.cards = () => s.log.children.filter(n => n.classList.contains('noteCard'))
  s.above = () => s.pin && !s.pin.hidden ? s.pin.firstChild.children.filter(n => !n.hidden).map(n => n.textContent).filter(Boolean).join(' ') : ''
  return s
}
const a = { id: 'a', kind: 'plain', text: '花火' }, b = { id: 'b', kind: 'plain', text: '将棋' }, u = { id: 'u', kind: 'urgent', text: '閉めます' }

test('a notice is a card among the lines, and one line above them only while its card is out of sight', () => {
  const s = stand()
  assert.equal(s.notes.show([a]), true)
  assert.equal(s.cards().length, 1)
  assert.equal(s.cards()[0].textContent, 'お知らせ花火')
  assert.equal(s.above(), '')
  s.say(2)
  assert.equal(s.above(), '', 'the card still shows')
  s.say(6)
  assert.equal(s.above(), '花火')
  s.log.scrollTop = 0
  assert.equal(s.above(), '', 'whoever goes back to the card needs no second one')
  s.log.hidden = true
  s.notes.look()
  assert.equal(s.above(), '花火', 'another conversation is open')
  s.notes.show([])
  assert.equal(s.above(), '', 'its time is over')
  assert.equal(s.cards().length, 1, 'what was said stays in the chat')
})

test('the same notice stands once in the chat, changes its language there, and comes again in an empty one', () => {
  const s = stand()
  s.notes.show([a])
  assert.equal(s.notes.show([a]), false)
  s.notes.show([{ ...a, text: 'Fireworks' }])
  assert.deepEqual(s.cards().map(c => c.textContent), ['お知らせFireworks'])
  // The oldest lines make room for new ones; that is no reason to say it again.
  s.cards()[0].remove()
  assert.equal(s.notes.show([a]), false)
  assert.equal(s.above(), '花火')
  s.log.replaceChildren()
  s.notes.forget()
  assert.equal(s.above(), '')
  assert.equal(s.notes.show([a]), true)
  assert.equal(s.cards().length, 1)
})

test('with several the urgent one is named, in red, and the line opens to all of them', () => {
  const s = stand()
  s.notes.show([u, b, a])
  assert.deepEqual(s.cards().map(c => c.lastChild.textContent), ['花火', '将棋', '閉めます'], 'the urgent one last, where the eye is')
  s.say(8)
  assert.equal(s.above(), '閉めます ほか2件')
  assert(s.pin.classList.contains('urgent'))
  s.pin.firstChild.onclick()
  assert.equal(s.above(), 'お知らせ')
  assert.deepEqual(s.pin.lastChild.children.map(c => c.lastChild.textContent), ['閉めます', '将棋', '花火'])
  assert(s.pin.classList.contains('open'))
  s.pin.firstChild.onclick()
  assert.equal(s.above(), '閉めます ほか2件')
  s.notes.show([b, a])
  assert.equal(s.above(), '将棋 ほか1件')
  assert(!s.pin.classList.contains('urgent'))
})

test('folded up, the button of the chat says so until the chat is opened', () => {
  const s = stand()
  s.folded = s.log.hidden = true
  s.notes.show([a])
  assert.equal(s.fold.className, 'noteWaits')
  s.notes.show([u, a])
  assert.equal(s.fold.className, 'noteWaits urgent')
  s.folded = s.log.hidden = false
  s.notes.look()
  assert.equal(s.fold.className, '')
  s.folded = s.log.hidden = true
  s.notes.show([u, a])
  assert.equal(s.fold.className, '', 'nothing new since')
})

test('a card higher than the chat begins at its beginning, and its words are never markup', () => {
  const s = stand()
  s.say(8)
  s.notes.show([{ ...a, text: '<img src=x>' }])
  const card = s.cards()[0]
  assert.equal(card.lastChild.text, '<img src=x>')
  assert.equal(card.lastChild.dataset.own, '')
  card.tall = 170
  s.notes.down()
  assert.equal(s.log.vars['--noteTall'], '198px')
  assert(Math.abs(card.getBoundingClientRect().top) <= 2)
  assert(!readable({ top: 0, bottom: 170, height: 170 }, { top: 0, bottom: 100 }), 'then the line above helps as well')
  assert(readable({ top: 10, bottom: 80, height: 70 }, { top: 0, bottom: 100 }))
  assert(!readable({ top: 0, bottom: 0, height: 0 }, { top: 0, bottom: 0 }))
})

test('the chat uses it in both conversations and with the residents, and the old pale line is gone', () => {
  const read = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), chat = read('town-chat.js'), main = read('main.js')
  assert.match(chat, /panel\.hidden \? \$\('log'\) : list/)
  assert.match(main, /tell: list => onlineChat\.notes\(list\)/)
  assert.match(main, /onlineChat\.look\(\)/)
  assert.doesNotMatch(chat + read('bulletin.css'), /townSaid/)
})
