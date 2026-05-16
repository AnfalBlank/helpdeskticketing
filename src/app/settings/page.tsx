"use client";

import { useState } from "react";
import {
  Bell,
  Globe,
  Shield,
  CreditCard,
  Building2,
  Webhook,
  ChevronRight
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { cn } from "@/lib/utils";

const sections = [
  { id: "profile", label: "Profil Organisasi", Icon: Building2 },
  { id: "notif", label: "Notifikasi", Icon: Bell },
  { id: "integration", label: "Integrasi & Webhook", Icon: Webhook },
  { id: "security", label: "Keamanan", Icon: Shield },
  { id: "lang", label: "Bahasa & Region", Icon: Globe },
  { id: "billing", label: "Billing", Icon: CreditCard }
] as const;

type SectionId = (typeof sections)[number]["id"];

export default function SettingsPage() {
  const [active, setActive] = useState<SectionId>("profile");
  const [showList, setShowList] = useState(true);

  const select = (id: SectionId) => {
    setActive(id);
    setShowList(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        description="Konfigurasi sistem dan preferensi tim."
      />

      <div className="grid gap-5 md:grid-cols-[260px_1fr]">
        <aside
          className={cn(
            "card p-2",
            // On mobile, show list when no panel selected, hide otherwise
            !showList && "hidden md:block"
          )}
        >
          <ul className="space-y-1">
            {sections.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => select(s.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                    active === s.id
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <span className="inline-flex items-center gap-3">
                    <s.Icon className="h-4 w-4" />
                    {s.label}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400 md:hidden" />
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section
          className={cn(
            "card p-5",
            showList && "hidden md:block"
          )}
        >
          <button
            onClick={() => setShowList(true)}
            className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 md:hidden"
          >
            ← Semua pengaturan
          </button>

          {active === "profile" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Profil Organisasi</h3>
              <Field label="Nama Perusahaan" defaultValue="FieldOps Indonesia" />
              <Field label="Email Support" defaultValue="support@fieldops.io" />
              <Field label="Nomor Telepon" defaultValue="+62 21 1234 5678" />
              <button className="btn-primary">Simpan Perubahan</button>
            </div>
          )}
          {active === "notif" && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Notifikasi</h3>
              <Toggle label="Email notifikasi ticket baru" defaultChecked />
              <Toggle label="WhatsApp notifikasi SLA alert" defaultChecked />
              <Toggle label="Push notifikasi rating customer" />
            </div>
          )}
          {active === "integration" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Integrasi & Webhook</h3>
              <Field
                label="WhatsApp API Endpoint"
                defaultValue="https://wa-api.example.com/v1"
              />
              <Field label="Webhook Secret" defaultValue="••••••••••••" />
              <button className="btn-primary">Test Connection</button>
            </div>
          )}
          {active === "security" && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Keamanan</h3>
              <Toggle label="Aktifkan 2FA untuk semua admin" defaultChecked />
              <Toggle label="Force logout setelah 30 menit idle" />
            </div>
          )}
          {active === "lang" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Bahasa & Region</h3>
              <Field label="Bahasa" defaultValue="Bahasa Indonesia" />
              <Field label="Timezone" defaultValue="Asia/Jakarta" />
            </div>
          )}
          {active === "billing" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Billing</h3>
              <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-brand-50 to-violet-50 p-4">
                <p className="text-xs font-medium text-brand-700">
                  Current Plan
                </p>
                <p className="mt-1 text-2xl font-bold">Pro Tenant</p>
                <p className="text-xs text-slate-600">
                  Rp 1.500.000 / bulan · diperpanjang tiap tanggal 1
                </p>
              </div>
              <button className="btn-primary">Upgrade Plan</button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Field({
  label,
  defaultValue
}: {
  label: string;
  defaultValue: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
      </span>
      <input defaultValue={defaultValue} className="input" />
    </label>
  );
}

function Toggle({
  label,
  defaultChecked
}: {
  label: string;
  defaultChecked?: boolean;
}) {
  const [on, setOn] = useState(!!defaultChecked);
  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-slate-100 px-3 py-2.5 text-left transition hover:bg-slate-50"
    >
      <span className="text-sm">{label}</span>
      <span
        className={cn(
          "relative h-6 w-10 shrink-0 rounded-full transition",
          on ? "bg-brand-600" : "bg-slate-200"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all",
            on ? "left-[1.125rem]" : "left-0.5"
          )}
        />
      </span>
    </button>
  );
}
