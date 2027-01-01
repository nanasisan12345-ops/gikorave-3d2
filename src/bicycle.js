// Taking a bicycle at a rack, riding it and giving it back. Whoever gets off, goes into a shop or sits
// down leaves it standing there for a while (left-bikes.js); by the racks it is given back.
import { T } from './art.js'
import { floorOf, isUnder, roomOf } from './town.js'
import { behind, colorAt, drive, gap, isLong, parked, pitch, rackNear, rackPoint, racks, rideable, seatedElsewhere } from './bicycle-plan.js'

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

export function cycling({ player, world, toast, audio, volume, halt, online, left }) {
  const ride = { speed: 0 }, heard = new Map(), hit = new T.Vector3()
  let edge = 0, stuck = 0, rang = -9, clock = 0, at, hint = 0, told = 0
  // Who asked for the second saddle, whom one has asked, and who sits behind.
  let asked, asking, partner, last, flow = 0
  // Where the wheels were last, for when one is carried off: into a shop, or by the map.
  let trail = null
  const mark = () => { if (rideable(player)) trail = { x: player.x, z: player.z, dir: player.dir, under: player.under, room: player.room } }
  const stays = '自転車をここに置きました。しばらくのあいだ、また乗れます'
  const others = () => online?.nearby() ?? []
  // Down from the second saddle, to the side of the machine where there is room.
  function leave(why) {
    if (!player.behind) return
    online.tandem('off')
    const { dir, x, z } = player
    Object.assign(player, { behind: undefined, front: undefined })
    last = null
    flow = 0
    if (player.room !== 'inside') for (const s of [.75, -.75]) if (world.can(x + s * Math.cos(dir), z - s * Math.sin(dir), .32)) {
      Object.assign(player, { x: x + s * Math.cos(dir), z: z - s * Math.sin(dir) })
      break
    }
    if (why) toast(why, true)
  }
  function off(why, give) {
    if (player.behind) return leave(why && '後ろの席を降りました')
    if (!player.bike) return
    asked = null
    const here = trail && Math.hypot(trail.x - player.x, trail.z - player.z) < 1.5 && player.room !== 'inside' ? { ...player } : trail, was = here && { ...here, bike: player.bike }
    trail = null
    const back = give || !was || !!rackNear(was)
    Object.assign(player, { bike: undefined, pace: undefined, bell: undefined, pedals: undefined })
    ride.speed = edge = stuck = 0
    if (player.action === 'walk') player.action = 'idle'
    if (!back) {
      const b = left.put(was)
      // One steps down beside it.
      if (!seatedElsewhere(player) && Math.hypot(b.x - player.x, b.z - player.z) < .5) for (const s of [.66, -.66]) {
        const x = b.x + s * Math.cos(b.dir), z = b.z - s * Math.sin(b.dir)
        if (world.can(x, z, .32, isUnder(player))) { Object.assign(player, { x, z }); break }
      }
    }
    if (why) toast(back && !give ? '自転車を返しました' : why, true)
  }
  // Somebody's bicycle in the street, one's own or one that has waited long enough.
  function retake() {
    const b = left.near(player)
    if (!b || !left.may(b)) return
    if (player.tipsy) return toast('酔っているときは自転車に乗れません', true)
    if (seatedElsewhere(player)) return toast('先に、いまの遊びや道具を終えてください', true)
    halt()
    left.take(b, b => {
      if (player.bike || player.behind || seatedElsewhere(player)) return
      Object.assign(player, { x: b.x, z: b.z, dir: b.dir, under: b.under, bike: b.color, action: 'idle', gesture: null, bell: 0, pace: 0 })
      player.room = roomOf(player)
      ride.speed = 0
      at = null
      mark()
    })
  }
  const again = { label: '自転車に乗る', use: retake }, againLong = { label: 'タンデムに乗る', use: retake }
  function waiting() {
    if (player.bike || player.behind || player.gear || player.rod || player.swim) return
    const b = left.near(player)
    return b && left.may(b) ? isLong(b.color) ? againLong : again : null
  }
  const mount = long => {
    const r = rackNear(player)
    if (!r) return
    if (player.tipsy) return toast('酔っているときは自転車に乗れません', true)
    if (seatedElsewhere(player)) return toast('先に、いまの遊びや道具を終えてください', true)
    const color = colorAt(r, player, long)
    halt()
    // The long one is pulled out further, clear of the others.
    const out = (long ? [3.7, 3.4, 3.1, 2.8] : [1.95]).map(n => rackPoint(r, (2 - parked.indexOf(color)) * pitch, n)).find(p => world.can(p.x, p.z, .32))
    if (out) Object.assign(player, { x: out.x, z: out.z })
    Object.assign(player, { bike: color, dir: r.yaw, action: 'idle', gesture: null, bell: 0, pace: 0 })
    ride.speed = 0
    at = null
    mark()
    if (long && !told++) toast('後ろに1人乗れます。近くの人から頼まれたら「乗せる」で応えよう', true)
    else if (!hint++) toast('Shift で速く　B でベル　X で降ります', true)
  }
  const take = { label: '自転車に乗る', use: () => mount(false) }, takeLong = { label: 'タンデムに乗る', use: () => mount(true) }
  // A tandem close by with nobody on the second saddle.
  function vacant() {
    if (seatedElsewhere(player) || isUnder(player)) return
    let best, far = 2.3
    for (const p of others()) if (isLong(p.bike) && !p.hidden && !others().some(o => o.front === p)) {
      const s = behind(p), d = Math.min(Math.hypot(s.x - player.x, s.z - player.z), Math.hypot(p.x - player.x, p.z - player.z))
      if (d < far) { far = d; best = p }
    }
    return best
  }
  const hop = { label: '後ろに乗せてもらう', use() {
    const p = vacant()
    if (!p) return
    halt()
    if (asking?.until > clock) return toast('返事を待っています', true)
    if (!online.tandem('ask', p.id)) return
    asking = { id: p.id, until: clock + 20 }
    toast(p.name + ' さんに、後ろに乗ってよいか聞いています', true)
  } }
  function receive(m) {
    if (m.act === 'ask' && isLong(player.bike)) {
      asked = { id: m.id, name: m.name, until: clock + 20 }
      toast(m.name + ' さんが、後ろに乗りたいそうです', true)
    } else if (m.act === 'ride') {
      // Too late when something else has begun meanwhile.
      if (player.bike || seatedElsewhere(player)) return online.tandem('off')
      asking = null
      halt()
      Object.assign(player, { behind: m.id, action: 'idle', gesture: null })
      last = null
      toast(m.name + ' さんの後ろに乗りました。「降りる」か X で降ります', true)
    } else if (m.act === 'no') {
      asking = null
      toast(m.taken ? '後ろの席には、もう人が乗っています' : 'いまは後ろに乗れませんでした', true)
    } else if (m.act === 'on') toast(m.name + ' さんが後ろに乗りました。2人だと速い！', true)
    else if (m.act === 'off') toast(m.name + ' さんが後ろの席を降りました', true)
    else if (m.act === 'gone') toast(m.name + ' さんは、もう近くにいません', true)
  }
  const give = { label: '自転車を返す', use() { halt(); off('自転車を返しました', true) } }
  function hear(level) {
    const loud = volume() * level
    if (loud < .004) return
    const c = audio()
    if (c?.state === 'running') ring(c, c.destination, loud)
  }
  return {
    off,
    receive,
    get speed() { return player.behind ? flow : ride.speed },
    get rides() { return !!(player.bike || player.behind) },
    // From oneself to the middle between two on a tandem, along the way they face.
    get middle() { return player.behind ? gap / 2 : partner ? -gap / 2 : 0 },
    // Besides what the large button offers: the other kind at the same rack, or a bicycle that stands
    // by a door, a bench or the water.
    other(main) {
      const near = waiting()
      if (near && near !== main) return near
      if (main !== take && main !== takeLong) return null
      const r = !player.bike && !player.behind && !player.gear && !player.rod && rackNear(player)
      return r ? isLong(colorAt(r, player)) ? take : takeLong : null
    },
    asked: () => asked && asked.until > clock && isLong(player.bike) ? asked : null,
    answer(yes) {
      if (!asked) return
      online.tandem(yes ? 'yes' : 'no', asked.id)
      asked = null
    },
    // Has the wheel come to the place that was pointed at? The long one cannot turn on the spot, so a place it has just passed counts too.
    reached(x, z, more) {
      const d = Math.hypot(x, z)
      if (!isLong(player.bike)) return d <= (more ? .6 : .26)
      return d <= (more ? 1.1 : .55) || d < 1.7 && x * Math.sin(player.dir) + z * Math.cos(player.dir) < d * .25
    },
    // On the second saddle: before anything else in a frame, so that the camera and the figure agree.
    follow(now, dt) {
      if (!player.behind) return
      const p = online.glide(player.behind, now, dt)
      if (!p) return leave('前の人が自転車を返しました')
      if (seatedElsewhere(player)) return leave(player.room === 'inside' ? '' : '後ろの席を降りました')
      // Carried off by something else, such as the map: then this is where one gets off.
      if (last && Math.hypot(player.x - last.x, player.z - last.z) > .01) {
        const { x, z } = player
        leave('後ろの席を降りました')
        return Object.assign(player, { x, z })
      }
      const s = behind(p), way = last ? Math.hypot(s.x - last.x, s.z - last.z) : 0
      if (way < 3 && dt > 0) flow += (way / dt - flow) * (1 - Math.exp(-dt * 5))
      Object.assign(player, s, { dir: p.dir, under: !!p.under, front: p, action: 'idle', gesture: null })
      player.room = roomOf(player)
      last = s
    },
    context() {
      if (player.behind) return null
      if (player.bike) return rackNear(player) && give
      if (vacant()) return hop
      const r = rackNear(player)
      return r && !player.gear && !player.rod ? isLong(colorAt(r, player)) ? takeLong : take : waiting()
    },
    bell() {
      if (!player.bike || clock - rang < 1.1) return
      rang = clock
      player.bell = (player.bell || 0) % 99 + 1
      hear(1)
    },
    // A tap on a rack: the rack and where to stand for it.
    tap(ray, camera) {
      const b = !player.bike && !player.behind && left.tap(ray, camera)
      if (b) return { x: b.x, z: b.z, near: left.near(player) === b, use() { if (left.may(b)) retake(); else toast('置いた人のための時間です。少したつと、だれでも乗れます', true) } }
      let best, far = Infinity
      for (const r of racks) {
        const y = floorOf(r), a = rackPoint(r, -1.95, -.2), b = rackPoint(r, 1.5, 1.2)
        if (Math.hypot(camera.x - r.x, camera.z - r.z) > 26) continue
        const box = new T.Box3(new T.Vector3(Math.min(a.x, b.x), y, Math.min(a.z, b.z)), new T.Vector3(Math.max(a.x, b.x), y + .85, Math.max(a.z, b.z))), tail = [rackPoint(r, -.25, 1.2), rackPoint(r, .25, 2.3)]
        box.expandByPoint(new T.Vector3(tail[0].x, y, tail[0].z)).expandByPoint(new T.Vector3(tail[1].x, y, tail[1].z))
        if (!ray.intersectBox(box, hit) || camera.distanceTo(hit) > far || world.obstruct(camera, hit.clone().lerp(camera, .06), .01) < .94) continue
        far = camera.distanceTo(hit)
        best = { r, color: colorAt(r, hit) }
      }
      if (!best) return
      // To the bicycle that was tapped: at the end of the long one, or beside it.
      const { r, color } = best, long = isLong(color)
      return { ...rackPoint(r, (2 - parked.indexOf(color)) * pitch, long ? 2.8 : 1.95), rack: r, near: rackNear(player) === r, use: () => (player.bike ? give : long ? takeLong : take).use() }
    },
    // Instead of a step on foot. `left` is how far the place is that was tapped.
    step(dt, wish, fast, left) {
      // Somebody who starts to dance gets off first; riding on would end the dance.
      if (seatedElsewhere(player)) return off(stays)
      if (at && Math.hypot(player.x - at.x, player.z - at.z) > 1.5) ride.speed = 0
      const done = drive(player, ride, world, wish, dt, { fast, left, long: isLong(player.bike), both: !!partner })
      at = { x: player.x, z: player.z }
      mark()
      player.pace = Math.round(ride.speed * 10) / 10
      player.pedals = !!wish && ride.speed > .25
      stuck = wish && done.moved < dt * .3 ? stuck + dt : 0
      player.action = ride.speed > .05 || wish && stuck < .7 ? 'walk' : 'idle'
      // Pushing on where nobody can ride: get off and walk.
      edge = done.edge ? edge + dt : 0
      if (edge > .45) off('ここからは歩いて進みます。自転車は、しばらくここにあります')
    },
    tick(time, others) {
      clock = time
      partner = isLong(player.bike) && online.riders().find(p => p.front === player)
      if (asking && asking.until < time) {
        asking = null
        if (!player.behind) toast('返事がありませんでした', true)
      }
      if (player.bike && (seatedElsewhere(player) || !rideable(player))) off(player.room === 'inside' ? '' : trail && Math.hypot(trail.x - player.x, trail.z - player.z) > 4 ? '自転車は、さっきの場所に置いてあります' : stays)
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
