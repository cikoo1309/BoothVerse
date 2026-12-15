# Licenses and Attribution — Open Booth

## Registry

Lisensi disimpan di tabel `licenses` dan di-seed oleh `database/seeders/LicenseSeeder.php`. Hanya lisensi terverifikasi yang boleh dipilih saat publish.

| Identifier | Nama | Sumber resmi | Komersial | Modifikasi | Redistribusi | Atribusi | Share-alike |
|------------|------|--------------|-----------|------------|--------------|----------|-------------|
| `cc0` | CC0 1.0 Universal | https://creativecommons.org/publicdomain/zero/1.0/ | Ya | Ya | Ya | Tidak | Tidak |
| `by` | CC BY 4.0 International | https://creativecommons.org/licenses/by/4.0/ | Ya | Ya | Ya | Ya | Tidak |
| `by-sa` | CC BY-SA 4.0 International | https://creativecommons.org/licenses/by-sa/4.0/ | Ya | Ya | Ya | Ya | Ya |
| `by-nc` | CC BY-NC 4.0 International | https://creativecommons.org/licenses/by-nc/4.0/ | Tidak | Ya | Ya | Ya | Tidak |

Tautan resmi di atas adalah sumber hukum. Aplikasi hanya menyimpan ringkasan flag untuk keputusan teknis, bukan pengganti teks lisensi.

## Aturan fork

`License::allowsForking()` bernilai true hanya jika `allows_modification` **dan** `allows_redistribution` keduanya true. Backend menolak fork bila lisensi tidak mengizinkan; UI tidak menjadi otoritas.

Fork menyimpan:

- `source_design_id`: desain sumber.
- `source_version_id`: snapshot versi yang dipakai.
- `direct_parent_design_id`: parent langsung (bila fork berantai).
- `original_design_id` dan `original_creator_id`: sumber dan creator asal.
- `created_by`: pembuat fork.

Halaman detail dan kartu katalog menampilkan atribusi creator. Snapshot versi menyimpan `license_id` agar perubahan lisensi di masa depan tidak mengubah kewajiban versi lama.

## Asset

- Upload hanya PNG/JPEG/WebP maksimal 5 MB dan disimpan di disk privat.
- Remote URL tidak diterima agar export tidak tainted dan tidak bergantung pada pihak ketiga.
- `design_assets.license_source` mencatat sumber hak asset bila diisi uploader.
- Uploader bertanggung jawab atas hak font, gambar, dan dekorasi.
- Fork menyalin file asset dan me-remap referensi agar fork dapat diedit independen tanpa memodifikasi sumber.
- Menghapus asset yang masih direferensikan oleh draft/published version diblokir.

## Akun dihapus

Penghapusan akun meng-anonimisasi identitas pengguna menjadi `Deleted User` dan mempertahankan baris user. Published design, version snapshot, dan fork lineage tetap menunjukkan atribusi anonim agar kewajiban lisensi tidak hilang. Draft yang masih `draft` diubah menjadi `archived` agar tidak muncul publik.

## Batas

MVP tidak mendukung lisensi custom, lisensi komersial berbayar, atau deteksi pelanggaran otomatis. Penambahan lisensi baru harus melalui admin/migrasi dan validasi sumber resmi.
