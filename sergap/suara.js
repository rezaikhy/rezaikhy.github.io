/* Efek suara: disintesis sekali saat mulai (tanpa berkas rekaman), tiap bunyi beberapa variasi supaya tidak terdengar berulang. */
'use strict';
const SR0 = 44100;
const rnd = (a, b) => a + Math.random() * (b - a), kosong = s => new Float32Array(Math.ceil(s * SR0));
/* saringan derau dua kutub; potongan frekuensi boleh berubah tiap sampel */
function saring() { let a = 0, b = 0; return (x, f) => { const k = 1 - Math.exp(-6.2832 * f / SR0); a += k * (x - a); b += k * (a - b); return b * Math.sqrt(9000 / (f + 60)) } }
function rapikan(d, puncak = .95) { let hp = 0, m = 0; const n = d.length, ekor = Math.min(n, 900); for (let i = 0; i < n; i++) { hp += .005 * (d[i] - hp); d[i] -= hp; if (n - i < ekor) d[i] *= (n - i) / ekor; m = Math.max(m, Math.abs(d[i])) } for (let i = 0; i < n; i++) d[i] *= puncak / (m || 1); return d }
/* benturan logam/polimer: ragam getar tak selaras yang cepat padam, plus derau sentuhan */
function klik(d, t0, v, f, padam = .006) { const s = t0 * SR0 | 0, ragam = [1, 1.47, 2.09, 2.76, 3.61].map(r => [6.2832 * f * r * rnd(.96, 1.04) / SR0, rnd(0, 6.28), rnd(.5, 1) / r, padam * rnd(.6, 1.3) / Math.sqrt(r)]); for (let i = 0; i < SR0 * padam * 7 && s + i < d.length; i++) { const t = i / SR0; let y = (Math.random() * 2 - 1) * Math.exp(-t / .0016) * 1.3; for (const [w, p, a, k] of ragam) y += Math.sin(w * i + p) * a * Math.exp(-t / k); d[s + i] += y * v * .5 } }
/* gesekan: magasin, tali, kain */
function gesek(d, t0, lama, v, f) { const s = t0 * SR0 | 0, n = lama * SR0, a = saring(), b = saring(); let kasar = 1; for (let i = 0; i < n && s + i < d.length; i++) { if (i % 180 == 0) kasar = rnd(.45, 1); const x = Math.random() * 2 - 1; d[s + i] += (a(x, f) - b(x, f * .35) * .6) * Math.sin(Math.PI * i / n) * v * kasar } }
/* letusan: retak = gelombang kejut, T = lama tekanan moncong, awal/akhir = kecerahan, badan & dentum = lama padam */
function letusan({ lama = .5, retak, T, awal, akhir, badan, fd, dentum, vd, jenuh, mek = 0, fm = 1500, tm = .05 }) {
  const d = kosong(lama), a = saring(), b = saring(), g = rnd(.93, 1.07);
  for (let i = 0; i < d.length; i++) { const t = i / SR0, x = Math.random() * 2 - 1, tekan = t < T * 6 ? (1 - t / T) * Math.exp(-t / T) : 0;
    d[i] = tekan * 1.8 + x * retak * Math.exp(-t / .0014) + a(x, akhir + (awal - akhir) * g * Math.exp(-t / (badan * .45))) * Math.exp(-t / badan) * .8 + b(Math.random() * 2 - 1, fd * g) * vd * .3 * Math.exp(-t / dentum) * Math.min(1, t / .003) }
  /* pantulan dekat: tanah dan dinding, makin tumpul */
  const asli = d.slice(); for (const [w, v] of [[rnd(.007, .012), .3], [rnd(.019, .029), .2], [rnd(.041, .062), .15]]) { const n = w * SR0 | 0; let y = 0; for (let i = n; i < d.length; i++) { y += .22 * (asli[i - n] - y); d[i] += y * v } }
  for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * jenuh);
  if (mek) klik(d, tm * rnd(.9, 1.1), mek, fm, .007), klik(d, tm * 1.7, mek * .7, fm * .8, .006);
  return d }
function bantalan(nada, lama, v) { const d = kosong(lama); for (const f of nada) for (const s of [.996, 1, 1.005]) { const p = rnd(0, 6.28); for (let i = 0; i < d.length; i++) { const t = i / SR0, e = Math.min(1, t / .5) * Math.exp(-Math.max(0, t - .6) / .7), w = 6.2832 * f * s * i / SR0 + p; d[i] += (Math.sin(w) + .3 * Math.sin(2 * w) + .1 * Math.sin(3 * w)) * e * v / nada.length } } return d }
const pukul = (d, v, f = 90, padam = .12, t0 = 0) => { const a = saring(), s = t0 * SR0 | 0; for (let i = 0; i < padam * 6 * SR0 && s + i < d.length; i++) d[s + i] += a(Math.random() * 2 - 1, f) * v * .3 * Math.exp(-i / SR0 / padam) * Math.min(1, i / 60); return d };
const pakaiBunyi = (lama, f) => () => { const d = kosong(lama); f(d); return d };
/* [volume, jumlah variasi, pembuat, porsi gema] */
const RESEP = {
  SMG: [.4, 4, () => letusan({ lama: .28, retak: .35, T: .0016, awal: 3400, akhir: 500, badan: .028, fd: 210, dentum: .035, vd: .8, jenuh: 1.3, mek: .3, fm: 1700, tm: .032 }), .2],
  Serbu: [.72, 4, () => letusan({ retak: 1.5, T: .0011, awal: 11000, akhir: 420, badan: .062, fd: 130, dentum: .085, vd: 1.3, jenuh: 2.2, mek: .13, tm: .052 }), .5],
  Mesin: [.7, 4, () => letusan({ retak: 1.3, T: .0015, awal: 9000, akhir: 340, badan: .07, fd: 105, dentum: .1, vd: 1.7, jenuh: 2.5, mek: .16, fm: 1100, tm: .04 }), .5],
  Gentel: [.95, 3, () => { const d = letusan({ lama: .8, retak: .9, T: .0029, awal: 6500, akhir: 240, badan: .105, fd: 85, dentum: .17, vd: 2.1, jenuh: 2.6 }); gesek(d, .33, .09, .1, 2600); klik(d, .4, .2, 850, .011); gesek(d, .5, .08, .1, 2900); klik(d, .57, .24, 1050, .01); return d }, .7],
  Runduk: [1, 3, () => { const d = letusan({ lama: 1.25, retak: 2, T: .0021, awal: 12000, akhir: 260, badan: .12, fd: 75, dentum: .21, vd: 2, jenuh: 3 }); klik(d, .62, .13, 1500, .008); gesek(d, .66, .1, .07, 3200); klik(d, .78, .13, 1200, .009); gesek(d, .88, .1, .07, 3000); klik(d, 1, .17, 1000, .01); return d }, .95],
  Pistol: [.6, 4, () => letusan({ lama: .36, retak: 1.1, T: .0013, awal: 7600, akhir: 520, badan: .042, fd: 165, dentum: .055, vd: 1, jenuh: 1.9, mek: .18, fm: 1900, tm: .042 }), .42],
  Revolver: [.85, 3, () => letusan({ lama: .55, retak: 1.5, T: .002, awal: 8800, akhir: 330, badan: .08, fd: 100, dentum: .13, vd: 1.8, jenuh: 2.5 }), .65],
  Otomatis: [.52, 4, () => letusan({ lama: .3, retak: 1, T: .0011, awal: 7000, akhir: 560, badan: .034, fd: 185, dentum: .045, vd: .9, jenuh: 1.8, mek: .18, fm: 2000, tm: .034 }), .38],
  Perampok: [.62, 5, () => letusan({ retak: 1.2, T: .0018, awal: 7800, akhir: 330, badan: .074, fd: 110, dentum: .11, vd: 1.6, jenuh: 2.3, mek: .2, fm: 1150, tm: .06 }), .55],
  Bos: [.8, 4, () => letusan({ lama: .6, retak: 1.2, T: .0025, awal: 7000, akhir: 270, badan: .095, fd: 85, dentum: .15, vd: 2, jenuh: 2.7, mek: .2, fm: 900, tm: .055 }), .6],
  kejut: [1.1, 2, () => { const d = letusan({ lama: 2.6, retak: 2.4, T: .004, awal: 13000, akhir: 200, badan: .2, fd: 62, dentum: .4, vd: 2.6, jenuh: 3.4 }); for (let i = 0; i < d.length; i++) { const t = i / SR0; d[i] += Math.sin(i * .467) * .022 * Math.min(1, t / .15) * Math.exp(-t / .7) } return d }, 1],
  selongsong: [.1, 5, pakaiBunyi(.4, d => { let t = 0, v = 1; for (let i = 0; i < 4; i++) { klik(d, t, v, rnd(3100, 4300), .018); t += rnd(.05, .09) * v + .015; v *= .55 } }), .1],
  dinding: [.34, 5, pakaiBunyi(.22, d => { pukul(d, 1.6, rnd(900, 1700), .014); pukul(d, 1, 260, .03); gesek(d, .02, .16, .12, 4200) }), .25],
  zirah: [.36, 4, pakaiBunyi(.25, d => { klik(d, 0, .9, rnd(620, 900), .022); pukul(d, 1.6, 420, .02) }), .2],
  badan: [.42, 4, pakaiBunyi(.2, d => { pukul(d, 2.4, rnd(190, 280), .032); pukul(d, .8, 1400, .008); gesek(d, .01, .1, .1, 1500) }), .1],
  roboh: [.5, 3, pakaiBunyi(.75, d => { pukul(d, 1.4, 170, .05); gesek(d, .04, .3, .22, 1100); pukul(d, 2.4, 110, .075, .26); klik(d, .3, .22, 780, .01); klik(d, .4, .13, 1100, .009) }), .2],
  langkah: [.13, 6, pakaiBunyi(.2, d => { pukul(d, 1.8, rnd(210, 330), .018); gesek(d, .012, .08, .32, rnd(1500, 2600)); pukul(d, .8, 420, .012, .07) }), .06],
  isi: [.34, 2, pakaiBunyi(1.3, d => { klik(d, .02, .4, 1900); gesek(d, .06, .13, .3, 2400); gesek(d, .4, .16, .16, 1200); gesek(d, .72, .08, .3, 2600); klik(d, .8, .9, 720, .012); klik(d, 1.08, .6, 1300, .009); klik(d, 1.13, .95, 950, .011) }), .12],
  cabut: [.3, 3, pakaiBunyi(.45, d => { gesek(d, 0, .22, .5, 1500); klik(d, .2, .5, 1300, .008); klik(d, .3, .7, 1000, .009) }), .1],
  pintu: [.36, 3, pakaiBunyi(.6, d => { klik(d, .01, .8, 900, .01); gesek(d, .06, .4, .16, rnd(700, 1000)); pukul(d, 1.5, 200, .035, .42); klik(d, .44, .5, 600, .012) }), .25],
  dobrak: [.8, 3, pakaiBunyi(.8, d => { pukul(d, 3, 130, .06); pukul(d, 2, 700, .02); for (let i = 0; i < 7; i++) klik(d, rnd(.01, .22), rnd(.2, .6), rnd(400, 900), .008); pukul(d, 1.6, 170, .05, .24) }), .5],
  kaca: [.6, 4, pakaiBunyi(1, d => { pukul(d, 1.6, 5200, .012); for (let i = 0; i < 26; i++) { const t = rnd(0, 1) ** 2 * .7; klik(d, t, rnd(.15, .6) * (1 - t), rnd(2400, 5200), rnd(.008, .02)) } }), .35],
  kayu: [.36, 4, pakaiBunyi(.2, d => { pukul(d, 2, rnd(420, 640), .018); klik(d, .001, .6, rnd(480, 720), .007) }), .2],
  kain: [.2, 3, pakaiBunyi(.4, d => { gesek(d, 0, .3, .5, 1900); gesek(d, .12, .2, .3, 900) }), .06],
  sabet: [.4, 3, pakaiBunyi(.3, d => { gesek(d, 0, .13, .8, 2700); pukul(d, 2.2, 240, .03, .1) }), .1],
  borgol: [.34, 2, pakaiBunyi(.6, d => { for (let i = 0; i < 6; i++) klik(d, .02 + i * .028, .4, rnd(2300, 2700), .005); klik(d, .22, .9, 1700, .012); for (let i = 0; i < 5; i++) klik(d, .34 + i * .027, .4, rnd(2300, 2700), .005) }), .12],
  radio: [.13, 3, pakaiBunyi(.34, d => { klik(d, 0, .5, 1500, .004); const a = saring(), b = saring(); for (let i = 0; i < .28 * SR0; i++) { const x = Math.random() * 2 - 1, t = i / SR0; d[i] += Math.tanh((a(x, 2600) - b(x, 700)) * 2.5) * (t < .05 || t > .2 ? .6 : .12) } klik(d, .28, .5, 1200, .004) }), 0],
  ambil: [.32, 3, pakaiBunyi(.4, d => { gesek(d, 0, .2, .5, 1700); pukul(d, 1, 260, .025, .16); klik(d, .22, .4, 1100, .008) }), .08],
  menang: [.34, 1, () => { const d = bantalan([98, 146.8, 196, 246.9], 3.2, .5); pukul(d, 1.6, 75, .25); return pukul(d, 1.6, 75, .3, .45) }, .5],
  kalah: [.36, 1, () => { const d = bantalan([73.4, 110, 146.8, 174.6], 3.2, .5); return pukul(d, 2, 60, .4) }, .6] };
const buatBunyi = n => Array.from({ length: RESEP[n][1] }, () => rapikan(RESEP[n][2]()));

/* rangkaian: bunyi -> tumpul oleh jarak -> kiri/kanan -> (langsung + gema luar ruang) -> peredam puncak */
class Suara {
  constructor(ac) {
    this.ac = ac; this.data = {}; this.akhir = {}; this.aktif = 0;
    const k = ac.createDynamicsCompressor(); k.threshold.value = -11; k.knee.value = 8; k.ratio.value = 4; k.attack.value = .006; k.release.value = .16;
    const v = ac.createGain(); v.gain.value = 1.15; const w = ac.createWaveShaper(); w.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.2) / 1.02); k.connect(v).connect(w).connect(ac.destination); this.keluar = k;
    /* gema wajib memakai laju perangkat (44,1 atau 48 kHz) */ const sr = ac.sampleRate, ir = ac.createBuffer(2, 1.7 * sr, sr); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c), s = saring(); for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = s(Math.random() * 2 - 1, 350 + 4200 * Math.exp(-t / .22)) * Math.exp(-t / .3) * Math.min(1, t / .02) * .5 }
      for (const t0 of [.055, .11, .19, .31]) { const s2 = saring(), a = (t0 + rnd(0, .025)) * sr | 0; for (let i = 0; i < .03 * sr; i++) d[a + i] += s2(Math.random() * 2 - 1, 1500) * Math.exp(-i / sr / .008) * .9 * Math.exp(-t0 / .25) } }
    this.gema = ac.createConvolver(); this.gema.buffer = ir; const g = ac.createGain(); g.gain.value = .55; this.gema.connect(g).connect(k) }
  /* satu variasi per panggilan supaya layar tidak tersendat */
  tambah(n) { const d = rapikan(RESEP[n][2]()), b = this.ac.createBuffer(1, d.length, SR0); b.copyToChannel(d, 0); (this.data[n] ||= []).push(b) }
  /* dx, dz = jarak dari titik pandang kamera */
  main(n, dx = 0, dz = 0, tunda = 0) {
    const ac = this.ac, t = ac.currentTime + tunda, [vol, , , porsi] = RESEP[n], jauh = Math.hypot(dx, dz);
    if (t - (this.akhir[n] ?? -1) < .028 || this.aktif > 40 && vol < .5) return; this.akhir[n] = t;
    if (!this.data[n]) this.tambah(n); const b = this.data[n], s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner(), r = ac.createGain();
    s.buffer = b[Math.random() * b.length | 0]; s.playbackRate.value = n == 'menang' || n == 'kalah' ? 1 : rnd(.96, 1.04);
    f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = 700 + 17000 * Math.exp(-jauh / 16); g.gain.value = vol * rnd(.9, 1) / (1 + (jauh / 13) ** 1.5); p.pan.value = Math.max(-.8, Math.min(.8, dx / 20));
    r.gain.value = porsi * Math.min(1.6, .7 + jauh / 25); s.connect(f).connect(g).connect(p).connect(this.keluar); g.connect(r).connect(this.gema);
    this.aktif++; s.onended = () => { this.aktif--; p.disconnect(); r.disconnect() }; s.start(t) } }
