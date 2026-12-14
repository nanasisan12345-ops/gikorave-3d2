export const periods = ['夜', '夕方', '昼', '早朝']
export const clockModes = ['manual', 'auto', 'local']
const phaseLength = 5 * 60 * 1000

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
    this.started = now
    this.mode = clockModes.includes(mode) ? mode : 'manual'
  }
  period(now) {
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
