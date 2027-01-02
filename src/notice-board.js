import { T, label } from './art.js'
import { walls, categories, checkNote, lifetime, capacity } from './notices.js'
import { t } from './language.js'

const $ = id => document.getElementById(id)
const distance = (p,w) => Math.hypot(p.x-w.x,p.z-w.z)
const title = id => walls.find(w=>w.id===id)?.name
const event = n => n.kind !== categories[0]
const clock = new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
function add(parent,tag,text,handler) {
  const el = document.createElement(tag)
  el.textContent = text
  if (handler) el.onclick = handler
  parent.append(el)
  return el
}

// Never paint player text onto the WebGL surface or inject it as markup.
export function wallModels(k,ground) {
  const heading = label('街 の 伝 言 板','#ffe7b1','#16454a',78)
  for (const {x,z,y,dir} of walls) {
    const c = Math.abs(Math.cos(dir)), s = Math.abs(Math.sin(dir))
    ground.block(x,z,1.78*c+.17*s,.17*c+1.78*s,2.18,y)
    k.group(x,y,z,dir,()=>{
      for (const sign of [-1,1]) {
        k.box(.77*sign,1,0,.12,2,.1,'#743b32')
        k.box(.77*sign,.14,0,.19,.28,.23,'#57606b')
      }
      k.box(0,1.34,0,1.81,1.38,.13,'#9e5339')
      k.box(0,1.22,.075,1.63,.99,.027,'#295553')
      k.box(0,2.08,0,1.98,.14,.38,'#203946')
      k.box(0,2.005,.15,1.98,.03,.037,'!#ffd498')
      k.plane(0,1.87,.091,1.58,.237,heading)
      for (let i=0;i<6;i++) {
        const u = (i%3-1)*.51, v = 1.43-Math.floor(i/3)*.43
        k.box(u,v,.1,.422,.345,.012,['#ffdc91','#ffe6c1','#83d3ce','#ffabb1'][i%4])
        k.box(u,v+.142,.114,.049,.05,.02,'!#fa6052')
        for (let j=0;j<3;j++) k.box(u-.02,v+.05-j*.067,.111,.213+j%2*.071,.013,.006,'#926455')
      }
    })
  }
}

export function noticeBoard(player, panel, send, desk) {
  let items = [], offset = 0, self = null, selected, alert = '', writer = crypto.randomUUID?.()
  let hidden = new Set(), mine = new Set()
  try {
    writer = localStorage.getItem('gikorave.writer') || writer
    if (writer) localStorage.setItem('gikorave.writer',writer)
    hidden = new Set(JSON.parse(localStorage.getItem('gikorave.hiddenNotes') || '[]'))
    mine = new Set(JSON.parse(localStorage.getItem('gikorave.myNotes') || '[]'))
  } catch {}
  const now = () => Date.now()+offset
  const active = () => items.filter(n=>n.at+lifetime>now() && !hidden.has(n.id))
  function hide(id) {
    hidden.add(id)
    try { localStorage.setItem('gikorave.hiddenNotes',JSON.stringify([...hidden].slice(-120))) } catch {}
    render()
  }
  function submit(payload) {
    if (!self || !send(payload)) {
      $('noteFeedback').textContent = '街に接続してからご利用ください'
      return
    }
    $('noteFeedback').textContent = '送信中…'
  }
  function render() {
    const upcoming = active().filter(event).length
    for (const id of ['livePlans','townPlans']) {
      const el = $(id)
      if (el) el.textContent = '街の伝言板　予定・募集 '+upcoming+'件 →'
    }
    const list = $('noteList')
    if (!list || !$('modal').open) return
    const notes = active().filter(n=>selected ? n.place===selected : event(n)).reverse()
    list.replaceChildren()
    $('noteFeedback').textContent = !self ? '一人用では投稿できません。街に接続してください。' : alert
    $('noteForm').hidden = !selected || !self
    $('noteCount').textContent = selected ? notes.length+' / '+capacity+' 枚' : 'すべての場所の予定と募集'
    if (!notes.length) add(list,'p',selected ? 'まだ伝言はありません。' : '予定はまだありません。場所を選ぶと伝言を貼れます。')
    for (const note of notes) {
      const card = add(list,'article','')
      card.dataset.kind = categories.indexOf(note.kind)
      const remaining = Math.max(1,Math.ceil((note.at+lifetime-now())/60000))
      const time = remaining < 60 ? remaining+'分' :
        Math.floor(remaining/60)+'時間'+(remaining%60 ? remaining%60+'分' : '')
      add(card,'strong',note.kind+'　'+title(note.place))
      add(card,'p',note.text)
      add(card,'small',note.name+' ・ '+clock.format(note.at)+' に掲載（日本時間）・ 残り'+time)
      const tools = add(card,'div','')
      if (self && (note.author===self || mine.has(note.id))) add(tools,'button','取り下げる',()=>submit({act:'remove',id:note.id}))
      else {
        add(tools,'button','非表示',()=>hide(note.id))
        if (self) add(tools,'button','通報',()=>{
          if (confirm(t('この伝言を通報して非表示にしますか？'))) submit({act:'report',id:note.id})
        })
      }
    }
  }
  function open(id) {
    selected = id
    const keeper = id === 'keeper'
    panel('街の伝言板','<div id="wallTabs"></div>'+(keeper ? desk.html : '<div id="noteCount"></div>'+
      '<form id="noteForm"><select aria-label="伝言の種類" id="noteKind"></select>'+
      '<input id="noteText" maxlength="80" aria-label="伝言" placeholder="伝言を書く（80文字まで）" required><button>貼る</button></form>'+
      '<small>24時間で消えます。1人3枚、投稿間隔は1分。URL・連絡先・個人情報は書かないでください。</small>'+
      '<div id="noteFeedback" role="status"></div><section id="noteList"></section>'))
    for (const w of [{name:'予定・募集'},...walls,...desk && !desk.hidden ? [{id:'keeper',name:'管理人へ'}] : []]) {
      const b = add($('wallTabs'),'button',w.name,()=>open(w.id))
      b.setAttribute('aria-pressed',String(w.id===id))
    }
    if (keeper) return desk.open()
    for (const kind of categories) $('noteKind').add(new Option(kind,kind))
    $('noteForm').onsubmit = e=>{
      e.preventDefault()
      const text = $('noteText').value
      const error = checkNote(text)
      if (error) return $('noteFeedback').textContent = error
      submit({act:'post',place:selected,kind:$('noteKind').value,text})
    }
    render()
  }
  const choices = walls.map(w=>({ ...w, label:'伝言板を読む', use:()=>open(w.id) }))
  const hit = new T.Vector3(), local = new T.Ray(), up = new T.Vector3(0,1,0)
  const bounds = new T.Box3(new T.Vector3(-1,.47,-.22),new T.Vector3(1,2.23,.22))
  $('livePlans').onclick = ()=>open()
  setInterval(render,30000)
  return {
    writer,
    receive(m, id) {
      if (id !== undefined) self = id
      if (m) {
        items = m.items
        if (items.some(n=>n.author===self && !mine.has(n.id))) {
          mine = new Set(items.filter(n=>n.author===self || mine.has(n.id)).map(n=>n.id))
          try { localStorage.setItem('gikorave.myNotes',JSON.stringify([...mine])) } catch {}
        }
        offset = m.now-Date.now()
        alert = m.error || ''
        if (m.reply && !alert) {
          if (m.reply==='report') hide(m.id)
          if (m.reply==='post' && $('noteText')) $('noteText').value=''
          alert = {post:'伝言を貼りました',report:'通報して非表示にしました',remove:'伝言を取り下げました'}[m.reply]
        }
      }
      render()
    },
    // The page of reports and wishes, for whoever answers them.
    toKeeper: () => open('keeper'),
    directory() {
      if ($('townPlans')) $('townPlans').onclick = ()=>open()
      render()
    },
    nearby: () => choices.find(w=>player.room===w.id && distance(player,w)<3.85),
    click(ray,ground,limit) {
      for (const w of choices) {
        if (distance(player,w)>14) continue
        local.origin.copy(ray.origin).sub(hit.set(w.x,w.y,w.z)).applyAxisAngle(up,-w.dir)
        local.direction.copy(ray.direction).applyAxisAngle(up,-w.dir)
        if (!local.intersectBox(bounds,hit)) continue
        const d = local.origin.distanceTo(hit)
        if (d>limit || ground.obstruct(ray.origin,ray.at(d,hit),.01,true)<.91) continue
        w.use()
        return true
      }
      return false
    },
  }
}
