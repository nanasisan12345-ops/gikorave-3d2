import { interval, retry, reading, conditions } from '../src/tokyo.js'

const fields = 'weather_code,cloud_cover,precipitation,rain,snowfall,wind_speed_10m,wind_gusts_10m,temperature_2m,is_day,visibility'
const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=35.6812&longitude=139.7671&current=' +
  fields + '&wind_speed_unit=ms&timezone=Asia%2FTokyo&timeformat=unixtime'

// A dedicated object, independent of the chat sockets. Only a request for
// an expired entry contacts the provider, even after hibernation.
export class TokyoCache {
  constructor(storage, request = fetch) {
    this.storage = storage
    this.request = (...args) => request(...args)
  }
  get(now = Date.now()) {
    if (!this.pending) this.pending = this.refresh(now).finally(() => { this.pending = null })
    return this.pending
  }
  async refresh(now) {
    const last = this.last ?? await this.storage.get('tokyo')
    if (last?.next > now) return this.last = last
    let entry
    try {
      const response = await this.request(endpoint, { signal: AbortSignal.timeout(6500), redirect: 'manual' })
      if (!response.ok) throw Error()
      const data = reading((await response.json()).current)
      if (!data || now - data.at > 3600000 || data.at - now > interval || data.at < last?.data?.at) throw Error()
      entry = { data, updated: now, next: now + interval, stale: false }
      // Persist the same clearing window for late joiners and refreshes.
      if (data.day && last?.data && now - last.updated < 2 * interval &&
          conditions(last.data).rain > 0 && conditions(data).weather === '晴れ')
        entry.rainbowUntil = now + 8 * 60000
    } catch {
      entry = { data: last?.data ?? null, updated: last?.updated ?? null, next: now + retry, stale: true }
    }
    this.last = entry
    await this.storage.put('tokyo', entry)
    return entry
  }
  async response() {
    const entry = await this.get()
    const seconds = Math.max(0, Math.floor((entry.next - Date.now()) / 1000))
    return Response.json(entry, { headers: {
      'Access-Control-Allow-Origin': 'https://nanasisan12345-ops.github.io',
      'Cache-Control': 'public, max-age=' + seconds,
    } })
  }
}
