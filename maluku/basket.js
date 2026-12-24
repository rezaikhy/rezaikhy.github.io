/* Baku Tanding: basket 3 lawan 3 di GOR Ambon. Satuan meter dan detik. Tim 0 = pemain, menyerang ke +x. */
const GRAV = 9.8, RB = .13, BABAK = 75, SERANG = 14, PAS = .59; // PAS: tengah bagian hijau di meter tembakan (.50 sampai .68)
const LAWAN = [
  { n: 'Halong', w: '#8a63c4', baju: '#f6f2fb', bawah: '#a98be0', c: '#7a55b8', a: '#6a3fb0', ket: 'Santai, cocok untuk pemanasan', laju: .88, rebut: .6, otak: .55 },
  { n: 'Batu Merah', w: '#d8412f', baju: '#e2452f', bawah: '#a92a2a', c: '#8f2226', a: '#fff1cf', ket: 'Cepat dan rajin merebut bola', laju: .97, rebut: 1, otak: .76 },
  { n: 'Passo', w: '#2a2f38', baju: '#343a46', bawah: '#1e222b', c: '#1e222b', a: '#f4f6f6', ket: 'Penembak jitu, lawan terberat', laju: 1.03, rebut: 1.25, otak: .95 },
];
const KITA = { n: 'Galala', w: '#f2b82e', baju: '#f7c437', bawah: '#e8902a', c: '#24408c', a: '#24408c', laju: 1, rebut: 1, otak: .8 };
const SEPATU = ['#ff5a1f', '#e9f03a', '#ff6fae', '#19b7c9', '#f4f6f6', '#8f5ae0'];
const KUNCI = 'baku-tanding'; let maju = 0; try { maju = jep(+localStorage.getItem(KUNCI) || 0, 0, 3) } catch { }

/* ---------- bola dan penanda ---------- */
const bolaM = (() => {
  const [k, x] = kanvas(512, 256); x.fillStyle = '#e0702c'; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? '#f08a42' : '#c85a20'; x.fillRect(tetap(0, 512), tetap(0, 256), 2, 2) }
  x.strokeStyle = '#2a1610'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 128); x.lineTo(512, 128); for (const a of [0, 256, 512]) { x.moveTo(a, 0); x.lineTo(a, 256) } for (const a of [128, 384]) for (const s of [-1, 1]) { x.moveTo(a + s * 30, 0); x.quadraticCurveTo(a + s * 92, 128, a + s * 30, 256) } x.stroke();
  const m = new T.Mesh(new T.SphereGeometry(RB, 24, 16), anime({ map: petaK(k) })); m.castShadow = true; m.add(new T.Mesh(new T.SphereGeometry(RB + .012, 20, 14), new T.MeshBasicMaterial({ color: '#2a1a1c', side: T.BackSide }))); adegan.add(m); return m;
})();
const cincin = new T.Mesh(new T.RingGeometry(.48, .58, 36), new T.MeshBasicMaterial({ color: '#ffd23c', transparent: true, depthTest: false })); cincin.rotation.x = -PI / 2; cincin.renderOrder = 2; adegan.add(cincin);
const segitiga = new T.Mesh(new T.ConeGeometry(.15, .26, 4), new T.MeshBasicMaterial({ color: '#ffcf3f' })); segitiga.rotation.x = PI; adegan.add(segitiga);
// jejak bola saat ditembak; menyala jingga kalau pelepasannya pas
const ekor = (() => { const N = 16, m = new T.InstancedMesh(new T.SphereGeometry(RB, 8, 6), new T.MeshBasicMaterial({ color: '#fff3d0', transparent: true, opacity: .38, depthWrite: false }), N), o = new T.Object3D(), d = Array.from({ length: N }, () => [0, -9, 0]); let t = 0; m.frustumCulled = false; adegan.add(m); return (b, nyala, dt) => { if ((t += dt) > .022) { t = 0; d.pop(); d.unshift(nyala ? [b.x, b.y, b.z] : [0, -9, 0]); m.material.color.set(nyala == 2 ? '#ff9a2e' : '#fff3d0') } d.forEach((p, i) => { o.position.set(...p); o.scale.setScalar(1 - i / N); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.instanceMatrix.needsUpdate = true } })();

let G, tamu = LAWAN[0], nomor = 0, demo = true, jeda = false, uji = false;
const jarak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), arahTim = p => p.tim ? -1 : 1, data = p => p.tim ? tamu : KITA, tim = t => G.p.filter(p => p.tim == t), lawanDari = p => G.p.filter(q => q.tim != p.tim), kawan = p => G.p.filter(q => q.tim == p.tim && q != p);
const ring = t => ({ x: t ? -HX : HX, z: 0 }), keRing = p => jarak(p, ring(p.tim)), bunyi = f => { if (!uji && !demo) f() };
function kabar(t, lama = 1.2, kecil = false) { if (demo || uji) return; const e = $('kabar'); e.textContent = t; e.className = 'ada' + (kecil ? ' kecil' : ''); clearTimeout(kabar.t); kabar.t = setTimeout(() => e.className = kecil ? 'kecil' : '', lama * 1000) }
function buatTim() {
  G?.p.forEach(p => adegan.remove(p.o.g)); G = { p: [], skor: [0, 0], waktu: 0, serang: SERANG, babak: 1, st: 'mulai', tunggu: 1.2, riuh: 0, emas: false, aktif: null, kunci: 0, rekam: [], ulangT: -99, stat: { tembak: [0, 0], tiga: [0, 0], dunk: [0, 0], blok: [0, 0], curi: [0, 0] } };
  for (let i = 0; i < 6; i++) { const t = +(i > 2), d = t ? tamu : KITA, o = new Orang({ baju: d.baju, bawah: d.bawah, celana: d.c, aksen: d.a, singlet: true, kulit: KULIT[(i * 3 + t) % 4], rambut: [1, 2, 0, 2, 1, 3][i], nomor: [7, 12, 5, 8, 23, 10][i], sepatu: SEPATU[(i * 5 + t) % 6], tinggi: [.97, 1.05, 1.01][i % 3] }); adegan.add(o.g); G.p.push({ tim: t, i: i % 3, o, x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, arah: t ? -PI / 2 : PI / 2, tenaga: 1, tangan: 1, fd: 0, mau: { x: 0, z: 0, lari: false } }) }
  G.b = { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, p: null, tuju: null, tembak: null, akhir: 0, dicek: new Set() }; mulaiBola(0);
}
function bersih(p) { p.jatuh = p.kecoh = p.jeda = p.dingin = p.ayun = p.curi = p.pikir = p.y = p.vy = 0; p.isi = null; p.aksi = p.gocek = null; p.senang = p.sedih = false }
function mulaiBola(t) { // awal babak: bola di tengah
  for (const p of G.p) { bersih(p); const s = arahTim(p), pegang = p.tim == t; p.vx = p.vz = 0; p.arah = s * PI / 2; p.x = pegang ? [-1, -3.5, -3.5][p.i] * s : [-3.2, -6, -6][p.i] * s; p.z = [0, -3.8, 3.8][p.i] }
  G.b.tembak = G.b.tuju = null; ambil(tim(t)[0]); G.st = 'mulai'; G.tunggu = 1.1;
}

/* ---------- bola ---------- */
const lokal = (p, l, y, d) => ({ x: p.x + Math.cos(p.arah + putar(p)) * l + Math.sin(p.arah + putar(p)) * d, y, z: p.z - Math.sin(p.arah + putar(p)) * l + Math.cos(p.arah + putar(p)) * d });
const putar = p => p.gocek?.j == 'putar' ? p.gocek.s * 2 * PI * jep(p.gocek.t / p.gocek.L, 0, 1) : 0;
function letakBola(p) {
  const t = p.o.g.scale.y; if (p.aksi) { const u = p.aksi.t / p.aksi.L; return u < .22 ? lokal(p, .1, p.y + 1.15, .36) : lokal(p, .14, p.y + 1.98 * t, .2) }
  if (p.isi != null) return lokal(p, 0, p.y + campur(1.35, 1.98, jep(p.isi * 6, 0, 1)) * t, .25);
  const h = Math.abs(Math.cos(p.fd)); if (p.gocek) { const { j, s, t: q, L } = p.gocek, u = jep(q / L, 0, 1), w = u * u * (3 - 2 * u), l = campur(-s, s, w) * .36; if (j == 'silang') return lokal(p, l, RB + .42 * Math.abs(Math.cos(PI * u)), .42); if (j == 'belakang') return lokal(p, l, RB + .5 * Math.abs(Math.cos(PI * u)), -.34 * Math.sin(PI * u) + .1); if (j == 'putar') return lokal(p, .24, .75, .3) }
  return lokal(p, p.tangan * .34, RB + .78 * h, .3);
}
function lempar(x, y, z, t) { const b = G.b; b.p = null; b.vx = (x - b.x) / t; b.vz = (z - b.z) / t; b.vy = (y - b.y) / t + .5 * GRAV * t; b.umur = 0; b.dicek = new Set(); b.tuju = b.tembak = null }
function ambil(p) { const b = G.b; b.p = p; b.tuju = b.tembak = null; b.akhir = p.tim; p.pikir = acak(.2, .5); p.isi = null; G.serang = SERANG; if (p.tim == 0) { G.aktif = p; G.kunci = .3 } }
/* seberapa rapat penjaga terdekat: 0 bebas, 1 tepat di depan sambil melompat */
const jaga = p => Math.max(0, ...lawanDari(p).filter(q => !(q.jatuh > 0 || q.kecoh > 0)).map(q => jep(1 - (jarak(p, q) - .65) / 1.35, 0, 1) * (q.y > .15 ? 1.15 : .72)));
const nilaiDari = (x, z, t) => Math.abs(z) > R3 || Math.hypot(x - ring(t).x, z) > R3 ? 3 : 2;
function peluang(p, isi) { const d = keRing(p), dasar = d < 2.6 ? .93 : d < R3 ? .82 - (d - 2.6) * .035 : Math.max(.03, .63 - (d - R3) * .085), e = Math.abs(isi - PAS); return Math.min(.97, dasar * (e <= .09 ? 1.22 : Math.max(.14, 1 - (e - .09) * 2.7))) * (1 - .55 * Math.min(1, jaga(p))) }
function mulaiTembak(p, lepasDi = null) {
  if (p.aksi || p.isi != null || p.gocek || p.y > .05) return; const d = keRing(p), s = arahTim(p), v = Math.hypot(p.vx, p.vz), depan = lawanDari(p).some(q => q.jatuh <= 0 && !(q.kecoh > 0) && jarak(p, q) < 1.35 && keRing2(q, p.tim) < d);
  if (d < 4.7 && v > 4 && !depan) return aksi(p, 'dunk'); if (d < (v > 3.5 ? 3.8 : 2.7)) return aksi(p, 'layup'); p.isi = 0; p.lepasDi = lepasDi; p.arah = Math.atan2(s * HX - p.x, -p.z);
}
const keRing2 = (q, t) => jarak(q, ring(t));
function aksi(p, j) { const s = arahTim(p), d = keRing(p), sz = Math.sign(p.z) || 1; p.aksi = { j, t: 0, L: jep(d / 5, .72, .9), x0: p.x, z0: p.z, x1: s * (HX - (j == 'dunk' ? .42 : .55)), z1: j == 'dunk' ? 0 : sz * .42, sudah: false }; p.arah = Math.atan2(s * HX - p.x, p.aksi.z1 * .2 - p.z); G.stat.tembak[p.tim]++; bunyi(() => Bunyi.gesek()) }
function lepasTembak(p) { // meter dilepas: hasil ditentukan saat ini, bola terbang menuju ring atau bibir ring
  const b = G.b, s = arahTim(p), isi = p.isi, d = keRing(p), pas = Math.abs(isi - PAS) <= .09, masuk = Math.random() < peluang(p, isi), n = nilaiDari(p.x, p.z, p.tim); p.isi = null; p.ayun = 1; p.jeda = .4; G.stat.tembak[p.tim]++;
  const a = acak(0, 6.3), r = masuk ? 0 : .24; lempar(s * HX + Math.cos(a) * r, HY, Math.sin(a) * r, .74 + d * .056); b.tembak = { tim: p.tim, p, masuk, n, pas, j: 'tembak' }; if (!demo && p.tim == 0) kabar(pas ? 'Pas!' : isi < PAS ? 'Terlalu cepat' : 'Terlambat', .6, true); bunyi(() => Bunyi.sentuh());
}
function blok(q, b) { b.tembak = null; b.p = null; b.tuju = null; const s = -arahTim({ tim: 1 - q.tim }); b.vx = s * acak(2, 5); b.vz = acak(-3, 3); b.vy = acak(1, 3); b.akhir = q.tim; b.umur = 0; G.stat.blok[q.tim]++; G.riuh = Math.max(G.riuh, .7); kabar('Diblok!', .9, q.tim == 1); bunyi(() => { Bunyi.pantul(1); Bunyi.keluh() }) }
function skor(t, n, p, j) {
  const b = G.b, s = t ? -1 : 1; G.skor[t] += n; if (n == 3) G.stat.tiga[t]++; if (j == 'dunk') G.stat.dunk[t]++; Object.assign(b, { p: null, tembak: null, tuju: null, x: s * HX, y: HY - .1, z: 0, vx: -s * .25, vz: acak(-.2, .2), vy: j == 'dunk' ? -5 : -2.4 }); G.st = 'skor'; G.pencetak = p; G.golTim = t; G.jenis = j == 'dunk' ? 'dunk' : n == 3 ? 'tiga' : ''; G.riuh = Math.max(G.riuh, G.jenis ? 1 : .6);
  const sorot = G.jenis == 'tiga' && !t, ul = G.jenis == 'dunk' && !t && G.waktu - G.ulangT > 20 && !demo; G.tunggu = sorot ? 2.7 : 1.9; G.mauUlang = ul; for (const q of G.p) { q.senang = q.tim == t; q.sedih = !q.senang; q.isi = null; q.gocek = null } jaring[t ? 0 : 1].u = 1;
  kabar(j == 'dunk' ? 'DUNK!' : n == 3 ? 'TIGA ANGKA!' : 'Masuk!', 1.4, !!t || !G.jenis); bunyi(() => { Bunyi.jaring(); if (j == 'dunk') { Bunyi.tendang(1); Bunyi.nada(210, 190, .3, .3, 0, 'triangle') } if (t) Bunyi.keluh(); else { Bunyi.sorak(G.jenis ? 1 : .5); if (G.jenis) Bunyi.tifa('D.dD.dDd', 1) } });
}
function mati(t, x, z, teks) { const b = G.b; G.st = 'mati'; G.tunggu = 1.2; G.ganti = { t, x: jep(x, -PJ + .5, PJ - .5), z: jep(z, -LB + .5, LB - .5) }; b.p = b.tuju = b.tembak = null; for (const p of G.p) { p.isi = null; p.gocek = null } kabar(teks, 1, true); bunyi(() => Bunyi.peluit()) }
function langkahBola(dt) {
  const b = G.b; if (b.p) { const p = b.p, t = letakBola(p), k = p.aksi || p.isi != null || p.gocek ? 1 : 1 - Math.exp(-dt * 40), ox = b.x, oz = b.z; b.x = campur(b.x, t.x, k); b.y = campur(b.y, t.y, k); b.z = campur(b.z, t.z, k); b.vx = (b.x - ox) / dt; b.vz = (b.z - oz) / dt; b.vy = 0; return }
  const ay = b.y, ax = b.x; b.umur += dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt - .5 * GRAV * dt * dt; b.vy -= GRAV * dt;
  if (b.tembak && b.vy < 0 && ay >= HY && b.y < HY) { const q = b.tembak, s = q.tim ? -1 : 1; if (q.masuk) return skor(q.tim, q.n, q.p, q.j); b.tembak = null; b.y = HY + .02; b.vx = -s * acak(.8, 3.4); b.vz = acak(-2.6, 2.6); b.vy = acak(2, 3.8); G.riuh = Math.max(G.riuh, .4); bunyi(() => { Bunyi.nada(430, 390, .2, .22, 0, 'triangle'); Bunyi.nada(910, 860, .08, .14); Bunyi.pantul(.6) }) }
  const px = HX + .4; if (Math.abs(ax) < px && Math.abs(b.x) >= px && b.y > 2.45 && b.y < 3.75 && Math.abs(b.z) < .95) { b.x = Math.sign(b.x) * (px - .01); b.vx *= -.6; bunyi(() => Bunyi.pantul(.7)) }
  if (b.y < RB) { b.y = RB; if (b.vy < -.8) { bunyi(() => Bunyi.pantul(jep(-b.vy / 8, .1, .9))); b.vy *= -.7; b.vx *= .88; b.vz *= .88 } else { b.vy = 0; b.vx *= 1 - 1.2 * dt; b.vz *= 1 - 1.2 * dt } if (b.umur > .25) b.tuju = null }
  if (G.st != 'main') { b.x = jep(b.x, -PJ - 2.6, PJ + 2.6); b.z = jep(b.z, -9.2, 9.2); return }
  if (!b.tembak && (Math.abs(b.x) > PJ + .35 || Math.abs(b.z) > LB + .35)) mati(1 - b.akhir, b.x, b.z, 'Bola keluar');
}
function rebutBola(p) {
  const b = G.b; if (G.st != 'main' || b.p || p.jatuh > 0 || p.jeda > 0 || p.aksi) return; const d = Math.hypot(b.x - p.x, b.z - p.z), raih = p.y + 2.15;
  if (b.tembak) { if (b.tembak.tim != p.tim && b.umur < .42 && p.y > .2 && d < .95 && b.y < raih + .5 && !b.dicek.has(p)) { b.dicek.add(p); if (Math.random() < .42) blok(p, b) } return }
  if (d > .72 || b.y > raih) return; if (b.tuju && b.tuju != p) { if (b.tuju.tim == p.tim || b.dicek.has(p)) return; b.dicek.add(p); if (Math.random() > .3 * data(p).rebut) return; G.stat.curi[p.tim]++; kabar('Operan dipotong!', .9, true) } ambil(p);
}
function oper(p, m) { const b = G.b, t = jep(jarak(p, m) / 11.5, .2, .85); Object.assign(b, lokal(p, 0, 1.3, .4)); lempar(jep(m.x + m.vx * t * .8, -PJ + .6, PJ - .6), 1.25, jep(m.z + m.vz * t * .8, -LB + .6, LB - .6), t); b.tuju = m; b.akhir = p.tim; p.jeda = .35; p.oper = .3; if (p.tim == 0) { G.aktif = m; G.kunci = .6 } bunyi(() => Bunyi.sentuh()) }
function kawanTerbaik(p, ax = 0, az = 0) { let baik = null, n = -1e9; for (const m of kawan(p)) { if (m.jatuh > 0) continue; const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz) || 1; let v = Math.min(3, ...lawanDari(p).map(q => jarak(q, m))) * 1.2 + (keRing(p) - keRing(m)) * .12; if (ax || az) v += (dx * ax + dz * az) / d * 6; for (const q of lawanDari(p)) { const t = jep(((q.x - p.x) * dx + (q.z - p.z) * dz) / (d * d), 0, 1), l = Math.hypot(p.x + dx * t - q.x, p.z + dz * t - q.z); if (t > .1 && t < .95 && l < .9) v -= 3 } if (v > n) { n = v; baik = m } } return baik && { m: baik, n } }

/* ---------- trik menggiring ---------- */
const TRIK = { silang: ['Crossover!', .42], belakang: ['Lewat belakang!', .5], putar: ['Putaran!', .62], mundur: ['Mundur selangkah!', .42] };
function trik(p, j, sisi = 0) { if (G.b.p != p || p.gocek || p.aksi || p.isi != null || p.dingin > 0) return false; const s = sisi || -p.tangan; p.gocek = { j, s, t: 0, L: TRIK[j][1], a: p.arah, sudah: false }; p.dingin = .95; p.tenaga = Math.max(0, p.tenaga - .08); bunyi(() => { Bunyi.pantul(.5); Bunyi.desis('bandpass', 2500, 7, .07, .09, 0, 3100) }); return true }
function langkahTrik(p, dt) {
  const q = p.gocek, u = (q.t += dt) / q.L, a = q.a, fx = Math.sin(a), fz = Math.cos(a), kx = Math.cos(a) * q.s, kz = -Math.sin(a) * q.s, [m, l] = q.j == 'mundur' ? [-5.2, 0] : q.j == 'putar' ? [4, 2.6 * Math.sin(PI * u)] : q.j == 'silang' ? [3.4, 4.6 * Math.sin(PI * u)] : [2.6, 5 * Math.sin(PI * u)]; p.vx = campur(p.vx, fx * m + kx * l, .3); p.vz = campur(p.vz, fz * m + kz * l, .3);
  if (!q.sudah && u > .4) { q.sudah = true; for (const o of lawanDari(p)) if (jarak(p, o) < 2.4 && Math.random() < .92 - data(o).otak * .32) { o.kecohSisi = Math.random() < .5 ? 1 : -1; o.vx = -kx * 2.4; o.vz = -kz * 2.4; if (Math.random() < .16) { o.jatuh = .9; kabar('Patah langkah!', 1); G.riuh = Math.max(G.riuh, .8) } else { o.kecoh = .55; if (p.tim == 0) kabar(TRIK[q.j][0], .7, true) } G.riuh = Math.max(G.riuh, .4) } }
  if (u >= 1) { p.gocek = null; if (q.j == 'silang' || q.j == 'belakang') p.tangan = q.s; p.fd = 0; p.dorong = .45; p.pikir = Math.max(p.pikir, .15); if (q.j == 'silang' || q.j == 'belakang') p.arah = a + q.s * .35 }
}
function lompat(p) { if (p.y > 0 || p.aksi || p.jatuh > 0 || p.jeda > 0) return; p.y = .01; p.vy = 4.3; bunyi(() => Bunyi.desis('bandpass', 2300, 6, .05, .08, 0, 2900)) }
function curi(p) { if (p.dingin > 0 || p.y > 0 || p.jatuh > 0 || p.kecoh > 0) return; p.curi = .32; p.dingin = .85; const h = G.b.p; if (!h || h.tim == p.tim || h.aksi || h.isi != null || jarak(p, h) > 1.45) return; p.arah = Math.atan2(h.x - p.x, h.z - p.z); if (Math.random() < (h.gocek ? .08 : .4) * data(p).rebut) { h.jeda = .6; G.stat.curi[p.tim]++; G.riuh = Math.max(G.riuh, .5); h.gocek = null; ambil(p); kabar('Direbut!', .8, true); bunyi(() => Bunyi.pantul(.7)) } else { p.jeda = .5; p.kecoh = .28; p.kecohSisi = 1 } }

/* ---------- otak ---------- */
function ke(p, x, z, lari = false, dekat = .2) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < dekat) { p.mau.x = p.mau.z = 0; p.mau.lari = false; return } const k = Math.min(1, d / .9) / d; p.mau.x = dx * k; p.mau.z = dz * k; p.mau.lari = lari && d > 1.2 }
function otakBola(p, dt) {
  if (p.gocek || p.aksi) return; if (p.isi != null) { p.mau.x = p.mau.z = 0; return }
  const s = arahTim(p), D = data(p), d = keRing(p), gx = s * HX, j = jaga(p); let ax = (gx - p.x) / (d || 1), az = -p.z / (d || 1), tekan = 9;
  for (const q of lawanDari(p)) { const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), depan = (dx * ax + dz * az) / (l || 1); if (q.jatuh > 0) continue; tekan = Math.min(tekan, l); if (l < 2.8 && depan > 0) { const sisi = Math.abs(dz) < .2 ? (p.z > 0 ? -1 : 1) : -Math.sign(dz); az += sisi * (2.8 - l) * .75; ax *= .8 } }
  if (Math.abs(p.z) > LB - .9) az -= Math.sign(p.z) * 1.2; if (Math.abs(p.x) > PJ - .8 && s * p.x > 0) ax = -s; const n = Math.hypot(ax, az) || 1; p.mau.x = ax / n; p.mau.z = az / n; p.mau.lari = p.tenaga > .25 && (d > 8 || tekan > 1.8 || j < .2);
  p.pikir -= dt; if (p.pikir > 0) return; p.pikir = acak(.16, .36) / (.5 + D.otak * .6); const r = Math.random(), lepas = PAS + acak(-1, 1) * (.36 - .2 * D.otak), habis = G.serang < 3;
  if (d < 3.6 && r < .75 || d < R3 && j < .4 && r < .32 || d < 7.4 && d > R3 && j < .5 && r < .3 + .25 * D.otak || habis && d < 10) return mulaiTembak(p, lepas);
  if (tekan < 1.5 && Math.random() < .5 * D.otak && trik(p, ['silang', 'belakang', 'putar', 'mundur'][Math.random() * 3.4 | 0])) return;
  if (Math.random() < (j > .4 ? .34 : .1)) { const m = kawanTerbaik(p); if (m && m.n > 1.6) oper(p, m.m) }
}
function jatuhnya() { const b = G.b; if (b.tembak) return { x: Math.sign(b.tembak.tim ? -1 : 1) * (HX - 1.3), z: 0 }; const t = Math.max(0, (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * GRAV * (b.y - 1.6)))) / GRAV), k = Math.min(t, 1); return { x: jep(b.x + b.vx * k, -PJ, PJ), z: jep(b.z + b.vz * k, -LB, LB) } }
function otakLain(p, dt) {
  const b = G.b, D = data(p), s = arahTim(p); if (b.tuju == p) { const k = jatuhnya(); return ke(p, k.x, k.z, true, .05) }
  if (!b.p && !b.tuju) { const t = jatuhnya(), u = tim(p.tim).sort((a, c) => jarak(a, t) - jarak(c, t)).indexOf(p); if (u < (b.tembak ? 2 : 1)) { ke(p, t.x + (u && s * -.8), t.z + (b.tembak ? (p.i - 1) * .7 : 0), true, .1); if (!b.tembak && b.y > 2 && b.y < 3.1 && b.vy < 1 && Math.hypot(b.x - p.x, b.z - p.z) < .9 && Math.random() < dt * 7 * D.otak) lompat(p); return } if (b.tembak || u == 1) return ke(p, t.x - s * 3, (p.i - 1) * 3, false, .8) }
  const h = b.p || b.tuju; if (h && h.tim == p.tim) { // menyerang: sayap kiri kanan, mengisi puncak, sesekali memotong ke ring
    const u = kawan(h).indexOf(p), sisi = u ? 1 : -1; p.potong = (p.potong ?? acak(2, 5)) - dt; if (p.potong < -1.3) p.potong = acak(3, 6); if (p.potong < 0 && s * h.x > 3) return ke(p, s * (HX - 1.4), -sisi * .8, true, .4); let x = Math.max(-2, Math.min(s * h.x + 4, 9.4)), z = sisi * 5; if (h.z * sisi > 2.6) { x = 5.4; z = -sisi * .6 } return ke(p, s * x, z + Math.sin(G.waktu * .9 + p.i * 2), jarak(p, { x: s * x, z }) > 3, .5) }
  // bertahan satu lawan satu, membantu kalau bola lolos ke ring
  const r = ring(1 - p.tim), lw = lawanDari(p); let o = lw[p.i]; const pj = b.p && tim(p.tim)[b.p.i]; if (b.p && p != pj && jarak(b.p, r) < 5.5 && (pj.kecoh > 0 || pj.jatuh > 0 || jarak(pj, r) > jarak(b.p, r) + .4) && tim(p.tim).filter(q => q != pj).sort((a, c) => jarak(a, r) - jarak(c, r))[0] == p) o = b.p;
  const punya = o == b.p, dr = jarak(o, r) || 1, k = punya ? (dr < 8 ? .95 : 2) : 1.7, mx = o.x + (r.x - o.x) / dr * Math.min(k, dr * .6), mz = o.z + (r.z - o.z) / dr * Math.min(k, dr * .6); ke(p, mx, mz, jarak(p, { x: mx, z: mz }) > 1.4, .12); p.hadap = Math.atan2(o.x - p.x, o.z - p.z); if (!punya) return;
  const l = jarak(p, o); if (l < 1.7 && (o.isi > .16 || o.aksi && !o.aksi.sudah) && Math.random() < dt * 4.6 * D.otak) lompat(p); else if (l < 1.3 && Math.random() < dt * .42 * D.rebut * (demo || p.tim ? 1 : .6)) curi(p);
}

/* ---------- pemain manusia ---------- */
const kontrol = kendali({ tombol: { tembak: ['KeyJ', 'Space'], gocek: ['KeyL', 'KeyE'], oper: ['KeyK'], lari: ['ShiftLeft', 'ShiftRight'] }, analog: $('analog'), area: $('c') });
function manusia(p, dt) {
  const a = kontrol.arah(), b = G.b, J = kontrol.ambil('tembak'), O = kontrol.ambil('oper'), K = kontrol.ambil('gocek'); p.mau.x = a.x; p.mau.z = a.y; p.mau.lari = !!kontrol.tekan.lari && !!(a.x || a.y); if (p.aksi) return;
  if (b.p == p) { if (p.gocek) return; if (p.isi != null) { p.mau.x *= .25; p.mau.z *= .25; p.mau.lari = false; if (!kontrol.tekan.tembak) p.lepasDi = p.isi; return }
    if (J) return mulaiTembak(p); if (O) { const m = kawanTerbaik(p, a.x || Math.sin(p.arah) * .4, a.y || Math.cos(p.arah) * .4); if (m) oper(p, m.m); return }
    if (K) { let j = 'silang', s = 0; if (kontrol.tekan.lari) j = 'putar'; else if (a.x < -.45 && Math.abs(a.x) > Math.abs(a.y)) { j = 'mundur'; p.arah = Math.atan2(HX - p.x, -p.z) } else if (Math.abs(a.y) > Math.abs(a.x)) { j = 'belakang'; p.arah = PI / 2; s = -Math.sign(a.y) } trik(p, j, s) } return }
  if (b.tuju == p && !a.x && !a.y) { const t = jatuhnya(); ke(p, t.x, t.z, true, .05) } const serang = b.p?.tim == 0 || b.tuju?.tim == 0; if (!serang) { const h = b.p; if (h && jarak(p, h) < 3) p.hadap = Math.atan2(h.x - p.x, h.z - p.z); if (J) lompat(p); if (K) curi(p); if (O) { const t = b.p || jatuhnya(), m = tim(0).filter(q => q != p && q.jatuh <= 0).sort((x, y) => jarak(x, t) - jarak(y, t))[0]; if (m) { G.aktif = m; G.kunci = 1.5 } } }
}
function pilihAktif(dt) { G.kunci -= dt; const b = G.b; if (b.p?.tim == 0) { G.aktif = b.p; return } if (b.tuju?.tim == 0) { G.aktif = b.tuju; return } if (G.kunci > 0 || G.aktif.y > 0) return; const t = b.p || jatuhnya(), m = tim(0).filter(q => q.jatuh <= 0).sort((x, y) => jarak(x, t) - jarak(y, t))[0]; if (m && m != G.aktif && jarak(m, t) + 1.2 < jarak(G.aktif, t)) { G.aktif = m; G.kunci = .6 } }

/* ---------- satu langkah permainan ---------- */
function gerakPemain(p, dt) {
  const b = G.b; for (const k of ['jeda', 'dingin', 'kecoh', 'jatuh', 'curi', 'oper', 'dorong']) p[k] = Math.max(0, (p[k] || 0) - dt); p.ayun = Math.max(0, p.ayun - dt * 2);
  if (b.p == p && !p.gocek && !p.aksi && p.isi == null) { const f = p.fd; p.fd += dt * (7.5 + Math.hypot(p.vx, p.vz) * .35); if (Math.floor(f / PI + .5) != Math.floor(p.fd / PI + .5)) bunyi(() => Bunyi.pantul(.42)) }
  if (p.aksi) { const q = p.aksi, u = Math.min(1, (q.t += dt) / q.L), w = Math.min(1, u / .56); p.x = campur(q.x0, q.x1, w); p.z = campur(q.z0, q.z1, w); p.y = (q.j == 'dunk' ? 1 : .72) * Math.sin(PI * jep((u - .12) / .88, 0, 1)); p.vx = p.vz = 0;
    if (!q.sudah && u > (q.j == 'dunk' ? .58 : .5)) { q.sudah = true; if (b.p == p && G.st == 'main') { const h = lawanDari(p).find(o => o.y > .25 && jarak(o, p) < 1.15); if (h && Math.random() < (q.j == 'dunk' ? .4 : .55)) blok(h, b); else if (q.j == 'dunk') skor(p.tim, 2, p, 'dunk'); else { const j = jaga(p), masuk = Math.random() < .93 - j * .4, s = arahTim(p), a = acak(0, 6.3), r = masuk ? 0 : .24; Object.assign(b, lokal(p, .14, p.y + 2, .2)); lempar(s * HX + Math.cos(a) * r, HY, Math.sin(a) * r, .56); b.tembak = { tim: p.tim, p, masuk, n: 2, j: 'layup' }; p.jeda = .4 } } } if (u >= 1) { p.aksi = null; p.y = 0; p.jeda = Math.max(p.jeda, .2) } return }
  if (p.isi != null) { if (b.p != p || G.st != 'main') p.isi = null; else { const l = p.isi; p.isi += dt * 1.15; if (l < .2 && p.isi >= .2) { p.y = .01; p.vy = 3.7 } p.arah = Math.atan2(arahTim(p) * HX - p.x, -p.z); if (p.lepasDi != null && p.isi >= p.lepasDi || p.isi >= 1) { p.isi = Math.min(p.isi, 1); lepasTembak(p) } } }
  if (p.y > 0) { p.y += p.vy * dt; p.vy -= GRAV * dt; if (p.y <= 0) { p.y = 0; bunyi(() => Bunyi.desis('lowpass', 420, .6, .1, .08)) } }
  if (p.gocek) { if (b.p != p || G.st != 'main') p.gocek = null; else langkahTrik(p, dt) }
  else { const diam = p.jatuh > 0 || p.kecoh > 0 || p.isi != null, cepat = (p.dorong > 0 ? 7.1 : p.mau.lari && p.tenaga > .04 ? 6.6 : 4.7) * data(p).laju * (b.p == p ? .92 : 1), h = 1 - Math.exp(-dt * (p.y > 0 ? 1.2 : diam ? 3.5 : 11)), tx = diam || p.y > 0 ? p.y > 0 ? p.vx : 0 : p.mau.x * cepat, tz = diam || p.y > 0 ? p.y > 0 ? p.vz : 0 : p.mau.z * cepat; p.vx += (tx - p.vx) * h; p.vz += (tz - p.vz) * h; p.tenaga = jep(p.tenaga + (p.mau.lari ? -.12 : .16) * dt, 0, 1); const v = Math.hypot(p.vx, p.vz); if (!diam && !(p.ayun > .5) && (v > .5 || p.hadap !== undefined)) { const t = p.hadap ?? Math.atan2(p.vx, p.vz), d = (t - p.arah + PI * 3) % (2 * PI) - PI; p.arah += d * (1 - Math.exp(-dt * 13)) } }
  p.x = jep(p.x + p.vx * dt, -PJ - .2, PJ + .2); p.z = jep(p.z + p.vz * dt, -LB - .2, LB + .2);
}
/* tempat siap setelah bola masuk: tim t membawa bola dari bawah ringnya sendiri */
const tempatSiap = (p, t) => { const s = t ? -1 : 1; return p.tim == t ? [[-PJ + 1, 0], [-6, -4], [-6, 4]][p.i].map((v, i) => i ? v : v * s) : [[-1, 0], [3.5, -3.4], [3.5, 3.4]][p.i].map((v, i) => i ? v : v * s) };
function langkah(dt) {
  const b = G.b; G.riuh = Math.max(.06, G.riuh - dt * .24); if (G.st == 'usai') { for (const p of G.p) { p.mau.x = p.mau.z = 0; p.hadap = undefined; gerakPemain(p, dt) } return langkahBola(dt) }
  if (G.st == 'main') { G.waktu += dt; if (b.p) G.serang -= dt } else G.tunggu -= dt; if (!demo && G.st == 'main') pilihAktif(dt);
  for (const p of G.p) {
    p.mau.x = p.mau.z = 0; p.mau.lari = false; p.hadap = undefined; if (p.jatuh > 0) continue;
    if (G.st == 'main') { if (!demo && p == G.aktif) manusia(p, dt); else if (b.p == p) otakBola(p, dt); else otakLain(p, dt) }
    else if (G.st == 'skor') { if (G.tunggu < (p.senang ? 1.1 : 1.5)) { const [x, z] = tempatSiap(p, 1 - G.golTim); ke(p, x, z, true, .3) } }
    else if (G.st == 'mati') { const L = G.ganti; L.p ??= tim(L.t).sort((a, c) => jarak(a, L) - jarak(c, L))[0]; if (p == L.p) ke(p, L.x, L.z, true, .1); else if (p.tim != L.t && jarak(p, L) < 2) ke(p, p.x + (p.x - L.x) * 2, p.z - Math.sign(L.z) * 2); }
  }
  if (G.st == 'mulai') { for (const p of G.p) { p.vx = p.vz = 0; if (b.p == p) p.fd += dt * 7.5 } } else for (const p of G.p) gerakPemain(p, dt);
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const p = G.p[i], q = G.p[j], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || .01, m = .66; if (d < m && !p.aksi && !q.aksi && p.jatuh <= 0 && q.jatuh <= 0) { const k = (m - d) / 2 / d; p.x -= dx * k; p.z -= dz * k; q.x += dx * k; q.z += dz * k } }
  langkahBola(dt); if (G.st == 'main') for (const p of [...G.p].sort((a, c) => jarak(a, b) - jarak(c, b))) rebutBola(p);
  const w = G.st == 'skor' ? tim(1 - G.golTim)[0] : G.st == 'mati' ? G.ganti.p : null; if (w && G.tunggu < .45 && !b.p) { const t = lokal(w, .3, 1, .3), k = 1 - Math.exp(-dt * 12); b.vx = b.vy = b.vz = 0; b.x = campur(b.x, t.x, k); b.y = campur(b.y, t.y, k); b.z = campur(b.z, t.z, k) }
  if (G.st == 'main' && G.serang <= 0 && b.p && b.p.isi == null && !b.p.aksi) mati(1 - b.p.tim, b.p.x, b.p.z, 'Waktu serang habis');
  if (G.tunggu <= 0 && G.st != 'main') { if (G.st == 'mulai') { G.st = 'main'; bunyi(() => Bunyi.peluit()) } else { const usai = G.st == 'skor' && G.emas; for (const p of G.p) p.senang = p.sedih = false; if (usai) return akhiri(); G.st = 'main'; w.jeda = 0; ambil(w); if (w.tim || demo) w.pikir = .3; G.rekam.length = 0 } }
  if (G.st == 'main' && !G.emas && G.waktu >= BABAK * G.babak && !b.tembak && !(b.p?.aksi) && b.p?.isi == null) { if (G.babak == 1) { G.babak = 2; bunyi(() => Bunyi.peluit(2)); kabar('Babak kedua', 1.6, true); mulaiBola(1); G.tunggu = 1.8 } else if (G.skor[0] == G.skor[1]) { G.emas = true; bunyi(() => Bunyi.peluit(2)); kabar('Poin emas: masuk pertama menang', 2.4, true); mulaiBola(0); G.tunggu = 2.2 } else akhiri() }
}
function akhiri() {
  G.st = 'usai'; const m = G.skor[0] > G.skor[1], S = G.stat; for (const p of G.p) { p.senang = p.tim == (m ? 0 : 1); p.sedih = !p.senang; p.isi = null; p.gocek = null } if (G.b.p) { G.b.p = null; G.b.umur = 0 } G.riuh = 1; if (uji) return; if (demo) return void setTimeout(() => { if (demo) mulaiDemo() }, 1500);
  bunyi(() => { Bunyi.peluit(3); if (m) { Bunyi.sorak(1); Bunyi.tifa('D.dD.dDdD.dDDdDd', 2) } else Bunyi.keluh() }); const juara = m && nomor == 2; if (m && nomor + 1 > maju) { maju = nomor + 1; try { localStorage.setItem(KUNCI, maju) } catch { } }
  $('uJudul').textContent = juara ? 'Juara Baku Tanding!' : m ? 'Galala menang' : tamu.n + ' menang'; $('uSkor').textContent = `Galala ${G.skor[0]} - ${G.skor[1]} ${tamu.n}`; $('uIsi').textContent = `Tiga angka ${S.tiga[0]} lawan ${S.tiga[1]}. Dunk ${S.dunk[0]} lawan ${S.dunk[1]}. Blok ${S.blok[0]} lawan ${S.blok[1]}. Rebutan ${S.curi[0]} lawan ${S.curi[1]}.`;
  $('bBerikut').hidden = !m || nomor == 2; $('bLagi').className = !m || nomor == 2 ? 'utama' : ''; setTimeout(() => { if (G.st == 'usai' && !demo) { $('usai').hidden = false; ($('bBerikut').hidden ? $('bLagi') : $('bBerikut')).focus() } }, 1900);
}

/* ---------- gambar ---------- */
let jam = 0; const V = new T.Vector3();
function potret(p) {
  const b = G.b, punya = b.p == p, v = Math.hypot(p.vx, p.vz), usai = G.st == 'skor' && G.tunggu > .9 || G.st == 'usai', q = { laju: v, jatuh: p.jatuh, kecoh: p.kecoh > 0 ? p.kecohSisi : 0, senang: p.senang && usai && !p.aksi && v < 3.5, sedih: p.sedih && usai }, h = p.tangan > 0 ? 'n' : 'k', o = h == 'n' ? 'k' : 'n', sg = p.tangan;
  if (p.gocek) q.gocek = { j: { silang: 'croqueta', belakang: 'croqueta', putar: 'putar', mundur: 'tarik' }[p.gocek.j], s: p.gocek.s, u: jep(p.gocek.t / p.gocek.L, 0, 1) };
  if (p.aksi) { const u = p.aksi.t / p.aksi.L, D = p.aksi.j == 'dunk', turun = p.aksi.sudah; q.laju = 0; q.sigap = true; q.pose = { pahak: -1.25, lututk: 1.55, pahan: D ? -.5 : .28, lututn: D ? 1.5 : .5, bahun: u < .22 ? -.9 : turun && D ? -1.75 : -2.95, sikun: u < .22 ? -1.3 : -.12, bukan: -.08, bahuk: u < .22 ? -.9 : -.5, sikuk: -.9, bukak: -.7, miring: D && turun ? .35 : .05, kepala: -.35, condong: 0 } }
  else if (p.isi != null) { const u = p.isi, r = p.y > 0; q.sigap = true; q.laju = 0; q.pose = { bahuk: -2.35, bahun: -2.5, sikuk: -1.15, sikun: -1.05, bukak: .18, bukan: -.12, miring: -.04, kepala: -.28, ...(r ? { pahak: -.12, pahan: .06, lututk: .35, lututn: .5 } : u < .22 ? { pahak: -.62, pahan: -.62, lututk: 1.1, lututn: 1.1, y: .76 } : {}) } }
  else if (p.ayun > .25) { q.laju = 0; q.sigap = true; q.pose = { bahun: -2.75, sikun: -.08, bahuk: -2.3, sikuk: -.7, bukak: -.1, bukan: -.06, kepala: -.3, miring: 0 } }
  else if (p.y > 0) { q.laju = 0; q.sigap = true; q.pose = { bahuk: -2.9, bahun: -2.9, sikuk: -.1, sikun: -.1, bukak: -.16, bukan: .16, kepala: -.35, lututk: .5, lututn: .6, pahak: -.15, pahan: .1 } }
  else if (p.curi > 0) { q.sigap = true; q.pose = { bahun: -1.35, sikun: -.05, miring: .5, bukan: 0 } }
  else if (p.oper > 0) { q.sigap = true; q.pose = { bahuk: -1.5, bahun: -1.5, sikuk: -.08, sikun: -.08, bukak: .1, bukan: -.1, miring: .22 } }
  else if (punya) { const n = Math.abs(Math.cos(p.fd)); q.pose = { ['bahu' + h]: -.42 - .22 * n, ['siku' + h]: -.55 - .75 * n, ['buka' + h]: sg * .2, ['bahu' + o]: -.55, ['siku' + o]: -1.05, ['buka' + o]: -sg * .5, y: .82, miring: .2 + jep(v / 6, 0, 1) * .16, kepala: -.18, ...(v < .6 ? { pahak: -.45, lututk: .8, pahan: -.3, lututn: .62, zk: -.12, zn: .12 } : {}) } }
  else if (G.st == 'main' && b.p && b.p.tim != p.tim && jarak(p, b.p) < 3.4) { q.pose = { bukak: -1.05, bukan: 1.05, bahuk: -.7, bahun: -.7, sikuk: -.45, sikun: -.45, y: .78, miring: .24, ...(v < 1 ? { pahak: -.6, pahan: -.6, lututk: 1.02, lututn: 1.02, zk: -.24, zn: .24 } : {}) } }
  return { x: p.x, y: p.y, z: p.z, a: p.arah, r: putar(p), q };
}
function rekam(dt) { if (demo || uji || G.st != 'main' && !(G.st == 'skor' && G.tunggu > 1.3)) return; const b = G.b; G.rekam.push({ dt, b: [b.x, b.y, b.z], p: G.p.map(potret) }); let t = 0; for (let i = G.rekam.length - 1; i >= 0; i--) if ((t += G.rekam[i].dt) > 1.75) { G.rekam.splice(0, i); break } }
function mulaiUlang() { G.mauUlang = false; if (G.rekam.length < 20) return; G.ulangT = G.waktu; G.ulang = { i: 0, u: 0, s: G.golTim ? -1 : 1 }; gambar.s = null; $('ulang').hidden = false }
function akhirUlang() { G.ulang = null; gambar.s = null; $('ulang').hidden = true; G.rekam.length = 0 }
function gambar(dt) {
  jam += dt; WAKTU.value = jam; let b = G.b, foto = null, dg = dt; const U = G.ulang;
  if (U) { let sisa = dt * (U.i > G.rekam.length * .3 ? .36 : .7); dg = sisa; while (sisa > 0 && U.i < G.rekam.length - 1) { const f = G.rekam[U.i].dt - U.u; if (sisa < f) { U.u += sisa; break } sisa -= f; U.u = 0; U.i++ } const A = G.rekam[U.i], B = G.rekam[Math.min(U.i + 1, G.rekam.length - 1)], k = jep(U.u / A.dt, 0, 1), c = (m, n) => campur(m, n, k); foto = A.p.map((p, i) => { const n = B.p[i]; return { x: c(p.x, n.x), y: c(p.y, n.y), z: c(p.z, n.z), a: p.a + ((n.a - p.a + PI * 3) % (2 * PI) - PI) * k, r: c(p.r, n.r || p.r), q: p.q } }); b = { x: c(A.b[0], B.b[0]), y: c(A.b[1], B.b[1]), z: c(A.b[2], B.b[2]), vx: (B.b[0] - A.b[0]) / A.dt * .4, vz: (B.b[2] - A.b[2]) / A.dt * .4 }; if (U.i >= G.rekam.length - 1) akhirUlang() }
  const sorot = !demo && !U && G.st == 'skor' && G.jenis == 'tiga' && !G.golTim && G.tunggu < 2.35 && G.tunggu > .7; document.body.classList.toggle('potret', sorot);
  G.p.forEach((p, i) => { const f = foto?.[i] || potret(p); p.o.g.position.set(f.x, f.y, f.z); p.o.g.rotation.y = f.a + f.r; f.q.mulus = !!U; p.o.g.visible = !U || p == G.pencetak || Math.hypot(f.x - kam.position.x, f.z - kam.position.z) > 5.2; if (!sorot || p != G.pencetak) p.o.gerak(dg, f.q) });
  bolaM.position.set(b.x, b.y, b.z); const v = Math.hypot(b.vx, b.vz); if (v > .1) bolaM.rotateOnWorldAxis(V.set(b.vz / v, 0, -b.vx / v), (G.b.tembak ? -9 : v / RB * .5) * dt); ekor(b, !U && G.b.tembak ? G.b.tembak.pas ? 2 : 1 : 0, dt);
  const a = G.aktif, lihat = !demo && G.st != 'usai' && !U; cincin.visible = segitiga.visible = lihat; if (lihat) { cincin.position.set(a.x, .03, a.z); segitiga.position.set(a.x, a.y + 2.2 + Math.sin(jam * 5) * .05, a.z); segitiga.rotation.y = jam * 2 }
  for (const j of jaring) if (j.u > 0) { j.u = Math.max(0, j.u - dt * 1.5); const P = j.g.attributes.position, w = Math.sin(j.u * PI * 4) * j.u; for (let i = 0; i < P.count; i++) { const y = -j.asal[i * 3 + 1] / .425, k = 1 + y * w * .55; P.setXYZ(i, j.asal[i * 3] * k + w * y * .06, j.asal[i * 3 + 1] * (1 - w * .35), j.asal[i * 3 + 2] * k) } P.needsUpdate = true }
  gerakPenonton(jam, G.riuh); if (Bunyi.massa) Bunyi.massa.gain.setTargetAtTime(demo ? .012 : .035 + G.riuh * .11, Bunyi.ac.currentTime, .2);
  // kamera samping dari tepi lapangan; tayangan ulang dari bawah ring
  const asp = kam.aspect, tegak = asp < .9; let tx, tz, ty, fv, lx, lz, ly; if (demo) { const u = jam * .08; tx = Math.sin(u) * 7 - (tegak ? 0 : 3); tz = 15.5; ty = 3.6; lx = tx * .6; ly = tegak ? 1 : 3; lz = -5; fv = tegak ? 60 : 44 } else { const m = tegak ? 10.5 : 9.2 - Math.max(0, asp - 1.6) * 2.4; tx = jep(b.x + jep(b.vx * .22, -1.6, 1.6), -m, m); lx = tx; tz = 15 + b.z * .3; ty = 4; ly = tegak ? 1.8 : 1.95; lz = b.z * .3 - 1; fv = tegak ? 48 : 30.5 }
  if (U) { tx = U.s * (HX - 4.4); tz = 4.6; ty = 1.25; lx = campur(b.x, U.s * HX, .55); ly = Math.max(1.5, b.y * .75 + .4); lz = b.z * .6; fv = tegak ? 66 : 50 } const h = 1 - Math.exp(-dt * (U ? 6 : 4.4)); if (!gambar.s || dt == 0) gambar.s = { tx, tz, ty, lx, ly, lz, fv }; const s = gambar.s, tj = { tx, tz, ty, lx, ly, lz, fv }; for (const i in s) s[i] += (tj[i] - s[i]) * h;
  kam.position.set(s.tx, s.ty, s.tz); kam.lookAt(s.lx, s.ly, s.lz); if (Math.abs(kam.fov - s.fv) > .01) { kam.fov = s.fv; kam.updateProjectionMatrix() }
  if (!demo) { hud(); balon(dt) } led(); const p = demo ? 'menu' : sorot ? 'sorot' : ''; if (p) potretan(p, dt); else { potretan.t = 0; ren.render(adegan, kam) }
}
const panggungPotret = (() => {
  const { A, K, R, latar, serbuk } = dasarPotret(), [k, x] = kanvas(512, 200), g = x.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, '#3f7d55'); g.addColorStop(1, '#5fa46c'); x.fillStyle = g; x.fillRect(0, 0, 512, 200); x.fillStyle = '#f6f2de'; x.fillRect(0, 34, 512, 9); x.strokeStyle = '#f2c93a'; x.lineWidth = 9; x.beginPath(); x.ellipse(256, 210, 210, 120, 0, 0, 7); x.stroke(); for (let i = 0; i < 240; i++) { x.globalAlpha = .12; x.fillStyle = i % 2 ? '#e6f7d0' : '#1f4a35'; x.fillRect(tetap(0, 512), tetap(0, 200), tetap(10, 60), 2) }
  const t = new T.Mesh(new T.PlaneGeometry(9, 3.6), new T.MeshBasicMaterial({ map: petaK(k, 8) })); t.rotation.x = -PI / 2; t.position.z = -.1; A.add(t);
  const D = [[KITA, 1, 7, 0, .97], [LAWAN[0], 3, 10, -.76, .93], [LAWAN[1], 2, 23, .76, 1.03]], anak = D.map(([d, rambut, nomor, px, tinggi], i) => { const o = new Orang({ baju: d.baju, bawah: d.bawah, celana: d.c, aksen: d.a, singlet: true, rambut, nomor, kulit: KULIT[i], sepatu: SEPATU[i * 2], tinggi }); o.g.position.set(px, 0, i ? -.32 : 0); o.g.rotation.y = -px * .4; A.add(o.g); const b = new T.Mesh(new T.CircleGeometry(.4, 24), new T.MeshBasicMaterial({ color: '#17382a', transparent: true, opacity: .5, depthWrite: false })); b.rotation.x = -PI / 2; b.scale.y = .5; b.position.set(px + .12, .006, i ? -.32 : 0); A.add(b); o.bayang = b; return o }), si = new T.Mesh(bolaM.geometry, bolaM.material); si.add(bolaM.children[0].clone()); A.add(si); return { A, K, R, latar, serbuk, anak, si };
})();
function potretan(jenis, dt) {
  const { A, K, R, latar, serbuk, anak, si } = panggungPotret, asp = kam.aspect, tegak = asp < .9, menu = jenis == 'menu', t = potretan.t = (potretan.t || 0) + dt, p = G.pencetak, simpan = [kam.position.clone(), kam.quaternion.clone(), kam.fov, cincin.visible, segitiga.visible], x = menu ? -2.5 + Math.sin(jam * .07) * 5 : jep(p.x, -8, 9);
  cincin.visible = segitiga.visible = false; if (!menu) G.p.forEach(q => q.o.g.visible = false); kam.position.set(x, 1.6, -2); kam.lookAt(x, 2.5, DZ); kam.fov = tegak ? 54 : 40; kam.updateProjectionMatrix(); ren.setRenderTarget(R); ren.render(adegan, kam); ren.setRenderTarget(null); G.p.forEach(q => q.o.g.visible = true); kam.position.copy(simpan[0]); kam.quaternion.copy(simpan[1]); kam.fov = simpan[2]; kam.updateProjectionMatrix(); [cincin.visible, segitiga.visible] = simpan.slice(3);
  latar.material.uniforms.a.value = asp; for (const s of serbuk) { const u = s.userData; s.position.set(u.x + Math.sin(jam * .5 + u.f) * .2, .1 + (u.y + jam * .09) % 2.3, u.z) } for (const o of anak) { o.g.visible = menu; o.bayang.visible = menu || o == anak[0] } si.visible = menu; K.aspect = asp;
  if (menu) { const n = Math.sin(jam * 1.7) * .02; anak[0].gerak(dt, { pose: { bahun: -2.5, sikun: -.5, bukan: .12, bahuk: .28, bukak: -.75, sikuk: -1.75, zk: -.12, zn: .1, kepala: -.22, miring: n } }); anak[1].gerak(dt, { pose: { bahuk: -.55, sikuk: -2, bukak: .45, bahun: -.55, sikun: -2, bukan: -.45, zk: -.13, zn: .13, miring: -.04 + n } }); anak[2].gerak(dt, { kepal: Math.sin(jam * .45) > .55, pose: Math.sin(jam * .45) > .55 ? null : { bahuk: .28, bukak: -.72, sikuk: -1.8, bahun: .28, bukan: .72, sikun: -1.8, miring: n } });
    si.position.set(.23, 1.98, .37); si.rotation.set(.3, jam * 9, 0); K.fov = tegak ? 40 : 30; const pendek = !tegak && innerHeight < 480, d = tegak ? 5.1 : pendek ? 5.5 : 4.7, g = tegak ? 0 : d * Math.tan(K.fov * PI / 360) * asp * (pendek ? .6 : .43); K.position.set(-g, 1.15, d); K.lookAt(-g, tegak ? .4 : 1.08, 0) }
  else { p.o.g.position.set(0, 0, 0); p.o.g.rotation.y = .16; p.o.gerak(dt, { kepal: true }); A.add(p.o.g); const d = campur(3.7, 3.1, jep(t / 1.7, 0, 1)); K.fov = tegak ? 44 : 32; K.position.set(-.25, 1.05, d); K.lookAt(0, tegak ? .85 : 1, 0) }
  K.updateProjectionMatrix(); KUAT.value = 0; ren.render(A, K); KUAT.value = 1; if (!menu) adegan.add(p.o.g);
}
let balonT = 0, balonM = null; function balon(dt) { const e = $('balon'); if ((balonT -= dt) < 0) { balonT = .3; const p = G.aktif; balonM = null; if (G.st == 'main' && G.b.p == p && !p.gocek && !p.aksi && p.isi == null) { const a = kontrol.arah(), m = kawanTerbaik(p, a.x || Math.sin(p.arah) * .4, a.y || Math.cos(p.arah) * .4)?.m; if (m && lawanDari(m).every(q => jarak(q, m) > 1.9)) balonM = m } } if (balonM && G.b.p != G.aktif) balonM = null; e.hidden = !balonM; if (balonM) { V.set(balonM.x, 2.1, balonM.z).project(kam); e.style.transform = `translate(${jep((V.x * .5 + .5) * innerWidth, 50, innerWidth - 50)}px,${Math.max(70, (.5 - V.y * .5) * innerHeight)}px)` } }
const jamTeks = () => { if (G.emas) return 'Emas'; const s = Math.max(0, Math.ceil(BABAK * G.babak - G.waktu)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0') };
let ledLama = ''; function led() { const s = [G.skor[0], G.skor[1], KITA.n, tamu.n, jamTeks()], k = s.join('|'); if (k != ledLama) { ledLama = k; papanLed(...s) } }
let hudLama = ''; function hud() {
  const kita = (G.b.p?.tim ?? G.b.tuju?.tim) == 0, sr = Math.ceil(G.serang), s = [G.skor, jamTeks(), kita, G.babak, G.b.p && sr < 6 ? sr : ''].join(); if (s != hudLama) { hudLama = s; $('sA').textContent = G.skor[0]; $('sB').textContent = G.skor[1]; $('skor').setAttribute('aria-label', G.skor.join(' - ')); $('jam').textContent = jamTeks() + (G.b.p && sr < 6 && G.st == 'main' ? ` (serang ${sr})` : ''); $('tTembak').textContent = kita ? 'Tembak' : 'Lompat'; $('tOper').textContent = kita ? 'Oper' : 'Ganti'; $('tGocek').textContent = kita ? 'Trik' : 'Rebut' }
  const p = G.aktif, d = $('daya'); d.hidden = !(G.b.p == p && p.isi != null); if (!d.hidden) { V.set(p.x, p.y + 2.6, p.z).project(kam); d.style.transform = `translate(${(V.x * .5 + .5) * innerWidth}px,${(.5 - V.y * .5) * innerHeight}px)`; d.firstElementChild.style.width = p.isi * 100 + '%' }
}

/* ---------- layar ---------- */
function mulaiDemo() { demo = true; tamu = LAWAN[Math.min(maju, 2)]; buatTim(); G.st = 'main' }
function mulai(n) { Bunyi.buka(); nomor = n; tamu = LAWAN[n]; demo = false; jeda = false; kontrol.bersih(); buatTim(); gambar.s = null; hudLama = ''; for (const i of ['menu', 'usai', 'jeda', 'cara']) $(i).hidden = true; $('hud').hidden = false; $('ulang').hidden = true; $('nB').textContent = tamu.n; $('sA').style.background = KITA.w; $('sB').style.background = tamu.w; G.tunggu = 1.8; kabar(`Galala lawan ${tamu.n}`, 1.5, true); Bunyi.tifa('D.dDd', 1); if (matchMedia('(pointer:coarse)').matches && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().then(() => screen.orientation?.lock?.('landscape')).catch(() => { }) }
function keMenu() { jeda = false; for (const i of ['usai', 'jeda', 'cara']) $(i).hidden = true; $('hud').hidden = true; $('menu').hidden = false; clearTimeout(kabar.t); $('kabar').className = ''; $('ulang').hidden = true; daftar(); gambar.s = null; mulaiDemo() }
function daftar() { $('lawan').replaceChildren(...LAWAN.map((l, i) => { const b = document.createElement('button'), a = document.createElement('span'), n = document.createElement('b'), k = document.createElement('small'), c = document.createElement('span'); n.textContent = 'Lawan ' + l.n; k.textContent = l.ket; a.append(n, k); c.textContent = i < maju ? 'Menang' : i == maju ? 'Main' : 'Terkunci'; b.append(a, c); b.disabled = i > maju; b.className = i == Math.min(maju, 2) && maju < 3 ? 'berikut' : ''; b.onclick = () => mulai(i); return b })) }
function setJeda(v) { if (demo || G.st == 'usai') return; jeda = v; $('jeda').hidden = !v; if (v) $('bLanjut').focus(); else kontrol.bersih() }
$('bJeda').onclick = () => setJeda(true); $('bLanjut').onclick = () => setJeda(false); $('bUlang').onclick = $('bLagi').onclick = () => mulai(nomor); $('bBerikut').onclick = () => mulai(nomor + 1); for (const b of document.querySelectorAll('.kemenu')) b.onclick = keMenu;
$('bCara').onclick = () => { $('cara').hidden = false; $('bTutup').focus() }; $('bTutup').onclick = () => $('cara').hidden = true; $('bSuara').onclick = () => { Bunyi.setBisu(!Bunyi.bisu); $('bSuara').textContent = 'Suara: ' + (Bunyi.bisu ? 'mati' : 'hidup') }; $('ulang').onclick = akhirUlang;
addEventListener('keydown', e => { if (e.code == 'Escape' || e.code == 'KeyP') setJeda(!jeda) }); addEventListener('blur', () => { if (!uji) setJeda(true) }); document.addEventListener('visibilitychange', () => { if (document.hidden) { setJeda(true); Bunyi.ac?.suspend() } else Bunyi.ac?.resume() });
let lalu = 0; function bingkaiWaktu(t) { requestAnimationFrame(bingkaiWaktu); const ms = t - lalu, dt = jep(ms / 1000, 0, .05); lalu = t; if (uji) return; pantau(ms); if (!jeda && G.ulang) { if (kontrol.ambil('tembak') || kontrol.ambil('oper')) akhirUlang() } else if (!jeda) { if (G.mauUlang && G.st == 'skor' && G.tunggu < 1.15) mulaiUlang(); else { langkah(dt); rekam(dt) } } gambar(jeda ? .0001 : dt) }

/* ---------- uji mandiri (#uji) ---------- */
function jalankanUji() {
  uji = true; demo = true; const h = [], cek = (n, v, i) => h.push((v ? 'LULUS ' : 'GAGAL ') + n + ' ' + JSON.stringify(i ?? '')), D = 1 / 30;
  for (const l of LAWAN) { const s = [0, 0], S = { tembak: 0, tiga: 0, dunk: 0, blok: 0, curi: 0 }; let menang = 0, rusak = 0, lama = 0; const N = 6; for (let m = 0; m < N; m++) { tamu = l; buatTim(); let k = 0; while (G.st != 'usai' && k++ < 30 * 500) { langkah(D); const b = G.b; if (![b.x, b.y, b.z].every(Number.isFinite) || G.p.some(p => !Number.isFinite(p.x + p.z + p.arah + p.y) || p.y > 2 || Math.abs(p.x) > PJ + 1)) { rusak++; break } } lama += G.st != 'usai'; s[0] += G.skor[0]; s[1] += G.skor[1]; menang += G.skor[0] > G.skor[1]; for (const i in S) S[i] += G.stat[i][0] + G.stat[i][1] } const r = (s[0] + s[1]) / N; cek(`lawan ${l.n}: selesai dan tidak rusak`, !rusak && !lama, { rusak, lama }); cek(`lawan ${l.n}: skor wajar`, r > 16 && r < 110, { s, menang, ...S }) }
  tamu = LAWAN[1]; const siap = (x, z) => { buatTim(); G.st = 'main'; G.p.forEach(q => { q.x = -12; q.z = q.i * 2 - 2 }); const p = tim(0)[0]; Object.assign(p, { x, z, arah: PI / 2 }); ambil(p); langkahBola(D); return p }, terbang = () => { let k = 0; while (G.st == 'main' && G.b.tembak && k++ < 90) langkahBola(D) }, coba = (x, isi) => { let n = 0; for (let i = 0; i < 80; i++) { const p = siap(x, 0); p.isi = isi; lepasTembak(p); terbang(); n += G.skor[0] > 0 } return n };
  const a = coba(7, PAS), b = coba(7, .25), c = coba(5.2, PAS), e = coba(-4, PAS); cek('lepas di hijau jauh lebih sering masuk', a > 60 && b < a * .65 && c > 48 && e < 12, { a, b, c, e });
  siap(5.2, 0); cek('nilai tiga di luar garis', nilaiDari(5.2, 0, 0) == 3 && nilaiDari(7, 0, 0) == 2 && nilaiDari(12, 6.3, 0) == 3 && nilaiDari(-7, 0, 1) == 2);
  let dunk = 0, lay = 0; for (let i = 0; i < 30; i++) { let p = siap(8.6, 0); p.vx = 6; mulaiTembak(p); dunk += p.aksi?.j == 'dunk'; for (let k = 0; k < 40 && G.st == 'main'; k++) { gerakPemain(p, D); langkahBola(D) } dunk += G.stat.dunk[0]; p = siap(9.6, 1); mulaiTembak(p); lay += p.aksi?.j == 'layup' } cek('dunk sambil lari, layup saat diam', dunk == 60 && lay == 30, { dunk, lay });
  const lolos = {}; for (const j in TRIK) { lolos[j] = 0; for (let i = 0; i < 40; i++) { const p = siap(0, 0), q = tim(1)[0]; Object.assign(q, { x: 1.3, z: 0, arah: -PI / 2 }); trik(p, j); for (let k = 0; k < 20; k++) { gerakPemain(p, D); gerakPemain(q, D); langkahBola(D) } lolos[j] += G.b.p == p && !p.gocek } } cek('trik selesai dengan bola di tangan', Object.values(lolos).every(n => n == 40), lolos);
  let bl = 0; for (let i = 0; i < 60; i++) { const p = siap(6, 0), q = tim(1)[0]; Object.assign(q, { x: 6.6, z: 0, y: .6, vy: 1 }); p.isi = PAS; lepasTembak(p); for (let k = 0; k < 10; k++) { langkahBola(D); rebutBola(q) } bl += G.stat.blok[1] } cek('lompatan tepat waktu memblok', bl > 13, bl);
  let op = 0; for (let i = 0; i < 40; i++) { const p = siap(0, 0), m = tim(0)[1]; Object.assign(m, { x: 5, z: 3 }); oper(p, m); for (let k = 0; k < 40 && !G.b.p; k++) { langkahBola(D); rebutBola(m) } op += G.b.p == m } cek('operan bebas sampai', op == 40, op);
  document.title = h.every(x => x[0] == 'L') ? 'UJI LULUS' : 'UJI GAGAL'; window.HASIL = h; console.log(h.join('\n')); uji = false; keMenu();
}
keMenu(); if (location.hash == '#uji') jalankanUji(); requestAnimationFrame(bingkaiWaktu);
