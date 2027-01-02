// The running town with its clock in our hands: every picture of the film is drawn when we say so.
import { open, wait } from './browser.mjs'
import { createServer } from 'node:http'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
// The pictures and the filming page stay out of the repository.
export const here = (process.env.FILM_OUT ?? tmpdir() + '/gikorave-film').replaceAll('\\', '/').replace(/\/?$/, '/')
export async function stage({ width = 1920, height = 1080, out, hour = 20 }) {
  mkdirSync(out, { recursive: true })
  const site = here + 'site', server = createServer(async (q, r) => {
    const p = decodeURIComponent(q.url.split('?')[0])
    if (q.method === 'POST') { const c = []; for await (const b of q) c.push(b); writeFileSync(out + p.slice(1), Buffer.concat(c)); return r.end('ok') }
    try { const b = readFileSync(site + (p === '/play/' ? '/play/index.html' : p)); r.writeHead(200, { 'Content-Type': p.endsWith('/') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(b) } catch { r.writeHead(404); r.end() }
  })
  await new Promise(f => server.listen(0, '127.0.0.1', f))
  const b = await open({ width, height, dpr: 1, mobile: false })
  await b.send('Network.setBlockedURLs', { urls: ['*open-meteo*', '*youtube*', '*dropvault*'] })
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `
window.WebSocket=class extends EventTarget{constructor(){super();this.readyState=3;setTimeout(()=>{const e=new Event('close');this.dispatchEvent(e);this.onclose?.(e)},30)}send(){}close(){}};
(()=>{const Real=Date,P=performance.now.bind(performance),d=new Real(Real.now()+9*36e5);d.setUTCHours(${hour},2,0,0);const base=d.getTime()-9*36e5-P();let v=null,q=[];
const now=()=>v===null?P():v;performance.now=now;
globalThis.Date=class extends Real{constructor(...a){a.length?super(...a):super(base+now())}static now(){return Math.floor(base+now())}};
const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>{if(v!==null){q.push(f);return 1}return raf(t=>v===null?f(t):q.push(f))};
globalThis.__hold=async()=>{v=P();await new Promise(f=>setTimeout(f,120))};
globalThis.__step=ms=>{v+=ms;const l=q;q=[];for(const f of l)f(v)};globalThis.__now=()=>v})()` })
  await b.go(`http://127.0.0.1:${server.address().port}/play/`); await b.until('document.getElementById("enter")?.onclick && !!globalThis.__t').catch(async e => { console.log(b.errors.join(' | ').slice(0, 900)); await b.close(); process.exit(1) }); await wait(600)
  await b.run('document.getElementById("enter").click()'); await wait(7000)
  await b.run(`document.head.append(Object.assign(document.createElement('style'),{textContent:'#game > :not(canvas){visibility:hidden!important}'}));await __hold()
globalThis.__sky=(weather,period)=>{__t.townNews.receive({now:Date.now(),sky:{weather,period,until:null},fire:globalThis.__fire});__t.sky.set(period,.01)}
globalThis.__season=s=>{if(__t.climate.settings.season!==s)__t.climate.change({season:s})}
globalThis.__key=(c,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:c,key:c.replace('Key','').toLowerCase(),bubbles:true}))
__t.cutNear.value=0
globalThis.__put=(p,l,fov=54)=>{globalThis.__cam=c=>{__t.cutNear.value=0;globalThis.__pose?.();c.fov=fov;c.updateProjectionMatrix();c.position.set(...p);c.lookAt(...l)}}
globalThis.__save=async(name,q=.94)=>{const b=await new Promise(f=>__t.renderer.domElement.toBlob(f,'image/jpeg',q));await fetch('/'+name,{method:'POST',body:b})}`)
  return { ...b, async end() { console.log('errors', [...new Set(b.errors)].join('|').slice(0, 400) || 'none'); await b.close(); server.close() } }
}
