import { samples } from '../src/piano-pieces.js'
import { imageType } from './covers.mjs'
import { records } from '../src/catalog.js'
import songs from '../assets/dj/songs.json' with { type: 'json' }
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const port = Number(process.env.PORT || 4183)
const files = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/play/', 'play/index.html'],
  ['/help/', 'help/index.html'],
  ['/en/', 'en/index.html'],
  ['/en/help/', 'en/help/index.html'],
  ['/play/index.html', 'play/index.html'],
  ['/help/index.html', 'help/index.html'],
  ...['guide.css','guide.js','sitemap.xml','robots.txt','night.jpg','club.jpg','crane-game.jpg','karaoke.jpg','fishing.jpg','cruise.jpg','piano-dusk.jpg'].map(file => ['/' + file, file]),
  ['/studies.html', 'studies.html'],
  ['/npc-worker.js', 'npc-worker.js'],
  ['/webllm-LICENSE.txt', 'webllm-LICENSE.txt'],
])
for(const name of [...samples.map(n=>n+'.mp3'),'CREDITS.txt']) files.set('/piano/'+name,'piano/'+name)
for (const { src, cover } of records) {
  files.set('/' + encodeURI(src), src)
  if (cover) files.set('/' + encodeURI(cover), cover)
}
for (const { id } of songs) files.set('/dj/' + id + '.json', 'dj/' + id + '.json')
createServer(async (req, res) => {
  const path = req.url.split('?')[0].replace(/^\/gikorave-3d2\//, '/')
  if (['/play','/help','/en','/en/help'].includes(path)) return res.writeHead(301, {Location: req.url.split('?')[0] + '/'}).end()
  const name = files.get(path) ?? (/^\/(game-[a-f0-9]{20}\.js|town-[a-f0-9]{20}\.bin)$/.test(path) ? path.slice(1) : undefined)
  if (!name) return res.writeHead(404).end()
  const mime = name.endsWith('.bin') ? 'application/octet-stream' : name.endsWith('.js') ? 'text/javascript' : name.endsWith('.json') ? 'application/json' : name.endsWith('.txt') ? 'text/plain' : 'text/html'
  try {
    const bytes = await readFile('dist/' + name)
    const audio = name.endsWith('.mp3')
    const headers = {
      'Content-Type': audio ? 'audio/mpeg' : name.endsWith('.css') ? 'text/css' : name.endsWith('.xml') ? 'application/xml' : imageType(name) ?? mime + '; charset=utf-8',
      'Cache-Control': 'no-store',
    }
    // Browsers seek when joining a live track or skipping to its end.
    if (audio) {
      headers['Accept-Ranges'] = 'bytes'
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '')
      if (range) {
        const start = Number(range[1])
        const end = Math.min(Number(range[2] || bytes.length - 1), bytes.length - 1)
        if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + bytes.length }).end()
        headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + bytes.length
        headers['Content-Length'] = end - start + 1
        return res.writeHead(206, headers).end(bytes.subarray(start, end + 1))
      }
    }
    headers['Content-Length'] = bytes.length
    res.writeHead(200, headers).end(bytes)
  } catch {
    res.writeHead(503).end('Run pnpm build first.')
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/'))
