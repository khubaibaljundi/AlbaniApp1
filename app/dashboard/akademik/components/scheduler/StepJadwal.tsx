'use client';
import React, { useState } from 'react';
import { GripVertical, X, Settings, PlusCircle, Edit2, Trash2 } from 'lucide-react';
import type { SchedulerState, MapelKelasPengajar, SchedulePageConfig } from './types';
import { DEFAULT_TIMES } from './types';

interface Props {
  state: SchedulerState;
  onStateChange: (s: SchedulerState) => void;
}

function getDefaultPage(id?: string): SchedulePageConfig {
  return {
    id: id || 'page-' + Date.now(),
    title: 'Jadwal Utama',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    periods: 8,
    times: DEFAULT_TIMES.slice(0, 8),
  };
}

export default function StepJadwal({ state, onStateChange }: Props) {
  // Ensure pages exist (backward compat)
  const pages: SchedulePageConfig[] = (state.schedulePages && state.schedulePages.length > 0)
    ? state.schedulePages
    : [{
        id: 'default',
        title: 'Jadwal Utama',
        days: state.scheduleConfig.days,
        periods: state.scheduleConfig.periods,
        times: state.scheduleConfig.times,
      }];

  const [activePageId, setActivePageId] = useState(pages[0].id);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [filterMapel, setFilterMapel] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [filterPengajar, setFilterPengajar] = useState('');
  const [configOpen, setConfigOpen] = useState(false);
  const [editPageModal, setEditPageModal] = useState<{ mode: 'add' | 'edit'; page: SchedulePageConfig } | null>(null);

  const activePage = pages.find(p => p.id === activePageId) || pages[0];
  const { days, periods, times } = activePage;
  const kelasNames = state.kelasList.map(k => k.name);

  // Build cell key with page prefix
  const cellKeyFor = (day: string, period: number, cls: string) =>
    `${activePage.id}::${day}-${period}-${cls}`;

  // Count placements across ALL pages
  const placementCount: Record<string, number> = {};
  for (const placedId of Object.values(state.scheduleMap)) {
    placementCount[placedId] = (placementCount[placedId] || 0) + 1;
  }

  const sidebarItems = state.mapelKelasPengajarList.filter(mkp => {
    const usedSlots = placementCount[mkp.id] || 0;
    const allowedSlots = Math.ceil(mkp.hours / 2);
    if (usedSlots >= allowedSlots) return false;
    if (filterMapel && !mkp.mapelName.toLowerCase().includes(filterMapel.toLowerCase())) return false;
    if (filterKelas && !mkp.kelasName.toLowerCase().includes(filterKelas.toLowerCase())) return false;
    if (filterPengajar && !mkp.pengajarName.toLowerCase().includes(filterPengajar.toLowerCase())) return false;
    return true;
  });

  const handleDragStart = (e: React.DragEvent, mkpId: string, sourceKey?: string) => {
    e.dataTransfer.setData('mkpId', mkpId);
    if (sourceKey) e.dataTransfer.setData('sourceKey', sourceKey);
    setDraggingId(mkpId);
  };

  const handleGridDrop = (e: React.DragEvent, day: string, period: number, cls: string) => {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-blue-50');
    const mkpId = e.dataTransfer.getData('mkpId');
    const sourceKey = e.dataTransfer.getData('sourceKey');
    const mkp = state.mapelKelasPengajarList.find(m => m.id === mkpId);
    if (!mkp) return;

    if (mkp.kelasName !== cls) {
      alert(`Mata pelajaran ini khusus untuk kelas ${mkp.kelasName}`);
      return;
    }

    const targetKey = cellKeyFor(day, period, cls);
    const newMap = { ...state.scheduleMap };

    // Check teacher clash at same day+period on this page
    for (const k of kelasNames) {
      if (k === cls) continue;
      const checkKey = cellKeyFor(day, period, k);
      const existingId = newMap[checkKey];
      if (existingId) {
        const existing = state.mapelKelasPengajarList.find(m => m.id === existingId);
        if (existing && existing.pengajarId === mkp.pengajarId) {
          alert(`${mkp.pengajarName} sudah mengajar di kelas ${k} pada waktu yang sama!`);
          return;
        }
      }
    }

    if (sourceKey && sourceKey !== targetKey) {
      delete newMap[sourceKey];
    }
    newMap[targetKey] = mkpId;
    onStateChange({ ...state, scheduleMap: newMap });
    setDraggingId(null);
  };

  const removeSlot = (key: string) => {
    const newMap = { ...state.scheduleMap };
    delete newMap[key];
    onStateChange({ ...state, scheduleMap: newMap });
  };

  // Save config modal (edits current active page's config)
  const [editConfig, setEditConfig] = useState({
    daysStr: activePage.days.join(', '),
    periods: activePage.periods,
    times: [...activePage.times],
  });

  const openConfig = () => {
    setEditConfig({
      daysStr: activePage.days.join(', '),
      periods: activePage.periods,
      times: [...activePage.times],
    });
    setConfigOpen(true);
  };

  const saveConfig = () => {
    const parsedDays = editConfig.daysStr.split(',').map(d => d.trim()).filter(Boolean);
    const updatedPages = pages.map(p =>
      p.id === activePage.id
        ? { ...p, days: parsedDays, periods: editConfig.periods, times: editConfig.times.slice(0, editConfig.periods) }
        : p
    );
    onStateChange({
      ...state,
      schedulePages: updatedPages,
      // Keep scheduleConfig in sync with first page for backward compat
      scheduleConfig: updatedPages[0].id === activePage.id
        ? { days: parsedDays, periods: editConfig.periods, times: editConfig.times.slice(0, editConfig.periods) }
        : state.scheduleConfig,
    });
    setConfigOpen(false);
  };

  // Page management
  const addPage = () => {
    const newPage = getDefaultPage();
    newPage.title = `Jadwal ${pages.length + 1}`;
    setEditPageModal({ mode: 'add', page: newPage });
  };

  const editPage = (p: SchedulePageConfig) => {
    setEditPageModal({ mode: 'edit', page: { ...p } });
  };

  const savePageModal = () => {
    if (!editPageModal) return;
    const { mode, page } = editPageModal;
    if (!page.title.trim()) return;

    if (mode === 'add') {
      const updatedPages = [...pages, page];
      onStateChange({ ...state, schedulePages: updatedPages });
      setActivePageId(page.id);
    } else {
      const updatedPages = pages.map(p => p.id === page.id ? page : p);
      onStateChange({
        ...state,
        schedulePages: updatedPages,
        scheduleConfig: updatedPages[0].id === page.id
          ? { days: page.days, periods: page.periods, times: page.times }
          : state.scheduleConfig,
      });
    }
    setEditPageModal(null);
  };

  const deletePage = (pageId: string) => {
    if (pages.length <= 1) { alert('Minimal harus ada 1 jadwal.'); return; }
    if (!confirm('Hapus jadwal ini beserta semua isinya?')) return;
    const updatedPages = pages.filter(p => p.id !== pageId);
    // Remove schedule entries for this page
    const newMap = { ...state.scheduleMap };
    for (const key of Object.keys(newMap)) {
      if (key.startsWith(`${pageId}::`)) delete newMap[key];
    }
    onStateChange({
      ...state,
      schedulePages: updatedPages,
      scheduleMap: newMap,
      scheduleConfig: updatedPages[0]
        ? { days: updatedPages[0].days, periods: updatedPages[0].periods, times: updatedPages[0].times }
        : state.scheduleConfig,
    });
    if (activePageId === pageId) setActivePageId(updatedPages[0].id);
  };

  const MkpCard = ({ mkp }: { mkp: MapelKelasPengajar }) => (
    <div
      draggable
      onDragStart={e => handleDragStart(e, mkp.id)}
      onDragEnd={() => setDraggingId(null)}
      className="group relative p-2.5 rounded-lg border border-slate-200 bg-white flex items-center gap-2 cursor-grab active:cursor-grabbing hover:-translate-y-0.5 hover:shadow-md transition-all"
      style={{ borderLeftWidth: '8px', borderLeftColor: mkp.color }}
    >
      <GripVertical className="w-3.5 h-3.5 text-slate-300 shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-xs text-slate-800 truncate">{mkp.mapelName}</div>
        <div className="text-[10px] text-slate-500 truncate">
          Kelas {mkp.kelasName} · {mkp.pengajarName}
        </div>
      </div>
      <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 shrink-0">
        {mkp.hours} JP
      </span>
    </div>
  );

  const mkpMap = new Map<string, MapelKelasPengajar>();
  for (const m of state.mapelKelasPengajarList) {
    mkpMap.set(m.id, m);
  }
  const draggingMkp = draggingId ? mkpMap.get(draggingId) : null;

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-[2px_0_12px_rgba(0,0,0,0.03)]">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
          <h2 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-violet-500" />
            Mapel – Kelas – Pengajar
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5">Drag ke tabel jadwal</p>
        </div>
        <div className="px-3 py-2 border-b border-slate-100 bg-white space-y-2">
          <input type="text" placeholder="Cari Mata Pelajaran..." value={filterMapel}
            onChange={e => setFilterMapel(e.target.value)}
            className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-violet-500" />
          <div className="flex gap-2">
            <input type="text" placeholder="Kelas..." value={filterKelas}
              onChange={e => setFilterKelas(e.target.value)}
              className="w-1/3 text-xs px-2 py-1.5 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-violet-500" />
            <input type="text" placeholder="Pengajar..." value={filterPengajar}
              onChange={e => setFilterPengajar(e.target.value)}
              className="w-2/3 text-xs px-2 py-1.5 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-violet-500" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {sidebarItems.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm italic">
              Belum ada penugasan mapel-kelas-pengajar
            </div>
          )}
          {sidebarItems.map(mkp => <MkpCard key={mkp.id} mkp={mkp} />)}
        </div>
      </aside>

      {/* Main: Schedule grid */}
      <div className="flex-1 overflow-auto bg-slate-100/50 flex flex-col">
        {/* Header with page tabs */}
        <div className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
          <div className="flex items-center justify-between px-6 py-3">
            <h2 className="text-lg font-bold text-slate-800">Jadwal Kelas</h2>
            <button onClick={openConfig}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              <Settings className="w-4 h-4" /> Pengaturan
            </button>
          </div>
          {/* Page tabs */}
          <div className="px-6 pb-2 flex items-center gap-2 overflow-x-auto">
            {pages.map(p => (
              <button key={p.id}
                onClick={() => setActivePageId(p.id)}
                className={`group relative px-4 py-1.5 text-sm font-medium rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  activePageId === p.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}>
                {p.title}
                {activePageId === p.id && (
                  <span className="flex gap-0.5 ml-1">
                    <button onClick={e => { e.stopPropagation(); editPage(p); }}
                      className="p-0.5 hover:bg-blue-500 rounded transition-colors">
                      <Edit2 className="w-3 h-3" />
                    </button>
                    {pages.length > 1 && (
                      <button onClick={e => { e.stopPropagation(); deletePage(p.id); }}
                        className="p-0.5 hover:bg-blue-500 rounded transition-colors">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                )}
              </button>
            ))}
            <button onClick={addPage}
              className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap border border-dashed border-blue-300">
              <PlusCircle className="w-3.5 h-3.5" /> Tambah Jadwal
            </button>
          </div>
        </div>

        <div className="p-6 overflow-x-auto flex-1">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
            <table className="w-full text-sm text-left align-middle border-collapse table-fixed min-w-max">
              <thead>
                <tr>
                  <th className="w-28 px-4 py-3 bg-slate-50 border-b border-r border-slate-200 font-semibold text-slate-700 text-center sticky left-0 z-10">Waktu</th>
                  {kelasNames.map(cls => (
                    <th key={cls} className="w-44 px-4 py-3 bg-slate-50 border-b border-r border-slate-200 font-semibold text-slate-700 text-center">{cls}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map(day => (
                  <React.Fragment key={day}>
                    <tr>
                      <td className="px-4 py-2 bg-slate-100 border-b border-r border-slate-200 font-semibold text-slate-800 text-left sticky left-0 z-10 whitespace-nowrap">
                        Hari {day}
                      </td>
                      {kelasNames.map(cls => (
                        <td key={cls} className="px-4 py-2 bg-slate-100 border-b border-slate-200" />
                      ))}
                    </tr>
                    {Array.from({ length: periods }).map((_, pIdx) => {
                      const period = pIdx + 1;
                      const timeStr = times[pIdx] || 'Waktu Bebas';
                      return (
                        <tr key={`${day}-${period}`}>
                          <td className="px-2 py-3 border-b border-r border-slate-200 text-center bg-white sticky left-0 z-10">
                            <div className="flex flex-col items-center">
                              <span className="text-slate-700 font-bold text-sm">Jam {period}</span>
                              <span className="text-[10px] font-mono text-slate-500 mt-0.5">{timeStr}</span>
                            </div>
                          </td>
                          {kelasNames.map(cls => {
                            const fullKey = cellKeyFor(day, period, cls);
                            const mkpId = state.scheduleMap[fullKey];
                            const mkp = mkpId ? mkpMap.get(mkpId) : null;
                            const isDragMismatch = draggingMkp ? draggingMkp.kelasName !== cls : false;

                            return (
                              <td key={fullKey}
                                className={`p-1 border-b border-r border-slate-200 relative group h-[72px] transition-colors ${isDragMismatch ? 'hover:bg-red-50/50' : 'hover:bg-slate-50'}`}
                                onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add(isDragMismatch ? 'bg-red-50' : 'bg-blue-50'); }}
                                onDragLeave={e => { e.currentTarget.classList.remove('bg-red-50', 'bg-blue-50'); }}
                                onDrop={e => {
                                  e.currentTarget.classList.remove('bg-red-50', 'bg-blue-50');
                                  if (isDragMismatch) { e.preventDefault(); return; }
                                  handleGridDrop(e, day, period, cls);
                                }}>
                                {mkp ? (
                                  <div
                                    className="h-full w-full rounded-md border p-1.5 flex flex-col justify-center cursor-grab active:cursor-grabbing hover:shadow-md transition-all bg-white relative group/item"
                                    style={{ borderLeftWidth: '10px', borderLeftColor: mkp.color }}
                                    draggable
                                    onDragStart={e => handleDragStart(e, mkp.id, fullKey)}
                                    onDragEnd={() => setDraggingId(null)}>
                                    <button onClick={() => removeSlot(fullKey)}
                                      className="absolute -top-1.5 -right-1.5 bg-red-100 text-red-600 rounded-full p-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity z-20 shadow-sm border border-red-200 hover:bg-red-200">
                                      <X className="w-3 h-3" />
                                    </button>
                                    <span className="font-semibold text-xs leading-tight text-slate-800 line-clamp-1">{mkp.mapelName}</span>
                                    <span className="text-[10px] font-medium mt-0.5 truncate block text-slate-500">{mkp.pengajarName}</span>
                                  </div>
                                ) : (
                                  <div className="h-full w-full rounded-md border-2 border-dashed border-transparent transition-colors flex items-center justify-center group-hover:border-slate-200 text-slate-300">
                                    <span className="text-[10px] opacity-0 group-hover:opacity-100 font-medium">
                                      {isDragMismatch ? 'Silang Kelas' : 'Kosong'}
                                    </span>
                                  </div>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Config Modal (edit active page settings) */}
      {configOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Pengaturan – {activePage.title}</h3>
              <button onClick={() => setConfigOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
            </div>
            <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Hari (pisahkan koma)</label>
                <input type="text" value={editConfig.daysStr} onChange={e => setEditConfig({ ...editConfig, daysStr: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Jumlah Pertemuan per Hari</label>
                <input type="number" min={1} max={20} value={editConfig.periods}
                  onChange={e => {
                    const p = parseInt(e.target.value) || 1;
                    let t = [...editConfig.times];
                    while (t.length < p) t.push(DEFAULT_TIMES[t.length] || '00:00 - 00:00');
                    setEditConfig({ ...editConfig, periods: p, times: t });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>
              <div className="border-t pt-3">
                <h4 className="text-xs font-semibold text-slate-700 mb-2">Rincian Waktu</h4>
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: editConfig.periods }).map((_, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold text-slate-500 w-10">Jam {i + 1}</span>
                      <input type="text" value={editConfig.times[i] || ''} placeholder="07:00 - 07:45"
                        onChange={e => {
                          const t = [...editConfig.times];
                          t[i] = e.target.value;
                          setEditConfig({ ...editConfig, times: t });
                        }}
                        className="flex-1 px-2 py-1 border border-slate-300 rounded text-xs font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-5 py-3 border-t flex justify-end gap-2">
              <button onClick={() => setConfigOpen(false)} className="px-3 py-1.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium">Batal</button>
              <button onClick={saveConfig} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Page Modal */}
      {editPageModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">
                {editPageModal.mode === 'add' ? 'Tambah Jadwal Baru' : 'Edit Judul Jadwal'}
              </h3>
              <button onClick={() => setEditPageModal(null)} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Judul Jadwal</label>
                <input type="text" value={editPageModal.page.title}
                  onChange={e => setEditPageModal({ ...editPageModal, page: { ...editPageModal.page, title: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Contoh: Jadwal Sore" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setEditPageModal(null)} className="px-3 py-1.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors">Batal</button>
                <button onClick={savePageModal} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">Simpan</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
