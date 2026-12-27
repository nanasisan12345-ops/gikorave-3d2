// Taking a bicycle at a rack, riding it and giving it back. It never stays behind in the street: whoever
// gets off, goes into a shop or sits down has it back in the racks.
import { T } from './art.js'
import { floorOf, isUnder } from './town.js'
import { colorAt, drive, parked, pitch, rackNear, rackPoint, racks, rideable, seatedElsewhere } from './bicycle-plan.js'

// Two strokes of a small brass dome: a clear tone and the higher ones that die away first.
export function ring(c, out, level) {
  const t = c.currentTime + .01
  for (const [at, loud] of [[0, 1], [.075, .55], [.24, .9], [.315, .5]]) for (const [hz, gain, long] of [[2230, .5, .85], [2247, .3, .8], [4460, .16, .4], [6120, .2, .28], [9300, .07, .1]]) {
    const o = c.createOscillator(), g = c.createGain()
    o.frequency.value = hz
    g.gain.setValueAtTime(0, t + at)
    g.gain.linearRampToValueAtTime(level * loud * gain * .3, t + at + .002)
    g.gain.exponentialRampToValueAtTime(.0001, t + at + long)
    o.connect(g).connect(out)
    o.start(t + at)
    o.stop(t + at + long + .02)
  }
}

export function cycling({ player, world, toast, audio, volume, halt }) {
  const ride = { speed: 0 }, heard = new Map(), hit = new T.Vector3()
  let edge = 0, stuck = 0, rang = -9, clock = 0, at, hint = 0
  function off(why) {
    if (!player.bike) return
    Object.assign(player, { bike: undefined, pace: undefined, bell: undefined, pedals: undefined })
    ride.speed = edge = stuck = 0
    if (player.action === 'walk') player.action = 'idle'
    if (why) toast(why, true)
  }
  const take = { label: '自転車に乗る', use() {
    const r = rackNear(player)
    if (!r) return
    if (player.tipsy) return toast('酔っているときは自転車に乗れません', true)
    if (seatedElsewhere(player)) return toast('先に、いまの遊びや道具を終えてください', true)
    const color = colorAt(r, player), out = rackPoint(r, (2 - parked.indexOf(color)) * pitch, 1.95)
    halt()
    if (world.can(out.x, out.z, .32)) Object.assign(player, { x: out.x, z: out.z })
    Object.assign(player, { bike: color, dir: r.yaw, action: 'idle', gesture: null, bell: 0, pace: 0 })
    ride.speed = 0
    at = null
    if (!hint++) toast('Shift で速く　B でベル　X で降ります', true)
  } }
  const give = { label: '自転車を返す', use() { halt(); off('自転車を返しました') } }
  function hear(level) {
    const loud = volume() * level
    if (loud < .004) return
    const c = audio()
    if (c?.state === 'running') ring(c, c.destination, loud)
  }
  return {
    off,
    get speed() { return ride.speed },
    context: () => player.bike ? rackNear(player) && give : rackNear(player) && !player.gear && !player.rod ? take : null,
    bell() {
      if (!player.bike || clock - rang < 1.1) return
      rang = clock
      player.bell = (player.bell || 0) % 99 + 1
      hear(1)
    },
    // A tap on a rack: the rack and where to stand for it.
    tap(ray, camera) {
      let best, far = Infinity
      for (const r of racks) {
        const y = floorOf(r), a = rackPoint(r, -1.95, -.2), b = rackPoint(r, 1.5, 1.2)
        if (Math.hypot(camera.x - r.x, camera.z - r.z) > 26) continue
        const box = new T.Box3(new T.Vector3(Math.min(a.x, b.x), y, Math.min(a.z, b.z)), new T.Vector3(Math.max(a.x, b.x), y + .85, Math.max(a.z, b.z)))
        if (!ray.intersectBox(box, hit) || camera.distanceTo(hit) > far || world.obstruct(camera, hit.clone().lerp(camera, .06), .01) < .94) continue
        far = camera.distanceTo(hit)
        best = r
      }
      return best && { ...rackPoint(best, 0, 1.95), rack: best, near: rackNear(player) === best, use: () => (player.bike ? give : take).use() }
    },
    // Instead of a step on foot. `left` is how far the place is that was tapped.
    step(dt, wish, fast, left) {
      // Somebody who starts to dance gets off first; riding on would end the dance.
      if (seatedElsewhere(player)) return off('自転車を駐輪場へ戻しました')
      if (at && Math.hypot(player.x - at.x, player.z - at.z) > 1.5) ride.speed = 0
      const done = drive(player, ride, world, wish, dt, { fast, left })
      at = { x: player.x, z: player.z }
      player.pace = Math.round(ride.speed * 10) / 10
      player.pedals = !!wish && ride.speed > .25
      stuck = wish && done.moved < dt * .3 ? stuck + dt : 0
      player.action = ride.speed > .05 || wish && stuck < .7 ? 'walk' : 'idle'
      // Pushing on where nobody can ride: get off and walk.
      edge = done.edge ? edge + dt : 0
      if (edge > .45) off('ここからは歩いて進みます')
    },
    tick(time, others) {
      clock = time
      if (player.bike && (seatedElsewhere(player) || !rideable(player))) off(player.room === 'inside' ? '' : '自転車を駐輪場へ戻しました')
      const seen = new Set()
      for (const p of others) {
        seen.add(p.id)
        const n = p.bike ? p.bell || 0 : 0
        if (heard.has(p.id) && n && n !== heard.get(p.id)) hear(Math.max(0, 1 - Math.hypot(p.x - player.x, p.z - player.z) / 24) ** 1.6 * (isUnder(p) === isUnder(player) ? 1 : .3))
        heard.set(p.id, n)
      }
      for (const id of heard.keys()) if (!seen.has(id)) heard.delete(id)
    },
  }
}
