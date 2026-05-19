"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Plus,
  Users,
  Pencil,
  Save,
  PlusCircle,
  Trash2
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  halaqahData as initialHalaqah,
  santriData as initialSantri,
  stafData as globalStafData,
} from "@/lib/mock-data";
import { useData } from "@/lib/data-context";

export default function HalaqahPage() {
  const { santriList: santriList, setSantriList: setSantriList, halaqahList: halaqah, setHalaqahList: setHalaqah } = useData();
  
  // Halaqah Modal State
  const [selectedHalaqah, setSelectedHalaqah] = useState<typeof halaqah[0] | null>(null);
  const [santriSearch, setSantriSearch] = useState("");

  // Spreadsheet Modal States
  const [spreadsheetOpen, setSpreadsheetOpen] = useState(false);
  const [sheetHalaqah, setSheetHalaqah] = useState<typeof halaqah>([]);

  // Spreadsheet Handlers
  const handleOpenSpreadsheet = (addMode = false) => {
    let h = [...halaqah];

    if (addMode) {
      h.push({ id: Date.now(), nama: "Halaqah Baru", guruId: "", guru: "", jenisKelamin: "L", jumlahSantri: 0 });
    }

    setSheetHalaqah(h);
    setSpreadsheetOpen(true);
  };

  const saveSpreadsheetData = () => {
    // Temukan perubahan nama halaqah
    const nameChanges = new Map<string, string>();
    sheetHalaqah.forEach(newH => {
      const oldH = halaqah.find(h => h.id === newH.id);
      if (oldH && oldH.nama !== newH.nama) {
        nameChanges.set(oldH.nama, newH.nama);
      }
    });

    // Perbarui data santri jika nama halaqah berubah
    if (nameChanges.size > 0) {
      setSantriList(prev => prev.map(s => {
        if (nameChanges.has(s.halaqah)) {
          return { ...s, halaqah: nameChanges.get(s.halaqah)! };
        }
        return s;
      }));
    }

    // Hapus halaqah dari santri jika halaqah dihapus
    const remainingNames = new Set(sheetHalaqah.map(h => h.nama));
    const removedNames = halaqah
      .filter(h => !sheetHalaqah.some(sh => sh.id === h.id))
      .map(h => h.nama);
    if (removedNames.length > 0) {
      setSantriList(prev => prev.map(s => {
        if (removedNames.includes(s.halaqah)) {
          return { ...s, halaqah: "" };
        }
        return s;
      }));
    }

    setHalaqah(sheetHalaqah);
    setSpreadsheetOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Anggota Halaqah"
        description="Kelola daftar anggota untuk setiap halaqah."
      >
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => handleOpenSpreadsheet(false)}>
            <Pencil className="h-4 w-4" />
            Edit Data
          </Button>
          <Button size="sm" onClick={() => handleOpenSpreadsheet(true)}>
            <Plus className="h-4 w-4" />
            Tambah Halaqah
          </Button>
        </div>
      </PageHeader>

      <div
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          }}
        >
        {halaqah.map((h) => {
          const anggotaHalaqah = santriList.filter(s => s.halaqah === h.nama);
          const isPerempuan = h.jenisKelamin === "P";
          const cardBg = isPerempuan ? "bg-pink-50/60 border-pink-200" : "bg-blue-50/60 border-blue-200";
          const iconColor = isPerempuan ? "text-pink-500" : "text-blue-500";

          const countBg = isPerempuan 
            ? { background: "linear-gradient(135deg, #fce7f3, #fbcfe8)", color: "#be185d" }
            : { background: "linear-gradient(135deg, #dbeafe, #bfdbfe)", color: "#1d4ed8" };
          const guru = globalStafData.find(g => g.id === h.guruId);
          
          return (
            <div
              key={h.id}
              className={`content-card group ${cardBg}`}
              style={{ transition: "all 250ms ease", cursor: "pointer", display: "flex", flexDirection: "column" }}
              onClick={() => { setSelectedHalaqah(h); setSantriSearch(""); }}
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
                      <Users className={`h-4 w-4 ${iconColor}`} />
                      {guru ? `Halaqah ${guru.nama}` : h.nama || "Halaqah Tanpa Pengampu"}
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
                    <span style={{ fontWeight: 800, fontSize: "1.35rem", lineHeight: 1 }}>{anggotaHalaqah.length}</span>
                    <span style={{ fontWeight: 600, fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "0.15rem" }}>Santri</span>
                  </div>
                </div>

                <div style={{ flex: 1, marginBottom: "1.25rem" }}>
                  {anggotaHalaqah.length > 0 ? (
                    <ul style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {anggotaHalaqah.slice(0, 5).map((s, i) => (
                         <li key={s.id} style={{ fontSize: "0.8125rem", color: "hsl(220,20%,35%)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                           <span style={{ minWidth: "1.25rem", height: "1.25rem", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "hsl(220,20%,94%)", borderRadius: "0.25rem", fontSize: "0.65rem", fontWeight: 700, color: "hsl(220,25%,45%)" }}>{i + 1}</span>
                           <span style={{ fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.nama}</span>
                         </li>
                      ))}
                      {anggotaHalaqah.length > 5 && (
                        <li style={{ fontSize: "0.75rem", color: "hsl(220,30%,60%)", fontStyle: "italic", textAlign: "center", marginTop: "0.25rem" }}>
                          + {anggotaHalaqah.length - 5} santri lainnya
                        </li>
                      )}
                    </ul>
                  ) : (
                    <div style={{ padding: "1rem 0", fontSize: "0.8125rem", color: "hsl(220,10%,60%)", fontStyle: "italic", textAlign: "center", background: "hsl(220,20%,98%)", borderRadius: "0.5rem", border: "1px dashed hsl(220,15%,90%)" }}>
                      Belum ada anggota
                    </div>
                  )}
                </div>

                <div style={{ paddingTop: "0.75rem", borderTop: "1px dashed hsl(220,20%,90%)", marginTop: "auto" }}>
                  <p style={{ fontSize: "0.75rem", color: "hsl(220,50%,55%)", fontWeight: 600, textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.25rem" }}>
                    Kelola Anggota <Plus className="h-3 w-3" />
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SPREADSHEET MODAL */}
      <Modal
        isOpen={spreadsheetOpen}
        onClose={() => setSpreadsheetOpen(false)}
        title="Spreadsheet Edit: Halaqah"
        className="max-w-[80vw] w-full"
      >
        <div className="flex flex-col h-[70vh]">
          <div className="flex-1 overflow-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm whitespace-nowrap min-w-max">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm border-b border-slate-200">
                <tr>
                  <th className="p-2 font-semibold min-w-[250px]">Guru Pengampu</th>
                  <th className="p-2 font-semibold w-48">L/P</th>
                  <th className="p-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {sheetHalaqah.map((row) => (
                  <tr key={row.id}>
                     <td className="p-1">
                       <select className="w-full px-2 py-1.5 focus:ring-1 outline-none bg-transparent hover:bg-slate-50 rounded" value={row.guruId} onChange={(e) => {
                          const staf = globalStafData.find(s => s.id === e.target.value);
                          setSheetHalaqah(p => p.map(x => x.id===row.id?{...x,guruId:e.target.value, guru: staf?.nama || "", nama: staf ? `Halaqah ${staf.nama}` : "Halaqah Tanpa Pengampu"}:x));
                        }}>
                          <option value="">Pilih Pengampu</option>
                          {globalStafData.filter(s => s.kategori.includes("Pengajar")).map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
                        </select>
                     </td>
                     <td className="p-1">
                       <select className="w-full px-2 py-1.5 focus:ring-1 outline-none bg-transparent hover:bg-slate-50 rounded" value={row.jenisKelamin} onChange={(e) => setSheetHalaqah(p => p.map(x => x.id===row.id?{...x,jenisKelamin:e.target.value as "L"|"P"}:x))}>
                         <option value="L">Laki-laki (L)</option>
                         <option value="P">Perempuan (P)</option>
                       </select>
                     </td>
                     <td className="p-1"><button onClick={() => setSheetHalaqah(p => p.filter(x => x.id !== row.id))} className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 className="h-4 w-4"/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pt-4 flex items-center justify-between">
            <Button variant="outline" onClick={() => {
               const defaultGuru = globalStafData.find(s => s.kategori.includes("Pengajar"));
               setSheetHalaqah(p => [...p, { id: Date.now(), nama: defaultGuru ? `Halaqah ${defaultGuru.nama}` : "Halaqah Baru", guruId: defaultGuru?.id || "", guru: defaultGuru?.nama || "", jenisKelamin: "L", jumlahSantri: 0 }]);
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

      {/* MODAL ATUR SANTRI HALAQAH */}
      <Modal
        isOpen={!!selectedHalaqah}
        onClose={() => setSelectedHalaqah(null)}
        title={`Anggota Halaqah`}
        className="max-w-2xl w-full"
      >
        {selectedHalaqah && (() => {
          const anggota = santriList.filter(s => s.halaqah === selectedHalaqah.nama);
          const nonAnggota = santriList.filter(s => s.halaqah !== selectedHalaqah.nama && s.nama.toLowerCase().includes(santriSearch.toLowerCase())).slice(0, 5);

          return (
            <div className="flex flex-col gap-4">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex justify-between items-center mb-2">
                <div>
                  <h3 className="font-bold text-slate-800 text-base mb-1">Pengampu: {globalStafData.find(g => g.id === selectedHalaqah.guruId)?.nama || selectedHalaqah.guruId || "Belum Ada Pengampu"}</h3>
                  <p className="text-sm text-slate-500">Kelola daftar anggota halaqah.</p>
                </div>
              </div>

              {/* Tambah Santri */}
              <div className="border border-slate-200 rounded-lg p-3">
                <h4 className="text-sm font-semibold text-slate-800 mb-2">Tambah Santri ke Halaqah</h4>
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
                          <p className="text-xs text-slate-500">{s.kelas} • Asrama {s.asrama}</p>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            setSantriList(prev => prev.map(x =>
                              x.id === s.id ? { ...x, halaqah: selectedHalaqah.nama } : x
                            ));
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
                <h4 className="text-sm font-semibold text-slate-800 mb-2 mt-2">Daftar Anggota Saat Ini</h4>
                {anggota.length === 0 ? (
                  <div className="text-center p-6 border border-dashed border-slate-300 rounded-lg text-slate-500 bg-slate-50">
                    Belum ada santri di halaqah ini.
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-[40vh] overflow-y-auto bg-white">
                    {anggota.map((s, index) => (
                      <div key={s.id} className="flex justify-between items-center p-3 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="text-slate-400 text-sm font-medium w-5">{index + 1}.</span>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{s.nama}</p>
                            <p className="text-xs text-slate-500">{s.kelas} • {s.asrama}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setSantriList(prev => prev.map(x =>
                              x.id === s.id ? { ...x, halaqah: "" } : x
                            ));
                          }}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-md transition-colors border border-transparent hover:border-red-100"
                          title="Keluarkan dari Halaqah"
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

    </div>
  );
}
