import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
createServer(async (req, res) => {
  if (req.url.split('?')[0] !== '/' && req.url !== '/index.html') return res.writeHead(404).end()
  try {
    res
      .writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
      .end(await readFile('dist/index.html'))
  } catch {
    res.end('Run pnpm build first.')
  }
}).listen(4183, '127.0.0.1', () => console.log('http://127.0.0.1:4183/'))
