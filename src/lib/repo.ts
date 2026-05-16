import "server-only";
import { db } from "./db";
import { seedIfEmpty } from "./seed";
import { uid, nextSpkNumber, nextTicketCode } from "./id";
import type {
  Activity,
  BA,
  Customer,
  Priority,
  Review,
  SPK,
  SPKStatus,
  Technician,
  Ticket,
  TicketStatus
} from "./types";

let initPromise: Promise<unknown> | null = null;
async function ensureReady() {
  if (!initPromise) initPromise = seedIfEmpty();
  await initPromise;
}

function safeJson<T>(value: unknown, fallback: T): T {
  if (typeof value !== "string") return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function rowToTicket(r: Record<string, unknown>): Ticket {
  return {
    id: String(r.id),
    code: String(r.code),
    title: String(r.title),
    description: String(r.description ?? ""),
    customer: String(r.customer_name ?? ""),
    customerId: String(r.customer_id),
    customerAvatar: (r.customer_avatar as string) ?? null,
    category: String(r.category),
    channel: String(r.channel) as Ticket["channel"],
    priority: String(r.priority) as Priority,
    status: String(r.status) as TicketStatus,
    difficulty: Number(r.difficulty) as Ticket["difficulty"],
    assignedTo: (r.assigned_to as string) ?? null,
    technicianName: (r.technician_name as string) ?? null,
    technicianAvatar: (r.technician_avatar as string) ?? null,
    slaDueAt: String(r.sla_due_at),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    resolvedAt: (r.resolved_at as string) ?? null
  };
}

function rowToTechnician(r: Record<string, unknown>): Technician {
  return {
    id: String(r.id),
    name: String(r.name),
    avatar: (r.avatar as string) ?? null,
    role: String(r.role),
    region: (r.region as string) ?? null,
    skills: safeJson<string[]>(r.skills, []),
    available: Number(r.available) === 1,
    rating: Number(r.rating ?? 0),
    totalSpk: Number(r.total_spk ?? 0),
    difficultyScore: Number(r.difficulty_score ?? 0),
    slaScore: Number(r.sla_score ?? 0),
    efficiencyScore: Number(r.efficiency_score ?? 0),
    finalScore: Number(r.final_score ?? 0)
  };
}

function rowToCustomer(r: Record<string, unknown>): Customer {
  return {
    id: String(r.id),
    name: String(r.name),
    email: (r.email as string) ?? null,
    phone: (r.phone as string) ?? null,
    avatar: (r.avatar as string) ?? null,
    address: (r.address as string) ?? null
  };
}

function rowToSPK(r: Record<string, unknown>): SPK {
  return {
    id: String(r.id),
    spkNumber: String(r.spk_number),
    ticketId: String(r.ticket_id),
    technicianId: String(r.technician_id),
    technicianName: (r.technician_name as string) ?? null,
    technicianAvatar: (r.technician_avatar as string) ?? null,
    ticketTitle: (r.ticket_title as string) ?? null,
    customer: (r.customer_name as string) ?? null,
    start: String(r.start_time),
    end: String(r.end_time),
    location: String(r.location ?? ""),
    status: String(r.status) as SPKStatus
  };
}

function rowToActivity(r: Record<string, unknown>): Activity {
  return {
    id: String(r.id),
    ticketId: String(r.ticket_id),
    type: String(r.type),
    message: String(r.message),
    actor: String(r.actor),
    createdAt: String(r.created_at)
  };
}

function rowToReview(r: Record<string, unknown>): Review {
  return {
    id: String(r.id),
    ticketId: String(r.ticket_id),
    technicianId: String(r.technician_id),
    technicianName: (r.technician_name as string) ?? null,
    technicianAvatar: (r.technician_avatar as string) ?? null,
    customer: String(r.customer_name),
    rating: Number(r.rating),
    comment: (r.comment as string) ?? null,
    tags: safeJson<string[]>(r.tags, []),
    createdAt: String(r.created_at)
  };
}

function rowToBA(r: Record<string, unknown>): BA {
  return {
    id: String(r.id),
    spkId: String(r.spk_id),
    description: String(r.description ?? ""),
    photoUrls: safeJson<string[]>(r.photo_urls, []),
    customerSignature: (r.customer_signature as string) ?? null,
    approvedAt: (r.approved_at as string) ?? null,
    createdAt: String(r.created_at)
  };
}

const TICKET_SELECT = `
  SELECT
    t.*,
    c.name as customer_name,
    c.avatar as customer_avatar,
    tech.name as technician_name,
    tech.avatar as technician_avatar
  FROM tickets t
  LEFT JOIN customers c ON c.id = t.customer_id
  LEFT JOIN technicians tech ON tech.id = t.assigned_to
`;

// ----- Tickets -----
export async function listTickets(opts?: {
  status?: TicketStatus;
  q?: string;
  limit?: number;
}): Promise<Ticket[]> {
  await ensureReady();
  const where: string[] = [];
  const args: unknown[] = [];
  if (opts?.status) {
    where.push("t.status = ?");
    args.push(opts.status);
  }
  if (opts?.q) {
    where.push("(LOWER(t.title) LIKE ? OR LOWER(t.code) LIKE ? OR LOWER(c.name) LIKE ?)");
    const term = `%${opts.q.toLowerCase()}%`;
    args.push(term, term, term);
  }
  const sql =
    TICKET_SELECT +
    (where.length ? ` WHERE ${where.join(" AND ")}` : "") +
    ` ORDER BY t.created_at DESC` +
    (opts?.limit ? ` LIMIT ${Number(opts.limit)}` : "");
  const r = await db.execute({ sql, args: args as never });
  return r.rows.map((row) => rowToTicket(row as Record<string, unknown>));
}

export async function getTicket(id: string): Promise<Ticket | null> {
  await ensureReady();
  const r = await db.execute({
    sql: TICKET_SELECT + ` WHERE t.id = ? LIMIT 1`,
    args: [id]
  });
  if (r.rows.length === 0) return null;
  return rowToTicket(r.rows[0] as unknown as Record<string, unknown>);
}

export async function createTicket(input: {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  title: string;
  description: string;
  category: string;
  channel: Ticket["channel"];
  priority: Priority;
  difficulty?: Ticket["difficulty"];
  slaHours?: number;
}): Promise<Ticket> {
  await ensureReady();
  const ticketId = uid("tk");
  const code = nextTicketCode();

  // Find or create customer (by name)
  let custId: string;
  const existing = await db.execute({
    sql: `SELECT id FROM customers WHERE LOWER(name) = LOWER(?) LIMIT 1`,
    args: [input.customerName]
  });
  if (existing.rows.length > 0) {
    custId = String(existing.rows[0].id);
  } else {
    custId = uid("c");
    await db.execute({
      sql: `INSERT INTO customers (id, name, email, phone, avatar)
            VALUES (?, ?, ?, ?, ?)`,
      args: [
        custId,
        input.customerName,
        input.customerEmail ?? null,
        input.customerPhone ?? null,
        `https://i.pravatar.cc/80?u=${encodeURIComponent(input.customerName)}`
      ]
    });
  }

  const slaHours = input.slaHours ?? slaHoursForPriority(input.priority);
  const now = new Date();
  const slaDue = new Date(now.getTime() + slaHours * 3600 * 1000);

  await db.execute({
    sql: `INSERT INTO tickets
          (id, code, customer_id, title, description, category, channel,
           priority, status, difficulty, sla_due_at, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?, ?, ?)`,
    args: [
      ticketId,
      code,
      custId,
      input.title,
      input.description,
      input.category,
      input.channel,
      input.priority,
      input.difficulty ?? difficultyForPriority(input.priority),
      slaDue.toISOString(),
      now.toISOString(),
      now.toISOString()
    ]
  });

  await addActivity(ticketId, "created", "System", `Ticket ${code} dibuat`);

  const t = await getTicket(ticketId);
  if (!t) throw new Error("Ticket tidak ditemukan setelah dibuat");
  return t;
}

export async function updateTicket(
  id: string,
  patch: Partial<{
    title: string;
    description: string;
    category: string;
    priority: Priority;
    status: TicketStatus;
    difficulty: Ticket["difficulty"];
    assignedTo: string | null;
  }>
) {
  await ensureReady();
  const fields: string[] = [];
  const args: unknown[] = [];

  if (patch.title !== undefined) {
    fields.push("title = ?");
    args.push(patch.title);
  }
  if (patch.description !== undefined) {
    fields.push("description = ?");
    args.push(patch.description);
  }
  if (patch.category !== undefined) {
    fields.push("category = ?");
    args.push(patch.category);
  }
  if (patch.priority !== undefined) {
    fields.push("priority = ?");
    args.push(patch.priority);
  }
  if (patch.status !== undefined) {
    fields.push("status = ?");
    args.push(patch.status);
    if (patch.status === "Resolved" || patch.status === "Closed") {
      fields.push("resolved_at = ?");
      args.push(new Date().toISOString());
    }
  }
  if (patch.difficulty !== undefined) {
    fields.push("difficulty = ?");
    args.push(patch.difficulty);
  }
  if (patch.assignedTo !== undefined) {
    fields.push("assigned_to = ?");
    args.push(patch.assignedTo);
  }

  if (fields.length === 0) return;
  fields.push("updated_at = ?");
  args.push(new Date().toISOString());
  args.push(id);

  await db.execute({
    sql: `UPDATE tickets SET ${fields.join(", ")} WHERE id = ?`,
    args: args as never
  });
}

export async function deleteTicket(id: string) {
  await ensureReady();
  await db.execute({ sql: `DELETE FROM tickets WHERE id = ?`, args: [id] });
}

export async function assignTicket(ticketId: string, technicianId: string) {
  await ensureReady();
  const tech = await getTechnician(technicianId);
  if (!tech) throw new Error("Teknisi tidak ditemukan");
  await updateTicket(ticketId, {
    assignedTo: technicianId,
    status: "In Progress"
  });
  await addActivity(
    ticketId,
    "assigned",
    "Admin Dispatcher",
    `Ticket di-assign ke ${tech.name}`
  );
}

export async function setTicketStatus(
  ticketId: string,
  status: TicketStatus,
  actor = "System"
) {
  await ensureReady();
  await updateTicket(ticketId, { status });
  await addActivity(ticketId, "status", actor, `Status berubah ke ${status}`);
}

// ----- Activities -----
export async function listActivities(ticketId: string): Promise<Activity[]> {
  await ensureReady();
  const r = await db.execute({
    sql: `SELECT * FROM activities WHERE ticket_id = ? ORDER BY created_at ASC`,
    args: [ticketId]
  });
  return r.rows.map((row) => rowToActivity(row as Record<string, unknown>));
}

export async function addActivity(
  ticketId: string,
  type: string,
  actor: string,
  message: string
) {
  await ensureReady();
  await db.execute({
    sql: `INSERT INTO activities (id, ticket_id, type, actor, message)
          VALUES (?, ?, ?, ?, ?)`,
    args: [uid("a"), ticketId, type, actor, message]
  });
}

// ----- Technicians -----
export async function listTechnicians(): Promise<Technician[]> {
  await ensureReady();
  const r = await db.execute(
    `SELECT * FROM technicians ORDER BY final_score DESC`
  );
  return r.rows.map((row) => rowToTechnician(row as Record<string, unknown>));
}

export async function getTechnician(id: string): Promise<Technician | null> {
  await ensureReady();
  const r = await db.execute({
    sql: `SELECT * FROM technicians WHERE id = ? LIMIT 1`,
    args: [id]
  });
  if (r.rows.length === 0) return null;
  return rowToTechnician(r.rows[0] as unknown as Record<string, unknown>);
}

export async function createTechnician(input: {
  name: string;
  role?: string;
  region?: string;
  skills?: string[];
}): Promise<Technician> {
  await ensureReady();
  const id = uid("t");
  await db.execute({
    sql: `INSERT INTO technicians (id, name, avatar, role, region, skills)
          VALUES (?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      input.name,
      `https://i.pravatar.cc/120?u=${encodeURIComponent(input.name)}`,
      input.role ?? "Field Technician",
      input.region ?? null,
      JSON.stringify(input.skills ?? [])
    ]
  });
  const t = await getTechnician(id);
  if (!t) throw new Error("Teknisi tidak ditemukan setelah dibuat");
  return t;
}

export async function updateTechnician(
  id: string,
  patch: Partial<{
    name: string;
    role: string;
    region: string;
    skills: string[];
    available: boolean;
  }>
) {
  await ensureReady();
  const fields: string[] = [];
  const args: unknown[] = [];
  if (patch.name !== undefined) {
    fields.push("name = ?");
    args.push(patch.name);
  }
  if (patch.role !== undefined) {
    fields.push("role = ?");
    args.push(patch.role);
  }
  if (patch.region !== undefined) {
    fields.push("region = ?");
    args.push(patch.region);
  }
  if (patch.skills !== undefined) {
    fields.push("skills = ?");
    args.push(JSON.stringify(patch.skills));
  }
  if (patch.available !== undefined) {
    fields.push("available = ?");
    args.push(patch.available ? 1 : 0);
  }
  if (fields.length === 0) return;
  args.push(id);
  await db.execute({
    sql: `UPDATE technicians SET ${fields.join(", ")} WHERE id = ?`,
    args: args as never
  });
}

export async function deleteTechnician(id: string) {
  await ensureReady();
  await db.execute({
    sql: `DELETE FROM technicians WHERE id = ?`,
    args: [id]
  });
}

// ----- SPK -----
const SPK_SELECT = `
  SELECT
    s.*,
    tech.name as technician_name,
    tech.avatar as technician_avatar,
    t.title as ticket_title,
    c.name as customer_name
  FROM spk s
  LEFT JOIN technicians tech ON tech.id = s.technician_id
  LEFT JOIN tickets t ON t.id = s.ticket_id
  LEFT JOIN customers c ON c.id = t.customer_id
`;

export async function listSPK(): Promise<SPK[]> {
  await ensureReady();
  const r = await db.execute(SPK_SELECT + ` ORDER BY s.start_time DESC`);
  return r.rows.map((row) => rowToSPK(row as Record<string, unknown>));
}

export async function getTicketSPK(ticketId: string): Promise<SPK | null> {
  await ensureReady();
  const r = await db.execute({
    sql: SPK_SELECT + ` WHERE s.ticket_id = ? LIMIT 1`,
    args: [ticketId]
  });
  if (r.rows.length === 0) return null;
  return rowToSPK(r.rows[0] as unknown as Record<string, unknown>);
}

export async function getTechnicianSPK(techId: string): Promise<SPK[]> {
  await ensureReady();
  const r = await db.execute({
    sql: SPK_SELECT + ` WHERE s.technician_id = ? ORDER BY s.start_time DESC`,
    args: [techId]
  });
  return r.rows.map((row) => rowToSPK(row as Record<string, unknown>));
}

export async function createSPK(input: {
  ticketId: string;
  technicianId: string;
  start: string;
  end: string;
  location: string;
}): Promise<SPK> {
  await ensureReady();
  const id = uid("s");
  const number = nextSpkNumber();
  await db.execute({
    sql: `INSERT INTO spk
          (id, spk_number, ticket_id, technician_id, start_time, end_time, location, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'Scheduled')`,
    args: [
      id,
      number,
      input.ticketId,
      input.technicianId,
      input.start,
      input.end,
      input.location
    ]
  });
  await assignTicket(input.ticketId, input.technicianId);
  await addActivity(
    input.ticketId,
    "spk",
    "Admin Dispatcher",
    `SPK ${number} dibuat`
  );
  const s = await getTicketSPK(input.ticketId);
  if (!s) throw new Error("SPK gagal dibuat");
  return s;
}

export async function updateSPKStatus(spkId: string, status: SPKStatus) {
  await ensureReady();
  await db.execute({
    sql: `UPDATE spk SET status = ? WHERE id = ?`,
    args: [status, spkId]
  });
}

export async function deleteSPK(id: string) {
  await ensureReady();
  await db.execute({ sql: `DELETE FROM spk WHERE id = ?`, args: [id] });
}

// ----- Customers -----
export async function listCustomers(): Promise<Customer[]> {
  await ensureReady();
  const r = await db.execute(`SELECT * FROM customers ORDER BY name`);
  return r.rows.map((row) => rowToCustomer(row as Record<string, unknown>));
}

// ----- Reviews -----
const REVIEW_SELECT = `
  SELECT r.*, tech.name as technician_name, tech.avatar as technician_avatar
  FROM ratings r
  LEFT JOIN technicians tech ON tech.id = r.technician_id
`;

export async function listReviews(): Promise<Review[]> {
  await ensureReady();
  const r = await db.execute(REVIEW_SELECT + ` ORDER BY r.created_at DESC`);
  return r.rows.map((row) => rowToReview(row as Record<string, unknown>));
}

export async function getTechnicianReviews(techId: string): Promise<Review[]> {
  await ensureReady();
  const r = await db.execute({
    sql: REVIEW_SELECT + ` WHERE r.technician_id = ? ORDER BY r.created_at DESC`,
    args: [techId]
  });
  return r.rows.map((row) => rowToReview(row as Record<string, unknown>));
}

export async function createRating(input: {
  ticketId: string;
  rating: number;
  comment?: string;
  tags?: string[];
  customerName?: string;
}) {
  await ensureReady();
  const ticket = await getTicket(input.ticketId);
  if (!ticket) throw new Error("Ticket tidak ditemukan");
  if (!ticket.assignedTo) throw new Error("Ticket belum punya teknisi");

  const id = uid("r");
  await db.execute({
    sql: `INSERT INTO ratings
          (id, ticket_id, technician_id, customer_id, customer_name, rating, comment, tags)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      input.ticketId,
      ticket.assignedTo,
      ticket.customerId,
      input.customerName ?? ticket.customer,
      input.rating,
      input.comment ?? null,
      JSON.stringify(input.tags ?? [])
    ]
  });

  // Recompute technician aggregates
  await recomputeTechnicianStats(ticket.assignedTo);

  await addActivity(
    input.ticketId,
    "rating",
    ticket.customer,
    `Customer memberi rating ${input.rating} bintang`
  );
}

export async function recomputeTechnicianStats(techId: string) {
  const r = await db.execute({
    sql: `SELECT AVG(rating) as avg_rating, COUNT(*) as cnt FROM ratings WHERE technician_id = ?`,
    args: [techId]
  });
  const avg = Number(r.rows[0]?.avg_rating ?? 0);

  const spkCnt = await db.execute({
    sql: `SELECT COUNT(*) as c FROM spk WHERE technician_id = ?`,
    args: [techId]
  });
  const total = Number(spkCnt.rows[0]?.c ?? 0);

  // simplified weighted formula:
  // 40% difficulty, 20% sla, 20% rating, 20% efficiency
  // we keep difficulty/sla/efficiency from current row, only rating/total updated
  const t = await getTechnician(techId);
  if (!t) return;
  const ratingScore = Math.round((avg / 5) * 100);
  const finalScore = Math.round(
    0.4 * t.difficultyScore +
      0.2 * t.slaScore +
      0.2 * ratingScore +
      0.2 * t.efficiencyScore
  );
  await db.execute({
    sql: `UPDATE technicians
          SET rating = ?, total_spk = ?, final_score = ?
          WHERE id = ?`,
    args: [Number(avg.toFixed(2)), total, finalScore, techId]
  });
}

// ----- Rating tokens -----
export async function createRatingToken(ticketId: string) {
  await ensureReady();
  const token = uid();
  const expires = new Date(Date.now() + 7 * 86400000).toISOString();
  await db.execute({
    sql: `INSERT INTO rating_tokens (id, ticket_id, token, expires_at, is_used)
          VALUES (?, ?, ?, ?, 0)`,
    args: [uid(), ticketId, token, expires]
  });
  return token;
}

export async function findActiveRatingToken(token: string) {
  await ensureReady();
  const r = await db.execute({
    sql: `SELECT * FROM rating_tokens WHERE token = ? LIMIT 1`,
    args: [token]
  });
  return r.rows[0] ?? null;
}

export async function markTokenUsed(token: string) {
  await db.execute({
    sql: `UPDATE rating_tokens SET is_used = 1 WHERE token = ?`,
    args: [token]
  });
}

// ----- BA -----
export async function getBA(spkId: string): Promise<BA | null> {
  await ensureReady();
  const r = await db.execute({
    sql: `SELECT * FROM ba WHERE spk_id = ? LIMIT 1`,
    args: [spkId]
  });
  if (r.rows.length === 0) return null;
  return rowToBA(r.rows[0] as unknown as Record<string, unknown>);
}

export async function upsertBA(input: {
  spkId: string;
  description: string;
  photoUrls?: string[];
  customerSignature?: string;
}) {
  await ensureReady();
  const existing = await getBA(input.spkId);
  if (existing) {
    await db.execute({
      sql: `UPDATE ba SET description = ?, photo_urls = ?, customer_signature = ?
            WHERE id = ?`,
      args: [
        input.description,
        JSON.stringify(input.photoUrls ?? []),
        input.customerSignature ?? null,
        existing.id
      ]
    });
    return existing.id;
  }
  const id = uid("ba");
  await db.execute({
    sql: `INSERT INTO ba (id, spk_id, description, photo_urls, customer_signature)
          VALUES (?, ?, ?, ?, ?)`,
    args: [
      id,
      input.spkId,
      input.description,
      JSON.stringify(input.photoUrls ?? []),
      input.customerSignature ?? null
    ]
  });
  return id;
}

export async function approveBA(spkId: string) {
  await ensureReady();
  await db.execute({
    sql: `UPDATE ba SET approved_at = ? WHERE spk_id = ?`,
    args: [new Date().toISOString(), spkId]
  });
}

// ----- helpers -----
function slaHoursForPriority(p: Priority): number {
  switch (p) {
    case "Critical":
      return 4;
    case "High":
      return 8;
    case "Medium":
      return 24;
    case "Low":
      return 48;
  }
}

function difficultyForPriority(p: Priority): Ticket["difficulty"] {
  switch (p) {
    case "Critical":
      return 5;
    case "High":
      return 3;
    case "Medium":
      return 2;
    case "Low":
      return 1;
  }
}
