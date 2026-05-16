# 7. API Reference

Semua endpoint return JSON. Header request:

```
Content-Type: application/json
```

Untuk endpoint chat, autentikasi memakai cookie `fieldops_uid`. Set
cookie via `POST /api/chat/me`.

> 💡 Inti — base URL default development: `http://localhost:3000`.
> Production URL menyesuaikan deploy Anda.

---

## Health

### `GET /api/health`

Cek koneksi DB dan kesehatan service.

**Response 200**
```json
{ "ok": true, "time": "2026-05-16T05:24:50.474Z" }
```

---

## Tickets

### `GET /api/tickets`

Query string:
- `status` — filter status (`Open`, `In Progress`, `Onsite`, `Resolved`, `Closed`, `Overdue`).
- `q` — search di title/code/customer.

**Response 200**
```json
{ "data": [ /* Ticket[] */ ] }
```

### `POST /api/tickets`

Buat ticket baru.

**Body**
```json
{
  "customerName": "PT Mitra Sentosa",
  "customerEmail": "ops@mitrasentosa.id",
  "customerPhone": "+62 811 0000 000",
  "title": "Internet down",
  "description": "Koneksi mati sejak pagi",
  "category": "Networking",
  "channel": "WhatsApp",
  "priority": "Critical",
  "difficulty": 5,
  "slaHours": 4
}
```

Field wajib: `customerName`, `title`, `description`. Lainnya opsional —
default Medium dengan SLA 24 jam dan difficulty 2.

**Response 201**
```json
{ "data": { /* Ticket */ } }
```

**Validasi**
- 400 jika `customerName`/`title`/`description` kosong.

### `GET /api/tickets/[id]`

**Response 200** `{ data: Ticket }`
**Response 404** `{ error: "Not found" }`

### `PATCH /api/tickets/[id]`

Update partial. Body bisa berisi salah satu / kombinasi:

```json
{
  "title": "Update judul",
  "description": "...",
  "category": "Hardware",
  "priority": "High",
  "status": "Resolved",
  "difficulty": 3,
  "assignedTo": "t1"
}
```

Side effects:
- `status` → Resolved/Closed → set `resolvedAt`.
- `assignedTo` → join `technician_name` & `technician_avatar` ikut
  ter-update di response.

### `DELETE /api/tickets/[id]`

Cascade ke SPK, BA, activities, ratings, tokens.

**Response 200** `{ ok: true }`

---

## SPK

### `GET /api/spk`

**Response 200** `{ data: SPK[] }`

### `POST /api/spk`

**Body**
```json
{
  "ticketId": "tk1",
  "technicianId": "t1",
  "start": "2026-05-16T09:00:00.000Z",
  "end": "2026-05-16T12:00:00.000Z",
  "location": "Jakarta"
}
```

Side effects:
- `assignedTo` ticket di-update.
- Status ticket → `In Progress` (jika sebelumnya Open).
- Activity baru di Timeline.

**Response 201** `{ data: SPK }`

### `PATCH /api/spk/[id]`

Update status saja.

**Body** `{ "status": "Onsite" }`

**Response 200** `{ ok: true }`

### `DELETE /api/spk/[id]`

**Response 200** `{ ok: true }`

---

## Technicians

### `GET /api/technicians`

**Response 200** `{ data: Technician[] }` (sorted by finalScore desc).

### `POST /api/technicians`

**Body**
```json
{
  "name": "Budi Santoso",
  "role": "Field Technician",
  "region": "Bandung",
  "skills": ["Networking", "Printer"]
}
```

**Response 201** `{ data: Technician }`

### `GET /api/technicians/[id]`

**Response 200** `{ data: Technician }`
**Response 404** `{ error: "Not found" }`

### `PATCH /api/technicians/[id]`

**Body** field opsional: `{ name?, role?, region?, skills?, available? }`

### `DELETE /api/technicians/[id]`

Cascade ke SPK & rating teknisi.

---

## Reviews

### `GET /api/reviews`

**Response 200** `{ data: Review[] }` (sorted by createdAt desc).

---

## Rating Tokens

### `POST /api/rating-tokens`

Generate link rating untuk ticket. Token berlaku 7 hari.

**Body** `{ "ticketId": "tk1" }`

**Response 201** `{ data: { token: "..." } }`

URL final yang dishare ke customer:
```
{base-url}/rating/{token}
```

### `POST /api/ratings`

Submit rating dari halaman publik.

**Body**
```json
{
  "token": "abc123...",
  "rating": 5,
  "comment": "Cepat dan profesional",
  "tags": ["Cepat", "Profesional"]
}
```

**Response 201** `{ ok: true }`

**Error states**:
- 400 — token/rating kosong.
- 404 — token tidak valid.
- 409 — token sudah dipakai.
- 410 — token kadaluarsa.

---

## Search

### `GET /api/search?q=`

Pencarian global (ticket + teknisi).

**Response 200**
```json
{
  "tickets": [{ "id": "tk1", "title": "...", "code": "...", "customer": "..." }],
  "technicians": [{ "id": "t1", "name": "...", "role": "..." }]
}
```

---

## Chat

### `GET /api/chat/me`

Info user aktif + total unread.

**Response 200**
```json
{ "data": { "user": { "id": "u_admin", "name": "...", ... }, "unread": 0 } }
```

### `POST /api/chat/me`

Switch identity (demo mode).

**Body** `{ "userId": "u_t1" }`

**Response 200** `{ data: User }`

### `GET /api/chat/users`

List user (kecuali diri sendiri).

**Response 200** `{ data: User[], currentUser: User }`

### `GET /api/chat/conversations`

List percakapan saya.

**Response 200** `{ data: Conversation[] }`

### `POST /api/chat/conversations`

Buat direct atau group.

**Body (direct)** `{ "userId": "u_t1" }`
**Body (group)** `{ "type": "group", "title": "Tim", "memberIds": ["u_t1","u_t2"] }`

**Response 201** `{ data: { id: "..." } }`

**Aturan**:
- Direct chat dengan user yang sama bersifat idempotent.
- Group min 2 anggota selain pembuat.

### `GET /api/chat/conversations/[id]`

**Response 200** `{ data: Conversation }`
**Response 404** `{ error: "Not found" }` (untuk non-member)

### `DELETE /api/chat/conversations/[id]`

Hapus percakapan. Hanya creator yang berhak.

**Response 200** `{ ok: true }`
**Response 403** jika bukan creator.

### `GET /api/chat/conversations/[id]/messages?since=ISO`

List pesan. `since` opsional untuk polling.

**Response 200** `{ data: Message[] }`
**Response 403** jika non-member.

### `POST /api/chat/conversations/[id]/messages`

Kirim pesan.

**Body**
```json
{
  "body": "Halo",
  "attachments": [
    { "url": "/uploads/...", "name": "foto.png", "mime": "image/png", "size": 123, "kind": "image" }
  ]
}
```

**Response 201** `{ data: Message }`

**Validasi**:
- Body kosong + tanpa attachment → ditolak.
- Non-member → 400 dengan pesan "Bukan anggota percakapan".

### `POST /api/chat/conversations/[id]/read`

Mark as read sampai timestamp sekarang.

**Response 200** `{ ok: true }`

---

## Uploads

### `POST /api/uploads`

Multipart form-data dengan field `file` (boleh multi).

**Curl example**
```bash
curl -X POST http://localhost:3000/api/uploads \
  -F "file=@/path/to/foto.png" \
  -F "file=@/path/to/laporan.pdf"
```

**Response 201**
```json
{
  "data": [
    {
      "url": "/uploads/up_xxx_foto.png",
      "name": "foto.png",
      "mime": "image/png",
      "size": 12345,
      "kind": "image"
    }
  ]
}
```

**Batasan**:
- Per file max 10 MB → 413.
- MIME tidak whitelisted → 415.
- Tidak ada file → 400.

**Whitelist MIME**:
- Image: `image/png`, `image/jpeg`, `image/jpg`, `image/webp`,
  `image/gif`
- Document: `application/pdf`, `text/plain`, `text/csv`,
  `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`,
  `application/vnd.ms-excel`,
  `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- Archive: `application/zip`, `application/x-zip-compressed`

---

## Type Reference

```ts
type Priority = "Low" | "Medium" | "High" | "Critical";
type TicketStatus = "Open" | "In Progress" | "Onsite" | "Resolved" | "Closed" | "Overdue";
type SPKStatus = "Scheduled" | "On The Way" | "Onsite" | "Completed" | "Cancelled";
type Channel = "Email" | "WhatsApp" | "Web" | "Phone";

interface Ticket {
  id: string; code: string;
  title: string; description: string;
  customer: string; customerId: string; customerAvatar: string | null;
  category: string; channel: Channel;
  priority: Priority; status: TicketStatus; difficulty: 1|2|3|5;
  assignedTo: string | null;
  technicianName?: string | null; technicianAvatar?: string | null;
  slaDueAt: string; createdAt: string; updatedAt: string;
  resolvedAt: string | null;
}

interface Technician {
  id: string; name: string; avatar: string | null;
  role: string; region: string | null;
  skills: string[]; available: boolean;
  rating: number; totalSpk: number;
  difficultyScore: number; slaScore: number;
  efficiencyScore: number; finalScore: number;
}

interface SPK {
  id: string; spkNumber: string;
  ticketId: string; technicianId: string;
  technicianName?: string | null;
  technicianAvatar?: string | null;
  ticketTitle?: string | null;
  customer?: string | null;
  start: string; end: string;
  location: string; status: SPKStatus;
}

interface Message {
  id: string; conversationId: string;
  senderId: string; senderName: string; senderAvatar: string | null;
  body: string; createdAt: string;
  attachments: Attachment[];
}

interface Attachment {
  id: string; url: string; name: string;
  mime: string; size: number;
  kind: "image" | "file";
}

interface Conversation {
  id: string; type: "direct" | "group";
  title: string | null;
  createdAt: string; lastMessageAt: string | null;
  members: ChatUser[];
  lastMessage: { id: string; body: string; senderId: string; senderName: string; createdAt: string; hasAttachment: boolean } | null;
  unread: number;
}
```

---

## Error Format

Semua response error berformat:

```json
{ "error": "Pesan kesalahan dalam Bahasa Indonesia" }
```

dengan HTTP status yang sesuai (400/403/404/409/410/413/415/500).
