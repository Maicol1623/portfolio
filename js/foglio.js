/* Le Cianfrusaglie: un foglio solo, con il sito davanti e il pannello dietro. Sale, si sposta di lato, la pagina gli scorre dentro,
   poi si gira. Ogni misura dipende da una sola posizione continua (u, in schermi), quindi non c'è mai un cambio secco. WebGL scritto a mano. */
(() => {
'use strict';
const sez = document.querySelector('.lavoro'), cv = sez.querySelector('canvas'), img = sez.querySelector('.piatta'), testo = sez.querySelector('.lavoro-testo'), fronte = testo.querySelector('.fronte'), dietro = testo.querySelector('.retro'), {sin, cos, min, max, abs, PI, tan} = Math;
const stretto = matchMedia('(max-width:860px) and (max-aspect-ratio:11/10)'), radice = document.documentElement, fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = !fermo && cv.getContext('webgl2', {antialias: true, alpha: false});
if (fermo || !gl) { radice.classList.add(fermo ? 'ferma' : 'senzagl'); return; }
const clamp = (v, a, b) => min(b, max(a, v)), mix = (a, b, u) => a + (b - a) * u, liscio = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const N = 160, SF = [1, 74 / 255, 38 / 255];
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }, pr = gl.createProgram();
gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
in vec3 p; in vec2 n; in vec2 uv; uniform mat4 V, M; uniform float torce; out vec3 N, W; out vec2 T;
void main(){ float a = torce * (.5 - uv.y), c = cos(a), d = sin(a); vec4 w = M * vec4(p.x * c + p.z * d, p.y, p.z * c - p.x * d, 1.); W = w.xyz; N = mat3(M) * vec3(n.y * d, n.x, n.y * c); T = uv; gl_Position = V * w; }`));
gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float; in vec3 N, W; in vec2 T; uniform sampler2D t, r; uniform vec2 pezzo; uniform float luce, ombra, due; out vec4 o;
void main(){ if (ombra > .5) { o = vec4(.80, .20, .07, 1.); return; } vec3 n = normalize(N), v = normalize(-W); bool f = gl_FrontFacing; if (!f) n = -n;
 vec3 l = normalize(vec3(-.35, .55, .9)); float d = max(dot(n, l), 0.), s = pow(max(dot(n, normalize(l + v)), 0.), 38.);
 bool pag = f || due > .5; vec3 a = texture(t, vec2(T.x, pezzo.x + T.y * pezzo.y)).rgb, b = texture(r, vec2(1. - T.x, T.y)).rgb; vec3 c = f ? a : due > .5 ? b : vec3(.80, .68, .42); float k = mix(min(.52 + .58 * d, 1.04), 1., luce * float(pag)); c = c * k + s * (pag ? .1 : .42) * (1. - luce);
 o = vec4(c, 1.); }`));
gl.linkProgram(pr); gl.useProgram(pr); const U = n => gl.getUniformLocation(pr, n), uV = U('V'), uM = U('M'), uL = U('luce'), uO = U('ombra'), uT = U('torce'), uP = U('pezzo'), uD = U('due'); gl.uniform1i(U('t'), 0); gl.uniform1i(U('r'), 1);
const D = new Float32Array((N + 1) * 2 * 7), bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW);
[['p', 3, 0], ['n', 2, 12], ['uv', 2, 20]].forEach(([k, q, o]) => { const a = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, q, gl.FLOAT, false, 28, o); });
gl.enable(gl.DEPTH_TEST); gl.frontFace(gl.CW); gl.clearColor(...SF, 1);
let vis = false, p = 0, vp = 0, nato = 0, q = min(devicePixelRatio || 1, 2), lenti = 0, conta = 0, mx = 0, my = 0, rx = 0, ry = 0, ult = 0, T = 0; const TX = {}, MAX = gl.getParameter(gl.MAX_TEXTURE_SIZE);
let coda = Promise.resolve();
const posa = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
function carica(k, src) { if (TX[k]) return; TX[k] = {}; coda = coda.then(async () => {
  const im = new Image(); im.src = src; await im.decode(); const L = im.naturalHeight / im.naturalWidth, h = min(MAX, im.naturalHeight); let s = im;
  if (self.createImageBitmap) s = await createImageBitmap(im, {resizeWidth: Math.round(h / L), resizeHeight: h, resizeQuality: 'high'}).catch(() => im);
  if (s === im && h < im.naturalHeight) { s = document.createElement('canvas'); s.height = h; s.width = Math.round(h / L); s.getContext('2d').drawImage(im, 0, 0, s.width, s.height); }
  await posa(); const t = gl.createTexture(), P = gl.texParameteri.bind(gl, gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); if (s.close) s.close();
  await posa(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); P(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); P(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); P(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  await posa(); TX[k] = {t, L}; }).catch(() => radice.classList.add('senzagl')); }
const prepara = () => { const tel = stretto.matches; carica(tel ? 'tel' : 'desk', tel ? img.dataset.tel : img.src); if (!tel) { carica('admin', img.dataset.admin); carica('tel', img.dataset.tel); } carica('nuovo', img.dataset.nuovo); };
/* curva dolce: il foglio si flette mentre si muove, poi torna piano */
function curva(L, onda, fase) {
  const ds = L / N; let th = 0, y = 0, z = 0, j = 0;
  for (let i = 0; i <= N; i++) { const s = i * ds; if (i) { th += onda * cos(s * 2.4 + fase) * ds; y -= cos(th) * ds; z += sin(th) * ds; } const ny = sin(th), nz = cos(th); for (const x of [-.5, .5]) { D[j++] = x; D[j++] = y; D[j++] = z; D[j++] = ny; D[j++] = nz; D[j++] = x + .5; D[j++] = s / L; } }
}
const M4 = (ax, ay, az, s, x, y, z) => { const a = cos(ax), b = sin(ax), c = cos(ay), d = sin(ay), e = cos(az), f = sin(az); const R = [c * e, a * f + b * d * e, b * f - a * d * e, -c * f, a * e - b * d * f, b * e + a * d * f, d, -b * c, a * c]; return new Float32Array([R[0]*s, R[1]*s, R[2]*s, 0, R[3]*s, R[4]*s, R[5]*s, 0, R[6]*s, R[7]*s, R[8]*s, 0, x, y, z, 1]); };
/* L = altezza del foglio rispetto alla larghezza, v = da che punto della pagina si vede, torce = quanto l'alto si gira prima del basso */
function foglio(tx, retro, L, v, torce, onda, fase, luce, ax, ay, az, s, x, y, z, ombra) {
  curva(L, onda, fase); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D); if (retro) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, retro.t); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx.t);
  gl.uniform1f(uL, luce); gl.uniform1f(uT, torce); gl.uniform2f(uP, v / tx.L, L / tx.L); gl.uniform1f(uD, retro ? 1 : 0);
  gl.uniform1f(uO, 1); gl.uniformMatrix4fv(uM, false, M4(ax, ay, az, s, x + ombra, y - ombra * 1.1, z - .02)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(uO, 0); gl.uniformMatrix4fv(uM, false, M4(ax, ay, az, s, x, y, z)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2);
}
/* u: 0 = la sezione spunta dal basso, 1 = riempie lo schermo, FINE = se ne va */
const posizione = () => { const r = sez.getBoundingClientRect(), H = cv.clientHeight; return clamp((H - r.top) / H, 0, r.height / H); };
/* insegue lo scorrimento come una molla senza rimbalzo: anche con la rotella, che va a scatti, la velocità resta continua */
function insegui(meta, dt) { const w = punta.matches ? 9 : 16, d = p - meta, k = (vp + w * d) * dt, e = Math.exp(-w * dt); vp = (vp - w * k) * e; p = meta + (d + k) * e; }
const punta = matchMedia('(hover:hover) and (pointer:fine)');
let fatto = '';
function quadro(dt) {
  const W = cv.clientWidth, H = cv.clientHeight, tel = stretto.matches; prepara();
  if (cv.width !== Math.round(W * q) || cv.height !== Math.round(H * q)) { cv.width = Math.round(W * q); cv.height = Math.round(H * q); gl.viewport(0, 0, cv.width, cv.height); }
  const meta = posizione(); if (abs(meta - p) > 1.6) { p = meta; vp = 0; } insegui(meta, dt); const g = 1 - Math.exp(-dt * 4); rx += (mx - rx) * g; ry += (my - ry) * g; T += dt;
  const tx = tel ? TX.tel : TX.desk, retro = tel ? TX.nuovo : TX.admin, pronto = tx.t && retro.t; if (pronto) nato = min(1, nato + dt / .7);
  const chiave = cv.width + 'x' + cv.height, chiuso = !pronto || p < .02; if (chiuso && fatto === chiave) return; fatto = chiuso ? chiave : ''; gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (chiuso) return;
  const asp = W / H, fov = .62, f = 1 / tan(fov / 2), n = .1, fa = 40, alto = tan(fov / 2) * 10, lar = alto * asp; gl.uniformMatrix4fv(uV, false, new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]));
  /* i tempi, in schermi: sale, si sposta, scorre, si gira. Ognuno parte mentre finisce quello prima */
  const vo = 1 - liscio(.02, 1.02, p) * liscio(0, 1, nato), lato = liscio(.85, 1.75, p), scorre = liscio(1.2, 2.7, p), chiude = liscio(1.85, 2.6, p), gi = liscio(2.4, 3.35, p), arco = sin(PI * lato), mg = sin(PI * gi);
  const s = lar * mix(tel ? .8 : .6, tel ? .66 : .5, lato), alt = mix(alto * 1.12, s * retro.L, chiude), L = min(tx.L, alt / s), corre = max(0, min(tx.L * .72, tx.L - alto * 1.12 / (lar * (tel ? .66 : .5))));
  const y = alto * mix(tel ? .4 : .37, tel ? .43 : .37, lato) - vo * alto * .4, x = tel ? 0 : lar * .21 * lato;
  foglio(tx, retro, L, scorre * corre, mg * .3, .05 + vo * .5 + arco * .16 + mg * .12, T * .35 * lato + vo * .8, 1 - vo * .3 - arco * .12 - mg * .5,
    -vo * .42 - arco * .1 + ry * .04, (tel ? -.06 : -.22) * lato + vo * .1 + rx * .08 - gi * PI, (tel ? -.02 : .03) * lato + vo * .05, s, x, y, -5 - arco * .28 - mg * s * .42, .07);
  if (!tel) {
    const e1 = liscio(1.5, 2.05, p), g1 = e1 * (1 - liscio(2.2, 2.65, p)), via = p > 2.12, s2 = lar * .125; if (g1 > 0 && TX.tel.t) { gl.clear(gl.DEPTH_BUFFER_BIT); foglio(TX.tel, null, 2.6, scorre * (TX.tel.L - 2.6) * .5, 0, (1 - g1) * .5 + .08, T * .4 + 2, .92, ry * .06, .2 + rx * .12, mix(via ? .16 : -.22, -.045, g1), s2, lar * -.032, mix(-alto * .72, alto * .16, g1), -4.75, .05); }
    const g2 = liscio(3.05, 3.55, p); if (g2 > 0 && TX.nuovo.t) { gl.clear(gl.DEPTH_BUFFER_BIT); foglio(TX.nuovo, null, TX.nuovo.L, 0, 0, (1 - g2) * .5 + .07, T * .4 + 1, .94, ry * .06, -.26 + rx * .1, mix(.24, .05, g2), lar * .2, lar * .385, mix(-alto * .72, alto * .06, g2), -4.7, .05); }
  }
  const a = liscio(1.35, 1.8, p), f1 = 1 - liscio(2.4, 2.72, p), f2 = liscio(2.95, 3.3, p); fronte.style.opacity = f1; fronte.style.pointerEvents = f1 < .3 ? 'none' : ''; fronte.style.transform = `translateY(${(f1 - 1) * 40}px)`; dietro.style.opacity = f2; dietro.style.visibility = f2 < .02 ? 'hidden' : 'visible'; dietro.style.transform = `translateY(${(1 - f2) * 40}px)`; testo.style.opacity = tel ? .999 : a; testo.style.transform = tel ? `translateY(${(1 - a) * 105}%)` : `translateY(${(1 - a) * 50}px)`; testo.style.pointerEvents = a < .3 ? 'none' : '';
}
addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, {passive: true});
new IntersectionObserver(e => { const v = e.at(-1).isIntersecting; if (v && !vis) { p = posizione(); vp = 0; } vis = v; }).observe(sez);
new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { prepara(); o.disconnect(); } }, {rootMargin: '200% 0px'}).observe(sez);
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); radice.classList.add('senzagl'); });
testo.addEventListener('focusin', e => { if (!e.target.matches(':focus-visible')) return; const m = dietro.contains(e.target) ? 3.55 : 2.1; if (abs(p - m) > .35) scrollTo({top: scrollY + sez.getBoundingClientRect().top + (m - 1) * cv.clientHeight, behavior: 'instant'}); });
requestAnimationFrame(function giro(t) { const vero = (t - ult) / 1000 || .016, dt = min(.1, vero); ult = t; if (vis && !document.hidden) { quadro(dt);
  if (fatto === '' && vero < .1) { lenti += vero > .021 ? 1 : 0; if (++conta === 45) { if (lenti > 22 && q > 1) q = max(1, q - .5); conta = lenti = 0; } } } requestAnimationFrame(giro); }); // se il telefono fatica, meno pixel e stessa fluidità
})();
