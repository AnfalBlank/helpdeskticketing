# Modul Calendar & Scheduling

Visualisasi jadwal SPK dengan dua mode dan navigasi tanggal.

## Path

`/calendar`

## Mode

### Per Teknisi (Resource View)

- **Desktop**: grid timeline 07:00–17:00 dengan kolom kiri daftar teknisi
  dan baris event SPK menggambar di slot waktu yang sesuai.
- **Mobile**: list card per teknisi dengan event-nya berurutan
  (lebih nyaman untuk scroll).
- Hover/klik event → tooltip judul.

### Mingguan (Time View)

- Grid 7 hari (Senin–Minggu) yang berisi event hari berikut. Hari ini
  ditandai indicator bullet brand.
- Cocok untuk perencanaan minggu depan.

## Navigasi Tanggal

- Tombol kiri/kanan untuk geser hari.
- Label tanggal full di tengah (mis. "Sabtu, 16 Mei 2026").
- (Saat ini) klik tombol jadwal baru → modal create SPK (placeholder
  nantinya bisa dibuat halaman dedicated).

## Sumber Data

- SPK dengan `start_time` antara 00:00–23:59 hari yang dipilih →
  ditampilkan di Resource View.
- Untuk Time View, pemfilteran dilakukan client-side berdasarkan
  `start_time` per hari minggu yang sedang ditampilkan.

## Color Coding

- Resource View: brand blue card untuk SPK aktif (rata semua status).
- Time View: warna mengikuti status:
  - Onsite → rose (urgent visual)
  - Completed → emerald
  - Lainnya → brand blue

## Aturan

- Calendar saat ini display-only — pembuatan/edit SPK dilakukan di tab
  SPK pada detail ticket.
- Conflict detection (slot bentrok) bisa ditambah di roadmap.

## API

Calendar memakai endpoint umum:

- `GET /api/spk` untuk list SPK
- `GET /api/technicians` untuk daftar teknisi

Sebagai server component, halaman ini memuat kedua data lewat
`listSPK()` dan `listTechnicians()`.
