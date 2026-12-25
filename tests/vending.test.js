import test from 'node:test'
import assert from 'node:assert/strict'
import { drinks } from '../src/drinks.js'
import { streetMenu } from '../src/street-menu.js'

// Just enough of a page for the menus of the street.
class Element {
  children = []; dataset = {}; style = {}; textContent = ''; classList = { toggle() {} }
  append(...all) { this.children.push(...all) }
  before() {}
  insertAdjacentHTML() {}
  close() {}
  get buttons() { return this.children.flatMap(c => [c, ...c.buttons]).filter(c => c.onclick) }
}
function street() {
  const page = {}, said = [], thanks = [], player = { x: 0, z: 0, room: 'street', drink: null, action: 'idle' }
  let time = 100
  globalThis.document = { createElement: () => new Element(), getElementById: id => page[id] ??= new Element() }
  const menu = streetMenu(player, [], { nearby: () => [], drink() {} }, () => { page.contents = new Element() }, m => said.push(m), () => time, () => null, () => {}, (...a) => { thanks.push(a) })
  return { menu, player, said, thanks, wait: s => { time += s }, press: label => page.contents.buttons.find(b => b.textContent === label).onclick() }
}

test('vending machine: every drink ends up in the hand, no money is thrown', () => {
  for (const [kind, [title]] of Object.entries(drinks)) {
    const s = street()
    s.menu.vending()
    s.press(title)
    assert.equal(s.player.drink, kind)
    assert.match(s.said.at(-1), /を手に取った|当たり/)
    assert.deepEqual(s.thanks, [])
  }
})

test('a drink that somebody hands over is received', () => {
  const s = street(), kind = Object.keys(drinks)[0]
  s.menu.receive({ act: 'got', kind }, 'みなと')
  assert.equal(s.player.drink, kind)
  assert.match(s.said.at(-1), /みなと から .* を受け取りました/)
})
