/* Gambar 3D untuk SERGAP: bentuk dasar, properti, tokoh, dan dua peta. Tidak berisi aturan main.
   Satuan = meter. Pemain bergerak ke arah -z (atas layar), kamera di +z. */
'use strict';
const T = THREE, PI = Math.PI, TAU = PI * 2;
let benih = 7; const R = () => { benih = benih + 0x6D2B79F5 | 0; let t = Math.imul(benih ^ benih >>> 15, 1 | benih); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const rr = (a, b) => a + R() * (b - a), pilih = a => a[R() * a.length | 0];

/* ---------- bentuk dasar: {p,n,k}; k = terang per titik (gelap di bawah, terang di tepi) ---------- */
function bentuk(g, jit = 0, bawah = .74) {
  const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals();
  const p = q.attributes.position.array, n = q.attributes.normal.array, k = []; let a = 1e9, b = -1e9;
  for (let i = 1; i < p.length; i += 3) { a = Math.min(a, p[i]); b = Math.max(b, p[i]) }
  for (let i = 0; i < p.length; i += 9) { const j = 1 + (R() - .5) * jit; for (let v = 1; v < 9; v += 3) k.push(j * (bawah + (1.08 - bawah) * (p[i + v] - a) / (b - a || 1))) }
  return { p, n, k };
}
const KOTAK = bentuk(new T.BoxGeometry(1, 1, 1)), TAB = bentuk(new T.CylinderGeometry(.5, .5, 1, 12)), TAB7 = bentuk(new T.CylinderGeometry(.5, .5, 1, 7)),
  KERUCUT = bentuk(new T.ConeGeometry(.5, 1, 8)), BATANG = bentuk(new T.CylinderGeometry(.36, .5, 1, 7)), BOLA = bentuk(new T.SphereGeometry(.5, 11, 8)), KUBAH = bentuk(new T.SphereGeometry(.5, 12, 5, 0, TAU, 0, PI / 2)),
  ICO = [0, 1, 2, 3].map(() => { const g = new T.IcosahedronGeometry(.5, 1), p = g.attributes.position, o = {}; for (let i = 0; i < p.count; i++) { const s = p.getX(i).toFixed(2) + p.getY(i).toFixed(2) + p.getZ(i).toFixed(2), m = o[s] ??= rr(.84, 1.12); p.setXYZ(i, p.getX(i) * m, p.getY(i) * m, p.getZ(i) * m) } return bentuk(g, .22, .5) }),
  BATU = [0, 1, 2].map(() => { const g = new T.IcosahedronGeometry(.5, 0), p = g.attributes.position, o = {}; for (let i = 0; i < p.count; i++) { const s = p.getX(i).toFixed(2) + p.getY(i).toFixed(2) + p.getZ(i).toFixed(2), m = o[s] ??= rr(.7, 1.2); p.setXYZ(i, p.getX(i) * m, p.getY(i) * m, p.getZ(i) * m) } return bentuk(g, .2, .55) }),
  BAN = bentuk(new T.TorusGeometry(.36, .15, 7, 14), .05), PRISMA = (() => { const a = [-.5, -.5, .5], b = [.5, -.5, .5], c = [0, .5, .5], d = [-.5, -.5, -.5], e = [.5, -.5, -.5], f = [0, .5, -.5], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, e, d, f, b, e, f, b, f, c, d, a, c, d, c, f].flat(), 3)); return bentuk(g) })();
/* kotak bertepi miring: tepinya lebih terang, memberi kesan lecet yang dilukis */
const tembolok = {};
function siku(w, h, d, c) {
  const kunci = [w, h, d, c].map(v => v.toFixed(2)).join(); if (tembolok[kunci]) return tembolok[kunci];
  const X = w / 2, Y = h / 2, Z = d / 2, p = [], n = [], k = [];
  const V = (sx, sy, sz, f) => [sx * (X - (f != 0) * c), sy * (Y - (f != 1) * c), sz * (Z - (f != 2) * c)];
  const muka = (t, m) => { const [a, b, e] = t, u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => e[i] - a[i]); let q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...q) || 1; q = q.map(x => x / l); if (q[0] * a[0] + q[1] * a[1] + q[2] * a[2] < 0) { t = t.slice().reverse(); q = q.map(x => -x) }
    for (let i = 1; i < t.length - 1; i++) for (const s of [t[0], t[i], t[i + 1]]) { p.push(...s); n.push(...q); k.push(m * (.78 + .3 * (s[1] + Y) / h)) } };
  const S = [-1, 1];
  for (const s of S) { muka([V(s, -1, -1, 0), V(s, 1, -1, 0), V(s, 1, 1, 0), V(s, -1, 1, 0)], 1); muka([V(-1, s, -1, 1), V(1, s, -1, 1), V(1, s, 1, 1), V(-1, s, 1, 1)], 1); muka([V(-1, -1, s, 2), V(1, -1, s, 2), V(1, 1, s, 2), V(-1, 1, s, 2)], 1) }
  for (const a of S) for (const b of S) { muka([V(a, b, -1, 0), V(a, b, 1, 0), V(a, b, 1, 1), V(a, b, -1, 1)], 1.28); muka([V(a, -1, b, 0), V(a, 1, b, 0), V(a, 1, b, 2), V(a, -1, b, 2)], 1.24); muka([V(-1, a, b, 1), V(1, a, b, 1), V(1, a, b, 2), V(-1, a, b, 2)], 1.28); for (const e of S) muka([V(a, b, e, 0), V(a, b, e, 1), V(a, b, e, 2)], 1.35) }
  return tembolok[kunci] = { p, n, k };
}
/* badan mengerucut: alas w×d, atas w2×d2, atas digeser gz (kabin mobil, kap, helm) */
function limas(w, d, w2, d2, h, gz = 0) {
  const kunci = 'L' + [w, d, w2, d2, h, gz].join(); if (tembolok[kunci]) return tembolok[kunci];
  const g = new T.BoxGeometry(1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) > 0; p.setXYZ(i, p.getX(i) * (u ? w2 : w), p.getY(i) * h, p.getZ(i) * (u ? d2 : d) + (u ? gz : 0)) }
  return tembolok[kunci] = bentuk(g);
}

/* versi halus untuk tokoh: normal lembut dan tepi membulat, dunia tetap bersegi */
let halus = false;
const mulus = g => { const q = g.toNonIndexed(), p = q.attributes.position.array, k = []; for (let i = 1; i < p.length; i += 3) k.push(.8 + .28 * (p[i] + .5)); return { p, n: q.attributes.normal.array, k } };
const H_TAB = mulus(new T.CylinderGeometry(.5, .5, 1, 14)), HALUS = new Map([[TAB, H_TAB], [TAB7, H_TAB], [BOLA, mulus(new T.SphereGeometry(.5, 18, 12))]]);
function kotakBulat(w, d, w2, d2, h, gz, r) {
  const kunci = 'R' + [w, d, w2, d2, h, gz, r].map(v => v.toFixed(3)).join(); if (tembolok[kunci]) return tembolok[kunci];
  const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), P = g.attributes.position, N = g.attributes.normal, W = Math.max(w, w2), D = Math.max(d, d2), sisi = (v, L) => { const a = Math.sign(v), t = Math.abs(v) > .4; return [a * (L / 2 - (t ? 0 : r)), a * (L / 2 - r)] };
  for (let i = 0; i < P.count; i++) { const [x, ix] = sisi(P.getX(i), W), [y, iy] = sisi(P.getY(i), h), [z, iz] = sisi(P.getZ(i), D); let a = x - ix, b = y - iy, c = z - iz; const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; const X = ix + a * r, Y = iy + b * r, Z = iz + c * r, t = Y / h + .5; P.setXYZ(i, X * (w + (w2 - w) * t) / W, Y, Z * (d + (d2 - d) * t) / D + gz * t); N.setXYZ(i, a, b, c) }
  const q = g.toNonIndexed(), p = q.attributes.position.array, k = []; for (let i = 1; i < p.length; i += 3) k.push(.8 + .28 * (p[i] / h + .5)); return tembolok[kunci] = { p, n: q.attributes.normal.array, k };
}

/* ---------- penampung geometri ---------- */
let wadah, dasar = new T.Matrix4();
const _m = new T.Matrix4(), _v = new T.Vector3(), _s = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(), _n = new T.Matrix3(), _c = new T.Color(), ATAS = new T.Vector3(0, 1, 0);
const warnaKe = {}, warna = h => warnaKe[h] ??= _c.set(h).toArray();
const baru = () => wadah = { p: [], n: [], c: [] };
function tuang(g, col, m) {
  if (halus) g = HALUS.get(g) || g;
  const e = m.elements, N = _n.getNormalMatrix(m).elements, [r, h, b] = warna(col), j = rr(.95, 1.05), { p, n, k } = g, P = wadah.p, Q = wadah.n, C = wadah.c;
  for (let i = 0, v = 0; i < p.length; i += 3, v++) { const x = p[i], y = p[i + 1], z = p[i + 2], a = n[i], c = n[i + 1], d = n[i + 2], X = N[0] * a + N[3] * c + N[6] * d, Y = N[1] * a + N[4] * c + N[7] * d, Z = N[2] * a + N[5] * c + N[8] * d, l = 1 / (Math.hypot(X, Y, Z) || 1), t = k[v] * j;
    P.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); Q.push(X * l, Y * l, Z * l); C.push(r * t, h * t, b * t) }
}
const mat = (x, y, z, ry, rx, rz, sx, sy, sz) => _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz)).premultiply(dasar);
/* y = dasar benda */
const S = (g, col, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => tuang(g, col, mat(x, y + h / 2, z, ry, rx, rz, w, h, d));
const B = (col, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => { const k = Math.min(w, h, d); halus && k >= .045 ? tuang(kotakBulat(w, d, w, d, h, 0, Math.min(.07, k * .36)), col, mat(x, y + h / 2, z, ry, rx, rz, 1, 1, 1)) : k < .12 ? S(KOTAK, col, w, h, d, x, y, z, ry, rx, rz) : tuang(siku(w, h, d, Math.min(.05, k * .16)), col, mat(x, y + h / 2, z, ry, rx, rz, 1, 1, 1)) };
const L = (col, w, d, w2, d2, h, x, y, z, gz = 0, ry = 0) => tuang(halus ? kotakBulat(w, d, w2, d2, h, gz, Math.min(.11, Math.min(w2, d2, h) * .4)) : limas(w, d, w2, d2, h, gz), col, mat(x, y + h / 2, z, ry, 0, 0, 1, 1, 1));
function tiang(col, r, a, b, r2 = r) { const u = new T.Vector3(...a), v = new T.Vector3(...b), d = v.clone().sub(u), l = d.length(); tuang(TAB7, col, _m.compose(u.add(v).multiplyScalar(.5), _q.setFromUnitVectors(ATAS, d.normalize()), _s.set(r * 2, l, r2 * 2)).premultiply(dasar)) }
/* saat peta dibangun, geometri dibagi per 10 m ke arah z supaya bagian di luar layar tidak digambar */
const di = (x, z, ry = 0, y = 0) => { if (peta?.bangun) { const k = Math.floor(z / 10); wadah = peta.potong[k] ??= { p: [], n: [], c: [] } } return dasar.makeRotationY(ry).setPosition(x, y, z) };
function jadi() { const g = new T.BufferGeometry(); for (const [a, b] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) g.setAttribute(a, new T.Float32BufferAttribute(wadah[b], 3)); return g }

/* ---------- bahan ---------- */
const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c };
const tekstur = (c, srgb = true) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t };
/* bintik cat: satu tekstur derau kecil dipakai semua benda diam supaya permukaannya tidak polos */
const DERAU = tekstur(kanvas(256, 256, (g, w) => { g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const x = R() * w, y = R() * w, r = rr(3, 26), v = R() < .5 ? 0 : 255; for (const a of [-w, 0, w]) for (const b of [-w, 0, w]) { if (x + a < -r || x + a > w + r || y + b < -r || y + b > w + r) continue; const q = g.createRadialGradient(x + a, y + b, 0, x + a, y + b, r); q.addColorStop(0, `rgba(${v},${v},${v},.13)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x + a - r, y + b - r, r * 2, r * 2) } }
  for (let i = 0; i < 1500; i++) { const v = R() < .55 ? 40 : 255; g.fillStyle = `rgba(${v},${v},${v},${rr(.05, .22)})`; g.fillRect(R() * w, R() * w, rr(1, 5), rr(1, 2)) } }), false);
DERAU.wrapS = DERAU.wrapT = T.RepeatWrapping;
const berbintik = (o, skala) => { const m = new T.MeshLambertMaterial(o); m.onBeforeCompile = s => { s.uniforms.derau = { value: DERAU };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDn;varying vec3 vNn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDn=(modelMatrix*vec4(position,1.)).xyz;vNn=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D derau;varying vec3 vDn;varying vec3 vNn;').replace('#include <color_fragment>', `#include <color_fragment>\nvec2 uD=abs(vNn.y)>.6?vDn.xz:vec2(vDn.x+vDn.z,vDn.y);diffuseColor.rgb*=(.6+.52*texture2D(derau,uD*${skala}).r);`) }; m.customProgramCacheKey = () => 'b' + skala; return m };
const M_DUNIA = berbintik({ vertexColors: true }, '.45'), M_ORANG = () => new T.MeshLambertMaterial({ vertexColors: true });
const cahaya = (col, op = 1) => new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
const PIJAR = tekstur(kanvas(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.3, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64) }));

/* ---------- adegan ---------- */
let peta = null; /* {grup, pejal, ao, stiker, lampu} */
const ao = (x, z, w, d, ry = 0, a = .5) => peta.ao.push([x, z, w, d, ry, a]);
/* benda pejal: menghalangi langkah; tinggi = juga menahan peluru dan pandangan; yang rendah bisa dipakai berlindung sambil menembak dari atasnya */
const pejal = (x, z, w, d, ry = 0, tinggi = true) => { peta.pejal.push({ x, z, w: w / 2, d: d / 2, c: Math.cos(ry), s: Math.sin(ry), tinggi }); ao(x, z, w, d, ry) };
const stikerM = {};
function stiker(teks, w, h, x, y, z, rx = 0, ry = 0, { warna: fg = '#fff', latar = null, huruf = 'Saira Condensed', rz = 0 } = {}, induk = peta.grup, lokal = dasar) {
  const m = stikerM[teks + fg + latar + w / h] ??= new T.MeshLambertMaterial({ map: tekstur(kanvas(512, Math.round(512 * h / w), (g, W, H) => { if (latar) { g.fillStyle = latar; g.fillRect(0, 0, W, H) } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = H * .95; g.font = `800 ${s}px "${huruf}",Impact,sans-serif`; s *= Math.min(1, W * .92 / g.measureText(teks).width); g.font = `800 ${s}px "${huruf}",Impact,sans-serif`; g.fillText(teks, W / 2, H / 2 + s * .04) })), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const o = new T.Mesh(PLAT, m); o.matrixAutoUpdate = false; o.matrix.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(w, h, 1)).premultiply(lokal); induk.add(o); return o;
}
const PLAT = new T.PlaneGeometry(1, 1);
function lampu(col, x, y, z, r, fase = -1) { const o = new T.Sprite(new T.SpriteMaterial({ map: PIJAR, color: col, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); o.position.set(x, y, z).applyMatrix4(dasar); o.scale.setScalar(r); peta.grup.add(o); if (fase >= 0) peta.lampu.push([o, r, fase]); return o }

/* ---------- properti ---------- */
const P = {
  pohon(x, z, s = 1, w = pilih(['#7f8a35', '#8a8c38', '#6f8236', '#94903c'])) { di(x, z, R() * TAU); S(BATANG, '#5b4029', .5 * s, 2 * s, .5 * s, 0, 0, 0); tiang('#5b4029', .1 * s, [0, 1.3 * s, 0], [.7 * s, 2.3 * s, .3 * s]); for (const [a, b, c, r] of [[0, 1.5, 0, 2.9], [.85, 1.3, .35, 1.9], [-.8, 1.45, .4, 2], [.1, 2.5, -.2, 2]]) S(pilih(ICO), w, r * s, r * .85 * s, r * s, a * s, b * s, c * s, R() * TAU); pejal(x, z, .7 * s, .7 * s); ao(x, z, 3.4 * s, 3.4 * s, 0, .55) },
  semak(x, z, s = 1) { di(x, z, R() * TAU); for (let i = 0; i < 6; i++) S(pilih(ICO), pilih(['#76802f', '#868434', '#5f7430']), rr(.5, .9) * s, rr(.45, .8) * s, rr(.5, .9) * s, rr(-.6, .6) * s, 0, rr(-.4, .4) * s, R() * 6); ao(x, z, 1.7 * s, 1.4 * s, 0, .4) },
  batu(x, z, s = 1) { di(x, z, R() * TAU); S(pilih(BATU), '#85817b', s, s * .75, s * .9, 0, -.08 * s, 0); if (s > .6) { S(pilih(BATU), '#8f8a82', s * .5, s * .4, s * .5, s * .6, -.04, .2); pejal(x, z, s * .8, s * .8, 0, false) } else ao(x, z, s, s, 0, .4) },
  peti(x, z, s = 1, ry = 0, y = 0) { di(x, z, ry, y); const c = '#94683c', t = '#b28350'; B(c, .92 * s, .92 * s, .92 * s, 0, .02, 0); for (const a of [-1, 1]) { for (const b of [-1, 1]) { B(t, .13 * s, s, .13 * s, a * .44 * s, 0, b * .44 * s); B(t, s, .13 * s, .1 * s, 0, b > 0 ? .87 * s : 0, a * .46 * s); B(t, .1 * s, .13 * s, s, a * .46 * s, b > 0 ? .87 * s : 0, 0) } B(t, 1.1 * s, .12 * s, .06 * s, 0, .44 * s, a * .46 * s, 0, 0, .72) } B(t, .12 * s, .05, .9 * s, 0, .93 * s, 0, .75); if (!y) pejal(x, z, s, s, ry, false) },
  drum(x, z, w = '#3f6480', y = 0) { di(x, z, R() * 6, y); S(TAB, w, .68, 1, .68, 0, 0, 0); for (const h of [.02, .32, .64, .94]) S(TAB, w, .75, .06, .75, 0, h, 0); S(TAB, '#26323c', .1, .05, .1, .18, 1, 0); if (!y) pejal(x, z, .7, .7, 0, false) },
  ban(x, z, n = 1) { di(x, z); for (let i = 0; i < n; i++) S(BAN, '#2f2d2c', 1.02, 1.02, .85, rr(-.06, .06), i * .26 - .38, rr(-.06, .06), R(), PI / 2); n > 1 ? pejal(x, z, .95, .95, 0, false) : ao(x, z, 1, 1) },
  pagar(x0, z0, x1, z1, h = 1.5) { const l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0); di((x0 + x1) / 2, (z0 + z1) / 2, a); for (let u = -l / 2; u < l / 2 - .1; u += .3) if (R() > .035) B(pilih(['#6d4c31', '#7a5638', '#62452e', '#835e3e']), .27, h * rr(.86, 1.05), .07, u + .15, 0, 0, 0, 0, rr(-.03, .03)); for (let u = -l / 2; u <= l / 2 + .01; u += l / Math.max(1, Math.round(l / 2.4))) B('#553b26', .2, h + .2, .2, u, 0, -.1); B('#5e4229', l, .12, .08, 0, h * .28, -.08); B('#5e4229', l, .12, .08, 0, h * .72, -.08); pejal((x0 + x1) / 2, (z0 + z1) / 2, l, .35, a) },
  tenda(x, z, s = 1, ry = 0, w = '#c4a06a') { di(x, z, ry); const W = 4.2 * s, D = 4.4 * s, H = 2.3 * s; B('#6b5236', W + .4, .12, D + .4, 0, 0, 0); S(PRISMA, w, W, H, D, 0, .1, 0); S(PRISMA, '#2b2118', W * .34, H * .74, .05, 0, .12, D / 2 + .01); S(KOTAK, w, .05, H * .82, W * .24, -W * .17, .1, D / 2 + .2, .5, 0, -.18); S(KOTAK, w, .05, H * .82, W * .24, W * .17, .1, D / 2 + .2, -.5, 0, .18); tiang('#5d452d', .06, [0, 0, D / 2 + .1], [0, H + .4, D / 2 + .1]); tiang('#5d452d', .06, [0, 0, -D / 2 - .1], [0, H + .4, -D / 2 - .1]); tiang('#d9c08c', .05, [0, H + .1, -D / 2 - .2], [0, H + .1, D / 2 + .2]);
    for (const a of [-1, 1]) for (const b of [-1, 0, 1]) { tiang('#e8dcc0', .015, [a * W * .36, H * .4, b * D * .45], [a * (W / 2 + .9), 0, b * D * .55]); B('#49351f', .07, .22, .07, a * (W / 2 + .9), 0, b * D * .55) } pejal(x, z, W * .9, D, ry) },
  karavan(x, z, ry = 0) { di(x, z, ry); const c = '#e2ddd0', k = '#3c5560'; B(c, 6.4, 1.9, 2.5, 0, .55, 0); B(c, 6.1, .35, 2.2, 0, 2.4, 0); B('#4b4a48', 6.2, .22, 2.3, 0, .4, 0); for (const s of [-1, 1]) { const Z = s * 1.27; B('#b5642e', 6.3, .17, .03, 0, 1.12, Z); B('#7e4124', 6.3, .07, .03, 0, .98, Z); for (const u of [-2.3, 1, 2.3]) { B('#f1ede2', 1.12, .82, .05, u, 1.38, Z); B(k, .96, .66, .07, u, 1.46, Z); B('#6f8790', .3, .62, .08, u - .2, 1.48, Z, 0, 0, .0) } B('#f1ede2', .84, 1.72, .06, -.6, .6, Z); B('#d3cdbd', .7, 1.56, .08, -.6, .66, Z); B(k, .4, .5, .1, -.6, 1.48, Z); for (const u of [-1.5, 1.5]) roda(u, .42, s * 1.12, .42) } B('#77746d', .9, .16, .5, -.6, .3, 1.6); B('#77746d', .9, .16, .4, -.6, .08, 1.95); for (const s of [-1, 1]) { B(k, .05, .8, 1.7, s * 3.21, 1.42, 0); B('#c43b2c', .06, .2, .24, 3.21, .75, s * .95) } B('#c9c4b7', 1.1, .24, .8, -1.2, 2.74, 0); for (let i = 0; i < 5; i++) B('#5d5b56', .1, .05, .6, -1.55 + i * .17, 2.96, 0); B('#d6d1c4', .8, .1, .6, 1.4, 2.74, .2); B('#26384a', 1.2, .05, 1.5, 2.4, 2.74, -.1); tiang('#77746d', .05, [3.2, .45, 0], [4.3, .45, 0]); pejal(x, z, 6.5, 2.6, ry) },
  tong(x, z, w = '#466a72', ry = 0) { di(x, z, ry); L(w, 1.7, .95, 1.95, 1.2, 1.05, 0, .12, 0); B(w, 2.05, .12, 1.3, 0, 1.14, 0); B('#3a545b', .98, .1, 1.24, -.5, 1.24, 0, 0, 0, .04); B('#3a545b', .98, .1, 1.24, .5, 1.24, 0, 0, 0, -.04); for (const a of [-.6, 0, .6]) B('#3a545b', .1, .9, .08, a, .2, .56); pejal(x, z, 2, 1.25, ry, false) },
  kontainer(x, z, w = '#4c7f95', ry = 0) { di(x, z, ry); B(w, 5.8, 2.3, 2.3, 0, .1, 0); for (let u = -2.7; u < 2.8; u += .36) for (const s of [-1, 1]) B(w, .16, 2, .07, u, .25, s * 1.17); for (const a of [-1, 1]) { for (const s of [-1, 1]) B('#36525e', .18, 2.42, .18, a * 2.86, .05, s * 1.12); B('#36525e', 5.8, .16, .16, 0, 2.32, a * 1.12) } for (let i = 0; i < 14; i++) B(pilih(['#8a4f2b', '#6f3f26']), rr(.2, .8), .03, rr(.2, .6), rr(-2.5, 2.5), 2.4, rr(-.9, .9), R()); pejal(x, z, 6, 2.5, ry) },
  pembatas(x, z, ry = 0, l = 2) { di(x, z, ry); B('#38352f', l, .2, .26, 0, 0, 0); for (let u = -l / 2 + .2; u < l / 2; u += .5) B('#d8a02c', .25, .21, .27, u, 0, 0); ao(x, z, l, .3, ry) },
  beton(x, z, ry = 0) { di(x, z, ry); L('#a6a096', 2.4, .7, 2.3, .3, .95, 0, 0, 0); B('#c5822b', 2.36, .1, .4, 0, .55, 0); pejal(x, z, 2.4, .7, ry, false) },
  barikade(x, z, ry = 0) { di(x, z, ry); for (const s of [-1, 1]) { tiang('#ded9cb', .05, [s * .8, 0, .35], [s * .8, 1, 0]); tiang('#ded9cb', .05, [s * .8, 0, -.35], [s * .8, 1, 0]) } for (let i = 0; i < 6; i++) B(i % 2 ? '#e8e4da' : '#2d5fae', .36, .24, .09, -.9 + i * .36, .72, .04); pejal(x, z, 2.1, .6, ry, false); stiker('POLISI', 1.3, .2, 0, .84, .1, 0, 0, { warna: '#fff', latar: '#234a8c' }) },
  kerucut(x, z) { di(x, z); B('#33302c', .4, .06, .4, 0, 0, 0); S(KERUCUT, '#e0662a', .32, .65, .32, 0, .05, 0); S(TAB7, '#eee', .22, .1, .22, 0, .3, 0); ao(x, z, .5, .5) },
  papan(x, z, ry = 0) { di(x, z, ry); for (let i = 0; i < 3; i++) B(pilih(['#8a6440', '#775434']), 1.5, .06, .16, rr(-.2, .2), i * .06, rr(-.2, .2), rr(-.5, .5)); ao(x, z, 1.5, .5, ry, .35) },
  alat(x, z) { di(x, z, .3); B('#3c3f42', .9, .42, .48, 0, 0, 0); B('#4a4e52', .94, .14, .52, 0, .4, 0); B('#c98f2d', .1, .1, .08, 0, .36, .26); tiang('#8d8d88', .03, [-.2, .58, 0], [-.2, .72, 0]); tiang('#8d8d88', .03, [.2, .58, 0], [.2, .72, 0]); tiang('#8d8d88', .03, [-.2, .72, 0], [.2, .72, 0]); for (let i = 0; i < 4; i++) { const a = rr(.7, 1.6), b = rr(-.5, .9); tiang('#77756f', .03, [a, .04, b], [a + rr(-.3, .3), .04, b + .3]) } pejal(x, z, .9, .5, .3, false) },
  apiUnggun(x, z) { di(x, z); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; S(pilih(BATU), '#7d7870', .34, .3, .34, Math.cos(a) * .6, -.04, Math.sin(a) * .6) } for (let i = 0; i < 4; i++) tiang('#3d2a1c', .07, [Math.cos(i * 1.6) * .4, .05, Math.sin(i * 1.6) * .4], [0, .4, 0]); lampu('#ff8b2e', 0, .45, 0, 1.7, 0); lampu('#ffd36b', 0, .35, 0, .8, .4); pejal(x, z, 1.2, 1.2, 0, false) },
  lampuJalan(x, z, ry = 0) { di(x, z, ry); S(TAB7, '#4c4f52', .4, .3, .4, 0, 0, 0); tiang('#4c4f52', .07, [0, 0, 0], [0, 4.4, 0]); tiang('#4c4f52', .05, [0, 4.3, 0], [1.3, 4.6, 0]); B('#5b5e61', .7, .12, .3, 1.5, 4.55, 0); B('#ffe6a6', .5, .04, .22, 1.5, 4.51, 0); pejal(x, z, .4, .4) },
  pot(x, z, s = 1) { di(x, z); B('#a49a8a', 1 * s, .55 * s, 1 * s, 0, 0, 0); B('#3f2f20', .8 * s, .05, .8 * s, 0, .54 * s, 0); for (let i = 0; i < 5; i++) S(pilih(ICO), pilih(['#6d7e33', '#7f8838']), .6 * s, .6 * s, .6 * s, rr(-.2, .2) * s, .5 * s, rr(-.2, .2) * s, R() * 6); pejal(x, z, s, s, 0, false) },
  bangku(x, z, ry = 0) { di(x, z, ry); for (const a of [-.2, 0, .2]) B('#94683c', 1.8, .07, .16, 0, .42, a); for (const a of [.62, .82]) B('#94683c', 1.8, .14, .06, 0, a, -.32); for (const s of [-.7, .7]) { B('#33363a', .08, .42, .5, s, 0, 0); B('#33363a', .08, .55, .07, s, .42, -.34) } pejal(x, z, 1.8, .7, ry, false) },
  polisi(x, z, ry = 0) { di(x, z, ry); const p = '#e4e2dc', h = '#1d2530', k = '#25313b'; B(h, 1.86, .5, 4.5, 0, .34, 0); B(p, 1.9, .42, 1.7, 0, .5, -.1); L(h, 1.84, 1.35, 1.7, 1.2, .14, 0, .82, 1.5); L(h, 1.84, .9, 1.7, .8, .14, 0, .82, -1.75); L(k, 1.72, 2.4, 1.36, 1.5, .56, 0, .9, -.25, -.08); B(p, 1.36, .07, 1.5, 0, 1.44, -.33); for (const s of [-1, 1]) { tiang(p, .045, [s * .85, .92, .92], [s * .67, 1.45, .4]); tiang(p, .045, [s * .85, .92, -1.4], [s * .67, 1.45, -1.05]); tiang(p, .045, [s * .86, .92, -.25], [s * .68, 1.45, -.3]); for (const u of [-1.4, 1.42]) roda(s * .82, .36, u, .36, true); B('#f7edc4', .4, .16, .06, s * .64, .56, 2.25); B('#b5281e', .4, .16, .06, s * .64, .6, -2.25); B(h, .18, .14, .1, s * 1, .98, .75) } B('#14181c', .8, .2, .06, 0, .5, 2.26); B('#17191c', 1.5, .3, .1, 0, .36, 2.36); B('#23262b', 1.26, .06, .3, 0, 1.51, -.3); B('#d22d22', .52, .13, .24, -.33, 1.56, -.3); B('#2458d8', .52, .13, .24, .33, 1.56, -.3); stiker('POLISI', 1.2, .3, .955, .74, -.1, 0, PI / 2, { warna: '#1d2f55' }); stiker('POLISI', 1.2, .3, -.955, .74, -.1, 0, -PI / 2, { warna: '#1d2f55' }); stiker('110', .9, .42, 0, .975, 1.5, -PI / 2, PI); lampu('#ff2a1c', -.33, 1.7, -.3, 2.4, 0); lampu('#2f6bff', .33, 1.7, -.3, 2.4, .5); pejal(x, z, 2, 4.6, ry) },
  /* truk taktis enam roda, tokoh utama di layar pembuka; depan = +z */
  trukSwat(x, z, ry = 0) { di(x, z, ry); const b = '#3b5271', a = '#4d688c', g = '#24282e', o = '#d99a2b', k = '#4d6f84', ab = '#8d9196';
    B(g, 1.9, .34, 7.6, 0, .62, 0); for (const s of [-1, 1]) { for (const u of [2.75, -1.35, -2.75]) { roda(s * 1.02, .62, u, .62, false, o); L(g, .62, 1.62, .5, 1.1, .3, s * 1.05, 1.12, u) } B(g, .4, .5, 1.7, s * 1.02, .5, .75); B(o, .42, .06, 1.5, s * 1.04, .98, .75); for (const u of [.3, .85, 1.3]) B('#3a3f45', .06, .3, .36, s * 1.24, .58, u) }
    B(b, 2.35, 1.2, 1.9, 0, .95, 2.7); L(k, 2.3, 1.75, 1.95, 1.2, .82, 0, 2.12, 2.62, -.22); B(b, 2, .14, 1.35, 0, 2.92, 2.38); B(a, 1.5, .07, .9, 0, 3.04, 2.35); for (const s of [-1, 1]) { tiang(b, .09, [s * 1.1, 2.12, 3.42], [s * .94, 2.95, 2.98]); tiang(b, .09, [s * 1.1, 2.12, 1.82], [s * .94, 2.95, 1.84]); tiang(b, .06, [s * 1.12, 2.12, 2.5], [s * .95, 2.95, 2.4]); B(g, .16, .5, .3, s * 1.42, 2.15, 3.25); tiang(g, .03, [s * 1.12, 2.5, 3.2], [s * 1.42, 2.4, 3.25]); B(a, .05, .9, 1.1, s * 1.19, 1.1, 2.55); B(g, .05, .08, .26, s * 1.23, 1.75, 2.2); B('#fff3c8', .34, .26, .08, s * .86, 1.5, 3.67); B(o, .34, .1, .08, s * .86, 1.34, 3.67); B('#fff3c8', .24, .2, .08, s * .98, .84, 3.98); tiang(g, .07, [s * .62, .75, 4.12], [s * .62, 1.75, 4.02]); B(g, .5, .12, .3, s * 1.05, .4, 3.5) }
    B('#11151a', 1.2, .5, .08, 0, 1.4, 3.66); for (let i = 0; i < 4; i++) B(ab, 1.12, .04, .1, 0, 1.46 + i * .11, 3.67); B(g, 2.55, .42, .5, 0, .62, 3.82); tiang(g, .07, [-1.05, 1.72, 4.02], [1.05, 1.72, 4.02]); tiang(g, .07, [-1.05, 1.32, 4.08], [1.05, 1.32, 4.08]); S(TAB, ab, .34, .8, .34, 0, .54, 4.05, 0, 0, PI / 2); tiang(o, .05, [0, .6, 4.2], [0, .38, 4.28]);
    B(g, 1.9, .16, .2, 0, 3.05, 3); for (const u of [-.66, -.22, .22, .66]) { S(TAB, '#3b3f44', .34, .2, .34, u, 3.14, 3.02, 0, PI / 2); S(TAB, '#fff6d6', .28, .06, .28, u, 3.21, 3.12, 0, PI / 2); lampu('#ffe9b0', u, 3.24, 3.2, .75) }
    B(b, 2.5, 2.1, 4.9, 0, 1, -1.05); B(a, 2.3, .1, 4.7, 0, 3.1, -1.05); for (const s of [-1, 1]) { for (const u of [-3.42, 1.32]) B(g, .2, 2.2, .2, s * 1.2, 1, u); B(g, .14, .14, 4.9, s * 1.2, 3.06, -1.05); B(o, .05, .16, 4.7, s * 1.27, 1.22, -1.05); B(a, .06, 1.1, 1.5, s * 1.26, 1.55, .35); for (const u of [-.7, -1.6, -2.5]) { B(g, .06, .36, .62, s * 1.26, 2.34, u); B('#547080', .08, .22, .46, s * 1.26, 2.41, u); B(g, .1, .1, .12, s * 1.27, 2.18, u) } B(g, .3, .08, 3.2, s * 1.38, .74, -.8); for (const u of [-3, -.2]) tiang(ab, .03, [s * 1.3, 2.8, u], [s * 1.3, 2.8, u + 1.4]) }
    stiker('SWAT', 2.1, .72, 1.3, 1.78, -1.8, 0, PI / 2); stiker('SWAT', 2.1, .72, -1.3, 1.78, -1.8, 0, -PI / 2); stiker('SWAT', 2.4, .8, -.62, 3.165, -1.3, -PI / 2, -PI / 2); stiker('POLISI', 1.4, .3, 0, 2.99, 1.9, -PI / 2, PI);
    S(TAB, g, 1, .14, 1, .45, 3.18, .35); S(TAB, a, .84, .1, .84, .45, 3.3, .35); B(ab, .3, .06, .08, .45, 3.4, .35); B('#40474e', .9, .34, .8, .55, 3.16, -1.1); for (let i = 0; i < 5; i++) B(g, .7, .05, .07, .55, 3.49, -1.38 + i * .14); B(o, .8, .34, .5, .55, 3.16, -2.2); B('#b57d1f', .84, .1, .54, .55, 3.44, -2.2); B(g, .1, .06, 4, -1.02, 3.2, -1.05); B(g, .1, .06, 4, 1.05, 3.2, -1.05); tiang(g, .02, [-1, 3.1, -3.2], [-1.1, 4.7, -3.35]);
    for (const s of [-1, 1]) { B(a, 1.1, 1.8, .08, s * .58, 1.12, -3.53); B(g, .4, .3, .1, s * .58, 2.3, -3.54); B(ab, .07, .5, .1, s * .12, 1.7, -3.58); B('#c0271c', .22, .3, .08, s * 1.12, 1.1, -3.55); B(g, .18, .14, .3, s * .8, 3.16, 1.2); B(s < 0 ? '#d22d22' : '#2458d8', .3, .16, .24, s * .8, 3.2, 1.2); B(s < 0 ? '#d22d22' : '#2458d8', .3, .16, .24, s * 1, 3.16, -3.2) } B(g, 2.3, .14, .5, 0, .62, -3.75);
    lampu('#ff2a1c', -.8, 3.4, 1.2, 3, 0); lampu('#2f6bff', .8, 3.4, 1.2, 3, .5); lampu('#ff2a1c', -1, 3.4, -3.2, 2.4, .5); lampu('#2f6bff', 1, 3.4, -3.2, 2.4, 0); pejal(x, z, 2.7, 8, ry) },
};
function roda(x, y, z, r, melintang = true, pelek = '#9a9b99') { const w = r * .62; const f = (g, c, k, l) => tuang(g, c, _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, 0, PI / 2)), _s.set(k, l, k)).premultiply(dasar)); const s = z && Math.abs(x) < .001 ? 1 : 1;
  if (arahRoda) { const g = (c, k, l) => tuang(TAB, c, _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(PI / 2, 0, 0)), _s.set(k, l, k)).premultiply(dasar)); g('#242424', r * 2, w); g(pelek, r * 1.1, w + .05); g('#3b3b3b', r * .4, w + .09); return }
  f(TAB, '#242424', r * 2, w); f(TAB, '#2f2f2f', r * 1.75, w + .03); f(TAB, pelek, r * 1.1, w + .06); f(TAB, '#3b3b3b', r * .45, w + .1); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; if (r > .5) tuang(KOTAK, '#1b1b1b', _m.compose(_v.set(x, y + Math.cos(a) * r, z + Math.sin(a) * r), _q.setFromEuler(_e.set(a, 0, 0)), _s.set(w, .09, .12)).premultiply(dasar)) } }
let arahRoda = false; /* true: poros roda sejajar z (karavan) */
{ const k = P.karavan; P.karavan = (...a) => { arahRoda = true; k(...a); arahRoda = false } }
/* van kabur: benda sendiri karena harus bisa melaju; belakang = +z */
function buatVan() { baru(); di(0, 0); const c = '#5b3a35', g = '#1c1c1e', k = '#25313b'; B(g, 2, .3, 5, 0, .42, 0); B(c, 2.1, 1.5, 3.4, 0, .6, .75); B(c, 2.1, .7, 1.7, 0, .6, -1.65); L(k, 2.04, 1.5, 1.7, .9, .78, 0, 1.3, -1.45, .3); B(c, 1.74, .1, 1, 0, 2.05, -1.15); B('#4c302c', 1.8, .06, 3.2, 0, 2.1, .75); for (const s of [-1, 1]) { tiang(c, .06, [s * .98, 1.3, -2.15], [s * .84, 2.08, -1.6]); for (const u of [-1.55, 1.5]) roda(s * .9, .42, u, .42); B('#f3e6b4', .36, .2, .06, s * .74, .85, -2.5); B('#4c302c', .06, 1.3, 1, s * 1.45, .7, 2.75, s * .7); B(g, .16, .3, .1, s * 1.14, 1.35, -1.9); B(g, .08, .06, 3.2, s * .7, 2.16, .75) } B('#111', 1.8, 1.2, .06, 0, .72, 2.45); B(g, 1.9, .2, .2, 0, .4, -2.55); const m = new T.Mesh(jadi(), M_DUNIA); m.castShadow = m.receiveShadow = true; return m }
function kantong() { B('#7b7a4a', .72, .34, .36, 0, 0, 0); B('#5c5b38', .1, .36, .38, -.2, 0, 0); B('#5c5b38', .1, .36, .38, .2, 0, 0); B('#7da05a', .26, .1, .14, .02, .32, 0, .3); B('#94b56a', .24, .08, .12, -.08, .34, .06, -.4) }

/* ---------- lukisan tanah ---------- */
const TW = 60, TD = 92, TZ = 12, PX = 32; /* lebar, panjang, tepi bawah z, piksel per meter */
function lukisTanah(rumput, isi) {
  const c = kanvas(TW * PX, TD * PX, g => {
    g.setTransform(PX, 0, 0, PX, TW / 2 * PX, (TD - TZ) * PX);
    const noda = (x, z, r, col, a) => { const q = g.createRadialGradient(x, z, 0, x, z, r); q.addColorStop(0, col + Math.round(a * 255).toString(16).padStart(2, '0')); q.addColorStop(.6, col + Math.round(a * 140).toString(16).padStart(2, '0')); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(x - r, z - r, r * 2, r * 2) };
    const X = () => rr(-TW / 2, TW / 2), Z = () => rr(TZ - TD, TZ);
    const bidang = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, z], i) => { const [u, v] = pts[(i + 1) % pts.length], l = Math.hypot(u - x, v - z), n = Math.max(1, l / .35 | 0); for (let t = 0; t < n; t++) { const j = rr(-.09, .09); g.lineTo(x + (u - x) * t / n + j, z + (v - z) * t / n + j) } }); g.fill() };
    const alat = { g, noda, bidang,
      rumput() { g.fillStyle = '#7c7b36'; g.fillRect(-TW / 2, TZ - TD, TW, TD); for (let i = 0; i < 900; i++) noda(X(), Z(), rr(.6, 4), pilih(['#8f8a3e', '#66702e', '#9a8f48', '#5a662b', '#87803a']), rr(.2, .5)); for (let i = 0; i < 26000; i++) { const x = X(), z = Z(), l = rr(.08, .3); g.strokeStyle = pilih(['#a39c4c88', '#4f5c2688', '#8d8c3e88', '#b8a95a66']); g.lineWidth = .035; g.beginPath(); g.moveTo(x, z); g.lineTo(x + rr(-.09, .09), z - l); g.stroke() } },
      tanah(x, z, r, n = 14) { for (let i = 0; i < n; i++) noda(x + rr(-r, r), z + rr(-r, r), rr(r * .4, r), pilih(['#9b7c55', '#8a6d4a', '#a98a60', '#7d6245']), .5) },
      aspal(pts, col = '#7d7268', n = 160) { bidang(pts, '#5a4f42'); g.save(); g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.clip(); g.fillStyle = col; g.fillRect(-TW / 2, TZ - TD, TW, TD); const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), e = Math.min(...zs), f = Math.max(...zs); for (let i = 0; i < n; i++) noda(rr(a, b), rr(e, f), rr(.4, 2.6), pilih(['#938577', '#665d55', '#a08a70', '#574f49', '#8a7b6c']), rr(.15, .42)); for (let i = 0; i < n * 22; i++) { g.fillStyle = pilih(['#3f3a3666', '#b5a79566', '#544d4766']); g.fillRect(rr(a, b), rr(e, f), rr(.03, .08), rr(.03, .07)) }
        for (let i = 0; i < n / 14; i++) { let x = rr(a, b), z = rr(e, f), h = R() * TAU; for (const [o, w, k] of [[.03, .05, '#b3a49066'], [0, .032, '#453d37aa']]) { const s = benih; let u = x, v = z, t = h; g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(u + o, v + o); for (let q = 0; q < 14; q++) { t += rr(-.7, .7); u += Math.cos(t) * .3; v += Math.sin(t) * .3; g.lineTo(u + o, v + o); if (R() < .15) { g.lineTo(u + o + Math.cos(t + 1.2) * .4, v + o + Math.sin(t + 1.2) * .4); g.moveTo(u + o, v + o) } } g.stroke(); if (o) benih = s } }
        g.restore(); for (let i = 0; i < pts.length; i++) { const [x, z] = pts[i], [u, v] = pts[(i + 1) % pts.length], l = Math.hypot(u - x, v - z); for (let t = 0; t < l; t += .7) if (R() < .5) noda(x + (u - x) * t / l, z + (v - z) * t / l, rr(.25, .9), pilih(rumput ? ['#7c7b36', '#8a6d4a', '#6a7030'] : ['#5d564f', '#8a7d70']), .6) } },
      garis(x0, z0, x1, z1, w = .16, col = '#e9e4d6') { const l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0); g.save(); g.translate(x0, z0); g.rotate(a); for (let u = 0; u < l; u += .1) for (let v = 0; v < w; v += .05) if (R() > .16) { g.globalAlpha = rr(.65, .95); g.fillStyle = col; g.fillRect(u, v - w / 2, .11, .055) } g.restore() },
      ubin(x, z, w, d, s, a, b) { for (let i = 0; i < w / s; i++) for (let j = 0; j < d / s; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(x + i * s, z + j * s, s - .03, s - .03); if (R() < .4) noda(x + i * s + s / 2, z + j * s + s / 2, s * .5, '#ffffff', .12) } } };
    isi(alat);
    for (const [x, z, w, d, ry, a] of peta.ao) { g.save(); g.translate(x, z); g.rotate(-ry); g.shadowColor = `rgba(24,16,20,${a})`; g.shadowBlur = .5 * PX; g.shadowOffsetX = 9000; g.fillStyle = '#000'; g.fillRect(-w / 2 - .1 - 9000 / PX * Math.cos(ry), -d / 2 - .1 - 9000 / PX * Math.sin(ry), w + .2, d + .2); g.restore() }
  });
  const m = new T.Mesh(new T.PlaneGeometry(TW, TD).rotateX(-PI / 2), berbintik({ map: tekstur(c) }, '.31')); m.position.z = TZ - TD / 2; m.receiveShadow = true; peta.grup.add(m);
  const luar = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-PI / 2), new T.MeshLambertMaterial({ color: rumput ? '#6b6a30' : '#5e574f' })); luar.position.y = -.06; peta.grup.add(luar);
}
/* helai rumput instanced */
function rumputan(n, boleh) {
  peta.bangun = false; baru(); di(0, 0); for (let i = 0; i < 6; i++) { const a = R() * TAU, r = rr(0, .13); S(KERUCUT, '#ffffff', .07, rr(.2, .42), .03, Math.cos(a) * r, 0, Math.sin(a) * r, a, rr(-.35, .35), rr(-.35, .35)) }
  const m = new T.InstancedMesh(jadi(), M_ORANG(), n), o = new T.Matrix4(); m.receiveShadow = true;
  for (let i = 0; i < n; i++) { let x, z, t = 0; do { x = rr(-21, 21); z = rr(TZ - TD + 8, 8) } while (!boleh(x, z) && ++t < 40); const s = rr(.6, 1.5); m.setMatrixAt(i, o.compose(_v.set(x, 0, z), _q.setFromEuler(_e.set(0, R() * TAU, 0)), _s.set(s, s, s))); m.setColorAt(i, _c.set(pilih(['#8f8c3c', '#a39c4a', '#6f7a32', '#7f8436']))) }
  peta.grup.add(m);
}

/* pembantu bangunan */
const dinding = (x0, z0, x1, z1, h, D = '#cbbda0', G = '#8d7d66', T1 = '#4a3f38') => { const w = Math.abs(x1 - x0) + .5, d = Math.abs(z1 - z0) + .5, x = (x0 + x1) / 2, z = (z0 + z1) / 2; di(x, z); B(D, w, h, d, 0, 0, 0); B(G, w + .08, .3, d + .08, 0, 0, 0); B(T1, w + .06, .1, d + .06, 0, h, 0); pejal(x, z, w, d) };
const gedung = (x, z, w, d, h, c) => { di(x, z); B(c, w, h, d, 0, 0, 0); B('#4d463f', w + .2, .35, d + .2, 0, h, 0); B('#7b7167', w - .8, .1, d - .8, 0, h + .3, 0); for (let u = -w / 2 + 1.1; u < w / 2 - .5; u += 1.7) for (let y = 1; y < h - 1; y += 1.9) for (const s of [-1, 1]) { B('#e0d6c2', 1.06, 1.26, .08, u, y - .08, s * d / 2); B(R() < .25 ? '#e9c777' : '#33434e', .88, 1.1, .12, u, y, s * d / 2) } for (let v = -d / 2 + 1.1; v < d / 2 - .5; v += 1.7) for (let y = 1; y < h - 1; y += 1.9) for (const s of [-1, 1]) { B('#e0d6c2', .08, 1.26, 1.06, s * w / 2, y - .08, v); B(R() < .25 ? '#e9c777' : '#33434e', .12, 1.1, .88, s * w / 2, y, v) } B('#8a8a86', 1.4, .7, 1.1, rr(-1, 1), h + .35, rr(-2, 2)); S(TAB, '#77756f', .7, .9, .7, w * .28, h + .35, d * .2); pejal(x, z, w, d) };
const trotoar = (a, x, z, w, d) => { a.g.fillStyle = '#4a433c'; a.g.fillRect(x - .12, z - .12, w + .24, d + .24); a.g.fillStyle = '#d0c4ae'; a.g.fillRect(x, z, w, d); a.ubin(x + .12, z + .12, w - .24, d - .24, 1, '#a99c89', '#a1937f'); for (let i = 0; i < w * d / 5; i++) a.noda(x + R() * w, z + R() * d, rr(.4, 1.6), pilih(['#7d705f', '#c2b49c', '#8c7f6d']), .3) };

/* ---------- peta 1: perkemahan pinggir jalan ---------- */
function petaKemah() {
  peta.lebar = 23; peta.ujung = -62;
  P.trukSwat(-6.3, -4.5, PI * .86); P.polisi(6.6, -3, -.5); P.barikade(3.2, -7.4, .1); P.barikade(-2.9, -8.6, -.1); P.kerucut(1.4, -8.2); P.kerucut(-1, -8.9); P.kerucut(9.2, -7);
  P.pagar(-11.4, -11, -4.6, -11); P.pagar(4.8, -11, 11.4, -11);
  for (const z of [-14, -17, -20.3]) { P.pembatas(-9.8, z, PI / 2); P.pembatas(9.8, z, PI / 2) }
  P.karavan(7.6, -24.5, -.32); P.tenda(-8, -25, 1, .35); P.peti(-3.9, -17.6, 1.1, .3); P.peti(-4.9, -18.5, .85, -.2); P.drum(-3, -18.4); P.ban(4.2, -17, 3); P.peti(5.3, -17.4, 1, .5); P.drum(9.4, -13.4, '#8f4a2c'); P.tong(-9, -13, '#41646e', .1); P.ban(-9.8, -15.6, 2); P.ban(8.6, -15.9, 1);
  P.papan(2.6, -13.6, .3); P.ban(-3.4, -14.2, 1); P.batu(3.5, -20.8, .5); P.pembatas(-4.6, -11.9, 0); P.pembatas(4.8, -22.2, 0); P.kerucut(2.8, -11.4); P.semak(-3.6, -23.4, .9); P.semak(3.7, -26.4, .9); P.batu(-3.3, -26.8, .8); P.pagar(-11.4, -30.5, -3.6, -30.5); P.pagar(3.4, -30.5, 11.4, -30.5); P.drum(3.1, -29); P.drum(3.8, -28.5, '#8f4a2c'); P.peti(-3.8, -29.2, 1, .1); P.peti(-3.7, -29.2, .7, .5, 1);
  P.apiUnggun(.3, -37.5); P.tenda(-8, -38, 1.1, .75, '#b9935c'); P.tenda(8, -36.8, .95, -.6, '#cdb07c'); P.peti(3.4, -40.5, 1.1, .3); P.papan(-2.5, -35, .7); P.papan(1.9, -34.4, -.6); P.batu(-3.6, -41.5, 1.3); P.alat(4.4, -34.2); P.tong(-9.6, -32.6, '#41646e'); P.peti(-4.4, -34.4, .9, .5); P.beton(1, -44, .1);
  P.kontainer(7.4, -45.2, '#4c7f95', .12); P.kontainer(-7.7, -46.5, '#a4552f', -.1); P.ban(3.2, -46.8, 4); P.peti(-3.2, -48.4, 1.15, .2); P.drum(-2.2, -49.1, '#5a7038'); P.peti(3.9, -51.4, 1, -.3); P.drum(-7.6, -50.6);
  P.karavan(-1.2, -58.2, .08); P.tenda(8, -56, 1, -.3, '#7f8455'); P.tong(-8.6, -55.5, '#6d7440', .3); P.ban(3.8, -57.6, 2); P.semak(3, -59.5); P.pagar(-11.4, -61.4, 11.4, -61.4, 1.7);
  for (const z of [-13, -20, -29, -34, -43, -50, -58]) for (const s of [-1, 1]) { P.pohon(s * rr(12.6, 13.6), z + rr(-1.5, 1.5), rr(.95, 1.3)); P.semak(s * rr(11.4, 12), z + rr(2, 4), rr(.8, 1.2)) }
  for (let i = 0; i < 34; i++) { const s = pilih([-1, 1]); P.pohon(s * rr(16, 26), rr(-74, 6), rr(1, 1.5)) } for (let i = 0; i < 14; i++) P.pohon(rr(-14, 14), rr(-76, -65), rr(1, 1.5));
  for (const [x, z] of [[-10.6, -9.6], [10.7, -9.4], [-10.4, -22], [10.8, -29], [-5, -32], [6, -32.4], [10.2, -41], [-10.5, -42.4], [5.4, -61]]) P.semak(x, z);
  for (let i = 0; i < 40; i++) { const x = rr(-11, 11), z = rr(-60, -10); if (Math.abs(x) > 3.4) P.batu(x, z, rr(.15, .42)) }
  const aspal = (x, z) => z > -9.6 && z < 5 || z < -11.5 && z > -22.5 && Math.abs(x) < 10.4 || Math.abs(x) < 3.2;
  lukisTanah(true, a => { a.rumput(); for (const [x, z, r] of [[0, -27, 3], [0, -37, 5], [-6, -36, 3], [6, -40, 3], [0, -46, 4], [0, -53, 5], [-6, -52, 3], [6, -51, 3], [6, -29, 2.5], [-7, -29, 2]]) a.tanah(x, z, r, 20);
    a.aspal([[-30, -9.6], [30, -9.6], [30, 5], [-30, 5]], '#6d6660', 260); a.aspal([[-10.6, -11.6], [10.6, -11.6], [10.6, -22.4], [-10.6, -22.4]], '#8d8174', 170); a.aspal([[-3.6, -9.4], [3.6, -9.4], [3.6, -12], [-3.6, -12]], '#7d7268', 20); a.aspal([[-3, -21.6], [3, -21.6], [2.6, -31], [2.9, -36], [-2.8, -36], [-2.4, -30]], '#8f806e', 70); a.aspal([[-2.6, -40], [2.4, -40], [2.8, -55], [-2.9, -55]], '#8f806e', 70);
    for (let x = -30; x < 30; x += 2.4) for (const z of [-2.2, -1.8]) if (R() > .1) a.garis(x, z, x + 2.1, z, .16, '#d39a34'); a.garis(-30, -8.9, 30, -8.9, .14); for (const s of [-1, 1]) for (const z of [-12.4, -15.4, -18.6, -21.8]) { a.garis(s * 10, z, s * 3.5, z, .19); a.garis(s * 3.5, z - .6, s * 3.5, z + .6, .19) } });
  rumputan(1500, (x, z) => !aspal(x, z) && !(Math.abs(x) < 6 && z < -33 && z > -42));
  return { mulai: [0, -7], evakuasi: [-2.2, -5.2], sandera: [[-5.4, -21.6, 0], [5.6, -33.8, 1], [1.4, -55.6, 2]],
    musuh: [[-1.2, -19.6], [2.4, -21], [-6.8, -20.6], [5, -21.2], [-1.6, -33], [3.4, -36.2], [6.6, -40.5], [-4.6, -36.8], [-1, -43], [1.6, -50], [-4.6, -53.4], [4.2, -54, 'berat']],
    bantuan: [[-10.4, -53, 1], [10.4, -31.8, 1], [-10.2, -28.6], [10.2, -11.9]], medis: [[-2.7, -31.5], [5.4, -48.4]] };
}

/* ---------- peta 2: perampokan bank ---------- */
function petaBank() {
  peta.lebar = 26; peta.ujung = -49;
  P.trukSwat(-7.2, -4, PI * .72); P.polisi(5.6, -5.2, 1.1); P.polisi(10.6, -10, -.35); P.barikade(1.4, -8.6); P.barikade(-2.8, -9.4, .2); P.kerucut(3.4, -8.7); P.kerucut(-.6, -9); P.beton(-8, -13.4, .05); P.beton(5.2, -14, -.1); P.lampuJalan(-11.6, -17.4); P.lampuJalan(11.8, -17.2, PI);
  P.pot(-7.6, -19.6, 1.1); P.pot(4.8, -19.6, 1.1); P.bangku(-10.4, -19.4, 0); P.pot(-11.4, -22.4); P.kerucut(8.4, -19.4);
  /* gedung bank tanpa atap: x -10..6.6, z -23..-45 */
  const D = '#cbbda0', G = '#8d7d66', T1 = '#4a3f38';
  dinding(-10, -23, -3.6, -23, 1.5); dinding(.6, -23, 6.6, -23, 1.5); dinding(-10, -23, -10, -45, 1.9); dinding(6.6, -23, 6.6, -31.6, 1.5); dinding(6.6, -34.8, 6.6, -45, 1.7); dinding(-10, -45, 6.6, -45, 3.1); dinding(-10, -37.6, -4.6, -37.6, 1.5); dinding(-1.9, -37.6, 6.6, -37.6, 1.5);
  for (const x of [-9.4, -6.6, -3.9, .9, 3.6, 6]) { di(x, -22.3); B(G, .85, .3, .85, 0, 0, 0); S(TAB, '#d8ccb2', .6, 2.3, .6, 0, .3, 0); B('#d8ccb2', .85, .25, .85, 0, 2.55, 0); pejal(x, -22.3, .7, .7) }
  di(-6.6, -22.3); B('#d8ccb2', 6.4, .45, .9, 0, 2.8, 0); B(G, 6.6, .14, 1.05, 0, 3.24, 0); stiker('BANK', 2.6, .62, 0, 3.4, 0, -PI / 2, 0, { warna: '#e7b54a' }); stiker('BANK', 1.7, .4, 0, 3.03, .46, 0, 0, { warna: '#6b4a18' }); di(3.5, -22.3); B('#d8ccb2', 6, .45, .9, 0, 2.8, 0); B(G, 6.2, .14, 1.05, 0, 3.24, 0); stiker('SENTRAL', 3.2, .62, 0, 3.4, 0, -PI / 2, 0, { warna: '#e7b54a' });
  /* lobi */
  const meja = (x, z, w, d, k = 1.1) => { di(x, z); B('#7a4f30', w, k - .1, d, 0, 0, 0); B('#dcd3c0', w + .14, .1, d + .14, 0, k - .1, 0); B('#5d3a22', w * .94, .1, d + .05, 0, .1, 0); pejal(x, z, w, d, 0, false) };
  meja(-6.6, -32.6, 5.6, .9); meja(3.4, -32.6, 4, .9); for (const x of [-8.6, -7.2, -5.8, -4.4, 2.2, 3.6, 5]) { di(x, -32.6); B('#8fb4bd', .9, .5, .05, 0, 1.12, .25); B('#23282c', .5, .36, .07, 0, 1.2, -.2); B('#23282c', .2, .1, .2, 0, 1.1, -.2) }
  for (const [x, z] of [[-9, -25], [-7.7, -25]]) { di(x, z - .1); B('#2f5f8e', .95, 1.6, .7, 0, 0, 0); B('#8cc4d8', .6, .4, .05, 0, 1, .36); B('#d9dde0', .7, .12, .3, 0, .78, .42); B('#e7b54a', .95, .2, .72, 0, 1.6, 0); pejal(x, z, .95, .8) }
  for (const [x, z] of [[4.8, -25.4], [-8.6, -28.6]]) { di(x, z); B('#7c2f2b', 1.9, .4, .8, 0, .1, 0); B('#8e3a34', 1.9, .5, .22, 0, .4, -.36); for (const s of [-1, 1]) B('#6d2926', .22, .6, .8, s * .92, .1, 0); pejal(x, z, 2, .8, 0, false) }
  P.pot(5.6, -30, .8); P.pot(-9.1, -30.9, .8); for (const x of [-4.4, -2.9, -.2, 1.3]) { di(x, -28.4); S(TAB, '#c89b3c', .34, .06, .34, 0, 0, 0); tiang('#c89b3c', .035, [0, 0, 0], [0, .95, 0]); S(BOLA, '#c89b3c', .13, .13, .13, 0, .92, 0) } di(0, -28.4); tiang('#8c2626', .035, [-4.4, .84, 0], [-2.9, .84, 0]); tiang('#8c2626', .035, [-.2, .84, 0], [1.3, .84, 0]);
  /* brankas */
  di(-4.7, -37.2, -1.1); S(TAB, '#9aa0a5', 2, .3, 2, -1, .9, .55, 0, PI / 2); S(TAB, '#6d747a', 1.5, .4, 1.5, -1, .85, .55, 0, PI / 2); S(TAB, '#d0a53d', .5, .5, .5, -1, .8, .55, 0, PI / 2); for (let i = 0; i < 3; i++) B('#d5d8da', 1, .08, .08, -1, 1.01, .84, 0, 0, i * PI / 3);
  for (const [x, z] of [[-8.6, -43.4], [-6.3, -43.6], [-8.8, -40.4]]) { di(x, z, rr(-.1, .1)); B('#8a6440', 1.5, .16, 1.1, 0, 0, 0); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < (i + j) % 3 + 2; k++) B(pilih(['#7da05a', '#8fb068', '#6f9250']), .42, .17, .46, -.48 + i * .48, .16 + k * .18, -.25 + j * .5); pejal(x, z, 1.5, 1.1, 0, false) }
  di(-3.4, -43.7); for (let i = 0; i < 9; i++) B('#e0b03e', .46, .15, .2, -.5 + i % 3 * .5, .02 + (i / 3 | 0) * .16, 0); ao(-3.4, -43.7, 1.6, .4); for (let i = 0; i < 9; i++) { di(-9.55 + .0, -39.4 - i * .0); } di(1.8, -44.4); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { B('#8b949b', .82, .68, .4, -3 + i * .86, .1 + j * .7, 0); B('#c8a24a', .1, .1, .06, -3 + i * .86, .4 + j * .7, .22) } pejal(1.8, -44.4, 7, .5); meja(3.6, -40.6, 2.2, 1.1, .9);
  /* gang samping, gedung tetangga, jalan */
  P.tong(11.9, -24.6, '#4d6d4a', PI / 2); P.peti(8, -26.2, 1, .2); P.peti(12, -28, 1.1, .4); P.drum(8.2, -39.4, '#8f4a2c'); P.ban(12, -39.6, 3); P.peti(8.2, -42.6, 1.1, .1); P.pagar(7, -47.5, 8.6, -47.5); P.papan(9.6, -22.6, .4);
  gedung(17.4, -25, 7, 9, 5.2, '#a2694c'); gedung(17.6, -38, 7.4, 12, 6.4, '#8d8574'); gedung(-17.6, -28, 8, 12, 5.6, '#9c7a56'); gedung(-17.6, -42, 8, 11, 6.8, '#7e8a87'); gedung(-9, -58, 12, 8, 5, '#a2694c'); gedung(5, -59, 13, 9, 6, '#8d8574'); gedung(20, -58, 13, 9, 5, '#9c7a56'); gedung(-25, -58, 13, 9, 6, '#8d8574'); gedung(-26, -36, 7, 18, 7, '#7b6a5a'); gedung(26, -32, 7, 20, 7, '#7b6a5a');
  for (const x of [-20, -15.4, 15, 20, 25, -25]) P.pohon(x, rr(-19.6, -18.6), 1); for (let x = -26; x < 28; x += 5) P.pohon(x, 8 + rr(0, 2), .9);
  lukisTanah(false, a => { a.aspal([[-30, 12], [30, 12], [30, -80], [-30, -80]], '#6d6660', 520); const jalan = (...q) => trotoar(a, ...q);
    jalan(-30, -23.2, 37, 7); jalan(13, -52, 17, 35.6); jalan(-30, -52, 20, 29); jalan(-10.4, -47.2, 17.6, 25); jalan(-30, -80, 60, 26); jalan(-30, 5.6, 60, 6);
    a.ubin(-9.8, -37.5, 16.3, 14.4, .9, '#cfc4b0', '#b3a48c'); a.ubin(-9.8, -44.8, 16.3, 7, .7, '#8f959a', '#7e858b'); a.g.fillStyle = '#7f2c2a'; a.g.fillRect(-3, -31.6, 3, 9); a.g.strokeStyle = '#d6a94a'; a.g.lineWidth = .1; a.g.strokeRect(-2.8, -31.4, 2.6, 8.6); for (let i = 0; i < 24; i++) a.noda(rr(-3, 0), rr(-31, -23), .8, '#4d1816', .25);
    for (let x = -30; x < 30; x += 3) if (Math.abs(x + 1.5) > 4) a.garis(x, -10.6, x + 1.8, -10.6, .18); for (let i = 0; i < 7; i++) a.garis(-4.3 + i * .95, -15.9, -4.3 + i * .95, -11.4, .5); for (let i = 0; i < 7; i++) a.garis(-4.3 + i * .95, -6.6, -4.3 + i * .95, -2.8, .5); a.garis(-30, -16, 30, -16, .1, '#d39a34'); a.garis(8.6, -36.4, 8.6, -29.6, .14, '#d39a34'); a.garis(12.4, -36.4, 12.4, -29.6, .14, '#d39a34'); for (let i = 0; i < 26; i++) { a.g.save(); a.g.translate(rr(-6, 9), rr(-43, -30)); a.g.rotate(R() * 6); a.g.fillStyle = '#8fae6e'; a.g.fillRect(0, 0, .26, .13); a.g.restore() } });
  peta.bangun = false;
  return { mulai: [-.6, -7.4], evakuasi: [-3.6, -6.2], van: [10.4, -33], pintuVan: [10.2, -29.4], brankas: [-6.6, -41.8], sandera: [[-7.2, -27, 1], [3.6, -28, 3], [2.6, -35, 2]],
    musuh: [[-3.2, -20.4], [1.6, -21], [-5.2, -29.6], [.4, -27.4], [3, -30.4], [-1.4, -34.2], [-6, -35], [5, -36], [8.9, -23.6], [11.4, -36.4], [-6.4, -42, '', 1], [-7.4, -41, '', 1], [1.4, -40.4, 'berat']], medis: [[-9, -34.6], [8, -45]], bantuan: [] };
}

/* ---------- tokoh ---------- */
const KULIT = ['#c98d62', '#a86f48', '#dba67c'];
const SIPIL = [{ baju: '#3f6fa0', celana: '#7a5230', rambut: '#d8b25c', topi: '#d9d2c2', panjang: 1 }, { baju: '#e6e1d6', celana: '#2d3440', rambut: '#2a1d16', dasi: 1 }, { baju: '#b1483a', celana: '#3d4b63', rambut: '#5d2f1c', panjang: 1 }, { baju: '#5e8a62', celana: '#383431', rambut: '#8b8680' }];
const GENG = [{ baju: '#7d2c28', celana: '#39455a' }, { baju: '#4c4f3a', celana: '#2e2b2a' }, { baju: '#8a5a2a', celana: '#3c4a62' }, { baju: '#51506a', celana: '#4a4038' }];
const geomTokoh = {};
function lengan(o, sis, kulit, sarung) { S(BOLA, o, .2, .2, .2, 0, -.1, 0); tiang(o, .078, [0, 0, 0], [sis * .03, -.29, 0]); tiang(o, .065, [sis * .03, -.28, 0], [sis * .02, -.52, .07]); B(sarung || kulit, .11, .15, .12, sis * .02, -.66, .08) }
/* ---------- senjata: siluet samping [z, y] yang ditebalkan; sumbu laras y = .40, moncong ke +z, gagang di z .17 ---------- */
function profil(titik, tebal) {
  const kunci = 'P' + tebal + titik.join(); if (tembolok[kunci]) return tembolok[kunci];
  const b = Math.min(.007, tebal * .2), g = new T.ExtrudeGeometry(new T.Shape(titik.map(t => new T.Vector2(...t))), { depth: tebal - b * 2, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, steps: 1 }); g.translate(0, 0, b - tebal / 2); g.rotateY(-PI / 2);
  const p = g.attributes.position.array; return tembolok[kunci] = { p, n: g.attributes.normal.array, k: new Array(p.length / 3).fill(1) };
}
function modelSenjata(v) {
  const h = '#262b31', p = '#343b43', m = '#6b747d', g = '#14171a', kaca = '#5fc4dc', kuning = '#d3a03a', P = (col, tebal, titik, x = 0) => tuang(profil(titik, tebal), col, mat(x, 0, 0, 0, 0, 0, 1, 1, 1)), pipa = (col, r, y, a, b, x = 0) => tiang(col, r, [x, y, a], [x, y, b]), K = (col, w, t, d, x, y, z, rx = 0) => S(KOTAK, col, w, t, d, x, y, z, 0, rx);
  const rel = (y, a, b) => { K(g, .026, .01, b - a, 0, y, (a + b) / 2); for (let z = a + .012; z < b; z += .03) K(h, .036, .01, .016, 0, y + .008, z) }, pelatuk = () => { P(g, .016, [[.17, .335], [.184, .335], [.196, .296], [.248, .296], [.256, .335], [.27, .335], [.262, .28], [.186, .28]]); K(m, .01, .04, .012, 0, .3, .222, -.2) }, gagang = col => P(col, .046, [[.1, .345], [.18, .345], [.168, .26], [.15, .165], [.085, .165], [.092, .27]]), kakiDua = z => { for (const s of [-1, 1]) { tiang(m, .009, [s * .02, .37, z], [s * .12, .12, z + .06]); K(g, .03, .016, .04, s * .12, .11, z + .06) } };
  if (v == 'pistol') {
    P(h, .042, [[.09, .376], [.09, .424], [.1, .43], [.37, .43], [.375, .42], [.375, .376]]); for (const q of [.11, .128, .146]) K(m, .045, .034, .007, 0, .386, q); K(m, .004, .02, .055, -.021, .403, .25); P(p, .036, [[.1, .345], [.1, .38], [.365, .38], [.365, .356], [.25, .345]]); P(p, .044, [[.095, .36], [.175, .36], [.165, .29], [.158, .185], [.075, .185], [.085, .29]]); pelatuk(); pipa(g, .012, .405, .37, .385); K(g, .03, .024, .06, 0, .33, .32); pipa(kaca, .009, .342, .348, .354); K(g, .02, .014, .012, 0, .43, .105); K(g, .008, .014, .012, 0, .43, .355);
  } else if (v == 'revolver') {
    const z = '#7a4a2a', b = '#87919a'; tiang(b, .021, [0, .41, .27], [0, .41, .5]); K(b, .016, .014, .23, 0, .428, .385); K(b, .018, .03, .16, 0, .365, .36); P(b, .036, [[.1, .35], [.1, .42], [.14, .44], [.28, .44], [.28, .345], [.15, .335]]); tiang(m, .042, [0, .393, .165], [0, .393, .255]); for (let i = 0; i < 6; i++) { const a = i * PI / 3; pipa(g, .007, .393 + Math.sin(a) * .04, .19, .257, Math.cos(a) * .04) } P(z, .044, [[.1, .37], [.165, .345], [.165, .27], [.15, .175], [.06, .185], [.085, .28]]); pelatuk(); K(m, .012, .035, .014, 0, .425, .1, -.5); K('#e0483a', .008, .018, .016, 0, .44, .485); pipa(g, .013, .41, .498, .505);
  } else if (v == 'otomatis') {
    P(h, .05, [[.04, .35], [.04, .425], [.32, .425], [.34, .41], [.34, .35]]); P(p, .044, [[.1, .36], [.178, .36], [.17, .17], [.095, .17]]); K(h, .034, .12, .055, 0, .06, .135); pelatuk(); pipa(h, .012, .39, .34, .43); pipa(g, .018, .39, .42, .46); rel(.426, .06, .31); K(g, .034, .018, .05, 0, .442, .2); pipa(g, .02, .475, .17, .23); pipa(kaca, .015, .475, .168, .232); K(p, .024, .08, .03, 0, .27, .3); for (const q of [-1, 1]) tiang(m, .006, [q * .02, .38, .05], [q * .02, .38, -.1]); K(g, .05, .075, .014, 0, .335, -.105);
  } else if (v == 'pisau') {
    P(g, .034, [[.06, .125], [.06, .165], [.22, .168], [.22, .122]]); for (const q of [.09, .13, .17]) K(m, .037, .044, .006, 0, .123, q); K(m, .03, .075, .016, 0, .107, .228); P('#dfe7ec', .014, [[.236, .125], [.236, .17], [.45, .17], [.56, .128], [.5, .12]]); K('#8b969f', .016, .009, .19, 0, .149, .34); for (let q = .26; q < .36; q += .022) K('#8b969f', .013, .01, .01, 0, .168, q);
  } else if (v == 'smg') {
    P(h, .058, [[.02, .36], [.02, .415], [.05, .434], [.36, .434], [.36, .36]]); P(p, .05, [[.05, .37], [.33, .37], [.33, .328], [.08, .33]]); gagang(p); pelatuk();
    P(h, .034, [[.27, .335], [.33, .335], [.345, .25], [.375, .14], [.41, .07], [.355, .05], [.315, .13], [.285, .24]]); P(p, .068, [[.36, .352], [.36, .418], [.5, .418], [.545, .4], [.545, .35], [.46, .328]]); for (const z of [.4, .44, .48]) K(g, .072, .008, .02, 0, .372, z);
    pipa(h, .013, .437, .34, .52); K(m, .05, .012, .014, .03, .432, .44); pipa(h, .014, .395, .54, .62); pipa(g, .021, .395, .62, .84); pipa(m, .0215, .395, .635, .642); pipa(m, .0215, .395, .818, .825); pipa(h, .02, .455, .525, .54); K(h, .012, .05, .02, 0, .4, .532);
    rel(.434, .08, .3); K(g, .036, .02, .07, 0, .45, .2); pipa(g, .025, .49, .15, .25); pipa(kaca, .02, .49, .147, .253); P(p, .044, [[-.16, .285], [-.16, .425], [-.05, .422], [.03, .41], [.03, .365], [-.06, .345]]); P(g, .05, [[-.175, .28], [-.175, .43], [-.155, .43], [-.155, .28]]);
  } else if (v == 'gentel') {
    P(h, .058, [[.06, .355], [.06, .415], [.1, .437], [.37, .437], [.37, .34], [.1, .335]]); K(m, .004, .032, .1, -.03, .385, .26); gagang(p); pelatuk(); pipa(h, .019, .417, .37, 1.02); pipa(p, .017, .372, .37, .92); pipa(g, .021, .372, .9, .94); K(h, .044, .075, .03, 0, .355, .86);
    P(p, .074, [[.42, .345], [.43, .398], [.64, .398], [.65, .345], [.63, .328], [.44, .328]]); for (let z = .45; z < .63; z += .03) K(g, .078, .05, .01, 0, .34, z);
    K(g, .044, .012, .4, 0, .434, .6); for (let z = .43; z < .8; z += .05) K(m, .03, .006, .024, 0, .444, z); K('#ff8a3c', .012, .025, .014, 0, .434, 1);
    P(p, .046, [[-.16, .27], [-.16, .405], [-.04, .41], [.07, .415], [.07, .36], [.0, .35]]); P(g, .052, [[-.18, .265], [-.18, .41], [-.155, .41], [-.155, .265]]); K(h, .012, .06, .2, .034, .36, .22); for (let i = 0; i < 5; i++) { const z = .14 + i * .04; tiang('#c23a2c', .014, [.05, .372, z], [.05, .43, z]); tiang(kuning, .0145, [.05, .352, z], [.05, .373, z]) } rel(.438, .1, .34); K(g, .03, .03, .012, 0, .456, .13);
  } else if (v == 'runduk') {
    const z = '#5d6b48', zt = '#495539'; P(z, .062, [[-.17, .25], [-.17, .4], [-.02, .405], [.05, .375], [.1, .392], [.42, .392], [.7, .385], [.7, .345], [.5, .325], [.2, .328], [.18, .27], [.16, .165], [.09, .165], [.08, .27], [.03, .3], [-.05, .29]]); P(zt, .05, [[-.13, .4], [-.13, .435], [.0, .435], [.03, .4]]); P(g, .066, [[-.195, .245], [-.195, .405], [-.168, .405], [-.168, .245]]); pelatuk();
    pipa(h, .027, .41, .07, .44); K(m, .004, .025, .1, -.027, .4, .28); tiang(m, .008, [-.02, .41, .14], [-.075, .375, .13]); S(BOLA, g, .028, .028, .028, -.08, .355, .13); P(h, .036, [[.27, .33], [.36, .33], [.365, .255], [.275, .255]]);
    tiang(h, .021, [0, .41, .44], [0, .41, .75]); tiang(h, .016, [0, .41, .75], [0, .41, 1.22]); P(g, .046, [[1.22, .385], [1.22, .435], [1.33, .435], [1.33, .385]]); for (const q of [1.245, 1.275, 1.305]) K(m, .05, .03, .01, 0, .395, q);
    for (const q of [.17, .37]) K(g, .034, .05, .024, 0, .43, q); pipa(g, .021, .5, .07, .5); tiang(g, .024, [0, .5, .42], [0, .5, .46]); pipa(g, .035, .5, .46, .56); pipa(g, .029, .5, .03, .1); pipa(kaca, .031, .5, .555, .563); pipa(kaca, .024, .5, .024, .032); tiang(h, .014, [0, .51, .27], [0, .545, .27]); tiang(h, .014, [-.045, .5, .27], [0, .5, .27]); kakiDua(.66);
  } else if (v == 'mesin') {
    const z = '#5a6245'; P(h, .078, [[.04, .345], [.04, .42], [.44, .42], [.44, .35], [.38, .325], [.08, .325]]); P(p, .07, [[.1, .42], [.12, .452], [.38, .452], [.42, .42]]); gagang(p); pelatuk(); rel(.453, .14, .36);
    B(z, .15, .16, .15, .03, .15, .33); K('#454c35', .156, .014, .156, .03, .25, .33); K(m, .02, .03, .05, .03, .306, .33); for (let i = 0; i < 6; i++) tiang(kuning, .0095, [.085 - i * .009, .31 + i * .021, .29], [.085 - i * .009, .31 + i * .021, .37]);
    P(p, .078, [[.44, .335], [.44, .392], [.66, .392], [.66, .345]]); for (const q of [.48, .53, .58, .63]) K(g, .082, .012, .024, 0, .362, q); pipa(h, .021, .415, .44, .8); K(g, .05, .014, .3, 0, .432, .6); for (let q = .47; q < .75; q += .045) K(m, .034, .006, .02, 0, .444, q); pipa(h, .017, .415, .8, 1.08); pipa(m, .013, .372, .66, .86); K(h, .04, .07, .03, 0, .355, .86); pipa(g, .025, .415, 1.08, 1.17); K(h, .012, .05, .016, 0, .43, 1.02); tiang(g, .013, [0, .5, .46], [0, .5, .58]); tiang(g, .009, [0, .43, .47], [0, .5, .47]); kakiDua(.8);
    P(p, .056, [[-.17, .265], [-.17, .42], [.04, .415], [.04, .35], [-.05, .335]]); P(g, .062, [[-.19, .26], [-.19, .425], [-.165, .425], [-.165, .26]]);
  } else if (v == 'serbu') {
    const z = '#a08a62'; P(h, .06, [[.07, .378], [.07, .424], [.1, .437], [.42, .437], [.42, .378]]); P(h, .056, [[.05, .39], [.4, .39], [.4, .335], [.36, .312], [.27, .312], [.26, .332], [.1, .332], [.05, .36]]); K(m, .004, .026, .08, -.031, .388, .29); K(g, .05, .012, .03, 0, .428, .065); gagang(p); pelatuk();
    P(p, .036, [[.28, .32], [.36, .32], [.372, .22], [.405, .115], [.335, .095], [.3, .2]]); for (const q of [.15, .19, .23]) K(g, .04, .008, .07, 0, q, .352 - q * .1 + (q < .2 ? .02 : 0)); P(z, .066, [[.42, .358], [.42, .436], [.72, .436], [.72, .365], [.7, .355]]); for (let q = .46; q < .7; q += .055) K(g, .07, .014, .034, 0, .39, q); rel(.438, .09, .71);
    pipa(h, .013, .4, .72, .93); K(h, .03, .03, .04, 0, .385, .79); pipa(g, .02, .4, .92, 1); for (const q of [.945, .965]) K(m, .042, .012, .008, 0, .394, q); K(g, .012, .045, .016, 0, .452, .69);
    K(g, .036, .022, .08, 0, .455, .24); pipa(g, .03, .502, .18, .3); pipa(kaca, .024, .502, .176, .304); tiang(g, .012, [0, .52, .24], [0, .545, .24]); pipa(g, .016, .4, .6, .72, .05); pipa('#f4ecc8', .012, .4, .718, .724, .05);
    pipa(m, .018, .395, -.08, .07); P(p, .046, [[-.16, .27], [-.16, .428], [-.03, .428], [-.01, .4], [-.03, .372], [-.09, .355], [-.12, .28]]); P(g, .05, [[-.178, .265], [-.178, .43], [-.155, .43], [-.155, .265]]);
  } else { /* perampok: senapan popor kayu; tipe berat memakai tromol dan laras panjang */
    const berat = v == 'berat', kayu = v == 'lipat' ? '#2c2a28' : '#8a5630', besi = '#3a3937', L = berat ? .2 : 0; P(besi, .056, [[.06, .34], [.06, .405], [.1, .43], [.36, .43], [.39, .41], [.39, .335], [.28, .325]]); K(m, .004, .022, .1, -.029, .385, .27); tiang(m, .007, [-.028, .4, .31], [-.06, .4, .31]); gagang(kayu); pelatuk();
    if (berat) { tiang('#4a4640', .125, [-.05, .2, .33], [.05, .2, .33]); tiang(g, .05, [-.056, .2, .33], [.056, .2, .33]); K(besi, .036, .06, .07, 0, .3, .31); kakiDua(.86) } else { P('#4b4a48', .034, [[.25, .335], [.33, .335], [.345, .25], [.385, .16], [.445, .09], [.395, .045], [.32, .12], [.275, .22]]); for (const [y, z] of [[.24, .308], [.18, .335], [.13, .366]]) K(besi, .038, .008, .064, 0, y, z, .35) }
    P(kayu, .066, [[.39, .34], [.39, .388], [.62, .384], [.62, .345], [.5, .33]]); P(kayu, .05, [[.41, .405], [.41, .447], [.58, .443], [.58, .405]]); pipa(besi, .013, .427, .58, .7); pipa(besi, .013, .393, .6, .94 + L); K(besi, .03, .06, .03, 0, .38, .7); K(besi, .012, .07, .02, 0, .39, .88 + L); K(g, .03, .008, .02, 0, .455, .88 + L); pipa(g, .019, .393, .94 + L, 1 + L); K(besi, .034, .028, .05, 0, .428, .385);
    if (v == 'lipat') { tiang(besi, .01, [0, .39, .06], [0, .375, -.16]); tiang(besi, .01, [0, .35, .06], [0, .285, -.16]); P(besi, .05, [[-.175, .26], [-.175, .39], [-.155, .39], [-.155, .26]]) } else { P(kayu, .046, [[-.16, .265], [-.16, .39], [-.02, .402], [.06, .405], [.06, .35], [.0, .345]]); P(besi, .05, [[-.175, .262], [-.175, .393], [-.155, .393], [-.155, .262]]) }
  }
}
function bagian(jenis, v) {
  const kunci = jenis + v; if (geomTokoh[kunci]) return geomTokoh[kunci]; const o = {}, buat = (n, f) => { baru(); di(0, 0); halus = true; f(); halus = false; o[n] = jadi() };
  const swat = jenis == 'swat', berat = jenis == 'berat', geng = jenis == 'geng', w = swat ? { baju: '#3d5478', celana: '#34486a' } : berat ? { baju: '#3a3833', celana: '#33312e' } : geng ? GENG[v] : SIPIL[v], kulit = KULIT[v % 3] ?? KULIT[0], rompi = swat ? '#2b333f' : berat ? '#5a5348' : '#2b2723', gelap = '#14161a';
  buat('badan', () => { B(w.celana, .37, .2, .24, 0, -.08, 0); B(swat || berat ? gelap : '#3b2a1c', .39, .07, .26, 0, .09, 0); L(w.baju, .34, .23, .47, .28, .43, 0, .13, 0); S(BOLA, w.baju, .4, .22, .27, 0, .06, 0); S(BOLA, w.baju, .5, .2, .26, 0, .44, 0); S(TAB7, swat ? w.baju : kulit, .15, .12, .15, 0, .55, 0);
    if (swat || berat) { B(rompi, .47, .4, .35, 0, .13, 0); for (const s of [-1, 1]) { B(rompi, .11, .1, .32, s * .15, .5, 0); B('#262b33', .12, .16, .08, s * .15, .16, .2); L(berat ? '#6d6557' : '#232a34', .2, .24, .14, .2, .16, s * .28, .4, 0); B('#262b33', .08, .15, .22, s * .25, .15, 0) } B('#262b33', .12, .16, .08, 0, .16, .2); B('#2f3640', .3, .07, .06, 0, .4, .19); B('#2a323d', .4, .34, .1, 0, .16, -.21); B('#2b313b', .1, .14, .09, .16, .02, -.18); B('#2b313b', .12, .12, .09, -.14, .02, -.18); B(gelap, .06, .16, .05, -.2, .42, -.18); tiang(gelap, .01, [-.2, .5, -.18], [-.25, .86, -.2]) }
    if (geng) { B(rompi, .45, .28, .32, 0, .16, 0); B('#4a3f33', .46, .06, .34, .0, .3, 0, 0, 0, .5); for (const s of [-1, 0, 1]) B('#3b352d', .1, .14, .07, s * .13, .15, .18); S(BOLA, w.baju, .34, .2, .2, 0, .44, -.13) }
    if (w.dasi) B('#8c2626', .07, .3, .03, 0, .2, .14); if (jenis == 'sipil') B('#ffffff', .2, .06, .1, 0, .5, .08) });
  buat('kepala', () => { if (swat) { S(BOLA, '#20262e', .3, .34, .32, 0, .02, 0); S(BOLA, '#4d6280', .4, .36, .43, 0, .12, -.01); B('#435673', .41, .1, .4, 0, .13, -.02); B('#232b36', .1, .06, .36, 0, .44, -.01); for (const s of [-1, 1]) { B('#1a1e24', .07, .17, .15, s * .2, .07, 0); B('#232b36', .03, .05, .26, s * .205, .25, 0) } B('#10151b', .32, .13, .1, 0, .13, .17); B('#e0a03a', .27, .085, .06, 0, .15, .2); B(kulit, .16, .05, .05, 0, .08, .15); B('#1a1e24', .12, .08, .07, 0, .29, .2); B('#3e4a5a', .14, .05, .08, 0, .37, -.2) }
    else if (berat) { S(BOLA, '#22201e', .3, .34, .32, 0, .02, 0); S(BOLA, '#6d6557', .44, .42, .46, 0, .06, 0); B('#5a5348', .34, .3, .12, 0, .04, .19); B('#0e0e10', .28, .06, .06, 0, .22, .24); for (const s of [-1, 1]) S(BOLA, '#8a8171', .05, .05, .05, s * .12, .08, .25) }
    else if (geng) { S(BOLA, '#1b1a1c', .32, .38, .34, 0, 0, 0); B(kulit, .24, .075, .06, 0, .19, .14); for (const s of [-1, 1]) B('#fff', .055, .04, .03, s * .06, .205, .165); for (const s of [-1, 1]) B('#111', .025, .04, .03, s * .055, .205, .175); B('#b0483c', .12, .035, .05, 0, .08, .155); S(BOLA, '#262427', .34, .12, .35, 0, .3, -.01) }
    else { S(BOLA, kulit, .29, .36, .31, 0, 0, 0); S(BOLA, w.rambut, .35, .26, .36, 0, .15, -.03); if (w.panjang) { S(BOLA, w.rambut, .34, .46, .2, 0, -.14, -.13); S(BOLA, w.rambut, .24, .3, .16, .03, -.26, -.15) } for (const s of [-1, 1]) B('#1c1512', .035, .045, .03, s * .065, .17, .14); B('#8d4b3a', .09, .025, .03, 0, .07, .145); B(kulit, .05, .07, .05, 0, .1, .155); for (const s of [-1, 1]) { S(BOLA, kulit, .05, .09, .07, s * .15, .11, 0); B(w.rambut, .07, .018, .03, s * .065, .235, .14) } if (w.topi) { S(KUBAH, w.topi, .39, .22, .4, 0, .24, -.01); B(w.topi, .28, .03, .2, 0, .25, .24) } } });
  const sr = swat || berat ? gelap : geng ? '#2a2320' : null; for (const [n, s] of [['kiri', 1], ['kanan', -1]]) buat('l' + n, () => lengan(w.baju, s, kulit, sr));
  /* poros di bahu: popor menempel bahu kanan, laras setinggi mata, siku kanan rapat, tangan kiri menopang laras */
  buat('senjata', () => { const a = w.baju, t = sr || kulit, tz = { smg: .55, mesin: .65, gentel: .63 }[v] ?? .68; dasar.setPosition(0, -.46, 0);
    const kecil = ['pistol', 'revolver', 'otomatis'].includes(v), pisau = v == 'pisau'; /* pistol: dua tangan lurus ke depan; pisau: kanan memegang, kiri menjaga */
    for (const [bahu, siku, tangan] of kecil ? [[[-.27, .45, .02], [-.27, .25, .28], [-.05, .45, .52]], [[.26, .45, .05], [.22, .24, .3], [.0, .43, .53]]] : pisau ? [[[-.27, .45, .02], [-.38, .2, .14], [-.17, .36, .42]], [[.26, .45, .05], [.33, .2, .2], [.1, .42, .34]]] : [[[-.27, .45, .02], [-.31, .18, .1], [-.13, .45, .235]], [[.26, .45, .05], [.17, .26, .36], [-.115, .525, tz]]]) { S(BOLA, a, .2, .2, .2, bahu[0], bahu[1] - .09, bahu[2]); tiang(a, .08, bahu, siku); S(BOLA, a, .15, .15, .15, siku[0], siku[1] - .075, siku[2]); tiang(a, .066, siku, tangan); B(t, .11, .12, .13, tangan[0], tangan[1] - .05, tangan[2]) }
    dasar.setPosition(...(kecil ? [-.045, -.25, .37] : pisau ? [-.17, -.25, .26] : [-.13, -.25, .1]));
    modelSenjata(swat ? v : berat ? 'berat' : v == 3 ? 'lipat' : 'ak') });
  buat('paha', () => { S(BOLA, w.celana, .2, .2, .2, 0, -.1, 0); S(BOLA, w.celana, .225, .4, .23, 0, -.32, .005); tiang(w.celana, .092, [0, -.02, 0], [0, -.42, .01], .092); if (swat || berat) { B('#1d2229', .05, .2, .16, .11, -.3, 0); B(gelap, .22, .03, .22, 0, -.2, 0) } });
  buat('betis', () => { S(BOLA, w.celana, .17, .17, .17, 0, -.085, 0); S(BOLA, w.celana, .175, .32, .19, 0, -.27, -.02); tiang(w.celana, .07, [0, 0, 0], [0, -.38, -.01]); if (swat || berat) B('#15181d', .15, .17, .09, 0, -.09, .07); B(swat || berat ? '#14161a' : geng ? '#5a4331' : '#3a2a20', .145, .14, .16, 0, -.41, -.01) });
  buat('sepatu', () => { const s = swat || berat ? '#14161a' : geng ? '#5a4331' : '#3a2a20'; B(s, .15, .11, .17, 0, -.04, -.01); B(s, .15, .09, .29, 0, -.05, .05); B('#0c0d0f', .16, .035, .31, 0, -.065, .05) });
  buat('perisai', () => { B('#1c232c', .72, 1.18, .07, .29, -.52, .62); B('#2f3b4a', .62, 1.06, .05, .29, -.46, .66); B('#9ec4d2', .4, .2, .05, .29, .34, .67); B('#e8ecef', .46, .12, .02, .29, .02, .69) });
  buat('tas', () => { dasar.makeRotationY(0).setPosition(0, .12, -.36); kantong() });
  return geomTokoh[kunci] = o;
}
const jepit = v => Math.max(0, Math.min(1, v));
class Tokoh {
  constructor(jenis, v = 0, regu = null) {
    this.jenis = jenis; this.bayang = !!regu?.bayang; const G = bagian(jenis, v), m = this.m = new T.MeshPhongMaterial({ vertexColors: true, specular: '#3a3f46', shininess: 22 }), g = this.g = new T.Group(), a = this.atas = new T.Group(), mesh = (n, p, x = 0, y = 0, z = 0) => { const o = new T.Mesh(G[n], m); o.castShadow = true; o.position.set(x, y, z); p.add(o); return o };
    g.rotation.order = this.atas.rotation.order = 'YXZ'; this.pinggul = new T.Group(); g.add(this.pinggul); this.pinggul.add(a); mesh('badan', a); this.kepala = mesh('kepala', a, 0, .62, .01); this.lk = mesh('lkiri', a, .27, .46, 0); this.ln = mesh('lkanan', a, -.27, .46, 0); this.sj = mesh('senjata', a, 0, .46, 0); this.tas = mesh('tas', a); this.tas.visible = false;
    this.kaki = [1, -1].map(s => { const p = mesh('paha', this.pinggul, s * .11, -.02, 0), b = mesh('betis', p, 0, -.42, 0); return [p, b, mesh('sepatu', b, 0, -.42, 0)] });
    this.sj.visible = jenis != 'sipil'; this.lk.visible = this.ln.visible = !this.sj.visible; if (jenis == 'swat' && !regu?.bayang) stiker('SWAT', .39, .15, 0, .36, -.268, 0, PI, {}, a, new T.Matrix4());
    if (regu) { /* tanda peran di helm, lengan, dan punggung; perlengkapan ikut terlihat */
      const A = geomTokoh['A' + regu.warna + regu.alat + regu.medis] ??= (() => { baru(); di(0, 0); halus = true; const w = regu.warna, ada = k => regu.alat.includes(k); B(w, .13, .05, .4, 0, 1.03, -.01); for (const s of [-1, 1]) B(w, .06, .1, .17, s * .33, .4, 0); if (ada('rompi')) { B('#39434f', .52, .3, .42, 0, .1, 0); B('#39434f', .3, .12, .3, 0, .52, .02); B('#39434f', .34, .2, .1, 0, -.12, .19) } if (regu.medis || ada('medis')) { B('#e9e6de', .3, .26, .14, 0, -.12, -.3); B('#c5302a', .18, .06, .02, 0, -.02, -.375); B('#c5302a', .06, .18, .02, 0, -.08, -.375) } if (ada('peluru')) for (const s of [-1, 1]) B('#6a6a3c', .14, .2, .16, s * .3, -.05, .06); if (ada('kejut')) for (const s of [-1, 1]) { S(TAB7, '#9aa3ab', .08, .16, .08, s * .12, .3, .22); B('#d8a02c', .06, .03, .06, s * .12, .46, .22) } halus = false; return jadi() })(), o = new T.Mesh(A, m); o.castShadow = true; a.add(o); if (regu.alat.includes('perisai')) mesh('perisai', a) }
    if (regu?.bayang) { m.transparent = true; m.opacity = .42; m.color.set('#a8efff'); m.emissive.set('#1f7f9c'); m.depthWrite = true; g.traverse(o => { o.castShadow = false }) }
    g.scale.setScalar(jenis == 'berat' ? 1.22 : 1.06); this.f = R() * 6; this.t = 0; this.laju = 0; this.jatuh = 0; this.hentak = 0; this.tebas = 0; this.kilat = 0; this.pose = ''; this.sikap = ''; this.intip = false; this.siap = false; this.miring = 0; this.sg = 0; this.turun = 0; this.badan = 0; this.kakiA = 0; this.jt = R() * .4 - .2;
  }
  /* dua ruas kaki (.42 + .42) dihitung dari letak telapak: z ke depan, angkat = tinggi dari tanah, jinjit = tumit terangkat */
  injak(i, z, angkat = 0, jinjit = 0, buka = .1) {
    const [p, b, k] = this.kaki[i], H = this.pinggul.position.y - .02 - (.068 + angkat + Math.sin(jinjit) * .15), d = Math.min(.835, Math.hypot(z, H)), a = Math.acos(d / .84), t = Math.atan2(-z, H) - a;
    p.rotation.set(t, 0, i ? -buka : buka); b.rotation.x = 2 * a; k.rotation.x = jinjit - t - 2 * a;
  }
  /* laju m/detik; arahA = arah badan atas; geraA = arah langkah */
  gambar(dt, x, z, arahA, gerakA, laju) {
    this.t += dt; this.laju += (laju - this.laju) * Math.min(1, dt * 12); const am = Math.min(1, this.laju / 3.5), bungkam = this.pose == 'ikat' || this.pose == 'nyerah';
    let beda = Math.atan2(Math.sin(gerakA - arahA), Math.cos(gerakA - arahA)), mundur = Math.abs(beda) > 1.9; if (this.laju < .3) beda = 0, mundur = false; else if (mundur) beda = Math.atan2(Math.sin(beda + PI), Math.cos(beda + PI));
    const sel = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)); this.badan += sel(this.badan, arahA) * Math.min(1, dt * 14); this.kakiA += (beda - this.kakiA) * Math.min(1, dt * 10); this.f += dt * this.laju * 2.7 * (mundur ? -1 : 1);
    const g = this.g, s = Math.sin(this.f), c = Math.cos(this.f), nafas = Math.sin(this.t * 2.2) * .008; g.position.set(x, 0, z); g.rotation.y = this.badan + this.kakiA; this.atas.rotation.y = -this.kakiA;
    this.hentak = Math.max(0, this.hentak - dt * 9); this.kilat = Math.max(0, this.kilat - dt * 6); if (!this.bayang) this.m.emissive.setRGB(this.kilat * .32, this.kilat * .2, this.kilat * .14);
    if (bungkam) { this.pinggul.position.y += (.53 - this.pinggul.position.y) * Math.min(1, dt * 9 + (dt == 0)); for (const [p, b] of this.kaki) { p.rotation.x = -.05; b.rotation.x = 1.55 } for (const k of this.kaki) k[2].rotation.x = 1.2; const u = this.pose == 'nyerah'; this.lk.rotation.set(u ? -2.6 : .75, 0, u ? -.5 : -.35); this.ln.rotation.set(u ? -2.6 : .75, 0, u ? .5 : .35); this.atas.rotation.x = u ? 0 : .16; this.kepala.rotation.x = u ? .2 : .25 + Math.sin(this.t * 1.3) * .08 }
    else {
      /* sikap: siaga = kaki kiri di depan, lutut ditekuk, badan condong dari pinggul; berlindung = berlutut kanan; mengintip di sudut = kuda-kuda dalam */
      const pegang = this.sj.visible, cep = Math.min(1, dt * 11), lindung = !this.jatuh && this.pose == '' && this.laju < .6 ? this.sikap : '', ahli = this.jenis == 'geng' ? .55 : 1; this.sg += ((this.siap && pegang ? ahli : 0) - this.sg) * cep; this.turun += ((lindung == 'jongkok' ? this.intip ? .6 : 1 : 0) - this.turun) * cep;
      const sg = this.sg, k = this.turun, diam = 1 - am, dalam = lindung == 'sandar' && this.intip ? diam : 0, langkah = (.44 - .1 * sg) * am, campur = (a, b, t) => a + (b - a) * t;
      this.pinggul.position.y = campur(.925 - .07 * sg - .05 * dalam - (.075 - .05 * Math.abs(c)) * am * (1 - sg * .6), .5, k) + nafas;
      [s, -s].forEach((v, i) => { const maju = i ? -c : c, tegak = pegang ? i ? -.1 - .15 * sg - .2 * dalam : .08 + .13 * sg + .08 * dalam : 0; this.injak(i, campur(tegak * diam + v * langkah, i ? -.47 : .36, k), Math.max(0, maju) * (.16 - .06 * sg) * am * (1 - k), campur(Math.max(0, -v) * .55 * am + (i ? (.2 * sg + .35 * dalam) * diam : 0), i ? 1.1 : 0, k), .1 + .05 * sg * diam) });
      const lari = !this.siap && this.laju > 2, condong = campur(.04 + .15 * sg + .1 * dalam + am * (.16 - .08 * sg), this.intip ? .15 : .34, k); this.atas.rotation.x = condong - this.hentak * .025; this.lk.rotation.set(s * .85 * am, 0, .08); this.ln.rotation.set(-s * .85 * am, 0, -.08);
      /* laras: rata saat membidik, serong ke bawah saat siaga, menyilang dada saat berlari, tegak saat bersandar */
      this.sj.position.z = -this.hentak * .07; this.sj.position.y = .46 + nafas + Math.abs(s) * .01 * am * (1 - sg); this.sj.rotation.x += ((lindung == 'sandar' && !this.intip ? -.95 : this.siap ? -condong : k > .5 ? .05 : lari ? .4 : .6) - this.hentak * .05 - this.sj.rotation.x) * cep; this.sj.rotation.y += ((lari ? .5 : this.siap ? 0 : .15) - this.sj.rotation.y) * cep;
      /* kepala tetap menatap ke depan; saat membidik pipi menempel popor */
      this.kepala.rotation.x = -condong * .85 + .1 * sg; this.kepala.position.x = pegang ? -.035 * sg : 0; this.kepala.position.z = .01 + .03 * sg; this.serong = -this.miring * .2 * dalam }
    if (this.tebas > 0) { this.tebas = Math.max(0, this.tebas - dt * 3.2); const k = Math.sin(this.tebas * PI); this.sj.rotation.y = (this.tebas - .5) * -2.4 * k; this.sj.position.z = .28 * k; this.atas.rotation.x += .22 * k }
    if (this.pose == 'pusing') { this.kepala.rotation.z = Math.sin(this.t * 7) * .3; this.atas.rotation.x = .35; this.atas.rotation.z = Math.sin(this.t * 4) * .15 } else { const m = bungkam ? 0 : this.serong || 0; this.atas.rotation.z += (m - this.atas.rotation.z) * Math.min(1, dt * 11); this.kepala.rotation.z = -this.atas.rotation.z + (bungkam ? 0 : .12 * this.sg) }
    if (this.jatuh) { this.jatuh = Math.min(1, this.jatuh + dt * 3); const j = this.jatuh * this.jatuh; g.rotation.x = -PI / 2 * j * .97; g.rotation.z = this.jt * j; g.position.y = .17 * j; this.lk.rotation.set(-.6 * j, 0, 1.3 * j); this.ln.rotation.set(-.2 * j, 0, -1.1 * j); this.kaki[0][0].rotation.set(-.35 * j, 0, .25); this.kaki[1][0].rotation.set(.05, 0, -.2); this.kaki[0][1].rotation.x = .8 * j; this.kaki[1][1].rotation.x = .1; for (const k of this.kaki) k[2].rotation.x = .4 * j }
  }
  /* tukar model senjata; laras terangkat dari bawah saat dicabut */
  pegang(v) { const g = bagian('swat', v).senjata; if (this.sj.geometry == g) return; this.sj.geometry = g; this.sj.rotation.x = 1.1 }
  bangun() { this.jatuh = 0; this.g.rotation.x = this.g.rotation.z = 0; this.kaki.forEach(([p]) => p.rotation.set(0, 0, 0)); this.sj.visible = true; this.lk.visible = this.ln.visible = false }
  tanganKosong() { this.sj.visible = false; this.lk.visible = this.ln.visible = true }
}

/* bangun satu peta; hasilnya data awal tokoh + benda pejal */
function bangunPeta(n) {
  benih = 11 + n; peta = { grup: new T.Group(), pejal: [], ao: [], lampu: [], potong: {}, bangun: true };
  const data = [petaKemah, petaBank, ...PETA_BARU][n](); peta.bangun = false;
  for (const k in peta.potong) { wadah = peta.potong[k]; const m = new T.Mesh(jadi(), M_DUNIA); m.castShadow = m.receiveShadow = true; peta.grup.add(m) } peta.potong = null;
  return Object.assign(peta, data);
}
