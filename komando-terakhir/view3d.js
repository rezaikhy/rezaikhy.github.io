/* Mesin gambar 3D low-poly isometrik untuk Komando Terakhir.
   Hanya menggambar: semua aturan permainan ada di index.html. Satuan dunia = piksel peta (x ke X, y ke Z). */
window.View3D = function (cv, MW, MH) {
'use strict';
const T3 = THREE, EL = .82, SE = Math.sin(EL), CE = Math.cos(EL), Q = Math.SQRT1_2, TAU = Math.PI * 2;
const ren = new T3.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
ren.shadowMap.enabled = true; ren.shadowMap.type = T3.PCFShadowMap;
const scene = new T3.Scene(), camera = new T3.OrthographicCamera(-1, 1, 1, -1, 1, 1600);
const hemi = new T3.HemisphereLight('#ffffff', '#555544', 1.5), sun = new T3.DirectionalLight('#ffffff', 2);
sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0012; sun.shadow.normalBias = .6;
scene.add(hemi, sun, sun.target);
sun.shadow.autoUpdate = false; let tick = 0;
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
function geo(g, col, mat) {
  const q = g.clone().applyMatrix4(mat), c = lin(col), j = rand(.94, 1.06), p = q.attributes.position, n = q.attributes.normal;
  for (let i = 0; i < p.count; i++) { acc.p.push(p.getX(i), p.getY(i), p.getZ(i)); v1.set(n.getX(i), n.getY(i), n.getZ(i)).normalize(); acc.n.push(v1.x, v1.y, v1.z); acc.c.push(c[0] * j, c[1] * j, c[2] * j) }
}
/* y = dasar benda */
const S = (g, col, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => geo(g, col, m1.compose(v1.set(x, y + h / 2, z), q1.setFromEuler(e1.set(rx, ry, rz)), v2.set(w, h, d)).premultiply(base));
const B = (...a) => S(BOX, ...a);
const roof = (col, w, h, d, x, y, z, ry = 0) => geo(PRISM, col, m1.compose(v1.set(x, y, z), q1.setFromEuler(e1.set(0, ry, 0)), v2.set(w, h, d)).premultiply(base));
function strut(col, r, x0, y0, z0, x1, y1, z1) { const a = new T3.Vector3(x0, y0, z0), b = new T3.Vector3(x1, y1, z1), d = b.clone().sub(a), l = d.length(); geo(CYL, col, m1.compose(a.add(b).multiplyScalar(.5), q1.setFromUnitVectors(UP, d.normalize()), v2.set(r * 2, l, r * 2)).premultiply(base)) }
const at = (x, z, ry = 0) => base.makeRotationY(ry).setPosition(x, 0, z);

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
function groundTex(z, hg) {
  const s = 2, c = document.createElement('canvas'); c.width = MW * s; c.height = hg * s; const g = c.getContext('2d'); g.scale(s, s);
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h) };
  const patch = (cs, n, r, x0 = 0, y0 = 0, w = MW, h = hg, a = .35) => { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const x = rand(x0, x0 + w), y = rand(y0, y0 + h), q = rand(r * .4, r), m = 5 + Math.random() * 3 | 0; g.fillStyle = pick(cs); g.beginPath(); for (let j = 0; j < m; j++) { const t = j / m * TAU, u = q * rand(.6, 1.1); g.lineTo(x + Math.cos(t) * u, y + Math.sin(t) * u) } g.fill() } g.restore() };
  const crack = (n, col) => { g.strokeStyle = col; g.lineWidth = .7; for (let i = 0; i < n; i++) { let x = rand(0, MW), y = rand(0, hg); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) g.lineTo(x += rand(-9, 9), y += rand(2, 10)); g.stroke() } };
  const slabs = (x, y, w, h, q, cs, line) => { for (let b = y; b < y + h; b += q) for (let a = x; a < x + w; a += q) { R(pick(cs), a, b, Math.min(q, x + w - a), Math.min(q, y + h - b)); g.strokeStyle = line; g.lineWidth = .8; g.strokeRect(a, b, q, q) } };
  if (z == 0) {
    R('#45463f', 0, 0, MW, hg); patch(['#3d3e38', '#4c4d45', '#41433d'], 260, 46); crack(70, '#33342f');
    const worn = (x, y, w, h) => { R('#b5b19f', x, y, w, h); for (let i = 0; i < 5; i++) R('#45463f', x + rand(0, w), y + rand(0, h), rand(1, 4), rand(1, 4)) };
    for (let y = 4; y < MH; y += 30) if (!(y > 270 && y < 395) && !(y > 620 && y < 750)) worn(350.5, y, 3, 15);
    for (let x = 4; x < MW; x += 30) if (x < 215 || x > 470) { worn(x, 334.5, 15, 3); worn(x, 686.5, 15, 3) }
    for (const y of [268, 388, 620, 740]) for (let x = 246; x < 455; x += 15) worn(x, y, 8, 20);
    for (const [x, y, w, h] of [[0, 0, 15, 17], [29, 0, 15, 17], [0, 24, 15, 15], [29, 24, 15, 15], [0, 46, 15, 14], [29, 46, 15, 14]].map(b => b.map(v => v * 16))) {
      const X = x ? x - 14 : 0, Y = y ? y - 14 : 0, WW = x ? MW - X : w + 14, HH = (y ? y + h + 14 : h + 14) - Y;
      R('#1f201d66', X - 2, Y - 2, WW + 7, HH + 7); R('#9a978a', X - 1.5, Y - 1.5, WW + 3, HH + 3); slabs(X + 1, Y + 1, WW - 2, HH - 2, 13, ['#79776c', '#7f7d72', '#74726a'], '#66645b');
      R('#5d6b4e', x + 12, y + 12, w - 24, h - 24); patch(['#566349', '#667557', '#505d45', '#6d7b5c'], 90, 22, x + 12, y + 12, w - 24, h - 24, .6) }
  } else if (z == 1) { slabs(0, 0, MW, hg, 32, ['#77766d', '#7d7c73', '#727168'], '#62615a'); patch(['#6a6960', '#85847a', '#5f5e57'], 170, 34); crack(60, '#55544e'); for (let x = 8; x < MW; x += 24) { R('#a38a3f', x, hg - 12, 14, 4) } R('#9a978a', 0, hg - 4, MW, 4) }
  else if (z == 2) { R('#4d5b43', 0, 0, MW, hg); patch(['#46543d', '#56654a', '#414e3a', '#5d6c50'], 800, 34, 0, 0, MW, hg, .6); const d = ['#6a5a45', '#736350', '#5f5140']; for (let y = 430; y < MH; y += 7) patch(d, 3, 16, 352 + Math.sin(y / 80) * 20 - 26, y - 14, 52, 30, .8); for (let x = 0; x < MW; x += 7) patch(d, 3, 15, x - 14, 448 + Math.sin(x / 64) * 18 - 22, 30, 44, .8); for (let i = 0; i < 150; i++) { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * 108; patch(d, 1, 18, 352 + Math.cos(a) * r - 18, 448 + Math.sin(a) * r * .8 - 18, 36, 36, .8) } }
  else { R('#a8946c', 0, 0, MW, hg); patch(['#b19d75', '#9f8b64', '#b8a57d', '#978360'], 500, 46, 0, 0, MW, hg, .5); const c2 = ['#948566', '#9c8d6e', '#8b7c5e']; slabs(240, 0, 224, MH, 19, c2, '#7b6d52'); slabs(112, 128, 480, 272, 19, c2, '#7b6d52'); patch(['#a8946c', '#b19d75'], 110, 24, 100, 0, 500, MH, .75); crack(50, '#75674d') }
  const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return t
}
let group = null;
const plane = (w, d, x, y, z, mat) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = 1.5; group.add(m); return m };
function build(w) {
  if (group) { scene.remove(group); group.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose() }) }
  world = w; group = new T3.Group(); acc = { p: [], n: [], c: [] }; decN = 0; dec.count = 0;
  const z = w.z, hg = z == 1 ? 592 : MH, L = [['#dfe6e0', '#5a5a48', 2, '#ffe9c8', 2.7], ['#e4ecec', '#66665a', 1.9, '#fff2dc', 2.5], ['#a3b6cf', '#3f4c44', 2.4, '#b6c9ea', 2.1], ['#f2dfbd', '#75644a', 1.6, '#ffd9a0', 2.8]][z];
  hemi.color.set(L[0]); hemi.groundColor.set(L[1]); hemi.intensity = L[2]; sun.color.set(L[3]); sun.intensity = L[4];
  const out = ['#55624a', '#6c6b63', '#445139', '#a8946c'][z]; scene.background = new T3.Color(z == 1 ? '#38545c' : out);
  plane(MW, hg, MW / 2, 0, hg / 2, new T3.MeshLambertMaterial({ map: groundTex(z, hg) }));
  const lam = c => new T3.MeshLambertMaterial({ color: c }); plane(2600, hg + 900, MW / 2, -.6, hg / 2 - 450, lam(out)); if (z != 1) plane(2600, 900, MW / 2, -.6, MH + 450, lam(out));
  if (z == 0) { plane(192, 2600, MW / 2, -.4, MH / 2, lam('#45463f')); for (const y of [336, 688]) plane(2600, 96, MW / 2, -.3, y, lam('#45463f')); for (const sx of [-110, MW + 110]) for (const y of [90, 250, 470, 590, 810, 930]) { at(sx, y); house(rand(80, 100), 78, Math.random() < .5 ? 1 : 0) } for (const y of [-80, MH + 80]) for (const x of [60, 170, 540, 650]) { at(x, y); house(90, 76, Math.random() < .5 ? 1 : 0) } }
  if (z == 2 || z == 0) for (let i = 0; i < 130; i++) { const s = i % 4, x = s == 0 ? rand(-260, -14) : s == 1 ? rand(MW + 14, MW + 260) : rand(-200, MW + 200), y = s == 2 ? rand(-260, -14) : s == 3 ? rand(MH + 14, MH + 260) : rand(-200, MH + 200); if (z == 0 && (Math.abs(x - 352) < 110 || Math.abs(y - 336) < 60 || Math.abs(y - 688) < 60 || i % 3)) continue; at(x, y); tree(z == 2) }
  if (z == 1) {
    const wg = flat(new T3.PlaneGeometry(2600, 1000, 70, 34)), c = []; for (let i = 0; i < wg.attributes.position.count; i += 3) { const q = lin(pick(['#3a5962', '#3f616a', '#36535c', '#44676f'])); c.push(...q, ...q, ...q) } wg.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); const wm = new T3.Mesh(wg, new T3.MeshLambertMaterial({ vertexColors: true })); wm.rotation.x = -Math.PI / 2; wm.position.set(MW / 2, -13, hg + 500); wm.receiveShadow = true; group.add(wm);
    at(0, 0); B('#62615a', 2600, 15, 4, MW / 2, -15, hg - 2.2); for (let x = 20; x < MW; x += 64) S(CYL, '#33342f', 6, 7, 6, x, 0, hg - 14);
    for (const [x, w2] of [[48, 64], [320, 80], [592, 64]]) { for (let y = hg; y < 928; y += 9) B(pick(['#6f5a41', '#776148', '#66533c']), w2, 2, 8.4, x + w2 / 2, -2, y + 4.5); for (let y = hg + 12; y < 928; y += 48) for (const a of [x - 1, x + w2 + 1]) S(CYL, '#4a3b2d', 6, 20, 6, a, -15, y) }
    const ship = (x, y, c) => { at(x, y); B(c, 180, 17, 46, 0, -15, 0); S(CONE, c, 46, 40, 17, 90, -26.5, 0, 0, 0, -Math.PI / 2); B('#2b2d2c', 182, 3, 48, 0, 1, 0); B('#8a887c', 30, 30, 38, -70, 4, 0); B('#23292b', 1, 6, 34, -54.6, 24, 0); B('#a3a194', 34, 2, 42, -70, 34, 0); S(CYL, '#7d3b2e', 11, 17, 11, -76, 36, 0); for (let i = 0; i < 3; i++) for (const q of [-11, 11]) B(pick(['#7d3b2e', '#3f5f66', '#8f7233', '#566046']), 36, 17, 19, -24 + i * 40, 4, q) };
    ship(216, 680, '#5c2c24'); ship(500, 780, '#2f4438'); ship(216, 860, '#333c4d') }
  for (const p of w.props) { const f = P3[p.t]; if (!f) continue; at((p.tx + p.tw / 2) * 16, (p.ty + p.th / 2) * 16); f(p) }
  if (z == 0) for (let i = 0; i < 26; i++) { const x = pick([rand(16, 220), rand(484, 690)]), y = pick([rand(16, 250), rand(400, 600), rand(760, 940)]); if (!w.solid(x, y)) { at(x, y); bush() } }
  if (z == 3) for (let i = 0; i < 24; i++) { at(rand(0, MW), rand(0, MH), rand(0, 6)); strut('#bdb499', .8, 0, .8, 0, 9, .8, 0); S(ROCK, '#bdb499', 4, 4, 4, 14, 0, 2) }
  for (let i = 0; i < 70; i++) { at(rand(0, MW), rand(0, hg), rand(0, 6)); B(pick(['#8a887c', '#6b5946', '#59584f']), rand(2, 5), .5, rand(2, 4), 0, 0, 0) }
  const g = new T3.BufferGeometry(); for (const [n, a] of [['position', acc.p], ['normal', acc.n], ['color', acc.c]]) g.setAttribute(n, new T3.Float32BufferAttribute(a, 3));
  const m = new T3.Mesh(g, new T3.MeshLambertMaterial({ vertexColors: true })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m);
  scene.add(group); acc = null
}

/* ---------- tokoh: semua bagian tubuh memakai 4 mesh instanced ---------- */
const MAX = 2200, KIND = { limb: flat(new T3.CylinderGeometry(1, .74, 1, 6).translate(0, -.5, 0)), trunk: flat(new T3.CylinderGeometry(1, .8, 1, 8)), ball: flat(new T3.IcosahedronGeometry(1, 1)), cube: flat(new T3.BoxGeometry(1, 1, 1)) }, IN = {};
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
const KM = 420, kab = new T3.InstancedMesh(KIND.ball, new T3.MeshLambertMaterial({ transparent: true, opacity: .46, depthWrite: false }), KM); kab.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(KM * 3), 3); kab.frustumCulled = false; kab.renderOrder = 4; scene.add(kab); let kn = 0;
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
let garis = 0; const eG = new T3.Vector3();
function taruh(kind, p, col) { /* memakai v1 posisi, q1 putaran, v2 ukuran */
  const I = IN[kind]; if (I.n >= MAX) return; const i = I.n++, c = lin(col); m1.compose(v1, q1, v2).premultiply(p); I.m.instanceMatrix.array.set(m1.elements, i * 16);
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
  for (const s of [1, -1]) { const a = Math.sin(ph) * s * amp, t = J(H, 0, 8.3 - dn, 1.45 * w * s, pr * .22 * -s, 0, a + (s > 0 ? 1.35 : -.1) * c); A('limb', t, o.pant, 0, .3, 0, 1.45 * w, 4.6, 1.4 * w); const kn = J(t, 0, -4.1, 0, 0, 0, -Math.max(0, -Math.cos(ph) * s) * amp * 1.5 - amp * .15 - (s > 0 ? 1.35 : 1.45) * c); A('limb', kn, o.shin || o.pant, 0, .2, 0, 1.1 * w, 4, 1.05 * w); A('cube', kn, o.boot || '#26231f', .6, -3.9, 0, 3.2, 1.1, 1.7) }
  const pegang = o.arms == 'gun', ai = o.ai || 0, rc = o.rc || 0, g = pegang && o.gun ? PEGANG[o.gun.jenis] : null, sr = pegang ? (g && g.gaya ? .25 : .5) * Math.max(ai, .35) * (1 - pr) : 0, cond = (o.lean || 0) + .16 * c + amp * .22 * (1 - pr) * (o.gun ? 1 : 0) + ai * .1 * (1 - pr) - rc * .07 * (1 - pr) - pr * .12;
  const Lr = new T3.Matrix4().makeRotationFromEuler(e1.set(0, -sr, -cond)).setPosition(pr * -rc * .25, 8 - dn - pr * rc * .4, 0), L = new T3.Matrix4().multiplyMatrices(H, Lr);
  A('trunk', L, o.pant, 0, .3, 0, 1.75 * w, 1.6, 2.5 * w); A('trunk', L, o.coat, 0, 3.4, 0, 1.95 * w, 5.8, 3 * w);
  if (o.vest) { A('cube', L, o.vest, .1, 3.6, 0, 4.1 * w, 4.2, 5 * w); for (const z of [-1.5, 0, 1.5]) A('cube', L, o.pouch || o.vest, 2.2 * w, 2.5, z, .9, 1.5, 1.2) }
  if (o.pack) A('cube', L, o.pack, -2.7 * w, 3.9, 0, 2.2, 4.8, 4); if (o.tank) for (const z of [-1.1, 1.1]) A('trunk', L, o.tank, -2.9, 4, z, 1.1, 5.6, 1.1);
  if (o.cross) { A('cube', L, '#b9382b', -3.9, 4, 0, .3, 3, 1); A('cube', L, '#b9382b', -3.9, 4, 0, .3, 1, 3) }
  A('limb', L, o.skin, 0, 7.4, 0, .8, 1.5, .8); const hd = J(L, .25 + (o.hx || 0) + ai * .35, 8.5 - ai * .25, ai * .25, pegang ? ai * .22 * (1 - pr) : 0, (o.look || 0) + sr, (o.tilt || 0) + pr * 1.15 + (pegang ? cond * .7 * (1 - pr) - rc * .03 : 0));
  A('ball', hd, o.skin, 0, 0, 0, 1.55, 1.85, 1.45);
  if (o.beret) { A('ball', hd, o.beret, -.15, 1.2, .25, 1.95, .8, 1.95); A('cube', L, o.beret, .1, 7, 0, 3.2, 1.1, 3.4) }
  else if (o.helm) { A('ball', hd, o.helm, -.1, .65, 0, 1.95, 1.55, 1.9); A('cube', hd, o.helm, 1.2, .75, 0, 1.6, .35, 2.8); if (o.mask) { A('cube', hd, '#1d2322', 1.2, -.1, 0, .9, 1.1, 2.1); A('trunk', hd, '#3a3d39', 1.6, -1, 0, .55, .9, .55) } }
  else { A('ball', hd, o.hair, -.35, .6, 0, 1.6, 1.5, 1.6); if (o.eye) for (const z of [.55, -.55]) A('cube', hd, o.eye, 1.4, .1, z, .35, .4, .45) }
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
const GW = { cmd: 'ar', penembak: 'ar', medis: 'smg', jitu: 'sn', berat: 'mg', api: 'fl', gebrak: 'sg', pelontar: 'gl', basoka: 'rl', kal50: 'hb' };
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
const CIV = [['#3e5a6b', '#3a3f48', '#4a3523'], ['#84483f', '#514738', '#211c18'], ['#5f7050', '#43434a', '#8a7148']].map(c => ({ coat: c[0], pant: c[1], hair: c[2], skin: SK, sleeve: SK }));
const ZOM = { jalan: [['#6d4d3b', '#3a4046', '#33291f'], ['#4a5760', '#453c31', '#241f1b'], ['#7a7058', '#33363a', '#56493a']].map(c => ({ coat: c[0], pant: c[1], hair: c[2], skin: '#8b9480', sleeve: '#8b9480', arms: 'grab', lean: .22, tilt: -.25, eye: '#d8c84a' })),
  lari: { coat: '#57302b', pant: '#2f2b30', hair: '#3a1f1a', skin: '#8d6a60', sleeve: '#8d6a60', shin: '#8d6a60', arms: 'grab', lean: .55, eye: '#e0a53a', boot: '#8d6a60' },
  ludah: { coat: '#69733f', pant: '#45432f', hair: '#59633a', skin: '#8a9a55', sleeve: '#8a9a55', arms: 'grab', lean: .05, w: 1.25, eye: '#e3f07a' },
  raksasa: { coat: '#4e4551', pant: '#35333c', hair: '#33312a', skin: '#7d8a6a', sleeve: '#7d8a6a', arms: 'grab', lean: .3, w: 1.6, eye: '#e0a53a' },
  titan: { coat: '#7d4b43', pant: '#3f3029', hair: '#6a3b36', skin: '#8d574d', sleeve: '#8d574d', shin: '#8d574d', boot: '#5a3631', arms: 'grab', lean: .38, w: 1.75, eye: '#ffcf3a' } };
const turn = (e, want, sp) => { let d = (want - (e.f3 ?? want)) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return e.f3 = (e.f3 ?? want) + d * sp };
/* arah hadap dihitung dari gerak nyata, atau dari sasaran kalau sedang menembak */
function heading(e, aim) { const dx = e.x - (e.x3 ?? e.x), dz = e.y - (e.y3 ?? e.y), mv = Math.hypot(dx, dz); e.x3 = e.x; e.y3 = e.y; e.am = (e.am || 0) + ((mv > .05 && mv < 12 ? 1 : 0) - (e.am || 0)) * .25; return turn(e, aim != null ? aim : mv > .05 ? Math.atan2(dz, dx) : e.f3 ?? .8, .22) }
const R = new T3.Matrix4(), R2 = new T3.Matrix4();
const root = (x, y, z, a, s = 1, rz = 0) => R.compose(v1.set(x, y, z), q1.setFromEuler(e1.set(0, -a, rz, 'YXZ')), v2.set(s, s, s));
const PI2 = Math.PI / 2, tiang = (M, c, x, y, z, r, l) => A('trunk', M, c, x, y, z, r, l, r, 0, 0, PI2);
const roda = (M, x, z, r) => { A('trunk', M, '#1b1c1b', x, r, z, r, 2.6, r, PI2); A('trunk', M, '#4c4e48', x, r, z, r * .45, 3, r * .45, PI2) };
const menara = (u, y, a) => R2.copy(root(u.x, y, u.y, u.down ? a : u.tz ? u.ta = u.aim : u.ta ?? a));
/* kendaraan selain panser */
const MOTOR = {
  rantis(u) {
    const a = heading(u, null), M = root(u.x, 0, u.y, a), c = '#8a7d5a', d = '#766a4b';
    for (const z of [7, -7]) for (const x of [-10, 10]) roda(M, x, z, 3.8);
    A('cube', M, d, 0, 6, 0, 32, 4, 13); A('cube', M, c, 10.5, 8.8, 0, 10, 2.6, 12.6); A('cube', M, c, -3, 11, 0, 17, 6.4, 13); A('cube', M, '#23292b', 5.4, 11.8, 0, 1, 3.6, 11, 0, 0, .25); for (const z of [6.6, -6.6]) for (const x of [-7.4, .4]) A('cube', M, '#23292b', x, 12, z, 5.4, 2.8, .4);
    A('cube', M, d, -13.5, 9.4, 0, 6, 3.4, 12.4); A('cube', M, '#2b2e26', 16.4, 6, 0, 1.4, 3, 13); for (const z of [4.6, -4.6]) A('cube', M, '#e8dcae', 15.8, 9, z, .6, 1.4, 1.8);
    const t = menara(u, 14.2, a); A('trunk', t, '#5e553b', 0, .5, 0, 4.4, 1, 4.4); A('trunk', t, '#4a513a', -2, 3, 0, 1.6, 4.4, 2); A('ball', t, '#4c5440', -2, 6.4, 0, 1.8, 1.6, 1.8); A('cube', t, d, 3, 4, 2.8, .7, 4, 3); A('cube', t, d, 3, 4, -2.8, .7, 4, 3); GUN.hb(J(t, 4 - (u.rc || 0), 4.6, 0)); if (u.mz > 0) muzzle(u, u.aim, 19, 19, 1.4)
  },
  tank(u) {
    const a = heading(u, null), M = root(u.x, 0, u.y, a), c = '#59623f', d = '#474f33', roll = (u.an || 0) * 3;
    for (const z of [10.5, -10.5]) { A('cube', M, '#1d1e1b', 0, 4.4, z, 44, 5.4, 6); A('cube', M, '#1d1e1b', 0, 4, z, 36, 8, 6); for (let x = -15; x <= 15; x += 7.5) A('trunk', M, '#4c4e48', x, 3.8, z, 2.9, 6.4, 2.9, PI2, roll); A('cube', M, d, 0, 8.6, z, 46, 1.4, 7) }
    A('cube', M, c, 0, 8, 0, 42, 6, 16); A('cube', M, c, 20.5, 8, 0, 8, 5, 15.8, 0, 0, -.6); A('cube', M, d, -16, 11.4, 0, 10, 1.4, 15); for (const z of [5, -5]) A('cube', M, '#23251d', -17, 12.2, z, 6, .6, 4);
    const t = menara(u, 11.4, a), k = (u.kc || 0) * 4; A('cube', t, '#626c46', -1, 3.2, 0, 19, 5.4, 14); A('cube', t, '#626c46', 8, 3, 0, 8, 4.4, 10, 0, 0, -.28); A('cube', t, d, -12, 3.4, 0, 5, 4, 13); tiang(t, '#3d4430', 13 - k, 3.4, 0, 1.9, 5); tiang(t, '#4a5236', 22 - k, 3.4, 0, 1.05, 19); tiang(t, '#2b2e26', 32 - k, 3.4, 0, 1.6, 3.4);
    A('trunk', t, d, -3, 6.6, 3.4, 3, 1.6, 3); A('cube', t, '#202322', 1.6, 8.4, 3.4, 6, .9, .9); A('limb', t, '#22251f', -11, 16, -5, .16, 11, .16); if (u.kc > .86) muzzle(u, u.aim, 36, 15, 3); else if (u.mz > 0) muzzle(u, u.aim, 8, 20)
  },
  heli(u) {
    const a = heading(u, u.tz ? u.aim : null), y = u.h || 0, M = root(u.x, y, u.y, a, 1, u.down ? .12 : -.16 * (u.am || 0)), c = '#4a523b', d = '#3a412f', t = performance.now() / 1000 * (u.down ? 2 : 24);
    A('ball', M, c, 4, 9, 0, 15, 6, 4.6); A('ball', M, '#26343a', 12, 10.6, 0, 6.4, 4, 3.4); A('ball', M, '#26343a', 6, 13, 0, 5.4, 4, 3.3); A('cube', M, c, -6, 11, 0, 14, 7, 7); A('trunk', M, c, -24, 11, 0, 1.6, 28, 1.6, 0, 0, PI2); A('cube', M, d, -37, 16, 0, 5, 12, 1, 0, 0, .35); A('cube', M, d, -35, 11, 0, 4, .7, 11);
    for (const z of [5.4, -5.4]) A('trunk', M, d, -7, 14, z, 2, 10, 2, 0, 0, PI2); A('cube', M, d, -2, 8, 0, 6, 1, 26); for (const z of [8, -8]) tiang(M, '#2b2e26', -1, 6, z, 1.9, 9); for (const z of [12, -12]) tiang(M, '#8f8a6c', -1, 6.6, z, .9, 9);
    tiang(M, '#1d201c', 13, 3.4, 0, .6, 9); A('ball', M, '#2b2e26', 15, 6, 0, 2, 1.8, 1.8); for (const z of [4.4, -4.4]) { A('limb', M, '#22251f', 4, 5, z, .6, 5, .6); A('ball', M, '#1b1c1b', 4, .4, z, 1.8, 1.8, 1) } A('trunk', M, '#22251f', -4, 17, 0, 1.2, 4, 1.2);
    for (const q of [0, PI2]) A('cube', M, '#1d211a', -4, 19.4, 0, 66, .5, 2.2, 0, t + q); for (const q of [0, PI2]) A('cube', M, '#1d211a', -38, 19, 1.4, 12, 1, .4, 0, 0, t * 1.4 + q); if (u.mz > 0) muzzle(u, u.aim, 18, y + 3, 1.3)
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
  drone(u) {
    const a = heading(u, u.tz ? u.aim : null), y = (u.h || 0) + (u.down ? 0 : Math.sin(performance.now() / 300 + u.lv) * 1.2), M = root(u.x, y, u.y, a, 1, u.down ? .3 : -.2 * (u.am || 0)), t = performance.now() / 1000 * (u.down ? 2 : 40);
    A('cube', M, '#34393a', 0, 3, 0, 8, 2.6, 4.6); A('cube', M, '#565d5c', -.4, 4.8, 0, 5, 1.2, 3.4); A('ball', M, '#1a1c1c', 4.2, 2, 0, 1.4, 1.4, 1.4); tiang(M, '#1a1c1c', 4, .9, 0, .4, 6); G(u.down ? '#5a2018' : '#ff4a30', u.x, y + 5.8, u.y, .6, .6, .6);
    for (const x of [6, -6]) for (const z of [6.5, -6.5]) { A('cube', M, '#272b2b', x / 2, 3.6, z / 2, 9, .9, .9, 0, x * z > 0 ? -.82 : .82); A('trunk', M, '#1a1c1c', x, 4.4, z, .8, 2, .8); A('cube', M, '#8d9490', x, 5.6, z, 9.5, .25, .8, 0, t + x) } if (u.mz > 0) muzzle(u, u.aim, 8, y + 1, .7)
  }
};
function unit(u, dt) {
  flash = u.fl > 0 ? .35 : 0; team = lin('#86b0c4'); noMag = u.rl > .4;
  if (MOTOR[u.k]) { MOTOR[u.k](u); if (u.down) G('#3a3a36', u.x, 22 + Math.sin(performance.now() / 300) * 3, u.y, 5, 6, 5); noMag = 0; return }
  if (u.k == 'panser') { const a = heading(u, null), M = root(u.x, 0, u.y, a); for (const z of [9, -9]) for (const x of [-15, -5, 5, 15]) { A('trunk', M, '#1b1c1b', x, 3.4, z, 3.5, 3, 3.5, Math.PI / 2); A('trunk', M, '#4c4e48', x, 3.4, z, 1.6, 3.4, 1.6, Math.PI / 2) } A('cube', M, '#4a5239', 0, 7, 0, 42, 6, 16); A('cube', M, '#556046', -1, 11, 0, 34, 4, 17); A('cube', M, '#424a33', 19, 9.4, 0, 8, 4, 14, 0, 0, -.5); A('cube', M, '#23292b', 16.2, 11.6, 3.5, 2, 1.6, 4); A('cube', M, '#b9b5a3', -8, 10.5, 8.8, 6, 5, .4); A('cube', M, '#8a2f25', -8, 10.5, 9, 4.4, 1.4, .4); A('cube', M, '#8a2f25', -8, 10.5, 9, 1.4, 4.4, .4);
    const t = R2.copy(root(u.x, 13, u.y, u.down ? a : u.tz ? u.ta = u.aim : u.ta ?? a)); A('trunk', t, '#4e573c', -1, 2, 0, 7, 4.5, 6.4); A('trunk', t, '#2c2f28', 12 - (u.kc || 0) * 3, 2.2, 0, .9, 18, .9, 0, 0, Math.PI / 2); A('cube', t, '#22251f', 21, 2.2, 0, 3, 2.2, 2.2); if (u.mz > 0) muzzle(u, u.aim, 24, 15); if (u.down) G('#3a3a36', u.x, 20 + Math.sin(performance.now() / 300) * 3, u.y, 5, 6, 5); return }
  if (u.k == 'turet') { const M = root(u.x, 0, u.y, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; A('ball', M, i % 2 ? '#8f8163' : '#857757', Math.cos(a) * 9, 2, Math.sin(a) * 9, 4.4, 2.2, 3, 0, -a + Math.PI / 2); if (i % 4 != 1) A('ball', M, '#9a8c6c', Math.cos(a + .4) * 8.6, 5, Math.sin(a + .4) * 8.6, 4, 2, 2.8, 0, -a + 1.2) } const t = root(u.x, 0, u.y, heading(u, u.tz ? u.aim : null)); for (const a of [0, 2.1, 4.2]) A('limb', t, '#33342f', 0, 9, 0, .5, 10, .5, Math.sin(a) * .5, 0, Math.cos(a) * .5); GUN.mg(J(t, 1, 10, 0)); if (u.mz > 0) muzzle(u, u.aim, 13, 10); return }
  const o = LOOK[u.k], cv = !u.mv && u.cv, balik = cv && cv.h == 2 && !u.tz, W = u.w || u.k, tripod = W == 'kal50' && !u.mv && !u.down, a = heading(u, u.down ? null : u.tz ? u.aim : balik ? Math.atan2(-cv.dy, -cv.dx) : cv ? Math.atan2(cv.dy, cv.dx) : null); o.arms = 'gun'; o.gun = tripod ? null : GUN[GW[W]]; if (u.k == 'cmd') o.tank = W == 'api' ? '#7a3a2c' : 0;
  /* di balik pelindung: merunduk saat isi ulang atau menunggu, mengintip saat menembak; di tembok tinggi: bersandar */
  const wk = u.st == 1 ? balik ? .12 : cv && u.tz && !(u.rl > 0) ? .55 : 1 : 0, e = Math.min(1, dt * 9); u.kn3 = (u.kn3 || 0) + (wk - (u.kn3 || 0)) * e; u.pr3 = (u.pr3 || 0) + ((u.st == 2 ? 1 : 0) - (u.pr3 || 0)) * Math.min(1, dt * 6);
  o.kn = u.kn3; o.pr = u.pr3; o.rc = u.rc || 0; o.rl = u.rl > 0 ? u.rl : 0; noMag = u.rl > .4; u.ai = (u.ai ?? 0) + ((u.tz && !u.down ? 1 : 0) - (u.ai ?? 0)) * Math.min(1, dt * 10); o.ai = u.ai; const pr = u.pr3, mundur = (cv && !tripod ? 19 : 8) * pr, hh = 12.5 - 3.6 * u.kn3 - 9 * pr;
  if (u.down) { human(root(u.x, 1.6, u.y, a, 1, Math.PI / 2), { ...o, gun: null, arms: '', kn: 0, pr: 0 }, .6, .25); noMag = 0; return }
  human(root(u.x - Math.cos(a) * mundur, 1.9 * pr, u.y - Math.sin(a) * mundur, a, 1, -Math.PI / 2 * .93 * pr), o, (u.an || 0) * 1.5, u.am * .62); noMag = 0;
  if (tripod) laras.set(u.x + Math.cos(a) * 23, 8.4 - pr * 3, u.y + Math.sin(a) * 23);
  if (u.mz > 0 && W == 'api') sinar(laras.x + Math.cos(a) * 14, laras.y + 3, laras.z + Math.sin(a) * 14, rand(1.1, 1.7));
  if (u.mz > 0 && W != 'api') api(laras.x, laras.y, laras.z, u.aim, { berat: 1.25, jitu: 1.5, medis: .7, gebrak: 1.7, basoka: 2, kal50: 1.7, pelontar: .9 }[W] || 1);
  if (tripod) { noMag = u.rl > .4; const y = 8 - pr * 3, t = root(u.x + Math.cos(a) * (9 - (u.rc || 0)), 0, u.y + Math.sin(a) * (9 - (u.rc || 0)), a); for (const q of [.5, -.5, Math.PI]) A('limb', t, '#33342f', Math.cos(q) * .5, y, Math.sin(q) * .5, .45, y + 1.6, .45, -Math.sin(q) * .75, 0, Math.cos(q) * .75); GUN.hb(J(t, 0, y, 0)); noMag = 0 }
  if (att.laser && u.tz && (W == 'cmd' || W == 'penembak') && !(u.rl > 0)) G('#ff3a2a', laras.x + Math.cos(a) * 22, laras.y - .5, laras.z + Math.sin(a) * 22, 22, .13, .13, -a)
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
  flash = z.fl > 0 && !fall ? .3 : 0; team = lin('#a8483c');
  if (z.k == 'sarang') { const p = 1 + Math.sin(performance.now() / 260 + z.x) * .05, M = root(z.x, 0, z.y, 0); for (const [x, y, q, r, c] of [[0, 5, 0, 12, '#5e2f36'], [8, 4, 6, 8, '#6d3940'], [-8, 4, 4, 9, '#52282f'], [3, 11, -3, 8, '#7a444a'], [-5, 10, -5, 7, '#6d3940'], [2, 16, 0, 5, '#8d5357']]) A('ball', M, c, x, y, q, r * p, r * p * .85, r * p); for (const [x, y, q] of [[8, 9, 8], [3, 14, 6], [-6, 9, 10], [12, 6, 2]]) G('#c9d860', z.x + x, y, z.y + q, 1.9 * p, 1.9 * p, 1.9 * p); for (let i = 0; i < 7; i++) A('limb', M, '#52282f', Math.cos(i * .9) * 9, 2, Math.sin(i * .9) * 9, 1.6, 15, 1.6, Math.sin(i * .9) * -1.45, 0, Math.cos(i * .9) * 1.45); return }
  const o = z.k == 'jalan' ? ZOM.jalan[z.v] : ZOM[z.k], s = (SC[z.k] || 1) * (z.s3 ??= rand(.94, 1.06));
  const a = fall ? z.f3 || 0 : heading(z, z.mv ? null : z.fa);
  o.swing = z.sl ? .9 + Math.sin(performance.now() / 60) * .1 : z.cd > .6 && !z.mv ? -.5 : 0;
  human(root(z.x, fall * 1.4 * s, z.y, a, s, fall * (z.bk ? 1 : -1) * Math.PI / 2), fall ? { ...o, arms: '', lean: 0 } : o, (z.an || 0) * 1.4, fall ? .5 : z.am * (z.k == 'lari' ? .85 : .5));
  if (z.k == 'ludah' && !fall) G('#b9cc55', z.x + Math.cos(a) * 1.6, 11, z.y + Math.sin(a) * 1.6, 2.6, 2.6, 2.6)
}
const span = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, Math.max(1, n)) }; /* unggah hanya bagian yang terpakai */
const TR = { cmd: ['#ffdf8a', 8, .36], medis: ['#ffe9b0', 4, .3], berat: ['#ffb45a', 10, .5], turet: ['#ffb45a', 10, .5], panser: ['#ffb45a', 10, .5], jitu: ['#ffffff', 17, .45], howitzer: ['#3b3d33', 3.6, 1.5], gebrak: ['#ffdf8a', 4, .28], kal50: ['#ff8a3a', 14, .6], rantis: ['#ff8a3a', 14, .6], tank: ['#ffb45a', 10, .5], drone: ['#ffe9b0', 5, .3], heli: ['#ff9a4a', 10, .6], basoka: ['#ffd27a', 4.5, 1.3], pelontar: ['#d8c27a', 1.8, 1.4], meriam: ['#ffd27a', 4, 1.5] }; /* warna, panjang, tebal jejak peluru */
function frame(s, dt) {
  att = s.att || {}; kuat = 0; for (const n in IN) IN[n].n = IN[n].g = 0; gn = kn = 0; const tebal = u => { garis = s.sel && s.sel.has(u) && !u.down ? Math.max(.35, 1.9 / k) : 0 }, near = e => { const [x, y] = proj(e.x, e.y); return x > -90 && y > -40 && x < vw + 90 && y < vh + 190 };
  const besi = u => MOTOR[u.k] || u.k == 'panser' || u.k == 'turet'; for (const u of s.U) if (!besi(u)) { tebal(u); unit(u, dt) } garis = 0; for (const c of s.C) { flash = c.fl > 0 ? .35 : 0; team = lin('#86b0c4'); const a = heading(c); human(root(c.x, 0, c.y, a), c.st ? CIV[c.v] : { ...CIV[c.v], kn: 1, lean: .25 }, (c.an || 0) * 1.5, c.am * .7) }
  if (s.lost) { flash = 0; team = lin('#86b0c4'); human(root(s.lost.x, 0, s.lost.y, .8), { ...LOOK[s.lost.k], gun: GUN[GW[s.lost.k]], arms: 'gun', kn: 0, pr: 0, rl: 0, rc: 0, ai: 0 }, 0, 0) }
  for (const z of s.Z) if (near(z)) zombie(z); else { z.x3 = z.x; z.y3 = z.y }
  for (const n in IN) IN[n].x.count = IN[n].n; /* kendaraan, mayat, dan benda tidak diberi siluet */
  for (const u of s.U) if (besi(u)) { tebal(u); unit(u, dt) } garis = 0;
  flash = 0; for (const z of s.corps) if (near(z)) { z.ft = Math.min(1, (z.ft || 0) + dt * 2.6); zombie(z, z.ft * z.ft) }
  flash = 0;
  for (const c of s.crates) { const M = root(c.x, 0, c.y, -.5); A('cube', M, '#4b5439', 0, 4.5, 0, 17, 9, 11); A('cube', M, '#33382a', 0, 4.5, 0, 17.6, 1.4, 11.6); if (c.o) A('cube', M, '#3f4733', 0, 12, -6.4, 17, 1.4, 11, 1.25); else { A('cube', M, '#59634a', 0, 9.6, 0, 17.6, 1.6, 11.6); A('cube', M, '#b9b5a3', 0, 6, 5.7, 5, 3, .4) } }
  if (s.heli) { const h = s.heli, M = root(h.x, h.h * 1.2, h.y, .35), q = '#46503a'; A('ball', M, q, 0, 11, 0, 19, 8, 8); A('ball', M, '#2a3538', 11, 12, 0, 9, 6, 6.6); A('trunk', M, q, -27, 13, 0, 2, 30, 2, 0, 0, Math.PI / 2); A('cube', M, q, -41, 18, 0, 6, 12, 1.2, 0, 0, .3); A('cube', M, '#1d211a', -1, 10, 7.4, 11, 9, 1.4); A('cube', M, '#b9b5a3', -12, 13, 7, 5, 5, .8); A('cube', M, '#8a2f25', -12, 13, 7.5, 3.6, 1.2, .6); A('cube', M, '#8a2f25', -12, 13, 7.5, 1.2, 3.6, .6); for (const z of [6, -6]) { A('cube', M, '#22251f', 0, .6, z, 32, 1, 1); for (const x of [-8, 8]) A('limb', M, '#22251f', x, 6, z * .8, .6, 6, .6) } A('trunk', M, '#22251f', 0, 20, 0, 1.4, 4, 1.4); for (const r of [0, Math.PI / 2]) A('cube', M, '#1d211a', 0, 22, 0, 76, .5, 2.4, 0, s.tm * 22 + r) }
  for (const c of s.pick) G('#e3b440', c.x, 3 + Math.sin(s.tm * 5 + c.x), c.y, 1.7, 1.7, .6, s.tm * 4);
  for (const b of s.bul) if (b.api) { /* semburan: inti putih di ujung laras, melebar, lalu berasap */
      const t = Math.min(1, Math.max(0, 1 - b.l / b.L)), q = .8 + t * 4.4, y = b.H - t * Math.min(5, b.H * .4), w = s.tm * 21 + b.x, c = t < .2 ? '#fff3c4' : t < .5 ? '#ffc04a' : t < .8 ? '#ff8430' : '#b8401e';
      G(c, b.x, y + Math.sin(w) * t * 1.6, b.y, q * 1.25, q, q, -Math.atan2(b.vy, b.vx)); G(t < .45 ? '#ffdf7a' : '#ff7a2a', b.x - b.vx * .022, y + .6 + Math.cos(w * 1.3) * t * 2.2, b.y - b.vy * .022, q * .8, q * .8, q * .8, w); if (t > .55) K('#35302c', b.x, y + 3 + t * 5, b.y, q * .8) } else { const [c, L, w] = TR[b.k] || TR.cmd; G(c, b.x, b.H, b.y, L, w, w, -Math.atan2(b.vy, b.vx)) }
  for (const a of s.acid) { G('#c9e055', a.x, 10, a.y, 2.5, 2.5, 2.5, s.tm * 9) }
  for (const b of s.booms) if (b.T) { const t = 1 - b.t / b.T; G('#4a5a36', b.sx + (b.x - b.sx) * t, 10 + Math.sin(t * Math.PI) * 34 - t * 9, b.sy + (b.y - b.sy) * t, 1.6, 2, 1.6, s.tm * 12) }
  for (const f of s.fire) ledak(f);
  for (const f of s.bara || []) if (near(f)) { const q = 2 * f.s * Math.min(1, f.t * 1.5, (f.T - f.t) * 6 + .2); lidah(f.x, 0, f.y, q, s.tm); sinar(f.x, 9, f.y, .5 + Math.sin(s.tm * 13 + f.x) * .12) }
  for (const z of s.Z) if (z.bakar > 0 && near(z)) { const q = (SC[z.k] || 1) * 1.5 * Math.min(1, z.bakar * 2); lidah(z.x, 5 * q / 1.5, z.y, q, s.tm); lidah(z.x + 1, 11 * q / 1.5, z.y + 1, q * .7, s.tm + 1) }
  for (const p of s.parts) { const r = p.s || .5 + p.t * 1.8; if (p.c == '#8d8a80') K(p.c, p.x, p.h, p.gy, r * (2.4 - p.t * 2.6)); else G(p.c, p.x, p.h, p.gy, r, r, r, p.x) }
  if (world) for (const l of world.lights) if (l[3] == 'api') { const f = Math.sin(s.tm * 11 + l[0]) * .6; G('#ff9436', l[0], 21 + f, l[1] + 12, 2.6, 4.4 + f, 2.6, s.tm * 5); G('#ffe9a0', l[0], 20.4, l[1] + 12, 1.5, 2.6, 1.5) }
  for (const n in IN) { const I = IN[n]; I.o.count = I.g; if (I.g) { span(I.o.instanceMatrix, I.g * 16); I.o.instanceMatrix.needsUpdate = true } I.m.count = I.n; span(I.m.instanceMatrix, I.n * 16); span(I.m.instanceColor, I.n * 3); span(I.x.instanceColor, I.n * 3); I.m.instanceMatrix.needsUpdate = I.m.instanceColor.needsUpdate = I.x.instanceColor.needsUpdate = true }
  kilat.intensity = kuat * 55;
  kab.count = kn; span(kab.instanceMatrix, kn * 16); span(kab.instanceColor, kn * 3); kab.instanceMatrix.needsUpdate = kab.instanceColor.needsUpdate = true;
  glow.count = gn; span(glow.instanceMatrix, gn * 16); span(glow.instanceColor, gn * 3); glow.instanceMatrix.needsUpdate = glow.instanceColor.needsUpdate = true;
  sun.target.position.set(Math.round(cx / 4) * 4, 0, Math.round(cz / 4) * 4); sun.position.copy(sun.target.position).add(v1.set(...(s.hari ? s.hari.arah : [-210, 250, -60])));
  if (s.hari) { const h = s.hari; sun.color.set(h.wm); sun.intensity = 2.6 * h.mt; hemi.color.set(h.wl); hemi.intensity = 2 * h.lg }
  sun.shadow.needsUpdate = !(tick++ & 1); /* bayangan cukup diperbarui tiap dua bingkai */
  ren.render(scene, camera)
}
/* ---------- kamera dan konversi titik ---------- */
function place(x, z) { cx = x; cz = z; camera.left = -vw / 2 / k; camera.right = vw / 2 / k; camera.top = vh / 2 / k; camera.bottom = -vh / 2 / k; camera.position.set(x + CE * Q * 700, SE * 700, z + CE * Q * 700); camera.lookAt(x, 0, z); camera.updateProjectionMatrix() }
const proj = (x, z, h = 0) => { const a = x - cx, b = z - cz; return [vw / 2 + (a - b) * Q * k, vh / 2 + ((a + b) * Q * SE - h * CE) * k] };
const unproj = (X, Y) => { const u = (X - vw / 2) / k, v = (Y - vh / 2) / k / SE; return [cx + (u + v) * Q, cz + (v - u) * Q] };
let zm = 1; const zoom = z => { zm = z; skala() };
function size() { vw = innerWidth; vh = innerHeight; ren.setPixelRatio(quality == 2 ? Math.min(devicePixelRatio || 1, 2) : 1); ren.setSize(vw, vh, false); cv.style.width = vw + 'px'; cv.style.height = vh + 'px'; skala() }
function skala() { k = Math.max(1.5, Math.min(vw / 150, vh / (vh < 520 ? 150 : 215))) * zm; const r = Math.min(420, Math.hypot(vw / k / 2, vh / k / 2 / SE) + 30), c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 20; c.far = 800; c.updateProjectionMatrix() }
/* turunkan mutu otomatis kalau laptop tidak kuat: resolusi dulu, lalu bayangan */
let slow = 0; function perf(ms) { if (ms > 250) return; slow = Math.max(0, slow + (ms > 30 ? 1 : -1.5)); if (slow > 70 && quality) { slow = 0; quality--; if (!quality) { sun.castShadow = false } size() } }
/* foto prajurit untuk tombol dan markas */
function portrait(kd) {
  const W2 = 96, H2 = 108, rt = new T3.WebGLRenderTarget(W2, H2, { samples: 4 }), cam = new T3.OrthographicCamera(-1, 1, 1, -1, 1, 400), tank = kd == 'panser' || !!MOTOR[kd], hh = tank ? { howitzer: 25, panser: 21, tank: 25, rantis: 18, heli: 27, drone: 10.5 }[kd] : 8.2; for (const n in IN) IN[n].n = 0; gn = 0;
  noMag = 0; const u = { ai: 1, st: kd == 'kal50' ? 1 : 0, w: kd, lv: 1, h: 0, mv: 0, k: kd, x: -5000, y: -5000, an: 0, am: 0, fl: 0, aim: 1.1, tz: 1, f3: tank ? .5 : 1.1, ta: .5 }; if (tank) u.aim = .5; unit(u, kd == 'kal50' ? 1 : 0);
  for (const n in IN) { IN[n].m.count = IN[n].n; IN[n].x.count = IN[n].o.count = 0; IN[n].m.instanceMatrix.clearUpdateRanges(); IN[n].m.instanceColor.clearUpdateRanges(); IN[n].m.instanceMatrix.needsUpdate = IN[n].m.instanceColor.needsUpdate = true } glow.count = kab.count = 0;
  cam.left = -hh * W2 / H2; cam.right = -cam.left; cam.top = hh; cam.bottom = -hh; cam.position.set(-5000 + 60, 60, -5000 + 110); cam.lookAt(-5000, kd == 'drone' ? 3 : tank ? 9 : 12.6, -5000); cam.updateProjectionMatrix();
  const bg = scene.background, sh = sun.castShadow, sp = sun.position.clone(), tp = sun.target.position.clone(), gv = group && group.visible; scene.background = null; sun.castShadow = false; sun.position.set(-4950, 120, -4900); sun.target.position.set(-5000, 0, -5000); if (group) group.visible = false; const hi = hemi.intensity; hemi.intensity = 3.4; const si = sun.intensity, hc = hemi.color.getHex(), sc = sun.color.getHex(); sun.intensity = 4; hemi.color.set('#ffffff'); sun.color.set('#fff2dc');
  ren.setRenderTarget(rt); ren.setClearColor(0, 0); ren.clear(); ren.render(scene, cam); const b = new Uint8Array(W2 * H2 * 4); ren.readRenderTargetPixels(rt, 0, 0, W2, H2, b); ren.setRenderTarget(null); rt.dispose(); ren.setClearColor(0, 1);
  scene.background = bg; sun.castShadow = sh; sun.position.copy(sp); sun.target.position.copy(tp); if (group) group.visible = gv; hemi.intensity = hi; sun.intensity = si; hemi.color.setHex(hc); sun.color.setHex(sc);
  const c = document.createElement('canvas'); c.width = W2; c.height = H2; const g = c.getContext('2d'), im = g.createImageData(W2, H2); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const i = (y * W2 + x) * 4, o = ((H2 - 1 - y) * W2 + x) * 4; for (let q = 0; q < 3; q++) im.data[i + q] = 255 * Math.pow(b[o + q] / 255, 1 / 2.2); im.data[i + 3] = b[o + 3] } g.putImageData(im, 0, 0); return c.toDataURL()
}
return { zoom, build, frame, place, proj, unproj, size, perf, stain, portrait, SE, get k() { return k }, get view() { return [vw / k / 2, vh / k / 2 / SE] }, get info() { return { calls: ren.info.render.calls, tri: ren.info.render.triangles, quality } } }
};
