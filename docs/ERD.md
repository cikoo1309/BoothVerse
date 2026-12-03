# Entity Relationship Diagram — Open Booth

## Tabel Inti (Section 17.1)

### users
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| username | varchar(255) UNIQUE | NO | |
| email | varchar(255) UNIQUE | NO | |
| password | varchar(255) | NO | Hash, tidak plaintext |
| email_verified_at | timestamp | YES | |
| profile_image_path | varchar(500) | YES | |
| bio | text | YES | |
| status | enum | NO | active, suspended, pending_deletion, deleted |
| role | enum | NO | user, moderator, admin |
| created_at, updated_at | timestamp | YES | |
| deleted_at | timestamp | YES | Soft delete |

### designs
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| user_id | bigint FK | NO | owner |
| parent_design_id | bigint FK | YES | direct parent fork |
| source_design_id | bigint FK | YES | original source |
| source_version_id | bigint FK | YES | design_versions.id |
| name | varchar(255) | NO | |
| slug | varchar(255) UNIQUE | NO | |
| description | text | YES | |
| working_config | JSON | NO | Draft configuration |
| schema_version | varchar(20) | NO | |
| preview_path | varchar(500) | YES | |
| visibility | enum | NO | draft, published, hidden, archived |
| license_id | bigint FK | YES | licenses.id |
| latest_published_version_id | bigint FK | YES | design_versions.id |
| usage_count | bigint | NO | Default 0 |
| fork_count | bigint | NO | Default 0 |
| created_at, updated_at | timestamp | YES | |
| published_at | timestamp | YES | |
| deleted_at | timestamp | YES | Soft delete |

### design_versions
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| design_id | bigint FK | NO | designs.id |
| version_number | int | NO | 1, 2, 3... |
| design_config | JSON | NO | Immutable snapshot |
| schema_version | varchar(20) | NO | |
| preview_path | varchar(500) | YES | |
| change_description | text | YES | |
| license_id | bigint FK | YES | Snapshot at publish |
| published_by | bigint FK | YES | users.id |
| published_at | timestamp | YES | |
| created_at | timestamp | YES | |

### design_forks
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| forked_design_id | bigint UNIQUE | NO | designs.id |
| source_design_id | bigint FK | NO | designs.id |
| source_version_id | bigint FK | NO | design_versions.id |
| direct_parent_design_id | bigint FK | YES | designs.id |
| original_design_id | bigint FK | NO | designs.id |
| original_creator_id | bigint FK | NO | users.id |
| created_by | bigint FK | NO | users.id |
| created_at | timestamp | YES | |

### design_favorites
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| user_id | bigint FK | NO | users.id |
| design_id | bigint FK | NO | designs.id |
| created_at | timestamp | YES | |
| Unique (user_id, design_id) | | | |

### tags
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| name | varchar(100) UNIQUE | NO | |
| slug | varchar(100) UNIQUE | NO | |
| created_at, updated_at | timestamp | YES | |

### design_tag (pivot)
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| design_id | bigint FK | NO | designs.id |
| tag_id | bigint FK | NO | tags.id |
| Unique (design_id, tag_id) | | | |

### design_assets
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| design_id | bigint FK | NO | designs.id |
| uploaded_by | bigint FK | NO | users.id |
| asset_type | enum | NO | image, decoration, background |
| storage_disk | varchar(50) | NO | |
| file_path | varchar(500) | NO | |
| mime_type | varchar(100) | NO | |
| file_size | int | NO | |
| width | int | YES | |
| height | int | YES | |
| checksum | varchar(64) | YES | |
| license_source | text | YES | |
| created_at | timestamp | YES | |

### design_usages
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| design_id | bigint FK | NO | designs.id |
| published_version_id | bigint FK | YES | design_versions.id |
| session_id | varchar(255) | NO | Safe reference for deduplication |
| completed_at | timestamp | NO | |
| created_at | timestamp | YES | |

### design_reports
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| reporter_user_id | bigint FK | YES | users.id |
| design_id | bigint FK | NO | designs.id |
| reason | enum | NO | Spam, Inappropriate, Copyright, Other |
| details | text | YES | |
| status | enum | NO | pending, reviewing, resolved, dismissed |
| reviewed_by | bigint FK | YES | users.id |
| reviewed_at | timestamp | YES | |
| resolution_note | text | YES | |
| created_at | timestamp | YES | |

### moderation_actions
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| moderator_id | bigint FK | NO | users.id |
| target_type | varchar(50) | NO | design, report, user |
| target_id | bigint | NO | |
| action | enum | NO | hide, unpublish, restore, suspend, warn |
| reason | text | NO | |
| metadata | JSON | YES | Non-sensitive only |
| created_at | timestamp | YES | |

### audit_logs
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| user_id | bigint FK | YES | users.id |
| action | varchar(100) | NO | |
| target_type | varchar(50) | YES | |
| target_id | bigint | YES | |
| old_values | JSON | YES | |
| new_values | JSON | YES | |
| ip_address | varchar(45) | YES | |
| created_at | timestamp | YES | |

### licenses (registry)
| Kolom | Tipe | Null | Keterangan |
|-------|------|------|------------|
| id | bigint PK | NO | |
| identifier | varchar(50) UNIQUE | NO | cc0, by, by-sa, by-nc |
| name | varchar(100) | NO | |
| version | varchar(20) | NO | 1.0, 4.0 |
| official_url | varchar(500) | NO | |
| allows_commercial | boolean | NO | |
| allows_modification | boolean | NO | |
| allows_redistribution | boolean | NO | |
| requires_attribution | boolean | NO | |
| requires_share_alike | boolean | NO | |
| active | boolean | NO | Default true |
| created_at, updated_at | timestamp | YES | |