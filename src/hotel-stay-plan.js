// The guest rooms of the hotel, in metres. Numbers only; the game (hotel-stay.js), the server, the tests and
// the Blender models (tools/blender/hotel_stay.py) share them.
// Every room has a frame of its own: x along the row of rooms, y out to sea, the floor is level 0. An angle
// turns from x towards y. `house` says where that frame lies in the house (hotel-plan.js) and how high above
// the ground floor.
const { PI, sin, cos, hypot, atan2, min, max, abs, floor } = Math
const half = PI / 2, tau = 2 * PI

// ---- 204 bends along the sea: a quarter of an oval, `d` further in.
export const bow = { a: 8.25, b: 11.2, deep: 1.5, back: -1.6 }
export const oval = (t, d = 0) => [(bow.a - d) * sin(t), (bow.b - d) * cos(t)]
const inOval = (x, y, d) => y < 0 ? x < bow.a - d : (x / (bow.a - d)) ** 2 + (y / (bow.b - d)) ** 2 < 1
// Nine bays between the posts, each of two halves. The paper doors run along them.
export const halves = 18
export const shoji = { open: [0, 1, 5, 13, 16, 17], free: [8, 9] } // where they wait, and the bay that is never closed
const halfAt = (x, y) => y < 0 ? -1 : min(halves - 1, floor(atan2(x / (bow.a - bow.deep), y / (bow.b - bow.deep)) / half * halves))
// Which half each of the sixteen leaves covers when they are closed, and where it waits. Two or three wait behind one another.
export const leaves = Array.from({ length: halves }, (_, i) => i).filter(i => !shoji.free.includes(i)).map(i => {
  const wait = shoji.open.reduce((a, b) => abs(b - i) < abs(a - i) ? b : a)
  return { closed: i, open: wait }
}).map((l, i, all) => ({ ...l, row: all.slice(0, i).filter(o => o.open === l.open).length }))

// `walls`: left, right, back; `deep`: how far what stands high before them reaches
// into the room; `low`: how much of that is left when one looks in over it.
// ---- Glass: the posts stand 1.15 m apart; one field of each wall of glass is a door.
const line = (pts, step, start = .02) => { let d = start, s = 0; const out = []; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i], l = hypot(c - a, e - b); while (d <= s + l && l) { const t = (d - s) / l; out.push([a + (c - a) * t, b + (e - b) * t]); d += step } s += l } return out }
const gate = (pts, step, near) => { const p = line(pts, step); let best = 0; for (let i = 0; i < p.length - 1; i++) if (abs(i - near) < abs(best - near)) best = i; const [a, b] = [p[best], p[best + 1]]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, a: atan2(b[1] - a[1], b[0] - a[0]), w: hypot(b[0] - a[0], b[1] - a[1]) } }
const arc = Array.from({ length: 49 }, (_, i) => oval(half * i / 48)).concat([[7.95, bow.back]])

const seat = (x, y, a, kind, height, more) => ({ x, y, a, kind, height, ...more })
const at = (x, y, a) => (dx, dy) => [x + dx * cos(a) - dy * sin(a), y + dx * sin(a) + dy * cos(a)]
// Somebody lies with the head to the room and the feet to the sea.
const lounger = (x, y, s) => seat(x, y + .12, half, '寝いす', .30, { recline: true, by: [x + s * .62, y + .1], side: s })

export const stays = [
  {
    id: '202', room: 42, name: '202 船長室', title: '船長室', floor: 2, about: '作り付けの寝台と海図の机。濃い木と紺の部屋。',
    house: { u: 16.5, v: -6.85, up: 3.9 }, mid: [0, 5.9], size: [6.4, 13.4], H: 2.62, walls: [-2.3, 2.3, 0], deep: [1.58, .95, .7], low: [.95, .95, .12], eye: [0, 12.25],
    glass: 8.6, areas: [[-2.3, 2.3, 0, 8.56], [-2.28, 2.28, 8.66, 11.3]], gates: [gate([[-2.3, 8.6], [2.3, 8.6]], 1.15, 2)],
    start: [.55, 1.75], entry: { x: 1.2, y: .55, a: half }, lamp: { x: .55, y: 1.6, a: PI },
    seats: [
      seat(-1.52, 3.72, -half, 'ベッド', .86, { recline: true, by: [-.42, 4.1], side: 1 }),
      seat(1.05, 6.35, 0, '船長の椅子', .46, { by: [.42, 6.0] }),
      seat(-.80, 8.05, -half, '窓辺の長いす', .47, { by: [-.38, 7.36] }), seat(-1.86, 6.98, 0, '窓辺の長いす', .47, { forward: .70, by: [-1.18, 6.45] }),
      lounger(.95, 10.28, -1), lounger(-.95, 10.28, 1),
    ],
    boxes: [[-2.3, -.78, 2.35, 4.95, 2.6], [-.74, -.36, 2.8, 3.3, .3], [-2.3, .2, 0, .64, 2.2], [1.72, 2.3, 2.36, 4.34, .9], [1.4, 2.3, 5.34, 7.36, .8], [-2.3, -.42, 7.7, 8.5, .95], [-2.3, -1.52, 6.6, 7.72, .95], [.64, 1.26, 9.52, 11.21, .35], [-1.26, -.64, 9.52, 11.21, .35]],
    rounds: [[1.05, 6.35, .36, .8], [-1.05, 7.0, .30, .54]],
  },
  {
    id: '204', room: 43, name: '204 海辺の和室', title: '海辺の和室', floor: 2, about: '窓に沿って曲がる縁側と、藍のこたつ。',
    house: { u: 23.4, v: -9, up: 3.9 }, mid: [4.7, 5.4], size: [11.4, 15], H: 2.55, walls: [0, 99, bow.back], deep: [.78, 0, .2], low: [.12, .95, .95], eye: [5.6, 9.9],
    areas: null, gates: [gate(arc, 1.15, 5)],
    entry: { x: 1.1, y: 1.91, a: 0 }, lamp: { x: 1.15, y: 3.3, a: PI },
    seats: [
      seat(2.58, -.35, half, '寝床', .40, { recline: true, by: [2.58, 1.12], side: 1 }), seat(4.32, -.35, half, '寝床', .40, { recline: true, by: [4.32, 1.12], side: -1 }),
      ...[[1, 0], [-1, 0]].map(([s]) => seat(3.7 + s * 1.22, 4.55, s > 0 ? PI : 0, 'こたつ', .09, { by: [3.7 + s * 1.5, 5.15] })),
      ...[1, -1].map(s => seat(3.7, 4.55 + s * 1.22, -s * half, 'こたつ', .09, { by: [4.3, 4.55 + s * 1.5] })),
      ...[[1.02, .98], [1.28, 1.32]].map(([t, k]) => { const [x, y] = oval(t, .74), a = atan2(cos(k) / bow.b, sin(k) / bow.a); return seat(x, y, a, '縁側のいす', .34, { by: at(x, y, a)(.06, t < 1.1 ? .62 : -.62) }) }),
    ],
    boxes: [[0, .74, bow.back, 7.12, 2.5], [1.48, 5.42, bow.back, .78, .4], [3.04, 4.36, 3.89, 5.21, .46]],
    rounds: [[5.7, -1.25, .17, .62], [...oval(1.15, .62), .27, .4], [...oval(.22, .72), .26, 1.3], [...oval(.56, .72), .18, .7], [...oval(.40, .70), .16, .5], ...[1.02, 1.28].map(t => [...oval(t, .74), .34, .8])],
  },
  {
    id: '301', room: 44, name: '301 絵かきの部屋', title: '絵かきの部屋', floor: 3, about: '大きな格子の窓と、描きかけの浜の絵。',
    house: { u: 7.3, v: -8.05, up: 7.05 }, mid: [0, 4.7], size: [6.4, 11], H: 2.78, walls: [-2.3, 2.3, 0], deep: [.75, .48, 0], low: [.95, .95, .95], eye: [0, 10.35],
    glass: 6.7, areas: [[-2.3, 2.3, 0, 6.66], [-2.28, 2.28, 6.76, 8.95]], gates: [{ x: .36, y: 6.7, a: 0, w: 1.32 }],
    start: [.5, 1.75], entry: { x: .72, y: .55, a: half }, lamp: { x: 0, y: 2.2, a: PI },
    seats: [
      seat(-1.33, 1.28, half, 'ベッド', .64, { recline: true, by: [-.12, 1.5], side: -1 }),
      seat(1.35, 3.35, radian(150), '丸いいす', .43, { by: [.66, 3.62] }), { ...easel(), kind: '画架のいす', height: .63 },
      lounger(1.1, 7.85, -1),
    ],
    boxes: [[-2.12, -.54, .05, 2.3, .8], [-.52, -.04, 0, .52, .5], [-2.3, -1.58, 2.68, 5.24, .78], [1.84, 2.3, .78, 2.3, 1.2], [.79, 1.41, 6.92, 8.78, .35]],
    rounds: [[1.35, 3.35, .44, .74], [1.95, 4.15, .24, .45], [1.95, 6.2, .24, 1.3], [-.62, 5.1, .44, 1.9], [-.9, 7.8, .33, .7], ...easel().rounds],
  },
  {
    id: '501', room: 45, name: '501 夕なぎスイート', title: '夕なぎスイート', floor: 5, about: '2部屋ぶんの広さ。居間、寝室、テラスの丸い湯。',
    house: { u: 9.6, v: -12.2, up: 13.35 }, mid: [0, 4.5], size: [10.6, 11], H: 2.85, walls: [-4.6, 4.6, 0], deep: [.62, 0, .62], low: [.95, .95, .95], eye: [0, 10.3],
    areas: [[-4.6, 4.6, 0, 5.31], [.04, 4.6, 0, 5.76], [-4.58, -.04, 5.41, 8.1], [-4.58, 4.58, 5.86, 8.3]], gates: [gate([[-4.6, 5.35], [0, 5.35]], 1.15, 3), gate([[0, 5.8], [4.6, 5.8]], 1.15, 1)],
    screen: 2.7, start: [.75, 1.5], entry: { x: .56, y: .5, a: half }, lamp: { x: .62, y: 2.9, a: -half },
    seats: [
      ...[PI + .62, PI + 1.1, PI + half, tau - 1.1, tau - .62].map(t => seat(-2.55 + 1.28 * cos(t), 2.75 + 1.28 * sin(t), t + PI, 'まるいソファー', .42, { by: [-2.55 + .62 * cos(t), 2.75 + .62 * sin(t)] })),
      seat(-3.7, 4.3, -.95, 'ひじかけいす', .43, { by: [-3.28, 3.62] }), seat(-2.5, 4.72, -1.55, 'ひじかけいす', .43, { by: [-1.84, 4.3] }), seat(3.75, 4.55, 2.5, 'ひじかけいす', .43, { by: [3.05, 4.3] }),
      ...[.25, 1.95, 3.45, 4.95].map((t, i) => seat(.62 + .72 * cos(t), 4.68 + .72 * sin(t), t + PI, '食卓のいす', .44, { by: [[1.92, 4.9], [-.34, 5.02], [-.66, 4.2], [.95, 3.36]][i] })),
      seat(2.25, 1.35, half, 'ベッド', .58, { recline: true, by: [1.18, 1.75], side: 1 }), seat(3.25, 1.35, half, 'ベッド', .58, { recline: true, by: [4.2, 2.95], side: -1 }),
      ...[1.1, 1.1 + tau / 3, 1.1 - tau / 3].map(t => seat(-2.75 + .48 * cos(t + PI), 7.05 + .48 * sin(t + PI), t, '専用の湯', .02, { by: [-1.34, 7.42], bath: true })),
      lounger(.9, 7.1, 1), lounger(2.9, 7.2, -1),
    ],
    boxes: [[-.12, .12, 0, 2.7, 2.8], [-4.6, -4.06, .86, 4.54, .36], [1.08, 4.42, 0, .58, 1.3], [1.5, 4.0, .5, 2.5, .6], [2.0, 3.5, 2.4, 2.84, .4], [-1.72, -1.22, 6.0, 7.0, .2], [.58, 1.22, 6.18, 8.04, .35], [2.58, 3.22, 6.26, 8.14, .35]],
    rounds: [...Array.from({ length: 9 }, (_, i) => { const t = PI + .42 + (PI - .84) * i / 8; return [-2.55 + 1.45 * cos(t), 2.75 + 1.45 * sin(t), .42, .78] }), [-2.55, 3.1, .34, .35], [-3.25, 5.02, .20, .44], [-3.7, 4.3, .46, .74], [-2.5, 4.72, .46, .74], [3.75, 4.55, .46, .74], [3.1, 5.0, .17, .46], [.62, 4.68, .5, .74], ...[.25, 1.95, 3.45, 4.95].map(t => [.62 + .72 * cos(t), 4.68 + .72 * sin(t), .30, .7]), [4.2, 5.4, .26, 1.2], [-4.05, .55, .17, 1.9], [-2.75, 7.05, 1.06, .53]],
  },
]
function radian(d) { return d * PI / 180 }
// The easel stands in the light of the window; its stool, its little table and where the brush works.
function easel() {
  const x = -.55, y = 5.05, a = radian(287), q = at(x, y, a), [sx, sy] = q(.80, -.10), [tx, ty] = q(.18, .86)
  return { x: sx, y: sy, a: a + PI, by: q(1.02, .42), rounds: [[sx, sy, .18, .65], [tx, ty, .27, .66]], canvas: { x, y, a } }
}
export const studio = easel().canvas
export const stayOf = room => stays.find(s => s.room === room)

export const toRoom = (s, x, y) => ({ x: x - s.mid[0], z: -(y - s.mid[1]) })
export const fromRoom = (s, x, z) => ({ x: x + s.mid[0], y: s.mid[1] - z })
export const dirOf = a => a + half
// The balcony of a room with its plants, from the floor to above the head: what the room itself draws. The round
// terrace is drawn larger by the house than by the room. brim: the half axes of its outer edge; side: the walls between two.
export const brim = { a: bow.a + 3.1, b: bow.b + 3.6 }, side = .4
export const balcony = (s, x, y, z) => z > -.6 && z < 2.6 && (s.areas ? x > s.walls[0] - side && x < s.walls[1] + side && y < s.eye[1] + 1.3 : x > -side && y > bow.back - .5 && (x / brim.a) ** 2 + (max(0, y) / brim.b) ** 2 < 1)
export const toHouse = (s, x, y) => ({ u: x + s.house.u, v: y + s.house.v })

// Where one may walk. `shut`: the paper doors of 204 are closed.
export function onFloor(s, x, y, r = 0, shut = false) {
  const through = s.gates.some(g => { const dx = x - g.x, dy = y - g.y, along = dx * cos(g.a) + dy * sin(g.a), over = dy * cos(g.a) - dx * sin(g.a); return abs(along) < g.w / 2 - .05 - r && abs(over) < .4 + r })
  if (through) return true
  if (s.areas) return s.areas.some(([x0, x1, y0, y1]) => x > x0 + r && x < x1 - r && y > y0 + r && y < y1 - r)
  if (x < r || y < bow.back + r) return false
  if (!inOval(x, y, r + .05)) return !inOval(x, y, -.06 - r) && inOval(x, y, -1.1 + r) // the terrace
  if (inOval(x, y, bow.deep + r + .05) || !inOval(x, y, bow.deep - r - .05)) return true
  // Between the room and the veranda: where no paper stands, and not through a post.
  const k = halfAt(x, y)
  if (k < 0) return y < -r - .05
  if ((shut ? !shoji.free.includes(k) : shoji.open.includes(k))) return false
  const t = atan2(x / (bow.a - bow.deep), y / (bow.b - bow.deep)), clear = i => { const [px, py] = oval(half * i / halves, bow.deep); return hypot(x - px, y - py) }
  const shutAt = i => i < 0 || i >= halves || (shut ? !shoji.free.includes(i) : shoji.open.includes(i))
  const i = floor(t / half * halves)
  for (const j of [i, i + 1]) if ((j % 2 === 0 || shutAt(j - 1) || shutAt(j)) && clear(j) < r + .05) return false
  return true
}

// Where the light switch, the door and the movable things are: [where one stands, what it does]
export const things = {
  202: [{ x: -.42, y: 3.95, a: PI, does: 'veil', label: ['寝台の幕を閉める', '寝台の幕を開ける'] }],
  204: [{ x: 4.6, y: 6.0, a: .7, does: 'shoji', label: ['障子を閉める', '障子を開ける'] }],
  301: [], 501: [],
}
// Hands of the three clocks over the chart table: the town, and two ports far away.
export const clocks = [[-.42, .16, 0], [.02, .13, 9], [.38, .13, -8]].map(([d, r, shift]) => ({ x: 2.22, y: 6.35 + d, z: 1.62, r, shift }))
export const bath = { x: -2.75, y: 7.05, r: .868, level: .45 }
export const hearth = { x: -4.5, y0: 1.8, n: 20, step: .095, z: .67 }
export const disc = { x: -2.55, z: 1.52, r: .88 }
