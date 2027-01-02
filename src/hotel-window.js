// What is seen through the windows of the hotel: the town itself, as it is at this moment. While a window is on
// the screen the town is drawn first, from where the eye would be if the room stood in its place in the house;
// the sheets behind the glass then show that picture, dot for dot.
import { T } from './art.js'
import { ell, lobby, row } from './hotel-ground-plan.js'

const { PI, cos, sin } = Math
export const material = new T.ShaderMaterial({
  uniforms: { town: { value: null }, seenBy: { value: new T.Matrix4() }, shift: { value: new T.Vector3() }, frame: { value: new T.Vector4(0, 0, 0, 0) }, bend: { value: new T.Vector3() } }, side: T.BackSide, fog: false, // seen from inside only
  vertexShader: 'uniform mat4 seenBy;varying vec3 vAt;varying vec4 vOn;void main(){vAt=position;vec4 w=modelMatrix*vec4(position,1.);vOn=seenBy*w;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `uniform sampler2D town;uniform vec3 shift;uniform vec4 frame;uniform vec3 bend;varying vec3 vAt;varying vec4 vOn;
  // Whoever looks into a guest room over its wall sees the town only through the window on the other side.
  // From out on the terrace nothing is hidden: the garden goes on below it, back to the foot of the house.
  // frame: left, right, where the glass is, how high; bend: the half axes of the room that follows the sea.
  bool hidden(vec3 eye,vec3 dir){
    float t;
    if(bend.z>.5){vec2 o=vec2(eye.x,-eye.z)/bend.xy,d=vec2(dir.x,-dir.z)/bend.xy;if(dot(o,o)>1.)return false;float a=dot(d,d),b=dot(o,d),h=b*b-a*(dot(o,o)-1.);if(h<0.)return true;t=(-b+sqrt(h))/a;if(-(eye+dir*t).z<0.&&dir.x>.001)t=(bend.x-eye.x)/dir.x;}
    else{if(-eye.z>frame.z)return false;if(-dir.z<.001)return true;t=(frame.z+eye.z)/-dir.z;}
    vec3 p=eye+dir*t;
    return t<0.||p.x<frame.x||p.x>frame.y+.01||p.y<0.||p.y>frame.w||bend.z>.5&&-p.z<-1.6;
  }
  void main(){
    vec3 col=texture2D(town,clamp(vOn.xy/vOn.w*.5+.5,.001,.999)).rgb,eye=cameraPosition-shift;
    if(frame.w>.01&&hidden(eye,normalize(vAt-eye)))col=vec3(.055,.045,.042);
    gl_FragColor=vec4(col,1.);
  }`,
})

const solid = (at, index) => {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  geo.setIndex(index)
  return geo
}
// Sheets that stand a little outside the glass, as one piece.
export function sheets() {
  const at = [], index = []
  const strip = (line, y0, y1, turned) => line.forEach(([u, v], i) => {
    const n = at.length / 3
    at.push(u, y0, -v, u, y1, -v)
    if (i) index.push(...turned ? [n - 2, n - 1, n, n - 1, n + 1, n] : [n - 2, n, n - 1, n - 1, n, n + 1])
  })
  const a = lobby.open[1] - .1, b = lobby.open[0] + 2 * PI + .05
  strip(Array.from({ length: 49 }, (_, i) => { const t = a + (b - a) * i / 48; return [6.5 * cos(t), 6.5 * sin(t)] }), -.5, 7.2)
  const long = []
  for (let i = 1; i < row.length; i++) for (let j = 0; j < 4; j++) long.push([row[i - 1][0] + (row[i][0] - row[i - 1][0]) * j / 4, row[i - 1][1] + (row[i][1] - row[i - 1][1]) * j / 4 + .4])
  long[0][0] = 3.2
  for (let i = 0; i <= 28; i++) long.push(ell(PI / 2 * i / 28, -.4))
  long.push([33.6, -10.8], [33.1, -12.4])
  strip(long, -.5, 3.6, true)
  return solid(at, index)
}

// For a guest room, in its own frame: far beyond the terrace, all the way round and
// far below and above it, so that no way of looking down or up finds an end.
export function sweep([x, y]) {
  const at = [], index = [], n = 52, r = 17
  for (let i = 0; i <= n; i++) {
    const a = (-90 + 360 * i / n) * PI / 180, c = cos(a), s = sin(a)
    at.push(x + 1.2 * c, -26, -y - 1.2 * s, x + r * c, -24, -y - r * s, x + r * c, 26, -y - r * s)
    if (i) { const k = i * 3; for (const j of [0, 1]) index.push(k - 3 + j, k + j, k - 2 + j, k - 2 + j, k + j, k + 1 + j) }
  }
  return solid(at, index)
}

// From a room of the hotel to where that room is in the town. house: the corner of the room's own frame in the
// frame of the house, and how high it lies; shift: where that corner is in the place where rooms are drawn.
export function carry(place, shift, house = { u: 0, v: 0, up: 0 }) {
  const o = place(house.u, house.v), a = place(house.u + 1, house.v), b = place(house.u, house.v - 1)
  return new T.Matrix4().makeBasis(new T.Vector3(a.x - o.x, 0, a.z - o.z), new T.Vector3(0, 1, 0), new T.Vector3(b.x - o.x, 0, b.z - o.z))
    .setPosition(o.x, o.floor + house.up, o.z).multiply(new T.Matrix4().makeTranslation(-shift.x, -shift.y, -shift.z))
}

// Points are measured in dots of the screen: in a smaller picture they have to be smaller too.
export function drawSmaller(renderer, scene, lens, k) {
  const kept = new Map()
  if (k !== 1) scene.traverseVisible(o => {
    if (!o.isPoints || kept.has(o.material)) return
    const m = o.material, dots = m.uniforms?.dots
    if (dots) { kept.set(m, dots.value); dots.value *= k }
    else if (m.isPointsMaterial) { kept.set(m, m.size); m.size *= k }
  })
  renderer.render(scene, lens)
  for (const [m, was] of kept) m.isPointsMaterial ? m.size = was : m.uniforms.dots.value = was
}

// before, after: what has to happen so that the town can be seen from a camera, and back again.
export function outlook({ renderer, scene, place, light, before, after }) {
  const lens = new T.PerspectiveCamera(), way = new T.Matrix4(), back = new T.Matrix4(), view = new T.Frustum(), size = new T.Vector2(), { uniforms } = material
  lens.matrixAutoUpdate = false
  let picture, from, pieces, stale = true
  return {
    get texture() { return picture }, lens,
    // eye: the camera the room is drawn with. unit: the room, with `view`, its sheets. house: of a guest room.
    // True when the town was drawn.
    tick(eye, unit, house) {
      const sheet = unit.view
      if (from !== sheet) {
        from = sheet
        sheet.updateWorldMatrix(true, false)
        way.copy(house?.way ?? carry(place, uniforms.shift.value, house))
        const at = sheet.geometry.attributes.position, { array: index } = sheet.geometry.index
        pieces = []
        for (let i = 0; i < index.length; i += 6) pieces.push(new T.Box3().setFromPoints([0, 1, 2, 5].map(j => new T.Vector3().fromBufferAttribute(at, index[i + j]).applyMatrix4(sheet.matrixWorld))))
      }
      eye.updateMatrixWorld()
      view.setFromProjectionMatrix(back.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse))
      if (!pieces.some(b => view.intersectsBox(b))) {
        // The rooms cast no shadows. Were they to ask for new ones now, those of the town would be lost.
        if (renderer.shadowMap.needsUpdate) { stale = true; renderer.shadowMap.needsUpdate = false }
        return false
      }
      renderer.getDrawingBufferSize(size)
      const k = light() ? .8 : 1, w = Math.round(size.x * k), h = Math.round(size.y * k), samples = light() ? 2 : 4
      if (picture?.samples !== samples) { picture?.dispose(); picture = null }
      if (!picture) {
        picture = new T.WebGLRenderTarget(w, h, { samples })
        // The same bytes as on the screen: the sky and the sea write their colours without conversion.
        picture.isXRRenderTarget = true
        Object.assign(picture.texture, { internalFormat: 'RGBA8', colorSpace: T.SRGBColorSpace, generateMipmaps: false })
        uniforms.town.value = picture.texture
      } else if (picture.width !== w || picture.height !== h) picture.setSize(w, h)
      lens.fov = eye.fov; lens.aspect = eye.aspect; lens.zoom = eye.zoom; lens.far = 310
      // From a guest room nothing of the town is nearer than the garden below: a palm beside the wall would fill the picture.
      // Under the floor of the one above there is no palm, but that floor is near.
      lens.near = house && !unit.under ? 2.4 : .3
      lens.updateProjectionMatrix()
      lens.matrix.multiplyMatrices(way, eye.matrixWorld)
      lens.matrix.decompose(lens.position, lens.quaternion, lens.scale)
      lens.updateMatrixWorld(true)
      uniforms.seenBy.value.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse).multiply(way)
      if (stale) { renderer.shadowMap.needsUpdate = true; stale = false }
      before(lens)
      const was = renderer.getRenderTarget()
      renderer.setRenderTarget(picture)
      drawSmaller(renderer, scene, lens, k)
      renderer.setRenderTarget(was)
      after()
      return true
    },
    // One picture of the town from t, for a screen in a room.
    still(at, target) {
      const was = renderer.getRenderTarget()
      before(at)
      renderer.setRenderTarget(target)
      renderer.render(scene, at)
      renderer.setRenderTarget(was)
      after()
    },
    close() {
      picture?.dispose()
      picture = from = pieces = uniforms.town.value = null
      uniforms.frame.value.w = 0
      stale = true
    },
  }
}
