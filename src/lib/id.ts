// Tiny URL-safe id generator (works in node and edge)
export function uid(prefix?: string) {
  const ts = Date.now().toString(36);
  const rnd = Math.random().toString(36).slice(2, 10);
  const id = `${ts}${rnd}`;
  return prefix ? `${prefix}_${id}` : id;
}

export function nextTicketCode() {
  const d = new Date();
  const yyyymmdd =
    `${d.getFullYear()}` +
    `${String(d.getMonth() + 1).padStart(2, "0")}` +
    `${String(d.getDate()).padStart(2, "0")}`;
  const seq = String(Math.floor(Math.random() * 999) + 1).padStart(3, "0");
  return `TKT-${yyyymmdd}-${seq}`;
}

export function nextSpkNumber() {
  const d = new Date();
  const yy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const seq = String(Math.floor(Math.random() * 9999) + 1).padStart(4, "0");
  return `SPK/${yy}/${mm}/${seq}`;
}
