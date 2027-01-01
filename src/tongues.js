// Which language a line of the chat is in, and whether it is worth translating. Page and server share it.
export const tongues = ['ja', 'en']
// Said by everybody in every language, or only a laugh.
const known = new Set(('ok okay yes no yeah yep nope hi hello hey bye thanks thx ty sorry wow nice cool lol lmao rofl haha hahaha xd gg gj np omg afk brb www good'
  + ' はい いいえ うん ok おk 草 笑 乙 お').split(' '))
export function tongueOf(text) {
  const plain = text.normalize('NFKC').toLowerCase().replace(/https?:\S+/g, '')
  const words = plain.replace(/[^\p{L}\p{N}' ]/gu, ' ').trim().replace(/\s+/g, ' ')
  if (!words || known.has(words) || /^[w ]+$/.test(words)) return null
  if (/[\u3041-\u30fa\u4e00-\u9fff]/.test(plain)) return 'ja'
  // Other scripts are for later; a single letter or a number says nothing.
  return /[a-z]{2}/.test(plain) && !/[^\u0000-\u024f\s\p{P}\p{S}\p{M}]/u.test(plain) ? 'en' : null
}

// Whether the translation is shown. It is on until somebody turns it off.
const key = 'gikorave.translate'
export function wantsWords() {
  try { return localStorage.getItem(key) !== 'off' } catch { return true }
}
export function setWantsWords(on) {
  try { localStorage.setItem(key, on ? 'on' : 'off') } catch {}
}
