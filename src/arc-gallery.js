/* Arc gallery: an endless WebGL strip of picture panels that swells and splits into colour as it moves.
   Ported to plain JavaScript from the ArcGallery React component.
   Changes for this site: the vertical wheel is left alone, so the page always scrolls normally; only a drag,
   a swipe or a sideways trackpad gesture moves the strip. It also drifts slowly on its own. Titles use the
   display serif and captions the body font. Clicking a panel calls onSelect(index). */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 uView;
uniform vec2 uCenter;
uniform vec2 uSize;
uniform float uBend;
uniform float uDist;
uniform float uReveal;
out vec2 vUv;
out float vBack;
void main() {
  vec2 p = uCenter + aPos * uSize + vec2(0.0, (1.0 - uReveal) * uSize.y * 0.22);
  float nx = p.x / (uView.x * 0.5);
  float g = exp(-pow(nx / 0.5, 2.0));
  float z = uBend * uDist * (0.2 * g - 0.1);
  float s = uDist / (uDist - z);
  gl_Position = vec4(p.x * s / (uView.x * 0.5), -p.y * s / (uView.y * 0.5), 0.0, 1.0);
  vUv = aPos + 0.5;
  vBack = clamp(-z / (uDist * 0.2), 0.0, 1.0);
}`

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uText;
uniform sampler2D uPhoto;
uniform vec2 uSize;
uniform vec4 uImg;
uniform float uRadius;
uniform float uPhotoAspect;
uniform float uPar;
uniform float uSplit;
uniform float uReveal;
in vec2 vUv;
in float vBack;
out vec4 o;
vec2 photoUv(vec2 local) {
  float rect = uImg.z / uImg.w;
  vec2 fit = rect > uPhotoAspect ? vec2(1.0, uPhotoAspect / rect) : vec2(rect / uPhotoAspect, 1.0);
  fit /= 1.18;
  return (local - 0.5) * fit + 0.5 + vec2(uPar * (1.0 - fit.x) * 0.5, 0.0);
}
void main() {
  float edge = 1.0 - uReveal * 1.12;
  float shown = smoothstep(edge - 0.06, edge + 0.06, vUv.y);
  if (shown <= 0.0) discard;
  vec2 split = vec2(uSplit, 0.0);
  vec4 tc = texture(uText, vUv);
  vec4 text = vec4(texture(uText, vUv + split).r, tc.g, texture(uText, vUv - split).b, tc.a);
  text.a = max(text.a, max(text.r, text.b));
  vec2 px = vUv * uSize;
  vec2 hs = uImg.zw * 0.5;
  vec2 q = abs(px - (uImg.xy + hs)) - hs + uRadius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float inside = 1.0 - smoothstep(-0.75, 0.75, d);
  vec2 local = (px - uImg.xy) / uImg.zw;
  vec2 puv = photoUv(local);
  vec3 photo = vec3(texture(uPhoto, puv + split * 1.4).r, texture(uPhoto, puv).g, texture(uPhoto, puv - split * 1.4).b);
  vec4 col = vec4(photo, 1.0) * inside + text * (1.0 - inside);
  col.rgb *= 1.0 - vBack * 0.3;
  o = col * shown;
}`

export function arcGallery(pane, opts) {
  const {
    items, onSelect, curve = 1, split = 1, parallax = 1, ratio = 0.78,
    accent = '#F2EFE9', ink = 'rgba(242,239,233,0.62)',
    titleFont = "'Instrument Serif', Georgia, serif", captionFont = "'Manrope Variable', Manrope, Arial, sans-serif",
    titleWeight = 400, captionWeight = 500, drift = 0.07,
  } = opts
  const el = pane.querySelector('canvas')
  const dot = pane.querySelector('[data-cursor]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const gl = el.getContext('webgl2', { premultipliedAlpha: true, antialias: true })
  if (!gl) return null
  const n = items.length

  const shader = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('arcGallery shader:', gl.getShaderInfoLog(s))
    return s
  }
  const vs = shader(gl.VERTEX_SHADER, VERT)
  const fs = shader(gl.FRAGMENT_SHADER, FRAG)
  const prog = gl.createProgram()
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null

  const SX = 48, SY = 6
  const verts = []
  for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++) verts.push(i / SX - 0.5, j / SY - 0.5)
  const idx = []
  for (let j = 0; j < SY; j++)
    for (let i = 0; i < SX; i++) {
      const a = j * (SX + 1) + i
      idx.push(a, a + 1, a + SX + 1, a + 1, a + SX + 2, a + SX + 1)
    }
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const vbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const ibo = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
  const u = (name) => gl.getUniformLocation(prog, name)
  const U = { view: u('uView'), center: u('uCenter'), size: u('uSize'), bend: u('uBend'), dist: u('uDist'), split: u('uSplit'), reveal: u('uReveal'), text: u('uText'), photo: u('uPhoto'), img: u('uImg'), radius: u('uRadius'), aspect: u('uPhotoAspect'), par: u('uPar') }

  const pictures = items.map((it) => { const img = new Image(); img.decoding = 'async'; img.src = it.image; return img })
  const textures = items.map(() => gl.createTexture())
  const photos = items.map(() => gl.createTexture())
  let disposed = false
  const upload = (i) => {
    const img = pictures[i]
    if (disposed || !img.complete || !img.naturalWidth) return
    gl.bindTexture(gl.TEXTURE_2D, photos[i])
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }

  let W = 0, H = 0, dpr = 1, gap = 0
  let size = { w: 0, h: 0, img: 0, top: 0, name: 0, cap: 0, wrap: 0 }

  const paint = (i) => {
    if (disposed) return
    const it = items[i]
    const cw = Math.round(size.w * dpr), ch = Math.round(size.h * dpr)
    if (!cw || !ch) return
    const c = document.createElement('canvas')
    c.width = cw; c.height = ch
    const g = c.getContext('2d')
    g.font = `${titleWeight} ${size.name * dpr}px ${titleFont}`
    g.fillStyle = accent
    g.textBaseline = 'top'
    g.fillText(it.title, 0, 0)
    if (it.tag) {
      g.font = `600 ${size.cap * 0.86 * dpr}px ${captionFont}`
      g.fillStyle = '#C9AB78'
      g.textAlign = 'right'
      if ('letterSpacing' in g) g.letterSpacing = `${(size.cap * 0.12 * dpr).toFixed(1)}px`
      g.fillText(it.tag.toUpperCase(), cw - 2 * dpr, size.name * 0.32 * dpr)
      g.textAlign = 'left'
      if ('letterSpacing' in g) g.letterSpacing = '0px'
    }
    const top = size.top * dpr, ih = size.img * dpr
    if (it.caption) {
      const fsz = size.cap * dpr
      g.font = `${captionWeight} ${fsz}px ${captionFont}`
      g.fillStyle = ink
      let line = '', y = top + ih + fsz * 1.1
      for (const word of it.caption.split(' ')) {
        const test = line ? `${line} ${word}` : word
        if (g.measureText(test).width > size.wrap * dpr && line) { g.fillText(line, 0, y); line = word; y += fsz * 1.35 } else line = test
      }
      if (line) g.fillText(line, 0, y)
    }
    gl.bindTexture(gl.TEXTURE_2D, textures[i])
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  const paintAll = () => items.forEach((_, i) => paint(i))

  const layout = () => {
    W = pane.clientWidth
    H = pane.clientHeight
    dpr = Math.min(2, window.devicePixelRatio || 1)
    el.width = Math.round(W * dpr)
    el.height = Math.round(H * dpr)
    const phone = W < 640
    const upright = !phone && W < 1024 && H > W
    const nameK = 0.085, capK = 0.034
    const w = phone ? Math.min(W * 0.62, 300, (H * 0.56) / (nameK * 1.45 + 1 / ratio + capK * 4.2)) : upright ? Math.min(W * 0.5, 420) : Math.min(W * 0.3, 440, (H * 0.6) / (nameK * 1.45 + 1 / ratio + capK * 4.2))
    const name = Math.max(w * nameK, 22)
    const cap = Math.max(w * capK, 12)
    const wrap = w * 0.96
    const top = name * 1.45
    const img = w / ratio
    size = { w, h: top + img + cap * (1.1 + 1.35 * 2.2), img, top, name, cap, wrap }
    gap = phone ? 14 : upright ? 18 : 24
    paintAll()
  }

  let raf = 0, then = performance.now(), started = false, running = false, visible = true
  const pos = { x: 0, v: 0 }
  const bend = { x: 0, v: 0 }
  const drag = { off: 0, vel: 0, down: false, x: 0, y: 0, t: 0, v: 0, moved: 0, id: -1, lock: '' }
  let born = Infinity
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, inside: false }
  let hovered = -1
  const hits = []
  const cyOf = () => H * (W < 640 ? 0.15 : 0.11)

  const frame = (now) => {
    const dt = Math.min(0.05, (now - then) / 1000)
    then = now
    const stepPx = size.w + gap
    if (!drag.down) {
      drag.off += drag.vel * dt
      drag.vel *= Math.exp(-dt * 2.2)
      if (!reduced && !ptr.inside) drag.off += drift * dt
    }
    const goal = drag.off
    if (!started) { pos.x = goal; started = true }
    const sub = Math.ceil(dt / 0.008)
    for (let q = 0; q < sub; q++) {
      const h = dt / sub
      pos.v += (34 * (goal - pos.x) - 2 * Math.sqrt(34) * 0.95 * pos.v) * h
      pos.x += pos.v * h
      const target = reduced ? 0 : Math.min(1.4, Math.abs(pos.v) * 0.55) * curve
      bend.v += (28 * (target - bend.x) - 2 * Math.sqrt(28) * 0.8 * bend.v) * h
      bend.x += bend.v * h
    }
    const spl = reduced ? 0 : clamp(pos.v * 0.0022, -0.008, 0.008) * split

    gl.viewport(0, 0, el.width, el.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.useProgram(prog)
    gl.bindVertexArray(vao)
    gl.uniform2f(U.view, W, H)
    gl.uniform2f(U.size, size.w, size.h)
    gl.uniform1f(U.bend, bend.x)
    gl.uniform1f(U.dist, Math.max(900, W * 1.1))
    gl.uniform1f(U.split, spl)
    gl.uniform1i(U.text, 0)
    gl.uniform1i(U.photo, 1)
    gl.uniform4f(U.img, 0, size.top, size.w, size.img)
    gl.uniform1f(U.radius, 12)
    const cy = cyOf()
    hovered = -1
    hits.length = 0
    let cursorMoving = false
    const since = reduced ? 99 : (performance.now() - born) / 1000
    const base = Math.floor(pos.x)
    const reach = Math.ceil((W / 2 + size.w) / stepPx) + 1
    for (let k = base - reach; k <= base + reach; k++) {
      const i = ((k % n) + n) % n
      const x = (k - pos.x) * stepPx
      if (Math.abs(x) > W / 2 + size.w) continue
      const t = clamp((since - 0.15 - ((x + W / 2) / W) * 0.45) / 1.1)
      const rv = 1 - (1 - t) ** 3
      if (rv <= 0) continue
      gl.uniform1f(U.reveal, rv)
      gl.uniform1f(U.par, reduced ? 0 : clamp(x / (W * 0.5), -1.4, 1.4) * parallax)
      gl.uniform1f(U.aspect, pictures[i].naturalWidth ? pictures[i].naturalWidth / pictures[i].naturalHeight : ratio)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, photos[i])
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, textures[i])
      gl.uniform2f(U.center, x, cy)
      hits.push({ x, i })
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)
      const top = cy - size.h / 2 + size.top
      if (ptr.inside && !drag.down && Math.abs(ptr.tx - x) < size.w / 2 && ptr.ty > top && ptr.ty < top + size.img) hovered = i
    }

    if (dot) {
      const kk = 1 - Math.exp(-dt * 10)
      ptr.x += (ptr.tx - ptr.x) * kk
      ptr.y += (ptr.ty - ptr.y) * kk
      const onGoal = hovered >= 0 && !reduced ? 1 : 0
      if (Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > 0.3 || Math.abs(onGoal - ptr.on) > 1e-3) cursorMoving = true
      ptr.on += (onGoal - ptr.on) * (1 - Math.exp(-dt * 9))
      dot.style.transform = `translate3d(${(W / 2 + ptr.x).toFixed(1)}px, ${(H / 2 + ptr.y).toFixed(1)}px, 0) translate(-50%, -50%) scale(${ptr.on.toFixed(3)})`
    }
    el.style.cursor = hovered >= 0 ? 'pointer' : drag.down ? 'grabbing' : 'grab'

    const moving = since < 2 || Math.abs(goal - pos.x) > 1e-4 || Math.abs(pos.v) > 1e-3 || bend.x > 1e-3 || Math.abs(bend.v) > 1e-3 || drag.down || Math.abs(drag.vel) > 1e-3 || cursorMoving || (!reduced && drift > 0)
    if (visible && moving) raf = requestAnimationFrame(frame)
    else running = false
  }

  const wake = () => {
    if (running || !visible) return
    running = true
    then = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() }, { rootMargin: '100px' })
  io.observe(pane)

  layout()
  const loaders = pictures.map((img, i) => { const fn = () => { upload(i); wake() }; img.addEventListener('load', fn); return fn })
  const fontsReady = document.fonts ? Promise.all([document.fonts.load(`${titleWeight} 40px ${titleFont}`), document.fonts.load(`${captionWeight} 14px ${captionFont}`)]).catch(() => undefined) : Promise.resolve()
  let revealed = false
  const startReveal = () => { if (!revealed && !disposed) { revealed = true; born = performance.now(); wake() } }
  Promise.all([fontsReady, ...pictures.map((img) => img.decode().catch(() => undefined))]).then(() => {
    if (disposed) return
    paintAll()
    items.forEach((_, i) => upload(i))
    /* the panels wipe in the first time the section comes into view */
    const once = new IntersectionObserver(([e]) => { if (e.isIntersecting) { startReveal(); once.disconnect() } }, { threshold: 0.25 })
    once.observe(pane)
  })
  let timer = 0
  const ro = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(() => { layout(); wake() }, 80) })
  ro.observe(pane)
  wake()

  const onMove = (e) => {
    if (e.pointerType === 'touch') return
    const b = pane.getBoundingClientRect()
    ptr.tx = e.clientX - b.left - b.width / 2
    ptr.ty = e.clientY - b.top - b.height / 2
    if (!ptr.inside) { ptr.x = ptr.tx; ptr.y = ptr.ty }
    ptr.inside = true
    wake()
  }
  const onLeave = () => { ptr.inside = false; wake() }
  const onDown = (e) => {
    if (reduced || e.button !== 0) return
    Object.assign(drag, { down: true, id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), v: 0, vel: 0, moved: 0, lock: '' })
    wake()
  }
  const onDrag = (e) => {
    if (!drag.down || e.pointerId !== drag.id) return
    /* on touch, a mostly vertical swipe belongs to the page, not the strip */
    if (!drag.lock) {
      const ax = Math.abs(e.clientX - drag.x), ay = Math.abs(e.clientY - drag.y)
      if (ax + ay < 6) return
      drag.lock = ax > ay ? 'x' : 'y'
    }
    if (drag.lock === 'y') { drag.down = false; return }
    const now = performance.now()
    const dx = e.clientX - drag.x
    drag.moved += Math.abs(dx)
    if (drag.moved > 6 && !pane.hasPointerCapture(e.pointerId)) pane.setPointerCapture(e.pointerId)
    const step = Math.max(1, size.w + gap)
    drag.off -= dx / step
    const v = -dx / step / Math.max(0.008, (now - drag.t) / 1000)
    drag.v += (v - drag.v) * 0.35
    drag.x = e.clientX
    drag.t = now
  }
  const onUp = (e) => {
    if (!drag.down || e.pointerId !== drag.id) return
    drag.down = false
    drag.vel = clamp(drag.v, -6, 6)
    wake()
  }
  const onClick = (e) => {
    if (drag.moved > 6) return
    let at = hovered
    if (at < 0) {
      const b = pane.getBoundingClientRect()
      const tx = e.clientX - b.left - b.width / 2
      const ty = e.clientY - b.top - b.height / 2
      const top = cyOf() - size.h / 2 + size.top
      const hit = hits.find((h) => Math.abs(tx - h.x) < size.w / 2 && ty > top && ty < top + size.img)
      if (hit) at = hit.i
    }
    if (at >= 0 && onSelect) onSelect(at)
  }
  /* only sideways trackpad gestures move the strip; the vertical wheel always scrolls the page */
  const onWheel = (e) => {
    if (reduced || Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return
    e.preventDefault()
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1
    drag.vel = 0
    drag.off += ((e.deltaX * unit) / Math.max(1, size.w + gap)) * 0.9
    wake()
  }
  pane.addEventListener('wheel', onWheel, { passive: false })
  pane.addEventListener('pointermove', onMove)
  pane.addEventListener('pointerleave', onLeave)
  pane.addEventListener('pointerdown', onDown)
  pane.addEventListener('pointermove', onDrag)
  pane.addEventListener('pointerup', onUp)
  pane.addEventListener('pointercancel', onUp)
  el.addEventListener('click', onClick)

  return {
    nudge(dir) { drag.vel = 0; drag.off += dir; wake() },
    destroy() {
      disposed = true
      pictures.forEach((img, i) => img.removeEventListener('load', loaders[i]))
      cancelAnimationFrame(raf)
      io.disconnect(); clearTimeout(timer); ro.disconnect()
      textures.forEach((t) => gl.deleteTexture(t)); photos.forEach((t) => gl.deleteTexture(t))
      gl.deleteBuffer(vbo); gl.deleteBuffer(ibo); gl.deleteVertexArray(vao); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs)
    },
  }
}
