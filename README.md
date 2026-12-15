# Open Booth

Open Booth is a photobooth design ecosystem: designers publish reusable photobooth layouts, creators discover and fork them, and visitors capture photos locally in the browser using a shared renderer.

## Stack

- Laravel 11 (PHP 8.2+)
- Inertia.js + React + TypeScript
- Tailwind CSS + Vite
- MySQL 8 (SQLite works for local/testing)
- Laravel Breeze (session auth)

## Requirements

- PHP 8.2+ with `pdo`, `mbstring`, `gd`/`imagick` as needed
- Composer
- Node.js 18+ and npm
- MySQL 8 (recommended) or SQLite

## Local Setup

```bash
composer install
cp .env.example .env
php artisan key:generate
# configure DB credentials in .env, then:
php artisan migrate --seed
npm install
npm run dev
php artisan serve
```

The database seeder creates license records, the five official design templates, and an initial admin account. Check `database/seeders/` for the exact seeded credentials and change them immediately outside local development.

## Common Commands

```bash
composer test                  # backend test suite
php artisan test --compact     # backend test suite (ringkas)
npm run typecheck              # TypeScript check tanpa build
npm run build                  # type-check + production assets
npm run dev                    # Vite dev server
php artisan migrate            # apply migrations
php artisan migrate:fresh --seed
```

## Key Routes

- `/` — landing page
- `/designs` — public catalog (search, filter, sort)
- `/designs/{slug}` — design detail
- `/designs/{slug}/use` — capture experience
- `/assets/{asset}` — access-gated design asset (image)
- `/studio/new` — create a design from a template
- `/studio/{slug}/edit` — visual design studio
- `/dashboard` — owner dashboard (designs, favorites)
- `/creators/{username}` — creator profile
- `/admin/*` — moderation, tags, templates, users, audit logs

## Design Studio

The studio is a three-panel editor with drag/resize, snap-to-grid and alignment guides, layer ordering, undo/redo, autosave, and publishing. Pink guides appear when an element aligns to the canvas or another element; disable them with **Snap to grid & guides**. Press and hold `Space` (or toggle **Pan**) to scroll the canvas when zoomed in. On small screens, use the **Design** and **Edit** buttons to switch panels.

Uploaded images (PNG, JPEG, or WebP, up to 5 MB) are stored privately and served through `/assets/{id}`. Access is limited to the owner for drafts and opened up when the design is published. Forking a published design copies its assets so the fork can be edited independently. Only upload images you have the rights to use; remote image URLs are not accepted.

## Privacy and Photos

- Camera access starts only after an explicit **Start camera** action.
- Captured photos are kept in memory in the browser tab and are never uploaded by default.
- Export renders locally via the shared canvas renderer and downloads a PNG/JPEG.
- Usage tracking sends only a design version id, a random session id, and a completion flag — never image data.
- Uploaded decorative assets are stored privately and access-gated; camera-captured photos are still never uploaded.
- Closing the tab discards captured photos.

## Deployment Notes

- Set `APP_ENV=production`, `APP_DEBUG=false`, and a strong `APP_KEY`.
- Point the web root to `public/`.
- Run `php artisan migrate --force`, `php artisan config:cache`, `php artisan route:cache`, and `php artisan view:cache`.
- Run `npm ci && npm run build` during release; commit/build assets are served from `public/build`.
- Serve over HTTPS: browser camera access (`getUserMedia`) requires a secure context.
- Ensure `storage/` and `bootstrap/cache/` are writable by the web server.
- Configure a queue/scheduler if you add background jobs; the current MVP is synchronous.

## Architecture and Decisions

Product and technical documentation lives in `docs/`:

- `docs/REPOSITORY_AUDIT.md` — initial repository audit
- `docs/IMPLEMENTATION_PLAN.md` — phased plan and current status
- `docs/ARCHITECTURE.md` — system architecture
- `docs/DATA_DICTIONARY.md` — important fields and invariants
- `docs/ERD.md` — data model
- `docs/DESIGN_SCHEMA.md` — design config schema
- `docs/RENDERING.md` — preview/export rules
- `docs/CAPTURE_FLOW.md` — camera state machine and browser checklist
- `docs/LICENSES_AND_ATTRIBUTION.md` — license registry and fork attribution
- `docs/DECISIONS.md` — architecture decision records
- `docs/ROUTES_AND_ACCESS.md` — route and authorization map
- `docs/TESTING.md` — commands and manual verification
- `docs/DEPLOYMENT.md` — environment, migration, and release steps

The canonical renderer is Canvas 2D: `resources/js/lib/design/render.ts`. Preview surfaces (catalog, studio, capture) and export all use it so what you see is what you download.

## License

Application code is provided as-is for the Open Booth project. Design licenses are selected per design when publishing.
