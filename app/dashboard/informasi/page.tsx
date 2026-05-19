"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Megaphone,
  FileText,
  Calendar,
  Users,
  Eye,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { informasiData } from "@/lib/mock-data";

const tipeIcon: Record<string, typeof Megaphone> = {
  Pengumuman: Megaphone,
  Artikel: FileText,
  Jadwal: Calendar,
};

const tipeColor: Record<string, { bg: string; color: string }> = {
  Pengumuman: { bg: "#ffe4e6", color: "#be123c" },
  Artikel: { bg: "#dbeafe", color: "#2563eb" },
  Jadwal: { bg: "#d1fae5", color: "#059669" },
};

const audiensIcon: Record<string, string> = {
  Semua: "🌐",
  Guru: "👨‍🏫",
  Wali: "👨‍👦",
};

export default function InformasiPage() {
  const [search, setSearch] = useState("");
  const [filterTipe, setFilterTipe] = useState<string>("semua");

  const filteredData = useMemo(() => {
    return informasiData.filter((item) => {
      const matchSearch =
        item.judul.toLowerCase().includes(search.toLowerCase()) ||
        item.ringkasan.toLowerCase().includes(search.toLowerCase());
      const matchTipe = filterTipe === "semua" || item.tipe === filterTipe;
      return matchSearch && matchTipe;
    });
  }, [search, filterTipe]);

  return (
    <div>
      <PageHeader
        title="Informasi"
        description="Pengumuman, artikel, dan jadwal untuk warga pesantren."
      >
        <Button size="sm">
          <Plus className="h-4 w-4" />
          Buat Informasi
        </Button>
      </PageHeader>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-bar">
          <Search className="search-bar-icon h-4 w-4" />
          <input
            type="text"
            placeholder="Cari judul atau isi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={filterTipe}
          onChange={(e) => setFilterTipe(e.target.value)}
          style={{
            padding: "0.5rem 0.75rem",
            borderRadius: "0.625rem",
            border: "1.5px solid hsl(220,15%,89%)",
            fontSize: "0.8125rem",
            fontWeight: 600,
            color: "hsl(220,25%,22%)",
            background: "#fff",
            cursor: "pointer",
            outline: "none",
          }}
        >
          <option value="semua">Semua Tipe</option>
          <option value="Pengumuman">Pengumuman</option>
          <option value="Artikel">Artikel</option>
          <option value="Jadwal">Jadwal</option>
        </select>
      </div>

      {/* Info Cards */}
      <div style={{ display: "grid", gap: "1rem" }}>
        {filteredData.map((item) => {
          const tc = tipeColor[item.tipe] ?? { bg: "#f1f5f9", color: "#475569" };
          const TipeIcon = tipeIcon[item.tipe] ?? FileText;

          return (
            <div
              key={item.id}
              className="content-card"
              style={{ transition: "all 250ms ease", cursor: "pointer" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
                (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 25px -8px rgba(15,30,60,0.12)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
              }}
            >
              <div className="content-card-body" style={{ padding: "1.5rem" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                  {/* Type Icon */}
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "0.875rem",
                      background: tc.bg,
                      color: tc.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <TipeIcon className="h-5 w-5" />
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem" }}>
                      <h3
                        style={{
                          fontWeight: 700,
                          fontSize: "1rem",
                          color: "hsl(220,25%,14%)",
                          lineHeight: 1.4,
                        }}
                      >
                        {item.judul}
                      </h3>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "hsl(220,10%,52%)",
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        {new Date(item.tanggal).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <p
                      style={{
                        fontSize: "0.875rem",
                        color: "hsl(220,10%,46%)",
                        marginTop: "0.35rem",
                        lineHeight: 1.6,
                      }}
                    >
                      {item.ringkasan}
                    </p>

                    {/* Meta */}
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "0.875rem" }}>
                      <span
                        style={{
                          padding: "0.15rem 0.5rem",
                          borderRadius: "0.375rem",
                          fontSize: "0.6875rem",
                          fontWeight: 700,
                          background: tc.bg,
                          color: tc.color,
                        }}
                      >
                        {item.tipe}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.75rem", color: "hsl(220,10%,52%)" }}>
                        <Eye className="h-3 w-3" />
                        {audiensIcon[item.targetAudiens]} {item.targetAudiens}
                      </span>
                      <span style={{ fontSize: "0.75rem", color: "hsl(220,10%,52%)" }}>
                        Oleh: {item.penulis}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredData.length === 0 && (
        <div className="content-card" style={{ marginTop: "1rem" }}>
          <div className="empty-state">
            <div className="empty-state-icon">
              <Megaphone className="h-6 w-6" />
            </div>
            <p className="empty-state-title">Tidak ditemukan</p>
            <p className="empty-state-desc">
              Tidak ada informasi yang cocok dengan pencarian.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
