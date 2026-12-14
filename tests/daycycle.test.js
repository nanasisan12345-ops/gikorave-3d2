import test from 'node:test'
import assert from 'node:assert/strict'
import { DayCycle, localPeriod, periods } from '../src/daycycle.js'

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
