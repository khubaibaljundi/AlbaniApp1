const fs = require('fs');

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

const stafRaw = `1,Muhammad Abdurrahman,guru,GR-001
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
24,Rian Hidayat,guru,GR-024
1,Loven Intresno,staf,STF-001
2,Romzi Anggara,staf,STF-002
3,Rudi Antoni,staf,STF-003
,,staf,STF-004
,,staf,STF-005
,,staf,STF-006
,,staf,STF-007`;

const mockKelas = ["1A", "1B", "2A", "2B", "3A", "3B", "1A-Pi", "2A-Pi", "3A-Pi"];
const mockAsrama = ["Umar", "Ali", "Utsman", "Abdurrahman", "Khadijah", "Aisyah"];
const mockKota = ["Bandung", "Jakarta", "Surabaya", "Semarang", "Yogyakarta", "Medan", "Bogor", "Depok", "Bekasi", "Tangerang", "Malang", "Cirebon", "Solo"];

const santriOut = [];
santriRaw.split('\n').filter(Boolean).forEach((line, i) => {
  const parts = line.split(',');
  const nama = parts[1];
  const id = parts[3];
  
  const isFemale = name => ['a', 'i', 'u', 'e', 'o'].includes(name.slice(-1).toLowerCase()) && !['daud', 'ahmad', 'bilal'].includes(name.toLowerCase());
  const gender = isFemale(nama.split(' ')[0]) && (i >= 60 || [1,2,3,4,6,7,-1].includes(i)) ? "P" : "L";
  
  const kelas = gender === "P" ? "1A-Pi" : mockKelas[i % 6];
  const asrama = gender === "P" ? mockAsrama[4 + (i%2)] : mockAsrama[i % 4];
  const kota = mockKota[i % mockKota.length];
  
  const wali = ["Budi Santoso", "Haris Munandar", "Dian Permata", "Rini Lestari", "Ahmad Kurniawan", "Fadlan Hakim"][i % 6];
  const telp = "081" + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
  
  santriOut.push(`  { id: "${id}", nama: "${nama}", kelas: "${kelas}", asrama: "${asrama}", jenisKelamin: "${gender}", tempatLahir: "${kota}", tanggalLahir: "2010-01-01", alamat: "Jl. Merdeka No. 12", halaqah: "Halaqah Ustadz Yusuf Qardhawi", namaWali: "${wali}", teleponWali: "${telp}", status: "Aktif" }`);
});

const stafOut = [];
stafRaw.split('\n').filter(Boolean).forEach((line, i) => {
  const parts = line.split(',');
  const nama = parts[1] || 'Staff Kosong';
  const kategori = parts[2] === 'guru' ? 'Pengajar' : (i % 2 === 0 ? 'Keasramaan' : 'Administrasi');
  const id = parts[3];
  
  let jabatan = 'Guru Tahfizh';
  if (kategori !== 'Pengajar') jabatan = 'Staff Administrasi';
  
  const email = (nama.split(' ')[0] || 'staff').toLowerCase() + '@albani.sch.id';
  
  stafOut.push(`  { id: "${id}", nama: "${nama}", jabatan: "${jabatan}", kategori: "${kategori}", email: "${email}", telepon: "081111222333", status: "Aktif", mengajar: ["Tahfizh", "Tajwid"] }`);
});

// Write to mock-data.ts
const code = fs.readFileSync('lib/mock-data.ts', 'utf8');

const updatedCode = code.replace(
  /export const santriData: Santri\[\] = \[([\s\S]*?)\];/,
  `export const santriData: Santri[] = [\n${santriOut.join(',\n')}\n];`
).replace(
  /export const stafData: Staf\[\] = \[([\s\S]*?)\];/,
  `export const stafData: Staf[] = [\n${stafOut.join(',\n')}\n];`
);

fs.writeFileSync('lib/mock-data.ts', updatedCode);
console.log("Mock data updated successfully.");
