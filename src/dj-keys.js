// The keys of the songs. 0 to 11: C major upwards, 12 to 23: C minor upwards.
const names = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], small = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']
const mod = v => (v % 12 + 12) % 12
export const keyName = k => k > 11 ? small[k - 12] + 'm' : names[k]
export const shifted = (k, by) => (k > 11 ? 12 : 0) + mod(k % 12 + by)
// What KEY SYNC takes for a match: the same key, the dominant and the subdominant, and the relatives of all three.
export function match(a, b) {
  const minor = k => k > 11, root = k => minor(k) ? mod(k + 3) : k
  return [0, 5, 7].includes(mod(root(a) - root(b)))
}
// The least change, in semitones, after which a goes with b.
export function keySync(a, b) {
  for (let n = 0; n < 7; n++) for (const by of [n, -n]) if (match(shifted(a, by), b)) return by
  return 0
}
