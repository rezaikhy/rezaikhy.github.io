/* Bola Kampung: 4 lawan 4 di lapangan tepi Teluk Ambon. Satuan meter dan detik. Tim 0 = pemain, menyerang ke +x. */
const PJ = 22, LB = 14, GL = 2.6, GT = 2.3, GRAV = 9.8, GESEK = 3.1, BABAK = 75;
const LAWAN = [
  { n: 'Suli', w: '#2f7fc4', c: '#f4f1e6', ket: 'Santai, cocok untuk pemanasan', laju: .86, rebut: .7, otak: .62, kiper: .62 },
  { n: 'Passo', w: '#2f9a58', c: '#26302b', ket: 'Rapat dan rajin merebut bola', laju: .95, rebut: 1, otak: .8, kiper: .74 },
  { n: 'Tulehu', w: '#f2f0e8', c: '#1d2b45', ket: 'Kampung sepak bola, lawan terberat', laju: 1.02, rebut: 1.3, otak: 1, kiper: .84 },
];
const KITA = { n: 'Galala', w: '#dc3b2c', c: '#f4f1e6', laju: 1, rebut: 1, otak: .85, kiper: .76 };
const KUNCI = 'bola-kampung'; let maju = 0; try { maju = jep(+localStorage.getItem(KUNCI) || 0, 0, 3) } catch { }

/* ---------- pemandangan ---------- */
const { ren, adegan, kam, surya, pantau } = panggung($('c')), awan = langit(adegan), PANTAI = -31;
Object.assign(surya.shadow.camera, { left: -34, right: 34, top: 26, bottom: -26, near: 5, far: 110 });
laut(adegan, PANTAI); bukit(adegan, -560, 150, 1700, '#7ea59a', 2); bukit(adegan, -390, 78, 1300, '#6d9c6c', 5.2); jembatanMerahPutih(adegan, 12, -235, .86, .1);
(() => { // tanah kampung lalu pasir yang turun ke laut
  const g = new T.PlaneGeometry(260, 110, 100, 60); g.rotateX(-PI / 2); g.translate(0, 0, 22); const P = g.attributes.position, tepi = PANTAI + 13;
  const n = g.toNonIndexed(), Q = n.attributes.position, c = [], w = new T.Color(), a = new T.Color('#8fae55'), b = new T.Color('#789a45'), s = new T.Color('#ecd9a6'), y = new T.Color('#cdb582');
  const tinggi = (x, z) => { const t = tepi + Math.sin(x * .13) * 1.6; return z < t ? -Math.pow((t - z) / 12, 1.4) * 1.1 : Math.max(0, Math.abs(x) - 30) * .012 * (1 + Math.sin(x * .2 + z * .3)) };
  for (let i = 0; i < Q.count; i++) Q.setY(i, tinggi(Q.getX(i), Q.getZ(i)) - .02);
  for (let i = 0; i < Q.count; i += 3) { const x = (Q.getX(i) + Q.getX(i + 1) + Q.getX(i + 2)) / 3, z = (Q.getZ(i) + Q.getZ(i + 1) + Q.getZ(i + 2)) / 3, t = tepi + Math.sin(x * .13) * 1.6; if (z < t + .6) w.copy(s).lerp(y, jep((t - z) / 14, 0, 1)); else w.copy(a).lerp(b, tetap()); w.multiplyScalar(tetap(.95, 1.04)); for (let j = 0; j < 3; j++) c.push(w.r, w.g, w.b) }
  n.setAttribute('color', new T.Float32BufferAttribute(c, 3)); n.computeVertexNormals(); const m = new T.Mesh(n, BAHAN); m.receiveShadow = true; adegan.add(m);
})();
(() => { // rumput lapangan: gundul di depan gawang dan tengah, garis kapur tidak rata
  const k = document.createElement('canvas'), W = k.width = 1536, H = k.height = 1024, x = k.getContext('2d'), s = W / 54, X = v => W / 2 + v * s, Z = v => H / 2 + v * s;
  x.fillStyle = '#7fa648'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { x.fillStyle = ['#8fb554', '#6f9640', '#87a94b', '#9aa957'][i % 4]; x.globalAlpha = .35; x.fillRect(tetap(0, W), tetap(0, H), tetap(2, 7), tetap(2, 5)) }
  const gundul = (a, b, r1, r2, n) => { for (let i = 0; i < n; i++) { const t = tetap(0, 6.3), r = Math.sqrt(tetap()), q = tetap(8, 40); x.globalAlpha = .15; x.fillStyle = i % 3 ? '#b98a55' : '#a87745'; x.beginPath(); x.ellipse(X(a + Math.cos(t) * r * r1), Z(b + Math.sin(t) * r * r2), q, q * .6, 0, 0, 7); x.fill() } };
  gundul(-19.5, 0, 4, 4.5, 330); gundul(19.5, 0, 4, 4.5, 330); gundul(0, 0, 5, 4, 260); gundul(0, 0, 19, 3.4, 260); gundul(-8, 8, 5, 2.4, 110); gundul(10, -7, 5, 2.4, 110); gundul(9, 9, 3, 1.6, 50); gundul(-10, -9, 4, 1.8, 60);
  x.globalAlpha = .82; x.strokeStyle = '#f7f3e4'; x.lineCap = 'round';
  const garis = (...t) => { for (let i = 0; i + 3 < t.length; i += 2) { const [a, b, c, d] = t.slice(i, i + 4), n = Math.ceil(Math.hypot(c - a, d - b) * 2.4); for (let j = 0; j < n; j++) { x.lineWidth = tetap(2.4, 4.4); x.globalAlpha = tetap(.45, .92); x.beginPath(); x.moveTo(X(a + (c - a) * j / n) + tetap(-.7, .7), Z(b + (d - b) * j / n) + tetap(-.7, .7)); x.lineTo(X(a + (c - a) * (j + 1) / n), Z(b + (d - b) * (j + 1) / n)); x.stroke() } } };
  garis(-PJ, -LB, PJ, -LB, PJ, LB, -PJ, LB, -PJ, -LB); garis(0, -LB, 0, LB); for (const q of [-1, 1]) garis(q * PJ, -6, q * (PJ - 5.5), -6, q * (PJ - 5.5), 6, q * PJ, 6);
  const r = []; for (let i = 0; i <= 30; i++) r.push(Math.cos(i / 30 * 2 * PI) * 3.4, Math.sin(i / 30 * 2 * PI) * 3.4); garis(...r);
  x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; x.filter = 'blur(26px)'; x.fillRect(46, 46, W - 92, H - 92);
  const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(54, 36), new T.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.rotation.x = -PI / 2; m.position.y = .012; m.receiveShadow = true; adegan.add(m);
})();
const jaring = []; // simpul jaring, didorong bola saat gol
(() => {
  const r = new Rakit(), bambu = (a, b, c, d, e, f, R = .062) => { const u = new T.Vector3(a, b, c), v = new T.Vector3(d, e, f), q = v.clone().sub(u), L = q.length(), e2 = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.normalize()), 'YXZ'), n = Math.ceil(L / .55); for (let i = 0; i < n; i++) { const p = u.clone().lerp(v, (i + .5) / n), k = u.clone().lerp(v, (i + 1) / n); r.pasang(tabung(R, R, L / n, 8), i % 2 ? '#d8bd6d' : '#cbae5c', p.x, p.y, p.z, e2.x, e2.y, e2.z); r.pasang(tabung(R * 1.18, R * 1.18, .035, 8), '#a88b43', k.x, k.y, k.z, e2.x, e2.y, e2.z) } };
  for (const s of [-1, 1]) {
    const x = s * PJ, d = s * (PJ + 1.7); for (const z of [-GL, GL]) { bambu(x, 0, z, x, GT + .12, z); bambu(d, 0, z, x, GT, z, .04) } bambu(x, GT, -GL - .3, x, GT, GL + .3); bambu(d, .05, -GL, d, .05, GL, .04);
    const NX = 9, NZ = 18, P = [], id = []; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) P.push(campur(x, d, i / NX), GT * (1 - i / NX), campur(-GL, GL, j / NZ));
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) { const q = i * (NZ + 1) + j; if (i < NX) id.push(q, q + NZ + 1); if (j < NZ) id.push(q, q + 1) }
    for (const z of [-GL, GL]) for (let i = 0; i <= NX; i++) { const a = P.length / 3; P.push(campur(x, d, i / NX), 0, z, campur(x, d, i / NX), GT * (1 - i / NX), z); id.push(a, a + 1); if (i % 2 == 0 && i < NX) { const b = P.length / 3; P.push(x, GT * (1 - i / NX) * .98, z, campur(x, d, i / NX), GT * (1 - i / NX), z); id.push(b, b + 1) } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(id); const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#f3efe0', transparent: true, opacity: .75 })); adegan.add(m); jaring.push({ g, asal: Float32Array.from(P), u: 0, z: 0, y: 1, s });
  }
  // kampung di kiri dan kanan, masjid dan gereja berdampingan
  rumah(r, -36, -9, .95, '#e9c46a', '#9c5a3c'); rumah(r, -38, 3, 1.35, '#8fc1b5', '#7c8b93'); rumah(r, -35, 14, 1.6, '#e9a08a', '#a4483a', 8); rumah(r, -50, -8, .8, '#f0e6cf', '#6f8794'); rumah(r, -51, 5, 1.2, '#b7cf9a', '#9c5a3c'); rumah(r, -64, -4, .9, '#e6b98f', '#7c8b93');
  rumah(r, 36, 13, -1.6, '#8bb6d6', '#9c5a3c'); rumah(r, 38, 2, -1.3, '#f0dfa9', '#7c8b93'); masjid(r, 40, -11, -.8); gereja(r, 59, -8, -.75); rumah(r, 54, 6, -1.1, '#e9a08a', '#6f8794');
  // perahu semang di pasir dan di air
  perahu(r, -15, -.1, -22.5, .5, '#d9483b'); perahu(r, -8.5, -.15, -23.3, .75, '#2f86b5'); perahu(r, 17, -.12, -22.6, -.6, '#e8b53a'); perahu(r, 4, -.62, -43, .2, '#f1ede0'); perahu(r, -34, -.62, -58, -.4, '#3f9a6a'); perahu(r, 38, -.62, -66, .5, '#d9483b');
  // warung, bangku bambu, tiang bendera hias
  r.pasang(kotak(4.2, 1.1, 1.8), '#3d8f86', 24.5, .55, -18.3, 0, -.25); r.pasang(kotak(5, .1, 3), '#a4483a', 24.5, 2.7, -18.2, .12, -.25); for (const [a, b] of [[22.4, -17.6], [22.7, -19.6], [26.4, -16.6], [26.8, -18.7]]) r.pasang(kotak(.12, 2.7, .12), '#e9e2cd', a, 1.35, b); for (let i = 0; i < 7; i++) r.pasang(bola(.15, 7, 5), ['#e2a42f', '#7aa63f', '#d9583b'][i % 3], 23 + i * .5, 1.24, -18.7 + i * .12);
  for (const x of [-15, -3, 11]) { r.pasang(kotak(4.6, .09, .5), '#cdb068', x, .5, -16.1); for (const a of [-1.9, 1.9]) r.pasang(kotak(.09, .5, .45), '#a88b43', x + a, .25, -16.1) }
  for (let i = 0; i <= 6; i++) { const x = -27 + i * 9; r.pasang(tabung(.045, .06, 4.2, 6), '#d8bd6d', x, 2.1, -17.4); if (i < 6) for (let j = 1; j < 9; j++) { const t = j / 9; r.pasang(new T.ConeGeometry(.17, .36, 3), j % 2 ? '#dc3b2c' : '#f7f3ea', x + t * 9, 4 - Math.sin(t * PI) * .7 - .18, -17.4, PI, 0, 0, 1, 1, .25) } }
  adegan.add(r.jadi());
})();
tebar(adegan, bentukKelapa(), [[-26, -19.5, 1.05, 1], [-20.5, -21, .9, 2.4], [-5, -20.5, 1, 4], [-1.5, -22, .8, .6], [9, -20.3, 1.05, 5.2], [21, -22, .95, 3], [30, -20, 1.1, 1.9], [-31, -17, 1.15, 5], [-44, -17, 1.05, 2], [-57, -15, 1.2, 0], [47, -19, 1.05, 4], [68, -16, 1.2, 1], [-29, 10, 1, 3.4], [30, 8, 1.05, .4], [-72, 3, 1.2, 2], [74, 2, 1.1, 5]]);
tebar(adegan, bentukPohon(), [[-44, 9, 1.5, 0], [-58, 12, 1.8, 2], [46, 9, 1.6, 1], [-43, -1, 1.2, 3], [66, 6, 1.7, 2], [31, -14, 1.1, 1], [50, -16, 1.3, 4], [-70, -8, 1.7, 5]]);
tebar(adegan, bentukRumput(), Array.from({ length: 420 }, () => { let x, z; do { x = tetap(-34, 34); z = tetap(-17.5, 17) } while (Math.abs(x) < PJ + .6 && Math.abs(z) < LB + .4 && tetap() < .93); return [x, z, tetap(.6, 1.35), tetap(0, 6)] }), bahanAngin, false);
const gerakPenonton = penonton(adegan, [...Array.from({ length: 27 }, (_, i) => [-20.5 + i * 1.55 + tetap(-.4, .4), -15.5 - (i % 3) * .55, tetap(-.3, .3), i % 4 == 3 ? .74 : tetap(.93, 1.04)]), ...[-1, 1].flatMap(s => Array.from({ length: 7 }, (_, i) => [s * (PJ + 3.4 + (i % 2)), -11 + i * 1.15 + (i > 2 ? 9 : 0), -s * PI / 2, i % 3 == 1 ? .76 : 1]))]);
const ayam = Array.from({ length: 5 }, (_, i) => { const r = new Rakit(), w = ['#b5562b', '#f3ead6', '#5b3a26'][i % 3]; r.pasang(bola(.15, 8, 6), w, 0, .24, 0, 0, 0, 0, .8, .85, 1.25); r.pasang(new T.ConeGeometry(.09, .28, 5), i % 2 ? '#2e4a3c' : w, 0, .36, -.2, -.7); r.pasang(bola(.07, 7, 5), w, 0, .42, .15); r.pasang(new T.ConeGeometry(.025, .08, 4), '#e8a93a', 0, .41, .23, PI / 2); r.pasang(kotak(.015, .06, .08), '#d12f25', 0, .5, .15); for (const s of [-.05, .05]) r.pasang(kotak(.015, .14, .015), '#e8a93a', s, .07, 0); const g = r.jadi(); adegan.add(g); return { g, x: [-25, 25.5, 26, -26, 12][i], z: [9, 10, 5, -6, 15.6][i], a: i, t: 0, v: 0 } });

/* ---------- pemain dan bola ---------- */
const petaBola = (() => { const k = document.createElement('canvas'); k.width = 256; k.height = 128; const x = k.getContext('2d'); x.fillStyle = '#f7f4ea'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#23292c'; for (let i = 0; i < 12; i++) { x.beginPath(); x.ellipse((i % 5) * 52 + (i > 4 ? 40 : 14) - (i > 9 ? 90 : 0), i < 5 ? 42 : i < 10 ? 86 : i == 10 ? 4 : 124, i > 9 ? 90 : 13, i > 9 ? 9 : 11, 0, 0, 7); x.fill() } const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; return t })();
const bolaM = new T.Mesh(new T.SphereGeometry(.15, 18, 12), new T.MeshLambertMaterial({ map: petaBola })); bolaM.castShadow = true; adegan.add(bolaM);
const cincin = new T.Mesh(new T.RingGeometry(.44, .56, 28), new T.MeshBasicMaterial({ color: '#ffcf3f', transparent: true, opacity: .95, depthWrite: false })); cincin.rotation.x = -PI / 2; cincin.renderOrder = 2; adegan.add(cincin);
const segitiga = new T.Mesh(new T.ConeGeometry(.15, .26, 4), new T.MeshBasicMaterial({ color: '#ffcf3f' })); segitiga.rotation.x = PI; adegan.add(segitiga);
const debu = (() => { const N = 60, m = new T.InstancedMesh(new T.IcosahedronGeometry(.09, 0), new T.MeshLambertMaterial({ color: '#cfa877', transparent: true, opacity: .6 }), N), d = Array.from({ length: N }, () => ({ u: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0 })), o = new T.Object3D(); let i = 0; m.frustumCulled = false; adegan.add(m); return { sembur(x, z, n, k = 1) { while (n--) Object.assign(d[i++ % N], { u: 1, x: x + acak(-.15, .15), y: .06, z: z + acak(-.15, .15), vx: acak(-1, 1) * k, vy: acak(.5, 1.6) * k, vz: acak(-1, 1) * k }) }, gerak(dt) { d.forEach((p, j) => { if (p.u > 0) { p.u -= dt * 1.9; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= 2.4 * dt } o.position.set(p.x, p.y, p.z); o.scale.setScalar(Math.max(0, Math.sin(Math.max(0, p.u) * PI)) * 1.5 + .0001); o.updateMatrix(); m.setMatrixAt(j, o.matrix) }); m.instanceMatrix.needsUpdate = true } } })();

let G, tamu = LAWAN[0], nomor = 0, demo = true, jeda = false, uji = false;
const jarak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), arahTim = p => p.tim ? -1 : 1, data = p => p.tim ? tamu : KITA;
function buatTim() {
  G?.p.forEach(p => adegan.remove(p.o.g)); G = { p: [], skor: [0, 0], waktu: 0, babak: 1, st: 'mulai', tunggu: 1.2, riuh: 0, emas: false, aktif: null, kunci: 0, isi: 0, statistik: { tembak: [0, 0], selamat: [0, 0] } };
  for (let i = 0; i < 8; i++) { const tim = +(i > 3), d = tim ? tamu : KITA, kiper = i % 4 == 0; const o = new Orang({ baju: kiper ? (tim ? '#e07b2a' : '#e9c531') : d.w, celana: kiper ? '#30383c' : d.c, kulit: KULIT[(i * 3 + tim) % 4], rambut: (i * 5 + 1) % 4, kaus: kiper || i % 4 != 3 || tim == 1, tinggi: [1.04, 1, .97, 1.02][i % 4] }); adegan.add(o.g); G.p.push({ tim, i: i % 4, o, x: 0, z: 0, vx: 0, vz: 0, arah: tim ? -PI / 2 : PI / 2, tenaga: 1, jatuh: 0, tekel: 0, bangun: 0, jeda: 0, ayun: 0, pikir: 0, selam: 0, mau: { x: 0, z: 0, lari: false } }) }
  G.b = { x: 0, y: .15, z: 0, vx: 0, vy: 0, vz: 0, p: null, tuju: null, akhir: 0, dicek: false, tembakan: false }; sepakMula(0);
}
const tim = t => G.p.filter(p => p.tim == t), lawanDari = p => G.p.filter(q => q.tim != p.tim), kawan = p => G.p.filter(q => q.tim == p.tim && q != p);
function sepakMula(t) {
  const tempat = [[-20.5, 0], [-9, 0], [-4.5, -6.5], [-4.5, 6.5]];
  for (const p of G.p) { const [x, z] = tempat[p.i], s = arahTim(p); p.x = s * x; p.z = z; p.vx = p.vz = 0; p.arah = s * PI / 2; p.jatuh = p.tekel = p.bangun = p.selam = p.ayun = 0; p.jeda = 0; p.tahan = 0; p.senang = p.sedih = false }
  const a = tim(t)[2], c = tim(t)[3]; a.x = -arahTim(a) * .75; a.z = 0; c.x = -arahTim(a) * 2; c.z = 5; Object.assign(G.b, { x: 0, y: .15, z: 0, vx: 0, vy: 0, vz: 0, p: a, tuju: null, akhir: t, dicek: false, tembakan: false }); a.pikir = .5; G.st = 'mulai'; G.tunggu = 1.1; G.aktif = t == 0 ? a : tim(0)[1];
}
function kabar(t, lama = 1.4, kecil = false) { if (demo || uji) return; const e = $('kabar'); e.textContent = t; e.className = 'ada' + (kecil ? ' kecil' : ''); clearTimeout(kabar.t); kabar.t = setTimeout(() => e.className = kecil ? 'kecil' : '', lama * 1000) }

/* ---------- bola ---------- */
function lepas(p, vx, vy, vz) { const b = G.b; b.p = null; b.vx = vx; b.vy = vy; b.vz = vz; b.akhir = p.tim; b.dicek = false; b.tembakan = false; b.tuju = null; p.jeda = .38; p.ayun = 1; p.tahan = 0; p.arah = Math.atan2(vx, vz) }
function tembak(p, daya, tujuZ) {
  const s = arahTim(p), b = G.b, dx = s * PJ - b.x, galat = (1 - data(p).otak * .75) * .9 + (p.tenaga < .2 ? .5 : 0), tz = tujuZ + acak(-galat, galat), dz = tz - b.z, d = Math.hypot(dx, dz), v = 14 + daya * 9, t = d / v, h = .3 + daya * daya * 2.75 + acak(-.12, .2);
  lepas(p, dx / d * v, jep((h - .15) / t + .5 * GRAV * t, 0, 9), dz / d * v); G.b.tembakan = true; if (d < 26) G.statistik.tembak[p.tim]++; bunyi(() => Bunyi.tendang(.7 + daya * .4)); debu.sembur(b.x, b.z, 7);
}
function oper(p, m, lambung = false) {
  const b = G.b, kira = jep(jarak(p, m) / 15, .15, .8), x = jep(m.x + m.vx * kira, -PJ + 1, PJ - 1), z = jep(m.z + m.vz * kira, -LB + .7, LB - .7), dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || 1, v = jep(Math.sqrt(16 + 2 * GESEK * d), 7, 17);
  lepas(p, dx / d * v, lambung ? 4.6 : .4, dz / d * v); b.tuju = m; p.ayun = .8; if (p.tim == 0 && !p.kiperLempar) { G.aktif = m; G.kunci = .6 } bunyi(() => Bunyi.tendang(.5));
}
function kawanTerbaik(p, ax = 0, az = 0) {
  let baik = null, n = -1e9; const s = arahTim(p);
  for (const m of kawan(p)) { if (m.i == 0 || m.jatuh > 0) continue; const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz); if (d < 2) continue; let nilai = s * dx * .28 - Math.abs(d - 9) * .12; if (ax || az) nilai += (dx * ax + dz * az) / d * 9; for (const q of lawanDari(p)) { const t = jep(((q.x - p.x) * dx + (q.z - p.z) * dz) / (d * d), 0, 1), l = Math.hypot(p.x + dx * t - q.x, p.z + dz * t - q.z); if (t > .08 && l < 1.8) nilai -= (1.8 - l) * 4 } if (nilai > n) { n = nilai; baik = m } }
  return baik && { m: baik, n };
}
const bunyi = f => { if (!uji && !demo) f() };
function bolaMati(t, x, z, teks) { const b = G.b; G.st = 'mati'; G.tunggu = 1.15; G.lempar = { t, x, z }; b.tuju = null; b.tembakan = false; kabar(teks, 1, true) }
function gol(t) { G.skor[t]++; G.st = 'gol'; G.tunggu = 3.4; G.riuh = 1; G.golTim = t; G.b.tembakan = false; const pencetak = G.p.filter(p => p.tim == t && p.i).sort((a, b) => b.ayun - a.ayun || jarak(a, G.b) - jarak(b, G.b))[0]; G.pencetak = pencetak; for (const p of G.p) { p.senang = p.tim == t; p.sedih = !p.senang } const j = jaring[t ? 0 : 1]; j.u = 1; j.z = G.b.z; j.y = G.b.y; kabar(t ? tamu.n + ' mencetak gol' : 'GOOOL!', 2.4, !!t); bunyi(() => { Bunyi.jaring(); if (t) Bunyi.keluh(); else { Bunyi.sorak(1); Bunyi.tifa('D.dD.dDd', 2) } }) }
function langkahBola(dt) {
  const b = G.b;
  if (b.p) { const p = b.p; if (p.tahan > 0) { b.x = p.x + Math.sin(p.arah) * .36; b.z = p.z + Math.cos(p.arah) * .36; b.y = 1.08; b.vx = b.vy = b.vz = 0; return } const v = Math.hypot(p.vx, p.vz), r = .5 + v * .055 + Math.max(0, Math.sin(p.o.f)) * v * .035, k = 1 - Math.exp(-dt * 17), ox = b.x, oz = b.z; b.x = campur(b.x, p.x + Math.sin(p.arah) * r, k); b.z = campur(b.z, p.z + Math.cos(p.arah) * r, k); b.y = campur(b.y, .15, k); b.vx = (b.x - ox) / dt; b.vz = (b.z - oz) / dt; b.vy = 0; p.sentuh = (p.sentuh || 0) - dt; if (v > 2 && p.sentuh < 0) { p.sentuh = 1.7 / v; bunyi(() => Bunyi.sentuh()) } return }
  const ax = b.x, az = b.z, ay = b.y; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; const v = Math.hypot(b.vx, b.vz);
  if (b.y > .16 || b.vy > .6) { b.vy -= GRAV * dt; const g = 1 - .11 * dt; b.vx *= g; b.vz *= g } else if (v > 0) { const g = Math.max(0, v - GESEK * dt) / v; b.vx *= g; b.vz *= g }
  if (b.y < .15) { b.y = .15; if (b.vy < -1.3) { bunyi(() => Bunyi.pantul(jep(-b.vy / 9, .1, 1))); if (b.vy < -4) debu.sembur(b.x, b.z, 3, .7); b.vy *= -.52; b.vx *= .84; b.vz *= .84 } else b.vy = 0 }
  if (G.st != 'main') { // bola tertahan jaring setelah gol
    if (G.st == 'gol') { const s = Math.sign(b.x), dalam = Math.abs(b.x) - PJ, batas = 1.7 * jep(1 - b.y / GT, 0, 1) + .12; if (dalam > batas) { b.x = s * (PJ + batas); b.vx *= -.08; b.vz *= .3; if (b.vy > 0) b.vy = 0 } if (Math.abs(b.z) > GL - .15) { b.z = Math.sign(b.z) * (GL - .15); b.vz *= -.2 } } return
  }
  const gx = Math.sign(b.x) * PJ;
  if (Math.abs(b.x) > PJ && Math.abs(ax) <= PJ) {
    const t = (gx - ax) / (b.x - ax || 1), z = campur(az, b.z, t), y = campur(ay, b.y, t), kena = Math.abs(Math.abs(z) - GL) < .2 && y < GT + .15 || Math.abs(y - GT) < .18 && Math.abs(z) < GL + .15;
    if (kena) { b.x = gx - Math.sign(gx) * .05; b.vx *= -.55; b.vz += Math.abs(Math.abs(z) - GL) < .2 ? (Math.abs(z) > GL ? 1 : -1) * Math.sign(z) * 2 : 0; b.dicek = false; G.riuh = Math.max(G.riuh, .5); bunyi(() => { Bunyi.bambu(); Bunyi.keluh() }); kabar('Kena bambu!', .9, true); return }
    if (Math.abs(z) < GL && y < GT) return gol(gx > 0 ? 0 : 1);
    const bertahan = gx > 0 ? 1 : 0; if (b.akhir == bertahan) bolaMati(1 - bertahan, gx - Math.sign(gx) * .5, Math.sign(z) * (LB - .5), 'Tendangan sudut'); else { if (b.tembakan) { G.riuh = Math.max(G.riuh, .4); bunyi(() => Bunyi.keluh()) } bolaMati(bertahan, gx - Math.sign(gx) * 2, Math.sign(z || 1) * 1.6, 'Tendangan gawang') } return
  }
  if (Math.abs(b.z) > LB && Math.abs(b.x) <= PJ) bolaMati(1 - b.akhir, jep(b.x, -PJ + 1, PJ - 1), Math.sign(b.z) * (LB - .25), 'Bola keluar');
}
/* di mana bola bisa dijemput pemain p paling cepat */
function jemput(p) { const b = G.b, laju = 6 * data(p).laju; let x = b.x, z = b.z, v = Math.hypot(b.vx, b.vz); if (b.p) return { x: b.x + b.vx * .22, z: b.z + b.vz * .22 }; const ux = b.vx / (v || 1), uz = b.vz / (v || 1); for (let t = 0; t < 2.2; t += .1) { if (Math.hypot(x - p.x, z - p.z) < laju * t + .5) break; const w = Math.max(0, v - GESEK * t); x += ux * w * .1; z += uz * w * .1 } return { x: jep(x, -PJ, PJ), z: jep(z, -LB, LB) } }

/* ---------- otak pemain ---------- */
function ke(p, x, z, lari = false, dekat = .25) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < dekat) { p.mau.x = p.mau.z = 0; p.mau.lari = false; return } const k = Math.min(1, d / 1.2) / d; p.mau.x = dx * k; p.mau.z = dz * k; p.mau.lari = lari && d > 1.5 }
function otakBola(p, dt) {
  const s = arahTim(p), gx = s * PJ, D = data(p), L = lawanDari(p).filter(q => q.jatuh <= 0), dg = Math.hypot(gx - p.x, p.z); let ax = (gx - p.x) / dg, az = -p.z / dg * .9, tekan = 9;
  if (dg > 11) az += Math.sin(G.waktu * .9 + p.i * 2) * .35;
  for (const q of L) { const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), depan = (dx * s) / (d || 1); if (q.i) tekan = Math.min(tekan, d + (depan < -.3 ? 1 : 0)); if (d < 4.6 && depan > -.2) { const u = (4.6 - d) / 4.6, sisi = Math.abs(dz) < .3 ? (p.z > 0 ? -1 : 1) : -Math.sign(dz); az += sisi * u * 1.5; ax -= s * u * .25 } }
  if (Math.abs(p.z) > LB - 1.8) az -= Math.sign(p.z) * 1.1; if (Math.abs(p.x) > PJ - 1.6 && s * p.x > 0) ax = -s * .6;
  const n = Math.hypot(ax, az) || 1; p.mau.x = ax / n; p.mau.z = az / n; p.mau.lari = p.tenaga > .3 && tekan > 1.6 && dg > 7;
  p.pikir -= dt; if (p.pikir > 0) return; p.pikir = acak(.18, .42) / (.5 + D.otak * .6);
  const kiper = lawanDari(p).find(q => !q.i), sudut = Math.abs(p.z) / Math.max(1, Math.abs(gx - p.x));
  if (dg < 14 && sudut < 1.7 && Math.random() < (dg < 7 ? .8 : dg < 10.5 ? .42 : .13) * (.55 + D.otak * .5)) { const sisi = kiper && Math.abs(kiper.z) > .2 ? -Math.sign(kiper.z) : Math.random() < .5 ? 1 : -1; return tembak(p, acak(.3, .72), sisi * acak(1.2, GL - .3)) }
  if (tekan < 2.4 ? Math.random() < .62 * D.otak + .1 : Math.random() < .07) { const m = kawanTerbaik(p); if (m && m.n > -2.6) { oper(p, m.m, tekan < 1.4 && Math.random() < .25) } }
}
function otakTanpaBola(p, dt) {
  const b = G.b, s = arahTim(p), punya = b.p ? b.p.tim : b.tuju ? b.tuju.tim : -1, D = data(p);
  if (b.tuju == p) { const t = jemput(p); return ke(p, t.x, t.z, true, .1) }
  const regu = tim(p.tim).filter(q => q.i && q.jatuh <= 0), dekat = regu.sort((a, c) => jarak(a, b) - jarak(c, b))[0];
  if (punya != p.tim && p == dekat) { const t = jemput(p); ke(p, t.x, t.z, true, .05); if (b.p && !demo && p.tim == 1 && p.jeda <= 0 && jarak(p, b) < 1.9 && Math.hypot(b.p.vx, b.p.vz) > 3 && Math.random() < dt * .35 * D.rebut) tekel(p); return }
  if (punya == p.tim) { const kiri = p.i == 2 ? -1 : p.i == 3 ? 1 : 0; let x = b.x + s * (kiri ? 6.5 : -7), z = kiri ? kiri * 7.5 + Math.sin(G.waktu * .8 + p.i) * 2 : b.z * .3; if (b.p && b.p.i == 1 && !kiri) x = b.x; if (b.p?.i && kiri && b.p.i == (p.i == 2 ? 3 : 2)) z = kiri * 4.5; if (s * b.x > 9 && kiri) { x = s * 17; z = kiri * 3.2 } if (!kiri && s * b.x > 5) x = s * 6; return ke(p, jep(x, -PJ + 2.5, PJ - 2.5), jep(z, -LB + 1.4, LB - 1.4), jarak(p, { x, z }) > 5, .8) }
  // bertahan: jaga lawan terdekat, berdiri di antara dia dan gawang sendiri
  const gx = -s * PJ, incar = lawanDari(p).filter(q => q.i && q != b.p).sort((a, c) => jarak(a, p) + (a.i == p.i ? -3 : 0) - jarak(c, p) - (c.i == p.i ? -3 : 0))[0]; let x = campur(incar.x, gx, .3), z = campur(incar.z, 0, .3); if (p.i == 1) { x = campur(b.x, gx, .55); z = b.z * .55 } ke(p, x, z, jarak(p, { x, z }) > 4, .5);
}
function otakKiper(p, dt) {
  const b = G.b, s = arahTim(p), gx = -s * PJ, D = data(p);
  if (b.p == p) { p.mau.x = p.mau.z = 0; p.arah = s * PI / 2; p.tahan -= dt; if (p.tahan <= 0) { p.tahan = 0; const m = kawanTerbaik(p); p.lempar = 1; b.x = p.x + s * .6; b.y = m && jarak(p, m.m) > 11 ? .6 : .3; if (m) oper(p, m.m, jarak(p, m.m) > 11); else lepas(p, s * 15, 5, acak(-3, 3)); p.ayun = 0 } return }
  const d = Math.abs(b.x - gx), menuju = !b.p && b.vx * -s > 4 && d < 20;
  if (menuju) { const t = d / Math.abs(b.vx), z = b.z + b.vz * t; if (Math.abs(z) < GL + 1.2) { const jauh = z - p.z; ke(p, gx + s * .5, z, true, .08); if (t < .42 && Math.abs(jauh) > .5 && !p.selam && p.bangun <= 0) { p.selam = Math.sign(jauh) * -s; p.lompat = .75; p.vz = Math.sign(jauh) * Math.min(Math.abs(jauh) / Math.max(t, .12), 5.4 * (.55 + D.kiper * .6)) } return } }
  const bebas = !b.p && Math.hypot(b.x - gx, b.z) < 6 && b.y < 1.5 && Math.hypot(b.vx, b.vz) < 9 && !G.p.some(q => q != p && q.tim != p.tim && jarak(q, b) < jarak(p, b)); if (bebas) return ke(p, b.x, b.z, true, .05);
  const maju = b.p && b.p.tim != p.tim && d < 6.5 && Math.abs(b.z) < 5 ? 2.6 : .7; ke(p, gx + s * maju, jep(b.z * (d < 8 ? .42 : .22), -GL + .4, GL - .4), d < 9, .12); p.hadap = Math.atan2(b.x - p.x, b.z - p.z);
}
function tekel(p) { if (p.jatuh > 0 || p.tekel > 0 || p.bangun > 0) return; p.tekel = .46; p.vx = Math.sin(p.arah) * 8.2; p.vz = Math.cos(p.arah) * 8.2; bunyi(() => Bunyi.gesek()); debu.sembur(p.x, p.z, 8) }
function rebut(p, dt) {
  const b = G.b; if (G.st != 'main' || p.jatuh > 0 || p.jeda > 0 || p.bangun > 0 || b.p == p) return; const d = Math.hypot(b.x - p.x, b.z - p.z);
  if (p.tekel > 0) { if (b.p && b.p.tim != p.tim && b.p.tahan <= 0 && (d < 1.05 || jarak(p, b.p) < .75)) { const k = b.p; b.p = null; k.jatuh = 1; k.jeda = .5; k.vx *= .4; k.vz *= .4; b.vx = Math.sin(p.arah) * 5; b.vz = Math.cos(p.arah) * 5; b.vy = 1.2; b.akhir = p.tim; b.tuju = null; p.jeda = .3; G.riuh = Math.max(G.riuh, .3); bunyi(() => Bunyi.tendang(.6)); debu.sembur(b.x, b.z, 10) } return }
  if (b.p) { if (b.p.tim == p.tim || b.p.tahan > 0 || !p.i && d > 1) return; if (d < .72 && Math.random() < dt * 2.3 * data(p).rebut * (p.i ? 1 : 2.4) * (b.p == G.aktif && !demo ? .75 : 1)) { b.p.jeda = .6; ambil(p) } return }
  if (!p.i) { // kiper: tangkap, tepis, atau kebobolan
    const v = Math.hypot(b.vx, b.vz), jauh = p.selam ? 1.12 : .72; if (b.y < 2.35 && Math.abs(b.x - p.x) < .55 + v * dt && Math.abs(b.z - p.z) < jauh && !b.dicek) { b.dicek = true; const keras = v > 11; if (Math.random() < (keras ? data(p).kiper : .97)) { if (b.tembakan) { G.statistik.selamat[p.tim]++; G.riuh = Math.max(G.riuh, .45); kabar(keras ? 'Ditepis!' : 'Ditangkap', .8, true) } if (v > 15 || p.selam && Math.random() < .6) { b.vx = arahTim(p) * acak(3, 7); b.vz = (Math.sign(b.z - p.z) || 1) * acak(3, 7); b.vy = acak(1, 3.5); b.akhir = p.tim; b.tembakan = false; b.tuju = null; p.jeda = .5; bunyi(() => Bunyi.pantul(1)) } else { ambil(p) } } } return
  }
  if (d < .62 && b.y < 1.15) { const v = Math.hypot(b.vx, b.vz); if (v > 15 && b.akhir != p.tim) { if (!b.dicek) { b.dicek = true; b.vx *= -.25; b.vz = acak(-5, 5); b.vy = 2; b.akhir = p.tim; b.tembakan = false; p.jeda = .3; bunyi(() => Bunyi.pantul(.8)) } return } ambil(p) }
}
function ambil(p) { const b = G.b; b.p = p; b.tuju = null; b.akhir = p.tim; b.tembakan = false; p.pikir = acak(.15, .4); p.tahan = p.i ? 0 : 1; G.isi = 0; if (p.tim == 0 && p.i) { G.aktif = p; G.kunci = .3 } if (p.tim == 1) mulaiIsi = false }

/* ---------- pemain manusia ---------- */
const kontrol = kendali({ tombol: { tembak: ['KeyJ', 'Space'], oper: ['KeyK', 'KeyL'], lari: ['ShiftLeft', 'ShiftRight'] }, analog: $('analog'), area: $('c') }); let mulaiIsi = false;
function manusia(p, dt) {
  const a = kontrol.arah(), b = G.b, punya = b.p == p, serang = b.p?.tim == 0 || b.tuju?.tim == 0;
  p.mau.x = a.x; p.mau.z = a.y; p.mau.lari = !!kontrol.tekan.lari && (a.x || a.y);
  const T1 = kontrol.ambil('tembak'), T0 = kontrol.lepas('tembak'), O = kontrol.ambil('oper');
  if (punya) { if (T1) { mulaiIsi = true; G.isi = 0 } if (mulaiIsi) { G.isi = Math.min(1, G.isi + dt * 1.25); if (T0 || !kontrol.tekan.tembak) { mulaiIsi = false; const k = lawanDari(p).find(q => !q.i), z = Math.abs(a.y) > .25 ? a.y * (GL - .3) : -(Math.sign(k.z) || 1) * 1.3; tembak(p, Math.max(.12, G.isi), z); G.isi = 0 } } else if (O) { const m = kawanTerbaik(p, a.x || Math.sin(p.arah) * .5, a.y || Math.cos(p.arah) * .5); if (m) oper(p, m.m) } }
  else { mulaiIsi = false; G.isi = 0; if (!a.x && !a.y && b.tuju == p) { const t = jemput(p); ke(p, t.x, t.z, true, .1) } if (T1 && !serang) tekel(p); if (O && !serang) { const m = tim(0).filter(q => q.i && q != p && q.jatuh <= 0).sort((x, y) => jarak(x, b) - jarak(y, b))[0]; if (m) { G.aktif = m; G.kunci = 1.4 } } }
}
function pilihAktif(dt) { G.kunci -= dt; const b = G.b; if (b.p?.tim == 0 && b.p.i) { G.aktif = b.p; return } if (b.tuju?.tim == 0) { G.aktif = b.tuju; return } if (G.kunci > 0 && G.aktif.jatuh <= 0) return; const m = tim(0).filter(q => q.i && q.jatuh <= 0).sort((x, y) => jarak(x, b) - jarak(y, b))[0]; if (m && m != G.aktif && (G.aktif.jatuh > 0 || jarak(m, b) + 1.6 < jarak(G.aktif, b))) { G.aktif = m; G.kunci = .5 } }

/* ---------- satu langkah permainan ---------- */
function gerakPemain(p, dt) {
  p.jeda -= dt; p.ayun = Math.max(0, p.ayun - dt * 2.6); p.lempar = Math.max(0, (p.lempar || 0) - dt * 2.2); p.bangun -= dt; if (p.jatuh > 0) p.jatuh -= dt; if (p.selam) { p.lompat -= dt; if (p.lompat <= 0) { p.selam = 0; p.bangun = .35 } }
  if (p.tekel > 0) { p.tekel -= dt; p.vx *= 1 - 1.5 * dt; p.vz *= 1 - 1.5 * dt; if (p.tekel <= 0) p.bangun = .42 }
  else {
    const diam = p.jatuh > 0 || p.selam, cepat = (p.mau.lari && p.tenaga > .04 ? 7.1 : 5.1) * data(p).laju * (G.b.p == p ? .9 : 1) * (p.bangun > 0 ? .25 : 1) * (mulaiIsi && p == G.aktif && !demo ? .75 : 1), k = diam ? 2.2 : 11, tx = diam ? 0 : p.mau.x * cepat, tz = diam ? 0 : p.mau.z * cepat, h = 1 - Math.exp(-dt * k); p.vx += (tx - p.vx) * h; p.vz += (tz - p.vz) * h;
    p.tenaga = jep(p.tenaga + (p.mau.lari ? -.17 : .13) * dt, 0, 1);
    const v = Math.hypot(p.vx, p.vz); if (!diam && p.ayun < .5 && (v > .5 || p.hadap !== undefined)) { const t = !p.i && p.hadap !== undefined ? p.hadap : Math.atan2(p.vx, p.vz); let d = (t - p.arah + PI * 3) % (2 * PI) - PI; p.arah += d * (1 - Math.exp(-dt * 13)) }
  }
  p.x += p.vx * dt; p.z += p.vz * dt; p.x = jep(p.x, -PJ - .6, PJ + .6); p.z = jep(p.z, -LB - .8, LB + .8);
}
function langkah(dt) {
  const b = G.b; G.riuh = Math.max(.06, G.riuh - dt * .22);
  if (G.st == 'usai') { for (const p of G.p) { p.mau.x = p.mau.z = 0; gerakPemain(p, dt) } return langkahBola(dt) }
  if (G.st == 'main') G.waktu += dt; else G.tunggu -= dt;
  if (!demo) pilihAktif(dt);
  for (const p of G.p) {
    p.mau.x = p.mau.z = 0; p.mau.lari = false; if (p.jatuh > 0 || p.selam) continue;
    if (G.st == 'main') { if (p.i == 0) otakKiper(p, dt); else if (!demo && p == G.aktif) manusia(p, dt); else if (b.p == p) otakBola(p, dt); else otakTanpaBola(p, dt) }
    else if (G.st == 'gol') { if (p == G.pencetak) ke(p, arahTim(p) * 17, -LB + 1, true); else if (p.senang && p.i) ke(p, G.pencetak.x + (p.i - 2), G.pencetak.z + 1.2, true, 1.2) }
    else if (G.st == 'mati') { const L = G.lempar, d = Math.hypot(p.x - L.x, p.z - L.z); if (p == L.p) ke(p, L.x, L.z, true, .15); else if (p.i == 0) otakKiper(p, dt); else if (p.tim != L.t && d < 4.2) ke(p, p.x + (p.x - L.x) / (d || 1) * 3, p.z + (p.z - L.z) / (d || 1) * 3 - Math.sign(L.z), true); else ke(p, campur(p.x, L.x, .3), campur(p.z, 0, .3), false, 1) }
  }
  if (G.st == 'mati') { const L = G.lempar; L.p ??= L.x && Math.abs(L.x) > PJ - 3 && Math.abs(L.z) < 3 ? tim(L.t)[0] : tim(L.t).filter(q => q.i).sort((a, c) => jarak(a, L) - jarak(c, L))[0]; if (L.t == 0 && L.p.i) { G.aktif = L.p; G.kunci = 1 } if (G.tunggu < .55) { const k = 1 - Math.exp(-dt * 12); b.vx = b.vy = b.vz = 0; b.x = campur(b.x, L.x, k); b.z = campur(b.z, L.z, k); b.y = .15 } }
  for (const p of G.p) { if (G.st == 'mulai') { p.vx = p.vz = 0; p.jeda -= dt } else gerakPemain(p, dt) }
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const p = G.p[i], q = G.p[j], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || .01, m = .66; if (d < m && p.jatuh <= 0 && q.jatuh <= 0) { const k = (m - d) / 2 / d; p.x -= dx * k; p.z -= dz * k; q.x += dx * k; q.z += dz * k } }
  if (G.st == 'main') { for (const p of [...G.p].sort((a, c) => jarak(a, b) - jarak(c, b))) rebut(p, dt) }
  if (G.st != 'mati') langkahBola(dt); else if (G.tunggu >= .55) langkahBola(dt);
  if (G.tunggu <= 0) {
    if (G.st == 'mulai') { G.st = 'main'; bunyi(() => Bunyi.peluit()) }
    else if (G.st == 'mati') { const L = G.lempar, p = L.p; p.x = L.x - Math.sign(L.x) * .1; p.z = L.z; p.vx = p.vz = 0; p.jatuh = 0; G.st = 'main'; ambil(p); b.x = L.x; b.z = L.z; if (p.i && (p.tim || demo)) p.pikir = .2; for (const q of lawanDari(p)) q.jeda = .7 }
    else if (G.st == 'gol') { if (G.emas) return akhiri(); sepakMula(1 - G.golTim) }
  }
  if (G.st == 'main' && !G.emas && G.waktu >= BABAK * G.babak && !b.tembakan) {
    if (G.babak == 1) { G.babak = 2; bunyi(() => Bunyi.peluit(2)); kabar('Babak kedua', 1.6, true); sepakMula(1); G.tunggu = 1.8 }
    else if (G.skor[0] == G.skor[1]) { G.emas = true; bunyi(() => Bunyi.peluit(2)); kabar('Gol emas: gol pertama menang', 2.4, true); sepakMula(0); G.tunggu = 2.2 }
    else akhiri();
  }
}
function akhiri() {
  G.st = 'usai'; const m = G.skor[0] > G.skor[1]; for (const p of G.p) { p.senang = p.tim == (m ? 0 : 1); p.sedih = !p.senang } G.riuh = 1; if (uji) return; if (demo) return void setTimeout(() => { if (demo) mulaiDemo() }, 1500);
  bunyi(() => { Bunyi.peluit(3); if (m) { Bunyi.sorak(1); Bunyi.tifa('D.dD.dDdD.dDDdDd', 2) } else Bunyi.keluh() });
  const juara = m && nomor == 2; if (m && nomor + 1 > maju) { maju = nomor + 1; try { localStorage.setItem(KUNCI, maju) } catch { } }
  $('uJudul').textContent = juara ? 'Juara kampung!' : m ? 'Galala menang' : tamu.n + ' menang'; $('uSkor').textContent = `Galala ${G.skor[0]} - ${G.skor[1]} ${tamu.n}`; $('uIsi').textContent = `Tembakan ${G.statistik.tembak[0]} lawan ${G.statistik.tembak[1]}. Penyelamatan ${G.statistik.selamat[0]} lawan ${G.statistik.selamat[1]}.`;
  $('bBerikut').hidden = !m || nomor == 2; $('bLagi').className = !m || nomor == 2 ? 'utama' : ''; setTimeout(() => { if (G.st == 'usai' && !demo) { $('usai').hidden = false; ($('bBerikut').hidden ? $('bLagi') : $('bBerikut')).focus() } }, 1900);
}

/* ---------- gambar ---------- */
let jam = 0, kx = 0, kz = 0, ky = 9; const V = new T.Vector3();
function gambar(dt) {
  jam += dt; WAKTU.value = jam; const b = G.b;
  for (const p of G.p) { p.o.g.position.set(p.x, 0, p.z); p.o.g.rotation.y = p.arah; p.o.gerak(dt, { laju: Math.hypot(p.vx, p.vz), tendang: p.ayun, tekel: p.tekel, jatuh: p.jatuh, selam: p.selam, tinggi: jep(b.y, .35, 1.3), lempar: p.lempar, pegang: p.tahan > 0 && b.p == p, siaga: !p.i && !p.tahan && Math.abs(b.x - p.x) < 15 && G.st == 'main' && !p.selam, senang: p.senang && (G.st == 'gol' || G.st == 'usai') && Math.hypot(p.vx, p.vz) < 5, sedih: p.sedih && (G.st == 'gol' || G.st == 'usai') }); if (p.mau.lari && Math.random() < dt * 5) debu.sembur(p.x, p.z, 1, .5) }
  bolaM.position.set(b.x, b.y, b.z); const v = Math.hypot(b.vx, b.vz); if (v > .1) bolaM.rotateOnWorldAxis(V.set(b.vz / v, 0, -b.vx / v), v * dt / .15);
  const a = G.aktif, lihat = !demo && G.st != 'usai'; cincin.visible = segitiga.visible = lihat; if (lihat) { cincin.position.set(a.x, .03, a.z); segitiga.position.set(a.x, 2.12 + Math.sin(jam * 5) * .05, a.z); segitiga.rotation.y = jam * 2 }
  for (const j of jaring) if (j.u > 0) { j.u = Math.max(0, j.u - dt * .8); const P = j.g.attributes.position, w = Math.sin(j.u * PI * 3) * j.u * .5; for (let i = 0; i < P.count; i++) { const y = j.asal[i * 3 + 1], z = j.asal[i * 3 + 2], q = Math.exp(-((z - j.z) ** 2 + (y - j.y) ** 2) * .8) * Math.min(1, (Math.abs(j.asal[i * 3]) - PJ) * 2.5); P.setX(i, j.asal[i * 3] + j.s * q * (w + j.u * .35)) } P.needsUpdate = true }
  for (const c of ayam) { const q = G.p.find(p => Math.hypot(p.x - c.x, p.z - c.z) < 3); c.t -= dt; if (q) { c.a = Math.atan2(c.x - q.x, c.z - q.z); c.v = 4; c.t = .6 } else if (c.t < 0) { c.t = acak(.6, 2.6); c.v = Math.random() < .5 ? 0 : .6; c.a += acak(-1.4, 1.4); if (Math.abs(c.x) < 23.5 && Math.abs(c.z) < 15.2) { c.a = c.x > 0 ? PI / 2 : -PI / 2; c.v = 1.4 } } c.x = jep(c.x + Math.sin(c.a) * c.v * dt, -30, 30); c.z = jep(c.z + Math.cos(c.a) * c.v * dt, -15, 17); c.g.position.set(c.x, Math.abs(Math.sin(jam * 14)) * .035 * Math.min(2, c.v), c.z); c.g.rotation.set(c.v ? 0 : Math.max(0, Math.sin(jam * 3 + c.a)) * .6, c.a, 0) }
  gerakPenonton(jam, G.riuh); debu.gerak(dt); awan.position.x = Math.sin(jam * .004) * 60;
  if (Bunyi.massa) Bunyi.massa.gain.setTargetAtTime(demo ? .012 : .03 + G.riuh * .1, Bunyi.ac.currentTime, .2);
  // kamera samping seperti siaran, cakrawala teluk selalu terlihat
  const asp = kam.aspect, tegak = asp < .9, gl = G.st == 'gol' && G.tunggu < 2.6 ? G.pencetak : null; let tx, tz, ty, fv, lx, lz, ly;
  if (demo) { const u = jam * .07; tx = Math.sin(u) * 13 + (tegak ? 0 : -5); tz = 24; ty = 5.6; lx = tx * .55 + (tegak ? 0 : -5); ly = tegak ? .5 : 3.1; lz = -6; fv = tegak ? 58 : 42 }
  else { const fx = gl ? gl.x : b.x + jep(b.vx * .28, -3, 3), fz = gl ? gl.z : b.z; const m = tegak ? 20 : 17.5 - Math.max(0, asp - 1.6) * 3; tx = jep(fx, -m, m); lx = tx; tz = (gl ? 11 : 25) + fz * .45; ty = gl ? 3.4 : 8.7; ly = gl ? 2 : tegak ? 1 : 2.5; lz = gl ? fz : fz * .5 - 1.5; fv = tegak ? 46 : 31 }
  const h = 1 - Math.exp(-dt * (gl ? 2.6 : 4.2)); if (!gambar.s || dt == 0) gambar.s = { tx, tz, ty, lx, ly, lz, fv }; const s = gambar.s; for (const i in s) s[i] += ({ tx, tz, ty, lx, ly, lz, fv }[i] - s[i]) * h;
  kam.position.set(s.tx, s.ty, s.tz); kam.lookAt(s.lx, s.ly, s.lz); if (Math.abs(kam.fov - s.fv) > .01) { kam.fov = s.fv; kam.updateProjectionMatrix() }
  surya.target.position.set(s.tx * .5, 0, 0); surya.position.set(s.tx * .5 - 26, 34, 24);
  if (!demo) hud(); ren.render(adegan, kam);
}
let hudLama = ''; function hud() { const t = Math.min(90, Math.floor(G.waktu / BABAK * 45)), teks = `${G.skor[0]} - ${G.skor[1]}`, s = teks + t + G.emas + (G.b.p?.tim ?? G.b.tuju?.tim ?? 2); if (s != hudLama) { hudLama = s; $('skor').textContent = teks; $('jam').textContent = G.emas ? 'Emas' : t + "'"; const kita = (G.b.p?.tim ?? G.b.tuju?.tim) == 0; $('tTembak').textContent = kita ? 'Tembak' : 'Tekel'; $('tOper').textContent = kita ? 'Oper' : 'Ganti' } const d = $('daya'); d.hidden = !mulaiIsi; if (mulaiIsi) { V.set(G.aktif.x, 2.6, G.aktif.z).project(kam); d.style.transform = `translate(${(V.x * .5 + .5) * innerWidth}px,${(.5 - V.y * .5) * innerHeight}px)`; const i = d.firstElementChild; i.style.width = G.isi * 100 + '%'; i.style.background = G.isi < .35 ? '#ffe27a' : G.isi < .78 ? '#5fd46a' : '#ff5a3c' } }

/* ---------- layar ---------- */
function mulaiDemo() { demo = true; tamu = LAWAN[Math.min(maju, 2)]; buatTim(); G.st = 'main' }
function mulai(n) { Bunyi.buka(); nomor = n; tamu = LAWAN[n]; demo = false; jeda = false; mulaiIsi = false; kontrol.bersih(); buatTim(); gambar.s = null; hudLama = ''; for (const i of ['menu', 'usai', 'jeda', 'cara']) $(i).hidden = true; $('hud').hidden = false; $('nB').textContent = tamu.n; $('wA').style.background = KITA.w; $('wB').style.background = tamu.w; G.tunggu = 1.8; kabar(`Galala lawan ${tamu.n}`, 1.5, true); Bunyi.tifa('D.dDd', 1); if (matchMedia('(pointer:coarse)').matches && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().then(() => screen.orientation?.lock?.('landscape')).catch(() => { }) }
function keMenu() { jeda = false; for (const i of ['usai', 'jeda', 'cara']) $(i).hidden = true; $('hud').hidden = true; $('menu').hidden = false; clearTimeout(kabar.t); $('kabar').className = ''; daftar(); gambar.s = null; mulaiDemo() }
function daftar() { $('lawan').replaceChildren(...LAWAN.map((l, i) => { const b = document.createElement('button'), a = document.createElement('span'), n = document.createElement('b'), k = document.createElement('small'), c = document.createElement('span'); n.textContent = 'Lawan ' + l.n; k.textContent = l.ket; a.append(n, k); c.textContent = i < maju ? 'Menang' : i == maju ? 'Main' : 'Terkunci'; b.append(a, c); b.disabled = i > maju; b.className = i == Math.min(maju, 2) && maju < 3 ? 'berikut' : ''; b.onclick = () => mulai(i); return b })) }
function setJeda(v) { if (demo || G.st == 'usai') return; jeda = v; $('jeda').hidden = !v; if (v) $('bLanjut').focus(); else kontrol.bersih() }
$('bJeda').onclick = () => setJeda(true); $('bLanjut').onclick = () => setJeda(false); $('bUlang').onclick = $('bLagi').onclick = () => mulai(nomor); $('bBerikut').onclick = () => mulai(nomor + 1); for (const b of document.querySelectorAll('.kemenu')) b.onclick = keMenu;
$('bCara').onclick = () => { $('cara').hidden = false; $('bTutup').focus() }; $('bTutup').onclick = () => $('cara').hidden = true;
$('bSuara').onclick = () => { Bunyi.setBisu(!Bunyi.bisu); $('bSuara').textContent = 'Suara: ' + (Bunyi.bisu ? 'mati' : 'hidup') };
addEventListener('keydown', e => { if (e.code == 'Escape' || e.code == 'KeyP') setJeda(!jeda) }); addEventListener('blur', () => { if (!uji) setJeda(true) }); document.addEventListener('visibilitychange', () => { if (document.hidden) { setJeda(true); Bunyi.ac?.suspend() } else Bunyi.ac?.resume() });

let lalu = 0; function putar(t) { requestAnimationFrame(putar); const ms = t - lalu, dt = jep(ms / 1000, 0, .05); lalu = t; if (uji) return; if (pantau(ms)) gambar.s ??= null; if (!jeda) langkah(dt); gambar(jeda ? 0.0001 : dt) }

/* ---------- uji mandiri (#uji): kedua tim dimainkan komputer sampai selesai ---------- */
function jalankanUji() {
  uji = true; const h = [], cek = (n, v, i) => h.push((v ? 'LULUS ' : 'GAGAL ') + n + ' ' + JSON.stringify(i ?? '')); demo = true;
  LAWAN.forEach((l, n) => { let gol = [0, 0], tb = [0, 0], menang = 0, macet = 0, rusak = 0, lama = 0; const N = 6; for (let m = 0; m < N; m++) { tamu = l; buatTim(); let diam = 0, x = 0, z = 0, k = 0; while (G.st != 'usai' && k++ < 30 * 600) { langkah(1 / 30); const b = G.b; if (![b.x, b.y, b.z, b.vx].every(Number.isFinite) || G.p.some(p => !Number.isFinite(p.x + p.z + p.arah) || Math.abs(p.x) > PJ + 1 || Math.abs(p.z) > LB + 1)) { rusak++; break } if (Math.hypot(b.x - x, b.z - z) < .6) { diam += 1 / 30; if (diam > 9) { macet++; break } } else { diam = 0; x = b.x; z = b.z } } if (G.st != 'usai') lama++; gol[0] += G.skor[0]; gol[1] += G.skor[1]; tb[0] += G.statistik.tembak[0]; tb[1] += G.statistik.tembak[1]; menang += G.skor[0] > G.skor[1] } cek(`lawan ${l.n}: selesai, tidak macet, tidak rusak`, !macet && !rusak && !lama, { macet, rusak, lama }); cek(`lawan ${l.n}: jumlah gol wajar`, (gol[0] + gol[1]) / N > .8 && (gol[0] + gol[1]) / N < 14, { gol, tb, menang }) });
  tamu = LAWAN[0]; buatTim(); G.st = 'main'; const p = tim(0)[2]; let masuk = 0, atas = 0; for (let i = 0; i < 60; i++) { G.p.forEach(q => { if (q != p) { q.x = -18; q.z = 10 } }); for (const d of [.4, 1]) { G.st = 'main'; G.skor = [0, 0]; Object.assign(G.b, { x: 12, y: .15, z: 0, p }); tembak(p, d, 1); for (let k = 0; k < 60 && G.st == 'main'; k++) langkahBola(1 / 30); if (d < 1) masuk += G.skor[0]; else atas += !G.skor[0] } } cek('tembakan sedang masuk gawang kosong', masuk > 50, masuk); cek('tenaga penuh melambung', atas > 50, atas);
  document.title = h.every(x => x[0] == 'L') ? 'UJI LULUS' : 'UJI GAGAL'; window.HASIL = h; console.log(h.join('\n')); uji = false; keMenu();
}
keMenu(); if (location.hash == '#uji') jalankanUji(); requestAnimationFrame(putar);
