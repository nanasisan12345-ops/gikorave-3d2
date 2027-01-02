// A browser of our own, driven over its debugging port: nothing of the user's browser is touched.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
export const wait = ms => new Promise(f => setTimeout(f, ms))
export async function open({ width = 390, height = 780, dpr = 3, mobile = true, slow = 1, port = 9333 + Math.floor(Math.random() * 400) } = {}) {
  const home = mkdtempSync(join(tmpdir(), 'weigh-'))
  const child = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + home, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--window-size=' + width + ',' + height, 'about:blank'], { stdio: 'ignore' })
  let list
  for (let i = 0; i < 60 && !list; i++) { await wait(200); list = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).catch(() => null) }
  const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl), calls = new Map(), errors = []
  await new Promise(f => ws.onopen = f)
  let id = 0
  ws.onmessage = e => {
    const m = JSON.parse(e.data)
    if (m.id) { const c = calls.get(m.id); calls.delete(m.id); m.error ? c[1](new Error(m.error.message)) : c[0](m.result) }
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 400))
  }
  const send = (method, params = {}) => new Promise((f, g) => { calls.set(++id, [f, g]); ws.send(JSON.stringify({ id, method, params })) })
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable')
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile })
  if (mobile) { await send('Emulation.setTouchEmulationEnabled', { enabled: true }) }
  if (slow > 1) await send('Emulation.setCPUThrottlingRate', { rate: slow })
  const run = async text => {
    const r = await send('Runtime.evaluate', { expression: `(async()=>{${text}})()`, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
    return r.result.value
  }
  return {
    send, run, errors, pid: child.pid,
    go: url => send('Page.navigate', { url }),
    async until(text, ms = 90000) { const end = Date.now() + Math.min(ms, 40000); while (Date.now() < end) { if (await run('return ' + text).catch(() => false)) return true; if (errors.length) break; await wait(150) } throw new Error('never: ' + text) },
    async shot(file) { const { writeFileSync } = await import('node:fs'); const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 }); writeFileSync(file, Buffer.from(r.data, 'base64')) },
    async close() { await send('Browser.close').catch(() => {}); await wait(600); try { rmSync(home, { recursive: true, force: true }) } catch {} },
  }
}
