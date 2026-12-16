import { T, Kit, label, lampTex } from './art.js'

// Only studies.html contains the two GLBs, baked by the same loader as the
// speakers. The ordinary town keeps its original batches and collisions.
export const study = globalThis.propStudies ? new URLSearchParams(location.search) : null
const subject = study?.get('model') === 'soda' ? 'soda' : 'fountain'
export const studyOrigin = study && (subject === 'soda' ? { x: -4.64, z: 11.44 } : { x: 0, z: -14 })
// Listen at the rim in the close-up, independent of portrait camera framing.
export const studyListener = study && subject === 'fountain' && { room: 'plaza', x: 0, z: -10 }
export const trial = study && !study.has('original') ? subject : null

function model(name, parent, x, z, angle, lower) {
  const lod = new T.LOD()
  lod.position.set(x, 0, z)
  lod.rotation.y = angle
  const detail = new T.Group(), far = new T.Group()
  const hi = new Kit(detail), lo = new Kit(far)
  hi.model(globalThis.propStudies[name])
  lower(lo)
  hi.finish()
  lo.finish()
  lod.addLevel(detail, 0)
  lod.addLevel(far, name === 'soda' ? 14 : 23, 0.12)
  parent.add(lod)
  return detail
}

export function studySoda(k, x, z, angle) {
  model('soda', k.root, x, z, angle, low => {
    low.box(0, 1.12, 0, 1.5, 2.18, .78, '#da3944')
    low.box(0, 1.58, .407, 1.3, .9, .06, '!#ffe3b3')
    low.box(0, .47, .41, 1.03, .26, .06, '#26364a')
  })
  k.plane(-.253, .836, .424, .784, .267, label('なみいろ汽水', '#fff3ce', '#c82b3b', 73))
  k.light(0, 0, .48, 3.5, 4, 0xffb47a, .46)
  k.glow(0, 1.59, .64, 2.3, 0xffefd0, .21)
}

export function studyFountain(k) {
  const detail = model('fountain', k.root, 0, -14, 0, low => {
    low.cyl(0, .398, 0, 2.35, .68, '#4f878c', 16)
    low.cyl(0, .74, 0, 2.41, .16, '#ffdbaf', 16)
    low.cyl(0, .83, 0, 2.16, .03, '!#4cc5d2', 16)
    low.cyl(0, 1.91, 0, .245, 2.32, '#cfac72', 8)
    low.cyl(0, 1.55, 0, .34, .41, '#ffdeaf', 12, 1.05)
    low.cyl(0, 2.52, 0, .25, .36, '#ffdeaf', 12, .55)
    low.ball(0, 3.1, 0, .16, .19, .16, '!#fff2ba', 0)
    for (let i = 0; i < 6; i++) low.group(0, 0, 0, i * Math.PI / 3, () => {
      for (let j = 0; j < 5; j++) {
        const y = f => 1.79 - .96 * f + 3 * f * (1 - f)
        const a = j / 5, b = (j + 1) / 5, height = y(b) - y(a)
        low.box(0, (y(a) + y(b)) / 2, .15 + (a + b) * .815, .044, .044,
          Math.hypot(height, .326), '!#bceeff', 0, -Math.atan2(height, .326))
      }
    })
  })
  const water = new Kit(detail)
  for (const [y, r] of [[.6, 2.02], [1.764, .96], [2.689, .51]])
    water.cyl(0, y, 0, r, .032, '!#34c7d2', 36)
  water.finish()
  k.glow(0, 3.11, 0, 1.8, 0xffdf7a)
  k.glow(0, .99, 0, 4.8, 0x50eaff, .48)
  k.light(0, .06, 0, 9, 9, 0x47dfe9, .62)
  const ring = new T.RingGeometry(.88, 1, 16)
  const surface = new T.MeshBasicMaterial({ color: 0xeaffff, transparent: true, opacity: .67, depthWrite: false })
  const ripples = new T.InstancedMesh(ring, surface, 12)
  const transform = new T.Matrix4()
  ripples.frustumCulled = false
  detail.add(ripples)
  const halo = new T.Sprite(new T.SpriteMaterial({ map: lampTex, color: 0x8bfbff,
    blending: T.AdditiveBlending, transparent: true, depthWrite: false }))
  halo.position.set(0, 1.48, 0)
  halo.scale.set(4.4, 3.4, 1)
  detail.add(halo)
  const scale = new T.Vector3()
  return (t, night) => {
    if (!detail.visible) return false
    halo.material.opacity = night * (.46 + .15 * Math.sin(t * 1.8))
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6, phase = (t * 1.4 + i * .68) % 1
      const r = .037 + .153 * phase
      transform.makeRotationX(-Math.PI / 2).scale(scale.set(r, r, 1))
      transform.setPosition(1.78 * Math.sin(angle), .623, 1.78 * Math.cos(angle))
      ripples.setMatrixAt(i, transform)
    }
    ripples.instanceMatrix.needsUpdate = true
    surface.opacity = .52 + .16 * Math.sin(t * 3.5)
    return true
  }
}

// The comparison page is an isolated viewer. Both versions use identical
// cameras, without entering the public multiplayer room or opening a stream.
export function comparison(camera, renderer) {
  if (!study) return
  document.body.classList.add('studying')
  const controls = document.createElement('aside')
  controls.className = 'glass'
  controls.id = 'compare'
  controls.innerHTML = `<b>街の試作</b><a href="?model=fountain">噴水</a><a href="?model=soda">自販機</a>
    <a href="?model=${subject}&original=1">現行</a><a href="?model=${subject}">試作</a>
    <button id="zoomStudy">遠景</button><button id="hideStudy">隠す</button>`
  controls.children[subject === 'soda' ? 2 : 1].classList.add('selected')
  controls.children[trial ? 4 : 3].classList.add('selected')
  document.body.append(controls)
  let far = false
  const zoom = document.getElementById('zoomStudy')
  zoom.onclick = () => { far = !far; zoom.textContent = far ? '近景' : '遠景' }
  const toggle = () => document.body.classList.toggle('unframed')
  document.getElementById('hideStudy').onclick = toggle
  renderer.domElement.addEventListener('click', toggle)
  return () => {
    const tall = camera.aspect < .85
    if (subject === 'soda') {
      camera.position.set(-4.64 + (far ? 15 : tall ? 4.3 : 3.26), far ? 5.1 : 1.48, 12.48)
      camera.lookAt(-4.64, 1.1, 11.44)
    } else {
      studyListener.z = far ? 11 : -10
      camera.position.set(far ? 4 : 2.9, far ? 13 : 3.33, -14 + (far ? 25 : tall ? 11.8 : 7.23))
      camera.lookAt(0, 1.32, -14)
    }
    camera.updateMatrixWorld()
  }
}
