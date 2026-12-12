import { stat } from 'node:fs/promises'
const stamp = async (name) => (await stat(name).catch(() => ({ mtimeMs: 0 }))).mtimeMs
if ((await stamp('tools/compose.mjs')) > (await stamp('dist/Tidal-Break.mp3'))) await import('./compose.mjs')
const master = (await readFile('dist/Tidal-Break.mp3')).toString('base64')
import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
const {
  outputFiles: [js],
} = await build({
  entryPoints: ['src/main.js'],
  define: { embeddedTrack: JSON.stringify(master) },
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
  target: 'es2022',
})
const read = (p) => readFile(p, 'utf8')
const styles = await read('src/style.css'),
  license = await read('node_modules/three/LICENSE')
const page = (await read('src/index.html'))
  .replace('/* style */', () => styles)
  .replace('/* main */', () => js.text.replaceAll('</script', '<\\/script'))
  .replace('<!-- license -->', () => '<!--\n' + license + '\n-->')
await mkdir('dist', { recursive: true })
await writeFile('dist/index.html', page)
await writeFile('dist/.nojekyll', '')
console.log('dist/index.html', Math.round(Buffer.byteLength(page) / 1024), 'KiB')
