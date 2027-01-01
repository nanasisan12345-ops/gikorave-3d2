// Metal, lacquer and fur for the game hall. Every model is one mesh: the finish of
// each surface travels with its corners, so a whole cabinet costs one draw call.
import { T, canvas } from './art.js'

const library = typeof embeddedRich === 'undefined' ? null : embeddedRich
const shapes = new Map()
// The lists are views into one file; where a model comes straight from tools/model.mjs, they are text.
const view = (list, Kind) => {
  const b = typeof list === 'string' ? Uint8Array.from(atob(list), c => c.charCodeAt(0)) : list
  return new Kind(b.buffer, b.byteOffset, b.byteLength / Kind.BYTES_PER_ELEMENT)
}

export function richGeometry(name) {
  if (shapes.has(name)) return shapes.get(name)
  const model = library?.[name], geo = model ? new T.BufferGeometry() : new T.BoxGeometry(.1, .1, .1)
  if (model) {
    const place = view(model.place, Int16Array), kind = view(model.kind, Uint8Array), count = kind.length
    const at = new Float32Array(count * 3), color = new Uint16Array(count * 3), finish = new Uint8Array(count * 3)
    for (let i = 0; i < at.length; i++) at[i] = place[i] * model.step
    const paints = model.finish.map(([c]) => new T.Color(c).toArray().map(v => Math.round(v * 65535)))
    for (let i = 0; i < count; i++) {
      const [, metal, rough, glow] = model.finish[kind[i]]
      color.set(paints[kind[i]], i * 3)
      finish.set([metal * 255, rough * 255, glow * 255], i * 3)
    }
    geo.setAttribute('position', new T.BufferAttribute(at, 3))
    geo.setAttribute('normal', new T.BufferAttribute(view(model.normal, Int8Array), 3, true))
    geo.setAttribute('color', new T.BufferAttribute(color, 3, true))
    geo.setAttribute('finish', new T.BufferAttribute(finish, 3, true))
    if (model.light) geo.setAttribute('light', new T.BufferAttribute(view(model.light, Uint8Array), 4, true))
    geo.setIndex(new T.BufferAttribute(view(model.index, model.wide ? Uint32Array : Uint16Array), 1))
  } else for (const n of ['color', 'finish']) geo.setAttribute(n, new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(.5), 3))
  shapes.set(name, geo)
  return geo
}

// A phone does not keep the shapes of a room that nobody is in. They are unpacked again at the next visit.
export function forget(gone) {
  for (const [name, geo] of shapes) if (gone.has(geo)) shapes.delete(name)
}

// Several models in fixed places as one, under a name of its own.
export function richUnion(name, parts) {
  if (shapes.has(name)) return shapes.get(name)
  const from = parts.map(([n]) => richGeometry(n)), corners = from.reduce((n, g) => n + g.attributes.position.count, 0), length = from.reduce((n, g) => n + g.index.count, 0)
  const at = new Float32Array(corners * 3), normal = new Float32Array(corners * 3), color = new Float32Array(corners * 3), finish = new Float32Array(corners * 3), index = new Uint32Array(length), v = new T.Vector3()
  let c = 0, i = 0
  from.forEach((g, k) => {
    const m = parts[k][1], turned = new T.Matrix3().getNormalMatrix(m), a = g.attributes
    for (let j = 0; j < a.position.count; j++) {
      v.fromBufferAttribute(a.position, j).applyMatrix4(m).toArray(at, (c + j) * 3)
      v.fromBufferAttribute(a.normal, j).applyMatrix3(turned).normalize().toArray(normal, (c + j) * 3)
      v.fromBufferAttribute(a.color, j).toArray(color, (c + j) * 3)
      v.fromBufferAttribute(a.finish, j).toArray(finish, (c + j) * 3)
    }
    for (let j = 0; j < g.index.count; j++) index[i++] = g.index.getX(j) + c
    c += a.position.count
  })
  const geo = new T.BufferGeometry()
  for (const [n, list] of [['position', at], ['normal', normal], ['color', color], ['finish', finish]]) geo.setAttribute(n, new T.BufferAttribute(list, 3))
  geo.setIndex(new T.BufferAttribute(index, 1))
  shapes.set(name, geo)
  return geo
}

// What the gold sees: a dim red hall with rows of warm lamps and one cool window.
let hall
export const surroundings = () => {
  if (hall) return hall
  hall = canvas(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    for (const [y, s] of [[0, '#c59a6c'], [.2, '#8e5b3c'], [.4, '#5b2c26'], [.52, '#2a1216'], [.62, '#3a1a18'], [1, '#160a0d']]) g.addColorStop(y, s)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    const lamp = (x, y, a, b, s) => {
      for (const at of [x - w, x, x + w]) {
        const r = c.createRadialGradient(0, 0, 0, 0, 0, 1)
        r.addColorStop(0, s)
        r.addColorStop(.45, s)
        r.addColorStop(1, 'rgba(255,190,120,0)')
        c.save()
        c.translate(at, y)
        c.scale(a, b)
        c.fillStyle = r
        c.fillRect(-1, -1, 2, 2)
        c.restore()
      }
    }
    for (let i = 0; i < 8; i++) lamp(i * 64 + 20, 62 + i % 2 * 16, 24, 15, '#fff3da')
    for (let i = 0; i < 16; i++) lamp(i * 32 + 8, 112, 7, 12, i % 3 ? '#ffd08a' : '#ff9d6a')
    lamp(256, 26, 90, 20, '#fff8ea')
    lamp(400, 92, 30, 40, '#e8f0ff')
    lamp(120, 96, 34, 34, '#ffe6bd')
  }, true)
  hall.mapping = T.EquirectangularReflectionMapping
  return hall
}

export function richMaterial(props) {
  const glow = { value: 1 }
  const m = new T.MeshStandardMaterial({ vertexColors: true, envMap: surroundings(), envMapIntensity: 1.35, metalness: 1, roughness: 1, fog: false, ...props })
  m.onBeforeCompile = shader => {
    shader.uniforms.glowLevel = glow
    shader.vertexShader = 'attribute vec3 finish;varying vec3 vFinish;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish=finish;')
    shader.fragmentShader = 'varying vec3 vFinish;uniform float glowLevel;\n' + shader.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vFinish.y;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vFinish.x;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor*vFinish.z*glowLevel;')
  }
  m.customProgramCacheKey = () => 'rich'
  m.userData.glow = glow
  return m
}
let shared
export const rich = (name, material = shared ??= richMaterial()) => {
  const mesh = new T.Mesh(richGeometry(name), material)
  mesh.name = name
  return mesh
}
