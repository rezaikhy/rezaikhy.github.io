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
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.toneMapping = T.NoToneMapping;
  const adegan = new T.Scene(), kam = new T.PerspectiveCamera(38, 1, .5, 1500);
  adegan.fog = new T.Fog('#c9dfe2', 90, 900);
  adegan.add(new T.HemisphereLight('#c3d3ff', '#a89a6a', 1.5));
  const surya = new T.DirectionalLight('#ffe3b0', 2.75); surya.position.set(-26, 34, 24); surya.castShadow = true; surya.shadow.mapSize.set(2048, 2048); surya.shadow.bias = -.0006; surya.shadow.normalBias = .03;
  adegan.add(surya, surya.target);
  let rasio = Math.min(devicePixelRatio || 1, 1.75);
  const ukur = () => { ren.setPixelRatio(rasio); ren.setSize(innerWidth, innerHeight, false); kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix() };
  addEventListener('resize', ukur); ukur();
  // turunkan ketajaman bila perangkat tidak kuat
  let lambat = 0; const pantau = ms => { lambat = ms > 34 && ms < 200 ? lambat + 1 : Math.max(0, lambat - 2); if (lambat > 50 && rasio > .7) { rasio *= .82; lambat = 0; ukur(); return true } };
  return { ren, adegan, kam, surya, pantau };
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
  for (let i = 0; i < 15; i++) {
    const a = i / 15 * PI * 2 * 2.6 + tetap(-.15, .15), L = tetap(2.9, 3.7), naik = 1.15 - i * .085, v = [], N = 17, q = t => [t * L * (1 - t * .2), naik * t * 2 - t * t * (1.55 + naik)];
    for (let k = 0; k < N; k++) { const t = k / N, [a0, b0] = q(t), [a1, b1] = q((k + 1) / N), [a2, b2] = q(Math.min(1, t + .16)), w = .1 + .78 * Math.sin(PI * Math.min(1, t * .86 + .13)); v.push(a0, b0 + .025, .02, a0, b0 + .025, -.02, a1, b1 + .02, 0); for (const s of [1, -1]) { const A = [a0, b0, 0], B = [a1, b1, 0], C = [a2 + .22, b2 - w * tetap(.42, .7), s * w]; v.push(...A, ...(s > 0 ? [...C, ...B] : [...B, ...C])) } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
    r.pasang(g, ['#3f8436', '#6aa83c', '#a4c648'][i % 3], x, y, 0, 0, a, 0, 1, 1, 1, .16);
  }
  for (let i = 0; i < 5; i++) r.pasang(new T.IcosahedronGeometry(.17, 1), i % 2 ? '#a5802f' : '#6d8d33', x + Math.cos(i * 1.3) * .28, y - .22, Math.sin(i * 1.3) * .28);
  return r.bentuk();
}
const bahanAngin = (() => { const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uT = WAKTU; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fase=instanceMatrix[3].x*.7+instanceMatrix[3].z;float kuat=max(position.y-1.,0.);transformed.x+=sin(uT*1.1+fase)*.0045*kuat*kuat;transformed.y+=sin(uT*2.3+fase+position.x*1.7)*.05*step(5.5,position.y)*length(position.xz);') }; return m })();
function tebar(adegan, bentuk, titik, bahan = bahanAngin, bayang = true) { // titik: [x, z, skala, putar, y]
  const m = new T.InstancedMesh(bentuk, bahan, titik.length), o = new T.Object3D(); titik.forEach(([x, z, s = 1, p = 0, y = 0], i) => { o.position.set(x, y, z); o.rotation.set(0, p, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.castShadow = bayang; m.receiveShadow = true; m.frustumCulled = false; adegan.add(m); return m;
}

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
  const K = {}, J = { x: 0, y: 0, id: null }, turun = {}, lepas = {}, tekan = {}, peta = {}, geser = {};
  for (const [nama, kunci] of Object.entries(tombol)) for (const k of kunci) peta[k] = nama;
  const mulai = n => { if (!tekan[n]) { tekan[n] = 1; turun[n] = 1 } }, akhir = n => { if (tekan[n]) { tekan[n] = 0; lepas[n] = 1 } };
  addEventListener('keydown', e => { if (/^(Arrow|Space)/.test(e.code) && e.target.tagName != 'BUTTON') e.preventDefault(); K[e.code] = 1; if (!e.repeat && peta[e.code]) mulai(peta[e.code]) });
  addEventListener('keyup', e => { K[e.code] = 0; if (peta[e.code]) akhir(peta[e.code]) });
  addEventListener('blur', () => { for (const k in K) K[k] = 0; for (const n in tekan) tekan[n] = 0; J.id = null; J.x = J.y = 0; analog.hidden = true });
  for (const b of document.querySelectorAll('[data-t]')) { const n = b.dataset.t; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); geser[n] = { x: 0, y: 0, ox: e.clientX, oy: e.clientY }; mulai(n) }); b.addEventListener('pointermove', e => { const q = geser[n]; if (q && tekan[n]) { q.x = e.clientX - q.ox; q.y = e.clientY - q.oy } }); for (const x of ['pointerup', 'pointercancel']) b.addEventListener(x, () => akhir(n)) }
  area.addEventListener('pointerdown', e => { if (e.pointerType == 'mouse' || J.id !== null || e.clientX > innerWidth * .6) return; J.id = e.pointerId; J.ox = e.clientX; J.oy = e.clientY; area.setPointerCapture(e.pointerId); analog.hidden = false; analog.style.left = J.ox + 'px'; analog.style.top = J.oy + 'px'; analog.firstElementChild.style.transform = '' });
  area.addEventListener('pointermove', e => { if (e.pointerId !== J.id) return; let x = e.clientX - J.ox, y = e.clientY - J.oy; const d = Math.hypot(x, y), m = 52; if (d > m) { x *= m / d; y *= m / d } J.x = x / m; J.y = y / m; analog.firstElementChild.style.transform = `translate(${x}px,${y}px)` });
  for (const x of ['pointerup', 'pointercancel']) area.addEventListener(x, e => { if (e.pointerId === J.id) { J.id = null; J.x = J.y = 0; analog.hidden = true } });
  return {
    arah() { let x = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0), y = (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0); if (x || y) { const d = Math.hypot(x, y); return { x: x / d, y: y / d } } return Math.hypot(J.x, J.y) > .16 ? { x: J.x, y: J.y } : { x: 0, y: 0 } },
    tekan, geser, ambil(n) { const v = turun[n]; turun[n] = 0; return !!v }, lepas(n) { const v = lepas[n]; lepas[n] = 0; return !!v }, bersih() { for (const n in turun) turun[n] = 0; for (const n in lepas) lepas[n] = 0 },
  };
}
