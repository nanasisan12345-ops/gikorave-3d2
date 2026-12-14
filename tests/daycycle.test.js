import test from 'node:test'
import assert from 'node:assert/strict'
import { japanTime, strikes, DayCycle, localPeriod, periods } from '../src/daycycle.js'

test('the time button keeps the original order and adds early morning after day', () => {
  const clock = new DayCycle('manual', 0)
  for (const name of ['夜', '夕方', '昼', '早朝', '夜']) {
    assert.equal(periods[clock.period(1234)], name)
    clock.manualStep(1234)
  }
})
test('automatic time runs forward through a complete 20-minute cycle, even after a suspended tab', () => {
  const clock = new DayCycle('manual', 0)
  clock.select('auto', 5000)
  assert.deepEqual(
    [0, 1, 2, 3, 4, 9].map((i) => periods[clock.period(5000 + i * 300000)]),
    ['夜', '早朝', '昼', '夕方', '夜', '早朝'],
  )
  clock.select('manual', 605000)
  assert.equal(periods[clock.period(2400000)], '昼')
})
test('local time follows the device hour and a manual tap takes control', () => {
  assert.deepEqual(
    [0, 4, 5, 7, 8, 15, 16, 18, 19, 23].map((h) => periods[localPeriod(h)]),
    ['夜', '夜', '早朝', '早朝', '昼', '昼', '夕方', '夕方', '夜', '夜'],
  )
  const now = new Date(2026, 0, 2, 17, 10).getTime()
  const clock = new DayCycle('local', now)
  assert.equal(periods[clock.period(now)], '夕方')
  clock.manualStep(now)
  assert.equal(clock.mode, 'manual')
  assert.equal(periods[clock.period(now + 36000000)], '昼')
})
test('Japan time is the default and changes periods at the JST boundaries', () => {
  for (const mode of [null, undefined, 'invalid', 'japan']) {
    const clock = new DayCycle(mode, 0)
    assert.equal(clock.mode, 'japan')
    for (const [h, name] of [[4,'夜'],[5,'早朝'],[8,'昼'],[16,'夕方'],[19,'夜']])
      assert.equal(periods[clock.period(Date.UTC(2026, 2, 1, h - 9))], name)
  }
})
test('tower time follows JST seconds through midnight independently of the sky', () => {
  const midnight = Date.UTC(2026, 11, 31, 15)
  assert.deepEqual(japanTime(midnight - 1), { month: 12, hour: 23, minute: 1439, second: 86399 })
  assert.deepEqual(japanTime(midnight), { month: 1, hour: 0, minute: 0, second: 0 })
  const now = Date.parse('2026-06-01T17:41:09+09:00')
  assert.deepEqual(japanTime(now), { month: 6, hour: 17, minute: 1061, second: 63669 })
})
test('tower chimes only on consecutive real quarter hours', () => {
  assert.equal(strikes(undefined, 0), false)
  assert.equal(strikes(1439, 0), true)
  assert.equal(strikes(14, 15), true)
  assert.equal(strikes(59, 60), true)
  assert.equal(strikes(38, 60), false)
  assert.equal(strikes(60, 60), false)
  assert.equal(strikes(13, 14), false)
})
