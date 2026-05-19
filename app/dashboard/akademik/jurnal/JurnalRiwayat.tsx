'use client';
import React, { useState } from 'react';
import { PlusCircle, X, Search } from 'lucide-react';

export interface JurnalEntry {
  id: string;
  tanggal: string;
  hari: string;
  pengajarId: string;
  pengajarNama: string;
  kelas: string;
  mapel: string;
  jamMasuk: string;
  jamKeluar: string;
  materi: string;
  sakit: number;
  izin: number;
  alpa: number;
  namaSakit: string[];
  namaIzin: string[];
  namaAlpa: string[];
  catatan: string;
}

interface Props {
  entries: JurnalEntry[];
  onAdd: (e: JurnalEntry) => void;
  onDelete: (id: string) => void;
  stafList: { id: string; nama: string }[];
  kelasList: string[];
  mapelList: string[];
}

const HARI = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Ahad'];

function getHari(d: string) {
  const day = new Date(d).getDay();
  return ['Ahad','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][day] || '';
}

/** Parse comma-separated names → trimmed string array (ignore empty) */
function parseNames(raw: string): string[] {
  return raw.split(',').map(s => s.trim()).filter(Boolean);
}

export default function JurnalRiwayat({ entries, onAdd, onDelete, stafList, kelasList, mapelList }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [form, setForm] = useState({
    tanggal: new Date().toISOString().slice(0,10),
    pengajarId: '',
    kelas: '',
    mapel: '',
    jamMasuk: '07:00',
    jamKeluar: '07:45',
    materi: '',
    namaSakitRaw: '', namaIzinRaw: '', namaAlpaRaw: '',
    catatan: '',
  });

  const handleSubmit = () => {
    if (!form.tanggal || !form.pengajarId || !form.kelas || !form.mapel) return;
    const guru = stafList.find(s => s.id === form.pengajarId);
    const namaSakit = parseNames(form.namaSakitRaw);
    const namaIzin  = parseNames(form.namaIzinRaw);
    const namaAlpa  = parseNames(form.namaAlpaRaw);
    onAdd({
      id: 'jr-' + Date.now(),
      tanggal: form.tanggal,
      hari: getHari(form.tanggal),
      pengajarId: form.pengajarId,
      pengajarNama: guru?.nama || '-',
      kelas: form.kelas,
      mapel: form.mapel,
      jamMasuk: form.jamMasuk,
      jamKeluar: form.jamKeluar,
      materi: form.materi,
      sakit: namaSakit.length,
      izin: namaIzin.length,
      alpa: namaAlpa.length,
      namaSakit,
      namaIzin,
      namaAlpa,
      catatan: form.catatan,
    });
    setShowForm(false);
    setForm({ tanggal: new Date().toISOString().slice(0,10), pengajarId:'', kelas:'', mapel:'', jamMasuk:'07:00', jamKeluar:'07:45', materi:'', namaSakitRaw:'', namaIzinRaw:'', namaAlpaRaw:'', catatan:'' });
  };

  const filtered = entries.filter(e => {
    if (filterKelas && e.kelas !== filterKelas) return false;
    if (search) {
      const q = search.toLowerCase();
      return e.pengajarNama.toLowerCase().includes(q) || e.mapel.toLowerCase().includes(q) || e.materi.toLowerCase().includes(q);
    }
    return true;
  }).sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const totalSIA = filtered.reduce((a,e) => ({ s: a.s+e.sakit, i: a.i+e.izin, al: a.al+e.alpa }), { s:0, i:0, al:0 });

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Cari pengajar, mapel, materi..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white" />
        </div>
        <select value={filterKelas} onChange={e => setFilterKelas(e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
          <option value="">Semua Kelas</option>
          {kelasList.map(k => <option key={k} value={k}>{k}</option>)}
        </select>
        <button onClick={() => setShowForm(true)}
          className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
          <PlusCircle className="w-4 h-4" /> Tambah Jurnal
        </button>
      </div>

      {/* Summary chips */}
      <div className="flex gap-3 text-xs font-semibold">
        <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full border border-blue-100">{filtered.length} Entri</span>
        <span className="px-3 py-1.5 bg-red-50 text-red-600 rounded-full border border-red-100">S: {totalSIA.s}</span>
        <span className="px-3 py-1.5 bg-amber-50 text-amber-600 rounded-full border border-amber-100">I: {totalSIA.i}</span>
        <span className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-full border border-slate-200">A: {totalSIA.al}</span>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[1000px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Tanggal','Hari','Pengajar','Kelas','Mata Pelajaran','Jam','Materi','S','I','A','Catatan',''].map((h,i) => (
                  <th key={i} className="px-3 py-3 text-left font-semibold text-slate-600 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={12} className="text-center py-12 text-slate-400 italic">Belum ada data jurnal kelas.</td></tr>
              )}
              {filtered.map(e => (
                <tr key={e.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-600">{e.tanggal}</td>
                  <td className="px-3 py-2.5 text-slate-700">{e.hari}</td>
                  <td className="px-3 py-2.5 font-medium text-slate-800">{e.pengajarNama}</td>
                  <td className="px-3 py-2.5"><span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md text-xs font-bold border border-blue-100">{e.kelas}</span></td>
                  <td className="px-3 py-2.5 text-slate-700">{e.mapel}</td>
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-500 whitespace-nowrap">{e.jamMasuk} – {e.jamKeluar}</td>
                  <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate" title={e.materi}>{e.materi}</td>
                  <td className="px-3 py-2.5 text-center text-red-600 font-bold" title={e.namaSakit?.join(', ')}>{e.sakit||'-'}</td>
                  <td className="px-3 py-2.5 text-center text-amber-600 font-bold" title={e.namaIzin?.join(', ')}>{e.izin||'-'}</td>
                  <td className="px-3 py-2.5 text-center text-slate-500 font-bold" title={e.namaAlpa?.join(', ')}>{e.alpa||'-'}</td>
                  <td className="px-3 py-2.5 text-slate-500 max-w-[160px] truncate" title={e.catatan}>{e.catatan||'-'}</td>
                  <td className="px-3 py-2.5">
                    <button onClick={() => onDelete(e.id)} className="p-1 text-slate-300 hover:text-red-500 rounded transition-colors"><X className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Tambah Jurnal Kelas</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
            </div>
            <div className="p-5 space-y-3 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal</label>
                  <input type="date" value={form.tanggal} onChange={e => setForm({...form, tanggal: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Pengajar</label>
                  <select value={form.pengajarId} onChange={e => setForm({...form, pengajarId: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                    <option value="">Pilih...</option>
                    {stafList.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Kelas</label>
                  <select value={form.kelas} onChange={e => setForm({...form, kelas: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                    <option value="">Pilih...</option>
                    {kelasList.map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Mata Pelajaran</label>
                  <select value={form.mapel} onChange={e => setForm({...form, mapel: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                    <option value="">Pilih...</option>
                    {mapelList.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Jam Masuk</label>
                  <input type="time" value={form.jamMasuk} onChange={e => setForm({...form, jamMasuk: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Jam Keluar</label>
                  <input type="time" value={form.jamKeluar} onChange={e => setForm({...form, jamKeluar: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Materi</label>
                <input type="text" value={form.materi} onChange={e => setForm({...form, materi: e.target.value})} placeholder="Topik/materi yang diajarkan..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>

              {/* Absensi — nama santri */}
              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/60 space-y-2.5">
                <p className="text-xs font-semibold text-slate-600">Absensi Santri <span className="font-normal text-slate-400">(pisahkan nama dengan koma)</span></p>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-red-600 mb-1">
                    <span className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center text-[9px] font-bold">S</span> Sakit
                  </label>
                  <input type="text" value={form.namaSakitRaw}
                    onChange={e => setForm({...form, namaSakitRaw: e.target.value})}
                    placeholder="cth: Ahmad, Budi, Citra"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-red-400 outline-none bg-white" />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-amber-600 mb-1">
                    <span className="w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center text-[9px] font-bold">I</span> Izin
                  </label>
                  <input type="text" value={form.namaIzinRaw}
                    onChange={e => setForm({...form, namaIzinRaw: e.target.value})}
                    placeholder="cth: Dewi, Eko"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-400 outline-none bg-white" />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 mb-1">
                    <span className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[9px] font-bold">A</span> Alpa
                  </label>
                  <input type="text" value={form.namaAlpaRaw}
                    onChange={e => setForm({...form, namaAlpaRaw: e.target.value})}
                    placeholder="cth: Farhan"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-slate-400 outline-none bg-white" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Catatan</label>
                <textarea value={form.catatan} onChange={e => setForm({...form, catatan: e.target.value})} placeholder="Catatan tambahan..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[60px]" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium">Batal</button>
                <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">Simpan</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
