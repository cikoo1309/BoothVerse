# Architecture Overview — Open Booth

## Stack yang Dipilih
| Layer | Teknologi | Versi |
|-------|-----------|-------|
| Backend | Laravel 11 | PHP 8.4.24 |
| Database | MySQL | 8.4.3 |
| Frontend | Inertia.js + React + TypeScript | Terbaru (stabil) |
| Styling | Tailwind CSS | Terbaru |
| Authentication | Laravel Breeze | Session-based |
| Asset Bundler | Vite | Terbaru |
| Testing | PHPUnit | Laravel built-in |

## Arsitektur Layer (Section 8.3)

Presentation Layer (Inertia + React): Pages dan Components.
Application Layer (Laravel): Controllers, Form Requests, Services, Policies.
Domain Layer: Design Configuration Schema v1, Schema Validator, License Registry, Preset Registry, Renderer, Capture State Machine.
Infrastructure Layer: MySQL (Eloquent), Laravel Filesystem, Cache.

## Batasan Tanggung Jawab

1. Domain/design configuration — tipe data, schema, validation, migration.
2. Editor interaction — selection, drag, resize, rotate, undo/redo (React state only).
3. Renderer — SVG-based, reads config, produces preview/export.
4. Capture module — kamera, countdown, capture sequence, retake, session state.
5. Export module — PNG/JPEG from same renderer as preview.
6. Application/backend — user, design, publishing, fork, favorites, licensing, moderation.
7. Infrastructure — database, filesystem, cache.

## Rendering Architecture (Section 8.4)

Satu sumber kebenaran: design configuration JSON. Preview dan export menggunakan renderer yang sama. SVG-based scene graph. Tidak menjalankan arbitrary JS dari config. Tunggu document.fonts.ready dan image sebelum export.

## Capture State Machine (Section 13.2)

ready -> requesting_permission -> camera_preview -> countdown -> capturing -> review -> retaking -> review -> rendering -> completed -> cancelled. Error state at any point. Valid transitions only.

## Role & Policy Matrix

| Role | Read Public | Create Design | Edit Own | Publish | Fork | Favorite | Moderate | Admin |
|------|------------|---------------|----------|---------|------|----------|----------|-------|
| Guest | Yes | No | No | No | No | No | No | No |
| User | Yes | Yes | Yes (own) | Yes (own) | Yes (license) | Yes | No | No |
| Moderator | Yes | Yes | Yes (own) | Yes (own) | Yes | Yes | Yes | No |
| Admin | Yes | Yes | Yes (own) | Yes (own) | Yes | Yes | Yes | Yes |

## License & MVP Bounds

CC0 1.0, CC BY 4.0, CC BY-SA 4.0, CC BY-NC 4.0. Fork only if license allows. Asset upload: PNG/JPEG/WebP only. Camera: local-first, no auto-upload.