# Rendering — Open Booth

## Source of truth

Satu jalur render dipakai untuk semua permukaan:

- `resources/js/lib/design/render.ts` → `renderDesign()` dan `exportDesign()`.
- Preview kartu/detail: `resources/js/Components/design/DesignCanvas.tsx` memanggil `renderDesign()`.
- Studio: `CanvasStage` menumpuk overlay interaktif di atas `DesignCanvas` yang sama.
- Capture: `resources/js/Pages/Capture/Show.tsx` memanggil `exportDesign()` dengan konfigurasi published yang sama.

Overlay editor (selection ring, handle, snap guide, safe margin) tidak pernah dikirim ke renderer, sehingga tidak ikut export.

## Coordinate and scale

- Konfigurasi memakai logical pixel tetap dari `design.canvas.width` dan `design.canvas.height`.
- Elemen memiliki `x`, `y`, `width`, `height`, `rotation`, dan `zIndex`/`z_index`.
- `renderDesign()` mengatur ukuran kanvas menjadi `canvas size × scale`, lalu `ctx.scale(scale, scale)` sebelum menggambar. Preview memakai skala kecil; export memakai `scale: 1` secara default.
- Urutan gambar: `zIndex` terendah lebih dulu; tie menggunakan urutan array. Elemen `visible: false` dilewati.

## Element support

| Tipe | Perlakuan |
|------|-----------|
| `photo_slot` | Gambar dari `images[slot.id]` dipotong ke slot dengan `fit: cover/contain/fill`, clip ke bounds, rotasi diterapkan. Slot kosong menampilkan placeholder. |
| `text` / `date_label` | Multiline, font, ukuran, warna, align, letter spacing, line height. |
| `shape` | Rectangle/rounded/ellipse/line dengan fill, stroke, opacity. |
| `decoration` | Pola bawaan (confetti/dots/stars/hearts/stripes/frame) tanpa asset eksternal. |
| `image` | Asset privat dari `/assets/{id}`; gagal load → placeholder, export tetap lanjut. |

Semua tipe di atas tunduk pada allowlist `DesignSchemaValidator`; konfigurasi tidak boleh menjalankan script, HTML, atau event handler.

## Safe margin

`output.safe_margin` adalah panduan desain, bukan elemen yang dirender. Studio dapat menampilkan panduan tersebut (`Show safe margin`), tetapi `renderDesign()` secara eksplisit tidak menggambarnya. Pastikan teks dan photo slot penting berada di dalam margin sebelum publish.

## Export

`exportDesign(config, { images, format, scale })`:

- `png` → `image/png`, ekstensi `.png`.
- `jpeg` → `image/jpeg`, ekstensi `.jpg`, selalu pakai background solid karena JPEG tidak mendukung transparansi.
- Ukuran hasil = `canvas_width × scale` dan `canvas_height × scale`.
- Nama file dibuat oleh `safeFileName(slug, extension)`.
- Jika image gagal dimuat, renderer memakai placeholder dan tidak menggagalkan export. Jika canvas/context tidak tersedia, UI Capture menampilkan pesan error.

## Version policy

MVP hanya menerima `schema_version: "1.0"`. Versi tidak dikenal ditolak oleh backend dengan pesan yang jelas. Snapshot `design_versions.design_config` tidak diubah saat draft diedit; restore versi menghasilkan working copy baru. Jika versi schema baru ditambahkan, buat migrator eksplisit dan fixture test sebelum mengizinkan versi tersebut.

## Validation

- Backend otoritatif: `app/Services/DesignSchemaValidator.php`.
- Frontend hanya membantu UX dan memakai config yang sama dengan backend.
- Cek utama: canvas bounds, 50 elemen, 8 photo slot, ID unik, allowlist tipe, geometry dalam canvas, warna hex, panjang teks, referensi asset, dan payload < 500 KB.

## Manual verification

Lihat `docs/TESTING.md` untuk checklist preview vs export pada kelima template, termasuk PNG/JPEG, dimensi, dan ketiadaan editor guides pada hasil unduhan.
