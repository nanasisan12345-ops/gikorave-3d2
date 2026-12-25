// Photographs the drawings of the money. In this order, always with the same <folder>:
//   node tools/poi/render.mjs relief <folder>    height maps for tools/blender/poi.py
//   node tools/poi/render.mjs notes <folder>     the four faces, from the scenes in assets/poi
//   node tools/poi/render.mjs pack <folder>      everything the game uses, as webp in assets/poi
// Needs playwright-core (QA_MODULES names the node_modules it is in) and Microsoft Edge.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire((process.env.QA_MODULES ?? process.cwd() + '/node_modules') + '/x.js')('playwright-core')
const [, , what = 'relief', out = 'poi-out', ...rest] = process.argv, here = fileURLToPath(new URL('.', import.meta.url)), assets = fileURLToPath(new URL('../../assets/poi/', import.meta.url))
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' }
const server = createServer(async (r, s) => {
  const path = decodeURIComponent(new URL(r.url, 'http://x').pathname)
  try { const body = await readFile(path.startsWith('/out/') ? join(out, path.slice(5)) : path.startsWith('/scene/') ? join(assets, path.slice(7)) : join(here, path)); s.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }); s.end(body) } catch { s.writeHead(404); s.end() }
}).listen(0, '127.0.0.1')
await new Promise(r => server.once('listening', r))
await mkdir(out, { recursive: true })
const b = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' })
try {
  if (what === 'pack' || what === 'scenes') {
    const p = await b.newPage(), coin = { one: 1, five: 5, ten: 10 }
    await p.goto(`http://127.0.0.1:${server.address().port}/pack.html`)
    await mkdir(assets, { recursive: true })
    const jobs = what === 'scenes' ? rest.flatMap(n => [['scene-' + n + '-color.jpg', 'scene-' + n + '-color', 0, 0, .92], ['scene-' + n + '-normal.png', 'scene-' + n + '-normal', 0, 0, 1], ['scene-' + n + '-depth.png', 'scene-' + n + '-depth', 0, 0, 1]])
      : [...Object.entries(coin).flatMap(([n, v]) => ['front', 'back'].map(s => [`coin-${n}-${s}.png`, v + (s === 'back' ? '-back' : ''), 192, 192, .86])),
        ...['50', '100'].flatMap(n => ['front', 'back'].flatMap(s => [[`note-${n}-${s}.png`, n + (s === 'back' ? '-back' : ''), 900, 480, .84], [`note-${n}-${s}.png`, `master-${n}-${s}`, 0, 0, .93]]))]
    for (const [from, to, w, h, quality] of jobs) {
      const bytes = Buffer.from((await p.evaluate(a => pack(...a), ['/out/' + from, w, h, quality])).split(',')[1], 'base64')
      await writeFile(join(assets, to + '.webp'), bytes)
      console.log(to, Math.round(bytes.length / 1024) + ' KiB')
    }
  }
  const jobs = what === 'pack' || what === 'scenes' ? [] : what === 'relief' ? [...['ten-front', 'ten-back', 'five-front', 'five-back', 'one-front'].map(n => ['relief.html?coin=' + n, 'relief-' + n, 1000, 1000]), ['relief.html?coin=ten-front&mask', 'mask-ten-front', 1000, 1000]]
    : (rest.length ? rest : ['50-front', '50-back', '100-front', '100-back']).map(n => ['notes.html?note=' + n, 'note-' + n, 1500, 800])
  for (const [url, name, width, height] of jobs) {
    const p = await b.newPage({ viewport: { width, height } }), wrong = []
    p.on('pageerror', e => wrong.push(e.message))
    await p.goto(`http://127.0.0.1:${server.address().port}/${url}`)
    await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 45000 }).catch(e => wrong.push(e.message))
    await p.screenshot({ path: join(out, name + '.png') })
    console.log(name, wrong.join(' ') || 'ok')
    await p.close()
  }
} finally { await b.close(); server.close() }
