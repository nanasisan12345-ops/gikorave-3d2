// What the surfaces inside the hotel are made of. The light comes with the models (lit.js); the grain of
// stone, timber, cloth and hide is worked out from the place, so no pictures are loaded. A little "metal"
// in a finish names the grain (tools/blender/hotel_ground.py): real metal is .8 and more.
import { T, canvas } from './art.js'
import { cutNear } from './art.js'
import { litMaterial } from './lit.js'
import { curveV, end, glassAt, lobby } from './hotel-ground-plan.js'

const noise = `
float fHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float fCloud(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(fHash(i),fHash(i+vec3(1,0,0)),f.x),mix(fHash(i+vec3(0,1,0)),fHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(fHash(i+vec3(0,0,1)),fHash(i+vec3(1,0,1)),f.x),mix(fHash(i+vec3(0,1,1)),fHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fLine(float x,float w){float d=fwidth(x);x=abs(fract(x)-.5);return smoothstep(.5-w-d,.5-w*.4,x)*(1.-smoothstep(.25,.6,d));}
`
// x runs along the rooms, z away from the sea, y up.
const grain = `
{vec3 w_=abs(vWay);bool up_=w_.y>.6;float near_=1.-smoothstep(7.,24.,length(vViewPosition)),k_=vFinish.x;
#define OF(k) (abs(k_-k)<.008)
if(k_<.5&&k_>.02){
  if(OF(.04)){ // slabs on the floor, courses on the wall, cut along the vein
    vec2 q=up_?vAt.xz/vec2(1.2,.8):vec2((w_.x>w_.z?vAt.z:vAt.x)/1.3,vAt.y/.62);q.x+=.5*mod(floor(q.y),2.);vec2 cell=floor(q);
    float vein=fCloud(up_?vec3(vAt.x*.9+fCloud(vAt*.7)*2.,cell.x*3.+cell.y,vAt.z*7.):vec3(vAt.x*.8,vAt.y*12.+fCloud(vAt*.9)*2.4,vAt.z*.8)),fine=fCloud(up_?vec3(vAt.x*3.,1.,vAt.z*26.):vec3(vAt.x*2.6,vAt.y*40.,vAt.z*2.6));
    diffuseColor.rgb*=(.93+.11*fHash(vec3(cell,2.)))*(1.-.13*smoothstep(.4,.9,vein)-.09*smoothstep(.55,.9,fine)*near_)*(1.-.34*max(fLine(q.x+.5,.006),fLine(q.y+.5,.009)));
    grit=.10*vein-.04;
  }else if(OF(.08)){ // boards of oak, laid along the rooms
    float across=(up_?vAt.z:w_.x>w_.z?vAt.z:vAt.x)/.17,board=floor(across),along=(up_?vAt.x:vAt.y)/2.3+fHash(vec3(board,4.,1.)),piece=floor(along);
    float rings=fCloud(vec3((up_?vAt.x:vAt.y)*1.5+piece*9.,board*5.,fract(across)*4.+fCloud(vAt*vec3(1.1,1.,2.))*2.)),pores=fCloud(vec3((up_?vAt.x:vAt.y)*7.,board,across*16.));
    diffuseColor.rgb*=(.80+.34*fHash(vec3(board,piece,5.)))*(.84+.30*rings)*(1.-.16*pores*near_)*(1.-.55*max(fLine(across+.5,.022),fLine(along+.5,.0016)));
    grit=.14*rings-.05;
  }else if(OF(.12)){ // marble
    float a=fCloud(vAt*1.7),b=fCloud(vAt*vec3(4.1,4.1,4.1)+a*3.),c=abs(fCloud(vAt*2.3+b*1.6)-.5);
    diffuseColor.rgb*=1.-.34*smoothstep(.055,.0,c)-.10*b;grit=.03*b;
  }else if(OF(.16)||OF(.36)){ // walnut and the ribs: long grain
    vec3 s_=up_?vec3(1.3,1.,15.):w_.x>w_.z?vec3(1.,1.1,15.):vec3(15.,1.1,1.);
    float g_=fCloud(vAt*s_+fCloud(vAt*1.6)*2.2),h_=fCloud(vAt*s_*vec3(3.1,2.4,3.1));
    diffuseColor.rgb*=.70+.44*g_+.16*(h_-.5)*near_;grit=.16*g_-.06;
  }else if(OF(.20)){ // hand-made tiles, no two alike
    vec2 q=(w_.x>w_.z?vec2(vAt.z,vAt.y):vAt.xy)/vec2(.11,.22);q.x+=.5*mod(floor(q.y),2.);vec2 cell=floor(q);float own=fHash(vec3(cell,3.));
    diffuseColor.rgb*=(.62+.66*own)*(1.-.5*max(fLine(q.x+.5,.05),fLine(q.y+.5,.028)));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.75,1.06,1.22),fHash(vec3(cell,8.)));
    grit=.16*fHash(vec3(cell,6.))-.02;
  }else if(OF(.24)){ // cloth, brighter where one looks along it
    float weave=fCloud(vAt*vec3(95.,95.,95.)),worn=fCloud(vAt*5.);
    diffuseColor.rgb*=(.80+.24*worn)*(1.-.22*weave*near_)*(.90+.42*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.));
  }else if(OF(.28)){diffuseColor.rgb*=.90+.15*fCloud(vAt*1.3)+.07*(fCloud(vAt*11.)-.5)*near_;} // plaster, put on by hand
  else if(OF(.32)){ // hide
    float worn=fCloud(vAt*4.),skin=fCloud(vAt*70.);
    diffuseColor.rgb*=(.74+.44*worn)*(1.-.18*skin*near_);grit=.20*worn-.10+.1*skin*near_;
  }
}}`

// Only in the guest rooms (tools/blender/hotel_stay.py).
const own = `
  else if(OF(.34)){float t_=clamp((vAt.y-.55)/1.8,0.,1.);diffuseColor.rgb=pow(t_<.3?mix(vec3(.553,.353,.486),vec3(.812,.427,.361),t_/.3):t_<.6?mix(vec3(.812,.427,.361),vec3(.922,.604,.353),(t_-.3)/.3):mix(vec3(.922,.604,.353),vec3(.969,.812,.541),(t_-.6)/.4),vec3(2.2))*(.93+.14*fCloud(vAt*vec3(2.,9.,2.)));} // the evening sky
  else if(OF(.38)){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.80,.74),smoothstep(.55,1.75,vAt.y+.10*fCloud(vAt*vec3(5.,1.2,5.)))*.86)*(.90+.18*fCloud(vAt*vec3(60.,60.,60.)));} // dyed by hand, paler upwards
  else if(OF(.40)){ // mats of rush with borders of cloth
    vec2 q=vAt.xz/.88;vec2 cell=floor(q);bool turned=mod(cell.x+cell.y,2.)>.5;vec2 f_=fract(q);float edge_=min(min(f_.x,1.-f_.x),min(f_.y,1.-f_.y)),run=turned?vAt.x:vAt.z,sheen=abs(dot(normalize(vViewPosition),normalize((viewMatrix*vec4(turned?vec3(1.,0.,0.):vec3(0.,0.,1.),0.)).xyz)));
    diffuseColor.rgb*=(.84+.20*sheen)*(1.-.12*fLine(run/.016,.16)*near_)*(.93+.12*fCloud(vec3(vAt.xz*2.3,1.)));
    diffuseColor.rgb*=1.-.42*(1.-smoothstep(.006,.014,edge_));
  }else if(OF(.42)){float q=vAt.y/.17;diffuseColor.rgb*=(.95+.08*fHash(vec3(floor(q),3.,1.)))*(1.-.30*fLine(q,.022));} // painted boards, lying
  else if(OF(.44)||OF(.46)){ // boards that run out to sea; a ship's deck has light seams
    bool ship_=k_>.45;float across=(up_||w_.z>w_.x?vAt.x:vAt.z)/(ship_?.085:.145),board=floor(across),along=(up_?vAt.z:vAt.y)/(ship_?2.6:2.1)+fHash(vec3(board,4.,1.)),piece=floor(along);
    float rings=fCloud(vec3((up_?vAt.z:vAt.y)*1.6+piece*9.,board*5.,fract(across)*3.+fCloud(vAt*2.)*2.)),seam=max(fLine(across+.5,ship_?.05:.022),fLine(along+.5,.0016));
    diffuseColor.rgb*=(.83+.28*fHash(vec3(board,piece,5.)))*(.85+.28*rings);
    diffuseColor.rgb=ship_?mix(diffuseColor.rgb,vec3(.42,.33,.21),seam*.8*near_):diffuseColor.rgb*(1.-.55*seam);grit=.14*rings-.05;
  }`
// The walls of a guest room: left, right, back, and where the glass is; how deep the furniture along them is.
// Whoever looks in from beyond a wall sees neither the wall nor what stands high before it.
// nearGoes: 0 for whoever looks with their own eyes; then everything stands where it stands (first-person.js).
export const stayCut = { nearGoes: cutNear, walls: { value: new T.Vector4(-9, 9, -9, 99) }, deep: { value: new T.Vector3() }, low: { value: new T.Vector3() }, lensAt: { value: new T.Vector3() }, roofAt: { value: 9 }, indoors: { value: 0 }, fin: { value: new T.Vector4() }, pane: { value: new T.Vector2(99, 99) } }
const aside = `
{float back_=-vAt.z,out_=-lensAt.z,free_=min(min(vAt.x-walls.x,walls.y-vAt.x),min(back_-walls.z,roofAt-vAt.y));
// The wall of glass is not drawn between the eye and whoever is on the other side. pane: where it stands, left and right
if(vAt.y>.05&&vAt.y<roofAt-.02&&vAt.x>walls.x+.03&&vAt.x<walls.y-.03){float g_=back_-(vAt.x<0.?pane.x:pane.y);bool two_=pane.y>pane.x+.1;
  if(abs(g_-.07)<.2||two_&&abs(vAt.x)<.12&&back_>pane.x-.46&&back_<pane.y+.18)discard;
  // the curtains, at the ends of each window
  if(g_>-.46&&g_<0.&&(two_||vAt.y>.95)&&(vAt.x<walls.x+.68||vAt.x>walls.y-.68||two_&&vAt.x>-.68&&vAt.x<0.))discard;}
// A screen of slats goes as a whole, never in rags. fin: half its width, how far it reaches, where the glass steps back, now
if(nearGoes>.5&&fin.w>.5&&abs(vAt.x)<fin.x&&back_<fin.y&&vAt.y>.95&&vAt.y<roofAt-.01)discard;
if(nearGoes>.5&&vAt.y>1.&&free_>.14&&length(vViewPosition)<(vAt.y>1.45?2.1:1.15))discard; // a lamp or a shelf right before the eye
// The sheets of wall round the glass only close the joint: above and beside the room stands the house itself (hotel.js).
if(vAt.y>roofAt+.2||back_>walls.z+2.&&(vAt.x<walls.x-.4||vAt.x>walls.y+.4))discard;
// The front of the house is there for those on the terrace.
if(indoors>.5&&(vAt.y>roofAt+.06&&back_<walls.w-.02-step(vAt.x,0.)*fin.z||vAt.x<walls.x-.06||vAt.x>walls.y+.06||back_<walls.z-.12))discard;
if(nearGoes>.5&&vAt.y>.03){
  if(lensAt.x<walls.x&&(indoors>.5||back_>walls.w+.06)&&vAt.x<walls.x+.06||lensAt.x<walls.x+deep.x&&vAt.y>low.x&&vAt.y<roofAt-.02&&vAt.x<walls.x+deep.x&&(lensAt.x<walls.x||vAt.x>walls.x+.07))discard;
  if(lensAt.x>walls.y&&(indoors>.5||back_>walls.w+.06)&&vAt.x>walls.y-.06||lensAt.x>walls.y-deep.y&&vAt.y>low.y&&vAt.y<roofAt-.02&&vAt.x>walls.y-deep.y&&(lensAt.x>walls.y||vAt.x<walls.y-.07))discard;
  if(out_<walls.z&&back_<walls.z+.08||out_<walls.z+deep.z&&vAt.y>low.z&&vAt.y<roofAt-.02&&back_<walls.z+deep.z&&(out_<walls.z||back_>walls.z+.07))discard;
}}`
export const stepAside = 'uniform float nearGoes;uniform vec4 walls;uniform vec3 deep,low,lensAt;uniform float roofAt,indoors;uniform vec4 fin;uniform vec2 pane;\n'
export { aside }

// The eye may stand outside the glass. Then the wall that is in its way is left out: .z is 1 for the
// round wall of the lobby, 2 for the long windows; .xy is where the eye is.
export const cut = { value: new T.Vector3() }
const away = `
// A lamp right before the eye would hide the room.
if(nearGoes>.5&&(length(vViewPosition)<(vAt.y>1.55&&vAt.y<3.35?1.5:vAt.y>1.1&&vAt.y<1.95?1.1:0.)||vAt.y>2.6&&vAt.y<3.3&&length(vViewPosition)<2.2))discard;
if(cut.z>.5){
  if(cut.z<1.5){float r_=length(vAt.xz);if((r_>4.86&&vAt.y>.03||r_>5.3||vAt.y>.03&&distance(vAt.xz,vec2(${(lobby.r * Math.cos(lobby.door)).toFixed(3)},${(-lobby.r * Math.sin(lobby.door)).toFixed(3)}))<1.3)&&dot(normalize(vAt.xz),normalize(cut.xy))>-.15)discard;}
  else if(vAt.y>.03){if(length(vAt.xz)>4.7&&(vAt.x<4.5&&-vAt.z>1.6||vAt.x<6.5&&-vAt.z>2.8))discard;vec2 o_=vec2(vAt.x-${end.toFixed(2)},-vAt.z-(${curveV.toFixed(2)}));
    if(o_.x<0.?-vAt.z>${glassAt(0).toFixed(2)}+.45*clamp(floor((vAt.x-5.35)/4.6),0.,3.)-.56:length(o_/vec2(9.95,13.4))>.945)discard;}
}`

// Warm lamps above, the timber of the floor below and the long windows towards the sea.
let around
const reflections = () => {
  if (around) return around
  around = canvas(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    for (const [y, s] of [[0, '#b89b78'], [.28, '#9a7c5c'], [.45, '#6b5440'], [.55, '#463629'], [1, '#2c2119']]) g.addColorStop(y, s)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#c6d3d6' : '#b7c6cc'; c.fillRect(10 + i * 25, 84, 21, 44) }
    for (let i = 0; i < 22; i++) {
      const x = (i * 97) % w, y = 26 + (i * 41) % 62, r = c.createRadialGradient(x, y, 0, x, y, 11)
      r.addColorStop(0, '#fff1d2'); r.addColorStop(.4, '#ffdba0'); r.addColorStop(1, 'rgba(255,200,130,0)')
      c.fillStyle = r
      c.fillRect(x - 11, y - 11, 22, 22)
    }
  }, true)
  around.mapping = T.EquirectangularReflectionMapping
  return around
}

// `sway`: 'drop' for what hangs from the ceiling of the lobby, 'soft' for curtains and leaves.
// `stay`: for a guest room.
export function hotelSkin({ sway, clock, stay, ...levels }) {
  const m = litMaterial({ bright: 1.72, fill: stay ? [.135, .108, .082] : [.045, .038, .032], ...levels }), prepare = m.onBeforeCompile, key = m.customProgramCacheKey()
  m.envMap = reflections()
  m.onBeforeCompile = (s, renderer) => {
    prepare(s, renderer)
    Object.assign(s.uniforms, stay ? stayCut : { cut, nearGoes: cutNear })
    if (sway) {
      s.uniforms.clock = clock
      s.vertexShader = 'uniform float clock;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (sway === 'drop'
        ? 'float hang=max(0.,7.4-position.y);transformed.x+=hang*.011*sin(clock*.62+position.y*.5);transformed.z+=hang*.009*cos(clock*.53+position.y*.7+1.);'
        : 'float loose=smoothstep(3.3,.2,position.y)*.6+.25;transformed.x+=loose*.030*sin(clock*.9+position.z*1.7+position.y*1.3);transformed.z+=loose*.034*sin(clock*.74+position.x*1.5+position.y);'))
    }
    s.fragmentShader = s.fragmentShader
      .replace('reflectedLight.directDiffuse=reflectedLight.directSpecular=vec3(0.);', (stay ? 'falls+=tint*screenLight*vec3(.15,.145,.135); // what the walls hand on\n' : '') + 'falls*=(1.+.12*falls)/(1.+.42*falls); // bright walls keep their drawing\nreflectedLight.directDiffuse=reflectedLight.directSpecular=vec3(0.);')
      .replace('void main() {', (stay ? stepAside : 'uniform float nearGoes;uniform vec3 cut;\n') + noise + 'void main() {\nfloat grit=0.;' + (stay ? aside : away) + (sway === 'soft' ? 'if(nearGoes>.5&&length(vViewPosition)<2.3)discard; // leaves right before the eye\n' : ''))
      .replace(/diffuseColor\.rgb\*=\.8\+\.4\*texture2D\(grain,q\*1\.7\)\.r;\}/, '}' + (stay ? grain.replace(/\n\}\}$/, () => own + '\n}}') : grain))
      .replace('float roughnessFactor=vFinish.y>.99?gloss:vFinish.y;', 'float roughnessFactor=clamp(vFinish.y+grit,.06,1.);')
      .replace('float metalnessFactor=vFinish.x;', 'float metalnessFactor=vFinish.x>.5?vFinish.x:0.;')
  }
  m.customProgramCacheKey = () => key + 'hotel' + (sway ?? '') + (stay ? 'stay' : '')
  return m
}

// Panes and wine glasses: nothing head on, the lamps at a slant.
export function hotelGlass(stay) {
  const m = new T.MeshStandardMaterial({ color: '#cfe0df', roughness: .05, metalness: 0, envMap: reflections(), envMapIntensity: .8, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, stay ? stayCut : { cut, nearGoes: cutNear })
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vAt;\nvoid main() {\nvAt=position;')
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', (stay ? stepAside : 'uniform float nearGoes;uniform vec3 cut;') + 'varying vec3 vAt;\nvoid main() {' + (stay ? aside : away))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse=reflectedLight.directSpecular=reflectedLight.indirectDiffuse=vec3(0.);')
      .replace('#include <opaque_fragment>', 'float slant=1.-abs(dot(normal,normalize(vViewPosition)));diffuseColor.a=.045+.5*pow(slant,3.);\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'hotel-pane-in' + (stay ? 'stay' : '')
  return m
}

const flicker = `float gHash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.85);}
float gNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gHash(i),gHash(i+vec2(1,0)),f.x),mix(gHash(i+vec2(0,1)),gHash(i+vec2(1,1)),f.x),f.y);}`
// Tongues of fire that turn towards whoever looks. list: [x, y, z, width, height]
export function flames(list, clock) {
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1).translate(0, .5, 0), new T.ShaderMaterial({
    uniforms: { clock }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: 'varying vec2 q;varying float own;void main(){q=uv;vec3 at=instanceMatrix[3].xyz;own=at.x*3.7+at.z*5.1;vec4 c=modelViewMatrix*vec4(at,1.);c.xy+=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);gl_Position=projectionMatrix*c;}',
    fragmentShader: `uniform float clock;varying vec2 q;varying float own;${flicker}
    void main(){float x=(q.x-.5)*2.,y=q.y,t=clock+own;x+=(gNoise(vec2(y*3.-t*2.4,t*.7+own))-.5)*.8*y;
      float body=1.-smoothstep(.0,.62*(1.-y)*(.35+1.2*sqrt(y+.02))+.02,abs(x));body*=smoothstep(1.,.4,y+.4*gNoise(vec2(x*3.+own,y*4.-t*3.1)));
      vec3 c=mix(vec3(1.,.26,.04),vec3(1.,.78,.34),body*(1.-y*.7));gl_FragColor=vec4(c*body*.95,1.);}`,
  }), list.length)
  list.forEach(([x, y, z, w, h], i) => mesh.setMatrixAt(i, new T.Matrix4().makeScale(w, h, 1).setPosition(x, y, z)))
  mesh.frustumCulled = false
  mesh.renderOrder = 5
  return mesh
}
