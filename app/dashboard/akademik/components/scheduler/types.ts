// Shared types for the 3-step scheduler

export interface MapelCard {
  id: string;
  name: string;
  code: string;
  hours: number; // JP
  color: string;
}

export interface KelasCard {
  id: string;
  name: string;
  gender: 'L' | 'P' | 'C';
  mapelIds: string[]; // IDs of mapel assigned to this kelas
}

// A combined mapel-kelas pair (created in step 1)
export interface MapelKelas {
  id: string;       // unique combo id
  mapelId: string;
  mapelName: string;
  mapelCode: string;
  kelasId: string;
  kelasName: string;
  kelasGender: 'L' | 'P' | 'C';
  hours: number;
  color: string;
}

// A combined mapel-kelas-pengajar triple (created in step 2)
export interface MapelKelasPengajar {
  id: string;
  mapelKelasId: string;
  mapelName: string;
  mapelCode: string;
  kelasName: string;
  kelasGender: 'L' | 'P' | 'C';
  hours: number;
  color: string;
  pengajarId: string;
  pengajarName: string;
}

export interface PengajarCard {
  id: string;
  name: string;
  staffId: string;
  totalJP: number;
  assignedMapelKelasIds: string[];
}

export interface SchedulePageConfig {
  id: string;
  title: string;
  days: string[];
  periods: number;
  times: string[];
}

export interface SchedulerState {
  mapelList: MapelCard[];
  kelasList: KelasCard[];
  mapelKelasList: MapelKelas[];
  pengajarList: PengajarCard[];
  mapelKelasPengajarList: MapelKelasPengajar[];
  scheduleMap: Record<string, string>; // "pageId-day-period-kelas" -> mapelKelasPengajarId
  scheduleConfig: {
    days: string[];
    periods: number;
    times: string[];
  };
  schedulePages?: SchedulePageConfig[];
}

export const COLORS = [
  '#ef4444','#f97316','#f59e0b','#84cc16','#10b981',
  '#06b6d4','#3b82f6','#6366f1','#8b5cf6','#d946ef',
  '#f43f5e','#64748b','#a16207','#3f6212','#047857',
  '#0e7490','#1d4ed8','#4338ca','#7e22ce','#be185d'
];

export const DEFAULT_TIMES = [
  '07:00 - 07:45','07:45 - 08:30','08:30 - 09:15','09:15 - 10:00',
  '10:30 - 11:15','11:15 - 12:00','13:00 - 13:45','13:45 - 14:30',
  '14:30 - 15:15','15:45 - 16:30','16:30 - 17:15',
  '19:30 - 20:15','20:15 - 21:00','21:00 - 21:45','21:45 - 22:30'
];

export function getColor(name: string, map: Record<string, string>): string {
  const key = name.trim().toLowerCase();
  if (map[key]) return map[key];
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = key.charCodeAt(i) + ((hash << 5) - hash);
  map[key] = COLORS[Math.abs(hash) % COLORS.length];
  return map[key];
}

export const STORAGE_KEY = 'pesantrenSchedulerV2';
