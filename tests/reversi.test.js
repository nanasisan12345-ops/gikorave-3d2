import test from 'node:test'
import assert from 'node:assert/strict'
import { captures, choose, move, options, score, startGame } from '../src/reversi.js'
import { Matches } from '../worker/matches.js'

test('黒が先手、初手は4か所。無効な座標、埋まったマス、挟まない手では変更しない', () => {
  const g = startGame()
  assert.deepEqual(options(g.cells,g.turn),[19,26,37,44])
  for (const at of [null,undefined,'19',19.1,-1,64,27,0,18]) assert.equal(move(g,at),null)
  const next = move(g,19)
  assert.deepEqual(next.flips,[27])
  assert.deepEqual(score(next.cells),[59,4,1])
  assert.equal(next.turn,2)
  assert.deepEqual(g,startGame())
})

test('縦横斜めの8方向、複数枚の反転と行端の境界', () => {
  const cells = Array(64).fill(0)
  for (const step of [-9,-8,-7,-1,1,7,8,9]) {
    cells[27+step]=cells[27+step*2]=2
    cells[27+step*3]=1
  }
  const g = move({cells,turn:1,ply:20},27)
  assert.equal(new Set(g.flips).size,16)
  assert.deepEqual(score(g.cells),[39,25,0])
  assert.equal(g.turn,0)
  assert.equal(move(g,0),null)
  cells.fill(0)
  cells[7]=2
  cells[8]=1
  assert.deepEqual(captures(cells,1,6),[])
})

test('置けない側を自動パスして最後の一手まで進み、同数なら引き分け', () => {
  let seed=28, g=startGame()
  while (g.turn) {
    const legal=options(g.cells,g.turn)
    seed=(1664525*seed+1013904223)>>>0
    const next=move(g,legal[seed%legal.length])
    if (next.ply===59) {
      assert.equal(next.turn,g.turn)
      assert.equal(next.passed,3-g.turn)
      assert.deepEqual(options(next.cells,next.passed),[])
    }
    g=next
  }
  assert.equal(g.ply,60)
  assert.deepEqual(score(g.cells),[0,32,32])
})

test('3人とも最後まで合法手だけを選び、ふつうは返せる枚数を優先する', () => {
  for (const level of [0,1,2]) {
    let g=startGame()
    while (g.turn) {
      const legal=options(g.cells,g.turn)
      const i=choose(g,level,()=>.35)
      assert.ok(legal.includes(i))
      if (level===1) assert.equal(captures(g.cells,g.turn,i).length,
        Math.max(...legal.map(at=>captures(g.cells,g.turn,at).length)))
      g=move(g,i)
      assert.equal(score(g.cells)[0],60-g.ply)
    }
    assert.deepEqual(options(g.cells,1),[])
    assert.deepEqual(options(g.cells,2),[])
  }
})

function table() {
  const events=[], errors=[]
  const players=['a','b','c'].map(id=>({
    readyState:1, data:{id,name:id,pose:{avatar:1}},
    serializeAttachment(data) { this.data=structuredClone(data) },
    deserializeAttachment() { return structuredClone(this.data) },
    send(raw) { errors.push(JSON.parse(raw)) },
  }))
  const room={members:()=>players.filter(p=>p.readyState===1),broadcast:m=>events.push(structuredClone(m))}
  const current=()=>new Matches(room).find()?.match
  const act=(i,act,extra={},now=1000)=>{
    const ws=players[i]
    new Matches(room).handle(ws,ws.deserializeAttachment(),{act,id:current()?.id,...extra},now)
    return current()
  }
  return {room,players,events,errors,current,act}
}

test('招待相手以外は入れず、手番違い、重複、観戦者の着手を拒否。切断で解放',()=>{
  const {room,players,errors,events,act,current}=table()
  const invite=act(0,'offer',{invite:'b'})
  assert.equal(invite.invite,'b')
  assert.deepEqual(act(2,'join'),invite)
  assert.deepEqual(act(2,'offer'),invite)
  const g=act(1,'join')
  assert.deepEqual(g.game,startGame())
  for(const i of [1,2]) assert.deepEqual(act(i,'move',{at:19,ply:0}),g)
  assert.deepEqual(act(0,'move',{at:10,ply:0}),g)
  const next=act(0,'move',{at:19,ply:0})
  assert.deepEqual(act(1,'move',{at:18,ply:0}),next)
  assert.deepEqual(act(2,'leave'),next)
  assert.equal(errors.length,7)
  assert.equal(events.length,3)
  assert.deepEqual(current().game,move(startGame(),19))
  assert.deepEqual(players[0].data.pose,{avatar:1})
  players[0].readyState=3
  new Matches(room).leave(players[0],players[0].data)
  assert.equal(events.at(-1).match,null)
  assert.equal(current(),undefined)
})

test('公開募集から終局、双方の再戦同意で白黒交代。古い対局の操作は無効',()=>{
  const {act,events}=table()
  const first=act(0,'offer')
  let m=act(1,'join')
  while(m.game.turn) {
    const {turn,cells,ply}=m.game
    m=act(turn-1,'move',{at:options(cells,turn)[0],ply})
  }
  assert.equal(events.length,2+m.game.ply)
  const wait=act(0,'again')
  assert.deepEqual(wait.again,['a'])
  assert.deepEqual(act(0,'again'),wait)
  assert.deepEqual(act(2,'again'),wait)
  const second=act(1,'again')
  assert.notEqual(second.id,first.id)
  assert.deepEqual(second.players.map(p=>p.id),['b','a'])
  assert.deepEqual(second.game,startGame())
  assert.deepEqual(act(1,'leave',{id:first.id}),second)
  assert.equal(act(0,'leave'),undefined)
})

test('招待の辞退、募集の連打抑止、募集と対局の時間切れ',()=>{
  const {room,act,current}=table()
  assert.equal(act(0,'offer',{invite:'missing'}),undefined)
  act(0,'offer',{invite:'b'})
  assert.equal(act(1,'leave'),undefined)
  assert.equal(act(0,'offer'),undefined)
  const offer=act(0,'offer',{},11001)
  const t=new Matches(room)
  t.expire(offer.until)
  assert.equal(current(),undefined)
  act(0,'offer',{},offer.until+1)
  const game=act(1,'join',{},offer.until+2)
  t.expire(game.until-1)
  assert.deepEqual(current(),game)
  t.expire(game.until)
  assert.equal(current(),undefined)
})
