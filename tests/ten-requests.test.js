// Who is where, longer lines, the keeper's answers, pictures at rest, and a camera without jerks.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { headcount } from '../src/headcount.js'
import { destinations, harbor, Ground, height } from '../src/town.js'
import { sayLimit } from '../src/chat-area.js'
import { say } from '../worker/say.js'
import { Desk } from '../worker/desk.js'
import { replyLimit } from '../src/keeper-notes.js'
import { RoomLive } from '../worker/live.js'
import { videoAllowed } from '../src/live-rooms.js'
import { createOrbit, createSight } from '../src/camera.js'
import { loadModel } from '../tools/model.mjs'

globalThis.Path2D = class {}
globalThis.document = { createElement: () => ({ setAttribute() {}, getContext: () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: t => ({ width: [...String(t)].length * 10 }) }, { get: (o, k) => o[k] ?? (() => {}) }) }) }
async function streets() {
  await loadModel('reversi')
  const { T, Kit } = await import('../src/art.js'), { town } = await import('../src/plaza.js')
  const g = new Ground(), scene = new T.Scene()
  town(new Kit(scene), g, scene)
  return g
}
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8')
function socket(state) {
  const ws = { got: [], send: t => ws.got.push(JSON.parse(t)), deserializeAttachment: () => structuredClone(state), serializeAttachment: s => { state = structuredClone(s) } }
  return ws
}

test('everybody is counted once, at the place the list shows', () => {
  const people = destinations.map((d, i) => ({ id: 'p' + i, room: d.room ?? undefined, at: d }))
  const sea = destinations.find(d => d.id === 'sea'), plaza = destinations.find(d => d.id === 'plaza')
  const n = headcount([
    { id: 'me', room: 'plaza', at: plaza }, { id: 'a', room: 'plaza', at: null }, { id: 'b', room: 'sea', at: { x: sea.x, z: sea.z } },
    { id: 'c', room: 'sea', at: { x: harbor.x, z: harbor.z } }, { id: 'd', room: 'door62', at: null }, { id: 'e', room: 'island', at: null }, { id: 'f', room: undefined },
  ], ['a', 'd', 'gone'])
  assert.deepEqual(n.of(plaza), { players: 2, live: 1 })
  assert.deepEqual(n.of(sea), { players: 1, live: 0 })
  assert.deepEqual(n.of(harbor), { players: 2, live: 0 })
  assert.deepEqual(n.of('door62'), { players: 1, live: 1 })
  assert.deepEqual(n.of('door63'), { players: 0, live: 0 })
  assert.deepEqual(n.rooms, ['door62'])
  assert.equal(people.length, destinations.length)
})

test('a line of 160 characters arrives whole, a longer one does not, and little is kept in the socket', () => {
  assert.equal(sayLimit, 160)
  const ws = socket({ id: 'a', posts: 0 }), heard = [], notes = [], town = { lines: new Map(), broadcast: e => heard.push(e) }
  const speak = text => say(town, ws, ws.deserializeAttachment(), { type: 'say', text }, text, t => notes.push(t))
  const long = 'あ'.repeat(159) + '終'
  speak(long)
  speak('短い')
  assert.deepEqual(heard.map(e => e.text), [long, '短い'])
  const { recent } = ws.deserializeAttachment()
  assert.ok(recent.every(r => r.text.length <= 80))
  assert.equal(town.lines.get('a').get(recent[0].key), long, 'a report has the whole of it')
  assert.ok(new TextEncoder().encode(JSON.stringify(recent)).length < 700)
  const server = read('worker/town.js')
  assert.match(server, /clean\(msg\.text, sayLimit\)/)
  assert.match(server, /say: sayLimit/)
  assert.match(read('src/town-chat.js'), /input\.maxLength = m\.say \?\? 80/, 'a server from before this refuses more than 80')
})

test('the keeper alone answers, below the report, and the answer survives an edit', () => {
  const rows = new Map(), all = []
  const desk = new Desk({ bank: { isWarden: m => !!m.keeper }, members: () => all }, { get: k => structuredClone(rows.get(k)), put: (k, v) => rows.set(k, structuredClone(v)), delete: k => rows.delete(k) })
  const come = (name, more) => { const ws = socket({ id: name, writer: 'w-' + name, name, ...more }); all.push(ws); return ws }
  const act = (ws, msg, at) => { for (const w of all) w.got.length = 0; desk.handle(ws, ws.deserializeAttachment(), msg, at); return ws.got.find(m => m.act)?.error }
  const list = (ws, at) => { act(ws, { act: 'list' }, at); return ws.got[0].all }
  const guest = come('guest'), other = come('other'), keeper = come('keeper', { keeper: true })
  assert.ok(!act(guest, { act: 'post', kind: '要望', text: 'ベンチを増やしてください' }, 1e9))
  const [{ id }] = list(guest, 1e9)
  for (const ws of [guest, other]) {
    assert.match(act(ws, { act: 'reply', id, text: 'なりすまし' }, 2e9 - 9e8), /管理人/)
    assert.equal(list(ws, 1e9 + 1)[0].answer, undefined)
  }
  assert.equal(list(guest, 1e9 + 1)[0].reply, undefined)
  assert.equal(list(keeper, 1e9 + 1)[0].answer, true)
  assert.ok(!act(keeper, { act: 'reply', id, text: '海べに2つ増やしました' }, 1e9 + 60000))
  assert.deepEqual(other.got[0].put.reply, { text: '海べに2つ増やしました', at: 1e9 + 60000 }, 'the others see it at once')
  assert.ok(!act(guest, { act: 'edit', id, kind: '要望', text: 'ベンチと木かげを増やしてください' }, 1e9 + 120000))
  assert.equal(list(other, 1e9 + 120001)[0].reply.text, '海べに2つ増やしました')
  assert.ok(act(keeper, { act: 'reply', id, text: 'あ'.repeat(replyLimit + 1) }, 1e9 + 180000))
  assert.ok(!act(keeper, { act: 'reply', id, text: '' }, 1e9 + 240000))
  assert.equal(list(other, 1e9 + 240001)[0].reply, undefined)
  // The longest answer fits into what the server reads at once.
  assert.ok(new TextEncoder().encode(JSON.stringify({ type: 'desk', act: 'reply', id, text: 'あ'.repeat(replyLimit) })).length > 900)
  assert.ok(JSON.stringify({ type: 'desk', act: 'reply', id, text: 'あ'.repeat(replyLimit) }).length < 1024)
})

test('no pictures for now, whatever the page asks for, and one switch brings them back', async () => {
  assert.equal(videoAllowed, false)
  const attempt = async video => {
    const ws = socket({ id: 'a', room: 'hill', pose: { x: 0, z: 0, room: 'hill' } })
    const town = { env: {}, ctx: { storage: { get: async () => undefined, put: async () => {} } }, members: () => [ws], broadcast() {} }
    const live = new RoomLive(town, { take: async () => ({}), allow: async () => true }, video)
    await live.handle(ws, ws.deserializeAttachment(), { type: 'live', op: 'start', channel: 1, video: true }, 1000)
    return [ws.got.find(m => m.op === 'error')?.reason, ws.deserializeAttachment().casting]
  }
  assert.deepEqual(await attempt(undefined), ['room', undefined])
  assert.deepEqual(await attempt(true), [undefined, 2])
  assert.match(read('src/room-broadcast.js'), /b === \$\('cameraCast'\) && !videoAllowed/)
})

/* ------------------------------------------------------------------ camera */
const turnBy = (from, to) => Math.abs(Math.atan2(Math.sin(to - from), Math.cos(to - from)))
test('the picture follows the hand within a tenth of a second or so, and without a jump', () => {
  for (const fps of [20, 60, 144]) {
    const sight = createSight(), dt = 1 / fps
    sight.turn({ yaw: 3, pitch: .2, zoom: 9 }, dt, true)
    assert.equal(sight.now.yaw, 3, 'at once after a door')
    let time = 0, before = 3, largest = 0
    while (turnBy(sight.now.yaw, 4) > .1 && time < 2) { sight.turn({ yaw: 4, pitch: .2, zoom: 5 }, dt); largest = Math.max(largest, turnBy(before, sight.now.yaw)); before = sight.now.yaw; time += dt }
    assert.ok(time > .08 && time < .2, fps + ' fps: ' + time)
    assert.ok(largest < .62)
  }
  // The short way round, also where the angle starts again.
  const sight = createSight()
  sight.turn({ yaw: 3.1, pitch: 0, zoom: 5 }, .016, true)
  sight.turn({ yaw: -3.1, pitch: 0, zoom: 5 }, .016)
  assert.ok(turnBy(sight.now.yaw, 3.1) < .09)
})

test('walking starts and stops softly, a warp is a cut, and the aim never goes through a wall', () => {
  const sight = createSight(), free = () => true
  sight.turn({ yaw: 0, pitch: 0, zoom: 5 }, .016, true)
  sight.aim(0, 0, 0, .016, free)
  let x = 0, last = 0, v = 0, jerk = 0
  for (let i = 0; i < 90; i++) { if (i < 45) x += 3.68 / 60; const n = sight.aim(x, 0, 0, 1 / 60, free).x; jerk = Math.max(jerk, Math.abs(n - last - v)); v = n - last; last = n }
  assert.ok(jerk < 3.68 / 60 * .35, 'no more than a third of the speed in one frame: ' + jerk)
  assert.ok(Math.abs(last - x) < .02)
  assert.equal(sight.aim(20, 0, 5, .016, free).x, 20)
  assert.ok(sight.aim(20.5, 0, 5, .016, () => false).x > 20.45)
})

test('along the houses the lens is never in a wall and the view does not twitch', async () => {
  const g = await streets(), orbit = createOrbit(), look = new Vector3(), eye = new Vector3(), dt = 1 / 60
  let inside = 0, sudden = 0, frames = 0, before
  for (const z of [12, 20, -6, -33, 42]) for (const yaw of [0, .8, 1.57, 2.6, -1.2]) {
    before = null
    for (let x = -14; x < 14; x += 3.68 * dt) {
      if (!g.can(x, z)) { before = null; continue }
      const y = height(x, z)
      look.set(x, y + 1.1, z)
      eye.set(x + 8.6 * Math.sin(yaw), y + 2.9, z + 8.6 * Math.cos(yaw))
      orbit(g, look, eye, dt)
      frames++
      if (g.obstruct(look, eye, .1, true) < 1) inside++
      const far = eye.distanceTo(look), a = Math.atan2(eye.x - look.x, eye.z - look.z)
      // Pulled in at once is right; out again, or round to another side, takes its time.
      if (before && (far - before.far > .6 || turnBy(before.a, a) > .5)) sudden++
      before = { far, a }
    }
  }
  assert.ok(frames > 4000, String(frames))
  assert.equal(inside, 0)
  // One new view in two hundred frames of walking close to walls, and never one every other frame.
  assert.ok(sudden < frames / 200, sudden + ' of ' + frames)
})
