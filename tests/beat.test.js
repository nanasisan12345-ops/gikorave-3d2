import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { Play, along, better, heatOf, rankOf, slip, windows } from '../src/beat.js'
import { charts } from '../src/beat-charts.js'
import { levels, songs } from '../src/beat-songs.js'
import { SongClock, lagOf, pack, print, rises } from '../src/beat-sync.js'
import { amount } from '../src/earnings.js'
import { purse } from '../src/wallet.js'
import { cut, frames, lead } from '../tools/beat/cut.mjs'

const told = notes => { const list = [], play = new Play(notes, e => list.push(e)); return { play, list } }

test('beat: a press is worth what its distance says, and is counted once', () => {
  for (const [off, kind] of [[0, 'perfect'], [.04, 'perfect'], [-.04, 'perfect'], [.07, 'great'], [-.08, 'great'], [.12, 'good'], [-.12, 'good']]) {
    const { play } = told([[1000, 2]])
    assert.equal(play.press(2, 1 + off), kind, String(off))
    assert.equal(play.press(2, 1 + off), null, 'one note, one hit')
    assert.equal(play.count[kind], 1)
  }
  const { play } = told([[1000, 2]])
  assert.equal(play.press(1, 1), null, 'another lane')
  assert.equal(play.press(2, 1 - windows.good - .01), null, 'much too early costs nothing')
  play.step(1 + windows.good + .01)
  assert.deepEqual([play.count.miss, play.combo, play.over], [1, 0, true])
})
test('beat: quick notes in one lane are taken in order', () => {
  const { play } = told([[1000, 0], [1120, 0], [1240, 0]])
  for (const t of [1.03, 1.10, 1.25]) { assert(play.press(0, t)); play.release(0, t + .03) }
  assert.equal(play.count.miss + play.count.good, 0)
  assert.equal(play.combo, 3)
})
test('beat: a long note must be held, forgives a short slip and its last moment', () => {
  const hold = [[1000, 1, 1000]], run = f => { const { play } = told(hold); f(play); play.step(2.4); return play }
  const end = play => { for (let t = 1; t < 2.1; t += .016) play.step(t) }
  assert.equal(run(p => { p.press(1, 1); end(p) }).count.perfect, 2)
  assert.equal(run(p => { p.press(1, 1); p.step(1.2); p.release(1, 1.2); p.step(1.2 + slip + .02) }).count.miss, 1, 'let go')
  assert.equal(run(p => { p.press(1, 1); p.release(1, 1.4); p.step(1.45); p.press(1, 1.46); end(p) }).count.miss, 0, 'a slip')
  assert.equal(run(p => { p.press(1, 1); p.release(1, 1.9); end(p) }).count.miss, 0, 'a little early at the end')
  assert.equal(run(end).count.miss, 2, 'never touched')
})
test('beat: a slide goes with a finger that moves and with keys that follow', () => {
  const slide = [[1000, 0, [[250, 1], [500, 2]]]]
  const finger = told(slide).play
  finger.press(0, 1)
  finger.step(1.1); finger.release(0, 1.2); finger.press(1, 1.2, true); finger.step(1.26); finger.release(1, 1.45); finger.press(2, 1.45, true); finger.step(1.51)
  assert.equal(finger.count.perfect, 3)
  const keys = told(slide).play
  for (const [l, t] of [[0, 1.01], [1, 1.27], [2, 1.49]]) { keys.press(l, t); keys.release(l, t + .04); keys.step(t + .05) }
  assert.equal(keys.count.perfect, 3)
  const lost = told(slide).play
  lost.press(0, 1); lost.step(2)
  assert(lost.count.miss >= 1, 'staying in the first lane is not enough')
  const n = finger.notes[0]
  assert.deepEqual([along(n, 1), along(n, 1.25), along(n, 1.5)], [0, 1, 2])
})
test('beat: everything perfect is a million, and the ranks follow the score', () => {
  const chart = charts[songs[0].id]
  for (const { id } of levels) {
    const play = new Play(chart.charts[id]), end = chart.end / 1000
    const todo = play.notes.flatMap(n => [[n.t, n.lane], ...(n.way ?? []).map(w => [w.t, w.lane])].map(([t, lane], i) => ({ t, lane, up: n.kind === 'hold' ? n.end + .001 : t + .02, i })))
    const acts = todo.flatMap(v => [[v.t, 1, v.lane], [v.up, 0, v.lane]]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    for (const [t, down, lane] of acts) { play.step(t); down ? play.press(lane, t) : play.release(lane, t) }
    play.step(end + 1)
    assert.deepEqual([play.score, play.accuracy, play.result.rank, play.result.all], [1000000, 100, 'S', true], id)
  }
  assert.deepEqual([950000, 949999, 880000, 780000, 650000, 0].map(rankOf), ['S', 'A', 'A', 'B', 'C', 'D'])
  assert.deepEqual([9, 10, 30, 60, 100].map(heatOf), [0, 1, 2, 3, 4])
  assert.equal(better({ score: 5 }, { score: 4 }).score, 5)
})
test('beat: every chart can be played', () => {
  assert.equal(songs.length, 6)
  assert.equal(new Set(songs.map(s => s.genre)).size, 3, 'disco house, trance and city pop')
  for (const s of songs) {
    const c = charts[s.id]
    assert(existsSync(new URL('../assets/' + s.src, import.meta.url)), s.src)
    assert(c.end > 80000 && c.end < 100000, s.id + ' lasts about a minute and a half')
    assert.deepEqual([...Object.values(c.rank)].sort((a, b) => a - b), Object.values(c.rank), 'harder and harder')
    let size = 0
    for (const { id } of levels) {
      const notes = c.charts[id], name = s.id + ' ' + id
      assert(notes.length > size, name)
      size = notes.length
      assert(notes.some(n => typeof n[2] === 'number') && notes.some(n => Array.isArray(n[2])), name + ' has long notes and slides')
      const busy = [-1e9, -1e9, -1e9, -1e9]
      let last = 0
      for (const [ms, lane, more] of notes) {
        assert(ms >= last && ms > 300 && lane >= 0 && lane < 4 && Number.isInteger(lane), name + ' ' + ms)
        last = ms
        assert(ms - busy[lane] >= 90, `${name}: ${ms} in lane ${lane} is ${ms - busy[lane]} ms after the one before`)
        busy[lane] = ms + (typeof more === 'number' ? more : 0)
        for (const [d, l] of Array.isArray(more) ? more : []) { assert(l >= 0 && l < 4 && ms + d <= c.end, name); assert(ms + d - busy[l] >= 90, `${name}: slide at ${ms + d} meets lane ${l}`) ; busy[l] = ms + d }
        assert(busy[lane] <= c.end, name)
      }
    }
  }
})
test('beat: the place of the chart is found whatever a browser leaves out', () => {
  const rate = 48000, song = new Float32Array(rate * 6)
  let seed = 3
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (let hit = .1, k = 0; hit < 5.8; hit += [.12, .21, .16, .3][k++ % 4]) for (let i = 0; i < 2400; i++) song[Math.round(hit * rate) + i] += (random() - .5) * Math.exp(-i / 500)
  const marks = pack(rises(song, rate, print.from, print.count))
  for (const ms of [0, 26.1, -26.1, 48, -48]) {
    const n = Math.round(ms / 1000 * rate), other = new Float32Array(song.length)
    for (let i = 0; i < other.length; i++) other[i] = song[i - n] ?? 0
    assert(Math.abs(lagOf(marks, other, rate) * 1000 - ms) < 1, ms + ' ms')
  }
  assert.equal(lagOf(marks, new Float32Array(rate * 6), rate), 0, 'silence changes nothing')
})
test('beat: the clock runs evenly over a sound card that moves in steps', () => {
  let ms = 0
  const ctx = { get currentTime() { return Math.floor((ms / 1000 + 5) / .01) * .01 }, outputLatency: 0, baseLatency: .01 }, clock = new SongClock(ctx, () => ms), off = []
  for (let i = 0; i < 600; i++) { ms += 16.7; clock.tick(); if (i > 120) off.push(clock.at(ms) - ms / 1000 - 5) }
  assert(Math.max(...off) - Math.min(...off) < .004, 'steady')
  assert(Math.max(...off.map(Math.abs)) < .006, 'right')
  assert.equal(clock.delay, .01)
})
test('beat: a song is cut between the frames of its file', () => {
  const s = songs[0], file = readFileSync(new URL('../assets/' + s.src, import.meta.url)), all = frames(file), part = cut(file, s.from, s.to), few = frames(part)
  assert(few.length > 100 && part.length < file.length)
  assert(Math.abs(few.length * all[0].time - (s.to - s.from) - lead * all[0].time) < .06)
  assert.equal(few.reduce((n, f) => n + f.size, 0), part.length, 'nothing but whole frames')
})
test('beat: the best results stay, and good ones are thanked for', () => {
  const db = new Map(), shelf = { getItem: k => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) }, w = purse(shelf, 'a')
  assert.equal(w.beat, null)
  w.keep('beat', { x: { hard: { score: 900000, rank: 'A' } } })
  assert.equal(purse(shelf, 'a').beat.x.hard.score, 900000)
  assert.deepEqual([amount.beat({ rank: 'D', level: 2 }), amount.beat({ rank: 'C', level: 0 }), amount.beat({ rank: 'S', level: 2, full: true })], [0, 3, 15])
})
