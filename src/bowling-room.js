// しおさいボウル from inside: the room, those who bowl in it, and the line to the town server. What is thrown
// and what it brings is decided by bowling-table.js in the server; without a connection a lane of this page's own
// plays against residents, for nothing.
import { T } from './art.js'
import { enclosure } from './furnish.js'
import { actor } from './actors.js'
import { avatarIndex } from './characters.js'
import { makeVisual } from './avatar.js'
import { perform } from './gestures.js'
import { occupied, seated } from './seating.js'
import { SlotSound } from './slot-sound.js'
import { Alley } from './bowling-lanes.js'
import { letGoAt } from './bowling-swing.js'
import { Lane, lanes, residents } from './bowling-table.js'
import { moonlit, Show, showLanes } from './bowling-show.js'
import { bowlingGame } from './bowling-game.js'
import * as plan from './bowling-plan.js'
import { ballSize, lane as size } from './bowling-physics.js'

let clockOf = () => Date.now()
const mid = -90
const box = (x, y, z, w, h, d) => new T.Box3(new T.Vector3(x - w / 2, y - h / 2, z + mid - d / 2), new T.Vector3(x + w / 2, y + h / 2, z + mid + d / 2))
function shell(p, updates) {
  const { k, g, X, Z } = p, alley = new Alley(() => clockOf())
  enclosure(k, X, Z, plan.high + 1)
  alley.group.position.z = mid
  k.root.add(alley.group)
  for (const [x, z, w, d] of plan.blocks) g.block(x, z + mid, w, d, x === 0 && w > 10 ? 0 : .9, 0)
  for (const x of plan.pairs) g.round(x + plan.table.x, plan.table.z + mid, plan.table.r, plan.table.y)
  for (const list of plan.seats) for (const s of list) g.seat({ x: s.x, z: s.z + mid, dir: s.dir, kind: 'ソファー', height: .49, forward: .78 })
  for (const q of [-.45, .45]) g.seat({ x: plan.bench.x + q, z: plan.bench.z + mid, dir: Math.PI, kind: 'ベンチ', height: .46, forward: .74 })
  alley.slots = plan.seats.map((_, t) => g.seats.slice(t * 4, t * 4 + 4))
  updates.push((time, ...rest) => { alley.camera = rest.findLast(o => o?.isVector3) ?? alley.camera })
  return Array.from({ length: lanes }, (_, t) => ({ unit: t ? { group: alley.group, alley, dispose() {} } : Object.assign(alley, { alley }), seat: null, free: true, table: t }))
}
export const bowlingHall = {
  shell, floor: () => new T.MeshBasicMaterial({ visible: false }), lamp: ['#ffffff', 0], start: plan.start, zoom: [6.2, 6.6], snug: true,
  // The lanes mirror the hall: nothing lies close beneath them.
  under: -4.7,
  links: [
    ...plan.seats.flatMap((_, t) => [[plan.laneX(t), 8.95], [plan.laneX(t), 6.2]].map(([x, z]) => ({ x, z, dir: Math.PI, label: (t + 1) + '番レーンで投げる', game: 'bowling', at: t, box: box(plan.laneX(t), .1, -4, 1.5, .5, 18) }))),
    { x: plan.desk.x - .8, z: plan.desk.z, dir: Math.PI / 2, label: '受付で聞く', act: ({ toast }) => toast('「靴もボールも無料です。あいているレーンの、ボールの台の前へどうぞ」', true), box: box(plan.desk.x, .6, plan.desk.z, .8, 1.2, 3) },
  ],
}

// The sounds of a bowling alley: a long roll on wood, the crash of the pins, the machine behind them.
export class BowlSound extends SlotSound {
  constructor(...a) { super(...a); this.style = 'off' }
  step(k = 1) { const t = this.c.currentTime; this.tone(120, t, .06, .10 * k, { type: 'triangle', slide: 80 }); this.hiss(t, .03, .05 * k, 'bandpass', 900) }
  // A throw with everything it brings, from its film.
  throw_(act, k = 1, ahead = 0) {
    const t = this.c.currentTime + ahead, long = Math.max(.4, act.touched > 0 ? act.touched : act.time)
    this.tone(74, t, .16, .5 * k, { type: 'triangle', slide: 46 }); this.hiss(t, .07, .22 * k, 'lowpass', 420)
    const { c } = this, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
    s.buffer = this.noise; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(210, t); f.frequency.linearRampToValueAtTime(act.gutter ? 420 : 300, t + long); f.Q.value = 2.2
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34 * k, t + .18); g.gain.linearRampToValueAtTime(.20 * k, t + long); g.gain.linearRampToValueAtTime(.0001, t + long + .5)
    s.connect(f).connect(g).connect(this.out); s.start(t); s.stop(t + long + .6)
    let n = 0, last = -1
    for (const [at, hard] of act.hits) {
      if (at - last < .012 || n > 26) continue
      last = at; n++
      const q = t + at, v = Math.min(.5, .12 + hard * .42) * k, w = 780 + (n * 137) % 620
      this.tone(w, q, .07 + hard * .05, v * .55, { type: 'triangle', slide: w * .72, wet: true })
      this.tone(w * 2.31, q, .035, v * .22, { type: 'square' })
      this.hiss(q, .05 + .06 * hard, v * .7, 'bandpass', 1500 + (n * 211) % 1400, .8)
    }
    this.hiss(t + act.time * .96, .3, .06 * k, 'lowpass', 260)
  }
  machine(k = 1) { const t = this.c.currentTime; for (const [d, l] of [[.05, .5], [.9, .7], [2.0, .5]]) { this.hiss(t + d, l, .07 * k, 'bandpass', 310, 1.6); this.tone(58, t + d, l, .07 * k, { type: 'sawtooth', slide: 72 }) } this.hiss(t + 2.45, .05, .16 * k, 'bandpass', 1200) }
}

const words = { strike: ['やったー！', '決まった！', 'ストライク！'], spare: ['ふう、取れた', 'スペア！', 'よし！'], gutter: ['あ〜…', 'みぞに…', 'まがりすぎた〜'], split: ['うわ、割れた', 'これはむずかしい…'], good: ['おしい！', 'いい感じ', 'あと少し'], praise: ['ナイス！', 'すごい！', 'おお〜！'] }
const any = list => list[Math.floor(Math.random() * list.length)]

export function alleyRoom({ player, scene, view, online, toast, faceOf, now, audio, volume, neighbours }) {
  clockOf = now
  const states = Array(lanes).fill(null), listeners = new Set(), cast = new Map(), shows = new Map(showLanes.map(t => [t, new Show(t)]))
  let self = null, served = false, local = null, alley = null, room = null, clock = 0, top = [], sound = null, before = 0
  const me = () => served ? self : 'me'
  function own() {
    return local ??= Array.from({ length: lanes }, (_, t) => new Lane(t, { now: () => Date.now(), random: Math.random, name: () => player.name, keep() {}, prize: () => ({ off: true }), tell: (id, e) => receive(JSON.parse(JSON.stringify(e))), room: v => receive(JSON.parse(JSON.stringify(v))) }))
  }
  const send = (t, act, more) => served ? online.bowling({ t, act, ...more }) : (own()[t].act('me', { act, ...more }), true)
  function connect(id, able) {
    self = id
    served = able
    local = null
    for (let t = 0; t < lanes; t++) states[t] = null
    for (const l of alley?.lanes ?? []) if (l.view && !l.view.show) l.show({ phase: 'idle', seats: [] }, true, clock)
  }
  function disconnect() {
    if (!served) return
    connect(null, false)
    for (const l of listeners) l({ off: true })
  }
  function receive(m) {
    if (m.top) top = m.top
    else if (m.phase && m.t < lanes) {
      const was = states[m.t]
      m.at = performance.now()
      states[m.t] = m
      if (alley) lead(m, m.quiet || !was)
    }
    for (const l of listeners) l(m)
  }
  // What the server says goes to the lane; what was begun on this page keeps its own beginning.
  function lead(m, quiet) {
    const l = alley.lanes[m.t], mine = m.last && m.seats[m.last.s]?.id === me(), from = mine && player.bowl?.at != null && clock - player.bowl.at < 1 ? player.bowl.at : undefined
    if (m.phase === 'idle') { l.show({ phase: 'idle', seats: [] }, true, clock); return }
    l.show(m, quiet, clock, { from })
  }
  function drop(k) { cast.get(k)?.visual.dispose(); cast.delete(k) }
  // From where to where somebody walks between the sofa and the lane.
  const spot = t => ({ x: plan.laneX(t) - .20, z: plan.stand + mid })
  function resident(k, t, i, slot) {
    let c = cast.get(k)
    if (!c) {
      const r = residents[k], p = actor(r.name, avatarIndex(r.type), slot.x, slot.z, { npc: true, outfit: r.outfit, room: 'inside', phase: k * 1.7 })
      cast.set(k, c = { p, visual: makeVisual(p, scene, view), t, i, up: 0 })
    }
    c.t = t; c.i = i
    return c
  }
  // Everybody has a place on the sofa of the lane, unless a visitor sits on it already.
  function slotOf(t, i, others) {
    const list = alley.slots[t]
    return [i, ...[0, 1, 2, 3].filter(k => k !== i)].map(k => list[k]).find(s => !occupied(s, null, others)) ?? list[i]
  }
  const talk = (p, text, gesture) => { Object.assign(p, { message: text, until: clock + 2.4 }); if (gesture) perform(p, gesture, clock) }
  const bodyOf = seat => seat?.npc !== undefined ? cast.get(seat.npc)?.p : !seat?.id ? null : seat.id === me() ? player : online.person?.(seat.id)
  function events(l) {
    const { act, view: v } = l
    if (!act) return
    const p = bodyOf(v.seats[act.last.s]), near = Math.max(.12, 1 - Math.abs(l.x - player.x) / 13) * (alley.focus < 0 ? .5 : alley.focus === l.t ? 1 : .22)
    if (!act.rolled) {
      act.rolled = true
      // Everybody but oneself takes the steps from here, and oneself too when the ball went by itself.
      if (p && (p !== player || p.bowl?.at === null) && l.since < letGoAt) { p.bowl = { at: act.start, ball: act.last.shot.ball, x: act.last.shot.x / 1000 }; p.gesture = null }
    }
    if (!act.rang && l.since >= letGoAt) { act.rang = true; if (l.since < letGoAt + .4) sound?.throw_(act, near) }
    if (!act.told && l.after > .12) {
      act.told = true
      if (l.after > 1.5) return
      sound?.machine(near * .8)
      const word = l.word(), strike = /ストライク|ダブル|ターキー|パーフェクト/.test(word), kind = strike ? 'strike' : word === 'スペア！' ? 'spare' : word === 'ガター' ? 'gutter' : word === 'スプリット' ? 'split' : act.last.down > 7 ? 'good' : null
      if (p?.npc && kind) talk(p, any(words[kind]), strike || kind === 'spare' ? 'cheer' : kind === 'gutter' ? 'shake' : undefined)
      if (strike || kind === 'spare') v.seats.forEach((s, i) => { const o = i === act.last.s ? null : bodyOf(s); if (o?.npc) { perform(o, 'clap', clock); if (Math.random() < .6) talk(o, any(words.praise)) } })
    }
  }
  function tick(inside, args) {
    clock = args[1]
    const next = inside?.plan?.i === 40 ? inside : null, dt = Math.min(.1, Math.max(0, clock - before))
    before = clock
    if (next !== room) {
      room = next
      for (const k of [...cast.keys()]) drop(k)
      alley = room?.machines[0].unit ?? null
      sound?.stop()
      sound = null
      if (alley) {
        alley.lanes.forEach((l, t) => l.show(states[t] && states[t].phase !== 'idle' ? states[t] : { phase: 'idle', seats: [] }, true, clock))
        for (const s of shows.values()) s.game = -1
      }
    }
    if (local) for (const l of local) l.tick()
    if (!alley) return
    if (!sound) { const c = audio(); if (c) sound = new BowlSound(c, volume) }
    sound?.frame()
    const at = now()
    for (const [t, show] of shows) {
      const l = alley.lanes[t]
      if (states[t] && states[t].phase !== 'idle') continue
      const v = show.view(at)
      if (!v) continue
      // A new throw, or the next one steps up.
      if (l.view?.game?.n !== v.game.n || !l.view.show) l.show(v, !v.last || v.since > 9000, clock, { late: v.since / 1000 })
    }
    alley.tick(clock, dt, moonlit(at), args[0].position)
    alley.drawList(top)
    const here = new Set(), others = [...(online.nearby?.() ?? []), player]
    alley.lanes.forEach(l => {
      events(l)
      const turn = l.bowler
      let carrying = null
      l.view?.seats?.forEach((seat, i) => {
        if (!seat) return
        if (seat.npc === undefined) { const p = bodyOf(seat); if (p?.bowl) { carrying = p; if (p !== player && clock - p.bowl.at > 2.6) p.bowl = null } return }
        here.add(seat.npc)
        const c = resident(seat.npc, l.t, i, slotOf(l.t, i, others)), { p } = c, up = i === turn, slot = c.slot && !occupied(c.slot, p, others) ? c.slot : c.slot = slotOf(l.t, i, others)
        // Up from the sofa, and back to it.
        c.up = Math.max(0, Math.min(1, c.up + (up ? dt : -dt) / 1.25))
        const goal = spot(l.t), throwing = p.bowl?.at != null && clock - p.bowl.at < 2.5
        if (throwing) {
          const k = Math.min(1, (clock - p.bowl.at) / (letGoAt - .06)), e = k * (.55 + .45 * k)
          Object.assign(p, { seat: null, action: k < 1 ? 'walk' : 'idle', x: goal.x + l.act.last.shot.x / 1000 * (l.act ? 1 : 0), z: goal.z + (plan.foul + .22 - plan.stand) * e, dir: Math.PI })
          c.out = { x: p.x, z: p.z }
          carrying = p
        } else if (c.up <= 0) { p.bowl = null; Object.assign(p, { action: 'sit', x: slot.x, z: slot.z, dir: slot.dir, seat: seated(slot, 1) }); c.out = null }
        else {
          const rolling = l.stage() === 'roll', away = (!up || rolling) && c.out ? c.out : goal, k = c.up, gate = { x: plan.pairs[l.t >> 1] + (l.t & 1 ? .72 : -.72), z: 8.85 + mid }, [a, b, m] = k < .5 ? [slot, gate, k * 2] : [gate, away, k * 2 - 1]
          const x = a.x + (b.x - a.x) * m, z = a.z + (b.z - a.z) * m, moving = k < 1 && !(up && rolling)
          Object.assign(p, { seat: null, x, z, action: moving ? 'walk' : 'idle', dir: moving ? Math.atan2((b.x - a.x) * (up ? 1 : -1), (b.z - a.z) * (up ? 1 : -1)) : Math.PI })
          p.bowl = up && k > .5 && !rolling && l.stage() !== 'walk' ? { at: null, ball: residents[seat.npc].ball } : null
          if (p.bowl) carrying = p
        }
        p.unseen = !!args[0].hides?.(p)
      })
      const mine = carrying === player
      l.carry(carrying, clock, carrying?.bowl?.ball)
      if (mine && player.bowl?.at != null && clock - player.bowl.at > 2.5) player.bowl = null
    })
    for (const k of [...cast.keys()]) if (!here.has(k)) drop(k)
    for (const { visual } of cast.values()) visual.update(...args)
  }
  const portrait = seat => faceOf(seat.npc !== undefined ? { avatar: avatarIndex(residents[seat.npc].type), outfit: residents[seat.npc].outfit } : seat.id === me() ? player : online.person?.(seat.id))
  const link = { me, send, states, listeners, portrait, slotOf, neighbours: () => [...(online.nearby?.() ?? []), ...[...cast.values()].map(c => c.p)], get alley() { return alley }, get served() { return served }, get sound() { return sound } }
  return { connect, disconnect, receive, tick, states, link, game: options => bowlingGame({ ...options, link, player }) }
}
export { ballSize, size }
