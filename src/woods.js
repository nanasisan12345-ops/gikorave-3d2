// Trees by species. Models come from tools/blender/trees.py. Leaves, bark, wind,
// snow and leaf fall use the materials shared by the whole town.
import {T} from './art.js'

const TAU=Math.PI*2
const models=()=>typeof embeddedCampus==='undefined'?null:embeddedCampus
const leaves=[0x3f8f4a,0x5aa851,0x2f7a43],bark=0x663d33
// Which of the seasonal colours a kind may wear: 0-4 turn from green to gold and
// red, 5-9 blossom in spring. Kinds without a list are evergreen.
const colours={
  'sakura-a':[[6,7,5],[7,9,6],[6,9,7]],'sakura-b':[[7,6,9],[5,6,7]],shidare:[[9,7,6],[5,6,7]],
  keyaki:[[1,2,0],[2,1,4]],ichou:[[4,2,4],[2,4,4]],momiji:[[3,1,0],[1,3,1]],kunugi:[[0,1,3],[2,0,1]],shirakaba:[[4,2,1],[2,4,2]],yanagi:[[1,2,4],[2,1,2]],
}
// Reach of the leaves and full height at scale 1.
export const sizes={
  'sakura-a':[2.25,4.87],'sakura-b':[1.55,5.51],shidare:[1.91,5.15],keyaki:[2.05,5.64],ichou:[1.26,5.71],momiji:[1.99,4.94],kunugi:[2.1,5.25],shirakaba:[1.52,5.63],yanagi:[1.95,5.13],
  kusu:[1.95,5.09],'matsu-a':[1.94,5.29],'matsu-b':[1.94,5.04],'sugi-a':[1.59,7.4],'sugi-b':[1.64,6.75],hinoki:[1.19,5.96],momi:[2.16,5.62],
}
const kinds=new Map()
// A leaf body closes towards its own middle when it falls, so every connected
// piece of the model is kept apart.
function pieces(part){
  const {mm,indices}=part,parent=[],ids=new Map(),at=[]
  const find=i=>{while(parent[i]!==i)i=parent[i]=parent[parent[i]];return i}
  for(let i=0;i<mm.length/3;i++){
    const key=mm.slice(i*3,i*3+3).join()
    if(!ids.has(key)){ids.set(key,parent.length);parent.push(parent.length)}
    at.push(ids.get(key))
  }
  for(let i=0;i<indices.length;i+=3)for(const j of [1,2])parent[find(at[indices[i+j]])]=find(at[indices[i]])
  const groups=new Map()
  for(let i=0;i<indices.length;i+=3){const r=find(at[indices[i]]);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(...indices.slice(i,i+3))}
  return [...groups.values()].map(list=>shape(mm,list,true))
}
function shape(mm,indices,centred){
  const box=new T.Box3(),v=new T.Vector3(),c=new T.Vector3()
  if(centred){for(const i of indices)box.expandByPoint(v.fromArray(mm,i*3).multiplyScalar(.001));box.getCenter(c)}
  const used=new Map(),pos=[],index=indices.map(i=>{
    if(!used.has(i)){used.set(i,pos.length/3);pos.push(mm[i*3]/1000-c.x,mm[i*3+1]/1000-c.y,mm[i*3+2]/1000-c.z)}
    return used.get(i)
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(pos.length/3*2),2))
  geo.setIndex(index);geo.computeVertexNormals()
  return {geo,c}
}
function kind(name){
  if(!kinds.has(name)){
    const parts=models()?.['tree-'+name]
    if(!parts)return null
    kinds.set(name,parts.map(p=>{const leaf=leaves.indexOf(p.color);return {leaf,color:p.color,shapes:leaf>=0&&colours[name]?pieces(p):[shape(p.mm,p.indices,false)]}}))
  }
  return kinds.get(name)
}
// Fixed for a place, so the town looks the same on every visit and device.
export const chance=(x,z,n=1)=>{const v=Math.sin(x*12.9898+z*78.233+n*37.719)*43758.5453;return v-Math.floor(v)}
export const pick=(list,x,z,n=1)=>list[Math.floor(chance(x,z,n)*list.length)]

// A tree of the wood, fitted into the height and breadth of its place.
export const stand=(k,name,x,y,z,height,reach)=>plant(k,name,x,y,z,height/sizes[name][1],reach/sizes[name][0])
// s is the height, wide the breadth. Neither moves the leaves below their frame.
export function plant(k,name,x,y,z,s=1,wide=s,yaw=chance(x,z,5)*TAU){
  const parts=kind(name)
  if(!parts)return false
  const list=colours[name],turn=Math.floor(chance(x,z,6)*3),worn=list?.[Math.floor(chance(x,z,7)*list.length)]
  k.group(x,y,z,yaw,()=>{
    for(const {leaf,color,shapes} of parts){
      const paint=leaf>=0?(worn?k.trees[worn[(leaf+turn)%3]]:k.needles[(leaf+turn)%3]):color===bark?k.bark:color
      for(const {geo,c} of shapes)k.add(geo,paint,c.x*wide,c.y*s,c.z*wide,wide,s,wide)
    }
  })
  return true
}
