// The water of the hotel's pool. What lies under it is worked out for every ray of sight: the ray bends at
// the surface and runs on to the tiles, the steps or the wall, and the water takes the red out of the light on
// the way. So the shallow steps look clear and the far end turquoise, and the floor sways with the waves.
// Towards the sea the water runs over the rim in a thin sheet. After dark lamps burn in the near wall.
import { T } from './art.js'
import { away, bath, land, pool, site, swell, within, toHouse, inPool } from './hotel-plan.js'

const half = Math.PI / 2, most = 6
const box = { u0: 7.6, u1: 30.4, v0: 15.6, v1: 21, n: 228, m: 54 }
const over = ([u, v]) => v > 18.6 && u > 8.9 // where the rim lies under the water

// How far every place is from the walls, negative outside, as a picture for the shader.
function depths() {
  const { u0, u1, v0, v1, n, m } = box, data = new Uint16Array(n * m), [l, r, top] = bath.tongue
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const u = u0 + (u1 - u0) * (i + .5) / n, v = v0 + (v1 - v0) * (j + .5) / m
    const wall = (within(pool, u, v) ? 1 : -1) * away(pool, u, v)
    const du = Math.max(l - u, u - r), dv = v - top, stone = du > 0 && dv > 0 ? Math.hypot(du, dv) : Math.max(du, dv)
    data[j * n + i] = T.DataUtils.toHalfFloat(Math.min(wall, stone))
  }
  const map = new T.DataTexture(data, n, m, T.RedFormat, T.HalfFloatType)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export function poolWater(own) {
  // On the sea side the sheet goes on over the stone to the brink of the land, and falls.
  const shore = swell(land, .2), brink = p => {
    let far = 0
    const k = pool.indexOf(p), a = swell(pool, 1)[k], x = a[0] - p[0], y = a[1] - p[1], l = Math.hypot(x, y)
    while (far < 1.7 && within(shore, p[0] + x / l * far, p[1] + y / l * far)) far += .02
    return far < 1.7 ? [p[0] + x / l * far, p[1] + y / l * far] : null
  }
  const ends = pool.map(p => over(p) && brink(p)), outline = pool.map((p, i) => ends[i] || p)
  const top = new T.ShapeGeometry(new T.Shape(outline.map(p => new T.Vector2(...p)))).rotateX(-half).toNonIndexed(), lip = []
  outline.forEach((p, i) => {
    const j = (i + 1) % outline.length, q = outline[j]
    if (ends[i] && ends[j]) for (const [c, y] of [[p, 0], [p, -.9], [q, 0], [q, 0], [p, -.9], [q, -.9]]) lip.push(c[0], y, -c[1])
  })
  const shape = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([...top.attributes.position.array, ...lip], 3))
  const swimmers = { value: Array.from({ length: most }, () => new T.Vector3(0, 0, 0)) }
  const steps = bath.steps.map(([u, y], i) => new T.Vector3(u, (bath.steps[i + 1]?.[0] ?? bath.foot), y))
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, side: T.DoubleSide,
    uniforms: {
      ...own, swimmers, walls: { value: depths() }, sunAt: { value: new T.Vector3(.63, .74, -.25).normalize().applyAxisAngle(new T.Vector3(0, 1, 0), site.turn) }, steps: { value: steps },
      fogColor: { value: new T.Color() }, fogDensity: { value: 0 }, fogNear: { value: 1 }, fogFar: { value: 2 },
    },
    vertexShader: 'varying vec3 vAt,vHere,vWay;void main(){vHere=position;vec4 w=modelMatrix*vec4(position,1.);vAt=w.xyz;vWay=(w.xyz-cameraPosition)*mat3(modelMatrix);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float time,night,evening,fogDensity;uniform vec3 fogColor,zenith,sunAt,steps[3],swimmers[${most}];uniform sampler2D walls;varying vec3 vAt,vHere,vWay;
    float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float wall(vec2 p){return texture2D(walls,(p-vec2(${box.u0.toFixed(2)},${box.v0.toFixed(2)}))/vec2(${(box.u1 - box.u0).toFixed(2)},${(box.v1 - box.v0).toFixed(2)})).r;}
    // Small waves, and the rings round whoever swims.
    vec2 waves(vec2 p){
      vec2 s=vec2(0.);float t=time;
      s+=vec2(.8,.6)*cos(dot(p,vec2(.8,.6))*3.1+t*1.5)*.016;
      s+=vec2(-.5,.87)*cos(dot(p,vec2(-.5,.87))*4.7-t*1.9+1.3)*.014;
      vec2 q=p*3.4+vec2(t*.42,-t*.33);float e=.12,c=noise(q);
      s+=(vec2(noise(q+vec2(e,0.)),noise(q+vec2(0.,e)))-c)/e*.052;
      q=p*7.3+vec2(-t*.7,t*.55);c=noise(q);s+=(vec2(noise(q+vec2(e,0.)),noise(q+vec2(0.,e)))-c)/e*.022;
      for(int i=0;i<${most};i++)if(swimmers[i].z>0.){vec2 d=p-swimmers[i].xy;float l=length(d)+.001;s+=d/l*sin(l*9.-t*6.5)*exp(-l*1.15)*smoothstep(.1,.6,l)*.16*swimmers[i].z;}
      return s;
    }
    // Light gathered by the waves, drawn on the tiles.
    float net(vec2 p){
      vec2 q=mod(p*2.3+.3*vec2(noise(p*.9),noise(p*.9+4.)),6.2832)-250.,i=q;float c=1.,t=time*.55;
      for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));i=q+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(q.x/(sin(i.x+k)/.005),q.y/(cos(i.y+k)/.005)));}
      c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,1.);
    }
    float seam(vec2 q){vec2 d=fwidth(q),e=abs(fract(q)-.5);e=smoothstep(.5-.05-d,.5-.02-d*.2,e);return max(e.x,e.y)*(1.-smoothstep(.2,.55,max(d.x,d.y)));}
    vec3 glaze(vec2 q,float deep){
      // Small squares of glass, no two quite alike; pale, for the depth makes the colour.
      vec2 cell=floor(q/.10);float near_=1.-smoothstep(.3,.9,max(fwidth(q.x),fwidth(q.y))/.10);
      float one=mix(.5,hash(cell),near_),broad=noise(q*.55);
      vec3 c=mix(vec3(.58,.74,.75),vec3(.80,.89,.86),one*.8+broad*.2);
      c=mix(c,vec3(.36,.60,.68),step(.90,hash(cell+91.))*near_*.6);
      return mix(c,vec3(.90,.95,.92),.55*seam(q/.10)*near_);
    }
    void main(){
      vec2 p=vec2(vHere.x,-vHere.z);float d=length(vWay);vec3 way=vWay/d;
      if(vHere.y<-.003){ // the sheet that falls from the brink
        float veil=noise(vec2(p.x*11.,vHere.y*2.4+time*3.1)),thin=noise(vec2(p.x*2.3+3.,vHere.y*.8+time*1.1));
        vec3 c=mix(vec3(.34,.52,.55),vec3(.88,.96,.97),pow(veil,2.))*mix(1.,.16,night)+evening*vec3(.02,.13,.15);
        gl_FragColor=vec4(c,(.34+.5*veil*thin+.25*thin)*smoothstep(-.9,-.45,vHere.y));return;
      }
      float calm=1./(1.+d*d*.0016);vec2 lean=waves(p)*mix(.35,1.,calm);
      vec3 n=normalize(vec3(-lean.x,1.,lean.y));
      float up=max(.015,dot(-way,n)),shine=.02+.98*pow(1.-up,5.);
      float edge=wall(p);
      // Where the sight goes under water.
      vec3 r=refract(way,n,.75);vec2 run=vec2(r.x,-r.z);float fall=max(.05,-r.y),flat_=length(run)+1e-4;
      float level=${bath.level.toFixed(2)},bed=${bath.bed.toFixed(2)},far=(level-bed)/fall,hit=far;vec3 face=vec3(0.,1.,0.);
      // the steps: three treads and their fronts
      for(int i=0;i<3;i++){
        float t=(level-steps[i].z)/fall,u=p.x+run.x*t;
        if(t<hit&&u<steps[i].y){hit=t;face=vec3(0.,1.,.0);}
        float f=(steps[i].y-p.x)/(abs(run.x)<1e-4?-1e-4:run.x),y=level-fall*f;
        if(f>0.&&f<hit&&run.x<0.&&y<steps[i].z){hit=f;face=vec3(1.,0.,0.);}
      }
      // the walls
      float s=0.;vec2 q=p;
      for(int i=0;i<9;i++){float w=wall(q);if(w<.012||s>hit)break;s+=max(w,.02)/flat_;q=p+run*s;}
      if(s<hit&&edge>.0){hit=max(s,0.);face=vec3(0.);}
      vec2 at=p+run*hit;float y=level-fall*hit;
      bool side_=face.y<.5;
      vec3 base=side_?glaze(vec2(face.x>.5?at.y:at.x+at.y,y),level-y):glaze(at,level-y);
      // a dark line of tiles along the edge of every step
      if(face.y>.5)for(int i=0;i<3;i++)base=mix(base,vec3(.10,.30,.40),(1.-step(.06,abs(at.x-steps[i].y+.06)))*step(steps[i].z-.02,y)*step(y,steps[i].z+.02)*.8);
      float day=1.-night,sun=day*(1.-.45*evening);
      float corner=smoothstep(-.02,.45,wall(at));
      float light=mix(.20,1.,sun)*(side_?.62:mix(.72,1.,corner));
      float gleam=net(at+vec2(.0,y*.4))*(side_?.6:1.)*smoothstep(.0,.35,level-y);
      base*=light;base+=vec3(.95,1.,.86)*gleam*(.42*sun+.08*evening);
      // lamps in the near wall, one every two metres
      float lampU=fract((at.x-.8)*.5)-.5,away_=max(0.,at.y-16.6),on=evening;
      float pour=exp(-lampU*lampU*5./(.25+away_*.5))*exp(-away_*.55)*1.5+.58*exp(-away_*.16);
      vec3 lampTone=mix(vec3(1.,.90,.68),vec3(.55,.95,1.),.62);
      base+=on*lampTone*pour*glaze(at,0.)*(.62+.9*gleam);
      if(side_&&abs(at.y-16.6)<.06){float m=length(vec2(lampU*2.,y+.38));base+=on*vec3(1.,.97,.86)*(smoothstep(.10,.06,m)*2.2+.5*exp(-m*5.));base=mix(base,vec3(.75),(1.-on)*smoothstep(.11,.09,m)*.5);}
      // the water itself
      float through=hit+(level-y)*.8;
      vec3 kept=exp(-vec3(.50,.085,.070)*through);
      vec3 body=mix(vec3(.05,.37,.47)*mix(1.,.62,evening*day),vec3(.008,.055,.10)+on*vec3(.015,.30,.36)*(.4+.6*exp(-away_*.4)),night);
      vec3 col=base*kept*mix(.86,1.,night)+body*(1.-exp(-through*.24));
      // over the rim it is only a film on wet stone
      float run_=noise(vec2(p.x*7.+noise(p*2.)*1.4,edge*3.2+time*1.3));
      vec3 wetStone=mix(vec3(.30,.37,.37),vec3(.42,.49,.47),noise(p*vec2(5.,2.)))*light;
      vec3 film=mix(wetStone,body,.42)+vec3(.9,1.,1.)*pow(run_,5.)*.38*mix(.2,1.,sun)+on*vec3(.02,.12,.14)*exp(edge*1.2);
      float rim=smoothstep(.0,-.05,edge);col=mix(col,film,rim);
      // the line where water and wall meet
      col+=vec3(.75,.9,.9)*smoothstep(.05,.0,abs(edge-.015))*(.10+.16*sun)*(1.-rim);
      // the sky and the sun on the surface
      vec3 haze=pow(fogColor,vec3(.4545)),back=reflect(way,n);
      vec3 sky=mix(haze,zenith,smoothstep(.02,.62,back.y));
      col=mix(col,sky,clamp(shine*mix(1.,.8,rim),0.,.94));
      float spark=max(0.,dot(back,sunAt));col+=vec3(1.,.95,.82)*(pow(spark,420.)*2.2+pow(spark,60.)*.10)*sun;
      // whoever is in the water shows through it
      float a=1.;vec2 seen_=p+run/fall*.28;
      for(int i=0;i<${most};i++)if(swimmers[i].z>0.)a=min(a,1.-.52*swimmers[i].z*smoothstep(1.05,.45,length(seen_-swimmers[i].xy)));
      a=max(a,clamp(shine*1.1,0.,1.));
      float fog=1.-exp(-fogDensity*fogDensity*d*d);
      gl_FragColor=vec4(mix(col,haze,fog*(1.-.6*night)),a);
    }`,
  })
  const mesh = new T.Mesh(shape, material), strength = new Map()
  mesh.position.y = bath.level
  mesh.renderOrder = 3
  mesh.name = 'hotel-pool'
  return { mesh, tick(people, elapsed = .016) {
    let n = 0
    for (const p of people) {
      if (n === most) break
      if (!p.swim || p.room !== 'sea' || !inPool(p.x, p.z, .1)) { strength.delete(p); continue }
      const at = toHouse(p.x, p.z), s = Math.min(1, (strength.get(p) ?? 0) + elapsed * 2), moving = p.action === 'walk' ? 1 : .55
      strength.set(p, s)
      swimmers.value[n++].set(at.u, at.v, s * moving)
    }
    for (; n < most; n++) swimmers.value[n].z = 0
  } }
}
