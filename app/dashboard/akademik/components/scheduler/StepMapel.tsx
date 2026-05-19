'use client';
import React, { useState } from 'react';
import { PlusCircle, Trash2, Edit2, X, GripVertical } from 'lucide-react';
import type { MapelCard, KelasCard, SchedulerState } from './types';
import { getColor } from './types';

interface Props {
  state: SchedulerState;
  onStateChange: (s: SchedulerState) => void;
  colorMap: Record<string, string>;
}

export default function StepMapel({ state, onStateChange, colorMap }: Props) {
  const [editMapel, setEditMapel] = useState<Partial<MapelCard> | null>(null);
  const [editKelas, setEditKelas] = useState<Partial<KelasCard> | null>(null);
  const [draggingMapelId, setDraggingMapelId] = useState<string | null>(null);

  const addMapel = () => setEditMapel({ name: '', code: '', hours: 2 });
  const addKelas = () => setEditKelas({ name: '', gender: 'L', mapelIds: [] });

  const saveMapel = () => {
    if (!editMapel?.name) return;
    const list = [...state.mapelList];
    if (editMapel.id) {
      const idx = list.findIndex(m => m.id === editMapel.id);
      if (idx > -1) list[idx] = { ...list[idx], ...editMapel as MapelCard };
    } else {
      list.push({
        id: 'mp-' + Date.now(),
        name: editMapel.name,
        code: editMapel.code || editMapel.name.substring(0, 3).toUpperCase(),
        hours: editMapel.hours || 2,
        color: getColor(editMapel.name, colorMap),
      });
    }
    // Rebuild mapelKelasList
    const newState = rebuildMapelKelas({ ...state, mapelList: list });
    onStateChange(newState);
    setEditMapel(null);
  };

  const deleteMapel = (id: string) => {
    const list = state.mapelList.filter(m => m.id !== id);
    const kelasList = state.kelasList.map(k => ({
      ...k,
      mapelIds: k.mapelIds.filter(mid => mid !== id),
    }));
    const newState = rebuildMapelKelas({ ...state, mapelList: list, kelasList });
    onStateChange(newState);
  };

  const saveKelas = () => {
    if (!editKelas?.name) return;
    const list = [...state.kelasList];
    if (editKelas.id) {
      const idx = list.findIndex(k => k.id === editKelas.id);
      if (idx > -1) list[idx] = { ...list[idx], ...editKelas as KelasCard };
    } else {
      list.push({
        id: 'kl-' + Date.now(),
        name: editKelas.name,
        gender: editKelas.gender || 'L',
        mapelIds: editKelas.mapelIds || [],
      });
    }
    const newState = rebuildMapelKelas({ ...state, kelasList: list });
    onStateChange(newState);
    setEditKelas(null);
  };

  const deleteKelas = (id: string) => {
    const list = state.kelasList.filter(k => k.id !== id);
    const newState = rebuildMapelKelas({ ...state, kelasList: list });
    onStateChange(newState);
  };

  // Drag handlers: drag mapel from sidebar onto kelas card
  const handleDragStart = (e: React.DragEvent, mapelId: string) => {
    e.dataTransfer.setData('mapelId', mapelId);
    setDraggingMapelId(mapelId);
  };

  const handleDrop = (e: React.DragEvent, kelasId: string) => {
    e.preventDefault();
    e.currentTarget.classList.remove('ring-2', 'ring-blue-400');
    const mapelId = e.dataTransfer.getData('mapelId');
    if (!mapelId) return;
    const kelasList = state.kelasList.map(k => {
      if (k.id === kelasId && !k.mapelIds.includes(mapelId)) {
        return { ...k, mapelIds: [...k.mapelIds, mapelId] };
      }
      return k;
    });
    const newState = rebuildMapelKelas({ ...state, kelasList });
    onStateChange(newState);
    setDraggingMapelId(null);
  };

  const removeMapelFromKelas = (kelasId: string, mapelId: string) => {
    const kelasList = state.kelasList.map(k => {
      if (k.id === kelasId) return { ...k, mapelIds: k.mapelIds.filter(id => id !== mapelId) };
      return k;
    });
    const newState = rebuildMapelKelas({ ...state, kelasList });
    onStateChange(newState);
  };

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Sidebar: Mata Pelajaran */}
      <aside className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-[2px_0_12px_rgba(0,0,0,0.03)]">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h2 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            Mata Pelajaran
          </h2>
          <button onClick={addMapel} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
            <PlusCircle className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {state.mapelList.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm italic">
              Belum ada mata pelajaran.<br/>Klik + untuk menambah.
            </div>
          )}
          {state.mapelList.map(mp => (
            <div
              key={mp.id}
              draggable
              onDragStart={e => handleDragStart(e, mp.id)}
              onDragEnd={() => setDraggingMapelId(null)}
              className="group relative p-3 rounded-lg border border-slate-200 bg-white flex items-center gap-3 cursor-grab active:cursor-grabbing hover:-translate-y-0.5 hover:shadow-md transition-all"
              style={{ borderLeftWidth: '10px', borderLeftColor: mp.color }}
            >
              <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-800 truncate">{mp.name}</div>
                <div className="text-[11px] text-slate-500">{mp.code} · {mp.hours} JP</div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button onClick={() => setEditMapel(mp)} className="p-1 text-blue-500 hover:bg-blue-50 rounded"><Edit2 className="w-3.5 h-3.5" /></button>
                <button onClick={() => deleteMapel(mp.id)} className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
        <div className="px-3 py-2 border-t border-slate-100 bg-slate-50/50 text-[11px] text-slate-400 text-center">
          Drag & drop mapel ke kartu kelas →
        </div>
      </aside>

      {/* Main area: Kelas cards */}
      <div className="flex-1 overflow-auto p-6 bg-slate-100/50">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold text-slate-800">Daftar Kelas</h2>
          <button onClick={addKelas} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            <PlusCircle className="w-4 h-4" /> Tambah Kelas
          </button>
        </div>
        <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {state.kelasList.map(kelas => {
            const isBoy = kelas.gender === 'L';
            const isGirl = kelas.gender === 'P';
            const isMixed = kelas.gender === 'C';
            const cardBg = isBoy ? 'bg-blue-50/60 border-blue-200' : isGirl ? 'bg-pink-50/60 border-pink-200' : 'bg-teal-50/60 border-teal-200';
            const headerBg = isBoy ? 'bg-blue-100/70' : isGirl ? 'bg-pink-100/70' : 'bg-teal-100/70';
            const badge = isBoy
              ? 'bg-blue-100 text-blue-700 border-blue-200'
              : isGirl ? 'bg-pink-100 text-pink-700 border-pink-200'
              : 'bg-teal-100 text-teal-700 border-teal-200';

            return (
              <div
                key={kelas.id}
                className={`rounded-xl border ${cardBg} overflow-hidden shadow-sm hover:shadow-md transition-all`}
                onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-blue-400'); }}
                onDragLeave={e => e.currentTarget.classList.remove('ring-2', 'ring-blue-400')}
                onDrop={e => handleDrop(e, kelas.id)}
              >
                <div className={`px-4 py-3 ${headerBg} flex justify-between items-center`}>
                  <div>
                    <h3 className="font-bold text-slate-800">{kelas.name}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${badge}`}>
                      {isBoy ? 'Laki-laki' : isGirl ? 'Perempuan' : 'Campuran'}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setEditKelas(kelas)} className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-white/60 rounded transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => deleteKelas(kelas.id)} className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-white/60 rounded transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                <div className="p-3 min-h-[80px] space-y-1.5">
                  {kelas.mapelIds.length === 0 && (
                    <div className="text-sm text-slate-400 italic text-center py-4">
                      Drop mapel di sini
                    </div>
                  )}
                  {kelas.mapelIds.map(mid => {
                    const mp = state.mapelList.find(m => m.id === mid);
                    if (!mp) return null;
                    return (
                      <div key={mid} className="flex items-center gap-2 px-2.5 py-1.5 bg-white rounded-md border border-slate-200 group/item">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: mp.color }} />
                        <span className="text-sm text-slate-700 flex-1 truncate">{mp.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{mp.hours} JP</span>
                        <button onClick={() => removeMapelFromKelas(kelas.id, mid)}
                          className="p-0.5 text-slate-300 hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition-opacity">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="px-4 py-2 border-t border-slate-200/60 bg-white/40 flex justify-between text-xs text-slate-500">
                  <span>{kelas.mapelIds.length} mapel</span>
                  <span className="font-semibold">{kelas.mapelIds.reduce((s, mid) => {
                    const mp = state.mapelList.find(m => m.id === mid);
                    return s + (mp?.hours || 0);
                  }, 0)} JP total</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mapel Modal */}
      {editMapel !== null && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">{editMapel.id ? 'Edit Mapel' : 'Tambah Mapel'}</h3>
              <button onClick={() => setEditMapel(null)} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Mata Pelajaran</label>
                <input type="text" value={editMapel.name || ''} onChange={e => setEditMapel({ ...editMapel, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Contoh: Fiqih" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Kode</label>
                  <input type="text" value={editMapel.code || ''} onChange={e => setEditMapel({ ...editMapel, code: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="FQH" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Jam Pelajaran (JP)</label>
                  <input type="number" min={1} value={editMapel.hours || ''} onChange={e => setEditMapel({ ...editMapel, hours: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setEditMapel(null)} className="px-3 py-1.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors">Batal</button>
                <button onClick={saveMapel} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">Simpan</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Kelas Modal */}
      {editKelas !== null && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">{editKelas.id ? 'Edit Kelas' : 'Tambah Kelas'}</h3>
              <button onClick={() => setEditKelas(null)} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Kelas</label>
                <input type="text" value={editKelas.name || ''} onChange={e => setEditKelas({ ...editKelas, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Contoh: 1A" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Jenis Kelamin</label>
                <div className="flex gap-2">
                  <button onClick={() => setEditKelas({ ...editKelas, gender: 'L' })}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${editKelas.gender === 'L' ? 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                    Laki-laki
                  </button>
                  <button onClick={() => setEditKelas({ ...editKelas, gender: 'P' })}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${editKelas.gender === 'P' ? 'bg-pink-100 border-pink-300 text-pink-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                    Perempuan
                  </button>
                  <button onClick={() => setEditKelas({ ...editKelas, gender: 'C' })}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${editKelas.gender === 'C' ? 'bg-teal-100 border-teal-300 text-teal-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                    Campuran
                  </button>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setEditKelas(null)} className="px-3 py-1.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors">Batal</button>
                <button onClick={saveKelas} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">Simpan</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Rebuild the mapelKelasList from current mapelList + kelasList */
function rebuildMapelKelas(state: SchedulerState): SchedulerState {
  const mapelKelasList = state.kelasList.flatMap(kelas =>
    kelas.mapelIds.map(mid => {
      const mp = state.mapelList.find(m => m.id === mid);
      if (!mp) return null;
      const existing = state.mapelKelasList.find(mk => mk.mapelId === mid && mk.kelasId === kelas.id);
      return {
        id: existing?.id || `mk-${kelas.id}-${mid}`,
        mapelId: mid,
        mapelName: mp.name,
        mapelCode: mp.code,
        kelasId: kelas.id,
        kelasName: kelas.name,
        kelasGender: kelas.gender,
        hours: mp.hours,
        color: mp.color,
      };
    }).filter(Boolean)
  ) as any[];

  // Clean up pengajar assignments that reference removed mapelKelas
  const validMkIds = new Set(mapelKelasList.map((mk: any) => mk.id));
  const pengajarList = state.pengajarList.map(p => ({
    ...p,
    assignedMapelKelasIds: p.assignedMapelKelasIds.filter(id => validMkIds.has(id)),
  }));
  // Recalculate totalJP
  pengajarList.forEach(p => {
    p.totalJP = p.assignedMapelKelasIds.reduce((sum, mkId) => {
      const mk = mapelKelasList.find((m: any) => m.id === mkId);
      return sum + (mk?.hours || 0);
    }, 0);
  });

  // Clean up mapelKelasPengajarList
  const mapelKelasPengajarList = state.mapelKelasPengajarList.filter(
    mkp => validMkIds.has(mkp.mapelKelasId)
  );

  return { ...state, mapelKelasList, pengajarList, mapelKelasPengajarList };
}
