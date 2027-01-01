// Runs before the game: brings the models and pictures of the town, then opens it (tools/pack.mjs).
import { unpackRich } from './unpack.js'

const pause = ms => new Promise(f => setTimeout(f, ms))
async function part(name) {
  for (let i = 0; ; i++) try {
    const answer = await fetch('./' + name)
    if (!answer.ok) throw Error(name + ' ' + answer.status)
    return await answer.blob()
  } catch (e) {
    if (i === 3) throw e
    await pause(600 * 2 ** i)
  }
}
const open = async names => new Response(new Blob(await Promise.all(names.map(part))).stream().pipeThrough(new DecompressionStream('gzip')))
const load = async () => {
  const [rich, rest] = await Promise.all([open(townPacks.rich).then(r => r.arrayBuffer()), open(townPacks.rest).then(r => r.json())])
  Object.assign(globalThis, rest, { embeddedRich: unpackRich(rich) })
}
load().then(() => globalThis.openTown(), e => {
  console.error(e)
  const note = document.getElementById('error')
  note.textContent = '街のデータを読み込めませんでした。通信を確かめて、ページを再読み込みしてください。 / Could not load the town. Check your connection and reload the page.'
  note.hidden = false
})
