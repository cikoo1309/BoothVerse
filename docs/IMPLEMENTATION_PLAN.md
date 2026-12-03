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
| docs/IMPLEMENTATION_PLAN.md (this file) | In progress |
| docs/DECISIONS.md | Pending |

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
| F2-7 | Implement error handling convention | In Progress | app/Exceptions/ |
| F2-8 | Basic layout/navigation | Pending | resources/js/, routes/web.php |
| F2-9 | Test foundation (auth, migration, schema validation) | Pending | tests/ |

Gate 2: Migration, authentication, authorization, dan schema validation harus lulus test.

## Fase 3 — Renderer dan Format Engine

| Task ID | Tujuan | Status | File yang Terdampak |
|---------|--------|--------|---------------------|
| F3-1 | Implement Preset Registry | Pending | app/Services/PresetRegistry.php |
| F3-2 | Implement SVG-based renderer | Pending | resources/js/components/renderer/ |
| F3-3 | Photo slot rendering with fit | Pending | resources/js/components/renderer/ |
| F3-4 | Text, shape, background, border, decoration | Pending | resources/js/components/renderer/ |
| F3-5 | Safe margin and clipping | Pending | resources/js/components/renderer/ |
| F3-6 | Preview thumbnail generation | Pending | resources/js/components/renderer/ |
| F3-7 | Export PNG/JPEG | Pending | resources/js/components/renderer/export/ |
| F3-8 | Vertical slice test | Pending | tests/, resources/js/ |

Gate 3: Preview dan export harus terbukti menggunakan sumber konfigurasi yang sama.

## Fase 4 — Lima Template Resmi

| Task ID | Template | Status |
|---------|----------|--------|
| F4-1 | Template 01 — Classic Strip (600x1800) | Pending |
| F4-2 | Template 02 — Minimal Editorial | Pending |
| F4-3 | Template 03 — Retro Film | Pending |
| F4-4 | Template 04 — Soft Pastel | Pending |
| F4-5 | Template 05 — Celebration | Pending |

Gate 4: Kelima template lolos workflow di atas.

## Fase 5 — Design Studio

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F5-1 | Three-panel editor layout | Pending |
| F5-2 | Add/select/move/resize/delete/duplicate elements | Pending |
| F5-3 | Property panel per element type | Pending |
| F5-4 | Layer ordering | Pending |
| F5-5 | Zoom/pan/fit canvas | Pending |
| F5-6 | Undo/redo with command stack | Pending |
| F5-7 | Save/autosave with debounce | Pending |
| F5-8 | Reopen draft without data loss | Pending |
| F5-9 | Validation boundary | Pending |
| F5-10 | Mobile interaction baseline | Pending |

Gate 5: Pengguna dapat membuat dan menyimpan desain tanpa data hilang.

## Fase 6 — Capture dan Output

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F6-1 | Camera permission flow | Pending |
| F6-2 | Live preview with camera selection | Pending |
| F6-3 | Countdown timer | Pending |
| F6-4 | Multi-photo capture | Pending |
| F6-5 | Retake individual photo | Pending |
| F6-6 | Review results | Pending |
| F6-7 | Populate photo slots | Pending |
| F6-8 | Render final result | Pending |
| F6-9 | PNG/JPEG download | Pending |
| F6-10 | Cleanup media resources | Pending |

Gate 6: Uji camera mock dan manual test di browser/perangkat nyata.

## Fase 7 — Community Ecosystem

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F7-1 | Public design catalog with search/filter/sort/pagination | Pending |
| F7-2 | Design detail page | Pending |
| F7-3 | Publish/version snapshots | Pending |
| F7-4 | Fork with lineage and attribution | Pending |
| F7-5 | License registry and compatibility check | Pending |
| F7-6 | Favorites | Pending |
| F7-7 | Usage tracking | Pending |
| F7-8 | Creator profile page | Pending |

Gate 7: Pengguna kedua dapat menemukan dan mem-fork desain tanpa mengubah sumber.

## Fase 8 — Dashboard dan Moderation

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F8-1 | My Designs | Pending |
| F8-2 | My Forks | Pending |
| F8-3 | My Favorites | Pending |
| F8-4 | Design Activity | Pending |
| F8-5 | Account Settings | Pending |
| F8-6 | Report submission | Pending |
| F8-7 | Moderation queue | Pending |
| F8-8 | Official template management | Pending |
| F8-9 | Audit log | Pending |

Gate 8: Role dan policy diuji untuk memastikan pengguna tidak dapat mengakses tindakan administratif tanpa izin.

## Fase 9 — Hardening dan Release Preparation

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F9-1 | Security review | Pending |
| F9-2 | Privacy review | Pending |
| F9-3 | Responsive review | Pending |
| F9-4 | Accessibility review | Pending |
| F9-5 | Performance review | Pending |
| F9-6 | Full test suite | Pending |
| F9-7 | Error/empty/loading states | Pending |
| F9-8 | Documentation | Pending |
| F9-9 | Environment configuration and deployment instructions | Pending |

Gate 9: Jangan menyatakan MVP selesai jika acceptance criteria belum terpenuhi atau ada blocker kritis.

## Definition of Done — MVP

Lihat Section 27. MVP hanya dinyatakan selesai jika semua kriteria kritis terpenuhi dan diuji.

## Asumsi dan Keputusan Teknis

Dilihat di docs/DECISIONS.md.