import { roomAt } from '../town.js'

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const direction = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)

// Walking destinations, not teleports. The bench uses the approach point
// registered by props.bench. Only the drawing moves onto the seat itself.
const akariStops = {
  post: {
    x: -3.26,
    z: 10,
    dir: -2.26,
    duration: 2,
    goal: '赤いポストに絵はがきを出す',
    moods: ['ちょっとそわそわ', '返事が待ち遠しい'],
  },
  bench: {
    x: 3.89,
    z: 14.54,
    dir: -Math.PI / 2,
    duration: 6,
    goal: '通りのベンチで次の手紙を書く',
    moods: ['のんびり', '書き出しに悩んでる'],
  },
  fountain: {
    x: -1.1,
    z: -9.05,
    dir: 2.92,
    via: { x: 0, z: 5.5 },
    duration: 6,
    goal: '噴水のそばで水の音を聴く',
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

function walk(npc, path, ground, stride) {
  while (path.length && distance(npc, path[0]) < 0.055) path.shift()
  if (!path.length) return null
  const goal = path[0]
  const length = distance(npc, goal)
  const step = Math.min(length, stride) / length
  npc.dir = direction(npc, goal)
  const moved = ground.advance(npc, (goal.x - npc.x) * step, (goal.z - npc.z) * step)
  npc.room = roomAt(npc.x, npc.z)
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
    stuck = 0,
    seated = 0
  const previousMove = npc.move
  let patrolWait = npc.wait,
    lastGreet = -Infinity

  function plan(time, ground, player, peers, period) {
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
    current = target
    npc.action = 'idle'
    life.activity = activity
    life.goal = target.goal
    life.mood = target.moods[Math.floor(random() * target.moods.length)]
    // Leave space for friends on their own walks past the staircase.
    if (target.via && npc.room === 'street') {
      path = [...ground.route(npc, target.via), ...ground.route(target.via, target)]
    } else path = ground.route(npc, target)
    rest = stuck = 0
  }

  function poseOnBench(dt, remaining) {
    seated = Math.min(1, seated + dt * 3.5, remaining * 3.5)
    const weight = seated * seated * (3 - 2 * seated)
    life.seat = {
      x: current.x - Math.sin(current.dir) * 0.62 * weight,
      z: current.z - Math.cos(current.dir) * 0.62 * weight,
      y: 0.46 * weight,
    }
  }

  function tick(dt, time, ground, player, peers, period) {
    if (npc.hidden || npc.life !== life) return
    world = ground
    if (patrolWait != null) {
      // Retain intentional conversation holds but ignore the old patrol pause.
      if (npc.wait === patrolWait && npc.wait <= time + 2.1) npc.wait = 0
      patrolWait = null
    }
    if (npc.wait > time) {
      if (npc.action === 'walk') npc.action = 'idle'
      if (life.seat) poseOnBench(dt, 1)
      if (npc.action === 'idle' && player.room === npc.room && !npc.life.inConversation)
        npc.dir = direction(npc, visitor || player)
      return
    }
    if (!path.length && rest <= 0) plan(time, ground, player, peers, period)
    if (life.activity === 'bench') {
      const occupied = (p) => p !== npc && !p.hidden && distance(current, p) < 0.78
      if (
        !ground.seats.some((s) => distance(s, current) < 0.05) ||
        occupied(player) ||
        peers.some(occupied)
      ) {
        path = []
        rest = seated = 0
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
    if (npc.action === 'sit') poseOnBench(dt, rest)
    rest -= dt
    if (rest <= 0) {
      npc.action = 'idle'
      seated = 0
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
