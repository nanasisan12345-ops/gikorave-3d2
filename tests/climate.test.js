import test from 'node:test'
import assert from 'node:assert/strict'
import { seasonAt, preferences, particles, weatherTypes, seasons } from '../src/climate.js'

test('calendar seasons change in March, June, September and December', () => {
  assert.equal(Array.from({ length: 12 }, (_, i) => seasonAt(i + 1)).join(''), '冬冬春春春夏夏夏秋秋秋冬')
})
test('local settings fall back safely and preserve calendar and particle opt-out', () => {
  assert.deepEqual(preferences({ weather: 'constructor', season: '?', density: 3 }), {
    weather: '晴れ',
    season: '春',
    density: 1,
  })
  const value = { weather: '雪', season: '暦', density: 0 }
  assert.deepEqual(preferences(value), value)
})
test('particle controls stay within the single field budget for all seasons', () => {
  for (const type of Object.keys(weatherTypes))
    for (const season of seasons) {
      const [off, normal, high] = [0, 1, 2].map((i) => particles(type, season, i))
      assert.equal(off.count, 0)
      assert.ok(normal.count <= high.count && high.count <= 1800)
      if (type === '雨' || type === '雪') {
        assert.ok(normal.count > 0 && high.count > normal.count)
        assert.equal(high.effect, type === '雪' ? 'snow' : 'rain')
      }
    }
})
