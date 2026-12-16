import test from 'node:test'
import assert from 'node:assert/strict'
import { conditions, interval, retry, reading, validReading, updateTime } from '../src/tokyo.js'
import { TokyoCache } from '../worker/weather.js'
import { japanCalendar, leafAmount, ease } from '../src/climate.js'
import { fadeRange, viewDistance, distances, viewSettings } from '../src/visibility.js'

const now = Date.UTC(2026, 11, 15, 15, 5)
const current = { time: now / 1000, weather_code: 0, temperature_2m: 8.5, wind_speed_10m: 2,
  wind_gusts_10m: 3, cloud_cover: 10, rain: 0, snowfall: 0, precipitation: 0, is_day: 0 }
const clear = reading(current)

test('only a sunny daytime break in rain creates a shared, expiring rainbow', async () => {
  for (const [day, cover, rainbow] of [[1,10,true],[0,10,false],[1,91,false]]) {
    let saved = { data: reading({ ...current, rain: 2 }), updated: now, next: now + interval }
    const storage = { get: () => saved, put: (_,v) => { saved = v } }
    const fetcher = async () => ({ ok: true, json: () => ({ current: { ...current,
      time: (now+interval)/1000, is_day: day, cloud_cover: cover } }) })
    const entry = await new TokyoCache(storage, fetcher).get(now+interval)
    assert.equal(!!entry.rainbowUntil, rainbow)
    assert.equal((await new TokyoCache(storage).get(now+interval+20000)).rainbowUntil, entry.rainbowUntil)
    if (rainbow) assert.ok(entry.rainbowUntil > entry.updated && entry.rainbowUntil < entry.next)
  }
})

test('Tokyo validates the requested units and handles missing visibility', () => {
  assert.ok(validReading(clear))
  assert.equal(clear.visibility, null)
  assert.equal(reading({ ...current, rain: null }), null)
  assert.equal(reading({ ...current, temperature_2m: null }), null)
  assert.equal(updateTime(now), '0時05分')
  assert.equal(conditions(clear).weather, '晴れ')
  assert.equal(conditions({ ...clear, code: 45 }).weather, '霧')
  assert.ok(conditions({ ...clear, visibility: 400 }).haze > conditions(clear).haze)
  assert.equal(conditions({ ...clear, cover: 92 }).weather, '曇り')
  const storm = conditions({ ...clear, code: 95, rain: 4, gust: 22 })
  assert.equal(storm.label, '雷雨・強風')
  assert.ok(storm.rain > conditions({ ...clear, rain: 0.1 }).rain)
  assert.equal(storm.wind, 1)
  assert.equal(conditions({ ...clear, snow: 0.3, precipitation: 1 }).weather, '雪')
})

test('a single Tokyo update is shared for 15 minutes and survives hibernation and provider errors', async () => {
  const db = new Map()
  const storage = { get: k => db.get(k), put: (k,v) => db.set(k,v) }
  let calls = 0
  const fetcher = async url => {
    calls++
    assert.equal(new URL(url).searchParams.get('latitude'), '35.6812')
    return { ok: calls !== 2, json: () => ({ current }) }
  }
  const first = new TokyoCache(storage, fetcher)
  const entries = await Promise.all(Array.from({ length: 20 }, () => first.get(now)))
  assert.equal(calls, 1)
  assert.deepEqual(entries[0].data, clear)
  const second = new TokyoCache(storage, fetcher)
  assert.deepEqual(await second.get(now + interval - 1), entries[0])
  const failed = await second.get(now + interval)
  assert.equal(failed.stale, true)
  assert.equal(failed.updated, now)
  assert.equal(failed.next, now + interval + retry)
  assert.deepEqual(failed.data, clear)
  assert.equal((await second.get(failed.next)).stale, false)
  assert.equal(calls, 3)
})

test('growth changes with the Japanese calendar, including bare winter and a smooth transition', () => {
  const growth = month => leafAmount('秋', japanCalendar, Date.UTC(2026,month-1,25))
  assert.ok(growth(9) > growth(10) && growth(10) > growth(11))
  assert.equal(leafAmount('冬','冬',now), 0)
  assert.equal(leafAmount('夏','夏',now), 1)
  assert.ok(ease(0,1,1,32) < 0.2)
  assert.ok(ease(0,1,32,32) > 0.99)
})

test('independent camera ranges, hill exception, hysteresis and gradual frame-rate adaptation', () => {
  const s = distances({ npc: 16, player: 35, name: 3, bubble: 45 })
  assert.equal(s.name, 15)
  assert.equal(s.bubble, 45)
  assert.equal(viewDistance(s, {}, {}, 1), 16)
  assert.equal(viewDistance(s, { remote: true }, {}, 1), 35)
  for (const remote of [true,false])
    assert.equal(viewDistance(s, { room: 'club', remote }, { room: 'hill' }, 1), 54)
  assert.equal(viewDistance({ ...s, hill:false }, { room:'club' }, { room:'hill' }, 1), 16)
  const state = { alpha:0 }
  assert.equal(fadeRange(state, 25.5, 25, 1), 0)
  assert.equal(fadeRange(state, 24, 25, 1), 1)
  assert.equal(fadeRange(state, 25.5, 25, 1), 1)
  assert.ok(fadeRange(state, 27, 25, 0.1) < 1 && state.alpha > 0)
  const view = viewSettings()
  view.settings.auto = true
  for (let i=0; i<42; i++) view.update(0.05)
  assert.ok(view.scale < 1 && view.scale >= 0.95)
  for (let i=0; i<370; i++) view.update(1/60)
  assert.equal(view.scale, 1)
})
