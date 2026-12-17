import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { panorama } from '../src/gallery.js'
import { atLighthouseDoor, lighthouseDeck } from '../src/town.js'

const entry = { x: 55, z: -25.8, dir: .1, room: 'island' }

test('the lookout is accessed from the lighthouse door or its ground floor only', () => {
  assert.ok(atLighthouseDoor(entry))
  for (const update of [{ room:'sea' }, { gallery:true }, { ticket:{} }, { z:-22 }, { x:58 }]) {
    assert.ok(!atLighthouseDoor({...entry, ...update}))
  }
})
for (const aspect of [390/844, 1080/690]) {
  test('lookout follows the railing and restores the entry position and camera at aspect '+aspect, () => {
    const p = { ...entry }, camera = new PerspectiveCamera(54, aspect, .1, 250)
    const deck = panorama(p, camera), heading = () => camera.getWorldDirection(new Vector3())
    deck.enter()
    assert.ok(p.gallery && heading().x < -.9 && heading().y < 0)
    deck.aim('port')
    assert.ok(heading().z > .7 && heading().x < 0)
    for (let i=0; i<72; i++) {
      deck.turn(Math.PI/18, .03)
      const {x,z,radius,y} = lighthouseDeck
      assert.ok(Math.abs(Math.hypot(p.x-x, p.z-z)-radius) < 1e-6)
      assert.ok(camera.position.y > y && heading().y > -.9)
    }
    deck.zoom(.01)
    assert.equal(camera.fov, 14)
    deck.zoom(100)
    assert.equal(camera.fov, 70)
    deck.leave()
    assert.equal(camera.fov, 54)
    assert.ok(!p.gallery)
    for (const key of Object.keys(entry)) assert.equal(p[key], entry[key])
  })
}
