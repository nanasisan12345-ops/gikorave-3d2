// Opens the binary of tools/pack.mjs. Every list stays a view into the one file it came in, so nothing is held twice.
export function unpackRich(file) {
  const size = new DataView(file).getUint32(0, true), models = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, size)))
  for (const model of Object.values(models))
    for (const list of ['place', 'normal', 'kind', 'index', 'light']) if (model[list]) {
      const [at, length] = model[list]
      model[list] = new Uint8Array(file, 4 + size + at, length)
    }
  return models
}
