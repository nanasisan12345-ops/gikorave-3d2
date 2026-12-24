import { readFile, readdir } from 'node:fs/promises'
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

// Fittings and goods for the rooms rebuilt after the original floor plans.
export async function originModels() {
  const names = (await readdir(new URL('../assets/', import.meta.url)))
    .filter((n) => /^(konbini|gyudon|yojouhan|goods|cellar|monachat|squid|taproom|gikobar|zashiki|hideout|radio|school|irori|enkai|bureau|hacker|loft)-[a-z]+\.glb$/.test(n))
    .map((n) => n.slice(0, -4)).sort()
  return Object.fromEntries(await Promise.all(names.map(async (n) => [n, await loadModel(n)])))
}

export async function waterfrontModels() {
  return {
    skyline: await Promise.all(['machiya','mansion','tower'].map(name=>Promise.all([loadModel(name),loadModel(name+'-low')]))),
    hull: await loadModel('launch'), sails: await loadModel('sails'),
    sign: await loadModel('seaside-sign'), grand: await loadModel('grand'),
    ...Object.fromEntries(await Promise.all(['shed-sea','shed-land','haneko-bridge','haneko-boat','mall','mall-table','mall-stool']
      .map(async name => [name, await loadModel(name)]))),
  }
}
