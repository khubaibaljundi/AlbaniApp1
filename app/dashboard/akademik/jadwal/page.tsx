"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { default as RancangJadwalUI } from "../components/RancangJadwal";

export default function JadwalPage() {
  const [showRancangJadwal, setShowRancangJadwal] = useState(false);
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [schedulerData, setSchedulerData] = useState<any>(null);
  const [activePageId, setActivePageId] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem('pesantrenScheduler');
    if (raw) {
       const parsed = JSON.parse(raw);
       setSchedulerData(parsed);
       if (parsed.pages && parsed.pages.length > 0) {
         if (!parsed.pages.find((p: any) => p.id === activePageId)) {
           setActivePageId(parsed.pages[0].id);
         }
       }
    }
  }, [reloadTrigger, activePageId]);

  return (
    <div>
      <PageHeader
        title="Jadwal Pelajaran"
        description="Kelola jadwal mingguan master."
      >
        <Button size="sm" onClick={() => setShowRancangJadwal(true)}>
          <Calendar className="h-4 w-4 mr-2" />
          Rancang Jadwal
        </Button>
      </PageHeader>

      {showRancangJadwal && <RancangJadwalUI onClose={() => {
        setShowRancangJadwal(false);
        setReloadTrigger(Date.now());
      }} />}

      <div className="content-card overflow-hidden flex flex-col">
        <div className="content-card-header !pb-2">
          <div>
            <p className="content-card-title">Jadwal Pelajaran Mingguan</p>
            <p className="content-card-subtitle">Semester Genap 2025/2026</p>
          </div>
        </div>
        
        {(!schedulerData || !schedulerData.pages || schedulerData.pages.length === 0) ? (
          <div className="p-8 text-center bg-slate-50 border-t border-slate-100">
            <div className="mb-4">
              <Calendar className="h-10 w-10 text-slate-300 mx-auto" />
            </div>
            <p className="text-slate-500 mb-2">Jadwal kelas belum dirancang.</p>
            <Button size="sm" onClick={() => setShowRancangJadwal(true)}>
              Rancang Jadwal Sekarang
            </Button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col bg-slate-100/30">
            {/* Pages Tab */}
            <div className="px-6 py-3 border-y border-slate-200 bg-slate-50 flex gap-2 overflow-x-auto">
              {schedulerData.pages.map((p: any) => (
                <button
                  key={p.id}
                  onClick={() => setActivePageId(p.id)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-md whitespace-nowrap transition-colors ${
                    activePageId === p.id 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            {/* Table */}
            <div className="overflow-x-auto bg-white m-0 p-0">
              {(() => {
                const activePage = schedulerData.pages.find((p: any) => p.id === activePageId) || schedulerData.pages[0];
                const scheduleConfig = activePage.config;
                const subjects = schedulerData.subjects || [];
                const teachers = schedulerData.teachers || [];
                const scheduleMap = schedulerData.schedule || {};

                return (
                  <table className="w-full text-sm text-left align-middle border-collapse table-fixed min-w-max">
                    <thead>
                      <tr>
                        <th className="w-24 px-4 py-3 bg-slate-50 border-b border-r border-slate-200 font-semibold text-slate-700 text-center sticky left-0 z-10">Waktu</th>
                        {scheduleConfig.classes.map((cls: string) => (
                          <th key={cls} className="w-48 px-4 py-3 bg-slate-50 border-b border-r border-slate-200 font-semibold text-slate-700 text-center">{cls}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {scheduleConfig.days.map((day: string) => (
                        <React.Fragment key={day}>
                          <tr>
                            <td className="px-4 py-2 bg-slate-100 border-b border-r border-slate-200 font-semibold text-slate-800 text-left sticky left-0 z-10 whitespace-nowrap">
                              Hari {day}
                            </td>
                            {scheduleConfig.classes.map((cls: string) => (
                              <td key={cls} className="px-4 py-2 bg-slate-100 border-b border-slate-200" />
                            ))}
                          </tr>
                          {Array.from({ length: scheduleConfig.periods }).map((_, pIdx) => {
                            const period = pIdx + 1;
                            const timeString = scheduleConfig.times[pIdx] || 'Waktu Bebas';
                            
                            return (
                              <tr key={`${day}-${period}`}>
                                <td className="px-2 py-3 border-b border-r border-slate-200 text-center bg-white sticky left-0 z-10">
                                  <div className="flex flex-col items-center justify-center">
                                    <span className="text-slate-700 font-bold text-sm">Jam {period}</span>
                                    <span className="text-[10px] font-mono text-slate-500 mt-0.5">{timeString}</span>
                                  </div>
                                </td>
                                {scheduleConfig.classes.map((cls: string) => {
                                   // Check for this page's specific schedule first, then fallback to global (legacy saves)
                                   const pCellKey = `${activePageId}-${day}-${period}-${cls}`;
                                   const legacyCellKey = `${day}-${period}-${cls}`;
                                   const subjId = scheduleMap[pCellKey] || scheduleMap[legacyCellKey];
                                   const subj = subjects.find((s: any) => s.id === subjId);
                                   const teacher = subj ? teachers.find((t: any) => t.id === subj.teacherId) : null;
                                   
                                   return (
                                     <td key={`${day}-${period}-${cls}`} className="p-1.5 border-b border-r border-slate-200 relative h-[72px] bg-slate-50">
                                       {subj ? (
                                          <div 
                                            className="h-full w-full rounded-md border p-1.5 flex flex-col justify-center bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                                            style={{ borderLeftWidth: '12px', borderLeftColor: subj.color || '#cbd5e1' }}
                                          >
                                            <span className="font-semibold text-xs leading-tight text-slate-800 line-clamp-1" title={subj.name}>{subj.name}</span>
                                            <span className="text-[10px] font-medium mt-0.5 truncate block text-slate-500" title={teacher ? teacher.name : 'Belum diampu'}>{teacher ? teacher.name : '-'}</span>
                                          </div>
                                       ) : (
                                          <div className="h-full w-full rounded-md border-2 border-dashed border-slate-200/60 flex items-center justify-center text-slate-300">
                                            <span className="text-[10px] font-medium opacity-50">Kosong</span>
                                          </div>
                                       )}
                                     </td>
                                   );
                                })}
                              </tr>
                            )
                          })}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
