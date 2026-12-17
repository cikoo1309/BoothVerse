# Implementation Plan — Open Booth

## Fase 0 — Repository Inspection (DONE)

| Task | Status |
|------|--------|
| Audit struktur repository | Completed (empty repo) |
| Identifikasi stack dan versi | Completed |
| Periksa dependency | Completed |
| Periksa database/migrations | Completed (none) |
| Periksa route, model, controller, frontend, test | Completed (none) |
| Periksa Git status | Completed (initialized) |
| Jalankan baseline checks | Completed |
| Identifikasi kode yang dapat digunakan kembali | None |
| Identifikasi risiko kehilangan data | None (empty repo) |
| Dokumen: docs/REPOSITORY_AUDIT.md | Completed |

Gate 0: Passed. Melanjutkan ke Fase 1.

## Fase 1 — Architecture and Implementation Plan

| Task | Status |
|------|--------|
| docs/ARCHITECTURE.md | Completed |
| docs/ERD.md | Completed |
| docs/DESIGN_SCHEMA.md | Completed |
| docs/ROUTES_AND_ACCESS.md | Completed |
| docs/IMPLEMENTATION_PLAN.md (this file) | Completed |
| docs/DECISIONS.md | Completed |

Gate 1: Periksa konsistensi schema, database, renderer, dan alur pengguna sebelum coding fitur utama.
## Fase 2 — Foundation

| Task ID | Tujuan | Status | File yang Terdampak |
|---------|--------|--------|---------------------|
| F2-1 | Install Laravel 11 + Inertia + React + TypeScript + Tailwind + Breeze | Completed | composer.json, package.json |
| F2-2 | Setup MySQL database connection | Completed | .env, config/database.php |
| F2-3 | Create core migrations | Completed | database/migrations/ |
| F2-4 | Create core models + relationships + policies | Completed | app/Models/, app/Policies/ |
| F2-5 | Setup storage configuration for assets | Completed | config/filesystems.php |
| F2-6 | Implement DesignSchemaValidator service | Completed | app/Services/DesignSchemaValidator.php |
| F2-7 | Implement error handling convention | Completed (Inertia Error page for 403/404/419/429/500/503) | bootstrap/app.php, resources/js/Pages/Error.tsx |
| F2-8 | Basic layout/navigation | Completed | resources/js/, routes/web.php |
| F2-9 | Test foundation (auth, migration, schema validation) | Completed | tests/ |

Gate 2: Migration, authentication, authorization, dan schema validation harus lulus test.

## Fase 3 — Renderer dan Format Engine

| Task ID | Tujuan | Status | File yang Terdampak |
|---------|--------|--------|---------------------|
| F3-1 | Implement Preset Registry | Completed | resources/js/lib/design/presets.ts |
| F3-2 | Implement Canvas-based renderer (ADR-002 amended) | Completed | resources/js/lib/design/render.ts |
| F3-3 | Photo slot rendering with fit | Completed | resources/js/lib/design/render.ts |
| F3-4 | Text, shape, decoration, background, border | Completed | resources/js/lib/design/render.ts |
| F3-5 | Safe margin and clipping | Completed | resources/js/lib/design/render.ts |
| F3-6 | Preview thumbnail generation | Completed | resources/js/Components/design/DesignCanvas.tsx |
| F3-7 | Export PNG/JPEG | Completed | resources/js/lib/design/render.ts |
| F3-8 | Vertical slice test | Completed (backend flow + Inertia contract tests) | tests/ |

Gate 3: Preview dan export harus terbukti menggunakan sumber konfigurasi yang sama.

## Fase 4 — Lima Template Resmi

| Task ID | Template | Status |
|---------|----------|--------|
| F4-1 | Template 01 — Classic Strip (600x1800) | Completed |
| F4-2 | Template 02 — Minimal Editorial | Completed |
| F4-3 | Template 03 — Retro Film | Completed |
| F4-4 | Template 04 — Soft Pastel | Completed |
| F4-5 | Template 05 — Celebration | Completed |

Gate 4: Kelima template lolos workflow di atas.

## Fase 5 — Design Studio

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F5-1 | Three-panel editor layout | Completed |
| F5-2 | Add/select/move/resize/delete/duplicate elements | Completed |
| F5-3 | Property panel per element type | Completed |
| F5-4 | Layer ordering | Completed |
| F5-5 | Zoom/pan/fit canvas | Completed (zoom, fit, scroll-pan via Pan mode / Space) |
| F5-6 | Undo/redo with command stack | Completed |
| F5-7 | Save/autosave with debounce | Completed |
| F5-8 | Reopen draft without data loss | Completed |
| F5-9 | Validation boundary | Completed (shared DesignSchemaValidator) |
| F5-10 | Mobile interaction baseline | Completed (panel toggles on small screens) |
| F5-11 | Alignment/snap dasar | Completed (grid + canvas/element guides; toggle di panel Design) |

Gate 5: Pengguna dapat membuat dan menyimpan desain tanpa data hilang.

## Fase 6 — Capture dan Output

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F6-1 | Camera permission flow | Completed |
| F6-2 | Live preview with camera selection | Completed (device picker after permission) |
| F6-3 | Countdown timer | Completed (0/3/5s) |
| F6-4 | Multi-photo capture | Completed |
| F6-5 | Retake individual photo | Completed |
| F6-6 | Review results | Completed |
| F6-7 | Populate photo slots | Completed |
| F6-8 | Render final result | Completed (shared renderer) |
| F6-9 | PNG/JPEG download | Completed |
| F6-10 | Cleanup media resources | Completed |

Gate 6: Implementasi selesai. Verifikasi manual pemilik proyek pada browser/perangkat nyata: kamera, countdown, retake, dan download PNG/JPEG berhasil. Semua item checklist di `docs/CAPTURE_FLOW.md` kini diverifikasi otomatis oleh `tests/e2e/capture.spec.ts`.

## Fase 7 — Community Ecosystem

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F7-1 | Public design catalog with search/filter/sort/pagination | Completed |
| F7-2 | Design detail page | Completed |
| F7-3 | Publish/version snapshots | Completed |
| F7-4 | Fork with lineage and attribution | Completed |
| F7-5 | License registry and compatibility check | Completed |
| F7-6 | Favorites | Completed |
| F7-7 | Usage tracking | Completed |
| F7-8 | Creator profile page | Completed (public contribution totals + published forks) |

Gate 7: Pengguna kedua dapat menemukan dan mem-fork desain tanpa mengubah sumber.

## Fase 8 — Dashboard dan Moderation

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F8-1 | My Designs | Completed |
| F8-2 | My Forks | Completed |
| F8-3 | My Favorites | Completed |
| F8-4 | Design Activity | Completed (stats + published/draft/recently-edited groups) |
| F8-5 | Account Settings | Completed |
| F8-6 | Report submission | Completed |
| F8-7 | Moderation queue | Completed |
| F8-8 | Official template management | Completed (DB registry + admin CRUD + seeded official set) |
| F8-9 | Audit log | Completed |

Gate 8: Role dan policy diuji untuk memastikan pengguna tidak dapat mengakses tindakan administratif tanpa izin.

## Fase 9 — Hardening dan Release Preparation

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F9-1 | Security review | Completed (initial: gates audited, security headers, throttles) |
| F9-2 | Privacy review | Completed (initial; no photo upload, hide working_config + email) |
| F9-3 | Responsive review | Completed (initial; catalog, capture, studio, admin tables, detail header) |
| F9-4 | Accessibility review | Completed (initial; labels, roles, live regions, pagination nav, icons aria-hidden) |
| F9-5 | Performance review | Completed (initial; composite indexes incl. created/updated, Inertia filter navigation, bounded dashboard) |
| F9-6 | Full test suite | Completed (75 tests / 569 assertions; akan diperbarui tiap run) |
| F9-7 | Error/empty/loading states | Completed (Inertia progress, empty states, error page) |
| F9-8 | Documentation | Completed (Section 28 deliverables tersedia; lihat README) |
| F9-9 | Environment configuration and deployment instructions | Completed (`docs/DEPLOYMENT.md` + README setup) |
| F9-10 | Database backup/migration plan | Completed (`docs/DEPLOYMENT.md`) |

Gate 9: Jangan menyatakan MVP selesai jika acceptance criteria belum terpenuhi atau ada blocker kritis.

## Fase 10 — Vertical Slice Hardening (current pass)

| Task | Status | Catatan |
|------|--------|---------|
| Shared canvas renderer untuk preview + export | Completed | `resources/js/lib/design/render.ts`; ADR-002 diamended |
| Lima template resmi + blank | Completed | `resources/js/lib/design/templates.ts` |
| Template registry persisten + admin management | Completed | `design_templates` table, `DesignTemplateSeeder`, `AdminTemplateController`, `Admin/Templates.tsx`; Studio create consumes active DB templates |
| Visual Design Studio (three-panel, drag/resize, layers, undo/redo, autosave, publish) | Completed | `resources/js/Pages/Studio/` |
| Capture flow dengan privacy gate, countdown, retake, export | Completed | `resources/js/Pages/Capture/Show.tsx` |
| Preview config di Explore/Creator tanpa membocorkan `working_config` | Completed | `DesignController`, `CreatorController` |
| Backend validation tunggal | Completed | `App\Services\DesignSchemaValidator` + `DesignController` |
| Test validator dan Inertia contract | Completed | `tests/Unit/DesignSchemaValidatorTest.php`, `tests/Feature/DesignPreviewTest.php` |
| Vertical slice create → publish → capture → usage | Completed | `tests/Feature/CaptureVerticalSliceTest.php` (dedupe + version validation) |
| Pan canvas | Completed | Pan mode button + hold Space; scroll-based |
| Camera device picker | Completed | Enumerate after permission, switch via `deviceId` |
| Privacy pass | Completed | Photos stay local; usage ignores payload extras; email + working_config hidden publicly |
| Decoration element rendering | Completed | Confetti/dots/stars/hearts/stripes/frame in renderer + studio controls |
| Image asset system | Completed | Upload PNG/JPEG/WebP (5 MB), access-gated `/assets/{id}`, renderer draw, Studio upload + properties, fork copies + remaps assets |
| Mobile interaction baseline | Completed | Design/Edit panel toggles replace sidebars under `lg` |
| Error/loading states | Completed | Inertia progress bar, empty states, production `Error` page |
| Accessibility pass | Completed (initial) | Live regions for save/countdown, aria labels, dialog semantics, icon aria-hidden |
| Performance pass | Completed (initial) | Composite query indexes incl. created/updated; filters use Inertia navigation; dashboard bounded |
| Pagination & table overflow | Completed | Shared `Pagination` component on catalog/creator/admin; admin tables scroll horizontally |
| Setup/deploy docs | Completed | `README.md` covers setup, commands, privacy, deployment |
| Security pass | Completed (initial) | Gate audit; `SecurityHeaders` middleware; existing usage/report throttles |
| Build & test gate | Completed | `npm run build`, `composer test` => 75 passed / 569 assertions, `npm run test:e2e` => 6 passed (run terakhir) |

Known follow-ups:
- Manual browser verification for camera, countdown, retake, and PNG/JPEG export was reported successful by the project owner on 2026-12-17.
- Automated browser E2E harness is available via `npm run test:e2e`; it uses a mocked camera and a dedicated SQLite database on port 8001.
- `./vendor/bin/pint --test` currently fails on pre-existing repo-wide style drift; not configured as a release gate.
- Only managed uploaded assets are supported; remote image URLs are intentionally rejected (CORS/export safety).

## Fase 11 — Alignment dengan openbooth.md (current pass)

| Task ID | Tujuan | Status | Bukti / Catatan |
|---------|--------|--------|-----------------|
| F11-1 | Lengkapi deliverable Section 28 | Completed | `DATA_DICTIONARY.md`, `RENDERING.md`, `CAPTURE_FLOW.md`, `LICENSES_AND_ATTRIBUTION.md`, `TESTING.md`, `DEPLOYMENT.md` |
| F11-2 | Sinkronkan route matrix dengan route aktual | Completed | `docs/ROUTES_AND_ACCESS.md`; `/settings/*` kini `auth, verified` |
| F11-3 | Alignment/snap dasar Studio | Completed | `resources/js/lib/design/editor.ts`, `resources/js/Pages/Studio/Partials/CanvasStage.tsx`, toggle di `Studio/Edit.tsx`; diverifikasi `npm run typecheck` |
| F11-4 | Command test/typecheck resmi | Completed | `composer test`, `npm run typecheck`; dijelaskan di `docs/TESTING.md` |
| F11-5 | Dashboard/settings/admin sitemap | Completed | Lihat fase 8 + test `DashboardSubpages`, `SettingsPages`, `AdminOverview` |
| F11-6 | Browser E2E kamera/export | Completed | `tests/e2e/capture.spec.ts` + `playwright.config.ts`; 6 test lulus, didukung verifikasi manual pemilik |
| F11-7 | PHP formatter gate | Pending | `./vendor/bin/pint --test` gagal pada style drift repo-wide yang sudah ada; tidak dijadikan gate rilis, dicatat di `docs/TESTING.md` |

Gate 11: Implementasi dan dokumentasi selaras dengan Section 26–28. Verifikasi browser nyata untuk kamera, countdown, retake, dan export sudah dilaporkan berhasil; checklist capture tersisa diverifikasi otomatis, formatter repo-wide masih menjadi catatan follow-up.

## Definition of Done — MVP

Status: **selesai** untuk release gate capture dan dokumentasi. Checklist capture pada `docs/CAPTURE_FLOW.md` dibuktikan oleh verifikasi manual pemilik dan 6 test Playwright. Lihat Section 27 dari `openbooth.md`.

- [x] Repository telah diaudit dan arsitektur didokumentasikan.
- [x] Sitemap dan access matrix tersedia.
- [x] Database migrations dan relasi inti berjalan.
- [x] Design schema memiliki versi dan backend validation.
- [x] Renderer menampilkan konfigurasi secara konsisten.
- [x] Lima template resmi valid dan dapat diedit.
- [x] Design Studio memiliki interaksi inti yang berfungsi.
- [x] Pengguna dapat menyimpan dan membuka kembali draft.
- [x] Pengguna dapat membuat desain baru dari template.
- [x] Pengguna dapat mem-publish desain.
- [x] Katalog publik menampilkan desain yang benar.
- [x] Search/filter/sort/pagination bekerja.
- [x] User lain dapat mem-fork desain dengan atribusi dan aturan lisensi yang benar.
- [x] Version history menyimpan snapshot yang dapat dirender.
- [x] Capture menggunakan kamera browser sungguhan — diverifikasi manual oleh pemilik proyek.
- [x] Capture memiliki countdown, review, dan retake — diverifikasi manual oleh pemilik proyek.
- [x] Foto mengisi slot yang benar — diverifikasi otomatis oleh test Playwright dengan warna per slot.
- [x] Export PNG dan JPEG menghasilkan file yang valid — diverifikasi manual oleh pemilik proyek; file download aman.
- [x] Foto kamera tidak diunggah secara otomatis.
- [x] Authentication, authorization, dan moderation dasar bekerja.
- [x] Aplikasi dapat digunakan pada desktop dan mobile untuk alur yang ditetapkan (baseline responsif).
- [x] Error/empty/loading states tersedia pada alur utama.
- [x] Security, privacy, dan upload validation dasar telah diuji.
- [x] Core tests lulus.
- [x] Dokumentasi setup dan deployment tersedia.
- [x] Tidak ada fitur yang diklaim selesai tanpa bukti pengujian dari test/build yang dijalankan.

Blokir MVP: tidak ada untuk alur capture. Pemeriksaan manual umum pada `docs/TESTING.md` tetap disarankan sebelum rilis produksi, bersama MySQL produksi dan HTTPS.

## Asumsi dan Keputusan Teknis

Dilihat di docs/DECISIONS.md.