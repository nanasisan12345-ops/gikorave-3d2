// Where the sound of a song comes from. To join a programme in the middle the browser has to jump
// into the file, and it can do so only when the host answers range requests. The public page's host
// does not: there every jump lands at the beginning again. Then the whole file is fetched first and
// played from memory. GitHub Pages and the local server can range, so there the song is streamed.
import { driftLimit } from './audio-limits.js'

let ranged
export const forget = () => { ranged = undefined }

// Before the metadata is there, nothing is known and the jump may be tried.
export function canReach(audio, target) {
  const s = audio.seekable
  return !s?.length || target <= driftLimit || s.end(s.length - 1) > target - driftLimit
}

// A plain address at once when no jump is needed, otherwise a promise. `done` frees the memory.
export function trackSource(src, position, signal) {
  const web = /^https?:$/.test(globalThis.location?.protocol ?? '')
  if (!web || ranged || position <= driftLimit) return { url: src }
  return (async () => {
    try {
      const answer = await fetch(src, { headers: { Range: 'bytes=0-0' }, signal })
      if (answer.status === 206) {
        ranged = true
        answer.body?.cancel().catch(() => {})
        return { url: src }
      }
      if (!answer.ok) throw Error(answer.status)
      const url = URL.createObjectURL(await answer.blob())
      return { url, done: () => URL.revokeObjectURL(url) }
    } catch {
      // Better from the beginning than not at all. Nobody tries to move it again.
      return { url: src, fixed: true }
    }
  })()
}