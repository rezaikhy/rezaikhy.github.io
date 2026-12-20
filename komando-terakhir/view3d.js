/* Mesin gambar 3D low-poly isometrik untuk Komando Terakhir.
   Hanya menggambar: semua aturan permainan ada di index.html. Satuan dunia = piksel peta (x ke X, y ke Z). */
window.View3D = function (cv, MW, MH) {
'use strict';
const T3 = THREE, EL = .82, SE = Math.sin(EL), CE = Math.cos(EL), Q = Math.SQRT1_2, TAU = Math.PI * 2;
const ren = new T3.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
ren.shadowMap.enabled = true; ren.shadowMap.type = T3.PCFShadowMap;
const scene = new T3.Scene(), camera = new T3.OrthographicCamera(-1, 1, 1, -1, 1, 3400);
const hemi = new T3.HemisphereLight('#ffffff', '#555544', 1.5), sun = new T3.DirectionalLight('#ffffff', 2);
sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0012; sun.shadow.normalBias = .6;
scene.add(hemi, sun, sun.target);
sun.shadow.autoUpdate = false; let tick = 0;
/* kamera orang ketiga; kabut selalu terpasang (jauh sekali di tampilan atas) supaya material tidak dibangun ulang */
const persp = new T3.PerspectiveCamera(60, 1, 2, 1100), v3 = new T3.Vector3(), sinar3 = new T3.Raycaster(), langit = new T3.Color();
scene.fog = new T3.Fog('#000', 5000, 6000);
let jauh = 1, naikH = 0, dongak = 0; /* jarak kamera untuk kendaraan, tinggi helikopter, dan bidikan naik-turun */
let aktif = camera, tiga = false, arah = -.8, jd = 62, jt = 34, bgZona = null;
let vw = 1, vh = 1, k = 4, cx = 0, cz = 0, world = null, quality = 2;
const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const cols = {}, lin = h => cols[h] ??= new T3.Color(h).toArray();

/* ---------- geometri dasar ---------- */
const flat = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q };
const BOX = flat(new T3.BoxGeometry(1, 1, 1)), CYL = flat(new T3.CylinderGeometry(.5, .5, 1, 8)), CONE = flat(new T3.ConeGeometry(.5, 1, 7)),
  TAPER = flat(new T3.CylinderGeometry(.5, .7, 1, 4).rotateY(Math.PI / 4)), ICO = flat(new T3.IcosahedronGeometry(.5, 1)), ROCK = flat(new T3.IcosahedronGeometry(.5, 0));
const PRISM = (() => { const a = [-.5, 0, .5], b = [.5, 0, .5], c = [0, 1, .5], d = [-.5, 0, -.5], e = [.5, 0, -.5], f = [0, 1, -.5], g = new T3.BufferGeometry();
  g.setAttribute('position', new T3.Float32BufferAttribute([a, b, c, e, d, f, b, e, f, b, f, c, d, a, c, d, c, f].flat(), 3)); g.computeVertexNormals(); return g })();

/* ---------- dunia statis: satu mesh besar berwarna per titik ---------- */
let acc, base = new T3.Matrix4();
const m1 = new T3.Matrix4(), v1 = new T3.Vector3(), v2 = new T3.Vector3(), q1 = new T3.Quaternion(), e1 = new T3.Euler(), UP = new T3.Vector3(0, 1, 0);
const nm = new T3.Matrix3();
/* dihitung langsung tanpa menyalin geometri: peta terbesar memanggilnya puluhan ribu kali */
function geo(g, col, mat) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, e = mat.elements, m = nm.getNormalMatrix(mat).elements, c = lin(col), j = rand(.94, 1.06), r = c[0] * j, h = c[1] * j, b = c[2] * j, P = acc.p, N = acc.n, C = acc.c;
  for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], u = n[i], v = n[i + 1], w = n[i + 2], X = m[0] * u + m[3] * v + m[6] * w, Y = m[1] * u + m[4] * v + m[7] * w, Z = m[2] * u + m[5] * v + m[8] * w, l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1);
    P.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); N.push(X * l, Y * l, Z * l); C.push(r, h, b) }
}
/* y = dasar benda */
const S = (g, col, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => geo(g, col, m1.compose(v1.set(x, y + h / 2, z), q1.setFromEuler(e1.set(rx, ry, rz)), v2.set(w, h, d)).premultiply(base));
const B = (...a) => S(BOX, ...a);
const roof = (col, w, h, d, x, y, z, ry = 0) => geo(PRISM, col, m1.compose(v1.set(x, y, z), q1.setFromEuler(e1.set(0, ry, 0)), v2.set(w, h, d)).premultiply(base));
function strut(col, r, x0, y0, z0, x1, y1, z1) { const a = new T3.Vector3(x0, y0, z0), b = new T3.Vector3(x1, y1, z1), d = b.clone().sub(a), l = d.length(); geo(CYL, col, m1.compose(a.add(b).multiplyScalar(.5), q1.setFromUnitVectors(UP, d.normalize()), v2.set(r * 2, l, r * 2)).premultiply(base)) }
/* dunia dibagi per petak 420 supaya bagian di luar layar tidak ikut digambar */
let petak = {};
const at = (x, z, ry = 0) => { acc = petak[Math.floor(x / 420) + '_' + Math.floor(z / 420)] ??= { p: [], n: [], c: [] }; return base.makeRotationY(ry).setPosition(x, 0, z) };
const DOM = flat(new T3.SphereGeometry(.5, 12, 6, 0, TAU, 0, Math.PI / 2));

function house(w, d, kind) {
  const h = rand(34, 42), wall = pick(['#8f8a78', '#a39a80', '#7f8478', '#9a8468', '#85807c']), X = w / 2, Z = d / 2;
  B(wall, w, h, d, 0, 0, 0); B('#55534a', w + 1.2, 3, d + 1.2, 0, 0, 0);
  if (kind) { const r = '#5c5b54'; B(r, w, 1, d, 0, h, 0); for (const [a, b, x, z] of [[w + 2, 3, 0, Z], [w + 2, 3, 0, -Z], [3, d + 2, X, 0], [3, d + 2, -X, 0]]) B('#77756a', a, 5, b, x, h - 1, z);
    for (let i = 0; i < w / 34; i++) { const x = rand(-X + 10, X - 10), z = rand(-Z + 9, Z - 9); B('#8d8c82', 12, 7, 9, x, h + 1, z); S(CYL, '#4a4a45', 6, 1, 6, x, h + 8, z) } if (Math.random() < .5) { S(CYL, '#6b5946', 13, 13, 13, -X + 13, h + 4, -Z + 13); S(CONE, '#4e4236', 15, 6, 15, -X + 13, h + 17, -Z + 13) } }
  else { const r = pick(['#6d4a3c', '#4f5551', '#5f4f42', '#70493a']); roof(r, d + 9, 19, w + 7, 0, h, 0, Math.PI / 2); B('#4a443c', w + 7, 1.6, d + 9, 0, h - 1, 0); B('#75594a', 7, 15, 7, -X + 14, h + 5, -Z + 14) }
  /* muka +z dan +x yang terlihat kamera */
  const win = (x, z, side) => { const lit = Math.random() < .16, b = Math.random() < .35, o = side ? [1, 10, 11] : [11, 10, 1]; B('#c2baa2', o[0] + (side ? 0 : 2), 12, o[2] + (side ? 2 : 0), x, 14, z); B(lit ? '#e8c270' : '#252b2d', o[0] + .6, 10, o[2] + .6 * !side, x, 15, z); if (b) for (const y of [17, 21]) B('#6d5338', side ? 2.4 : 15, 2.4, side ? 15 : 2.4, x, y, z, 0, side ? .12 : 0, side ? 0 : .12) };
  for (let x = -X + 11; x < X - 8; x += 19) if (Math.abs(x) > 12) win(x, Z, 0);
  for (let z = -Z + 13; z < Z - 8; z += 21) win(X, z, 1);
  B('#c2baa2', 14, 23, 1.6, 0, 0, Z); B(pick(['#5a3d2b', '#39504a', '#6b2f27']), 11, 21, 2.4, 0, 0, Z); B('#8a867a', 17, 1.5, 7, 0, 0, Z + 3);
  if (kind) { const c = pick(['#7d3a30', '#44605e', '#8a6a36']), n = Math.round((w - 6) / 8); for (let i = 0; i < n; i++) B(i % 2 ? '#b8b09a' : c, 8, 1.4, 12, -X + 7 + i * 8, 26, Z + 5, 0, .32) }
}
function car(c, dir = 0) {
  for (const [x, z] of [[-10, 6.5], [10, 6.5], [-10, -6.5], [10, -6.5]]) { S(CYL, '#191a19', 6.4, 3, 6.4, x, 1.6, z, 0, Math.PI / 2); S(CYL, '#77766f', 3, 3.2, 3, x, 1.6, z, 0, Math.PI / 2) }
  B(c, 33, 5.2, 14, 0, 2.6, 0); S(TAPER, '#23292b', 21, 5.4, 15.5, -2, 7.6, 0); B(c, 14, 1, 11, -2, 12.6, 0); B(c, 1.2, 5, 11.6, -2, 7.8, 0);
  for (const z of [4.6, -4.6]) { B('#d8cfa6', .8, 1.8, 3, 16.6, 5, z); B('#7a241c', .8, 1.8, 3, -16.6, 5, z) } B('#2a2b29', 1.4, 1.6, 14.4, 16.6, 2.6, 0); B('#2a2b29', 1.4, 1.6, 14.4, -16.6, 2.6, 0);
  if (Math.random() < .5) { B('#6b4a34', 6, 3, 14.3, rand(-8, 8), 3.2, 0); B('#3a3a36', 9, .6, 8, 11, 7.9, rand(-1, 1), .2) }
}
function tree(dark) { const h = rand(.85, 1.2), a = dark ? ['#3c5140', '#445b45', '#34483a'] : ['#566846', '#60734d', '#4b5c3f']; S(CYL, '#4a3b2d', 4, 16 * h, 4, 0, 0, 0);
  if (dark) for (let i = 0; i < 3; i++) S(CONE, a[i], (27 - i * 7) * h, 19 * h, (27 - i * 7) * h, 0, (10 + i * 11) * h, 0, rand(0, 3));
  else { S(ICO, a[0], 27 * h, 22 * h, 27 * h, 0, 13 * h, 0, rand(0, 3)); S(ICO, a[1], 19 * h, 18 * h, 19 * h, 5, 24 * h, -3, rand(0, 3)); S(ICO, a[2], 16 * h, 14 * h, 16 * h, -7, 20 * h, 5, rand(0, 3)) } }
const bush = () => { S(ROCK, '#52634a', rand(9, 14), rand(7, 10), rand(9, 14), 0, -1, 0, rand(0, 3)); S(ROCK, '#5c6e50', 8, 7, 8, 5, -1, 3, rand(0, 3)) };
/* penanda Kota Ambon, disederhanakan */
const jendela = (w, z, y, h, n, c = '#2b3a3d') => { for (let i = 0; i < n; i++) B(c, w / n * .45, h, 1.4, -w / 2 + w / n * (i + .5), y, z) };
const AMBON = {
  masjid() { const c = '#b9baa9', h = '#3f6f5c'; B('#8a8778', 158, 3, 126, 0, 0, 0); B(c, 146, 36, 112, 0, 3, -2); B('#a7a897', 149, 3, 115, 0, 37, -2); B(c, 84, 16, 72, 0, 40, -4); S(CYL, '#a7a897', 64, 8, 64, 0, 56, -4); S(DOM, h, 66, 38, 66, 0, 64, -4); S(CYL, '#c9a34a', 2, 14, 2, 0, 100, -4); S(ICO, '#c9a34a', 5, 5, 5, 0, 112, -4);
    for (const [x, z] of [[-62, 44], [62, 44], [62, -48], [-62, -48]]) { S(CYL, c, 18, 8, 18, x, 40, z); S(DOM, h, 19, 12, 19, x, 48, z) }
    for (let i = 0; i < 9; i++) { B('#2f4a42', 9, 20, 1.6, -60 + i * 15, 3, 54.4); S(CYL, '#2f4a42', 9, 1.6, 9, -60 + i * 15, 22, 54.2, 0, Math.PI / 2) } for (let i = 0; i < 6; i++) B('#2f4a42', 1.6, 18, 9, 73.4, 6, -46 + i * 17);
    S(CYL, c, 15, 104, 15, -66, 0, 54); S(CYL, '#a7a897', 21, 3, 21, -66, 70, 54); S(CYL, '#a7a897', 21, 3, 21, -66, 100, 54); S(CYL, c, 11, 12, 11, -66, 103, 54); S(DOM, h, 15, 13, 15, -66, 115, 54) },
  gereja() { const c = '#b7b2a2', a = '#4c5a63'; B('#8a8778', 158, 3, 110, 0, 0, 0); B(c, 140, 40, 84, 0, 3, -6); roof(a, 94, 34, 148, 0, 43, -6, Math.PI / 2); B(c, 34, 78, 30, 0, 3, 42); B('#9b9686', 37, 3, 33, 0, 62, 42); S(TAPER, a, 26, 34, 26, 0, 81, 42); B('#d9d3bf', 2, 18, 2, 0, 113, 42); B('#d9d3bf', 10, 2, 2, 0, 124, 42);
    B('#4a3325', 14, 24, 2, 0, 3, 57); B('#3b5560', 10, 22, 2, 0, 36, 57); for (const x of [-58, -42, -26, 26, 42, 58]) { B('#3b5560', 8, 22, 1.6, x, 12, 36.4); B('#86a3ab', 2.4, 20, 1.8, x - 2, 13, 36.5) } for (let i = 0; i < 4; i++) B('#3b5560', 1.6, 22, 8, 70.4, 12, -36 + i * 20) },
  patung() { B('#7d796b', 30, 6, 30, 0, 0, 0); B('#8f8a7a', 21, 22, 21, 0, 6, 0); B('#c9c2a8', 13, 8, .8, 0, 13, 10.8); const b = '#5d4b33'; S(CYL, b, 5, 12, 5, -2.4, 28, 1); S(CYL, b, 5, 12, 5, 2.6, 28, -1); S(TAPER, b, 9, 13, 7, 0, 39, 0); S(ICO, b, 7, 8, 7, 0, 51, 0); strut(b, 1.5, 5, 49, 0, 10, 58, 2); strut('#a8aaa2', .8, 10, 56, 2, 14, 74, 2); strut(b, 1.5, -5, 49, 0, -9, 42, 4); B('#6b2f27', 5, 13, 2, -9, 35, 6) },
  huruf(p, w) { B('#6b675a', 118, 4, 12, 0, 0, 0); [...'AMBON'].forEach((h, i) => w.kisi[h].forEach((b, y) => [...b].forEach((v, x) => { if (+v) B(i % 2 ? '#cfcabb' : '#9c3527', 6.2, 5.2, 6, -50 + i * 23 + x * 6, 24 - y * 5, 0) }))) },
  kantor() { const c = '#aaa28c'; B('#8a8778', 222, 3, 78, 0, 0, 0); B(c, 208, 46, 58, 0, 3, -6); B('#6d4035', 216, 5, 66, 0, 49, -6); B('#7d5044', 120, 8, 40, 0, 54, -6); for (let i = 0; i < 13; i++) B('#c9c3ae', 4, 46, 4, -102 + i * 17, 3, 28); for (const y of [9, 30]) jendela(200, 23.6, y, 12, 12); B('#4a3325', 18, 20, 2, 0, 3, 24.4); for (let i = 0; i < 3; i++) B('#2b3a3d', 1.4, 12, 9, 104.4, 28, -24 + i * 18); S(CYL, '#b9b5a3', 1.6, 40, 1.6, 0, 58, 10); B('#a3382a', 15, 4.4, .6, 8, 92, 10); B('#d9d5c8', 15, 4.4, .6, 8, 87.6, 10) },
  gong() { S(CYL, '#85816f', 78, 4, 46, 0, 0, 0); S(CYL, '#97927f', 62, 4, 36, 0, 4, 0); for (const x of [-25, 25]) B('#6b2f27', 5, 50, 5, x, 8, 0); B('#7a3a30', 66, 5, 7, 0, 56, 0); S(CYL, '#b98f35', 42, 3.4, 42, 0, 32, 0, 0, Math.PI / 2); S(CYL, '#8f6c25', 34, 4, 34, 0, 32, 0, 0, Math.PI / 2); S(CYL, '#d0a848', 13, 7, 13, 0, 31, 1, 0, Math.PI / 2) },
  hanggar() { const c = '#8f9aa0', d = '#6f7a80'; B(c, 190, 34, 78, 0, 0, -2); S(CYL, '#9aa5a9', 78, 190, 66, 0, 34, -2, 0, 0, Math.PI / 2); for (let i = -2; i < 3; i++) S(CYL, d, 80, 4, 68, i * 44, 34, -2, 0, 0, Math.PI / 2); B('#262d31', 116, 34, 2, 0, 0, 37.4); for (let x = -50; x <= 50; x += 20) B('#39444a', 2, 34, 3, x, 0, 37.8); B('#c9a34a', 120, 4, 3, 0, 34, 38) },
  parkir() { const c = '#d6d8d3'; S(CYL, c, 18, 134, 18, -6, 16, 0, 0, 0, Math.PI / 2); S(ICO, c, 30, 18, 18, 61, 25, 0); S(CONE, c, 18, 30, 18, -88, 25, 0, 0, 0, Math.PI / 2); B('#3f6f9f', 128, 3, 18.6, -6, 23, 0); S(ICO, '#1f2b31', 14, 8, 14, 64, 30, 0); for (const z of [1, -1]) { B(c, 34, 3, 56, -4, 19, z * 30); S(CYL, '#9aa0a2', 10, 20, 10, 8, 14, z * 22, 0, 0, Math.PI / 2); B(c, 16, 2, 24, -74, 26, z * 12); B('#23292b', 4, 14, 4, -10, 2, z * 10); S(CYL, '#191a19', 9, 5, 9, -10, 4, z * 13, Math.PI / 2) } B('#b9382b', 22, 30, 3, -78, 30, 0, 0, 0, -.3); for (let i = 0; i < 11; i++) B('#22303a', 5, 4, 18.4, -52 + i * 9, 29, 0); B('#23292b', 3, 14, 3, 48, 4, 0) },
  terminal() { const c = '#c9c3ae'; B('#8a8778', 352, 3, 80, 0, 0, 0); B(c, 340, 40, 62, 0, 3, -4); B('#6d4035', 352, 6, 72, 0, 43, -4); B('#7d5044', 250, 8, 46, 0, 49, -4); for (let i = 0; i < 18; i++) B('#5f8796', 13, 26, 2, -154 + i * 18, 8, 28); for (let i = 0; i < 19; i++) B('#b9b39e', 3, 40, 4, -163 + i * 18, 3, 29); B('#4a3325', 30, 24, 3, 0, 3, 29); B('#2b3236', 112, 10, 3, 0, 44, 33) },
  atc() { const c = '#c2bdae'; S(CYL, '#8a8778', 56, 4, 44, 0, 0, 0); S(CYL, c, 20, 96, 20, 0, 4, 0); for (const y of [34, 68]) S(CYL, '#a3382a', 21, 6, 21, 0, y, 0); S(CYL, '#59636a', 34, 5, 34, 0, 100, 0); S(CYL, '#5f8796', 40, 16, 40, 0, 105, 0); S(CYL, '#59636a', 46, 5, 46, 0, 121, 0); S(CYL, '#d9d5c8', 2, 22, 2, 0, 126, 0); S(ICO, '#a3382a', 5, 5, 5, 0, 150, 0) },
  kios(p) { const c = { '#b5452f': '#8d3f2e', '#3f7f8f': '#41707a', '#c9972f': '#a07c2e', '#6d7d4b': '#5f6f43', '#5b5f78': '#50546b' }[p.a[0]]; for (const x of [-20, 20]) for (const z of [-11, 11]) B('#4a3b2d', 1.6, z > 0 ? 20 : 25, 1.6, x, 0, z); for (let i = 0; i < 6; i++) B(i % 2 ? '#a9a491' : c, 7.6, 1, 29, -19 + i * 7.6, 22, 0, 0, .18); B('#6f5238', 38, 8, 11, 0, 0, 5); for (let i = 0; i < 7; i++) S(ICO, pick(['#a3382a', '#b8772a', '#6a8a3a', '#b98f35']), 5, 4, 5, -15 + i * 5, 8, rand(2, 8)) },
  angkot(p) { const c = { '#3f7f5a': '#3b6650', '#3f6f9f': '#3d5a75', '#c9972f': '#95762f' }[p.a[0]]; for (const [x, z] of [[-10, 6.5], [10, 6.5], [-10, -6.5], [10, -6.5]]) S(CYL, '#191a19', 6.4, 3, 6.4, x, 1.6, z, 0, Math.PI / 2); B(c, 32, 7, 14, 0, 3, 0); B('#b9b5a3', 32.3, 1.2, 14.3, 0, 8, 0); B('#23292b', 29, 5, 14.2, -1, 10, 0); B(c, 30, 2, 14, -1, 15, 0); for (const x of [-15, -5, 5]) B(c, 1.6, 5, 14.5, x, 10, 0); B('#d8cfa6', .8, 2, 3, 16.2, 5, 4.6); B('#d8cfa6', .8, 2, 3, 16.2, 5, -4.6) },
  palem() { const h = rand(34, 44), a = rand(0, TAU), x = Math.cos(a) * 5, z = Math.sin(a) * 5; strut('#5f4c37', 1.7, 0, 0, 0, x * .4, h * .55, z * .4); strut('#6b5740', 1.4, x * .4, h * .5, z * .4, x, h, z); for (let i = 0; i < 7; i++) { const t = a + i / 7 * TAU, c = pick(['#4f6b3a', '#5c7a43', '#456033']), u = Math.cos(t), w = Math.sin(t); strut(c, 1.9, x, h, z, x + u * 10, h + 3, z + w * 10); strut(c, 1.5, x + u * 9, h + 3, z + w * 9, x + u * 18, h - 5, z + w * 18) } S(ICO, '#6b5031', 5, 4, 5, x, h - 4, z) }
};
const P3 = {
  house: p => house(p.tw * 16 - 5, p.th * 16 - 6, p.a[2]), car: p => car({ '#b5452f': '#743a2e', '#4a7488': '#435860', '#cfc7ae': '#96927f', '#c9972f': '#8d7236', '#5a6158': '#484d47' }[p.a[0]] || '#555'),
  tree: p => tree(p.a[0] == '#3f6b3a'),
  dead() { strut('#43382d', 2, 0, 0, 0, 1, 24, 0); strut('#43382d', 1.2, 1, 15, 0, 11, 29, 4); strut('#43382d', 1.2, 1, 19, 0, -10, 31, -3); strut('#43382d', 1, 1, 24, 0, 4, 38, -6); strut('#43382d', .8, 6, 23, 2, 7, 33, 8) },
  sandbag() { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) S(ICO, pick(['#8f8163', '#9a8c6c', '#857757']), 10, 5, 8, (i - (3 - r) / 2) * 8, r * 3.6, 0, rand(-.15, .15)) },
  box() { B('#7a5b3a', 13, 12, 13, 0, 0, 0, rand(-.2, .2)); B('#5b432a', 13.8, 1.6, 13.8, 0, 0, 0); B('#5b432a', 13.8, 1.6, 13.8, 0, 10.6, 0) },
  drum() { const c = pick(['#7a3a2c', '#45585c', '#59613f']); S(CYL, c, 10, 14, 10, 0, 0, 0); for (const y of [4, 9]) S(CYL, '#33342f', 10.6, .8, 10.6, 0, y, 0); S(CYL, '#2a2b28', 9, .5, 9, 0, 14, 0) },
  lamp() { S(CYL, '#2d3230', 5, 4, 5, 0, 0, 0); S(CYL, '#383e3b', 2, 48, 2, 0, 0, 0); B('#383e3b', 13, 1.4, 1.6, 6, 47, 0); B('#e9d9a0', 6, 1.4, 3.4, 11, 45.6, 0) },
  torch() { S(CYL, '#4a3b2d', 1.8, 17, 1.8, 0, 0, 0); S(CYL, '#33342f', 4.5, 3, 4.5, 0, 16, 0) },
  tent() { roof('#5b6347', 36, 27, 52, 0, 0, 0, Math.PI / 2); B('#22251d', 1, 18, 8, 26, 0, 0); B('#b9b5a3', 9, .5, 9, 8, 13.8, 9, 0, .98); B('#8a2f25', 7, .8, 2.2, 8, 13.8, 9, 0, .98); B('#8a2f25', 2.2, .8, 7, 8, 13.8, 9, 0, .98) },
  tower() { const C = [[13, 13], [-13, 13], [-13, -13], [13, -13]]; C.forEach(([x, z], i) => { strut('#7c8280', 1.1, x, 0, z, x * .16, 96, z * .16); const [a, b] = C[(i + 1) % 4]; for (let y = 0; y < 90; y += 15) { const f = 1 - y / 96 * .84, g = 1 - (y + 15) / 96 * .84; strut('#6c7270', .6, x * f, y, z * f, a * g, y + 15, b * g); strut('#6c7270', .6, x * g, y + 15, z * g, a * g, y + 15, b * g) } }); strut('#8a3328', .8, 0, 94, 0, 0, 116, 0); S(CYL, '#b9b5a3', 13, 3, 13, 7, 66, 5, 0, 0, 1.2); B('#4c553a', 13, 12, 9, 0, 0, 18); B('#86b46a', 7, 4, .6, 0, 5, 22.6) },
  wall(p) { const w = p.tw * 16; for (let x = -w / 2 + 5; x < w / 2; x += 10) { const h = rand(15, 36); for (let y = 0; y < h; y += 9) B(pick(['#9a8a68', '#8d7d5d', '#a49472']), 10.4, 8.8, rand(12, 14), x, y, 0) } for (let i = 0; i < 3; i++) S(ROCK, '#8d7d5d', 8, 6, 7, rand(-w / 2, w / 2), -1, rand(8, 12), rand(0, 3)) },
  col() { const h = rand(18, 44); B('#8d7d5d', 15, 4, 15, 0, 0, 0); S(CYL, '#a89978', 10, h, 10, 0, 4, 0); if (h > 32) B('#9a8a68', 15, 4, 15, 0, h + 4, 0); else S(ROCK, '#8d7d5d', 9, 7, 9, 11, -1, 7, 1) },
  truck() { for (const x of [-21, -11, 17]) for (const z of [9, -9]) S(CYL, '#191a19', 9, 4, 9, x, 0, z, 0, Math.PI / 2); B('#3f4733', 58, 4, 18, 0, 5, 0); B('#4c553a', 36, 17, 20, -10, 8, 0); for (let x = -26; x < 8; x += 8) B('#424a33', 1.4, 17.8, 20.8, x, 8, 0); B('#525b3f', 18, 12, 18, 19, 8, 0); S(TAPER, '#23292b', 11, 7, 16, 16, 19, 0); B('#525b3f', 10, 1, 14, 15, 26, 0); B('#d8cfa6', .8, 2.4, 3, 28.3, 10, 6); B('#d8cfa6', .8, 2.4, 3, 28.3, 10, -6); B('#b9b5a3', 9, 9, .5, -10, 13, 10.3); B('#8a2f25', 7, 2.2, .7, -10, 16.4, 10.4); B('#8a2f25', 2.2, 7, .7, -10, 14, 10.4) },
  cont(p) { const c = { '#b5452f': '#7d3b2e', '#3f7f8f': '#3f5f66', '#c9972f': '#8f7233', '#6d7d4b': '#566046', '#5b5f78': '#4b4f5f' }[p.a[0]]; B(c, 47, 24, 27, 0, 0, 0); for (let x = -21; x < 23; x += 5) B(c, 1.6, 22, 28.4, x, 1, 0); for (const x of [-23, 23]) for (const z of [-13.4, 13.4]) B('#33342f', 2, 24.4, 2, x, 0, z); for (const z of [-7, 7]) B('#33342f', .8, 22, 1, 23.8, 1, z); B('#b9b5a3', 12, 6, .5, 0, 11, 14.3) }
};

/* ---------- tanah ---------- */
function groundTex(z, hg, off) {
  const s = MW > 2600 ? 1 : MW > 1900 ? 1.1 : MW > 1000 ? 1.5 : 2, luas = MW * hg / [1789952, 416768, 675840, 675840, 1][z], c = document.createElement('canvas'); c.width = MW * s; c.height = (hg - off) * s; const g = c.getContext('2d'); g.scale(s, s); g.translate(0, -off);
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h) };
  const patch = (cs, n, r, x0 = 0, y0 = 0, w = MW, h = hg, a = .35) => { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.globalAlpha = a; if (w == MW) n *= Math.max(1, luas); for (let i = 0; i < n; i++) { const x = rand(x0, x0 + w), y = rand(y0, y0 + h), q = rand(r * .4, r), m = 5 + Math.random() * 3 | 0; g.fillStyle = pick(cs); g.beginPath(); for (let j = 0; j < m; j++) { const t = j / m * TAU, u = q * rand(.6, 1.1); g.lineTo(x + Math.cos(t) * u, y + Math.sin(t) * u) } g.fill() } g.restore() };
  const crack = (n, col) => { g.strokeStyle = col; g.lineWidth = .7; for (let i = 0; i < n; i++) { let x = rand(0, MW), y = rand(0, hg); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) g.lineTo(x += rand(-9, 9), y += rand(2, 10)); g.stroke() } };
  const slabs = (x, y, w, h, q, cs, line) => { for (let b = y; b < y + h; b += q) for (let a = x; a < x + w; a += q) { R(pick(cs), a, b, Math.min(q, x + w - a), Math.min(q, y + h - b)); g.strokeStyle = line; g.lineWidth = .8; g.strokeRect(a, b, q, q) } };
  if (z == 4) { g.imageSmoothingEnabled = false; g.drawImage(world.ground, 0, 0) }
  else if (z == 0) { const D = world.denah;
    R('#45463f', 0, 0, MW, hg); patch(['#3d3e38', '#4c4d45', '#41433d'], 260, 46); crack(70, '#33342f');
    const worn = (x, y, w, h) => { R('#b5b19f', x, y, w, h); for (let i = 0; i < 5; i++) R('#45463f', x + rand(0, w), y + rand(0, h), rand(1, 4), rand(1, 4)) };
    for (const x of D.jx) for (let y = D.laut + 6; y < MH; y += 30) if (!D.jy.some(q => y > q * 16 - 26 && y < q * 16 + 74)) worn((x + 2) * 16 - 1.5, y, 3, 15);
    for (const y of D.jy) for (let x = 4; x < MW; x += 30) if (!D.jx.some(q => x > q * 16 - 26 && x < q * 16 + 74)) worn(x, (y + 2) * 16 - 1.5, 15, 3);
    for (const a of D.jx) for (const b of D.jy) { for (const y of [b * 16 - 24, b * 16 + 70]) if (y > D.laut) for (let x = a * 16 + 5; x < a * 16 + 60; x += 13) worn(x, y, 7, 18); for (const x of [a * 16 - 24, a * 16 + 70]) for (let y = b * 16 + 5; y < b * 16 + 60; y += 13) worn(x, y, 18, 7) }
    for (const [bx, by, bw, bh, t] of D.blok) { const x = bx * 16, y = by * 16, w = bw * 16, h = bh * 16, X = x ? x - 10 : 0, Y = y - 10, WW = (x + w < MW ? x + w + 10 : MW) - X, HH = h + 20;
      R('#1f201d66', X - 2, Y - 2, WW + 7, HH + 7); R('#9a978a', X - 1.5, Y - 1.5, WW + 3, HH + 3); slabs(X + 1, Y + 1, WW - 2, HH - 2, t == 'd' ? 26 : 13, t == 'p' ? ['#8b8676', '#938e7e', '#857f6f'] : ['#79776c', '#7f7d72', '#74726a'], '#66645b');
      if (t == 'r') { R('#5d6b4e', x + 10, y + 10, w - 20, h - 20); patch(['#566349', '#667557', '#505d45', '#6d7b5c'], 70, 22, x + 10, y + 10, w - 20, h - 20, .6) }
      if (t == 'l') { R('#667a4c', x + 4, y + 4, w - 8, h - 8); patch(['#6e8453', '#5e7145', '#778c5a'], 70, 24, x + 4, y + 4, w - 8, h - 8, .5); g.strokeStyle = '#8d7350'; g.lineWidth = 9; g.strokeRect(x + 22, y + 22, w - 44, h - 44) }
      if (t == 's') patch(['#6a6254', '#5c5548', '#777060'], 60, 20, x, y, w, h, .6) }
    R('#4e4f48', 1120, 0, 64, D.laut + 4); for (let y = 4; y < D.laut; y += 26) worn(1150.5, y, 3, 13)
  } else if (z == 1) { slabs(0, 0, MW, hg, 32, ['#77766d', '#7d7c73', '#727168'], '#62615a'); patch(['#6a6960', '#85847a', '#5f5e57'], 170, 34); crack(60, '#55544e'); for (let x = 8; x < MW; x += 24) { R('#a38a3f', x, hg - 12, 14, 4) } R('#9a978a', 0, hg - 4, MW, 4) }
  else if (z == 2) { R('#4d5b43', 0, 0, MW, hg); patch(['#46543d', '#56654a', '#414e3a', '#5d6c50'], 800, 34, 0, 0, MW, hg, .6); const d = ['#6a5a45', '#736350', '#5f5140']; for (let y = 430; y < MH; y += 7) patch(d, 3, 16, 352 + Math.sin(y / 80) * 20 - 26, y - 14, 52, 30, .8); for (let x = 0; x < MW; x += 7) patch(d, 3, 15, x - 14, 448 + Math.sin(x / 64) * 18 - 22, 30, 44, .8); for (let y = 448; y < MH; y += 7) patch(d, 3, 15, 992 + Math.sin(y / 64) * 16 - 24, y - 14, 46, 30, .8); for (let x = 320; x < 1024; x += 7) patch(d, 3, 15, x - 14, 1056 + Math.sin(x / 80) * 16 - 22, 30, 44, .8); for (const [X, Y, q] of [[352, 448, 108], [992, 1056, 92], [992, 448, 66]]) for (let i = 0; i < 150; i++) { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * q; patch(d, 1, 18, X + Math.cos(a) * r - 18, Y + Math.sin(a) * r * .8 - 18, 36, 36, .8) } }
  else { R('#a8946c', 0, 0, MW, hg); patch(['#b19d75', '#9f8b64', '#b8a57d', '#978360'], 500, 46, 0, 0, MW, hg, .5); const c2 = ['#948566', '#9c8d6e', '#8b7c5e']; slabs(240, 0, 224, MH, 19, c2, '#7b6d52'); for (const [x, y, w, h] of [[112, 128, 480, 272], [832, 128, 480, 272], [832, 800, 480, 272], [464, 544, 576, 96]]) slabs(x, y, w, h, 19, c2, '#7b6d52'); patch(['#a8946c', '#b19d75'], 110, 24, 100, 0, 500, MH, .75); crack(50, '#75674d') }
  const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return t
}
/* piringan baling-baling yang berputar cepat */
const KIPAS = new T3.InstancedMesh(new T3.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ color: '#c9d2cf', transparent: true, opacity: .15, depthWrite: false, side: T3.DoubleSide }), 12); KIPAS.frustumCulled = false; KIPAS.renderOrder = 4; KIPAS.count = 0; scene.add(KIPAS);
/* putaran: piringan samar, kedip lampu, dan embusan debu atau percikan air yang melebar di bawah helikopter */
function baling(x, y, z, r, h) {
  if (KIPAS.count < 12) { KIPAS.setMatrixAt(KIPAS.count++, m1.compose(v1.set(x, y, z), q1.identity(), v2.set(r, 1, r))); KIPAS.instanceMatrix.needsUpdate = true }
  const t = performance.now() / 1000, f = Math.max(0, 1 - h / 130), air = world && (world.denah ? z < world.denah.laut : world.z == 1 && z > 592), c = air ? '#b7cdd1' : '#8f8670';
  for (let i = 0; i < 16; i++) { const p = (t * 1.5 + i * .37) % 1, a = i / 16 * TAU + t * .5, d = r * (.4 + p * 1.5); K(c, x + Math.cos(a) * d, (air ? -11 : 1) + p * 7 * f, z + Math.sin(a) * d, (1 + p * 3.4) * f * (1 - p) * 2.2) }
  if (air) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = r * (.5 + (t * 1.2 % 1) * .9); A('cube', root(0, 0, 0, 0), '#a9c3c8', x + Math.cos(a) * d, -12, z + Math.sin(a) * d, 1, .4, d * .42, 0, -a) }
  if (t % 1 < .12) G('#ff3a2a', x, y + 2, z, 1.5, 1.5, 1.5)
}
/* badan roket mengikuti arah terbangnya, dengan nyala pendorong */
function roket(b) {
  const p = Math.atan2(b.vh || 0, b.v), M = new T3.Matrix4().copy(root(b.x, b.H, b.y, Math.atan2(b.vy, b.vx), 1, p)), e = M.elements, P = x => [b.x + e[0] * x, b.H + e[1] * x, b.y + e[2] * x]; flash = 0;
  tiang(M, '#c9c7bb', 0, 0, 0, 1.1, 9); A('ball', M, '#8f3a2c', 5, 0, 0, 2.4, 1.1, 1.1); for (const q of [0, PI2]) A('cube', M, '#4b5146', -3.8, 0, 0, 2.4, .3, 4.6, q);
  for (const [x, r, c] of [[-5.6, 1.7, '#fff6d8'], [-8.4, 1.5, '#ffd070'], [-11, 1.1, '#ff9440'], [-13.2, .7, '#ff6a2a']]) G(c, ...P(x * rand(.94, 1.1)), r, r, r); sinar(...P(-8), 1.4)
}
function pesawat(j) {
  flash = 0; const M = new T3.Matrix4().copy(root(j.x, j.h, j.y, j.a)), q = Math.cos(j.a), w = Math.sin(j.a), P = (x, y, z) => [j.x + q * x - w * z, j.h + y, j.y + w * x + q * z];
  if (j.k == 'a10') { badanA10(M, j.bom); if (j.mz) { api(...P(34, -1.6, 0), j.a, 2.4); K('#b9b3a4', ...P(20, -3, 0), rand(2, 3.4)) } return }
  badanF35(M, P, j.a, 1);
  for (const s of [1, -1]) for (let i = 0; i < 13; i++) K('#d5dcdc', ...P(-16 - i * 10, 0, s * (20 + i * .25)), Math.max(0, .7 + i * .12 - (i > 9 ? (i - 9) * .4 : 0)));
}
/* F-35: badan lebar bersudut, sayap trapesium, dua sirip tegak miring keluar, satu mesin */
function badanF35(M, P, a, gas) {
  const c = '#737d83', d = '#566067', e = '#8b959a', X = PI2;
  A('cube', M, c, -3, 0, 0, 40, 5.6, 9); A('ball', M, c, 17, 0, 0, 14, 2.5, 3.4); A('cube', M, d, 8, -.6, 0, 20, 1.4, 10.4, 0, 0, 0); A('ball', M, c, 0, 2.6, 0, 18, 2.6, 3.3); A('ball', M, '#3d351f', 12, 2.7, 0, 5.6, 2.3, 2); A('ball', M, e, 8, 3, 0, 3, 2, 1.7);
  A('trunk', M, d, -26, 0, 0, 3.3, 8, 3.3, 0, 0, X); A('trunk', M, '#24282a', -30.6, 0, 0, 2.9, 2, 2.9, 0, 0, X);
  for (const s of [1, -1]) { A('cube', M, c, 3, -.2, s * 5.4, 17, 4.6, 3.6, s * .2); A('cube', M, '#23282b', 11.8, -.2, s * 5.5, .8, 3.6, 2.8, s * .2); A('sirip', M, d, -3.5, .5, s * 5.5, 25, 16, 1, s * X); A('sirip', M, e, -14.4, .9, s * 6, 3, 14, .9, s * X); A('sirip', M, d, -25, .2, s * 4.4, 12, 11, .8, s * X); A('sirip', M, c, -18.5, 1.6, s * 4.6, 13, 12, .9, s * .42);
    G(s > 0 ? '#4ad07a' : '#ff4a3a', ...P(-8, .7, s * 21), .7, .7, .7) }
  G('#fff2d0', ...P(-32, 0, 0), 1.6, 2, 2, -a); G('#ff9a3a', ...P(-35 - gas * 4, 0, 0), rand(4, 6) * (.4 + gas), 1.4, 1.4, -a); sinar(...P(-34, 0, 0), 1.2 * gas)
}
/* A-10 Thunderbolt: sayap lurus, dua mesin di punggung belakang, kanon GAU-8 dan gigi hiu di hidung */
function badanA10(M, bom) {
  const c = '#6f796c', d = '#59635a', X = PI2;
  A('cube', M, c, -3, 0, 0, 48, 5.6, 5.6); A('ball', M, c, 21, -.2, 0, 8.4, 2.9, 2.9); A('cube', M, c, -24, .8, 0, 14, 3.6, 3.6); A('ball', M, '#22343d', 14, 3, 0, 5.4, 2.6, 2); A('cube', M, d, 8, 3, 0, 8, 1.8, 2.6); tiang(M, '#1b1e1f', 29, -1.6, 0, .9, 7);
  A('cube', M, d, 0, -1.6, 0, 11, 1.3, 58); A('cube', M, d, -27, 1, 0, 8, .9, 25); for (const z of [12.4, -12.4]) { A('cube', M, c, -28, 4.6, z, 8.6, 9, .9); A('cube', M, d, -31, 4.6, z, 2.4, 8, 1) }
  for (const s of [1, -1]) { tiang(M, c, -12, 5.6, s * 5.8, 3.4, 13); tiang(M, '#1b1e1f', -5.3, 5.6, s * 5.8, 2.8, .8); tiang(M, '#24282a', -19.2, 5.6, s * 5.8, 2.5, 2.4); A('cube', M, d, -12, 3.2, s * 4, 8, 3, 1.6); A('ball', M, c, 1, -2.8, s * 10, 7.4, 1.7, 1.7); for (const z of [14, 18.5, 23]) tiang(M, bom ? '#3c4529' : '#4b524a', 1, -3.4, s * z, .9, 9); A('cube', M, '#e8e2d2', 22.4, -1.6, s * 2.35, 6, 1.1, .5, 0, s * .2); A('cube', M, '#b9352a', 22.4, -2.2, s * 2.15, 6, .8, .6, 0, s * .2) }
}
/* kerucut cahaya lampu jalan, hanya terlihat saat gelap */
const LAMPU = new T3.InstancedMesh(new T3.ConeGeometry(1, 1, 14, 1, true).translate(0, -.5, 0), new T3.MeshBasicMaterial({ color: '#ffd68a', transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide }), 160); LAMPU.frustumCulled = false; LAMPU.renderOrder = 3.5; LAMPU.count = 0; scene.add(LAMPU);
let group = null;
const plane = (w, d, x, y, z, mat) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = 1.5; group.add(m); return m };
const kapal = (x, y, c) => { at(x, y); B(c, 180, 17, 46, 0, -15, 0); S(CONE, c, 46, 40, 17, 90, -26.5, 0, 0, 0, -Math.PI / 2); B('#2b2d2c', 182, 3, 48, 0, 1, 0); B('#8a887c', 30, 30, 38, -70, 4, 0); B('#23292b', 1, 6, 34, -54.6, 24, 0); B('#a3a194', 34, 2, 42, -70, 34, 0); S(CYL, '#7d3b2e', 11, 17, 11, -76, 36, 0); for (let i = 0; i < 3; i++) for (const q of [-11, 11]) B(pick(['#7d3b2e', '#3f5f66', '#8f7233', '#566046']), 36, 17, 19, -24 + i * 40, 4, q) };
const laut = y => { const wg = flat(new T3.PlaneGeometry(5600, 1000, 130, 34)), c = []; for (let i = 0; i < wg.attributes.position.count; i += 3) { const q = lin(pick(['#3a5962', '#3f616a', '#36535c', '#44676f'])); c.push(...q, ...q, ...q) } wg.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); const wm = new T3.Mesh(wg, new T3.MeshLambertMaterial({ vertexColors: true })); wm.rotation.x = -Math.PI / 2; wm.position.set(MW / 2, -13, y); wm.receiveShadow = true; group.add(wm) };
function build(w) {
  if (group) { scene.remove(group); group.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose() }) }
  LAMPU.count = 0; for (const l of w.lights) if (l[3] == 'lampu' && LAMPU.count < 160) LAMPU.setMatrixAt(LAMPU.count++, m1.compose(v1.set(l[0] + 6, 45, l[1]), q1.identity(), v2.set(23, 45, 23))); LAMPU.instanceMatrix.needsUpdate = true;
  world = w; MW = w.MW; MH = w.MH; group = new T3.Group(); petak = {}; at(0, 0); decN = 0; dec.count = 0;
  const z = w.z, hg = z == 1 ? 592 : MH, off = z ? 0 : w.denah.laut, L = [['#dfe6e0', '#5a5a48', 2, '#ffe9c8', 2.7], ['#e4ecec', '#66665a', 1.9, '#fff2dc', 2.5], ['#a3b6cf', '#3f4c44', 2.4, '#b6c9ea', 2.1], ['#f2dfbd', '#75644a', 1.6, '#ffd9a0', 2.8], ['#e2eaea', '#5c6248', 2, '#fff0d2', 2.6]][z];
  hemi.color.set(L[0]); hemi.groundColor.set(L[1]); hemi.intensity = L[2]; sun.color.set(L[3]); sun.intensity = L[4];
  const out = ['#55624a', '#6c6b63', '#445139', '#a8946c', '#55624a'][z]; scene.background = bgZona = new T3.Color(z < 2 ? '#38545c' : out);
  plane(MW, hg - off, MW / 2, 0, (hg + off) / 2, new T3.MeshLambertMaterial({ map: groundTex(z, hg, off) }));
  const lam = c => new T3.MeshLambertMaterial({ color: c }); if (z) plane(4600, hg + 900, MW / 2, -.6, hg / 2 - 450, lam(out)); else plane(5600, MH - off, MW / 2, -.6, (MH + off) / 2, lam(out)); if (z != 1) plane(5600, 900, MW / 2, -.6, MH + 450, lam(out));
  if (z == 0) { const D = w.denah, lt = D.laut;
    for (const y of D.jy) plane(5600, 64, MW / 2, -.3, (y + 2) * 16, lam('#45463f')); for (const x of D.jx) plane(64, 900, (x + 2) * 16, -.3, MH + 450, lam('#45463f'));
    for (const sx of [-70, MW + 70]) for (let y = 340; y < MH; y += 110) if (!D.jy.some(q => Math.abs(y - q * 16 - 32) < 76)) { at(sx, y); house(rand(80, 100), 78, Math.random() < .5 ? 1 : 0) } for (let x = 50; x < MW; x += 118) if (!D.jx.some(q => Math.abs(x - q * 16 - 32) < 80)) { at(x, MH + 64); house(90, 76, Math.random() < .5 ? 1 : 0) }
    /* perbukitan di selatan dan seberang teluk */
    for (let i = 0; i * 115 < MW + 700; i++) { at(-300 + i * 115, MH + 330 + (i % 3) * 90); S(ROCK, pick(['#4d5f42', '#465839', '#56684a']), rand(230, 330), rand(120, 230), rand(200, 280), 0, -70, 0, rand(0, 3)) } for (let i = 0; i * 130 < MW + 900; i++) { at(-420 + i * 130, -620 - (i % 3) * 70); S(ROCK, pick(['#415644', '#4a604a', '#3a4d3f']), rand(220, 330), rand(90, 190), rand(150, 230), 0, -60, 0, rand(0, 3)) }
    laut(lt - 500); at(MW / 2, 0); B('#62615a', 5600, 15, 4, 0, -15, lt - 2); 
    /* dermaga Yos Sudarso */
    for (let y = 48; y < lt; y += 9) { at(248, y); B(pick(['#6f5a41', '#776148', '#66533c']), 112, 2, 8.4, 0, -2, 4.5) } for (let y = 52; y < lt; y += 40) for (const x of [191, 305]) { at(x, y); S(CYL, '#4a3b2d', 6, 20, 6, 0, -15, 0) } kapal(400, 96, '#5c2c24'); kapal(86, 60, '#333c4d'); kapal(760, -230, '#2f4438');
    /* Jembatan Merah Putih: dua menara dan kabel */
    for (let y = -640; y < lt; y += 32) { at(1152, y); B('#4e4f48', 64, 3, 32.4, 0, -3, 16); for (const x of [-33, 33]) { B('#b9b5a3', 2, 7, 32.4, x, -1, 16); B('#a3382a', 2.2, 1.6, 32.4, x, 6, 16) } } for (let y = -600; y < lt; y += 120) { at(1152, y); B('#77756a', 50, 16, 10, 0, -18, 0) }
    for (const py of [60, -330]) { at(1152, py); for (const x of [-38, 38]) { strut('#c9c5b6', 3.4, x, -14, 0, x * .42, 120, 0); strut('#a3382a', 3.6, x * .5, 100, 0, x * .42, 120, 0); for (let i = 1; i < 8; i++) for (const q of [-1, 1]) { if (py + q * i * 21 > lt - 6) continue; strut('#d0cdc0', .5, x * .46, 118 - i * 6, 0, x * .87, 4, q * i * 21) } } B('#c9c5b6', 40, 5, 5, 0, 84, 0) }
  }
  if (z == 2) for (let i = 0; i < 330; i++) { const s = i % 4, x = s == 0 ? rand(-260, -14) : s == 1 ? rand(MW + 14, MW + 260) : rand(-200, MW + 200), y = s == 2 ? rand(-260, -14) : s == 3 ? rand(MH + 14, MH + 260) : rand(-200, MH + 200); at(x, y); tree(z == 2) }
  if (z == 1) {
    laut(hg + 500);
    at(0, 0); B('#62615a', 5600, 15, 4, MW / 2, -15, hg - 2.2); for (let x = 20; x < MW; x += 64) S(CYL, '#33342f', 6, 7, 6, x, 0, hg - 14);
    for (const [x, w2] of [[48, 64], [320, 80], [592, 64], [864, 80], [1152, 64], [1440, 80], [1728, 64], [2016, 80]]) { for (let y = hg; y < 928; y += 9) B(pick(['#6f5a41', '#776148', '#66533c']), w2, 2, 8.4, x + w2 / 2, -2, y + 4.5); for (let y = hg + 12; y < 928; y += 48) for (const a of [x - 1, x + w2 + 1]) S(CYL, '#4a3b2d', 6, 20, 6, a, -15, y) }
    kapal(216, 680, '#5c2c24'); kapal(500, 780, '#2f4438'); kapal(216, 860, '#333c4d'); kapal(764, 860, '#5c2c24'); kapal(1048, 720, '#333c4d'); kapal(1310, 830, '#2f4438'); kapal(1620, 710, '#5c2c24'); kapal(1890, 840, '#333c4d') }
  for (const p of w.props) { const f = P3[p.t] || AMBON[p.t]; if (!f) continue; at((p.tx + p.tw / 2) * 16, (p.ty + p.th / 2) * 16); f(p, w) }
  if (z == 0) for (let i = 0; i < 110; i++) { const x = rand(16, MW - 16), y = rand(930, MH - 10); if (!w.solid(x, y) && !w.denah.jx.some(q => Math.abs(x - q * 16 - 32) < 50)) { at(x, y); bush() } }
  if (z == 3) for (let i = 0; i < 60; i++) { at(rand(0, MW), rand(0, MH), rand(0, 6)); strut('#bdb499', .8, 0, .8, 0, 9, .8, 0); S(ROCK, '#bdb499', 4, 4, 4, 14, 0, 2) }
  for (let i = 0; i < 160; i++) { at(rand(0, MW), rand(off, hg), rand(0, 6)); B(pick(['#8a887c', '#6b5946', '#59584f']), rand(2, 5), .5, rand(2, 4), 0, 0, 0) }
  const mt = new T3.MeshLambertMaterial({ vertexColors: true });
  for (const q of Object.values(petak)) if (q.p.length) { const g = new T3.BufferGeometry(); for (const [n, a] of [['position', q.p], ['normal', q.n], ['color', q.c]]) g.setAttribute(n, new T3.Float32BufferAttribute(a, 3)); const m = new T3.Mesh(g, mt); m.castShadow = m.receiveShadow = true; group.add(m) }
  scene.add(group); acc = null; petak = {}
}

/* ---------- tokoh: semua bagian tubuh memakai 4 mesh instanced ---------- */
/* kubus bersudut tumpul supaya badan, kendaraan, dan senjata tidak terlihat kotak-kotak */
const tumpul = (r = .14) => { const g = new T3.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, a = new T3.Vector3(), c = new T3.Vector3(), q = .5 - r; for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); c.set(Math.max(-q, Math.min(q, a.x)), Math.max(-q, Math.min(q, a.y)), Math.max(-q, Math.min(q, a.z))); a.sub(c).normalize(); n.setXYZ(i, a.x, a.y, a.z); c.addScaledVector(a, r); p.setXYZ(i, c.x, c.y, c.z) } return g };
const MAX = 2600, KIND = { limb: new T3.CylinderGeometry(1, .74, 1, 10).translate(0, -.5, 0), trunk: new T3.CylinderGeometry(1, .84, 1, 14), ball: new T3.SphereGeometry(1, 12, 9), cube: tumpul(), sirip: new T3.ExtrudeGeometry(new T3.Shape([[.5, 0], [-.12, 1], [-.46, 1], [-.5, 0]].map(p => new T3.Vector2(...p))), { depth: 1, bevelEnabled: false }).translate(0, 0, -.5) }, IN = {};
for (const n in KIND) {
  const m = new T3.InstancedMesh(KIND[n], new T3.MeshLambertMaterial(), MAX); m.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 2;
  /* siluet tokoh yang tertutup gedung: lolos hanya bila ada benda di depannya */
  const x = new T3.InstancedMesh(KIND[n], new T3.MeshBasicMaterial({ depthFunc: T3.GreaterDepth, depthWrite: false }), MAX); x.instanceMatrix = m.instanceMatrix; x.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); x.frustumCulled = false; x.renderOrder = 1;
  /* garis putih di sekitar tubuh unit terpilih: salinan lebih besar yang digambar sebelum tubuhnya */
  const o = new T3.InstancedMesh(KIND[n], new T3.MeshBasicMaterial({ color: '#ffffff', depthWrite: false }), MAX); o.frustumCulled = false; o.renderOrder = 1.8; o.count = 0;
  scene.add(x, o, m); IN[n] = { m, x, o, n: 0, g: 0 }
}
const glow = new T3.InstancedMesh(new T3.IcosahedronGeometry(1, 0), new T3.MeshBasicMaterial(), 900); glow.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(2700), 3); glow.frustumCulled = false; glow.renderOrder = 3; scene.add(glow); let gn = 0;
/* asap tembus pandang */
const KM = 900, kab = new T3.InstancedMesh(KIND.ball, new T3.MeshLambertMaterial({ transparent: true, opacity: .46, depthWrite: false }), KM); kab.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(KM * 3), 3); kab.frustumCulled = false; kab.renderOrder = 4; scene.add(kab); let kn = 0;
function K(col, x, y, z, r) { if (kn >= KM || r < .05) return; kab.setMatrixAt(kn, m1.compose(v1.set(x, y, z), q1.setFromEuler(e1.set(x, y * .05, z)), v2.set(r, r * .9, r))); kab.instanceColor.array.set(lin(col), kn++ * 3) }
/* lidah api berkedip; t = waktu, s = besar */
function lidah(x, y, z, s, t) {
  for (let i = 0; i < 3; i++) { const q = t * (9 + i * 2) + x + i * 2.1, h = s * (2.6 + Math.sin(q) * .9 - i * .4), a = i * 2.1 + x; G(i ? '#ff7a2a' : '#ff9a36', x + Math.cos(a) * s * .9 + Math.sin(q * .7) * .4 * s, y + h * .8, z + Math.sin(a) * s * .9, s * .95, h, s * .95, a) }
  G('#ffe08a', x, y + s * 1.1, z, s * .75, s * (1.3 + Math.sin(t * 15 + z) * .4), s * .75, t); const u = (t * .9 + x * .37) % 1; K('#3a3632', x + Math.sin(x + t) * 1.5, y + s * 4 + u * 16, z, s * (1 + u * 1.8) * (1 - u * u))
}
const halus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
/* ledakan: kilat putih, bola api menggumpal, lalu jamur asap naik */
function ledak(f) {
  const p = 1 - f.t / f.T, r = f.r, sd = f.x * 1.7 + f.y; if (p < .06) G('#fffbe8', f.x, r * .5, f.y, r * 1.1, r * .9, r * 1.1, sd);
  const buka = halus(0, .14, p), padam = 1 - halus(.16, .42, p);
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + sd, d = r * (i ? .62 : 0) * buka * (.7 + (i * 37 % 10) / 22), y = r * (.35 + (i % 3) * .34 * buka + p * 1.1), e = p + (i % 4) * .03, s = r * (.5 - (i % 3) * .07) * (.35 + buka * .65);
    if (padam > .02) G(e < .08 ? '#fff0b8' : e < .17 ? '#ffc04a' : e < .27 ? '#ff7a2a' : '#9a3a1e', f.x + Math.cos(a) * d, y, f.y + Math.sin(a) * d, s * padam, s * padam, s * padam, a);
    if (p > .1) { const k = halus(.1, .35, p) * (1 - halus(.6, 1, p)); K(i % 2 ? '#2f2b28' : '#4c4741', f.x + Math.cos(a) * d * (1 + p * .5), y + r * p * 1.5, f.y + Math.sin(a) * d * (1 + p * .5), s * (1.1 + p) * k) } }
  for (let i = 0; i < 8; i++) { const a = i * .785 + sd, d = r * (.5 + halus(0, .5, p) * 1.2); K('#8a8172', f.x + Math.cos(a) * d, r * .16, f.y + Math.sin(a) * d, r * .26 * (1 - p)) } /* debu menyapu tanah */
  if (p < .32) sinar(f.x, r * .9, f.y, r * .42 * (1 - p / .32))
}
const DM = 220, dec = new T3.InstancedMesh(new T3.CircleGeometry(1, 7).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), DM); dec.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(DM * 3), 3); dec.frustumCulled = false; dec.count = 0; scene.add(dec); let decN = 0;
function stain(x, z, r, col) { const i = decN++ % DM; m1.compose(v1.set(x, .12 + i * .0006, z), q1.setFromEuler(e1.set(0, rand(0, 6), 0)), v2.set(r * rand(.8, 1.4), 1, r * rand(.6, 1))); dec.setMatrixAt(i, m1); dec.instanceColor.array.set(lin(col), i * 3); dec.count = Math.min(DM, decN); dec.instanceMatrix.needsUpdate = dec.instanceColor.needsUpdate = true }
let flash = 0, team = lin('#7fa6b8');
const pool = Array.from({ length: 12 }, () => new T3.Matrix4()); let pi = 0;
const J = (p, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = pool[pi++ % 12]; return m.makeRotationFromEuler(e1.set(rx, ry, rz)).setPosition(x, y, z).premultiply(p) };
let garis = 0, warna = null, angkat = 0; /* warna: pengali RGB untuk kendaraan musuh dan bangkai; angkat: tinggi benda yang digantung */ const eG = new T3.Vector3();
function taruh(kind, p, col) { /* memakai v1 posisi, q1 putaran, v2 ukuran */
  const I = IN[kind]; if (I.n >= MAX) return; const i = I.n++, c0 = lin(col), c = warna ? [c0[0] * warna[0], c0[1] * warna[1], c0[2] * warna[2]] : c0; m1.compose(v1, q1, v2).premultiply(p); I.m.instanceMatrix.array.set(m1.elements, i * 16);
  if (garis) { const t = garis * (kind == 'cube' ? 2 : 1); if (kind == 'limb') v1.add(eG.set(0, garis, 0).applyQuaternion(q1)); m1.compose(v1, q1, v2.set(v2.x + t, v2.y + garis * 2, v2.z + t)).premultiply(p); I.o.instanceMatrix.array.set(m1.elements, I.g++ * 16) }
  const a = I.m.instanceColor.array, j = i * 3; a[j] = c[0] + flash; a[j + 1] = c[1] + flash; a[j + 2] = c[2] + flash; I.x.instanceColor.array.set(team, j)
}
function A(kind, p, col, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) { v1.set(x, y, z); q1.setFromEuler(e1.set(rx, ry, rz)); v2.set(sx, sy, sz); taruh(kind, p, col) }
/* lengan dua ruas: bahu S, tangan menuju T, siku menekuk ke arah K */
const V3 = (x, y, z) => new T3.Vector3(x, y, z), BAWAH = V3(0, -1, 0), eD = V3(), eP = V3(), eS = V3(), eH = V3();
function lengan(H, S, T, K, o, w) {
  const l1 = 3.3, l2 = 3.4; eD.copy(T).sub(S); const L = Math.min(eD.length(), (l1 + l2) * .985); eD.normalize(); eH.copy(S).addScaledVector(eD, L);
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L); eP.copy(K).addScaledVector(eD, -K.dot(eD)).normalize(); eS.copy(S).addScaledVector(eD, a).addScaledVector(eP, Math.sqrt(Math.max(0, l1 * l1 - a * a)));
  const ruas = (A0, B0, col, rr) => { eP.copy(B0).sub(A0); const n = eP.length(); q1.setFromUnitVectors(BAWAH, eP.normalize()); v1.copy(A0); v2.set(rr, n + .35, rr); taruh('limb', H, col) };
  ruas(S, eS, o.coat, 1.15 * w); ruas(eS, eH, o.sleeve || o.coat, .95 * w); A('ball', H, o.glove || o.skin, eH.x, eH.y, eH.z, .85, .85, .85)
}
function G(col, x, y, z, sx, sy, sz, ry = 0) { if (gn >= 900) return; glow.setMatrixAt(gn, m1.compose(v1.set(x, y, z), q1.setFromEuler(e1.set(0, ry, 0)), v2.set(sx, sy, sz))); glow.instanceColor.array.set(lin(col), gn++ * 3) }
/* orang menghadap +X; kaki dua ruas supaya lutut menekuk */
function human(M, o, ph, amp) {
  const c = (o.kn || 0) * (1 - Math.min(1, amp * 1.6)), pr = o.pr || 0, dn = 3.1 * c; amp *= 1 - pr * .45;
  const bob = Math.abs(Math.cos(ph)) * amp * .7, w = o.w || 1, B0 = J(M, 0, bob, 0), H = new T3.Matrix4().copy(B0);
  for (const s of [1, -1]) { const a = Math.sin(ph) * s * amp, t = J(H, 0, 8.3 - dn, 1.45 * w * s, pr * .22 * -s, 0, a + (s > 0 ? 1.35 : -.1) * c); A('limb', t, o.pant, 0, .3, 0, 1.45 * w, 4.6, 1.4 * w); const kn = J(t, 0, -4.1, 0, 0, 0, -Math.max(0, -Math.cos(ph) * s) * amp * 1.5 - amp * .15 - (s > 0 ? 1.35 : 1.45) * c); A('limb', kn, o.shin || o.pant, 0, .2, 0, 1.1 * w, 4, 1.05 * w); A('cube', kn, o.boot || '#26231f', .7, -3.9, 0, 3.3, 1.35, 1.8); A('ball', t, o.pant, 0, .1, 0, 1.35 * w, 1.2, 1.3 * w); if (o.vest) { A('ball', kn, '#2b2c24', .75 * w, -.1, 0, .75, .95, .95); A('trunk', kn, o.boot || '#26231f', 0, -3.2, 0, 1.12 * w, 1.1, 1.08 * w) } }
  if (o.tw) H.multiply(new T3.Matrix4().makeRotationY(-o.tw)); // pinggang ke atas berputar lebih dulu, kaki menyusul
  const pegang = o.arms == 'gun', ai = o.ai || 0, rc = o.rc || 0, g = pegang && o.gun ? PEGANG[o.gun.jenis] : null, sr = pegang ? (g && g.gaya ? .25 : .5) * Math.max(ai, .35) * (1 - pr) : 0, cond = (o.lean || 0) + .16 * c + amp * .22 * (1 - pr) * (o.gun ? 1 : 0) + ai * .1 * (1 - pr) - rc * .07 * (1 - pr) - pr * .12;
  const Lr = new T3.Matrix4().makeRotationFromEuler(e1.set(0, -sr, -cond)).setPosition(pr * -rc * .25, 8 - dn - pr * rc * .4, 0), L = new T3.Matrix4().multiplyMatrices(H, Lr);
  A('trunk', L, o.pant, 0, .3, 0, 1.75 * w, 1.6, 2.5 * w); A('trunk', L, o.coat, 0, 3.4, 0, 1.95 * w, 5.8, 3 * w);
  if (o.vest) { A('cube', L, o.vest, .1, 3.6, 0, 4.1 * w, 4.2, 5 * w); for (const z of [-1.5, 0, 1.5]) A('cube', L, o.pouch || o.vest, 2.2 * w, 2.5, z, .9, 1.5, 1.2) }
  if (o.arms == 'grab') { A('cube', L, o.skin, 1.75 * w, 2.3, .9 * w, .55, 1.9, 1.5); A('cube', L, '#6e1d17', 1.85 * w, 4.4, -1.1 * w, .4, 1.3, 1.1); A('cube', L, '#6e1d17', -1.8 * w, 3.1, .7 * w, .45, 2, .7) }
  if (o.pack) A('cube', L, o.pack, -2.7 * w, 3.9, 0, 2.2, 4.8, 4); if (o.tank) for (const z of [-1.1, 1.1]) A('trunk', L, o.tank, -2.9, 4, z, 1.1, 5.6, 1.1);
  if (o.cross) { A('cube', L, '#b9382b', -3.9, 4, 0, .3, 3, 1); A('cube', L, '#b9382b', -3.9, 4, 0, .3, 1, 3) }
  A('limb', L, o.skin, 0, 7.4, 0, .8, 1.5, .8); A('trunk', L, o.coat, 0, 6.35, 0, 1.25 * w, .9, 1.6 * w); for (const z of [1, -1]) A('ball', L, o.coat, 0, 5.8, 2.6 * w * z, 1.25 * w, 1.05, 1.2 * w);
  A('trunk', L, o.belt || '#2a2620', 0, .9, 0, 1.85 * w, .7, 2.6 * w); if (o.vest) { A('cube', L, o.pouch || o.vest, .2, .9, 2.55 * w, 1.6, 1.3, .9); A('cube', L, o.pouch || o.vest, .2, .9, -2.55 * w, 1.6, 1.3, .9); for (const z of [1.5, -1.5]) A('cube', L, o.vest, .1, 5.7, z * w, 3.9 * w, .8, 1.1) } const hd = J(L, .25 + (o.hx || 0) + ai * .35, 8.5 - ai * .25, ai * .25, pegang ? ai * .22 * (1 - pr) : 0, (o.look || 0) + sr, (o.tilt || 0) + pr * 1.15 + (pegang ? cond * .7 * (1 - pr) - rc * .03 : 0));
  A('ball', hd, o.skin, 0, 0, 0, 1.55, 1.85, 1.45); A('cube', hd, o.skin, 1.45, -.25, 0, .55, .7, .45); for (const z of [1.42, -1.42]) A('ball', hd, o.skin, -.1, -.05, z, .36, .52, .24);
  if (!o.mask) { for (const z of [.55, -.55]) A('cube', hd, o.eye || '#2a2320', 1.4, .22, z, .3, o.eye ? .36 : .24, .42); if (o.arms == 'grab') A('cube', hd, '#3b1512', 1.32, -.95, 0, .4, .42, .85); else A('cube', hd, '#7d5a46', 1.4, -.85, 0, .24, .16, .75) }
  if (o.beret) { A('ball', hd, o.beret, -.15, 1.2, .25, 1.95, .8, 1.95); A('cube', L, o.beret, .1, 7, 0, 3.2, 1.1, 3.4) }
  else if (o.helm) { A('ball', hd, o.helm, -.1, .65, 0, 1.95, 1.55, 1.9); A('cube', hd, o.helm, 1.2, .75, 0, 1.6, .35, 2.8); if (o.mask) { A('cube', hd, '#1d2322', 1.2, -.1, 0, .9, 1.1, 2.1); A('trunk', hd, '#3a3d39', 1.6, -1, 0, .55, .9, .55) } }
  else { A('ball', hd, o.hair, -.35, .6, 0, 1.6, 1.5, 1.6) }
  if (!pegang) { for (const s of [1, -1]) { let az, ay = 0, el; if (o.arms == 'grab') { az = 1.35 + Math.sin(ph * .5 + s) * .22 + (o.swing || 0); el = .15; ay = .1 * s } else { az = -Math.sin(ph) * s * amp * .9; el = .35 + amp * .4 }
    const sh = J(L, 0, 6, 2.9 * w * s, 0, ay, az); A('limb', sh, o.coat, 0, .4, 0, 1.12 * w, 3.5, 1.08 * w); const e = J(sh, 0, -2.9, 0, 0, 0, el); A('limb', e, o.sleeve || o.coat, 0, .2, 0, .9 * w, 2.9, .85 * w); A('ball', e, o.glove || o.skin, 0, -3, 0, .75 * w, .8 * w, .75 * w) } return }
  const bR = V3(0, 6, 2.8 * w).applyMatrix4(Lr), bL = V3(0, 6, -2.8 * w).applyMatrix4(Lr), kR = V3(pr, pr - 1, .75), kL = V3(pr, pr - 1, -.45); let tR, tL;
  if (g) { /* popor ke bahu saat membidik, laras turun saat siaga, menyilang dada saat berlari */
    const lari = Math.min(1, amp * 1.7) * (1 - ai), siaga = (1 - ai) * (1 - lari), isi = o.rl ? 1 : 0, b = g.bidik, d = g.gaya ? b : [2.5, -2.7, -1.7], f = g.gaya == 'pundak' ? b : [2.3, -2.6, -2.5], m = n => b[n] * ai + d[n] * siaga + f[n] * lari;
    let px = bR.x + m(0), py = bR.y + m(1) - isi * .7 * (1 - pr), pz = bR.z + m(2), pit = (g.gaya ? (g.gaya == 'pundak' ? .16 : -.12) : -.62) * siaga + (g.gaya == 'pundak' ? .3 : .7) * lari + isi * .32, yaw = (g.gaya ? .1 : .42) * siaga + (g.gaya == 'pundak' ? .1 : .95) * lari;
    px += (-.3 - px) * pr; py += (bR.y + b[0] + .2 - py) * pr; pz += (bR.z - 1 - pz) * pr; pit = pit * (1 - pr) + pr * PI2 * .93 + rc * g.naik; const mb = rc * g.mundur, cp = Math.cos(pit), sp = Math.sin(pit); px -= cp * mb; py -= sp * mb;
    const Gm = new T3.Matrix4().makeRotationFromEuler(e1.set(0, yaw * (1 - pr), pit)).setPosition(px, py, pz), q = new T3.Matrix4().multiplyMatrices(H, Gm); o.gun(q); laras.set(g.ujung, g.uy || .1, 0).applyMatrix4(q);
    tR = V3(...g.kanan).applyMatrix4(Gm); tL = V3(...g.kiri).applyMatrix4(Gm);
    if (isi) { const t = (1 - Math.cos(o.rl * 5)) / 2, mg = V3(1, -2, 0).applyMatrix4(Gm); tL = mg.lerp(V3(1.6, 1.5, -2.6).applyMatrix4(Lr), t) } /* tangan kiri mengambil magasin dari rompi */
  } else { const y = 8.2, x = 4.7 - rc; tR = V3(x + (-3 - x) * pr, y + (12.6 - rc - y) * pr, 1); tL = tR.clone(); tL.z = -1 }
  lengan(H, bR, tR, kR, o, w); lengan(H, bL, tL, kL, o, w)
}
let att = {}, noMag = 0; const laras = V3();
/* titik genggam tiap senjata dalam sumbu senjata; bidik = letak senjata dari bahu kanan; naik/mundur = hentakan */
const PEGANG = {
  ar: { kanan: [-1.1, -.9, 0], kiri: [2.1, -.7, 0], bidik: [3.3, .3, -1.25], ujung: 8.2, naik: .07, mundur: 1 },
  smg: { kanan: [-.9, -.9, 0], kiri: [2, -.8, 0], bidik: [3, .3, -1.2], ujung: 4.6, naik: .05, mundur: .7 },
  sn: { kanan: [-1.8, -.8, 0], kiri: [1.8, -.7, 0], bidik: [3.5, .4, -1.25], ujung: 11.8, naik: .13, mundur: 1.3 },
  mg: { kanan: [-1.5, -1.2, 0], kiri: [1.9, -1.3, 0], bidik: [3.2, -.1, -1.2], ujung: 10.4, naik: .05, mundur: 1.1 },
  fl: { kanan: [-1.6, -.8, 0], kiri: [2.3, -.9, 0], bidik: [3.2, -2.7, -1.1], ujung: 7.6, naik: .01, mundur: .25, gaya: 'pinggang' },
  sg: { kanan: [-1.5, -.7, 0], kiri: [1.8, -.9, 0], bidik: [3.4, .3, -1.25], ujung: 7, naik: .16, mundur: 1.3 },
  gl: { kanan: [-1.4, -1.1, 0], kiri: [2, -.8, 0], bidik: [3.3, .2, -1.2], ujung: 6.8, naik: .13, mundur: 1.1 },
  rl: { kanan: [1.4, -.5, 0], kiri: [3, 1.1, -.6], bidik: [.8, -.3, -.1], ujung: 9.8, uy: 2.2, naik: .1, mundur: 1.2, gaya: 'pundak' },
  hb: { kanan: [-3.4, -.7, 0], kiri: [1, -1.1, 0], bidik: [3.4, -2.9, -1], ujung: 14.4, naik: .05, mundur: .9, gaya: 'pinggang' } };
const extra = q => { if (att.scope) { A('cube', q, '#1a1c1c', .8, 1.05, 0, 2.4, .8, .7); A('cube', q, '#7fb4c0', 2.1, 1.05, 0, .2, .5, .5) } if (att.laser) A('cube', q, '#8a2f25', 4.6, -.45, 0, 1.4, .5, .5) }, gagang = (q, x, c = '#1d1f1e') => A('cube', q, c, x, -1, 0, .8, 1.8, .7, 0, 0, -.3);
const GUN = { smg: q => { A('cube', q, '#232626', .6, 0, 0, 4.4, 1.2, .9); A('cube', q, '#1a1c1c', 3.4, .1, 0, 1.8, .6, .6); A('cube', q, '#33342f', -2.4, .1, 0, 1.8, .4, .4); if (!noMag) A('cube', q, '#1a1c1c', .4, -1.7, 0, .7, 2.6, .5); extra(q) },
  ar: q => { extra(q); A('cube', q, '#232626', 1, 0, 0, 7, 1.1, .8); A('cube', q, '#1a1c1c', 5.8, .15, 0, 4, .45, .45); gagang(q, -1.1); A('cube', q, '#3a3c35', 2.6, .05, 0, 3, 1, 1); A('cube', q, '#1a1c1c', .4, .9, 0, 2.6, .35, .5); A('cube', q, '#33342f', -3, -.35, 0, 2.8, 1.3, .7); if (!noMag) { if (att.drum) A('ball', q, '#1a1c1c', 1.2, -1.5, 0, 1.3, 1.3, .8); else A('cube', q, '#1a1c1c', 1.2, -1.3, 0, .9, 1.9, .6) } },
  sn: q => { A('cube', q, '#4b4434', 0, 0, 0, 8, 1.1, .8); A('cube', q, '#1a1c1c', 7.5, .2, 0, 8, .4, .4); A('cube', q, '#1a1c1c', .6, 1.1, 0, 3.4, .7, .7) },
  mg: q => { A('cube', q, '#232626', 1, -.2, 0, 7.6, 1.8, 1.4); A('trunk', q, '#3a3d39', 7, 0, 0, .55, 6, .55, 0, 0, Math.PI / 2); if (!noMag) A('cube', q, '#6a5a2e', .8, -1.6, .9, 2.2, 2, 1.8); A('limb', q, '#3a3d39', 7, 0, .4, .22, 3.4, .22, -.35); A('limb', q, '#3a3d39', 7, 0, -.4, .22, 3.4, .22, .35); if (att.scope) A('cube', q, '#1a1c1c', .8, 1.3, 0, 2.2, .8, .7) },
  sg: q => { A('cube', q, '#2a2420', 2.6, .2, 0, 8, .7, .7); A('cube', q, '#6b4a2e', 1.6, -.6, 0, 3, .8, .9); A('cube', q, '#6b4a2e', -3, -.5, 0, 2.8, 1.3, .7) },
  gl: q => { A('trunk', q, '#33382a', 0, 0, 0, 1.6, 2.6, 1.6, 0, 0, Math.PI / 2); A('trunk', q, '#1f211c', 4, .2, 0, .9, 5, .9, 0, 0, Math.PI / 2); A('cube', q, '#33342f', -3, -.2, 0, 3, 1, .8) },
  rl: q => { A('trunk', q, '#59603c', 1, 2.2, 0, 1.25, 17, 1.25, 0, 0, Math.PI / 2); A('trunk', q, '#2b2e26', -7.6, 2.2, 0, 1.7, 1.6, 1.7, 0, 0, Math.PI / 2); A('cube', q, '#1a1c1c', 1.4, .4, 0, .9, 2.2, .8); A('cube', q, '#1a1c1c', 2.5, 3.7, .6, 1.8, 1, .7); if (!noMag) A('limb', q, '#8a3a2a', 9, 2.2, 0, 1.3, 3, 1.3, 0, 0, Math.PI / 2) },
  hb: q => { A('cube', q, '#202322', 0, 0, 0, 7, 2, 1.8); A('trunk', q, '#33383a', 8.5, .2, 0, .6, 11, .6, 0, 0, Math.PI / 2); A('trunk', q, '#1a1c1c', 5, .2, 0, 1, 3.4, 1, 0, 0, Math.PI / 2); A('cube', q, '#1a1c1c', -4.2, 0, 0, 1, 1.4, 2.6); if (!noMag) { A('cube', q, '#5a5d35', .4, -.6, 2.6, 3, 2.8, 3); A('cube', q, '#c9a24a', .4, 1, 1.5, 1.6, .5, 1.6) } if (att.scope) A('cube', q, '#1a1c1c', -.4, 1.6, 0, 2.6, .9, .8) },
  fl: q => { A('cube', q, '#2c2e2c', .6, 0, 0, 7, 1.2, 1); A('trunk', q, '#7a3a2c', 5.6, 0, 0, .9, 3.4, .9, 0, 0, Math.PI / 2) } };
for (const n in GUN) GUN[n].jenis = n;
const GW = { cmd: 'ar', penembak: 'ar', medis: 'smg', jitu: 'sn', elit: 'ar', berat: 'mg', api: 'fl', gebrak: 'sg', pelontar: 'gl', basoka: 'rl', kal50: 'hb' };
const SK = '#b98f6e', LOOK = {
  gebrak: { pant: '#46402f', coat: '#5f5138', vest: '#362c20', skin: SK, helm: '#4a3b2c', glove: '#26231f', gun: GUN.sg },
  pelontar: { pant: '#434c38', coat: '#515e47', vest: '#75592a', skin: SK, helm: '#4a5638', glove: '#26231f', gun: GUN.gl, pack: '#343c25' },
  basoka: { pant: '#4e5035', coat: '#606347', vest: '#403f27', skin: SK, helm: '#665a32', glove: '#26231f', gun: GUN.rl, pack: '#6b3527' },
  kal50: { pant: '#353e43', coat: '#414f56', vest: '#252d32', skin: SK, helm: '#2d3a44', glove: '#1b1d1e', gun: GUN.hb, pack: '#75592a', w: 1.12 },
  cmd: { pant: '#3b4031', coat: '#4a513a', vest: '#2d3125', skin: SK, beret: '#a3352a', glove: '#26231f', gun: GUN.ar, pack: '#33382a' },
  penembak: { pant: '#4a5140', coat: '#545c45', vest: '#353b2c', skin: SK, helm: '#4c5440', glove: '#26231f', gun: GUN.ar, pack: '#3d4433' },
  medis: { pant: '#50595a', coat: '#a5a393', vest: '#7d7c70', skin: SK, helm: '#c9c5b4', glove: '#d8d4c4', gun: GUN.smg, pack: '#c9c5b4', cross: 1 },
  jitu: { pant: '#57513a', coat: '#645d42', vest: '#4a4530', skin: SK, helm: '#59603c', glove: '#3a3628', gun: GUN.sn, pack: '#4c5233' },
  berat: { pant: '#2f363b', coat: '#3b444a', vest: '#23292d', skin: SK, helm: '#2c3338', glove: '#1b1d1e', gun: GUN.mg, pack: '#4b3a26', w: 1.15 },
  api: { pant: '#a98726', coat: '#b89530', skin: '#8f7730', helm: '#b89530', mask: 1, boot: '#2a2b28', glove: '#2a2b28', gun: GUN.fl, tank: '#7a3a2c' } };
Object.assign(LOOK, { elit: { pant: '#1d2023', coat: '#24282c', vest: '#131517', skin: '#2d2a28', helm: '#1a1d20', glove: '#0f1011', pouch: '#1a1d1f', boot: '#0f1011', gun: GUN.ar }, bandit: { pant: '#3a3530', coat: '#5a3128', vest: '#1d1b19', skin: SK, hair: '#14110f', glove: '#1b1916', pouch: '#4a3b26', pack: '#2a241e' }, invasi: { pant: '#3c434a', coat: '#4d565e', vest: '#23282d', skin: SK, helm: '#39424a', glove: '#17191b', pouch: '#31383e', pack: '#2b3238', boot: '#17181a' } });
const CAT = { bandit: [2.1, 1.25, .8], invasi: [.95, .95, 1.9] };
/* musuh memakai pembuat model yang sama; bangkai kendaraan menghitam dan berasap */
function musuh3(z, fall) {
  const k = z.k, b = MOTOR[z.rk] || z.rk == 'panser'; z.k = z.rk; z.lv = 1; if (b) warna = fall ? [.22, .2, .19] : CAT[z.fk] || CAT.bandit; unit(z, .033); warna = null; z.k = k;
  if (b && fall) { const t = performance.now() / 900 + z.x; for (let i = 0; i < 3; i++) { const u = (t + i / 3) % 1; K('#2c2926', z.x + Math.sin(t + i) * 3, 12 + u * 34, z.y, (3.5 + u * 6) * (1 - u * u)) } G('#ff7a2a', z.x, 11 + Math.sin(t * 11), z.y, 2.6, 3.4, 2.6, t) }
}
const CIV = [['#3e5a6b', '#3a3f48', '#4a3523'], ['#84483f', '#514738', '#211c18'], ['#5f7050', '#43434a', '#8a7148']].map(c => ({ coat: c[0], pant: c[1], hair: c[2], skin: SK, sleeve: SK }));
const ZOM = { jalan: [['#6d4d3b', '#3a4046', '#33291f'], ['#4a5760', '#453c31', '#241f1b'], ['#7a7058', '#33363a', '#56493a']].map(c => ({ coat: c[0], pant: c[1], hair: c[2], skin: '#8b9480', sleeve: '#8b9480', arms: 'grab', lean: .22, tilt: -.25, eye: '#d8c84a' })),
  lari: { coat: '#57302b', pant: '#2f2b30', hair: '#3a1f1a', skin: '#8d6a60', sleeve: '#8d6a60', shin: '#8d6a60', arms: 'grab', lean: .55, eye: '#e0a53a', boot: '#8d6a60' },
  ludah: { coat: '#69733f', pant: '#45432f', hair: '#59633a', skin: '#8a9a55', sleeve: '#8a9a55', arms: 'grab', lean: .05, w: 1.25, eye: '#e3f07a' },
  raksasa: { coat: '#4e4551', pant: '#35333c', hair: '#33312a', skin: '#7d8a6a', sleeve: '#7d8a6a', arms: 'grab', lean: .3, w: 1.6, eye: '#e0a53a' },
  titan: { coat: '#7d4b43', pant: '#3f3029', hair: '#6a3b36', skin: '#8d574d', sleeve: '#8d574d', shin: '#8d574d', boot: '#5a3631', arms: 'grab', lean: .38, w: 1.75, eye: '#ffcf3a' } };
const turn = (e, want, sp) => { let d = (want - (e.f3 ?? want)) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return e.f3 = (e.f3 ?? want) + d * sp };
/* arah hadap dihitung dari gerak nyata, atau dari sasaran kalau sedang menembak */
function heading(e, aim, sp = .22) { const dx = e.x - (e.x3 ?? e.x), dz = e.y - (e.y3 ?? e.y), mv = Math.hypot(dx, dz); e.x3 = e.x; e.y3 = e.y; e.am = (e.am || 0) + ((mv > .05 && mv < 12 ? 1 : 0) - (e.am || 0)) * .25; return turn(e, aim != null ? aim : mv > .05 ? Math.atan2(dz, dx) : e.f3 ?? .8, sp) }
const R = new T3.Matrix4(), R2 = new T3.Matrix4();
const root = (x, y, z, a, s = 1, rz = 0) => R.compose(v1.set(x, y + angkat, z), q1.setFromEuler(e1.set(0, -a, rz, 'YXZ')), v2.set(s, s, s));
const PI2 = Math.PI / 2, tiang = (M, c, x, y, z, r, l) => A('trunk', M, c, x, y, z, r, l, r, 0, 0, PI2);
const roda = (M, x, z, r) => { A('trunk', M, '#1b1c1b', x, r, z, r, 2.6, r, PI2); A('trunk', M, '#4c4e48', x, r, z, r * .45, 3, r * .45, PI2) };
/* memanggil root lagi, jadi badan kendaraan yang masih digambar sesudahnya harus memakai salinan matriks */
const menara = (u, y) => R2.copy(root(u.x, y, u.y, u.aim));
/* kapal: badan bergoyang mengikuti ombak, busa di haluan dan buritan, lampu navigasi */
const t0 = { x: 0, y: 0 }, KAPAL = { patroli: 1, korvet: 1, fregat: 1 };
function lambung(u, p, l, t, c, d) {
  const w = performance.now() / 1000 + u.x * .01, a = heading(u, null), y = -13 + (u.down ? -5 : Math.sin(w * 1.1) * .7), M = new T3.Matrix4().copy(root(u.x, y, u.y, a, 1, (u.down ? -.07 : 0) + Math.sin(w * .8) * .012)), n = p / 2; u.tp = w * 1.6;
  A('cube', M, d, -p * .06, t * .42, 0, p * .8, t * .84, l * .86); A('cube', M, c, -p * .06, t * .86, 0, p * .82, t * .3, l);
  for (const s of [1, -1]) { A('cube', M, d, n * .78, t * .46, s * l * .2, p * .24, t * .8, l * .42, 0, s * .3); A('cube', M, c, n * .78, t * .94, s * l * .22, p * .25, t * .28, l * .46, 0, s * .3) }
  A('cube', M, '#7d3b33', -p * .06, .4, 0, p * .805, 1, l * .87); A('cube', M, '#5a666b', -p * .06, t * 1.02, 0, p * .8, .4, l * .9);
  const f = .25 + (u.am || 0); for (const s of [1, -1]) { A('cube', M, '#b4c8cb', n * .8, .5, s * l * .46, p * .2 * (.6 + f * .5), .5, .6 + f * 1.4, 0, s * .3); A('cube', M, '#8fa9ae', -p * .1, .3, s * l * .5, p * .7, .4, .5 + f) } if (u.am > .1) for (let i = 0; i < 5; i++) A('cube', M, '#a9c0c4', -n - i * 9 * u.am, .3, Math.sin(w * 5 + i) * 2, 8, .4, l * (.75 - i * .1));
  const q = M.elements, N = (x, h, z, k, r) => G(k, q[0] * x + q[8] * z + q[12], y + h, q[2] * x + q[10] * z + q[14], r, r, r); N(n * .3, t + 5, l * .5, '#4ad07a', .7); N(n * .3, t + 5, -l * .5, '#ff4a3a', .7); N(-n * .85, t + 4, 0, '#fff2cc', .8);
  if (u.down) for (let i = 0; i < 3; i++) K('#2e2c28', u.x - i * 5, 12 + i * 9 + Math.sin(w * 2 + i) * 2, u.y, 5 + i * 2);
  return M
}
const bangun = (M, x, y, p, t, l) => { A('cube', M, '#8a959a', x, y, 0, p, t, l); A('cube', M, '#6f7b80', x, y + t / 2, 0, p + 1, 1, l + 1); for (let i = -2; i < 3; i++) for (const s of [1, -1]) A('cube', M, '#262f32', x + i * p * .17, y + 1, s * (l / 2 + .1), 2.4, 2.2, .3) };
const tiangRadar = (u, M, x, y, h) => { A('trunk', M, '#5f6b70', x, y + h / 2, 0, 1.4, h, 1.4); A('cube', M, '#5f6b70', x, y + h * .6, 0, 1, 1, 12); A('cube', M, '#3c464a', x, y + h, 0, 1.6, 2.4, 13, 0, u.tp); A('ball', M, '#b9b5a3', x - 5, y + 3, 0, 2.6, 2.6, 2.6); A('cube', M, '#a3382a', x - 4, y + h * .86, 0, 5, 1.5, .3); A('cube', M, '#d9d5c8', x - 4, y + h * .86 - 1.5, 0, 5, 1.5, .3) };
/* menara senjata di geladak, berputar ke sasaran */
const dek = (u, M, x, h) => { const q = M.elements; t0.x = q[0] * x + q[12]; t0.y = q[2] * x + q[14]; return R2.copy(root(t0.x, M.elements[13] + h, t0.y, u.aim)) };
/* kendaraan selain panser */
const bilah = (M, x, y, z, r, t) => { for (let i = 0; i < 3; i++) A('cube', M, '#1d211a', x + Math.cos(t + i * 2.094) * r / 2, y, z - Math.sin(t + i * 2.094) * r / 2, r, .5, 2.4, 0, t + i * 2.094) };
const MOTOR = {
  truk(u) {
    const a = heading(u, null), M = new T3.Matrix4().copy(root(u.x, 0, u.y, a)), c = '#59623f', d = '#434b34';
    for (const z of [7.6, -7.6]) for (const x of [-18, -9, 15]) { roda(M, x, z, 4.2); A('cube', M, d, x, 8.8, z, 9.6, .8, 3.4) }
    A('cube', M, '#2b2e26', 0, 6.6, 0, 52, 2.4, 9); A('cube', M, c, 21, 10.2, 0, 11, 5.6, 13); A('cube', M, d, 26.8, 9.6, 0, .8, 4, 9); for (let i = -3; i < 4; i++) A('cube', M, '#23251d', 27.3, 9.6, i * 1.3, .3, 3.4, .5);
    A('cube', M, c, 11, 13.6, 0, 11, 11, 14); A('cube', M, '#23292b', 16.8, 16, 0, .6, 4.4, 12); for (const z of [7.1, -7.1]) { A('cube', M, '#23292b', 11.6, 16, z, 6.4, 4, .4); A('cube', M, d, 16, 15, z * 1.22, .5, 3, 1.6) } A('cube', M, d, 11, 19.6, 0, 11.4, 1, 14.4);
    A('cube', M, '#2b2e26', 28, 6.4, 0, 1.6, 2.6, 14); for (const z of [5, -5]) { A('cube', M, '#e8dcae', 27, 12, z * 1.1, .8, 1.8, 1.8); A('trunk', M, '#1b1c1b', 4, 14, z * 1.35, .7, 12, .7) }
    A('cube', M, d, -11, 9.4, 0, 31, 1.6, 15); for (const z of [7.2, -7.2]) { A('cube', M, c, -11, 12, z, 31, 4, .8); for (const x of [-25, -18, -11, -4, 3]) A('cube', M, d, x, 12.6, z * 1.05, 1, 5.4, .8) }
    A('cube', M, '#6b7150', -11, 19, 0, 30.4, 9, 14.6); for (const x of [-25, -18, -11, -4, 3]) A('cube', M, '#5d6345', x, 19.4, 0, .9, 10.2, 15.4); A('cube', M, '#23251d', -26.4, 17, 0, .4, 9, 11); A('cube', M, d, -26.8, 11, 0, .8, 4, 14); A('trunk', M, '#1b1c1b', -1, 7, -7.6, 3.4, 1.6, 3.4, PI2);
    if (u.isi && u.fase < 2) for (let i = 0; i < Math.min(2, u.isi.length); i++) A('ball', M, '#4c5440', -24.6, 17.6, i * 5 - 2.5, 1.9, 1.7, 1.9)
  },
  cinuk(u) {
    const a = heading(u, null), y = u.h || 0, M = new T3.Matrix4().copy(root(u.x, y, u.y, a, 1, -.1 * (u.am || 0))), c = '#565e45', d = '#3f4634', t = performance.now() / 1000 * 22;
    A('cube', M, c, -2, 9.4, 0, 62, 11.6, 13); A('cube', M, d, -2, 4.4, 0, 60, 2, 11.6); A('ball', M, c, 29, 9, 0, 9.4, 6.4, 6.2); A('ball', M, '#22303a', 33, 10.6, 0, 5.4, 3.6, 4.8); A('cube', M, c, 30, 6, 0, 10, 3, 9); for (const z of [2.3, -2.3]) A('cube', M, d, 34, 11.6, z * .5, 7, .5, .5, 0, 0, -.5);
    for (const z of [6.7, -6.7]) { for (let i = 0; i < 5; i++) A('ball', M, '#22303a', 14 - i * 9, 11, z, 1.5, 1.5, .5); A('cube', M, d, -5, 5.4, z * 1.12, 34, 4.4, 3); A('cube', M, '#b9b5a3', -22, 11, z, 5, .9, .3) }
    A('cube', M, c, 22, 17.6, 0, 13, 6.4, 7, 0, 0, -.12); A('trunk', M, d, 23, 23, 0, 2, 4, 2); A('cube', M, c, -27, 21, 0, 12, 14, 6, 0, 0, .14); A('cube', M, d, -27, 14.6, 0, 18, 5, 9); A('trunk', M, d, -28, 30, 0, 2, 5, 2); A('cube', M, d, -2, 16, 0, 44, 1.6, 5);
    for (const z of [6, -6]) { tiang(M, d, -24, 18, z * 1.15, 2.7, 13); tiang(M, '#1b1c1b', -31, 18, z * 1.15, 2, 2.4) } if (u.gb || u.fase) A('cube', M, d, -36, u.fase == 1 ? 4.6 : 7, 0, 10, 1, 11, 0, 0, u.fase == 1 ? .5 : .9); else A('cube', M, d, -33.5, 9, 0, 1, 10, 11, 0, 0, -.25);
    for (const [x, z] of [[19, 5.4], [19, -5.4], [-21, 7], [-21, -7]]) { A('trunk', M, '#22251f', x, 2.6, z, .7, 4, .7); A('trunk', M, '#1b1c1b', x, 1.4, z, 1.9, 1.8, 1.9, PI2) }
    bilah(M, 23, 25.4, 0, 33, t); bilah(M, -28, 33, 0, 33, -t + 1); const C = Math.cos(a), S2 = Math.sin(a); baling(u.x + C * 23, y + 25.6, u.y + S2 * 23, 33, y); baling(u.x - C * 28, y + 33.2, u.y - S2 * 28, 33, y); G('#ff4a3a', u.x - C * 2, y + 3, u.y - S2 * 2, .9, .9, .9);
    if (u.gb) { const g = u.gb; g.f3 = a; angkat = g.h; unit(g, .033); angkat = 0; const l = Math.max(2, y - g.h - 12); for (const q of [-9, 9]) for (const z of [-4, 4]) A('cube', M, '#17181a', q * .5, 4 - l / 2, z * .5, .4, l, .4, z * .04, 0, q * .03) }
  },
  /* Little Bird: kabin bulat, rangka ekor, dan dua prajurit duduk di bangku luar tiap sisi */
  littlebird(u) {
    const a = heading(u, null), y = u.h || 0, M = new T3.Matrix4().copy(root(u.x, y, u.y, a, 1, -.14 * (u.am || 0))), c = '#1f2326', d = '#15181a', t = performance.now() / 1000 * 30;
    A('ball', M, c, 3, 10.5, 0, 10.5, 7, 6.2); A('ball', M, '#2c3d47', 7.2, 11.2, 0, 7.6, 5.4, 5.4); A('cube', M, c, -4, 11, 0, 11, 8.4, 8.6); A('cube', M, d, 5, 5.2, 0, 15, 1.6, 7.4); for (const z of [1.6, -1.6]) A('cube', M, d, 10.6, 13, z * 1.6, 6, .5, .5, 0, 0, -.8);
    tiang(M, c, -18, 13, 0, 1.7, 21); A('cube', M, d, -28, 17, 0, 5, 9, .8, 0, 0, .35); A('cube', M, d, -27, 13, 0, 3.6, .6, 10); bilah(M, -28, 13.4, 1.4, 0, 0); for (let i = 0; i < 2; i++) A('cube', M, '#3a3f42', -28.4, 13.6, 1.5, 9, .9, .3, 0, 0, t * 1.4 + i * PI2);
    A('trunk', M, d, -1, 17.4, 0, 2, 4.6, 2); bilah(M, -1, 20, 0, 25, t);
    for (const s of [1, -1]) { A('cube', M, d, 1, 1, s * 8, 25, .9, .9); for (const x of [-5, 6]) A('cube', M, d, x, 3.4, s * 7, .7, 5.4, .7, s * .35); A('cube', M, '#2a2e31', 0, 6, s * 8.4, 19, .9, 3.4);
      for (let i = 0; i < 2; i++) if ((u.isi ? u.isi.length : 4) > i * 2 + (s > 0 ? 0 : 1)) { const x = 5 - i * 9.4, z = s * 9; A('cube', M, '#24282c', x, 10.2, z, 3.6, 6.4, 4.4); A('cube', M, '#131517', x, 10.6, z + s * .5, 3.9, 4.2, 4.2); A('ball', M, '#2d2a28', x, 15, z, 1.9, 2.2, 1.9); A('ball', M, '#1a1d20', x, 15.9, z, 2.4, 1.9, 2.4); for (const q of [-1.1, 1.1]) { A('cube', M, '#1d2023', x + q, 7.2, z + s * 2.6, 1.7, 1.7, 5.4); A('cube', M, '#1d2023', x + q, 4, z + s * 5, 1.5, 5.6, 1.6); A('cube', M, '#0f1011', x + q, 1.2, z + s * 5.6, 1.7, 1.3, 2.8) } A('cube', M, '#111314', x + 1.4, 9.6, z + s * 3, 8, 1.1, 1.1, 0, s * .35, -.3) } }
    baling(u.x - Math.cos(a), y + 20.2, u.y - Math.sin(a), 25, y); G('#ff4a3a', u.x - Math.cos(a) * 28, y + 20, u.y - Math.sin(a) * 28, .7, .7, .7)
  },
  /* pesawat angkut empat baling-baling */
  herkules(u) {
    const a = heading(u, null), y = u.h || 0, ac = u.k == 'ac130', M = new T3.Matrix4().copy(root(u.x, y, u.y, a)).multiply(new T3.Matrix4().makeRotationX(u.miring || 0)), c = ac ? '#565c60' : '#6a7378', d = ac ? '#3f4549' : '#525b60', t = performance.now() / 1000 * 34;
    A('cube', M, c, -4, 10, 0, 74, 13, 13); A('ball', M, c, 33, 9.4, 0, 14, 6.6, 6.5); A('ball', M, '#22303a', 38, 12.4, 0, 6, 3, 5); A('cube', M, c, -46, 13, 0, 22, 8, 10, 0, 0, -.3); A('cube', M, d, -38, 6.6, 0, 16, .9, 10, 0, 0, -.35); A('cube', M, c, 4, 17.4, 0, 15, 2, 118); A('cube', M, d, -3.4, 17.6, 0, 3, 1.2, 116);
    A('cube', M, c, -50, 27, 0, 13, 22, 1.8, 0, 0, .3); A('cube', M, d, -51, 17, 0, 11, 1.4, 42); for (const z of [6.4, -6.4]) A('cube', M, d, -2, 4.6, z * 1.1, 24, 5, 4);
    for (const z of [19, -19, 37, -37]) { tiang(M, d, 10, 15.4, z, 2.7, 17); A('ball', M, '#23292b', 19, 15.4, z, 2.4, 1.6, 1.6); for (let i = 0; i < 2; i++) A('cube', M, '#1b1d1a', 20, 15.4, z, .4, 14, 1.2, t + i * PI2) }
    return M
  },
  /* AC-130: badan Herkules dengan meriam di sisi kiri (z negatif): 25 mm di depan, 40 mm dan 105 mm di belakang */
  ac130(u) {
    const M = MOTOR.herkules(u), g = '#1b1e1f'; A('cube', M, g, 22, 10, -6.6, 7, 5, 1.4); for (const x of [21, 23]) A('cube', M, g, x, 9, -11, .8, .8, 9);
    A('cube', M, g, -14, 10, -6.6, 6, 6, 1.4); A('cube', M, g, -14, 9.4, -13, 1.3, 1.3, 14); A('cube', M, g, -24, 10, -6.6, 9, 7, 1.4); A('cube', M, g, -24, 9, -14, 2.2, 2.2, 16); A('cube', M, g, -24, 9, -22, 3.2, 3.2, 3);
    A('ball', M, '#2a3236', 30, 4.6, -4, 3, 3, 3); for (const s of [1, -1]) { A('ball', M, '#3f4549', 3, 14, s * 27, 11, 2.4, 2.4) }
  },
  /* penerjun: prajurit biasa di bawah payung */
  parasut(u) {
    const y = u.h || 0, o = u.org ||= { lv: 1, an: 0, am: 0, fl: 0, aim: 0, tz: 0, mv: 0, h: 0 }, w = Math.sin(performance.now() / 600 + u.x) * .1; Object.assign(o, { k: u.jenis || 'penembak', w: u.jenis || 'penembak', x: u.x, y: u.y, f3: u.f3 || 0 }); angkat = y; unit(o, .033); angkat = 0;
    const M = new T3.Matrix4().copy(root(u.x, y, u.y, u.f3 || 0, 1, w)); A('ball', M, '#767c55', 0, 49, 0, 18, 7, 18); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; A('ball', M, i % 2 ? '#6b7150' : '#868c63', Math.cos(q) * 11, 47.5, Math.sin(q) * 11, 7.4, 5.4, 7.4) }
    for (let i = 0; i < 6; i++) { const q = i / 6 * TAU, C = Math.cos(q), S2 = Math.sin(q); for (let j = 0; j < 5; j++) A('cube', M, '#d9d6c4', C * (2 + j * 3.2), 18.5 + j * 5.8, S2 * (2 + j * 3.2), .28, 6.8, .28, S2 * .5, 0, -C * .5) }
  },
  rantis(u) {
    const a = heading(u, null), M = new T3.Matrix4().copy(root(u.x, 0, u.y, a)), c = '#8a7d5a', d = '#766a4b';
    for (const z of [7, -7]) for (const x of [-10, 10]) roda(M, x, z, 3.8);
    A('cube', M, d, 0, 6, 0, 32, 4, 13); A('cube', M, c, 10.5, 8.8, 0, 10, 2.6, 12.6); A('cube', M, c, -3, 11, 0, 17, 6.4, 13); A('cube', M, '#23292b', 5.4, 11.8, 0, 1, 3.6, 11, 0, 0, .25); for (const z of [6.6, -6.6]) for (const x of [-7.4, .4]) A('cube', M, '#23292b', x, 12, z, 5.4, 2.8, .4);
    A('cube', M, d, -13.5, 9.4, 0, 6, 3.4, 12.4); A('cube', M, '#2b2e26', 16.4, 6, 0, 1.4, 3, 13); for (const z of [4.6, -4.6]) A('cube', M, '#e8dcae', 15.8, 9, z, .6, 1.4, 1.8);
    const t = menara(u, 14.2); A('trunk', t, '#5e553b', 0, .5, 0, 4.4, 1, 4.4); A('trunk', t, '#4a513a', -2, 3, 0, 1.6, 4.4, 2); A('ball', t, '#4c5440', -2, 6.4, 0, 1.8, 1.6, 1.8); A('cube', t, d, 3, 4, 2.8, .7, 4, 3); A('cube', t, d, 3, 4, -2.8, .7, 4, 3); GUN.hb(J(t, 4 - (u.rc || 0), 4.6, 0)); 
    for (const z of [6.9, -6.9]) { A('cube', M, c, 10, 8, z, 9.4, 1.4, 3); A('cube', M, c, -10.5, 8, z, 9.4, 1.4, 3); A('cube', M, '#3b3527', -3.4, 11, z, .4, 5.6, .3); A('cube', M, d, 7, 11.6, z * 1.16, .5, 1.8, 1.4) } for (const x of [-9, -5, -1, 3]) A('cube', M, d, x, 14.6, 0, .7, .8, 12.4); tiang(M, '#1b1c1b', -17.4, 10, 0, 3.4, 1.8); A('cube', M, '#3b3527', 15.8, 8.6, 0, .4, 1.8, 6); A('limb', M, '#22251f', -14, 21, 5, .14, 11, .14); A('cube', M, '#6b5a36', -13.5, 12, -2, 5, 2.2, 5);
    if (u.mz > 0) muzzle(u, u.aim, 19, 19, 1.4)
  },
  tank(u) {
    const a = heading(u, null), M = new T3.Matrix4().copy(root(u.x, 0, u.y, a)), c = '#59623f', d = '#474f33', roll = (u.an || 0) * 3;
    for (const z of [10.5, -10.5]) { A('cube', M, '#1d1e1b', 0, 4.4, z, 44, 5.4, 6); A('cube', M, '#1d1e1b', 0, 4, z, 36, 8, 6); for (let x = -15; x <= 15; x += 7.5) A('trunk', M, '#4c4e48', x, 3.8, z, 2.9, 6.4, 2.9, PI2, roll); A('cube', M, d, 0, 8.6, z, 46, 1.4, 7) }
    A('cube', M, c, 0, 8, 0, 42, 6, 16); A('cube', M, c, 20.5, 8, 0, 8, 5, 15.8, 0, 0, -.6); A('cube', M, d, -16, 11.4, 0, 10, 1.4, 15); for (const z of [5, -5]) A('cube', M, '#23251d', -17, 12.2, z, 6, .6, 4);
    const t = menara(u, 11.4), k = (u.kc || 0) * 4; A('cube', t, '#626c46', -1, 3.2, 0, 19, 5.4, 14); A('cube', t, '#626c46', 8, 3, 0, 8, 4.4, 10, 0, 0, -.28); A('cube', t, d, -12, 3.4, 0, 5, 4, 13); tiang(t, '#3d4430', 13 - k, 3.4, 0, 1.9, 5); tiang(t, '#4a5236', 22 - k, 3.4, 0, 1.05, 19); tiang(t, '#2b2e26', 32 - k, 3.4, 0, 1.6, 3.4);
    A('trunk', t, d, -3, 6.6, 3.4, 3, 1.6, 3); A('cube', t, '#202322', 1.6, 8.4, 3.4, 6, .9, .9); A('limb', t, '#22251f', -11, 16, -5, .16, 11, .16); 
    for (const z of [13.6, -13.6]) for (let x = -18; x <= 18; x += 9) A('cube', M, c, x, 7.6, z, 8.4, 3.6, .6); for (const z of [7, -7]) { A('cube', M, '#e8dcae', 23.6, 9.6, z, .7, 1.3, 2); A('cube', M, '#2b2e26', 24, 6, z * .6, 1.2, 1.6, 1.2); A('cube', M, '#8a2f25', -21.4, 10, z, .5, 1, 1.6) } tiang(M, '#23251d', -21, 8, 0, 1.5, 3); for (let i = 0; i < 4; i++) A('cube', M, '#23251d', -19 + i * 2.2, 11.4, 0, 1, .5, 9);
    for (const z of [7.6, -7.6]) for (let i = 0; i < 3; i++) A('trunk', t, '#2b2e26', 4 + i * 1.8, 4.4, z, .7, 2.4, .7, z > 0 ? 1 : -1); A('trunk', t, '#4a5236', -3, 6.5, -3.4, 2.6, 1, 2.6); A('cube', t, '#23292b', 3.4, 6.4, -3, 2, 1.6, 2.4); for (const y of [2, 4.4]) A('cube', t, '#2b2e26', -15, y, 0, .5, .5, 12.6); A('cube', t, '#6b5a36', -13.6, 5.6, 2.4, 3, 2.4, 5); tiang(t, '#3d4430', 23 - k, 3.4, 0, 1.45, 3);
    if (u.kc > .86) muzzle(u, u.aim, 36, 15, 3); else if (u.mz > 0) muzzle(u, u.aim, 8, 20)
  },
  heli(u) {
    const a = heading(u, u.hd ?? (u.tz ? u.aim : null)), y = u.h || 0, M = root(u.x, y, u.y, a, 1, u.down ? .12 : -.16 * (u.am || 0)).multiply(new T3.Matrix4().makeRotationX(u.down ? 0 : u.miring || 0)), c = '#4a523b', d = '#3a412f', t = performance.now() / 1000 * (u.down ? 2 : 24);
    A('ball', M, c, 4, 9, 0, 15, 6, 4.6); A('ball', M, '#26343a', 12, 10.6, 0, 6.4, 4, 3.4); A('ball', M, '#26343a', 6, 13, 0, 5.4, 4, 3.3); A('cube', M, c, -6, 11, 0, 14, 7, 7); A('trunk', M, c, -24, 11, 0, 1.6, 28, 1.6, 0, 0, PI2); A('cube', M, d, -37, 16, 0, 5, 12, 1, 0, 0, .35); A('cube', M, d, -35, 11, 0, 4, .7, 11);
    for (const z of [5.4, -5.4]) A('trunk', M, d, -7, 14, z, 2, 10, 2, 0, 0, PI2); A('cube', M, d, -2, 8, 0, 6, 1, 26); for (const z of [8, -8]) tiang(M, '#2b2e26', -1, 6, z, 1.9, 9); for (const z of [12, -12]) tiang(M, '#8f8a6c', -1, 6.6, z, .9, 9);
    tiang(M, '#1d201c', 13, 3.4, 0, .6, 9); A('ball', M, '#2b2e26', 15, 6, 0, 2, 1.8, 1.8); for (const z of [4.4, -4.4]) { A('limb', M, '#22251f', 4, 5, z, .6, 5, .6); A('ball', M, '#1b1c1b', 4, .4, z, 1.8, 1.8, 1) } A('trunk', M, '#22251f', -4, 17, 0, 1.2, 4, 1.2);
    for (const q of [0, PI2]) A('cube', M, '#1d211a', -4, 19.4, 0, 66, .5, 2.2, 0, t + q); for (const q of [0, PI2]) A('cube', M, '#1d211a', -38, 19, 1.4, 12, 1, .4, 0, 0, t * 1.4 + q); if (!u.down) baling(u.x - Math.cos(a) * 4, y + 19.6, u.y - Math.sin(a) * 4, 33, y); if (u.mz > 0) muzzle(u, u.aim, 18, y + 3, 1.3)
  },
  a10(u) { badanA10(new T3.Matrix4().copy(root(u.x, u.h || 0, u.y, heading(u, null))), 1) },
  f35(u) {
    const a = heading(u, u.hd ?? (u.tz ? u.aim : null)), y = u.h || 0, M = new T3.Matrix4().copy(root(u.x, y, u.y, a, 1, u.down ? .1 : 0)).multiply(new T3.Matrix4().makeRotationX(u.down ? .12 : u.miring || 0)), q = new T3.Vector3();
    badanF35(M, (x, p, z) => q.set(x, p, z).applyMatrix4(M).toArray(), a, u.down ? 0 : u.gas ?? .6);
    if (!u.down && Math.abs(u.miring || 0) > .3) for (const s of [1, -1]) for (let i = 0; i < 4; i++) K('#d5dcdc', ...q.set(-12 - i * 6, .6, s * 21).applyMatrix4(M).toArray(), .5 + i * .14); /* uap di ujung sayap saat berbelok tajam */
    if (u.mz > 0) muzzle(u, u.aim, 24, y + 1, 1.5)
  },
  howitzer(u) {
    const a = heading(u, u.tz ? u.aim : null), M = new T3.Matrix4().copy(root(u.x, 0, u.y, a)), c = '#5d6647', d = '#434b34', rc = u.kc || 0; u.el = (u.el ?? .75) + ((u.mv ? .08 : .75) - (u.el ?? .75)) * .06;
    for (const z of [7, -7]) roda(M, 0, z, 4.2); A('cube', M, d, 0, 4.4, 0, 9, 3, 11); A('cube', M, c, 1, 6.6, 0, 6, 3, 7);
    for (const s of [1, -1]) { A('cube', M, c, -13, 2.2, s * 5.6, 20, 1.8, 2, 0, s * .28); A('cube', M, d, -22.5, 1.6, s * 8.3, 2, 3.2, 3.6) } A('cube', M, c, 9, 2, 0, 12, 1.6, 2); A('trunk', M, d, 14, .6, 0, 3.4, 1.2, 3.4);
    const t = J(M, 0, 10, 0, 0, 0, u.el), q = rc * 7; for (const z of [2.6, -2.6]) A('cube', t, d, 1, -1, z, 15, 1.4, 1); tiang(t, c, 2, 0, 0, 2.3, 13); tiang(t, '#6b7553', 13 - q, 0, 0, 1.35, 24); tiang(t, '#2b2e26', 26 - q, 0, 0, 2.1, 4); A('cube', t, '#2b2e26', -7 - q, 0, 0, 4, 4, 4);
    if (u.mz > 0 || rc > .9) api(u.x + Math.cos(a) * 28 * Math.cos(u.el), 10 + 28 * Math.sin(u.el), u.y + Math.sin(a) * 28 * Math.cos(u.el), a, 3.4);
    /* dua awak meriam */
    const f = flash; for (const [x, z, kn] of [[-9, 9, 0], [-12, -3, 1]]) { const ca = Math.cos(a), sa = Math.sin(a); human(root(u.x + ca * x - sa * z, 0, u.y + sa * x + ca * z, a + (z > 0 ? -.5 : .2), .94), { ...LOOK.penembak, gun: null, arms: '', kn: u.mv ? 0 : kn, pr: 0, rl: 0, rc: 0, ai: 0, pack: 0 }, (u.an || 0) * 1.5, (u.am || 0) * .6) } flash = f
  },
  patroli(u) { const M = lambung(u, 62, 15, 9, '#6d7a80', '#465157'); A('cube', M, '#7f8b90', -4, 13, 0, 20, 8, 11); A('cube', M, '#20282b', 4.6, 14.2, 0, 4, 3.6, 10.4, 0, 0, .3); A('cube', M, '#596569', -6, 18, 0, 14, 1.6, 12); A('trunk', M, '#3c4448', -8, 24, 0, .7, 12, .7); A('cube', M, '#4a5458', -8, 27, 0, 1.4, 1.6, 9, 0, u.tp); A('cube', M, '#343b3e', -23, 11, 0, 10, 3, 9);
    const t = dek(u, M, 17, 10); A('trunk', t, '#4e5a5e', 0, 1.6, 0, 3, 3.4, 3); A('cube', t, '#59656a', 2, 5.6, 0, 1, 5, 6); GUN.hb(J(t, 4 - (u.rc || 0), 8.4, 0)); A('trunk', t, '#4e5a5e', 2.6, 5, 0, .8, 6, .8); human(J(t, -5, 0, 0), awak(u.rc || 0, u.tz), 0, 0); if (u.mz > 0) muzzle(t0, u.aim, 18, 18.4, 1.4) },
  korvet(u) { const M = lambung(u, 100, 20, 11, '#78858b', '#4b575d'); bangun(M, -4, 15, 34, 10, 16); A('cube', M, '#8a959a', 0, 25, 0, 18, 9, 13); A('cube', M, '#20282b', 9.2, 26, 0, .8, 3, 12); tiangRadar(u, M, -4, 29, 15); A('cube', M, '#5a666b', -20, 20, 0, 9, 10, 9, 0, 0, -.12); for (const z of [5, -5]) tiang(M, '#4a5559', -30, 15, z, 2, 11);
    const t = dek(u, M, 31, 12), k = (u.kc || 0) * 3; A('ball', t, '#8a959a', 0, 2.6, 0, 6, 5, 5.4); tiang(t, '#3a4347', 10 - k, 4.4, 0, 1, 15); tiang(t, '#22292b', 17 - k, 4.4, 0, 1.5, 2.4); if (u.mz > 0 || u.kc > .9) muzzle(t0, u.aim, 22, 17, 2.4) },
  fregat(u) { const M = lambung(u, 128, 25, 13, '#808c92', '#515d63'); bangun(M, 2, 18, 44, 12, 20); A('cube', M, '#8f9a9f', 10, 30, 0, 22, 11, 17); A('cube', M, '#20282b', 21.2, 31.5, 0, .8, 3.4, 15); tiangRadar(u, M, 4, 36, 20); A('cube', M, '#5f6b70', -14, 26, 0, 12, 13, 11, 0, 0, -.12);
    A('cube', M, '#59656a', -44, 13.6, 0, 34, .6, 22); A('trunk', M, '#b9b5a3', -44, 14, 0, 7, .4, 7); A('trunk', M, '#59656a', -44, 14.2, 0, 6, .4, 6); A('cube', M, '#b9b5a3', -44, 14.5, 0, 1.4, .3, 7); A('cube', M, '#3c464a', 32, 14.4, 0, 12, 2, 14); for (const x of [29, 32, 35]) for (const z of [-4, 0, 4]) A('cube', M, '#6b777c', x, 15.6, z, 2.4, .5, 3);
    const t = dek(u, M, 46, 14); A('ball', t, '#8a959a', 0, 2.6, 0, 6, 5, 5.4); tiang(t, '#3a4347', 10, 4.4, 0, 1, 15);
    },
  peluncur(u) {
    const a = heading(u, u.tz && !u.mv ? u.aim : null), M = new T3.Matrix4().copy(root(u.x, 0, u.y, a)), c = '#59623f', d = '#434b34'; u.el = (u.el ?? .1) + ((u.mv || !u.tz ? .1 : .62) - (u.el ?? .1)) * .06;
    for (const z of [7.5, -7.5]) for (const x of [-15, -6, 13]) roda(M, x, z, 4); A('cube', M, d, 0, 6.4, 0, 46, 3, 12); A('cube', M, c, 16, 12, 0, 13, 9, 14); A('cube', M, '#23292b', 22, 14, 0, 1.4, 4, 12); for (const z of [7.1, -7.1]) A('cube', M, '#23292b', 17.5, 14, z, 5, 3.6, .4); A('cube', M, '#2b2e26', 23, 6.6, 0, 1.6, 3, 14); for (const z of [5, -5]) A('cube', M, '#e8dcae', 23.4, 9, z, .6, 1.6, 2);
    A('trunk', M, d, -9, 9.4, 0, 6, 3, 6); const t = J(M, -15, 11, 0, 0, 0, u.el); A('cube', t, d, 9, .4, 0, 24, 1.4, 12); const isi = u.rl > 0 ? 0 : u.mag ?? 6;
    for (let i = 0; i < 6; i++) { const y = i < 3 ? 3 : 7, z = (i % 3 - 1) * 4; tiang(t, '#626c46', 9, y, z, 1.9, 27); tiang(t, '#1c1e1a', 22.8, y, z, 1.5, .5); if (i < isi) A('ball', t, '#8f3a2c', 23, y, z, 1.5, 1.2, 1.2) } for (const x of [0, 18]) A('cube', t, d, x, 5, 0, 1.6, 9.4, 13)
  },
  drone(u) {
    const a = heading(u, u.hd ?? (u.tz ? u.aim : null)), y = (u.h || 0) + (u.down ? 0 : Math.sin(performance.now() / 300 + u.lv) * 1.2), M = root(u.x, y, u.y, a, 1, u.down ? .3 : -.2 * (u.am || 0)).multiply(new T3.Matrix4().makeRotationX(u.down ? 0 : u.miring || 0)), t = performance.now() / 1000 * (u.down ? 2 : 40);
    A('cube', M, '#34393a', 0, 3, 0, 8, 2.6, 4.6); A('cube', M, '#565d5c', -.4, 4.8, 0, 5, 1.2, 3.4); A('ball', M, '#1a1c1c', 4.2, 2, 0, 1.4, 1.4, 1.4); tiang(M, '#1a1c1c', 4, .9, 0, .4, 6); G(u.down ? '#5a2018' : '#ff4a30', u.x, y + 5.8, u.y, .6, .6, .6);
    for (const x of [6, -6]) for (const z of [6.5, -6.5]) { A('cube', M, '#272b2b', x / 2, 3.6, z / 2, 9, .9, .9, 0, x * z > 0 ? -.82 : .82); A('trunk', M, '#1a1c1c', x, 4.4, z, .8, 2, .8); A('cube', M, '#8d9490', x, 5.6, z, 9.5, .25, .8, 0, t + x) } if (u.mz > 0) muzzle(u, u.aim, 8, y + 1, .7)
  }
};
/* penembak di belakang senjata yang dipasang tetap */
const awak = (rc, tz) => ({ ...LOOK.berat, arms: 'gun', gun: null, kn: 0, pr: 0, rl: 0, rc, ai: tz ? 1 : 0, pack: 0 });
function unit(u, dt) {
  flash = u.fl > 0 ? .35 : 0; team = lin(u.mu ? '#a8483c' : '#86b0c4'); noMag = u.rl > .4;
  if (MOTOR[u.k]) { MOTOR[u.k](u); if (u.down && !u.mu && !KAPAL[u.k]) G('#3a3a36', u.x, 22 + Math.sin(performance.now() / 300) * 3, u.y, 5, 6, 5); noMag = 0; return }
  if (u.k == 'panser') { const a = heading(u, null), M = root(u.x, 0, u.y, a); for (const z of [9, -9]) for (const x of [-15, -5, 5, 15]) { A('trunk', M, '#1b1c1b', x, 3.4, z, 3.5, 3, 3.5, Math.PI / 2); A('trunk', M, '#4c4e48', x, 3.4, z, 1.6, 3.4, 1.6, Math.PI / 2) } A('cube', M, '#4a5239', 0, 7, 0, 42, 6, 16); A('cube', M, '#556046', -1, 11, 0, 34, 4, 17); A('cube', M, '#424a33', 19, 9.4, 0, 8, 4, 14, 0, 0, -.5); A('cube', M, '#23292b', 16.2, 11.6, 3.5, 2, 1.6, 4); A('cube', M, '#b9b5a3', -8, 10.5, 8.8, 6, 5, .4); A('cube', M, '#8a2f25', -8, 10.5, 9, 4.4, 1.4, .4); A('cube', M, '#8a2f25', -8, 10.5, 9, 1.4, 4.4, .4);
    for (const z of [8.4, -8.4]) { A('cube', M, '#3b432e', 0, 8.6, z * 1.12, 40, .8, 3.4); A('cube', M, '#e8dcae', 21.6, 10.4, z * .7, .8, 1.5, 2); A('cube', M, '#6b5a36', 4, 11.4, z * 1.04, 9, 2.6, 1.4); A('trunk', M, '#23251d', -14, 12, z * .98, .9, 9, .9, 0, 0, PI2) } A('cube', M, '#2b2e26', 22.6, 7, 0, 1, 3, 12); A('cube', M, '#3b432e', -18.4, 9, 0, 1, 6, 10); for (const z of [4, -4]) A('trunk', M, '#3b432e', -12, 13.4, z, 2.3, .8, 2.3); for (let i = 0; i < 3; i++) A('cube', M, '#23251d', 7 + i * 2, 13.2, -3.6, 1, .5, 6); A('limb', M, '#22251f', -15, 24, -6, .15, 12, .15);
    const t = R2.copy(root(u.x, 13, u.y, u.aim)); A('trunk', t, '#4e573c', -1, 2, 0, 7, 4.5, 6.4); A('trunk', t, '#3b432e', -3, 4.8, 2, 2.4, .9, 2.4); A('cube', t, '#23292b', 2.6, 4.8, -2.4, 2, 1.6, 2); for (const z of [5.6, -5.6]) for (const x of [1.6, 3.4]) A('trunk', t, '#2b2e26', x, 3.4, z, .6, 2, .6, z > 0 ? 1 : -1); A('trunk', t, '#2c2f28', 12 - (u.kc || 0) * 3, 2.2, 0, .9, 18, .9, 0, 0, Math.PI / 2); A('cube', t, '#22251f', 21, 2.2, 0, 3, 2.2, 2.2); if (u.mz > 0) muzzle(u, u.aim, 24, 15); if (u.down && !u.mu) G('#3a3a36', u.x, 20 + Math.sin(performance.now() / 300) * 3, u.y, 5, 6, 5); return }
  if (u.k == 'turet') { const M = root(u.x, 0, u.y, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; A('ball', M, i % 2 ? '#8f8163' : '#857757', Math.cos(a) * 9, 2, Math.sin(a) * 9, 4.4, 2.2, 3, 0, -a + Math.PI / 2); if (i % 4 != 1) A('ball', M, '#9a8c6c', Math.cos(a + .4) * 8.6, 5, Math.sin(a + .4) * 8.6, 4, 2, 2.8, 0, -a + 1.2) } const t = root(u.x, 0, u.y, heading(u, u.tz ? u.aim : null)), rc = u.rc || 0; for (const a of [0, 2.1, 4.2]) A('limb', t, '#33342f', 4, 8.4, 0, .5, 9.4, .5, Math.sin(a) * .5, 0, Math.cos(a) * .5); GUN.mg(J(t, 4 - rc, 9.4, 0)); human(J(t, -4, 0, 0), awak(rc, u.tz), 0, 0); if (u.mz > 0) muzzle(u, u.aim, 16, 9.4); return }
  const o = LOOK[u.k], cv = !u.mv && u.cv, balik = cv && cv.h == 2 && !u.tz, W = u.w || u.k, tripod = W == 'kal50' && !u.mv && !u.down, f0 = u.f3, a = heading(u, u.down ? null : u.tz ? u.aim : balik ? Math.atan2(-cv.dy, -cv.dx) : cv ? Math.atan2(cv.dy, cv.dx) : null, u.tz && u.st != 2 && !tripod ? .09 : .22); o.arms = 'gun'; o.gun = tripod ? null : GUN[GW[W]]; if (u.k == 'cmd') o.tank = W == 'api' ? '#7a3a2c' : 0;
  /* di balik pelindung: merunduk saat isi ulang atau menunggu, mengintip saat menembak; di tembok tinggi: bersandar */
  const wk = u.st == 1 ? balik ? .12 : cv && u.tz && !(u.rl > 0) ? .55 : 1 : 0, e = Math.min(1, dt * 9); u.kn3 = (u.kn3 || 0) + (wk - (u.kn3 || 0)) * e; u.pr3 = (u.pr3 || 0) + ((u.st == 2 ? 1 : 0) - (u.pr3 || 0)) * Math.min(1, dt * 6);
  o.kn = u.kn3; o.pr = u.pr3; o.rc = u.rc || 0; o.rl = u.rl > 0 ? u.rl : 0; noMag = u.rl > .4; u.ai = (u.ai ?? 0) + ((u.tz && !u.down ? 1 : 0) - (u.ai ?? 0)) * Math.min(1, dt * 10); o.ai = u.ai; const pr = u.pr3, mundur = (cv && !tripod ? 19 : 8) * pr, hh = 12.5 - 3.6 * u.kn3 - 9 * pr;
  /* membidik: pinggang dan senjata menuju sasaran, kaki menyusul dengan langkah kecil */
  const beda = q => Math.atan2(Math.sin(q), Math.cos(q)), el = Math.min(1, dt * 14), putar = Math.abs(beda(a - (f0 ?? a)));
  u.tw = (u.tw || 0) + ((u.tz && !tripod ? Math.max(-.9, Math.min(.9, beda(u.aim - a))) : 0) * (1 - pr) - (u.tw || 0)) * el; o.tw = u.tw;
  u.pt = (u.pt || 0) + (Math.min(.32, putar * 7) * (1 - pr) - (u.pt || 0)) * el; u.pk = (u.pk || 0) + putar * 5;
  if (u.down) { human(root(u.x, 1.6, u.y, a, 1, Math.PI / 2), { ...o, gun: null, arms: '', kn: 0, pr: 0, tw: 0 }, .6, .25); noMag = 0; return }
  if (u.mu) o.look = 0;
  human(root(u.x - Math.cos(a) * mundur, 1.9 * pr, u.y - Math.sin(a) * mundur, a, 1, -Math.PI / 2 * .93 * pr), o, (u.an || 0) * 1.5 + u.pk, Math.max(u.am * .62, u.pt)); noMag = 0;
  if (tripod) laras.set(u.x + Math.cos(a) * 23, 8.4 - pr * 3, u.y + Math.sin(a) * 23);
  if (u.mz > 0 && W == 'api') sinar(laras.x + Math.cos(a) * 14, laras.y + 3, laras.z + Math.sin(a) * 14, rand(1.1, 1.7));
  if (u.mz > 0 && W != 'api') api(laras.x, laras.y, laras.z, u.aim, { berat: 1.25, jitu: 1.5, medis: .7, gebrak: 1.7, basoka: 2, kal50: 1.7, pelontar: .9 }[W] || 1);
  if (tripod) { noMag = u.rl > .4; const y = 8 - pr * 3, t = root(u.x + Math.cos(a) * (9 - (u.rc || 0)), 0, u.y + Math.sin(a) * (9 - (u.rc || 0)), a); for (const q of [.5, -.5, Math.PI]) A('limb', t, '#33342f', Math.cos(q) * .5, y, Math.sin(q) * .5, .45, y + 1.6, .45, -Math.sin(q) * .75, 0, Math.cos(q) * .75); GUN.hb(J(t, 0, y, 0)); noMag = 0 }
  if (att.laser && u.tz && (W == 'cmd' || W == 'penembak') && !(u.rl > 0)) { const l = a + u.tw; G('#ff3a2a', laras.x + Math.cos(l) * 22, laras.y - .5, laras.z + Math.sin(l) * 22, 22, .13, .13, -l) }
}
const kilat = new T3.PointLight('#ffb45a', 0, 95, 1); scene.add(kilat); let kuat = 0;
function sinar(x, y, z, f) { if (f > kuat) { kuat = f; kilat.position.set(x, y, z) } }
function api(x, h, z, a, f) { /* inti putih, lidah api ke depan, percikan menyilang, dan cahaya ke sekitar */
  const s = rand(.85, 1.35) * f, c = Math.cos(a), d = Math.sin(a); G('#fff6d8', x + c * s, h, z + d * s, 1.7 * s, 1 * s, 1 * s, -a); G('#ffc04a', x + c * 3 * s, h, z + d * 3 * s, 3.4 * s, .75 * s, .75 * s, -a); G('#ff7a2a', x + c * 5.5 * s, h, z + d * 5.5 * s, 2.4 * s, .45 * s, .45 * s, -a);
  for (const q of [.75, -.75]) G('#ffc04a', x + Math.cos(a + q) * 1.8 * s, h + rand(-.4, .8), z + Math.sin(a + q) * 1.8 * s, 1.8 * s, .35 * s, .35 * s, -a - q); G('#ffc04a', x + c * s, h + 1.5 * s, z + d * s, .4 * s, 1.3 * s, .4 * s, -a);
  sinar(x + c * 5, h + 5, z + d * 5, f)
}
function muzzle(u, a, r, h, f = 1) { api(u.x + Math.cos(a) * r, h, u.y + Math.sin(a) * r, a, f) }
const SC = { raksasa: 1.45, titan: 2.7, lari: .96, ludah: 1.02 };
function zombie(z, fall = 0) {
  if (z.mu) return musuh3(z, fall);
  flash = z.fl > 0 && !fall ? .3 : 0; team = lin('#a8483c');
  if (z.k == 'sarang') { const p = 1 + Math.sin(performance.now() / 260 + z.x) * .05, M = root(z.x, 0, z.y, 0); for (const [x, y, q, r, c] of [[0, 5, 0, 12, '#5e2f36'], [8, 4, 6, 8, '#6d3940'], [-8, 4, 4, 9, '#52282f'], [3, 11, -3, 8, '#7a444a'], [-5, 10, -5, 7, '#6d3940'], [2, 16, 0, 5, '#8d5357']]) A('ball', M, c, x, y, q, r * p, r * p * .85, r * p); for (const [x, y, q] of [[8, 9, 8], [3, 14, 6], [-6, 9, 10], [12, 6, 2]]) G('#c9d860', z.x + x, y, z.y + q, 1.9 * p, 1.9 * p, 1.9 * p); for (let i = 0; i < 7; i++) A('limb', M, '#52282f', Math.cos(i * .9) * 9, 2, Math.sin(i * .9) * 9, 1.6, 15, 1.6, Math.sin(i * .9) * -1.45, 0, Math.cos(i * .9) * 1.45); return }
  const o = z.k == 'jalan' ? ZOM.jalan[z.v] : ZOM[z.k], s = (SC[z.k] || 1) * (z.s3 ??= rand(.94, 1.06));
  const a = fall ? z.f3 || 0 : heading(z, z.mv ? null : z.fa);
  o.swing = z.sl ? .9 + Math.sin(performance.now() / 60) * .1 : z.cd > .6 && !z.mv ? -.5 : 0;
  human(root(z.x, fall * 1.4 * s, z.y, a, s, fall * (z.bk ? 1 : -1) * Math.PI / 2), fall ? { ...o, arms: '', lean: 0 } : o, (z.an || 0) * 1.4, fall ? .5 : z.am * (z.k == 'lari' ? .85 : .5));
  if (z.k == 'ludah' && !fall) G('#b9cc55', z.x + Math.cos(a) * 1.6, 11, z.y + Math.sin(a) * 1.6, 2.6, 2.6, 2.6)
}
const span = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, Math.max(1, n)) }; /* unggah hanya bagian yang terpakai */
const TR = { cmd: ['#ffdf8a', 8, .36], medis: ['#ffe9b0', 4, .3], berat: ['#ffb45a', 10, .5], turet: ['#ffb45a', 10, .5], panser: ['#ffb45a', 10, .5], jitu: ['#ffffff', 17, .45], howitzer: ['#3b3d33', 3.6, 1.5], gebrak: ['#ffdf8a', 4, .28], kal50: ['#ff8a3a', 14, .6], korvet: ['#ffd27a', 6, 1.2], patroli: ['#ff8a3a', 14, .6], rantis: ['#ff8a3a', 14, .6], tank: ['#ffb45a', 10, .5], drone: ['#ffe9b0', 5, .3], heli: ['#ff9a4a', 10, .6], basoka: ['#ffd27a', 4.5, 1.3], pelontar: ['#d8c27a', 1.8, 1.4], meriam: ['#ffd27a', 4, 1.5] }; /* warna, panjang, tebal jejak peluru */
function frame(s, dt) { KIPAS.count = 0;
  att = s.att || {}; kuat = 0; for (const n in IN) IN[n].n = IN[n].g = 0; gn = kn = 0; const tebal = u => { garis = s.sel && s.sel.has(u) && !u.down ? Math.max(.35, 1.9 / k) : 0 }, near = e => { const [x, y] = proj(e.x, e.y); return x > -90 && y > -40 && x < vw + 90 && y < vh + 190 };
  const besi = u => MOTOR[u.k] || u.k == 'panser' || u.k == 'turet'; for (const u of s.U) if (!besi(u)) { tebal(u); unit(u, dt) } garis = 0; for (const c of s.C) { flash = c.fl > 0 ? .35 : 0; team = lin('#86b0c4'); const a = heading(c); human(root(c.x, 0, c.y, a), c.st ? CIV[c.v] : { ...CIV[c.v], kn: 1, lean: .25 }, (c.an || 0) * 1.5, c.am * .7) }
  if (s.lost) { flash = 0; team = lin('#86b0c4'); human(root(s.lost.x, 0, s.lost.y, .8), { ...LOOK[s.lost.k], gun: GUN[GW[s.lost.k]], arms: 'gun', kn: 0, pr: 0, rl: 0, rc: 0, ai: 0 }, 0, 0) }
  for (const z of s.Z) if (near(z)) zombie(z); else { z.x3 = z.x; z.y3 = z.y }
  for (const n in IN) IN[n].x.count = tiga ? 0 : IN[n].n; /* kendaraan, mayat, dan benda tidak diberi siluet */
  for (const u of s.U) if (besi(u)) { tebal(u); unit(u, dt) } garis = 0; for (const a of s.antar || []) unit(a, dt);
  flash = 0; for (const z of s.corps) if (near(z)) { z.ft = Math.min(1, (z.ft || 0) + dt * 2.6); zombie(z, z.ft * z.ft) }
  flash = 0;
  for (const c of s.crates) { const M = root(c.x, 0, c.y, -.5); A('cube', M, '#4b5439', 0, 4.5, 0, 17, 9, 11); A('cube', M, '#33382a', 0, 4.5, 0, 17.6, 1.4, 11.6); if (c.o) A('cube', M, '#3f4733', 0, 12, -6.4, 17, 1.4, 11, 1.25); else { A('cube', M, '#59634a', 0, 9.6, 0, 17.6, 1.6, 11.6); A('cube', M, '#b9b5a3', 0, 6, 5.7, 5, 3, .4) } }
  for (const o of s.RT ? s.RT.values() : []) if (near(o)) { const n = d => { const q = s.RT.get((o.y / 16 | 0) * s.W + (o.x / 16 | 0) + d); return q && q.k == o.k }, M = root(o.x, 0, o.y, !n(1) && !n(-1) && (n(s.W) || n(-s.W)) ? Math.PI / 2 : 0);
    if (o.k == 'karung') for (const [x, y, c] of [[-4.2, 2.4, '#8f8163'], [4.2, 2.4, '#9a8c6c'], [0, 6, '#857757'], [8, 6, '#948665'], [-4, 9.6, '#9a8c6c'], [4.2, 9.6, '#8f8163']]) A('ball', M, c, x, y, 0, 4.9, 2.5, 4.2);
    else if (o.k == 'kawat') { for (const x of [-6, 6]) A('cube', M, '#4a3b2d', x, 5, 0, 1.4, 10, 1.4); for (const [y, r] of [[3, .35], [5, -.35], [7.5, .2], [4, .75], [4, -.75]]) A('cube', M, '#8f9698', 0, y, 0, 15, .45, .45, 0, 0, r) }
    else { A('trunk', M, '#3a402f', 0, .7, 0, 4.2, 1.4, 4.2); A('trunk', M, '#59634a', 0, 1.6, 0, 2, .8, 2); G('#ff5a3a', o.x, 2.6, o.y, .7, .7, .7) } }
  if (s.pos) { const M = root(s.pos.x, 0, s.pos.y - 8, 0), q = '#56603f'; A('cube', M, q, 0, 8, 0, 29, 16, 22); A('cube', M, '#3f4733', 0, 17, 0, 31, 2.4, 24); A('cube', M, '#22251d', 4, 6, 11.2, 8, 12, .6); A('cube', M, '#b9b5a3', -8, 9, 11.2, 6, 6, .5); A('cube', M, '#8a2f25', -8, 9, 11.6, 4.4, 1.4, .4); A('cube', M, '#8a2f25', -8, 9, 11.6, 1.4, 4.4, .4);
    A('trunk', M, '#8d9498', -10, 33, -6, .7, 32, .7); A('cube', M, '#a3382a', -5.5, 45, -6, 9, 6, .5, 0, Math.sin(s.tm * 3) * .25); A('cube', M, '#6b7553', 8, 20, -3, 9, 4, 8); A('trunk', M, '#b9b5a3', 8, 25, -3, 4.4, 1, 4.4, 1.1); G('#ff5a3a', s.pos.x - 10, 49.5, s.pos.y - 14, .9, .9, .9) }
  if (s.heli) { const h = s.heli, M = root(h.x, h.h * 1.2, h.y, .35), q = '#46503a'; A('ball', M, q, 0, 11, 0, 19, 8, 8); A('ball', M, '#2a3538', 11, 12, 0, 9, 6, 6.6); A('trunk', M, q, -27, 13, 0, 2, 30, 2, 0, 0, Math.PI / 2); A('cube', M, q, -41, 18, 0, 6, 12, 1.2, 0, 0, .3); A('cube', M, '#1d211a', -1, 10, 7.4, 11, 9, 1.4); A('cube', M, '#b9b5a3', -12, 13, 7, 5, 5, .8); A('cube', M, '#8a2f25', -12, 13, 7.5, 3.6, 1.2, .6); A('cube', M, '#8a2f25', -12, 13, 7.5, 1.2, 3.6, .6); for (const z of [6, -6]) { A('cube', M, '#22251f', 0, .6, z, 32, 1, 1); for (const x of [-8, 8]) A('limb', M, '#22251f', x, 6, z * .8, .6, 6, .6) } A('trunk', M, '#22251f', 0, 20, 0, 1.4, 4, 1.4); for (const r of [0, Math.PI / 2]) A('cube', M, '#1d211a', 0, 22, 0, 76, .5, 2.4, 0, s.tm * 22 + r); baling(h.x, h.h * 1.2 + 22.4, h.y, 38, h.h); if (s.gelap > .12) G('#fff6dc', h.x + 17, h.h * 1.2 + 8, h.y + 6, 1.6, 1.6, 1.6) }
  for (const j of s.jet || []) pesawat(j);
  for (const b of s.lesat || []) for (let i = 0; i < 5; i++) { const t = b.t / b.T - i * .018, r = b.kal > 40 ? 2.2 : b.kal > 25 ? 1.4 : .9; if (t > 0) G(i ? '#ff9a3a' : '#fff2c0', b.x0 + (b.x - b.x0) * t, b.h0 * (1 - t) + 2, b.y0 + (b.y - b.y0) * t, r, r, r) }
  for (const q of s.kepul || []) { const t = q.t / q.T; K(t < .06 && q.q < .5 ? '#ffb45a' : q.c, q.x, q.h, q.y, q.r * (.6 + t * 2.4) * (t > .6 ? (1 - t) / .4 : 1)) }
  for (const n of s.nyala2 || []) { const t = n.t / n.T, r = n.r * (.5 + t * .7); G('#fff6d8', n.x, n.h, n.y, r * .6, r * .7, r * .6); G('#ffc04a', n.x, n.h + r * .3, n.y, r, r * .9, r); G('#ff7a2a', n.x, n.h + r * .9, n.y, r * .8, r, r * .8); sinar(n.x, n.h + 5, n.y, 2.6 * t) }
  for (const c of s.pick) G('#e3b440', c.x, 3 + Math.sin(s.tm * 5 + c.x), c.y, 1.7, 1.7, .6, s.tm * 4);
  for (const b of s.bul) if (b.api) { /* semburan: inti putih di ujung laras, melebar, lalu berasap */
      const t = Math.min(1, Math.max(0, 1 - b.l / b.L)), q = .8 + t * 4.4, y = b.H - t * Math.min(5, b.H * .4), w = s.tm * 21 + b.x, c = t < .2 ? '#fff3c4' : t < .5 ? '#ffc04a' : t < .8 ? '#ff8430' : '#b8401e';
      G(c, b.x, y + Math.sin(w) * t * 1.6, b.y, q * 1.25, q, q, -Math.atan2(b.vy, b.vx)); G(t < .45 ? '#ffdf7a' : '#ff7a2a', b.x - b.vx * .022, y + .6 + Math.cos(w * 1.3) * t * 2.2, b.y - b.vy * .022, q * .8, q * .8, q * .8, w); if (t > .55) K('#35302c', b.x, y + 3 + t * 5, b.y, q * .8) } else if (b.k == 'basoka') roket(b); else { const [c, L, w] = TR[b.k] || TR.cmd; G(c, b.x, b.H, b.y, L, w, w, -Math.atan2(b.vy, b.vx)) }
  for (const a of s.acid) { G('#c9e055', a.x, 10, a.y, 2.5, 2.5, 2.5, s.tm * 9) }
  for (const b of s.booms) if (b.T) { const t = 1 - b.t / b.T; G('#4a5a36', b.sx + (b.x - b.sx) * t, 10 + Math.sin(t * Math.PI) * 34 - t * 9, b.sy + (b.y - b.sy) * t, 1.6, 2, 1.6, s.tm * 12) }
  for (const f of s.fire) ledak(f);
  for (const f of s.bara || []) if (near(f)) { const q = 2 * f.s * Math.min(1, f.t * 1.5, (f.T - f.t) * 6 + .2); lidah(f.x, 0, f.y, q, s.tm); sinar(f.x, 9, f.y, .5 + Math.sin(s.tm * 13 + f.x) * .12) }
  for (const z of s.Z) if (z.bakar > 0 && near(z)) { const q = (SC[z.k] || 1) * 1.5 * Math.min(1, z.bakar * 2); lidah(z.x, 5 * q / 1.5, z.y, q, s.tm); lidah(z.x + 1, 11 * q / 1.5, z.y + 1, q * .7, s.tm + 1) }
  for (const p of s.parts) { const r = p.s || .5 + p.t * 1.8; if (p.c == '#8d8a80') K(p.c, p.x, p.h, p.gy, r * (2.4 - p.t * 2.6)); else G(p.c, p.x, p.h, p.gy, r, r, r, p.x) }
  const gl = s.gelap || 0; LAMPU.visible = gl > .12; LAMPU.material.opacity = gl * .3;
  if (gl > .12 && world) for (const l of world.lights) if (l[3] != 'api' && near({ x: l[0], y: l[1] })) { if (l[3] == 'lampu') G('#fff0c4', l[0] + 6, 45, l[1], 3.4, 1, 1.9); else if (l[3] == 'jendela') G('#ffc566', l[0], 20, l[1] - 4, 5, 5.4, .7); else for (const q of [-4.6, 4.6]) G('#fff6dc', l[0], 6, l[1] + q, 1, 1.2, 1.6) }
  if (gl > .12) for (const u of s.U) if (!u.down && u.r && !u.fly) { const a = u.f3 || 0, n = u.r * .6; for (const q of [-n, n]) G('#fff6dc', u.x + Math.cos(a) * (u.r + 7) - Math.sin(a) * q, 8, u.y + Math.sin(a) * (u.r + 7) + Math.cos(a) * q, 1.3, 1.3, 1.3) }
  for (const a of s.area || []) if (near(a)) { const M = root(a.x, 0, a.y, 0), c = a.ok ? '#6f8f3f' : '#a3382a'; A('trunk', M, '#b9b5a3', 0, 25, 0, .9, 50, .9); A('cube', M, '#5b5f50', 0, 1.5, 0, 8, 3, 8); A('cube', M, c, 8.5, 44, 0, 16, 10, .7, 0, Math.sin(s.tm * 2.6 + a.x) * .28) }
  if (world) for (const l of world.lights) if (l[3] == 'api') { const f = Math.sin(s.tm * 11 + l[0]) * .6; G('#ff9436', l[0], 21 + f, l[1] + 12, 2.6, 4.4 + f, 2.6, s.tm * 5); G('#ffe9a0', l[0], 20.4, l[1] + 12, 1.5, 2.6, 1.5) }
  for (const n in IN) { const I = IN[n]; I.o.count = I.g; if (I.g) { span(I.o.instanceMatrix, I.g * 16); I.o.instanceMatrix.needsUpdate = true } I.m.count = I.n; span(I.m.instanceMatrix, I.n * 16); span(I.m.instanceColor, I.n * 3); span(I.x.instanceColor, I.n * 3); I.m.instanceMatrix.needsUpdate = I.m.instanceColor.needsUpdate = I.x.instanceColor.needsUpdate = true }
  kilat.intensity = kuat * 55;
  kab.count = kn; span(kab.instanceMatrix, kn * 16); span(kab.instanceColor, kn * 3); kab.instanceMatrix.needsUpdate = kab.instanceColor.needsUpdate = true;
  glow.count = gn; span(glow.instanceMatrix, gn * 16); span(glow.instanceColor, gn * 3); glow.instanceMatrix.needsUpdate = glow.instanceColor.needsUpdate = true;
  sun.target.position.set(Math.round((cx + (tiga ? Math.cos(arah) * 140 : 0)) / 4) * 4, 0, Math.round((cz + (tiga ? Math.sin(arah) * 140 : 0)) / 4) * 4); sun.position.copy(sun.target.position).add(v1.set(...(s.hari ? s.hari.arah : [-210, 250, -60])).multiplyScalar(jauhSurya));
  if (s.hari) { const h = s.hari; sun.color.set(h.wm); sun.intensity = 2.6 * h.mt; hemi.color.set(h.wl); hemi.intensity = 2 * h.lg }
  sun.shadow.needsUpdate = !(tick++ & 1); /* bayangan cukup diperbarui tiap dua bingkai */
  if (tiga && s.hari) { langit.set(s.hari.wl).multiplyScalar(Math.max(.12, 1 - (s.gelap || 0) * 1.7)); scene.background = langit; scene.fog.color.copy(langit); scene.fog.near = 240; scene.fog.far = 700 } else { scene.background = bgZona; scene.fog.near = 5000; scene.fog.far = 6000 }
  ren.render(scene, aktif)
}
/* ---------- kamera dan konversi titik ---------- */
function place(x, z) { cx = x; cz = z; if (tiga) {
  /* mundur di belakang komandan; kalau tertutup gedung, mendekat dan naik */
  const c = Math.cos(arah), s = Math.sin(arah); const zt = Math.max(.45, zm); const jet = naikH > 80; let d = 66 / zt * jauh, h = 45 / zt * (jauh * .5 + .5) + (jet ? 42 : 0); /* jet: kamera lebih tinggi supaya badannya tidak menutupi titik bidik */ for (let t = 10; t <= d; t += 6) if (naikH < 20 && world && world.solid(x - c * t, z - s * t) == 2) { const n = Math.max(20, t - 8); h += (d - n) * .9; d = n; break }
  for (let t = 14; t <= d; t += 8) if (naikH < 20 && world && world.solid(x - c * t, z - s * t) == 1) { h = Math.max(h, 66 / zt); break }
  jd += (d - jd) * .2; jt += (h - jt) * .12; persp.position.set(x - c * jd, jt + naikH, z - s * jd); persp.lookAt(x + c * 40, (jet ? naikH * 1.08 : 11 + naikH * .75) + dongak, z + s * 40); persp.updateMatrixWorld(); return }
  camera.left = -vw / 2 / k; camera.right = vw / 2 / k; camera.top = vh / 2 / k; camera.bottom = -vh / 2 / k; camera.position.set(x + CE * Q * 1500, SE * 1500, z + CE * Q * 1500); camera.lookAt(x, 0, z); camera.updateProjectionMatrix() }
const proj = (x, z, h = 0) => { if (tiga) { v3.set(x, h, z).applyMatrix4(persp.matrixWorldInverse); if (v3.z > -3) return [vw / 2 + v3.x * 200, vh + 5000]; v3.applyMatrix4(persp.projectionMatrix); return [(v3.x + 1) / 2 * vw, (1 - v3.y) / 2 * vh] } const a = x - cx, b = z - cz; return [vw / 2 + (a - b) * Q * k, vh / 2 + ((a + b) * Q * SE - h * CE) * k] };
const unproj = (X, Y) => { if (tiga) { sinar3.setFromCamera({ x: X / vw * 2 - 1, y: 1 - Y / vh * 2 }, persp); const o = sinar3.ray.origin, d = sinar3.ray.direction, t = d.y < -.03 ? -o.y / d.y : 400; return [o.x + d.x * t, o.z + d.z * t] } const u = (X - vw / 2) / k, v = (Y - vh / 2) / k / SE; return [cx + (u + v) * Q, cz + (v - u) * Q] };
let zm = 1, jauhSurya = 1; const zoom = z => { zm = z; skala() };
function size() { vw = innerWidth; vh = innerHeight; ren.setPixelRatio(quality == 2 ? Math.min(devicePixelRatio || 1, 2) : 1); ren.setSize(vw, vh, false); cv.style.width = vw + 'px'; cv.style.height = vh + 'px'; persp.aspect = vw / vh; persp.updateProjectionMatrix(); skala() }
function skala() { k = Math.max(1.5, Math.min(vw / 150, vh / (vh < 520 ? 150 : 215))) * zm; const r = tiga ? 260 : Math.min(1300, Math.hypot(vw / k / 2, vh / k / 2 / SE) + 30), c = sun.shadow.camera; jauhSurya = Math.max(1, r / 300); c.left = c.bottom = -r; c.right = c.top = r; c.near = 20; c.far = 800 * jauhSurya; c.updateProjectionMatrix() }
/* turunkan mutu otomatis kalau laptop tidak kuat: resolusi dulu, lalu bayangan */
let slow = 0; function perf(ms) { if (ms > 250) return; slow = Math.max(0, slow + (ms > 30 ? 1 : -1.5)); if (slow > 70 && quality) { slow = 0; quality--; if (!quality) { sun.castShadow = false } size() } }
/* foto prajurit untuk tombol dan markas */
function portrait(kd) {
  const W2 = 96, H2 = 108, rt = new T3.WebGLRenderTarget(W2, H2, { samples: 4 }), cam = new T3.OrthographicCamera(-1, 1, 1, -1, 1, 400), tank = kd == 'panser' || !!MOTOR[kd], hh = tank ? { howitzer: 25, panser: 21, tank: 25, rantis: 18, peluncur: 26, heli: 27, drone: 10.5, truk: 29, cinuk: 45, littlebird: 28, herkules: 62, ac130: 62, f35: 29, a10: 31, parasut: 34, patroli: 30, korvet: 47, fregat: 60 }[kd] : 8.2; for (const n in IN) IN[n].n = 0; gn = 0;
  noMag = 0; const u = { ai: 1, st: kd == 'kal50' ? 1 : 0, w: kd, lv: 1, h: 0, mv: 0, k: kd, x: -5000, y: -5000, an: 0, am: 0, fl: 0, aim: 1.1, tz: 1, f3: tank ? .5 : 1.1, ta: .5 }; if (tank) u.aim = .5; unit(u, kd == 'kal50' ? 1 : 0);
  for (const n in IN) { IN[n].m.count = IN[n].n; IN[n].x.count = IN[n].o.count = 0; IN[n].m.instanceMatrix.clearUpdateRanges(); IN[n].m.instanceColor.clearUpdateRanges(); IN[n].m.instanceMatrix.needsUpdate = IN[n].m.instanceColor.needsUpdate = true } glow.count = kab.count = KIPAS.count = 0;
  cam.left = -hh * W2 / H2; cam.right = -cam.left; cam.top = hh; cam.bottom = -hh; cam.position.set(-5000 + 60, 60, -5000 + 110); cam.lookAt(-5000, kd == 'drone' ? 3 : kd == 'parasut' ? 28 : tank ? 9 : 12.6, -5000); cam.updateProjectionMatrix();
  const bg = scene.background, sh = sun.castShadow, sp = sun.position.clone(), tp = sun.target.position.clone(), gv = group && group.visible; scene.background = null; sun.castShadow = false; sun.position.set(-4950, 120, -4900); sun.target.position.set(-5000, 0, -5000); if (group) group.visible = false; const hi = hemi.intensity; hemi.intensity = 3.4; const si = sun.intensity, hc = hemi.color.getHex(), sc = sun.color.getHex(); sun.intensity = 4; hemi.color.set('#ffffff'); sun.color.set('#fff2dc');
  ren.setRenderTarget(rt); ren.setClearColor(0, 0); ren.clear(); ren.render(scene, cam); ren.render(scene, cam); /* gambar pertama masih memakai warna bingkai permainan */ const b = new Uint8Array(W2 * H2 * 4); ren.readRenderTargetPixels(rt, 0, 0, W2, H2, b); ren.setRenderTarget(null); rt.dispose(); ren.setClearColor(0, 1);
  scene.background = bg; sun.castShadow = sh; sun.position.copy(sp); sun.target.position.copy(tp); if (group) group.visible = gv; hemi.intensity = hi; sun.intensity = si; hemi.color.setHex(hc); sun.color.setHex(sc);
  const c = document.createElement('canvas'); c.width = W2; c.height = H2; const g = c.getContext('2d'), im = g.createImageData(W2, H2); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const i = (y * W2 + x) * 4, o = ((H2 - 1 - y) * W2 + x) * 4; for (let q = 0; q < 3; q++) im.data[i + q] = 255 * Math.pow(b[o + q] / 255, 1 / 2.2); im.data[i + 3] = b[o + 3] } g.putImageData(im, 0, 0); return c.toDataURL()
}
return { set3(on, j = 1, n = 0) { jauh = j; naikH = n; if (on != tiga) { tiga = on; aktif = on ? persp : camera; jd = 62; jt = 34; skala() } }, putar(d, e = 0) { arah += d; dongak = Math.max(-26, Math.min(32, dongak - e * 100)) }, get tiga() { return tiga }, get arah() { return arah }, set arah(a) { arah = a }, zoom, build, frame, place, proj, unproj, size, perf, stain, portrait, SE, get k() { return k }, get view() { return [vw / k / 2, vh / k / 2 / SE] }, get info() { return { calls: ren.info.render.calls, tri: ren.info.render.triangles, quality } } }
};
