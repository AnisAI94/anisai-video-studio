# Anis.AI Video Studio

Starter aplikasi web mudah alih untuk affiliate video: upload gambar produk, bina prompt BM/English dengan Product Consistency Lock dan hantar satu tugasan image-to-video Runway 10 saat melalui backend.

## Deploy ke Railway
1. Upload semua kandungan folder ini ke repository GitHub `AnisAI94/anisai-video-studio` pada branch `main`.
2. Sambungkan repository tersebut ke Railway sebagai Node.js service.
3. Masukkan `RUNWAY_API_KEY` dalam Railway Variables. Jangan simpan API key dalam GitHub atau kod browser.
4. Jalankan `npm start`. Semak `/api/health`.

## Had versi starter
- Hantar satu klip 10 saat ke Runway, tertakluk kepada API key sah, akses model, billing dan keserasian endpoint.
- Pilihan 15/20 saat menghasilkan prompt sahaja. Gabungan beberapa klip belum dibina.
- Ekstrak maklumat automatik daripada link Shopee/TikTok/Lazada belum dibina; isi butiran produk secara manual.
- Login, database, simpanan projek kekal, sistem kredit dan storan video peribadi belum dibina.
- Integrasi Runway belum diuji secara live dengan API key pengguna.

## Jalankan secara lokal
Node.js 20+: `npm install`, salin `.env.example` kepada `.env`, isi `RUNWAY_API_KEY`, kemudian `npm start`.

## Environment variables
`PORT`, `RUNWAY_API_KEY`, `RUNWAY_API_BASE`, `RUNWAY_API_VERSION`.
