import { aboard, atPier, boarding, crossing, duration, landing, timetable } from './cruise.js'

const seconds = ms => Math.ceil(ms / 1000) + '秒'
export function passengers(player, { now, send, place, changed, toast, returnHome, talk }) {
  let departure = 0, pending = 0, current
  function schedule(dep) {
    if (Number.isSafeInteger(dep)) departure = dep
  }
  function arrive(point) {
    Object.assign(player, { ...point, ticket: null, action: 'idle', seat: null, gesture: null })
    changed()
  }
  function take(ticket) {
    player.ticket = ticket
    player.room = 'sea'
    player.gesture = null
    place(player, ticket.seat)
    changed()
  }
  function request(op) {
    const t = now()
    if (pending > t) return
    if (send(op)) {
      pending = t + 4500
      return
    }
    const { phase } = timetable(departure, t)
    if (op === 'leave' && player.ticket) return arrive(landing(player.ticket.seat, phase === 'island'))
    if (!atPier(player)) return
    if (op === 'call' && phase === 'port') departure = t
    if (op !== 'board') return
    if (player.room === 'island' ? phase !== 'island' : phase !== 'port' && phase !== 'boarding') return
    if (phase === 'port') departure = t + boarding
    take({ dep: departure, seat: 0 })
  }
  function action(label, op) {
    if (current?.label !== label) current = { boat: true, label, use: typeof op === 'function' ? op : () => request(op) }
    return current
  }
  function context(keeper, tower) {
    const island = player.room === 'island'
    const pier = atPier(player)
    if (!player.ticket && !island && !pier) return
    const t = now()
    if (pending > t) return action('船に連絡中…', () => {})
    const { phase, remaining } = timetable(departure, t)
    const wait = seconds(remaining)
    if (player.ticket) {
      if (phase === 'island') return action('船を降りる（灯台）・出航まで' + wait, 'leave')
      const to = phase === 'boarding' ? '出航まで' : phase === 'out' ? '灯台まで' : '帰港まで'
      return action('船を降りる（港へ）・' + to + wait, 'leave')
    }
    if (!island) {
      if (phase === 'port' || phase === 'boarding')
        return action('船に乗る・灯台行き' + (phase === 'boarding' ? ' あと' + wait : ''), 'board')
      return action('帰港まで' + seconds(departure + duration - t), () => toast('ここで次の船に乗れます'))
    }
    if (pier && phase === 'island') return action('船に乗る・港行き あと' + wait, 'board')
    if (pier && phase === 'port') return action('迎えの船を呼ぶ', 'call')
    const info = phase === 'port' ? '桟橋で迎えを呼べます' :
      phase === 'back' ? '迎えを呼べるまで' + wait :
        phase === 'island' ? '出航まで' + wait : '到着まで' + seconds(departure + crossing - t)
    if (tower) return action(tower.label + '・' + info, tower.use)
    if (keeper && !pier && Math.hypot(keeper.x-player.x, keeper.z-player.z) < 4)
      return action('灯台守と話す・' + info, () => talk(keeper))
    return action('すぐ港へ戻る・' + info, returnHome)
  }
  return {
    context, schedule,
    get departure() { return departure },
    get busy() { return !!player.ticket || pending > now() },
    connect(dep) {
      pending = 0
      if (player.ticket) arrive(landing(player.ticket.seat, false))
      schedule(dep)
    },
    disconnect() {
      pending = 0
      if (player.ticket) arrive(landing(player.ticket.seat, false))
    },
    receive(m, self) {
      schedule(m.departure)
      if (m.error) { pending = 0; toast(m.error) }
      if (m.calledBy === self) pending = 0
      if (m.pose?.id !== self) return
      pending = 0
      const { ticket, x, z, room, dir } = m.pose
      if (ticket) take(ticket)
      else arrive({ x, z, room, dir })
    },
    position(p, ticket) {
      if (!aboard(ticket, departure, now())) return false
      place(p, ticket.seat)
      return true
    },
    tick() {
      if (!player.ticket) return
      if (!this.position(player, player.ticket)) arrive(landing(player.ticket.seat, false))
    },
  }
}
