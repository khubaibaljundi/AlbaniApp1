"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, Plus, Download, User, Mail, Phone, Pencil, Save, PlusCircle, Trash2, X, Settings } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { emitStafUpdate } from "@/lib/mock-data";
import { useData } from "@/lib/data-context";

const DEFAULT_KATEGORI_OPTIONS = ["Pengajar", "Administrasi", "Keasramaan", "Operasional"];

export default function DataStafPage() {
  const { stafList: stafData, setStafList: setStafData } = useData();
  const [search, setSearch] = useState("");
  const [filterKategori, setFilterKategori] = useState<string>("semua");

  // Editable category options
  const [kategoriOptions, setKategoriOptions] = useState<string[]>(DEFAULT_KATEGORI_OPTIONS);

  useEffect(() => {
    const saved = localStorage.getItem("albaniapp_staf_kategori");
    if (saved) {
      try {
        setKategoriOptions(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);
  const [kategoriModalOpen, setKategoriModalOpen] = useState(false);
  const [editingKategoriList, setEditingKategoriList] = useState<string[]>([]);
  const [newKategoriInput, setNewKategoriInput] = useState("");

  // Spreadsheet Modal State
  const [spreadsheetOpen, setSpreadsheetOpen] = useState(false);
  const [spreadsheetData, setSpreadsheetData] = useState<typeof stafData>([]);

  // Multi-category dropdown state
  const [openKategoriDropdown, setOpenKategoriDropdown] = useState<string | null>(null);

  const kategoriFilterList = useMemo(
    () => [
      "semua",
      ...kategoriOptions,
    ],
    [kategoriOptions]
  );

  const filteredData = useMemo(() => {
    return stafData.filter((s) => {
      const matchSearch =
        s.nama.toLowerCase().includes(search.toLowerCase()) ||
        s.jabatan.toLowerCase().includes(search.toLowerCase());
      const matchKategori =
        filterKategori === "semua" || s.kategori.split(", ").includes(filterKategori);
      return matchSearch && matchKategori;
    });
  }, [stafData, search, filterKategori]);

  const getKategoriColor = (kat: string) => {
    const COLORS = [
      { bg: "#dbeafe", color: "#2563eb" }, // blue
      { bg: "#fef3c7", color: "#d97706" }, // amber
      { bg: "#d1fae5", color: "#059669" }, // emerald
      { bg: "#fce7f3", color: "#db2777" }, // pink
      { bg: "#f3e8ff", color: "#9333ea" }, // purple
      { bg: "#e0e7ff", color: "#4f46e5" }, // indigo
      { bg: "#cffafe", color: "#0891b2" }, // cyan
    ];
    if (kat === "Pengajar") return COLORS[0];
    if (kat === "Administrasi") return COLORS[1];
    if (kat === "Keasramaan") return COLORS[2];
    if (kat === "Operasional") return { bg: "#f1f5f9", color: "#475569" };

    let hash = 0;
    for (let i = 0; i < kat.length; i++) {
      hash = kat.charCodeAt(i) + ((hash << 5) - hash);
    }
    return COLORS[Math.abs(hash) % COLORS.length];
  };

  // Handlers
  const handleOpenSpreadsheet = (addMode = false) => {
    let dataToEdit = [...stafData];
    if (addMode) {
      dataToEdit.push({
        id: `STF-${Date.now()}`,
        nama: "",
        jabatan: "",
        kategori: "Pengajar",
        telepon: "",
        email: "",
        status: "Aktif",
        mengajar: [],
      });
    }
    setSpreadsheetData(dataToEdit);
    setSpreadsheetOpen(true);
  };

  const handleSpreadsheetChange = (id: string, field: keyof typeof stafData[0], value: any) => {
    setSpreadsheetData((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleSpreadsheetRemoveRow = (id: string) => {
    setSpreadsheetData((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSpreadsheetAddRow = () => {
    setSpreadsheetData((prev) => [
      ...prev,
      {
        id: `STF-${Date.now()}`,
        nama: "",
        jabatan: "",
        kategori: "Pengajar",
        telepon: "",
        email: "",
        status: "Aktif",
        mengajar: [],
      },
    ]);
  };

  const toggleKategori = (stafId: string, kat: string) => {
    setSpreadsheetData(prev => prev.map(row => {
      if (row.id !== stafId) return row;
      const current = row.kategori ? row.kategori.split(", ").filter(Boolean) : [];
      let next: string[];
      if (current.includes(kat)) {
        next = current.filter(k => k !== kat);
      } else {
        next = [...current, kat];
      }
      return { ...row, kategori: next.join(", ") || "" };
    }));
  };

  const saveSpreadsheetData = () => {
    setStafData(spreadsheetData);
    emitStafUpdate(); // Notify dashboard
    setSpreadsheetOpen(false);
  };

  // Kategori editor handlers
  const openKategoriEditor = () => {
    setEditingKategoriList([...kategoriOptions]);
    setNewKategoriInput("");
    setKategoriModalOpen(true);
  };

  const addNewKategori = () => {
    const trimmed = newKategoriInput.trim();
    if (trimmed && !editingKategoriList.includes(trimmed)) {
      setEditingKategoriList(prev => [...prev, trimmed]);
      setNewKategoriInput("");
    }
  };

  const removeKategoriOption = (kat: string) => {
    setEditingKategoriList(prev => prev.filter(k => k !== kat));
  };

  const saveKategoriOptions = () => {
    setKategoriOptions(editingKategoriList);
    localStorage.setItem("albaniapp_staf_kategori", JSON.stringify(editingKategoriList));
    setKategoriModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Data Staf"
        description={`${stafData.length} staf aktif di Ma'had Imam Al-Albani`}
      >
        <Button variant="outline" size="sm" onClick={openKategoriEditor}>
          <Settings className="h-4 w-4" />
          Atur Kategori
        </Button>
        <Button variant="outline" size="sm" onClick={() => handleOpenSpreadsheet(false)}>
          <Pencil className="h-4 w-4" />
          Edit Data
        </Button>
        <Button size="sm" onClick={() => handleOpenSpreadsheet(true)}>
          <Plus className="h-4 w-4" />
          Tambah Staf
        </Button>
      </PageHeader>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-bar">
          <Search className="search-bar-icon h-4 w-4" />
          <input
            type="text"
            placeholder="Cari nama atau jabatan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={filterKategori}
          onChange={(e) => setFilterKategori(e.target.value)}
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
          {kategoriFilterList.map((k) => (
            <option key={k} value={k}>
              {k === "semua" ? "Semua Kategori" : k}
            </option>
          ))}
        </select>
      </div>

      {/* Cards Grid */}
      <div
        style={{
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
        }}
      >
        {filteredData.map((s) => {
          const categories = s.kategori ? s.kategori.split(", ").filter(Boolean) : [];
          const primaryKat = categories[0] || "Pengajar";
          const kc = getKategoriColor(primaryKat);
          return (
            <div
              key={s.id}
              className="content-card"
              style={{
                transition: "all 250ms ease",
                cursor: "default",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)";
                (e.currentTarget as HTMLDivElement).style.boxShadow = "0 12px 30px -10px rgba(15,30,60,0.14)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
              }}
            >
              <div className="content-card-body" style={{ padding: "1.25rem" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: "0.875rem" }}>
                  {/* Avatar */}
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "1rem",
                      background: `linear-gradient(135deg, ${kc.bg}, ${kc.bg})`,
                      color: kc.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      fontWeight: 700,
                      fontSize: "1.1rem",
                    }}
                  >
                    {s.nama.split(" ").slice(-1)[0]?.charAt(0) ?? "S"}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontWeight: 700,
                        fontSize: "0.9375rem",
                        color: "hsl(220,25%,14%)",
                      }}
                    >
                      {s.nama || "Tanpa Nama"}
                    </p>
                    <p
                      style={{
                        fontSize: "0.8125rem",
                        color: "hsl(220,10%,48%)",
                        marginTop: "0.15rem",
                        fontWeight: 500,
                      }}
                    >
                      {s.id} • {s.jabatan}
                    </p>

                    {/* Category Badges - Multiple */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.625rem" }}>
                      {categories.map(kat => {
                        const kcc = getKategoriColor(kat);
                        return (
                          <span
                            key={kat}
                            style={{
                              display: "inline-block",
                              padding: "0.2rem 0.575rem",
                              borderRadius: "0.375rem",
                              fontSize: "0.6875rem",
                              fontWeight: 700,
                              background: kcc.bg,
                              color: kcc.color,
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                            }}
                          >
                            {kat}
                          </span>
                        );
                      })}
                    </div>

                    {/* Contact */}
                    <div style={{ marginTop: "0.875rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8125rem", color: "hsl(220,10%,46%)" }}>
                        <Mail className="h-3.5 w-3.5" style={{ flexShrink: 0 }} />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.email}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8125rem", color: "hsl(220,10%,46%)" }}>
                        <Phone className="h-3.5 w-3.5" style={{ flexShrink: 0 }} />
                        <span>{s.telepon}</span>
                      </div>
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
              <User className="h-6 w-6" />
            </div>
            <p className="empty-state-title">Tidak ditemukan</p>
            <p className="empty-state-desc">
              Tidak ada staf yang cocok dengan pencarian.
            </p>
          </div>
        </div>
      )}

      {/* Spreadsheet Edit Modal */}
      <Modal
        isOpen={spreadsheetOpen}
        onClose={() => { setSpreadsheetOpen(false); setOpenKategoriDropdown(null); }}
        title="Spreadsheet Edit: Data Staf"
        className="max-w-[75vw] w-full"
      >
         <div className="flex flex-col h-[65vh]">
          <div className="flex-1 overflow-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm whitespace-nowrap min-w-max">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 w-10 text-center">No</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 w-24">ID</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[200px]">Nama Lengkap</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[150px]">Jabatan</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[200px]">Kategori</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[150px]">Telepon</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[180px]">Email</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 w-10 text-center">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {spreadsheetData.map((row, index) => {
                  const rowCategories = row.kategori ? row.kategori.split(", ").filter(Boolean) : [];
                  return (
                  <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-2 text-center text-slate-400 font-medium">{index + 1}</td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={row.id}
                        onChange={(e) => handleSpreadsheetChange(row.id, "id", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none font-mono text-xs"
                        placeholder="ID Staf"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={row.nama}
                        onChange={(e) => handleSpreadsheetChange(row.id, "nama", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                        placeholder="Nama Lengkap"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={row.jabatan}
                        onChange={(e) => handleSpreadsheetChange(row.id, "jabatan", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                        placeholder="Jabatan"
                      />
                    </td>
                    {/* Multi-category with checkboxes */}
                    <td className="p-1 relative">
                      <button
                        type="button"
                        onClick={() => setOpenKategoriDropdown(openKategoriDropdown === row.id ? null : row.id)}
                        className="w-full px-2 py-1.5 text-left bg-transparent border border-transparent hover:border-slate-300 rounded transition-all outline-none flex items-center gap-1 flex-wrap min-h-[34px]"
                      >
                        {rowCategories.length > 0 ? rowCategories.map(kat => {
                          const kcc = getKategoriColor(kat);
                          return (
                            <span key={kat} style={{ background: kcc.bg, color: kcc.color, padding: "1px 6px", borderRadius: "4px", fontSize: "0.7rem", fontWeight: 700 }}>{kat}</span>
                          );
                        }) : <span className="text-slate-400 text-xs">Pilih...</span>}
                      </button>
                      {openKategoriDropdown === row.id && (
                        <div className="absolute top-full left-0 z-50 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg p-2 min-w-[180px]">
                          {kategoriOptions.map(kat => (
                            <label key={kat} className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded cursor-pointer text-sm">
                              <input
                                type="checkbox"
                                checked={rowCategories.includes(kat)}
                                onChange={() => toggleKategori(row.id, kat)}
                                className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="font-medium text-slate-700">{kat}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="p-1">
                      <input
                        type="tel"
                        value={row.telepon}
                        onChange={(e) => handleSpreadsheetChange(row.id, "telepon", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                        placeholder="Nomor Telepon"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="email"
                        value={row.email}
                        onChange={(e) => handleSpreadsheetChange(row.id, "email", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                        placeholder="Email"
                      />
                    </td>
                    <td className="p-1 text-center">
                      <button
                        onClick={() => handleSpreadsheetRemoveRow(row.id)}
                        className="p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded transition-colors"
                        title="Hapus Baris"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
           <div className="pt-4 flex items-center justify-between">
            <Button variant="outline" onClick={handleSpreadsheetAddRow} className="text-blue-600 border-blue-200 bg-blue-50/50 hover:bg-blue-50">
              <PlusCircle className="h-4 w-4 mr-1.5" />
              Baris Baru
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => { setSpreadsheetOpen(false); setOpenKategoriDropdown(null); }}>Batal</Button>
              <Button onClick={saveSpreadsheetData} className="bg-green-600 hover:bg-green-700">
                <Save className="h-4 w-4 mr-1.5" />
                Simpan Semua Data
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Kategori Editor Modal */}
      <Modal
        isOpen={kategoriModalOpen}
        onClose={() => setKategoriModalOpen(false)}
        title="Atur Pilihan Kategori"
        className="max-w-md w-full"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-slate-500">Tambah, hapus, atau ubah urutan kategori yang tersedia untuk staf.</p>
          <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-[40vh] overflow-y-auto">
            {editingKategoriList.map((kat, i) => {
              const kcc = getKategoriColor(kat);
              return (
                <div key={i} className="flex items-center justify-between p-3 hover:bg-slate-50">
                  <div className="flex items-center gap-2">
                    <span style={{ background: kcc.bg, color: kcc.color, padding: "2px 8px", borderRadius: "6px", fontSize: "0.75rem", fontWeight: 700 }}>{kat}</span>
                  </div>
                  <button onClick={() => removeKategoriOption(kat)} className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newKategoriInput}
              onChange={(e) => setNewKategoriInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addNewKategori()}
              placeholder="Nama kategori baru..."
              className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <Button size="sm" onClick={addNewKategori} className="shrink-0">
              <Plus className="h-4 w-4 mr-1" /> Tambah
            </Button>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" onClick={() => setKategoriModalOpen(false)}>Batal</Button>
            <Button onClick={saveKategoriOptions} className="bg-green-600 hover:bg-green-700">
              <Save className="h-4 w-4 mr-1.5" /> Simpan
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
