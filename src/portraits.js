// Small pictures of rich models for lists on the page. The renderer of the town draws each
// model once into a target of its own; nothing has to be loaded.
import { T } from './art.js'
import { richGeometry, richMaterial } from './rich.js'

const drawn = new Map()
// A name may have a mark behind an @: the same model in another dress, which is the material made by
// `dress`. `turn` is how the model lies before the eye. With `fit` it fills the frame, else one unit does.
export function portraits(renderer, names, { w = 160, h = 160, turn = [0, 0, 0], fit = true, shine = .42, eye = [0, 0, 5], look = [0, 0, 0], fov = 24, dress } = {}) {
  const todo = names.filter(n => !drawn.has(n))
  if (todo.length) {
    const target = new T.WebGLRenderTarget(w, h, { samples: 4 }), scene = new T.Scene(), camera = new T.PerspectiveCamera(fov, w / h, .1, 20), mesh = new T.Mesh(richGeometry(todo[0].split('@')[0]), dress ? dress(todo[0]) : richMaterial({ envMapIntensity: shine }))
    const sun = new T.DirectionalLight('#fff4e2', 2.3)
    sun.position.set(.6, 1, 1.4)
    scene.add(mesh, sun, new T.AmbientLight('#cfd6ff', 1.5))
    mesh.rotation.set(...turn)
    camera.position.set(...eye)
    camera.lookAt(...look)
    const was = renderer.getRenderTarget(), clear = renderer.getClearColor(new T.Color()), alpha = renderer.getClearAlpha(), auto = renderer.autoClear, raw = new Uint8Array(w * h * 4)
    // The target holds linear light, a picture on the page does not.
    const curve = Uint8Array.from({ length: 256 }, (_, i) => { const v = i / 255; return Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)) })
    renderer.setClearColor(0, 0)
    renderer.autoClear = true
    for (const name of todo) {
      mesh.geometry = richGeometry(name.split('@')[0])
      if (fit) {
        const box = new T.Box3(), p = new T.Vector3(), at = mesh.geometry.attributes.position, tall = 2 * Math.tan(fov * Math.PI / 360) * eye[2] * .84
        for (let i = 0; i < at.count; i++) box.expandByPoint(p.fromBufferAttribute(at, i).applyEuler(mesh.rotation))
        const size = box.getSize(new T.Vector3()), s = Math.min(tall * w / h / size.x, tall / size.y)
        mesh.scale.setScalar(s)
        mesh.position.copy(box.getCenter(p)).multiplyScalar(-s)
      }
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.readRenderTargetPixels(target, 0, 0, w, h, raw)
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), image = g.createImageData(w, h)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const a = ((h - 1 - y) * w + x) * 4, b = (y * w + x) * 4, o = raw[a + 3]
        for (let k = 0; k < 3; k++) image.data[b + k] = curve[o ? Math.min(255, Math.round(raw[a + k] * 255 / o)) : 0]
        image.data[b + 3] = o
      }
      g.putImageData(image, 0, 0)
      drawn.set(name, c.toDataURL())
    }
    renderer.setRenderTarget(was)
    renderer.setClearColor(clear, alpha)
    renderer.autoClear = auto
    mesh.material.dispose()
    target.dispose()
  }
  return Object.fromEntries(names.map(n => [n, drawn.get(n)]))
}
