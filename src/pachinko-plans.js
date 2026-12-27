// The three boards in millimetres, x to the right, y up, middle of the field at 0/0: the middle
// piece, the pockets, and where the nails stand. How balls move on them is in pachinko-board.js.
// The Blender models in tools/blender/pachinko.py use the same numbers.
export const R = 210, ball = 5.5, pin = .95
// Inner rail on the left: up to there the way of a shot, on the field side a wall.
export const rail = { inner: 192, from: 226, exit: 141, blend: 118 }
// The rubber at the end of the outer rail.
export const rubber = { angle: 33 }

const both = list => list.flatMap(([x, y]) => [[-x, y], [x, y]])
const line = (y, ...xs) => xs.map(x => [x, y])
// Nails so close that a ball rolls over them; a gap lets the slow ones through.
const lane = (x0, y0, x1, y1, ...gaps) => {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7)
  return Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]).filter(([x]) => !gaps.some(([p, q]) => x > p && x < q))
}
const span = (a, b, x) => a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])
const cut = (a, b, x, w) => [...lane(...a, x - w / 2, span(a, b, x - w / 2)), ...lane(x + w / 2, span(a, b, x + w / 2), ...b)]
const flip = list => list.map(([x, y]) => [-x, y])

// Where the nails are bent to. The middle values were found by shooting many thousand balls at
// the board, the span is what a hall would do with a hammer. Nothing else makes one day better
// than another: not the draw, only how many balls find the start pocket.
const bends = {
  // The two nails over the start pocket, half their distance. A ball needs 6.5.
  eye: [6.55, 7.6],
  // The hole in the road to it, where slow balls fall through.
  gap: [12.8, 24], gapX: [-86.5, -82.5],
  // What is left between the road and those two nails: always a little more than a ball needs.
  room: [13, 19],
  // How the windmill stands, how wide the side pocket is open.
  wheelX: [-128.4, -127.2], side: [12.9, 13.7], tip: [34, 35.4],
}
const same = { wheelY: -48.9, wall: -59.59 }
const usual = { ...same, eye: 6.9, gap: 13.4, gapX: -84.46, room: 13.57, wheelX: -127.8, side: 13.2, tip: 34.69 }
const roadA = [-112, -52], roadB = set => [-set.eye - set.room, -74], low = set => [-176, set.wall], foot = [-47, -121]
const eyes = set => [[-set.eye, -78], [set.eye, -78]]

// Parts of the nails that more than one board has.
const top = [
  // A few along the top, so that a long shot dances before it drops.
  ...line(172, -56, -30, 0, 30, 56), ...line(152, -44, -15, 15, 44), ...line(160, 80, 100), [92, 142], [112, 136],
]
const offWall = [[-189, -12.7], ...lane(-183, -16, -150, -34.4, [-172, -158])]
const wayOut = [...lane(-150, -112, -98, -138), ...lane(150, -120, 98, -140), ...both(lane(88, -146, 62, -160))]

const screen = { x: 0, y: 40, w: 172, h: 118, roof: 128, side: 97, foot: -38 }
const roof = Array.from({ length: 17 }, (_, i) => {
  const u = i / 8 - 1
  return [u * screen.side, 62 + (screen.roof - 62) * Math.sqrt(1 - u * u * .92) - 18 * Math.abs(u) ** 6]
})
const under = (side, foot) => [[side, foot + 8], [side - 10, foot], [26, -44], [9, -46], [-9, -46], [-26, -44], [-side + 10, foot], [-side, foot + 8]]

// ネコ夏祭り: a festival stage. The classic board with everything in the middle.
export const festival = {
  id: 'festival', screen, bends, same, usual,
  outline: [...roof, ...under(97, -38)],
  // A hole in the left flank leads balls onto the stage above the start pocket.
  warp: { x: -97, y: 12, h: 17 }, gate: { x: -141, y: 9, w: 20 },
  // Mouths: a ball that comes down through one is taken.
  pockets: {
    start: { x: 0, y: -84, w: 15 }, wing: { x: 0, y: -109, w: 15, open: 64 }, great: { x: 0, y: -140, w: 78 },
    sideL: { x: -117.8, y: -97, w: 15 }, sideR: { x: 117.5, y: -93, w: 15 },
  },
  wheels: set => [{ x: set.wheelX, y: set.wheelY, r: 10 }, { x: 128, y: -48, r: 9 }],
  nails: set => [
    // Above the roof on the left: the nails everybody aims at, then a loose field beside the
    // middle piece. No nail stands closer to a wall than a ball is wide.
    [-84, 153], [-98, 146], [-110, 136], [-70, 160], [-121, 122], [-92, 124],
    ...line(107, -104, -131), ...line(90, -113, -138), ...line(73, -138, -157), ...line(56, -112, -131, -150, -167),
    ...line(40, -122, -141, -160), ...line(25, -112, -131, -151), [-129.5, 11], [-152.5, 11], ...line(-1, -113), ...line(-14, -123, -142), [-112, -28],
    // Short rows that turn the balls off the middle piece and off the wall again.
    ...lane(-90, 86, -112, 74), ...lane(-187, 34, -176, 26),
    ...top,
    // The right side: a shot that is too strong ends in the gutter there.
    ...line(118, 104, 126, 148), ...line(100, 98, 115, 137), ...line(82, 108, 127, 146), ...line(64, 118, 137, 156), ...line(46, 112, 131, 150, 168), ...line(28, 122, 141, 160), ...line(10, 112, 131, 150, 170),
    ...line(-8, 122, 141, 160), [112, -20], [148, -30], [172, -26],
    ...offWall,
    // The road to the start pocket, with gaps where slow balls fall through. Its first nail stands
    // so near the windmill that no ball finds a seat between them.
    ...both([[116.2, -51]]),
    ...cut(roadA, roadB(set), set.gapX, set.gap), ...flip(lane(...roadA, ...roadB(set), [-82, -66], [-50, -36])),
    ...eyes(set),
    // Past the small pocket and down to the great one.
    [-182.6, set.wall + 3.2], ...cut(low(set), foot, -117.8, set.side), ...flip(lane(-104, -98, -47, -121)), ...both([[set.tip, -98]]),
    // The right hand side leads outwards.
    ...lane(107, -78, 128, -80), ...lane(140, -84, 164, -98),
    ...wayOut,
  ],
}

// ネコの洋菓子店: a round plate in the middle and a tulip on either side. A ball in a tulip opens
// its petals, the next one shuts them again.
const plate = { r: 96, y: 38 }
const circle = Array.from({ length: 33 }, (_, i) => { const a = (218 - 256 * i / 32) * Math.PI / 180; return [Math.cos(a) * plate.r, plate.y + Math.sin(a) * plate.r] })
export const sweets = {
  id: 'sweets', bends: { ...bends, side: [12.9, 13.7] }, same, usual,
  screen: { x: 0, y: 42, w: 150, h: 103, roof: 134, side: 96, foot: -38 },
  outline: [...circle, [62, -38], [26, -44], [9, -46], [-9, -46], [-26, -44], [-62, -38]],
  warp: { x: -95.6, y: 30, h: 12 }, gate: { x: -141, y: 9, w: 20 },
  pockets: {
    start: { x: 0, y: -84, w: 15 }, wing: { x: 0, y: -109, w: 15, open: 64 }, great: { x: 0, y: -140, w: 78 },
    sideL: { x: -117.8, y: -97, w: 15, tulip: 30 }, sideR: { x: 117.5, y: -93, w: 15, tulip: 30 },
  },
  wheels: set => [{ x: set.wheelX, y: set.wheelY, r: 10 }, { x: -set.wheelX, y: set.wheelY, r: 10 }],
  nails: set => [
    // Beads in bows, like icing on a cake.
    [-70, 160], [-85, 154], [-99, 146], [-112, 135], [-123, 122], [-84, 134], [-97, 123],
    ...line(104, -89, -114, -139), ...line(86, -101, -127, -151), ...line(69, -115, -139, -162), ...line(52, -127, -150, -170),
    ...line(35, -115, -138, -160), ...line(19, -127, -150), [-129.5, 3], [-152.5, 3], ...line(-1, -110), ...line(-15, -121, -142), [-110, -28],
    ...lane(-187, 34, -176, 26),
    ...top,
    ...line(118, 92, 117, 142), ...line(101, 104, 129), ...line(84, 117, 141), ...line(67, 129, 153), ...line(50, 117, 141, 165), ...line(33, 129, 153), ...line(16, 117, 141, 165), ...line(-1, 110, 129, 153),
    ...line(-17, 119, 141), [110, -30],
    ...offWall, ...lane(203, -6, 150, -34.4),
    ...both([[116.2, -51]]),
    ...cut(roadA, roadB(set), set.gapX, set.gap), ...flip(cut(roadA, roadB(set), set.gapX, set.gap)),
    ...eyes(set),
    // Free air over the tulips; a row on each side leads on to the great pocket.
    ...both(lane(99, -104, 56, -127)), ...both([[set.tip, -98]]),
    ...both([[94, -82]]), [-182.6, set.wall + 3.2], ...lane(-176, set.wall, -134, -80), ...lane(200, -56, 126, -80),
    ...both(lane(88, -146, 62, -160)),
  ],
}

// 忍びの黒猫: a castle with a steep roof. Everything that opens lies on the right hand side: with
// a win, the handle has to be turned up.
export const ninja = {
  id: 'ninja', bends, same, usual,
  screen: { x: 0, y: 33, w: 164, h: 112.5, roof: 134, side: 97, foot: -38 },
  outline: [[-97, 84], [-55, 112], [-14, 131], [0, 135], [14, 131], [55, 112], [97, 84], ...under(97, -38)],
  warp: { x: -97, y: 12, h: 17 }, gate: { x: -141, y: 9, w: 20 },
  pockets: {
    start: { x: 0, y: -84, w: 15 }, wing: { x: 137, y: -28, w: 15, open: 54 }, great: { x: 112, y: -112, w: 66 },
    sideL: { x: -117.8, y: -97, w: 15 },
  },
  wheels: set => [{ x: set.wheelX, y: set.wheelY, r: 10 }, { x: 128, y: 62, r: 9 }],
  nails: set => [
    [-78, 157], [-92, 150], [-105, 140], [-116, 128], [-64, 163], [-84, 126], [-100, 114],
    ...line(98, -112, -136), ...line(81, -124, -148), ...line(64, -112, -136, -159), ...line(47, -124, -148, -168),
    ...line(31, -112, -136, -158), ...line(16, -124), [-129.5, 3], [-152.5, 3], ...line(-1, -113), ...line(-15, -123, -142), [-112, -28],
    ...lane(-187, 34, -176, 26),
    ...top,
    // The right hand road: a few nails to dance on, then a chute to the wing.
    ...line(118, 104, 128, 150), ...line(100, 116, 140), ...line(82, 118, 152), ...line(42, 112, 146, 168), ...line(24, 128, 152),
    ...lane(203, 10, 166, -16), ...lane(103, 2, 110, -16),
    // Past the shut wing and into the great pocket.
    ...lane(197, -52, 156, -88), ...lane(98, -54, 86, -92),
    ...offWall,
    [-116.2, -51],
    ...cut(roadA, roadB(set), set.gapX, set.gap), ...flip(lane(-66, -63, ...roadB(set), [-50, -36])),
    ...eyes(set),
    [-182.6, set.wall + 3.2], ...cut(low(set), foot, -117.8, set.side), [-set.tip, -98], [set.tip, -98],
    ...lane(-150, -112, -98, -138), ...lane(-88, -146, -62, -160), ...line(-112, -20, 20), ...line(-132, -40, 0, 40), ...line(-152, -20, 20),
  ],
}
export const plans = [festival, sweets, ninja]
