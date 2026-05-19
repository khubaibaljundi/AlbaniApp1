"use client";

import React, { useState, useEffect, useMemo } from "react";
import { BookOpen, History, BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { stafData, kelasData } from "@/lib/mock-data";
import JurnalRiwayat from "./JurnalRiwayat";
import type { JurnalEntry } from "./JurnalRiwayat";
import JurnalDasbor from "./JurnalDasbor";

const STORAGE_KEY = "albaniapp_jurnal_kelas";

// Mock santri names per kelas for demo data
const mockNamaSantri: Record<string, string[]> = {
  '1A':    ['Alip Patriadi','Meysah Nafiza Ayu','Dhafa Hidayatullah','Yusuf Abdurrahman','Syifa Azzahra','Fauzan Allamah Ahmad','Riko Erlendes','Hafidz Nuzul Ziqri','Muhammad Azka Altaf','Khalid Abizar Sanjaya','Arshad Arsalan','Muhammad Hafizhul Huda','Syakirah'],
  '1B':    ['Khairiy Iqbal','Aira Salsabila Sahara','Tiara Wulandari','Fadhiil Anugerah Darmawan','Karin Triyona','Ishaq','Kholid Al Amiry','Amirah Shakila A.','Raihan Achmad Zaky','Uswatun Hasanah','Bilal Al Mukaromah'],
  '1A-Pi': ['Amilia Shabirina','Aulia Zahira','Salsabila Azka Annisa','Aila Ismy Al Mukminin','Andini Putri Sanera','Aqila Filza Fazura','Hauraa Ghitsaa','Khansa Azh Zhafira','Sinta Zakiyya Janna','Arli Dwi Putra','Kania Az Zahra Putri','Perwira Arvhi Dirgantara','Putriana Salamah','Raisa Shidqin Al Hesa','Ummu Hafidz Haniya','Abu Abdillah Sahel','Adli Fauzi','Dino Adhi Tio P.'],
  '2A':    ['Ashy Shifa Nabila Putri','Andista Haykal Fernando','Mahezza Arya Taraja','Fadhilah Azzahra','Vaeneza Azura Sanjaya','Ihsan Haditia Akbar','Meisa Nur Zafirah','Wahida','Daud','Risqi Ahmad','Rayyan Jinan Al Tauhid','Muhammad Rafan Yazid Al Hesa'],
  '2B':    ['Dani','Muhammad Dzaki Darmawan','Inayya Feby Alysha','Zhafira Sanlovki','Muhammad Ibra Ramadhan','Abdurrahman Hafidz Al Ghazali','Muhammad Faiz Hamidan Darusalam','Fahmi Al Mubarokfury','Syafiq Misyari Rosyid','Azzah Alnahua Zahra','Washifa Althaf','Maher Yuda Kusuma'],
  '3A':    ['Fatimah Azzahra','Fikri Ardinata','Muhammad Hasbi Yallah','Naila Andarra','Adam Khoirul Bahir','Nailah Miftahul Jannah','Rendi Parero','Faiz Ibrahim Zanis','Yahya Azka Faiz','Ivan Salim','Fanny Afnan Jannati','Muhammad Nizar Almair','Daud Alfarizi','Muhammad','Adhitiya Sambangjalu Danan Jaya'],
  '3B':    ['Hafizzah','Zuhair Ramadhan','Putri Seira Amelia','Rafa Shufi Al Fitroh','Ahmad Arthur Al Fauzan','Reza Syahputra','Farzan','Arga Frandisto','Fariz Abdurrahman Zanis','Hanifah Azzahra','Nawa Ramdani','Sumayyah Zalfa','Muhammad Aidan Zein','Jastin Al Fajri','Adifa Aulia'],
};

function pickNames(kelas: string, count: number): string[] {
  const pool = mockNamaSantri[kelas] || [];
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

// Generate realistic mock data
function generateMockEntries(): JurnalEntry[] {
  const pengajars = stafData.filter(s => s.kategori.includes('Pengajar')).slice(0, 8);
  const kelas = kelasData.map(k => k.nama);
  const mapels = ['Bahasa Arab','Aqidah','Tafsir','Hadis','Fiqih','Nahwu','Sharaf','Sirah','Tajwid'];
  const materis = [
    'Bab 1: Muqaddimah','Bab 2: Kaidah Dasar','Bab 3: Tata Bahasa','Latihan Soal',
    'Pembahasan PR','Review Materi','Ujian Harian','Diskusi Kelompok',
    'Presentasi Santri','Praktik Ibadah',"Muraja'ah",'Qira\'ah Jahriyyah',
  ];
  const entries: JurnalEntry[] = [];
  const days = ['Ahad','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];

  for (let i = 0; i < 40; i++) {
    const dayOffset = Math.floor(i / 4);
    const d = new Date(2026, 4, 1 + dayOffset); // May 2026
    if (d.getDay() === 0 || d.getDay() === 6) continue; // skip weekends
    const guru = pengajars[i % pengajars.length];
    const kls = kelas[i % kelas.length];
    const mp = mapels[i % mapels.length];
    const hour = 7 + (i % 4);
    const sakitCount = Math.random() < 0.3 ? Math.floor(Math.random() * 3) + 1 : 0;
    const izinCount  = Math.random() < 0.2 ? Math.floor(Math.random() * 2) + 1 : 0;
    const alpaCount  = Math.random() < 0.15 ? Math.floor(Math.random() * 2) + 1 : 0;
    entries.push({
      id: `jr-mock-${i}`,
      tanggal: d.toISOString().slice(0, 10),
      hari: days[d.getDay()],
      pengajarId: guru.id,
      pengajarNama: guru.nama,
      kelas: kls,
      mapel: mp,
      jamMasuk: `${String(hour).padStart(2,'0')}:00`,
      jamKeluar: `${String(hour).padStart(2,'0')}:45`,
      materi: materis[i % materis.length],
      sakit: sakitCount,
      izin: izinCount,
      alpa: alpaCount,
      namaSakit: pickNames(kls, sakitCount),
      namaIzin:  pickNames(kls, izinCount),
      namaAlpa:  pickNames(kls, alpaCount),
      catatan: i % 5 === 0 ? 'Santri aktif dan antusias' : i % 7 === 0 ? 'Ada santri yang perlu bimbingan tambahan' : '',
    });
  }
  return entries;
}

export default function JurnalKelasPage() {
  const [activeTab, setActiveTab] = useState<"riwayat" | "dasbor">("riwayat");
  const [entries, setEntries] = useState<JurnalEntry[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed: JurnalEntry[] = JSON.parse(raw);
        // Migrate old entries that don't have name arrays yet
        const migrated = parsed.map(e => ({
          ...e,
          namaSakit: e.namaSakit ?? [],
          namaIzin:  e.namaIzin  ?? [],
          namaAlpa:  e.namaAlpa  ?? [],
        }));
        setEntries(migrated);
      } catch {
        const mock = generateMockEntries();
        setEntries(mock);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mock));
      }
    } else {
      const mock = generateMockEntries();
      setEntries(mock);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mock));
    }
  }, []);

  const save = (list: JurnalEntry[]) => {
    setEntries(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const handleAdd = (e: JurnalEntry) => save([...entries, e]);
  const handleDelete = (id: string) => save(entries.filter(e => e.id !== id));

  const stafList = useMemo(() => {
    let list = stafData.filter(s => s.kategori.includes("Pengajar"));
    const raw = localStorage.getItem("albaniapp_staf");
    if (raw) { try { const p = JSON.parse(raw); list = p.filter((s: any) => s.kategori?.includes("Pengajar")); } catch {} }
    return list.map(s => ({ id: s.id, nama: s.nama }));
  }, []);

  const kelasList = useMemo(() => kelasData.map(k => k.nama), []);

  const mapelList = useMemo(() => {
    const raw = localStorage.getItem("pesantrenSchedulerV2");
    if (raw) {
      try { const p = JSON.parse(raw); return (p.mapelList || []).map((m: any) => m.name); } catch {}
    }
    return ["Bahasa Arab","Aqidah","Tafsir","Hadis","Fiqih","Nahwu","Sharaf","Sirah","Tajwid"];
  }, []);

  // Calculate scheduled slots from jadwal
  const scheduledSlots = useMemo(() => {
    const raw = localStorage.getItem("pesantrenSchedulerV2");
    if (raw) {
      try {
        const p = JSON.parse(raw);
        const config = p.scheduleConfig || { days: [], periods: 0 };
        const numClasses = (p.kelasList || []).length;
        return config.days.length * config.periods * numClasses;
      } catch {}
    }
    return 5 * 8 * kelasList.length; // default: 5 days * 8 periods * classes
  }, [kelasList]);

  const tabIdx = activeTab === "riwayat" ? 0 : 1;

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Jurnal Kelas" description="Laporan harian kegiatan belajar mengajar dari para pengajar.">
        <div className="relative flex bg-slate-100 p-1 rounded-xl">
          <div className="absolute top-1 bottom-1 bg-white shadow-sm rounded-lg transition-all duration-300 ease-out"
            style={{ width: `calc(50% - 4px)`, left: `calc(${tabIdx * 50}% + 2px)` }} />
          <button onClick={() => setActiveTab("riwayat")}
            className={`relative z-10 flex items-center gap-1.5 w-36 py-2 justify-center text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${activeTab === "riwayat" ? "text-blue-700" : "text-slate-500 hover:text-slate-700"}`}>
            <History className="w-4 h-4" /> Riwayat
          </button>
          <button onClick={() => setActiveTab("dasbor")}
            className={`relative z-10 flex items-center gap-1.5 w-36 py-2 justify-center text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${activeTab === "dasbor" ? "text-blue-700" : "text-slate-500 hover:text-slate-700"}`}>
            <BarChart3 className="w-4 h-4" /> Dasbor
          </button>
        </div>
      </PageHeader>

      <div className="flex-1 overflow-auto">
        <div className="p-0">
          {activeTab === "riwayat" && (
            <JurnalRiwayat entries={entries} onAdd={handleAdd} onDelete={handleDelete}
              stafList={stafList} kelasList={kelasList} mapelList={mapelList} />
          )}
          {activeTab === "dasbor" && (
            <JurnalDasbor entries={entries} kelasList={kelasList} stafList={stafList} scheduledSlots={scheduledSlots} />
          )}
        </div>
      </div>
    </div>
  );
}
