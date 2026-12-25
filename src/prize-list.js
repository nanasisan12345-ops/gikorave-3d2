// The locker on paper: a small picture of every prize, a shadow of those still missing.
import { T } from './art.js'
import { richGeometry, richMaterial } from './rich.js'
import { kinds, pieces, prizes } from './prizes.js'

// Every plush is drawn once by the renderer of the town, into a small picture of its own.
let pictures
function portraits(renderer) {
  if (pictures) return pictures
  const size = 160, target = new T.WebGLRenderTarget(size, size, { samples: 4 }), scene = new T.Scene(), eye = new T.PerspectiveCamera(24, 1, .1, 5), mesh = new T.Mesh(richGeometry('plush-white'), richMaterial({ envMapIntensity: .42 }))
  const sun = new T.DirectionalLight('#fff4e2', 2.3)
  sun.position.set(.6, 1, 1.4)
  scene.add(mesh, sun, new T.AmbientLight('#cfd6ff', 1.5))
  mesh.rotation.y = -.28
  eye.position.set(0, .10, .66)
  eye.lookAt(0, .018, 0)
  const was = renderer.getRenderTarget(), clear = renderer.getClearColor(new T.Color()), alpha = renderer.getClearAlpha(), auto = renderer.autoClear, raw = new Uint8Array(size * size * 4)
  // The target holds linear light, a picture on the page does not.
  const curve = Uint8Array.from({ length: 256 }, (_, i) => { const v = i / 255; return Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)) })
  renderer.setClearColor(0, 0)
  renderer.autoClear = true
  pictures = Object.fromEntries(prizes.map(p => {
    mesh.geometry = richGeometry('plush-' + p.id)
    renderer.setRenderTarget(target)
    renderer.render(scene, eye)
    renderer.readRenderTargetPixels(target, 0, 0, size, size, raw)
    const c = Object.assign(document.createElement('canvas'), { width: size, height: size }), g = c.getContext('2d'), image = g.createImageData(size, size)
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const a = ((size - 1 - y) * size + x) * 4, b = (y * size + x) * 4, o = raw[a + 3]
      for (let k = 0; k < 3; k++) image.data[b + k] = curve[o ? Math.min(255, Math.round(raw[a + k] * 255 / o)) : 0]
      image.data[b + 3] = o
    }
    g.putImageData(image, 0, 0)
    return [p.id, c.toDataURL()]
  }))
  renderer.setRenderTarget(was)
  renderer.setClearColor(clear, alpha)
  renderer.autoClear = auto
  mesh.material.dispose()
  target.dispose()
  return pictures
}

export function showPrizes(panel, own, renderer) {
  const look = portraits(renderer), all = kinds(own) === prizes.length
  panel('自分の景品ロッカー', `<p>${pieces(own) ? `${kinds(own)} / ${prizes.length}種類　ぜんぶで${pieces(own)}こ${all ? '　<b>コンプリート！</b>' : ''}` : 'まだからっぽです。となりの「まるぬいキャッチ」で取った景品が、ここにならびます。'}</p>
    <div class="prizeShelf">${prizes.map(p => own[p.id] ? `<figure${p.rare ? ' class="rare"' : ''}><img src="${look[p.id]}" alt=""><figcaption>${p.name}<b>×${own[p.id]}</b></figcaption></figure>` : `<figure class="lack"><img src="${look[p.id]}" alt=""><figcaption>？？？</figcaption></figure>`).join('')}</div>
    <p><small>このロッカーには、見る人それぞれの景品がならびます。</small></p>`)
}
