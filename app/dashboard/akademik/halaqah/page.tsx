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
  const [activeTab, setActiveTab] = useState<"anggota" | "catatan">("anggota");
  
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
      h.push({ id: Date.now(), nama: `Halaqah ${h.length + 1}`, guruId: "", guru: "", jenisKelamin: "L", jumlahSantri: 0 });
    }

    setSheetHalaqah(h);
    setSpreadsheetOpen(true);
  };

  const saveSpreadsheetData = () => {
    setHalaqah(sheetHalaqah);
    setSpreadsheetOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Data Halaqah"
        description="Kelola halaqah santri."
      >
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-100 p-1 rounded-md border border-slate-200">
            <button
              onClick={() => setActiveTab("anggota")}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${
                activeTab === "anggota" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Data Anggota
            </button>
            <button
              onClick={() => setActiveTab("catatan")}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${
                activeTab === "catatan" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Catatan Hafalan
            </button>
          </div>
          {activeTab === "anggota" && (
            <>
              <Button variant="outline" size="sm" onClick={() => handleOpenSpreadsheet(false)}>
                <Pencil className="h-4 w-4" />
                Edit Data
              </Button>
              <Button size="sm" onClick={() => handleOpenSpreadsheet(true)}>
                <Plus className="h-4 w-4" />
                Tambah Halaqah
              </Button>
            </>
          )}
        </div>
      </PageHeader>

      {activeTab === "catatan" ? (
        <CatatanHafalanView santriList={santriList} halaqahData={halaqah} />
      ) : (
        <div
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          }}
        >
        {halaqah.filter((h) => globalStafData.some((staf) => staf.id === h.guruId)).map((h) => {
          const anggotaHalaqah = santriList.filter(s => s.halaqah === h.nama);
          
          return (
            <div
              key={h.id}
              className={`content-card group ${h.jenisKelamin === "P" ? "bg-pink-50/50 border-pink-200" : "bg-blue-50/50 border-blue-200"}`}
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
                      <Users className="h-4 w-4 text-blue-600" />
                      {h.nama || "Halaqah Tanpa Nama"}
                    </p>
                    <p style={{ fontSize: "0.75rem", color: "hsl(220,10%,55%)", marginTop: "0.5rem", fontWeight: 500 }}>
                      {anggotaHalaqah.length} Anggota Terdaftar
                    </p>
                  </div>
                </div>

                <div style={{ flex: 1, marginBottom: "1.25rem" }}>
                  {anggotaHalaqah.length > 0 ? (
                    <ul style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {anggotaHalaqah.map((s, i) => (
                         <li key={s.id} style={{ fontSize: "0.8125rem", color: "hsl(220,20%,35%)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                           <span style={{ minWidth: "1.25rem", height: "1.25rem", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "hsl(220,20%,94%)", borderRadius: "0.25rem", fontSize: "0.65rem", fontWeight: 700, color: "hsl(220,25%,45%)" }}>{i + 1}</span>
                           <span style={{ fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.nama}</span>
                         </li>
                      ))}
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
      )}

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
                  <th className="p-2 font-semibold w-64">Nama Halaqah</th>
                  <th className="p-2 font-semibold w-64">Guru Pengampu</th>
                  <th className="p-2 font-semibold w-48">L/P</th>
                  <th className="p-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {sheetHalaqah.map((row) => (
                  <tr key={row.id}>
                     <td className="p-1"><input className="w-full px-2 py-1.5 focus:ring-1 outline-none bg-transparent hover:bg-slate-50 rounded" value={row.nama} onChange={(e) => setSheetHalaqah(p => p.map(x => x.id===row.id?{...x,nama:e.target.value}:x))} /></td>
                     <td className="p-1">
                       <select className="w-full px-2 py-1.5 focus:ring-1 outline-none bg-transparent hover:bg-slate-50 rounded" value={row.guruId} onChange={(e) => setSheetHalaqah(p => p.map(x => x.id===row.id?{...x,guruId:e.target.value}:x))}>
                         {globalStafData.filter(s => s.kategori === "Pengajar" || s.jabatan.toLowerCase().includes("tahfizh")).map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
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
               const defaultGuruId = globalStafData.find(s => s.kategori === "Pengajar" || s.jabatan.toLowerCase().includes("tahfizh"))?.id || "";
               setSheetHalaqah(p => [...p, { id: Date.now(), nama: `Halaqah ${p.length + 1}`, guruId: defaultGuruId, guru: "", jenisKelamin: "L", jumlahSantri: 0 }]);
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

function CatatanHafalanView({ santriList, halaqahData }: { santriList: typeof initialSantri, halaqahData: typeof initialHalaqah }) {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedHalaqah, setSelectedHalaqah] = useState<string>(halaqahData[0]?.nama || "");

  // Mock state for hafalan (In a real app, this would come from a backend)
  const [hafalanRecords, setHafalanRecords] = useState<Record<string, { surah: string, ayat: string, nilai: string, keterangan: string }>>({});

  const filteredSantri = santriList.filter(s => s.halaqah === selectedHalaqah);

  const handleUpdateRecord = (santriId: string, field: string, value: string) => {
    const key = `${selectedDate}-${santriId}`;
    setHafalanRecords(prev => ({
      ...prev,
      [key]: {
        ...(prev[key] || { surah: "", ayat: "", nilai: "", keterangan: "" }),
        [field]: value
      }
    }));
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between md:items-center">
        <h2 className="font-semibold text-slate-800">Catatan Setoran Hafalan</h2>
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <select
            value={selectedHalaqah}
            onChange={(e) => setSelectedHalaqah(e.target.value)}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">Pilih Halaqah</option>
            {halaqahData.map(h => (
              <option key={h.id} value={h.nama}>{h.nama}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm whitespace-nowrap min-w-max">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3 font-semibold text-slate-700 w-12 text-center">No</th>
              <th className="p-3 font-semibold text-slate-700 w-48">Nama Santri</th>
              <th className="p-3 font-semibold text-slate-700 w-48">Nama Surah / Juz</th>
              <th className="p-3 font-semibold text-slate-700 w-32">Ayat / Halaman</th>
              <th className="p-3 font-semibold text-slate-700 w-24">Nilai</th>
              <th className="p-3 font-semibold text-slate-700">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredSantri.length > 0 ? (
              filteredSantri.map((santri, index) => {
                const recordKey = `${selectedDate}-${santri.id}`;
                const record = hafalanRecords[recordKey] || { surah: "", ayat: "", nilai: "", keterangan: "" };
                
                return (
                  <tr key={santri.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 text-center text-slate-500">{index + 1}</td>
                    <td className="p-3 font-medium text-slate-800">{santri.nama}</td>
                    <td className="p-2">
                      <input
                        type="text"
                        placeholder="Al-Baqarah"
                        value={record.surah}
                        onChange={(e) => handleUpdateRecord(santri.id, 'surah', e.target.value)}
                        className="w-full px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        placeholder="1-5"
                        value={record.ayat}
                        onChange={(e) => handleUpdateRecord(santri.id, 'ayat', e.target.value)}
                        className="w-full px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={record.nilai}
                        onChange={(e) => handleUpdateRecord(santri.id, 'nilai', e.target.value)}
                        className="w-full px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all"
                      >
                        <option value="">-</option>
                        <option value="Jayyid Jiddan">Jayyid Jiddan</option>
                        <option value="Jayyid">Jayyid</option>
                        <option value="Maqbul">Maqbul</option>
                        <option value="Mengulang">Mengulang</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        placeholder="Catatan..."
                        value={record.keterangan}
                        onChange={(e) => handleUpdateRecord(santri.id, 'keterangan', e.target.value)}
                        className="w-full px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all"
                      />
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500 italic">
                  {selectedHalaqah ? "Belum ada santri di halaqah ini." : "Pilih halaqah terlebih dahulu."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {filteredSantri.length > 0 && (
        <div className="p-4 border-t border-slate-100 flex justify-end bg-slate-50/50">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Save className="h-4 w-4 mr-2" />
            Simpan Catatan Hafalan
          </Button>
        </div>
      )}
    </div>
  );
}
