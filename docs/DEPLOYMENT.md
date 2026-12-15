# Deployment — Open Booth

## Prasyarat

- PHP 8.2+ dengan ekstensi `pdo_mysql`, `mbstring`, `gd`/`imagick`, `fileinfo`, `openssl`, `zip`.
- MySQL 8.x. SQLite hanya untuk lokal/test.
- Composer 2, Node.js 18+, npm.
- Web server dengan document root `public/`.
- HTTPS wajib untuk kamera browser (`getUserMedia`).

## Environment

Salin `.env.example` ke `.env`, lalu set minimal:

```dotenv
APP_ENV=production
APP_DEBUG=false
APP_URL=https://example.com
APP_KEY=base64:...

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=openbooth
DB_USERNAME=...
DB_PASSWORD=...

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
FILESYSTEM_DISK=local
```

`SESSION_DRIVER=database`, `CACHE_STORE=database`, dan `QUEUE_CONNECTION=database` memerlukan tabel dari migrasi bawaan Laravel. Jika queue tidak dipakai, biarkan sinkron seperti MVP saat ini.

## Release steps

```bash
composer install --no-dev --prefer-dist --optimize-autoloader
npm ci
npm run build
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan storage:link
```

Permissions: web server harus dapat menulis `storage/` dan `bootstrap/cache/`. Dokumen root harus `public/`.

Seeder hanya untuk development:

```bash
php artisan migrate:fresh --seed
```

Seeder membuat admin default `admin@example.com` / `password`. Ganti password dan email admin segera di luar lokal sebelum diekspos ke produksi.

## Backup dan migration plan

1. Buat backup database penuh sebelum deploy (`mysqldump` atau snapshot hosting).
2. Jalankan `php artisan migrate --pretend` untuk tinjauan perubahan SQL.
3. Deploy ke staging, jalankan `composer test` dan `npm run build`.
4. Jalankan `php artisan migrate --force` pada produksi.
5. Jika gagal, hentikan traffic, pulihkan backup, dan perbaiki migrasi. Jangan menghapus kolom tanpa migration konversi data.
6. Simpan `public/build` lama sampai build baru terverifikasi; Inertia manifest berubah setiap build.

Migration bersifat additive (kolom/tabel/index baru). Migration `0020_01_01_000000_add_design_metadata_columns.php` sudah idempoten untuk kondisi kolom/index yang sudah ada.

## Post-deploy verification

- [ ] `/`, `/designs`, `/terms`, `/privacy`, `/licensing`, `/help` terbuka tanpa login.
- [ ] Login/admin/default credentials tidak lagi memakai password seed.
- [ ] `/dashboard`, `/dashboard/designs`, `/dashboard/forks`, `/dashboard/favorites`, `/settings/*`, `/admin` sesuai role.
- [ ] Upload asset PNG/JPEG/WebP berhasil dan `/assets/{id}` menolak akses draft dari user lain.
- [ ] Publish → capture → PNG/JPEG export berhasil di HTTPS.
- [ ] `composer test`, `npm run typecheck`, dan `npm run build` lolos pada commit yang di-deploy.

## Catatan

- Camera photo tidak disimpan server; tidak perlu object storage untuk foto hasil capture.
- Asset upload disimpan di disk lokal privat. Untuk multi-server, pindahkan ke storage bersama dan perbarui `config/filesystems.php` serta route `/assets/{id}`.
- Tidak ada background job wajib; queue/scheduler opsional untuk future features.
