import { Kit, T, label } from './art.js'
import { footHeight } from './town.js'

function model(scene, draw) {
  const root = new T.Group(), kit = new Kit(root)
  draw(kit)
  kit.finish()
  root.visible = false
  root.children.forEach(m => m.castShadow = false)
  scene.add(root)
  return root
}

// A single merged mesh per animal. +Z is the nose.
function kitten(k, coat, asleep) {
  const bib = '#fff1d9', ink = '#32233a'
  k.ball(0,.235,-.042,.184,.191,.268,coat,1)
  k.ball(0,.224,.09,.139,.156,.135,bib)
  k.ball(0,.406,.16,.236,.20,.202,coat,1)
  k.ball(0,.355,.291,.166,.097,.084,bib,1)
  for (const i of [-1,1]) {
    k.cyl(i*.146,.58,.155,.097,.18,coat,4,.006,0,-i*.17)
    k.cyl(i*.15,.582,.194,.063,.119,'#ff9793',4,.005,0,-i*.17)
    k.ball(i*.095,.423,.344,.026,asleep ? .009 : .035,.013,ink,1)
    for (const z of [-.15,.118]) k.ball(i*.092,.063,z,.072,.082,.093,bib)
    for (const y of [.34,.38]) k.beam([i*.12,y,.347],[i*.265,y+.018,.339],.01,ink)
  }
  k.ball(0,.373,.38,.028,.018,.013,'#ce6860')
  for (const x of [-.057,0,.057]) k.box(x,.551,.294,.024,.068,.014,'#68414b',0,.45)
  k.beam([0,.169,-.183],[.24,.25,-.37],.087,coat)
  k.beam([.24,.25,-.355],[.32,.48,-.29],.079,coat)
  k.ball(.32,.48,-.29,.054,.072,.054,bib)
}

export function streetView(scene, cats) {
  const purr=new T.Sprite(new T.SpriteMaterial({map:label('♥ ♪','#fff8dd','#382f47').map,depthWrite:false}))
  purr.scale.set(.338,.164,1)
  scene.add(purr)
  const coats = ['#e78947','#868499','#f3dcc6','#6c5761']
  const kittens = cats.map((cat,i) => model(scene,k => kitten(k,coats[i],cat.kind === 'sleep')))
  // Plaza bench and the flat parapet of 月見堂. Yield the bench to seated players.
  const naps = [[-3.09,.53,-21.82,.53],[-6.02,6.755,16.7,1.15]].map(([x,y,z,dir],i)=>{
    const m=model(scene,k=>kitten(k,coats[i+1],true))
    m.position.set(x,y,z)
    m.rotation.y=dir
    return m
  })
  return (time, player, lamps, actors, nearby) => {
    for(const [i,m] of naps.entries()){
      const {x,z}=m.position
      m.visible=lamps>.52 && Math.hypot(x-player.x,z-player.z)<24
      if(!m.visible)continue
      if(!i){
        const close=p=>p.seat && Math.hypot(p.x-x,p.z-z)<1.24
        if(actors.some(close)||nearby().some(close))m.visible=false
      }
      m.scale.y=.55+.019*Math.sin(time*2)
    }
    purr.visible=false
    for (const [i, cat] of cats.entries()) {
      const m = kittens[i]
      m.visible = Math.hypot(cat.x-player.x,cat.z-player.z) < 20
      if (!m.visible) continue
      const happy = cat.happy > time
      const step = cat.walking ? Math.sin(time*22) : 0
      const asleep = !happy && cat.kind === 'sleep' && !cat.walking
      m.position.set(cat.x,footHeight(cat.x,cat.z)+.024+.036*Math.abs(step),cat.z)
      if(happy){
        purr.visible=true
        purr.position.set(cat.x,m.position.y+.842+.035*Math.sin(time*6),cat.z)
      }
      m.scale.y = (asleep ? .55 : 1) + Math.sin(time*3)*.022
      m.rotation.set(happy ? -.13 : 0, cat.dir, happy ? .24*Math.sin(time*9) : .086*step,'YXZ')
    }
  }
}
