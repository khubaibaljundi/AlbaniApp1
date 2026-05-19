"use client";

import {
  User,
  Lock,
  LogOut,
  Shield,
  Database,
  RefreshCcw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { dashboardStats } from "@/lib/mock-data";

export default function PengaturanPage() {
  const { user, logout } = useAuth();

  return (
    <div>
      <PageHeader
        title="Pengaturan"
        description="Profil, keamanan, dan konfigurasi aplikasi."
      />

      {/* Profile Card */}
      <div className="content-card" style={{ marginBottom: "1.5rem" }}>
        <div className="content-card-body" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "1.25rem",
                background: "linear-gradient(135deg, hsl(215,42%,48%), hsl(215,42%,38%))",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "1.5rem",
                flexShrink: 0,
              }}
            >
              {user?.nama?.charAt(0) ?? "A"}
            </div>
            <div>
              <h3 style={{ fontWeight: 700, fontSize: "1.15rem", color: "hsl(220,25%,14%)" }}>
                {user?.nama ?? "Admin"}
              </h3>
              <p style={{ fontSize: "0.875rem", color: "hsl(220,10%,48%)", marginTop: "0.15rem" }}>
                {user?.email ?? "admin@albaniapp.id"}
              </p>
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.625rem" }}>
                <span className="status-badge status-badge--aktif">
                  <Shield className="h-3 w-3" />
                  {user?.role === "admin"
                    ? "Administrator"
                    : user?.role === "guru"
                    ? "Guru"
                    : "Wali Santri"}
                </span>
                <span
                  style={{
                    padding: "0.2rem 0.5rem",
                    borderRadius: "0.375rem",
                    fontSize: "0.6875rem",
                    fontWeight: 700,
                    background: "hsl(220,14%,93%)",
                    color: "hsl(220,10%,48%)",
                  }}
                >
                  ID: {user?.id ?? "ADM-001"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Sections */}
      <div style={{ display: "grid", gap: "1rem" }}>
        {/* Security */}
        <SettingsSection title="Keamanan" icon={Lock}>
          <SettingsRow
            icon={Lock}
            label="Ganti PIN / Kata Sandi"
            description="Ubah kata sandi akses Anda"
            action={<Button variant="outline" size="sm">Ganti</Button>}
          />
          <SettingsRow
            icon={User}
            label="Ubah Profil"
            description="Perbarui nama dan email"
            action={<Button variant="outline" size="sm">Ubah</Button>}
          />
        </SettingsSection>

        {/* Sinkronisasi */}
        <SettingsSection title="Sinkronisasi Data" icon={RefreshCcw}>
          <div style={{ padding: "1rem 1.5rem" }}>
            <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
              <div
                style={{
                  padding: "1rem",
                  borderRadius: "0.875rem",
                  background: "hsl(215,30%,96%)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <Database className="h-4 w-4" style={{ color: "hsl(215,42%,48%)" }} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "hsl(220,10%,48%)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Antrean Lokal
                  </span>
                </div>
                <p style={{ fontWeight: 700, fontSize: "1.5rem", color: "hsl(220,25%,14%)" }}>
                  {dashboardStats.antreanSync}
                </p>
                <p style={{ fontSize: "0.75rem", color: "hsl(220,10%,52%)", marginTop: "0.2rem" }}>
                  Data menunggu kirim
                </p>
              </div>

              <div
                style={{
                  padding: "1rem",
                  borderRadius: "0.875rem",
                  background: "#ecfdf5",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <CheckCircle2 className="h-4 w-4" style={{ color: "#059669" }} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#065f46", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Status
                  </span>
                </div>
                <p style={{ fontWeight: 700, fontSize: "1.5rem", color: "#065f46" }}>Terhubung</p>
                <p style={{ fontSize: "0.75rem", color: "#047857", marginTop: "0.2rem" }}>
                  Koneksi stabil
                </p>
              </div>

              <div
                style={{
                  padding: "1rem",
                  borderRadius: "0.875rem",
                  background: "#fef3c7",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <AlertCircle className="h-4 w-4" style={{ color: "#d97706" }} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#92400e", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Konflik
                  </span>
                </div>
                <p style={{ fontWeight: 700, fontSize: "1.5rem", color: "#92400e" }}>0</p>
                <p style={{ fontSize: "0.75rem", color: "#b45309", marginTop: "0.2rem" }}>
                  Tidak ada konflik
                </p>
              </div>
            </div>
          </div>
        </SettingsSection>

        {/* Hak Akses */}
        <SettingsSection title="Hak Akses" icon={Shield}>
          <div style={{ padding: "0.5rem 1.5rem 1rem" }}>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Peran</th>
                    <th>Hak Akses</th>
                    <th>Jumlah Akun</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600 }}>Admin</td>
                    <td style={{ fontSize: "0.8125rem", color: "hsl(220,10%,48%)" }}>
                      Akses penuh ke semua fitur
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>3</span>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>Guru</td>
                    <td style={{ fontSize: "0.8125rem", color: "hsl(220,10%,48%)" }}>
                      Input presensi, halaqah, poin, perizinan
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>58</span>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>Wali Santri</td>
                    <td style={{ fontSize: "0.8125rem", color: "hsl(220,10%,48%)" }}>
                      Lihat dashboard perkembangan anak
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>1.180</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </SettingsSection>

        {/* Logout */}
        <div className="content-card">
          <div className="content-card-body" style={{ padding: "1.25rem 1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "0.75rem",
                    background: "#ffe4e6",
                    color: "#e11d48",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <LogOut className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p style={{ fontWeight: 600, color: "hsl(220,25%,14%)" }}>Keluar dari Akun</p>
                  <p style={{ fontSize: "0.8125rem", color: "hsl(220,10%,48%)" }}>
                    Anda akan kembali ke halaman login
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                style={{ borderColor: "#fecdd3", color: "#be123c" }}
              >
                Keluar
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ====== Sub-Components ======

function SettingsSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof User;
  children: React.ReactNode;
}) {
  return (
    <div className="content-card">
      <div className="content-card-header">
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Icon className="h-4 w-4" style={{ color: "hsl(220,10%,48%)" }} />
          <p className="content-card-title">{title}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function SettingsRow({
  icon: Icon,
  label,
  description,
  action,
}: {
  icon: typeof User;
  label: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
        padding: "1rem 1.5rem",
        borderBottom: "1px solid hsl(220,15%,94%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <Icon className="h-4 w-4" style={{ color: "hsl(220,10%,48%)" }} />
        <div>
          <p style={{ fontWeight: 600, fontSize: "0.9375rem", color: "hsl(220,25%,14%)" }}>
            {label}
          </p>
          <p style={{ fontSize: "0.8125rem", color: "hsl(220,10%,48%)" }}>
            {description}
          </p>
        </div>
      </div>
      {action}
    </div>
  );
}
