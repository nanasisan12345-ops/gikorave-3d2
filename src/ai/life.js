import { seatAt, occupied as seatOccupied, seated } from '../seating.js'
import { clubStage, height, roomAt, floorOf, roomOf, isUnder, inTunnel } from '../town.js'

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const direction = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)

// Find a clear sight line to a moving resident without placing the player
// inside scenery, on a different floor, or across a room boundary.
export function visitPoint(person, terrain, peers) {
  const start = person.room === 'club' ? Math.PI / 2 : person.room === 'sea' ? -Math.PI / 2 : 0
  const floor = person.dj ? clubStage.djHeight : floorOf(person)
  const target = { x: person.x, z: person.z, y: floor + 1.6 }
  // The booth blocks the rear half of each ring. If dancers fill the front,
  // try one more row on the floor without moving the DJ or crowding a guest.
  const radii = person.dj ? [3.55, 2.6, 1.7, 4.6] : [3.55, 2.6, 1.7]
  for (const radius of radii) {
    for (let i = 0; i < 16; i++) {
      const a = start + (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 8
      const x = person.x + radius * Math.sin(a),
        z = person.z + radius * Math.cos(a)
      // Someone in the way under the lookout is met down there, not on the deck above.
      const spot = { x, z, under: isUnder(person) && inTunnel(x, z) }
      if (
        roomOf(spot) !== person.room ||
        !terrain.can(x, z, .32, spot.under) ||
        peers.some((p) => !p.hidden && Math.hypot(x - p.x, z - p.z) < 1.15)
      )
        continue
      if (terrain.obstruct({ x, z, y: floorOf(spot) + 1.4 }, target, 0.05, true) < 0.99) continue
      return { ...spot, yaw: a, id: person.room }
    }
  }
}

// Walking destinations, not teleports. The bench uses the approach point
// registered by props.bench. Only the drawing moves onto the seat itself.
const akariStops = {
  post: {
    x: -3.26,
    z: 10,
    dir: -2.26,
    duration: 2,
    goal: '赤いポストを目印に合流する',
    moods: ['ちょっとそわそわ', '誰か来るか気になる'],
  },
  bench: {
    x: 3.89,
    z: 14.54,
    dir: -Math.PI / 2,
    duration: 6,
    goal: 'ベンチでチャットを眺める',
    moods: ['のんびり', '暇してる'],
  },
  fountain: {
    x: -1.1,
    z: -9.05,
    dir: 2.92,
    via: { x: 0, z: 5.5 },
    duration: 6,
    goal: '噴水のそばでチャットを眺める',
    moods: ['ほっとしてる', 'ぼんやり'],
  },
  dance: {
    x: -4.6,
    z: -9.1,
    move: 3,
    duration: 9,
    goal: '広場で盆踊りの手振りを練習する',
    moods: ['うきうき', '少し照れくさい'],
  },
}

function approach(ground, npc, other) {
  const angle = direction(other, npc)
  for (const turn of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const x = other.x + Math.sin(angle + turn) * 1.65
    const z = other.z + Math.cos(angle + turn) * 1.65
    if (ground.can(x, z) && roomAt(x, z) === other.room) return { x, z }
  }
}

export function walk(npc, path, ground, stride) {
  while (path.length && distance(npc, path[0]) < 0.055) path.shift()
  if (!path.length) return null
  const goal = path[0]
  const length = distance(npc, goal)
  const step = Math.min(length, stride) / length
  npc.dir = direction(npc, goal)
  const moved = ground.advance(npc, (goal.x - npc.x) * step, (goal.z - npc.z) * step)
  npc.room = roomOf(npc)
  npc.action = moved ? 'walk' : 'idle'
  return moved
}

// The original patrol walks straight lines between its two endpoints. A
// resident out at the fountain needs a path around buildings to rejoin it.
const returning = new WeakMap()
export function resumePatrol(npc, dt, time, ground) {
  const path = returning.get(npc)
  if (!path) return false
  if (npc.hidden || npc.wait > time) {
    npc.action = 'idle'
    return true
  }
  if (walk(npc, path, ground, dt * 1.4)) return true
  returning.delete(npc)
  npc.action = 'idle'
  return false
}

export function createLife(npc, profile = {}, { random = Math.random, stops = akariStops } = {}) {
  returning.delete(npc)
  if (profile.stops) return createNeighbor(npc, profile, random)
  const life = (npc.life = {
    activity: 'post',
    goal: stops.post.goal,
    mood: stops.post.moods[0],
    partner: null,
    withPlayer: false,
    seat: null,
  })
  let next = 'post',
    world,
    current,
    visitor,
    path = [],
    rest = 0,
    stuck = 0
  const previousMove = npc.move
  let patrolWait = npc.wait,
    lastGreet = -Infinity

  function plan(time, ground, player, peers, period, weather) {
    if (next === 'bench' && wet(weather)) next = 'fountain'
    let activity = next
    let target = stops[next]
    visitor = null
    life.partner = null
    life.withPlayer = false
    const previous = current && life.activity
    // Meet someone along the way. Never follow a moving player around town.
    if (
      (previous === 'post' || previous === 'dance') &&
      player.room === npc.room &&
      distance(player, npc) < 8 &&
      time - lastGreet > 65
    ) {
      visitor = player
      lastGreet = time
    } else if (previous === 'bench' || previous === 'fountain') {
      visitor = peers.find(
        (p) =>
          p !== npc &&
          !p.hidden &&
          p.room === npc.room &&
          profile.friends?.includes(p.name) &&
          distance(npc, p) < 12,
      )
    }
    const point = visitor && approach(ground, npc, visitor)
    if (point) {
      activity = 'chat'
      target = {
        ...point,
        duration: 4.5,
        goal: visitor === player ? '近くの人に声をかける' : visitor.name + 'と少しおしゃべりする',
        moods: ['人恋しい', '誰かに話したい気分'],
      }
    } else {
      visitor = null
      // Time of day and nearby dancers influence what happens next.
      const dancing = player.action === 'dance' && distance(npc, player) < 8
      if (activity === 'post') next = previous && period !== '昼' && random() < 0.3 ? 'fountain' : 'bench'
      if (activity === 'bench') next = period === '昼' && random() < 0.45 ? 'post' : 'fountain'
      if (activity === 'fountain') next = dancing || period === '夜' || random() < 0.35 ? 'dance' : 'post'
      if (activity === 'dance') next = 'post'
    }
    if (activity === 'bench') {
      const slot = seatAt(ground, target, npc, [player, ...peers])
      target = slot ? { ...target, slot, x: slot.x, z: slot.z, dir: slot.dir } : target
    }
    current = target
    npc.action = 'idle'
    life.activity = activity
    life.goal = target.goal
    life.mood = target.moods[Math.floor(random() * target.moods.length)]
    // Leave space for friends on their own walks past the staircase.
    if (!ground.can(target.x, target.z)) path = []
    else if (target.via && npc.room === 'street' && ground.can(target.via.x, target.via.z)) {
      path = [...ground.route(npc, target.via), ...ground.route(target.via, target)]
    } else path = ground.route(npc, target)
    rest = stuck = 0
  }

  function tick(dt, time, ground, player, peers, period, weather) {
    if (npc.hidden || npc.life !== life) return
    world = ground
    if (patrolWait != null) {
      // Retain intentional conversation holds but ignore the old patrol pause.
      if (npc.wait === patrolWait && npc.wait <= time + 2.1) npc.wait = 0
      patrolWait = null
    }
    if (npc.wait > time) {
      if (npc.action === 'walk') npc.action = 'idle'
      if (life.seat) poseOnBench(life, current, dt, 1)
      if (npc.action === 'idle' && player.room === npc.room && !npc.life.inConversation)
        npc.dir = direction(npc, visitor || player)
      return
    }
    if (!path.length && rest <= 0) plan(time, ground, player, peers, period, weather)
    if (life.activity === 'bench') {
      if (!current.slot || (!life.seat && seatOccupied(current.slot, npc, [player, ...peers]))) {
        path = []
        rest = 0
        life.seat = null
        npc.action = 'idle'
        return
      }
    }
    // The other resident might have walked towards us already.
    if (visitor && distance(npc, visitor) <= 1.7) path.length = 0
    const moved = walk(npc, path, ground, dt * (period === '昼' ? 1.4 : 1.63))
    if (moved !== null) {
      stuck = moved < dt * 0.1 ? stuck + dt : 0
      if (stuck > 0.5) path = []
      return
    }
    if (
      (!visitor && distance(npc, current) > 0.15) ||
      (visitor && (visitor.hidden || visitor.room !== npc.room || distance(npc, visitor) > 4))
    ) {
      // A blocked destination or a friend who left is a reason to change plans.
      rest = 0
      life.partner = null
      life.withPlayer = false
      npc.action = 'idle'
      return
    }
    if (rest <= 0) {
      rest = current.duration + random() * 2
      life.partner = visitor?.name ?? null
      life.withPlayer = visitor === player
      npc.move = current.move ?? previousMove
      npc.action = life.activity === 'dance' ? 'dance' : life.activity === 'bench' ? 'sit' : 'idle'
    }
    if (visitor) npc.dir = direction(npc, visitor)
    else if (current.dir != null) npc.dir = current.dir
    if (npc.action === 'sit') poseOnBench(life, current, dt, rest)
    rest -= dt
    if (rest <= 0) {
      npc.action = 'idle'
      life.seat = null
    }
  }

  function stop() {
    if (npc.life !== life) return
    npc.action = 'idle'
    npc.move = previousMove
    delete npc.life
    if (world && Number.isFinite(npc.tx) && Number.isFinite(npc.tz))
      returning.set(npc, world.route(npc, { x: npc.tx, z: npc.tz }))
  }
  return { tick, stop }
}

function poseOnBench(life, current, dt, remaining) {
  const progress = Math.min(1, (life.seat?.progress || 0) + dt * 3.5, remaining * 3.5)
  life.seat = seated(current.slot, progress)
}

// A destination is chosen only when an activity ends. Time of day biases the
// choice, with occasional detours to a friend already within walking distance.
function createNeighbor(npc, p, random) {
  const initialMove = npc.move
  const dancer = !npc.clerk && !npc.visitor && !Number.isFinite(npc.tx)
  const stops = npc.visitor
    ? [
        { x: -0.85, z: -90.5, goal: npc.visit[1], mood: 'ちょっと緊張' },
        { x: 0.8, z: -89.6, goal: npc.visit[2], mood: '楽しみ' },
        { x: -1, z: -87.2, goal: '入口で少し待つ', mood: 'のんびり' },
      ]
    : p.stops
  const life = (npc.life = {
    club: npc.room === 'club',
    visiting: npc.visitor,
    activity: 'idle',
    goal: stops[0].goal,
    mood: stops[0].mood,
    partner: null,
    seat: null,
  })
  let next,
    ground,
    lastStop,
    friend,
    delay = 0.4 + random() * 3.6,
    path = [],
    stuck = 0,
    rest = 0,
    meetAfter = 0
  const occupied = (point, others) => others.some((o) => o !== npc && !o.hidden && distance(point, o) < 0.87)
  function plan(time, player, peers, period, weather) {
    life.partner = null
    life.seat = null
    friend = null
    const others = [player, ...peers]
    let options = stops.filter(
      (s) =>
        s !== lastStop &&
        (s.station || (s.bench ? seatAt(ground, s, npc, others) : ground.can(s.x, s.z) && !occupied(s, others))),
    )
    if (!npc.visitor && wet(weather)) {
      const dry = options.filter((s) => !s.bench)
      if (dry.length) options = dry
    }
    const favorite = stops[{ 早朝: 0, 昼: 0, 夕方: 1, 夜: 2 }[period]]
    let stop =
      options.includes(favorite) && random() < 0.65
        ? favorite
        : options[Math.floor(random() * options.length)]
    if (npc.visitor && !lastStop) stop = options[0]
    if (npc.visitor && lastStop && !lastStop.bench && random() < 0.4) {
      const seats = ground.seats.filter(
        (s) => !s.game && s.kind !== '丸椅子' && ground.can(s.x, s.z) && !seatOccupied(s, npc, others),
      )
      const at = seats[Math.floor(random() * seats.length)]
      if (at) stop = { ...at.anchor, bench: true, goal: at.kind + 'でひと休みする', mood: 'ほっとしてる' }
    }
    if (!stop) {
      delay = 2
      return
    }
    if (lastStop && !stop.station && !npc.visitor && time > meetAfter && random() < 0.35) {
      const other = peers.find(
        (o) =>
          !o.hidden &&
          !o.dj &&
          !o.life?.inConversation &&
          p.friends.includes(o.name) &&
          o.room === npc.room &&
          distance(npc, o) < 11 &&
          distance(npc, o) > 2,
      )
      const point = other && approach(ground, npc, other)
      if (point && !occupied(point, others)) {
        friend = other
        meetAfter = time + 40
        stop = { ...point, goal: other.name + 'に声をかける', mood: '話したいことがある' }
      }
    }
    lastStop = stop
    next = { ...stop }
    if (stop.bench) {
      const slot = seatAt(ground, stop, npc, others)
      if (!slot) {
        delay = 1
        next = null
        return
      }
      Object.assign(next, { slot, x: slot.x, z: slot.z, dir: slot.dir })
    }
    life.goal = stop.goal
    life.mood = stop.mood
    life.activity = stop.station
      ? 'shift'
      : friend
        ? 'chat'
        : stop.bench
          ? 'bench'
          : stop.move != null
            ? 'dance'
            : 'visit'
    path = stop.station ? [] : ground.route(npc, next)
    stuck = rest = 0
  }
  function finish() {
    next = null
    life.partner = null
    life.seat = null
    npc.action = 'idle'
    delay = 0.35 + random() * 0.7
  }
  function tick(dt, time, world, player, peers, period, weather) {
    if (npc.hidden || npc.life !== life) return
    ground = world
    if (npc.wait > time || life.inConversation) {
      if (npc.action === 'walk') npc.action = 'idle'
      if (life.seat) poseOnBench(life, next, dt, 1)
      if (!npc.dj && !life.inConversation && npc.action === 'idle' && player.room === npc.room)
        npc.dir = direction(npc, player)
      return
    }
    if (!next) {
      delay -= dt
      if (delay > 0) return
      plan(time, player, peers, period, weather)
      if (!next) return
    }
    if (friend && (friend.hidden || friend.room !== npc.room)) return finish()
    if (friend && distance(friend, npc) <= 1.75) path.length = 0
    if (!next.station && path.length) {
      const moved = walk(npc, path, world, dt * p.speed)
      if (moved !== null) {
        stuck = moved < dt * 0.1 ? stuck + dt : 0
        if (stuck > 0.5) finish()
        return
      }
    }
    if (!next.station && (friend ? distance(friend, npc) > 4.5 : distance(npc, next) > 0.2)) return finish()
    if (next.bench && !life.seat && seatOccupied(next.slot, npc, [player, ...peers])) return finish()
    if (!rest) {
      life.partner = friend?.name ?? null
      rest = (next.move != null ? 10 : next.bench ? 7 : 4) + random() * 6
      npc.move = next.move ?? initialMove
      npc.action = next.bench ? 'sit' : next.move != null ? 'dance' : 'idle'
      if (next.station) npc.dir = npc.dj ? clubStage.dir : (random() - 0.5) * 1.3
      else if (next.dir != null) npc.dir = next.dir
      else if (npc.visitor) npc.dir = Math.PI
      else if (npc.room === 'club') npc.dir = -Math.PI / 2
    }
    if (friend) npc.dir = direction(npc, friend)
    if (next.bench) poseOnBench(life, next, dt, rest)
    rest -= dt
    if (rest <= 0) finish()
  }
  function stop() {
    if (npc.life !== life) return
    delete npc.life
    npc.move = initialMove
    npc.action = dancer ? 'dance' : 'idle'
    if (ground && Number.isFinite(npc.tx)) returning.set(npc, ground.route(npc, { x: npc.tx, z: npc.tz }))
  }
  return { tick, stop }
}
function wet(weather) {
  return weather === '雨' || weather === '雪'
}
