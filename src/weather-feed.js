import { tokyo, retry, conditions, validReading, updateTime, interval } from './tokyo.js'

const url = 'https://gikorave-multiplayer.dropvault.workers.dev/weather'
const key = 'gikorave.tokyo.v1'
const $ = id => document.getElementById(id)
export function weatherFeed(climate) {
  let last, timer, loading = false, next = 0, failed = false, failures = 0
  function accept(entry) {
    if (!validReading(entry?.data) || !Number.isFinite(entry.updated) ||
        entry.updated < last?.updated || entry.data.at < last?.data.at) return false
    last = entry
    climate.observe(conditions(entry.data), entry.rainbowUntil)
    return true
  }
  try { accept(JSON.parse(localStorage.getItem(key))) } catch {}
  function render() {
    const summary = $('weatherNow')
    if (!summary) return
    const auto = climate.settings.weather === tokyo
    const notice = failed ? (last ? '前回の天気を表示中' : '取得できません') : '取得中…'
    const info = last && conditions(last.data)
    const given = auto && climate.forced
    const line = given ? '街の天気：' + given + '（管理人が変えています）' : !auto ? climate.weather + '　手動（自分の画面だけ）' :
      '東京の天気：' + (last ? info.label + ' ' + Math.round(last.data.temperature) + '℃（' +
        updateTime(last.updated) + '更新）' + (failed ? '・前回値' : '') : notice)
    summary.textContent = line
    summary.title = last ? '東京のデータ時刻 ' + new Date(last.data.at).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }) : notice
    const detail = $('weatherDetail')
    if (detail) {
      const data = last?.data
      detail.textContent = !auto || given ? '' :
        (data ? (data.day ? '昼間' : '夜間') + '　雲量 ' + data.cover + '%　風速 ' + data.speed.toFixed(1) +
          'm/s　突風 ' + data.gust.toFixed(1) + 'm/s' + (data.visibility == null ? '' : '　視程 ' +
          (data.visibility / 1000).toFixed(1) + 'km') : '') +
        (failed ? '　' + notice + '。自動で再試行します。' : !data ? notice : '') +
        (failures >= 2 ? '下の選択で手動に切り替えられます。' : '')
    }
  }
  async function refresh() {
    if (loading || document.hidden || climate.settings.weather !== tokyo) return
    clearTimeout(timer)
    if (Date.now() >= next) {
      loading = true
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(10000), credentials: 'omit' })
        if (!response.ok) throw Error()
        const entry = await response.json()
        if (!accept(entry)) throw Error()
        try { localStorage.setItem(key, JSON.stringify(entry)) } catch {}
        failed = !!entry.stale
        next = Math.min(Date.now() + interval, entry.next)
        if (!Number.isFinite(next) || next <= Date.now()) next = Date.now() + retry
      } catch {
        failed = true
        next = Date.now() + retry
      } finally {
        failures = failed ? failures + 1 : 0
        loading = false
        render()
      }
    }
    timer = setTimeout(refresh, Math.max(1000, next - Date.now() + 800))
  }
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('online', () => { if (failed) next = 0; refresh() })
  render()
  refresh()
  return { render, changed() { render(); refresh() } }
}
