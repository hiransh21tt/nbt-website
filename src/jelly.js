/* WebGL "jelly" image: the photo bends toward the cursor and springs back.
   The <img> stays underneath as the fallback if WebGL is unavailable. */

const VS = `
attribute vec2 p;
varying vec2 vUv;
void main(){ vUv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`

const FS = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes, uImg, uMouse, uDisp;
uniform float uHover, uTime;
void main(){
  /* object-fit: cover */
  vec2 s = uRes / uImg;
  float sc = max(s.x, s.y);
  vec2 off = (uRes - uImg * sc) * .5;
  vec2 cuv = (vUv * uRes - off) / (uImg * sc);
  vec2 d = vUv - uMouse;
  d.x *= uRes.x / uRes.y;
  float f = exp(-dot(d, d) * 9.) * uHover;
  cuv -= uDisp * f * 1.1;
  cuv += vec2(sin(vUv.y * 18. + uTime * 2.2), cos(vUv.x * 18. + uTime * 2.2)) * .0035 * f;
  float r = texture2D(uTex, cuv + uDisp * f * .08).r;
  vec4 c = texture2D(uTex, cuv);
  float b = texture2D(uTex, cuv - uDisp * f * .08).b;
  gl_FragColor = vec4(r, c.g, b, 1.);
}`

export function jelly(fig) {
  const img = fig.querySelector('img')
  const cv = fig.querySelector('canvas')
  if (!img || !cv) return
  let gl
  try { gl = cv.getContext('webgl', { antialias: true, premultipliedAlpha: false }) } catch (e) { return }
  if (!gl) return

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null }
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS)
  if (!vs || !fs) return
  const pr = gl.createProgram()
  gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
  const ap = gl.getAttribLocation(pr, 'p')
  gl.enableVertexAttribArray(ap)
  gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0)
  const U = {}
  ;['uTex', 'uRes', 'uImg', 'uMouse', 'uDisp', 'uHover', 'uTime'].forEach((n) => { U[n] = gl.getUniformLocation(pr, n) })

  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  ;[[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
    .forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v))

  let ready = false, visible = false, running = false, W = 1, H = 1
  const m = { tx: .5, ty: .5, x: .5, y: .5, vx: 0, vy: 0, h: 0, ht: 0 }

  const size = () => {
    const dpr = Math.min(2, devicePixelRatio || 1)
    W = Math.max(1, Math.round(cv.clientWidth * dpr)); H = Math.max(1, Math.round(cv.clientHeight * dpr))
    cv.width = W; cv.height = H
    gl.viewport(0, 0, W, H)
    draw(performance.now())
  }
  function draw(t) {
    if (!ready) return
    gl.uniform2f(U.uRes, W, H)
    gl.uniform2f(U.uImg, img.naturalWidth, img.naturalHeight)
    gl.uniform2f(U.uMouse, m.x, m.y)
    gl.uniform2f(U.uDisp, m.tx - m.x, m.ty - m.y)
    gl.uniform1f(U.uHover, m.h)
    gl.uniform1f(U.uTime, t / 1000)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }
  function loop(t) {
    /* spring toward the cursor, so the image overshoots and wobbles */
    m.vx = (m.vx + (m.tx - m.x) * 0.09) * 0.8
    m.vy = (m.vy + (m.ty - m.y) * 0.09) * 0.8
    m.x += m.vx; m.y += m.vy
    m.h += (m.ht - m.h) * 0.08
    draw(t)
    const moving = Math.abs(m.vx) + Math.abs(m.vy) + Math.abs(m.ht - m.h) > 0.0004 || m.ht > 0
    if (visible && moving) requestAnimationFrame(loop)
    else running = false
  }
  const kick = () => { if (!running && ready && visible) { running = true; requestAnimationFrame(loop) } }

  const load = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.uniform1i(U.uTex, 0)
    ready = true
    size()
    fig.classList.add('gl')
  }
  if (img.complete && img.naturalWidth) load(); else img.addEventListener('load', load, { once: true })

  new ResizeObserver(size).observe(cv)
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) kick() }).observe(fig)
  fig.addEventListener('pointerenter', (e) => { const r = cv.getBoundingClientRect(); m.x = m.tx = (e.clientX - r.left) / r.width; m.y = m.ty = (e.clientY - r.top) / r.height; m.ht = 1; kick() })
  fig.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); m.tx = (e.clientX - r.left) / r.width; m.ty = (e.clientY - r.top) / r.height; kick() })
  fig.addEventListener('pointerleave', () => { m.ht = 0; kick() })
}
