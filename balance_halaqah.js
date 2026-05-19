const fs = require('fs');

let code = fs.readFileSync('lib/mock-data.ts', 'utf8');

// Extract Santri array
const santriMatch = code.match(/export const santriData: Santri\[\] = \[([\s\S]*?)\];/);
// Extract Halaqah array
const halaqahMatch = code.match(/export const halaqahData: HalaqahGroup\[\] = \[([\s\S]*?)\];/);

// Function to find halaqahs that match "Guru Tahfizh"
// We know from earlier that the halaqah we want to keep are those from actual teachers.
const validHalaqahs = [
  { id: 1, nama: "Halaqah Rian Hidayat", guruId: "GR-024", guru: "Rian Hidayat", kategori: "Al-Qur'an", targetMingguan: "1-2 halaman/hari" },
  { id: 4, nama: "Halaqah Muhammad Khubaib Al Jundi", guruId: "GR-005", guru: "Muhammad Khubaib Al Jundi", kategori: "Al-Qur'an", targetMingguan: "Perbaikan bacaan" },
  { id: 5, nama: "Halaqah Habib Abdullah", guruId: "GR-003", guru: "Habib Abdullah", kategori: "Al-Qur'an", targetMingguan: "Perbaikan bacaan" },
  { id: 6, nama: "Halaqah Muhammad Abdurrahman", guruId: "GR-001", guru: "Muhammad Abdurrahman", kategori: "Hadis & Mutun", targetMingguan: "5 hadis/pekan" },
  { id: 8, nama: "Halaqah Annisa Azzahra Mirizon", guruId: "GR-010", guru: "Annisa Azzahra Mirizon", kategori: "Al-Qur'an", targetMingguan: "1 halaman/hari" }
  // Removed Romzi Anggara since he is Staff Administrasi/Operasional
];

// Now load actual santri ids
const santriDataStr = santriMatch[1];
const santriLines = santriDataStr.split('\n').filter(line => line.trim().startsWith('{'));

// Re-distribute the santri evenly
const halaqahCounts = validHalaqahs.map(() => 0);
const updatedSantriLines = [];

for (let i = 0; i < santriLines.length; i++) {
   let line = santriLines[i];
   // Find the halaqah to assign: assign sequentially to balance
   const halaqahIndex = i % validHalaqahs.length;
   const h = validHalaqahs[halaqahIndex];
   halaqahCounts[halaqahIndex]++;
   
   // Replace halaqah name
   line = line.replace(/halaqah: "[^"]+"/, `halaqah: "${h.nama}"`);
   updatedSantriLines.push(line);
}

// Re-generate Halaqah array mapping with fresh counts
const updatedHalaqahLines = validHalaqahs.map((h, i) => {
   return `  { id: ${h.id}, nama: "${h.nama}", guruId: "${h.guruId}", guru: "${h.guru}", kategori: "${h.kategori}", jumlahSantri: ${halaqahCounts[i]}, targetMingguan: "${h.targetMingguan}" }`;
});

// Update the code string
code = code.replace(
  /export const santriData: Santri\[\] = \[([\s\S]*?)\];/,
  `export const santriData: Santri[] = [\n${updatedSantriLines.join('\n')}\n];`
);

code = code.replace(
  /export const halaqahData: HalaqahGroup\[\] = \[([\s\S]*?)\];/,
  `export const halaqahData: HalaqahGroup[] = [\n${updatedHalaqahLines.join(',\n')}\n];`
);

fs.writeFileSync('lib/mock-data.ts', code);
console.log('Distributing success');
