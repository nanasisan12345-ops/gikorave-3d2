// How drink goes to the head and wears off again. Rules only: nothing here draws.
// One glass counts its strength, 1 to 3, a third with every sip. It is felt a little later
// and wears off by itself; water helps.
export const most = 9
export const stages = [{ from: 0, name: 'しらふ' }, { from: .8, name: 'ほろ酔い' }, { from: 3, name: '酔っている' }, { from: 5.8, name: '飲みすぎ' }]
export const perUnit = 45 // seconds for one unit to wear off
export const waterSip = .7
const { sin, min, max } = Math
const clamp = v => min(1, max(0, v))

export const stageOf = level => stages.findLastIndex(s => level >= s.from)
export function drunkenness() {
  let level = 0, coming = 0
  return {
    get level() { return level },
    get stage() { return stageOf(level) },
    // What the barman counts: also the sips that are not felt yet.
    get total() { return level + coming },
    // Enough: the barman offers water instead.
    get enough() { return stageOf(level + coming) === 3 },
    sip(strength) { coming = min(most - level, coming + strength / 3) },
    water() {
      const early = min(coming, waterSip)
      coming -= early
      level = max(0, level - (waterSip - early))
    },
    tick(dt) {
      const rise = min(coming, dt * .4)
      coming -= rise
      level = max(0, min(most, level + rise) - (rise ? 0 : dt / perUnit))
    },
    left: () => Math.ceil((level + coming) * perUnit),
    clear() { level = coming = 0 },
  }
}

// From the second stage on the world moves. 0 at the end of the first, 1 when far gone.
export const dizzy = level => clamp((level - 2.2) / 5)
// Slow and never large: a few degrees at the very most.
export function sway(time, level) {
  const k = dizzy(level)
  return {
    roll: k * (.060 * sin(time * .83) + .022 * sin(time * 1.37 + 1)),
    yaw: k * (.042 * sin(time * .61 + 2) + .012 * sin(time * 1.9)),
    pitch: k * .018 * sin(time * 1.04 + .6),
    side: k * .11 * sin(time * .71 + 1.1),
  }
}
// The feet do not go quite where they are told: an angle and a pace.
export function stagger(time, level) {
  const k = dizzy(level)
  return { turn: k * (.50 * sin(time * 1.15) + .24 * sin(time * 2.4 + 1)), pace: 1 - k * (.22 - .14 * sin(time * 1.7)) }
}
// A hiccup now and then; the same for everybody who looks. 0 to 1 while it lasts.
export const hicLasts = .55
export function hiccup(time, phase, stage) {
  if (!(stage >= 2)) return 0
  const every = stage === 3 ? 5.3 : 9.1, age = (time + phase * 1.7) % every
  return age < hicLasts ? sin(Math.PI * age / hicLasts) : 0
}
// Heavy eyelids of the last stage: 0 open, 1 shut.
export function eyelids(time, level) {
  const k = clamp((level - 5.4) / 1.6), age = time % 11
  return k * (age < 3.4 ? .62 * sin(Math.PI * age / 3.4) ** 2 : .05)
}
