# Data Dictionary — Open Booth

Ringkasan field penting dan invariantnya. Definisi tabel lengkap ada di `docs/ERD.md`; skema fisik ada di `database/migrations/`.

## users

| Field | Tipe | Aturan / Catatan |
|-------|------|------------------|
| id | bigint PK | Identifier pengguna. |
| username | string unique | Dipakai URL creator profile. |
| email | string unique | Disembunyikan dari response publik. |
| password | string | Hash Laravel; password plaintext tidak pernah disimpan. |
| role | enum `user`, `moderator`, `admin` | Sumber otorisasi admin/moderation. |
| status | enum `active`, `suspended`, `pending_deletion`, `deleted` | Akun dihapus ditandai `deleted`, bukan dihapus fisik. |
| email_verified_at | timestamp nullable | Verifikasi email Breeze. |
| profile_image_path, bio | nullable | Data profil opsional. |
| deleted_at | timestamp nullable | Kolom tersedia; model `User` saat ini tidak memakai `SoftDeletes`. |

Aturan hapus akun: `ProfileController::destroy` meng-anonimisasi identitas, mengubah password menjadi nilai acak, mengarsipkan draft milik user, dan mempertahankan baris agar atribusi published/fork tetap terbaca.

## designs

| Field | Tipe | Aturan / Catatan |
|-------|------|------------------|
| id | bigint PK | Identifier desain. |
| user_id | bigint FK | Owner. |
| slug | string unique | Dipakai route publik dan studio. |
| working_config | JSON | Draft yang masih bisa diedit; tidak dikirim ke katalog publik. |
| schema_version | string | Harus `1.0` untuk MVP. |
| visibility | enum `draft`, `published`, `hidden`, `archived` | Hanya `published` yang muncul di katalog publik. |
| parent_design_id | bigint FK nullable | Parent fork langsung. |
| source_design_id | bigint FK nullable | Sumber asal fork. |
| source_version_id | bigint FK nullable | Snapshot versi yang dipakai fork. |
| latest_published_version_id | bigint FK nullable | Versi published terbaru untuk preview/capture/fork. |
| license_id | bigint FK nullable | Lisensi aktif saat publish. |
| slot_count | int nullable | Turunan `working_config`, dipakai filter katalog. |
| canvas_width, canvas_height | int nullable | Turunan konfigurasi kanvas. |
| orientation | enum `portrait`, `landscape`, `square` nullable | Turunan rasio kanvas, dipakai filter katalog. |
| usage_count, fork_count | int | Counter denormalisasi. |
| published_at | timestamp nullable | Waktu publish terakhir. |
| deleted_at | timestamp nullable | Soft delete model `Design`. |

## design_versions

| Field | Tipe | Aturan / Catatan |
|-------|------|------------------|
| id | bigint PK | Identifier snapshot. |
| design_id | bigint FK | Desain pemilik versi. |
| version_number | int | Monoton per desain. |
| design_config | JSON | Snapshot immutable; tidak berubah saat draft diedit. |
| schema_version | string | Versi schema snapshot. |
| license_id | bigint FK nullable | Lisensi yang disetujui saat publish. |
| published_by | bigint FK nullable | User yang melakukan publish. |
| published_at | timestamp nullable | Waktu publish. |

## design_forks

| Field | Tipe | Aturan / Catatan |
|-------|------|------------------|
| forked_design_id | bigint unique FK | Desain hasil fork. |
| source_design_id | bigint FK | Desain sumber. |
| source_version_id | bigint FK | Versi sumber yang dipakai. |
| direct_parent_design_id | bigint FK nullable | Parent langsung bila fork berantai. |
| original_design_id | bigint FK | Sumber paling awal. |
| original_creator_id | bigint FK | Creator asal untuk atribusi. |
| created_by | bigint FK | Pembuat fork. |

## Tabel pendukung

| Tabel | Field penting | Aturan / Catatan |
|-------|---------------|------------------|
| licenses | identifier, name, official_url, allows_commercial, allows_modification, allows_redistribution, requires_attribution, requires_share_alike, active | Registry lisensi terverifikasi; `allowsForking()` = modification AND redistribution. |
| design_favorites | user_id, design_id | Unik per pasangan; hanya desain published yang ditampilkan. |
| design_tag / tags | design_id, tag_id, name, slug | Tag publik untuk filter katalog. |
| design_assets | design_id, uploaded_by, file_path, mime_type, file_size, width, height, checksum, license_source | Disimpan privat; akses lewat `/assets/{id}`; PNG/JPEG/WebP maks 5 MB. |
| design_usages | design_id, published_version_id, session_id, completed_at | Hanya metadata penggunaan; tidak menyimpan foto. |
| design_reports | reporter_user_id, design_id, reason, status, reviewed_by, reviewed_at, resolution_note | Alasan wajib; status awal `pending`. |
| moderation_actions | moderator_id, target_type, target_id, action, reason, metadata | Mencatat tindakan moderator beserta alasan. |
| audit_logs | user_id, action, target_type, target_id, old_values, new_values, ip_address | Jejak perubahan administratif/moderasi. |
| design_templates | name, slug, category, config, active, sort_order | Registry template resmi yang dipakai Studio; tidak mengubah config template sumber saat diedit user. |

## Turunan dan batas

- `Design::metadataFromConfig()` menghitung `slot_count`, `canvas_width`, `canvas_height`, dan `orientation` dari konfigurasi.
- Backend `DesignSchemaValidator` bersifat otoritatif; semua tulisan konfigurasi melewatinya.
- Satu desain maksimal 50 elemen dan 8 photo slot; kanvas 300–2400 px lebar, 300–3600 px tinggi.
- Snapshot published tidak boleh ditulis ulang. Restore versi menghasilkan draft working copy baru.
