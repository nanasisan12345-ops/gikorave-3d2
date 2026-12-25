// Cuts a piece out of an MP3 between two of its frames: nothing is encoded again, so nothing
// is lost. A few frames more at the front fill the bit reservoir of the decoder; how much of
// the start a browser leaves out differs, so the page finds the place by its fingerprint.
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises'

const rates = [[0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]]
export function frames(b) {
  let i = 0
  const out = []
  if (b.toString('latin1', 0, 3) === 'ID3') i = 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | b[9] & 127)
  while (i + 4 <= b.length) {
    const v1 = (b[i + 1] >> 3 & 3) === 3, layer = b[i + 1] >> 1 & 3, kbps = rates[v1 ? 0 : 1][b[i + 2] >> 4], hz = [44100, 48000, 32000][b[i + 2] >> 2 & 3] / (v1 ? 1 : 2)
    if (b[i] !== 255 || (b[i + 1] & 224) !== 224 || layer !== 1 || !kbps || !hz) { i++; continue }
    const size = Math.floor((v1 ? 144 : 72) * kbps * 1000 / hz) + (b[i + 2] >> 1 & 1)
    if (i + size > b.length) break
    out.push({ at: i, size, time: (v1 ? 1152 : 576) / hz })
    i += size
  }
  // The first frame of a file with a variable rate only holds its table of contents.
  if (out.length && /Xing|Info/.test(b.toString('latin1', out[0].at, out[0].at + 60))) out.shift()
  return out
}
export const lead = 12
export function cut(b, from, to) {
  const list = frames(b), n = Math.max(0, Math.round(from / list[0].time) - lead), m = Math.min(list.length, Math.round(to / list[0].time))
  return Buffer.concat(list.slice(n, m).map(f => b.subarray(f.at, f.at + f.size)))
}
export async function publishBeat() {
  const songs = JSON.parse(await readFile('assets/beat/songs.json', 'utf8'))
  await mkdir('dist/beat', { recursive: true })
  for (const { id, src, from, to } of songs) {
    if (!/^[a-z0-9-]+$/.test(id)) throw Error('Invalid song: ' + id)
    await writeFile('dist/beat/' + id + '.mp3', cut(await readFile('assets/' + src), from, to))
  }
  for (const f of await readdir('dist/beat')) if (!songs.some(s => s.id + '.mp3' === f)) await unlink('dist/beat/' + f)
  console.log('GIKO BEAT:', songs.length, 'songs')
}
