# Testing — Open Booth

## Perintah resmi

```bash
composer install
npm ci
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed

composer test              # alias php artisan test
php artisan test --compact # ringkas
npm run typecheck          # tsc --noEmit
npm run build              # tsc + Vite production build
npm run test:e2e           # build + Playwright Chromium (port 8001)
npm run test:e2e:headed    # Playwright dengan browser terlihat
```

`npm run typecheck` tidak menulis file. `npm run build` memperbarui `public/build/manifest.json`; jalankan sebelum verifikasi Inertia/UI.

Format PHP: `./vendor/bin/pint --test` saat ini **gagal** pada banyak file yang sudah ada sebelum task ini (style drift repo-wide), sehingga tidak dijadikan gate rilis dan belum ditambahkan sebagai script Composer. Jangan menjalankan `pint` tanpa `--test` pada seluruh repo karena akan membuat diff besar di luar task aktif.

Environment test memakai SQLite seperti dikonfigurasi di `phpunit.xml`. MySQL produksi harus diverifikasi terpisah sebelum rilis.

## Cakupan otomatis

| Area | File | Yang diuji |
|------|------|------------|
| Validator schema | `tests/Unit/DesignSchemaValidatorTest.php` | Versi schema, bounds, tipe elemen, warna, geometry, payload. |
| Auth/profile | `tests/Feature/ProfileTest.php` | Halaman settings, update profil, hapus akun, retensi atribusi. |
| Design flow | `tests/Feature/DesignFlowTest.php` | Create, publish, fork, restore version, dashboard subpages, version history access. |
| Dashboard activity | `tests/Feature/DashboardActivityTest.php` | User-scoped grouping/sorting, counters, hidden draft fields, guest redirect. |
| Creator profile | `tests/Feature/CreatorProfileTest.php` | Public totals, published forks, source attribution, private draft exclusion. |
| Katalog/filter | `tests/Feature/CatalogFiltersTest.php` | Filter slot count/orientation/license dan halaman info publik. |
| Preview | `tests/Feature/DesignPreviewTest.php` | Config preview tanpa membocorkan `working_config`. |
| Capture slice | `tests/Feature/CaptureVerticalSliceTest.php` | Publish → capture contract → usage dedupe. |
| Moderasi | `tests/Feature/DesignModerationTest.php` | Report, resolve, hide, admin overview policy. |
| Assets | `tests/Feature/DesignAssetTest.php` | Upload, akses, hapus asset. |
| Templates | `tests/Feature/DesignTemplateTest.php` | Registry template aktif. |
| Usage | `tests/Feature/DesignUsageTest.php` | Tracking tanpa payload foto. |
| Capture E2E | `tests/e2e/capture.spec.ts` | Route, permission, device picker, timer 0/3/5, cancel, slot mapping, retake, PNG/JPEG, dimensi/output, privasi payload, cleanup, interupsi stream. |

## Checklist manual — Studio snap

- [ ] Buka `/studio/new`, pilih template, tambah dua elemen.
- [ ] Geser elemen dekat tepi/center kanvas dan elemen lain; pink guide muncul saat sejajar.
- [ ] Lepaskan pointer; posisi terkunci ke guide, tidak melewati kanvas.
- [ ] Resize dengan handle; tepi yang digeser ikut snap ke grid/guide dan ukuran minimum tetap berlaku.
- [ ] Matikan **Snap to grid & guides**; drag menjadi bebas (pembulatan 1 px tetap berlaku).
- [ ] Undo/redo mengembalikan geometri; autosave status kembali `All changes saved`.

## Checklist manual — Capture

Lihat `docs/CAPTURE_FLOW.md` untuk state machine dan checklist verifikasi browser.

Verifikasi manual pemilik proyek (2026-12-17): kamera live, countdown, retake, dan download PNG/JPEG berhasil; file hasil aman. Item permission, cleanup, privasi, occurrence tiap opsi timer, dan pemeriksaan dimensi/guides diverifikasi otomatis oleh `tests/e2e/capture.spec.ts`.

## Checklist manual — Umum

- [ ] Guest hanya melihat halaman publik; dashboard/admin redirect ke login atau 403 sesuai aturan.
- [ ] User biasa mendapat 403 pada `/admin`, `/admin/reports`, dan endpoint moderasi lain.
- [ ] Moderator hanya melihat queue report/overview, tidak mengelola users/templates/tags.
- [ ] Katalog desktop dan mobile: card, pagination, filter, empty state.
- [ ] Studio desktop dan mobile: panel toggle, canvas zoom/pan, snap guides.
- [ ] Design detail desktop dan mobile: atribusi, lisensi, versi published, tombol Use/Fork.
- [ ] Error 403/404/419/429/500/503 menampilkan halaman `Error.tsx`.

## Yang belum otomatis

- Harness Playwright tersedia untuk alur kamera/export dengan kamera tiruan; permission browser nyata tetap perlu dicek manual sebelum rilis.
- Tidak ada component test React terpisah; kontrak frontend-backend diuji lewat Inertia assertions dan test E2E.
- Snap guide diverifikasi dengan `npm run typecheck`/`npm run build` dan checklist manual di atas.
- MySQL produksi, HTTPS, dan permission browser nyata belum diuji oleh test suite.
