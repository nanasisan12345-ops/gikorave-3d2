import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
const { rev, source } = JSON.parse(await readFile(new URL('./dance-library.json', import.meta.url), 'utf8'))
const checksum = (data) =>
  createHash('sha1')
    .update('blob ' + data.length + '\0')
    .update(data)
    .digest('hex')
const entries = Object.entries(source)
const root = 'https://raw.githubusercontent.com/nanasisan12345-ops/minecraft-web/' + rev + '/music/'
await mkdir('dist/music', { recursive: true })
async function download([key, sha]) {
  const file = key + '.mp3',
    out = 'dist/music/' + file
  const old = await readFile(out).catch(() => null)
  if (old && checksum(old) === sha) return
  for (let i = 0; i < 3; i++) {
    try {
      const response = await fetch(root + file, { signal: AbortSignal.timeout(60000) })
      if (!response.ok) throw Error(file + ' ' + response.status)
      const data = Buffer.from(await response.arrayBuffer())
      if (checksum(data) !== sha) throw Error('Bad git blob for ' + file)
      await writeFile(out, data)
      return
    } catch (e) {
      if (i === 2) throw e
      await new Promise((r) => setTimeout(r, (i + 1) * 1200))
    }
  }
}
const queue = entries.values()
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (const pair of queue) await download(pair)
  }),
)
console.log('dist/music', entries.length, 'verified tracks')
