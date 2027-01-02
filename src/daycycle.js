export const periods = ['夜', '夕方', '昼', '早朝']
export const clockModes = ['japan', 'manual', 'auto', 'local']
const phaseLength = 5 * 60 * 1000

// JST is UTC+9 year-round. Read the shifted instant in UTC so the viewer's
// timezone and daylight-saving transitions cannot affect the town.
export function japanTime(now) {
  const d = new Date(now + 9 * 3600000)
  const hour = d.getUTCHours()
  const minute = hour * 60 + d.getUTCMinutes()
  return { month: d.getUTCMonth() + 1, hour, minute, second: minute * 60 + d.getUTCSeconds() }
}

export function localPeriod(hour) {
  if (hour < 5 || hour >= 19) return 0
  if (hour < 8) return 3
  return hour < 16 ? 2 : 1
}

// The original time button steps backwards. Automatic playback runs in
// chronological order and starts from the period currently on screen.
export class DayCycle {
  constructor(mode, now) {
    this.anchor = 0
    // Set by the keeper for everybody who goes by the time of Japan.
    this.forced = null
    this.started = now
    this.mode = clockModes.includes(mode) ? mode : 'japan'
  }
  period(now) {
    if (this.mode === 'japan') return this.forced ?? localPeriod(japanTime(now).hour)
    if (this.mode === 'local') return localPeriod(new Date(now).getHours())
    if (this.mode === 'manual') return this.anchor
    const steps = Math.floor(Math.max(0, now - this.started) / phaseLength)
    return (this.anchor + 4 - (steps % 4)) % 4
  }
  select(mode, now) {
    this.anchor = this.period(now)
    this.started = now
    this.mode = mode
  }
  manualStep(now) {
    this.select('manual', now)
    this.anchor = (this.anchor + 1) % 4
  }
}
export function strikes(previous, minute) {
  if (previous == null || minute !== (previous + 1) % 1440) return false
  return minute % 15 === 0
}
