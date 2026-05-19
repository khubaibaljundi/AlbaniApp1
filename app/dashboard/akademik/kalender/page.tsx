"use client";

import React, { useState, useEffect } from "react";
import {
  CalendarDays,
  Plus,
  Trash2,
  Save,
  PlusCircle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Pencil,
  X,
  Pin
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { academicEventsData, academicEventTypesData } from "@/lib/mock-data";

export default function KalenderAkademikPage() {
  const [events, setEvents] = useState(academicEventsData);
  const [eventTypes, setEventTypes] = useState(academicEventTypesData);
  const [viewMode, setViewMode] = useState<'timeline' | 'calendar'>('timeline');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Check if pinned
    const pinned = localStorage.getItem('showAcademicCalendarOnDashboard');
    if (pinned === 'true') {
      setIsSaved(true);
    }
  }, []);

  const handlePinCalendar = () => {
    const newState = !isSaved;
    setIsSaved(newState);
    localStorage.setItem('showAcademicCalendarOnDashboard', newState ? 'true' : 'false');
  };


  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [formData, setFormData] = useState<any>({
    id: 0,
    title: '',
    description: '',
    date: '',
    endDate: '',
    type: 'academic'
  });

  const handleEditEvent = (ev: any) => {
    setFormData({ ...ev });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.title || !formData.date) return;
    setEvents((prev: any[]) => {
      const filtered = prev.filter(e => e.id !== formData.id);
      return [...filtered, { ...formData }].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    });
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    setEvents((prev: any[]) => prev.filter(e => e.id !== formData.id));
    setIsModalOpen(false);
  };

  const getTypeStyle = (typeId: string) => {
    const type = eventTypes.find(t => t.id === typeId) || eventTypes[0];
    if (!type || !type.color) return { backgroundColor: '#f8fafc', color: '#334155', borderColor: '#e2e8f0' };
    return {
      backgroundColor: `${type.color}15`,
      color: type.color,
      borderColor: `${type.color}40`,
    };
  };

  const getTypeName = (typeId: string) => {
    const type = eventTypes.find(t => t.id === typeId) || eventTypes[0];
    return type ? type.label : '';
  };

  const getDayString = (dateStr: string) => {
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '' : d.getDate();
  };
  
  const getMonthString = (dateStr: string) => {
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
  };

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title="Kalender Akademik"
        description="Jadwal kegiatan belajar mengajar, ujian, dan libur pesantren."
      >
        <div className="flex items-center gap-2">
          <Button 
            variant={isSaved ? "default" : "outline"} 
            size="sm" 
            onClick={handlePinCalendar}
            className={isSaved ? "bg-slate-800 hover:bg-slate-700 text-white border-transparent" : ""}
          >
            <Save className={`h-4 w-4 mr-2 ${isSaved ? '' : 'text-slate-500'}`} />
            {isSaved ? "Tersimpan di Dashboard" : "Simpan ke Dashboard"}
          </Button>

          {viewMode === 'timeline' ? (
            <Button size="sm" onClick={() => setViewMode('calendar')}>
              <CalendarIcon className="h-4 w-4 mr-2" />
              Rancang Agenda
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setViewMode('timeline')}>
              <CalendarDays className="h-4 w-4 mr-2" />
              Lihat Timeline
            </Button>
          )}
        </div>
      </PageHeader>

      {viewMode === 'timeline' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex-1">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-blue-600" />
              Agenda Semester Ini
            </h2>
          </div>

          <div className="p-6">
            <div className="relative border-l-2 border-slate-100 ml-4 lg:ml-6 pl-6 lg:pl-10 pb-4 space-y-8">
              {events.map((ev) => (
                <div key={ev.id} className="relative group">
                  {/* Timeline Dot */}
                  <span className="absolute -left-[31px] lg:-left-[47px] top-1.5 w-4 h-4 rounded-full border-4 border-white bg-blue-500 shadow-sm ring-1 ring-slate-200"></span>
                  
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    {/* Date Block */}
                    <div className="shrink-0 md:w-32 flex flex-row md:flex-col items-center md:items-start gap-2 md:gap-0 mt-0.5">
                      <span className="text-2xl font-bold text-slate-700 leading-none">{getDayString(ev.date)}</span>
                      {ev.endDate ? (
                        <span className="text-sm font-medium text-slate-500">
                          s.d. {getDayString(ev.endDate)} {getMonthString(ev.endDate)}
                        </span>
                      ) : (
                        <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">{getMonthString(ev.date)}</span>
                      )}
                    </div>

                    {/* Content Card */}
                    <div className="flex-1 bg-white border border-slate-200 rounded-lg p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:shadow-md hover:border-slate-300 relative group/card">
                      <button 
                        onClick={() => handleEditEvent(ev)}
                        className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md opacity-0 group-hover/card:opacity-100 transition-all"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <div className="flex items-start gap-4 mb-2 pr-8">
                        <h3 className="font-bold text-slate-800 text-base">{ev.title}</h3>
                        <span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border" style={getTypeStyle(ev.type)}>
                          {getTypeName(ev.type)}
                        </span>
                      </div>
                      {ev.description && (
                        <p className="text-sm text-slate-600 mb-3">{ev.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {events.length === 0 && (
                <div className="text-center py-10">
                  <CalendarDays className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">Belum ada agenda di kalender akademik.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <CalendarView 
          events={events} 
          setFormData={setFormData}
          setIsModalOpen={setIsModalOpen}
          eventTypes={eventTypes}
        />
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Form Edit Agenda"
      >
        <div className="space-y-4 pt-2">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Judul Agenda</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              placeholder="Contoh: Ujian Tengah Semester"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tanggal Mulai</label>
              <input
                type="date"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Sampai Tanggal <span className="text-slate-400 font-normal">(Opsional)</span></label>
              <input
                type="date"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-700">Jenis Kegiatan</label>
              <button 
                type="button" 
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                onClick={() => setIsTypeModalOpen(true)}
              >
                Atur Jenis...
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {eventTypes.map(t => {
                const isSelected = formData.type === t.id;
                
                return (
                  <label key={t.id} className={`cursor-pointer border rounded-md p-2 flex items-center gap-2 transition-all ${isSelected ? 'ring-1' : 'border-slate-200 hover:bg-slate-50'}`} style={isSelected ? { backgroundColor: `${t.color}10`, borderColor: t.color, boxShadow: `0 0 0 1px ${t.color}` } : {}}>
                    <input type="radio" className="sr-only" checked={isSelected} onChange={() => setFormData({...formData, type: t.id})} />
                    <span className="w-3 h-3 shrink-0 rounded-full" style={{ backgroundColor: t.color }}></span>
                    <span className="text-sm font-medium text-slate-700 truncate">{t.label}</span>
                  </label>
                )
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Keterangan</label>
            <textarea
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 min-h-[80px]"
              placeholder="Deskripsi singkat..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            ></textarea>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <Button variant="outline" className="text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200" onClick={handleDelete}>
              <Trash2 className="h-4 w-4 mr-2" />
              Hapus
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Simpan Agenda
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Manage Event Types Modal */}
      <Modal
        isOpen={isTypeModalOpen}
        onClose={() => setIsTypeModalOpen(false)}
        title="Atur Jenis Kegiatan"
      >
        <div className="pt-4 space-y-4">
          <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
            <span className="text-sm font-medium text-slate-700">Jenis Kegiatan Tersedia</span>
            <Button size="sm" onClick={() => setEventTypes([...eventTypes, { id: 'type-' + Date.now(), label: 'Baru', color: '#94a3b8' }])}>
              <Plus className="h-4 w-4 mr-1" /> Tambah
            </Button>
          </div>
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
            {eventTypes.map((type, idx) => (
              <div key={type.id} className="flex gap-2 items-center">
                <input 
                  type="text" 
                  value={type.label} 
                  onChange={(e) => {
                    const newTypes = [...eventTypes];
                    newTypes[idx].label = e.target.value;
                    setEventTypes(newTypes);
                  }}
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  placeholder="Nama Jenis..."
                />
                <div className="flex items-center gap-2">
                  <input 
                    type="color"
                    className="w-10 h-10 p-0 border-0 rounded overflow-hidden cursor-pointer shrink-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none"
                    value={type.color}
                    onChange={(e) => {
                      const newTypes = [...eventTypes];
                      newTypes[idx].color = e.target.value;
                      setEventTypes(newTypes);
                    }}
                  />
                  <input
                    type="text"
                    className="w-[84px] px-3 py-2 border border-slate-300 rounded-md bg-white text-sm focus:ring-2 focus:ring-blue-500/20 focus:outline-none uppercase"
                    value={type.color}
                    onChange={(e) => {
                      const newTypes = [...eventTypes];
                      newTypes[idx].color = e.target.value;
                      setEventTypes(newTypes);
                    }}
                  />
                </div>
                <button 
                  onClick={() => {
                    if (eventTypes.length <= 1) return; // Prevent deleting last type
                    setEventTypes(eventTypes.filter(t => t.id !== type.id));
                  }}
                  disabled={eventTypes.length <= 1}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-md disabled:opacity-50"
                  title="Hapus"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex justify-end pt-4 border-t border-slate-100">
            <Button onClick={() => setIsTypeModalOpen(false)}>Selesai</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function CalendarView({ events, setFormData, setIsModalOpen, eventTypes }: { events: any[], setFormData: any, setIsModalOpen: any, eventTypes: any[] }) {
  const [year, setYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const changeYear = (delta: number) => setYear(y => y + delta);

  const getEventForDay = (dateStr: string) => {
    const t = new Date(dateStr).getTime();
    const activeEvents = events.filter(ev => {
      const start = new Date(ev.date).getTime();
      const end = ev.endDate ? new Date(ev.endDate).getTime() : start;
      return t >= start && t <= end;
    });

    if (activeEvents.length === 0) return null;
    return activeEvents[0];
  };

  const handleDayClick = (dateStr: string) => {
    // Check if an event exists starting on this day or spanning this day
    const existing = events.find(ev => {
      const start = new Date(ev.date).getTime();
      const end = ev.endDate ? new Date(ev.endDate).getTime() : start;
      const t = new Date(dateStr).getTime();
      return t >= start && t <= end;
    });

    if (existing) {
      setFormData({ ...existing });
    } else {
      setFormData({
        id: Date.now(),
        title: '',
        description: '',
        date: dateStr,
        endDate: '',
        type: 'academic'
      });
    }
    setSelectedDate(dateStr);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col flex-1">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <h2 className="font-semibold text-slate-800 flex items-center gap-2">
          Rancang Agenda
        </h2>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => changeYear(-1)} className="h-8 px-2">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="font-bold text-lg text-slate-700 w-16 text-center">{year}</span>
          <Button variant="outline" size="sm" onClick={() => changeYear(1)} className="h-8 px-2">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto">
        {Array.from({ length: 12 }).map((_, monthIndex) => {
          const monthName = new Date(year, monthIndex, 1).toLocaleDateString('id-ID', { month: 'long' });
          const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
          const firstDayOfWeek = new Date(year, monthIndex, 1).getDay(); // 0 is Sunday
          
          return (
            <div key={monthIndex} className="border border-slate-200 rounded-lg p-4 bg-white shadow-sm">
              <h3 className="text-center font-bold text-slate-800 mb-3">{monthName}</h3>
              <div className="grid grid-cols-7 gap-x-0 text-center mb-1">
                {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day, i) => (
                  <div key={i} className="text-[10px] font-semibold text-slate-400">{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-x-0 gap-y-1">
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-7 w-full"></div>
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dateNum = i + 1;
                  const dateStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(dateNum).padStart(2, '0')}`;
                  
                  const activeEvent = getEventForDay(dateStr);
                  let styleObj: React.CSSProperties = {};
                  let classes = "h-7 w-full flex items-center justify-center text-[13px] font-bold transition-all ";
                  
                  if (activeEvent) {
                    const startT = new Date(activeEvent.date).getTime();
                    const endT = activeEvent.endDate ? new Date(activeEvent.endDate).getTime() : startT;
                    const currentT = new Date(dateStr).getTime();
                    
                    const isStart = currentT === startT;
                    const isEnd = currentT === endT;
                    const dayOfWeek = new Date(dateStr).getDay(); // 0 is Sunday, 6 is Saturday
                    
                    const typeObj = eventTypes.find(x => x.id === activeEvent.type) || eventTypes[0];
                    const color = typeObj ? typeObj.color : '#64748b';
                    
                    styleObj.backgroundColor = `${color}4D`;
                    styleObj.color = '#000000'; 
                    
                    classes += " hover:brightness-95";
                    
                    if (isStart && isEnd) {
                      classes += " rounded-full";
                    } else {
                      if (isStart || dayOfWeek === 0) classes += " rounded-l-full";
                      if (isEnd || dayOfWeek === 6) classes += " rounded-r-full";
                    }
                  } else {
                    classes += " rounded-full text-slate-700 hover:bg-slate-100 hover:scale-110 active:scale-95";
                  }
                  
                  return (
                    <button
                      key={dateNum}
                      onClick={() => handleDayClick(dateStr)}
                      className={classes}
                      style={styleObj}
                    >
                      {dateNum}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

