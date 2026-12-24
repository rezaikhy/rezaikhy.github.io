/* Jalur turun gunung Ambon: lereng, kebun, kampung, pantai. Garis finis selalu di z = 0, start di z = L. Butuh alam.js dan lukis.js. */
const { ren, adegan, kam, surya, pantau } = panggung($('c')); adegan.add(kam); kam.far = 4200; kam.near = .3; adegan.fog = new T.Fog('#b9dbe2', 140, 2100);
Object.assign(surya.shadow.camera, { left: -30, right: 30, top: 34, bottom: -30, near: 5, far: 130 });
{ const [k, x] = kanvas(2, 2); x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); TEDUH.value = new T.CanvasTexture(k) }
const st = (a, b, x) => { x = jep((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };
const angin = new T.Group(); langit(angin); angin.scale.setScalar(2.7); adegan.add(angin); // langit ikut kamera
{ const l = laut(adegan, -26, -.9); l.scale.x = 2.4; const d = new T.Mesh(new T.PlaneGeometry(6000, 3200), new T.MeshBasicMaterial({ color: '#2f93a0' })); d.rotation.x = -PI / 2; d.position.set(0, -1.6, 1560); adegan.add(d) }
bukit(adegan, -1020, 330, 1500, '#8fbfc0', 2).scale.x = 3.6; bukit(adegan, -820, 190, 1500, '#6fae9f', 5.2).scale.x = 2.8; bukit(adegan, -640, 90, 1700, '#4f9a5c', 1.1); jembatanMerahPutih(adegan, -40, -430, 1.7, .16);

const acakTetap = (x, y) => { const a = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return a - Math.floor(a) };
const derau = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = st(0, 1, x - i), v = st(0, 1, y - j); return campur(campur(acakTetap(i, j), acakTetap(i + 1, j), u), campur(acakTetap(i, j + 1), acakTetap(i + 1, j + 1), u), v) };

const JALUR = [
  { n: 'Bukit Soya', ket: 'Lebar dan landai, cocok untuk pemanasan', L: 950, H: 135, f: .6, a1: 20, a2: 5, rapat: 25, benih: 11 },
  { n: 'Gunung Nona', ket: 'Tikungan rapat dan banyak batu', L: 1100, H: 170, f: 2.3, a1: 26, a2: 8, rapat: 20, benih: 23 },
  { n: 'Salahutu', ket: 'Puncak tertinggi, turun paling curam', L: 1250, H: 215, f: 4.1, a1: 28, a2: 10, rapat: 19.5, benih: 37 },
];
const LEBAR = 2.9; let J = null;
/* garis tengah, tinggi jalur, dan tinggi tanah pada jarak s dan geser samping u */
const cx = s => st(0, 80, s) * (1 - st(J.L - 120, J.L - 25, s)) * (J.a1 * Math.sin(s / 70 + J.f) + J.a2 * Math.sin(s / 31 + J.f * 2));
const sudut = s => Math.atan((cx(s + .5) - cx(s - .5)));
function tinggi(s) { if (s > J.L) return 1.4 - (s - J.L) * .075; s = Math.max(0, s); const k = Math.max(0, 1 - s / (J.L - 40)); return 1.4 + J.H * (k < .1 ? k * k * 5 : k - .05) + Math.min(1, k * 6) * st(0, 45, s) * (4 * Math.sin(s / 47 + J.f) + 1.1 * Math.sin(s / 13.5)) }
function tanah(s, u) {
  const y = tinggi(s), d = Math.abs(u), a = Math.max(0, d - 3.6); if (!a) return y; const kuat = Math.min(1, Math.max(0, y) / 30), m = Math.sign(u) * Math.sin(s / 95 + J.f) * .34; let g = y + kuat * (36 * Math.tanh(a * m / 36) + (derau(s * .045, u * .045 + 9) - .4) * 9 * Math.min(1, a / 22)) + .22 * Math.min(1, a) * derau(s * .4, u);
  if (s < J.L) g = Math.max(g, Math.min(y, 1.1)); return campur(g, -5, st(230, 640, d));
}
const titikJalur = (s, u) => [cx(s) + u, tanah(s, u), J.L - s];
const lompatan = (s, u) => { for (const o of J.papan) if (s > o.s - 5.5 && s <= o.s && Math.abs(u - o.u) < 1.55) return o.h * Math.pow((s - o.s + 5.5) / 5.5, 1.25); return 0 };

/* ---------- bahan tanah: jalur tanah merah, rumput, hutan, pasir ---------- */
const bahanTanah = (() => {
  const m = new T.MeshLambertMaterial(); m.L = { value: 900 }; m.onBeforeCompile = s => { s.uniforms.uL = m.L; s.vertexShader = 'attribute vec2 jl;varying vec2 vU;varying vec3 vDunia;\n' + s.vertexShader.replace('#include <project_vertex>', DUNIA + '\nvU=jl;');
    s.fragmentShader = 'uniform float uL;varying vec2 vU;varying vec3 vDunia;\n' + DERAU + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{float u=abs(vU.x),a=d2(vDunia.xz*.09),b=d2(vDunia.xz*.55),c=d2(vDunia.xz*2.6),e=d2(vec2(vU.x*2.2,vU.y*.45));
vec3 r=mix(vec3(.09,.25,.035),vec3(.33,.50,.07),a*.55+b*.3+c*.15);r=mix(r,vec3(.46,.50,.10),smoothstep(.62,.8,b)*.35);
float h=smoothstep(.40,.62,a*.5+b*.5);r=mix(r,mix(vec3(.025,.13,.06),vec3(.16,.34,.07),h),smoothstep(16.,48.,u));
vec3 t=mix(vec3(.25,.115,.05),vec3(.47,.255,.115),b*.45+e*.35+c*.2);t*=1.-.22*smoothstep(.30,.05,abs(u-.62+(e-.5)*.5));t=mix(t,vec3(.60,.37,.19),smoothstep(.72,.9,c)*.5);
r=mix(r*.72,r,smoothstep(3.1,4.4,u));r=mix(r,t,1.-smoothstep(2.35,3.2,u+(e-.5)*1.5+(c-.5)*.5));
vec3 p=mix(vec3(.72,.53,.29),vec3(.90,.73,.45),b*.6+c*.4);r=mix(r,p,smoothstep(uL-62.,uL-22.,vU.y+(a-.5)*26.));diffuseColor.rgb=r;}`) };
  return m;
})();
const US = [0, .9, 1.8, 2.7, 3.6, 4.6, 6, 8, 11, 15, 20, 27, 36, 48, 64, 90, 130, 190, 280, 420, 650], UU = [...US.slice(1).reverse().map(v => -v), ...US];
function lereng(G) {
  const v = [], j = [], id = [], n = UU.length, ds = 2, m = Math.ceil((J.L + 150) / ds); for (let i = 0; i <= m; i++) { const s = -85 + i * ds, c = cx(s); for (const u of UU) { v.push(c + u, tanah(s, u), J.L - s); j.push(u, s) } }
  for (let i = 0; i < m; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k; id.push(a, a + 1, a + n, a + 1, a + n + 1, a + n) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('jl', new T.Float32BufferAttribute(j, 2)); g.setIndex(id); g.computeVertexNormals(); const o = new T.Mesh(g, bahanTanah); o.receiveShadow = true; G.add(o); bahanTanah.L.value = J.L;
}

/* ---------- tanaman khas: cengkih, pala, kelapa ---------- */
const bentukCengkih = (() => { const b = new Rakit(false); b.pasang(tabung(.1, .2, 3.4, 7), '#7a5138', 0, 1.6, 0); const G = [[0, 2.7, 0, 1.45], [.2, 4, .1, 1.25], [-.1, 5.2, 0, 1], [0, 6.3, 0, .72], [0, 7.2, 0, .42]]; for (const [x, y, z, r] of G) b.pasang(new T.IcosahedronGeometry(r * .8, 1), '#1d5232', x, y, z); return [b.bentuk(), tajuk(G, 24, 1.05)] })();
const bentukPakis = (() => { const v = [], c = [], a = new T.Color('#2f7a34'), b = new T.Color('#a6cf4a'); for (let i = 0; i < 11; i++) { const t = i * 2.4, L = .8 + i % 3 * .22, X = Math.cos(t), Z = Math.sin(t); for (let k = 0; k < 5; k++) { const p = q => [X * L * q, .75 * Math.sin(q * 2.3), Z * L * q], w = .17 * Math.sin((k + .6) / 5 * PI), A = p(k / 5), B = p((k + 1) / 5); for (const s of [-1, 1]) { v.push(...A, ...B, A[0] - Z * w * s, A[1] - .05, A[2] + X * w * s); for (let q = 0; q < 3; q++) { const m = a.clone().lerp(b, k / 5 + (q == 1 ? .2 : 0)); c.push(m.r, m.g, m.b) } } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(v.map((_, i) => i % 3 == 1 ? 1 : .15), 3)); return g })();
const bahanPakis = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), kelapa = bentukKelapa(), geoBatu = (() => { const g = new T.SphereGeometry(1, 16, 11), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = .78 + .4 * derau(P.getX(i) * 1.6 + 5, P.getY(i) * 1.6 + P.getZ(i) * 1.3 + 9); P.setXYZ(i, P.getX(i) * k, P.getY(i) * k * .8, P.getZ(i) * k) } g.computeVertexNormals(); return new Rakit(false).pasang(g, '#8f8a80').bentuk() })();
function baileo(r) { // rumah adat: panggung, tiang, atap rumbia tinggi
  r.pasang(kotak(9, .3, 6.4), '#8a5a34', 0, 1.15, 0); for (const x of [-4.1, -1.4, 1.4, 4.1]) for (const z of [-2.8, 2.8]) { r.pasang(tabung(.13, .15, 4.2, 8), '#6d4327', x, 2, z); r.pasang(kotak(.32, .4, .32), '#e2452f', x, 3.7, z) } for (const z of [-3, 3]) r.pasang(kotak(9, .1, .1), '#c98a4b', 0, 1.9, z); r.pasang(kotak(1.6, .25, .8), '#a9713f', 0, .8, 3.7); r.pasang(kotak(1.6, .25, .8), '#a9713f', 0, .35, 4.3);
  for (const s of [-1, 1]) { r.pasang(kotak(10.6, .22, 5), '#b08a4e', 0, 5.3, s * 1.95, s * .86); for (let i = 0; i < 5; i++) r.pasang(kotak(10.7, .1, .3), i % 2 ? '#c9a462' : '#94703c', 0, 6.85 - i * .72, s * (.55 + i * .63), s * .86) } r.pasang(kotak(11.2, .24, .3), '#6d4327', 0, 7.1, 0); for (const x of [-5.5, 5.5]) for (const s of [-1, 1]) r.pasang(kotak(.14, 1.7, .14), '#6d4327', x, 7.6, s * .4, s * .5);
}

/* ---------- rumput di tepi jalur, didaur ulang di sekitar pemain ---------- */
const rumput = (() => {
  const v = [], n = [], N = 7600; for (let i = 0; i < 5; i++) { const a = i * 1.9, x = Math.cos(i * 2.4) * .1, z = Math.sin(i * 2.4) * .1, c = Math.cos(a) * .035, d = Math.sin(a) * .035; v.push(x - c, 0, z - d, x + c, 0, z + d, x * 2.4, 1, z * 2.4); for (let q = 0; q < 3; q++) n.push(0, 1, 0) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uT = WAKTU; s.vertexShader = 'uniform float uT;varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position.y;transformed.x+=position.y*(sin(uT*2.4+instanceMatrix[3].x*.6+instanceMatrix[3].z*.3)*.14+.08);'); s.fragmentShader = 'varying float vH;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(.55,1.35,vH);').replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;') };
  const I = new T.InstancedMesh(g, m, N), o = new T.Object3D(), S = new Float32Array(N), w = new T.Color(), W = ['#7fae38', '#a3c444', '#5c9636', '#c6cf58'].map(c => new T.Color(c)); I.frustumCulled = false; I.receiveShadow = true; adegan.add(I); for (let i = 0; i < N; i++) I.setColorAt(i, w.copy(W[i % 4]).multiplyScalar(tetap(.8, 1.15)));
  const taruh = (i, s) => { S[i] = s; const u = (i % 2 ? 1 : -1) * (3 + Math.pow(Math.random(), 1.5) * 15), [x, y, z] = titikJalur(s, u), t = s > J.L - 48 + derau(s * .1, u) * 20 ? .001 : acak(.22, .62) * (Math.abs(u) < 3.7 ? .55 : 1); o.position.set(x, y - .03, z); o.rotation.y = acak(0, 6.3); o.scale.set(.7 + t, t, .7 + t); o.updateMatrix(); I.setMatrixAt(i, o.matrix) }, P = 76;
  return { I, isi(s) { for (let i = 0; i < N; i++) taruh(i, s - 8 + Math.random() * P); I.instanceMatrix.needsUpdate = true }, gerak(s) { let u = 0; for (let i = 0; i < I.count; i++) { if (S[i] < s - 8) { taruh(i, S[i] + P); u = 1 } else if (S[i] > s + P) { taruh(i, S[i] - P); u = 1 } } if (u) I.instanceMatrix.needsUpdate = true } };
})();

/* ---------- satu jalur lengkap ---------- */
function kainJudul(teks, w, h) { const [k, x] = kanvas(768, 128); x.fillStyle = '#e2452f'; x.fillRect(0, 0, 768, 64); x.fillStyle = '#fffaf0'; x.fillRect(0, 64, 768, 64); x.font = '92px "Lilita One",Impact,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = '#2a1a1c'; x.strokeText(teks, 384, 68); x.fillStyle = '#ffcf3f'; x.fillText(teks, 384, 68); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: petaK(k, 8), side: T.DoubleSide })); return m }
function bangunJalur(n) {
  if (J?.n == JALUR[n].n) return; if (J) { adegan.remove(J.G); J.G.traverse(o => { if (o.isMesh && !o.userData.bersama) o.geometry.dispose() }) }
  benih = JALUR[n].benih * 977; J = { ...JALUR[n], G: new T.Group(), ruas: [], papan: [], halangan: [], pala: [] }; const { L, G } = J; adegan.add(G); susunHalangan(); lereng(G);
  const bagian = s => s / L, bersama = m => { m.userData.bersama = true; return m }, bebas = (u, s) => !J.rumah.some(h => Math.abs(h[0] - s) < 9 && Math.abs(h[1] - u) < 9);
  J.rumah = []; for (let s = L * .6; s < L - 150; s += tetap(17, 25)) for (const q of [-1, 1]) if (tetap() < .78) J.rumah.push([s + tetap(-4, 4), q * tetap(12.5, 18), q]); J.rumah.push([L - 118, 19, 'gereja'], [L - 88, -21, 'masjid'], [L - 48, 17, 'baileo']);
  for (let s0 = -80; s0 < L + 20; s0 += 80) { // tanaman per ruas supaya yang jauh bisa dimatikan
    const R = new T.Group(), besar = [], ceng = [], smk = [], pks = [], klp = [], btu = []; R.s0 = s0; const taruh = (d, jml, a, b, k1, k2, dalam = .15) => { for (let i = 0; i < jml; i++) { const s = s0 + tetap(0, 80), u = (tetap() < .5 ? -1 : 1) * (a + Math.pow(tetap(), 1.4) * (b - a)); if (s > L - 12 || !bebas(u, s)) continue; const [x, y, z] = titikJalur(s, u); d.push([x, z, tetap(k1, k2), tetap(0, 6.3), y - dalam]) } }, q = bagian(s0 + 40);
    if (q < .36) { taruh(besar, 15, 9, 70, .8, 1.35, .4); taruh(ceng, 13, 6.5, 46, .8, 1.25); taruh(pks, 60, 3.7, 16, .7, 1.5, .02); taruh(smk, 14, 5, 40, .9, 1.7) }
    else if (q < .58) { taruh(besar, 5, 16, 90, .8, 1.2, .4); taruh(ceng, 7, 9, 60, .8, 1.2); taruh(smk, 16, 5, 50, .7, 1.5); taruh(btu, 7, 6, 40, .5, 1.7); taruh(pks, 18, 3.8, 14, .6, 1.1, .02) }
    else { taruh(besar, 6, 20, 80, .7, 1.1, .4); taruh(klp, q > .85 ? 13 : 8, 7.5, 46, .85, 1.3); taruh(smk, 13, 5, 34, .7, 1.3); taruh(ceng, 3, 10, 40, .7, 1) }
    if (besar.length) pohonBesar(R, besar); if (ceng.length) { bersama(tebar(R, bentukCengkih[0], ceng, BAHAN)); bersama(tebar(R, bentukCengkih[1], ceng, bahanDaun)) } if (smk.length) semak(R, smk); if (pks.length) bersama(tebar(R, bentukPakis, pks, bahanPakis, false)); if (klp.length) bersama(tebar(R, kelapa, klp)); if (btu.length) bersama(tebar(R, geoBatu, btu, BAHAN)); R.traverse(o => { if (o.isInstancedMesh) o.userData.bersama = true }); J.ruas.push(R); G.add(R);
  }
  for (const [s, u, j] of J.rumah) { const r = new Rakit(), arah = typeof j == 'number' ? -j * PI / 2 + tetap(-.2, .2) : j == 'gereja' ? -PI / 2 : PI / 2, W = [['#f3cf7a', '#d8562e'], ['#8fc1b5', '#c44a28'], ['#efc2a0', '#d8562e'], ['#f2dcae', '#3f7fa8']][Math.floor(tetap(0, 4))]; if (j == 'gereja') gereja(r, 0, 0, arah); else if (j == 'masjid') masjid(r, 0, 0, arah); else if (j == 'baileo') { baileo(r) } else rumah(r, 0, 0, arah, W[0], W[1], tetap(6, 8)); const [x, y, z] = titikJalur(s, u); r.pasang(kotak(j == 'masjid' || j == 'gereja' ? 13 : 8.4, 5, j == 'masjid' || j == 'gereja' ? 13 : 8.4), '#a39a86', 0, -2.5, 0); const m = r.jadi(); m.position.set(x, y + .12, z); if (j == 'baileo') m.rotation.y = -PI / 2 + .35; G.add(m); m.s0 = s - 40; J.ruas.push(m) }
  // halangan dan lompatan
  const r = new Rakit(), rb = new Rakit(false); for (const o of J.halangan) { const [x, y, z] = titikJalur(o.s, o.u), a = -sudut(o.s); if (o.j == 'batu') rb.pasang(geoBatu, o.w % 2 ? '#a49c8d' : '#8d8a86', x, y + o.r * .32, z, 0, o.s, 0, o.r, o.r * 1.05, o.r); else if (o.j == 'batang') { r.pasang(tabung(.27, .3, o.r * 2, 10), '#8a5a38', x, y + .2, z, 0, a, PI / 2); for (const q of [-1, 1]) r.pasang(tabung(.24, .24, .04, 10), '#e0b37a', x + q * Math.cos(a) * o.r, y + .2, z - q * Math.sin(a) * o.r, 0, a, PI / 2); r.pasang(new T.IcosahedronGeometry(.2, 1), '#6fa03c', x + .5, y + .44, z, 0, 0, 0, 1.8, .4, 1) } else { const g = new T.CircleGeometry(1, 22); g.rotateX(-PI / 2); r.pasang(g, '#4a2f1e', x, y + .05, z, Math.atan(tinggi(o.s - .5) - tinggi(o.s + .5)), a, 0, 1.45, 1, 2.2); r.pasang(g, '#7d99a0', x + .2, y + .065, z + .3, Math.atan(tinggi(o.s - .5) - tinggi(o.s + .5)), a, 0, .7, 1, 1) } }
  for (const o of J.papan) for (let i = 0; i < 11; i++) { const s = o.s - 5.5 + (i + .5) * .5, [x, , z] = titikJalur(s, o.u), y = tinggi(s) + lompatan(s, o.u), k = (tinggi(s + .24) + lompatan(s + .24, o.u) - tinggi(s - .24) - lompatan(s - .24, o.u)) / .48; r.pasang(kotak(3.1, .09, .47), i % 2 ? '#d9a05c' : '#c1843f', x, y, z, Math.atan(k), -sudut(s), 0, 1, 1, 1, .06); if (i % 3 == 1) for (const q of [-1.3, 1.3]) r.pasang(tabung(.07, .07, lompatan(s, o.u) + .5, 6), '#7a5138', x + q, y - lompatan(s, o.u) / 2 - .25, z) }
  for (const o of J.papan) for (const q of [-1, 1]) { const [x, y, z] = titikJalur(o.s, o.u + q * 1.75); r.pasang(tabung(.04, .04, 2.6, 6), '#e9dfb8', x, y + 1.3, z); r.pasang(kotak(.55, .36, .03), q > 0 ? '#e2452f' : '#ffcf3f', x + .28, y + 2.35, z) }
  // gapura bambu mulai dan finis
  for (const [s, teks] of [[6, J.n.toUpperCase()], [L, 'FINIS']]) { const [x, y, z] = titikJalur(s, 0); for (const q of [-4.2, 4.2]) { r.pasang(tabung(.12, .14, 5.6, 8), '#d8bd6d', x + q, y + 2.7, z); for (let i = 0; i < 6; i++) r.pasang(tabung(.16, .16, .06, 8), '#a88b43', x + q, y + .5 + i * .9, z) } r.pasang(tabung(.1, .1, 9, 8), '#d8bd6d', x, y + 5.3, z, 0, 0, PI / 2); const m = kainJudul(teks, 7.8, 1.3); m.position.set(x, y + 4.5, z); G.add(m) }
  { const [x, y, z] = titikJalur(L, 0); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) r.pasang(kotak(.5, .02, .5), (i + j) % 2 ? '#20262b' : '#fffaf0', x - 2.75 + i * .5, y + .04, z + j * .5) }
  for (let i = 0; i < 6; i++) { const [x, y, z] = titikJalur(L + 24, -22 + i * 9); perahu(r, x, y + .1, z + (i % 2) * 3, tetap(-.6, .6), ['#e2452f', '#2f86b5', '#f0b63a'][i % 3]) } for (let i = 0; i < 26; i++) for (const q of [-1, 1]) { const s = L - 44 + i * 1.7, [x, y, z] = titikJalur(s, q * 3.7); if (i % 2) r.pasang(kotak(.08, .8, .08), '#c98a4b', x, y + .4, z); r.pasang(kotak(.05, .16, 1.75), ['#e2452f', '#fffaf0', '#ffcf3f'][i % 3], x, y + .72, z) } G.add(r.jadi(), rb.jadi());
  const orang = []; for (let i = 0; i < 46; i++) { const q = i % 2 ? 1 : -1, s = L - 46 + i * 1.05, [x, y, z] = titikJalur(s, q * (4.6 + i % 3 * .7)); orang.push([x, z, -q * PI / 2 + tetap(-.3, .3), i % 5 == 4 ? .74 : tetap(.88, 1), y]) } for (const o of J.papan) for (let i = 0; i < 4; i++) { const q = i % 2 ? 1 : -1, [x, y, z] = titikJalur(o.s + 3 + i * 1.3, q * (4.9 + i * .2)); orang.push([x, z, -q * PI / 2, i == 3 ? .74 : .95, y]) } J.penonton = penonton(G, orang);
}
function susunHalangan() { // satu rintangan pada satu waktu, selalu ada jalan lewat
  const L = J.L; let s = 62, i = 0, lagi = 3; while (s < L - 75) { const k = tetap(); if (--lagi < 0) { lagi = 3 + Math.floor(tetap(0, 3)); const u = tetap(-.9, .9); J.papan.push({ s, u, h: tetap(1.15, 1.5) }); for (let q = 0; q < 4; q++) J.pala.push({ s: s + 4 + q * 3.2, u: u * .8, y: 2.3 + Math.sin((q + .7) / 4 * PI) * .9 }); s += 40 }
    else { const j = k < .5 ? 'batu' : k < .74 ? 'batang' : 'lumpur', u = j == 'batang' ? (tetap() < .5 ? -1 : 1) * tetap(0, 1.1) : tetap(-1.9, 1.9), r = j == 'batu' ? tetap(.55, .85) : j == 'batang' ? 1.9 : 1.35; J.halangan.push({ s, u, r, j, w: i++ }); if (tetap() < .6) { const v = j == 'batang' ? u : u > 0 ? u - 2.3 : u + 2.3; for (let q = 0; q < 3; q++) J.pala.push({ s: s - 3 + q * 3, u: jep(v, -2.2, 2.2), y: j == 'batang' ? .9 + (q == 1 ? .7 : 0) : .9 }) } s += J.rapat * tetap(.8, 1.25) } }
}
