"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Users,
  AlertTriangle,
  CheckCircle2,
  Activity,
  BookOpen,
  ShieldAlert,
  Megaphone,
  Settings,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  X,
  MapPin,
  Home,
  Layers,
  UserCheck,
  Wrench,
  Briefcase,
  GripVertical,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { useAuth } from "@/lib/auth-context";
import {
  dashboardStats,
  aktivitasTerbaru,
  riwayatPoinData,
  perizinanData,
  academicEventsData,
  academicEventTypesData,
  stafData,
} from "@/lib/mock-data";
import { useData } from "@/lib/data-context";

// ====== Helpers ======

function formatNumber(n: number): string {
  return n.toLocaleString("id-ID");
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 10) return "Selamat Pagi";
  if (hour < 15) return "Selamat Siang";
  if (hour < 18) return "Selamat Sore";
  return "Selamat Malam";
}

function getTodayString(): string {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// ====== Santri Classification Data ======

function useSantriClassifications(santriData: any[]) {
  const aktif = santriData.filter((s) => s.status === "Aktif");
  // Gender
  const ikhwan = aktif.filter((s) => s.jenisKelamin === "L").length;
  const akhwat = aktif.filter((s) => s.jenisKelamin === "P").length;
  // Per kelas
  const perKelas: Record<string, number> = {};
  aktif.forEach((s) => { perKelas[s.kelas] = (perKelas[s.kelas] || 0) + 1; });
  // Per asrama
  const perAsrama: Record<string, number> = {};
  aktif.forEach((s) => { perAsrama[s.asrama] = (perAsrama[s.asrama] || 0) + 1; });
  // Per halaqah
  const perHalaqah: Record<string, number> = {};
  aktif.forEach((s) => { perHalaqah[s.halaqah] = (perHalaqah[s.halaqah] || 0) + 1; });
  // Per kota asal
  const perKota: Record<string, number> = {};
  aktif.forEach((s) => { perKota[s.tempatLahir] = (perKota[s.tempatLahir] || 0) + 1; });

  return { ikhwan, akhwat, perKelas, perAsrama, perHalaqah, perKota };
}

function useStafClassifications(stafData: any[]) {
  const aktif = stafData.filter((s) => s.status === "Aktif");
  const pengajar = aktif.filter((s) => s.kategori.includes("Pengajar"));
  const administrasi = aktif.filter((s) => s.kategori.includes("Administrasi"));
  const keasramaan = aktif.filter((s) => s.kategori.includes("Keasramaan"));
  const operasional = aktif.filter((s) => s.kategori.includes("Operasional"));
  return { pengajar, administrasi, keasramaan, operasional };
}

// ====== Page ======

export default function AdminDashboard() {
  const { user } = useAuth();
  const { santriList: santriData, stafList: stafData } = useData();
  
  // Create a tracking state for updates from mock data since it doesn't 
  // trigger react renders automatically on route change if layout doesn't unmount
  const [dataVersion, setDataVersion] = useState(0);

  // When focusing the dashboard, check array lengths to trigger a re-render
  // This helps when returning from Staf/Santri pages
  useEffect(() => {
    const handleFocus = () => setDataVersion(Date.now());
    window.addEventListener("focus", handleFocus);
    
    // Also trigger once on mount to get latest mock-data changes
    setDataVersion(Date.now());
    
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  // Use the state so React tracks it
  const stats = useMemo(() => {
    return {
      totalSantri: santriData.length,
      totalStaf: stafData.length,
      stafAktif: stafData.filter(s => s.status === "Aktif").length,
      santriAktif: santriData.filter(s => s.status === "Aktif").length
    };
  }, [santriData, stafData]);

  const santriClass = useSantriClassifications(santriData);
  const stafClass = useStafClassifications(stafData);
  const [expandedCard, setExpandedCard] = useState<"santri" | "staf" | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    const pinned = localStorage.getItem('showAcademicCalendarOnDashboard');
    setShowCalendar(pinned === 'true');
  }, []);

  const toggleCard = (card: "santri" | "staf") => {
    setExpandedCard((prev) => (prev === card ? null : card));
  };

  return (
    <div>
      {/* Header */}
      <PageHeader
        title={`${getGreeting()}, ${user?.nama?.split(" ")[0] ?? "Admin"} 👋`}
        description={getTodayString()}
      />

      {/* Stats Grid — Only Total Santri & Total Staf */}
      <div
        style={{
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(2, 1fr)",
          marginBottom: "1.5rem",
        }}
        className="stagger-children"
      >
        {/* Total Santri Card */}
        <div
          className={`stat-card stat-card--blue ${expandedCard === "santri" ? "stat-card-expanded" : ""}`}
          onClick={() => toggleCard("santri")}
          style={{ cursor: "pointer", position: "relative" }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div className="stat-icon stat-icon--blue">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "0.5rem",
                background: expandedCard === "santri" ? "hsl(215,42%,48%)" : "hsl(220,14%,93%)",
                color: expandedCard === "santri" ? "#fff" : "hsl(220,10%,52%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 200ms ease",
              }}
            >
              {expandedCard === "santri" ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </div>
          </div>
          <p className="stat-value">{formatNumber(stats.totalSantri)}</p>
          <p className="stat-label">Total Santri</p>
          <span
            className="stat-badge"
            style={{ backgroundColor: "#d1fae5", color: "#047857" }}
          >
            {formatNumber(stats.santriAktif)} aktif
          </span>
        </div>

        {/* Total Staf Card */}
        <div
          className={`stat-card stat-card--green ${expandedCard === "staf" ? "stat-card-expanded" : ""}`}
          onClick={() => toggleCard("staf")}
          style={{ cursor: "pointer", position: "relative" }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div className="stat-icon stat-icon--green">
              <Users className="h-5 w-5" />
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "0.5rem",
                background: expandedCard === "staf" ? "hsl(215,42%,48%)" : "hsl(220,14%,93%)",
                color: expandedCard === "staf" ? "#fff" : "hsl(220,10%,52%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 200ms ease",
              }}
            >
              {expandedCard === "staf" ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </div>
          </div>
          <p className="stat-value">{formatNumber(stats.totalStaf)}</p>
          <p className="stat-label">Total Staf</p>
          <span
            className="stat-badge"
            style={{ backgroundColor: "#dbeafe", color: "#1d4ed8" }}
          >
            {formatNumber(stats.stafAktif)} aktif
          </span>
        </div>
      </div>

      {/* ========== SANTRI CLASSIFICATION PANEL ========== */}
      {expandedCard === "santri" && (
        <div
          className="content-card"
          style={{
            marginBottom: "1.5rem",
            animation: "slideInUp 0.3s ease-out",
          }}
        >
          <div className="content-card-header">
            <div>
              <p className="content-card-title">Klasifikasi Santri</p>
              <p className="content-card-subtitle">Distribusi santri aktif berdasarkan kategori</p>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setExpandedCard(null); }}
              style={{
                width: 32, height: 32, borderRadius: "0.5rem",
                background: "hsl(220,14%,93%)", border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "hsl(220,10%,42%)",
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="content-card-body" style={{ padding: "1.25rem 1.5rem" }}>
            {/* Gender */}
            <ClassificationSection
              title="Ikhwan / Akhwat"
              icon={Users}
              items={[
                { label: "Ikhwan (Putra)", value: santriClass.ikhwan, color: "#3b82f6" },
                { label: "Akhwat (Putri)", value: santriClass.akhwat, color: "#ec4899" },
              ]}
            />

            {/* Per Kelas */}
            <ClassificationSection
              title="Per Kelas"
              icon={Layers}
              items={Object.entries(santriClass.perKelas)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([k, v]) => ({ label: `Kelas ${k}`, value: v, color: "#6366f1" }))}
            />

            {/* Per Asrama */}
            <ClassificationSection
              title="Per Asrama"
              icon={Home}
              items={Object.entries(santriClass.perAsrama)
                .sort(([, a], [, b]) => b - a)
                .map(([k, v]) => ({ label: k, value: v, color: "#10b981" }))}
            />

            {/* Per Halaqah */}
            <ClassificationSection
              title="Per Halaqah"
              icon={BookOpen}
              items={Object.entries(santriClass.perHalaqah)
                .sort(([, a], [, b]) => b - a)
                .map(([k, v]) => ({ label: k, value: v, color: "#f59e0b" }))}
            />

            {/* Per Kota Asal */}
            <ClassificationSection
              title="Per Kota Asal"
              icon={MapPin}
              items={Object.entries(santriClass.perKota)
                .sort(([, a], [, b]) => b - a)
                .map(([k, v]) => ({ label: k, value: v, color: "#8b5cf6" }))}
            />
          </div>
        </div>
      )}

      {/* ========== STAF CLASSIFICATION PANEL ========== */}
      {expandedCard === "staf" && (
        <div
          className="content-card"
          style={{
            marginBottom: "1.5rem",
            animation: "slideInUp 0.3s ease-out",
          }}
        >
          <div className="content-card-header">
            <div>
              <p className="content-card-title">Klasifikasi Staf</p>
              <p className="content-card-subtitle">Distribusi staf berdasarkan kategori dan struktur</p>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setExpandedCard(null); }}
              style={{
                width: 32, height: 32, borderRadius: "0.5rem",
                background: "hsl(220,14%,93%)", border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "hsl(220,10%,42%)",
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="content-card-body" style={{ padding: "1.25rem 1.5rem" }}>
            {/* Category Cards */}
            <div
              style={{
                display: "grid",
                gap: "0.75rem",
                gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                marginBottom: "1.5rem",
              }}
            >
              <StafCategoryCard
                icon={BookOpen}
                label="Pengajar"
                count={stafClass.pengajar.length}
                bg="#dbeafe"
                color="#2563eb"
              />
              <StafCategoryCard
                icon={Briefcase}
                label="Administrasi"
                count={stafClass.administrasi.length}
                bg="#fef3c7"
                color="#d97706"
              />
              <StafCategoryCard
                icon={Home}
                label="Keasramaan"
                count={stafClass.keasramaan.length}
                bg="#d1fae5"
                color="#059669"
              />
              <StafCategoryCard
                icon={Wrench}
                label="Operasional"
                count={stafClass.operasional.length}
                bg="#f1f5f9"
                color="#475569"
              />
            </div>

            {/* Org Structure Placeholder */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.875rem" }}>
                <UserCheck className="h-4 w-4" style={{ color: "hsl(220,10%,48%)" }} />
                <h4 style={{ fontSize: "0.875rem", fontWeight: 700, color: "hsl(220,25%,18%)" }}>
                  Struktur Organisasi
                </h4>
              </div>
              <OrgChart stafList={stafData} />
            </div>
          </div>
        </div>
      )}

      {/* ========== ACADEMIC CALENDAR PINNED ========== */}
      {showCalendar && (
        <div style={{ marginBottom: "1.5rem" }}>
          <DashboardCalendar />
        </div>
      )}

      {/* Two-column layout for activity + quick actions */}
      <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "1fr", marginBottom: "1.5rem" }}>
        {/* Recent Activity */}
        <div className="content-card">
          <div className="content-card-header">
            <div>
              <p className="content-card-title">Aktivitas Terbaru</p>
              <p className="content-card-subtitle">Kegiatan yang baru dicatat oleh guru</p>
            </div>
            <Activity className="h-4 w-4" style={{ color: "hsl(220,10%,52%)" }} />
          </div>
          <div className="content-card-body">
            <div className="activity-list">
              {aktivitasTerbaru.slice(0, 6).map((item) => (
                <div key={item.id} className="activity-item">
                  <div className={`activity-dot activity-dot--${item.tipe}`} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p className="activity-text">{item.aksi}</p>
                    <p className="activity-meta">
                      {item.pelaku} • {item.waktu}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Points & Permits */}
      <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "1fr" }}>
        {/* Latest Poin */}
        <div className="content-card">
          <div className="content-card-header">
            <div>
              <p className="content-card-title">Poin Terbaru</p>
              <p className="content-card-subtitle">5 catatan poin terakhir</p>
            </div>
            <Link
              href="/dashboard/kedisiplinan"
              style={{
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "hsl(215,42%,48%)",
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                gap: "0.25rem",
              }}
            >
              Lihat Semua <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="content-card-body content-card-body--flush">
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Santri</th>
                    <th>Tindakan</th>
                    <th>Poin</th>
                    <th>Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {riwayatPoinData.slice(0, 5).map((p) => {
                    const santri = santriData.find(s => s.id === p.santriId);
                    return (
                    <tr key={p.id}>
                      <td>
                        <span style={{ fontWeight: 600 }}>{santri?.nama || p.santriId}</span>
                        <br />
                        <span style={{ fontSize: "0.75rem", color: "hsl(220,10%,52%)" }}>
                          Kelas {santri?.kelas || "-"}
                        </span>
                      </td>
                      <td>{p.tindakan}</td>
                      <td>
                        {p.isCritical ? (
                          <span className="status-badge status-badge--critical">
                            <AlertTriangle className="h-3 w-3" />
                            {p.poin}
                          </span>
                        ) : (
                          <span
                            className={`status-badge ${
                              p.jenis === "Penghargaan"
                                ? "status-badge--penghargaan"
                                : "status-badge--pelanggaran"
                            }`}
                          >
                            {p.poin > 0 ? `+${p.poin}` : p.poin}
                          </span>
                        )}
                      </td>
                      <td style={{ fontSize: "0.8125rem", color: "hsl(220,10%,50%)" }}>
                        {new Date(p.tanggal).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Active Permits */}
        <div className="content-card">
          <div className="content-card-header">
            <div>
              <p className="content-card-title">Perizinan Aktif</p>
              <p className="content-card-subtitle">Santri yang sedang dalam masa izin</p>
            </div>
            <Link
              href="/dashboard/kedisiplinan"
              style={{
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "hsl(215,42%,48%)",
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                gap: "0.25rem",
              }}
            >
              Lihat Semua <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="content-card-body content-card-body--flush">
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Santri</th>
                    <th>Kategori</th>
                    <th>Periode</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {perizinanData.slice(0, 5).map((p) => {
                    const santri = santriData.find(s => s.id === p.santriId);
                    return (
                    <tr key={p.id}>
                      <td>
                        <span style={{ fontWeight: 600 }}>{santri?.nama || p.santriId}</span>
                        <br />
                        <span style={{ fontSize: "0.75rem", color: "hsl(220,10%,52%)" }}>
                          Kelas {santri?.kelas || "-"}
                        </span>
                      </td>
                      <td>
                        <span
                          className="izin-badge"
                          style={{
                            backgroundColor: `${p.kodeWarna}18`,
                            color: p.kodeWarna,
                          }}
                        >
                          <span
                            className="color-dot"
                            style={{ backgroundColor: p.kodeWarna }}
                          />
                          {p.kategori}
                        </span>
                      </td>
                      <td style={{ fontSize: "0.8125rem", color: "hsl(220,10%,50%)" }}>
                        {new Date(p.mulai).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                        {" — "}
                        {new Date(p.selesai).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </td>
                      <td>
                        <span
                          className={`status-badge ${
                            p.status === "Aktif"
                              ? "status-badge--aktif"
                              : "status-badge--tidak-aktif"
                          }`}
                        >
                          {p.status === "Aktif" ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : null}
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ====== Sub-Components ======

function SectionTitle({ title }: { title: string }) {
  return (
    <h2
      style={{
        fontSize: "1.05rem",
        fontWeight: 700,
        color: "hsl(220,25%,18%)",
        marginBottom: "0.875rem",
        letterSpacing: "-0.01em",
      }}
    >
      {title}
    </h2>
  );
}

function QuickActionCard({
  href,
  icon: Icon,
  label,
  iconBg,
  iconColor,
}: {
  href: string;
  icon: typeof GraduationCap;
  label: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <Link href={href} className="quick-action-card">
      <div className="quick-action-icon" style={{ background: iconBg, color: iconColor }}>
        <Icon className="h-5 w-5" />
      </div>
      <span className="quick-action-label">{label}</span>
    </Link>
  );
}

// ====== Classification Components ======

function ClassificationSection({
  title,
  icon: Icon,
  items,
}: {
  title: string;
  icon: typeof Users;
  items: { label: string; value: number; color: string }[];
}) {
  const total = items.reduce((sum, i) => sum + i.value, 0);

  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
        <Icon className="h-4 w-4" style={{ color: "hsl(220,10%,48%)" }} />
        <h4 style={{ fontSize: "0.875rem", fontWeight: 700, color: "hsl(220,25%,18%)" }}>
          {title}
        </h4>
      </div>
      <div
        style={{
          display: "grid",
          gap: "0.5rem",
          gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
        }}
      >
        {items.map((item) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0.625rem 0.875rem",
              borderRadius: "0.75rem",
              background: `${item.color}0A`,
              border: `1px solid ${item.color}20`,
              transition: "all 200ms ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = `${item.color}50`;
              (e.currentTarget as HTMLDivElement).style.boxShadow = `0 4px 12px -4px ${item.color}25`;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = `${item.color}20`;
              (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
            }}
          >
            <span style={{ fontSize: "0.8125rem", fontWeight: 500, color: "hsl(220,18%,28%)" }}>
              {item.label}
            </span>
            <span
              style={{
                fontSize: "0.875rem",
                fontWeight: 700,
                color: item.color,
                minWidth: 28,
                textAlign: "right",
              }}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StafCategoryCard({
  icon: Icon,
  label,
  count,
  bg,
  color,
}: {
  icon: typeof BookOpen;
  label: string;
  count: number;
  bg: string;
  color: string;
}) {
  return (
    <div
      style={{
        padding: "1.25rem",
        borderRadius: "1rem",
        background: bg,
        textAlign: "center",
        transition: "all 250ms ease",
        cursor: "default",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 8px 20px -8px ${color}40`;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: "0.75rem",
          background: `${color}20`,
          color: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 0.625rem",
        }}
      >
        <Icon className="h-5 w-5" />
      </div>
      <p style={{ fontWeight: 800, fontSize: "1.5rem", color: color, lineHeight: 1 }}>
        {count}
      </p>
      <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: color, marginTop: "0.35rem", opacity: 0.8 }}>
        {label}
      </p>
    </div>
  );
}

function DashboardCalendar() {
  const [viewMode, setViewMode] = useState<"timeline" | "calendar">("timeline");
  const [year, setYear] = useState(new Date().getFullYear());

  const getDayString = (dateStr: string) => {
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '' : d.getDate();
  };
  
  const getMonthString = (dateStr: string) => {
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
  };

  const getTypeStyle = (typeId: string) => {
    const type = academicEventTypesData.find(t => t.id === typeId) || academicEventTypesData[0];
    if (!type || !type.color) return { backgroundColor: '#f8fafc', color: '#334155', borderColor: '#e2e8f0' };
    return {
      backgroundColor: `${type.color}15`,
      color: type.color,
      borderColor: `${type.color}40`,
    };
  };

  const getTypeName = (typeId: string) => {
    const type = academicEventTypesData.find(t => t.id === typeId) || academicEventTypesData[0];
    return type ? type.label : '';
  };

  const getEventForDay = (dateStr: string) => {
    const t = new Date(dateStr).getTime();
    const activeEvents = academicEventsData.filter(ev => {
      const start = new Date(ev.date).getTime();
      const end = ev.endDate ? new Date(ev.endDate).getTime() : start;
      return t >= start && t <= end;
    });

    if (activeEvents.length === 0) return null;
    return activeEvents[0];
  };

  const changeYear = (delta: number) => setYear(y => y + delta);

  return (
    <div className="content-card" style={{ marginBottom: "1.5rem", animation: "slideInUp 0.3s ease-out" }}>
      <div className="content-card-header flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="content-card-title">Kalender Akademik</p>
          <p className="content-card-subtitle">Agenda terdekat di semester ini</p>
        </div>
        <div className="flex items-center gap-3 self-start md:self-auto">
          {/* Toggle View */}
          <div className="flex bg-slate-100 p-1 rounded-md border border-slate-200">
            <button
              onClick={() => setViewMode("timeline")}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${
                viewMode === "timeline" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Timeline
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${
                viewMode === "calendar" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Kalender
            </button>
          </div>
          
          <Link
            href="/dashboard/akademik/kalender"
            style={{
              fontSize: "0.8125rem",
              fontWeight: 600,
              color: "hsl(215,42%,48%)",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "0.25rem",
            }}
          >
            Manage <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
      <div className="content-card-body p-6">
        {viewMode === "timeline" ? (
          <div className="relative border-l-2 border-slate-100 ml-4 lg:ml-6 pl-6 lg:pl-10 pb-4 space-y-6">
            {academicEventsData.slice(0, 3).map((ev) => (
              <div key={ev.id} className="relative group">
                <span className="absolute -left-[31px] lg:-left-[47px] top-1.5 w-4 h-4 rounded-full border-4 border-white bg-blue-500 shadow-sm ring-1 ring-slate-200"></span>
                
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  <div className="shrink-0 md:w-32 flex flex-row md:flex-col items-center md:items-start gap-2 md:gap-0 mt-0.5">
                    <span className="text-xl font-bold text-slate-700 leading-none">{getDayString(ev.date)}</span>
                    {ev.endDate ? (
                      <span className="text-xs font-medium text-slate-500">
                        s.d. {getDayString(ev.endDate)} {getMonthString(ev.endDate)}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{getMonthString(ev.date)}</span>
                    )}
                  </div>

                  <div className="flex-1 bg-slate-50/50 border border-slate-200 rounded-lg p-3 shadow-sm">
                    <div className="flex items-start gap-4 mb-1">
                      <h3 className="font-bold text-slate-800 text-sm">{ev.title}</h3>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border" style={getTypeStyle(ev.type)}>
                        {getTypeName(ev.type)}
                      </span>
                    </div>
                    {ev.description && (
                      <p className="text-xs text-slate-600 truncate">{ev.description}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-4 bg-slate-50 p-2 rounded-lg border border-slate-200">
              <button onClick={() => changeYear(-1)} className="p-1 hover:bg-white rounded border border-transparent hover:border-slate-200 transition-colors">
                <ChevronLeft className="h-4 w-4 text-slate-600" />
              </button>
              <h3 className="font-bold text-slate-800 text-sm">Tahun {year}</h3>
              <button onClick={() => changeYear(1)} className="p-1 hover:bg-white rounded border border-transparent hover:border-slate-200 transition-colors">
                <ChevronRight className="h-4 w-4 text-slate-600" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto max-h-[400px] pr-2">
              {Array.from({ length: 12 }).map((_, monthIndex) => {
                const monthName = new Date(year, monthIndex, 1).toLocaleDateString('id-ID', { month: 'long' });
                const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
                const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();

                return (
                  <div key={monthIndex} className="border border-slate-200 rounded-lg p-3 bg-white shadow-sm">
                    <h4 className="text-center font-bold text-slate-700 text-xs mb-2">{monthName}</h4>
                    <div className="grid grid-cols-7 gap-x-0 text-center mb-1">
                      {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day, i) => (
                        <div key={i} className="text-[9px] font-semibold text-slate-400">{day}</div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-x-0 gap-y-1">
                      {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                        <div key={`empty-${i}`} className="h-6 w-full"></div>
                      ))}
                      {Array.from({ length: daysInMonth }).map((_, i) => {
                        const dateNum = i + 1;
                        const dateStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(dateNum).padStart(2, '0')}`;
                        
                        const activeEvent = getEventForDay(dateStr);
                        let styleObj: React.CSSProperties = {};
                        let classes = "h-6 w-full flex items-center justify-center text-[11px] font-bold transition-all ";
                        
                        if (activeEvent) {
                          const startT = new Date(activeEvent.date).getTime();
                          const endT = activeEvent.endDate ? new Date(activeEvent.endDate).getTime() : startT;
                          const currentT = new Date(dateStr).getTime();
                          
                          const isStart = currentT === startT;
                          const isEnd = currentT === endT;
                          const dayOfWeek = new Date(dateStr).getDay();
                          
                          const typeObj = academicEventTypesData.find(x => x.id === activeEvent.type) || academicEventTypesData[0];
                          const color = typeObj ? typeObj.color : '#64748b';
                          
                          styleObj.backgroundColor = `${color}4D`;
                          styleObj.color = '#000000'; 
                          
                          if (isStart && isEnd) {
                            classes += " rounded-full";
                          } else {
                            if (isStart || dayOfWeek === 0) classes += " rounded-l-full";
                            if (isEnd || dayOfWeek === 6) classes += " rounded-r-full";
                          }
                        } else {
                          classes += " rounded-full text-slate-600";
                        }
                        
                        return (
                          <div
                            key={dateNum}
                            className={classes}
                            style={styleObj}
                          >
                            {dateNum}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ====== Org Chart (Drag & Drop) ======

interface OrgNode {
  id: string;
  nama: string;
  jabatan: string;
  level: number;
}

function OrgChart({ stafList }: { stafList: any[] }) {
  const [nodes, setNodes] = useState<OrgNode[]>([]);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const stafTrigger = stafList.map(s => `${s.id}-${s.status}-${s.jabatan}-${s.nama}`).join(',');
  useEffect(() => {
    const activeNodes = stafList
      .filter((s) => s.status === "Aktif")
      .map((staf) => {
        let level = 2; // Default to Staf
        const jab = staf.jabatan.toLowerCase();
        if (jab.includes("mudir")) level = 0;
        else if (jab.includes("koordinator") || jab.includes("koord")) level = 1;

        return {
          id: `org-${staf.id}`,
          nama: staf.nama,
          jabatan: staf.jabatan,
          level,
        };
      });
    setNodes(activeNodes);
  }, [stafTrigger]);

  const handleDragStart = (id: string) => {
    setDraggedId(id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      return;
    }

    setNodes((prev) => {
      const newNodes = [...prev];
      const dragIdx = newNodes.findIndex((n) => n.id === draggedId);
      const dropIdx = newNodes.findIndex((n) => n.id === targetId);
      if (dragIdx === -1 || dropIdx === -1) return prev;

      const [dragged] = newNodes.splice(dragIdx, 1);
      newNodes.splice(dropIdx, 0, dragged);
      return newNodes;
    });
    setDraggedId(null);
  };

  const levelColors: Record<number, { bg: string; border: string; accent: string }> = {
    0: { bg: "linear-gradient(135deg, #eff6ff, #dbeafe)", border: "#93c5fd", accent: "#2563eb" },
    1: { bg: "linear-gradient(135deg, #f0fdf4, #dcfce7)", border: "#86efac", accent: "#059669" },
    2: { bg: "linear-gradient(135deg, #fefce8, #fef9c3)", border: "#fde047", accent: "#ca8a04" },
  };

  const groupedByLevel = [0, 1, 2].map((level) => ({
    level,
    nodes: nodes.filter((n) => n.level === level),
  }));

  const levelLabels: Record<number, string> = {
    0: "Pimpinan",
    1: "Koordinator",
    2: "Staf",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {groupedByLevel.map(({ level, nodes: levelNodes }) => {
        if (levelNodes.length === 0) return null;
        const lc = levelColors[level] ?? levelColors[2];

        return (
          <div key={level}>
            <p
              style={{
                fontSize: "0.6875rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: lc.accent,
                marginBottom: "0.5rem",
              }}
            >
              {levelLabels[level] ?? `Level ${level}`}
            </p>
            <div
              style={{
                display: "grid",
                gap: "0.5rem",
                gridTemplateColumns: level === 0
                  ? "1fr"
                  : "repeat(auto-fill, minmax(200px, 1fr))",
              }}
            >
              {levelNodes.map((node) => (
                <div
                  key={node.id}
                  draggable
                  onDragStart={() => handleDragStart(node.id)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(node.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.625rem",
                    padding: "0.75rem 1rem",
                    borderRadius: "0.75rem",
                    background: lc.bg,
                    border: `1.5px solid ${lc.border}50`,
                    cursor: "grab",
                    transition: "all 200ms ease",
                    opacity: draggedId === node.id ? 0.5 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (draggedId !== node.id) {
                      (e.currentTarget as HTMLDivElement).style.borderColor = lc.border;
                      (e.currentTarget as HTMLDivElement).style.boxShadow = `0 4px 12px -4px ${lc.accent}20`;
                    }
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = `${lc.border}50`;
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                  }}
                >
                  <GripVertical className="h-3.5 w-3.5" style={{ color: lc.accent, opacity: 0.5, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: "0.8125rem", color: "hsl(220,25%,14%)" }}>
                      {node.nama}
                    </p>
                    <p style={{ fontSize: "0.75rem", color: "hsl(220,10%,48%)" }}>
                      {node.jabatan}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <p style={{ fontSize: "0.75rem", color: "hsl(220,10%,56%)", fontStyle: "italic" }}>
        💡 Seret kartu untuk menyusun ulang struktur organisasi
      </p>
    </div>
  );
}
