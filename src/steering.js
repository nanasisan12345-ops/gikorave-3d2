// Which way the keys walk. In a narrow place the camera may have to stand
// somewhere else than straight behind `yaw`. A held key keeps its heading while
// that happens; a newly pressed one follows the picture as it is on screen. A stick moves all the time: `turn`
// says when it was pointed somewhere else.
export function createSteering() {
  let keys = '', aside = 0
  return function steer(right, back, yaw, shown = yaw, turn) {
    const now = turn === undefined ? right + ',' + back : 'stick ' + turn
    if (now !== keys) {
      const off = Math.atan2(Math.sin(shown - yaw), Math.cos(shown - yaw))
      // Straight along the street as long as the view is as good as straight.
      aside = Math.abs(off) < .3 ? 0 : off
      keys = now
    }
    const a = yaw + aside
    return { x: right * Math.cos(a) + back * Math.sin(a), z: back * Math.cos(a) - right * Math.sin(a) }
  }
}
