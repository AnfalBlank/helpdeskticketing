"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  assignTicket,
  approveBA,
  createRating,
  createRatingToken,
  createSPK,
  createTechnician,
  createTicket,
  deleteSPK,
  deleteTechnician,
  deleteTicket,
  findActiveRatingToken,
  markTokenUsed,
  setTicketStatus,
  updateTicket,
  updateSPKStatus,
  updateTechnician,
  upsertBA,
  addActivity
} from "@/lib/repo";
import type {
  Channel,
  Priority,
  SPKStatus,
  TicketStatus
} from "@/lib/types";

function field(form: FormData, name: string) {
  const v = form.get(name);
  return typeof v === "string" ? v.trim() : "";
}

// ----- Ticket -----
export async function createTicketAction(formData: FormData) {
  const customerName = field(formData, "customerName");
  const title = field(formData, "title");
  const description = field(formData, "description");
  const category = field(formData, "category") || "Other";
  const channel = (field(formData, "channel") || "Web") as Channel;
  const priority = (field(formData, "priority") || "Medium") as Priority;

  if (!customerName || !title || !description) {
    return { ok: false as const, error: "Mohon lengkapi semua field wajib." };
  }

  const t = await createTicket({
    customerName,
    title,
    description,
    category,
    channel,
    priority
  });

  revalidatePath("/");
  revalidatePath("/tickets");
  redirect(`/tickets/${t.id}`);
}

export async function updateTicketAction(
  id: string,
  patch: Partial<{
    title: string;
    description: string;
    category: string;
    priority: Priority;
    status: TicketStatus;
    assignedTo: string | null;
  }>
) {
  await updateTicket(id, patch);
  revalidatePath(`/tickets/${id}`);
  revalidatePath("/tickets");
  return { ok: true as const };
}

export async function deleteTicketAction(id: string) {
  await deleteTicket(id);
  revalidatePath("/tickets");
  revalidatePath("/");
  redirect("/tickets");
}

export async function changeTicketStatusAction(
  id: string,
  status: TicketStatus
) {
  await setTicketStatus(id, status, "Admin Dispatcher");
  revalidatePath(`/tickets/${id}`);
  revalidatePath("/tickets");
  return { ok: true as const };
}

export async function assignTicketAction(
  ticketId: string,
  technicianId: string
) {
  await assignTicket(ticketId, technicianId);
  revalidatePath(`/tickets/${ticketId}`);
  revalidatePath("/tickets");
  return { ok: true as const };
}

export async function addCommentAction(ticketId: string, message: string) {
  if (!message.trim()) return { ok: false as const, error: "Komentar kosong" };
  await addActivity(ticketId, "comment", "Admin Dispatcher", message);
  revalidatePath(`/tickets/${ticketId}`);
  return { ok: true as const };
}

// ----- SPK -----
export async function createSPKAction(input: {
  ticketId: string;
  technicianId: string;
  start: string;
  end: string;
  location: string;
}) {
  if (!input.ticketId || !input.technicianId || !input.start || !input.end) {
    return { ok: false as const, error: "Field tidak lengkap" };
  }
  await createSPK(input);
  revalidatePath(`/tickets/${input.ticketId}`);
  revalidatePath("/spk");
  revalidatePath("/calendar");
  return { ok: true as const };
}

export async function updateSPKStatusAction(spkId: string, status: SPKStatus) {
  await updateSPKStatus(spkId, status);
  revalidatePath("/spk");
  revalidatePath("/calendar");
  return { ok: true as const };
}

export async function deleteSPKAction(id: string, ticketId: string) {
  await deleteSPK(id);
  revalidatePath(`/tickets/${ticketId}`);
  revalidatePath("/spk");
  revalidatePath("/calendar");
  return { ok: true as const };
}

// ----- Technicians -----
export async function createTechnicianAction(formData: FormData) {
  const name = field(formData, "name");
  const role = field(formData, "role") || "Field Technician";
  const region = field(formData, "region");
  const skills = field(formData, "skills")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!name) return { ok: false as const, error: "Nama wajib diisi" };
  await createTechnician({ name, role, region, skills });
  revalidatePath("/technicians");
  return { ok: true as const };
}

export async function updateTechnicianAction(
  id: string,
  patch: Partial<{
    name: string;
    role: string;
    region: string;
    skills: string[];
    available: boolean;
  }>
) {
  await updateTechnician(id, patch);
  revalidatePath(`/technicians/${id}`);
  revalidatePath("/technicians");
  return { ok: true as const };
}

export async function deleteTechnicianAction(id: string) {
  await deleteTechnician(id);
  revalidatePath("/technicians");
  redirect("/technicians");
}

// ----- BA -----
export async function saveBAAction(input: {
  spkId: string;
  description: string;
  photoUrls?: string[];
  ticketId: string;
}) {
  await upsertBA({
    spkId: input.spkId,
    description: input.description,
    photoUrls: input.photoUrls ?? []
  });
  revalidatePath(`/tickets/${input.ticketId}`);
  return { ok: true as const };
}

export async function approveBAAction(spkId: string, ticketId: string) {
  await approveBA(spkId);
  revalidatePath(`/tickets/${ticketId}`);
  return { ok: true as const };
}

// ----- Rating -----
export async function generateRatingTokenAction(ticketId: string) {
  const token = await createRatingToken(ticketId);
  revalidatePath(`/tickets/${ticketId}`);
  return { ok: true as const, token };
}

export async function submitRatingAction(input: {
  token: string;
  rating: number;
  comment?: string;
  tags?: string[];
}) {
  const t = await findActiveRatingToken(input.token);
  if (!t) return { ok: false as const, error: "Token tidak valid" };
  if (Number(t.is_used) === 1)
    return { ok: false as const, error: "Token sudah digunakan" };
  const expired = new Date(String(t.expires_at)).getTime() < Date.now();
  if (expired) return { ok: false as const, error: "Token kadaluarsa" };

  await createRating({
    ticketId: String(t.ticket_id),
    rating: input.rating,
    comment: input.comment,
    tags: input.tags
  });
  await markTokenUsed(input.token);
  revalidatePath(`/tickets/${String(t.ticket_id)}`);
  revalidatePath("/reviews");
  revalidatePath("/technicians");
  return { ok: true as const };
}
