# Routes and Access Matrix — Open Booth

Routing mengikuti konvensi Laravel + Inertia.js. Semua route yang mengubah data dilindungi oleh middleware auth dan policy.

## 5.1 Public Pages

| Route | Method | Access | Middleware |
|-------|--------|--------|------------|
| / | GET | Public | None |
| /designs | GET | Public | None |
| /designs?search=... | GET | Public | None |
| /designs/{slug} | GET | Public (published only) | None |
| /creators/{username} | GET | Public | None |
| /designs/{slug}/use | GET | Public (published only) | None |
| /assets/{asset} | GET | Published design, or owner/moderator | None |
| /login | GET | Guest/auth redirect | Guest |
| /register | GET | Guest/auth redirect | Guest |
| /forgot-password | GET | Guest | Guest |
| /reset-password/{token} | GET | Guest | Guest |
| /verify-email/{id}/{hash} | GET | Authenticated | Auth, Signed |
| /terms | GET | Public | None |
| /privacy | GET | Public | None |
| /licensing | GET | Public | None |
| /help | GET | Public | None |

## 5.2 Authenticated Pages

| Route | Method | Access | Middleware |
|-------|--------|--------|------------|
| /dashboard | GET | Auth | auth |
| /dashboard/designs | GET | Auth | auth |
| /studio/new | GET | Auth | auth |
| /studio/{design}/edit | GET | Owner/policy | auth, can:update,design |
| /designs/{design} | PUT | Owner/policy | auth, can:update,design |
| /designs/{design}/assets | POST | Owner/policy | auth, can:update,design |
| /designs/{design}/assets/{asset} | DELETE | Owner/policy | auth, can:update,design |
| /dashboard/forks | GET | Auth | auth |
| /dashboard/favorites | GET | Auth | auth |
| /dashboard/designs/{design}/versions | GET | Owner/policy | auth, can:view,design |
| /settings/account | GET/PUT | Auth | auth, verified |
| /settings/profile | GET/PUT | Auth | auth, verified |
| /settings/security | GET/PUT | Auth | auth, verified |

## 5.3 Admin Pages

| Route | Method | Access | Middleware |
|-------|--------|--------|------------|
| /admin | GET | Admin/Moderator | auth, role:admin|moderator |
| /admin/users | GET | Admin | auth, role:admin |
| /admin/designs | GET | Moderator/Admin | auth, role:admin|moderator |
| /admin/reports | GET | Moderator/Admin | auth, role:admin|moderator |
| /admin/templates | GET | Admin | auth, role:admin |
| /admin/tags | GET | Admin | auth, role:admin |
| /admin/audit-logs | GET | Admin | auth, role:admin |
| /admin/settings | GET | Admin | auth, role:admin |

## Policies

### DesignPolicy
- viewAny: true for all
- view: true if published, or owner, or admin/moderator
- create: true if authenticated
- update: true if owner
- delete: true if owner or admin
- publish: true if owner
- fork: true if authenticated and license allows fork
- favorite: true if authenticated

### ModerationPolicy
- viewAny: true if moderator or admin
- review: true if moderator or admin
- hide: true if moderator or admin
- restore: true if moderator or admin

### AdminPolicy
- manageUsers: true if admin
- manageTemplates: true if admin
- manageTags: true if admin
- viewAuditLogs: true if admin

## Access Rules (Section 3.2)

1. Guest hanya dapat membaca desain status publik dan diterbitkan.
2. Draft hanya dapat dibaca pemilik dan role administratif.
3. Pengguna hanya dapat mengedit desain miliknya.
4. Pengguna tidak boleh mengubah desain orang lain secara langsung.
5. Fork membuat record desain baru yang independen.
6. Moderator/admin tidak boleh diam-diam mengubah karya pengguna.
7. Semua pemeriksaan otorisasi dilakukan di backend.