import { drawFigure } from './avatar.js'
import { characters } from './characters.js'
import { plain, wardrobe, outfitKey, restoreOutfit } from './outfit.js'

export function closet(player, panel, refresh, toast) {
  const $ = id => document.getElementById(id)
  const apply = values => {
    player.outfit = values.some(Boolean) ? values : undefined
    refresh()
  }
  apply(restoreOutfit())
  function open() {
    const draft = [...(player.outfit || plain)]
    let turn = 0
    panel('着せ替え', `<div id="closet">
      <div class="mirror"><button id="lookLeft" aria-label="左に回す">◀</button>
        <canvas id="look" width="384" height="448"></canvas>
        <button id="lookRight" aria-label="右に回す">▶</button>
        <strong id="lookName"></strong>
      </div>
      ${player.robe ? '<p class="keeperNote">いまは管理人の姿です。着せ替えは、おさいふで「ふだんの姿に戻る」を押すと見えます。</p>' : ''}<div id="garments"></div>
      <div class="tailor"><button id="outfitReset">リセット</button><button id="outfitRandom">ランダム</button>
        <button id="outfitSave">保存</button></div></div>`)
    const look = $('look')
    function update(delta = 0) {
      turn = (turn + delta + 4) % 4
      drawFigure(look.getContext('2d'), player.avatar, 0, turn % 2 !== 0, false, turn === 2, null, draft.some(Boolean) ? draft : undefined)
      look.style.transform = turn === 3 ? 'scaleX(-1)' : ''
      $('lookName').textContent = characters[player.avatar].name + '　' + ['正面','右向き','後ろ','左向き'][turn]
      for (const b of $('garments').querySelectorAll('button'))
        b.setAttribute('aria-pressed', String(draft[b.dataset.slot] === Number(b.value)))
    }
    wardrobe.forEach(([title, list, colors], slot) => {
      const group = document.createElement('fieldset')
      const legend = document.createElement('legend')
      legend.textContent = title
      group.append(legend)
      list.forEach((name, index) => {
        const b = document.createElement('button')
        b.dataset.slot = slot
        b.value = index
        b.title = name
        b.setAttribute('aria-label', title + '・' + name)
        if (colors?.[index]) {
          b.className = 'swatch'
          b.style.setProperty('--swatch', colors[index])
        } else b.textContent = name
        b.onclick = () => { draft[slot] = index; update() }
        group.append(b)
      })
      $('garments').append(group)
    })
    $('lookLeft').onclick = () => update(-1)
    $('lookRight').onclick = () => update(1)
    let start
    look.onpointerdown = e => { start = e.clientX; look.setPointerCapture(e.pointerId) }
    look.onpointermove = e => {
      if (look.hasPointerCapture(e.pointerId) && Math.abs(e.clientX - start) > 32) {
        update(Math.sign(e.clientX - start))
        start = e.clientX
      }
    }
    $('outfitReset').onclick = () => { draft.fill(0); update() }
    $('outfitRandom').onclick = () => {
      wardrobe.forEach(([, list], i) => { draft[i] = Math.floor(Math.random() * list.length) })
      update()
    }
    $('outfitSave').onclick = () => {
      apply(draft)
      $('modal').close()
      try {
        localStorage.setItem(outfitKey, JSON.stringify(draft))
        toast('着せ替えを保存しました')
      } catch {
        toast('保存できないため、今回はこの姿で遊べます')
      }
    }
    update()
  }
  $('dress').onclick = open
  return open
}
