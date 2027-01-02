import test from 'node:test'
import assert from 'node:assert/strict'
import { festival } from '../src/almanac.js'
import { DayCycle, japanTime, localPeriod } from '../src/daycycle.js'
import { fireGap } from '../src/herald.js'

// As much of a page as the board needs.
class Node {
  constructor(tag) { Object.assign(this, { tag, hidden: false, className: '', dataset: {}, children: [], textContent: '', attributes: {} }) }
  append(...nodes) { this.children.push(...nodes) }
  replaceChildren(...nodes) { this.children = nodes }
  setAttribute(name, value) { this.attributes[name] = value }
  get all() { return [this, ...this.children.flatMap(n => n.all)] }
  get words() { return this.all.find(n => n.tag === 'b')?.textContent ?? '' }
  key(text) { return this.all.find(n => n.tag === 'button' && n.textContent === text) }
}
const game = new Node('div')
globalThis.document = { hidden: false, createElement: tag => new Node(tag), getElementById: () => game }
const { bulletin, overSea } = await import('../src/bulletin.js')

const start = Date.parse('2027-01-02T12:00:00+09:00')
function stand(more) {
  game.children = []
  const s = { now: start, said: [], turns: 0, back: 0, lang: 'ja', modal: { open: false }, clock: new DayCycle('japan', start), climate: { forced: null, force(w) { this.forced = w } } }
  s.board = bulletin({ climate: s.climate, clock: s.clock, modal: s.modal, language: () => s.lang, turned: () => s.turns++, tell: list => s.said.push(list.map(n => n.text)), rejoin: () => s.back++, now: () => s.now, ...more })
  s.box = game.children[0]
  s.tick = n => { for (let i = 0; i < n; i++) { s.now += 1000; s.board.tick() } }
  return s
}
const note = (id, kind, ja, en = '', rest = 6e5) => ({ id, kind, ja, en, until: start + rest })

test('a notice goes by itself once it could be read, an urgent one stays until it is closed', () => {
  const s = stand()
  s.board.receive({ now: start, notes: [note('a', 'plain', 'こんばんは'), note('b', 'urgent', 'たいへん')] })
  assert.equal(s.box.words, 'たいへん')
  s.tick(60)
  assert.equal(s.box.words, 'たいへん')
  s.box.key('閉じる').onclick()
  assert.equal(s.box.words, 'こんばんは')
  s.modal.open = true
  s.tick(30)
  assert.equal(s.box.hidden, false, 'not while a sheet hides it')
  s.modal.open = false
  s.tick(10)
  assert.equal(s.box.hidden, true)
  s.board.receive({ now: s.now, notes: [note('a', 'plain', 'こんばんは'), note('b', 'urgent', 'たいへん')] })
  assert.equal(s.box.hidden, true, 'what was closed stays closed')
})

test('the chat hears what runs, the urgent first, and again when that changes or one comes back', () => {
  const s = stand(), m = () => ({ now: s.now, notes: [note('a', 'plain', 'こんばんは', 'Good evening'), note('b', 'urgent', 'たいへん', '', 5000), note('c', 'plain', 'おやすみ')] })
  s.board.receive(m())
  assert.deepEqual(s.said, [['たいへん', 'おやすみ', 'こんばんは']])
  s.tick(3)
  assert.equal(s.said.length, 1, 'not every second')
  s.tick(3)
  assert.deepEqual(s.said.at(-1), ['おやすみ', 'こんばんは'], 'the time of the urgent one is over')
  s.lang = 'en'
  s.board.redraw()
  assert.deepEqual(s.said.at(-1), ['おやすみ', 'Good evening'])
  s.board.clear()
  assert.equal(s.box.hidden, true)
  assert.deepEqual(s.said.at(-1), [])
  const before = s.said.length
  s.board.receive(m())
  s.board.receive(m())
  assert.equal(s.said.length, before + 2, 'the line may have been lost and the chat emptied')
})
test('the words are text, in the language of the reader, Japanese where there is no English', () => {
  const s = stand()
  s.lang = 'en'
  s.board.receive({ now: start, notes: [note('a', 'urgent', '<b>夜</b>')] })
  assert.equal(s.box.words, '<b>夜</b>')
  s.board.receive({ now: start, notes: [note('c', 'urgent', '夜', 'Night')] })
  assert.equal(s.box.words, 'Night')
  s.lang = 'ja'
  s.board.redraw()
  assert.equal(s.box.words, '夜')
})

test('the sky of the keeper ends on time, by the clock of the town, and when one leaves', () => {
  const s = stand()
  // This device is ten minutes behind.
  s.board.receive({ now: start + 6e5, sky: { weather: '雪', period: 0, until: start + 6e5 + 5000 } })
  assert.deepEqual([s.climate.forced, s.clock.forced, s.turns], ['雪', 0, 1])
  s.tick(4)
  assert.equal(s.climate.forced, '雪')
  s.tick(2)
  assert.deepEqual([s.climate.forced, s.clock.forced, s.turns], [null, null, 2])
  s.board.receive({ now: s.now, sky: { weather: null, period: 3, until: null } })
  s.tick(5)
  assert.deepEqual([s.climate.forced, s.clock.forced], [null, 3])
  s.board.clear()
  assert.equal(s.clock.forced, null)
})

test('an hour set by the keeper holds only for those who go by the time of Japan', () => {
  for (const mode of ['japan', 'local', 'manual', 'auto']) {
    const own = new DayCycle(mode, start), usual = own.period(start)
    own.forced = (usual + 1) % 4
    assert.equal(own.period(start), mode === 'japan' ? (usual + 1) % 4 : usual, mode)
    own.forced = null
    assert.equal(own.period(start), usual)
  }
  assert.equal(new DayCycle('japan', start).period(start), localPeriod(japanTime(start).hour))
})

test('fireworks of the keeper burst over the sea beside those of every evening, and are gone afterwards', () => {
  const s = stand(), at = start + 30000
  assert.deepEqual(overSea(start), festival(start))
  s.board.receive({ now: start, fire: { at, shapes: [1, 2] } })
  const first = overSea(at + 100), second = overSea(at + fireGap + 100)
  assert.notDeepEqual(first, festival(at + 100))
  assert.notDeepEqual(first, second)
  s.board.receive({ now: start })
  assert.deepEqual(overSea(at + 100), festival(at + 100))
})

test('before the town closes one is told twice; outside there is a way back in', () => {
  const s = stand(), shut = { at: start + 3e5, until: start + 2e6 }
  s.board.receive({ now: start, shut })
  assert.match(s.box.words, /^あと5分でメンテナンスに入ります/)
  s.box.key('閉じる').onclick()
  assert.equal(s.box.hidden, true)
  s.tick(245)
  assert.match(s.box.words, /^あと1分で/)
  s.board.clear()
  s.board.shutOut(6e5)
  assert.match(s.box.words, /^街はメンテナンス中です。あと10分/)
  s.box.key('入り直す').onclick()
  assert.equal(s.back, 1)
  s.tick(601)
  assert.equal(s.box.words, 'メンテナンスが終わりました。街に入れます。')
  s.board.receive({ now: s.now })
  assert.equal(s.box.hidden, true)
})
