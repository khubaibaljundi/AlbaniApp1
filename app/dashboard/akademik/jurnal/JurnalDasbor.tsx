'use client';
import React, { useState, useMemo } from 'react';
import { X, Calendar, ChevronDown } from 'lucide-react';
import type { JurnalEntry } from './JurnalRiwayat';

interface Props {
  entries: JurnalEntry[];
  kelasList: string[];
  stafList: { id: string; nama: string }[];
  scheduledSlots: number;
}

type AbsenType = 'sakit' | 'izin' | 'alpa';

interface PopupData {
  kelas: string;
  type: AbsenType;
  names: string[];
  count: number;
}

// ---------- Donut chart ----------
function DonutChart({ hadir, tidakHadir }: { hadir: number; tidakHadir: number }) {
  const total = hadir + tidakHadir || 1;
  const pct = Math.round((hadir / total) * 100);
  const r = 40, cx = 50, cy = 50, circ = 2 * Math.PI * r;
  const offset = circ - (hadir / total) * circ;
  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 100 100" className="w-28 h-28">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f1f5f9" strokeWidth="12" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#3b82f6" strokeWidth="12"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`} className="transition-all duration-700" />
        <text x={cx} y={cy - 4} textAnchor="middle" className="fill-slate-800" style={{ fontSize: '20px', fontWeight: 800 }}>{pct}%</text>
        <text x={cx} y={cy + 13} textAnchor="middle" className="fill-slate-400" style={{ fontSize: '9px' }}>Kehadiran</text>
      </svg>
      <div className="space-y-2">
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-500" /><span className="text-sm text-slate-700">Hadir: <b>{hadir}</b></span></div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-slate-200" /><span className="text-sm text-slate-700">Tidak hadir: <b>{tidakHadir}</b></span></div>
      </div>
    </div>
  );
}

// ---------- Popup modal ----------
function AbsenPopup({ data, onClose }: { data: PopupData; onClose: () => void }) {
  const typeLabel = data.type === 'sakit' ? 'Sakit' : data.type === 'izin' ? 'Izin' : 'Alpa';
  const typeColor = data.type === 'sakit' ? 'text-red-600 bg-red-50 border-red-200' : data.type === 'izin' ? 'text-amber-600 bg-amber-50 border-amber-200' : 'text-slate-600 bg-slate-100 border-slate-300';
  const dotColor  = data.type === 'sakit' ? 'bg-red-400' : data.type === 'izin' ? 'bg-amber-400' : 'bg-slate-400';

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[80]" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium mb-0.5">Kelas {data.kelas}</p>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${typeColor}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                {typeLabel}
              </span>
              <span className="text-sm font-bold text-slate-800">{data.count} santri</span>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
        {/* List */}
        <div className="p-4 max-h-72 overflow-y-auto">
          {data.names.length === 0 ? (
            <p className="text-sm text-slate-400 italic text-center py-4">
              Nama santri belum dicatat.<br/>
              <span className="text-xs">Input nama di form Tambah Jurnal.</span>
            </p>
          ) : (
            <div className="space-y-1.5">
              {data.names.map((name, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors">
                  <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[11px] font-bold text-slate-500 shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-sm text-slate-800 font-medium">{name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function JurnalDasbor({ entries, kelasList, stafList, scheduledSlots }: Props) {
  // Date filter
  const today = new Date().toISOString().slice(0, 10);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const [dateFrom, setDateFrom] = useState(thirtyDaysAgo);
  const [dateTo, setDateTo] = useState(today);

  // Popup state
  const [popup, setPopup] = useState<PopupData | null>(null);

  // --- Filter entries by date range ---
  const filteredEntries = useMemo(() => {
    return entries.filter(e => e.tanggal >= dateFrom && e.tanggal <= dateTo);
  }, [entries, dateFrom, dateTo]);

  /**
   * Deduplicate S/I/A per (kelas + tanggal).
   * Within a day, collect UNION of all student names and take max count.
   */
  const dedupedByDate = useMemo(() => {
    type DayRecord = {
      kelas: string; tanggal: string;
      namaSakit: Set<string>; namaIzin: Set<string>; namaAlpa: Set<string>;
    };
    const map = new Map<string, DayRecord>();
    filteredEntries.forEach(e => {
      const key = `${e.kelas}__${e.tanggal}`;
      if (!map.has(key)) {
        map.set(key, {
          kelas: e.kelas, tanggal: e.tanggal,
          namaSakit: new Set(e.namaSakit || []),
          namaIzin: new Set(e.namaIzin || []),
          namaAlpa: new Set(e.namaAlpa || []),
        });
      } else {
        const cur = map.get(key)!;
        (e.namaSakit || []).forEach(n => cur.namaSakit.add(n));
        (e.namaIzin  || []).forEach(n => cur.namaIzin.add(n));
        (e.namaAlpa  || []).forEach(n => cur.namaAlpa.add(n));
      }
    });
    return Array.from(map.values()).map(r => ({
      kelas: r.kelas, tanggal: r.tanggal,
      namaSakit: Array.from(r.namaSakit),
      namaIzin:  Array.from(r.namaIzin),
      namaAlpa:  Array.from(r.namaAlpa),
      sakit: r.namaSakit.size || Math.max(...filteredEntries.filter(e => e.kelas === r.kelas && e.tanggal === r.tanggal).map(e => e.sakit), 0),
      izin:  r.namaIzin.size  || Math.max(...filteredEntries.filter(e => e.kelas === r.kelas && e.tanggal === r.tanggal).map(e => e.izin), 0),
      alpa:  r.namaAlpa.size  || Math.max(...filteredEntries.filter(e => e.kelas === r.kelas && e.tanggal === r.tanggal).map(e => e.alpa), 0),
    }));
  }, [filteredEntries]);

  // Aggregated per kelas
  const absensiPerKelas = useMemo(() => {
    return kelasList.map(k => {
      const rows = dedupedByDate.filter(r => r.kelas === k);
      // Collect unique names across all days
      const allSakit = Array.from(new Set(rows.flatMap(r => r.namaSakit)));
      const allIzin  = Array.from(new Set(rows.flatMap(r => r.namaIzin)));
      const allAlpa  = Array.from(new Set(rows.flatMap(r => r.namaAlpa)));
      return {
        kelas: k,
        sakit: rows.reduce((s, r) => s + r.sakit, 0),
        izin:  rows.reduce((s, r) => s + r.izin, 0),
        alpa:  rows.reduce((s, r) => s + r.alpa, 0),
        namaSakit: allSakit,
        namaIzin:  allIzin,
        namaAlpa:  allAlpa,
      };
    });
  }, [dedupedByDate, kelasList]);

  // Summary totals
  const totalSakit = absensiPerKelas.reduce((s, k) => s + k.sakit, 0);
  const totalIzin  = absensiPerKelas.reduce((s, k) => s + k.izin,  0);
  const totalAlpa  = absensiPerKelas.reduce((s, k) => s + k.alpa,  0);
  const totalJurnalCount = filteredEntries.length;

  // Max for bar scale
  const maxAbsen = Math.max(...absensiPerKelas.map(k => k.sakit + k.izin + k.alpa), 1);

  // Pengajar stats
  const pengajarStats = useMemo(() => {
    const map = new Map<string, { nama: string; hadir: number }>();
    filteredEntries.forEach(e => {
      const cur = map.get(e.pengajarId) || { nama: e.pengajarNama, hadir: 0 };
      cur.hadir++;
      map.set(e.pengajarId, cur);
    });
    return Array.from(map.entries()).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.hadir - a.hadir);
  }, [filteredEntries]);

  const handleBarClick = (kelas: string, type: AbsenType, names: string[], count: number) => {
    setPopup({ kelas, type, names, count });
  };

  return (
    <div className="space-y-5">
      {/* Date filter */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center gap-4 shadow-sm">
        <div className="flex items-center gap-2 text-slate-500">
          <Calendar className="w-4 h-4" />
          <span className="text-sm font-medium text-slate-700">Rentang Tanggal</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-700" />
          <span className="text-slate-400 text-sm">—</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-700" />
        </div>
        <span className="ml-auto text-xs text-slate-400 font-medium">{totalJurnalCount} entri ditemukan</span>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Jurnal', value: totalJurnalCount, color: 'blue', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-100' },
          { label: 'Total Sakit',  value: totalSakit,       color: 'red',  bg: 'bg-red-50',  text: 'text-red-600',  border: 'border-red-100' },
          { label: 'Total Izin',   value: totalIzin,        color: 'amber',bg: 'bg-amber-50', text: 'text-amber-600',border: 'border-amber-100' },
          { label: 'Total Alpa',   value: totalAlpa,        color: 'slate',bg: 'bg-slate-50', text: 'text-slate-700',border: 'border-slate-200' },
        ].map(c => (
          <div key={c.label} className={`${c.bg} border ${c.border} rounded-xl p-4`}>
            <p className="text-xs font-medium text-slate-500 mb-1">{c.label}</p>
            <p className={`text-2xl font-bold ${c.text}`}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* === Absensi Santri Chart (3/5) === */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 text-sm">Absensi Santri per Kelas</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Klik batang untuk melihat daftar nama santri</p>
          </div>
          <div className="p-5 space-y-3">
            {absensiPerKelas.every(k => k.sakit + k.izin + k.alpa === 0) ? (
              <p className="text-sm text-slate-400 italic text-center py-8">Tidak ada absensi dalam rentang tanggal ini.</p>
            ) : (
              absensiPerKelas.map(k => {
                const total = k.sakit + k.izin + k.alpa;
                if (total === 0) return null;
                const sakitW = (k.sakit / maxAbsen) * 100;
                const izinW  = (k.izin  / maxAbsen) * 100;
                const alpaW  = (k.alpa  / maxAbsen) * 100;
                return (
                  <div key={k.kelas}>
                    {/* Row label */}
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-700">{k.kelas}</span>
                      <span className="text-xs text-slate-400">{total} ketidakhadiran</span>
                    </div>
                    {/* Bar */}
                    <div className="flex h-7 rounded-lg overflow-hidden bg-slate-100 gap-0.5">
                      {k.sakit > 0 && (
                        <button
                          onClick={() => handleBarClick(k.kelas, 'sakit', k.namaSakit, k.sakit)}
                          title={`Sakit: ${k.sakit}`}
                          style={{ width: `${sakitW}%` }}
                          className="h-full bg-red-400 hover:bg-red-500 transition-colors flex items-center justify-center group relative"
                        >
                          <span className="text-[10px] text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity">{k.sakit}</span>
                        </button>
                      )}
                      {k.izin > 0 && (
                        <button
                          onClick={() => handleBarClick(k.kelas, 'izin', k.namaIzin, k.izin)}
                          title={`Izin: ${k.izin}`}
                          style={{ width: `${izinW}%` }}
                          className="h-full bg-amber-400 hover:bg-amber-500 transition-colors flex items-center justify-center group relative"
                        >
                          <span className="text-[10px] text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity">{k.izin}</span>
                        </button>
                      )}
                      {k.alpa > 0 && (
                        <button
                          onClick={() => handleBarClick(k.kelas, 'alpa', k.namaAlpa, k.alpa)}
                          title={`Alpa: ${k.alpa}`}
                          style={{ width: `${alpaW}%` }}
                          className="h-full bg-slate-400 hover:bg-slate-500 transition-colors flex items-center justify-center group relative"
                        >
                          <span className="text-[10px] text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity">{k.alpa}</span>
                        </button>
                      )}
                    </div>
                    {/* Inline counts */}
                    <div className="flex gap-3 mt-1">
                      {k.sakit > 0 && <span className="text-[10px] text-red-500 font-semibold flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-400" />S: {k.sakit}</span>}
                      {k.izin  > 0 && <span className="text-[10px] text-amber-500 font-semibold flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-400" />I: {k.izin}</span>}
                      {k.alpa  > 0 && <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-slate-400" />A: {k.alpa}</span>}
                    </div>
                  </div>
                );
              })
            )}
            {/* Legend */}
            <div className="flex gap-4 pt-2 border-t border-slate-100 mt-2 text-[10px] font-semibold text-slate-500">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-400" />Sakit</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />Izin</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-slate-400" />Alpa</span>
            </div>
          </div>
        </div>

        {/* === Kehadiran Pengajar (2/5) === */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 text-sm">Kehadiran Pengajar</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Jurnal diinput vs slot terjadwal</p>
          </div>
          <div className="p-5">
            <div className="flex flex-col items-center mb-5">
              <DonutChart hadir={totalJurnalCount} tidakHadir={Math.max(0, scheduledSlots - totalJurnalCount)} />
              <p className="text-xs text-slate-400 mt-2 text-center">{totalJurnalCount} dari {scheduledSlots} slot terjadwal</p>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <h4 className="text-xs font-semibold text-slate-600 mb-2">Rincian per Pengajar</h4>
              <div className="space-y-2 max-h-[180px] overflow-y-auto">
                {pengajarStats.length === 0 && <p className="text-sm text-slate-400 italic text-center py-3">Belum ada data.</p>}
                {pengajarStats.map(p => (
                  <div key={p.id} className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                      {p.nama.charAt(0)}
                    </div>
                    <span className="text-xs text-slate-700 flex-1 truncate">{p.nama}</span>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100 shrink-0">{p.hadir}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Popup */}
      {popup && <AbsenPopup data={popup} onClose={() => setPopup(null)} />}
    </div>
  );
}
