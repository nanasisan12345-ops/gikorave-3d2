import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { compact, spare, squares } from './lean.js'
export { T }
let seed = 57317
export const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
export const TAU = Math.PI * 2,
  half = Math.PI / 2
// "middle" sits at a different height in every typeface, so a sign centred on
// Windows rides up on an iPhone. Measure the glyphs and centre what is drawn.
const probe = document.createElement('canvas').getContext('2d'), offsets = new Map()
export function inkOffset(font, text) {
  const ref = /[\u2e80-\u9fff\uff00-\uffef]/.test(text) ? '国' : 'H', key = font.replace(/[\d.]+px/, '100px')
  if (!offsets.has(key + ref)) {
    probe.font = key
    probe.textBaseline = 'middle'
    const m = probe.measureText(ref)
    offsets.set(key + ref, (m?.actualBoundingBoxAscent - m?.actualBoundingBoxDescent) / 200 || 0)
  }
  return offsets.get(key + ref) * parseFloat(/([\d.]+)px/.exec(font)?.[1] ?? 0)
}
function centred(c) {
  for (const name of ['fillText', 'strokeText']) {
    if (!c[name]) continue
    const draw = c[name].bind(c)
    c[name] = (text, x, y, ...max) => draw(text, x, c.textBaseline === 'middle' ? y + inkOffset(c.font, String(text)) : y, ...max)
  }
  return c
}
// With `later` nothing is drawn before the picture comes into sight. Only for drawings that always come
// out the same: no shared random numbers, nothing that changes in the meantime.
export function canvas(w, h, draw, raw = false, later = false) {
  const paint = () => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const context = c.getContext('2d')
    draw(raw ? context : centred(context), w, h)
    return c
  }
  const t = new T.CanvasTexture(later ? null : paint())
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return spare(t, paint)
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
          if(!wood){
            const n=Math.sin(x*41.5+y*19.64)
            c.fillStyle=n>0?'#ffe9c21b':'#47374017'
            c.fillRect(x+2,y+2,tw-4,th-4)
            if(n>.66){
              c.fillStyle='#51312739'
              c.fillRect(x+tw-7,y+th-4,5,2)
            }
            for(let i=0;i<12;i++){
              c.fillStyle=i%2?'#fffadc1e':'#38272918'
              c.fillRect(x+3+Math.abs(Math.cos(i*4+n))*(tw-9),y+3+Math.abs(Math.sin(i*8-n))*(th-7),3,1)
            }
          }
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
// The plate takes the shape of the board it is fixed to, so letters keep their
// own proportions. Pass false to leave a sign exactly as it was drawn.
export function label(txt, fg = '#fff4cf', bg = '#292935', size = 70, ratio) {
  const key = [txt, fg, bg, size, ratio].join('/')
  if (!signs.has(key)) {
    const across = Math.ceil(
        size * (Array.from(txt).reduce((w, ch) => w + (ch.charCodeAt(0) > 255 ? 1 : 0.61), 0) + 0.62),
      ), high = Math.ceil(size * 1.48), own = across / high
    const tex = canvas(
      ratio > own ? Math.round(high * ratio) : across,
      ratio && ratio < own ? Math.round(across / ratio) : high,
      (c, w, h) => {
        c.fillStyle = bg
        c.fillRect(0, 0, w, h)
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillStyle = fg
        c.font = '900 ' + size + 'px "Yu Gothic",Meiryo,sans-serif'
        c.fillText(txt, w / 2, h * (ratio === false ? 0.54 : 0.5), w * 0.93)
      },
      ratio === false,
      true,
    )
    const material = flat(0xffffff, { fog:false, map: tex, transparent: bg === 'transparent', depthWrite: bg !== 'transparent' })
    if (ratio !== false) material.userData.fit = (r) => {
      const next = Math.round(r * 20) / 20
      return Math.abs(next / (ratio ?? own) - 1) < 0.06 ? material : label(txt, fg, bg, size, next)
    }
    signs.set(key, material)
  }
  return signs.get(key)
}
// Collect static meshes by material. Shared geometry is transformed just once at startup.
const source = new Map()
function primitive(k, create) {
  if (!source.has(k)) source.set(k, create())
  return source.get(k)
}
// A short, dithered cutaway keeps the shared static batches and their depth
// ordering intact. Farther than an arm's length this compiles down to a branch.
// Not for whoever looks with their own eyes: a wall at arm's length is a wall (first-person.js).
export const cutNear = { value: 1 }
export function nearCutaway(material) {
  const prepare=material.onBeforeCompile.bind(material)
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'-close'
  material.onBeforeCompile=(shader,renderer)=>{
    prepare(shader,renderer)
    shader.uniforms.cutNear=cutNear
    shader.fragmentShader='uniform float cutNear;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      if(cutNear>.5 && !isOrthographic && gl_FragCoord.w>.63){
        float coverage=smoothstep(.57,1.58,1./gl_FragCoord.w);
        if(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>coverage) discard;
      }`)
  }
}

// Where light falls on the ground, for the map of the town after dark (night-light.js).
// The small glowing bulbs on strings, rims and rails get a soft halo there as well.
// Street lamps and lit panes glow further than by day.
export const pools = [], bulbs = [], glows = []
export class Kit {
  constructor(root) {
    this.root = root
    this.signs=[]
    this.frame = new T.Matrix4()
    this.batches = new Map()
    this.trees = Array.from({ length: 10 }, () => new T.MeshLambertMaterial({ flatShading: true }))
    this.needles = ['#20594f', '#397459', '#58934f'].map(color => new T.MeshLambertMaterial({ color, flatShading: true }))
    this.bark = new T.MeshLambertMaterial({ color: '#663d33', flatShading: true })
    this.leafAmount = { value: 1 }
    this.canopies = []
    this.snow = { value: 0 }
    this.lanterns = flat(0xffffff, { vertexColors: true })
    this.flowers = ['#ffd769', '#ff8792', '#ffb053'].map(
      (color) => new T.MeshLambertMaterial({ color, flatShading: true }),
    )
    this.flag = flat('#ef5742')
    this.wind = { value: 0.12 }
    this.windTime = { value: 0 }
    this.solid = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
    this.unlit = flat(0xffffff, { vertexColors: true })
    this.hot = new Map()
    for (const m of [this.solid, this.unlit, this.lanterns]) m.userData.plain = true
    nearCutaway(this.solid)
    nearCutaway(this.unlit)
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
    if (this.trees.includes(mat)) {
      const [cx, cy, cz] = new T.Vector3().setFromMatrixPosition(m).toArray()
      const pivot = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)
      const order = Math.abs(Math.sin(cx * 17.3 + cy * 7 + cz * 13))
      for (let i = 0; i < pivot.count; i++) pivot.setXYZW(i, cx, cy, cz, order)
      g.setAttribute('pivot', pivot)
    }
    if (!mat?.isMaterial) {
      const glow = typeof mat === 'string' && mat[0] === '!'
      const c = new T.Color(glow ? mat.slice(1) : mat),
        a = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < a.length; i += 3) c.toArray(a, i)
      g.setAttribute('color', new T.BufferAttribute(a, 3))
      mat = glow ? this.unlit : this.solid
      if (this.lanternHook) {
        mat = this.lanterns
        const pos = g.attributes.position
        const swing = new T.BufferAttribute(new Float32Array(pos.count), 1)
        for (let i = 0; i < pos.count; i++) swing.setX(i, this.lanternHook - pos.getY(i))
        g.setAttribute('swing', swing)
      }
    }
    if (!this.batches.has(mat)) this.batches.set(mat, [])
    this.batches.get(mat).push(g)
  }
  // Turn the compact, millimetre-scale model into static geometry in this batch.
  model(parts) {
    for (const { color, mm, indices, opacity } of parts) {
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
      const paint = opacity == null ? color : flat(color, { transparent: true, opacity, depthWrite: false, side: T.DoubleSide })
      if (opacity != null) nearCutaway(paint)
      this.add(geo, paint, 0, 0, 0, 1, 1, 1)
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
    if (c?.[0] === '!' && w > .035 && w < .17) bulbs.push({ root: this.root, at: new T.Vector3(x, y, z).applyMatrix4(this.frame), size: w, color: c.slice(1) })
    else if (c?.[0] === '!' && Math.min(Math.max(w, d), h) >= .17 && Math.max(w, h, d) < 2.4) glows.push({ root: this.root, at: new T.Vector3(x, y, z).applyMatrix4(this.frame), size: Math.min(3.4, 1.5 + Math.max(w, h, d)), color: c.slice(1), opacity: .10 })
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
  protect(x,y,z,w,h,yaw=0) {
    const local=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z).premultiply(this.frame)
    this.signs.push({parent:this.root,center:new T.Vector3().setFromMatrixPosition(local),
      normal:new T.Vector3(0,0,1).transformDirection(local),
      corners:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>new T.Vector3(a*w/2,b*h/2,0).applyMatrix4(local))})
  }
  plane(x, y, z, w, h, mat, ry = 0, rx = 0, rz = 0) {
    mat = mat?.userData?.fit?.(w / h) ?? mat
    if(mat?.fog===false && mat.map && !rx && w>1) this.protect(x,y,z,w,h,ry)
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
    pools.push({ root: this.root, at: new T.Vector3(x, y, z).applyMatrix4(this.frame), w: width, d: depth, color, opacity })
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
    glows.push({ root: this.root, at: s.position.clone(), size, color, opacity })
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
  // With a length, every material is cut into squares of the town of that size. What is seen through,
  // like glass and the glow of the lamps, stays in one piece: its order matters.
  finish(side = 0) {
    for (const [mat, all] of this.batches) for (const list of side && !mat.transparent ? squares(all, side) : [all]) {
      const plain = !!mat.userData.plain
      const obj = new T.Mesh(compact(mergeGeometries(list), { plain, flat: plain && !!mat.isMeshBasicMaterial }), mat)
      if (side) obj.matrixAutoUpdate = false
      const deciduous = this.trees.includes(mat)
      const evergreen = this.needles.includes(mat)
      const frost = deciduous || evergreen || mat === this.bark
      const flag = mat === this.flag, lantern = mat === this.lanterns
      if (flag || lantern || frost) {
        const key = flag ? 'flag' : lantern ? 'lantern' : deciduous ? 'canopy' : evergreen ? 'needle' : 'bark'
        const deform = (shader) => {
          Object.assign(shader.uniforms, { breeze: this.wind, windClock: this.windTime, leafAmount: this.leafAmount })
          const head = flag ? 'attribute float flutter;' : lantern ? 'attribute float swing;' :
            deciduous ? 'attribute vec4 pivot;' : ''
          const motion = flag ? 'transformed.x+=flutter*breeze*.16*sin(position.z*6.+windClock*6.);' :
            lantern ? 'transformed.x+=swing*breeze*.24*sin(position.z*.4+position.x*.4+windClock*3.);' :
            mat === this.bark ? '' : `
              ${deciduous ? 'transformed=mix(pivot.xyz,position,smoothstep(pivot.w*.52,1.,leafAmount));' : ''}
              transformed.x+=breeze*(.18*sin(transformed.z*.46+windClock*2.1)+.07*sin(transformed.y*1.4+windClock*3.8));`
          shader.vertexShader = head + 'uniform float breeze,windClock,leafAmount;\n' +
            shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + motion)
        }
        mat.customProgramCacheKey = () => key
        mat.onBeforeCompile = shader => {
          deform(shader)
          if (!frost) return
          shader.uniforms.snowCover = this.snow
          shader.vertexShader = 'varying float topFace;\n' + shader.vertexShader.replace(
            '#include <begin_vertex>', '#include <begin_vertex>\ntopFace=normal.y;')
          shader.fragmentShader = 'varying float topFace;uniform float snowCover;\n' +
            shader.fragmentShader.replace('#include <color_fragment>',
              '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.92,1.),snowCover*smoothstep(.18,.78,topFace));')
        }
        if (deciduous) {
          obj.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
          obj.customDepthMaterial.onBeforeCompile = deform
          obj.customDepthMaterial.customProgramCacheKey = () => 'canopyDepth'
          this.canopies.push(obj)
        }
      }
      obj.receiveShadow = !!mat.isMeshLambertMaterial
      obj.castShadow = mat === this.solid || frost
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
