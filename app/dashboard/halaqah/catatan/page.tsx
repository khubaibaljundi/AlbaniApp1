"use client";

import React, { useState, useMemo } from "react";
import { Save, BarChart3, Table2, TrendingUp, Target, BookOpen, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { calculatePages } from "@/lib/quran-utils";
import { quranSurahs } from "@/lib/quran-surahs";
import { halaqahData, santriData, stafData } from "@/lib/mock-data";
import { useHalaqah, type HafalanRecord } from "@/lib/halaqah-store";

const BAR_COLORS = [
  "hsl(215,85%,55%)", "hsl(165,70%,42%)", "hsl(340,72%,55%)", "hsl(45,90%,50%)",
  "hsl(270,60%,55%)", "hsl(195,80%,45%)", "hsl(15,80%,55%)", "hsl(130,55%,45%)",
];

const EMPTY_RECORD = (santriId: string, tanggal: string): HafalanRecord => ({
  santriId, tanggal, jenisSetoran: "", awalSurah: "", awalAyat: "",
  posisiAwal: "", akhirSurah: "", akhirAyat: "", posisiAkhir: "", halaman: 0, catatan: "",
});

export default function CatatanHafalanPage() {
  const { targets, upsertRecord, getRecord, availableDates, kelasProgress, totalTransactions, totalPages, avgPct } = useHalaqah();

  const [viewMode, setViewMode] = useState<"table" | "chart">("table");
  const [selectedDate, setSelectedDate] = useState<string>(
    () => availableDates[0] ?? new Date().toISOString().split("T")[0]
  );
  const [selectedHalaqah, setSelectedHalaqah] = useState<string>(halaqahData[0]?.nama ?? "");

  // Local draft edits (not yet committed to store)
  const [drafts, setDrafts] = useState<Record<string, HafalanRecord>>({});
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());

  const filteredSantri = useMemo(
    () => santriData.filter((s) => s.halaqah === selectedHalaqah),
    [selectedHalaqah]
  );

  const currentHalaqahObj = halaqahData.find((h) => h.nama === selectedHalaqah);
  const guruObj = currentHalaqahObj ? stafData.find((s) => s.id === currentHalaqahObj.guruId) : null;
  const pengampuName = guruObj?.nama ?? "-";

  // Merge store records with local drafts for display
  const getDisplayRecord = (santriId: string): HafalanRecord => {
    const key = `${santriId}__${selectedDate}`;
    if (drafts[key]) return drafts[key];
    return getRecord(santriId, selectedDate) ?? EMPTY_RECORD(santriId, selectedDate);
  };

  const updateDraft = (santriId: string, field: keyof HafalanRecord, value: string | number) => {
    const key = `${santriId}__${selectedDate}`;
    setDrafts((prev) => ({
      ...prev,
      [key]: { ...(prev[key] ?? getDisplayRecord(santriId)), [field]: value },
    }));
    // Remove saved indicator when editing
    setSavedKeys((prev) => { const s = new Set(prev); s.delete(key); return s; });
  };

  // Commit drafts to shared store
  const handleSave = () => {
    const newSaved = new Set(savedKeys);
    for (const [key, rec] of Object.entries(drafts)) {
      if (rec.jenisSetoran) {
        // recalc pages if Quran
        const halaman =
          rec.jenisSetoran === "Quran" && rec.awalSurah && rec.awalAyat && rec.akhirSurah && rec.akhirAyat
            ? calculatePages(+rec.awalSurah, +rec.awalAyat, +rec.akhirSurah, +rec.akhirAyat)
            : rec.halaman;
        upsertRecord({ ...rec, halaman });
        newSaved.add(key);
      }
    }
    setDrafts({});
    setSavedKeys(newSaved);
  };

  // Sort: santri with data first
  const orderedSantri = useMemo(() => {
    const withData = filteredSantri.filter((s) => {
      const r = getDisplayRecord(s.id);
      return r.jenisSetoran !== "";
    });
    const without = filteredSantri.filter((s) => {
      const r = getDisplayRecord(s.id);
      return r.jenisSetoran === "";
    });
    return [...withData, ...without];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredSantri, selectedDate, drafts]);

  const hasDrafts = Object.keys(drafts).some((k) => drafts[k].jenisSetoran);

  // ── Dashboard ──────────────────────────────────────────────
  const renderDashboard = () => (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm mt-4 p-6 space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <DashboardCard icon={Target} label="Total Target" value={`${targets.length}`} sub="konfigurasi" color="hsl(215,85%,55%)" />
        <DashboardCard icon={BookOpen} label="Transaksi" value={`${totalTransactions}`} sub="setoran" color="hsl(165,70%,42%)" />
        <DashboardCard icon={TrendingUp} label="Rata-rata" value={`${avgPct}%`} sub="pencapaian" color="hsl(340,72%,55%)" />
        <DashboardCard icon={BarChart3} label="Total Halaman" value={`${totalPages}`} sub="disetorkan" color="hsl(45,90%,50%)" />
      </div>

      {/* Bar Chart */}
      <div>
        <h3 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-blue-600" />
          Pencapaian Hafalan per Kelas
        </h3>
        <p className="text-xs text-slate-500 mb-5">
          Persentase rata-rata pencapaian target surah per kelas. Data diperbarui otomatis saat catatan disimpan.
        </p>
        <div className="space-y-3">
          {kelasProgress.map((kp, idx) => (
            <div key={kp.kelas} className="group">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800">Kelas {kp.kelas}</span>
                  <span className="text-[10px] font-medium text-slate-400">
                    Juz {kp.juz.join(", ")} • {kp.jumlahSantri} santri
                  </span>
                </div>
                <span className="text-sm font-bold" style={{ color: BAR_COLORS[idx % BAR_COLORS.length] }}>{kp.avgPct}%</span>
              </div>
              <div className="relative h-8 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                <div
                  className="absolute inset-y-0 left-0 rounded-lg transition-all duration-700 ease-out flex items-center justify-end pr-2"
                  style={{ width: `${Math.max(kp.avgPct, 2)}%`, background: `linear-gradient(90deg, ${BAR_COLORS[idx % BAR_COLORS.length]}cc, ${BAR_COLORS[idx % BAR_COLORS.length]})` }}
                >
                  {kp.avgPct >= 15 && <span className="text-[10px] font-bold text-white drop-shadow-sm">{kp.totalPages} hlm</span>}
                </div>
                {kp.avgPct < 15 && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">{kp.totalPages} hlm</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Table */}
      <div>
        <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
          <Table2 className="h-4 w-4 text-emerald-600" />
          Ringkasan Pencapaian
        </h3>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-sm whitespace-nowrap min-w-max">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-2.5 font-semibold text-slate-700">Kelas</th>
                <th className="p-2.5 font-semibold text-slate-700 text-center">Juz Target</th>
                <th className="p-2.5 font-semibold text-slate-700 text-center">Santri</th>
                <th className="p-2.5 font-semibold text-slate-700 text-center">Target Surah</th>
                <th className="p-2.5 font-semibold text-slate-700 text-center">Tercapai (Surah)</th>
                <th className="p-2.5 font-semibold text-slate-700 text-center">Total Halaman</th>
                <th className="p-2.5 font-semibold text-slate-700 text-center">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {kelasProgress.map((kp, idx) => (
                <tr key={kp.kelas} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-2.5 font-medium text-slate-800">{kp.kelas}</td>
                  <td className="p-2.5 text-center text-slate-600">{kp.juz.join(", ")}</td>
                  <td className="p-2.5 text-center text-slate-600">{kp.jumlahSantri}</td>
                  <td className="p-2.5 text-center text-slate-600">{kp.targetSurahs}</td>
                  <td className="p-2.5 text-center font-semibold" style={{ color: BAR_COLORS[idx % BAR_COLORS.length] }}>{kp.totalDeposited}</td>
                  <td className="p-2.5 text-center text-slate-600">{kp.totalPages}</td>
                  <td className="p-2.5 text-center">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${kp.avgPct >= 80 ? "bg-emerald-50 text-emerald-700" : kp.avgPct >= 50 ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-600"}`}>
                      {kp.avgPct}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ── Table view ─────────────────────────────────────────────
  const renderTable = () => (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
      {/* Controls */}
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between md:items-center">
        <h2 className="font-semibold text-slate-800">Catatan Setoran Hafalan</h2>
        <div className="flex items-center gap-3 flex-wrap">
          <select value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20">
            {availableDates.map((d) => <option key={d} value={d}>{d}</option>)}
            {!availableDates.includes(selectedDate) && <option value={selectedDate}>{selectedDate}</option>}
          </select>
          <input type="date" value={selectedDate.includes("T") ? selectedDate : selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            title="Pilih tanggal baru" />
          <select value={selectedHalaqah} onChange={(e) => setSelectedHalaqah(e.target.value)}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20">
            <option value="">Pilih Halaqah</option>
            {halaqahData.map((h) => <option key={h.id} value={h.nama}>{h.nama}</option>)}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm whitespace-nowrap min-w-max">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3 font-semibold text-slate-700 w-12 text-center">No</th>
              <th className="p-3 font-semibold text-slate-700 w-48">Nama Santri</th>
              <th className="p-3 font-semibold text-slate-700 w-48">Pengampu</th>
              <th className="p-3 font-semibold text-slate-700 w-32">Jenis Setoran</th>
              <th className="p-3 font-semibold text-slate-700 w-40">Tanggal</th>
              <th className="p-3 font-semibold text-slate-700 w-52">Posisi Awal</th>
              <th className="p-3 font-semibold text-slate-700 w-52">Posisi Akhir</th>
              <th className="p-3 font-semibold text-slate-700 w-20 text-center">Hlm</th>
              <th className="p-3 font-semibold text-slate-700">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orderedSantri.length > 0 ? orderedSantri.map((santri, index) => {
              const rec = getDisplayRecord(santri.id);
              const key = `${santri.id}__${selectedDate}`;
              const isSaved = savedKeys.has(key);
              const isDraft = !!drafts[key];
              const hasData = rec.jenisSetoran !== "";

              return (
                <tr key={santri.id} className={`hover:bg-slate-50/50 transition-colors ${hasData ? "bg-emerald-50/20" : ""}`}>
                  <td className="p-3 text-center text-slate-500">{index + 1}</td>
                  <td className="p-3 font-medium text-slate-800 flex items-center gap-1.5">
                    {isSaved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />}
                    {isDraft && !isSaved && <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />}
                    {santri.nama}
                  </td>
                  <td className="p-3 text-slate-600">{pengampuName}</td>
                  <td className="p-2">
                    <select value={rec.jenisSetoran}
                      onChange={(e) => updateDraft(santri.id, "jenisSetoran", e.target.value)}
                      className="w-full px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all">
                      <option value="">Pilih...</option>
                      <option value="Quran">Qur&apos;an</option>
                      <option value="Hadis">Hadis</option>
                      <option value="Mutun">Mutun</option>
                    </select>
                  </td>
                  <td className="p-2">
                    <input type="date" value={rec.tanggal}
                      onChange={(e) => updateDraft(santri.id, "tanggal", e.target.value)}
                      className="w-full px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all" />
                  </td>
                  {/* Posisi Awal */}
                  <td className="p-2">
                    {rec.jenisSetoran === "Quran" ? (
                      <div className="flex items-center gap-1">
                        <select value={rec.awalSurah} onChange={(e) => updateDraft(santri.id, "awalSurah", e.target.value)}
                          className="w-[120px] px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all">
                          <option value="">Surat</option>
                          {quranSurahs.map((s) => <option key={s.id} value={s.id}>{s.id}. {s.name}</option>)}
                        </select>
                        <span className="text-slate-400">:</span>
                        <input type="number" min="1" placeholder="Ayat" value={rec.awalAyat}
                          onChange={(e) => updateDraft(santri.id, "awalAyat", e.target.value)}
                          className="w-16 px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all" />
                      </div>
                    ) : (
                      <input type="text" placeholder="Posisi awal..." value={rec.posisiAwal}
                        onChange={(e) => updateDraft(santri.id, "posisiAwal", e.target.value)}
                        className="w-full px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all" />
                    )}
                  </td>
                  {/* Posisi Akhir */}
                  <td className="p-2">
                    {rec.jenisSetoran === "Quran" ? (
                      <div className="flex items-center gap-1">
                        <select value={rec.akhirSurah} onChange={(e) => updateDraft(santri.id, "akhirSurah", e.target.value)}
                          className="w-[120px] px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all">
                          <option value="">Surat</option>
                          {quranSurahs.map((s) => <option key={s.id} value={s.id}>{s.id}. {s.name}</option>)}
                        </select>
                        <span className="text-slate-400">:</span>
                        <input type="number" min="1" placeholder="Ayat" value={rec.akhirAyat}
                          onChange={(e) => updateDraft(santri.id, "akhirAyat", e.target.value)}
                          className="w-16 px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all" />
                      </div>
                    ) : (
                      <input type="text" placeholder="Posisi akhir..." value={rec.posisiAkhir}
                        onChange={(e) => updateDraft(santri.id, "posisiAkhir", e.target.value)}
                        className="w-full px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all" />
                    )}
                  </td>
                  {/* Pages */}
                  <td className="p-3 text-center">
                    {rec.jenisSetoran === "Quran" && rec.awalSurah && rec.awalAyat && rec.akhirSurah && rec.akhirAyat ? (
                      <span className="text-[11px] text-blue-600 font-semibold px-2 bg-blue-50 py-0.5 rounded-sm">
                        {calculatePages(+rec.awalSurah, +rec.awalAyat, +rec.akhirSurah, +rec.akhirAyat)} hlm
                      </span>
                    ) : rec.halaman > 0 ? (
                      <span className="text-[11px] text-slate-500">{rec.halaman} hlm</span>
                    ) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="p-2">
                    <input type="text" placeholder="Catatan..." value={rec.catatan}
                      onChange={(e) => updateDraft(santri.id, "catatan", e.target.value)}
                      className="w-full px-2 py-1.5 text-sm bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded outline-none transition-all" />
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan={9} className="p-8 text-center text-slate-500 italic">
                  {selectedHalaqah ? "Belum ada santri di halaqah ini." : "Pilih halaqah terlebih dahulu."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {orderedSantri.length > 0 && (
        <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
          <p className="text-xs text-slate-400">
            {hasDrafts
              ? "⚠ Ada perubahan yang belum disimpan — klik Simpan agar tercermin di Dasbor."
              : "✓ Semua catatan sudah tersimpan."}
          </p>
          <Button onClick={handleSave} disabled={!hasDrafts}
            className={`transition-all ${hasDrafts ? "bg-blue-600 hover:bg-blue-700" : "bg-slate-300 cursor-not-allowed"}`}>
            <Save className="h-4 w-4 mr-2" />
            Simpan & Perbarui Dasbor
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <PageHeader title="Catatan Hafalan" description="Kelola setoran hafalan santri. Data tersimpan otomatis tercermin di Dasbor." />

      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => setViewMode("table")}
          className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 transition-all ${viewMode === "table" ? "bg-slate-900 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
          <Table2 className="h-3.5 w-3.5" /> Tabel
        </button>
        <button onClick={() => setViewMode("chart")}
          className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 transition-all ${viewMode === "chart" ? "bg-slate-900 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
          <BarChart3 className="h-3.5 w-3.5" /> Dasbor
        </button>
      </div>

      {viewMode === "chart" ? renderDashboard() : renderTable()}
    </div>
  );
}

function DashboardCard({ icon: Icon, label, value, sub, color }: {
  icon: typeof Target; label: string; value: string; sub: string; color: string;
}) {
  return (
    <div className="rounded-xl p-4 border transition-all hover:-translate-y-0.5"
      style={{ background: `${color}08`, borderColor: `${color}25` }}>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${color}18`, color }}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-2xl font-bold" style={{ color }}>{value}</p>
      <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>
    </div>
  );
}
