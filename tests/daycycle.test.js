import test from 'node:test'
import assert from 'node:assert/strict'
import { strikes, DayCycle, localPeriod, periods } from '../src/daycycle.js'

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
test('clock hands follow local minutes or the game clock across midnight', () => {
  const now = new Date(2026, 0, 2, 17, 41).getTime()
  for (const mode of ['local', 'manual']) assert.equal(new DayCycle(mode, now).minutes(now), 1061)
  const auto = new DayCycle('auto', now)
  for (let step = 0; step < 1200; step++) {
    const t = now + step * 1000
    assert.equal(localPeriod(Math.floor(auto.minutes(t) / 60)), auto.period(t))
  }
  assert.equal(auto.minutes(now + 150000), 0)
  assert.equal(auto.minutes(now + 1200000), 19 * 60)
})
test('clock strikes only at consecutive quarter hours or accelerated whole hours', () => {
  assert.equal(strikes(undefined, 0, 'auto'), false)
  assert.equal(strikes(1439, 0, 'auto'), true)
  assert.equal(strikes(14, 15, 'manual'), true)
  assert.equal(strikes(14, 15, 'auto'), false)
  assert.equal(strikes(59, 60, 'auto'), true)
  assert.equal(strikes(38, 60, 'local'), false)
  assert.equal(strikes(60, 60, 'manual'), false)
})
