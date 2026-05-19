"use client";

import { useState } from "react";
import {
  ShieldAlert,
  Tags,
  Plus,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Pencil,
  Save,
  PlusCircle,
  Trash2,
  ChevronDown,
  ChevronUp,
  Search
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  jenisPoinData as initialJenisPoin,
  kategoriPerizinanData as initialKategoriIzin,
  riwayatPoinData as initialRiwayatPoin,
  perizinanData as initialRiwayatIzin,
  stafData,
} from "@/lib/mock-data";
import { useData } from "@/lib/data-context";

type KdTab = "poin" | "perizinan";

const tabs: { id: KdTab; label: string; icon: typeof ShieldAlert }[] = [
  { id: "poin", label: "Poin Kepengasuhan", icon: ShieldAlert },
  { id: "perizinan", label: "Kategori Perizinan", icon: Tags },
];

export default function KedisiplinanPage() {
  const { santriList: santriData } = useData();
  const [activeTab, setActiveTab] = useState<KdTab>("poin");

  // Main State
  const [jenisPoin, setJenisPoin] = useState(initialJenisPoin);
  const [riwayatPoin, setRiwayatPoin] = useState(initialRiwayatPoin);
  const [kategoriIzin, setKategoriIzin] = useState(initialKategoriIzin);
  const [riwayatIzin, setRiwayatIzin] = useState(initialRiwayatIzin);

  // Collapse and Filter States
  const [isKonfigurasiOpen, setIsKonfigurasiOpen] = useState(true);
  const [isRiwayatOpen, setIsRiwayatOpen] = useState(true);
  const [konfigurasiSearch, setKonfigurasiSearch] = useState("");
  const [riwayatSearch, setRiwayatSearch] = useState("");

  // Spreadsheet State
  const [editMode, setEditMode] = useState<"konfigurasi" | "riwayat" | null>(null);
  const [sheetJenisPoin, setSheetJenisPoin] = useState<typeof jenisPoin>([]);
  const [sheetRiwayatPoin, setSheetRiwayatPoin] = useState<typeof riwayatPoin>([]);
  const [sheetKategoriIzin, setSheetKategoriIzin] = useState<typeof kategoriIzin>([]);
  const [sheetRiwayatIzin, setSheetRiwayatIzin] = useState<typeof riwayatIzin>([]);

  // Spreadsheet Handlers
  const handleOpenSpreadsheet = (mode: "konfigurasi" | "riwayat", addMode = false) => {
    // Clone all data to spreadsheet buffers
    let jp = [...jenisPoin];
    let rp = [...riwayatPoin];
    let ki = [...kategoriIzin];
    let ri = [...riwayatIzin];

    if (addMode) {
      if (activeTab === "poin" && mode === "konfigurasi") {
        jp.unshift({ id: Date.now(), nama: "", jenis: "Penghargaan", bobot: 0, keterangan: "", aktif: true });
      } else if (activeTab === "poin" && mode === "riwayat") {
        const firstSantri = santriData[0];
        const firstStaf = stafData[0];
        rp.unshift({ id: Date.now(), santriId: firstSantri?.id || "", santriNama: firstSantri?.nama || "", santriKelas: firstSantri?.kelas || "", tindakan: "", poin: 0, jenis: "Penghargaan", tanggal: new Date().toISOString(), guruId: firstStaf?.id || "", guru: firstStaf?.nama || "", isCritical: false, keterangan: "" });
      } else if (activeTab === "perizinan" && mode === "konfigurasi") {
         ki.unshift({ id: Date.now(), nama: "", kodeWarna: "#000000", aktif: true });
      } else if (activeTab === "perizinan" && mode === "riwayat") {
        const firstSantri = santriData[0];
        const firstStaf = stafData[0];
         ri.unshift({ id: Date.now(), santriId: firstSantri?.id || "", santriNama: firstSantri?.nama || "", santriKelas: firstSantri?.kelas || "", kategori: "", kodeWarna: "#000000", mulai: new Date().toISOString(), selesai: new Date().toISOString(), catatan: "", status: "Aktif", guruId: firstStaf?.id || "", guru: firstStaf?.nama || "" });
      }
    }

    setSheetJenisPoin(jp);
    setSheetRiwayatPoin(rp);
    setSheetKategoriIzin(ki);
    setSheetRiwayatIzin(ri);

    setEditMode(mode);
  };

  const saveSpreadsheetData = () => {
    // Update global mock data array so changes persist across navigations
    if (editMode === "konfigurasi") {
      initialJenisPoin.length = 0; sheetJenisPoin.forEach(item => initialJenisPoin.push(item));
      initialKategoriIzin.length = 0; sheetKategoriIzin.forEach(item => initialKategoriIzin.push(item));
      setJenisPoin(sheetJenisPoin);
      setKategoriIzin(sheetKategoriIzin);
    } else if (editMode === "riwayat") {
      initialRiwayatPoin.length = 0; sheetRiwayatPoin.forEach(item => initialRiwayatPoin.push(item));
      initialRiwayatIzin.length = 0; sheetRiwayatIzin.forEach(item => initialRiwayatIzin.push(item));
      setRiwayatPoin(sheetRiwayatPoin);
      setRiwayatIzin(sheetRiwayatIzin);
    }
    
    setEditMode(null);
  };

  return (
    <div>
      <PageHeader
        title="Kepengasuhan"
        description="Kelola konfigurasi dan rekam jejak kedisiplinan & asrama santri."
      />

      {/* Tabs */}
      <div className="tab-nav">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-btn ${activeTab === tab.id ? "tab-btn--active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </span>
          </button>
        ))}
      </div>

      {/* ========== POIN TAB ========== */}
      {activeTab === "poin" && (
        <div className="space-y-6">
          <div className="content-card">
            <div 
              className="content-card-header cursor-pointer select-none" 
              onClick={() => setIsKonfigurasiOpen(!isKonfigurasiOpen)}
            >
              <div className="flex items-center justify-between w-full">
                <p className="content-card-title flex items-center gap-2">
                  Konfigurasi Jenis Poin
                  {isKonfigurasiOpen ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </p>
                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <Button variant="outline" size="sm" onClick={() => handleOpenSpreadsheet("konfigurasi", false)} className="h-8">
                    <Pencil className="h-3.5 w-3.5 mr-1" /> Edit Konfigurasi
                  </Button>
                </div>
              </div>
            </div>
            
            {isKonfigurasiOpen && (
              <div className="content-card-body content-card-body--flush">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                  <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Cari jenis poin..."
                      value={konfigurasiSearch}
                      onChange={(e) => setKonfigurasiSearch(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                    />
                  </div>
                </div>
                <div className="data-table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Nama</th>
                        <th>Jenis</th>
                        <th>Bobot</th>
                        <th>Keterangan</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jenisPoin.filter(j => j.nama.toLowerCase().includes(konfigurasiSearch.toLowerCase()) || j.keterangan.toLowerCase().includes(konfigurasiSearch.toLowerCase())).map((j) => (
                        <tr key={j.id}>
                          <td style={{ fontWeight: 600 }}>{j.nama}</td>
                          <td>
                            <span className={`status-badge ${j.jenis === "Penghargaan" ? "status-badge--penghargaan" : "status-badge--pelanggaran"}`}>
                              {j.jenis === "Penghargaan" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                              {j.jenis}
                            </span>
                          </td>
                          <td>
                            <span style={{ fontWeight: 700, fontSize: "1rem", color: j.bobot > 0 ? "#059669" : j.bobot <= -50 ? "#be123c" : "#d97706" }}>
                              {j.bobot > 0 ? `+${j.bobot}` : j.bobot}
                            </span>
                            {j.bobot <= -50 && (
                              <span style={{ marginLeft: "0.5rem", fontSize: "0.6875rem", fontWeight: 700, color: "#9f1239", display: "inline-flex", alignItems: "center", gap: "0.2rem" }}>
                                <AlertTriangle className="h-3 w-3" /> BERAT
                              </span>
                            )}
                          </td>
                          <td style={{ fontSize: "0.8125rem", color: "hsl(220,10%,48%)", maxWidth: 220 }}>{j.keterangan}</td>
                          <td>
                            <span className={`status-badge ${j.aktif ? "status-badge--aktif" : "status-badge--tidak-aktif"}`}>
                              {j.aktif ? "Aktif" : "Tidak Aktif"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="content-card">
            <div 
              className="content-card-header cursor-pointer select-none"
              onClick={() => setIsRiwayatOpen(!isRiwayatOpen)}
            >
              <div className="flex items-center justify-between w-full">
                <p className="content-card-title flex items-center gap-2">
                  Riwayat Poin Terbaru
                  {isRiwayatOpen ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </p>
                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <Button variant="outline" size="sm" onClick={() => handleOpenSpreadsheet("riwayat", false)} className="h-8">
                    <Pencil className="h-3.5 w-3.5 mr-1" /> Edit Riwayat
                  </Button>
                  <Button size="sm" onClick={() => handleOpenSpreadsheet("riwayat", true)} className="h-8">
                    <Plus className="h-3.5 w-3.5 mr-1" /> Tambah
                  </Button>
                </div>
              </div>
            </div>
            {isRiwayatOpen && (
              <div className="content-card-body content-card-body--flush">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                  <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Cari santri atau tindakan..."
                      value={riwayatSearch}
                      onChange={(e) => setRiwayatSearch(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                    />
                  </div>
                </div>
                <div className="data-table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Santri</th>
                        <th>Tindakan</th>
                        <th>Poin</th>
                        <th>Pelapor</th>
                        <th>Tanggal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {riwayatPoin.filter(r => {
                          const s = santriData.find(x => x.id === r.santriId);
                          return r.tindakan.toLowerCase().includes(riwayatSearch.toLowerCase()) || 
                                 (s && s.nama.toLowerCase().includes(riwayatSearch.toLowerCase()));
                        }).map((r) => {
                        const santri = santriData.find(s => s.id === r.santriId);
                        const guru = stafData.find(g => g.id === r.guruId);
                        return (
                        <tr key={r.id}>
                          <td>
                            <span style={{ fontWeight: 600 }}>{santri?.nama || r.santriId}</span><br />
                            <span style={{ fontSize: "0.75rem", color: "hsl(220,10%,52%)" }}>Kelas {santri?.kelas || "-"}</span>
                          </td>
                          <td style={{ fontSize: "0.875rem" }}>{r.tindakan}</td>
                          <td>
                            {r.isCritical ? (
                              <span className="status-badge status-badge--critical">
                                <AlertTriangle className="h-3 w-3" />{r.poin}
                              </span>
                            ) : (
                              <span className={`status-badge ${r.jenis === "Penghargaan" ? "status-badge--penghargaan" : "status-badge--pelanggaran"}`}>
                                {r.poin > 0 ? `+${r.poin}` : r.poin}
                              </span>
                            )}
                          </td>
                          <td style={{ fontSize: "0.8125rem" }}>{guru?.nama || r.guruId}</td>
                          <td style={{ fontSize: "0.8125rem", color: "hsl(220,10%,50%)" }}>
                            {new Date(r.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                          </td>
                        </tr>
                      )})}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========== PERIZINAN TAB ========== */}
      {activeTab === "perizinan" && (
        <div>
          <div style={{ marginBottom: "1.5rem" }}>
            <div className="flex items-center justify-between mb-3">
              <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "hsl(220,25%,18%)" }}>
                Konfigurasi Kategori Izin
              </h3>
              <Button variant="outline" size="sm" onClick={() => handleOpenSpreadsheet("konfigurasi", false)} className="h-8">
                <Pencil className="h-3.5 w-3.5 mr-1" /> Edit Konfigurasi
              </Button>
            </div>
            <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
              {kategoriIzin.map((k) => (
                <div key={k.id} style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "1rem 1.25rem", borderRadius: "1rem", background: "#fff", border: `2px solid ${k.kodeWarna}30` }}>
                  <div style={{ width: 36, height: 36, borderRadius: "0.75rem", background: `${k.kodeWarna}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ width: 14, height: 14, borderRadius: "50%", background: k.kodeWarna }} />
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: "0.9375rem", color: "hsl(220,25%,14%)" }}>{k.nama}</p>
                    <p style={{ fontSize: "0.75rem", color: "hsl(220,10%,52%)" }}>{k.aktif ? "Aktif" : "Tidak Aktif"}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="content-card">
            <div className="content-card-header">
              <div className="flex items-center justify-between w-full">
                <p className="content-card-title">Riwayat Perizinan</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleOpenSpreadsheet("riwayat", false)} className="h-8">
                    <Pencil className="h-3.5 w-3.5 mr-1" /> Edit Riwayat
                  </Button>
                  <Button size="sm" onClick={() => handleOpenSpreadsheet("riwayat", true)} className="h-8">
                    <Plus className="h-3.5 w-3.5 mr-1" /> Tambah
                  </Button>
                </div>
              </div>
            </div>
            <div className="content-card-body content-card-body--flush">
              <div className="data-table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Santri</th>
                      <th>Kategori</th>
                      <th>Periode</th>
                      <th>Catatan</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riwayatIzin.map((p) => {
                      const santri = santriData.find(s => s.id === p.santriId);
                      return (
                      <tr key={p.id}>
                        <td>
                          <span style={{ fontWeight: 600 }}>{santri?.nama || p.santriId}</span><br />
                          <span style={{ fontSize: "0.75rem", color: "hsl(220,10%,52%)" }}>Kelas {santri?.kelas || "-"}</span>
                        </td>
                        <td>
                          <span className="izin-badge" style={{ backgroundColor: `${p.kodeWarna}18`, color: p.kodeWarna }}>
                            <span className="color-dot" style={{ backgroundColor: p.kodeWarna }} />{p.kategori}
                          </span>
                        </td>
                        <td style={{ fontSize: "0.8125rem", color: "hsl(220,10%,50%)", whiteSpace: "nowrap" }}>
                          {new Date(p.mulai).toLocaleDateString("id-ID", { day: "numeric", month: "short" })} {" — "}
                          {new Date(p.selesai).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                        </td>
                        <td style={{ fontSize: "0.8125rem", color: "hsl(220,10%,48%)", maxWidth: 200 }}>{p.catatan}</td>
                        <td>
                          <span className={`status-badge ${p.status === "Aktif" ? "status-badge--aktif" : "status-badge--tidak-aktif"}`}>
                            {p.status === "Aktif" ? <CheckCircle2 className="h-3 w-3" /> : null}{p.status}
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
      )}

      {/* SPREADSHEET MODAL */}
      <Modal
        isOpen={editMode !== null}
        onClose={() => setEditMode(null)}
        title={`Edit ${editMode === "konfigurasi" ? (activeTab === "poin" ? "Konfigurasi Jenis Poin" : "Kategori Perizinan") : (activeTab === "poin" ? "Riwayat Poin & Pelanggaran" : "Riwayat Perizinan")}`}
        className="max-w-[95vw] w-full"
      >
        <div className="flex flex-col max-h-[75vh] overflow-hidden">
          
          {editMode === "konfigurasi" && (
          <div className="flex-1 overflow-auto bg-slate-50 border border-slate-200 rounded-lg shadow-inner mb-4">
            <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-3 border-b border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 text-base">
                {activeTab === "poin" ? "Tabel Konfigurasi Jenis Poin" : "Tabel Kategori Perizinan"}
              </h3>
              <Button variant="outline" size="sm" onClick={() => {
                if (activeTab === "poin") {
                  setSheetJenisPoin(p => [{ id: Date.now(), nama: "", jenis: "Penghargaan", bobot: 0, keterangan: "", aktif: true }, ...p]);
                } else {
                  setSheetKategoriIzin(p => [{ id: Date.now(), nama: "", kodeWarna: "#000000", aktif: true }, ...p]);
                }
              }} className="h-8 py-0 gap-1 text-xs bg-white shadow-sm hover:shadow">
                <PlusCircle className="h-3.5 w-3.5" /> Sisipkan Baris
              </Button>
            </div>
            
            <div className="min-w-max p-4">
              <table className="w-full text-left border-collapse text-sm whitespace-nowrap bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                <thead className="bg-slate-100 border-b border-slate-200">
                  {activeTab === "poin" ? (
                    <tr>
                      <th className="p-3 font-semibold text-slate-700 border-r border-slate-200">Nama</th>
                      <th className="p-3 font-semibold text-slate-700 border-r border-slate-200">Jenis</th>
                      <th className="p-3 font-semibold text-slate-700 w-24 border-r border-slate-200">Bobot</th>
                      <th className="p-3 font-semibold text-slate-700 min-w-[250px] border-r border-slate-200">Keterangan</th>
                      <th className="p-3 font-semibold text-slate-700 w-24 border-r border-slate-200">Aktif</th>
                      <th className="p-3 w-10"></th>
                    </tr>
                  ) : (
                    <tr>
                      <th className="p-3 font-semibold text-slate-700 border-r border-slate-200">Nama Kategori</th>
                      <th className="p-3 font-semibold text-slate-700 w-48 border-r border-slate-200">Warna (Hex)</th>
                      <th className="p-3 font-semibold text-slate-700 w-24 border-r border-slate-200">Aktif</th>
                      <th className="p-3 w-10"></th>
                    </tr>
                  )}
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeTab === "poin" && sheetJenisPoin.map((row) => (
                    <tr key={row.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="p-1 border-r border-slate-100"><input className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.nama} onChange={(e) => setSheetJenisPoin(p => p.map(x => x.id === row.id ? { ...x, nama: e.target.value } : x))} /></td>
                      <td className="p-1 border-r border-slate-100"><select className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.jenis} onChange={(e) => setSheetJenisPoin(p => p.map(x => x.id === row.id ? { ...x, jenis: e.target.value as any } : x))}><option>Penghargaan</option><option>Pelanggaran</option></select></td>
                      <td className="p-1 border-r border-slate-100"><input type="number" className="w-full px-3 py-2 text-center focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.bobot} onChange={(e) => setSheetJenisPoin(p => p.map(x => x.id === row.id ? { ...x, bobot: parseInt(e.target.value)||0 } : x))} /></td>
                      <td className="p-1 border-r border-slate-100"><input className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.keterangan} onChange={(e) => setSheetJenisPoin(p => p.map(x => x.id === row.id ? { ...x, keterangan: e.target.value } : x))} /></td>
                      <td className="p-1 border-r border-slate-100 text-center"><input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" checked={row.aktif} onChange={(e) => setSheetJenisPoin(p => p.map(x => x.id === row.id ? { ...x, aktif: e.target.checked } : x))} /></td>
                      <td className="p-1"><button onClick={() => setSheetJenisPoin(p => p.filter(x => x.id !== row.id))} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"><Trash2 className="h-4 w-4"/></button></td>
                    </tr>
                  ))}

                  {activeTab === "perizinan" && sheetKategoriIzin.map((row) => (
                    <tr key={row.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="p-1 border-r border-slate-100"><input className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.nama} onChange={(e) => setSheetKategoriIzin(p => p.map(x => x.id === row.id ? { ...x, nama: e.target.value } : x))} /></td>
                      <td className="p-1 border-r border-slate-100 flex items-center gap-2 pl-3">
                        <input type="color" className="w-6 h-6 rounded cursor-pointer shrink-0 border-0 p-0" value={row.kodeWarna} onChange={(e) => setSheetKategoriIzin(p => p.map(x => x.id === row.id ? { ...x, kodeWarna: e.target.value } : x))} />
                        <input className="w-full px-2 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent font-mono text-sm" value={row.kodeWarna} onChange={(e) => setSheetKategoriIzin(p => p.map(x => x.id === row.id ? { ...x, kodeWarna: e.target.value } : x))} />
                      </td>
                      <td className="p-1 border-r border-slate-100 text-center"><input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" checked={row.aktif} onChange={(e) => setSheetKategoriIzin(p => p.map(x => x.id === row.id ? { ...x, aktif: e.target.checked } : x))} /></td>
                       <td className="p-1"><button onClick={() => setSheetKategoriIzin(p => p.filter(x => x.id !== row.id))} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"><Trash2 className="h-4 w-4"/></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          )}

          {/* Section 2: Riwayat (History) */}
          {editMode === "riwayat" && (
          <div className="flex-1 overflow-auto bg-slate-50 border border-slate-200 rounded-lg shadow-inner mb-4">
            <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-3 border-b border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 text-base">
                {activeTab === "poin" ? "Tabel Riwayat Poin & Pelanggaran" : "Tabel Riwayat Perizinan"}
              </h3>
              <Button variant="outline" size="sm" onClick={() => {
                if (activeTab === "poin") {
                  const firstSantri = santriData[0];
                  const firstStaf = stafData[0];
                  setSheetRiwayatPoin(p => [{ id: Date.now(), santriId: firstSantri?.id || "", santriNama: firstSantri?.nama || "", santriKelas: firstSantri?.kelas || "", tindakan: "", poin: 0, jenis: "Penghargaan", tanggal: new Date().toISOString(), guruId: firstStaf?.id || "", guru: firstStaf?.nama || "", isCritical: false, keterangan: "" }, ...p]);
                } else {
                  const firstSantri = santriData[0];
                  const firstStaf = stafData[0];
                  setSheetRiwayatIzin(p => [{ id: Date.now(), santriId: firstSantri?.id || "", santriNama: firstSantri?.nama || "", santriKelas: firstSantri?.kelas || "", kategori: "", kodeWarna: "#000000", mulai: new Date().toISOString(), selesai: new Date().toISOString(), catatan: "", status: "Aktif", guruId: firstStaf?.id || "", guru: firstStaf?.nama || "" }, ...p]);
                }
              }} className="h-8 py-0 gap-1 text-xs bg-white shadow-sm hover:shadow">
                <PlusCircle className="h-3.5 w-3.5" /> Sisipkan Histori
              </Button>
            </div>
            <div className="min-w-max p-4">
               <table className="w-full text-left border-collapse text-sm whitespace-nowrap bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                <thead className="bg-slate-100 border-b border-slate-200">
                  {activeTab === "poin" ? (
                    <tr>
                      <th className="p-3 font-semibold text-slate-700 border-r border-slate-200">Nama Santri</th>
                      <th className="p-3 font-semibold text-slate-700 min-w-[200px] border-r border-slate-200">Tindakan</th>
                      <th className="p-3 font-semibold text-slate-700 w-24 border-r border-slate-200">Poin</th>
                      <th className="p-3 font-semibold text-slate-700 min-w-[150px] border-r border-slate-200">Pelapor</th>
                      <th className="p-3 w-10"></th>
                    </tr>
                  ) : (
                    <tr>
                      <th className="p-3 font-semibold text-slate-700 border-r border-slate-200">Nama Santri</th>
                      <th className="p-3 font-semibold text-slate-700 border-r border-slate-200">Kategori</th>
                      <th className="p-3 font-semibold text-slate-700 min-w-[200px] border-r border-slate-200">Catatan</th>
                      <th className="p-3 font-semibold text-slate-700 w-32 border-r border-slate-200">Status</th>
                      <th className="p-3 w-10"></th>
                    </tr>
                  )}
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeTab === "poin" && sheetRiwayatPoin.map((row) => (
                    <tr key={row.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="p-1 border-r border-slate-100">
                        <select className="w-full px-3 py-2 flex-1 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.santriId} onChange={(e) => setSheetRiwayatPoin(p => p.map(x => x.id === row.id ? { ...x, santriId: e.target.value } : x))}>
                          {santriData.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
                        </select>
                      </td>
                      <td className="p-1 border-r border-slate-100"><input className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.tindakan} onChange={(e) => setSheetRiwayatPoin(p => p.map(x => x.id === row.id ? { ...x, tindakan: e.target.value } : x))} /></td>
                      <td className="p-1 border-r border-slate-100"><input type="number" className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent text-center" value={row.poin} onChange={(e) => setSheetRiwayatPoin(p => p.map(x => x.id === row.id ? { ...x, poin: parseInt(e.target.value)||0 } : x))} /></td>
                      <td className="p-1 border-r border-slate-100">
                        <select className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.guruId} onChange={(e) => setSheetRiwayatPoin(p => p.map(x => x.id === row.id ? { ...x, guruId: e.target.value } : x))}>
                          {stafData.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
                        </select>
                      </td>
                      <td className="p-1"><button onClick={() => setSheetRiwayatPoin(p => p.filter(x => x.id !== row.id))} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"><Trash2 className="h-4 w-4"/></button></td>
                    </tr>
                  ))}
                  
                  {activeTab === "perizinan" && sheetRiwayatIzin.map((row) => (
                    <tr key={row.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="p-1 border-r border-slate-100">
                        <select className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.santriId} onChange={(e) => setSheetRiwayatIzin(p => p.map(x => x.id === row.id ? { ...x, santriId: e.target.value } : x))}>
                          {santriData.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
                        </select>
                      </td>
                      <td className="p-1 border-r border-slate-100"><input className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.kategori} onChange={(e) => setSheetRiwayatIzin(p => p.map(x => x.id === row.id ? { ...x, kategori: e.target.value } : x))} /></td>
                      <td className="p-1 border-r border-slate-100"><input className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.catatan} onChange={(e) => setSheetRiwayatIzin(p => p.map(x => x.id === row.id ? { ...x, catatan: e.target.value } : x))} /></td>
                      <td className="p-1 border-r border-slate-100"><select className="w-full px-3 py-2 focus:ring-2 focus:ring-blue-500 rounded outline-none bg-transparent" value={row.status} onChange={(e) => setSheetRiwayatIzin(p => p.map(x => x.id === row.id ? { ...x, status: e.target.value as any } : x))}><option>Aktif</option><option>Selesai</option><option>Terlambat</option></select></td>
                      <td className="p-1"><button onClick={() => setSheetRiwayatIzin(p => p.filter(x => x.id !== row.id))} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"><Trash2 className="h-4 w-4"/></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          )}
        </div>

        <div className="pt-4 flex items-center justify-end border-t border-slate-100 mt-2 gap-2">
            <Button variant="outline" onClick={() => setEditMode(null)}>Batal</Button>
            <Button onClick={saveSpreadsheetData} className="bg-green-600 hover:bg-green-700">
              <Save className="h-4 w-4 mr-1.5" />
              Simpan Perubahan
            </Button>
        </div>
      </Modal>
    </div>
  );
}
