import { japanTime } from './daycycle.js'
import { tokyo } from './tokyo.js'

// Local previews retain the original six presets.
export const weatherTypes = {
  晴れ: { cloud: 0, haze: 0, wind: 0.12 },
  曇り: { cloud: 0.77, haze: 0.009, wind: 0.27 },
  雨: { cloud: 0.96, haze: 0.022, wind: 0.51 },
  雪: { cloud: 0.79, haze: 0.038, wind: 0.21 },
  霧: { cloud: 0.88, haze: 0.057, wind: 0.035 },
  強風: { cloud: 0.39, haze: 0.006, wind: 1 },
}
export const seasons = ['春', '夏', '秋', '冬']
export function seasonAt(month) {
  return seasons[Math.floor(((month + 9) % 12) / 3)]
}
export const japanCalendar = '日本の暦'
export function currentSeason(choice, now) {
  if (choice === japanCalendar) return seasonAt(japanTime(now).month)
  if (choice === '暦') return seasonAt(new Date(now).getMonth() + 1)
  return choice
}
export function preferences(raw) {
  const { weather, season, density } = raw ?? {}
  return {
    weather: typeof weather === 'string' && Object.hasOwn(weatherTypes, weather) ? weather : tokyo,
    season: seasons.includes(season) || season === '暦' ? season : japanCalendar,
    density: [0, 1, 2].includes(density) ? density : 1,
  }
}
export function leafAmount(season, choice, now) {
  if (season === '冬') return 0
  if (season === '夏') return 1
  const local = choice === '暦'
  if (!local && choice !== japanCalendar) return season === '春' ? 0.93 : 0.87
  const date = new Date(now + (local ? 0 : 9 * 3600000))
  const month = local ? date.getMonth() : date.getUTCMonth()
  const day = local ? date.getDate() : date.getUTCDate()
  if (season === '春') return Math.min(1, 0.42 + (month - 2 + day / 31) * 0.46)
  return Math.max(0.1, 1 - Math.max(0, month - 9 + day / 31) ** 2 * 0.225)
}
export function ease(from, to, seconds, duration) {
  const next = to + (from - to) * Math.exp(-seconds * 5 / duration)
  return Math.abs(next - to) < 0.0001 ? to : next
}
export function particles(weather, season, density) {
  const effect =
    weather === '雨'
      ? 'rain'
      : weather === '雪'
        ? 'snow'
        : weather === '強風' || season === '春' || season === '秋'
          ? 'leaf'
          : 'none'
  const count = { rain: 1800, snow: 1080, leaf: weather === '強風' ? 175 : 43, none: 0 }[effect]
  return { effect, count: Math.round(count * [0, 0.55, 1][density]) }
}
