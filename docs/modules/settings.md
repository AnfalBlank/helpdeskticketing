# Settings

Konfigurasi sistem dan preferensi tim.

## Path

`/settings`

## Layout

- **Desktop**: split 2 kolom — sidebar daftar bagian + panel detail.
- **Mobile**: drill-down — pilih bagian → panel full screen → tombol
  ← Semua pengaturan.

## Bagian

### Profil Organisasi
- Nama Perusahaan
- Email Support
- Nomor Telepon

### Notifikasi
- Email notifikasi ticket baru (toggle)
- WhatsApp notifikasi SLA alert (toggle)
- Push notifikasi rating customer (toggle)

### Integrasi & Webhook
- WhatsApp API Endpoint
- Webhook Secret
- Tombol **Test Connection**

### Keamanan
- 2FA untuk semua admin (toggle)
- Force logout setelah 30 menit idle (toggle)

### Bahasa & Region
- Bahasa
- Timezone

### Billing
- Plan saat ini (mock: Pro Tenant Rp 1.500.000/bulan)
- Tombol **Upgrade Plan**

## Status di Rilis Ini

Halaman Settings saat ini adalah UI placeholder. Field & toggle belum
disimpan ke DB. Untuk produksi, tambahkan tabel `settings` dengan kolom
JSON (atau key-value) dan Server Action `saveSettingsAction`.

## Cara Mengaktifkan Persistence (Developer)

1. Buat tabel `settings` di `src/lib/schema.ts`:
   ```sql
   CREATE TABLE IF NOT EXISTS settings (
     id INTEGER PRIMARY KEY DEFAULT 1,
     data TEXT NOT NULL DEFAULT '{}'
   );
   ```
2. Tambahkan repo function `getSettings()` / `updateSettings()`.
3. Ganti `defaultValue` di form dengan nilai dari DB.
4. Hubungkan form `onSubmit` ke server action.
