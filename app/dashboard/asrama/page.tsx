"use client";

import { useState } from "react";
import {
  Home,
  Users,
  Search,
  Plus,
  Trash2,
  Pencil,
  Save,
  PlusCircle
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data-context";

export default function AsramaPage() {
  const { santriList, setSantriList, asramaList, setAsramaList, stafList } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  
  // Modal states
  const [selectedAsrama, setSelectedAsrama] = useState<typeof asramaList[0] | null>(null);
  const [santriSearch, setSantriSearch] = useState("");

  // Spreadsheet modal for edit/add asrama
  const [spreadsheetOpen, setSpreadsheetOpen] = useState(false);
  const [sheetAsrama, setSheetAsrama] = useState<typeof asramaList>([]);

  const filteredAsramaGroups = asramaList.filter(g => 
    g.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
    g.musyrif.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenSpreadsheet = (addMode = false) => {
    let k = [...asramaList];
    if (addMode) {
      k.push({ id: Date.now(), nama: "", musyrifId: "", musyrif: "", kapasitas: 30, jenisKelamin: "L" });
    }
    setSheetAsrama(k);
    setSpreadsheetOpen(true);
  };

  const saveSpreadsheetData = () => {
    // Temukan perubahan nama asrama
    const nameChanges = new Map<string, string>();
    sheetAsrama.forEach(newA => {
      const oldA = asramaList.find(a => a.id === newA.id);
      if (oldA && oldA.nama !== newA.nama) {
        nameChanges.set(oldA.nama, newA.nama);
      }
    });

    // Perbarui data santri jika nama asrama berubah
    if (nameChanges.size > 0) {
      setSantriList(prev => prev.map(s => {
        if (nameChanges.has(s.asrama)) {
          return { ...s, asrama: nameChanges.get(s.asrama)! };
        }
        return s;
      }));
    }

    // Hapus asrama dari santri jika asrama dihapus
    const removedNames = asramaList
      .filter(a => !sheetAsrama.some(sa => sa.id === a.id))
      .map(a => a.nama);
    if (removedNames.length > 0) {
      setSantriList(prev => prev.map(s => {
        if (removedNames.includes(s.asrama)) {
          return { ...s, asrama: "" };
        }
        return s;
      }));
    }

    setAsramaList(sheetAsrama);
    setSpreadsheetOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Asrama"
        description="Kelola data kamar asrama, musyrif, dan santri yang menempatinya."
      >
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => handleOpenSpreadsheet(false)}>
            <Pencil className="h-4 w-4 mr-2" />
            Edit Asrama
          </Button>
          <Button size="sm" onClick={() => handleOpenSpreadsheet(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Asrama
          </Button>
        </div>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari asrama atau musyrif..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
        }}
      >
        {filteredAsramaGroups.map((a) => {
          const anggota = santriList.filter(s => s.asrama === a.nama);
          const isPerempuan = a.jenisKelamin === "P";
          const cardBg = isPerempuan ? "bg-pink-50/60 border-pink-200" : "bg-blue-50/60 border-blue-200";
          const iconColor = isPerempuan ? "text-pink-500" : "text-blue-500";
          const genderLabel = isPerempuan ? "P" : "L";
          const genderBadgeBg = isPerempuan ? "bg-pink-100 text-pink-700" : "bg-blue-100 text-blue-700";
          const countBg = isPerempuan 
            ? { background: "linear-gradient(135deg, #fce7f3, #fbcfe8)", color: "#be185d" }
            : { background: "linear-gradient(135deg, #dbeafe, #bfdbfe)", color: "#1d4ed8" };
          
          return (
          <div
            key={a.id}
            className={`content-card group ${cardBg}`}
            style={{ transition: "all 250ms ease", cursor: "pointer", display: "flex", flexDirection: "column" }}
            onClick={() => setSelectedAsrama(a)}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
              (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 25px -8px rgba(15,30,60,0.12)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
            }}
          >
            <div className="content-card-body" style={{ padding: "1.25rem", flex: 1, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: "1.05rem", color: "hsl(220,25%,14%)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Home className={`h-4 w-4 ${iconColor}`} />
                    Asrama {a.nama}
                    <span className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[0.65rem] font-bold ${genderBadgeBg}`}>
                      {genderLabel}
                    </span>
                  </p>
                  <p style={{ fontSize: "0.8125rem", color: "hsl(220,15%,45%)", marginTop: "0.25rem", fontWeight: 500, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                    <Users className="h-3.5 w-3.5" /> Musyrif: <span className="font-semibold text-slate-700">{a.musyrif || "Belum ditentukan"}</span>
                  </p>
                </div>
                {/* Prominent member count */}
                <div style={{
                  ...countBg,
                  borderRadius: "0.75rem",
                  padding: "0.5rem 0.75rem",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  minWidth: "3.5rem",
                }}>
                  <span style={{ fontWeight: 800, fontSize: "1.35rem", lineHeight: 1 }}>{anggota.length}</span>
                  <span style={{ fontWeight: 600, fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "0.15rem" }}>Santri</span>
                </div>
              </div>

              <div style={{ flex: 1, marginBottom: "1.25rem" }}>
                {anggota.length > 0 ? (
                  <ul style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {anggota.slice(0, 5).map((s, i) => (
                       <li key={s.id} style={{ fontSize: "0.8125rem", color: "hsl(220,20%,35%)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                         <span style={{ minWidth: "1.25rem", height: "1.25rem", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "hsl(220,20%,94%)", borderRadius: "0.25rem", fontSize: "0.65rem", fontWeight: 700, color: "hsl(220,25%,45%)" }}>{i + 1}</span>
                         <span style={{ fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.nama} ({s.kelas})</span>
                       </li>
                    ))}
                    {anggota.length > 5 && (
                      <li style={{ fontSize: "0.75rem", color: "hsl(220,30%,60%)", fontStyle: "italic", textAlign: "center", marginTop: "0.25rem" }}>
                        + {anggota.length - 5} santri lainnya
                      </li>
                    )}
                  </ul>
                ) : (
                  <div style={{ padding: "1rem 0", fontSize: "0.8125rem", color: "hsl(220,10%,60%)", fontStyle: "italic", textAlign: "center", background: "hsl(220,20%,98%)", borderRadius: "0.5rem", border: "1px dashed hsl(220,15%,90%)" }}>
                    Belum ada anggota asrama
                  </div>
                )}
              </div>

              <div style={{ paddingTop: "0.75rem", borderTop: "1px dashed hsl(220,20%,90%)", marginTop: "auto" }}>
                <p style={{ fontSize: "0.75rem", color: "hsl(160,50%,45%)", fontWeight: 600, textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.25rem" }}>
                  Kelola <Plus className="h-3 w-3" />
                </p>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {/* Kelola Modal */}
      <Modal
        isOpen={!!selectedAsrama}
        onClose={() => {
          setSelectedAsrama(null);
          setSantriSearch("");
        }}
        title={`Kelola Asrama`}
        className="max-w-2xl w-full"
      >
        {selectedAsrama && (() => {
          const anggota = santriList.filter(s => s.asrama === selectedAsrama.nama);
          const nonAnggota = santriList.filter(s => s.asrama !== selectedAsrama.nama && s.nama.toLowerCase().includes(santriSearch.toLowerCase())).slice(0, 5);
          
          return (
            <div className="flex flex-col gap-4">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col gap-4 mb-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 mb-2">Info Asrama</h4>
                  <div className="flex flex-col gap-3">
                    <div>
                      <label className="text-xs text-slate-500 mb-1 block">Nama Asrama</label>
                      <input 
                        type="text" 
                        value={selectedAsrama.nama}
                        onChange={(e) => {
                          const newName = e.target.value;
                          const oldName = selectedAsrama.nama;
                          setAsramaList(prev => prev.map(a => a.id === selectedAsrama.id ? { ...a, nama: newName } : a));
                          setSelectedAsrama({ ...selectedAsrama, nama: newName });
                          // Sinkronkan nama asrama di data santri
                          setSantriList(prev => prev.map(s => s.asrama === oldName ? { ...s, asrama: newName } : s));
                        }}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Musyrif (Pengampu Asrama)</label>
                        <select 
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          value={selectedAsrama.musyrifId}
                          onChange={(e) => {
                            const staf = stafList.find(s => s.id === e.target.value);
                            if (staf) {
                               const updated = { ...selectedAsrama, musyrifId: staf.id, musyrif: staf.nama };
                               setSelectedAsrama(updated);
                               setAsramaList(prev => prev.map(a => a.id === selectedAsrama.id ? updated : a));
                            }
                          }}
                        >
                          {stafList.filter(s => s.kategori.includes("Keasramaan") || s.jabatan.toLowerCase().includes("asrama")).map(s => (
                            <option key={s.id} value={s.id}>{s.nama}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Jenis Kelamin</label>
                        <select 
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          value={selectedAsrama.jenisKelamin}
                          onChange={(e) => {
                            const updated = { ...selectedAsrama, jenisKelamin: e.target.value as "L" | "P" };
                            setSelectedAsrama(updated);
                            setAsramaList(prev => prev.map(a => a.id === selectedAsrama.id ? updated : a));
                          }}
                        >
                          <option value="L">Putra (L)</option>
                          <option value="P">Putri (P)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tambah Santri */}
              <div className="border border-slate-200 rounded-lg p-3">
                <h4 className="text-sm font-semibold text-slate-800 mb-2">Tambah Santri ke Asrama Ini</h4>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Cari nama santri..."
                    className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                    value={santriSearch}
                    onChange={(e) => setSantriSearch(e.target.value)}
                  />
                </div>
                {santriSearch && nonAnggota.length > 0 && (
                  <ul className="border border-slate-200 rounded-md divide-y divide-slate-100 mb-2 max-h-40 overflow-y-auto bg-white shadow-sm">
                    {nonAnggota.map(s => (
                      <li key={s.id} className="flex justify-between items-center p-2 hover:bg-slate-50 transition-colors">
                        <div>
                          <p className="text-sm font-medium text-slate-800">{s.nama}</p>
                          <p className="text-xs text-slate-500">{s.kelas} • Asrama Sekarang: {s.asrama || 'Tidak Ada'}</p>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            setSantriList(prev => prev.map(x => {
                              if (x.id === s.id) {
                                return { ...x, asrama: selectedAsrama.nama };
                              }
                              return x;
                            }));
                            setSantriSearch("");
                          }}
                          className="h-7 text-xs bg-white"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Tambah
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                {santriSearch && nonAnggota.length === 0 && (
                  <p className="text-xs text-slate-500 py-3 text-center bg-slate-50 rounded border border-slate-100">Tidak ada santri ditemukan.</p>
                )}
              </div>

              {/* Daftar Anggota */}
              <div>
                <h4 className="text-sm font-semibold text-slate-800 mb-2 mt-2">Daftar Penghuni Saat Ini ({anggota.length})</h4>
                {anggota.length === 0 ? (
                  <div className="text-center p-6 border border-dashed border-slate-300 rounded-lg text-slate-500 bg-slate-50">
                    Belum ada santri di asrama ini.
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-[40vh] overflow-y-auto bg-white">
                    {anggota.map((s, index) => (
                      <div key={s.id} className="flex justify-between items-center p-3 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="text-slate-400 text-sm font-medium w-5">{index + 1}.</span>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{s.nama}</p>
                            <p className="text-xs text-slate-500">{s.kelas}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setSantriList(prev => prev.map(x => {
                              if (x.id === s.id) {
                                return { ...x, asrama: "" };
                              }
                              return x;
                            }));
                          }}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-md transition-colors border border-transparent hover:border-red-100"
                          title="Keluarkan dari Asrama"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Spreadsheet Edit Asrama Modal */}
      <Modal
        isOpen={spreadsheetOpen}
        onClose={() => setSpreadsheetOpen(false)}
        title="Spreadsheet Edit: Data Asrama"
        className="max-w-[70vw] w-full"
      >
        <div className="flex flex-col h-[60vh]">
          <div className="flex-1 overflow-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm whitespace-nowrap min-w-max">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm border-b border-slate-200">
                <tr>
                  <th className="p-2 font-semibold w-48">Nama Asrama</th>
                  <th className="p-2 font-semibold w-48">Musyrif</th>
                  <th className="p-2 font-semibold w-32">L/P</th>
                  <th className="p-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {sheetAsrama.map((row) => (
                  <tr key={row.id}>
                     <td className="p-1"><input className="w-full px-2 py-1.5 focus:ring-1 outline-none bg-transparent hover:bg-slate-50 rounded" value={row.nama} onChange={(e) => setSheetAsrama(p => p.map(x => x.id===row.id?{...x,nama:e.target.value}:x))} /></td>
                     <td className="p-1">
                       <select className="w-full px-2 py-1.5 focus:ring-1 outline-none bg-transparent hover:bg-slate-50 rounded" value={row.musyrifId} onChange={(e) => {
                         const staf = stafList.find(s => s.id === e.target.value);
                         if (staf) setSheetAsrama(p => p.map(x => x.id===row.id?{...x,musyrifId:staf.id,musyrif:staf.nama}:x));
                       }}>
                         <option value="">Pilih Musyrif</option>
                         {stafList.filter(s => s.kategori.includes("Keasramaan")).map(s => (
                           <option key={s.id} value={s.id}>{s.nama}</option>
                         ))}
                       </select>
                     </td>
                     <td className="p-1">
                       <select className="w-full px-2 py-1.5 focus:ring-1 outline-none bg-transparent hover:bg-slate-50 rounded" value={row.jenisKelamin} onChange={(e) => setSheetAsrama(p => p.map(x => x.id===row.id?{...x,jenisKelamin:e.target.value as "L"|"P"}:x))}>
                         <option value="L">Putra (L)</option>
                         <option value="P">Putri (P)</option>
                       </select>
                     </td>
                     <td className="p-1"><button onClick={() => setSheetAsrama(p => p.filter(x => x.id !== row.id))} className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 className="h-4 w-4"/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pt-4 flex items-center justify-between">
            <Button variant="outline" onClick={() => {
               setSheetAsrama(p => [...p, { id: Date.now(), nama: "", musyrifId: "", musyrif: "", kapasitas: 30, jenisKelamin: "L" }]);
            }} className="text-blue-600 border-blue-200 bg-blue-50/50 hover:bg-blue-50">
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
