const fs = require('fs');

let code = fs.readFileSync('lib/mock-data.ts', 'utf8');

// The interface
const asramaInterface = `
export interface Asrama {
  id: number;
  nama: string;
  musyrifId: string;
  musyrif: string;
  kapasitas: number;
}
`;

const asramaDataStr = `
// ====== ASRAMA ======

export const asramaData: Asrama[] = [
  { id: 1, nama: "Umar", musyrifId: "STF-001", musyrif: "Loven Intresno", kapasitas: 30 },
  { id: 2, nama: "Aisyah", musyrifId: "STF-003", musyrif: "Rudi Antoni", kapasitas: 30 },
  { id: 3, nama: "Utsman", musyrifId: "STF-001", musyrif: "Loven Intresno", kapasitas: 30 },
  { id: 4, nama: "Ali", musyrifId: "STF-003", musyrif: "Rudi Antoni", kapasitas: 30 },
  { id: 5, nama: "Abdurrahman", musyrifId: "STF-001", musyrif: "Loven Intresno", kapasitas: 30 },
];
`;

// Insert the interface after HalaqahGroup interface
code = code.replace(
  /export interface TahunAjaran \{/,
  asramaInterface.trim() + '\n\nexport interface TahunAjaran {'
);

// Insert the data after halaqahData
code = code.replace(
  /\/\/ ====== TAHUN AJARAN ======/,
  asramaDataStr.trim() + '\n\n// ====== TAHUN AJARAN ======'
);

fs.writeFileSync('lib/mock-data.ts', code);
console.log('Added Asrama data');
