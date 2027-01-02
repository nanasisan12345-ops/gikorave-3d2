// The nickname of the last visit, written down on this device only, so that it need not be typed again.
// Whoever shares the device can turn that off; then what was written is gone at once.
const key = 'gikorave.name.v1', most = 12
export const clean = v => typeof v === 'string' ? Array.from(v.trim()).slice(0, most).join('').trim() : ''

export function keptName(storage) {
  let on = true, name = ''
  try { const v = JSON.parse(storage.getItem(key)); on = v?.on !== false; name = on ? clean(v?.name) : '' } catch {}
  const write = () => { try { on && !name ? storage.removeItem(key) : storage.setItem(key, JSON.stringify(on ? { name } : { on })) } catch {} }
  return {
    get on() { return on },
    get name() { return name },
    // Entering without a name leaves none behind.
    entered(v) { if (on) { name = clean(v); write() } },
    choose(v) { on = !!v; name = ''; write() },
  }
}
