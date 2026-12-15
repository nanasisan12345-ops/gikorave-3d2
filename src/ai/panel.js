import { situation, interests } from './players.js'
import { legacyEntries } from './legacy.js'
import { createAssistant } from './controller.js'
import { profiles } from './neighbors.js'
import { models } from './model.js'
import { recommendation } from './health.js'
export function aiPanel(context, open, meet) {
  const $ = (id) => document.getElementById(id)
  const ai = createAssistant({ context, update: draw })
  const quick = $('aiButton')
  const alert = document.createElement('button')
  alert.id = 'aiFailure'
  alert.setAttribute('aria-live', 'polite')
  $('logtop').after(alert)
  let selected, adapter
  function residents() {
    const { people, neighborhood, nearest } = context()
    const select = $('aiResident')
    const options = people.filter((p) => !p.hidden)
    if (!options.includes(selected)) selected = options.includes(nearest) ? nearest : options[0]
    select.replaceChildren(
      ...options.map((p) => new Option(p.name + '　・　' + neighborhood(p), p.name, false, p === selected)),
    )
    select.onchange = () => {
      selected = options[select.selectedIndex]
      showPerson()
    }
    showPerson()
  }
  function showPerson() {
    const p = selected && profiles.get(selected.name)
    $('aiTools').hidden = !p
    $('aiResident').hidden = !p
    if (!p) {
      $('aiMoment').textContent = '設定でNPCを表示してください。'
      return
    }
    $('aiMoment').textContent = [
      situation(selected),
      interests[p.name],
      ai.interests.returning(p.name).place && '前に話したことあり',
    ]
      .filter(Boolean)
      .join('　・　')
    $('aiMeet').textContent = p.name + 'と話す'
  }
  function draw() {
    const { state, label, detail, progress, index, elapsed, busy, reason, recovering, diagnostics } =
      ai.snapshot()
    const working = recovering || ['loading', 'init', 'deleting'].includes(state),
      ready = state === 'ready'
    const percent = Math.round(progress * 100)
    quick.textContent =
      'NPC AI　' + (recovering ? '再起動中' : label) + (working && percent ? ' ' + percent + '%' : '')
    alert.hidden = !reason
    alert.textContent =
      reason && 'AI：' + reason + '。通常セリフで続行' + (recovering ? '（再起動中）' : '　設定へ')
    quick.classList.toggle('enabled', ready)
    $('aiCancel').hidden = !busy
    if (busy) $('aiCancel').textContent = ai.snapshot().speaker + 'が考え中…　キャンセル'
    if (!$('aiBox')) return
    const model = models[index]
    $('aiState').textContent = recovering ? '再起動中' : label
    $('aiState').dataset.state = state
    $('aiSize').textContent = model
      ? '初回 ' +
        model.size +
        ' ・ 動作時GPUメモリ目安 ' +
        model.memory +
        '（街の描画分は別）。' +
        (index === 0 ? '性能の低い端末では途中で止まることがあります。' : '')
      : 'モデルを選び、初回の容量を確認してください。'
    $('aiStart').disabled = !model
    $('aiModel').disabled = working || ready
    $('aiModel').value = String(index)
    $('aiMeter').hidden = !working
    if (percent > 0) $('aiMeter').value = percent
    else $('aiMeter').removeAttribute('value')
    $('aiStart').hidden = working || ready || state === 'unsupported'
    $('aiStart').textContent = state === 'error' ? 'NPC AIを再起動' : 'NPC AIを有効にする'
    $('aiLight').hidden = state !== 'error' || working || index !== 0
    $('aiDetails').hidden = !diagnostics.length
    const report = JSON.stringify(diagnostics, null, 2)
    if ($('aiDiagnostic').value !== report) {
      $('aiDiagnostic').value = report
      $('aiCopy').textContent = '診断をコピー'
    }
    $('aiVisits').hidden = !ready
    if (ready) residents()
    $('aiStop').hidden = !ready && !working
    $('aiStop').textContent = working ? '中止' : '無効にする'
    $('aiDelete').hidden = !model || ready || working || state === 'unsupported'
    $('aiNote').textContent =
      (detail ||
        (recovering && reason + '。通常セリフで続けられます。') ||
        (working
          ? (state === 'loading' ? 'モデルを取得中' : 'GPUとキャッシュを準備中') + '　' + percent + '%'
          : '有効にするまでダウンロードしません。')) +
      (elapsed ? '　前回の生成 ' + (elapsed / 1000).toFixed(2) + ' 秒' : '')
  }
  function mount() {
    $('aiBox').innerHTML =
      `<div class="aiHeading"><b>NPC AI　チャット</b><span id="aiState" role="status"></span></div>
  <small>PC・WebGPU 向け。初回はモデルを公式配布先から取得し、このブラウザに保存します。AIは毎回オフで起動します。</small>
  <small id="aiRecommend"></small>
  <select id="aiModel" aria-label="AIモデル"><option value="-1" disabled>会話モデルを選ぶ</option>${models
    .map((m, i) => '<option value="' + i + '">' + m.label + '　' + m.size + '</option>')
    .reverse()
    .join('')}</select>
  <strong id="aiSize"></strong>
  <small>会話は端末内で処理します。天気には都市の座標だけ、Wikipediaには短い検索語だけを送ります。AIは間違えることがあります。</small>
  <progress id="aiMeter" max="100" hidden></progress><p id="aiNote" aria-live="polite"></p>
  <button id="aiStart">NPC AIを有効にする</button>
  <button id="aiLight" hidden>1.7Bに切り替える</button>
  <details id="aiDetails" hidden><summary>直近のAI診断を表示</summary>
    <small>名前や会話の内容は含みません。端末内のみで、自動送信しません。</small>
    <textarea id="aiDiagnostic" rows="6" readonly aria-label="AI診断"></textarea>
    <button id="aiCopy">診断をコピー</button>
  </details>
  <div id="aiVisits" hidden>
  <select id="aiResident" aria-label="会いたいNPC"></select>
  <small id="aiMoment"></small>
  <div class="aiTools" id="aiTools"><button id="aiMeet">話す</button><button id="aiWatch">様子を見に行く</button></div>
  </div>
  <div class="aiTools"><button id="aiStop">無効にする</button><button id="aiDelete">選択モデルのキャッシュを削除</button></div>
  <button id="aiLegacy" hidden>旧軽量モデルの保存データを削除</button>
  <label>次回も会話を覚える<input type="checkbox" id="aiMemory"></label>
  <small>同じブラウザとニックネームで再会すると、好きなものや遊んだ場所、曲、踊りを思い出します。対象語だけを最長30日保存。名前や会話文は残しません。オフで今の人の記憶を消去します。</small>
  <button id="aiForget">会話の記憶を消す</button><small role="status" id="aiMemoryResult"></small>
  <small>NPCを選んで「様子を見に行く」と、友達との雑談が聞けます。話しかけるときは名前をクリック。「何してる？」「誰と仲良し？」と聞いてみてください。</small>`
    const enabled = $('aiMemory'),
      info = $('aiMemoryResult'),
      legacy = $('aiLegacy')
    enabled.checked = ai.interests.enabled
    enabled.disabled = !ai.interests.available
    enabled.onchange = () => {
      ai.clear()
      info.textContent = ai.interests.set(enabled.checked)
        ? enabled.checked
          ? '次回のために覚えます。'
          : '記憶を消しました。'
        : '保存設定を変更できませんでした。'
      enabled.checked = ai.interests.enabled
    }
    $('aiForget').onclick = () => {
      ai.clear()
      info.textContent =
        !ai.interests.available || ai.interests.clear()
          ? '会話の記憶を消しました。'
          : '保存分を削除できませんでした。'
    }
    Promise.resolve()
      .then(() => legacyEntries(window.caches))
      .then((entries) => {
        if (!entries.length) return
        legacy.hidden = false
        legacy.onclick = async () => {
          legacy.disabled = true
          try {
            await Promise.all(entries.map((remove) => remove()))
            legacy.textContent = '旧モデルを削除しました'
          } catch {
            legacy.textContent = '旧モデルの削除を再試行'
            legacy.disabled = false
          }
        }
      })
      .catch(() => {})
    const recommend = $('aiRecommend')
    recommend.textContent = recommendation(navigator)
    if (navigator.gpu) {
      adapter ??= Promise.resolve()
        .then(() => navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }))
        .then((gpu) => gpu?.limits && { limits: gpu.limits })
        .catch(() => null)
      adapter.then((gpu) => {
        recommend.textContent = recommendation(navigator, gpu)
      })
    }
    $('aiCopy').onclick = async (event) => {
      const report = $('aiDiagnostic')
      const button = event.currentTarget
      try {
        await navigator.clipboard.writeText(report.value)
        button.textContent = 'コピーしました'
      } catch {
        report.select()
        button.textContent = '選択した内容をコピーしてください'
      }
    }
    $('aiLight').onclick = () => ai.select(1)
    $('aiModel').onchange = (e) => ai.select(Number(e.target.value))
    $('aiStart').onclick = () => ai.start()
    $('aiMeet').onclick = () => meet(true, selected)
    $('aiWatch').onclick = () => meet(false, selected)
    $('aiStop').onclick = () => ai.disable()
    $('aiDelete').onclick = () => ai.start('delete')
    draw()
  }
  quick.onclick = alert.onclick = () => {
    open('NPC AI', '<section id="aiBox"></section>')
    mount()
  }
  $('aiCancel').onclick = () => ai.cancel()
  draw()
  return {
    ai,
    mount,
    refresh: () => {
      if ($('aiResident') && ai.enabled) residents()
    },
  }
}
