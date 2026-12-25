// node tools/beat/decode.mjs <out folder> <file...>: mp3 -> 16 bit mono 22050 Hz, through the
// decoder of a browser. Needs playwright-core in the folder QA_MODULES and Microsoft Edge.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { basename, join } from 'node:path'
const { chromium } = createRequire(process.env.QA_MODULES + '/x.js')('playwright-core'), [out, ...files] = process.argv.slice(2)
await mkdir(out, { recursive: true })
const server = createServer(async (q, r) => {
  if (q.method === 'POST') { const c = []; for await (const b of q) c.push(b); await writeFile(join(out, basename(files[+q.url.slice(1)], '.mp3') + '.pcm'), Buffer.concat(c)); return r.end('ok') }
  if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<p>') }
  if (!files[+q.url.slice(1)]) { r.statusCode = 404; return r.end() }
  r.end(await readFile(files[+q.url.slice(1)]))
}).listen(0, '127.0.0.1'); await new Promise(r => server.once('listening', r))
const b = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' })
try {
  const p = await b.newPage(); await p.goto('http://127.0.0.1:' + server.address().port + '/')
  const one = i => p.evaluate(async i => {
    const c = new OfflineAudioContext(1, 1, 22050), a = await c.decodeAudioData(await (await fetch('/' + i)).arrayBuffer()), n = a.length, l = a.getChannelData(0), r = a.numberOfChannels > 1 ? a.getChannelData(1) : l, o = new Int16Array(n)
    for (let k = 0; k < n; k++) o[k] = Math.max(-1, Math.min(1, (l[k] + r[k]) / 2)) * 32767
    await fetch('/' + i, { method: 'POST', body: o }); return n / 22050
  }, i)
  for (let i = 0; i < files.length; i += 3) await Promise.all([0, 1, 2].filter(k => files[i + k]).map(k => one(i + k)))
} finally { await b.close(); server.close(); server.closeAllConnections() }
console.log('decoded', files.length)
