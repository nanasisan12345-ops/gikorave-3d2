// The measures of the five rooms and the lobby of 星空シネマ. The game and the Blender scripts
// (tools/blender/cinema_*.py, through node) read the same numbers. Room coordinates: x right,
// y up, z to the entrance; the screen is at the far end, -z. Metres.
const back = Math.PI
// `edges`: every one along z is a step up from the floor before it. A seat stands on the level of its place.
const level = (edges, rise, z) => edges.filter(e => z > e).length * rise
const rows = (list, kind, model) => list.flatMap(([z, places]) => places.map(x => ({ x, z, dir: back, kind, model })))
const both = list => [...list.map(x => -x).reverse(), ...list]
const place = room => ({ ...room, seats: room.seats.map(s => ({ y: level(room.edges, room.rise, s.z), ...s })) })

export const plans = [
  // 1 星の劇場: a palace of the twenties, open to the stars.
  place({
    w: 14, d: 15, high: 6.5, edges: [-2.05, -.7, .65, 2, 3.35], rise: .2,
    screen: { x: 0, y: 3.05, z: -6.9, w: 8, h: 4.5, eye: 3.1 }, stage: { front: -4.75, high: .55 },
    seats: rows([[-2.55, both([1.36, 2.34, 3.32])], [-1.2, both([1.36, 2.34, 3.32])], [.15, both([1.36, 2.34, 3.32, 4.3])], [1.5, both([1.36, 2.34, 3.32, 4.3])], [2.85, both([1.36, 2.34, 3.32, 4.3])]], '映画館の椅子', 'star'),
    // The rail behind the last row: [x, z, width, depth, height].
    blocks: [[-2.83, 3.62, 3.9, .16, 1], [2.83, 3.62, 3.9, .16, 1]],
    start: 5.9, zoom: [6.6, 7.6],
  }),
  // 2 オービット: a ship. A great curved screen before steep rows.
  place({
    w: 18, d: 20, high: 10, edges: [-2.3, -.8, .7, 2.2, 3.7], rise: .36,
    screen: { x: 0, y: 4.9, z: -8.6, w: 14, h: 7.875, bend: 1, eye: 4.6 }, stage: { front: -7.4, high: .5 },
    seats: rows([-3, -1.5, 0, 1.5, 3, 4.5].map(z => [z, both([.52, 1.56, 2.6, 4.9, 5.94])]), 'リクライニング席', 'orbit'),
    blocks: [[-1.85, 5.5, 3, .16, 1], [1.85, 5.5, 3, .16, 1], [-5.4, 5.5, 2.3, .16, 1], [5.4, 5.5, 2.3, .16, 1]],
    start: 8, zoom: [7.6, 8.6],
  }),
  // 3 ソファシアター: somebody's living room. No two places alike.
  place({
    w: 10, d: 9, high: 3.6, edges: [.95], rise: .24,
    screen: { x: 0, y: 1.78, z: -4.3, w: 4.6, h: 2.5875, eye: 1.78 }, stage: { front: -3.9, high: .4 },
    seats: [
      ...[[-1.8, -1.75, .12, '#e8b23c'], [0, -1.95, 0, '#d9637c'], [1.8, -1.75, -.12, '#3f9d94']].map(([x, z, turn, color]) => ({ x, z, dir: back + turn, kind: 'クッション', model: 'bean', color, height: .34, forward: .62, size: [.8, .7] })),
      ...[[-3.35, -1.72, .3, '#6f9ed0'], [3.35, -1.72, -.3, '#e07a3c']].map(([x, z, turn, color]) => ({ x, z, dir: back + turn, kind: 'スツール', model: 'pouf', color, height: .44, forward: .62, size: [.66, .66] })),
      ...[-2.86, -2.15, -1.44].map((x, i) => ({ x, z: -.15, dir: back, kind: 'ソファ', model: i === 1 && 'long', height: .46, forward: .82, size: [.72, .8] })),
      ...[1.44, 2.15].map((x, i) => ({ x, z: -.15, dir: back, kind: 'ソファ', height: .46, forward: .82, size: [.74, .8] })),
      { x: 3.72, z: -.05, dir: back - .22, kind: 'ひじかけ椅子', model: 'wing', height: .46, forward: .78, size: [.82, .8] },
      { x: -4.05, z: 1.95, dir: back + .2, kind: 'ひじかけ椅子', model: 'tub', color: '#d98ba0', height: .46, forward: .74, size: [.76, .7] },
      ...[-2.8, -2.05, -1.3].map((x, i) => ({ x, z: 1.85, dir: back, kind: 'ソファ', model: i === 1 && 'cord', height: .46, forward: .82, size: [.76, .8] })),
      ...[1.4, 2.15].map((x, i) => ({ x, z: 1.85, dir: back, kind: 'ソファ', height: .46, forward: .82, size: [.76, .8] })),
      { x: 3.75, z: 1.95, dir: back - .2, kind: 'ひじかけ椅子', model: 'tub', color: '#7fb069', height: .46, forward: .74, size: [.76, .7] },
    ],
    // Sofas for two stand between their places.
    pieces: [{ x: 1.795, z: -.15, model: 'love' }, { x: 1.775, z: 1.85, model: 'patch' }],
    blocks: [[-4.62, .2, .62, 1.3, .9], [4.55, -3.1, .7, .7, 1.4], [-4.5, -3.1, .8, .8, 1.4], [4.62, 1.0, .5, .5, .7]],
    start: 3.5, zoom: [5.4, 6.2],
  }),
  // 4 名画座 ゆうなぎ: a long wooden house by the sea, sixty years old.
  place({
    w: 9, d: 13, high: 4.2, edges: [-1.95, -.65, .65, 1.95], rise: .1,
    screen: { x: 0, y: 2.32, z: -6.2, w: 5.2, h: 2.925, eye: 2.3 }, stage: { front: -5.1, high: .5 },
    seats: rows([-2.6, -1.3, 0, 1.3, 2.6].map(z => [z, both([.92, 1.7, 2.48])]), '白いカバーの席', 'yunagi'),
    blocks: [[-3.9, 5.2, .7, 1.2, 1], [3.95, 4.9, .6, 1.6, .5]],
    start: 5.2, zoom: [6, 7],
  }),
  // 5 黒猫館: the hall of a house on a hill where nobody has lived for long.
  place({
    w: 11, d: 12, high: 5.2, edges: [-1.7, -.3, 1.1], rise: .12,
    screen: { x: 0, y: 2.72, z: -5.6, w: 5.8, h: 3.2625, eye: 2.6 }, stage: { front: -4.5, high: .5 },
    seats: [
      [-3.3, -2.4, .10, 'high'], [-2.25, -2.32, -.05, 'round'], [-1.2, -2.42, .04, 'high'], [1.22, -2.35, -.06, 'wing'], [2.3, -2.42, .03, 'round'], [3.32, -2.36, -.12, 'high'],
      [-3.25, -1.0, .06, 'wing'], [-2.2, -1.05, .12, 'high'], [1.18, -1.0, -.04, 'round'], [2.25, -.95, -.08, 'high'], [3.3, -1.02, .02, 'wing'],
      [-3.32, .42, .02, 'round'], [-2.24, .4, -.05, 'wing'], [-1.18, .38, .09, 'high'], [1.2, .42, .03, 'high'], [2.24, .4, -.10, 'wing'],
      [-3.28, 1.82, .14, 'high'], [-2.2, 1.8, .03, 'round'], [-1.2, 1.8, -.06, 'wing'], [1.2, 1.82, .05, 'round'], [2.26, 1.8, -.03, 'high'], [3.3, 1.8, -.15, 'round'],
    ].map(([x, z, turn, model]) => ({ x, z, dir: back + turn, kind: '古い椅子', model, height: .48, forward: .72 })),
    blocks: [[-5.05, .9, .9, 2.3, 1.5], [5.05, 3.6, .8, .8, 2.3], [-3.6, 4.9, 1.7, .6, .6]],
    start: 4.6, zoom: [6, 7],
  }),
]
const half = Math.PI / 2
// The lobby. `gates`: the doors of the five rooms, [x, z, the way they look]; `cases`: the posters beside them.
export const lobby = {
  w: 13, d: 12, high: 5.2, start: 4.5, zoom: [6.6, 7.6],
  gates: [[-4.15, -6, 0], [0, -6, 0], [4.15, -6, 0], [6.5, -2.75, -half], [6.5, 1.75, -half]],
  cases: [[-2.05, -6, 0], [2.05, -6, 0], [6.03, -6, 0], [6.5, -.5, -half], [6.5, 3.98, -half]],
  board: { y: 4.14, z: -5.72, w: 6.3, h: 1.97 },
  stand: { x: -4.5, z: .1, keeper: -5.52, step: .3 },
  settee: { x: 3.1, z: 3.0, r: .98 }, seats: 8,
}
export const levelOf = (room, z) => level(room.edges, room.rise, z)
