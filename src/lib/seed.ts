import "server-only";
import { db } from "./db";
import { migrate } from "./schema";
import { uid } from "./id";

const SAMPLE_TECHS = [
  {
    id: "t1",
    name: "Bayu Pratama",
    avatar: "https://i.pravatar.cc/120?img=12",
    role: "Senior Field Engineer",
    region: "Jakarta Selatan",
    skills: ["Networking", "CCTV", "Server"],
    available: 1,
    rating: 4.9,
    total_spk: 184,
    difficulty_score: 88,
    sla_score: 95,
    efficiency_score: 91,
    final_score: 92
  },
  {
    id: "t2",
    name: "Rizky Hidayat",
    avatar: "https://i.pravatar.cc/120?img=33",
    role: "Field Technician",
    region: "Bekasi",
    skills: ["Printer", "POS", "Networking"],
    available: 0,
    rating: 4.7,
    total_spk: 142,
    difficulty_score: 80,
    sla_score: 90,
    efficiency_score: 84,
    final_score: 86
  },
  {
    id: "t3",
    name: "Sari Wulandari",
    avatar: "https://i.pravatar.cc/120?img=47",
    role: "Field Technician",
    region: "Tangerang",
    skills: ["CCTV", "Access Door", "Networking"],
    available: 1,
    rating: 4.8,
    total_spk: 121,
    difficulty_score: 85,
    sla_score: 92,
    efficiency_score: 87,
    final_score: 88
  },
  {
    id: "t4",
    name: "Doni Saputra",
    avatar: "https://i.pravatar.cc/120?img=15",
    role: "Junior Technician",
    region: "Bogor",
    skills: ["Printer", "Desktop"],
    available: 1,
    rating: 4.5,
    total_spk: 64,
    difficulty_score: 70,
    sla_score: 84,
    efficiency_score: 80,
    final_score: 78
  }
];

const SAMPLE_CUSTOMERS = [
  {
    id: "c1",
    name: "PT Mitra Sentosa",
    avatar: "https://i.pravatar.cc/80?img=22",
    email: "ops@mitrasentosa.id",
    phone: "+62 811 1111 111",
    address: "Jl. Jend. Sudirman Kav 21, Jakarta"
  },
  {
    id: "c2",
    name: "Toko Berkah Jaya",
    avatar: "https://i.pravatar.cc/80?img=5",
    email: "berkah@example.id",
    phone: "+62 822 2222 222",
    address: "Jl. Pahlawan 5, Bekasi"
  },
  {
    id: "c3",
    name: "Klinik Sehat Selalu",
    avatar: "https://i.pravatar.cc/80?img=7",
    email: "klinik@example.id",
    phone: "+62 833 3333 333",
    address: "Jl. Boulevard Raya 12, Tangerang"
  },
  {
    id: "c4",
    name: "CV Surya Abadi",
    avatar: "https://i.pravatar.cc/80?img=49",
    email: "surya@example.id",
    phone: "+62 844 4444 444",
    address: "Jl. Pahlawan No 5, Tangerang"
  },
  {
    id: "c5",
    name: "PT Aman Sejahtera",
    avatar: "https://i.pravatar.cc/80?img=11",
    email: "aman@example.id",
    phone: "+62 855 5555 555",
    address: "Jl. Cendana 7, Jakarta"
  },
  {
    id: "c6",
    name: "PT Karya Muda",
    avatar: "https://i.pravatar.cc/80?img=8",
    email: "karya@example.id",
    phone: "+62 866 6666 666",
    address: "Jl. Pemuda 11, Bandung"
  }
];

const NOW = new Date();
function isoOffset(hours: number) {
  return new Date(NOW.getTime() + hours * 3600 * 1000).toISOString();
}

const SAMPLE_TICKETS = [
  {
    id: "tk1",
    code: "TKT-20260516-001",
    customer_id: "c1",
    title: "Internet di gerai cabang Sudirman down",
    description:
      "Koneksi internet kantor cabang mati sejak pagi, semua transaksi terhenti.",
    category: "Networking",
    channel: "WhatsApp",
    priority: "Critical",
    status: "Onsite",
    difficulty: 5,
    assigned_to: "t1",
    sla_due_at: isoOffset(2),
    created_at: isoOffset(-3)
  },
  {
    id: "tk2",
    code: "TKT-20260516-002",
    customer_id: "c2",
    title: "Printer kasir tidak bisa cetak struk",
    description: "Printer thermal Epson tidak terdeteksi setelah update OS.",
    category: "Hardware",
    channel: "Web",
    priority: "High",
    status: "In Progress",
    difficulty: 2,
    assigned_to: "t2",
    sla_due_at: isoOffset(7),
    created_at: isoOffset(-2)
  },
  {
    id: "tk3",
    code: "TKT-20260516-003",
    customer_id: "c3",
    title: "Permintaan instalasi CCTV 4 titik",
    description: "Pemasangan baru CCTV 4 kamera di area lobby dan parkir.",
    category: "CCTV",
    channel: "Email",
    priority: "Medium",
    status: "Open",
    difficulty: 3,
    assigned_to: null,
    sla_due_at: isoOffset(28),
    created_at: isoOffset(-1)
  },
  {
    id: "tk4",
    code: "TKT-20260515-014",
    customer_id: "c4",
    title: "Server file sharing lambat",
    description: "Akses ke shared folder sangat lambat sejak kemarin sore.",
    category: "Server",
    channel: "Phone",
    priority: "High",
    status: "Resolved",
    difficulty: 3,
    assigned_to: "t3",
    sla_due_at: isoOffset(-1),
    created_at: isoOffset(-22)
  },
  {
    id: "tk5",
    code: "TKT-20260515-009",
    customer_id: "c5",
    title: "Akses door tidak merespon kartu",
    description:
      "Pintu utama tidak merespon kartu RFID, perlu pengecekan onsite.",
    category: "Access Control",
    channel: "WhatsApp",
    priority: "Medium",
    status: "Closed",
    difficulty: 2,
    assigned_to: "t3",
    sla_due_at: isoOffset(-26),
    created_at: isoOffset(-50)
  },
  {
    id: "tk6",
    code: "TKT-20260516-004",
    customer_id: "c6",
    title: "Email tidak bisa kirim attachment besar",
    description: "Lampiran > 10MB selalu gagal terkirim.",
    category: "Email",
    channel: "Email",
    priority: "Low",
    status: "Overdue",
    difficulty: 1,
    assigned_to: "t4",
    sla_due_at: isoOffset(-4),
    created_at: isoOffset(-13)
  }
];

const SAMPLE_SPK = [
  {
    id: "s1",
    spk_number: "SPK/2026/05/0188",
    ticket_id: "tk1",
    technician_id: "t1",
    start_time: isoOffset(0),
    end_time: isoOffset(2.5),
    location: "Jl. Jend. Sudirman Kav 21, Jakarta",
    status: "Onsite"
  },
  {
    id: "s2",
    spk_number: "SPK/2026/05/0189",
    ticket_id: "tk3",
    technician_id: "t3",
    start_time: isoOffset(24),
    end_time: isoOffset(30),
    location: "Jl. Boulevard Raya 12, Tangerang",
    status: "Scheduled"
  },
  {
    id: "s3",
    spk_number: "SPK/2026/05/0185",
    ticket_id: "tk4",
    technician_id: "t3",
    start_time: isoOffset(-26),
    end_time: isoOffset(-22),
    location: "Jl. Pahlawan No 5, Tangerang",
    status: "Completed"
  }
];

const SAMPLE_RATINGS = [
  {
    id: "r1",
    ticket_id: "tk5",
    technician_id: "t3",
    customer_id: "c5",
    customer_name: "PT Aman Sejahtera",
    rating: 5,
    comment: "Teknisi sangat sigap dan ramah, masalah selesai cepat.",
    tags: ["Cepat", "Ramah"]
  },
  {
    id: "r2",
    ticket_id: "tk4",
    technician_id: "t3",
    customer_id: "c4",
    customer_name: "CV Surya Abadi",
    rating: 4,
    comment: "Penyelesaian baik, hanya komunikasi awal sedikit lambat.",
    tags: ["Solutif"]
  },
  {
    id: "r3",
    ticket_id: "tk2",
    technician_id: "t2",
    customer_id: "c2",
    customer_name: "Toko Berkah Jaya",
    rating: 5,
    comment: "Cepat datang, langsung beres. Mantap.",
    tags: ["Cepat", "Profesional"]
  }
];

const SAMPLE_ACTIVITIES = [
  {
    ticket_id: "tk1",
    type: "created",
    actor: "PT Mitra Sentosa",
    message: "Ticket dibuat oleh customer via WhatsApp",
    created_at: isoOffset(-3)
  },
  {
    ticket_id: "tk1",
    type: "assigned",
    actor: "Admin Dispatcher",
    message: "Ticket di-assign ke Bayu Pratama",
    created_at: isoOffset(-2.7)
  },
  {
    ticket_id: "tk1",
    type: "status",
    actor: "Bayu Pratama",
    message: "Status berubah ke Onsite",
    created_at: isoOffset(-0.5)
  },
  {
    ticket_id: "tk1",
    type: "comment",
    actor: "Bayu Pratama",
    message: "Sedang melakukan pengecekan router utama.",
    created_at: isoOffset(-0.2)
  }
];

export async function seedIfEmpty() {
  await migrate();

  // Always ensure system users exist (idempotent)
  await ensureSystemUsers();

  const r = await db.execute("SELECT COUNT(*) as c FROM tickets");
  const count = Number(r.rows[0]?.c ?? 0);
  if (count > 0) return { seeded: false, count };

  // Insert customers
  for (const c of SAMPLE_CUSTOMERS) {
    await db.execute({
      sql: `INSERT INTO customers (id, name, email, phone, avatar, address)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [c.id, c.name, c.email, c.phone, c.avatar, c.address]
    });
  }

  // Technicians
  for (const t of SAMPLE_TECHS) {
    await db.execute({
      sql: `INSERT INTO technicians
            (id, name, avatar, role, region, skills, available, rating, total_spk,
             difficulty_score, sla_score, efficiency_score, final_score)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        t.id,
        t.name,
        t.avatar,
        t.role,
        t.region,
        JSON.stringify(t.skills),
        t.available,
        t.rating,
        t.total_spk,
        t.difficulty_score,
        t.sla_score,
        t.efficiency_score,
        t.final_score
      ]
    });
  }

  // Tickets
  for (const t of SAMPLE_TICKETS) {
    await db.execute({
      sql: `INSERT INTO tickets
            (id, code, customer_id, title, description, category, channel,
             priority, status, difficulty, assigned_to, sla_due_at, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        t.id,
        t.code,
        t.customer_id,
        t.title,
        t.description,
        t.category,
        t.channel,
        t.priority,
        t.status,
        t.difficulty,
        t.assigned_to,
        t.sla_due_at,
        t.created_at,
        t.created_at
      ]
    });
  }

  // SPK
  for (const s of SAMPLE_SPK) {
    await db.execute({
      sql: `INSERT INTO spk
            (id, spk_number, ticket_id, technician_id, start_time, end_time, location, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        s.id,
        s.spk_number,
        s.ticket_id,
        s.technician_id,
        s.start_time,
        s.end_time,
        s.location,
        s.status
      ]
    });
  }

  // Ratings
  for (const r of SAMPLE_RATINGS) {
    await db.execute({
      sql: `INSERT INTO ratings
            (id, ticket_id, technician_id, customer_id, customer_name, rating, comment, tags)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        r.id,
        r.ticket_id,
        r.technician_id,
        r.customer_id,
        r.customer_name,
        r.rating,
        r.comment,
        JSON.stringify(r.tags)
      ]
    });
  }

  // Activities
  for (const a of SAMPLE_ACTIVITIES) {
    await db.execute({
      sql: `INSERT INTO activities (id, ticket_id, type, actor, message, created_at)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [uid(), a.ticket_id, a.type, a.actor, a.message, a.created_at]
    });
  }

  // Rating tokens for closed/resolved tickets
  for (const ticketId of ["tk5", "tk4"]) {
    await db.execute({
      sql: `INSERT INTO rating_tokens (id, ticket_id, token, expires_at, is_used)
            VALUES (?, ?, ?, ?, ?)`,
      args: [
        uid(),
        ticketId,
        uid(),
        new Date(Date.now() + 7 * 86400000).toISOString(),
        1
      ]
    });
  }

  return { seeded: true, count: SAMPLE_TICKETS.length };
}


const SYSTEM_USERS = [
  {
    id: "u_admin",
    name: "Admin Dispatcher",
    email: "admin@fieldops.io",
    phone: "+62 811 0000 001",
    role: "admin",
    avatar: "https://i.pravatar.cc/120?img=68"
  },
  {
    id: "u_super",
    name: "Super Admin",
    email: "super@fieldops.io",
    phone: "+62 811 0000 002",
    role: "superadmin",
    avatar: "https://i.pravatar.cc/120?img=60"
  },
  // Make every seeded technician also a chat user
  ...SAMPLE_TECHS.map((t) => ({
    id: `u_${t.id}`,
    name: t.name,
    email: `${t.id}@fieldops.io`,
    phone: null,
    role: "technician",
    avatar: t.avatar
  }))
];

async function ensureSystemUsers() {
  for (const u of SYSTEM_USERS) {
    await db.execute({
      sql: `INSERT INTO users (id, name, email, phone, role, avatar)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO NOTHING`,
      args: [u.id, u.name, u.email, u.phone, u.role, u.avatar]
    });
  }
  // Also link technicians to their user (best-effort)
  for (const t of SAMPLE_TECHS) {
    await db.execute({
      sql: `UPDATE technicians SET user_id = ? WHERE id = ? AND (user_id IS NULL OR user_id = '')`,
      args: [`u_${t.id}`, t.id]
    });
  }
}
