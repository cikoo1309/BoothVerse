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

Gate 6: Uji camera mock dan manual test di browser/perangkat nyata.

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
| F7-8 | Creator profile page | Completed |

Gate 7: Pengguna kedua dapat menemukan dan mem-fork desain tanpa mengubah sumber.

## Fase 8 — Dashboard dan Moderation

| Task ID | Tujuan | Status |
|---------|--------|--------|
| F8-1 | My Designs | Completed |
| F8-2 | My Forks | Completed |
| F8-3 | My Favorites | Completed |
| F8-4 | Design Activity | Completed |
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
| F9-6 | Full test suite | Completed (65 tests / 274 assertions) |
| F9-7 | Error/empty/loading states | Completed (Inertia progress, empty states, error page) |
| F9-8 | Documentation | Completed (README + docs updated) |
| F9-9 | Environment configuration and deployment instructions | Completed (README setup + deploy notes) |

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
| Build & test gate | Completed | `npm run build`, `php artisan test` => 65 passed |

Known follow-ups:
- Full browser E2E run remains (no automated browser harness yet).
- Only managed uploaded assets are supported; remote image URLs are intentionally rejected (CORS/export safety).

## Definition of Done — MVP

Lihat Section 27. MVP hanya dinyatakan selesai jika semua kriteria kritis terpenuhi dan diuji.

## Asumsi dan Keputusan Teknis

Dilihat di docs/DECISIONS.md.