import { createAssistant } from './controller.js'
import { models } from './model.js'
export function aiPanel(context, open, meet) {
  const $ = (id) => document.getElementById(id)
  const ai = createAssistant({ context, update: draw })
  const quick = $('aiButton')
  function draw() {
    const { state, label, detail, progress, index, elapsed, busy } = ai.snapshot()
    const working = ['loading', 'init', 'deleting'].includes(state),
      ready = state === 'ready'
    const percent = Math.round(progress * 100)
    quick.textContent = 'NPC AI　' + label + (working && percent ? ' ' + percent + '%' : '')
    quick.classList.toggle('enabled', ready)
    $('aiCancel').hidden = !busy
    if (!$('aiBox')) return
    const model = models[index]
    $('aiState').textContent = label
    $('aiState').dataset.state = state
    $('aiSize').textContent = '初回 ' + model.size + ' ・ GPUメモリ目安 ' + model.memory
    $('aiModel').disabled = working || ready
    $('aiModel').value = String(index)
    $('aiMeter').hidden = !working
    if (percent > 0) $('aiMeter').value = percent
    else $('aiMeter').removeAttribute('value')
    $('aiStart').hidden = working || ready || state === 'unsupported'
    $('aiVisits').hidden = !ready
    const { resident, neighborhood } = context()
    const life = resident.life
    $('aiMoment').hidden = !ready || !life || resident.hidden
    if (life) $('aiMoment').textContent = [neighborhood, life.goal, life.mood].join(' ・ ')
    $('aiStop').hidden = !ready && !working
    $('aiStop').textContent = working ? '中止' : '無効にする'
    $('aiDelete').hidden = ready || working || state === 'unsupported'
    $('aiNote').textContent =
      (detail ||
        (working
          ? (state === 'loading' ? 'モデルを取得中' : 'GPUとキャッシュを準備中') + '　' + percent + '%'
          : '有効にするまでダウンロードしません。')) +
      (elapsed ? '　前回の生成 ' + (elapsed / 1000).toFixed(2) + ' 秒' : '')
  }
  function mount() {
    $('aiBox').innerHTML =
      `<div class="aiHeading"><b>NPC AI　あかり</b><span id="aiState" role="status"></span></div>
  <small>PC・WebGPU 向け。初回はモデルを公式配布先から取得し、このブラウザに保存します。AIは毎回オフで起動します。</small>
  <select id="aiModel" aria-label="AIモデル">${models.map((m, i) => '<option value="' + i + '">' + m.label + '　' + m.size + '</option>').join('')}</select>
  <strong id="aiSize"></strong>
  <small>会話は端末内で処理します。天気には都市の座標だけ、Wikipediaには短い検索語だけを送ります。AIは間違えることがあります。</small>
  <progress id="aiMeter" max="100" hidden></progress><p id="aiNote" aria-live="polite"></p>
  <button id="aiStart">NPC AIを有効にする</button>
  <div id="aiVisits" hidden>
  <small id="aiMoment"></small>
  <div class="aiTools"><button id="aiMeet">あかりと話す</button><button id="aiWatch">様子を見に行く</button></div>
  </div>
  <div class="aiTools"><button id="aiStop">無効にする</button><button id="aiDelete">選択モデルのキャッシュを削除</button></div>
  <small>あかりは手紙を書いたり、むぎやしずくと立ち話をしたりします。「今どこ行くの？」「東京の明日の天気は？」「富士山を調べて」など、気軽に話しかけてみてください。</small>`
    $('aiModel').onchange = (e) => ai.select(Number(e.target.value))
    $('aiStart').onclick = () => ai.start()
    $('aiMeet').onclick = () => meet(true)
    $('aiWatch').onclick = () => meet(false)
    $('aiStop').onclick = () => ai.disable()
    $('aiDelete').onclick = () => ai.start('delete')
    draw()
  }
  quick.onclick = () => {
    open('NPC AI', '<section id="aiBox"></section>')
    mount()
  }
  $('aiCancel').onclick = () => ai.cancel()
  draw()
  return { ai, mount }
}
