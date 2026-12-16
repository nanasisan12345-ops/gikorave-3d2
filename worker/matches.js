import { startGame, move } from '../src/reversi.js'

const participant = ({id,name}) => ({id,name})
// One public table. Keep the state on the host socket across hibernation, not
// in permanent storage. Only the Worker assigns sides and computes flips.
export class Matches {
  constructor(room) { this.room = room }
  find() {
    for (const ws of this.room.members()) {
      const state = ws.deserializeAttachment()
      if (state.match) return { ws, state, match:state.match }
    }
  }
  save(owner, match, reason = '') {
    const state = owner.deserializeAttachment()
    if (state && owner.readyState===1) {
      if (match) state.match = match
      else delete state.match
      owner.serializeAttachment(state)
    }
    this.room.broadcast({type:'match',match,reason})
  }
  expire(now) {
    const current = this.find()
    if (current && current.match.until<=now) this.save(current.ws,null,'対局の待ち時間が過ぎました')
  }
  leave(ws, state) {
    const current = state.match ? {ws,match:state.match} : this.find()
    if (!current) return
    const { players, invite } = current.match
    if (players.some(p=>p.id===state.id) || invite===state.id)
      this.save(current.ws,null,'対局相手が退出しました')
  }
  handle(ws, state, msg, now) {
    const error = text => ws.send(JSON.stringify({type:'matchError',text}))
    this.expire(now)
    const current = this.find()
    if (msg.act==='offer') {
      if (current) return error('対局席は使用中です')
      if (now < state.offerAgain) return error('募集は少し間を空けてください')
      const guest = msg.invite && this.room.members().find(s=>s!==ws && s.deserializeAttachment().id===msg.invite)
      if (msg.invite && !guest) return error('招待したい相手が見つかりません')
      state.offerAgain = now+10000
      delete state.match
      ws.serializeAttachment(state)
      return this.save(ws,{ id:crypto.randomUUID(), players:[participant(state)], invite:guest ? msg.invite : null,
        until:now+120000, game:null, again:[] })
    }
    if (!current || current.match.id!==msg.id) return error('対局状況が変わりました')
    const { ws:owner, match } = current
    const side = match.players.findIndex(p=>p.id===state.id)+1
    if (msg.act==='leave' && (side || match.invite===state.id))
      return this.save(owner,null,match.game && !match.game.turn ? '対局を終了しました' :
        match.game ? state.name+' が対局を中断しました' : '募集を終了しました')
    if (msg.act==='join' && !match.game && !side && (!match.invite || match.invite===state.id)) {
      match.players.push(participant(state))
      match.invite = null
      match.game = startGame()
    } else if (msg.act==='move' && side && match.game?.turn===side && msg.ply===match.game.ply) {
      const game = move(match.game,msg.at)
      if (!game) return error('そこには置けません')
      match.game = game
    } else if (msg.act==='again' && side && match.game?.turn===0 && !match.again.includes(state.id)) {
      match.again.push(state.id)
      if (match.again.length===2) {
        match.id = crypto.randomUUID()
        match.players.reverse()
        match.again = []
        match.game = startGame()
      }
    } else return error('手番と対局状況を確認してください')
    match.until = now+(match.game.turn ? 600000 : 90000)
    this.save(owner,match)
  }
}
