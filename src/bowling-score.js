// The score of ten-pin bowling. A game is a list of frames, a frame the list of its throws; `length` is
// the number of frames (ten, or three for a short game). The last frame has up to three throws.
export const lengths = [10, 3]
export const best = length => length * 30
const flat = frames => frames.flat()
const sum = list => list.reduce((a, b) => a + b, 0)

export function frameDone(frame, last) {
  if (!last) return frame.length > 1 || frame[0] === 10
  return frame.length > 2 || frame.length === 2 && frame[0] < 10 && frame[0] + frame[1] < 10
}
// Whether the next throw meets a full rack.
export function fresh(frame) {
  if (!frame?.length) return true
  if (frame.length === 1) return frame[0] === 10
  return frame[1] === 10 && frame[0] === 10 || frame[0] < 10 && frame[0] + frame[1] === 10
}
// The running total after every frame; null as long as a bonus is still open.
export function totals(frames, length = 10) {
  const all = flat(frames), out = []
  let at = 0, total = 0
  for (let f = 0; f < length; f++) {
    const frame = frames[f]
    if (!frame) { out.push(null); continue }
    const last = f === length - 1, strike = frame[0] === 10, spare = !strike && frame[0] + frame[1] === 10
    const need = last ? frame.length : strike || spare ? 3 : 2
    const ready = last ? frameDone(frame, true) : all.length >= at + need
    const open = out.length && out.at(-1) === null
    if (ready && !open) { total += sum(all.slice(at, at + need)); out.push(total) } else out.push(null)
    at += frame.length
  }
  return out
}
// What is certain so far, bonuses included as far as they are known.
export function current(frames, length = 10) {
  let at = 0, total = 0
  const all = flat(frames)
  frames.forEach((frame, f) => {
    const strike = frame[0] === 10, spare = !strike && frame[0] + frame[1] === 10
    total += sum(all.slice(at, at + (f === length - 1 ? frame.length : strike || spare ? 3 : frame.length)))
    at += frame.length
  })
  return total
}
// How a frame is written down: X, /, - for nothing, G for the gutter, F for a foul.
export function marks(frame, notes = [], last = false) {
  return frame.map((n, i) => {
    const full = i === 0 || last && fresh(frame.slice(0, i))
    if (full && n === 10) return 'X'
    if (!full && n + frame[i - 1] === 10) return '/'
    return notes[i] === 'F' ? 'F' : n ? String(n) : notes[i] === 'G' ? 'G' : '-'
  })
}
// Strikes in a row up to now.
export function streak(frames) {
  let n = 0
  const all = frames.flatMap(f => f.map((v, i) => v === 10 && (i === 0 || fresh(f.slice(0, i)))))
  while (all.length && all.pop()) n++
  return n
}
// A split: the head pin is down, and between those that are left there is a gap.
const across = [0, -1, 1, -2, 0, 2, -3, -1, 1, 3]
export function split(left) {
  if (left.length < 2 || left.includes(0)) return false
  const xs = [...new Set(left.map(i => across[i]))].sort((a, b) => a - b)
  return xs.some((x, i) => i && x - xs[i - 1] > 1.5 && !left.some(p => left.some(q => p !== q && across[p] === xs[i - 1] && across[q] === x && Math.abs(p - q) === 1)))
}
export const cheers = ['', 'ストライク！', 'ダブル！', 'ターキー！', '4連続ストライク！', '5連続ストライク！', '6連続ストライク！', '7連続ストライク！', '8連続ストライク！', '9連続ストライク！', '10連続ストライク！', '11連続ストライク！', 'パーフェクト！']
