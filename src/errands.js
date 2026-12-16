export const errands = [
  { from:'あかり', to:'しずく', item:'写真の入った封筒', stamp:'✉ 町の郵便屋さん' },
  { from:'しずく', to:'つき', item:'星座の絵はがき', stamp:'☆ 星を運ぶ人' },
  { from:'なぎ', to:'こはく', item:'桜色の貝がら', stamp:'🐚 潮風の使い' },
]
export const pause = 30 * 60000
export function stampBook(storage, name) {
  const key = 'gikorave.stamps.v1.' + name
  let saved
  try { saved = JSON.parse(storage.getItem(key)) } catch {}
  const done = errands.map((_,i) => Number.isFinite(saved?.done?.[i]) ? saved.done[i] : 0)
  let active = errands[saved?.active] && Number.isInteger(saved.active) ? saved.active : -1
  function save() {
    try { storage.setItem(key,JSON.stringify({ active, done })) } catch {}
  }
  const ready = (q,now) => !done[errands.indexOf(q)] || now - done[errands.indexOf(q)] >= pause
  return {
    get active() { return errands[active] },
    get stamps() { return errands.filter((_,i) => done[i]).map(q => q.stamp) },
    next(who, now = Date.now()) {
      if (active >= 0) return errands[active].to === who ? errands[active] : null
      return errands.find(q => q.from === who && ready(q,now))
    },
    visit(who, now = Date.now()) {
      const q = this.next(who,now)
      if (!q) return
      if (active < 0) active = errands.indexOf(q)
      else {
        done[active] = now
        active = -1
      }
      save()
      return q
    },
    cancel() { active = -1; save() },
  }
}
