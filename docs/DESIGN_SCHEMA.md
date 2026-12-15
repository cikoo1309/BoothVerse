# Design Configuration Schema v1 — Open Booth

Ini adalah kontrak pusat Open Booth. Semua template, editor, backend validation, fork, versioning, preview, capture, dan export harus menggunakan schema ini.

## Aturan Umum (Section 9.1)

1. Setiap konfigurasi memiliki schema_version.
2. Setiap elemen memiliki id unik dan stabil dalam satu desain.
3. Koordinat menggunakan logical pixel dalam ruang desain, bukan posisi layar browser.
4. Canvas memiliki width dan height eksplisit.
5. Posisi dan ukuran elemen mengacu pada canvas.
6. Elemen di luar batas canvas ditolak atau diberi warning sesuai aturan overflow.
7. Semua nilai numerik memiliki batas minimum dan maksimum.
8. Semua jenis elemen memakai allowlist.
9. Konfigurasi tidak boleh menjalankan script, HTML, event handler, atau ekspresi kode.
10. Asset reference harus menunjuk ke asset yang tervalidasi dan memiliki izin akses.
11. Default value harus ditentukan agar renderer tidak menebak.

## Struktur Konfigurasi (Contoh v1)

{
  "schema_version": "1.0",
  "design": {
    "name": "Classic Strip",
    "format": {
      "preset_id": "strip-2x6",
      "width": 600,
      "height": 1800,
      "unit": "px",
      "orientation": "portrait",
      "background_color": "#FFFFFF"
    },
    "background": {
      "type": "solid",
      "color": "#FFFFFF",
      "asset_id": null
    },
    "elements": [
      {
        "id": "photo-slot-1",
        "type": "photo_slot",
        "name": "Photo 1",
        "x": 40,
        "y": 70,
        "width": 520,
        "height": 330,
        "rotation": 0,
        "z_index": 1,
        "visible": true,
        "locked": false,
        "properties": {
          "fit": "cover",
          "border_radius": 0,
          "border_width": 0,
          "border_color": "#252525",
          "placeholder_color": "#EEEEEE"
        }
      },
      {
        "id": "caption-main",
        "type": "text",
        "name": "Caption",
        "x": 40,
        "y": 1660,
        "width": 520,
        "height": 60,
        "rotation": 0,
        "z_index": 2,
        "visible": true,
        "locked": false,
        "properties": {
          "text": "OPEN BOOTH",
          "font_family": "Inter",
          "font_size": 24,
          "font_weight": 600,
          "color": "#252525",
          "text_align": "center",
          "vertical_align": "middle",
          "letter_spacing": 1,
          "line_height": 1.2
        }
      }
    ]
  },
  "output": {
    "safe_margin": 40,
    "background_transparent": false,
    "default_format": "png"
  }
}

## Element Types Minimum (Section 9.3)

### photo_slot
| Property | Tipe | Required | Default | Validasi |
|----------|------|----------|---------|----------|
| fit | enum | YES | cover | cover, contain, fill |
| border_radius | int | NO | 0 | 0-100 |
| border_width | int | NO | 0 | 0-20 |
| border_color | color | NO | #252525 | Valid hex |
| placeholder_color | color | NO | #EEEEEE | Valid hex |

### text
| Property | Tipe | Required | Default | Validasi |
|----------|------|----------|---------|----------|
| text | string | YES | "" | Max 500 chars, no HTML |
| font_family | string | YES | Inter | From allowed fonts list |
| font_size | int | YES | 24 | 8-200 |
| font_weight | int/string | YES | 600 | 100-900 |
| color | color | YES | #252525 | Valid hex |
| text_align | enum | NO | center | left, center, right, justify |
| vertical_align | enum | NO | middle | top, middle, bottom |
| letter_spacing | int | NO | 0 | -10-50 |
| line_height | float | NO | 1.2 | 0.8-3.0 |
| max_lines | int | NO | null | 1-100 |

### shape
| Property | Tipe | Required | Default | Validasi |
|----------|------|----------|---------|----------|
| shape_type | enum | YES | rectangle | rectangle, rounded_rectangle, line, ellipse |
| fill | color | YES | #FFFFFF | Valid hex |
| stroke | color | NO | null | Valid hex |
| stroke_width | int | NO | 0 | 0-20 |
| opacity | float | NO | 1.0 | 0.0-1.0 |
| corner_radius | int | NO | 0 | 0-100 |

### decoration
| Property | Tipe | Required | Default | Validasi |
|----------|------|----------|---------|----------|
| asset_id | int/string | YES | | Must reference valid asset |
| fit | enum | NO | cover | cover, contain, fill |
| opacity | float | NO | 1.0 | 0.0-1.0 |

### image
| Property | Tipe | Required | Default | Validasi |
|----------|------|----------|---------|----------|
| asset_id | int/string | YES | | Must reference valid asset |
| fit | enum | NO | cover | cover, contain, fill |
| opacity | float | NO | 1.0 | 0.0-1.0 |
| clipping | boolean | NO | false | |

## Common Properties (Section 9.4)

| Property | Tipe | Required | Default | Validasi |
|----------|------|----------|---------|----------|
| id | string | YES | | Unique within design, alphanumeric + hyphen/underscore |
| type | string | YES | | Must be in element type allowlist |
| name | string | NO | "" | Max 100 chars |
| x | int | YES | 0 | 0-canvas_width |
| y | int | YES | 0 | 0-canvas_height |
| width | int | YES | 100 | 1-canvas_width |
| height | int | YES | 100 | 1-canvas_height |
| rotation | int | NO | 0 | -360-360 |
| z_index | int | NO | 0 | -100-100 |
| visible | boolean | NO | true | |
| locked | boolean | NO | false | |
| properties | object | YES | {} | Type-specific properties |

## Canvas & Format (Section 9.1)

### Format Presets (Section 11)
| Preset ID | Width | Height | Ratio | Description |
|-----------|-------|--------|-------|-------------|
| strip-2x6 | 600 | 1800 | 1:3 | Strip portrait |
| photo-4x6 | 1200 | 1800 | 2:3 | Layout foto portrait |
| square | 1200 | 1200 | 1:1 | Photobooth square |

### Canvas Validation
- Min width: 300px, Max width: 2400px
- Min height: 300px, Max height: 3600px
- Max elements per design: 50
- Max photo slots per design: 8

## Schema Validation Rules (Section 9.5)

Backend validation (otoritatif):

1. schema_version must be "1.0" (supported version)
2. Canvas width/height within allowed bounds
3. Total elements <= 50
4. Element IDs unique within design
5. Element type in allowlist: photo_slot, text, shape, decoration, image
6. x, y >= 0; x + width <= canvas_width; y + height <= canvas_height
7. rotation between -360 and 360
8. opacity between 0.0 and 1.0
9. border_width between 0 and 20
10. border_radius between 0 and 100
11. font_size between 8 and 200
12. font_weight between 100 and 900
13. Color format: valid hex (#RRGGBB or #RGB)
14. Text length <= 500 characters, no HTML/script tags
15. Asset ID references valid, accessible asset
16. Photo slot count <= 8
17. No NaN, Infinity, or non-finite values
18. No nested objects deeper than 3 levels
19. Payload size <= 500KB
20. photo_slot properties.fit must be cover, contain, or fill

Frontend validation: Hanya untuk UX, backend adalah otoritatif.

## Schema Evolution (Section 9.6)

- schema_version disimpan di setiap konfigurasi.
- Migration/converter eksplisit antar versi (1.0 -> 1.1, dll.).
- Konfigurasi versi lama tidak diubah secara diam-diam.
- Published version lama tetap dapat dirender.
- Test untuk setiap migration schema.
- Jika versi tidak didukung, hentikan proses dengan pesan yang dapat dipahami.
- Status MVP: hanya `1.0` yang diterima `DesignSchemaValidator`; belum ada migrator antarversi, sehingga versi baru harus ditambah bersama migrator eksplisit dan fixture test.

## Backend Validation Implementation

Akan diimplementasikan sebagai Laravel Form Request dan/atau custom validator class:
- App\Services\DesignSchemaValidator
- App\Rules\ValidDesignConfig
- App\Rules\ValidElementId
- App\Rules\ValidColor