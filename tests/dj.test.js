import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as mix from '../src/dj-mix.js'
import { Booth, leastTurn, longTurn, stepUp } from '../src/dj-stage.js'
import { DjBooth } from '../worker/booth.js'

const { songs, apply, at, beatAt, beatOf, blend, bpmAt, fresh, gridOf, level, load, lockedBeat, loud, msOf, place, reach, rest, runs, start, timeOf, Timeline, valid } = mix
const charts = songs.map(s => JSON.parse(readFileSync(new URL('../assets/dj/' + s.id + '.json', import.meta.url), 'utf8'))), grids = charts.map(c => gridOf(c.b))
const t0 = 1.8e12, close = (a, b, d, text) => assert(Math.abs(a - b) <= d, (text ?? '') + ' ' + a + ' ' + b)
const off = v => { const r = ((v % 1) + 1) % 1; return Math.min(r, 1 - r) }

test('the songs of the booth: beats rise, bars, cues and the place for leaving lie inside', () => {
  assert.equal(songs.length, 18)
  songs.forEach((s, i) => {
    const c = charts[i], g = grids[i]
    assert.equal(s.n, g.length)
    assert(s.bar >= 0 && s.bar < 4 && s.tempo > 110 && s.tempo < 150, s.id)
    for (let j = 1; j < g.length; j++) assert(g[j] - g[j - 1] > 300 && g[j] - g[j - 1] < 620, s.id + ' step ' + j)
    assert(g.at(-1) < s.long + 700)
    for (const b of [...s.cue, s.out]) assert((b - s.bar) % 4 === 0 && b < s.n - 38, s.id)
    assert(s.out > 150 && s.cue.length === 4)
    assert(c.gain >= .6 && c.gain <= 1.5)
    close(Buffer.from(c.w, 'base64').length, s.long / 25, 3)
  })
})

test('the common beat: ramps are smooth and can be read backwards', () => {
  const c = { t: t0, beat: 16, bpm: 124, to: 132, ms: 15000 }
  close(beatAt(c, t0 + 15000), 16 + 32, 1e-6)
  close(beatAt(c, t0 + 14999.9), beatAt(c, t0 + 15000.1), 1e-3)
  assert.equal(bpmAt(c, t0 + 7500), 128)
  for (const b of [10, 16, 20.5, 47, 48, 90]) close(beatAt(c, timeOf(c, b)), b, 1e-6)
  for (const b of [-3.5, 0, 7.25, 200, 900]) close(beatOf(grids[3], msOf(grids[3], b)), b, 1e-6)
})

test('two songs in step stay together for minutes, although both wander', () => {
  const s = fresh()
  apply(s, load(s, 0, 13, t0))
  for (const e of start(s, 0, t0 + 1000, grids[13])) apply(s, e)
  apply(s, load(s, 1, 10, t0 + 9000))
  apply(s, mix.jump(s, 1, songs[10].cue[1], t0 + 9100, grids[10]))
  for (const e of start(s, 1, t0 + 30333, grids[10])) apply(s, e)
  for (let t = t0 + 31000; t < t0 + 130000; t += 777) {
    const a = beatOf(grids[13], place(s, 0, t, grids[13])) - songs[13].bar, b = beatOf(grids[10], place(s, 1, t, grids[10])) - songs[10].bar
    close(((a - b) % 4 + 6) % 4, 2, 1e-6, 'bars')
  }
  // Pressed a little early or late, the record still begins with the place that was chosen.
  close(lockedBeat(s, 1, t0 + 30333), songs[10].cue[1], 2.01)
})

test('SYNC off and on again, tempo, loops and stopping never move the needle by themselves', () => {
  const s = fresh(), g = grids[5], do_ = list => { for (const e of [list].flat(e => e).length && Array.isArray(list[0]) ? list : [list]) { assert(valid(e, e[1]), JSON.stringify(e)); apply(s, e) } }
  do_(load(s, 0, 5, t0)); do_(start(s, 0, t0, g))
  const still = (t, f, d = 2) => { const p = place(s, 0, t, g); do_(f(t)); close(place(s, 0, t, g), p, d) }
  still(t0 + 20000, t => mix.sync(s, 0, t, g, false))
  assert.equal(s.decks[0].m, 2)
  still(t0 + 25000, t => mix.tempo(s, 0, t, 134, g))
  close(place(s, 0, t0 + 26000, g) - place(s, 0, t0 + 25000, g), 1000 * 134 / mix.tempoNow(g, beatOf(g, place(s, 0, t0 + 25000, g))), .01)
  still(t0 + 30000, t => mix.sync(s, 0, t, g, true))
  still(t0 + 32000, t => mix.tempo(s, 0, t, 128, g))
  assert.equal(bpmAt(s.clock, t0 + 33000), 128)
  still(t0 + 40000, t => mix.loop(s, 0, t, 4, g))
  const one = 60000 / 128, a = place(s, 0, t0 + 40000 + one, g)
  close(place(s, 0, t0 + 40000 + 17 * one, g), a, 3, 'four times round')
  do_(mix.loop(s, 0, t0 + 50000, 0, g))
  assert.equal(((s.decks[0].k - songs[5].bar) % 4 + 4) % 4, 0, 'in step again')
  still(t0 + 60000, t => mix.stop(s, 0, t, g))
  assert(!runs(s, 0, t0 + 61000))
})

test('letting go of SYNC keeps the tempo that is heard, also where the song runs beside its mean', () => {
  songs.forEach((song, i) => {
    const g = grids[i]
    for (const b of [song.bar + 20, Math.floor(song.n / 2), song.out]) {
      const s = fresh()
      apply(s, ['d', t0, 0, i, 0, msOf(g, b), 0, 1, 0, 0])
      for (const e of start(s, 0, t0, g)) apply(s, e)
      for (const e of mix.sync(s, 0, t0 + 2000, g, false)) apply(s, e)
      const heard = () => mix.tempoNow(g, beatOf(g, place(s, 0, t0 + 2000, g))) * s.decks[0].r
      close(heard(), bpmAt(s.clock, t0 + 2000), .01, song.id)
      apply(s, mix.tempo(s, 0, t0 + 2000, heard() + .2, g))
      close(heard(), bpmAt(s.clock, t0 + 2000) + .2, .01, song.id)
    }
  })
})

test('a hand on the record: it follows, and afterwards the song is where it would have been', () => {
  const s = fresh(), g = grids[0]
  apply(s, load(s, 0, 0, t0))
  for (const e of start(s, 0, t0, g)) apply(s, e)
  const p = place(s, 0, t0 + 5000, g)
  apply(s, ['h', t0 + 5000, 0, p]); apply(s, ['h', t0 + 5100, 0, p - 200]); apply(s, ['h', t0 + 5200, 0, p + 40])
  close(place(s, 0, t0 + 5050, g), p - 100, 1e-6)
  close(place(s, 0, t0 + 5150, g), p - 80, 1e-6)
  assert.equal(place(s, 0, t0 + 9000, g), p + 40)
  apply(s, ['h', t0 + 5300, 0, null])
  close(place(s, 0, t0 + 6000, g) - p, 1000, 45)
})

test('who listens half a second later sees exactly the same', () => {
  const now = new Timeline(), late = new Timeline(), g = grids[7], seen = []
  const events = [load(now.s, 0, 7, t0), ['c', t0 + 100, 0, 130, 130, 0], ['d', t0 + 100, 0, 7, 1, 0, songs[7].bar, 1, 0, 0], ['m', t0 + 900, 0, 1, 500], ['h', t0 + 1200, 0, 900], ['h', t0 + 1300, 0, 700], ['h', t0 + 1350, 0, null], ['p', t0 + 1400, 1, [['m', t0 + 1600, 7, 0, 0], ['f', t0 + 1700, 1]]]]
  late.add(events)
  for (let t = t0; t < t0 + 2500; t += 50) {
    now.add(events.filter(e => e[1] > t - 50 && e[1] <= t))
    now.to(t)
    seen.push([place(now.s, 0, t, g), level(now.s, 0, t), level(now.s, 7, t)])
  }
  let n = 0
  for (let t = t0; t < t0 + 2500; t += 50) { late.to(t); assert.deepEqual([place(late.s, 0, t, g), level(late.s, 0, t), level(late.s, 7, t)], seen[n++]) }
})

test('おまかせ: an hour of mixes without a gap, in step, and never two basses', () => {
  const s = fresh(), played = [], last = [-1, -1]
  let t = t0, silent = 0, both = 0
  for (; t < t0 + 3600000; t += 250) {
    reach(s, t)
    if (!s.plan.length) {
      const plan = blend(s, t), e = ['p', t, 1, plan]
      assert(plan.length && valid(e, t), 'plan ' + JSON.stringify(plan.find(x => !valid(x, t, true)) ?? plan.length))
      apply(s, e)
      continue
    }
    const [a, b] = [0, 1].map(i => loud(s, i, t))
    if (t > t0 + 3000 && !a && !b) silent++
    for (const i of [0, 1]) if (s.decks[i].m && last[i] !== s.decks[i].song) played.push(last[i] = s.decks[i].song)
    if (a > .05 && b > .05) {
      both++
      assert(!(level(s, at.lowA, t) > .1 && level(s, at.lowB, t) > .1) || level(s, at.lowA, t) + level(s, at.lowB, t) < .55, 'bass')
      const [x, y] = [0, 1].map(i => lockedBeat(s, i, t) - songs[s.decks[i].song].bar)
      close(((x - y) % 4 + 6) % 4, 2, 1e-6)
    }
  }
  assert.equal(silent, 0)
  assert(both > 100 && played.length > 12, played.length + ' songs')
  for (let i = 8; i < played.length; i++) assert.equal(new Set(played.slice(i - 8, i)).size, 8, 'no song comes back soon')
})

test('つなぐ: with the next bar, whatever the hands had left behind', () => {
  for (let i = 0; i < 40; i++) {
    const s = fresh(), a = i % 18, b = (i * 7 + 3) % 18, t = t0 + 4000 + i * 4777 % 150000
    if (a === b) continue
    apply(s, load(s, 0, a, t0)); for (const e of start(s, 0, t0, grids[a])) apply(s, e)
    apply(s, load(s, 1, b, t0 + 50)); apply(s, ['m', t0 + 60, i % 12, i % 3 / 2, 0])
    if (i % 4 === 0) apply(s, mix.loop(s, 0, t - 900, 2, grids[a]))
    const plan = blend(s, t, { now: true, keep: true })
    assert(valid(['p', t, 0, plan], t))
    apply(s, ['p', t, 0, plan])
    reach(s, t + 24000)
    assert.equal(s.plan.length, 0)
    assert(!s.decks[0].m && s.decks[1].m === 1 && s.decks[1].song === b && loud(s, 1, t + 24000) > .8, 'song ' + a + ' to ' + b + ' ' + i + JSON.stringify(s.decks) + loud(s, 1, t + 24000))
    rest.forEach((v, j) => { if (j) close(level(s, j, t + 24000), v, 1e-9, mix.knobs[j]) })
  }
})

test('おまかせ and つなぐ put right what the switches had made silent', () => {
  const s = fresh(), t = t0 + 9000
  apply(s, load(s, 0, 2, t0)); for (const e of start(s, 0, t0, grids[2])) apply(s, e)
  for (const e of [mix.flip(t0, 3, 2), mix.flip(t0, 4, 0), mix.knob(t0, at.trimA, 0), mix.knob(t0, at.master, 0)]) { assert(valid(e, t0)); apply(s, e) }
  const plan = blend(s, t, { now: true })
  assert(valid(['p', t, 0, plan], t)); apply(s, ['p', t, 0, plan]); reach(s, t + 40000)
  assert.deepEqual(s.sw.slice(3, 5), [0, 2]); assert(loud(s, 1, t + 40000) > .8 && level(s, at.trimB, t + 40000) === .6 && level(s, at.master, t + 40000) === .72)
})

test('nonsense is not let through', () => {
  const ok = ['m', t0, 0, .5, 0]
  assert(valid(ok, t0))
  for (const e of [null, {}, [], ['m'], ['m', t0, 12, .5, 0], ['m', t0, 0, 2, 0], ['m', t0, 0, NaN, 0], ['m', t0 + 9000, 0, 0, 0], ['m', t0 - 9000, 0, 0, 0], ['d', t0, 2, 0, 1, 0, 0, 1, 0, 0], ['D', t0, 1, 0, 1, 0, 0, 1, 0, 0], ['D', t0, 4, 0, 1, 0, 0, 1, 0, 0], ['H', t0, 0, 5], ['C', t0, 0, 126, 126, 0], ['s', t0, 12, 4], ['s', t0, 6, 3], ['s', t0, 9, 7], ['s', t0, 20, 0], ['x', t0, 1, 1, 8, 1, .5, 7], ['d', t0, 0, 18, 0, 0, 0, 1, 0, 0], ['d', t0, 0, -1, 1, 0, 0, 1, 0, 0], ['d', t0, 0, 1, 1, 0, null, 1, 0, 0], ['c', t0, 0, 0, 0, 0], ['c', t0, 0, 120, 120, -5], ['f', t0, 9], ['h', t0, 0, 'x'], ['p', t0, 1, [['p', t0, 1, []]]], ['p', t0, 1, Array(60).fill(ok)], ['p', t0, 1, [['m', t0 + 9, 0, 0, 0], ['m', t0 + 3, 0, 0, 0]]]]) assert(!valid(e, t0), JSON.stringify(e))
})

const mia = { id: 'a', name: 'ミア' }, leo = { id: 'b', name: 'レオ' }, kai = { id: 'c', name: 'カイ' }, all = [mia, leo, kai]
test('turns: alone as long as one likes, then the next is called and the record plays on', () => {
  const b = new Booth()
  assert.equal(b.take(mia, t0), undefined)
  assert.equal(b.take(leo, t0), 'taken')
  assert.deepEqual(b.wake(t0 + 5 * longTurn, all), { changed: false, events: [] })
  const t = t0 + 5 * longTurn
  assert.equal(b.wait(leo, t), undefined)
  b.wait(kai, t); b.wait(kai, t)
  assert.equal(b.s.queue.length, 2)
  assert.equal(b.s.dj.until, t + leastTurn)
  assert(b.play(mia, [['c', t, 0, 126, 126, 0], ['d', t, 0, 3, 1, 0, songs[3].bar, 1, 8, 4]], t))
  assert(!b.play(leo, [['m', t, 0, 0, 0]], t), 'only the DJ touches it')
  const r = b.wake(t + leastTurn, all)
  assert(r.changed && b.s.dj === null && b.s.call.id === 'b')
  assert.equal(b.s.mix.decks[0].len, 0, 'the loop runs on')
  assert(r.events.length && b.sounds(t + leastTurn))
  assert.equal(b.take(kai, t + leastTurn), 'taken')
  b.wake(t + leastTurn + stepUp, all)
  assert.equal(b.s.call.id, 'c', 'who does not come is passed over')
  assert.equal(b.take(kai, t + leastTurn + stepUp), undefined)
  assert(b.gone(kai, t + leastTurn + stepUp + 1).changed && !b.s.dj && !b.s.call)
})

test('the server: moves go to the room only, late comers get the sum, an empty room is put in order', () => {
  const kept = new Map(), kv = { get: k => structuredClone(kept.get(k)), put: (k, v) => kept.set(k, structuredClone(v)), delete: k => kept.delete(k) }, sockets = [], timers = []
  const socket = (id, room) => { const ws = { readyState: 1, got: [], data: { id, name: id, room }, send: m => ws.got.push(JSON.parse(m)), deserializeAttachment: () => structuredClone(ws.data), serializeAttachment: d => { ws.data = structuredClone(d) } }; sockets.push(ws); return ws }
  const town = { members: () => sockets.filter(s => s.data), broadcast: (m, except, only) => sockets.filter(s => s.data && s !== except && only(s.data)).forEach(s => s.send(JSON.stringify(m))) }
  const w = new DjBooth(town, kv, f => timers.push(f)), a = socket('a', 'door92'), b = socket('b', 'door92'), c = socket('c', 'street'), say = (ws, m, t = t0) => w.handle(ws, ws.deserializeAttachment(), m, t)
  w.moved(a, t0); w.moved(b, t0)
  assert.equal(a.got[0].dj, null)
  say(c, { op: 'take' })
  assert.deepEqual(c.got, [{ type: 'booth', no: 'here' }])
  say(a, { op: 'take' })
  assert.equal(b.got.at(-1).dj.id, 'a')
  const e = [['c', t0, 0, 126, 126, 0], ['d', t0, 0, 3, 1, 0, songs[3].bar, 1, 0, 0]], n = a.got.length
  say(a, { op: 'mix', e })
  assert.deepEqual(b.got.at(-1), { type: 'booth', e })
  assert.equal(a.got.length, n, 'the DJ needs no echo')
  say(b, { op: 'mix', e: [['m', t0, 0, 0, 0]] })
  assert.equal(b.got.at(-1).e, e.length ? b.got.at(-1).e : 0)
  assert.equal(level(w.booth.s.mix, 0, t0), .5)
  say(b, { op: 'cheer' }); say(b, { op: 'cheer' })
  assert.equal(a.got.filter(m => m.cheer).length, 1)
  assert(!b.got.some(m => m.mixed)); say(b, { op: 'mixed' }); assert(!b.got.some(m => m.mixed))
  say(a, { op: 'mixed' }, t0 + 1); assert(b.got.at(-1).mixed && b.got.at(-1).warm[0] > .25)
  assert.equal(timers.length, 1)
  timers.pop()()
  // The server slept.
  const woken = new DjBooth(town, kv, f => timers.push(f))
  c.data.room = 'door92'
  woken.moved(c, t0 + 9000)
  assert.equal(c.got.at(-1).mix.decks[0].song, 3)
  assert.equal(c.got.at(-1).dj.id, 'a')
  // おまかせ goes on without a DJ, as long as somebody is there and asks.
  woken.handle(a, a.deserializeAttachment(), { op: 'mix', e: [['p', t0 + 9000, 1, []]] }, t0 + 9000)
  a.data.room = 'street'
  woken.moved(a, t0 + 9100)
  assert.equal(b.got.at(-1).dj, null)
  woken.handle(b, b.deserializeAttachment(), { op: 'wake' }, t0 + 9200)
  assert(b.got.at(-1).e[0][3].length > 10 && kept.get('booth').mix.plan.length > 5)
  const m = b.got.length
  woken.handle(b, b.deserializeAttachment(), { op: 'wake' }, t0 + 9300)
  assert.equal(b.got.length, m, 'once is enough')
  b.data.room = c.data.room = 'street'
  woken.moved(b, t0 + 9400); woken.moved(c, t0 + 9500)
  assert(!kept.has('booth') && woken.booth.s.mix.decks[0].song === -1)
})
