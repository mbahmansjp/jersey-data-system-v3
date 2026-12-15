# jersey-data-system-v3

Sistem manajemen dan pendataan pesanan jersey berbasis web versi 3. Aplikasi ini memudahkan pengguna dalam melakukan input data/pemesanan jersey sekaligus mempermudah pengelola dalam memantau serta mengelola data melalui panel admin.

## ✨ Fitur Utama
- **Halaman Pengguna (`index.html`):** Antarmuka untuk melihat informasi dan melakukan input data/pemesanan jersey.
- **Panel Admin (`admin.html`):** Halaman khusus pengelola untuk memantau, memverifikasi, dan mengelola data pesanan yang masuk.
- **Panduan Ukuran (`jersey-size-guide.webp`):** Referensi visual ukuran jersey untuk meminimalkan kesalahan pemilihan ukuran oleh pengguna.
- **Backend Serverless (`worker/src`):** Pemrosesan data dan API yang ringan dan cepat menggunakan Cloudflare Workers.

## 📁 Struktur Proyek
```text
jersey-data-system-v3/
├── frontend/               # Aset dan komponen antarmuka frontend
├── worker/src/             # Kode sumber backend API (Cloudflare Workers)
├── index.html              # Halaman utama pengguna
├── admin.html              # Halaman dashboard admin
├── jersey-size-guide.webp  # Gambar panduan ukuran jersey
├── wrangler.toml           # Konfigurasi deployment Cloudflare Workers
└── README.md               # Dokumentasi proyek
