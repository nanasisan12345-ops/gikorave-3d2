import test from 'node:test'
import assert from 'node:assert/strict'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { begin, catchBall, enter, helping, machine, models, most, timing } from '../src/pachinko.js'
import { Field, nailsOf } from '../src/pachinko-board.js'

const seeded = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
const seasoned = () => ({ ...machine(), first: false })
const mean = list => list.reduce((a, b) => a + b) / list.length

// power: where to aim in quiet times. On the third machine a win is played on the right.
const play = (no, seed, power, shots, day) => {
  const m = models[no], random = seeded(seed), f = new Field(random, nailsOf(day, no))
  let state = seasoned(), out = 0, back = 0, t = 0, last = 0, wait = 0, end = 0, turn = null, linked = false
  while (out < shots) {
    t += 1 / 60
    const right = m.right && power < .8 && (state.round && !turn || helping(state) || linked)
    if (t - last >= .6 && (state.round ? wait < t + 1 : state.holds.length < most)) { f.shoot((right ? .96 : power) + (random() - .5) * .03); out++; last = t }
    // As in the game: nothing changes on the board before the figures have stopped.
    f.wing = helping(state) && !state.round || !!turn?.hit && linked
    f.great = !!state.round && !turn && t > wait
    for (const e of f.tick()) {
      if (e.type === 'foul') out--
      if (e.type !== 'in') continue
      back += m.pay[e.pocket] ?? 0
      if (e.pocket === 'start' || e.pocket === 'wing') state = enter(state, random, m).state
      if (e.pocket === 'great' && state.round && !turn) { const r = catchBall(state, m); state = r.state; if (r.closed) wait = t + 1.6 }
    }
    if (turn && t > end) { if (turn.hit) wait = t + 3.4; turn = null; linked = false }
    if (!turn && !state.round && t > wait) { const b = begin(state, m); if (b) { linked = helping(state); state = b.state; turn = b.turn; end = t + timing(turn).end } }
  }
  return back / out
}

if (!isMainThread) {
  const no = workerData
  parentPort.postMessage([
    mean([1, 2, 3, 4].map(i => play(no, i, .46, 5000, 20814 + i))),
    mean([1, 2, 3, 4, 5, 6].map(i => play(no, i + 9, .9, 2500, 20814 + i))),
  ])
} else test('pachinko: over many hours each machine gives more than it takes, and forcing it does not pay', async () => {
  const all = await Promise.all(models.map((m, no) => new Promise((done, fail) => { const w = new Worker(new URL(import.meta.url), { workerData: no }); w.once('message', done); w.once('error', fail) })))
  all.forEach(([well, hard], no) => {
    assert(well > .8 && well < 2.2, models[no].id + ' played well: ' + well.toFixed(2))
    assert(hard < well * .85, models[no].id + ' played too hard: ' + hard.toFixed(2) + ' of ' + well.toFixed(2))
  })
})
