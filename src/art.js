import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export { T }
let seed = 57317
export const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
export const TAU = Math.PI * 2,
  half = Math.PI / 2
export function canvas(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export const flat = (color, props) => new T.MeshBasicMaterial({ color, ...props })
export const lampTex = canvas(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [n, a] of [
    [0, 1],
    [0.12, 0.63],
    [0.38, 0.21],
    [0.7, 0.061],
    [1, 0],
  ])
    g.addColorStop(n, 'rgba(255,255,255,' + a + ')')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
export const shadowMat = flat(0x171124, { map: lampTex, transparent: true, opacity: 0.87, depthWrite: false })
export function tiled(mode, rx, rz) {
  const stone = mode === 'stone',
    sand = mode === 'sand',
    wood = mode === 'wood'
  const texture = canvas(512, 512, (c, w, h) => {
    c.fillStyle = sand ? '#ecd4af' : wood ? '#563a35' : stone ? '#78717a' : '#906351'
    c.fillRect(0, 0, w, h)
    if (!sand) {
      const th = stone ? 64 : 32,
        tw = wood ? 256 : stone ? 128 : 64
      for (let y = 0; y < h; y += th)
        for (let x = -tw + (((y / th) % 2) * tw) / 2; x < w; x += tw) {
          c.fillStyle = wood
            ? 'hsl(' + (19 + rand() * 8) + ',40%,' + (37 + rand() * 11) + '%)'
            : stone
              ? 'hsl(245,6%,' + (55 + rand() * 13) + '%)'
              : 'hsl(' + (12 + rand() * 17) + ',32%,' + (51 + rand() * 14) + '%)'
          c.fillRect(x + 1, y + 1, tw - 2, th - 2)
          c.fillStyle = '#ffffff24'
          c.fillRect(x + 1, y + 1, tw - 2, 1)
          c.fillStyle = '#00000016'
          c.fillRect(x + 1, y + th - 2, tw - 2, 1)
        }
    }
    for (let i = 0; i < 27000; i++) {
      c.fillStyle = rand() > 0.5 ? '#34212212' : '#fffdec1c'
      c.fillRect(rand() * w, rand() * h, rand() * (sand ? 5 : 3), 1 + rand() * 2)
    }
  })
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.repeat.set(rx, rz)
  const surface = new T.MeshLambertMaterial({ map: texture })
  surface.userData.pavement = !sand
  return surface
}
const signs = new Map()
export function label(txt, fg = '#fff4cf', bg = '#292935', size = 70) {
  const key = [txt, fg, bg, size].join('/')
  if (!signs.has(key)) {
    const tex = canvas(
      Math.ceil(
        size * (Array.from(txt).reduce((w, ch) => w + (ch.charCodeAt(0) > 255 ? 1 : 0.61), 0) + 0.62),
      ),
      Math.ceil(size * 1.48),
      (c, w, h) => {
        c.fillStyle = bg
        c.fillRect(0, 0, w, h)
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillStyle = fg
        c.font = '900 ' + size + 'px "Yu Gothic",Meiryo,sans-serif'
        c.fillText(txt, w / 2, h * 0.54, w * 0.93)
      },
    )
    signs.set(
      key,
      flat(0xffffff, { map: tex, transparent: bg === 'transparent', depthWrite: bg !== 'transparent' }),
    )
  }
  return signs.get(key)
}
// Collect static meshes by material. Shared geometry is transformed just once at startup.
const source = new Map()
function primitive(k, create) {
  if (!source.has(k)) source.set(k, create())
  return source.get(k)
}
export class Kit {
  constructor(root) {
    this.root = root
    this.frame = new T.Matrix4()
    this.batches = new Map()
    this.focus = new T.Vector3()
    this.lounging = { value: 0 }
    this.trees = Array.from({ length: 10 }, () => new T.MeshLambertMaterial({ flatShading: true }))
    this.flowers = ['#ffd769', '#ff8792', '#ffb053'].map(
      (color) => new T.MeshLambertMaterial({ color, flatShading: true }),
    )
    this.flag = flat('#ef5742')
    this.wind = { value: 0.12 }
    this.windTime = { value: 0 }
    this.solid = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
    this.unlit = flat(0xffffff, { vertexColors: true })
    this.hot = new Map()
  }
  group(x, y, z, yaw, fn) {
    const save = this.frame
    this.frame = save.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    fn()
    this.frame = save
  }
  add(geometry, mat, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    let g = geometry.index ? geometry.toNonIndexed() : geometry.clone()
    if (mat === this.flag) {
      const pos = g.attributes.position
      g.setAttribute(
        'flutter',
        new T.Float32BufferAttribute(
          Array.from({ length: pos.count }, (_, i) => pos.getX(i) + 0.5),
          1,
        ),
      )
    }
    const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
    m.scale(new T.Vector3(w, h, d)).setPosition(x, y, z)
    g.applyMatrix4(m.premultiply(this.frame))
    if (!mat?.isMaterial) {
      const glow = typeof mat === 'string' && mat[0] === '!'
      const c = new T.Color(glow ? mat.slice(1) : mat),
        a = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < a.length; i += 3) c.toArray(a, i)
      g.setAttribute('color', new T.BufferAttribute(a, 3))
      mat = glow ? this.unlit : this.solid
    }
    if (!this.batches.has(mat)) this.batches.set(mat, [])
    this.batches.get(mat).push(g)
  }
  // Turn the compact, millimetre-scale model into static geometry in this batch.
  model(parts) {
    for (const { color, mm, indices } of parts) {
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
      this.add(geo, color, 0, 0, 0, 1, 1, 1)
      geo.dispose()
    }
  }
  box(x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) {
    this.add(
      primitive('b', () => new T.BoxGeometry()),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      rx,
      ry,
      rz,
    )
  }
  cyl(x, y, z, r, h, c, n = 12, rt = r, rx = 0, rz = 0) {
    const ratio = +(rt / r).toFixed(3)
    this.add(
      primitive('c' + n + ':' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, n)),
      c,
      x,
      y,
      z,
      r,
      h,
      r,
      rx,
      0,
      rz,
    )
  }
  ball(x, y, z, w, h, d, c, detail = 0) {
    this.add(
      primitive('i' + detail, () => new T.IcosahedronGeometry(1, detail)),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
    )
  }
  plane(x, y, z, w, h, mat, ry = 0, rx = 0, rz = 0) {
    this.add(
      primitive('p', () => new T.PlaneGeometry()),
      mat,
      x,
      y,
      z,
      w,
      h,
      1,
      rx,
      ry,
      rz,
    )
  }
  ground(x, y, z, w, d, m, slope = 0) {
    this.plane(x, y, z, w, d, m, 0, -half, slope)
  }
  shade(x, y, z, w, d = w) {
    this.ground(x, y + 0.025, z, w, d, shadowMat)
  }
  light(x, y, z, width, depth, color = 0xffac5e, opacity = 0.68) {
    const key = [color, opacity].join()
    if (!this.hot.has(key))
      this.hot.set(
        key,
        flat(color, {
          map: lampTex,
          transparent: true,
          opacity,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      )
    this.ground(x, y + 0.036, z, width, depth, this.hot.get(key))
  }
  glow(x, y, z, size, color = 0xffad59, opacity = 0.44) {
    const key = 's' + color + ':' + opacity
    if (!this.hot.has(key))
      this.hot.set(
        key,
        new T.SpriteMaterial({
          map: lampTex,
          color,
          opacity,
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      )
    const s = new T.Sprite(this.hot.get(key))
    s.scale.set(size, size, 1)
    s.position.set(x, y, z).applyMatrix4(this.frame)
    this.root.add(s)
  }
  outdoorLights(strength) {
    for (const material of this.hot.values()) {
      material.userData.baseOpacity ??= material.opacity
      material.opacity = material.userData.baseOpacity * strength
    }
  }
  beam(a, b, t, c) {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b),
      v = q.clone().sub(p)
    const e = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()),
      'YXZ',
    )
    this.box(...p.lerp(q, 0.5).toArray(), t, v.length(), t, c, e.y, e.x, e.z)
  }
  finish() {
    for (const [mat, list] of this.batches) {
      // Keep small props from covering the avatar. Soften the cutout edge.
      if (mat !== shadowMat) {
        const sways = this.trees.includes(mat) || mat === this.flag
        const flag = mat === this.flag
        if (sways) mat.customProgramCacheKey = () => (flag ? 'flag' : 'canopy')
        mat.onBeforeCompile = (shader) => {
          if (sways) {
            shader.uniforms.breeze = this.wind
            shader.uniforms.windClock = this.windTime
            shader.vertexShader =
              (flag ? 'attribute float flutter;' : '') +
              'uniform float breeze,windClock;\n' +
              shader.vertexShader.replace(
                '#include <begin_vertex>',
                flag
                  ? '#include <begin_vertex>\ntransformed.x+=flutter*breeze*.16*sin(position.z*6.+windClock*6.);'
                  : '#include <begin_vertex>\ntransformed.x+=breeze*(.18*sin(position.z*.46+windClock*2.1)+.07*sin(position.y*1.4+windClock*3.8));',
              )
          }
          shader.uniforms.hero = { value: this.focus }
          shader.uniforms.lounging = this.lounging
          shader.vertexShader =
            'varying vec3 vObject;\n' +
            shader.vertexShader.replace(
              '#include <project_vertex>',
              '#include <project_vertex>\nvObject=(modelMatrix*vec4(transformed,1.)).xyz;',
            )
          shader.fragmentShader =
            'varying vec3 vObject; uniform vec3 hero; uniform float lounging;\n' +
            shader.fragmentShader.replace(
              '#include <clipping_planes_fragment>',
              `
      #include <clipping_planes_fragment>
      vec3 ray=hero-cameraPosition, pos=vObject-cameraPosition;
      float f=dot(pos,ray)/max(dot(ray,ray),.001);
      if(f<.95&&f>0. && vObject.y>hero.y-.82 && (lounging<.1 || vObject.y>hero.y+.25)){
        vec3 delta=pos-f*ray;
        float gap=length(delta*vec3(1.,.64,1.));
        float cut=mix(1.92,.82,smoothstep(.0,.57,f))*(1.-.46*lounging);
        if(gap<cut*(.85+.15*fract(dot(gl_FragCoord.xy,vec2(.73,.49)))))discard;
      }`,
            )
        }
      }
      const obj = new T.Mesh(mergeGeometries(list), mat)
      obj.receiveShadow = !!mat.isMeshLambertMaterial
      obj.castShadow = mat === this.solid || this.trees.includes(mat)
      this.root.add(obj)
      for (const g of list) g.dispose()
    }
    this.batches.clear()
  }
}
export function worldPlane(root, w, d, mat, x, y, z) {
  const o = new T.Mesh(new T.PlaneGeometry(w, d), mat)
  o.rotation.x = -half
  o.position.set(x, y, z)
  o.receiveShadow = true
  root.add(o)
  return o
}
