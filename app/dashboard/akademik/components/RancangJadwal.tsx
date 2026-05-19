'use client';

import React, { useState, useEffect } from 'react';
import { X, Save, RotateCcw, BookOpen, Users, Calendar } from 'lucide-react';
import { stafData as initialStaf, kelasData } from '@/lib/mock-data';
import type { SchedulerState } from './scheduler/types';
import { STORAGE_KEY, DEFAULT_TIMES, getColor } from './scheduler/types';
import StepMapel from './scheduler/StepMapel';
import StepPengajar from './scheduler/StepPengajar';
import StepJadwal from './scheduler/StepJadwal';

// Re-export SchedulePage for backward compat
export interface SchedulePage {
  id: string;
  name: string;
  config: {
    days: string[];
    periods: number;
    classes: string[];
    times: string[];
  };
}

type Tab = 'mapel' | 'pengajar' | 'jadwal';

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'mapel', label: 'Mata Pelajaran', icon: <BookOpen className="w-4 h-4" /> },
  { key: 'pengajar', label: 'Pengajar', icon: <Users className="w-4 h-4" /> },
  { key: 'jadwal', label: 'Jadwal', icon: <Calendar className="w-4 h-4" /> },
];

function buildDefaults(): SchedulerState {
  const colorMap: Record<string, string> = {};

  const defaultMapels = [
    { name: 'Bahasa Arab', code: 'ARB', hours: 4 },
    { name: 'Aqidah', code: 'AQD', hours: 2 },
    { name: 'Tafsir', code: 'TFS', hours: 2 },
    { name: 'Hadis', code: 'HDS', hours: 2 },
    { name: 'Fiqih', code: 'FQH', hours: 3 },
    { name: 'Nahwu', code: 'NHW', hours: 3 },
    { name: 'Sharaf', code: 'SRF', hours: 3 },
    { name: 'Sirah', code: 'SRH', hours: 2 },
    { name: 'Tajwid', code: 'TJW', hours: 2 },
  ];

  const mapelList = defaultMapels.map((m, i) => ({
    id: `mp-default-${i}`,
    name: m.name,
    code: m.code,
    hours: m.hours,
    color: getColor(m.name, colorMap),
  }));

  const kelasList = kelasData.map(k => ({
    id: `kl-${k.id}`,
    name: k.nama,
    gender: k.jenisKelamin as 'L' | 'P' | 'C',
    mapelIds: [] as string[],
  }));

  const pengajarList = initialStaf
    .filter(s => s.kategori.includes('Pengajar') || s.jabatan.toLowerCase().includes('tahfizh'))
    .map(s => ({
      id: s.id,
      name: s.nama,
      staffId: s.id,
      totalJP: 0,
      assignedMapelKelasIds: [] as string[],
    }));

  return {
    mapelList,
    kelasList,
    mapelKelasList: [],
    pengajarList,
    mapelKelasPengajarList: [],
    scheduleMap: {},
    scheduleConfig: {
      days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
      periods: 8,
      times: DEFAULT_TIMES.slice(0, 8),
    },
  };
}

export default function RancangJadwal({ onClose }: { onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>('mapel');
  const [state, setState] = useState<SchedulerState>(buildDefaults());
  const [colorMap] = useState<Record<string, string>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  // Load from localStorage
  useEffect(() => {
    let loadedState = buildDefaults();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as SchedulerState;
        loadedState = {
          mapelList: parsed.mapelList || [],
          kelasList: parsed.kelasList || [],
          mapelKelasList: parsed.mapelKelasList || [],
          pengajarList: parsed.pengajarList || [],
          mapelKelasPengajarList: parsed.mapelKelasPengajarList || [],
          scheduleMap: parsed.scheduleMap || {},
          scheduleConfig: parsed.scheduleConfig || {
            days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
            periods: 8,
            times: DEFAULT_TIMES.slice(0, 8),
          },
          schedulePages: parsed.schedulePages || undefined,
        };
      } catch { /* use defaults */ }
    }

    // Sync latest staf from DataContext/localStorage
    const rawStaf = localStorage.getItem('albaniapp_staf');
    let latestStaf = initialStaf;
    if (rawStaf) {
      try { latestStaf = JSON.parse(rawStaf); } catch {}
    }

    const activeStafIds = new Set();
    const syncedPengajarList = latestStaf
      .filter(s => s.kategori.includes('Pengajar') || s.jabatan.toLowerCase().includes('tahfizh'))
      .map(s => {
        activeStafIds.add(s.id);
        const existing = loadedState.pengajarList.find(p => p.staffId === s.id);
        if (existing) {
          return { ...existing, name: s.nama }; // update name if changed
        }
        return {
          id: s.id,
          name: s.nama,
          staffId: s.id,
          totalJP: 0,
          assignedMapelKelasIds: [],
        };
      });

    // Keep existing pengajar if they still have assigned classes
    loadedState.pengajarList.forEach(p => {
      if (!activeStafIds.has(p.staffId)) {
        if (p.assignedMapelKelasIds.length > 0) {
          syncedPengajarList.push(p);
        }
      }
    });

    loadedState.pengajarList = syncedPengajarList;
    setState(loadedState);
  }, []);

  const handleStateChange = (newState: SchedulerState) => {
    setState(newState);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));

    // Also write legacy format for backward compat with jadwal page viewer
    writeLegacy(newState);
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    writeLegacy(state);
    alert('Perubahan berhasil disimpan!');
  };

  const handleReset = () => {
    const defaults = buildDefaults();
    setState(defaults);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
    writeLegacy(defaults);
    setConfirmReset(false);
  };

  const tabIdx = TABS.findIndex(t => t.key === activeTab);

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          {/* Sliding tab switcher */}
          <div className="relative flex bg-slate-100 p-1 rounded-xl">
            {/* Sliding indicator */}
            <div
              className="absolute top-1 bottom-1 bg-white shadow-sm rounded-lg transition-all duration-300 ease-out"
              style={{
                width: `calc(${100 / TABS.length}% - 4px)`,
                left: `calc(${(tabIdx * 100) / TABS.length}% + 2px)`,
              }}
            />
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative z-10 flex justify-center items-center gap-1.5 w-40 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'text-blue-700'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-lg text-sm font-medium transition-colors"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3 py-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg text-sm font-medium transition-colors"
          >
            <Save className="h-4 w-4" /> Simpan
          </button>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 text-slate-500 hover:bg-slate-100 rounded-lg text-sm font-medium transition-colors"
          >
            <X className="h-4 w-4" /> Tutup
          </button>
        </div>
      </header>

      {/* Main content — switches based on tab */}
      <main className="flex-1 flex overflow-hidden">
        {activeTab === 'mapel' && (
          <StepMapel state={state} onStateChange={handleStateChange} colorMap={colorMap} />
        )}
        {activeTab === 'pengajar' && (
          <StepPengajar state={state} onStateChange={handleStateChange} />
        )}
        {activeTab === 'jadwal' && (
          <StepJadwal state={state} onStateChange={handleStateChange} />
        )}
      </main>

      {/* Confirm Reset */}
      {confirmReset && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[70]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
            <h3 className="font-bold text-slate-800 text-lg mb-2">Konfirmasi Reset</h3>
            <p className="text-slate-500 text-sm mb-6">Apakah Anda yakin ingin mereset semua data ke pengaturan awal?</p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setConfirmReset(false)} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors">Batal</button>
              <button onClick={handleReset} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors">Ya, Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Write legacy format for the jadwal page read-only viewer */
function writeLegacy(state: SchedulerState) {
  // Convert to the old format the jadwal page expects
  const teachers = state.pengajarList.map(p => ({
    id: p.id,
    name: p.name,
    code: p.name.substring(0, 3).toUpperCase(),
    assignedSubjectIds: p.assignedMapelKelasIds,
  }));

  const subjects = state.mapelKelasPengajarList.map(mkp => ({
    id: mkp.id,
    name: mkp.mapelName,
    code: mkp.mapelCode,
    level: mkp.kelasName,
    hours: mkp.hours,
    teacherId: mkp.pengajarId,
    color: mkp.color,
  }));

  const classes = state.kelasList.map(k => k.name);

  // Build schedule map: flatten page-prefixed keys into "pageId-day-period-cls"
  const schedule: Record<string, string> = {};
  Object.entries(state.scheduleMap).forEach(([key, mkpId]) => {
    // New format: "pageId::day-period-cls"
    if (key.includes('::')) {
      const [pageId, rest] = key.split('::');
      schedule[`${pageId}-${rest}`] = mkpId;
    } else {
      // Legacy format (no page prefix) — assign to first page
      const firstPageId = (state.schedulePages && state.schedulePages.length > 0) ? state.schedulePages[0].id : 'default';
      schedule[`${firstPageId}-${key}`] = mkpId;
    }
  });

  // Build pages from schedulePages or fallback to single default
  const schedulePages = (state.schedulePages && state.schedulePages.length > 0)
    ? state.schedulePages
    : [{
        id: 'default',
        title: 'Jadwal Utama',
        days: state.scheduleConfig.days,
        periods: state.scheduleConfig.periods,
        times: state.scheduleConfig.times,
      }];

  const pages = schedulePages.map(sp => ({
    id: sp.id,
    name: sp.title,
    config: {
      days: sp.days,
      periods: sp.periods,
      classes,
      times: sp.times,
    },
  }));

  localStorage.setItem('pesantrenScheduler', JSON.stringify({
    teachers,
    subjects,
    pages,
    schedule,
  }));
}
