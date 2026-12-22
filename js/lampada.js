/* Il builder di Fioca: quattro lampade, un solo motore 3D. Un solo reticolo di punti disegna tutti i pezzi: i profili arrivano allo shader come numeri,
   quindi cambiare forma, o passare da un modello all'altro, vuol dire far scorrere dei numeri. Disegna solo quando qualcosa si muove. */
(() => {
'use strict';
const sez = document.querySelector('.lampada'), scena = sez.querySelector('.scena'), cv = sez.querySelector('canvas'), form = sez.querySelector('form'), tasto = sez.querySelector('.luce'), {sin, cos, PI, min, max, round, hypot, exp, abs, tan} = Math;
const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, stretto = matchMedia('(max-width:860px) and (max-aspect-ratio:11/10)');
form.addEventListener('submit', e => e.preventDefault());
const gl = cv.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'low-power'}); if (!gl) { sez.classList.add('senza'); return; } cv.style.opacity = 0; // finché non c'è il primo fotogramma si vede il colore della stanza, non il nero
const NP = 48, NS = 96, M = NP / 2;
/* ---- forme: raggio e distanza dall'attacco, dall'alto al bordo ---- */
const FORME = {
  cupola: {f: t => { const a = t * PI / 2; return [1.75 * sin(a), .1 + 1.5 * (1 - cos(a))]; }, b: .92, rb: .3, p: 0},
  cono: {f: t => { const u = max(0, (t - .22) / .78), v = min(1, t / .22); return [.4 * sin(v * PI / 2) + 1.4 * u, .1 + .12 * (1 - cos(v * PI / 2)) + 1.7 * u]; }, b: 1.1, rb: .3, p: -10},
  sfera: {f: t => { const a = t * 2.5; return [1.42 * sin(a), .1 + 1.42 * (1 - cos(a))]; }, b: 1.45, rb: .34, p: 25},
  disco: {f: t => { const a = t * PI / 2; return [2.15 * sin(a), .1 + .78 * (1 - cos(a))]; }, b: .5, rb: .25, p: 15}
};
const MATERIALI = {smalto: {m: 0, r: .07, t: 0, p: 0, n: 'smalto'}, vetro: {m: 0, r: .1, t: 1, p: 40, n: 'vetro'}, ottone: {m: 1, r: .28, t: 0, p: 60, n: 'ottone e'}};
/* ogni colore porta con sé quello della parete */
const COLORI = {corallo: ['#ff4a26', '#ffb4d2'], arancio: ['#ff8a1f', '#cfe3f5'], giallo: ['#fdc800', '#f3e3b6'], verde: ['#0b7a55', '#c9e2c4'], salvia: ['#9db38a', '#f4d6c6'], celeste: ['#7fbdf2', '#ffe2a8'], blu: ['#2346c9', '#b4d6ff'], lilla: ['#a68be8', '#e2efb9'], rosa: ['#ff8fbf', '#c4ecd9'], bordeaux: ['#7a1f35', '#f4b8c6'], nero: ['#25221f', '#e6ddcd'], panna: ['#f3ecdf', '#eeb097']};
/* ---- modelli: a e b sono le due misure. Ogni modello restituisce gli stessi 14 numeri, cosi' uno diventa l'altro:
   altezza stelo, raggio arco, angolo arco, direzione paralume, scala, sospesa, quota sospesa, scala base, base, distanza, mira, larghezza, spostamento, tubo */
const RAD = PI / 180, PROD = {
  curva: {n: 'Curva', eu: 190, a: ['Altezza', 42, 62, 50, ' cm', 2], b: ['Inclinazione', 0, 60, 20, '°', 0], pre: ['cupola', 'smalto', 'corallo'], v: (a, b) => [a / 10 - 1.3, 1.3, PI - b * RAD, PI - b * RAD, 1, 0, 5.4, 1, 1, 16.6, 2.2, 4.2, 1.3, .075]},
  alta: {n: 'Alta', eu: 340, a: ['Altezza', 140, 180, 160, ' cm', 2], b: ['Inclinazione', 0, 60, 30, '°', 0], pre: ['cono', 'smalto', 'blu'], v: (a, b) => [a / 15 - 2.1, 2.1, PI - b * RAD, PI - b * RAD, 1.45, 0, 8, 1.45, 1, 27.5, 4.4, 5.6, 2.1, .1]},
  goccia: {n: 'Goccia', eu: 160, a: ['Filo', 60, 150, 80, ' cm', .4], b: ['Inclinazione', 0, 40, 0, '°', 0], pre: ['sfera', 'vetro', 'giallo'], v: (a, b, L) => [2.6, 1.3, PI, PI - b * RAD, 1.08, 1, max(L * 1.08 + .7, 7.2 - (a - 60) * .036), .6, 0, 17.6, 3.1, 4.1, 1.3, .06]},
  fungo: {n: 'Fungo', eu: 120, a: ['Altezza', 28, 42, 34, ' cm', 2], b: ['Larghezza', 24, 36, 30, ' cm', 3], pre: ['cupola', 'smalto', 'verde'], v: (a, b, L) => [max(L * b / 24 + .55, a / 9.5), 1.3, 0, PI, b / 24, 0, 5, 1.1, 1, 15.2, 1.15, 3.7, 0, .13]}
}, CONF = {}; for (const [k, p] of Object.entries(PROD)) CONF[k] = {forma: p.pre[0], mat: p.pre[1], col: p.pre[2], a: p.a[3], b: p.b[3]}; let modello = 'curva';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), lin = c => c.map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), OTTONE = [.83, .6, .27], mix = (a, b, u) => a + (b - a) * u;
function normali(p) { const n = []; for (let i = 0; i < p.length; i++) { const a = p[max(0, i - 1)], b = p[min(p.length - 1, i + 1)], x = -(b[1] - a[1]), y = b[0] - a[0], l = hypot(x, y) || 1; n.push([x / l, y / l]); } return n; }
for (const F of Object.values(FORME)) { const e = [...Array(M)].map((_, i) => { const [r, g] = F.f(i / (M - 1)); return [r, -g]; }), n = normali(e); n[0] = [0, 1]; const d = e.map(([r, y], i) => [max(0, r - n[i][0] * .06), y - n[i][1] * .06]).reverse(); F.pr = [...e, ...d].flat(); F.pn = [...n, ...n.map(v => [-v[0], -v[1]]).reverse()].flat(); F.R = e[M - 1][0]; F.L = -e[M - 1][1]; }
const piatto = (() => { const p = []; for (let i = 0; i < NP; i++) { if (i < 14) p.push([1.06 * i / 13, .2]); else if (i < 40) { const a = (i - 13) / 27 * PI; p.push([1.06 + .1 * sin(a), .1 + .1 * cos(a)]); } else p.push([1.06 * (1 - (i - 39) / 8), 0]); } const n = normali(p); for (let i = 0; i < 13; i++) n[i] = [0, 1]; return [p.flat(), n.flat()]; })();
const palla = r => { const p = [], n = []; for (let i = 0; i < NP; i++) { const a = i / (NP - 1) * PI; p.push(r * sin(a), r * cos(a)); n.push(sin(a), cos(a)); } return [p, n]; }, tubo = (r, y0, y1) => { const p = [], n = []; for (let i = 0; i < NP; i++) { p.push(r, mix(y0, y1, i / (NP - 1))); n.push(1, 0); } return [p, n]; };
/* ---- shader ---- */
const COM = `#version 300 es
precision highp float; uniform vec3 cam, B, D, caldo; uniform vec4 G; uniform float on, gio, vetro;
/* G: distanza lampadina-bordo, raggio del bordo. Quanto vede la lampadina un punto fuori dal paralume */
float vede(vec3 p){ vec3 v = p - B; float h = dot(v, D); if (h <= .001) return 0.; float r = length(v - h * D) * max(G.x / h, 1.); return 1. - smoothstep(G.y * .8, G.y * 1.03, r); }
vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(.0031308)), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
float grana(vec2 p){ return (fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5) / 255.; }
`;
const VS = `#version 300 es
in vec2 q; uniform mat4 V; uniform mat3 O; uniform vec3 T; uniform vec2 pr[${NP}], pn[${NP}]; uniform vec4 arco; uniform float spe, taglio; uniform int tubo; out vec3 P, N; out float K;
void main(){ float a = q.x * 6.2831853; int i = int(q.y); vec3 p, n; K = q.y;
 if (tubo == 1) { float s = min(q.y / ${NP - 1}., taglio), l, f; vec3 c, e; if (s < .12) { c = vec3(0., arco.x * s / .12, 0.); f = 0.; } else { f = (s - .12) / .88 * arco.z; c = vec3(arco.y - arco.y * cos(f), arco.x + arco.y * sin(f), 0.); } e = vec3(cos(f), -sin(f), 0.); n = e * cos(a) + vec3(0., 0., 1.) * sin(a); p = c + n * arco.w; }
 else { p = vec3(pr[i].x * cos(a), pr[i].y, pr[i].x * sin(a)); n = vec3(pn[i].x * cos(a), pn[i].y, pn[i].x * sin(a)); }
 P = O * p + T; N = O * n; gl_Position = V * vec4(P.x, P.y * spe, P.z, 1.); }`;
const FS = COM + `in vec3 P, N; in float K; uniform vec3 col, tinta; uniform float met, ruv, tra; uniform int tipo; out vec4 o;
vec3 amb(vec3 r, float s){ float e = .05 + s; float f1 = smoothstep(-e, e, .34 - abs(r.x + .62)) * smoothstep(-e, e, .5 - abs(r.y - .42)) * smoothstep(-.1, .3, r.z + .35), f2 = smoothstep(-e, e, .1 - abs(r.x - .82)) * smoothstep(-e, e, .75 - abs(r.y - .1)); return gio * (mix(tinta * .55, vec3(.92), smoothstep(-.5, .9, r.y)) * .55 + f1 * 3.4 + f2 * 1.8) + on * (caldo * mix(tinta, vec3(1.), .4) * smoothstep(.1, -.9, r.y) * .8 + vec3(.5, .62, 1.) * (f1 * .3 + f2 * .55)); }
void main(){ vec3 n = normalize(N), v = normalize(cam - P);
 if (tipo == 2) { vec3 c = mix(vec3(.9) * (.35 + .65 * gio), caldo * 1.5, on); o = vec4(srgb(min(c, vec3(1.))) , 1.); return; }
 bool dentro = tipo == 1 && K > ${M - .5}; vec3 a = col; float m = met, s = ruv; if (dentro) { a = mix(vec3(.9, .87, .8), col, max(m * .7, tra * .6)); m *= .6; s = .5; }
 vec3 l = normalize(vec3(-.55, .8, .6)), w = B - P; float d2 = dot(w, w), nl = max(dot(n, normalize(w)), 0.);
 vec3 dif = gio * (mix(tinta * .5, vec3(1.), n.y * .5 + .5) * .5 + .72 * max(dot(n, l), 0.));
 if (dentro) dif = gio * vec3(.42) + on * caldo * (2.6 * (nl * .7 + .3) / (.35 + d2 * .5));
 else { dif += on * caldo * 5.5 * nl / (d2 + .4) * (tipo == 1 ? 0. : max(vede(P), vetro * .22)); dif += on * (caldo * mix(tinta, vec3(1.), .4) * .34 * (.5 - .5 * n.y) + vec3(.19, .175, .175) * (.55 + .45 * n.y)); }
 float f = pow(1. - max(dot(n, v), 0.), 5.), k = mix(.045, 1., f * (1. - s)); vec3 r = amb(reflect(-v, n), s);
 vec3 c = mix(a * dif + r * k, a * (r + dif * .22), m);
 if (tra > 0. && tipo == 1) { float g = exp(-sqrt(d2) * .5) * (.4 + .95 * pow(max(dot(n, v), 0.), 1.6)); c = mix(c, c + mix(a, vec3(1.), .22) * mix(caldo, vec3(1.), .25) * on * g * 2.1, tra); c += tra * gio * a * .1; }
 c = mix(c, .62 + .38 * (1. - exp(-(c - .62) / .38)), step(.62, c)); o = vec4(srgb(c) + grana(gl_FragCoord.xy), 1.); }`;
const FV = `#version 300 es
in vec2 q; out vec2 u; void main(){ u = q; gl_Position = vec4(q, .9999, 1.); }`;
const FF = COM + `in vec2 u; uniform vec3 ax, ay, az, tinta, notte, bordo, cavo; uniform vec3 C1, C2, gi; uniform vec2 lato; uniform vec3 mon; uniform float alto; out vec4 o;
float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
void main(){ vec3 d = normalize(az + u.x * ax + u.y * ay), c0 = mix(notte, tinta, gio), c = c0, piu = vec3(0.); float al = 1.;
 if (d.y < -.001) { vec3 p = cam + d * (-cam.y / d.y); float r = length(p.xz), f = 1. - smoothstep(8., 19., r); vec2 k = vec2(-.6875, .75);
  /* ombre del giorno: base, stelo, paralume, proiettate sul piano */
  float o1 = 1. - smoothstep(.95, 1.42, length(p.xz - gi.xy + k * .1) / C2.y), o2 = 1. - smoothstep(.0, .34, seg(p.xz, gi.xy, gi.xy - k * alto)), oc = 1. - smoothstep(.0, .5, seg(p.xz, gi.xy - k * alto, C1.xz - k * C1.y)), o3 = 1. - smoothstep(C2.x * .62, C2.x * 1.28, length(p.xz + k * C1.y - C1.xz));
  o1 *= mon.x; o2 *= mon.y; oc *= smoothstep(.5, 1., mon.y); o3 *= clamp(mon.z, 0., 1.);
  float om = 1. - (1. - o1 * .5) * (1. - o2 * .22) * (1. - oc * .12) * (1. - o3 * .4); c = mix(c0, c0 * c0 * .55, om * gio * f);
  /* luce della lampada sul piano */
  vec3 w = B - p; float q = dot(w, w), nl = w.y / sqrt(q); piu = mix(tinta, vec3(1.), .45) * caldo * on * f * (17. * max(C2.z, .55) * nl / (q + .6) * vede(p) + (.1 + vetro * 1.1) * nl / (q * .35 + 1.)); piu *= 1. - .8 * mon.x * (1. - smoothstep(1.0, 1.3, length(p.xz - gi.xy) / C2.y));
  /* cavo appoggiato */
  vec2 g = vec2(cos(gi.z) * (p.x - gi.x) - sin(gi.z) * (p.z - gi.y), sin(gi.z) * (p.x - gi.x) + cos(gi.z) * (p.z - gi.y)); float x = -g.x, y = g.y - .55 * sin((x - 1.) * .85) * smoothstep(1., 3., x), sl = abs(y) / sqrt(1. + pow(.46 * cos((x - 1.) * .85), 2.)), aa = fwidth(sl) + .004, lu = step(x, 1. + mon.x * 14.), cd = (1. - smoothstep(.05 - aa, .05 + aa, sl)) * step(1., x) * lu * f, cs = (1. - smoothstep(.03, .2, sl)) * step(1., x) * lu * f;
  c *= 1. - cs * .3 * gio; piu *= 1. - cs * .4; c = mix(c, cavo * (.25 + .75 * gio) * (1.1 - sl * 8.), cd); piu *= mix(1., .35, cd);
  al = 1. - .17 * f * smoothstep(.0, .5, 1. + d.y * 1.6); }
 float hk = length(cross(d, B - cam)); piu += caldo * mix(tinta, vec3(1.), .25) * on * (.035 + vetro * .16) * exp(-hk * .62);
 if (on > .01) { float z0 = dot(B - cam, az), s = 0., j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); for (int i = 0; i < 12; i++) { vec3 p = cam + d * (z0 - 3.6 + (float(i) + j) * .6); if (p.y > 0.) { vec3 w = p - B; s += vede(p) / (dot(w, w) + 1.2); } } piu += caldo * mix(tinta, vec3(1.), .5) * on * s * .042; }
 vec3 s = srgb(1. - (1. - c) * exp(-piu * 1.25)); vec2 e = (u * .5 + .5); float b = lato.x > .5 ? smoothstep(.46, .645, e.x) : smoothstep(.2, 0., e.y); o = vec4(mix(s, bordo, b) + grana(gl_FragCoord.xy) * (1. - b), max(al, b)); }`;
const mk = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const c = {}; return {p, u: n => n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n))}; };
let A, F; try { A = mk(VS, FS); F = mk(FV, FF); } catch (e) { console.warn('Lampada: ', e.message); sez.classList.add('senza'); return; }
const vert = [], ind = []; for (let j = 0; j < NP; j++) for (let i = 0; i <= NS; i++) vert.push(i / NS, j); for (let j = 0; j < NP - 1; j++) for (let i = 0; i < NS; i++) { const a = j * (NS + 1) + i, b = a + NS + 1; ind.push(a, b, a + 1, a + 1, b, b + 1); }
const vao = (dati, idx) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dati), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); } return v; };
const VL = vao(vert, ind), VF = vao([-1, -1, 3, -1, -1, 3]);
/* ---- stato: dove siamo (S) e dove andiamo (Z) ---- */
const scelta = () => CONF[modello], leggi = () => { CONF[modello] = {forma: form.elements.forma.value, mat: form.elements.materiale.value, col: form.elements.colore.value, a: +form.elements.misura.value, b: +form.elements.seconda.value}; }; let acceso = false, toccata = false;
const meta = () => { const s = scelta(), f = FORME[s.forma], m = MATERIALI[s.mat], [c, t] = COLORI[s.col]; return {pr: f.pr, pn: f.pn, g: [f.L, f.R, f.b, f.rb], mt: [m.m, m.r, m.t], c: lin(rgb(c)), t: rgb(t), f: PROD[modello].v(s.a, s.b, f.L), on: [+acceso]}; };
const VEL = {pr: 6.5, pn: 6.5, g: 6.5, mt: 6, c: 7, t: 6, f: 5.5, on: 5}; let Z = meta(), S = JSON.parse(JSON.stringify(Z)), gira = fermo ? -.38 : -1.5, gz = -.38, vg = 0, alt = .13, az = .13, vis = false, ult = 0, sporco = true, prezzo = 190, nasce = fermo ? 9 : -1;
/* il prodotto si monta: base, stelo, paralume */
const tra = (a, b) => min(1, max(0, (nasce - a) / (b - a))), colpo = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2, morbido = v => 1 - (1 - v) ** 3;
const per = (a, b) => { const o = new Float32Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; }, app = (m, v) => [0, 1, 2].map(r => m[r] * v[0] + m[3 + r] * v[1] + m[6 + r] * v[2]), cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = v => { const l = hypot(...v); return v.map(x => x / l); };
function disegna() {
  const tel = stretto.matches, q = min(devicePixelRatio || 1, 1.5), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; if (cv.width !== round(W * q) || cv.height !== round(H * q)) { cv.width = round(W * q); cv.height = round(H * q); }
  gl.viewport(0, 0, cv.width, cv.height); const asp = W / H, tf = .25, [h, ra, an, di, gr, so, py, kb, ba, dq, mi, la, cx, tu] = S.f, pos = tel ? 0 : scena.clientWidth / W - 1, dist = max(dq, la / (tf * asp * (1 + pos))), mira = [0, mi, 0], cam = [0, mira[1] + sin(alt) * dist, cos(alt) * dist];
  const zz = nor([mira[0] - cam[0], mira[1] - cam[1], mira[2] - cam[2]]), xx = nor(cro(zz, [0, 1, 0])), yy = cro(xx, zz), n = 1, fa = 60, fo = 1 / tf, d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], Pz = (fa + n) / (n - fa), Pw = 2 * fa * n / (n - fa);
  const V = new Float32Array(16); for (let c = 0; c < 3; c++) { V[c * 4] = xx[c] * fo / asp; V[c * 4 + 1] = yy[c] * fo; V[c * 4 + 2] = -zz[c] * Pz; V[c * 4 + 3] = zz[c]; V[c * 4] += pos * zz[c]; } V[12] = -d(xx, cam) * fo / asp - pos * d(zz, cam); V[13] = -d(yy, cam) * fo; V[14] = d(zz, cam) * Pz + Pw; V[15] = -d(zz, cam);
  const cg = cos(gira), sg = sin(gira), Y = [cg, 0, -sg, 0, 1, 0, sg, 0, cg], T0 = app(Y, [-cx, 0, 0]), E0 = [mix(ra - ra * cos(an), cx, so), mix(h + ra * sin(an), py, so), 0], dl = [sin(di), cos(di), 0], O1 = per(Y, [-dl[1], dl[0], 0, -dl[0], -dl[1], 0, 0, 0, 1]), som = (a, b, k = 1) => a.map((x, i) => x + b[i] * k);
  const E = som(app(Y, E0), T0), D = app(Y, dl), [L, R, bb, rb] = S.g, B = som(E, D, bb * gr), C = som(E, D, L * .62 * gr), on = S.on[0], gio = mix(1, .035, on), tin = lin(S.t), not = S.t.map((x, i) => mix([.05, .042, .062][i], x, .05)), bor = S.t.map((x, i) => mix(x, not[i], 1 - (gio - .035) / .965)), caldo = [1, .68, .37], vetro = S.mt[2];
  sez.style.backgroundColor = `rgb(${bor.map(x => round(x * 255))})`;
  const mB = colpo(tra(0, .6)), mS = morbido(tra(.35, 1.25)), mP = colpo(tra(1.05, 1.7)), sca = (O, k) => O.map(v => v * max(k, 1e-4));
  const comuni = P => { gl.useProgram(P.p); gl.uniform3fv(P.u('cam'), cam); gl.uniform3fv(P.u('B'), B); gl.uniform3fv(P.u('D'), D); gl.uniform3fv(P.u('caldo'), caldo); gl.uniform4f(P.u('G'), (L - bb) * gr, R * gr, 0, 0); gl.uniform1f(P.u('on'), on); gl.uniform1f(P.u('gio'), gio); gl.uniform1f(P.u('vetro'), vetro); gl.uniform3fv(P.u('tinta'), tin); };
  const pezzo = (pf, O, T, c, m, r, t, tipo, tu = 0) => { if (pf) { gl.uniform2fv(A.u('pr'), pf[0]); gl.uniform2fv(A.u('pn'), pf[1]); } gl.uniformMatrix3fv(A.u('O'), false, O); gl.uniform3fv(A.u('T'), T); gl.uniform3fv(A.u('col'), c); gl.uniform1f(A.u('met'), m); gl.uniform1f(A.u('ruv'), r); gl.uniform1f(A.u('tra'), t); gl.uniform1i(A.u('tipo'), tipo); gl.uniform1i(A.u('tubo'), tu); gl.drawElements(gl.TRIANGLES, ind.length, gl.UNSIGNED_SHORT, 0); };
  const ott = lin(OTTONE), cp = S.c.map((x, i) => mix(x, ott[i], S.mt[0])), lampada = spe => { comuni(A); gl.bindVertexArray(VL); gl.uniformMatrix4fv(A.u('V'), false, V); gl.uniform1f(A.u('spe'), spe); gl.uniform4f(A.u('arco'), h, ra, an, tu); gl.uniform1f(A.u('taglio'), mS * ba); if (ba > .01) pezzo(piatto, sca(Y, mB * ba * kb), T0, S.c, 0, .25, 0, 0); if (mS * ba > .001) pezzo(piatto, Y, T0, S.c, 0, .25, 0, 0, 1); if (mP > .001) { const O2 = sca(O1, mP * gr), B2 = som(E, D, bb * mP * gr); if (so > .01) pezzo(tubo(.045 * so, 0, 16), Y, E, S.c.map(v => v * .8), 0, .4, 0, 0); pezzo([S.pr, S.pn], O2, E, cp, S.mt[0], S.mt[1], vetro, 1); pezzo(tubo(.15, .12, -(bb - rb * .8)), O2, E, ott, 1, .3, 0, 0); pezzo(palla(rb), O2, B2, [1, 1, 1], 0, 1, 0, 2); } };
  gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(...bor, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); lampada(-1);
  gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); comuni(F); gl.bindVertexArray(VF); const G = app(Y, [-cx, 0, 0]);
  gl.uniform3fv(F.u('ax'), xx.map(x => x * tf * asp)); gl.uniform3fv(F.u('ay'), yy.map(x => x * tf)); gl.uniform3fv(F.u('az'), zz.map((x, i) => x - xx[i] * tf * asp * pos)); gl.uniform3fv(F.u('notte'), lin(not)); gl.uniform3fv(F.u('bordo'), bor); gl.uniform3fv(F.u('cavo'), S.c.map(x => x * .8)); gl.uniform3fv(F.u('C1'), C); gl.uniform3f(F.u('C2'), R * gr, kb, (B[1] * B[1] + .6) / 11.5); gl.uniform3f(F.u('gi'), G[0], G[2], gira); gl.uniform2f(F.u('lato'), tel ? 0 : 1, 0); gl.uniform1f(F.u('alto'), h); gl.uniform3f(F.u('mon'), min(1, mB) * ba, mS * ba, mP); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); lampada(1);
}
/* ---- movimento: ogni numero insegue la sua meta, poi tutto si ferma ---- */
function passo(dt) {
  let m = 0; if (nasce >= 0 && nasce < 2) { nasce += dt; m = 1; } for (const k in VEL) { const u = fermo ? 1 : 1 - exp(-dt * VEL[k]); for (let i = 0; i < S[k].length; i++) { const d = Z[k][i] - S[k][i]; m = max(m, abs(d)); S[k][i] = abs(d) < 1e-4 ? Z[k][i] : S[k][i] + d * u; } }
  if (!tr) { gz += vg * dt; vg *= exp(-dt * 3); } const d = gz - gira, e = az - alt; m = max(m, abs(d), abs(e), abs(vg) * .02); gira += d * (fermo ? 1 : 1 - exp(-dt * (tr ? 18 : 5))); alt += e * (fermo ? 1 : 1 - exp(-dt * 8)); return m > 1e-4;
}
let tr = null, gir = false; const avvia = () => { sporco = true; if (!gir && vis) { gir = true; ult = performance.now(); requestAnimationFrame(giro); } };
function giro(t) { const dt = min(.034, max(.001, (t - ult) / 1000)); ult = t; if (!vis || document.hidden) { gir = false; return; } const m = passo(dt); disegna(); cv.style.opacity = ''; if (m || tr) requestAnimationFrame(giro); else gir = false; }
/* ---- comandi ---- */
const euro = () => { const s = scelta(); const p = PROD[modello]; return round(p.eu + FORME[s.forma].p - FORME[p.pre[0]].p + MATERIALI[s.mat].p - MATERIALI[p.pre[1]].p + (s.a - p.a[3]) * p.a[5] + (s.b - p.b[3]) * p.b[5]); }, $p = form.querySelector('.prezzo'), $s = form.querySelector('.scelta'); let cp = 0;
function aggiorna() { const s = scelta(); Z = meta(); const P = PROD[modello]; form.elements['o-a'].value = s.a + P.a[4]; form.elements['o-b'].value = s.b + P.b[4]; $s.textContent = `${P.n}, ${s.forma}, ${MATERIALI[s.mat].n} ${s.col}`; const da = prezzo, a = euro(), t0 = performance.now(); cancelAnimationFrame(cp); if (fermo || da === a) { prezzo = a; $p.textContent = a + ' €'; } else (function c() { const u = min(1, (performance.now() - t0) / 380); prezzo = round(mix(da, a, 1 - (1 - u) ** 3)); $p.textContent = prezzo + ' €'; if (u < 1) cp = requestAnimationFrame(c); })(); avvia(); }
function luce(v) { if (v !== acceso && window.MK && MK.suona) MK.suona(v ? 'acceso' : 'spento'); acceso = v; sez.classList.toggle('accesa', v); tasto.textContent = v ? 'Spegni' : 'Accendi'; tasto.setAttribute('aria-pressed', v); aggiorna(); }
/* scegliere un modello rimette i comandi come li aveva lasciati quel modello. Il colore scelto da chi guarda resta suo */
let suo = '';
function scegli(m) { modello = m; const P = PROD[m], s = CONF[m], E = form.elements; for (const [c, o, v, n] of [['misura', P.a, s.a, 'n-a'], ['seconda', P.b, s.b, 'n-b']]) { const r = E[c]; r.min = o[1]; r.max = o[2]; r.value = v; form.querySelector('.' + n).textContent = o[0]; } E.forma.value = s.forma; E.materiale.value = s.mat; E.colore.value = s.col; E.modello.value = m; aggiorna(); }
const mia = () => { if (toccata) return; toccata = true; form.querySelector('[aria-live]').setAttribute('aria-live', 'polite'); };
addEventListener('input', e => { if (e.target.form !== form) return; mia(); if (e.target.name === 'colore') suo = e.target.value; if (e.target.name === 'modello') { if (suo) CONF[e.target.value].col = suo; scegli(e.target.value); } else { leggi(); aggiorna(); } if (e.target.type === 'radio') inVista(); }); tasto.addEventListener('click', () => { mia(); luce(!acceso); }); sez.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) mia(); });
/* sul telefono i comandi stanno dietro cinque linguette, sotto la lampada: ogni scelta si vede subito, senza scorrere */
const lin5 = [...form.querySelectorAll('[role=tab]')], pannelli = lin5.map(l => document.getElementById(l.getAttribute('aria-controls')));
const apri = (i, fuoco) => lin5.forEach((l, j) => { const si = i === j; l.setAttribute('aria-selected', si); l.tabIndex = si ? 0 : -1; pannelli[j].classList.toggle('su', si); if (si && fuoco) l.focus({preventScroll: true}); });
/* se la lampada è uscita dallo schermo, al primo tocco sui comandi torna in vista */
const inVista = () => { if (!stretto.matches) return; const c = cv.getBoundingClientRect(), f = pannelli[1].getBoundingClientRect().bottom + 12, dy = c.top < -c.height * .2 ? max(c.top, f - innerHeight) : f > innerHeight + 40 ? min(c.top, f - innerHeight) : 0; if (abs(dy) > 8) scrollBy({top: dy, behavior: fermo ? 'instant' : 'smooth'}); };
lin5.forEach((l, i) => { l.addEventListener('click', () => { mia(); apri(i); inVista(); }); l.addEventListener('keydown', e => { const n = lin5.length, k = {ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1}[e.key]; if (k === undefined) return; e.preventDefault(); mia(); apri(k, true); }); }); apri(1);
const gradi = () => { let g = round(gz * 180 / PI) % 360; if (g > 180) g -= 360; if (g < -180) g += 360; cv.setAttribute('aria-valuenow', g); cv.setAttribute('aria-valuetext', g + ' gradi'); };
scena.addEventListener('pointerdown', e => { if (e.button) return; mia(); tr = {x: e.clientX, y: e.clientY, t: performance.now(), m: 0}; vg = 0; scena.setPointerCapture(e.pointerId); scena.classList.add('gira'); avvia(); });
scena.addEventListener('pointermove', e => { if (!tr) return; const dx = e.clientX - tr.x, dy = e.clientY - tr.y, t = performance.now(), k = 4.2 / scena.clientWidth; tr.m += abs(dx) + abs(dy); gz += dx * k; vg = mix(vg, dx * k / max(.008, (t - tr.t) / 1000), .4); if (e.pointerType !== 'touch') az = min(.62, max(-.03, az + dy * .0022)); tr.x = e.clientX; tr.y = e.clientY; tr.t = t; });
const molla = e => { if (!tr) return; if (performance.now() - tr.t > 90) vg = 0; vg = max(-9, min(9, vg)); const tocco = tr.m < 6; tr = null; scena.classList.remove('gira'); gradi(); if (tocco && e.type === 'pointerup') luce(!acceso); avvia(); }; scena.addEventListener('pointerup', molla); scena.addEventListener('pointercancel', molla);
cv.addEventListener('keydown', e => { const k = {ArrowLeft: -.26, ArrowRight: .26, ArrowDown: -.26, ArrowUp: .26}[e.key]; if (k) { e.preventDefault(); mia(); gz += k; gradi(); avvia(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mia(); luce(!acceso); } });
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); sez.classList.add('senza'); });
const sch = form.querySelector('.scheda'); let rit = 0; sch.addEventListener('click', async () => { const s = scelta(), P = PROD[modello], t = `Fioca ${$s.textContent}. ${P.a[0]} ${s.a}${P.a[4]}, ${P.b[0].toLowerCase()} ${s.b}${P.b[4]}. Prezzo ${euro()} €.`; let ok = true; try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); sch.focus(); } sch.textContent = ok ? 'Scheda copiata' : 'Copia non riuscita'; clearTimeout(rit); rit = setTimeout(() => { sch.textContent = 'Copia la scheda'; }, 1800); });
/* le icone delle forme nascono dagli stessi profili */
form.querySelectorAll('.f-forma label').forEach(l => { const f = FORME[l.querySelector('input').value], p = []; for (let i = 0; i <= 20; i++) p.push(f.f(i / 20)); const k = 10, y0 = 17 - (f.L + .1) * k / 2, s = p.map(([r, y]) => [24 + r * k, y0 + y * k]); l.querySelector('path').setAttribute('d', 'M' + [...s, ...s.map(([x, y]) => [48 - x, y]).reverse()].map(v => v.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z'); });
new IntersectionObserver(e => { vis = e.at(-1).isIntersecting; if (vis) avvia(); }, {rootMargin: '80px'}).observe(sez); document.addEventListener('visibilitychange', avvia); new ResizeObserver(avvia).observe(sez);
/* alla prima visita si monta, si accende e mostra la collezione una volta. Il primo tocco ferma tutto */
const GIRO = ['alta', 'goccia', 'fungo', 'curva'], fra = (ms, f) => setTimeout(() => { if (!toccata) f(); }, ms), colle = i => { if (i >= GIRO.length) return; if (!vis || document.hidden) return fra(900, () => colle(i)); luce(false); scegli(GIRO[i]); fra(1250, () => luce(true)); fra(4600, () => colle(i + 1)); };
new IntersectionObserver((e, o) => { const x = e.at(-1); if (!x.isIntersecting || x.intersectionRect.height < min(x.boundingClientRect.height * .45, innerHeight * .5)) return; o.disconnect(); if (!fermo) { nasce = 0; avvia(); fra(2300, () => { luce(true); fra(2900, () => colle(0)); }); } }, {threshold: [0, .1, .2, .3, .45, .6]}).observe(scena);
scegli('curva'); gradi();
})();
