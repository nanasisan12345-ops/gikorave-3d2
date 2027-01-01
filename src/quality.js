// How finely the town is drawn, for the device it runs on. The first one is how the town is meant to look.
const key = 'gikorave.quality.v1'
// `ratio` is the most picture dots for a dot of the page, `shadow` the side of the map for the shadow of the sun.
export const levels = {
  fine: { name: 'きれい', ratio: 1.55, shadow: 3072 },
  plain: { name: 'ふつう', ratio: 1.15, shadow: 2048 },
  light: { name: '軽い', ratio: .87, shadow: 0 },
}
const slow = 24, patience = 12
export function pictureQuality(apply, suggest = () => {}) {
  let saved
  try { saved = localStorage.getItem(key) } catch {}
  let level = Object.hasOwn(levels, saved) ? saved : 'fine', seconds = 0, frames = 0, long = 0, said = saved != null
  return {
    get level() { return level },
    get ratio() { return levels[level].ratio },
    get shadow() { return levels[level].shadow },
    choose(next) {
      if (!Object.hasOwn(levels, next)) return
      level = next
      said = true
      try { localStorage.setItem(key, next) } catch {}
      apply()
    },
    // Tells once where the setting is, when the town has been slow for a while. Nothing changes by itself.
    watch(dt) {
      if (said || !(dt > 0) || dt > .5) return
      seconds += dt
      frames++
      if (seconds < 2) return
      long = frames / seconds < slow ? long + seconds : 0
      seconds = frames = 0
      if (long < patience) return
      said = true
      suggest()
    },
    html: () => '<label>画質<select id="picture">' + Object.entries(levels).map(([id, l]) => `<option value="${id}"${id === level ? ' selected' : ''}>${l.name}</option>`).join('') +
      '</select></label><small>動きが重いときは「ふつう」か「軽い」にしてください。「軽い」では太陽と月の影を描きません。</small>',
  }
}
