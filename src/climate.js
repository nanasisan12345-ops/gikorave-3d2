import { japanTime } from './daycycle.js'

// The weather is set locally, independent of real-world weather searches.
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
    weather: typeof weather === 'string' && Object.hasOwn(weatherTypes, weather) ? weather : '晴れ',
    season: seasons.includes(season) || season === '暦' ? season : japanCalendar,
    density: [0, 1, 2].includes(density) ? density : 1,
  }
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
