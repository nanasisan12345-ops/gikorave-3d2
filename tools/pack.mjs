// The models and pictures of the town travel beside the page instead of inside its script. A browser keeps the
// text of a script for as long as the page is open, and sixty megabytes of it were too much for a phone.
import { createHash } from 'node:crypto'
import { readdir, unlink, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'

// One binary for the models with a finish: a list of what is where, then the lists themselves.
const lists = ['place', 'normal', 'kind', 'index', 'light']
export function packRich(models) {
  const parts = [], about = {}
  let at = 0
  for (const [name, model] of Object.entries(models)) {
    const entry = about[name] = { ...model }
    for (const list of lists) if (model[list]) {
      const bytes = Buffer.from(model[list], 'base64'), gap = -bytes.length & 3
      entry[list] = [at, bytes.length]
      parts.push(bytes, Buffer.alloc(gap))
      at += bytes.length + gap
    }
  }
  let head = Buffer.from(JSON.stringify(about))
  head = Buffer.concat([head, Buffer.alloc(-head.length & 3, ' ')])
  const size = Buffer.alloc(4)
  size.writeUInt32LE(head.length)
  return Buffer.concat([size, head, ...parts])
}

// Cloudflare Pages takes files up to 25 MiB; smaller parts also arrive side by side.
const most = 8 * 1024 * 1024
export async function publishPacks({ rich, rest }) {
  await Promise.all((await readdir('dist')).filter((n) => /^town-[a-f0-9]{20}\.bin$/.test(n)).map((n) => unlink('dist/' + n)))
  const names = {}
  for (const [key, bytes] of [['rich', packRich(rich)], ['rest', Buffer.from(JSON.stringify(rest))]]) {
    const small = gzipSync(bytes, { level: 9 })
    names[key] = []
    for (let i = 0; i < small.length; i += most) {
      const part = small.subarray(i, i + most), name = 'town-' + createHash('sha256').update(part).digest('hex').slice(0, 20) + '.bin'
      await writeFile('dist/' + name, part)
      names[key].push(name)
    }
  }
  return names
}

// What the page runs: fetch everything, then open the town.
export async function loader(names) {
  const { outputFiles: [js] } = await build({ entryPoints: [fileURLToPath(new URL('../src/load.js', import.meta.url))], define: { townPacks: JSON.stringify(names) }, bundle: true, minify: true, write: false, target: 'es2022' })
  return js.text
}
