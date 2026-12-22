# Setup Backend — Google Sheets + Drive (BMA Bali)

Panduan menghubungkan website BMA Bali ke Google Sheets (data pendaftar)
dan Google Drive (file bukti transfer) lewat Apps Script.
Estimasi waktu: ±10 menit, gratis, tanpa server.

## Yang bekerja setelah setup

- Pendaftar mengisi form di `index.html` (termasuk **upload bukti transfer**)
  → data masuk ke Google Sheets, file masuk ke Google Drive
  (folder **BMA Bali — Bukti Transfer**)
- **Tanpa perlu login Google** untuk pendaftar
- Admin login di `admin.html` → dashboard mengambil data langsung dari
  Sheets, termasuk tombol **Lihat** untuk membuka bukti transfer
- Hapus data & Export CSV berfungsi dari data server
- Jika `API_URL` dikosongkan, website kembali ke mode cadangan (Google Form / demo)

---

## Langkah 1 — Buat Spreadsheet

1. Buka [sheets.new](https://sheets.new) (login akun Google milik BMA)
2. Beri nama, misal: **BMA Bali — Pendaftar**

## Langkah 2 — Pasang Script

1. Di spreadsheet tersebut: menu **Extensions → Apps Script**
2. Hapus isi `Code.gs` bawaan, lalu tempel seluruh isi file
   [`google-apps-script/Code.gs`](google-apps-script/Code.gs) dari project ini
   (kunci `ADMIN_KEY` sudah disamakan dengan `js/config.js` — biarkan saja,
   atau ganti di kedua tempat bila mau)
3. Klik **💾 Simpan**

## Langkah 3 — Deploy Web App

1. Klik **Deploy → New deployment**
2. Ikon gerigi (⚙) → pilih **Web app**
3. Isi:
   - Description: `BMA API v1`
   - Execute as: **Me** (akunmu)
   - Who has access: **Anyone** ← wajib, agar form website bisa mengirim data
4. Klik **Deploy** → izinkan akses (Authorize) bila diminta
   (mungkin muncul peringatan "Google hasn't verified this app" →
   klik **Advanced → Go to project (unsafe)** → **Allow**; ini script milikmu sendiri)
5. Salin **Web app URL** (berakhiran `/exec`)

## Langkah 4 — Sambungkan Website

Kirim URL `/exec` itu ke saya, atau buka `js/config.js` dan isi sendiri:

```js
const BMA_CONFIG = {
  API_URL: "https://script.google.com/macros/s/XXXXXXXX/exec", // ← tempel di sini
  ADMIN_KEY: "bma-2026-x7k9m2", // ← harus sama dengan ADMIN_KEY di Code.gs
};
```

Setelah itu commit + push ke GitHub → Vercel auto-deploy.

## Langkah 5 — Uji

1. Buka `index.html` → isi form pendaftaran + pilih foto bukti transfer → kirim
2. Buka spreadsheet → sheet **Pendaftar** → data harus muncul,
   kolom **Bukti Transfer** berisi link Google Drive
3. Cek folder **BMA Bali — Bukti Transfer** di Google Drive → file ada
4. Buka `admin.html`, login, dashboard menampilkan data + tombol **Lihat** bukti transfer

> ⚠️ Setelah mengubah `Code.gs`, deploy ulang lewat **Deploy → Manage deployments
> → ✏️ Edit → Version: New version** agar perubahan aktif.

---

## Catatan Keamanan

- **Kunci admin (`ADMIN_KEY`)** tersimpan di file JS klien, sehingga bisa
  dibaca siapa pun yang inspect source. Ini memadai untuk memfilter spam,
  tetapi **bukan keamanan sungguhan**. Jangan simpan data sangat sensitif,
  dan jangan bagikan link spreadsheet ke publik.
- Login admin (`admin`/`bma2026` di `js/admin.js`) juga client-side —
  ganti passwordnya sebelum go-live.
- File bukti transfer disimpan dengan izin "siapa pun yang punya link bisa melihat"
  agar tombol **Lihat** di dashboard berfungsi — link-nya tidak dipublikasikan.
- Spreadsheet dan Drive tetap milikmu: bisa dibuka/diedit dari HP kapan saja.
