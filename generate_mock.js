const fs = require("fs");

const santriRaw = `1,Alip Patriadi,santri,SN-001
2,Amilia Shabirina,santri,SN-002
3,Ashy Shifa Nabila Putri,santri,SN-003
4,Aulia Zahira,santri,SN-004
5,Fatimah Azzahra,santri,SN-005
6,Hafizzah,santri,SN-006
7,Meysah Nafiza Ayu,santri,SN-007
8,Salsabila Azka Annisa,santri,SN-008
9,Andista Haykal Fernando,santri,SN-009
10,Dani,santri,SN-010
11,Fikri Ardinata,santri,SN-011
12,Zuhair Ramadhan,santri,SN-012
13,Dhafa Hidayatullah,santri,SN-013
14,Khairiy Iqbal,santri,SN-014
15,Mahezza Arya Taraja,santri,SN-015
16,Muhammad Dzaki Darmawan,santri,SN-016
17,Muhammad Hasbi Yallah,santri,SN-017
18,Rafa Shufi Al Fitroh,santri,SN-018
19,Yusuf Abdurrahman,santri,SN-019
20,Aira Salsabila Sahara,santri,SN-020
21,Fadhilah Azzahra,santri,SN-021
22,Inayya Feby Alysha,santri,SN-022
23,Naila Andarra,santri,SN-023
24,Putri Seira Amelia,santri,SN-024
25,Syifa Azzahra,santri,SN-025
26,Tiara Wulandari,santri,SN-026
27,Vaeneza Azura Sanjaya,santri,SN-027
28,Zhafira Sanlovki,santri,SN-028
29,Adam Khoirul Bahir,santri,SN-029
30,Ahmad Arthur Al Fauzan,santri,SN-030
31,Fauzan Allamah Ahmad,santri,SN-031
32,Fadhiil Anugerah Darmawan,santri,SN-032
33,Ihsan Haditia Akbar,santri,SN-033
34,Muhammad Ibra Ramadhan,santri,SN-034
35,Rendi Parero,santri,SN-035
36,Reza Syahputra,santri,SN-036
37,Riko Erlendes,santri,SN-037
38,Karin Triyona,santri,SN-038
39,Meisa Nur Zafirah,santri,SN-039
40,Muslimah Rahma,santri,SN-040
41,Nailah Miftahul Jannah,santri,SN-041
42,Nawa Ramdani,santri,SN-042
43,Syakirah,santri,SN-043
44,Uswatun Hasanah,santri,SN-044
45,Wahida,santri,SN-045
46,Washifa Althaf,santri,SN-046
47,Adhitiya Sambangjalu Danan Jaya,santri,SN-047
48,Arga Frandisto,santri,SN-048
49,Arshad Arsalan,santri,SN-049
50,Bilal Al Mukaromah,santri,SN-050
51,Daud,santri,SN-051
52,Fahmi Al Mubarokfury,santri,SN-052
53,Ivan Salim,santri,SN-053
54,Jastin Al Fajri,santri,SN-054
55,Muhammad Hafizhul Huda,santri,SN-055
56,Raihan Achmad Zaky,santri,SN-056
57,Risqi Ahmad,santri,SN-057
58,Syafiq Misyari Rosyid,santri,SN-058
59,Yahya Azka Faiz,santri,SN-059
60,Adifa Aulia,santri,SN-060
61,Aila Ismy Al Mukminin,santri,SN-061
62,Amirah Shakila A.,santri,SN-062
63,Andini Putri Sanera,santri,SN-063
64,Aqila Filza Fazura,santri,SN-064
65,Fanny Afnan Jannati,santri,SN-065
66,Hanifah Azzahra,santri,SN-066
67,Hauraa Ghitsaa,santri,SN-067
68,Khansa Azh Zhafira,santri,SN-068
69,Sinta Zakiyya Janna,santri,SN-069
70,Abdurrahman Hafidz Al Ghazali,santri,SN-070
71,Arli Dwi Putra,santri,SN-071
72,Muhammad Aidan Zein,santri,SN-072
73,Muhammad Azka Altaf,santri,SN-073
74,Abu Abdillah Sahel,santri,SN-074
75,Adli Fauzi,santri,SN-075
76,Dino Adhi Tio P.,santri,SN-076
77,Faiz Ibrahim Zanis,santri,SN-077
78,Fariz Abdurrahman Zanis,santri,SN-078
79,Hafidz Nuzul Ziqri,santri,SN-079
80,Ishaq,santri,SN-080
81,Kania Az Zahra Putri,santri,SN-081
82,Muhammad Faiz Hamidan Darusalam,santri,SN-082
83,Muhammad Nizar Almair,santri,SN-083
84,Perwira Arvhi Dirgantara,santri,SN-084
85,Putriana Salamah,santri,SN-085
86,Raisa Shidqin Al Hesa,santri,SN-086
87,Rayyan Jinan Al Tauhid,santri,SN-087
88,Azzah Alnahua Zahra,santri,SN-088
89,Daud Alfarizi,santri,SN-089
90,Farzan,santri,SN-090
91,Khalid Abizar Sanjaya,santri,SN-091
92,Kholid Al Amiry,santri,SN-092
93,Muhammad Rafan Yazid Al Hesa,santri,SN-093
94,Maher Yuda Kusuma,santri,SN-094
95,Muhammad,santri,SN-095
96,Sumayyah Zalfa,santri,SN-096
97,Ummu Hafidz Haniya,santri,SN-097`;

const guruRaw = `1,Muhammad Abdurrahman,guru,GR-001
2,Muhammad Ammar Al Afghani,guru,GR-002
3,Habib Abdullah,guru,GR-003
4,Fauzan Zaidan Ulwan,guru,GR-004
5,Muhammad Khubaib Al Jundi,guru,GR-005
6,Muslihan,guru,GR-006
7,Fikri Alfarabi,guru,GR-007
8,Akbar Ali Munghayatsyah,guru,GR-008
9,Aulia Dwi Safitri,guru,GR-009
10,Annisa Azzahra Mirizon,guru,GR-010
11,Alma Dewi Athmadinna,guru,GR-011
12,Aprilli Sekar Arum,guru,GR-012
13,Ummu Daud,guru,GR-013
14,Uswatun Hasanah,guru,GR-014
15,Anggil Engelic,guru,GR-015
16,Mayan Sari,guru,GR-016
17,Marcheela Fairuz Syakiila,guru,GR-017
18,Aqilah Utami Dianto,guru,GR-018
19,Ummu Yusuf,guru,GR-019
20,Selfiati,guru,GR-020
21,Nurhasanah,guru,GR-021
22,Novanza Azhari,guru,GR-022
23,Ahmad Zhofran Putra Setiawan,guru,GR-023
24,Rian Hidayat,guru,GR-024`;

const stafRaw = `1,Loven Intresno,staf,STF-001
2,Romzi Anggara,staf,STF-002
3,Rudi Antoni,staf,STF-003
4,,staf,STF-004
5,,staf,STF-005
6,,staf,STF-006
7,,staf,STF-007`;

const santris = santriRaw.split("\n").map(l => l.split(","));
const gurus = guruRaw.split("\n").map(l => l.split(","));
const stafs = stafRaw.split("\n").map(l => l.split(","));

let kelasOptions = ["1A", "1B", "2A", "2B", "3A", "3B", "1A-Pi", "2A-Pi", "3A-Pi"];
let asramaOptions = ["Umar", "Ali", "Utsman", "Abdurrahman", "Khadijah", "Aisyah"];

let santriOut = santris.map((row) => {
  const [no, nama, cat, id] = row;
  const isFemale = nama.toLowerCase().match(/putri|zahra|salsabila|shifa|amilia|nafiza|inayya|nawa|syakirah|uswatun|wahida|amirah|haura/);
  const jk = isFemale ? "P" : "L";
  const asrama = isFemale ? "Khadijah" : asramaOptions[Number(no) % 4];
  const kelas = isFemale ? "1A-Pi" : kelasOptions[Number(no) % 6];
  return `  { id: "${id}", nama: "${nama}", kelas: "${kelas}", asrama: "${asrama}", jenisKelamin: "${jk}", tempatLahir: "Kota ${id}", tanggalLahir: "2012-01-01", alamat: "Jl. Data ${id}", halaqah: "Halaqah Ustadz ${nama}", namaWali: "Wali ${nama.split(' ')[0]}", teleponWali: "0812000${no}", status: "Aktif" }`;
});

let guruOut = gurus.map((row) => {
  const [no, nama, cat, id] = row;
  return `  { id: "${id}", nama: "${nama}", jabatan: "Pengajar", kategori: "Pengajar", email: "guru${no}@albani.sch.id", telepon: "081200${no}", status: "Aktif", mengajar: ["Pelajaran"] }`;
});

let stafOut = stafs.map((row) => {
  const [no, nama, cat, id] = row;
  if (!nama) return "";
  return `  { id: "${id}", nama: "${nama}", jabatan: "Staf", kategori: "Administrasi", email: "staf${no}@albani.sch.id", telepon: "083200${no}", status: "Aktif", mengajar: [] }`;
}).filter(s => s);

const code = `// =============================================
// AlbaniApp — Mock Data & Types
// Data demo untuk semua halaman admin
// =============================================

// ====== TYPES ======

export type Role = "admin" | "guru" | "wali";

export interface UserAccount {
  id: string;
  nama: string;
  email: string;
  role: Role;
}

export interface Santri {
  id: string;
  nama: string;
  kelas: string;
  asrama: string;
  jenisKelamin: "L" | "P";
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  halaqah: string;
  namaWali: string;
  teleponWali: string;
  status: "Aktif" | "Tidak Aktif";
}

export interface Staf {
  id: string;
  nama: string;
  jabatan: string;
  kategori: "Pengajar" | "Administrasi" | "Keasramaan" | "Operasional";
  email: string;
  telepon: string;
  status: "Aktif" | "Tidak Aktif";
  mengajar: string[];
}

export interface JenisPoin {
  id: number;
  nama: string;
  jenis: "Penghargaan" | "Pelanggaran";
  bobot: number;
  aktif: boolean;
  keterangan: string;
}

export interface KategoriPerizinan {
  id: number;
  nama: string;
  kodeWarna: string;
  aktif: boolean;
}

export interface RiwayatPoin {
  id: number;
  santriId: string;
  jenis: "Penghargaan" | "Pelanggaran";
  tindakan: string;
  poin: number;
  isCritical: boolean;
  tanggal: string;
  guruId: string;
  keterangan: string;
}

export interface Perizinan {
  id: number;
  santriId: string;
  kategori: string;
  kodeWarna: string;
  mulai: string;
  selesai: string;
  catatan: string;
  guruId: string;
  status: "Aktif" | "Selesai";
}

export interface Informasi {
  id: number;
  judul: string;
  ringkasan: string;
  tipe: "Pengumuman" | "Artikel" | "Jadwal";
  targetAudiens: "Semua" | "Guru" | "Wali";
  tanggal: string;
  penulis: string;
}

export interface JadwalItem {
  id: number;
  hari: string;
  jamKe: number;
  namaMapel: string;
  guruId: string;
  guru: string;
  kelas: string;
}

export interface HalaqahGroup {
  id: number;
  nama: string;
  guruId: string;
  guru: string;
  kategori: string;
  jumlahSantri: number;
  targetMingguan: string;
}

export interface TahunAjaran {
  id: number;
  nama: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  aktif: boolean;
}

export interface DashboardStats {
  totalSantri: number;
  totalStaf: number;
  totalWali: number;
  santriAktif: number;
  stafAktif: number;
  santriSakit: number;
  prestasiPekan: number;
  pelanggaranPekan: number;
  izinAktif: number;
  antreanSync: number;
  kehadiranHariIni: number;
}

export const demoAccounts: Record<Role, UserAccount> = {
  admin: {
    id: "ADM-001",
    nama: "Ahmad Fadhil",
    email: "admin@albaniapp.id",
    role: "admin",
  },
  guru: {
    id: "GR-005",
    nama: "Muhammad Khubaib Al Jundi",
    email: "hanif@albaniapp.id",
    role: "guru",
  },
  wali: {
    id: "WLI-042",
    nama: "Budi Santoso",
    email: "budi.s@email.com",
    role: "wali",
  },
};

export interface AktivitasTerbaru {
  id: number;
  aksi: string;
  pelaku: string;
  waktu: string;
  tipe: "poin" | "izin" | "absensi" | "halaqah" | "info";
}

// Use this to trigger re-renders on the dashboard when mock data is updated
export let stafTrigger = 0;
export const emitStafUpdate = () => { stafTrigger = Date.now(); };

export let santriTrigger = 0;
export const emitSantriUpdate = () => { santriTrigger = Date.now(); };

// ====== DASHBOARD STATS ======

export const dashboardStats: DashboardStats = {
  get totalSantri() { return santriData.length; },
  get totalStaf() { return stafData.length; },
  get totalWali() { return new Set(santriData.map(s => s.namaWali)).size; },
  get santriAktif() { return santriData.filter(h => h.status === "Aktif").length; },
  get stafAktif() { return stafData.filter(h => h.status === "Aktif").length; },
  santriSakit: 18,
  prestasiPekan: 47,
  pelanggaranPekan: 23,
  izinAktif: 12,
  antreanSync: 42,
  kehadiranHariIni: 97.2,
};

// ====== SANTRI ======

export const santriData: Santri[] = [
${santriOut.join(",\n")}
];

// ====== STAF ======

export const stafData: Staf[] = [
${guruOut.join(",\n")},
${stafOut.join(",\n")}
];

// ====== KONFIGURASI POIN ======

export const jenisPoinData: JenisPoin[] = [
  { id: 1, nama: "Hafalan Sempurna", jenis: "Penghargaan", bobot: 15, aktif: true, keterangan: "Hafalan tanpa kesalahan dalam satu sesi" },
  { id: 2, nama: "Prestasi Akademik", jenis: "Penghargaan", bobot: 10, aktif: true, keterangan: "Nilai ujian di atas 90" },
  { id: 3, nama: "Kedisiplinan Terpuji", jenis: "Penghargaan", bobot: 5, aktif: true, keterangan: "Tidak ada catatan negatif selama sebulan" },
  { id: 4, nama: "Terlambat", jenis: "Pelanggaran", bobot: -5, aktif: true, keterangan: "Terlambat masuk kelas atau kegiatan" },
  { id: 5, nama: "Tidak Mengikuti Sholat Berjamaah", jenis: "Pelanggaran", bobot: -10, aktif: true, keterangan: "Absen sholat wajib berjamaah tanpa alasan" },
  { id: 6, nama: "Membawa Barang Terlarang", jenis: "Pelanggaran", bobot: -50, aktif: true, keterangan: "Membawa HP, alat elektronik, atau barang terlarang lainnya" },
  { id: 7, nama: "Keluar Tanpa Izin", jenis: "Pelanggaran", bobot: -75, aktif: true, keterangan: "Meninggalkan komplek pesantren tanpa izin" },
  { id: 8, nama: "Membantu Kegiatan", jenis: "Penghargaan", bobot: 8, aktif: true, keterangan: "Aktif membantu acara atau kegiatan pesantren" },
];

export const kategoriPerizinanData: KategoriPerizinan[] = [
  { id: 1, nama: "Sakit", kodeWarna: "#EF4444", aktif: true },
  { id: 2, nama: "Izin Keluar", kodeWarna: "#F59E0B", aktif: true },
  { id: 3, nama: "Menginap", kodeWarna: "#3B82F6", aktif: true },
  { id: 4, nama: "Paket", kodeWarna: "#10B981", aktif: true },
  { id: 5, nama: "Kunjungan Wali", kodeWarna: "#8B5CF6", aktif: true },
];

export const riwayatPoinData: RiwayatPoin[] = [
  { id: 1, santriId: "SN-001", jenis: "Penghargaan", tindakan: "Hafalan Sempurna", poin: 15, isCritical: false, tanggal: "2026-04-17", guruId: "GR-024", keterangan: "Hafal Juz 30 tanpa kesalahan" },
  { id: 2, santriId: "SN-002", jenis: "Pelanggaran", tindakan: "Terlambat", poin: -5, isCritical: false, tanggal: "2026-04-17", guruId: "GR-005", keterangan: "Terlambat masuk kelas pagi 15 menit" },
  { id: 3, santriId: "SN-004", jenis: "Penghargaan", tindakan: "Prestasi Akademik", poin: 10, isCritical: false, tanggal: "2026-04-16", guruId: "GR-003", keterangan: "Nilai ujian Tafsir: 95" },
  { id: 4, santriId: "SN-006", jenis: "Pelanggaran", tindakan: "Membawa Barang Terlarang", poin: -50, isCritical: true, tanggal: "2026-04-16", guruId: "STF-001", keterangan: "Kedapatan membawa HP di asrama" },
  { id: 5, santriId: "SN-005", jenis: "Penghargaan", tindakan: "Membantu Kegiatan", poin: 8, isCritical: false, tanggal: "2026-04-15", guruId: "GR-001", keterangan: "Membantu persiapan acara Maulid" },
  { id: 6, santriId: "SN-009", jenis: "Pelanggaran", tindakan: "Tidak Mengikuti Sholat Berjamaah", poin: -10, isCritical: false, tanggal: "2026-04-15", guruId: "STF-001", keterangan: "Absen sholat Dzuhur berjamaah" },
  { id: 7, santriId: "SN-013", jenis: "Penghargaan", tindakan: "Hafalan Sempurna", poin: 15, isCritical: false, tanggal: "2026-04-14", guruId: "GR-010", keterangan: "Hafal Surah Al-Mulk sempurna" },
  { id: 8, santriId: "SN-007", jenis: "Pelanggaran", tindakan: "Keluar Tanpa Izin", poin: -75, isCritical: true, tanggal: "2026-04-14", guruId: "STF-001", keterangan: "Keluar komplek pesantren tanpa izin malam hari" },
  { id: 9, santriId: "SN-008", jenis: "Penghargaan", tindakan: "Kedisiplinan Terpuji", poin: 5, isCritical: false, tanggal: "2026-04-13", guruId: "GR-001", keterangan: "Tanpa catatan pelanggaran selama Maret 2026" },
  { id: 10, santriId: "SN-010", jenis: "Pelanggaran", tindakan: "Terlambat", poin: -5, isCritical: false, tanggal: "2026-04-13", guruId: "GR-005", keterangan: "Terlambat hadir di halaqah pagi" },
];

export const perizinanData: Perizinan[] = [
  { id: 1, santriId: "SN-001", kategori: "Sakit", kodeWarna: "#EF4444", mulai: "2026-04-16", selesai: "2026-04-18", catatan: "Demam tinggi, istirahat di UKS", guruId: "GR-005", status: "Aktif" },
  { id: 2, santriId: "SN-003", kategori: "Kunjungan Wali", kodeWarna: "#8B5CF6", mulai: "2026-04-17", selesai: "2026-04-17", catatan: "Wali datang berkunjung dari Surabaya", guruId: "GR-005", status: "Selesai" },
  { id: 3, santriId: "SN-004", kategori: "Izin Keluar", kodeWarna: "#F59E0B", mulai: "2026-04-15", selesai: "2026-04-15", catatan: "Kontrol ke dokter gigi", guruId: "GR-003", status: "Selesai" },
  { id: 4, santriId: "SN-014", kategori: "Menginap", kodeWarna: "#3B82F6", mulai: "2026-04-14", selesai: "2026-04-16", catatan: "Acara keluarga di rumah", guruId: "GR-010", status: "Selesai" },
  { id: 5, santriId: "SN-006", kategori: "Sakit", kodeWarna: "#EF4444", mulai: "2026-04-17", selesai: "2026-04-19", catatan: "Sakit perut, sudah diberi obat", guruId: "STF-001", status: "Aktif" },
  { id: 6, santriId: "SN-015", kategori: "Paket", kodeWarna: "#10B981", mulai: "2026-04-17", selesai: "2026-04-17", catatan: "Menerima paket kiriman dari wali", guruId: "STF-002", status: "Selesai" },
];

export const informasiData: Informasi[] = [
  { id: 1, judul: "Jadwal Ujian Akhir Semester Genap 2025/2026", ringkasan: "Ujian akan dilaksanakan tanggal 15-22 Mei 2026. Seluruh santri wajib mempersiapkan diri.", tipe: "Pengumuman", targetAudiens: "Semua", tanggal: "2026-04-17", penulis: "Admin" },
  { id: 2, judul: "Rekap Kesehatan Pagi — 18 Santri Tercatat Sakit", ringkasan: "Mayoritas dari Asrama Umar. Mohon guru dan musyrif memantau kondisi santri.", tipe: "Pengumuman", targetAudiens: "Guru", tanggal: "2026-04-18", penulis: "UKS" },
  { id: 3, judul: "Prestasi Pekan Ini — 47 Santri Berprestasi", ringkasan: "Masuk daftar apresiasi hafalan dan akademik.", tipe: "Artikel", targetAudiens: "Semua", tanggal: "2026-04-17", penulis: "Admin" },
  { id: 4, judul: "Perubahan Jadwal Halaqah Sore", ringkasan: "Efektif mulai 20 April 2026, halaqah sore dimulai pukul 15.30 WIB.", tipe: "Jadwal", targetAudiens: "Guru", tanggal: "2026-04-16", penulis: "Mudir Pendidikan" },
  { id: 5, judul: "Panduan Persiapan Ramadhan 1448H", ringkasan: "Informasi lengkap mengenai kegiatan Ramadhan dan jadwal khusus pesantren.", tipe: "Artikel", targetAudiens: "Semua", tanggal: "2026-04-15", penulis: "Admin" },
];

export const jadwalData: JadwalItem[] = [
  { id: 1, hari: "Senin", jamKe: 1, namaMapel: "Tahfizh", guruId: "GR-024", guru: "Ustadz Yusuf Qardhawi", kelas: "1A" },
  { id: 2, hari: "Senin", jamKe: 2, namaMapel: "Nahwu", guruId: "GR-005", guru: "Ustadz Muhammad Hanif", kelas: "1A" },
  { id: 3, hari: "Senin", jamKe: 3, namaMapel: "Fiqih", guruId: "GR-001", guru: "Ustadz Ahmad Fadhil", kelas: "1A" },
  { id: 4, hari: "Senin", jamKe: 1, namaMapel: "Tafsir", guruId: "GR-003", guru: "Ustadz Ibrahim Khalil", kelas: "2A" },
  { id: 5, hari: "Senin", jamKe: 2, namaMapel: "Aqidah", guruId: "GR-010", guru: "Ustadzah Fatimah Rahim", kelas: "1A-Pi" }
];

export const halaqahData: HalaqahGroup[] = [
  { id: 1, nama: "Halaqah Ustadz Yusuf Qardhawi", guruId: "GR-024", guru: "Ustadz Yusuf Qardhawi", kategori: "Al-Qur'an", jumlahSantri: 45, targetMingguan: "1-2 halaman/hari" },
  { id: 4, nama: "Halaqah Ustadz Muhammad Hanif", guruId: "GR-005", guru: "Ustadz Muhammad Hanif", kategori: "Al-Qur'an", jumlahSantri: 42, targetMingguan: "Perbaikan bacaan" }
];

export const tahunAjaranData: TahunAjaran[] = [
  { id: 1, nama: "2024/2025", tanggalMulai: "2024-07-15", tanggalSelesai: "2025-06-30", aktif: false },
  { id: 2, nama: "2025/2026", tanggalMulai: "2025-07-14", tanggalSelesai: "2026-06-30", aktif: true }
];

export const aktivitasTerbaru: AktivitasTerbaru[] = [
  { id: 1, aksi: "Poin pelanggaran diinput", pelaku: "STF-001", waktu: "10 menit lalu", tipe: "poin" },
  { id: 2, aksi: "Izin kesehatan disetujui", pelaku: "STF-002", waktu: "1 jam lalu", tipe: "izin" },
];
`;
fs.writeFileSync("/lib/mock-data.ts", code);
