# Portofolio — Muhamad Riziki

Data Analyst · SQL · Dashboard · Automation

- `index.html` — halaman portofolio.
- `demo-dashboard/` — demo **Sales Monitoring Dashboard** dengan **data fiktif**.
  Login demo: `demo` / `demo2026`.

## Demo dashboard

**Masalah:** laporan pencapaian outlet tersebar di banyak file Excel. Tim lapangan butuh angka terbaru
di HP, tetapi datanya tidak boleh terbuka untuk umum.

**Solusi:** satu halaman web statis (bisa di GitHub Pages, gratis):
- data diolah dari Excel menjadi JSON, lalu **dienkripsi** (PBKDF2-SHA256 600.000 iterasi + AES-GCM 256-bit);
- browser mendekripsi data hanya bila username + password benar, tanpa server backend;
- KPI, tren harian vs bulan lalu, pencapaian per area, kelas outlet, tabel bisa difilter dan diurutkan, export PDF;
- tanpa library luar: HTML, CSS, dan JavaScript murni.

**Membuat ulang data dummy:** `node demo-dashboard/build_data.mjs` (Node.js 18+). Script ini juga memeriksa
bahwa data bisa didekripsi lagi.

> Versi asli dashboard ini dipakai internal dengan data perusahaan dan tidak dipublikasikan.
