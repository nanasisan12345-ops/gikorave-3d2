// What the keeper added to the list of what is new, asked for when somebody opens the list: also on the entry
// screen, before one has come in. Without an answer the list is the one that came with the page.
import { readNews } from './updates.js'

const url = 'https://gikorave-multiplayer.dropvault.workers.dev/news'
let kept = [], last = 0
export const newsKept = () => kept
// True when there is something else to show than before.
export async function freshNews(now = Date.now()) {
  if (now - last < 20000) return false
  last = now
  try {
    const answer = await fetch(url, { signal: AbortSignal.timeout(8000), credentials: 'omit' })
    if (!answer.ok) return false
    const next = readNews((await answer.json())?.news), other = JSON.stringify(next) !== JSON.stringify(kept)
    kept = next
    return other
  } catch { last = 0; return false }
}
