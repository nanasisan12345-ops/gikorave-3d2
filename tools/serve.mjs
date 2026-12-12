import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const port = Number(process.env.PORT || 4183)
const files = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/npc-worker.js', 'npc-worker.js'],
  ['/webllm-LICENSE.txt', 'webllm-LICENSE.txt'],
])
createServer(async (req, res) => {
  const name = files.get(req.url.split('?')[0])
  if (!name) return res.writeHead(404).end()
  const mime = name.endsWith('.js') ? 'text/javascript' : name.endsWith('.txt') ? 'text/plain' : 'text/html'
  try {
    const bytes = await readFile('dist/' + name)
    res.writeHead(200, { 'Content-Type': mime + '; charset=utf-8', 'Cache-Control': 'no-store' }).end(bytes)
  } catch {
    res.writeHead(503).end('Run pnpm build first.')
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/'))
