/* MAICOL: sei lettere, sei giocattoli. Tutto disegnato a mano su canvas, senza librerie. */
(() => {
'use strict';
const C = {n:'#1c293c', w:'#f4f1ea', g:'#fdc800', r:'#ff4a26', p:'#ffb4d2', v:'#0b7a55', s:'#9ccbff'};
const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const {sin, cos, PI, min, max, abs, hypot, random, floor, round} = Math;
const T = PI * 2, clamp = (v, a, b) => min(b, max(a, v)), mix = (a, b, u) => a + (b - a) * u;
const M = {x: -9999, y: -9999, vx: 0, vy: 0, vivo: false};
addEventListener('pointermove', e => { if (M.vivo) { M.vx += e.clientX - M.x; M.vy += e.clientY - M.y; } M.x = e.clientX; M.y = e.clientY; M.vivo = true; }, {passive: true});
document.addEventListener('pointerleave', () => { M.vivo = false; M.x = M.y = -9999; });

/* riquadro della lettera dentro la tessera */
const box = t => { const w = t.w * .78, h = min(t.h * .66, w * 3.1); return {x: (t.w - w) / 2 - (t.k === 'm' ? w * .035 : 0), y: (t.h - h) / 2 - t.h * .012, w, h, s: w * .27}; };
const molla = (o, k, a, d, v, dt) => { o[v] += ((d - o[k]) * a[0] - o[v] * a[1]) * dt; o[k] += o[v] * dt; };

const L = {};

/* M: una corda elastica */
L.m = {
  crea(t) {
    const P = [[0,1],[0,0],[.5,.6],[1,0],[1,1]], n = 5; t.N = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) t.N.push({u: mix(P[i][0], P[i+1][0], j/n), v: mix(P[i][1], P[i+1][1], j/n), dx: 0, dy: 0, vx: 0, vy: 0});
    t.N.push({u: 1, v: 1, dx: 0, dy: 0, vx: 0, vy: 0});
  },
  tocca(t) { t.N.forEach((p, i) => { p.vx += (random() - .5) * t.w * 14; p.vy += sin(i * 1.7) * t.w * 9; }); },
  muovi(t, dt) {
    const b = box(t), N = t.N, r = t.w * .42;
    for (let i = 0; i < N.length; i++) {
      const p = N[i], x = b.x + b.s/2 + p.u * (b.w - b.s) + p.dx, y = b.y + b.s/2 + p.v * (b.h - b.s) + p.dy;
      const d = hypot(x - t.px, y - t.py);
      if (d < r) { const f = (1 - d / r) * 210; p.vx += t.mvx * f * dt * 8; p.vy += t.mvy * f * dt * 8; }
      const a = N[i-1], c = N[i+1]; let fx = -p.dx * 95, fy = -p.dy * 95;
      if (a) { fx += (a.dx - p.dx) * 420; fy += (a.dy - p.dy) * 420; } if (c) { fx += (c.dx - p.dx) * 420; fy += (c.dy - p.dy) * 420; }
      p.ax = fx - p.vx * 5.2; p.ay = fy - p.vy * 5.2;
    }
    for (const p of N) { p.vx += p.ax * dt; p.vy += p.ay * dt; p.dx = clamp(p.dx + p.vx * dt, -t.w * .4, t.w * .4); p.dy = clamp(p.dy + p.vy * dt, -t.w * .4, t.w * .4); }
  },
  disegna(t, g) {
    const b = box(t), p = t.N.map((q, i) => [b.x + b.s/2 + q.u * (b.w - b.s) + q.dx + sin(t.t * 2.3 + q.v * 4) * b.w * .022, b.y + b.s/2 + q.v * (b.h - b.s) + q.dy + sin(t.t * 2.9 + i * .55) * b.w * .02]);
    const linea = () => { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) { const spigolo = i % 5 === 0; if (spigolo) g.lineTo(...p[i]); else g.quadraticCurveTo(...p[i], (p[i][0] + p[i+1][0]) / 2, (p[i][1] + p[i+1][1]) / 2); } g.lineTo(...p[p.length-1]); };
    g.lineCap = g.lineJoin = 'round';
    for (let k = 5; k >= 0; k--) { g.save(); g.translate(k * b.s * .075, k * b.s * .075); linea(); g.lineWidth = b.s; g.strokeStyle = k ? (k % 2 ? C.r : C.w) : C.n; g.stroke(); g.restore(); }
  }
};

/* A: un manifesto diverso ogni due secondi */
const trama = [
  (g, w, h, u, t, a, b) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; const s = u * .34; g.save(); g.translate(w/2, h/2); g.rotate(-.62); const q = hypot(w, h); for (let x = -q - s*2 + (t * s * 1.5) % (s*2); x < q; x += s*2) g.fillRect(x, -q, s, q*2); g.restore(); },
  (g, w, h, u, t, a, b) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; const s = u * .27; g.beginPath(); for (let j = 0; j * s < h + s; j++) for (let i = 0; i * s < w + s; i++) { const x = (i + (j % 2) / 2) * s, y = j * s, r = s * (.3 + .25 * sin(t * 4 - y / u * 1.5 + x / u)); g.moveTo(x + r, y); g.arc(x, y, r, 0, T); } g.fill(); },
  (g, w, h, u, t, a, b) => { g.fillStyle = a; g.fillRect(0, 0, w, h); const s = u * .3, n = floor(hypot(w, h) / s) + 2, f = (t * 1.3) % 2; for (let i = n; i >= 0; i--) { g.beginPath(); g.arc(w * .5, h * .34, max(0, (i + f - 1) * s), 0, T); g.fillStyle = i % 2 ? a : b; g.fill(); } },
  (g, w, h, u, t, a, b) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; const s = u * .62; for (let j = 0; (j-1) * s < h; j++) for (let i = 0; (i-1) * s < w; i++) { const giro = floor(t * 1.6 + (i + j) * .22), q = clamp(((t * 1.6 + (i + j) * .22) % 1) * 2.2, 0, 1), e = 1 - (1 - q) ** 4; g.save(); g.translate((i + .5) * s, (j + .5) * s); g.rotate((giro + e + (i * 7 + j * 3) % 4) * PI / 2); g.beginPath(); g.moveTo(-s/2, -s/2); g.arc(-s/2, -s/2, s, 0, PI/2); g.fill(); g.restore(); } },
  (g, w, h, u, t, a, b) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.strokeStyle = b; g.lineWidth = u * .16; for (let y = -u; y < h + u; y += u * .36) { g.beginPath(); for (let x = -10; x <= w + 10; x += 8) g.lineTo(x, y + sin(x / u * 3.4 + t * 4) * u * .2); g.stroke(); } }
];
const tinte = [[C.r, C.p, C.n, C.g], [C.s, C.w, C.r, C.n], [C.g, C.r, C.n, C.w], [C.p, C.w, C.v, C.n], [C.n, C.v, C.w, C.g]];
L.a = {
  crea(t) { t.i = 0; t.da = 0; t.pop = {k: 1, v: 0}; },
  tocca(t) { t.i++; t.da = 0; t.pop.k = .72; t.pop.v = 3; },
  muovi(t, dt) { t.da += dt; if (t.da > 2) L.a.tocca(t); molla(t.pop, 'k', [320, 15], 1, 'v', dt); },
  disegna(t, g) {
    const b = box(t), f = trama[t.i % trama.length], c = tinte[t.i % tinte.length], u = b.w;
    f(g, t.w, t.h, u * .9, t.t * .45, c[0], c[1]);
    g.save(); g.translate(t.w/2, t.h/2); g.scale(t.pop.k, t.pop.k); g.translate(-t.w/2, -t.h/2);
    const X = v => b.x + v * b.w, Y = v => b.y + v * b.h; g.beginPath();
    [[0,1],[.27,0],[.73,0],[1,1],[.69,1],[.645,.8],[.355,.8],[.31,1]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g.closePath();
    [[.41,.6],[.59,.6],[.5,.2]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g.closePath();
    g.clip('evenodd'); f(g, t.w, t.h, u * .9, -t.t * .45 + 9, c[2], c[3]); g.restore();
  }
};

/* I: il puntino non sta fermo */
L.i = {
  crea(t) { t.b = {y: -1.2, v: 0, x: 0, vx: 0, r: 0, vr: 0}; t.g = {k: 0, v: 0}; t.onde = []; },
  tocca(t) { t.b.v = -4.6; t.b.vx += (random() - .5) * 3; t.b.vr += 12; },
  muovi(t, dt) {
    const b = t.b, q = box(t), bx = t.w/2 + b.x * q.w, by = q.y + q.h * .3 - q.s * .75 + b.y * q.w, d = hypot(bx - t.px, by - t.py);
    if (d < q.s * 1.1) { b.vx += t.mvx / q.w * .5; b.v += min(0, t.mvy / q.w * .6); }
    b.v += 7.4 * dt; b.y += b.v * dt; b.vx += (-b.x * 26 - b.vx * 1.6) * dt; b.x += b.vx * dt; b.vr += (-b.vr * .7 + b.vx * 2) * dt; b.r += b.vr * dt;
    const lim = t.w / q.w / 2 - .17; if (abs(b.x) > lim) { b.x = clamp(b.x, -lim, lim); b.vx *= -.8; }
    if (b.y > t.g.k && b.v > 0) { t.g.v += b.v * 1.5; b.y = t.g.k; b.v = -max(2.5, b.v * .86); if (t.onde.length < 4) t.onde.push(0); }
    molla(t.g, 'k', [520, 13], 0, 'v', dt); t.onde = t.onde.map(o => o + dt * 1.7).filter(o => o < 1);
  },
  disegna(t, g) {
    const q = box(t), larg = q.s * 1.45, top = q.y + q.h * .3 + t.g.k * q.w, sq = 1 + t.g.k * 1.6, cx = t.w/2, R = q.s * .75;
    t.onde.forEach(o => { g.beginPath(); g.ellipse(cx, q.y + q.h * .3, larg * (.5 + o * 2.4), larg * (.2 + o * 1.1), 0, 0, T); g.strokeStyle = C.r; g.lineWidth = q.s * .16 * (1 - o); g.stroke(); });
    g.fillStyle = C.n; g.beginPath(); const w2 = larg * sq / 2, bot = q.y + q.h; g.moveTo(cx - w2, top); g.lineTo(cx + w2, top); g.quadraticCurveTo(cx + larg/2 * (2 - sq), (top + bot)/2, cx + larg/2, bot); g.lineTo(cx - larg/2, bot); g.quadraticCurveTo(cx - larg/2 * (2 - sq), (top + bot)/2, cx - w2, top); g.fill();
    const st = clamp(1 + abs(t.b.v) * .05 - t.g.k * 2.2, .7, 1.3);
    g.save(); g.translate(cx + t.b.x * q.w, top - R - t.g.k * q.w + t.b.y * q.w); g.scale(1 / st, st); g.rotate(t.b.r);
    g.beginPath(); g.arc(0, 0, R, 0, T); g.fillStyle = C.r; g.fill(); g.beginPath(); g.arc(0, 0, R, 0, PI); g.fillStyle = C.g; g.fill(); g.restore();
  }
};

/* C: fatta di codice vero, quello di questa pagina */
const COD = "<main>{const maicol=()=>torino;}</main>@media(grid){flex:1}SELECT*FROM idee;<?php echo'ciao'?>".split('');
L.c = {
  crea(t) {
    t.P = []; const co = 15, ri = round(co * 2.45 / 1.25); let k = 0;
    for (let j = 0; j < ri; j++) for (let i = 0; i < co; i++) {
      const u = (i + .5) / co, v = (j + .5) / ri, e = (x, y, a) => abs(x / a[0]) ** 3.2 + abs(y / a[1]) ** 3.2;
      const X = u * 2 - 1, Y = v * 2 - 1;
      if (e(X, Y, [1, 1]) <= 1 && e(X, Y, [.36, .68]) > 1 && !(X > 0 && abs(Y) < .36)) t.P.push({u, v, c: COD[k++ % COD.length], x: 0, y: 0, vx: 0, vy: 0, g: random() < .16, f: random() * 9});
    } t.co = co; t.ri = ri;
  },
  tocca(t) { t.P.forEach(p => { const a = random() * T, f = t.w * (2 + random() * 6); p.vx += cos(a) * f; p.vy += sin(a) * f; }); },
  muovi(t, dt) {
    const b = box(t), R = t.w * .3;
    for (const p of t.P) {
      const x = b.x + p.u * b.w + p.x, y = b.y + p.v * b.h + p.y, dx = x - t.px, dy = y - t.py, d = hypot(dx, dy) || 1;
      if (d < R) { const f = (1 - d / R) * t.w * 42 * dt; p.vx += dx / d * f; p.vy += dy / d * f; }
      p.vx += (-p.x * 70 - p.vx * 7) * dt; p.vy += (-p.y * 70 - p.vy * 7) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.f -= dt; if (p.f < 0) { p.f = 2 + random() * 8; p.c = COD[floor(random() * COD.length)]; p.l = 1; } if (p.l > 0) p.l -= dt * 2;
    }
  },
  disegna(t, g) {
    const b = box(t), s = min(b.w / t.co * 1.62, b.h / t.ri * 1.16); g.font = `900 ${s}px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const onda = (t.t * .55) % 1.6 - .3;
    for (const p of t.P) { const q = max(0, 1 - abs(p.v - onda) * 9); g.fillStyle = p.l > 0 || q > .35 ? C.g : p.g ? C.s : C.w; g.fillText(p.c, b.x + p.u * b.w + p.x + q * b.w * .035, b.y + p.v * b.h + p.y); }
  }
};

/* O: ti tiene d'occhio */
L.o = {
  crea(t) { t.e = {x: 0, y: 0, vx: 0, vy: 0}; t.ch = {k: 0, v: 0}; t.pross = 2.4; t.chiuso = 0; t.iri = 0; t.sg = [0, 0]; t.cs = 0; },
  tocca(t) { t.chiuso = .16; t.iri++; },
  muovi(t, dt) {
    t.pross -= dt; if (t.pross < 0) { t.chiuso = .1; t.pross = 2 + random() * 3.5; }
    t.chiuso -= dt; molla(t.ch, 'k', [900, 44], t.chiuso > 0 ? 1 : 0, 'v', dt);
    t.cs -= dt; if (t.cs < 0) { t.sg = [random() * 2 - 1, random() * 2 - 1]; t.cs = .7 + random() * 1.4; }
    let tx = t.sg[0], ty = t.sg[1]; if (M.vivo) { const r = t.el.getBoundingClientRect(), dx = M.x - r.left - t.w/2, dy = M.y - r.top - t.h/2, d = hypot(dx, dy) || 1, f = min(1, d / (t.w * .6)); tx = dx / d * f; ty = dy / d * f; }
    molla(t.e, 'x', [160, 18], tx, 'vx', dt); molla(t.e, 'y', [160, 18], ty, 'vy', dt);
  },
  disegna(t, g) {
    const b = box(t), cx = t.w/2, cy = b.y + b.h/2, rx = b.w/2, ry = b.h/2, ix = rx - b.s * .58, iy = ry - b.s * .8;
    g.save(); g.translate(cx, cy); g.strokeStyle = C.n; g.lineCap = 'round'; g.lineWidth = b.w * .05;
    for (let i = -3; i <= 3; i++) { const a = -PI/2 + i * .2 + sin(t.t * 2 + i) * .015, c = cos(a), s = sin(a); g.beginPath(); g.moveTo(c * rx * 1.02, s * ry * 1.02); g.lineTo(c * rx * 1.02 + c * b.w * .12, s * ry * 1.02 - b.w * (.15 + .02 * sin(t.t * 3 + i)) * (1 - t.ch.k * .7)); g.stroke(); }
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, T); g.fillStyle = C.n; g.fill();
    g.beginPath(); g.ellipse(0, 0, ix, iy, 0, 0, T); g.fillStyle = C.w; g.fill(); g.clip();
    const col = [[C.r, C.g], [C.v, C.s], [C.g, C.r], [C.s, C.w]][t.iri % 4], rx2 = ix * .93, ry2 = iy * .6, X = t.e.x * ix * .3, Y = t.e.y * iy * .36;
    const dist = M.vivo ? clamp(hypot(t.px - t.w/2, t.py - t.h/2) / (t.w * 2.2), 0, 1) : .5 + .5 * sin(t.t * .8), pup = mix(.72, .2, dist);
    g.save(); g.translate(X, Y); g.beginPath(); g.ellipse(0, 0, rx2, ry2, 0, 0, T); g.fillStyle = C.n; g.fill();
    for (let i = 0; i < 28; i++) { const a0 = i / 28 * T + t.t * .18, a1 = a0 + T / 28 * 1.04; g.beginPath(); g.moveTo(0, 0); g.ellipse(0, 0, rx2 * .9, ry2 * .94, 0, a0, a1); g.closePath(); g.fillStyle = col[i % 2]; g.fill(); }
    g.beginPath(); g.ellipse(0, 0, rx2 * (pup + .1), ry2 * .78, 0, 0, T); g.fillStyle = col[1]; g.fill();
    g.beginPath(); g.moveTo(0, -ry2 * .72); g.quadraticCurveTo(rx2 * pup * 1.5, 0, 0, ry2 * .72); g.quadraticCurveTo(-rx2 * pup * 1.5, 0, 0, -ry2 * .72); g.fillStyle = C.n; g.fill();
    g.beginPath(); g.ellipse(-rx2 * .3, -ry2 * .42, rx2 * .17, ry2 * .13, .3, 0, T); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(rx2 * .26, ry2 * .34, rx2 * .08, 0, T); g.fill(); g.restore();
    const k = clamp(t.ch.k, 0, 1) * 1.02; g.fillStyle = C.r; const ar = iy * .16 * (1 - k); g.beginPath(); g.moveTo(-rx, -iy - 4); g.lineTo(rx, -iy - 4); g.lineTo(rx, -iy + iy * k); g.quadraticCurveTo(0, -iy + iy * k + ar, -rx, -iy + iy * k); g.fill(); g.beginPath(); g.moveTo(-rx, iy + 4); g.lineTo(rx, iy + 4); g.lineTo(rx, iy - iy * k); g.quadraticCurveTo(0, iy - iy * k - ar, -rx, iy - iy * k); g.fill(); if (k > .9) { g.strokeStyle = C.n; g.lineWidth = b.w * .04; g.beginPath(); g.moveTo(-rx, 0); g.lineTo(rx, 0); g.stroke(); } g.restore();
  }
};

/* L: i blocchi di una pagina si rimontano in una lettera */
const FL = [[0,0,.34,.13],[0,.145,.34,.11],[0,.27,.34,.2],[0,.485,.34,.13],[0,.63,.34,.175],[0,.82,.34,.18],[.365,.82,.2,.18],[.59,.82,.18,.18],[.795,.82,.205,.18]];
const FP = [[0,0,1,.07],[0,.095,1,.3],[0,.42,.62,.05],[0,.49,.9,.03],[0,.54,.34,.06],[0,.64,.47,.17],[.53,.64,.47,.17],[0,.835,.47,.165],[.53,.835,.47,.165]];
const FQ = [[0,0,.22,.07],[.28,0,.72,.46],[0,.095,.22,.365],[0,.49,1,.05],[0,.57,.3,.2],[.35,.57,.3,.2],[.7,.57,.3,.2],[0,.8,.62,.2],[.67,.8,.33,.2]];
const CL = [C.g, C.p, C.w, C.r, C.s, C.g, C.w, C.p, C.r];
L.l = {
  crea(t) { t.B = FL.map(f => f.map(k => ({k, v: 0}))); t.f = 0; t.da = 0; },
  tocca(t) { t.f = (t.f + 1) % 4; t.da = 0; },
  muovi(t, dt) {
    t.da += dt; if (t.da > (t.f % 2 ? 1.5 : 2.3)) L.l.tocca(t);
    const F = [FL, FP, FL, FQ][t.f]; t.B.forEach((r, i) => { if (t.da > i * .035) r.forEach((o, j) => molla(o, 'k', [230, 19], F[i][j], 'v', dt)); });
  },
  disegna(t, g) {
    const b = box(t), R = b.w * .035;
    t.B.forEach((r, i) => { const x = b.x + r[0].k * b.w, y = b.y + r[1].k * b.h, w = max(2, r[2].k * b.w), h = max(2, r[3].k * b.h); g.fillStyle = CL[i]; g.beginPath(); g.roundRect(x, y, w, h, min(R, w/2, h/2)); g.fill();
      if (i === 1 || i === 2) { const a = clamp(h / b.h * 5 - .75, 0, 1); if (a > 0 && w > b.w * .5) { g.save(); g.clip(); g.globalAlpha = a; g.fillStyle = C.v; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * .36, y + h * .35); g.lineTo(x + w * .72, y + h); g.fill(); g.beginPath(); g.arc(x + w * .76, y + h * .34, min(w, h) * .15, 0, T); g.fill(); g.restore(); } } });
  }
};

/* Altri giocattoli: ogni lettera ne ha tre */
const strM = (g, b, s) => { const x0 = b.x + s/2, x1 = b.x + b.w - s/2; g.beginPath(); g.moveTo(x0, b.y + b.h); g.lineTo(x0, b.y + s * .7); g.lineTo(t05(x0, x1), b.y + b.h * .62); g.lineTo(x1, b.y + s * .7); g.lineTo(x1, b.y + b.h); }, t05 = (a, b) => (a + b) / 2;
const vuoto = {crea() {}, tocca() {}, muovi() {}};
const M2 = {...vuoto, bg: C.p, crea(t) { t.am = {k: .05, v: 0}; }, tocca(t) { t.am.v = 1.6; },
  muovi(t, dt) { const vicino = t.px > 0 && t.px < t.w && t.py > 0 && t.py < t.h; molla(t.am, 'k', [40, 7], vicino ? .2 : .07, 'v', dt); },
  disegna(t, g) { const b = box(t), n = 13, q = b.h / n; g.lineJoin = 'miter'; g.miterLimit = 3; g.lineCap = 'butt'; for (let i = 0; i < n; i++) { g.save(); g.beginPath(); g.rect(-t.w, b.y + i * q, t.w * 3, q + .6); g.clip(); g.translate(sin(t.t * 2.6 + i * .62) * t.am.k * b.w, 0); strM(g, b, b.s); g.lineWidth = b.s; g.strokeStyle = i % 2 ? C.r : C.n; g.stroke(); g.restore(); } }};
/* M in rilievo: righe parallele che si alzano dove passa la lettera */
const M3 = {...vuoto, bg: C.n, crea(t) { t.on = {k: 0, v: 0}; t.ma = null; }, tocca(t) { t.on.k = 0; t.on.v = 0; }, muovi(t, dt) { molla(t.on, 'k', [46, 8], 1, 'v', dt); },
  maschera(t) { const b = box(t), w = 64, k = w / t.w, h = Math.ceil(t.h * k), c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', {willReadFrequently: true}); q.scale(k, k); q.lineJoin = 'miter'; q.miterLimit = 3; strM(q, b, b.s); q.lineWidth = b.s * .94; q.stroke(); const d = q.getImageData(0, 0, w, h).data; let a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; for (let p = 0; p < 2; p++) { const o = new Float32Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0, n = 0; for (let u = -1; u <= 1; u++) for (let z = -1; z <= 1; z++) { const X = x + z, Y = y + u; if (X >= 0 && Y >= 0 && X < w && Y < h) { v += a[Y * w + X]; n++; } } o[y * w + x] = v / n; } a = o; } t.ma = {a, w, h, k, tw: t.w, th: t.h}; },
  disegna(t, g) { if (!t.ma || t.ma.tw !== t.w || t.ma.th !== t.h) M3.maschera(t); const {a, w, h, k} = t.ma, p = max(7, t.h / 74), al = p * 2.5 * t.on.k, nx = 54; g.lineJoin = 'round'; g.lineWidth = max(1.6, p * .3);
    const m = (x, y) => { const X = clamp(x * k - .5, 0, w - 1.01), Y = clamp(y * k - .5, 0, h - 1.01), i = floor(X), j = floor(Y), u = X - i, v = Y - j; return mix(mix(a[j * w + i], a[j * w + i + 1], u), mix(a[(j + 1) * w + i], a[(j + 1) * w + i + 1], u), v); };
    for (let y = p; y < t.h + al + p; y += p) { g.beginPath(); for (let i = 0; i <= nx; i++) { const x = i / nx * t.w, q = m(x, y), d = hypot(x - t.px, y - t.py), on = sin(t.t * 1.7 - y * .018 + x * .012); g[i ? 'lineTo' : 'moveTo'](x, y - q * al * (1 + .32 * on) - Math.exp(-d * d / (t.w * t.w * .05)) * p * 1.6); } g.lineTo(t.w + 4, y + p * 4); g.lineTo(-4, y + p * 4); g.closePath(); g.fillStyle = C.n; g.fill(); g.lineWidth = max(1.4, p * .2); g.strokeStyle = C.s; g.stroke();
      g.beginPath(); let giu = false; for (let i = 0; i <= nx * 2; i++) { const x = i / nx / 2 * t.w, q = m(x, y); if (q < .45) { giu = false; continue; } const d = hypot(x - t.px, y - t.py), Y = y - q * al * (1 + .32 * sin(t.t * 1.7 - y * .018 + x * .012)) - Math.exp(-d * d / (t.w * t.w * .05)) * p * 1.6; g[giu ? 'lineTo' : 'moveTo'](x, Y); giu = true; } g.lineWidth = p * .62; g.strokeStyle = C.g; g.lineCap = 'butt'; g.stroke(); } }};
const I2 = {...vuoto, bg: C.s, crea(t) { t.sp = {k: 1, v: 0}; t.an = 0; }, tocca(t) { t.sp.k = 7; }, muovi(t, dt) { molla(t.sp, 'k', [4, 4], 1 + (t.mvx ? 3 : 0), 'v', dt); t.an += t.sp.k * dt * 1.5; },
  disegna(t, g) { const b = box(t), n = 12, q = b.h / n, c = [C.r, C.w, C.g, C.n]; for (let i = n - 1; i >= 0; i--) { if (i === 2) continue; const a = t.an + i * .34, co = cos(a), larg = b.s * 2.1, w = max(b.s * .5, abs(co) * larg), x = t.w/2, y = b.y + i * q; g.fillStyle = C.n; g.beginPath(); g.ellipse(x, y + q * .92, w/2, q * .2, 0, 0, T); g.fill(); g.fillStyle = c[(i + (co > 0 ? 0 : 2)) % 4]; g.fillRect(x - w/2, y + q * .12, w, q * .78); g.fillStyle = co > 0 ? 'rgba(255,255,255,.28)' : 'rgba(28,41,60,.16)'; g.fillRect(x - w/2, y + q * .12, w * (.5 + .5 * sin(a)) , q * .78); } }};
const I3 = {...vuoto, bg: C.g, crea(t) { t.li = {k: .1, v: 0}; t.bo = []; }, tocca(t) { t.li.v = 3; },
  muovi(t, dt) { const b = box(t), dentro = t.px > 0 && t.px < t.w && t.py > 0 && t.py < t.h; const meta = dentro ? clamp(1 - (t.py - b.y - b.h * .3) / (b.h * .7), .04, 1) : .5 + .47 * sin(t.t * .9); molla(t.li, 'k', [60, 8], meta, 'v', dt); if (random() < dt * 5) t.bo.push({x: random(), y: 0, r: .03 + random() * .06}); t.bo.forEach(o => { o.y += dt * .45; }); t.bo = t.bo.filter(o => o.y < t.li.k - .03); },
  disegna(t, g) { const b = box(t), w = b.s * 1.7, x = t.w/2 - w/2, top = b.y + b.h * .3, h = b.h * .7, l = clamp(t.li.k, 0, 1.05), y = top + h * (1 - l), R = w * .22; g.beginPath(); g.roundRect(x, top, w, h, R); g.fillStyle = C.w; g.fill(); g.save(); g.clip(); g.beginPath(); g.moveTo(x, top + h); for (let i = 0; i <= 20; i++) g.lineTo(x + w * i / 20, y + sin(t.t * 5 + i * .5) * w * .05 + t.li.v * (i / 20 - .5) * w * .1); g.lineTo(x + w, top + h); g.fillStyle = C.r; g.fill(); g.fillStyle = C.p; t.bo.forEach(o => { g.beginPath(); g.arc(x + w * (.1 + o.x * .8), top + h * (1 - o.y), w * o.r, 0, T); g.fill(); }); g.restore(); g.beginPath(); g.roundRect(x, top, w, h, R); g.lineWidth = w * .12; g.strokeStyle = C.n; g.stroke();
    const p = round(clamp(l, 0, 1) * 100), r = w * .5 * (1 + (p > 98 ? .12 * sin(t.t * 30) : 0)); g.beginPath(); g.arc(t.w/2, b.y + w * .5, r, 0, T); g.fillStyle = C.n; g.fill(); g.fillStyle = C.g; g.font = `900 ${w * .42}px Archivo,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p, t.w/2, b.y + w * .53); }};
/* C: corona di raggi che respira */
const C2 = {...vuoto, bg: '#4b3bd6', crea(t) { t.sp = {k: 1, v: 0}; }, tocca(t) { t.sp.k = 0; t.sp.v = 0; }, muovi(t, dt) { molla(t.sp, 'k', [38, 7], 1, 'v', dt); },
  disegna(t, g) { const b = box(t), cx = t.w/2, cy = b.y + b.h/2, rx = b.w/2, ry = b.h/2, n = 46, ap = .66; g.lineCap = 'round'; g.lineWidth = max(2, b.h * Math.PI / n * .30); for (let i = 0; i < n; i++) { const a = ap + (T - ap * 2) * i / (n - 1), q = .5 + .5 * sin(t.t * 2.2 - i * .36), l = (.2 + .34 * q) * clamp(t.sp.k * 1.6 - i / n * .6, 0, 1.2), co = cos(a), se = sin(a); g.beginPath(); g.moveTo(cx + co * rx * .97, cy + se * ry * .985); g.lineTo(cx + co * rx * (.97 - l), cy + se * ry * (.985 - l * .62)); g.strokeStyle = q > .72 ? C.w : q > .36 ? C.g : C.p; g.stroke(); } }};
const C3 = {...vuoto, bg: C.r, crea(t) { t.gi = {k: 0, v: 0}; }, tocca(t) { t.gi.v = 22; }, muovi(t, dt) { molla(t.gi, 'k', [26, 2.4], 0, 'v', dt); },
  disegna(t, g) { const b = box(t), n = 5, q = b.w / 2 / (n + .7), c = [C.n, C.w, C.g, C.p, C.n]; g.lineCap = 'butt'; for (let i = 0; i < n; i++) { const a = sin(t.t * 1.7 - i * .55) * .34 + t.gi.k * (1 - i * .14), ap = .62 + .1 * sin(t.t * 2 + i); g.beginPath(); g.ellipse(t.w/2, b.y + b.h/2, b.w/2 - q * (i + .5), b.h/2 - q * (i + .5) * 1.25, 0, ap + a, T - ap + a); g.lineWidth = q * .98; g.strokeStyle = c[i]; g.stroke(); } }};
const O2 = {...vuoto, bg: C.s, crea(t) { t.zu = [...Array(46)].map((_, i) => ({a: i / 46 * T + random() * .1, d: .24 + random() * .52, r: random() * T, c: [C.w, C.g, C.n, C.s, C.r][i % 5]})); t.gi = {k: 0, v: 0}; t.ru = 0; }, tocca(t) { t.gi.v = 26; }, muovi(t, dt) { t.gi.v *= 1 - 2 * dt; t.ru += (.35 + t.gi.v + (t.mvx || 0) * .05) * dt; },
  disegna(t, g) { const b = box(t), cx = t.w/2, cy = b.y + b.h/2, rx = b.w/2, ry = b.h/2, ix = rx * .34, iy = ry * .46; const foro = () => g.ellipse(cx, cy, ix, iy, 0, 0, T, true); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, T); foro(); g.fillStyle = '#c9772e'; g.fill(); g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * T, o = 1 - .075 + .045 * sin(a * 9 + t.ru * 2) + .02 * sin(a * 5 - t.t); g[i ? 'lineTo' : 'moveTo'](cx + cos(a) * rx * o, cy + sin(a) * ry * (o + .015)); } g.closePath(); g.ellipse(cx, cy, ix * 1.14, iy * 1.08, 0, 0, T, true); g.fillStyle = '#ff6fae'; g.fill();
    t.zu.forEach(z => { const a = z.a + t.ru, x = cx + cos(a) * mix(ix * 1.25, rx * .9, z.d), y = cy + sin(a) * mix(iy * 1.12, ry * .92, z.d); g.save(); g.translate(x, y); g.rotate(z.r + t.ru); g.fillStyle = z.c; g.beginPath(); g.roundRect(-b.w * .045, -b.w * .015, b.w * .09, b.w * .03, b.w * .015); g.fill(); g.restore(); }); g.beginPath(); g.ellipse(cx, cy, rx * .8, ry * .86, 0, PI * 1.08, PI * 1.36); g.lineWidth = b.w * .045; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }};
const O3 = {...vuoto, bg: C.g, crea(t) { t.ce = {x: 0, y: 0, vx: 0, vy: 0}; }, muovi(t, dt) { const dentro = M.vivo && t.px > -t.w && t.px < t.w * 2; molla(t.ce, 'x', [40, 9], dentro ? clamp(t.px / t.w * 2 - 1, -1, 1) : sin(t.t * 1.1), 'vx', dt); molla(t.ce, 'y', [40, 9], dentro ? clamp(t.py / t.h * 2 - 1, -1, 1) : cos(t.t * .8), 'vy', dt); },
  disegna(t, g) { const b = box(t), cx = t.w/2, cy = b.y + b.h/2, n = 11, f = (t.t * 1.1) % 2, c = [C.n, C.r]; for (let i = 0; i <= n; i++) { const u = clamp((i + f - 1) / n, 0, 1), k = 1 - u, sp = u * u * .42; g.beginPath(); g.ellipse(cx + t.ce.x * b.w * sp * .62, cy + t.ce.y * b.h * sp * .7, b.w/2 * k ** .9, b.h/2 * k ** .9, 0, 0, T); g.fillStyle = i === 0 ? C.n : c[i % 2]; if (k > 0) g.fill(); } g.beginPath(); g.ellipse(cx + t.ce.x * b.w * .22, cy + t.ce.y * b.h * .25, b.w * .085, b.h * .085, 0, 0, T); g.fillStyle = C.g; g.fill(); }};
/* L: piastrelle che si voltano in diagonale */
const L2 = {...vuoto, bg: C.n, crea(t) { t.te = 0; }, tocca(t) { t.te = 0; }, muovi(t, dt) { t.te += dt; },
  disegna(t, g) { const b = box(t), nx = 4, ny = 11, qx = b.w / nx, qy = b.h / ny, co = [C.g, C.r, C.p, C.s, C.w]; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { if (x > 1 && y < ny - 3) continue; const f = t.te * .62 - (x + y) * .075; if (f < 0) continue; const giro = floor(f), u = clamp((f - giro) * 2.6, 0, 1), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, c = e < .5 ? giro - 1 : giro, w = abs(cos(e * PI)); if (c < 0) continue; const X = b.x + (x + .5) * qx, Y = b.y + (y + .5) * qy, k = (c + ((x + y) % 2 ? 0 : 2)) % co.length; g.fillStyle = co[k]; g.fillRect(X - qx / 2 * w, Y - qy / 2, qx * w + .6, qy + .6); g.fillStyle = 'rgba(28,41,60,.16)'; g.beginPath(); g.moveTo(X + qx / 2 * w, Y - qy / 2); g.lineTo(X + qx / 2 * w, Y + qy / 2); g.lineTo(X - qx / 2 * w, Y + qy / 2); g.fill(); } }};
const L3 = {...vuoto, bg: C.w, crea(t) { t.sz = {x: 1, y: 1, vx: 0, vy: 0}; t.me = [1, 1]; t.ca = 0; }, muovi(t, dt) { t.ca -= dt; if (t.ca < 0) { t.ca = 1.15; t.me = t.me[0] > .9 && t.me[1] > .9 ? [.5 + random() * .4, .45 + random() * .45] : [1, 1]; } const b = box(t), dentro = t.px > 0 && t.px < t.w && t.py > 0 && t.py < t.h; const a = dentro ? [clamp((t.px - b.x) / b.w, .3, 1.1), clamp((t.py - b.y) / b.h, .2, 1.15)] : t.me; molla(t.sz, 'x', [130, 19], a[0], 'vx', dt); molla(t.sz, 'y', [130, 19], a[1], 'vy', dt); },
  disegna(t, g) { const b = box(t), w = b.w * t.sz.x, h = b.h * t.sz.y, s = b.s * 1.15, x = b.x, y = b.y; g.strokeStyle = 'rgba(28,41,60,.13)'; g.lineWidth = 1; for (let i = 0; i < t.w; i += b.w / 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, t.h); g.stroke(); } for (let i = 0; i < t.h; i += b.w / 6) { g.beginPath(); g.moveTo(0, i); g.lineTo(t.w, i); g.stroke(); } g.fillStyle = C.v; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y); g.lineTo(x + s, y + h - s); g.lineTo(x + w, y + h - s); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill(); g.strokeStyle = C.r; g.lineWidth = 2.5; g.strokeRect(x, y, w, h); const q = max(7, b.w * .05); for (const u of [0, .5, 1]) for (const v of [0, .5, 1]) { if (u === .5 && v === .5) continue; g.fillStyle = '#fff'; g.fillRect(x + w * u - q/2, y + h * v - q/2, q, q); g.strokeRect(x + w * u - q/2, y + h * v - q/2, q, q); }
    const fs = max(11, b.w * .085), te = `${round(w * 2)} × ${round(h * 2)}`; g.font = `700 ${fs}px Archivo,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const lw = g.measureText(te).width + fs; g.fillStyle = C.r; g.beginPath(); g.roundRect(x + w/2 - lw/2, y + h + fs * .7, lw, fs * 1.6, fs * .3); g.fill(); g.fillStyle = '#fff'; g.fillText(te, x + w/2, y + h + fs * 1.54);
    const c = b.w * .2; g.save(); g.translate(x + w + 2, y + h + 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, c); g.lineTo(c * .27, c * .76); g.lineTo(c * .45, c * 1.13); g.lineTo(c * .62, c * 1.05); g.lineTo(c * .45, c * .69); g.lineTo(c * .74, c * .69); g.closePath(); g.fillStyle = C.n; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }};
L.m.bg = C.g; L.a.bg = C.r; L.i.bg = C.w; L.c.bg = C.n; L.o.bg = C.p; L.l.bg = C.v;
const MODI = {m: [L.m, M2, M3], a: [L.a], i: [L.i, I2, I3], c: [L.c, C2, C3], o: [L.o, O2, O3], l: [L.l, L2, L3]};
window.MK = {trama, C};

const tt = [...document.querySelectorAll('.t')].map(el => ({el, cv: el.querySelector('canvas'), k: el.dataset.k, w: 1, h: 1, t: random() * 2, px: -9999, py: -9999, mvx: 0, mvy: 0}));
/* slot machine: la tessera scorre e arriva il giocattolo dopo */
const avanti = t => { const q = MODI[t.k]; if (q.length < 2) { t.scad = 1e9; return q[0].tocca(t); } if (t.tr < 1) return; t.old = t.mo; t.mo = (t.mo + 1) % q.length; t.tr = fermo ? 1 : 0; t.scad = 6 + random() * 5; q[t.mo].tocca(t); };
tt.forEach((t, i) => { t.ctx = t.cv.getContext('2d'); t.mo = 0; t.tr = 1; t.scad = 5 + [0, 0, 2.2, 1, 3.4, 4.4][i]; MODI[t.k].forEach(q => q.crea(t)); t.el.addEventListener('click', () => { avanti(t); if (fermo) quadro(t); }); });
const DPR = min(devicePixelRatio || 1, 2);
function misura(t) { const r = t.el.getBoundingClientRect(); const w = t.el.clientWidth, h = t.el.clientHeight; if (abs(w - t.w) > .5 || abs(h - t.h) > .5) { t.w = w; t.h = h; t.cv.width = round(w * DPR); t.cv.height = round(h * DPR); } t.px = M.x - r.left; t.py = M.y - r.top; t.mvx = M.vx; t.mvy = M.vy; }
function quadro(t) { const g = t.ctx; g.setTransform(DPR, 0, 0, DPR, 0, 0); const q = MODI[t.k], uno = (m, y) => { g.save(); g.translate(0, y); g.beginPath(); g.rect(0, 0, t.w, t.h + 1); g.clip(); g.fillStyle = q[m].bg; g.fillRect(0, 0, t.w, t.h + 1); q[m].disegna(t, g); g.restore(); };
  if (t.tr >= 1) return uno(t.mo, 0); const u = t.tr, e = u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2; uno(t.old, -e * t.h); uno(t.mo, (1 - e) * t.h); }
let vis = true, ult = 0; new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(document.querySelector('.nome'));
function giro(ora) {
  const dt = min(.034, (ora - ult) / 1000 || .016); ult = ora;
  if (vis && !document.hidden && !(MK.sipario > .015)) { for (const t of tt) { misura(t); t.t += dt; const n = 4; for (let i = 0; i < n; i++) { const q = MODI[t.k]; q[t.mo].muovi(t, dt / n); if (t.tr < 1) q[t.old].muovi(t, dt / n); t.mvx = t.mvy = 0; } if (t.tr < 1) t.tr = min(1, t.tr + dt / .75); else if (!(t.px > 0 && t.px < t.w && t.py > 0 && t.py < t.h)) { t.scad -= dt; if (t.scad < 0) avanti(t); } quadro(t); } }
  M.vx = M.vy = 0; requestAnimationFrame(giro);
}
if (fermo) { const f = () => tt.forEach(t => { misura(t); if (t.k === 'i') for (let k = 0; k < 600; k++) L.i.muovi(t, 1 / 120); quadro(t); }); f(); addEventListener('resize', f); } else requestAnimationFrame(giro);
})();
