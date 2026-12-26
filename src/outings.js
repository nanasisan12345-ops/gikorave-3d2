import { walk } from './ai/life.js'

const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
const rainPlan = { あかり: 'eaves', むぎ: 'umbrella', しずく: 'umbrella', こはく: 'eaves',
  すず: 'indoors', 紺: 'eaves', まめ: 'indoors', こなつ: 'umbrella', ミオ: 'umbrella' }
const homes = { まめ:'古書店', こなつ:'花屋' }
const evenings = {
  紺: { x:-.24, z:-28.7, yaw:-2.52 },
  なぎ: { x:19.86, z:2.2, yaw:1.57 },
  いと: { x:-13.05, z:-17.76, yaw:-.88 },
}

// Shop doors are already walkable. Stand to one side, 45 cm further under the awning.
// Fronts differ, so only a spot with a roof over it counts.
const dry = (world, p) => world.sight.some(b => b.base > 2 && b.base < 3 && Math.abs(p.x-b.x) < b.w && Math.abs(p.z-b.z) < b.d)
function shelter(world, p, enter, others) {
  const doors = [...world.doors].sort((a,b) => distance(a,p) - distance(b,p))
  for (const d of doors) {
    if (enter) return { ...d, enter }
    for (const side of [1.46,-1.46,2.1,-2.1]) {
      const s = Math.sin(d.yaw), c = Math.cos(d.yaw)
      const spot = { x: d.x + side*c - .45*s, z: d.z - side*s - .45*c, yaw: d.yaw }
      if (dry(world, spot) && world.can(spot.x, spot.z) && !others.some(o => distance(o.outing?.target || o, spot) < 1.1)) return spot
    }
  }
}

// Reserve only one new route per check. Patrol/AI state stays intact until the return trip ends.
export function outings(world, residents, spectators, muted) {
  let check = 0
  return (dt, time, rain, period) => {
    if (time >= check) {
      check = time + .22
      for (const p of residents) {
        const home = (period === '夜' || period === '夕方') && homes[p.name]
        const plan = home ? 'home' : rain ? rainPlan[p.name] :
          period === '夜' && evenings[p.name] ? 'night' : null
        p.umbrella = plan === 'umbrella' && !spectators.has(p)
        const trip = p.outing
        if (trip) {
          if (trip.plan === plan || trip.returning) continue
          p.hidden = muted.has(p.name)
          p.outing = { returning: true, target: trip.home, path: world.route(p, trip.home) }
          break
        }
        if (!plan || p.umbrella || p.hidden || spectators.has(p) || p.photo?.responding || p.life?.inConversation ||
          p.seat || p.life?.seat || p.action === 'dance') continue
        const target = home ? world.doors.find(d => d.name === home)
          : plan === 'night' ? evenings[p.name] : shelter(world, p, plan === 'indoors', residents)
        if (!target || !world.can(target.x,target.z)) continue
        const path = world.route(p, target)
        if (!path.length) continue
        p.outing = { plan, home: { x: p.x, z: p.z, yaw: p.dir },
          target: home ? { ...target, enter:true } : target, path }
        if (home && period === '夕方') {
          p.message = 'また明日ね！'
          p.until = time+3
        }
        break
      }
    }
    for (const p of residents) {
      const trip = p.outing
      if (!trip || trip.arrived || p.life?.inConversation || p.wait > time && p.asks) continue
      const moved = walk(p, trip.path, world, dt * (trip.target.enter ? 3.2 : 1.95))
      if (moved) continue
      p.action = 'idle'
      p.dir = trip.target.yaw
      if (trip.returning) delete p.outing
      else {
        trip.arrived = true
        if (trip.target.enter && distance(p,trip.target) < .5) p.hidden = true
      }
    }
  }
}

export function streetCats(world) {
  const cats = [
    ['friendly', -1.35, 12.05], ['shy', 1.1, -7.4], ['follow', 19.55, -12.55], ['sleep', -14.5, -9.8],
  ].map(([kind,x,z]) => ({ kind, x, z, home: { x, z }, dir: .35, last: -100, happy: 0, follow: 0 }))
  let last = -1
  function step(time, player, people, guests) {
    if (time - last < .075) return
    const dt = Math.min(.14,time-last)
    last = time
    const all = [...people.filter(p => !p.hidden).map(p => p.seat || p.life?.seat || p), ...cats, ...(guests?.() || [])]
    for (const cat of cats) {
      const d = distance(cat, player)
      const near = all.filter(p => p !== cat && distance(p, cat) < 2)
      let target = cat.home, speed = 1.25
      const shy = cat.kind === 'shy'
      // A willing cat takes the last step to the hand. Keep normal
      // clearance for everyone else, and yield as soon as the player moves.
      const petting = !shy && cat.happy > time && player.gesture?.id === 'pet' &&
        player.action === 'idle' && d < 2.1
      const clearance = p => petting && p === player ? .69 : .85
      const away = near.find(p => distance(p,cat) < clearance(p)) || (shy && d < 1.85 && player)
      if (away) {
        target = { x: cat.x*2-away.x, z: cat.z*2-away.z }
        if (distance(target,cat) < .01) target.x++
        cat.last = time
        speed = 3.8
      } else if (petting && d > 0) {
        const ratio = .7 / d
        target = { x: player.x + (cat.x-player.x)*ratio, z: player.z + (cat.z-player.z)*ratio }
        speed = 2.05
      } else if (time - cat.last < 2 || cat.happy > time) target = cat
      else if (cat.kind === 'follow' && d < 7) {
        if (d < 2.2 && (!cat.follow || time > cat.follow + 18)) cat.follow = time + 9
        if (time < cat.follow) target = d > 1.44 ? player : cat
      }
      const slot = player.action === 'sit' && player.seat?.slot
      if (!away && slot?.kind === 'ベンチ' && !shy && cat.kind !== 'sleep' && distance(cat.home,slot) < 9) {
        const other = world.seats.find(s => s !== slot && s.anchor === slot.anchor)
        if (other && !all.some(p => p !== cat && p !== player.seat && distance(p,other) < .83)) target = other
      }
      const len = distance(cat,target)
      cat.walking = false
      if (len > .06) {
        const dir = Math.atan2(target.x-cat.x,target.z-cat.z)
        for (const offset of [0,.72,-.72,1.45,-1.45]) {
          const x = cat.x + Math.sin(dir+offset)*Math.min(len,dt*speed)
          const z = cat.z + Math.cos(dir+offset)*Math.min(len,dt*speed)
          if (Math.hypot(x,z+14)<3.54 || !world.can(x,z,.36) || near.some(p => Math.hypot(p.x-x,p.z-z) < Math.min(clearance(p),distance(p,cat)))) continue
          Object.assign(cat, { x, z, dir: dir+offset, walking: true })
          break
        }
      } else if (d < 3 && cat.kind !== 'sleep') cat.dir = Math.atan2(player.x-cat.x,player.z-cat.z)
    }
  }
  function nearby(p) {
    return cats.find(c => c.kind !== 'shy' && distance(p,c) < 2.05)
  }
  return { cats, step, nearby }
}
