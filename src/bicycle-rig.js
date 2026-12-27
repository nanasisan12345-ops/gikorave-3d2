// The bicycle under somebody, moved once a frame. On a tandem two figures sit on the same machine: whichever of
// them is drawn first moves it, so that both find it at one and the same place.
import { footHeight, isUnder, tunnel } from './town.js'
import { balance, isLong } from './bicycle-plan.js'
import { pedalling } from './bicycle-rider.js'
import { bicycle } from './bicycle-model.js'

const rigs = new WeakMap()
// `person` is the one who steers.
export function rigOf(person, scene, time) {
  let r = rigs.get(person)
  if (r?.color !== person.bike) {
    r?.machine.dispose()
    r = { color: person.bike, machine: bicycle(person.bike), wheels: {} }
    scene.add(r.machine.root)
    rigs.set(person, r)
  }
  if (r.time !== time) {
    const dt = r.time === undefined ? 1 : Math.min(.1, time - r.time)
    r.time = time
    if (dt > 0) balance(r.wheels, person, isUnder(person) ? tunnel.level : footHeight(person.x, person.z), dt, footHeight, isLong(person.bike))
    r.turn = pedalling(r.wheels, person.pedals, dt)
    r.machine.place(r.wheels)
  }
  return r
}
// Nobody rides now: next time it starts afresh, wherever that is.
export function parkRig(person, away) {
  const r = rigs.get(person)
  if (!r) return
  r.machine.root.visible = false
  r.wheels.x = undefined
  if (away) {
    r.machine.dispose()
    rigs.delete(person)
  }
}
// Not drawn in this frame, unless the rider or the second one says otherwise.
export function hideRig(person) {
  const r = rigs.get(person)
  if (r) r.machine.root.visible = false
}
