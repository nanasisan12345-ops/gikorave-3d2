// The tackle stand at the root of the pier: a small cart with rods, a chest of bait and a fish that
// turns in the wind. The models are in tools/blender/tackle.py.
import { T, half, label } from './art.js'
import { shape } from './lively.js'
import { cart, tackleAt } from './tackle-plan.js'
import { height } from './town.js'

export function tackleStand(k, world, outside) {
  const models = typeof embeddedCampus === 'undefined' ? null : embeddedCampus, y = height(cart.x, cart.z)
  k.group(cart.x, y, cart.z, half, () => {
    if (models) k.model(models['tackle-cart'])
    k.plane(0, 2.56, -.255, 1.44, .32, label('海づり屋', '#fff4d6', '#1c4a63'))
    k.plane(-.33, 1.10, .13, .6, .14, label('貸し竿・エサ', '#3b2a1c', '#f7e9c8'))
    // The lantern under the awning shows the goods, and the bricks before the cart.
    k.glow(.5, 1.9, .2, 1.7, 0xffc27a, .62)
    k.light(0, .03, .75, 4.6, 3.6, 0xffbd76, .55)
    k.shade(0, .005, 0, 2.5, 1.5)
  })
  world.block(cart.x, cart.z, cart.w, cart.d, 2.4, y)
  const vane = new T.Mesh(shape('tackle-vane', models?.['tackle-vane']), [true, false].map(lit => lit ? new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }) : new T.MeshBasicMaterial({ vertexColors: true })))
  vane.position.set(cart.x - .38, y + 3.3, cart.z + .62)
  outside.add(vane)
  return {
    door: { ...tackleAt, yaw: half, radius: 1.7, reach: 1.2, name: '海づり屋', label: '海づり屋（竿とエサ）' },
    // Turns about the wind from the sea, and never comes quite to rest.
    tick(time) { vane.rotation.y = .5 + .55 * Math.sin(time * .43) + .3 * Math.sin(time * 1.13 + 1) + .07 * Math.sin(time * 5.1) },
  }
}
