// Lettering that stands in the town: every character is a small body of stacked sheets with a tube of light around it.
// It goes through the same last step as the town (fx.js), so it bends with the street and hides behind houses.
globalThis.__words = (() => {
  const { T, scene } = __t, all = new Map(), SIZE = 256, LAYERS = 9
  const face = (ch, font) => {
    const k = font + ch; if (all.has(k)) return all.get(k)
    const c = document.createElement('canvas'); c.width = c.height = SIZE; const p = c.getContext('2d'); p.font = font.replace('$', SIZE * .68); p.textAlign = 'center'; p.textBaseline = 'alphabetic'
    const m = p.measureText(ch), x = SIZE / 2, y = SIZE * .74; p.lineJoin = 'round'
    // red: the body, green: the tube on its rim, blue: the soft light around it
    p.globalCompositeOperation = 'lighter'; p.filter = 'blur(13px)'; p.strokeStyle = p.fillStyle = '#00f'; p.lineWidth = 16; p.strokeText(ch, x, y); p.fillText(ch, x, y); p.filter = 'none'
    p.fillStyle = '#f00'; p.fillText(ch, x, y); p.strokeStyle = '#f00'; p.lineWidth = 9; p.strokeText(ch, x, y); p.strokeStyle = '#0f0'; p.lineWidth = 5;
    const rim = document.createElement('canvas'); rim.width = rim.height = SIZE; const q = rim.getContext('2d'); q.font = p.font; q.textAlign = 'center'; q.lineJoin = 'round'; q.strokeStyle = '#0f0'; q.lineWidth = 13; q.strokeText(ch, x, y); q.globalCompositeOperation = 'destination-out'; q.lineWidth = 5; q.strokeText(ch, x, y); q.fillText(ch, x, y)
    p.drawImage(rim, 0, 0)
    const t = new T.CanvasTexture(c); t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter
    const v = { t, wide: m.width / (SIZE * .68) }; all.set(k, v); return v
  }
  const quad = new T.PlaneGeometry(1, 1)
  const skin = (t, k) => new T.ShaderMaterial({ transparent: true, depthWrite: k > 0, side: T.DoubleSide, blending: T.NormalBlending,
    uniforms: { map: { value: t }, lit: { value: 0 }, show: { value: 1 }, hot: { value: 0 }, a: { value: new T.Color('#fff') }, b: { value: new T.Color('#fff') }, k: { value: k } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map;uniform float lit,show,hot,k;uniform vec3 a,b;varying vec2 u;void main(){vec3 m=texture2D(map,u).rgb;vec3 tone=mix(a,b,u.y);
      if(k<.5){float h=m.b*m.b*lit*show;gl_FragColor=vec4(tone*1.1,h*.34);if(h<.004)discard;return;}
      if(m.r<.5&&m.g<.4)discard;vec3 c;
      if(k>1.5){vec3 body=mix(vec3(.035,.03,.075),mix(tone,vec3(1.),.30)*.92,lit);vec3 tube=mix(tone*.34,vec3(.96),lit);c=mix(body,tube,smoothstep(.25,.6,m.g)*1.);c+=hot*vec3(1.);}
      else c=mix(vec3(.02,.015,.05),tone*.42,.35+.65*lit);
      gl_FragColor=vec4(c*show,1.);}` })
  // A line of lettering. chars[i].lit 0..1; the group is placed like any other body of the scene.
  const line = (text, { size = 1, font = '900 $px "Noto Sans JP"', a = '#ff4fb4', b = '#5fe6ff', depth = .16, gap = 1.02, slant = 0, upright = false } = {}) => {
    const group = new T.Group(), chars = []; let x = 0
    for (const ch of text) {
      if (ch === ' ' || ch === '　') { x += .45; continue }
      const f = face(ch, font), w = upright ? 0 : f.wide * gap, o = new T.Group(), mats = [skin(f.t, 0)]
      const halo = new T.Mesh(quad, mats[0]); halo.scale.setScalar(1 / .68); halo.position.z = -depth / 2 - .01; halo.renderOrder = 4; o.add(halo)
      for (let i = 0; i < LAYERS; i++) { const top = i === LAYERS - 1, m = top ? skin(f.t, 2) : mats[1] ?? skin(f.t, 1); if (!mats.includes(m)) mats.push(m); const s = new T.Mesh(quad, m); s.scale.setScalar(1 / .68); s.position.z = depth * (i / (LAYERS - 1) - .5); s.renderOrder = 5; o.add(s) }
      o.position.x = x + w / 2; o.userData.home = o.position.clone(); x += w
      for (const m of mats) { m.uniforms.a.value.set(a); m.uniforms.b.value.set(b) }
      group.add(o)
      chars.push({ ch, o, set lit(v) { for (const m of mats) m.uniforms.lit.value = v }, set show(v) { o.visible = v > 0; for (const m of mats) m.uniforms.show.value = v }, set hot(v) { for (const m of mats) m.uniforms.hot.value = v }, tone(p, q) { for (const m of mats) { m.uniforms.a.value.set(p); m.uniforms.b.value.set(q) } } })
    }
    for (const c of chars) { c.o.position.x -= x / 2; c.o.userData.home.x -= x / 2 }
    group.scale.setScalar(size); group.traverse(v => v.frustumCulled = false); scene.add(group)
    return { group, chars, wide: x * size, off() { scene.remove(group); group.traverse(v => v.material?.dispose?.()) } }
  }
  return { line, face }
})()
