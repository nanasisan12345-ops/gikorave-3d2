// Small things made of what lay on the beach. `parts`: what goes into it. `board`: where the pieces
// belong, on a board 200 wide and 150 high, `s` being their size and `r` their turn in degrees. Ids
// are kept in the purse: an id never changes, new ones go to the end.
export const crafts = [
  { id: 'bracelet', name: '貝がらのブレスレット', base: 13, about: '編んだひもに、小さな貝をならべて', board: [['spiral', 48, 62, 30, -28], ['white', 73, 88, 33, -14], ['scallop', 100, 96, 38, 0], ['white', 127, 88, 33, 14], ['spiral', 152, 62, 30, 28]] },
  { id: 'earring', name: 'さくら貝のイヤリング', base: 16, about: '左右の色をそろえるのがコツ', board: [['white', 66, 56, 24, 0], ['sakura', 66, 92, 42, 0], ['white', 134, 56, 24, 0], ['sakura', 134, 92, 42, 0]] },
  { id: 'frame', name: '流木の写真立て', base: 16, about: '流木を四角に組んで、ヒトデをひとつ', board: [['wood', 100, 24, 96, 0], ['wood', 100, 126, 96, 0], ['wood', 52, 75, 88, 90], ['wood', 148, 75, 88, 90], ['star', 146, 120, 36, 18]] },
  { id: 'chime', name: '貝の風鈴', base: 20, about: '風が吹くと、からころ鳴る', board: [['wood', 100, 26, 118, 0], ['scallop', 58, 84, 38, 0], ['scallop', 100, 104, 38, 0], ['scallop', 142, 84, 38, 0], ['green', 100, 66, 24, 0]] },
  { id: 'urchin', name: 'ウニのからのランプ', base: 21, about: '小さな穴から、光がこぼれる', board: [['wood', 100, 124, 110, 0], ['urchin', 74, 84, 52, 0], ['urchin', 128, 90, 44, 0]] },
  { id: 'lamp', name: 'シーグラスのランプ', base: 26, about: '重ねて貼ると、色がにじむ', board: [['green', 78, 104, 40, -12], ['blue', 120, 108, 40, 10], ['blue', 82, 66, 38, 14], ['green', 120, 68, 38, -8]] },
  { id: 'pendant', name: '赤いしずくのペンダント', base: 38, about: '赤いシーグラスを主役に', board: [['cowrie', 100, 54, 34, 0], ['red', 100, 98, 46, 0], ['spiral', 66, 40, 22, -30], ['spiral', 134, 40, 22, 30]] },
  { id: 'mobile', name: '浮き玉のモビール', base: 46, about: 'ゆらゆら回る、窓辺の海', board: [['wood', 100, 22, 124, 0], ['float', 100, 84, 58, 0], ['star', 50, 92, 38, -12], ['star', 150, 92, 38, 12]] },
].map(c => ({ ...c, parts: c.board.reduce((n, [id]) => ({ ...n, [id]: (n[id] ?? 0) + 1 }), {}) }))
export const craftOf = id => crafts.find(c => c.id === id)
export const craftMost = 20
// The bench stands in the harbour shop. Selling is up to the other shops of the town.
export const benchRoom = 'door36'
export const made = v => (Array.isArray(v) ? v : []).filter(c => Number.isSafeInteger(c?.no) && c.no > 0 && craftOf(c.id) && [1, 2, 3].includes(c.stars)).slice(-craftMost).map(({ no, id, stars }) => ({ no, id, stars }))
export const lacks = (c, basket) => Object.entries(c.parts).filter(([id, n]) => (basket[id] ?? 0) < n).map(([id, n]) => [id, n - (basket[id] ?? 0)])
export const worth = [0, .8, 1, 1.3]

// How well the pieces lie: the mean distance from their places in units of the board.
export const starsFor = off => off < 3.2 ? 3 : off < 7 ? 2 : 1
// Quickest anybody can lay so many pieces.
export const atLeast = c => c.board.length * 450
