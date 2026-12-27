import { T, Kit, half, label, worldPlane, tiled, flat, canvas, lampTex } from './art.js'
import { Ground } from './town.js'

export const fittings = typeof embeddedShop==='undefined'?null:embeddedShop
const walnut='#774331', oak='#af6942', dark='#312332', paper='#fff1d3', brass='#e4aa52'
export const hues=['#39789a','#db5344','#529476','#db9c43','#733c57','#577353','#e99788']
export function painting(theme) {
  const stars=/星|銀河|月夜|星図/.test(theme),sun=/夕/.test(theme),fuji=theme==='富士',map=theme==='地図'
  return flat(0xffffff,{map:canvas(512,256,c=>{
    const grad=c.createLinearGradient(0,0,0,240)
    for(const [i,s] of (stars?['#080926','#3c346c','#ec9190']:sun?['#a46286','#ff9661','#ffe9ac']:['#459ed2','#85def1','#fff4d8']).entries())
      grad.addColorStop(i/2,s)
    c.fillStyle=grad;c.fillRect(0,0,512,256)
    function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
    function path(d,col){c.fillStyle=col;c.fill(new Path2D(d))}
    if(map){
      for(let i=0;i<12;i++)dot((i*161)%480,80+Math.sin(i*5)*48,24+i%3*9,'#78ae76')
      for(let i=0;i<6;i++){c.fillStyle='#fffa';c.fillRect(i*88,0,2,256);c.fillRect(0,i*51,512,2)}
      return
    }
    if(stars){
      for(let i=0;i<1120;i++){
        let x=i*137.51%512
        dot(x,i<680?221-.42*x+55*Math.sin(i*38.4)*Math.cos(i*12):i*31.03%256,i%22===0?2:1,i%6?'#ffffff99':'#ffcb8566')
      }
      if(theme==='星図') {c.strokeStyle='#ffe695';c.lineWidth=2;c.stroke(new Path2D('M44 140L92 52L155 136L221 69L281 176L342 106L410 135L462 33'));return}
    }
    if(theme==='銀河')return
    dot(354,105,39,'#fff4c5')
    if(theme==='夕月')dot(87,53,23,'#fff5d5')
    path('M0 145L65 125L120 133L200 121L256 139L356 152L480 120L512 133V189H0Z',stars?'#272041':'#597998')
    if(fuji){path('M48 160L214 40H286L441 160','#2c5687');path('M149 87L214 40H286L351 90L277 73L256 84L217 68Z','#fff9e5')}
    c.fillStyle=stars?'#172144':sun?'#95576e':'#268ba3';c.fillRect(0,151,512,105)
    for(let i=0;i<90;i++){c.fillStyle=i%3?'#fff5':'#ffd681bb';c.fillRect(i%3?i*156.7%512:336+Math.sin(i)*29,152+i*5%104,6+i%38,2)}
    if(!fuji){
      path('M0 183L86 157L185 198L0 215Z','#334358')
      c.fillStyle=paper;c.fillRect(68,82,34,89);c.fillStyle='#c64c3b';c.fillRect(68,104,34,21);c.fillRect(64,74,42,10)
      path('M60 74L85 52L110 74Z','#343046')
      path('M393 179H462L444 193H409Z M424 102V174H389Z M429 119L461 174H429Z',paper)
    }
  })})
}

// One local coordinate system for models, click targets and seating.
// Inward faces close the room behind the tracking camera. Keep the facade
// one-sided so that a camera just outside the entry can follow the player.
// A slatted step behind a tall counter, so that whoever serves there is seen
// over it. Its top is what the keeper stands on.
export function footboard(room,h=.32){
  const {x,z}=room.host,k=new Kit(room.group)
  for(const s of [-1,1])k.box(x+s*.42,(h-.05)/2,z,.08,h-.05,.6,'#5c3a26')
  for(let i=0;i<5;i++)k.box(x,h-.025,z-.26+i*.13,1.06,.05,.11,i%2?'#a8764a':'#b58355')
  k.finish()
  room.ground.block(x,z,1.06,.64,h)
  room.ground.platformHeight=h
}
export function enclosure(k,X,Z,roof=6.77){
  const m=flat('#432b32')
  for(let i=0;i<4;i++)k.group(0,0,0,i*half,()=>{
    const a=i%2?Z:X,b=i%2?X:Z
    k.plane(0,3,-b-11,a*2+23,7.6,m)
  })
  k.plane(0,roof,0,2*X+23,2*Z+23,m,0,half)
}
export function exitPanel(k,depth,trim,text='出 口'){
  const timber=flat('#81452f'),edge=flat('#452930'),lit=flat('#ffda93'),metal=flat('#ecc479')
  const panel=(x,y,d,w,h,m)=>k.plane(x,y,depth+d,w,h,m)
  panel(0,1.52,0,2.24,3.04,edge)
  for(const s of [-1,1]){
    const x=.51*s
    panel(x,1.42,.012,.99,2.78,timber)
    panel(x,1.93,.021,.83,1.48,lit)
    for(let j=-1;j<=1;j++){
      panel(x+.21*j,1.93,.032,.034,1.49,edge)
      panel(x,1.93+j*.37,.034,.85,.037,edge)
    }
    panel(x,.55,.031,.82,.78,edge)
    panel(x,.55,.044,.74,.7,timber)
    panel(s*.152,1.07,.053,.113,.31,metal)
    panel(s*.152,1.07,.056,.072,.249,edge)
  }
  for(const y of [.065,2.82,3.02])panel(0,y,.063,2.37,.081,metal)
  const width=text.length>3?1.95:1.04
  panel(0,2.94,.079,width+.08,.431,edge)
  panel(0,2.94,.084,width,.36,label(text,paper,trim))
}
export function furnish(scene,{wall,trim,w=13,d=12,sky=false,tatami=false,window='海',dim=false,shell,surface,sideWindow,sidePassage,open,under=-.09},build) {
  const group=new T.Group(),g=new Ground(),k=new Kit(group)
  const X=w/2,Z=d/2
  g.bounds={x:X-.10,z:Z-.03}
  const floor=worldPlane(group,w,d,surface||tiled('wood',w/5,d/4),0,0,-90)
  const box=k.box.bind(k),ball=k.ball.bind(k),cyl=k.cyl.bind(k),plane=k.plane.bind(k),beam=k.beam.bind(k)
  const block=(x,z,a,b,h=1)=>g.block(x,z-90,a,b,h)
  const tag=(text,x,y,z,width,h,bg=trim,fg=paper,dir=0)=>plane(x,y,z,width,h,label(text,fg,bg,78),dir)
  const poster=(type,x,y,z,a,b,dir=0)=>{
    box(x,y,z,a+.18,b+.18,.08,walnut,dir)
    plane(x+.05*Math.sin(dir),y,z+.05*Math.cos(dir),a,b,painting(type),dir)
  }
  function bench(x,z,dir=0,col=trim,kind='椅子',height=.5){
    const pad=kind==='座布団'
    k.group(x,0,z,dir,()=>{
      k.shade(0,0,0,1.37,1.18)
      if(shell){
        if(kind==='理容椅子'&&fittings)return k.model(fittings.barber)
        if(pad){
          box(0,height-.079,0,.83,.14,.81,col)
          for(let i of [-1,1])box(0,height-.056,i*.412,.8,.016,.014,brass)
        }else{
          for(let i of [-1,1])for(let j of [-1,1])box(i*.266,height/2,j*.22,.076,height,.079,walnut)
          cyl(0,height-.07,0,.415,.14,col,14)
          cyl(0,height-.126,0,.427,.044,oak,14)
          if(kind!=='スツール'){
            for(let i of [-1,0,1])box(i*.284,height+.236,-.31,.058,.62,.072,walnut)
            box(0,height+.509,-.31,.767,.24,.105,col)
          }
        }
        return
      }
      if(!pad){
        for(let i of [-1,1])box(i*.29,height*.46,0,.09,height*.92,.56,walnut)
        if(kind!=='スツール')box(0,height+.19,-.3,.77,.63,.12,col)
      }
      box(0,height-.07,0,.77,.14,.64,col)
      box(0,height-.085,.323,.66,.014,.01,brass)
    })
    if(!pad)block(x,z,.55,.43,height)
    g.seat({x,z:z-90,dir,kind,height,forward:pad?0:-.74})
  }
  function desk(x,z,a=2.36,b=1,h=.76,col=oak){
    if(shell){
      box(x,h-.098,z,a-.024,.093,b-.022,walnut)
      box(x,h-.026,z,a,.052,b,col)
      for(let i of [-1,1])for(let j of [-1,1]){
        const u=x+i*(a/2-.16),v=z+j*(b/2-.14)
        k.shade(u,0,v,.58,.52)
        box(u,.068,v,.127,.112,.121,brass)
      }
    }else box(x,h-.075,z,a,.15,b,col)
    box(x,h-.17,z,a-.1,.06,b-.07,walnut)
    for(let i of [-1,1]){
      if(shell)for(let j of [-1,1])box(x+i*(a/2-.16),h/2-.06,z+j*(b/2-.14),.12,h-.12,.115,walnut)
      else box(x+i*(a/2-.18),h/2-.06,z,.13,h-.12,b*.77,walnut)
    }
    k.shade(x,0,z,a*1.38,b*1.98)
    block(x,z,a-.12,b-.07,h)
  }
  function cup(x,y,z,col=paper,r=.115){
    if(shell&&fittings)return k.group(x,y,z,Math.sin(x+z)*.84,()=>{
      k.frame.scale(new T.Vector3(r/.115,1,r/.115))
      k.model(fittings.kissacup)
    })
    cyl(x,y+.11,z,r,.22,col,10,r*1.15)
    cyl(x,y+.225,z,r*.9,.01,walnut)
    ball(x+r,y+.12,z,.06,.062,.044,col)
    cyl(x,y+.016,z,r*1.43,.02,col)
  }
  function bottle(x,y,z,col=trim){
    cyl(x,y+.19,z,.105,.38,col,8)
    cyl(x,y+.41,z,.105,.09,col,8,.05)
    cyl(x,y+.512,z,.046,.14,col,8)
    cyl(x,y+.59,z,.051,.04,brass,8)
    cyl(x,y+.205,z,.107,.13,paper,8)
    if(shell){
      cyl(x,y+.295,z,.107,.017,brass,8)
      box(x,y+.21,z+.107,.069,.043,.009,col)
    }
  }
  function plant(x,y,z,flowers=false){
    cyl(x,y+.17,z,.17,.34,paper,9,.26)
    if(shell){
      cyl(x,y+.334,z,.275,.053,oak,10)
      cyl(x,y+.361,z,.241,.014,dark,10)
      if(y<.04)k.shade(x,0,z,.91,.91)
    }
    for(let i=0;i<6;i++){
      const a=x+Math.sin(i*2.4)*.18,b=z+Math.cos(i*2.4)*.16,h=y+.54+(i%3)*.14
      beam([x,y+.24,z],[a,h,b],.045,'#4c753c')
      ball(a,h,b,.15,flowers?.11:.23,.14,flowers?hues[1+i%4]:'#5e9950')
      if(flowers)ball(a,h,b+.092,.056,.052,.05,brass)
    }
  }
  function shelf(x,z,a,n,m,stock,dir=0){
    k.group(x,0,z,dir,()=>{
      if(shell){
        k.shade(0,0,0,a*1.42,1.87)
        box(0,3.38,0,a+.18,.11,.71,walnut)
        box(0,.176,0,a,.286,.51,walnut)
        for(let s of [-1,1])box(s*a*.489,1.71,.31,.052,3.24,.044,brass)
      }
      box(0,1.69,-.25,a,3.28,.13,walnut)
      for(let i of [-1,1])box(i*a*.5,1.69,0,.085,3.28,.58,oak)
      for(let j=0;j<n;j++){
        const y=.44+2.8*j/n
        box(0,y-.05,0,a,.1,.64,oak)
        box(0,y-.055,.33,a,.022,.03,'!#ffce83')
        for(let i=0;i<m;i++){
          const xx=(i-(m-1)*.5)*a/m+(shell?.031*Math.sin(i*33+j):0),col=hues[(i+j*3)%7]
          if(shell && (i*11+j*7)%17===12)continue
          if(stock==='bar')bottle(xx,y,.08+(shell?.051*Math.cos(i*j):0),col)
          else if(stock==='books'){box(xx,y+.26,.03,a/m*.83,.52,.34,col);box(xx,y+.17,.204,a/m*.76,.09,.01,paper)}
          else stock(xx,y,.08,col,i,j)
        }
      }
    })
    block(x,z,dir?.56:a,dir?a:.56,3.34)
  }
  function mats(x,z,a,b){
    if(shell){
      box(x,.043,z,a,.087,b,walnut)
      box(x,.088,z,a,.012,b,'#235444')
      const straw=canvas(128,128,c=>{
        c.fillStyle='#e7d797';c.fillRect(0,0,128,128)
        for(let i=0;i<128;i+=3){c.fillStyle='#caba79';c.fillRect(0,i,128,1)}
      })
      const mat=new T.MeshLambertMaterial({map:straw})
      for(let i=-1;i<=1;i++)for(let s of [-1,1])k.ground(x+i*a/3,.098,z+s*b/4,a/3-.081,b/2-.09,mat)
      return
    }
    box(x,.004,z,a,.008,b,'#295355')
    const n=Math.round(a/1.6)
    for(let i=0;i<n;i++)box(x-a/2+(i+.5)*a/n,.011,z,a/n-.05,.006,b-.08,'#ddc986')
  }
  const props={X,Z,k,g,box,ball,cyl,plane,beam,block,tag,poster,bench,desk,cup,bottle,plant,shelf,mats}
  const view=!shell && !sideWindow && window && painting(window)
  if(!open)k.ground(0,under,-90,70,sidePassage?d:70,flat('#291c24'))
  if(!sidePassage&&!open)g.overhead(0,-90-Z,w,.08,6,0)
  if(!open)g.sides=[-1,1].map(s=>g.overhead(s*X,-90,.08,d,6,0))
  k.group(0,0,-90,0,()=>{
    if(!shell)enclosure(k,X,Z)
    if(tatami)mats(0,0,w,d)
    if(!open){
      // Extend the apron just outside the single-sided entrance wall.
      k.ground(0,-.012,Z+3,w,6.15,tatami?flat('#ad9259'):floor.material)
    }
    if(shell){shell(props,group);build(props);return}
    for(let i=0;i<4;i++)k.group(0,0,0,i*half,()=>{
      const a=i%2?d:w,b=i%2?X:Z
      if(i===1 && sideWindow)return sideWindow(props,i,a*.5,b)
      plane(0,3,-b,a,6,flat(wall))
      plane(0,.56,-b+.012,a,1.12,flat(walnut))
      for(const y of [.1,1.14,4.9,5.16])plane(0,y,-b+.025,a,.1,flat(oak))
      for(let j of [-1,1]){
        plane(j*(a/2-.13),2.6,-b+.03,.25,5.2,flat(walnut))
        if(i%2 && view) {
          let x=j*a*.243
          plane(x,2.35,-b+.04,a*.365,2.32,view)
          for(let l=-2;l<=2;l++)plane(x+l*a*.09,2.35,-b+.06,.088,2.37,flat(walnut))
          for(let y of [1.19,2.97,3.51])plane(x,y,-b+.075,a*.37,.09,flat(walnut))
        }
      }
    })
    k.group(0,0,0,Math.PI,()=>exitPanel(k,-Z+.06,trim))
    plane(0,5.95,0,w,d,flat(sky?'#111535':dim?'#362738':'#975737'),0,half)
    if(sky)for(let i=1;i<149;i++)ball(Math.sin(i*3.8)*X,5.86,Math.cos(i*13.1)*Z,.036,.04,.036,'!#fff5c2')
    for(const x of [-X*.56,X*.56])for(const z of [-Z*.45,Z*.47]){
      cyl(x,5.11,z,.022,1.64,dark)
      cyl(x,4.21,z,.38,.31,trim,12,.19)
      ball(x,4.05,z,.215,.175,.215,'!#ffe7a0')
      k.glow(x,4,z,2.24,0xffa95e,.57)
      k.light(x,0,z,6,6,0xffa768,.39)
    }
    build(props) // Existing social rooms keep their layout.
  })
  // Prefer the free aisle, including for end seats against walls.
  for (const slot of g.seats) {
    if(g.can(slot.x,slot.z))continue
    const {x,z}=slot.center
    for(const [dx,dz] of [[0,.81],[0,-.81],[.87,0],[-.87,0],[.78,.78],[-.78,.78],[.78,-.78],[-.78,-.78]]) {
      if(!g.can(x+dx,z+dz))continue
      slot.x=x+dx;slot.z=z+dz;break
    }
  }
  k.finish()
  const light=new T.PointLight(dim?0xffab72:0xffd7ae,dim?13:27,Math.max(w,d),1.86)
  light.position.set(0,3.97,-90)
  group.add(light)
  group.visible=false
  scene.add(group)
  // Dispose only our merged geometry and private artwork. Shared signs,
  // sprites, primitives and textures are reused across visits.
  function dispose(){
    group.removeFromParent()
    group.traverse(o=>{
      if(o.isMesh)o.geometry.dispose()
      const m=o.material
      if(m && m!==floor.material && m.fog!==false && m.map!==lampTex){
        if(m.map && o!==floor)m.map.dispose()
        m.dispose()
      }
    })
    floor.material.map?.dispose()
    floor.material.dispose()
  }
  return {group,ground:g,floor,kit:k,dispose}
}
