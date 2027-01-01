import { dress } from './money.js'
import { T } from './art.js'
import { actor } from './actors.js'
import { makeVisual } from './avatar.js'
import { seated, sitDown } from './seating.js'
import { table, cell, lens, opening, flipDuration } from './board-view.js'
import { choose, move, options, score, startGame } from './reversi.js'
import { t } from './language.js'

const $ = id => document.getElementById(id)
const roster = [
  ['むぎ','やさしい','ここ、ひっくり返せた！','やった！ また遊ぼうね。','すごい！ もう一回いい？'],
  ['しずく','ふつう','次はどこに置く？','うまくつながったね。','その一手、覚えておこう。'],
  ['紺','強い','ここを押さえておきます。','いい勝負でしたね。','お見事。参りました。'],
]
function add(parent,tag,text,click) {
  const node = document.createElement(tag)
  node.textContent = text
  if (click) node.onclick = click
  parent.append(node)
  return node
}
const action = (root,text,id,fn) => {
  const b = add(root,'button',text,fn)
  b.id = id
  return b
}
const square = i => 'ABCDEFGH'[i%8]+(1+Math.floor(i/8))
function record(name,level,result) {
  const key = 'gikorave.reversi.v1.'+name+'.'+level
  let saved
  try { saved = JSON.parse(localStorage.getItem(key)) } catch {}
  const stats = [0,1,2].map(i=>Number.isSafeInteger(saved?.[i]) ? saved[i] : 0)
  if (result!=null) {
    stats[result]++
    try { localStorage.setItem(key,JSON.stringify(stats)) } catch {}
  }
  return stats[0]+'勝 '+stats[1]+'敗 '+stats[2]+'分'
}

export function matchUI({world,scene,board,player,npcs,online,view,panel,toast,prepare,won:paid=()=>''}) {
  const dialog = $('modal')
  const seats = world.seats.filter(s=>s.kind==='対局席').sort((a,b)=>b.center.z-a.center.z)
  const camera = new T.OrthographicCamera(-1,1,1,-1,lens.y-lens.ceiling,60)
  camera.table = true
  camera.position.set(table.x,lens.y,table.z)
  const root = document.createElement('section')
  root.id = 'match'
  root.hidden = true
  root.innerHTML = `<section id="matchInfo" class="glass"><div id="opponents"></div>
    <div id="matchTurn" role="status"></div><button id="matchExit">やめる</button></section>
    <div id="matchSpace"><div id="cells" aria-label="オセロ盤"></div></div>
    <div id="matchLine" class="glass" aria-live="polite"></div>`
  document.body.append(root)
  const grid = $('cells')
  const buttons = Array.from({length:64},(_,i)=>{
    const b = add(grid,'button','',()=>play(i))
    b.dataset.square = square(i)
    return b
  })
  let server = null, self = null, session, pending = false, lastResult, lastInvite
  const side = m => m?.players.findIndex(p=>p.id===self)+1 || 0
  const active = () => !!session
  const distance = () => Math.hypot(player.x-table.x,player.z-table.z)
  const send = (act,extra) => {
    if (online.match({act,id:server?.id,...extra})) return true
    toast('街への接続が必要です')
    return false
  }
  function directory() {
    const b = $('tableLink')
    if (!b) return
    const status = server?.game ? (server.game.turn ? '対局中・観戦' : '対局終了') :
      server?.invite===self && self ? '招待が届いています' : server ? '対戦相手を募集中' : 'NPC対戦・相手募集'
    b.textContent = 'オセロ　'+status+' →'
    b.onclick = lobby
  }
  function lobby() {
    if (player.gallery) return toast('先に展望台から降りてください')
    if (player.ticket) return toast('先に船を降りてください')
    panel('開発局通りのオセロ','<section id="matchLobby"></section>')
    const box = $('matchLobby')
    const m = server
    add(box,'small','黒が先手です。光るマスをタップして石を置きます。終了後は元の場所に戻ります。')
    if (player.room!=='street') add(box,'small','開発局通りへ移ると、今の場所での配信と受信は終了します。')
    if (m && !m.game) {
      const mine = side(m)
      add(box,'h3',mine ? '相手を待っています' : m.players[0].name+' が対局を募集中')
      if (mine) {
        add(box,'p',(m.invite ? '招待への返事を待っています。' : 'ルーラからも参加できます。')+'募集は2分間です。閉じると取り消します。')
        action(box,'募集を取り消す','cancelOffer',()=>send('leave'))
      } else if (!m.invite || m.invite===self) {
        action(box,'対戦する','joinGame',()=>send('join'))
        if (m.invite) action(box,'招待を断る','declineGame',()=>send('leave'))
      } else add(box,'small','ほかの人を招待中です。')
    } else if (m?.game) {
      add(box,'h3',m.players.map(p=>p.name).join(' 対 '))
      if (!m.game.turn) {
        add(box,'p','対局終了　'+score(m.game.cells).slice(1).join(' − '))
        if (side(m)) rematch(box)
      } else action(box,side(m) ? '対局に戻る' : '観戦する','watchGame',()=>begin(m))
    } else if (self) {
      add(box,'h3','プレイヤーと対戦')
      action(box,'対戦相手を募集する','offerGame',()=>send('offer'))
      const peers = online.opponents()
      if (peers.length) {
        const row = add(box,'div','')
        row.className = 'inviteRow'
        const list = add(row,'select','')
        list.setAttribute('aria-label','招待する相手')
        for (const [id,name] of peers) list.add(new Option(name,id))
        action(row,'招待する','inviteGame',()=>send('offer',{invite:list.value}))
      }
    } else add(box,'small','一人用です。街に接続すると対人戦ができます。')
    if (side(m)) return
    add(box,'h3','NPCと対戦')
    roster.forEach(([name,strength],i)=>{
      const b = action(box,'','npcGame'+i,()=>begin(null,i))
      add(b,'strong',name+'　'+strength)
      add(b,'small',record(player.name,i))
    })
  }
  function rematch(box) {
    const wait = server.again.includes(self)
    action(box,wait ? '再戦の返事を待っています' : 'もう一度遊ぶ','againGame',()=>send('again')).disabled = wait
    action(box,'席を空ける','freeTable',()=>dialog.close())
  }
  function seatActors(names,level) {
    return names.map((name,i)=>{
      const mine = level!=null ? i===0 : side(server)===i+1
      const source = mine ? player : level!=null ? npcs.find(p=>p.name===name) :
        online.nearby().find(p=>p.id===server.players[i].id)
      const seat = seated(seats[i],1)
      const p = actor(name,source?.avatar ?? 0,seat.x,seat.z,{
        dir:seat.slot.dir,seat,action:'sit',tablePiece:true,outfit:source?.outfit,robe:source?.robe,warden:source?.warden,
      })
      return {p,visual:makeVisual(p,scene,view)}
    })
  }
  function begin(match,level) {
    if (session) release()
    dialog.close()
    lastResult = null
    const me = match ? side(match) : 1
    const names = match ? match.players.map(p=>p.name) : [player.name,roster[level][0]]
    const { x,z,dir,seat,action,room } = player
    const saved = {x,z,dir,seat,room,swim:player.swim,action:action==='walk' ? 'idle' : action}
    player.swim = undefined
    player.room = 'street'
    if (me) {
      sitDown(player,seats[me-1])
      player.seat = seated(seats[me-1],1)
    } else if (room!=='street') {
      Object.assign(player,{x:1.8,z:table.z,seat:null,dir:Math.PI/2,action:'idle'})
    }
    const restore = prepare()
    session = { chatOpen: !$("log").hidden,me,names,level,saved,restore,id:match?.id,actors:seatActors(names,level) }
    document.body.classList.add('atTable')
    if (session.chatOpen) $('fold').click()
    root.hidden = false
    layout()
    $('matchExit').textContent = me ? 'やめる' : '観戦を終える'
    update(match?.game || startGame(),false)
  }
  function release() {
    if (!session) return
    const {saved,actors,restore,chatOpen} = session
    Object.assign(player,saved)
    actors.forEach(a=>a.visual.dispose())
    session = null
    pending = false
    root.hidden = true
    document.body.classList.remove('atTable')
    if (chatOpen === $('log').hidden) $('fold').click()
    board.show(server?.game?.cells || opening())
    restore()
  }
  function result() {
    const { game,level,names,me } = session
    const [,black,white] = score(game.cells)
    const winner = black===white ? 0 : black>white ? 1 : 2
    const title = !winner ? '引き分け' : !me ? names[winner-1]+' の勝ち' : winner===me ? 'あなたの勝ち！' : 'あなたの負け'
    release()
    panel(title,'<section id="matchEnd"></section>')
    const box = $('matchEnd')
    add(box,'h3','● '+names[0]+'　'+black+' − '+white+'　'+names[1]+' ○')
    if (level!=null) {
      const reply = !winner ? 'いい勝負だったね！' : roster[level][winner===1 ? 4 : 3]
      add(box,'p',names[1]+'「'+reply+'」')
      add(box,'small','対戦成績　'+record(player.name,level,!winner ? 2 : winner===1 ? 0 : 1))
      const thanks = winner===1 && paid(level)
      if (thanks) dress(add(box,'p',thanks)).className = 'thanks'
      action(box,'もう一度遊ぶ','againGame',()=>begin(null,level))
    } else if (me && server) {
      lastResult = server.id
      rematch(box)
    }
  }
  function stop(confirmQuit = true) {
    if (!session) return
    if (confirmQuit && !session.game.turn) return result()
    if (confirmQuit && session.me && session.game.turn && !confirm(t('対局を途中でやめますか？'))) return
    if (session.id && session.me) send('leave')
    release()
  }
  $('matchExit').onclick = ()=>stop()
  dialog.addEventListener('close',()=>{
    if (dialog.open || session || !side(server)) return
    if ($('matchLobby') || $('matchEnd')) send('leave')
  })
  function controls() {
    const {game,me,names} = session
    const counts = score(game.cells)
    const turn = game.turn
    const legal = turn && me===turn && !pending && !session.animating ? options(game.cells,turn) : []
    buttons.forEach((b,i)=>{
      b.disabled = !legal.includes(i)
      b.classList.toggle('last',game.last===i)
      b.setAttribute('aria-label',square(i)+' '+(game.cells[i]===1 ? '黒' : game.cells[i]===2 ? '白' : b.disabled ? '空き' : '置けます'))
    })
    const scores = $('opponents')
    scores.replaceChildren()
    names.forEach((name,i)=>{
      const line = add(scores,'div','')
      line.classList.toggle('current',turn===i+1)
      add(line,'span',name).title=(i===0 ? '黒 ' : '白 ')+name
      add(line,'b',counts[i+1])
    })
    const text = !turn ? '対局終了' : turn===me ? 'あなたの番' : names[turn-1]+' の番'
    $('matchTurn').textContent = (me ? '' : '観戦中　')+text
  }
  function update(game,animate) {
    const s = session
    s.game = game
    pending = false
    s.started = performance.now()
    s.animating = animate
    s.duration = animate ? flipDuration(game.flips) : 0
    s.next = s.started+1000*(s.duration+(game.turn ? .66 : 1.2))
    board.show(game.cells,game.flips,animate ? 0 : Infinity)
    let message = game.last<0 ? '黒からスタート。光るマスに置けます。' :
      square(game.last)+' に置いて '+game.flips.length+' 枚返しました'
    if (s.level!=null && game.last>=0 && game.cells[game.last]===2) {
      const lines = [roster[s.level][2], '次はそっちの番だよ。', game.flips.length+'枚！']
      message = s.names[1]+'「'+lines[Math.floor(game.ply/2-1)%3]+'」'
    }
    if (game.passed) message = s.names[game.passed-1]+' は置けないのでパス。続けて置けます。'
    $('matchLine').textContent = message
    controls()
  }
  function play(i) {
    const s = session
    if (!s || pending || s.me!==s.game.turn || !s.me || s.animating) return
    const next = move(s.game,i)
    if (!next) return
    if (s.level!=null) update(next,true)
    else {
      pending = send('move',{ply:s.game.ply,at:i})
      controls()
    }
  }
  function receive(m,id,reason) {
    self = id
    const previous = server
    server = m
    directory()
    if (m?.invite===self && self && lastInvite!==m.id) {
      lastInvite=m.id
      toast(m.players[0].name+' からオセロの招待です。ルーラから参加できます')
    }
    // A delayed offer acknowledgement must not pull someone into a match
    // after they have closed the lobby or started a private NPC game.
    if (m && !m.game && side(m) && !(dialog.open && $('matchLobby'))) send('leave')
    if (session && session.level!=null) return
    if (!m) {
      if (session && !session.game.turn) result()
      else if (session) release()
      if (previous && reason && (side(previous) || lastResult || (dialog.open && $('matchLobby')))) toast(reason)
      if (lastResult && $('matchEnd')) {
        $('againGame')?.remove()
        $('freeTable')?.remove()
        lastResult = null
      }
      board.show(opening())
    } else if (m.game && m.game.turn && (side(m) || session?.id)) {
      if (!session || m.id!==session.id) begin(m)
      else update(m.game,true)
      return
    } else if (session && m.game && !m.game.turn && session.game.turn) {
      update(m.game,true)
      return
    } else if (!session) board.show(m.game?.cells || opening())
    if (lastResult && m?.id===lastResult && $('matchEnd')) {
      $('againGame')?.remove()
      $('freeTable')?.remove()
      rematch($('matchEnd'))
    }
    if (dialog.open && $('matchLobby')) lobby()
  }
  const bounds = new T.Box3(new T.Vector3(table.x-.78,.28,table.z-.73),new T.Vector3(table.x+.78,.78,table.z+.73))
  const hit = new T.Vector3()
  const prompt = {label:'オセロで遊ぶ',use:lobby}
  function frame(now,time,beat) {
    const s = session
    if (!s) return
    if (s.animating) {
      const elapsed = (now-s.started)/1000
      board.show(s.game.cells,s.game.flips,elapsed)
      if (elapsed>=s.duration) {
        s.animating=false
        controls()
      }
    }
    if (now>=s.next) {
      if (!s.game.turn) return result()
      if (s.level!=null && s.game.turn===2) update(move(s.game,choose(s.game,s.level)),true)
    }
    for (const [i,{p,visual}] of s.actors.entries()) {
      if (s.id && i+1!==s.me) {
        const remote = online.nearby().find(o=>o.id===server.players[i].id)
        if (remote) { p.avatar=remote.avatar; p.outfit=remote.outfit; p.robe=remote.robe; p.warden=remote.warden }
      }
      visual.update(camera,time,beat,[],world,true,player)
    }
  }
  function layout() {
    if (!session) return
    const r = $('matchSpace').getBoundingClientRect()
    // In landscape the chairs fit beside the board. Rotate the hit grid with
    // the camera, keeping every square anchored to the same physical disc.
    const wide = r.width>r.height
    const short = Math.min(r.width,r.height), long = Math.max(r.width,r.height)
    // On small screens with the chat open, preserve finger-sized targets
    // by cropping to the board until there is room to show both chairs.
    camera.compact = long<490
    const scale = Math.min(short/1.36,long/(camera.compact ? 1.36 : 2.42))
    if (!scale) return
    camera.wide = wide
    camera.up.set(wide?-1:0,0,wide?0:-1)
    camera.lookAt(table.x,table.top,table.z)
    grid.style.transform = wide ? 'rotate(90deg)' : ''
    grid.style.width = grid.style.height = (scale*8*cell)+'px'
    const x = r.x+r.width/2, y = r.y+r.height/2
    camera.left = -x/scale
    camera.right = (innerWidth-x)/scale
    camera.top = y/scale
    camera.bottom = (y-innerHeight)/scale
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  new ResizeObserver(layout).observe($('matchSpace'))
  window.addEventListener('resize',layout)
  return {
    active, camera, frame, receive, directory, stop, layout,
    peersChanged() {
      if (dialog.open && $('matchLobby') && !server) lobby()
    },
    failure(message) {
      pending=false
      if (session) { controls(); $('matchLine').textContent = message }
      if (dialog.open && $('matchLobby')) add($('matchLobby'),'small',message)
    },
    nearby:()=>distance()<2.85 ? prompt : null,
    click(ray,limit) {
      if (distance()>14 || !ray.intersectBox(bounds,hit) || ray.origin.distanceTo(hit)>limit ||
          world.obstruct(ray.origin,hit,.01,true)<.95) return false
      lobby()
      return true
    },
  }
}
