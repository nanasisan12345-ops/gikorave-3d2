import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// The props use flat colors. Bake the static GLB at build time so offline play
// needs neither a network request nor a second copy of the glTF loader.
export async function loadModel(name) {
  const file = await readFile(new URL('../assets/' + name + '.glb', import.meta.url))
  const { scene } = await new GLTFLoader().parseAsync(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
    '',
  )
  scene.updateMatrixWorld(true)
  const parts = []
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return
    const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
    parts.push({
      color: mesh.material.name.startsWith('glow_') ? '!#' + mesh.material.color.getHexString() : mesh.material.color.getHex(),
      ...(mesh.material.name.startsWith('glass_') ? { opacity: mesh.material.opacity } : {}),
      mm: Array.from(geo.attributes.position.array, (x) => Math.round(x * 1000)),
      indices: Array.from(geo.index.array),
    })
  })
  return parts
}

export async function waterfrontModels() {
  return {
    skyline: await Promise.all(['machiya','mansion','tower'].map(name=>Promise.all([loadModel(name),loadModel(name+'-low')]))),
    hull: await loadModel('launch'), sails: await loadModel('sails'),
    cafe: await loadModel('cafe'), goods: await loadModel('goods'),
    sign: await loadModel('seaside-sign'), grand: await loadModel('grand'),
  }
}
