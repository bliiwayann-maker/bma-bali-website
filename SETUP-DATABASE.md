# Setup Database — Google Sheets (BMA Bali)

Panduan menghubungkan website BMA Bali ke Google Sheets sebagai backend
data pendaftar. Estimasi waktu: ±10 menit, gratis, tanpa server.

## Yang bekerja setelah setup

- Pendaftar mengisi form di `index.html` → data langsung masuk ke Google Sheets
- Admin login di `admin.html` → dashboard mengambil data langsung dari Sheets
- Hapus data & Export CSV tetap berfungsi (kini dari data server)
- Jika `API_URL` dikosongkan, website kembali ke mode demo (localStorage)

---

## Langkah 1 — Buat Spreadsheet

1. Buka [sheets.new](https://sheets.new) (login akun Google milik BMA)
2. Beri nama, misal: **BMA Bali — Pendaftar Seleksi**

## Langkah 2 — Pasang Script

1. Di spreadsheet tersebut: menu **Extensions → Apps Script**
2. Hapus isi `Code.gs` bawaan, lalu tempel seluruh isi file
   [`google-apps-script/Code.gs`](google-apps-script/Code.gs) dari project ini
3. Ubah baris ini:

   ```js
   const ADMIN_KEY = 'GANTI-DENGAN-KUNCI-RAHASIA-ANDA';
   ```

   Ganti dengan kunci rahasia buatanmu, misal: `bma-live-7f3k9x2m`
   (huruf/angka acak, jangan mudah ditebak).

## Langkah 3 — Deploy Web App

1. Klik **Deploy → New deployment**
2. Ikon gerigi (⚙) → pilih **Web app**
3. Isi:
   - Description: `BMA API v1`
   - Execute as: **Me** (akunmu)
   - Who has access: **Anyone** ← wajib, agar form website bisa mengirim data
4. Klik **Deploy** → izinkan akses (Authorize) bila diminta
5. Salin **Web app URL** (berakhiran `/exec`)

## Langkah 4 — Sambungkan Website

Buka `js/config.js` dan isi:

```js
const BMA_CONFIG = {
  API_URL: "https://script.google.com/macros/s/XXXXXXXX/exec", // ← tempel di sini
  ADMIN_KEY: "bma-live-7f3k9x2m", // ← harus sama dengan ADMIN_KEY di Code.gs
};
```

## Langkah 5 — Uji

1. Buka `index.html`, isi form pendaftaran, kirim
2. Buka spreadsheet → sheet **Pendaftar** → data harus muncul
3. Buka `admin.html`, login, dashboard menampilkan indikator
   **"Terhubung: Google Sheets"** dan data pendaftar

> ⚠️ Setelah mengubah `Code.gs`, deploy ulang lewat **Deploy → Manage deployments → ✏️ Edit → Version: New version** agar perubahan aktif.

---

## Catatan Keamanan

- **Kunci admin (`ADMIN_KEY`)** tetap tersimpan di file JS klien, sehingga
  bisa dibaca siapa pun yang inspect source. Ini memadai untuk memfilter
  spam, tetapi **bukan keamanan sungguhan**. Jangan simpan data sangat
  sensitif, dan jangan bagikan link spreadsheet ke publik.
- Login admin (`admin`/`bma2026` di `js/admin.js`) juga client-side —
  ganti passwordnya sebelum go-live.
- Spreadsheet tetap milikmu: admin bisa langsung membuka/mengeditnya
  dari HP kapan saja.
