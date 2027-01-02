// The booth as it stands before anybody has set it going: the monitors of the keeper show it like that.
import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }) } }
globalThis.document ??= {
  getElementById: () => ({}),
  createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }) }),
}
const { T } = await import('../src/art.js')
const { DjUnit } = await import('../src/dj-unit.js')

test('every part has its place from the start, none stands there one metre wide', () => {
  const unit = new DjUnit(), at = new T.Matrix4(), plain = new T.Matrix4()
  let parts = 0
  unit.group.traverse(o => {
    if (!o.isInstancedMesh) return
    for (let i = 0; i < o.count; i++, parts++) { o.getMatrixAt(i, at); assert.ok(!at.equals(plain), (o.name || o.geometry.name || 'mesh') + ' ' + i + ' of ' + o.count) }
  })
  assert.ok(parts > 60, parts + ' parts')
  for (let i = 0; i < 4; i++) assert.equal(unit.switchAt.get('direction' + i).v, 1, 'forward')
})
