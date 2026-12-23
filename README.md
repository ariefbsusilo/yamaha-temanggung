# Website Dealer Resmi Yamaha Temanggung (3S)

Website katalog, simulasi kredit, promo, booking servis & SKY, test ride, serta **Halaman Admin CMS** (`/#/admin`) untuk **Dealer Resmi Yamaha Temanggung**.

## Alamat Website

- **Website Utama:** https://ariefbsusilo.github.io/yamaha-temanggung/
- **Halaman Admin:** https://ariefbsusilo.github.io/yamaha-temanggung/#/admin

## Cara Mengubah Data via Halaman Admin

1. Buka `https://ariefbsusilo.github.io/yamaha-temanggung/#/admin`
2. Kelola data melalui menu di sisi kiri:
   - **Katalog Motor:** Tambah/edit/hapus unit, harga OTR, minimal DP, varian, pilihan warna, foto studio, dan spesifikasi.
   - **Promo:** Atur banner promo bulanan dan kode promo.
   - **Cabang 3S:** Perbarui alamat, telepon, jam buka, dan link Google Maps cabang Temanggung.
   - **Ulasan:** Kelola testimoni pelanggan.
   - **Pengaturan & Kredit:** Ubah nama dealer, nomor WhatsApp Sales/Bengkel, judul hero, serta bunga flat leasing.
3. Simpan sementara sebagai **Draft Lokal** untuk pratinjau di browser Anda, atau masuk ke tab **Publikasi GitHub** untuk langsung mengunggah perubahan ke repositori (membutuhkan GitHub Fine-Grained Personal Access Token dengan izin *Contents: Read and write*).
4. Anda juga dapat mengunduh backup `dealer-data.json` dan mengimpornya kembali kapan saja.

## Pengembangan Lokal

```bash
bun install
bun run dev
bun run build
```

Hasil build statis tersimpan di folder `docs/` dan disajikan langsung oleh GitHub Pages.
