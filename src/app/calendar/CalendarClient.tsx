"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin
} from "lucide-react";
import { cn, formatTime } from "@/lib/utils";
import type { SPK, Technician } from "@/lib/types";

const HOURS = Array.from({ length: 11 }, (_, i) => 7 + i); // 07-17

export default function CalendarClient({
  spks,
  technicians
}: {
  spks: SPK[];
  technicians: Technician[];
}) {
  const [mode, setMode] = useState<"resource" | "time">("resource");
  const [day, setDay] = useState<Date>(() => new Date());

  function shiftDay(diff: number) {
    setDay((d) => {
      const n = new Date(d);
      n.setDate(d.getDate() + diff);
      return n;
    });
  }

  const dayStart = new Date(day);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(day);
  dayEnd.setHours(23, 59, 59, 999);

  const daySpks = useMemo(() => {
    return spks.filter((s) => {
      const t = new Date(s.start).getTime();
      return t >= dayStart.getTime() && t <= dayEnd.getTime();
    });
  }, [spks, dayStart, dayEnd]);

  return (
    <>
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-full items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:w-auto">
          <button
            onClick={() => setMode("resource")}
            className={cn(
              "flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition sm:flex-initial",
              mode === "resource"
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-50"
            )}
          >
            Per Teknisi
          </button>
          <button
            onClick={() => setMode("time")}
            className={cn(
              "flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition sm:flex-initial",
              mode === "time"
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-50"
            )}
          >
            Mingguan
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <button
            onClick={() => shiftDay(-1)}
            className="rounded-lg border border-slate-200 bg-white p-2 hover:bg-slate-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium sm:text-sm">
            <CalendarDays className="h-4 w-4 text-brand-600" />
            {day.toLocaleDateString("id-ID", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric"
            })}
          </span>
          <button
            onClick={() => shiftDay(1)}
            className="rounded-lg border border-slate-200 bg-white p-2 hover:bg-slate-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {mode === "resource" ? (
        <>
          <div className="space-y-3 md:hidden">
            <ResourceMobileList technicians={technicians} daySpks={daySpks} />
          </div>
          <div className="hidden md:block">
            <ResourceView technicians={technicians} daySpks={daySpks} />
          </div>
        </>
      ) : (
        <WeekView spks={spks} day={day} />
      )}
    </>
  );
}

function ResourceMobileList({
  technicians,
  daySpks
}: {
  technicians: Technician[];
  daySpks: SPK[];
}) {
  return (
    <>
      {technicians.map((t) => {
        const techSpks = daySpks.filter((s) => s.technicianId === t.id);
        return (
          <div key={t.id} className="card p-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                {t.avatar && (
                  <img
                    src={t.avatar}
                    alt={`Avatar ${t.name}`}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                )}
                <span
                  className={cn(
                    "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white",
                    t.available ? "bg-emerald-500" : "bg-rose-500"
                  )}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-slate-500">
                  {t.available ? "Tersedia" : "Sibuk"} ·{" "}
                  {techSpks.length} jadwal
                </p>
              </div>
            </div>

            {techSpks.length === 0 ? (
              <p className="mt-3 rounded-lg bg-slate-50 px-3 py-3 text-center text-xs text-slate-500">
                Tidak ada jadwal hari ini
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {techSpks.map((s) => (
                  <li
                    key={s.id}
                    className="rounded-xl border border-brand-100 bg-brand-50/50 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-brand-700">
                        {s.spkNumber}
                      </p>
                      <span className="text-[10px] font-medium text-slate-500">
                        {s.status}
                      </span>
                    </div>
                    {s.ticketTitle && (
                      <p className="mt-1 line-clamp-1 text-sm font-medium">
                        {s.ticketTitle}
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTime(s.start)} - {formatTime(s.end)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate">{s.location}</span>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </>
  );
}

function ResourceView({
  technicians,
  daySpks
}: {
  technicians: Technician[];
  daySpks: SPK[];
}) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <div className="min-w-[820px]">
          <div className="grid grid-cols-[200px_repeat(11,_1fr)] border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
            <div className="px-3 py-2.5">Teknisi</div>
            {HOURS.map((h) => (
              <div key={h} className="px-2 py-2.5 text-center">
                {String(h).padStart(2, "0")}:00
              </div>
            ))}
          </div>

          {technicians.map((t) => {
            const techSpks = daySpks.filter((s) => s.technicianId === t.id);
            return (
              <div
                key={t.id}
                className="grid grid-cols-[200px_repeat(11,_1fr)] border-b border-slate-100 last:border-0"
              >
                <div className="flex items-center gap-2 px-3 py-3">
                  {t.avatar && (
                    <img
                      src={t.avatar}
                      alt={`Avatar ${t.name}`}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{t.name}</p>
                    <p
                      className={cn(
                        "text-[10px]",
                        t.available ? "text-emerald-600" : "text-rose-600"
                      )}
                    >
                      {t.available ? "Available" : "Busy"}
                    </p>
                  </div>
                </div>

                <div className="relative col-span-11 min-h-[60px]">
                  <div className="absolute inset-0 grid grid-cols-11">
                    {HOURS.map((_, i) => (
                      <div key={i} className="border-l border-slate-100" />
                    ))}
                  </div>

                  {techSpks.map((s) => {
                    const startH = new Date(s.start).getHours();
                    const endH = Math.max(
                      new Date(s.end).getHours(),
                      startH + 1
                    );
                    const left = ((startH - 7) / 11) * 100;
                    const width = ((endH - startH) / 11) * 100;
                    if (width <= 0 || left < 0) return null;
                    return (
                      <div
                        key={s.id}
                        className="absolute bottom-1.5 top-1.5 overflow-hidden rounded-lg border border-brand-200 bg-brand-50 px-2 py-1.5 text-[11px] text-brand-800 shadow-sm"
                        style={{
                          left: `${Math.max(0, left)}%`,
                          width: `${Math.min(100 - Math.max(0, left), width)}%`
                        }}
                        title={`${s.spkNumber} · ${s.customer ?? ""}`}
                      >
                        <p className="truncate font-semibold">
                          {s.spkNumber.split("/").pop()}
                        </p>
                        <p className="truncate">{s.customer ?? ""}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function WeekView({ spks, day }: { spks: SPK[]; day: Date }) {
  // Build the week starting Monday containing the given day
  const start = new Date(day);
  const dow = (start.getDay() + 6) % 7; // monday=0
  start.setDate(start.getDate() - dow);
  start.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
  const dayLabels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <div className="grid min-w-[640px] grid-cols-7 divide-x divide-slate-100">
          {days.map((d, i) => {
            const isToday =
              d.toDateString() === new Date().toDateString();
            const dayEvents = spks.filter((s) => {
              const t = new Date(s.start);
              return (
                t.getFullYear() === d.getFullYear() &&
                t.getMonth() === d.getMonth() &&
                t.getDate() === d.getDate()
              );
            });
            return (
              <div key={d.toISOString()} className="flex flex-col">
                <div
                  className={cn(
                    "border-b border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs font-semibold",
                    isToday ? "text-brand-700" : "text-slate-700"
                  )}
                >
                  {dayLabels[i]}{" "}
                  <span className="text-slate-400">{d.getDate()}</span>
                  {isToday && (
                    <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-brand-500" />
                  )}
                </div>
                <div className="space-y-2 p-2">
                  {dayEvents.length === 0 ? (
                    <div className="rounded-md bg-slate-50 px-2 py-3 text-center text-[10px] text-slate-400">
                      Kosong
                    </div>
                  ) : (
                    dayEvents.map((e) => {
                      const tone =
                        e.status === "Completed"
                          ? "emerald"
                          : e.status === "Onsite"
                          ? "rose"
                          : "blue";
                      return (
                        <CalEvent
                          key={e.id}
                          title={e.spkNumber.split("/").pop() ?? e.spkNumber}
                          sub={e.customer ?? ""}
                          time={`${formatTime(e.start)} - ${formatTime(e.end)}`}
                          tone={tone}
                        />
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CalEvent({
  title,
  sub,
  time,
  tone
}: {
  title: string;
  sub: string;
  time: string;
  tone: "rose" | "blue" | "emerald";
}) {
  const map: Record<string, string> = {
    rose: "bg-rose-50 border-rose-200 text-rose-800",
    blue: "bg-brand-50 border-brand-200 text-brand-800",
    emerald: "bg-emerald-50 border-emerald-200 text-emerald-800"
  };
  return (
    <div className={cn("rounded-lg border px-2 py-1.5 text-[11px]", map[tone])}>
      <p className="truncate font-semibold">SPK {title}</p>
      <p className="truncate">{sub}</p>
      <p className="text-[10px] opacity-80">{time}</p>
    </div>
  );
}
