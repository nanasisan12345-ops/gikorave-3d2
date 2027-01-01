// Run after the normal build, only in Cloudflare Pages' disposable checkout.
import { createHash } from 'node:crypto'
import { readFile, writeFile, readdir, stat } from 'node:fs/promises'

const pages = ['dist/play/index.html', 'dist/studies.html']
const html = await readFile(pages[0], 'utf8')
const start = html.lastIndexOf('<script>')
const end = html.lastIndexOf('</script>')
if (start < 0 || end <= start) throw Error('Missing game script')
const script = html.slice(start + 8, end)
const original = '<script>' + script + '</script>'

// esbuild emits ASCII. Keep the original synchronous execution order and
// use content hashes so the browser cannot mix parts across deployments.
const size = 16 * 1024 * 1024
const tags = ['<script>window.gameParts=[]</script>']
for (let offset = 0; offset < script.length; offset += size) {
  const part = script.slice(offset, offset + size)
  const hash = createHash('sha256').update(part).digest('hex').slice(0, 20)
  const name = 'game-' + hash + '.js'
  await writeFile('dist/' + name, 'window.gameParts.push(' + JSON.stringify(part) + ')')
  tags.push('<script src="./' + name + '"></script>')
}
tags.push(`<script>
if (window.gameParts.length !== ${tags.length - 1}) {
  document.getElementById('error').hidden = false
  throw Error('Incomplete game download')
}
const gameScript = document.createElement('script')
gameScript.textContent = window.gameParts.join('')
delete window.gameParts
document.body.appendChild(gameScript)
</script>`)
for (const page of pages) {
  const source = await readFile(page, 'utf8')
  if (!source.includes(original)) throw Error('Unexpected script in ' + page)
  await writeFile(page, source.replace(original, () => tags.join('\n')))
}
for (const file of await readdir('dist', { recursive: true })) {
  if ((await stat('dist/' + file)).size > 25 * 1024 * 1024) throw Error('Oversized asset: ' + file)
}
