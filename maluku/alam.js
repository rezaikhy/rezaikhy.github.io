/* Dasar bersama game Maluku: perakit bentuk, laut, langit, pohon, rumah, jembatan, tokoh, suara, kendali. */
const T = THREE, PI = Math.PI;
const jep = (v, a, b) => v < a ? a : v > b ? b : v, acak = (a, b) => a + Math.random() * (b - a), campur = (a, b, k) => a + (b - a) * k;
const $ = i => document.getElementById(i);
// acak tetap, supaya pemandangan selalu sama
let benih = 7; const tetap = (a = 0, b = 1) => { benih = (benih * 16807) % 2147483647; return a + benih / 2147483647 * (b - a) };
const WAKTU = { value: 0 };

/* ---------- perakit: banyak bentuk jadi satu mesh berwarna, supaya ringan ---------- */
class Rakit {
  constructor(datar = true) { this.p = []; this.n = []; this.c = []; this.datar = datar }
  pasang(g, warna, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, ragam = 0) {
    g = g.index ? g.toNonIndexed() : g.clone();
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz)));
    if (this.datar) g.computeVertexNormals();
    const c = new T.Color(warna), P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]) }
    for (let i = 0; i < P.length / 9; i++) { const k = 1 + tetap(-ragam, ragam); for (let j = 0; j < 3; j++) this.c.push(c.r * k, c.g * k, c.b * k) }
    return this;
  }
  bentuk() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return g }
  jadi(bayang = true) { const m = new T.Mesh(this.bentuk(), BAHAN); m.castShadow = bayang; m.receiveShadow = true; return m }
}
const BAHAN = new T.MeshLambertMaterial({ vertexColors: true });
const kotak = (a, b, c) => new T.BoxGeometry(a, b, c), tabung = (a, b, h, n = 8, buka = false) => new T.CylinderGeometry(a, b, h, n, 1, buka), bola = (r, n = 10, m = 8) => new T.SphereGeometry(r, n, m);

/* ---------- panggung ---------- */
function panggung(kanvas) {
  const ren = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
  const adegan = new T.Scene(), kam = new T.PerspectiveCamera(38, 1, .5, 1500);
  adegan.fog = new T.Fog('#c9dfe2', 90, 900);
  adegan.add(new T.HemisphereLight('#cfe6ff', '#8d8a5a', 1.55));
  const surya = new T.DirectionalLight('#ffe2b0', 3.1); surya.position.set(-26, 34, 24); surya.castShadow = true; surya.shadow.mapSize.set(2048, 2048); surya.shadow.bias = -.0006; surya.shadow.normalBias = .03;
  adegan.add(surya, surya.target);
  let rasio = Math.min(devicePixelRatio || 1, 1.75);
  const ukur = () => { ren.setPixelRatio(rasio); ren.setSize(innerWidth, innerHeight, false); kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix() };
  addEventListener('resize', ukur); ukur();
  // turunkan ketajaman bila perangkat tidak kuat
  let lambat = 0; const pantau = ms => { lambat = ms > 34 && ms < 200 ? lambat + 1 : Math.max(0, lambat - 2); if (lambat > 50 && rasio > .7) { rasio *= .82; lambat = 0; ukur(); return true } };
  return { ren, adegan, kam, surya, pantau };
}
function langit(adegan) {
  const m = new T.Mesh(new T.SphereGeometry(1200, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 a;void main(){a=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 a;void main(){float h=max(a.y,0.);vec3 c=mix(vec3(.80,.88,.87),vec3(.30,.60,.86),smoothstep(0.,.30,h));c=mix(c,vec3(.10,.32,.66),smoothstep(.25,.9,h));c+=vec3(.35,.18,.04)*pow(max(dot(a,normalize(vec3(-.75,.16,-.65))),0.),6.);gl_FragColor=vec4(c,1.);#include <colorspace_fragment>
}`.replace(';#inc', ';\n#inc') })); adegan.add(m);
  const r = new Rakit();
  for (let i = 0; i < 16; i++) { const x = -720 + i * 96 + tetap(-30, 30), y = tetap(95, 210), z = tetap(-820, -640); for (let j = 0; j < 6; j++) r.pasang(new T.IcosahedronGeometry(1, 1), '#ffffff', x + (j - 2.5) * 17 + tetap(-6, 6), y + tetap(-4, 7), z, 0, tetap(0, 3), 0, tetap(16, 26), tetap(8, 15), 14) }
  const a = new T.Mesh(r.bentuk(), new T.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: '#dfe9ee', emissiveIntensity: .8 })); adegan.add(a); return a;
}
/* laut: warna menurut jarak dari pantai (garis z = pantai), buih di tepi, kilau matahari */
function laut(adegan, pantai, y = -.7) {
  const g = new T.PlaneGeometry(2400, 1100, 90, 80); g.rotateX(-PI / 2); g.translate(0, 0, pantai + 12 - 550);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { t: WAKTU, p: { value: pantai } },
    vertexShader: `uniform float t;varying vec3 w;varying float d;void main(){vec4 q=modelMatrix*vec4(position,1.);q.y+=sin(q.x*.11+t*1.1)*.09+sin(q.z*.17+t*1.4)*.09;w=q.xyz;vec4 v=viewMatrix*q;d=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform float t,p;varying vec3 w;varying float d;
float h(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float e=p-w.z+n(vec2(w.x*.12,3.))*3.;
vec3 c=mix(vec3(.30,.78,.70),vec3(.04,.47,.56),smoothstep(0.,26.,e));c=mix(c,vec3(.02,.20,.37),smoothstep(20.,120.,e));
float r=n(w.xz*vec2(.35,1.1)+vec2(t*.35,t*.8))+.5*n(w.xz*vec2(.9,2.6)-vec2(t*.6,t*.5));c*=.86+.22*r;
float k=smoothstep(1.17,1.36,r)*smoothstep(400.,40.,d);c+=vec3(1.,.93,.75)*k*.55;
float b=sin(e*.75+t*.9+n(vec2(w.x*.3,t*.2))*2.6);c=mix(c,vec3(.97),smoothstep(.72,.98,b)*smoothstep(13.,0.,e)*.85);
c=mix(c,vec3(.60,.74,.77),smoothstep(90.,900.,d)*.85);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); m.position.y = y; adegan.add(m); return m;
}
/* deret bukit di seberang teluk */
function bukit(adegan, z, tinggi, lebar, warna, geser = 0) {
  const nx = 90, nz = 9, g = new T.PlaneGeometry(lebar, 190, nx, nz); g.rotateX(-PI / 2); const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), v = P.getZ(i) / 190 + .5, u = x * .009 + geser, pun = .45 + .3 * Math.sin(u * 1.3) + .2 * Math.sin(u * 3.1 + 1) + .1 * Math.sin(u * 7.7 + 2) + tetap(-.045, .045); P.setY(i, Math.max(0, Math.sin(Math.min(1, (1 - v) * 1.25) * PI / 2) * pun * tinggi + tetap(-1, 1) * tinggi * .025) - (v > .98 ? 4 : 0)); P.setX(i, x + tetap(-3, 3)) }
  const r = new Rakit(); r.pasang(g, warna, 0, -1, z, 0, 0, 0, 1, 1, 1, .13); const m = r.jadi(false); m.receiveShadow = false; adegan.add(m); return m;
}
/* Jembatan Merah Putih (bentuk disederhanakan): dua menara A dan kabel miring */
function jembatanMerahPutih(adegan, x, z, s = 1, putar = 0) {
  const r = new Rakit(), garis = [], G = new T.Group();
  r.pasang(kotak(330, 2, 13), '#d9dcdb', 0, 21, 0); r.pasang(kotak(330, 1, .6), '#f4f4f0', 0, 22.6, 6.4); r.pasang(kotak(330, 1, .6), '#f4f4f0', 0, 22.6, -6.4);
  for (let i = -5; i <= 5; i++) if (Math.abs(i) != 2) r.pasang(kotak(3, 24, 9), '#bfc5c4', i * 30, 9, 0);
  for (const a of [-60, 60]) {
    r.pasang(kotak(9, 9, 24), '#c6cbc9', a, 1, 0);
    for (const b of [-1, 1]) { r.pasang(kotak(3.4, 50, 3), '#f5f5f1', a, 25, b * 7.2, b * .13); r.pasang(kotak(3.6, 9, 3.2), '#cf2b2b', a, 45, b * 4.6, b * .13) }
    r.pasang(kotak(3.4, 24, 3.4), '#f5f5f1', a, 60, 0); r.pasang(kotak(3.8, 6, 3.8), '#cf2b2b', a, 74, 0);
    for (let k = 1; k <= 9; k++) for (const s of [-1, 1]) for (const b of [-6, 6]) garis.push(a, 52 + k * 2.2, 0, a + s * k * 6.1, 22, b);
  }
  G.add(r.jadi(false)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(garis, 3));
  G.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: '#f7f3e6' }))); G.position.set(x, -1, z); G.scale.setScalar(s); G.rotation.y = putar; adegan.add(G); return G;
}
/* ---------- tumbuhan ---------- */
function bentukKelapa() {
  const r = new Rakit(); let x = 0, y = 0;
  for (let i = 0; i < 7; i++) { const m = .05 + i * .045; r.pasang(tabung(.15 - i * .008, .19 - i * .009, 1.12, 7), i % 2 ? '#8a7356' : '#7b664c', x + Math.sin(m) * .5, y + .5, 0, 0, 0, -m); x += Math.sin(m) * 1.02; y += Math.cos(m) * 1.02 }
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * PI * 2 + tetap(-.15, .15), L = tetap(2.7, 3.5), naik = tetap(.25, .8), v = []; let q = [];
    for (let k = 0; k <= 6; k++) { const t = k / 6; q.push([t * L * (1 - t * .16), naik * t * 2 - t * t * (1.9 + naik), .06 + .5 * Math.sin(PI * Math.min(1, t * .92 + .08))]) }
    for (let k = 0; k < 6; k++) { const [a0, b0, w0] = q[k], [a1, b1, w1] = q[k + 1]; for (const s of [1, -1]) { const A = [a0, b0, 0], B = [a1, b1, 0], C = [a1 + .16, b1 - w1 * .55, s * w1], D = [a0 + .16, b0 - w0 * .55, s * w0]; v.push(...A, ...(s > 0 ? [...D, ...B] : [...B, ...D]), ...B, ...(s > 0 ? [...D, ...C] : [...C, ...D])) } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
    r.pasang(g, i % 3 ? '#5f9a3a' : '#7db04a', x, y, 0, 0, a, 0, 1, 1, 1, .14);
  }
  for (let i = 0; i < 5; i++) r.pasang(new T.IcosahedronGeometry(.17, 1), i % 2 ? '#a5802f' : '#6d8d33', x + Math.cos(i * 1.3) * .28, y - .22, Math.sin(i * 1.3) * .28);
  return r.bentuk();
}
const bahanAngin = (() => { const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uT = WAKTU; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fase=instanceMatrix[3].x*.7+instanceMatrix[3].z;float kuat=max(position.y-1.,0.);transformed.x+=sin(uT*1.1+fase)*.0045*kuat*kuat;transformed.y+=sin(uT*2.3+fase+position.x*1.7)*.05*step(5.5,position.y)*length(position.xz);') }; return m })();
function tebar(adegan, bentuk, titik, bahan = bahanAngin, bayang = true) { // titik: [x, z, skala, putar, y]
  const m = new T.InstancedMesh(bentuk, bahan, titik.length), o = new T.Object3D(); titik.forEach(([x, z, s = 1, p = 0, y = 0], i) => { o.position.set(x, y, z); o.rotation.set(0, p, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.castShadow = bayang; m.receiveShadow = true; m.frustumCulled = false; adegan.add(m); return m;
}
function bentukPohon(hijau = '#4f8a3c') { const r = new Rakit(); r.pasang(tabung(.16, .26, 2.6, 7), '#6c5238', 0, 1.3, 0); for (const [x, y, z, s] of [[0, 3.5, 0, 1.6], [1, 3, .3, 1.1], [-.9, 3.1, -.3, 1.2], [.2, 4.5, -.2, 1.1], [.1, 3, 1, 1]]) r.pasang(new T.IcosahedronGeometry(1, 1), hijau, x, y, z, 0, x, 0, s, s * .82, s, .13); return r.bentuk() }
const bentukRumput = () => { const r = new Rakit(); for (let i = 0; i < 6; i++) r.pasang(new T.ConeGeometry(.035, .34, 3), i % 2 ? '#7fa545' : '#5f8f39', tetap(-.13, .13), .15, tetap(-.13, .13), tetap(-.35, .35), i, tetap(-.35, .35)); return r.bentuk() };

/* ---------- kampung ---------- */
function rumah(r, x, z, putar, dinding, atap, l = 7, d = 6) {
  const M = (g, w, a, b, c, rx = 0, rz = 0, rag = 0) => { const s = Math.sin(putar), k = Math.cos(putar); r.pasang(g, w, x + a * k + c * s, b, z - a * s + c * k, rx, putar, rz, 1, 1, 1, rag) };
  M(kotak(l, .4, d), '#a9a394', 0, .2, 0); M(kotak(l - .3, 2.8, d - .3), dinding, 0, 1.8, 0);
  const t = 1.7, m = Math.atan2(t, d / 2 + .5), p = Math.hypot(t, d / 2 + .5);
  for (const s of [-1, 1]) { M(kotak(l + 1, .1, p), atap, 0, 3.15 + t / 2, s * (d / 4 + .25), s * m, 0, .05); for (let i = 0; i < 9; i++) M(kotak(.07, .06, p), new T.Color(atap).multiplyScalar(.72), -l / 2 + i * l / 8, 3.23 + t / 2, s * (d / 4 + .25), s * m) }
  const seg = new T.BufferGeometry(); seg.setAttribute('position', new T.Float32BufferAttribute([0, 0, -d / 2 + .1, 0, 0, d / 2 - .1, 0, t - .15, 0, .01, 0, d / 2 - .1, .01, 0, -d / 2 + .1, .01, t - .15, 0], 3)); seg.computeVertexNormals();
  for (const s of [-1, 1]) M(seg, dinding, s * (l / 2 - .16), 3.2, 0);
  // teras, pintu, jendela
  M(kotak(l + .6, .08, 2.2), atap, 0, 2.95, d / 2 + .9, .12); for (const a of [-l / 2 + .2, 0, l / 2 - .2]) M(kotak(.14, 2.8, .14), '#f3efe2', a, 1.5, d / 2 + 1.7); M(kotak(l, .3, 2), '#b7b1a1', 0, .15, d / 2 + .9);
  M(kotak(1, 2.1, .1), '#6a4428', 0, 1.45, d / 2 - .1); for (const a of [-l * .3, l * .3]) { M(kotak(1.3, 1.2, .1), '#f3efe2', a, 1.9, d / 2 - .12); M(kotak(1.05, .95, .12), '#37505a', a, 1.9, d / 2 - .1) }
}
function gereja(r, x, z, p = 0) {
  const M = (g, w, a, b, c, rx = 0, ry = 0, rz = 0) => { const s = Math.sin(p), k = Math.cos(p); r.pasang(g, w, x + a * k + c * s, b, z - a * s + c * k, rx, p + ry, rz) };
  M(kotak(8, 5, 13), '#f6f3ea', 0, 2.5, 0); for (const s of [-1, 1]) { M(kotak(5.6, .15, 14), '#b4472f', s * 2.15, 6.35, 0, 0, 0, -s * .62); for (let i = -2; i <= 2; i++) M(kotak(.12, 2, .9), '#4a7f9a', s * 4.02, 2.8, i * 2.4) }
  M(kotak(3.2, 10, 3.2), '#fbf9f2', 0, 5, 7); M(new T.ConeGeometry(2.5, 4.4, 4), '#b4472f', 0, 12.2, 7, 0, PI / 4); M(kotak(.2, 2, .2), '#fbf9f2', 0, 15.2, 7); M(kotak(1.1, .2, .2), '#fbf9f2', 0, 15.5, 7); M(kotak(1.5, 2.6, .2), '#6a4428', 0, 1.3, 8.62); M(tabung(.75, .75, .2, 14), '#4a7f9a', 0, 7.6, 8.62, PI / 2);
}
function masjid(r, x, z, p = 0) {
  const M = (g, w, a, b, c, rx = 0, ry = 0, rz = 0) => { const s = Math.sin(p), k = Math.cos(p); r.pasang(g, w, x + a * k + c * s, b, z - a * s + c * k, rx, p + ry, rz) };
  M(kotak(10, 4.6, 10), '#f3f2e6', 0, 2.3, 0); M(kotak(10.8, .4, 10.8), '#3c8d6a', 0, 4.7, 0); M(tabung(3.1, 3.1, 1.4, 14), '#f3f2e6', 0, 5.5, 0); M(new T.SphereGeometry(3.3, 16, 9, 0, PI * 2, 0, PI / 2), '#2f9b74', 0, 6.1, 0); M(new T.ConeGeometry(.16, 1.7, 6), '#e6c45a', 0, 10.1, 0);
  for (let i = -1; i <= 1; i++) { M(kotak(1.7, 2.5, .2), '#2c6f58', i * 3, 1.5, 5.02); M(new T.CylinderGeometry(.85, .85, .2, 14), '#2c6f58', i * 3, 2.75, 5.02, PI / 2) }
  M(tabung(.8, 1, 12, 10), '#f7f6ee', 6.4, 6, 3.5); M(tabung(1.35, 1.35, .35, 10), '#3c8d6a', 6.4, 10, 3.5); M(new T.SphereGeometry(1, 12, 7, 0, PI * 2, 0, PI / 2), '#2f9b74', 6.4, 12, 3.5); M(new T.ConeGeometry(.1, 1.2, 6), '#e6c45a', 6.4, 13.5, 3.5);
}
function perahu(r, x, y, z, p, warna) { // perahu semang (bercadik)
  const M = (g, w, a, b, c, rx = 0, rz = 0) => { const s = Math.sin(p), k = Math.cos(p); r.pasang(g, w, x + a * k + c * s, y + b, z - a * s + c * k, rx, p, rz) };
  M(kotak(4.4, .5, .8), warna, 0, .35, 0); M(kotak(4.1, .12, .55), '#4b3727', 0, .58, 0); for (const s of [-1, 1]) { M(new T.ConeGeometry(.42, 1.5, 4), warna, s * 2.8, .5, 0, 0, -s * 1.35); M(tabung(.06, .06, 4.4, 6), '#d3b777', 0, .1, s * 1.7, 0, PI / 2); M(tabung(.04, .04, 3.6, 5), '#b7975a', s * 1.1, .62, 0, PI / 2) } M(kotak(4.42, .1, .84), '#f4efe0', 0, .52, 0);
}

/* ---------- tokoh ---------- */
const KULIT = ['#6f4a33', '#7d553a', '#5d3c29', '#8d6243'];
class Orang {
  constructor({ baju = '#d63a2f', celana = '#f2efe4', kulit = KULIT[0], rambut = 0, kaus = true, nomor = 0, sepatu = 0, tinggi = 1 } = {}) {
    const g = this.g = new T.Group(), S = this.s = {}, sendi = (induk, x, y, z, isi) => { const o = new T.Group(); o.position.set(x, y, z); const r = new Rakit(false); isi(r); const m = r.jadi(); o.add(m); induk.add(o); return o };
    const kain = kaus ? baju : kulit;
    this.tubuh = new T.Group(); g.add(this.tubuh);
    S.pinggul = sendi(this.tubuh, 0, .9, 0, r => { r.pasang(bola(.17, 12, 8), celana, 0, 0, 0, 0, 0, 0, 1.02, .74, .78) });
    S.dada = sendi(S.pinggul, 0, .06, 0, r => {
      r.pasang(tabung(.2, .155, .4, 12), kain, 0, .22, 0, 0, 0, 0, 1, 1, .68); r.pasang(bola(.2, 12, 8), kain, 0, .42, 0, 0, 0, 0, 1.06, .46, .7); r.pasang(tabung(.058, .07, .13, 8), kulit, 0, .53, 0);
      if (kaus) r.pasang(kotak(.16, .19, .012), '#fffdf2', 0, .28, -.135, .06); else r.pasang(bola(.1, 8, 6), kulit, 0, .33, .06, 0, 0, 0, 1.5, .8, .8);
    });
    S.kepala = sendi(S.dada, 0, .62, 0, r => {
      r.pasang(bola(.112, 14, 10), kulit, 0, .09, 0, 0, 0, 0, .92, 1.12, 1); r.pasang(bola(.06, 8, 6), kulit, 0, .015, .045, 0, 0, 0, 1.05, .7, 1); r.pasang(bola(.02, 6, 5), kulit, 0, .08, .115, 0, 0, 0, 1, 1.1, 1);
      for (const s of [-1, 1]) { r.pasang(bola(.024, 6, 5), kulit, s * .105, .085, 0); r.pasang(bola(.018, 6, 5), '#fbf8f0', s * .042, .112, .094, 0, 0, 0, 1, .7, .5); r.pasang(bola(.01, 6, 5), '#17110d', s * .042, .112, .104); r.pasang(kotak(.042, .009, .012), '#1b1310', s * .043, .137, .101, 0, 0, s * -.1) }
      r.pasang(kotak(.05, .009, .01), '#4a2a20', 0, .035, .101);
      if (rambut < 3) for (let i = 0; i < 26; i++) { const a = i * 2.4, h = 1 - i / 26 * 1.02, q = Math.sqrt(Math.max(0, 1 - h * h)), z = Math.sin(a) * q; if (z > .55 && h < .5) continue; r.pasang(new T.IcosahedronGeometry(.036 + rambut * .009, 0), '#1a1311', Math.cos(a) * q * .1, .115 + h * .105, z * .105 - .008, a, i, 0) }
      else r.pasang(new T.SphereGeometry(.12, 12, 7, 0, PI * 2, 0, PI * .5), '#1a1311', 0, .105, -.012, -.2);
    });
    for (const s of [-1, 1]) {
      const k = s < 0 ? 'k' : 'n';
      S['bahu' + k] = sendi(S.dada, s * .225, .42, 0, r => { r.pasang(bola(.068, 8, 6), kain, 0, -.01, 0); r.pasang(tabung(.05, .04, .27, 8), kulit, 0, -.14, 0); if (kaus) r.pasang(tabung(.064, .078, .16, 9), baju, 0, -.075, 0) });
      S['siku' + k] = sendi(S['bahu' + k], 0, -.27, 0, r => { r.pasang(bola(.042, 7, 5), kulit); r.pasang(tabung(.04, .029, .24, 8), kulit, 0, -.12, 0); r.pasang(bola(.042, 7, 5), kulit, 0, -.27, .005, 0, 0, 0, .8, 1.25, .95) });
      S['paha' + k] = sendi(S.pinggul, s * .092, -.03, 0, r => { r.pasang(tabung(.082, .056, .42, 9), kulit, 0, -.2, 0); r.pasang(tabung(.098, .118, .27, 10), celana, 0, -.11, 0); r.pasang(tabung(.119, .119, .025, 10), baju, 0, -.235, 0) });
      S['lutut' + k] = sendi(S['paha' + k], 0, -.42, 0, r => { r.pasang(bola(.057, 8, 6), kulit); r.pasang(tabung(.056, .034, .4, 8), kulit, 0, -.2, 0); r.pasang(bola(.055, 7, 5), kulit, 0, -.12, -.02, 0, 0, 0, .9, 1.7, .9); r.pasang(bola(.05, 8, 6), sepatu || kulit, 0, -.415, .05, 0, 0, 0, .82, .62, 1.9) });
    }
    g.scale.setScalar(tinggi); this.f = acak(0, 6); this.k = {};
  }
  /* gaya: {laju, tendang 0..1, tekel, jatuh, selam (-1..1), senang, tangan} */
  gerak(dt, q = {}) {
    const S = this.s, v = q.laju || 0, A = jep(v / 6.2, 0, 1), f = this.f += dt * (v > .3 ? 5 + v * 1.45 : 1.8), t = {};
    const diam = 1 - Math.min(1, A * 5), nap = Math.sin(f) * diam;
    t.y = .9 - diam * .012 + Math.abs(Math.cos(f)) * A * .055 - A * .035; t.miring = .06 + A * .22; t.rx = t.rz = 0; t.kepala = -.05 - A * .12; t.putar = Math.sin(f) * A * .22;
    for (const [k, s] of [['k', 1], ['n', -1]]) { const a = Math.sin(f) * s, b = Math.cos(f) * s; t['paha' + k] = -a * A * .95 - A * .16 - diam * .06; t['lutut' + k] = A * (.3 + 1.25 * Math.max(0, b)) + diam * .12; t['bahu' + k] = a * A * .95 + nap * .03; t['siku' + k] = -(.22 + A * 1.15); t['buka' + k] = (k == 'k' ? -1 : 1) * (.1 + diam * .05 + A * .08) }
    if (q.tendang > 0) { const u = 1 - q.tendang, m = u < .35 ? campur(0, 1, u / .35) : campur(1, -1.35, jep((u - .35) / .3, 0, 1)) * (1 - jep((u - .75) / .25, 0, 1)); t.pahan = m; t.lututn = u < .4 ? 1.3 * u / .4 : .15; t.bahuk = -m * .9; t.bukak = -.7; t.bahun = m * .7; t.miring = .12 - m * .16 }
    if (q.lempar > 0) { const u = 1 - q.lempar, a = u < .4 ? -2.7 : campur(-2.7, -1, (u - .4) / .6); t.bahuk = t.bahun = a; t.sikuk = t.sikun = u < .4 ? -.8 : -.2 }
    if (q.pegang) { t.bahuk = t.bahun = -.95; t.sikuk = t.sikun = -.9; t.bukak = .22; t.bukan = -.22 }
    if (q.siaga) { t.y -= .1; t.miring = .28; t.pahak -= .42; t.pahan -= .42; t.lututk += .72; t.lututn += .72; t.bahuk = t.bahun = -.55; t.bukak = -.5; t.bukan = .5; t.sikuk = t.sikun = -.7 }
    if (q.senang) { const l = Math.abs(Math.sin(this.f * 3.2)); t.y += l * .22; t.bahuk = -2.8 + l * .3; t.bahun = -2.8 - l * .3; t.sikuk = t.sikun = -.25; t.bukak = -.3; t.bukan = .3; t.kepala = -.3; t.miring = -.06 }
    if (q.sedih) { t.kepala = .5; t.miring = .25; t.bahuk = t.bahun = -.7; t.sikuk = t.sikun = -1.5; t.bukak = .35; t.bukan = -.35 }
    if (q.tekel > 0) { t.rx = -1.12; t.y = .3; t.pahan = -.45; t.lututn = .05; t.pahak = -.9; t.lututk = 1.7; t.bahuk = .7; t.bahun = .9; t.miring = .55; t.kepala = .35 }
    if (q.jatuh > 0) { const u = Math.min(1, q.jatuh * 3); t.rx = 1.42 * u; t.y = campur(.9, .2, u); t.pahak = .1; t.pahan = -.35; t.lututn = .8; t.bahuk = t.bahun = -2.3; t.miring = 0; t.kepala = -.5 }
    if (q.selam) { t.rz = -q.selam * 1.3; t.y = campur(.9, q.tinggi ?? .75, .9); t.bahuk = t.bahun = -2.9; t.sikuk = t.sikun = -.1; t.pahak = .15; t.pahan = -.4; t.lututk = .3; t.lututn = .7; t.miring = 0; t.kepala = -.2 }
    // gerak dilunakkan supaya pergantian pose tidak patah
    const h = 1 - Math.exp(-dt * (q.tendang > 0 || q.tekel > 0 ? 30 : 17)); for (const i in t) this.k[i] = campur(this.k[i] ?? t[i], t[i], h); const c = this.k;
    this.tubuh.rotation.set(c.rx, 0, c.rz); S.pinggul.position.y = c.y; if (c.rx < -.2 || c.rx > .2) S.pinggul.position.y = c.y; S.pinggul.rotation.y = c.putar * .6; S.dada.rotation.set(c.miring, -c.putar * 1.5, 0); S.kepala.rotation.set(c.kepala - c.miring * .4, c.putar, 0);
    for (const k of ['k', 'n']) { S['paha' + k].rotation.x = c['paha' + k]; S['lutut' + k].rotation.x = Math.max(0, c['lutut' + k]); S['bahu' + k].rotation.set(c['bahu' + k], 0, c['buka' + k]); S['siku' + k].rotation.x = c['siku' + k] }
  }
}
/* penonton: satu bentuk berdiri, banyak salinan yang bisa melompat */
function penonton(adegan, titik) {
  const macam = 6, isi = Array.from({ length: macam }, () => []); titik.forEach((p, i) => isi[i % macam].push(p));
  const BAJU = ['#e2b23a', '#3e7fb8', '#e6e0d0', '#c9463a', '#4d9466', '#8a5aa0'];
  const rupa = senang => isi.map((daftar, i) => { const o = new Orang({ baju: BAJU[i], celana: ['#39424e', '#6a5a46', '#8e2f2a'][i % 3], kulit: KULIT[i % 4], rambut: i % 4, tinggi: 1 }); o.k = {}; o.gerak(1, senang ? { senang: 1 } : {}); o.g.updateMatrixWorld(true); const r = new Rakit(false); o.g.traverse(m => { if (m.isMesh) { const g = m.geometry.clone().applyMatrix4(m.matrixWorld); r.p.push(...g.attributes.position.array); r.n.push(...g.attributes.normal.array); r.c.push(...g.attributes.color.array) } }); const m = new T.InstancedMesh(r.bentuk(), BAHAN, daftar.length); m.castShadow = true; m.frustumCulled = false; adegan.add(m); return m });
  const o = new T.Object3D(), biasa = rupa(false), ramai = rupa(true);
  return (t, riuh) => biasa.forEach((x, i) => { const angkat = riuh > .16 + i % 3 * .1, m = angkat ? ramai[i] : x; x.visible = !angkat; ramai[i].visible = angkat; isi[i].forEach(([x, z, arah = 0, s = 1, y = 0], j) => { const f = t * (5 + j % 3) + j * 1.7 + i; o.position.set(x, y + Math.max(0, Math.sin(f)) * riuh * .38 + .0, z); o.rotation.set(0, arah + Math.sin(t * .6 + j) * .15, Math.sin(f * .5) * .04 * (1 + riuh)); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(j, o.matrix) }); m.instanceMatrix.needsUpdate = true });
}

/* ---------- suara, semuanya disintesis ---------- */
const Bunyi = {
  ac: null, bisu: false,
  buka() { if (this.ac) return void this.ac.resume?.(); try { const ac = this.ac = new (window.AudioContext || webkitAudioContext)(); this.u = ac.createGain(); this.u.gain.value = this.bisu ? 0 : .9; const k = ac.createDynamicsCompressor(); this.u.connect(k); k.connect(ac.destination); const n = ac.sampleRate * 3, b = this.derau = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.latar() } catch { this.ac = null } },
  setBisu(b) { this.bisu = b; if (this.ac) this.u.gain.setTargetAtTime(b ? 0 : .9, this.ac.currentTime, .05) },
  desis(tipe, f, q, kuat, lama, tunda = 0, f2 = f, serang = .003) { const a = this.ac; if (!a) return; const t = a.currentTime + tunda, s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.derau; s.loop = true; l.type = tipe; l.Q.value = q; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(f2, t + lama); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(kuat, t + serang); g.gain.exponentialRampToValueAtTime(.0001, t + lama); s.connect(l); l.connect(g); g.connect(this.u); s.start(t, Math.random() * 2); s.stop(t + lama + .05) },
  nada(f1, f2, kuat, lama, tunda = 0, tipe = 'sine') { const a = this.ac; if (!a) return; const t = a.currentTime + tunda, o = a.createOscillator(), g = a.createGain(); o.type = tipe; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + lama); g.gain.setValueAtTime(kuat, t); g.gain.exponentialRampToValueAtTime(.0001, t + lama); o.connect(g); g.connect(this.u); o.start(t); o.stop(t + lama + .02) },
  tendang(k = 1) { this.nada(170, 55, .55 * k, .13); this.desis('lowpass', 1500, .6, .42 * k, .07, 0, 300) },
  sentuh() { this.nada(140, 70, .13, .07); this.desis('lowpass', 800, .5, .09, .05) },
  pantul(k = 1) { this.nada(190, 85, .3 * k, .12); this.desis('bandpass', 700, 1, .16 * k, .06) },
  bambu() { this.nada(620, 540, .3, .16, 0, 'triangle'); this.nada(1180, 1090, .14, .1); this.desis('bandpass', 1400, 3, .3, .06) },
  jaring() { this.desis('bandpass', 3200, .8, .22, .32, 0, 1300, .03) },
  gesek() { this.desis('bandpass', 1500, .7, .3, .45, 0, 500, .04) },
  peluit(n = 1) { const a = this.ac; if (!a) return; for (let i = 0; i < n; i++) { const t = a.currentTime + i * .32, L = i == n - 1 ? .55 : .2, g = a.createGain(), m = a.createOscillator(), mg = a.createGain(); m.type = 'sine'; m.frequency.value = 38; mg.gain.value = 130; m.connect(mg); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.085, t + .02); g.gain.setValueAtTime(.085, t + L - .05); g.gain.linearRampToValueAtTime(.0001, t + L); for (const f of [2960, 3110]) { const o = a.createOscillator(); o.frequency.value = f; mg.connect(o.frequency); o.connect(g); o.start(t); o.stop(t + L) } m.start(t); m.stop(t + L); g.connect(this.u); this.desis('bandpass', 3000, 3, .05, L, i * .32) } },
  tifa(pola = 'D.dD.dDd', ulang = 1) { [...pola.repeat(ulang)].forEach((c, i) => { if (c == '.') return; const k = c == 'D' ? 1 : .55; this.nada(c == 'D' ? 150 : 235, c == 'D' ? 78 : 170, .5 * k, .22, i * .13); this.desis('bandpass', c == 'D' ? 500 : 1500, 1.2, .2 * k, .05, i * .13) }) },
  sorak(k = 1) { this.desis('bandpass', 900, .7, .5 * k, 2.6, 0, 700, .25); this.desis('bandpass', 1700, 1.4, .25 * k, 2.1, .05, 1300, .2); for (let i = 0; i < 9 * k; i++) { const f = acak(330, 720); this.nada(f, f * acak(1.1, 1.35), .02, acak(.4, 1), acak(0, 1), 'sawtooth') } },
  keluh() { this.desis('bandpass', 620, 1, .28, 1.1, 0, 330, .1) },
  latar() { const a = this.ac; const buat = (f, q, kuat, laju, ayun) => { const s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(), o = a.createOscillator(), og = a.createGain(); s.buffer = this.derau; s.loop = true; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; g.gain.value = kuat; o.frequency.value = laju; og.gain.value = ayun; o.connect(og); og.connect(g.gain); s.connect(l); l.connect(g); g.connect(this.u); s.start(); o.start(); return g }; buat(420, .4, .045, .11, .03); this.massa = buat(760, .7, .03, .35, .008) },
};

/* ---------- kendali: papan ketik dan sentuh ---------- */
function kendali({ tombol, analog, area }) {
  const K = {}, J = { x: 0, y: 0, id: null }, turun = {}, lepas = {}, tekan = {}, peta = {};
  for (const [nama, kunci] of Object.entries(tombol)) for (const k of kunci) peta[k] = nama;
  const mulai = n => { if (!tekan[n]) { tekan[n] = 1; turun[n] = 1 } }, akhir = n => { if (tekan[n]) { tekan[n] = 0; lepas[n] = 1 } };
  addEventListener('keydown', e => { if (/^(Arrow|Space)/.test(e.code) && e.target.tagName != 'BUTTON') e.preventDefault(); K[e.code] = 1; if (!e.repeat && peta[e.code]) mulai(peta[e.code]) });
  addEventListener('keyup', e => { K[e.code] = 0; if (peta[e.code]) akhir(peta[e.code]) });
  addEventListener('blur', () => { for (const k in K) K[k] = 0; for (const n in tekan) tekan[n] = 0; J.id = null; J.x = J.y = 0; analog.hidden = true });
  for (const b of document.querySelectorAll('[data-t]')) { const n = b.dataset.t; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); mulai(n) }); for (const x of ['pointerup', 'pointercancel']) b.addEventListener(x, () => akhir(n)) }
  area.addEventListener('pointerdown', e => { if (e.pointerType == 'mouse' || J.id !== null || e.clientX > innerWidth * .6) return; J.id = e.pointerId; J.ox = e.clientX; J.oy = e.clientY; area.setPointerCapture(e.pointerId); analog.hidden = false; analog.style.left = J.ox + 'px'; analog.style.top = J.oy + 'px'; analog.firstElementChild.style.transform = '' });
  area.addEventListener('pointermove', e => { if (e.pointerId !== J.id) return; let x = e.clientX - J.ox, y = e.clientY - J.oy; const d = Math.hypot(x, y), m = 52; if (d > m) { x *= m / d; y *= m / d } J.x = x / m; J.y = y / m; analog.firstElementChild.style.transform = `translate(${x}px,${y}px)` });
  for (const x of ['pointerup', 'pointercancel']) area.addEventListener(x, e => { if (e.pointerId === J.id) { J.id = null; J.x = J.y = 0; analog.hidden = true } });
  return {
    arah() { let x = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0), y = (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0); if (x || y) { const d = Math.hypot(x, y); return { x: x / d, y: y / d } } return Math.hypot(J.x, J.y) > .16 ? { x: J.x, y: J.y } : { x: 0, y: 0 } },
    tekan, ambil(n) { const v = turun[n]; turun[n] = 0; return !!v }, lepas(n) { const v = lepas[n]; lepas[n] = 0; return !!v }, bersih() { for (const n in turun) turun[n] = 0; for (const n in lepas) lepas[n] = 0 },
  };
}
