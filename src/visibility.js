import { clubStage } from './town.js'

const key = 'gikorave.visibility.v1'
export const ranges = { npc: 25, player: 25, name: 15, bubble: 25 }
export const labels = {
  npc: 'NPCが見える距離', player: 'プレイヤーが見える距離',
  name: '名前プレートが見える距離', bubble: '吹き出しが見える距離',
}
export function distances(value) {
  const settings = { auto: value?.auto === true, hill: value?.hill !== false }
  for (const [id, standard] of Object.entries(ranges)) {
    const n = value?.[id]
    settings[id] = Number.isInteger(n) && n >= 5 && n <= 70 ? n : standard
  }
  return settings
}

// These are camera distances. The independent WebRTC mix uses the listener's feet.
export function viewDistance(settings, person, player, scale) {
  const normal = (person.remote ? settings.player : settings.npc) * scale
  // The monitors of the keeper's room see visitors from further away.
  if (player.sees && person.remote) return Math.max(normal, player.sees)
  if (settings.hill && player.room === 'hill' && person.room === 'club') return Math.max(normal, 54)
  return normal
}

// On the dance floor the console is the nearest part of the DJ station.
// Only the label uses this distance. Its projection still follows Moco's head.
export function nameDistance(camera, person, player, distance) {
  if (!person.dj || player.room !== 'club') return distance
  return Math.min(distance, Math.hypot(camera.x-clubStage.x, camera.y-clubStage.djHeight, camera.z-clubStage.z))
}

export function fadeRange(state, distance, limit, elapsed) {
  const gap = Math.min(1.5, limit * 0.06)
  state.shown = distance <= limit + (state.shown ? gap : 0)
  const change = Math.max(0, elapsed) * 3.5
  state.alpha = state.shown ? Math.min(1, state.alpha + change) : Math.max(0, state.alpha - change)
  return state.alpha
}

export function viewSettings() {
  let saved
  try { saved = JSON.parse(localStorage.getItem(key)) } catch {}
  const settings = distances(saved)
  let seconds = 0, frames = 0, factor = 1
  const save = () => {
    try { localStorage.setItem(key, JSON.stringify(settings)) } catch {}
    if (!settings.auto) factor = 1
    seconds = frames = 0
  }
  function update(dt) {
    if (!settings.auto || dt > 0.5 || dt <= 0) return
    seconds += dt
    frames++
    if (seconds < 2) return
    const fps = frames / seconds
    factor = Math.max(0.6, Math.min(1, factor + (fps < 26 ? -0.05 : fps > 42 ? 0.025 : 0)))
    frames = seconds = 0
  }
  function mount(panel) {
    const fields = Object.entries(labels).map(([id,text]) =>
      '<label>' + text + '<output for="range-' + id + '"></output></label>' +
      '<input aria-label="' + text + '" id="range-' + id + '" type="range" min="5" max="70" step="1">').join('')
    panel.innerHTML = '<h3>表示距離</h3><small>カメラからの距離です。配信の聞こえる範囲は変わりません。' +
      'スマホなどでは長くすると動作が重くなる場合があります。</small>' + fields +
      '<label>高台からクラブの人を遠くまで表示（54m）<input type="checkbox" id="hillView"></label>' +
      '<label>動作が重いときは距離を自動調整<input type="checkbox" id="autoView"></label>' +
      '<button type="button" id="defaultView">標準に戻す</button>'
    const field = id => panel.querySelector('#' + id)
    for (const [id, standard] of Object.entries(ranges)) {
      const slider = field('range-' + id)
      const out = slider.previousElementSibling.querySelector('output')
      const show = () => {
        const n = settings[id]
        out.textContent = n + 'm　' + (n === standard ? '標準' : n < standard ? '短い' : '長い')
        slider.setAttribute('aria-valuetext', out.textContent)
      }
      slider.value = settings[id]
      slider.oninput = () => { settings[id] = +slider.value; show(); save() }
      show()
    }
    for (const id of ['auto', 'hill']) {
      const box = field(id + 'View')
      box.checked = settings[id]
      box.onchange = () => { settings[id] = box.checked; save() }
    }
    field('defaultView').onclick = () => {
      Object.assign(settings, distances())
      save()
      mount(panel)
    }
  }
  return { settings, get scale() { return factor }, update, mount }
}
