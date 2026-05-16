import "server-only";
import { db } from "./db";

/**
 * Apply migrations idempotently. Safe to run multiple times.
 */
export async function migrate() {
  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        role TEXT NOT NULL CHECK (role IN ('customer','admin','technician','superadmin')),
        avatar TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS technicians (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        name TEXT NOT NULL,
        avatar TEXT,
        role TEXT NOT NULL DEFAULT 'Field Technician',
        region TEXT,
        skills TEXT NOT NULL DEFAULT '[]',
        available INTEGER NOT NULL DEFAULT 1,
        rating REAL NOT NULL DEFAULT 0,
        total_spk INTEGER NOT NULL DEFAULT 0,
        difficulty_score INTEGER NOT NULL DEFAULT 0,
        sla_score INTEGER NOT NULL DEFAULT 0,
        efficiency_score INTEGER NOT NULL DEFAULT 0,
        final_score INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        avatar TEXT,
        address TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS tickets (
        id TEXT PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        customer_id TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'Other',
        channel TEXT NOT NULL DEFAULT 'Web',
        priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low','Medium','High','Critical')),
        status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','In Progress','Onsite','Resolved','Closed','Overdue')),
        difficulty INTEGER NOT NULL DEFAULT 1 CHECK (difficulty IN (1,2,3,5)),
        assigned_to TEXT,
        sla_due_at TEXT NOT NULL,
        resolved_at TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (assigned_to) REFERENCES technicians(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE IF NOT EXISTS spk (
        id TEXT PRIMARY KEY,
        spk_number TEXT UNIQUE NOT NULL,
        ticket_id TEXT NOT NULL,
        technician_id TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        location TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'Scheduled' CHECK (status IN ('Scheduled','On The Way','Onsite','Completed','Cancelled')),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
        FOREIGN KEY (technician_id) REFERENCES technicians(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS ba (
        id TEXT PRIMARY KEY,
        spk_id TEXT NOT NULL UNIQUE,
        description TEXT NOT NULL DEFAULT '',
        photo_urls TEXT NOT NULL DEFAULT '[]',
        customer_signature TEXT,
        approved_at TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (spk_id) REFERENCES spk(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS ratings (
        id TEXT PRIMARY KEY,
        ticket_id TEXT NOT NULL,
        technician_id TEXT NOT NULL,
        customer_id TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
        comment TEXT,
        tags TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
        FOREIGN KEY (technician_id) REFERENCES technicians(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS rating_tokens (
        id TEXT PRIMARY KEY,
        ticket_id TEXT NOT NULL,
        token TEXT UNIQUE NOT NULL,
        expires_at TEXT NOT NULL,
        is_used INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS activities (
        id TEXT PRIMARY KEY,
        ticket_id TEXT NOT NULL,
        type TEXT NOT NULL,
        message TEXT NOT NULL,
        actor TEXT NOT NULL DEFAULT 'System',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS conversations (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL DEFAULT 'direct' CHECK (type IN ('direct','group')),
        title TEXT,
        created_by TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        last_message_at TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS conversation_members (
        conversation_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        last_read_at TEXT,
        joined_at TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (conversation_id, user_id),
        FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        conversation_id TEXT NOT NULL,
        sender_id TEXT NOT NULL,
        body TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
        FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS attachments (
        id TEXT PRIMARY KEY,
        message_id TEXT NOT NULL,
        url TEXT NOT NULL,
        name TEXT NOT NULL,
        mime TEXT NOT NULL,
        size INTEGER NOT NULL,
        kind TEXT NOT NULL DEFAULT 'file',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE
      )`,
      `CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status)`,
      `CREATE INDEX IF NOT EXISTS idx_tickets_assigned ON tickets(assigned_to)`,
      `CREATE INDEX IF NOT EXISTS idx_tickets_customer ON tickets(customer_id)`,
      `CREATE INDEX IF NOT EXISTS idx_spk_ticket ON spk(ticket_id)`,
      `CREATE INDEX IF NOT EXISTS idx_spk_tech ON spk(technician_id)`,
      `CREATE INDEX IF NOT EXISTS idx_activities_ticket ON activities(ticket_id)`,
      `CREATE INDEX IF NOT EXISTS idx_ratings_tech ON ratings(technician_id)`,
      `CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at)`,
      `CREATE INDEX IF NOT EXISTS idx_conv_members_user ON conversation_members(user_id)`,
      `CREATE INDEX IF NOT EXISTS idx_attachments_message ON attachments(message_id)`
    ],
    "write"
  );
}
