// What drink does to the guest's own screen: a warm haze, a slow sway, heavy eyelids, and a
// small tag in the corner that tells how far it has gone.
import { dizzy, drunkenness, eyelids, hiccup, stages, stagger, sway } from './tipsy.js'

const $ = id => document.getElementById(id)
const key = 'gikorave-sway', amounts = [['ふつう', 1], ['ひかえめ', .4], ['なし', 0]]

export function tipsyView({ player, panel, modal, toast, sound }) {
  const state = drunkenness(), tag = $('tipsyTag'), veil = $('tipsyVeil')
  let kept = 0, was = 0, hic = 0, dozed = 0
  try { kept = Math.max(0, Math.min(2, Number(localStorage.getItem(key)) || 0)) } catch {}
  const words = ['酔いがさめた', 'ほろ酔い。からだがぽかぽかしてきた', '酔いがまわってきた。足もとに気をつけて', '飲みすぎたみたい……。お水をもらおう']
  function about() {
    const minutes = Math.max(1, Math.round(state.left() / 60))
    panel(stages[state.stage].name, `<p>${words[state.stage] || ''}</p><p>あと${minutes}分くらいでさめます。バーでお水を飲むと早くさめます。</p><h3>酔ったときの画面の揺れ</h3><div class="roomGrid" id="swayChoice"></div>`)
    amounts.forEach(([name], i) => {
      const b = document.createElement('button')
      b.textContent = name
      b.setAttribute('aria-pressed', i === kept)
      b.onclick = () => {
        kept = i
        try { localStorage.setItem(key, i) } catch {}
        modal.close()
      }
      $('swayChoice').append(b)
    })
  }
  tag.onclick = about
  return {
    state,
    // Before the feet move: x and z are what the keys ask for.
    walk(time, x, z, left = Infinity) {
      if (!dizzy(state.level)) return { x, z, pace: 1 }
      const { turn, pace } = stagger(time, state.level), a = turn * Math.min(1, left), c = Math.cos(a), s = Math.sin(a)
      return { x: x * c - z * s, z: x * s + z * c, pace }
    },
    camera(camera, time) {
      const much = amounts[kept][1]
      if (!much || !dizzy(state.level)) return
      const s = sway(time, state.level), jump = hiccup(time, player.phase ?? 0, state.stage)
      camera.translateX(s.side * much)
      camera.rotateY(s.yaw * much)
      camera.rotateX((s.pitch + .010 * jump) * much)
      camera.rotateZ(s.roll * much)
      camera.updateMatrixWorld()
    },
    // playing: seen from behind the player, not at a machine or through a lens.
    tick(time, dt, playing) {
      state.tick(dt)
      const { level, stage } = state
      player.tipsy = stage || undefined
      if (stage !== was) {
        if (stage > was || !stage) toast(words[stage], stage < 3)
        was = stage
      }
      tag.hidden = !stage
      if (stage) {
        const name = stages[stage].name
        if (tag.lastElementChild.textContent !== name) tag.lastElementChild.textContent = name
        tag.dataset.stage = stage
        tag.style.setProperty('--full', Math.min(1, level / 6.6).toFixed(2))
      }
      const on = playing && level > .5
      veil.hidden = !on
      if (on) {
        veil.style.setProperty('--warm', (Math.min(1, level / 5) * (.86 + .14 * Math.sin(time * 1.3))).toFixed(3))
        veil.style.setProperty('--lid', eyelids(time, level).toFixed(3))
      }
      const now = hiccup(time, player.phase ?? 0, stage)
      if (now && !hic && playing) sound()?.hic()
      hic = now
      // Nodding off on the stool.
      if (stage === 3 && player.seat && !player.gesture && player.action === 'sit' && time > dozed && time - (player.biteAt || 0) > 5) {
        dozed = time + 7
        player.gesture = { id: 'sleepy', start: time }
      }
    },
    clear() { state.clear() },
  }
}
