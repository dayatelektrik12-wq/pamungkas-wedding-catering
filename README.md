# Pamungkas Wedding Catering

Aplikasi web manajemen dan pemesanan Wedding Catering dengan 2 role (**Client View** & **Dashboard Admin**), mengusung tema mewah **Warm Ivory (`#FAF8F5`)**, **Deep Emerald Green (`#1B4332`)**, dan **Champagne Gold (`#D4AF37`)**.

## Cara Menjalankan di Desktop

### Opsi 1 — Buka Langsung (Double-Click / Protokol `file://`)
1. Buka folder `wedding-catering-app`.
2. Double-click **`index.html`** (akan otomatis mengarahkan ke versi build) atau langsung double-click **`dist/index.html`**.
3. Aplikasi langsung berjalan di browser desktop tanpa blank screen, tanpa error CORS, dan seluruh gambar/CSS/JavaScript termuat secara relatif.

### Opsi 2 — Jalankan Melalui Local Server (Direkomendasikan untuk Pengembangan)
- **Cara cepat (Windows):** Double-click file **`Jalankan-Aplikasi.bat`** di folder proyek.
- **Melalui Terminal / PowerShell:**
  ```powershell
  cd wedding-catering-app
  npm.cmd run dev
  ```
  Lalu buka **http://127.0.0.1:5173/** di browser.

### Build Ulang Setelah Mengubah Kode
```powershell
npm.cmd run build
```
Hasil build di folder `dist/` otomatis dikonfigurasi agar kompatibel dengan protokol `file://` maupun hosting web / Live Server.
