/* GOR Ambon: dinding roster krem, rangka hijau, lapangan hijau marun, spanduk biru, tribun. Butuh alam.js dan lukis.js. */
const PJ = 13, LB = 7, HX = 11.5, HY = 2.75, R3 = 5.8, DZ = -12.5, UX = 21, BIRU = '#1c9be0', TUA = '#0f2f6b';
const { ren, adegan, kam, surya, pantau } = panggung($('c')); adegan.add(kam); adegan.background = new T.Color('#2c3a38'); adegan.fog = null;
Object.assign(surya.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 4, far: 60 }); surya.position.set(-7, 26, 15); surya.color.set('#fff0d2'); surya.intensity = 2.3;
{ const [k, x] = kanvas(2, 2); x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); TEDUH.value = new T.CanvasTexture(k) }
const HURUF = '"Lilita One",Impact,sans-serif';
const bidang = (w, h, m, x, y, z, ry = 0) => { const a = new T.Mesh(new T.PlaneGeometry(w, h), m); a.position.set(x, y, z); a.rotation.y = ry; a.receiveShadow = true; adegan.add(a); return a };

/* lambang perisai: gunung dan ombak, digambar sendiri */
function lambang(x, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.lineJoin = 'round';
  const perisai = k => { x.beginPath(); x.moveTo(-78 * k, -84 * k); x.lineTo(0, -104 * k); x.lineTo(78 * k, -84 * k); x.quadraticCurveTo(90 * k, 40 * k, 0, 112 * k); x.quadraticCurveTo(-90 * k, 40 * k, -78 * k, -84 * k); x.closePath() };
  x.fillStyle = '#0d1c38'; perisai(1.06); x.fill(); x.strokeStyle = '#25b4ee'; x.lineWidth = 7; perisai(.94); x.stroke();
  x.fillStyle = '#25b4ee'; x.beginPath(); x.moveTo(-58, 40); x.lineTo(-18, -2); x.lineTo(-6, 10); x.lineTo(14, -14); x.lineTo(58, 40); x.lineTo(24, 24); x.lineTo(8, 34); x.lineTo(-14, 18); x.closePath(); x.fill();
  x.strokeStyle = '#25b4ee'; x.lineWidth = 6; x.lineCap = 'round'; for (const [y, l] of [[54, 40], [70, 28], [85, 14]]) { x.beginPath(); x.moveTo(-l, y); x.bezierCurveTo(-l / 2, y - 12, l / 2, y + 12, l, y); x.stroke() }
  x.fillStyle = '#0d1c38'; x.strokeStyle = '#25b4ee'; x.lineWidth = 5; x.beginPath(); x.moveTo(-122, -66); x.lineTo(122, -66); x.lineTo(108, -14); x.lineTo(-108, -14); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '37px ' + HURUF; x.fillText('BAKU TANDING', 0, -39, 200); x.fillStyle = '#ff8a2a'; x.beginPath(); x.arc(0, -80, 12, 0, 7); x.fill(); x.restore();
}
function kain(W, H, judul, sub = '', logo = true) {
  const [k, x] = kanvas(W, H), g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#36b5f2'); g.addColorStop(1, '#0e77cc'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.globalAlpha = .22; x.strokeStyle = '#fff'; x.lineWidth = H * .07; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(W * (.1 + i * .22), H * 1.1, H * (.5 + i % 2 * .25), 0, 7); x.stroke() } x.globalAlpha = 1;
  x.fillStyle = '#ff7a2a'; x.beginPath(); x.moveTo(W, H * .35); x.lineTo(W, H); x.lineTo(W * .86, H); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(W, H * .62); x.lineTo(W, H); x.lineTo(W * .92, H); x.closePath(); x.fill();
  if (logo) lambang(x, H * .62, H * .52, H / 260); const kiri = logo ? H * 1.2 : H * .2, lebar = W * .86 - kiri; x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineJoin = 'round'; x.strokeStyle = TUA; x.fillStyle = '#fff'; x.font = H * (sub ? .4 : .5) + 'px ' + HURUF; x.lineWidth = H * .06; const y = H * (sub ? .38 : .53); x.strokeText(judul, kiri, y, lebar); x.fillText(judul, kiri, y, lebar);
  if (sub) { x.font = H * .22 + 'px ' + HURUF; x.fillStyle = '#c8f04a'; x.lineWidth = H * .045; x.strokeText(sub, kiri, H * .74, lebar); x.fillText(sub, kiri, H * .74, lebar) }
  return new T.MeshLambertMaterial({ map: petaK(k, 8), side: T.DoubleSide });
}
/* dinding roster: kisi lubang angin dalam tiga bingkai per ruas */
function roster(latar, bingkai, gelap, terang) {
  const [k, x] = kanvas(768, 344); x.fillStyle = latar; x.fillRect(0, 0, 768, 344); for (let i = 0; i < 500; i++) { x.globalAlpha = .07; x.fillStyle = i % 2 ? '#fff' : '#6b5530'; x.beginPath(); x.ellipse(tetap(0, 768), tetap(0, 344), tetap(10, 70), tetap(6, 24), 0, 0, 7); x.fill() } x.globalAlpha = 1;
  for (let p = 0; p < 3; p++) { const X = 28 + p * 246, L = 220; x.fillStyle = bingkai; x.fillRect(X - 7, 21, L + 14, 302); x.fillStyle = latar; x.fillRect(X, 28, L, 288); for (let j = 0; j < 15; j++) for (let i = 0; i < 6; i++) { const a = X + 7 + i * 35.5, b = 35 + j * 18.8; x.fillStyle = gelap; x.fillRect(a, b, 29, 11); x.fillStyle = terang; x.globalAlpha = tetap(.35, .95); x.fillRect(a + 2, b + 4, 25, 6); x.globalAlpha = 1 } }
  const t = petaK(k, 8); t.wrapS = T.RepeatWrapping; return t;
}
const ruas = (peta, n) => { const t = peta.clone(); t.repeat.set(n, 1); t.needsUpdate = true; return new T.MeshLambertMaterial({ map: t }) };

/* ---------- lantai ---------- */
(() => {
  const s = 40, W = 46 * s, H = 38 * s, [k, x] = kanvas(W, H), X = v => W / 2 + v * s, Z = v => (v + 15) * s;
  x.fillStyle = '#8d4a44'; x.fillRect(0, 0, W, H); const noda = (n, w, a, x0, x1, z0, z1, r0, r1) => { for (let i = 0; i < n; i++) { const r = tetap(r0, r1), u = X(tetap(x0, x1)), v = Z(tetap(z0, z1)), q = x.createRadialGradient(u, v, 0, u, v, r); q.addColorStop(0, w[i % w.length] + a); q.addColorStop(1, w[i % w.length] + '00'); x.fillStyle = q; x.fillRect(u - r, v - r, 2 * r, 2 * r) } };
  noda(170, ['#a8685c', '#743a38', '#b98a78'], '55', -23, 23, -15, 23, 30, 130);
  x.save(); x.beginPath(); x.rect(X(-PJ - .9), Z(-LB - .9), (2 * PJ + 1.8) * s, (2 * LB + 1.8) * s); x.clip(); x.fillStyle = '#4f8a5b'; x.fillRect(0, 0, W, H); noda(190, ['#69a56c', '#3c7350', '#7bb374', '#44805a'], '60', -15, 15, -9, 9, 40, 170);
  for (let i = 0; i < 1500; i++) { x.globalAlpha = .13; x.strokeStyle = i % 2 ? '#d7efc4' : '#1f4a35'; x.lineWidth = tetap(1, 3); const a = X(tetap(-14, 14)), b = Z(tetap(-8, 8)), l = tetap(8, 46); x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b + tetap(-5, 5)); x.stroke() } x.globalAlpha = 1; x.restore();
  for (const q of [-1, 1]) { x.fillStyle = '#93473f'; x.globalAlpha = .82; x.fillRect(Math.min(X(q * PJ), X(q * (PJ - 5.2))), Z(-2.3), 5.2 * s, 4.6 * s); x.globalAlpha = 1 }
  const garis = (w, l, f) => { x.strokeStyle = w; x.lineWidth = l; x.beginPath(); f(); x.stroke() };
  garis('#f2c93a', 4, () => { x.rect(X(-10), Z(-5), 20 * s, 10 * s); x.moveTo(X(-3), Z(-5)); x.lineTo(X(-3), Z(5)); x.moveTo(X(3), Z(-5)); x.lineTo(X(3), Z(5)) }); garis('#f2c93a', 6, () => x.arc(X(0), Z(0), 2.9 * s, 0, 7));
  garis('#fbf8ea', 6, () => { x.rect(X(-PJ), Z(-LB), 2 * PJ * s, 2 * LB * s); x.moveTo(X(0), Z(-LB)); x.lineTo(X(0), Z(LB)) });
  for (const q of [-1, 1]) { garis('#fbf8ea', 6, () => { x.rect(X(q * PJ), Z(-2.3), -q * 5.2 * s, 4.6 * s) }); garis('#fbf8ea', 6, () => x.arc(X(q * (PJ - 5.2)), Z(0), 1.8 * s, 0, 7)); garis('#fbf8ea', 7, () => { x.moveTo(X(q * PJ), Z(-R3)); x.lineTo(X(q * HX), Z(-R3)); x.arc(X(q * HX), Z(0), R3 * s, -PI / 2, PI / 2, q > 0); x.lineTo(X(q * PJ), Z(R3)) }) }
  lambang(x, X(0), Z(.1), .85);
  const lantai = bidang(46, 38, new T.MeshLambertMaterial({ map: petaK(k, 8) }), 0, 0, 4); lantai.rotation.x = -PI / 2;
  // kilap lampu di lantai yang licin
  const [k2, y] = kanvas(64, 256), g = y.createRadialGradient(32, 128, 0, 32, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#ffffff50'); g.addColorStop(1, '#fff0'); y.setTransform(.25, 0, 0, 1, 24, 0); y.fillStyle = g; y.fillRect(-96, 0, 256, 256); const m = new T.MeshBasicMaterial({ map: petaK(k2), color: '#fff2d0', transparent: true, opacity: .3, depthWrite: false, blending: T.AdditiveBlending });
  for (let i = -3; i <= 3; i++) { const a = bidang(3.4, 11, m, i * 6, .012, -4.5); a.rotation.x = -PI / 2 }
})();

/* ---------- gedung ---------- */
const papanLed = (() => {
  const r = new Rakit(), HIJAU = '#1f5a43', KREM = roster('#ecd6a0', '#d9bf84', '#8d7443', '#fff3c4'), HJ = roster('#2c6b52', '#235842', '#123527', '#bfe0b0'), M = (g, w, x, y, z, ...q) => r.pasang(g, w, x, y, z, ...q);
  // dinding seberang: kiri roster penuh, kanan tribun
  const K = 6, x0 = -UX, xt = 6; for (const y of [4.55, 7.25]) bidang(xt - x0, 2.7, ruas(KREM, 4.5), (x0 + xt) / 2, y, DZ); bidang(xt - x0, 3.2, ruas(HJ, 4.5), (x0 + xt) / 2, 1.6, DZ); bidang(UX - xt, 2.9, new T.MeshLambertMaterial({ color: '#ecd6a0' }), (UX + xt) / 2, 7.2, DZ);
  for (let x = -UX; x <= UX; x += K) M(kotak(.42, 9, .5), HIJAU, x, 4.5, DZ + .1); for (const y of [3.2, 5.9, 8.65]) if (y > 6) M(kotak(2 * UX, .3, .36), HIJAU, 0, y, DZ + .08); else M(kotak(xt - x0, .22, .3), HIJAU, (x0 + xt) / 2, y, DZ + .08);
  // tribun: lantai, dinding belakang, jendela, pagar putih
  const tx = (UX + xt) / 2, tl = UX - xt; M(kotak(tl, .3, 5), '#e6d09a', tx, 3.25, DZ - 2.2); M(kotak(tl, .6, 1.6), '#cdb884', tx, 3.7, DZ - 3.4); M(kotak(tl, 3, .2), '#d9c28c', tx, 4.9, DZ - 4.6); M(kotak(tl, 3.2, .2), '#c9b27c', tx, 1.6, DZ - 3.4); M(kotak(tl, .25, .3), '#d9c28c', tx, 5.75, DZ); for (let x = xt + 2; x < UX; x += 3.7) M(kotak(1.9, 1.1, .1), '#33464c', x, 5, DZ - 4.45);
  for (const y of [3.95, 4.3, 4.62]) M(tabung(.035, .035, tl, 6), '#f4f4ee', tx, y, DZ + .3, 0, 0, PI / 2); for (let x = xt; x <= UX; x += 1.5) M(tabung(.035, .035, 1.2, 6), '#f4f4ee', x, 4.05, DZ + .3);
  bidang(tl, 1.05, kain(1536, 110, 'BAKU TANDING  ANTAR NEGERI', '', false), tx, 2.95, DZ + .36); for (const x of [10, 17]) bidang(4.4, 1.1, kain(640, 160, 'TUNJUKKAN BISAMU', '', false), x, 5.35, DZ - 4.3);
  // dinding ujung bertudung segitiga dengan bangku penonton
  for (const s of [-1, 1]) { const X = s * UX, ry = -s * PI / 2, zc = 5; for (const y of [4.55, 7.25]) bidang(35, 2.7, ruas(KREM, 6), X, y, zc, ry); bidang(35, 3.2, ruas(HJ, 6), X, 1.6, zc, ry); const g = new T.Shape(); g.moveTo(-17.5, 0); g.lineTo(0, 4.6); g.lineTo(17.5, 0); const a = new T.Mesh(new T.ShapeGeometry(g), new T.MeshLambertMaterial({ color: '#d9c28c' })); a.position.set(X, 8.6, zc); a.rotation.y = ry; adegan.add(a); const b = new T.Mesh(a.geometry, new T.MeshLambertMaterial({ color: '#2f8a5e' })); b.scale.set(.72, .68, 1); b.position.set(X - s * .05, 8.8, zc); b.rotation.y = ry; adegan.add(b);
    for (let i = 0; i <= 6; i++) M(kotak(.5, 9, .42), HIJAU, X - s * .1, 4.5, DZ + i * 5.83); for (const y of [3.2, 5.9, 8.65]) M(kotak(.36, .26, 35), HIJAU, X - s * .08, y, zc); for (let i = 0; i < 2; i++) M(kotak(.9, .12, 15), '#2b7a58', X - s * (2.4 - i * 1.1), .5 + i * .45, 0);
    bidang(11, 1.7, kain(1100, 170, 'SELAMAT BERTANDING', 'Baku Tanding Ambon'), X - s * .3, 2.35, 0, ry); for (const z of [-9, 9]) bidang(.95, 3.6, umbul(), X - s * .45, 4.4, z, ry) }
  // atap seng dan kuda-kuda hijau
  const Zr = 5, naik = 4.6, pj = Math.hypot(17.5, naik), m = Math.atan2(naik, 17.5), [k, x] = kanvas(64, 64); x.fillStyle = '#7f908c'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#94a49e' : '#64746f'; x.fillRect(i * 8, 0, 4, 64) } const tp = petaK(k, 8); tp.wrapS = tp.wrapT = T.RepeatWrapping; tp.repeat.set(26, 1);
  for (const s of [-1, 1]) { const a = new T.Mesh(new T.PlaneGeometry(2 * UX, pj), new T.MeshBasicMaterial({ map: tp, side: T.DoubleSide, color: '#b9c4bd' })); a.rotation.x = PI / 2 + s * m; a.position.set(0, 8.75 + naik / 2, Zr + s * 8.75); adegan.add(a); for (let i = 1; i < 6; i++) M(kotak(2 * UX, .12, .14), '#4f7466', 0, 8.6 + naik * (1 - i / 6), Zr + s * 17.5 * i / 6) }
  for (let X = -UX; X <= UX; X += K) { for (const s of [-1, 1]) M(kotak(.3, .42, pj), HIJAU, X, 8.45 + naik / 2, Zr + s * 8.75, s * m); M(kotak(.12, .12, 20), '#2f7257', X, 10.6, Zr) }
  // panggung merah, latar foto, papan skor, meja panitia
  M(kotak(8.4, .22, 2.4), '#8f2440', -1.5, .11, DZ + 1.3); { const [c, y] = kanvas(1100, 460), g = y.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, '#1f8fe0'); g.addColorStop(1, '#103a86'); y.fillStyle = g; y.fillRect(0, 0, 1100, 460); y.fillStyle = '#ffffff18'; for (let i = 0; i < 9; i++) y.fillRect(i * 130 - 40, 0, 46, 460); lambang(y, 230, 220, 1.35); y.fillStyle = '#fff'; y.textAlign = 'center'; y.font = '78px ' + HURUF; y.fillText('BAKU TANDING', 640, 190, 460); y.fillStyle = '#c8f04a'; y.font = '44px ' + HURUF; y.fillText('NYALAKAN SEMANGAT', 640, 270, 440); y.fillStyle = '#ff9a3a'; y.fillText('AMBON', 640, 335); for (let i = 0; i < 12; i++) { y.fillStyle = ['#fff', '#ffcf3f', '#ff6a4a', '#7fe0a0'][(i * 5) % 4]; y.beginPath(); y.arc(925 + i % 3 * 62, 110 + (i / 3 | 0) * 80, 24, 0, 7); y.fill(); y.fillStyle = TUA; y.beginPath(); y.arc(925 + i % 3 * 62, 110 + (i / 3 | 0) * 80, 11, 0, 7); y.fill() } const lt = bidang(6.6, 2.75, new T.MeshLambertMaterial({ map: petaK(c, 8) }), -1.5, 1.6, DZ + .5); lt.castShadow = true }
  for (const x of [-16.5, -9.2]) bidang(6.8, 1.55, kain(1024, 234, 'BAKU TANDING', 'Dari Ambon untuk juara'), x, 3.75, DZ + .42); for (const x of [-20, -12.9, -5.6, 3.6]) bidang(.95, 3.6, umbul(), x, 5.2, DZ + .5);
  const iklan = ['KOPI BETA', 'SAGU LEMPENG', 'ROTI NEGERI', 'ES KELAPA'], papan = (x, z, i, ry = 0) => { const [c, y] = kanvas(512, 128); y.fillStyle = i % 2 ? '#fbf8ee' : '#1c9be0'; y.fillRect(0, 0, 512, 128); y.fillStyle = i % 2 ? '#d5452f' : '#fff'; y.font = '66px ' + HURUF; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText(iklan[i % 4], 256, 68, 470); const a = bidang(3.2, .75, new T.MeshLambertMaterial({ map: petaK(c, 4), side: T.DoubleSide }), x, .4, z, ry); a.castShadow = true };
  [-18, -14.4, -10.8, -7.2, 4.6, 8.2, 11.8, 15.4].forEach((x, i) => papan(x, -9.6, i)); for (const s of [-1, 1]) [-5.4, -1.8, 1.8, 5.4].forEach((z, i) => papan(s * 16.6, z, i + 1, -s * PI / 2));
  M(kotak(4.6, .75, .8), BIRU, 12, .38, DZ + 1.6); M(kotak(4.8, .06, 1), '#f4f4ee', 12, .78, DZ + 1.6); for (const x of [9, 15.2]) { M(kotak(.7, 1.5, .6), '#20262b', x, .75, DZ + 1.3); M(tabung(.22, .22, .05, 12), '#4a545a', x, 1, DZ + 1.62, PI / 2) }
  for (let i = 0; i < 9; i++) { const x = 7 + i * 1.5 + (i > 2 ? 1.5 : 0); if (Math.abs(x - 12) < 2.6) continue; M(kotak(.5, .06, .5), '#2459b8', x, .48, DZ + 1.9); M(kotak(.5, .55, .05), '#2459b8', x, .78, DZ + 1.66); for (const a of [-.2, .2]) for (const b of [-.2, .2]) M(kotak(.05, .48, .05), '#1d4a99', x + a, .24, DZ + 1.9 + b) }
  const gd = r.jadi(false); adegan.add(gd);
  // lampu sorot
  const [kl, z] = kanvas(128, 128), q = z.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.12, '#fffef0'); q.addColorStop(.3, '#fff2c070'); q.addColorStop(1, '#fff0'); z.fillStyle = q; z.fillRect(0, 0, 128, 128); const ml = new T.SpriteMaterial({ map: petaK(kl), color: '#fff6da', transparent: true, depthWrite: false, blending: T.AdditiveBlending }); for (let X = -15; X <= 15; X += K) { const a = new T.Sprite(ml); a.scale.setScalar(2.9); a.position.set(X, 6.6, DZ + .9); adegan.add(a) } for (const s of [-1, 1]) for (const zz of [-4, 6]) { const a = new T.Sprite(ml); a.scale.setScalar(2.9); a.position.set(s * (UX - .9), 6.8, zz); adegan.add(a) }
  // berkas cahaya siang dari roster
  const gb = new T.PlaneGeometry(2.4, 13), mb = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: WAKTU }, vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;f=modelMatrix[3].x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec2 u;varying float f;void main(){float a=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x)*smoothstep(0.,.5,u.y)*(.12+.03*sin(t*.5+f));gl_FragColor=vec4(1.,.9,.62,a);}' }); for (const x of [-18, -12, -6, 0]) { const a = new T.Mesh(gb, mb); a.position.set(x + 1.5, 4.2, DZ + 5); a.rotation.set(-.85, 0, .22); a.renderOrder = 4; adegan.add(a) }
  // papan skor menyala, isinya digambar ulang saat berubah
  const [kp, y] = kanvas(512, 224), peta = petaK(kp, 4); const kotakLed = new T.Mesh(kotak(3.1, 1.4, .2), new T.MeshLambertMaterial({ color: '#1a2024' })); kotakLed.position.set(-1.5, 3.95, DZ + .55); adegan.add(kotakLed); bidang(2.9, 1.25, new T.MeshBasicMaterial({ map: peta }), -1.5, 3.95, DZ + .67);
  return (a, b, na, nb, jam) => { y.fillStyle = '#0b1012'; y.fillRect(0, 0, 512, 224); y.textAlign = 'center'; y.textBaseline = 'middle'; y.font = '34px ' + HURUF; y.fillStyle = '#e8f3ff'; y.fillText(na, 105, 34, 180); y.fillText(nb, 407, 34, 180); y.fillStyle = '#ff4a38'; y.font = '118px ' + HURUF; y.fillText(a, 105, 135); y.fillText(b, 407, 135); y.fillStyle = '#4dff88'; y.font = '58px ' + HURUF; y.fillText(jam, 256, 120, 130); peta.needsUpdate = true };
})();
function umbul() { return umbul.m ??= (() => { const [k, x] = kanvas(128, 484), g = x.createLinearGradient(0, 0, 0, 484); g.addColorStop(0, '#38b9f5'); g.addColorStop(1, '#0f7fd2'); x.fillStyle = g; x.fillRect(0, 0, 128, 484); x.fillStyle = '#ff7a2a'; x.fillRect(0, 440, 128, 44); x.translate(66, 220); x.rotate(-PI / 2); x.fillStyle = '#fff'; x.font = '84px ' + HURUF; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AMBON', 0, 0); return new T.MeshLambertMaterial({ map: petaK(k, 8), side: T.DoubleSide }) })() }

/* ---------- ring: tiang kuning hitam, papan kaca, jaring ---------- */
const jaring = [-1, 1].map(s => {
  const r = new Rakit(), X = s * HX, P = (g, w, x, y, z, ...q) => r.pasang(g, w, X + s * x, y, z, ...q); P(kotak(1.5, .9, 1.3), '#22282c', 3.4, .45, 0); P(kotak(.55, 2.3, .6), '#2b3338', 3.1, 1.7, 0); P(kotak(2.8, .2, .2), '#f2b92c', 1.75, 2.95, 0, 0, 0, s * -.12); P(kotak(2.6, .1, .1), '#f2b92c', 1.75, 3.5, 0, 0, 0, s * .06); P(kotak(.3, .95, .3), '#f2b92c', 3, 3.1, 0);
  for (const y of [2.55, 3.65]) P(kotak(.09, .07, 1.84), '#f4f6f4', .46, y, 0); for (const z of [-.9, .9]) P(kotak(.09, 1.12, .07), '#f4f6f4', .46, 3.1, z); P(kotak(.12, .13, 1.86), '#1c6fc4', .46, 2.5, 0); for (const y of [2.83, 3.3]) P(kotak(.05, .045, .62), '#e8452f', .44, y, 0); for (const z of [-.3, .3]) P(kotak(.05, .47, .045), '#e8452f', .44, 3.06, z); P(kotak(.2, .06, .16), '#ff5a2a', .34, HY - .02, 0); adegan.add(r.jadi());
  const kaca = bidang(1.8, 1.08, new T.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: .34, side: T.DoubleSide, depthWrite: false }), X + s * .45, 3.1, 0, PI / 2); kaca.renderOrder = 1;
  const cincin = new T.Mesh(new T.TorusGeometry(.25, .022, 8, 28), new T.MeshLambertMaterial({ color: '#ff5a2a' })); cincin.rotation.x = PI / 2; cincin.position.set(X, HY, 0); cincin.castShadow = true; adegan.add(cincin);
  const N = 12, L = 5, v = [], id = []; for (let j = 0; j <= L; j++) for (let i = 0; i < N; i++) { const a = (i + j % 2 * .5) / N * 2 * PI, q = [.25, .215, .18, .155, .145, .15][j]; v.push(Math.cos(a) * q, -j * .085, Math.sin(a) * q); if (j < L) { const c = j * N, d = c + N, e = j % 2 ? 1 : -1; id.push(c + i, d + i, c + i, d + (i + e + N) % N) } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(id); const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#ffffff' })); m.position.set(X, HY, 0); adegan.add(m); return { m, g, asal: Float32Array.from(v), u: 0 };
});
const gerakPenonton = (() => {
  const t = []; for (let i = 0; i < 26; i++) t.push([6.8 + i * .55, DZ - .7 - i % 2 * .25, tetap(-.25, .25), tetap(.86, 1), 3.4]); for (let i = 0; i < 24; i++) t.push([7 + i * .58, DZ - 2.9, tetap(-.25, .25), tetap(.86, 1), 4]);
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) t.push([s * (UX - 2.4 + i % 2 * 1.1), -6.8 + (i >> 1) * 1.1 + tetap(-.2, .2), -s * PI / 2, tetap(.84, 1), .52 + i % 2 * .45]);
  for (let i = 0; i < 13; i++) t.push([-19.5 + i * 1.18, DZ + 1.7 + i % 2 * .5, tetap(-.2, .2), tetap(.84, 1)]); for (let i = 0; i < 8; i++) { const x = 6.8 + i * 1.75; t.push([x, DZ + (Math.abs(x - 12) < 2.3 ? .9 : 2.3), 0, .95]) } return penonton(adegan, t);
})();
