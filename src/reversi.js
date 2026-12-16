// Row-major from the north-west corner. 1 is black, 2 is white.
export function opening() {
  const cells = Array(64).fill(0)
  cells[27] = cells[36] = 2
  cells[28] = cells[35] = 1
  return cells
}

export const startGame = () => ({ cells:opening(), turn:1, ply:0, last:-1, passed:0, flips:[] })
export function score(cells) {
  const counts = [0,0,0]
  for (const color of cells) counts[color]++
  return counts
}
const directions = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]
export function captures(cells, turn, at) {
  if (!Number.isInteger(at) || cells[at]!==0 || (turn!==1 && turn!==2)) return []
  const flips = []
  for (const [dx,dy] of directions) {
    const start = flips.length
    let x = at%8+dx, y = Math.floor(at/8)+dy
    while (x>=0 && x<8 && y>=0 && y<8 && cells[y*8+x]===3-turn) {
      flips.push(y*8+x)
      x+=dx
      y+=dy
    }
    if (x<0 || x>=8 || y<0 || y>=8 || cells[y*8+x]!==turn) flips.length = start
  }
  return flips
}
export function options(cells,turn) {
  const choices = []
  for (let i=0;i<64;i++) if (captures(cells,turn,i).length) choices.push(i)
  return choices
}
export function move(game, at) {
  const { turn, ply } = game
  const flips = captures(game.cells,turn,at)
  if (!flips.length) return null
  const cells = [...game.cells]
  cells[at] = turn
  for (const i of flips) cells[i] = turn
  const next = options(cells,3-turn).length ? 3-turn : options(cells,turn).length ? turn : 0
  return { cells,turn:next,ply:ply+1,last:at,flips,passed:next===turn ? 3-turn : 0 }
}

const values = [
  125,-23,15,6,6,15,-23,125,
  -23,-44,-5,-4,-4,-5,-44,-23,
  15,-5,7,1,1,7,-5,15,
  6,-4,1,1,1,1,-4,6,
]
function evaluate(game,color) {
  const {cells,turn} = game
  const counts = score(cells)
  const diff = counts[color]-counts[3-color]
  if (!turn) return Math.sign(diff)*10000+diff
  if (counts[0]<9) return diff*3+(turn===color?1:-1)*options(cells,turn).length
  let total = 0
  cells.forEach((v,i)=>{
    if (v) total += (v===color?1:-1)*values[i<32 ? i : 63-i]
  })
  return total + (turn===color?1:-1)*options(cells,turn).length*4
}
export function choose(game,level,random=Math.random) {
  const legal = options(game.cells,game.turn)
  if (!level) return legal[Math.floor(random()*legal.length)]
  let best = -Infinity, choice
  for (const at of legal) {
    const next = move(game,at)
    let rating = next.flips.length
    if (level>=2) {
      const replies = options(next.cells,next.turn)
      rating = !replies.length || next.turn===game.turn ? evaluate(next,game.turn) :
        Math.min(...replies.map(i=>evaluate(move(next,i),game.turn)))
    }
    rating += random()*.1
    if (rating>best) { best=rating; choice=at }
  }
  return choice
}
