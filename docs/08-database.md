# 8. Database Schema

Database memakai Turso (libSQL, SQLite-compatible). Schema didefinisikan
di `src/lib/schema.ts` dan diterapkan idempotent saat aplikasi pertama
diakses.

## 8.1 Diagram Relasi

```
                +-----------+
                |  users    |
                +-----------+
                  ^   ^   ^
                  |   |   |
   +--------------+   |   +-----------------+
   |                  |                     |
   |        conversation_members            |
   |                  ^                     |
   |                  |                     |
   |          +---------------+             |
   |          | conversations |             |
   |          +---------------+             |
   |                  ^                     |
   |                  |                     |
   |          +---------------+             |
   |          |   messages    |             |
   |          +---------------+             |
   |                  ^                     |
   |                  |                     |
   |          +---------------+             |
   |          |  attachments  |             |
   |          +---------------+             |
   |                                        |
   |   +-----------+        +-------------+ |
   |   | customers |<------>|   tickets   |---> activities
   |   +-----------+        |             |---> ratings
   |                        |             |---> rating_tokens
   |                        +-------------+
   |                              |
   |                              v
   |   +-------------+        +-------+
   |   | technicians |<------>|  spk  |---> ba
   |   +-------------+        +-------+
   |
   +-> users.role: customer/admin/technician/superadmin
```

## 8.2 Tabel

### `users`

```sql
id TEXT PRIMARY KEY
name TEXT NOT NULL
email TEXT UNIQUE NOT NULL
phone TEXT
role TEXT NOT NULL CHECK (role IN ('customer','admin','technician','superadmin'))
avatar TEXT
created_at TEXT DEFAULT (datetime('now'))
```

### `customers`

```sql
id TEXT PRIMARY KEY
name TEXT NOT NULL
email TEXT
phone TEXT
avatar TEXT
address TEXT
created_at TEXT DEFAULT (datetime('now'))
```

### `technicians`

```sql
id TEXT PRIMARY KEY
user_id TEXT (FK users.id)
name TEXT NOT NULL
avatar TEXT
role TEXT DEFAULT 'Field Technician'
region TEXT
skills TEXT DEFAULT '[]'        -- JSON array
available INTEGER DEFAULT 1
rating REAL DEFAULT 0
total_spk INTEGER DEFAULT 0
difficulty_score INTEGER DEFAULT 0
sla_score INTEGER DEFAULT 0
efficiency_score INTEGER DEFAULT 0
final_score INTEGER DEFAULT 0
created_at TEXT
```

### `tickets`

```sql
id TEXT PRIMARY KEY
code TEXT UNIQUE NOT NULL          -- TKT-YYYYMMDD-NNN
customer_id TEXT (FK customers.id, ON DELETE CASCADE)
title TEXT NOT NULL
description TEXT NOT NULL DEFAULT ''
category TEXT DEFAULT 'Other'
channel TEXT DEFAULT 'Web'
priority TEXT CHECK (priority IN ('Low','Medium','High','Critical'))
status TEXT CHECK (status IN ('Open','In Progress','Onsite','Resolved','Closed','Overdue'))
difficulty INTEGER CHECK (difficulty IN (1,2,3,5))
assigned_to TEXT (FK technicians.id, ON DELETE SET NULL)
sla_due_at TEXT NOT NULL
resolved_at TEXT
created_at TEXT
updated_at TEXT
```

Indexes: `idx_tickets_status`, `idx_tickets_assigned`, `idx_tickets_customer`.

### `spk`

```sql
id TEXT PRIMARY KEY
spk_number TEXT UNIQUE NOT NULL    -- SPK/YYYY/MM/NNNN
ticket_id TEXT (FK tickets.id, ON DELETE CASCADE)
technician_id TEXT (FK technicians.id, ON DELETE CASCADE)
start_time TEXT NOT NULL
end_time TEXT NOT NULL
location TEXT DEFAULT ''
status TEXT CHECK (status IN ('Scheduled','On The Way','Onsite','Completed','Cancelled'))
created_at TEXT
```

Indexes: `idx_spk_ticket`, `idx_spk_tech`.

### `ba`

```sql
id TEXT PRIMARY KEY
spk_id TEXT UNIQUE (FK spk.id, ON DELETE CASCADE)
description TEXT DEFAULT ''
photo_urls TEXT DEFAULT '[]'       -- JSON array URL
customer_signature TEXT
approved_at TEXT
created_at TEXT
```

### `ratings`

```sql
id TEXT PRIMARY KEY
ticket_id TEXT (FK tickets.id, ON DELETE CASCADE)
technician_id TEXT (FK technicians.id, ON DELETE CASCADE)
customer_id TEXT NOT NULL
customer_name TEXT NOT NULL
rating INTEGER CHECK (rating BETWEEN 1 AND 5)
comment TEXT
tags TEXT DEFAULT '[]'             -- JSON array
created_at TEXT
```

Index: `idx_ratings_tech`.

### `rating_tokens`

```sql
id TEXT PRIMARY KEY
ticket_id TEXT (FK tickets.id, ON DELETE CASCADE)
token TEXT UNIQUE NOT NULL
expires_at TEXT NOT NULL
is_used INTEGER DEFAULT 0
created_at TEXT
```

### `activities`

```sql
id TEXT PRIMARY KEY
ticket_id TEXT (FK tickets.id, ON DELETE CASCADE)
type TEXT NOT NULL                 -- created/assigned/status/comment/spk/ba/rating
message TEXT NOT NULL
actor TEXT NOT NULL DEFAULT 'System'
created_at TEXT
```

Index: `idx_activities_ticket`.

### `conversations`

```sql
id TEXT PRIMARY KEY
type TEXT CHECK (type IN ('direct','group'))
title TEXT
created_by TEXT
created_at TEXT
last_message_at TEXT
```

### `conversation_members`

```sql
conversation_id TEXT (FK conversations.id, ON DELETE CASCADE)
user_id TEXT (FK users.id, ON DELETE CASCADE)
last_read_at TEXT
joined_at TEXT
PRIMARY KEY (conversation_id, user_id)
```

Index: `idx_conv_members_user`.

### `messages`

```sql
id TEXT PRIMARY KEY
conversation_id TEXT (FK conversations.id, ON DELETE CASCADE)
sender_id TEXT (FK users.id, ON DELETE CASCADE)
body TEXT NOT NULL DEFAULT ''
created_at TEXT
```

Index: `idx_messages_conversation` `(conversation_id, created_at)`.

### `attachments`

```sql
id TEXT PRIMARY KEY
message_id TEXT (FK messages.id, ON DELETE CASCADE)
url TEXT NOT NULL
name TEXT NOT NULL
mime TEXT NOT NULL
size INTEGER NOT NULL
kind TEXT DEFAULT 'file'           -- 'image' | 'file'
created_at TEXT
```

Index: `idx_attachments_message`.

## 8.3 ID Conventions

- Seeded entity memakai prefix singkat (`tk1`, `t1`, `c1`).
- Entity hasil runtime memakai `<prefix>_<timestamp36><rand>`:
  - Ticket: `tk_...`
  - SPK: `s_...`
  - Teknisi: `t_...`
  - Customer: `c_...`
  - Conversation: `conv_...`
  - Message: `msg_...`
  - Attachment: `att_...`
  - Activity: `a_...`
  - Upload file: `up_...`

## 8.4 Cascade Behavior

| Source | Hapus → ikut hapus |
|---|---|
| Ticket | SPK, BA (lewat SPK), activities, ratings, rating_tokens |
| SPK | BA |
| Technician | SPK, ratings yang menunjuk ke teknisi |
| Customer | Tickets milik customer |
| Conversation | conversation_members, messages, attachments |
| User | conversation_members, messages (yang sender) |

## 8.5 Datetime

Semua kolom waktu memakai ISO 8601 UTC string. Konversi ke local time
dilakukan di UI lewat `formatDateTime`/`formatTime`/`formatRelative`
(`src/lib/utils.ts`).

## 8.6 Migrasi & Seed

- `migrate()` (di `src/lib/schema.ts`) idempotent — aman dijalankan
  berulang.
- `seedIfEmpty()` (di `src/lib/seed.ts`) hanya mengisi data contoh
  kalau `tickets` kosong, namun selalu memastikan system users (admin,
  super-admin, dan setiap teknisi) ada di tabel `users`.
- Saat memodifikasi schema (tambah kolom), Anda harus drop tabel atau
  jalankan ALTER TABLE manual lewat `turso db shell` (Anda bisa
  menggunakan kerangka migrations sederhana di `migrate()` jika perlu
  evolusi terus-menerus).
