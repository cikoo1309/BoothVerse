# Routes and Access Matrix — Open Booth

Routing mengikuti Laravel + Inertia. Route yang mengubah data dilindungi `auth` dan/atau policy/Gate di backend. Nama route di bawah mengikuti `php artisan route:list`.

## Public pages

| Route | Method | Nama route | Akses |
|-------|--------|------------|-------|
| `/` | GET | — | Public |
| `/designs` | GET | `designs.index` | Public; query `search`, `tag`, `license`, `slot_count`, `orientation`, `sort` |
| `/designs/{design:slug}` | GET | `designs.show` | Public untuk `published` |
| `/designs/{design:slug}/use` | GET | `capture.show` | Public untuk `published` |
| `/capture/{design:slug}` | GET | `capture.setup` | Alias capture |
| `/designs/{design:slug}/usage` | POST | `designs.usage` | Public, `throttle:60,1`, metadata saja |
| `/assets/{asset}` | GET | `assets.show` | Published design, atau owner/moderator |
| `/creators/{user:username}` | GET | `creators.show` | Public |
| `/terms` | GET | `terms` | Public |
| `/privacy` | GET | `privacy` | Public |
| `/licensing` | GET | `licensing` | Public |
| `/help` | GET | `help` | Public |
| `/login`, `/register`, `/forgot-password`, `/reset-password/{token}` | GET/POST | Breeze | Guest |
| `/verify-email/{id}/{hash}` | GET | `verification.verify` | Auth + signed |

## Authenticated + verified

| Route | Method | Nama route | Akses |
|-------|--------|------------|-------|
| `/dashboard` | GET | `dashboard` | Auth + verified |
| `/dashboard/designs` | GET | `dashboard.designs` | Owner designs |
| `/dashboard/forks` | GET | `dashboard.forks` | Owner forks |
| `/dashboard/favorites` | GET | `dashboard.favorites` | Owner favorites (published only) |
| `/dashboard/designs/{design:slug}/versions` | GET | `dashboard.designs.versions` | Owner atau moderator |
| `/settings/account` | GET | `settings.account` | Auth + verified |
| `/settings/profile` | GET | `settings.profile` | Auth + verified |
| `/settings/security` | GET | `settings.security` | Auth + verified |

Update profil tetap memakai `PATCH /profile`; ganti password memakai `PUT /password`; hapus akun memakai `DELETE /profile`. Ketiganya berada di grup `auth` Breeze.

## Authenticated design routes

| Route | Method | Nama route | Akses |
|-------|--------|------------|-------|
| `/designs` | POST | `designs.store` | Auth |
| `/designs/{design:slug}` | PUT / DELETE | `designs.update`, `designs.destroy` | Owner; delete juga admin |
| `/designs/{design:slug}/publish` | POST | `designs.publish` | Owner + schema valid + lisensi |
| `/designs/{design:slug}/unpublish` | POST | `designs.unpublish` | Owner atau moderator |
| `/designs/{design:slug}/versions/{version}/restore` | POST | `designs.versions.restore` | Owner |
| `/designs/{design:slug}/fork` | POST | `designs.fork` | Auth + lisensi mengizinkan |
| `/designs/{design:slug}/favorite` | POST | `designs.favorite` | Auth |
| `/designs/{design:slug}/report` | POST | `designs.report` | Auth, `throttle:10,1` |
| `/designs/{design:slug}/assets` | POST | `designs.assets.store` | Owner |
| `/designs/{design:slug}/assets/{asset}` | DELETE | `designs.assets.destroy` | Owner |
| `/studio/new` | GET | `studio.create` | Auth |
| `/studio/{design:slug}/edit` | GET | `studio.edit` | Owner (owner check di closure route) |
| `/profile` | GET / PATCH / DELETE | `profile.edit`, `profile.update`, `profile.destroy` | Auth |

## Admin and moderation

Semua route di bawah berada di grup `auth`. Otorisasi dilakukan di controller melalui `Gate::authorize(...)` / policy, bukan middleware `role:` literal.

| Route | Method | Nama route | Kemampuan efektif |
|-------|--------|------------|-------------------|
| `/admin` | GET | `admin.index` | `viewAny` DesignReport → moderator/admin |
| `/admin/reports` | GET | `admin.reports.index` | `viewAny` DesignReport |
| `/admin/reports/{report}` | PATCH | `admin.reports.resolve` | `review` DesignReport |
| `/admin/audit-logs` | GET | `admin.audit-logs.index` | `viewAuditLogs` → admin |
| `/admin/tags` | GET / POST / DELETE | `admin.tags.*` | `manageTags` → admin |
| `/admin/templates` | GET / POST / PUT / DELETE | `admin.templates.*` | `manageTemplates` → admin |
| `/admin/users` | GET / PATCH | `admin.users.*` | `manageUsers` → admin |

`/admin/designs` dan `/admin/settings` tidak diimplementasikan pada MVP; moderation queue dan management lain sudah tercakup di atas.

## Policies

### DesignPolicy
- `viewAny`: true untuk semua.
- `view`: published, atau owner, atau admin/moderator.
- `create`: authenticated.
- `update`: owner.
- `delete`: owner atau admin.
- `publish`: owner.
- `unpublish`: owner atau moderator.
- `fork`: authenticated dan `License::allowsForking()`.
- `favorite`: authenticated.

### ModerationPolicy
- `viewAny`, `review`, `hide`, `restore`: moderator atau admin.

### AdminPolicy
- `manageUsers`, `manageTemplates`, `manageTags`, `viewAuditLogs`: admin.

## Access rules

1. Guest hanya dapat membaca desain `published` dan halaman publik.
2. Draft hanya dapat dibaca owner dan role administratif.
3. Pengguna hanya dapat mengedit desain miliknya.
4. Fork membuat record desain baru; sumber tidak diubah.
5. Moderator/admin tidak mengubah konfigurasi desain secara diam-diam; tindakan tercatat di `moderation_actions` dan `audit_logs`.
6. Semua keputusan otorisasi diverifikasi backend meskipun request dibuat langsung.
7. Hapus akun menganonimisasi user, mengarsipkan draft, dan mempertahankan atribusi published/fork.
