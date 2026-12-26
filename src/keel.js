// The hulls of the boats were made to be seen from the quay and are open below. For the divers they
// get a bottom: the outline of the lowest edge, drawn together to a keel a little deeper.
const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
export function outline(points) {
  const list = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = way => {
    const out = []
    for (const p of way) {
      while (out.length > 1 && turn(out.at(-2), out.at(-1), p) <= 1e-9) out.pop()
      out.push(p)
    }
    return out.slice(0, -1)
  }
  return [...half(list), ...half([...list].reverse())]
}
export function keel(parts, color, water = 0, deep = .26) {
  const under = []
  for (const { mm } of parts) for (let i = 0; i < mm.length; i += 3) if (mm[i + 1] < water * 1000 - 20) under.push([mm[i], mm[i + 2], mm[i + 1]])
  if (under.length < 3) return []
  const rim = outline(under), low = Math.min(...under.map(p => p[2])), n = rim.length
  const zs = rim.map(p => p[1]), from = Math.min(...zs), to = Math.max(...zs), mid = rim.reduce((s, p) => s + p[0], 0) / n
  // Every point of the rim has its own on the keel, straight below the middle of the boat.
  const mm = [...rim.flatMap(([x, z]) => [x, low, z]), ...rim.flatMap(([, z]) => {
    const t = (z - from) / (to - from), swell = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** .6
    return [mid, low - deep * 1000 * swell, from + (to - from) * (.06 + .88 * t)]
  })], indices = []
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    indices.push(i, j, n + i, j, n + j, n + i)
  }
  return [{ color, mm, indices }]
}
