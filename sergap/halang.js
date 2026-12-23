/* Pintu, jendela, dan kain.
   pintu : menutup jalan, pandangan, dan peluru sampai dibuka atau hancur
   kaca  : tembus pandang dan peluru, pecah saat tertembak; ambangnya jadi tempat berlindung
   kain  : menutup pandangan saja; orang dan peluru lewat, jatuh bila sering tertembak */
'use strict';
const HP_HALANG = { pintu: 170, kaca: 1, kain: 9 }, M_KACA = new T.MeshLambertMaterial({ color: '#a9dcf0', emissive: '#27505f', transparent: true, opacity: .34, depthWrite: false, side: T.DoubleSide }), WARNA_KAIN = ['#9c3b32', '#3f6a78', '#b58a3c', '#6d7f4a', '#8a5a7c'].map(c => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }));
/* dinding dicatat dulu; dibangun setelah seluruh isi map ada, supaya bukaan tidak menabrak perabot */
function sudutKotak(s) { const a = Math.abs(s.c), b = Math.abs(s.s); return [s.w * a + s.d * b, s.w * b + s.d * a] }
function bangunDinding() {
  peta.bangun = true;
  const ruas = peta.ruas.map(r => { const [x0, z0, x1, z1] = r, sx = Math.abs(x1 - x0) >= Math.abs(z1 - z0); return { r, sx, tetap: sx ? z0 : x0, a: sx ? Math.min(x0, x1) : Math.min(z0, z1), b: sx ? Math.max(x0, x1) : Math.max(z0, z1), h: r[4] } }), benda = [...peta.pejal];
  /* kotak kosong di (sepanjang u, tegak lurus tetap)? */
  const kosongDi = (d, u, pu, pt, abai = []) => { const x = d.sx ? u : d.tetap, z = d.sx ? d.tetap : u, px = d.sx ? pu : pt, pz = d.sx ? pt : pu; return benda.every(s => { const [w, h] = sudutKotak(s); return Math.abs(s.x - x) >= w + px || Math.abs(s.z - z) >= h + pz }) && ruas.every(q => { if (abai.includes(q)) return true; const w = (q.b - q.a) / 2 + .25, t = (q.a + q.b) / 2, qx = q.sx ? t : q.tetap, qz = q.sx ? q.tetap : t; return Math.abs(qx - x) >= (q.sx ? w : .25) + px || Math.abs(qz - z) >= (q.sx ? .25 : w) + pz }) };
  let nj = 0, np = 0;
  for (const d of ruas) {
    const [, , , , h, D, G, T1] = d.r, L = d.b - d.a, tepi = !d.sx && Math.abs(d.tetap) > peta.lebar / 2 - 1.8, n = h > 1.75 || L < 3.6 || tepi ? 0 : Math.max(1, Math.round(L / 7)), buka = [];
    for (let k = 0; k < n; k++) for (const g of [0, .8, -.8, 1.6, -1.6]) { const u = d.a + L * (k + .5) / n + g; if (u - 1.4 < d.a || u + 1.4 > d.b || buka.some(v => Math.abs(v - u) < 3) || !kosongDi(d, u, .75, .95, [d])) continue; buka.push(u); break }
    buka.sort((a, b) => a - b); const potong = (a, b) => { const w = d.sx ? b - a : .5, e = d.sx ? .5 : b - a, x = d.sx ? (a + b) / 2 : d.tetap, z = d.sx ? d.tetap : (a + b) / 2; di(x, z); B(D, w, h, e, 0, 0, 0); B(G, w + .08, .3, e + .08, 0, 0, 0); B(T1, w + .06, .1, e + .06, 0, h, 0); pejal(x, z, w, e) };
    let a = d.a - .25; for (const u of buka) { potong(a, u - .85); a = u + .85; const x = d.sx ? u : d.tetap, z = d.sx ? d.tetap : u, k = (w, t, e, y, c, g = 0) => d.sx ? B(c, w, t, e, g, y, 0) : B(c, e, t, w, 0, y, g); di(x, z); k(1.7, .62, .5, 0, D); k(1.7, .3, .58, 0, G); k(1.78, .08, .66, .62, '#efe8d8'); k(1.7, .1, .2, h - .06, '#efe8d8'); for (const s of [-1, 1]) k(.09, h - .66, .22, .66, '#efe8d8', s * .81); k(.06, h - .7, .1, .68, '#efe8d8'); pejal(x, z, d.sx ? 1.7 : .5, d.sx ? .5 : 1.7, 0, false);
      peta.halang.push({ jenis: 'kaca', x, z, sx: d.sx, w: .8, y: .7, t: h - .74 }); if (nj++ % 2 == 0) peta.halang.push({ jenis: 'kain', x, z, sx: d.sx, w: .85, y: .42, t: h - .4, geser: .3, jendela: true }) }
    potong(a, d.b + .25) }
  /* celah di antara dua dinding segaris = ambang pintu */
  for (const p of ruas) for (const q of ruas) { if (p == q || p.sx != q.sx || Math.abs(p.tetap - q.tetap) > .05) continue; const g = q.a - p.b - .5, u = (p.b + q.a) / 2; if (g < 1.1 || g > 4.7 || !kosongDi(p, u, g / 2 - .1, .35, [p, q])) continue;
    peta.halang.push({ jenis: np++ % 3 == 1 ? 'kain' : 'pintu', x: p.sx ? u : p.tetap, z: p.sx ? p.tetap : u, sx: p.sx, w: g / 2, y: .04, t: Math.min(p.h, q.h) - .08 }) } }
/* kain jemuran/sekat berdiri sendiri; sx = membentang sejajar sumbu x */
const sekat = (x, z, w, sx = true) => { di(x, z); for (const s of [-1, 1]) sx ? B('#6b4c31', .12, 2, .12, s * w / 2, 0, 0) : B('#6b4c31', .12, 2, .12, 0, 0, s * w / 2); peta.halang.push({ jenis: 'kain', x, z, sx, w: w / 2, y: .12, t: 1.75 }) };
/* bagian yang bergerak: tiap daun berporos di tepi bukaan */
function bangunHalang() {
  const bangun = peta.bangun; peta.bangun = false; let i = 0;
  for (const h of peta.halang) { const g = new T.Group(); g.position.set(h.x + (h.sx ? 0 : h.geser || 0), h.y, h.z + (h.sx ? h.geser || 0 : 0)); if (!h.sx) g.rotation.y = -PI / 2; h.g = g; h.daun = []; i++;
    if (h.jenis == 'kaca') { const m = new T.Mesh(new T.PlaneGeometry(h.w * 2, h.t), M_KACA); m.position.y = h.t / 2; g.add(m) }
    else { const dua = h.jenis == 'kain' || h.w > 1.05, W = dua ? h.w : h.w * 2; for (const s of dua ? [-1, 1] : [-1]) { const e = new T.Group(); e.position.x = s * h.w; let m;
        if (h.jenis == 'pintu') { baru(); di(0, 0); const c = ['#7a4e2d', '#5d6b73', '#8a3f34'][i % 3], x = -s * W / 2; B(c, W - .04, h.t, .1, x, 0, 0); for (const z of [-.06, .06]) { B('#2f2a26', W - .2, .05, .03, x, h.t * .5, z); B('#e9ddc4', W * .55, h.t * .26, .03, x, h.t * .62, z); B('#d9b45a', .08, .16, .07, -s * (W - .18), h.t * .42, z) } m = new T.Mesh(jadi(), M_PINTU) }
        else { const k = new T.PlaneGeometry(W, h.t, 14, 1), p = k.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin((p.getX(j) / W + .5) * 25) * .055); k.translate(-s * W / 2, h.t / 2, 0); k.computeVertexNormals(); m = new T.Mesh(k, WARNA_KAIN[i % 5]) }
        m.castShadow = m.receiveShadow = true; e.add(m); g.add(e); h.daun.push([e, s]) }
      if (h.jenis == 'kain') { baru(); di(0, 0); B('#3b332c', h.w * 2 + .12, .06, .07, 0, h.t, 0); g.add(new T.Mesh(jadi(), M_PINTU)) } }
    peta.grup.add(g) } peta.bangun = bangun; ulangHalang() }
const M_PINTU = M_ORANG();
function ulangHalang() { for (const h of peta.halang) { h.utuh = true; h.hp = HP_HALANG[h.jenis]; h.buka = h.mau = h.diam = 0; h.arah = 1; h.goyang = 0; h.g.visible = true; for (const [e] of h.daun) e.visible = true; h.tutup = h.jenis != 'kaca' } }
/* bagian lintasan (0..1) saat garis memotong bukaan, atau 2 */
function potongHalang(h, x0, z0, x1, z1) { const p = h.sx ? (h.z - z0) / (z1 - z0) : (h.x - x0) / (x1 - x0); if (!(p >= 0 && p <= 1)) return 2; return Math.abs(h.sx ? x0 + (x1 - x0) * p - h.x : z0 + (z1 - z0) * p - h.z) <= h.w ? p : 2 }
function rusakHalang(h, d = 1, x = h.x, z = h.z) {
  if (!h.utuh) return; h.goyang = 1; if ((h.hp -= d) > 0) return; h.utuh = h.tutup = false;
  if (h.jenis == 'kaca') { h.g.visible = false; bunyi('kaca', h); sembur(16, x, 1.1, z, ['#d8f3ff', '#9fd4e8', '#ffffff'], { v: 2.6, r: .07, umur: .8, naik: 2 }) }
  else { for (const [e] of h.daun) e.visible = false; bunyi(h.jenis == 'pintu' ? 'dobrak' : 'kain', h); sembur(h.jenis == 'pintu' ? 14 : 8, x, .9, z, h.jenis == 'pintu' ? ['#7a4e2d', '#4c3220', '#a87a4c'] : '#8d8574', { v: 2.4, r: .14, umur: .8, naik: 2 }) } }
/* dipanggil tiap langkah: orang yang bergerak mendekat membuka pintu dan menyibak kain; pintu tertutup menahan badan */
function langkahHalang(dt, orang) {
  for (const h of peta.halang) { if (!h.utuh || h.jenis == 'kaca' || h.jendela) continue; const pintu = h.jenis == 'pintu'; let dekat = false;
    for (const o of orang) { const u = h.sx ? o.x - h.x : o.z - h.z, v = h.sx ? o.z - h.z : o.x - h.x; if (Math.abs(u) > h.w + .3 || Math.abs(v) > 1.5) continue; if (Math.abs(v) < .7) dekat = true; if (!o.laju || Math.abs(v) > (pintu ? 1.35 : .9)) { if (pintu && h.mau) dekat = true; continue } dekat = true;
      if (!h.mau) { h.mau = 1; h.arah = v > 0 ? 1 : -1; h.cepat = o.d?.peran == 'pendobrak' ? 9 : 2.6; bunyi(!pintu ? 'kain' : h.cepat > 5 ? 'dobrak' : 'pintu', h) }
      if (pintu && h.buka < .55 && Math.abs(v) < .5) { const s = (v < 0 ? -1 : 1) * .5; h.sx ? o.z = h.z + s : o.x = h.x + s } }
    h.diam = dekat ? 0 : h.diam + dt; if (h.mau && h.diam > (pintu ? 4 : .8)) { h.mau = 0; h.cepat = 2; if (pintu) bunyi('pintu', h) }
    h.buka = Math.max(0, Math.min(1, h.buka + (h.mau ? 1 : -1) * dt * (pintu ? h.cepat || 2 : 4))); h.tutup = h.buka < .45 } }
function gambarHalang(dt, jam) { for (const h of peta.halang) { if (!h.utuh || h.jenis == 'kaca') continue; h.goyang = Math.max(0, h.goyang - dt * 2.5); h.daun.forEach(([e, s], i) => { if (h.jenis == 'pintu') e.rotation.y = s * h.arah * (h.sx ? -1 : 1) * h.buka * 1.75 + Math.sin(jam * 60) * h.goyang * .03; else { e.scale.x = 1 - h.buka * .74; e.rotation.x = Math.sin(jam * 1.7 + h.x + i) * .035 + Math.sin(jam * 24) * h.goyang * .09 } }) } }
