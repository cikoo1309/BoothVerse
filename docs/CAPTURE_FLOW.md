# Capture Flow — Open Booth

## Prinsip

- Kamera hanya diminta setelah pengguna menekan **Start camera**.
- Foto disimpan di memori tab (`shots`) dan dipetakan ke `photo_slot.id`.
- Tidak ada upload foto. Satu-satunya request server adalah `POST /designs/{slug}/usage` setelah export berhasil, berisi `published_version_id`, `session_id`, dan `completed: true`.
- Semua media track dihentikan saat:ganti kamera, reset/stop, atau komponen unmount.

## State machine

```text
ready
  └─ Start camera ─> requesting
        ├─ getUserMedia success ─> preview
        ├─ NotAllowedError / SecurityError ─> permission_denied
        └─ NotFoundError / OverconstrainedError / NotReadableError / unsupported ─> camera_unavailable

preview
  ├─ Capture (timer 0/3/5s) ─> countdown ─> review
  ├─ Retake slot ─> preview
  └─ Stop ─> ready

review
  ├─ Capture lagi (slot berikutnya) ─> countdown ─> review
  ├─ Retake slot ─> preview
  ├─ Export PNG/JPEG ─> completed
  └─ Export gagal ─> review + error message
```

`countdown` dapat dibatalkan kembali ke `preview`. `timerSeconds` memakai nilai 0, 3, atau 5 detik. Jika slot belum terisi semua, tombol export tetap dinonaktifkan di UI.

## Camera behavior

- `navigator.mediaDevices.getUserMedia({ video, audio: false })` dipanggil hanya dari `startCamera()`.
- Device picker diisi dari `enumerateDevices()` setelah permission granted; `devicechange` memperbarui daftar.
- Mirror default aktif untuk kamera depan dan dapat dimatikan.
- `stopStream()` menghentikan semua track, menghapus `srcObject`, dan membersihkan interval countdown.
- Jika browser tidak mendukung `getUserMedia`, phase `camera_unavailable` ditampilkan.

## Photo mapping

`getPhotoSlots(config)` menghasilkan slot dalam urutan gambar. Indeks `shots[i]` dipetakan ke `slotIds[i]`; `images` dibangun sebagai `{ [slot.id]: dataUrl }` lalu dikirim ke `exportDesign()`. Retake menghapus hanya `shots[index]`, sehingga slot lain tidak berubah.

## Export

- PNG: `image/png`, ekstensi `.png`.
- JPEG: `image/jpeg`, ekstensi `.jpg`, background solid.
- Nama file: `safeFileName(design.slug, extension)`.
- Error export ditampilkan di halaman Capture dan tidak mengubah foto yang sudah diambil.
- Setelah download berhasil, usage tracking dijalankan tetapi gagalnya tracking tidak memblokir hasil.

## Manual browser verification

Checkbox ini belum otomatis; jalankan pada Chrome/Edge dan Safari/iOS sebelum rilis.

Verifikasi manual pemilik proyek (2026-12-17): kamera live, countdown, retake, serta download PNG/JPEG berhasil dan file aman.

- [ ] Halaman `/designs/{slug}/use` dan alias `/capture/{slug}` dapat dibuka.
- [ ] Permission tidak diminta sebelum tombol Start camera ditekan.
- [ ] Permission denied menampilkan pesan dan tombol coba lagi.
- [ ] Tidak ada kamera / kamera dipakai aplikasi lain menampilkan `camera_unavailable`.
- [x] Live preview benar-benar menampilkan stream kamera.
- [ ] Device picker dapat berganti kamera.
- [x] Countdown berjalan.
- [ ] Countdown 0/3/5 detik dan tombol Cancel semua sudah diuji.
- [ ] Multi-photo mengisi slot sesuai nomor slot.
- [x] Retake satu slot tidak menghapus slot lain (dilaporkan berhasil).
- [x] Download PNG dan JPEG berhasil; file hasil aman (dilaporkan pemilik proyek).
- [ ] Dimensi file sesuai preset dan tanpa editor guides sudah diperiksa.
- [ ] Setelah Stop / ganti kamera / tutup tab, indikator kamera browser mati.
- [ ] Tidak ada request yang mengirim data gambar ke server.
