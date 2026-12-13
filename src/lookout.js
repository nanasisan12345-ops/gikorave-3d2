import { T, half, TAU, canvas, flat, label, worldPlane } from './art.js'
import { brass, wood, iron } from './props.js'

// Eight metres square. Paint seams and brass inlay on the walkable plane,
// so there are no extra steps, depth conflicts or individual plank meshes.
export function promenade(scene) {
  const map = canvas(1024, 1024, (c, w) => {
    c.fillStyle = '#603e37'
    c.fillRect(0, 0, w, w)
    for (let row = 0; row < 32; row++) {
      for (let i = -1; i < 4; i++) {
        const x = 256 * i + (row % 3) * 87,
          y = row * 32
        c.fillStyle = ['#c58c65', '#d9a27b', '#c79169', '#d39769', '#e2ae81'][(row * 3 + i + 2) % 5]
        c.fillRect(x, y, 254, 30)
        c.fillStyle = '#ffdda477'
        c.fillRect(x, y, 254, 2)
        for (let j = 0; j < 6; j++) {
          c.fillStyle = j % 2 ? '#6f351b20' : '#ffedc22b'
          c.fillRect(
            x + ((row * 73 + i * 19 + j * 37) % 125),
            y + 4 + j * 4,
            51 + ((j * 53 + row * 17) % 75),
            1,
          )
        }
        c.fillStyle = '#603d35'
        for (const dx of [6, 247]) for (const dy of [6, 24]) c.fillRect(x + dx, y + dy, 2, 2)
      }
    }
    c.translate(514, 489)
    const ring = (r, color) => {
      c.fillStyle = color
      c.beginPath()
      c.arc(0, 0, r, 0, TAU)
      c.fill()
    }
    ring(194, '#684737')
    ring(191, '#ffcf76')
    ring(187, '#194857')
    ring(165, '#ffcf76')
    ring(161, '#397579')
    for (let j = 0; j < 64; j++) {
      c.fillStyle = '#ffe4ac'
      c.fillRect(-1, 169, 2, j % 4 === 0 ? 14 : 6)
      c.rotate(TAU / 64)
    }
    for (let j = 0; j < 8; j++) {
      for (const sign of [-1, 1]) {
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(sign * 30, 30)
        c.lineTo(0, j % 2 ? 105 : 157)
        c.fillStyle = sign > 0 ? '#ffeac2' : '#e19c45'
        c.fill()
      }
      c.rotate(TAU / 8)
    }
    ring(23, '#194857')
    ring(16, '#ffc361')
  })
  return worldPlane(scene, 8, 8, new T.MeshLambertMaterial({ map }), 18, 4.5, 3.5)
}

const enamel = '#266064'
function flowerBox(k, x, z, yaw) {
  k.group(x, 4.5, z, yaw, () => {
    k.box(0, 0.46, 0, 1.63, 0.29, 0.36, enamel)
    k.box(0, 0.61, 0, 1.71, 0.054, 0.4, brass)
    for (let i = -4; i <= 4; i++) {
      const u = i * 0.174,
        h = 0.79 + 0.081 * Math.sin(i * 2)
      k.ball(u, 0.7, 0, 0.17, 0.145, 0.19, i % 2 ? '#467558' : '#8db65d')
      k.ball(u, h, 0.057 * Math.cos(i), 0.1, 0.105, 0.104, ['#ff7652', '#ffcf67', '#fff2be'][(i + 4) % 3])
    }
  })
}

function radio(k, g) {
  const dial = flat('#ffc46e')
  const inverse = new T.Matrix4()
  g.block(18.18, 0.56, 0.99, 0.54, 1.4)
  k.group(18.18, 4.5, 0.56, -0.35, () => {
    inverse.copy(k.frame).invert()
    k.shade(0, 0, 0, 1.64)
    k.box(0, 0.46, 0, 0.96, 0.92, 0.52, enamel)
    for (let h of [0.07, 0.92]) k.box(0, h, 0, 1.025, 0.09, 0.58, wood)
    k.plane(0, 0.736, 0.265, 0.84, 0.245, label('高台ラヂヲ', '#ffdf96', '#163944'))
    k.box(0, 1.24, 0, 0.89, 0.52, 0.38, '#af5837')
    k.box(0, 1.24, 0.175, 0.84, 0.46, 0.065, '#ffe3a4')
    k.box(0, 1.24, 0.207, 0.76, 0.4, 0.038, iron)
    k.box(0, 1.3, 0.23, 0.36, 0.112, 0.01, dial)
    for (let i = -4; i <= 4; i++) k.box(i * 0.037, 1.33, 0.239, 0.008, i % 2 ? 0.039 : 0.07, 0.01, wood)
    for (let s of [-1, 1]) {
      k.cyl(s * 0.276, 1.24, 0.238, 0.09, 0.043, brass, 16, 0.09, half)
      k.cyl(s * 0.276, 1.24, 0.26, 0.057, 0.021, enamel, 16, 0.057, half)
      k.box(s * 0.21, 1.56, 0, 0.036, 0.15, 0.046, brass)
    }
    k.box(0, 1.64, 0, 0.45, 0.042, 0.05, iron)
    for (let i = 0; i < 3; i++) k.box(0, 1.115 + 0.032 * i, 0.229, 0.29, 0.012, 0.015, brass)
    k.beam([-0.32, 1.5, 0], [-0.68, 2.11, 0], 0.019, '#fff0c7')
    k.ball(-0.68, 2.11, 0, 0.035, 0.035, 0.035, brass)
  })
  // The visible boxes are batched with the rest of the deck. Pick in cabinet
  // coordinates, including the handle and the station sign, but not the floor.
  const bounds = new T.Box3(new T.Vector3(-0.51, 0.39, -0.3), new T.Vector3(0.51, 1.68, 0.3))
  const localRay = new T.Ray(),
    hit = new T.Vector3()
  return {
    hitDistance(ray) {
      if (!localRay.copy(ray).applyMatrix4(inverse).intersectBox(bounds, hit)) return Infinity
      return hit.distanceTo(localRay.origin)
    },
    light(on) {
      dial.color.set(on ? '#71ffd9' : '#ffc46e')
    },
  }
}

export function lookout(k, g, parts) {
  const viewer = parts.map(({ color, mm, indices }) => {
    const geo = new T.BufferGeometry()
    geo.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        mm.map((v) => v / 1000),
        3,
      ),
    )
    geo.setAttribute('uv', new T.BufferAttribute(new Float32Array((mm.length / 3) * 2), 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return { geo, color }
  })
  for (const z of [1.69, 5.17]) {
    g.block(20.69, z, 0.65, 0.65, 1.68, 4.5)
    k.group(20.69, 4.5, z, z < 3 ? 0.72 : -0.32, () => {
      k.shade(0, 0, 0, 1.8)
      for (const { geo, color } of viewer) k.add(geo, color, 0, 0, 0, 1, 1, 1)
    })
  }
  for (const { geo } of viewer) geo.dispose()
  for (const z of [0.5, 2.5, 4.5, 6.5]) {
    k.box(22, 5.54, z, 0.215, 0.096, 0.215, enamel)
    k.box(22, 5.68, z, 0.144, 0.196, 0.144, '!#ffe9ae')
    k.box(22, 5.79, z, 0.22, 0.058, 0.22, brass)
    k.glow(22, 5.68, z, 1.42, 0xffad59, 0.55)
    k.light(21.78, 4.5, z, 2.24, 1.89, 0xffa742, 0.5)
  }
  for (const z of [-0.54, 7.54]) {
    k.box(18, 5.513, z, 8.1, 0.07, 0.152, wood)
    flowerBox(k, 20, z, 0)
  }
  k.box(22, 5.504, 3.5, 0.134, 0.068, 8, wood)
  for (const z of [0.51, 6.49]) flowerBox(k, 22.16, z, half)
  return radio(k, g)
}
