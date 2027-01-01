// Keeps the town light without changing how it looks. Phones have little memory for a page, and a drawing
// that is already on the graphics card does not need its canvas any more.
import * as T from 'three'

// Lets go of the canvas behind a picture once the card has it, and draws it again should anybody ask.
// Whoever takes a fresh context to draw on it keeps the canvas for good: that picture changes now and then.
export function spare(texture, paint) {
  const { source } = texture
  let kept = false, picture = watch(source.data)
  function watch(c) {
    const open = c?.getContext
    if (open) c.getContext = function (...a) {
      kept = true
      c.getContext = open
      return open.apply(c, a)
    }
    return c
  }
  Object.defineProperty(source, 'data', {
    configurable: true, enumerable: true,
    get: () => picture ??= watch(paint()),
    set(v) { picture = v; kept = true },
  })
  texture.onUpdate = () => texture.userData.rest()
  // Reflections are looked up by their picture in every frame, so they stay. Safari only gives the memory
  // back when the canvas has no size left.
  texture.userData.rest = () => { if (!kept && picture && texture.mapping === T.UVMapping) { picture.width = picture.height = 0; picture = null } }
  texture.userData.hold = () => { kept = true; return texture }
  texture.userData.renew = () => { picture = null; texture.needsUpdate = true }
  return texture
}
// For pictures whose painter keeps the context it was given.
export const hold = texture => texture.userData.hold?.() ?? texture
// Has the picture drawn afresh the next time it is seen, for what changes a few times a year.
export const renew = texture => texture.userData.renew()

// The same surface in about half the bytes: a color needs no more than sixteen bits, a direction no more
// than eight, and plain paint has no picture to place. Every corner stays on a four byte step, which the
// graphics of an iPhone would otherwise have to rearrange in a copy of its own.
export function compact(geometry, { plain = false, flat = false } = {}) {
  const { normal, color, uv } = geometry.attributes
  if (plain && uv) geometry.deleteAttribute('uv')
  if (normal && flat) geometry.deleteAttribute('normal')
  else if (normal?.array instanceof Float32Array) geometry.setAttribute('normal', packed(normal, Int8Array, 127))
  if (color?.array instanceof Float32Array && color.itemSize === 3) geometry.setAttribute('color', packed(color, Uint16Array, 65535))
  return geometry
}
function packed(from, Kind, most) {
  const n = from.count, list = new Kind(n * 4), a = from.array, least = Kind === Int8Array ? -1 : 0
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) list[i * 4 + j] = Math.round(Math.min(1, Math.max(least, a[i * 3 + j])) * most)
  return new T.InterleavedBufferAttribute(new T.InterleavedBuffer(list, 4), 3, 0, true)
}

// What a group shows: its shapes, and the pictures on them.
function shown(group) {
  const shapes = new Set(), pictures = new Set()
  group.traverse(o => {
    if (o.geometry) shapes.add(o.geometry)
    for (const m of [o.material].flat()) for (const t of [m?.map, m?.alphaMap]) if (t?.isTexture && !t.isRenderTargetTexture) pictures.add(t)
  })
  return { shapes, pictures }
}
// Drops the drawings nobody has seen yet. They are drawn again when they come into sight.
export const rest = group => { for (const t of shown(group).pictures) t.userData.rest?.() }
// Takes a room off the graphics card after everybody has left it. Nothing is lost: what is seen again goes up
// again, and the town, which comes into sight at the same moment, keeps all it has.
export function putAway(group, town) {
  const room = shown(group), out = shown(town)
  for (const g of room.shapes) if (!out.shapes.has(g)) g.dispose()
  for (const t of room.pictures) if (!out.pictures.has(t)) { t.dispose(); t.userData.rest?.() }
  return new Set([...room.shapes].filter(g => !out.shapes.has(g)))
}

// Sorts pieces by the square of the town they stand in, so that what is behind the camera is not drawn.
// A square with next to nothing in it is not worth a draw call of its own.
const middle = new T.Vector3()
export function squares(list, side, least = 6000) {
  const found = new Map(), rest = []
  for (const g of list) {
    g.computeBoundingBox()
    g.boundingBox.getCenter(middle)
    const key = Math.floor(middle.x / side) + ',' + Math.floor(middle.z / side)
    if (!found.has(key)) found.set(key, [])
    found.get(key).push(g)
  }
  const out = []
  for (const part of found.values()) {
    if (part.reduce((n, g) => n + g.attributes.position.count, 0) < least) rest.push(...part)
    else out.push(part)
  }
  if (rest.length) out.push(rest)
  return out
}
