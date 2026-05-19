'use client';
import React, { useState } from 'react';
import { GripVertical, X } from 'lucide-react';
import type { SchedulerState, MapelKelas } from './types';

interface Props {
  state: SchedulerState;
  onStateChange: (s: SchedulerState) => void;
}

export default function StepPengajar({ state, onStateChange }: Props) {
  const [draggingMkId, setDraggingMkId] = useState<string | null>(null);

  const [filterMapel, setFilterMapel] = useState('');
  const [filterKelas, setFilterKelas] = useState('');

  // Build sidebar items: mapel-kelas pairs not yet assigned to a pengajar
  const assignedMkIds = new Set(
    state.pengajarList.flatMap(p => p.assignedMapelKelasIds)
  );
  const unassigned = state.mapelKelasList.filter(mk => {
    if (assignedMkIds.has(mk.id)) return false;
    if (filterMapel && !mk.mapelName.toLowerCase().includes(filterMapel.toLowerCase())) return false;
    if (filterKelas && !mk.kelasName.toLowerCase().includes(filterKelas.toLowerCase())) return false;
    return true;
  });

  const handleDragStart = (e: React.DragEvent, mkId: string) => {
    e.dataTransfer.setData('mkId', mkId);
    setDraggingMkId(mkId);
  };

  const handleDrop = (e: React.DragEvent, pengajarId: string) => {
    e.preventDefault();
    e.currentTarget.classList.remove('ring-2', 'ring-blue-400');
    const mkId = e.dataTransfer.getData('mkId');
    if (!mkId) return;

    const mk = state.mapelKelasList.find(m => m.id === mkId);
    if (!mk) return;

    const pengajarList = state.pengajarList.map(p => {
      if (p.id === pengajarId && !p.assignedMapelKelasIds.includes(mkId)) {
        const newIds = [...p.assignedMapelKelasIds, mkId];
        const newJP = newIds.reduce((sum, id) => {
          const found = state.mapelKelasList.find(m => m.id === id);
          return sum + (found?.hours || 0);
        }, 0);
        return { ...p, assignedMapelKelasIds: newIds, totalJP: newJP };
      }
      return p;
    });

    // Build mapelKelasPengajar entry
    const pengajar = pengajarList.find(p => p.id === pengajarId);
    const existingMkp = state.mapelKelasPengajarList.find(mkp => mkp.mapelKelasId === mkId);
    let mapelKelasPengajarList = state.mapelKelasPengajarList.filter(mkp => mkp.mapelKelasId !== mkId);

    if (pengajar) {
      mapelKelasPengajarList.push({
        id: existingMkp?.id || `mkp-${mkId}-${pengajarId}`,
        mapelKelasId: mkId,
        mapelName: mk.mapelName,
        mapelCode: mk.mapelCode,
        kelasName: mk.kelasName,
        kelasGender: mk.kelasGender,
        hours: mk.hours,
        color: mk.color,
        pengajarId: pengajar.id,
        pengajarName: pengajar.name,
      });
    }

    // Remove from other pengajars
    const finalPengajar = pengajarList.map(p => {
      if (p.id !== pengajarId) {
        const filtered = p.assignedMapelKelasIds.filter(id => id !== mkId);
        const newJP = filtered.reduce((sum, id) => {
          const found = state.mapelKelasList.find(m => m.id === id);
          return sum + (found?.hours || 0);
        }, 0);
        return { ...p, assignedMapelKelasIds: filtered, totalJP: newJP };
      }
      return p;
    });

    onStateChange({ ...state, pengajarList: finalPengajar, mapelKelasPengajarList });
    setDraggingMkId(null);
  };

  const removeFromPengajar = (pengajarId: string, mkId: string) => {
    const pengajarList = state.pengajarList.map(p => {
      if (p.id === pengajarId) {
        const filtered = p.assignedMapelKelasIds.filter(id => id !== mkId);
        const newJP = filtered.reduce((sum, id) => {
          const found = state.mapelKelasList.find(m => m.id === id);
          return sum + (found?.hours || 0);
        }, 0);
        return { ...p, assignedMapelKelasIds: filtered, totalJP: newJP };
      }
      return p;
    });
    const mapelKelasPengajarList = state.mapelKelasPengajarList.filter(mkp => mkp.mapelKelasId !== mkId);
    onStateChange({ ...state, pengajarList, mapelKelasPengajarList });
  };

  const handleDropToSidebar = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove('ring-2', 'ring-blue-400');
    const mkId = e.dataTransfer.getData('mkId');
    if (!mkId) return;
    // Remove from all pengajar
    const pengajarList = state.pengajarList.map(p => {
      const filtered = p.assignedMapelKelasIds.filter(id => id !== mkId);
      const newJP = filtered.reduce((sum, id) => {
        const found = state.mapelKelasList.find(m => m.id === id);
        return sum + (found?.hours || 0);
      }, 0);
      return { ...p, assignedMapelKelasIds: filtered, totalJP: newJP };
    });
    const mapelKelasPengajarList = state.mapelKelasPengajarList.filter(mkp => mkp.mapelKelasId !== mkId);
    onStateChange({ ...state, pengajarList, mapelKelasPengajarList });
    setDraggingMkId(null);
  };

  const MkCard = ({ mk, showDrag = true }: { mk: MapelKelas; showDrag?: boolean }) => {
    const isBoy = mk.kelasGender === 'L';
    return (
      <div
        draggable
        onDragStart={e => handleDragStart(e, mk.id)}
        onDragEnd={() => setDraggingMkId(null)}
        className={`group relative p-2.5 rounded-lg border bg-white flex items-center gap-2.5 cursor-grab active:cursor-grabbing hover:-translate-y-0.5 hover:shadow-md transition-all ${isBoy ? 'border-blue-200' : 'border-pink-200'}`}
        style={{ borderLeftWidth: '8px', borderLeftColor: mk.color }}
      >
        {showDrag && <GripVertical className="w-3.5 h-3.5 text-slate-300 shrink-0" />}
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-xs text-slate-800 truncate">{mk.mapelName}</div>
          <div className="text-[10px] text-slate-500">Kelas {mk.kelasName}</div>
        </div>
        <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 shrink-0">{mk.hours} JP</span>
      </div>
    );
  };

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Sidebar: Mapel-Kelas pairs (unassigned) */}
      <aside
        className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-[2px_0_12px_rgba(0,0,0,0.03)]"
        onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-blue-400'); }}
        onDragLeave={e => e.currentTarget.classList.remove('ring-2', 'ring-blue-400')}
        onDrop={handleDropToSidebar}
      >
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
          <h2 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Mapel – Kelas
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5">Belum ditugaskan ke pengajar</p>
        </div>
        <div className="px-3 py-2 border-b border-slate-100 bg-white space-y-2">
          <input
            type="text"
            placeholder="Cari Mata Pelajaran..."
            value={filterMapel}
            onChange={e => setFilterMapel(e.target.value)}
            className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <input
            type="text"
            placeholder="Cari Kelas..."
            value={filterKelas}
            onChange={e => setFilterKelas(e.target.value)}
            className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {unassigned.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm italic">
              {state.mapelKelasList.length === 0 ? 'Belum ada pasangan mapel-kelas' : 'Semua sudah ditugaskan ✓'}
            </div>
          )}
          {unassigned.map(mk => <MkCard key={mk.id} mk={mk} />)}
        </div>
        <div className="px-3 py-2 border-t border-slate-100 bg-slate-50/50 text-[11px] text-slate-400 text-center">
          Drag mapel-kelas ke kartu pengajar →
        </div>
      </aside>

      {/* Main: Pengajar cards */}
      <div className="flex-1 overflow-auto p-6 bg-slate-100/50">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold text-slate-800">Daftar Pengajar</h2>
          <span className="text-sm text-slate-500">{state.pengajarList.length} pengajar dari data staf</span>
        </div>
        <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {state.pengajarList.map(pengajar => {
            const isOverloaded = pengajar.totalJP > 24;
            return (
              <div
                key={pengajar.id}
                className={`rounded-xl border overflow-hidden shadow-sm hover:shadow-md transition-all ${isOverloaded ? 'border-red-300' : 'border-slate-200'}`}
                onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-blue-400'); }}
                onDragLeave={e => e.currentTarget.classList.remove('ring-2', 'ring-blue-400')}
                onDrop={e => handleDrop(e, pengajar.id)}
              >
                <div className={`px-4 py-3 flex justify-between items-center ${isOverloaded ? 'bg-red-50' : 'bg-white'} border-b border-slate-100`}>
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">{pengajar.name}</h3>
                    <span className="text-[10px] text-slate-500 font-mono">ID: {pengajar.staffId}</span>
                  </div>
                </div>
                <div className={`p-3 min-h-[80px] space-y-1.5 ${isOverloaded ? 'bg-red-50/30' : 'bg-slate-50/50'}`}>
                  {pengajar.assignedMapelKelasIds.length === 0 && (
                    <div className="text-sm text-slate-400 italic text-center py-4">Drop mapel-kelas di sini</div>
                  )}
                  {pengajar.assignedMapelKelasIds.map(mkId => {
                    const mk = state.mapelKelasList.find(m => m.id === mkId);
                    if (!mk) return null;
                    return (
                      <div key={mkId} className="flex items-center gap-2 group/item">
                        <div className="flex-1"><MkCard mk={mk} showDrag={false} /></div>
                        <button onClick={() => removeFromPengajar(pengajar.id, mkId)}
                          className="p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition-opacity shrink-0">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className={`px-4 py-2.5 border-t flex justify-between items-center ${isOverloaded ? 'bg-red-50 border-red-200' : 'bg-white border-slate-100'}`}>
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Total Beban</span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${isOverloaded ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-slate-100 text-slate-700 border border-slate-200'}`}>
                    {pengajar.totalJP} JP
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
