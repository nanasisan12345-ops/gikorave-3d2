import { actor } from './actors.js'
import { validGesture } from './gestures.js'
import { makeVisual } from './avatar.js'
import { inTheWay } from './in-the-way.js'
import { seated } from './seating.js'
import { areaOf } from './chat-area.js'
import { fromWire, galleryPoint, inTunnel, roomOf, toWire } from './town.js'
import { ahead, behind, isLong } from './bicycle-plan.js'
import { isKeep } from './keep.js'
import { loft } from './keeper-room-plan.js'

const round = (n) => Math.round(n * 100) / 100
export function visitors(scene, player, peers, muted, send, view, cruise, seaside) {
  const others = new Map()
  let self,
    room = 'street',
    last = '',
    next = 0,
    clock = 0,
    spawn = false,
    watching = false
  function remove(id) {
    others.get(id)?.visual.dispose()
    others.delete(id)
  }
  function receive(m) {
    m = fromWire(m)
    if (m.type === 'gone' || m.type === 'left') return remove(m.id)
    if (!peers.has(m.id) || m.id === self) return
    let other = others.get(m.id)
    if (!other) {
      const person = actor(peers.get(m.id), m.avatar, m.x, m.z, { remote: true, id: m.id })
      other = { person, visual: makeVisual(person, scene, view) }
      others.set(m.id, other)
    }
    if (m.action === 'walk' || m.action === 'dance' || m.room !== other.target?.room)
      other.person.gesture = null
    // When it came: a bicycle goes on between two messages.
    m.seen = performance.now()
    other.target = m
  }
  function sync(now, ground, force = false) {
    if (!self || player.ticket || player.activity || (!force && now < next)) return
    if (spawn && player.action === 'idle' && room === 'street' && player.x === 0 && player.z === 13) {
      const occupied = (x) =>
        [...others.values()].some(
          ({ target: t }) => t.room === room && Math.hypot(t.x - x, t.z - player.z) < 1.1,
        )
      if (occupied(0)) {
        const free = [1.45, -1.45, 2.9, -2.9].find((x) => !occupied(x) && ground.can(x, player.z))
        if (free) player.x = free
      }
    }
    spawn = false
    const { dir, action, avatar, move, seat } = player, { x, z } = toWire(player)
    const pose = {
      type: 'pose',
      x: round(x),
      z: round(z),
      dir: round(dir),
      action,
      avatar,
      move,
      outfit: player.outfit,
      seat: seat ? ground.seats.indexOf(seat.slot) : -1,
    }
    if (player.gallery) pose.gallery = true
    // Two floors lie over each other in the room of the keeper.
    if (isKeep(room) && ground.up) pose.up = true
    if (player.swim) pose.swim = player.swim
    if (player.gear && room==='sea' && !seat) pose.gear=player.gear
    if (player.rod) pose.rod = player.rod
    if (player.bike) Object.assign(pose, { bike: player.bike, pace: player.pace || 0, bell: player.bell || 0 })
    if (player.behind) pose.behind = true
    if (player.robe) pose.robe = true
    if(player.tipsy)pose.tipsy=player.tipsy
    if(player.meal)Object.assign(pose,{dish:player.meal.kind,left:player.meal.left})
    if (player.drink) Object.assign(pose, { drink: player.drink, sips: player.sips })
    const key = JSON.stringify(pose)
    if (key === last) return
    last = key
    send(pose)
    // Budget about 12 incoming updates/sec across the town during continuous movement.
    next = now + Math.max(player.behind ? 900 : 270, peers.size * 83)
  }
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a))
  // Moves one of the others on to where he should be by now, at most once in a frame.
  function advance(other, now, dt) {
    if (other.moved === now) return
    other.moved = now
    const { target: t, person: p } = other
    p.hidden =
      muted.has(t.id) || (typeof watching === 'string' ? t.room !== watching : watching ? t.room.startsWith('door') : room.startsWith('door') || t.room.startsWith('door') ? room !== t.room : false)
    // On the second saddle of a tandem there is nothing to guess: the one in front says where it is.
    const steers = t.behind === self ? player : others.get(t.behind)?.person
    p.front = t.behind && isLong(steers?.bike) ? steers : null
    const lead = t.bike ? ahead(t, (now - t.seen) / 1000) : t, dist = Math.hypot(lead.x - p.x, lead.z - p.z)
    // The two floors at one place are never blended into each other.
    const mix = dist > (t.bike ? 6 : 4) || !!p.up !== !!t.up || !!p.under !== !!t.under && inTunnel(p.x, p.z) && roomOf(p) !== 'sea' || p.hidden || p.seat?.slot.deck || p.seat?.slot.ride || !!p.gallery !== !!t.gallery ?
      1 : Math.min(1, dt * (t.bike ? 7 : Math.min(14, 6 / Math.max(dist, 0.01))))
    p.bike = t.bike
    p.pedals = t.pace > .4
    p.under = !!t.under
    p.gallery = !!t.gallery
    p.up = !!t.up
    p.level = isKeep(t.room) ? t.up ? loft.z : 0 : undefined
    if (p.front) {
      if (p.front !== player) advance(others.get(t.behind), now, dt)
      Object.assign(p, behind(p.front), { dir: p.front.dir, under: !!p.front.under })
    } else if (p.gallery) {
      // Interpolate along the circular railing, never through the lantern.
      Object.assign(p, galleryPoint(p.dir + mix * wrap(t.dir - p.dir)))
    } else {
      p.x += (lead.x - p.x) * mix
      p.z += (lead.z - p.z) * mix
      p.dir = t.bike ? p.dir + wrap(t.dir - p.dir) * mix : t.dir
    }
  }
  return {
    receive, sync,
    // For the visitor on the second saddle: the one in front, already moved for this frame.
    glide(id, now, dt) {
      const other = others.get(id)
      if (!other || !isLong(other.target.bike)) return
      advance(other, now, dt)
      return other.person
    },
    connect(id) {
      self = id
      last = ''
      spawn = peers.size > 1
      next = spawn ? performance.now() + 220 : 0
    },
    // Says once more how one looks, also when nothing has moved.
    again() {
      last = ''
      next = 0
    },
    move(id) {
      room = id
      last = ''
      next = 0
    },
    disconnect() {
      self = null
      for (const id of others.keys()) remove(id)
    },
    say(id, text) {
      const other = others.get(id)
      if (other && !muted.has(id)) Object.assign(other.person, { message: text, until: clock + 5 })
    },
    // The balloon is small, so it turns into the translation; the chat keeps both.
    sayAgain(id, text, words) {
      const other = others.get(id)
      if (other && !muted.has(id) && other.person.message === text) Object.assign(other.person, { message: words, until: clock + 6 })
    },
    gesture(id, kind) {
      const other = others.get(id)
      if (other && !muted.has(id) && validGesture(kind)) {
        // A gesture can arrive before the throttled stop pose. The next
        // movement packet still cancels it immediately.
        if (other.target.action === 'walk') other.target.action = 'idle'
        other.person.gesture = { id: kind, start: clock }
      }
    },
    target: (id) => others.get(id)?.target,
    // For whoever follows somebody with a camera: the figure as it stands on the screen.
    figure(id) { const o = others.get(id); return o && { room: o.target.room, person: o.person, mesh: o.visual.mesh, aboard: !!(o.target.ticket || o.target.activity) } },
    find: (id) => others.get(id)?.target.room === room ? others.get(id).person : null,
    position(id) {
      const pose = others.get(id)?.target
      if (pose?.ticket && others.get(id).person.seat?.slot.deck) return
      if (pose?.room === room) return { ...pose, room: room.startsWith('door') ? 'inside' : room }
    },
    // Everybody at one place, as the server sees it for the chat of that place.
    at: (area) => [...others].filter(([, { target: t }]) => areaOf(t.room, t.x, t.z) === area).map(([id]) => id),
    nearby: () => [...others.values()].filter((o) => o.target.room === room).map((o) => o.person),
    // Through a camera: true for the streets, or the one room that is looked into.
    watch(on) { watching = on },
    // Everybody who is out in the streets, whatever room the visitor is in.
    outdoors: () => [...others.values()].filter(o => !o.target.room.startsWith('door')).map(o => o.person),
    frame(now, dt, camera, time, beat, occupied, ground, eyes = player) {
      clock = time
      if (!watching) sync(now, ground)
      for (const other of others.values()) advance(other, now, dt)
      for (const { target: t, person: p, visual } of others.values()) {
        p.swim=t.swim
        p.gear=t.gear
        p.tipsy=t.tipsy
        p.bell=t.bell
        p.rod=t.rod
        p.roast=t.roast
        p.room = t.room.startsWith('door') ? 'inside' : t.room
        p.action = t.action
        p.move = t.move
        p.avatar = t.avatar
        p.outfit = t.outfit
        p.warden = !!t.warden
        p.robe = !!t.robe
        if (t.sips && p.sips !== t.sips) p.sipStart = time
        if(!t.dish)p.meal=null
        else if(p.meal?.kind!==t.dish||p.meal.left!==t.left){
          p.biteAt=p.meal?.kind===t.dish&&p.meal.left>t.left?time:-Infinity
          p.meal={kind:t.dish,left:t.left}
        }
        p.drink = t.drink
        p.sips = t.sips
        const slot = !p.hidden && (watching || t.room === room) && (ground.places ?? ground.seats)[t.seat]
        p.activity=t.activity
        if (!(t.activity && seaside?.position(p,t.activity)) &&
            !(t.ticket && cruise?.position(p,t.ticket))) {
          p.seat = slot ? seated(slot, 1) : null
          p.activity=null
        }
        p.unseen = !watching && inTheWay(camera, p, player)
        visual.update(camera, time, beat, occupied, ground, true, eyes)
      }
    },
  }
}
