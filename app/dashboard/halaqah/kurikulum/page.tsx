"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { quranSurahs } from "@/lib/quran-surahs";
import { useHalaqah } from "@/lib/halaqah-store";
import { kelasData, type TargetHafalan } from "@/lib/mock-data";
import { useData } from "@/lib/data-context";

export default function KurikulumHalaqahPage() {
  const { targets, updateTarget, deleteTarget } = useHalaqah();
  const { kelasList } = useData();

  const [activeTab, setActiveTab] = useState<"quran" | "hadis" | "mutun">("quran");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{
    jenjang: string; kelas: string; semester: number; juz: number; surahIds: number[];
  }>({ jenjang: "", kelas: "", semester: 1, juz: 30, surahIds: [] });

  const surahName = (id: number) => quranSurahs.find((s) => s.id === id)?.name ?? `#${id}`;

  const handleStartEdit = (item: TargetHafalan) => {
    setEditingId(item.id);
    setEditForm({ jenjang: item.jenjang, kelas: item.kelas, semester: item.semester, juz: item.juz, surahIds: [...item.surahIds] });
  };

  const handleSaveEdit = () => {
    if (editingId === null) return;
    updateTarget(editingId, editForm);
    setEditingId(null);
  };

  // ── Quran table ──────────────────────────────────────────
  const renderQuranTable = () => (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col mt-4">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between md:items-center">
        <h2 className="font-semibold text-slate-800">Target Hafalan Al-Qur&apos;an</h2>
        <p className="text-xs text-slate-500">
          Perubahan di sini otomatis tercermin di <span className="font-semibold text-blue-600">Catatan Hafalan → Dasbor</span>.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm whitespace-nowrap min-w-max">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3 font-semibold text-slate-700 w-12 text-center">No</th>
              <th className="p-3 font-semibold text-slate-700">Jenjang</th>
              <th className="p-3 font-semibold text-slate-700">Kelas</th>
              <th className="p-3 font-semibold text-slate-700 text-center">Semester</th>
              <th className="p-3 font-semibold text-slate-700 text-center">Juz</th>
              <th className="p-3 font-semibold text-slate-700">Surah</th>
              <th className="p-3 font-semibold text-slate-700 w-24 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {targets.map((item, index) => {
              const isEditing = editingId === item.id;
              if (isEditing) {
                return (
                  <tr key={item.id} className="bg-blue-50/60">
                    <td className="p-3 text-center text-slate-500">{index + 1}</td>
                    <td className="p-2">
                      <select value={editForm.jenjang} onChange={(e) => setEditForm(f => ({ ...f, jenjang: e.target.value }))}
                        className="w-full px-2 py-1.5 text-sm border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                        <option value="SMP">SMP</option>
                        <option value="SMA">SMA</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <select value={editForm.kelas}
                        onChange={(e) => {
                          const selected = kelasList.find(k => k.nama === e.target.value);
                          setEditForm(f => ({ ...f, kelas: e.target.value, jenjang: selected?.jenjang ?? f.jenjang }));
                        }}
                        className="w-full px-2 py-1.5 text-sm border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                        <option value="">Pilih Kelas</option>
                        {kelasList.filter(k => !editForm.jenjang || k.jenjang === editForm.jenjang).map((k) => (
                          <option key={k.id} value={k.nama}>{k.nama}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2">
                      <select value={editForm.semester} onChange={(e) => setEditForm(f => ({ ...f, semester: parseInt(e.target.value) }))}
                        className="w-full px-2 py-1.5 text-sm border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                        <option value={1}>1</option>
                        <option value={2}>2</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input type="number" min={1} max={30} value={editForm.juz}
                        onChange={(e) => setEditForm(f => ({ ...f, juz: parseInt(e.target.value) || 1 }))}
                        className="w-16 px-2 py-1.5 text-sm border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-center" />
                    </td>
                    <td className="p-2 text-xs text-slate-500">{editForm.surahIds.length} surah</td>
                    <td className="p-3">
                      <div className="flex justify-center gap-1">
                        <button onClick={handleSaveEdit} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded transition-colors" title="Simpan">
                          <Check className="h-4 w-4" />
                        </button>
                        <button onClick={() => setEditingId(null)} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded transition-colors" title="Batal">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }
              return (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-3 text-center text-slate-500">{index + 1}</td>
                  <td className="p-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">{item.jenjang}</span>
                  </td>
                  <td className="p-3 font-medium text-slate-800">{item.kelas}</td>
                  <td className="p-3 text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${item.semester === 1 ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200"}`}>
                      {item.semester}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-sm border border-indigo-100">{item.juz}</span>
                  </td>
                  <td className="p-3 text-slate-600 max-w-xs">
                    <div className="flex flex-wrap gap-1">
                      {item.surahIds.length <= 6 ? (
                        item.surahIds.map((sid) => (
                          <span key={sid} className="inline-block px-1.5 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">{surahName(sid)}</span>
                        ))
                      ) : (
                        <>
                          <span className="text-xs text-slate-500 font-medium">{surahName(item.surahIds[0])} — {surahName(item.surahIds[item.surahIds.length - 1])}</span>
                          <span className="text-[10px] text-slate-400 ml-1">({item.surahIds.length} surah)</span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-center gap-1">
                      <button onClick={() => handleStartEdit(item)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Edit">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => deleteTarget(item.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors" title="Hapus">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {targets.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-slate-500 italic">Belum ada data target hafalan.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  // ── Hadis / Mutun ────────────────────────────────────────
  const [kurikulumHadis] = useState([
    { id: 1, nama: "Arba'in Nawawi", target: "42 Hadis", satuan: "Hadis" },
    { id: 2, nama: "Umdatul Ahkam", target: "100 Hadis", satuan: "Hadis" },
  ]);
  const [kurikulumMutun] = useState([
    { id: 1, nama: "Tuhfatul Athfal", target: "61 Bait", satuan: "Bait" },
    { id: 2, nama: "Al-Jazariyah", target: "109 Bait", satuan: "Bait" },
  ]);

  const renderSimpleTable = (data: { id: number; nama: string; target: string; satuan: string }[], program: string) => (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col mt-4">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between md:items-center">
        <h2 className="font-semibold text-slate-800">Daftar Materi {program}</h2>
        <Button size="sm"><Plus className="h-4 w-4 mr-1" />Tambah Materi</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm whitespace-nowrap min-w-max">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3 font-semibold text-slate-700 w-12 text-center">No</th>
              <th className="p-3 font-semibold text-slate-700">Nama Materi / Target</th>
              <th className="p-3 font-semibold text-slate-700">Besaran Target</th>
              <th className="p-3 font-semibold text-slate-700">Satuan</th>
              <th className="p-3 font-semibold text-slate-700 w-24 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((item, index) => (
              <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="p-3 text-center text-slate-500">{index + 1}</td>
                <td className="p-3 font-medium text-slate-800">{item.nama}</td>
                <td className="p-3 text-slate-600">{item.target}</td>
                <td className="p-3 text-slate-600">{item.satuan}</td>
                <td className="p-3">
                  <div className="flex justify-center gap-2">
                    <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil className="h-4 w-4" /></button>
                    <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader title="Target Halaqah" description="Konfigurasi target dan materi halaqah untuk Al-Qur'an, Hadis, dan Mutun." />

      <div className="flex items-center gap-4 mb-4">
        <div className="flex bg-slate-100 p-1 rounded-md border border-slate-200">
          {(["quran", "hadis", "mutun"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium rounded-sm transition-all ${activeTab === tab ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
              {tab === "quran" ? "Al-Qur'an" : tab === "hadis" ? "Hadis" : "Mutun"}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "quran" && renderQuranTable()}
      {activeTab === "hadis" && renderSimpleTable(kurikulumHadis, "Hadis")}
      {activeTab === "mutun" && renderSimpleTable(kurikulumMutun, "Mutun")}
    </div>
  );
}
