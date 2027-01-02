// How the things in the room of the keeper look. The model (tools/blender/keeper_room.py) says for every corner how
// much light each kind of lamp brings there; colour and strength of the lamps are set here, so they can be changed
// while one is in the room. Scratches, weave, grain and fur come from formulas, reflections from a picture of the
// room itself, taken once from its middle.
import { T } from './art.js'

const { random } = Math
// Order of the lamps, as in the model: cool, orange, pink, window, lamp, screen.
export const hues = [[.40, .80, 1.], [1., .36, .11], [1., .26, .52], [.42, .56, 1.], [1., .68, .38], [.45, .90, .95]]

// Four clouds of noise that repeat; as a picture with mipmaps it costs little and never flickers far away.
function clouds() {
  const n = 32, data = new Uint8Array(n ** 3 * 4)
  for (let i = 0; i < data.length; i++) data[i] = random() * 256
  const t = new T.Data3DTexture(data, n, n, n)
  Object.assign(t, { format: T.RGBAFormat, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, wrapR: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, needsUpdate: true })
  return t
}
const film = T.ShaderChunk.tonemapping_pars_fragment.replace('uniform float toneMappingExposure;', 'const float toneMappingExposure = 1.;')

export function skins(about) {
  const own = { ...uniformsOf(about) }, n = about.finish.length
  const shared = `#define KINDS ${n}
  uniform vec3 hue[6];uniform float level[6];uniform float reach[7];`
  // Fur is the same surface once more in many layers, each a little further out and with fewer hairs.
  const made = layers => new T.ShaderMaterial({
    uniforms: own, fog: false, defines: layers ? { FUR: layers } : {},
    vertexShader: shared + `
    attribute float kind;attribute vec4 lightA;attribute vec4 lightB;attribute vec2 cell;
    uniform vec4 look[KINDS];uniform vec4 feel[KINDS];uniform float pile[KINDS];flat varying float vLong;varying float vOut;
    varying vec3 vAt;centroid varying vec3 vTo;centroid varying vec3 vN;centroid varying vec3 vE;centroid varying float vOpen;varying vec2 vCell;
    flat varying vec4 vLook;flat varying vec4 vFeel;
    void main(){
      int k=int(kind+.5);vLook=look[k];vFeel=feel[k];vAt=position;vN=normal;vCell=cell;vLong=pile[k];vec3 at=position;vOut=0.;
      #ifdef FUR
      vOut=(float(gl_InstanceID)+1.)/float(FUR);
      at+=normalize(normal+vec3(sin(at.x*31.+at.z*23.+at.y*9.),-.45,cos(at.z*29.-at.x*17.+at.y*7.))*.5*vOut)*vLong*vOut;
      #endif
      vec4 a=lightA*lightA,b=lightB*lightB;
      vE=hue[0]*(a.x*reach[0]*level[0])+hue[1]*(a.y*reach[1]*level[1])+hue[2]*(a.z*reach[2]*level[2])+hue[3]*(a.w*reach[3]*level[3])+hue[4]*(b.x*reach[4]*level[4])+hue[5]*(b.y*reach[5]*level[5]);
      vOpen=b.z;
      vec4 w=modelMatrix*vec4(at,1.);vTo=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
    }`,
    fragmentShader: shared + `
    precision highp sampler3D;
    uniform sampler3D clouds;uniform samplerCube around;uniform sampler2D feeds,desk,stickers;uniform float raw,exposure,clock;uniform vec3 middle;
    varying vec3 vAt;centroid varying vec3 vTo;centroid varying vec3 vN;centroid varying vec3 vE;centroid varying float vOpen;varying vec2 vCell;
    flat varying vec4 vLook;flat varying vec4 vFeel;flat varying float vLong;varying float vOut;
    ${film}
    // Night lies in the shadows: what is dark turns to navy, what is lit keeps the colour of its lamp.
    vec3 grade(vec3 c){float g=dot(c,vec3(.2126,.7152,.0722)),d=1.-smoothstep(.0,.20,g);c=max(vec3(0.),mix(vec3(g),c,1.22));c=mix(c,g*vec3(.50,.88,1.95),d*.50);return AgXToneMapping(c*mix(1.12,.74,d));}
    vec4 n(vec3 p){return texture(clouds,p/32.);}
    float soft(vec3 p){return n(p).r*.55+n(p*2.1+.37).g*.30+n(p*4.3+.71).b*.15;}
    // Seen from the side a surface faces.
    vec2 flat2(vec3 p,vec3 g){vec3 a=abs(g);return a.y>=max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;}
    vec3 bent(vec3 N,float h){vec3 x=dFdx(vAt),y=dFdy(vAt),r1=cross(y,N),r2=cross(N,x);float d=dot(x,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}
    // Where a look in this direction meets the walls: reflections stay in their place when one walks.
    vec3 wall(vec3 R){vec3 a=(vec3(4.8,5.3,3.95)-vAt)/R,b=(vec3(-4.8,0.,-3.95)-vAt)/R,m=max(a,b);float t=min(min(m.x,m.y),m.z);return vAt+R*t-middle;}
    void main(){
      vec3 col=vLook.rgb,N=normalize(vN),V=normalize(vTo),p=vAt;
      float rough=vFeel.x,metal=vFeel.y,glow=vFeel.z,h=0.,sheen=0.,open=vOpen;int g=int(vLook.a+.5),lamp=int(vFeel.w+.5);
      vec3 E=vE,light=vec3(0.);
      if(g>=13){
        float c=floor(vCell.y*.5);vec2 q=vec2(vCell.x,vCell.y-2.*c);
        if(g==14){vec4 s=texture2D(stickers,vec2((mod(c,4.)+q.x)/4.,(3.-floor(c/4.)+q.y)/4.));if(s.a<.4)discard;col=pow(s.rgb,vec3(2.2));rough=.5;}
        else{
          vec3 s;
          if(c>3.5){c-=4.;vec2 at=vec2((mod(c,3.)+q.x)/3.,(1.-floor(c/3.)+q.y)/2.);s=texture2D(feeds,at).rgb;s*=.93+.07*sin(q.y*900.);s=s*vec3(.84,.94,.96)+vec3(.012,.02,.024);}
          else s=texture2D(desk,vec2((mod(c,2.)+q.x)/2.,(1.-floor(c/2.)+q.y)/2.)).rgb;
          vec2 e=min(q,1.-q);light=pow(s,vec3(2.2))*1.5*level[5]*smoothstep(0.,.02,min(e.x,e.y*.7));col=vec3(.01);rough=.12;glow=0.;
        }
      }else if(glow>.5)light=(lamp>=1&&lamp<=3?hue[lamp-1]*level[lamp-1]*3.5:lamp==5&&dot(col,vec3(1.))>2.9?hue[4]*level[4]*3.4:col*2.1*level[4])*mix(.55,1.,pow(max(0.,dot(N,V)),.6));
      else if(g==1){                 // paint on metal: cloudy, rubbed, a little dirty in the nooks
        float c=soft(p*3.1),d=soft(p*17.),s=n(vec3(p.x*9.,p.y*70.,p.z*9.)).g;
        float worn=smoothstep(.66,.80,soft(p*7.3+3.)*.7+d*.3+.10*open);
        col*=.80+.34*c+.12*(d-.5);col=mix(col,col*vec3(1.55,1.5,1.45)+.012,worn*.26);col*=mix(vec3(.62,.58,.55),vec3(1.),smoothstep(.05,.5,open+.25*(d-.5)));
        rough+=.20*(d-.5)+.16*(c-.5)+.10*(s-.5)-.08*worn;h=.00012*n(p*110.).r+.0016*c;
      }else if(g==2){vec2 q=flat2(p,N);float s=n(vec3(q.x*12.,q.y*240.,1.)).r*.6+n(p*22.).g*.4;col*=.92+.14*s;rough+=.10*(s-.5)+.10*(soft(p*9.)-.5);}
      else if(g==3){                 // the deck: walked on for years
        float c=soft(vec3(p.x*2.1,0.,p.z*2.1)),d=soft(p*23.),s=0.;for(int i=0;i<3;i++){float a=float(i)*1.9+.5+2.2*floor(c*3.);vec2 q=vec2(cos(a)*p.x+sin(a)*p.z,cos(a)*p.z-sin(a)*p.x);s=max(s,smoothstep(.74,.84,n(vec3(q.x*4.,float(i)*7.,q.y*120.)).r)*smoothstep(.5,.7,n(vec3(q*3.,9.)).g));}
        col*=.72+.50*c+.12*(d-.5);col=mix(col,vec3(.30,.32,.35),s*.22);rough+=.34*(c-.5)+.16*(d-.5)-.10*s;h=.0007*c+.00035*d+.0002*s;
      }else if(g==4){                // boards
        vec3 q=p.x>4.?p.zyx:p;float ring=n(vec3(q.x*1.6,q.y*26.,q.z*26.)).r,fine=n(vec3(q.x*7.,q.y*160.,q.z*160.)).g,big=soft(vec3(q.x*1.1,q.y*9.,q.z*9.));
        float v=sin((big*5.+q.z*16.+ring*1.1)*6.283)*.5+.5;col*=.66+.44*v*.6+.30*ring+.14*(fine-.5);col=mix(col,col*vec3(1.16,.96,.82),big);rough+=.16*(fine-.5)+.08*(v-.5);h=.00035*fine+.0003*v;
      }else if(g==5){                // knitted: rows of little plaits
        vec2 q=flat2(p,N)*vec2(66.,50.);float r=fract(q.x)-.5,z=abs(r),w=fract(q.y+z*1.1),k=smoothstep(.0,.35,w)*smoothstep(1.,.62,w)*smoothstep(.5,.25,z)*smoothstep(0.,.09,z);
        float cable=.5+.5*cos(q.x*6.283/9.);col*=(.62+.50*k)*(.92+.16*n(p*90.).r)*(.88+.16*cable);h=.0032*k+.003*cable;sheen=.5;
      }else if(g==6){float a=n(p*120.).r,b=n(p*46.).g,c=soft(p*14.);col*=.90+.12*b+.08*(a-.5);h=.0016*a+.0032*b+.003*c;sheen=.75;}
      else if(g==7){vec2 q=flat2(p,N)*760.;float w=.5+.25*sin(q.x)+.25*sin(q.y);col*=.93+.10*w*.6+.07*(soft(p*9.)-.5);h=.0008*soft(p*26.)+.00006*w;sheen=.25;}
      else if(g==8){                 // the rug: thick wool in a pattern of lozenges
        vec2 q=p.xz*mat2(.998,.06,-.06,.998);float a=n(vec3(p.x*85.,p.y*40.,p.z*85.)).r,b=n(p*33.).g,l=abs(abs(fract(q.x*1.8+.5*q.y*1.8)-.5)+abs(fract(q.y*1.8)-.5)-.5);
        col*=.68+.34*a+.24*b;col=mix(col,col*vec3(.44,.50,.60),smoothstep(.07,.03,l+.05*(a-.5))*.8);h=.0045*a+.004*b;sheen=.5;
      }else if(g==9){float a=n(p*130.).r,b=soft(p*9.);col*=.84+.22*b+.10*(a-.5);rough+=.16*(a-.5)+.12*(b-.5);h=.0007*a+.0014*b;}
      else if(g==10){                // fur lies along the back and has stripes
        float s=n(vec3(p.x*60.,p.y*230.,p.z*60.)).r*.5+n(vec3(p.x*230.,p.y*60.,p.z*90.)).g*.5,b=soft(p*26.);
        if(vLook.r<.5){float t=sin((p.x*.8+p.z*1.1+.05*b)*96.+b*3.);col*=mix(.70,1.,smoothstep(-.35,.35,t+.4*(s-.5)));}
        col*=.74+.52*s;h=.0024*s+.002*b;sheen=.9;
      }else if(g==11){float s=n(p*210.).r,b=n(p*44.).g;col*=.66+.5*b;col=mix(col,vec3(.55,.66,.44),smoothstep(.70,.82,s)*.45);h=.0005*b;}
      else if(g==12){float s=soft(p*31.);rough+=.12*(s-.5);col*=.94+.10*s;}
      #ifdef FUR
      float hair=mix(420.,210.,smoothstep(.012,.03,vLong)),strand=n(vAt*hair).r*.62+n(vAt*hair*.36+.5).g*.50;
      if(strand<mix(.36,.84,pow(vOut,.8))+.10*(soft(vAt*19.)-.5))discard;
      float side=1.-abs(dot(N,V));
      gl_FragColor=vec4(grade(col*E*mix(mix(.86,.40,smoothstep(.005,.03,vLong)),1.18,vOut)*(1.+.7*side*side*side)*exposure),1.);
      #include <colorspace_fragment>
      return;
      #endif
      if(vLong>0.)col*=mix(.92,.55,smoothstep(.005,.03,vLong));
      if(raw>.5){gl_FragColor=vec4(min(col*(1.-.5*metal)*E+light*.9,vec3(9.)),1.);return;}
      if(h!=0.)N=bent(N,h);
      float nv=max(.02,dot(N,V));if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.05);
      rough=clamp(rough,.05,1.);
      vec3 R=reflect(-V,N);vec3 f0=mix(vec3(.04),col,metal);
      vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04),r=rough*c0+c1;float a004=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;vec2 ab=vec2(-1.04,1.04)*a004+r.zw;
      // On a thin rail the next pixel already looks elsewhere: what lies between is blurred, or the lamps would sparkle.
      vec3 rx=dFdx(R),ry=dFdy(R);float apart=sqrt(max(dot(rx,rx),dot(ry,ry)));
      vec3 seen=textureLod(around,wall(R),max(sqrt(rough)*6.6,log2(apart*163.+.01)+.8)).rgb;
      float shade=clamp(open*1.25+.12,0.,1.);shade=mix(shade*shade,1.,(1.-rough)*.45);
      vec3 spec=seen*(f0*ab.x+ab.y)*shade*2.1;
      vec3 body=col*(1.-metal*.74)*E*mix(.55,1.05,smoothstep(.1,.9,open));      // brushed metal scatters what falls on it, too
      body+=sheen*pow(1.-nv,3.)*E*(.35+col)*.55;
      vec3 sum=(body+spec*(metal>.05||rough<.55?1.:.55)+light)*exposure;
      gl_FragColor=vec4(grade(sum),1.);
      #include <colorspace_fragment>
    }`,
  })
  const coarse = globalThis.matchMedia?.('(pointer: coarse)').matches, layers = coarse ? 8 : 16, room = made(0), fur = made(layers)
  // The light that hangs in the air around every tube.
  const haze = new T.ShaderMaterial({
    uniforms: { hue: own.hue, level: own.level, reach: own.reach }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide,
    vertexShader: shared + `attribute vec3 from;attribute vec3 to;attribute vec2 which;varying vec3 vC;varying vec2 vQ;varying float vLong;
    void main(){int k=int(which.x+.5);vC=hue[k]*level[k]*which.y;vec3 a=(modelMatrix*vec4(from,1.)).xyz,b=(modelMatrix*vec4(to,1.)).xyz,d=normalize(b-a),eye=normalize(cameraPosition-(a+b)*.5),s=normalize(cross(d,eye));
      float w=.44;vLong=length(b-a);vQ=vec2(position.x*w,mix(-w,vLong+w,position.y));gl_Position=projectionMatrix*viewMatrix*vec4(a+d*vQ.y+s*vQ.x+eye*.03,1.);}`,
    fragmentShader: `varying vec3 vC;varying vec2 vQ;varying float vLong;void main(){float e=vQ.y<0.?vQ.y:max(0.,vQ.y-vLong),r=length(vec2(vQ.x,e))/.44;float g=max(0.,1.-r);gl_FragColor=vec4(vC*(g*g*g*.26+pow(g,11.)*.42),1.);}`,
  })
  const glass = new T.ShaderMaterial({
    uniforms: { around: own.around, middle: own.middle, exposure: own.exposure }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
    vertexShader: 'varying vec3 vAt;varying vec3 vTo;void main(){vAt=position;vec4 w=modelMatrix*vec4(position,1.);vTo=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform samplerCube around;uniform vec3 middle;uniform float exposure;varying vec3 vAt;varying vec3 vTo;void main(){vec3 V=normalize(vTo),N=vec3(0.,0.,1.),R=reflect(-V,N);
      vec3 a=(vec3(4.8,5.3,3.95)-vAt)/R,b=(vec3(-4.8,0.,-3.95)-vAt)/R,m=max(a,b);float t=min(min(m.x,m.y),m.z),f=.018+.5*pow(1.-max(0.,V.z),5.);
      vec3 c=textureLod(around,vAt+R*t-middle,1.4).rgb*f*exposure;gl_FragColor=vec4(c/(1.+c),1.);
      #include <colorspace_fragment>
    }`,
  })
  return { room, fur, layers, haze, glass, own, dispose() { for (const m of [room, fur, haze, glass]) m.dispose(); own.clouds.value.dispose() } }
}
function uniformsOf(about) {
  const lin = h => new T.Color('#' + h), list = about.finish
  return {
    look: { value: list.map(([, c, grain]) => { const q = lin(c); return new T.Vector4(q.r, q.g, q.b, grain) }) },
    feel: { value: list.map(([, , , rough, metal, glow, lamp]) => new T.Vector4(rough, metal, glow, lamp)) },
    pile: { value: list.map(([name]) => about.fur.long[name] ?? 0) },
    hue: { value: hues.map(h => new T.Vector3(...h)) }, level: { value: [1.25, 2.1, 1.7, 1, 1.5, 1.2] }, reach: { value: about.reach },
    clouds: { value: clouds() }, around: { value: null }, feeds: { value: null }, desk: { value: null }, stickers: { value: null },
    raw: { value: 0 }, exposure: { value: 1.62 }, clock: { value: 0 }, middle: { value: new T.Vector3(-.2, 2.3, .3) },
  }
}
