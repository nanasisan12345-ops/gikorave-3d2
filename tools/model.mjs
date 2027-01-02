import { readFile, readdir } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// The props use flat colors. Bake the static GLB at build time so offline play
// needs neither a network request nor a second copy of the glTF loader.
export async function loadModel(name) {
  const file = await readFile(new URL('../assets/' + name + '.glb', import.meta.url))
  const { scene } = await new GLTFLoader().parseAsync(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
    '',
  )
  scene.updateMatrixWorld(true)
  const parts = []
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return
    const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
    parts.push({
      color: mesh.material.name.startsWith('glow_') ? '!#' + mesh.material.color.getHexString() : mesh.material.color.getHex(),
      ...(mesh.material.name.startsWith('glass_') ? { opacity: mesh.material.opacity } : {}),
      mm: Array.from(geo.attributes.position.array, (x) => Math.round(x * 1000)),
      indices: Array.from(geo.index.array),
    })
  })
  return parts
}

// Models that keep their smooth normals and the finish of each surface: ten bytes
// for a corner, so the slot cabinet stays small inside the page.
const reefNames = [...['clown', 'chromis', 'fusilier', 'tang', 'idol', 'snapper', 'damsel', 'anthias', 'parrot'].flatMap((n) => ['sea-' + n, 'sea-' + n + '-low']), 'sea-moray', 'sea-turtle', 'sea-manta', ...['head-a', 'head-b', 'staghorn', 'table', 'brain', 'leather', 'fan', 'anemone', 'eel'].flatMap((n) => ['reef-' + n, 'reef-' + n + '-low']), 'reef-clam', 'reef-star', 'reef-urchin']
export const richNames = [...reefNames, 'far-town', ...['house', 'low', 'yard', 'land', 'glass', 'trail', 'bloom', 'bush', 'tuft', 'palm', 'palm2', 'vine', 'vineflower', 'hedge', 'reed'].map((n) => 'hotel-' + n), ...['lobby', 'dining', 'lounge', 'soft', 'drops', 'wings', 'pan', 'glass'].map((n) => 'hotel-in-' + n), ...['202', '202-soft', '202-glass', '202-veil', '204', '204-soft', '204-glass', '204-leaf', '301', '301-soft', '301-glass', '501', '501-soft', '501-glass'].map((n) => 'hotel-stay-' + n), ...['pine', 'pine-low', 'ring', 'ring-low', 'mochi', 'ema'].map((n) => 'ny-' + n), ...['stand', 'balls', 'tripod', 'tube', 'chair', 'table', 'globe'].map((n) => 'star-' + n), ...['room', 'stage', 'rear', 'back', 'seat', 'drape'].map((n) => 'cinema-star-' + n), ...['set', 'door', 'seat', 'sitter', 'head', 'ear', 'body', 'arm', 'leg', 'tail', 'patch', 'eye', 'arc', 'wide', 'brow', 'smile', 'shout', 'grit', 'cap', 'coat', 'sleeve', 'torch', 'hood', 'shirt', 'cuffs', 'box', 'kernel', 'lens', 'phone', 'bang', 'drop', 'bubble', 'roll', 'bean', 'net'].map((n) => 'manner-' + n), ...['orbit-room', 'orbit-stage', 'orbit-rear', 'orbit-back', 'orbit-seat', 'sofa-room', 'sofa-stage', 'sofa-back', 'sofa-long', 'sofa-love', 'sofa-cord', 'sofa-patch', 'sofa-wing', 'sofa-tub', 'sofa-bean', 'sofa-pouf', 'yunagi-room', 'yunagi-stage', 'yunagi-rear', 'yunagi-back', 'yunagi-rod', 'yunagi-fan', 'yunagi-drape', 'yunagi-seat', 'kuroneko-room', 'kuroneko-stage', 'kuroneko-rear', 'kuroneko-back', 'kuroneko-chandelier', 'kuroneko-pendulum', 'kuroneko-drape', 'kuroneko-high', 'kuroneko-round', 'kuroneko-wing'].map((n) => 'cinema-' + n), ...['room', 'doors', 'stand', 'things', 'back', 'leaf1', 'leaf2', 'leaf3', 'leaf4', 'leaf5'].map((n) => 'cinema-lobby-' + n), ...['iwashi', 'aji', 'saba', 'kisu', 'bera', 'kasago', 'mebaru', 'fugu', 'hagi', 'butterfly', 'seahorse', 'karei', 'tako', 'tachi', 'ika', 'kurodai', 'suzuki', 'hirame', 'madai', 'buri', 'kue'].map((n) => 'fish-' + n), ...['white', 'spiral', 'wood', 'scallop', 'green', 'star', 'sakura', 'urchin', 'blue', 'cowrie', 'red', 'float', 'nautilus', 'pearl'].map((n) => 'drift-' + n), 'rod-0', 'rod-1', 'rod-2', 'bobber', ...['bracelet', 'earring', 'frame', 'chime', 'urchin', 'lamp', 'pendant', 'mobile', 'bench'].map((n) => 'craft-' + n), 'piano-hat', 'yaki-skewer', 'yaki-fillet', 'yaki-tako', 'crane-body', 'crane-lamps', 'crane-rail', 'crane-cart', 'crane-hub', 'crane-finger', 'crane-stick', 'crane-press', 'locker-body', ...['white', 'blush', 'rice', 'pup', 'bunny', 'penguin', 'bear', 'frog', 'fox', 'dj', 'star', 'gold'].map((n) => 'plush-' + n), 'poi-one', 'poi-five', 'poi-ten', ...['beer', 'highball', 'sunrise', 'mojito', 'umeshu', 'oldfash', 'mule', 'martini', 'margarita', 'secret', 'sake', 'water', 'highball-trim', 'mule-trim', 'umeshu-trim', 'mojito-trim', 'martini-trim', 'margarita-trim', 'sunrise-trim', 'oldfash-trim', 'secret-trim', 'ice', 'bigice', 'iceball', 'coaster', 'whisky', 'gin', 'rum', 'beerbottle', 'soda', 'juice', 'tokkuri', 'shaker', 'shakercap', 'mixer'].map((n) => 'drink-' + n), 'beat-cabinet', 'beat-dome', 'dj-desk', 'dj-wall', 'dj-player', 'dj-jog', 'dj-mixer', 'dj-knob', 'dj-fader', 'dj-switch', 'dj-dial', 'darts-board', 'darts-cabinet', 'darts-lamp', 'darts-mat', 'darts-orange', 'darts-blue', 'den-hall', 'den-stool', 'corner-room', ...['room', 'lanes', 'fit', 'back', 'pin', 'pinlow', 'rake', 'setter'].map((n) => 'bowl-' + n), 'card-end', 'card-leaf', 'card-chair', 'card-lamp', 'mona-talk', 'mona-wagon', 'neko-table', 'neko-chair', 'neko-lamp', 'neko-tile', 'neko-wand', 'neko-coin1', 'neko-coin5', 'neko-note', 'neko-shelf', 'pusher-body', 'pusher-slide', 'pusher-gate', 'pusher-spout', 'pusher-rail', 'pusher-bell', 'pusher-ring', 'pusher-medal', 'pusher-giant', 'pusher-stool', 'pachi-body', 'pachi-field', 'pachi-lamps', 'pachi-button', 'pachi-handle', 'pachi-wheel', 'pachi-wing', 'pachi-door', 'pachi-body2', 'pachi-body3', 'pachi-field2', 'pachi-field3', 'pachi-lamps2', 'pachi-lamps3', 'pachi-wheel2', 'pachi-wheel3', 'pachi-door2', 'pachi-door3', 'pachi-petal', 'pachi-fall', 'pachi-fall2', 'pachi-fall3', 'pachi-bank', 'pachi-chair', 'pachi-box', 'koban-case', 'koban-tray', 'club-mural', 'club-moon', 'club-fish', 'isle-0', 'isle-1', 'isle-2', 'isle-3', 'isle-cat', 'isle-chest', 'isle-lid', 'isle-gold', 'roulette-table', 'roulette-rotor', 'blackjack-table', 'dealer-calico', 'dealer-tabby', 'slot-body', 'slot-idle', 'slot-lever', 'slot-spin', 'slot-stop', 'slot-medal', 'slot-coin', 'slot-chip', 'bike-frame', 'bike-steer', 'bike-wheel', 'bike-crank', 'bike-pedal', 'bike-stand', 'bike-low', 'bike-rack', 'bike-icon', 'tandem-frame', 'tandem-front', 'tandem-back', 'tandem-low']
export async function loadRich(name) {
  const file = await readFile(new URL('../assets/' + name + '.glb', import.meta.url))
  const { scene } = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '')
  scene.updateMatrixWorld(true)
  const parts = [], finish = []
  let count = 0, corners = 0, reach = 0
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return
    const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld), m = mesh.material
    parts.push(geo)
    finish.push([m.color.getHex(), +m.metalness.toFixed(2), +m.roughness.toFixed(2), m.emissive.getHex() ? (Math.max(m.emissive.r, m.emissive.g, m.emissive.b) / Math.max(m.color.r, m.color.g, m.color.b) * (m.emissiveIntensity ?? 1) > .6 ? 1 : .35) : 0])
    count += geo.attributes.position.count
    corners += geo.index.count
    for (const v of geo.attributes.position.array) reach = Math.max(reach, Math.abs(v))
  })
  // Rooms whose light was measured in Blender (tools/blender/litroom.py) bring it along: three bytes
  // for the lamps and one for the light of the screen.
  const baked = parts.every((g) => g.attributes.color && g.attributes.color_1) && new Uint8Array(count * 4)
  const wide = count > 65535, step = reach / 32767
  const place = new Int16Array(count * 3), normal = new Int8Array(count * 3), kind = new Uint8Array(count), index = new (wide ? Uint32Array : Uint16Array)(corners)
  let v = 0, i = 0
  parts.forEach((geo, k) => {
    const { position, normal: n } = geo.attributes
    for (let j = 0; j < position.count * 3; j++) {
      place[v * 3 + j] = Math.round(position.array[j] / step)
      normal[v * 3 + j] = Math.round(n.array[j] * 127)
    }
    if (baked) {
      const { color: a, color_1: b } = geo.attributes, byte = (x) => Math.round(Math.max(0, Math.min(1, x)) * 255)
      for (let j = 0; j < position.count; j++) baked.set([byte(a.getX(j)), byte(a.getY(j)), byte(a.getZ(j)), byte(b.getX(j))], (v + j) * 4)
    }
    kind.fill(k, v, v + position.count)
    for (const a of geo.index.array) index[i++] = a + v
    v += position.count
  })
  const text = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64')
  return { step, wide, finish, place: text(place), normal: text(normal), kind: text(kind), index: text(index), ...(baked ? { light: text(baked) } : {}) }
}
export const richModels = async () => Object.fromEntries(await Promise.all(richNames.map(async (n) => [n, await loadRich(n)])))
export const symbolSheet = async () => 'data:image/webp;base64,' + (await readFile(new URL('../assets/slot-symbols.webp', import.meta.url))).toString('base64')

// Pictures of the coins and notes, both sides, for the purse and for the paper itself.
export const moneyNames = ['1', '5', '10', '50', '100'].flatMap((n) => [n, n + '-back'])
export const moneyPictures = async () => Object.fromEntries(await Promise.all(moneyNames.map(async (n) => [n, 'data:image/webp;base64,' + (await readFile(new URL('../assets/poi/' + n + '.webp', import.meta.url))).toString('base64')])))

// The paintings of the votive tablet by the number of their animal (0 is 子, 7 is 未), with its letters and seals.
export const emaPictures = async () => Object.fromEntries(await Promise.all((await readdir(new URL('../assets/ema/', import.meta.url))).filter((n) => n.endsWith('.webp'))
  .map(async (n) => [n.slice(0, -5), 'data:image/webp;base64,' + (await readFile(new URL('../assets/ema/' + n, import.meta.url))).toString('base64')])))

// The chart, the scroll and the paintings in the guest rooms of the hotel, one sheet for each room (tools/blender/hotel_rooms_art.html).
export const stayPictures = async () => Object.fromEntries(await Promise.all((await readdir(new URL('../assets/stay/', import.meta.url))).filter((n) => n.endsWith('.webp'))
  .map(async (n) => [n.slice(0, -5), 'data:image/webp;base64,' + (await readFile(new URL('../assets/stay/' + n, import.meta.url))).toString('base64')])))

// The layers of what visitors wear (tools/blender/wear.py): the page puts them together (src/wear-art.js).
export const wearPictures = async () => Object.fromEntries(await Promise.all((await readdir(new URL('../assets/wear/', import.meta.url))).filter((n) => n.endsWith('.webp'))
  .map(async (n) => [n.slice(0, -5), 'data:image/webp;base64,' + (await readFile(new URL('../assets/wear/' + n, import.meta.url))).toString('base64')])))

// Fittings and goods for the rooms rebuilt after the original floor plans.
export async function originModels() {
  const names = (await readdir(new URL('../assets/', import.meta.url)))
    .filter((n) => /^(konbini|gyudon|yojouhan|goods|cellar|monachat|squid|taproom|gikobar|zashiki|hideout|radio|school|irori|enkai|bureau|hacker|loft|karaoke|yane|bank)-[a-z]+\.glb$/.test(n))
    .map((n) => n.slice(0, -4)).sort()
  return Object.fromEntries(await Promise.all(names.map(async (n) => [n, await loadModel(n)])))
}

export async function waterfrontModels() {
  return {
    skyline: await Promise.all(['machiya','mansion','tower'].map(name=>Promise.all([loadModel(name),loadModel(name+'-low')]))),
    hull: await loadModel('launch'), sails: await loadModel('sails'),
    sign: await loadModel('seaside-sign'), grand: await loadModel('grand'),
    ...Object.fromEntries(await Promise.all(['shed-sea','shed-land','haneko-bridge','haneko-boat','mall','mall-table','mall-stool','lookout-passage','lookout-niche']
      .map(async name => [name, await loadModel(name)]))),
  }
}
