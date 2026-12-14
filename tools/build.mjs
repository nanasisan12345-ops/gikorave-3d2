import { radioFiles } from './radio.mjs'
import { loadModel } from './model.mjs'
import { stat } from 'node:fs/promises'
const stamp = async (name) => (await stat(name).catch(() => ({ mtimeMs: 0 }))).mtimeMs
if ((await stamp('tools/compose.mjs')) > (await stamp('dist/Tidal-Break.mp3'))) await import('./compose.mjs')
const master = (await readFile('dist/Tidal-Break.mp3')).toString('base64')
import { build } from 'esbuild'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
const {
  outputFiles: [js],
} = await build({
  entryPoints: ['src/main.js'],
  define: {
    embeddedRadio: JSON.stringify(radioFiles),
    embeddedTrack: JSON.stringify(master),
    embeddedViewer: JSON.stringify(await loadModel('lookout')),
    embeddedSpeaker: JSON.stringify(await loadModel('speaker')),
  },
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
await build({
  entryPoints: ['src/ai/worker.js'],
  outfile: 'dist/npc-worker.js',
  bundle: true,
  format: 'esm',
  platform: 'browser',
  minify: true,
  legalComments: 'eof',
  target: 'es2022',
  banner: { js: '/*! Includes @mlc-ai/web-llm under Apache-2.0. See webllm-LICENSE.txt */' },
})
await writeFile('dist/webllm-LICENSE.txt', await readFile('node_modules/@mlc-ai/web-llm/LICENSE'))
if (radioFiles.length) {
  await mkdir('dist/radio', { recursive: true })
  for (const { src } of radioFiles) await copyFile('assets/' + src, 'dist/' + src)
}
await import('./fetch-music.mjs')
