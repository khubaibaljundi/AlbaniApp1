"use client";

import React, { useState } from "react";
import {
  Users,
  Plus,
  Trash2,
  GraduationCap,
  Pencil,
  Save,
  PlusCircle
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useData } from "@/lib/data-context";

export default function AnggotaKelasPage() {
  const { santriList, setSantriList, kelasList, setKelasList } = useData();

  const [selectedKelas, setSelectedKelas] = useState<typeof kelasList[0] | null>(null);
  const [santriSearch, setSantriSearch] = useState("");

  const [spreadsheetOpen, setSpreadsheetOpen] = useState(false);
  const [sheetKelas, setSheetKelas] = useState<typeof kelasList>([]);

  const handleOpenSpreadsheet = (addMode = false) => {
    let k = [...kelasList];
    if (addMode) {
      const nextId = k.length + 1;
      k.push({ id: Date.now(), nama: `${nextId}C`, jenjang: "SMP", jenisKelamin: "Campuran", tingkat: 1 });
    }
    setSheetKelas(k);
    setSpreadsheetOpen(true);
  };

  const saveSpreadsheetData = () => {
    // Temukan perubahan nama kelas
    const nameChanges = new Map<string, string>();
    sheetKelas.forEach(newK => {
      const oldK = kelasList.find(k => k.id === newK.id);
      if (oldK && oldK.nama !== newK.nama) {
        nameChanges.set(oldK.nama, newK.nama);
      }
    });

    // Perbarui data santri jika nama kelas berubah
    if (nameChanges.size > 0) {
      setSantriList(prev => prev.map(s => {
        if (nameChanges.has(s.kelas)) {
          return { ...s, kelas: nameChanges.get(s.kelas)! };
        }
        return s;
      }));
    }

    // Hapus kelas dari santri jika kelas dihapus
    const removedNames = kelasList
      .filter(k => !sheetKelas.some(sk => sk.id === k.id))
      .map(k => k.nama);
    if (removedNames.length > 0) {
      setSantriList(prev => prev.map(s => {
        if (removedNames.includes(s.kelas)) {
          return { ...s, kelas: "" };
        }
        return s;
      }));
    }

    setKelasList(sheetKelas);
    setSpreadsheetOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Anggota Kelas"
        description="Kelola daftar anggota untuk setiap kelas."
      >
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => handleOpenSpreadsheet(false)}>
            <Pencil className="h-4 w-4 mr-2" />
            Edit Data
          </Button>
          <Button size="sm" onClick={() => handleOpenSpreadsheet(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Kelas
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
        {kelasList.map((k) => {
          const anggotaKelas = santriList.filter(s => s.kelas === k.nama);
          
          return (
            <div
              key={k.id}
              className={`content-card group ${k.jenisKelamin === "P" ? "bg-pink-50/50 border-pink-200" : k.jenisKelamin === "L" ? "bg-blue-50/50 border-blue-200" : "bg-emerald-50/50 border-emerald-200"}`}
              style={{ transition: "all 250ms ease", cursor: "pointer", display: "flex", flexDirection: "column" }}
              onClick={() => { setSelectedKelas(k); setSantriSearch(""); }}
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
                      <GraduationCap className="h-4 w-4 text-blue-600" />
                      Kelas {k.nama}
                    </p>
                    <p style={{ fontSize: "0.75rem", color: "hsl(220,10%,55%)", marginTop: "0.5rem", fontWeight: 500 }}>
                      {anggotaKelas.length} Santri • {k.jenjang} • {k.jenisKelamin === "L" ? "Putra" : k.jenisKelamin === "P" ? "Putri" : "Campuran"}
                    </p>
                  </div>
                </div>

                <div style={{ flex: 1, marginBottom: "1.25rem" }}>
                  {anggotaKelas.length > 0 ? (
                    <ul style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {anggotaKelas.slice(0, 5).map((s, i) => (
                         <li key={s.id} style={{ fontSize: "0.8125rem", color: "hsl(220,20%,35%)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                           <span style={{ minWidth: "1.25rem", height: "1.25rem", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "hsl(220,20%,94%)", borderRadius: "0.25rem", fontSize: "0.65rem", fontWeight: 700, color: "hsl(220,25%,45%)" }}>{i + 1}</span>
                           <span style={{ fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.nama}</span>
                         </li>
                      ))}
                      {anggotaKelas.length > 5 && (
                        <li style={{ fontSize: "0.75rem", color: "hsl(220,30%,60%)", fontStyle: "italic", textAlign: "center", marginTop: "0.25rem" }}>
                          + {anggotaKelas.length - 5} santri lainnya
                        </li>
                      )}
                    </ul>
                  ) : (
                    <div style={{ padding: "1rem 0", fontSize: "0.8125rem", color: "hsl(220,10%,60%)", fontStyle: "italic", textAlign: "center", background: "hsl(220,20%,98%)", borderRadius: "0.5rem", border: "1px dashed hsl(220,15%,90%)" }}>
                      Belum ada anggota kelas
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

      {/* MODAL ATUR SANTRI KELAS */}
      <Modal
        isOpen={!!selectedKelas}
        onClose={() => setSelectedKelas(null)}
        title={`Anggota Kelas ${selectedKelas?.nama}`}
        className="max-w-2xl w-full"
      >
        {selectedKelas && (() => {
          const anggota = santriList.filter(s => s.kelas === selectedKelas.nama);
          const nonAnggota = santriList.filter(s => s.kelas !== selectedKelas.nama && s.nama.toLowerCase().includes(santriSearch.toLowerCase())).slice(0, 5);

          return (
            <div className="flex flex-col gap-4">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex justify-between items-center mb-2">
                <div>
                  <h3 className="font-bold text-slate-800 text-base mb-1">Kelas {selectedKelas.nama} ({selectedKelas.jenjang})</h3>
                  <p className="text-sm text-slate-500">Kelola daftar santri untuk kelas ini.</p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                    {anggota.length} Santri
                  </span>
                </div>
              </div>

              {/* Tambah Santri */}
              <div className="border border-slate-200 rounded-lg p-3">
                <h4 className="text-sm font-semibold text-slate-800 mb-2">Tambah Santri ke Kelas</h4>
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
                          <p className="text-xs text-slate-500">Saat ini: Kelas {s.kelas || "Belum ada"} • Asrama {s.asrama}</p>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            setSantriList(prev => prev.map(x =>
                              x.id === s.id ? { ...x, kelas: selectedKelas.nama } : x
                            ));
                            setSantriSearch("");
                          }}
                          className="h-7 text-xs bg-white"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Pindahkan
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                {santriSearch && nonAnggota.length === 0 && (
                  <p className="text-xs text-slate-500 py-3 text-center bg-slate-50 rounded border border-slate-100">Tidak ada santri ditemukan yang cocok.</p>
                )}
              </div>

              {/* Daftar Anggota */}
              <div>
                <h4 className="text-sm font-semibold text-slate-800 mb-2 mt-2">Daftar Santri Kelas Ini</h4>
                {anggota.length === 0 ? (
                  <div className="text-center p-6 border border-dashed border-slate-300 rounded-lg text-slate-500 bg-slate-50">
                    Belum ada santri di kelas ini.
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-[40vh] overflow-y-auto bg-white">
                    {anggota.map((s, index) => (
                      <div key={s.id} className="flex justify-between items-center p-3 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="text-slate-400 text-sm font-medium w-5">{index + 1}.</span>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{s.nama}</p>
                            <p className="text-xs text-slate-500">Asrama {s.asrama}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setSantriList(prev => prev.map(x =>
                              x.id === s.id ? { ...x, kelas: "" } : x
                            ));
                          }}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-md transition-colors border border-transparent hover:border-red-100"
                          title="Keluarkan dari Kelas"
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

      {/* SPREADSHEET MODAL */}
      <Modal
        isOpen={spreadsheetOpen}
        onClose={() => setSpreadsheetOpen(false)}
        title="Spreadsheet Edit: Data Kelas"
        className="max-w-[80vw] w-full"
      >
        <div className="flex flex-col h-[70vh]">
          <div className="flex-1 overflow-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm whitespace-nowrap min-w-max">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm border-b border-slate-200">
                <tr>
                  <th className="p-2 font-semibold w-48">Nama Kelas</th>
                  <th className="p-2 font-semibold w-48">Jenjang</th>
                  <th className="p-2 font-semibold w-48">L/P/Campuran</th>
                  <th className="p-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {sheetKelas.map((row) => (
                  <tr key={row.id}>
                     <td className="p-1"><input className="w-full px-2 py-1.5 focus:ring-1 outline-none bg-transparent hover:bg-slate-50 rounded" value={row.nama} onChange={(e) => setSheetKelas(p => p.map(x => x.id===row.id?{...x,nama:e.target.value}:x))} /></td>
                     <td className="p-1">
                       <input type="text" className="w-full px-2 py-1.5 focus:ring-1 outline-none bg-transparent hover:bg-slate-50 rounded" value={row.jenjang} onChange={(e) => setSheetKelas(p => p.map(x => x.id===row.id?{...x,jenjang:e.target.value}:x))} />
                     </td>
                     <td className="p-1">
                       <select className="w-full px-2 py-1.5 focus:ring-1 outline-none bg-transparent hover:bg-slate-50 rounded" value={row.jenisKelamin} onChange={(e) => setSheetKelas(p => p.map(x => x.id===row.id?{...x,jenisKelamin:e.target.value as "L"|"P"|"Campuran"}:x))}>
                         <option value="L">Putra (L)</option>
                         <option value="P">Putri (P)</option>
                         <option value="Campuran">Campuran</option>
                       </select>
                     </td>
                     <td className="p-1"><button onClick={() => setSheetKelas(p => p.filter(x => x.id !== row.id))} className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 className="h-4 w-4"/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pt-4 flex items-center justify-between">
            <Button variant="outline" onClick={() => {
               const nextId = sheetKelas.length + 1;
               setSheetKelas(p => [...p, { id: Date.now(), nama: `${nextId}C`, jenjang: "SMP", jenisKelamin: "Campuran", tingkat: 1 }]);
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
