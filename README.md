# Kuliner Lampung 3D — Ensiklopedia 15 Sajian Khas & Oleh-Oleh Lampung

Website interaktif **3D WebGL** untuk mengenalkan **15 kuliner khas dan oleh-oleh autentik Provinsi Lampung** (dari Bandar Lampung, Krui Pesisir Barat, Lampung Barat, Tanggamus, hingga Lampung Tengah & Selatan), dirancang dengan estetika editorial arsitektural yang elegan dan siap untuk kompetisi web.

## 15 Kuliner Khas Lampung yang Dimuat

1. **Seruit Lampung** — Warisan Budaya Takbenda Indonesia (2015)
2. **Pindang Patin Lampung** — Kuah kuning rempah kunyit, asam, nanas & kemangi
3. **Gulai Taboh** — Gulai santan adat & *Iwa Tapa Semalam*
4. **Tempoyak Ikan Lampung** — Olahan fermentasi durian khas Lampung
5. **Sate Ikan Tuhuk** — Ikan *blue marlin* bakar khas pesisir Krui
6. **Sayur Gabing** — Olahan batang kelapa muda kuah santan
7. **Umbu** — Pucuk rotan muda kuah santan / oseng khas pedalaman Lampung
8. **Sekubal** — Ketan santan adat berbalut daun pisang
9. **Geguduh** — Kudapan pisang goreng tradisional Lampung
10. **Engkak Ketan** — Kue lapis tepung ketan putih & santan belendu
11. **Lapis Legit Lampung** — Kue lapis kuning telur premium
12. **Pie Pisang Lampung** — Pastri pisang modern khas Bandar Lampung
13. **Kemplang Panggang** — Kerupuk ikan tenggiri panggang + sambal cocol
14. **Keripik Pisang Gang PU** — Sentra keripik pisang Jl. Z.A. Pagar Alam
15. **Kopi Robusta Lampung** — Sertifikat Indikasi Geografis (Mei 2014)

## Fitur Utama & Interaksi 3D

- **Galeri Orbit 3D (`CSS 3D Perspective` + `Three.js WebGL`)**: Panggung *coverflow* 3D untuk 15 sajian dengan efek *mouse-tilt* 3D, geser/drag, tombol panah keyboard, serta latar 3D cincin Siger & partikel rempah interaktif.
- **Kristal Cita Rasa 3D (`Three.js WebGL`) & Radar 2D (`Chart.js`)**: Objek polihedron 3D yang berubah bentuk secara *real-time* mengikuti 5 dimensi rasa (*Pedas, Gurih, Asam Segar, Manis Legit, Aroma Rempah*) dan dapat diputar 360° dengan drag.
- **Pencocok Selera Interaktif**: Rekomendasi otomatis dari 15 kuliner berdasarkan kategori, karakter rasa, dan suasana makan.
- **Ensiklopedia 15 Sajian**: Pencarian cepat, filter kategori, simpan favorit (`localStorage`), efek *3D hover tilt*, modal detail, serta tautan langsung ke Google Maps.
- **Rencana Belanja & Patungan**: Kalkulator estimasi biaya, hitung patungan per orang, salin daftar 1 klik, serta cetak / simpan PDF rapi via CSS `@media print`.

## Teknologi & Bahasa Pemrograman

- **HTML5** (`index.html`)
- **CSS3 + CSS 3D Transforms + `@media print`** (`css/style.css`)
- **JavaScript ES6+ Modular** (`js/data.js`, `js/scene3d.js`, `js/app.js`)
- **JSON** (`data/kuliner.json`)
- **Three.js (WebGL 3D)**
- **Tailwind CSS v3**
- **Chart.js v4**
- **Lucide Icons**

## Struktur Proyek

```text
.
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── data.js         # Dataset 15 kuliner khas Lampung
│   ├── scene3d.js      # Engine Three.js WebGL (Hero 3D + Kristal Rasa 3D)
│   └── app.js          # Controller UI, Coverflow 3D, Chart.js & Patungan
├── data/
│   └── kuliner.json    # Dataset JSON terstruktur
└── assets/             # 15 foto editorial kuliner khas Lampung
```

## Cara Menjalankan & Deploy

1. Ekstrak file ZIP dan buka foldernya di **Visual Studio Code**.
2. Jalankan dengan ekstensi **Live Server** atau buka `index.html` langsung di browser.
3. Push langsung ke repository GitHub lalu aktifkan **Settings → Pages → Branch `main` / `/root`**.
