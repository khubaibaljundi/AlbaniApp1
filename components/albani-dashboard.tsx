"use client";

import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Database,
  FileSpreadsheet,
  GraduationCap,
  Home,
  RefreshCcw,
  Settings,
  ShieldAlert,
  UserCog,
  Users,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { santriData, stafData } from "@/lib/mock-data";

type TabId = "home" | "master" | "academic" | "info" | "settings";
type OverviewDetailId = "santri" | "staf";

type NavItem = {
  id: TabId;
  label: string;
  icon: LucideIcon;
};

type Shortcut = {
  id: string;
  title: string;
  value?: string;
  description: string;
  icon: LucideIcon;
  tone: string;
  actionLabel: string;
  onPress: () => void;
};

type SheetAction = {
  label: string;
  nextTab?: TabId;
  close?: boolean;
};

type SheetData = {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  tone: string;
  sections: { title: string; items: string[] }[];
  actions: SheetAction[];
};

type OverviewCard = {
  id: OverviewDetailId;
  title: string;
  total: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
};

const navItems: NavItem[] = [
  { id: "home", label: "Beranda", icon: Home },
  { id: "master", label: "Data Master", icon: Database },
  { id: "academic", label: "Akademik", icon: BookOpen },
  { id: "info", label: "Informasi", icon: Bell },
  { id: "settings", label: "Pengaturan", icon: Settings },
];

const overviewCards: OverviewCard[] = [
  {
    id: "santri",
    title: "Total Santri",
    total: `${santriData.length}`,
    hint: "Lihat per jenjang, kelas, asrama, halaqah, dan asal daerah.",
    icon: GraduationCap,
    tone: "bg-sky-50 text-sky-700",
  },
  {
    id: "staf",
    title: "Total Staf",
    total: `${stafData.length}`,
    hint: "Lihat struktur organisasi dan kategori pengajar/pegawai.",
    icon: Users,
    tone: "bg-amber-50 text-amber-700",
  },
];

const monitoringStats = [
  { label: "Santri sakit", value: "18", note: "Perlu ditindak pagi ini", tone: "bg-rose-50 text-rose-700" },
  { label: "Prestasi pekan ini", value: "47", note: "12 santri unggul", tone: "bg-emerald-50 text-emerald-700" },
  { label: "Antrean sinkron", value: "42", note: "Semua aman", tone: "bg-sky-50 text-sky-700" },
];

const infoItems = [
  {
    id: "info-1",
    title: "Rekap kesehatan pagi",
    summary: "18 santri tercatat sakit, dominan dari asrama Umar.",
    time: "05.45 WIB",
  },
  {
    id: "info-2",
    title: "Prestasi pekan ini",
    summary: "Ahmad Kamil dan 11 santri lain masuk daftar apresiasi.",
    time: "Kemarin",
  },
  {
    id: "info-3",
    title: "Sinkronisasi guru stabil",
    summary: "84% draft guru selesai sebelum kegiatan belajar dimulai.",
    time: "Kemarin",
  },
];

export function AlbaniDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [activeOverview, setActiveOverview] = useState<OverviewDetailId | null>(null);
  const [activeSheet, setActiveSheet] = useState<SheetData | null>(null);

  const overviewDetail = useMemo(() => getOverviewSheet(activeOverview), [activeOverview]);

  const openSheet = (sheet: SheetData) => setActiveSheet(sheet);
  const closeSheet = () => setActiveSheet(null);

  const homeShortcuts: Shortcut[] = [
    {
      id: "home-master",
      title: "Data Master",
      description: "Santri, staf, akun, relasi",
      icon: Database,
      tone: "bg-slate-100 text-slate-700",
      actionLabel: "Buka",
      onPress: () => setActiveTab("master"),
    },
    {
      id: "home-academic",
      title: "Akademik",
      description: "Jadwal, halaqah, tahun ajaran",
      icon: CalendarDays,
      tone: "bg-emerald-50 text-emerald-700",
      actionLabel: "Buka",
      onPress: () => setActiveTab("academic"),
    },
    {
      id: "home-info",
      title: "Informasi",
      description: "Pengumuman dan rekap harian",
      icon: Bell,
      tone: "bg-sky-50 text-sky-700",
      actionLabel: "Buka",
      onPress: () => setActiveTab("info"),
    },
    {
      id: "home-settings",
      title: "Pengaturan",
      description: "Poin, warna izin, akses",
      icon: Settings,
      tone: "bg-amber-50 text-amber-700",
      actionLabel: "Buka",
      onPress: () => setActiveTab("settings"),
    },
  ];

  const masterShortcuts: Shortcut[] = [
    {
      id: "master-santri",
      title: "Data Santri",
      value: `${santriData.length}`,
      description: "Lihat distribusi santri dan status penempatan.",
      icon: GraduationCap,
      tone: "bg-sky-50 text-sky-700",
      actionLabel: "Rinci",
      onPress: () => setActiveOverview("santri"),
    },
    {
      id: "master-staf",
      title: "Data Staf",
      value: `${stafData.length}`,
      description: "Struktur organisasi dan kategori pegawai.",
      icon: Users,
      tone: "bg-amber-50 text-amber-700",
      actionLabel: "Rinci",
      onPress: () => setActiveOverview("staf"),
    },
    {
      id: "master-akun",
      title: "Akun & ID",
      description: "Distribusi akun aktif dan kebutuhan onboarding.",
      icon: UserCog,
      tone: "bg-violet-50 text-violet-700",
      actionLabel: "Buka",
      onPress: () => openSheet(accountSheet()),
    },
    {
      id: "master-relasi",
      title: "Relasi Kelas",
      description: "Kelas, asrama, dan grouping halaqah.",
      icon: FileSpreadsheet,
      tone: "bg-emerald-50 text-emerald-700",
      actionLabel: "Buka",
      onPress: () => openSheet(relationSheet()),
    },
  ];

  const academicShortcuts: Shortcut[] = [
    {
      id: "academic-jadwal",
      title: "Master Jadwal",
      description: "Referensi absensi dan halaqah untuk guru.",
      icon: CalendarDays,
      tone: "bg-emerald-50 text-emerald-700",
      actionLabel: "Buka",
      onPress: () => openSheet(scheduleSheet()),
    },
    {
      id: "academic-halaqah",
      title: "Halaqah & Kelas",
      description: "Distribusi pengampu, mapel, dan target belajar.",
      icon: BookOpen,
      tone: "bg-sky-50 text-sky-700",
      actionLabel: "Buka",
      onPress: () => openSheet(halaqahSheet()),
    },
    {
      id: "academic-reset",
      title: "Reset Tahunan",
      description: "Reset ringan dengan arsip dan perlindungan kode X.",
      icon: RefreshCcw,
      tone: "bg-rose-50 text-rose-700",
      actionLabel: "Buka",
      onPress: () => openSheet(resetSheet()),
    },
  ];

  const settingsShortcuts: Shortcut[] = [
    {
      id: "settings-point",
      title: "Poin & Warna Izin",
      description: "Atur bobot poin dan warna kategori izin.",
      icon: ShieldAlert,
      tone: "bg-amber-50 text-amber-700",
      actionLabel: "Buka",
      onPress: () => openSheet(pointSheet()),
    },
    {
      id: "settings-access",
      title: "Hak Akses",
      description: "Tentukan menu yang aktif untuk tiap peran.",
      icon: UserCog,
      tone: "bg-slate-100 text-slate-700",
      actionLabel: "Buka",
      onPress: () => openSheet(accessSheet()),
    },
    {
      id: "settings-sync",
      title: "Sinkronisasi",
      description: "Pantau antrean data lokal dan status pengiriman.",
      icon: RefreshCcw,
      tone: "bg-sky-50 text-sky-700",
      actionLabel: "Buka",
      onPress: () => openSheet(syncSheet()),
    },
  ];

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef3f8_0%,#e7eef7_100%)] text-slate-900">
      <div className="mx-auto min-h-screen w-full max-w-md sm:max-w-lg">
        <div className="px-4 pb-28 pt-4 sm:px-5">
          <header className="mb-4 overflow-hidden rounded-[1.9rem] bg-[linear-gradient(145deg,#071322_0%,#123554_48%,#1d4ed8_100%)] px-4 py-4 text-white shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Admin</p>
                <h1 className="mt-1 font-display text-2xl font-semibold">AlbaniApp</h1>
              </div>
              <Badge variant="success">Aktif</Badge>
            </div>

            <div className="mt-4 rounded-[1.4rem] border border-white/10 bg-white/10 px-3 py-3 backdrop-blur">
              <p className="text-sm font-medium text-slate-100">{tabTitle(activeTab)}</p>
              <p className="mt-1 text-sm text-slate-300">{tabDescription(activeTab)}</p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <TopStatPill label="Santri" value={`${santriData.length}`} />
              <TopStatPill label="Staf" value={`${stafData.length}`} />
              <TopStatPill label="Sinkron" value="42" />
            </div>
          </header>

          {activeTab === "home" ? (
            <div className="space-y-4">
              <section className="grid gap-3">
                {overviewCards.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveOverview(item.id)}
                    className="rounded-[1.5rem] bg-white p-4 text-left shadow-card transition-transform hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{item.title}</p>
                        <p className="mt-2 text-4xl font-semibold text-slate-950">{item.total}</p>
                      </div>
                      <div className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", item.tone)}>
                        <item.icon className="h-5 w-5" />
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-500">{item.hint}</p>
                  </button>
                ))}
              </section>

              <SectionCard title="Monitoring Harian" description="Yang paling penting dilihat pagi ini.">
                <div className="grid gap-3">
                  {monitoringStats.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => openSheet(monitoringSheet(item.label, item.value, item.note))}
                      className={cn("rounded-[1.3rem] px-4 py-3 text-left transition-transform hover:-translate-y-0.5", item.tone)}
                    >
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.14em]">{item.label}</p>
                          <p className="mt-2 text-3xl font-semibold">{item.value}</p>
                        </div>
                        <div className="text-right">
                          <p className="max-w-[10rem] text-xs leading-5 opacity-90">{item.note}</p>
                          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold">
                            Detail
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Akses Cepat" description="Pindah cepat ke area kerja utama.">
                <div className="grid grid-cols-2 gap-3">
                  {homeShortcuts.map((item) => (
                    <ShortcutCard key={item.id} item={item} compact />
                  ))}
                </div>
              </SectionCard>
            </div>
          ) : null}

          {activeTab === "master" ? (
            <div className="space-y-4">
              <SectionCard title="Data Master" description="Pusat data utama pesantren.">
                <div className="grid gap-3">
                  {masterShortcuts.map((item) => (
                    <ShortcutCard key={item.id} item={item} />
                  ))}
                </div>
              </SectionCard>
            </div>
          ) : null}

          {activeTab === "academic" ? (
            <div className="space-y-4">
              <SectionCard title="Akademik" description="Atur jadwal, halaqah, dan tahun ajaran.">
                <div className="grid gap-3">
                  {academicShortcuts.map((item) => (
                    <ShortcutCard key={item.id} item={item} />
                  ))}
                </div>
              </SectionCard>
            </div>
          ) : null}

          {activeTab === "info" ? (
            <div className="space-y-4">
              <SectionCard title="Informasi" description="Informasi penting untuk operasional hari ini.">
                <div className="grid gap-3">
                  {infoItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openSheet(infoSheet(item.title, item.summary, item.time))}
                      className="rounded-[1.35rem] border border-slate-200 bg-slate-50/80 px-4 py-4 text-left transition-colors hover:bg-white"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-900">{item.title}</p>
                          <p className="mt-1 text-sm leading-6 text-slate-500">{item.summary}</p>
                        </div>
                        <span className="text-xs font-semibold text-slate-400">{item.time}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </SectionCard>
            </div>
          ) : null}

          {activeTab === "settings" ? (
            <div className="space-y-4">
              <SectionCard title="Pengaturan" description="Aturan aplikasi dan kontrol operasional.">
                <div className="grid gap-3">
                  {settingsShortcuts.map((item) => (
                    <ShortcutCard key={item.id} item={item} />
                  ))}
                </div>
              </SectionCard>
            </div>
          ) : null}
        </div>

        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-3 pb-3">
          <nav className="pointer-events-auto mx-auto w-full max-w-md rounded-[1.75rem] border border-white/70 bg-white/92 p-2 shadow-soft backdrop-blur sm:max-w-lg">
            <div className="grid grid-cols-5 gap-1">
            {navItems.map((item) => (
              <FloatingNavItem
                key={item.id}
                item={item}
                active={activeTab === item.id}
                onClick={() => setActiveTab(item.id)}
              />
            ))}
            </div>
          </nav>
        </div>
      </div>

      {activeSheet ? (
        <Overlay onClose={closeSheet}>
          <SheetModal
            sheet={activeSheet}
            onClose={closeSheet}
            onAction={(action) => {
              if (action.nextTab) {
                setActiveTab(action.nextTab);
              }
              if (action.close || action.nextTab) {
                closeSheet();
              }
            }}
          />
        </Overlay>
      ) : null}

      {overviewDetail ? (
        <Overlay onClose={() => setActiveOverview(null)}>
          <OverviewModal item={overviewDetail} onClose={() => setActiveOverview(null)} />
        </Overlay>
      ) : null}
    </main>
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card className="border-slate-200/80 bg-white shadow-card">
      <CardHeader className="pb-3">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function ShortcutCard({
  item,
  compact,
}: {
  item: Shortcut;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={item.onPress}
      className="rounded-[1.4rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm", item.tone)}>
          <item.icon className="h-5 w-5" />
        </div>
        {item.value ? <span className="text-lg font-semibold text-slate-900">{item.value}</span> : null}
      </div>
      <div className="mt-4">
        <p className="font-semibold text-slate-900">{item.title}</p>
        <p className={cn("mt-1 text-sm leading-6 text-slate-500", compact ? "line-clamp-2" : "")}>{item.description}</p>
      </div>
      <div className="mt-3 flex items-center gap-1 text-sm font-semibold text-primary">
        {item.actionLabel}
        <ChevronRight className="h-4 w-4" />
      </div>
    </button>
  );
}

function TopStatPill({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.15rem] border border-white/10 bg-white/10 px-3 py-3 backdrop-blur">
      <p className="text-[11px] uppercase tracking-[0.12em] text-slate-300">{label}</p>
      <p className="mt-1 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function FloatingNavItem({
  item,
  active,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 rounded-[1.1rem] px-1 py-2 text-[11px] font-semibold transition-all",
        active ? "bg-slate-950 text-white shadow-sm" : "text-slate-500",
      )}
    >
      <item.icon className="h-4 w-4" />
      {item.label}
    </button>
  );
}

function Overlay({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/45 p-3 sm:items-center">
      <button type="button" className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Tutup overlay" />
      <div className="relative z-10 w-full max-w-md sm:max-w-lg">{children}</div>
    </div>
  );
}

function SheetModal({
  sheet,
  onClose,
  onAction,
}: {
  sheet: SheetData;
  onClose: () => void;
  onAction: (action: SheetAction) => void;
}) {
  return (
    <div className="rounded-[2rem] bg-white shadow-2xl">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-4">
        <div className="flex items-start gap-3">
          <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", sheet.tone)}>
            <sheet.icon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-950">{sheet.title}</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">{sheet.subtitle}</p>
          </div>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <div className="space-y-4 px-4 py-4">
        {sheet.sections.map((section) => (
          <div key={section.title} className="rounded-[1.35rem] border border-slate-200 bg-slate-50/80 p-4">
            <p className="font-semibold text-slate-900">{section.title}</p>
            <div className="mt-3 space-y-2">
              {section.items.map((entry) => (
                <div key={entry} className="rounded-[1rem] bg-white px-3 py-2 text-sm text-slate-600">
                  {entry}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-2 border-t border-slate-200 px-4 py-4 sm:grid-cols-2">
        {sheet.actions.map((action) => (
          <Button
            key={action.label}
            variant={action.nextTab ? "default" : "outline"}
            className="w-full justify-between"
            onClick={() => onAction(action)}
          >
            {action.label}
            <ChevronRight className="h-4 w-4" />
          </Button>
        ))}
      </div>
    </div>
  );
}

function OverviewModal({
  item,
  onClose,
}: {
  item: OverviewSheetData;
  onClose: () => void;
}) {
  return (
    <div className="rounded-[2rem] bg-white shadow-2xl">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-4">
        <div className="flex items-start gap-3">
          <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", item.tone)}>
            <item.icon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-950">{item.title}</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">{item.subtitle}</p>
          </div>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <div className="space-y-4 px-4 py-4">
        <div className={cn("rounded-[1.35rem] p-4", item.tone)}>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">{item.title}</p>
          <p className="mt-2 text-4xl font-semibold text-slate-950">{item.total}</p>
        </div>

        {item.sections.map((section) => (
          <div key={section.title} className="rounded-[1.35rem] border border-slate-200 bg-slate-50/80 p-4">
            <p className="font-semibold text-slate-900">{section.title}</p>
            <div className="mt-3 space-y-2">
              {section.items.map((entry) => (
                <div key={entry} className="rounded-[1rem] bg-white px-3 py-2 text-sm text-slate-600">
                  {entry}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Tutup"
      className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50"
    >
      <X className="h-4 w-4" />
    </button>
  );
}

type OverviewSheetData = {
  title: string;
  subtitle: string;
  total: string;
  icon: LucideIcon;
  tone: string;
  sections: { title: string; items: string[] }[];
};

function getOverviewSheet(id: OverviewDetailId | null): OverviewSheetData | null {
  if (id === "santri") {
    // Dynamic santri grouping
    const aktif = santriData.filter((s) => s.status === "Aktif");
    
    // Klasifikasi Per Jenjang / Gender (Ikhwan/Akhwat)
    const ikhwan = aktif.filter((s) => s.jenisKelamin === "L").length;
    const akhwat = aktif.filter((s) => s.jenisKelamin === "P").length;
    
    // Per Kelas
    const perKelasMap: Record<string, number> = {};
    aktif.forEach((s) => { perKelasMap[s.kelas] = (perKelasMap[s.kelas] || 0) + 1; });
    const perKelasItems = Object.entries(perKelasMap).map(([k, v]) => `Kelas ${k}: ${v}`);
    
    // Per Asrama
    const perAsramaMap: Record<string, number> = {};
    aktif.forEach((s) => { perAsramaMap[s.asrama] = (perAsramaMap[s.asrama] || 0) + 1; });
    const perAsramaItems = Object.entries(perAsramaMap).map(([k, v]) => `${k}: ${v}`);

    // Per Halaqah
    const perHalaqahMap: Record<string, number> = {};
    aktif.forEach((s) => { perHalaqahMap[s.halaqah] = (perHalaqahMap[s.halaqah] || 0) + 1; });
    const perHalaqahItems = Object.entries(perHalaqahMap).map(([k, v]) => `${k.replace('Halaqah ', '')}: ${v}`);

    // Asal Daerah (Tempat Lahir used as proxy for Daerah)
    const perKotaMap: Record<string, number> = {};
    aktif.forEach((s) => { perKotaMap[s.tempatLahir] = (perKotaMap[s.tempatLahir] || 0) + 1; });
    const perKotaItems = Object.entries(perKotaMap).map(([k, v]) => `${k}: ${v}`);

    return {
      title: "Total Santri",
      subtitle: "Rincian distribusi santri saat ini.",
      total: `${santriData.length}`,
      icon: GraduationCap,
      tone: "bg-sky-50 text-sky-700",
      sections: [
        { title: "Berdasarkan Gender", items: [`Ikhwan: ${ikhwan}`, `Akhwat: ${akhwat}`] },
        { title: "Per Kelas", items: perKelasItems.length ? perKelasItems : ["Belum ada data"] },
        { title: "Per Asrama", items: perAsramaItems.length ? perAsramaItems : ["Belum ada data"] },
        { title: "Per Halaqah", items: perHalaqahItems.length ? perHalaqahItems : ["Belum ada data"] },
        { title: "Asal Daerah", items: perKotaItems.length ? perKotaItems : ["Belum ada data"] },
      ],
    };
  }

  if (id === "staf") {
    const aktif = stafData.filter((s) => s.status === "Aktif");

    // Per Kategori
    const perKategoriMap: Record<string, number> = {};
    aktif.forEach((s) => { perKategoriMap[s.kategori] = (perKategoriMap[s.kategori] || 0) + 1; });
    const perKategoriItems = Object.entries(perKategoriMap).map(([k, v]) => `${k}: ${v}`);

    return {
      title: "Total Staf",
      subtitle: "Rincian struktur organisasi dan kategori staf.",
      total: `${stafData.length}`,
      icon: Users,
      tone: "bg-amber-50 text-amber-700",
      sections: [
        {
          title: "Kategori Staf",
          items: perKategoriItems.length ? perKategoriItems : ["Belum ada data"],
        },
      ],
    };
  }

  return null;
}

function tabTitle(tab: TabId) {
  switch (tab) {
    case "home":
      return "Ringkasan pagi";
    case "master":
      return "Kelola data utama";
    case "academic":
      return "Kontrol akademik";
    case "info":
      return "Informasi penting";
    case "settings":
      return "Aturan aplikasi";
  }
}

function tabDescription(tab: TabId) {
  switch (tab) {
    case "home":
      return "Pantau total utama dan kondisi harian.";
    case "master":
      return "Santri, staf, akun, dan relasi.";
    case "academic":
      return "Jadwal, halaqah, dan tahun ajaran.";
    case "info":
      return "Pengumuman dan rekap operasional.";
    case "settings":
      return "Poin, izin, sinkronisasi, dan akses.";
  }
}

function accountSheet(): SheetData {
  return {
    title: "Akun & ID",
    subtitle: "Manajemen akun dan identitas akses pengguna.",
    icon: UserCog,
    tone: "bg-violet-50 text-violet-700",
    sections: [
      { title: "Ringkasan", items: ["Akun aktif: 1.462", "Perlu aktivasi: 23", "Reset ID tertunda: 8"] },
      { title: "Aksi cepat", items: ["Buat akun baru", "Reset ID pengguna", "Ekspor daftar akun"] },
    ],
    actions: [{ label: "Ke Pengaturan", nextTab: "settings" }, { label: "Tutup", close: true }],
  };
}

function relationSheet(): SheetData {
  return {
    title: "Relasi Kelas & Asrama",
    subtitle: "Penempatan santri ke kelompok utama.",
    icon: FileSpreadsheet,
    tone: "bg-emerald-50 text-emerald-700",
    sections: [
      { title: "Status penempatan", items: ["Sudah terhubung ke kelas: 1.246", "Belum terhubung: 38", "Perlu validasi: 11"] },
      { title: "Fokus hari ini", items: ["Asrama Umar penuh 92%", "Kelas 2B butuh penyesuaian", "Halaqah 7 perlu tambahan pengampu"] },
    ],
    actions: [{ label: "Ke Data Master", nextTab: "master" }, { label: "Tutup", close: true }],
  };
}

function scheduleSheet(): SheetData {
  return {
    title: "Master Jadwal",
    subtitle: "Referensi akademik untuk absensi dan halaqah guru.",
    icon: CalendarDays,
    tone: "bg-emerald-50 text-emerald-700",
    sections: [
      { title: "Status jadwal", items: ["Jadwal aktif: Semester Ganjil 2026/2027", "Kelas terjadwal: 28", "Guru terhubung: 96"] },
      { title: "Area kerja", items: ["Pelajaran formal", "Halaqah harian", "Jam ke dan mapel", "Pengampu per kelas"] },
    ],
    actions: [{ label: "Ke Akademik", nextTab: "academic" }, { label: "Tutup", close: true }],
  };
}

function halaqahSheet(): SheetData {
  return {
    title: "Halaqah & Kelas",
    subtitle: "Distribusi kelompok belajar dan pengampu.",
    icon: BookOpen,
    tone: "bg-sky-50 text-sky-700",
    sections: [
      { title: "Ringkasan", items: ["Kelompok halaqah: 21", "Wali kelas aktif: 18", "Mapel inti pagi ini: 7"] },
      { title: "Catatan", items: ["Grup Mutun 3 penuh", "Tajwid putra stabil", "Halaqah sore perlu rotasi ruang"] },
    ],
    actions: [{ label: "Ke Informasi", nextTab: "info" }, { label: "Tutup", close: true }],
  };
}

function resetSheet(): SheetData {
  return {
    title: "Reset Tahunan",
    subtitle: "Reset ringan dengan arsip dan perlindungan poin abadi.",
    icon: RefreshCcw,
    tone: "bg-rose-50 text-rose-700",
    sections: [
      { title: "Aturan", items: ["Prestasi dan pelanggaran ringan di-reset", "Riwayat lama dipindah ke arsip", "Kode X tetap dipertahankan"] },
      { title: "Sebelum eksekusi", items: ["Cek tahun ajaran aktif", "Audit data kode X", "Pastikan backup selesai"] },
    ],
    actions: [{ label: "Ke Akademik", nextTab: "academic" }, { label: "Tutup", close: true }],
  };
}

function pointSheet(): SheetData {
  return {
    title: "Poin & Warna Izin",
    subtitle: "Aturan poin, threshold kritikal, dan identitas warna.",
    icon: ShieldAlert,
    tone: "bg-amber-50 text-amber-700",
    sections: [
      { title: "Threshold penting", items: ["Pelanggaran berat: <= -50", "Kode X: abadi", "Offset hanya untuk poin ringan"] },
      { title: "Warna izin", items: ["Sakit: merah", "Keluar: kuning", "Menginap: biru", "Paket: hijau"] },
    ],
    actions: [{ label: "Ke Pengaturan", nextTab: "settings" }, { label: "Tutup", close: true }],
  };
}

function accessSheet(): SheetData {
  return {
    title: "Hak Akses",
    subtitle: "Kontrol menu dan hak input per peran.",
    icon: UserCog,
    tone: "bg-slate-100 text-slate-700",
    sections: [
      { title: "Peran", items: ["Admin: akses penuh", "Guru: input sesuai izin", "Wali: akses baca dashboard"] },
      { title: "Kontrol cepat", items: ["Aktifkan menu input guru", "Batasi akses informasi", "Audit perubahan peran"] },
    ],
    actions: [{ label: "Ke Data Master", nextTab: "master" }, { label: "Tutup", close: true }],
  };
}

function syncSheet(): SheetData {
  return {
    title: "Sinkronisasi",
    subtitle: "Pantau keamanan data lokal dan pengiriman latar belakang.",
    icon: RefreshCcw,
    tone: "bg-sky-50 text-sky-700",
    sections: [
      { title: "Status", items: ["Antrean lokal: 42", "Konflik baru: 0", "Proses sukses pagi ini: 84%"] },
      { title: "Tindakan", items: ["Review antrean gagal", "Cek perangkat guru offline", "Validasi data terakhir masuk"] },
    ],
    actions: [{ label: "Ke Beranda", nextTab: "home" }, { label: "Tutup", close: true }],
  };
}

function monitoringSheet(label: string, value: string, note: string): SheetData {
  return {
    title: label,
    subtitle: `${value} tercatat pada monitoring operasional pagi ini.`,
    icon: Bell,
    tone: "bg-sky-50 text-sky-700",
    sections: [
      { title: "Status saat ini", items: [`Nilai utama: ${value}`, note] },
      { title: "Arah tindak lanjut", items: ["Tinjau detail di tab Informasi", "Koordinasikan dengan wali kelas atau musyrif terkait"] },
    ],
    actions: [{ label: "Ke Informasi", nextTab: "info" }, { label: "Tutup", close: true }],
  };
}

function infoSheet(title: string, summary: string, time: string): SheetData {
  return {
    title,
    subtitle: summary,
    icon: Bell,
    tone: "bg-sky-50 text-sky-700",
    sections: [
      { title: "Waktu", items: [time] },
      { title: "Ringkasan", items: [summary, "Gunakan informasi ini sebagai dasar tindakan operasional pagi ini."] },
    ],
    actions: [{ label: "Ke Beranda", nextTab: "home" }, { label: "Tutup", close: true }],
  };
}
