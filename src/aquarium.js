import {T,Kit,TAU,flat} from './art.js'

const finShape=new T.IcosahedronGeometry(1,1)
// A tapered, elliptical body along +X, with fins connected to the spine.
// Flex runs on the merged geometry, with a stronger stroke at the tail.
export function swimmer(style,paint,accent,mark=0){
  const root=new T.Group(),k=new Kit(root)
  const [depth,width,tail,bubble,breed]=style
  const verts=[],tri=[],cols=[]
  const shade=new T.Color()
  for(let j=0;j<=16;j++){
    const u=j/16,s=Math.sin(u*Math.PI)**.58*(.48+u*.92)
    for(let i=0;i<16;i++){
      const a=i*TAU/16,h=Math.cos(a)
      verts.push(u-.48,s*h*depth+(breed===1&&h>0?.084*h*Math.sin(u*Math.PI)**3:0),s*Math.sin(a)*width)
      const pattern=mark===1&&j>8&&j<13 ||mark===2&&j%5<2||mark===3&&Math.abs(h)<.14||mark===4&&Math.sin(j*1.14+Math.sin(a*2))+.63*h>.37
      shade.set(pattern?accent:paint).multiplyScalar(.91+.09*h)
      cols.push(shade.r,shade.g,shade.b)
      if(j){
        const p=j*16+i,q=j*16+(i+1)%16
        tri.push(p-16,q-16,p,p,q-16,q)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(verts.length/3*2),2))
  geo.setIndex(tri);geo.computeVertexNormals()
  k.add(geo,k.solid,0,0,0,1,1,1)
  const fin=(x,y,z,a,b,c,angle)=>k.add(finShape,accent,x,y,z,a,b,c,0,0,angle)
  for(const s of [-1,1]){
    fin(-.626,s*tail*.46,s*.036,.269,tail*.43,.039,-s*.52)
    fin(.064,-depth*.41,s*width,.17,.082,.046,.28)
    const z=(width*.81+(bubble?.042:0))*s
    if(bubble)k.ball(.33,.056,z,.107,.101,.113,paint,1)
    k.ball(.34,.063,z+s*(bubble?.077:.007),.069,.066,.043,'#fffce6',1)
    k.ball(.353,.066,z+s*(bubble?.107:.037),.045,.048,.028,'#101d2b',1)
    k.ball(.372,.088,z+s*(bubble?.129:.059),.013,.014,.009,'#ffffff')
  }
  if(breed===3){
    for(let j=0;j<7;j++)k.ball(.314+.076*Math.cos(j*2.7),.202+.049*Math.sin(j*2.7),(j%3-1)*.095,.106,.096,.092,accent,1)
  }else fin(-.014,depth*.94,0,.213,.102,.034,.13)
  k.ball(.516,-.017,0,.037,.035,.062,'#612b32')
  k.finish()
  const clock={value:0}
  k.solid.onBeforeCompile=s=>{
    s.uniforms.stroke=clock
    s.vertexShader='uniform float stroke;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float t=stroke+position.x*3.5;
      transformed.z+=sin(t)*(.026+.26*pow(max(0.,.27-position.x),2.));
      if(position.x>.49)transformed.y*=1.+.47*sin(stroke*.65);
      transformed.y+=.04*sin(t)*smoothstep(.12,.28,abs(position.z));
    `)
  }
  k.solid.customProgramCacheKey=()=>'fishSpine'
  root.userData.stroke=clock
  return root
}

export function aquarist(p,updates){
  const {k,box,cyl,ball,plane,beam,block,bench,tag}=p
  const glass=flat('#93d2f0',{transparent:true,opacity:.16,depthWrite:false})
  const steel='#25495a',lamp='!#b5faff'
  let n=0
  for(const [x,z,w] of [[-3.42,-3.81,4.82],[2.94,-3.81,4.75],[-3.97,-.39,3.69],[-4.02,3.7,3.48],[3.71,.46,3.49]]){
    block(x,z,w,1.24,1.98)
    box(x,.29,z,w,.58,1.26,steel)
    box(x,.62,z,w,.11,1.22,'#dcb982')
    box(x,1.26,z-.63,w,1.29,.062,'#17617d')
    box(x,1.254,z,w,1.17,1.21,glass)
    box(x,1.94,z+.54,w+.05,.087,.18,steel)
    box(x,1.94,z-.54,w+.05,.087,.18,steel)
    box(x,1.887,z+.56,w-.14,.045,.071,lamp)
    for(let s of [-1,1])box(x+s*w/2,1.26,z+.616,.048,1.34,.063,steel)
    k.glow(x,1.76,z+.57,3.13,0x76eeff,.37)
    box(x-w*.42,1.54,z-.49,.29,.66,.19,steel)
    for(let j=0;j<38;j++)ball(x+(j/38-.48)*w,.669,z+.48*Math.sin(j*7),.083,.056,.105,j%3?'#cf9361':'#fff3b0')
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const a=x+(.27+.033*i)*w
      beam([a,.67,z-.4],[a+.16*Math.sin(j*4),1.05+.33*Math.sin(i+2*j),z-.49],.084,j%2?'#428657':'#6cbd58')
    }
    tag(['和金','琉金','出目金','らんちゅう','更紗和金'][n/4],x,.32,z+.643,1.41,.36,'#154358')
    const bubbles=new T.Group();k.root.add(bubbles)
    const kit=new Kit(bubbles)
    for(let i=0;i<9;i++)kit.ball(.066*Math.sin(i*3),.033*i,0,.021,.022,.021,lamp)
    kit.finish()
    updates.push(t=>bubbles.position.set(x-w*.41,.7+(t*.53+x+8)%.83,z-90-.26))
    const kind=n/4
    const feed=new T.Group(),flakes=new Kit(feed)
    for(let j=0;j<11;j++)flakes.ball(.18*(j-5),.038*Math.sin(j*5),.116*Math.sin(j),.035,.028,.034,'#ffb344')
    flakes.finish()
    k.root.add(feed)
    updates.push((t,night,lamps,weather,player)=>{
      const age=t-player.feedAt
      feed.visible=player.tank===kind&&age>=0&&age<4
      if(feed.visible){
        feed.position.set(x,1.865-age*.08,z-90)
        feed.scale.setScalar(Math.min(1,4-age))
      }
    })
    for(let j=0;j<4;j++){
      const id=n++
      const body=[[.197,.153,.258],[.333,.253,.434],[.314,.264,.41,1],[.343,.249,.19],[.212,.17,.26]][kind]
      const fish=swimmer([...body.slice(0,3),body[3],kind],
        ['#fa5627','#ffb556','#272033','#ff8025','#fffbe7'][kind],kind===2?'#543446':'#ed3922',kind===4?4:0)
      fish.scale.setScalar(.36+.043*(id%3))
      k.root.add(fish)
      updates.push((t,night,lamps,weather,player)=>{
        const near=Math.hypot(x-player.x,z-90-player.z)
        const at=near<7?t:Math.floor(t*9)/9
        const a=at*(.47+.039*(id%6))+id*2.397
        const age=t-player.feedAt
        const attention=age>=0&&age<6&&player.tank===kind?Math.min(1,age*1.7,6-age):0
        const hungry=near<2.45&&j===1
        const u=a+.48*Math.sin(a*1.27)
        const dx=(w*.5-.65)*Math.sin(u),dz=.24*Math.cos(u)
        fish.position.set(x+dx,1.14+.097*j+.161*Math.sin(a*1.72),z-90+dz+.079*Math.sin(a*.47))
        if(hungry){fish.position.z=z-90+.38;fish.position.y=1.57+.061*Math.sin(a)}
        if(attention){
          const pos=fish.position
          pos.x+=attention*(x+(j-1.5)*.59-pos.x)
          pos.y+=attention*(1.499+.064*Math.sin(t*7+j)-pos.y)
          pos.z+=attention*(z-90+.18*Math.cos(j*3)-pos.z)
        }
        fish.rotation.y=Math.atan2(.51*Math.sin(u),Math.cos(u))
        fish.rotation.z=.17*Math.cos(a*1.72)
        fish.userData.stroke.value=at*(6+id%4)
      })
    }
  }
  bench(4.7,2.85,-Math.PI/2,steel)
}
