/* La home vera de Le Cianfrusaglie: entra dal basso mentre si apre il sipario, si ferma incorniciata, poi si sposta e scorre.
   WebGL scritto a mano: la curva del foglio e' calcolata punto per punto, conservando la lunghezza. */
(() => {
'use strict';
const sez = document.querySelector('.lavoro'), cv = sez.querySelector('canvas'), img = sez.querySelector('.piatta'), testo = sez.querySelector('.lavoro-testo'), fronte = testo.querySelector('.fronte'), dietro = testo.querySelector('.retro'), {sin, cos, min, max, sqrt, PI, tan} = Math;
const stretto = matchMedia('(max-width:860px) and (max-aspect-ratio:11/10)'), radice = document.documentElement, fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = !fermo && cv.getContext('webgl2', {antialias: true, alpha: false});
if (fermo || !gl) { radice.classList.add('ferma'); return; }
const clamp = (v, a, b) => min(b, max(a, v)), mix = (a, b, u) => a + (b - a) * u, liscio = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
const N = 160, SF = [1, 74 / 255, 38 / 255];
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }, pr = gl.createProgram();
gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
in vec3 p; in vec2 n; in vec2 uv; uniform mat4 V, M; out vec3 N, W; out vec2 T;
void main(){ vec4 w = M * vec4(p, 1.); W = w.xyz; N = mat3(M) * vec3(0., n); T = uv; gl_Position = V * w; }`));
gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float; in vec3 N, W; in vec2 T; uniform sampler2D t; uniform float luce, ombra; out vec4 o;
void main(){ if (ombra > .5) { o = vec4(.80, .20, .07, 1.); return; } vec3 n = normalize(N), v = normalize(-W); bool f = gl_FrontFacing; if (!f) n = -n;
 vec3 l = normalize(vec3(-.35, .55, .9)); float d = max(dot(n, l), 0.), s = pow(max(dot(n, normalize(l + v)), 0.), 38.);
 vec3 c = f ? texture(t, T).rgb : vec3(.80, .68, .42); float k = mix(min(.16 + .98 * d, 1.04), 1., luce * float(f)); c = c * k + s * (f ? .16 : .42) * (1. - luce);
 o = vec4(c, 1.); }`));
gl.linkProgram(pr); gl.useProgram(pr); const U = n => gl.getUniformLocation(pr, n), uV = U('V'), uM = U('M'), uL = U('luce'), uO = U('ombra');
const D = new Float32Array((N + 1) * 2 * 7), bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW);
[['p', 3, 0], ['n', 2, 12], ['uv', 2, 20]].forEach(([k, q, o]) => { const a = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, q, gl.FLOAT, false, 28, o); });
gl.enable(gl.DEPTH_TEST); gl.frontFace(gl.CW); gl.clearColor(...SF, 1);
let vis = false, p = 0, mx = 0, my = 0, rx = 0, ry = 0, ult = 0, T = 0; const TX = {}, MAX = gl.getParameter(gl.MAX_TEXTURE_SIZE);
function carica(k, src) { if (TX[k]) return; TX[k] = {}; const im = new Image(); im.src = src; im.decode().then(() => { let s = im; if (im.naturalHeight > MAX) { s = document.createElement('canvas'); s.height = MAX; s.width = Math.round(im.naturalWidth * MAX / im.naturalHeight); s.getContext('2d').drawImage(im, 0, 0, s.width, s.height); }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); TX[k] = {t, L: im.naturalHeight / im.naturalWidth}; }).catch(() => radice.classList.add('ferma')); }
/* curva dolce: il foglio si flette mentre si muove, poi torna piano */
function curva(L, onda, fase) {
  const ds = L / N; let th = 0, y = 0, z = 0, j = 0;
  for (let i = 0; i <= N; i++) { const s = i * ds; if (i) { th += onda * cos(s * 2.4 + fase) * ds; y -= cos(th) * ds; z += sin(th) * ds; } const ny = sin(th), nz = cos(th); for (const x of [-.5, .5]) { D[j++] = x; D[j++] = y; D[j++] = z; D[j++] = ny; D[j++] = nz; D[j++] = x + .5; D[j++] = s / L; } }
}
const M4 = (ax, ay, az, s, x, y, z) => { const a = cos(ax), b = sin(ax), c = cos(ay), d = sin(ay), e = cos(az), f = sin(az); const R = [c * e, a * f + b * d * e, b * f - a * d * e, -c * f, a * e - b * d * f, b * e + a * d * f, d, -b * c, a * c]; return new Float32Array([R[0]*s, R[1]*s, R[2]*s, 0, R[3]*s, R[4]*s, R[5]*s, 0, R[6]*s, R[7]*s, R[8]*s, 0, x, y, z, 1]); };
function foglio(tx, onda, fase, luce, ax, ay, az, s, x, y, z, ombra) {
  curva(tx.L, onda, fase); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D); gl.bindTexture(gl.TEXTURE_2D, tx.t); gl.uniform1f(uL, luce);
  if (ombra > .001) { gl.uniform1f(uO, 1); gl.uniformMatrix4fv(uM, false, M4(ax, ay, az, s, x + ombra, y - ombra * 1.1, z - .02)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2); gl.clear(gl.DEPTH_BUFFER_BIT); }
  gl.uniform1f(uO, 0); gl.uniformMatrix4fv(uM, false, M4(ax, ay, az, s, x, y, z)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2);
}
/* quanto scorrimento serve al sipario prima che la vetrina parta */
const entrata = document.querySelector('.entrata'), ingresso = () => entrata.offsetHeight - entrata.firstElementChild.offsetHeight; let fatto = '';
function quadro(dt) {
  if (performance.now() < 1900 && scrollY < 5) return;
  const q = min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight, tel = stretto.matches; carica(tel ? 'tel' : 'desk', tel ? img.dataset.tel : img.src); if (!tel) { carica('tel', img.dataset.tel); carica('admin', img.dataset.admin); } carica('nuovo', img.dataset.nuovo);
  if (cv.width !== Math.round(W * q) || cv.height !== Math.round(H * q)) { cv.width = Math.round(W * q); cv.height = Math.round(H * q); gl.viewport(0, 0, cv.width, cv.height); }
  const r = sez.getBoundingClientRect(), E = ingresso(), meta = clamp((60 - r.top - E) / (r.height - H - E), 0, 1); p += (meta - p) * (1 - Math.exp(-dt * 9)); rx += (mx - rx) * dt * 4; ry += (my - ry) * dt * 4; T += dt;
  const asp = W / H, fov = .62, f = 1 / tan(fov / 2), n = .1, fa = 40, V = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]), alto = tan(fov / 2) * 5 * 2, lar = alto * asp;
  const si = MK.sipario || 0, en = liscio(.22, 1, si), vo = 1 - en, e = liscio(.07, .34, p), me = sin(PI * e), su = clamp((p - .3) / .34, 0, 1), gi = liscio(.64, .84, p), mg = sin(PI * gi), scorre = su * su * (3 - 2 * su), tx = tel ? TX.tel : TX.desk, vivo = max(e, en * .45);
  const chiave = cv.width + 'x' + cv.height + (tx.t ? 'si' : 'no'); const chiuso = p < .0004 && meta === 0 && si < .002; if (chiuso && fatto === chiave) return; fatto = chiuso ? chiave : ''; gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(uV, false, V); if (!tx.t) return;
  const s = lar * mix(tel ? .8 : .6, tel ? .66 : .5, e) * (1 - vo * .14), y = mix(alto * (tel ? .4 : .37), alto * (tel ? .43 : .38), e) - vo * alto * 1.02 + scorre * max(0, s * tx.L - alto * (tel ? .8 : .9));
  const retro = tel ? TX.nuovo : TX.admin, gira = gi < .5 ? -gi * PI : (1 - gi) * PI, inc = (tel ? -.06 : -.24) * e - me * .22 + rx * .1 * vivo;
  if (gi >= .5) { if (retro.t) foglio(retro, mg * .7 + .08, T * .35, 1 - mg * .45, ry * .05, inc + gira, (tel ? -.02 : .03), lar * (tel ? .66 : .5), tel ? 0 : lar * .2, alto * (tel ? .43 : .37), -5 - mg * lar * .2, .07); }
  else foglio(tx, me * .85 + e * .1 + vo * 1.5, T * .35 * min(1, e * 4) + vo * 1.2, 1 - e * .12 - me * .5 - mg * .4 - vo * .5, -me * .42 - vo * .75 + ry * .05 * vivo, inc + gira - vo * .3, (tel ? -.03 : .035) * e + me * .1 + vo * .16, s, mix(0, tel ? 0 : lar * .215, e), y, -5 - me * .9 - mg * lar * .2, .07);
  if (!tel && TX.tel.t) { const g = liscio(.26, .46, p) * (1 - liscio(.6, .74, p)); if (g > 0) { gl.clear(gl.DEPTH_BUFFER_BIT); const s2 = lar * .125; foglio(TX.tel, (1 - g) * 1.1 + .12, T * .4 + 2, .9, ry * .07, .2 + rx * .14, mix(p > .55 ? .34 : -.5, -.045, g), s2, lar * (-.032 + (p > .55 ? (1 - g) * .1 : 0)), mix(-alto * .75, alto * .2, g) + scorre * s2 * 3.2, -4.75, .06); }
    const u = liscio(.78, .95, p); if (u > 0 && TX.nuovo.t) { gl.clear(gl.DEPTH_BUFFER_BIT); foglio(TX.nuovo, (1 - u) * 1.1 + .1, T * .4 + 1, .92, ry * .07, -.3 + rx * .12, mix(.5, .05, u), lar * .2, lar * .385, mix(-alto * .8, alto * .06, u), -4.7, .06); } }
  const a = liscio(.28, .42, p), f1 = 1 - liscio(.6, .67, p), f2 = liscio(.76, .88, p); fronte.style.opacity = f1; fronte.style.pointerEvents = f1 < .3 ? 'none' : ''; fronte.style.transform = `translateY(${(f1 - 1) * 40}px)`; dietro.style.opacity = f2; dietro.style.visibility = f2 < .02 ? 'hidden' : 'visible'; dietro.style.transform = `translateY(${(1 - f2) * 40}px)`; testo.style.opacity = tel ? 1 : a; testo.style.transform = tel ? `translateY(${(1 - a) * 105}%)` : `translateY(${(1 - a) * 50}px)`; testo.style.pointerEvents = a < .3 ? 'none' : '';
}
addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, {passive: true});
new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(sez);
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); radice.classList.add('ferma'); });
testo.addEventListener('focusin', () => { const r = sez.getBoundingClientRect(); const E = ingresso(); if (p < .4 || p > .58) scrollTo(0, scrollY + r.top - 60 + E + (r.height - E - cv.clientHeight) * .47); });
requestAnimationFrame(function giro(t) { const dt = min(.034, (t - ult) / 1000 || .016); ult = t; if (vis && !document.hidden) quadro(dt); requestAnimationFrame(giro); });
})();
