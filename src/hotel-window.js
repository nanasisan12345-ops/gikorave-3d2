// What is seen through the windows of the hotel: the town itself, drawn from three places just outside the
// glass, or from the terrace of a guest room, and kept as pictures. They are drawn when somebody comes in and again when the light of the town
// has changed, one side at a time; in between a window costs no more than a painting.
import { T } from './art.js'
import { ell, lobby, row } from './hotel-ground-plan.js'

const { PI, cos, sin } = Math
// Sides in the frame of the house: +v (the sea), +u (along the rooms), -u, -v.
const ways = [[0, 1], [1, 0], [-1, 0], [0, -1]]
const east = ell(.8, -1.5)
// u, v, the height of the eye, how near the picture begins, the sides that are needed.
export const views = [
  { u: 0, v: 0, y: 1.75, near: 6.35, sides: [0, 1, 2, 3] },
  { u: 14.4, v: 5.5, y: 1.7, near: .3, sides: [0, 1, 2] },
  { u: east[0], v: east[1], y: 1.7, near: .3, sides: [0, 1, 3] },
]
export const jobs = views.flatMap((v, k) => v.sides.map((side, n) => ({ k, side, n })))
const columns = 4, tall = .75, ground = -.28, high = 1.5
// A guest room is seen out of from one place at the edge of its terrace. It takes the part of the second view.
export const roomView = ({ house, eye: [x, y] }) => ({ u: house.u + x, v: house.v + y, y: house.up + high, near: .3, sides: [0, 1, 2] })

const share = { atlas: { value: null }, ready: { value: new T.Vector3() }, sky: { value: new T.Color('#9db9d8') }, earth: { value: new T.Color('#6d6658') },
  spots: { value: [0, 1, 2].map(() => new T.Vector3()) }, first: { value: 0 }, rows: { value: 3 }, columns: { value: columns }, ground: { value: ground } }
const spotsOf = () => views.forEach((v, k) => share.spots.value[k].set(v.u, v.y, -v.v))
spotsOf()
export const material = new T.ShaderMaterial({
  uniforms: { ...share, shift: { value: new T.Vector3() }, frame: { value: new T.Vector4() }, bend: { value: new T.Vector3() } }, side: T.BackSide, fog: false, // seen from inside only
  vertexShader: 'attribute vec3 from;varying vec3 vFrom,vAt;void main(){vFrom=from;vAt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D atlas;uniform vec3 ready,sky,earth,shift,spots[3];uniform float first,rows,columns,ground;uniform vec4 frame;uniform vec3 bend;varying vec3 vFrom,vAt;
  vec3 look(vec3 eye,vec3 dir,int k){
    vec3 c=k==0?spots[0]:k==1?spots[1]:spots[2];
    vec3 o=eye-c;float b=dot(o,dir),t=-b+sqrt(max(0.,b*b-dot(o,o)+2500.));
    if(dir.y<-.001)t=min(t,(ground-eye.y)/dir.y);
    vec3 d=o+dir*t;float far=length(d.xz),least=k==0?9.:2.3;if(far<least)d.xz*=least/max(far,.01);
    // A side nobody drew: the nearest one that there is.
    if(k==1&&d.z>abs(d.x))d.z=abs(d.x)*.999;
    if(k==2&&-d.x>abs(d.z))d.x=-abs(d.z)*.999;
    float side,a,w;
    if(abs(d.z)>=abs(d.x)){w=abs(d.z);side=d.z<0.?0.:k==0?3.:2.;a=d.z<0.?d.x:-d.x;}
    else{w=abs(d.x);side=d.x>0.?1.:2.;a=d.x>0.?d.z:-d.z;}
    vec2 q=clamp(vec2(a,d.y/${tall})/w*.5+.5,vec2(.002),vec2(.998));
    return texture2D(atlas,vec2((side+q.x)/columns,(float(k)-first+q.y)/rows)).rgb;
  }
  // Whoever looks into a guest room over its wall sees the town only through the window on the other side.
  // frame: left, right, where the glass is, how high; bend: the half axes of the room that follows the sea.
  bool hidden(vec3 eye,vec3 dir){
    float t;
    if(bend.z>.5){vec2 o=vec2(eye.x,-eye.z)/bend.xy,d=vec2(dir.x,-dir.z)/bend.xy;float a=dot(d,d),b=dot(o,d),h=b*b-a*(dot(o,o)-1.);if(h<0.)return true;t=(-b+sqrt(h))/a;if(-(eye+dir*t).z<0.&&dir.x>.001)t=(bend.x-eye.x)/dir.x;}
    else{if(-dir.z<.001)return true;t=(frame.z+eye.z)/-dir.z;}
    vec3 p=eye+dir*t;
    return t<0.||p.x<frame.x||p.x>frame.y+.01||p.y<0.||p.y>frame.w||bend.z>.5&&-p.z<-1.6;
  }
  void main(){
    vec3 eye=cameraPosition-shift,dir=normalize(vAt-eye),plain=mix(earth,sky,smoothstep(-.03,.05,dir.y)),col=vec3(0.);
    if(vFrom.x>.002)col+=vFrom.x*mix(plain,look(eye,dir,0),ready.x);
    if(vFrom.y>.002)col+=vFrom.y*mix(plain,look(eye,dir,1),ready.y);
    if(vFrom.z>.002)col+=vFrom.z*mix(plain,look(eye,dir,2),ready.z);
    if(frame.w>.01&&hidden(eye,dir))col=vec3(.055,.045,.042);
    gl_FragColor=vec4(col,1.);
  }`,
})

// Sheets that stand a little outside the glass, as one piece.
export function sheets() {
  const at = [], from = [], index = []
  const strip = (line, y0, y1, share, turned) => line.forEach(([u, v], i) => {
    const n = at.length / 3, f = share(u, v)
    at.push(u, y0, -v, u, y1, -v); from.push(...f, ...f)
    if (i) index.push(...turned ? [n - 2, n - 1, n, n - 1, n + 1, n] : [n - 2, n, n - 1, n - 1, n, n + 1])
  })
  const a = lobby.open[1] - .1, b = lobby.open[0] + 2 * PI + .05
  strip(Array.from({ length: 49 }, (_, i) => { const t = a + (b - a) * i / 48; return [6.5 * cos(t), 6.5 * sin(t)] }), -.5, 7.2, () => [1, 0, 0])
  const long = []
  for (let i = 1; i < row.length; i++) for (let j = 0; j < 4; j++) long.push([row[i - 1][0] + (row[i][0] - row[i - 1][0]) * j / 4, row[i - 1][1] + (row[i][1] - row[i - 1][1]) * j / 4 + .4])
  long[0][0] = 3.2
  for (let i = 0; i <= 28; i++) long.push(ell(PI / 2 * i / 28, -.4))
  long.push([33.6, -10.8], [33.1, -12.4])
  strip(long, -.5, 3.6, u => { const k = Math.max(0, Math.min(1, (u - 15) / 8)); return [0, 1 - k, k] }, true)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  geo.setAttribute('from', new T.Float32BufferAttribute(from, 3))
  geo.setIndex(index)
  return geo
}

// For a guest room, in its own frame: far beyond the terrace, all the way round to the wall of the house.
export function sweep([x, y]) {
  const at = [], from = [], index = [], n = 40, r = 17
  for (let i = 0; i <= n; i++) {
    const a = (-42 + 264 * i / n) * PI / 180
    at.push(x + r * cos(a), -13, -y - r * sin(a), x + r * cos(a), 26, -y - r * sin(a))
    from.push(0, 1, 0, 0, 1, 0)
    if (i) { const k = i * 2; index.push(k - 2, k, k - 1, k - 1, k, k + 1) }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  geo.setAttribute('from', new T.Float32BufferAttribute(from, 3))
  geo.setIndex(index)
  return geo
}

// before, after: what has to happen so that the town can be seen from a camera, and back again.
export function lookout({ renderer, scene, place, small, before, after }) {
  let w = small ? 640 : 1024, h = w * tall
  const lens = new T.PerspectiveCamera(2 * Math.atan(tall) * 180 / PI, 1 / tall, .3, 310)
  // Points are measured in pixels of the screen; in these smaller and wider pictures they would melt into one white band.
  function shrink(render) {
    const size = renderer.getDrawingBufferSize(new T.Vector2()), k = h / size.y, kept = new Map()
    scene.traverseVisible(o => {
      if (!o.isPoints || kept.has(o.material)) return
      const m = o.material, dots = m.uniforms?.dots
      if (dots) { kept.set(m, dots.value); dots.value = h }
      else if (m.isPointsMaterial && m.sizeAttenuation) { kept.set(m, m.size); m.size *= k * lens.projectionMatrix.elements[5] }
    })
    render()
    for (const [m, was] of kept) m.isPointsMaterial ? m.size = was : m.uniforms.dots.value = was
  }
  let cell, atlas, copy, flat, queue = [], drawn = null, wait = 0, since = 0, stay, list = views, todo = jobs
  function open() {
    // The same bytes as on the screen: the sky and the sea write their colours without conversion.
    const as = o => { o.isXRRenderTarget = true; o.texture.internalFormat = 'RGBA8'; o.texture.colorSpace = T.SRGBColorSpace; o.texture.generateMipmaps = false; return o }
    list = stay ? [, roomView(stay)] : views
    // One place instead of three: finer pictures for less memory.
    w = stay ? small ? 960 : 1536 : small ? 640 : 1024
    h = w * tall
    todo = stay ? jobs.filter(j => j.k === 1) : jobs
    share.first.value = stay ? 1 : 0
    share.rows.value = stay ? 1 : views.length
    share.ground.value = stay ? ground - stay.house.up : ground
    if (stay) share.spots.value[1].set(stay.eye[0], high, -stay.eye[1])
    else { spotsOf(); material.uniforms.frame.value.w = 0 }
    cell = as(new T.WebGLRenderTarget(w, h, { samples: stay && small ? 2 : 4 }))
    atlas = as(new T.WebGLRenderTarget(w * (stay ? 3 : columns), h * share.rows.value, { depthBuffer: false }))
    copy = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { map: { value: cell.texture } }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D map;varying vec2 q;void main(){gl_FragColor=vec4(texture2D(map,q).rgb,1.);}' }))
    copy.frustumCulled = false
    flat = new T.Scene()
    flat.add(copy)
    share.atlas.value = atlas.texture
    share.ready.value.set(0, 0, 0)
    share.columns.value = stay ? 3 : columns
  }
  function paint({ k, side, n }) {
    const view = list[k], [du, dv] = ways[side], eye = place(view.u, view.v), to = place(view.u + du * 10, view.v + dv * 10), was = renderer.getRenderTarget(), auto = renderer.autoClear
    lens.near = view.near
    lens.updateProjectionMatrix()
    lens.position.set(eye.x, eye.floor + view.y, eye.z)
    lens.lookAt(to.x, eye.floor + view.y, to.z)
    lens.updateMatrixWorld(true)
    before(lens, k)
    renderer.shadowMap.needsUpdate = true
    renderer.setRenderTarget(cell)
    renderer.autoClear = true
    shrink(() => renderer.render(scene, lens))
    after(lens)
    atlas.viewport.set(n * w, (k - share.first.value) * h, w, h)
    atlas.scissor.copy(atlas.viewport)
    atlas.scissorTest = true
    renderer.setRenderTarget(atlas)
    renderer.autoClear = false
    renderer.render(flat, lens)
    renderer.autoClear = auto
    renderer.setRenderTarget(was)
  }
  return {
    get drawn() { return drawn !== null && !queue.length }, get textures() { return { cell, atlas } },
    // state: numbers that tell how the town is lit. first: the window one stands next to.
    // room: the guest room one is in (hotel-stay-plan.js), if it is not the ground floor.
    tick(state, first = 0, elapsed = .016, room = undefined) {
      if (room !== stay) { this.close(); stay = room }
      if (stay) first = 1
      if (!atlas) open()
      since += elapsed
      const off = drawn && state.some((v, i) => Math.abs(v - drawn[i]) > .05)
      if (!drawn || off && !queue.length && since > 1.5) {
        queue = [...todo].sort((a, b) => (b.k === first) - (a.k === first) || a.k - b.k)
        drawn = [...state]
        since = 0
        wait = 0
      }
      if (!queue.length) return false
      // At first as fast as it goes; later nobody should notice.
      const fresh = share.ready.value.getComponent(queue[0].k) < 1
      if (!fresh && wait++ % 6) return false
      const k = queue[0].k
      do paint(queue.shift()); while (fresh && k === first && queue[0]?.k === k)
      if (!queue.some(j => j.k === k)) share.ready.value.setComponent(k, 1)
      return true
    },
    close() {
      cell?.dispose(); atlas?.dispose()
      copy?.geometry.dispose(); copy?.material.dispose()
      cell = atlas = copy = null
      queue = []
      drawn = null
      share.atlas.value = null
      share.ready.value.set(0, 0, 0)
    },
  }
}
// Until the first pictures are there: the colours of the hour.
export function hour(night, lamps) {
  const dusk = Math.max(0, lamps - night)
  share.sky.value.set('#a9cbe6').lerp(new T.Color('#e0a07c'), dusk).lerp(new T.Color('#10204a'), night)
  share.earth.value.set('#8d8877').lerp(new T.Color('#1a1e2c'), Math.max(night, dusk * .5))
}
