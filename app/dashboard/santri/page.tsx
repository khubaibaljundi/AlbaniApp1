"use client";

import { useState, useMemo } from "react";
import { Search, Plus, Download, Filter, User, Pencil, Save, PlusCircle, Trash2, MessageCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { santriData as initialSantriData, halaqahData, kelasData, emitSantriUpdate } from "@/lib/mock-data";
import { useData } from "@/lib/data-context";

function getWaLink(phone: string) {
  if (!phone) return "";
  let p = phone.replace(/[^0-9]/g, ""); 
  if (p.startsWith("0")) {
    p = "62" + p.substring(1);
  } else if (!p.startsWith("62") && p.startsWith("8")) {
    p = "62" + p;
  }
  return p ? `https://wa.me/${p}` : "";
}

export default function DataSantriPage() {
  const { santriList: santris, setSantriList: setSantris, kelasList: kelasDataList, halaqahList: halaqahDataList, asramaList: asramaDataList } = useData();
  const [search, setSearch] = useState("");
  const [filterKelas, setFilterKelas] = useState<string>("semua");

  // Spreadsheet Modal State
  const [spreadsheetOpen, setSpreadsheetOpen] = useState(false);
  const [spreadsheetData, setSpreadsheetData] = useState<typeof santris>([]);

  // Get unique kelas for filter
  const kelasFilterOptions = useMemo(
    () => ["semua", ...Array.from(new Set(santris.map((s) => s.kelas))).sort()],
    [santris]
  );

  const filteredData = useMemo(() => {
    return santris.filter((s) => {
      const matchSearch =
        s.nama.toLowerCase().includes(search.toLowerCase()) ||
        s.asrama.toLowerCase().includes(search.toLowerCase()) ||
        s.namaWali.toLowerCase().includes(search.toLowerCase());
      const matchKelas = filterKelas === "semua" || s.kelas === filterKelas;
      return matchSearch && matchKelas;
    });
  }, [santris, search, filterKelas]);

  // Handlers
  const handleOpenSpreadsheet = (addMode = false) => {
    let dataToEdit = [...santris];
    if (addMode) {
      dataToEdit.push({
        id: `SN-${Date.now()}`,
        nik: "",
        nama: "",
        jenisKelamin: "L",
        tempatLahir: "Kota",
        tanggalLahir: "2010-01-01",
        alamat: "",
        asrama: asramaDataList.length > 0 ? asramaDataList[0].nama : "",
        halaqah: halaqahDataList.length > 0 ? halaqahDataList[0].nama : "",
        kelas: kelasDataList.length > 0 ? kelasDataList[0].nama : "",
        namaWali: "",
        teleponWali: "",
        status: "Aktif",
      });
    }
    setSpreadsheetData(dataToEdit);
    setSpreadsheetOpen(true);
  };

  const handleSpreadsheetChange = (id: string, field: keyof typeof santris[0], value: string) => {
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
        id: `SN-${Date.now()}`,
        nik: "",
        nama: "",
        jenisKelamin: "L",
        tempatLahir: "",
        tanggalLahir: "2010-01-01",
        alamat: "",
        asrama: asramaDataList.length > 0 ? asramaDataList[0].nama : "",
        halaqah: halaqahDataList.length > 0 ? halaqahDataList[0].nama : "",
        kelas: kelasDataList.length > 0 ? kelasDataList[0].nama : "",
        namaWali: "",
        teleponWali: "",
        status: "Aktif",
      },
    ]);
  };

  const saveSpreadsheetData = () => {
    setSantris(spreadsheetData);
    setSpreadsheetOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Data Santri"
        description={`${santris.length} santri terdaftar di Ma'had Imam Al-Albani`}
      >
        <Button variant="outline" size="sm" onClick={() => handleOpenSpreadsheet(false)}>
          <Pencil className="h-4 w-4" />
          Edit Data
        </Button>
        <Button size="sm" onClick={() => handleOpenSpreadsheet(true)}>
          <Plus className="h-4 w-4" />
          Tambah Santri
        </Button>
      </PageHeader>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-bar">
          <Search className="search-bar-icon h-4 w-4" />
          <input
            type="text"
            placeholder="Cari nama, asrama, atau wali..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <Filter className="h-4 w-4" style={{ color: "hsl(220,10%,52%)" }} />
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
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
            {kelasFilterOptions.map((k) => (
              <option key={k} value={k}>
                {k === "semua" ? "Semua Kelas" : `Kelas ${k}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="content-card">
        <div className="content-card-body content-card-body--flush">
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>ID</th>
                  <th>NIK</th>
                  <th>Nama Santri</th>
                  <th>Kelas</th>
                  <th>Asrama</th>
                  <th>Halaqah</th>
                  <th>Wali Santri</th>
                  <th>Kontak Wali</th>
                  <th>Link WhatsApp</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((s, i) => (
                  <tr key={s.id}>
                    <td style={{ color: "hsl(220,10%,54%)", fontSize: "0.8125rem" }}>{i + 1}</td>
                    <td style={{ fontSize: "0.8125rem", fontWeight: 500, color: "hsl(220,10%,40%)" }}>{s.id}</td>
                    <td style={{ fontSize: "0.8125rem", fontWeight: 500, color: "hsl(220,10%,40%)", letterSpacing: "0.5px" }}>{s.nik}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: "0.625rem",
                            background:
                              s.jenisKelamin === "L"
                                ? "linear-gradient(135deg, #dbeafe, #bfdbfe)"
                                : "linear-gradient(135deg, #fce7f3, #fbcfe8)",
                            color: s.jenisKelamin === "L" ? "#2563eb" : "#db2777",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            fontSize: "0.75rem",
                            fontWeight: 700,
                          }}
                        >
                          {s.nama.charAt(0) || "U"}
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: "0.875rem" }}>{s.nama || "Tanpa Nama"}</p>
                          <p style={{ fontSize: "0.75rem", color: "hsl(220,10%,52%)" }}>
                            {s.tempatLahir} • {s.jenisKelamin === "L" ? "Putra" : "Putri"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        style={{
                          padding: "0.2rem 0.5rem",
                          borderRadius: "0.375rem",
                          background: "hsl(220,14%,93%)",
                          fontSize: "0.8125rem",
                          fontWeight: 600,
                        }}
                      >
                        {s.kelas}
                      </span>
                    </td>
                    <td style={{ fontSize: "0.8125rem" }}>{s.asrama}</td>
                    <td style={{ fontSize: "0.8125rem", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {s.halaqah || "-"}
                    </td>
                    <td style={{ fontSize: "0.8125rem" }}>{s.namaWali}</td>
                    <td style={{ fontSize: "0.8125rem", color: "hsl(220,10%,45%)" }}>{s.teleponWali}</td>
                    <td>
                      {s.teleponWali ? (
                        <a href={getWaLink(s.teleponWali)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-2 py-1 bg-green-50 text-green-700 hover:bg-green-100 rounded-md text-[0.8125rem] font-medium transition-colors whitespace-nowrap">
                          <MessageCircle className="w-3.5 h-3.5" />
                          Chat
                        </a>
                      ) : (
                        <span className="text-[0.8125rem] text-slate-400">-</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          s.status === "Aktif" ? "status-badge--aktif" : "status-badge--tidak-aktif"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredData.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">
                <User className="h-6 w-6" />
              </div>
              <p className="empty-state-title">Tidak ditemukan</p>
              <p className="empty-state-desc">
                Tidak ada santri yang cocok dengan pencarian Anda.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Spreadsheet Edit Modal */}
      <Modal
        isOpen={spreadsheetOpen}
        onClose={() => setSpreadsheetOpen(false)}
        title="Spreadsheet Edit: Data Santri"
        className="max-w-[95vw] w-full"
      >
        <div className="flex flex-col h-[70vh]">
          <div className="flex-1 overflow-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm whitespace-nowrap min-w-max">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 w-10 text-center">No</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 w-24">ID</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[150px]">NIK</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[200px]">Nama Lengkap</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[150px]">Asal Daerah</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[80px]">L/P</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[120px]">Kelas</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[150px]">Asrama</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[150px]">Halaqah</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[180px]">Nama Wali</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[150px]">Kontak Wali</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[100px]">Link WhatsApp</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 min-w-[100px]">Status</th>
                  <th className="p-2 font-semibold text-slate-600 border-b border-slate-200 w-10 text-center">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {spreadsheetData.map((row, index) => (
                  <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-2 text-center text-slate-400 font-medium">{index + 1}</td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={row.id}
                        onChange={(e) => handleSpreadsheetChange(row.id, "id", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none font-mono text-xs"
                        placeholder="ID Santri"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={row.nik || ''}
                        onChange={(e) => handleSpreadsheetChange(row.id, "nik", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none font-mono text-xs"
                        placeholder="NIK"
                        maxLength={16}
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={row.nama}
                        onChange={(e) => handleSpreadsheetChange(row.id, "nama", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                        placeholder="Nama Santri"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={row.tempatLahir}
                        onChange={(e) => handleSpreadsheetChange(row.id, "tempatLahir", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                        placeholder="Asal Daerah"
                      />
                    </td>
                    <td className="p-1">
                      <select
                        value={row.jenisKelamin}
                        onChange={(e) => handleSpreadsheetChange(row.id, "jenisKelamin", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                      >
                        <option value="L">L</option>
                        <option value="P">P</option>
                      </select>
                    </td>
                    <td className="p-1">
                      <select
                        value={row.kelas}
                        onChange={(e) => handleSpreadsheetChange(row.id, "kelas", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                      >
                        <option value="">Pilih Kelas</option>
                        {kelasDataList.map((k) => (
                          <option key={k.id} value={k.nama}>{k.nama} ({k.jenjang})</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-1">
                      <select
                        value={row.asrama}
                        onChange={(e) => handleSpreadsheetChange(row.id, "asrama", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                      >
                        <option value="">Pilih Asrama</option>
                        {asramaDataList.map((a) => (
                          <option key={a.id} value={a.nama}>{a.nama}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-1">
                      <select
                        value={row.halaqah}
                        onChange={(e) => handleSpreadsheetChange(row.id, "halaqah", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                      >
                        <option value="">Pilih Halaqah</option>
                        {halaqahDataList.map((h) => (
                          <option key={h.id} value={h.nama}>{h.nama}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={row.namaWali}
                        onChange={(e) => handleSpreadsheetChange(row.id, "namaWali", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={row.teleponWali}
                        onChange={(e) => handleSpreadsheetChange(row.id, "teleponWali", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                      />
                    </td>
                    <td className="p-1 text-center">
                      {row.teleponWali ? (
                        <a href={getWaLink(row.teleponWali)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center p-1.5 bg-green-50 text-green-600 hover:bg-green-100 rounded transition-colors" title="Buka WhatsApp">
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      ) : (
                        <span className="text-slate-300 text-xs">-</span>
                      )}
                    </td>
                    <td className="p-1">
                      <select
                        value={row.status}
                        onChange={(e) => handleSpreadsheetChange(row.id, "status", e.target.value)}
                        className="w-full px-2 py-1.5 bg-transparent border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 rounded transition-all outline-none"
                      >
                        <option value="Aktif">Aktif</option>
                        <option value="Tidak Aktif">Tidak Aktif</option>
                        <option value="Lulus">Lulus</option>
                      </select>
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
                ))}
              </tbody>
            </table>
          </div>
          <div className="pt-4 flex items-center justify-between">
            <Button variant="outline" onClick={handleSpreadsheetAddRow} className="text-blue-600 border-blue-200 bg-blue-50/50 hover:bg-blue-50">
              <PlusCircle className="h-4 w-4 mr-1.5" />
              Baris Baru
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setSpreadsheetOpen(false)}>Batal</Button>
              <Button onClick={saveSpreadsheetData} className="bg-green-600 hover:bg-green-700">
                <Save className="h-4 w-4 mr-1.5" />
                Simpan Semua Data
              </Button>
            </div>
          </div>
        </div>
      </Modal>

    </div>
  );
}
