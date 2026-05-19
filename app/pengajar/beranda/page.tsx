'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Calendar, Clock, Plus, X, Check, AlertCircle, MapPin, Search, User } from 'lucide-react';
import { usePengajarAuth } from '@/lib/pengajar-auth-context';
import { santriData, kelasData } from '@/lib/mock-data';
import type { SchedulerState, MapelKelasPengajar } from '@/app/dashboard/akademik/components/scheduler/types';
import type { JurnalEntry } from '@/app/dashboard/akademik/jurnal/JurnalRiwayat';

const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export default function PengajarBerandaPage() {
  const { pengajar, isLoading, logout } = usePengajarAuth();
  const router = useRouter();

  const [scheduleData, setScheduleData] = useState<SchedulerState | null>(null);
  const [jurnalList, setJurnalList] = useState<JurnalEntry[]>([]);
  const [santriList, setSantriList] = useState(santriData);
  
  const [viewMode, setViewMode] = useState<'me' | 'all'>('me');
  const [now, setNow] = useState(new Date());

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<'Hadir' | 'Izin'>('Hadir');
  const [formStep, setFormStep] = useState<1 | 2>(1); // 1: Choose schedule, 2: Fill form
  
  // Schedule selected for the journal
  const [selectedJadwal, setSelectedJadwal] = useState<{
    id: string; // "day-period-kelas"
    mapelName: string;
    kelasName: string;
    jamMasuk: string;
    jamKeluar: string;
    hari: string;
  } | null>(null);

  // Form Data
  const [materi, setMateri] = useState('');
  const [catatan, setCatatan] = useState('');
  const [absenSantri, setAbsenSantri] = useState<Record<string, 'S'|'I'|'A'|null>>({});
  const [pengajarAbsenType, setPengajarAbsenType] = useState<'S'|'I'|'A'|null>(null);

  useEffect(() => {
    if (!isLoading && !pengajar) router.replace('/pengajar');
  }, [pengajar, isLoading, router]);

  useEffect(() => {
    // Load Schedule
    try {
      const storedSched = localStorage.getItem('pesantrenSchedulerV2');
      if (storedSched) setScheduleData(JSON.parse(storedSched));
    } catch {}
    // Load Jurnal
    try {
      const storedJurnal = localStorage.getItem('albaniapp_jurnal_kelas');
      if (storedJurnal) setJurnalList(JSON.parse(storedJurnal));
    } catch {}
    // Load Santri
    try {
      const storedSantri = localStorage.getItem('albaniapp_santri');
      if (storedSantri) setSantriList(JSON.parse(storedSantri));
    } catch {}

    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading || !pengajar) return null;

  // Process schedule data for easy rendering
  const days = scheduleData?.scheduleConfig?.days || [];
  const periods = scheduleData?.scheduleConfig?.periods || 0;
  const times = scheduleData?.scheduleConfig?.times || [];
  
  const allSchedules = useMemo(() => {
    const list: any[] = [];
    if (!scheduleData) return list;
    
    // We only use the first schedule page for simplicity, or all pages if needed
    const pageId = scheduleData.schedulePages?.[0]?.id || 'default';
    
    for (const day of days) {
      for (let p = 0; p < periods; p++) {
        for (const k of scheduleData.kelasList || []) {
          const key = `${pageId}-${day}-${p}-${k.id}`;
          const mapelKelasPengajarId = scheduleData.scheduleMap?.[key];
          if (mapelKelasPengajarId) {
            const detail = scheduleData.mapelKelasPengajarList?.find(m => m.id === mapelKelasPengajarId);
            if (detail) {
              const timeStr = times[p] || '00:00 - 00:00';
              const [jamMasuk, jamKeluar] = timeStr.split(' - ');
              list.push({
                id: key,
                day,
                periodIndex: p,
                jamMasuk,
                jamKeluar,
                kelasName: detail.kelasName,
                mapelName: detail.mapelName,
                pengajarId: detail.pengajarId,
                pengajarName: detail.pengajarName,
                color: detail.color,
              });
            }
          }
        }
      }
    }
    // Sort by day index, then period index
    return list.sort((a, b) => {
      const d1 = days.indexOf(a.day);
      const d2 = days.indexOf(b.day);
      if (d1 !== d2) return d1 - d2;
      return a.periodIndex - b.periodIndex;
    });
  }, [scheduleData, days, periods, times]);

  const currentDayName = HARI[now.getDay()];
  
  const mySchedulesToday = allSchedules.filter(s => s.day === currentDayName && s.pengajarId === pengajar.staffId);
  const mySchedulesAll = allSchedules.filter(s => s.pengajarId === pengajar.staffId);
  const displaySchedules = viewMode === 'me' ? mySchedulesAll : allSchedules;

  // Get santri for the selected class
  const santriInClass = useMemo(() => {
    if (!selectedJadwal) return [];
    return santriList.filter(s => s.kelas === selectedJadwal.kelasName).sort((a,b) => a.nama.localeCompare(b.nama));
  }, [selectedJadwal, santriList]);

  const handleOpenForm = (type: 'Hadir' | 'Izin') => {
    setFormType(type);
    setShowForm(true);
    setFormStep(1);
    setSelectedJadwal(null);
    setMateri('');
    setCatatan('');
    setAbsenSantri({});
    setPengajarAbsenType(null);
  };

  const handleSelectSchedule = (s: any) => {
    setSelectedJadwal({
      id: s.id,
      mapelName: s.mapelName,
      kelasName: s.kelasName,
      jamMasuk: s.jamMasuk,
      jamKeluar: s.jamKeluar,
      hari: s.day,
    });
    setFormStep(2);
  };

  const toggleSantriAbsen = (santriId: string, type: 'S'|'I'|'A') => {
    setAbsenSantri(prev => ({
      ...prev,
      [santriId]: prev[santriId] === type ? null : type
    }));
  };

  const submitForm = () => {
    if (!selectedJadwal) return;

    const dateStr = now.toISOString().slice(0,10);
    
    // Calculate names for S/I/A
    const namaSakit: string[] = [];
    const namaIzin: string[] = [];
    const namaAlpa: string[] = [];
    
    if (formType === 'Hadir') {
      for (const s of santriInClass) {
        const t = absenSantri[s.id];
        if (t === 'S') namaSakit.push(s.nama);
        if (t === 'I') namaIzin.push(s.nama);
        if (t === 'A') namaAlpa.push(s.nama);
      }
    }

    const entry: JurnalEntry = {
      id: 'jr-' + Date.now(),
      tanggal: dateStr,
      hari: selectedJadwal.hari,
      pengajarId: pengajar.staffId,
      pengajarNama: pengajar.nama,
      kelas: selectedJadwal.kelasName,
      mapel: selectedJadwal.mapelName,
      jamMasuk: selectedJadwal.jamMasuk,
      jamKeluar: selectedJadwal.jamKeluar,
      // If pengajar izin, set materi as Info
      materi: formType === 'Hadir' ? materi : `[Pengajar Izin: ${pengajarAbsenType || '-'}]`,
      sakit: namaSakit.length,
      izin: namaIzin.length,
      alpa: namaAlpa.length,
      namaSakit,
      namaIzin,
      namaAlpa,
      catatan: catatan,
    };

    const newList = [...jurnalList, entry];
    setJurnalList(newList);
    localStorage.setItem('albaniapp_jurnal_kelas', JSON.stringify(newList));
    
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-blue-600 text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg">
              {pengajar.nama.charAt(0)}
            </div>
            <div>
              <h1 className="font-semibold leading-tight">{pengajar.nama}</h1>
              <p className="text-[10px] text-blue-200">{pengajar.id}</p>
            </div>
          </div>
          <button onClick={() => { logout(); router.replace('/pengajar'); }} className="p-2 text-blue-100 hover:text-white hover:bg-blue-700 rounded-lg transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto p-4 space-y-6 pb-24">
        
        {/* Date / Today Summary */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-slate-500">
              <Calendar className="w-5 h-5 text-blue-500" />
              <span className="font-medium">{currentDayName}, {now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
            <div className="text-xl font-bold text-slate-800">
              {now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 flex items-center justify-between border border-blue-100">
            <div>
              <p className="text-sm text-blue-800 font-medium">Jadwal Anda Hari Ini</p>
              <p className="text-2xl font-bold text-blue-600">{mySchedulesToday.length} <span className="text-sm font-normal text-blue-600/70">kelas</span></p>
            </div>
            <Clock className="w-10 h-10 text-blue-200" />
          </div>
        </div>

        {/* Schedule Header & Filter */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Jadwal Kelas</h2>
          <div className="flex bg-slate-200/60 p-1 rounded-lg">
            <button onClick={() => setViewMode('me')} className={\`px-3 py-1.5 text-xs font-semibold rounded-md transition-all \${viewMode === 'me' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}\`}>Jadwal Saya</button>
            <button onClick={() => setViewMode('all')} className={\`px-3 py-1.5 text-xs font-semibold rounded-md transition-all \${viewMode === 'all' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}\`}>Semua Jadwal</button>
          </div>
        </div>

        {/* Schedule List (Timeline style) */}
        <div className="space-y-4">
          {days.filter(d => displaySchedules.some(s => s.day === d)).map(day => (
            <div key={day} className="mb-6">
              <h3 className={\`text-sm font-bold mb-3 flex items-center gap-2 \${day === currentDayName ? 'text-blue-600' : 'text-slate-500'}\`}>
                {day}
                {day === currentDayName && <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">Hari Ini</span>}
              </h3>
              <div className="space-y-3 relative before:absolute before:inset-0 before:ml-[39px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                {displaySchedules.filter(s => s.day === day).map((sched, idx) => {
                  const isPast = day !== currentDayName && days.indexOf(day) < days.indexOf(currentDayName); // Rough past estimation
                  return (
                    <div key={sched.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      {/* Timeline dot */}
                      <div className="flex items-center justify-center w-8 h-8 rounded-full border-4 border-white bg-slate-200 text-slate-500 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10" style={{ backgroundColor: sched.color }}>
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </div>
                      
                      {/* Card */}
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl shadow-sm border border-slate-100 hover:border-slate-200 transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <span className="text-xs font-mono font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                            {sched.jamMasuk} - {sched.jamKeluar}
                          </span>
                          <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-md">
                            Kls {sched.kelasName}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-800 text-base">{sched.mapelName}</h4>
                        <div className="flex items-center gap-1.5 mt-2 text-sm text-slate-500">
                          <User className="w-4 h-4" />
                          <span className="truncate">{sched.pengajarName}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {displaySchedules.length === 0 && (
            <div className="text-center py-12 text-slate-400 bg-white border border-slate-200 rounded-xl border-dashed">
              Tidak ada jadwal tersedia.
            </div>
          )}
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 group">
        <button className="w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-xl shadow-blue-600/30 transition-transform active:scale-95">
          <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform" />
        </button>
        {/* Menu Items */}
        <div className="absolute bottom-full right-0 mb-4 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto transition-all duration-200 flex flex-col gap-2 items-end">
          <button onClick={() => handleOpenForm('Izin')} className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl shadow-lg border border-slate-100 hover:bg-slate-50 transition-colors">
            <span className="text-sm font-semibold text-slate-700">Saya Izin</span>
            <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </button>
          <button onClick={() => handleOpenForm('Hadir')} className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl shadow-lg border border-slate-100 hover:bg-slate-50 transition-colors">
            <span className="text-sm font-semibold text-slate-700">Isi Jurnal (Hadir)</span>
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Check className="w-4 h-4" />
            </div>
          </button>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-sm transition-opacity">
          <div className="bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 sm:rounded-t-2xl">
              <h2 className="font-bold text-slate-800">
                {formStep === 1 ? 'Pilih Jadwal Kelas' : (formType === 'Hadir' ? 'Isi Jurnal Kelas' : 'Izin Mengajar')}
              </h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step 1: Select Schedule */}
            {formStep === 1 && (
              <div className="p-5 overflow-y-auto">
                <p className="text-sm text-slate-500 mb-4">Pilih jadwal kelas Anda pada hari ini ({currentDayName}):</p>
                <div className="space-y-2">
                  {mySchedulesToday.length === 0 ? (
                    <p className="text-sm text-slate-400 italic text-center py-6">Anda tidak memiliki jadwal hari ini.</p>
                  ) : (
                    mySchedulesToday.map(s => (
                      <button key={s.id} onClick={() => handleSelectSchedule(s)} className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-colors group">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-md">{s.kelasName}</span>
                          <span className="text-xs font-mono text-slate-500">{s.jamMasuk} - {s.jamKeluar}</span>
                        </div>
                        <p className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors">{s.mapelName}</p>
                      </button>
                    ))
                  )}
                </div>
                {/* Fallback to pick any schedule if needed (optional) */}
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <p className="text-xs text-slate-400 mb-2">Atau pilih dari semua jadwal Anda:</p>
                  <select onChange={e => {
                    const found = mySchedulesAll.find(s => s.id === e.target.value);
                    if (found) handleSelectSchedule(found);
                  }} className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white" defaultValue="">
                    <option value="" disabled>-- Pilih Jadwal Lain --</option>
                    {mySchedulesAll.map(s => (
                      <option key={s.id} value={s.id}>{s.day}, {s.jamMasuk} - Kelas {s.kelasName} ({s.mapelName})</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Step 2: Fill Details */}
            {formStep === 2 && selectedJadwal && (
              <div className="p-5 overflow-y-auto space-y-5">
                {/* Pre-filled info card */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <div><span className="text-slate-400 text-xs block">Tanggal</span><span className="font-semibold text-slate-700">{selectedJadwal.hari}, {now.toLocaleDateString('id-ID')}</span></div>
                  <div><span className="text-slate-400 text-xs block">Kelas</span><span className="font-semibold text-slate-700">{selectedJadwal.kelasName}</span></div>
                  <div><span className="text-slate-400 text-xs block">Mata Pelajaran</span><span className="font-semibold text-slate-700">{selectedJadwal.mapelName}</span></div>
                  <div><span className="text-slate-400 text-xs block">Waktu</span><span className="font-mono font-medium text-slate-700">{selectedJadwal.jamMasuk} - {selectedJadwal.jamKeluar}</span></div>
                </div>

                {formType === 'Hadir' ? (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Materi yang diajarkan</label>
                      <input type="text" value={materi} onChange={e => setMateri(e.target.value)} placeholder="Topik atau bab..." className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Absensi Santri</label>
                      <div className="border border-slate-200 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                        {santriInClass.length === 0 ? (
                          <div className="p-4 text-center text-sm text-slate-500">Tidak ada data santri di kelas ini.</div>
                        ) : (
                          santriInClass.map((s, idx) => (
                            <div key={s.id} className={\`flex items-center justify-between p-3 \${idx !== santriInClass.length - 1 ? 'border-b border-slate-100' : ''}\`}>
                              <span className="text-sm text-slate-700 truncate pr-2">{s.nama}</span>
                              <div className="flex bg-slate-100 p-1 rounded-lg gap-1 shrink-0">
                                <button type="button" onClick={() => toggleSantriAbsen(s.id, 'S')} className={\`w-7 h-7 rounded-md text-xs font-bold transition-colors \${absenSantri[s.id] === 'S' ? 'bg-red-500 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}\`}>S</button>
                                <button type="button" onClick={() => toggleSantriAbsen(s.id, 'I')} className={\`w-7 h-7 rounded-md text-xs font-bold transition-colors \${absenSantri[s.id] === 'I' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}\`}>I</button>
                                <button type="button" onClick={() => toggleSantriAbsen(s.id, 'A')} className={\`w-7 h-7 rounded-md text-xs font-bold transition-colors \${absenSantri[s.id] === 'A' ? 'bg-slate-500 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}\`}>A</button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1.5">* Kosongkan jika santri hadir.</p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Catatan (Opsional)</label>
                      <textarea value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Catatan kelas..." className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px]" />
                    </div>
                  </>
                ) : (
                  <>
                    {/* IZIN FORM */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Jenis Ketidakhadiran Anda</label>
                      <div className="flex gap-3">
                        <label className={\`flex-1 flex flex-col items-center justify-center p-3 border-2 rounded-xl cursor-pointer transition-colors \${pengajarAbsenType === 'S' ? 'border-red-500 bg-red-50' : 'border-slate-200 hover:border-slate-300'}\`}>
                          <input type="radio" name="p_absen" className="sr-only" onChange={() => setPengajarAbsenType('S')} />
                          <span className={\`text-lg font-bold \${pengajarAbsenType === 'S' ? 'text-red-600' : 'text-slate-400'}\`}>Sakit</span>
                        </label>
                        <label className={\`flex-1 flex flex-col items-center justify-center p-3 border-2 rounded-xl cursor-pointer transition-colors \${pengajarAbsenType === 'I' ? 'border-amber-500 bg-amber-50' : 'border-slate-200 hover:border-slate-300'}\`}>
                          <input type="radio" name="p_absen" className="sr-only" onChange={() => setPengajarAbsenType('I')} />
                          <span className={\`text-lg font-bold \${pengajarAbsenType === 'I' ? 'text-amber-600' : 'text-slate-400'}\`}>Izin</span>
                        </label>
                        <label className={\`flex-1 flex flex-col items-center justify-center p-3 border-2 rounded-xl cursor-pointer transition-colors \${pengajarAbsenType === 'A' ? 'border-slate-500 bg-slate-50' : 'border-slate-200 hover:border-slate-300'}\`}>
                          <input type="radio" name="p_absen" className="sr-only" onChange={() => setPengajarAbsenType('A')} />
                          <span className={\`text-lg font-bold \${pengajarAbsenType === 'A' ? 'text-slate-600' : 'text-slate-400'}\`}>Alpa</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Keterangan / Alasan</label>
                      <textarea value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Tuliskan keterangan ketidakhadiran..." className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 outline-none min-h-[100px]" required />
                    </div>
                  </>
                )}

                {/* Submit Action */}
                <div className="pt-2">
                  <button onClick={submitForm} disabled={formType === 'Hadir' ? !materi : (!pengajarAbsenType || !catatan)} className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold text-sm transition-colors shadow-lg shadow-blue-600/20">
                    Kirim Jurnal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
