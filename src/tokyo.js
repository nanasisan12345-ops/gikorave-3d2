export const tokyo = '東京の天気に合わせる'
export const interval = 15 * 60 * 1000
export const retry = 2 * 60 * 1000

// Units requested from Open-Meteo are mm, cm, m/s, degrees Celsius and metres.
export function reading(current) {
  if (!current) return null
  const { time, weather_code: code, cloud_cover: cover, precipitation, rain, snowfall: snow,
    wind_speed_10m: speed, wind_gusts_10m: gust, temperature_2m: temperature, is_day: day, visibility } = current
  const inRange = (x, max) => Number.isFinite(x) && x >= 0 && x <= max
  if (!Number.isInteger(time) || time <= 0 || !Number.isInteger(code) || !inRange(code, 99) ||
    !inRange(cover, 100) || ![precipitation, rain, snow].every(x => inRange(x, 1000)) ||
    ![speed, gust].every(x => inRange(x, 200)) || !inRange(Math.abs(temperature), 100) ||
    !Number.isFinite(temperature) || ![0, 1].includes(day)) return null
  return { at: time * 1000, code, cover, precipitation, rain, snow, speed, gust, temperature, day,
    visibility: inRange(visibility, 1000000) ? visibility : null }
}

export function validReading(data) {
  if (!data) return false
  const { at, code, cover, precipitation, rain, snow, speed, gust, temperature, day, visibility } = data
  return !!reading({ time: at / 1000, weather_code: code, cloud_cover: cover, precipitation, rain, snowfall: snow,
    wind_speed_10m: speed, wind_gusts_10m: gust, temperature_2m: temperature, is_day: day, visibility }) &&
    Number.isFinite(at) && (visibility === null || Number.isFinite(visibility))
}

const clamp = n => Math.min(1, Math.max(0, n))
export function conditions(data) {
  const { code, cover, precipitation, rain, snow, speed, gust, visibility } = data
  const snowy = snow > 0 || [71,73,75,77,85,86].includes(code)
  const thunder = [95,96,99].includes(code)
  const wet = !snowy && (rain > 0 || precipitation > 0 || (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82) || thunder)
  const fog = code === 45 || code === 48 || (visibility !== null && visibility < 1000)
  const wind = clamp(Math.max(speed / 11, gust / 18))
  const strong = speed >= 9 || gust >= 15
  const cloud = Math.max(cover / 100, wet || snowy ? 0.76 : fog ? 0.62 : code === 3 ? 0.58 : 0)
  const mm = Math.max(rain, precipitation)
  const rainLevel = wet ? clamp(0.22 + Math.sqrt(mm) * 0.35) : 0
  const snowLevel = snowy ? clamp(0.28 + Math.sqrt(snow) * 0.64) : 0
  const mist = visibility === null ? 0 : 0.061 * clamp(1 - visibility / 5500) ** 2
  const haze = Math.max(mist, fog ? 0.046 : 0, cloud * 0.007 + rainLevel * 0.014 + snowLevel * 0.028)
  const weather = snowy ? '雪' : wet ? '雨' : fog ? '霧' : strong ? '強風' : cloud >= 0.58 ? '曇り' : '晴れ'
  const label = thunder ? '雷雨' : wet && mm >= 3 ? '強い雨' : wet && mm < 0.5 ? '小雨' : weather
  return { cloud, haze, wind, rain: rainLevel, snow: snowLevel, weather,
    label: label + (strong && weather !== '強風' ? '・強風' : '') }
}

export function updateTime(at) {
  const d = new Date(at + 9 * 3600000)
  return d.getUTCHours() + '時' + String(d.getUTCMinutes()).padStart(2, '0') + '分'
}
