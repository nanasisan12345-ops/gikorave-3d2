import { radioFiles } from './radio.mjs'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const port = Number(process.env.PORT || 4183)
const files = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/npc-worker.js', 'npc-worker.js'],
  ['/webllm-LICENSE.txt', 'webllm-LICENSE.txt'],
])
const { source } = JSON.parse(await readFile('tools/dance-library.json', 'utf8'))
for (const id of Object.keys(source)) files.set('/music/' + id + '.mp3', 'music/' + id + '.mp3')
for (const { src } of radioFiles) files.set('/' + encodeURI(src), src)
createServer(async (req, res) => {
  const name = files.get(req.url.split('?')[0])
  if (!name) return res.writeHead(404).end()
  const mime = name.endsWith('.js') ? 'text/javascript' : name.endsWith('.txt') ? 'text/plain' : 'text/html'
  try {
    const bytes = await readFile('dist/' + name)
    res
      .writeHead(200, {
        'Content-Type': name.endsWith('.mp3') ? 'audio/mpeg' : mime + '; charset=utf-8',
        'Cache-Control': 'no-store',
      })
      .end(bytes)
  } catch {
    res.writeHead(503).end('Run pnpm build first.')
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/'))
