// Membuat data DUMMY (fiktif, acak dengan seed tetap) lalu mengenkripsinya untuk demo dashboard.
// Jalankan: node build_data.mjs   -> menghasilkan data.enc.json
// Login demo: demo / demo2026 (sengaja ditampilkan di halaman login).
import { webcrypto as crypto } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert';

const USER = 'demo', PASS = 'demo2026', ITER = 600000;

let s = 20261211; // seed tetap -> data sama setiap build
const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = a => a[Math.floor(rnd() * a.length)];
const between = (a, b) => a + rnd() * (b - a);

const AREAS = ['Area Utara', 'Area Selatan', 'Area Timur', 'Area Barat'];
const KATA1 = ['Sinar', 'Maju', 'Berkah', 'Cahaya', 'Mitra', 'Karya', 'Sumber', 'Bintang', 'Harapan', 'Jaya'];
const KATA2 = ['Cell', 'Pulsa', 'Phone', 'Store', 'Konter', 'Celluler', 'Mart', 'Gadget'];
const DAYS = 10; // data s.d. tanggal 10
const MONTH_DAYS = 31;

const outlets = [];
for (let i = 1; i <= 160; i++) {
  const area = AREAS[i % 4];
  const size = Math.pow(rnd(), 2.2); // banyak outlet kecil, sedikit outlet besar
  const target = Math.round((8 + size * 140) * 1e6 / 1e5) * 1e5; // target bulanan Rp
  const pace = between(0.55, 1.35);
  const rev = Math.round(target * DAYS / MONTH_DAYS * pace / 1000) * 1000;
  const revLm = Math.round(rev * between(0.75, 1.2) / 1000) * 1000;
  const pu = Math.round(15 + size * 600 * between(0.7, 1.2));
  const poin = Math.round(rev / 1e5 + pu * 0.8);
  outlets.push({
    id: 'OTL' + String(i).padStart(4, '0'),
    nama: `${pick(KATA1)} ${pick(KATA2)} ${i}`,
    area, target, rev, revLm, pu, poin,
  });
}
outlets.sort((a, b) => b.poin - a.poin);
const n = outlets.length;
outlets.forEach((o, r) => { o.kelas = r < n * 0.1 ? 'PLATINUM' : r < n * 0.3 ? 'GOLD' : r < n * 0.6 ? 'SILVER' : 'BRONZE'; });

// Tren harian: total bulan ini (s.d. DAYS) dan bulan lalu (penuh), dengan pola akhir pekan.
const totalRev = outlets.reduce((t, o) => t + o.rev, 0);
const totalLm = outlets.reduce((t, o) => t + o.revLm, 0);
const dayShape = d => (d % 7 === 6 || d % 7 === 0 ? 0.82 : 1.05) * between(0.9, 1.1);
const spread = (total, days) => { const w = Array.from({ length: days }, (_, d) => dayShape(d + 1)); const sw = w.reduce((a, b) => a + b); return w.map(x => Math.round(total * x / sw)); };
const daily = { ini: spread(totalRev, DAYS), lalu: spread(totalLm / DAYS * MONTH_DAYS, MONTH_DAYS) };

const data = { tanggal: '2026-12-10', hariData: DAYS, hariBulan: MONTH_DAYS, outlets, daily, catatan: 'Semua data fiktif, dibuat acak untuk demo.' };

// Enkripsi: PBKDF2-SHA256 (600rb iterasi) -> kunci AES-GCM 256-bit.
const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', enc.encode(USER + ':' + PASS), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(data))));
const b64 = u => Buffer.from(u).toString('base64');
writeFileSync(new URL('./data.enc.json', import.meta.url), JSON.stringify({ v: 1, it: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));

// Cek: bisa didekripsi lagi dan isinya sama.
const back = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct)));
assert.equal(back.outlets.length, 160);
assert.ok(Math.abs(back.daily.ini.reduce((a, b) => a + b) - totalRev) < DAYS, 'total harian = total outlet');
console.log(`OK: ${n} outlet, revenue MTD Rp ${totalRev.toLocaleString('id-ID')}, data.enc.json ditulis`);
