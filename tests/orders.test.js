import test from 'node:test'
import assert from 'node:assert/strict'
import {menus,serve,finished,bite,validOrder,visibleOrder} from '../src/orders.js'
import {hand,sip} from '../src/drinks.js'

test('every menu can be finished in three spaced actions without using up a can',()=>{
  const p={}
  hand(p,'tea',0)
  for(const options of Object.values(menus)){
    assert(options.length>=2)
    for(const option of options){
      serve(p,option)
      assert(validOrder(p.meal.kind,3))
      for(const t of [1,2,3]){
        assert(bite(p,t))
        assert(!bite(p,t+.1))
        assert.equal(p.meal.left,3-t)
        assert(validOrder(p.meal.kind,p.meal.left))
        sip(p,t)
        assert.equal(p.sips,0)
        assert(!finished(p,t+.9))
      }
      assert(!bite(p,4))
      assert(finished(p,4))
    }
  }
  p.meal=null
  sip(p,5)
  assert.equal(p.sips,1)
})
test('dish poses only accept known styles and a bounded whole serving count',()=>{
  for(const bad of ['unknown','constructor',null,['tako'],{}])assert(!validOrder(bad,2))
  for(const bad of [-1,4,NaN,'2',null,1.5])assert(!validOrder('tako',bad))
})

test('only cart drinks can be carried through the town and never while swimming',()=>{
  for(const [,kind] of menus.レモンソーダ){
    assert(visibleOrder('plaza',false,kind,3))
    assert(visibleOrder('street',false,kind,0))
    assert(!visibleOrder('sea',1,kind,2))
    assert(!visibleOrder('plaza',false,kind,4))
  }
  assert(!visibleOrder('plaza',false,'tako',1))
  assert(visibleOrder('door60',false,'tako',1))
  // Festival food is eaten on the ground beside the stalls.
  assert(visibleOrder('jinja',false,'cloud',2)&&!visibleOrder('jinja',true,'cloud',2))
})
