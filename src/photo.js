import { swimY } from './swimming.js'
import { bedAt, riseAt } from './reef-plan.js'
import { T } from './art.js'
import { clubStage, footHeight, inTunnel, isUnder, lighthouseDeck, tunnel } from './town.js'
import { photoFriends } from './gestures.js'
import { walk } from './ai/life.js'
import { outputSize, photoDate, photoFilename } from './photo-layout.js'

const $ = id => document.getElementById(id)
const clamp = T.MathUtils.clamp
const subject = person => {
  const seat = person.seat || person.life?.seat
  const { x, z } = person.photo?.visitor || seat || person
  const floor = person.swim ? swimY(person.swim) : person.gallery ? lighthouseDeck.y : person.dj ? clubStage.djHeight : !seat && !person.photo?.visitor && isUnder(person) ? tunnel.level : footHeight(x,z)
  return new T.Vector3(x, floor + (seat?.y || 0) + 0.86, z)
}

// Only the WebGL scene, opted-in names and locally staged captions go into the file.
// Never sample chat, broadcast video, or other DOM content.
function decorate(c, date, place) {
  const { width, height } = c.canvas
  const scale = width / innerWidth
  c.save()
  c.scale(scale, scale)
  function label(text, x, y, background, color, size) {
    c.font = 'bold ' + size + 'px sans-serif'
    const w = c.measureText(text).width + 20, h = size + 12
    x = clamp(x, w / 2 + 3, innerWidth - w / 2 - 3)
    c.fillStyle = background
    c.beginPath()
    c.roundRect(x - w / 2, y - h / 2, w, h, h / 2)
    c.fill()
    c.fillStyle = color
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, x, y)
  }
  for (const tag of document.querySelectorAll('#labels .tag:not([hidden])')) {
    const name = tag.querySelector('span'), bubble = tag.querySelector('p')
    if ($('printNames').checked && !name.hidden) {
      const r = name.getBoundingClientRect()
      label(name.textContent, r.x + r.width / 2, r.y + r.height / 2, '#152033d9', '#fff7e5', 12)
    }
    if (tag.hasAttribute('data-speech') && !bubble.hidden) {
      const r = bubble.getBoundingClientRect()
      label(bubble.textContent, r.x + r.width / 2, r.y + r.height / 2, '#fffaf3', '#142239', 14)
    }
  }
  c.restore()
  const imprint = [
    $('printLogo').checked && 'gikorave-3d2', $('printDate').checked && photoDate(date).slice(0, 10),
    $('printPlace').checked && place,
  ].filter(Boolean).join('   /   ')
  if (imprint) {
    const size = Math.min(width * 0.027, Math.max(15, Math.min(width, height) * 0.023))
    c.font = '600 ' + size + 'px sans-serif'
    c.textAlign = 'right'
    c.fillStyle = '#fffdf6'
    c.shadowColor = '#0f172c'
    c.shadowBlur = size / 4
    c.shadowOffsetY = size / 12
    c.fillText(imprint, width - size, height - size, width - size * 2)
  }
}

export function photoMode({ renderer, scene, camera, player, nearby, toast, cancelInput, ground, orders }) {
  const tools = document.createElement('section')
  tools.id = 'photoTools'
  tools.hidden = true
  tools.innerHTML = `
  <div class="photoBar glass">
    <button id="photoExit">戻る</button><button id="photoAdjust" aria-expanded="true">調整</button>
    <button id="photoClean" title="画面をタップすると操作に戻ります">全画面で見る</button>
    <button id="snap" title="PNGで保存"><i></i>撮影</button>
  </div>
  <div class="glass" id="photoSettings">
    <div id="photoTabs"><button>カメラ</button><button>ポーズ</button><button>保存設定</button></div>
    <div class="photoTab">
      <small>ドラッグで回転、2本指で移動・拡大</small>
      <label>画角<input id="fov" type="range" min="24" max="90"></label>
      <label>距離<input id="distance" type="range" min="1.5" max="24" step=".05"></label>
      <label>左右<input id="pan" type="range" min="-7" max="7" step=".05"></label>
      <label>高さ<input id="raise" type="range" min="-4" max="6" step=".05"></label>
      <button id="photoReset">元の構図に戻す</button>
    </div>
    <div class="photoTab" hidden>
      <label>被写体<select id="subject"></select></label>
      <button id="center">この人を中心にする</button>
      <label>ポーズ<select id="pose"><option value="">そのまま</option><option value="idle">立つ</option>
        <option value="sit">座る</option><option value="dance">踊る</option><option value="wave">手を振る</option>
        <option value="peace">ピース</option></select></label>
      <label>表情<select id="face"><option value="">自然</option><option value="smile">にっこり</option>
        <option value="eyes">目を閉じる</option></select></label>
      <label>吹き出し<select id="speech"><option value="">なし</option><option>はい、チーズ！</option>
        <option>またね！</option><option>わーい！</option><option>♪</option><option>〜 休憩中 〜</option></select></label>
      <label>カメラ目線<input id="front" type="checkbox"></label>
      <small>ポーズと吹き出しは自分の画面だけに映ります。</small>
    </div>
    <div class="photoTab" hidden>
      <label>高解像度<input type="checkbox" id="largePhoto"></label>
      <small id="pixelSize"></small>
      <label>名前プレート<input id="printNames" type="checkbox"></label>
      <label>街のUIを表示<input id="showHud" type="checkbox"></label>
      <label>ロゴ<input id="printLogo" type="checkbox"></label>
      <label>日付<input id="printDate" type="checkbox"></label>
      <label>場所<input id="printPlace" type="checkbox"></label>
      <small>PNGにはチャットや配信画面、操作ボタンは写りません。</small>
    </div>
  </div>`
  document.body.append(tools)
  const surface = renderer.domElement
  const touches = new Map()
  const target = new T.Vector3(), eye = new T.Vector3(), center = new T.Vector3()
  const fields = ['pose', 'face', 'speech', 'front']
  let initial, people, focus, yaw, pitch, saving = false, eyes = false
  const active = () => !tools.hidden
  const chosen = () => people[Number($('subject').value)]
  const size = () => outputSize(innerWidth, innerHeight, $('largePhoto').checked,
    matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 560)
  function measure() { $('pixelSize').textContent = size().join(' × ') + ' px ・ PNG' }
  function select() {
    const shot = chosen().photo
    for (const id of fields) {
      if (id === 'front') $(id).checked = !!shot.front
      else $(id).value = shot[id] || ''
    }
  }
  function reset() {
    focus = player.swim || player.ticket || player.activity ? player : null
    center.copy(initial.center)
    yaw = initial.yaw
    pitch = initial.pitch
    $('distance').value = initial.distance
    $('raise').value = $('pan').value = 0
    $('fov').value = initial.fov
  }
  // For an order one looks through the camera with one's own eyes, or steps into the picture.
  function through(on) {
    eyes = on
    if (on) player.photo.away = true
    else delete player.photo.away
    for (const id of ['distance', 'pan', 'raise']) $(id).parentElement.hidden = on
    $('pan').value = $('raise').value = 0
    if (!on) reset()
    else {
      focus = null
      center.copy(subject(player))
      center.y += .74
      pitch = clamp(pitch, -.4, .1)
    }
  }
  function open() {
    if (active()) return
    $('fov').min = player.gallery ? 14 : 24
    cancelInput()
    const direction = camera.getWorldDirection(new T.Vector3())
    const distance = player.gallery ? 6 : camera.position.distanceTo(subject(player))
    initial = {
      distance, fov: camera.fov, center: camera.position.clone().addScaledVector(direction, distance),
      yaw: Math.atan2(-direction.x, -direction.z), pitch: Math.asin(-direction.y),
    }
    people = [player, ...nearby().filter(p => !p.hidden && (p.room === 'inside') === (player.room === 'inside')
      && Math.hypot(p.x - player.x, p.z - player.z) <= 14)]
    $('subject').replaceChildren()
    for (const [i, person] of people.entries()) {
      person.photo = {}
      $('subject').add(new Option((!i ? '自分' : person.remote ? 'プレイヤー' : 'NPC') + '・' + person.name, i))
    }
    if (!player.gallery && !player.activity) photoFriends(people, player, ground(), initial.yaw)
    select()
    reset()
    $('game').inert = document.querySelector('header').inert = true
    tools.hidden = false
    document.body.classList.add('shooting')
    $('printNames').onchange()
    $('showHud').onchange()
    const souvenir=Math.hypot(player.x-28,player.z+18.96)<2.55
    $('photoTabs').children[souvenir?1:0].click()
    // With an order to photograph the finder stays free on a small screen.
    const wanted = orders.open(tools, on => through(on))
    through(wanted)
    displaySettings(!wanted)
    measure()
    update()
  }
  function close() {
    if (!active()) return
    orders.close()
    for (const person of people) delete person.photo
    people = focus = null
    $('game').inert = document.querySelector('header').inert = false
    touches.clear()
    cancelInput()
    camera.fov = initial.fov
    camera.updateProjectionMatrix()
    tools.hidden = true
    tools.classList.remove('clean')
    document.body.classList.remove('shooting', 'withNames', 'withHud')
    renderer.shadowMap.needsUpdate = true
  }
  function update(dt = 0) {
    for (const person of people) {
      const guest = person.photo.visitor
      if (guest && guest.path.length && dt > 0) walk(guest,guest.path,ground(),Math.min(.05,dt)*2.65)
    }
    if (focus) center.copy(subject(focus))
    const offset = Number($('pan').value)
    target.copy(center)
    target.x += offset * Math.cos(yaw)
    target.z -= offset * Math.sin(yaw)
    target.y += Number($('raise').value)
    const d = eyes ? .02 : Number($('distance').value)
    eye.setFromSphericalCoords(d, Math.PI / 2 - pitch, yaw).add(target)
    const floor = ground()
    const distance = floor.obstruct(target, eye, 0.12)
    if (!eyes && !player.gallery && distance < 1 && distance > 0.05) eye.lerpVectors(target, eye, Math.max(0.05, distance - 0.02))
    eye.y = player.swim===2 ? Math.min(-1.05,Math.max(eye.y,bedAt(eye.x,eye.z)+riseAt(eye.x,eye.z)+.45)) : Math.max((eye.y < 3 && inTunnel(eye.x, eye.z) ? tunnel.level : footHeight(eye.x, eye.z)) + 0.25, eye.y)
    camera.position.copy(eye)
    if (eyes) camera.rotation.set(-pitch, yaw, 0, 'YXZ')
    else camera.lookAt(target)
    camera.fov = Number($('fov').value)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    orders.update(camera, people, dt)
  }
  // The same picture as a small JPEG, for the studio.
  function print(most = 480) {
    const old = renderer.getSize(new T.Vector2()), ratio = renderer.getPixelRatio(), k = most / Math.max(innerWidth, innerHeight), image = document.createElement('canvas')
    image.width = Math.round(innerWidth * k)
    image.height = Math.round(innerHeight * k)
    try {
      renderer.setDrawingBufferSize(image.width * 2, image.height * 2, 1)
      renderer.render(scene, camera)
      image.getContext('2d').drawImage(surface, 0, 0, image.width, image.height)
      return image.toDataURL('image/jpeg', .84)
    } finally {
      renderer.setDrawingBufferSize(old.x, old.y, ratio)
      renderer.render(scene, camera)
    }
  }
  function save() {
    if (saving) return
    const date = new Date(), place = $('where').textContent
    const [width, height] = size()
    const old = renderer.getSize(new T.Vector2()), ratio = renderer.getPixelRatio()
    const image = document.createElement('canvas')
    image.width = width
    image.height = height
    saving = true
    $('snap').disabled = true
    const done = blob => {
      saving = false
      $('snap').disabled = false
      if (!blob) return toast('撮影できませんでした。高解像度をオフにしてお試しください。')
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = photoFilename(date, place)
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      toast('PNG画像を作成しました')
    }
    try {
      renderer.setDrawingBufferSize(width, height, 1)
      renderer.render(scene, camera)
      const c = image.getContext('2d')
      c.drawImage(surface, 0, 0)
      decorate(c, date, place)
      image.toBlob(done, 'image/png')
    } catch {
      done(null)
    } finally {
      renderer.setDrawingBufferSize(old.x, old.y, ratio)
      renderer.render(scene, camera)
    }
  }
  function displaySettings(show) {
    $('photoSettings').hidden = !show
    $('photoAdjust').setAttribute('aria-expanded', String(show))
  }
  const tabs = [...$('photoTabs').children]
  tabs.forEach((b, i) => b.onclick = () => {
    tabs.forEach((tab, n) => tab.setAttribute('aria-pressed', String(i === n)))
    tools.querySelectorAll('.photoTab').forEach((p, n) => p.hidden = i !== n)
  })
  $('photoAdjust').onclick = () => displaySettings($('photoSettings').hidden)
  $('photoClean').onclick = () => tools.classList.add('clean')
  $('photoExit').onclick = close
  $('photoReset').onclick = reset
  $('snap').onclick = save
  $('subject').onchange = select
  $('center').onclick = () => {
    focus = chosen()
    $('raise').value = $('pan').value = 0
    $('distance').value = 4.6
  }
  for (const id of fields)
    $(id).onchange = () => { chosen().photo[id] = id === 'front' ? $(id).checked : $(id).value }
  $('largePhoto').onchange = measure
  $('printNames').onchange = () => document.body.classList.toggle('withNames', $('printNames').checked)
  $('showHud').onchange = () => document.body.classList.toggle('withHud', $('showHud').checked)
  window.addEventListener('resize', measure)
  window.addEventListener('blur', () => touches.clear())
  for (const name of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'wheel']) {
    surface.addEventListener(name, e => {
      if (!active()) return
      e.stopImmediatePropagation()
      e.preventDefault()
      const distance = $('distance')
      if (name === 'wheel') {
        if (eyes) $('fov').value = Number($('fov').value) + e.deltaY * .03
        else distance.value = Number(distance.value) + e.deltaY * 0.006
        return
      }
      const point = new T.Vector2(e.clientX, e.clientY)
      if (name === 'pointerdown') {
        surface.setPointerCapture(e.pointerId)
        touches.set(e.pointerId, { point, start: point })
        return
      }
      const previous = touches.get(e.pointerId)
      if (!previous) return
      if (name !== 'pointermove') {
        if (name === 'pointerup' && point.distanceTo(previous.start) < 5) tools.classList.remove('clean')
        touches.delete(e.pointerId)
        return
      }
      const dx = point.x - previous.point.x, dy = point.y - previous.point.y
      if (touches.size === 2) {
        const other = [...touches.values()].find(v => v !== previous).point
        const near = eyes ? $('fov') : distance
        near.value = Number(near.value) * previous.point.distanceTo(other) / Math.max(1, point.distanceTo(other))
        $('pan').value = Number($('pan').value) - dx * 0.006
        $('raise').value = Number($('raise').value) + dy * 0.006
      } else {
        yaw -= dx * 0.006
        pitch = clamp(pitch + dy * 0.005, eyes ? -1 : -0.48, 1.3)
      }
      previous.point = point
    }, { capture: true, passive: false })
  }
  $('photo').onclick = open
  return { active, update, close, print, key(e) {
    if (e.code === 'Escape') {
      if (!tools.classList.contains('clean')) close()
      else tools.classList.remove('clean')
    } else if (e.code === 'KeyP' && !e.repeat) save()
  } }
}
