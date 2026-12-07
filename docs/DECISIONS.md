# Architecture Decision Records — Open Booth

## ADR-001: Stack Selection

Keputusan: Laravel 11 + MySQL 8.4 + Inertia.js + React + TypeScript + Tailwind CSS + Laravel Breeze + Vite.

Alasan: Repository baru tanpa stack yang ada. Default stack dari spesifikasi Section 8.2 dipilih untuk konsistensi dan dukungan komunitas.

Trade-off: Laravel Breeze dipilih di atas Jetstream karena lebih ringan dan cukup untuk MVP. Inertia.js dipilih untuk menghindari membangun API terpisah dan frontend SPA yang kompleks.

## ADR-002: Renderer — Canvas 2D Scene Renderer (amended)

Status: Amended (2026-12). Original decision was SVG-based; implementation uses the Canvas 2D API.

Keputusan: Renderer tunggal berbasis Canvas 2D (`resources/js/lib/design/render.ts`) untuk preview dan export. Fungsi `renderDesign()` menggambar background, shape, image, photo slot (dengan fit cover/contain/fill + clipping + rotasi), dan teks (multiline, align, letter-spacing) ke satu `<canvas>`. `exportDesign()` merender ke canvas offscreen pada skala export lalu menghasilkan Blob PNG/JPEG.

Alasan: Satu jalur render untuk preview di kartu Explore, Studio, dan Capture sehingga hasil export identik dengan yang dilihat pengguna. Canvas 2D lebih sederhana untuk clipping foto dan export raster synchronous dibanding pipeline SVG -> Canvas, tanpa masalah font loading pada tahap export. Kebutuhan MVP tidak membutuhkan scene graph yang dapat di-query.

Trade-off: Tidak resolution-independent seperti SVG; preview memakai skala tetap (mis. 0.2–0.35) lalu export pada skala penuh. Efek raster kompleks (grain/blur) belum didukung. Perlu menggambar manual untuk future features (mis. shadow, gradient) alih-alih atribut SVG. ADR ini menggantikan keputusan renderer SVG sebelumnya.

## ADR-003: Capture — Local-First, No Server Storage

Keputusan: Kamera diakses hanya di browser, foto diolah secara lokal, tidak dikirim ke server secara default.

Alasan: Privasi (Section 13.1, 19.3). Mengurangi biaya storage dan bandwidth. Sesuai prinsip "Foto tidak dikirim ke server tanpa tindakan dan persetujuan eksplisit."

Trade-off: Tidak ada recovery sesi jika tab ditutup. Perlu diinformasikan kepada pengguna.

## ADR-004: Authentication — Laravel Breeze (Session-based)

Keputusan: Menggunakan Laravel Breeze untuk authentication.

Alasan: Solusi resmi Laravel, session-based dengan CSRF protection, email verification, dan password reset. Ringan dan cukup untuk MVP.

Trade-off: Tidak mendukung API token out-of-the-box. Jika diperlukan API untuk mobile app di masa depan, bisa ditambahkan Laravel Sanctum.

## ADR-005: Database — JSON Columns for Design Config

Keputusan: working_config dan design_config disimpan sebagai JSON column di MySQL.

Alasan: MySQL 8.4 mendukung JSON dengan indexing dan querying. Konfigurasi desain bersifat terstruktur dan cenderung tidak berubah sering. JSON memungkinkan fleksibilitas schema evolution.

Trade-off: Validasi JSON di database terbatas. Validasi harus dilakukan di application layer (DesignSchemaValidator).

## ADR-006: License Registry — Hardcoded Verified Licenses

Keputusan: Lisensi yang didukung: CC0 1.0, CC BY 4.0, CC BY-SA 4.0, CC BY-NC 4.0. Data disimpan di tabel licenses dengan metadata yang diverifikasi dari sumber resmi.

Alasan: Hindari klaim hukum yang tidak diverifikasi (Section 16.1). Compatibility matrix tidak dibuat berdasarkan tebakan.

Trade-off: Menambahkan tabel dan seed data. Pengguna tidak dapat menambahkan lisensi custom tanpa admin approval.

## ADR-007: Role Management — Simple Column vs Package

Keputusan: Menggunakan kolom role enum di tabel users (user, moderator, admin) daripada package terpisah (spatie/laravel-permission).

Alasan: MVP hanya butuh 3 role sederhana. Package menambahkan kompleksitas yang tidak diperlukan.

Trade-off: Jika diperlukan role yang lebih granular atau permission per-resource di masa depan, perlu migrasi ke package.

## ADR-008: Testing — PHPUnit + Frontend Component Tests

Keputusan: PHPUnit untuk backend, React Testing Library atau setara untuk frontend.

Alasan: Laravel built-in support PHPUnit. Kompatibel dengan Inertia + React.

Trade-off: E2E testing memerlukan browser (Playwright/Cypress) yang belum ditentukan. Untuk MVP, manual browser test untuk capture flow.

## ADR-009: Image Assets — Private Storage + Access-Gated Route

Keputusan: Asset gambar disimpan di disk `local` (private) dan disajikan melalui route `/assets/{id}` yang memeriksa visibilitas desain (publik jika published, selain itu owner/moderator). Format yang diterima hanya PNG/JPEG/WebP (maks 5 MB, dimensi maks 8000 px). Fork menyalin file dan me-remap `assetId`/`src` agar independen.

Alasan: Menghindari upload SVG/HTML/executable, mencegah akses ke asset draft, dan menjaga canvas tetap same-origin sehingga export tidak tainted. Referensi asset divalidasi terhadap kepemilikan desain di backend.

Trade-off: Belum ada CDN/optimisasi gambar dan belum ada UI manajemen asset terpisah; URL remote sengaja ditolak. Menghapus asset yang masih direferensikan (termasuk versi published) diblokir sampai referensinya dihapus.