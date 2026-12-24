// The jump button of the athletics ground. It takes the press itself, not the release,
// so that the timing is the runner's own. Space and a tap on the picture do the same.
const words = { ready: 'ジャンプ', nice: 'ナイス！', clear: 'クリア', miss: 'おっと！' }

export function hurdleRun(arena, { player, clock, busy }) {
  const button = document.createElement('button')
  button.id = 'jump'
  button.hidden = true
  button.innerHTML = '<b></b><small></small>'
  document.body.append(button)
  const [word, tally] = button.children, dock = document.getElementById('dock')
  let shown = '', foot = 0
  const jump = () => arena.jump(player, clock())
  button.onpointerdown = e => {
    e.preventDefault()
    e.stopPropagation()
    jump()
  }
  // A keyboard or a screen reader presses without a pointer.
  button.onclick = e => { if (!e.detail) jump() }
  return {
    jump,
    // Space belongs to the jump on the lanes; elsewhere it still dances.
    ready: () => arena.near(player) && !player.seat && !busy(),
    racing: () => arena.racing() && !busy(),
    tick(time) {
      const show = arena.racing() && !busy()
      if (button.hidden === show) button.hidden = !show
      if (!show) return
      const { mark, marked, clear = 0, met = 0 } = arena.race, kind = mark && time - marked < .55 ? mark : 'ready', text = kind + clear + '/' + met
      if (text !== shown) {
        shown = text
        button.className = kind
        word.textContent = words[kind]
        tally.textContent = met ? clear + ' / ' + met + '台' : matchMedia('(hover:none)').matches ? 'ハードルの手前で押す' : 'ハードルの手前で押す（Space）'
      }
      const low = innerHeight - dock.getBoundingClientRect().top + 12
      if (Math.abs(low - foot) > 1) button.style.bottom = (foot = low) + 'px'
    },
  }
}
